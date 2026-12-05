// Perpustakaan aset bersama — AKSI + BENDA (adaptasi skill stickman-aksi-benda).
// Dibangun 6 Des 2026 (proyek GABUNGAN: kit aksi-benda + dunia 3D kita).
//
// YANG DIADAPTASI dari kit (~/workspace/custom-skills/stickman-aksi-benda/SKILL.md):
// POSE + GERAKAN + ATURAN KONTAK. Yang TIDAK dipakai: latar vektor datar kit,
// kode kit (proyek Remotion terpisah, React 19), gambar prosedural kit.
// Dunia kita TETAP 3D (three.js 0.187.0, Batch + lam), karakter TETAP kartu 2D
// stickman (toon.ts: kepala 35% tinggi, outline #111, maks 3 warna).
//
// PEMETAAN SATUAN (kit §5): 1 meter dunia kita ≈ 330 px kanvas kit (1080).
//   kit px -> meter: px / 330. Manusia kit 600 px ≈ 1,82 m (cocok dgn kartu
//   kita 2,16 m pada skala 1 — kartu sedikit lebih besar, itu gaya kita).
//   Panjang lengan kit 150 px ≈ 0,455 m; kaki 210 px ≈ 0,636 m.
//   Pengendara mobil/bus/kereta kit skala 0,55 — dipakai juga di sini
//   (RIDER_SCALE). Bus kit skala 0,6-0,7 di kanvas 1080; di dunia 3D bus
//   digambar ukuran ASLI (6,4 m) dan penumpangnya diperkecil 0,55.
//
// ATURAN YANG DIBAWA DARI KIT (dan berlaku di modul ini):
// - Penumpang HARUS kelihatan lewat jendela (kit §13). Jendela = LUBANG BENAR,
//   bukan panel kaca buram yang menutupi penumpang.
// - Benda tidak pernah dipegang di tengah udara: tangan selalu menutup di atas
//   gagang (kit §4). Prop menempel tangan tiap frame, tidak melayang, tidak
//   menempel lantai.
// - Lengan tangan-di-wajah HARUS di depan wajah, bukan di belakang kepala
//   (pelajaran kit: lengan tertutup kepala = BUG).
// - Tidur = telentang, TIDAK BOLEH duduk tegak (kit §2: sleep + bed).
// - Roda berputar sesuai JARAK, bukan kecepatan tetap; engkol sepeda 0,55x
//   putaran roda; kaki IK ke pedal r=40 px ≈ 0,12 m (kit §10).
// - Karakter tidak pernah beku total: napas 0,45 Hz, kedip tiap ~3,2 dtk
//   (skill stickman-2-5d-video §6).
import * as THREE from "three";
import { lam } from "./world/batch";
import { NOINK } from "./textures/ink";
import { trackingSide, type CamMove, type CamTarget } from "./camera/camera3d";
import type { Expr } from "./characters/toon";
export { pedalPosition } from "./characters/walk-cycle";

/** 1 meter dunia 3D kita = 330 px kanvas kit (skill kit §5). */
export const KIT_PX_PER_M = 330;
/** kit px -> meter dunia kita. */
export const kitPxToM = (px: number): number => px / KIT_PX_PER_M;
/** meter dunia kita -> kit px (untuk membaca angka kit). */
export const mToKitPx = (m: number): number => m * KIT_PX_PER_M;
/** skala kartu penumpang di mobil/bus/kereta (kit §5: pengendara 0,55). */
export const RIDER_SCALE = 0.55;
/** getaran bodi kendaraan saat melaju (kit §10: ±1,6 px) — dalam meter. */
export const RIDE_BOB_M = kitPxToM(1.6);

/**
 * Pose generik satu aksi (kit §9: aksi = fungsi waktu yang mengembalikan pose).
 * Koordinat: meter, titik asal = pinggul; +x = depan (arah hadap), +y = ATAS.
 * (Kit memakai +y ke bawah; di sini dibalik ke +y atas supaya cocok dgn three.js.)
 * armL/armR = [swing, bend] derajat (kit §9: depan: swing + = menjauhi badan,
 * bend lengan + = lengan bawah naik; samping: swing + = ke depan).
 * handL/handR = target IK tangan relatif pinggul (panjang lengan 0,455 m —
 * target di luar jangkauan = tangan tampak terputus, kit §9).
 */
export type PoseView = "front" | "side";
export type PoseEyes = "open" | "closed" | "happy";
export type PoseMouth =
  | "line"
  | "smile"
  | "frown"
  | "smirk"
  | "grin"
  | "o"
  | "open"
  | "chew";
export type PoseFx = "tear" | "sparkle" | "zzz" | "exclaim" | null;
export interface PoseSpec {
  /** nama aksi kit (mis. "sleep", "wash_hair", "cry") — lihat ACTION_POSES. */
  kitAction: string;
  view: PoseView;
  armL: [number, number];
  armR: [number, number];
  handL: [number, number];
  handR: [number, number];
  /** condong badan, derajat (+ = ke depan). */
  torso: number;
  /** kemiringan kepala, derajat (+ = menunduk). */
  head: number;
  /** putar seluruh badan di pinggul, derajat (berbaring = -90). */
  rootRot: number;
  /** tinggi pinggul dari tanah, meter (null = otomatis, kaki terendah di tanah). */
  hip: number | null;
  eyes: PoseEyes;
  mouth: PoseMouth;
  /** ekspresi toon.ts yang cocok (Expr) — dipakai builder di bodyFront/bodySide. */
  expr: Expr;
  fx: PoseFx;
  note: string;
}

// ===========================================================================
// 1. BUS + PENUMPANG — jendela sebagai LUBANG BENAR
// ===========================================================================

/** Dimensi bus kuning (meter). REFERENCE-FIRST (foto bus kota/school bus):
 *  school bus asli ~10,7 x 2,4 x 3,2 m (L:H 3,34); bus kota ~12 x 2,5 x
 *  3,2 m (L:H 3,75). Bus kita 9,6 x 2,4 x 2,6 m (L:H 3,69 — rasio bus
 *  kota) supaya proporsinya benar terhadap rumah/pohon/manusia. v1 (6,4 m,
 *  L:H 2,8) terlalu pendek/gemuk sehingga dibaca Kondo sebagai "tembok
 *  kuning" — v2 ini PANJANG + jendela TINGGI + atap melengkung + pintu +
 *  spion + bemper + lampu + papan trayek, seperti bus nyata. */
export const BUS = {
  length: 9.6,
  width: 2.4,
  /** pita jendela (lubang): y bawah/atas. Kepala penumpang (tengah ~1,47 m)
   *  harus jatuh di tengah pita ini — lihat busPassengerPose. */
  windowY0: 1.05,
  windowY1: 2.0,
  wheelR: 0.45,
  wheelX: 3.1,
  bodyCol: "#ffb21a", // kuning bus kit (§5)
} as const;

