// Static scenery for Lindbergh (Roosevelt Field 1927, the Atlantic, Le Bourget):
// grass airfields, the dirt runway, three wooden hangars, telephone poles + wires
// at the runway end (the near-miss), the ocean with white crests, the French coast,
// the Paris skyline + lights, trees/bushes/rocks (HARUS BANYAK). Plus the Spirit of
// St. Louis (Ryan NYP, 8.4 m, 14 m span — ref-photos/spirit-blueprint-3view.jpg),
// the $25,000 prize board and the route map easel. Merged batches (one mesh per
// material). Reuses the template's Batch / house / prop / addVeg / paint helpers.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { D0, SIGN_X } from "./story";
import { brick, rng, ctex, rep, facadeHD, roofHD, stoneHD, grass, water, gravel, plaster, cobble } from "./paint";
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
  const base = new THREE.Color(LEAF[i]), top = base.clone().offsetHSL(0.012, 0.03, 0.04), bot = base.clone().offsetHSL(-0.015, 0.0, -0.04);
  const gr = g.createLinearGradient(0, 0, 0, 128);
  gr.addColorStop(0, "#" + top.getHexString()); gr.addColorStop(0.42, "#" + base.getHexString()); gr.addColorStop(1, "#" + bot.getHexString());
  g.fillStyle = gr; g.fillRect(0, 0, 256, 128);
  for (let k = 0; k < 46; k++) {
    const x = r() * 256, y = 10 + r() * 108, rad = 5 + r() * 9, light = y < 64 ? r() < 0.7 : r() < 0.25;
    for (const ox of [-256, 0, 256]) {
      g.strokeStyle = light ? "rgba(225,255,170,0.12)" : "rgba(20,70,30,0.1)"; g.lineWidth = 2.5; g.lineCap = "round";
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
    // v2.1: 4 lobes, heavily overlapped (v2: 3 lobes at 0.47/0.65/0.82 h
    // left visible horizontal bands — f1800 read as stacked stripes).
    // Overlapping extents (0.24..0.72 / 0.38..0.82 / 0.54..0.90 /
    // 0.70..0.98) blend into one continuous layered canopy.
    trunk(0.34 * h, 0.045 * h);
    put(0, 0.48 * h, 0, 0.18 * h, 1.35);
    put(U(-0.03, 0.03) * h, 0.60 * h, U(-0.03, 0.03) * h, 0.16 * h, 1.35);
    put(0, 0.72 * h, 0, 0.14 * h, 1.3);
    put(0, 0.84 * h, 0, 0.11 * h, 1.25);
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
// MAT pass: warm ochre / cream / sandstone / salmon walls + one blue-grey (the old pale tones, whites and grey-blues read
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


// ---------------- Spirit of St. Louis (Video 61) ----------------
// Dimensions from the real Ryan NYP (ref-photos/spirit-blueprint-3view.jpg):
// length 8.4 m, wingspan 14 m, height 3 m, Wright Whirlwind J-5C 223 hp,
// registration N-X-211, "Spirit of St. Louis" on the nose. High-wing monoplane,
// silver fuselage, dark wing, long nose, NO windscreen (fuel tank ahead of the
// cockpit), small periscope, fixed gear: 2 wheels + tail skid.
// Group origin = ground under the plane centre; fuselage centre local y=1.25,
// wing local y=2.35 (wing top 2.41 — the telephone wires at y=3.3 clear it by
// 0.4 m at takeoff: the near-miss). Nose faces +x (direction of flight).
export type PlaneSet = { group: THREE.Group; prop: THREE.Group; wheels: THREE.Mesh[] };
export const planeGroups = (): PlaneSet => {
  const g = new THREE.Group();
  const silver = lam("spSilver", () => ({ color: "#c8ccd2" }));
  const silverDark = lam("spSilverDark", () => ({ color: "#9aa0a8" }));
  const wingM = lam("spWing", () => ({ color: "#33363e" }));
  const darkM = lam("spDark", () => ({ color: "#2a2a30" }));
  const tireM = lam("spTire", () => ({ color: "#1e1e22" }));
  const hubM = lam("spHub", () => ({ color: "#c8ccd2" }));
  const brassM = lam("spBrass", () => ({ color: "#b08a3e" }));
  // fuselage: tapered cylinder, nose (+x) radius 0.55 -> tail 0.30, length 8.4
  const fus = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.30, 8.4, 16), silver);
  fus.rotation.z = -Math.PI / 2; // axis Y -> X; radiusTop (nose) faces +x
  fus.position.set(0, 1.25, 0);
  fus.castShadow = true; fus.receiveShadow = true;
  g.add(fus);
  // belly keel + tail cone
  const keel = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.22, 0.5), silverDark);
  keel.position.set(-0.2, 0.82, 0);
  g.add(keel);
  // engine cowl (dark ring at the nose) + radial engine bumps
  const cowl = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.55, 0.5, 16), darkM);
  cowl.rotation.z = -Math.PI / 2;
  cowl.position.set(4.35, 1.25, 0);
  g.add(cowl);
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.28, 8), darkM);
    cyl.rotation.x = a;
    cyl.position.set(4.62, 1.25 + Math.cos(a) * 0.42, Math.sin(a) * 0.42);
    g.add(cyl);
  }
  // propeller: 2 blades + spinner, spins around the x axis (world.ts)
  const prop = new THREE.Group();
  prop.position.set(4.78, 1.25, 0);
  for (const s of [1, -1] as const) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.9, 0.22), darkM);
    blade.position.set(0, s * 0.95, 0);
    blade.rotation.x = 0.35; // blade pitch
    prop.add(blade);
  }
  const spinner = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.35, 12), brassM);
  spinner.rotation.z = -Math.PI / 2;
  spinner.position.set(0.18, 0, 0);
  prop.add(spinner);
  g.add(prop);
  // high wing: 14 m span, 2 m chord, dark — sits just above the fuselage
  const wing = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.12, 14), wingM);
  wing.position.set(0.6, 2.35, 0);
  wing.castShadow = true;
  g.add(wing);
  // wing struts (4): fuselage sides -> wing
  for (const s of [-1, 1] as const) {
    for (const fx of [0.1, 1.1] as const) {
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.15, 6), silverDark);
      strut.position.set(fx, 1.85, s * 1.35);
      strut.rotation.x = s * 0.5;
      g.add(strut);
    }
  }
  // tail: horizontal stabilizer + vertical fin (silver, like the fuselage)
  const stab = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.08, 3.6), silver);
  stab.position.set(-3.9, 1.35, 0);
  g.add(stab);
  const fin = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.4, 0.08), silver);
  fin.position.set(-3.9, 1.95, 0);
  g.add(fin);
  // landing gear: 2 spoked wheels (spokes = thin boxes on the hub) + struts + tail skid
  const wheels: THREE.Mesh[] = [];
  for (const s of [-1, 1] as const) {
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.85, 6), silverDark);
    strut.position.set(1.6, 0.85, s * 0.55);
    strut.rotation.x = s * 0.55;
    g.add(strut);
    const tireGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.18, 18);
    tireGeo.rotateX(Math.PI / 2); // axis -> z (rolls around z)
    const wheel = new THREE.Mesh(tireGeo, tireM);
    wheel.position.set(1.6, 0.42, s * 0.95);
    wheel.castShadow = true;
    g.add(wheel);
    wheels.push(wheel);
    const hubGeo = new THREE.CylinderGeometry(0.16, 0.16, 0.2, 10);
    hubGeo.rotateX(Math.PI / 2);
    const hub = new THREE.Mesh(hubGeo, hubM);
    hub.position.copy(wheel.position);
    g.add(hub);
    // spokes: 4 thin boxes across the hub face, parented to the wheel so they spin
    for (let i = 0; i < 4; i++) {
      const sp = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.72, 0.02), hubM);
      sp.position.set(0, 0, s * 0.1);
      sp.rotation.z = (i * Math.PI) / 4;
      wheel.add(sp);
    }
  }
  const skid = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.08), darkM);
  skid.position.set(-4.0, 0.25, 0);
  g.add(skid);
  // periscope: small tube on the cockpit's left side (the only way to see forward)
  const periV = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.55, 8), brassM);
  periV.position.set(-1.0, 1.95, 0.58);
  g.add(periV);
  const periH = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.5, 8), brassM);
  periH.rotation.z = Math.PI / 2;
  periH.position.set(-0.75, 2.2, 0.58);
  g.add(periH);
  // cockpit coaming (dark rim where Lindbergh sits)
  const coam = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.06, 8, 16), darkM);
  coam.rotation.x = Math.PI / 2;
  coam.position.set(-1.0, 1.72, 0);
  g.add(coam);
  g.traverse((o) => { o.layers.set(NOINK); });
  return { group: g, prop, wheels };
};

/** the $25,000 Orteig Prize board (readable in S2b) */
export const prizeBoardGroup = (): THREE.Group => {
  const g = new THREE.Group();
  const tex = ctex("prize25000", 512, 384, (gr) => {
    gr.fillStyle = "#f2e6c8"; gr.fillRect(0, 0, 512, 384);
    gr.strokeStyle = "#5a3b2a"; gr.lineWidth = 10; gr.strokeRect(14, 14, 484, 356);
    gr.fillStyle = "#2a2a30"; gr.textAlign = "center";
    gr.font = "900 92px Arial"; gr.fillText("$25,000", 256, 150);
    gr.font = "900 44px Arial"; gr.fillText("NEW YORK — PARIS", 256, 225);
    gr.font = "700 38px Arial"; gr.fillText("NONSTOP FLIGHT", 256, 285);
    gr.font = "700 30px Arial"; gr.fillText("FIRST TO FLY IT WINS", 256, 335);
  });
  const panel = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.4, 0.12),
    new THREE.MeshLambertMaterial({ map: tex }));
  panel.position.set(0, 1.9, 0);
  panel.castShadow = true;
  g.add(panel);
  const postM = lam("spPost", () => ({ color: "#5a3b2a" }));
  for (const s of [-1, 1] as const) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.9, 0.14), postM);
    post.position.set(s * 1.3, 0.95, 0);
    g.add(post);
  }
  return g;
};

/** a map on an easel (S3: Lindbergh points at his route) */
export const lindMapEaselGroup = (): THREE.Group => {
  const g = new THREE.Group();
  const tex = ctex("lindMap", 256, 192, (gr) => {
    gr.fillStyle = "#cfe0ee"; gr.fillRect(0, 0, 256, 192);
    gr.fillStyle = "#8aa86a"; // two land masses: America left, Europe right
    gr.beginPath(); gr.ellipse(52, 96, 46, 66, 0, 0, Math.PI * 2); gr.fill();
    gr.beginPath(); gr.ellipse(208, 90, 38, 58, 0, 0, Math.PI * 2); gr.fill();
    gr.strokeStyle = "#c0353a"; gr.lineWidth = 6; gr.setLineDash([10, 6]);
    gr.beginPath(); gr.moveTo(70, 80); gr.quadraticCurveTo(128, 30, 190, 78); gr.stroke();
    gr.setLineDash([]);
    gr.fillStyle = "#c0353a"; gr.beginPath(); gr.arc(190, 78, 7, 0, Math.PI * 2); gr.fill();
  });
  const board = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.1, 0.06),
    new THREE.MeshLambertMaterial({ map: tex }));
  board.position.set(0, 1.15, 0);
  board.rotation.x = -0.12;
  g.add(board);
  const legM = lam("spLeg", () => ({ color: "#5a3b2a" }));
  for (const s of [-1, 1] as const) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.2, 0.07), legM);
    leg.position.set(s * 0.55, 0.55, 0);
    leg.rotation.z = s * 0.18;
    g.add(leg);
  }
  return g;
};

/** build the whole static Lindbergh world. Returns the per-frame animated pieces:
 *  the Spirit (positioned + rolled per frame from planeAt), the prize board and
 *  the map easel (shown only in their shots, positioned per frame in world.ts). */
