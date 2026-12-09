// Static scenery for Sailors Storm Oil — "WHY SAILORS CARRIED STORM OIL" (Video 108).
// SATU kapal layar kayu 3 tiang 1757 di Atlantik dalam SATU dunia:
// - KAPAL (x -11..11, dek z -3..3, y=0): lambung gelap + garis putih,
//   dek papan + dark seams, haluan + buritan terangkat, tiang utama +
//   tiang depan + tiang belakang (kayu + tali-temali/rigging), layar kain
//   krem terkembang (kain 2 sisi + jahitan + billow), pagar dek (railing
//   kayu), barel + peti + gulungan tali, roda kemudi (helm) di buritan,
//   bowsprit + jib segitiga + staysail. Bentuk/warna/proporsi = foto 01.
// - LAUT: permukaan air 3D 500x500 di y -2,2 (vertex sinus, digerakkan
//   world.ts — amplitudo badai 0,55, tenang 0,08; diredam di alur halus +
//   area sheen), BUKAN lantai biru datar; buih putih di sekitar lambung.
// - ALUR HALUS: strip air tenang cermin di belakang kapal (x -26..-11).
// - KOLAM S4 (cutaway, x 60, z 40): rumput + batu + kolam cermin.
// - SEKOCI S7b: perahu kayu ujung melengkung naik (foto 05) + bangku +
//   papan "STORM OIL" (teks diegetik, dihitung muat di kanvas 1024px) +
//   kaleng minyak di dalamnya.
// - PROP KUNCI (3D volumetrik + PBR, foto referensi wajib): kaleng minyak
//   timah (foto 02: badan kendi timah gelap + moncong runcing + pegangan
//   cincin + tutup + kenop merah-cokelat), barel kayu (foto 02: badan
//   menggembung + papan vertikal + 4-6 cincin besi), sendok teh perak
//   (S4), sekoci (S7).
// Anti-flicker: bidang lantai/dinding berjarak 0,05-0,1 m, tidak koplanar.
// BLOOM: sumber cahaya HARUS HDR (warna > 1,0) — celah awan keemasan
// (world.ts) + matahari tenang.
import * as THREE from "three";
import { lam, Kit, Ray } from "./build";
import { rng, ctex, rep, planks, grass, water } from "./paint";

export type ShipSet = {
  shipGroup: THREE.Group; oceanGroup: THREE.Group; pondGroup: THREE.Group;
  lifeboatGroup: THREE.Group; propsGroup: THREE.Group;
  oceanMesh: THREE.Mesh; oceanBase: Float32Array;
  wakeMesh: THREE.Mesh;
  oilCanGroup: THREE.Group; oilCanLifeboat: THREE.Group; spoonGroup: THREE.Group;
  pourStream: THREE.Mesh; pourSplash: THREE.Mesh;
  sheenPond: THREE.Mesh; sheenPour: THREE.Mesh; sheenMacro: THREE.Mesh; sheenCalm: THREE.Mesh;
  /** Patch riak makro S6 (v2): bidang air bertekstur di (3,-1,98,5,8) +
   *  materialnya (offset digeser world.ts supaya air bergerak). */
  macroWater: THREE.Mesh; macroWaterMat: THREE.MeshStandardMaterial;
  windStreaks: THREE.Mesh[];
  foamPatches: THREE.Mesh[]; spray: THREE.Mesh[];
  /** Ombak pecah di pagar S5 (v2): 6 gumpal buih di (x 1..4, z 2,95). */
  crashSpray: THREE.Mesh[];
  farShipGroup: THREE.Group;
  boardMesh: THREE.Mesh;
  /** grup DALAM sekoci (posisi dunia 6,-2,1,9) — dipakai world.ts untuk
   *  bob/roll. JANGAN pakai lifeboatGroup (grup luar di 0,0,0) untuk bob:
   *  v1 set lifeboatGroup.position.y = -2,1 -> sekoci tenggelam 2,1 m di
   *  bawah laut (y -4,2) + roll mengayun 0,5 m (pivot di 0,0,0, 10,8 m
   *  dari sekoci) — terbukti still S7b f1760: sekoci TIDAK terlihat. */
  lifeboat: THREE.Group;
  pondWaterMat: THREE.MeshStandardMaterial;
};
export type RandomSet = ShipSet;

const box = (mat: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number, ry = 0): THREE.Mesh => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = true; m.receiveShadow = true;
  return m;
};
const cyl = (mat: THREE.Material, rt: number, rb: number, h: number, x: number, y: number, z: number, seg = 12): THREE.Mesh => {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
  return m;
};
const sph = (mat: THREE.Material, r: number, x: number, y: number, z: number, sx = 1, sy = 1, sz = 1): THREE.Mesh => {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 24), mat);
  m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = true; m.receiveShadow = true;
  return m;
};
/** batang lurus antara dua titik (rigging / tiang / gagang) */
const strut = (mat: THREE.Material, a: [number, number, number], b: [number, number, number], r: number): THREE.Mesh => {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
  const len = va.distanceTo(vb);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 6), mat);
  m.position.copy(va).add(vb).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize());
  m.castShadow = true; m.receiveShadow = true;
  return m;
};

/** Layar kain krem (foto 01 — tall ship badai): putih/krem membusung,
 *  SEAM PANEL HORIZONTAL saja, lipatan lembut, lawan langit badai abu
 *  gelap. PERBAIKAN v2 (cacat 5): garis PUTUS-PUTUS + grid vertikal
 *  DIHAPUS TOTAL — v1: setLineDash([10,8]) tiap 128 px (= tiap 12,5 cm
 *  di dunia, karena tekstur tiling 1 m) membentuk grid putus-putus di
 *  seluruh layar + garis horizontal jatuh setinggi mata Raka (terbukti
 *  hook-f60, s1-f15, v5-s-500, s7d-f2100). Sekarang: seam horizontal
 *  SOLID lembut tiap 512 px (= 0,5 m, skala panel kain asli, ikut
 *  ref 01), tint per pita horizontal ±3%, 4 lipatan vertikal gradien
 *  lembut alpha 0,12. Tekstur 1024² (RepeatWrapping — gradasi dibuat
 *  halus supaya tiling tiap 1 m di jib/staysail tidak kentara). */
const sailTex = () => ctex("ssSail", 1024, 1024, (g) => {
  // gradasi vertikal hangat: kain diterangi matahari dari atas
  const gr = g.createLinearGradient(0, 0, 0, 1024);
  gr.addColorStop(0, "#f7f0dd"); gr.addColorStop(0.55, "#efe6cd"); gr.addColorStop(1, "#e6dac0");
  g.fillStyle = gr; g.fillRect(0, 0, 1024, 1024);
  // variasi tint per pita kain HORIZONTAL (tiap 512 px = 0,5 m, ±3%)
  for (let y = 0, i = 0; y < 1024; y += 512, i++) {
    g.fillStyle = `rgba(120,95,50,${i % 2 === 0 ? 0.03 : 0.05})`;
    g.fillRect(0, y, 1024, 512);
  }
  // lipatan vertikal lembut (kain mengembang): pita gradien alpha ~0,12
  for (let i = 0; i < 4; i++) {
    const x0 = 130 + i * 250;
    const lg = g.createLinearGradient(x0 - 60, 0, x0 + 60, 0);
    lg.addColorStop(0, "rgba(90,70,40,0)"); lg.addColorStop(0.5, "rgba(90,70,40,0.12)"); lg.addColorStop(1, "rgba(90,70,40,0)");
    g.fillStyle = lg; g.fillRect(x0 - 60, 0, 120, 1024);
  }
  // seam panel HORIZONTAL solid lembut (bukan putus-putus, bukan vertikal)
  g.strokeStyle = "rgba(120,100,60,0.28)"; g.lineWidth = 3;
  for (let y = 512; y < 1024; y += 512) { g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke(); }
  // bayangan lembut tepat di bawah tiap seam (lipatan kain)
  g.strokeStyle = "rgba(90,70,40,0.10)"; g.lineWidth = 8;
  for (let y = 512; y < 1024; y += 512) { g.beginPath(); g.moveTo(0, y + 6); g.lineTo(1024, y + 6); g.stroke(); }
  // highlight billow lembut di tengah (kain mengembang ke arah kamera)
  const bg = g.createRadialGradient(512, 512, 50, 512, 512, 480);
  bg.addColorStop(0, "rgba(255,250,235,0.18)"); bg.addColorStop(1, "rgba(255,250,235,0)");
  g.fillStyle = bg; g.fillRect(0, 0, 1024, 1024);
});
/** Alur halus (wake): tepi LEMBUT memudar (alpha gradient) — v1 bidang
 *  abu-abu tepi keras terbaca seperti panel/papan mengambang (terbukti
 *  still S2 f200). */
