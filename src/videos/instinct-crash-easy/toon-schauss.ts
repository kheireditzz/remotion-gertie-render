// BENJAMIN SCHAUSS — ilmuwan/diplomat, tokoh pendukung Video 108
// "WHY SAILORS CARRIED STORM OIL" (True Toon Tales).
// Dibuat 9 Des 2026 (agen build Video 108). Vendored dari toon-hartono.ts
// (Drain Part 1) — sistem yang SAMA: 2.98D v2 (apply298 + bayangan umber
// hangat), rim inner-only, satu outline gelap bersih (D1–D6).
// Yang BARU di file ini: rambut putih PANJANG tergerai sebahu
// ("hair-long", foto 04 — dahi lebar botak di depan, BUKAN kuncir),
// mantel cokelat panjang ("coat": rok mantel ke lutut), rompi krem +
// cravat putih (cabang "scarf" putih), kancing bundar besar.
// Schauss TIDAK bicara — hanya mengamati (S2) + menuang sendok (S4).
// Our own flat 2D cartoon cast (riflemen, officer, townsfolk, kid, parent) + 2D effects, drawn on a canvas.
// Construction v2 (characters.md, our own cast): superellipse heads (pointed crown 1.75 / full jaw 2.3, chin taper,
// seeded side bulge + tilt), bean torsos, single-stroke limbs with ink-dot hands, a thick-thin plum outline weighted
// away from the light, soft painted crescents, deadpan lidded eyes, no blush, no catchlights.
// Design space 600 x 1000 units (soles at y = 975); the canvas transform scales it.
// D5 (Fase 1 Christmas, forensik edge-forensics-3.md): INK digelapkan
// #241726 -> #17121a — plum lama luminansinya hampir sama dengan background
// gelap (dinding cokelat, lantai merah gelap) sehingga ring lenyap di sisi
// gelap. Jangan tambah garis terang di luar ring (menghidupkan lagi halo).
export const INK = "#17121a";
export const SKIN = "#ffe2c2";
const WHITE = "#ffffff";
const MOUTH = "#5a1e28";
const TONGUE = "#e86e78";
type C3 = [number, number, number];
const SH_SKIN: C3 = [0.96, 0.86, 0.84]; // measured shadow/lit ratio on skin heads
const SH_CLOTH: C3 = [0.64, 0.66, 0.74]; // torsos: lit side -> far side ~0.65
const SH_WARM: C3 = [0.74, 0.66, 0.50]; // v3: bayangan HANGAT cokelat-olive
// untuk jaket olive Tommy — shadow biru SH_CLOTH (B>R) + core shadow indigo
// apply298 = olive jadi abu-mauve (hue 271° di still v2). Dipakai HANYA bila
// outfit bersyal (jaket lapangan Tommy).
const jacketShadow = (o: Outfit) => mul(o.jacket, o.scarf || o.batik ? SH_WARM : SH_CLOTH);
const SH_FELT: C3 = [0.62, 0.62, 0.7];

export type Build = "adult" | "stout" | "kid";
export type Outfit = {
  jacket: string; pants: string; boots: string; hat?: string | null; belt?: string | null; buttons?: string; rifle?: boolean;
  sash?: string; sword?: boolean; moustache?: string; skin?: string; head?: number; cap?: string; hair?: string; dress?: string;
  build?: Build; glasses?: boolean;
  /** TOMMY UTAMA (jaket lapangan): kemeja + syal; shine = kilap boots kulit */
  shirt?: string; scarf?: string; shine?: boolean;
  /** PAK HARTONO: batik = warna motif krem kemeja batik (dasar = jacket);
   *  sandals = kaki telanjang di atas sol sandal (bukan sepatu/boots);
   *  moustacheThin = kumis tipis (bukan kumis tebal standar sistem). */
  batik?: string; sandals?: boolean; moustacheThin?: boolean;
  /** mantel panjang: rok mantel dari pinggang ke lutut (Schauss/Kapten) */
  coat?: boolean;
};
export type P2 = [number, number];

const rad = (d: number) => (d * Math.PI) / 180;
const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
export const mul = (c: string, m: C3) => {
  const n = parseInt(c.slice(1), 16);
  const ch = (v: number, k: number) => Math.min(255, Math.round(v * k)).toString(16).padStart(2, "0");
  return `#${ch((n >> 16) & 255, m[0])}${ch((n >> 8) & 255, m[1])}${ch(n & 255, m[2])}`;
};
export const shade = (c: string, k: number) => mul(c, [k, k, k]);
export const mix = (a: string, b: string, t: number) => {
  const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(((A >> s) & 255) * (1 - t) + ((B >> s) & 255) * t).toString(16).padStart(2, "0");
  return `#${ch(16)}${ch(8)}${ch(0)}`;
};
/** hex -> rgba() string (untuk rimLight: warna rim per-bentuk + alpha) */
export const rgba = (c: string, a: number) => {
  const n = parseInt(c.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};
/** deterministic per-character random in [0, 1) */
const rnd = (seed: number, k: number) => { const x = Math.sin(seed * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const rotPts = (pts: P2[], a: number, cx: number, cy: number): P2[] =>
  pts.map(([x, y]) => [cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a), cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)]);
const rotAbout = (q: P2, a: number, c: P2): P2 => rotPts([q], a, c[0], c[1])[0];
const lerp2 = (a: P2, b: P2, t: number): P2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/** smooth curve from a through (near) k to b, as a polyline */
const curve = (a: P2, k: P2, b: P2, n = 10): P2[] => {
  const c: P2 = [2 * k[0] - (a[0] + b[0]) / 2, 2 * k[1] - (a[1] + b[1]) / 2], out: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, s = 1 - t;
    out.push([s * s * a[0] + 2 * s * t * c[0] + t * t * b[0], s * s * a[1] + 2 * s * t * c[1] + t * t * b[1]]);
  }
  return out;
};

export const RIFLEMAN: Outfit = { jacket: "#357650", pants: "#3d4440", boots: INK, hat: "shako", belt: "#f1efe6", buttons: "#d9dde0", rifle: true };
export const OFFICER: Outfit = { ...RIFLEMAN, hat: "shako_tall", buttons: "#e8c45a", sash: "#c0353a", sword: true, moustache: "#4a3020", rifle: false, belt: null, build: "stout" };
export const KID: Outfit = { jacket: "#f08a2c", pants: "#3b5b9a", boots: "#f4f1ea", hat: "cap", cap: "#e2453c", build: "kid" };
export const PARENT: Outfit = { jacket: "#7b5ac9", pants: "#3b3f52", boots: "#5a3b2a", hat: "hair", hair: "#5a3b2a" };
// BENJAMIN SCHAUSS — pria ~51 th, 1757. Mantel cokelat panjang + rompi
// krem + cravat putih + rambut putih panjang tergerai sebahu (foto 04,
// potret Duplessis 1778). Wajah bulat berisi, bijak. Kulit #f2c69c.
export const SCHAUSS_MAIN: Outfit = {
  jacket: "#6a4a2f", pants: "#3a3630", boots: "#4a2f22",
  hat: "hair", hair: "#3a2a1a", skin: "#f2c69c",
  shirt: "#f7f2e8", scarf: "#7a1f2b", buttons: "#6a4a2a",
  glasses: true,
};
/** Registry Alexander Schauss — pola TOMMY_DEF/RAKA_DEF (id tidak dikenal = throw). */
export const SCHAUSS_DEF = {
  id: "schauss", name: "Alexander Schauss", body: "#7a5a3a", legs: "#3a3630", shoes: "#4a2f22",
  skin: "#f2c69c", hat: "hair" as const, hatColor: "#3a2a1a",
  brow: "#3a2a1a", browThick: 0.04, buttons: "#6a4a2a", pocket: "#f7f2e8", scale: 1.0,
  outfit: SCHAUSS_MAIN,
};
export const schauss = (extra: Partial<Outfit> = {}): Outfit => ({ ...SCHAUSS_MAIN, ...extra });
export const SKINS = [SKIN, "#f5c9a0", "#ecd0b6", "#c99067"];

export const soldier = (v = 0, extra: Partial<Outfit> = {}): Outfit => {
  const o: Outfit = { ...RIFLEMAN, skin: SKINS[v % 4] };
  if (v % 4 === 1) o.moustache = "#4a3426";
  if (v % 4 === 3) o.moustache = "#2a201a";
  return { ...o, ...extra };
};

export const townsfolk = (v = 0): Outfit => {
  const coats = ["#3f6fb5", "#8c3b4a", "#5d7a3a", "#b5653f", "#2f5f6a", "#7b5ac9"];
  const o: Outfit = { jacket: coats[v % 6], pants: "#3b3f52", boots: "#4a3426", skin: SKINS[v % 4] };
  // FIXED 5 Des 2026: male townsfolk wore a tall black TOPHAT and read as Dutch
  // soldiers at the secret Saniri oath and in the run — a Maluku villager/fighter
  // wears a cap, never a tophat. (Dutch keep their black shako.)
  // BUGFIX 5 Des 2026 ~18:35 WIB: the cap had NO cap colour — hatOn does
  // mul(o.cap!) which threw "Cannot read properties of undefined (reading
  // 'slice')" on every frame with a male townsfolk, killing GitHub run
  // 47513128708 (17/20 chunks). Earthy woven-cloth cap, varied by seed.
  const caps = ["#6a4a2f", "#4a3a2a", "#5a4a3a", "#3a4a3f"];
  return v % 2 ? { ...o, hat: "bonnet", dress: ["#d9a441", "#c25a7a", "#5a8fc2"][v % 3] } : { ...o, hat: "cap", cap: caps[v % 4] };
};

export class Pen {
  g: CanvasRenderingContext2D;
  ol = 12;
  /** [angle, cx, cy] rotation about (cx, cy), optional post-translation [.., dx, dy] */
  rot: number[] | null = null;
  constructor(g: CanvasRenderingContext2D) { this.g = g; }
  P(x: number, y: number): P2 {
    if (!this.rot) return [x, y];
    const r = this.rot, a = r[0], cx = r[1], cy = r[2], dx = r.length > 3 ? r[3] : 0, dy = r.length > 4 ? r[4] : 0, c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s + dx, cy + (x - cx) * s + (y - cy) * c + dy];
  }
  path(pts: P2[], close: boolean) {
    const g = this.g;
    g.beginPath();
    pts.forEach((p, i) => { const [x, y] = this.P(p[0], p[1]); if (i) g.lineTo(x, y); else g.moveTo(x, y); });
    if (close) g.closePath();
  }
  /** filled shape with an ink outline; fill=null draws the outline only */
  poly(pts: P2[], fill: string | null, ol?: number) {
    const g = this.g, w = ol ?? this.ol;
    this.path(pts, true);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (w) { g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = "round"; g.stroke(); }
  }
  ell(cx: number, cy: number, rx: number, ry: number, fill: string | null, ol?: number, a0 = 0, a1 = 360, rot = 0) {
    this.poly(ellPts(cx, cy, rx, ry, a0, a1, rot), fill, ol);
  }
  /** thick round-capped limb with an ink rim (effects, rope) */
  line(pts: P2[], fill: string, w: number, ink = true) {
    const g = this.g;
    g.lineCap = "round"; g.lineJoin = "round";
    if (ink) { this.path(pts, false); g.strokeStyle = INK; g.lineWidth = w + 2 * this.ol * 0.9; g.stroke(); }
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
  }
  stroke(pts: P2[], w: number, fill = INK) {
    const g = this.g;
    g.lineCap = "round"; g.lineJoin = "round";
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
  }
  arc(cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, w: number, fill = INK) {
    const pts: P2[] = [];
    for (let i = 0; i <= 24; i++) pts.push([cx + rx * Math.cos(rad(a0 + ((a1 - a0) * i) / 24)), cy + ry * Math.sin(rad(a0 + ((a1 - a0) * i) / 24))]);
    this.stroke(pts, w, fill);
  }
  dot(cx: number, cy: number, r: number, fill = INK) {
    const [x, y] = this.P(cx, cy);
    this.g.beginPath(); this.g.arc(x, y, r, 0, Math.PI * 2); this.g.fillStyle = fill; this.g.fill();
  }
  /** draw with a closed shape as clip */
  clip(pts: P2[], fn: () => void) { const g = this.g; g.save(); this.path(pts, true); g.clip(); fn(); g.restore(); }
  /** flat fill + soft crescent on the side away from the light (light = canvas angle the light comes FROM).
   *  Radial ramp centred `shift` R toward the light: flat out to ~0.6 R on the far side, full shadow by ~0.8 R. */
  shadedFill(pts: P2[], base: string, shadow: string, light: number, R: number, shift = 0.45, r0 = 1.05, r1 = 1.25) {
    const g = this.g, n = pts.length;
    let cx = 0, cy = 0;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; }
    const [gx, gy] = this.P(cx + Math.cos(light) * shift * R, cy + Math.sin(light) * shift * R);
    const gr = g.createRadialGradient(gx, gy, 0, gx, gy, r1 * R);
    gr.addColorStop(0, base); gr.addColorStop(r0 / r1, base); gr.addColorStop(1, shadow);
    this.path(pts, true); g.fillStyle = gr; g.fill();
  }
  /** broad gradient across a shape along the light: lit edge = base, far edge = shadow (torsos, coats) */
  gradFill(pts: P2[], base: string, shadow: string, light: number, flat = 0.22) {
    const g = this.g, dx = Math.cos(light), dy = Math.sin(light), n = pts.length;
    let cx = 0, cy = 0, lo = Infinity, hi = -Infinity;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; const d = x * dx + y * dy; lo = Math.min(lo, d); hi = Math.max(hi, d); }
    const dc = cx * dx + cy * dy;
    const [ax, ay] = this.P(cx + dx * (hi - dc), cy + dy * (hi - dc)), [bx, by] = this.P(cx + dx * (lo - dc), cy + dy * (lo - dc));
    const gr = g.createLinearGradient(ax, ay, bx, by);
    gr.addColorStop(0, base); gr.addColorStop(flat, base); gr.addColorStop(1, shadow);
    this.path(pts, true); g.fillStyle = gr; g.fill();
  }
  /** thick-thin ink ring: w(θ) = w0 (1 + k cos(θ − thick)), θ from the contour centroid (canvas angles).
   *  D5 (Fase 1 Christmas): k 0,45 -> 0,20 (variasi tebal 0,8×–1,2×, bukan
   *  0,55×–1,45×) + floor lebar minimum 0,8×w0 — sisi tipis (0,55×) +
   *  INK plum = ring hilang di sisi gelap. */
  inkRing(pts: P2[], w0: number, thick: number, k = 0.20, col = INK) {
    const n = pts.length;
    let cx = 0, cy = 0;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; }
    const out: P2[] = [], inn: P2[] = [];
    pts.forEach((q, i) => {
      const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
      let nx = b[1] - a[1], ny = a[0] - b[0]; // outward normal for clockwise-on-screen contours
      const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
      const h = 0.5 * w0 * Math.max(0.8, 1 + k * Math.cos(Math.atan2(q[1] - cy, q[0] - cx) - thick));
      out.push([q[0] + nx * h, q[1] + ny * h]); inn.push([q[0] - nx * h, q[1] - ny * h]);
    });
    const g = this.g;
    const trace = (r: P2[]) => { r.forEach(([x0, y0], i) => { const [x, y] = this.P(x0, y0); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.closePath(); };
    g.beginPath(); trace(out); trace(inn.reverse());
    g.fillStyle = col; g.fill("evenodd");
  }
  /** warm rim light INSIDE the silhouette on the lit edge (light = canvas angle the light comes FROM).
   *  INNER ONLY — the rim must NEVER paint outside the ink ring.
   *  D3 (Fase 1 Christmas, forensik edge-forensics-3.md): v1/v7 dua pass
   *  warna SAMA (halo w*2,3 alpha 0,30 + inti w alpha 0,85) = pita dua
   *  tingkat 35 px dengan tepi dalam keras — mata membacanya sebagai
   *  GARIS KEDUA terpisah, bukan gradasi cahaya; warna hangat global yang
   *  sama di semua bentuk (kepala putih, torso biru) paling kasar di torso.
   *  Sekarang SATU pass saja: pita selebar w (≤2,5u di call-site) yang
   *  menempel tepi dalam ring, warna = mix(fill-bentuk, warm, 0,35) per
   *  bentuk (bukan satu warna global), alpha puncak 0,5, dan tepi dalam
   *  di-feather (gradien -> transparan) supaya rim MENYATU dengan shading,
   *  bukan goresan terpisah. `fill` = warna dasar bentuk (kulit/jaket/dll).
   *  Digambar SEBELUM inkRing supaya ring tetap tajam di atasnya. */
  rimLight(pts: P2[], light: number, w: number, inkW: number, thick: number, fill: string) {
    const g = this.g, n = pts.length;
    const dx = Math.cos(light), dy = Math.sin(light);
    let cx = 0, cy = 0;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; }
    // kumpulkan RUN segmen yang menghadap cahaya (normal . arah cahaya > 0,15)
    // — run terpisah tetap terpisah (tidak ada garis lompat melintasi sisi gelap)
    const runs: { q: P2; nx: number; ny: number; h: number }[][] = [];
    let cur: { q: P2; nx: number; ny: number; h: number }[] | null = null;
    for (let i = 0; i < n; i++) {
      const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n], q = pts[i];
      let nx = b[1] - a[1], ny = a[0] - b[0];
      const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
      if (nx * dx + ny * dy > 0.15) {
        if (!cur) { cur = []; runs.push(cur); }
        // setengah-lebar ring di titik ini (sama seperti inkRing D5: k 0,20, floor 0,8)
        const h = 0.5 * inkW * Math.max(0.8, 1 + 0.20 * Math.cos(Math.atan2(q[1] - cy, q[0] - cx) - thick));
        cur.push({ q, nx, ny, h });
      } else cur = null;
    }
    if (!runs.length) return;
    // warna rim per bentuk: fill bentuk dicampur hangat 35% (bukan satu
    // warna global) — di torso khaki/field-grey rimnya hangat-khaki, bukan krem pucat.
    const rimHex = mix(fill, "#ffc882", 0.35);
    for (const run of runs) {
      if (run.length < 2) continue;
      // pita: tepi luar = tepi dalam ring (q - n*h), tepi dalam = q - n*(h+w)
      const outer: P2[] = [], inner: P2[] = [];
      let ox = 0, oy = 0, ix = 0, iy = 0;
      for (const { q, nx, ny, h } of run) {
        const [px, py] = this.P(q[0] - nx * h, q[1] - ny * h);
        const [qx, qy] = this.P(q[0] - nx * (h + w), q[1] - ny * (h + w));
        outer.push([px, py]); inner.push([qx, qy]);
        ox += px; oy += py; ix += qx; iy += qy;
      }
      // feather tepi dalam: gradien dari tepi luar (alpha 0,5) ke tepi dalam (0)
      const m = outer.length;
      const gr = g.createLinearGradient(ox / m, oy / m, ix / m, iy / m);
      gr.addColorStop(0, rgba(rimHex, 0.5));
      gr.addColorStop(0.6, rgba(rimHex, 0.32));
      gr.addColorStop(1, rgba(rimHex, 0));
      g.beginPath();
      outer.forEach(([x, y], j) => { if (j) g.lineTo(x, y); else g.moveTo(x, y); });
      for (let j = inner.length - 1; j >= 0; j--) g.lineTo(inner[j][0], inner[j][1]);
      g.closePath();
      g.fillStyle = gr;
      g.fill();
    }
  }
  /** flat strap with a thin ink rim (cross belts, sash, rifle, handles) */
  band(pts: P2[], fill: string, w: number, rim: number, cap: CanvasLineCap = "butt") {
    const g = this.g; g.lineCap = cap; g.lineJoin = "round";
    this.path(pts, false); g.strokeStyle = INK; g.lineWidth = w + 2 * rim; g.stroke();
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
    g.lineCap = "round";
  }
}

const ellPts = (cx: number, cy: number, rx: number, ry: number, a0 = 0, a1 = 360, rot = 0, n = 48): P2[] => {
  const r = rad(rot), pts: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const a = rad(a0 + ((a1 - a0) * i) / n), x = rx * Math.cos(a), y = ry * Math.sin(a);
    pts.push([cx + x * Math.cos(r) - y * Math.sin(r), cy + x * Math.sin(r) + y * Math.cos(r)]);
  }
  return pts;
};

const rrect = (x0: number, y0: number, x1: number, y1: number, r: number, n = 8): P2[] => {
  const pts: P2[] = [];
  for (const [cx, cy, a] of [[x1 - r, y0 + r, -90], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, 90], [x0 + r, y0 + r, 180]])
    for (let i = 0; i <= n; i++) pts.push([cx + r * Math.cos(rad(a + (90 * i) / n)), cy + r * Math.sin(rad(a + (90 * i) / n))]);
  return pts;
};

/** tapered stroke, thick end at a: brows, moustache halves */
const taper = (p: Pen, a: P2, b: P2, wa: number, wb: number, col = INK) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  p.poly([[a[0] + nx * wa / 2, a[1] + ny * wa / 2], [b[0] + nx * wb / 2, b[1] + ny * wb / 2],
    [b[0] - nx * wb / 2, b[1] - ny * wb / 2], [a[0] - nx * wa / 2, a[1] - ny * wa / 2]], col, 0);
  p.dot(a[0], a[1], wa / 2, col); p.dot(b[0], b[1], wb / 2, col);
};

/** draw a moustache above the mouth (front/3-4 view): thin = Hartono
 *  (pendek + tipis, 12u, 3u->1,2u); standard = officer/townsfolk. */
