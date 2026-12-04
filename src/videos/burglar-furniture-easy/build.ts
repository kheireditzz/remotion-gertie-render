// Static scenery for Lindbergh (Roosevelt Field 1927, the Atlantic, Le Bourget):
// grass airfields, the dirt runway, three wooden hangars, telephone poles + wires
// at the runway end (the near-miss), the ocean with white crests, the French coast,
// the Paris skyline + lights, trees/bushes/rocks (HARUS BANYAK). Plus the Spirit of
// St. Louis (Ryan NYP, 8.4 m, 14 m span — ref-photos/spirit-blueprint-3view.jpg),
// the $25,000 prize board and the route map easel. Merged batches (one mesh per
// material). Reuses the template's Batch / house / prop / addVeg / paint helpers.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { D0, type V3 } from "./story";
import { brick, rng, ctex, rep, facadeHD, roofHD, stoneHD, grass, water } from "./paint";
import { NOINK } from "./ink";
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
// ---------------- the railroad: Red Canyon, 1880 ----------------
// STANDAR VISUAL — VIDEO REFERENSI REL KERETA (Kondo, 3 Des 2026): tekstur per
// benda (bukan warna polos), warna panas sebagai bahasa, perspektif kuat +
// kedalaman berlapis, interior/arsitektur penuh, prop detail terbaca, efek
// sebagai bahasa visual. Yang diterapkan di sini:
// - ballast = batu satu per satu, warna beda-beda (abu-abu, coklat, krem, putih)
// - ngarai = STRATA BERLAPIS horizontal (tekstur + ledge 3D), bukan dinding polos
// - baja truss = highlight memanjang + rivet/bolt kelihatan (X-bracing + rivet)
// - kayu bantalan/peron = serat (planksHD)
// - rel panas = gradien kuning -> oranye -> magenta -> ungu (railHeatTex)
// - koran = headline + gambar TERBACA ("THE CLICKETY-CLACK LINE!")
// - stasiun = atap kaca + rangka baja + lantai papan
// - asap putih tipis (cerobong) vs hitam pekat (ledakan) — di world.ts
// (railroad-only texture helpers below are unused by Lindbergh — kept, harmless)

/** ballast: hundreds of individual stones, 5 colours (grey, brown, cream, white, dark) */
const ballastTex = () => ctex("ballastHD", 512, 512, (g, r) => {
  g.fillStyle = "#8a7a66"; g.fillRect(0, 0, 512, 512);
  const cols = ["#9a9a94", "#7a6a58", "#c9bda6", "#e8e2d2", "#5a5348", "#b08a62", "#8a8a86"];
  for (let i = 0; i < 520; i++) {
    const x = r() * 512, y = r() * 512, rad = 5 + r() * 11;
    g.fillStyle = cols[Math.floor(r() * cols.length)];
    g.beginPath(); g.ellipse(x, y, rad, rad * (0.6 + r() * 0.5), r() * 3, 0, Math.PI * 2); g.fill();
    g.fillStyle = "rgba(255,255,255,0.18)";
    g.beginPath(); g.ellipse(x - rad * 0.25, y - rad * 0.3, rad * 0.45, rad * 0.3, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "rgba(40,30,20,0.35)"; g.lineWidth = 1;
    g.beginPath(); g.ellipse(x, y, rad, rad * (0.6 + r() * 0.5), r() * 3, 0, Math.PI * 2); g.stroke();
  }
});
/** desert sand: grain + speckle + pebbles + footprints + faint BROKEN wheel
 *  tracks, never a flat plane, never straight lines.
 *  QA Video 68 v1: jejak roda berupa 7 GARIS LURUS horizontal sejajar —
 *  dari kamera rendah terbaca seperti PAPAN KAYU. Sekarang: garisnya
 *  PUTUS-PUTUS (dash, tidak kontinu), lebih samar, + kerikil + jejak kaki
 *  (oval kecil bergerombol) supaya tanah terbaca sebagai GURUN BERDEBU. */
const sandTex = () => ctex("sandHD", 512, 512, (g, r) => {
  g.fillStyle = "#d8a86a"; g.fillRect(0, 0, 512, 512);
  const cols = ["#c89858", "#e8c088", "#b8884e", "#e0b878", "#a87a48"];
  for (let i = 0; i < 2600; i++) {
    g.fillStyle = cols[Math.floor(r() * cols.length)];
    g.fillRect(r() * 512, r() * 512, 1 + r() * 3, 1 + r() * 2);
  }
  for (let i = 0; i < 130; i++) { // pebbles (kerikil)
    g.fillStyle = r() < 0.5 ? "rgba(90,60,30,0.5)" : "rgba(240,210,170,0.55)";
    g.beginPath(); g.arc(r() * 512, r() * 512, 1 + r() * 2.5, 0, Math.PI * 2); g.fill();
  }
  for (let i = 0; i < 26; i++) { // footprints (jejak kaki, oval kecil bergerombol)
    const fx = r() * 512, fy = r() * 512;
    g.fillStyle = "rgba(120,80,40,0.28)";
    for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(fx + k * 9, fy + (r() - 0.5) * 8, 4, 2.5, 0.3, 0, Math.PI * 2); g.fill(); }
  }
  g.strokeStyle = "rgba(120,80,40,0.13)"; g.lineWidth = 5; g.setLineDash([26, 34]);
  for (let i = 0; i < 5; i++) { // faint BROKEN ruts (putus-putus, bukan garis utuh)
    const y = r() * 512;
    g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(170, y + (r() - 0.5) * 30, 340, y + (r() - 0.5) * 30, 512, y); g.stroke();
  }
  g.setLineDash([]);
});
/** canyon strata: horizontal layered bands, wavy edges, speckle — red/orange/brown.
 *  QA Video 68: pita-pita tipis berulang terbaca seperti WALLPAPER. Sekarang:
 *  pita LEBIH TINGGI (lebih sedikit, lebih besar), tepi LEBIH BERGELOMBANG
 *  (tidak rata), garis bayangan di bawah tiap pita DILEMBUTKAN, dan ada pita
 *  pucat + gelap untuk variasi warna. */
const strataTex = (key: string) => ctex(key, 512, 512, (g, r) => {
  const bands = ["#a83c22", "#c65a2a", "#d87a3a", "#8a3a26", "#e8c898", "#e09858", "#7a3020", "#c05a30", "#d8a878"];
  let y = 0, i = 0;
  while (y < 512) {
    const h = 62 + r() * 78;
    g.fillStyle = bands[i % bands.length];
    g.beginPath(); g.moveTo(0, y);
    for (let x = 0; x <= 512; x += 32) g.lineTo(x, y + Math.sin(x * 0.02 + i * 1.7) * 9 + (r() - 0.5) * 12);
    g.lineTo(512, y + h); g.lineTo(0, y + h); g.closePath(); g.fill();
    g.fillStyle = "rgba(0,0,0,0.07)"; g.fillRect(0, y + h - 5, 512, 5); // soft shadow line under each band
    for (let k = 0; k < 90; k++) { // speckle per band
      g.fillStyle = r() < 0.5 ? "rgba(255,220,180,0.10)" : "rgba(60,20,10,0.12)";
      g.fillRect(r() * 512, y + r() * h, 2 + r() * 4, 1 + r() * 2);
    }
    y += h; i++;
  }
});
/** rail steel: dark steel with a lengthwise highlight */
const steelTex = () => ctex("railSteel", 128, 512, (g) => {
  const gr = g.createLinearGradient(0, 0, 128, 0);
  gr.addColorStop(0, "#4a4a52"); gr.addColorStop(0.35, "#8a8a96"); gr.addColorStop(0.5, "#d8d8e2");
  gr.addColorStop(0.65, "#8a8a96"); gr.addColorStop(1, "#3a3a44");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 512);
});
/** HOT rail: heat gradient along the rail (v axis = along length): yellow -> orange
 *  -> magenta -> purple — the reference's "heat as a language" (f-07..f-10). */
const railHeatTex = () => ctex("railHeat", 128, 512, (g) => {
  const gr = g.createLinearGradient(0, 512, 0, 0);
  gr.addColorStop(0, "#ffe98a"); gr.addColorStop(0.3, "#ff9a3a"); gr.addColorStop(0.55, "#ff5a8a");
  gr.addColorStop(0.8, "#b04a9a"); gr.addColorStop(1, "#7a3a8a");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 512);
  g.fillStyle = "rgba(255,255,255,0.25)"; g.fillRect(58, 0, 12, 512); // hot highlight stripe
});
/** the newspaper: masthead + headline + train sketch + columns — READABLE in 1 s
 *  (skill: prop kunci WAJIB terbaca). "The Red Mesa Herald / THE CLICKETY-CLACK LINE!" */
const newsTex = () => ctex("newsHerald", 512, 700, (g) => {
  g.fillStyle = "#efe8d2"; g.fillRect(0, 0, 512, 700);
  g.fillStyle = "#1a1a1a"; g.textAlign = "center";
  g.font = "bold 44px Georgia, serif"; g.fillText("The Red Mesa Herald", 256, 58);
  g.fillRect(24, 74, 464, 3);
  g.font = "bold 64px Georgia, serif";
  g.fillText("THE CLICKETY-", 256, 150); g.fillText("CLACK LINE!", 256, 220);
  g.fillRect(24, 240, 464, 2);
  // train sketch: boiler + chimney + cab + wheels
  g.strokeStyle = "#1a1a1a"; g.lineWidth = 4;
  g.strokeRect(90, 300, 220, 60); // boiler
  g.strokeRect(310, 300, 70, 80); // cab
  g.beginPath(); g.moveTo(110, 300); g.lineTo(110, 260); g.lineTo(140, 260); g.lineTo(140, 300); g.stroke(); // chimney
  for (const wx of [130, 210, 290, 350]) { g.beginPath(); g.arc(wx, 400, 26, 0, Math.PI * 2); g.stroke(); }
  g.beginPath(); g.moveTo(60, 430); g.lineTo(452, 430); g.stroke(); // rail line
  g.fillRect(24, 452, 464, 2);
  g.fillStyle = "#3a3a3a"; // columns of body text
  for (let c = 0; c < 2; c++) for (let y = 0; y < 9; y++) g.fillRect(28 + c * 240, 478 + y * 22, 210 - (y % 3) * 22, 5);
  g.font = "bold 30px Georgia, serif"; g.fillStyle = "#1a1a1a";
  g.fillText("Price: Two Cents", 256, 688);
});
/** rail materials for the per-frame heat swap in world.ts (same cached lam keys) */
export const heatRailMat = () => lam("rkRailHeat", () => ({ map: railHeatTex() }));
export const steelRailMat = () => lam("rkSteel", () => ({ map: steelTex() }));
const STONE_COLS = ["#9a9a94", "#7a6a58", "#c9bda6", "#e8e2d2", "#5a5348"];

