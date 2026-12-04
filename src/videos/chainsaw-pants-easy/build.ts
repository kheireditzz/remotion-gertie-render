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

export type SlowEddieSet = {
  horses: THREE.Group[]; wanted: THREE.Group; phoneTable: THREE.Group; wagon: THREE.Group;
};

/** build the whole static Western town. Returns the per-frame animated pieces:
 *  the horses (S6 only), the WANTED board, the phone table, the wagon.
 *  Visibility is set per frame in world.ts. */
export const buildSlowEddie = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []): SlowEddieSet => {
  const b = new Batch(), r = rng(68);
  sight = rays;
  void kit;

  // ---- base ground: dirt everywhere (desert town), street strip raised ----
  b.add(boxGeo(V(-150, -0.5, -170), V(160, 0, 170), 16), dirtStreetMat());
  b.add(boxGeo(V(-135, 0.02, -3.2), V(150, 0.06, 3.2), 12), dirtStreetMat());
  // (Jejak roda HANYA di tekstur pasir (sandTex: garis putus-putus samar) —
  // strip 3D dihapus di v2: dari kamera rendah, dua strip coklat panjang
  // terbaca seperti PAPAN KAYU di atas tanah, bukan jejak roda.)
  // boardwalks (wood planks) along both sides of the street
  for (const s of [-1, 1] as const) {
    b.add(boxGeo(V(-60, 0.06, s * 5), V(60, 0.12, s * 8.5), 8), woodMat(s > 0 ? 1 : 0));
  }
  // ---- north row (fronts z=-9.5): saloon, general store, bank, hotel ----
  falseFront(b, -20, -13.5, 0, 12, 8, 5.4, 0, "SALOON");
  falseFront(b, -7, -13.5, 0, 10, 7, 4.8, 1, "STORE");
  falseFront(b, 7, -13.5, 0, 10, 7, 5.2, 2, "BANK");
  falseFront(b, 22, -13.5, 0, 12, 8, 6.4, 3, "HOTEL");
  // ---- south row (fronts z=+9.5): livery, assay office, gunsmith, houses ----
  falseFront(b, -14, 13.5, Math.PI, 12, 8, 5.0, 1, "LIVERY");
  falseFront(b, 1, 13.5, Math.PI, 10, 7, 4.8, 2, "ASSAY");
  falseFront(b, 15, 13.5, Math.PI, 10, 7, 4.8, 0, "GUNSMITH");
  falseFront(b, -30, 13.5, Math.PI, 10, 7, 4.6, 3, "HOTEL"); // west end — clear of the S6 crane path (camera x 47->24, z=14)
  // ---- saloon interior set (inside the saloon footprint) ----
  saloonInterior(b);
  // ---- telegraph poles (north side, every 18 m) + sagging wires ----
  // QA Video 68: tiang di x=0 muncul TEPAT dari balik topi Eddie di S1/S2
  // (kamera menatap x=0) — seluruh baris digeser +6 m supaya tidak ada tiang
  // tepat di belakang kepala subjek. (check-clearance.py ikut digeser.)
  // v2 stills: tiang x=-12 TEPAT di belakang topi penantang di S3a (ndc +0,20
  // vs kepala +0,23) — digeser ke x=-8 (ndc +0,67, bersih dari kedua kepala).
  const POLES: number[] = [-48, -30, -8, 6, 24, 42, 60];
  POLES.forEach((x) => telegraphPole(b, x, -7));
  {
    const wire = lam("edWire2", () => ({ color: "#2a2a30" }));
    for (let i = 0; i < POLES.length - 1; i++) {
      const x0 = POLES[i], x1 = POLES[i + 1];
      for (const wy of [6.3, 6.5] as const) {
        // two sagging spans per wire (midpoint dips 0.5 m)
        const mx = (x0 + x1) / 2;
        b.add(quad(V(x0, wy, -7), V(mx, wy - 0.5, -7), V(mx, wy - 0.44, -7), V(x0, wy + 0.06, -7)), wire);
        b.add(quad(V(mx, wy - 0.5, -7), V(x1, wy, -7), V(x1, wy + 0.06, -7), V(mx, wy - 0.44, -7)), wire);
      }
    }
  }
  // ---- mesas on the horizon (depth + haze) ----
  mesa(b, -80, -140, 70, 26, 30);
  mesa(b, 20, -150, 90, 32, 36);
  mesa(b, 110, -135, 60, 22, 28);
  mesa(b, -40, 145, 80, 24, 32);
  mesa(b, 70, 150, 70, 28, 30);
  // lapis ke-2 (lebih jauh + lebih pucat, depth): butte kecil di kejauhan
  mesa(b, -130, -210, 50, 18, 24);
  mesa(b, 90, -220, 60, 20, 26);
  mesa(b, 0, 215, 55, 16, 24);
  // ---- debu atmosfer: beberapa gumpal debu lembut melayang rendah di atas
  // jalan (sprite, selalu menghadap kamera) — v1: udara terlalu bersih/datar.
  {
    const dustTex = ctex("edDust", 128, 128, (g2) => {
      const gr = g2.createRadialGradient(64, 64, 4, 64, 64, 62);
      gr.addColorStop(0, "rgba(216,180,130,0.55)"); gr.addColorStop(1, "rgba(216,180,130,0)");
      g2.fillStyle = gr; g2.fillRect(0, 0, 128, 128);
    });
    for (const [dx, dz, ds] of [[-14, 1, 7], [-4, -1.5, 9], [8, 1.5, 6], [20, -1, 8], [34, 0.5, 7]] as const) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: dustTex, transparent: true, opacity: 0.2, depthWrite: false }));
      sp.position.set(dx, 0.7, dz); sp.scale.set(ds, ds * 0.45, 1); root.add(sp);
    }
  }
  // ---- street furniture: barrels (12), troughs (3), hitching posts (6) ----
  const BARRELS: [number, number][] = [
    [-24, -8.8], [-12, -8.8], [-2, -8.8], [12, -8.8], [26, -8.8],
    [-18, 8.8], [-8, 8.8], [4, 8.8], [18, 8.8], [30, 8.8],
    [-26, 7.5], [34, -8.8],
  ];
  BARRELS.forEach(([x, z], i) => barrel(b, x, z, 0.9 + (i % 3) * 0.15));
  trough(b, -30, 6); trough(b, 14, -6); trough(b, 38, -6); // (14,-6), not (8,-6): the S8 camera sits at (8,1.5,-5.2) and its ray passes 0.5 m over a trough at (8,-6); (38,-6), not (34,6): the S6 low tracking camera flies at z 4,5..7,7, x 24..50 — a trough at (34,6) is ON its path (0,02 m clearance)
  [[-16, 8.8], [-6, -8.8], [10, 8.8], [20, -8.8], [-30, -8.8], [36, 8.8]].forEach(([x, z]) => hitchPost(b, x, z));
  // ---- rocks (18) + dry bushes (20) + cacti (4) — HARUS BANYAK, di tepi jalan ----
  for (let i = 0; i < 18; i++) {
    const x = -120 + r() * 250, z = (r() < 0.5 ? -1 : 1) * (12 + r() * 34);
    boulder(b, x, z, 0.4 + r() * 1.1);
  }
  for (let i = 0; i < 20; i++) {
    const x = -110 + r() * 220, z = (r() < 0.5 ? -1 : 1) * (10 + r() * 30);
    addVeg(b, "bush", x, 0.06, z, 0.7 + r() * 0.7, 100 + i);
  }
  cactus(b, -48, -22, 3.2); cactus(b, 44, -24, 2.8); cactus(b, -52, 20, 3.6); cactus(b, 52, 22, 3.0);
  // ---- round trees (8) behind the buildings, for green accents ----
  for (let i = 0; i < 8; i++) {
    const x = -50 + i * 14 + r() * 4, z = (i % 2 ? -1 : 1) * (24 + r() * 8);
    addVeg(b, "round", x, 0, z, 3.5 + r() * 2, 200 + i);
  }
  b.build(root);

  // ---- the horses (S6: the ride-in), the WANTED board, the phone table, the wagon ----
  const horses = [
    horseGroup("TEXAS", "#8a5a34", "#b8553a"),
    horseGroup("ARIZONA", "#6a4530", "#4f8a5a"),
    // v2 stills: NEW MEXICO lama #2e2a36 (hampir HITAM) — di cahaya golden
    // hour terbaca sebagai BOLA GELAP, bukan kuda. Sekarang coklat tua.
    horseGroup("NEW MEXICO", "#5a3b28", "#3f6fb5"),
  ];
  horses.forEach((h2) => { h2.visible = false; root.add(h2); });
  const wanted = wantedBoardGroup();
  wanted.position.set(3.0, 0, -8); wanted.rotation.y = 0; // faces the street (+z) — 1 m right of Eddie (2,0,-6), in frame in S7
  root.add(wanted);
  const phoneTable = phoneTableGroup();
  phoneTable.position.set(8, 0, -8); phoneTable.rotation.y = 0.2;
  root.add(phoneTable);
  const wagon = wagonGroup();
  wagon.position.set(-14, 0, 6.5); wagon.rotation.y = 0.4;
  root.add(wagon);
  sight = [];
  return { horses, wanted, phoneTable, wagon };
};

