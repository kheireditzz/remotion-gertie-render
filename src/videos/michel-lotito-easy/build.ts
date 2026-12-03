// Static scenery for Michel Lotito: the Grenoble fairground square (stage with
// red curtain, the Cessna 150, the pile of bicycles / trolley / TVs, the paper
// shredder, Lotito's table), French town houses, round trees, the Alps on the
// horizon. Reuses the template's Batch / house / prop / addVeg / paint helpers.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { D0 } from "./story";
import { brick, rng, ctex, rep, facadeHD, roofHD, stoneHD, grassHD, planksHD } from "./paint";
import { twoTone } from "./shade";

export type Kit = Record<string, THREE.Object3D>;
export type V3 = [number, number, number];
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
  // dormer on the front roof slope (Grenoble houses have dormer windows):
  // small gabled box sunk into the slope + a window on its front face
  const dx = si % 2 ? 0.9 : -0.9, dy = h - 0.25 + 0.45 * (rh + 0.25), dz = 0.55 * (hd + o);
  const dormGlass = lam("dormGlass", () => ({ color: "#2a3247" }));
  b.add(boxGeo(V(dx - 0.6, dy - 0.2, dz - 0.5), V(dx + 0.6, dy + 0.7, dz + 0.6), 2), wall, m); // dormer walls
  b.add(quad(V(dx - 0.35, dy + 0.05, dz + 0.61), V(dx + 0.35, dy + 0.05, dz + 0.61), V(dx + 0.35, dy + 0.55, dz + 0.61), V(dx - 0.35, dy + 0.55, dz + 0.61)), dormGlass, m); // dormer window
  b.add(tri(V(dx - 0.6, dy + 0.7, dz + 0.6), V(dx + 0.6, dy + 0.7, dz + 0.6), V(dx, dy + 1.05, dz + 0.6)), wall, m); // front gable
  b.add(quad(V(dx - 0.7, dy + 0.68, dz + 0.6), V(dx, dy + 1.05, dz + 0.6), V(dx, dy + 1.05, dz - 0.5), V(dx - 0.7, dy + 0.68, dz - 0.5)), rm, m); // left roof slope
  b.add(quad(V(dx, dy + 1.05, dz + 0.6), V(dx + 0.7, dy + 0.68, dz + 0.6), V(dx + 0.7, dy + 0.68, dz - 0.5), V(dx, dy + 1.05, dz - 0.5)), rm, m); // right roof slope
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
// ---------------- Sun Kink standard (3 Des 2026): texture per object, never flat colour ----------------
// Dirt + ballast pebbles, one by one (grey, brown, cream, white) on packed tan earth.
const dirtHD = () => ctex("dirtHD", 512, 512, (g, r) => {
  g.fillStyle = "#c9a878"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 26; i++) { // darker earth patches
    g.fillStyle = "rgba(140,105,70,0.25)"; g.beginPath(); g.ellipse(r() * 512, r() * 512, 20 + r() * 40, 14 + r() * 26, r() * 3, 0, 7); g.fill();
  }
  const peb = ["#8a8578", "#a89a80", "#c9b896", "#e8e0cc", "#7a6a52", "#b0a08a"];
  for (let i = 0; i < 110; i++) { // pebbles, one by one, each its own colour + lit cap
    const x = r() * 512, y = r() * 512, rad = 3 + r() * 6;
    g.fillStyle = peb[Math.floor(r() * peb.length) % peb.length];
    g.strokeStyle = "rgba(60,45,30,0.5)"; g.lineWidth = 1.5;
    g.beginPath(); g.ellipse(x, y, rad, rad * 0.8, r() * 3, 0, 7); g.fill(); g.stroke();
    g.fillStyle = "rgba(255,255,255,0.25)"; g.beginPath(); g.ellipse(x - rad * 0.3, y - rad * 0.35, rad * 0.45, rad * 0.3, 0, 0, 7); g.fill();
  }
  for (let i = 0; i < 900; i++) { // grain speckles
    g.fillStyle = r() < 0.5 ? "rgba(90,65,40,0.35)" : "rgba(240,225,190,0.3)";
    g.fillRect(r() * 512, r() * 512, 2, 2);
  }
});
// Brushed steel: grey with horizontal streaks (metal strips, saw blade).
const brushedSteel = () => ctex("brushedSteel", 256, 256, (g, r) => {
  g.fillStyle = "#b9c0c8"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 90; i++) {
    g.strokeStyle = r() < 0.5 ? "rgba(255,255,255,0.28)" : "rgba(70,75,85,0.28)";
    g.lineWidth = 1 + r() * 1.5;
    const y = r() * 256;
    g.beginPath(); g.moveTo(0, y); g.lineTo(256, y + (r() - 0.5) * 6); g.stroke();
  }
  g.fillStyle = "rgba(255,255,255,0.35)"; g.fillRect(0, 0, 256, 10); // bright top edge
});
// Stage skirt / valance: red cloth with painted vertical folds.
const skirtTex = () => ctex("skirtHD", 512, 128, (g) => {
  for (let x = 0; x < 512; x += 12) {
    const s = Math.sin((x / 512) * Math.PI * 2 * 16);
    g.fillStyle = s > 0 ? "#9c332a" : "#6e1f18";
    g.fillRect(x, 0, 12, 128);
  }
  g.fillStyle = "rgba(60,10,10,0.3)"; g.fillRect(0, 0, 512, 10);
});
// The Guinness plaque — the key story prop: its text MUST read in 1 second.
const plaqueTex = () => ctex("plaqueHD", 256, 320, (g) => {
  const gr = g.createLinearGradient(0, 0, 256, 320);
  gr.addColorStop(0, "#e8c85a"); gr.addColorStop(0.5, "#d4af37"); gr.addColorStop(1, "#a8842a");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 320);
  g.strokeStyle = "#6a4d12"; g.lineWidth = 8; g.strokeRect(10, 10, 236, 300);
  g.strokeStyle = "rgba(106,77,18,0.6)"; g.lineWidth = 2; g.strokeRect(20, 20, 216, 280);
  g.fillStyle = "#3a2a10"; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = "bold 44px sans-serif"; g.fillText("GUINNESS", 128, 70);
  g.font = "bold 26px sans-serif"; g.fillText("WORLD RECORD", 128, 112);
  g.font = "44px sans-serif"; g.fillText("★", 128, 168);
  g.font = "bold 30px sans-serif"; g.fillText("STRANGEST", 128, 222);
  g.fillText("DIET", 128, 258);
});
// Stage sign: the act's name, painted on wood — readable from the wide shots.
const signTex = () => ctex("signHD", 1024, 192, (g) => {
  g.fillStyle = "#a8724a"; g.fillRect(0, 0, 1024, 192);
  for (let y = 0; y < 192; y += 32) { // plank seams + grain
    g.fillStyle = "rgba(60,35,20,0.5)"; g.fillRect(0, y, 1024, 3);
    g.strokeStyle = "rgba(90,55,30,0.4)"; g.lineWidth = 1.5;
    for (let i = 0; i < 5; i++) { const yy = y + 8 + i * 5; g.beginPath(); g.moveTo(0, yy); g.bezierCurveTo(300, yy + 3, 700, yy - 3, 1024, yy); g.stroke(); }
  }
  g.fillStyle = "#2a1a10"; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = "bold 92px sans-serif"; g.fillText("MONSIEUR MANGETOUT", 512, 82);
  g.font = "bold 40px sans-serif"; g.fillStyle = "#7c241c"; g.fillText("★  EATS ANYTHING  ★", 512, 152);
});
// Shredder label: white, two lines, dark text.
const shredderLabelTex = () => ctex("shredLabel", 256, 128, (g) => {
  g.fillStyle = "#f7f3e8"; g.fillRect(0, 0, 256, 128);
  g.strokeStyle = "#2a2a30"; g.lineWidth = 6; g.strokeRect(6, 6, 244, 116);
  g.fillStyle = "#2a2a30"; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = "bold 40px sans-serif"; g.fillText("PAPER", 128, 46);
  g.fillText("SHREDDER", 128, 90);
});
// TV screen: soft glow gradient + scanlines.
const screenTex = () => ctex("tvScreen", 256, 192, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 192);
  gr.addColorStop(0, "#c8d8e2"); gr.addColorStop(0.5, "#9fb8c8"); gr.addColorStop(1, "#7a9ab0");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 192);
  g.fillStyle = "rgba(255,255,255,0.16)";
  for (let y = 0; y < 192; y += 8) g.fillRect(0, y, 256, 2);
});