const drawMoustache = (p: Pen, mx: number, cy: number, u: number, col: string, thin: boolean, stout: boolean) => {
  for (const s of [-1, 1])
    taper(p, [mx + s * 1.5 * u, cy + 12.5 * u],
      [mx + s * (thin ? 12 : stout ? 19 : 15) * u, cy + (thin ? 14.5 : stout ? 10.5 : 15) * u],
      (thin ? 3 : stout ? 5.5 : 4.5) * u, (thin ? 1.2 : 1.6) * u, col);
};

// ---------------- contours ----------------
export type Blob = { a: number; b: number; nTop: number; nBot: number; egg: number; asym: number; rot: number; noise: number; seed: number };

/** superellipse "bean": separate crown / jaw exponents, egg taper (neg = narrower chin), one-side bulge, soft noise.
 *  Points run right -> down -> left -> up (clockwise on screen). */
export const blobPts = (cx: number, cy: number, B: Blob, n = 72): P2[] => {
  const ph = [rnd(B.seed, 11), rnd(B.seed, 12), rnd(B.seed, 13)].map((v) => v * Math.PI * 2);
  const pts: P2[] = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), e = 2 / (s < 0 ? B.nTop : B.nBot);
    let X = Math.sign(c) * Math.abs(c) ** e;
    const Y = Math.sign(s) * Math.abs(s) ** e;
    X *= (1 + B.egg * Y) * (1 + B.asym * Math.sign(X));
    const r = 1 + B.noise * (Math.cos(2 * t + ph[0]) + 0.7 * Math.cos(3 * t + ph[1]) + 0.5 * Math.cos(4 * t + ph[2]));
    const x = B.a * X * r, y = B.b * Y * r;
    pts.push([cx + x * Math.cos(B.rot) - y * Math.sin(B.rot), cy + x * Math.sin(B.rot) + y * Math.cos(B.rot)]);
  }
  return pts;
};

/** measured head: H/W 0.94, slightly pointed crown (1.75), fuller jaw (2.3), chin taper -0.12, 8 % bulge to the facing side */
export const headBlob = (seed: number, a = 118, facing = 0): Blob => ({
  a, b: a * (0.94 + 0.08 * (rnd(seed, 1) - 0.5)),
  nTop: 1.75 + 0.3 * (rnd(seed, 2) - 0.5), nBot: 2.3 + 0.3 * (rnd(seed, 3) - 0.5),
  egg: -0.12 + 0.06 * (rnd(seed, 4) - 0.5),
  asym: (0.06 + 0.04 * rnd(seed, 5)) * (facing || (rnd(seed, 6) < 0.5 ? -1 : 1)),
  rot: rad(8 * (rnd(seed, 7) - 0.5)), noise: 0.002, seed,
});

/** thickest outline direction: away from the light, pulled toward the ground (64 deg measured for upper-left light) */
export const thickAngle = (light: number) => Math.atan2(-Math.sin(light) + 0.8, -Math.cos(light));
const DEF_LIGHT = rad(-120);

// ---------------- faces ----------------
export type Expr = "neutral" | "stern" | "grin" | "laugh" | "whistle" | "nervous" | "shock" | "relief" | "relief_open" | "dazed"
  | "pained" | "smile" | "smile_closed" | "lick" | "sly" | "angry" | "warm";
type EyeK = "dot" | "small" | "lid" | "slit" | "happy" | "dash" | "squeeze" | "shock" | "shockHalf" | "spiral" | "narrow";
type MouthK = "dash" | "frown" | "smirk" | "smile" | "smileWide" | "grin" | "laugh" | "o" | "O" | "wave" | "teeth" | "lick";
/** eyes [back, front], brows [inner, outer] offsets in u (+ = down), mouth kind */
const FACE: Record<Expr, { eye: [EyeK, EyeK]; brow: [number, number]; mouth: MouthK }> = {
  neutral: { eye: ["dot", "dot"], brow: [0, -1], mouth: "dash" }, // VIDEO 92 FIX (stills v1): "lid" eyes made every neutral face look asleep/bored (hook f30!) — neutral = open eyes; blinks still work via eyeKind (dot -> lid -> dash).
  stern: { eye: ["lid", "lid"], brow: [3, -2], mouth: "frown" },
  /** ANGRY (kit stickman 2.5D: alis -18°/+18° — inner ke bawah, outer ke atas,
   *  gigi terkatup) — marah besar; dipakai Pattimura di klimaks sumpah Saniri
   *  S3a (f440-477), bareng wajah MERAH (headTint) — dulu ungu + uap telinga,
   *  diubah 5 Des 2026 ~19:00 WIB karena terbaca komedi di verifikasi frame. */
  angry: { eye: ["squeeze", "squeeze"], brow: [6, -3], mouth: "teeth" },
  grin: { eye: ["happy", "happy"], brow: [-3, -3], mouth: "grin" },
  laugh: { eye: ["squeeze", "squeeze"], brow: [-4, -4], mouth: "laugh" },
  whistle: { eye: ["dash", "dash"], brow: [-2, -4], mouth: "o" },
  nervous: { eye: ["small", "small"], brow: [-3, 2], mouth: "wave" },
  shock: { eye: ["shock", "shock"], brow: [-7, -6], mouth: "O" },
  relief: { eye: ["happy", "happy"], brow: [-2, 1], mouth: "smileWide" },
  relief_open: { eye: ["happy", "happy"], brow: [-2, 1], mouth: "grin" },
  dazed: { eye: ["spiral", "spiral"], brow: [-3, 2], mouth: "wave" },
  pained: { eye: ["squeeze", "lid"], brow: [-3, 2], mouth: "teeth" },
  smile: { eye: ["dot", "dot"], brow: [0, -1], mouth: "smirk" },
  /** SLY (kit stickman 2.5D: alis -10°/+4°, kelopak 1/3 tutup, senyum miring)
   *  — licik; dipakai pengkhianat S8a saat menunjuk ("betrayed."). */
  sly: { eye: ["lid", "lid"], brow: [-5, 2], mouth: "smirk" },
  smile_closed: { eye: ["happy", "happy"], brow: [0, -1], mouth: "smile" },
  lick: { eye: ["dot", "dot"], brow: [0, -1], mouth: "lick" },
  /** WARM (HARTONO, 8 Des 2026) — senyum ramah kepala lingkungan: mata
   *  SIPIT ramah (elips horizontal "narrow", bukan dot bulat) + senyum
   *  lebar tertutup. Dipakai sebagai ekspresi dasar Hartono (S3 pengumuman). */
  warm: { eye: ["narrow", "narrow"], brow: [0, -1], mouth: "smile" },
};
const halfLid = (k: EyeK): EyeK => (k === "dot" || k === "small" ? "lid" : k === "lid" ? "slit" : k === "shock" ? "shockHalf" : k);
const eyeKind = (k: EyeK, lid: number): EyeK =>
  lid >= 1 && k !== "happy" && k !== "squeeze" && k !== "spiral" ? "dash" : lid > 0 ? halfLid(k) : k;
const lidOf = (b: boolean | number | undefined) => (b === true ? 1 : Number(b) || 0);

const eye = (p: Pen, kind: EyeK, x: number, ey: number, u: number, side: number, look: number, skin: string) => {
  const lx = x + look * 3 * u, lw = 3.8 * u;
  switch (kind) {
    case "dot": p.ell(lx, ey, 3.8 * u, 5.5 * u, INK, 0); break;
    case "narrow": p.ell(lx, ey, 5.4 * u, 2.9 * u, INK, 0); break; // HARTONO: mata sipit ramah (elips horizontal)
    case "small": p.ell(lx, ey, 3 * u, 4.4 * u, INK, 0); break;
    case "lid": p.ell(lx, ey - u, 7 * u, 6 * u, INK, 0, 0, 180); p.stroke([[x - 9 * u, ey - u], [x + 9 * u, ey - u]], lw); break;
    case "slit": p.ell(lx, ey, 7 * u, 2.6 * u, INK, 0, 0, 180); p.stroke([[x - 9 * u, ey], [x + 9 * u, ey]], lw); break;
    case "happy": p.arc(x, ey + 3 * u, 8 * u, 6 * u, 200, 340, lw); break;
    case "dash": p.stroke([[x - 8.5 * u, ey], [x + 8.5 * u, ey]], lw); break;
    case "squeeze": p.stroke([[x + 6 * u * side, ey - 5 * u], [x - 6 * u * side, ey], [x + 6 * u * side, ey + 5 * u]], lw); break;
    case "shock": case "shockHalf":
      p.ell(x, ey, 11 * u, 11 * u, WHITE, 2.6 * u); p.dot(lx - side * 1.5 * u, ey + 1.5 * u, 3 * u);
      if (kind === "shockHalf") { p.ell(x, ey, 11 * u, 11 * u, skin, 0, 180, 360); p.stroke([[x - 11 * u, ey], [x + 11 * u, ey]], 2.6 * u); }
      break;
    default: {
      const s: P2[] = [];
      for (let t = 1; t < 15; t++) s.push([x + Math.cos(t * 0.9) * t * 0.55 * u, ey + Math.sin(t * 0.9) * t * 0.55 * u]);
      p.stroke(s, 2.4 * u);
    }
  }
};

/** open "D" mouth with a white teeth band (+ tongue) */
const dmouth = (p: Pen, mx: number, y: number, rx: number, ry: number, u: number, tongue = false) => {
  p.ell(mx, y, rx, ry, MOUTH, 0, 0, 180);
  p.clip([[mx - rx, y], [mx + rx, y], [mx + rx, y + 3 * u], [mx - rx, y + 3 * u]], () => p.ell(mx, y, rx, ry, WHITE, 0, 0, 180));
  if (tongue) p.ell(mx + 2 * u, y + 0.62 * ry, 0.4 * rx, 0.28 * ry, TONGUE, 0);
  p.ell(mx, y, rx, ry, null, 3 * u, 0, 180);
};

const mouth = (p: Pen, kind: MouthK, mx: number, my: number, u: number, k = 1) => {
  const mw = 4 * u;
  switch (kind) {
    case "dash": p.stroke([[mx - 5.5 * u * k, my], [mx + 5.5 * u * k, my - 0.8 * u]], mw); break;
    case "frown": p.arc(mx, my + 3 * u, 6.5 * u * k, 3.5 * u, 200, 340, mw); break;
    case "smirk": p.arc(mx + u, my - 3 * u, 7 * u * k, 4 * u, 10, 150, mw); break;
    case "smile": p.arc(mx, my - 3 * u, 8 * u * k, 4.5 * u, 20, 160, mw); break;
    case "smileWide": p.arc(mx, my - 4 * u, 11 * u * k, 6 * u, 15, 165, mw); break;
    case "grin": dmouth(p, mx, my - u, 12 * u * k, 8 * u, u); break;
    case "laugh": dmouth(p, mx, my, 16 * u * k, 11 * u, u, true); break;
    case "o": p.ell(mx + 4 * u, my, 3.5 * u, 4 * u, MOUTH, 2.8 * u); break;
    case "O": p.ell(mx, my + 2 * u, 9 * u * k, 11 * u, MOUTH, 3.2 * u); break;
    case "wave": { const s: P2[] = []; for (let i = 0; i <= 12; i++) s.push([mx - 9 * u * k + i * 1.5 * u * k, my + 1.5 * u * Math.sin(i * 1.3)]); p.stroke(s, 3 * u); break; }
    case "teeth":
      p.poly([[mx - 12 * u * k, my - 4 * u], [mx + 12 * u * k, my - 4 * u], [mx + 11 * u * k, my + 4 * u], [mx - 11 * u * k, my + 4 * u]], WHITE, 3 * u);
      for (const j of [-1, 0, 1]) p.stroke([[mx + j * 6 * u * k, my - 4 * u], [mx + j * 6 * u * k, my + 4 * u]], 1.5 * u);
      break;
    case "lick": p.arc(mx, my - 3 * u, 8 * u * k, 4.5 * u, 20, 160, mw); p.ell(mx + 6 * u * k, my + 3 * u, 3.6 * u, 4.6 * u, TONGUE, 2.4 * u); break;
  }
};

/** face v2 (front / 3-4). u = 1 % of the head path width W. Eyes 26u apart on the centre line, brows 20u up, mouth 20u
 *  down, everything slid toward the facing side. No blush, no catchlights. */
const faceFront = (p: Pen, cx: number, cy: number, W: number, expr: Expr, facing: number, look: number, lid: number, brim: boolean,
  skin: string, moustache?: string, stout = false, glasses = false, talk = 0, cap = false, moustacheThin = false) => {
  const u = W / 100, F = FACE[expr], fx = cx + 7 * u * facing;
  const ex = (F.eye[0] === "shock" ? 12 : 13) * u, ey = cy;
  for (const side of [-1, 1]) {
    const x = fx + side * ex;
    const kind = eyeKind(F.eye[(facing ? side === facing : side > 0) ? 1 : 0], lid);
    eye(p, kind, x, ey, u, side, look, skin);
    // D2 (Fase 1 Christmas): alis topi "cap"/"peaked"/"pickelhaube" ke
    // ey−14u — DI WAJAH, di bawah visor. Nilai lama ey−20u menaruh alis
    // 1,2u DI ATAS garis potong topi (hc−18,8u) sehingga alis mengambang
    // di kubah topi (forensik D2). Dipilih opsi (a) saja, BUKAN cut 0,34*HH.
    const [dI, dO] = F.brow, by = ey - (cap ? 14 : brim ? 17 : 20) * u;
    if (kind === "shock" || kind === "shockHalf") p.arc(x, by - 6 * u, 9 * u, 3 * u, 200, 340, 4 * u);
    else taper(p, [x - side * 8.5 * u, by + dI * u], [x + side * 8.5 * u, by + dO * u], 5 * u, 2.5 * u);
  }
  // round glasses (LEO, character sheet tokoh_utama): two round lenses + bridge + temple arms
  if (glasses) {
    for (const side of [-1, 1]) p.ell(fx + side * ex, ey, 10.5 * u, 10.5 * u, null, 2.6 * u);
    p.stroke([[fx - ex + 10 * u, ey - 2 * u], [fx + ex - 10 * u, ey - 2 * u]], 2.6 * u);
    p.stroke([[fx - ex - 10 * u, ey - 1 * u], [fx - ex - 17 * u, ey - 3 * u]], 2.4 * u);
    p.stroke([[fx + ex + 10 * u, ey - 1 * u], [fx + ex + 17 * u, ey - 3 * u]], 2.4 * u);
  }
  const mx = cx + 8 * u * facing, my = cy + 20 * u;
  // LIP-SYNC (Video 91): sedang bicara = mulut "O" terbuka (talk 0..1),
  // diam = mulut ekspresi biasa. Jangan pernah dobel-gambar mulut.
  if (talk > 0) mouth(p, "O", mx, my, u, 0.5 + 0.9 * talk);
  else mouth(p, F.mouth, mx, my, u);
  if (moustache) drawMoustache(p, mx, cy, u, moustache, moustacheThin, stout);
  // D6 (Fase 1 Christmas): tetes keringat "nervous" pindah ke
  // cx+30u, cy−14u (di bawah alis, jauh dari rim dan kacamata), kecil
  // 2,5u×4u, outline 1,5u. Nilai lama cx+42u (= 84% setengah-lebar,
  // hampir di tepi) + cy−6u (ketinggian mata, BUKAN pelipis) menaruh
  // tetes 6–9 px dari pita rim (forensik D6).
  if (expr === "nervous") p.ell(cx + 30 * u * (facing || 1), cy - 14 * u, 2.5 * u, 4 * u, "#9fd4ff", 1.5 * u);
};

/** profile face (facing screen-right): one eye, brow, nose tick, mouth near the front edge; no skin bump nose, no ear */
const faceSide = (p: Pen, hx: number, hy: number, W: number, expr: Expr, lid: number, brim: boolean, skin: string, moustache?: string, stout = false, glasses = false, talk = 0, cap = false, moustacheThin = false) => {
  const u = W / 100, F = FACE[expr], ex = hx + 27 * u, ey = hy;
  const kind = eyeKind(F.eye[1], lid);
  eye(p, kind, ex, ey, u, 1, 0.6, skin);
  if (glasses) p.ell(ex, ey, 10.5 * u, 10.5 * u, null, 2.6 * u);
  // D2 (Fase 1 Christmas): sama seperti faceFront — alis topi cap ke
  // ey−14u (di wajah, di bawah visor), bukan ey−20u (di kubah topi).
  const by = ey - (cap ? 14 : brim ? 17 : 20) * u, [dI, dO] = F.brow;
  if (kind === "shock" || kind === "shockHalf") p.arc(ex, by - 6 * u, 9 * u, 3 * u, 200, 340, 4 * u);
  else taper(p, [ex + 8 * u, by + dI * u], [ex - 7 * u, by - u + dO * u], 5 * u, 2.5 * u);
  p.stroke([[hx + 44 * u, hy + 4 * u], [hx + 47.5 * u, hy + 9 * u], [hx + 43 * u, hy + 10 * u]], 3 * u);
  // LIP-SYNC (Video 91) — sama seperti faceFront.
  if (talk > 0) mouth(p, "O", hx + 33 * u, hy + 21 * u, u, 0.4 + 0.7 * talk);
  else mouth(p, F.mouth, hx + 33 * u, hy + 21 * u, u, 0.62);
  if (moustache) {
    if (moustacheThin) taper(p, [hx + 41 * u, hy + 13.5 * u], [hx + 28 * u, hy + 15.5 * u], 3 * u, 1.2 * u, moustache);
    else taper(p, [hx + 41 * u, hy + 13.5 * u], [hx + 25 * u, hy + (stout ? 11.5 : 16) * u], stout ? 5.5 * u : 4.5 * u, 1.6 * u, moustache);
  }
  // D6 (Fase 1 Christmas): sama seperti faceFront — tetes ke pelipis
  // (hy−14u), 2,5u×4u, outline 1,5u. Nilai lama hx−30u, hy−8u menaruh
  // tetes di BELAKANG kepala (sisi jauh wajah), bukan di pelipis; posisi
  // baru hx+12u (di atas mata, di bawah alis) — jauh dari kacamata
  // (tepi kiri lensa hx+16,5u) dan dari alis (mulai hx+20u).
  if (expr === "nervous") p.ell(hx + 12 * u, hy - 14 * u, 2.5 * u, 4 * u, "#9fd4ff", 1.5 * u);
};

// ---------------- hats ----------------
const BONNET = "#e9cf8f", BONNET_BRIM = "#d6b46a";
/** parts of a hat that sit behind the head (bonnet) */
const hatBehind = (p: Pen, o: Outfit, H: Blob, cx: number, hc: number, light: number, thick: number, ow: number, side: boolean) => {
  if (o.hat === "hair-long") {
    // RAMBUT PANJANG PUTIH (SCHAUSS, foto 04): massa rambut di BELAKANG
    // kepala, menjuntai ke bahu; digambar SEBELUM kepala (kepala menutup
    // tengahnya, sisi kiri-kanan menjuntai di samping wajah). Samping:
    // massa bergeser ke belakang kepala.
    const col = o.hair ?? "#e8e4dc";
    const W = 2 * H.a, HH = 2 * H.b;
    // Rambut panjang putih (foto 04): DUA TIRAI SEMPIT membingkai wajah
    // dari rahang sampai bahu — BUKAN satu elips membungkus kepala, BUKAN
    // pula dua bola di samping telinga. v2d: elips SEMPIT (0,13W) +
    // PANJANG (0,38HH) berpusat RENDAH (cx±0,47W, hc+0,55HH): tepi dalam
    // elips (0,34W) MENUMPANG tepi kepala, jadi yang terlihat hanya strip
    // putih tipis di sisi rahang/leher (0,10-0,26W di luar kepala) dari
    // pipi (hc+0,17HH) sampai bahu (hc+0,93HH) — terbaca rambut panjang
    // yang jatuh di samping leher. v2c: 0,20W di hc+0,45HH -> massa putih
    // besar setinggi pipi, masih terbaca earmuff (terbukti s2-f300).
    // v2b: 0,30W di hc+0,30HH -> bola telinga. v2a: elips tunggal -> tudung.
    const mk = (cx2: number) => {
      const pts = ellPts(cx2 + (side ? -0.10 * W : 0), hc + 0.55 * HH, 0.13 * W, 0.38 * HH, 0, 360);
      p.shadedFill(pts, col, mul(col, SH_FELT), light, 0.13 * W, 0.35);
      p.poly(pts, null, ow * 0.85);
    };
    mk(cx - 0.47 * W); mk(cx + 0.47 * W);
    return;
  }
  if (o.hat !== "bonnet") return;
  const bb = blobPts(cx - (side ? 12 : 0) * (H.a / 50), hc - 0.07 * 2 * H.b, { ...H, a: H.a * 1.17, b: H.b * 1.13, asym: 0, egg: 0.04, seed: H.seed + 3 });
  p.shadedFill(bb, BONNET, mul(BONNET, SH_CLOTH), light, H.a * 1.17);
  p.inkRing(bb, ow * 0.85, thick);
};

