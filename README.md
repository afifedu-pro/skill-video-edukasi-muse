# Skill Muse AI — Pembuat Video Edukasi 3D Afif Edu (Remotion + Three.js · Linux VM)

Repositori ini adalah **paket Skill resmi khusus Meta Muse AI (Linux Confidential VM)** untuk merancang, mengisi suara, menganimasikan secara 3D modular, memeriksa kualitas frame per scene, dan merender video edukasi vertikal **9:16 (`1080×1920`, `30 fps`, MP4 H.264)** berstandar channel **Afif Edu**.

---

## Mengapa Repo Ini Dirancang Khusus untuk VM Linux Muse?

1. **Format Skill Muse Asli (`skill.yaml` + `SKILL.md` Bahasa Indonesia):**
   Bukan folder `.agents/skills/`, melainkan paket skill Muse siap pasang dengan alur utuh dari *brief → storyboard per klausa → VO TTS Muse → alignment `faster-whisper` → stage 3D modular per scene → QC still → render MP4*.
2. **100% Perintah Bash & Path Linux:**
   Seluruh script otomasi menggunakan `bash` (`.sh`) dan `python3` Linux dengan baris `LF` murni (`.gitattributes`), bekerja di `~/workspace` dan mengalihkan `TMPDIR` ke disk (`~/workspace/.tmp`) agar tidak memakan RAM `tmpfs`.
3. **Starter Project Minimal, Bersih & Ter-Pin:**
   - **Tanpa script otomatis** (`postinstall`, `prepare`, `preinstall` = nihil) dan tanpa git hooks.
   - **Tanpa file biner besar** (nol `.glb`, nol `.blend`, nol rekaman audio berat di repo; BGM & SFX ringan digenerate instan via `scripts/generate_sfx_bgm.py`, karakter/tangan faceless memakai geometri prosedural Three.js).
   - **Dependensi minimal ter-pin** lengkap dengan `package-lock.json` yang sinkron untuk `npm ci --ignore-scripts`.
4. **Panggung 3D Modular (`EpisodeStage.tsx` + 1 File Kecil Per Scene):**
   Satu stage per episode dengan props bersih (`frame`, `view`, `progress`, `level`, `xray`, `phase`, `world`), font sistem Linux (`DejaVu Sans` / `Liberation Mono`) untuk `THREE.CanvasTexture`, nol `backdropFilter`, nol random tanpa seed, dan render `--gl=angle`.
5. **Jalur Audio Resmi Muse:**
   VO dibuat dengan **TTS Muse Bahasa Indonesia** per scene, diukur durasinya menggunakan `ffprobe`, dan diselaraskan kata-per-kata memakai **`faster-whisper` Linux** (`scripts/align_vo.py`, CPU `int8`). Tidak memakai `edge-tts` maupun layanan manual eksternal.
6. **Aman pada Memori Bebas `200–300 MB`:**
   Wajib `--concurrency=1`, `dpr={1}`, `shadow-mapSize={[1024, 1024]}`, dan protokol **QC still per scene** sebelum render penuh ~120 detik.

---

## Struktur Paket

```text
skill-video-edukasi-muse/
├── skill.yaml                             # Manifest resmi skill Muse AI
├── SKILL.md                               # Instruksi alur lengkap Bahasa Indonesia (Brief -> Render)
├── README.md                              # Dokumentasi pemasangan & struktur paket
├── references/
│   ├── standar-visual-afif-edu.md         # Brand Break morph, Continuous 3D Cutaway, Micro-HUD, Rumus
│   ├── aturan-threejs-vm-linux.md         # Kontrak props EpisodeStage, font Linux, hemat RAM 200-300 MB
│   └── audio-tts-muse-whisper.md          # Alur TTS Muse Bahasa Indonesia, ffprobe & faster-whisper Linux
├── scripts/
│   ├── check_vm_env.sh                    # Cek tool Linux, RAM bebas & ruang disk ~/workspace
│   ├── init_episode.sh                    # Menyiapkan proyek episode baru di ~/workspace/<ep-slug>
│   ├── render_qc_stills.sh                # Typecheck + render QC still sekuensial (--concurrency=1)
│   ├── align_vo.py                        # Word-level alignment faster-whisper Linux + mode --estimate
│   └── generate_sfx_bgm.py                # Generator BGM & SFX WAV ringan (stdlib Python, 0 MB biner)
└── starter-project/                       # Template Remotion + Three.js minimal siap pakai
    ├── package.json                       # Versi ter-pin, tanpa lifecycle scripts
    ├── package-lock.json                  # Lockfile bersih sinkron
    ├── tsconfig.json
    ├── remotion.config.ts
    ├── public/assets/                     # Logo Afif Edu ringan & font lokal WOFF2 offline
    └── src/
        ├── index.ts
        ├── Root.tsx
        ├── components/                    # AfifEduMorphOverlay, MicroHUD, ThreeHelpers, FacelessActor3D
        └── episode/                       # storyboard.json, vo-timings.json, stage/, scenes/, VideoMain.tsx
```

---

## Cara Memasang di Muse AI

1. Kirim tautan repository GitHub ini (atau folder salinannya di Google Drive) ke chat **Muse AI** Anda.
2. Minta Muse memasang skill ini:
   > *"Tolong pasang skill pembuat video edukasi Afif Edu dari repo ini."*
3. Setelah terpasang, cukup minta topik video:
   > *"Buatkan video edukasi Afif Edu tentang cara kerja termometer dan skala suhu."*