/** one steam train: loco + tender + 3 cars, each its own group (world.ts positions
 *  and tips them per frame). Origin = front-bottom-centre of each vehicle, +x forward.
 *  Loco: boiler, smokebox, chimney, brass domes, cab with glass windows, red
 *  cowcatcher, headlamp, 3 big driving wheels + front truck wheel + connecting rod.
 *  Wheels are returned with their radius so world.ts can spin them by distance. */



// ---------------- Slow Eddie (Video 68) ----------------
// A dusty Western town (the street is the stage), 1870s-ish: false-front wooden
// storefronts on both sides of a dirt main street, telegraph poles, mesas on
// the horizon, a saloon with a real interior set, a WANTED board, a livery
// stable with a wagon, barrels / troughs / hitching posts / fences (HARUS
// BANYAK). Reference: Ricks Clips "Slow Eddie" — warm beige dirt, red/brown
// saloon wood, teal walls, blue sky, golden hour for the riders.
// WORLD LAYOUT (metres, y=0 ground, main street along +x):
// - Main street: x -60..+60, z -4..+4 (dirt + wheel ruts); boardwalks z +/-5..8.5.
// - North row (fronts z=-9.5, facing +z): saloon x -26..-14, general store
//   x -12..-2, bank x 2..12, hotel x 16..28 (two storeys).
// - South row (fronts z=+9.5, facing -z): hotel x -35..-25 (west end), livery x -20..-8, assay office
//   x -4..6, gunsmith x 10..20. Nothing at x 24..47, z 10..17 — the S6 crane flies there.
// - Duel spot: (0,0,0). Saloon interior set: x -26..-14, z -20..-13.
// - WANTED board: (3.0,0,-8). Phone table: porch table (8,0,-8).
// - Mesas: z +/-120..160. Telegraph poles: north side, every 18 m.
// STANDAR VISUAL — REL KERETA + ES PUTER: tekstur per benda (serat kayu di
// papan, butir pasir di jalan, strata di mesa), satu matahari terik +
// bayangan lembut, kedalaman berlapis (foreground tong/pagar -> midground
// toko/jalan -> background mesa + haze), karakter BESAR di frame.
export const STREET_X0 = -60;
export const STREET_X1 = 60;
export const SALOON_X0 = -26;
export const SALOON_X1 = -14;

/** wood planks: horizontal boards, grain strokes, nail dots */
const plankTex = (key: string, base = "#a8724a") => ctex(key, 512, 512, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  const cols = ["#96683e", "#b8825a", "#8a5a34", "#c08a5e"];
  for (let y = 0; y < 512; y += 64) {
    g.fillStyle = cols[Math.floor(r() * cols.length)];
    g.fillRect(0, y, 512, 60);
    g.fillStyle = "rgba(60,35,15,0.55)"; g.fillRect(0, y + 60, 512, 4); // seam
    for (let i = 0; i < 26; i++) { // grain
      g.strokeStyle = "rgba(90,55,25,0.35)"; g.lineWidth = 1 + r() * 1.5;
      const gy = y + 6 + r() * 50;
      g.beginPath(); g.moveTo(r() * 512, gy); g.lineTo(60 + r() * 452, gy + (r() - 0.5) * 6); g.stroke();
    }
    for (let i = 0; i < 4; i++) { g.fillStyle = "rgba(40,25,12,0.6)"; g.beginPath(); g.arc(30 + i * 150 + r() * 20, y + 30, 3, 0, Math.PI * 2); g.fill(); }
  }
});
/** wallpaper: subtle vertical stripes + pinstripes + speckle — interior walls
 *  are NEVER flat colour (standar menara air: tiap benda bertekstur). */
const wallpaperTex = (key: string, base: string) => ctex(key, 512, 512, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let x = 0; x < 512; x += 64) {
    g.fillStyle = "rgba(255,255,255,0.06)"; g.fillRect(x, 0, 32, 512);
    g.fillStyle = "rgba(0,0,0,0.05)"; g.fillRect(x + 32, 0, 32, 512);
    g.fillStyle = "rgba(0,0,0,0.08)"; g.fillRect(x, 0, 2, 512);
  }
  for (let i = 0; i < 300; i++) { g.fillStyle = "rgba(0,0,0,0.04)"; g.fillRect(r() * 512, r() * 512, 2, 2); }
});
/** woven fabric: fine crosshatch + slubs — sofa fabric, never flat. */
const fabricTex = (key: string, base: string) => ctex(key, 256, 256, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 4) { g.fillStyle = "rgba(0,0,0,0.06)"; g.fillRect(0, y, 256, 1); }
  for (let x = 0; x < 256; x += 4) { g.fillStyle = "rgba(255,255,255,0.04)"; g.fillRect(x, 0, 1, 256); }
  for (let i = 0; i < 40; i++) { g.strokeStyle = "rgba(0,0,0,0.08)"; g.lineWidth = 1; const sx = r() * 256, sy = r() * 256; g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + 8 + r() * 8, sy + (r() - 0.5) * 3); g.stroke(); }
});
/** brushed stainless steel: fine vertical streaks — fridge doors/body. */
const brushedTex = (key: string, base: string) => ctex(key, 256, 256, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 220; i++) {
    const x = r() * 256;
    g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)";
    g.fillRect(x, 0, 1, 256);
  }
});
/** a painted shop sign: wood board + big readable text (lesson from Manjhi's
 *  board: measure the text against the canvas — 512 px wide, 72 px fits). */
const signTex = (key: string, text: string, bg = "#5a3b2a", fg = "#f2e6c8") => ctex(key, 512, 128, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, 512, 128);
  g.strokeStyle = "#d1aa5c"; g.lineWidth = 6; g.strokeRect(8, 8, 496, 112);
  g.fillStyle = fg; g.textAlign = "center"; g.font = "900 72px Georgia, serif";
  g.fillText(text, 256, 92);
});
/** the WANTED poster: readable in 1 s (skill: prop kunci WAJIB terbaca).
 *  512x640 canvas. QA Video 68: teks lama (WANTED 84px, SLOW EDDIE 58px)
 *  selebar poster — di S7/S9 tepi kanan teks terpotong frame ("SLOW EDDI",
 *  "THE FASTEST GU") dan kepala Eddie menutupi "S". Teks DIPERKECIL supaya
 *  semua baris muat penuh dengan margin di dalam poster: WANTED 64px,
 *  SLOW EDDIE 44px, THE FASTEST GUN / IN THE WEST 32px, $500 REWARD 44px. */
const wantedTex = () => ctex("wantedEddie", 512, 640, (g, r) => {
  g.fillStyle = "#efe2c2"; g.fillRect(0, 0, 512, 640);
  // kertas TUA bertekstur (100% realistis — referensi poster WANTED asli):
  // noda coklat samar + bintik-bintik + tepi lebih gelap (bukan kertas polos).
  for (let i = 0; i < 22; i++) {
    g.fillStyle = `rgba(150,110,60,${0.05 + r() * 0.08})`;
    g.beginPath(); g.ellipse(r() * 512, r() * 640, 20 + r() * 60, 14 + r() * 40, r() * 3, 0, Math.PI * 2); g.fill();
  }
  for (let i = 0; i < 500; i++) {
    g.fillStyle = r() < 0.5 ? "rgba(120,85,40,0.10)" : "rgba(255,245,220,0.12)";
    g.fillRect(r() * 512, r() * 640, 1 + r() * 2, 1 + r() * 2);
  }
  g.strokeStyle = "rgba(120,85,40,0.35)"; g.lineWidth = 14; g.strokeRect(7, 7, 498, 626);
  g.strokeStyle = "#5a3b2a"; g.lineWidth = 8; g.strokeRect(14, 14, 484, 612);
  g.fillStyle = "#2a2a30"; g.textAlign = "center";
  g.font = "900 64px Georgia, serif"; g.fillText("WANTED", 256, 104);
  g.fillRect(70, 126, 372, 4);
  // portrait: a round-headed cowboy silhouette (hat + head, no face detail)
  g.fillStyle = "#2a2a30";
  g.beginPath(); g.arc(256, 250, 62, 0, Math.PI * 2); g.fill();
  g.fillRect(176, 196, 160, 14); // hat brim
  g.fillRect(206, 150, 100, 52); // hat crown
  g.font = "900 44px Georgia, serif"; g.fillText("SLOW EDDIE", 256, 390);
  g.font = "700 32px Georgia, serif"; g.fillText("THE FASTEST GUN", 256, 448);
  g.fillText("IN THE WEST", 256, 492);
  g.font = "900 44px Georgia, serif"; g.fillText("$500 REWARD", 256, 576);
});
/** horse blanket: coloured wool + the state name, big and readable.
 *  Font disesuaikan panjang label ("NEW MEXICO" 10 huruf tidak muat di 44px).
 *  `flap`: teks digeser ke setengah BELAKANG (tengah x=72) — pada flap samping,
 *  kaki penunggang menutupi tengah blanket, jadi nama negara bagian harus di
 *  bagian belakang yang tidak tertutup kaki (QA Video 68: label harus terbaca).
 *  Label panjang di flap ditulis DUA BARIS ("NEW" / "MEXICO") supaya muat di
 *  setengah belakang flap. */
const blanketTex = (label: string, col: string, flap = false) => ctex("blanket" + label + (flap ? "F" : ""), 256, 128, (g) => {
  g.fillStyle = col; g.fillRect(0, 0, 256, 128);
  g.strokeStyle = "#f2e6c8"; g.lineWidth = 5; g.strokeRect(8, 8, 240, 112);
  g.fillStyle = "#f2e6c8"; g.textAlign = "center";
  if (flap && label.includes(" ")) {
    const [w1, w2] = label.split(" ");
    g.font = "900 36px Georgia, serif";
    g.fillText(w1, 72, 62); g.fillText(w2, 72, 104);
  } else {
    // flap: 36px untuk semua label supaya tidak mencapai kaki penunggang
    const fs = flap ? 36 : (label.length > 6 ? 32 : 44);
    g.font = `900 ${fs}px Georgia, serif`;
    g.fillText(label, flap ? 72 : 128, 82);
  }
});