const hatOn = (p: Pen, o: Outfit, hp: P2[], H: Blob, cx: number, hc: number, light: number, seed: number, facing: number, side: boolean) => {
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100, crown = hc - H.b, ow = 0.85 * 5 * u;
  const a = H.rot + rad(4 * (rnd(seed, 20) - 0.5)); // tilt with the head, +-2 deg extra
  const R = (pts: P2[]) => rotPts(pts, a, cx, hc);
  const sag = (yb: number, wb: number): P2[] => {
    const base: P2[] = [];
    for (let i = 0; i <= 12; i++) { const t = i / 12; base.push([cx + wb * (2 * t - 1), yb + 3 * u * (1 - (2 * t - 1) ** 2)]); }
    return base;
  };
  if (o.hat === "shako" || o.hat === "shako_tall") {
    const tall = o.hat === "shako_tall", yb = crown + 0.25 * HH, ht = (tall ? 0.66 : 0.56) * HH, wb = 46 * u, wt = 52 * u;
    const body = R([...sag(yb, wb).reverse(), [cx - wt, yb - ht], [cx + wt, yb - ht]]);
    p.shadedFill(body, "#3a3d47", "#24262d", light, wt, 0.4);
    if (tall) p.clip(body, () => p.band(R([[cx - wt - 5 * u, yb - ht + 0.07 * HH], [cx + wt + 5 * u, yb - ht + 0.07 * HH]]), "#e8c45a", 0.06 * HH, 1.5 * u));
    p.poly(body, null, ow);
    const deg = (a * 180) / Math.PI;
    if (side) {
      p.poly(R([[cx + 36 * u, yb - 1 * u], [cx + 60 * u, yb + 8 * u], [cx + 34 * u, yb + 6 * u]]), "#16171b", 2.5 * u);
      const [tx, ty] = R([[cx + 24 * u, yb - ht - 6 * u]])[0];
      p.ell(tx, ty, 7 * u, 7 * u, "#2b7a4b", 2.5 * u);
    } else {
      const [px, py] = R([[cx + 3 * u * facing, yb + 3 * u]])[0];
      p.ell(px, py, 34 * u, 0.045 * HH, "#16171b", 2.5 * u, 0, 180, deg); // peak
      const [bx, by] = R([[cx, yb - 0.45 * ht]])[0];
      p.ell(bx, by, 7 * u, 6 * u, tall ? "#e8c45a" : "#c9ccd2", 2 * u, 0, 360, deg); // badge plate
      p.arc(bx, by, 3.5 * u, 2.8 * u, 200, 500, 1.6 * u);
      const [tx, ty] = R([[cx, yb - ht - 6 * u]])[0];
      p.ell(tx, ty, 7 * u, 7 * u, "#2b7a4b", 2.5 * u); // green tuft
    }
  } else if (o.hat === "cap" || o.hat === "peaked" || o.hat === "hair") {
    const cut = crown + (o.hat === "hair" ? 0.42 : 0.3) * HH;
    const keep = (x: number, y: number) => y < cut || (side && o.hat === "hair" && x < cx - 6 * u && y < hc + 0.42 * H.b);
    // start the arc at the first kept point after a dropped one, so the kept run is contiguous and the cut closes it
    const n = hp.length, startIdx = Math.max(0, hp.findIndex(([x, y], i) => keep(x, y) && !keep(hp[(i + n - 1) % n][0], hp[(i + n - 1) % n][1])));
    const arc = [...hp.slice(startIdx), ...hp.slice(0, startIdx)].filter(([x, y]) => keep(x, y))
      .map(([x, y]) => [cx + (x - cx) * 1.03, hc + (y - hc) * 1.03] as P2);
    if (arc.length < 3) return;
    if (o.hat === "hair") { // scalloped lower edge
      const [x0, y0] = arc[arc.length - 1], [x1, y1] = arc[0];
      for (let i = 1; i < 6; i++) arc.push([x0 + ((x1 - x0) * i) / 6, y0 + ((y1 - y0) * i) / 6 + (i % 2 ? 4 * u : 0)]);
    }
    // BUGFIX 5 Des 2026 ~18:35 WIB: never trust the non-null assertion — an
    // outfit with hat "cap"/"hair" but no colour crashed 17/20 GitHub chunks
    // (run 47513128708). Fall back to cloth brown so one missing field can
    // never kill a render again.
    const col = (o.hat === "hair" ? o.hair : o.cap) ?? "#5a4a3a";
    p.shadedFill(arc, col, mul(col, SH_FELT), light, H.a, 0.35);
    // D1 (Fase 1 Christmas): chord kubah digambar 2,5u, bukan ow (4,25u) —
    // chord tebal + visor = "pita hitam melintang di dahi seperti perban".
    p.poly(arc, null, o.hat === "hair" ? ow : 2.5 * u);
    if (o.hat === "hair") {
      const s = side ? -1 : facing || 1;
      p.stroke([[cx + s * 10 * u, cut - 30 * u], [cx + s * 2 * u, cut - 12 * u]], 1.2 * u);
    }
    if (o.hat === "cap" || o.hat === "peaked") {
      const deg = (a * 180) / Math.PI;
      if (side) {
        // D8 (Fase 1 Christmas): visor samping jadi setengah-elips MEMBULAT
        // (bukan segitiga runcing "duri/tombak") — panjang maks cx+58u,
        // tebal cut−4u s.d. cut+8u, shade 0,65. Fill tanpa stroke diameter
        // (garis alas di dalam wajah), outline INK 2u hanya di busur luar.
        const vcx = cx + 40 * u, vcy = cut + 2 * u;
        p.ell(vcx, vcy, 18 * u, 6 * u, shade(col, 0.65), 0, -90, 90, deg);
        p.stroke(ellPts(vcx, vcy, 18 * u, 6 * u, -90, 90, deg), 2 * u, INK);
      } else {
        // D1 (Fase 1 Christmas): visor depan ditinggikan 0,06*HH -> 0,12*HH
        // supaya isi visor kelihatan (bukan gumpalan hitam), outline 2u
        // (bukan ow — outline lama 4,25u menelan 85% isi visor).
        // PENYIMPANGAN dari forensik §5 (didokumentasi): forensik minta
        // pusat visor cut+4u DAN jarak ≥3u ke puncak lensa — keduanya TIDAK
        // bisa dipenuhi bersamaan dengan ry 0,12*HH (≈11,3u): pusat cut+4u
        // menaruh bawah visor di cut+15,3u = hc−3,5u, yaitu 7u DI BAWAH
        // puncak lensa (hc−10,5u) — visor menelan kacamata + alis. Yang
        // dipakai: pusat cut−7u -> bawah visor cut+4,3u = hc−14,5u, jarak
        // 4,0u ke puncak lensa (≥3u ✓) dan 0,5u di atas alis (hc−14u, D2).
        const s = facing || (rnd(seed, 21) < 0.5 ? -1 : 1), [px, py] = R([[cx + s * 4 * u, cut - 7 * u]])[0];
        p.ell(px, py, 32 * u, 0.12 * HH, shade(col, 0.8), 2 * u, 0, 180, deg);
      }
    }
  } else if (o.hat === "pickelhaube") {
    // PICKELHAUBE (BARU — Fase 1 Christmas, FRITZ Jerman 1914): helm kulit
    // hitam + duri kuningan. Bentuknya BENAR: kubah menutupi ubun-ubun,
    // paruh depan KECIL di bawah tepi kubah, DURI DI ATAS — BUKAN pita
    // melintang di dahi (D1). Warna helm = o.cap, kuningan = o.buttons.
    const yb = crown + 0.30 * HH, ht = 0.45 * HH, wt = 0.46 * W;
    const col = o.cap ?? "#1A1A1A";
    const brass = o.buttons ?? "#B08D3E";
    const deg = (a * 180) / Math.PI;
    // Kubah MEMBULAT (setengah-elips, bukan trapesium atap datar — v1
    // kubah sag + sudut atas lurus terbaca "kotak hitam/topi cerobong").
    // Diameter bawah di yb = tepi helm, outline tipis 2,5u (D1).
    const domePts = ellPts(cx, yb, wt, ht, 180, 360, deg);
    p.shadedFill(domePts, col, mul(col, SH_FELT), light, wt, 0.4);
    p.poly(domePts, null, 2.5 * u);
    if (side) {
      // paruh depan bulat (D8: maks cx+58u, tebal yb−4u..yb+8u) + paruh
      // belakang pendek (pelindung leher) + duri kuningan di atas
      const vcx = cx + 40 * u, vcy = yb + 2 * u;
      p.ell(vcx, vcy, 18 * u, 6 * u, shade(col, 0.65), 0, -90, 90, deg);
      p.stroke(ellPts(vcx, vcy, 18 * u, 6 * u, -90, 90, deg), 2 * u, INK);
      const bcx = cx - 40 * u, bcy = yb + 2 * u;
      p.ell(bcx, bcy, 14 * u, 5 * u, shade(col, 0.65), 0, 90, 270, deg);
      p.stroke(ellPts(bcx, bcy, 14 * u, 5 * u, 90, 270, deg), 2 * u, INK);
      // duri: SATU rotasi R() saja — v1 memutar titik yang SUDAH diputar
      // (R() dua kali) sehingga bola tidak sejajar ujung duri.
      p.poly(R([[cx - 4.5 * u, yb - ht + 2 * u], [cx + 4.5 * u, yb - ht + 2 * u], [cx, yb - ht - 12 * u]]), brass, 2 * u);
      const [tx, ty] = R([[cx, yb - ht - 12 * u]])[0];
      p.dot(tx, ty, 2.5 * u, brass);
    } else {
      // paruh depan (D1: isi kelihatan, outline 2u, bawah ≥3u di atas lensa)
      const [px, py] = R([[cx + 3 * u * facing, yb - 7 * u]])[0];
      p.ell(px, py, 32 * u, 0.12 * HH, shade(col, 0.8), 2 * u, 0, 180, deg);
      // lencana kuningan di dahi helm
      const [bx, by] = R([[cx, yb - 0.30 * ht]])[0];
      p.ell(bx, by, 7 * u, 6 * u, brass, 2 * u, 0, 360, deg);
      // duri kuningan di atas (satu rotasi R() — lihat catatan di cabang side)
      p.poly(R([[cx - 4.5 * u, yb - ht + 2 * u], [cx + 4.5 * u, yb - ht + 2 * u], [cx, yb - ht - 12 * u]]), brass, 2 * u);
      const [tx, ty] = R([[cx, yb - ht - 12 * u]])[0];
      p.dot(tx, ty, 2.5 * u, brass);
    }
  } else if (o.hat === "fedora") {
    // FEDORA (BARU — TOMMY UTAMA, karakter utama channel): topi storyteller/
    // sejarawan dewasa — kubah berlekuk (center crease) + pita + brim LEBAR.
    // Warna = o.cap (khaki olive, palet yang DISETUJUI — "warnanya ok").
    // Anti-D1: brim BUKAN pita hitam — isi khaki jelas + outline tipis 2u;
    // kubah di atas brim terbaca sebagai topi, bukan garis melintang di dahi.
    // Brim duduk TINGGI (yb = crown+0,18*HH, bawah brim ~46u di atas alis)
    // sehingga alis tetap DI WAJAH (D2: capHat fedora -> ey−14u).
    const yb = crown + 0.18 * HH, ht = 0.42 * HH, wb = 0.30 * W, wt = 0.21 * W;
    const col = o.cap ?? "#6B6046";
    const deg = (a * 180) / Math.PI;
    const dome = R([...sag(yb, wb).reverse(), [cx - wt, yb - ht], [cx + wt, yb - ht]]);
    if (side) {
      // samping: kubah sedikit ke depan + brim miring (depan menunduk)
      const domeS = dome.map(([x, y]) => [x + 4 * u, y] as P2);
      p.shadedFill(domeS, col, mul(col, SH_FELT), light, wt, 0.4);
      p.clip(domeS, () => p.band(R([[cx - wt - 4 * u, yb - 0.10 * HH], [cx + wt + 8 * u, yb - 0.10 * HH]]), "#4a4238", 0.09 * HH, 0.8 * u));
      p.poly(domeS, null, 2.5 * u);
      const [bx, by] = R([[cx + 10 * u, yb + 1 * u]])[0];
      p.ell(bx, by, 0.58 * W, 0.05 * HH, shade(col, 0.92), 2 * u, 0, 360, deg - 8);
    } else {
      p.shadedFill(dome, col, mul(col, SH_FELT), light, wt, 0.4);
      // pita topi (gelap olive-cokelat) di pangkal kubah + center crease
      p.clip(dome, () => p.band(R([[cx - wt - 4 * u, yb - 0.10 * HH], [cx + wt + 4 * u, yb - 0.10 * HH]]), "#4a4238", 0.09 * HH, 0.8 * u));
      p.poly(dome, null, 2.5 * u);
      const [cx0, cy0] = R([[cx, yb - ht + 2 * u]])[0], [cx1, cy1] = R([[cx, yb - ht + 0.12 * HH]])[0];
      p.stroke([[cx0, cy0], [cx1, cy1]], 2 * u, shade(col, 0.65));
      // brim lebar: elips penuh, isi khaki jelas, outline tipis 2u
      const [bx, by] = R([[cx, yb + 1 * u]])[0];
      p.ell(bx, by, 0.58 * W, 0.05 * HH, shade(col, 0.92), 2 * u, 0, 360, deg);
    }
  } else if (o.hat === "hair-short") {
    // HAIR-SHORT (HARTONO, 8 Des 2026) — rambut hitam PENDEK rapi pria
    // ~50-an, beruban di pelipis. Bukan quiff (tidak ada volume menjulang,
    // tidak ada fringe menyapu) dan bukan topi: massa MENEMPEL di kepala
    // (arc kontur ×1,02, tanpa celah — pola quiff), hairline HANYA
    // berombak dangkal (±4u, bukan fringe 17u) dengan belahan samping.
    // Hairline TINGGI (crown+0,16*HH ≈ hc−32u, pola quiff) supaya alis
    // duduk DI WAJAH (D2); titik terendah cut+4u masih ~8u di atas alis.
    // Uban: bercak abu-abu di KEDUA pelipis (ujung hairline), di-clip ke
    // poligon rambut supaya tidak tumpah ke dahi (pola strand quiff v2).
    const cut = crown + 0.16 * HH;
    const keep = (x: number, y: number) => y < cut;
    const n = hp.length, startIdx = Math.max(0, hp.findIndex(([x, y], i) => keep(x, y) && !keep(hp[(i + n - 1) % n][0], hp[(i + n - 1) % n][1])));
    const arc = [...hp.slice(startIdx), ...hp.slice(0, startIdx)].filter(([x, y]) => keep(x, y))
      .map(([x, y]) => [cx + (x - cx) * 1.02, hc + (y - hc) * 1.02] as P2);
    if (arc.length < 3) return;
    // volume pendek: angkat kecil 0,03*HH di tengah atas saja (rambut
    // pendek rapi, bukan quiff) — tanpa angkat, siluet atas terlalu datar
    // dan terbaca peci; dengan angkat besar terbaca quiff Raka.
    const Q = 0.03 * HH, sweep = side ? -1 : facing || 1, peakX = cx + sweep * 0.05 * W;
    for (const pt of arc) {
      const dx = pt[0] - peakX, half = 0.30 * W;
      if (Math.abs(dx) < half) { const c = Math.cos((Math.PI * dx) / (2 * half)); pt[1] -= Q * c * c; }
    }
    // garis rambut BEROMBAK DANGKAL (bukan chord lurus — chord lurus +
    // kubah simetris = peci/topi, forensik D1; bukan fringe dalam —
    // itu quiff). Belahan samping: lekuk kecil di sisi belahan.
    const [x0, y0] = arc[arc.length - 1], [x1, y1] = arc[0];
    const hl: P2[] = [
      [x0, y0 + 2 * u],
      [cx + sweep * 0.30 * W, cut + 4 * u],
      [cx + sweep * 0.12 * W, cut - 1 * u],
      [cx - sweep * 0.08 * W, cut - 1 * u],
      [cx - sweep * 0.24 * W, cut - 3 * u],
      [cx - sweep * 0.34 * W, cut + 1 * u],
      [x1, y1 + 2 * u],
    ];
    for (let i = 0; i < hl.length - 1; i++) {
      const a = hl[i], b = hl[i + 1];
      arc.push(...curve(a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], b, 4).slice(1));
    }
    const col = o.hair ?? "#1f1a16";
    p.shadedFill(arc, col, mul(col, SH_FELT), light, H.a, 0.35);
    p.poly(arc, null, ow);
    // uban + tekstur sisir — SEMUA di-clip ke poligon rambut (tidak boleh
    // keluar ke dahi, pola quiff v2).
    const s = sweep, strandCol = "#4a3f36", greyCol = "#b8b0a4";
    p.clip(arc, () => {
      // uban di pelipis: bercak abu-abu kecil di kedua ujung hairline
      // (tempat rambut memutih duluan pada pria ~50-an) + 2 goresan uban
      // pendek menyapu ke atas dari tiap bercak. v2: bercak v1 (pusat DI
      // hairline, 9u×7u) terpotong clip jadi "tab" abu-abu menempel di tepi
      // dahi — sekarang bercak LEBIH KECIL (7u×5u) dan SEPENUHNYA di dalam
      // massa rambut (cut−9u), terbaca uban di rambut, bukan klip.
      for (const sideS of [-1, 1]) {
        const gx = cx + sideS * 0.38 * W, gy = cut - 9 * u;
        p.ell(gx, gy, 7 * u, 5 * u, greyCol, 0);
        p.stroke([[gx - sideS * 3 * u, gy + 2 * u], [gx - sideS * 1 * u, gy - 4 * u]], 1.3 * u, greyCol);
        p.stroke([[gx + sideS * 1 * u, gy + 2 * u], [gx + sideS * 3 * u, gy - 4 * u]], 1.3 * u, greyCol);
      }
      // belahan samping: goresan pendek di sisi belahan
      p.stroke([[cx - s * 0.10 * W, crown + 0.06 * HH], [cx - s * 0.16 * W, cut - 2 * u]], 1.2 * u, strandCol);
      // 2 strand sisir pendek mengikuti arah sapuan (pendek — rambut pendek)
      p.stroke(curve([cx - s * 18 * u, crown + 0.09 * HH], [cx, crown + 0.08 * HH], [cx + s * 16 * u, cut + 1 * u]), 1.3 * u, strandCol);
      p.stroke(curve([cx - s * 10 * u, crown + 0.14 * HH], [cx + s * 6 * u, crown + 0.12 * HH], [cx + s * 20 * u, cut + 3 * u]), 1.3 * u, strandCol);
    });
  } else if (o.hat === "hair-long") {
    // RAMBUT PANJANG PUTIH (SCHAUSS, foto 04): tergerai sebahu, dahi
    // lebar botak di depan (hairline TINGGI, cut crown+0,10*HH), gelombang
    // lembut, ujung rambut di samping wajah (massa belakang sudah digambar
    // hatBehind). Samping: jambul belakang menjuntai ke bahu.
    const cut = crown + 0.10 * HH;
    const keep = (x: number, y: number) => y < cut;
    const n = hp.length, startIdx = Math.max(0, hp.findIndex(([x, y], i) => keep(x, y) && !keep(hp[(i + n - 1) % n][0], hp[(i + n - 1) % n][1])));
    const arc = [...hp.slice(startIdx), ...hp.slice(0, startIdx)].filter(([x, y]) => keep(x, y))
      .map(([x, y]) => [cx + (x - cx) * 1.02, hc + (y - hc) * 1.02] as P2);
    if (arc.length >= 3) {
      const [x0, y0] = arc[arc.length - 1], [x1, y1] = arc[0];
      const hl: P2[] = [
        [x0, y0 + 2 * u],
        [cx + 0.30 * W, cut + 6 * u],
        [cx + 0.12 * W, cut + 1 * u],
        [cx - 0.10 * W, cut - 2 * u],
        [cx - 0.28 * W, cut + 2 * u],
        [x1, y1 + 2 * u],
      ];
      for (let i = 0; i < hl.length - 1; i++) {
        const a = hl[i], b = hl[i + 1];
        arc.push(...curve(a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], b, 4).slice(1));
      }
      const col = o.hair ?? "#e8e4dc";
      p.shadedFill(arc, col, mul(col, SH_FELT), light, H.a, 0.35);
      p.poly(arc, null, ow);
      const s = side ? -1 : facing || 1;
      p.clip(arc, () => {
        p.stroke(curve([cx - s * 18 * u, crown + 0.08 * HH], [cx, crown + 0.07 * HH], [cx + s * 16 * u, cut + 1 * u]), 1.3 * u, shade(col, 0.7));
        p.stroke(curve([cx - s * 10 * u, crown + 0.13 * HH], [cx + s * 6 * u, crown + 0.11 * HH], [cx + s * 20 * u, cut + 3 * u]), 1.3 * u, shade(col, 0.7));
      });
      if (side) {
        // samping: jambul belakang menjuntai ke bahu (di belakang kepala)
        const lock: P2[] = [
          [cx - 0.42 * W, crown + 0.10 * HH], [cx - 0.30 * W, crown + 0.05 * HH],
          [cx - 0.28 * W, hc + 0.55 * HH], [cx - 0.42 * W, hc + 0.62 * HH],
          [cx - 0.52 * W, hc + 0.30 * HH],
        ];
        p.shadedFill(lock, col, mul(col, SH_FELT), light, 0.3 * W, 0.35);
        p.poly(lock, null, 2.5 * u);
      }
    }
  } else if (o.hat === "captain") {
    // TOPI KAPTEN: mahkota putih + pita emas + visor hitam mengkilap.
    // Pola fedora (kubah + pita + brim), warna kapten.
    const yb = crown + 0.18 * HH, ht = 0.40 * HH, wb = 0.30 * W, wt = 0.24 * W;
    const col = o.cap ?? "#f2ede4";
    const brass = o.buttons ?? "#c9a227";
    const deg = (a * 180) / Math.PI;
    const dome = R([...sag(yb, wb).reverse(), [cx - wt, yb - ht], [cx + wt, yb - ht]]);
    p.shadedFill(dome, col, mul(col, SH_FELT), light, wt, 0.4);
    p.clip(dome, () => p.band(R([[cx - wt - 4 * u, yb - 0.10 * HH], [cx + wt + 4 * u, yb - 0.10 * HH]]), brass, 0.09 * HH, 0.8 * u));
    p.poly(dome, null, 2.5 * u);
    if (side) {
      const [bx, by] = R([[cx + 10 * u, yb + 1 * u]])[0];
      p.ell(bx, by, 0.58 * W, 0.05 * HH, "#1a1a1a", 2 * u, 0, 360, deg - 8);
    } else {
      const s = facing || (rnd(seed, 21) < 0.5 ? -1 : 1), [px, py] = R([[cx + s * 4 * u, yb - 7 * u]])[0];
      p.ell(px, py, 32 * u, 0.12 * HH, "#1a1a1a", 2 * u, 0, 180, deg);
      // lencana emas kecil di dahi topi
      const [bx, by] = R([[cx, yb - 0.28 * ht]])[0];
      p.ell(bx, by, 6 * u, 5 * u, brass, 2 * u, 0, 360, deg);
    }
  } else if (o.hat === "bowler") {
    // BOWLER (Video 92, Charles Fey 1895): low round dome + flat brim,
    // dark brown-black felt with a darker band — NOT a tall tophat.
    const yb = crown + 0.18 * HH, ht = 0.38 * HH, wb = 0.34 * W, wt = 0.30 * W, col = "#2e2620";
    const dome = R([...sag(yb, wb).reverse(), [cx - wt, yb - ht], [cx + wt, yb - ht]]);
    p.shadedFill(dome, col, mul(col, SH_FELT), light, wt, 0.4);
    p.clip(dome, () => p.band(R([[cx - wt - 4 * u, yb - 0.12 * HH], [cx + wt + 4 * u, yb - 0.12 * HH]]), "#1a1512", 0.1 * HH, 0.8 * u));
    p.poly(dome, null, ow);
    const [bx, by] = R([[cx, yb + 1 * u]])[0];
    p.ell(bx, by, 0.5 * W, 0.05 * HH, "#241f1a", ow, 0, 360, (a * 180) / Math.PI);
  } else if (o.hat === "tophat") {
    const yb = crown + 0.22 * HH, ht = 0.8 * HH, wb = 0.31 * W, wt = 0.33 * W, col = "#2e2a36";
    const body = R([...sag(yb, wb).reverse(), [cx - wt, yb - ht], [cx + wt, yb - ht]]);
    p.shadedFill(body, col, mul(col, SH_FELT), light, wt, 0.4);
    p.clip(body, () => p.band(R([[cx - wt - 4 * u, yb - 0.13 * HH], [cx + wt + 4 * u, yb - 0.13 * HH]]), shade(o.jacket, 0.9), 0.14 * HH, 0.8 * u));
    p.poly(body, null, ow);
    const [bx, by] = R([[cx, yb + 1 * u]])[0];
    p.ell(bx, by, 0.45 * W, 0.05 * HH, "#1d1b22", ow, 0, 360, (a * 180) / Math.PI);
  } else if (o.hat === "straw") {
    // straw hat (LEO): wide flat brim + low dome, tan straw with a darker band
    const yb = crown + 0.18 * HH, col = "#d9b96a";
    const dome = R([...sag(yb, 0.30 * W).reverse(), [cx - 0.30 * W, yb - 0.42 * HH], [cx + 0.30 * W, yb - 0.42 * HH]]);
    p.shadedFill(dome, col, mul(col, SH_FELT), light, 0.30 * W, 0.4);
    p.clip(dome, () => p.band(R([[cx - 0.30 * W - 4 * u, yb - 0.10 * HH], [cx + 0.30 * W + 4 * u, yb - 0.10 * HH]]), "#8a6a3a", 0.09 * HH, 0.8 * u));
    p.poly(dome, null, ow);
    const [bx, by] = R([[cx, yb + 1 * u]])[0];
    p.ell(bx, by, 0.52 * W, 0.06 * HH, shade(col, 0.92), ow, 0, 360, (a * 180) / Math.PI);
  } else if (o.hat === "bonnet") {
    const [bx, by] = R([[cx + (side ? 6 * u : 0), crown + 0.16 * HH]])[0];
    p.arc(bx, by, 0.5 * W, 0.2 * HH, 200, 340, 7 * u, BONNET_BRIM);
    p.arc(bx, by, 0.5 * W + 3.5 * u, 0.2 * HH + 3.5 * u, 200, 340, 1.2 * u);
    const cy = hc + H.b * 0.98;
    p.stroke([[cx - 14 * u, cy - 4 * u], [cx, cy + 2 * u], [cx + 14 * u, cy - 4 * u]], 2 * u, BONNET_BRIM);
  }
};

