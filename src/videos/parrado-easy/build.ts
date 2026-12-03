// Static scenery for Nando Parrado / the Andes: the snow valley with the
// Fairchild FH-227D wreck, the giant snow peaks, the glacier, the green valley
// with its river, the orange rescue helicopter and Catalán's horse. Reuses the
// template's Batch / prop / addVeg / paint helpers.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { D0, WRECK, WRECK_YAW, WEST_PEAK, EAST_PEAK, RIDGE, RIVER_X0, RIVER_X1, CATALAN, HELI_PAD } from "./story";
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


// ---------------- the Andes: snow peaks, the FH-227D, the wreck, the helicopter ----------------
// Snow texture (HD Canvas2D): bright white base, soft blue-grey drifts, sparkle
// speckles — the snow must read as real snow in 1 second, not a flat white plane.
export const snowTex = () => ctex("snowHD", 1024, 1024, (g, r) => {
  g.fillStyle = "#f4f7fb"; g.fillRect(0, 0, 1024, 1024);
  // soft blue-grey drift blotches
  const drift = ["#e2eaf4", "#d5e0ef", "#eaf0f8", "#cdd9ea"];
  for (let k = 0; k < 90; k++) {
    const x = r() * 1024, y = r() * 1024, rx = 40 + r() * 160, ry = 25 + r() * 90;
    g.fillStyle = drift[Math.floor(r() * drift.length)];
    g.globalAlpha = 0.12 + r() * 0.18;
    g.beginPath(); g.ellipse(x, y, rx, ry, r() * 3, 0, Math.PI * 2); g.fill();
  }
  g.globalAlpha = 1;
  // wind-ripple lines (sastrugi): faint parallel streaks
  for (let k = 0; k < 40; k++) {
    const y = r() * 1024, x = r() * 1024, len = 120 + r() * 300;
    g.strokeStyle = "rgba(160,180,205,0.18)"; g.lineWidth = 2 + r() * 3; g.lineCap = "round";
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + len, y + (r() - 0.5) * 20); g.stroke();
  }
  // sparkle speckles: bright white + pale blue glints
  for (let k = 0; k < 500; k++) {
    const x = r() * 1024, y = r() * 1024, rad = 0.8 + r() * 2.2;
    g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.8)" : "rgba(170,200,235,0.5)";
    g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill();
  }
});
// Rock texture for the peaks' lower slopes: cold grey-blue granite
const peakRockTex = () => ctex("peakRockHD", 512, 512, (g, r) => {
  g.fillStyle = "#7d8894"; g.fillRect(0, 0, 512, 512);
  const blotch = ["#6a7683", "#8b98a6", "#5d6874", "#9aa5b1"];
  for (let k = 0; k < 70; k++) {
    const x = r() * 512, y = r() * 512, rx = 15 + r() * 70, ry = 10 + r() * 50;
    g.fillStyle = blotch[Math.floor(r() * blotch.length)];
    g.globalAlpha = 0.12 + r() * 0.18;
    g.beginPath(); g.ellipse(x, y, rx, ry, r() * 3, 0, Math.PI * 2); g.fill();
  }
  g.globalAlpha = 1;
  for (let k = 0; k < 18; k++) { // dark cracks running down
    let x = r() * 512, y = r() * 512;
    g.strokeStyle = "rgba(50,58,66,0.5)"; g.lineWidth = 2 + r() * 3; g.lineCap = "round";
    g.beginPath(); g.moveTo(x, y);
    for (let s = 0; s < 4; s++) { x += (r() - 0.5) * 40; y += 25 + r() * 50; g.lineTo(x, y); }
    g.stroke();
  }
});

/** one snow peak: a massif of overlapping rounded lobes (never a cone — the
 *  es-puter rule), snow-white on top, cold rock showing on the lower slopes,
 *  a blue glacier tongue at its foot. Base at (x, z), height h, footprint ~w. */
