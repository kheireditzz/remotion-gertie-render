// Static scenery for Jessica Watson: Sydney Harbour at both ends (Opera House +
// Harbour Bridge + city + quays), the pink yacht Ella's Pink Lady, the giant grey
// cargo ship, Cape Horn cliffs, the school, the Atlantic storm waves, lane buoys,
// distant islands. Merged batches (one mesh per material). Reuses the template's
// Batch / house / prop / addVeg / paint helpers.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { D0 } from "./story";
import { brick, rng, ctex, rep, facadeHD, roofHD, stoneHD, planks, sailTex, labelTex, hullMarkTex, containerTex, shellTex, strata, waveTex, foamTex } from "./paint";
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
export const house = (b: Batch, x: number, z: number, yaw: number, w: number, d: number, h: number, si: number, y = D0, force = false) => {
  const across = Math.abs(Math.sin(yaw)) > 0.5, hx = (across ? d : w) / 2 + 0.6, hz = (across ? w : d) / 2 + 0.6;
  // force=true: the house IS a shot's subject, so its own sight line passing
  // through it is intentional (QA 4 Des: the school was never built because
  // the S6a sight line crosses its box and inTheWay skipped it).
  if (!force && inTheWay(x - hx, x + hx, y, y + h + d * 0.42 + 1.2, z - hz, z + hz)) return;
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

// ---------------- Sydney Harbour + the open sea: Jessica Watson ----------------
// The world of a 16-year-old sailing solo around the world. Everything must read
// as the real thing in 1 second: ELLA'S PINK LADY — a pink 34-foot yacht (pink
// hull with white stripe, white deck, cabin with dark windows, tall mast, boom,
// white mainsail + jib, rigging, railings, wheel, orange life ring); the GIANT
// GREY CARGO SHIP (dark hull, stacked colourful containers, white bridge tower,
// funnel) that smashed her mast; SYDNEY HARBOUR at both ends (Opera House white
// shells, Harbour Bridge steel arch, city buildings, crowded quays); CAPE HORN
// (dark rocky cliffs); the SCHOOL (brick building + flagpole + yard); the
// ATLANTIC STORM (giant blue wave humps with white foam crests). No flat grey
// planes, no faceted toys.

/** thin cylinder between two points (rigging, rails, flagpoles) */
const strut = (a: THREE.Vector3, b: THREE.Vector3, r: number, mat: THREE.Material) => {
  const d = new THREE.Vector3().subVectors(b, a), len = d.length();
  const g = new THREE.CylinderGeometry(r, r, len, 6);
  g.applyMatrix4(new THREE.Matrix4().compose(
    new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5),
    new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()), V(1, 1, 1)));
  return { geo: g, mat };
};

/** ELLA'S PINK LADY (moves with Jessica — built as its own group, positioned
 *  per frame in world.ts). A real 34-foot sailing yacht, bow toward +x: PINK
 *  hull with a white stripe, ROUNDED spoon bow (real S&S 34 — see references/),
 *  white deck, long cabin with dark windows, tall mast + boom, white mainsail
 *  + jib, rigging lines, deck railings, wheel at the stern, orange life ring. The mast lives in its own sub-group
 *  (userData.mast) so world.ts can lean it when the cargo ship snaps it. */
