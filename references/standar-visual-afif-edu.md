# Standar Visual, Brand Break & Continuous 3D Cutaway — Afif Edu

Dokumen ini menjadi rujukan gaya visual dan penceritaan pada **Tahap 1, Tahap 3, dan Tahap 5**.

---

## 1. Identitas Brand & Shared-Element Brand Break (Wajib)

1. **Identitas Channel:**
   - **Nama Brand:** `Afif Edu` (`Afif` biru `#0084FF` atau putih `#F8FAFC` di dalam pill gelap + badge `Edu` vermilion `#FF4B2B`).
   - **Logo:** `public/assets/logo-afifedu.png` (ligatur `ae` dalam lingkaran putih, selalu dimuat via `staticFile('assets/logo-afifedu.png')`).
2. **Struktur Episode (`Hook → Brand Break → Materi → Penutup`):**
   - Tepat setelah **Scene 01 (Hook)**, wajib hadir **Scene 01B (Brand Break)** berdurasi `~5–6 detik` dengan narasi:
     > *"Yuk, belajar bareng Afif Edu tentang [topik spesifik episode ini]!"*
3. **Overlay Logo Persisten (`AfifEduMorphOverlay.tsx`):**
   - **DILARANG** menempelkan watermark terpisah di dalam masing-masing scene.
   - Pasang `<AfifEduMorphOverlay />` satu kali di `VideoMain.tsx` di atas `<TransitionSeries>`:
     - Di Scene 01: tampil sebagai pill kecil di kanan atas (`right: 140`, `width: 198`, `height: 50`, `boxSizing: 'border-box'`).
     - Masuk Scene 01B: lingkaran `ae` meluncur dan membesar mulus ke tengah (`276 px`) dengan cincin orbital biru-oranye, didampingi pill `"YUK, BELAJAR BARENG"`, lockup `Afif Edu`, kartu judul topik, dan **3 chip ringkasan materi dalam 1 baris simetris**.
     - Keluar Scene 01B → Scene 02: lingkaran `ae` mengecil dan mendarat presisi kembali ke pusat lingkaran di dalam pill `198×50 px`.

---

## 2. Gaya *Continuous 3D Cutaway* (Sinkronisasi Klausa → Aksi 3D)

1. **Ritme Animasi Per Klausa (`2,0–3,5 Detik` / `5–9 Kata`):**
   - Jangan pernah membiarkan panggung 3D diam statis sepanjang 15–20 detik.
   - Setiap klausa narasi (`voCue` → `beatFrames[i]`) wajib memicu **1 perubahan fisik 3D atau gerak kamera bertujuan**:
     - Cangkang objek berubah dari *opaque* menjadi kaca *X-Ray* transparan (`xray: 0 → 1`),
     - Potongan melintang (*cutaway*) terbuka memperlihatkan komponen dalam,
     - Kolom cairan/piston/jarum dial/partikel bergerak mengikuti parameter `level` atau `phase`,
     - Kamera bergeser mulus dari *wide context* menuju *macro detail* (*wide-first, then zoom*).
2. **Sistem Panggung Dua Dunia (*Dual-World Stage*):**
   - **Panggung A — Lingkungan/Meja Nyata (`world="grounded"`):** Dipakai pada **Scene 01 (Hook)**, analogi benda sehari-hari, dan **Scene Penutup/Kuis**. Menggunakan pencahayaan natural hangat dan permukaan meja/lingkungan kontekstual.
   - **Panggung B — Studio Teknis Blueprint (`world="blueprint"`, `#08162B` bergrid cyan tipis):** Dipakai pada **Scene 02–05** saat membedah mekanisme internal, *X-Ray*, aliran kalor/fluida/partikel, dan kalibrasi skala. Gunakan `ScanWipeOverlay` (`18 frame`) saat berpindah antar-dunia agar transisi terasa menyatu tanpa *hard cut* kasar.
3. **Micro-HUD Ringan (80–90% Kanvas 3D Terbuka!):**
   - Hindari kotak putih besar yang menutupi panggung 3D selama animasi mekanis berlangsung. Gunakan komponen di `src/components/MicroHUD.tsx`:
     - **`OpenCanvasHeader`**: Gradasi pelindung atas + kicker monospace + judul 1–2 baris beraksen warna.
     - **`MicroCallout`** (`210–310 px`): Badge gelap `rgba(10, 18, 34, 0.93)` berisi `• NAMA KOMPONEN` + fungsi singkat `2–4 kata` + garis penunjuk putih ke titik 3D hasil `project3DToScreen()`.
     - **`MiniTelemetryGauge`** (`174 px`): Busur indikator *live* + angka `tabular-nums` di sudut kiri (`27 °C → 45 °C`, `0 K`, `820 °C`).
     - **`MythFactBadge`**: Badge `• MITOS` yang dicoret garis merah animatif kiri-ke-kanan lalu memunculkan `• FAKTA` hijau.
     - **`ModeledBadge`**: Pill jujur `DIMODELKAN` saat skala/kecepatan partikel 3D disederhanakan demi kejelasan visual.
     - **`CleanOutlinedSubtitle`**: Subtitle karaoke `2–4 kata` per baris di `bottom: 350px` (area aman 9:16), teks putih ber-outline hitam tebal dengan kata aktif berwarna kuning `#FACC15` dan jarak kata `gap: '8px 18px'` agar tidak pernah berdempetan.

---

## 3. Karakter Faceless, Rumus Matematika & Safe Zone 9:16

1. **Karakter 100% Faceless & Hemat Memori (`FacelessActor3D.tsx`):**
   - Hanya tampilkan tangan atau figur manusia bila tindakannya benar-benar membantu penjelasan (mis. mencelupkan dua tangan ke mangkuk air, menekan tuas, memegang benda uji). Jangan menampilkan presenter pasif yang sekadar menunjuk teks.
   - Seluruh figur/tangan wajib **100% Faceless** (kepala polos halus tanpa mata, hidung, mulut). Di VM Muse, gunakan geometri Three.js prosedural di `FacelessActor3D.tsx` (tanpa file `.glb` besar) dan arahkan pangkal lengan masuk dari tepi luar kiri/kanan layar.
2. **Kartu Perhitungan Matematika Bertahap (`StepMathCard`):**
   - Posisikan objek/alat ukur 3D utuh di sisi kiri panggung, dan tampilkan `StepMathCard` di sisi kanan (atau bagian atas/bawah yang tidak menutupi alat).
   - Munculkan langkah demi langkah sinkron dengan `beatFrames`:
     - Biru (`#1D4ED8`) = Nilai awal / langkah 1,
     - Oranye (`#EA580C`) = Substitusi / perkalian perantara eksplisit,
     - Hijau (`#15803D`) = Hasil akhir satuan tujuan.
   - Wajib menggunakan `fontVariantNumeric: 'tabular-nums'` dan tanda koma (`,`) untuk desimal Bahasa Indonesia (`0,01 cm`, `7,8 g/cm³`).
3. **Safe Zone Vertikal 9:16 (`1080×1920`):**
   - Area aman elemen teks & HUD: `top >= 180px`, `left >= 72px`, `right >= 140px`, `bottom >= 340px` agar tidak tertutup UI Shorts/Reels/TikTok.
