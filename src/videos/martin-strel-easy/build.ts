// Static scenery for Diana Nyad / El Capitan: the granite wall with painted
// texture + real 3D relief (ledges, crack grooves, boulders, wall pines), the
// Yosemite valley (tents, campfire, telescopes, piano cutaway, Oscar on its
// display rock, boulders, distant mountains), merged batches (one mesh per
// material). Reuses the template's Batch / house / prop / addVeg / paint helpers.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { D0 } from "./story";
import { brick, rng, ctex, rep, facadeHD, roofHD, stoneHD, planks, beam, bloodTex, signTex, boatNameTex, piranhaTex, caimanTex, stingrayTex, thatchTex } from "./paint";
import { twoTone } from "./shade";

export type Kit = Record<string, THREE.Object3D>;
export const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

// ---------------- materials (shared, cached) ----------------
const mats = new Map<string, THREE.Material>();
/** materials whose Strands are built as real interlocking chain links (MAT pass) instead of a textured box tube */
const CHAIN_MATS = new WeakSet<THREE.Material>();
export const lam = (key: string, make: () => THREE.MeshLambertMaterialParameters) => {
  let m = mats.get(key) as THREE.MeshLambertMaterial | undefined;
  if (!m) {
    if (key === "chainHD") {
      // MAT pass: the chain material (world.ts) becomes slate blue-grey iron with a soft painted-metal highlight;
      // its Strands switch to link geometry, so links read in close-ups (bank f1780, overhead f1650)
      const c = twoTone(new THREE.MeshPhongMaterial({ color: "#7a8490", specular: "#6c727b", shininess: 30 }));
      CHAIN_MATS.add(c);
      m = c as unknown as THREE.MeshLambertMaterial;
    } else m = twoTone(new THREE.MeshLambertMaterial(make()));
    mats.set(key, m);
  }
  return m;
};
const lamOf = new Map<string, THREE.MeshLambertMaterial>();
// the nature kit ships a teal palette; our valley wants storybook greens and browns
const GREENS = ["#62ae4c", "#56a447", "#72b853"];
const RECOLOR: Record<string, string> = { grass: "#6aab4f", leafsDark: "#4a9142", woodBark: "#8a5a3c", woodInner: "#e8cfa4", wood: "#a8724a",
  woodDark: "#7a4f33", dirt: "#8a6a4a", stone: "#b7b4ad" };
/** Kenney GLB materials -> Lambert, so the whole world shares one lighting model */
const toLambert = (m: THREE.Material) => {
  let l = lamOf.get(m.uuid);
  if (!l) {
    const s = m as THREE.MeshStandardMaterial;
    const col = m.name === "leafsGreen" ? GREENS[lamOf.size % 3] : RECOLOR[m.name];
    l = twoTone(new THREE.MeshLambertMaterial({ color: col ? new THREE.Color(col) : s.color?.clone() ?? new THREE.Color("#ffffff"), map: s.map ?? null, side: s.side, alphaTest: s.alphaTest }));
    lamOf.set(m.uuid, l);
  }
  return l;
};

// ---------------- geometry pieces ----------------
const f32 = (a: THREE.BufferAttribute | THREE.InterleavedBufferAttribute) => {
  const out = new Float32Array(a.count * a.itemSize);
  for (let i = 0; i < a.count; i++) for (let k = 0; k < a.itemSize; k++) out[i * a.itemSize + k] = a.getComponent(i, k);
  return new THREE.Float32BufferAttribute(out, a.itemSize);
};
/** quad a,b,c,d counter-clockwise seen from its front; uv (u0,v0) at a, (u1,v1) at c */
export const quad = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, d: THREE.Vector3, u1 = 1, v1 = 1, u0 = 0, v0 = 0) => {
  const g = new THREE.BufferGeometry();
  const n = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(d, a)).normalize();
  g.setAttribute("position", new THREE.Float32BufferAttribute([a, b, c, a, c, d].flatMap((v) => [v.x, v.y, v.z]), 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute([0, 1, 2, 3, 4, 5].flatMap(() => [n.x, n.y, n.z]), 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([u0, v0, u1, v0, u1, v1, u0, v0, u1, v1, u0, v1], 2));
  return g;
};
export const tri = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3) => {
  const g = new THREE.BufferGeometry();
  const n = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(c, a)).normalize();
  g.setAttribute("position", new THREE.Float32BufferAttribute([a, b, c].flatMap((v) => [v.x, v.y, v.z]), 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute([0, 1, 2].flatMap(() => [n.x, n.y, n.z]), 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 1, 0, 0.5, 1], 2));
  return g;
};
/** axis box from min to max, texture tiled every `tile` metres (0 = one image per face) */
export const boxGeo = (min: THREE.Vector3, max: THREE.Vector3, tile = 0, bottom = false) => {
  const [x0, y0, z0] = [min.x, min.y, min.z], [x1, y1, z1] = [max.x, max.y, max.z];
  const t = (a: number) => (tile ? a / tile : 1);
  const w = x1 - x0, h = y1 - y0, d = z1 - z0;
  const faces = [
    quad(V(x0, y0, z1), V(x1, y0, z1), V(x1, y1, z1), V(x0, y1, z1), t(w), t(h)),
    quad(V(x1, y0, z0), V(x0, y0, z0), V(x0, y1, z0), V(x1, y1, z0), t(w), t(h)),
    quad(V(x0, y0, z0), V(x0, y0, z1), V(x0, y1, z1), V(x0, y1, z0), t(d), t(h)),
    quad(V(x1, y0, z1), V(x1, y0, z0), V(x1, y1, z0), V(x1, y1, z1), t(d), t(h)),
    quad(V(x0, y1, z1), V(x1, y1, z1), V(x1, y1, z0), V(x0, y1, z0), t(w), t(d)),
  ];
  if (bottom) faces.push(quad(V(x0, y0, z0), V(x1, y0, z0), V(x1, y0, z1), V(x0, y0, z1), t(w), t(d)));
  return mergeGeometries(faces, false);
};

/** collects pieces by material and merges them into one static mesh per material */
export class Batch {
  private g = new Map<THREE.Material, THREE.BufferGeometry[]>();
  add(geo: THREE.BufferGeometry, mat: THREE.Material, m?: THREE.Matrix4) {
    const src = geo.index ? geo.toNonIndexed() : geo;
    const x = new THREE.BufferGeometry();
    x.setAttribute("position", f32(src.attributes.position));
    if (src.attributes.normal) x.setAttribute("normal", f32(src.attributes.normal)); else x.computeVertexNormals();
    x.setAttribute("uv", src.attributes.uv ? f32(src.attributes.uv) : new THREE.Float32BufferAttribute(new Float32Array(src.attributes.position.count * 2), 2));
    if (m) x.applyMatrix4(m);
    const l = this.g.get(mat);
    if (l) l.push(x); else this.g.set(mat, [x]);
  }
  addObject(o: THREE.Object3D, m: THREE.Matrix4) {
    o.updateMatrixWorld(true);
    o.traverse((c) => {
      const mesh = c as THREE.Mesh;
      if (!mesh.isMesh) return;
      this.add(mesh.geometry, toLambert(Array.isArray(mesh.material) ? mesh.material[0] : mesh.material), new THREE.Matrix4().multiplyMatrices(m, mesh.matrixWorld));
    });
  }
  build(parent: THREE.Object3D, cast = true) {
    for (const [mat, list] of this.g) {
      const mesh = new THREE.Mesh(mergeGeometries(list, false), mat);
      mesh.castShadow = cast; mesh.receiveShadow = true; mesh.matrixAutoUpdate = false;
      parent.add(mesh);
    }
    this.g.clear();
  }
}

// ---------------- strands: box-section tube along a path, rebuilt in place ----------------
// chain-link template (MAT pass): a stadium-shaped ring tube in link space (x along the chain, y in the ring plane,
// z across), NS centre-line samples x NR tube sides, smooth normals (clean ink silhouettes, no facet creases)
const LNS = 16, LNR = 6;
type LinkT = { p: Float32Array; n: Float32Array; idx: number[]; pitch: number };
const linkTemplate = (h: number): LinkT => {
  const ow = h * 0.85, rb = ow * 0.14, ol = ow * 1.62, rc = ow / 2 - rb, hl = ol / 2 - rb - rc;
  const p = new Float32Array(LNS * LNR * 3), n = new Float32Array(LNS * LNR * 3), idx: number[] = [];
  for (let j = 0; j < LNS; j++) {
    const th = (2 * Math.PI * (j + 0.5)) / LNS, nx = Math.cos(th), ny = Math.sin(th);
    const cx = rc * nx + Math.sign(nx) * hl, cy = rc * ny;
    for (let k = 0; k < LNR; k++) {
      const ph = (2 * Math.PI * k) / LNR, cp = Math.cos(ph), sp = Math.sin(ph), o = (j * LNR + k) * 3;
      p[o] = cx + rb * cp * nx; p[o + 1] = cy + rb * cp * ny; p[o + 2] = rb * sp;
      n[o] = cp * nx; n[o + 1] = cp * ny; n[o + 2] = sp;
      const a = j * LNR + k, b = j * LNR + ((k + 1) % LNR), c = ((j + 1) % LNS) * LNR + ((k + 1) % LNR), d = ((j + 1) % LNS) * LNR + k;
      idx.push(a, d, c, a, c, b); // outward winding
    }
  }
  return { p, n, idx, pitch: ol - 4 * rb };
};