export const yachtGroup = (): THREE.Group => {
  const g = new THREE.Group();
  const pink = lam("jwHullPink", () => ({ color: "#e86a9a" }));
  const pinkDark = lam("jwHullPinkDark", () => ({ color: "#c94f80" }));
  const white = lam("jwYachtWhite", () => ({ color: "#f4f6f2" }));
  const dark = lam("jwYachtDark", () => ({ color: "#2a2a30" }));
  const glass = lam("jwYachtGlass", () => ({ color: "#1a2a3a" }));
  const sailM = lam("jwSail", () => ({ map: sailTex(), side: THREE.DoubleSide }));
  const orange = lam("jwYachtOrange", () => ({ color: "#e86a2a" }));
  const wood = lam("jwYachtWood", () => ({ color: "#8a6a4a" }));
  const b = new Batch();
  // hull: pink, main box + ROUNDED spoon bow (CARI REFERENSI DULU: the real
  // S&S 34 / Ella's Pink Lady has a low rounded bow, not a sharp wedge —
  // ellas-sailing.jpg + ss34.jpg). Half-cylinder bow, open-ended, white deck
  // triangle on top; bow tip at x 3.75.
  b.add(boxGeo(V(-4.4, -0.35, -1.15), V(2.6, 0.75, 1.15)), pink);
  const bow = new THREE.CylinderGeometry(1.15, 1.15, 1.1, 16, 1, true, 0, Math.PI);
  bow.applyMatrix4(new THREE.Matrix4().makeTranslation(2.6, 0.2, 0));
  b.add(bow, pink);
  b.add(tri(V(2.6, 0.75, -1.15), V(3.75, 0.75, 0), V(2.6, 0.75, 1.15)), white); // bow deck
  // white stripe along both hull sides + pink waterline band below it
  b.add(boxGeo(V(-4.4, 0.35, -1.17), V(2.6, 0.55, -1.13)), white);
  b.add(boxGeo(V(-4.4, 0.35, 1.13), V(2.6, 0.55, 1.17)), white);
  b.add(boxGeo(V(-4.4, -0.35, -1.17), V(2.6, -0.1, -1.13)), pinkDark);
  b.add(boxGeo(V(-4.4, -0.35, 1.13), V(2.6, -0.1, 1.17)), pinkDark);
  // deck + cabin: TEAK-PLANK deck strip (STANDAR VISUAL: bukan bidang putih
  // polos), cabin with dark windows on both sides
  const deckM = lam("jwDeck", () => ({ map: rep(planks(), 3, 1) }));
  b.add(boxGeo(V(-4.4, 0.75, -1.0), V(2.6, 0.85, 1.0)), deckM);
  // cabin: LONG white coachroof (~40% of hull, like the real boat — ellas-finish.jpg)
  // with TWO dark windows per side + a blue sprayhood (dodger) over the companionway
  b.add(boxGeo(V(-2.2, 0.85, -0.85), V(1.8, 1.75, 0.85)), white);
  for (const s of [-1, 1] as const) {
    b.add(boxGeo(V(-2.0, 1.1, s * 0.83), V(-0.6, 1.5, s * 0.87)), glass);
    b.add(boxGeo(V(0.0, 1.1, s * 0.83), V(1.6, 1.5, s * 0.87)), glass);
  }
  b.add(boxGeo(V(-2.3, 1.75, -0.95), V(1.9, 1.85, 0.95)), white); // cabin roof
  const dodger = new THREE.SphereGeometry(0.75, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2);
  dodger.applyMatrix4(new THREE.Matrix4().compose(V(-2.0, 1.85, 0), new THREE.Quaternion(), V(0.9, 0.55, 1.0)));
  b.add(dodger, lam("jwDodger", () => ({ color: "#2f6ab5" })));
  // cockpit + wheel at the stern
  b.add(boxGeo(V(-4.3, 0.85, -0.7), V(-3.4, 1.15, 0.7)), white);
  // wheel: fore-aft facing (axis along x, like the real boat — ss34.jpg), with
  // spokes + hub. The old wheel faced sideways (axis along z) — wrong.
  b.add(new THREE.TorusGeometry(0.28, 0.05, 8, 16), wood,
    new THREE.Matrix4().compose(V(-3.85, 1.45, 0),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.PI / 2, 0)), V(1, 1, 1)));
  b.add(boxGeo(V(-3.87, 1.19, -0.02), V(-3.83, 1.71, 0.02)), wood); // vertical spoke
  b.add(boxGeo(V(-3.87, 1.43, -0.26), V(-3.83, 1.47, 0.26)), wood); // horizontal spoke
  b.add(new THREE.CylinderGeometry(0.06, 0.06, 0.16, 8).rotateZ(Math.PI / 2), wood, new THREE.Matrix4().makeTranslation(-3.85, 1.45, 0));
  // deck railings: thin posts + top rail along both sides
  for (const s of [-1, 1] as const) {
    for (let k = 0; k < 5; k++) {
      const x = -3.8 + k * 1.55;
      b.add(new THREE.CylinderGeometry(0.025, 0.025, 0.55, 6), dark, new THREE.Matrix4().makeTranslation(x, 1.12, s * 1.02));
    }
    b.add(new THREE.CylinderGeometry(0.03, 0.03, 7.6, 6).rotateX(Math.PI / 2), dark, new THREE.Matrix4().makeTranslation(-0.4, 1.4, s * 1.02));
  }
  // orange life ring on the cabin side
  b.add(new THREE.TorusGeometry(0.3, 0.07, 8, 16), orange, new THREE.Matrix4().makeTranslation(1.55, 1.3, 0));
  // hull markings (CARI REFERENSI DULU): "ella's" + heart "pink lady" + sponsor
  // logos on BOTH hull sides, 0.07 proud of the pink hull (no z-fight). Winding
  // chosen so the text reads correctly from each side — verify in stills.
  const markM = lam("jwHullMark", () => ({ map: hullMarkTex() }));
  b.add(quad(V(-1.5, -0.05, 1.22), V(2.5, -0.05, 1.22), V(2.5, 0.6, 1.22), V(-1.5, 0.6, 1.22)), markM);
  b.add(quad(V(2.5, -0.05, -1.22), V(-1.5, -0.05, -1.22), V(-1.5, 0.6, -1.22), V(2.5, 0.6, -1.22)), markM);
  // wind turbine at the stern (real boat: white windmill on a pole — ellas-finish.jpg)
  const turbM = lam("jwTurbine", () => ({ color: "#e8e8e4" }));
  b.add(new THREE.CylinderGeometry(0.04, 0.04, 2.2, 6), dark, new THREE.Matrix4().makeTranslation(-4.2, 1.95, 0));
  for (let k = 0; k < 3; k++) {
    const bl = boxGeo(V(-0.02, 0, -0.05), V(0.02, 0.75, 0.05));
    bl.applyMatrix4(new THREE.Matrix4().makeRotationX(k * Math.PI * 2 / 3).setPosition(-4.2, 3.05, 0));
    b.add(bl, turbM);
  }
  // swim ladder on the transom (real boat: ladder at the stern — ss34.jpg)
  for (const s of [-1, 1] as const) b.add(new THREE.CylinderGeometry(0.03, 0.03, 0.9, 6), dark, new THREE.Matrix4().makeTranslation(-4.45, 0.3, s * 0.35));
  for (const ry of [0.0, 0.3, 0.6]) b.add(new THREE.CylinderGeometry(0.025, 0.025, 0.7, 6).rotateX(Math.PI / 2), dark, new THREE.Matrix4().makeTranslation(-4.45, ry, 0));
  // STANDAR VISUAL p6: the yacht's NAME must read in 1 s — white name board
  // on the transom (stern face). quad() normal -x: a=(x,0.1,-1) b=(x,0.1,1)
  // c=(x,0.6,1) d=(x,0.6,-1) -> (b-a)x(d-a) = (-1,0,0). Read from the stern
  // (S1b stern-quarter close-up): u runs with +z; a viewer facing +x sees +z
  // on their left, so the text reads correctly (verified in stills).
  const nameM = lam("jwNameBoard", () => ({ map: labelTex("ellas", "ELLA'S PINK LADY", "#c94f80", "#f8f4ea", 512, 128) }));
  b.add(quad(V(-4.43, 0.05, -1.0), V(-4.43, 0.05, 1.0), V(-4.43, 0.6, 1.0), V(-4.43, 0.6, -1.0)), nameM);
  // rope coils on deck (texture you can read: wound rope, not a flat disc)
  const ropeM = lam("jwRope", () => ({ color: "#6a5a42" }));
  b.add(new THREE.TorusGeometry(0.28, 0.07, 8, 16).rotateX(Math.PI / 2), ropeM, new THREE.Matrix4().makeTranslation(-2.8, 0.88, 0.6));
  b.add(new THREE.TorusGeometry(0.22, 0.06, 8, 16).rotateX(Math.PI / 2), ropeM, new THREE.Matrix4().makeTranslation(2.2, 0.88, -0.6));
  // cabin doorway (aft face) + warm lamp glow inside: S5b "in the dark" needs a
  // lit interior glimpse, not a blank white box (STANDAR VISUAL p5).
  const doorM = lam("jwCabinDoor", () => ({ color: "#241a12" }));
  b.add(quad(V(-2.22, 0.85, -0.35), V(-2.22, 0.85, 0.35), V(-2.22, 1.8, 0.35), V(-2.22, 1.8, -0.35)), doorM);
  const lampM = lam("jwCabinLamp", () => ({ color: "#ffd880" }));
  b.add(new THREE.SphereGeometry(0.09, 8, 6), lampM, new THREE.Matrix4().makeTranslation(-2.24, 1.62, 0));
  b.build(g);
  // ---- mast + boom + sails (own sub-group: world.ts leans it in S2b) ----
  const mastG = new THREE.Group();
  mastG.position.set(0.4, 0.85, 0); // mast base on the cabin roof front
  const mb = new Batch();
  mb.add(new THREE.CylinderGeometry(0.07, 0.09, 10.5, 8), dark, new THREE.Matrix4().makeTranslation(0, 5.25, 0));
  mb.add(new THREE.CylinderGeometry(0.05, 0.05, 3.6, 8).rotateZ(Math.PI / 2), dark, new THREE.Matrix4().makeTranslation(-1.6, 0.9, 0)); // boom
  // mainsail: big white triangle behind the mast (mast -> boom end -> mast top)
  mb.add(tri(V(0, 1.0, 0), V(-3.3, 1.0, 0), V(0, 9.8, 0)), sailM);
  // jib: white triangle in front of the mast (mast top -> bow tip at 3.75)
  mb.add(tri(V(0, 9.8, 0), V(0, 1.0, 0), V(3.6, 0.9, 0)), sailM);
  // pink pennant at the masthead (identity flag, flutters in the wind)
  mb.add(tri(V(0, 10.4, 0), V(-0.9, 10.1, 0), V(0, 9.9, 0)), lam("jwPennant", () => ({ color: "#e86a9a", side: THREE.DoubleSide })));
  // spreaders (two horizontal bars — ss34.jpg) + side shrouds to the deck edge
  for (const sy of [4.5, 7.0]) mb.add(new THREE.CylinderGeometry(0.04, 0.04, 1.6, 6).rotateX(Math.PI / 2), dark, new THREE.Matrix4().makeTranslation(0, sy, 0));
  for (const s of [-1, 1] as const) {
    const sh = strut(V(0, 10.3, 0), V(0, 0.9, s * 1.0), 0.02, dark);
    mb.add(sh.geo, sh.mat);
  }
  // rigging: mast top -> bow, mast top -> stern
  for (const [a, bb] of [[V(0, 10.3, 0), V(3.7, 0.9, 0)], [V(0, 10.3, 0), V(-4.3, 0.9, 0)]] as const) {
    const r = strut(a, bb, 0.02, dark);
    mb.add(r.geo, r.mat);
  }
  mb.build(mastG);
  g.add(mastG);
  (g as THREE.Group & { userData: { mast: THREE.Group } }).userData.mast = mastG;
  // ---- scattered gear (S5b only): tipped boxes + a barrel on the OPEN deck
  // by the helm, where Jessica bends to pick them up — hidden everywhere else
  // by world.ts. QA 4 Des: the old gear sat INSIDE the cabin footprint (the
  // barrel at (0.6, 0.7) was fully inside the cabin box) and was invisible. ----
  const gear = new THREE.Group();
  const gb = new Batch();
  const boxM = lam("jwGearBox", () => ({ color: "#c9a24e" }));
  const barrelM = lam("jwGearBarrel", () => ({ color: "#3f6fb5" }));
  gb.add(boxGeo(V(-0.25, 0, -0.25), V(0.25, 0.5, 0.25)), boxM, new THREE.Matrix4().makeTranslation(-3.15, 0.85, 0.55));
  gb.add(boxGeo(V(-0.22, 0, -0.22), V(0.22, 0.45, 0.22)), boxM, new THREE.Matrix4().makeTranslation(-3.1, 0.85, -0.6));
  gb.add(new THREE.CylinderGeometry(0.28, 0.28, 0.7, 12), barrelM, new THREE.Matrix4().makeTranslation(-2.85, 0.85, 0.05));
  gb.build(gear);
  gear.visible = false;
  g.add(gear);
  (g as THREE.Group & { userData: { gear: THREE.Group } }).userData.gear = gear;
  return g;
};