// ---------------- Chainsaw Pants (Video 71) ----------------
// A dense forest clearing where loggers work (the clearing is the stage):
// leaf-litter ground + a dirt work area, a ring of MANY trees (round / fat /
// tall / cone), bushes, rocks, stumps, a log pile, a felled trunk, a
// sawhorse, a fuel can, wedges, a class-rating board, and a workbench with a
// bicycle wheel (the yarn analogy set). Reference: real logging photos —
// warm brown leaf litter, green canopy, orange hi-vis, red fuel can.
// WORLD LAYOUT (metres, y=0 ground, clearing centre 0,0,0):
// - Clearing: leaf litter x -150..+160, z -170..+170; dirt work patch
//   x -8..+8, z -10..+4 (0.02 above the litter: no z-fight).
// - Forest ring: trees radius 12-70 (MANY), bushes radius 10-40, rocks 12-60.
// - Work area: log pile (-5,0,-5), felled trunk (4,0,-4) along x, stump
//   (2.2,0,-2.5), sawhorse (-2,0,-3), fuel can (1.5,0,-1.5), wedges at stump.
// - Class board: (-3.5,0,-8) facing +z. Yarn bench: (8,0,-7).
// - Forested hills: z +/-120..160 (green, layered depth + haze).
// STANDAR VISUAL — REL KERETA + ES PUTER: tekstur per benda (serat kayu di
// batang, butir daun di tanah, cincin di tunggul), satu matahari terik +
// bayangan lembut, kedalaman berlapis (foreground semak/tunggul -> midground
// kru/kerja -> background hutan + bukit), karakter BESAR di frame.

