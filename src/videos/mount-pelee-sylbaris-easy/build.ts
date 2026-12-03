// Static scenery for Mount Pelee / Ludger Sylbaris (Saint-Pierre, 1902): the
// layered volcano + crater, the pastel colonial town + church + plaza, the sea
// + quay + sailing ships, the stone prison + cell, the bar, the circus, the
// ruins, the pyroclastic cloud, the eruption column. Merged batches (one mesh
// per material). Reuses the template's Batch / house / prop / addVeg / paint helpers.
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
// ---------------- Mount Pelée, Saint-Pierre, 1902 ----------------
// STANDAR VISUAL — VIDEO REFERENSI REL KERETA + KUALITAS ES PUTER (Kondo, 3 Des
// 2026): tekstur per benda (bukan warna polos), perspektif kuat + kedalaman
// berlapis, interior/arsitektur penuh, prop detail terbaca, efek sebagai bahasa
// visual. Yang diterapkan di sini:
// - gunung = STRATA BERLAPIS (3 frustum: hijau vegetasi bawah, batu abu-abu tengah,
//   abu vulkanik atas) + kawah + asap, bukan kerucut polos
// - kota = rumah kolonial pastel (STYLES house(): krem/oker/terakota) + gereja +
//   plaza + pasar + jalan berbatu + pohon palem BANYAK — bukan kotak polos
// - sel batu = dinding batu berlapis (stoneHD) + pintu kayu + celah sempit +
//   cahaya oranye berdenyut — bukan ruangan kosong
// - laut = biru + buih putih + kapal layar 2 tiang + dermaga batu
// - awan panas = dinding bola gelap + oranye membara di bawah, bergulung dari
//   kawah ke kota — bukan hilang bersih
// - reruntuhan = dinding patah + puing + tanah hangus, bukan kota hilang begitu saja
// - sirkus = tenda garis merah-putih + panggung + spanduk TERBACA
//   ("THE MAN WHO SURVIVED THE VOLCANO" / "BARNUM & BAILEY")
import { VOLC_X, VOLC_Z, VOLC_H, PRISON_X, PRISON_Z } from "./story";