const woodMat = (si: number) => lam("edWood" + si, () => ({ map: plankTex("edWood" + si, ["#a8724a", "#96683e", "#8a5a34", "#b8825a"][si % 4]) }));
const dirtStreetMat = () => lam("edDirt", () => ({ map: sandTex() }));
const mesaMat = () => lam("edMesa", () => ({ map: strataTex("edMesa") }));
const mesaDarkMat = () => lam("edMesaDark", () => ({ color: "#7a3020" }));

/** a false-front Western storefront: front wall (local +z) with a tall parapet,
 *  side walls, flat roof, door + windows, porch posts + awning, painted sign.
 *  (The template house() is a gabled European house — wrong here.) */
export const falseFront = (b: Batch, x: number, z: number, yaw: number, w: number, d: number, h: number, si: number, sign: string, y = D0) => {
  const across = Math.abs(Math.sin(yaw)) > 0.5, hx = (across ? d : w) / 2 + 0.8, hz = (across ? w : d) / 2 + 0.8;
  if (inTheWay(x - hx, x + hx, y, y + h + 2.4, z - hz, z + hz)) return;
  const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, y, z);
  const wood = woodMat(si), dark = lam("edDark", () => ({ color: "#3a2a1c" }));
  const hw = w / 2, hd = d / 2, par = 1.6; // parapet above the wall
  // front wall (with parapet) + back + sides
  b.add(quad(V(-hw, 0, hd), V(hw, 0, hd), V(hw, h + par, hd), V(-hw, h + par, hd)), wood, m);
  b.add(quad(V(hw, 0, -hd), V(-hw, 0, -hd), V(-hw, h, -hd), V(hw, h, -hd)), wood, m);
  b.add(quad(V(-hw, 0, -hd), V(-hw, 0, hd), V(-hw, h, hd), V(-hw, h, -hd)), wood, m);
  b.add(quad(V(hw, 0, hd), V(hw, 0, -hd), V(hw, h, -hd), V(hw, h, hd)), wood, m);
  // flat roof, slightly sloped back, with a rear overhang
  b.add(quad(V(-hw - 0.2, h, hd), V(hw + 0.2, h, hd), V(hw + 0.2, h + 0.4, -hd - 0.4), V(-hw - 0.2, h + 0.4, -hd - 0.4)), lam("edRoof", () => ({ color: "#6e4b33" })), m);
  // parapet cap board
  b.add(boxGeo(V(-hw - 0.06, h + par - 0.12, hd - 0.02), V(hw + 0.06, h + par + 0.08, hd + 0.14)), lam("edTrim", () => ({ color: "#efe3c8" })), m);
  // sign board on the parapet (painted, readable)
  const signMesh = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(w - 1, 7), 1.5),
    new THREE.MeshLambertMaterial({ map: signTex("sign" + sign, sign) }));
  signMesh.position.set(0, h + par - 0.85, hd + 0.1);
  const sm = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, y, z);
  b.add(signMesh.geometry, signMesh.material as THREE.Material, sm.clone().multiply(new THREE.Matrix4().makeTranslation(0, h + par - 0.85, hd + 0.1)));
  // door (dark inset + step) + two windows with frames, front face
  b.add(boxGeo(V(-0.6, 0, hd - 0.02), V(0.6, 2.2, hd + 0.06)), dark, m);
  b.add(boxGeo(V(-0.75, 2.2, hd), V(0.75, 2.36, hd + 0.14)), wood, m);
  for (const wx of [-hw * 0.55, hw * 0.55] as const) {
    b.add(boxGeo(V(wx - 0.55, 1.0, hd - 0.02), V(wx + 0.55, 2.0, hd + 0.06)), dark, m);
    b.add(boxGeo(V(wx - 0.65, 0.92, hd), V(wx + 0.65, 1.0, hd + 0.1)), wood, m);
    b.add(boxGeo(V(wx - 0.65, 2.0, hd), V(wx + 0.65, 2.08, hd + 0.1)), wood, m);
  }
  // porch: 4 posts + sloped awning over the boardwalk
  const postM = lam("edPost", () => ({ color: "#5a3b2a" }));
  for (const px of [-hw + 0.3, -hw / 3, hw / 3, hw - 0.3] as const) {
    b.add(boxGeo(V(px - 0.09, 0, hd + 1.6), V(px + 0.09, 2.6, hd + 1.78)), postM, m);
  }
  b.add(quad(V(-hw - 0.1, 2.75, hd + 0.1), V(hw + 0.1, 2.75, hd + 0.1), V(hw + 0.1, 2.45, hd + 1.9), V(-hw - 0.1, 2.45, hd + 1.9)), lam("edAwning", () => ({ color: "#c47a5c", side: THREE.DoubleSide })), m);
};

/** a telegraph pole with crossarm + 2 insulators (wires = thin sagging quads) */
export const telegraphPole = (b: Batch, x: number, z: number, h = 7) => {
  if (inTheWay(x - 0.4, x + 0.4, 0, h, z - 0.4, z + 0.4, true)) return;
  const pole = lam("edPole", () => ({ color: "#5a3b2a" }));
  const wire = lam("edWire", () => ({ color: "#2a2a30" }));
  b.add(new THREE.CylinderGeometry(0.09, 0.13, h, 8), pole, new THREE.Matrix4().makeTranslation(x, h / 2, z));
  b.add(boxGeo(V(x - 1.1, h - 0.7, z - 0.08), V(x + 1.1, h - 0.5, z + 0.08)), pole);
  for (const s of [-1, 1] as const) {
    b.add(new THREE.CylinderGeometry(0.05, 0.05, 0.22, 6), lam("edIns", () => ({ color: "#e8e2d2" })),
      new THREE.Matrix4().makeTranslation(x + s * 0.95, h - 0.38, z));
  }
  void wire;
};
/** a barrel: staved cylinder + iron hoops */
export const barrel = (b: Batch, x: number, z: number, s = 1) => {
  if (inTheWay(x - 0.5 * s, x + 0.5 * s, 0, 1.1 * s, z - 0.5 * s, z + 0.5 * s, true)) return;
  const wood = lam("edBarrel", () => ({ color: "#8a6a44" }));
  const iron = lam("edHoop", () => ({ color: "#3a3a40" }));
  const m = new THREE.Matrix4().makeTranslation(x, 0, z);
  b.add(new THREE.CylinderGeometry(0.34 * s, 0.3 * s, 0.9 * s, 12), wood, m.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0.45 * s, 0)));
  for (const hy of [0.15, 0.75] as const) {
    b.add(new THREE.TorusGeometry(0.335 * s, 0.02 * s, 6, 16).rotateX(Math.PI / 2), iron,
      m.clone().multiply(new THREE.Matrix4().makeTranslation(0, hy * s, 0)));
  }
};
/** a wooden wagon: bed + wheels + shafts (livery dressing) */
export const wagonGroup = (): THREE.Group => {
  const g = new THREE.Group();
  const wood = lam("edWagon", () => ({ color: "#8a5a34" }));
  const iron = lam("edWagonIron", () => ({ color: "#3a3a40" }));
  const bed = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.18, 1.4), wood);
  bed.position.set(0, 0.95, 0); bed.castShadow = true; g.add(bed);
  for (const s of [-1, 1] as const) {
    const side = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.5, 0.08), wood);
    side.position.set(0, 1.25, s * 0.68); g.add(side);
  }
  for (const [wx, wz] of [[-0.9, -0.75], [-0.9, 0.75], [0.9, -0.75], [0.9, 0.75]] as const) {
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.06, 8, 18), wood);
    wheel.position.set(wx, 0.5, wz); g.add(wheel);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.1, 8), iron);
    hub.rotation.x = Math.PI / 2; hub.position.set(wx, 0.5, wz); g.add(hub);
    for (let i = 0; i < 4; i++) {
      const sp = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.05, 0.05), wood);
      sp.position.set(wx, 0.5, wz); sp.rotation.z = (i * Math.PI) / 4; g.add(sp);
    }
  }
  for (const s of [-1, 1] as const) {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.2, 6), wood);
    shaft.rotation.z = Math.PI / 2 - 0.12; shaft.position.set(2.2, 0.75, s * 0.4); g.add(shaft);
  }
  g.traverse((o) => o.layers.set(NOINK));
  return g;
};
/** a water trough + hitching post (street furniture) */
export const trough = (b: Batch, x: number, z: number) => {
  if (inTheWay(x - 1.2, x + 1.2, 0, 0.9, z - 0.5, z + 0.5, true)) return;
  const wood = lam("edTrough", () => ({ color: "#6e4b33" }));
  b.add(boxGeo(V(x - 1.1, 0, z - 0.4), V(x + 1.1, 0.75, z + 0.4)), wood);
  b.add(boxGeo(V(x - 1.0, 0.6, z - 0.3), V(x + 1.0, 0.75, z + 0.3)), lam("edWater", () => ({ color: "#5a8fc2" })));
};
export const hitchPost = (b: Batch, x: number, z: number) => {
  if (inTheWay(x - 0.4, x + 0.4, 0, 1.3, z - 0.4, z + 0.4, true)) return;
  const wood = lam("edHitch", () => ({ color: "#5a3b2a" }));
  b.add(new THREE.CylinderGeometry(0.07, 0.09, 1.2, 8), wood, new THREE.Matrix4().makeTranslation(x, 0.6, z));
  b.add(boxGeo(V(x - 0.5, 1.05, z - 0.07), V(x + 0.5, 1.18, z + 0.07)), wood);
};
/** a saguaro cactus: trunk + 2 arms (desert dressing, far from the street) */
export const cactus = (b: Batch, x: number, z: number, h: number) => {
  if (inTheWay(x - 0.6, x + 0.6, 0, h, z - 0.6, z + 0.6, true)) return;
  const green = lam("edCactus", () => ({ color: "#4f8a4a" }));
  b.add(new THREE.CylinderGeometry(0.28, 0.32, h, 10), green, new THREE.Matrix4().makeTranslation(x, h / 2, z));
  for (const s of [-1, 1] as const) {
    const ay = h * (0.45 + (s > 0 ? 0.1 : 0));
    b.add(new THREE.CylinderGeometry(0.16, 0.16, 0.8, 8), green, new THREE.Matrix4().makeTranslation(x + s * 0.55, ay, z));
    b.add(new THREE.CylinderGeometry(0.16, 0.16, 0.7, 8).rotateZ(Math.PI / 2), green, new THREE.Matrix4().makeTranslation(x + s * 0.28, ay - 0.4, z));
  }
  b.add(new THREE.SphereGeometry(0.28, 10, 6), green, new THREE.Matrix4().makeTranslation(x, h, z));
};

