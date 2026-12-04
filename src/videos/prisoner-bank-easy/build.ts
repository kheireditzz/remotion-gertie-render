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




// ---------------- Prisoner Bank (Video 73) ----------------
// A prison and a bank across one street, 1900s-ish: a long concrete cell
// block (north) with barred windows and a watchtower, a columned bank
// (south) with a steel vault inside, a cell interior set, and a tunnel
// CUTAWAY diorama (a soil cross-section slab, like a museum exhibit).
// Reference: Ricks Clips "The Prisoner Who Tunneled Into a Bank" — the
// cross-section is the signature shot (S2/S5).
// WORLD LAYOUT (metres, y=0 ground, main street along +x):
// - Main street: x -60..+60, z -4..+4 (asphalt + sidewalks).
// - Prison block (north, z -14..-6): x -30..+10, front at z=-6, watchtower
//   (x -26), perimeter wall behind (z -16), front gate at x 0.
// - Bank (south, z +6..+14): x +22..+38, front at z=+6, columns + "BANK".
// - Cell interior set: x -6..0, z -13..-8 (bunk bed along the west wall,
//   floor hatch at (-3, -10.5), barred window on the north wall).
// - Vault interior set: x 26..34, z +7..+12 (round steel door open at the
//   back wall, cash shelves along the sides).
// - Tunnel cutaway diorama: x 44..58, z -22 (face at z -21.5), y 0..6 —
//   street surface on top (mini cell house left, mini bank right), soil
//   strata, tunnel channel at y 1.5..2.6 from x 45 (cell hatch) to x 57
//   (vault hatch), open toward the camera (south).
// - Action points: prisoner digs in the cell (-3, -11); vault (30, +9);
//   front gate (0, -2); head count in the corridor (x -12..0, z -7).
export const CELL_X0 = -6;
export const CELL_X1 = 0;
export const CELL_ZB = -13;
export const CELL_ZF = -8;
export const VAULT_X0 = 26;
export const VAULT_X1 = 34;
export const VAULT_Z0 = 7;
export const VAULT_Z1 = 12;
export const TUNNEL_X0 = 45;
export const TUNNEL_X1 = 57;
export const TUNNEL_Y = 2.0;
export const TUNNEL_Z = -21.5;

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
/** a painted sign: wood board + big readable text (lesson from Manjhi's
 *  board: measure the text against the canvas — 512 px wide, 72 px fits). */
