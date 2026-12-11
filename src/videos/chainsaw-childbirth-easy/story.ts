// Video 128 — "THE CHAINSAW WAS INVENTED TO DELIVER BABIES?!" True Toon Tales.
// 1080x1920 30fps TOTAL 2122 frame (70,72 dtk, audio-status.json).
// Segmen: S1 Raka 0,40-2,709 | S2 narr 2,959-8,375 | S3 narr 8,625-16,254,
// Tommy 16,404-20,240, Raka 20,390-24,670 | S4 narr 24,920-32,674,
// Tommy 32,824-34,688, Raka 34,838-37,432 | S5 narr 37,682-50,380 |
// S6 narr 50,630-60,595 (because 5,659; Unluckily 53,890) |
// S7 Tommy 60,845-63,492, Raka 63,642-66,884, CTA 67,034-70,720.
// Dunia: hutan pinus (0,0) | klinik Edinburgh 1785 (-16,0) | toko perkakas (16,0).
// Sajian sopan: tanpa gore/operasi; ibu siluet balik tirai, bayi sehat tersenyum;
// flexible saw hanya di meja/tangan di udara, tak menyentuh tubuh.
import { lowAngle, pushIn3d, orbit3d, toCamFn, anglePlan, expoInOut } from "./camera3d";
import type { Beat } from "./camera3d";

export const FPS = 30;
export const TOTAL = 2122;
export const D0 = 0;
export type V3 = [number, number, number];
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
export const sineInOut = (u: number) => 0.5 - 0.5 * Math.cos(Math.PI * clamp01(u));

// CharDef registry (pola template; id tak dikenal = throw)
export type CharDef = { name: string; body: string; legs: string; shoes: string; skin: string;
  hat: string; hatColor: string; hair?: string; brow: string; browThick: number; scale: number };
export const CHARACTERS: Record<string, CharDef> = {
  raka: { name: "Raka", body: "#22304f", legs: "#2a2a30", shoes: "#1e1e22", skin: "#FFE0BD", hat: "quiff", hatColor: "#241a12", hair: "#241a12", brow: "#241a12", browThick: 0.04, scale: 0.97 },
  tommy: { name: "Tommy", body: "#6f7248", legs: "#4a4238", shoes: "#3B2F2F", skin: "#FFE0BD", hat: "fedora", hatColor: "#6B6046", brow: "#17121a", browThick: 0.04, scale: 1 },
  aitken: { name: "John Aitken", body: "#2e2a33", legs: "#3a3540", shoes: "#1e1e22", skin: "#f2c69c", hat: "hair", hatColor: "#e8e2d4", hair: "#e8e2d4", brow: "#8a8074", browThick: 0.03, scale: 1 },
  jeffray: { name: "James Jeffray", body: "#5a4030", legs: "#40342a", shoes: "#241a12", skin: "#e8b88a", hat: "hair", hatColor: "#ded6c4", hair: "#ded6c4", brow: "#8a8074", browThick: 0.03, scale: 1 },
  heine: { name: "Bernhard Heine", body: "#333a44", legs: "#2a2e36", shoes: "#1e1e22", skin: "#f2c69c", hat: "hair", hatColor: "#3a2a1a", hair: "#3a2a1a", brow: "#3a2a1a", browThick: 0.03, scale: 1 },
  nurse: { name: "Perawat klinik", body: "#7a8a6a", legs: "#5a6a52", shoes: "#4a3426", skin: "#FFE0BD", hat: "bonnet", hatColor: "#e8e0cc", brow: "#241a12", browThick: 0.03, scale: 0.95 },
  lumber: { name: "Penebang modern", body: "#d8c832", legs: "#3a4a5a", shoes: "#2a2018", skin: "#e8b88a", hat: "cap", hatColor: "#e8641e", brow: "#241a12", browThick: 0.03, scale: 1 },
  warga: { name: "Orang latar", body: "#3f6fb5", legs: "#3b3f52", shoes: "#4a3426", skin: "#FFE0BD", hat: "hair", hatColor: "#241a12", brow: "#241a12", browThick: 0.03, scale: 0.95 },
};
export const charDef = (id: string): CharDef => {
  const c = CHARACTERS[id];
  if (!c) throw new Error(`CharDef tidak dikenal: "${id}"`);
  return c;
};

// Layout dunia (meter, tanah y=0)
export const CLINIC_X = -16, SHOP_X = 16;
export const AITKEN_TABLE: V3 = [-17.4, 0, -1.7];
export const JEFFRAY_TABLE: V3 = [-13.6, 0, -1.7];
export const CURTAIN_POS: V3 = [-19.7, 0, -2.3];
export const HEINE_TABLE: V3 = [-15.5, 0, -1.5];
export const LUMBER_POS: V3 = [2.7, 0, -2.4];
export const LOG_POS: V3 = [2.7, 0, -1.55];

