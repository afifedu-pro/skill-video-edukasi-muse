# Pipeline Audio Khusus VM Linux Muse: TTS Muse + `ffprobe` + `faster-whisper`

Dokumen ini mengatur alur pembuatan dan penyelarasan voiceover pada **Tahap 4**.

---

## 1. Aturan Sumber Voiceover (Jalur Resmi Muse)

1. **Gunakan TTS Bawaan Muse (Bahasa Indonesia) Per Scene:**
   - Buat satu file audio voiceover untuk setiap scene di `src/episode/storyboard.json` secara berurutan (`1.wav` sampai `N.wav`, atau `.mp3` sesuai output tool TTS Muse) di dalam folder:
     `~/workspace/<ep-slug>/public/audio/vo/`
   - Termasuk `Scene 01B` (*Brand Break*):
     `"Yuk, belajar bareng Afif Edu tentang [topik spesifik episode ini]!"`
2. **Larangan Keras:**
   - **JANGAN gunakan `edge-tts`** — koneksi WebSocket Bing/Edge TTS diblokir dan terbukti gagal dari dalam VM Linux Muse.
   - **JANGAN mengandalkan Google AI Studio atau ElevenLabs eksternal** — seluruh VO harus selesai mandiri di jalur Muse tanpa memaksa user merekam manual di luar.
3. **Penulisan Naskah Ramah TTS & Whisper:**
   - Tulis angka dan simbol satuan secara fonetis dalam kata Bahasa Indonesia di field `narration` dan `beats[].voCue` (contoh: tulis `"empat puluh lima derajat Celsius"`, bukan `"45 °C"`). Angka ringkas seperti `45 °C` tetap ditampilkan pada teks layar (`onScreen`, `MicroCallout`, `StepMathCard`).
   - Pastikan gabungan `beats[].voCue` di satu scene **identik kata demi kata** dengan `scene.narration`.

---

## 2. Verifikasi Durasi dengan `ffprobe`

Segera setelah seluruh file `1..N` dibuat di `public/audio/vo/`, periksa integritas dan durasi detiknya menggunakan `ffprobe`:

```bash
cd ~/workspace/<ep-slug>
for f in public/audio/vo/*; do
  dur=$(ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "$f")
  size=$(stat -c%s "$f")
  printf "%-30s | %8s B | %s dtk\n" "$f" "$size" "$dur"
done
```

Pastikan tidak ada file berukuran `0 B` dan total durasi seluruh scene berada di kisaran target (`~95–135 detik`).

---

## 3. Penyelarasan Kata-per-Kata dengan `faster-whisper` Linux

Jalankan `scripts/align_vo.py` sebelum menjalankan proses render Remotion (agar RAM Whisper langsung dibebaskan begitu JSON selesai ditulis):

```bash
export TMPDIR="$HOME/workspace/.tmp"
mkdir -p "$TMPDIR"

# Gunakan python dari virtualenv tempat faster-whisper terpasang, atau python3 sistem:
PYTHON_BIN="${WHISPER_PYTHON:-python3}"

"$PYTHON_BIN" "<SKILL_DIR>/scripts/align_vo.py" \
  --storyboard src/episode/storyboard.json \
  --audio-dir public/audio/vo \
  --out src/episode/vo-timings.json \
  --model tiny \
  --threads 2
```

### Catatan Memori & Instalasi `faster-whisper` di Linux VM
- Bila `faster-whisper` belum terpasang di VM, pasang di virtualenv disk `~/workspace/.whisper-venv` (bukan di `/tmp`!):
  ```bash
  export TMPDIR="$HOME/workspace/.tmp"
  python3 -m venv ~/workspace/.whisper-venv
  ~/workspace/.whisper-venv/bin/pip install --no-cache-dir faster-whisper
  export WHISPER_PYTHON="$HOME/workspace/.whisper-venv/bin/python"
  ```
- Pilihan model hemat RAM:
  - `--model tiny` (`~75 MB` int8 CPU, sangat aman saat free RAM tinggal `200–300 MB`, sudah sangat akurat karena `align_vo.py` menggunakan *anchor sequence matching* terhadap teks kanonik `narration`!).
  - `--model base` (`~145 MB` int8 CPU, gunakan bila free RAM `>= 320 MB`).
- **Mode Pra-Uji Tata Letak (`--estimate`):**
  Saat menguji tata letak 3D per scene sebelum rekaman VO dibuat (atau bila hanya ingin membagi rata durasi `ffprobe` berdasarkan bobot suku kata Bahasa Indonesia), jalankan:
  ```bash
  python3 "<SKILL_DIR>/scripts/align_vo.py" \
    --storyboard src/episode/storyboard.json \
    --audio-dir public/audio/vo \
    --out src/episode/vo-timings.json \
    --estimate
  ```

---

## 4. Struktur Output `vo-timings.json`

`scripts/align_vo.py` menghasilkan format deterministik berikut yang langsung dibaca oleh `VideoMain.tsx` dan setiap komponen `Scene0X*.tsx`:

```json
{
  "fps": 30,
  "audioReady": true,
  "durationInFrames": 3720,
  "scenes": [
    {
      "id": "01-hook",
      "audioFile": "audio/vo/1.wav",
      "audioDurationSec": 9.84,
      "audioLeadInFrames": 3,
      "startFrame": 0,
      "durationInFrames": 328,
      "beatFrames": [0, 88, 174, 246],
      "lines": [
        {
          "words": [
            { "word": "Air", "startSec": 0.1, "endSec": 0.34 },
            { "word": "di", "startSec": 0.34, "endSec": 0.48 },
            { "word": "mangkuk", "startSec": 0.48, "endSec": 0.86 },
            { "word": "tengah", "startSec": 0.86, "endSec": 1.22 }
          ]
        }
      ]
    }
  ]
}
```
