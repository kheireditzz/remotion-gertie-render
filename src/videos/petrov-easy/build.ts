// Static scenery for Alex Honnold / El Capitan: the granite wall with painted
// texture + real 3D relief (ledges, crack grooves, boulders, wall pines), the
// Yosemite valley (tents, campfire, telescopes, piano cutaway, Oscar on its
// display rock, boulders, distant mountains), merged batches (one mesh per
// material). Reuses the template's Batch / house / prop / addVeg / paint helpers.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { D0 } from "./story";
import { brick, rng, ctex, rep, facadeHD, roofHD, stoneHD } from "./paint";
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
  for (let k = 0; k < 46; k++) {
    const x = r() * 256, y = 10 + r() * 108, rad = 5 + r() * 9, light = y < 64 ? r() < 0.7 : r() < 0.25;
    for (const ox of [-256, 0, 256]) {
      g.strokeStyle = light ? "rgba(225,255,170,0.22)" : "rgba(20,70,30,0.2)"; g.lineWidth = 2.5; g.lineCap = "round";
      g.beginPath(); g.arc(x + ox, y + rad * 0.6, rad, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
    }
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

// ---------------- Serpukhov-15: the bunker, the command room, space, toast ----------------
// HARUS BENER-BENER MIRIP ASLI (Kondo, 3 Des 2026): the bunker, the radar screens,
// the control panels and the missiles must look like the real thing in 1 second —
// a concrete command bunker with rows of consoles and one big wall screen, green
// radar scopes with sweep + rings, a Minuteman ICBM (long white body, pointed
// nose, stage bands, tail fins, flame), an Oko satellite (box body + solar wings
// + dish). Nothing "kira-kira".
import { MOUND, DISH1, DISH2, MAST, SCREEN, SCREEN_W, SCREEN_H, PETROV_DESK, PHONE, SCOPE, EARTH, EARTH_R, SAT, TOASTER } from "./story";
import { NOINK } from "./ink";

/** painted concrete: grey-green with stains + panel lines (command-room walls) */
const concreteTex = () => ctex("concretePV", 512, 512, (g, r) => {
  g.fillStyle = "#8a8d84"; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 60; k++) {
    const x = r() * 512, y = r() * 512, rad = 20 + r() * 70;
    g.fillStyle = r() < 0.5 ? "rgba(90,95,85,0.10)" : "rgba(160,160,150,0.10)";
    g.beginPath(); g.ellipse(x, y, rad, rad * 0.6, r() * 3, 0, Math.PI * 2); g.fill();
  }
  g.strokeStyle = "rgba(60,62,58,0.35)"; g.lineWidth = 2;
  for (let x = 0; x <= 512; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke(); }
  for (let y = 0; y <= 512; y += 128) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
  for (let k = 0; k < 800; k++) {
    g.fillStyle = r() < 0.5 ? "rgba(60,60,55,0.12)" : "rgba(180,180,170,0.10)";
    g.fillRect(r() * 512, r() * 512, 2, 2);
  }
});
const concreteMat = () => lam("concretePV", () => ({ map: concreteTex() }));
const concreteDark = () => lam("concreteDarkPV", () => ({ color: "#6a6d64" }));
/** the big wall screen: dark world map (North America left, Eurasia right),
 *  faint grid + red dashed arcs from the US missile fields to the USSR. The
 *  LAUNCH text and the missile icons are SEPARATE planes (they flash / appear). */
const screenTex = () => ctex("screenPV", 1024, 288, (g) => {
  g.fillStyle = "#0a1420"; g.fillRect(0, 0, 1024, 288);
  g.strokeStyle = "rgba(60,140,120,0.25)"; g.lineWidth = 1;
  for (let x = 0; x <= 1024; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 288); g.stroke(); }
  for (let y = 0; y <= 288; y += 48) { g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke(); }
  // continents: simplified but recognisable — North America (left), Eurasia (right)
  g.fillStyle = "#1d4a3a";
  g.beginPath(); // North America
  g.moveTo(90, 120); g.lineTo(150, 70); g.lineTo(230, 60); g.lineTo(290, 100); g.lineTo(270, 160); g.lineTo(210, 210); g.lineTo(140, 200); g.lineTo(100, 160); g.closePath(); g.fill();
  g.beginPath(); // Greenland
  g.moveTo(330, 40); g.lineTo(370, 30); g.lineTo(390, 60); g.lineTo(350, 80); g.closePath(); g.fill();
  g.beginPath(); // Eurasia
  g.moveTo(560, 80); g.lineTo(660, 50); g.lineTo(820, 45); g.lineTo(930, 80); g.lineTo(950, 150); g.lineTo(880, 210); g.lineTo(760, 220); g.lineTo(640, 190); g.lineTo(570, 140); g.closePath(); g.fill();
  g.fillStyle = "rgba(120,200,170,0.5)"; g.font = "bold 20px sans-serif"; g.fillText("USA", 150, 150); g.fillText("USSR", 730, 140);
  // red dashed arcs: US missile fields -> USSR
  g.strokeStyle = "#e03030"; g.lineWidth = 3; g.setLineDash([10, 8]);
  for (const [y0, y1] of [[110, 110], [130, 140], [150, 120]] as const) {
    g.beginPath(); g.moveTo(230, y0); g.quadraticCurveTo(480, 30, 740, y1); g.stroke();
  }
  g.setLineDash([]);
});
/** red LAUNCH text (its own plane — world.ts pulses its opacity with the alarm) */
const launchTex = () => ctex("launchPV", 1024, 128, (g) => {
  g.clearRect(0, 0, 1024, 128);
  g.fillStyle = "#ff2a1a"; g.font = "900 96px 'Arial Black', sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("LAUNCH", 512, 68);
});
/** a Minuteman ICBM in profile (its own plane per blip): long white body,
 *  black nose tip, pointed nose cone, stage bands, 4 tail fins, orange flame. */