/** Satu kursi bus: posisi kartu penumpang relatif terhadap titik asal bus
 *  (tanah di bawah tengah bus, bus menghadap +x). `y` = garis pergelangan kaki
 *  kartu (mesh origin Actor); kepala kartu jatuh di tengah jendela karena
 *  kartu "ride" setinggi ~0,67 m dari origin ke tengah kepala pada skala 0,55.
 *  Kursi 0 = sopir (jendela paling depan), 1-7 = penumpang (bus kota 8 kursi
 *  — PENUH, sesuai perintah "banyak orang"). Jarak antar kursi 1,12 m,
 *  jendela lebar 0,95 m sejajar tiap kursi. */
export interface BusSeat {
  seat: number;
  role: "driver" | "passenger";
  x: number;
  y: number;
  z: number;
  scale: number;
}
export const BUS_SEATS: BusSeat[] = [
  { seat: 0, role: "driver", x: 3.6, y: 0.8, z: 0, scale: RIDER_SCALE },
  { seat: 1, role: "passenger", x: 2.48, y: 0.8, z: 0, scale: RIDER_SCALE },
  { seat: 2, role: "passenger", x: 1.36, y: 0.8, z: 0, scale: RIDER_SCALE },
  { seat: 3, role: "passenger", x: 0.24, y: 0.8, z: 0, scale: RIDER_SCALE },
  { seat: 4, role: "passenger", x: -0.88, y: 0.8, z: 0, scale: RIDER_SCALE },
  { seat: 5, role: "passenger", x: -2.0, y: 0.8, z: 0, scale: RIDER_SCALE },
  { seat: 6, role: "passenger", x: -3.12, y: 0.8, z: 0, scale: RIDER_SCALE },
  { seat: 7, role: "passenger", x: -4.24, y: 0.8, z: 0, scale: RIDER_SCALE },
];

/** Posisi kartu penumpang di kursi bus (kit: penumpang ikut kendaraan —
 *  posisi penumpang = posisi kendaraan + offset kursi, TIAP FRAME).
 *  Pemakaian di world.ts: `actor.mesh.position.set(pose.x, pose.y, pose.z)`
 *  dengan actor sebagai anak dari group bus; kartu digambar dgn
 *  bodySide(..., { mode: "ride" }) — DUDUK JELAS, bukan berdiri/melayang
 *  (pelajaran Video 68: mode "march" di atas kendaraan = BUG). */
export const busPassengerPose = (seat: number): BusSeat => {
  const s = BUS_SEATS.find((b) => b.seat === seat);
  if (!s) throw new Error(`busPassengerPose: kursi ${seat} tidak ada (0 sopir, 1-7 penumpang)`);
  return { ...s };
};

/** userData yang dipasang buildBus di group yang dikembalikannya. */
export interface BusUserData {
  wheels: { m: THREE.Group; r: number }[];
  seats: BusSeat[];
}

/**
 * Bus kota kuning (v2 — REFERENCE-FIRST, foto bus kota/school bus asli).
 * Mengikuti pola carGroup/buildTruck di vehicles.ts: mesh Lambert + lam
 * cache, castShadow, layer NOINK, menghadap +x, 4 roda bulat menempel
 * tanah (pusat roda y = jari-jari).
 *
 * JENDELA = LUBANG BENAR (bukan panel kaca buram): badan bus dibangun dari
 * panel — rok bawah v6 (y 0,35..1,05, panel extrude dgn BUKAAN ARCH r 0,58 +
 * kolong gelap) + atap (y 2,00..2,42 + tutup melengkung
 * 2,42..2,56) + PILAR antar jendela (8 jendela/sisi, lebar 0,95 m, pilar
 * 0,19 m) + kaca depan/belakang juga lubang berbingkai. Penumpang (kartu 2D
 * skala 0,55, z = 0 di tengah bus) TERLIHAT dari luar lewat lubang; tidak
 * ada mesh apa pun di pita jendela yang bisa menutupinya — kecuali 3 garis
 * PANTULAN KACA (bidang putih transparan opacity 0,10, depthWrite false)
 * yang memberi kesan kaca tanpa menyembunyikan penumpang.
 *
 * Detail bus nyata (yang membuat v1 dibaca "tembok kuning" karena absen):
 * atap melengkung + lis atap + pod AC, pintu depan 2 daun di belakang
 * kaca depan (sisi kamera), setir v4 lengkap (ring + hub + 2 jari-jari +
 * kolom, bundar utuh di tangan sopir — tanpa dasbor: dasbor dihapus v3
 * karena berkedip di CU S1 dan diukur tidak BISA penuh di dalam frustum
 * S1, lihat catatan di bawah), spion di lengan, lampu depan bulat + grille
 * + bemper HITAM v6 + strip kuning + mud flap, lampu peringatan kuning/merah,
 * papan trayek, lis hitam (rub strip 3 lapis, tersegmentasi di arch) di rok,
 * lengkung roda (arch trim r 0,62 di z=±1,30) di atas tiap roda, lampu
 * penanda samping, lampu belakang merah. v6: rok bawah BUKAN kotak solid —
 * panel extrude dgn bukaan arch + kolong gelap (sasis), kursi SATU bantalan
 * rebah 6° + tepi atas membulat (bukan tumpukan balok).
 */