export class Strand {
  mesh: THREE.Mesh;
  private pos: Float32Array; private nor: Float32Array; private uv: Float32Array;
  private lt: LinkT | null = null; private maxLinks = 0;
  constructor(public n: number, public w: number, public h: number, mat: THREE.Material, public tile = 1, cast = true) {
    const g = new THREE.BufferGeometry();
    if (CHAIN_MATS.has(mat)) {
      // link mode: up to maxLinks interlocking links laid along the path every frame (draw range = links used)
      const lt = (this.lt = linkTemplate(h)), nv = LNS * LNR;
      this.maxLinks = 440;
      this.pos = new Float32Array(this.maxLinks * nv * 3); this.nor = new Float32Array(this.maxLinks * nv * 3); this.uv = new Float32Array(this.maxLinks * nv * 2);
      const idx = new Uint32Array(this.maxLinks * lt.idx.length);
      for (let l = 0; l < this.maxLinks; l++) for (let i = 0; i < lt.idx.length; i++) idx[l * lt.idx.length + i] = lt.idx[i] + l * nv;
      g.setAttribute("position", new THREE.BufferAttribute(this.pos, 3));
      g.setAttribute("normal", new THREE.BufferAttribute(this.nor, 3));
      g.setAttribute("uv", new THREE.BufferAttribute(this.uv, 2));
      g.setIndex(new THREE.BufferAttribute(idx, 1));
      g.setDrawRange(0, 0);
    } else {
      this.pos = new Float32Array(n * 12); this.nor = new Float32Array(n * 12); this.uv = new Float32Array(n * 8);
      g.setAttribute("position", new THREE.BufferAttribute(this.pos, 3));
      g.setAttribute("normal", new THREE.BufferAttribute(this.nor, 3));
      g.setAttribute("uv", new THREE.BufferAttribute(this.uv, 2));
      const idx: number[] = [];
      for (let i = 0; i < n - 1; i++) for (let k = 0; k < 4; k++) {
        const a = i * 4 + k, b = i * 4 + ((k + 1) % 4), c = (i + 1) * 4 + ((k + 1) % 4), d = (i + 1) * 4 + k;
        idx.push(a, b, c, a, c, d);
      }
      g.setIndex(idx);
    }
    this.mesh = new THREE.Mesh(g, mat);
    this.mesh.frustumCulled = false; this.mesh.castShadow = cast; this.mesh.receiveShadow = true;
  }
  private T = new THREE.Vector3(); private S = new THREE.Vector3(); private N = new THREE.Vector3();
  /** link mode: links every `pitch` along the polyline, centred, alternating ring plane (vertical / horizontal) */
  private setLinks(pts: THREE.Vector3[], lt: LinkT) {
    const { T, S, N } = this, nv = LNS * LNR;
    const cum = [0];
    for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + pts[i].distanceTo(pts[i - 1]));
    const total = cum[cum.length - 1], count = Math.max(0, Math.min(this.maxLinks, Math.floor(total / lt.pitch)));
    const s0 = (total - (count - 1) * lt.pitch) / 2;
    let seg = 1;
    for (let l = 0; l < count; l++) {
      const s = s0 + l * lt.pitch;
      while (seg < pts.length - 1 && cum[seg] < s) seg++;
      const a = pts[seg - 1], b = pts[seg], u = (s - cum[seg - 1]) / Math.max(1e-6, cum[seg] - cum[seg - 1]);
      const px = a.x + (b.x - a.x) * u, py = a.y + (b.y - a.y) * u, pz = a.z + (b.z - a.z) * u;
      T.subVectors(b, a).normalize();
      S.set(-T.z, 0, T.x); // T x up
      if (S.lengthSq() < 1e-6) S.set(1, 0, 0);
      S.normalize(); N.crossVectors(S, T).normalize();
      const odd = l % 2 === 1;
      // ring plane: (T, N) for even links, (T, S) for odd links; z (thickness) across it
      const yx = odd ? S.x : N.x, yy = odd ? S.y : N.y, yz = odd ? S.z : N.z;
      const zx = odd ? -N.x : S.x, zy = odd ? -N.y : S.y, zz = odd ? -N.z : S.z;
      const base = l * nv * 3;
      for (let v = 0; v < nv * 3; v += 3) {
        const x = lt.p[v], y = lt.p[v + 1], z = lt.p[v + 2], o = base + v;
        this.pos[o] = px + T.x * x + yx * y + zx * z;
        this.pos[o + 1] = py + T.y * x + yy * y + zy * z;
        this.pos[o + 2] = pz + T.z * x + yz * y + zz * z;
        const nx = lt.n[v], ny = lt.n[v + 1], nz = lt.n[v + 2];
        this.nor[o] = T.x * nx + yx * ny + zx * nz;
        this.nor[o + 1] = T.y * nx + yy * ny + zy * nz;
        this.nor[o + 2] = T.z * nx + yz * ny + zz * nz;
      }
    }
    const g = this.mesh.geometry;
    g.setDrawRange(0, count * lt.idx.length);
    g.attributes.position.needsUpdate = true; g.attributes.normal.needsUpdate = true;
  }
  set(pts: THREE.Vector3[]) {
    if (this.lt) { this.setLinks(pts, this.lt); return; }
    const { T, S, N } = this;
    let len = 0;
    for (let i = 0; i < this.n; i++) {
      const p = pts[Math.min(i, pts.length - 1)];
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
      T.subVectors(b, a).normalize();
      S.crossVectors(T, V(0, 1, 0));
      if (S.lengthSq() < 1e-6) S.set(1, 0, 0);
      S.normalize(); N.crossVectors(S, T).normalize();
      if (i) len += p.distanceTo(pts[Math.min(i - 1, pts.length - 1)]);
      for (let k = 0; k < 4; k++) {
        const sx = k === 0 || k === 3 ? -1 : 1, sy = k < 2 ? -1 : 1, j = (i * 4 + k) * 3;
        this.pos[j] = p.x + S.x * sx * this.w / 2 + N.x * sy * this.h / 2;
        this.pos[j + 1] = p.y + S.y * sx * this.w / 2 + N.y * sy * this.h / 2;
        this.pos[j + 2] = p.z + S.z * sx * this.w / 2 + N.z * sy * this.h / 2;
        const nx = S.x * sx + N.x * sy, ny = S.y * sx + N.y * sy, nz = S.z * sx + N.z * sy, nl = Math.hypot(nx, ny, nz);
        this.nor[j] = nx / nl; this.nor[j + 1] = ny / nl; this.nor[j + 2] = nz / nl;
        this.uv[(i * 4 + k) * 2] = k / 4; this.uv[(i * 4 + k) * 2 + 1] = len / this.tile;
      }
    }
    const g = this.mesh.geometry;
    g.attributes.position.needsUpdate = true; g.attributes.normal.needsUpdate = true; g.attributes.uv.needsUpdate = true;
  }
}

// ---------------- set dressing around the lens ----------------
/** a sight line of the film: from the lens toward the shot's subject, `len` along d (d has unit forward component) */
export type Ray = { o: THREE.Vector3; d: THREE.Vector3; len: number; core: boolean };
let sight: Ray[] = [];
/** does any sight line pass through this box? (centre lines only for small props, so they can still frame a shot) */
const inTheWay = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, coreOnly = false) => {
  for (const { o, d, len, core } of sight) {
    if (coreOnly && !core) continue;
    let t0 = 0, t1 = len;
    for (const [oo, dd, a, b] of [[o.x, d.x, x0, x1], [o.y, d.y, y0, y1], [o.z, d.z, z0, z1]]) {
      if (Math.abs(dd) < 1e-9) { if (oo < a || oo > b) t0 = Infinity; continue; }
      const ta = (a - oo) / dd, tb = (b - oo) / dd;
      t0 = Math.max(t0, Math.min(ta, tb)); t1 = Math.min(t1, Math.max(ta, tb));
    }
    if (t0 <= t1) return true;
  }
  return false;
};

// ---------------- cartoon vegetation (MAT pass) ----------------
// Kenney's faceted low-poly trees and box hedges -> rounded storybook shapes: clustered smooth spheres for canopies
// (the two-tone sun term gives each lobe a lit cap and a cool belly), tapered trunks, rounded-box hedges. Smooth
// normals mean the world ink draws clean silhouettes and lobe-to-lobe folds instead of a crease on every facet.
type VegKind = "round" | "fat" | "tall" | "cone" | "bush" | "hedge";
const VEG: Record<string, VegKind> = {
  tree_oak: "round", tree_default: "round", tree_detailed: "round", tree_fat: "fat", "tree-high-round": "tall", tree: "tall",
  tree_cone: "cone", plant_bushLarge: "bush", plant_bushDetailed: "bush", plant_bush: "bush", hedge: "hedge",
};
const LEAF = ["#5aa83c", "#4c9a37", "#69b545", "#55a243", "#3f8f3c"];
/** canopy paint (equal px per metre on a unit sphere: 256 around x 128 pole to pole): light crown, darker belly,
 *  soft leaf-clump dabs (kept low contrast: the two-tone sun term does the main modelling) */
const leafTex = (i: number) => ctex("leafHD" + i, 256, 128, (g, r) => {
  const base = new THREE.Color(LEAF[i]), top = base.clone().offsetHSL(0.012, 0.03, 0.08), bot = base.clone().offsetHSL(-0.015, 0.0, -0.08);
  const gr = g.createLinearGradient(0, 0, 0, 128);
  gr.addColorStop(0, "#" + top.getHexString()); gr.addColorStop(0.42, "#" + base.getHexString()); gr.addColorStop(1, "#" + bot.getHexString());
  g.fillStyle = gr; g.fillRect(0, 0, 256, 128);
  // Sun Kink std: leaf clumps must READ as texture, not a flat gradient —
  // many high-contrast dabs (was 46 faint arcs, invisible past 5 m).
  for (let k = 0; k < 110; k++) {
    const x = r() * 256, y = 10 + r() * 108, rad = 4 + r() * 8, light = y < 64 ? r() < 0.7 : r() < 0.25;
    for (const ox of [-256, 0, 256]) {
      g.strokeStyle = light ? "rgba(225,255,170,0.38)" : "rgba(20,70,30,0.36)"; g.lineWidth = 2.5; g.lineCap = "round";
      g.beginPath(); g.arc(x + ox, y + rad * 0.6, rad, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
    }
  }
  for (let k = 0; k < 40; k++) { // dark leaf-shadow blobs between clumps
    const x = r() * 256, y = 20 + r() * 100, rad = 6 + r() * 12;
    g.fillStyle = "rgba(24,74,32,0.25)";
    g.beginPath(); g.ellipse(x, y, rad, rad * 0.7, r() * 3, 0, 7); g.fill();
  }
});
const leafMat = (i: number) => lam("leafHD" + i, () => ({ map: leafTex(i) }));
const barkMat = () => lam("barkHD", () => ({ color: "#8f5d3b" }));
const vegGeo = new Map<string, THREE.BufferGeometry>();
const lobeGeo = (q: number) => {
  const k = "lobe" + q;
  let g = vegGeo.get(k);
  if (!g) { g = new THREE.SphereGeometry(1, [20, 14, 10][q], [14, 10, 7][q]); vegGeo.set(k, g); }
  return g;
};
const trunkGeo = () => {
  let g = vegGeo.get("trunk");
  if (!g) { g = new THREE.CylinderGeometry(0.6, 1, 1, 10, 1, true).translate(0, 0.5, 0); vegGeo.set("trunk", g); }
  return g;
};
/** rounded box (exact: inner box + radius), unit size along x, smooth normals; used for hedges */
const hedgeGeo = () => {
  let g = vegGeo.get("hedge");
  if (!g) {
    g = new THREE.BoxGeometry(1, 1, 1, 18, 10, 10);
    const p = g.attributes.position as THREE.BufferAttribute, n = g.attributes.normal as THREE.BufferAttribute;
    // per-axis rounding radii in unit space (~0.35 m at the ends, ~0.45 m on top / sides at 3.3 x 1.56 x 1.17 m);
    // flat bottom (it sits on the lawn)
    const R = [0.106, 0.29, 0.385], v = new THREE.Vector3(), e = new THREE.Vector3(), q = [0, 0, 0];
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      for (let a = 0; a < 3; a++) {
        const c = v.getComponent(a), lim = a === 1 && c < 0 ? 0.5 : 0.5 - R[a];
        q[a] = THREE.MathUtils.clamp(c, -lim, lim); e.setComponent(a, (c - q[a]) / R[a]);
      }
      const L = e.length();
      if (L < 1e-6) continue;
      e.divideScalar(L);
      p.setXYZ(i, q[0] + e.x * R[0], q[1] + e.y * R[1], q[2] + e.z * R[2]);
      const nn = new THREE.Vector3(e.x / R[0], e.y / R[1], e.z / R[2]).normalize();
      n.setXYZ(i, nn.x, nn.y, nn.z);
    }
    g.translate(0, 0.5, 0);
    vegGeo.set("hedge", g);
  }
  return g;
};
const yawQ = (a: number) => new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), a);
/** half-width of a cartoon plant of kind k and height h (for the sight-line test) */
const vegRad = (k: VegKind, h: number) => (k === "hedge" ? 1.7 : k === "bush" ? 0.85 * h : k === "tall" ? 0.2 * h : k === "cone" ? 0.27 * h : k === "fat" ? 0.44 * h : 0.39 * h);
/** add one cartoon plant to a batch: base at (x, y, z), height h, q = lobe detail (0 near .. 2 far) */
const addVeg = (b: Batch, k: VegKind, x: number, y: number, z: number, h: number, seed: number, q = 0) => {
  const r = rng(Math.abs(Math.floor(seed)) % 200000 + 7), U = (a: number, c: number) => a + (c - a) * r();
  const leaf = leafMat(k === "cone" ? 4 : k === "hedge" ? 1 : Math.floor(r() * 4)), lobe = lobeGeo(q), yaw = r() * 6.28;
  const put = (px: number, py: number, pz: number, rad: number, sy = 0.9) =>
    b.add(lobe, leaf, new THREE.Matrix4().compose(V(x + px, y + py, z + pz), yawQ(r() * 6.28), V(rad, rad * sy, rad)));
  const trunk = (th: number, tr: number) =>
    b.add(trunkGeo(), barkMat(), new THREE.Matrix4().compose(V(x, y - 0.15, z), yawQ(yaw), V(tr, th + 0.15, tr)));
  const ring = (n: number, dist: number, r0: number, r1: number, cy: number, dy: number) => {
    const a0 = r() * 6.28;
    for (let i = 0; i < n; i++) {
      const a = a0 + (i * 6.28) / n + U(-0.35, 0.35), dd = dist * U(0.85, 1.12);
      put(Math.cos(a) * dd, cy + U(-dy, dy), Math.sin(a) * dd, U(r0, r1));
    }
  };
  if (k === "round" || k === "fat") {
    const f = k === "fat";
    trunk((f ? 0.4 : 0.48) * h, 0.055 * h);
    const cy = (f ? 0.58 : 0.64) * h;
    put(0, cy, 0, (f ? 0.29 : 0.26) * h);
    ring(f ? 5 : 4, (f ? 0.22 : 0.18) * h, (f ? 0.19 : 0.17) * h, (f ? 0.23 : 0.21) * h, cy - 0.05 * h, 0.04 * h);
    put(U(-0.05, 0.05) * h, cy + (f ? 0.15 : 0.17) * h, U(-0.05, 0.05) * h, (f ? 0.19 : 0.17) * h);
  } else if (k === "tall") {
    trunk(0.34 * h, 0.045 * h);
    put(0, 0.47 * h, 0, 0.17 * h, 1.3);
    put(U(-0.03, 0.03) * h, 0.65 * h, U(-0.03, 0.03) * h, 0.15 * h, 1.3);
    put(0, 0.82 * h, 0, 0.11 * h, 1.25);
    ring(3, 0.1 * h, 0.1 * h, 0.12 * h, 0.55 * h, 0.06 * h);
  } else if (k === "cone") {
    trunk(0.2 * h, 0.05 * h);
    put(0, 0.3 * h, 0, 0.26 * h, 0.62);
    put(0, 0.5 * h, 0, 0.2 * h, 0.66);
    put(0, 0.68 * h, 0, 0.14 * h, 0.75);
    put(0, 0.84 * h, 0, 0.08 * h, 1.0);
  } else if (k === "bush") {
    put(0, 0.46 * h, 0, 0.5 * h);
    ring(3, 0.42 * h, 0.32 * h, 0.38 * h, 0.32 * h, 0.04 * h);
  } else { // hedge segment, 3.3 m along local x
    b.add(hedgeGeo(), leaf, new THREE.Matrix4().compose(V(x, y - 0.06, z), new THREE.Quaternion(), V(3.3, h + 0.06, Math.max(0.9, h * 0.78))));
  }
};