const wakeTex = () => ctex("ssWake", 256, 128, (g) => {
  g.clearRect(0, 0, 256, 128);
  const gr = g.createRadialGradient(128, 64, 10, 128, 64, 120);
  // C1 (Video 108 ronde 2): DIPERKUAT — v3 alur nyaris tak terbaca
  // (kontras vs ombak terlalu lemah, terbukti piksel S2 f300).
  gr.addColorStop(0, "rgba(255,255,255,1)");
  gr.addColorStop(0.7, "rgba(255,255,255,0.75)");
  gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 128);
  // alur memanjang (streak horizontal lembut)
  g.strokeStyle = "rgba(255,255,255,0.5)"; g.lineWidth = 3;
  for (let i = 0; i < 6; i++) {
    const y = 24 + i * 16;
    g.beginPath(); g.moveTo(20, y); g.lineTo(236, y + (i % 2 === 0 ? 4 : -4)); g.stroke();
  }
});
/** Buih: bintik putih lembut (radial gradient, tepi memudar) — v1 lingkaran
 *  datar 12-segmen terbaca seperti kertas putih (terbukti still S2 f200). */
const foamTex = () => ctex("ssFoam", 128, 128, (g) => {
  g.clearRect(0, 0, 128, 128);
  const gr = g.createRadialGradient(64, 64, 4, 64, 64, 60);
  gr.addColorStop(0, "rgba(255,255,255,0.9)");
  gr.addColorStop(0.6, "rgba(255,255,255,0.45)");
  gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});
/** Sheen minyak (foto 03): kilau pelangi berpendar + swirl marmer di atas
 *  air — lapisan TIPIS, tepi tidak beraturan, area air jernih di antaranya.
 *  PERBAIKAN (cacat 6): blob alpha 0,8 -> 0,47 + swirl alpha 0,3 -> 0,15 +
 *  tepi disc MEMUDAR radial (destination-in) — v1: tepi disc keras +
 *  blob raksasa menutupi separuh frame (terbukti f1400/f1760/f1900/f2100). */
const sheenTex = () => ctex("ssSheen", 512, 512, (g, r) => {
  g.clearRect(0, 0, 512, 512);
  const cols = ["#4a7ac8", "#8a5ac8", "#c85aa8", "#3aa888", "#d8b83a", "#e87a3a"];
  // C3 (Video 108 ronde 2): blob 26 -> 16 — film minyak TIPIS: air biru
  // + riak harus terlihat DI ANTARA blob pelangi, bukan sup pelangi
  // penuh frame (terbukti v4 f1400).
  for (let i = 0; i < 16; i++) {
    const x = 256 + (r() - 0.5) * 360, y = 256 + (r() - 0.5) * 360, rad = 30 + r() * 90;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, cols[Math.floor(r() * cols.length)] + "77");
    gr.addColorStop(1, cols[Math.floor(r() * cols.length)] + "00");
    g.fillStyle = gr;
    g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill();
  }
  // swirl marmer (garis melengkung tipis, putih-perak) — LEMBUT (v1 alpha
  // 0,55 garis 3 px terbaca seperti coretan putih di makro, terbukti f1400).
  // C3: 10 -> 6 busur, alpha 0,15 -> 0,08 — film tipis, bukan coretan.
  g.strokeStyle = "rgba(240,240,255,0.08)"; g.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    g.beginPath();
    const cx = 256 + (r() - 0.5) * 300, cy = 256 + (r() - 0.5) * 300;
    g.arc(cx, cy, 40 + r() * 120, r() * Math.PI * 2, r() * Math.PI * 2 + 1.5 + r() * 2);
    g.stroke();
  }
  // tepi disc MEMUDAR (destination-in): tidak ada tepi keras diagonal
  // di air — alpha penuh sampai r 0,85, lalu luruh ke 0 di tepi disc.
  g.globalCompositeOperation = "destination-in";
  const edge = g.createRadialGradient(256, 256, 180, 256, 256, 256);
  edge.addColorStop(0, "rgba(0,0,0,1)"); edge.addColorStop(0.85, "rgba(0,0,0,1)"); edge.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = edge; g.fillRect(0, 0, 512, 512);
  g.globalCompositeOperation = "source-over";
});
/** Sheen MAKRO (foto 03, v2): film minyak marmer VIVID skala KECIL —
 *  banyak blob kecil (10-60 px) + swirl rapat, leading edge pucat.
 *  v1/v2: sheenTex blob raksasa (30-120 px, 16 buah) + swirl samar ->
 *  di makro terbaca blur abstrak biru/ungu, bukan film minyak (terbukti
 *  s6-f1350 + s6-f1440 + v5-s-1400). Tekstur ini HANYA untuk disc makro
 *  (r 2,0) dengan opasitas tinggi; disc lain pakai sheenTex / sheenTexCalm. */
const sheenTexMacro = () => ctex("ssSheenMacro", 512, 512, (g, r) => {
  g.clearRect(0, 0, 512, 512);
  // v2d: warna PASTEL + alpha rendah (0,30) + 26 blob — v2c: 60 blob
  // jenuh alpha 0,70 (magenta/ungu/teal neon) -> di makro full-frame
  // terbaca sup neon psikedelik, bukan film minyak tipis (terbukti
  // s6-f1350 v2c). Film minyak nyata = warna interferensi PUCAT
  // (emas pucat, pink pucat, biru pucat) di atas air biru — tint halus.
  const cols = ["#e8d89a", "#e8b8d0", "#a8c8e8", "#b8e0c8", "#c8b8e8", "#e8c8a0"];
  for (let i = 0; i < 26; i++) {
    const x = 256 + (r() - 0.5) * 480, y = 256 + (r() - 0.5) * 480, rad = 10 + r() * 50;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    const c = cols[Math.floor(r() * cols.length)];
    gr.addColorStop(0, c + "4d");
    gr.addColorStop(1, c + "00");
    g.fillStyle = gr;
    g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill();
  }
  // swirl marmer rapat (garis melengkung tipis, alpha 0,20)
  g.strokeStyle = "rgba(255,245,220,0.20)"; g.lineWidth = 1.5;
  for (let i = 0; i < 22; i++) {
    g.beginPath();
    const cx = 256 + (r() - 0.5) * 380, cy = 256 + (r() - 0.5) * 380;
    g.arc(cx, cy, 15 + r() * 70, r() * Math.PI * 2, r() * Math.PI * 2 + 1.2 + r() * 2.2);
    g.stroke();
  }
  // leading edge pucat: busur terang di tepi film
  g.strokeStyle = "rgba(255,250,230,0.5)"; g.lineWidth = 4;
  g.beginPath(); g.arc(256, 256, 225, Math.PI * 1.05, Math.PI * 1.75); g.stroke();
  // tepi disc MEMUDAR (destination-in)
  g.globalCompositeOperation = "destination-in";
  const edge = g.createRadialGradient(256, 256, 180, 256, 256, 256);
  edge.addColorStop(0, "rgba(0,0,0,1)"); edge.addColorStop(0.85, "rgba(0,0,0,1)"); edge.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = edge; g.fillRect(0, 0, 512, 512);
  g.globalCompositeOperation = "source-over";
});
/** Sheen TENANG (v2): kilau emas pucat SANGAT redup — v1: sheenTex pelangi
 *  jenuh di disc calm r5 terbaca blob ungu di air tenang (terbukti
 *  s7b-f1860 + s7d-f2100: noda ungu di bawah kapal). Hanya untuk disc calm. */