/** forest floor: brown leaf litter — speckle + leaf shapes + twigs, never a flat plane */
const forestFloorTex = () => ctex("forestFloorHD", 512, 512, (g, r) => {
  g.fillStyle = "#7a5a34"; g.fillRect(0, 0, 512, 512);
  const cols = ["#6a4a28", "#8a6a3e", "#5a4022", "#9a7a48", "#4f6a2e", "#7a6a2a"];
  for (let i = 0; i < 2400; i++) {
    g.fillStyle = cols[Math.floor(r() * cols.length)];
    g.fillRect(r() * 512, r() * 512, 1 + r() * 3, 1 + r() * 2);
  }
  for (let i = 0; i < 260; i++) { // fallen leaves (oval, ochre/green)
    const x = r() * 512, y = r() * 512, a = r() * Math.PI;
    g.fillStyle = ["#b8903a", "#8a7a2e", "#6a8a3a", "#c8a04a"][Math.floor(r() * 4)];
    g.beginPath(); g.ellipse(x, y, 4 + r() * 5, 2 + r() * 3, a, 0, Math.PI * 2); g.fill();
  }
  for (let i = 0; i < 60; i++) { // twigs
    g.strokeStyle = "rgba(60,40,20,0.5)"; g.lineWidth = 1 + r();
    const x = r() * 512, y = r() * 512, a = r() * Math.PI, l = 8 + r() * 18;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }
  for (let i = 0; i < 120; i++) { // pebbles
    g.fillStyle = r() < 0.5 ? "rgba(90,70,50,0.5)" : "rgba(220,200,160,0.45)";
    g.beginPath(); g.arc(r() * 512, r() * 512, 1 + r() * 2.5, 0, Math.PI * 2); g.fill();
  }
});
/** dirt work patch: packed earth, boot prints, sawdust scatter */
const workDirtTex = () => ctex("workDirtHD", 512, 512, (g, r) => {
  g.fillStyle = "#8a6a44"; g.fillRect(0, 0, 512, 512);
  const cols = ["#7a5a38", "#9a7a50", "#6a4a2e", "#a88858"];
  for (let i = 0; i < 2200; i++) {
    g.fillStyle = cols[Math.floor(r() * cols.length)];
    g.fillRect(r() * 512, r() * 512, 1 + r() * 3, 1 + r() * 2);
  }
  for (let i = 0; i < 200; i++) { // sawdust (pale flecks, denser near the stump)
    g.fillStyle = "rgba(232,207,164,0.7)";
    g.fillRect(r() * 512, r() * 512, 1 + r() * 2, 1 + r() * 2);
  }
  for (let i = 0; i < 18; i++) { // boot prints (oval pairs)
    const fx = r() * 512, fy = r() * 512;
    g.fillStyle = "rgba(70,45,25,0.3)";
    for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(fx + k * 10, fy + (r() - 0.5) * 6, 5, 3, 0.2, 0, Math.PI * 2); g.fill(); }
  }
});
/** stump top: growth rings on pale cut wood */
const stumpTopTex = () => ctex("stumpTopHD", 256, 256, (g) => {
  g.fillStyle = "#e8cfa4"; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = "rgba(150,110,60,0.55)";
  for (let r = 12; r < 128; r += 11 + (r % 3)) {
    g.lineWidth = 2;
    g.beginPath(); g.arc(128 + ((r * 7) % 9) - 4, 128 + ((r * 5) % 7) - 3, r, 0, Math.PI * 2); g.stroke();
  }
  g.fillStyle = "rgba(120,85,40,0.25)"; g.beginPath(); g.arc(128, 128, 8, 0, Math.PI * 2); g.fill();
});
/** the class-rating board: readable in 1 s (skill: prop kunci WAJIB terbaca).
 *  512x640 canvas: header + Class 1/2/3 rows with speeds + standard footer. */
