// Gabungan test 30 DETIK — jalan kota yang ramai (Kondo 6 Des 01:07 WIB).
// Vertical 9:16, 720x1280, 30 fps, 900 frame (30,00 dtk).
// Bus kota kuning (buildBus v2 — reference-first, seperti bus nyata) melaju
// +x 1,5 m/dtk dari x=-8 (tempuh 45 m, berakhir x=+37); sopir + 7 penumpang
// KELIHATAN lewat lubang jendela; roda berputar sesuai jarak (wheelRotation);
// kerumunan di trotoar + pejalan kaki + orang menunggu di halte; rumput
// per-bilah di tepi jalan + halaman; siang (day) + bloom thr 1,0 + god rays
// + rim light hangat. Dunia 3D kita — BUKAN latar vektor datar kit.
//
// KAMERA — 4 shot, hard cut (tanpa crossfade), tracking halus tanpa getar.
// Batas cut = BATAS KALIMAT naskah (storyboard 1:1 OpenCreator — tiap segmen
// narasi = tepat satu shot; cek set-equality di SHOT_SPECS.md):
//   S1 f0-131   (4,4 dtk) HOOK: CLOSE-UP wajah sopir 60-70% frame, push-in pelan.
//                 Segmen: kalimat 1-2 (0,00-4,40 dtk). 3 detik pertama = hook.
//   S2 f132-481 (11,7 dtk) WIDE: seluruh bus + kedua roda + margin, jalan + kerumunan.
//                 Segmen: kalimat 3-5 (4,86-16,08 dtk).
//   S3 f482-731 (8,3 dtk) MEDIUM: bus + trotoar + halte (orang menunggu + melambai).
//                 Segmen: kalimat 6-8 (16,52-24,40 dtk).
//   S4 f732-899 (5,6 dtk) CLOSE-UP penumpang lewat jendela (wajah besar).
//                 Segmen: kalimat 9 (24,78-26,80 dtk) + ekor musik/end card.
// End card visual (Subscribe/Like/Share) di 3 detik terakhir — di komponen.
import { toCamFn, smootherstep, type CamMove, type CamKey } from "./assets/camera/camera3d";

export const FPS = 30;
export const TOTAL = 900; // 30,00 dtk
export type V3 = [number, number, number];
export type Light = "day";

/** Bus melaju pelan 1,5 m/dtk (jalan kota pelan). */
export const BUS_START_X = -8;
export const BUS_SPEED = 1.5;
/** posisi bus (x) pada frame f; bus di z=0, y=0 (getaran rideBob di world). */
export const busXAt = (f: number): number => BUS_START_X + BUS_SPEED * (f / FPS);
/** jarak tempuh bus pada frame f (meter) — untuk putaran roda. */
export const busDistanceAt = (f: number): number => BUS_SPEED * (f / FPS);
/** siang sepanjang video (satu light, tanpa pop). */
export const lightAt = (_f: number): Light => "day";

/** Nomor shot pada frame f: 0 = CU sopir, 1 = wide, 2 = medium, 3 = CU penumpang. */
export const shotAt = (f: number): number => (f < 132 ? 0 : f < 482 ? 1 : f < 732 ? 2 : 3);
/** Awal/akhir frame tiap shot (untuk transisi ekspresi / aksi per shot). */
export const SHOTS: [number, number][] = [[0, 131], [132, 481], [482, 731], [732, 899]];

/** S1 — CU sopir: kamera 1,65→1,52 m dari sisi bus, fov 45 (badan atas sopir
 *  yang kelihatan ±0,55 m = 56%→61% tinggi frame), tatap pusat visual sopir
 *  (busX+3,65, y 1,5). Bus melaju, kamera tracking (pos.x = busX + 3,65).
 *  v4.1 (6 Des ~03:20 WIB): kamera DIMUNDURKAN dari z 1,35→1,10 (v3) karena
 *  diukur setir utuh TIDAK MUAT di antara dagu sopir (~1,31) dan bawah frame
 *  f131 (~1,04) — celah hanya 0,27 m. Dengan z 1,65→1,52, frame f131
 *  [0,87..2,13] memberi ruang setir (y 0,90..1,27) penuh di dalam frame;
 *  sopir tetap BESAR (56%→61%, hook 60-70% tercapai di akhir push-in). */