// ---------------- bodies ----------------
export type Arms = [P2[], P2[]];
/** held prop; for the hammer the number is the strike 0 (raised) .. 1 (struck); same for the knife (chopping);
 *  for the crank the number is the turn phase 0..1 (one full revolution) — the hand circles
 *  around a pivot in front of the shoulder, matching the 3D crank arm (Video 18, Nancy Johnson).
 *  Tunguska additions: "paper" (a broadsheet newspaper held up to read), "notebook" (a
 *  scientist's field notebook held open), "chest" (a hand pressed to his own shirt — heat). */
export type Prop = null | "icecream" | "shako" | "paper" | "notebook" | "chest" | "write" | "magnifier" | ["hammer", number] | ["knife", number] | ["crank", number];

/** HEAD 35% (kit stickman 2.5D, 5 Des 2026): head height = HH, total height =
 *  (1+torso+legs)*HH, so the head fraction is 1/(1+torso+legs). 35% needs
 *  torso+legs ≈ 1.86 — adult/stout were 2.5/2.47 (28.6%/28.8%); kid was
 *  already 1.85 (35.1%). Bigger head = more readable face; the world height
 *  stays 2.16 m (the tier scales the card), only the proportions change. */
const BUILD: Record<Build, { a: number; torso: number; legs: number; tw: number }> = {
  adult: { a: 118, torso: 0.85, legs: 1.0, tw: 0.8 },
  stout: { a: 118, torso: 0.9, legs: 0.98, tw: 0.92 },
  kid: { a: 112, torso: 0.85, legs: 1.0, tw: 0.72 },
};

export type FrontOpts = {
  phase?: number; expr?: Expr; mode?: "march" | "stroll" | "stand" | "sit" | "fall"; look?: number; blink?: boolean | number; lift?: number;
  /** LIP-SYNC (Video 91, Kondo 6 Des 2026 ~14:15 WIB — KARAKTER HARUS
   *  BERBICARA): 0 = mulut tertutup (ekspresi biasa); >0 = karakter sedang
   *  bicara, mulut "O" terbuka sebesar talk (0..1, 4,2 Hz dari cast.ts).
   *  Karakter yang tidak bicara HARUS talk=0 (mulut tertutup). */
  talk?: number;
  /** 3-VIDEO colour-change: warna kepala menimpa skin (mis. ungu saat marah) */
  headTint?: string;
  prop?: Prop; tilt?: number; headTilt?: number; wave?: number;
  /** canvas angle the key light comes FROM (painted crescent + thick outline side) */
  light?: number; facing?: -1 | 0 | 1; seed?: number;
  /** parachute harness: two tan shoulder straps + a chest strap (D.B. Cooper wears his
   *  parachute from the handover on — the hook is a flash-forward of the jump) */
  pack?: boolean;
};

const footStroke = (p: Pen, a: P2, b: P2, w: number, col: string) => {
  if (col !== INK) p.stroke([a, b], w + 3, INK);
  p.stroke([a, b], w, col);
};

/** sandal (HARTONO): sol gelap + kaki telanjang di atasnya + satu tali
 *  melintang di punggung kaki — terbaca sandal, bukan sepatu. a->b = arah
 *  kaki (ujung ke depan). Sol sedikit lebih panjang dari kaki supaya tepi
 *  sol kelihatan; tali digambar dengan rim INK supaya tidak menyatu. */
const footSandal = (p: Pen, a: P2, b: P2, w: number, skin: string) => {
  p.stroke([a, b], w + 3, INK);
  p.stroke([a, b], w, "#4a3423"); // sol sandal gelap
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  const a2: P2 = [a[0] + dx * 0.1, a[1] + dy * 0.1], b2: P2 = [b[0] - dx * 0.08, b[1] - dy * 0.08];
  p.stroke([a2, b2], w - 2.5, skin); // kaki telanjang di atas sol
  const mx = (a2[0] + b2[0]) / 2, my = (a2[1] + b2[1]) / 2; // tali melintang
  p.stroke([[mx - nx * (w / 2 + 1), my - ny * (w / 2 + 1)], [mx + nx * (w / 2 + 1), my + ny * (w / 2 + 1)]], 5.2, INK);
  p.stroke([[mx - nx * (w / 2 + 1), my - ny * (w / 2 + 1)], [mx + nx * (w / 2 + 1), my + ny * (w / 2 + 1)]], 3.2, "#6b4a2f");
};
/** kaki: sandal bila o.sandals, sepatu/boots biasa bila tidak. */
const foot = (p: Pen, o: Outfit, skin: string, a: P2, b: P2, w: number, col: string) => {
  if (o.sandals) footSandal(p, a, b, w, skin);
  else footStroke(p, a, b, w, col);
};

/** motif batik (HARTONO): kisi BERATURAN wajik kecil + titik tengah,
 *  dipanggil di dalam clip torso (clip yang memanggil sudah aktif) —
 *  keteraturan inilah yang membuatnya terbaca batik, bukan noda acak.
 *  x0..x1, y0..y1 = kotak pembatas torso. */
const batikGrid = (p: Pen, x0: number, y0: number, x1: number, y1: number, u: number, col: string) => {
  const sx = 18 * u, sy = 20 * u;
  let row = 0;
  for (let y = y0; y <= y1; y += sy, row++) {
    const off = (row % 2 ? 0.5 : 0) * sx;
    for (let x = x0 + off; x <= x1; x += sx) {
      p.stroke([[x, y - 2.6 * u], [x + 2.6 * u, y], [x, y + 2.6 * u], [x - 2.6 * u, y], [x, y - 2.6 * u]], 1.2 * u, col);
      p.dot(x, y, 1.1 * u, col);
    }
  }
};
/** garis tepi bawah kemeja batik: dua garis + deret wajik di antaranya.
 *  Garis pakai warna motif (krem) — garis gelap v1 tenggelam di bayangan
 *  bawah torso (apply298 core shadow) dan tak terbaca di still. */
const batikHem = (p: Pen, tcx: number, y: number, halfW: number, u: number, col: string) => {
  p.stroke([[tcx - halfW, y], [tcx + halfW, y]], 1.8 * u, col);
  p.stroke([[tcx - halfW, y + 7 * u], [tcx + halfW, y + 7 * u]], 1.8 * u, col);
  for (let x = tcx - halfW + 8 * u; x <= tcx + halfW - 8 * u; x += 16 * u)
    p.stroke([[x, y + 1 * u], [x + 2.4 * u, y + 3.5 * u], [x, y + 6 * u], [x - 2.4 * u, y + 3.5 * u], [x, y + 1 * u]], 1.2 * u, col);
};

