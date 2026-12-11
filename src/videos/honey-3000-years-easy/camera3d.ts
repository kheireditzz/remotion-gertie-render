// Perpustakaan aset bersama — KAMERA: gaya camera 3D (helper reusable).
// Dibangun 4 Des 2026 (perintah Kondo "BIKIN GAYA CAMERA 3D", skill utama
// bagian "GAYA CAMERA 3D" + "GAYA KAMERA PRO").
// Aturan yang diwujudkan di sini:
// - Rumus 3 lapisan (foreground 1-3 m + midground + background) — helper TIDAK
//   bisa menciptakan foreground sendiri; builder WAJIB menaruh prop foreground
//   di antara lensa dan subjek (lihat catatan tiap fungsi).
// - Parallax: gerakan menyamping / orbit / crane membuat foreground bergeser
//   lebih cepat dari background — zoom saja TIDAK menghasilkan parallax.
// - Rotasi sudut: jangan dua shot berurutan dari sudut sama, minimal 5 sudut
//   berbeda per video — lihat anglePlan().
// - Semua gerakan pakai smootherstep (bukan linear), FOV default 38, hold
//   selalu creeping push-in (tidak ada hold statis).
// - Penahan diri Ricks Clips tetap berlaku: gerakan berat (orbit / crane /
//   Dutch) hanya untuk beat yang butuh; kalau ragu, push-in pelan + hard cut.
// - three.js 0.187.0 — hanya Vector3 + Math dasar, tanpa API baru.
//
// CARA PAKAI di CAMS story.ts (tiap fungsi mengembalikan CamMove = (u) => key,
// u = 0..1 sepanjang gerakan; adaptor toCamFn mengubahnya jadi (f) => key):
//   import { orbit3d, craneUp, pushIn3d, toCamFn } from "../../assets";
//   const S3orbit = toCamFn(orbit3d([0, 1, 8.2], 4.5, 1.6, 60, 4.5), 281, 135);
//   const CAMS = { 3: [{ f: 281, s: S3orbit }] };
// CamKey = { pos, look, fov, roll? } — sama bentuknya dengan Cam di story.ts,
// jadi bisa langsung dipakai sebagai Shot (pos + look wajib, fov/roll opsional).
import { Vector3, CatmullRomCurve3 } from "three";

/** posisi 3D sebagai tuple [x, y, z] — sama bentuknya dengan V3 di story.ts */
export type CamVec = [number, number, number];
/** satu kunci kamera — bentuk yang dipakai CAMS di story.ts */
export interface CamKey {
  pos: CamVec;
  look: CamVec;
  fov: number;
  roll?: number;
}
/** satu gerakan kamera: u = progres 0..1 sepanjang gerakan -> kunci kamera */
export type CamMove = (u: number) => CamKey;
/** target bisa titik tetap (tuple / Vector3) atau fungsi waktu (detik sejak
 *  gerakan mulai) -> posisi. Fungsi dipakai kalau subjek bergerak. */
export type CamTarget = CamVec | Vector3 | ((t: number) => CamVec | Vector3);

/** FOV standar skill (35 mm) — semua helper default ke sini */
export const DEFAULT_FOV = 38;
export const DEFAULT_ROLL = 0;

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
/** smootherstep — easing glide lembut (Drive). SATU-SATUNYA easing gerakan
 *  kamera untuk glide (SKILL §6 onetake: smootherstep tetap untuk glide
 *  lembut). Sama dengan glide() di story.ts. */
