# Pembuat Video Edukasi 3D Afif Edu (Remotion + Three.js · Linux VM Muse)

## Purpose
Memandu dan mengeksekusi pembuatan episode video edukasi animasi 3D & 2D vertikal **9:16 (`1080×1920`, `30 fps`, MP4 H.264)** berstandar channel **Afif Edu** (*Science · Tech · Education*) dari brief sampai file MP4 siap tayang, sepenuhnya berjalan di dalam **VM Linux Muse (`~/workspace`)**.

Skill ini menggabungkan gaya visual **Continuous 3D Cutaway** (setiap klausa narasi `2,0–3,5 detik` memicu perubahan fisik 3D, transisi mulus *Panggung Nyata ↔ Studio Blueprint `#08162B`*, morph *Opaque → X-Ray*, dan *Micro-HUD* yang menjaga 80–90% kanvas 3D tetap terbuka) dengan identitas wajib **Afif Edu** (*Hook Dewasa → Brand Break Shared-Element Morph `ae` → Materi & Rumus Bertahap → Kuis/Penutup*).

---

## Batas Wajib VM Linux Muse (WAJIB DITAATI!)

Memori bebas (*free RAM*) di VM Linux Muse hanya sekitar **200–300 MB**. Pelanggaran aturan di bawah akan memicu `OOM Killed` pada Chromium/Node atau kegagalan instalasi:

1. **Wajib Kerja di `~/workspace` & Alihkan `TMPDIR` ke Disk:**
   - **DILARANG** menaruh proyek atau merender di `/tmp` (karena `/tmp` memakai RAM `tmpfs`).
   - Di setiap sesi bash, selalu arahkan `TMPDIR` ke disk `~/workspace/.tmp`:
     ```bash
     mkdir -p ~/workspace/.tmp
     export TMPDIR="$HOME/workspace/.tmp"
     ```
2. **Proyek Minimal Bersih Tanpa Biner Berat:**
   - Gunakan template `starter-project/` dari paket skill ini (`bash scripts/init_episode.sh <slug-episode>`).
   - **DILARANG** menambahkan script otomatis di `package.json` (`postinstall`, `prepare`, `preinstall`), git hooks, maupun file biner besar (`.glb`, `.blend`). Untuk aksi tangan/manusia, gunakan komponen Three.js prosedural **100% Faceless** (`FacelessActor3D.tsx`, `0 KB` file model).
   - Install dependensi memakai lockfile ter-pin tanpa audit yang boros memori:
     ```bash
     npm ci --ignore-scripts --no-audit --no-fund
     ```
3. **Render Satu Tab (`--concurrency=1`) & QC Bertahap Per Scene:**
   - **WAJIB** selalu menyertakan `--concurrency=1 --gl=angle` pada semua perintah `remotion still` dan `remotion render`.
   - **DILARANG** langsung merender video penuh ~120–130 detik sebelum setiap scene lulus `npx tsc --noEmit` dan uji **1 QC still PNG per scene**!
4. **Jalur Audio Khusus Muse (TANPA `edge-tts` & TANPA Google AI Studio):**
   - **DILARANG** memakai `edge-tts` (terbukti gagal/diblokir dari VM ini) atau meminta rekaman eksternal Google AI Studio/ElevenLabs.
   - Seluruh voiceover Bahasa Indonesia dibuat langsung dengan **TTS bawaan Muse** satu file per scene (`public/audio/vo/1.wav` .. `N.wav` atau `.mp3`), diukur durasinya dengan `ffprobe`, lalu diselaraskan kata-per-kata memakai **`faster-whisper` versi Linux** (`scripts/align_vo.py`).

---

## Workflow Lengkap (Brief → Storyboard → VO TTS Muse → Stage 3D Modular → QC Per Scene → Render MP4)

