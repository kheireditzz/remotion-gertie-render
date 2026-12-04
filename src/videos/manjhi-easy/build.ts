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
/** canyon strata: horizontal layered bands, wavy edges, speckle — red/orange/brown */
const strataTex = (key: string) => ctex(key, 512, 512, (g, r) => {
  const bands = ["#a83c22", "#c65a2a", "#d87a3a", "#8a3a26", "#e09858", "#7a3020", "#c05a30"];
  let y = 0, i = 0;
  while (y < 512) {
    const h = 34 + r() * 52;
    g.fillStyle = bands[i % bands.length];
    g.beginPath(); g.moveTo(0, y);
    for (let x = 0; x <= 512; x += 32) g.lineTo(x, y + Math.sin(x * 0.02 + i) * 4 + (r() - 0.5) * 5);
    g.lineTo(512, y + h); g.lineTo(0, y + h); g.closePath(); g.fill();
    g.fillStyle = "rgba(0,0,0,0.14)"; g.fillRect(0, y + h - 4, 512, 4); // shadow line under each band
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



// ---------------- Dashrath Manjhi (Video 62) ----------------
// Gehlaur village (Bihar, India, 1960) + the rocky ridge Manjhi carved through
// (1960-1982) + the road to Wazirganj. Reference photos: referensi/manjhi-path-*.jpg
// (road cut through reddish-brown layered rock walls), referensi/village-mountain.jpg
// (mud huts + thatch, green fields, palms, mountain behind), referensi/mud-hut-thatch.jpg.
// WORLD LAYOUT (metres, y=0 ground, road along +x):
// - Village Gehlaur: x -115..-30, z -35..+35 (mud huts, fields, palms, haystacks).
// - Mountain ridge: x -25..+35, z -70..+70, crest ~30 m; the ROAD CUT at z -5..+5.
//   Before the breakthrough the cut ends at a plug wall at x=+8 (PLUG_X); after it
//   the cut runs through to x=+35. The plug is its own group so world.ts can hide
//   it from the breakthrough frame on (hard cut hides the state change — same
//   pattern as Lindbergh's plane repositioning across cuts).
// - Far side (Wazirganj direction): x +35..+140, fields, road, huts, town houses.
// - Distant hills: z +/-90..140, low, for depth + haze.
// STANDAR VISUAL — REL KERETA + ES PUTER: tekstur per benda (strata berlapis di
// tebing, jerami di atap, lumpur di dinding, alur di jalan tanah), satu matahari
// terik + bayangan lembut, kedalaman berlapis (foreground semak -> midground gubuk/
// gunung -> background bukit jauh + haze), karakter BESAR di frame.
export const VILLAGE_X = -70;
export const RIDGE_X0 = -25;
export const RIDGE_X1 = 35;
export const PLUG_X = 8;      // the last wall of rock (pre-breakthrough)
export const CUT_HALF = 5;     // road cut half-width (z -5..+5)
export const FAR_X = 140;
export const RIDGE_H = 30;

/** thatch: golden straw, dense horizontal strokes (roof of a Bihar mud hut) */
const thatchTex = () => ctex("thatchHD", 512, 512, (g, r) => {
  g.fillStyle = "#d8b25e"; g.fillRect(0, 0, 512, 512);
  const cols = ["#c8a24e", "#e8c878", "#b8923e", "#e0b868", "#a8822e"];
  for (let i = 0; i < 900; i++) {
    g.strokeStyle = cols[Math.floor(r() * cols.length)];
    g.lineWidth = 1 + r() * 2;
    const x = r() * 512, y = r() * 512, len = 14 + r() * 30;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 8, y + len); g.stroke();
  }
  g.fillStyle = "rgba(90,60,20,0.16)";
  for (let y = 0; y < 512; y += 46) g.fillRect(0, y, 512, 3); // straw courses
});
/** mud plaster: warm tan, speckle + hairline cracks */
const mudTex = (key: string) => ctex(key, 256, 256, (g, r) => {
  g.fillStyle = "#c9a06a"; g.fillRect(0, 0, 256, 256);
  const cols = ["#b8905a", "#d8b078", "#a87e4e", "#e0c088"];
  for (let i = 0; i < 700; i++) {
    g.fillStyle = cols[Math.floor(r() * cols.length)];
    g.fillRect(r() * 256, r() * 256, 1 + r() * 4, 1 + r() * 3);
  }
  g.strokeStyle = "rgba(90,60,30,0.25)"; g.lineWidth = 1;
  for (let i = 0; i < 6; i++) {
    let x = r() * 256, y = r() * 256;
    g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 5; k++) { x += (r() - 0.5) * 26; y += r() * 22; g.lineTo(x, y); }
    g.stroke();
  }
});
/** crop field: green with planted rows */
const fieldTex = (key: string) => ctex(key, 512, 512, (g, r) => {
  g.fillStyle = "#5da83f"; g.fillRect(0, 0, 512, 512);
  const cols = ["#4c9a37", "#6cb545", "#55a243", "#7cc24e"];
  for (let i = 0; i < 1400; i++) {
    g.fillStyle = cols[Math.floor(r() * cols.length)];
    g.fillRect(r() * 512, r() * 512, 2 + r() * 5, 1 + r() * 3);
  }
  g.strokeStyle = "rgba(40,90,30,0.35)"; g.lineWidth = 3;
  for (let y = 0; y < 512; y += 22) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y + (r() - 0.5) * 8); g.stroke(); }
});
/** red-brown mountain rock: strata bands (reuse of the railroad strata look —
 *  the reference Manjhi path is reddish-brown layered rock, not grey) */