const signTex = (key: string, text: string, bg = "#5a3b2a", fg = "#f2e6c8") => ctex(key, 512, 128, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, 512, 128);
  g.strokeStyle = "#d1aa5c"; g.lineWidth = 6; g.strokeRect(8, 8, 496, 112);
  g.fillStyle = fg; g.textAlign = "center"; g.font = "900 72px Georgia, serif";
  g.fillText(text, 256, 92);
});
/** asphalt: dark grey + speckle + cracks (the street) */
const asphaltTex = () => ctex("pbAsphalt", 512, 512, (g, r) => {
  g.fillStyle = "#4a4a50"; g.fillRect(0, 0, 512, 512);
  const cols = ["#3a3a40", "#5a5a60", "#2e2e34", "#6a6a70"];
  for (let i = 0; i < 2200; i++) {
    g.fillStyle = cols[Math.floor(r() * cols.length)];
    g.fillRect(r() * 512, r() * 512, 1 + r() * 3, 1 + r() * 2);
  }
  g.strokeStyle = "rgba(20,20,24,0.6)"; g.lineWidth = 2;
  for (let i = 0; i < 8; i++) { // cracks
    let x = r() * 512, y = r() * 512;
    g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 5; k++) { x += (r() - 0.5) * 60; y += (r() - 0.5) * 60; g.lineTo(x, y); }
    g.stroke();
  }
  g.strokeStyle = "rgba(220,200,140,0.5)"; g.lineWidth = 4; g.setLineDash([30, 26]);
  g.beginPath(); g.moveTo(0, 256); g.lineTo(512, 256); g.stroke(); // centre line (dashed)
  g.setLineDash([]);
});
/** concrete: pale grey + stains + speckle (prison walls) */
const concreteTex = () => ctex("pbConcrete", 512, 512, (g, r) => {
  g.fillStyle = "#b8b4ac"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 26; i++) { // stains
    g.fillStyle = `rgba(90,85,75,${0.05 + r() * 0.09})`;
    g.beginPath(); g.ellipse(r() * 512, r() * 640, 20 + r() * 60, 14 + r() * 40, r() * 3, 0, Math.PI * 2); g.fill();
  }
  for (let i = 0; i < 1500; i++) {
    g.fillStyle = r() < 0.5 ? "rgba(90,85,75,0.14)" : "rgba(240,238,230,0.12)";
    g.fillRect(r() * 512, r() * 512, 1 + r() * 2, 1 + r() * 2);
  }
  for (let i = 0; i < 260; i++) { // AGGREGATE: small stones in the concrete (Kondo 4 Des ~18:44)
    const g2 = 140 + r() * 80;
    g.fillStyle = `rgba(${g2},${g2 - 8},${g2 - 20},0.5)`;
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 1.5 + r() * 2.5, 1 + r() * 2, r() * 3, 0, Math.PI * 2); g.fill();
  }
  g.fillStyle = "rgba(90,85,75,0.25)"; g.fillRect(0, 0, 512, 3); // top grime line
});
/** cut stone blocks (bank facade): pale + speckle + ashlar joints */
const stoneTex = () => ctex("pbStone", 512, 512, (g, r) => {
  g.fillStyle = "#ddd2b8"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1800; i++) {
    g.fillStyle = r() < 0.5 ? "rgba(120,105,80,0.12)" : "rgba(255,250,235,0.12)";
    g.fillRect(r() * 512, r() * 512, 1 + r() * 2, 1 + r() * 2);
  }
  g.strokeStyle = "rgba(120,105,80,0.25)"; g.lineWidth = 2;
  for (let y = 0; y <= 512; y += 128) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
  for (let y = 0; y < 512; y += 128) for (let x = (y / 128 % 2 ? 128 : 0); x < 512; x += 256) {
    g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 128); g.stroke();
  }
});
/** plaster (cell / vault / hall walls): pale + speckle + faint stains */
const plasterTex = () => ctex("pbPlaster", 512, 512, (g, r) => {
  g.fillStyle = "#b0a89a"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1200; i++) {
    g.fillStyle = r() < 0.5 ? "rgba(90,82,70,0.10)" : "rgba(240,236,226,0.10)";
    g.fillRect(r() * 512, r() * 512, 1 + r() * 2, 1 + r() * 2);
  }
  for (let i = 0; i < 10; i++) {
    g.fillStyle = `rgba(90,82,70,${0.04 + r() * 0.05})`;
    g.beginPath(); g.ellipse(r() * 512, r() * 640, 20 + r() * 50, 14 + r() * 30, r() * 3, 0, Math.PI * 2); g.fill();
  }
});
/** cash bundle (3D shelf boxes): green + white band + $ */
const cashTex = () => ctex("pbCashTex", 256, 128, (g) => {
  g.fillStyle = "#2f8a4a"; g.fillRect(0, 0, 256, 128);
  g.fillStyle = "#efe8d2"; g.fillRect(110, 0, 36, 128);
  g.fillStyle = "#2f8a4a"; g.font = "900 52px Georgia, serif"; g.textAlign = "center";
  g.fillText("$", 128, 88);
  g.strokeStyle = "rgba(255,255,255,0.3)"; g.lineWidth = 3;
  g.beginPath(); g.moveTo(12, 20); g.lineTo(100, 20); g.stroke();
});
/** marble floor: pale + soft veins (bank vault floor) */
const marbleTex = () => ctex("pbMarble", 512, 512, (g, r) => {
  g.fillStyle = "#e8e2d4"; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = "rgba(140,130,110,0.4)"; g.lineWidth = 2;
  for (let i = 0; i < 10; i++) {
    let x = r() * 512, y = r() * 512;
    g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 6; k++) { x += (r() - 0.5) * 90; y += (r() - 0.5) * 90; g.lineTo(x, y); }
    g.stroke();
  }
  g.strokeStyle = "rgba(120,110,90,0.5)"; g.lineWidth = 3;
  for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, 512); g.stroke(); }
});

const woodMat = (si: number) => lam("pbWood" + si, () => ({ map: plankTex("pbWood" + si, ["#a8724a", "#96683e", "#8a5a34", "#b8825a"][si % 4]) }));
const concreteMat = () => lam("pbConcrete", () => ({ map: concreteTex() }));
const asphaltMat = () => lam("pbAsphalt", () => ({ map: asphaltTex() }));
const marbleMat = () => lam("pbMarble", () => ({ map: marbleTex() }));
const steelMat = () => lam("pbSteel", () => ({ map: steelTex() }));
const soilMat = () => lam("pbSoil", () => ({ map: strataTex("pbStrata") }));
const plasterMat = () => lam("pbPlaster", () => ({ map: plasterTex() }));
const stoneMat = () => lam("pbStone", () => ({ map: stoneTex() }));
const cashMat = () => lam("pbCashTex", () => ({ map: cashTex() }));
const ironMat = () => lam("pbIron", () => ({ color: "#2e2e34" }));
const darkMat = () => lam("pbDark", () => ({ color: "#3a2a1c" }));

/** a barred window: dark inset + vertical iron bars (real 3D bars, never a
 *  texture — 100% kayak aslinya: jeruji penjara = batang besi vertikal). */
const barredWindow = (b: Batch, x: number, y: number, z: number, w: number, h: number, facing: number) => {
  const m = new THREE.Matrix4().makeRotationY(facing).setPosition(x, y, z);
  b.add(boxGeo(V(-w / 2, -h / 2, -0.03), V(w / 2, h / 2, 0.03)), darkMat(), m);
  const n = Math.max(2, Math.round(w / 0.28));
  for (let i = 0; i < n; i++) {
    const bx = -w / 2 + (i + 0.5) * (w / n);
    b.add(new THREE.CylinderGeometry(0.035, 0.035, h, 6), ironMat(),
      m.clone().multiply(new THREE.Matrix4().makeTranslation(bx, 0, 0.06)));
  }
  b.add(boxGeo(V(-w / 2 - 0.08, -h / 2 - 0.08, 0), V(w / 2 + 0.08, -h / 2 + 0.04, 0.1)), lam("pbSill", () => ({ color: "#efe3c8" })), m);
};