// ---------------- painted cloth banner (MAT round 3) ----------------
// The Kenney banner is one flat face of the saturated colour atlas: in golden light it kept a uniform, hot red and
// read as pasted on. Ours is a hanging cloth with real folds (smooth normals, so the two-tone light rolls across
// them), a swallow-tail hem, a muted crimson (sat ~-25 %) with an ochre border and a diamond like the tower flags.
const BANNER_COL: Record<string, string> = { "banner-red": "#b8553a", "banner-green": "#4f8a5a" }; // warm red: no purple in shade
const FOLD = 0.27, CLOTH_W = 1.1, CLOTH_H = 2.6; // fold period across the cloth, cloth size (m)
const bannerTex = (col: string) => ctex("bannerHD" + col, 256, 700, (g) => {
  const W = 256, H = 700, base = new THREE.Color(col);
  const gr = g.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, "#" + base.clone().offsetHSL(0, 0, 0.04).getHexString()); gr.addColorStop(1, "#" + base.clone().offsetHSL(0, 0, -0.06).getHexString());
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  for (let x = 0; x < W; x++) { // painted fold shading, in phase with the geometry folds
    const s = Math.sin((x / W) * (CLOTH_W / FOLD) * Math.PI * 2);
    g.fillStyle = s > 0 ? `rgba(255,235,215,${0.1 * s})` : `rgba(60,15,15,${-0.12 * s})`; g.fillRect(x, 0, 1, H);
  }
  g.fillStyle = "#" + base.clone().offsetHSL(0, -0.05, -0.12).getHexString(); g.fillRect(0, 0, W, 54); // top hem
  g.strokeStyle = "#d1aa5c"; g.lineWidth = 9; g.strokeRect(20, 66, W - 40, H - 86);                 // ochre border
  g.strokeStyle = "rgba(60,30,20,0.45)"; g.lineWidth = 2; g.strokeRect(14, 60, W - 28, H - 74); g.strokeRect(26, 72, W - 52, H - 98);
  g.fillStyle = "#d1aa5c"; g.fillRect(0, 46, W, 8);
  const cx = W / 2, cy = 250; // emblem: diamond (the tower flags' motif) on a light disc
  g.fillStyle = "#efe2c2"; g.beginPath(); g.arc(cx, cy, 62, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "rgba(60,30,20,0.55)"; g.lineWidth = 3; g.stroke();
  g.fillStyle = "#d1aa5c"; g.beginPath(); g.moveTo(cx, cy - 46); g.lineTo(cx + 34, cy); g.lineTo(cx, cy + 46); g.lineTo(cx - 34, cy); g.closePath(); g.fill();
  g.strokeStyle = "rgba(60,30,20,0.6)"; g.lineWidth = 2.5; g.stroke();
});
const bannerGeo = () => {
  let geo = vegGeo.get("banner");
  if (!geo) {
    const w = CLOTH_W, hh = CLOTH_H, notch = 0.42;
    geo = new THREE.PlaneGeometry(w, hh, 16, 20).translate(0, -hh / 2, 0); // top edge at y = 0
    const p = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), t = -y / hh; // 0 top .. 1 bottom
      p.setY(i, y + notch * (1 - Math.abs(x) / (w / 2)) * t * t);                              // swallow-tail hem
      p.setZ(i, (0.025 + 0.055 * t) * Math.sin((x / FOLD) * Math.PI * 2 + 0.6) + 0.04 * t * t); // folds deepen downwards
    }
    geo.computeVertexNormals();
    vegGeo.set("banner", geo);
  }
  return geo;
};
/** gonfalon on a pole where the Kenney banner plate stood: its plate hung 0.4 x scale beside the placement point,
 *  facing local +-x, so the pole goes there (same framing) and the cloth faces that way */
const bannerProp = (b: Batch, name: string, x0: number, y: number, z0: number, h: number, yaw0: number) => {
  const off = 0.4 * (h / 0.84), x = x0 + Math.cos(yaw0) * off, z = z0 - Math.sin(yaw0) * off, yaw = yaw0 + Math.PI / 2;
  if (inTheWay(x - 0.7, x + 0.7, y, y + h, z - 0.7, z + 0.7, true)) return;
  const col = BANNER_COL[name] ?? "#b4524b";
  const M = (px: number, py: number, pz: number) => new THREE.Matrix4().makeRotationY(yaw).setPosition(x, y, z).multiply(new THREE.Matrix4().makeTranslation(px, py, pz));
  const pole = lam("bannerPole", () => ({ color: "#6e4b33" })), gold = lam("bannerGold", () => ({ color: "#c9a24e" }));
  b.add(new THREE.CylinderGeometry(0.045, 0.06, h, 10).translate(0, h / 2, 0), pole, M(0, 0, 0));
  b.add(new THREE.SphereGeometry(0.1, 14, 10), gold, M(0, h + 0.06, 0));
  b.add(new THREE.CylinderGeometry(0.03, 0.03, CLOTH_W + 0.2, 8).rotateZ(Math.PI / 2), pole, M(0, h - 0.18, 0.06));
  for (const s of [-1, 1]) b.add(new THREE.SphereGeometry(0.045, 10, 8), gold, M(s * (CLOTH_W / 2 + 0.12), h - 0.18, 0.06));
  b.add(bannerGeo(), lam("bannerHD" + col, () => ({ map: bannerTex(col), side: THREE.DoubleSide })), M(0, h - 0.2, 0.1));
};

// ---------------- Kenney props ----------------
const boxes = new Map<THREE.Object3D, THREE.Box3>();
/** place a Kenney model with its base on y, scaled to height h (left out when it would stand in front of the lens).
 *  Trees, bushes and hedges are drawn as cartoon vegetation, banners as painted cloth instead (MAT pass). */
export const prop = (b: Batch, kit: Kit, name: string, x: number, y: number, z: number, h: number, yaw = 0) => {
  if (name.startsWith("banner")) { bannerProp(b, name, x, y, z, h, yaw); return; }
  const vk = VEG[name];
  if (vk) {
    const rad = vegRad(vk, h);
    if (inTheWay(x - rad, x + rad, y, y + h, z - rad, z + rad, true)) return;
    const d = Math.hypot(x, z);
    addVeg(b, vk, x, y, z, h, x * 92.7 + z * 31.3 + yaw * 1000, d > 200 ? 2 : Math.abs(z) > 45 && d > 60 ? 1 : 0);
    return;
  }
  const o = kit[name];
  if (!o) return;
  let box = boxes.get(o);
  if (!box) { box = new THREE.Box3().setFromObject(o); boxes.set(o, box); }
  const s = h / Math.max(0.01, box.max.y - box.min.y), r = Math.max(box.max.x - box.min.x, box.max.z - box.min.z) * s * 0.5;
  if (inTheWay(x - r, x + r, y, y + h, z - r, z + r, true)) return;
  b.addObject(o, new THREE.Matrix4().compose(V(x, y - box.min.y * s, z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), yaw), V(s, s, s)));
};

/** a Kenney model as its own object (two-tone materials), base at y = 0, scaled to height h (no sight-line test:
 *  used for the CAM agent's FOREGROUND framing objects, which are meant to stand in front of the lens) */