export const bodyFront = (p: Pen, o: Outfit, opts: FrontOpts) => {
  const { phase = 0, expr = "neutral", mode = "march", look = 0, blink = false, lift = 60, prop = null, tilt = 0, headTilt = 0, wave,
    light = DEF_LIGHT, facing = 0, seed = 1, pack = false, headTint, talk = 0 } = opts;
  const Bd = BUILD[o.build ?? "adult"], skin = o.skin ?? SKIN, two = Math.PI * 2, lid = lidOf(blink);
  const H = headBlob(seed, Bd.a, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const tall = (1 + Bd.torso + Bd.legs) * HH, sole = 975;
  // body bob 5 % (march) / 3 % (stroll) of the height, lowest at contact (phase 0 and 0.5)
  // MOVING HOLD (5 Des 2026): stand BREATHES — phase is breathing time (f/66.7 =
  // 0.45 Hz, kit stickman 2.5D) here, so a standing character is never truly
  // still like a sticker. (5 Des 2026 ~20:08 WIB, Kondo: HARUS HIDUP — napas
  // diperkuat 0.004 -> 0.006 tall supaya terbaca di frame berurutan.)
  const bob = mode === "march" ? 0.025 * tall * Math.cos(2 * two * phase) : mode === "stroll" ? 0.015 * tall * Math.cos(2 * two * phase) : mode === "stand" ? 0.006 * tall * Math.sin(two * phase) : 0;
  // SIT (Video 90 v2, root fix 6 Des 2026): a seated adult sits ON a chair —
  // hips at seat height (~0.46 m), torso upright above it, head centre ~1.10 m,
  // crown ~1.34 m (like a real seated adult). The v1 value (sole - 0.2*HH)
  // squashed the figure onto the floor (head centre 0.74 m, BELOW the 0.80 m
  // desk top), so from any desk camera only the head cleared the desk edge.
  const torsoBot = mode === "sit" ? sole - 0.95 * HH : sole - Bd.legs * HH + bob;
  const chin = torsoBot - Bd.torso * HH, hc = chin - H.b, crown = hc - H.b, hipY = torsoBot - 0.12 * HH;
  const thick = thickAngle(light), ow = 5 * u;
  const legCol = mix(o.pants, INK, 0.55), armCol = mix(o.jacket, INK, 0.5), footCol = o.boots;
  const legW = 5.8 * u, footW = 7.5 * u;
  // ---- legs + feet (not rotated) ----
  p.rot = null;
  if (mode === "sit") {
    for (const side of [-1, 1]) {
      // seated thigh: hip and knee nearly level (a real seated leg), not
      // sloping steeply down to the floor (v1 knee was 0.2*HH below the hip).
      const h: P2 = [300 + side * 15 * u, hipY], k: P2 = [300 + side * 36 * u, hipY + 0.05 * HH], f: P2 = [300 + side * 44 * u, sole - 8 * u];
      p.stroke(curve(h, k, f), legW, legCol);
      foot(p, o, skin, [f[0] - side * 2 * u, f[1]], [f[0] + side * 12 * u, f[1] - 5 * u], footW, footCol);
    }
  } else if (mode === "fall") {
    const legs: [P2, P2, P2][] = [
      [[300 - 15 * u, hipY], [300 - 46 * u, hipY + 0.5 * HH], [300 - 70 * u, hipY + 0.72 * HH]],
      [[300 + 15 * u, hipY], [300 + 50 * u, hipY + 0.45 * HH], [300 + 76 * u, hipY + 0.22 * HH]],
    ];
    legs.forEach(([h, k, f], i) => {
      p.stroke(curve(h, k, f), legW, legCol);
      foot(p, o, skin, f, [f[0] + (i ? 14 : -14) * u, f[1] + (i ? -6 : 4) * u], footW, footCol);
    });
  } else if (o.dress) {
    for (const side of [-1, 1]) {
      const fx = 300 + side * 12 * u, fy = sole - 4 * u;
      p.stroke([[fx, sole - 0.4 * HH], [fx + side * u, fy]], legW, legCol);
      foot(p, o, skin, [fx - side * 3 * u, fy], [fx + side * 12 * u, fy + u], footW, footCol);
    }
  } else {
    const L = mode === "march" ? lift * 1.25 : mode === "stroll" ? lift * 0.55 : 0;
    for (const [side, ph] of [[-1, 0], [1, 0.5]] as const) {
      const up = Math.max(0, Math.sin(two * (phase + ph))) * L;
      const hx = 300 + side * 15 * u, fx = 300 + side * 22 * u, fy = sole - 4 * u - up;
      const k: P2 = [(hx + fx) / 2 + side * (1.5 * u + up * 0.16), (hipY + fy) / 2 - up * 0.08];
      p.stroke(curve([hx, hipY], k, [fx, fy]), legW, legCol);
      foot(p, o, skin, [fx - side * 3 * u, fy], [fx + side * 13 * u, fy + 0.5 * u], footW, footCol);
      if (o.shine) p.ell(fx + side * 9 * u, fy - 2.5 * u, 4 * u, 1.8 * u, "rgba(255,255,255,0.55)", 0);
    }
  }
  // ---- upper body: rotates about the hips (tilt + a small weight-shift sway on every step) ----
  // MOVING HOLD (kit stickman 2.5D): stand sways ±1.0° (≈±5 px at the head) —
  // the body never hangs perfectly still.
  const sway = mode === "march" ? 1.6 * Math.sin(two * phase) : mode === "stroll" ? 1.0 * Math.sin(two * phase) : mode === "stand" ? 1.0 * Math.sin(two * phase + 0.5) : 0;
  const A = tilt + sway;
  p.rot = A ? [rad(A), 300, hipY] : null;
  const dress = !!o.dress && mode !== "sit" && mode !== "fall";
  const T: Blob = { a: ((Bd.tw / 2) * W) / 1.06, b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.6, egg: o.build === "stout" ? 0.17 : 0.12,
    asym: 0.04 * facing, rot: 0, noise: 0.002, seed: seed + 7 };
  const tcx = 300 + 3 * u * facing, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const sh = (side: number): P2 => [tcx + side * 0.85 * T.a, chin + 0.12 * HH];
  const hang = (side: number, fwd: number): [P2, P2, P2] => {
    const S = sh(side), ex = tcx + side * (1.12 * T.a + 4 * u);
    const hx = ex + side * 3 * u - side * 6 * u * Math.max(0, fwd) + side * 4 * u * Math.max(0, -fwd);
    return [S, [ex, S[1] + 0.48 * HH], [hx, chin + 1.04 * HH - Math.abs(fwd) * 9 * u]];
  };
  const sw = mode === "march" || mode === "stroll" ? Math.sin(two * phase) : 0;
  // rifle at the order: butt by the right hip, held by the hanging right hand, muzzle past the crown
  const R0: P2 = [300 + 47 * u, torsoBot + 0.12 * HH], R1: P2 = [300 + 64 * u, crown - 0.32 * HH];
  const rifle = !!o.rifle && (mode === "march" || mode === "stand" || mode === "stroll");
  type Arm = { pts: [P2, P2, P2]; front: boolean };
  const arms: Arm[] = [];
  // SIT arms (Video 90 v2): normally both hands rest in the lap. With prop
  // "write" (S2 NELSON) / "magnifier" (S4 AUDITOR) the RIGHT arm reaches
  // down-forward to the desk instead — the hand lands on the camera ray
  // through the check / magnifier handle, so in the frame the pen tip touches
  // the check and the hand grips the magnifier handle (screen-space contact;
  // hand design coords calibrated against the S2/S4 mid-shot cameras, see
  // cast.ts). The reaching arm is front:true (drawn over the torso).
  if (mode === "sit") {
    for (const side of [-1, 1]) {
      if (side === 1 && (prop === "write" || prop === "magnifier")) {
        // v2d: "write" hand y 744 -> 630. The v2 hand sat on the camera ray
        // through the check CENTRE, so in the frame it was exactly behind the
        // opaque check card (closer to the camera) — the hand + pen were
        // invisible, only the arm showed. The check's raised north edge is at
        // screen y ~700 (f200); at dy=630 the hand lands ~11 px ABOVE that edge
        // across the whole push-in (f130/f280) and the pen tip lands exactly on
        // the edge — hand + pen visible, pen reads as touching the paper.
        // (Probe: checks/probe-hand.cjs — hand dy=630 -> (459,688), pen tip
        // (448,700), north edge at x=448 is y~700.)
        // v2d: "magnifier" hand x tcx+51 -> tcx+69. The v2 hand sat exactly
        // on the handle's centre line, so the opaque handle (on the Fx card
        // in front of the character plane) covered the hand dot entirely —
        // the grip was invisible. +18 design units puts the hand dot just
        // right of the handle's edge, reading as a grip (probe: hand
        // (427,746) vs handle centre (413,750), handle half-width ~10 px).
        const hand: P2 = prop === "write" ? [tcx + 113, 630] : [tcx + 69, 720];
        const S1 = sh(1);
        arms.push({ pts: [S1, [(S1[0] + hand[0]) / 2 + 10 * u, (S1[1] + hand[1]) / 2], hand], front: true });
      } else {
        arms.push({ pts: [sh(side), [tcx + side * (1.1 * T.a + 6 * u), sh(side)[1] + 0.4 * HH], [tcx + side * (1.2 * T.a + 10 * u), torsoBot + 0.04 * HH]], front: false });
      }
    }
  } else if (mode === "fall") for (const side of [-1, 1]) arms.push({ pts: [sh(side), [tcx + side * (1.15 * T.a + 12 * u), sh(side)[1] - 0.25 * HH], [tcx + side * (1.3 * T.a + 24 * u), sh(side)[1] - 0.68 * HH]], front: false });
  else {
    arms.push({ pts: prop === "shako" ? hang(-1, 0) : hang(-1, -sw), front: false });
    if (rifle) {
      const G = lerp2(R0, R1, 0.1);
      arms.push({ pts: [sh(1), [tcx + 1.12 * T.a + 5 * u, sh(1)[1] + 0.45 * HH], G], front: false });
    } else if (wave !== undefined) {
      const S = sh(1);
      arms.push({ pts: [S, [tcx + 1.1 * T.a + 10 * u + 3 * u * wave, S[1] - 0.22 * HH], [tcx + 1.18 * T.a + 16 * u + 12 * u * wave, S[1] - 0.6 * HH]], front: false });
    } else if (prop === "icecream") {
      const S = sh(1);
      arms.push({ pts: [S, [tcx + 1.05 * T.a + 4 * u, S[1] + 0.45 * HH], [tcx + 0.5 * T.a, S[1] + 0.4 * HH]], front: true });
    } else if (prop === "paper") {
      // reading a newspaper: the hand holds the sheet up in front of the chest
      const S = sh(1);
      arms.push({ pts: [S, [tcx + 1.05 * T.a + 4 * u, S[1] + 0.3 * HH], [tcx + 0.45 * T.a, S[1] + 0.28 * HH]], front: true });
    } else if (prop === "notebook") {
      // a scientist's notebook held open in one hand, down at waist height
      const S = sh(1);
      arms.push({ pts: [S, [tcx + 1.1 * T.a + 6 * u, S[1] + 0.5 * HH], [tcx + 0.9 * T.a, S[1] + 0.62 * HH]], front: true });
    } else if (prop === "write") {
      // POINT (standing — S1/S2/S3/S7 CAPTAIN): the right arm reaches OUT
      // to the side, hand raised to shoulder height, pointing at the thing
      // beside/behind him (S1: the giant bulb). FIX (7 Des): v1 standing
      // "write" fell through to hang() — the point was INVISIBLE in the
      // S1 hook still (both arms hanging). The reach exists only in sit mode.
      const S = sh(1);
      arms.push({ pts: [S, [tcx + 1.1 * T.a + 6 * u, S[1] - 0.12 * HH], [tcx + 1.55 * T.a + 16 * u, S[1] - 0.28 * HH]], front: true });
    } else if (prop === "chest") {
      // clutching his own shirt (heat): the hand presses flat on the chest
      const S = sh(1);
      arms.push({ pts: [S, [tcx + 0.9 * T.a, S[1] + 0.35 * HH], [tcx + 0.15 * T.a, S[1] + 0.3 * HH]], front: true });
    } else if (Array.isArray(prop)) {
      const S = sh(1);
      if (prop[0] === "crank") {
        // turning a crank: the hand circles around a pivot in front of the shoulder,
        // one full revolution per phase 0..1 — matches the 3D crank arm on the bucket
        const px = tcx + 1.35 * T.a, py = S[1] + 0.15 * HH, rr = 0.32 * HH;
        const ang = two * (prop[1] % 1);
        const Hd: P2 = [px + Math.cos(ang) * rr, py + Math.sin(ang) * rr];
        const E = lerp2(S, Hd, 0.55);
        arms.push({ pts: [S, E, Hd], front: true });
      } else {
        const k = clamp(prop[1], 0, 1);
        const E = lerp2([tcx + 1.1 * T.a + 10 * u, S[1] - 0.15 * HH], [tcx + 1.2 * T.a + 10 * u, S[1] + 0.3 * HH], k);
        const Hd = lerp2([tcx + 1.15 * T.a + 14 * u, S[1] - 0.55 * HH], [tcx + 1.45 * T.a + 22 * u, S[1] + 0.35 * HH], k);
        arms.push({ pts: [S, E, Hd], front: true });
      }
    } else arms.push({ pts: hang(1, sw), front: false });
  }
  const drawArm = (a: Arm) => { p.stroke(curve(a.pts[0], a.pts[1], a.pts[2]), 5.2 * u, armCol); p.dot(a.pts[2][0], a.pts[2][1], 5.5 * u); };
  // behind the body: rifle, sword, arms
  if (rifle) {
    p.band([R0, R1], "#7a4b2a", 5 * u, 1.5 * u, "round");
    p.band([lerp2(R0, R1, 0.6), R1], "#8d949c", 2.4 * u, 1.2 * u, "round");
  }
  if (o.sword && mode !== "sit") {
    const s0: P2 = [tcx - 0.75 * T.a, torsoBot - 0.2 * HH];
    p.band([s0, [s0[0] - Math.sin(rad(25)) * 0.8 * HH, s0[1] + Math.cos(rad(25)) * 0.8 * HH]], "#c9ccd2", 3 * u, 1.2 * u, "round");
  }
  for (const a of arms) if (!a.front) drawArm(a);
  // torso / dress: shaded fill -> clothing clipped to it -> thick-thin ink ring
  if (dress) {
    const D: Blob = { a: 0.5 * W * 0.98, b: 0.5 * ((sole - 0.35 * HH) - (chin - 0.2 * HH)), nTop: 2.0, nBot: 3.0, egg: 0.35, asym: 0.03 * facing, rot: 0, noise: 0.002, seed: seed + 9 };
    const dp = blobPts(300, sole - 0.35 * HH - D.b, D);
    p.gradFill(dp, o.dress!, mul(o.dress!, SH_CLOTH), light);
    p.inkRing(dp, ow, thick);
    const Sw: Blob = { a: 0.37 * W, b: 0.3 * HH, nTop: 2.2, nBot: 2.4, egg: 0.1, asym: 0, rot: 0, noise: 0.002, seed: seed + 8 };
    const sp = blobPts(300, chin + 0.12 * HH, Sw);
    p.gradFill(sp, o.jacket, mul(o.jacket, SH_CLOTH), light);
    p.rimLight(sp, light, 2.2 * u, ow * 0.9, thick, o.jacket);
    p.inkRing(sp, ow * 0.9, thick);
  } else {
    p.gradFill(tp, o.jacket, jacketShadow(o), light);
    p.clip(tp, () => {
      if (o.belt) {
        for (const s of [-1, 1]) p.band([[tcx - s * 0.75 * T.a, chin - 0.05 * HH], [tcx + s * 0.8 * T.a, torsoBot - 0.1 * HH]], o.belt!, 5.5 * u, 1.8 * u);
        const xc = tcx + 0.025 * T.a, yc = chin - 0.05 * HH + (torsoBot - 0.1 * HH - (chin - 0.05 * HH)) * (0.75 / 1.55);
        p.poly([[xc - 3.5 * u, yc - 3.5 * u], [xc + 3.5 * u, yc - 3.5 * u], [xc + 3.5 * u, yc + 3.5 * u], [xc - 3.5 * u, yc + 3.5 * u]], "#d9dde0", 1.5 * u);
      }
      if (o.sash) p.band([[tcx - 1.3 * T.a, torsoBot - 0.32 * HH], [tcx + 1.3 * T.a, torsoBot - 0.32 * HH]], o.sash, 0.13 * HH, 1.8 * u);
      if (o.batik) {
        // BATIK (HARTONO, 8 Des 2026): kemeja batik cokelat-krem — motif
        // wajik krem BERATURAN di seluruh badan (kisi, bukan noda acak) +
        // kerah kecil + placket + 3 kancing gelap + garis tepi bawah.
        // Motif digambar di dalam clip torso: tidak keluar dari siluet.
        const motif = o.batik, dark = shade(o.jacket, 0.7);
        batikGrid(p, tcx - 0.8 * T.a, chin + 0.12 * HH, tcx + 0.8 * T.a, torsoBot - 0.12 * HH, u, motif);
        // kerah: dua segitiga kecil di leher
        p.poly([[tcx - 11 * u, chin + 0.02 * HH], [tcx - 1 * u, chin + 0.10 * HH], [tcx - 8 * u, chin + 0.11 * HH]], shade(o.jacket, 0.72), 1.4 * u);
        p.poly([[tcx + 11 * u, chin + 0.02 * HH], [tcx + 1 * u, chin + 0.10 * HH], [tcx + 8 * u, chin + 0.11 * HH]], shade(o.jacket, 0.72), 1.4 * u);
        // placket tengah + 3 kancing gelap
        p.stroke([[tcx, chin + 0.08 * HH], [tcx, chin + 0.58 * HH]], 1.6 * u, dark);
        for (const yy of [chin + 0.18 * HH, chin + 0.34 * HH, chin + 0.50 * HH]) {
          p.dot(tcx, yy, 3 * u, INK);
          p.dot(tcx, yy, 2.2 * u, "#3a2e24");
        }
        // garis tepi bawah
        batikHem(p, tcx, torsoBot - 0.14 * HH, 0.8 * T.a, u, motif);
      } else if (o.scarf) {
        // TOMMY UTAMA (jaket lapangan): kemeja krem V + lapel + syal rust +
        // saku dada + 2 kancing kuningan — di dalam clip torso, tidak keluar
        // dari siluet badan. Kancing generik 4-baris TIDAK dipakai bila syal
        // disetel (pola RAKA: tie). Syal = aksen kontras hangat + penanda
        // storyteller; serasi dengan dasi burgundy Raka (duo).
        const shirt = o.shirt ?? "#f2e8d5", scarf = o.scarf, lapel = shade(o.jacket, 0.82);
        // kemeja: segitiga V dari kerah ke tengah dada
        p.poly([[tcx - 13 * u, chin + 0.02 * HH], [tcx + 13 * u, chin + 0.02 * HH], [tcx + 3 * u, chin + 0.48 * HH]], shirt, 0);
        // lapel: dua segitiga membingkai V kemeja
        p.poly([[tcx - 13 * u, chin + 0.02 * HH], [tcx - 2 * u, chin + 0.10 * HH], [tcx - 9 * u, chin + 0.30 * HH], [tcx - 16 * u, chin + 0.16 * HH]], lapel, 1.6 * u);
        p.poly([[tcx + 13 * u, chin + 0.02 * HH], [tcx + 2 * u, chin + 0.10 * HH], [tcx + 9 * u, chin + 0.30 * HH], [tcx + 16 * u, chin + 0.16 * HH]], lapel, 1.6 * u);
        // SYAL v3 (7 Des 2026 — Kondo: "syal terbaca seperti pita datar"):
        // v2 = band HORIZONTAL LURUS + ujung persegi sempit di atas V kemeja
        // = batang/pita. Sekarang LILITAN sungguhan: (a) band melengkung
        // (sag di tengah — kain lembut melingkar di leher, bukan penggaris);
        // (b) 3 garis lipatan diagonal; (c) simpul bulat di sisi kanan tempat
        // lilitan bersilangan. Ujung menjuntai digambar terpisah SETELAH saku.
        const sc = shade(scarf, 0.65);
        const wrap = curve([tcx - 0.55 * T.a, chin + 0.03 * HH], [tcx, chin + 0.10 * HH], [tcx + 0.55 * T.a, chin + 0.03 * HH], 12);
        p.band(wrap, scarf, 0.07 * HH, 1.6 * u);
        for (const fx of [-0.30, 0, 0.30]) {
          const fx0 = tcx + fx * T.a, fy0 = chin + 0.045 * HH;
          p.stroke([[fx0 - 3 * u, fy0], [fx0 + 3 * u, fy0 + 0.035 * HH]], 1.4 * u, sc);
        }
        p.ell(tcx + 0.30 * T.a, chin + 0.075 * HH, 7 * u, 5 * u, scarf, 1.6 * u);
        p.stroke([[tcx + 0.30 * T.a - 4 * u, chin + 0.06 * HH], [tcx + 0.30 * T.a + 4 * u, chin + 0.09 * HH]], 1.3 * u, sc);
        // saku dada jaket lapangan: dua saku + garis tutup (flap)
        for (const s of [-1, 1]) {
          p.poly([[tcx + s * 0.30 * T.a, chin + 0.30 * HH], [tcx + s * 0.54 * T.a, chin + 0.30 * HH], [tcx + s * 0.54 * T.a, chin + 0.42 * HH], [tcx + s * 0.30 * T.a, chin + 0.42 * HH]], shade(o.jacket, 0.88), 1.6 * u);
          p.stroke([[tcx + s * 0.30 * T.a, chin + 0.33 * HH], [tcx + s * 0.54 * T.a, chin + 0.33 * HH]], 1.4 * u, shade(o.jacket, 0.7));
        }
        // ujung syal menjuntai (v3): dari simpul ke bawah dada kanan, tepi
        // bergelombang + ujung runcing berponi — digambar SETELAH saku supaya
        // kain menggantung DI ATAS jaket, bukan tersembunyi di balik saku.
        const tx0 = tcx + 0.22 * T.a, tx1 = tcx + 0.36 * T.a, ty0 = chin + 0.09 * HH, ty1 = chin + 0.46 * HH;
        p.poly([
          [tx0, ty0], [tx1, ty0],
          [tx1 + 2 * u, chin + 0.26 * HH], [tx1 - 1 * u, chin + 0.36 * HH],
          [tx1 - 4 * u, ty1], [tx1 - 7 * u, ty1 - 4 * u], [tx1 - 9 * u, ty1],
          [tx0 + 1 * u, chin + 0.34 * HH], [tx0 - 1 * u, chin + 0.22 * HH],
        ], scarf, 1.6 * u);
        p.stroke([[tx0 + 4 * u, chin + 0.16 * HH], [tx0 + 7 * u, chin + 0.32 * HH]], 1.3 * u, sc);
        p.stroke([[tx1 - 4 * u, chin + 0.18 * HH], [tx1 - 6 * u, chin + 0.34 * HH]], 1.3 * u, sc);
        // dua kancing kuningan di bawah dada
        for (const yy of [torsoBot - 0.30 * HH, torsoBot - 0.14 * HH]) {
          p.dot(tcx + 2 * u * facing, yy, 3 * u, INK);
          p.dot(tcx + 2 * u * facing, yy, 2.2 * u, o.buttons ?? shade(o.jacket, 0.7));
        }
      } else for (let i = 0; i < 4; i++) {
        const y = chin + 0.12 * HH + i * 0.2 * HH;
        if (o.sash && Math.abs(y - (torsoBot - 0.32 * HH)) < 0.08 * HH) continue;
        p.dot(tcx + 2 * u * facing, y, 2.2 * u + 0.8 * u, INK); p.dot(tcx + 2 * u * facing, y, 2.2 * u, o.buttons ?? shade(o.jacket, 0.7));
      }
      if (pack) {
        // parachute harness: two tan shoulder straps over the chest + a chest strap
        // (same tan as the world parachute packs, #a8906a)
        for (const s of [-1, 1]) {
          p.band([[tcx + s * 0.42 * T.a, chin + 0.02 * HH], [tcx + s * 0.42 * T.a, torsoBot - 0.12 * HH]], "#a8906a", 6 * u, 1.6 * u);
        }
        p.band([[tcx - 0.45 * T.a, chin + 0.55 * HH], [tcx + 0.45 * T.a, chin + 0.55 * HH]], "#a8906a", 5 * u, 1.6 * u);
      }
    });
    if (o.coat) {
      // MANTEL PANJANG (SCHAUSS/KAPTEN): rok mantel dari pinggang ke
      // lutut — menutupi paha, betis + bot tetap terlihat. Digambar di
      // atas kaki (kaki digambar duluan) dan di bawah lengan depan.
      const skirtTop = torsoBot - 0.12 * HH, skirtBot = sole - 0.52 * HH;
      const sk: P2[] = [
        [tcx - 0.82 * T.a, skirtTop], [tcx + 0.82 * T.a, skirtTop],
        [tcx + 1.04 * T.a, skirtBot], [tcx - 1.04 * T.a, skirtBot],
      ];
      p.gradFill(sk, o.jacket, jacketShadow(o), light);
      p.clip(sk, () => {
        p.stroke([[tcx, skirtTop + 0.04 * HH], [tcx, skirtBot - 0.02 * HH]], 1.8 * u, mix(o.jacket, INK, 0.35));
        for (let i = 0; i < 2; i++) {
          const y = skirtTop + (0.30 + i * 0.32) * (skirtBot - skirtTop);
          p.dot(tcx + 2 * u * facing, y, 2.2 * u, INK);
          p.dot(tcx + 2 * u * facing, y, 1.6 * u, o.buttons ?? shade(o.jacket, 0.7));
        }
      });
      p.rimLight(sk, light, 2.2 * u, ow, thick, o.jacket);
      p.inkRing(sk, ow, thick);
    }
    if (o.sash) { const s = facing || 1; p.poly([[tcx + s * 0.55 * T.a, torsoBot - 0.3 * HH], [tcx + s * 0.75 * T.a, torsoBot + 0.05 * HH], [tcx + s * 0.45 * T.a, torsoBot + 0.02 * HH]], o.sash, 1.6 * u); }
  }
  // D4 (forensik, pola RAKA): lengan depan digambar DULU, baru rim+ring
  // torso — kalau rim+ring digambar dulu, lengan depan memotong pita rim
  // jadi dua segmen (D4). (Cabang dress sudah me-rim `sp` di atas.)
  for (const a of arms) if (a.front) drawArm(a);
  if (!dress) { p.rimLight(tp, light, 2.2 * u, ow, thick, o.jacket); p.inkRing(tp, ow, thick); }
  // in front of the body: hands holding props (lengan sudah digambar di atas)
  for (const a of arms) if (a.front) {
    const [hx, hy] = a.pts[2];
    if (prop === "icecream") {
      p.poly([[hx - 8 * u, hy - 12 * u], [hx + 8 * u, hy - 12 * u], [hx, hy + 7 * u]], "#e0a35a", 1.8 * u);
      p.ell(hx, hy - 19 * u, 11 * u, 10 * u, "#f7c6d9", 2.2 * u);
      p.dot(hx, hy, 5.5 * u);
    } else if (prop === "paper") {
      // a broadsheet newspaper: white sheet with grey text lines, held at chest height
      p.poly([[hx - 22 * u, hy - 30 * u], [hx + 22 * u, hy - 30 * u], [hx + 22 * u, hy + 6 * u], [hx - 22 * u, hy + 6 * u]], "#f4f1ea", 2 * u);
      for (let i = 0; i < 4; i++) p.stroke([[hx - 17 * u, hy - 22 * u + i * 7 * u], [hx + 17 * u, hy - 22 * u + i * 7 * u]], 1.6 * u, "#8a8578");
      p.dot(hx, hy, 5.5 * u);
    } else if (prop === "notebook") {
      // an open field notebook: blue cover, white pages with lines
      p.poly([[hx - 16 * u, hy - 12 * u], [hx + 16 * u, hy - 12 * u], [hx + 16 * u, hy + 12 * u], [hx - 16 * u, hy + 12 * u]], "#3f6fb5", 2 * u);
      p.poly([[hx - 13 * u, hy - 9 * u], [hx + 13 * u, hy - 9 * u], [hx + 13 * u, hy + 9 * u], [hx - 13 * u, hy + 9 * u]], "#f7f2e8", 1.2 * u);
      for (let i = 0; i < 3; i++) p.stroke([[hx - 10 * u, hy - 4 * u + i * 5 * u], [hx + 10 * u, hy - 4 * u + i * 5 * u]], 1.2 * u, "#8a8578");
      p.dot(hx, hy, 5.5 * u);
    } else if (prop === "chest") {
      // no object: the hand just presses the shirt
      p.dot(hx, hy, 5.5 * u);
    } else if (prop === "write") {
      // a pen gripped in the hand, tip down-left onto the check on the desk
      // (the hand sits on the camera ray through the check centre — see cast.ts)
      p.stroke([[hx + 6 * u, hy - 14 * u], [hx - 8 * u, hy + 10 * u]], 4 * u, "#1a1a22");
      p.dot(hx - 8 * u, hy + 10 * u, 3 * u, "#e8c45a");
      p.dot(hx, hy, 5.5 * u);
    } else if (prop === "magnifier") {
      // the hand grips the magnifier handle (a separate Fx card whose handle
      // lands on this hand in screen space) — no object drawn here
      p.dot(hx, hy, 5.5 * u);
    } else if (Array.isArray(prop)) {
      const ang = rad(-70 + 105 * clamp(prop[1], 0, 1));
      const Rh = (pts: P2[]) => rotPts(pts, ang, hx, hy);
      if (prop[0] === "crank") {
        // the hand grips the crank handle: a dark grip dot at the circling hand
        p.dot(hx, hy, 6 * u);
        p.ell(hx, hy, 4.5 * u, 4.5 * u, "#3a3a40", 1.5 * u);
      } else if (prop[0] === "knife") {
        // a kitchen knife: short wooden handle + a tapered steel blade (for cutting meat, not a hammer)
        p.band(Rh([[hx, hy + 12 * u], [hx, hy - 16 * u]]), "#5a3a22", 5 * u, 1.5 * u, "round");
        p.poly(Rh([[hx - 7 * u, hy - 16 * u], [hx + 7 * u, hy - 16 * u], [hx + 3 * u, hy - 52 * u], [hx - 1 * u, hy - 58 * u]]), "#c9ccd2", 2 * u);
        p.dot(hx, hy, 5.5 * u);
      } else {
        p.band(Rh([[hx, hy + 12 * u], [hx, hy - 44 * u]]), "#8a5a34", 5 * u, 1.5 * u, "round");
        p.poly(Rh([[hx - 12 * u, hy - 58 * u], [hx + 20 * u, hy - 58 * u], [hx + 20 * u, hy - 42 * u], [hx - 12 * u, hy - 42 * u]]), "#7d848c", 2.2 * u);
        p.dot(hx, hy, 5.5 * u);
      }
    }
  }
  if (prop === "shako") { // carried by the left hand
    const [hx, hy] = arms[0].pts[2];
    p.poly([[hx - 14 * u, hy + 3 * u], [hx + 14 * u, hy + 3 * u], [hx + 16 * u, hy + 30 * u], [hx - 16 * u, hy + 30 * u]], "#3a3d47", 2.2 * u);
    p.ell(hx, hy + 31 * u, 3.5 * u, 3.5 * u, "#2b7a4b", 1.5 * u);
    p.dot(hx, hy, 5.5 * u);
  }
  // ---- head: rotates with the body, plus its own tilt about the chin ----
  // MOVING HOLD (kit stickman 2.5D): stand head tilts ±2.2° on a slow noise —
  // the head is never locked; the tilt is ADDED to the caller's headTilt.
  const headTiltEff = mode === "stand" ? headTilt + 2.2 * Math.sin(two * phase * 0.7 + 1.3) : headTilt;
  const Ah = A + headTiltEff, [cpx, cpy] = rotAbout([300, chin], rad(A), [300, hipY]);
  p.rot = Ah ? [rad(Ah), 300, chin, cpx - 300, cpy - chin] : null;
  hatBehind(p, o, H, 300, hc, light, thick, ow, false);
  const hp = blobPts(300, hc, H);
  // 3-VIDEO colour-change: headTint (ungu saat marah) menimpa skin kepala.
  const headSkin = headTint ?? skin;
  p.shadedFill(hp, headSkin, mul(headSkin, SH_SKIN), light, H.a);
  p.rimLight(hp, light, 2.2 * u, ow, thick, headSkin);
  p.inkRing(hp, ow, thick);
  hatOn(p, o, hp, H, 300, hc, light, seed, facing, false);
  // D2: topi ber-visor ("cap"/"peaked"/"pickelhaube") = alis ey−14u, bukan
  // brim (brim hanya untuk topi tinggi: shako/tophat/bowler/straw).
  const capHat = o.hat === "cap" || o.hat === "peaked" || o.hat === "pickelhaube" || o.hat === "fedora" || o.hat === "captain";
  const brim = !!o.hat && o.hat !== "hair" && o.hat !== "hair-short" && o.hat !== "hair-long" && o.hat !== "bonnet" && !capHat;
  faceFront(p, 300, hc, W, expr, facing, look, lid, brim, skin, o.moustache, o.build === "stout", !!o.glasses, talk, capHat, !!o.moustacheThin);
  p.rot = null;
};

export type BackOpts = {
  phase?: number; expr?: Expr; mode?: "stand" | "sit";
  /** 0 = punggung penuh ke kamera (tanpa wajah), 1 = kepala menoleh 3/4
   *  penuh ke kamera (wajah terbaca di sisi kanan kepala). Rekonsiliasi
   *  hook-vs-duduk (Kondo 6 Des 2026 ~17:54 WIB): badan menghadap mesin,
   *  kepala menoleh di shot yang butuh wajah (S1/S6b/S8), punggung penuh di
   *  shot tanpa dialog (S2/S11/S14). */
  look?: number; blink?: boolean | number;
  /** LIP-SYNC — sama seperti FrontOpts.talk (Video 91): mulut "O" di wajah
   *  yang menoleh, hanya saat karakter bicara. */
  talk?: number;
  /** 0..1 — lengan kanan terulur ke depan (ke mesin/tombol); reachHand =
   *  titik tangan saat reach=1, dalam design units, dari probe kamera
   *  (sinar kamera -> tombol SPIN memotong bidang kartu JAKE) — lihat
   *  cast.ts REACH_S1 / REACH_S8. */
  reach?: number; reachHand?: P2;
  /** 0..1 — lengan kanan terangkat (bersorak, S11). */
  raise?: number;
  /** 0..1 — kepala menunduk (S12, JAKE pained). */
  bow?: number;
  light?: number; seed?: number;
};

/** BACK VIEW (Video 92 v2, Kondo 6 Des 2026 ~17:54 WIB — GAYA DUDUK HARUS
 *  BAGUS, MENGHADAP BELAKANG): karakter duduk/berdiri dengan PUNGGUNG ke
 *  kamera, menghadap mesin — seperti manusia beneran duduk di mesin slot
 *  (ref casino-gaming-stool.jpg + casino-floor-rows.jpg: pemain duduk
 *  membelakangi kamera, pantat di stool, punggung tegak, lutut menekuk ~90°,
 *  telapak menapak lantai, lengan ke arah panel tombol).
 *  Geometri SAMA PERSIS dengan bodyFront (kepala/torso/kaki di posisi yang
 *  sama — crown duduk 1,34 m, head centre 1,10 m) supaya kontak pantat-stool
 *  + tinggi kepala di brute-force tidak berubah; yang dibalik hanya
 *  gambarnya: punggung jaket (tanpa kancing, ada jahitan tengah + kerah),
 *  belakang kepala (rambut/topi, tanpa wajah) atau wajah 3/4 saat menoleh.
 *  Dipakai JAKE duduk (S1/S2/S4c/S6b/S8/S11/S12/S13/S14) + kerumunan baris
 *  belakang yang berdiri di mesinnya (S2/S11/S13). */
export const bodyBack = (p: Pen, o: Outfit, opts: BackOpts) => {
  const { phase = 0, expr = "neutral", mode = "stand", look = 0, blink = false, talk = 0,
    reach = 0, reachHand, raise = 0, bow = 0, light = DEF_LIGHT, seed = 1 } = opts;
  const Bd = BUILD[o.build ?? "adult"], skin = o.skin ?? SKIN, two = Math.PI * 2, lid = lidOf(blink);
  const H = headBlob(seed, Bd.a, 0), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const tall = (1 + Bd.torso + Bd.legs) * HH, sole = 975;
  const bob = mode === "stand" ? 0.006 * tall * Math.sin(two * phase) : 0;
  const torsoBot = mode === "sit" ? sole - 0.95 * HH : sole - Bd.legs * HH + bob;
  const chin = torsoBot - Bd.torso * HH;
  // BOW (S12): kepala menunduk — seluruh kepala turun, leher menghilang ke
  // balik kerah; dagu tetap (kepala menumpang ke torso, bukan melayang).
  const headDrop = bow * 0.12 * HH, hc = chin - H.b + headDrop, crown = hc - H.b, hipY = torsoBot - 0.12 * HH;
  const thick = thickAngle(light), ow = 5 * u;
  const legCol = mix(o.pants, INK, 0.55), armCol = mix(o.jacket, INK, 0.5), footCol = o.boots;
  const legW = 5.8 * u, footW = 7.5 * u;
  // ---- legs + feet (not rotated) — geometri SAMA dengan bodyFront "sit":
  // paha hampir datar (lutut ~90°), betis turun ke telapak yang menapak
  // lantai. Dari belakang telapak terbaca sebagai tumit pendek (kaki
  // menunjuk menjauh dari kamera), bukan telapak panjang ke depan.
  p.rot = null;
  if (mode === "sit") {
    for (const side of [-1, 1]) {
      const h: P2 = [300 + side * 15 * u, hipY], k: P2 = [300 + side * 36 * u, hipY + 0.05 * HH], f: P2 = [300 + side * 44 * u, sole - 8 * u];
      p.stroke(curve(h, k, f), legW, legCol);
      foot(p, o, skin, [f[0] - side * 2 * u, f[1]], [f[0] + side * 5 * u, f[1] - 2 * u], footW, footCol);
    }
  } else {
    for (const side of [-1, 1]) {
      const hx = 300 + side * 15 * u, fx = 300 + side * 22 * u, fy = sole - 4 * u;
      const k: P2 = [(hx + fx) / 2 + side * 1.5 * u, (hipY + fy) / 2];
      p.stroke(curve([hx, hipY], k, [fx, fy]), legW, legCol);
      foot(p, o, skin, [fx - side * 3 * u, fy], [fx + side * 6 * u, fy - 2 * u], footW, footCol);
    }
  }
  // ---- upper body: same sway as bodyFront stand ----
  const sway = mode === "stand" ? 1.0 * Math.sin(two * phase + 0.5) : 0;
  const A = sway;
  p.rot = A ? [rad(A), 300, hipY] : null;
  const dress = !!o.dress && mode !== "sit";
  const T: Blob = { a: ((Bd.tw / 2) * W) / 1.06, b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.6, egg: o.build === "stout" ? 0.17 : 0.12,
    asym: 0, rot: 0, noise: 0.002, seed: seed + 7 };
  const tcx = 300, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const sh = (side: number): P2 => [tcx + side * 0.85 * T.a, chin + 0.12 * HH];
  const restHand = (side: number): P2 => [tcx + side * (1.2 * T.a + 10 * u), torsoBot + 0.04 * HH];
  // lengan kanan: diam di pangkuan/sisi, atau terulur ke mesin (reach), atau
  // terangkat bersorak (raise) — reach/raise digambar DI ATAS torso (front)
  // supaya terbaca menembus tepi badan ke arah mesin.
  type Arm = { pts: [P2, P2, P2]; front: boolean };
  const arms: Arm[] = [];
  for (const side of [-1, 1]) {
    const S = sh(side), rest = restHand(side);
    let hand = rest, front = false;
    if (side === 1 && (reach > 0 || raise > 0)) {
      const raised: P2 = [tcx + 1.25 * T.a, crown + 0.1 * HH];
      const useReach = reach > 0 && reachHand !== undefined;
      const target = useReach ? reachHand! : raised;
      const k = useReach ? reach : raise;
      hand = lerp2(rest, target, k);
      front = true;
    }
    const mid: P2 = [(S[0] + hand[0]) / 2 + side * 6 * u, (S[1] + hand[1]) / 2];
    arms.push({ pts: [S, mid, hand], front });
  }
  const drawArm = (a: Arm) => { p.stroke(curve(a.pts[0], a.pts[1], a.pts[2]), 5.2 * u, armCol); p.dot(a.pts[2][0], a.pts[2][1], 5.5 * u); };
  for (const a of arms) if (!a.front) drawArm(a);
  // ---- torso BACK: jaket tanpa kancing, jahitan tengah + kerah belakang ----
  const drawTorsoBack = (pts: P2[]) => {
    p.gradFill(pts, o.jacket, jacketShadow(o), light);
    p.clip(pts, () => {
      // jahitan tengah punggung (tipis, gelap) + kerah belakang (pita
      // melengkung di bawah dagu) — penanda punggung, bukan dada.
      p.stroke([[tcx, chin + 0.1 * HH], [tcx, torsoBot - 0.08 * HH]], 2 * u, mix(o.jacket, INK, 0.35));
      p.stroke(curve([tcx - 0.5 * T.a, chin + 0.1 * HH], [tcx, chin + 0.02 * HH], [tcx + 0.5 * T.a, chin + 0.1 * HH]), 3 * u, mix(o.jacket, INK, 0.35));
      if (o.batik) {
        // batik dari belakang: kisi motif + kerah belakang + garis tepi
        const motif = o.batik, dark = shade(o.jacket, 0.7);
        batikGrid(p, tcx - 0.8 * T.a, chin + 0.16 * HH, tcx + 0.8 * T.a, torsoBot - 0.12 * HH, u, motif);
        p.band([[tcx - 0.5 * T.a, chin + 0.13 * HH], [tcx + 0.5 * T.a, chin + 0.13 * HH]], shade(o.jacket, 0.72), 0.05 * HH, 1.6 * u);
        batikHem(p, tcx, torsoBot - 0.14 * HH, 0.8 * T.a, u, motif);
      }
      // syal dari belakang (v3): lilitan melingkar di leher, di bawah kerah
      if (o.scarf) p.band([[tcx - 0.5 * T.a, chin + 0.13 * HH], [tcx + 0.5 * T.a, chin + 0.13 * HH]], o.scarf, 0.05 * HH, 1.6 * u);
      if (o.belt) p.band([[tcx - 0.65 * T.a, chin - 0.05 * HH], [tcx + 0.75 * T.a, torsoBot - 0.1 * HH]], o.belt!, 5.5 * u, 1.8 * u);
      if (o.sash) p.band([[tcx - 1.3 * T.a, torsoBot - 0.32 * HH], [tcx + 1.3 * T.a, torsoBot - 0.32 * HH]], o.sash, 0.13 * HH, 1.8 * u);
    });
    p.rimLight(pts, light, 2.2 * u, ow, thick, o.jacket);
    p.inkRing(pts, ow, thick);
  };
  if (dress) {
    const D: Blob = { a: 0.5 * W * 0.98, b: 0.5 * ((sole - 0.35 * HH) - (chin - 0.2 * HH)), nTop: 2.0, nBot: 3.0, egg: 0.35, asym: 0, rot: 0, noise: 0.002, seed: seed + 9 };
    const dp = blobPts(300, sole - 0.35 * HH - D.b, D);
    p.gradFill(dp, o.dress!, mul(o.dress!, SH_CLOTH), light);
    p.rimLight(dp, light, 2.2 * u, ow, thick, o.dress!);
    p.inkRing(dp, ow, thick);
    const Sw: Blob = { a: 0.37 * W, b: 0.3 * HH, nTop: 2.2, nBot: 2.4, egg: 0.1, asym: 0, rot: 0, noise: 0.002, seed: seed + 8 };
    const sp = blobPts(300, chin + 0.12 * HH, Sw);
    drawTorsoBack(sp);
  } else {
    drawTorsoBack(tp);
  }
  if (o.coat) {
    // mantel panjang dari belakang: rok mantel + jahitan tengah
    const skirtTop = torsoBot - 0.12 * HH, skirtBot = sole - 0.52 * HH;
    const sk: P2[] = [
      [tcx - 0.82 * T.a, skirtTop], [tcx + 0.82 * T.a, skirtTop],
      [tcx + 1.04 * T.a, skirtBot], [tcx - 1.04 * T.a, skirtBot],
    ];
    p.gradFill(sk, o.jacket, jacketShadow(o), light);
    p.clip(sk, () => {
      p.stroke([[tcx, skirtTop + 0.04 * HH], [tcx, skirtBot - 0.02 * HH]], 1.8 * u, mix(o.jacket, INK, 0.35));
    });
    p.rimLight(sk, light, 2.2 * u, ow, thick, o.jacket);
    p.inkRing(sk, ow, thick);
  }
  for (const a of arms) if (a.front) drawArm(a);
  // ---- head (back, or turned 3/4) ----
  p.rot = null;
  const hairCol = o.hair ?? "#3a2a1a";
  const hp = blobPts(300, hc, H);
  if (o.hat === "bonnet") {
    // bonnet dari belakang = tudung menutupi seluruh kepala (tidak ada wajah).
    const bb = blobPts(300, hc - 0.07 * 2 * H.b, { ...H, a: H.a * 1.17, b: H.b * 1.13, asym: 0, egg: 0.04, seed: H.seed + 3 });
    p.shadedFill(bb, BONNET, mul(BONNET, SH_CLOTH), light, H.a * 1.17);
    p.rimLight(bb, light, 2.2 * u, ow * 0.85, thick, BONNET);
    p.inkRing(bb, ow * 0.85, thick);
    p.rot = null;
    return;
  }
  const turned = look > 0.05;
  const headSkin = skin;
  // D2: alis topi-visor ke ey−14u saat menoleh (sama seperti faceFront).
  const capHat = o.hat === "cap" || o.hat === "peaked" || o.hat === "pickelhaube" || o.hat === "fedora" || o.hat === "captain";
  if (turned) {
    p.shadedFill(hp, headSkin, mul(headSkin, SH_SKIN), light, H.a);
  } else {
    p.shadedFill(hp, hairCol, mul(hairCol, SH_FELT), light, H.a, 0.35);
  }
  p.rimLight(hp, light, 2.2 * u, ow, thick, turned ? headSkin : hairCol);
  p.inkRing(hp, ow, thick);
  // rambut belakang: menutupi sisi kiri kepala; bila menoleh, garis rambut
  // (hairline) bergeser ke kanan mengikuti wajah.
  const fx = 300 + look * 26 * u;
  const hxTop = fx - 12 * u, hxBot = fx - 20 * u;
  if (turned) {
    p.clip(hp, () => {
      const g = p.g;
      g.fillStyle = hairCol;
      g.beginPath();
      g.moveTo(hxTop, crown - 30); g.lineTo(hxBot, chin + 30); g.lineTo(-60, chin + 30); g.lineTo(-60, crown - 30);
      g.closePath(); g.fill();
    });
    p.stroke(curve([hxTop, crown - 4], [(hxTop + hxBot) / 2 + 4 * u, hc], [hxBot, chin + 4]), 3 * u, shade(hairCol, 0.7));
  } else {
    // punggung penuh: dua lengkung rambut halus supaya kepala terbaca rambut,
    // bukan bola kulit. v2: ujung lengkung kedua v1 (hc+0,55*HH)
    // jatuh DI BAWAH dagu (dagu = hc+0,5*HH) — garis rambut nyasar ke baju
    // di still back v1. Sekarang ujung di hc+0,40*HH (tetap di kepala).
    p.stroke(curve([300 - 0.55 * H.a, crown + 0.35 * HH], [300 - 0.1 * H.a, hc - 0.1 * HH], [300 + 0.35 * H.a, hc + 0.35 * HH]), 3 * u, shade(hairCol, 0.7));
    p.stroke(curve([300 - 0.4 * H.a, crown + 0.55 * HH], [300 + 0.05 * H.a, hc + 0.1 * HH], [300 + 0.45 * H.a, hc + 0.40 * HH]), 3 * u, shade(hairCol, 0.7));
    if (o.hat === "hair-long") {
      // rambut panjang dari belakang: menjuntai dari belakang kepala ke
      // bahu (di atas mantel) — tanpa inkRing penuh (garis atas melintasi
      // kepala akan terbaca belahan palsu); tepi samping digaris INK.
      const col2 = hairCol;
      const hp2 = rrect(300 - 0.44 * W, hc + 0.10 * HH, 300 + 0.44 * W, chin + 0.72 * HH, 0.18 * W);
      p.gradFill(hp2, col2, mul(col2, SH_FELT), light);
      p.clip(hp2, () => {
        p.stroke(curve([300 - 0.2 * W, hc + 0.3 * HH], [300, hc + 0.35 * HH], [300 + 0.15 * W, chin + 0.4 * HH]), 2.5 * u, shade(col2, 0.7));
        p.stroke(curve([300 + 0.2 * W, hc + 0.35 * HH], [300 + 0.05 * W, hc + 0.4 * HH], [300 - 0.1 * W, chin + 0.5 * HH]), 2.5 * u, shade(col2, 0.7));
      });
      p.stroke([[300 - 0.44 * W, hc + 0.12 * HH], [300 - 0.44 * W, chin + 0.68 * HH]], 2.5 * u, INK);
      p.stroke([[300 + 0.44 * W, hc + 0.12 * HH], [300 + 0.44 * W, chin + 0.68 * HH]], 2.5 * u, INK);
    }
  }
  // ---- topi dari belakang: kubah + tali belakang (cap / peaked) ----
  if (o.hat === "cap" || o.hat === "peaked") {
    const cut = crown + 0.3 * HH;
    const col = o.cap ?? "#5a4a3a";
    const n = hp.length, startIdx = Math.max(0, hp.findIndex(([x, y], i) => y < cut && hp[(i + n - 1) % n][1] >= cut));
    const arc = [...hp.slice(startIdx), ...hp.slice(0, startIdx)].filter(([, y]) => y < cut)
      .map(([x, y]) => [300 + (x - 300) * 1.03, hc + (y - hc) * 1.03] as P2);
    if (arc.length >= 3) p.shadedFill(arc, col, mul(col, SH_FELT), light, H.a, 0.35);
    if (turned) {
      // tali belakang hanya di sisi jauh (kiri); paruh topi mengintip di sisi
      // wajah (kanan) — paruh menunjuk ke arah wajah menoleh.
      p.band([[300 - 0.42 * H.a, cut + 4 * u], [300 - 0.05 * H.a, cut + 4 * u]], shade(col, 0.6), 5 * u, 1.5 * u);
      if (look > 0.3) p.ell(300 + H.a * 0.98, cut - 2 * u, 12 * u, 3.5 * u, "#16171b", 2 * u, 0, 180, -20);
    } else {
      // punggung penuh: tali penyesuai di tengah belakang topi.
      p.band([[300 - 0.42 * H.a, cut + 4 * u], [300 + 0.42 * H.a, cut + 4 * u]], shade(col, 0.6), 5 * u, 1.5 * u);
    }
  }
  if (o.hat === "pickelhaube") {
    // belakang: kubah helm MEMBULAT + duri kuningan (tanpa paruh depan —
    // dari belakang yang terlihat hanya kubah + duri)
    const yb = crown + 0.30 * HH, ht = 0.45 * HH, wt = 0.46 * W;
    const col = o.cap ?? "#1A1A1A";
    const brass = o.buttons ?? "#B08D3E";
    const domePts = ellPts(300, yb, wt, ht, 180, 360);
    p.shadedFill(domePts, col, mul(col, SH_FELT), light, wt, 0.4);
    p.poly(domePts, null, 2.5 * u);
    p.poly([[300 - 4.5 * u, yb - ht + 2 * u], [300 + 4.5 * u, yb - ht + 2 * u], [300, yb - ht - 12 * u]], brass, 2 * u);
    p.dot(300, yb - ht - 12 * u, 2.5 * u, brass);
  }
  if (o.hat === "fedora") {
    // belakang: kubah fedora + pita + brim lebar (tanpa crease — dari
    // belakang yang terlihat hanya kubah + pita + brim)
    const yb = crown + 0.18 * HH, ht = 0.42 * HH, wt = 0.30 * W;
    const col = o.cap ?? "#6B6046";
    const domePts = ellPts(300, yb, wt, ht, 180, 360);
    p.shadedFill(domePts, col, mul(col, SH_FELT), light, wt, 0.4);
    p.clip(domePts, () => p.band([[300 - wt - 4 * u, yb - 0.10 * HH], [300 + wt + 4 * u, yb - 0.10 * HH]], "#4a4238", 0.09 * HH, 0.8 * u));
    p.poly(domePts, null, 2.5 * u);
    p.ell(300, yb + 1 * u, 0.58 * W, 0.05 * HH, shade(col, 0.92), 2 * u, 0, 360, 0);
  }
  if (o.hat === "captain") {
    // topi kapten dari belakang: kubah putih + pita emas + visor hitam
    const yb = crown + 0.18 * HH, ht = 0.40 * HH, wt = 0.30 * W;
    const col = o.cap ?? "#f2ede4";
    const brass = o.buttons ?? "#c9a227";
    const domePts = ellPts(300, yb, wt, ht, 180, 360);
    p.shadedFill(domePts, col, mul(col, SH_FELT), light, wt, 0.4);
    p.clip(domePts, () => p.band([[300 - wt - 4 * u, yb - 0.10 * HH], [300 + wt + 4 * u, yb - 0.10 * HH]], brass, 0.09 * HH, 0.8 * u));
    p.poly(domePts, null, 2.5 * u);
    p.ell(300, yb + 1 * u, 0.58 * W, 0.05 * HH, "#1a1a1a", 2 * u, 0, 360, 0);
  }
  // ---- wajah 3/4 (hanya saat menoleh): mata + alis + mulut bergeser ke sisi
  // kanan kepala; mata jauh (kiri) mengecil (kompresi perspektif). ----
  if (turned) {
    const F = FACE[expr], comp = 1 - 0.3 * look;
    const ex = (expr === "shock" ? 12 : 13) * u, ey = hc;
    for (const side of [-1, 1]) {
      const x = fx + side * ex * comp;
      const kind = eyeKind(F.eye[side > 0 ? 1 : 0], lid);
      eye(p, kind, x, ey, u, side, look, skin);
      const [dI, dO] = F.brow, by = ey - (capHat ? 14 : 20) * u;
      if (kind === "shock" || kind === "shockHalf") p.arc(x, by - 6 * u, 9 * u, 3 * u, 200, 340, 4 * u);
      else taper(p, [x - side * 8.5 * u, by + dI * u], [x + side * 8.5 * u, by + dO * u], 5 * u, 2.5 * u);
    }
    // kacamata bulat (MARCUS, character sheet): lensa mengikuti posisi mata
    // 3/4 yang terkompresi (comp) — bodyBack turned path sebelumnya tidak
    // menggambar kacamata sama sekali, jadi kacamata hilang di shot wajah.
    if (o.glasses) {
      for (const side of [-1, 1]) p.ell(fx + side * ex * comp, ey, 10.5 * u, 10.5 * u, null, 2.6 * u);
      p.stroke([[fx - ex * comp + 10 * u, ey - 2 * u], [fx + ex * comp - 10 * u, ey - 2 * u]], 2.6 * u);
      p.stroke([[fx - ex * comp - 10 * u, ey - 1 * u], [fx - ex * comp - 17 * u, ey - 3 * u]], 2.4 * u);
      p.stroke([[fx + ex * comp + 10 * u, ey - 1 * u], [fx + ex * comp + 17 * u, ey - 3 * u]], 2.4 * u);
    }
    const mx = fx + 6 * u, my = hc + 20 * u;
    if (talk > 0) mouth(p, "O", mx, my, u, 0.5 + 0.9 * talk);
    else mouth(p, F.mouth, mx, my, u);
    if (o.moustache) drawMoustache(p, mx, hc, u, o.moustache, !!o.moustacheThin, false);
  }
  p.rot = null;
};

export type SideOpts = {
  phase?: number; expr?: Expr; mode?: "march" | "stand" | "swing" | "push" | "sit"; blink?: boolean | number; stomp?: number; pose?: number;
  /** LIP-SYNC — sama seperti FrontOpts.talk (Video 91). */
  talk?: number;
  /** 3-VIDEO colour-change: warna kepala menimpa skin (mis. merah saat mulut terbakar) — sama seperti FrontOpts.headTint */
  headTint?: string;
  /** step length as a multiple of 0.8 m (370 units): matches 1.6 m/s at 2 steps/s; scale by the view's foreshortening */
  stride?: number; light?: number; seed?: number;
  /** push mode: where the hands land at pose 1, in final canvas units (e.g. the swing kid's back) */
  hand?: [number, number];
};

/** two-bone leg, knee bending forward (+x) */
const ik = (hip: P2, ank: P2, l1: number, l2: number): P2 => {
  const dx = ank[0] - hip[0], dy = ank[1] - hip[1], d = clamp(Math.hypot(dx, dy), 1, l1 + l2 - 0.01);
  const A = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), k = Math.atan2(dy, dx) - A;
  return [hip[0] + l1 * Math.cos(k), hip[1] + l1 * Math.sin(k)];
};