export const smootherstep = (u: number) => {
  const x = clamp01(u);
  return x * x * x * (x * (6 * x - 15) + 10);
};
// ---- ONETAKE (Kondo 8 Des ~02:12 WIB): kurva pakai tabel t80, bukan satu
// smootherstep untuk semua. Tiap gerakan tulis curve: di ANGLE_PLAN.
/** sineInOut — follow/chase: kamera mengikuti subjek, mulai+berhenti halus. */
export const sineInOut = (u: number) => {
  const x = clamp01(u);
  return 0.5 - 0.5 * Math.cos(Math.PI * x);
};
/** cubicInOut — kaki kamera yang mulai+berhenti diam. */
export const cubicInOut = (u: number) => {
  const x = clamp01(u);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
/** expoInOut — whip: cepat di tengah, diam di ujung. */
export const expoInOut = (u: number) => {
  const x = clamp01(u);
  if (x === 0) return 0;
  if (x === 1) return 1;
  return x < 0.5 ? Math.pow(2, 20 * x - 10) / 2 : (2 - Math.pow(2, -20 * x + 10)) / 2;
};
/** expoOut — snap/impact (t80 0,23): hampir seluruh gerakan di awal. */
export const expoOut = (u: number) => {
  const x = clamp01(u);
  return x === 1 ? 1 : 1 - Math.pow(2, -10 * x);
};
export const deg2rad = (d: number) => (d * Math.PI) / 180;

const toVec3 = (p: CamVec | Vector3): Vector3 =>
  p instanceof Vector3 ? p.clone() : new Vector3(p[0], p[1], p[2]);
const toTuple = (v: Vector3): CamVec => [v.x, v.y, v.z];
/** selesaikan target pada detik t (sejak gerakan mulai) */
const targetAt = (target: CamTarget, t: number): Vector3 => {
  const p = typeof target === "function" ? target(t) : target;
  return toVec3(p);
};
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/**
 * Adaptor CAMS: ubah CamMove (u 0..1) jadi fungsi frame absolut story.ts.
 *   toCamFn(move, f0, durFrames) -> (f: number) => CamKey
 * f0 = frame awal shot/gerakan, durFrames = panjang gerakan dalam frame.
 */
export const toCamFn = (move: CamMove, f0: number, durFrames: number) => {
  const dur = Math.max(1, durFrames);
  return (f: number): CamKey => move(clamp01((f - f0) / dur));
};

// ---------------- gerakan ----------------

/** Orbit mengelilingi subjek (CAM06/CAM24/CAM25 skill): dipakai saat momen
 *  berbalik / hero / energi naik. Foreground HARUS ada di radius orbit
 *  (prop 1-3 m dari lensa) supaya parallax kelihatan.
 *  @param target subjek yang dikelilingi
 *  @param radius jarak horizontal lensa-subjek (m)
 *  @param height tinggi lensa (m, absolut)
 *  @param arcDeg busur orbit (derajat, + = searah jarum jam dilihat dari atas;
 *    60-120 untuk Shorts, 120/7 dtk = patokan repo)
 *  @param dur durasi (detik — hanya dipakai trackingSide/target bergerak;
 *    orbit sendiri dinormalisasi 0..1, jadi dur di sini dokumentasi ritme)
 *  @param opts.startAzDeg azimuth awal (0 = kamera di +z dari subjek),
 *    lookY tinggi titik tatap di atas target (default 1,0 m), fov, roll */
export const orbit3d = (
  target: CamTarget,
  radius: number,
  height: number,
  arcDeg: number,
  dur: number,
  opts: { startAzDeg?: number; lookY?: number; fov?: number; roll?: number } = {},
): CamMove => {
  const startAz = deg2rad(opts.startAzDeg ?? 0);
  const lookY = opts.lookY ?? 1.0;
  const fov = opts.fov ?? DEFAULT_FOV;
  void dur; // orbit dinormalisasi 0..1; dur dicatat builder di toCamFn (frame)
  return (u: number): CamKey => {
    const az = startAz + deg2rad(arcDeg) * smootherstep(u);
    const c = targetAt(target, u * dur);
    return {
      pos: [c.x + radius * Math.sin(az), height, c.z + radius * Math.cos(az)],
      look: [c.x, c.y + lookY, c.z],
      fov,
      roll: opts.roll ?? DEFAULT_ROLL,
    };
  };
};

/** Crane naik (CAM07/CAM31/CAM43): dipakai saat release / akhir cerita /
 *  reveal. Kamera naik vertikal pada jarak + azimuth tetap.
 *  @param h0 tinggi awal (m), h1 tinggi akhir (m, h1 > h0) */
export const craneUp = (
  target: CamTarget,
  h0: number,
  h1: number,
  dur: number,
  opts: { dist?: number; azDeg?: number; lookY?: number; fov?: number } = {},
): CamMove => {
  const dist = opts.dist ?? 8;
  const az = deg2rad(opts.azDeg ?? 0);
  const lookY = opts.lookY ?? 1.0;
  const fov = opts.fov ?? DEFAULT_FOV;
  return (u: number): CamKey => {
    const c = targetAt(target, u * dur);
    return {
      pos: [c.x + dist * Math.sin(az), lerp(h0, h1, smootherstep(u)), c.z + dist * Math.cos(az)],
      look: [c.x, c.y + lookY, c.z],
      fov,
    };
  };
};

/** Crane turun (CAM08/CAM42): dipakai saat kedatangan / menyelam ke adegan.
 *  @param h0 tinggi awal (m, h0 > h1), h1 tinggi akhir (m, ~eye level) */
export const craneDown = (
  target: CamTarget,
  h0: number,
  h1: number,
  dur: number,
  opts: { dist?: number; azDeg?: number; lookY?: number; fov?: number } = {},
): CamMove => craneUp(target, h0, h1, dur, opts);

/** Tracking menyamping (CAM11/CAM45): kamera di samping subjek, bergerak
 *  dengan KECEPATAN YANG SAMA dengan subjek (kecepatan kamera = kecepatan
 *  subjek — kalau tidak sama, subjek meluncur / tertinggal di frame).
 *  @param target posisi AWAL subjek (tuple/Vector3) — kamera + tatapan ikut
 *    maju sepanjang `dir` dengan `speed`; ATAU fungsi (t) -> posisi subjek
 *    (dipakai kalau jalurnya bukan garis lurus — kamera mengikuti persis)
 *  @param speed kecepatan subjek (m/detik; jalan 1,0-1,5; lari ~2,4)
 *  @param dur durasi (detik)
 *  @param opts.dir arah gerak subjek ("x" | "-x" | "z" | "-z", default "x"),
 *    sideDist jarak lensa ke jalur subjek (m, default 4),
 *    side "left" | "right" — sisi mana kamera berdiri (default "right" =
 *    +z bila dir "+x"), eyeH tinggi lensa (m, default 1,6), lookY, fov */
export const trackingSide = (
  target: CamTarget,
  speed: number,
  dur: number,
  opts: {
    dir?: "x" | "-x" | "z" | "-z";
    sideDist?: number;
    side?: "left" | "right";
    eyeH?: number;
    lookY?: number;
    fov?: number;
    /** ONETAKE chase: tatap ~0,1 dtk (≈3 frame) DI DEPAN subjek (sineInOut).
     *  Posisi kamera ikut subjek saat ini; tatapan mendahului — kamera
     *  "mengejar", bukan menempel. Default 0 (tatap pas di subjek). */
    lookAhead?: number;
  } = {},
): CamMove => {
  const dir = opts.dir ?? "x";
  const sideDist = opts.sideDist ?? 4;
  const eyeH = opts.eyeH ?? 1.6;
  const lookY = opts.lookY ?? 1.0;
  const fov = opts.fov ?? DEFAULT_FOV;
  const lookAhead = opts.lookAhead ?? 0;
  // vektor gerak + vektor samping (tegak lurus, di bidang tanah)
  const move: CamVec =
    dir === "x" ? [1, 0, 0] : dir === "-x" ? [-1, 0, 0] : dir === "z" ? [0, 0, 1] : [0, 0, -1];
  const sideSign = (opts.side ?? "right") === "right" ? 1 : -1;
  const side: CamVec =
    dir === "x" || dir === "-x" ? [0, 0, sideSign] : [sideSign, 0, 0];
  const isFn = typeof target === "function";
  const start = isFn ? null : toVec3(target as CamVec | Vector3);
  return (u: number): CamKey => {
    const t = u * dur;
    const c = isFn
      ? targetAt(target, t)
      : new Vector3(
          start!.x + move[0] * speed * t,
          start!.y,
          start!.z + move[2] * speed * t,
        );
    const cl = isFn
      ? targetAt(target, t + lookAhead)
      : new Vector3(
          start!.x + move[0] * speed * (t + lookAhead),
          start!.y,
          start!.z + move[2] * speed * (t + lookAhead),
        );
    return {
      pos: [c.x + side[0] * sideDist, c.y + eyeH, c.z + side[2] * sideDist],
      look: [cl.x, cl.y + lookY, cl.z],
      fov,
    };
  };
};

/** Low angle (CAM29): lensa rendah menatap ke atas — subjek terlihat BESAR /
 *  mustahil. Pola dasar untuk HOOK. Hold selalu creeping push-in (dist
 *  menyusut `creep`, default 6% sepanjang shot).
 *  @param dist jarak lensa-subjek (m), @param height tinggi lensa (m, ~0,7) */
export const lowAngle = (
  target: CamTarget,
  dist: number,
  height: number,
  opts: { azDeg?: number; lookY?: number; fov?: number; creep?: number } = {},
): CamMove => {
  const az = deg2rad(opts.azDeg ?? 0);
  const lookY = opts.lookY ?? 1.2;
  const fov = opts.fov ?? DEFAULT_FOV;
  const creep = opts.creep ?? 0.06;
  return (u: number): CamKey => {
    const c = targetAt(target, 0);
    const d = dist * (1 - creep * smootherstep(u));
    return {
      pos: [c.x + d * Math.sin(az), height, c.z + d * Math.cos(az)],
      look: [c.x, c.y + lookY, c.z],
      fov,
    };
  };
};

/** High angle (CAM30): lensa tinggi menatap ke bawah (~40°) — establishing /
 *  melihat celah / posisi benda di lantai. Hold creeping seperti lowAngle.
 *  @param dist jarak lensa-subjek (m), @param height tinggi lensa (m, ~3-3,5) */
export const highAngle = (
  target: CamTarget,
  dist: number,
  height: number,
  opts: { azDeg?: number; lookY?: number; fov?: number; creep?: number } = {},
): CamMove => {
  const az = deg2rad(opts.azDeg ?? 0);
  const lookY = opts.lookY ?? 0.7;
  const fov = opts.fov ?? DEFAULT_FOV;
  const creep = opts.creep ?? 0.05;
  return (u: number): CamKey => {
    const c = targetAt(target, 0);
    const d = dist * (1 - creep * smootherstep(u));
    return {
      pos: [c.x + d * Math.sin(az), height, c.z + d * Math.cos(az)],
      look: [c.x, c.y + lookY, c.z],
      fov,
    };
  };
};

/** Over-the-shoulder (CAM12/CAM35): lensa di belakang bahu satu tokoh,
 *  menatap tokoh lawan — emosi / dialog. Bahu tokoh depan HARUS masuk tepi
 *  frame (foreground manusia) supaya shot terbaca OTS, bukan medium biasa.
 *  @param target tokoh yang ditatap (subjek)
 *  @param shoulderSide "left" | "right" — bahu mana yang di depan lensa
 *  @param opts.shoulderPos posisi tokoh bahu (default: 3,5 m di belakang
 *    subjek sepanjang -z, digeser 0,55 m ke sisi bahu); behind jarak lensa
 *    di belakang bahu (m, default 1,2); eyeH tinggi lensa (m, default 1,7);
 *    lookY, fov, creep (push-in pelan, default 0,04) */
export const ots = (
  target: CamTarget,
  shoulderSide: "left" | "right",
  opts: {
    shoulderPos?: CamVec | Vector3;
    behind?: number;
    perp?: number;
    eyeH?: number;
    lookY?: number;
    fov?: number;
    creep?: number;
  } = {},
): CamMove => {
  const lookY = opts.lookY ?? 1.2;
  const fov = opts.fov ?? DEFAULT_FOV;
  const behind = opts.behind ?? 1.2;
  const perpDist = opts.perp ?? 0.45;
  const eyeH = opts.eyeH ?? 1.7;
  const creep = opts.creep ?? 0.04;
  const sideSign = shoulderSide === "right" ? 1 : -1;
  return (u: number): CamKey => {
    const c = targetAt(target, 0);
    const shoulder = opts.shoulderPos
      ? toVec3(opts.shoulderPos)
      : new Vector3(c.x + sideSign * 0.55, c.y, c.z - 3.5);
    // sumbu bahu -> subjek (horizontal), lensa di belakang bahu sepanjang sumbu itu
    const axis = new Vector3(c.x - shoulder.x, 0, c.z - shoulder.z).normalize();
    // FIX (7 Des): perp bisa diatur (dulu hardcode 0,45) — OTS butuh bahu di
    // tepi frame, bukan di tengah (v3 kapten memenuhi 50% frame).
    const perp = new Vector3(-axis.z, 0, axis.x).multiplyScalar(sideSign * perpDist);
    const d = behind * (1 - creep * smootherstep(u));
    const pos = shoulder.clone().addScaledVector(axis, -d).add(perp);
    pos.y = c.y + eyeH;
    return { pos: toTuple(pos), look: [c.x, c.y + lookY, c.z], fov };
  };
};

/** Push-in 3D / dolly-in (CAM03/CAM38): lensa mendekat sepanjang sumbu pandang
 *  dari dist0 ke dist1 — ketegangan naik / punch-in. BUKAN zoom: lensa
 *  benar-benar bergerak di ruang 3D, jadi parallax tetap ada bila foreground
 *  tersedia. Hold penutup standar = pushIn3d pelan ke wajah.
 *  @param opts.azDeg azimuth (0 = dari +z), elevDeg elevasi (derajat, 0 =
 *    setinggi mata, + = dari atas), lookY, fov */
export const pushIn3d = (
  target: CamTarget,
  dist0: number,
  dist1: number,
  dur: number,
  opts: { azDeg?: number; elevDeg?: number; lookY?: number; fov?: number } = {},
): CamMove => {
  const az = deg2rad(opts.azDeg ?? 0);
  const el = deg2rad(opts.elevDeg ?? 0);
  const lookY = opts.lookY ?? 1.1;
  const fov = opts.fov ?? DEFAULT_FOV;
  return (u: number): CamKey => {
    const c = targetAt(target, u * dur);
    const d = lerp(dist0, dist1, smootherstep(u));
    return {
      pos: [
        c.x + d * Math.cos(el) * Math.sin(az),
        c.y + lookY + d * Math.sin(el),
        c.z + d * Math.cos(el) * Math.cos(az),
      ],
      look: [c.x, c.y + lookY, c.z],
      fov,
    };
  };
};

// ---------------- CARA BARU — RISET GITHUB + YOUTUBE RONDE 1 & 2 (video test madu, 11 Des 2026) ----------------
// genmotion three-camera (round 2, rank 2): push/pull di ruang LOG (linear
// distance races then crawls); glide spline CatmullRom (segmented interpolate
// BERHENTI di tiap interior key — jangan pakai untuk path); pre-roll 10-14f
// sebelum hit frame; satu gerakan per shot; drift rest = 0 di frame pertama
// dan terakhir untuk matched cuts. maath damp3 (round 1): critically-damped
// spring — di sini bentuk tertutupnya sebagai fungsi murni frame (deterministik,
// tanpa state antar frame, aman render paralel/out-of-order Remotion).
/** Interpolasi jarak di ruang log: d(u) = exp(lerp(ln d0, ln d1, u)). */
export const logLerp = (d0: number, d1: number, u: number): number =>
  Math.exp(lerp(Math.log(d0), Math.log(d1), clamp01(u)));

/** Push-in / pull-back dengan jarak di ruang LOG (genmotion logLerp) — gerak
 *  terasa konstan di layar, bukan ngebut di awal lalu merangkak. */
export const logPushIn3d = (
  target: CamTarget,
  dist0: number,
  dist1: number,
  dur: number,
  opts: { azDeg?: number; elevDeg?: number; lookY?: number; fov?: number; ease?: (u: number) => number } = {},
): CamMove => {
  const az = deg2rad(opts.azDeg ?? 0);
  const el = deg2rad(opts.elevDeg ?? 0);
  const lookY = opts.lookY ?? 1.1;
  const fov = opts.fov ?? DEFAULT_FOV;
  const ease = opts.ease ?? smootherstep;
  return (u: number): CamKey => {
    const c = targetAt(target, u * dur);
    const d = logLerp(dist0, dist1, ease(u));
    return {
      pos: [
        c.x + d * Math.cos(el) * Math.sin(az),
        c.y + lookY + d * Math.sin(el),
        c.z + d * Math.cos(el) * Math.cos(az),
      ],
      look: [c.x, c.y + lookY, c.z],
      fov,
    };
  };
};

/** Respons langkah pegas critically-damped (maath damp3, bentuk tertutup):
 *  0 di u=0, mendekati 1 tanpa overshoot. Dipakai sebagai easing untuk
 *  target yang diikuti kamera (tracking) — tanpa start/stop mendadak. */
export const damp3Step = (u: number, lambda = 4.5): number => {
  const x = clamp01(u) * lambda;
  return 1 - Math.exp(-x) * (1 + x);
};

/** Glide spline CatmullRom "centripetal" + getPointAt (arc-length = kecepatan
 *  merata) + look 2% di depan (genmotion fly-through). Satu gerakan kontinu
 *  tanpa berhenti di key interior — untuk one-take flight antar titik. */
export const glideSpline = (
  pts: CamVec[],
  lookPts: CamVec[],
  dur: number,
  opts: { fov0?: number; fov1?: number; ease?: (u: number) => number } = {},
): CamMove => {
  const curve = new CatmullRomCurve3(pts.map((p) => new Vector3(...p)), false, "centripetal");
  const lookCurve = new CatmullRomCurve3(lookPts.map((p) => new Vector3(...p)), false, "centripetal");
  const fov0 = opts.fov0 ?? DEFAULT_FOV;
  const fov1 = opts.fov1 ?? fov0;
  const ease = opts.ease ?? smootherstep;
  return (u: number): CamKey => {
    const e = ease(u);
    const p = curve.getPointAt(clamp01(e));
    const ahead = lookCurve.getPointAt(clamp01(Math.min(1, e + 0.02)));
    return { pos: [p.x, p.y, p.z], look: [ahead.x, ahead.y, ahead.z], fov: fov0 + (fov1 - fov0) * e };
  };
};

/** Pre-roll (genmotion): gerakan mulai ease-in `preFrames` SEBELUM hit frame,
 *  supaya di hit frame gerakan sudah ~40-60% kecepatan puncak. Mengembalikan
 *  progress 0..1 untuk frame f (hitF = frame momen penting, durF = panjang
 *  gerakan dalam frame). */
export const preRollU = (f: number, hitF: number, preF: number, durF: number): number => {
  const start = hitF - preF;
  return clamp01((f - start) / durF);
};

// ---------------- rencana sudut per video ----------------

export type BeatKind = "hook" | "establishing" | "aksi" | "emosi" | "klimaks" | "penutup";
export type Angle3d =
  | "low"
  | "high"
  | "top-down"
  | "worms-eye"
  | "ots"
  | "three-quarter"
  | "side-tracking"
  | "orbit"
  | "crane"
  | "dutch"
  | "wide"
  | "push-in";
export interface Beat {
  id: number | string;
  kind: BeatKind;
}
export interface AngleChoice {
  id: number | string;
  kind: BeatKind;
  angle: Angle3d;
  /** helper camera3d yang dipakai untuk sudut ini */
  move: string;
  note: string;
}

/** kandidat sudut per jenis beat — pola dasar skill (hook low, establishing
 *  high/wide, aksi side tracking, emosi OTS/3-4, klimaks top-down/crane,
 *  penutup push-in). */
const BEAT_ANGLES: Record<BeatKind, Angle3d[]> = {
  hook: ["low", "worms-eye", "orbit"],
  establishing: ["high", "wide", "crane"],
  aksi: ["side-tracking", "orbit", "low"],
  emosi: ["ots", "three-quarter", "push-in"],
  klimaks: ["top-down", "crane", "orbit"],
  penutup: ["push-in", "crane", "three-quarter"],
};
/** sudut cadangan bila satu jenis beat berulang — supaya rotasi tetap jalan */
const FALLBACK_ANGLES: Angle3d[] = ["three-quarter", "high", "wide", "worms-eye", "dutch"];
const ANGLE_MOVE: Record<Angle3d, string> = {
  low: "lowAngle",
  high: "highAngle",
  "top-down": "craneUp + highAngle (lensa 10-14 m, lurus ke bawah)",
  "worms-eye": "lowAngle (height 0,12-0,3 m)",
  ots: "ots",
  "three-quarter": "pushIn3d (az 40°)",
  "side-tracking": "trackingSide",
  orbit: "orbit3d",
  crane: "craneUp / craneDown",
  dutch: "pushIn3d + roll 14-16° (jarang, hanya saat tidak nyaman)",
  wide: "pushIn3d (dist jauh, fov 46)",
  "push-in": "pushIn3d",
};
const ANGLE_NOTE: Record<Angle3d, string> = {
  low: "subjek terlihat besar / mustahil",
  high: "melihat ruang + posisi dari atas",
  "top-down": "pola / kejatuhan / peta terlihat sekaligus",
  "worms-eye": "subjek menjulang, rasa takut / kagum",
  ots: "emosi + dialog, bahu tokoh depan di tepi frame",
  "three-quarter": "wajah + ruang, sudut paling netral",
  "side-tracking": "gerakan terbaca penuh, kecepatan = kecepatan subjek",
  orbit: "momen berbalik / hero, energi naik",
  crane: "release / reveal / kedatangan",
  dutch: "tidak nyaman / dunia miring — hemat, satu kali per video",
  wide: "establishing, dunia + skala",
  "push-in": "ketegangan naik / tatap mata penonton",
};

/**
 * Susun rotasi sudut untuk satu video dari daftar beat.
 * Jaminan: (1) tidak ada dua shot berurutan dari sudut yang sama;
 * (2) bila beat >= 5, minimal 5 sudut berbeda dipakai (selama jenis beat
 * cukup beragam — beat sejenis yang berulang dirotasi lewat FALLBACK_ANGLES).
 * Pola dasar: hook low -> establishing high/wide -> aksi side tracking ->
 * emosi OTS/close-up 3-4 -> klimaks top-down/crane -> penutup push-in.
 */
export const anglePlan = (beats: Beat[]): AngleChoice[] => {
  const used = new Set<Angle3d>();
  let prev: Angle3d | null = null;
  return beats.map((b) => {
    const pool = [...BEAT_ANGLES[b.kind], ...FALLBACK_ANGLES];
    // pilih kandidat pertama yang: bukan sudut sebelumnya DAN (kalau bisa)
    // belum pernah dipakai — supaya variasi maksimal
    const angle =
      pool.find((a) => a !== prev && !used.has(a)) ??
      pool.find((a) => a !== prev) ??
      pool[0];
    used.add(angle);
    prev = angle;
    return { id: b.id, kind: b.kind, angle, move: ANGLE_MOVE[angle], note: ANGLE_NOTE[angle] };
  });
};