// ---------------- the fairground: Grenoble stage + Cessna 150 + the pile ----------------
// A fairground square in Grenoble, France. Everything must read as the real thing
// in 1 second: the wooden stage with its red curtain, the white high-wing Cessna
// 150 (fuselage + high wing + struts + tail + propeller + tricycle gear), the
// pile of bicycles / supermarket trolley / televisions he already ate, the paper
// shredder, the table with metal strips + mineral oil + water. No flat grey
// planes, no faceted toys.

/** thin cylinder between two points (wing struts, bike frame, trolley handle) */
const strut = (b: Batch, mat: THREE.Material, a: V3, c: V3, r: number) => {
  const va = V(...a), vc = V(...c), d = new THREE.Vector3().subVectors(vc, va);
  const len = d.length();
  const geo = new THREE.CylinderGeometry(r, r, len, 8);
  const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize());
  b.add(geo, mat, new THREE.Matrix4().compose(V((a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2), q, V(1, 1, 1)));
};

/** the Cessna 150 (nose toward +x, centre at origin, y=0 ground): a real light
 *  airplane — white fuselage with a blue cheatline, dark cabin windows, HIGH
 *  wing above the cabin on struts, tail cone + fin + stabilizer, two-blade
 *  propeller, tricycle landing gear. Wingspan 10 m, length 7.6 m, like the
 *  real Cessna 150. Sub-groups (wingL / wingR / tail / prop) so world.ts can
 *  hide the parts Lotito has already eaten, per shot. */