/** a horse: body + neck + head + 4 legs + tail + mane + labelled blanket +
 *  western saddle + stirrups + reins. Faces +x; world.ts turns it west (-x)
 *  for the ride-in. Origin = ground under the body centre.
 *  REFERENSI (foto asli, /tmp/ref-horse-side.jpg + /tmp/ref-cowboy-gallop.jpg):
 *  badan = BARREL dalam (dada membulat + perut dalam + paha belakang bulat,
 *  BUKAN elipsoid sosis); leher TEBAL 45° dari bahu; kepala PANJANG + moncong
 *  + 2 telinga tegak; kaki BERUAS (paha/lengan atas tebal -> lutut/hock ->
 *  betis ramping -> kuku lebar, menapak bergantian); ekor panjang menjuntai
 *  ke belakang; surai di sepanjang leher; pelana WESTERN (dudukan + cantle
 *  terangkat + horn + fender) + blanket menjulur; SANGGURDI menggantung di
 *  kedua sisi (x=+0,18, pijakan y=1,02 — TEPAT di kaki penunggang, mode
 *  "ride" toon.ts: pergelangan di y≈0,97); TALI KEKANG dari mulut ke tangan
 *  penunggang (sisi selatan, menghadap kamera).
 *  v1: badan elipsoid gemuk, kaki tongkat lurus tanpa ruas, kepala kotak kecil
 *  gelap, pelana kotak datar, tanpa sanggurdi, tanpa kekang, ekor tegak.
 *  Gait: kaki = pivot Group (pangkal) + knee Group (lutut/hock) — world.ts
 *  memutarnya per frame (canter, periode 15 f = horseBob). userData menyimpan
 *  semua pivot + ekor + leher + kepala untuk animasi. */
const tubeBetween = (a: V3, b: V3, r: number, mat: THREE.Material): THREE.Mesh => {
  const dir = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const len = dir.length();
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 5), mat);
  m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  return m;
};
export const horseGroup = (label: string, coat: string, blanketCol: string): THREE.Group => {
  const g = new THREE.Group();
  const coatM = lam("horse" + coat, () => ({ color: coat }));
  const darkM = lam("horseDark", () => ({ color: "#2a2018" }));
  const leatherM = lam("horseLeather", () => ({ color: "#5a3b22" }));
  const steelM = lam("horseSteel", () => ({ color: "#8a8a96" }));
  // ---- body: THREE overlapping spheres = chest + barrel + round rump ----
  const barrel = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), coatM);
  barrel.scale.set(1.0, 0.40, 0.33); barrel.position.set(0, 0.98, 0); barrel.castShadow = true; g.add(barrel);
  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.36, 14, 10), coatM);
  chest.position.set(0.78, 0.98, 0); chest.castShadow = true; g.add(chest);
  const rump = new THREE.Mesh(new THREE.SphereGeometry(0.36, 14, 10), coatM);
  rump.position.set(-0.78, 1.0, 0); rump.castShadow = true; g.add(rump);
  // ---- neck: thick, 45°, tapered (base 0.30 -> top 0.17) ----
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.30, 0.95, 8), coatM);
  neck.position.set(0.88, 1.32, 0); neck.rotation.z = -0.60; neck.castShadow = true; g.add(neck);
  // ---- head: long + muzzle + ears + bridle (bukan blob gelap kecil) ----
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.28, 0.24), coatM);
  head.position.set(1.32, 1.66, 0); head.rotation.z = -0.35; head.castShadow = true; g.add(head);
  const muzzle = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.18, 0.18), darkM);
  muzzle.position.set(1.58, 1.55, 0); muzzle.rotation.z = -0.35; g.add(muzzle);
  for (const s of [-1, 1] as const) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.24, 6), coatM);
    ear.position.set(1.18, 1.88, s * 0.08); g.add(ear);
  }
  const bridle = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.30, 0.26), darkM);
  bridle.position.set(1.45, 1.62, 0); bridle.rotation.z = -0.35; g.add(bridle);
  const forelock = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.10), darkM);
  forelock.position.set(1.22, 1.82, 0); forelock.rotation.z = -0.35; g.add(forelock);
  // ---- legs: 2 segments + hoof, pivoted at shoulder/hip + knee/hock ----
  const mkLeg = (px: number, py: number, pz: number, upR: number, loR: number, upLen: number, loLen: number) => {
    const pivot = new THREE.Group(); pivot.position.set(px, py, pz);
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(upR * 0.8, upR, upLen, 6), coatM);
    upper.position.set(0, -upLen / 2, 0); upper.castShadow = true; pivot.add(upper);
    const knee = new THREE.Group(); knee.position.set(0, -upLen, 0); pivot.add(knee);
    const lower = new THREE.Mesh(new THREE.CylinderGeometry(loR * 0.85, loR, loLen, 6), coatM);
    lower.position.set(0, -loLen / 2, 0); lower.castShadow = true; knee.add(lower);
    const hoof = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.09, 0.09, 6), darkM);
    hoof.position.set(0, -loLen - 0.02, 0); knee.add(hoof);
    g.add(pivot);
    return { pivot, knee };
  };
  const legFL = mkLeg(0.70, 1.00, 0.17, 0.085, 0.055, 0.50, 0.42); // front left
  const legFR = mkLeg(0.70, 1.00, -0.17, 0.085, 0.055, 0.50, 0.42); // front right
  const legBL = mkLeg(-0.70, 1.02, 0.17, 0.13, 0.06, 0.48, 0.44); // hind left (thigh thick)
  const legBR = mkLeg(-0.70, 1.02, -0.17, 0.13, 0.06, 0.48, 0.44); // hind right
  // ---- tail: long, angled back ~37°, swaying (pivot at the tailhead) ----
  const tailPivot = new THREE.Group(); tailPivot.position.set(-0.95, 1.05, 0);
  const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.10, 0.85, 6), darkM);
  tail.position.set(-0.17, -0.42, 0); tailPivot.add(tail);
  const tailTuft = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.13, 0.30, 6), darkM);
  tailTuft.position.set(-0.30, -0.78, 0); tailPivot.add(tailTuft);
  tailPivot.rotation.z = 0.65; g.add(tailPivot);
  // ---- mane: tufts along the neck's top edge (bukan lempeng datar) ----
  const mane = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.13, 0.09), darkM);
  mane.position.set(0.82, 1.42, 0); mane.rotation.z = -0.60; g.add(mane);
  for (const [mx, my] of [[0.62, 1.22], [0.82, 1.42], [1.02, 1.60]] as const) {
    const tuft = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 0.10), darkM);
    tuft.position.set(mx, my + 0.06, 0); tuft.rotation.z = -0.60; g.add(tuft);
  }
  // ---- blanket (sticks out past the saddle) + WESTERN saddle ----
  const blanket = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.07, 0.95),
    new THREE.MeshLambertMaterial({ map: blanketTex(label, blanketCol) }));
  blanket.position.set(0.05, 1.38, 0); g.add(blanket);
  const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.10, 0.48), leatherM);
  saddle.position.set(0.05, 1.46, 0); saddle.castShadow = true; g.add(saddle);
  const cantle = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.20, 0.48), leatherM);
  cantle.position.set(-0.18, 1.52, 0); g.add(cantle); // raised back (penunggang duduk DI DALAM)
  const horn = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.14, 6), leatherM);
  horn.position.set(0.28, 1.56, 0); g.add(horn); // pommel horn
  const hornCap = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), leatherM);
  hornCap.position.set(0.28, 1.63, 0); g.add(hornCap);
  for (const s of [-1, 1] as const) {
    const fender = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.38, 0.03), leatherM);
    fender.position.set(0.05, 1.24, s * 0.44); g.add(fender); // wide leather flap
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.40, 0.02), darkM);
    strap.position.set(0.18, 1.24, s * 0.42); g.add(strap); // stirrup strap
    const stirrup = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.018, 6, 12), steelM);
    stirrup.position.set(0.18, 1.02, s * 0.42); g.add(stirrup); // stirrup loop, tread y=1,02
  }
  // ---- reins (south side, camera side): mouth -> rider's hand ----
  // (ujung di z=0,38 = posisi tangan di kartu penunggang, cast.ts: rz+0,38)
  g.add(tubeBetween([1.50, 1.55, 0.12], [0.28, 1.68, 0.38], 0.015, darkM));
  // side label flaps: the state name hanging down the flank, readable from the
  // side camera (the top label is half-covered by the saddle). Text sits on
  // the REAR half so the rider's legs (hanging mid-flank) never cover it.
  // v2 stills: flap lama (1,15x0,5 m) TERLALU BESAR — menutupi seluruh sisi
  // kuda seperti papan iklan + menutupi kaki penunggang. Sekarang 0,95x0,42 m
  // (proporsi blanket asli), teks tetap terbaca (Georgia 900).
  for (const s of [-1, 1] as const) {
    const flap = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.42),
      new THREE.MeshLambertMaterial({ map: blanketTex(label, blanketCol, true), side: THREE.DoubleSide }));
    flap.position.set(0.0, 1.08, s * 0.46);
    if (s < 0) flap.rotation.y = Math.PI;
    g.add(flap);
  }
  g.traverse((o) => o.layers.set(NOINK));
  g.userData = { legFL, legFR, legBL, legBR, tailPivot, neck, head };
  return g;
};

/** the WANTED board: posts + the poster, facing the street (+z) */
export const wantedBoardGroup = (): THREE.Group => {
  const g = new THREE.Group();
  const panel = new THREE.Mesh(new THREE.BoxGeometry(2.0, 2.5, 0.1),
    new THREE.MeshLambertMaterial({ map: wantedTex() }));
  panel.position.set(0, 1.9, 0); panel.castShadow = true; g.add(panel);
  const postM = lam("edWantedPost", () => ({ color: "#5a3b2a" }));
  for (const s of [-1, 1] as const) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.0, 0.14), postM);
    post.position.set(s * 0.9, 1.0, -0.05); g.add(post);
  }
  const roof = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.08, 0.5), postM);
  roof.position.set(0, 3.2, 0); roof.rotation.x = 0.15; g.add(roof);
  return g;
};