/** the GIANT GREY CARGO SHIP (S2b only): ~40 m long, bow toward +x, dark grey
 *  hull with a red bottom stripe, stacked colourful containers, white bridge
 *  tower with dark windows at the stern, black-and-yellow funnel. It must read
 *  as ENORMOUS next to the tiny pink yacht. */
export const cargoGroup = (): THREE.Group => {
  const g = new THREE.Group();
  const hull = lam("jwCargoHull", () => ({ color: "#3a4048" }));
  const red = lam("jwCargoRed", () => ({ color: "#8a2f28" }));
  const white = lam("jwCargoWhite", () => ({ color: "#e8e8e4" }));
  const dark = lam("jwCargoDark", () => ({ color: "#22242a" }));
  const glass = lam("jwCargoGlass", () => ({ color: "#16242e" }));
  const yellow = lam("jwCargoYellow", () => ({ color: "#e8b820" }));
  const b = new Batch();
  // hull: long box + pointed bow wedge, red bottom stripe
  b.add(boxGeo(V(-19, -1.5, -3.4), V(13, 3.2, 3.4)), hull);
  b.add(quad(V(13, -1.5, -3.4), V(20, -1.5, 0), V(20, 3.2, 0), V(13, 3.2, -3.4)), hull);
  b.add(quad(V(13, -1.5, 3.4), V(13, 3.2, 3.4), V(20, 3.2, 0), V(20, -1.5, 0)), hull);
  b.add(tri(V(13, 3.2, -3.4), V(20, 3.2, 0), V(13, 3.2, 3.4)), hull); // bow deck
  b.add(boxGeo(V(-19, -1.5, -3.45), V(13, -0.4, -3.35)), red);
  b.add(boxGeo(V(-19, -1.5, 3.35), V(13, -0.4, 3.45)), red);
  // white hull stripe (real container ships: white stripe above the red boot-top
  // — WEGA photo, container-ship reference search 3 Des)
  const whiteStripe = lam("jwCargoStripe", () => ({ color: "#e8e8e4" }));
  b.add(boxGeo(V(-19, 2.2, -3.45), V(13, 2.6, -3.35)), whiteStripe);
  b.add(boxGeo(V(-19, 2.2, 3.35), V(13, 2.6, 3.45)), whiteStripe);
  // containers: stacked CORRUGATED steel boxes amidships (3 rows x 5, two lanes)
  // STANDAR VISUAL p1: containerTex = vertical ribs + stencil code, not flat colour
  const cols = ["#2f6ab5", "#c8352c", "#e8a020", "#3f8a4f", "#c86a20", "#7a4a9a"];
  for (let lane = 0; lane < 2; lane++) {
    for (let i = 0; i < 5; i++) {
      for (let j = 0; j < 3; j++) {
        const col = cols[(lane * 5 + i + j) % cols.length];
        const cm = lam("jwCont" + col, () => ({ map: containerTex(col) }));
        b.add(boxGeo(V(-12 + i * 4.4, 3.2 + j * 2.5, -2.9 + lane * 3.1), V(-8.2 + i * 4.4, 5.5 + j * 2.5, -0.3 + lane * 3.1)), cm);
      }
    }
  }
  // rust streaks running down the grey hull (weathering you can read)
  const rustM = lam("jwCargoRust", () => ({ color: "#7a4a30" }));
  for (const s of [-1, 1] as const) for (const rx of [-15, -8, -2, 4, 9]) {
    b.add(boxGeo(V(rx - 0.09, 0.8, s * 3.42), V(rx + 0.09, 2.4, s * 3.48)), rustM);
  }
  // bridge tower at the stern: white, 3 decks, dark windows
  b.add(boxGeo(V(-18.5, 3.2, -2.6), V(-14.5, 9.5, 2.6)), white);
  for (let j = 0; j < 3; j++) b.add(boxGeo(V(-18.4, 4.4 + j * 1.8, -2.65), V(-14.6, 5.0 + j * 1.8, 2.65)), glass);
  // funnel: yellow with a black top
  b.add(new THREE.CylinderGeometry(1.1, 1.3, 3.2, 12), yellow, new THREE.Matrix4().makeTranslation(-16.5, 11.0, 0));
  b.add(new THREE.CylinderGeometry(1.12, 1.12, 0.7, 12), dark, new THREE.Matrix4().makeTranslation(-16.5, 12.7, 0));
  // mast at the bow + anchor windlass boxes
  b.add(new THREE.CylinderGeometry(0.12, 0.16, 5.5, 8), dark, new THREE.Matrix4().makeTranslation(14.5, 5.9, 0));
  b.add(boxGeo(V(11, 3.2, -1.2), V(13, 4.2, 1.2)), dark);
  b.build(g);
  return g;
};