// Talk windows (frame, dari segments.json)
export const RAKA_W: [number, number][] = [[12, 81], [612, 740], [1045, 1123], [1909, 2007]];
export const TOMMY_W: [number, number][] = [[492, 607], [985, 1041], [1825, 1905]];
export const BECAUSE_F = 170;      // 5,659 dtk
export const UNLUCKILY_F = 1617;   // 53,890 dtk
export const SUBSCRIBE = 2011;     // 67,034 dtk
export const CTA_W = SUBSCRIBE;
export const talkAt = (f: number): number => {
  const talking = [...RAKA_W, ...TOMMY_W].some(([a, b]) => f >= a && f < b);
  return talking ? 0.35 + 0.65 * Math.abs(Math.sin(Math.PI * 4.2 * (f / FPS))) : 0;
};
export const rakaTalking = (f: number) => RAKA_W.some(([a, b]) => f >= a && f < b);
export const tommyTalking = (f: number) => TOMMY_W.some(([a, b]) => f >= a && f < b);
export const FLASHES: number[] = [];
export const flashAt = (_f: number): number => 0;
export const fadeAt = (f: number): number => f < 2090 ? 0 : smooth((f - 2090) / 32);
export const shakeAt = (f: number): number => {
  const d = f - UNLUCKILY_F;
  return d < 0 || d > 12 ? 0 : (1 - d / 12) * 0.45;
};
export const REST = { a: 2062, b: 2122 };
export const floatEnv = (f: number): number => {
  if (f >= REST.a) return 0;
  if (f >= REST.a - 12) { const u = (f - (REST.a - 12)) / 12; return 1 - u * u * (3 - 2 * u); }
  return 1;
};
export const candleAt = (f: number) => 0.85 + 0.15 * Math.sin(f * 0.35) + 0.05 * Math.sin(f * 1.3);

// Posisi duo per shot (hard jump di cut, tahan sebelum cut)
type Key = { f: number; p: V3 };
const lerpKeys = (keys: Key[]) => (f: number): V3 => {
  if (f <= keys[0].f) return keys[0].p;
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i], b = keys[i + 1];
    if (f <= b.f) {
      const u = b.f === a.f ? 1 : smooth((f - a.f) / (b.f - a.f));
      return [a.p[0] + (b.p[0] - a.p[0]) * u, a.p[1] + (b.p[1] - a.p[1]) * u, a.p[2] + (b.p[2] - a.p[2]) * u];
    }
  }
  return keys[keys.length - 1].p;
};
// Raka: hook hutan (0,-0.6) | klinik kanan meja Aitken | debat | sandwich |
// mekanisme samping meja | bayi klinik | toko | callback hutan | CTA jalan menjauh
const RAKA_KEYS: Key[] = [
  { f: 0, p: [-0.15, 0, -0.6] }, { f: 85, p: [-0.15, 0, -0.6] },
  { f: 86, p: [-15.55, 0, -0.5] }, { f: 743, p: [-15.55, 0, -0.5] },
  { f: 744, p: [-15.55, 0, -0.5] }, { f: 981, p: [-15.55, 0, -0.5] },
  { f: 982, p: [-15.55, 0, -0.5] }, { f: 1514, p: [-15.55, 0, -0.5] },
  { f: 1515, p: [-15.55, 0, -0.5] }, { f: 1612, p: [-15.55, 0, -0.5] },
  { f: 1613, p: [15.68, 0, -0.5] }, { f: 1744, p: [15.68, 0, -0.5] },
  { f: 1745, p: [0.42, 0, -0.7] }, { f: 2008, p: [0.42, 0, -0.7] },
  { f: 2009, p: [0.55, 0, -0.4] }, { f: 2060, p: [0.1, 0, -3.4] }, { f: 2122, p: [0.1, 0, -3.4] },
];
export const rakaAt = (f: number): V3 => lerpKeys(RAKA_KEYS)(f);
const TOMMY_KEYS: Key[] = [
  { f: 0, p: [0.95, 0, -2.9] }, { f: 85, p: [0.95, 0, -2.9] },
  { f: 86, p: [-16.55, 0, -0.5] }, { f: 743, p: [-16.55, 0, -0.5] },
  { f: 744, p: [-16.55, 0, -0.5] }, { f: 981, p: [-16.55, 0, -0.5] },
  { f: 982, p: [-16.55, 0, -0.5] }, { f: 1514, p: [-16.55, 0, -0.5] },
  { f: 1515, p: [-16.55, 0, -0.5] }, { f: 1612, p: [-16.55, 0, -0.5] },
  { f: 1613, p: [16.32, 0, -0.5] }, { f: 1744, p: [16.32, 0, -0.5] },
  { f: 1745, p: [-0.38, 0, -0.7] }, { f: 2008, p: [-0.38, 0, -0.7] },
  { f: 2009, p: [-0.55, 0, -0.4] }, { f: 2060, p: [-0.9, 0, -3.4] }, { f: 2122, p: [-0.9, 0, -3.4] },
];
export const tommyAt = (f: number): V3 => lerpKeys(TOMMY_KEYS)(f);