/** the saloon interior set: floor, back + side walls, bar counter, table +
 *  chairs, hanging lamp. The south side is OPEN (no wall) — the S5a camera
 *  sits just south of the room looking in, and the beer man passes the open
 *  front on the boardwalk (S5b). */
const saloonInterior = (b: Batch) => {
  const wood = woodMat(1), dark = lam("edSaloonDark", () => ({ color: "#3a2a1c" }));
  const x0 = SALOON_X0, x1 = SALOON_X1, zB = -20, zF = -13;
  // floor (wood, 0.04 above ground: no z-fight)
  b.add(boxGeo(V(x0, 0.02, zB), V(x1, 0.06, zF), 4), wood);
  // back wall (north) + side walls
  b.add(quad(V(x0, 0, zB), V(x1, 0, zB), V(x1, 3.4, zB), V(x0, 3.4, zB)), wood);
  b.add(quad(V(x0, 0, zF), V(x0, 0, zB), V(x0, 3.4, zB), V(x0, 3.4, zF)), wood);
  b.add(quad(V(x1, 0, zB), V(x1, 0, zF), V(x1, 3.4, zF), V(x1, 3.4, zB)), wood);
  // NO south wall: the set is open on the south side (theatre-set style) so
  // the S5a camera (just south of the room, z=-12.8) looks straight in at the
  // table. A solid south wall would stand 0.2 m in front of that lens and
  // block the whole shot. The beer man passes the OPEN FRONT (S5b).
  // bar counter along the back wall (west half) + shelves + bottles
  b.add(boxGeo(V(-25.5, 0, -19.7), V(-20.5, 1.1, -19.0)), wood);
  b.add(boxGeo(V(-25.6, 1.1, -19.75), V(-20.4, 1.18, -18.95)), dark);
  b.add(boxGeo(V(-25.5, 2.2, -19.85), V(-20.5, 2.3, -19.6)), wood); // shelf
  const bottleM = lam("edBottle", () => ({ color: "#2f6a43" }));
  const bottleM2 = lam("edBottle2", () => ({ color: "#8a5a2a" }));
  for (let i = 0; i < 6; i++) {
    const bx = -25.2 + i * 0.8;
    b.add(new THREE.CylinderGeometry(0.07, 0.09, 0.42, 8), i % 2 ? bottleM : bottleM2,
      new THREE.Matrix4().makeTranslation(bx, 2.51, -19.7));
  }
  // table + 1 chair (Eddie sits on the NORTH chair, facing +z / the camera).
  // QA Video 68: kursi SELATAN (di antara kamera dan Eddie) menutupi Eddie —
  // hanya ujung topinya yang kelihatan. Kursi selatan DIHAPUS; Eddie duduk di
  // kursi utara (z=-17,8) supaya wajah + badan atasnya terlihat di atas meja.
  b.add(boxGeo(V(-21.2, 0.72, -17.1), V(-18.8, 0.8, -15.9)), wood); // table top
  for (const [lx, lz] of [[-21.0, -16.9], [-19.0, -16.9], [-21.0, -16.1], [-19.0, -16.1]] as const) {
    b.add(boxGeo(V(lx - 0.05, 0, lz - 0.05), V(lx + 0.05, 0.72, lz + 0.05)), dark);
  }
  for (const [cx, cz] of [[-20, -17.8]] as const) { // north chair only (Eddie's seat)
    b.add(boxGeo(V(cx - 0.25, 0.45, cz - 0.25), V(cx + 0.25, 0.52, cz + 0.25)), wood); // seat
    b.add(boxGeo(V(cx - 0.25, 0.52, cz - 0.25), V(cx + 0.25, 1.15, cz - 0.18)), wood); // back
    for (const [lx, lz] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]] as const) {
      b.add(boxGeo(V(cx + lx - 0.03, 0, cz + lz - 0.03), V(cx + lx + 0.03, 0.45, cz + lz + 0.03)), dark);
    }
  }
  // hanging lamp over the table (warm, small). QA Video 68: kap kerucut lama
  // bentuknya SAMA dengan topi koboi (trapesium) — sekarang KUBAH bulat, jelas
  // terbaca sebagai lampu, bukan topi.
  b.add(new THREE.CylinderGeometry(0.02, 0.02, 0.9, 6), dark, new THREE.Matrix4().makeTranslation(-20, 2.95, -16.5));
  b.add(new THREE.SphereGeometry(0.35, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), lam("edLamp", () => ({ color: "#c9a24e", side: THREE.DoubleSide })),
    new THREE.Matrix4().makeTranslation(-20, 2.4, -16.5));
  b.add(new THREE.SphereGeometry(0.12, 10, 8), lam("edLampGlow", () => ({ color: "#ffd24a" })),
    new THREE.Matrix4().makeTranslation(-20, 2.32, -16.5));
};

/** the mesas: flat-topped layered rock masses on the horizon (depth + haze) */
const mesa = (b: Batch, x: number, z: number, w: number, h: number, d: number) => {
  const rock = mesaMat(), dark = mesaDarkMat();
  b.add(boxGeo(V(x - w / 2, 0, z - d / 2), V(x + w / 2, h, z + d / 2), 12), rock);
  b.add(boxGeo(V(x - w / 2 - 0.6, h * 0.55, z - d / 2 - 0.6), V(x + w / 2 + 0.6, h * 0.55 + 0.9, z + d / 2 + 0.6)), dark);
  b.add(boxGeo(V(x - w / 2 + 1, h, z - d / 2 + 1), V(x + w / 2 - 1, h + 1.2, z + d / 2 - 1)), dark); // cap rock
};

/** a small porch side table (the phone cutaway, S8) */
export const phoneTableGroup = (): THREE.Group => {
  const g = new THREE.Group();
  const wood = lam("edPhoneTable", () => ({ color: "#6e4b33" }));
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.08, 0.8), wood);
  top.position.set(0, 0.78, 0); top.castShadow = true; g.add(top);
  for (const [lx, lz] of [[-0.5, -0.3], [0.5, -0.3], [-0.5, 0.3], [0.5, 0.3]] as const) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.78, 0.08), wood);
    leg.position.set(lx, 0.39, lz); g.add(leg);
  }
  g.traverse((o) => o.layers.set(NOINK));
  return g;
};

/** a desert boulder: squashed sphere, warm brown-grey rock */
export const boulder = (b: Batch, x: number, z: number, s: number, mat?: THREE.Material) => {
  const m = mat ?? lam("edBoulder", () => ({ color: "#8a6a58" }));
  b.add(new THREE.SphereGeometry(1, 9, 7), m,
    new THREE.Matrix4().compose(V(x, s * 0.22, z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), x * 0.7 + z), V(s, s * 0.62, s * (0.8 + (x % 3) * 0.1))));
};

export type BurglarSet = {
  sofa: THREE.Group; rain: THREE.Group; boxes: THREE.Group; sign: THREE.Group;
};

/** a theatre-set room shell: wood/tile floor + north (back) wall + two side
 *  walls, OPEN on the south side toward the camera (same trick as the saloon
 *  interior: a solid south wall would stand in front of the lens). Walls are
 *  added with b.add directly — NO inTheWay cull (a back wall 1 m behind the
 *  look target would be culled by the ray test, exactly like a house facade). */
const roomShell = (b: Batch, x0: number, z0: number, x1: number, z1: number, floorMat: THREE.Material, wallCol: string) => {
  const wall = lam("bfWall" + wallCol, () => ({ map: wallpaperTex("bfWall" + wallCol, wallCol) }));
  const H = 3.2;
  b.add(boxGeo(V(x0, 0.02, z0), V(x1, 0.06, z1), 4), floorMat); // floor
  b.add(quad(V(x0, 0, z0), V(x1, 0, z0), V(x1, H, z0), V(x0, H, z0), (x1 - x0) / 3, 1), wall); // back (north)
  b.add(quad(V(x0, 0, z1), V(x0, 0, z0), V(x0, H, z0), V(x0, H, z1), (z1 - z0) / 3, 1), wall); // west
  b.add(quad(V(x1, 0, z0), V(x1, 0, z1), V(x1, H, z1), V(x1, H, z0), (z1 - z0) / 3, 1), wall); // east
  // baseboards along the back wall
  b.add(boxGeo(V(x0, 0.06, z0), V(x1, 0.18, z0 + 0.06), 4), lam("bfBase", () => ({ color: "#efe3c8" })));
};
/** a window on a north wall (z = z0): dark glass inset + white frame + sill +
 *  two curtain panels. Faces +z (into the room). */
const roomWindow = (b: Batch, cx: number, z0: number, y0 = 1.0) => {
  const dark = lam("bfWinDark", () => ({ color: "#2a3248" }));
  const frame = lam("bfWinFrame", () => ({ color: "#f4efe2" }));
  const curt = lam("bfCurt", () => ({ color: "#c25a7a" }));
  b.add(boxGeo(V(cx - 0.55, y0, z0 - 0.02), V(cx + 0.55, y0 + 1.2, z0 + 0.06)), dark);
  // glass highlight: a diagonal sheen band across the dark glass (glass is
  // never flat black — it reflects the sky)
  b.add(quad(V(cx - 0.25, y0 + 0.15, z0 + 0.07), V(cx + 0.05, y0 + 0.15, z0 + 0.07), V(cx + 0.25, y0 + 1.05, z0 + 0.07), V(cx - 0.05, y0 + 1.05, z0 + 0.07)),
    lam("bfWinHi", () => ({ color: "#6a7a9a", transparent: true, opacity: 0.45 })));
  b.add(boxGeo(V(cx - 0.65, y0 - 0.08, z0), V(cx + 0.65, y0 - 0.02, z0 + 0.1)), frame); // sill
  b.add(boxGeo(V(cx - 0.65, y0 + 1.2, z0), V(cx + 0.65, y0 + 1.28, z0 + 0.1)), frame); // header
  b.add(boxGeo(V(cx - 0.65, y0, z0), V(cx - 0.55, y0 + 1.2, z0 + 0.08)), frame);
  b.add(boxGeo(V(cx + 0.55, y0, z0), V(cx + 0.65, y0 + 1.2, z0 + 0.08)), frame);
  b.add(boxGeo(V(cx - 0.06, y0, z0 + 0.04), V(cx + 0.06, y0 + 1.2, z0 + 0.08)), frame); // mullion
  for (const s of [-1, 1] as const) {
    b.add(boxGeo(V(cx + s * 0.85 - 0.18, y0 - 0.1, z0 + 0.08), V(cx + s * 0.85 + 0.18, y0 + 1.45, z0 + 0.14)), curt);
  }
};
/** a framed picture on a north wall */
const picture = (b: Batch, cx: number, z0: number, y: number, col: string) => {
  b.add(boxGeo(V(cx - 0.35, y - 0.25, z0), V(cx + 0.35, y + 0.25, z0 + 0.05)), lam("bfPicFrame", () => ({ color: "#5a3b2a" })));
  b.add(boxGeo(V(cx - 0.28, y - 0.18, z0 + 0.02), V(cx + 0.28, y + 0.18, z0 + 0.06)), lam("bfPic" + col, () => ({ color: col })));
};
/** a floor lamp: pole + round dome shade + glowing bulb (MeshBasicMaterial =
 *  unlit, so it stays warm-bright even at night). */