export const buildLindbergh = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []): {
  plane: PlaneSet; prizeBoard: THREE.Group; mapEasel: THREE.Group;
} => {
  const b = new Batch(), r = rng(61);
  sight = rays;
  void kit;
  const grassM = lam("lbGrass", () => ({ map: grass() }));
  const dirtM = lam("lbDirt", () => ({ color: "#b09268" }));
  const dirtDark = lam("lbDirtDark", () => ({ color: "#8a6f4c" }));
  const waterM = lam("lbWater", () => ({ map: water() }));
  const sandM = lam("lbSand", () => ({ color: "#d8c49a" }));
  const woodM = lam("lbWood", () => ({ color: "#8a6a44" }));
  const woodDark = lam("lbWoodDark", () => ({ color: "#5a4632" }));
  const steelM = lam("lbSteel", () => ({ color: "#4a4a52" }));
  const hangarM = lam("lbHangar", () => ({ color: "#9a8a72" }));
  const hangarRoof = lam("lbHangarRoof", () => ({ color: "#6a5a44" }));

  // ---- Roosevelt Field: grass + dirt runway strip + tyre tracks ----
  b.add(boxGeo(V(-130, -0.5, -70), V(135, 0, 70), 12), grassM);
  b.add(boxGeo(V(-110, 0, -4), V(110, 0.06, 4), 10), dirtM); // runway (0.06 above grass: no z-fight)
  for (const s of [-0.8, 0.8] as const) {
    b.add(boxGeo(V(-110, 0.06, s - 0.18), V(110, 0.09, s + 0.18)), dirtDark); // tyre tracks
  }
  // ---- Atlantic Ocean: big water plane (x 140..580) + white crests ----
  b.add(boxGeo(V(140, -0.4, -300), V(580, 0.05, 300), 12), waterM);
  const crestM = lam("lbCrest", () => ({ color: "#e8f4f8" }));
  for (let i = 0; i < 26; i++) {
    const x = 150 + r() * 380, z = -260 + r() * 520, w = 2 + r() * 5;
    b.add(boxGeo(V(x - w / 2, 0.06, z - 0.12), V(x + w / 2, 0.1, z + 0.12)), crestM);
  }
  // ---- French coast: sand beach + Le Bourget grass ----
  b.add(boxGeo(V(408, -0.4, -300), V(424, 0.05, 300), 8), sandM);
  b.add(boxGeo(V(424, -0.5, -70), V(570, 0, 70), 12), grassM);
  // ---- hangars (3, wooden, 1927) at the north edge of Roosevelt Field ----
  for (const hx of [-58, -38, -18] as const) {
    b.add(boxGeo(V(hx - 7, 0, -34), V(hx + 7, 5, -24), 6), hangarM);
    b.add(boxGeo(V(hx - 7.4, 5, -34.4), V(hx + 7.4, 5.6, -24), 2), hangarRoof);
    b.add(boxGeo(V(hx - 7, 5.6, -29.4), V(hx + 7, 6.4, -28.6), 2), hangarRoof); // ridge
    b.add(boxGeo(V(hx - 3, 0, -23.9), V(hx + 3, 4.2, -23.7)), woodDark); // big doors (south face)
  }
  // ---- telephone poles + wires at the runway end (x=88): the near-miss ----
  for (const pz of [-8, 8] as const) {
    b.add(new THREE.CylinderGeometry(0.09, 0.12, 4.2, 8), woodDark, new THREE.Matrix4().makeTranslation(88, 2.1, pz));
    b.add(boxGeo(V(87.9, 3.25, pz - 1.3), V(88.1, 3.4, pz + 1.3)), woodDark); // crossarm
  }
  for (const wx of [87.85, 88.15] as const) {
    b.add(boxGeo(V(wx - 0.02, 3.3, -8), V(wx + 0.02, 3.36, 8)), steelM); // wires, y 3.3: 0.4 m above the wing at takeoff
  }
  // ---- telephone poles along the south edge (background dressing) ----
  for (let x = -80; x <= 70; x += 30) {
    b.add(new THREE.CylinderGeometry(0.09, 0.12, 5.2, 8), woodDark, new THREE.Matrix4().makeTranslation(x, 2.6, -12));
    b.add(boxGeo(V(x - 1.1, 5.0, -12.08), V(x + 1.1, 5.15, -11.92)), woodDark);
  }
  b.add(boxGeo(V(-80, 5.15, -12.06), V(70, 5.2, -11.94)), steelM); // wire along the poles
  // ---- Paris skyline (houses + a small iron tower silhouette) ----
  house(b, 512, -30, 0.2, 8, 7, 8, 0);
  house(b, 524, -12, -0.15, 7, 6, 7, 1);
  house(b, 516, 8, 0.3, 9, 7, 9, 2);
  house(b, 530, 26, 0.1, 8, 6, 8, 0);
  house(b, 506, 40, -0.2, 7, 7, 7, 1);
  house(b, 540, -38, 0, 8, 6, 8, 2);
  // iron tower (Eiffel silhouette, simplified): 4 slanted legs + 2 platforms + spire
  const towerM = lam("lbTower", () => ({ color: "#3a3230" }));
  for (const [lx, lz] of [[-2.2, -2.2], [2.2, -2.2], [-2.2, 2.2], [2.2, 2.2]] as const) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.35, 13, 0.35), towerM);
    leg.position.set(548 + lx * 0.55, 6.5, -20 + lz * 0.55);
    leg.rotation.z = -lx * 0.045; leg.rotation.x = lz * 0.045;
    root.add(leg);
  }
  b.add(boxGeo(V(545.5, 6.8, -22.5), V(550.5, 7.3, -17.5)), towerM);
  b.add(boxGeo(V(546.5, 11.5, -21.5), V(549.5, 12, -18.5)), towerM);
  b.add(new THREE.CylinderGeometry(0.12, 0.2, 3.5, 6), towerM, new THREE.Matrix4().makeTranslation(548, 13.8, -20));
  // ---- Paris lights: warm glowing windows + street lamps along Le Bourget ----
  const lampM = new THREE.MeshBasicMaterial({ color: "#ffd27a" });
  for (let i = 0; i < 24; i++) {
    const hx = 505 + r() * 40, hz = -45 + r() * 90, hy = 1.5 + r() * 5;
    const dot = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.5, 0.1), lampM);
    dot.position.set(hx, hy, hz);
    root.add(dot);
  }
  for (let i = 0; i < 8; i++) {
    const lx = 468 + i * 4, lz = i % 2 ? 26 : -26;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 3.2, 6), steelM);
    pole.position.set(lx, 1.6, lz);
    root.add(pole);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), lampM);
    bulb.position.set(lx, 3.3, lz);
    root.add(bulb);
  }
  // ---- trees + bushes + rocks (HARUS BANYAK, kept clear of cameras by addVeg/house culling) ----
  for (let i = 0; i < 14; i++) { // round trees along the field edges
    const x = -120 + r() * 240, z = (r() < 0.5 ? -1 : 1) * (46 + r() * 18);
    addVeg(b, "fat", x, 0, z, 3.5 + r() * 2.5, i + 1);
  }
  for (let i = 0; i < 12; i++) { // trees around Le Bourget
    const x = 430 + r() * 120, z = (r() < 0.5 ? -1 : 1) * (34 + r() * 22);
    addVeg(b, "fat", x, 0, z, 3.5 + r() * 2.5, 30 + i);
  }
  for (let i = 0; i < 22; i++) { // bushes along the runway edges + field
    const x = -110 + r() * 220, z = (r() < 0.5 ? -1 : 1) * (7 + r() * 8);
    addVeg(b, "bush", x, 0.06, z, 0.7 + r() * 0.7, 60 + i);
  }
  for (let i = 0; i < 16; i++) { // bushes at Le Bourget
    const x = 428 + r() * 120, z = (r() < 0.5 ? -1 : 1) * (22 + r() * 10);
    addVeg(b, "bush", x, 0, z, 0.7 + r() * 0.7, 90 + i);
  }
  const rockM = lam("lbRock", () => ({ color: "#8a7a68" }));
  for (let i = 0; i < 16; i++) {
    const x = -120 + r() * 250, z = (r() < 0.5 ? -1 : 1) * (18 + r() * 40);
    const s = 0.4 + r() * 1.1;
    b.add(new THREE.SphereGeometry(1, 9, 7), rockM,
      new THREE.Matrix4().compose(V(x, s * 0.25, z), new THREE.Quaternion(), V(s, s * 0.6, s)));
  }
  for (let i = 0; i < 10; i++) { // rocks on the beach
    const x = 410 + r() * 12, z = -60 + r() * 120, s = 0.4 + r() * 0.9;
    b.add(new THREE.SphereGeometry(1, 9, 7), rockM,
      new THREE.Matrix4().compose(V(x, 0.05 + s * 0.25, z), new THREE.Quaternion(), V(s, s * 0.6, s)));
  }
  // ---- fuel drums + crates by the hangars (1927 airfield dressing) ----
  for (let i = 0; i < 6; i++) {
    const dx = -52 + (i % 3) * 2.2, dz = -20 + Math.floor(i / 3) * 2.2;
    b.add(new THREE.CylinderGeometry(0.4, 0.4, 1.0, 10), lam("lbDrum", () => ({ color: "#7a3a2a" })),
      new THREE.Matrix4().makeTranslation(dx, 0.5, dz));
  }
  b.add(boxGeo(V(-30, 0, -20), V(-29, 1, -19)), woodM);
  b.add(boxGeo(V(-29.2, 1, -20), V(-28.2, 2, -19)), woodM);
  b.build(root);
  // ---- the Spirit + the prize board + the map easel (posed per frame in world.ts) ----
  const plane = planeGroups();
  plane.group.traverse((o) => o.layers.set(NOINK));
  plane.group.frustumCulled = false;
  root.add(plane.group);
  const prizeBoard = prizeBoardGroup();
  prizeBoard.position.set(-14, 0, 6);
  prizeBoard.rotation.y = 0.5;
  prizeBoard.visible = false;
  root.add(prizeBoard);
  const mapEasel = lindMapEaselGroup();
  mapEasel.position.set(-6.8, 0, 2.2); // clear of the S3a camera path (was -7.2,0,1.4: the S3a dolly ended 1.0 m from it)
  mapEasel.rotation.y = -0.6;
  mapEasel.visible = false;
  root.add(mapEasel);
  sight = [];
  return { plane, prizeBoard, mapEasel };
};

// ---------------- Teuku Umar, Aceh 1893-1899 (Video 65) ----------------
// Meulaboh village (stilt houses), the Dutch fort (white walls, gate, cannons,
// governor office, arsenal with open weapon crates), the Acehnese outpost
// (palisade + huts) in dense jungle, and the modern "JALAN TEUKU UMAR" sign.
// Dimensions from the references in ~/cartoon-shorts-10/teuku-umar/referensi/:
// Umar: dark high-collared tunic, gold collar, red-patterned headwrap, rencong
// at the waist. KNIL: dark jacket, white trousers, pith helmet / soft cap,
// long rifles with bayonets. Fort: whitewashed stone + cannons.
// ---------------- Pattimura, Maluku 1817 (Video 80) ----------------
// Saparua village (stilt houses), Benteng Duurstede (white walls, ROUND
// bastions, gate + falling doors, red-roof buildings), Gunung Saniri,
// Maluku jungle, Benteng Victoria + gallows, beach + turquoise sea with
// kora-kora boats + a Dutch 3-mast ship, and the modern "JALAN PATTIMURA"
// sign + Rp 1.000 banknote board.
// Dimensions from the references in ~/cartoon-shorts-10/pattimura/referensi/:
// Duurstede: elongated oval fort, white stone walls, round bastions at the
// ends, red-roof buildings, grass courtyard (benteng-duurstede-atas.jpg).
// Parang: long slightly curved blade, wooden grip, black sheath with silver
// diamonds (parang-salawaku.jpg). Kora-kora: long narrow hull, outriggers
// both sides, high curved bow/stern, sail (kora-kora.jpg).
// Dutch infantry 1817: dark blue jacket, white cross belts, grey trousers,
// black shako, flintlock (dutch-infantry-1817.jpg).
export type PattimuraSet = {
  flag: THREE.Group; flagMesh: THREE.Mesh; streetSign: THREE.Group;
  banknote: THREE.Group; mapEasel: THREE.Group;
  gateLeft: THREE.Group; gateRight: THREE.Group;
  grassMats: THREE.MeshLambertMaterial[]; // real-grass blade materials (uTime wind sway, world.ts)
  torches: THREE.Group; // S5b night torches (Dutch column lanterns) — visible only at night, world.ts
  sheetBody?: THREE.Group; // Video 87 only: sheet-covered body on the operating table, visible S9-S10 only (world.ts)
};

/** rumah panggung Maluku: wooden house on stilts, gabled thatch roof, ladder */
const rumahPanggung = (b: Batch, x: number, z: number, yaw: number, w: number, d: number, h: number, si: number) => {
  const across = Math.abs(Math.sin(yaw)) > 0.5, hx = (across ? d : w) / 2 + 0.6, hz = (across ? w : d) / 2 + 0.6;
  if (inTheWay(x - hx, x + hx, 0, 0 + h + 3.4, z - hz, z + hz)) return;
  const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, 0, z);
  const wood = lam("tuWood" + (si % 3), () => ({ color: ["#8a6a44", "#7a5a3c", "#96684a"][si % 3] }));
  const woodDark = lam("tuWoodDark", () => ({ color: "#5a4632" }));
  const wallM = lam("tuWall" + (si % 2), () => ({ color: ["#c8a86a", "#b89a68"][si % 2] }));
  const roofM = lam("tuRoof", () => ({ color: "#a8843c" })); // thatch
  const hw = w / 2, hd = d / 2, stiltH = 1.6, floorY = stiltH, wallH = h, rh = d * 0.45;
  // stilts (4-6 posts)
  for (const [sx, sz] of [[-hw + 0.3, -hd + 0.3], [hw - 0.3, -hd + 0.3], [-hw + 0.3, hd - 0.3], [hw - 0.3, hd - 0.3], [0, -hd + 0.3], [0, hd - 0.3]] as const) {
    b.add(new THREE.CylinderGeometry(0.09, 0.11, stiltH, 8), woodDark, m.clone().multiply(new THREE.Matrix4().makeTranslation(sx, stiltH / 2, sz)));
  }
  // floor slab + walls + gable roof
  b.add(boxGeo(V(-hw, floorY, -hd), V(hw, floorY + 0.18, hd)), wood, m);
  b.add(boxGeo(V(-hw, floorY + 0.18, -hd), V(hw, floorY + wallH, hd), 4), wallM, m);
  b.add(tri(V(-hw, floorY + wallH, -hd), V(-hw, floorY + wallH, hd), V(-hw, floorY + wallH + rh, 0)), wallM, m);
  b.add(tri(V(hw, floorY + wallH, hd), V(hw, floorY + wallH, -hd), V(hw, floorY + wallH + rh, 0)), wallM, m);
  const o = 0.35;
  b.add(quad(V(-hw - o, floorY + wallH - 0.2, hd + o), V(hw + o, floorY + wallH - 0.2, hd + o), V(hw + o, floorY + wallH + rh, 0), V(-hw - o, floorY + wallH + rh, 0)), roofM, m);
  b.add(quad(V(hw + o, floorY + wallH - 0.2, -hd - o), V(-hw - o, floorY + wallH - 0.2, -hd - o), V(-hw - o, floorY + wallH + rh, 0), V(hw + o, floorY + wallH + rh, 0)), roofM, m);
  // ladder up to the door (front, +z)
  for (let i = 0; i < 4; i++) {
    b.add(boxGeo(V(-0.25, 0.15 + i * 0.4, hd + 0.35), V(0.25, 0.25 + i * 0.4, hd + 0.5)), woodDark, m);
  }
  b.add(boxGeo(V(-0.32, 0, hd + 0.42), V(-0.22, floorY + 0.2, hd + 0.42)), woodDark, m);
  b.add(boxGeo(V(0.22, 0, hd + 0.42), V(0.32, floorY + 0.2, hd + 0.42)), woodDark, m);
  // door + window shutters (dark inset boxes on the front wall)
  b.add(boxGeo(V(-0.45, floorY + 0.2, hd - 0.02), V(0.45, floorY + 1.9, hd + 0.06)), woodDark, m);
  b.add(boxGeo(V(-hw + 0.5, floorY + 1.0, hd - 0.02), V(-hw + 1.3, floorY + 1.8, hd + 0.06)), woodDark, m);
  b.add(boxGeo(V(hw - 1.3, floorY + 1.0, hd - 0.02), V(hw - 0.5, floorY + 1.8, hd + 0.06)), woodDark, m);
};

/** a cannon: barrel + carriage + 2 wheels, facing +x by default */
const cannonGroup = (x: number, z: number, yaw: number): THREE.Group => {
  const g = new THREE.Group();
  const iron = lam("tuIron", () => ({ color: "#3a3a44" }));
  const wood = lam("tuCannonWood", () => ({ color: "#6a4a2a" }));
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 2.2, 12), iron);
  barrel.rotation.z = Math.PI / 2 - 0.12;
  barrel.position.set(0.3, 0.75, 0);
  barrel.castShadow = true;
  g.add(barrel);
  const carriage = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.5, 0.5), wood);
  carriage.position.set(-0.2, 0.45, 0);
  g.add(carriage);
  for (const s of [-1, 1] as const) {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.12, 12), wood);
    wheel.rotation.x = Math.PI / 2;
    wheel.position.set(0, 0.45, s * 0.35);
    g.add(wheel);
  }
  g.position.set(x, 0, z);
  g.rotation.y = yaw;
  return g;
};

/** seized spice sacks piled by the gate, west of the wall (S2: "They seized
 *  the spices") — burlap sacks + one open sack spilling dark nutmeg; the Dutch
 *  column marches past them in S2b/S5a. AABB in check-clearance.py: SACKS. */