const missileTex = () => ctex("missilePV", 256, 128, (g) => {
  g.clearRect(0, 0, 256, 128);
  // flame (tail, left)
  const fl = g.createLinearGradient(0, 64, 70, 64);
  fl.addColorStop(0, "rgba(255,180,40,0)"); fl.addColorStop(0.6, "rgba(255,140,30,0.95)"); fl.addColorStop(1, "rgba(255,220,120,0.95)");
  g.fillStyle = fl; g.beginPath(); g.moveTo(70, 44); g.lineTo(0, 64); g.lineTo(70, 84); g.closePath(); g.fill();
  // body (white, slight shading)
  const bd = g.createLinearGradient(0, 40, 0, 88);
  bd.addColorStop(0, "#ffffff"); bd.addColorStop(0.5, "#e8e8e2"); bd.addColorStop(1, "#b8b8b0");
  g.fillStyle = bd; g.fillRect(66, 44, 150, 40);
  // nose cone (pointed, right) + black tip
  g.fillStyle = "#e8e8e2"; g.beginPath(); g.moveTo(216, 44); g.lineTo(252, 64); g.lineTo(216, 84); g.closePath(); g.fill();
  g.fillStyle = "#1a1a1a"; g.beginPath(); g.moveTo(238, 55); g.lineTo(252, 64); g.lineTo(238, 73); g.closePath(); g.fill();
  // stage bands (dark)
  g.fillStyle = "#22242a"; g.fillRect(110, 44, 8, 40); g.fillRect(160, 44, 8, 40);
  // tail fins (4, two visible in profile)
  g.fillStyle = "#c8352c";
  g.beginPath(); g.moveTo(66, 44); g.lineTo(48, 22); g.lineTo(66, 36); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(66, 84); g.lineTo(48, 106); g.lineTo(66, 92); g.closePath(); g.fill();
  // outline
  g.strokeStyle = "rgba(20,20,24,0.9)"; g.lineWidth = 3; g.strokeRect(66, 44, 150, 40);
});
/** green radar scope: dark green, rings, crosshair, sweep wedge (+ 3 tiny blips
 *  on the console screens; the ground-radar scope is the EMPTY variant). */
const scopeTex = (empty: boolean) => ctex(empty ? "scopeEmptyPV" : "scopePV", 256, 256, (g) => {
  g.fillStyle = "#031a08"; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = "#2fae5f"; g.lineWidth = 2;
  for (const r of [40, 75, 110]) { g.beginPath(); g.arc(128, 128, r, 0, Math.PI * 2); g.stroke(); }
  g.beginPath(); g.moveTo(128, 8); g.lineTo(128, 248); g.moveTo(8, 128); g.lineTo(248, 128); g.stroke();
  g.fillStyle = "rgba(80,220,130,0.35)";
  g.beginPath(); g.moveTo(128, 128); g.arc(128, 128, 110, -0.5, 0.3); g.closePath(); g.fill();
  g.strokeStyle = "rgba(140,255,180,0.9)"; g.lineWidth = 3;
  g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + 110 * Math.cos(-0.5), 128 + 110 * Math.sin(-0.5)); g.stroke();
  if (!empty) {
    g.fillStyle = "#7dff9e";
    for (const [x, y] of [[170, 90], [90, 160], [200, 170]] as const) {
      g.beginPath(); g.arc(x, y, 5, 0, Math.PI * 2); g.fill();
    }
  }
});
/** Earth from space: blue oceans, green/brown continents, white cloud swirls */
const earthTex = () => ctex("earthPV", 1024, 512, (g, r) => {
  g.fillStyle = "#1a5a9e"; g.fillRect(0, 0, 1024, 512);
  const blotch = ["#3f7a3a", "#5a8a3a", "#8a7a4a", "#2f6b28"];
  for (let k = 0; k < 26; k++) {
    const x = r() * 1024, y = 60 + r() * 380, rx = 40 + r() * 120, ry = 25 + r() * 60;
    g.fillStyle = blotch[Math.floor(r() * blotch.length)]; g.globalAlpha = 0.85;
    g.beginPath(); g.ellipse(x, y, rx, ry, r() * 3, 0, Math.PI * 2); g.fill();
  }
  g.globalAlpha = 1;
  for (let k = 0; k < 30; k++) { // cloud swirls
    const x = r() * 1024, y = r() * 512, rx = 30 + r() * 80, ry = 8 + r() * 16;
    g.fillStyle = "rgba(255,255,255,0.75)";
    g.beginPath(); g.ellipse(x, y, rx, ry, (r() - 0.5) * 0.6, 0, Math.PI * 2); g.fill();
  }
});