/** the prison block exterior: long concrete block + barred windows + main
 *  door + "PRISON" sign + flat roof + parapet. Front wall at z=-6. */
const prisonBlock = (b: Batch) => {
  const conc = concreteMat(), x0 = -30, x1 = 10, zB = -14, zF = -6, h = 7;
  // REBUILT as wall segments (was one solid box — no gate to walk through,
  // and the S8a/S10b cameras in the street were blocked by the front wall).
  // Back wall + side walls + flat roof + parapet (boxes: faces both sides).
  b.add(boxGeo(V(x0, 0, zB - 0.15), V(x1, h, zB + 0.15), 4), conc); // back wall
  b.add(boxGeo(V(x0 - 0.15, 0, zB), V(x0 + 0.15, h, zF), 4), conc); // west wall
  b.add(boxGeo(V(x1 - 0.15, 0, zB), V(x1 + 0.15, h, zF), 4), conc); // east wall
  b.add(boxGeo(V(x0 - 0.15, h, zB - 0.15), V(x1 + 0.15, h + 0.5, zF + 0.15)), lam("pbRoof", () => ({ color: "#6a655c" })));
  b.add(boxGeo(V(x0 - 0.2, h + 0.5, zF - 0.05), V(x1 + 0.2, h + 0.9, zF + 0.25)), conc); // parapet front
  // FRONT WALL (z -6) with a REAL gate opening (x -1.5..1.5, y 0..3) — the
  // S11a guards walk OUT through it. Left + right segments + lintel above.
  b.add(boxGeo(V(x0, 0, zF - 0.15), V(-1.5, h, zF + 0.15), 4), conc);
  b.add(boxGeo(V(1.5, 0, zF - 0.15), V(x1, h, zF + 0.15), 4), conc);
  b.add(boxGeo(V(-1.5, 3, zF - 0.15), V(1.5, h, zF + 0.15), 4), conc); // lintel over the gate
  // barred windows: 2 rows x 6 on the front (proud of the wall face, z -5.68),
  // 1 row on the back. The wall is 0.3 thick (faces at -6.15 / -5.85).
  for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) {
    const wx = x0 + 3 + i * 6.2;
    if (Math.abs(wx) < 2.5 && r === 0) continue; // the gate opening (x -1..1, ground floor)
    barredWindow(b, wx, 2.2 + r * 3.2, zF + 0.32, 1.6, 1.8, 0);
  }
  // main door (dark, ground floor, x -12, proud of the wall) + steps
  b.add(boxGeo(V(-13, 0, zF + 0.28), V(-11, 2.6, zF + 0.38)), darkMat());
  b.add(boxGeo(V(-13.4, 0, zF + 0.08), V(-10.6, 0.18, zF + 0.7)), lam("pbStep", () => ({ color: "#9a958c" })));
  // "PRISON" sign board above the door
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 1.1),
    new THREE.MeshLambertMaterial({ map: signTex("prisonSign", "PRISON", "#3a3a40", "#f2e6c8") }));
  b.add(sign.geometry, sign.material as THREE.Material,
    new THREE.Matrix4().makeTranslation(-12, 4.2, zF + 0.35));
  // small high windows on the side walls (proud of the outer faces)
  for (const [wx, wz, yaw] of [[x0 - 0.2, -10, -Math.PI / 2], [x1 + 0.2, -10, Math.PI / 2]] as const) {
    barredWindow(b, wx, 4.5, wz, 1.4, 1.6, yaw);
  }
};

/** cell doors along the corridor's north side (z -8): barred doors for the
 *  neighbouring cells + OUR cell's door (x -3) AJAR, swung into the cell.
 *  Foreground for the corridor shots (S8a/S10b) and the cell shots — the new
 *  rule wants foreground + midground + background in EVERY shot. */
const cellDoors = (b: Batch) => {
  const iron = ironMat(), wood = woodMat(1);
  for (const dx of [-12, -9, -3, 3, 6] as const) {
    // door frame (two posts + lintel)
    b.add(boxGeo(V(dx - 0.55, 0, -8.15), V(dx - 0.45, 2.4, -7.85)), wood);
    b.add(boxGeo(V(dx + 0.45, 0, -8.15), V(dx + 0.55, 2.4, -7.85)), wood);
    b.add(boxGeo(V(dx - 0.55, 2.4, -8.15), V(dx + 0.55, 2.55, -7.85)), wood);
    if (dx === -3) continue; // our cell's door is OPEN (below) — no closed bars
    // barred door (closed): vertical bars + top/bottom rails, facing south
    for (let i = 0; i < 5; i++) {
      const bx = dx - 0.36 + i * 0.18;
      b.add(new THREE.CylinderGeometry(0.03, 0.03, 2.3, 6), iron,
        new THREE.Matrix4().makeTranslation(bx, 1.15, -8.0));
    }
    b.add(boxGeo(V(dx - 0.45, 0.15, -8.06), V(dx + 0.45, 0.25, -7.94)), iron); // bottom rail
    b.add(boxGeo(V(dx - 0.45, 2.05, -8.06), V(dx + 0.45, 2.15, -7.94)), iron); // top rail
  }
  // OUR cell's door (x -3): OPEN, swung 70° into the cell (hinged at the west jamb).
  const ca = Math.cos(1.2), sa = Math.sin(1.2);
  for (let i = 0; i < 5; i++) {
    const lx = 0.09 + i * 0.18;
    b.add(new THREE.CylinderGeometry(0.03, 0.03, 2.3, 6), iron,
      new THREE.Matrix4().makeTranslation(-3.45 + lx * ca, 1.15, -8 - lx * sa));
  }
  for (const y of [0.2, 2.1] as const) {
    b.add(boxGeo(V(-0.45, -0.05, -0.03), V(0.45, 0.05, 0.03)), iron,
      new THREE.Matrix4().makeRotationY(1.2).setPosition(-3.45 + 0.45 * ca, y, -8 - 0.45 * sa));
  }
};