/** the Sydney Opera House: white shell sails on a podium — 3 big overlapping
 *  shells (scaled spheres, half-buried) + 2 small ones, instantly recognisable. */
const operaHouse = (b: Batch, x: number, z: number, yaw: number, s: number) => {
  // STANDAR VISUAL p1: shells wear fine vertical ribs (real tiled shells), not flat cream
  const shell = lam("jwOperaShell", () => ({ map: shellTex() }));
  const podium = lam("jwOperaPodium", () => ({ color: "#b8a888" }));
  const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, 1.32, z);
  b.add(boxGeo(V(-7, 0, -4), V(7, 1.2, 4)), podium, m);
  const shells: [number, number, number, number][] = [
    [-3.5, 1.2, 0, 4.2], [0.5, 1.2, -1.2, 5.0], [4.0, 1.2, 0.8, 3.6],
    [-1.5, 1.2, 2.2, 2.8], [3.0, 1.2, -2.4, 2.4],
  ];
  for (const [sx, sy, sz, r] of shells) {
    const sp = new THREE.SphereGeometry(r, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2);
    sp.applyMatrix4(new THREE.Matrix4().compose(V(sx, sy, sz), new THREE.Quaternion(), V(1, 1.35, 0.75)));
    b.add(sp, shell, m.clone().multiply(new THREE.Matrix4().makeScale(s, s, s)));
  }
};