const sheenTexCalm = () => ctex("ssSheenCalm", 512, 512, (g, r) => {
  g.clearRect(0, 0, 512, 512);
  for (let i = 0; i < 10; i++) {
    const x = 256 + (r() - 0.5) * 360, y = 256 + (r() - 0.5) * 360, rad = 40 + r() * 80;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, "rgba(216,184,58,0.35)");
    gr.addColorStop(0.6, "rgba(240,230,200,0.15)");
    gr.addColorStop(1, "rgba(240,230,200,0)");
    g.fillStyle = gr;
    g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill();
  }
  g.globalCompositeOperation = "destination-in";
  const edge = g.createRadialGradient(256, 256, 180, 256, 256, 256);
  edge.addColorStop(0, "rgba(0,0,0,1)"); edge.addColorStop(0.85, "rgba(0,0,0,1)"); edge.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = edge; g.fillRect(0, 0, 512, 512);
  g.globalCompositeOperation = "source-over";
});
/** Riak makro (v2, cacat 2): permukaan air jarak dekat — BANYAK cincin
 *  riak halus (garis 1-2 px) + busur wavelet + lekuk gelap, di atas dasar
 *  biru gelap bergradasi. v1: laut vertex sinus panjang gelombang ~50 m
 *  -> datar di skala makro + sheen blur -> void biru (terbukti s6-f1350).
 *  Patch ini (r 2,3 di (3,-1,98,5,8)) memberi air STRUKTUR yang terbaca;
 *  tepi memudar supaya menyatu dengan laut. */
const macroRippleTex = () => ctex("ssMacroRipple", 1024, 1024, (g, r) => {
  // v2e: dasar DITERANGKAN LAGI (#3a7a9e tengah, #1e4a6e tepi) — v2d
  // dasar #16384e hampir hitam -> frame terbaca void gelap, bukan air
  // (terbukti s6-f1350 v2d). Air badai harus terbaca BIRU seperti laut
  // di shot lain (#2a6aa8).
  const gr = g.createRadialGradient(512, 512, 50, 512, 512, 720);
  gr.addColorStop(0, "#3a7a9e"); gr.addColorStop(0.55, "#2a6a8e"); gr.addColorStop(1, "#1e4a6e");
  g.fillStyle = gr; g.fillRect(0, 0, 1024, 1024);
  // bercak cahaya besar (pantul langit badai di air)
  for (let i = 0; i < 8; i++) {
    const x = 100 + r() * 800, y = 100 + r() * 800, rad = 90 + r() * 160;
    const lg = g.createRadialGradient(x, y, 0, x, y, rad);
    lg.addColorStop(0, "rgba(140,180,210,0.16)"); lg.addColorStop(1, "rgba(140,180,210,0)");
    g.fillStyle = lg; g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill();
  }
  // cincin riak halus (v2e: 64 -> 24, LEBIH BESAR + LEBIH REDUP — v2d
  // 64 cincin kecil rapat alpha 0,25-0,5 terbaca coretan abstrak, bukan
  // riak air (terbukti s6-f1350 v2d). Riak nyata = sedikit, besar, samar.)
  for (let i = 0; i < 24; i++) {
    const cx = 512 + (r() - 0.5) * 700, cy = 512 + (r() - 0.5) * 700;
    const rad = 40 + r() * 280;
    const a0 = r() * Math.PI * 2, a1 = a0 + 0.8 + r() * 2.4;
    g.strokeStyle = `rgba(200,225,245,${0.15 + r() * 0.15})`; g.lineWidth = 1.5 + r() * 1.5;
    g.beginPath(); g.arc(cx, cy, rad, a0, a1); g.stroke();
  }
  // wavelet pendek (v2e: 60 -> 30, alpha diturunkan)
  for (let i = 0; i < 30; i++) {
    const x = 60 + r() * 900, y = 60 + r() * 900, len = 12 + r() * 40, ang = r() * Math.PI;
    g.strokeStyle = `rgba(210,230,250,${0.10 + r() * 0.15})`; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len); g.stroke();
  }
  // lekuk gelap (palung riak)
  for (let i = 0; i < 24; i++) {
    const cx = 512 + (r() - 0.5) * 700, cy = 512 + (r() - 0.5) * 700;
    const rad = 20 + r() * 160;
    g.strokeStyle = `rgba(8,20,35,${0.2 + r() * 0.2})`; g.lineWidth = 2 + r() * 2;
    g.beginPath(); g.arc(cx, cy, rad, r() * Math.PI * 2, r() * Math.PI * 2 + 1 + r() * 2); g.stroke();
  }
  // tepi patch MEMUDAR (destination-in)
  g.globalCompositeOperation = "destination-in";
  const edge = g.createRadialGradient(512, 512, 300, 512, 512, 512);
  edge.addColorStop(0, "rgba(0,0,0,1)"); edge.addColorStop(0.75, "rgba(0,0,0,1)"); edge.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = edge; g.fillRect(0, 0, 1024, 1024);
  g.globalCompositeOperation = "source-over";
});
/** Papan "STORM OIL" (diegetik, S7b): "STORM OIL" 900 150px ≈ 810px —
 *  MUAT di kanvas 1024px (pelajaran Drain spanduk "HEAD" terpotong:
 *  teks 1155px di kanvas 1024px). */
const boardTex = () => ctex("ssBoard", 1024, 256, (g) => {
  g.fillStyle = "#8a6a3a"; g.fillRect(0, 0, 1024, 256);
  g.strokeStyle = "#5a4222"; g.lineWidth = 10; g.strokeRect(10, 10, 1004, 236);
  g.fillStyle = "#1f2a1a"; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = "900 150px sans-serif";
  g.fillText("STORM OIL", 512, 132);
});
/** Air kolam: biru jernih + pantul langit terang di tengah.
 *  PERBAIKAN (cacat 7, S4): dicerahkan (#7ab8d8 -> #9fd0e8 tengah) — v1
 *  terlalu gelap, kolam terbaca LUBANG hitam, bukan cermin (f800). */
const pondTex = () => ctex("ssPond", 512, 512, (g) => {
  const gr = g.createRadialGradient(256, 200, 20, 256, 256, 256);
  gr.addColorStop(0, "#9fd0e8"); gr.addColorStop(0.6, "#5a8ab0"); gr.addColorStop(1, "#3a6a8a");
  g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
});