const classBoardTex = () => ctex("classBoard", 512, 640, (g, r) => {
  g.fillStyle = "#f4efe2"; g.fillRect(0, 0, 512, 640);
  for (let i = 0; i < 18; i++) {
    g.fillStyle = `rgba(150,110,60,${0.04 + r() * 0.06})`;
    g.beginPath(); g.ellipse(r() * 512, r() * 640, 20 + r() * 50, 14 + r() * 34, r() * 3, 0, Math.PI * 2); g.fill();
  }
  g.strokeStyle = "#5a3b2a"; g.lineWidth = 8; g.strokeRect(14, 14, 484, 612);
  g.fillStyle = "#1a1a1a"; g.textAlign = "center";
  g.font = "900 52px Georgia, serif"; g.fillText("CHAINSAW", 256, 92);
  g.fillText("PROTECTION", 256, 152);
  g.fillRect(70, 172, 372, 4);
  g.font = "700 34px Georgia, serif"; g.fillStyle = "#3a3a3a";
  g.fillText("STOPS A CHAIN AT", 256, 226);
  const rows: [string, string, string][] = [
    ["CLASS 1", "20 m/s", "#2f6a43"],
    ["CLASS 2", "24 m/s", "#8a6a22"],
    ["CLASS 3", "28 m/s", "#a83c22"],
  ];
  rows.forEach(([cls, spd, col], i) => {
    const y = 300 + i * 96;
    g.fillStyle = col; g.fillRect(56, y - 44, 400, 76);
    g.fillStyle = "#ffffff"; g.textAlign = "left";
    g.font = "900 44px Georgia, serif"; g.fillText(cls, 76, y + 8);
    g.textAlign = "right"; g.fillText(spd, 436, y + 8);
    g.textAlign = "center";
  });
  g.fillStyle = "#1a1a1a"; g.font = "700 30px Georgia, serif";
  g.fillText("EN ISO 11393-2", 256, 596);
});
const forestFloorMat = () => lam("forestFloor", () => ({ map: forestFloorTex() }));
const workDirtMat = () => lam("workDirt", () => ({ map: workDirtTex() }));
const barkMat2 = () => lam("barkHD2", () => ({ color: "#6e4b33" }));
const cutWoodMat = () => lam("cutWood", () => ({ map: stumpTopTex() }));

