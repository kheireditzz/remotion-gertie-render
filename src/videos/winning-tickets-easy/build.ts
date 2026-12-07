// Static scenery for Lindbergh (Roosevelt Field 1927, the Atlantic, Le Bourget):
// grass airfields, the dirt runway, three wooden hangars, telephone poles + wires
// at the runway end (the near-miss), the ocean with white crests, the French coast,
// the Paris skyline + lights, trees/bushes/rocks (HARUS BANYAK). Plus the Spirit of
// St. Louis (Ryan NYP, 8.4 m, 14 m span — ref-photos/spirit-blueprint-3view.jpg),
// the $25,000 prize board and the route map easel. Merged batches (one mesh per
// material). Reuses the template's Batch / house / prop / addVeg / paint helpers.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { D0, SIGN_X, drawTicketFace } from "./story";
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


// ---------------- Winning Tickets world (Video 102) ----------------
// THREE sets only (Kondo: HARUS BANYAK, padat rapi, tanpa area kosong lebar):
// A. CONVENIENCE STORE interior (0,0) — wooden counter, 42-slot lottery
//    ticket dispenser rack on the back wall, goods shelves, fridge, window
//    to the street (Toronto skyline backdrop + CN Tower outside).
// B. OFFICE interior (30,0) — desk, beige CRT computer (2003, downloading),
//    paper stacks, mining map, PRIZE LIST board, drill-core samples, mini
//    printer (ticket strip extends in S11).
// C. TORONTO STREET exterior (60,0) — storefront row (middle shop = the
//    convenience store with a big glass window + interior nook), brick
//    houses, layered trees, street lamps, 2000s parked cars, MANY
//    pedestrians' sidewalks, CN Tower + Rogers Centre + skyline to the north.
// Refs: ontario-tic-tac-toe-ticket.jpg (yellow ticket, red title, 8 boards,
// diagonal singleton 29-24-12); convenience-store-lottery-counter.jpg
// (42-slot dispenser rack); toronto-street-2004.jpg (Yonge St, 2004);
// geologist-office-crt.jpg (beige CRTs); toronto-skyline-cn-tower.jpg.
// Anti-flicker: floor/wall planes sit 0.05-0.1 m apart, never coplanar.
// Camera safety: no tall prop within 5 m of any camera path (cameras stay
// south/west of their subjects, looking north/east — the rooms are 10 m deep).
// The HERO TICKET texture is drawTicketFace (story.ts) — the SAME drawing the
// cast.ts Fx cards use, so the numbers are always identical.
const MWT = (x: number, y: number, z: number, ry = 0) =>
  new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z);
const TWT = (x: number, y: number, z: number) => new THREE.Matrix4().makeTranslation(x, y, z);