const S1: CamMove = (u: number): CamKey => {
  const k = smootherstep(u);
  const bx = BUS_START_X + BUS_SPEED * (u * (SHOTS[0][1] / FPS));
  // v3 (6 Des ~01:55 WIB): CU WAJAH — v2 (tatap 3,45, z 2,5) menaruh sopir di
  // tepi kanan setengah tertutup pilar + frame dipenuhi rok/atap bus. Sekarang
  // tatap 3,65 (pusat visual sopir ≈ 3,7 — kartu bodySide menghadap +x, kepala
  // ~0,1 m di kanan titik asal kursi), z 1,65→1,52 (v4.1: dimundurkan supaya
  // setir muat — lihat catatan di atas); setir di luar frame kanan pada v3
  // sudah diperbaiki v4.1 (setir di (3,70, 1,08), penuh di dalam frame);
  // jendela sopir mengisi frame.
  return {
    pos: [bx + 3.65, 1.55, 1.65 - 0.13 * k],
    look: [bx + 3.65, 1.5, 0],
    fov: 45,
  };
};
/** S2 — WIDE: jarak 19 m, fov 55 (lebar frame 11,1 m: bus 9,6 m + margin
 *  0,75 m tiap sisi — SELURUH bus + KEDUA roda masuk, atap tidak terpotong).
 *  Creeping pelan 19,5→19 m, eyeH 2,8→2,6 m. */
const S2: CamMove = (u: number): CamKey => {
  const k = smootherstep(u);
  const bx = BUS_START_X + BUS_SPEED * ((SHOTS[1][0] + u * (SHOTS[1][1] - SHOTS[1][0])) / FPS);
  return {
    pos: [bx + 0.5, 2.8 - 0.2 * k, 19.5 - 0.5 * k],
    look: [bx + 0.3, 1.35, 0],
    fov: 55,
  };
};
/** S3 — MEDIUM: jarak 9→8,5 m, fov 50 (lebar frame ~4,5 m: 4 jendela +
 *  trotoar + halte), eyeH 2,3 m, tatap y 1,4 m. */
const S3: CamMove = (u: number): CamKey => {
  const k = smootherstep(u);
  const bx = BUS_START_X + BUS_SPEED * ((SHOTS[2][0] + u * (SHOTS[2][1] - SHOTS[2][0])) / FPS);
  // v2 (6 Des ~01:40 WIB): kamera mundur z 12→11,5 (v1 z=9: pejalan kaki di
  // z=4,2 hanya 4,8 m dari kamera = RAKSASA menutupi bus); eyeH 2,6 m;
  // lebar frame ~6,3 m — pejalan kaki masuk frame tanpa memblokir bus.
  return {
    pos: [bx + 0.8, 2.6, 12 - 0.5 * k],
    look: [bx + 0.5, 1.4, 0],
    fov: 50,
  };
};
/** S4 — CU penumpang tertawa (kursi 2, x=1,36): jarak 1,5→1,25 m, fov 45
 *  (lebar frame ~0,6 m: 1 jendela, wajah penumpang besar), tatap y 1,5 m. */
const S4: CamMove = (u: number): CamKey => {
  const k = smootherstep(u);
  const bx = BUS_START_X + BUS_SPEED * ((SHOTS[3][0] + u * (SHOTS[3][1] - SHOTS[3][0])) / FPS);
  // v3 (6 Des ~01:55 WIB): CU PENUMPANG TERTAWA — v2 (tatap bx-0,6, z 3,6)
  // menaruh penumpang hanya ~19% tinggi frame, frame dipenuhi atap + rok bus.
  // Sekarang tatap kursi 2 (x=1,36, expr "laugh" di S4 — riderExpr), pusat
  // visual ≈ 1,46; z 1,5→1,25: badan atas penumpang (±0,55 m) = 44%→53%
  // tinggi frame; jendela kursi 2 (0,89-1,84 m) mengisi frame tanpa pilar.
  return {
    pos: [bx + 1.46, 1.55, 1.5 - 0.25 * k],
    look: [bx + 1.46, 1.5, 0],
    fov: 45,
  };
};

const CAMS = [
  toCamFn(S1, SHOTS[0][0], SHOTS[0][1] - SHOTS[0][0] + 1),
  toCamFn(S2, SHOTS[1][0], SHOTS[1][1] - SHOTS[1][0] + 1),
  toCamFn(S3, SHOTS[2][0], SHOTS[2][1] - SHOTS[2][0] + 1),
  toCamFn(S4, SHOTS[3][0], SHOTS[3][1] - SHOTS[3][0] + 1),
];
export const camAt = (f: number): CamKey => CAMS[shotAt(f)](f);
