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
// ---------------- the valley: El Capitan + Yosemite ----------------
// Granite texture (HD Canvas2D): warm grey base, brown/grey blotches, jagged dark
// cracks, speckles, faint horizontal banding — the wall must read as real rock
// in 1 second, not a flat grey plane.
const graniteTex = () => ctex("graniteHD", 1024, 1024, (g, r) => {
  g.fillStyle = "#9a938a"; g.fillRect(0, 0, 1024, 1024);
  // large soft blotches: warm brown + cool grey variation
  const blotch = ["#8a7f74", "#a89e90", "#7d7468", "#b0a493", "#948a7c", "#6f675e"];
  for (let k = 0; k < 130; k++) {
    const x = r() * 1024, y = r() * 1024, rx = 30 + r() * 130, ry = 20 + r() * 90;
    g.fillStyle = blotch[Math.floor(r() * blotch.length)];
    g.globalAlpha = 0.10 + r() * 0.16;
    g.beginPath(); g.ellipse(x, y, rx, ry, r() * 3, 0, Math.PI * 2); g.fill();
  }
  g.globalAlpha = 1;
  // faint horizontal banding (old ledge lines)
  for (let k = 0; k < 14; k++) {
    const y = r() * 1024;
    g.fillStyle = "rgba(70,62,54,0.06)"; g.fillRect(0, y, 1024, 6 + r() * 18);
  }
  // jagged dark cracks, running mostly downwards
  for (let k = 0; k < 26; k++) {
    let x = r() * 1024, y = r() * 1024;
    g.strokeStyle = "rgba(58,50,44,0.55)"; g.lineWidth = 2 + r() * 3; g.lineCap = "round";
    g.beginPath(); g.moveTo(x, y);
    const segs = 4 + Math.floor(r() * 4);
    for (let s = 0; s < segs; s++) { x += (r() - 0.5) * 70; y += 30 + r() * 60; g.lineTo(x, y); }
    g.stroke();
  }
  // speckles: lighter lichen + darker pits
  for (let k = 0; k < 420; k++) {
    const x = r() * 1024, y = r() * 1024, rad = 1 + r() * 4;
    g.fillStyle = r() < 0.5 ? "rgba(220,210,195,0.35)" : "rgba(60,52,46,0.3)";
    g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill();
  }
});

/** one A-frame tent: two slanted canvas quads + two end triangles + ground sheet */
const tent = (b: Batch, x: number, z: number, yaw: number, col: string, col2: string) => {
  const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, 0, z);
  const canvas = lam("tent" + col, () => ({ color: col, side: THREE.DoubleSide }));
  const canvas2 = lam("tent" + col2, () => ({ color: col2, side: THREE.DoubleSide }));
  const sheet = lam("tentSheet", () => ({ color: "#8a7a5a" }));
  const L = 2.4, W = 1.8, H = 1.4, hx = L / 2, hz = W / 2;
  // ground sheet, raised 0.06 (anti-flicker)
  b.add(quad(V(-hx, 0.06, -hz), V(hx, 0.06, -hz), V(hx, 0.06, hz), V(-hx, 0.06, hz)), sheet, m);
  // two slanted roof planes meeting at the ridge (local y = H, z = 0)
  b.add(quad(V(-hx, 0, -hz), V(hx, 0, -hz), V(hx, H, 0), V(-hx, H, 0)), canvas, m);
  b.add(quad(V(hx, 0, hz), V(-hx, 0, hz), V(-hx, H, 0), V(hx, H, 0)), canvas2, m);
  // end triangles
  b.add(tri(V(-hx, 0, -hz), V(-hx, 0, hz), V(-hx, H, 0)), canvas, m);
  b.add(tri(V(hx, 0, hz), V(hx, 0, -hz), V(hx, H, 0)), canvas2, m);
  // ridge pole caps (small dark knobs so the ridge reads as a pole, not a crease)
  const knob = lam("tentKnob", () => ({ color: "#4a3426" }));
  for (const s of [-1, 1]) b.add(new THREE.SphereGeometry(0.07, 8, 6), knob, m.clone().multiply(new THREE.Matrix4().makeTranslation(s * hx, H, 0)));
};