export function buildBus(bodyCol: string = BUS.bodyCol): THREE.Group {
  const g = new THREE.Group();
  const body = lam("busBody" + bodyCol, () => ({ color: bodyCol }));
  const dark = lam("busDark", () => ({ color: "#2a2a30" }));
  const underM = lam("busUnder", () => ({ color: "#4a4a52" })); // v6.1: kolong abu-abu gelap (bukan hitam pekat) — di CU S1/S4 kolong yang terlihat lewat arch jauh harus terbaca sebagai ruang (ban hitam di atas abu-abu + trim), bukan void hitam; dari luar (S2) tetap terbaca bayangan/kolong gelap seperti foto
  const chrome = lam("busChrome", () => ({ color: "#c8ccd2" }));
  const tyre = lam("busTyre", () => ({ color: "#141416" }));
  const seatM = lam("busSeat", () => ({ color: "#6e4a7d" })); // v5.1: ungu lebih jenuh dari v2 #5a4a6a (di bawah cahaya siang v2 terbaca abu-abu seperti tembok, bukan jok) — masih di bawah v1 #7a4a8a yang terlalu mencolok
  const lightF = lam("busLightF", () => ({ color: "#ffe9a8" }));
  const lightR = lam("busLightR", () => ({ color: "#c02020" }));
  const amber = lam("busAmber", () => ({ color: "#ff9d00" }));
  const L = BUS.length, W = BUS.width, x0 = -L / 2, x1 = L / 2, zS = W / 2;
  const add = (m: THREE.Mesh, x: number, y: number, z: number) => {
    m.position.set(x, y, z);
    m.castShadow = true;
    g.add(m);
    return m;
  };
  const box = (w: number, h: number, d: number, mat: THREE.Material) =>
    new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  // ---- rok bawah v6 (Kondo 6 Des 04:40 WIB — "bawahnya datar"): BUKAN lagi
  // kotak solid — dua panel samping dgn BUKAAN ARCH setengah lingkaran
  // (ExtrudeGeometry, r 0,58, pusat = as roda) seperti foto bus asli
  // (REFERENCES.md): ban atas MASUK ke dalam bukaan, kolong GELAP di baliknya.
  const ARCH_R = 0.58; // jari-jari bukaan arch (foto: 1,31 × jari-jari ban)
  const skirtShape = new THREE.Shape();
  skirtShape.moveTo(x0, 0.35);
  skirtShape.lineTo(-BUS.wheelX - ARCH_R, 0.35);
  skirtShape.absarc(-BUS.wheelX, BUS.wheelR, ARCH_R, Math.PI, 0, true);
  skirtShape.lineTo(BUS.wheelX - ARCH_R, 0.35);
  skirtShape.absarc(BUS.wheelX, BUS.wheelR, ARCH_R, Math.PI, 0, true);
  skirtShape.lineTo(x1, 0.35);
  skirtShape.lineTo(x1, 1.05);
  skirtShape.lineTo(x0, 1.05);
  skirtShape.closePath();
  const skirtGeo = new THREE.ExtrudeGeometry(skirtShape, { depth: 0.05, bevelEnabled: false });
  const skirtF = new THREE.Mesh(skirtGeo, body);
  skirtF.position.set(0, 0, zS - 0.05); // muka luar z=+1,20
  skirtF.castShadow = true;
  g.add(skirtF);
  const skirtB = new THREE.Mesh(skirtGeo, body);
  skirtB.rotation.y = Math.PI;
  skirtB.position.set(0, 0, -(zS - 0.05)); // muka luar z=-1,20
  skirtB.castShadow = true;
  g.add(skirtB);
  // panel penutup depan/belakang bawah (rok solid lama juga menutup muka ini)
  add(box(0.05, 0.7, W - 0.04, body), x1 - 0.05, 0.7, 0); // muka depan y 0,35..1,05
  add(box(0.05, 0.7, W - 0.04, body), x0 + 0.05, 0.7, 0); // muka belakang
  // kolong gelap: sasis/chassis (pita gelap di bawah rok antar roda + rongga
  // gelap di dalam tiap arch — seperti foto; menjorok 0,15 m dari tiap sisi)
  add(box(L - 0.2, 0.7, W - 0.3, underM), 0, 0.6, 0); // y 0,25..0,95
  add(box(L, 0.42, W, body), 0, 2.21, 0); // y 2,00..2,42
  add(box(L - 0.15, 0.14, W - 0.35, body), 0, 2.49, 0); // tutup atap melengkung (y 2,42..2,56)
  add(box(L, 0.05, W + 0.04, dark), 0, 2.44, 0); // lis atap
  add(box(2.4, 0.16, 1.3, chrome), -0.5, 2.62, 0); // pod AC di atap
  // ---- lis hitam (rub strip) di rok — 3 lapis seperti foto bus sekolah:
  // tebal di bawah jendela + tipis tengah + tipis tepi bawah. v6:
  // TERSEGMENTASI — berhenti di bukaan arch (strip penuh akan memotong
  // melintasi roda). gap = setengah lebar bukaan arch pada y strip + margin.
  const rubSeg = (y: number, h: number, gap: number) => {
    const segs: [number, number][] = [[x0, -BUS.wheelX - gap], [-BUS.wheelX + gap, BUS.wheelX - gap], [BUS.wheelX + gap, x1]];
    for (const [a, b] of segs) add(box(b - a, h, W + 0.02, dark), (a + b) / 2, y, 0);
  };
  rubSeg(0.98, 0.14, 0.3); // tebal bawah jendela (y 0,91..1,05)
  rubSeg(0.7, 0.05, 0.55); // tengah
  rubSeg(0.4, 0.05, 0.6); // tepi bawah
  // ---- pilar antar jendela, kedua sisi (pita jendela y 1,05..2,00 TERBUKA) ----
  // Sisi kamera (+z): 8 jendela sejajar kursi; zona pintu depan (x 4,15..4,80)
  // TIDAK berjendela — pintunya di sana. Sisi jauh (-z): panel penuh di zona
  // pintu (tidak ada pintu di sisi jauh).
  const winCenters = BUS_SEATS.map((s) => s.x); // 8 jendela, sejajar kursi
  const pillarX: number[] = [x0 + 0.095];
  for (let i = 0; i < winCenters.length - 1; i++) pillarX.push((winCenters[i] + winCenters[i + 1]) / 2);
  pillarX.push(4.06); // pilar terakhir sebelum pintu depan
  for (const px of pillarX) {
    for (const s of [-1, 1] as const) add(box(0.19, 0.95, 0.06, body), px, 1.525, s * (zS - 0.03));
  }
  add(box(0.7, 0.95, 0.06, body), 4.47, 1.525, -(zS - 0.03)); // panel penuh sisi jauh di zona pintu
  // ---- pintu depan 2 daun (sisi kamera, x 4,15..4,80): kusen + panel bawah
  // kuning + kaca atas GELAP (opaque — tidak ada penumpang di balik pintu) ----
  add(box(0.08, 0.95, 0.06, body), 4.15, 1.525, zS - 0.03); // kusen depan pintu
  add(box(0.08, 0.95, 0.06, body), 4.76, 1.525, zS - 0.03); // kusen belakang pintu
  add(box(0.53, 0.7, 0.05, body), 4.47, 0.7, zS - 0.02); // panel bawah pintu (y 0,35..1,05)
  add(box(0.53, 0.95, 0.05, dark), 4.47, 1.525, zS - 0.02); // kaca pintu (y 1,05..2,00)
  add(box(0.04, 0.95, 0.05, chrome), 4.47, 1.525, zS - 0.02); // sambungan 2 daun
  add(box(0.6, 0.12, 0.3, dark), 4.47, 0.28, zS + 0.05); // anak tangga pintu
  // ---- pantulan kaca: 3 garis diagonal tipis di pita jendela tiap sisi ----
  const glareMat = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.1, depthWrite: false });
  for (const gx of [-2.5, 0.5, 3.0]) {
    for (const s of [-1, 1] as const) {
      const gl = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.0, 0.02), glareMat);
      gl.position.set(gx, 1.52, s * (zS + 0.02));
      gl.rotation.z = 0.5;
      g.add(gl);
    }
  }
  // ---- muka depan (x = +4,8): kaca depan 2 daun = LUBANG berbingkai ----
  for (const s of [-1, 1] as const) add(box(0.06, 0.95, 0.2, body), x1 - 0.03, 1.525, s * 1.05); // pilar depan
  add(box(0.06, 0.95, 0.14, body), x1 - 0.03, 1.525, 0); // pilar tengah kaca depan
  add(box(0.08, 0.22, 1.1, dark), x1 + 0.02, 2.18, 0); // papan trayek
  for (const s of [-1, 1] as const) add(box(0.09, 0.08, 0.2, amber), x1 + 0.02, 2.32, s * 0.32); // lampu trayek kuning
  add(box(0.06, 0.3, 1.0, chrome), x1 - 0.03, 0.62, 0); // grille
  for (const s of [-1, 1] as const) {
    const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.06, 16), lightF);
    hl.rotation.z = Math.PI / 2;
    add(hl, x1 + 0.01, 0.78, s * 0.75); // lampu depan bulat
    add(box(0.06, 0.1, 0.22, amber), x1 + 0.01, 0.98, s * 0.75); // lampu sein
    add(box(0.3, 0.05, 0.05, dark), x1 - 0.1, 1.62, s * 1.18); // lengan spion
    add(box(0.06, 0.3, 0.18, dark), x1 + 0.02, 1.6, s * 1.32); // spion
  }
  // v6: bemper HITAM chunky + strip kuning (foto: bemper hitam tebal, strip
  // kuning di tepi bawah) — chrome tipis v5 tidak seperti bus asli.
  add(box(0.14, 0.22, W + 0.16, dark), x1 + 0.03, 0.4, 0); // bemper depan y 0,29..0,51
  add(box(0.15, 0.04, W + 0.18, body), x1 + 0.03, 0.31, 0); // strip kuning bawah
  // ---- muka belakang (x = -4,8): kaca belakang = LUBANG berbingkai ----
  for (const s of [-1, 1] as const) {
    add(box(0.06, 0.95, 0.25, body), x0 + 0.03, 1.525, s * 1.02); // pilar belakang
    add(box(0.06, 0.2, 0.3, lightR), x0 - 0.02, 0.78, s * 0.75); // lampu belakang merah
    add(box(0.06, 0.1, 0.22, amber), x0 - 0.02, 0.98, s * 0.75); // lampu sein belakang
  }
  add(box(0.14, 0.22, W + 0.16, dark), x0 - 0.03, 0.4, 0); // bemper belakang y 0,29..0,51
  add(box(0.15, 0.04, W + 0.18, body), x0 - 0.03, 0.31, 0); // strip kuning bawah
  // ---- lampu penanda samping (amber, di rok dekat ujung) ----
  for (const s of [-1, 1] as const) {
    add(box(0.2, 0.08, 0.04, amber), 4.4, 0.62, s * (zS + 0.01));
    add(box(0.2, 0.08, 0.04, lightR), -4.4, 0.62, s * (zS + 0.01));
  }
  // ---- interior: lantai + kursi (v5.1: sandaran TINGGI + headrest sopir) ----
  // v5 (Kondo 6 Des 03:55 WIB — "kok pada mobil gak ada kursi duduk fix"):
  // sandaran v2 (atas 1,10 m, hanya 0,05 m masuk pita jendela) TIDAK KELIHATAN
  // di render — di CU S1/S4 cuma kotak ungu kecil terlepas di pojok kiri bawah,
  // sopir kelihatan duduk tanpa kursi. Sandaran v5: atas 1,30 m (setinggi bahu/
  // leher penumpang — seperti kursi bus nyata), tipis 0,08 m, muka depan tepat
  // di punggung penumpang (s.x-0,06) = KONTAK kelihatan, tidak ada celah dan
  // tidak menutupi badan. Kedalaman 0,18 m supaya sudut depan tidak
  // mengangkangi tepi frustum S1/S4 (margin terukur ≥0,02 m di f899).
  // v5.1: sandaran v5.0 (atas 1,42 + headrest 1,42..1,58) DITOLAK still f45 —
  // slab ungu-abu naik MELEBIHI kepala sopir, terbaca seperti tembok/pilar
  // (bukan kursi). Perbaikan: sandaran turun ke 1,30 m (bahu, di bawah dagu
  // 1,31) + headrest jadi bantalan KECIL terpisah (y 1,30..1,50 = setinggi
  // kepala, tidak melebihi puncak kepala) yang sedikit lebih lebar (0,10 m)
  // dari sandaran supaya terbaca sebagai headrest.
  // Dudukan TETAP (atas 0,68) — di balik rok bus seperti bus nyata dilihat
  // dari luar; yang kelihatan lewat jendela adalah sandaran + headrest.
  add(box(L - 0.1, 0.1, W - 0.2, underM), 0, 0.4, 0); // lantai (abu-abu gelap v6.2 — di CU S1/S4 lantai kabin yang terlihat lewat jendela harus terbaca sebagai lantai, bukan void hitam; dari luar tidak kelihatan karena di bawah pita jendela)
  // v6 (Kondo 6 Des 04:40 WIB — kursi sopir v5 "masih kotak-kotak, tumpukan
  // balok ungu"): sandaran SATU bantalan + rebah 6° + tepi atas MEMBULAT,
  // mengikuti foto kursi bus asli (REFERENCES.md: sandaran tinggi, rebah,
  // tepi atas membulat, jahitan). Posisi/ukuran TIDAK berubah dari v5.1
  // (dudukan atas 0,68; sandaran atas ~1,29 di bawah dagu 1,31; muka depan
  // di s.x-0,06 = kontak punggung — pelajaran v5.0: sandaran di atas dagu
  // terbaca tembok). Grup diputar di alas supaya bawah tetap kontak.
  const seatBack = (baseX: number, baseY: number, topY: number, w: number, t: number) => {
    const grp = new THREE.Group();
    grp.position.set(baseX, baseY, 0);
    grp.rotation.z = 0.105; // rebah 6° (atas ke -x)
    const h = topY - baseY - t / 2; // tinggi kotak (tutup bulat menambah t/2)
    const back = new THREE.Mesh(new THREE.BoxGeometry(t, h, w), seatM);
    back.position.set(0, h / 2, 0);
    back.castShadow = true;
    grp.add(back);
    if (h > 0.3) {
      const seam = new THREE.Mesh(new THREE.BoxGeometry(t + 0.005, 0.02, w + 0.005), dark);
      seam.position.set(0, 0.48, 0); // jahitan di y dunia ~1,16
      grp.add(seam);
    }
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(t / 2, t / 2, w, 10), seatM);
    cap.rotation.x = Math.PI / 2; // sumbu z — tepi atas membulat
    cap.position.set(0, h, 0);
    cap.castShadow = true;
    grp.add(cap);
    g.add(grp);
  };
  for (const s of BUS_SEATS) {
    add(box(0.45, 0.12, 0.5, seatM), s.x, 0.62, 0); // dudukan (atas y 0,68)
    seatBack(s.x - 0.1, 0.68, 1.29, 0.18, 0.08); // sandaran: y 0,68..~1,29
  }
  // headrest sopir (kursi 0): bantalan kecil di atas sandaran, di belakang
  // kepala sopir (kepala x ~3,58..3,80, puncak ~1,50) — TIDAK melebihi puncak
  // kepala. Ikut rebah + tepi atas membulat. Sepenuhnya di dalam frustum S1.
  seatBack(3.5, 1.3, 1.5, 0.14, 0.1); // headrest sopir: y 1,30..1,50
  // ---- setir v4.1 (Kondo 6 Des 03:04 WIB — setir HARUS lengkap + kelihatan) ----
  // v4.0: setir di (3,76, 1,28) r=0,18 — TERLALU BESAR + MENUTUPI WAJAH sopir
  // (still lokal f45: ring menutupi separuh kanan wajah; sama seperti cacat
  // v2). GEOMETRI: di CU S1 celah antara dagu sopir (~1,31) dan bawah frame
  // f131 (~1,04) hanya 0,27 m — setir utuh TIDAK MUAT tanpa ubah kamera.
  // v4.1: setir r=0,16 di (3,70, 1,08) — tepat di depan dada/tangan sopir
  // (tangan sopir di ~(3,77, 1,18), dekat rim), yaw 0,8 rad → apparent ratio
  // ~0,70: setir terbaca BUNDAR utuh, puncak 1,27 di BAWAH dagu (margin 0,04),
  // tidak menutupi wajah. Kamera S1 ikut dimundurkan (z 1,35→1,10 jadi
  // 1,65→1,52, story.ts) supaya setir muat penuh: frame f131 [3,30..4,00] ×
  // [0,87..2,13], setir x 3,59..3,81, y 0,90..1,27 — margin ≥0,02 m.
  // Rakitan lengkap: ring + hub + 2 jari-jari + kolom setir (berakhir di
  // (3,82, 0,94), penuh di dalam frustum → tidak berkedip; diverifikasi
  // still f39/f43/f46/f49). Sopir tetap BESAR (61% frame di f131).
  // DASBOR TETAP TIDAK DIPASANG — diukur: dasbor di posisi benar (x 3,8..4,15)
  // jatuh di LUAR frame S1 pada kedalaman z≥0 (frame S1 terlalu sempit di
  // kedalaman itu) — tidak BISA penuh di dalam frustum; memasangnya =
  // flicker seperti v2. Dicatat jujur di PROGRESS.
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.025, 8, 24), dark);
  wheel.position.set(3.7, 1.08, 0);
  wheel.rotation.y = 0.8;
  wheel.castShadow = true;
  g.add(wheel);
  // hub + 2 jari-jari (di bidang setir; normal = (sin0,8, 0, cos0,8))
  const wheelN = new THREE.Vector3(Math.sin(0.8), 0, Math.cos(0.8));
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.05, 12), dark);
  hub.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), wheelN);
  hub.position.set(3.7, 1.08, 0);
  hub.castShadow = true;
  g.add(hub);
  const spokeDirV = new THREE.Vector3(0, 1, 0);
  const spokeDirH = new THREE.Vector3().crossVectors(wheelN, spokeDirV).normalize();
  for (const dir of [spokeDirV, spokeDirH]) {
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.028, 0.018), dark);
    spoke.position.set(3.7, 1.08, 0);
    spoke.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), dir);
    spoke.castShadow = true;
    g.add(spoke);
  }
  // kolom setir: dari hub miring ke bawah-depan, berakhir di dalam frustum
  const colFrom = new THREE.Vector3(3.7, 1.08, 0);
  const colTo = new THREE.Vector3(3.82, 0.94, 0);
  const colDir = new THREE.Vector3().subVectors(colTo, colFrom);
  const col = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.026, colDir.length(), 8), dark);
  col.position.copy(colFrom).addScaledVector(colDir, 0.5);
  col.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), colDir.clone().normalize());
  col.castShadow = true;
  g.add(col);
  // ---- 4 roda bulat menempel tanah (pusat y = jari-jari), bisa diputar ----
  const wheels: { m: THREE.Group; r: number }[] = [];
  for (const [wx, wz] of [[-BUS.wheelX, -zS], [-BUS.wheelX, zS], [BUS.wheelX, -zS], [BUS.wheelX, zS]] as const) {
    const wg = new THREE.Group();
    wg.position.set(wx, BUS.wheelR, wz);
    const tyreM = new THREE.Mesh(new THREE.CylinderGeometry(BUS.wheelR, BUS.wheelR, 0.26, 24), tyre);
    tyreM.rotation.x = Math.PI / 2;
    tyreM.castShadow = true;
    wg.add(tyreM);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.28, 12), chrome);
    hub.rotation.x = Math.PI / 2;
    wg.add(hub);
    for (let k = 0; k < 3; k++) {
      const sp = new THREE.Mesh(new THREE.BoxGeometry(BUS.wheelR * 1.7, 0.07, 0.28), chrome);
      sp.rotation.z = (k * Math.PI) / 3;
      wg.add(sp);
    }
    g.add(wg);
    wheels.push({ m: wg, r: BUS.wheelR });
    // v6: lengkung roda (arch trim / fender flare): setengah torus HITAM
    // r 0,62 di z=±1,30 (sejajar muka luar ban 1,33) — menonjol dari panel
    // seperti foto; v5 (r 0,56 di z=±1,21) terkubur di belakang muka ban.
    const arch = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.05, 8, 20, Math.PI), dark);
    arch.position.set(wx, BUS.wheelR, wz + (wz > 0 ? 0.1 : -0.1));
    // TANPA rotasi: torus sudah di bidang XY menghadap ±z (sisi bus), busur
    // 0..π = setengah atas roda — persis lengkung roda bus nyata.
    arch.castShadow = true;
    g.add(arch);
    // v6: mud flap karet di belakang roda (foto wheel-arch-2: flap abu-abu
    // menggantung hampir menyentuh tanah, di belakang ban).
    add(box(0.04, 0.3, 0.2, dark), wx - 0.55, 0.19, wz); // y 0,04..0,34
  }
  g.traverse((o) => o.layers.set(NOINK));
  g.userData = { wheels, seats: BUS_SEATS } as BusUserData;
  return g;
}