/** a big early-warning radar dish on a mast: parabolic bowl + feed arm + mast + base.
 *  The bowl is a real shallow paraboloid cap, tilted up ~35°, facing the sky. */
const radarDish = (b: Batch, x: number, z: number, yaw: number) => {
  const bowl = lam("dishBowl", () => ({ color: "#cfd4d8", side: THREE.DoubleSide }));
  const steel = lam("dishSteel", () => ({ color: "#7a8490" }));
  const conc = lam("dishBase", () => ({ color: "#8a8d84" }));
  const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, 0, z);
  // concrete base + mast
  b.add(boxGeo(V(-1.6, 0, -1.6), V(1.6, 0.8, 1.6)), conc, m);
  b.add(new THREE.CylinderGeometry(0.35, 0.6, 6.5, 10), steel, m.clone().multiply(new THREE.Matrix4().makeTranslation(0, 4.0, 0)));
  // bowl: spherical cap, tilted up
  const cap = new THREE.SphereGeometry(2.6, 24, 12, 0, Math.PI * 2, 0, 0.42);
  cap.applyMatrix4(new THREE.Matrix4().compose(V(0, 7.6, 0),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.6, 0, 0)), V(1, 1, 1)));
  b.add(cap, bowl, m);
  // feed arm + horn at the focal point
  const arm = new THREE.CylinderGeometry(0.06, 0.06, 2.2, 6);
  arm.applyMatrix4(new THREE.Matrix4().compose(V(0, 8.6, 1.1),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(0.9, 0, 0)), V(1, 1, 1)));
  b.add(arm, steel, m);
  b.add(new THREE.SphereGeometry(0.22, 10, 8), steel, m.clone().multiply(new THREE.Matrix4().makeTranslation(0, 8.9, 1.9)));
};

/** a tall antenna mast with crossbars + a red tip light */
const antennaMast = (b: Batch, x: number, z: number) => {
  const steel = lam("mastSteel", () => ({ color: "#6a7078" }));
  const red = lam("mastRed", () => ({ color: "#c8352c" }));
  const m = new THREE.Matrix4().makeTranslation(x, 0, z);
  b.add(new THREE.CylinderGeometry(0.12, 0.45, 14, 8), steel, m.clone().multiply(new THREE.Matrix4().makeTranslation(0, 7, 0)));
  for (const y of [4, 7, 10, 12.5] as const) {
    b.add(boxGeo(V(-1.1, y - 0.06, -0.06), V(1.1, y + 0.06, 0.06)), steel, m);
  }
  b.add(new THREE.SphereGeometry(0.22, 10, 8), red, m.clone().multiply(new THREE.Matrix4().makeTranslation(0, 14.2, 0)));
};