const rockMat = () => lam("manjhiRock", () => ({ map: strataTex("manjhiStrata") }));
const rockDarkMat = () => lam("manjhiRockDark", () => ({ color: "#7a3a26" }));
const mudMat = (si: number) => lam("mud" + si, () => ({ map: mudTex("mud" + si) }));
const thatchMat = () => lam("thatch", () => ({ map: thatchTex() }));
const fieldMat = (si: number) => lam("field" + si, () => ({ map: fieldTex("field" + si) }));
const dirtMat = () => lam("manjhiDirt", () => ({ map: sandTex() }));
const grassMat = () => lam("manjhiGrass", () => ({ map: grass() }));

/** Bihar mud hut: mud-plaster walls, STEEP thatch roof with deep overhang,
 *  small door + tiny window, stone plinth. Ref: referensi/mud-hut-thatch.jpg.
 *  (The template house() is a gabled European house — wrong here.) */
export const hut = (b: Batch, x: number, z: number, yaw: number, w: number, d: number, h: number, si: number, y = D0) => {
  const across = Math.abs(Math.sin(yaw)) > 0.5, hx = (across ? d : w) / 2 + 0.8, hz = (across ? w : d) / 2 + 0.8;
  if (inTheWay(x - hx, x + hx, y, y + h + 2.2, z - hz, z + hz)) return;
  const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, y, z);
  const wall = mudMat(si % 3);
  const hw = w / 2, hd = d / 2, rh = d * 0.55, o = 0.55; // steep thatch
  // walls (front +z has the door: a dark inset quad + step)
  b.add(quad(V(-hw, 0, hd), V(hw, 0, hd), V(hw, h, hd), V(-hw, h, hd)), wall, m);
  b.add(quad(V(hw, 0, -hd), V(-hw, 0, -hd), V(-hw, h, -hd), V(hw, h, -hd)), wall, m);
  b.add(quad(V(-hw, 0, -hd), V(-hw, 0, hd), V(-hw, h, hd), V(-hw, h, -hd)), wall, m);
  b.add(quad(V(hw, 0, hd), V(hw, 0, -hd), V(hw, h, -hd), V(hw, h, hd)), wall, m);
  // gable triangles (mud) + steep thatch slopes with deep overhang
  b.add(tri(V(-hw, h, -hd), V(-hw, h, hd), V(-hw, h + rh, 0)), wall, m);
  b.add(tri(V(hw, h, hd), V(hw, h, -hd), V(hw, h + rh, 0)), wall, m);
  const th = thatchMat(), ru = (w + 2 * o) / 4, rv = Math.hypot(hd + o, rh) / 4;
  b.add(quad(V(-hw - o, h - 0.3, hd + o), V(hw + o, h - 0.3, hd + o), V(hw + o, h + rh, 0), V(-hw - o, h + rh, 0), ru, rv), th, m);
  b.add(quad(V(hw + o, h - 0.3, -hd - o), V(-hw - o, h - 0.3, -hd - o), V(-hw - o, h + rh, 0), V(hw + o, h + rh, 0), ru, rv), th, m);
  // ridge cap (thicker straw roll along the ridge)
  b.add(new THREE.CylinderGeometry(0.22, 0.22, w + 2 * o, 8).rotateZ(Math.PI / 2), th,
    m.clone().multiply(new THREE.Matrix4().makeTranslation(0, h + rh + 0.05, 0)));
  // door (dark inset + wooden lintel) + tiny window with wooden frame, front face
  const dark = lam("hutDark", () => ({ color: "#3a2a1c" }));
  const wood = lam("hutWood", () => ({ color: "#6e4b33" }));
  b.add(boxGeo(V(-0.55, 0, hd - 0.02), V(0.55, 1.9, hd + 0.06)), dark, m);
  b.add(boxGeo(V(-0.7, 1.9, hd), V(0.7, 2.05, hd + 0.14)), wood, m);
  b.add(boxGeo(V(hw * 0.45, 1.1, hd - 0.02), V(hw * 0.45 + 0.8, 1.8, hd + 0.06)), dark, m);
  b.add(boxGeo(V(hw * 0.45 - 0.08, 1.02, hd), V(hw * 0.45 + 0.88, 1.1, hd + 0.1)), wood, m);
  b.add(boxGeo(V(hw * 0.45 - 0.08, 1.8, hd), V(hw * 0.45 + 0.88, 1.88, hd + 0.1)), wood, m);
  // plinth + door step
  b.add(boxGeo(V(-hw - 0.06, -0.05, -hd - 0.06), V(hw + 0.06, 0.4, hd + 0.06), 2), lam("hutPlinth", () => ({ map: stoneHD("hutPlinthHD") })), m);
  b.add(boxGeo(V(-0.7, 0, hd + 0.06), V(0.7, 0.18, hd + 0.55)), lam("hutStep", () => ({ color: "#b09a7a" })), m);
};

/** palm tree: tall thin slightly-leaning trunk + 7 drooping fronds (long thin quads).
 *  Ref: village-mountain.jpg — palms at the field edge, NOT round canopies. */