/** the bank hall wall (z 6.2, just north of the vault set): the vault's north
 *  side opens into the bank hall, not the street. Two segments + lintel with
 *  a central doorway (x 29..31) — the S4a background (camera looks north). */
const hallWall = (b: Batch) => {
  const plaster = plasterMat();
  b.add(quad(V(26, 0, 6.2), V(29, 0, 6.2), V(29, 3.6, 6.2), V(26, 3.6, 6.2)), plaster);
  b.add(quad(V(31, 0, 6.2), V(34, 0, 6.2), V(34, 3.6, 6.2), V(31, 3.6, 6.2)), plaster);
  b.add(quad(V(29, 2.4, 6.2), V(31, 2.4, 6.2), V(31, 3.6, 6.2), V(29, 3.6, 6.2)), plaster);
  const wood = woodMat(2);
  b.add(boxGeo(V(28.9, 0, 6.15), V(29, 2.4, 6.25)), wood);
  b.add(boxGeo(V(31, 0, 6.15), V(31.1, 2.4, 6.25)), wood);
  b.add(boxGeo(V(28.9, 2.4, 6.15), V(31.1, 2.55, 6.25)), wood);
};

/** the watchtower: 4 legs + cabin with windows + pyramid roof (x -26). */
const watchtowerGroup = (): THREE.Group => {
  const g = new THREE.Group();
  const wood = lam("pbTowerWood", () => ({ color: "#5a3b2a" }));
  const conc = concreteMat();
  for (const [lx, lz] of [[-0.9, -0.9], [0.9, -0.9], [-0.9, 0.9], [0.9, 0.9]] as const) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 8, 0.18), wood);
    leg.position.set(lx, 4, lz); leg.castShadow = true; g.add(leg);
  }
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.2, 2.6), conc);
  cabin.position.set(0, 9.1, 0); cabin.castShadow = true; g.add(cabin);
  for (const [wx, wz, ry] of [[0, 1.32, 0], [0, -1.32, Math.PI], [1.32, 0, Math.PI / 2], [-1.32, 0, -Math.PI / 2]] as const) {
    const win = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.9),
      new THREE.MeshLambertMaterial({ color: "#2a2a30" }));
    win.position.set(wx, 9.2, wz); win.rotation.y = ry; g.add(win);
  }
  const roof = new THREE.Mesh(new THREE.ConeGeometry(2.2, 1.2, 4), lam("pbTowerRoof", () => ({ color: "#8f97a8" })));
  roof.position.set(0, 10.8, 0); roof.rotation.y = Math.PI / 4; roof.castShadow = true; g.add(roof);
  g.traverse((o) => o.layers.set(NOINK));
  return g;
};

/** the bank facade: stone front + 4 columns + pediment + "BANK" sign + steps.
 *  Front at z=+6, facing north (-z). */
const bankFacade = (b: Batch) => {
  const stone = stoneMat();
  const x0 = 22, x1 = 38, zB = 14, zF = 6, h = 6;
  b.add(boxGeo(V(x0, 0, zF), V(x1, h, zB), 4), stone);
  // pediment (triangle) on the front
  b.add(tri(V(x0, h, zF), V(x1, h, zF), V((x0 + x1) / 2, h + 1.8, zF)), stone);
  // 4 columns (fluted look via 12 segments) + steps
  for (let i = 0; i < 4; i++) {
    const cx = x0 + 2 + i * 4;
    b.add(new THREE.CylinderGeometry(0.42, 0.48, 5.2, 12), stone,
      new THREE.Matrix4().makeTranslation(cx, 2.6, zF - 0.7));
    b.add(boxGeo(V(cx - 0.55, 0, zF - 1.25), V(cx + 0.55, 0.25, zF - 0.15)), stone);
    b.add(boxGeo(V(cx - 0.55, 4.9, zF - 1.25), V(cx + 0.55, 5.15, zF - 0.15)), stone);
  }
  b.add(boxGeo(V(x0 - 0.5, 0, zF - 2.2), V(x1 + 0.5, 0.22, zF - 0.4)), lam("pbBankStep", () => ({ color: "#c9c0a8" })));
  // "BANK" sign on the pediment
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.05),
    new THREE.MeshLambertMaterial({ map: signTex("bankSign", "BANK", "#2f3a5c", "#f2e6c8") }));
  b.add(sign.geometry, sign.material as THREE.Material,
    new THREE.Matrix4().makeTranslation((x0 + x1) / 2, h + 0.9, zF - 0.05));
  // door (dark, between the middle columns) + windows
  b.add(boxGeo(V(29, 0, zF - 0.02), V(31, 3.2, zF + 0.08)), darkMat());
  for (const wx of [24.5, 35.5] as const) {
    b.add(boxGeo(V(wx - 0.8, 1.2, zF - 0.02), V(wx + 0.8, 2.8, zF + 0.06)), darkMat());
  }
};