export const kitClone = (kit: Kit, name: string, h: number): THREE.Object3D | null => {
  const vk = VEG[name];
  if (vk) { // cartoon plant as its own object (MAT pass), base at y = 0
    const vb = new Batch(), grp = new THREE.Group();
    addVeg(vb, vk, 0, 0, 0, h, name.length * 977 + h * 131, 0);
    vb.build(grp, false);
    grp.traverse((x) => { const m = x as THREE.Mesh; if (m.isMesh) { m.castShadow = false; m.receiveShadow = true; m.matrixAutoUpdate = true; } });
    return grp;
  }
  const o = kit[name];
  if (!o) return null;
  let box = boxes.get(o);
  if (!box) { box = new THREE.Box3().setFromObject(o); boxes.set(o, box); }
  const c = o.clone(true), s = h / Math.max(0.01, box.max.y - box.min.y);
  c.traverse((x) => {
    const m = x as THREE.Mesh;
    if (m.isMesh) { m.material = toLambert(Array.isArray(m.material) ? m.material[0] : m.material); m.castShadow = false; m.receiveShadow = true; }
  });
  const g = new THREE.Group();
  c.position.y = -box.min.y * s; c.scale.setScalar(s);
  g.add(c);
  return g;
};

// ---------------- houses ----------------
type Style = { wall: string; shutter: string; roof: string; timber?: boolean; brick?: boolean };
// MAT pass: warm ochre / cream / sandstone / salmon walls + one blue-grey (the old pinks, whites and grey-blues read
// lavender: the two-tone shade multiplies by a blue-violet, so a near-neutral albedo turns lilac on every shaded face)
// round 3: saturation -35 % on every wall (neutral warm grey / beige; the salmon became a warm greige)
// round 4: the pale greiges still read lavender-grey in shade -> a muted brick / cream / ochre / terracotta spread
const STYLES: Style[] = [
  { wall: "#ecdab2", shutter: "#3f6fb5", roof: "#d27a62" },              // cream
  { wall: "#d8a95f", shutter: "#2f6a43", roof: "#b8644f" },              // ochre
  { wall: "#c47a5c", shutter: "#2f5f6a", roof: "#8f97a8" },              // muted brick-red plaster
  { wall: "#efdcb8", shutter: "#2f5f6a", roof: "#c9775a", timber: true }, // cream timber frame
  { wall: "#ddbd78", shutter: "#5a3b2a", roof: "#d27a62" },              // straw ochre
  { wall: "#cc9a6c", shutter: "#3f6fb5", roof: "#8e7aa0" },              // terracotta sand
  { wall: "#e2c49a", shutter: "#8c3b4a", roof: "#c9775a" },              // warm sandstone
  { wall: "#e3d2b8", shutter: "#2f6a43", roof: "#8f97a8", brick: true },
];
const roofMat = (col: string) => lam("roof" + col, () => ({ map: roofHD(col, col === "#8f97a8"), side: THREE.DoubleSide }));

/** gabled house: front facade (local +z) at width w, depth d, wall height h, ridge along local x (left out if it blocks a shot) */
export const house = (b: Batch, x: number, z: number, yaw: number, w: number, d: number, h: number, si: number, y = D0) => {
  const across = Math.abs(Math.sin(yaw)) > 0.5, hx = (across ? d : w) / 2 + 0.6, hz = (across ? w : d) / 2 + 0.6;
  if (inTheWay(x - hx, x + hx, y, y + h + d * 0.42 + 1.2, z - hz, z + hz)) return;
  const st = STYLES[si % STYLES.length];
  const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, y, z);
  const front = lam(`hf${si}_${w}_${h}`, () => ({ map: facadeHD(`hf${si}_${w}_${h}`, w, h, { ...st, door: true }) }));
  const side = lam(`hs${si}_${h}`, () => ({ map: facadeHD(`hs${si}_${h}`, 8, h, st) }));
  const wall = lam("wall" + st.wall, () => ({ color: st.brick ? "#c8643f" : st.wall }));
  const hw = w / 2, hd = d / 2, rh = d * 0.42, o = 0.35;
  b.add(quad(V(-hw, 0, hd), V(hw, 0, hd), V(hw, h, hd), V(-hw, h, hd)), front, m);
  b.add(quad(V(hw, 0, -hd), V(-hw, 0, -hd), V(-hw, h, -hd), V(hw, h, -hd)), side, m);
  b.add(quad(V(-hw, 0, -hd), V(-hw, 0, hd), V(-hw, h, hd), V(-hw, h, -hd)), side, m);
  b.add(quad(V(hw, 0, hd), V(hw, 0, -hd), V(hw, h, -hd), V(hw, h, hd)), side, m);
  b.add(tri(V(-hw, h, -hd), V(-hw, h, hd), V(-hw, h + rh, 0)), wall, m);
  b.add(tri(V(hw, h, hd), V(hw, h, -hd), V(hw, h + rh, 0)), wall, m);
  const ru = (w + 2 * o) / 4, rv = Math.hypot(hd + o, rh) / 4, rm = roofMat(st.roof);
  b.add(quad(V(-hw - o, h - 0.25, hd + o), V(hw + o, h - 0.25, hd + o), V(hw + o, h + rh, 0), V(-hw - o, h + rh, 0), ru, rv), rm, m);
  b.add(quad(V(hw + o, h - 0.25, -hd - o), V(-hw - o, h - 0.25, -hd - o), V(-hw - o, h + rh, 0), V(hw + o, h + rh, 0), ru, rv), rm, m);
  const cx = hw * 0.45 * (si % 2 ? 1 : -1);
  b.add(boxGeo(V(cx - 0.4, h + rh * 0.3, -hd * 0.35 - 0.4), V(cx + 0.4, h + rh + 1.1, -hd * 0.35 + 0.4), 2), lam("chim", () => ({ map: rep(brick(), 1, 1) })), m);
  houseDetail(b, m, w, d, h, rh, cx);
};

// round 4: real 3D relief on every house (was a flat window-textured box): stone plinth, cornice under the eaves,
// window sills + lintel hoods matching facadeHD's window layout, front door step + door hood, chimney cap and pot
const UB = new THREE.BoxGeometry(1, 1, 1);
const trimM = () => lam("trimStone", () => ({ color: "#efe3c8" }));
const capM = () => lam("chimCap", () => ({ color: "#9a8778" }));
const plinthM = () => lam("plinthHD", () => ({ map: stoneHD("copeHD") }));
const ub = (b: Batch, mat: THREE.Material, m: THREE.Matrix4, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) =>
  b.add(UB, mat, m.clone().multiply(new THREE.Matrix4().compose(V((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), new THREE.Quaternion(), V(x1 - x0, y1 - y0, z1 - z0))));
const houseDetail = (b: Batch, m: THREE.Matrix4, w: number, d: number, h: number, rh: number, chx: number) => {
  const hw = w / 2, hd = d / 2, tm = trimM(), floors = Math.max(1, Math.floor(h / 2.8));
  b.add(boxGeo(V(-hw - 0.07, -0.05, -hd - 0.07), V(hw + 0.07, 0.45, hd + 0.07), 2), plinthM(), m);          // plinth
  ub(b, tm, m, -hw - 0.12, hw + 0.12, h - 0.52, h - 0.25, hd, hd + 0.17);                                   // cornice front
  ub(b, tm, m, -hw - 0.12, hw + 0.12, h - 0.52, h - 0.25, -hd - 0.17, -hd);                                 // cornice back
  for (const s of [-1, 1]) ub(b, tm, m, s < 0 ? -hw - 0.17 : hw, s < 0 ? -hw : hw + 0.17, h - 0.52, h - 0.25, -hd - 0.12, hd + 0.12);
  // windows: facadeHD puts nWin = floor(width / 2.2) per floor at (i + 0.5) / nWin, sill line fl * 2.8 + 0.9 m
  const wins = (len: number, door: boolean, at: (u: number) => [number, number], out: [number, number]) => {
    const n = Math.max(1, Math.floor(len / 2.2));
    for (let fl = 0; fl < floors; fl++) for (let i = 0; i < n; i++) {
      const [px, pz] = at((i + 0.5) / n), yb = fl * 2.8 + 0.9;
      if (door && fl === 0 && i === Math.floor(n / 2)) {
        const along = (k: number) => [px + out[1] * k, pz - out[0] * k] as const; // along the wall (perpendicular to out)
        const [ax, az] = along(-0.82), [bx, bz] = along(0.82), [cx2, cz2] = along(-0.78), [dx2, dz2] = along(0.78);
        ub(b, plinthM(), m, Math.min(ax, bx, ax + out[0] * 0.5), Math.max(ax, bx, ax + out[0] * 0.5), 0, 0.2, Math.min(az, bz, az + out[1] * 0.5), Math.max(az, bz, az + out[1] * 0.5)); // step
        ub(b, tm, m, Math.min(cx2, dx2, cx2 + out[0] * 0.34), Math.max(cx2, dx2, cx2 + out[0] * 0.34), 2.3, 2.44, Math.min(cz2, dz2, cz2 + out[1] * 0.34), Math.max(cz2, dz2, cz2 + out[1] * 0.34)); // hood
        continue;
      }
      for (const [y0, y1, dep, half] of [[yb - 0.2, yb - 0.08, 0.14, 0.6], [yb + 1.33, yb + 1.43, 0.08, 0.55]] as const) {
        const ax = px - out[1] * half, az = pz + out[0] * half, bx = px + out[1] * half, bz = pz - out[0] * half;
        ub(b, tm, m, Math.min(ax, bx, ax + out[0] * dep), Math.max(ax, bx, ax + out[0] * dep), y0, y1, Math.min(az, bz, az + out[1] * dep), Math.max(az, bz, az + out[1] * dep));
      }
    }
  };
  wins(w, true, (u) => [-hw + u * w, hd], [0, 1]);            // front (+z), u from -x to +x
  wins(8, false, (u) => [hw - u * w, -hd], [0, -1]);          // back: side texture (8 m layout) stretched over w
  wins(8, false, (u) => [-hw, -hd + u * d], [-1, 0]);         // left side (-x): side texture is always the 8 m layout
  wins(8, false, (u) => [hw, hd - u * d], [1, 0]);            // right side (+x)
  // chimney cap + pot
  const cz = -hd * 0.35, top = h + rh + 1.1;
  ub(b, capM(), m, chx - 0.52, chx + 0.52, top, top + 0.16, cz - 0.52, cz + 0.52);
  b.add(new THREE.CylinderGeometry(0.13, 0.16, 0.42, 10).translate(0, 0.21, 0), lam("chimPot", () => ({ color: "#b8684a" })), m.clone().multiply(new THREE.Matrix4().makeTranslation(chx, top + 0.16, cz)));
};

// ---------------- painted extras ----------------
const chapelTex = () => ctex("chapel", 512, 512, (g) => {
  g.fillStyle = "#e9e0cc"; g.fillRect(0, 0, 512, 512);
  g.fillStyle = "rgba(0,0,0,.06)"; for (let y = 0; y < 512; y += 32) g.fillRect(0, y, 512, 2);
  for (const cx of [128, 384]) {
    g.fillStyle = "#33406b"; g.strokeStyle = "rgba(40,30,40,.85)"; g.lineWidth = 6;
    g.beginPath(); g.moveTo(cx - 40, 430); g.lineTo(cx - 40, 190); g.arc(cx, 190, 40, Math.PI, 0); g.lineTo(cx + 40, 430); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "rgba(160,200,255,.35)"; g.fillRect(cx - 30, 200, 16, 220);
    g.strokeStyle = "#d9c9a0"; g.lineWidth = 4; g.beginPath(); g.moveTo(cx, 160); g.lineTo(cx, 430); g.moveTo(cx - 40, 300); g.lineTo(cx + 40, 300); g.stroke();
  }
});
const clockTex = () => ctex("clock", 256, 256, (g) => {
  g.fillStyle = "#f7f1e1"; g.strokeStyle = "#221f2e"; g.lineWidth = 12;
  g.beginPath(); g.arc(128, 128, 112, 0, 7); g.fill(); g.stroke();
  g.lineCap = "round";
  for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; g.lineWidth = 8; g.beginPath(); g.moveTo(128 + 80 * Math.cos(a), 128 + 80 * Math.sin(a)); g.lineTo(128 + 96 * Math.cos(a), 128 + 96 * Math.sin(a)); g.stroke(); }
  g.lineWidth = 12; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 62); g.stroke();
  g.lineWidth = 9; g.beginPath(); g.moveTo(128, 128); g.lineTo(178, 150); g.stroke();
});
/** round 4: St George's cross (England, 1831): white field, red cross (the old red + yellow diamond read as Vietnam's flag) */
export const flagTex = () => ctex("flagStGeorge", 256, 160, (g) => {
  g.fillStyle = "#f4f0e6"; g.fillRect(0, 0, 256, 160);
  g.fillStyle = "#c8323a"; g.fillRect(0, 62, 256, 36); g.fillRect(110, 0, 36, 160);
  g.fillStyle = "rgba(120,100,90,0.10)"; g.fillRect(0, 150, 256, 10); // soft hem shade
});
// ---------------- the Amazon: Atalaya bank + Belém dock + rainforest ----------------
// The Amazon River between Atalaya (Peru) and Belém (Brazil). Everything must
// read as the real thing in 1 second: the brown muddy river, the raised Atalaya
// riverbank, the stilt houses, the white support boat (hull + cabin + mast +
// railings + outboard + wake), the yellow canoe, the olive caiman (body + broad
// snout + tail + legs), the silver-and-red piranhas, the coiled anaconda, the
// flat stingray, the red blood cloud, the dock umbrellas. No flat grey planes,
// no faceted toys. boatGroup/kayakGroup are reused unchanged (support boat +
// canoe); sharkGroup is kept for compatibility but unused.