const snowPeak = (b: Batch, x: number, z: number, h: number, w: number, seed: number) => {
  const r = rng(Math.abs(Math.floor(seed)) % 200000 + 7);
  const snow = lam("peakSnow", () => ({ map: snowTex() }));
  const rock = lam("peakRock", () => ({ map: peakRockTex() }));
  const ice = lam("glacierIce", () => ({ color: "#a8c8e8" }));
  // rock base: wide flattened ellipsoid
  const base = new THREE.SphereGeometry(1, 24, 16);
  base.applyMatrix4(new THREE.Matrix4().compose(V(x, -h * 0.08, z), new THREE.Quaternion(), V(w, h * 0.42, w * 0.85)));
  b.add(base, rock);
  // snow lobes stacked to a summit: big lower lobe, smaller upper lobes
  const lobes: [number, number, number, number][] = [
    [0, h * 0.30, 0, w * 0.62],
    [-w * 0.18, h * 0.52, w * 0.08, w * 0.42],
    [w * 0.16, h * 0.55, -w * 0.06, w * 0.38],
    [0, h * 0.72, 0, w * 0.26],
    [-w * 0.05, h * 0.86, w * 0.03, w * 0.15],
  ];
  for (const [lx, ly, lz, lr] of lobes) {
    const s = new THREE.SphereGeometry(lr, 20, 14);
    s.applyMatrix4(new THREE.Matrix4().compose(V(x + lx, ly, z + lz), new THREE.Quaternion(), V(1, 0.72, 0.9)));
    b.add(s, snow);
  }
  // rock outcrops breaking through the snow on the upper lobes (REF FIX 3 Des 2026,
  // "CARI REFERENSI DULU" — the Aconcagua photo shows dark craggy rock BETWEEN the
  // snow patches at every height, not just at the base; all-white lobes read as
  // smooth mounds). Half-embedded dark ellipsoids on the camera-facing flanks.
  const outcrops: [number, number, number, number][] = [
    [-w * 0.18, h * 0.52, w * 0.08 + w * 0.30, w * 0.16],
    [w * 0.16, h * 0.55, -w * 0.06 + w * 0.28, w * 0.14],
    [0, h * 0.72, w * 0.18, w * 0.11],
  ];
  for (const [ox, oy, oz, orr] of outcrops) {
    const s = new THREE.SphereGeometry(orr, 12, 9);
    s.applyMatrix4(new THREE.Matrix4().compose(V(x + ox, oy, z + oz), new THREE.Quaternion(), V(1, 0.75, 0.7)));
    b.add(s, rock);
  }
  // blue glacier tongue spilling from the foot toward the valley
  const gl = new THREE.SphereGeometry(1, 16, 10);
  gl.applyMatrix4(new THREE.Matrix4().compose(V(x + w * 0.3, h * 0.02, z + w * 0.45), new THREE.Quaternion(), V(w * 0.5, h * 0.05, w * 0.7)));
  b.add(gl, ice);
  void r;
};

/** the Fairchild FH-227D — a twin-turboprop airliner, built to look like the
 *  real thing in 1 second: white fuselage with a blue cheatline, round nose,
 *  cockpit windows, two high wings with engine nacelles + spinning propellers,
 *  T-tail. Local axes: nose toward +z, wings along x, up +y. Length ~19 m,
 *  wingspan ~29 m — scaled 0.55 here (10.5 m long) so it fits the valley shots.
 *  `broken` = the wreck version: no wings, no tail cone, jagged rear edge. */