/** the front gate: two stone posts + an OPEN iron-bar gate swung to the east
 *  (the S11a lunch-box guards walk out through it). */
const gateGroup = (): THREE.Group => {
  const g = new THREE.Group();
  const stone = concreteMat();
  for (const s of [-1, 1] as const) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.7, 3.4, 0.7), stone);
    post.position.set(s * 1.4, 1.7, 0); post.castShadow = true; g.add(post);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 8), stone);
    cap.position.set(s * 1.4, 3.6, 0); g.add(cap);
  }
  // the open gate: iron bars, swung 100° to the east side (never blocking the shot)
  const gate = new THREE.Group();
  for (let i = 0; i < 6; i++) {
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.8, 6), ironMat());
    bar.position.set(-1.1 + i * 0.44, 1.4, 0); gate.add(bar);
  }
  for (const y of [0.3, 2.5] as const) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.08, 0.06), ironMat());
    rail.position.set(0, y, 0); gate.add(rail);
  }
  gate.position.set(2.6, 0, 0.4); gate.rotation.y = -1.75; // swung open to the east
  g.add(gate);
  g.traverse((o) => o.layers.set(NOINK));
  return g;
};

/** the cell interior set: floor, back + side walls, double bunk bed (frame
 *  only — the mattress is an Fx card in cast.ts, so it can lift/flip),
 *  floor hatch (open, dark hole + lid leaning beside it + dirt pile),
 *  barred window on the north wall, hanging lamp. The south side is OPEN
 *  (no wall) — the cameras sit just south of the room looking in (theatre
 *  style, like Slow Eddie's saloon). */
const cellInterior = (b: Batch) => {
  const wood = woodMat(1), dark = darkMat();
  const x0 = CELL_X0, x1 = CELL_X1, zB = CELL_ZB, zF = CELL_ZF;
  // floor (wood, 0.04 above ground: no z-fight)
  b.add(boxGeo(V(x0, 0.02, zB), V(x1, 0.06, zF), 4), wood);
  // back wall (north) + side walls (plaster grey)
  const plaster = plasterMat();
  b.add(quad(V(x0, 0, zB), V(x1, 0, zB), V(x1, 3.4, zB), V(x0, 3.4, zB)), plaster);
  b.add(quad(V(x0, 0, zF), V(x0, 0, zB), V(x0, 3.4, zB), V(x0, 3.4, zF)), plaster);
  b.add(quad(V(x1, 0, zB), V(x1, 0, zF), V(x1, 3.4, zF), V(x1, 3.4, zB)), plaster);
  // NO south wall: open theatre set (see header comment).
  // barred window on the north wall (high, small)
  barredWindow(b, -3, 2.4, zB + 0.02, 1.4, 1.2, 0);
  // double bunk bed along the west wall: frame only (lower + upper), long
  // axis along x (head at the west wall). Mattress = Fx card in cast.ts.
  const iron = ironMat();
  const bunk = (y: number) => {
    b.add(boxGeo(V(-5.5, y, -11.6), V(-3.5, y + 0.08, -10.4)), iron); // base slats
    for (const [px, pz] of [[-5.4, -11.5], [-3.6, -11.5], [-5.4, -10.5], [-3.6, -10.5]] as const) {
      b.add(boxGeo(V(px - 0.04, y - 0.45, pz - 0.04), V(px + 0.04, y + 0.08, pz + 0.04)), iron);
    }
  };
  bunk(0.45); bunk(1.45); // lower + upper
  for (const pz of [-11.5, -10.5] as const) { // head/foot posts
    b.add(boxGeo(V(-5.5, 0, pz - 0.05), V(-5.42, 1.9, pz + 0.05)), iron);
  }
  // floor hatch: dark hole in the floor at (-3, -10.5) + lid leaning on the bunk
  b.add(boxGeo(V(-3.5, 0.02, -11), V(-2.5, 0.07, -10)), lam("pbHole", () => ({ color: "#0e0c0a" })));
  b.add(boxGeo(V(-5.3, 0.06, -10.2), V(-4.4, 1.0, -10.1)), wood); // lid leaning
  // dirt pile beside the hatch (fresh digging) + small stones
  b.add(new THREE.ConeGeometry(0.45, 0.35, 10), lam("pbDirt", () => ({ color: "#6a4a2a" })),
    new THREE.Matrix4().makeTranslation(-2.2, 0.2, -10.2));
  // hanging lamp over the bunk (warm, small)
  b.add(new THREE.CylinderGeometry(0.02, 0.02, 0.9, 6), dark, new THREE.Matrix4().makeTranslation(-4.5, 2.95, -11));
  b.add(new THREE.SphereGeometry(0.3, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), lam("pbLamp", () => ({ color: "#c9a24e", side: THREE.DoubleSide })),
    new THREE.Matrix4().makeTranslation(-4.5, 2.4, -11));
  b.add(new THREE.SphereGeometry(0.1, 10, 8), lam("pbLampGlow", () => ({ color: "#ffd24a" })),
    new THREE.Matrix4().makeTranslation(-4.5, 2.32, -11));
  // small stool + tin cup on the floor (cell dressing)
  b.add(boxGeo(V(-1.2, 0, -12.4), V(-0.8, 0.45, -12)), wood);
  b.add(new THREE.CylinderGeometry(0.07, 0.06, 0.14, 8), lam("pbCup", () => ({ color: "#8a8a96" })),
    new THREE.Matrix4().makeTranslation(-1.0, 0.55, -12.2));
};