/** the escort boat (moves with Diana — built as its own group, positioned per
 *  frame in world.ts). A real motorboat, bow toward +x: white hull with a teal
 *  stripe, pointed bow, cabin with dark windows, windshield, mast + antenna,
 *  deck railings, outboard motor at the stern, orange life ring, white wake. */
export const boatGroup = (): THREE.Group => {
  const g = new THREE.Group();
  const white = lam("dnBoatWhite", () => ({ color: "#f4f6f2" }));
  const blue = lam("dnBoatBlue", () => ({ color: "#1e7a6a" })); // teal trim (REFERENCES.md #3: Amazon riverboats are white + teal, not blue)
  const dark = lam("dnBoatDark", () => ({ color: "#2a2a30" }));
  const glass = lam("dnBoatGlass", () => ({ color: "#1a2a3a" }));
  const orange = lam("dnBoatOrange", () => ({ color: "#e86a2a" }));
  const b = new Batch();
  // hull: main box + pointed bow wedge (two angled quads + deck triangle)
  b.add(boxGeo(V(-2.75, -0.1, -1.0), V(1.6, 0.7, 1.0)), white);
  b.add(quad(V(1.6, -0.1, -1.0), V(2.75, -0.1, 0), V(2.75, 0.7, 0), V(1.6, 0.7, -1.0)), white);
  b.add(quad(V(1.6, -0.1, 1.0), V(1.6, 0.7, 1.0), V(2.75, 0.7, 0), V(2.75, -0.1, 0)), white);
  b.add(tri(V(1.6, 0.7, -1.0), V(2.75, 0.7, 0), V(1.6, 0.7, 1.0)), white); // bow deck
  // teal stripe along both hull sides (0.18 m band at the waterline)
  b.add(boxGeo(V(-2.75, 0.05, -1.02), V(1.6, 0.23, -0.98)), blue);
  b.add(boxGeo(V(-2.75, 0.05, 0.98), V(1.6, 0.23, 1.02)), blue);
  // life rings along the hull sides (REFERENCES.md #3) — clear of the name board (x -1.6..0.6)
  for (const s of [-1, 1] as const) {
    for (const rx of [-2.2, 1.1] as const) {
      b.add(new THREE.TorusGeometry(0.18, 0.04, 8, 16), orange, new THREE.Matrix4().makeTranslation(rx, 0.4, s * 1.05));
    }
  }
  // cabin: white box with dark windows on both sides + slanted windshield
  b.add(boxGeo(V(-1.2, 0.7, -0.75), V(0.9, 1.75, 0.75)), white);
  b.add(boxGeo(V(-1.1, 1.05, -0.77), V(0.8, 1.45, -0.73)), glass);
  b.add(boxGeo(V(-1.1, 1.05, 0.73), V(0.8, 1.45, 0.77)), glass);
  b.add(quad(V(0.9, 0.9, -0.75), V(0.9, 1.75, -0.75), V(1.35, 1.35, -0.6), V(1.35, 0.9, -0.6)), glass);
  b.add(quad(V(0.9, 0.9, 0.75), V(1.35, 0.9, 0.6), V(1.35, 1.35, 0.6), V(0.9, 1.75, 0.75)), glass);
  // cabin roof + mast + antenna
  b.add(boxGeo(V(-1.3, 1.75, -0.85), V(1.0, 1.85, 0.85)), white);
  b.add(new THREE.CylinderGeometry(0.04, 0.05, 1.6, 8), dark, new THREE.Matrix4().makeTranslation(-0.1, 2.6, 0));
  b.add(new THREE.CylinderGeometry(0.015, 0.015, 0.9, 6), dark, new THREE.Matrix4().makeTranslation(-0.1, 3.6, 0));
  // deck railings: thin posts + top rail along both sides
  for (const s of [-1, 1] as const) {
    for (let k = 0; k < 4; k++) {
      const x = -2.2 + k * 1.1;
      b.add(new THREE.CylinderGeometry(0.025, 0.025, 0.5, 6), dark, new THREE.Matrix4().makeTranslation(x, 0.95, s * 0.92));
    }
    b.add(new THREE.CylinderGeometry(0.03, 0.03, 4.4, 6).rotateX(Math.PI / 2), dark, new THREE.Matrix4().makeTranslation(-0.5, 1.2, s * 0.92));
  }
  // outboard motor at the stern + orange life ring on the cabin side
  b.add(boxGeo(V(-3.05, 0.1, -0.3), V(-2.75, 0.85, 0.3)), dark);
  b.add(new THREE.TorusGeometry(0.3, 0.07, 8, 16), orange, new THREE.Matrix4().makeTranslation(0.95, 1.2, 0));
  // wake: white foam trailing behind the stern, flat on the water
  const wake = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 2.2),
    new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.55, depthWrite: false }));
  wake.rotation.x = -Math.PI / 2; wake.position.set(-5.0, 0.06, 0);
  b.build(g);
  g.add(wake);
  // name boards on both hull sides (readable prop, Sun Kink std 6) + the two
  // wine bottles Martin drinks every night (S5 "Luckily") on the stern deck
  const boardMat = lam("msBoatName", () => ({ map: boatNameTex("BIG RIVER") }));
  for (const s of [-1, 1] as const) {
    const board = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.55), boardMat);
    board.position.set(-0.5, 0.45, s * 1.03);
    if (s < 0) board.rotation.y = Math.PI;
    g.add(board);
  }
  const bottleM = lam("msWineBottle", () => ({ color: "#1a4a22" }));
  const corkM = lam("msWineCork", () => ({ color: "#c8a24e" }));
  for (const [bx, bz] of [[-1.6, -0.6], [-1.35, -0.55]] as const) {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.28, 10), bottleM);
    body.position.set(bx, 0.84, bz);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.05, 0.14, 8), bottleM);
    neck.position.set(bx, 1.05, bz);
    const cork = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.04, 8), corkM);
    cork.position.set(bx, 1.13, bz);
    g.add(body, neck, cork);
  }
  return g;
};

/** the yellow kayak (moves with Diana): a long slim hull, dark cockpit, a
 *  paddle laid across it. */
export const kayakGroup = (): THREE.Group => {
  const g = new THREE.Group();
  const yellow = lam("dnKayak", () => ({ color: "#f2c230" }));
  const dark = lam("dnKayakDark", () => ({ color: "#2a2a30" }));
  const wood = lam("dnKayakWood", () => ({ color: "#8a6a4a" }));
  const b = new Batch();
  const hull = new THREE.SphereGeometry(1, 16, 10);
  hull.applyMatrix4(new THREE.Matrix4().compose(V(0, 0.02, 0), new THREE.Quaternion(), V(1.6, 0.16, 0.3)));
  b.add(hull, yellow);
  const cockpit = new THREE.SphereGeometry(1, 12, 8);
  cockpit.applyMatrix4(new THREE.Matrix4().compose(V(0, 0.14, 0), new THREE.Quaternion(), V(0.45, 0.06, 0.2)));
  b.add(cockpit, dark);
  const paddle = new THREE.CylinderGeometry(0.03, 0.03, 1.9, 6);
  paddle.applyMatrix4(new THREE.Matrix4().compose(V(0, 0.3, 0),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, Math.PI / 2 - 0.12)), V(1, 1, 1)));
  b.add(paddle, wood);
  b.build(g);
  return g;
};

/** the shark: grey-blue above, white belly below, pointed snout, tall
 *  triangular dorsal fin, forked tail, swept pectoral fins. ~2.8 m long —
 *  an oceanic whitetip, the shark of the Florida Straits. Built nose toward
 *  +x; world.ts yaws it along its circular path. */
export const sharkGroup = (): THREE.Group => {
  const g = new THREE.Group();
  const top = lam("dnSharkTop", () => ({ color: "#5a7a96" }));
  const belly = lam("dnSharkBelly", () => ({ color: "#e8ecec" }));
  const fin = lam("dnSharkFin", () => ({ color: "#4a6a86" }));
  const b = new Batch();
  // body: elongated sphere, slightly flattened; white belly sphere below it
  const body = new THREE.SphereGeometry(1, 20, 12);
  body.applyMatrix4(new THREE.Matrix4().compose(V(0, 0, 0), new THREE.Quaternion(), V(1.4, 0.32, 0.28)));
  b.add(body, top);
  const bel = new THREE.SphereGeometry(1, 16, 10);
  bel.applyMatrix4(new THREE.Matrix4().compose(V(0, -0.14, 0), new THREE.Quaternion(), V(1.25, 0.2, 0.24)));
  b.add(bel, belly);
  // snout: cone at the nose
  const snout = new THREE.ConeGeometry(0.22, 0.5, 10);
  snout.applyMatrix4(new THREE.Matrix4().compose(V(1.55, 0, 0),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, -Math.PI / 2)), V(1, 1, 1)));
  b.add(snout, top);
  // dorsal fin: tall triangle on the back (its tip breaks the surface)
  b.add(tri(V(0.1, 0.28, 0), V(-0.45, 0.28, 0), V(-0.12, 0.85, 0)), fin);
  // tail: two swept triangles at the rear (upper lobe longer, like a real shark)
  b.add(tri(V(-1.35, 0, 0), V(-1.9, 0.55, 0), V(-1.7, 0.05, 0)), fin);
  b.add(tri(V(-1.35, -0.05, 0), V(-1.75, -0.35, 0), V(-1.6, -0.05, 0)), fin);
  // pectoral fins: long swept flats angled down-out on both sides
  for (const s of [-1, 1] as const) {
    const pf = new THREE.BoxGeometry(0.7, 0.04, 0.35);
    pf.applyMatrix4(new THREE.Matrix4().compose(V(0.35, -0.22, s * 0.35),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(s * 0.5, 0.3, 0)), V(1, 1, 1)));
    b.add(pf, fin);
  }
  b.build(g);
  return g;
};