const spiceSacks = (x: number, z: number): THREE.Group => {
  const g = new THREE.Group();
  const burlap = lam("tuBurlap", () => ({ color: "#8a6a42" }));
  const burlap2 = lam("tuBurlap2", () => ({ color: "#6e5232" }));
  const nutmeg = lam("tuNutmeg", () => ({ color: "#4a2c18" }));
  const spots: [number, number, number, number][] = [
    [0, 0, 0.55, 0], [0.7, 0.25, 0.5, 1], [-0.6, 0.3, 0.48, 1], [0.15, -0.55, 0.5, 0], [0.35, 0.6, 0.42, 0],
  ];
  for (const [dx, dz, r, m] of spots) {
    const s = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), m === 0 ? burlap : burlap2);
    s.scale.y = 0.62; s.position.set(dx, r * 0.62, dz); s.castShadow = true; g.add(s);
  }
  const mound = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), nutmeg);
  mound.scale.y = 0.45; mound.position.set(0.9, 0.14, -0.5); g.add(mound);
  g.position.set(x, 0, z);
  return g;
};

/** the Dutch flag (red-white-blue horizontal) on a pole; returns the group
 *  AND the flag mesh so world.ts can slide the flag down the pole in S6 */
const flagGroup = (x: number, z: number): { group: THREE.Group; flag: THREE.Mesh } => {
  const g = new THREE.Group();
  const poleM = lam("tuFlagPole", () => ({ color: "#5a4632" }));
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 9, 8), poleM);
  pole.position.set(0, 4.5, 0);
  g.add(pole);
  const tex = ctex("dutchFlag", 256, 160, (gr) => {
    gr.fillStyle = "#ae1c28"; gr.fillRect(0, 0, 256, 54);
    gr.fillStyle = "#f4f0e6"; gr.fillRect(0, 54, 256, 53);
    gr.fillStyle = "#21468b"; gr.fillRect(0, 107, 256, 53);
  });
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.5, 12, 6),
    new THREE.MeshLambertMaterial({ map: tex, side: THREE.DoubleSide })); // segmented: world.ts waves it
  flag.position.set(1.25, 8.1, 0);
  g.add(flag);
  g.position.set(x, 0, z);
  return { group: g, flag };
};

/** a kora-kora war canoe (Maluku): long narrow hull, outriggers both sides,
 *  high curved bow/stern, one big sail — from referensi/kora-kora.jpg */
const koraKoraGroup = (x: number, z: number, yaw: number): THREE.Group => {
  const g = new THREE.Group();
  const hullM = lam("kkHull", () => ({ color: "#6a4a2a" }));
  const hullDark = lam("kkHullDark", () => ({ color: "#4a3220" }));
  const sailM = lam("kkSail", () => ({ color: "#e8ddc2", side: THREE.DoubleSide }));
  // hull: long narrow box, slightly tapered by a second smaller box on top
  const hull = new THREE.Mesh(new THREE.BoxGeometry(12, 0.7, 1.1), hullM);
  hull.position.set(0, 0.45, 0);
  hull.castShadow = true;
  g.add(hull);
  const rim = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.25, 1.25), hullDark);
  rim.position.set(0, 0.85, 0);
  g.add(rim);
  // bow + stern curving up (rotated boxes)
  for (const s of [-1, 1] as const) {
    const tip = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.5, 0.7), hullM);
    tip.position.set(s * 6.6, 1.1, 0);
    tip.rotation.z = s * 0.6;
    g.add(tip);
    const curl = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.6, 8), hullDark);
    curl.rotation.x = Math.PI / 2;
    curl.position.set(s * 7.5, 1.75, 0);
    g.add(curl);
  }
  // outriggers: two thin floats + 3 cross beams
  for (const s of [-1, 1] as const) {
    const float = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 12, 8), hullDark);
    float.rotation.z = Math.PI / 2;
    float.position.set(0, 0.25, s * 2.4);
    g.add(float);
  }
  for (const bx of [-4, 0, 4] as const) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 5.4), hullDark);
    beam.position.set(bx, 0.75, 0);
    g.add(beam);
  }
  // mast + big triangular sail
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 7, 8), hullDark);
  mast.position.set(-0.5, 4.2, 0);
  g.add(mast);
  const sailGeo = new THREE.BufferGeometry();
  sailGeo.setAttribute("position", new THREE.Float32BufferAttribute([-0.5, 7.4, 0, -0.5, 1.2, 0, 4.5, 1.2, 0], 3));
  sailGeo.setAttribute("uv", new THREE.Float32BufferAttribute([0.5, 1, 0.5, 0, 1, 0], 2));
  sailGeo.computeVertexNormals();
  const sail = new THREE.Mesh(sailGeo, sailM);
  sail.castShadow = true;
  g.add(sail);
  g.position.set(x, 0, z);
  g.rotation.y = yaw;
  return g;
};

/** a Dutch 3-mast sailing ship in the bay (S2 background) */
const dutchShipGroup = (x: number, z: number, yaw: number): THREE.Group => {
  const g = new THREE.Group();
  const hullM = lam("dsHull", () => ({ color: "#4a3220" }));
  const deckM = lam("dsDeck", () => ({ color: "#8a6a44" }));
  const sailM = lam("dsSail", () => ({ color: "#f4f0e6", side: THREE.DoubleSide }));
  const hull = new THREE.Mesh(new THREE.BoxGeometry(10, 2, 3), hullM);
  hull.position.set(0, 1.0, 0);
  hull.castShadow = true;
  g.add(hull);
  const deck = new THREE.Mesh(new THREE.BoxGeometry(9.4, 0.2, 2.6), deckM);
  deck.position.set(0, 2.05, 0);
  g.add(deck);
  for (const s of [-1, 1] as const) {
    const tip = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.2, 2.6), hullM);
    tip.position.set(s * 5.2, 1.8, 0);
    tip.rotation.z = -s * 0.35;
    g.add(tip);
  }
  for (const [mx, mh] of [[-3, 11], [0, 13], [3.2, 10]] as const) {
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, mh, 8), hullM);
    mast.position.set(mx, 2 + mh / 2, 0);
    g.add(mast);
    const sail = new THREE.Mesh(new THREE.PlaneGeometry(3.2, mh * 0.55), sailM);
    sail.position.set(mx, 2 + mh * 0.62, 0.1);
    sail.castShadow = true;
    g.add(sail);
  }
  g.position.set(x, 0, z);
  g.rotation.y = yaw;
  return g;
};

/** the gallows before Fort Victoria (S8): two posts + crossbeam + a short
 *  rope end. Pattimura stands 2 m WEST of it (at x=138), never under the rope. */
const gallowsGroup = (x: number, z: number): THREE.Group => {
  const g = new THREE.Group();
  const wood = lam("gaWood", () => ({ color: "#5a4632" }));
  const ropeM = lam("gaRope", () => ({ color: "#c8b898" }));
  for (const s of [-1, 1] as const) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.28, 3.6, 0.28), wood);
    post.position.set(0, 1.8, s * 1.2);
    post.castShadow = true;
    g.add(post);
  }
  const beam = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.28, 3.0), wood);
  beam.position.set(0, 3.55, 0);
  g.add(beam);
  const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.8, 6), ropeM);
  rope.position.set(0, 3.05, 0.6);
  g.add(rope);
  g.position.set(x, 0, z);
  return g;
};

/** the Rp 1.000 banknote board (S9 close-up): red-orange note, "1000" big,
 *  "BANK INDONESIA", and Pattimura's portrait (red destar) in a circle */
const banknoteGroup = (): THREE.Group => {
  const g = new THREE.Group();
  const tex = ctex("rp1000", 512, 256, (gr) => {
    gr.fillStyle = "#c8323a"; gr.fillRect(0, 0, 512, 256);
    gr.fillStyle = "#e8a34a"; gr.fillRect(16, 16, 480, 224);
    gr.strokeStyle = "#f4f0e6"; gr.lineWidth = 6; gr.strokeRect(26, 26, 460, 204);
    gr.fillStyle = "#7a1f1f"; gr.textAlign = "center";
    gr.font = "900 34px Arial"; gr.fillText("BANK INDONESIA", 300, 70);
    gr.font = "900 92px Arial"; gr.fillText("1000", 300, 165);
    gr.font = "700 28px Arial"; gr.fillText("SERIBU RUPIAH", 300, 205);
    // portrait: Pattimura's face — skin circle, red destar, eyes, smile
    gr.fillStyle = "#f4f0e6"; gr.beginPath(); gr.arc(105, 128, 72, 0, Math.PI * 2); gr.fill();
    gr.strokeStyle = "#7a1f1f"; gr.lineWidth = 4; gr.stroke();
    gr.fillStyle = "#c98a5e"; gr.beginPath(); gr.arc(105, 138, 48, 0, Math.PI * 2); gr.fill();
    gr.fillStyle = "#c8323a"; gr.beginPath(); gr.arc(105, 108, 48, Math.PI, 0); gr.fill(); // destar
    gr.fillRect(57, 100, 96, 12);
    gr.fillStyle = "#2a2018";
    gr.beginPath(); gr.arc(88, 138, 5, 0, Math.PI * 2); gr.fill();
    gr.beginPath(); gr.arc(122, 138, 5, 0, Math.PI * 2); gr.fill();
    gr.strokeStyle = "#2a2018"; gr.lineWidth = 4; gr.beginPath(); gr.arc(105, 152, 16, 0.15 * Math.PI, 0.85 * Math.PI); gr.stroke();
  });
  const panel = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.6, 0.1),
    new THREE.MeshLambertMaterial({ map: tex }));
  panel.position.set(0, 1.7, 0);
  panel.castShadow = true;
  g.add(panel);
  const postM = lam("bnPost", () => ({ color: "#4a4a52" }));
  for (const s of [-1, 1] as const) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 1.7, 8), postM);
    post.position.set(s * 1.2, 0.85, 0);
    g.add(post);
  }
  g.position.set(-62, 0, 2);
  g.rotation.y = 0.7; // faces the S9b camera (south-east)
  g.visible = false;
  return g;
};

/** the Maluku map on an easel (S7): sea + 4 islands; island glow fx in cast.ts
 *  sit at the matching world spots (u,v -> z = 11.25+u*1.5, y = 0.6+v*1.1):
 *  Haruku (0.65,0.55) Nusalaut (0.8,0.4) Ambon (0.45,0.6) Seram (0.2,0.35) */
const mapEaselGroup = (): THREE.Group => {
  const g = new THREE.Group();
  const tex = ctex("malukuMap", 256, 192, (gr) => {
    gr.fillStyle = "#7fb8d8"; gr.fillRect(0, 0, 256, 192); // sea
    gr.fillStyle = "#4c9a37"; // islands (green blobs)
    const isl = (u: number, v: number, rx: number, ry: number, label: string) => {
      const x = u * 256, y = (1 - v) * 192;
      gr.beginPath(); gr.ellipse(x, y, rx, ry, 0.4, 0, Math.PI * 2); gr.fill();
      gr.fillStyle = "#2a2a30"; gr.font = "700 13px Arial"; gr.textAlign = "center";
      gr.fillText(label, x, y - ry - 4);
      gr.fillStyle = "#4c9a37";
    };
    isl(0.65, 0.55, 12, 8, "Haruku");
    isl(0.8, 0.4, 10, 7, "Nusalaut");
    isl(0.45, 0.6, 16, 11, "Ambon");
    isl(0.2, 0.35, 26, 14, "Seram");
    gr.fillStyle = "#2a2a30"; gr.font = "900 18px Arial"; gr.textAlign = "center";
    gr.fillText("MALUKU 1817", 128, 22);
  });
  const board = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.1, 0.06),
    new THREE.MeshLambertMaterial({ map: tex }));
  board.position.set(0, 1.15, 0);
  board.rotation.x = -0.12;
  board.castShadow = true;
  g.add(board);
  const legM = lam("mpLeg", () => ({ color: "#5a3b2a" }));
  for (const s of [-1, 1] as const) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.2, 0.07), legM);
    leg.position.set(s * 0.55, 0.55, 0);
    leg.rotation.z = s * 0.18;
    g.add(leg);
  }
  g.position.set(30, 0, 12);
  g.rotation.y = -Math.PI / 2; // faces west, toward the S7b/S7c cameras
  g.visible = false;
  return g;
};

/** the modern street sign "JALAN PATTIMURA" (readable in S9) */
const streetSignGroup = (): THREE.Group => {
  const g = new THREE.Group();
  const tex = ctex("streetPattimura", 512, 192, (gr) => {
    gr.fillStyle = "#1a6a3a"; gr.fillRect(0, 0, 512, 192);
    gr.strokeStyle = "#f4f0e6"; gr.lineWidth = 8; gr.strokeRect(10, 10, 492, 172);
    gr.fillStyle = "#f4f0e6"; gr.textAlign = "center";
    gr.font = "900 64px Arial"; gr.fillText("JALAN", 256, 78);
    gr.font = "900 56px Arial"; gr.fillText("PATTIMURA", 256, 148);
  });
  const panel = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.3, 0.1),
    new THREE.MeshLambertMaterial({ map: tex }));
  panel.position.set(0, 3.1, 0);
  panel.castShadow = true;
  g.add(panel);
  const postM = lam("tuSignPost", () => ({ color: "#4a4a52" }));
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 3.1, 8), postM);
  post.position.set(0, 1.55, 0);
  g.add(post);
  g.position.set(SIGN_X, 0, 6);
  g.rotation.y = 0.35;
  g.visible = false;
  return g;
};

// ---------------- REAL GRASS — bilah rumput asli (Kondo 5 Des 2026 ~01:43 WIB,
// "RUMPUT HARUS TERLIHAT RUMPUT ASLI PALING ASLI DAN REALISTIS", DIPERKETAT di
// skill): tiap bilah melengkung sedikit + ujung meruncing (bukan kerucut /
// segitiga hijau polos), variasi warna PER BILAH (hijau muda / hijau tua /
// kuning kehijauan — 3 material terpisah, bukan satu warna per rumpun), tanah
// terlihat di sela-sela rumpun (rumpun tersebar, bukan karpet penuh), goyangan
// angin halus dan pelan lewat vertex shader (uTime, amplitudo 3 cm di ujung,
// frekuensi 0,7 rad/dtk — bukan getar; dasar bilah diam di tanah).
// Bilah = PlaneGeometry yang diruncingkan + dilengkungkan, digabung lewat
// Batch (3 mesh gabungan, bukan ribuan draw call). Cek wajib: still rumput
// vs foto rumput asli side-by-side sebelum render final.
/** one grass blade: 5,5 cm wide, 1 m tall unit, tapered to a point + curved */
const bladeGeo = (() => {
  let g: THREE.BufferGeometry | null = null;
  return (): THREE.BufferGeometry => {
    if (g) return g;
    g = new THREE.PlaneGeometry(0.055, 1, 1, 3).translate(0, 0.5, 0);
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i); // y = t: 0 base .. 1 tip
      p.setX(i, x * (1 - 0.92 * y) + 0.03 * y * y);
      p.setZ(i, 0.09 * y * y); // gentle curve, tip leans forward
    }
    g.computeVertexNormals();
    return g;
  };
})();
/** per-blade colour variation: 3 two-tone Lambert materials + wind sway.
 *  onBeforeCompile CHAINS onto twoTone's (keeps the two-tone light); the
 *  cache key gets a grass suffix so the wind program never collides. */