/** hero ticket face (no glow) — 512x920, shared with cast.ts */
const ticketTex = () => ctex("wtTicket", 512, 920, (g) => drawTicketFace(g, 512, 920, [0, 0, 0]));
/** hero ticket face with all three singletons glowing gold (overlay plane) */
const ticketGlowTex = () => ctex("wtTicketGlow", 512, 920, (g) => drawTicketFace(g, 512, 920, [1, 1, 1]));
/** CRT screen (2003): blue desktop + download window + progress bar at 67% */
const crtTex = () => ctex("wtCrt", 256, 192, (g) => {
  g.fillStyle = "#2a5a9a"; g.fillRect(0, 0, 256, 192);
  g.fillStyle = "#e8e8e8"; g.fillRect(28, 30, 200, 120);
  g.fillStyle = "#1a3a6a"; g.fillRect(28, 30, 200, 22);
  g.fillStyle = "#ffffff"; g.font = "900 13px Arial, sans-serif"; g.textAlign = "left"; g.textBaseline = "middle";
  g.fillText("DOWNLOAD", 36, 41);
  g.fillStyle = "#241726"; g.font = "700 13px Arial, sans-serif";
  g.fillText("file.zip — 67%", 40, 72);
  g.strokeStyle = "#5a5a62"; g.lineWidth = 2; g.strokeRect(40, 88, 176, 18);
  g.fillStyle = "#3a9a4a"; g.fillRect(42, 90, 176 * 0.67, 14);
  g.fillStyle = "#8a8a92"; g.font = "700 11px Arial, sans-serif";
  g.fillText("3.2 MB of 4.8 MB", 40, 124);
  g.fillStyle = "#c8a24a"; g.beginPath(); g.arc(52, 164, 10, 0, Math.PI * 2); g.fill();
});
/** mining map (geological map: orange-brown zones + yellow contour lines) */
const mapTex = () => ctex("wtMap", 512, 384, (g, r) => {
  g.fillStyle = "#e8dcc0"; g.fillRect(0, 0, 512, 384);
  g.fillStyle = "#c87a3a"; g.beginPath(); g.ellipse(180, 170, 150, 100, 0.3, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#a85a2a"; g.beginPath(); g.ellipse(330, 220, 120, 80, -0.4, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#e8c45a"; g.lineWidth = 3;
  for (let i = 0; i < 6; i++) {
    g.beginPath(); g.ellipse(256, 192, 40 + i * 32, 28 + i * 22, 0.2, 0, Math.PI * 2); g.stroke();
  }
  g.strokeStyle = "#5a3a22"; g.lineWidth = 2;
  for (let i = 0; i < 8; i++) { const x = r() * 512, y = r() * 384; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 30 - r() * 60, y + 20 - r() * 40); g.stroke(); }
  g.fillStyle = "#c8352a"; g.font = "900 26px Arial, sans-serif"; g.textAlign = "center";
  g.fillText("X", 330, 220);
  g.fillStyle = "#ffd700"; g.beginPath(); g.arc(330, 205, 8, 0, Math.PI * 2); g.fill();
});
/** PRIZE LIST board (fixed prizes — the story's mechanism, diegetic prop) */
const prizeTex = () => ctex("wtPrize", 512, 640, (g) => {
  g.fillStyle = "#f4f1e8"; g.fillRect(0, 0, 512, 640);
  g.strokeStyle = "#241726"; g.lineWidth = 6; g.strokeRect(6, 6, 500, 628);
  g.fillStyle = "#c8352a"; g.font = "900 44px Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("PRIZE LIST", 256, 52);
  g.fillStyle = "#241726"; g.font = "700 30px Arial, sans-serif"; g.textAlign = "left";
  const rows: [string, string][] = [["$3", "500"], ["$5", "200"], ["$10", "100"], ["$20", "50"], ["$100", "10"], ["$250", "5"], ["$1,000", "1"], ["$10,000", "1"]];
  rows.forEach(([p, n], i) => {
    const y = 120 + i * 58;
    g.fillStyle = i % 2 ? "#e8e2d2" : "#f4f1e8"; g.fillRect(20, y - 24, 472, 48);
    g.fillStyle = "#241726"; g.fillText(p, 40, y);
    g.textAlign = "right"; g.fillText(n + " winners", 472, y); g.textAlign = "left";
  });
  g.fillStyle = "#7a1f1a"; g.font = "700 22px Arial, sans-serif";
  g.fillText("FIXED — printed first", 40, 600);
});
/** Toronto skyline backdrop seen through the store window (CN Tower centre) */
const skylineTex = () => ctex("wtSkyline", 512, 320, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 320);
  gr.addColorStop(0, "#7ab8e8"); gr.addColorStop(0.6, "#a8d0f0"); gr.addColorStop(1, "#f2d8a8");
  g.fillStyle = gr; g.fillRect(0, 0, 512, 320);
  g.fillStyle = "#ffffff";
  for (const [cx, cy, rx, ry] of [[90, 70, 60, 18], [200, 55, 80, 20], [330, 75, 70, 16], [430, 60, 60, 18]] as const) {
    g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); g.fill();
  }
  // CN Tower (centre-right): slender shaft + round pod + spire
  g.fillStyle = "#c8ccd2";
  g.fillRect(300, 90, 14, 170);
  g.beginPath(); g.ellipse(307, 100, 26, 12, 0, 0, Math.PI * 2); g.fill();
  g.fillRect(305, 40, 4, 52);
  // rooftops + towers
  g.fillStyle = "#8a7a68"; g.fillRect(0, 250, 512, 70);
  g.fillStyle = "#6a6a72";
  for (const [x, w, h] of [[20, 50, 60], [90, 60, 90], [180, 45, 70], [380, 55, 80], [450, 45, 55]] as const) {
    g.fillRect(x, 260 - h, w, h);
  }
  g.fillStyle = "#5a5a62";
  for (let i = 0; i < 40; i++) { g.fillRect(24 + (i % 8) * 58 + ((i / 8) | 0) * 6, 200 + ((i / 8) | 0) * 18, 8, 10); }
});
/** wood plank floor (warm store floorboards) */
const woodFloorTex = () => ctex("wtWoodFloor", 512, 512, (g, r) => {
  g.fillStyle = "#a8724a"; g.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 8; row++) {
    const y = row * 64;
    g.fillStyle = ["#9a6a42", "#b07a50", "#8a5f3c"][row % 3]; g.fillRect(0, y, 512, 62);
    g.strokeStyle = "#6a4a2a"; g.lineWidth = 3; g.strokeRect(-2, y, 516, 62);
    for (let k = 0; k < 6; k++) {
      g.strokeStyle = "rgba(90,60,30,0.35)"; g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(r() * 512, y + 8 + r() * 46); g.lineTo(r() * 512, y + 8 + r() * 46); g.stroke();
    }
    g.fillStyle = "#6a4a2a"; g.fillRect(((row * 173) % 512), y, 3, 62);
  }
});
/** striped awning (storefront, icon-only — no words on the sign) */
const awningTex = () => ctex("wtAwning", 512, 128, (g) => {
  for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#c8352a" : "#f4f1e8"; g.fillRect(i * 64, 0, 64, 128); }
});

export type WinningTicketsSet = {
  fire: THREE.Group; flames: THREE.Mesh[]; embers: THREE.Mesh;
  grassMats: THREE.MeshLambertMaterial[];
  counterTicketGlow: THREE.Mesh; deskTicketGlow: THREE.Mesh;
  printerStrip: THREE.Mesh; rackTicketStore: THREE.Mesh; rackTicketStreet: THREE.Mesh;
  windowBackdrop: THREE.Mesh; crtScreen: THREE.Mesh;
};
export type ScientistSet = WinningTicketsSet;
export type RandomSet = WinningTicketsSet;

/** build the whole static Winning Tickets world. Returns the per-frame
 *  animated pieces: ceiling-lamp glow (fire/flames/embers), the two ticket
 *  glow planes (counter + desk), the printer strip, the two dispenser-rack
 *  tic-tac-toe tickets (hidden from S14), the window backdrop + CRT screen. */