/** the vault interior set: marble floor, plaster walls, the big round steel
 *  door OPEN at the back wall (returned as a group), cash shelves along the
 *  sides with green cash boxes, two low cash piles in the corners (the floor
 *  centre stays clear for the Fx cash stacks in cast.ts). */
const vaultInterior = (b: Batch): THREE.Group => {
  const x0 = VAULT_X0, x1 = VAULT_X1, z0 = VAULT_Z0, z1 = VAULT_Z1;
  b.add(boxGeo(V(x0, 0.02, z0), V(x1, 0.06, z1), 4), marbleMat());
  const plaster = plasterMat();
  // WALL WINDING: quads are single-sided — the old order put all three normals
  // OUTSIDE the vault (invisible from the cameras inside). Reversed so the
  // normals face INTO the vault.
  b.add(quad(V(x1, 0, z1), V(x0, 0, z1), V(x0, 3.6, z1), V(x1, 3.6, z1)), plaster); // back wall (faces north)
  b.add(quad(V(x0, 0, z1), V(x0, 0, z0), V(x0, 3.6, z0), V(x0, 3.6, z1)), plaster); // west wall (faces east)
  b.add(quad(V(x1, 0, z0), V(x1, 0, z1), V(x1, 3.6, z1), V(x1, 3.6, z0)), plaster); // east wall (faces west)
  // cash shelves along both side walls: 3 shelves x green cash boxes
  const shelfWood = woodMat(2);
  const cashGreen = cashMat();
  for (const sx of [x0 + 0.4, x1 - 1.6] as const) {
    for (let sh = 0; sh < 3; sh++) {
      const sy = 0.5 + sh * 0.9;
      b.add(boxGeo(V(sx, sy, z0 + 0.5), V(sx + 1.2, sy + 0.08, z1 - 0.5)), shelfWood);
      for (let i = 0; i < 3; i++) {
        const cz = z0 + 1 + i * 1.4;
        b.add(boxGeo(V(sx + 0.15, sy + 0.08, cz), V(sx + 1.05, sy + 0.38, cz + 0.9)), cashGreen);
      }
    }
  }
  // two low cash piles in the corners
  for (const [px, pz] of [[x0 + 0.8, z0 + 0.8], [x1 - 0.8, z1 - 0.8]] as const) {
    for (let i = 0; i < 3; i++) {
      b.add(boxGeo(V(px - 0.4, 0.06 + i * 0.22, pz - 0.3), V(px + 0.4, 0.26 + i * 0.22, pz + 0.3)), cashGreen);
    }
  }
  // the round steel vault door, OPEN (hinged at the west side, swung ~70°)
  const door = new THREE.Group();
  const steel = steelMat();
  const slab = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 0.28, 24), steel);
  slab.rotation.x = Math.PI / 2; slab.castShadow = true; door.add(slab);
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.05, 8, 20), ironMat());
  wheel.position.set(0, 0, 0.2); door.add(wheel);
  for (let i = 0; i < 4; i++) {
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.06, 0.06), ironMat());
    spoke.position.set(0, 0, 0.2); spoke.rotation.z = (i * Math.PI) / 4; door.add(spoke);
  }
  for (let i = 0; i < 8; i++) { // bolt studs around the rim
    const a = (i * Math.PI) / 4;
    const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.1, 6), ironMat());
    bolt.rotation.x = Math.PI / 2;
    bolt.position.set(Math.cos(a) * 1.05, Math.sin(a) * 1.05, 0.16);
    door.add(bolt);
  }
  door.position.set(x0 + 0.6, 1.5, z1 - 0.4);
  door.rotation.y = 1.2; // swung open
  door.traverse((o) => o.layers.set(NOINK));
  return door;
};

/** the tunnel CUTAWAY diorama: a soil cross-section slab (x 44..58, y 0..6,
 *  face at z -21.5) with a tunnel CHANNEL open toward the camera (south) —
 *  like a dollhouse cutaway. Street surface on top (mini cell house left,
 *  mini bank right), soil strata on the face, wooden support frames along
 *  the channel, ladders from the top hatches down to the channel ends.
 *  The prisoner crawl Fx card (cast.ts) stands inside the channel. */