export const rakaExpr = (f: number): string =>
  f < 86 ? "grin" : f < 489 ? "neutral" : f < 609 ? "neutral" : f < 744 ? "stern"
  : f < 982 ? "neutral" : f < 1127 ? "sly" : f < 1613 ? "neutral"
  : f < 1822 ? "neutral" : f < 2009 ? "sly" : "grin";
export const tommyExpr = (f: number): string =>
  f < 489 ? "neutral" : f < 609 ? "shock" : f < 744 ? "stern" : f < 982 ? "neutral"
  : f < 1127 ? "shock" : f < 1613 ? "neutral" : f < 1822 ? "shock"
  : f < 1909 ? "shock" : f < 2009 ? "grin" : "neutral";

// Orang latar (semua 2.98D): hutan, klinik, toko
export const FOREST_CREW: [number, number][] = [[-3.2, -3.4], [4.6, -4.2], [-4.8, -1.2], [5.4, -0.8]];
export const CLINIC_CREW: [number, number][] = [[-19.9, -0.6], [-12.2, -0.7], [-18.6, 1.6], [-12.6, 1.8]];
export const SHOP_CREW: [number, number][] = [[13.4, -1.2], [18.8, -1.4], [14.2, 1.6], [18.2, 1.8]];

export type ShotDef = { n: number; a: number; b: number; light: "day" | "calm" | "golden";
  onetake: { carry: string; inFrame: string; concept: string } };
export const SHOTS: ShotDef[] = [
  { n: 1, a: 0, b: 85, light: "day", onetake: { carry: "Chainsaw oranye + wajah Raka", inFrame: "Raka 60-70% pegang chainsaw modern, Tommy latar bawa log, pinus FG/MG/BG", concept: "Hook low-angle hero hutan pinus" } },
  { n: 2, a: 86, b: 254, light: "calm", onetake: { carry: "Flexible saw rantai+gagang kayu", inFrame: "ECU flexible saw di meja klinik -> pull-back: Aitken, tirai siluet ibu, bayi, duo", concept: "Twist: tanpa mesin, rantai kecil dua gagang kayu" } },
  { n: 3, a: 255, b: 488, light: "calm", onetake: { carry: "Buku 1785 + flexible saw", inFrame: "Over-shoulder Aitken, buku Principles of Midwifery terbaca, Raka menunjuk", concept: "Bukti 1785" } },
  { n: 4, a: 489, b: 608, light: "calm", onetake: { carry: "Duo + meja klinik", inFrame: "Tommy meragukan, Raka di samping, Aitken+tirai BG", concept: "Debat 1a: sounds made up" } },
  { n: 5, a: 609, b: 743, light: "calm", onetake: { carry: "Duo + flexible saw", inFrame: "Raka demo dua tangan bolak-balik flexible saw di udara", concept: "Debat 1b: bukti dua tangan" } },
  { n: 6, a: 744, b: 981, light: "calm", onetake: { carry: "Meja Jeffray + alatnya sendiri", inFrame: "Tracking meja Aitken -> meja Jeffray terpisah, dua alat independen", concept: "Dokter kedua independen" } },
  { n: 7, a: 982, b: 1126, light: "calm", onetake: { carry: "Sandwich + flexible saw", inFrame: "Tommy pegang sandwich vs flexible saw Raka, perbandingan ukuran", concept: "Sandwich gag" } },
  { n: 8, a: 1127, b: 1340, light: "calm", onetake: { carry: "Rantai melentur di sudut meja", inFrame: "Top-down cutaway rantai bergigi melentur mengelilingi sudut peraga", concept: "Mekanisme fleksibel" } },
  { n: 9, a: 1341, b: 1514, light: "calm", onetake: { carry: "Osteotome engkol berputar", inFrame: "Heine memutar engkol, rantai osteotome bergerak halus, duo menonton", concept: "Engkol Heine 1830-an" } },
  { n: 10, a: 1515, b: 1612, light: "golden", onetake: { carry: "Bayi sehat digendong tersenyum", inFrame: "Luckily: perawat gendong bayi, cahaya hangat, duo, tirai", concept: "Luckily deadpan setup" } },
  { n: 11, a: 1613, b: 1744, light: "day", onetake: { carry: "Deretan chainsaw oranye toko", inFrame: "Unluckily: rak/pegboard chainsaw modern, duo di toko", concept: "Lompatan 140 tahun ke toko" } },
  { n: 12, a: 1745, b: 1821, light: "day", onetake: { carry: "Chainsaw oranye + log terpotong", inFrame: "Penebang motong log serbuk kayu, duo menonton hutan", concept: "Roaring through forests" } },
  { n: 13, a: 1822, b: 2008, light: "day", onetake: { carry: "Duo wajah + chainsaw oranye", inFrame: "Frontal CU duo callback, penebang latar menatap chainsaw-nya", concept: "Baby tool callback" } },
  { n: 14, a: 2009, b: 2122, light: "golden", onetake: { carry: "Hutan + duo kecil menjauh", inFrame: "Wide golden hour duo berjalan menjauh, rest diam, fade", concept: "CTA suara saja" } },
];
export const shotAt = (f: number): number => {
  for (let i = SHOTS.length - 1; i >= 0; i--) if (f >= SHOTS[i].a) return SHOTS[i].n;
  return 1;
};
export const lightAt = (f: number): "day" | "calm" | "golden" => SHOTS[shotAt(f) - 1].light;
export const SHOT_DURATIONS = SHOTS.map((s) => s.b - s.a + 1);
export const CARRY = SHOTS.map((s) => s.onetake.carry);
export const CAMERA_CONCEPT = "Satu kamera terbang dari chainsaw modern di hutan pinus, mundur 140 tahun ke klinik Edinburgh 1785, lalu kembali ke hutan — alat yang sama, dua dunia.";

