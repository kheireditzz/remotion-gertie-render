// 2.98D — naik satu langkah dari 2.8D (Kondo 6 Des 01:59 WIB, "naikkan lagi
// carakternya 2,98D"). Tetap stickman 2D vektor (BUKAN model 3D penuh):
// shading volumetrik LEBIH KUAT dari 2.8D — tiap bagian tubuh punya highlight
// jelas + core shadow + reflected light (seperti shading render 3D), ambient
// occlusion lembut di pertemuan anggota tubuh, rim lebih kuat, hint sisi di
// tepi siluet, drop shadow lembut (blob di world.ts). Identitas TETAP.
// Semua overlay tetap gradien murah + source-atop (TANPA filter/self-drawImage
// — filter saturate dilarang, penyebab timeout f732; lihat catatan apply28).
// Kunci Pool: `|298` (beda dari `|28` supaya tidak tertukar di cache).
//   1. shading gradien volumetrik: cahaya atas terang -> bawah gelap
//      (top-light + bottom-shade, meniru cahaya jatuh di benda berisi);
//   2. rim light hangat di tepi sisi-matahari (kanan-atas);
//   3. highlight "pillowy" lembut di kepala + torso (bentuk sedikit mengembang);
//   4. warna lebih jenuh (saturate 1.18) — palet lebih kaya.
// Semua overlay digambar dengan globalCompositeOperation "source-atop"
// (hanya menintai piksel karakter yang sudah ada — tidak bocor ke latar),
// SETELAH bodySide/bodyFront selesai. Dipakai dengan membungkus draw fn:
//   (p) => { bodySide(p, outfit, {...}); apply28(p); }
// Kunci Pool HARUS beda antara varian 2.5D dan 2.8D (mis. `|28`).
// Kalau hasil cek frame kelihatan aneh/rusak -> JANGAN dipakai, balik ke 2.5D.
import type { Pen } from "./assets/characters/toon";

export const apply28 = (p: Pen): void => {
  const g = p.g;
  const W = g.canvas.width, H = g.canvas.height;
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = "source-atop";
  // 1a. cahaya atas: terang hangat di sepertiga atas -> transparan
  let gr = g.createLinearGradient(0, 0, 0, H * 0.45);
  gr.addColorStop(0, "rgba(255,244,214,0.30)");
  gr.addColorStop(1, "rgba(255,244,214,0)");
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H * 0.45);
  // 1b. bayangan bawah: transparan -> gelap dingin di sepertiga bawah
  gr = g.createLinearGradient(0, H * 0.55, 0, H);
  gr.addColorStop(0, "rgba(24,12,48,0)");
  gr.addColorStop(1, "rgba(24,12,48,0.20)");
  g.fillStyle = gr;
  g.fillRect(0, H * 0.55, W, H * 0.45);
  // 2. rim hangat di tepi sisi-matahari (kanan): transparan -> oranye hangat
  gr = g.createLinearGradient(W * 0.62, 0, W, 0);
  gr.addColorStop(0, "rgba(255,176,102,0)");
  gr.addColorStop(1, "rgba(255,176,102,0.28)");
  g.fillStyle = gr;
  g.fillRect(W * 0.62, 0, W * 0.38, H);
  // 3. highlight pillowy: kepala + torso (pusat sesuai kartu desain 600x1000,
  // skala tekstur 720x1200: kepala ~(0.5, 0.30), torso ~(0.5, 0.64))
  let rg = g.createRadialGradient(W * 0.5, H * 0.3, 0, W * 0.5, H * 0.3, W * 0.26);
  rg.addColorStop(0, "rgba(255,255,255,0.20)");
  rg.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = rg;
  g.fillRect(0, 0, W, H);
  rg = g.createRadialGradient(W * 0.5, H * 0.64, 0, W * 0.5, H * 0.64, W * 0.3);
  rg.addColorStop(0, "rgba(255,255,255,0.12)");
  rg.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = rg;
  g.fillRect(0, 0, W, H);
  // 4. warna lebih jenuh — DITARIK (6 Des ~01:36 WIB): saturate via g.filter +
  // self-drawImage TERLALU LAMBAT di SwiftShader (software) — satu frame cut
  // (f732, 8 kartu redraw sekaligus) membuat page tidak responsif >30 dtk dan
  // Remotion still TIMEOUT ("Timed out evaluating page function"). Gradien
  // (1-3) di atas tetap jalan dan murah (fillRect) — itu yang memberi volume
  // + rim. Saturasi dijaga lewat outfit vivid (palet es puter), bukan filter.
  // Verdict ulang (still e7a0749c, gradien SAJA): 2.8D masih menang TIPIS —
  // rim hangat di tepi kanan + top-light di topi masih kelihatan, jaket tidak
  // se-kaya versi saturate tapi tetap lebih hidup dari 2.5D datar; tidak ada
  // artefak. DIPAKAI di video (gradien saja).
  g.restore();
};

/** 2.98D — apply298: semua yang ada di apply28, dibuat LEBIH KUAT + 3 hal baru
 *  (core shadow, reflected light, ambient occlusion) supaya karakter terasa
 *  nyaris 3D tapi tetap stickman kita. Dipakai dengan membungkus draw fn:
 *    (p) => { bodySide(p, outfit, {...}); apply298(p); }
 *  Kunci Pool HARUS `|298`. Kalau cek frame kelihatan aneh/rusak (noda gelap,
 *  wajah kotor, bentuk aneh) -> balik ke apply28 (2.8D) — jangan dipaksakan.
 */
