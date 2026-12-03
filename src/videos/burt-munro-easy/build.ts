// Static scenery for Lindbergh (Roosevelt Field 1927, the Atlantic, Le Bourget):
// grass airfields, the dirt runway, three wooden hangars, telephone poles + wires
// at the runway end (the near-miss), the ocean with white crests, the French coast,
// the Paris skyline + lights, trees/bushes/rocks (HARUS BANYAK). Plus the Spirit of
// St. Louis (Ryan NYP, 8.4 m, 14 m span — ref-photos/spirit-blueprint-3view.jpg),
// the $25,000 prize board and the route map easel. Merged batches (one mesh per
// material). Reuses the template's Batch / house / prop / addVeg / paint helpers.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { D0 } from "./story";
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
/** desert sand: grain + speckle + faint wheel ruts, never a flat plane */
const sandTex = () => ctex("sandHD", 512, 512, (g, r) => {
  g.fillStyle = "#d8a86a"; g.fillRect(0, 0, 512, 512);
  const cols = ["#c89858", "#e8c088", "#b8884e", "#e0b878", "#a87a48"];
  for (let i = 0; i < 2600; i++) {
    g.fillStyle = cols[Math.floor(r() * cols.length)];
    g.fillRect(r() * 512, r() * 512, 1 + r() * 3, 1 + r() * 2);
  }
  g.strokeStyle = "rgba(120,80,40,0.18)"; g.lineWidth = 5;
  for (let i = 0; i < 7; i++) { // faint ruts / tracks
    const y = r() * 512;
    g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(170, y + (r() - 0.5) * 30, 340, y + (r() - 0.5) * 30, 512, y); g.stroke();
  }
});
/** canyon strata: horizontal layered bands, wavy edges, speckle — MUTED pale
 *  dusty browns/greys, low contrast: the Bonneville ranges are a hazy horizon
 *  band, never a saturated striped wall (Video 64 QA stills 3 Dec: the old
 *  red/orange bands filled the finish + golden frames like a billboard). */
const strataTex = (key: string) => ctex(key, 512, 512, (g, r) => {
  const bands = ["#9a7a62", "#8a6a55", "#a88a70", "#7a5a48", "#96806a", "#86705c", "#8f7a66"];
  let y = 0, i = 0;
  while (y < 512) {
    const h = 34 + r() * 52;
    g.fillStyle = bands[i % bands.length];
    g.beginPath(); g.moveTo(0, y);
    for (let x = 0; x <= 512; x += 32) g.lineTo(x, y + Math.sin(x * 0.02 + i) * 4 + (r() - 0.5) * 5);
    g.lineTo(512, y + h); g.lineTo(0, y + h); g.closePath(); g.fill();
    g.fillStyle = "rgba(0,0,0,0.08)"; g.fillRect(0, y + h - 4, 512, 4); // shadow line under each band
    for (let k = 0; k < 90; k++) { // speckle per band
      g.fillStyle = r() < 0.5 ? "rgba(255,220,180,0.06)" : "rgba(60,20,10,0.08)";
      g.fillRect(r() * 512, y + r() * h, 2 + r() * 4, 1 + r() * 2);
    }
    y += h; i++;
  }
});
/** shed planks: vertical weatherboard planks, warm brown, grain + seams + nails —
 *  the shed interior must never read as a flat painted wall (Video 64 QA stills). */