const floorLamp = (b: Batch, x: number, z: number) => {
  const dark = lam("bfLampDark", () => ({ color: "#3a2a1c" }));
  b.add(new THREE.CylinderGeometry(0.03, 0.03, 1.5, 8), dark, new THREE.Matrix4().makeTranslation(x, 0.75, z));
  b.add(new THREE.CylinderGeometry(0.16, 0.16, 0.03, 10), dark, new THREE.Matrix4().makeTranslation(x, 0.02, z));
  b.add(new THREE.SphereGeometry(0.28, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), lam("bfLampShade", () => ({ color: "#c9a24e", side: THREE.DoubleSide })),
    new THREE.Matrix4().makeTranslation(x, 1.5, z));
  b.add(new THREE.SphereGeometry(0.09, 10, 8), new THREE.MeshBasicMaterial({ color: "#ffd24a" }),
    new THREE.Matrix4().makeTranslation(x, 1.44, z));
};

/** the sofa — a REAL 3D group (not merged into the Batch) so world.ts can
 *  slide it per frame (sofaAt). 100% like a real sofa: base + backrest + 2
 *  armrests + 3 seat cushions + 3 back cushions + 4 short legs + throw pillow.
 *  Faces +z (front toward the camera). Origin at floor centre. */
export const sofaGroup = (): THREE.Group => {
  const g = new THREE.Group();
  const fabric = lam("bfSofa", () => ({ map: fabricTex("bfSofaFab", "#b8553a") }));
  const cushion = lam("bfSofaCush", () => ({ map: fabricTex("bfSofaCushFab", "#c96a4a") }));
  const pillowM = lam("bfSofaPillow", () => ({ color: "#e8c45a" }));
  const legM = lam("bfSofaLeg", () => ({ color: "#3a2a1c" }));
  const add = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number, ry = 0, rx = 0, rz = 0) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z); m.rotation.set(rx, ry, rz);
    m.castShadow = true; m.receiveShadow = true; g.add(m);
  };
  const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
  add(box(2.2, 0.45, 0.95), fabric, 0, 0.345, 0); // base
  add(box(2.2, 0.75, 0.28), fabric, 0, 0.945, -0.335); // backrest
  add(box(0.28, 0.35, 0.95), fabric, -0.96, 0.745, 0); // left arm
  add(box(0.28, 0.35, 0.95), fabric, 0.96, 0.745, 0); // right arm
  for (const cx of [-0.62, 0, 0.62] as const) {
    add(box(0.58, 0.16, 0.78), cushion, cx, 0.65, 0.03); // seat cushions
    add(box(0.58, 0.5, 0.16), cushion, cx, 1.0, -0.2, 0, -0.15, 0); // back cushions
  }
  for (const [lx, lz] of [[-1.0, -0.4], [1.0, -0.4], [-1.0, 0.4], [1.0, 0.4]] as const) {
    add(box(0.08, 0.12, 0.08), legM, lx, 0.06, lz);
  }
  add(box(0.36, 0.36, 0.13), pillowM, -0.68, 0.98, -0.12, 0, 0, 0.2); // throw pillow
  return g;
};

/** a big double-door fridge (faces +z in local space; caller rotates it).
 *  100% like a real fridge: body + 2 doors + 2 vertical handles + freezer
 *  seam + magnets. 1.0 m wide, 1.9 m tall, 0.7 m deep. */
export const fridgeGroup = (): THREE.Group => {
  const g = new THREE.Group();
  const body = lam("bfFridge", () => ({ map: brushedTex("bfFridgeBrush", "#d8dce2") }));
  const handleM = lam("bfFridgeHandle", () => ({ color: "#8a8a96" }));
  const add = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; g.add(m);
  };
  const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
  add(box(1.0, 1.9, 0.7), body, 0, 0.95, 0); // body
  add(box(0.47, 1.82, 0.04), lam("bfFridgeDoorL", () => ({ map: brushedTex("bfFridgeDoorLBrush", "#e8ecf2") })), -0.25, 0.95, 0.37); // left door
  add(box(0.47, 1.82, 0.04), lam("bfFridgeDoorR", () => ({ map: brushedTex("bfFridgeDoorRBrush", "#dfe3e8") })), 0.25, 0.95, 0.37); // right door
  add(box(0.04, 0.55, 0.04), handleM, -0.06, 1.15, 0.41); // left handle
  add(box(0.04, 0.55, 0.04), handleM, 0.06, 1.15, 0.41); // right handle
  add(box(0.96, 0.03, 0.02), handleM, 0, 1.35, 0.38); // freezer seam
  // magnets: 3 tiny coloured squares on the doors
  const magCols = ["#c8352c", "#3f6fb5", "#e8c45a"];
  magCols.forEach((c, i) => add(box(0.07, 0.07, 0.02), lam("bfMag" + i, () => ({ color: c })), -0.35 + i * 0.16, 1.55, 0.4));
  return g;
};

/** a bed: frame + headboard + mattress + pillow + blanket. Headboard at local
 *  -z (against the north wall). */
export const bedGroup = (w: number, len: number, blanketCol: string): THREE.Group => {
  const g = new THREE.Group();
  const wood = lam("bfBedWood", () => ({ color: "#6e4b33" }));
  const sheet = lam("bfBedSheet", () => ({ color: "#f4efe2" }));
  const blanket = lam("bfBedBlanket" + blanketCol, () => ({ color: blanketCol }));
  const add = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; g.add(m);
  };
  const box = (bw: number, bh: number, bd: number) => new THREE.BoxGeometry(bw, bh, bd);
  add(box(w, 0.25, len), wood, 0, 0.2, 0); // frame
  add(box(w, 0.9, 0.08), wood, 0, 0.7, -len / 2); // headboard
  add(box(w - 0.08, 0.22, len - 0.08), sheet, 0, 0.42, 0); // mattress
  add(box(0.6, 0.12, 0.4), lam("bfBedPillow", () => ({ color: "#ffffff" })), 0, 0.56, -len / 2 + 0.35); // pillow
  add(box(w - 0.04, 0.1, len * 0.58), blanket, 0, 0.52, len * 0.2); // blanket (foot half)
  return g;
};

/** wall clock showing 3:00 (hour hand right, minute hand up) — the S6 prop.
 *  256x256 canvas, cream face, 12 ticks, black hands. */
const clock3Tex = () => ctex("clock3am", 256, 256, (g) => {
  g.fillStyle = "#f7f1e1"; g.strokeStyle = "#221f2e"; g.lineWidth = 12;
  g.beginPath(); g.arc(128, 128, 112, 0, 7); g.fill(); g.stroke();
  g.lineCap = "round";
  for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; g.lineWidth = 8; g.beginPath(); g.moveTo(128 + 80 * Math.cos(a), 128 + 80 * Math.sin(a)); g.lineTo(128 + 96 * Math.cos(a), 128 + 96 * Math.sin(a)); g.stroke(); }
  g.lineWidth = 12; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + 66, 128); g.stroke(); // hour -> 3
  g.lineWidth = 9; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 62); g.stroke(); // minute -> 12
  g.fillStyle = "#221f2e"; g.beginPath(); g.arc(128, 128, 8, 0, 7); g.fill();
});

/** the FOR SALE sign (separate group: world.ts shows it only from S8 on). */
export const signGroup = (): THREE.Group => {
  const g = new THREE.Group();
  const postM = lam("bfSignPost", () => ({ color: "#5a3b2a" }));
  const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.1, 0.08), postM);
  post.position.set(0, 0.55, 0); post.castShadow = true; g.add(post);
  const board = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.62),
    new THREE.MeshLambertMaterial({ map: signTex("forsale", "FOR SALE", "#f2e6c8", "#c8352c") }));
  board.position.set(0, 1.35, 0.06); board.castShadow = true; g.add(board);
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.62, 0.04), lam("bfSignBack", () => ({ color: "#e8dcbe" })));
  back.position.set(0, 1.35, 0.03); g.add(back);
  return g;
};

/** night rain over the front yard (separate group: visible in S1 only;
 *  world.ts drifts it down per frame, wrapping every 0.5 m). */
export const rainGroup = (): THREE.Group => {
  const g = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ color: "#cfe0f2", transparent: true, opacity: 0.35 });
  const geo = new THREE.BoxGeometry(0.02, 0.55, 0.02);
  const r = rng(72);
  for (let i = 0; i < 70; i++) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(-8 + r() * 16, r() * 6, -10 + r() * 14);
    m.rotation.z = 0.15;
    g.add(m);
  }
  return g;
};