const GRASS_BLADE_COLS = ["#7cb84e", "#5f9c3d", "#a9bf4e"]; // muda / tua / kuning kehijauan
const grassBladeMats: THREE.MeshLambertMaterial[] = GRASS_BLADE_COLS.map((c, i) => {
  const m = twoTone(new THREE.MeshLambertMaterial({ color: c, side: THREE.DoubleSide }));
  const prev = m.onBeforeCompile;
  m.onBeforeCompile = (sh, renderer) => {
    prev?.(sh, renderer);
    sh.uniforms.uTime = { value: 0 };
    (m.userData as Record<string, unknown>).shader = sh;
    sh.vertexShader = "uniform float uTime;\n" + sh.vertexShader.replace(
      "#include <begin_vertex>",
      `#include <begin_vertex>
{
  float gH = smoothstep(0.0, 0.45, transformed.y);
  float gPh = transformed.x * 0.35 + transformed.z * 0.27;
  float gSw = sin(uTime * 0.7 + gPh) * 0.03 * gH;
  transformed.x += gSw;
  transformed.z += gSw * 0.6;
}`);
  };
  m.customProgramCacheKey = () => "twoTone5_1_grassWind" + i;
  return m;
});
/** one grass tuft: 8-11 blades, random yaw / lean / height (0,22-0,48 m) /
 *  width / colour, clumped in a 0,26 m radius with bare soil around it */
const addGrassTuft = (b: Batch, x: number, z: number, seed: number) => {
  const r = rng(Math.abs(Math.floor(seed)) % 200000 + 7);
  const n = 8 + Math.floor(r() * 4);
  for (let k = 0; k < n; k++) {
    const a = r() * Math.PI * 2, d = r() * 0.26;
    const px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d;
    const h = 0.22 + r() * 0.26;
    const yaw = r() * Math.PI * 2;
    const tilt = 0.05 + r() * 0.14, tiltDir = r() * Math.PI * 2;
    const q = new THREE.Quaternion().setFromEuler(
      new THREE.Euler(Math.sin(tiltDir) * tilt, yaw, Math.cos(tiltDir) * tilt));
    const w = 0.8 + r() * 0.5;
    const mat = grassBladeMats[Math.floor(r() * grassBladeMats.length)];
    b.add(bladeGeo(), mat, new THREE.Matrix4().compose(V(px, 0.02, pz), q, V(w, h, 1)));
  }
};

/** build the whole static Pattimura world. Returns the per-frame animated pieces:
 *  the Dutch flag (+ its mesh, for the S6 lowering), the street sign + banknote
 *  (S9 only), the map easel (S7 only), and the two gate doors (fall at f661). */
export const buildPattimura = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []): PattimuraSet => {
  // DEMO 10 s — village blacksmith's smithy (Japan 1843, golden hour).
  // Open timber shed at the origin + village green around it (HARUS BANYAK:
  // 6 houses, ~24 trees, ~24 bushes, ~14 rocks, ~120 real grass tufts).
  // Reuses the template helpers (house, addVeg, addGrassTuft, lam, boxGeo).
  const b = new Batch(), r = rng(80);
  sight = rays;
  void kit;
  const grassM = lam("dmGrass", () => ({ map: grass() }));
  const dirtM = lam("dmDirt", () => ({ map: gravel() }));
  const wallM = lam("dmWall", () => ({ map: plaster() }));
  const stoneM = lam("dmStone", () => ({ color: "#b7b4ad" }));
  const woodM = lam("dmWood", () => ({ color: "#8a6a44" }));
  const woodDark = lam("dmWoodDark", () => ({ color: "#5a4632" }));
  const roofM = lam("dmRoof", () => ({ color: "#7a5a34" })); // thatch/wood roof
  const steelM = lam("dmSteel", () => ({ color: "#3a3d42" }));
  const steelLight = lam("dmSteelLight", () => ({ color: "#6a6e75" }));

  // ---- ground: village grass + dirt smithy yard (raised 0.06: no z-fight) ----
  b.add(boxGeo(V(-32, -0.5, -26), V(32, 0, 26), 12), grassM);
  b.add(boxGeo(V(-6, 0, -1), V(5, 0.06, 9), 10), dirtM); // smithy yard
  b.add(boxGeo(V(-2, 0.06, 8), V(2, 0.1, 16), 4), dirtM); // path to the village

  // ---- smithy shed: timber posts + sloped roof, north wood wall (with a
  // window gap for the god rays), west stone wall; south + east OPEN so the
  // village green reads behind/around the smith in the wide shot ----
  const postGeo = new THREE.CylinderGeometry(0.11, 0.13, 3.2, 8);
  for (const [px, pz] of [[-5, -4.5], [4, -4.5], [-5, 2], [4, 2], [-0.5, -4.5], [-0.5, 2]] as const) {
    b.add(postGeo, woodDark, new THREE.Matrix4().makeTranslation(px, 1.6, pz));
  }
  // roof: two sloped slabs meeting at a ridge (y 3.6) running east-west
  const roofSlab = (x0: number, x1: number, z0: number, z1: number, y0: number, y1: number) => {
    const g = new THREE.BoxGeometry(x1 - x0, 0.14, Math.hypot(z1 - z0, y1 - y0));
    const m = new THREE.Matrix4().makeRotationX(Math.atan2(y1 - y0, z1 - z0));
    m.setPosition((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    b.add(g, roofM, m);
  };
  roofSlab(-5.6, 4.6, -5.2, -1.2, 3.0, 3.6); // north slope
  roofSlab(-5.6, 4.6, -1.2, 2.8, 3.6, 3.0); // south slope
  b.add(boxGeo(V(-5.4, 3.0, -1.35), V(4.4, 3.7, -1.05)), woodDark); // ridge beam
  // north wall (wood planks) with a WINDOW GAP x -1..1.5, y 1.2..2.4 — the
  // golden sun shines through it (god-ray cones in world.ts follow the look
  // point; the window is the story reason for the beam).
  b.add(boxGeo(V(-5, 0, -4.6), V(-1, 3.0, -4.4)), woodM);
  b.add(boxGeo(V(1.5, 0, -4.6), V(4, 3.0, -4.4)), woodM);
  b.add(boxGeo(V(-1, 0, -4.6), V(1.5, 1.2, -4.4)), woodM);
  b.add(boxGeo(V(-1, 2.4, -4.6), V(1.5, 3.0, -4.4)), woodM);
  b.add(boxGeo(V(-1.15, 1.1, -4.65), V(1.65, 1.3, -4.35)), woodDark); // sill
  b.add(boxGeo(V(-1.15, 2.3, -4.65), V(1.65, 2.5, -4.35)), woodDark); // lintel
  // west wall: stone (plastered, like the village houses)
  b.add(boxGeo(V(-5.2, 0, -4.6), V(-5.0, 3.0, 2.0)), wallM);
  b.add(boxGeo(V(-5.2, 3.0, -4.6), V(-5.0, 3.3, 2.0)), stoneM);

  // ---- stone forge (-3.2, 0, -2.5): base + fire mouth (HDR emissive) +
  // chimney through the roof; coals glow inside ----
  b.add(boxGeo(V(-4.0, 0, -3.1), V(-2.4, 1.1, -1.9)), stoneM);
  b.add(boxGeo(V(-4.05, 1.1, -3.15), V(-2.35, 1.3, -1.85)), stoneM); // cap slab
  b.add(boxGeo(V(-3.7, 1.3, -3.4), V(-2.7, 3.4, -2.4)), stoneM); // chimney
  const fire = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.55, 0.1),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(3.0, 1.3, 0.35) }));
  fire.position.set(-3.2, 0.75, -1.86); // fire mouth, facing the smith (+z)
  root.add(fire);
  const fireGlow = new THREE.Mesh(new THREE.SphereGeometry(0.7, 12, 8),
    new THREE.MeshBasicMaterial({ color: "#ff9a3a", transparent: true, opacity: 0.25, blending: THREE.AdditiveBlending, depthWrite: false }));
  fireGlow.position.set(-3.2, 0.8, -1.7);
  root.add(fireGlow);
  for (let i = 0; i < 5; i++) { // glowing coals in the mouth
    const coal = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.12),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 0.7, 0.15) }));
    coal.position.set(-3.55 + (i % 3) * 0.32, 0.45 + Math.floor(i / 3) * 0.14, -1.95);
    root.add(coal);
  }

  // ---- anvil (0.4, 0, 0.3): base + waist + top; the GLOWING STEEL BAR on
  // top is emissive HDR (2.2,0.55,0.12) so it blooms at threshold 1.0 ----
  b.add(boxGeo(V(0.15, 0, 0.1), V(0.65, 0.25, 0.5)), steelM); // base
  b.add(boxGeo(V(0.28, 0.25, 0.2), V(0.52, 0.55, 0.4)), steelM); // waist
  b.add(boxGeo(V(-0.05, 0.55, 0.15), V(0.85, 0.73, 0.45)), steelLight); // top
  // V2 FIX (parent 5 Des 2026 ~19:42 WIB): v1 bar (2.2,0.55,0.12) rendered
  // PALE CREAM — ACES washed it into a wooden-plank look, not glowing steel.
  // Hotter + more saturated HDR orange (3.2,1.1,0.18) so it survives ACES as
  // bright orange and stays above the bloom-1.0 threshold.
  const steel = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.06, 0.12),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 1.1, 0.18) }));
  steel.position.set(0.4, 0.76, 0.3); // glowing bar on the anvil — strike point
  root.add(steel);
  // V2 FIX: v1 glow shell (r 0.32, opacity 0.2) rendered as a big flat warm glow
  // DOME filling half the macro frame. Now r 0.18, opacity 0.12 — a small
  // halo hugging the bar, not a stain on the wall.
  const steelGlow = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8),
    new THREE.MeshBasicMaterial({ color: "#ff7a2a", transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false }));
  steelGlow.position.set(0.4, 0.78, 0.3);
  root.add(steelGlow);

  // ---- workbench east (2.5, 0, -2) + tools on top; quench barrel + bellows ----
  b.add(boxGeo(V(1.9, 0.85, -2.4), V(3.1, 0.95, -1.6)), woodM); // bench top
  for (const [lx, lz] of [[2.0, -2.3], [3.0, -2.3], [2.0, -1.7], [3.0, -1.7]] as const)
    b.add(boxGeo(V(lx - 0.06, 0, lz - 0.06), V(lx + 0.06, 0.85, lz + 0.06)), woodDark);
  // small tools on the bench: spare hammer + tongs (boxes, steel + wood)
  b.add(boxGeo(V(2.2, 0.95, -2.2), V(2.3, 1.05, -1.9)), woodDark);
  b.add(boxGeo(V(2.2, 0.95, -1.95), V(2.45, 1.05, -1.85)), steelM);
  b.add(boxGeo(V(2.7, 0.95, -2.1), V(2.78, 1.0, -1.8)), steelM);
  b.add(boxGeo(V(2.82, 0.95, -2.1), V(2.9, 1.0, -1.8)), steelM);
  // quench barrel (water) by the anvil + bellows by the forge
  b.add(new THREE.CylinderGeometry(0.42, 0.42, 0.9, 12), woodM, new THREE.Matrix4().makeTranslation(1.7, 0.45, 1.3));
  b.add(new THREE.CylinderGeometry(0.38, 0.38, 0.06, 12), lam("dmWater", () => ({ color: "#3a6a8a" })), new THREE.Matrix4().makeTranslation(1.7, 0.88, 1.3));
  b.add(boxGeo(V(-2.1, 0.1, -1.2), V(-1.5, 0.5, -0.6)), woodM); // bellows body
  b.add(boxGeo(V(-2.0, 0.5, -1.1), V(-1.6, 0.6, -0.7)), woodDark); // bellows handle

  // ---- tool wall (north, z=-4.3): 8 hanging tools — hammers, tongs, saw ----
  // V2 FIX (parent 5 Des 2026 ~19:42 WIB): v1 tools floated 8-12 cm in front
  // of the north wall (z -4.32 vs wall face -4.4) and read as a dark "T"
  // hovering in mid-air. Now flush (2 cm proud, z -4.42..-4.38) and hung on
  // a visible wooden rail so they read as HANGING on the wall.
  // tool rail in TWO segments — it must NOT cross the window gap (x -1..1.5)
  b.add(boxGeo(V(-4.6, 1.55, -4.44), V(-1.1, 1.68, -4.38)), woodDark);
  b.add(boxGeo(V(1.6, 1.55, -4.44), V(4.0, 1.68, -4.38)), woodDark);
  const hangTool = (x: number, y: number, kind: number) => {
    if (kind === 0) { // hammer: handle + head
      b.add(boxGeo(V(x - 0.03, y - 0.35, -4.42), V(x + 0.03, y + 0.25, -4.38)), woodDark);
      b.add(boxGeo(V(x - 0.14, y + 0.25, -4.42), V(x + 0.14, y + 0.4, -4.38)), steelM);
    } else if (kind === 1) { // tongs: two thin bars
      b.add(boxGeo(V(x - 0.08, y - 0.3, -4.42), V(x - 0.03, y + 0.3, -4.38)), steelM);
      b.add(boxGeo(V(x + 0.03, y - 0.3, -4.42), V(x + 0.08, y + 0.3, -4.38)), steelM);
    } else { // saw: blade + handle
      b.add(boxGeo(V(x - 0.25, y - 0.05, -4.42), V(x + 0.2, y + 0.12, -4.38)), steelLight);
      b.add(boxGeo(V(x + 0.2, y - 0.08, -4.42), V(x + 0.3, y + 0.15, -4.38)), woodDark);
    }
  };
  [[-4.2, 1.9, 0], [-3.4, 1.7, 1], [-2.6, 2.0, 0], [-0.2, 1.8, 2], [0.6, 2.0, 0],
   [2.2, 1.8, 1], [3.0, 2.0, 0], [3.7, 1.7, 2]].forEach(([x, y, k]) => hangTool(x, y, k));
  // horseshoes on the wall + a stack of steel bars by the bench
  for (let i = 0; i < 4; i++)
    b.add(new THREE.TorusGeometry(0.09, 0.025, 6, 12, Math.PI), steelM,
      new THREE.Matrix4().makeTranslation(-4.4 + i * 0.3, 1.2, -4.39));
  for (let i = 0; i < 5; i++)
    b.add(boxGeo(V(3.4, 0.06 + i * 0.07, -3.0), V(3.9, 0.12 + i * 0.07, -2.85)), steelM);

  // ---- village houses (HARUS BANYAK): 6 timber houses around the green ----
  const houses: [number, number, number, number, number, number][] = [
    [-11, 8, 0.3, 7, 5, 3.2], [-14, -7, -0.2, 6, 5, 3.0], [10, 9, -0.3, 7, 5, 3.2],
    [13, -5, 0.15, 6, 5, 3.0], [8, -13, 0.2, 7, 5, 3.4], [-9, -14, -0.15, 6, 5, 3.0],
  ];
  houses.forEach(([x, z, yaw, w, d, h], i) => house(b, x, z, yaw, w, d, h, i));

  // ---- trees + bushes + rocks (HARUS BANYAK) ----
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2 + 0.2, d = 17 + r() * 9;
    addVeg(b, "fat", Math.cos(a) * d, 0, Math.sin(a) * d * 0.8, 4 + r() * 3, 200 + i);
  }
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + 0.7, d = 14 + r() * 8;
    addVeg(b, "tall", Math.cos(a) * d, 0, Math.sin(a) * d * 0.8, 5 + r() * 3, 300 + i);
  }
  for (let i = 0; i < 24; i++) {
    const x = -28 + r() * 56, z = (r() < 0.5 ? -1 : 1) * (10 + r() * 14);
    addVeg(b, "bush", x, 0.06, z, 0.7 + r() * 0.7, 400 + i);
  }
  const rockM = lam("dmRock", () => ({ color: "#8a7a68" }));
  for (let i = 0; i < 14; i++) {
    const x = -24 + r() * 48, z = (r() < 0.5 ? -1 : 1) * (9 + r() * 14);
    const s = 0.4 + r() * 1.0;
    b.add(new THREE.SphereGeometry(1, 9, 7), rockM,
      new THREE.Matrix4().compose(V(x, s * 0.25, z), new THREE.Quaternion(), V(s, s * 0.6, s)));
  }

  // ---- REAL GRASS tufts (bilah 3D, variasi warna per bilah, tanah di sela) ----
  {
    const patches: [number, number, number, number, number][] = [
      [-30, -7, -24, 24, 45],  // west green
      [6, 30, -24, 24, 45],    // east green
      [-30, 30, -24, -6, 30],  // north green (behind the shed)
      [-30, 30, 10, 24, 25],   // south green (in front of the yard)
    ];
    let placed = 0;
    for (const [x0, x1, z0, z1, count] of patches) {
      for (let i = 0; i < count; i++) {
        const x = x0 + r() * (x1 - x0), z = z0 + r() * (z1 - z0);
        if (x > -6 && x < 5 && z > -1 && z < 9) continue; // dirt yard
        if (inTheWay(x - 0.3, x + 0.3, 0, 0.5, z - 0.3, z + 0.3)) continue;
        addGrassTuft(b, x, z, x * 131.7 + z * 57.3 + placed * 17.1);
        placed++;
      }
    }
  }
  // verge tufts between the wide camera and the smithy (parallax foreground)
  for (let i = 0; i < 16; i++) {
    const x = -3 + i * 0.45 + (r() - 0.5) * 0.3, z = 5.5 + r() * 1.5;
    if (inTheWay(x - 0.3, x + 0.3, 0, 0.5, z - 0.3, z + 0.3)) continue;
    addGrassTuft(b, x, z, x * 131.7 + z * 57.3 + i * 17.1);
  }

  b.build(root);
  // ---- compat dummies (world.ts expects these fields; the demo has no flag,
  // gate, sign, banknote, map or torches — empty groups, never added to the
  // scene, so world.ts toggling their visibility is harmless) ----
  const flag = new THREE.Group();
  const flagMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.5),
    lam("dmFlagDummy", () => ({ color: "#c8323a" })));
  const streetSign = new THREE.Group();
  const banknote = new THREE.Group();
  const mapEasel = new THREE.Group();
  const gateLeft = new THREE.Group();
  const gateRight = new THREE.Group();
  const torches = new THREE.Group();
  sight = [];
  return { flag, flagMesh, streetSign, banknote, mapEasel, gateLeft, gateRight, grassMats: grassBladeMats, torches };
};