export const palm = (b: Batch, x: number, z: number, h: number, seed: number) => {
  const r = rng(Math.abs(Math.floor(seed)) % 200000 + 7);
  if (inTheWay(x - 1.2, x + 1.2, 0, h, z - 1.2, z + 1.2, true)) return;
  const bark = lam("palmBark", () => ({ color: "#8a6a4a" }));
  const lean = (r() - 0.5) * 0.12, segs = 5;
  for (let i = 0; i < segs; i++) {
    const y0 = (i / segs) * h, y1 = ((i + 1) / segs) * h, r0 = 0.16 * (1 - i / segs * 0.4);
    const cx0 = lean * y0, cx1 = lean * y1;
    const c = new THREE.CylinderGeometry(r0 * 0.85, r0, y1 - y0, 8);
    b.add(c, bark, new THREE.Matrix4().makeTranslation(x + (cx0 + cx1) / 2, (y0 + y1) / 2, z));
  }
  const topX = x + lean * h, topY = h;
  const frond = lam("palmFrond", () => ({ color: "#3f8f3c", side: THREE.DoubleSide }));
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + r() * 0.4, len = 2.6 + r() * 0.9, droop = 1.1 + r() * 0.7;
    const dx = Math.cos(a), dz = Math.sin(a);
    const tip = V(topX + dx * len, topY - droop, z + dz * len);
    const mid = V(topX + dx * len * 0.55, topY + 0.25, z + dz * len * 0.55);
    const wdt = 0.22;
    const px = -dz * wdt, pz = dx * wdt;
    b.add(tri(V(topX, topY, z), V(mid.x + px, mid.y, mid.z + pz), tip), frond);
    b.add(tri(V(topX, topY, z), tip, V(mid.x - px, mid.y, mid.z - pz)), frond);
  }
  // coconut cluster under the crown
  const nut = lam("palmNut", () => ({ color: "#7a5a34" }));
  for (let i = 0; i < 3; i++) {
    b.add(new THREE.SphereGeometry(0.16, 8, 6), nut,
      new THREE.Matrix4().makeTranslation(topX + (r() - 0.5) * 0.4, topY - 0.25, z + (r() - 0.5) * 0.4));
  }
};

/** haystack: golden cone on a low cylinder base (village dressing) */
export const haystack = (b: Batch, x: number, z: number, r0: number) => {
  if (inTheWay(x - r0, x + r0, 0, r0 * 1.6, z - r0, z + r0, true)) return;
  const hay = lam("hay", () => ({ map: thatchTex() }));
  b.add(new THREE.CylinderGeometry(r0, r0 * 1.05, r0 * 0.5, 12), hay, new THREE.Matrix4().makeTranslation(x, r0 * 0.25, z));
  b.add(new THREE.ConeGeometry(r0 * 1.02, r0 * 1.5, 12), hay, new THREE.Matrix4().makeTranslation(x, r0 * 0.5 + r0 * 0.75, z));
};

/** one boulder: flattened sphere, rock colour, half-buried */
export const boulder = (b: Batch, x: number, z: number, s: number, mat?: THREE.Material) => {
  const m = mat ?? lam("manjhiBoulder", () => ({ color: "#8a6a58" }));
  b.add(new THREE.SphereGeometry(1, 9, 7), m,
    new THREE.Matrix4().compose(V(x, s * 0.22, z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), x * 0.7 + z), V(s, s * 0.62, s * (0.8 + (x % 3) * 0.1))));
};

/** the mountain ridge: two big layered rock masses flanking the road cut, plus
 *  the cut walls themselves (tall strata quads with ledges + boulders at the base),
 *  crest boulders, and sparse bushes in the crevices. Ref: manjhi-path-*.jpg —
 *  REDDISH-BROWN layered rock, rugged, sparse green in the crevices. */