### Tahap 1 — Penajaman Brief & Rencana Episode
Saat user meminta video edukasi (mis. *"Buatkan video edukasi tentang..."* atau mengirim materi/topik):
1. Jika topik sudah jelas, langsung rumuskan rancangan ringkas (atau tanyakan maksimal 1–2 hal jika topik masih terlalu luas):
   - **Judul & Hook (*Adult-Compelling, Student-Clear*):** Mulai dari paradoks nyata, mitos vs fakta, biaya/tagihan, atau rahasia mesin sehari-hari (*"Real-World First, Concept Second"*), bukan pembukaan buku teks sekolah!
   - **Target Durasi:** Ideal **95–130 detik** (`6–7 scene` padat termasuk Brand Break `Scene 01B` ~5–6 detik).
   - **Struktur Wajib Episode Afif Edu:**
     - `01-hook` (~8–12 dtk, *Panggung A: Lingkungan/Meja Nyata*) — Fenomena/paradoks pemicu rasa penasaran.
     - `01b-bumper` (~5–6 dtk, *Brand Break*) — Narasi wajib: *"Yuk, belajar bareng Afif Edu tentang [topik spesifik]!"* dengan transisi morph logo `ae` persisten + 3 chip materi satu baris.
     - `02` s.d. `04` (~20–26 dtk/scene, *Panggung B: Studio Blueprint `#08162B` / Cutaway*) — Bedah mekanisme fisik 3D per klausa (`MITOS → FAKTA`, morph *Opaque → X-Ray*, aliran partikel/kalor, perbandingan alat).
     - `05-hitung` (~20–25 dtk, bila topik memuat rumus/angka) — Alat ukur 3D di satu sisi + kartu substitusi matematika bertahap berkode warna (`tabular-nums`, koma desimal Indonesia `,`) di sisi sebelahnya.
     - `06-kuis` (~12–15 dtk, *Panggung A: Payoff Nyata*) — Pertanyaan tebak cepat yang memancing komentar tanpa membocorkan jawaban secara visual.

### Tahap 2 — Cek VM & Inisialisasi Proyek Bersih di `~/workspace`
Jalankan pengecekan environment Linux dan salin `starter-project` bersih ke `~/workspace/<ep-slug>` (ganti `<SKILL_DIR>` dengan lokasi folder skill ini dipasang di VM):

```bash
set -euo pipefail
SKILL_DIR="<SKILL_DIR>"
bash "$SKILL_DIR/scripts/check_vm_env.sh"
bash "$SKILL_DIR/scripts/init_episode.sh" ep12-topik
cd ~/workspace/ep12-topik
export TMPDIR="$HOME/workspace/.tmp"
```

Jika `node_modules` belum terpasang di `~/workspace/ep12-topik` (atau dapat berbagi cache npm), jalankan:

```bash
npm ci --ignore-scripts --no-audit --no-fund
python3 "$SKILL_DIR/scripts/generate_sfx_bgm.py" --out-dir public/audio
```
*(Script `generate_sfx_bgm.py` hanya memakai pustaka standar Python dan dalam <0,5 detik membuat `bgm-editorial.wav`, `sfx-whoosh.wav`, `sfx-pop.wav`, dan `sfx-chime.wav` tanpa file biner berat di repo).*

### Tahap 3 — Susun `storyboard.json` Berbasis Klausa (`2,0–3,5 Detik` / Beat)
Tulis `src/episode/storyboard.json` mengikuti aturan di `references/standar-visual-afif-edu.md`:
- Pecah setiap scene penjelasan menjadi **`4–6 beat` per klausa ucapan (`5–9 kata` per `voCue`)**.
- **Aturan Emas Sinkronisasi:** Gabungan seluruh `beats[].voCue` pada satu scene **WAJIB sama persis kata demi kata** dengan `scene.narration` agar `align_vo.py` memetakan nomor frame awal tiap klausa (`beatFrames`) tanpa selisih kata (`assert cursor == len(words)`).
- Tulis angka di dalam `narration` dan `voCue` menggunakan **kata Bahasa Indonesia** (mis. `"empat puluh lima derajat Celsius"`, `"seratus tiga belas"`) agar pengucapan TTS Muse alami dan pencocokan kata `faster-whisper` akurat.
- Jika narasi menyebut ilmuwan sejarah yang memiliki potret arsip domain publik otentik, unduh potret ringannya (`< 150 KB`) ke `public/assets/portraits/` dan tampilkan dengan `ArchivalPortraitCard`; jangan membuat potret rekaan bila arsip aslinya tidak ada.