/** hip height of the seated kid in `swing` mode (design units); swingKid seats the torso bottom on the plank */
const SWING_HIP = 733;

/** side view facing screen-right; march footfalls land at phase 0 (near foot) and 0.5 (far foot), like the front view.
 *  The stance foot is planted: it slides back at exactly the walking speed while the hip rises and falls over it. */
export const bodySide = (p: Pen, o: Outfit, opts: SideOpts) => {
  const { phase = 0, expr = "neutral", mode = "march", blink = false, stomp = 1, pose = 0, stride = 1, light = DEF_LIGHT, seed = 1, headTint, talk = 0 } = opts;
  const Bd = BUILD[o.build ?? "adult"], skin = o.skin ?? SKIN, two = Math.PI * 2, lid = lidOf(blink);
  const headSkin = headTint ?? skin;
  const H: Blob = { ...headBlob(seed, Bd.a, 1), asym: 0.12, rot: rad(3 + 3 * (rnd(seed, 7) - 0.5)) };
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100, sole = 975, ankY = sole - 4 * u;
  const thick = thickAngle(light), ow = 5 * u;
  const legLen = (Bd.legs + 0.12) * HH - 4 * u, l1 = legLen / 2, l2 = legLen / 2;
  const nearCol = mix(o.pants, INK, 0.55), farCol = mix(o.pants, INK, 0.75), footCol = o.boots;
  type LegS = { ank: P2; pitch: number; near: boolean };
  const legs: LegS[] = [];
  let hipY = ankY - legLen * 0.995, lean = 0, nearFwd = 0;
  if (mode === "march") {
    const S = 370 * stride, liftH = Math.max(22, 40 + 70 * (stomp - 1));
    const st = (ph: number) => {
      const c = (((phase + ph) % 1) + 1) % 1;
      if (c < 0.5) { const s = c / 0.5; return { x: S / 2 - S * s, h: 0, stance: true, s }; }
      const s = (c - 0.5) / 0.5; // swing: cycloid in world space, so the foot leaves and lands at zero ground speed
      return { x: -S / 2 + S * s - (S / Math.PI) * Math.sin(2 * Math.PI * s), h: liftH * Math.sin(Math.PI * s), stance: false, s };
    };
    const nL = st(0), fL = st(0.5), stance = nL.stance ? nL : fL;
    const Leff = legLen * (1 - 0.035 * Math.sin(Math.PI * stance.s));
    hipY = ankY - Math.sqrt(Math.max(1, Leff * Leff - stance.x * stance.x));
    for (const [L, near] of [[fL, false], [nL, true]] as const)
      legs.push({ ank: [300 + L.x, ankY - L.h], pitch: L.stance ? 0 : rad(35 * Math.sin(Math.PI * L.s) * (1 - 1.6 * L.s)), near });
    lean = 4 + 3 * Math.cos(2 * two * phase); // 7 deg at contact, 1 deg at passing
    nearFwd = nL.x / (S / 2);
  } else if (mode === "push") {
    hipY = ankY - 0.87 * legLen;
    // wide braced lunge (the Boulder Problem karate kick): back leg stretched
    // far behind, front leg far forward, both feet planted
    legs.push({ ank: [300 - 0.62 * legLen, ankY], pitch: rad(-8), near: false }, { ank: [300 + 0.45 * legLen, ankY], pitch: 0, near: true });
    lean = 14 * pose;
  } else if (mode === "swing") {
    hipY = SWING_HIP;
    const a = rad(60 * pose);
    for (const [dx, near] of [[-6, false], [0, true]] as const) {
      const knee: P2 = [300 + l1 * 0.98 + dx * u, hipY + 6 * u];
      legs.push({ ank: [knee[0] + l2 * Math.sin(a), knee[1] + l2 * Math.cos(a)], pitch: -a * 0.5, near });
    }
  } else if (mode === "sit") {
    // PENGENDARA DUDUK (Video 115): pinggul di jok (0,46 m di atas sol),
    // badan condong ke depan (lean 10 deg). Kaki digambar langsung di
    // bawah (bukan IK: kaki IK terlalu pendek untuk jangkauan duduk).
    hipY = sole - 1.07 * HH;
    lean = 10;
  } else {
    legs.push({ ank: [300 - 4 * u, ankY], pitch: 0, near: false }, { ank: [300 + 4 * u, ankY], pitch: 0, near: true });
  }
  const torsoBot = hipY + 0.12 * HH, chin = torsoBot - Bd.torso * HH, hc = chin - H.b, crown = hc - H.b, hip: P2 = [300, hipY];
  p.rot = null;
  for (const L of legs) {
    const knee = mode === "swing" ? ([300 + l1 * 0.98 + (L.near ? 0 : -6 * u), hipY + 6 * u] as P2) : ik(hip, L.ank, l1, l2);
    const hp0: P2 = [300 + (L.near ? 0 : -5 * u), hipY];
    p.stroke([hp0, knee, L.ank], 5.8 * u, L.near ? nearCol : farCol);
    const c = Math.cos(L.pitch), s = Math.sin(L.pitch);
    foot(p, o, skin, [L.ank[0] - 3 * u * c, L.ank[1] - 3 * u * s], [L.ank[0] + 13 * u * c, L.ank[1] + 13 * u * s + 0.5 * u],
      7.5 * u, L.near ? footCol : footCol === INK ? INK : shade(footCol, 0.82));
  }
  if (mode === "sit") {
    // Kaki pengendara: paha hampir datar ke depan (lutut ~90°), betis
    // turun ke sol (= footpeg motor / lantai kokpit). Geometri SAMA
    // dengan bodyFront/bodyBack "sit" (pinggul 0,46 m di atas sol).
    const hN: P2 = [300, hipY], kN: P2 = [300 + 40 * u, hipY + 0.05 * HH], fN: P2 = [300 + 48 * u, sole - 4 * u];
    const hF: P2 = [300 - 5 * u, hipY], kF: P2 = [300 + 32 * u, hipY + 0.05 * HH], fF: P2 = [300 + 38 * u, sole - 4 * u];
    p.stroke(curve(hF, kF, fF), 5.8 * u, farCol);
    footStroke(p, [fF[0] - 3 * u, fF[1]], [fF[0] + 13 * u, fF[1] + 0.5 * u], 7.5 * u, footCol === INK ? INK : shade(footCol, 0.82));
    p.stroke(curve(hN, kN, fN), 5.8 * u, nearCol);
    footStroke(p, [fN[0] - 3 * u, fN[1]], [fN[0] + 13 * u, fN[1] + 0.5 * u], 7.5 * u, footCol);
  }
  // ---- upper body leans about the hip ----
  p.rot = lean ? [rad(lean), 300, hipY] : null;
  const T: Blob = { a: (o.build === "stout" ? 0.36 : 0.31) * W, b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.5, egg: 0.1, asym: 0.06,
    rot: 0, noise: 0.002, seed: seed + 7 };
  const tcx = 300 + 2 * u, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const armCol = mix(o.jacket, INK, 0.5), farArm = mix(o.jacket, INK, 0.68);
  const S: P2 = [tcx + 0.05 * T.a, chin + 0.14 * HH], aLen = 0.95 * HH;
  const swingArm = (ang: number): [P2, P2, P2] => {
    const e: P2 = [S[0] + Math.sin(ang) * aLen * 0.5, S[1] + Math.cos(ang) * aLen * 0.5], a2 = ang + rad(16) * Math.sign(ang || 1);
    return [S, e, [e[0] + Math.sin(a2) * aLen * 0.5, e[1] + Math.cos(a2) * aLen * 0.5]];
  };
  const rifle = !!o.rifle && (mode === "march" || mode === "stand");
  const B0: P2 = [tcx + 0.72 * T.a, chin + 0.58 * HH], B1: P2 = [tcx - 0.95 * T.a - 22 * u, crown - 0.4 * HH];
  let near: [P2, P2, P2], far: [P2, P2, P2] | null;
  if (mode === "swing") { near = [S, [S[0] + 12 * u, S[1] - 0.16 * HH], [300 + 6 * u, chin - 0.3 * HH]]; far = [S, [S[0] + 8 * u, S[1] - 0.18 * HH], [300 + 2 * u, chin - 0.36 * HH]]; }
  else if (mode === "push") {
    const reach = 0.55 * HH + 0.45 * HH * pose;
    let hN: P2 = [S[0] + reach, S[1] + 0.06 * HH];
    if (opts.hand) {
      // target is in final canvas units; the arm is drawn inside the lean rotation, so undo it
      const th = -rad(lean), dx = opts.hand[0] - 300, dy = opts.hand[1] - hipY;
      const tg: P2 = [300 + dx * Math.cos(th) - dy * Math.sin(th), hipY + dx * Math.sin(th) + dy * Math.cos(th)];
      hN = [hN[0] + (tg[0] - hN[0]) * pose, hN[1] + (tg[1] - hN[1]) * pose];
    }
    near = [S, [(S[0] + hN[0]) / 2, (S[1] + hN[1]) / 2 + 0.06 * HH], hN];
    far = [S, [(S[0] + hN[0]) / 2 - 4 * u, (S[1] + hN[1]) / 2 - 0.02 * HH], [hN[0] - 6 * u, hN[1] - 0.08 * HH]];
  } else if (rifle) { near = [S, [S[0] - 4 * u, S[1] + 0.42 * HH], B0]; far = mode === "march" ? swingArm(rad(30) * nearFwd) : swingArm(0); }
  else { near = swingArm(rad(-30) * nearFwd); far = mode === "march" ? swingArm(rad(30) * nearFwd) : null; }
  if (far) { p.stroke(curve(far[0], far[1], far[2]), 5.2 * u, farArm); p.dot(far[2][0], far[2][1], 5.5 * u); }
  p.gradFill(tp, o.jacket, jacketShadow(o), light);
  p.clip(tp, () => {
    if (o.belt) p.band([[tcx - 0.65 * T.a, chin - 0.05 * HH], [tcx + 0.75 * T.a, torsoBot - 0.1 * HH]], o.belt!, 5.5 * u, 1.8 * u);
    if (o.sash) p.band([[tcx - 1.3 * T.a, torsoBot - 0.32 * HH], [tcx + 1.3 * T.a, torsoBot - 0.32 * HH]], o.sash, 0.13 * HH, 1.8 * u);
    if (o.batik) {
      // batik dari samping: kisi motif + kerah + garis tepi bawah (pola depan)
      const motif = o.batik, dark = shade(o.jacket, 0.7);
      batikGrid(p, tcx - 0.9 * T.a, chin + 0.12 * HH, tcx + 0.9 * T.a, torsoBot - 0.12 * HH, u, motif);
      p.band([[tcx - 0.45 * T.a, chin + 0.05 * HH], [tcx + 0.45 * T.a, chin + 0.05 * HH]], shade(o.jacket, 0.72), 0.06 * HH, 1.6 * u);
      batikHem(p, tcx, torsoBot - 0.14 * HH, 0.9 * T.a, u, motif);
    }
    if (o.scarf) {
      // syal dari samping (v3): lilitan di leher + ujung menjuntai di depan dada
      p.band([[tcx - 0.45 * T.a, chin + 0.05 * HH], [tcx + 0.45 * T.a, chin + 0.05 * HH]], o.scarf, 0.06 * HH, 1.6 * u);
      p.poly([[tcx + 0.30 * T.a, chin + 0.08 * HH], [tcx + 0.42 * T.a, chin + 0.08 * HH], [tcx + 0.40 * T.a, chin + 0.34 * HH], [tcx + 0.32 * T.a, chin + 0.36 * HH]], o.scarf, 1.6 * u);
    }
    if (!o.dress && !o.batik) for (let i = 0; i < 3; i++) { const y = chin + 0.16 * HH + i * 0.24 * HH; p.dot(tcx + 0.8 * T.a, y, 3 * u, INK); p.dot(tcx + 0.8 * T.a, y, 2.2 * u, o.buttons ?? shade(o.jacket, 0.7)); }
  });
  p.rimLight(tp, light, 2.2 * u, ow, thick, o.jacket);
  p.inkRing(tp, ow, thick);
  if (o.coat) {
    // mantel panjang dari samping: rok mantel ke lutut + belahan tengah
    const skirtTop = torsoBot - 0.12 * HH, skirtBot = sole - 0.52 * HH;
    const sk: P2[] = [
      [tcx - 0.85 * T.a, skirtTop], [tcx + 0.9 * T.a, skirtTop],
      [tcx + 1.05 * T.a, skirtBot], [tcx - 0.95 * T.a, skirtBot],
    ];
    p.gradFill(sk, o.jacket, jacketShadow(o), light);
    p.clip(sk, () => {
      p.stroke([[tcx + 0.1 * T.a, skirtTop + 0.04 * HH], [tcx + 0.15 * T.a, skirtBot - 0.02 * HH]], 1.8 * u, mix(o.jacket, INK, 0.35));
    });
    p.rimLight(sk, light, 2.2 * u, ow, thick, o.jacket);
    p.inkRing(sk, ow, thick);
  }
  if (rifle) {
    p.band([B0, B1], "#7a4b2a", 5 * u, 1.5 * u, "round");
    p.band([lerp2(B0, B1, 0.6), B1], "#8d949c", 2.4 * u, 1.2 * u, "round");
  }
  p.stroke(curve(near[0], near[1], near[2]), 5.2 * u, armCol); p.dot(near[2][0], near[2][1], 5.5 * u);
  // ---- head ----
  const hx = 300 + 4 * u;
  hatBehind(p, o, H, hx, hc, light, thick, ow, true);
  const hp = blobPts(hx, hc, H);
  p.shadedFill(hp, headSkin, mul(headSkin, SH_SKIN), light, H.a);
  p.rimLight(hp, light, 2.2 * u, ow, thick, headSkin);
  p.inkRing(hp, ow, thick);
  hatOn(p, o, hp, H, hx, hc, light, seed, 1, true);
  // D2: sama seperti bodyFront — topi ber-visor = alis ey−14u.
  const capHat = o.hat === "cap" || o.hat === "peaked" || o.hat === "pickelhaube" || o.hat === "fedora" || o.hat === "captain";
  const brim = !!o.hat && o.hat !== "hair" && o.hat !== "hair-short" && o.hat !== "hair-long" && o.hat !== "bonnet" && !capHat;
  faceSide(p, hx, hc, W, expr, lid, brim, headSkin, o.moustache, o.build === "stout", !!o.glasses, talk, capHat, !!o.moustacheThin);
  p.rot = null;
};