export type Cessna = { group: THREE.Group; wingL: THREE.Group; wingR: THREE.Group; tail: THREE.Group; prop: THREE.Group };
export const cessnaGroup = (): Cessna => {
  const group = new THREE.Group();
  // Sun Kink: steel reads through a long highlight + visible rivets + panel lines, never flat white
  const rivet = lam("mlPlaneRivet", () => ({ color: "#5a5a62" }));
  const panel = lam("mlPlanePanel", () => ({ color: "#6a6a72" }));
  const hiWhite = lam("mlPlaneHi", () => ({ color: "#eef2f4" }));
  const white = lam("mlPlaneWhite", () => ({ color: "#f4f6f2" }));
  const blue = lam("mlPlaneBlue", () => ({ color: "#1e5fa8" }));
  const red = lam("mlPlaneRed", () => ({ color: "#c8352c" }));
  const dark = lam("mlPlaneDark", () => ({ color: "#2a2a30" }));
  const glass = lam("mlPlaneGlass", () => ({ color: "#1d3247" }));
  const tyre = lam("mlPlaneTyre", () => ({ color: "#1c1c20" }));
  const metal = lam("mlPlaneMetal", () => ({ color: "#b9c0c8" }));
  const b = new Batch();
  // ---- fuselage (always visible): main cabin box + rounded nose + tail cone ----
  b.add(boxGeo(V(-2.6, 0.85, -0.55), V(1.8, 1.95, 0.55)), white);
  const nose = new THREE.SphereGeometry(1, 16, 10);
  nose.applyMatrix4(new THREE.Matrix4().compose(V(1.8, 1.4, 0), new THREE.Quaternion(), V(0.85, 0.55, 0.55)));
  b.add(nose, white);
  b.add(boxGeo(V(-3.8, 1.15, -0.35), V(-2.6, 1.75, 0.35)), white); // tail cone
  // blue cheatline along both fuselage sides + red tail stripe
  b.add(boxGeo(V(-2.6, 1.0, -0.57), V(1.8, 1.16, -0.53)), blue);
  b.add(boxGeo(V(-2.6, 1.0, 0.53), V(1.8, 1.16, 0.57)), blue);
  b.add(boxGeo(V(-3.8, 1.3, -0.37), V(-2.6, 1.5, -0.33)), red);
  b.add(boxGeo(V(-3.8, 1.3, 0.33), V(-2.6, 1.5, 0.37)), red);
  // cabin windows: side windows + slanted windshield
  b.add(boxGeo(V(-0.5, 1.35, -0.57), V(1.5, 1.8, -0.53)), glass);
  b.add(boxGeo(V(-0.5, 1.35, 0.53), V(1.5, 1.8, 0.57)), glass);
  b.add(quad(V(1.5, 1.15, -0.5), V(1.5, 1.8, -0.5), V(1.85, 1.55, -0.42), V(1.85, 1.05, -0.42)), glass);
  b.add(quad(V(1.5, 1.15, 0.5), V(1.85, 1.05, 0.42), V(1.85, 1.55, 0.42), V(1.5, 1.8, 0.5)), glass);
  // vertical fin (stays with the fuselage: the skeleton must still read as a plane)
  // two faces so it reads from both sides
  const finGeo = (() => {
    const g = new THREE.BufferGeometry();
    const v = new Float32Array([-3.8, 1.7, -0.06, -2.9, 1.7, -0.06, -3.75, 2.9, -0.06, -3.8, 1.7, 0.06, -3.75, 2.9, 0.06, -2.9, 1.7, 0.06]);
    g.setAttribute("position", new THREE.BufferAttribute(v, 3));
    g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array([0, 0, -1, 0, 0, -1, 0, 0, -1, 0, 0, 1, 0, 0, 1, 0, 0, 1]), 3));
    g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array([0, 0, 1, 0, 0.5, 1, 0, 0, 0.5, 1, 1, 0]), 2));
    return g;
  })();
  b.add(finGeo, red);
  const beacon = new THREE.SphereGeometry(0.07, 8, 6);
  beacon.applyMatrix4(new THREE.Matrix4().makeTranslation(-3.75, 2.95, 0));
  b.add(beacon, red); // red anti-collision beacon on the fin top (real 150)
  // tricycle landing gear: nose wheel + two main wheels, black tyres + struts
  for (const [wx, wz] of [[1.5, 0], [-0.4, 0.75], [-0.4, -0.75]] as const) {
    const wheel = new THREE.TorusGeometry(0.3, 0.1, 8, 16);
    wheel.applyMatrix4(new THREE.Matrix4().compose(V(wx, 0.32, wz),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.PI / 2, 0)), V(1, 1, 1)));
    b.add(wheel, tyre);
    strut(b, metal, [wx, 0.5, wz], [wx - 0.1, 0.95, wz * 0.7], 0.05);
  }
  for (const s of [-1, 1] as const) { // rivet rows + panel lines on both fuselage sides
    const z = s * 0.56;
    b.add(boxGeo(V(-2.6, 1.58, z - 0.01), V(1.8, 1.62, z + 0.01)), panel); // panel line along the side
    b.add(boxGeo(V(-0.5, 1.0, z - 0.01), V(-0.46, 1.9, z + 0.01)), panel); // vertical seam
    for (let i = 0; i < 11; i++) { // rivet rows above + below the cheatline
      const x = -2.4 + i * 0.4;
      b.add(boxGeo(V(x, 1.24, z - 0.015), V(x + 0.035, 1.275, z + 0.015)), rivet);
      b.add(boxGeo(V(x, 1.84, z - 0.015), V(x + 0.035, 1.875, z + 0.015)), rivet);
    }
  }
  b.add(boxGeo(V(-2.6, 1.93, -0.2), V(1.8, 1.96, 0.2)), hiWhite); // long highlight along the fuselage top
  b.build(group);
  // ---- high wing: two halves so one can be "eaten" ----
  const wingL = new THREE.Group(), wingR = new THREE.Group();
  const wb = new Batch();
  wb.add(boxGeo(V(-0.7, 2.0, 0), V(1.1, 2.15, 5.0)), white);
  wb.add(boxGeo(V(-0.7, 2.0, 4.4), V(1.1, 2.15, 5.0)), blue); // blue wing tip
  wb.add(boxGeo(V(-0.6, 2.14, 0.2), V(1.0, 2.16, 4.8)), hiWhite); // highlight along the wing top
  wb.build(wingL);
  const wb2 = new Batch();
  wb2.add(boxGeo(V(-0.7, 2.0, -5.0), V(1.1, 2.15, 0)), white);
  wb2.add(boxGeo(V(-0.7, 2.0, -5.0), V(1.1, 2.15, -4.4)), blue);
  wb2.add(boxGeo(V(-0.6, 2.14, -4.8), V(1.0, 2.16, -0.2)), hiWhite); // highlight along the wing top
  wb2.build(wingR);
  // wing struts (one per side, from lower fuselage up to the wing)
  const sb = new Batch();
  strut(sb, metal, [0.3, 1.0, 0.55], [0.3, 2.0, 2.2], 0.045);
  strut(sb, metal, [0.3, 1.0, -0.55], [0.3, 2.0, -2.2], 0.045);
  sb.build(group);
  // ---- tail: tailplane (horizontal stabilizer), hidden once eaten ----
  const tail = new THREE.Group();
  const tb = new Batch();
  tb.add(boxGeo(V(-4.0, 1.75, -1.5), V(-3.1, 1.85, 1.5)), white);
  tb.add(boxGeo(V(-4.0, 1.75, -1.5), V(-3.85, 1.85, -1.2)), red);
  tb.add(boxGeo(V(-4.0, 1.75, 1.2), V(-3.85, 1.85, 1.5)), red);
  tb.build(tail);
  // ---- propeller: spinner + two blades (spins slowly while the plane is whole) ----
  const prop = new THREE.Group();
  const pb = new Batch();
  const spinner = new THREE.ConeGeometry(0.18, 0.4, 10);
  spinner.applyMatrix4(new THREE.Matrix4().compose(V(2.75, 1.4, 0),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, -Math.PI / 2)), V(1, 1, 1)));
  pb.add(spinner, red);
  pb.add(boxGeo(V(2.62, 0.45, -0.06), V(2.7, 2.35, 0.06)), dark); // blade up-down
  pb.add(boxGeo(V(2.62, 2.15, -0.06), V(2.7, 2.35, 0.06)), hiWhite); // white tip, top blade (real 150: black blades, white tips)
  pb.add(boxGeo(V(2.62, 0.45, -0.06), V(2.7, 0.65, 0.06)), hiWhite); // white tip, bottom blade
  pb.build(prop);
  group.add(wingL, wingR, tail, prop);
  return { group, wingL, wingR, tail, prop };
};