export type PlaneParts = { group: THREE.Group; propL: THREE.Group; propR: THREE.Group; wingL: THREE.Group; wingR: THREE.Group };
const FH_SCALE = 0.55;
const makeFH227 = (broken: boolean): PlaneParts => {
  const group = new THREE.Group();
  const white = twoTone(new THREE.MeshLambertMaterial({ color: "#f2f4f6" }), 0.15);
  const blue = twoTone(new THREE.MeshLambertMaterial({ color: "#2456a8" }), 0.15);
  const dark = twoTone(new THREE.MeshLambertMaterial({ color: "#22262e" }), 0.15);
  const glass = twoTone(new THREE.MeshLambertMaterial({ color: "#1d3a5c" }), 0.15);
  const silver = twoTone(new THREE.MeshLambertMaterial({ color: "#b9c0c8" }), 0.15);
  const L = 10.5 * FH_SCALE, R = 1.35 * FH_SCALE; // fuselage length / radius
  // fuselage: cylinder + round nose (sphere) + tapered rear (cone, whole only)
  const body = new THREE.Mesh(new THREE.CylinderGeometry(R, R, L, 20), white);
  body.rotation.x = Math.PI / 2; body.castShadow = true; group.add(body);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(R, 20, 14), white);
  nose.position.z = L / 2; nose.scale.set(1, 1, 1.4); nose.castShadow = true; group.add(nose);
  if (!broken) {
    const rear = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.55, R, L * 0.28, 16), white);
    rear.rotation.x = Math.PI / 2; rear.position.z = -L / 2 - L * 0.13; rear.castShadow = true; group.add(rear);
    // T-tail: vertical fin + horizontal stabiliser on top
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.14 * FH_SCALE / 0.55, 2.2 * FH_SCALE, 1.6 * FH_SCALE), blue);
    fin.position.set(0, 1.5 * FH_SCALE, -L / 2 - L * 0.2); fin.rotation.x = 0.25; fin.castShadow = true; group.add(fin);
    const stab = new THREE.Mesh(new THREE.BoxGeometry(4.6 * FH_SCALE, 0.12 * FH_SCALE, 1.1 * FH_SCALE), white);
    stab.position.set(0, 2.55 * FH_SCALE, -L / 2 - L * 0.2); stab.castShadow = true; group.add(stab);
  } else {
    // broken rear: jagged dark rim where the tail cone sheared off
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.96, R * 0.96, 0.18 * FH_SCALE, 20, 1, true), dark);
    rim.rotation.x = Math.PI / 2; rim.position.z = -L / 2; group.add(rim);
    const hole = new THREE.Mesh(new THREE.CircleGeometry(R * 0.92, 20), dark);
    hole.position.z = -L / 2 - 0.02; hole.rotation.y = Math.PI; group.add(hole);
  }
  // blue cheatline stripe along both sides + belly stripe
  for (const s of [-1, 1]) {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.34 * FH_SCALE, L * 0.98), blue);
    stripe.position.set(s * R * 0.98, -0.1 * FH_SCALE, 0); group.add(stripe);
  }
  // cockpit windows: dark windshield panes on the nose
  for (const s of [-1, 1]) {
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.5 * FH_SCALE, 0.42 * FH_SCALE, 0.1), glass);
    win.position.set(s * 0.55 * FH_SCALE, 0.55 * FH_SCALE, L / 2 + R * 0.95);
    win.rotation.y = s * 0.25; win.rotation.x = -0.15; group.add(win);
  }
  // passenger windows: a row of small dark squares along each side
  for (const s of [-1, 1]) for (let k = 0; k < 9; k++) {
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.3 * FH_SCALE, 0.34 * FH_SCALE), glass);
    win.position.set(s * R * 1.0, 0.35 * FH_SCALE, -L * 0.32 + k * L * 0.085);
    group.add(win);
  }
  // "571" tail number on the rear fuselage (whole only) — small dark plates
  // wings + engines: high wing (whole only — the wreck has none)
  const wingL = new THREE.Group(), wingR = new THREE.Group();
  const propL = new THREE.Group(), propR = new THREE.Group();
  if (!broken) {
    for (const [wing, prop, s] of [[wingL, propL, -1], [wingR, propR, 1]] as const) {
      // wing: tapered box, slight dihedral, tip rounded by a half-cylinder
      const wgeo = new THREE.BoxGeometry(7.6 * FH_SCALE, 0.22 * FH_SCALE, 1.9 * FH_SCALE);
      const wmesh = new THREE.Mesh(wgeo, white);
      wmesh.position.set(s * (R + 3.8 * FH_SCALE), 0.55 * FH_SCALE, 0.3 * FH_SCALE);
      wmesh.rotation.z = s * 0.05; wmesh.castShadow = true; wing.add(wmesh);
      const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.95 * FH_SCALE, 0.95 * FH_SCALE, 0.22 * FH_SCALE, 12), white);
      tip.rotation.x = Math.PI / 2; tip.position.set(s * (R + 7.6 * FH_SCALE), 0.55 * FH_SCALE + s * 0.19 * FH_SCALE, 0.3 * FH_SCALE);
      wing.add(tip);
      // engine nacelle under the wing + spinner + 3-blade propeller
      const nac = new THREE.Mesh(new THREE.CylinderGeometry(0.55 * FH_SCALE, 0.62 * FH_SCALE, 2.6 * FH_SCALE, 12), silver);
      nac.rotation.x = Math.PI / 2; nac.position.set(s * (R + 2.6 * FH_SCALE), 0.05 * FH_SCALE, 0.3 * FH_SCALE);
      nac.castShadow = true; wing.add(nac);
      const spin = new THREE.Mesh(new THREE.ConeGeometry(0.3 * FH_SCALE, 0.6 * FH_SCALE, 10), dark);
      spin.rotation.x = Math.PI / 2; spin.position.set(0, 0, 0.05 * FH_SCALE);
      prop.add(spin);
      for (let k = 0; k < 3; k++) {
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.16 * FH_SCALE, 2.4 * FH_SCALE, 0.06), dark);
        const holder = new THREE.Group();
        holder.rotation.z = (k * Math.PI * 2) / 3; holder.add(blade); prop.add(holder);
      }
      // the prop group sits AT the engine, so world.ts can spin it on its own
      // axis (prop.rotation.z) without orbiting the blades around the plane
      prop.position.set(s * (R + 2.6 * FH_SCALE), 0.05 * FH_SCALE, 1.7 * FH_SCALE);
      group.add(wing); group.add(prop);
    }
  }
  group.traverse((o) => { o.layers.set(0); });
  return { group, propL, propR, wingL, wingR };
};