const shedPlankTex = () => ctex("shedPlank", 256, 256, (g, r) => {
  g.fillStyle = "#9a7a52"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 4; i++) {
    const x0 = i * 64;
    g.fillStyle = i % 2 ? "#a08254" : "#947449"; g.fillRect(x0, 0, 64, 256);
    g.fillStyle = "rgba(60,40,20,0.55)"; g.fillRect(x0, 0, 3, 256); // seam
    for (let k = 0; k < 14; k++) { // grain streaks
      g.fillStyle = r() < 0.5 ? "rgba(120,90,50,0.25)" : "rgba(190,160,110,0.20)";
      g.fillRect(x0 + 6 + r() * 50, r() * 256, 2, 20 + r() * 60);
    }
    g.fillStyle = "rgba(50,35,18,0.6)"; // nail dots
    g.fillRect(x0 + 30, 30, 4, 4); g.fillRect(x0 + 30, 220, 4, 4);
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



// ---------------- Burt Munro (Video 64) ----------------
// Dimensions from the real machines (referensi/*.jpg — FOTO ASLI, bukan kira-kira):
// - 1920 Indian Scout (stock): maroon + gold pinstripe, teardrop tank with gold
//   "Indian" script, exposed silver V-twin (finned cylinders), brown leather solo
//   saddle on springs, spoked wheels, big round headlamp, high handlebars.
// - Munro Special (streamliner, 1967): long low torpedo, MAROON + black stripe
//   the full length, number "35" in a cream circle, round logo "Munro Special /
//   Indian / 1920 Scout" with the chief profile, small clear windscreen ahead of
//   the open cockpit, THREE tail fins, exhaust pipe at the rear side, small
//   stabiliser wheel under the middle, front wheel mostly hidden under the nose.
// - Bonneville Salt Flats: endless white cracked salt, distant brown/grey
//   mountain ranges, pale blue sky, sharp shadows, course marker lines.
// - The shed (Invercargill): small wooden workshop, home-made lathe, tools, gas
//   pipes, tyres, workbench — where Burt built the bike for 40 years.
// Group origin = ground under the bike centre; nose faces +x (direction of travel).
export type ScoutSet = { group: THREE.Group; wheels: THREE.Mesh[] };
export type SpecialSet = { group: THREE.Group; wheels: THREE.Mesh[] };

/** Bonneville salt: white with grey cracks + speckle, never a flat plane */
const saltTex = () => ctex("saltHD", 512, 512, (g, r) => {
  g.fillStyle = "#f0eee8"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) { // speckle
    g.fillStyle = ["#e2ded2", "#d8d4c8", "#f8f6f0", "#cfc9b8"][Math.floor(r() * 4)];
    g.fillRect(r() * 512, r() * 512, 1 + r() * 3, 1 + r() * 2);
  }
  g.strokeStyle = "rgba(120,115,100,0.5)"; g.lineWidth = 1.4; // cracks: random polylines
  for (let i = 0; i < 26; i++) {
    let x = r() * 512, y = r() * 512;
    g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 5; k++) { x += (r() - 0.5) * 70; y += (r() - 0.5) * 70; g.lineTo(x, y); }
    g.stroke();
  }
  g.strokeStyle = "rgba(150,145,130,0.16)"; g.lineWidth = 6; // faint tyre lines
  for (let i = 0; i < 4; i++) { const y = r() * 512; g.beginPath(); g.moveTo(0, y); g.lineTo(512, y + (r() - 0.5) * 20); g.stroke(); }
});