/** one bicycle: two round wheels + a real frame (top tube, down tube, seat
 *  tube, fork, handlebar) — a bicycle must read as a bicycle in 1 second. */
const bikeGroup = (col: string): THREE.Group => {
  const g = new THREE.Group();
  const frame = lam("mlBike" + col, () => ({ color: col }));
  const tyre = lam("mlBikeTyre", () => ({ color: "#1c1c20" }));
  const chrome = lam("mlBikeChrome", () => ({ color: "#b9c0c8" }));
  const b = new Batch();
  for (const wx of [-0.55, 0.55]) {
    const wheel = new THREE.TorusGeometry(0.33, 0.035, 8, 20);
    wheel.applyMatrix4(new THREE.Matrix4().makeTranslation(wx, 0.33, 0));
    b.add(wheel, tyre);
    const hub = new THREE.SphereGeometry(0.04, 8, 6);
    hub.applyMatrix4(new THREE.Matrix4().makeTranslation(wx, 0.33, 0));
    b.add(hub, frame);
    strut(b, chrome, [wx, 0.05, 0], [wx, 0.61, 0], 0.008); // spokes
    strut(b, chrome, [wx - 0.28, 0.33, 0], [wx + 0.28, 0.33, 0], 0.008);
  }
  strut(b, frame, [-0.55, 0.33, 0], [0.35, 0.85, 0], 0.03); // down tube
  strut(b, frame, [0.35, 0.85, 0], [0.55, 0.33, 0], 0.03); // seat stays
  strut(b, frame, [-0.45, 0.85, 0], [0.35, 0.85, 0], 0.03); // top tube
  strut(b, frame, [0.35, 0.85, 0], [0.3, 1.0, 0], 0.025); // seat post
  strut(b, frame, [-0.55, 0.33, 0], [-0.45, 0.85, 0], 0.03); // fork
  strut(b, frame, [-0.45, 0.85, 0], [-0.45, 0.95, 0.18], 0.025); // handlebar
  strut(b, frame, [-0.45, 0.85, 0], [-0.45, 0.95, -0.18], 0.025);
  strut(b, frame, [-0.45, 0.95, 0.18], [-0.58, 0.86, 0.18], 0.02); // drop-bar curve (real 1970s road bike)
  strut(b, frame, [-0.45, 0.95, -0.18], [-0.58, 0.86, -0.18], 0.02);
  strut(b, frame, [0.05, 0.33, 0], [0.35, 0.85, 0], 0.03); // seat tube
  const ring = new THREE.CylinderGeometry(0.09, 0.09, 0.025, 14); // chainring at the bottom bracket
  ring.applyMatrix4(new THREE.Matrix4().compose(V(0.05, 0.33, 0), new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0)), V(1, 1, 1)));
  b.add(ring, chrome);
  b.add(boxGeo(V(0.22, 1.0, -0.12), V(0.38, 1.03, 0.12)), darkSeat()); // saddle
  b.build(g);
  return g;
};
const darkSeat = () => lam("mlBikeSeat", () => ({ color: "#2a2018" }));