// ---------------- Life In The Future (Video 81) ----------------
/** window-grid texture for skyline towers (lit windows on a coloured facade). */
const windowTex = (key: string, base: string, lit: string) => ctex(key, 256, 512, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 256, 512);
  for (let row = 0; row < 16; row++) for (let col = 0; col < 8; col++) {
    const on = r() < 0.55;
    g.fillStyle = on ? lit : "rgba(20,24,34,0.85)";
    g.fillRect(14 + col * 30, 16 + row * 30, 18, 20);
  }
});
/** one skyline tower: textured box + roof slab + (NY) spire antenna. */
const skyTower = (b: Batch, x: number, z: number, w: number, d: number, h: number, base: string, lit: string, spire: boolean) => {
  const m = lam("ftTower" + base.replace("#", ""), () => ({ map: windowTex("ftWin" + base.replace("#", ""), base, lit) }));
  const roofM = lam("ftRoof", () => ({ color: "#3a3230" }));
  b.add(boxGeo(V(x - w / 2, 0, z - d / 2), V(x + w / 2, h, z + d / 2), 1), m);
  b.add(boxGeo(V(x - w / 2 - 0.2, h, z - d / 2 - 0.2), V(x + w / 2 + 0.2, h + 0.4, z + d / 2 + 0.2)), roofM);
  if (spire) {
    const steel = lam("ftSteel", () => ({ color: "#4a4a52" }));
    b.add(new THREE.CylinderGeometry(0.12, 0.3, 3.2, 8), steel, new THREE.Matrix4().makeTranslation(x, h + 1.8, z));
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(2.5, 0.6, 0.4) }));
    tip.position.set(x, h + 3.5, z);
    // tip is added to root by the caller via b? No — Batch only; use a static
    // glow box instead (merged): a small bright box at the spire tip.
    b.add(new THREE.BoxGeometry(0.3, 0.3, 0.3), lam("ftTip", () => ({ color: "#ff5040" })), new THREE.Matrix4().makeTranslation(x, h + 3.5, z));
    void tip;
  }
};
/** one teleport pod: steel base + glass cylinder (open front, south) + top
 *  ring + glowing blue scan ring (HDR, blooms at threshold 1.0) + sign plate
 *  with the city name (world signage, like the original's NEW YORK / TOKYO). */
const pod = (root: THREE.Object3D, b: Batch, x: number, z: number, label: string, signCol: string) => {
  const steel = lam("ftPodSteel", () => ({ color: "#3a3d42" }));
  const steelLight = lam("ftPodSteelLight", () => ({ color: "#6a6e75" }));
  const glass = lam("ftPodGlass", () => ({ color: "#bfe0f2", transparent: true, opacity: 0.32, side: THREE.DoubleSide }));
  // base disc + step
  b.add(new THREE.CylinderGeometry(1.05, 1.15, 0.18, 20), steel, new THREE.Matrix4().makeTranslation(x, 0.09, z));
  b.add(new THREE.CylinderGeometry(0.95, 0.95, 0.08, 20), steelLight, new THREE.Matrix4().makeTranslation(x, 0.2, z));
  // glass cylinder, open-ended, back 270° (front/south open so the traveler
  // is visible from the cameras): use a full cylinder — the front is the
  // camera side and the glass is only 0.32 opacity, so it reads as glass.
  b.add(new THREE.CylinderGeometry(0.88, 0.88, 2.6, 24, 1, true), glass, new THREE.Matrix4().makeTranslation(x, 1.5, z));
  // 3 frame posts (back + two sides; front stays open)
  for (const [px, pz] of [[x - 0.88, z], [x + 0.88, z], [x, z - 0.88]] as const)
    b.add(boxGeo(V(px - 0.07, 0.2, pz - 0.07), V(px + 0.07, 2.8, pz + 0.07)), steel);
  // top ring
  b.add(new THREE.TorusGeometry(0.88, 0.09, 8, 24), steelLight, new THREE.Matrix4().makeRotationX(Math.PI / 2).setPosition(x, 2.82, z));
  // glowing scan ring (HDR blue — blooms; the cast scanFx moves the beam)
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.05, 8, 24),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 1.6, 3.2) }));
  ring.rotation.x = Math.PI / 2; ring.position.set(x, 1.3, z);
  root.add(ring);
  // sign plate above the pod with the city name
  const signTex = ctex("ftSign" + label.replace(" ", ""), 512, 128, (g) => {
    g.fillStyle = signCol; g.fillRect(0, 0, 512, 128);
    g.fillStyle = "#ffffff"; g.font = "900 64px 'Arial Black', sans-serif";
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText(label, 256, 68);
  });
  const sign = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.48, 0.1),
    new THREE.MeshLambertMaterial({ map: signTex }));
  sign.position.set(x, 3.35, z + 0.2);
  root.add(sign);
  // two small sign posts
  b.add(boxGeo(V(x - 0.8, 2.8, z + 0.15), V(x - 0.72, 3.15, z + 0.25)), steel);
  b.add(boxGeo(V(x + 0.72, 2.8, z + 0.15), V(x + 0.8, 3.15, z + 0.25)), steel);
};
/** a street lamp: post + warm HDR globe (carries the rainy night, S6-S8). */
const lampPost = (g: THREE.Group, x: number, z: number) => {
  const steel = lam("ftLampSteel", () => ({ color: "#2a2a30" }));
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 3.4, 8), steel);
  post.position.set(x, 1.7, z); post.castShadow = true; g.add(post);
  const globe = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(3.0, 2.0, 0.9) }));
  globe.position.set(x, 3.5, z); g.add(globe);
  const halo = new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 8),
    new THREE.MeshBasicMaterial({ color: "#ffcf7a", transparent: true, opacity: 0.18, blending: THREE.AdditiveBlending, depthWrite: false }));
  halo.position.set(x, 3.5, z); g.add(halo);
};

/** build the whole static Future plaza. Returns the same PattimuraSet shape
 *  world.ts expects (flag + flagMesh for the wave, dummies for the rest). */
export const buildFuture = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []): PattimuraSet => {
  const b = new Batch(), r = rng(81);
  sight = rays;
  void kit;
  const grassM = lam("ftGrass", () => ({ map: grass() }));
  const paveM = lam("ftPave", () => ({ map: plaster() }));
  const stoneM = lam("ftStone", () => ({ color: "#b7b4ad" }));
  const woodM = lam("ftWood", () => ({ color: "#8a6a44" }));

  // ---- ground: grass everywhere + raised plaza pavement (no z-fight) ----
  b.add(boxGeo(V(-32, -0.5, -26), V(32, 0, 26), 12), grassM);
  b.add(boxGeo(V(-13, 0, -9), V(13, 0.06, 9), 10), paveM); // plaza slab
  b.add(boxGeo(V(-13, 0.06, 9), V(13, 0.1, 12), 4), paveM); // south walkway

  // ---- the two teleport pods ----
  pod(root, b, -3.2, -1.5, "NEW YORK", "#1e4fa3");
  pod(root, b, 3.2, -1.5, "TOKYO", "#a31e28");

  // ---- skylines (HARUS BANYAK): NY west, Tokyo east, north backdrop ----
  skyTower(b, -18, -18, 7, 6, 16, "#4a5a78", "#ffe9b0", true);  // NY tower + spire
  skyTower(b, -26, -14, 6, 5, 11, "#5a4a6a", "#ffe9b0", false);
  skyTower(b, -11, -21, 5, 5, 9, "#3a4a5a", "#cfe4ff", false);
  skyTower(b, 18, -18, 7, 6, 15, "#6a3a3a", "#ffe9b0", false); // Tokyo tower
  skyTower(b, 26, -14, 6, 5, 12, "#4a3a5a", "#ffd2a8", false);
  skyTower(b, 11, -21, 5, 5, 9, "#3a5a4a", "#cfe4ff", false);
  skyTower(b, -4, -23, 6, 5, 10, "#4a4a5a", "#ffe9b0", false);
  skyTower(b, 4, -23, 6, 5, 8, "#5a5a4a", "#ffd2a8", false);
  // Tokyo Tower-like red lattice tower (east backdrop, x 22, z -20)
  {
    const red = lam("ftTokyoRed", () => ({ color: "#c8322a" }));
    const white = lam("ftTokyoWhite", () => ({ color: "#f4f0e6" }));
    b.add(boxGeo(V(20.5, 0, -21.5), V(23.5, 1.2, -18.5)), red);
    b.add(boxGeo(V(21.2, 1.2, -20.8), V(22.8, 5.5, -19.2)), white);
    b.add(boxGeo(V(21.5, 5.5, -20.5), V(22.5, 8.5, -19.5)), red);
    b.add(boxGeo(V(21.8, 8.5, -20.2), V(22.2, 10.5, -19.8)), white);
  }
  // pagoda roof (Tokyo side, x 14, z -12)
  {
    const pg = lam("ftPagoda", () => ({ color: "#8a2a20" }));
    b.add(boxGeo(V(12.5, 0, -13.5), V(15.5, 2.2, -10.5)), woodM);
    b.add(boxGeo(V(12.2, 2.2, -13.8), V(15.8, 2.6, -10.2)), pg);
    b.add(boxGeo(V(12.8, 2.6, -13.2), V(15.2, 3.4, -10.8)), woodM);
    b.add(boxGeo(V(12.5, 3.4, -13.5), V(15.5, 3.7, -10.5)), pg);
  }

  // ---- plaza furniture: benches + planters + kiosk ----
  for (const [bx, bz] of [[-9, 4], [9, 4], [-9, -6], [9, -6]] as const) {
    b.add(boxGeo(V(bx - 1.1, 0.45, bz - 0.35), V(bx + 1.1, 0.55, bz + 0.35)), woodM);
    b.add(boxGeo(V(bx - 1.0, 0, bz - 0.3), V(bx - 0.85, 0.45, bz + 0.3)), stoneM);
    b.add(boxGeo(V(bx + 0.85, 0, bz - 0.3), V(bx + 1.0, 0.45, bz + 0.3)), stoneM);
  }
  for (const [px, pz] of [[-11, 7], [11, 7], [-11, -8], [11, -8]] as const) {
    b.add(boxGeo(V(px - 0.8, 0, pz - 0.8), V(px + 0.8, 0.7, pz + 0.8)), stoneM);
    addVeg(b, "bush", px, 0.7, pz, 0.9, 700 + px * 10 + pz);
  }

  // ---- trees + bushes + rocks (HARUS BANYAK) ----
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + 0.2, d = 19 + r() * 7;
    addVeg(b, "fat", Math.cos(a) * d, 0, Math.sin(a) * d * 0.8, 4 + r() * 3, 800 + i);
  }
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.7, d = 15 + r() * 6;
    addVeg(b, "tall", Math.cos(a) * d, 0, Math.sin(a) * d * 0.8, 5 + r() * 3, 900 + i);
  }
  for (let i = 0; i < 20; i++) {
    const x = -28 + r() * 56, z = (r() < 0.5 ? -1 : 1) * (11 + r() * 12);
    addVeg(b, "bush", x, 0.06, z, 0.7 + r() * 0.7, 1000 + i);
  }
  const rockM = lam("ftRock", () => ({ color: "#8a7a68" }));
  for (let i = 0; i < 12; i++) {
    const x = -24 + r() * 48, z = (r() < 0.5 ? -1 : 1) * (10 + r() * 13);
    const s = 0.4 + r() * 1.0;
    b.add(new THREE.SphereGeometry(1, 9, 7), rockM,
      new THREE.Matrix4().compose(V(x, s * 0.25, z), new THREE.Quaternion(), V(s, s * 0.6, s)));
  }

  // ---- REAL GRASS tufts (bilah 3D) on the green strips around the plaza ----
  {
    const patches: [number, number, number, number, number][] = [
      [-30, -14, -24, 24, 40],
      [14, 30, -24, 24, 40],
      [-30, 30, -24, -10, 30],
      [-30, 30, 13, 24, 25],
    ];
    let placed = 0;
    for (const [x0, x1, z0, z1, count] of patches) {
      for (let i = 0; i < count; i++) {
        const x = x0 + r() * (x1 - x0), z = z0 + r() * (z1 - z0);
        if (x > -13 && x < 13 && z > -9 && z < 12) continue; // plaza slab
        if (inTheWay(x - 0.3, x + 0.3, 0, 0.5, z - 0.3, z + 0.3)) continue;
        addGrassTuft(b, x, z, x * 131.7 + z * 57.3 + placed * 17.1);
        placed++;
      }
    }
  }

  b.build(root);
  // ---- flag (city banner, waved by world.ts) + street lamps (night) ----
  const { group: flag, flag: flagMesh } = flagGroup(-8, -6);
  root.add(flag);
  const torches = new THREE.Group();
  for (const [lx, lz] of [[-11, 8], [11, 8], [-11, -7], [11, -7]] as const) lampPost(torches, lx, lz);
  root.add(torches);
  // ---- compat dummies (world.ts expects these fields; unused here) ----
  const streetSign = new THREE.Group();
  const banknote = new THREE.Group();
  const mapEasel = new THREE.Group();
  const gateLeft = new THREE.Group();
  const gateRight = new THREE.Group();
  sight = [];
  return { flag, flagMesh, streetSign, banknote, mapEasel, gateLeft, gateRight, grassMats: grassBladeMats, torches };
};