/** Layar persegi dengan billow (mengembang): plane ber-segmen, z melengkung. */
const billowedSail = (w: number, h: number, mat: THREE.Material): THREE.Mesh => {
  const geo = new THREE.PlaneGeometry(w, h, 8, 6);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i);
    const u = (x / w + 0.5), v = (y / h + 0.5);
    pos.setZ(i, 0.28 * Math.sin(Math.PI * u) * Math.sin(Math.PI * v));
  }
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true; m.receiveShadow = true;
  return m;
};
/** Segitiga layar (jib / staysail) di bidang XY. */
const triSail = (a: [number, number], b: [number, number], c: [number, number], mat: THREE.Material): THREE.Mesh => {
  const shape = new THREE.Shape();
  shape.moveTo(a[0], a[1]); shape.lineTo(b[0], b[1]); shape.lineTo(c[0], c[1]); shape.closePath();
  const m = new THREE.Mesh(new THREE.ShapeGeometry(shape), mat);
  m.castShadow = true; m.receiveShadow = true;
  return m;
};
/** Barel kayu (foto 02): badan menggembung (lathe) + papan vertikal +
 *  4 cincin besi galvanis + tutup bundar. */
const barrel = (woodM: THREE.Material, ironM: THREE.Material): THREE.Group => {
  const g = new THREE.Group();
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 10; i++) {
    const t = i / 10, y = t * 0.85;
    const r = 0.30 + 0.09 * Math.sin(Math.PI * t); // menggembung di tengah
    pts.push(new THREE.Vector2(r, y));
  }
  const body = new THREE.Mesh(new THREE.LatheGeometry(pts, 20), woodM);
  body.castShadow = true; body.receiveShadow = true;
  g.add(body);
  // tutup atas + bawah (papan bundar)
  const lid = cyl(woodM, 0.30, 0.30, 0.04, 0, 0.87, 0, 20);
  g.add(lid);
  // 4 cincin besi galvanis
  for (const [y, r] of [[0.10, 0.315], [0.32, 0.375], [0.55, 0.375], [0.76, 0.315]] as [number, number][]) {
    const hoop = new THREE.Mesh(new THREE.TorusGeometry(r, 0.018, 8, 28), ironM);
    hoop.rotation.x = Math.PI / 2; hoop.position.y = y; hoop.castShadow = true;
    g.add(hoop);
  }
  return g;
};
/** Kaleng minyak timah (foto 02): badan kendi timah gelap + moncong runcing
 *  miring ke atas + pegangan cincin + tutup bundar + kenop merah-cokelat.
 *  Origin grup = titik genggam pegangan (tangan karakter menutup gagang). */
const oilCan = (tinM: THREE.Material, knobM: THREE.Material): THREE.Group => {
  const g = new THREE.Group();
  // badan kendi: dasar melebar, menyempit ke leher
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.001, 0), new THREE.Vector2(0.11, 0), new THREE.Vector2(0.12, 0.02),
    new THREE.Vector2(0.10, 0.16), new THREE.Vector2(0.07, 0.26), new THREE.Vector2(0.05, 0.30),
    new THREE.Vector2(0.055, 0.33), new THREE.Vector2(0.001, 0.33),
  ];
  const body = new THREE.Mesh(new THREE.LatheGeometry(pts, 20), tinM);
  body.castShadow = true; body.receiveShadow = true;
  g.add(body);
  // moncong runcing miring ke atas-kiri (corong panjang)
  const spout = cyl(tinM, 0.012, 0.028, 0.22, -0.09, 0.36, 0, 10);
  spout.rotation.z = 0.7;
  g.add(spout);
  // pegangan cincin di sisi kanan (titik genggam = origin grup)
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.014, 8, 20), tinM);
  handle.position.set(0.10, 0.18, 0); handle.castShadow = true;
  g.add(handle);
  // tutup bundar + kenop kayu merah-cokelat
  const lid = cyl(tinM, 0.055, 0.055, 0.02, 0, 0.34, 0, 16);
  g.add(lid);
  const knob = sph(knobM, 0.022, 0, 0.365, 0);
  g.add(knob);
  // geser supaya origin = tengah pegangan (tangan menutup gagang)
  g.position.y = -0.18;
  return g;
};
/** Sendok teh perak: mangkuk pipih + gagang tipis (S4, dipegang Franklin).
 *  Ukuran 1,5x nyata (0,25 m -> 0,38 m) supaya terbaca di still — sendok
 *  teh asli terlalu kecil untuk dibaca di frame (v1: nyaris tak terlihat,
 *  terbukti still S4 f800). Perak SANGAT terang (#eef2f6, metalness 0,35)
 *  supaya tidak gelap di cahaya badai (v1: #d8dce2/metalness 0,6 = gelap). */
const spoon = (silverM: THREE.Material): THREE.Group => {
  const g = new THREE.Group();
  const bowl = sph(silverM, 0.052, 0, 0, 0, 1, 0.45, 1.4);
  g.add(bowl);
  const handle = box(silverM, 0.018, 0.012, 0.24, 0, 0.005, -0.15);
  g.add(handle);
  return g;
};
/** Papan clinker sekoci: garis antar papan + variasi tint per papan
 *  (tekstur dinding samping sekoci — RepeatWrapping, garis tiap 0,125 m
 *  = ~7 papan di sisi sekoci, seperti foto 05). */
const boatPlankTex = () => ctex("ssBoatPlank", 512, 512, (g) => {
  g.fillStyle = "#8a6a42"; g.fillRect(0, 0, 512, 512);
  for (let y = 0, i = 0; y < 512; y += 64, i++) {
    g.fillStyle = `rgba(60,40,20,${i % 2 === 0 ? 0.08 : 0.14})`;
    g.fillRect(0, y, 512, 64);
    g.strokeStyle = "rgba(40,26,12,0.55)"; g.lineWidth = 3;
    g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke();
    // sambungan papan (vertikal, selang-seling per baris)
    g.strokeStyle = "rgba(40,26,12,0.35)"; g.lineWidth = 2;
    const off = (i % 2) * 128;
    for (let x = off + 128; x < 512; x += 256) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 64); g.stroke(); }
  }
});
/** Sekoci kayu (foto 05) — PERBAIKAN cacat 6: BERONGGA (bukan ekstrusi
 *  solid): dua dinding samping dari profil pisang (ShapeGeometry, tekstur
 *  papan clinker, dua sisi) + lantai papan + 3 bangku melintang (kini
 *  TERLIHAT dari atas) + rel gunwale mengikuti kurva sheer + papan
 *  haluan/buritan + panel bawah + strip lunas.
 *  v1: ekstrusi solid 1,1 m — lantai + bangku tersembunyi DI DALAM solid,
 *  dari kamera atas hanya tampak atas datar kuning = pisang (f1760). */