/** a tree stump: bark cylinder + ringed cut top (100% realistis — tunggul
 *  asli: kulit kasar di sisi, cincin tumbuh di atas) */
export const stump = (b: Batch, x: number, z: number, r = 0.45, h = 0.55) => {
  if (inTheWay(x - r, x + r, 0, h, z - r, z + r, true)) return;
  b.add(new THREE.CylinderGeometry(r * 0.92, r, h, 12), barkMat2(), new THREE.Matrix4().makeTranslation(x, h / 2, z));
  const top = new THREE.Mesh(new THREE.CircleGeometry(r * 0.92, 12), cutWoodMat());
  b.add(top.geometry, cutWoodMat(), new THREE.Matrix4().makeRotationX(-Math.PI / 2).setPosition(x, h + 0.005, z));
};
/** a log pile: 6 lying logs stacked pyramid + cut faces (bark + rings) */
const logPile = (b: Batch, x: number, z: number, yaw = 0.3) => {
  const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, 0, z);
  const bark = barkMat2(), cut = cutWoodMat();
  const logs: [number, number, number, number][] = [
    [-0.9, 0.3, 0, 2.6], [0.1, 0.3, 0.1, 2.4], [1.0, 0.3, -0.1, 2.5],
    [-0.4, 0.85, 0, 2.5], [0.6, 0.85, 0.05, 2.3], [0.1, 1.35, 0, 2.2],
  ];
  for (const [lx, ly, lz, len] of logs) {
    const lm = m.clone().multiply(new THREE.Matrix4().makeTranslation(lx, ly, lz));
    b.add(new THREE.CylinderGeometry(0.3, 0.3, len, 10).rotateZ(Math.PI / 2), bark, lm);
    for (const s of [-1, 1] as const) {
      const face = new THREE.Mesh(new THREE.CircleGeometry(0.3, 10), cut);
      b.add(face.geometry, cut, lm.clone().multiply(new THREE.Matrix4().makeRotationY(s * Math.PI / 2).setPosition(s * len / 2, 0, 0)));
    }
  }
};
/** a felled trunk lying on the ground: long cylinder + cut face + branch stubs */
const felledTrunk = (b: Batch, x: number, z: number, len = 7, yaw = 0.12) => {
  const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, 0.32, z);
  b.add(new THREE.CylinderGeometry(0.32, 0.36, len, 10).rotateZ(Math.PI / 2), barkMat2(), m);
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.32, 10), cutWoodMat());
  b.add(face.geometry, cutWoodMat(), m.clone().multiply(new THREE.Matrix4().makeRotationY(Math.PI / 2).setPosition(len / 2, 0, 0)));
  for (const [bx, by] of [[-2, 0.5], [0.5, 0.55], [2.2, 0.5]] as const) {
    b.add(new THREE.CylinderGeometry(0.07, 0.09, 0.5, 6), barkMat2(),
      m.clone().multiply(new THREE.Matrix4().makeTranslation(bx, by, 0).multiply(new THREE.Matrix4().makeRotationZ(0.6))));
  }
};
/** a sawhorse: top beam + 4 splayed legs */
const sawhorse = (b: Batch, x: number, z: number, yaw = -0.4) => {
  const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, 0, z);
  const wood = lam("sawhorseWood", () => ({ color: "#a8724a" }));
  b.add(boxGeo(V(-0.8, 0.72, -0.06), V(0.8, 0.84, 0.06)), wood, m);
  for (const [lx, s] of [[-0.6, -1], [0.6, 1]] as const) {
    for (const s2 of [-1, 1] as const) {
      const leg = new THREE.Matrix4().makeTranslation(lx, 0.36, s2 * 0.22).multiply(new THREE.Matrix4().makeRotationX(s2 * 0.35));
      b.add(boxGeo(V(-0.05, -0.4, -0.05), V(0.05, 0.4, 0.05)), wood, m.clone().multiply(leg));
    }
  }
};
/** a red fuel can: body + spout + handle (100% realistis — jerrycan merah
 *  penebang: tutup + corong + pegangan) */