/**
 * Kursi mobil carGroup (vehicles.ts): 0 = sopir, 1 = penumpang.
 * Posisi kartu (skala 0,55) di dalam kabin — kepala di tengah pita kaca
 * (kabin y 1,08..1,45, tengah ~1,26 m).
 *
 * BATASAN JUJUR (jangan diakali dgn menempel kartu di luar bodi):
 * carGroup memakai panel kaca samping BURAM gelap (#1a2a3a, opaque) — penumpang
 * yang dipasang dgn pose ini TIDAK KELIHATAN dari samping. Untuk shot yang
 * penumpangnya HARUS kelihatan, pakai buildBus (jendela lubang benar) atau
 * varian mobil berjendela-lubang di masa depan. Pose ini tetap benar untuk
 * shot dari depan (kaca depan juga buram — sama) maupun untuk varian itu.
 * Jangan mengubah vehicles.ts hanya untuk ini (aturan aset bersama).
 */
export interface CarSeat {
  seat: 0 | 1;
  role: "driver" | "passenger";
  x: number;
  y: number;
  z: number;
  scale: number;
}
export const CAR_SEATS: CarSeat[] = [
  { seat: 0, role: "driver", x: 0.55, y: 0.59, z: 0, scale: RIDER_SCALE },
  { seat: 1, role: "passenger", x: -0.45, y: 0.59, z: 0, scale: RIDER_SCALE },
];
export const carPassengerPose = (seat: 0 | 1): CarSeat => {
  const s = CAR_SEATS.find((c) => c.seat === seat);
  if (!s) throw new Error(`carPassengerPose: kursi mobil hanya 0 (sopir) dan 1 (penumpang), bukan ${seat}`);
  return { ...s };
};
/** carGroup (vehicles.ts) — pose di atas berlaku untuk grup ini. */

