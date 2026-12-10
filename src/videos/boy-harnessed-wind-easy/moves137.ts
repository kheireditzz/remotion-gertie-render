// moves137.ts — VENDOR SUBSET gerakan kamera 137 template (sirioberati/
// ai-filmmaking-camera-control-seedance-2-5, MIT) ke stack Remotion + three.js
// kita. HANYA kode gerakan kameranya yang diadaptasi — downstream AI-video
// Seedance/Tein DILARANG disentuh (skill §ADOPSI RISET GITHUB butir J;
// AGENTS.md repo template: jangan kirim request ke layanan video, jangan
// pakai API key). Repo contoh 21:9 — SEMUA gerakan di-reframe ke 9:16
// (FOV 38-55, vertical framing, half-FOV horizontal ~11-16°).
//
// Fungsi di sini MURNI + frame-driven: (u: number 0..1) -> CamKey, easing
// dari tabel t80 (sineInOut follow, expoInOut whip, expoOut snap) —
// didefinisikan lokal supaya file ini self-contained di folder mana pun
// (src/assets/camera/ maupun folder video — keduanya punya ./camera3d).
// Dipakai Video 120 (BoyHarnessedWindEasy): 10 template ID, satu per shot.
// Full 137 = pekerjaan library terpisah (belum di-vendor — jujur, lihat
// PROGRESS.md). ID yang dipakai di video ini + yang belum: PROGRESS.md.
import {
  orbit3d, craneUp, craneDown, trackingSide, lowAngle, highAngle, ots,
  pushIn3d,
} from "./camera3d";
import type { CamMove, CamTarget, CamVec } from "./camera3d";