/** a tripod + camera (photographers) or telescope (watchers) at (x, z) */
const tripodCam = (b: Batch, x: number, z: number, yaw: number, telescope: boolean) => {
  const dark = lam("tripodDark", () => ({ color: "#2a2a30" }));
  const bodyM = lam("tripodBody", () => ({ color: "#3a3a42" }));
  const lensM = lam("tripodLens", () => ({ color: "#1a1a22" }));
  const legH = 1.5;
  for (let k = 0; k < 3; k++) {
    const a = yaw + (k * Math.PI * 2) / 3;
    const top = V(x + Math.cos(a) * 0.08, legH, z + Math.sin(a) * 0.08);
    const foot = V(x + Math.cos(a) * 0.45, 0, z + Math.sin(a) * 0.45);
    const dir = new THREE.Vector3().subVectors(foot, top), len = dir.length();
    const geo = new THREE.CylinderGeometry(0.025, 0.03, len, 6);
    const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dir.clone().normalize());
    geo.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3().addVectors(top, foot).multiplyScalar(0.5), q, V(1, 1, 1)));
    b.add(geo, dark);
  }
  // head + body, tilted up toward the wall (the photographers look UP)
  const tilt = -0.5; // radians: barrel points up
  const cx = x, cy = legH + 0.12, cz = z;
  if (telescope) {
    const geo = new THREE.CylinderGeometry(0.09, 0.13, 1.1, 10);
    geo.applyMatrix4(new THREE.Matrix4().compose(V(cx, cy + 0.25, cz),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(tilt, yaw, 0)), V(1, 1, 1)));
    b.add(geo, bodyM);
    const eye = new THREE.SphereGeometry(0.05, 8, 6);
    b.add(eye, lensM, new THREE.Matrix4().makeTranslation(cx, cy + 0.05, cz));
  } else {
    b.add(boxGeo(V(cx - 0.16, cy, cz - 0.12), V(cx + 0.16, cy + 0.24, cz + 0.12)), bodyM);
    const lens = new THREE.CylinderGeometry(0.09, 0.09, 0.22, 10);
    lens.rotateX(Math.PI / 2 + tilt);
    b.add(lens, lensM, new THREE.Matrix4().makeTranslation(cx, cy + 0.12, cz - 0.2));
  }
};

/** the grand piano cutaway in the meadow: black body on 3 legs, white keys with
 *  black slats facing the pianist (+z), open lid, bench. Clean and readable. */
const pianoProp = (b: Batch, x: number, z: number) => {
  const black = lam("pianoBlack", () => ({ color: "#1c1c22" }));
  const white = lam("pianoWhite", () => ({ color: "#f4f0e6" }));
  const keyB = lam("pianoKeyB", () => ({ color: "#14141a" }));
  const wood = lam("pianoWood", () => ({ color: "#6e4b33" }));
  // body: 2.2 long (x) x 1.4 deep (z), top at y 0.78
  b.add(boxGeo(V(x - 1.1, 0.62, z - 0.7), V(x + 1.1, 0.78, z + 0.7)), black);
  // keys strip on the +z face (toward the pianist): white bed + black key slats
  b.add(boxGeo(V(x - 1.0, 0.72, z + 0.7), V(x + 1.0, 0.78, z + 1.0)), white);
  for (let k = 0; k < 12; k++) {
    const kx = x - 0.92 + k * 0.16;
    b.add(boxGeo(V(kx, 0.78, z + 0.78), V(kx + 0.07, 0.82, z + 1.0)), keyB);
  }
  // open lid: thin panel tilted up at the back
  const lid = new THREE.BoxGeometry(2.0, 0.04, 1.2);
  lid.applyMatrix4(new THREE.Matrix4().compose(V(x, 1.15, z - 0.35),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.5, 0, 0)), V(1, 1, 1)));
  b.add(lid, black);
  // 3 legs (front-left, front-right, back-centre) + pedal lyre
  for (const [lx, lz] of [[-0.95, 0.55], [0.95, 0.55], [0, -0.55]] as const) {
    b.add(new THREE.CylinderGeometry(0.06, 0.08, 0.62, 8), black, new THREE.Matrix4().makeTranslation(x + lx, 0.31, z + lz));
  }
  b.add(boxGeo(V(x - 0.08, 0.1, z + 0.1), V(x + 0.08, 0.5, z + 0.3)), black);
  // bench
  b.add(boxGeo(V(x - 0.55, 0.42, z + 1.25), V(x + 0.55, 0.5, z + 1.65)), wood);
  for (const [lx, lz] of [[-0.45, 1.3], [0.45, 1.3], [-0.45, 1.6], [0.45, 1.6]] as const) {
    b.add(new THREE.CylinderGeometry(0.04, 0.04, 0.42, 6), wood, new THREE.Matrix4().makeTranslation(x + lx, 0.21, z + lz));
  }
};