const mountain = (b: Batch, r: () => number) => {
  const rock = rockMat(), dark = rockDarkMat();
  // --- cut walls: tall strata faces along the road (x -25..+35), both sides ---
  for (const s of [-1, 1] as const) {
    const z = s * CUT_HALF;
    let x = RIDGE_X0;
    while (x < RIDGE_X1) {
      const seg = 6 + r() * 5, h = 16 + r() * 14, jz = z + (r() - 0.5) * 1.6;
      // vertical face, slightly tilted back at the top (rugged, not a flat slab)
      const top = V(x + seg, h, jz + s * (1.2 + r() * 1.5));
      b.add(quad(V(x, 0, jz), V(x + seg, 0, jz), top, V(x, h * (0.85 + r() * 0.15), jz + s * (1.0 + r() * 1.2))), rock);
      // horizontal ledge strip jutting out mid-height (strata ledge)
      const ly = h * (0.35 + r() * 0.3);
      b.add(boxGeo(V(x, ly, Math.min(jz, jz - s * 0.9)), V(x + seg, ly + 0.5, Math.max(jz, jz - s * 0.9))), dark);
      // boulders at the base of the wall — EXCEPT the S5b tools sightline:
      // the tools lean at (6.8, 0, 3.2) and the S5b camera (5.5, 2, -1) looks
      // at them from the north; a south-wall boulder at x 3..10, z 1.5..5 sits
      // dead in that sightline and hid the hammer + chisel (render 2: only
      // the crowbar tip showed). r() calls kept in the same order/count so
      // the seeded layout of everything else is unchanged.
      for (let k = 0; k < 2; k++) {
        const bx = x + r() * seg, bz = z - s * (0.8 + r() * 1.6), bs = 0.5 + r() * 1.1;
        const blocksTools = s === 1 && bx > 3 && bx < 10 && bz > 1.5 && bz < 5;
        if (!blocksTools) boulder(b, bx, bz, bs);
      }
      x += seg;
    }
  }
  // --- the two masses: stepped sloped boxes rising behind each cut wall ---
  for (const s of [-1, 1] as const) {
    const zc = s * 26;
    const steps: [number, number, number][] = [ // [zHalf, height, xHalf]
      [20, 13, 30], [34, 22, 28], [48, 30, 24],
    ];
    for (const [zh, h, xh] of steps) {
      const cx = 5, cz = s * (CUT_HALF + zh);
      const m = new THREE.Matrix4().makeRotationY((r() - 0.5) * 0.06).setPosition(cx, 0, cz);
      b.add(boxGeo(V(-xh, 0, -zh), V(xh, h, zh), 8), rock, m);
      // strata ledge on the outer face
      b.add(boxGeo(V(-xh - 0.4, h * 0.55, -zh - 0.4), V(xh + 0.4, h * 0.55 + 0.7, zh + 0.4)), dark, m);
    }
    // crest boulders along the top (silhouette against the sky)
    for (let i = 0; i < 7; i++) {
      const bx = -20 + i * 8 + r() * 4, bz = s * (52 + r() * 12);
      boulder(b, bx, bz, 1.2 + r() * 2.2);
    }
    // sparse bushes in the crevices (green in the rock — per the reference)
    for (let i = 0; i < 8; i++) {
      const bx = -22 + r() * 54, bz = s * (8 + r() * 30), by = 2 + r() * 12;
      addVeg(b, "bush", bx, by, bz, 0.8 + r() * 0.9, 200 + i * 7 + (s > 0 ? 50 : 0));
    }
  }
  // --- the rocky path over the ridge (Falguni's route, S3/S4): dirt switchbacks
  // on the WEST face of the ridge (x -40..-22, z 8..20, y 0..13) — a ledge trail
  // hugging the cliff, NOT on top of the rock masses (the crest over the road is
  // open sky; the trail climbs the west face and crosses the saddle at y~13).
  const dirt = dirtMat();
  const pathPts: [number, number, number][] = [[-40, 0.1, 16], [-29, 1.5, 12], [-26, 4, 18], [-25, 7, 10], [-24, 10, 17], [-23, 13, 11]];
  for (let i = 0; i < pathPts.length - 1; i++) {
    const [x0, y0, z0] = pathPts[i], [x1, y1, z1] = pathPts[i + 1];
    const dx = x1 - x0, dz = z1 - z0, len = Math.hypot(dx, dz), nx = -dz / len, nz = dx / len;
    const w2 = 1.1;
    b.add(quad(V(x0 + nx * w2, y0, z0 + nz * w2), V(x1 + nx * w2, y1, z1 + nz * w2),
      V(x1 - nx * w2, y1, z1 - nz * w2), V(x0 - nx * w2, y0, z0 - nz * w2)), dirt);
  }
  // loose stones along the path (the one Falguni slips on)
  for (let i = 0; i < 10; i++) {
    const [px, py, pz] = pathPts[Math.min(i % (pathPts.length - 1), pathPts.length - 2)];
    boulder(b, px + (r() - 0.5) * 2, pz + (r() - 0.5) * 2, 0.25 + r() * 0.35);
  }
};

/** a village goat: body + head + horns + 4 legs + tail (3D prop, S5a sale).
 *  Origin = ground under the body centre. */
export const goatGroup = (): THREE.Group => {
  const g = new THREE.Group();
  const coat = lam("goatCoat", () => ({ color: "#e8e0d0" }));
  const coatDark = lam("goatDark", () => ({ color: "#b09a7a" }));
  const hornM = lam("goatHorn", () => ({ color: "#6a5232" }));
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.5, 0.42), coat);
  body.position.set(0, 0.72, 0); body.castShadow = true; g.add(body);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.3, 0.26), coat);
  head.position.set(0.55, 0.95, 0); head.castShadow = true; g.add(head);
  const muzzle = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.2), coatDark);
  muzzle.position.set(0.76, 0.88, 0); g.add(muzzle);
  for (const s of [-1, 1] as const) {
    const horn = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.045, 0.22, 6), hornM);
    horn.position.set(0.5, 1.16, s * 0.1); horn.rotation.z = -0.5; horn.rotation.x = s * 0.4; g.add(horn);
    const ear = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.05, 0.1), coatDark);
    ear.position.set(0.5, 1.0, s * 0.18); ear.rotation.x = s * 0.5; g.add(ear);
  }
  for (const [lx, lz] of [[-0.32, -0.14], [-0.32, 0.14], [0.32, -0.14], [0.32, 0.14]] as const) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.5, 6), coatDark);
    leg.position.set(lx, 0.25, lz); g.add(leg);
  }
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.05, 0.05), coatDark);
  tail.position.set(-0.48, 0.92, 0); tail.rotation.z = 0.6; g.add(tail);
  g.traverse((o) => o.layers.set(NOINK));
  return g;
};

