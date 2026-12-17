#!/usr/bin/env python3
"""
Generator BGM ambient lembut & micro-SFX ringan (pure Python stdlib, 0 MB binary di repo).
Menghasilkan WAV 22.05 kHz mono di public/audio/:
  - bgm-editorial.wav (~12 detik loopable warm pad)
  - sfx-whoosh.wav
  - sfx-pop.wav
  - sfx-chime.wav
"""
import argparse
import math
import struct
import wave
from pathlib import Path

SR = 22050


def write_wav(path: Path, samples: list[float]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    pcm = bytearray()
    for s in samples:
        v = max(-1.0, min(1.0, s))
        pcm.extend(struct.pack("<h", int(v * 32767)))
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(bytes(pcm))


def make_bgm(dur: float = 12.0) -> list[float]:
    n = int(SR * dur)
    # Warm Cmaj9 harmonic pad that loops seamlessly over 12.0s (all freqs integer multiples of 1/12 Hz)
    freqs = [(130.81, 0.34), (196.00, 0.24), (246.94, 0.16), (293.66, 0.14), (329.63, 0.12)]
    out = []
    for i in range(n):
        t = i / SR
        lfo = 0.85 + 0.15 * math.sin(2.0 * math.pi * t / dur * 2.0)
        val = 0.0
        for f, amp in freqs:
            # Snap frequency to exact cycle count over `dur` for seamless loop
            f_loop = round(f * dur) / dur
            val += amp * math.sin(2.0 * math.pi * f_loop * t)
        out.append(val * 0.42 * lfo)
    return out


def make_pop(dur: float = 0.14) -> list[float]:
    n = int(SR * dur)
    out = []
    for i in range(n):
        t = i / SR
        env = math.exp(-t * 28.0) * min(1.0, t / 0.006)
        freq = 520.0 + 340.0 * math.exp(-t * 22.0)
        out.append(math.sin(2.0 * math.pi * freq * t) * env * 0.75)
    return out


def make_chime(dur: float = 0.65) -> list[float]:
    n = int(SR * dur)
    out = []
    for i in range(n):
        t = i / SR
        env1 = math.exp(-t * 6.5) * min(1.0, t / 0.008)
        s1 = math.sin(2.0 * math.pi * 880.0 * t) * env1 * 0.45
        t2 = max(0.0, t - 0.075)
        env2 = (math.exp(-t2 * 5.2) * min(1.0, t2 / 0.008)) if t >= 0.075 else 0.0
        s2 = math.sin(2.0 * math.pi * 1318.5 * t2) * env2 * 0.45
        out.append(s1 + s2)
    return out


def make_whoosh(dur: float = 0.36) -> list[float]:
    n = int(SR * dur)
    out = []
    state = 1234567
    lp = 0.0
    for i in range(n):
        t = i / SR
        # Deterministic LCG pseudo-noise (no unseeded random)
        state = (1103515245 * state + 12345) & 0x7FFFFFFF
        white = (state / 1073741823.5) - 1.0
        alpha = 0.08 + 0.28 * math.sin(math.pi * (t / dur))
        lp = lp + alpha * (white - lp)
        env = math.sin(math.pi * (t / dur)) ** 1.6
        sweep = math.sin(2.0 * math.pi * (160.0 + 260.0 * (t / dur)) * t) * 0.25
        out.append((lp * 0.75 + sweep) * env * 0.68)
    return out


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--out-dir", default="public/audio", help="Target directory for WAV assets")
    args = ap.parse_args()
    out_dir = Path(args.out_dir)

    targets = {
        "bgm-editorial.wav": make_bgm,
        "sfx-pop.wav": make_pop,
        "sfx-chime.wav": make_chime,
        "sfx-whoosh.wav": make_whoosh,
    }
    for fname, fn in targets.items():
        dest = out_dir / fname
        if not dest.exists():
            write_wav(dest, fn())


if __name__ == "__main__":
    main()