/** the bunker mound: grass-covered concrete hill + entrance frame + steel door */
const moundProp = (b: Batch) => {
  const [mx, , mz] = MOUND;
  const grassM = lam("moundGrass", () => ({ color: "#4a7a3a" }));
  const conc = concreteMat();
  const doorM = lam("bunkerDoor", () => ({ color: "#2f4a34" }));
  const steel = lam("bunkerSteel", () => ({ color: "#3a3f45" }));
  // hill: flattened half-sphere, half-buried (centre y=-1)
  const hill = new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2);
  hill.applyMatrix4(new THREE.Matrix4().compose(V(mx, -1, mz), new THREE.Quaternion(), V(15, 6, 9)));
  b.add(hill, grassM);
  // entrance frame (concrete) + steel door, facing +z, PROUD of the mound front
  // (the hill surface at y=0 is z=-5.1, at y=3 it is z=-7.3 — the portal must
  // stick out of the hill, like a real bunker entrance)
  b.add(boxGeo(V(mx - 2.2, 0, -5.4), V(mx + 2.2, 3.4, -4.7)), conc);
  b.add(boxGeo(V(mx - 1.3, 0.05, -4.8), V(mx + 1.3, 3.0, -4.65)), doorM);
  // door ribs + handle
  for (const dx of [-0.8, 0, 0.8] as const) b.add(boxGeo(V(mx + dx - 0.08, 0.2, -4.64), V(mx + dx + 0.08, 2.85, -4.58)), steel);
  b.add(new THREE.SphereGeometry(0.12, 8, 6), steel, new THREE.Matrix4().makeTranslation(mx + 0.9, 1.4, -4.58));
  // concrete apron in front of the door
  b.add(boxGeo(V(mx - 5, 0, -11), V(mx + 5, 0.08, -3)), lam("apronPV", () => ({ color: "#9a9d94" })));
  // lamp posts flanking the door (lamps glow at night — basic material, world.ts)
  for (const s of [-1, 1] as const) {
    b.add(new THREE.CylinderGeometry(0.07, 0.09, 3.2, 8), steel, new THREE.Matrix4().makeTranslation(mx + s * 3.2, 1.6, -4.2));
    b.add(new THREE.SphereGeometry(0.22, 10, 8), lam("lampGlow", () => ({ color: "#ffd98a" })), new THREE.Matrix4().makeTranslation(mx + s * 3.2, 3.3, -4.2));
  }
};

/** one console desk: top slab + modesty panel + small radar screens + keyboards + phones */
const consoleDesk = (b: Batch, x0: number, x1: number, z: number, scopeX?: number) => {
  const deskM = lam("deskPV", () => ({ color: "#5a5a52" }));
  const deskTop = lam("deskTopPV", () => ({ color: "#3a3f45" }));
  const keyM = lam("keyPV", () => ({ color: "#2a2d33" }));
  const phoneM = lam("phoneBlackPV", () => ({ color: "#1a1a1e" }));
  const screenM = lam("consoleScreenPV", () => ({ map: scopeTex(false) }));
  const y = 0.78;
  b.add(boxGeo(V(x0, 0, z - 0.4), V(x1, y, z + 0.4)), deskM);
  b.add(boxGeo(V(x0 - 0.05, y, z - 0.45), V(x1 + 0.05, y + 0.06, z + 0.45)), deskTop);
  // small screens along the desk, tilted back, facing the operator (+z)
  const n = Math.max(1, Math.floor((x1 - x0) / 2.2));
  for (let i = 0; i < n; i++) {
    const sx = x0 + ((i + 0.5) / n) * (x1 - x0);
    if (scopeX !== undefined && Math.abs(sx - scopeX) < 1.2) continue; // the big scope lives here instead
    const scr = new THREE.PlaneGeometry(0.55, 0.42);
    scr.applyMatrix4(new THREE.Matrix4().compose(V(sx, y + 0.35, z + 0.1),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.35, 0, 0)), V(1, 1, 1)));
    b.add(scr, screenM);
    b.add(boxGeo(V(sx - 0.18, y + 0.06, z + 0.22), V(sx + 0.18, y + 0.12, z + 0.4)), keyM); // keyboard
    b.add(boxGeo(V(sx + 0.45, y + 0.06, z + 0.25), V(sx + 0.65, y + 0.2, z + 0.4)), phoneM); // phone
  }
};