const tunnelDiorama = (b: Batch) => {
  const x0 = TUNNEL_X0, x1 = TUNNEL_X1, zF = -21.5, zB = -22.5, top = 6;
  const soil = soilMat();
  // the slab: soil strata on the south face, plain soil on the other faces
  b.add(boxGeo(V(x0, 0, zB), V(x1, top, zF), 8), soil);
  // street surface on top: asphalt strip + sidewalk edges
  b.add(boxGeo(V(x0, top, zB), V(x1, top + 0.15, zF), 8), asphaltMat());
  // mini cell house (left, on top): small concrete block + barred window + roof
  b.add(boxGeo(V(x0 + 0.8, top + 0.15, zB + 0.1), V(x0 + 3.4, top + 1.6, zF - 0.1), 2), concreteMat());
  b.add(boxGeo(V(x0 + 1.0, top + 1.6, zB + 0.2), V(x0 + 3.2, top + 2.1, zF - 0.2)), lam("pbMiniRoof", () => ({ color: "#6a655c" })));
  // mini bank (right, on top): small stone block + columns + pediment
  b.add(boxGeo(V(x1 - 3.4, top + 0.15, zB + 0.1), V(x1 - 0.8, top + 1.5, zF - 0.1), 2), lam("pbMiniBank", () => ({ color: "#ddd2b8" })));
  for (let i = 0; i < 3; i++) {
    b.add(new THREE.CylinderGeometry(0.09, 0.09, 1.1, 8), lam("pbMiniCol", () => ({ color: "#efe8d2" })),
      new THREE.Matrix4().makeTranslation(x1 - 2.9 + i * 0.7, top + 0.7, zF - 0.15));
  }
  // the tunnel CHANNEL: floor + north wall + top, open toward the camera
  // (south) and open at both x ends. Dark earth interior, wooden frames.
  const dark = lam("pbTunnelDark", () => ({ color: "#3a2a1c" }));
  const y0 = 1.5, y1 = 2.6; // channel interior height
  b.add(boxGeo(V(x0 + 0.5, y0 - 0.12, zB), V(x1 - 0.5, y0, zF + 0.4)), dark); // floor
  b.add(boxGeo(V(x0 + 0.5, y0, zB), V(x1 - 0.5, y1, zB + 0.12)), dark); // north wall
  b.add(boxGeo(V(x0 + 0.5, y1, zB), V(x1 - 0.5, y1 + 0.12, zF + 0.4)), dark); // top
  // wooden support frames (rectangular rings) every 3 m along the channel
  const frameWood = woodMat(0);
  for (const fx of [47, 50, 53, 56] as const) {
    b.add(boxGeo(V(fx - 0.08, y0, zF + 0.32), V(fx + 0.08, y1, zF + 0.4)), frameWood); // south post (front edge)
    b.add(boxGeo(V(fx - 0.08, y1 - 0.08, zB + 0.05), V(fx + 0.08, y1, zF + 0.4)), frameWood); // top beam
    b.add(boxGeo(V(fx - 0.08, y0, zB + 0.05), V(fx + 0.08, y1, zB + 0.13)), frameWood); // north post
  }
  // ladders from the top hatches down to the channel ends
  for (const lx of [x0 + 1.2, x1 - 1.2] as const) {
    for (const s of [-0.18, 0.18] as const) {
      b.add(boxGeo(V(lx + s - 0.03, y1, zF - 0.15), V(lx + s + 0.03, top, zF - 0.05)), frameWood);
    }
    for (let r = 0; r < 5; r++) {
      const ry = y1 + 0.5 + r * 0.7;
      b.add(boxGeo(V(lx - 0.21, ry, zF - 0.15), V(lx + 0.21, ry + 0.06, zF - 0.05)), frameWood);
    }
  }
  // two hatch holes in the street surface (dark squares above the ladders)
  for (const hx of [x0 + 1.2, x1 - 1.2] as const) {
    b.add(boxGeo(V(hx - 0.45, top + 0.15, zF - 0.6), V(hx + 0.45, top + 0.18, zF + 0.1)), lam("pbHatchHole", () => ({ color: "#0e0c0a" })));
  }
};

/** a desert boulder: squashed sphere, warm brown-grey rock */
const boulder = (b: Batch, x: number, z: number, s: number) => {
  const m = lam("pbBoulder", () => ({ color: "#8a6a58" }));
  b.add(new THREE.SphereGeometry(1, 9, 7), m,
    new THREE.Matrix4().compose(V(x, s * 0.22, z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), x * 0.7 + z), V(s, s * 0.62, s * (0.8 + (x % 3) * 0.1))));
};

/** a street lamp: iron post + lamp head (warm glass) */
const lampPost = (b: Batch, x: number, z: number) => {
  if (inTheWay(x - 0.4, x + 0.4, 0, 4.2, z - 0.4, z + 0.4, true)) return;
  b.add(new THREE.CylinderGeometry(0.07, 0.1, 4.0, 8), ironMat(), new THREE.Matrix4().makeTranslation(x, 2.0, z));
  b.add(new THREE.SphereGeometry(0.22, 10, 8), lam("pbLampHead", () => ({ color: "#ffd24a" })),
    new THREE.Matrix4().makeTranslation(x, 4.15, z));
  b.add(new THREE.ConeGeometry(0.32, 0.25, 8), ironMat(), new THREE.Matrix4().makeTranslation(x, 4.4, z));
};