/** rope + seat + seated kid on a 700 x 2300 canvas; the pivot is design (350, 20); kid drawn at 0.92 scale */
export const swingKid = (p: Pen, o: Outfit, kick: number, expr: Expr, light = DEF_LIGHT, blink: number = 0) => {
  const rope = 1830, k = 1.1, HH = 2 * headBlob(5, BUILD[o.build ?? "adult"].a, 1).b;
  // two ropes from the pivot to the ends of a wide plank, the kid framed between them: a single rope behind the kid
  // ended at the cap and read as a hanging. Far rope behind the kid, near rope drawn over (clear of the face).
  const seat = rope + 18, x0 = 150, x1 = 550;
  p.line([[350, 20], [x0 + 16, seat + 4]], "#a07a4c", 10);
  p.poly(rrect(x0, seat, x1, seat + 36, 10), "#b5653f", 9);
  const g = p.g;
  g.save();
  g.translate(350 - 300 * k, rope + 18 - (SWING_HIP + 0.12 * HH) * k);
  g.scale(k, k);
  bodySide(new Pen(g), o, { expr, mode: "swing", pose: kick, light, seed: 5, blink });
  g.restore();
  p.line([[350, 20], [x1 - 16, seat + 4]], "#a07a4c", 10);
};

// ---------------- effects ----------------
export const fxNote = (p: Pen, kind: number, col = "#1f2a44") => {
  p.ell(70, 200, 46, 34, col, 8, 0, 360, -20);
  p.stroke([[110, 190], [110, 40]], 14);
  if (kind === 0) p.poly([[110, 40], [170, 70], [170, 110], [110, 82]], col, 8);
  else {
    p.ell(150, 170, 40, 30, col, 8, 0, 360, -20);
    p.stroke([[186, 160], [186, 20]], 14);
    p.poly([[110, 40], [186, 20], [186, 50], [110, 70]], col, 8);
  }
};

/** spark / impact star on a 500 x 500 canvas; t in 0..1 */
export const fxBurst = (p: Pen, t: number, col = "#fff3b0", rays = 10, r0 = 40, r1 = 230) => {
  const c = 250, e = 1 - (1 - t) ** 3;
  for (let i = 0; i < rays; i++) {
    const a = rad((i * 360) / rays + 7 * (i % 2)), ra = r0 + (r1 - r0) * e * (0.75 + 0.25 * (i % 2));
    p.poly([[c + r0 * 0.5 * Math.cos(a + 0.18), c + r0 * 0.5 * Math.sin(a + 0.18)], [c + ra * Math.cos(a), c + ra * Math.sin(a)],
      [c + r0 * 0.5 * Math.cos(a - 0.18), c + r0 * 0.5 * Math.sin(a - 0.18)]], col, Math.max(3, 8 * (1 - t)));
  }
  if (t < 0.5) p.ell(c, c, r0 * (1.4 - t), r0 * (1.4 - t), WHITE, 8);
};

/** water splash crown on an 800 x 800 canvas; t in 0..1 */
export const fxSplash = (p: Pen, t: number) => {
  const c = 400, size = 800, rise = Math.sin(Math.min(1, t * 1.3) * Math.PI);
  const blue = "#bfe8ff", deep = "#6cc0f0";
  if (rise > 0.02) {
    const pts: P2[] = [];
    for (let i = 0; i < 19; i++) {
      const h = (i % 2 ? 260 : 130) * rise * (0.7 + 0.3 * Math.sin(i * 1.7));
      pts.push([c - 330 + (660 * i) / 18, size - 120 - h]);
    }
    p.poly([...pts, [c + 330, size - 90], [c - 330, size - 90]], blue, 10);
    p.ell(c, size - 100, 360, 46, deep, 10);
  }
  for (let i = 0; i < 8; i++) {
    const a = rad(200 + i * 18), d = 120 + 380 * t, y = size - 160 + d * Math.sin(a) + 520 * t * t, r = 26 * (1 - t) + 6;
    if (t > 0.08 && y < size - 40) p.ell(c + d * Math.cos(a), y, r, r * 1.25, blue, 7);
  }
};