/** Petrov's desk: bigger, with the RED telephone + papers + lamp */
const petrovDeskProp = (b: Batch) => {
  const [dx, , dz] = PETROV_DESK;
  const deskM = lam("deskPV2", () => ({ color: "#4a3f30" }));
  const deskTop = lam("deskTopPV2", () => ({ color: "#2f2a22" }));
  const red = lam("phoneRedPV", () => ({ color: "#c8352c" }));
  const paperM = lam("paperPV", () => ({ color: "#f4f0e6" }));
  const lampM = lam("deskLampPV", () => ({ color: "#2f6a43" }));
  b.add(boxGeo(V(dx - 1.1, 0, dz - 0.6), V(dx + 1.1, 0.8, dz + 0.6)), deskM);
  b.add(boxGeo(V(dx - 1.15, 0.8, dz - 0.65), V(dx + 1.15, 0.86, dz + 0.65)), deskTop);
  // the RED telephone (base + handset + coiled cord hint) at PHONE
  const [px, py, pz] = PHONE;
  b.add(boxGeo(V(px - 0.16, py, pz - 0.11), V(px + 0.16, py + 0.09, pz + 0.11)), red);
  const hs = new THREE.CylinderGeometry(0.045, 0.045, 0.34, 8);
  hs.applyMatrix4(new THREE.Matrix4().compose(V(px, py + 0.12, pz),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, Math.PI / 2)), V(1, 1, 1)));
  b.add(hs, red);
  // papers + a green desk lamp
  b.add(boxGeo(V(dx + 0.3, 0.87, dz - 0.3), V(dx + 0.75, 0.89, dz + 0.05)), paperM);
  b.add(boxGeo(V(dx + 0.35, 0.89, dz - 0.2), V(dx + 0.7, 0.91, dz + 0.0)), paperM);
  b.add(new THREE.CylinderGeometry(0.03, 0.03, 0.45, 6), lampM, new THREE.Matrix4().makeTranslation(dx - 0.85, 1.08, dz - 0.4));
  const shade = new THREE.ConeGeometry(0.16, 0.14, 10, 1, true);
  shade.applyMatrix4(new THREE.Matrix4().makeTranslation(dx - 0.85, 1.32, dz - 0.4));
  b.add(shade, lampM);
  b.add(new THREE.SphereGeometry(0.06, 8, 6), lam("lampBulb", () => ({ color: "#ffd98a" })), new THREE.Matrix4().makeTranslation(dx - 0.85, 1.26, dz - 0.4));
};

/** the ground-radar scope console: slanted cabinet + big EMPTY green scope */
const scopeConsoleProp = (b: Batch) => {
  const [sx, , sz] = SCOPE;
  const cabM = lam("scopeCabPV", () => ({ color: "#3a4a3a" }));
  const faceM = lam("scopeFacePV", () => ({ map: scopeTex(true) }));
  // slanted cabinet SITTING ON the desk (desk top y=0.78 — the cabinet must not
  // share the desk's faces or they z-fight): y 0.78..1.5
  b.add(boxGeo(V(sx - 0.7, 0.78, sz - 0.4), V(sx + 0.7, 1.5, sz + 0.4)), cabM);
  const face = new THREE.CircleGeometry(0.45, 24);
  face.applyMatrix4(new THREE.Matrix4().compose(V(sx, 1.32, sz + 0.42),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.42, 0, 0)), V(1, 1, 1)));
  b.add(face, faceM);
  // small buttons under the scope, on the cabinet front face
  for (let i = 0; i < 4; i++) {
    b.add(new THREE.SphereGeometry(0.04, 8, 6), lam(i % 2 ? "scopeBtnG" : "scopeBtnR", () => ({ color: i % 2 ? "#2fae5f" : "#c8352c" })),
      new THREE.Matrix4().makeTranslation(sx - 0.3 + i * 0.2, 1.0, sz + 0.42));
  }
};

/** the Oko satellite: box body + two solar wings + dish + antenna (MUST look real:
 *  a bus with gold foil, long panel wings, a white dish pointing at Earth). */
const satelliteProp = (g: THREE.Group) => {
  const [sx, sy, sz] = SAT;
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.4, 2.0),
    twoTone(new THREE.MeshLambertMaterial({ color: "#c9a24e" }), 0.15));
  body.position.set(sx, sy, sz);
  const panelM = twoTone(new THREE.MeshLambertMaterial({ color: "#1a3a8a" }), 0.15);
  for (const s of [-1, 1] as const) {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.06, 1.6), panelM);
    wing.position.set(sx + s * 2.3, sy, sz);
    g.add(wing);
    // panel grid lines
    const grid = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.07, 0.08), twoTone(new THREE.MeshLambertMaterial({ color: "#8a94b8" }), 0.15));
    grid.position.set(sx + s * 2.3, sy, sz);
    g.add(grid);
  }
  const dish = new THREE.Mesh(new THREE.SphereGeometry(0.7, 16, 8, 0, Math.PI * 2, 0, 0.5),
    twoTone(new THREE.MeshLambertMaterial({ color: "#e8e8e2", side: THREE.DoubleSide }), 0.15));
  dish.position.set(sx, sy - 0.9, sz);
  dish.rotation.x = Math.PI; // dish opens downward, at Earth
  g.add(dish);
  const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.6, 6),
    twoTone(new THREE.MeshLambertMaterial({ color: "#8a8d84" }), 0.15));
  ant.position.set(sx + 0.5, sy + 1.4, sz);
  g.add(ant);
  body.castShadow = false;
  g.add(body);
};

/** the toast cutaway: kitchen wall + counter + toaster + smoke alarm. The toast
 *  slice is exposed (world.ts pops it up at TOAST). */