/** Manjhi's tools leaning on the rock face (S5/S6): hammer + chisel + crowbar */
export const toolsGroup = (): THREE.Group => {
  const g = new THREE.Group();
  const iron = lam("toolIron", () => ({ color: "#4a4a52" }));
  const wood = lam("toolWood", () => ({ color: "#8a6a44" }));
  // hammer: head + handle, leaning at 20 deg
  const hHead = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.09, 0.09), iron);
  hHead.position.set(0, 0.62, 0); g.add(hHead);
  const hHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.6, 6), wood);
  hHandle.position.set(0, 0.32, 0); g.add(hHandle);
  // chisel: thin iron bar
  const chisel = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.035, 0.45, 6), iron);
  chisel.position.set(0.22, 0.22, 0.08); chisel.rotation.z = 0.35; g.add(chisel);
  // crowbar: long iron bar with a bent tip
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.1, 6), iron);
  bar.position.set(-0.25, 0.55, -0.05); bar.rotation.z = 0.3; g.add(bar);
  const tip = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.04, 0.04), iron);
  tip.position.set(-0.42, 1.08, -0.05); tip.rotation.z = 0.3; g.add(tip);
  g.rotation.y = 0.4;
  g.traverse((o) => o.layers.set(NOINK));
  return g;
};

/** Dimensions of the roadster bicycle — ONE source of truth, shared with
 *  cast.ts (the rider's saddle/grips/pedals in the drawing) and world.ts
 *  (wheel spin + crank). If these numbers change, the rider's contact points
 *  MUST change with them, or the hands/feet will not land on the bike. */
export const BIKE = {
  saddle: { x: -0.25, y: 0.76 },   // saddle top (the butt sits here)
  grip: { x: 0.30, y: 0.90 },      // handlebar grip centre
  crank: { x: 0.0, y: 0.30, r: 0.15 }, // bottom bracket + crank radius
  wheel: { x: 0.52, r: 0.34 },     // wheel centres at ±x, full-size 700c radius
  gear: 2.75,                      // chainring/cog ratio (crank revs = wheel revs / gear)
};

/** a proper Indian roadster bicycle (v2, 4 Des 2026 — the v1 model was a squat
 *  frame with no crank/pedals/chain and a slab saddle; Kondo 4 Des: sepeda
 *  harus lengkap + benar, 100% kayak asli, bertekstur, cek vs foto asli).
 *  Full-size 700c wheels (r 0.34) with chrome rims, diamond frame in deep
 *  roadster green, upright handlebar with rubber grips, brown leather saddle
 *  (wide back + narrow nose), chainring + chain + rear cog, crank arms +
 *  level pedals, rear rack. Wheels / crank / pedals are exposed on userData
 *  so world.ts can turn them with the distance travelled. */
export const bicycleGroup = (): THREE.Group => {
  const g = new THREE.Group();
  const frame = lam("bikeFrame", () => ({ color: "#1f4d2e" })); // deep roadster green, painted steel
  const tire = lam("bikeTire", () => ({ color: "#141416" }));
  const chrome = lam("bikeChrome", () => ({ color: "#c8ccd2" }));
  const steel = lam("bikeSteel", () => ({ color: "#3a3a40" }));
  const leather = lam("bikeSaddle", () => ({ color: "#6b4226" })); // brown leather saddle
  const rubber = lam("bikeGrip", () => ({ color: "#1a1a1a" }));
  const W = BIKE.wheel;
  const wheel = (x: number) => {
    const w = new THREE.Group();
    const rimT = new THREE.Mesh(new THREE.TorusGeometry(W.r, 0.03, 8, 20), tire);
    w.add(rimT);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(W.r - 0.045, 0.015, 6, 20), chrome);
    w.add(rim);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.06, 8), chrome);
    hub.rotation.x = Math.PI / 2; w.add(hub);
    for (let i = 0; i < 6; i++) {
      const sp = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.015, 0.015), chrome);
      sp.rotation.z = (i * Math.PI) / 6; w.add(sp);
    }
    w.position.set(x, W.r, 0);
    return w;
  };
  const wheelR = wheel(-W.x), wheelF = wheel(W.x);
  g.add(wheelR, wheelF);
  const tube = (x0: number, y0: number, x1: number, y1: number, mat = frame) => {
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy);
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, len, 6), mat);
    t.position.set((x0 + x1) / 2, (y0 + y1) / 2, 0);
    t.rotation.z = Math.atan2(dy, dx) + Math.PI / 2;
    g.add(t);
  };
  // diamond frame: seat tube, top tube, down tube, head tube, fork, stays
  tube(0.0, 0.30, -0.25, 0.74);  // seat tube
  tube(-0.25, 0.74, 0.30, 0.86); // top tube
  tube(0.0, 0.30, 0.30, 0.80);   // down tube
  tube(0.30, 0.80, 0.30, 0.88);  // head tube
  tube(0.30, 0.84, 0.52, 0.34);  // fork
  tube(-0.25, 0.72, -0.52, 0.34);// seat stay
  tube(0.0, 0.30, -0.52, 0.34);  // chain stay
  // seat post + leather saddle (wide back, narrow nose — like a real saddle)
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.14, 6), steel);
  post.position.set(-0.25, 0.67, 0); g.add(post);
  const sadBack = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.045, 0.11), leather);
  sadBack.position.set(-0.29, 0.7375, 0); g.add(sadBack);
  const sadNose = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.04, 0.05), leather);
  sadNose.position.set(-0.17, 0.735, 0); g.add(sadNose);
  // handlebar: stem + chrome bar + rubber grips
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.08, 6), steel);
  stem.position.set(0.30, 0.87, 0); g.add(stem);
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.5, 6), chrome);
  bar.rotation.x = Math.PI / 2; bar.position.set(0.30, 0.90, 0); g.add(bar);
  for (const s of [-1, 1] as const) {
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.12, 6), rubber);
    grip.rotation.x = Math.PI / 2; grip.position.set(0.30, 0.90, s * 0.19); g.add(grip);
  }
  // chainring + chain + rear cog (drive side, z = +0.05)
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 0.02, 20), steel);
  ring.rotation.x = Math.PI / 2; ring.position.set(0.0, 0.30, 0.05); g.add(ring);
  const cog = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.02, 12), steel);
  cog.rotation.x = Math.PI / 2; cog.position.set(-0.52, 0.34, 0.05); g.add(cog);
  const chain = (x0: number, y0: number, x1: number, y1: number) => {
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy);
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, len, 4), steel);
    t.position.set((x0 + x1) / 2, (y0 + y1) / 2, 0.05);
    t.rotation.z = Math.atan2(dy, dx) + Math.PI / 2;
    g.add(t);
  };
  chain(0.0, 0.40, -0.52, 0.385); // top run (chainring top -> cog top)
  chain(0.0, 0.20, -0.52, 0.295); // bottom run
  // crank: two arms on the drive side, rotating with the pedals (world.ts)
  const crank = new THREE.Group();
  crank.position.set(BIKE.crank.x, BIKE.crank.y, 0.07);
  for (const s of [1, -1] as const) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(BIKE.crank.r, 0.03, 0.015), steel);
    arm.position.set(s * BIKE.crank.r / 2, 0, 0); crank.add(arm);
  }
  const crankCap = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.03, 8), steel);
  crankCap.rotation.x = Math.PI / 2; crank.add(crankCap);
  g.add(crank);
  // pedals: level boxes, positioned per frame by world.ts (they stay flat while the crank turns)
  const pedalGeo = new THREE.BoxGeometry(0.09, 0.02, 0.06);
  const pedalN = new THREE.Mesh(pedalGeo, rubber);
  const pedalF = new THREE.Mesh(pedalGeo, rubber);
  g.add(pedalN, pedalF);
  // rear rack (roadsters carry loads — a villager's bike has one)
  const rack = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.015, 0.24), steel);
  rack.position.set(-0.38, 0.70, 0); g.add(rack);
  tube(-0.52, 0.70, -0.52, 0.42, steel); // rack stay (rear)
  tube(-0.24, 0.70, -0.28, 0.56, steel); // rack stay (front)
  g.traverse((o) => o.layers.set(NOINK));
  g.userData = { wheelF, wheelR, crank, pedalN, pedalF };
  return g;
};