/** the Sydney Harbour Bridge: a great steel arch + deck + two pylons. */
const harbourBridge = (b: Batch, x: number, z: number, yaw: number) => {
  const steel = lam("jwBridgeSteel", () => ({ color: "#6a7078" }));
  const deckM = lam("jwBridgeDeck", () => ({ color: "#4a4e56" }));
  const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, 1.32, z);
  const arch = new THREE.TorusGeometry(16, 1.1, 10, 32, Math.PI);
  arch.applyMatrix4(new THREE.Matrix4().makeRotationZ(0));
  b.add(arch, steel, m.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0, 0)));
  b.add(boxGeo(V(-17, -0.5, -1.6), V(17, 0.5, 1.6)), deckM, m);
  for (const px of [-14, 14]) b.add(boxGeo(V(px - 1.2, 0.5, -2.2), V(px + 1.2, 7, 2.2)), steel, m);
  // suspender lines: thin verticals from the arch down to the deck (the detail
  // that makes the arch read as a bridge, STANDAR VISUAL p1/p6)
  const suspM = lam("jwBridgeSusp", () => ({ color: "#3a3e46" }));
  for (let k = 0; k < 11; k++) {
    const sx = -13.2 + k * 2.64, top = Math.sqrt(Math.max(1, 256 - sx * sx)) - 0.6, h = Math.max(0.4, top - 0.5);
    b.add(new THREE.CylinderGeometry(0.07, 0.07, h, 6), suspM, m.clone().multiply(new THREE.Matrix4().makeTranslation(sx, 0.5 + h / 2, 0)));
  }
};