/** build the whole static city park for Video 83 "Would You Play?".
 *  Returns the same PattimuraSet shape world.ts expects (flag + flagMesh for
 *  the wave, dummies for the rest). Layout (metres): game table (0, -0.3),
 *  board easel (0, -3.2), paved path x -2..2 z -8..12, houses + skyline north,
 *  trees ring radius 14-22, benches + lamps, grass tufts on the lawn. */
export const buildPark = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []): PattimuraSet => {
  const b = new Batch(), r = rng(83);
  sight = rays;
  void kit;
  const grassM = lam("pkGrass", () => ({ map: grass() }));
  const paveM = lam("pkPave", () => ({ map: cobble() }));
  const stoneM = lam("pkStone", () => ({ color: "#b7b4ad" }));
  const woodM = lam("pkWood", () => ({ color: "#8a6a44" }));
  const woodDark = lam("pkWoodDark", () => ({ color: "#5a4632" }));

  // ---- ground: grass everywhere + paved path + plaza slab around the table ----
  b.add(boxGeo(V(-32, -0.5, -26), V(32, 0, 26), 12), grassM);
  b.add(boxGeo(V(-2, 0, -8), V(2, 0.06, 12), 8), paveM); // north-south path
  b.add(boxGeo(V(-4, 0, -3), V(4, 0.06, 3), 8), paveM); // plaza slab at the table

  // ---- the round game table (0, -0.3): wooden top + pedestal + base ----
  {
    const top = new THREE.CylinderGeometry(0.95, 0.95, 0.08, 24);
    b.add(top, woodM, new THREE.Matrix4().makeTranslation(0, 0.78, -0.3));
    const rim = new THREE.TorusGeometry(0.95, 0.03, 8, 24);
    b.add(rim, woodDark, new THREE.Matrix4().makeRotationX(Math.PI / 2).setPosition(0, 0.82, -0.3));
    const ped = new THREE.CylinderGeometry(0.14, 0.18, 0.74, 12);
    b.add(ped, woodDark, new THREE.Matrix4().makeTranslation(0, 0.37, -0.3));
    const base = new THREE.CylinderGeometry(0.55, 0.62, 0.08, 20);
    b.add(base, woodDark, new THREE.Matrix4().makeTranslation(0, 0.04, -0.3));
  }
  // ---- two stools for the players (Daniel left, stranger right) — set
  //  slightly outside the players so they read as set dressing, not hidden ----
  for (const [sx, sz] of [[-1.6, 0.7], [1.6, -0.1]] as const) {
    b.add(new THREE.CylinderGeometry(0.32, 0.32, 0.07, 16), woodM,
      new THREE.Matrix4().makeTranslation(sx, 0.48, sz));
    b.add(new THREE.CylinderGeometry(0.06, 0.08, 0.48, 8), woodDark,
      new THREE.Matrix4().makeTranslation(sx, 0.24, sz));
  }
  // ---- chalkboard easel at (0, -3.2): two legs + crossbar + tray (the Fx
  // board card hangs on this frame so it never floats) ----
  {
    const m = new THREE.Matrix4().makeRotationY(0).setPosition(0, 0, -3.2);
    for (const s of [-1, 1] as const)
      b.add(boxGeo(V(s * 1.35 - 0.06, 0, -0.06), V(s * 1.35 + 0.06, 2.3, 0.06)), woodDark, m);
    b.add(boxGeo(V(-1.45, 2.2, -0.06), V(1.45, 2.32, 0.06)), woodDark, m);
    b.add(boxGeo(V(-1.45, 0.5, -0.06), V(1.45, 0.6, 0.06)), woodDark, m);
    b.add(boxGeo(V(-1.5, 0.42, 0.05), V(1.5, 0.5, 0.18)), woodM, m); // chalk tray
  }

  // ---- houses north backdrop (z -20..-23) + skyline towers behind ----
  house(b, -16, -21, 0.1, 7, 6, 6.5, 0);
  house(b, -8, -22, -0.05, 6, 5.5, 5.5, 1);
  house(b, 0, -22, 0, 7.5, 6, 7, 2);
  house(b, 8, -22, 0.05, 6, 5.5, 6, 3);
  house(b, 16, -21, -0.1, 7, 6, 6.5, 4);
  skyTower(b, -22, -25, 6, 5, 12, "#4a5a78", "#ffe9b0", false);
  skyTower(b, -12, -26, 5, 5, 9, "#5a4a6a", "#ffe9b0", false);
  skyTower(b, 12, -26, 5, 5, 10, "#3a4a5a", "#cfe4ff", false);
  skyTower(b, 22, -25, 6, 5, 13, "#6a3a3a", "#ffe9b0", true);

  // ---- park furniture: benches + planters ----
  for (const [bx, bz] of [[-6, 4], [6, 4], [-6, -6], [6, -6]] as const) {
    b.add(boxGeo(V(bx - 1.1, 0.45, bz - 0.35), V(bx + 1.1, 0.55, bz + 0.35)), woodM);
    b.add(boxGeo(V(bx - 1.0, 0, bz - 0.3), V(bx - 0.85, 0.45, bz + 0.3)), stoneM);
    b.add(boxGeo(V(bx + 0.85, 0, bz - 0.3), V(bx + 1.0, 0.45, bz + 0.3)), stoneM);
  }
  for (const [px, pz] of [[-5, 8], [5, 8], [-5, -9], [5, -9]] as const) {
    b.add(boxGeo(V(px - 0.8, 0, pz - 0.8), V(px + 0.8, 0.7, pz + 0.8)), stoneM);
    addVeg(b, "bush", px, 0.7, pz, 0.9, 700 + px * 10 + pz);
  }

  // ---- trees + bushes + rocks (HARUS BANYAK) ----
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + 0.2, d = 19 + r() * 7;
    addVeg(b, "fat", Math.cos(a) * d, 0, Math.sin(a) * d * 0.8, 4 + r() * 3, 1800 + i);
  }
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.7, d = 15 + r() * 6;
    addVeg(b, "tall", Math.cos(a) * d, 0, Math.sin(a) * d * 0.8, 5 + r() * 3, 1900 + i);
  }
  for (let i = 0; i < 20; i++) {
    const x = -28 + r() * 56, z = (r() < 0.5 ? -1 : 1) * (11 + r() * 12);
    addVeg(b, "bush", x, 0.06, z, 0.7 + r() * 0.7, 2000 + i);
  }
  const rockM = lam("pkRock", () => ({ color: "#8a7a68" }));
  for (let i = 0; i < 12; i++) {
    const x = -24 + r() * 48, z = (r() < 0.5 ? -1 : 1) * (10 + r() * 13);
    const s = 0.4 + r() * 1.0;
    b.add(new THREE.SphereGeometry(1, 9, 7), rockM,
      new THREE.Matrix4().compose(V(x, s * 0.25, z), new THREE.Quaternion(), V(s, s * 0.6, s)));
  }

  // ---- REAL GRASS tufts (bilah 3D) on the lawn — never on the path/plaza ----
  {
    const patches: [number, number, number, number, number][] = [
      [-30, -14, -24, 24, 40],
      [14, 30, -24, 24, 40],
      [-30, 30, -24, -10, 30],
      [-30, 30, 13, 24, 25],
    ];
    let placed = 0;
    for (const [x0, x1, z0, z1, count] of patches) {
      for (let i = 0; i < count; i++) {
        const x = x0 + r() * (x1 - x0), z = z0 + r() * (z1 - z0);
        if (x > -4 && x < 4 && z > -3 && z < 12) continue; // path + plaza slab
        if (inTheWay(x - 0.3, x + 0.3, 0, 0.5, z - 0.3, z + 0.3)) continue;
        addGrassTuft(b, x, z, x * 131.7 + z * 57.3 + placed * 17.1);
        placed++;
      }
    }
  }

  b.build(root);
  // ---- flag (park banner, waved by world.ts) + street lamps (golden finale) ----
  const { group: flag, flag: flagMesh } = flagGroup(-8, -6);
  root.add(flag);
  const torches = new THREE.Group();
  for (const [lx, lz] of [[-4, 6], [4, 6], [-4, -8], [4, -8]] as const) lampPost(torches, lx, lz);
  root.add(torches);
  // ---- compat dummies (world.ts expects these fields; unused here) ----
  const streetSign = new THREE.Group();
  const banknote = new THREE.Group();
  const mapEasel = new THREE.Group();
  const gateLeft = new THREE.Group();
  const gateRight = new THREE.Group();
  sight = [];
  return { flag, flagMesh, streetSign, banknote, mapEasel, gateLeft, gateRight, grassMats: grassBladeMats, torches };
};

/** build the whole static FUTURISTIC LAB (Video 87). Returns the same
 *  PattimuraSet shape world.ts expects (flag + flagMesh for the wave,
 *  dummies for the rest) + sheetBody (the body under the sheet on the
 *  operating table — visible ONLY S9-S10, toggled by world.ts).
 *  Layout (metres, y=0 floor, camera looks north -z): room x -14..14,
 *  z -12..10; back wall z=-12 with a big window (x -6..6, y 1.2..4.2) onto
 *  a garden (grass tufts, trees, houses, rocks — HARUS BANYAK, the
 *  background layer seen through the window); NO full ceiling — beams +
 *  hanging lamp panels so the sun enters. Bench (0,0,-2) with the brain
 *  jar; oxygen machine cabinet (-2.4,0,-2.6); big screen (4.5,2.2,-6.5)
 *  + server racks x 7..11, z -8.5; upload chair (-4.5,0,1.0) facing
 *  south; operating table (4.5,0,2.0); EVERMORE board easel (-6,0,-6.5);
 *  slicer on the bench (1.9,0.9,-2.2); shelves with jars on the west
 *  wall; plant pots as foreground props. */