/** the "55 km -> 15 km" distance board (S8, like Lindbergh's $25,000 board) */
export const mapBoardGroup = (): THREE.Group => {
  const g = new THREE.Group();
  const tex = ctex("manjhiMap", 512, 384, (gr) => {
    gr.fillStyle = "#f2e6c8"; gr.fillRect(0, 0, 512, 384);
    gr.strokeStyle = "#5a3b2a"; gr.lineWidth = 10; gr.strokeRect(14, 14, 484, 356);
    gr.fillStyle = "#2a2a30"; gr.textAlign = "center";
    // NOTE (render 2/3): "55 km -> 15 km" at 84px measured ~600 px wide on
    // this 512 px canvas, so the texture itself clipped the first "5" and the
    // final "km" — the board looked cut even with the camera pulled back.
    // 60px (~430 px) fits inside the border with margin; same for the 34px
    // second line (was 40px, also kissing both edges).
    gr.font = "900 60px Arial"; gr.fillText("55 km → 15 km", 256, 140);
    // 28px: at 34px the line measured ~440 px wide (Arial Black caps are
    // wide), spanning ±1.38 m in world units — the outer glyphs sat exactly
    // behind the posts at ±1.3, so "G" and "J" were hidden. 28px (~364 px,
    // ±1.14 m) clears the posts with margin.
    gr.font = "900 28px Arial"; gr.fillText("GEHLAUR — WAZIRGANJ", 256, 215);
    gr.font = "700 34px Arial"; gr.fillText("ONE MAN'S ROAD", 256, 280);
    gr.font = "700 28px Arial"; gr.fillText("1960 — 1982", 256, 330);
  });
  const panel = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.4, 0.12),
    new THREE.MeshLambertMaterial({ map: tex }));
  panel.position.set(0, 1.9, 0); panel.castShadow = true; g.add(panel);
  const postM = lam("manjhiPost", () => ({ color: "#5a3b2a" }));
  for (const s of [-1, 1] as const) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.9, 0.14), postM);
    post.position.set(s * 1.45, 0.95, 0); g.add(post); // ±1.45 (was ±1.3): extra clearance from the place-name line
  }
  return g;
};