const lifeboatInner = (woodM: THREE.Material, woodDarkM: THREE.Material): THREE.Group => {
  const g = new THREE.Group();
  // profil samping (pisang): buritan/haluan melengkung naik
  const shape = new THREE.Shape();
  shape.moveTo(-2.6, 0.55); // buritan melengkung naik
  shape.quadraticCurveTo(-2.6, -0.15, -1.8, -0.28);
  shape.lineTo(1.8, -0.28);
  shape.quadraticCurveTo(2.6, -0.15, 2.6, 0.55); // haluan melengkung naik
  shape.quadraticCurveTo(2.6, 0.15, 1.9, 0.12);
  shape.lineTo(-1.9, 0.12);
  shape.quadraticCurveTo(-2.6, 0.15, -2.6, 0.55);
  // dua dinding samping (bukan solid): tekstur papan clinker, dua sisi
  const plankM = lam("ssBoatPlank", () => ({ map: boatPlankTex(), side: THREE.DoubleSide }));
  for (const z of [-0.55, 0.55]) {
    const wall = new THREE.Mesh(new THREE.ShapeGeometry(shape), plankM);
    wall.position.z = z;
    wall.castShadow = true; wall.receiveShadow = true;
    g.add(wall);
  }
  // lantai papan + panel bawah + strip lunas
  g.add(box(woodDarkM, 3.8, 0.04, 0.9, 0, -0.20, 0));
  g.add(box(woodDarkM, 3.6, 0.05, 1.06, 0, -0.28, 0));
  g.add(box(woodDarkM, 3.6, 0.06, 0.12, 0, -0.32, 0));
  // 3 bangku melintang (kini terlihat dari atas)
  for (const x of [-1.4, 0, 1.4]) g.add(box(woodDarkM, 0.18, 0.05, 1.05, x, 0.02, 0));
  // papan haluan/buritan (menutup ujung)
  for (const x of [-2.55, 2.55]) g.add(box(woodDarkM, 0.08, 0.5, 1.1, x, 0.3, 0));
  // rel gunwale: tabung mengikuti kurva sheer y(x) ≈ 0,12 + 0,43·(|x|/2,6)^2,5
  for (const z of [-0.55, 0.55]) {
    const pts = [-2.6, -1.5, 0, 1.5, 2.6].map((x) => new THREE.Vector3(x, 0.12 + 0.43 * Math.pow(Math.abs(x) / 2.6, 2.5), z));
    const rail = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, 0.035, 6), woodDarkM);
    rail.castShadow = true;
    g.add(rail);
  }
  // cincin penambat di tepi
  for (const x of [-2.2, 2.2]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.012, 6, 14), woodDarkM);
    ring.position.set(x, 0.18, 0); ring.castShadow = true;
    g.add(ring);
  }
  return g;
};
/** Kapal mini jauh (S2, 1 kapal lain): lambung + 1 tiang + 2 layar. */
const farShip = (woodM: THREE.Material, sailM: THREE.Material, darkM: THREE.Material): THREE.Group => {
  const g = new THREE.Group();
  g.add(box(darkM, 3.2, 0.5, 0.9, 0, 0.1, 0));
  g.add(cyl(woodM, 0.05, 0.06, 3.2, 0, 1.8, 0, 8));
  const s1 = billowedSail(1.8, 1.1, sailM); s1.position.set(0, 2.6, 0); g.add(s1);
  const s2 = billowedSail(1.4, 0.9, sailM); s2.position.set(0, 1.5, 0); g.add(s2);
  return g;
};