const fuelCan = (b: Batch, x: number, z: number) => {
  const m = new THREE.Matrix4().makeTranslation(x, 0, z);
  const red = lam("fuelRed", () => ({ color: "#c8352c" }));
  const dark = lam("fuelDark", () => ({ color: "#2a2a30" }));
  b.add(boxGeo(V(-0.14, 0, -0.1), V(0.14, 0.34, 0.1)), red, m);
  b.add(boxGeo(V(-0.14, 0.34, -0.1), V(0.02, 0.42, 0.1)), red, m);
  b.add(new THREE.CylinderGeometry(0.035, 0.035, 0.22, 8).rotateZ(0.7), dark,
    m.clone().multiply(new THREE.Matrix4().makeTranslation(0.1, 0.44, 0)));
  b.add(boxGeo(V(-0.1, 0.4, -0.03), V(0.1, 0.46, 0.03)), dark, m);
  b.add(boxGeo(V(-0.1, 0.2, -0.11), V(0.1, 0.24, 0.11)), dark, m);
};
/** wedges: small steel wedges stuck in the stump top */
const wedges = (b: Batch, x: number, z: number) => {
  const steel = lam("wedgeSteel", () => ({ color: "#8a8a96" }));
  for (const [wx, wz, yaw] of [[-0.12, 0.08, 0.4], [0.14, -0.06, -0.5]] as const) {
    const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x + wx, 0.56, z + wz);
    b.add(boxGeo(V(-0.09, 0, -0.03), V(0.09, 0.1, 0.03)), steel, m);
  }
};
/** the class-rating board: posts + the readable panel, facing +z */
export const classBoardGroup = (): THREE.Group => {
  const g = new THREE.Group();
  const panel = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.0, 0.08),
    new THREE.MeshLambertMaterial({ map: classBoardTex() }));
  panel.position.set(0, 1.7, 0); panel.castShadow = true; g.add(panel);
  const postM = lam("classPost", () => ({ color: "#5a3b2a" }));
  for (const s of [-1, 1] as const) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.8, 0.12), postM);
    post.position.set(s * 0.7, 0.9, -0.04); g.add(post);
  }
  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.07, 0.4), postM);
  roof.position.set(0, 2.78, 0); roof.rotation.x = 0.12; g.add(roof);
  return g;
};
/** the yarn workbench: table + a bicycle wheel mounted on a stand (the wheel
 *  itself is drawn as an Fx card in cast.ts — the 3D bench holds the stand
 *  posts so the card sits on something real). */