// Kamera per shot (smooth parah, hold creeping, >=5 angle)
const lerp3 = (a: V3, b: V3, g: number): V3 => [a[0] + (b[0] - a[0]) * g, a[1] + (b[1] - a[1]) * g, a[2] + (b[2] - a[2]) * g];
const lerpKey = (a: { pos: V3; look: V3; fov: number }, b: { pos: V3; look: V3; fov: number }, g: number) =>
  ({ pos: lerp3(a.pos, b.pos, g), look: lerp3(a.look, b.look, g), fov: a.fov + (b.fov - a.fov) * g });

const CAM1 = toCamFn(lowAngle([-0.15, 0, -0.6], 3.05, 0.85, { azDeg: -6, lookY: 1.05, fov: 42, creep: 0.07 }), 0, 85);
const CAM2 = toCamFn((u: number) => {
  const g = sineInOut(u);
  return lerpKey(
    { pos: [-17.28, 1.18, -0.10], look: [-17.28, 0.95, -1.65], fov: 42 },
    { pos: [-16.0, 1.9, 2.6], look: [-16.4, 1.0, -1.4], fov: 48 }, g);
}, 86, 168);
const CAM3 = toCamFn((u: number) => {
  const g = sineInOut(u);
  return lerpKey(
    { pos: [-15.7, 2.0, 1.8], look: [-17.1, 1.05, -1.6], fov: 46 },
    { pos: [-16.1, 1.65, 1.0], look: [-17.3, 1.0, -1.7], fov: 44 }, g);
}, 255, 233);
const CAM4 = toCamFn(orbit3d([-16.05, 0, -0.5], 3.05, 1.65, 26, 4, { startAzDeg: -13, lookY: 1.1, fov: 48 }), 489, 119);
const CAM5 = toCamFn(orbit3d([-16.05, 0, -0.5], 3.0, 1.6, 30, 4.5, { startAzDeg: 13, lookY: 1.05, fov: 48 }), 609, 134);
const CAM6 = toCamFn((u: number) => {
  const g = sineInOut(u);
  return lerpKey(
    { pos: [-17.6, 1.7, 1.7], look: [-17.2, 1.0, -1.5], fov: 48 },
    { pos: [-14.2, 1.7, 1.9], look: [-13.9, 1.0, -1.5], fov: 48 }, g);
}, 744, 237);
const CAM7 = toCamFn(pushIn3d([-16.05, 0, -0.6], 3.7, 3.0, 4.8, { azDeg: 0, elevDeg: 7, lookY: 1.05, fov: 48 }), 982, 144);
const CAM8 = toCamFn((u: number) => {
  const g = sineInOut(u);
  const az = (-16 + 32 * g) * Math.PI / 180;
  return { pos: [-15.5 + Math.sin(az) * 2.1, 2.7 - 0.4 * g, -1.5 + Math.cos(az) * 2.1] as V3,
    look: [-15.5, 0.90, -1.5] as V3, fov: 46 };
}, 1127, 213);
const CAM9 = toCamFn((u: number) => {
  const g = sineInOut(u);
  return lerpKey(
    { pos: [-15.5, 2.6, 1.2], look: [-15.5, 0.95, -1.5], fov: 46 },
    { pos: [-14.8, 1.5, 1.1], look: [-15.3, 1.0, -1.4], fov: 46 }, g);
}, 1341, 173);
const CAM10 = toCamFn(pushIn3d([-15.3, 0, -0.9], 3.9, 3.2, 3.3, { azDeg: 0, elevDeg: 8, lookY: 1.05, fov: 48 }), 1515, 97);
const CAM11 = toCamFn((u: number) => {
  const g = sineInOut(u);
  return lerpKey(
    { pos: [16.0, 2.2, 2.7], look: [16.0, 1.25, -1.6], fov: 50 },
    { pos: [16.0, 1.62, 1.62], look: [16.0, 1.15, -1.2], fov: 48 }, g);
}, 1613, 131);
const CAM12 = toCamFn((u: number) => {
  const g = sineInOut(u);
  return lerpKey(
    { pos: [0.1, 1.9, 2.6], look: [1.8, 0.85, -1.9], fov: 48 },
    { pos: [1.15, 1.5, 1.15], look: [2.5, 0.8, -2.0], fov: 46 }, g);
}, 1745, 76);
const CAM13 = toCamFn(pushIn3d([0.02, 0, -0.7], 3.9, 3.0, 6.2, { azDeg: 0, elevDeg: 6, lookY: 1.08, fov: 48 }), 1822, 186);
const CAM14 = toCamFn((u: number) => {
  const g = sineInOut(Math.min(1, u * 113 / 53)); // crane selesai f2062, rest diam
  return lerpKey(
    { pos: [0, 2.2, 5.2], look: [0, 1.0, -1.6], fov: 46 },
    { pos: [0, 3.7, 6.1], look: [0, 0.9, -2.4], fov: 46 }, g);
}, 2009, 113);