/** a supermarket trolley: wire basket + handle + four small wheels. */
const trolleyGroup = (): THREE.Group => {
  const g = new THREE.Group();
  const chrome = lam("mlTrolley", () => ({ color: "#b9c0c8" }));
  const blue = lam("mlTrolleyBlue", () => ({ color: "#1e5fa8" }));
  const b = new Batch();
  // basket: open box of thin bars (bottom + 4 sides as frames)
  b.add(boxGeo(V(-0.5, 0.55, -0.35), V(0.5, 0.62, 0.35)), chrome); // basket floor
  for (const s of [-1, 1] as const) { // sides + ends as wire mesh (real trolley), not solid panels
    for (const bx of [-0.4, -0.13, 0.13, 0.4]) b.add(boxGeo(V(bx - 0.012, 0.55, s * 0.35 - 0.012), V(bx + 0.012, 1.15, s * 0.35 + 0.012)), chrome); // side vertical bars
    for (const by of [0.75, 0.95]) b.add(boxGeo(V(-0.5, by - 0.012, s * 0.35 - 0.012), V(0.5, by + 0.012, s * 0.35 + 0.012)), chrome); // side horizontal bars
    for (const bz of [-0.2, 0.2]) b.add(boxGeo(V(s * 0.5 - 0.012, 0.55, bz - 0.012), V(s * 0.5 + 0.012, 1.15, bz + 0.012)), chrome); // end vertical bars
    for (const by of [0.75, 0.95]) b.add(boxGeo(V(s * 0.5 - 0.012, by - 0.012, -0.35), V(s * 0.5 + 0.012, by + 0.012, 0.35)), chrome); // end horizontal bars
  }
  b.add(boxGeo(V(-0.45, 0.28, -0.3), V(0.45, 0.32, 0.3)), chrome); // lower rack
  b.add(boxGeo(V(-0.55, 1.1, -0.38), V(0.55, 1.16, 0.38)), blue); // rim
  strut(b, chrome, [0.55, 1.0, 0], [0.85, 1.15, 0], 0.03); // handle
  b.add(boxGeo(V(0.8, 1.1, -0.09), V(0.88, 1.18, 0.09)), blue); // blue plastic grips on the handle
  for (const [wx, wz] of [[-0.4, 0.3], [0.4, 0.3], [-0.4, -0.3], [0.4, -0.3]] as const) {
    const wheel = new THREE.CylinderGeometry(0.09, 0.09, 0.05, 10);
    wheel.applyMatrix4(new THREE.Matrix4().compose(V(wx, 0.09, wz),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0)), V(1, 1, 1)));
    b.add(wheel, chrome);
    strut(b, chrome, [wx, 0.15, wz], [wx, 0.55, wz], 0.025);
  }
  b.build(g);
  return g;
};

/** a television: wood-grain cabinet + glowing screen + knobs + speaker grille
 *  + short feet + two antenna rods — a real 1970s CRT set. */
const tvGroup = (): THREE.Group => {
  const g = new THREE.Group();
  const wood = lam("mlTvWood", () => ({ map: planksHD() })); // real 1970s TV: wood-grain cabinet, not flat dark
  const knobM = lam("mlTvKnob", () => ({ color: "#2a2018" }));
  const screen = lam("mlTvScreen", () => ({ map: screenTex() }));
  const b = new Batch();
  b.add(boxGeo(V(-0.45, 0, -0.3), V(0.45, 0.7, 0.3)), wood);
  b.add(boxGeo(V(-0.35, 0.12, 0.31), V(0.15, 0.58, 0.33)), screen); // screen left, knobs right (real 1970s layout)
  for (const gy of [0.04, 0.07, 0.1]) b.add(boxGeo(V(-0.3, gy, 0.305), V(0.1, gy + 0.015, 0.325)), knobM); // speaker grille slats below the screen
  for (const ky of [0.3, 0.45]) { // rotary channel + volume knobs
    const knob = new THREE.CylinderGeometry(0.035, 0.035, 0.03, 10);
    knob.applyMatrix4(new THREE.Matrix4().compose(V(0.3, ky, 0.32), new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0)), V(1, 1, 1)));
    b.add(knob, knobM);
  }
  for (const [lx, lz] of [[-0.35, -0.2], [0.35, -0.2], [-0.35, 0.2], [0.35, 0.2]] as const)
    b.add(boxGeo(V(lx - 0.04, -0.12, lz - 0.04), V(lx + 0.04, 0, lz + 0.04)), knobM); // short feet
  strut(b, knobM, [0, 0.7, 0], [0.25, 1.05, 0], 0.015);
  strut(b, knobM, [0, 0.7, 0], [-0.25, 1.05, 0], 0.015);
  b.build(g);
  return g;
};

/** the stage table (Lotito's workbench): wooden top + legs + metal strips +
 *  mineral-oil bottle + water jug + saw. The banana + boiled egg live in their
 *  own group (S5b only). */