export const yarnBenchGroup = (): THREE.Group => {
  const g = new THREE.Group();
  const wood = lam("benchWood", () => ({ color: "#6e4b33" }));
  const steel = lam("benchSteel", () => ({ color: "#4a4a52" }));
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.09, 0.9), wood);
  top.position.set(0, 0.78, 0); top.castShadow = true; g.add(top);
  for (const [lx, lz] of [[-0.7, -0.35], [0.7, -0.35], [-0.7, 0.35], [0.7, 0.35]] as const) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.78, 0.09), wood);
    leg.position.set(lx, 0.39, lz); g.add(leg);
  }
  // wheel stand: two posts + axle (the Fx wheel card hangs on this axle)
  for (const s of [-1, 1] as const) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.9, 0.07), steel);
    post.position.set(s * 0.45, 1.25, 0); g.add(post);
  }
  const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.0, 8), steel);
  axle.rotation.x = Math.PI / 2; axle.position.set(0, 1.65, 0); g.add(axle);
  // a red yarn ball sitting on the bench (the one that gets thrown)
  const yarn = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10),
    lam("yarnRed", () => ({ color: "#c8352c" })));
  yarn.position.set(-0.55, 0.99, 0.2); yarn.castShadow = true; g.add(yarn);
  g.traverse((o) => o.layers.set(NOINK));
  return g;
};
/** a forested hill: green layered mass + a tree line on its ridge (depth + haze) */
const hill = (b: Batch, x: number, z: number, w: number, h: number, d: number) => {
  // a rounded dome, NOT a box (the box hills read as flat green WALLS in the
  // wide shots — S2/S12 stills, 4 Des 2026). Unit sphere scaled to (w/2, h, d/2),
  // centre at ground level so the top half forms the hill; the bottom half is
  // buried under the ground plane. Cone trees sit ON the dome surface.
  const green = lam("hillGreen" + h, () => ({ color: "#4a7a3a" }));
  b.add(lobeGeo(0), green, new THREE.Matrix4().compose(V(x, 0, z), new THREE.Quaternion(), V(w / 2, h, d / 2)));
  for (let i = 0; i < 7; i++) {
    const tx = x - w / 2 + 4 + (i * (w - 8)) / 6, tz = z + (i % 2 ? -d / 4 : d / 4);
    const dx = (tx - x) / (w / 2), dz = (tz - z) / (d / 2);
    const sy = h * Math.sqrt(Math.max(0, 1 - dx * dx - dz * dz));
    addVeg(b, "cone", tx, sy - 0.4, tz, 4 + (i % 3), 500 + i, 2);
  }
};

export type ChainsawSet = {
  classBoard: THREE.Group; yarnBench: THREE.Group;
};

/** build the whole static forest clearing. Returns the per-frame animated
 *  pieces: the class board and the yarn bench (static set dressing).
 *  Visibility is set per frame in world.ts. */