/** the Indian flag on a pole (S9 hero's funeral — orange/white/green + navy chakra) */
export const flagGroup = (): THREE.Group => {
  const g = new THREE.Group();
  const tex = ctex("flagIndia", 256, 170, (gr) => {
    gr.fillStyle = "#ff9933"; gr.fillRect(0, 0, 256, 57);
    gr.fillStyle = "#f4f0e6"; gr.fillRect(0, 57, 256, 56);
    gr.fillStyle = "#138808"; gr.fillRect(0, 113, 256, 57);
    gr.strokeStyle = "#06038d"; gr.lineWidth = 4;
    gr.beginPath(); gr.arc(128, 85, 24, 0, Math.PI * 2); gr.stroke();
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      gr.beginPath(); gr.moveTo(128, 85); gr.lineTo(128 + 24 * Math.cos(a), 85 + 24 * Math.sin(a)); gr.stroke();
    }
  });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 4.4, 8), lam("flagPole", () => ({ color: "#6e4b33" })));
  pole.position.set(0, 2.2, 0); g.add(pole);
  const cloth = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.26),
    new THREE.MeshLambertMaterial({ map: tex, side: THREE.DoubleSide }));
  cloth.position.set(0.98, 3.7, 0); cloth.castShadow = true; g.add(cloth);
  g.traverse((o) => o.layers.set(NOINK));
  return g;
};

export type ManjhiSet = {
  plug: THREE.Group; goats: THREE.Group[]; bicycle: THREE.Group;
  mapBoard: THREE.Group; flag: THREE.Group; tools: THREE.Group;
};

/** build the whole static Manjhi world. Returns the per-frame animated pieces:
 *  the plug (the last wall — hidden from the breakthrough frame on), the goats
 *  (S5a only), the bicycle (S8), the distance board (S8), the flag (S9), the
 *  tools (S5/S6, by the rock face). Visibility is set per frame in world.ts. */