/** number "35" in a cream circle (Munro Special side) */
const num35Tex = () => ctex("num35", 256, 256, (g) => {
  g.fillStyle = "#f2e6c8"; g.beginPath(); g.arc(128, 128, 118, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#2a2a30"; g.lineWidth = 6; g.beginPath(); g.arc(128, 128, 112, 0, Math.PI * 2); g.stroke();
  g.fillStyle = "#1e1e24"; g.textAlign = "center"; g.font = "900 150px Arial";
  g.fillText("35", 128, 182);
});
/** round "Munro Special / Indian / 1920 Scout" logo (chief profile simplified to a red disc + text) */
const munroLogoTex = () => ctex("munroLogo", 256, 256, (g) => {
  g.fillStyle = "#f2e6c8"; g.beginPath(); g.arc(128, 128, 118, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#8a2a22"; g.lineWidth = 8; g.beginPath(); g.arc(128, 128, 110, 0, Math.PI * 2); g.stroke();
  g.fillStyle = "#8a2a22"; g.textAlign = "center";
  g.font = "900 34px Arial"; g.fillText("MUNRO", 128, 84);
  g.font = "900 30px Arial"; g.fillText("Special", 128, 120);
  g.font = "italic 900 30px Georgia, serif"; g.fillText("Indian", 128, 158);
  g.font = "700 24px Arial"; g.fillText("1920 SCOUT", 128, 192);
  // chief profile: simple red headdress fan above the text
  g.fillStyle = "#c8323a";
  for (let i = 0; i < 5; i++) {
    const a = Math.PI * (0.15 + i * 0.175);
    g.beginPath(); g.moveTo(128, 108); g.lineTo(128 + Math.cos(a) * 34, 108 - Math.sin(a) * 34); g.lineTo(128 + Math.cos(a + 0.12) * 34, 108 - Math.sin(a + 0.12) * 34); g.closePath(); g.fill();
  }
});

/** 1920 Indian Scout, stock — maroon, gold "Indian" tank, silver V-twin, leather saddle.
 *  Length ~2.2 m, wheels r 0.35. Faces +x. */
export const scoutGroups = (): ScoutSet => {
  const g = new THREE.Group();
  const maroon = lam("scMaroon", () => ({ color: "#7a2430" }));
  const maroonDark = lam("scMaroonDark", () => ({ color: "#5e1a24" }));
  const gold = lam("scGold", () => ({ color: "#c9a24e" }));
  const silver = lam("scSilver", () => ({ color: "#b8bcc2" }));
  const steel = lam("scSteel", () => ({ color: "#4a4a52" }));
  const tireM = lam("scTire", () => ({ color: "#1e1e22" }));
  const leather = lam("scLeather", () => ({ color: "#7a4a28" }));
  // frame: low maroon spine + rear fender + front fender (flattened torus arcs)
  const spine = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.09, 0.09), maroon);
  spine.position.set(0, 0.62, 0);
  g.add(spine);
  const mkFender = (x: number) => {
    const f = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.06, 8, 16, Math.PI * 0.9), maroon);
    f.position.set(x, 0.35, 0); f.rotation.set(0, Math.PI / 2, 0.35);
    return f;
  };
  g.add(mkFender(0.78)); g.add(mkFender(-0.78));
  // teardrop fuel tank: scaled sphere, maroon + gold "Indian" script plate
  const tank = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 12), maroon);
  tank.scale.set(1.5, 0.85, 0.55); tank.position.set(0.18, 0.78, 0);
  g.add(tank);
  const scriptTex = ctex("indianScript", 256, 96, (gr) => {
    gr.clearRect(0, 0, 256, 96);
    gr.fillStyle = "#d8b25e"; gr.textAlign = "center"; gr.font = "italic 900 56px Georgia, serif";
    gr.fillText("Indian", 128, 64);
  });
  for (const s of [-1, 1] as const) {
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.16),
      new THREE.MeshBasicMaterial({ map: scriptTex, transparent: true, side: THREE.DoubleSide }));
    plate.position.set(0.18, 0.8, s * 0.15); plate.rotation.y = s > 0 ? 0 : Math.PI;
    g.add(plate);
  }
  // V-twin engine: two finned cylinders angled forward, silver crankcase
  const crank = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.24, 12), silver);
  crank.rotation.x = Math.PI / 2; crank.position.set(0.05, 0.42, 0);
  g.add(crank);
  for (const s of [-1, 1] as const) {
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.34, 10), silver);
    cyl.position.set(0.05, 0.62, s * 0.1); cyl.rotation.x = s * 0.5;
    g.add(cyl);
    for (let k = 0; k < 4; k++) { // cooling fins
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.015, 0.24), steel);
      fin.position.set(0.05, 0.52 + k * 0.07, s * 0.1); fin.rotation.x = s * 0.5;
      g.add(fin);
    }
  }
  // exhaust pipe along the right side
  const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 1.3, 8), steel);
  exhaust.rotation.z = Math.PI / 2; exhaust.position.set(-0.15, 0.32, 0.16);
  g.add(exhaust);
  // saddle: brown leather on springs
  const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.07, 0.26), leather);
  saddle.position.set(-0.42, 0.82, 0);
  g.add(saddle);
  for (const s of [-1, 1] as const) {
    const spring = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.12, 6), steel);
    spring.position.set(-0.42, 0.73, s * 0.08);
    g.add(spring);
  }
  // handlebars: high bars + grips + round headlamp
  for (const s of [-1, 1] as const) {
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.5, 6), steel);
    bar.position.set(0.82, 0.95, s * 0.18); bar.rotation.x = s * 0.5; bar.rotation.z = -0.4;
    g.add(bar);
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.14, 6), maroonDark);
    grip.position.set(0.86, 1.08, s * 0.26); grip.rotation.x = s * 0.5; grip.rotation.z = -0.4;
    g.add(grip);
  }
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), gold);
  lamp.position.set(0.92, 0.92, 0);
  g.add(lamp);
  const lampGlass = new THREE.Mesh(new THREE.CircleGeometry(0.09, 12),
    new THREE.MeshBasicMaterial({ color: "#fff8dc", side: THREE.DoubleSide }));
  lampGlass.position.set(1.03, 0.92, 0); lampGlass.rotation.y = Math.PI / 2;
  g.add(lampGlass);
  // wheels: spoked, r 0.35 — spin around z (world.ts)
  const wheels: THREE.Mesh[] = [];
  for (const wx of [0.78, -0.78] as const) {
    const tireGeo = new THREE.TorusGeometry(0.35, 0.055, 10, 20);
    const wheel = new THREE.Mesh(tireGeo, tireM);
    wheel.position.set(wx, 0.35, 0);
    wheel.castShadow = true;
    g.add(wheel);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.06, 10), steel);
    hub.rotation.x = Math.PI / 2; hub.position.copy(wheel.position);
    g.add(hub);
    for (let i = 0; i < 6; i++) { // spokes, parented so they spin with the wheel
      const sp = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.66, 0.015), silver);
      sp.rotation.z = (i * Math.PI) / 6;
      wheel.add(sp);
    }
    wheels.push(wheel);
  }
  // girder fork: two leaf-spring blades to the front axle
  for (const s of [-1, 1] as const) {
    const fork = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.62, 0.04), steel);
    fork.position.set(0.82, 0.62, s * 0.06); fork.rotation.z = 0.25;
    g.add(fork);
  }
  g.traverse((o) => { o.layers.set(NOINK); });
  return { group: g, wheels };
};

/** Munro Special — the 1967 streamliner. Torpedo shell ~3.8 m long, 1.0 m tall,
 *  maroon + black stripe, "35" + logo discs, 3 tail fins, windscreen, exhaust,
 *  stabiliser wheel. Faces +x. */