export const buildLab = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []): PattimuraSet => {
  const b = new Batch(), r = rng(87);
  sight = rays;
  void kit;
  const floorM = lam("labFloor", () => ({ color: "#c8ccd4" }));
  const floorDark = lam("labFloorDark", () => ({ color: "#aab0bc" }));
  const wallM = lam("labWall", () => ({ color: "#eef0f2" }));
  const steelM = lam("labSteel", () => ({ color: "#9aa4ae" }));
  const steelDark = lam("labSteelDark", () => ({ color: "#5a6672" }));
  const woodM = lam("labWood", () => ({ color: "#8a6a44" }));
  const woodDark = lam("labWoodDark", () => ({ color: "#5a4632" }));
  const screenM = lam("labScreen", () => ({ color: "#1f2a44" }));
  const rackM = lam("labRack", () => ({ color: "#2e3440" }));
  const chairM = lam("labChair", () => ({ color: "#b0b8c0" })); // light grey-blue vinyl (ref: dental-chair.png) — v1 was dark teal #2a6a5e, same hue as ALEX's jacket, so his torso blended into the chair (v1 f1400)
  const sheetM = lam("labSheet", () => ({ color: "#f4f1ea" }));
  const grassM = lam("labGrass", () => ({ map: grass() }));

  // ---- floor: lab tiles + garden ground outside the window ----
  b.add(boxGeo(V(-14, -0.5, -12), V(14, 0, 10), 12), floorM);
  b.add(boxGeo(V(-14, 0, -2), V(14, 0.02, -1), 8), floorDark); // tile seam strip
  b.add(boxGeo(V(-20, -0.5, -26), V(20, 0, -12), 12), grassM); // garden ground

  // ---- back wall z=-12 with a big window (x -6..6, y 1.2..4.2) ----
  b.add(boxGeo(V(-14, 0, -12.2), V(-6, 6, -12)), wallM);
  b.add(boxGeo(V(6, 0, -12.2), V(14, 6, -12)), wallM);
  b.add(boxGeo(V(-6, 0, -12.2), V(6, 1.2, -12)), wallM);
  b.add(boxGeo(V(-6, 4.2, -12.2), V(6, 6, -12)), wallM);
  // window frame (4 bars)
  b.add(boxGeo(V(-6.15, 1.1, -12.15), V(6.15, 1.25, -12.05)), steelDark);
  b.add(boxGeo(V(-6.15, 4.15, -12.15), V(6.15, 4.3, -12.05)), steelDark);
  b.add(boxGeo(V(-6.15, 1.1, -12.15), V(-6, 4.3, -12.05)), steelDark);
  b.add(boxGeo(V(6, 1.1, -12.15), V(6.15, 4.3, -12.05)), steelDark);
  b.add(boxGeo(V(-0.08, 1.1, -12.15), V(0.08, 4.3, -12.05)), steelDark); // centre mullion
  // ---- side walls (x=+-14), no south wall (behind the cameras) ----
  b.add(boxGeo(V(-14.2, 0, -12), V(-14, 6, 10)), wallM);
  b.add(boxGeo(V(14, 0, -12), V(14.2, 6, 10)), wallM);

  // ---- NO full ceiling: beams + hanging lamp panels (sun enters) ----
  for (const bz of [-8, -4, 0, 4, 8] as const) {
    b.add(boxGeo(V(-14, 5.5, bz - 0.15), V(14, 5.8, bz + 0.15)), woodDark);
  }
  // ---- CEILING (v2, Kondo 6 Des ~04:44 WIB — v1 read as OUTDOORS: sky
  // showed above the 6 m walls in S1/S3/S4/S11, beams crossed the sky, the
  // hanging lamp panels read as floating ladders). Flat plane at y 6.2,
  // built as a SEPARATE mesh with castShadow=false (Batch meshes cast
  // shadows by default — a Batch ceiling would block the sun and darken
  // the whole lab); the beams (5.5-5.8) and lamp panels (5.15) hang below
  // it, so from inside they now read as a lab ceiling, not open sky. ----
  {
    const ceilM = lam("labCeiling", () => ({ color: "#e8e4da" }));
    const ceil = new THREE.Mesh(boxGeo(V(-14, 6.2, -12), V(14, 6.35, 10)), ceilM);
    ceil.castShadow = false; ceil.receiveShadow = true;
    root.add(ceil);
  }
  const lampM = lam("labLampPanel", () => ({ color: "#fff2c8" }));
  for (const [lx, lz] of [[-4, -4], [4, -4], [0, 3]] as const) {
    b.add(boxGeo(V(lx - 1.0, 5.15, lz - 0.3), V(lx + 1.0, 5.22, lz + 0.3)), lampM);
    b.add(boxGeo(V(lx - 0.03, 5.22, lz - 0.03), V(lx + 0.03, 5.8, lz + 0.03)), steelDark);
  }

  // ---- steel lab bench (0,0,-2): top y=0.9, 4 legs, lower shelf ----
  b.add(boxGeo(V(-1.6, 0.86, -2.65), V(1.6, 0.94, -1.35)), steelM);
  for (const [lx, lz] of [[-1.5, -2.55], [1.5, -2.55], [-1.5, -1.45], [1.5, -1.45]] as const) {
    b.add(boxGeo(V(lx - 0.05, 0, lz - 0.05), V(lx + 0.05, 0.86, lz + 0.05)), steelDark);
  }
  b.add(boxGeo(V(-1.5, 0.25, -2.55), V(1.5, 0.3, -1.45)), steelDark);

  // ---- cabinet under the oxygen machine (-2.4,0,-2.6): top y=0.5 ----
  b.add(boxGeo(V(-2.95, 0, -3.0), V(-1.85, 0.5, -2.2)), steelM);
  b.add(boxGeo(V(-2.95, 0.5, -3.0), V(-1.85, 0.56, -2.2)), steelDark);

  // ---- big screen (4.5,2.2,-6.5) facing south + frame ----
  b.add(boxGeo(V(2.6, 1.0, -6.62), V(6.4, 3.4, -6.56)), steelDark); // frame
  b.add(boxGeo(V(2.7, 1.1, -6.56), V(6.3, 3.3, -6.5)), screenM); // panel
  // ---- server racks x 7..11, z -8.5 (behind the screen wall line) ----
  for (const rx of [7.5, 9.0, 10.5] as const) {
    b.add(boxGeo(V(rx - 0.65, 0, -8.95), V(rx + 0.65, 2.6, -8.05)), rackM);
    for (let i = 0; i < 5; i++) {
      const litM = lam(`labRackLed${rx}_${i}`, () => ({ color: i % 2 ? "#39e75f" : "#7fd4ff" }));
      b.add(boxGeo(V(rx - 0.5, 0.4 + i * 0.45, -8.04), V(rx + 0.5, 0.5 + i * 0.45, -8.0)), litM);
    }
  }

  // ---- upload chair (-4.5,0,1.0) facing south: seat y=0.45 + backrest +
  //  legs + armrests (KURSI WAJIB KELIHATAN + KONTAK — ALEX sits here S8) ----
  {
    const m = new THREE.Matrix4().makeTranslation(-4.5, 0, 1.0);
    b.add(boxGeo(V(-0.32, 0.45, -0.32), V(0.32, 0.53, 0.32)), chairM, m); // seat
    b.add(boxGeo(V(-0.32, 0.53, -0.38), V(0.32, 1.5, -0.28)), chairM, m); // backrest (north side)
    for (const [lx, lz] of [[-0.28, -0.28], [0.28, -0.28], [-0.28, 0.28], [0.28, 0.28]] as const) {
      b.add(boxGeo(V(lx - 0.04, 0, lz - 0.04), V(lx + 0.04, 0.45, lz + 0.04)), steelDark, m);
    }
    for (const s of [-1, 1] as const) {
      b.add(boxGeo(V(s * 0.32 - 0.04, 0.62, -0.3), V(s * 0.32 + 0.04, 0.68, 0.3)), chairM, m); // armrest
      b.add(boxGeo(V(s * 0.32 - 0.03, 0.53, 0.24), V(s * 0.32 + 0.03, 0.62, 0.3)), steelDark, m);
    }
  }

  // ---- operating table (4.5,0,2.0), length along x: top y=0.85 ----
  b.add(boxGeo(V(3.35, 0.8, 1.55), V(5.65, 0.9, 2.45)), steelM);
  for (const [lx, lz] of [[3.5, 1.65], [5.5, 1.65], [3.5, 2.35], [5.5, 2.35]] as const) {
    b.add(boxGeo(V(lx - 0.05, 0, lz - 0.05), V(lx + 0.05, 0.8, lz + 0.05)), steelDark);
  }
  // sheet-covered body (STAGE-IT-AS: a sheet shape, NOT a lying character —
  // the rig cannot lie a character down; visible S9-S10 only, world.ts)
  // v2: head + chest + hip mounds with slight gaps so it reads as a BODY
  // under a sheet (v1 f1550 was one smooth mound = a white slug/pill).
  const sheetBody = new THREE.Group();
  {
    const mound = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), sheetM);
    mound.scale.set(0.85, 0.24, 0.38);
    mound.position.set(4.95, 1.0, 2.0);
    mound.castShadow = true;
    sheetBody.add(mound);
    const chest = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), sheetM);
    chest.scale.set(0.42, 0.3, 0.36);
    chest.position.set(4.35, 1.04, 2.0);
    chest.castShadow = true;
    sheetBody.add(chest);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), sheetM);
    head.scale.set(1.15, 0.85, 1);
    head.position.set(3.62, 1.02, 2.0);
    head.castShadow = true;
    sheetBody.add(head);
    const feet = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), sheetM);
    feet.scale.set(0.8, 0.7, 1.2);
    feet.position.set(5.55, 0.98, 2.0);
    sheetBody.add(feet);
  }
  sheetBody.visible = false;
  root.add(sheetBody);

  // ---- EVERMORE board easel (-6,0,-6.5): legs + crossbar + tray (the Fx
  // board card hangs on this frame so it never floats). v2: the whole easel
  // sits at z -6.62 (0.12 BEHIND the board card at -6.5) — v1 had the
  // crossbars at the card's own z, so the top crossbar (y 2.2-2.32) crossed
  // the "EVERMORE" title (v1 f1250). ----
  {
    const m = new THREE.Matrix4().makeTranslation(-6, 0, -6.62);
    for (const s of [-1, 1] as const)
      b.add(boxGeo(V(s * 1.35 - 0.06, 0, -0.06), V(s * 1.35 + 0.06, 2.3, 0.06)), woodDark, m);
    b.add(boxGeo(V(-1.45, 2.2, -0.06), V(1.45, 2.32, 0.06)), woodDark, m);
    b.add(boxGeo(V(-1.45, 0.5, -0.06), V(1.45, 0.6, 0.06)), woodDark, m);
    b.add(boxGeo(V(-1.5, 0.42, 0.05), V(1.5, 0.5, 0.18)), woodM, m); // tray
  }

  // ---- shelves with jars on the west wall (x=-13.6) ----
  for (const sy of [1.6, 2.4] as const) {
    b.add(boxGeo(V(-13.9, sy, -6), V(-13.5, sy + 0.07, -2)), woodM);
    for (let i = 0; i < 4; i++) {
      const jz = -5.6 + i * 1.1;
      const jarM = lam(`labJar${sy}_${i}`, () => ({ color: ["#7fd4ff", "#ff7fa8", "#39e75f", "#ffe14d"][i % 4] }));
      b.add(new THREE.CylinderGeometry(0.16, 0.16, 0.42, 10), jarM,
        new THREE.Matrix4().makeTranslation(-13.7, sy + 0.28, jz));
    }
  }

  // ---- plant pots as foreground props ----
  // v2: the (3.2, 4.2) pot sat dead on the S9 camera axis (3.6 m ahead) and
  // filled ~25% of the frame, blocking NOVA (v1 f1550) — moved to (6.0, 4.8),
  // far right of the S9/S10 axis.
  for (const [px, pz] of [[-2, 3.5], [6.0, 4.8], [-8, 5.5]] as const) {
    const potM = lam("labPot", () => ({ color: "#a85a3a" }));
    b.add(new THREE.CylinderGeometry(0.42, 0.32, 0.55, 12), potM,
      new THREE.Matrix4().makeTranslation(px, 0.28, pz));
    addVeg(b, "bush", px, 0.55, pz, 0.9, 800 + px * 10 + pz);
  }

  // ---- garden outside the window (z -14..-24): HARUS BANYAK ----
  // v2 TREES (Kondo 6 Des ~04:44 WIB — v1 trees read as WATERMELON BALLS:
  // single big spheres with grey bands): the 10 "fat" trees (one centre
  // lobe + ring = one ball) are now "tall" — stacked lobes at 0.47/0.65/0.82 h
  // + a ring = a LAYERED canopy with a visible trunk, like the live-oak ref
  // (ref-photos/tree-live-oak.jpg: trunk splitting into branches, foliage in
  // clusters at the branch tips, never one ball on a stick). leafTex gradient
  // + dab contrast halved so no grey band reads across the crown.
  house(b, -10, -21, 0.1, 7, 6, 6.5, 0);
  house(b, -2, -22, -0.05, 6, 5.5, 5.5, 1);
  house(b, 6, -22, 0, 7.5, 6, 7, 2);
  house(b, 12, -21, -0.1, 7, 6, 6.5, 3);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + 0.3, d = 17 + r() * 5;
    addVeg(b, "tall", Math.cos(a) * d, 0, -19 + Math.sin(a) * 4, 3.5 + r() * 2.5, 2800 + i);
  }
  for (let i = 0; i < 6; i++) {
    addVeg(b, "tall", -14 + i * 5.5 + r() * 2, 0, -23 + r() * 2, 5 + r() * 3, 2900 + i);
  }
  for (let i = 0; i < 24; i++) {
    addVeg(b, "bush", -16 + r() * 32, 0.06, -14 - r() * 9, 0.7 + r() * 0.7, 3000 + i);
  }
  const rockM = lam("labRock", () => ({ color: "#8a7a68" }));
  for (let i = 0; i < 10; i++) {
    const x = -15 + r() * 30, z = -14 - r() * 9, s = 0.4 + r() * 0.9;
    b.add(new THREE.SphereGeometry(1, 9, 7), rockM,
      new THREE.Matrix4().compose(V(x, s * 0.25, z), new THREE.Quaternion(), V(s, s * 0.6, s)));
  }
  for (let i = 0; i < 60; i++) {
    const x = -14 + r() * 28, z = -13.5 - r() * 10;
    addGrassTuft(b, x, z, x * 131.7 + z * 57.3 + i * 17.1);
  }

  b.build(root);
  // ---- flag (garden banner, waved by world.ts) ----
  const { group: flag, flag: flagMesh } = flagGroup(-9, -14);
  root.add(flag);
  // ---- night lamps: warm glow spheres above bench + table (visible only
  // at night — world.ts toggles the torches group). v2: shrunk r 0.22 -> 0.15
  // and the bench lamp moved (0,4.6,-2) -> (-2,4.6,-2) — v1 f1550 the big
  // pale ball on a cord read as a MOON at the top of the S9 frame. ----
  const torches = new THREE.Group();
  for (const [lx, lz] of [[-2, -2], [4.5, 2], [-4.5, 1]] as const) {
    const glow = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8),
      new THREE.MeshBasicMaterial({ color: "#ffd9a0" }));
    glow.position.set(lx, 4.6, lz);
    torches.add(glow);
    const cord = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.6, 0.05), steelDark);
    cord.position.set(lx, 5.0, lz);
    torches.add(cord);
  }
  root.add(torches);
  // ---- compat dummies (world.ts expects these fields; unused here) ----
  const streetSign = new THREE.Group();
  const banknote = new THREE.Group();
  const mapEasel = new THREE.Group();
  const gateLeft = new THREE.Group();
  const gateRight = new THREE.Group();
  sight = [];
  return { flag, flagMesh, streetSign, banknote, mapEasel, gateLeft, gateRight, grassMats: grassBladeMats, torches, sheetBody };
};

// ---------------- This Tree Hates You (Video 88) ----------------
// SATU pantai tropis: pasir putih + laut turquoise + pohon manchineel hero
// (batang abu-cokelat beralur + tajuk bulat BERLAPIS + daun lonjong + buah
// hijau bulat + X MERAH tebal di batang) + 5+ palem + kerang + bintang laut
// + batu + semak + api unggun. Referensi: ref-photos/ (tree-beach-sign.webp,
// tree-beach.jpg, fruit-branch.jpg, fruit-single.jpg, beach-tropical.jpg,
// campfire-beach.jpg, storm-night-beach.jpg — lihat REFERENCES.md).
// Anti-flicker: semua permukaan naik 0,05-0,1 m di atas tanah, tidak ada
// dua permukaan yang menempel persis (z-fighting).
export type BeachSet = {
  fire: THREE.Group; flames: THREE.Mesh[]; embers: THREE.Mesh;
  grassMats: THREE.MeshLambertMaterial[];
};
const M88 = (x: number, y: number, z: number, ry = 0) =>
  new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z);
const T88 = (x: number, y: number, z: number) => new THREE.Matrix4().makeTranslation(x, y, z);