/** street cobbles: grey stones, one by one, never a flat plane */
const cobbleTex = () => ctex("cobbleHD", 512, 512, (g, r) => {
  g.fillStyle = "#8a8378"; g.fillRect(0, 0, 512, 512);
  const cols = ["#9a938a", "#7a7268", "#a8a29a", "#6a6258", "#b0a898"];
  for (let i = 0; i < 420; i++) {
    const x = r() * 512, y = r() * 512, rad = 6 + r() * 10;
    g.fillStyle = cols[Math.floor(r() * cols.length)];
    g.beginPath(); g.ellipse(x, y, rad, rad * 0.7, r() * 3, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "rgba(40,32,24,0.4)"; g.lineWidth = 1.5;
    g.beginPath(); g.ellipse(x, y, rad, rad * 0.7, r() * 3, 0, Math.PI * 2); g.stroke();
  }
});
/** beach sand: warm grain + speckle */
const beachTex = () => ctex("beachHD", 512, 512, (g, r) => {
  g.fillStyle = "#d8b878"; g.fillRect(0, 0, 512, 512);
  const cols = ["#c8a868", "#e8c888", "#b89858", "#e0b878"];
  for (let i = 0; i < 2200; i++) {
    g.fillStyle = cols[Math.floor(r() * cols.length)];
    g.fillRect(r() * 512, r() * 512, 1 + r() * 3, 1 + r() * 2);
  }
});
/** the sea: deep blue + white foam streaks + sparkle */
const seaTex = () => ctex("seaHD", 512, 512, (g, r) => {
  g.fillStyle = "#2a6a9a"; g.fillRect(0, 0, 512, 512);
  const cols = ["#3a7ab0", "#1a5a8a", "#4a8ac0", "#2a6a9a"];
  for (let i = 0; i < 900; i++) {
    g.fillStyle = cols[Math.floor(r() * cols.length)];
    g.fillRect(r() * 512, r() * 512, 4 + r() * 18, 1 + r() * 3);
  }
  g.fillStyle = "rgba(255,255,255,0.35)"; // foam streaks
  for (let i = 0; i < 40; i++) {
    const y = r() * 512;
    g.fillRect(r() * 512, y, 20 + r() * 60, 1 + r() * 2);
  }
});
/** prison stone: grey courses with dark mortar lines + speckle (stoneHD is the
 *  shared helper; this is the darker prison variant) */
const prisonTex = () => ctex("prisonHD", 512, 512, (g, r) => {
  g.fillStyle = "#7a756c"; g.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 8; row++) {
    const y = row * 64, off = (row % 2) * 64;
    for (let x = -64; x < 512; x += 128) {
      g.fillStyle = ["#8a857a", "#6a655c", "#948e80", "#7a756c"][Math.floor(r() * 4)];
      g.fillRect(x + off + 2, y + 2, 124, 60);
      g.fillStyle = "rgba(255,255,255,0.08)";
      g.fillRect(x + off + 2, y + 2, 124, 8);
    }
  }
  for (let i = 0; i < 500; i++) {
    g.fillStyle = r() < 0.5 ? "rgba(0,0,0,0.12)" : "rgba(255,255,255,0.06)";
    g.fillRect(r() * 512, r() * 512, 2 + r() * 4, 1 + r() * 2);
  }
});
/** volcano slope: green vegetation low, grey rock high, ash near the crater */
const slopeTex = (key: string, base: string, top: string) => ctex(key, 512, 512, (g, r) => {
  const gr = g.createLinearGradient(0, 512, 0, 0);
  gr.addColorStop(0, base); gr.addColorStop(1, top);
  g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 700; i++) { // speckle + scrub
    g.fillStyle = r() < 0.5 ? "rgba(0,0,0,0.14)" : "rgba(255,255,255,0.07)";
    g.fillRect(r() * 512, r() * 512, 2 + r() * 6, 1 + r() * 3);
  }
  g.strokeStyle = "rgba(0,0,0,0.18)"; g.lineWidth = 3; // strata lines
  for (let y = 40; y < 512; y += 64) {
    g.beginPath(); g.moveTo(0, y);
    for (let x = 0; x <= 512; x += 32) g.lineTo(x, y + Math.sin(x * 0.02 + y) * 5);
    g.stroke();
  }
});
/** circus tent stripes: red + white vertical bands */
const tentTex = () => {
  const t = ctex("tentStripe", 256, 256, (g) => {
    for (let i = 0; i < 8; i++) {
      g.fillStyle = i % 2 ? "#f2ead8" : "#b83226";
      g.fillRect(i * 32, 0, 32, 256);
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
};
/** the circus banner: READABLE in 1 s (skill: prop kunci WAJIB terbaca) */
const circusBannerTex = () => ctex("circusBanner", 1024, 256, (g) => {
  g.fillStyle = "#f2e8c8"; g.fillRect(0, 0, 1024, 256);
  g.strokeStyle = "#b83226"; g.lineWidth = 10; g.strokeRect(8, 8, 1008, 240);
  g.fillStyle = "#1a1a1a"; g.textAlign = "center";
  g.font = "bold 72px Georgia, serif";
  g.fillText("THE MAN WHO SURVIVED", 512, 92);
  g.fillText("THE VOLCANO", 512, 172);
  g.fillStyle = "#b83226";
  g.font = "bold 44px Georgia, serif";
  g.fillText("BARNUM & BAILEY", 512, 232);
});
/** the prison sign (French Martinique, 1902 — "PRISON" reads the same) */
const prisonSignTex = () => ctex("prisonSign", 256, 128, (g) => {
  g.fillStyle = "#8a6a44"; g.fillRect(0, 0, 256, 128);
  g.strokeStyle = "#3a2a1a"; g.lineWidth = 6; g.strokeRect(6, 6, 244, 116);
  g.fillStyle = "#f2e8c8"; g.textAlign = "center";
  g.font = "bold 56px Georgia, serif";
  g.fillText("PRISON", 128, 82);
});

export type PeleeSet = {
  town: THREE.Group; ruins: THREE.Group; volcano: THREE.Group; cloud: THREE.Group;
  cell: THREE.Group; door: THREE.Group; slitGlow: THREE.Mesh; slitSpill: THREE.Mesh;
  bar: THREE.Group; circus: THREE.Group; sea: THREE.Group; eruption: THREE.Group;
};

export const buildPelee = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []): PeleeSet => {
  const r = rng(1902);
  sight = rays;
  void kit;
  const out: PeleeSet = {
    town: new THREE.Group(), ruins: new THREE.Group(), volcano: new THREE.Group(),
    cloud: new THREE.Group(), cell: new THREE.Group(), door: new THREE.Group(),
    slitGlow: new THREE.Mesh(), slitSpill: new THREE.Mesh(), bar: new THREE.Group(),
    circus: new THREE.Group(), sea: new THREE.Group(), eruption: new THREE.Group(),
  };
  for (const g of [out.town, out.ruins, out.volcano, out.cloud, out.cell, out.door, out.bar, out.circus, out.sea, out.eruption]) root.add(g);
  out.ruins.visible = false;
  out.cloud.visible = false;
  out.eruption.visible = false;

  // ================= the volcano (3 stacked frustums + crater + boulders) =================
  {
    const b = new Batch();
    const lowM = lam("volcLow", () => ({ map: slopeTex("volcLow", "#3a6a2e", "#5a7a3a") }));
    const midM = lam("volcMid", () => ({ map: slopeTex("volcMid", "#5a6a4a", "#7a756c") }));
    const topM = lam("volcTop", () => ({ map: slopeTex("volcTop", "#6a655c", "#8a8580") }));
    const ashM = lam("volcAsh", () => ({ color: "#4a4440" }));
    // lower frustum: base r 85 at y 0 -> r 55 at y 45 (green, vegetated)
    b.add(new THREE.CylinderGeometry(55, 85, 45, 24, 4), lowM, new THREE.Matrix4().makeTranslation(VOLC_X, 22.5, VOLC_Z));
    // middle frustum: r 55 -> r 30 at y 80 (grey rock)
    b.add(new THREE.CylinderGeometry(30, 55, 35, 24, 4), midM, new THREE.Matrix4().makeTranslation(VOLC_X, 62.5, VOLC_Z));
    // upper frustum: r 30 -> r 12 at y 115 (ash-grey, bare)
    b.add(new THREE.CylinderGeometry(12, 30, 35, 24, 4), topM, new THREE.Matrix4().makeTranslation(VOLC_X, 97.5, VOLC_Z));
    // crater bowl (dark) + rim ring
    b.add(new THREE.CylinderGeometry(12, 8, 4, 24), ashM, new THREE.Matrix4().makeTranslation(VOLC_X, VOLC_H + 1, VOLC_Z));
    const rim = new THREE.Mesh(new THREE.TorusGeometry(12, 1.6, 8, 24), topM);
    rim.rotation.x = Math.PI / 2; rim.position.set(VOLC_X, VOLC_H + 2.5, VOLC_Z);
    out.volcano.add(rim);
    // boulders on the slopes (irregular, varied size — never plain cubes)
    const rockM = lam("volcRock", () => ({ color: "#6a5a4a" }));
    for (let i = 0; i < 26; i++) {
      const a = r() * Math.PI * 2, dist = 30 + r() * 50, s = 0.8 + r() * 2.2;
      const x = VOLC_X + Math.cos(a) * dist, z = VOLC_Z + Math.sin(a) * dist;
      const y = Math.max(0, VOLC_H * (1 - dist / 85)) + s * 0.3;
      const g = new THREE.SphereGeometry(1, 9, 7);
      b.add(g, rockM, new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(r() * 3, r() * 3, 0)), V(s, s * 0.65, s)));
    }
    b.build(out.volcano);
    // trees on the lower slopes (palms + round trees, kept off the town side)
    const tb = new Batch();
    for (let i = 0; i < 14; i++) {
      const a = Math.PI * 0.15 + r() * Math.PI * 1.2, dist = 62 + r() * 22;
      const x = VOLC_X + Math.cos(a) * dist, z = VOLC_Z + Math.sin(a) * dist;
      if (x > -20 && z > -30) continue; // keep the town side clear
      addVeg(tb, r() < 0.5 ? "tall" : "fat", x, 0, z, 3 + r() * 3, Math.floor(r() * 1000));
    }
    tb.build(out.volcano);
  }

  // ================= the sea + beach + quay + ships =================
  {
    const b = new Batch();
    const seaM = lam("sea", () => ({ map: seaTex() }));
    const sandM = lam("beach", () => ({ map: beachTex() }));
    const quayM = lam("quay", () => ({ map: prisonTex() }));
    b.add(boxGeo(V(-140, -0.6, 55), V(140, -0.5, 150), 12), seaM); // the sea (under the S2a camera too)
    b.add(boxGeo(V(-140, -0.1, 50), V(140, 0, 55), 12), sandM); // the beach strip
    b.add(boxGeo(V(-140, 0, 51.5), V(140, 1.2, 53), 12), quayM); // the quay wall
    // two sailing ships at anchor (hull + 2 masts + triangle sails, whole and readable)
    const hullM = lam("shipHull", () => ({ color: "#5a3a28" }));
    const sailM = lam("shipSail", () => ({ color: "#f2ead8" }));
    const mastM = lam("shipMast", () => ({ color: "#6a4a2e" }));
    for (const [sx, sz, s] of [[-30, 72, 1], [25, 85, 1.3]] as const) {
      b.add(boxGeo(V(sx - 5 * s, 0, sz - 1.2 * s), V(sx + 5 * s, 1.6 * s, sz + 1.2 * s)), hullM);
      b.add(tri(V(sx - 5 * s, 1.6 * s, sz), V(sx + 5 * s, 1.6 * s, sz), V(sx + 6.5 * s, 0.4 * s, sz)), hullM); // bow
      for (const mx of [-2.5, 2.5] as const) {
        b.add(new THREE.CylinderGeometry(0.12, 0.15, 7 * s, 8), mastM, new THREE.Matrix4().makeTranslation(sx + mx * s, 1.6 * s + 3.5 * s, sz));
        b.add(tri(V(sx + mx * s, 2 * s, sz), V(sx + mx * s, 8 * s, sz), V(sx + (mx + 2.2) * s, 2 * s, sz)), sailM);
      }
    }
    b.build(out.sea);
  }

  // ================= the town (intact until f1321) =================
  {
    const b = new Batch();
    const cobM = lam("cobble", () => ({ map: cobbleTex() }));
    const grassM = lam("townGrass", () => ({ color: "#5a8a3c" }));
    // ground: grass + the cobbled main street (x -10..55, z 8..16)
    b.add(boxGeo(V(-60, -0.4, -30), V(70, 0, 55), 12), grassM);
    b.add(boxGeo(V(-10, 0, 8), V(55, 0.07, 16), 8), cobM);
    // pastel colonial houses — HARUS BANYAK: 7 north side + 7 south side
    const north: [number, number, number, number][] = [[-8, 7, 5, 0], [2, 8, 5.5, 1], [12, 7, 4.5, 2], [22, 9, 6, 3], [32, 7, 5, 4], [42, 8, 5.5, 5], [52, 7, 4.5, 6]];
    for (const [x, w, h, si] of north) house(b, x, 2, 0, w, 6, h, si);
    const south: [number, number, number, number][] = [[-6, 8, 5, 7], [4, 7, 5.5, 0], [14, 8, 4.5, 1], [24, 7, 6, 2], [34, 9, 5, 3], [44, 7, 5.5, 4], [52, 8, 4.5, 5]];
    for (const [x, w, h, si] of south) house(b, x, 22, Math.PI, w, 6, h, si);
    // the church (45, 0): nave + tower + spire + arched windows (chapelTex front)
    const churchM = lam("churchWall", () => ({ color: "#e9e0cc" }));
    const chapelM = lam("chapelFront", () => ({ map: chapelTex() }));
    b.add(boxGeo(V(40, 0, -4), V(50, 7, 4), 4), churchM);
    b.add(quad(V(40, 0, 4.01), V(50, 0, 4.01), V(50, 7, 4.01), V(40, 7, 4.01)), chapelM);
    b.add(boxGeo(V(43.5, 7, -1.5), V(46.5, 15, 1.5)), churchM); // tower
    b.add(new THREE.ConeGeometry(2.4, 4, 4), lam("spire", () => ({ color: "#8a3a2a" })), new THREE.Matrix4().makeTranslation(45, 17, 0));
    const clockM = lam("churchClock", () => ({ map: clockTex() }));
    const clock = new THREE.Mesh(new THREE.CircleGeometry(0.9, 20), clockM);
    clock.position.set(45, 12.5, 1.55);
    out.town.add(clock);
    // the plaza fountain at (20, 16) — clear of the S3b walk diagonal (passes z -0.7 at x 20)
    const stoneM = lam("plazaStone", () => ({ map: stoneHD("copeHD") }));
    const waterM = lam("fountainWater", () => ({ color: "#4a9ac0" }));
    b.add(new THREE.CylinderGeometry(2.2, 2.4, 0.7, 14), stoneM, new THREE.Matrix4().makeTranslation(20, 0.35, 16));
    b.add(new THREE.CylinderGeometry(1.9, 1.9, 0.1, 14), waterM, new THREE.Matrix4().makeTranslation(20, 0.72, 16));
    b.add(new THREE.CylinderGeometry(0.25, 0.35, 1.6, 8), stoneM, new THREE.Matrix4().makeTranslation(20, 1.5, 16));
    b.add(new THREE.SphereGeometry(0.4, 10, 8), waterM, new THREE.Matrix4().makeTranslation(20, 2.4, 16));
    // market stalls (posts + striped canopy) near the plaza. NOTE: the west stall
    // sits at x=16, not x=12 — the S2c camera dollyed to 0.22 m above the (12,18)
    // stall's canopy (clearance check, 3 Des 2026).
    const stallM = lam("stallWood", () => ({ color: "#8a6a44" }));
    const canopyM = lam("stallCanopy", () => ({ map: tentTex() }));
    for (const [sx, sz] of [[16, 18], [28, 18]] as const) {
      for (const [px, pz] of [[sx - 1.4, sz - 1], [sx + 1.4, sz - 1], [sx - 1.4, sz + 1], [sx + 1.4, sz + 1]] as const)
        b.add(new THREE.CylinderGeometry(0.07, 0.07, 2.2, 6), stallM, new THREE.Matrix4().makeTranslation(px, 1.1, pz));
      b.add(quad(V(sx - 1.8, 2.2, sz - 1.4), V(sx + 1.8, 2.2, sz - 1.4), V(sx + 1.8, 2.2, sz + 1.4), V(sx - 1.8, 2.2, sz + 1.4)), canopyM);
      b.add(boxGeo(V(sx - 1.2, 0.7, sz - 0.7), V(sx + 1.2, 1.0, sz + 0.7)), stallM);
    }
    // street lamps along the main street (posts + warm glass globes). NOTE: no
    // lamp at x=8 — it stood 1.5 m from the S2b/S2c cameras and the S2b glide
    // rays swept straight through it (clearance check, 3 Des 2026).
    const lampPostM = lam("lampPost", () => ({ color: "#2a2a30" }));
    const lampGlowM = new THREE.MeshBasicMaterial({ color: "#ffe9a8" });
    for (const lx of [-8, 24, 40, 52] as const) {
      b.add(new THREE.CylinderGeometry(0.08, 0.11, 3.2, 8), lampPostM, new THREE.Matrix4().makeTranslation(lx, 1.6, 17.5));
      const globe = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), lampGlowM);
      globe.position.set(lx, 3.4, 17.5);
      out.town.add(globe);
    }
    // carts + crates + barrels (kept clear of the S2b glide corridor z 8..22, x 0..30 and the S3b diagonal)
    const cartM = lam("cartWood", () => ({ color: "#7a5a3c" }));
    b.add(boxGeo(V(-2, 0.5, 4.5), V(2, 1.1, 6.5)), cartM);
    for (const s of [-1, 1] as const) {
      const w = new THREE.CylinderGeometry(0.55, 0.55, 0.1, 12).rotateX(Math.PI / 2);
      b.add(w, cartM, new THREE.Matrix4().makeTranslation(0, 0.55, 5.5 + s * 1.1));
    }
    for (const [cx, cz] of [[-4, 24], [48, 5], [58, 14]] as const) {
      b.add(boxGeo(V(cx - 0.5, 0, cz - 0.5), V(cx + 0.5, 1, cz + 0.5)), lam("crate" + cx, () => ({ color: "#a8824e" })));
      b.add(new THREE.CylinderGeometry(0.35, 0.35, 0.9, 10), lam("barrel" + cx, () => ({ color: "#6a4a2e" })), new THREE.Matrix4().makeTranslation(cx + 1.2, 0.45, cz));
    }
    b.build(out.town);
    // palms + round trees along the street (HARUS BANYAK; kept clear of the S2b
    // glide corridor and the S3b walk diagonal: no tree at z=6 near x 11, none at
    // z=18 near x -5.5)
    const tb = new Batch();
    const palmSpots: [number, number, number][] = [
      [-12, 6, 5], [-2, 6, 6], [20, 6, 5], [30, 6, 6], [40, 6, 5], [50, 6, 6], [58, 6, 5],
      // NOTE: the palm at (8,14) stands in the street's south edge, not at (8,18):
      // the S2b sight-ray passed through the (8,18) palm's canopy 2 m from the
      // camera (clearance check, 3 Des 2026)
      [-14, 18, 6], [8, 14, 5], [18, 18, 6], [30, 18, 5], [44, 18, 6], [56, 18, 5],
      [-20, -6, 6], [0, -6, 5], [16, -6, 6], [60, -6, 5], [-30, 10, 6], [64, 26, 5],
    ];
    for (const [x, z, h] of palmSpots) addVeg(tb, "tall", x, 0, z, h, Math.floor(r() * 1000));
    for (const [x, z, h] of [[-24, 2, 4], [8, -10, 4], [41, -6, 5], [56, -4, 4], [-16, 30, 4]] as const)
      // NOTE (serializer fix 3 Des 2026): the fat tree was at (36, -8) — its canopy
      // (r ~2-3 m at y ~3-5 m) overhung the prison's SE corner and poked through the
      // roof/ceiling into the cell, showing as a big teal disc in the S1b frames
      // (qa-s1b). Moved to (41, -6): canopy now clears the prison (east face x=36)
      // by ~2.5 m while staying in the same NE street-side area.
      addVeg(tb, "fat", x, 0, z, h, Math.floor(r() * 1000));
    // grass tufts + bushes along the street edges (thin blades, never green cones)
    for (let i = 0; i < 40; i++) {
      const x = -20 + r() * 85, z = r() < 0.5 ? 5 + r() * 2 : 17 + r() * 2;
      if (x > 8 && x < 14 && z < 8) continue; // keep the S3b diagonal clear
      addVeg(tb, "bush", x, 0, z, 0.5 + r() * 0.5, Math.floor(r() * 1000));
    }
    tb.build(out.town);
  }

  // ================= the ruins (shown from f1321, "lenyap") =================
  {
    const b = new Batch();
    const charM = lam("charStone", () => ({ color: "#4a4440" }));
    const rubbleM = lam("rubble", () => ({ color: "#6a6258" }));
    const ashGroundM = lam("ashGround", () => ({ color: "#5a5348" }));
    // charred ground over the town area
    b.add(boxGeo(V(-60, 0.01, -30), V(70, 0.06, 55), 12), ashGroundM);
    // broken walls: standing fragments with jagged tops (varied heights, window gaps)
    const walls: [number, number, number, number, number][] = [
      [-8, 2, 4, 2.2, 0], [12, 2, 3.5, 1.6, 0], [22, 2, 4, 2.6, 0], [42, 2, 3.5, 1.2, 0],
      [-6, 22, 4, 1.8, 0], [24, 22, 3.5, 2.4, 0], [44, 22, 4, 1.4, 0],
      [45, 0, 3, 3.2, 0], // the church tower stub (the spire is gone)
    ];
    for (const [x, z, w, h, yaw] of walls) {
      const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, 0, z);
      b.add(boxGeo(V(-w / 2, 0, -0.3), V(w / 2, h, 0.3)), charM, m);
      b.add(boxGeo(V(-w / 2, h, -0.3), V(-w / 2 + 0.8, h + 0.5, 0.3)), charM, m); // jagged top
      b.add(boxGeo(V(w / 2 - 0.6, h, -0.3), V(w / 2, h + 0.35, 0.3)), charM, m);
    }
    // rubble piles (squashed irregular spheres, varied) — kept low near the S7a
    // camera corridor (24,4,0)->(32,1,-11) and clear of the cell door (30..34, -11..-8)
    for (let i = 0; i < 24; i++) {
      const x = -10 + r() * 60, z = -5 + r() * 28;
      if (x > 22 && x < 36 && z > -13 && z < 2) continue;
      const s = 0.6 + r() * 1.6;
      const g = new THREE.SphereGeometry(1, 9, 7);
      b.add(g, rubbleM, new THREE.Matrix4().compose(V(x, s * 0.3, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(r() * 3, r() * 3, 0)), V(s, s * 0.5, s)));
    }
    // the collapsed church spire, lying on its side
    b.add(new THREE.ConeGeometry(2.0, 4, 4), charM, new THREE.Matrix4().compose(V(45, 0.8, 8), new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2 - 0.15, 0, 0.4)), V(1, 1, 1)));
    b.build(out.ruins);
  }

  // ================= the prison + the cell (always visible; the cell SURVIVED) =================
  {
    const b = new Batch();
    const stoneM = lam("prisonStone", () => ({ map: prisonTex(), side: THREE.DoubleSide }));
    const floorM = lam("cellFloor", () => ({ map: stoneHD("copeHD") }));
    const woodM = lam("cellWood", () => ({ color: "#5a4632" }));
    const strawM = lam("straw", () => ({ color: "#d8b85a" }));
    // the prison building: stone box x 28..36, z -15..-9, height 4, flat roof + parapet.
    // NOTE (serializer fix 3 Des 2026): the S1/S6 cameras sit INSIDE this box, so the
    // stone must render from the inside too — FrontSide made the cell walls invisible
    // from within (hook still showed sky/trees instead of a dark stone cell).
    // DoubleSide flips normals for backfaces (three normal_fragment_begin), so the
    // twoTone shader still lights the interior correctly (dark stone, as intended).
    b.add(boxGeo(V(PRISON_X - 4, 0, PRISON_Z - 3), V(PRISON_X + 4, 4, PRISON_Z + 3), 4), stoneM);
    b.add(boxGeo(V(PRISON_X - 4.2, 4, PRISON_Z - 3.2), V(PRISON_X + 4.2, 4.4, PRISON_Z + 3.2), 4), lam("prisonRoof", () => ({ color: "#5a5348" })));
    // the CELL room (x 30.2..33.8, z -13.5..-9, h 2.6): floor + straw bed + bucket
    // (the room sits INSIDE the building; its walls are the building's inner faces,
    //  the door is on the south face at z=-9 — the S1/S6 cameras look in from the
    //  north-west corner, Ludger sits against the east wall)
    b.add(boxGeo(V(30.2, 0, -13.5), V(33.8, 0.08, -9), 2), floorM);
    b.add(boxGeo(V(30.4, 0.08, -13.3), V(32.2, 0.3, -12.4)), strawM); // straw bed, north wall
    for (let i = 0; i < 8; i++) { // straw strands
      const sx = 30.5 + r() * 1.6, sz = -13.2 + r() * 0.7;
      b.add(new THREE.CylinderGeometry(0.02, 0.02, 0.7, 4).rotateZ(Math.PI / 2), lam("straw2", () => ({ color: "#e8c86a" })), new THREE.Matrix4().makeTranslation(sx, 0.32, sz));
    }
    b.add(new THREE.CylinderGeometry(0.22, 0.18, 0.4, 10), lam("bucket", () => ({ color: "#6a5a3c" })), new THREE.Matrix4().makeTranslation(33.4, 0.28, -13.1)); // bucket, NE corner
    // chains on the east wall (dark iron links, small boxes)
    const chainM = lam("cellChain", () => ({ color: "#2a2a30" }));
    for (let i = 0; i < 5; i++) b.add(boxGeo(V(33.7, 1.6 - i * 0.16, -12.6), V(33.78, 1.72 - i * 0.16, -12.45)), chainM);
    // the prison sign above the door
    const signM = lam("prisonSign", () => ({ map: prisonSignTex() }));
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.1), signM);
    sign.position.set(PRISON_X, 3.1, PRISON_Z + 3.05);
    out.cell.add(sign);
    b.build(out.cell);
    // ---- the door (its own group, hinged at x=31.4 on the south face z=-9):
    // world.ts sets door.rotation.y = -doorAt(f) (0 = shut, 1.75 = swung out).
    // The door is built from two planks leaving a 0.06 m vertical slit at
    // y 1.2..1.6 — the slit the hot air came through.
    const db = new Batch();
    db.add(boxGeo(V(0, 0, -0.04), V(0.54, 2.0, 0.04)), woodM); // left plank (hinge side)
    db.add(boxGeo(V(0.66, 0, -0.04), V(1.2, 2.0, 0.04)), woodM); // right plank
    db.add(boxGeo(V(0.54, 0, -0.04), V(0.66, 1.2, 0.04)), woodM); // below the slit
    db.add(boxGeo(V(0.54, 1.6, -0.04), V(0.66, 2.0, 0.04)), woodM); // above the slit
    db.add(boxGeo(V(0.1, 0.9, -0.06), V(1.1, 1.0, 0.06)), lam("doorBar", () => ({ color: "#2a2a30" }))); // iron bar
    db.build(out.door);
    out.door.position.set(31.4, 0, PRISON_Z + 3); // hinge at (31.4, 0, -9)
    // ---- the slit glow: a bright orange plane just inside the slit + a warm
    // spill quad on the cell floor (world.ts drives both opacities by cellGlowAt)
    const glowMat = new THREE.MeshBasicMaterial({ color: "#ff8a2a", transparent: true, opacity: 0.5 });
    out.slitGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.4), glowMat);
    out.slitGlow.position.set(32.0, 1.4, PRISON_Z + 2.94); // just inside the door slit
    out.cell.add(out.slitGlow);
    const spillMat = new THREE.MeshBasicMaterial({ color: "#ff8a2a", transparent: true, opacity: 0.15 });
    out.slitSpill = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.2), spillMat);
    out.slitSpill.rotation.x = -Math.PI / 2;
    out.slitSpill.position.set(32.0, 0.1, PRISON_Z + 1.6);
    out.cell.add(out.slitSpill);
  }

  // ================= the bar / tavern (-15, 25) =================
  // The S3a camera sits INSIDE the room at (-12.5, 2.2, 28.5) looking north, so the
  // back wall is at z=30 (behind the camera) and the room is open to the street at z=22.
  {
    const b = new Batch();
    const plankM = lam("barPlank", () => ({ map: stoneHD("copeHD") }));
    const wallM = lam("barWall", () => ({ color: "#c8a878" }));
    const counterM = lam("barCounter", () => ({ color: "#6a4a2e" }));
    const bottleG = lam("bottleG", () => ({ color: "#2a6a3a" }));
    const bottleA = lam("bottleA", () => ({ color: "#b8682a" }));
    b.add(boxGeo(V(-19, 0, 22), V(-11, 0.1, 30), 4), plankM); // floor
    b.add(boxGeo(V(-19, 0, 29.9), V(-11, 3.2, 30.2)), wallM); // back wall (z=30)
    b.add(boxGeo(V(-19, 0, 22), V(-18.7, 3.2, 30)), wallM); // west wall
    b.add(boxGeo(V(-11.3, 0, 22), V(-11, 3.2, 30)), wallM); // east wall (partial, open front at z=22)
    // counter along the west wall
    b.add(boxGeo(V(-18.6, 0, 24), V(-17.6, 1.05, 28.5)), counterM);
    // bottles on the counter + on the tables
    for (const [bx, bz, m] of [[-18.1, 24.6, bottleG], [-18.1, 26, bottleA], [-18.1, 27.4, bottleG], [-16.2, 24.2, bottleA], [-13.2, 25.2, bottleG]] as const)
      b.add(new THREE.CylinderGeometry(0.09, 0.11, 0.5, 8), m, new THREE.Matrix4().makeTranslation(bx, 1.3, bz));
    // two round tables + chairs (Ludger's table at (-16, 24), the other man's at (-13, 25))
    const tableM = lam("barTable", () => ({ color: "#7a5a3c" }));
    for (const [tx, tz] of [[-16, 24], [-13, 25]] as const) {
      b.add(new THREE.CylinderGeometry(0.7, 0.7, 0.08, 14), tableM, new THREE.Matrix4().makeTranslation(tx, 0.75, tz));
      b.add(new THREE.CylinderGeometry(0.06, 0.08, 0.75, 8), tableM, new THREE.Matrix4().makeTranslation(tx, 0.38, tz));
      for (const [cx, cz] of [[tx - 1, tz], [tx + 1, tz]] as const)
        b.add(boxGeo(V(cx - 0.25, 0, cz - 0.25), V(cx + 0.25, 0.5, cz + 0.25)), tableM);
    }
    // a barrel in the corner + the hanging lamp (warm glow, MeshBasicMaterial)
    b.add(new THREE.CylinderGeometry(0.4, 0.4, 1.0, 12), lam("barBarrel", () => ({ color: "#6a4a2e" })), new THREE.Matrix4().makeTranslation(-18.4, 0.5, 22.8));
    b.build(out.bar);
    const lampShade = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.3, 12), lam("barLampShade", () => ({ color: "#8a3a2a" })));
    lampShade.position.set(-15, 2.6, 25);
    out.bar.add(lampShade);
    const lampBulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), new THREE.MeshBasicMaterial({ color: "#ffe9a8" }));
    lampBulb.position.set(-15, 2.45, 25);
    out.bar.add(lampBulb);
  }

  // ================= the circus (95, -25) =================
  {
    const b = new Batch();
    const stripeM = lam("tentStripe", () => ({ map: tentTex() }));
    const groundM = lam("circusGround", () => ({ color: "#8a9a4a" }));
    b.add(boxGeo(V(78, -0.1, -42), V(112, 0, -8), 12), groundM); // the circus field
    // the big top: striped cylinder wall + striped cone roof + flag pole. The wall
    // is OPEN on the north side (a 108 deg gap centred on +z, theta 0) — the
    // audience + the S7c camera watch the stage THROUGH the opening; a closed
    // wall would hide the stage, the banner and Ludger from the camera
    // (occlusion bug found by the clearance check, 3 Des 2026).
    b.add(new THREE.CylinderGeometry(12, 12, 4, 24, 1, true, Math.PI * 0.3, Math.PI * 1.4), stripeM, new THREE.Matrix4().makeTranslation(95, 2, -25));
    // entrance posts at the two edges of the opening (gap edges at theta 54 deg
    // and 306 deg: (95 +/- 9.7, -25 + 7.05)) — the opening reads as a tent
    // entrance, not a floating wall edge; both posts stay clear of the S7b/S7c rays
    b.add(new THREE.CylinderGeometry(0.12, 0.12, 4, 8), lam("tentPost", () => ({ color: "#5a4632" })), new THREE.Matrix4().makeTranslation(85.3, 2, -17.95));
    b.add(new THREE.CylinderGeometry(0.12, 0.12, 4, 8), lam("tentPost", () => ({ color: "#5a4632" })), new THREE.Matrix4().makeTranslation(104.7, 2, -17.95));
    b.add(new THREE.ConeGeometry(12.5, 6, 24), stripeM, new THREE.Matrix4().makeTranslation(95, 7, -25));
    b.add(new THREE.CylinderGeometry(0.08, 0.08, 3, 8), lam("flagPole", () => ({ color: "#5a4632" })), new THREE.Matrix4().makeTranslation(95, 11.5, -25));
    // the stage (98, -25) + red carpet + the readable banner behind it
    b.add(boxGeo(V(94, 0, -27.5), V(102, 1.0, -22.5)), lam("stageWood", () => ({ color: "#7a5a3c" })));
    b.add(boxGeo(V(94.2, 1.0, -27.3), V(101.8, 1.06, -22.7)), lam("stageCarpet", () => ({ color: "#a83226" })));
    b.add(boxGeo(V(94, 1, -28.2), V(102, 4.5, -27.8)), lam("stageBack", () => ({ color: "#8a6a44" }))); // backdrop posts
    const bannerM = lam("circusBanner", () => ({ map: circusBannerTex() }));
    const banner = new THREE.Mesh(new THREE.PlaneGeometry(7.5, 1.9), bannerM);
    banner.position.set(98, 3.6, -27.7); // faces +z (the audience + the S7c camera)
    out.circus.add(banner);
    // two wagons + flag poles around the field
    const wagonM = lam("wagon", () => ({ color: "#b83226" }));
    for (const [wx, wz] of [[84, -14], [106, -36]] as const) {
      b.add(boxGeo(V(wx - 2, 0.6, wz - 1), V(wx + 2, 2.2, wz + 1)), wagonM);
      for (const s of [-1, 1] as const) {
        const w = new THREE.CylinderGeometry(0.6, 0.6, 0.12, 12).rotateX(Math.PI / 2);
        b.add(w, lam("wagonWheel", () => ({ color: "#3a2a1a" })), new THREE.Matrix4().makeTranslation(wx + s * 1.4, 0.6, wz + 1.05));
      }
    }
    b.build(out.circus);
    // grass + trees around the circus field
    const tb = new Batch();
    for (const [x, z] of [[82, -38], [108, -12], [90, -40], [104, -10], [80, -20], [110, -30]] as const)
      addVeg(tb, "fat", x, 0, z, 4 + r() * 2, Math.floor(r() * 1000));
    for (let i = 0; i < 16; i++) addVeg(tb, "bush", 80 + r() * 30, 0, -40 + r() * 30, 0.5 + r() * 0.5, Math.floor(r() * 1000));
    tb.build(out.circus);
  }

  // ================= the pyroclastic cloud (world.ts positions + scales it) =================
  {
    const b = new Batch();
    const darkM = lam("cloudDark", () => ({ color: "#3a3230" }));
    const dark2M = lam("cloudDark2", () => ({ color: "#4a4038" }));
    const hotM = lam("cloudHot", () => ({ color: "#c86a2a" }));
    const ashM = lam("cloudAsh", () => ({ color: "#8a8078" }));
    // a wall of rolling spheres: dark on top, glowing orange at the base
    const puffs: [number, number, number, number, THREE.Material][] = [
      [-14, 6, -2, 7, darkM], [-6, 9, 0, 9, dark2M], [2, 12, 1, 10, darkM], [10, 9, -1, 8, dark2M], [16, 6, 2, 6, darkM],
      [-10, 14, 1, 8, darkM], [0, 17, -1, 9, dark2M], [8, 15, 0, 8, darkM], [14, 12, 2, 6, ashM],
      [-8, 2.5, 3, 5, hotM], [0, 3, 3, 6, hotM], [8, 2.5, 3, 5, hotM], [4, 5, 4, 4, hotM],
      [-4, 20, -2, 6, ashM], [6, 22, -1, 5, ashM],
    ];
    for (const [x, y, z, s, m] of puffs) {
      const g = new THREE.SphereGeometry(1, 12, 10);
      b.add(g, m, new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion(), V(s, s * 0.8, s)));
    }
    b.build(out.cloud);
  }

  // ================= the eruption column + flying rocks (world.ts animates) =================
  {
    const b = new Batch();
    const blackM = lam("eruptBlack", () => ({ color: "#2a2422" }));
    const greyM = lam("eruptGrey", () => ({ color: "#5a5348" }));
    // a column of dark spheres rising from the crater (scale by eruptAt).
    // Built in LOCAL coordinates around the crater (0,0,0) and the group is
    // placed at the crater in buildPelee, so world.ts can scale the whole
    // column in place from the crater point (no pop, no drift).
    for (let i = 0; i < 8; i++) {
      const y = 6 + i * 7, s = 6 + i * 1.2;
      const g = new THREE.SphereGeometry(1, 12, 10);
      b.add(g, i % 2 ? greyM : blackM, new THREE.Matrix4().compose(V(0, y, 0), new THREE.Quaternion(), V(s, s * 0.9, s)));
    }
    // flying rocks near the crater (world.ts throws them on parabolic arcs)
    const rockM = lam("eruptRock", () => ({ color: "#3a3230" }));
    for (let i = 0; i < 6; i++) {
      const g = new THREE.SphereGeometry(1, 8, 6);
      b.add(g, rockM, new THREE.Matrix4().compose(V((r() - 0.5) * 10, 4 + r() * 6, (r() - 0.5) * 10), new THREE.Quaternion(), V(1 + r(), 1 + r() * 0.5, 1 + r())));
    }
    b.build(out.eruption);
    out.eruption.position.set(VOLC_X, VOLC_H, VOLC_Z); // the group origin IS the crater
  }

  sight = [];
  return out;
};