export const specialGroups = (): SpecialSet => {
  const g = new THREE.Group();
  const maroon = lam("msMaroon", () => ({ color: "#7a2430" }));
  const maroonDark = lam("msMaroonDark", () => ({ color: "#5e1a24" }));
  const black = lam("msBlack", () => ({ color: "#1e1e24" }));
  const steel = lam("msSteel", () => ({ color: "#8a8a96" }));
  const tireM = lam("msTire", () => ({ color: "#1e1e22" }));
  const glassM = new THREE.MeshLambertMaterial({ color: "#cfe0ee", transparent: true, opacity: 0.45 });
  // main torpedo body: sphere scaled (3.8 m long, 1.0 m tall, 0.9 m wide)
  const body = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), maroon);
  body.scale.set(1.9, 0.5, 0.45); body.position.set(0, 0.62, 0);
  body.castShadow = true;
  g.add(body);
  // nose cone (pointed front) + tail taper
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.7, 16), maroon);
  nose.rotation.z = -Math.PI / 2; nose.position.set(2.2, 0.62, 0); nose.scale.set(1, 1, 0.9);
  g.add(nose);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.9, 16), maroonDark);
  tail.rotation.z = Math.PI / 2; tail.position.set(-2.25, 0.62, 0); tail.scale.set(1, 1, 0.85);
  g.add(tail);
  // black stripe along each side, full length
  for (const s of [-1, 1] as const) {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.09, 0.02), black);
    stripe.position.set(0, 0.66, s * 0.46);
    g.add(stripe);
  }
  // "35" number discs + Munro logo discs on both sides
  for (const s of [-1, 1] as const) {
    const num = new THREE.Mesh(new THREE.CircleGeometry(0.3, 20),
      new THREE.MeshLambertMaterial({ map: num35Tex() }));
    num.position.set(0.55, 0.66, s * 0.47); num.rotation.y = s > 0 ? 0 : Math.PI;
    g.add(num);
    const logo = new THREE.Mesh(new THREE.CircleGeometry(0.3, 20),
      new THREE.MeshLambertMaterial({ map: munroLogoTex() }));
    logo.position.set(-0.55, 0.66, s * 0.47); logo.rotation.y = s > 0 ? 0 : Math.PI;
    g.add(logo);
  }
  // cockpit: dark opening on top + clear windscreen ahead of it
  const cockpit = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.1, 0.5), black);
  cockpit.position.set(-0.25, 1.08, 0);
  g.add(cockpit);
  const screen = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.34, 0.5), glassM);
  screen.position.set(0.32, 1.12, 0); screen.rotation.z = -0.45;
  g.add(screen);
  // three tail fins (vertical, like the real bike)
  for (let i = -1; i <= 1; i++) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.5, 0.03), maroonDark);
    fin.position.set(-2.5, 0.85, i * 0.12); fin.rotation.z = 0.35;
    g.add(fin);
  }
  // exhaust pipe protruding at the rear right side
  const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.7, 8), steel);
  exhaust.rotation.z = Math.PI / 2; exhaust.position.set(-2.3, 0.45, 0.42);
  g.add(exhaust);
  // wheels: front mostly hidden under the nose (r 0.26), rear partly covered (r 0.32)
  const wheels: THREE.Mesh[] = [];
  const mkWheel = (x: number, r: number) => {
    const tireGeo = new THREE.CylinderGeometry(r, r, 0.12, 18);
    tireGeo.rotateX(Math.PI / 2);
    const wheel = new THREE.Mesh(tireGeo, tireM);
    wheel.position.set(x, r, 0); wheel.castShadow = true;
    g.add(wheel);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.4, r * 0.4, 0.14, 10), steel);
    hub.rotation.x = Math.PI / 2; hub.position.copy(wheel.position);
    g.add(hub);
    wheels.push(wheel);
    return wheel;
  };
  mkWheel(1.85, 0.26);
  mkWheel(-1.75, 0.32);
  // stabiliser wheel under the middle (visible at the side, like the real bike)
  const stab = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.08, 12), tireM);
  stab.rotation.x = Math.PI / 2; stab.position.set(0.1, 0.12, 0.44);
  g.add(stab);
  g.traverse((o) => { o.layers.set(NOINK); });
  return { group: g, wheels };
};

/** the record board at the finish line: "184.087 MPH — WORLD RECORD" (readable in S7) */
export const recordBoardGroup = (): THREE.Group => {
  const g = new THREE.Group();
  const tex = ctex("record184", 512, 384, (gr) => {
    gr.fillStyle = "#f2e6c8"; gr.fillRect(0, 0, 512, 384);
    gr.strokeStyle = "#5a3b2a"; gr.lineWidth = 10; gr.strokeRect(14, 14, 484, 356);
    gr.fillStyle = "#2a2a30"; gr.textAlign = "center";
    gr.font = "900 96px Arial"; gr.fillText("184.087", 256, 150);
    gr.font = "900 52px Arial"; gr.fillText("MILES AN HOUR", 256, 225);
    gr.font = "700 40px Arial"; gr.fillText("WORLD RECORD", 256, 285);
    gr.font = "700 30px Arial"; gr.fillText("BONNEVILLE 1967", 256, 335);
  });
  const panel = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.5, 0.12),
    new THREE.MeshLambertMaterial({ map: tex }));
  panel.position.set(0, 1.95, 0);
  panel.castShadow = true;
  g.add(panel);
  const postM = lam("rbPost", () => ({ color: "#5a3b2a" }));
  for (const s of [-1, 1] as const) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.95, 0.14), postM);
    post.position.set(s * 1.4, 0.97, 0);
    g.add(post);
  }
  return g;
};