/** distant rooftops for skyline depth (north + south, far from the street) */
const skyline = (b: Batch) => {
  const r = rng(73);
  const cols = ["#c9b896", "#b8a888", "#d8c8a8", "#a89880"];
  for (let i = 0; i < 10; i++) {
    const x = -70 + i * 15 + r() * 5, z = (i % 2 ? -1 : 1) * (34 + r() * 14);
    const w = 6 + r() * 4, h = 4 + r() * 4, d = 5 + r() * 3;
    const col = cols[i % 4];
    b.add(boxGeo(V(x - w / 2, 0, z - d / 2), V(x + w / 2, h, z + d / 2), 4), lam("pbSky" + i, () => ({ color: col })));
    b.add(boxGeo(V(x - w / 2 - 0.3, h, z - d / 2 - 0.3), V(x + w / 2 + 0.3, h + 0.8, z + d / 2 + 0.3)), lam("pbSkyRoof" + i, () => ({ color: "#8f97a8" })));
  }
};

export type PrisonerBankSet = {
  tunnel: THREE.Group; vaultDoor: THREE.Group; gate: THREE.Group; tower: THREE.Group;
};

/** build the whole static prison + bank world. Returns the per-frame animated
 *  pieces (all static in this video — the action lives in cast.ts cards):
 *  the tunnel diorama group, the vault door, the front gate, the watchtower.
 *  Visibility is set per frame in world.ts. */
export const buildPrisonerBank = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []): PrisonerBankSet => {
  const b = new Batch(), r = rng(73);
  sight = rays;
  void kit;

  // ---- base ground: concrete everywhere (prison town), asphalt street strip ----
  b.add(boxGeo(V(-150, -0.5, -170), V(160, 0, 170), 16), concreteMat());
  b.add(boxGeo(V(-135, 0.02, -3.2), V(150, 0.06, 3.2), 12), asphaltMat());
  // sidewalks (concrete, raised) along both sides of the street
  for (const s of [-1, 1] as const) {
    b.add(boxGeo(V(-60, 0.06, s * 4), V(60, 0.12, s * 6), 8), lam("pbWalk", () => ({ color: "#c9c4b8" })));
  }
  // ---- prison block (north) + watchtower + perimeter wall + gate ----
  prisonBlock(b);
  b.add(boxGeo(V(-35, 0, -16.4), V(15, 4, -16), 4), concreteMat()); // perimeter wall
  b.add(boxGeo(V(-35, 4, -16.4), V(15, 4.25, -16), 4), ironMat()); // dark top strip
  // ---- bank (south) ----
  bankFacade(b);
  // ---- cell interior set (inside the prison block footprint) ----
  cellInterior(b);
  // ---- cell doors along the corridor (foreground for corridor/cell shots) ----
  cellDoors(b);
  // ---- vault interior set (inside the bank footprint) ----
  const vaultDoor = vaultInterior(b);
  // ---- bank hall wall (background for the S4a reverse angle) ----
  hallWall(b);
  root.add(vaultDoor);
  // ---- tunnel cutaway diorama (east, off the street) ----
  tunnelDiorama(b);
  // ---- foreground dressing for the diorama shots (S2/S5): bushes + rocks
  // between the camera (z -12..-16) and the slab face (z -21.5). They are
  // low (<=1.2 m) so they never block the tunnel channel (y 1.5+).
  for (const [bx, bz] of [[45.5, -16], [48.5, -15], [52, -16.5], [55.5, -15], [57.5, -16]] as const) {
    addVeg(b, "bush", bx, 0.06, bz, 0.9 + (bx % 2) * 0.3, 300 + Math.round(bx));
  }
  boulder(b, 50, -15, 0.9); boulder(b, 54, -17, 0.7);
  // ---- street furniture: lamp posts (2), crates (3), rocks + bushes + trees ----
  lampPost(b, -14, 4.6); lampPost(b, 16, -4.6);
  for (const [cx, cz] of [[20, 5.2], [21.2, 5.2], [20.6, 5.2]] as const) {
    b.add(boxGeo(V(cx - 0.4, 0.12, cz - 0.4), V(cx + 0.4, 0.9, cz + 0.4)), woodMat(1));
  }
  for (let i = 0; i < 12; i++) {
    const x = -120 + r() * 250, z = (r() < 0.5 ? -1 : 1) * (16 + r() * 30);
    boulder(b, x, z, 0.4 + r() * 1.0);
  }
  for (let i = 0; i < 16; i++) {
    const x = -110 + r() * 220, z = (r() < 0.5 ? -1 : 1) * (12 + r() * 28);
    addVeg(b, "bush", x, 0.06, z, 0.7 + r() * 0.7, 100 + i);
  }
  for (let i = 0; i < 6; i++) {
    const x = -50 + i * 18 + r() * 4, z = (i % 2 ? -1 : 1) * (24 + r() * 8);
    addVeg(b, "round", x, 0, z, 3.5 + r() * 2, 200 + i);
  }
  skyline(b);
  b.build(root);

  // ---- the watchtower, the front gate, the tunnel marker ----
  const tower = watchtowerGroup();
  tower.position.set(-26, 0, -12);
  root.add(tower);
  const gate = gateGroup();
  gate.position.set(0, 0, -6);
  root.add(gate);
  const tunnel = new THREE.Group(); // anchor for the diorama (static)
  tunnel.position.set(0, 0, 0);
  root.add(tunnel);
  sight = [];
  return { tunnel, vaultDoor, gate, tower };
};