export const buildWinningTickets = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []): WinningTicketsSet => {
  const b = new Batch(), r = rng(102);
  sight = rays;
  void kit;
  // ---- materials (keys prefixed "wt" — lam() caches globally, must not
  // collide with other videos' keys) ----
  const floorM = lam("wtFloor", () => ({ map: woodFloorTex() }));
  const wallM = lam("wtWall", () => ({ map: plaster() }));
  const wallWarmM = lam("wtWallWarm", () => ({ color: "#e8dcc0" }));
  const ceilM = lam("wtCeil", () => ({ color: "#f4f1e8" }));
  const woodM = lam("wtWood", () => ({ color: "#8a6a44" }));
  const woodDarkM = lam("wtWoodDark", () => ({ color: "#5a4632" }));
  const woodLightM = lam("wtWoodLight", () => ({ color: "#b08a5a" }));
  const counterM = lam("wtCounter", () => ({ color: "#7a5230" }));
  const carpetM = lam("wtCarpet", () => ({ color: "#5a6a8a" }));
  const deskM = lam("wtDesk", () => ({ color: "#6a4a2a" }));
  const beigeM = lam("wtBeige", () => ({ color: "#d8cdb4" }));
  const beigeDarkM = lam("wtBeigeDark", () => ({ color: "#b8ad94" }));
  const steelM = lam("wtSteel", () => ({ color: "#3a3d42" }));
  const steelLightM = lam("wtSteelLight", () => ({ color: "#8a8e96" }));
  const blackM = lam("wtBlack", () => ({ color: "#1a1a20" }));
  const whiteM = lam("wtWhite", () => ({ color: "#f4f1e8" }));
  const paperM = lam("wtPaper", () => ({ color: "#f8f6f0" }));
  const greenM = lam("wtGreen", () => ({ color: "#3a7a4a" }));
  const redM = lam("wtRed", () => ({ color: "#c8352a" }));
  const brickM = lam("wtBrick", () => ({ map: brick() }));
  const roofM = lam("wtRoof", () => ({ color: "#4a4a52" }));
  const roofRedM = lam("wtRoofRed", () => ({ color: "#8a4a3a" }));
  const asphaltM = lam("wtAsphalt", () => ({ color: "#3a3a40" }));
  const sidewalkM = lam("wtSidewalk", () => ({ color: "#b8b4ac" }));
  const grassM = lam("wtGrass", () => ({ map: grass() }));
  const glassWarmM = lam("wtGlassWarm", () => ({ color: "#ffd98a" }));
  const fridgeM = lam("wtFridge", () => ({ color: "#c8d4d8" }));
  const goldM = lam("wtGold", () => ({ color: "#d9b45a" }));
  const coreM = lam("wtCore", () => ({ color: "#8a8a90" }));
  const awningM = lam("wtAwning", () => ({ map: awningTex() }));
  const slotCols = ["#c8352a", "#3f6fb5", "#5d7a3a", "#b5653f", "#7b5ac9", "#d9a441"].map((c, i) => lam("wtSlot" + i, () => ({ color: c })));

  // ================= SET A — CONVENIENCE STORE (0,0) =================
  // floor (raised 0.06: no z-fight with the street ground plane below)
  b.add(boxGeo(V(-6, -0.5, -5), V(6, 0, 5), 4), floorM);
  b.add(boxGeo(V(-6, 0, -5), V(6, 0.06, 5), 4), floorM);
  // walls: back (z=-5), west (x=-6), east (x=+6, with a WINDOW gap
  // x 0.5..3.5 z, y 1.1..2.6), south (z=+5, with a door gap).
  // WALLS 5.5 m HIGH: v1 had 3.4 m walls and the south cameras saw SKY
  // over the back wall top (the ceiling only covers the room footprint).
  b.add(boxGeo(V(-6, 0, -5), V(6, 5.5, -4.9), 4), wallM); // back
  b.add(boxGeo(V(-6, 0, -5), V(-5.9, 5.5, 5), 4), wallM); // west
  b.add(boxGeo(V(5.9, 0, -5), V(6, 5.5, 0.5), 4), wallM); // east, south of window
  b.add(boxGeo(V(5.9, 0, 3.5), V(6, 5.5, 5), 4), wallM); // east, north of window
  b.add(boxGeo(V(5.9, 0, 0.5), V(6, 1.1, 3.5), 4), wallM); // below window
  b.add(boxGeo(V(5.9, 2.6, 0.5), V(6, 5.5, 3.5), 4), wallM); // above window
  b.add(boxGeo(V(-6, 0, 4.9), V(-1.2, 5.5, 5), 4), wallM); // south, west of door
  b.add(boxGeo(V(1.2, 0, 4.9), V(6, 5.5, 5), 4), wallM); // south, east of door
  b.add(boxGeo(V(-1.2, 2.4, 4.9), V(1.2, 5.5, 5), 4), wallM); // above door
  b.add(boxGeo(V(-6, 5.5, -5), V(6, 5.65, 5), 4, true), ceilM); // ceiling (bottom face: v2 — without it the sky showed through at the top of low/eye-level shots)
  // door (south wall, glass door with a frame)
  b.add(boxGeo(V(-1.1, 0, 4.92), V(1.1, 2.4, 4.98)), woodDarkM);
  // ---- counter (x -2.2..2.2, z -1.4..-0.7, top y=1.02) ----
  b.add(boxGeo(V(-2.2, 0, -1.4), V(2.2, 0.96, -0.7), 2), counterM);
  b.add(boxGeo(V(-2.3, 0.96, -1.5), V(2.3, 1.02, -0.6), 2), woodLightM); // counter top
  b.add(boxGeo(V(-2.2, 0.3, -0.68), V(2.2, 0.36, -0.62)), woodDarkM); // trim
  // ---- dispenser rack on the back wall (42 slots, 6 cols x 7 rows) ----
  b.add(boxGeo(V(-3.7, 1.05, -4.9), V(-1.1, 3.05, -4.82)), woodDarkM); // rack frame back
  b.add(boxGeo(V(-3.7, 1.05, -4.86), V(-3.62, 3.05, -4.8)), woodDarkM);
  b.add(boxGeo(V(-1.18, 1.05, -4.86), V(-1.1, 3.05, -4.8)), woodDarkM);
  for (let col = 0; col < 6; col++) {
    for (let row = 0; row < 7; row++) {
      if (col === 2 && row === 3) continue; // the tic-tac-toe slot (separate mesh)
      const x = -3.6 + col * 0.4 + 0.2, y = 1.1 + row * 0.27 + 0.135;
      b.add(boxGeo(V(x - 0.17, y - 0.11, -4.84), V(x + 0.17, y + 0.11, -4.8)), slotCols[(col + row) % 6]);
    }
  }
  // ---- second dispenser rack on the back wall (east section, x 1.2..3.8) ----
  // v2 (still gate): the S1 hook showed a bare beige back wall east of the
  // first rack; the rack now runs the full wall (HARUS BANYAK, no empty wall).
  b.add(boxGeo(V(1.2, 1.05, -4.9), V(3.8, 3.05, -4.82)), woodDarkM); // rack frame back
  b.add(boxGeo(V(1.2, 1.05, -4.86), V(1.28, 3.05, -4.8)), woodDarkM);
  b.add(boxGeo(V(3.72, 1.05, -4.86), V(3.8, 3.05, -4.8)), woodDarkM);
  for (let col = 0; col < 6; col++) {
    for (let row = 0; row < 7; row++) {
      const x = 1.3 + col * 0.4 + 0.2, y = 1.1 + row * 0.27 + 0.135;
      b.add(boxGeo(V(x - 0.17, y - 0.11, -4.84), V(x + 0.17, y + 0.11, -4.8)), slotCols[(col + row + 3) % 6]);
    }
  }
  // ---- goods shelves on the west wall (3 rows, MANY colourful goods) ----
  for (let s = 0; s < 3; s++) {
    const y = 0.9 + s * 0.8;
    b.add(boxGeo(V(-5.85, y, -4), V(-5.55, y + 0.06, 1), 2), woodM); // shelf board
    for (let k = 0; k < 12; k++) {
      const z = -3.8 + k * 0.42, c = slotCols[(s * 3 + k) % 6];
      const h = 0.18 + ((k * 7 + s * 3) % 3) * 0.08;
      b.add(boxGeo(V(-5.82, y + 0.06, z - 0.14), V(-5.62, y + 0.06 + h, z + 0.14)), c);
    }
  }
  // ---- fridge on the east wall (glass door + drinks inside) ----
  b.add(boxGeo(V(5.3, 0, -3.9), V(5.95, 2.1, -2.9)), fridgeM);
  b.add(boxGeo(V(5.3, 2.1, -3.9), V(5.95, 2.2, -2.9)), steelLightM);
  for (let s = 0; s < 3; s++) {
    for (let k = 0; k < 4; k++) {
      const z = -3.75 + k * 0.24, c = slotCols[(s + k) % 6];
      b.add(boxGeo(V(5.45, 0.4 + s * 0.5, z - 0.08), V(5.6, 0.4 + s * 0.5 + 0.34, z + 0.08)), c);
    }
  }
  // ---- cash register + lottery terminal + candy jars on the counter ----
  b.add(boxGeo(V(1.35, 1.02, -1.3), V(1.85, 1.32, -0.85)), blackM); // register body
  b.add(boxGeo(V(1.4, 1.32, -1.25), V(1.8, 1.52, -1.2)), steelLightM); // register screen
  b.add(boxGeo(V(-1.85, 1.02, -1.3), V(-1.35, 1.28, -0.85)), blackM); // terminal
  b.add(boxGeo(V(-1.8, 1.28, -1.25), V(-1.4, 1.44, -1.2)), greenM); // terminal screen
  for (const [jx, col] of [[-0.9, "#c8352a"], [2.05, "#d9a441"]] as const) {
    b.add(new THREE.CylinderGeometry(0.09, 0.09, 0.3, 10), steelLightM, TWT(jx, 1.17, -0.85));
    for (let k = 0; k < 5; k++) {
      b.add(new THREE.SphereGeometry(0.035, 8, 6), lam("wtCandy" + col, () => ({ color: col })), TWT(jx - 0.04 + (k % 3) * 0.04, 1.08 + Math.floor(k / 3) * 0.07, -0.85));
    }
  }
  // ---- mailbox on the counter (S10) + envelope stack ----
  // MOVED to x 0.75..1.25: v1 sat at x 1.65..2.15, half-INSIDE the cash
  // register (x 1.35..1.85) and out of the S10 camera frame.
  b.add(boxGeo(V(0.75, 1.02, -1.25), V(1.25, 1.37, -0.85)), woodM); // mailbox
  b.add(boxGeo(V(0.9, 1.37, -1.15), V(1.1, 1.4, -0.95)), blackM); // slot
  b.add(boxGeo(V(0.75, 1.02, -1.25), V(0.8, 1.3, -0.85)), redM); // flag
  for (let k = 0; k < 3; k++) {
    b.add(boxGeo(V(-1.45, 1.02 + k * 0.015, -1.15), V(-1.05, 1.035 + k * 0.015, -0.9)), paperM, MWT(-1.25, 1.03 + k * 0.015, -1.02, 0.1 * k));
  }
  // ---- dollar bills (S2: won $3 — also visible on the counter in S1) ----
  for (let k = 0; k < 3; k++) {
    b.add(boxGeo(V(-0.5 + k * 0.05, 1.02, -0.95 + k * 0.1), V(-0.34 + k * 0.05, 1.028, -0.88 + k * 0.1)), greenM);
  }

  // ================= SET B — OFFICE (30,0) =================
  b.add(boxGeo(V(25, -0.5, -4), V(35, 0, 4), 4), carpetM);
  b.add(boxGeo(V(25, 0, -4), V(35, 0.06, 4), 4), carpetM);
  b.add(boxGeo(V(25, 0, -4), V(35, 5.0, -3.9), 4), wallWarmM); // north
  b.add(boxGeo(V(25, 0, -4), V(25.1, 5.0, 4), 4), wallWarmM); // west
  b.add(boxGeo(V(34.9, 0, -4), V(35, 5.0, 4), 4), wallWarmM); // east
  b.add(boxGeo(V(25, 0, 3.9), V(35, 5.0, 4), 4), wallWarmM); // south
  b.add(boxGeo(V(25, 5.0, -4), V(35, 5.15, 4), 4, true), ceilM); // ceiling (bottom face: v2 — same fix as the store ceiling)
  // (office walls 5.0 m — same sky-over-wall fix as the store, v1 was 3.2 m)
  // ---- desk (x 28.8..31.2, z -2.0..-1.0, top y=0.78) ----
  b.add(boxGeo(V(28.8, 0, -2.0), V(31.2, 0.72, -1.0), 2), deskM);
  b.add(boxGeo(V(28.7, 0.72, -2.1), V(31.3, 0.78, -0.9), 2), woodLightM); // desk top
  b.add(boxGeo(V(28.9, 0, -1.95), V(29.1, 0.72, -1.05)), woodDarkM); // legs
  b.add(boxGeo(V(30.9, 0, -1.95), V(31.1, 0.72, -1.05)), woodDarkM);
  // ---- CRT computer (beige box, screen faces south) + keyboard + mouse ----
  b.add(boxGeo(V(29.1, 0.78, -1.75), V(29.7, 1.28, -1.25)), beigeM); // CRT body
  b.add(boxGeo(V(29.08, 0.76, -1.77), V(29.72, 0.8, -1.23)), beigeDarkM); // CRT base
  // ---- paper stacks on the desk + floor ----
  for (const [px, pz, ry] of [[30.5, -1.7, 0.1], [30.9, -1.2, -0.08], [28.95, -1.15, 0.2], [32.5, -2.5, 0.05]] as const) {
    b.add(boxGeo(V(px - 0.2, 0.78, pz - 0.15), V(px + 0.2, 0.92, pz + 0.15)), paperM, MWT(px, 0.78, pz, ry));
  }
  b.add(boxGeo(V(27.5, 0.06, -3.2), V(28.1, 0.5, -2.6)), paperM); // floor stack
  // ---- dollar bills on the desk (S2) ----
  for (let k = 0; k < 3; k++) {
    b.add(boxGeo(V(30.45 + k * 0.04, 0.78, -1.35 + k * 0.09), V(30.61 + k * 0.04, 0.788, -1.28 + k * 0.09)), greenM);
  }
  // ---- drill-core samples on the desk (grey cylinders, one with gold) ----
  for (const [cx, cz, ry] of [[30.4, -1.85, 0.3], [30.7, -1.85, -0.2], [30.55, -1.6, 1.2]] as const) {
    const cyl = new THREE.CylinderGeometry(0.045, 0.045, 0.5, 10);
    cyl.rotateZ(Math.PI / 2);
    b.add(cyl, coreM, MWT(cx, 0.83, cz, ry));
  }
  b.add(new THREE.SphereGeometry(0.02, 8, 6), goldM, TWT(30.42, 0.88, -1.83));
  b.add(new THREE.SphereGeometry(0.016, 8, 6), goldM, TWT(30.68, 0.88, -1.87));
  // ---- mini printer behind the desk (31.8,-3.2) ----
  b.add(boxGeo(V(31.4, 0, -3.5), V(32.2, 0.55, -2.9)), beigeM);
  b.add(boxGeo(V(31.45, 0.55, -3.45), V(32.15, 0.62, -2.95)), beigeDarkM);
  b.add(boxGeo(V(31.6, 0.62, -3.2), V(32.0, 0.66, -3.0)), blackM); // slot
  // ---- office chair (empty — Raka stands) ----
  b.add(boxGeo(V(29.7, 0.45, -3.05), V(30.3, 0.52, -2.55)), blackM); // seat
  b.add(boxGeo(V(29.7, 0.52, -3.05), V(30.3, 1.25, -2.95)), blackM); // back
  b.add(new THREE.CylinderGeometry(0.04, 0.04, 0.45, 8), steelM, TWT(30, 0.22, -2.8));
  b.add(new THREE.CylinderGeometry(0.3, 0.32, 0.04, 10), steelM, TWT(30, 0.03, -2.8));
  // ---- filing cabinet + bookshelf (east wall, MANY books) ----
  b.add(boxGeo(V(34.3, 0, -3.5), V(34.85, 1.8, -2.7)), steelLightM);
  for (let s = 0; s < 3; s++) b.add(boxGeo(V(34.32, 0.55 + s * 0.55, -3.48), V(34.83, 0.6 + s * 0.55, -2.72)), steelM);
  b.add(boxGeo(V(34.6, 0, 0), V(34.9, 2.4, 3)), woodM); // bookshelf back
  for (let s = 0; s < 3; s++) {
    b.add(boxGeo(V(34.55, 0.6 + s * 0.6, 0.1), V(34.88, 0.66 + s * 0.6, 2.9)), woodM);
    for (let k = 0; k < 9; k++) {
      const c = slotCols[(s * 2 + k) % 6];
      b.add(boxGeo(V(34.58, 0.66 + s * 0.6, 0.2 + k * 0.3), V(34.86, 0.66 + s * 0.6 + 0.34 + ((k * 5) % 3) * 0.04, 0.2 + k * 0.3 + 0.24)), c);
    }
  }

  // ================= SET C — TORONTO STREET (60,0) =================
  // ground: grass base + road + sidewalks (raised 0.05-0.1: no z-fight)
  b.add(boxGeo(V(42, -0.5, -14), V(80, 0, 14), 12), grassM);
  b.add(boxGeo(V(44, 0, -2), V(78, 0.06, 2), 12), asphaltM); // road
  b.add(boxGeo(V(44, 0.06, -4.5), V(78, 0.12, -2), 12), sidewalkM); // north sidewalk
  b.add(boxGeo(V(44, 0.06, 2), V(78, 0.12, 4.5), 12), sidewalkM); // south sidewalk
  // road centre dashes + crosswalk at the storefront (x=60)
  for (let k = 0; k < 11; k++) b.add(boxGeo(V(45 + k * 3, 0.06, -0.15), V(46.5 + k * 3, 0.07, 0.15)), whiteM);
  for (let k = 0; k < 6; k++) b.add(boxGeo(V(59.2 + k * 0.35, 0.06, -2), V(59.45 + k * 0.35, 0.07, 2)), whiteM);
  // ---- storefront row (north side, z=-6.5): 3 shops, middle = convenience ----
  for (const [sx, col] of [[52, "#8a4a3a"], [60, "#3f6fb5"], [68, "#5d7a3a"]] as const) {
    // facade: brick front + parapet + awning (icon-only sign, no words)
    b.add(boxGeo(V(sx - 4, 0, -7.2), V(sx + 4, 3.6, -6.4), 4), brickM);
    b.add(boxGeo(V(sx - 4, 3.6, -7.2), V(sx + 4, 4.0, -6.4), 4), lam("wtShop" + sx, () => ({ color: col })));
    b.add(boxGeo(V(sx - 3.8, 2.9, -6.35), V(sx + 3.8, 3.3, -6.1), 4), awningM);
    b.add(boxGeo(V(sx - 1.2, 0, -6.4), V(sx + 1.2, 2.9, -6.35)), woodDarkM); // door frame
    b.add(boxGeo(V(sx - 1.0, 0.1, -6.38), V(sx + 1.0, 2.8, -6.34)), glassWarmM); // door glass
  }
  // side shop windows (small, warm glass)
  for (const [wx, wz] of [[49, -6.4], [55, -6.4], [65, -6.4], [71, -6.4]] as const) {
    b.add(boxGeo(V(wx - 1.1, 0.9, -6.42), V(wx + 1.1, 2.6, -6.38)), glassWarmM);
  }
  // ---- convenience store interior nook (behind the big glass window) ----
  // floor + back wall + side walls (visible through the window in S14)
  b.add(boxGeo(V(56.5, 0.12, -9.2), V(63.5, 0.18, -6.5), 4), floorM);
  b.add(boxGeo(V(56.5, 0.12, -9.2), V(63.5, 3.4, -9.1), 4), wallWarmM);
  b.add(boxGeo(V(56.5, 0.12, -9.2), V(56.6, 3.4, -6.5), 4), wallWarmM);
  b.add(boxGeo(V(63.4, 0.12, -9.2), V(63.5, 3.4, -6.5), 4), wallWarmM);
  b.add(boxGeo(V(56.5, 3.4, -9.2), V(63.5, 3.55, -6.5), 4), ceilM);
  // nook dispenser rack (same 42-slot layout, smaller: 6 cols x 4 rows)
  b.add(boxGeo(V(57.2, 1.05, -9.08), V(59.6, 2.2, -9.0)), woodDarkM);
  for (let col = 0; col < 6; col++) {
    for (let row = 0; row < 4; row++) {
      if (col === 2 && row === 2) continue; // the tic-tac-toe slot (separate mesh)
      const x = 57.3 + col * 0.4 + 0.2, y = 1.1 + row * 0.27 + 0.135;
      b.add(boxGeo(V(x - 0.17, y - 0.11, -8.98), V(x + 0.17, y + 0.11, -8.94)), slotCols[(col + row) % 6]);
    }
  }
  // nook counter + a few goods
  b.add(boxGeo(V(61.5, 0.18, -8.6), V(63.3, 1.1, -7.9), 2), counterM);
  for (let k = 0; k < 5; k++) {
    b.add(boxGeo(V(61.6 + k * 0.3, 1.1, -8.4), V(61.85 + k * 0.3, 1.35 + (k % 2) * 0.1, -8.1)), slotCols[k % 6]);
  }
  // ---- brick houses (south side, z=+7..+11, 2-3 storeys, HARUS BANYAK) ----
  for (const [hx, hw, hh2, roof] of [[48, 6, 5.5, "wtRoof"], [56, 7, 7, "wtRoofRed"], [64, 6, 5.5, "wtRoof"], [72, 7, 7, "wtRoofRed"]] as const) {
    const roofMat = roof === "wtRoof" ? roofM : roofRedM;
    b.add(boxGeo(V(hx - hw / 2, 0.12, 7), V(hx + hw / 2, hh2, 11), 4), brickM);
    // pitched roof: two slabs + gable ends
    const slab = new THREE.BoxGeometry(hw + 0.4, 0.14, 2.6);
    const m1 = new THREE.Matrix4().makeRotationX(0.5); m1.setPosition(hx, hh2 + 0.9, 8.0);
    const m2 = new THREE.Matrix4().makeRotationX(-0.5); m2.setPosition(hx, hh2 + 0.9, 10.0);
    b.add(slab, roofMat, m1); b.add(slab, roofMat, m2);
    b.add(boxGeo(V(hx + hw / 2 - 0.9, hh2, 8.6), V(hx + hw / 2 - 0.4, hh2 + 1.2, 9.1)), brickM); // chimney
    // warm windows (2 floors) + door
    for (const wy of [1.6, 3.6]) {
      if (wy > hh2 - 1) continue;
      for (const wx of [hx - hw / 2 + 1.2, hx + hw / 2 - 1.2]) {
        b.add(boxGeo(V(wx - 0.55, wy - 0.7, 6.95), V(wx + 0.55, wy + 0.7, 7.05)), glassWarmM);
      }
    }
    b.add(boxGeo(V(hx - 0.5, 0.12, 6.95), V(hx + 0.5, 2.2, 7.05)), woodDarkM); // door
  }
  // ---- trees (layered canopies), bushes, grass tufts (HARUS BANYAK) ----
  const treeSpots: [number, number, number, number][] = [
    [47, -3.6, 5.5, 11], [54, 3.6, 6.5, 23], [58, -3.6, 5, 37], [63, 3.6, 7, 51],
    [69, -3.6, 5.5, 67], [74, 3.6, 6, 83], [76, -3.6, 5, 97], [45, 3.6, 6.5, 113],
  ];
  for (const [tx, tz, th, seed] of treeSpots) addVeg(b, th > 6 ? "tall" : "fat", tx, 0.12, tz, th, seed, 0);
  for (const [bx, bz, seed] of [[50, 5.2, 7], [66, -5.4, 19], [72, 5.2, 31], [48, -5.4, 43]] as const) {
    addVeg(b, "bush", bx, 0.12, bz, 1.1, seed, 1);
  }
  for (let k = 0; k < 40; k++) {
    const gx = 44 + r() * 34, gz = r() < 0.5 ? 4.8 + r() * 2.5 : -5 + r() * 0.4;
    addGrassTuft(b, gx, gz, 200 + k * 13);
  }
  // ---- street lamps (4) ----
  for (const [lx, lz] of [[48, -2.6], [60, 2.6], [70, -2.6], [76, 2.6]] as const) {
    b.add(new THREE.CylinderGeometry(0.06, 0.08, 4.6, 8), steelM, TWT(lx, 2.42, lz));
    b.add(boxGeo(V(lx - 0.05, 4.6, lz - 0.05), V(lx + 0.55, 4.75, lz + 0.05)), steelM); // arm
    b.add(boxGeo(V(lx + 0.4, 4.5, lz - 0.12), V(lx + 0.7, 4.72, lz + 0.12)), blackM); // head
    b.add(new THREE.SphereGeometry(0.09, 8, 6), lam("wtLamp", () => ({ color: "#ffe9a8" })), TWT(lx + 0.55, 4.48, lz));
  }
  // ---- parked 2000s cars (3: sedan, minivan, sedan) ----
  const car = (cx: number, cz: number, yaw: number, bodyCol: string, van: boolean) => {
    const bm = lam("wtCar" + bodyCol, () => ({ color: bodyCol }));
    const wm = lam("wtCarWin", () => ({ color: "#2a3a4a" }));
    const len = van ? 4.8 : 4.2;
    b.add(boxGeo(V(-len / 2, 0.35, -0.9), V(len / 2, 1.05, 0.9)), bm, MWT(cx, 0, cz, yaw));
    b.add(boxGeo(V(-len / 2 + 0.5, 1.05, -0.8), V(len / 2 - 0.9, 1.7, 0.8)), bm, MWT(cx, 0, cz, yaw));
    b.add(boxGeo(V(-len / 2 + 0.55, 1.1, -0.82), V(len / 2 - 0.95, 1.65, 0.82)), wm, MWT(cx, 0, cz, yaw));
    for (const [wx, wz] of [[-len / 2 + 0.8, -0.92], [-len / 2 + 0.8, 0.92], [len / 2 - 0.8, -0.92], [len / 2 - 0.8, 0.92]] as const) {
      const wh = new THREE.CylinderGeometry(0.34, 0.34, 0.22, 12);
      wh.rotateX(Math.PI / 2);
      b.add(wh, blackM, MWT(cx + wx, 0.34, cz + wz, yaw));
    }
    b.add(boxGeo(V(len / 2 - 0.05, 0.6, -0.7), V(len / 2 + 0.02, 0.8, 0.7)), lam("wtHead", () => ({ color: "#fff2cc" })), MWT(cx, 0, cz, yaw));
  };
  car(50, -2.9, 0, "#2f5f4a", false);
  car(66, 2.9, Math.PI, "#b8bcc0", true);
  car(73, -2.9, 0, "#6a2a30", false);
  // ---- traffic light (corner, hanging over the road) ----
  b.add(new THREE.CylinderGeometry(0.07, 0.09, 5.2, 8), steelM, TWT(57.5, 2.6, 2.6));
  b.add(boxGeo(V(57.5, 5.1, 2.6), V(60.5, 5.25, 2.75)), steelM); // arm over the road
  b.add(boxGeo(V(59.8, 4.3, 2.6), V(60.2, 5.1, 2.75)), blackM); // head
  b.add(new THREE.SphereGeometry(0.09, 8, 6), lam("wtTLRed", () => ({ color: "#c8352a" })), TWT(60, 4.9, 2.78));
  b.add(new THREE.SphereGeometry(0.09, 8, 6), lam("wtTLYel", () => ({ color: "#d9a441" })), TWT(60, 4.7, 2.78));
  b.add(new THREE.SphereGeometry(0.09, 8, 6), lam("wtTLGrn", () => ({ color: "#37d67a" })), TWT(60, 4.5, 2.78));
  // ---- CN Tower (60,-50) + Rogers Centre dome + skyline towers ----
  b.add(new THREE.CylinderGeometry(0.9, 1.8, 38, 12), lam("wtCNTower", () => ({ color: "#d8dce0" })), TWT(60, 19, -50));
  b.add(new THREE.CylinderGeometry(3.4, 2.4, 4, 12), lam("wtCNPod", () => ({ color: "#b8bcc0" })), TWT(60, 30, -50));
  b.add(new THREE.CylinderGeometry(0.15, 0.35, 12, 8), steelLightM, TWT(60, 44, -50));
  const dome = new THREE.SphereGeometry(7, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2);
  b.add(dome, lam("wtDome", () => ({ color: "#e8e8ea" })), new THREE.Matrix4().makeScale(1, 0.55, 1).setPosition(48, 0, -45));
  for (const [tx, tz, tw, th] of [[44, -38, 10, 18], [52, -42, 9, 14], [70, -40, 12, 22], [77, -36, 8, 12]] as const) {
    b.add(boxGeo(V(tx - tw / 2, 0, tz - tw / 2), V(tx + tw / 2, th, tz + tw / 2)), lam("wtTower" + tx, () => ({ color: "#8a97a8" })));
  }

  b.build(root);

  // ---- separate meshes (animated per frame in world.ts) ----
  // ceiling lamp glow group (fire interface: warm panels in store + office)
  const fire = new THREE.Group();
  const flames: THREE.Mesh[] = [];
  const panelMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.45, 1.05) });
  for (const [px, py, pz] of [[-2, 5.48, 0], [3, 5.48, 0], [28, 4.98, 0], [32, 4.98, 0]] as const) {
    const panel = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.06, 0.9), panelMat);
    panel.position.set(px, py, pz);
    panel.layers.set(0);
    fire.add(panel);
    flames.push(panel);
  }
  root.add(fire);
  // Pendant lamp over the counter — v2 (still gate): v1 was a bare orange
  // ball on a hair-thin cord dead-centre of the frame and read as a floating
  // orb. Now it has a real enamel shade + a thicker cord, and it hangs
  // off-centre (x 1.6) so it never sits in the middle of a shot.
  const embers = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8),
    new THREE.MeshBasicMaterial({ color: "#ff9a3a" }));
  embers.position.set(1.6, 2.2, -1.2); // warm bulb over the counter
  embers.layers.set(0);
  fire.add(embers);
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.32, 0.26, 16, 1, true),
    lam("wtShade", () => ({ color: "#3a6b4a", side: THREE.DoubleSide })));
  shade.position.set(1.6, 2.34, -1.2); // enamel shade over the bulb
  shade.layers.set(0);
  fire.add(shade);
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 3.25, 6),
    new THREE.MeshBasicMaterial({ color: "#3a2a1a" }));
  cord.position.set(1.6, 3.85, -1.2); // pendant cord: ceiling (5.5) -> bulb (2.2)
  cord.layers.set(0);
  fire.add(cord);
  // hero ticket on the counter — LIES FLAT on the counter top (rotation.x
  // -PI/2), title NORTH (canvas-top -> -z, away from the south camera, so
  // the text reads upright from the south). v1 stood VERTICAL facing north,
  // so south cameras saw its mirrored back. Size 0.48x0.86 fits the 0.9 m
  // deep counter top (z -1.48..-0.62).
  const ticketGroup = new THREE.Group();
  ticketGroup.position.set(0, 1.045, -1.05);
  const ticketMat = lam("wtTicketMat", () => ({ map: ticketTex(), side: THREE.DoubleSide }));
  const ticketPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.48, 0.86), ticketMat);
  ticketPlane.rotation.x = -Math.PI / 2;
  ticketGroup.add(ticketPlane);
  const glowMat = new THREE.MeshLambertMaterial({ map: ticketGlowTex(), transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false });
  const counterTicketGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.48, 0.86), glowMat);
  counterTicketGlow.rotation.x = -Math.PI / 2;
  counterTicketGlow.position.y = 0.004;
  ticketGroup.add(counterTicketGlow);
  root.add(ticketGroup);
  // hero ticket on the office desk (same: flat, title north; slight in-plane
  // skew via the plane's own rotation.z so the group stays level).
  const deskGroup = new THREE.Group();
  deskGroup.position.set(30.3, 0.795, -1.4);
  const deskTicket = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.9), ticketMat);
  deskTicket.rotation.set(-Math.PI / 2, 0, 0.06);
  deskGroup.add(deskTicket);
  const deskGlowMat = new THREE.MeshLambertMaterial({ map: ticketGlowTex(), transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false });
  const deskTicketGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.9), deskGlowMat);
  deskTicketGlow.rotation.set(-Math.PI / 2, 0, 0.06);
  deskTicketGlow.position.y = 0.004;
  deskGroup.add(deskTicketGlow);
  root.add(deskGroup);
  // CRT screen (faces south, +z)
  const crtScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.38),
    new THREE.MeshBasicMaterial({ map: crtTex() }));
  crtScreen.position.set(29.4, 1.03, -1.235);
  root.add(crtScreen);
  // mining map on the office north wall (faces south)
  const mapPlane = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.95),
    lam("wtMapMat", () => ({ map: mapTex() })));
  mapPlane.position.set(30, 2.0, -3.88);
  root.add(mapPlane);
  // PRIZE LIST board on the office west wall (faces east)
  const prizePlane = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.87),
    lam("wtPrizeMat", () => ({ map: prizeTex() })));
  prizePlane.position.set(25.12, 1.9, 0);
  prizePlane.rotation.y = Math.PI / 2;
  root.add(prizePlane);
  // window backdrop (Toronto skyline + CN Tower) outside the store window
  const windowBackdrop = new THREE.Mesh(new THREE.PlaneGeometry(6, 3.75),
    new THREE.MeshBasicMaterial({ map: skylineTex() }));
  windowBackdrop.position.set(7.6, 1.9, 2.0);
  windowBackdrop.rotation.y = -Math.PI / 2;
  root.add(windowBackdrop);
  // printer strip (slides out of the mini printer in S11; scale.z animated)
  const stripGeo = new THREE.BoxGeometry(0.34, 0.012, 0.5);
  stripGeo.translate(0, 0, 0.25);
  const printerStrip = new THREE.Mesh(stripGeo, paperM);
  printerStrip.position.set(31.8, 0.6, -2.92);
  printerStrip.scale.set(1, 1, 0.05);
  root.add(printerStrip);
  // dispenser-rack tic-tac-toe tickets (hidden from S14 — game pulled)
  const rackTicketStore = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.22), ticketMat);
  rackTicketStore.position.set(-2.6, 2.05, -4.79);
  root.add(rackTicketStore);
  const rackTicketStreet = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.22), ticketMat);
  rackTicketStreet.position.set(58.1, 1.78, -8.93);
  root.add(rackTicketStreet);

  return {
    fire, flames, embers, grassMats: [grassM],
    counterTicketGlow, deskTicketGlow,
    printerStrip, rackTicketStore, rackTicketStreet,
    windowBackdrop, crtScreen,
  };
};
export const buildScientist = buildWinningTickets;
export const buildRandomNumbers = buildWinningTickets;