export const buildChainsaw = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []): ChainsawSet => {
  const b = new Batch(), r = rng(71);
  sight = rays;
  void kit;

  // ---- base ground: leaf litter everywhere, dirt work patch in the centre ----
  b.add(boxGeo(V(-150, -0.5, -170), V(160, 0, 170), 16), forestFloorMat());
  b.add(boxGeo(V(-8, 0.02, -10), V(8, 0.06, 4), 8), workDirtMat());
  // ---- forested hills on the horizon (depth + haze) ----
  hill(b, -80, -140, 70, 26, 30);
  hill(b, 20, -150, 90, 32, 36);
  hill(b, 110, -135, 60, 22, 28);
  hill(b, -40, 145, 80, 24, 32);
  hill(b, 70, 150, 70, 28, 30);
  hill(b, -130, -210, 50, 18, 24);
  hill(b, 90, -220, 60, 20, 26);
  hill(b, 0, 215, 55, 16, 24);
  // ---- the forest ring: MANY trees (round / fat / tall / cone), radius 12-70 ----
  // NOTE (S2 still, 4 Des 2026): prop()'s sight-line test uses the tree's FULL
  // crown radius (up to 5 m), so it culled almost every big tree and the forest
  // read EMPTY. Trees are planted with addVeg directly + a TRUNK-ONLY sight
  // test (0.8 m half-box): a tree is skipped only if its TRUNK blocks a camera
  // ray — a crown overlapping the frame edge is what a real forest looks like.
  const KINDS: VegKind[] = ["round", "fat", "tall", "cone", "round", "tall"];
  const plantTree = (kind: VegKind, x: number, z: number, h: number, yaw: number) => {
    if (inTheWay(x - 0.8, x + 0.8, 0, h, z - 0.8, z + 0.8, true)) return;
    const d = Math.hypot(x, z);
    addVeg(b, kind, x, 0, z, h, x * 92.7 + z * 31.3 + yaw * 1000, d > 200 ? 2 : Math.abs(z) > 45 && d > 60 ? 1 : 0);
  };
  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * Math.PI * 2 + r() * 0.1;
    const rad = 12 + r() * 58;
    const x = Math.cos(a) * rad, z = Math.sin(a) * rad;
    plantTree(KINDS[i % KINDS.length], x, z, 5 + r() * 7, r() * 6.28);
  }
  // ---- inner scatter: a few framing trees at radius 9-12 (trunk-tested) ----
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.4;
    const rad = 9.5 + r() * 2.5;
    plantTree(i % 2 ? "tall" : "round", Math.cos(a) * rad, Math.sin(a) * rad, 5.5 + r() * 2, r() * 6.28);
  }
  // ---- bushes (40) + rocks (20) + stumps (8) — HARUS BANYAK, di tepi clearing ----
  for (let i = 0; i < 40; i++) {
    const a = r() * Math.PI * 2, rad = 10 + r() * 30;
    prop(b, kit, "plant_bush", Math.cos(a) * rad, 0.06, Math.sin(a) * rad, 0.7 + r() * 0.8, r() * 6.28);
  }
  for (let i = 0; i < 20; i++) {
    const x = -60 + r() * 120, z = (r() < 0.5 ? -1 : 1) * (11 + r() * 40);
    boulder(b, x, z, 0.4 + r() * 1.1);
  }
  const STUMPS: [number, number, number][] = [
    [2.2, -2.5, 0.45], [-7, 3, 0.5], [6, 4, 0.4], [-4, -9, 0.55],
    [9, -3, 0.42], [-9, -6, 0.48], [5, -9, 0.4], [-2, 6, 0.44],
  ];
  STUMPS.forEach(([x, z, s]) => stump(b, x, z, s, 0.5 + (s % 0.3)));
  // ---- work area props: log pile, felled trunk, sawhorse, fuel can, wedges ----
  logPile(b, -5, -5, 0.3);
  felledTrunk(b, 4, -4, 7, 0.12);
  sawhorse(b, -2, -3, -0.4);
  fuelCan(b, 1.5, -1.5);
  wedges(b, 2.2, -2.5);
  // ---- pollen / light motes drifting low over the clearing (soft sprites) ----
  {
    const moteTex = ctex("forestMote", 128, 128, (g2) => {
      const gr = g2.createRadialGradient(64, 64, 4, 64, 64, 62);
      gr.addColorStop(0, "rgba(255,240,200,0.5)"); gr.addColorStop(1, "rgba(255,240,200,0)");
      g2.fillStyle = gr; g2.fillRect(0, 0, 128, 128);
    });
    for (const [dx, dz, ds] of [[-6, 1, 5], [-2, -2, 6], [4, 1.5, 5], [7, -1, 6], [-10, 0.5, 5]] as const) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: moteTex, transparent: true, opacity: 0.25, depthWrite: false }));
      sp.position.set(dx, 0.9, dz); sp.scale.set(ds, ds * 0.5, 1); root.add(sp);
    }
  }
  b.build(root);

  // ---- the class board + the yarn bench (static set dressing) ----
  const classBoard = classBoardGroup();
  classBoard.position.set(-3.5, 0, -8); classBoard.rotation.y = 0; // faces +z, in frame in S9
  root.add(classBoard);
  const yarnBench = yarnBenchGroup();
  yarnBench.position.set(8, 0, -7); yarnBench.rotation.y = -0.15;
  root.add(yarnBench);
  sight = [];
  return { classBoard, yarnBench };
};