export const buildShip = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []): ShipSet => {
  const r = rng(11);
  void kit; void rays; void r;
  // ---- materials (keys prefixed "ss") ----
  const deckM = lam("ssDeck", () => ({ map: rep(planks(), 6, 2) }));
  const hullM = lam("ssHull", () => ({ color: "#1c1c22" }));
  const hullStripeM = lam("ssHullStripe", () => ({ color: "#e8e4d8" }));
  const woodM = lam("ssWood", () => ({ color: "#6d4c2f" }));
  const woodDarkM = lam("ssWoodDark", () => ({ color: "#4a3220" }));
  const woodLightM = lam("ssWoodLight", () => ({ color: "#8a6a42" }));
  const sailM = lam("ssSail", () => ({ map: sailTex(), side: THREE.DoubleSide }));
  const rigM = lam("ssRig", () => ({ color: "#2a2a2a" }));
  const ironM = new THREE.MeshStandardMaterial({ color: "#9aa0a8", metalness: 0.85, roughness: 0.35 });
  const tinM = new THREE.MeshStandardMaterial({ color: "#4a4a52", metalness: 0.45, roughness: 0.45 });
  const knobM = lam("ssKnob", () => ({ color: "#7a3a22" }));
  const silverM = new THREE.MeshStandardMaterial({ color: "#eef2f6", metalness: 0.35, roughness: 0.2 });
  const barrelWoodM = lam("ssBarrelWood", () => ({ color: "#b08048" }));
  const ropeM = lam("ssRope", () => ({ color: "#a8906a" }));
  const crateM = lam("ssCrate", () => ({ color: "#8d6e63" }));
  const grassM = lam("ssGrass", () => ({ map: rep(grass(), 4, 4) }));
  const stoneM = lam("ssStone", () => ({ color: "#7a7568" }));
  const bushM = lam("ssBush", () => ({ color: "#2e7d32" }));
  const flagM = lam("ssFlag", () => ({ color: "#c0392b", side: THREE.DoubleSide }));

  const shipGroup = new THREE.Group();
  const oceanGroup = new THREE.Group();
  const pondGroup = new THREE.Group();
  const lifeboatGroup = new THREE.Group();
  const propsGroup = new THREE.Group();
  root.add(shipGroup, oceanGroup, pondGroup, lifeboatGroup, propsGroup);

  // ================= LAMBUNG + DEK =================
  {
    // profil samping: buritan terangkat + haluan runcing naik + lunas melengkung
    const shape = new THREE.Shape();
    shape.moveTo(-11, 0.6);
    shape.lineTo(-10, 0.15);
    shape.lineTo(9, 0.15);
    shape.lineTo(11, 0.9);
    shape.lineTo(11, -0.8);
    shape.quadraticCurveTo(6, -2.4, 0, -2.5);
    shape.quadraticCurveTo(-6, -2.4, -11, -1.0);
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 4.6, bevelEnabled: false });
    geo.translate(0, 0, -2.3);
    const hull = new THREE.Mesh(geo, hullM);
    hull.castShadow = true; hull.receiveShadow = true;
    shipGroup.add(hull);
    // garis putih di sisi atas lambung (foto 01)
    shipGroup.add(box(hullStripeM, 19, 0.25, 0.06, 0, -0.5, 2.32));
    shipGroup.add(box(hullStripeM, 19, 0.25, 0.06, 0, -0.5, -2.32));
    // dek papan (di atas tepi lambung, anti-koplanar: y 0,18)
    const deck = new THREE.Mesh(new THREE.PlaneGeometry(21, 4.6), deckM);
    deck.rotation.x = -Math.PI / 2; deck.position.set(0, 0.18, 0); deck.receiveShadow = true;
    shipGroup.add(deck);
    // buritan terangkat (stern castle) + haluan terangkat (forecastle)
    // v2: kastil diberi jendela + trim atap — v1 kotak cokelat polos
    // terbaca peti datar (terbukti v5-s-200). Franklin berdiri di atasnya
    // (y 1,05) — trim tipis 0,08 m tidak mengangkat kakinya.
    shipGroup.add(box(woodM, 2.5, 0.9, 4.4, -9.75, 0.6, 0));
    shipGroup.add(box(woodDarkM, 2.6, 0.08, 4.5, -9.75, 1.08, 0)); // trim atap
    for (const wx of [-10.5, -9.75, -9.0]) {
      shipGroup.add(box(hullM, 0.35, 0.45, 0.03, wx, 0.65, 2.21)); // jendela selatan
      shipGroup.add(box(hullM, 0.35, 0.45, 0.03, wx, 0.65, -2.21)); // jendela utara
    }
    shipGroup.add(box(hullM, 0.03, 0.45, 0.35, -11.02, 0.65, -0.8)); // jendela barat
    shipGroup.add(box(hullM, 0.03, 0.45, 0.35, -11.02, 0.65, 0.8));
    shipGroup.add(box(woodM, 2, 0.5, 4.2, 9.8, 0.42, 0));
    // pagar dek (railing): tiang + rel atas di kedua sisi
    for (const z of [-2.85, 2.85]) {
      for (let x = -10.5; x <= 10.5; x += 1.5) {
        shipGroup.add(cyl(woodDarkM, 0.04, 0.04, 0.9, x, 0.63, z, 6));
      }
      shipGroup.add(box(woodDarkM, 21, 0.07, 0.09, 0, 1.08, z));
    }
    // bowsprit (miring ke depan-atas dari haluan)
    const bow = strut(woodM, [10.5, 0.6, 0], [13.2, 2.2, 0], 0.09);
    shipGroup.add(bow);
  }

  // ================= TIANG + LAYAR + RIGGING =================
  const mastTop: [number, number, number][] = [];
  const buildMast = (x: number, h: number, tiers: [number, number, number][]): void => {
    shipGroup.add(cyl(woodM, 0.13, 0.17, h, x, h / 2, 0, 10));
    shipGroup.add(cyl(woodM, 0.07, 0.10, h * 0.35, x, h + h * 0.15, 0, 8)); // topmast
    mastTop.push([x, h + h * 0.3, 0]);
    for (const [y, w, sh] of tiers) {
      // yard (palang horizontal)
      const yard = cyl(woodDarkM, 0.06, 0.06, w + 0.6, x, y, 0, 8);
      yard.rotation.z = Math.PI / 2;
      shipGroup.add(yard);
      const sail = billowedSail(w, sh, sailM);
      // C2 (Video 108 ronde 2): layar DIGESER +0,22 m ke +z (depan tiang).
      // AKAR: tiang (r 0,13-0,17) sumbunya koplanar dgn bidang layar (z=0)
      // tapi permukaan depan tiang di z=+0,17 — layar hanya menutupi tiang
      // di tengah (billow 0,28), dekat tepi atas/bawah billow->0 sehingga
      // tiang MENEMBUS layar dan terbaca bilah abu-abu vertikal tepat di
      // belakang kepala Raka (S5 f1050, terbukti still diagnostik +
      // profil piksel: bilah x170-230 = posisi+warna tiang utama).
      // Layar kini seluruhnya di depan tiang (z 0,22..0,50 > 0,17) —
      // realistis (layar memang menggantung di depan tiang) dan tiang
      // tersembunyi di balik layar di semua shot.
      sail.position.set(x, y - sh / 2 - 0.1, 0.22);
      shipGroup.add(sail);
    }
  };
  // v2c (cacat 1): tier TERBAWAH tiang utama + depan DINAIKKAN 1 m
  // (utama 5 -> 6, depan 4,5 -> 5,5) — kaki layar terbawah kini y 2,3 /
  // 2,0 (bukan 1,3 / 1,0 = setinggi dagu/mulut Raka): garis kaki layar
  // jatuh DI ATAS kepala Raka di hook + awak di bawah kaki layar jadi
  // terlihat utuh di semua shot dek (bukan tersembunyi di balik layar).
  buildMast(0, 13, [[11.5, 4.5, 2.8], [8.5, 6, 3.2], [6, 7, 3.6]]);
  buildMast(7.5, 12, [[10.5, 4, 2.6], [7.5, 5.5, 3], [5.5, 6.5, 3.4]]);
  buildMast(-7.5, 11, [[9.5, 3.5, 2.4], [6.5, 5, 2.8]]);
  // jib segitiga di haluan + staysail antar tiang
  const jib = triSail([13.0, 2.0], [7.5, 11.5], [9.5, 0.6], sailM);
  shipGroup.add(jib);
  const stay = triSail([7.5, 9.5], [0, 11.5], [3.8, 0.6], sailM);
  shipGroup.add(stay);
  // bendera merah di puncak tiang utama
  const flagShape = new THREE.Shape();
  flagShape.moveTo(0, 0); flagShape.lineTo(0.9, -0.18); flagShape.lineTo(0, -0.36); flagShape.closePath();
  const flag = new THREE.Mesh(new THREE.ShapeGeometry(flagShape), flagM);
  flag.position.set(0, 16.6, 0); flag.castShadow = false;
  shipGroup.add(flag);
  // rigging: tali-temali dari puncak tiang ke haluan/buritan/dek.
  // v2 (cacat 8): strut dek mendarat di x±4 (bukan ±1,5) — strut ke
  // [±1,5, 0,2, ±2,3] melintasi wajah Raka saat tuang di x 1,5-2,5
  // (terbukti s5-f1100: garis hitam menembus kepala). Di x±4 strut
  // jatuh di luar jalur jalan + di luar garis pandang tuang/debat.
  for (const [x, y] of [[0, 16.9], [7.5, 15.6], [-7.5, 14.3]] as [number, number][]) {
    shipGroup.add(strut(rigM, [x, y, 0], [11, 0.9, 0], 0.02));
    shipGroup.add(strut(rigM, [x, y, 0], [-11, 0.6, 0], 0.02));
    shipGroup.add(strut(rigM, [x, y, 0], [x + 4, 0.2, 2.3], 0.018));
    shipGroup.add(strut(rigM, [x, y, 0], [x - 4, 0.2, 2.3], 0.018));
    shipGroup.add(strut(rigM, [x, y, 0], [x + 4, 0.2, -2.3], 0.018));
    shipGroup.add(strut(rigM, [x, y, 0], [x - 4, 0.2, -2.3], 0.018));
  }

  // ================= RODA KEMUDI (helm) di buritan =================
  {
    const helm = new THREE.Group();
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.05, 10, 28), woodDarkM);
    wheel.castShadow = true;
    helm.add(wheel);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const spoke = cyl(woodM, 0.03, 0.03, 1.2, 0, 0, 0, 6);
      spoke.rotation.z = a; // jari-jari menembus pusat roda (bidang XY)
      helm.add(spoke);
    }
    helm.add(cyl(woodDarkM, 0.07, 0.07, 0.5, 0, 0, 0, 8));
    helm.position.set(-9.5, 1.15, 0);
    helm.rotation.x = -0.5; // miring ke arah juru mudi
    shipGroup.add(helm);
  }

  // ================= BAREL + PETI + TALI di dek =================
  const barrelPositions: [number, number][] = [[4.5, -1.5], [-5, 2], [5.5, 1.8], [-2.5, -2.2]];
  for (const [x, z] of barrelPositions) {
    const b = barrel(barrelWoodM, ironM);
    b.position.set(x, 0.18, z);
    shipGroup.add(b);
  }
  for (const [x, z] of [[-3, -2], [6, -2], [-8.5, 1.8]] as [number, number][]) {
    shipGroup.add(box(crateM, 0.7, 0.5, 0.7, x, 0.43, z));
    shipGroup.add(box(crateM, 0.55, 0.4, 0.55, x + 0.1, 0.88, z));
  }
  for (const [x, z] of [[2, -2.2], [-7, 1.8], [8.5, -1.5]] as [number, number][]) {
    const coil = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.09, 10, 24), ropeM);
    coil.rotation.x = Math.PI / 2; coil.position.set(x, 0.26, z);
    coil.castShadow = true; coil.receiveShadow = true;
    shipGroup.add(coil);
  }

  // ================= LAUT 3D (vertex sinus, digerakkan world.ts) =================
  const oceanGeo = new THREE.PlaneGeometry(500, 500, 72, 72);
  oceanGeo.rotateX(-Math.PI / 2);
  const oceanMat = new THREE.MeshStandardMaterial({
    map: rep(water(), 24, 24), roughness: 0.3, metalness: 0.08, color: "#9fc8d8",
  });
  const oceanMesh = new THREE.Mesh(oceanGeo, oceanMat);
  oceanMesh.position.set(0, -2.2, 0);
  oceanMesh.receiveShadow = true;
  oceanGroup.add(oceanMesh);
  const oceanBase = (oceanGeo.attributes.position.array as Float32Array).slice();
  // alur halus: strip air tenang cermin di belakang kapal KONVOI (kapal
  // jauh) — BUKAN di belakang kapal kita. C1 (Video 108 ronde 2): v3
  // (15x7 di x -26..-11, z 0, sejajar sumbu-x) MEMBUJUR 20-24° off-axis
  // dari kamera S2 + tertutup lambung/kastil -> NOL piksel wake in-frame
  // tak teroklusi di f300 (terbukti proyeksi + piksel). Sekarang 18x10 m,
  // pusat (-24, 14), sumbu panjang DIPUTAR 45° (ujung timur-laut di
  // (-17,6, 7,6) tepat di belakang kapal jauh, ujung barat-daya di
  // (-30,4, 20,4)) — SEARAH sumbu pandang S2, masuk frame f120-f348 di
  // arah telunjuk Franklin. Material DITERANGKAN (#d8e4ee, metalness
  // 0,35, opasitas 0,9) supaya kontras vs ombak di sekitar.
  const wakeMat = new THREE.MeshStandardMaterial({ color: "#d8e4ee", roughness: 0.08, metalness: 0.35, map: wakeTex(), transparent: true, opacity: 0.9 });
  const wakeGeo = new THREE.PlaneGeometry(18, 10);
  wakeGeo.rotateX(-Math.PI / 2);
  wakeGeo.rotateY(Math.PI / 4);
  const wakeMesh = new THREE.Mesh(wakeGeo, wakeMat);
  wakeMesh.position.set(-24, -2.05, 14); wakeMesh.receiveShadow = true;
  oceanGroup.add(wakeMesh);
  // buih putih di sekitar lambung (elips datar, mengambang di air)
  const foamPatches: THREE.Mesh[] = [];
  const foamMat = new THREE.MeshBasicMaterial({ map: foamTex(), color: "#e8f0f0", transparent: true, opacity: 0.5, depthWrite: false });
  for (let i = 0; i < 12; i++) {
    const side = i % 2 === 0 ? 1 : -1;
    const x = -10 + (i % 6) * 4 + (i % 3) * 0.5;
    const foam = new THREE.Mesh(new THREE.CircleGeometry(0.7 + (i % 3) * 0.3, 24), foamMat);
    foam.rotation.x = -Math.PI / 2;
    foam.position.set(x, -2.05, side * (2.6 + (i % 2) * 0.5));
    foam.scale.set(1.6, 1, 0.7);
    oceanGroup.add(foam);
    foamPatches.push(foam);
  }
  // semprotan laut (spray) di haluan — streak putih kecil, digerakkan world.ts
  const spray: THREE.Mesh[] = [];
  const sprayMat = new THREE.MeshBasicMaterial({ color: "#f0f8f8", transparent: true, opacity: 0.7, depthWrite: false });
  for (let i = 0; i < 24; i++) {
    const s = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.35, 0.03), sprayMat);
    s.position.set(10.5 + (i % 6) * 0.4, -1.2, (i % 2 === 0 ? 1 : -1) * (1.5 + (i % 4) * 0.4));
    oceanGroup.add(s);
    spray.push(s);
  }
  // OMBAK PECAH di pagar S5 (v2, cacat 8): 6 gumpal buih putih di tepi
  // pagar dekat titik tuang (x 1..4, z 2,95) — air pecah melewati pagar
  // saat badai (v1: laut pita biru datar, tanpa ombak pecah di dek,
  // terbukti sc-t27). Digereakkan world.ts (hanya f948-1214). v2b: 0,55 m
  // + menempel garis air (y -0,8..0) — v2a 0,9 m melayang di udara
  // terbaca awan putih besar (terbukti s5-f1150).
  const crashSpray: THREE.Mesh[] = [];
  const crashMat = new THREE.MeshBasicMaterial({ map: foamTex(), color: "#ffffff", transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
  for (let i = 0; i < 6; i++) {
    const c = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.55), crashMat);
    c.position.set(1.0 + i * 0.6, -0.8 + (i % 3) * 0.4, 2.95);
    oceanGroup.add(c);
    crashSpray.push(c);
  }

  // ================= KOLAM INGGRIS S4 (cutaway x 60, z 40) =================
  {
    const grassDisc = new THREE.Mesh(new THREE.CircleGeometry(8, 32), grassM);
    grassDisc.rotation.x = -Math.PI / 2; grassDisc.position.set(60, -0.02, 40); grassDisc.receiveShadow = true;
    pondGroup.add(grassDisc);
    const pondMat = new THREE.MeshStandardMaterial({ map: pondTex(), roughness: 0.05, metalness: 0.1, emissive: 0xffffff, emissiveMap: pondTex(), emissiveIntensity: 0.35 });
    const pond = new THREE.Mesh(new THREE.CircleGeometry(4.5, 40), pondMat);
    pond.rotation.x = -Math.PI / 2; pond.position.set(60, 0.05, 40); pond.receiveShadow = true;
    pondGroup.add(pond);
    // batu di tepi kolam + 2 semak — batu DIPERKECIL (0,15-0,27 m) supaya
    // tidak ada satu batu raksasa mendominasi tepi kolam (v1: 0,22-0,38 m,
    // satu batu besar di kiri bawah, terbukti f800). v2: kolam r 3,5 -> 4,5
    // (Franklin di barat kolam, sendok di atas air) — batu di r 4,7.
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2 + 0.4;
      pondGroup.add(sph(stoneM, 0.15 + (i % 3) * 0.06, 60 + Math.cos(a) * 4.7, 0.12, 40 + Math.sin(a) * 4.7, 1, 0.6, 1));
    }
    pondGroup.add(sph(bushM, 0.8, 56.5, 0.5, 36.5, 1, 0.8, 1));
    pondGroup.add(sph(bushM, 0.6, 63.5, 0.4, 43.5, 1, 0.75, 1));
  }

  // ================= SEKOCI S7b (di air, x 6, z 9) =================
  // Grup dalam `lb` (posisi dunia 6,-2,1,9) — papan + kaleng adalah ANAK
  // `lb` (koordinat lokal) supaya ikut bob/roll sekoci. Grup luar
  // lifeboatGroup tetap di (0,0,0) — JANGAN digerakkan (lihat ShipSet).
  const boardMesh = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.5, 0.05),
    lam("ssBoard", () => ({ map: boardTex() })));
  const lifeboat = lifeboatInner(woodLightM, woodDarkM);
  lifeboat.position.set(6, -2.1, 9);
  lifeboat.rotation.y = 0.15;
  lifeboatGroup.add(lifeboat);
  // papan "STORM OIL" menempel di sisi sekoci menghadap kamera (selatan,
  //  +z) — lokal (0, 0,05, 0,58): menempel dinding selatan (z 0,55), tepi
  //  atas 0,18 m di atas sheer, bawah di garis air (v1: (0, 0,6, 0,68) =
  //  melayang 0,45 m di atas sekoci).
  boardMesh.position.set(0, 0.05, 0.58);
  boardMesh.castShadow = true;
  lifeboat.add(boardMesh);
  // kaleng minyak di dalam sekoci — DUDUK di atas bangku x -1,4 (lokal
  // (-1,4, 0,22, 0): dasar kaleng tepat di atas bangku, v1: (0,8, 0,55, 0)
  // = melayang 0,5 m di atas bangku).
  const oilCanLifeboat = oilCan(tinM, knobM);
  oilCanLifeboat.position.set(-1.4, 0.22, 0);
  oilCanLifeboat.rotation.y = 0.5;
  lifeboat.add(oilCanLifeboat);

  // ================= PROP: kaleng + sendok + aliran + sheen =================
  const oilCanGroup = oilCan(tinM, knobM);
  propsGroup.add(oilCanGroup);
  const spoonGroup = spoon(silverM);
  propsGroup.add(spoonGroup);
  // aliran minyak saat tuang (silinder, diposisikan world.ts) — v2b:
  // radius 0,03/0,045 + emas gelap #b8932a — v2a 0,055/0,075 #d8b83a
  // terbaca TIANG kuning tebal, bukan aliran tipis (terbukti s5-f1150);
  // v1 0,018/0,028 = 1 px, tidak terlihat.
  const pourStream = new THREE.Mesh(
    new THREE.CylinderGeometry(0.03, 0.045, 1, 8),
    new THREE.MeshStandardMaterial({ color: "#b8932a", roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.9 }),
  );
  pourStream.visible = false;
  propsGroup.add(pourStream);
  const pourSplash = new THREE.Mesh(
    new THREE.CircleGeometry(0.65, 16),
    new THREE.MeshBasicMaterial({ color: "#d8b83a", transparent: true, opacity: 0.75, depthWrite: false }),
  );
  pourSplash.rotation.x = -Math.PI / 2;
  pourSplash.visible = false;
  propsGroup.add(pourSplash);
  // sheen discs (lapisan minyak berkilau) — skala + opasitas diatur world.ts.
  // v2: tiap disc pakai tekstur sendiri — makro = marmer vivid (sheenTexMacro),
  // tenang = emas pucat redup (sheenTexCalm, bukan sup ungu), kolam/tuang =
  // sheenTex. Makro di y -1,95 (DI ATAS patch riak -1,98); tuang di (2,5,4,5)
  // mengikuti titik tuang baru Raka.
  const sheenMat = () => new THREE.MeshBasicMaterial({
    map: sheenTex(), transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide,
  });
  const sheenMatMacro = () => new THREE.MeshBasicMaterial({
    map: sheenTexMacro(), transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide,
  });
  const sheenMatCalm = () => new THREE.MeshBasicMaterial({
    map: sheenTexCalm(), transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide,
  });
  const sheenPond = new THREE.Mesh(new THREE.CircleGeometry(4.2, 32), sheenMat());
  sheenPond.rotation.x = -Math.PI / 2; sheenPond.position.set(60, 0.08, 40);
  propsGroup.add(sheenPond);
  const sheenPour = new THREE.Mesh(new THREE.CircleGeometry(4, 32), sheenMat());
  sheenPour.rotation.x = -Math.PI / 2; sheenPour.position.set(2.5, -1.85, 4.5);
  propsGroup.add(sheenPour);
  // C3 (Video 108 ronde 2): r 3,5 -> 2,0 — v4 disc r 3,5 mengisi SELURUH
  // frame makro (tepi disc terproyeksi ±2400 px) -> sup pelangi abstrak.
  // r 2,0 + kamera S6 baru: patch mengisi ~paruh bawah frame, air + riak
  // di ~paruh atas, tepi depan (leading edge) terlihat. v2: tekstur marmer
  // vivid + y -1,95 (di atas patch riak) + opasitas makro dinaikkan world.ts.
  // v2c: sheen makro DINAIKKAN -1,95 -> -1,52 (0,03 m di atas disc riak).
  const sheenMacro = new THREE.Mesh(new THREE.CircleGeometry(2.0, 32), sheenMatMacro());
  sheenMacro.rotation.x = -Math.PI / 2; sheenMacro.position.set(3, -1.52, 5.8);
  propsGroup.add(sheenMacro);
  // sheen tenang S7: radius 5 m (bukan 12) — lapisan TIPIS di sekitar
  // lambung, bukan blob raksasa menutupi separuh frame (v1: r 12, opasitas
  // sampai 0,75, terbukti f1900/f2100). v2: tekstur emas pucat redup
  // (sheenTexCalm) + opasitas diturunkan world.ts — bukan blob ungu.
  const sheenCalm = new THREE.Mesh(new THREE.CircleGeometry(5, 40), sheenMatCalm());
  sheenCalm.rotation.x = -Math.PI / 2; sheenCalm.position.set(0, -2.12, 0);
  propsGroup.add(sheenCalm);
  // PATCH RIAK MAKRO S6 (v2, cacat 2): bidang air bertekstur riak halus
  // (macroRippleTex) r 2,3 di (3,-1,98,5,8) — 0,22 m DI ATAS laut (y -2,2,
  // ombak teredam ±0,09 di sini) supaya tidak tenggelam; tepi memudar
  // menyatu dengan laut. Memberi air STRUKTUR yang terbaca di makro.
  const macroWaterMat = new THREE.MeshStandardMaterial({
    map: macroRippleTex(), roughness: 0.22, metalness: 0.15, transparent: true,
  });
  // v2c: disc makro DINAIKKAN -1,98 -> -1,55 (0,55 m di atas puncak sisa
  // laut setelah zona datar diperlebar — lihat world.ts waveY).
  const macroWater = new THREE.Mesh(new THREE.CircleGeometry(2.3, 40), macroWaterMat);
  macroWater.rotation.x = -Math.PI / 2; macroWater.position.set(3, -1.55, 5.8);
  propsGroup.add(macroWater);
  // garis angin S6 (meluncur di atas air) — digerakkan world.ts.
  // v2: 0,5x0,02 m, opasitas dinaikkan (world.ts) — di atas patch riak +
  // sheen marmer kini terbaca sebagai garis angin, bukan coretan di void
  // (v1: garis samar 0,11 di atas biru datar, terbukti s6-f1350).
  const windStreaks: THREE.Mesh[] = [];
  const windMat = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0, depthWrite: false });
  for (let i = 0; i < 8; i++) {
    const w = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.02), windMat);
    w.rotation.set(-Math.PI / 2, 0, (i % 2 === 0 ? 1 : -1) * 0.26);
    // v2c: garis angin ikut naik ke -1,50 (0,05 m di atas sheen).
    w.position.set(1 + (i % 4), -1.50, 4.8 + Math.floor(i / 4) * 1.8);
    propsGroup.add(w);
    windStreaks.push(w);
  }

  // ================= KAPAL JAUH S2 =================
  // C1 (Video 108 ronde 2): v3 (-19, 7) skala 0,85 ry 0,4 — layar
  // menghadap MENJAUHI kamera S2 (72° glancing) -> terbaca bilah tipis +
  // lambung teroklusi kastil buritan di f300 (titik putih kecil di
  // horizon). Sekarang (-20, 6,5) skala 1,15 ry -0,5: layar hampir
  // face-on ke kamera S2 (~23° dari tegak lurus, proyeksi f300: layar
  // ~230x290 px), kapal duduk di ujung timur-laut alur halus (wake) —
  // konvoi yang laut di belakangnya tenang ("smooth as glass").
  const farShipGroup = farShip(woodM, sailM, hullM);
  farShipGroup.position.set(-20, -2.2, 6.5);
  farShipGroup.rotation.y = -0.5;
  farShipGroup.scale.setScalar(1.15);
  root.add(farShipGroup);

  return {
    shipGroup, oceanGroup, pondGroup, lifeboatGroup, propsGroup,
    oceanMesh, oceanBase, wakeMesh,
    oilCanGroup, oilCanLifeboat, spoonGroup,
    pourStream, pourSplash,
    sheenPond, sheenPour, sheenMacro, sheenCalm, macroWater, macroWaterMat,
    windStreaks, foamPatches, spray, crashSpray,
    farShipGroup, boardMesh, lifeboat,
    pondWaterMat: (pondGroup.children[1] as THREE.Mesh).material as THREE.MeshStandardMaterial,
  };
};