/** cardboard packing boxes (separate group: visible in S8 only). */
export const boxesGroup = (): THREE.Group => {
  const g = new THREE.Group();
  const card = lam("bfCardboard", () => ({ color: "#c9a06a" }));
  const tapeM = lam("bfCardTape", () => ({ color: "#e8dcc0" }));
  const add = (w: number, h: number, d: number, x: number, y: number, z: number, ry = 0) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), card);
    m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = true; m.receiveShadow = true; g.add(m);
    const t = new THREE.Mesh(new THREE.BoxGeometry(w * 0.25, 0.012, d + 0.01), tapeM);
    t.position.set(x, y + h / 2 + 0.006, z); t.rotation.y = ry; g.add(t);
  };
  add(0.62, 0.55, 0.62, 3.6, 0.275, 12.2, 0.1);
  add(0.5, 0.45, 0.5, 3.6, 0.775, 12.2, 0.3); // stacked on top
  add(0.55, 0.5, 0.55, 4.3, 0.25, 11.0, -0.2);
  add(0.7, 0.6, 0.7, -3.8, 0.3, 12.5, 0.15);
  add(0.5, 0.45, 0.5, -3.0, 0.225, 12.0, 0.5);
  // one open box: flaps up
  const open = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.5, 0.6), card);
  open.position.set(-4.4, 0.25, 11.2); open.castShadow = true; g.add(open);
  for (const s of [-1, 1] as const) {
    const flap = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.02, 0.3), card);
    flap.position.set(-4.4, 0.55, 11.2 + s * 0.35); flap.rotation.x = s * 0.7; g.add(flap);
  }
  return g;
};

/** the main house facade — built with b.add directly (NO inTheWay cull: the
 *  S1 look target IS the front window, and house()'s ray test would delete a
 *  house whose facade the sight line hits). Cream walls, terracotta roof,
 *  chimney, front door + step, 4 ground-floor windows, and the OPEN window
 *  casement at x=1.25 the burglar climbs through (dark opening + 2 swung-out
 *  casements + warm porch light beside the door). */
const mainHouse = (b: Batch) => {
  const front = lam("bfMainFront", () => ({ map: facadeHD("bfMainFront", 10, 5, { wall: "#ecdab2", shutter: "#3f6fb5", door: true }) }));
  const side = lam("bfMainSide", () => ({ map: facadeHD("bfMainSide", 8, 5, { wall: "#ecdab2", shutter: "#3f6fb5" }) }));
  const wall = lam("bfMainWall", () => ({ color: "#ecdab2" }));
  const hw = 5, hd = 3.5, h = 5, rh = 2.94, zF = -9.5, zB = -16.5, o = 0.35;
  const m = new THREE.Matrix4().makeTranslation(0, 0, -13);
  b.add(quad(V(-hw, 0, hd), V(hw, 0, hd), V(hw, h, hd), V(-hw, h, hd)), front, m);
  b.add(quad(V(hw, 0, -hd), V(-hw, 0, -hd), V(-hw, h, -hd), V(hw, h, -hd)), side, m);
  b.add(quad(V(-hw, 0, -hd), V(-hw, 0, hd), V(-hw, h, hd), V(-hw, h, -hd)), side, m);
  b.add(quad(V(hw, 0, hd), V(hw, 0, -hd), V(hw, h, -hd), V(hw, h, hd)), side, m);
  b.add(tri(V(-hw, h, -hd), V(-hw, h, hd), V(-hw, h + rh, 0)), wall, m);
  b.add(tri(V(hw, h, hd), V(hw, h, -hd), V(hw, h + rh, 0)), wall, m);
  const rm = roofMat("#d27a62");
  b.add(quad(V(-hw - o, h - 0.25, hd + o), V(hw + o, h - 0.25, hd + o), V(hw + o, h + rh, 0), V(-hw - o, h + rh, 0), 2.7, 1, 0, 0), rm, m);
  b.add(quad(V(hw + o, h - 0.25, -hd - o), V(-hw - o, h - 0.25, -hd - o), V(-hw - o, h + rh, 0), V(hw + o, h + rh, 0), 2.7, 1, 0, 0), rm, m);
  // chimney + cap
  b.add(boxGeo(V(2.6, h + 0.6, -14.2), V(3.4, h + rh + 1.0, -13.4), 2), lam("bfChim", () => ({ map: rep(brick(), 1, 1) })));
  // front door step + dark door inset (facade texture already paints a door;
  // the inset gives it real depth)
  b.add(boxGeo(V(-0.75, 0, zF - 0.1), V(0.75, 0.2, zF + 0.5), 2), lam("bfStep", () => ({ map: stoneHD("bfStep") })));
  // OPEN window at x=1.25 (the burglar's way in): dark opening + swung casements
  const dark = lam("bfOpenWin", () => ({ color: "#14141e" }));
  const casM = lam("bfCasement", () => ({ color: "#f4efe2" }));
  b.add(boxGeo(V(0.7, 1.0, zF - 0.04), V(1.8, 2.3, zF + 0.04)), dark);
  for (const s of [-1, 1] as const) {
    const cas = new THREE.BoxGeometry(0.5, 1.3, 0.04);
    b.add(cas, casM, new THREE.Matrix4().compose(V(1.25 + s * 0.62, 1.65, zF + 0.28),
      new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), s * 0.9), V(1, 1, 1)));
  }
  // porch light (warm, glowing) beside the door
  b.add(new THREE.SphereGeometry(0.09, 10, 8), new THREE.MeshBasicMaterial({ color: "#ffd24a" }),
    new THREE.Matrix4().makeTranslation(-0.95, 2.6, zF + 0.12));
  b.add(boxGeo(V(-1.05, 2.5, zF), V(-0.85, 2.72, zF + 0.14)), lam("bfPorchFix", () => ({ color: "#3a2a1c" })));
  void zB;
};

/** build the whole burglar world. Returns the per-frame animated pieces:
 *  the sofa (slides per sofaAt), the rain (S1 only), the packing boxes
 *  (S8 only) and the FOR SALE sign (S8 on). Visibility is set per frame in
 *  world.ts. */