export const tableGroup = (): { group: THREE.Group; bananaEgg: THREE.Group; saw: THREE.Group } => {
  const group = new THREE.Group();
  const wood = lam("mlTableWood", () => ({ map: planksHD() }));
  const steel = lam("mlTableSteel", () => ({ map: brushedSteel() }));
  const oilGreen = lam("mlOilBottle", () => ({ color: "#2f7a4a" }));
  const jugBlue = lam("mlWaterJug", () => ({ color: "#3f6fb5" }));
  const b = new Batch();
  b.add(boxGeo(V(-1.1, 0.72, -0.5), V(1.1, 0.8, 0.5), 2), wood); // top, planked
  for (const [lx, lz] of [[-1.0, -0.4], [1.0, -0.4], [-1.0, 0.4], [1.0, 0.4]] as const)
    b.add(boxGeo(V(lx - 0.05, 0, lz - 0.05), V(lx + 0.05, 0.72, lz + 0.05)), wood);
  // metal strips waiting to be eaten (grey, irregular lengths)
  b.add(boxGeo(V(-0.9, 0.8, -0.3), V(-0.3, 0.83, -0.2)), steel);
  b.add(boxGeo(V(-0.2, 0.8, 0.15), V(0.5, 0.83, 0.25)), steel);
  b.add(boxGeo(V(0.6, 0.8, -0.35), V(0.9, 0.83, -0.15)), steel);
  // mineral-oil bottle (green, with a neck) + big water jug (blue)
  const bottle = new THREE.CylinderGeometry(0.09, 0.11, 0.42, 10);
  bottle.applyMatrix4(new THREE.Matrix4().makeTranslation(-0.75, 1.01, 0.3));
  b.add(bottle, oilGreen);
  const neck = new THREE.CylinderGeometry(0.035, 0.05, 0.14, 8);
  neck.applyMatrix4(new THREE.Matrix4().makeTranslation(-0.75, 1.28, 0.3));
  b.add(neck, oilGreen);
  const jug = new THREE.CylinderGeometry(0.16, 0.18, 0.5, 12);
  jug.applyMatrix4(new THREE.Matrix4().makeTranslation(0.75, 1.05, 0.3));
  b.add(jug, jugBlue);
  // glass highlights: a pale vertical stripe on the bottle + the jug
  const hi = lam("mlGlassHi", () => ({ color: "#e8f4ff" }));
  b.add(boxGeo(V(-0.8, 0.9, 0.4), V(-0.76, 1.2, 0.42)), hi);
  b.add(boxGeo(V(0.66, 0.9, 0.46), V(0.72, 1.35, 0.48)), hi);
  // hand saw: thin blade + wooden handle, lying flat (own group: animated in world.ts while sawing, S3a)
  const saw = new THREE.Group();
  const sb = new Batch();
  sb.add(boxGeo(V(-0.6, 0.81, 0.38), V(0.1, 0.83, 0.46)), steel);
  sb.add(boxGeo(V(0.1, 0.8, 0.36), V(0.3, 0.86, 0.48)), wood);
  sb.build(saw);
  group.add(saw);
  b.build(group);
  // banana + boiled egg (S5b only)
  const bananaEgg = new THREE.Group();
  const bb = new Batch();
  const banana = new THREE.TorusGeometry(0.14, 0.04, 6, 12, Math.PI * 0.8);
  banana.applyMatrix4(new THREE.Matrix4().compose(V(-0.4, 0.86, -0.1),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(0.4, 0.3, -0.6)), V(1, 1, 1)));
  bb.add(banana, lam("mlBanana", () => ({ color: "#f2d13c" })));
  const egg = new THREE.SphereGeometry(0.09, 10, 8);
  egg.applyMatrix4(new THREE.Matrix4().compose(V(-0.1, 0.88, 0.35), new THREE.Quaternion(), V(1, 1.25, 1))); // QA 4 Des: front-centre of the table, left of Lotito — was hidden behind the water jug at (0.55, -0.25); bigger (0.09) so it reads in S5b
  bb.add(egg, lam("mlEgg", () => ({ color: "#f7f3e8" })));
  bb.build(bananaEgg);
  group.add(bananaEgg);
  return { group, bananaEgg, saw };
};

/** the paper shredder: dark box + black slot on top. Paper strips are separate
 *  meshes (animated in world.ts, sinking into the slot in S6a). */
export const shredderGroup = (): { group: THREE.Group; strips: THREE.Mesh[] } => {
  const group = new THREE.Group();
  const dark = lam("mlShredder", () => ({ color: "#3a3a42" }));
  const black = lam("mlShredderSlot", () => ({ color: "#101012" }));
  const b = new Batch();
  b.add(boxGeo(V(-0.45, 0, -0.3), V(0.45, 0.7, 0.3)), dark);
  b.add(boxGeo(V(-0.3, 0.7, -0.05), V(0.3, 0.72, 0.05)), black); // slot
  // readable label on the front — the cutaway subject must read in 1 second
  b.add(quad(V(-0.25, 0.25, 0.31), V(0.25, 0.25, 0.31), V(0.25, 0.55, 0.31), V(-0.25, 0.55, 0.31)), lam("mlShredLabel", () => ({ map: shredderLabelTex() })));
  b.build(group);
  const strips: THREE.Mesh[] = [];
  const paper = lam("mlPaper", () => ({ color: "#f7f3e8" }));
  for (let i = 0; i < 3; i++) {
    const s = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.5, 0.01), paper);
    s.position.set(-0.18 + i * 0.18, 0.95, 0);
    group.add(s);
    strips.push(s);
  }
  return { group, strips };
};