/** Burt's workbench + home-made lathe + piston / gas-pipe props (shed yard, S2-S3) */
export const workbenchGroup = (): THREE.Group => {
  const g = new THREE.Group();
  const woodM = lam("wbWood", () => ({ color: "#8a6a44" }));
  const woodDark = lam("wbWoodDark", () => ({ color: "#5a4632" }));
  const steelM = lam("wbSteel", () => ({ color: "#6a6a72" }));
  const darkM = lam("wbDark", () => ({ color: "#3a3a40" }));
  // bench top + legs
  const top = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.1, 0.9), woodM);
  top.position.set(0, 0.9, 0); top.castShadow = true;
  g.add(top);
  for (const [sx, sz] of [[-1.1, -0.35], [1.1, -0.35], [-1.1, 0.35], [1.1, 0.35]] as const) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.9, 0.09), woodDark);
    leg.position.set(sx, 0.45, sz);
    g.add(leg);
  }
  // home-made lathe: bed + headstock + chuck + tailstock
  const bed = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.12, 0.3), steelM);
  bed.position.set(-0.2, 1.02, 0);
  g.add(bed);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.34, 0.34), darkM);
  head.position.set(-0.85, 1.2, 0);
  g.add(head);
  const chuck = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.1, 12), steelM);
  chuck.rotation.z = Math.PI / 2; chuck.position.set(-0.65, 1.2, 0);
  g.add(chuck);
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.26, 0.26), darkM);
  tail.position.set(0.45, 1.16, 0);
  g.add(tail);
  // pistons on the bench (cast from gas pipes): 3 small cylinders + rings
  for (let i = 0; i < 3; i++) {
    const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.16, 10), steelM);
    piston.position.set(0.75 + i * 0.22, 1.03, -0.2 + (i % 2) * 0.3);
    g.add(piston);
  }
  // gas pipes leaning on the bench side + a tyre stack beside it
  for (let i = 0; i < 4; i++) {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.4, 8), steelM);
    pipe.position.set(1.45, 0.7, -0.3 + i * 0.16); pipe.rotation.z = 0.3;
    g.add(pipe);
  }
  for (let i = 0; i < 3; i++) {
    const tyre = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.09, 8, 16), darkM);
    tyre.rotation.x = Math.PI / 2; tyre.position.set(1.7, 0.1 + i * 0.18, 0.5);
    g.add(tyre);
  }
  g.traverse((o) => { o.layers.set(NOINK); });
  return g;
};

/** build the whole static Burt Munro world. Returns the per-frame animated pieces:
 *  the Scout (parked in the shed yard, S2-S3), the Munro Special (positioned +
 *  rolled per frame from bikeAt), the record board (S7) and the workbench (S2-S3). */