/** a beach umbrella: pole + bright cone canopy (Key West beach) */
const umbrellaProp = (b: Batch, x: number, z: number, col: string) => {
  const pole = lam("dnUmbPole", () => ({ color: "#e8e2d2" }));
  const can = lam("dnUmb" + col, () => ({ color: col }));
  b.add(new THREE.CylinderGeometry(0.04, 0.04, 2.2, 8), pole, new THREE.Matrix4().makeTranslation(x, 1.16, z));
  b.add(new THREE.ConeGeometry(1.5, 0.6, 12), can, new THREE.Matrix4().makeTranslation(x, 2.4, z));
};

/** a lane buoy: orange sphere + white band + short mast (marks her swim lane) */
const buoyProp = (b: Batch, x: number, z: number) => {
  const orange = lam("dnBuoy", () => ({ color: "#e86a2a" }));
  const white = lam("dnBuoyW", () => ({ color: "#f4f1ea" }));
  const s = new THREE.SphereGeometry(0.35, 12, 8);
  s.applyMatrix4(new THREE.Matrix4().makeTranslation(x, 0.12, z));
  b.add(s, orange);
  const band = new THREE.CylinderGeometry(0.36, 0.36, 0.12, 12);
  band.applyMatrix4(new THREE.Matrix4().makeTranslation(x, 0.18, z));
  b.add(band, white);
  b.add(new THREE.CylinderGeometry(0.04, 0.04, 0.5, 6), white, new THREE.Matrix4().makeTranslation(x, 0.55, z));
};

/** the yellow brick road (hallucination, S4b only): staggered golden bricks on
 *  the seabed under a translucent blue water slab. Built into its OWN group so
 *  the world can hide it outside S4b. */
const brickRoadGroup = (): THREE.Group => {
  const g = new THREE.Group();
  const b = new Batch();
  const goldA = lam("dnBrickA", () => ({ color: "#e8c33a" }));
  const goldB = lam("dnBrickB", () => ({ color: "#d4af37" }));
  for (let row = 0; row < 16; row++) {
    const z = -3.8 + row * 0.5;
    for (let col = 0; col < 16; col++) {
      const x = -7.75 + col * 1.0 + (row % 2 ? 0.5 : 0);
      if (x > 8) continue;
      b.add(boxGeo(V(x - 0.48, 0.02, z - 0.22), V(x + 0.48, 0.08, z + 0.22)), row % 2 ? goldB : goldA);
    }
  }
  b.build(g);
  const slab = new THREE.Mesh(new THREE.BoxGeometry(16.5, 0.05, 8.5),
    new THREE.MeshBasicMaterial({ color: "#2a7fd0", transparent: true, opacity: 0.32, depthWrite: false }));
  slab.position.set(0, 0.35, 0);
  g.add(slab);
  return g;
};

/** a piranha: speckled silver flattened body, red belly + orange jaw, big dark
 *  eyes, black forked tail, dorsal fin. ~0.35 m long — the red-bellied piranha
 *  of the Amazon (REFERENCES.md #5). Built nose toward +x; world.ts swims a
 *  school of them in a circle around Martin. */
export const piranhaGroup = (): THREE.Group => {
  const g = new THREE.Group();
  const silver = lam("msPirSilver", () => ({ map: piranhaTex() })); // speckled silver flank (REFERENCES.md #5)
  const red = lam("msPirRed", () => ({ color: "#c8322a" }));
  const fin = lam("msPirFin", () => ({ color: "#5a6a72" }));
  const tailM = lam("msPirTail", () => ({ color: "#26282c" })); // tail is near-black (reference)
  const jawM = lam("msPirJaw", () => ({ color: "#d8542a" })); // orange-red jaw + throat (reference)
  const eyeM = lam("msPirEye", () => ({ color: "#1a1a1a" }));
  const b = new Batch();
  // body ~0.57 m long (drawn 1.5x life size so the fish reads at a glance in
  // the wide shots); speckled silver top, red belly rimming the sides.
  const body = new THREE.SphereGeometry(1, 16, 10);
  body.applyMatrix4(new THREE.Matrix4().compose(V(0, 0, 0), new THREE.Quaternion(), V(0.29, 0.2, 0.075)));
  b.add(body, silver);
  const bel = new THREE.SphereGeometry(1, 12, 8);
  bel.applyMatrix4(new THREE.Matrix4().compose(V(0, -0.09, 0), new THREE.Quaternion(), V(0.23, 0.1, 0.085)));
  b.add(bel, red);
  const jaw = new THREE.SphereGeometry(1, 10, 8); // orange jaw/throat under the head
  jaw.applyMatrix4(new THREE.Matrix4().compose(V(0.14, -0.09, 0), new THREE.Quaternion(), V(0.09, 0.05, 0.06)));
  b.add(jaw, jawM);
  for (const s of [-1, 1] as const) { // big dark eyes
    const eye = new THREE.SphereGeometry(0.035, 8, 6);
    eye.applyMatrix4(new THREE.Matrix4().makeTranslation(0.13, 0.04, s * 0.065));
    b.add(eye, eyeM);
  }
  b.add(tri(V(-0.27, 0, 0), V(-0.48, 0.14, 0), V(-0.48, -0.14, 0)), tailM); // forked tail, black-edged (flat)
  b.add(tri(V(0.03, 0.19, 0), V(-0.12, 0.19, 0), V(-0.05, 0.35, 0)), fin); // dorsal fin
  b.build(g);
  return g;
};

/** the caiman: dark brown above (mottled, NO green), pale belly below, broad
 *  flat snout, long tapering tail, four short legs, two GOLD eyes riding on
 *  top of the head. ~2.2 m long — a spectacled caiman, the Amazon's floating
 *  log (REFERENCES.md #6). Built nose toward +x; world.ts drifts it along the
 *  lane. */
export const caimanGroup = (): THREE.Group => {
  const g = new THREE.Group();
  const top = lam("msCaiTop", () => ({ map: caimanTex() })); // dark brown + tan mottling, NO green (REFERENCES.md #6)
  const belly = lam("msCaiBelly", () => ({ color: "#c8b98a" }));
  const dark = lam("msCaiDark", () => ({ color: "#2e2014" }));
  const eyeM = lam("msCaiEye", () => ({ color: "#d8b93a" })); // glossy yellowish eyes (reference)
  const b = new Batch();
  const body = new THREE.SphereGeometry(1, 18, 12);
  body.applyMatrix4(new THREE.Matrix4().compose(V(0, 0, 0), new THREE.Quaternion(), V(0.7, 0.18, 0.22)));
  b.add(body, top);
  const bel = new THREE.SphereGeometry(1, 14, 10);
  bel.applyMatrix4(new THREE.Matrix4().compose(V(0, -0.08, 0), new THREE.Quaternion(), V(0.62, 0.1, 0.19)));
  b.add(bel, belly);
  // broad flat snout: a flattened box tapering toward the nose
  b.add(boxGeo(V(0.62, -0.06, -0.14), V(1.05, 0.08, 0.14)), top);
  // tail: long tapering flattened cone to the rear
  const tail = new THREE.ConeGeometry(0.16, 0.9, 8);
  tail.applyMatrix4(new THREE.Matrix4().compose(V(-1.1, 0, 0),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, Math.PI / 2)), V(1, 1, 1)));
  tail.scale(1, 1, 0.45);
  b.add(tail, dark);
  // back ridges: three small bumps along the spine
  for (let k = 0; k < 3; k++) {
    const ridge = new THREE.ConeGeometry(0.05, 0.12, 6);
    ridge.applyMatrix4(new THREE.Matrix4().makeTranslation(-0.3 + k * 0.3, 0.2, 0));
    b.add(ridge, dark);
  }
  // four short legs, splayed out to the sides
  for (const [lx, lz] of [[0.35, 0.24], [0.35, -0.24], [-0.35, 0.24], [-0.35, -0.24]] as const) {
    const leg = new THREE.CylinderGeometry(0.045, 0.05, 0.22, 6);
    leg.applyMatrix4(new THREE.Matrix4().compose(V(lx, -0.14, lz),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(lz > 0 ? 0.5 : -0.5, 0, 0)), V(1, 1, 1)));
    b.add(leg, dark);
  }
  // eyes: two small GOLD bumps riding on top of the head (reference: glossy yellowish eye)
  for (const s of [-1, 1] as const) {
    const eye = new THREE.SphereGeometry(0.045, 8, 6);
    eye.applyMatrix4(new THREE.Matrix4().makeTranslation(0.78, 0.1, s * 0.08));
    b.add(eye, eyeM);
  }
  b.build(g);
  return g;
};

/** the anaconda coiled on a floating log: a thick olive-green tube winding
 *  three loops around a brown log, head raised at one end. ~4 m of snake —
 *  "as long as a bus" is the narration's stretch; the coil reads instantly. */
export const anacondaGroup = (): THREE.Group => {
  const g = new THREE.Group();
  const logM = lam("msLog", () => ({ color: "#6a4a30" }));
  const snakeM = lam("msSnake", () => ({ color: "#4a5a2a" }));
  const snakeD = lam("msSnakeD", () => ({ color: "#2a3a1a" }));
  const b = new Batch();
  const log = new THREE.CylinderGeometry(0.22, 0.26, 3.4, 10);
  log.applyMatrix4(new THREE.Matrix4().compose(V(0, 0.22, 0),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, Math.PI / 2)), V(1, 1, 1)));
  b.add(log, logM);
  // three coils around the log: torus rings, slightly offset along the log
  for (let k = 0; k < 3; k++) {
    const coil = new THREE.TorusGeometry(0.3, 0.13, 8, 18);
    coil.applyMatrix4(new THREE.Matrix4().compose(V(-0.8 + k * 0.8, 0.22, 0),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.PI / 2, 0)), V(1, 1, 1)));
    b.add(coil, k % 2 ? snakeD : snakeM);
  }
  // black oval spots + yellow-centred dots (REFERENCES.md #7): the reference
  // anaconda is COVERED in large black ovals — plain olive coils are "kira-kira".
  // The coils wrap the log (axis x); spots sit on the upper half of each coil.
  const spotM = lam("msSnakeSpot", () => ({ color: "#1a1a12" }));
  const yelM = lam("msSnakeYel", () => ({ color: "#c8a83a" }));
  for (let k = 0; k < 3; k++) {
    const cx = -0.8 + k * 0.8;
    for (const [th, isY] of [[0.5, false], [0.9, true], [1.3, false], [1.8, false], [2.3, true]] as const) {
      const sp = new THREE.SphereGeometry(1, 8, 6);
      sp.applyMatrix4(new THREE.Matrix4().compose(
        V(cx + (k % 2 ? 0.03 : -0.03), 0.22 + 0.42 * Math.sin(th), 0.42 * Math.cos(th)),
        new THREE.Quaternion(), V(0.085, 0.035, 0.06)));
      b.add(sp, isY ? yelM : spotM);
    }
  }
  // raised head at the front end of the log
  const head = new THREE.SphereGeometry(0.16, 10, 8);
  head.applyMatrix4(new THREE.Matrix4().compose(V(1.35, 0.55, 0), new THREE.Quaternion(), V(1.3, 0.9, 0.9)));
  b.add(head, snakeM);
  const neck = new THREE.CylinderGeometry(0.1, 0.13, 0.5, 8);
  neck.applyMatrix4(new THREE.Matrix4().compose(V(1.2, 0.32, 0),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, -0.5)), V(1, 1, 1)));
  b.add(neck, snakeM);
  for (const s of [-1, 1] as const) { // dark eyes on the raised head
    const eye = new THREE.SphereGeometry(0.032, 8, 6);
    eye.applyMatrix4(new THREE.Matrix4().makeTranslation(1.44, 0.58, s * 0.12));
    b.add(eye, spotM);
  }
  b.build(g);
  return g;
};