export const apply298 = (p: Pen): void => {
  const g = p.g;
  const W = g.canvas.width, H = g.canvas.height;
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = "source-atop";
  // 1. highlight atas LEBIH KUAT (0,42 — v2.8D 0,30): permukaan atas menangkap matahari
  let gr = g.createLinearGradient(0, 0, 0, H * 0.45);
  gr.addColorStop(0, "rgba(255,244,214,0.42)");
  gr.addColorStop(1, "rgba(255,244,214,0)");
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H * 0.45);
  // 2. CORE SHADOW (BARU): pita gelap dingin di tengah-bawah badan (50-76%,
  //    puncak ~62%) — inti bayangan bentuk bulat yang disinari dari atas.
  gr = g.createLinearGradient(0, H * 0.5, 0, H * 0.76);
  gr.addColorStop(0, "rgba(24,12,48,0)");
  gr.addColorStop(0.45, "rgba(24,12,48,0.18)");
  gr.addColorStop(1, "rgba(24,12,48,0)");
  g.fillStyle = gr;
  g.fillRect(0, H * 0.5, W, H * 0.26);
  // 3. REFLECTED LIGHT (BARU): pantulan hangat dari tanah/lantai di bagian
  //    bawah (78-100%) — trio shading 3D: highlight / core shadow / bounce.
  gr = g.createLinearGradient(0, H * 0.78, 0, H);
  gr.addColorStop(0, "rgba(255,176,102,0)");
  gr.addColorStop(1, "rgba(255,176,102,0.14)");
  g.fillStyle = gr;
  g.fillRect(0, H * 0.78, W, H * 0.22);
  // 4. bayangan bawah (0,22 — v2.8D 0,20): gelap dingin di sepertiga bawah
  gr = g.createLinearGradient(0, H * 0.55, 0, H);
  gr.addColorStop(0, "rgba(24,12,48,0)");
  gr.addColorStop(1, "rgba(24,12,48,0.22)");
  g.fillStyle = gr;
  g.fillRect(0, H * 0.55, W, H * 0.45);
  // 5. rim hangat kanan LEBIH KUAT (0,45 — v2.8D 0,28) + sisi kiri gelap
  //    (permukaan yang berputar menjauh dari matahari = hint ketebalan/sisi)
  gr = g.createLinearGradient(W * 0.58, 0, W, 0);
  gr.addColorStop(0, "rgba(255,176,102,0)");
  gr.addColorStop(1, "rgba(255,176,102,0.45)");
  g.fillStyle = gr;
  g.fillRect(W * 0.58, 0, W * 0.42, H);
  gr = g.createLinearGradient(0, 0, W * 0.2, 0);
  gr.addColorStop(0, "rgba(24,12,48,0.14)");
  gr.addColorStop(1, "rgba(24,12,48,0)");
  g.fillStyle = gr;
  g.fillRect(0, 0, W * 0.2, H);
  // 6. AMBIENT OCCLUSION (BARU) lembut di pertemuan anggota tubuh dengan badan:
  //    bawah dagu/leher (~38%), ketiak kiri-kanan (~47%), pangkal kaki/pinggang
  //    (~70%). Posisi RELATIF kartu (kepala ~30%, torso 30-70%) — pita SANGAT
  //    lembut (alpha ≤0,12) supaya geser sedikit antar mode (ride/march/stand)
  //    tetap terbaca sebagai shading alami, bukan noda. Dicek di still
  //    perbandingan; kalau tampak seperti noda -> hapus bagian ini.
  let rg = g.createRadialGradient(W * 0.5, H * 0.38, 0, W * 0.5, H * 0.38, W * 0.24);
  rg.addColorStop(0, "rgba(24,12,48,0.12)");
  rg.addColorStop(1, "rgba(24,12,48,0)");
  g.fillStyle = rg;
  g.fillRect(0, 0, W, H);
  rg = g.createRadialGradient(W * 0.38, H * 0.47, 0, W * 0.38, H * 0.47, W * 0.1);
  rg.addColorStop(0, "rgba(24,12,48,0.10)");
  rg.addColorStop(1, "rgba(24,12,48,0)");
  g.fillStyle = rg;
  g.fillRect(0, 0, W, H);
  rg = g.createRadialGradient(W * 0.62, H * 0.47, 0, W * 0.62, H * 0.47, W * 0.1);
  rg.addColorStop(0, "rgba(24,12,48,0.10)");
  rg.addColorStop(1, "rgba(24,12,48,0)");
  g.fillStyle = rg;
  g.fillRect(0, 0, W, H);
  rg = g.createRadialGradient(W * 0.5, H * 0.7, 0, W * 0.5, H * 0.7, W * 0.26);
  rg.addColorStop(0, "rgba(24,12,48,0.10)");
  rg.addColorStop(1, "rgba(24,12,48,0)");
  g.fillStyle = rg;
  g.fillRect(0, 0, W, H);
  // 7. highlight pillowy LEBIH KUAT: kepala 0,30 (v2.8D 0,20), torso 0,20 (0,12)
  rg = g.createRadialGradient(W * 0.5, H * 0.3, 0, W * 0.5, H * 0.3, W * 0.26);
  rg.addColorStop(0, "rgba(255,255,255,0.30)");
  rg.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = rg;
  g.fillRect(0, 0, W, H);
  rg = g.createRadialGradient(W * 0.5, H * 0.64, 0, W * 0.5, H * 0.64, W * 0.3);
  rg.addColorStop(0, "rgba(255,255,255,0.20)");
  rg.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = rg;
  g.fillRect(0, 0, W, H);
  // 8. KEJENUHAN: TIDAK pakai filter (dilarang — penyebab timeout f732).
  //    Kekayaan warna dicapai lewat kontras: highlight lebih terang + core
  //    shadow lebih dalam + rim lebih hangat (mata membaca kontras sebagai
  //    kejenuhan). Outfit tetap vivid (palet es puter).
  g.restore();
};