// ===========================================================================
// 2. CARA MEMEGANG BENDA — 15 grip kit (§4) sebagai aturan tempel tangan→prop
// ===========================================================================

export type GripKind =
  | "side"
  | "two"
  | "carry"
  | "chest"
  | "mouth"
  | "ear"
  | "overhead"
  | "wield"
  | "shoulder"
  | "drag"
  | "play"
  | "back"
  | "auto"
  | "auto2"
  | "none";
export type Hand = "L" | "R";

/** Aturan tempel tangan→prop, dalam METER dunia 3D kita (kit §4).
 *  `offset` = posisi PUSAT prop relatif terhadap tangan yang memegang
 *  (+x = depan/arah hadap, +y = atas, +z = ke arah kamera/sisi dekat).
 *  `rotZDeg` = putaran prop di bidang gambar (0 = tegak).
 *  Aturan praktis kit: satu tangan = side/mouth/ear/overhead/wield/shoulder/
 *  drag; dua tangan = two/carry/chest/play; `hand: "L"` memindahkan benda
 *  ke tangan kiri (di sini: komponen z offset dibalik). */
export interface GripDef {
  hands: 1 | 2;
  defaultHand: Hand;
  offset: [number, number, number];
  rotZDeg: number;
  note: string;
}
export const GRIPS: Record<GripKind, GripDef> = {
  // dijinjing di samping badan (tas, botol, bunga, apel, cangkir, bola)
  side: { hands: 1, defaultHand: "R", offset: [0.02, -0.18, 0.02], rotZDeg: 0, note: "gagang di tangan, badan benda menggantung di bawah tangan" },
  // dua tangan di depan perut (buku, tablet, laptop, piring, kue, ponsel)
  two: { hands: 2, defaultHand: "R", offset: [0.1, -0.05, 0.06], rotZDeg: 0, note: "pusat benda di tengah kedua tangan, tangan menutup sisi benda" },
  // digendong dua tangan di dada (kotak, kado)
  carry: { hands: 2, defaultHand: "R", offset: [0.12, 0.02, 0.08], rotZDeg: 0, note: "benda menempel dada, kedua telapak di bawah/sisi benda" },
  // dipeluk di dada (kotak kecil, buku tebal, bantal)
  chest: { hands: 2, defaultHand: "R", offset: [0.1, 0.05, 0.1], rotZDeg: 0, note: "benda menempel dada, lengan menyilang di depannya" },
  // dipegang di depan mulut (sendok, gelas, makanan)
  mouth: { hands: 1, defaultHand: "R", offset: [0.08, 0.0, 0.02], rotZDeg: -15, note: "ujung benda (sendok/makanan) di mulut, gagang di tangan" },
  // di telinga (ponsel menelepon)
  ear: { hands: 1, defaultHand: "R", offset: [0.02, 0.03, 0.0], rotZDeg: -10, note: "ponsel menempel telinga, tangan menutup sisi ponsel" },
  // diangkat di atas kepala (payung)
  overhead: { hands: 1, defaultHand: "R", offset: [0.0, 0.35, 0.0], rotZDeg: 0, note: "gagang di tangan, kanopi 0,35 m di atas tangan" },
  // siap diayun, diagonal (pemukul, palu, sekop)
  wield: { hands: 1, defaultHand: "R", offset: [0.16, 0.1, 0.0], rotZDeg: -35, note: "kepala alat di depan-atas tangan, gagang diagonal di genggaman" },
  // dipanggul di bahu (sekop, tongkat, bendera)
  shoulder: { hands: 1, defaultHand: "R", offset: [0.0, 0.1, -0.02], rotZDeg: -20, note: "batang bertumpu di bahu, tangan menahan batang di samping kepala" },
  // ditarik di belakang (koper)
  drag: { hands: 1, defaultHand: "R", offset: [-0.05, -0.35, 0.0], rotZDeg: 0, note: "gagang tarik di tangan, badan koper 0,35 m di bawah-belakang tangan" },
  // dimainkan (gitar)
  play: { hands: 2, defaultHand: "R", offset: [0.05, -0.05, 0.12], rotZDeg: -20, note: "tangan kanan memetik, tangan kiri di leher gitar" },
  // di punggung, digambar di belakang badan (ransel) — BUKAN di tangan
  back: { hands: 1, defaultHand: "R", offset: [-0.15, 0.1, 0.0], rotZDeg: 0, note: "bukan genggaman: ransel menempel punggung, offset relatif ke bahu" },
  // mengikuti tangan kanan saat aksi bergerak (eat/drink/write/brush_teeth/phone_call/cook/hold_up)
  auto: { hands: 1, defaultHand: "R", offset: [0.05, 0.0, 0.0], rotZDeg: 0, note: "prop mengikuti tangan kanan aksi — offset kecil, aksi yang menentukan tangan" },
  // di tengah kedua tangan saat aksi bergerak (read/type/sweep/phone_scroll)
  auto2: { hands: 2, defaultHand: "R", offset: [0.08, -0.02, 0.0], rotZDeg: 0, note: "prop di tengah kedua tangan aksi — offset kecil, aksi yang menentukan tangan" },
  // tidak digambar menempel (hanya tangan)
  none: { hands: 1, defaultHand: "R", offset: [0, 0, 0], rotZDeg: 0, note: "tidak ada prop — tangan kosong" },
};