/** the stingray: a flat tan-brown diamond with ocelli rings + a long thin tail,
 *  lying just under the surface. ~1.2 m across (REFERENCES.md #8). Built flat
 *  on the water (y=0 plane). */
export const stingrayGroup = (): THREE.Group => {
  const g = new THREE.Group();
  const ray = lam("msRay", () => ({ map: stingrayTex() })); // ocelli pattern; the map IS the colour
  const tailM = lam("msRayTail", () => ({ color: "#4a3826" }));
  const eyeM = lam("msRayEye", () => ({ color: "#2a2018" }));
  const b = new Batch();
  b.add(tri(V(0.6, 0, 0), V(0, 0, 0.55), V(-0.6, 0, 0)), ray);
  b.add(tri(V(0.6, 0, 0), V(-0.6, 0, 0), V(0, 0, -0.55)), ray);
  for (const s of [-1, 1] as const) { // two eyes on top of the disc
    const eye = new THREE.SphereGeometry(0.03, 8, 6);
    eye.applyMatrix4(new THREE.Matrix4().makeTranslation(0.15, 0.03, s * 0.08));
    b.add(eye, eyeM);
  }
  const tail = new THREE.CylinderGeometry(0.02, 0.008, 1.1, 6);
  tail.applyMatrix4(new THREE.Matrix4().compose(V(-1.1, 0, 0),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, Math.PI / 2)), V(1, 1, 1)));
  b.add(tail, tailM);
  b.build(g);
  return g;
};

/** the blood cloud (snap shot S4b only): red translucent blobs + a painted
 *  gradient disc on the water where the crew threw the buckets (Sun Kink std
 *  7: effects are painted, not flat discs). Built into its OWN group so the
 *  world can hide it outside S4b. */
const bloodCloudGroup = (): THREE.Group => {
  const g = new THREE.Group();
  const disc = new THREE.Mesh(new THREE.CircleGeometry(2.2, 20),
    new THREE.MeshBasicMaterial({ map: bloodTex(), transparent: true, opacity: 0.9, depthWrite: false }));
  disc.rotation.x = -Math.PI / 2; disc.position.y = 0.04;
  g.add(disc);
  for (let k = 0; k < 4; k++) {
    const blob = new THREE.Mesh(new THREE.SphereGeometry(0.5 + (k % 2) * 0.3, 10, 8),
      new THREE.MeshBasicMaterial({ color: "#8a1010", transparent: true, opacity: 0.5, depthWrite: false }));
    blob.scale.y = 0.35;
    blob.position.set(Math.cos(k * 1.7) * 1.1, 0.08, Math.sin(k * 1.7) * 0.9);
    g.add(blob);
  }
  return g;
};

/** a red bucket the crew tips over the rail (S4b): small tapered cylinder. */
export const bucketGroup = (): THREE.Group => {
  const g = new THREE.Group();
  const b = new Batch();
  const red = lam("msBucket", () => ({ color: "#c8322a" }));
  const dark = lam("msBucketD", () => ({ color: "#5a2018" }));
  b.add(new THREE.CylinderGeometry(0.22, 0.16, 0.3, 12), red, new THREE.Matrix4().makeTranslation(0, 0.15, 0));
  b.add(new THREE.TorusGeometry(0.2, 0.02, 6, 14), dark, new THREE.Matrix4().makeTranslation(0, 0.3, 0));
  b.build(g);
  return g;
};

/** a stretcher on the Belém dock (S7): two poles + canvas, waiting for Martin. */
const stretcherGroup = (): THREE.Group => {
  const g = new THREE.Group();
  const b = new Batch();
  const wood = lam("msStretchWood", () => ({ color: "#8a6a4a" }));
  const canvas = lam("msStretchCanvas", () => ({ color: "#e8e2d2" }));
  for (const s of [-1, 1] as const) {
    b.add(new THREE.CylinderGeometry(0.04, 0.04, 2.2, 8).rotateX(Math.PI / 2), wood,
      new THREE.Matrix4().makeTranslation(0, 0.55, s * 0.35));
  }
  b.add(boxGeo(V(-1.0, 0.5, -0.32), V(1.0, 0.56, 0.32)), canvas);
  for (const [lx, lz] of [[-0.9, -0.3], [-0.9, 0.3], [0.9, -0.3], [0.9, 0.3]] as const) {
    b.add(new THREE.CylinderGeometry(0.03, 0.03, 0.5, 6), wood, new THREE.Matrix4().makeTranslation(lx, 0.25, lz));
  }
  b.build(g);
  return g;
};

/** wooden place-name sign on two posts; the board faces `yaw` (Sun Kink std 6:
 *  props carry real readable text). */
const signProp = (b: Batch, text: string, x: number, y: number, z: number, yaw: number) => {
  const postM = lam("msSignPost", () => ({ color: "#6e4b33" }));
  for (const s of [-0.7, 0.7] as const) {
    const px = x + Math.cos(yaw) * s, pz = z - Math.sin(yaw) * s;
    b.add(new THREE.CylinderGeometry(0.06, 0.06, 0.9, 8), postM, new THREE.Matrix4().makeTranslation(px, y + 0.45, pz));
  }
  const geo = new THREE.PlaneGeometry(1.8, 0.56);
  geo.applyMatrix4(new THREE.Matrix4().compose(V(x, y + 0.75, z),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(0, yaw, 0)), V(1, 1, 1)));
  b.add(geo, lam("msSign_" + text, () => ({ map: signTex(text), side: THREE.DoubleSide })));
};

/** Iquitos stilt house (REFERENCES.md #9): posts + plank floor + plank walls
 *  + colourful door + STEEP palm-thatch roof + porch + ladder. Floor ~1 m
 *  above the bank top (y0 = 1.3 + 1.0); faces the river (+x). Replaces the
 *  European townhouses at Atalaya — the wrong architecture for Amazon Peru. */
export const stiltHouse = (b: Batch, x: number, z: number, w: number, d: number, doorCol: string) => {
  const y0 = 2.3; // floor level (bank top 1.3 + 1.0 m stilts)
  const postM = lam("msStiltPost", () => ({ color: "#6e4b33" }));
  const wallM = lam("msStiltWall", () => ({ map: planks() }));
  const thatchM = lam("msThatch", () => ({ map: thatchTex() }));
  const doorM = lam("msStiltDoor" + doorCol.slice(1), () => ({ color: doorCol }));
  const darkM = lam("msStiltDark", () => ({ color: "#2a2018" }));
  // posts: 6, bank top (1.3) -> floor (2.3)
  for (const [px, pz] of [[-w / 2 + 0.4, -d / 2 + 0.4], [-w / 2 + 0.4, d / 2 - 0.4], [w / 2 - 0.4, -d / 2 + 0.4], [w / 2 - 0.4, d / 2 - 0.4], [0, -d / 2 + 0.4], [0, d / 2 - 0.4]] as const) {
    b.add(new THREE.CylinderGeometry(0.09, 0.11, 1.1, 8), postM, new THREE.Matrix4().makeTranslation(x + px, 1.75, z + pz));
  }
  // plank floor + plank walls (2.4 m high)
  b.add(boxGeo(V(x - w / 2, y0, z - d / 2), V(x + w / 2, y0 + 0.15, z + d / 2)), wallM);
  b.add(boxGeo(V(x - w / 2, y0 + 0.15, z - d / 2), V(x + w / 2, y0 + 2.55, z + d / 2)), wallM);
  // colourful door + 2 dark windows on the river (+x) face
  b.add(boxGeo(V(x + w / 2, y0 + 0.15, z - 0.55), V(x + w / 2 + 0.08, y0 + 1.95, z + 0.55)), doorM);
  b.add(boxGeo(V(x + w / 2, y0 + 1.5, z - 2.2), V(x + w / 2 + 0.06, y0 + 2.1, z - 1.5)), darkM);
  b.add(boxGeo(V(x + w / 2, y0 + 1.5, z + 1.5), V(x + w / 2 + 0.06, y0 + 2.1, z + 2.2)), darkM);
  // steep thatch roof: ridge along z at y0+4.5, eaves at y0+2.6 overhanging 0.7 m
  const ry = y0 + 4.5, ey = y0 + 2.6, e = w / 2 + 0.7, dz = d / 2 + 0.7;
  b.add(quad(V(x, ry, z - dz), V(x, ry, z + dz), V(x + e, ey, z + dz), V(x + e, ey, z - dz)), thatchM);
  b.add(quad(V(x, ry, z + dz), V(x, ry, z - dz), V(x - e, ey, z - dz), V(x - e, ey, z + dz)), thatchM);
  // porch platform + ladder down to the bank
  b.add(boxGeo(V(x + w / 2, y0, z - 1), V(x + w / 2 + 1.2, y0 + 0.12, z + 1)), wallM);
  const lad = new THREE.CylinderGeometry(0.05, 0.05, 1.6, 6);
  lad.applyMatrix4(new THREE.Matrix4().compose(V(x + w / 2 + 1.1, 1.8, z),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, -0.5)), V(1, 1, 1)));
  b.add(lad, postM);
};

/** emergent kapok (REFERENCES.md #2): tall straight grey trunk, wide flat
 *  umbrella canopy far above the forest, buttress fins at the base. The
 *  reference kapok is NOT a green ball on a stick. */
export const kapokGroup = (b: Batch, x: number, z: number, h: number) => {
  const bark = lam("msKapokBark", () => ({ color: "#8a7a68" }));
  const leaf = leafMat(2); // pale emergent crown (aerial: pale crowns above the canopy)
  const trunk = new THREE.CylinderGeometry(0.35, 0.55, h, 8);
  trunk.applyMatrix4(new THREE.Matrix4().makeTranslation(x, h / 2, z));
  b.add(trunk, bark);
  for (let k = 0; k < 4; k++) { // buttress fins at the base
    const a = (k * Math.PI) / 2 + 0.4;
    b.add(tri(V(x + Math.cos(a) * 0.5, 0.06, z + Math.sin(a) * 0.5),
      V(x + Math.cos(a) * 1.4, 0.06, z + Math.sin(a) * 1.4),
      V(x + Math.cos(a) * 0.5, 1.6, z + Math.sin(a) * 0.5)), bark);
  }
  const lobe = lobeGeo(1);
  for (let k = 0; k < 5; k++) { // wide flat umbrella canopy
    const a = (k * Math.PI * 2) / 5 + 0.3;
    b.add(lobe, leaf, new THREE.Matrix4().compose(V(x + Math.cos(a) * 2.6, h + 0.6 + (k % 2) * 0.5, z + Math.sin(a) * 2.6),
      yawQ(a), V(3.0, 0.9, 3.0)));
  }
  b.add(lobe, leaf, new THREE.Matrix4().compose(V(x, h + 1.6, z), yawQ(0.7), V(3.4, 1.0, 3.4)));
};