/** the orange rescue helicopter (Bell UH-1 style): rounded body, big windows,
 *  tail boom + fin + tail rotor, main rotor (spins), skids. Local axes: nose
 *  toward +z. ~8 m long. */
export type HeliParts = { group: THREE.Group; rotor: THREE.Group; tailRotor: THREE.Group };
const makeHeli = (): HeliParts => {
  const group = new THREE.Group();
  const orange = twoTone(new THREE.MeshLambertMaterial({ color: "#e86a1c" }), 0.15);
  const orangeD = twoTone(new THREE.MeshLambertMaterial({ color: "#c85a14" }), 0.15);
  const dark = twoTone(new THREE.MeshLambertMaterial({ color: "#22262e" }), 0.15);
  const glass = twoTone(new THREE.MeshLambertMaterial({ color: "#1d3a5c" }), 0.15);
  const white = twoTone(new THREE.MeshLambertMaterial({ color: "#f2f4f6" }), 0.15);
  // body: rounded box (sphere scaled) + belly
  const body = new THREE.Mesh(new THREE.SphereGeometry(1.15, 20, 14), orange);
  body.scale.set(1, 0.95, 1.9); body.position.set(0, 1.5, 0); body.castShadow = true; group.add(body);
  // cockpit windows: big dark windshield + side windows
  const shield = new THREE.Mesh(new THREE.SphereGeometry(1.0, 16, 12), glass);
  shield.scale.set(0.92, 0.72, 0.6); shield.position.set(0, 1.75, 1.55); group.add(shield);
  for (const s of [-1, 1]) {
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.55, 0.9), glass);
    win.position.set(s * 1.08, 1.7, 0.3); group.add(win);
  }
  // white rescue stripe + red cross plate on the side
  for (const s of [-1, 1]) {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.3, 3.4), white);
    stripe.position.set(s * 1.12, 1.15, -0.2); group.add(stripe);
  }
  // tail boom + vertical fin + horizontal stabiliser
  const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.5, 4.6, 10), orangeD);
  boom.rotation.x = Math.PI / 2 - 0.08; boom.position.set(0, 1.7, -4.2); boom.castShadow = true; group.add(boom);
  const fin = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.5, 1.1), orange);
  fin.position.set(0, 2.3, -6.3); fin.rotation.x = 0.15; group.add(fin);
  // skids: two tubes + struts
  for (const s of [-1, 1]) {
    const skid = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.6, 8), dark);
    skid.rotation.x = Math.PI / 2; skid.position.set(s * 1.0, 0.12, 0.2); group.add(skid);
    for (const dz of [-1.2, 1.0]) {
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.85, 6), dark);
      strut.position.set(s * 1.0, 0.55, dz); strut.rotation.z = s * 0.25; group.add(strut);
    }
  }
  // main rotor: mast + 2 long blades (spins around y)
  const rotor = new THREE.Group();
  rotor.position.set(0, 2.85, 0);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.5, 8), dark);
  mast.position.y = -0.1; rotor.add(mast);
  for (const s of [-1, 1]) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.07, 0.42), dark);
    blade.position.set(s * 2.4, 0.15, 0); rotor.add(blade);
  }
  group.add(rotor);
  // tail rotor: small 2-blade rotor on the fin side
  const tailRotor = new THREE.Group();
  tailRotor.position.set(0.35, 2.2, -6.2);
  for (const s of [-1, 1]) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.1, 0.16), dark);
    blade.position.set(0, s * 0.55, 0); tailRotor.add(blade);
  }
  group.add(tailRotor);
  return { group, rotor, tailRotor };
};

