# Arsitektur Panggung 3D Modular & Aturan Zero-Glitch di VM Linux Muse

Dokumen ini menjadi rujukan wajib pada **Tahap 5, Tahap 6, dan Tahap 7** agar kode Three.js + Remotion mudah ditulis scene demi scene dan tidak pernah melampaui batas RAM bebas **200–300 MB** di VM Linux Muse.

---

## 1. Kontrak Pemecahan Komponen Kecil (Anti File Raksasa)

Setiap episode wajib dibagi menjadi modul kecil dengan tanggung jawab tunggal:

```text
src/episode/
├── storyboard.json           # Naskah, klausa beats[].voCue, & metadata scene
├── vo-timings.json           # Output otomatis scripts/align_vo.py (beatFrames & lines)
├── VideoMain.tsx             # Merangkai Scene01..Scene0N + Audio + AfifEduMorphOverlay
├── stage/
│   ├── StageTextures.ts      # Helper THREE.CanvasTexture (font sistem Linux!)
│   ├── Instruments3D.tsx     # Geometri alat/benda 3D modular (<200 baris/file)
│   └── EpisodeStage.tsx      # Satu <ThreeCanvas> per episode + episodeCamera(view, progress)
└── scenes/
    ├── Scene01Hook.tsx       # 1 scene = 1 file kecil (60–130 baris)
    ├── Scene01BBumper.tsx
    ├── Scene02Mechanism.tsx
    ├── Scene03Math.tsx
    └── Scene04Quiz.tsx
```

### Kontrak Props Standar `EpisodeStage.tsx`
Gunakan tanda tangan props eksplisit berikut agar setiap scene cukup mengirimkan state numerik deterministik:

```tsx
export type StageView =
  | 'hook-wide'
  | 'bp-overview'
  | 'bp-xray-detail'
  | 'bp-compare'
  | 'bp-math'
  | 'quiz-table';

export interface EpisodeStageProps {
  /** Frame lokal scene dari useCurrentFrame() */
  frame: number;
  /** Preset sudut kamera & komposisi objek aktif */
  view: StageView;
  /** Progres interpolasi kamera di dalam beat/scene (0..1) */
  progress: number;
  /** Nilai fisik utama 0..1 (mis. tinggi cairan, tekanan, bukaan rahang) */
  level?: number;
  /** Transparansi cangkang Opaque (0) -> X-Ray kaca (1) */
  xray?: number;
  /** Fase animasi sekunder 0..1 (mis. panah aliran kalor, gerak tangan) */
  phase?: number;
  /** Mode dunia latar: meja kontekstual terang atau studio blueprint #08162B */
  world?: 'grounded' | 'blueprint';
}
```

### Sinkronisasi Kamera 3D dengan Garis Penunjuk 2D (`MicroCallout`)
Simpan fungsi murni `episodeCamera(view, progress): CameraSpec` di `EpisodeStage.tsx` dan ekspor ke luar. Di komponen `<ThreeCanvas>`, teruskan ke `<DeterministicCamera spec={episodeCamera(view, progress)} />`; di layer HUD 2D, panggil `project3DToScreen(point3D, episodeCamera(view, progress), 1080, 1920)` agar ujung garis penunjuk `MicroCallout` menempel 100% presisi ke sub-pixel di setiap frame!

---

## 2. Empat Aturan Deterministik & Kompatibilitas Linux Headless

1. **Font Sistem Linux di Dalam `THREE.CanvasTexture` (Anti Flicker):**
   - Di Linux VM, font Windows (`Consolas`, `Segoe UI`) tidak tersedia, dan web font tidak boleh dipakai di dalam `CanvasRenderingContext2D` 3D.
   - **WAJIB** gunakan stack font sistem Linux berikut di `StageTextures.ts`:
     ```ts
     export const LINUX_CANVAS_MONO = '"DejaVu Sans Mono", "Liberation Mono", "Noto Sans Mono", monospace';
     export const LINUX_CANVAS_SANS = '"DejaVu Sans", "Liberation Sans", "Noto Sans", Arial, sans-serif';
     ```
   - Untuk layer UI HTML/React 2D (`MicroHUD.tsx`), tetap gunakan `FONT_SANS` (`Plus Jakarta Sans`) dan `FONT_MONO` (`JetBrains Mono`) yang sudah dimuat secara offline dari `public/assets/fonts/*.woff2` di `Root.tsx`.
2. **Nol `backdropFilter` di Atas `<ThreeCanvas>`:**
   - **DILARANG** menulis `backdropFilter: 'blur(...)'` pada HUD di atas WebGL `<ThreeCanvas>` karena renderer Chromium `--gl=angle` dapat menghilangkan layer tersebut. Selalu gunakan warna `rgba(...)` solid/semi-transparan stabil (`rgba(10, 18, 34, 0.93)` atau `rgba(248, 250, 252, 0.97)`).
3. **Nol `useFrame()`, Nol CSS Transition, Nol Random Tanpa Seed:**
   - Jangan pernah mengimpor `useFrame` dari `@react-three/fiber`. Turunkan semua rotasi, posisi, riak air, gelembung, dan partikel murni dari `frame` (`seconds = frame / 30`).
   - Untuk variasi posisi partikel/uap, gunakan fungsi hash deterministik `detNoise(index)` atau `random('seed-' + index)` dari `'remotion'`.
4. **Memoisasi Tekstur Canvas (`useMemo`):**
   - Bungkus setiap pemanggilan `new THREE.CanvasTexture(canvas)` di dalam `useMemo(() => makeTexture(...), [deps])` dengan resolusi hemat (`256×1024` atau `512×512`) agar tidak mengalokasikan ulang tekstur GPU di setiap frame!

---

## 3. Penghematan Memori Ketat (`200–300 MB` Free RAM Budget)

- **`dpr={1}` pada `<ThreeCanvas>`:** Jangan pernah menaikkan `dpr` di atas `1` untuk kanvas `1080×1920`.
- **Ukuran Shadow Map Maksimal `1024×1024`:** Gunakan `shadow-mapSize={[1024, 1024]}` pada satu `<directionalLight castShadow>` utama saja (hindari `2048×2048` atau multi-shadow light).
- **Segmen Geometri Efisien:** Gunakan `16–32` segmen radial pada `cylinderGeometry` / `sphereGeometry` / `latheGeometry` (sangat halus di layar 1080p namun jauh lebih hemat memori dibanding `64–128` segmen).
- **Tanpa `<Environment>` HDRI Eksternal:** Jangan memuat file `.hdr` / `.exr` dari jaringan; gunakan `LightweightStudioLights` bawaan di `src/components/ThreeHelpers.tsx` (`hemisphereLight` + 3 `directionalLight` studio) yang memakai `0 MB` tekstur environment dan `0` koneksi internet!
- **Render Wajib `--concurrency=1 --gl=angle`:** Membatasi Remotion agar hanya membuka **1 tab headless Chromium** selama proses `still` maupun `render`.