/** the Guinness plaque: a gold plate on a dark base — the award he ate. */
export const plaqueGroup = (): THREE.Group => {
  const g = new THREE.Group();
  const gold = lam("mlPlaqueGold", () => ({ map: plaqueTex() }));
  const dark = lam("mlPlaqueDark", () => ({ color: "#2a2018" }));
  const b = new Batch();
  b.add(boxGeo(V(-0.35, -0.45, -0.03), V(0.35, 0.45, 0.03)), dark);
  b.add(boxGeo(V(-0.28, -0.38, 0.03), V(0.28, 0.38, 0.05)), gold);
  b.build(g);
  return g;
};

/** the metal strip Lotito bites: a short grey bar, held up near his mouth
 *  (positioned per frame in world.ts). */
export const stripGroup = (): THREE.Group => {
  const g = new THREE.Group();
  const b = new Batch();
  b.add(boxGeo(V(-0.3, -0.04, -0.015), V(0.3, 0.04, 0.015)), lam("mlStrip", () => ({ map: brushedSteel() })));
  b.build(g);
  return g;
};

export const buildFairground = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []): {
  plane: Cessna; bananaEgg: THREE.Group; plaque: THREE.Group; strip: THREE.Group; strips: THREE.Mesh[]; saw: THREE.Group;
} => {
  const b = new Batch(), r = rng(11);
  sight = rays;
  void kit;
  const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length) % a.length];
  void pick;
  const grass = lam("mlGrass", () => ({ map: grassHD() }));

  // ---- the fairground: grass everywhere + a dirt circle under the stage ----
  b.add(quad(V(-90, 0, -70), V(90, 0, -70), V(90, 0, 70), V(-90, 0, 70), 24, 18), grass);
  const dirtCircle = new THREE.CircleGeometry(17, 28);
  dirtCircle.rotateX(-Math.PI / 2);
  b.add(dirtCircle, lam("mlDirtCircle", () => ({ map: rep(dirtHD(), 8, 8) })), new THREE.Matrix4().makeTranslation(0, 0.05, 0));
  // dirt path from the stage to the plane (Lotito's walk)
  b.add(quad(V(-26, 0.06, -5.5), V(-11, 0.06, -4.2), V(-11, 0.06, 0.8), V(-26, 0.06, -0.8), 4, 2), lam("mlDirtPath", () => ({ map: dirtHD() })));
  // ballast pebbles along the path edges, one by one (Sun Kink: never flat dirt)
  {
    const pebGeo = new THREE.SphereGeometry(1, 8, 6);
    const pebCols = ["#8a8578", "#a89a80", "#c9b896", "#e8e0cc", "#7a6a52"];
    const pr = rng(77);
    for (let i = 0; i < 16; i++) {
      const u = i / 15, side = i % 2;
      const ax = -26 + u * 15, az = side === 0 ? -5.5 + u * 1.3 : -0.8 + u * 1.6;
      const rad = 0.09 + pr() * 0.09;
      b.add(pebGeo, lam("mlPeb" + (i % 5), () => ({ color: pebCols[i % 5] })),
        new THREE.Matrix4().compose(V(ax + (pr() - 0.5) * 0.7, 0.08, az + (pr() - 0.5) * 0.7),
          new THREE.Quaternion(), V(rad, rad * 0.6, rad)));
    }
  }

  // ---- the stage: wooden platform + front skirt + steps + red curtain + bunting + footlights ----
  const planks = lam("mlStagePlanks", () => ({ map: planksHD() }));
  const skirtRed = lam("mlStageSkirt", () => ({ color: "#8c2f26" }));
  b.add(boxGeo(V(-12, 0, -6), V(12, 1.0, 6), 4), planks); // platform
  b.add(boxGeo(V(-12, 0, 5.9), V(12, 1.0, 6.05), 6), lam("mlStageSkirt", () => ({ map: skirtTex() }))); // front skirt, folded cloth
  // the act's name board on the skirt front — readable from the wide shots
  b.add(boxGeo(V(-2.2, 0.12, 6.06), V(2.2, 0.88, 6.14)), lam("mlSign", () => ({ map: signTex() })));
  for (let i = 0; i < 3; i++) // steps down at the west edge (x -12)
    b.add(boxGeo(V(-13.2 - i * 0.4, 0, -2.5), V(-12.8 - i * 0.4, 1.0 - i * 0.33, 2.5)), lam("mlSteps", () => ({ map: planksHD() })));
  // red curtain backdrop with painted vertical folds
  const curtainTex = ctex("mlCurtain", 512, 256, (g) => {
    for (let x = 0; x < 512; x += 16) {
      const s = Math.sin((x / 512) * Math.PI * 2 * 12);
      g.fillStyle = s > 0 ? "#a83a2e" : "#7c241c";
      g.fillRect(x, 0, 16, 256);
    }
    g.fillStyle = "rgba(60,10,10,0.35)"; g.fillRect(0, 0, 512, 18);
  });
  b.add(quad(V(-12, 1.0, -5.9), V(12, 1.0, -5.9), V(12, 7.5, -5.9), V(-12, 7.5, -5.9)), lam("mlCurtain", () => ({ map: curtainTex })));
  b.add(boxGeo(V(-12.3, 7.3, -6.1), V(12.3, 7.9, -5.7), 6), lam("mlValance", () => ({ map: skirtTex() }))); // valance, folded cloth
  // bunting: a sagging string of small coloured triangles across the stage front
  const buntCols = ["#c8352c", "#e8c33a", "#3f6fb5", "#2f8a5a", "#e86a2a"];
  for (let i = 0; i < 16; i++) {
    const x = -11 + i * 1.45, y = 6.6 - Math.sin((i / 15) * Math.PI) * 0.9;
    b.add(tri(V(x - 0.32, y, 5.9), V(x + 0.32, y, 5.9), V(x, y - 0.55, 5.9)), lam("mlBunt" + (i % 5), () => ({ color: buntCols[i % 5], side: THREE.DoubleSide })));
  }
  // bunting string: a thin sagging line the triangles hang from (QA 3 Des: without it they read as floating shards from the high angle)
  {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 30; i++) {
      const t = i / 30;
      pts.push(V(-11 + t * 21.75, 6.6 - Math.sin(t * Math.PI) * 0.9, 5.9));
    }
    const bs = new Strand(31, 0.03, 0.03, lam("mlBuntString", () => ({ color: "#3a2a20" })));
    bs.set(pts);
    root.add(bs.mesh);
  }
  // footlights: 4 warm bulbs along the stage front edge
  for (const fx of [-9, -3, 3, 9]) {
    const bulb = new THREE.SphereGeometry(0.14, 10, 8);
    bulb.applyMatrix4(new THREE.Matrix4().makeTranslation(fx, 1.12, 5.6));
    b.add(bulb, lam("mlFootlight", () => ({ color: "#ffd98a" })));
  }

  // ---- French town houses ringing the square (12 — HARUS BANYAK) ----
  house(b, -40, -32, 0, 7, 6, 8.4, 1);
  house(b, -28, -34, 0, 7, 6, 7, 0);
  house(b, -16, -32, 0, 7, 6, 9.8, 2);
  house(b, 16, -32, 0, 7, 6, 7, 4);
  house(b, 28, -34, 0, 7, 6, 8.4, 5);
  house(b, 40, -32, 0, 7, 6, 7, 3);
  house(b, -52, -10, Math.PI / 2, 7, 6, 7, 6);
  house(b, -52, 12, Math.PI / 2, 7, 6, 8.4, 7);
  house(b, 52, -10, -Math.PI / 2, 7, 6, 8.4, 0);
  house(b, 52, 12, -Math.PI / 2, 7, 6, 7, 2);
  house(b, -30, 34, Math.PI, 7, 6, 7, 5);
  house(b, 30, 34, Math.PI, 7, 6, 9.8, 1);

  // ---- round trees at the square edges: placed in world.ts (camClear-filtered,
  // like Diana's palms) — see TREE_POS there. ----

  // ---- the Alps ringing the horizon (distant rounded mountains) ----
  const hill = new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2);
  const hm = [lam("mlMtA", () => ({ color: "#7a8a9a" })), lam("mlMtB", () => ({ color: "#6a9a6a" })), lam("mlMtC", () => ({ color: "#8a9a7a" }))];
  const snow = lam("mlMtSnow", () => ({ color: "#f4f7f8" }));
  ([[-320, 260, 200, 70, 130], [160, 380, 240, 85, 150], [420, 140, 180, 60, 130], [-420, -120, 200, 55, 150], [-80, -400, 260, 75, 150],
    [330, -330, 220, 70, 140], [520, -60, 170, 50, 130], [-560, 80, 210, 60, 150]] as const).forEach(([x, z, sx, sy, sz], i) => {
    b.add(hill, hm[i % 3], new THREE.Matrix4().compose(V(x, -2, z), new THREE.Quaternion(), V(sx, sy, sz)));
    // snow cap on the summit (real Alps) + a secondary peak to break the smooth dome
    b.add(hill, snow, new THREE.Matrix4().compose(V(x, -2 + sy * 0.62, z), new THREE.Quaternion(), V(sx * 0.45, sy * 0.38, sz * 0.45)));
    b.add(hill, hm[(i + 1) % 3], new THREE.Matrix4().compose(V(x + 70, -2, z + 45), new THREE.Quaternion(), V(sx * 0.5, sy * 0.6, sz * 0.5)));
  });
  b.build(root);

  // ---- the Cessna 150, parked left of the stage (nose toward +x) ----
  const plane = cessnaGroup();
  plane.group.position.set(-26, 0, -3);
  root.add(plane.group);

  // ---- the pile of things he already ate: 2 bicycles + trolley + 2 TVs ----
  const pile = new THREE.Group();
  const bike1 = bikeGroup("#c8352c"); bike1.position.set(-1.2, 0, -0.6); bike1.rotation.y = 0.4;
  const bike2 = bikeGroup("#3f6fb5"); bike2.position.set(0.4, 0, 0.5); bike2.rotation.y = -0.5;
  const trolley = trolleyGroup(); trolley.position.set(1.4, 0, -0.4); trolley.rotation.y = 0.9;
  const tv1 = tvGroup(); tv1.position.set(-0.6, 0, 0.9); tv1.rotation.y = 0.2;
  const tv2 = tvGroup(); tv2.position.set(0.9, 0.72, 0.7); tv2.rotation.y = -0.3; tv2.rotation.z = 0.06;
  pile.add(bike1, bike2, trolley, tv1, tv2);
  pile.position.set(18, 0, -5);
  root.add(pile);

  // ---- Lotito's table on stage + the shredder + the plaque + the strip ----
  const { group: table, bananaEgg, saw } = tableGroup();
  table.position.set(3, 1.0, 0.5);
  root.add(table);
  const { group: shredder, strips } = shredderGroup();
  shredder.position.set(-7, 1.0, 1);
  root.add(shredder);
  const plaque = plaqueGroup();
  root.add(plaque);
  const strip = stripGroup();
  root.add(strip);

  sight = [];
  return { plane, bananaEgg, plaque, strip, strips, saw };
};