const toastProp = (g: THREE.Group, toastSlice: THREE.Mesh) => {
  const [tx, , tz] = TOASTER;
  const wallM = twoTone(new THREE.MeshLambertMaterial({ color: "#e8dcc0" }), 0.15);
  const counterM = twoTone(new THREE.MeshLambertMaterial({ color: "#8a5a3c" }), 0.15);
  const chromeM = twoTone(new THREE.MeshLambertMaterial({ color: "#c8ccd2" }), 0.15);
  const alarmM = twoTone(new THREE.MeshLambertMaterial({ color: "#f4f0e6" }), 0.15);
  const redM = new THREE.MeshBasicMaterial({ color: "#e03030" });
  // back wall (4 x 3 m) + counter
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(4, 3), wallM);
  wall.position.set(tx, 1.5, tz - 0.6); g.add(wall);
  const counter = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.9, 0.7), counterM);
  counter.position.set(tx, 0.45, tz); g.add(counter);
  // toaster: chrome box with two slots + lever
  const toaster = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.42, 0.4), chromeM);
  toaster.position.set(tx, 1.11, tz); g.add(toaster);
  const slot = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.02, 0.1),
    twoTone(new THREE.MeshLambertMaterial({ color: "#1a1a1a" }), 0.15));
  slot.position.set(tx, 1.33, tz); g.add(slot);
  const lever = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.04, 0.12), chromeM);
  lever.position.set(tx + 0.38, 1.2, tz); g.add(lever);
  // toast slice (pops up): tan with a darker crust edge
  toastSlice.position.set(tx, 1.3, tz);
  g.add(toastSlice);
  // smoke alarm on the wall above the toaster (white disc + red LED)
  const alarm = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.08, 20), alarmM);
  alarm.rotation.x = Math.PI / 2; alarm.position.set(tx - 0.9, 2.5, tz - 0.55); g.add(alarm);
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), redM);
  led.position.set(tx - 0.9, 2.5, tz - 0.49); g.add(led);
};

export type BunkerBuilt = {
  space: THREE.Group; toast: THREE.Group; blips: THREE.Mesh[];
  launch: THREE.Mesh; alarmMats: THREE.MeshBasicMaterial[]; toastSlice: THREE.Mesh;
};