/** Offset tangan→prop untuk satu grip + tangan (kit §4).
 *  Tangan kiri ("L") = cermin: komponen z offset dibalik supaya benda jatuh
 *  di sisi tangan yang benar. */
export function gripAnchor(
  grip: GripKind,
  hand: Hand,
): { offset: [number, number, number]; rotZDeg: number; hands: 1 | 2 } {
  const d = GRIPS[grip];
  const z = hand === "L" ? -d.offset[2] : d.offset[2];
  return { offset: [d.offset[0], d.offset[1], z], rotZDeg: d.rotZDeg, hands: d.hands };
}

/**
 * Tempelkan prop 3D ke tangan karakter (kit §4: "tangan selalu menutup di
 * atas gagang — benda tidak pernah dipegang di tengah udara").
 * `handPos` = posisi dunia tangan (meter) pada frame ini — builder WAJIB
 * menghitungnya tiap frame dari pose (tangan + lengan TERSAMBUNG: prop
 * diposisikan DARI tangan, bukan dari angka tetap, supaya tidak melayang
 * saat karakter bergerak). Prop diputar rotZ grip supaya gagang jatuh di
 * genggaman. Mengembalikan transform yang dipakai (untuk dicatat di QA).
 */
export function attachPropToHand(
  handPos: [number, number, number],
  prop: THREE.Object3D,
  grip: GripKind,
  hand: Hand = "R",
): { position: [number, number, number]; rotZDeg: number } {
  const a = gripAnchor(grip, hand);
  const pos: [number, number, number] = [
    handPos[0] + a.offset[0],
    handPos[1] + a.offset[1],
    handPos[2] + a.offset[2],
  ];
  prop.position.set(pos[0], pos[1], pos[2]);
  prop.rotation.z = (a.rotZDeg * Math.PI) / 180;
  return { position: pos, rotZDeg: a.rotZDeg };
}

/** Grip bawaan tiap benda kecil kit (§5) — dipakai builder bila `grip`
 *  tidak diisi di resep (kit: aksi bertangan memakai auto/auto2, selebihnya
 *  grip bawaan benda). */