/** a lane buoy: orange sphere + white band + short mast (marks her sailing lane) */
const buoyProp = (b: Batch, x: number, z: number) => {
  const orange = lam("jwBuoy", () => ({ color: "#e86a2a" }));
  const white = lam("jwBuoyW", () => ({ color: "#f4f1ea" }));
  const s = new THREE.SphereGeometry(0.35, 12, 8);
  s.applyMatrix4(new THREE.Matrix4().makeTranslation(x, 0.12, z));
  b.add(s, orange);
  const band = new THREE.CylinderGeometry(0.36, 0.36, 0.12, 12);
  band.applyMatrix4(new THREE.Matrix4().makeTranslation(x, 0.18, z));
  b.add(band, white);
  b.add(new THREE.CylinderGeometry(0.04, 0.04, 0.5, 6), white, new THREE.Matrix4().makeTranslation(x, 0.55, z));
};

/** giant storm waves (S1, S3, S4): big blue humps with white foam crests, built
 *  into their OWN group so the world can hide them outside the big-sea shots.
 *  Humps are 8-10 m tall — "waves ten metres high" (the script's own words;
 *  QA 4 Des: the 5-7 m humps still read as pale hills on the horizon). */
export const waveGroup = (): THREE.Group => {
  const g = new THREE.Group();
  const b = new Batch();
  // STANDAR VISUAL p1: humps wear mottled wave skin + speckled foam, not smooth plastic
  const blue = lam("jwWaveBlue", () => ({ map: waveTex() }));
  const foam = lam("jwWaveFoam", () => ({ map: foamTex() }));
  // QA stills 3 Des: humps at z -5..+4 sat IN the camera lane (cameras at
  // z +4.5..+7 looked straight through them — capsize stills were abstract
  // blue slopes). The humps now tower BEHIND the lane (z -8..-10, near edge
  // z -4), so the cameras look over clear water at the yacht with giant
  // waves behind it — the "wave taller than a house" image.
  const spots: [number, number, number, number][] = [
    [-24, -9, 9, 8.5], [-14, -8, 10, 9.5], [-4, -10, 11, 10.0], [6, -9, 9, 9.0], [16, -8, 9, 8.5], [26, -10, 8, 8.0],
  ];
  for (const [x, z, sx, sy] of spots) {
    const hump = new THREE.SphereGeometry(1, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2);
    hump.applyMatrix4(new THREE.Matrix4().compose(V(x, -0.4, z), new THREE.Quaternion(), V(sx, sy, 4)));
    b.add(hump, blue);
    const cap = new THREE.SphereGeometry(1, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2);
    cap.applyMatrix4(new THREE.Matrix4().compose(V(x, sy - 0.9, z), new THREE.Quaternion(), V(sx * 0.55, 0.8, 2.2)));
    b.add(cap, foam);
    // foam ring at the waterline: white surf lapping the hump base. ELLIPTICAL
    // (z scaled by 4/sx, matching the hump's sx-by-4 footprint) — QA 4 Des: the
    // old CIRCULAR ring (radius ~0.9*sx) stuck 6 m past the hump's base toward
    // the yacht and swallowed it in a white plain (peak still).
    const ring = new THREE.CylinderGeometry(sx * 0.85, sx * 0.95, 0.1, 20);
    ring.applyMatrix4(new THREE.Matrix4().compose(V(x, 0.02, z), new THREE.Quaternion(), V(1, 1, 4 / sx)));
    b.add(ring, foam);
    // QA 4 Des: the crest LIP (tilted white slab) + spray jets were DELETED —
    // in the stills they read as a floating white bar + black bars in the sky,
    // not a wave crest. The foam cap + ring carry the crest now.
  }
  b.build(g);
  return g;
};