/** Catalán's horse: a sturdy brown mule-horse, built from rounded boxes and
 *  cylinders — body, neck, head, four legs, tail, ears, saddle + saddlebags.
 *  Faces +x when yaw = 0. ~1.6 m at the shoulder. */
const makeHorse = (): THREE.Group => {
  const g = new THREE.Group();
  const brown = twoTone(new THREE.MeshLambertMaterial({ color: "#7a4f33" }), 0.15);
  const brownD = twoTone(new THREE.MeshLambertMaterial({ color: "#5a3822" }), 0.15);
  const black = twoTone(new THREE.MeshLambertMaterial({ color: "#2a2018" }), 0.15);
  const saddleM = twoTone(new THREE.MeshLambertMaterial({ color: "#a83232" }), 0.15);
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.62, 16, 12), brown);
  body.scale.set(1.9, 1, 1); body.position.set(0, 1.15, 0); body.castShadow = true; g.add(body);
  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.5, 14, 10), brown);
  chest.position.set(0.95, 1.1, 0); g.add(chest);
  const rump = new THREE.Mesh(new THREE.SphereGeometry(0.52, 14, 10), brown);
  rump.position.set(-0.95, 1.12, 0); g.add(rump);
  // neck + head
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.34, 1.0, 10), brown);
  neck.position.set(1.25, 1.75, 0); neck.rotation.z = -0.6; neck.castShadow = true; g.add(neck);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.34, 0.3), brown);
  head.position.set(1.75, 2.15, 0); head.rotation.z = -0.25; g.add(head);
  const muzzle = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.26, 0.26), brownD);
  muzzle.position.set(2.1, 2.02, 0); g.add(muzzle);
  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.22, 6), brownD);
    ear.position.set(1.55, 2.42, s * 0.12); g.add(ear);
  }
  // mane: dark ridge along the neck
  const mane = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.16, 0.1), black);
  mane.position.set(1.2, 2.05, 0); mane.rotation.z = -0.6; g.add(mane);
  // legs: four straight cylinders, hooves dark
  for (const [lx, lz] of [[0.85, 0.28], [0.85, -0.28], [-0.85, 0.28], [-0.85, -0.28]] as const) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 1.0, 8), brown);
    leg.position.set(lx, 0.55, lz); leg.castShadow = true; g.add(leg);
    const hoof = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.11, 0.12, 8), black);
    hoof.position.set(lx, 0.06, lz); g.add(hoof);
  }
  // tail
  const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.12, 0.9, 8), black);
  tail.position.set(-1.5, 0.85, 0); tail.rotation.z = 0.35; g.add(tail);
  // saddle + saddlebags
  const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.14, 0.6), saddleM);
  saddle.position.set(-0.05, 1.72, 0); g.add(saddle);
  for (const s of [-1, 1]) {
    const bag = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.42, 0.16), brownD);
    bag.position.set(-0.05, 1.4, s * 0.62); g.add(bag);
  }
  return g;
};