export const buildManjhi = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []): ManjhiSet => {
  const b = new Batch(), r = rng(62);
  sight = rays;
  void kit;

  // ---- base ground: grass everywhere, dirt yards in the village, fields ----
  b.add(boxGeo(V(-150, -0.5, -170), V(160, 0, 170), 16), grassMat());
  // crop fields (village side + far side), slightly raised (0.04: no z-fight)
  const fieldSpots: [number, number, number, number][] = [
    [-115, -45, -45, -8], [-115, 10, -45, 45], [-60, -48, -28, -12], [45, -45, 120, -10], [45, 12, 120, 45],
  ];
  fieldSpots.forEach(([x0, z0, x1, z1], i) => {
    b.add(boxGeo(V(x0, 0.02, z0), V(x1, 0.05, z1), 6), fieldMat(i));
  });
  // village dirt yards (bare earth around the huts)
  b.add(boxGeo(V(-108, 0.02, -34), V(-32, 0.06, 34), 10), dirtMat());
  // ---- the road: dirt strip from the village, through the cut, to Wazirganj ----
  b.add(boxGeo(V(-135, 0.06, -3), V(150, 0.1, 3), 12), dirtMat());
  for (const s of [-1.2, 1.2] as const) {
    b.add(boxGeo(V(-135, 0.1, s - 0.22), V(150, 0.13, s + 0.22)), lam("manjhiTrack", () => ({ color: "#8a6f4c" }))); // wheel ruts
  }
  // ---- Gehlaur village: mud huts with thatch (HARUS BANYAK — 10 huts) ----
  const HUTS: [number, number, number, number, number, number][] = [
    [-100, -20, 0.3, 6, 5, 2.6], [-92, 8, -0.2, 5.5, 4.5, 2.4], [-84, -26, 0.5, 6.5, 5, 2.8],
    [-76, 18, 0.1, 5, 4.5, 2.4], [-68, -14, -0.4, 6, 5, 2.6], [-60, 24, 0.2, 5.5, 4.5, 2.4],
    [-52, -24, 0.4, 6, 5, 2.7], [-44, 12, -0.1, 5, 4.5, 2.3], [-96, -2, 0.0, 5.5, 4.5, 2.5],
    [-38, -8, 0.3, 6, 5, 2.6],
  ];
  HUTS.forEach(([x, z, yaw, w, d, h], i) => hut(b, x, z, yaw, w, d, h, i));
  // far-side huts (Wazirganj direction, smaller cluster)
  const FAR_HUTS: [number, number, number, number, number, number][] = [
    [52, -16, 0.2, 6, 5, 2.6], [64, 14, -0.3, 5.5, 4.5, 2.4], [78, -20, 0.1, 6, 5, 2.6], [92, 10, 0.4, 5.5, 4.5, 2.4],
  ];
  FAR_HUTS.forEach(([x, z, yaw, w, d, h], i) => hut(b, x, z, yaw, w, d, h, i + 3));
  // Wazirganj town silhouette (template houses, far away at x 120-140)
  house(b, 122, -28, 0.2, 8, 7, 8, 0);
  house(b, 132, 12, -0.15, 7, 6, 7, 1);
  house(b, 126, 30, 0.3, 9, 7, 9, 2);
  house(b, 140, -8, 0.1, 8, 6, 8, 0);
  // ---- palms (8) + round trees (14) + bushes (24) + haystacks (5) — HARUS BANYAK ----
  const PALMS: [number, number, number][] = [
    [-108, -30, 7], [-88, 26, 8], [-70, -30, 7.5], [-50, 30, 8], [-40, -28, 7], [48, 26, 8], [70, -26, 7.5], [100, 24, 8],
  ];
  PALMS.forEach(([x, z, h], i) => palm(b, x, z, h, 300 + i * 13));
  for (let i = 0; i < 14; i++) {
    const x = -120 + r() * 240, z = (r() < 0.5 ? -1 : 1) * (40 + r() * 16);
    addVeg(b, "fat", x, 0, z, 3.5 + r() * 2.5, i + 1);
  }
  for (let i = 0; i < 12; i++) {
    const x = 42 + r() * 90, z = (r() < 0.5 ? -1 : 1) * (34 + r() * 20);
    addVeg(b, "fat", x, 0, z, 3.5 + r() * 2.5, 30 + i);
  }
  for (let i = 0; i < 24; i++) {
    const x = -115 + r() * 80, z = (r() < 0.5 ? -1 : 1) * (8 + r() * 26);
    addVeg(b, "bush", x, 0.06, z, 0.7 + r() * 0.7, 60 + i);
  }
  for (let i = 0; i < 10; i++) {
    const x = 40 + r() * 90, z = (r() < 0.5 ? -1 : 1) * (10 + r() * 24);
    addVeg(b, "bush", x, 0, z, 0.7 + r() * 0.7, 90 + i);
  }
  const HAY: [number, number, number][] = [[-86, -12, 1.6], [-64, 6, 1.4], [-46, -20, 1.7], [58, 20, 1.5], [84, -12, 1.6]];
  HAY.forEach(([x, z, s]) => haystack(b, x, z, s));
  // ---- rocks scattered in the fields + along the road ----
  for (let i = 0; i < 18; i++) {
    const x = -120 + r() * 250, z = (r() < 0.5 ? -1 : 1) * (12 + r() * 34);
    boulder(b, x, z, 0.4 + r() * 1.1);
  }
  // ---- the mountain ridge (the star of the video) ----
  mountain(b, r);
  // ---- distant hills for depth (low, hazy, beyond the fields) ----
  const hillMat = lam("manjhiHill", () => ({ color: "#7a8a6a" }));
  for (const s of [-1, 1] as const) {
    for (let i = 0; i < 4; i++) {
      const hx = -110 + i * 70 + r() * 20, hz = s * (105 + r() * 25), hh2 = 10 + r() * 8;
      b.add(new THREE.SphereGeometry(1, 12, 8), hillMat,
        new THREE.Matrix4().compose(V(hx, 0, hz), new THREE.Quaternion(), V(45 + r() * 20, hh2, 18 + r() * 8)));
    }
  }
  b.build(root);

  // ---- the plug: the last wall of rock (pre-breakthrough), x +8..+12, z -5..+5 ----
  const plug = new THREE.Group();
  {
    const pb = new Batch();
    const rock = rockMat();
    pb.add(boxGeo(V(PLUG_X, 0, -CUT_HALF), V(PLUG_X + 4, 13, CUT_HALF), 6), rock);
    pb.add(boxGeo(V(PLUG_X - 0.5, 13, -CUT_HALF + 0.5), V(PLUG_X + 3.5, 15.5, CUT_HALF - 0.5), 4), rock);
    // boulders wedged at its base (the wall Manjhi chips at) — EXCEPT right
    // behind the tools at (6.8, 0, 3.2): a dark boulder there would sit
    // directly behind the small tools in the S5b close-up and kill contrast.
    // r() calls kept in the same order/count so the seeded layout is unchanged.
    for (let i = 0; i < 5; i++) {
      const bx = PLUG_X - 0.6 + r() * 1.2, bz = -4 + r() * 8;
      const sx = 0.7 + r() * 0.7, sy = 0.5 + r() * 0.4, sz = 0.7 + r() * 0.7;
      const behindTools = Math.hypot(bx - 6.8, bz - 3.2) < 2;
      if (!behindTools) pb.add(new THREE.SphereGeometry(1, 9, 7), rockDarkMat(),
        new THREE.Matrix4().compose(V(bx, 0.3, bz), new THREE.Quaternion(), V(sx, sy, sz)));
    }
    pb.build(plug);
  }
  root.add(plug);

  // ---- goats (S5a: the sale), bicycle (S8), map board (S8), flag (S9), tools (S5/S6) ----
  const goats = [goatGroup(), goatGroup(), goatGroup()];
  goats[0].position.set(-58, 0, 6); goats[0].rotation.y = -2.36;
  goats[1].position.set(-56, 0, 8.5); goats[1].rotation.y = -2.0;
  goats[2].position.set(-60, 0, 9); goats[2].rotation.y = -2.7; // heads face SW toward the S5a camera (-64,12) — was 0.6/-0.4/2.4 (rears to camera: white boxes)
  goats.forEach((g2) => { g2.visible = false; root.add(g2); });
  const bicycle = bicycleGroup();
  bicycle.position.set(20, 0, 0.3); bicycle.rotation.y = 0; // faces +x (down the road) — v2; world.ts poses it per frame
  bicycle.visible = false;
  root.add(bicycle);
  const mapBoard = mapBoardGroup();
  mapBoard.position.set(50, 0, -6); mapBoard.rotation.y = -0.5; // east of the north wall's end (x<46) so the S8c camera can see its face — was (46,-8), hidden behind the wall
  mapBoard.visible = false;
  root.add(mapBoard);
  const flag = flagGroup();
  flag.position.set(60, 0, -10); flag.rotation.y = 0.4;
  flag.visible = false;
  root.add(flag);
  const tools = toolsGroup();
  tools.position.set(PLUG_X - 1.2, 0, 3.2); // leaning on the plug wall, by the rock face
  tools.visible = false;
  root.add(tools);
  sight = [];
  return { plug, goats, bicycle, mapBoard, flag, tools };
};