export const CAMS = [
  { a: 0, b: 85, cam: CAM1 }, { a: 86, b: 254, cam: CAM2 }, { a: 255, b: 488, cam: CAM3 },
  { a: 489, b: 608, cam: CAM4 }, { a: 609, b: 743, cam: CAM5 }, { a: 744, b: 981, cam: CAM6 },
  { a: 982, b: 1126, cam: CAM7 }, { a: 1127, b: 1340, cam: CAM8 }, { a: 1341, b: 1514, cam: CAM9 },
  { a: 1515, b: 1612, cam: CAM10 }, { a: 1613, b: 1744, cam: CAM11 }, { a: 1745, b: 1821, cam: CAM12 },
  { a: 1822, b: 2008, cam: CAM13 }, { a: 2009, b: 2122, cam: CAM14 },
];
export const camAt = (f: number): { pos: V3; look: V3; fov: number } => {
  for (const c of CAMS) if (f >= c.a && f <= c.b) return c.cam(f);
  for (let i = CAMS.length - 1; i >= 0; i--) if (f > CAMS[i].b) return CAMS[i].cam(CAMS[i].b);
  return CAMS[0].cam(0);
};
export const ANGLE_PLAN = SHOTS.map((s, i) => {
  const c0 = camAt(s.a), c1 = camAt(Math.min(s.b, TOTAL - 1));
  const angles = ["low", "ecu", "ots", "orbit", "orbit", "tracking", "frontal", "top-down", "crane-down", "push-in", "crane-wide", "tracking", "frontal-cu", "crane-up"];
  return { shot: s.n, angle: angles[i], move: s.onetake.concept, curve: i === 1 ? "expoInOut->sineInOut" : "sineInOut",
    target: c0.look, start: c0.pos, end: c1.pos, fov: c0.fov, inFrame: s.onetake.inFrame, carry: s.onetake.carry, concept: s.onetake.concept };
});
export const BEATS: Beat[] = SHOTS.map((s, i) => ({ id: s.n, kind: (["hook", "aksi", "establishing", "emosi", "aksi", "establishing", "emosi", "aksi", "aksi", "emosi", "klimaks", "aksi", "emosi", "penutup"] as const)[i] }));
export const ANGLE_PLAN_AUTO = anglePlan(BEATS);
export { expoInOut };