export const buildBeach = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []): BeachSet => {
  const b = new Batch(), r = rng(88);
  void kit; void rays;
  // ---- materials ----
  const sandTex = ctex("sand88", 512, 512, (g) => {
    g.fillStyle = "#f2e3c0"; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 2600; i++) {
      const x = r() * 512, y = r() * 512, s = 1 + r() * 2.2;
      g.fillStyle = ["#e8d5a8", "#f7ecd2", "#d9c48f", "#fff6e0"][Math.floor(r() * 4)];
      g.globalAlpha = 0.5 + r() * 0.5; g.fillRect(x, y, s, s);
    }
    g.globalAlpha = 1;
  });
  const sandM = lam("beachSand", () => ({ map: sandTex }));
  const sandDarkM = lam("beachSandDark", () => ({ map: sandTex, color: "#d9c49a" }));
  const seaM = lam("beachSea", () => ({ color: "#1a9ab0" }));
  const seaDeepM = lam("beachSeaDeep", () => ({ color: "#0e6a94" }));
  const foamM = lam("beachFoam", () => ({ color: "#f4fbff" }));
  const trunkM = lam("manchTrunk", () => ({ color: "#8a7a68" }));
  const trunkDarkM = lam("manchTrunkDark", () => ({ color: "#6a5a48" }));
  const leafM = lam("manchLeaf", () => ({ color: "#2e6b2e" }));
  const leafM2 = lam("manchLeaf2", () => ({ color: "#3f7a34" }));
  const leafM3 = lam("manchLeaf3", () => ({ color: "#56a447" }));
  const fruitM = lam("manchFruit", () => ({ color: "#7cb342" }));
  const fruitM2 = lam("manchFruit2", () => ({ color: "#8fce4e" }));
  const redXM = lam("manchRedX", () => ({ color: "#d21f26" }));
  const palmTrunkM = lam("palmTrunk", () => ({ color: "#a8855a" }));
  const palmLeafM = lam("palmLeaf", () => ({ color: "#2f8a3e" }));
  const palmLeafM2 = lam("palmLeaf2", () => ({ color: "#3fa34e" }));
  const coconutM = lam("coconut", () => ({ color: "#6a4a2a" }));
  const rockM = lam("beachRock", () => ({ color: "#9a958c" }));
  const rockM2 = lam("beachRock2", () => ({ color: "#7a756c" }));
  const shellM = lam("shell", () => ({ color: "#f7ead8" }));
  const shellSandM = lam("shellSand", () => ({ color: "#e6cf9e" }));
  const starM = lam("starfish", () => ({ color: "#e8703a" }));
  const bushM = lam("beachBush", () => ({ color: "#3a7a3a" }));
  const grassM = lam("beachGrass", () => ({ color: "#5aa84e" }));
  const woodM = lam("fireWood", () => ({ color: "#6a4a2a" }));
  const woodDarkM = lam("fireWoodDark", () => ({ color: "#4a3220" }));
  const stoneM = lam("fireStone", () => ({ color: "#8a857c" }));

  // ---- ground: sand plane (y=0.02, above the base plane) + darker patches ----
  b.add(boxGeo(V(-60, -0.5, -40), V(60, 0, 30), 12), sandM);
  b.add(boxGeo(V(-60, 0.0, -40), V(60, 0.02, 30), 12), sandDarkM); // top skin, anti z-fight offset
  // dunes (4, HARUS BANYAK): big flattened sand domes at the far edges
  for (const [dx, dz, dr] of [[-28, 14, 16], [24, 18, 18], [-40, -6, 14], [34, -10, 15]] as const) {
    const dome = new THREE.SphereGeometry(dr, 16, 10);
    b.add(dome, sandM, M88(dx, -dr * 0.82, dz));
  }
  // ---- sea: turquoise plane north of the shoreline (z -14..-60) + deep band ----
  b.add(boxGeo(V(-60, -0.15, -60), V(60, 0.06, -14), 12), seaM);
  b.add(boxGeo(V(-60, -0.1, -60), V(60, 0.08, -38), 12), seaDeepM);
  // foam strips at the shoreline + 2 crest lines further out
  for (const [fz, fw] of [[-13.6, 0.5], [-16.5, 0.35], [-21, 0.3]] as const) {
    b.add(boxGeo(V(-60, 0.09, fz - fw / 2), V(60, 0.14, fz + fw / 2), 12), foamM);
  }

  // ---- MANCHINEEL HERO TREE at (0,-2) ----
  // trunk: grooved grey-brown cylinder (ref: tree-beach-sign.webp — batang
  // abu-cokelat beralur dalam), slight lean, r 0.45, h 5.2 m
  const trunk = new THREE.CylinderGeometry(0.38, 0.5, 5.2, 14);
  b.add(trunk, trunkM, M88(0, 2.6, -2));
  // grooves: 7 thin dark vertical strips around the trunk
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + 0.2;
    const gx = Math.sin(a) * 0.46, gz = -2 + Math.cos(a) * 0.46;
    b.add(boxGeo(V(gx - 0.05, 0.3, gz - 0.05), V(gx + 0.05, 5.0, gz + 0.05)), trunkDarkM);
  }
  // RED X on the trunk, facing south (+z, toward the cameras): two thick
  // crossed bars at y 1.6, standing 0.06 m proud of the bark (ref: pita
  // merah di batang warning-sign-red.jpg + papan peringatan merah)
  const xBar = (ry: number) => {
    const m = new THREE.Matrix4().makeRotationY(ry);
    const bar = boxGeo(V(-0.55, -0.09, -0.03), V(0.55, 0.09, 0.03));
    b.add(bar, redXM, new THREE.Matrix4().makeRotationZ(0.7).premultiply(m).setPosition(0, 1.6, -1.47));
  };
  xBar(0);
  {
    // second arm of the X (rotation -0.7)
    const m = new THREE.Matrix4().makeRotationZ(-0.7).setPosition(0, 1.6, -1.47);
    b.add(boxGeo(V(-0.55, -0.09, -0.03), V(0.55, 0.09, 0.03)), redXM, m);
  }
  // canopy: LAYERED round blobs (ref: tajuk bulat berlapis tree-beach.jpg) —
  // overlapping flattened spheres, NEVER a ball on a stick
  const canopy: [number, number, number, number, THREE.Material][] = [
    [0, 6.4, -2, 2.6, leafM2], [-1.9, 5.9, -2.2, 2.0, leafM], [1.9, 6.0, -1.8, 2.1, leafM3],
    [-0.9, 7.6, -2.4, 1.9, leafM3], [1.1, 7.7, -2.2, 1.8, leafM], [0, 8.3, -2, 1.5, leafM2],
    [-2.6, 6.6, -1.2, 1.4, leafM], [2.7, 6.7, -2.8, 1.4, leafM3],
  ];
  for (const [cx, cy, cz, cr, cm] of canopy) {
    const s = new THREE.SphereGeometry(cr, 14, 10);
    const m = M88(cx, cy, cz); m.multiply(new THREE.Matrix4().makeScale(1, 0.62, 1));
    b.add(s, cm, m);
  }
  // oval leaves: flattened ellipsoids scattered on the canopy surface
  for (let i = 0; i < 26; i++) {
    const a = r() * Math.PI * 2, rr = 1.2 + r() * 2.2;
    const lx = Math.sin(a) * rr, lz = -2 + Math.cos(a) * rr * 0.8, ly = 5.4 + r() * 2.6;
    const leaf = new THREE.SphereGeometry(0.32, 8, 6);
    const m = M88(lx, ly, lz, r() * Math.PI); m.multiply(new THREE.Matrix4().makeScale(1, 0.25, 1.6));
    b.add(leaf, [leafM, leafM2, leafM3][i % 3], m);
  }
  // low branch toward the camera (south-west), drooping down to its tip —
  // LEO reaches its fruit. Tapered (thick at trunk, thin at tip) like a
  // real limb, NOT a straight beam.
  {
    const br = new THREE.CylinderGeometry(0.04, 0.12, 2.0, 8);
    const m = new THREE.Matrix4().makeRotationZ(Math.PI / 2 + 0.2).setPosition(0.85, 2.35, -1.35);
    m.multiply(new THREE.Matrix4().makeRotationY(0.5));
    b.add(br, trunkM, m);
    // 3 green apple fruits hanging from the low branch tip (ref: fruit-branch.jpg)
    // branch tip droops to ≈ (-0.09, 2.01, -1.35) — fruits cluster near it
    for (const [fx, fy, fz] of [[-0.1, 1.95, -1.2], [-0.35, 1.85, -1.0], [0.15, 2.05, -1.5]] as const) {
      const fr = new THREE.SphereGeometry(0.17, 12, 10);
      b.add(fr, fruitM, M88(fx, fy, fz));
      const st = new THREE.CylinderGeometry(0.02, 0.02, 0.16, 6);
      b.add(st, woodDarkM, M88(fx, fy + 0.2, fz));
    }
    // leaves on the low branch (west side, following the droop)
    for (let i = 0; i < 5; i++) {
      const leaf = new THREE.SphereGeometry(0.26, 8, 6);
      const m2 = M88(-0.1 - i * 0.25, 2.3 - i * 0.12, -1.2 + (i % 3) * 0.15, i);
      m2.multiply(new THREE.Matrix4().makeScale(1, 0.25, 1.6));
      b.add(leaf, leafM2, m2);
    }
  }
  // fruits dotted through the canopy (4, visible from below)
  for (const [fx, fy, fz] of [[-1.4, 5.2, -1.2], [1.6, 5.4, -2.6], [0.4, 5.0, -0.9], [-2.2, 5.6, -2.4]] as const) {
    b.add(new THREE.SphereGeometry(0.16, 12, 10), fruitM2, M88(fx, fy, fz));
  }

  // ---- PALMS (6, HARUS BANYAK — ref: beach-tropical.jpg) ----
  const palm = (x: number, z: number, h: number, lean: number, seed: number) => {
    const segs = 5;
    for (let i = 0; i < segs; i++) {
      const y0 = (i / segs) * h, y1 = ((i + 1) / segs) * h;
      const off0 = lean * (i / segs) * (i / segs), off1 = lean * ((i + 1) / segs) * ((i + 1) / segs);
      const seg = new THREE.CylinderGeometry(0.16 - i * 0.015, 0.19 - i * 0.015, h / segs + 0.1, 8);
      const m = new THREE.Matrix4().makeRotationZ(-0.12 * lean).setPosition(x + (off0 + off1) / 2, (y0 + y1) / 2, z);
      b.add(seg, palmTrunkM, m);
    }
    const topX = x + lean, topY = h;
    // fronds: 7 long drooping blades
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2 + seed;
      const fr = boxGeo(V(-0.18, -0.03, 0), V(0.18, 0.03, 2.4));
      const m = new THREE.Matrix4().makeRotationY(a)
        .multiply(new THREE.Matrix4().makeRotationX(0.5))
        .setPosition(topX, topY, z);
      b.add(fr, i % 2 ? palmLeafM : palmLeafM2, m);
    }
    // coconuts
    for (let i = 0; i < 3; i++) {
      const a = seed + i * 2.1;
      b.add(new THREE.SphereGeometry(0.16, 10, 8), coconutM,
        M88(topX + Math.sin(a) * 0.3, topY - 0.25, z + Math.cos(a) * 0.3));
    }
  };
  palm(-9, -6, 7.5, 0.8, 0.4); palm(-14, 2, 6.5, -0.6, 1.2); palm(8, -8, 8, 0.7, 2.0);
  palm(13, 1, 7, -0.8, 2.8); palm(-6, -12, 6, 0.5, 3.6); palm(16, -6, 7.5, 0.9, 4.4);

  // ---- bushes (5) + grass tufts (12, HARUS BANYAK) ----
  for (const [bx, bz, br] of [[-5, 3, 1.1], [6, 4, 1.3], [-12, -3, 1.0], [11, -4, 1.2], [3, 9, 0.9]] as const) {
    const bush = new THREE.SphereGeometry(br, 10, 8);
    const m = M88(bx, br * 0.45, bz); m.multiply(new THREE.Matrix4().makeScale(1, 0.6, 1));
    b.add(bush, bushM, m);
  }
  for (let i = 0; i < 12; i++) {
    const gx = -18 + r() * 36, gz = -8 + r() * 20;
    for (let k = 0; k < 3; k++) {
      const blade = new THREE.ConeGeometry(0.09, 0.7, 6);
      b.add(blade, grassM, M88(gx + (k - 1) * 0.16, 0.35, gz + (k % 2) * 0.12, k * 0.4));
    }
  }
  // ---- shells (8) + starfish (4) + rocks (8, HARUS BANYAK) ----
  for (let i = 0; i < 8; i++) {
    const sx = -12 + r() * 24, sz = -4 + r() * 14;
    const sh = new THREE.SphereGeometry(0.16, 10, 8);
    const m = M88(sx, 0.08, sz, r() * Math.PI); m.multiply(new THREE.Matrix4().makeScale(1, 0.45, 1.2));
    b.add(sh, i % 2 ? shellM : shellSandM, m);
  }
  for (const [sx, sz] of [[-3, 2.5], [5, -1], [-7, -5], [8, 6]] as const) {
    const star = new THREE.CylinderGeometry(0.3, 0.3, 0.07, 5);
    b.add(star, starM, M88(sx, 0.06, sz, 0.6));
  }
  for (let i = 0; i < 8; i++) {
    const rx = -16 + r() * 32, rz = -9 + r() * 18, rr = 0.3 + r() * 0.5;
    const rock = new THREE.SphereGeometry(rr, 10, 8);
    const m = M88(rx, rr * 0.35, rz, r() * Math.PI); m.multiply(new THREE.Matrix4().makeScale(1, 0.55, 0.8));
    b.add(rock, i % 2 ? rockM : rockM2, m);
  }

  // ---- CAMPFIRE at (2.6,1.6) — stone ring + teepee wood + flames (grouped,
  //  returned so world.ts can flicker + show/hide it per fireAt) ----
  const fire = new THREE.Group();
  {
    const fb = new Batch();
    // stone ring (8 stones)
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      fb.add(new THREE.SphereGeometry(0.16, 8, 6), stoneM,
        M88(2.6 + Math.sin(a) * 0.75, 0.1, 1.6 + Math.cos(a) * 0.75));
    }
    // teepee wood (5 logs leaning in)
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + 0.3;
      const log = new THREE.CylinderGeometry(0.06, 0.08, 1.1, 7);
      const m = new THREE.Matrix4().makeRotationZ(0.5 * Math.sin(a))
        .multiply(new THREE.Matrix4().makeRotationX(-0.5 * Math.cos(a)))
        .setPosition(2.6 + Math.sin(a) * 0.2, 0.45, 1.6 + Math.cos(a) * 0.2);
      fb.add(log, i % 2 ? woodM : woodDarkM, m);
    }
    fb.build(fire);
  }
  const flames: THREE.Mesh[] = [];
  const flameMat = new THREE.MeshBasicMaterial({ color: "#ff7a1a" });
  const flameMat2 = new THREE.MeshBasicMaterial({ color: "#ffc21a" });
  const flameMat3 = new THREE.MeshBasicMaterial({ color: "#ff3d00" });
  for (let i = 0; i < 3; i++) {
    const fl = new THREE.Mesh(new THREE.ConeGeometry(0.28 - i * 0.06, 0.9 - i * 0.18, 10),
      [flameMat3, flameMat, flameMat2][i]);
    fl.position.set(2.6 + (i - 1) * 0.08, 0.55 + i * 0.08, 1.6);
    fl.layers.set(NOINK);
    flames.push(fl); fire.add(fl);
  }
  const embers = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.45, 0.12, 10),
    new THREE.MeshBasicMaterial({ color: "#ff5a00" }));
  embers.position.set(2.6, 0.1, 1.6);
  embers.layers.set(NOINK);
  fire.add(embers);
  fire.visible = false;
  root.add(fire);

  b.build(root);
  return { fire, flames, embers, grassMats: [] };
};