/** the gold Oscar statuette on its display rock at the summit */
const oscarProp = (b: Batch, x: number, y: number, z: number) => {
  const gold = lam("oscarGold", () => ({ color: "#d4af37" }));
  const goldD = lam("oscarGoldD", () => ({ color: "#a8822a" }));
  // display rock: flat-topped granite boulder
  const rock = lam("oscarRock", () => ({ map: graniteTex() }));
  b.add(boxGeo(V(x - 0.6, y - 0.8, z - 0.6), V(x + 0.6, y, z + 0.6)), rock);
  // statuette: base + body + head + two raised arms, ~0.55 m tall
  b.add(new THREE.CylinderGeometry(0.16, 0.2, 0.08, 12), goldD, new THREE.Matrix4().makeTranslation(x, y + 0.04, z));
  b.add(new THREE.CylinderGeometry(0.07, 0.11, 0.3, 10), gold, new THREE.Matrix4().makeTranslation(x, y + 0.23, z));
  b.add(new THREE.SphereGeometry(0.07, 10, 8), gold, new THREE.Matrix4().makeTranslation(x, y + 0.45, z));
  for (const s of [-1, 1] as const) {
    const arm = new THREE.CylinderGeometry(0.025, 0.025, 0.3, 6);
    arm.applyMatrix4(new THREE.Matrix4().compose(V(x + s * 0.12, y + 0.38, z),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, s * -0.9)), V(1, 1, 1)));
    b.add(arm, gold);
  }
};


// ---- Endurance builder (replaces the Titanic builder) ----
// The real Endurance, in world metres (30 u long): a wooden three-masted
// barquentine — black hull + white sheer line + wooden deck + THREE masts
// with yards and furled sails + lifeboats on davits + crow's nest on the
// fore mast. Plus the pack-ice world: floes, bergs, pressure ridges, the
// ice camp, the garden-shed cutaway, the James Caird, the South Georgia
// mountains + whaling station, and the rescue steamer.
// HARUS BENER-BENER MIRIP ASLI: a barquentine has square sails on the fore
// mast and fore-and-aft sails on the main/mizzen — the three tall masts with
// cross-yards are what makes her read as Endurance in 1 second.
import { SHIP_LEN, SHIP_BEAM, SHIP_KEEL, SHIP_DECK, MAST_X, BERGS, CAMP_X, SHED_X, MOUNTAIN_X, STATION_X, RESCUE_X } from "./story";

export type EnduranceRefs = {
  ship: THREE.Group;
  floes: THREE.Group[];
  ridges: THREE.Group;
  bergs: THREE.Group[];
  campBoats: THREE.Group[];
  shedCaird: THREE.Group;
  caird: THREE.Group;
  waves: THREE.Mesh[];
  mountains: THREE.Group;
  rescue: THREE.Group;
  crackGlow: THREE.Mesh;
};

/** hull side profile as a THREE.Shape (x = along ship, bow +X; y = up). */
const hullProfile = (): THREE.Shape => {
  const s = new THREE.Shape();
  // stern -> deck -> raked bow -> keel (a wooden sailing ship: fuller bow than Titanic)
  s.moveTo(-15, SHIP_DECK); s.lineTo(12, SHIP_DECK); s.lineTo(15, 1.6); s.lineTo(14.2, -1.0);
  s.lineTo(12, -2.2); s.lineTo(8, SHIP_KEEL); s.lineTo(-11, SHIP_KEEL);
  s.lineTo(-14, -2.0); s.lineTo(-15, -0.8); s.closePath();
  return s;
};

const box = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, mat: THREE.Material): THREE.Mesh => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat);
  m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  m.castShadow = true; m.receiveShadow = true;
  return m;
};

