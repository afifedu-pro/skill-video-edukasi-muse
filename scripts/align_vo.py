#!/usr/bin/env python3
"""
Penyelarasan kata-per-kata (word-level alignment) untuk Linux VM Muse.
Membaca storyboard.json + rekaman VO TTS Muse (1.wav..N.wav atau .mp3),
mengukur durasi nyata dengan ffprobe, menyelaraskan per kata menggunakan faster-whisper (CPU int8),
dan menghasilkan vo-timings.json (beatFrames per klausa + lines subtitle 2-4 kata).
"""
import argparse
import difflib
import json
import math
import re
import subprocess
from pathlib import Path


def clean_word(s: str) -> str:
    return re.sub(r"[^\w]", "", s.lower())


def syl_weight(s: str) -> float:
    c = clean_word(s)
    return max(1.0, len(re.findall(r"[aiueo]", c)) * 0.75 + len(c) * 0.15)


def get_duration_ffprobe(path: Path) -> float:
    out = subprocess.check_output(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            str(path),
        ],
        text=True,
    ).strip()
    return float(out)


def find_scene_audio(audio_dir: Path, index: int, fallback_rel: str, public_root: Path) -> Path | None:
    for ext in (".wav", ".mp3", ".m4a", ".ogg"):
        cand = audio_dir / f"{index}{ext}"
        if cand.exists() and cand.stat().st_size > 0:
            return cand
    fb = public_root / fallback_rel
    if fb.exists() and fb.stat().st_size > 0:
        return fb
    return None


def chunk_lines(words: list[dict]) -> list[dict]:
    lines: list[dict] = []
    cur: list[dict] = []
    for w in words:
        cur.append(w)
        if len(cur) >= 4 or (re.search(r"[.,!?;:]$", w["word"]) and len(cur) >= 2):
            lines.append({"words": cur})
            cur = []
    if cur:
        if len(cur) == 1 and lines and len(lines[-1]["words"]) < 4:
            lines[-1]["words"].append(cur[0])
        else:
            lines.append({"words": cur})
    return lines


def distribute_by_syllables(tokens: list[str], duration: float, lead_sec: float) -> list[dict]:
    weights = [syl_weight(t) for t in tokens]
    total_w = sum(weights) or 1.0
    cur_t = lead_sec
    usable = max(0.4, duration - 0.10)
    words = []
    for tok, wv in zip(tokens, weights):
        span = max(0.07, usable * (wv / total_w))
        words.append(
            {
                "word": tok,
                "startSec": round(cur_t, 3),
                "endSec": round(cur_t + span, 3),
            }
        )
        cur_t += span
    return words