/** weathered wooden dugout canoe (REFERENCES.md #7): long, narrow, hollowed
 *  log, low in the water, single-bladed wooden paddle. Replaces the yellow
 *  plastic kayak — the wrong object for the Amazon. */
export const dugoutCanoeGroup = (): THREE.Group => {
  const g = new THREE.Group();
  const wood = lam("msDugWood", () => ({ map: beam() }));
  const dark = lam("msDugDark", () => ({ color: "#2a2018" }));
  const b = new Batch();
  // hull: long narrow weathered log
  const hull = new THREE.SphereGeometry(1, 18, 10);
  hull.applyMatrix4(new THREE.Matrix4().compose(V(0, 0, 0), new THREE.Quaternion(), V(1.7, 0.18, 0.28)));
  b.add(hull, wood);
  // hollowed interior: dark slot breaking the hull top
  const hollow = new THREE.SphereGeometry(1, 14, 8);
  hollow.applyMatrix4(new THREE.Matrix4().compose(V(0, 0.14, 0), new THREE.Quaternion(), V(1.4, 0.07, 0.19)));
  b.add(hollow, dark);
  // rim rails along the gunwales
  for (const s of [-1, 1] as const) {
    const rim = new THREE.CylinderGeometry(0.03, 0.03, 2.6, 6);
    rim.applyMatrix4(new THREE.Matrix4().compose(V(0, 0.13, s * 0.2),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, Math.PI / 2)), V(1, 1, 1)));
    b.add(rim, wood);
  }
  // single-bladed wooden paddle lying across the canoe
  const shaft = new THREE.CylinderGeometry(0.03, 0.03, 1.9, 6);
  shaft.applyMatrix4(new THREE.Matrix4().compose(V(0.2, 0.18, 0),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0.5, Math.PI / 2)), V(1, 1, 1)));
  b.add(shaft, wood);
  b.add(boxGeo(V(1.0, 0.14, -0.09), V(1.5, 0.22, 0.09)), wood); // wide flat blade
  b.build(g);
  return g;
};

export const buildAmazon = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []): { bloodCloud: THREE.Group } => {
  const b = new Batch(), r = rng(11);
  sight = rays;
  void kit;
  const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length) % a.length];
  void pick;
  const mud = lam("msMud", () => ({ map: stoneHD("msMud") }));
  const wood = lam("msWood", () => ({ color: "#8a6a4a" }));
  const pierTop = lam("msPierTop", () => ({ map: planks() }));

  // ---- Atalaya: the raised muddy riverbank + bank face + wooden pier ----
  b.add(quad(V(-64, 1.3, -24), V(-39.5, 1.3, -24), V(-39.5, 1.3, 24), V(-64, 1.3, 24)), mud);
  b.add(boxGeo(V(-40.5, 0, -24), V(-39.5, 1.3, 24), 4), mud); // bank face
  // wooden pier jutting into the river from the bank (plank-textured top)
  b.add(boxGeo(V(-41, 1.0, -1.5), V(-37.5, 1.18, 1.5)), pierTop);
  for (const [px, pz] of [[-40.5, -1.2], [-40.5, 1.2], [-38, -1.2], [-38, 1.2]] as const) {
    b.add(new THREE.CylinderGeometry(0.09, 0.09, 1.2, 8), wood, new THREE.Matrix4().makeTranslation(px, 0.6, pz));
  }
  // ---- Atalaya houses: Iquitos stilt houses facing the river (+x) ----
  // (REFERENCES.md #9 — the European townhouses were the wrong architecture)
  stiltHouse(b, -56, -16, 7, 6, "#3f6fb5");
  stiltHouse(b, -56, -8, 7, 6, "#4f8a5a");
  stiltHouse(b, -56, 0, 7, 6, "#c8352c");
  stiltHouse(b, -56, 8, 7, 6, "#e8c33a");
  stiltHouse(b, -56, 16, 7, 6, "#2f8a7a");
  // ---- Belém houses: facing the river (-x) ----
  house(b, 62, -12, -Math.PI / 2, 7, 6, 7, 3, 0.06);
  house(b, 62, 0, -Math.PI / 2, 7, 6, 8.4, 6, 0.06);
  house(b, 62, 12, -Math.PI / 2, 7, 6, 7, 7, 0.06);
  // ---- place-name signs (readable props, Sun Kink std 6) ----
  signProp(b, "ATALAYA", -39.2, 1.3, -5, Math.PI / 2); // faces the river (+x)
  signProp(b, "BELÉM", 44, 0.06, 8, 0); // faces the river/cameras (+z)
  // ---- dock umbrellas (Belém) ----
  umbrellaProp(b, 48, -6, "#c8352c");
  umbrellaProp(b, 54, 8, "#e8c33a");
  umbrellaProp(b, 60, -2, "#3f6fb5");
  // ---- floating logs drifting in the river (wood-grain, not flat brown) ----
  const logM = lam("msFloatLog", () => ({ map: beam() }));
  ([[-25, -14, 0.4], [-8, 16, 1.2], [6, -18, 2.1], [18, 14, 0.8], [28, -12, 1.8]] as const).forEach(([x, z, yaw]) => {
    const log = new THREE.CylinderGeometry(0.22, 0.26, 3.0, 10);
    log.applyMatrix4(new THREE.Matrix4().compose(V(x, 0.06, z),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(0, yaw, Math.PI / 2)), V(1, 1, 1)));
    b.add(log, logM);
  });
  // ---- the rainforest: dense round + tall trees along BOTH banks, two rows deep ----
  // (HARUS BANYAK — Kondo 1 Des 2026: the jungle must be dense, never empty.)
  const TREES: [number, number, number, string][] = [];
  const hh2 = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
  for (let i = 0; i < 34; i++) {
    const x = -155 + i * 9.4 + hh2(i, 1) * 4;
    for (const [zBase, sgn] of [[-36, -1], [36, 1]] as const) {
      const z = zBase + sgn * hh2(i, 2) * 22;
      const h = 6 + hh2(i, 3) * 5;
      const kind = hh2(i, 4) < 0.45 ? "tree_oak" : hh2(i, 4) < 0.75 ? "tree_default" : "tree_detailed";
      TREES.push([x, z, h, kind]);
      const z2 = zBase + sgn * (24 + hh2(i, 5) * 22);
      TREES.push([x + 4.5, z2, 7 + hh2(i, 6) * 5, hh2(i, 7) < 0.5 ? "tree" : "tree_fat"]);
    }
  }
  // extra trees behind the villages so no shot ends in empty ground
  for (let i = 0; i < 8; i++) {
    TREES.push([-62 - hh2(i, 8) * 6, -22 + i * 6, 7 + hh2(i, 9) * 3, "tree_oak"]);
    TREES.push([66 + hh2(i, 10) * 6, -20 + i * 5.5, 7 + hh2(i, 11) * 3, "tree_default"]);
  }
  for (const [x, z, h, kind] of TREES) prop(b, {}, kind, x, 0.06, z, h, hh2(x, z) * 6.28);
  // ---- kapok emergents: 6 giant trees towering above the jungle (REFERENCES.md #2) ----
  kapokGroup(b, -120, -45, 14);
  kapokGroup(b, -60, 48, 15);
  kapokGroup(b, 0, -48, 13);
  kapokGroup(b, 40, 45, 14);
  kapokGroup(b, 90, -42, 15);
  kapokGroup(b, -140, 40, 13);
  // ---- bank-edge bushes: thick green tufts along both waterlines ----
  for (let i = 0; i < 22; i++) {
    const x = -150 + i * 14.5 + hh2(i, 12) * 5;
    prop(b, {}, "plant_bushLarge", x, 0.06, -31.5 - hh2(i, 13) * 1.5, 1.2 + hh2(i, 14) * 0.8, 0);
    prop(b, {}, "plant_bush", x + 7, 0.06, 31.5 + hh2(i, 15) * 1.5, 1.2 + hh2(i, 16) * 0.8, 0);
  }
  // ---- irregular rocks at the waterline (skill: rocks are irregular, varied colour) ----
  const rockCols = ["#6a6258", "#7a6a52", "#5a5248", "#8a7a62"];
  for (let i = 0; i < 10; i++) {
    const rx = -140 + i * 30 + hh2(i, 20) * 8;
    const rz = (i % 2 ? -31 : 31) + hh2(i, 21) * 1.5 * (i % 2 ? -1 : 1);
    const rs = 0.5 + hh2(i, 22) * 0.9;
    const rock = new THREE.IcosahedronGeometry(1, 0);
    rock.applyMatrix4(new THREE.Matrix4().compose(V(rx, 0.15, rz),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(hh2(i, 23) * 3, hh2(i, 24) * 3, hh2(i, 25) * 3)),
      V(rs, rs * (0.5 + hh2(i, 26) * 0.3), rs * (0.7 + hh2(i, 27) * 0.4))));
    b.add(rock, lam("msRock" + (i % 4), () => ({ color: rockCols[i % 4] })));
  }
  for (let i = 0; i < 3; i++) { // a few boulders on the Belém mud bank
    const rx = 40 + i * 3 + hh2(i, 28) * 2, rz = -10 + i * 8;
    const rs = 0.6 + hh2(i, 29) * 0.7;
    const rock = new THREE.IcosahedronGeometry(1, 0);
    rock.applyMatrix4(new THREE.Matrix4().compose(V(rx, 0.2, rz),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(hh2(i, 30) * 3, hh2(i, 31) * 3, 0)),
      V(rs, rs * 0.6, rs * 0.8)));
    b.add(rock, lam("msRockB" + i, () => ({ color: rockCols[i % 4] })));
  }
  // ---- distant jungle hills ringing the horizon (pale + hazy: atmospheric
  // perspective — far things are washed out, Sun Kink std 3) ----
  const hill = new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2);
  const hm = [lam("msMtA", () => ({ color: "#7a9a72" })), lam("msMtB", () => ({ color: "#6a8a68" })), lam("msMtC", () => ({ color: "#86a87e" }))];
  ([[-320, 260, 200, 70, 130], [160, 380, 240, 85, 150], [420, 140, 180, 60, 130], [-420, -120, 200, 55, 150], [-80, -400, 260, 75, 150],
    [330, -330, 220, 70, 140], [520, -60, 170, 50, 130], [-560, 80, 210, 60, 150]] as const).forEach(([x, z, sx, sy, sz], i) =>
    b.add(hill, hm[i % 3], new THREE.Matrix4().compose(V(x, -2, z), new THREE.Quaternion(), V(sx, sy, sz))));
  b.build(root);
  // ---- the blood cloud (its own group: hidden outside S4b) ----
  const bloodCloud = bloodCloudGroup();
  root.add(bloodCloud);
  // ---- the stretcher on the Belém dock ----
  const stretcher = stretcherGroup();
  stretcher.position.set(49, 0.06, 7);
  stretcher.rotation.y = 0.5;
  root.add(stretcher);
  sight = [];
  return { bloodCloud };
};
