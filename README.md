<div align="center">

# 🎬 Remotion Cartoon 3D Studio & Cloud Renderer

[![Render Remotion Video](https://github.com/kheireditzz/remotion-gertie-render/actions/workflows/render.yml/badge.svg)](https://github.com/kheireditzz/remotion-gertie-render/actions/workflows/render.yml)
[![Remotion](https://img.shields.io/badge/Remotion-v4.0.547-blue.svg?logo=react&logoColor=white)](https://remotion.dev)
[![React Three Fiber](https://img.shields.io/badge/Three.js-R3F-black.svg?logo=three.js&logoColor=white)](https://docs.pmnd.rs/react-three-fiber)
[![Cloud Render](https://img.shields.io/badge/Cloud%20Renderer-GitHub%20Actions-2088FF.svg?logo=github-actions&logoColor=white)](https://github.com/features/actions)
[![License: Private](https://img.shields.io/badge/License-Private-red.svg)](#)

<p align="center">
  <b>Mesin Produksi Video Pendek Vertikal (9:16) & Horizontal (16:9) Otomatis</b><br/>
  Menggabungkan karakter animasi 2D di dunia kartun 3D Three.js dengan rendering cloud berkecepatan tinggi tanpa membebani perangkat lokal.
</p>

---

</div>

## 🌟 Fitur Utama

- 🎨 **Dunia 3D Kartun Warna-Warni:** Dibangun dengan `@react-three/fiber`, Three.js shaders kustom, dan cel-shading bergaris tinta hitam (*black ink outlines*).
- 🧑‍🎨 **Karakter 2D Kartun Flat:** Animasi ekspresif terkoordinasi dengan ketukan suara dan dialog voiceover.
- ⚡ **Cloud Rendering Gratis & Cepat:** Didukung oleh GitHub Actions CI/CD dengan optimasi SwiftShader Software WebGL (`--gl=swangle`) dan konkurensi CPU multi-core.
- 🔊 **Sinkronisasi Audio & SFX Presisi:** Otomatis menggabungkan video frame-by-frame dengan mix narasi audio definisi tinggi via FFmpeg.
- 📦 **Download MP4 Siap Tonton:** Setiap kali proses render selesai, video MP4 langsung tersedia di menu **Artifacts** repositori.

---

## 📽️ Daftar Proyek & Video Animasi

| No | Nama Komposisi | Format | Rasio | Durasi / Frames | Deskripsi Cerita |
|:---:|:---|:---:|:---:|:---:|:---|
| 1 | `GertieShort` | Vertikal | 9:16 | 2.459 frames (~82s) | Kisah animasi legendaris Gertie the Dinosaur |
| 2 | `BridgeShort` | Vertikal | 9:16 | 2.050 frames (~68s) | *The Bridge That Fell for a Song* (Jembatan gantung & barisan tentara) |
| 3 | `MolassesVertical` | Vertikal | 9:16 | 8.734 frames (3 Ep) | Tragedi Banjir Sirup Molasses Boston 1919 (Edisi Shorts) |
| 4 | `MolassesShort` | Horizontal | 16:9 | 8.734 frames | Edisi layar lebar dokumenter kartun Molasses |
| 5 | `StHelensShort` | Vertikal | 9:16 | ~2.100 frames | Letusan dahsyat Gunung St. Helens 1980 |
| 6 | `WrightShort` | Vertikal | 9:16 | ~2.200 frames | Penerbangan pertama bersejarah Wright Brothers |
| 7 | `Apollo11` | Vertikal | 9:16 | ~2.400 frames | Misi pendaratan manusia pertama di bulan |
| 8 | `Apollo13` | Vertikal | 9:16 | ~2.300 frames | Penyelamatan dramatis misi Apollo 13 |
| 9 | `AlaskaQuake` | Vertikal | 9:16 | ~2.100 frames | Gempa bumi terdahsyat Great Alaska Earthquake 1964 |
| 10 | `ChicagoFire` | Vertikal | 9:16 | ~2.000 frames | Kebakaran hebat Great Chicago Fire 1871 |
| 11 | `HudsonMiracle` | Vertikal | 9:16 | ~2.200 frames | Pendaratan darurat legendaris di Sungai Hudson |
| 12 | `NiagaraBarrel` | Vertikal | 9:16 | ~1.950 frames | Aksi nekat terjun Air Terjun Niagara dalam tong kayu |

---

## 🚀 Cara Merender Video di Cloud (1-Klik)

Tidak perlu menggunakan komputer berspesifikasi tinggi atau membuat HP panas! Semua proses rendering dilakukan oleh server cloud:

1. Buka tab **[Actions](https://github.com/kheireditzz/remotion-gertie-render/actions)** pada repositori ini.
2. Di sidebar sebelah kiri, klik workflow **Render Remotion Video**.
3. Klik tombol **Run workflow** di sebelah kanan:
   - **Nama Composition Remotion:** Masukkan nama komposisi (misal: `GertieShort`, `BridgeShort`, `StHelensShort`).
   - **Rentang Frame:** Biarkan default atau tentukan frame yang ingin di-render (contoh: `0-2458`).
4. Klik tombol hijau **Run workflow**.
5. Tunggu sekitar **15 - 20 menit**. Setelah selesai, klik judul run lalu unduh file MP4 di bagian **Artifacts** (`GertieShort-MP4`).

---

## 💻 Menjalankan Secara Lokal (Opsional)

### Prasyarat
- Node.js v20+
- FFmpeg terpasang di sistem

```bash
# 1. Klon repositori
git clone https://github.com/kheireditzz/remotion-gertie-render.git
cd remotion-gertie-render

# 2. Pasang dependensi
npm install

# 3. Pratinjau langsung di Remotion Studio (Browser)
npm start

# 4. Render video lokal
npm run build
```

---

<div align="center">
  <sub>Dibangun dengan dedikasi penuh menggunakan Remotion, React Three Fiber & GitHub Actions.</sub><br/>
  <sub>© 2026 <b>kheireditzz</b>. Seluruh hak cipta dilindungi.</sub>
</div>