### Tahap 4 — Generate VO dengan TTS Muse & Alignment `faster-whisper` Linux
Baca detail teknis di `references/audio-tts-muse-whisper.md`:
1. **Generate Audio VO Per Scene via TTS Muse Bahasa Indonesia:**
   - Gunakan kapabilitas/tool **TTS Muse** berbahasa Indonesia untuk setiap `scene.narration` secara berurutan (`Scene 1` sampai `Scene N`).
   - Simpan hasilnya ke `~/workspace/<ep-slug>/public/audio/vo/1.wav` sampai `N.wav` (atau `.mp3` — `align_vo.py` otomatis mendeteksi `.wav`, `.mp3`, `.m4a`, `.ogg`).
   - Verifikasi setiap file audio valid dan ukur durasinya dengan `ffprobe`:
     ```bash
     for f in public/audio/vo/*; do
       printf "%-28s | %s dtk\n" "$f" "$(ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "$f")"
     done
     ```
2. **Jalankan Alignment Kata-per-Kata (`faster-whisper` Linux CPU `int8`):**
   ```bash
   export TMPDIR="$HOME/workspace/.tmp"
   python3 "$SKILL_DIR/scripts/align_vo.py" \
     --storyboard src/episode/storyboard.json \
     --audio-dir public/audio/vo \
     --out src/episode/vo-timings.json \
     --model tiny
   ```
   - Gunakan `--model tiny` atau `--model base` (`device="cpu"`, `compute_type="int8"`, `cpu_threads=2`) agar pemakaian RAM tetap di bawah `~150 MB`.
   - Segera setelah `vo-timings.json` selesai ditulis, proses Python selesai dan **membebaskan seluruh RAM Whisper** sebelum Chromium Remotion dijalankan (jangan pernah menjalankan Whisper dan Remotion secara bersamaan!).

### Tahap 5 — Bangun Panggung 3D Modular & Scene Satu Demi Satu
Baca kontrak arsitektur komponen di `references/aturan-threejs-vm-linux.md`. **DILARANG** menumpuk seluruh geometri, tekstur, HUD, dan semua scene dalam satu file raksasa! Pecah secara modular:

1. **`src/episode/stage/StageTextures.ts`** — Pembuat `THREE.CanvasTexture` untuk skala alat, layar LCD, dial jarum, dan lantai grid blueprint `#08162B`.
   - **WAJIB** hanya memakai font sistem Linux: `'"DejaVu Sans Mono", "Liberation Mono", "Noto Sans Mono", monospace'` dan `'"DejaVu Sans", "Liberation Sans", "Noto Sans", Arial, sans-serif'`.
2. **`src/episode/stage/Instruments3D.tsx`** — Komponen objek/alat fisik 3D per benda (proporsi nyata, mekanisme anti-clipping: *buka → masuk → jepit → ukur*, mendukung prop `xray` `0..1` untuk transisi cangkang *Opaque → X-Ray*).
3. **`src/episode/stage/EpisodeStage.tsx`** — **Satu panggung `<ThreeCanvas>` per episode** dengan fungsi kamera deterministik `episodeCamera(view, progress)` dan kontrak props yang jelas:
   - `frame: number` — frame lokal scene dari `useCurrentFrame()`
   - `view: StageView` — preset kamera & sub-adegan aktif
   - `progress: number` — progres halus `0..1` gerak kamera di dalam beat
   - `level?: number` — nilai fisik utama `0..1` (mis. tinggi kolom cairan, posisi piston, sarat kapal)
   - `xray?: number` — `0..1` transparansi dinding *Opaque → X-Ray*
   - `phase?: number` — `0..1` fase aksi sekunder (mis. aliran panah kalor, celupan tangan faceless)