export const buildBunker = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []): BunkerBuilt => {
  const b = new Batch(), r = rng(23);
  sight = rays;
  void kit; void r;
  const conc = concreteMat(), concD = concreteDark();

  // ---- EXTERIOR: the mound, the dishes, the mast, the road ----
  moundProp(b);
  radarDish(b, DISH1[0], DISH1[2], 0.3);
  radarDish(b, DISH2[0], DISH2[2], -0.4);
  antennaMast(b, MAST[0], MAST[2]);
  // dirt road: bunker door -> gate (raised 0.04, anti-flicker; winding gives an UP normal)
  b.add(quad(V(-2, 0.04, -3), V(-2, 0.04, 30), V(2, 0.04, 30), V(2, 0.04, -3)),
    lam("roadPV", () => ({ color: "#8a6a4a" })));
  // perimeter fence posts along x=±18
  {
    const postM = lam("fencePV", () => ({ color: "#6e4b33" }));
    for (let z = -24; z <= 24; z += 6) for (const s of [-1, 1] as const) {
      b.add(boxGeo(V(s * 18 - 0.06, 0, z - 0.06), V(s * 18 + 0.06, 1.3, z + 0.06)), postM);
    }
    for (const s of [-1, 1] as const) {
      b.add(boxGeo(V(s * 18 - 0.03, 1.15, -24), V(s * 18 + 0.03, 1.25, 24)), postM);
    }
  }
  // bushes near the mound + along the road
  for (const [bx, bz] of [[-10, -4], [10, -2], [-8, 12], [9, 18], [-14, 22], [14, 26]] as const) {
    addVeg(b, "bush", bx, 0, bz, 1.0, bx * 13 + bz * 7, 0);
  }

  // ---- INTERIOR: the command room (x 56..84, z -12..8, ceiling y=7) ----
  // apron slab under the room (the exterior ground does not reach here)
  b.add(boxGeo(V(52, 0, -16), V(88, 0.05, 12)), lam("roomApronPV", () => ({ color: "#7a7d74" })));
  // floor (raised 0.06) + ceiling + 4 walls
  b.add(boxGeo(V(56, 0.06, -12), V(84, 0.1, 8)), lam("roomFloorPV", () => ({ color: "#5a5e55" })));
  b.add(boxGeo(V(56, 6.9, -12), V(84, 7, 8)), concD);
  b.add(boxGeo(V(56, 0, -12.1), V(84, 7, -12)), conc); // back wall (the screen wall)
  b.add(boxGeo(V(56, 0, 7.9), V(84, 7, 8)), conc);     // front wall
  b.add(boxGeo(V(55.9, 0, -12), V(56, 7, 8)), conc);    // left wall
  b.add(boxGeo(V(84, 0, -12), V(84.1, 7, 8)), conc);    // right wall
  // door on the front wall (z=8) + EXIT sign
  b.add(boxGeo(V(69, 0.1, 7.9), V(71.4, 3.0, 8.05)), lam("roomDoorPV", () => ({ color: "#2f4a34" })));
  // ---- the big wall screen + frame ----
  b.add(boxGeo(V(SCREEN[0] - SCREEN_W / 2 - 0.2, SCREEN[1] - SCREEN_H / 2 - 0.2, -12.05),
    V(SCREEN[0] + SCREEN_W / 2 + 0.2, SCREEN[1] + SCREEN_H / 2 + 0.2, -11.95)), lam("screenFramePV", () => ({ color: "#1a1a1e" })));
  const scr = new THREE.PlaneGeometry(SCREEN_W, SCREEN_H);
  b.add(scr, lam("screenPV", () => ({ map: screenTex() })), new THREE.Matrix4().makeTranslation(SCREEN[0], SCREEN[1], -11.9));
  // ---- consoles: row A (z=-5, with the scope at x=64), row B (z=0) ----
  consoleDesk(b, 60, 68, -5, 64);
  consoleDesk(b, 72, 80, -5);
  consoleDesk(b, 60, 80, 0);
  petrovDeskProp(b);
  scopeConsoleProp(b);
  // ---- chairs for the seated operators + Petrov (sit-mode cards need a real
  //  seat under them: seat top y=0.5, like the piano bench) ----
  {
    const chairM = lam("chairPV", () => ({ color: "#3a3f45" }));
    const chairAt = (cx: number, cz: number) => {
      b.add(boxGeo(V(cx - 0.25, 0.42, cz - 0.25), V(cx + 0.25, 0.5, cz + 0.25)), chairM); // seat
      b.add(boxGeo(V(cx - 0.25, 0.5, cz + 0.22), V(cx + 0.25, 1.1, cz + 0.3)), chairM); // backrest
      for (const [lx, lz] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]] as const) {
        b.add(new THREE.CylinderGeometry(0.03, 0.03, 0.42, 6), chairM, new THREE.Matrix4().makeTranslation(cx + lx, 0.21, cz + lz));
      }
    };
    for (const [ox, oz] of [[61, -4.1], [66, -4.1], [74, -4.1], [79, -4.1], [63, 0.9], [77, 0.9]] as const) chairAt(ox, oz);
    chairAt(70, -1.6); // Petrov's chair behind his desk
  }
  // ---- wall clock + cabinets (right wall) ----
  {
    const clockM = lam("roomClockPV", () => ({ map: clockTex() }));
    const clock = new THREE.CircleGeometry(0.45, 24);
    clock.applyMatrix4(new THREE.Matrix4().compose(V(83.9, 4.6, 0),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -Math.PI / 2, 0)), V(1, 1, 1)));
    b.add(clock, clockM);
    const cabM = lam("roomCabPV", () => ({ color: "#4a5240" }));
    b.add(boxGeo(V(83.2, 0.1, -8), V(83.9, 2.4, -6)), cabM);
    b.add(boxGeo(V(83.2, 0.1, -4), V(83.9, 2.4, -2)), cabM);
  }
  // ---- red alarm lights: ceiling domes + wall domes (materials exposed for pulsing) ----
  const alarmMats: THREE.MeshBasicMaterial[] = [];
  const alarmGeo = new THREE.SphereGeometry(0.16, 10, 8);
  for (const [ax, az] of [[62, -8], [78, -8], [62, 4], [78, 4]] as const) {
    const m = new THREE.MeshBasicMaterial({ color: "#ff2a1a", transparent: true, opacity: 0.9 });
    alarmMats.push(m);
    b.add(alarmGeo, m, new THREE.Matrix4().makeTranslation(ax, 6.8, az));
    // small mount
    b.add(new THREE.CylinderGeometry(0.05, 0.05, 0.2, 6), lam("alarmMount", () => ({ color: "#2a2a2a" })),
      new THREE.Matrix4().makeTranslation(ax, 6.95, az));
  }
  b.build(root);

  // ---- the LAUNCH flash plane + the 5 missile blip planes (separate meshes,
  //  driven per frame by world.ts from blipsAt / alarmAt) ----
  const launchMat = new THREE.MeshBasicMaterial({ map: launchTex(), transparent: true, opacity: 0, depthWrite: false });
  // QA FIX (3 Des 2026): was PlaneGeometry(9, 1.13) — at the S1b/S3b close-ups
  // the camera sits ~7 m from the screen, so only ~3.3 m of width is visible
  // and the 9 m plane was cropped to "AUNC". Now 2.7 m wide (same 8:1 aspect),
  // so LAUNCH reads whole in S1b (7 m away) AND in the S2b wide. In S3b it
  // reads whole only after the REF-RAIL FIX camera pull-back (z -5.6 -> -1.2,
  // fov 44 -> 50, ~5.2 m visible) — before that S3b cropped it to "AUNC" too.
  const launch = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 0.34), launchMat);
  launch.position.set(SCREEN[0], SCREEN[1] + 0.9, -11.82);
  launch.layers.set(NOINK);
  root.add(launch);
  const blips: THREE.Mesh[] = [];
  const mTex = missileTex();
  // the 5 missiles fly a rising diagonal across the screen centre (the part of
  // the screen the close-up cameras actually see: x 68.3..71.7)
  const BLIP_POS: [number, number][] = [[68.3, 3.3], [69.1, 3.8], [70.0, 4.3], [70.9, 3.9], [71.7, 3.4]];
  for (const [bx, by] of BLIP_POS) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.55),
      new THREE.MeshBasicMaterial({ map: mTex, transparent: true, depthWrite: false }));
    m.position.set(bx, by, -11.8);
    m.layers.set(NOINK);
    m.visible = false;
    root.add(m);
    blips.push(m);
  }

  // ---- SPACE CUTAWAY (visible S6b only): Earth + clouds + Oko + glint ----
  const space = new THREE.Group();
  {
    const earth = new THREE.Mesh(new THREE.SphereGeometry(EARTH_R, 32, 24),
      twoTone(new THREE.MeshLambertMaterial({ map: earthTex() }), 0.15));
    earth.position.set(...EARTH);
    space.add(earth);
    // cloud puffs on Earth's top (the sun glints off these)
    const cloudM = twoTone(new THREE.MeshLambertMaterial({ color: "#ffffff" }), 0.15);
    const cloudPos: [number, number, number][] = [
      [-6, 123.4, -8], [2, 123.8, -14], [8, 123.2, -6], [-2, 124.0, -2], [5, 123.5, -16], [-10, 123.0, -12],
    ];
    for (const [cx, cy, cz] of cloudPos) {
      const c = new THREE.Mesh(new THREE.SphereGeometry(2.2, 12, 8), cloudM);
      c.position.set(cx, cy, cz); c.scale.set(1.6, 0.45, 1.2);
      space.add(c);
    }
    satelliteProp(space);
    // sun glint sprite over the clouds
    const glint = new THREE.Mesh(new THREE.PlaneGeometry(14, 14),
      new THREE.MeshBasicMaterial({ map: (() => ctex("glintPV", 128, 128, (g) => {
        const gr = g.createRadialGradient(64, 64, 4, 64, 64, 64);
        gr.addColorStop(0, "rgba(255,255,220,1)"); gr.addColorStop(0.4, "rgba(255,230,150,0.6)"); gr.addColorStop(1, "rgba(255,230,150,0)");
        g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
      }))(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    glint.position.set(-2, 124.5, -10);
    glint.rotation.x = -0.5;
    glint.name = "glint";
    glint.layers.set(NOINK);
    space.add(glint);
    // stars around the space set
    const starGeo = new THREE.BufferGeometry();
    const sp: number[] = [];
    for (let i = 0; i < 220; i++) {
      const a = r() * Math.PI * 2, e = r() * Math.PI - Math.PI / 2, d = 180 + r() * 120;
      sp.push(Math.cos(a) * Math.cos(e) * d + 0, 120 + Math.sin(e) * d, -10 + Math.sin(a) * Math.cos(e) * d);
    }
    starGeo.setAttribute("position", new THREE.Float32BufferAttribute(sp, 3));
    const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: "#ffffff", size: 1.6, sizeAttenuation: false }));
    stars.name = "spacestars";
    stars.layers.set(NOINK);
    space.add(stars);
  }
  space.visible = false;
  root.add(space);

  // ---- TOAST CUTAWAY (visible S6a only) ----
  const toast = new THREE.Group();
  const toastSlice = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.3, 0.05),
    twoTone(new THREE.MeshLambertMaterial({ color: "#e8c07a" }), 0.15));
  // crust edge: a slightly bigger darker box behind the slice
  const crust = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.34, 0.04),
    twoTone(new THREE.MeshLambertMaterial({ color: "#a8763e" }), 0.15));
  crust.position.z = -0.012;
  toastSlice.add(crust);
  toastProp(toast, toastSlice);
  toast.visible = false;
  root.add(toast);

  sight = [];
  return { space, toast, blips, launch, alarmMats, toastSlice };
};