/** Cape Horn: dark rocky cliffs the yacht sails past (mid-lane, z -28).
 *  CARI REFERENSI DULU (cape-horn.jpg): the real Cape Horn is a LONG LOW
 *  windswept ridge — flat-topped, steep craggy cliffs dropping straight into
 *  the sea, brown-green tussock on top, NO snow, white foam at the base, dark
 *  choppy sea. The old build (3 smooth cones + white snow caps) was wrong on
 *  shape AND colour — replaced by a jagged ridge + pinnacles + vegetation. */
const hornCliffs = (b: Batch) => {
  // STANDAR VISUAL p1: cliffs wear STRATA (horizontal layered bands), not flat grey
  const rock = lam("jwHornRock", () => ({ map: strata() }));
  const rockB = lam("jwHornRockB", () => ({ color: "#5a5a62" }));
  const veg = lam("jwHornVeg", () => ({ color: "#6a6a45" })); // brown-green tussock on top
  const foam = lam("jwHornFoam", () => ({ map: foamTex() }));
  // the ridge: overlapping jagged masses of varying height along x -14..16
  const cliffs: [number, number, number, number][] = [
    [-13, -28, 5, 6], [-8, -29, 6, 8], [-2, -28, 7, 9], [4, -29, 6, 8], [9, -28, 5, 7], [14, -27, 4, 9],
  ];
  for (const [x, z, r, h] of cliffs) {
    const c = new THREE.ConeGeometry(r, h, 12);
    c.applyMatrix4(new THREE.Matrix4().makeTranslation(x, h / 2 - 0.5, z));
    b.add(c, rock);
    // brown-green vegetation cap (flat, NOT snow)
    const cap = new THREE.ConeGeometry(r * 0.5, h * 0.14, 12);
    cap.applyMatrix4(new THREE.Matrix4().makeTranslation(x, h - 0.5 - h * 0.06, z));
    b.add(cap, veg);
  }
  // sharp pinnacles at the right end — the craggy summit in the photo
  for (const [x, z, r, h] of [[15.5, -28, 1.6, 11], [17.5, -27, 1.2, 9]] as const) {
    const p = new THREE.ConeGeometry(r, h, 8);
    p.applyMatrix4(new THREE.Matrix4().makeTranslation(x, h / 2 - 0.5, z));
    b.add(p, rock);
  }
  const base = new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2);
  base.applyMatrix4(new THREE.Matrix4().compose(V(2, -0.5, -28), new THREE.Quaternion(), V(17, 3, 6)));
  b.add(base, rockB);
  // white foam strip where the waves crash against the cliff base
  b.add(boxGeo(V(-16, -0.02, -23.5), V(18, 0.22, -21.5)), foam);
};