/** dust puff on a 300 x 300 canvas; t in 0..1 */
export const fxPuff = (p: Pen, t: number) => {
  for (let i = 0; i < 5; i++) {
    const a = rad(160 + i * 55), d = 40 + 70 * t, r = (34 + 20 * (i % 2)) * (1 - 0.6 * t);
    p.ell(150 + d * Math.cos(a), 180 + d * 0.45 * Math.sin(a), r, r * 0.8, `rgba(238,225,205,${(1 - t).toFixed(3)})`, 0);
  }
};

/** circling stars on a 420 x 210 canvas */
export const fxStars = (p: Pen, t: number) => {
  for (let i = 0; i < 4; i++) {
    const a = t * Math.PI * 2 + (i * Math.PI) / 2, x = 210 + 150 * Math.cos(a), y = 110 + 40 * Math.sin(a), pts: P2[] = [];
    for (let k = 0; k < 10; k++) { const r = k % 2 ? 14 : 34, b = rad(k * 36 - 90); pts.push([x + r * Math.cos(b), y + r * Math.sin(b)]); }
    p.poly(pts, "#ffd84a", 6);
  }
};

/** three jittering strain ticks on a 300 x 300 canvas */
export const fxCreak = (p: Pen, t: number) => {
  const j = 6 * Math.sin(t * 40);
  for (const a of [-30, 0, 30]) {
    const b = rad(a - 90);
    p.stroke([[150 + 70 * Math.cos(b) + j, 230 + 70 * Math.sin(b)], [150 + 100 * Math.cos(b) + 10 + j, 230 + 100 * Math.sin(b)],
      [150 + 130 * Math.cos(b) + j, 230 + 130 * Math.sin(b)]], 10);
  }
};

/** flat water ring (drawn top-down) on a 600 x 600 canvas; t in 0..1 */
export const fxRing = (p: Pen, t: number) => {
  // thin light water rings (white crest, pale blue trailing rings), thinning as they spread
  const g = p.g;
  for (let k = 0; k < 3; k++) {
    const u = t - k * 0.22;
    if (u <= 0 || u >= 1) continue;
    g.beginPath(); g.ellipse(300, 300, 60 + 230 * u, 60 + 230 * u, 0, 0, Math.PI * 2);
    g.strokeStyle = k === 0 ? "#f6fcff" : "#cfe8fa"; g.lineWidth = 9 * (1 - u) + 3; g.stroke();
  }
};

/** text-free sign on a 700 x 520 canvas: "no marching in step on the bridge". A bridge (deck + arch + piers), four
 *  identical pairs of marching legs in the same stride (in step), a bold red X over all of it. */
export const fxSign = (p: Pen) => {
  const g = p.g, RED = "#d42f2f";
  p.poly(rrect(14, 14, 686, 506, 40), "#f6ecd2", 0);
  p.poly(rrect(14, 14, 686, 506, 40), null, 14);
  // bridge: deck, stone arch underneath, two piers
  p.poly(rrect(70, 352, 630, 384, 8), "#8a5a3a", 9);
  g.beginPath(); g.moveTo(112, 470); g.quadraticCurveTo(350, 300, 588, 470);
  g.strokeStyle = INK; g.lineWidth = 16; g.lineCap = "round"; g.stroke();
  for (const x of [88, 612]) p.poly(rrect(x - 16, 384, x + 16, 470, 4), "#8a5a3a", 9);
  // four identical soldiers' legs mid-stride: same leg forward on every one = in step
  for (const x of [150, 278, 406, 534]) {
    p.poly(rrect(x - 30, 150, x + 30, 214, 14), "#357650", 9);                  // coat hem
    p.stroke([[x - 8, 210], [x + 34, 262], [x + 46, 338]], 15, INK);           // front leg
    p.stroke([[x + 6, 210], [x - 12, 274], [x - 36, 336]], 15, INK);           // back leg
    p.poly(rrect(x + 30, 330, x + 74, 350, 9), INK, 0);                          // boots point forward
    p.poly(rrect(x - 52, 328, x - 8, 348, 9), INK, 0);
  }
  // big red X
  for (const [a, b] of [[[96, 70], [604, 452]], [[604, 70], [96, 452]]] as [[number, number], [number, number]][]) {
    p.stroke([a, b], 58, "#ffffff");
    p.stroke([a, b], 42, RED);
  }
};

/** soft cartoon cloud on a 600 x 300 canvas */
export const fxCloud = (p: Pen, seed: number) => {
  const blobs: [number, number, number][] = [[150, 190, 80], [250, 150, 105], [360, 160, 95], [450, 195, 70], [300, 210, 90]];
  for (const [x, y, r] of blobs) p.ell(x + ((seed * 37) % 20) - 10, y, r, r * 0.8, "#ffffff", 0);
  p.ell(300, 235, 230, 40, "#ffffff", 0);
};

/** cast shadow on a 128 x 256 canvas: dark soft contact pool at the feet (y 205) and a softer tail that runs up the
 *  canvas = away from the sun, fading with distance; multiply colour (sRGB-encoded linear ratio), white = no change */
export const fxShadow = (p: Pen, col: string) => {
  const g = p.g;
  g.fillStyle = WHITE; g.fillRect(0, 0, 128, 256);
  g.save(); g.filter = "blur(9px)";
  const lg = g.createLinearGradient(0, 205, 0, 22);
  lg.addColorStop(0, mix(col, WHITE, 0.08)); lg.addColorStop(0.55, mix(col, WHITE, 0.3)); lg.addColorStop(1, mix(col, WHITE, 0.85));
  g.fillStyle = lg;
  g.beginPath(); g.moveTo(40, 205); g.bezierCurveTo(36, 120, 46, 50, 64, 30); g.bezierCurveTo(82, 50, 92, 120, 88, 205); g.closePath(); g.fill();
  g.fillStyle = col; g.beginPath(); g.ellipse(64, 205, 30, 17, 0, 0, Math.PI * 2); g.fill();
  g.restore();
};

/** tight contact shadow right under the feet on a 128 x 128 canvas: dark core, short fall-off (multiply colour) */
export const fxContact = (p: Pen, col: string) => {
  const g = p.g;
  g.fillStyle = WHITE; g.fillRect(0, 0, 128, 128);
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [r, k] of [[0, 0], [0.32, 0.02], [0.5, 0.22], [0.66, 0.58], [0.82, 0.88], [1, 1]] as const) gr.addColorStop(r, mix(col, WHITE, k));
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
};

/** floating wooden plank, side-on, on a 320 x 110 canvas */
export const fxPlank = (p: Pen) => {
  p.poly(rrect(14, 30, 306, 78, 10), "#a8744a", 9);
  p.line([[40, 46], [150, 44], [270, 50]], "#7d5234", 4);
  p.line([[60, 62], [200, 64], [284, 60]], "#7d5234", 4);
  p.dot(36, 54, 5, INK); p.dot(284, 54, 5, INK);
};

/** floating marching drum (no text) on a 260 x 240 canvas: white shell, red hoops, ink zig-zag cord */
export const fxDrum = (p: Pen) => {
  p.poly(rrect(40, 70, 220, 190, 16), "#f1ece0", 9);
  p.poly(rrect(32, 58, 228, 86, 12), "#c9373a", 8);
  p.poly(rrect(32, 176, 228, 204, 12), "#c9373a", 8);
  p.line([[52, 88], [82, 172], [112, 88], [142, 172], [172, 88], [202, 172]], INK, 6);
  p.ell(130, 58, 98, 18, "#f7f3ea", 8);
};

/** soft ground contact blob on a 128 x 128 canvas, multiply colour (sRGB-encoded linear ratio) in the centre */
export const fxBlob = (p: Pen, col: string) => {
  const g = p.g;
  g.fillStyle = WHITE; g.fillRect(0, 0, 128, 128);
  // soft contact shadow: flat core, then a long smooth (roughly gaussian) fall-off to white = no change
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [r, k] of [[0, 0], [0.5, 0.04], [0.64, 0.18], [0.76, 0.42], [0.87, 0.72], [0.95, 0.92], [1, 1]] as const) gr.addColorStop(r, mix(col, WHITE, k));
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
};

// ---------------- 2.98D REMAKE v2 (Video 91) ----------------
// Port dari agen remake paralel (toon28.ts, gabungan-test-easy, 6 Des 2026
// ~14:50-15:00 WIB) — nilai REMAKE yang disetujui arahnya oleh Kondo
// ("HARUS BEBENR BENR 2,98D", 6 Des ~14:49 WIB). v1 DITOLAK (beda vs 2.8D
// terlalu tipis) dan TIDAK dipakai di sini.
// Dipakai dengan membungkus draw fn: (p) => { bodyFront(...); apply298(p); }
// Kunci Pool HARUS `|298`. Gradien murah + source-atop, TANPA filter.
/** 2.98D v2 — apply298 REMAKE (Kondo 6 Des ~14:49 WIB, "HARUS BEBENR BENR
 *  2,98D" + "REMAKE"). v1 DITOLAK karena bedanya dengan 2.8D terlalu tipis
 *  di still: semua overlay v1 adalah tirai global alpha rendah (core 0,18,
 *  reflected 0,14, AO ≤0,12) di atas jaket biru gelap — mata tidak menangkap
 *  bentuk. REMAKE ini menaikkan SEMUA parameter sampai trio volumetrik
 *  (highlight / core shadow / reflected) + rim TERBACA SEKILAS:
 *  - highlight atas 0,42 -> 0,62 (krem hangat, bukan putih polos)
 *  - KEPALA BOLA (BARU): highlight radial kiri-atas kepala 0,55 + bayangan
 *    sabit kanan-bawah rahang 0,30 — kepala terbaca bulat seperti bola,
 *    bukan piringan datar. Sabit diletakkan di TEPI rahang (bukan tengah
 *    pipi) supaya tidak terbaca memar/kotor.
 *  - TORSO TRIO (BARU, berbentuk): highlight radial kiri-atas torso 0,45 +
 *    garis terminator vertikal (bayangan belok bentuk, 0,28, hanya zona
 *    torso atas) + core shadow 0,40 (puncak ~63%)
 *  - reflected light 0,14 -> 0,32 (oranye hangat, jelas di ujung bawah)
 *  - bottom-shade 0,22 -> 0,30; sisi kiri gelap 0,14 -> 0,30
 *  - RIM: wash kanan 0,45 -> 0,60 + PITA RIM KRISP di tepi kanan (0,88W->W,
 *    puncak 0,85 — garis cahaya tepi yang tegas, bukan sapuan samar) +
 *    RIM ATAS kepala (0,55, y 0->0,13H)
 *  - AO 0,10-0,12 -> 0,20-0,22 (dagu digeser ke leher 0,395H + ke sisi
 *    bayangan 0,53W supaya tidak mengotori wajah)
 *  - highlight pillowy torso 0,20 -> 0,35 (kepala diganti highlight bola)
 *  - KEJENUHAN: tetap TANPA filter (dilarang — timeout f732). Dicapai lewat
 *    KONTRAS WARNA: cahaya hangat krem/oranye vs bayangan dingin biru-ungu
 *    dalam — pemisahan hue yang kuat dibaca mata sebagai kejenuhan.
 *  Tetap gradien murah + source-atop, TANPA filter. Identitas TETAP stickman
 *  2D (kepala bulat besar, wajah simpel, outline tebal, badan berisi).
 *  Dipakai dengan membungkus draw fn:
 *    (p) => { bodySide(p, outfit, {...}); apply298(p); }
 *  Kunci Pool HARUS `|298`. Kalau cek frame kelihatan aneh/rusak (noda gelap,
 *  wajah kotor, bentuk aneh) -> turunkan nilai yang kena, JANGAN balik diam-
 *  diam ke v1 — v1 sudah ditolak Kondo.
 */
export const apply298 = (p: Pen): void => {
  const g = p.g;
  const W = g.canvas.width, H = g.canvas.height;
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = "source-atop";
  // 1. highlight atas KUAT (0,62 — v1 0,42): krem hangat
  let gr = g.createLinearGradient(0, 0, 0, H * 0.42);
  gr.addColorStop(0, "rgba(255,240,200,0.62)");
  gr.addColorStop(1, "rgba(255,240,200,0)");
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H * 0.42);
  // 2. KEPALA BOLA — highlight kiri-atas + sabit bayangan di TEPI rahang
  //     kanan. v2 (7 Des 2026, perbaikan Raka): sabit v1 (pusat 0,66W/0,37H,
  //     r 0,2W, alpha 0,30) menutupi separuh kanan WAJAH — tepi kirinya
  //     memotong vertikal lewat tengah wajah, tepi bawahnya memotong
  //     horizontal setinggi mata = seam vertikal + pita horizontal di still
  //     v1 (isolasi tanpa apply298 membuktikan wajah bersih). Sekarang sabit
  //     hanya mencium tepi rahang (pusat 0,72W/0,44H, r 0,09W, alpha 0,18);
  //     shading bola wajah diserahkan ke shadedFill kepala (radial halus,
  //     tanpa seam).
  let rg = g.createRadialGradient(W * 0.4, H * 0.21, 0, W * 0.4, H * 0.21, W * 0.3);
  rg.addColorStop(0, "rgba(255,246,220,0.55)");
  rg.addColorStop(1, "rgba(255,246,220,0)");
  g.fillStyle = rg;
  g.fillRect(0, 0, W, H);
  rg = g.createRadialGradient(W * 0.72, H * 0.44, 0, W * 0.72, H * 0.44, W * 0.09);
  rg.addColorStop(0, "rgba(46,32,16,0.18)");
  rg.addColorStop(1, "rgba(46,32,16,0)");
  g.fillStyle = rg;
  g.fillRect(0, 0, W, H);
  // 2b. TERMINATOR KEPALA — DIHAPUS v2 (7 Des 2026): gradien 0,45W->0,85W
  //     + fillRect y 0-0,42H (tepi bawah TEGAS di y=0,42H, tepat di atas mata)
  //     membelah wajah terang-kiri/gelap-kanan + pita horizontal di still v1.
  //     Kepala tetap terbaca bola dari shadedFill kepala + highlight butir 2.
  // 3. TORSO TRIO — highlight radial kiri-atas torso.
  //     v2: pusat v1 (0,38W/0,5H, r 0,3W) menutupi pipi kiri wajah (dagu di
  //     0,56H) — pindah ke tengah torso, di bawah dagu.
  rg = g.createRadialGradient(W * 0.45, H * 0.7, 0, W * 0.45, H * 0.7, W * 0.22);
  rg.addColorStop(0, "rgba(255,246,220,0.45)");
  rg.addColorStop(1, "rgba(255,246,220,0)");
  g.fillStyle = rg;
  g.fillRect(0, 0, W, H);
  // 4. GARIS TERMINATOR — bayangan belok bentuk di separuh kanan torso atas:
  //    terang kiri -> gelap kanan = bentuk berputar menjauh.
  //    v2: rect v1 y 0,30-0,62H menutupi WAJAH (ramp gelap kiri-kanan di wajah
  //    + tepi atas/bawah rect) — pindah ke zona torso (y 0,58-0,78H, dagu di
  //    0,56H). FIX (7 Des): 0,28 -> 0,36 — v1 terlalu lembut, torso terbaca datar.
  gr = g.createLinearGradient(W * 0.42, 0, W * 0.78, 0);
  gr.addColorStop(0, "rgba(46,32,16,0)");
  gr.addColorStop(1, "rgba(46,32,16,0.36)");
  g.fillStyle = gr;
  g.fillRect(W * 0.42, H * 0.58, W * 0.36, H * 0.2);
  // 5. CORE SHADOW KUAT (0,45 — v2 0,40, v1 0,18): pita gelap 48-78%,
  //    puncak ~63% — inti bayangan bentuk bulat yang disinari dari atas.
  //    v3: warna indigo dingin -> umber hangat (lihat butir 12).
  //    v2: v1 mulai y=0,48H (setinggi mulut) — pindah ke bawah dagu (0,56H).
  gr = g.createLinearGradient(0, H * 0.56, 0, H * 0.82);
  gr.addColorStop(0, "rgba(46,32,16,0)");
  gr.addColorStop(0.5, "rgba(46,32,16,0.45)");
  gr.addColorStop(1, "rgba(46,32,16,0)");
  g.fillStyle = gr;
  g.fillRect(0, H * 0.56, W, H * 0.26);
  // 6. REFLECTED LIGHT KUAT (0,32 — v1 0,14): pantulan oranye hangat dari
  //    tanah di bagian bawah (76-100%) — trio shading 3D lengkap.
  gr = g.createLinearGradient(0, H * 0.76, 0, H);
  gr.addColorStop(0, "rgba(255,170,90,0)");
  gr.addColorStop(1, "rgba(255,170,90,0.32)");
  g.fillStyle = gr;
  g.fillRect(0, H * 0.76, W, H * 0.24);
  // 7. bayangan bawah (0,30 — v1 0,22): gelap dingin di sepertiga bawah
  gr = g.createLinearGradient(0, H * 0.55, 0, H);
  gr.addColorStop(0, "rgba(46,32,16,0)");
  gr.addColorStop(1, "rgba(46,32,16,0.30)");
  g.fillStyle = gr;
  g.fillRect(0, H * 0.55, W, H * 0.45);
  // 8. rim hangat kanan KUAT: wash 0,60 (v1 0,45) + PITA RIM KRISP di tepi
  //    kanan (0,88W->W, puncak 0,85) + sisi kiri gelap 0,30 (v1 0,14)
  gr = g.createLinearGradient(W * 0.55, 0, W, 0);
  gr.addColorStop(0, "rgba(255,176,102,0)");
  gr.addColorStop(1, "rgba(255,176,102,0.60)");
  g.fillStyle = gr;
  g.fillRect(W * 0.55, 0, W * 0.45, H);
  gr = g.createLinearGradient(W * 0.88, 0, W, 0);
  gr.addColorStop(0, "rgba(255,190,110,0)");
  gr.addColorStop(1, "rgba(255,190,110,0.85)");
  g.fillStyle = gr;
  g.fillRect(W * 0.88, 0, W * 0.12, H);
  gr = g.createLinearGradient(0, 0, W * 0.22, 0);
  gr.addColorStop(0, "rgba(46,32,16,0.30)");
  gr.addColorStop(1, "rgba(46,32,16,0)");
  g.fillStyle = gr;
  g.fillRect(0, 0, W * 0.22, H);
  // 9. RIM ATAS (BARU): cahaya matahari di puncak kepala/topi
  gr = g.createLinearGradient(0, 0, 0, H * 0.13);
  gr.addColorStop(0, "rgba(255,220,150,0.55)");
  gr.addColorStop(1, "rgba(255,220,150,0)");
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H * 0.13);
  // 10. AMBIENT OCCLUSION KUAT (0,20-0,22 — v1 0,10-0,12): bawah dagu/leher,
  //     ketiak kiri-kanan, pangkal kaki/pinggang.
  //     v2: AO dagu v1 di (0,53W/0,395H) = DAHI (bukan leher — dagu di 0,56H)
  //     dan AO ketiak di 0,47H = pipi/rahang — keduanya mengotori wajah di
  //     still v1. Pindah: dagu ke (0,52W/0,58H, r 0,13W), ketiak ke 0,60H
  //     (bahu y≈0,59H), r 0,08W.
  rg = g.createRadialGradient(W * 0.52, H * 0.58, 0, W * 0.52, H * 0.58, W * 0.13);
  rg.addColorStop(0, "rgba(46,32,16,0.20)");
  rg.addColorStop(1, "rgba(46,32,16,0)");
  g.fillStyle = rg;
  g.fillRect(0, 0, W, H);
  rg = g.createRadialGradient(W * 0.38, H * 0.6, 0, W * 0.38, H * 0.6, W * 0.08);
  rg.addColorStop(0, "rgba(46,32,16,0.22)");
  rg.addColorStop(1, "rgba(46,32,16,0)");
  g.fillStyle = rg;
  g.fillRect(0, 0, W, H);
  rg = g.createRadialGradient(W * 0.62, H * 0.6, 0, W * 0.62, H * 0.6, W * 0.08);
  rg.addColorStop(0, "rgba(46,32,16,0.22)");
  rg.addColorStop(1, "rgba(46,32,16,0)");
  g.fillStyle = rg;
  g.fillRect(0, 0, W, H);
  rg = g.createRadialGradient(W * 0.5, H * 0.7, 0, W * 0.5, H * 0.7, W * 0.26);
  rg.addColorStop(0, "rgba(46,32,16,0.22)");
  rg.addColorStop(1, "rgba(46,32,16,0)");
  g.fillStyle = rg;
  g.fillRect(0, 0, W, H);
  // 11. highlight pillowy torso KUAT (0,35 — v1 0,20). Highlight kepala
  //     diganti highlight bola (butir 2) — jangan dobel di wajah.
  //     v2: pusat v1 (0,5W/0,64H, r 0,3W) tepi atasnya y=0,46H menyentuh
  //     mulut/dagu — pindah ke (0,5W/0,70H, r 0,24W), tepi atas y=0,556H,
  //     tepat di bawah dagu.
  rg = g.createRadialGradient(W * 0.5, H * 0.7, 0, W * 0.5, H * 0.7, W * 0.24);
  rg.addColorStop(0, "rgba(255,255,255,0.35)");
  rg.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = rg;
  g.fillRect(0, 0, W, H);
  // 12. KEJENUHAN: TIDAK pakai filter (dilarang — penyebab timeout f732).
  //     v3 (Tommy utama): bayangan apply298 DIGANTI dari indigo dingin
  //     (18,10,52) ke umber hangat (46,32,16) — indigo di atas olive =
  //     abu-mauve (hue 271° di still v2); umber menjaga hue olive ~43°.
  //     Kontras hue kini: cahaya hangat krem/oranye vs bayangan umber gelap.
  g.restore();
};