4. **`src/episode/scenes/Scene01Hook.tsx` .. `Scene06Quiz.tsx`** — Masing-masing scene ditulis dalam **file terpisah yang ringkas** (`60–130 baris`), membaca `beatFrames` dari `vo-timings.json`, memetakan setiap klausa ke props `EpisodeStage`, dan memasang *Micro-HUD* (`OpenCanvasHeader`, `MicroCallout` dengan `project3DToScreen`, `MiniTelemetryGauge`, `MythFactBadge`, atau `StepMathCard`).
5. **`src/episode/VideoMain.tsx`** — Merangkai seluruh scene dengan `<TransitionSeries>` (`fade()` `14 frame`), audio VO + BGM (`volume 0.12`) + micro-SFX, `CleanOutlinedSubtitle` (`2–4 kata`, kata aktif kuning `#FACC15`), dan `<AfifEduMorphOverlay />` persisten di level komposisi (`right={140}`, pill terkunci `198×50 px`).

### Tahap 6 — Typecheck & Visual QC Still Per Scene (WAJIB Sebelum Render Penuh!)
Setiap kali selesai menulis atau merevisi scene, jalankan pemeriksaan bertahap hemat RAM:

1. **Cek TypeScript sampai `0 error`:**
   ```bash
   npx tsc --noEmit
   ```
2. **Render 1–2 QC Still PNG per scene (`--concurrency=1 --gl=angle`):**
   ```bash
   export TMPDIR="$HOME/workspace/.tmp"
   mkdir -p out/qc
   npx remotion still AfifEduEpisode out/qc/01-hook.png --frame=60 --concurrency=1 --gl=angle
   npx remotion still AfifEduEpisode out/qc/01b-break.png --frame=360 --concurrency=1 --gl=angle
   npx remotion still AfifEduEpisode out/qc/02-xray.png --frame=850 --concurrency=1 --gl=angle
   ```
   *(Atau jalankan `bash "$SKILL_DIR/scripts/render_qc_stills.sh" AfifEduEpisode "60 360 850 1500 2200 2950"` yang merender satu frame demi satu frame secara sekuensial).*
3. **Inspeksi Visual Setiap PNG QC:**
   - Pastikan seluruh objek yang berinteraksi utuh tidak terpotong kamera (*wide-first, then zoom*), nol objek tembus (*clipping*), garis penunjuk `MicroCallout` tepat menunjuk komponen 3D tanpa menabrak pill `Afif Edu` atau subtitle, dan langkah hitung matematika terbaca tajam.
   - Jika ada posisi yang kurang pas, perbaiki hanya file scene/komponen terkait, lalu render ulang **hanya still frame scene tersebut** sampai bersih.

### Tahap 7 — Render MP4 Final Hemat Memori & Validasi `ffprobe`
Setelah seluruh still QC per scene lolos 100%, bersihkan cache sementara lalu jalankan render penuh dengan `--concurrency=1`:

```bash
export TMPDIR="$HOME/workspace/.tmp"
rm -rf "$TMPDIR"/*
mkdir -p out

npx remotion render AfifEduEpisode out/afif-edu-episode.mp4 \
  --concurrency=1 \
  --codec=h264 \
  --crf=18 \
  --pixel-format=yuv420p \
  --gl=angle

ffprobe -v error \
  -show_entries format=filename,duration,size,bit_rate \
  -show_entries stream=codec_type,codec_name,width,height,r_frame_rate \
  -of default=noprint_wrappers=1 \
  out/afif-edu-episode.mp4

rm -rf "$TMPDIR"/*
```

Pastikan output memiliki video `h264` (`1080×1920`, `30/1 fps`) dan audio `aac`, lalu serahkan file MP4 hasil render beserta ringkasan episode kepada user!