export const PROP_DEFAULT_GRIP: Record<string, GripKind> = {
  phone: "two", tablet: "two", laptop: "two", cup: "side", bottle: "side",
  can: "side", plate: "two", bowl: "two", spoon: "side", fork: "side",
  book: "two", book_open: "two", pencil: "side", toothbrush: "side",
  mic: "side", camera: "two", key: "side", money: "side", gift: "carry",
  box: "carry", bag: "side", backpack: "back", suitcase: "drag",
  umbrella: "overhead", ball: "side", balloon: "side", flower: "side",
  cake: "two", pizza: "side", burger: "two", apple: "side", bread: "side",
  guitar: "play", broom: "auto2", hammer: "wield", bat: "wield",
  shovel: "wield", flag: "side", wallet: "side", sandal: "side",
  helmet_prop: "side",
};

/** Jarak titik genggam ke dasar benda (kit §5 kolom `rest`, px -> meter).
 *  Dipakai saat benda ditaruh di atas benda lain (`on`): benda duduk di
 *  permukaan induk setinggi `rest`, bukan melayang dan bukan tenggelam. */
export const PROP_REST_M: Record<string, number> = {
  phone: 0.127, tablet: 0.167, laptop: 0.042, cup: 0.091, bottle: 0.188,
  can: 0.121, plate: 0.042, bowl: 0.103, spoon: 0.152, fork: 0.152,
  book: 0.097, book_open: 0.024, pencil: 0.121, toothbrush: 0.121,
  mic: 0.152, camera: 0.109, key: 0.091, money: 0.061, gift: 0.133,
  box: 0.152, bag: 0.394, backpack: 0.182, suitcase: 0.455,
  umbrella: 0.182, ball: 0.121, balloon: 0, flower: 0, cake: 0.133,
  pizza: 0.121, burger: 0.121, apple: 0.091, bread: 0.085, guitar: 0.333,
  broom: 0.455, hammer: 0.242, bat: 0.273, shovel: 0.364, flag: 0.242,
  wallet: 0.067, sandal: 0.042, helmet_prop: 0.121,
};

// ===========================================================================
// 3. POSE TANGAN-DI-DEPAN-WAJAH (wash_hair / scared / cry)
// ===========================================================================

/**
 * Tangan-di-depan-wajah (kit §2: wash_hair dua tangan di kepala + fx sparkle;
 * scared + emotion panic; cry + fx tear).
 *
 * ATURAN PALING PENTING (pelajaran kit): lengan HARUS digambar DI DEPAN wajah,
 * bukan di belakang kepala. Di sistem kartu kita (toon.ts/cast-core.ts) itu
 * berarti: tangan + lengan digambar di kanvas YANG SAMA dengan kepala, SETELAH
 * kepala (di atasnya) — JANGAN sebagai kartu terpisah di belakang kartu kepala,
 * dan JANGAN sebagai kartu di depan seluruh badan (akan menutupi dada).
 * Ekspresi + fx mengikuti jenisnya (lihat tiap entri).
 *
 * Nilai: arm [swing, bend] derajat (kit §9, tampang depan: swing + = menjauhi
 * badan, bend + = lengan bawah naik); hand target IK meter rel pinggul
 * (+x depan, +y atas; panjang lengan 0,455 m — target di bawah itu).
 * Kepala: wash_hair menengadah (-10), cry menunduk (+12).
 */
export function handsToFacePose(
  kind: "wash_hair" | "scared" | "cry",
): PoseSpec {
  if (kind === "wash_hair") {
    return {
      kitAction: "wash_hair", view: "front",
      armL: [-55, 125], armR: [55, 125],
      handL: [-0.16, 0.62], handR: [0.16, 0.62],
      torso: 0, head: -10, rootRot: 0, hip: null,
      eyes: "happy", mouth: "smile", expr: "smile_closed", fx: "sparkle",
      note: "Keramas: dua tangan di sisi kepala (busa), mata tertutup senang, kepala menengadah. Lengan di DEPAN wajah — gambar tangan setelah kepala di kanvas yang sama.",
    };
  }
  if (kind === "scared") {
    return {
      kitAction: "scared", view: "front",
      armL: [-35, 105], armR: [35, 105],
      handL: [-0.12, 0.45], handR: [0.12, 0.45],
      torso: -6, head: 0, rootRot: 0, hip: null,
      eyes: "open", mouth: "o", expr: "panic", fx: "exclaim",
      note: "Takut: dua tangan di pipi/mulut, badan mundur sedikit, mata shock (panic). Tangan di depan wajah — jangan sampai tertutup kepala.",
    };
  }
  return {
    kitAction: "cry", view: "front",
    armL: [-30, 115], armR: [30, 115],
    handL: [-0.1, 0.58], handR: [0.1, 0.58],
    torso: 8, head: 12, rootRot: 0, hip: null,
    eyes: "closed", mouth: "frown", expr: "pained", fx: "tear",
    note: "Menangis: dua tangan menutupi mata, badan membungkuk, kepala menunduk, fx tear jatuh dari mata. Tangan di depan wajah.",
  };
}

// ===========================================================================
// 4. TIDUR -> BANGUN (sleep -> sit_bed -> berdiri)
// ===========================================================================

/** Pose tidur kit (`sleep` + `bed`, kit §2/§3): TELENTANG — badan horizontal
 *  (rootRot -90), kepala di bantal, selimut menutupi badan, mata tertutup.
 *  TIDAK BOLEH duduk tegak. Napas tidur ±1,4% badan + fx zzz 0,5 Hz (kit §10).
 *  `hip` = tinggi pinggul di atas permukaan kasur (kasur ~0,45 m dari lantai). */
export const LIE_BACK: PoseSpec = {
  kitAction: "sleep", view: "side",
  armL: [10, 10], armR: [10, 10],
  handL: [0.05, 0.05], handR: [0.05, 0.05],
  torso: 0, head: 0, rootRot: -90, hip: 0.55,
  eyes: "closed", mouth: "line", expr: "neutral", fx: "zzz",
  note: "Tidur telentang di kasur: badan horizontal, kepala di bantal (ujung kasur), selimut menutupi badan sampai dada, mata tertutup, napas pelan + zzz.",
};

/** Pose duduk di kasur kit (`sit_bed`, kit §3): samping, kaki lurus di kasur,
 *  badan tegak, tangan menopang di samping. Target blend dari tidur. */
export const SIT_BED: PoseSpec = {
  kitAction: "sit_bed", view: "side",
  armL: [-15, 20], armR: [-15, 20],
  handL: [-0.18, -0.35], handR: [0.18, -0.35],
  torso: 6, head: 0, rootRot: 0, hip: 0.55,
  eyes: "open", mouth: "line", expr: "neutral", fx: null,
  note: "Duduk di kasur: badan tegak, kaki lurus ke depan di atas kasur, tangan menopang di samping pinggul.",
};

export interface SleepWakeStep {
  at: number;
  action: string;
  pose: PoseSpec;
  /** lama peralihan dari pose sebelumnya, detik (kit: blend default 0,4). */
  blend: number;
  /** true = ganti scene (cut), bukan blend. */
  cut?: boolean;
  fx?: PoseFx;
  note: string;
}

/**
 * Bangun tidur (kit §2: `timeline`: sleep lalu sit_bed, blend 0,9; cut ke
 * berdiri di scene berikutnya). Transisi HARUS sudut sama (samping→samping,
 * kit §2) — tidur dan duduk di kasur sama-sama samping di sini.
 * Mengembalikan urutan pose + durasi blend; builder yang menjalankan
 * timeline-nya (story.ts) — fungsi ini hanya resepnya.
 */