/** one mast: pole + 2-3 cross-yards + furled sail bundles on the yards. */
const mast = (x: number, h: number, mats: { wood: THREE.Material; sail: THREE.Material; black: THREE.Material }): THREE.Group => {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.16, h, 8), mats.wood);
  pole.position.set(x, SHIP_DECK + h / 2, 0); pole.castShadow = true; g.add(pole);
  const topmast = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 2.2, 8), mats.wood);
  topmast.position.set(x, SHIP_DECK + h + 1.0, 0); g.add(topmast);
  // yards: horizontal spars; furled sails hang under them as cream bundles
  for (const [yy, len] of [[7.6, 7.0], [9.4, 5.6], [11.0, 4.0]] as const) {
    if (yy > SHIP_DECK + h) continue;
    const yard = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, len, 8), mats.wood);
    yard.rotation.z = Math.PI / 2; yard.position.set(x, yy, 0); g.add(yard);
    const sail = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, len - 0.8, 4, 8), mats.sail);
    sail.rotation.z = Math.PI / 2; sail.position.set(x, yy - 0.35, 0); g.add(sail);
  }
  return g;
};

/** a lifeboat: white open boat (capsule hull + dark cover + thwarts). */
const lifeboat = (mats: { white: THREE.Material; dark: THREE.Material }, len = 3.4): THREE.Group => {
  const g = new THREE.Group();
  const hull = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, len - 0.8, 4, 10), mats.white);
  hull.rotation.z = Math.PI / 2; hull.castShadow = true; g.add(hull);
  const cover = new THREE.Mesh(new THREE.BoxGeometry(len - 0.6, 0.18, 0.6), mats.dark);
  cover.position.y = 0.3; g.add(cover);
  for (const sx of [-1, 0, 1]) {
    const th = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.7), mats.dark);
    th.position.set(sx * (len / 2 - 0.6), 0.34, 0); g.add(th);
  }
  return g;
};