/** one torn-off wing, as its own group (centred, so world.ts can tumble it):
 *  the FH-227D's high wing with its engine nacelle. */
const makeWing = (side: -1 | 1): THREE.Group => {
  const g = new THREE.Group();
  const white = twoTone(new THREE.MeshLambertMaterial({ color: "#f2f4f6" }), 0.15);
  const silver = twoTone(new THREE.MeshLambertMaterial({ color: "#b9c0c8" }), 0.15);
  const wmesh = new THREE.Mesh(new THREE.BoxGeometry(7.6 * FH_SCALE, 0.22 * FH_SCALE, 1.9 * FH_SCALE), white);
  wmesh.castShadow = true; g.add(wmesh);
  const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.95 * FH_SCALE, 0.95 * FH_SCALE, 0.22 * FH_SCALE, 12), white);
  tip.rotation.x = Math.PI / 2; tip.position.set(side * 3.8 * FH_SCALE, 0, 0); g.add(tip);
  const nac = new THREE.Mesh(new THREE.CylinderGeometry(0.55 * FH_SCALE, 0.62 * FH_SCALE, 2.6 * FH_SCALE, 12), silver);
  nac.rotation.x = Math.PI / 2; nac.position.set(-side * 1.2 * FH_SCALE, -0.5 * FH_SCALE, 0); nac.castShadow = true; g.add(nac);
  return g;
};

/** the avalanche snow wave: a big white mound that grows over the wreck.
 *  world.ts scales it by avalancheAt(f). */
const makeAvalancheMound = (): THREE.Group => {
  const g = new THREE.Group();
  const snow = lam("avSnow", () => ({ map: snowTex() }));
  const parts: [number, number, number, number][] = [
    [0, 0.8, 0, 4.2], [-2.5, 0.6, 0.8, 2.6], [2.6, 0.7, -0.6, 2.8],
    [0.5, 1.4, -0.5, 2.4], [-1.5, 1.1, -1.2, 2.0], [1.8, 0.5, 1.2, 2.2],
  ];
  for (const [x, y, z, r] of parts) {
    const s = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), snow);
    s.position.set(x, y, z); s.scale.set(1, 0.5, 1); s.castShadow = true;
    g.add(s);
  }
  return g;
};

/** the sleeping-bag roll: a red cylinder the three men carry (world.ts moves it
 *  with Parrado during S5b-S6). */
const makeSleepBag = (): THREE.Group => {
  const g = new THREE.Group();
  const red = twoTone(new THREE.MeshLambertMaterial({ color: "#c8352c" }), 0.15);
  const blue = twoTone(new THREE.MeshLambertMaterial({ color: "#2f5f8a" }), 0.15);
  const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.9, 12), red);
  roll.rotation.z = Math.PI / 2; roll.castShadow = true; g.add(roll);
  for (const s of [-1, 1]) {
    const strap = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.08, 12), blue);
    strap.rotation.z = Math.PI / 2; strap.position.x = s * 0.3; g.add(strap);
  }
  return g;
};

/** the survivors' radio: a small dark box with an antenna, lying by the wreck. */
const makeRadio = (): THREE.Group => {
  const g = new THREE.Group();
  const dark = twoTone(new THREE.MeshLambertMaterial({ color: "#2a2a30" }), 0.15);
  const silver = twoTone(new THREE.MeshLambertMaterial({ color: "#b9c0c8" }), 0.15);
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.2, 0.1), dark);
  box.position.y = 0.1; box.castShadow = true; g.add(box);
  const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.03, 8), silver);
  dial.rotation.x = Math.PI / 2; dial.position.set(0.06, 0.12, 0.06); g.add(dial);
  const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.5, 6), silver);
  ant.position.set(-0.1, 0.4, 0); ant.rotation.z = 0.2; g.add(ant);
  return g;
};