export function sleepWakeTimeline(): { steps: SleepWakeStep[]; lieBack: PoseSpec; sitBed: PoseSpec } {
  return {
    lieBack: LIE_BACK,
    sitBed: SIT_BED,
    steps: [
      { at: 0, action: "sleep", pose: LIE_BACK, blend: 0, fx: "zzz", note: "Tidur telentang (0-2,6 dtk), napas + zzz." },
      { at: 2.6, action: "sit_bed", pose: SIT_BED, blend: 0.9, note: "Bangun duduk di kasur, blend 0,9 dtk dari tidur." },
      { at: 3.5, action: "stand", pose: { ...SIT_BED, kitAction: "stand", view: "side", rootRot: 0, hip: null, fx: null, note: "Berdiri — CUT ke scene berikutnya, bukan blend." }, blend: 0, cut: true, note: "Cut ke berdiri di scene berikutnya (kit §2)." },
    ],
  };
}

// ===========================================================================
// 5. KENDARAAN — roda, engkol, getaran, kamera ikut, penumpang ikut
// ===========================================================================

/**
 * Putaran roda dari JARAK tempuh (kit §10: roda berputar sesuai jarak).
 * Mengembalikan sudut putar (radian) untuk `wheel.rotation.z` pada roda yang
 * menghadap ±z (carGroup/buildTruck/trainGroups/buildBus): NEGATIF untuk
 * gerak maju +x (roda berputar searah jarum jam dilihat dari +z).
 * JANGAN pakai kecepatan tetap — hitung dari jarak kumulatif tiap frame.
 */
export const wheelRotation = (distanceM: number, wheelRadiusM: number): number =>
  -distanceM / wheelRadiusM;

/** Engkol sepeda/motor = 0,55x putaran roda (kit §10). */
export const crankAngle = (wheelAngleRad: number): number => wheelAngleRad * 0.55;

/**
 * Getaran bodi saat melaju (kit §10: ±1,6 px). Frekuensi mengikuti putaran
 * roda supaya getaran sinkron dgn kecepatan — bukan getar tetap.
 * Mengembalikan offset y bodi (meter) pada detik t.
 */
export const rideBob = (tSec: number, speedMps: number, wheelRadiusM = BUS.wheelR): number => {
  if (speedMps < 0.1) return 0;
  return RIDE_BOB_M * Math.sin((speedMps / wheelRadiusM) * 2 * tSec);
};

/**
 * Kamera tracking mengikuti kendaraan (kit §5/§12: cam follow kendaraan).
 * Pembungkus trackingSide (camera3d.ts): `getVehiclePos` = fungsi (t detik)
 * -> posisi kendaraan [x, y, z]; kecepatan kamera = kecepatan kendaraan
 * (trackingSide sudah menjamin itu — kalau tidak sama, subjek meluncur).
 * Default: sisi kanan (+z bila arah +x), jarak 4 m, lensa 1,7 m.
 */
export function followCam(
  getVehiclePos: (t: number) => [number, number, number],
  speedMps: number,
  durSec: number,
  opts: { sideDist?: number; eyeH?: number; lookY?: number; fov?: number } = {},
): CamMove {
  const target: CamTarget = (t: number) => getVehiclePos(t);
  return trackingSide(target, speedMps, durSec, {
    dir: "x",
    sideDist: opts.sideDist ?? 4,
    eyeH: opts.eyeH ?? 1.7,
    lookY: opts.lookY ?? 1.1,
    fov: opts.fov ?? 38,
  });
}

/**
 * Penumpang ikut kendaraan (kit §5: karakter onProp otomatis ikut bergerak).
 * Posisi dunia penumpang pada frame ini = posisi kendaraan + offset kursi
 * (offset diputar yaw kendaraan bila kendaraan berbelok).
 * `seatOffset` = { x, y, z } dari busPassengerPose/carPassengerPose.
 */
export function riderWorldPos(
  vehiclePos: [number, number, number],
  vehicleYawRad: number,
  seatOffset: { x: number; y: number; z: number },
): [number, number, number] {
  const c = Math.cos(vehicleYawRad), s = Math.sin(vehicleYawRad);
  return [
    vehiclePos[0] + seatOffset.x * c - seatOffset.z * s,
    vehiclePos[1] + seatOffset.y,
    vehiclePos[2] + seatOffset.x * s + seatOffset.z * c,
  ];
}

// ===========================================================================
// 6. RESEP AKSI KUNCI (pola untuk 69 aksi / 87 benda kit)
// ===========================================================================

/**
 * Pola resep: tiap aksi kit dipetakan ke SATU PoseSpec + aturan kontaknya.
 * Builder berikutnya menambah aksi baru dgn pola yang sama (kit §9: aksi =
 * fungsi waktu -> pose; tambah napas/kedip; uji satu frame).
 * Yang sudah dipetakan di sini = yang kunci + yang dipakai komposisi test.
 * Sisa 69 aksi memakai pola ini (arm/hand/torso/head/eyes/mouth/expr/fx).
 */
export const ACTION_POSES: Record<string, PoseSpec> = {
  sleep: LIE_BACK,
  lie_back: LIE_BACK,
  sit_bed: SIT_BED,
  wash_hair: handsToFacePose("wash_hair"),
  scared: handsToFacePose("scared"),
  cry: handsToFacePose("cry"),
  /** naik kendaraan, kursi 0 (sopir/pengendara): duduk + tangan ke depan
   *  (setir/stang), kaki di pedal/pijakan — kontak via RIDE_CONTACTS. */
  ride: {
    kitAction: "ride", view: "side",
    armL: [35, 25], armR: [35, 25],
    handL: [0.3, 0.15], handR: [0.3, 0.15],
    torso: 3, head: 0, rootRot: 0, hip: 0.55,
    eyes: "open", mouth: "line", expr: "neutral", fx: null,
    note: "Duduk di kendaraan, tangan ke depan (setir/stang), kaki di pedal. Gambar dgn bodySide mode ride.",
  },
  /** penumpang kendaraan: duduk, tangan di pangkuan, santai. */
  passenger: {
    kitAction: "passenger", view: "side",
    armL: [10, 40], armR: [10, 40],
    handL: [0.12, -0.15], handR: [0.12, -0.15],
    torso: 0, head: 0, rootRot: 0, hip: 0.55,
    eyes: "open", mouth: "smile", expr: "smile", fx: null,
    note: "Penumpang duduk santai, tangan di pangkuan. Gambar dgn bodySide mode ride.",
  },
};

/** Napas hidup (skill 2.5D §6): 0,45 Hz, tubuh ±1,4% — pengali skala y kartu. */
export const breathScaleY = (tSec: number): number => 1 + 0.014 * Math.sin(tSec * 0.45 * Math.PI * 2);
/** Kedip (skill 2.5D §6): tiap ~3,2 dtk, 5 frame — true selama frame kedip. */
export const isBlinkFrame = (frame: number, fps = 30): boolean => {
  const cycle = Math.round(3.2 * fps); // ~96 frame
  const inCycle = frame % cycle;
  return inCycle >= 40 && inCycle < 45;
};