def align_tokens(canon_tokens: list[str], heard_words: list[dict], dur: float, lead_in_sec: float) -> list[dict]:
    sm = difflib.SequenceMatcher(
        None,
        [clean_word(x) for x in canon_tokens],
        [clean_word(x["word"]) for x in heard_words],
        autojunk=False,
    )
    anchors: list[tuple[float, float] | None] = [None] * len(canon_tokens)
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag == "equal":
            for k in range(i2 - i1):
                anchors[i1 + k] = (heard_words[j1 + k]["start"], heard_words[j1 + k]["end"])
        elif tag == "replace" and (j2 - j1) > 0:
            ts, te = heard_words[j1]["start"], heard_words[j2 - 1]["end"]
            ws = [syl_weight(canon_tokens[k]) for k in range(i1, i2)]
            sw = sum(ws) or 1.0
            cur = ts
            for o, wv in enumerate(ws):
                d = max(0.07, te - ts) * (wv / sw)
                anchors[i1 + o] = (cur, cur + d)
                cur += d

    n = len(canon_tokens)
    i = 0
    while i < n:
        if anchors[i] is not None:
            i += 1
            continue
        si = i
        while i < n and anchors[i] is None:
            i += 1
        ei = i
        t0 = anchors[si - 1][1] if si > 0 and anchors[si - 1] else 0.03
        t1 = anchors[ei][0] if ei < n and anchors[ei] else max(t0 + 0.18, dur - 0.06)
        ws = [syl_weight(canon_tokens[k]) for k in range(si, ei)]
        sw = sum(ws) or 1.0
        cur = t0
        for o, wv in enumerate(ws):
            d = max(0.07, t1 - t0) * (wv / sw)
            anchors[si + o] = (cur, cur + d)
            cur += d

    words = []
    for idx, tok in enumerate(canon_tokens):
        s, e = anchors[idx] or (0.0, 0.1)
        if e <= s:
            e = s + 0.06
        words.append(
            {
                "word": tok,
                "startSec": round(s + lead_in_sec, 3),
                "endSec": round(e + lead_in_sec, 3),
            }
        )
    return words


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--storyboard", default="src/episode/storyboard.json")
    ap.add_argument("--audio-dir", default="public/audio/vo")
    ap.add_argument("--public-root", default="public")
    ap.add_argument("--out", default="src/episode/vo-timings.json")
    ap.add_argument("--model", default="tiny", help="faster-whisper model size (tiny or base)")
    ap.add_argument("--threads", type=int, default=2)
    ap.add_argument("--estimate", action="store_true", help="Skip Whisper; use ffprobe duration or storyboard estimate")
    args = ap.parse_args()

    sb_path = Path(args.storyboard)
    audio_dir = Path(args.audio_dir)
    public_root = Path(args.public_root)
    out_path = Path(args.out)

    plan = json.loads(sb_path.read_text(encoding="utf-8"))
    fps = int(plan["meta"]["fps"])
    overlap = int(plan["meta"]["transitionFrames"])

    whisper_model = None
    if not args.estimate:
        from faster_whisper import WhisperModel

        whisper_model = WhisperModel(
            args.model,
            device="cpu",
            compute_type="int8",
            cpu_threads=max(1, args.threads),
        )

    scenes_out = []
    all_audio_present = True
    start_frame = 0
    total_scenes = len(plan["scenes"])

    for index, scene in enumerate(plan["scenes"], 1):
        lead = 3 if index == 1 else 8 if scene.get("role") == "brand-break" else 4
        tail = 72 if index == total_scenes else 34 if scene.get("role") == "brand-break" else 36

        tokens = scene["narration"].split()
        audio_path = find_scene_audio(audio_dir, index, scene.get("audioFile", ""), public_root)

        if audio_path is not None:
            duration = get_duration_ffprobe(audio_path)
            try:
                rel_audio = audio_path.resolve().relative_to(public_root.resolve()).as_posix()
            except ValueError:
                rel_audio = scene.get("audioFile", f"audio/vo/{audio_path.name}")
        else:
            all_audio_present = False
            if not args.estimate:
                raise FileNotFoundError(
                    f"Audio VO untuk scene {index} ({scene['id']}) tidak ditemukan di {audio_dir}/{index}.wav|.mp3"
                )
            duration = max(3.6, float(scene.get("durationSec", len(tokens) / 2.3)) - (lead + tail) / fps)
            rel_audio = scene.get("audioFile", f"audio/vo/{index}.wav")

        if whisper_model is not None and audio_path is not None:
            segments, _ = whisper_model.transcribe(
                str(audio_path),
                language="id",
                word_timestamps=True,
                condition_on_previous_text=False,
                vad_filter=True,
            )
            heard = [
                {"word": w.word.strip(), "start": float(w.start), "end": float(w.end)}
                for seg in segments
                for w in (seg.words or [])
                if w.word.strip()
            ]
            words = (
                align_tokens(tokens, heard, duration, lead / fps)
                if heard
                else distribute_by_syllables(tokens, duration, lead / fps)
            )
        else:
            words = distribute_by_syllables(tokens, duration, lead / fps)

        frame_for_word = [round(w["startSec"] * fps) for w in words]
        beat_frames: list[int] = []
        cursor = 0
        for beat in scene["beats"]:
            beat_frames.append(0 if cursor == 0 else frame_for_word[min(cursor, len(frame_for_word) - 1)])
            cursor += len(beat["voCue"].split())

        if cursor != len(words):
            raise ValueError(
                f"Jumlah kata beats[].voCue ({cursor}) != scene.narration ({len(words)}) pada scene '{scene['id']}'. "
                "Pastikan gabungan voCue sama persis dengan narration!"
            )

        scene_frames = lead + math.ceil(duration * fps) + tail
        if scene.get("role") == "brand-break":
            scene_frames = max(scene_frames, round(5.5 * fps))

        scenes_out.append(
            {
                "id": scene["id"],
                "audioFile": rel_audio,
                "audioDurationSec": round(duration, 3),
                "audioLeadInFrames": lead,
                "startFrame": start_frame,
                "durationInFrames": scene_frames,
                "beatFrames": beat_frames,
                "lines": chunk_lines(words),
            }
        )
        print(f"[{index}/{total_scenes}] {scene['id']} | {rel_audio} | dur={duration:.2f}s | beats={beat_frames}")
        start_frame += scene_frames - overlap

    result = {
        "fps": fps,
        "audioReady": all_audio_present,
        "durationInFrames": start_frame + overlap,
        "scenes": scenes_out,
    }
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(
        f"[OK] Tersimpan {out_path} | audioReady={all_audio_present} | "
        f"frames={result['durationInFrames']} ({result['durationInFrames'] / fps:.2f}s)"
    )


if __name__ == "__main__":
    main()