export const buildEndurance = (root: THREE.Object3D): EnduranceRefs => {
  const mats = {
    hull: twoTone(new THREE.MeshLambertMaterial({ color: "#0d0d10" }), 0.15),
    white: twoTone(new THREE.MeshLambertMaterial({ color: "#f2ede2" }), 0.15),
    deck: twoTone(new THREE.MeshLambertMaterial({ color: "#8a6a4a" }), 0.15),
    wood: twoTone(new THREE.MeshLambertMaterial({ color: "#6e4b2e" }), 0.15),
    sail: twoTone(new THREE.MeshLambertMaterial({ color: "#e8dcc0" }), 0.15),
    black: twoTone(new THREE.MeshLambertMaterial({ color: "#17171a" }), 0.15),
    torn: twoTone(new THREE.MeshLambertMaterial({ color: "#4a3226" }), 0.15),
    ice: twoTone(new THREE.MeshLambertMaterial({ color: "#e8f0f8" }), 0.1),
    iceBlue: twoTone(new THREE.MeshLambertMaterial({ color: "#b8d0e8" }), 0.1),
    snow: twoTone(new THREE.MeshLambertMaterial({ color: "#f4f8fc" }), 0.1),
    rock: twoTone(new THREE.MeshLambertMaterial({ color: "#7a7568" }), 0.15),
    tent: twoTone(new THREE.MeshLambertMaterial({ color: "#d8722a" }), 0.15),
    tent2: twoTone(new THREE.MeshLambertMaterial({ color: "#e8dcc0" }), 0.15),
    shed: twoTone(new THREE.MeshLambertMaterial({ color: "#8a5a3c" }), 0.15),
    roof: twoTone(new THREE.MeshLambertMaterial({ color: "#a83226" }), 0.15),
    funnel: twoTone(new THREE.MeshLambertMaterial({ color: "#c83226" }), 0.15),
  };

  // ================= the Endurance (one group; story.ts drives its pose) =================
  const ship = new THREE.Group();
  {
    const hg = new THREE.ExtrudeGeometry(hullProfile(), { depth: SHIP_BEAM, bevelEnabled: true, bevelThickness: 0.4, bevelSize: 0.4, bevelSegments: 2, steps: 1 });
    hg.translate(0, 0, -SHIP_BEAM / 2);
    const hull = new THREE.Mesh(hg, mats.hull);
    hull.castShadow = true; hull.receiveShadow = true; ship.add(hull);
    // white sheer line along the top of the black hull
    ship.add(box(-14.7, 14.7, SHIP_DECK - 0.26, SHIP_DECK, -SHIP_BEAM / 2 - 0.38, SHIP_BEAM / 2 + 0.38, mats.white));
    // wooden deck cap
    ship.add(box(-14.5, 14.5, SHIP_DECK, SHIP_DECK + 0.18, -SHIP_BEAM / 2 + 0.2, SHIP_BEAM / 2 - 0.2, mats.deck));
    // deckhouses: white, fore + aft of the main mast
    ship.add(box(4, 8.5, SHIP_DECK + 0.18, 4.2, -1.7, 1.7, mats.white));
    ship.add(box(-8.5, -4, SHIP_DECK + 0.18, 4.0, -1.7, 1.7, mats.white));
    // the bridge: wider white block just aft of the fore mast
    ship.add(box(8.5, 11.5, SHIP_DECK + 0.18, 4.4, -2.0, 2.0, mats.white));
    // three masts with yards + furled sails
    for (const [i, mx] of MAST_X.entries()) ship.add(mast(mx, i === 1 ? 9.4 : 8.6, mats));
    // crow's nest on the fore mast
    const nest = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.42, 0.55, 12), mats.deck);
    nest.position.set(MAST_X[0], 9.0, 0); ship.add(nest);
    const nestRim = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.05, 6, 16), mats.black);
    nestRim.position.set(MAST_X[0], 9.3, 0); nestRim.rotation.x = Math.PI / 2; ship.add(nestRim);
    // bowsprit: angled spar off the bow
    const sprit = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.12, 4.5, 8), mats.wood);
    sprit.position.set(16.2, 3.4, 0); sprit.rotation.z = 1.05; ship.add(sprit);
    // lifeboats on davits: 2 per side, on the boat deck
    for (const bx of [6, -6]) {
      for (const bz of [2.0, -2.0]) {
        const boat = lifeboat({ white: mats.white, dark: mats.black }, 3.0);
        boat.position.set(bx, 4.6, bz);
        boat.userData.home = { x: bx, y: 4.6, z: bz };
        ship.add(boat);
      }
    }
    // lit portholes: one InstancedMesh, both sides, two rows
    const spots: [number, number, number, number][] = [];
    for (const y of [1.0, 1.9]) for (let x = -13; x <= 13; x += 2.0) {
      spots.push([x, y, SHIP_BEAM / 2 + 0.45, 1], [x, y, -SHIP_BEAM / 2 - 0.45, -1]);
    }
    const geo = new THREE.PlaneGeometry(0.4, 0.4);
    const mat = new THREE.MeshBasicMaterial({ color: "#ffd98a" });
    const inst = new THREE.InstancedMesh(geo, mat, spots.length);
    const d = new THREE.Object3D();
    spots.forEach(([x, y, z, face], i) => {
      d.position.set(x, y, z);
      d.rotation.set(0, face > 0 ? 0 : Math.PI, 0);
      d.updateMatrix();
      inst.setMatrixAt(i, d.matrix);
    });
    inst.instanceMatrix.needsUpdate = true; inst.frustumCulled = false;
    ship.add(inst);
  }
  root.add(ship);

  // crack glow at the hull side (visible only while the ice crushes her)
  const crackGlow = new THREE.Mesh(
    new THREE.BoxGeometry(0.3, 4.5, SHIP_BEAM + 1),
    new THREE.MeshBasicMaterial({ color: "#ffb36b", transparent: true, opacity: 0 }),
  );
  crackGlow.position.set(2, 0.5, 0);
  root.add(crackGlow);

  // ================= pack ice: floes + bergs + pressure ridges =================
  const floes: THREE.Group[] = [];
  {
    const floeDefs: [number, number, number, number][] = [
      // [x, z, radius, seed] — near floes (close in during S3) + far floes
      [18, 8, 7, 1], [-20, -8, 8, 2], [10, -14, 6, 3], [-12, 12, 6.5, 4],
      [24, -10, 5.5, 5], [-26, 6, 5, 6], [4, 18, 7, 7], [-6, -20, 6, 8],
      [34, 4, 6, 9], [-36, -12, 7, 10], [14, 24, 5.5, 11], [-14, -26, 6, 12],
      [44, -16, 6.5, 13], [-44, 14, 6, 14], [0, 30, 6, 15], [2, -32, 6.5, 16],
    ];
    for (const [fx, fz, fr, seed] of floeDefs) {
      const floe = new THREE.Group();
      const slab = new THREE.Mesh(new THREE.CylinderGeometry(fr, fr * 0.92, 0.7, 9), mats.ice);
      slab.position.y = 0.05; slab.rotation.y = seed * 0.7;
      slab.castShadow = true; slab.receiveShadow = true; floe.add(slab);
      // a second smaller slab on top so no floe reads as a flat disc
      const slab2 = new THREE.Mesh(new THREE.CylinderGeometry(fr * 0.55, fr * 0.5, 0.9, 8), seed % 2 ? mats.iceBlue : mats.ice);
      slab2.position.set(fr * 0.25, 0.3, -fr * 0.2); slab2.rotation.y = seed * 1.3;
      floe.add(slab2);
      floe.position.set(fx, 0, fz);
      floe.userData.home = { x: fx, z: fz };
      floes.push(floe); root.add(floe);
    }
  }
  // pressure ridges: jagged ice piled against the hull (grow with iceClose)
  const ridges = new THREE.Group();
  {
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      const rx = Math.cos(a) * (SHIP_LEN / 2 + 2.5), rz = Math.sin(a) * (SHIP_BEAM / 2 + 3.5);
      const c = new THREE.Mesh(new THREE.ConeGeometry(0.9 + (i % 3) * 0.35, 1.6 + (i % 4) * 0.5, 5), i % 2 ? mats.iceBlue : mats.ice);
      c.position.set(rx, 0.6, rz); c.rotation.set((i % 3) * 0.4 - 0.4, i * 1.1, (i % 2 ? 0.3 : -0.25));
      c.castShadow = true; ridges.add(c);
    }
  }
  root.add(ridges);
  // big icebergs (real bergs: several peaks, white-blue)
  const bergs: THREE.Group[] = [];
  for (const [bx, , bz] of BERGS) {
    const berg = new THREE.Group();
    const peaks: [number, number, number, number, number][] = [
      [0, 0, 0, 4.5, 9], [-3.5, 0, 1, 3.2, 6], [3.2, 0, -1, 3.6, 7], [1.5, 0, 1.8, 2.6, 5],
    ];
    peaks.forEach(([px, , pz, pr, ph], i) => {
      const c = new THREE.Mesh(new THREE.ConeGeometry(pr, ph, 7), i % 2 ? mats.iceBlue : mats.ice);
      c.position.set(px, ph / 2 - 0.8, pz); c.rotation.y = i * 1.3; c.castShadow = true; berg.add(c);
    });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(5.5, 6.5, 1.6, 10), mats.iceBlue);
    base.position.y = -0.4; berg.add(base);
    berg.position.set(bx, 0, bz);
    bergs.push(berg); root.add(berg);
  }

  // ================= the ice camp (CAMP_X): big floe + tents + crates + boats =================
  const campBoats: THREE.Group[] = [];
  {
    const camp = new THREE.Group();
    const floe = new THREE.Mesh(new THREE.CylinderGeometry(15, 14, 0.9, 12), mats.ice);
    floe.position.y = 0.1; floe.receiveShadow = true; camp.add(floe);
    // 3 tents: orange + cream, pyramid + ridge
    const tentDefs: [number, number, number, THREE.Material][] = [
      [-5, -4, 0, mats.tent], [4, -5, 1, mats.tent2], [0, 5, 2, mats.tent],
    ];
    for (const [tx, tz, , tm] of tentDefs) {
      const tent = new THREE.Mesh(new THREE.ConeGeometry(2.2, 2.6, 4), tm);
      tent.position.set(tx, 1.5, tz); tent.rotation.y = Math.PI / 4; tent.castShadow = true; camp.add(tent);
      camp.add(box(tx - 2.0, tx + 2.0, 0.4, 0.6, tz - 2.0, tz + 2.0, mats.deck));
    }
    // crates + barrels, many and neat
    for (let i = 0; i < 8; i++) {
      const cx = -8 + (i % 4) * 2.2, cz = 7 + Math.floor(i / 4) * 2.2;
      camp.add(box(cx - 0.5, cx + 0.5, 0.4, 1.2, cz - 0.5, cz + 0.5, i % 2 ? mats.deck : mats.wood));
    }
    for (const [bx, bz] of [[-9, 2], [9, -2], [0, -8]] as const) {
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 1.1, 10), mats.wood);
      barrel.position.set(bx, 0.95, bz); barrel.castShadow = true; camp.add(barrel);
    }
    // flag pole with a small red flag
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 4.5, 6), mats.black);
    pole.position.set(7, 2.6, 6); camp.add(pole);
    camp.add(box(7, 8.2, 4.4, 4.9, 5.95, 6.05, mats.funnel));
    camp.position.set(CAMP_X, 0, 0);
    root.add(camp);
    // 3 lifeboats on the ice at the camp, full of men later (cast places them)
    for (const [bx, bz] of [[CAMP_X - 8, 3], [CAMP_X + 2, 7], [CAMP_X + 8, -3]] as const) {
      const boat = lifeboat({ white: mats.white, dark: mats.black }, 3.4);
      boat.position.set(bx, 0.75, bz); boat.rotation.y = (bx % 3) * 0.7;
      campBoats.push(boat); root.add(boat);
    }
  }

  // ================= garden-shed cutaway (SHED_X): shed + James Caird =================
  const shedCaird = new THREE.Group();
  {
    const floe = new THREE.Mesh(new THREE.CylinderGeometry(12, 11, 0.9, 12), mats.ice);
    floe.position.y = 0.1; floe.receiveShadow = true; shedCaird.add(floe);
    // the garden shed: brown walls + red pitched roof + door
    shedCaird.add(box(-7, -3, 0.5, 3.2, -2, 2, mats.shed));
    const roofL = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 3.4, 3.0, 4), mats.roof);
    roofL.position.set(-5, 4.2, 0); roofL.rotation.y = Math.PI / 4; roofL.scale.set(1, 1, 0.75);
    roofL.castShadow = true; shedCaird.add(roofL);
    shedCaird.add(box(-5.6, -4.4, 0.5, 2.4, 2.0, 2.12, mats.black));
    // the James Caird beside it, same scale: small open boat + canvas deck + mast
    const caird = lifeboat({ white: mats.white, dark: mats.black }, 3.4);
    caird.position.set(2.5, 0.75, 0); caird.rotation.y = 0.2;
    shedCaird.add(caird);
    const cmast = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 4.5, 8), mats.wood);
    cmast.position.set(2.5, 2.8, 0); shedCaird.add(cmast);
    shedCaird.position.set(SHED_X, 0, 0);
    root.add(shedCaird);
  }

  // ================= the James Caird at sea (driven by cairdAt in world.ts) =================
  const caird = new THREE.Group();
  {
    const boat = lifeboat({ white: mats.white, dark: mats.black }, 3.4);
    caird.add(boat);
    // canvas deck cover + one mast + a small sail
    const deck = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.16, 0.7), mats.sail);
    deck.position.y = 0.42; caird.add(deck);
    const cmast = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 4.2, 8), mats.wood);
    cmast.position.set(0.3, 2.4, 0); caird.add(cmast);
    const sail = new THREE.Mesh(new THREE.ConeGeometry(1.1, 2.6, 4), mats.sail);
    sail.position.set(0.3, 3.4, 0); sail.scale.set(1, 1, 0.25); sail.rotation.y = Math.PI / 4;
    caird.add(sail);
  }
  root.add(caird);

  // ================= big swells near the Caird (S7a) =================
  const waves: THREE.Mesh[] = [];
  {
    const waveMat = twoTone(new THREE.MeshLambertMaterial({ color: "#1a5a96" }), 0.1);
    const crestMat = new THREE.MeshBasicMaterial({ color: "#bfe8f2", transparent: true, opacity: 0.7 });
    for (const [wx, wz, ws] of [[-58, -8, 9], [-64, 6, 11], [-52, 10, 8], [-70, -4, 10]] as const) {
      const w = new THREE.Mesh(new THREE.SphereGeometry(ws, 16, 10), waveMat);
      w.scale.y = 0.28; w.position.set(wx, -0.6, wz);
      w.userData.home = { x: wx, y: -0.6, z: wz };
      waves.push(w); root.add(w);
      const crest = new THREE.Mesh(new THREE.SphereGeometry(ws * 0.85, 12, 8), crestMat);
      crest.scale.y = 0.1; crest.position.set(wx, 1.4, wz);
      crest.userData.home = { x: wx, y: 1.4, z: wz };
      waves.push(crest); root.add(crest);
    }
  }

  // ================= South Georgia: snowy mountains + whaling station =================
  const mountains = new THREE.Group();
  {
    const peaks: [number, number, number, number][] = [
      [MOUNTAIN_X, -10, 26, 38], [MOUNTAIN_X - 14, -24, 20, 30], [MOUNTAIN_X + 12, 4, 18, 26],
      [MOUNTAIN_X - 26, 8, 16, 22], [MOUNTAIN_X + 24, -18, 15, 20],
    ];
    for (const [px, pz, pr, ph] of peaks) {
      const rock = new THREE.Mesh(new THREE.ConeGeometry(pr, ph, 7), mats.rock);
      rock.position.set(px, ph / 2 - 2, pz); rock.castShadow = true; mountains.add(rock);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(pr * 0.42, ph * 0.38, 7), mats.snow);
      cap.position.set(px, ph - 2 - ph * 0.19, pz); mountains.add(cap);
    }
    // ridge the three men climb: a snowy spine from the shore up to the first peak
    const ridge = new THREE.Mesh(new THREE.BoxGeometry(26, 1.2, 5), mats.snow);
    ridge.position.set(MOUNTAIN_X + 16, 12, -8); ridge.rotation.z = 0.62; ridge.rotation.y = -0.3;
    mountains.add(ridge);
    // whaling station at the base: 3 huts + chimney + oil tanks
    for (const [hx, hz] of [[STATION_X, -6], [STATION_X + 6, -2], [STATION_X - 6, -10]] as const) {
      mountains.add(box(hx - 2.5, hx + 2.5, 0, 2.2, hz - 2, hz + 2, mats.shed));
      mountains.add(box(hx - 2.8, hx + 2.8, 2.2, 2.6, hz - 2.3, hz + 2.3, mats.roof));
    }
    const chim = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.6, 5, 10), mats.funnel);
    chim.position.set(STATION_X + 9, 2.5, -6); mountains.add(chim);
    for (const [tx, tz] of [[STATION_X + 12, -10], [STATION_X + 14, -7]] as const) {
      const tank = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 3, 12), mats.iceBlue);
      tank.position.set(tx, 1.5, tz); mountains.add(tank);
    }
  }
  root.add(mountains);

  // ================= the rescue steamer (S8, Elephant Island shore) =================
  const rescue = new THREE.Group();
  {
    const hg = new THREE.ExtrudeGeometry(hullProfile(), { depth: SHIP_BEAM, bevelEnabled: true, bevelThickness: 0.3, bevelSize: 0.3, bevelSegments: 2, steps: 1 });
    hg.translate(0, 0, -SHIP_BEAM / 2);
    hg.scale(0.8, 0.8, 0.9);
    const hull = new THREE.Mesh(hg, mats.hull);
    hull.castShadow = true; rescue.add(hull);
    rescue.add(box(-9, 9, SHIP_DECK * 0.8 - 0.2, SHIP_DECK * 0.8, -SHIP_BEAM / 2, SHIP_BEAM / 2, mats.white));
    const fun = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.95, 3.4, 14), mats.funnel);
    fun.position.set(-2, SHIP_DECK * 0.8 + 2.4, 0); rescue.add(fun);
    const funTop = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.92, 0.7, 14), mats.black);
    funTop.position.set(-2, SHIP_DECK * 0.8 + 4.4, 0); rescue.add(funTop);
    const rmast = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 8, 8), mats.black);
    rmast.position.set(6, SHIP_DECK * 0.8 + 4, 0); rescue.add(rmast);
    rescue.position.set(RESCUE_X, 0, 10);
    rescue.rotation.y = 0.5;
  }
  root.add(rescue);

  return { ship, floes, ridges, bergs, campBoats, shedCaird, caird, waves, mountains, rescue, crackGlow };
};