export const buildJessica = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []): { waves: THREE.Group } => {
  const b = new Batch(), r = rng(11);
  sight = rays;
  void kit;
  const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length) % a.length];
  void pick;
  const stone = lam("jwStone", () => ({ map: stoneHD("jwStone") }));
  const concrete = lam("jwConcrete", () => ({ color: "#b8b0a0" }));
  const sand = lam("jwSand", () => ({ color: "#e8d5a8" }));

  // ---- Sydney Harbour WEST (departure): raised quay + stone face ----
  // QA 4 Des: these ground quads wound clockwise seen from above, so their
  // normal was (0,-1,0) — facing DOWN, invisible from above (kids/crowd stood
  // on water). Flipped to face UP.
  b.add(quad(V(-64, 1.32, 24), V(-39.5, 1.32, 24), V(-39.5, 1.32, -24), V(-64, 1.32, -24)), concrete);
  b.add(boxGeo(V(-40.5, 0, -24), V(-39.5, 1.32, 24), 4), stone); // quay face
  // ---- Sydney Harbour EAST (return): raised quay + stone face ----
  b.add(quad(V(39.5, 1.32, 24), V(70, 1.32, 24), V(70, 1.32, -24), V(39.5, 1.32, -24)), concrete);
  b.add(boxGeo(V(39.5, 0, -24), V(40.5, 1.32, 24), 4), stone); // quay face
  // ---- Opera House + Harbour Bridge, both harbours ----
  operaHouse(b, -56, -10, 0, 1);
  harbourBridge(b, -58, 14, 0);
  operaHouse(b, 56, -10, Math.PI, 1);
  harbourBridge(b, 58, 14, Math.PI);
  // ---- city buildings behind both quays ----
  house(b, -58, -20, Math.PI / 2, 7, 6, 9.8, 1, 1.32);
  house(b, -58, 2, Math.PI / 2, 7, 6, 7, 0, 1.32);
  house(b, -58, 20, Math.PI / 2, 7, 6, 8.4, 5, 1.32);
  house(b, 58, -20, -Math.PI / 2, 7, 6, 7, 3, 1.32);
  house(b, 58, 2, -Math.PI / 2, 7, 6, 9.8, 6, 1.32);
  house(b, 58, 20, -Math.PI / 2, 7, 6, 8.4, 7, 1.32);
  // ---- the school (S6a cutaway): big brick building + flagpole + yard ----
  // force=true: the school IS the S6a subject (see house() — without it the
  // S6a sight line makes inTheWay skip the building and only the sign shows).
  house(b, 16, 25, 0, 14, 10, 7, 2, 0.06, true);
  // STANDAR VISUAL p6: the SCHOOL sign must read in 1 s (front face z=30, faces +z)
  const signM = lam("jwSchoolSign", () => ({ map: labelTex("school", "SCHOOL", "#1e3a8a", "#f8f0dc", 512, 128) }));
  b.add(quad(V(13, 5.3, 30.15), V(19, 5.3, 30.15), V(19, 6.4, 30.15), V(13, 6.4, 30.15)), signM);
  // quay bollards + crates: foreground texture on both harbours (STANDAR VISUAL p1/p3)
  const bolM = lam("jwBollard", () => ({ color: "#2a2a30" }));
  const crateM = lam("jwCrate", () => ({ color: "#a8824e" }));
  for (const qx of [-62, -55, -48, -42, 42, 49, 56, 63]) {
    b.add(new THREE.CylinderGeometry(0.14, 0.18, 0.55, 8), bolM, new THREE.Matrix4().makeTranslation(qx, 1.6, 22.5));
  }
  b.add(boxGeo(V(-60, 1.32, 18), V(-59.2, 2.1, 18.8)), crateM);
  b.add(boxGeo(V(-59.9, 2.1, 18.1), V(-59.3, 2.7, 18.7)), crateM);
  b.add(boxGeo(V(60, 1.32, 18), V(60.8, 2.1, 18.8)), crateM);
  // QA 4 Des: the yard was on the NORTH side (z 22..28) — BEHIND the building
  // from the (southern) S6a camera, so the building hid the yard and the kids.
  // Moved SOUTH (z 30..38), in front of the school's front door.
  b.add(quad(V(4, 0.06, 38), V(28, 0.06, 38), V(28, 0.06, 30), V(4, 0.06, 30)), sand); // schoolyard (flipped: was facing down)
  const poleM = lam("jwFlagPole", () => ({ color: "#8a8a90" }));
  const flagM = lam("jwFlag", () => ({ color: "#1e3a8a", side: THREE.DoubleSide }));
  b.add(new THREE.CylinderGeometry(0.06, 0.08, 7, 8), poleM, new THREE.Matrix4().makeTranslation(8, 3.5, 33));
  b.add(quad(V(8, 5.6, 33), V(10.2, 5.6, 33), V(10.2, 6.6, 33), V(8, 6.6, 33)), flagM);
  // ---- Cape Horn cliffs (mid-lane) ----
  hornCliffs(b);
  // ---- lane buoys along her sailing path ----
  for (const bx of [-30, -20, -10, 0, 10, 20, 30]) buoyProp(b, bx, 7);
  // ---- distant rounded islands ringing the horizon ----
  const hill = new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2);
  const hm = [lam("jwMtA", () => ({ color: "#7a8a9a" })), lam("jwMtB", () => ({ color: "#6a9a6a" })), lam("jwMtC", () => ({ color: "#8a9a7a" }))];
  ([[-320, 260, 200, 70, 130], [160, 380, 240, 85, 150], [420, 140, 180, 60, 130], [-420, -120, 200, 55, 150], [-80, -400, 260, 75, 150],
    [330, -330, 220, 70, 140], [520, -60, 170, 50, 130], [-560, 80, 210, 60, 150]] as const).forEach(([x, z, sx, sy, sz], i) =>
    b.add(hill, hm[i % 3], new THREE.Matrix4().compose(V(x, -2, z), new THREE.Quaternion(), V(sx, sy, sz))));
  b.build(root);
  // ---- the giant waves (own group: hidden outside S1/S3/S4) ----
  const waves = waveGroup();
  root.add(waves);
  sight = [];
  return { waves };
};