export const buildBurglar = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []): BurglarSet => {
  const b = new Batch(), r = rng(72);
  sight = rays;
  void kit;

  // ---- base ground: lawn everywhere + street + sidewalk ----
  b.add(boxGeo(V(-40, -0.5, -40), V(40, 0, 40), 16), lam("bfGrass", () => ({ map: grass() })));
  b.add(boxGeo(V(-40, 0.02, -2), V(40, 0.06, 2), 12), lam("bfStreet", () => ({ color: "#5a5a60" })));
  b.add(boxGeo(V(-40, 0.02, 2), V(40, 0.06, 3), 12), lam("bfWalk", () => ({ color: "#b7b4ad" })));
  // ---- the main house + neighbours (HARUS BANYAK: 3 houses on the street) ----
  mainHouse(b);
  house(b, -16, -13, 0, 9, 7, 4.5, 1);
  house(b, 16, -13, 0, 9, 7, 5, 2);
  // ---- front yard: white picket fence, trees, bushes, rocks (HARUS BANYAK) ----
  {
    const fenceM = lam("bfFence", () => ({ color: "#f4efe2" }));
    for (let x = -8; x <= 8; x += 1.6) {
      b.add(boxGeo(V(x - 0.05, 0.06, -2.05), V(x + 0.05, 0.85, -1.95), 1), fenceM);
    }
    b.add(boxGeo(V(-8, 0.35, -2.05), V(8, 0.42, -1.95), 8), fenceM);
    b.add(boxGeo(V(-8, 0.62, -2.05), V(8, 0.69, -1.95), 8), fenceM);
  }
  for (let i = 0; i < 7; i++) {
    const x = -22 + i * 7 + r() * 2, z = -14 - r() * 6;
    addVeg(b, "round", x, 0, z, 3.5 + r() * 2, 300 + i);
  }
  addVeg(b, "round", -10, 0, -6, 4.5, 401);
  addVeg(b, "round", 12, 0, -5, 4.0, 402);
  for (const [bx, bz] of [[-4, -8.8], [-2.5, -8.8], [3.2, -8.8], [5.5, -8.8], [-7, -8.8]] as const) {
    addVeg(b, "bush", bx, 0.06, bz, 0.8 + r() * 0.4, 500 + bx * 10);
  }
  boulder(b, -8, -4, 0.7); boulder(b, 9, -3, 0.9); boulder(b, 14, 0.5, 0.6); boulder(b, -13, 1, 0.8);

  // ---- LIVING ROOM set (x -5..5, z 7..15) ----
  {
    const wood = lam("bfLivingFloor", () => ({ map: plankTex("bfLivingFloor", "#b8825a") }));
    roomShell(b, -5, 7, 5, 15, wood, "#efe3c8");
    roomWindow(b, -3, 7); roomWindow(b, 3, 7);
    picture(b, -1.2, 7, 2.2, "#7ba7dd"); picture(b, 1.2, 7, 2.2, "#c96a4a");
    // rug + coffee table
    b.add(boxGeo(V(-1.6, 0.06, 9.4), V(1.6, 0.08, 11.6), 4), lam("bfRug", () => ({ color: "#c25a7a" })));
    b.add(boxGeo(V(-1.3, 0.08, 9.7), V(1.3, 0.09, 11.3), 4), lam("bfRugIn", () => ({ color: "#d88a8a" })));
    b.add(boxGeo(V(-0.6, 0.45, 10.5), V(0.6, 0.51, 11.1), 2), wood); // coffee table top
    for (const [lx, lz] of [[-0.5, 10.6], [0.5, 10.6], [-0.5, 11.0], [0.5, 11.0]] as const) {
      b.add(boxGeo(V(lx - 0.04, 0.06, lz - 0.04), V(lx + 0.04, 0.45, lz + 0.04)), lam("bfTableDark", () => ({ color: "#3a2a1c" })));
    }
    // TV on the north wall + stand
    b.add(boxGeo(V(2.7, 0.9, 7.06), V(4.3, 1.8, 7.14)), lam("bfTV", () => ({ color: "#14141e" })));
    b.add(boxGeo(V(2.8, 0.5, 7.1), V(4.2, 0.9, 7.6)), wood);
    // floor lamp + bookshelf + armchair + side table + plant
    floorLamp(b, -4.2, 7.6);
    b.add(boxGeo(V(4.0, 0.06, 7.1), V(4.9, 1.9, 7.5)), wood); // bookshelf
    for (let i = 0; i < 5; i++) {
      b.add(boxGeo(V(4.1 + i * 0.15, 1.0, 7.2), V(4.22 + i * 0.15, 1.35, 7.4)), lam("bfBook" + i, () => ({ color: ["#c8352c", "#3f6fb5", "#e8c45a", "#4f8a5a", "#7b5ac9"][i] })));
    }
    b.add(boxGeo(V(-4.1, 0.06, 9.0), V(-2.9, 0.55, 10.0)), lam("bfChair", () => ({ color: "#2f6a6a" }))); // armchair base
    b.add(boxGeo(V(-4.1, 0.55, 9.0), V(-2.9, 1.25, 9.35)), lam("bfChair", () => ({ color: "#2f6a6a" }))); // armchair back
    b.add(boxGeo(V(-4.35, 0.06, 11.8), V(-3.85, 0.6, 12.3)), wood); // side table
    b.add(new THREE.CylinderGeometry(0.16, 0.12, 0.3, 10), lam("bfPot", () => ({ color: "#b8553a" })),
      new THREE.Matrix4().makeTranslation(-4.1, 0.75, 12.05));
    addVeg(b, "bush", -4.1, 0.9, 12.05, 0.7, 601);
    // front door (east wall, z=11): panel + frame + knob
    const doorM = lam("bfDoor", () => ({ color: "#5a3b2a" }));
    b.add(boxGeo(V(4.94, 0.06, 10.3), V(5.02, 2.2, 11.7)), doorM);
    b.add(boxGeo(V(4.9, 0.06, 10.2), V(4.96, 2.3, 10.3)), lam("bfDoorFrame", () => ({ color: "#efe3c8" })));
    b.add(boxGeo(V(4.9, 0.06, 11.7), V(4.96, 2.3, 11.8)), lam("bfDoorFrame", () => ({ color: "#efe3c8" })));
    b.add(new THREE.SphereGeometry(0.05, 8, 6), lam("bfKnob", () => ({ color: "#c9a24e" })),
      new THREE.Matrix4().makeTranslation(4.9, 1.15, 11.0));
    // tape marks on the floor: where the sofa USED to be (west edge x=-1.1).
    // When the sofa slides -0.35 m in S7b, the gap between tape and sofa end
    // makes the 1-inch move READABLE.
    b.add(boxGeo(V(-1.18, 0.07, 7.6), V(-1.1, 0.085, 7.9)), lam("bfTape", () => ({ color: "#f4efe2" })));
    b.add(boxGeo(V(-1.18, 0.07, 8.5), V(-1.1, 0.085, 8.8)), lam("bfTape", () => ({ color: "#f4efe2" })));
  }

  // ---- KITCHEN set (x 8..14, z 7..15) ----
  {
    const tile = lam("bfKitchenFloor", () => ({ map: stoneHD("bfKitchenFloor") }));
    roomShell(b, 8, 7, 14, 15, tile, "#f2e6c8");
    roomWindow(b, 10, 7);
    picture(b, 12.5, 7, 2.2, "#4f8a5a");
    // counters along the north wall + upper cabinets + sink
    const counterM = lam("bfCounter", () => ({ color: "#8a6a44" }));
    b.add(boxGeo(V(8.5, 0.06, 7.1), V(12.5, 0.9, 7.7)), counterM);
    b.add(boxGeo(V(8.5, 0.9, 7.1), V(12.5, 0.96, 7.7)), lam("bfCounterTop", () => ({ color: "#efe3c8" })));
    b.add(boxGeo(V(8.6, 1.7, 7.1), V(11.0, 2.3, 7.5)), counterM);
    b.add(boxGeo(V(9.2, 0.9, 7.15), V(10.4, 0.97, 7.65)), lam("bfSink", () => ({ color: "#8a8a96" })));
    // table + 2 chairs
    const wood = lam("bfKitchenWood", () => ({ map: plankTex("bfKitchenWood", "#a8724a") }));
    b.add(boxGeo(V(10.2, 0.72, 10.6), V(11.8, 0.8, 11.4)), wood);
    for (const [lx, lz] of [[10.3, 10.7], [11.7, 10.7], [10.3, 11.3], [11.7, 11.3]] as const) {
      b.add(boxGeo(V(lx - 0.05, 0.06, lz - 0.05), V(lx + 0.05, 0.72, lz + 0.05)), lam("bfTableDark", () => ({ color: "#3a2a1c" })));
    }
    for (const [cx, cz] of [[10.6, 12.3], [11.4, 9.9]] as const) {
      b.add(boxGeo(V(cx - 0.25, 0.45, cz - 0.25), V(cx + 0.25, 0.52, cz + 0.25)), wood);
      b.add(boxGeo(V(cx - 0.25, 0.52, cz - 0.25), V(cx + 0.25, 1.15, cz - 0.18)), wood);
    }
    // fruit bowl on the table: bowl + 3 round fruits
    b.add(new THREE.SphereGeometry(0.16, 10, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), lam("bfBowl", () => ({ color: "#3a6ab5" })),
      new THREE.Matrix4().makeTranslation(11.0, 0.8, 11.0));
    const fruitCols = ["#e84a4a", "#e8c33a", "#4a9a4a"];
    fruitCols.forEach((c, i) => {
      b.add(new THREE.SphereGeometry(0.06, 8, 6), lam("bfFruit" + i, () => ({ color: c })),
        new THREE.Matrix4().makeTranslation(10.92 + i * 0.09, 0.86, 11.0));
    });
    // back door on the east wall (x=14, z=8.5) — the FRIDGE stands in front of
    // it (fridgeGroup, positioned by buildBurglar below), blocking it.
    b.add(boxGeo(V(13.94, 0.06, 7.8), V(14.02, 2.2, 9.2)), lam("bfBackDoor", () => ({ color: "#4a3426" })));
    b.add(new THREE.SphereGeometry(0.05, 8, 6), lam("bfKnob", () => ({ color: "#c9a24e" })),
      new THREE.Matrix4().makeTranslation(13.9, 1.15, 8.5));
  }

  // ---- BEDROOM set (x -14..-8, z 7..15) ----
  {
    const wood = lam("bfBedFloor", () => ({ map: plankTex("bfBedFloor", "#96683e") }));
    roomShell(b, -14, 7, -8, 15, wood, "#e8dcc8");
    roomWindow(b, -12.5, 7);
    picture(b, -9.5, 7, 2.2, "#8a6f8a");
    b.add(boxGeo(V(-12.2, 0.06, 9.6), V(-9.8, 0.08, 11.8), 4), lam("bfBedRug", () => ({ color: "#7ba7dd" })));
    // dresser + nightstand + lamp
    b.add(boxGeo(V(-8.7, 0.06, 7.3), V(-8.2, 1.1, 8.7)), wood);
    b.add(boxGeo(V(-13.6, 0.06, 7.3), V(-13.0, 0.6, 7.9)), wood);
    b.add(new THREE.SphereGeometry(0.09, 10, 8), new THREE.MeshBasicMaterial({ color: "#ffd24a" }),
      new THREE.Matrix4().makeTranslation(-13.3, 0.72, 7.6));
  }

  // ---- DAUGHTER'S ROOM set (x 8..14, z 17..23) ----
  {
    const wood = lam("bfKidFloor", () => ({ map: plankTex("bfKidFloor", "#b8825a") }));
    roomShell(b, 8, 17, 14, 23, wood, "#f2d8e0");
    // wall clock showing 3:00 (the S6 prop) on the north wall — FIX 4 Des 2026:
    // v1: x=12.5 di luar frame. v2: x=10.6 masih di luar tepi kanan (hanya
    // secuil rim gelap kelihatan) karena sumbu pandang kamera S6 miring 12,9°
    // ke kiri — jam harus di KIRI sumbu pandang. x=8.8 -> 5,7° kiri sumbu
    // (rentang 2,2°-9,2°, di dalam half-FOV 11°); z=17,15 (7 cm di depan
    // dinding/poster) supaya tidak z-fight dengan poster (x 9,0-10,2).
    const clock = new THREE.Mesh(new THREE.CircleGeometry(0.35, 24),
      new THREE.MeshLambertMaterial({ map: clock3Tex() }));
    clock.position.set(8.8, 1.7, 17.15); b.add(clock.geometry, clock.material as THREE.Material,
      new THREE.Matrix4().makeTranslation(8.8, 1.7, 17.15));
    // poster (pink) + nightstand + warm lamp + toys
    b.add(boxGeo(V(9.0, 1.6, 17.02), V(10.2, 2.5, 17.08)), lam("bfPoster", () => ({ color: "#e88aa8" })));
    b.add(boxGeo(V(11.6, 0.06, 17.1), V(12.2, 0.6, 17.7)), wood);
    b.add(new THREE.SphereGeometry(0.09, 10, 8), new THREE.MeshBasicMaterial({ color: "#ffd24a" }),
      new THREE.Matrix4().makeTranslation(11.9, 0.72, 17.4));
    b.add(new THREE.SphereGeometry(0.22, 12, 10), lam("bfBall", () => ({ color: "#e84a4a" })),
      new THREE.Matrix4().makeTranslation(12.8, 0.28, 20.5));
    const blockCols = ["#3f6fb5", "#e8c45a", "#4f8a5a"];
    blockCols.forEach((c, i) => {
      b.add(boxGeo(V(9.0 + i * 0.3, 0.06, 21.0), V(9.24 + i * 0.3, 0.3, 21.24)), lam("bfBlock" + i, () => ({ color: c })));
    });
    b.add(boxGeo(V(9.2, 0.06, 19.4), V(11.4, 0.08, 21.2), 4), lam("bfKidRug", () => ({ color: "#f2b078" })));
  }

  b.build(root);

  // ---- the movable / toggled pieces ----
  const sofa = sofaGroup();
  sofa.position.set(0, 0, 8.2);
  root.add(sofa);
  const fridge = fridgeGroup();
  fridge.position.set(13.2, 0, 8.2);
  fridge.rotation.y = -Math.PI / 2; // doors face -x, into the kitchen
  root.add(fridge);
  const bed = bedGroup(1.6, 2.1, "#7ba7dd");
  bed.position.set(-11, 0, 8.0); // pressed against the north wall
  root.add(bed);
  const kidBed = bedGroup(1.0, 1.7, "#e88aa8");
  kidBed.position.set(9.8, 0, 18.2);
  root.add(kidBed);
  const rain = rainGroup();
  rain.visible = false;
  root.add(rain);
  const boxes = boxesGroup();
  boxes.visible = false;
  root.add(boxes);
  const sign = signGroup();
  sign.position.set(4.5, 0, -6);
  sign.rotation.y = -0.2;
  sign.visible = false;
  root.add(sign);
  sight = [];
  return { sofa, rain, boxes, sign };
};