// ---- easing t80 (lokal — assets/camera3d.ts tidak mengekspornya) ----
export const sineInOut = (u: number) => {
  const x = Math.max(0, Math.min(1, u));
  return 0.5 - 0.5 * Math.cos(Math.PI * x);
};
export const cubicInOut = (u: number) => {
  const x = Math.max(0, Math.min(1, u));
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
export const expoInOut = (u: number) => {
  const x = Math.max(0, Math.min(1, u));
  if (x === 0) return 0;
  if (x === 1) return 1;
  return x < 0.5 ? Math.pow(2, 20 * x - 10) / 2 : (2 - Math.pow(2, -20 * x + 10)) / 2;
};
export const expoOut = (u: number) => {
  const x = Math.max(0, Math.min(1, u));
  return x === 1 ? 1 : 1 - Math.pow(2, -10 * x);
};
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

// ---- ANG12-WormsEye: lensa 0,3-0,7 m menatap ke atas, subjek menjulang ----
// Template: worms-eye, subjek besar/mustahil. Dipakai S1 HOOK (Video 120).
// Adaptasi 9:16: lookY 1,35 (kepala + menara di belakang), creep 10%.
export const wormsEye137 = (
  target: CamTarget, dist: number,
  opts: { azDeg?: number; lookY?: number; fov?: number; creep?: number } = {},
): CamMove => lowAngle(target, dist, 0.55, {
  azDeg: opts.azDeg ?? -25, lookY: opts.lookY ?? 1.35,
  fov: opts.fov ?? 38, creep: opts.creep ?? 0.10,
});

// ---- ANG02-Wide: 28 mm WS, tripod, hold ≥2 dtk, creep pelan ----
// Template: locked wide shot. Dipakai S2a establishing desa Wimbe.
// Adaptasi 9:16: highAngle (lensa tinggi) + creep 4% — dunia + skala terbaca.
export const wide137 = (
  target: CamTarget, dist: number, height: number,
  opts: { azDeg?: number; lookY?: number; fov?: number; creep?: number } = {},
): CamMove => highAngle(target, dist, height, {
  azDeg: opts.azDeg ?? 0, lookY: opts.lookY ?? 0.3,
  fov: opts.fov ?? 48, creep: opts.creep ?? 0.04,
});

// ---- CAM03-PushIn: 50 mm dolly MS -> MCU, stop 2 dtk ----
// Template: rig DOLLY, size MS -> MCU. Dipakai S2b + S7b (Video 120).
// Easing: sineInOut (follow) — mulai+berhenti lembut, tanpa linear.
export const pushIn137 = (
  target: CamTarget, dist0: number, dist1: number, dur: number,
  opts: { azDeg?: number; elevDeg?: number; lookY?: number; fov?: number } = {},
): CamMove => pushIn3d(target, dist0, dist1, dur, opts);

// ---- CAM06-Orbit: 35 mm orbit 120°, TECHNOCRANE ORBIT, stop 2,8 dtk ----
// Template: rig.orbit(..., 20, 140, 0, 7, 0.6) — busur 120°.
// Adaptasi 9:16: busur DIPERKECIL jadi 14° (duo 2 orang di frame vertikal
// sempit — orbit 120° akan membuang satu wajah keluar frame); radius 2,9 m,
// fov 55 supaya duo muat. Dipakai S3 debat. Easing: smootherstep (orbit3d).
export const orbit137 = (
  target: CamTarget, radius: number, height: number, arcDeg: number, dur: number,
  opts: { startAzDeg?: number; lookY?: number; fov?: number } = {},
): CamMove => orbit3d(target, radius, height, arcDeg, dur, opts);

// ---- CAM08-CraneDown: 28 mm crane 10 m -> 0,05 m, stop 4 dtk ----
// Template: rig.crane(..., 10, 0.05, 0, 7, 0.62). Dipakai S4 perpustakaan.
// Adaptasi 9:16: h0 3,4 m -> h1 2,0 m (skala desa, bukan studio) — gerakan
// tetap crane-down, destinasi tetap terlihat di bawah.
export const craneDown137 = (
  target: CamTarget, h0: number, h1: number, dur: number,
  opts: { dist?: number; azDeg?: number; lookY?: number; fov?: number } = {},
): CamMove => craneDown(target, h0, h1, dur, opts);

// ---- OBJ13-MacroSlider: truck menyamping melewati objek (100 mm macro) ----
// Template: rig.truck(V(-0.36,1.25,4.2), V(0.36,1.25,4.2), look, 100, ...).
// Dipakai S5a: truck menyamping melewati hub kincir (roda sepeda -> dinamo
// -> rantai), mekanisme terbaca satu-satu. Easing sineInOut.
export const macroSlider137 = (
  from: CamVec, to: CamVec, look: CamVec,
  opts: { fov?: number } = {},
): CamMove => {
  const fov = opts.fov ?? 40;
  return (u: number) => {
    const g = sineInOut(u);
    return {
      pos: [lerp(from[0], to[0], g), lerp(from[1], to[1], g), lerp(from[2], to[2], g)] as CamVec,
      look, fov,
    };
  };
};

// ---- CAM11-TrackingSide: 50 mm tracking alongside, enters/exits moving ----
// Template: rig.track(..., -1, 0.5) — kamera bergerak dengan kecepatan yang
// SAMA dengan subjek. Dipakai S5b junkyard (Raka berjalan 0,3 m/dtk).
// lookAhead 0,1 dtk (onetake chase): tatapan 0,1 dtk di depan subjek.
export const trackingSide137 = (
  target: CamTarget, speed: number, dur: number,
  opts: {
    dir?: "x" | "-x" | "z" | "-z"; sideDist?: number; side?: "left" | "right";
    eyeH?: number; lookY?: number; fov?: number; lookAhead?: number;
  } = {},
): CamMove => trackingSide(target, speed, dur, opts);

// ---- CAM07-CraneUp: 28 mm crane 0 -> 7 m, head tilts down to keep subject ----
// Template: rig.crane(..., 0.1, 7, 0, 7, 1.35) — release: naik di atas subjek
// dan melihat apa yang mereka hadapi. Dipakai S6 SIGNATURE (Video 120):
// crane up mengikuti menara kincir dari tanah ke puncak saat bilah pertama
// berputar. Adaptasi 9:16: rise 1,2 -> 6,0 m (menara 5 m), lookY naik
// 1,2 -> 4,6 (kepala kamera menunduk mengikuti hub) — di story.ts via
// craneUp137 + lookY lerp kustom (craneUp helper memakai lookY tetap).
export const craneUp137 = (
  target: CamTarget, h0: number, h1: number, dur: number,
  opts: { dist?: number; azDeg?: number; lookY?: number; fov?: number } = {},
): CamMove => craneUp(target, h0, h1, dur, opts);

// ---- CAM12-OTSPair: 75 mm OTS, STEADICAM, stop 2 dtk ----
// Template: rig.ots(P("ALEX"), P("SAM"), 75, 1, 3.6, 0.6) + reverse.
// Dipakai S7a malam: OTS Tommy -> Raka di teras rumah bata-lumpur, 4 lampu
// menyala di belakang. Bahu Tommy di tepi frame (foreground manusia).
export const otsPair137 = (
  target: CamTarget, shoulderSide: "left" | "right",
  opts: {
    shoulderPos?: CamVec; behind?: number; perp?: number; eyeH?: number;
    lookY?: number; fov?: number; creep?: number;
  } = {},
): CamMove => ots(target, shoulderSide, opts);

export const MOVES137_USED = [
  "ANG12-WormsEye", "ANG02-Wide", "CAM03-PushIn", "CAM06-Orbit",
  "CAM08-CraneDown", "OBJ13-MacroSlider", "CAM11-TrackingSide",
  "CAM07-CraneUp", "CAM12-OTSPair",
] as const;