export const buildBurtMunro = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []): {
  scout: ScoutSet; special: SpecialSet; recordBoard: THREE.Group; workbench: THREE.Group;
} => {
  const b = new Batch(), r = rng(64);
  sight = rays;
  void kit;
  const grassM = lam("bmGrass", () => ({ map: grass() }));
  const dirtM = lam("bmDirt", () => ({ color: "#a8875e" }));
  const saltM = lam("bmSalt", () => ({ map: saltTex() }));
  const saltLine = lam("bmSaltLine", () => ({ color: "#3a3a40" }));
  const coneM = lam("bmCone", () => ({ color: "#e8641e" }));
  const woodM = lam("bmWood", () => ({ color: "#8a6a44" }));
  const woodDark = lam("bmWoodDark", () => ({ color: "#5a4632" }));
  const shedWall = lam("bmShedWall", () => ({ map: shedPlankTex() })); // plank texture (tile 2 m)
  const shedWallFlat = lam("bmShedWallFlat", () => ({ color: "#9a7a52" })); // gables (tri UVs would fan the planks)
  const shedRoof = lam("bmShedRoof", () => ({ color: "#6a6a72" }));
  const steelM = lam("bmSteel", () => ({ color: "#4a4a52" }));
  const tentM = lam("bmTent", () => ({ color: "#d8cfae" }));
  const tentRed = lam("bmTentRed", () => ({ color: "#b8553a" }));

  // ---- Invercargill: grass + dirt yard + dirt road ----
  b.add(boxGeo(V(-75, -0.5, -60), V(30, 0, 60), 12), grassM);
  b.add(boxGeo(V(-42, 0, -24), V(8, 0.06, 14), 8), dirtM); // the shed yard (0.06 above grass: no z-fight)
  b.add(boxGeo(V(-75, 0.02, 18), V(30, 0.08, 24), 8), dirtM); // dirt road along the south edge
  // ---- the shed: wooden gable workshop, open front (south, +z) so the workbench
  //      + lathe inside stay visible; corrugated roof, plank walls ----
  {
    const sx = -28, sz = -12, w = 8, d = 5.5, h = 3.0, rh = 1.6;
    // back + side walls (front open) — plank texture, tiled every 2 m
    b.add(boxGeo(V(sx - w / 2, 0, sz - d / 2), V(sx + w / 2, h, sz - d / 2 + 0.15), 2), shedWall);
    b.add(boxGeo(V(sx - w / 2, 0, sz - d / 2), V(sx - w / 2 + 0.15, h, sz + d / 2), 2), shedWall);
    b.add(boxGeo(V(sx + w / 2 - 0.15, 0, sz - d / 2), V(sx + w / 2, h, sz + d / 2), 2), shedWall);
    // gable triangles (back + front) — flat, the tri UVs would fan the planks
    b.add(tri(V(sx - w / 2, h, sz - d / 2), V(sx + w / 2, h, sz - d / 2), V(sx, h + rh, sz - d / 2)), shedWallFlat);
    b.add(tri(V(sx + w / 2, h, sz + d / 2), V(sx - w / 2, h, sz + d / 2), V(sx, h + rh, sz + d / 2)), shedWallFlat);
    // roof: two slanted slabs + ridge cap
    b.add(quad(V(sx - w / 2 - 0.3, h - 0.1, sz + d / 2 + 0.3), V(sx + w / 2 + 0.3, h - 0.1, sz + d / 2 + 0.3), V(sx + w / 2 + 0.3, h + rh, sz), V(sx - w / 2 - 0.3, h + rh, sz)), shedRoof);
    b.add(quad(V(sx + w / 2 + 0.3, h - 0.1, sz - d / 2 - 0.3), V(sx - w / 2 - 0.3, h - 0.1, sz - d / 2 - 0.3), V(sx - w / 2 - 0.3, h + rh, sz), V(sx + w / 2 + 0.3, h + rh, sz)), shedRoof);
    // front posts + a plank door leaning on the side wall
    for (const px of [sx - w / 2 + 0.1, sx + w / 2 - 0.1] as const) {
      b.add(boxGeo(V(px - 0.08, 0, sz + d / 2 - 0.1), V(px + 0.08, h, sz + d / 2 + 0.1)), woodDark);
    }
    b.add(boxGeo(V(sx + w / 2 - 1.2, 0.1, sz + d / 2 + 0.25), V(sx + w / 2 - 0.2, 2.2, sz + d / 2 + 0.35)), woodM);
    // shelves + hanging tools inside (seen through the open front)
    b.add(boxGeo(V(sx - w / 2 + 0.3, 1.6, sz - d / 2 + 0.2), V(sx - w / 2 + 2.6, 1.68, sz - d / 2 + 0.6)), woodM);
    for (let i = 0; i < 5; i++) {
      b.add(boxGeo(V(sx - w / 2 + 0.4 + i * 0.45, 1.7, sz - d / 2 + 0.3), V(sx - w / 2 + 0.7 + i * 0.45, 2.1, sz - d / 2 + 0.55)), steelM);
    }
    // HARUS BANYAK — the shed must read as a 40-year workshop, never an empty
    // room (Video 64 QA stills 3 Dec: one bench + one flat wall). Second shelf
    // with jars/cans, hanging tools, tyre stack + leaning gas pipes in the corner.
    b.add(boxGeo(V(sx + 1.2, 1.6, sz - d / 2 + 0.2), V(sx + w / 2 - 0.3, 1.68, sz - d / 2 + 0.6)), woodM);
    for (let i = 0; i < 4; i++) {
      b.add(boxGeo(V(sx + 1.4 + i * 0.55, 1.7, sz - d / 2 + 0.3), V(sx + 1.65 + i * 0.55, 2.0 + (i % 2) * 0.15, sz - d / 2 + 0.55)), i % 2 ? steelM : woodDark);
    }
    for (let i = 0; i < 5; i++) { // hanging wrenches/saws on the back wall
      b.add(boxGeo(V(sx - 3.4 + i * 0.7, 1.1 + (i % 2) * 0.3, sz - d / 2 + 0.18), V(sx - 3.2 + i * 0.7, 1.9 + (i % 2) * 0.3, sz - d / 2 + 0.28)), steelM);
    }
    const tyreM = lam("bmTyre", () => ({ color: "#2a2a2e" }));
    for (let i = 0; i < 3; i++) { // tyre stack in the west corner
      b.add(new THREE.CylinderGeometry(0.32, 0.32, 0.18, 12), tyreM,
        new THREE.Matrix4().makeTranslation(sx - w / 2 + 0.7, 0.1 + i * 0.18, sz + d / 2 - 0.8));
    }
    for (let i = 0; i < 4; i++) { // gas pipes leaning in the east corner
      b.add(new THREE.CylinderGeometry(0.05, 0.05, 1.4, 8), steelM,
        new THREE.Matrix4().compose(V(sx + w / 2 - 0.6, 0.7, sz + d / 2 - 0.9 + i * 0.16),
          new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, 0.3)), V(1, 1, 1)));
    }
    b.add(boxGeo(V(sx - 1.2, 0, sz + d / 2 - 1.1), V(sx - 0.4, 0.45, sz + d / 2 - 0.3)), woodM); // crate/stool by the bench
  }
  // ---- Invercargill houses (weatherboard, 1960s) behind the shed + along the road ----
  house(b, -52, -42, 0.15, 8, 7, 7, 0);
  house(b, -38, -46, -0.1, 7, 6, 6.5, 1);
  house(b, -14, -44, 0.25, 9, 7, 8, 2);
  house(b, 2, -40, -0.2, 8, 6, 7, 3);
  house(b, -58, 34, 0.1, 8, 7, 7, 4);
  house(b, 12, 36, -0.15, 7, 6, 6.5, 5);
  // ---- fence along the yard + road ----
  for (let x = -42; x <= 8; x += 2.4) {
    b.add(boxGeo(V(x - 0.06, 0.06, 15.9), V(x + 0.06, 1.1, 16.1)), woodDark);
  }
  b.add(boxGeo(V(-42, 0.75, 15.95), V(8, 0.85, 16.05)), woodM);
  b.add(boxGeo(V(-42, 0.35, 15.95), V(8, 0.45, 16.05)), woodM);
  // ---- Bonneville Salt Flats: the big white plain (x 35..620) ----
  b.add(boxGeo(V(35, -0.4, -300), V(620, 0.05, 300), 12), saltM);
  // course: two thin marker lines + orange cones along the run (z = +/-3.5) —
  // narrow (0.14 m) so they read as track markings, never as black cables
  for (const s of [-3.5, 3.5] as const) {
    b.add(boxGeo(V(40, 0.06, s - 0.07), V(450, 0.09, s + 0.07)), saltLine);
  }
  for (let x = 50; x <= 440; x += 50) {
    for (const s of [-3.5, 3.5] as const) {
      b.add(new THREE.ConeGeometry(0.22, 0.55, 8), coneM, new THREE.Matrix4().makeTranslation(x, 0.33, s));
    }
  }
  // start + finish banners (poles + checkered boards)
  const bannerTex = (label: string) => ctex("banner" + label, 512, 128, (gr) => {
    gr.fillStyle = "#f2f2ee"; gr.fillRect(0, 0, 512, 128);
    for (let i = 0; i < 16; i++) for (let j = 0; j < 4; j++) {
      if ((i + j) % 2 === 0) { gr.fillStyle = "#1e1e24"; gr.fillRect(i * 32, j * 32, 32, 32); }
    }
    gr.fillStyle = "#c8323a"; gr.textAlign = "center"; gr.font = "900 64px Arial";
    gr.fillText(label, 256, 88);
  });
  for (const [bx, label] of [[55, "START"], [430, "FINISH"]] as const) {
    for (const s of [-5, 5] as const) {
      b.add(new THREE.CylinderGeometry(0.07, 0.09, 3.4, 8), woodDark, new THREE.Matrix4().makeTranslation(bx, 1.7, s));
    }
    const board = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.0, 10),
      new THREE.MeshLambertMaterial({ map: bannerTex(label), side: THREE.DoubleSide }));
    board.position.set(bx, 2.9, 0);
    root.add(board);
  }
  // ---- distant mountains: LOW (6-10 m) pale BOXES only, FAR (x 640-720) + hazed —
  //  a thin horizon band, never a wall. NO ridge triangles: the old 200-340 m
  //  wide vertical triangles faced the finish cameras as giant striped walls
  //  (QA stills round 2: the golden frame's whole background was one orange
  //  striped wall; a triangle edge also drew the faint grey rectangle in the
  //  wobble sky). The boxes' 18 m faces read as low hazy mesas. ----
  const ridgeM = lam("bmRidge", () => ({ map: strataTex("bmStrata") }));
  const ridgeM2 = lam("bmRidge2", () => ({ map: strataTex("bmStrata2") }));
  const ridge = (x: number, z: number, w: number, h: number, m: THREE.Material) => {
    b.add(boxGeo(V(x - w / 2, -0.5, z - 9), V(x + w / 2, h, z + 9), 8), m);
  };
  ridge(660, -260, 300, 8, ridgeM);
  ridge(680, 220, 340, 10, ridgeM2);
  ridge(650, -60, 200, 7, ridgeM);
  ridge(660, 280, 260, 8, ridgeM);
  ridge(700, 40, 220, 6, ridgeM2);
  // ---- Bonneville pits: 3 tents + a 1960s pickup + fuel drums ----
  const tent = (x: number, z: number, m: THREE.Material, w = 5, h = 2.6) => {
    b.add(boxGeo(V(x - w / 2, 0.05, z - 2), V(x + w / 2, h * 0.55, z + 2)), m);
    b.add(tri(V(x - w / 2, h * 0.55, z - 2), V(x + w / 2, h * 0.55, z - 2), V(x, h, z - 2)), m);
    b.add(tri(V(x + w / 2, h * 0.55, z + 2), V(x - w / 2, h * 0.55, z + 2), V(x, h, z + 2)), m);
    b.add(quad(V(x - w / 2, h * 0.55, z - 2), V(x + w / 2, h * 0.55, z - 2), V(x, h, z + 2), V(x - w / 2, h * 0.55, z + 2)), m);
    b.add(quad(V(x + w / 2, h * 0.55, z + 2), V(x - w / 2, h * 0.55, z + 2), V(x, h, z - 2), V(x + w / 2, h * 0.55, z - 2)), m);
  };
  tent(72, -14, tentM); tent(82, 16, tentRed); tent(92, -16, tentM, 4.4, 2.3);
  // pickup truck (1960s): cab + bed + 4 wheels, parked by the tents
  {
    const tx = 78, tz = 12, truckM = lam("bmTruck", () => ({ color: "#4a6a8a" }));
    b.add(boxGeo(V(tx - 2.2, 0.5, tz - 0.9), V(tx + 2.2, 1.0, tz + 0.9)), truckM); // bed + body
    b.add(boxGeo(V(tx + 0.2, 1.0, tz - 0.85), V(tx + 1.6, 1.9, tz + 0.85)), truckM); // cab
    b.add(boxGeo(V(tx + 1.6, 1.1, tz - 0.8), V(tx + 1.7, 1.7, tz + 0.8)), lam("bmTruckGlass", () => ({ color: "#b8d0e0" }))); // windshield
    for (const [wx, wz] of [[tx - 1.5, tz - 0.95], [tx - 1.5, tz + 0.95], [tx + 1.5, tz - 0.95], [tx + 1.5, tz + 0.95]] as const) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.2, 12), lam("bmTruckTire", () => ({ color: "#1e1e22" })));
      wheel.rotation.x = Math.PI / 2; wheel.position.set(wx, 0.38, wz);
      root.add(wheel);
    }
  }
  for (let i = 0; i < 5; i++) { // fuel drums by the tents
    b.add(new THREE.CylinderGeometry(0.4, 0.4, 1.0, 10), lam("bmDrum", () => ({ color: "#7a3a2a" })),
      new THREE.Matrix4().makeTranslation(68 + (i % 3) * 1.1, 0.55, -10 + Math.floor(i / 3) * 1.1));
  }
  // officials table at the finish (timing crew) — beside the record board so the
  // officials + table + board + crowd all fit one 9:16 finish frame (QA stills)
  b.add(boxGeo(V(434, 0.05, -9), V(438, 0.8, -7)), woodM);
  b.add(boxGeo(V(434.2, 0.8, -8.8), V(437.8, 0.9, -7.2)), woodDark);
  // ---- trees + bushes + rocks (HARUS BANYAK — Invercargill green, salt edge dry) ----
  for (let i = 0; i < 16; i++) { // round trees around the shed + houses
    const x = -68 + r() * 90, z = (r() < 0.5 ? -1 : 1) * (30 + r() * 24);
    addVeg(b, "fat", x, 0, z, 3.5 + r() * 2.5, i + 1);
  }
  for (let i = 0; i < 8; i++) { // tall pines along the road
    addVeg(b, "tall", -70 + i * 12 + r() * 4, 0, 28 + r() * 4, 5 + r() * 2, 40 + i);
  }
  for (let i = 0; i < 24; i++) { // bushes in the yard + along the road
    const x = -70 + r() * 95, z = (r() < 0.5 ? -1 : 1) * (8 + r() * 10);
    addVeg(b, "bush", x, 0.06, z, 0.7 + r() * 0.7, 70 + i);
  }
  for (let i = 0; i < 10; i++) { // dry bushes at the salt edge
    addVeg(b, "bush", 38 + r() * 30, 0.05, (r() < 0.5 ? -1 : 1) * (60 + r() * 80), 0.6 + r() * 0.6, 110 + i);
  }
  const rockM = lam("bmRock", () => ({ color: "#8a7a68" }));
  for (let i = 0; i < 18; i++) {
    const x = -70 + r() * 95, z = (r() < 0.5 ? -1 : 1) * (20 + r() * 36), s = 0.4 + r() * 1.1;
    b.add(new THREE.SphereGeometry(1, 9, 7), rockM,
      new THREE.Matrix4().compose(V(x, s * 0.25, z), new THREE.Quaternion(), V(s, s * 0.6, s)));
  }
  // Bonneville salt is EMPTY — no rocks on the course: the old salt-edge rocks
  // read as floating dark blobs on the horizon in the tracking shots (QA stills).
  b.build(root);
  // ---- the two bikes + the record board + the workbench (posed per frame in world.ts) ----
  const scout = scoutGroups();
  scout.group.position.set(-18, 0, 6); // parked in the yard by the shed
  scout.group.rotation.y = 0.3;
  scout.group.frustumCulled = false;
  root.add(scout.group);
  const special = specialGroups();
  special.group.frustumCulled = false;
  root.add(special.group);
  const recordBoard = recordBoardGroup();
  recordBoard.position.set(438, 0, -7);
  recordBoard.rotation.y = -0.5;
  recordBoard.visible = false;
  root.add(recordBoard);
  const workbench = workbenchGroup();
  workbench.position.set(-28, 0, -9.5); // inside the open-front shed
  workbench.rotation.y = 0.15;
  workbench.visible = false;
  root.add(workbench);
  sight = [];
  return { scout, special, recordBoard, workbench };
};