/** the bread Catalán throws: a small brown loaf. world.ts arcs it (breadAt). */
const makeBread = (): THREE.Group => {
  const g = new THREE.Group();
  const crust = twoTone(new THREE.MeshLambertMaterial({ color: "#a86828" }), 0.15);
  const loaf = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), crust);
  loaf.scale.set(1.5, 0.8, 0.9); loaf.castShadow = true; g.add(loaf);
  return g;
};

export type AndesParts = {
  plane: PlaneParts; fuselage: PlaneParts; searchPlane: PlaneParts;
  wingL: THREE.Group; wingR: THREE.Group;
  heli: HeliParts; horse: THREE.Group; avalanche: THREE.Group;
  sleepBag: THREE.Group; bread: THREE.Group;
};

export const buildAndes = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []): AndesParts => {
  const b = new Batch(), r = rng(11);
  sight = rays;
  void kit;
  const snow = lam("andesSnow", () => ({ map: snowTex() }));
  const snowRock = lam("andesSnowRock", () => ({ color: "#8f9aa8" }));
  const iceM = lam("andesIce", () => ({ color: "#a8c8e8" }));
  const driftM = lam("andesDrift", () => ({ color: "#e8eef6" }));

  // ---- the near peaks: west (-55,-70, h 70), east (60,-65, h 65), the climb
  // ridge (-28,-42, h 34 with the pass at y 22) — big, layered, snow-covered.
  snowPeak(b, WEST_PEAK[0], WEST_PEAK[2], 70, 55, 101);
  snowPeak(b, EAST_PEAK[0], EAST_PEAK[2], 65, 50, 202);
  snowPeak(b, RIDGE[0], RIDGE[2], 34, 26, 303);
  // two more mid peaks framing the valley (north-west + north-east)
  snowPeak(b, -95, -95, 55, 42, 404);
  snowPeak(b, 95, -90, 58, 44, 505);
  // ---- distant snow mountains ringing the horizon ----
  const hill = new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2);
  const hm = [lam("mtSnowA", () => ({ map: snowTex() })), lam("mtSnowB", () => ({ color: "#dfe8f2" })), lam("mtSnowC", () => ({ color: "#c8d4e4" }))];
  ([[-320, 260, 200, 70, 130], [160, 380, 240, 85, 150], [420, 140, 180, 60, 130], [-420, -120, 200, 55, 150], [-80, -400, 260, 75, 150],
    [330, -330, 220, 70, 140], [520, -60, 170, 50, 130], [-560, 80, 210, 60, 150]] as const).forEach(([x, z, sx, sy, sz], i) =>
    b.add(hill, hm[i % 3], new THREE.Matrix4().compose(V(x, -2, z), new THREE.Quaternion(), V(sx, sy, sz))));

  // ---- snow drifts + half-buried rocks across the valley (MANY, neat) ----
  for (let i = 0; i < 26; i++) {
    const x = -85 + r() * 170, z = -55 + r() * 115;
    if (Math.hypot(x - WRECK[0], z - WRECK[2]) < 8) continue; // keep the wreck clearing open
    if (x > 55 && z > 15) continue; // the green valley has no snow drifts
    const s = new THREE.SphereGeometry(0.8 + r() * 1.6, 12, 8);
    s.applyMatrix4(new THREE.Matrix4().compose(V(x, 0.02, z), new THREE.Quaternion(), V(1, 0.22 + r() * 0.15, 1)));
    b.add(s, driftM);
  }
  for (let i = 0; i < 18; i++) { // rocks poking through the snow
    const x = -80 + r() * 160, z = -55 + r() * 110;
    if (Math.hypot(x - WRECK[0], z - WRECK[2]) < 8) continue;
    if (x > 55 && z > 15) continue;
    const s = new THREE.SphereGeometry(0.3 + r() * 0.5, 10, 8);
    s.applyMatrix4(new THREE.Matrix4().compose(V(x, 0.04, z), new THREE.Quaternion(), V(1, 0.55, 1)));
    b.add(s, snowRock);
  }
  // ---- the glacier: a blue ice tongue from the ridge down to the wreck site ----
  {
    const gl = new THREE.SphereGeometry(1, 20, 12);
    gl.applyMatrix4(new THREE.Matrix4().compose(V(-14, 0.1, -34), new THREE.Quaternion(), V(9, 0.5, 16)));
    b.add(gl, iceM);
    // crevasses: dark blue grooves across the glacier
    const crev = lam("crevasse", () => ({ color: "#3a6a9a" }));
    for (let i = 0; i < 6; i++) {
      const z = -44 + i * 3.2;
      b.add(boxGeo(V(-20 + (i % 2) * 3, 0.55, z), V(-8 + (i % 2) * 3, 0.62, z + 0.35)), crev);
    }
  }
  // ---- footprints: the walkers' trail in the snow (S1 path + climb path) ----
  {
    const fp = lam("footprint", () => ({ color: "#b8c8de" }));
    const trail: [number, number][] = [];
    for (let i = 0; i <= 8; i++) trail.push([-22 + i, 14 + (i % 2 ? 0.25 : -0.25)]);
    for (let i = 0; i <= 10; i++) trail.push([-8 - i * 2, -24 - i * 1.8 + (i % 2 ? 0.3 : -0.3)]);
    for (const [x, z] of trail) {
      const s = new THREE.SphereGeometry(0.16, 8, 6);
      s.applyMatrix4(new THREE.Matrix4().compose(V(x, 0.03, z), new THREE.Quaternion(), V(1, 0.25, 1.6)));
      b.add(s, fp);
    }
  }
  // ---- the green valley (east): grass, river banks, trees, bushes ----
  {
    const grass = lam("valleyGrass", () => ({ color: "#5aa83c" }));
    // grass ground patch (the snow ground is in world.ts; this sits 0.04 above it)
    b.add(quadUp(55, 120, 18, 72, 8, 6, 0.04), grass);
    void grass;
  }
  // trees + bushes in the green valley (round canopies, never cones)
  for (const [x, z, h] of [[60, 28, 7], [66, 60, 8], [90, 30, 6], [100, 55, 7], [58, 50, 6], [108, 35, 8], [95, 65, 6], [62, 68, 7]] as const) {
    addVeg(b, "round", x, 0.04, z, h, x * 13 + z * 7, 0);
  }
  for (const [x, z] of [[64, 32], [88, 58], [104, 44], [70, 66]] as const) {
    addVeg(b, "bush", x, 0.04, z, 1.2, x * 7 + z * 3, 0);
  }
  b.build(root);
  sight = [];

  // ---- dynamic models (positioned per frame by world.ts) ----
  const plane = makeFH227(false);       // the whole FH-227D in flight (S2a)
  const fuselage = makeFH227(true);     // the broken fuselage: slides, then the wreck
  const searchPlane = makeFH227(false); // the small search plane (S3b)
  searchPlane.group.scale.setScalar(0.8);
  const wingL = makeWing(-1);           // the torn-off wings (tumble at impact)
  const wingR = makeWing(1);
  const heli = makeHeli();
  const horse = makeHorse();
  const avalanche = makeAvalancheMound();
  const sleepBag = makeSleepBag();
  const bread = makeBread();
  for (const g of [plane.group, fuselage.group, searchPlane.group, wingL, wingR, heli.group, horse, avalanche, sleepBag, bread]) {
    g.visible = false;
    root.add(g);
  }
  // the radio lies by the wreck the whole time (small, reads as their radio)
  const radio = makeRadio();
  radio.position.set(-2.6, 0, -12.5);
  radio.rotation.y = 0.6;
  root.add(radio);
  return { plane, fuselage, searchPlane, wingL, wingR, heli, horse, avalanche, sleepBag, bread };
};

// quadUp helper (ground quads) — duplicated here because build.ts owns the valley
function quadUp(x0: number, x1: number, z0: number, z1: number, u: number, v: number, y = 0) {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([x0, y, z1, x1, y, z1, x1, y, z0, x0, y, z1, x1, y, z0, x0, y, z0], 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, u, 0, u, v, 0, 0, u, v, 0, v], 2));
  return g;
}
