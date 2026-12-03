// Static scenery for Railroad Sun Kink (Red Canyon, 1880): the layered-strata
// canyon + steel truss bridge, two rail lines (gapless new + gapped old), the
// station with glass roof, the camp, the diagram yard, mesas, rocks, cacti.
// Merged batches (one mesh per material). Reuses the template's Batch / house /
// prop / addVeg / paint helpers. See build-rail-section.txt (source of the rail part).
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { D0 } from "./story";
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
import { NEW_Z, OLD_Z, RAIL_TOP, CANYON_WEST, CANYON_EAST, CANYON_FLOOR, BRIDGE_X0, BRIDGE_X1 } from "./story";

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
export type TrainPalette = { key: string; loco: string; tender: string; boxcar: string; flatcar: string; caboose: string };
export const PAL_NEW: TrainPalette = { key: "new", loco: "#1a1a1e", tender: "#1a1a1e", boxcar: "#8a6a44", flatcar: "#7a5a3c", caboose: "#a83226" };
export const PAL_OLD: TrainPalette = { key: "old", loco: "#5e2418", tender: "#5e2418", boxcar: "#6a5a44", flatcar: "#5a4a38", caboose: "#7a5a34" };
export type TrainSet = { loco: THREE.Group; tender: THREE.Group; cars: THREE.Group[]; wheels: { m: THREE.Mesh; r: number }[] };
export const trainGroups = (pal: TrainPalette): TrainSet => {
  const K = pal.key;
  const dark = lam("trDark" + K, () => ({ color: "#2a2a30" }));
  const locoM = lam("trLoco" + K, () => ({ color: pal.loco }));
  const brass = lam("trBrass" + K, () => ({ color: "#c9a24e" }));
  const red = lam("trRed" + K, () => ({ color: "#c83226" }));
  const glass = lam("trGlass" + K, () => ({ color: "#18242e" }));
  const lampM = new THREE.MeshBasicMaterial({ color: "#fff2c0" });
  const wheels: { m: THREE.Mesh; r: number }[] = [];
  const spin = (parent: THREE.Group, r: number, x: number, y: number, z: number) => {
    // a spinning wheel: tyre + spokes in a group; world.ts rotates group.rotation.z
    const grp = new THREE.Group();
    grp.position.set(x, y, z);
    const tyre = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.12, 20).rotateX(Math.PI / 2), dark);
    grp.add(tyre);
    const spokeMat = lam("trSpoke" + K, () => ({ color: "#c9c9d2" }));
    for (let k = 0; k < 4; k++) {
      const s = new THREE.Mesh(new THREE.BoxGeometry(r * 1.7, 0.09, 0.14), spokeMat);
      s.rotation.z = (k * Math.PI) / 4;
      grp.add(s);
    }
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.32, r * 0.32, 0.18, 10).rotateX(Math.PI / 2), spokeMat);
    grp.add(hub);
    parent.add(grp);
    wheels.push({ m: grp as unknown as THREE.Mesh, r });
  };
  // ---- loco (origin front-bottom-centre, +x forward, length ~6.2) ----
  const loco = new THREE.Group();
  {
    const b = new Batch();
    b.add(boxGeo(V(-6.2, 0.5, -0.95), V(0.2, 0.95, 0.95)), dark); // frame
    const boiler = new THREE.CylinderGeometry(0.85, 0.85, 4.4, 20).rotateZ(Math.PI / 2);
    b.add(boiler, locoM, new THREE.Matrix4().makeTranslation(-2.7, 1.75, 0));
    const smokebox = new THREE.CylinderGeometry(0.88, 0.88, 0.6, 20).rotateZ(Math.PI / 2);
    b.add(smokebox, dark, new THREE.Matrix4().makeTranslation(-0.6, 1.75, 0));
    b.add(new THREE.CylinderGeometry(0.2, 0.14, 0.7, 12), dark, new THREE.Matrix4().makeTranslation(-0.9, 2.95, 0)); // chimney pipe
    // diamond/balloon stack (referensi foto 4-4-0 1880, NPS): corong melebar ke atas,
    // siluet khas lokomotif 1880 — BUKAN cerobong lurus (perbaikan "Cari Referensi Dulu" 3 Des 2026)
    b.add(new THREE.CylinderGeometry(0.55, 0.16, 0.55, 12), dark, new THREE.Matrix4().makeTranslation(-0.9, 3.55, 0)); // flared funnel
    b.add(new THREE.CylinderGeometry(0.58, 0.58, 0.08, 12), dark, new THREE.Matrix4().makeTranslation(-0.9, 3.85, 0)); // funnel rim
    const dome = new THREE.SphereGeometry(0.45, 14, 10);
    b.add(dome, brass, new THREE.Matrix4().compose(V(-2.4, 2.62, 0), new THREE.Quaternion(), V(1, 0.8, 1)));
    const dome2 = new THREE.SphereGeometry(0.3, 12, 8);
    b.add(dome2, brass, new THREE.Matrix4().compose(V(-3.4, 2.55, 0), new THREE.Quaternion(), V(1, 0.8, 1)));
    // bell on the boiler between the domes (referensi 4-4-0: lonceng kuningan di atas boiler)
    const bell = new THREE.SphereGeometry(0.17, 12, 8);
    b.add(bell, brass, new THREE.Matrix4().compose(V(-1.55, 2.72, 0), new THREE.Quaternion(), V(1, 0.9, 1)));
    b.add(new THREE.CylinderGeometry(0.1, 0.2, 0.12, 10), brass, new THREE.Matrix4().makeTranslation(-1.55, 2.6, 0)); // bell skirt
    b.add(boxGeo(V(-6.2, 0.95, -1.15), V(-4.6, 3.5, 1.15)), locoM); // cab
    b.add(boxGeo(V(-6.4, 3.5, -1.3), V(-4.4, 3.65, 1.3)), dark); // cab roof
    b.add(boxGeo(V(-5.9, 2.4, -1.16), V(-5.0, 3.1, -1.12)), glass); // cab window L
    b.add(boxGeo(V(-5.9, 2.4, 1.12), V(-5.0, 3.1, 1.16)), glass); // cab window R
    b.add(boxGeo(V(-4.62, 2.4, -0.5), V(-4.58, 3.1, 0.5)), glass); // cab front window
    b.add(boxGeo(V(-6.2, 1.1, -1.16), V(-4.6, 1.25, -1.12)), red); // cab trim L
    b.add(boxGeo(V(-6.2, 1.1, 1.12), V(-4.6, 1.25, 1.16)), red); // cab trim R
    // cowcatcher: red wedge + slats (referensi foto: ~10 bilah kayu merah vertikal,
    // bentuk V terbuka; bilah 4 -> 7 agar terbaca seperti aslinya, bukan segitiga polos)
    b.add(boxGeo(V(0.1, 0.1, -0.9), V(0.95, 1.05, 0.9)), red, new THREE.Matrix4().makeRotationZ(-0.6).setPosition(0.45, 0.55, 0));
    for (let k = 0; k < 7; k++) {
      const z = -0.78 + k * 0.26;
      b.add(new THREE.BoxGeometry(0.08, 1.0, 0.1), red, new THREE.Matrix4().makeRotationZ(-0.6).setPosition(0.62, 0.55, z));
    }
    b.add(boxGeo(V(-0.15, 2.55, -0.14), V(0.1, 2.8, 0.14)), dark); // headlamp housing
    b.build(loco);
    const lamp = new THREE.Mesh(new THREE.CircleGeometry(0.11, 12), lampM);
    lamp.position.set(0.11, 2.68, 0); lamp.rotation.y = Math.PI / 2;
    loco.add(lamp);
    // wheels: 3 big drivers + front truck wheel, both sides
    for (const s of [-1, 1] as const) {
      for (const wx of [-1.8, -3.1, -4.4]) spin(loco, 0.72, wx, 0.72, s * 0.78);
      spin(loco, 0.42, -0.6, 0.42, s * 0.78);
      // connecting rod along the drivers
      const rod = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.09, 0.06), lam("trRod" + K, () => ({ color: "#8a8a96" })));
      rod.position.set(-3.1, 0.72, s * 0.86);
      loco.add(rod);
    }
  }
  // ---- tender (origin front-bottom-centre, length 5) ----
  const tender = new THREE.Group();
  {
    const b = new Batch();
    b.add(boxGeo(V(-5, 0.9, -1.05), V(0, 2.3, 1.05)), lam("trTender" + K, () => ({ color: pal.tender })));
    b.add(boxGeo(V(-5, 2.3, -1.05), V(0, 2.45, 1.05)), dark); // rim
    b.build(tender);
    const coalM = lam("trCoal" + K, () => ({ color: "#14141a" }));
    const coal = new THREE.Group();
    for (let i = 0; i < 9; i++) {
      const c = new THREE.Mesh(new THREE.SphereGeometry(0.22 + (i % 3) * 0.06, 8, 6), coalM);
      c.position.set(-0.6 - (i % 3) * 1.4, 2.5, -0.5 + Math.floor(i / 3) * 0.5);
      coal.add(c);
    }
    tender.add(coal);
    for (const s of [-1, 1] as const) {
      spin(tender, 0.45, -0.8, 0.45, s * 0.78);
      spin(tender, 0.45, -4.2, 0.45, s * 0.78);
    }
  }
  // ---- boxcar (wood planks, sliding door, roof) ----
  const boxcar = new THREE.Group();
  {
    const b = new Batch();
    const woodM = lam("trBoxWoodM" + K, () => ({ color: pal.boxcar }));
    b.add(boxGeo(V(-6.5, 0.9, -1.2), V(0, 3.1, 1.2)), woodM);
    b.add(boxGeo(V(-6.6, 3.1, -1.3), V(0.1, 3.28, 1.3)), dark); // roof
    b.add(boxGeo(V(-3.8, 1.1, 1.21), V(-2.2, 2.9, 1.26)), lam("trBoxDoor" + K, () => ({ color: "#5a4632" }))); // sliding door
    b.add(boxGeo(V(-3.8, 1.1, -1.26), V(-2.2, 2.9, -1.21)), lam("trBoxDoor2" + K, () => ({ color: "#5a4632" })));
    b.build(boxcar);
    for (const s of [-1, 1] as const) {
      spin(boxcar, 0.45, -0.9, 0.45, s * 0.78);
      spin(boxcar, 0.45, -5.6, 0.45, s * 0.78);
    }
  }
  // ---- flatcar (deck + crates + barrel) ----
  const flatcar = new THREE.Group();
  {
    const b = new Batch();
    b.add(boxGeo(V(-6.5, 0.8, -1.25), V(0, 1.05, 1.25)), lam("trFlat" + K, () => ({ color: pal.flatcar })));
    b.add(boxGeo(V(-2.1, 1.05, -0.6), V(-0.9, 2.25, 0.6)), lam("trCrateA" + K, () => ({ color: "#a8824e" })));
    b.add(boxGeo(V(-3.9, 1.05, -0.55), V(-2.9, 2.05, 0.55)), lam("trCrateB" + K, () => ({ color: "#8a6a3e" })));
    b.add(boxGeo(V(-5.3, 1.05, -0.5), V(-4.5, 1.85, 0.5)), lam("trCrateC" + K, () => ({ color: "#b08a5a" })));
    b.add(new THREE.CylinderGeometry(0.35, 0.35, 0.9, 12), lam("trBarrel" + K, () => ({ color: "#6a4a2e" })), new THREE.Matrix4().makeTranslation(-6.0, 1.5, 0.5));
    b.build(flatcar);
    for (const s of [-1, 1] as const) {
      spin(flatcar, 0.45, -0.9, 0.45, s * 0.78);
      spin(flatcar, 0.45, -5.6, 0.45, s * 0.78);
    }
  }
  // ---- caboose (red, cupola, windows) ----
  const caboose = new THREE.Group();
  {
    const b = new Batch();
    b.add(boxGeo(V(-6, 0.9, -1.15), V(0, 2.9, 1.15)), lam("trCaboose" + K, () => ({ color: pal.caboose })));
    b.add(boxGeo(V(-3.5, 2.9, -0.6), V(-2.5, 3.6, 0.6)), lam("trCupola" + K, () => ({ color: pal.caboose })));
    b.add(boxGeo(V(-6.1, 2.9, -1.25), V(0.1, 3.05, 1.25)), dark); // roof
    b.add(boxGeo(V(-3.4, 3.0, -0.61), V(-2.6, 3.5, -0.57)), glass);
    b.add(boxGeo(V(-3.4, 3.0, 0.57), V(-2.6, 3.5, 0.61)), glass);
    b.add(boxGeo(V(-5.5, 1.5, -1.16), V(-4.7, 2.2, -1.12)), glass);
    b.add(boxGeo(V(-5.5, 1.5, 1.12), V(-4.7, 2.2, 1.16)), glass);
    b.build(caboose);
    for (const s of [-1, 1] as const) {
      spin(caboose, 0.45, -0.9, 0.45, s * 0.78);
      spin(caboose, 0.45, -5.1, 0.45, s * 0.78);
    }
  }
  return { loco, tender, cars: [boxcar, flatcar, caboose], wheels };
}

/** the gold coin (test gap) — flat cylinder, edge-on readable */
export const coinGroup = (): THREE.Group => {
  const g = new THREE.Group();
  const gold = lam("coinGold", () => ({ color: "#e8c33a" }));
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.015, 20), gold);
  g.add(m);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.008, 6, 20).rotateX(Math.PI / 2), lam("coinRim", () => ({ color: "#b89a2a" })));
  g.add(rim);
  return g;
};

/** the newspaper, readable headline — held up by a worker in S3c */
export const newspaperGroup = (): THREE.Group => {
  const g = new THREE.Group();
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 1.28),
    lam("newsPaper", () => ({ map: newsTex(), side: THREE.DoubleSide })));
  g.add(m);
  return g;
};

/** build the whole static railroad world. Returns the per-frame animated pieces:
 *  the bridge rail Strands (rebuilt every frame from buckleZ), the coin, the
 *  newspaper, the diagram rail + arrows (S5 cutaway). */
export const buildRail = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []): {
  bridgeNew: Strand[]; coin: THREE.Group; newspaper: THREE.Group;
  diagramRail: THREE.Mesh; diagramArrows: THREE.Group[];
} => {
  const b = new Batch(), r = rng(11);
  sight = rays;
  void kit;
  const sand = lam("rkSand", () => ({ map: sandTex() }));
  const sandDark = lam("rkSandDark", () => ({ color: "#c08a52" }));
  const strata = lam("rkStrata", () => ({ map: strataTex("rkStrata") }));
  const strataB = lam("rkStrataB", () => ({ map: strataTex("rkStrataB") }));
  const ballastM = lam("rkBallast", () => ({ map: ballastTex() }));
  const woodM = lam("rkWood", () => ({ color: "#8a6a44" }));
  const woodDark = lam("rkWoodDark", () => ({ color: "#6a4a30" }));
  const steelM = lam("rkSteel", () => ({ map: steelTex() }));
  const trussM = lam("rkTruss", () => ({ color: "#3a3230" }));
  const rivetM = lam("rkRivet", () => ({ color: "#241f1e" }));

  // ---- desert ground (west + east of the canyon; the canyon is a real gap) ----
  b.add(boxGeo(V(-140, -0.5, -90), V(CANYON_WEST, 0, 90), 12), sand);
  b.add(boxGeo(V(CANYON_EAST, -0.5, -90), V(140, 0, 90), 12), sand);
  // ---- canyon floor (y -22) + dry riverbed strip ----
  b.add(boxGeo(V(CANYON_WEST, -22.5, -90), V(CANYON_EAST, CANYON_FLOOR, 90), 8), sandDark);
  b.add(boxGeo(V(CANYON_WEST + 6, CANYON_FLOOR, -90), V(CANYON_EAST - 6, CANYON_FLOOR + 0.08, 90), 8), lam("rkRiverbed", () => ({ color: "#e8d5a8" })));
  // ---- canyon walls: STRATA, vertical faces + 3D ledges jutting out ----
  b.add(boxGeo(V(CANYON_WEST - 1.2, CANYON_FLOOR, -90), V(CANYON_WEST, 0.5, 90), 24), strata);
  b.add(boxGeo(V(CANYON_EAST, CANYON_FLOOR, -90), V(CANYON_EAST + 1.2, 0.5, 90), 24), strataB);
  for (let i = 0; i < 6; i++) { // ledges on both walls (real 3D relief, not a flat texture)
    const y = -19 + i * 3.4, d = 0.8 + (i % 3) * 0.5, z0 = -80 + i * 11, z1 = z0 + 26;
    b.add(boxGeo(V(CANYON_WEST - d, y, z0), V(CANYON_WEST, y + 0.7, z1)), i % 2 ? strataB : strata);
    b.add(boxGeo(V(CANYON_EAST, y, -z1), V(CANYON_EAST + d, y + 0.7, -z0)), i % 2 ? strata : strataB);
  }
  // boulders at the canyon base
  const boulderM = lam("rkBoulder", () => ({ color: "#9a6a44" }));
  for (let i = 0; i < 14; i++) {
    const x = CANYON_WEST + 3 + r() * (CANYON_EAST - CANYON_WEST - 6), z = -80 + r() * 160, s = 0.8 + r() * 1.6;
    const g = new THREE.SphereGeometry(1, 10, 8);
    b.add(g, boulderM, new THREE.Matrix4().compose(V(x, CANYON_FLOOR + s * 0.3, z), new THREE.Quaternion(), V(s, s * 0.7, s)));
  }

  // ---- bridge: deck + steel truss with X-bracing + rivets ----
  b.add(boxGeo(V(BRIDGE_X0, -0.3, -2.2), V(BRIDGE_X1, 0.12, 9.2), 4), woodDark); // deck
  for (const z of [-2.2, 9.2] as const) {
    // top + bottom chords
    b.add(boxGeo(V(BRIDGE_X0, 5.6, z - 0.15), V(BRIDGE_X1, 6.0, z + 0.15)), trussM);
    b.add(boxGeo(V(BRIDGE_X0, -0.3, z - 0.15), V(BRIDGE_X1, 0.1, z + 0.15)), trussM);
    // verticals + X diagonals every 4 m
    for (let x = BRIDGE_X0; x <= BRIDGE_X1; x += 4) {
      b.add(boxGeo(V(x - 0.15, 0.1, z - 0.15), V(x + 0.15, 5.6, z + 0.15)), trussM);
      if (x + 4 <= BRIDGE_X1) {
        const diag = (x0: number, y0: number, x1: number, y1: number) => {
          const len = Math.hypot(x1 - x0, y1 - y0), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
          const m = new THREE.Matrix4().makeRotationZ(Math.atan2(y1 - y0, x1 - x0)).setPosition(cx, cy, z);
          b.add(new THREE.BoxGeometry(len, 0.18, 0.12), trussM, m);
        };
        diag(x, 0.1, x + 4, 5.6); diag(x, 5.6, x + 4, 0.1); // X-brace
      }
      // rivets at each joint
      for (const y of [0.1, 5.6]) {
        const rv = new THREE.SphereGeometry(0.09, 6, 5);
        b.add(rv, rivetM, new THREE.Matrix4().makeTranslation(x, y, z + (z < 0 ? -0.18 : 0.18)));
      }
    }
    // truss legs below the deck, down to y=-8
    for (let x = BRIDGE_X0 + 4; x < BRIDGE_X1; x += 8) {
      b.add(boxGeo(V(x - 0.2, -8, z - 0.2), V(x + 0.2, -0.3, z + 0.2)), trussM);
    }
  }

  // ---- tracks: ballast beds + sleepers + rails ----
  const railY0 = 0.22, railY1 = RAIL_TOP; // rails y 0.22..0.35
  for (const zc of [NEW_Z, OLD_Z] as const) {
    // ballast beds (ground sections only; the bridge deck carries the track)
    b.add(boxGeo(V(-90, 0, zc - 1.7), V(CANYON_WEST, 0.12, zc + 1.7), 10), ballastM);
    b.add(boxGeo(V(CANYON_EAST, 0, zc - 1.7), V(90, 0.12, zc + 1.7), 10), ballastM);
    b.add(boxGeo(V(BRIDGE_X0, 0.12, zc - 1.7), V(BRIDGE_X1, 0.2, zc + 1.7)), ballastM); // ballast on the deck
    // sleepers every 0.65 m (wood grain), on the beds and the deck
    for (let x = -89.5; x < 90; x += 0.65) {
      b.add(boxGeo(V(x - 0.11, 0.12, zc - 1.15), V(x + 0.11, 0.22, zc + 1.15)), woodM);
    }
  }
  // new line: continuous rails (NO gaps) except the bridge span (Strands, rebuilt per frame)
  for (const s of [-0.72, 0.72] as const) {
    b.add(boxGeo(V(-90, railY0, NEW_Z + s - 0.035), V(4, railY1, NEW_Z + s + 0.035)), steelM);
    b.add(boxGeo(V(26, railY0, NEW_Z + s - 0.035), V(90, railY1, NEW_Z + s + 0.035)), steelM);
  }
  // old line: 39-ft segments (11.9 m) with VISIBLE gaps + fishplates + bolts
  const SEG = 11.9, GAPW = 0.025;
  for (const s of [-0.72, 0.72] as const) {
    for (let x = -90; x < 90; x += SEG + GAPW) {
      const x1 = Math.min(x + SEG, 90);
      b.add(boxGeo(V(x, railY0, OLD_Z + s - 0.035), V(x1, railY1, OLD_Z + s + 0.035)), steelM);
      if (x1 < 89) { // fishplate + bolts at each joint
        b.add(boxGeo(V(x1 - 0.3, railY0 + 0.02, OLD_Z + s - 0.06), V(x1 + 0.3, railY1 - 0.02, OLD_Z + s - 0.04)), rivetM);
        b.add(boxGeo(V(x1 - 0.3, railY0 + 0.02, OLD_Z + s + 0.04), V(x1 + 0.3, railY1 - 0.02, OLD_Z + s + 0.06)), rivetM);
      }
    }
  }
  // ---- ballast stones, one by one, colours varied (merged per colour) ----
  for (let c = 0; c < STONE_COLS.length; c++) {
    const bb = new Batch();
    const cm = lam("rkStone" + c, () => ({ color: STONE_COLS[c] }));
    for (let i = 0; i < 260; i++) {
      const zc = r() < 0.5 ? NEW_Z : OLD_Z;
      let x = -90 + r() * 180;
      if (x > CANYON_WEST - 2 && x < CANYON_EAST + 2) x = x < 10 ? CANYON_WEST - 2 - r() * 4 : CANYON_EAST + 2 + r() * 4;
      const z = zc + (r() - 0.5) * 3.2, s = 0.05 + r() * 0.09;
      const g = new THREE.SphereGeometry(1, 7, 5);
      bb.add(g, cm, new THREE.Matrix4().compose(V(x, 0.1 + s * 0.4, z),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(r() * 3, r() * 3, 0)), V(s, s * 0.55, s)));
    }
    bb.build(root);
  }
  // desert scatter: rocks, bushes, cacti (kept clear of the tracks + cameras)
  const rockM = lam("rkRock", () => ({ color: "#a8764e" }));
  const bushM = lam("rkBush", () => ({ color: "#5a7a3a" }));
  const cactusM = lam("rkCactus", () => ({ color: "#4a7a44" }));
  for (let i = 0; i < 22; i++) {
    const x = -120 + r() * 240, z = (r() < 0.5 ? -1 : 1) * (14 + r() * 50);
    if (x > CANYON_WEST - 4 && x < CANYON_EAST + 4) continue;
    const s = 0.5 + r() * 1.4;
    const g = new THREE.SphereGeometry(1, 9, 7);
    b.add(g, rockM, new THREE.Matrix4().compose(V(x, s * 0.25, z), new THREE.Quaternion(), V(s, s * 0.6, s)));
  }
  for (let i = 0; i < 16; i++) {
    const x = -110 + r() * 220, z = (r() < 0.5 ? -1 : 1) * (12 + r() * 45);
    if (x > CANYON_WEST - 4 && x < CANYON_EAST + 4) continue;
    const s = 0.5 + r() * 0.8;
    const g = new THREE.SphereGeometry(1, 8, 6);
    b.add(g, bushM, new THREE.Matrix4().compose(V(x, s * 0.4, z), new THREE.Quaternion(), V(s, s * 0.5, s)));
  }
  for (let i = 0; i < 7; i++) { // saguaro cacti: trunk + arms
    const x = -100 + r() * 200, z = (r() < 0.5 ? -1 : 1) * (16 + r() * 40);
    if (x > CANYON_WEST - 4 && x < CANYON_EAST + 4) continue;
    const h = 2.2 + r() * 1.6;
    b.add(new THREE.CylinderGeometry(0.22, 0.28, h, 8), cactusM, new THREE.Matrix4().makeTranslation(x, h / 2, z));
    for (const s of [-1, 1] as const) {
      b.add(new THREE.CylinderGeometry(0.13, 0.13, 0.9, 6), cactusM,
        new THREE.Matrix4().compose(V(x + s * 0.45, h * 0.55, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, s * 0.5)), V(1, 1, 1)));
    }
  }
  // ---- S2a foreground band (Video 59 FIX, 4 Des 2026): at t≈10 dtk (f~300) the
  //  bottom half of the S2a wide was bare sand — one rock in ~55% of the frame.
  //  Root cause: the S2a lens sits at (-72, 8..11, 32) looking NE, so its lower
  //  half is the desert strip x -67..-45, z 8..28 — and the random scatter
  //  (22 rocks + 16 bushes + 7 cacti over the whole 240 m map) leaves that
  //  wedge nearly empty; the two tents sit at the frame's right edge. Fix:
  //  hand-place a dense-but-neat foreground IN the wedge — dry grass tufts,
  //  varied rocks, sage bushes, one saguaro, a wagon track with wheel ruts,
  //  spilled ballast stones, a camp prop cluster by the tents. All LOW (tops
  //  ≤1.2 m; the cactus is 3 m at the left frame edge, ≥5 m off every sight
  //  line and ≥6 m from every static camera; the S2a->S2b glide passes ≥5 m
  //  above the tallest piece) so nothing blocks a lens or a subject. Uses its
  //  own rng(59) — the main rng(11) stream (scatter, ballast, boulders) is untouched.
  {
    const r59 = rng(59);
    const fgRockM = ["#9a9a94", "#7a6a58", "#a8764e", "#c9bda6"].map((c, i) => lam("rkFgRock" + i, () => ({ color: c })));
    const fgBushM = [lam("rkFgBush", () => ({ color: "#5a7a3a" })), lam("rkFgSage", () => ({ color: "#6a7a4a" }))];
    const fgGrassM = [lam("rkFgGrass", () => ({ color: "#c8a85a" })), lam("rkFgGrassB", () => ({ color: "#b89a4e" }))];
    const rockGeo = new THREE.SphereGeometry(1, 9, 7);
    const bushGeo = new THREE.SphereGeometry(1, 8, 6);
    const tuft = (x: number, z: number, s: number) => { // dry grass tuft: 5 leaning blades
      for (let k = 0; k < 5; k++) {
        const a = r59() * Math.PI * 2, rr = r59() * 0.22, h = (0.35 + r59() * 0.35) * s;
        const g = new THREE.ConeGeometry(0.06 * s, h, 5).translate(0, h / 2, 0);
        b.add(g, fgGrassM[k % 2], new THREE.Matrix4().compose(
          V(x + Math.cos(a) * rr, 0, z + Math.sin(a) * rr),
          new THREE.Quaternion().setFromEuler(new THREE.Euler((r59() - 0.5) * 0.5, r59() * 3, (r59() - 0.5) * 0.5)),
          V(1, 1, 1)));
      }
    };
    // dry grass tufts across the wedge (bottom half of the S2a frame)
    for (const [gx, gz, gs] of [[-65, 26, 1], [-63, 24, 1.1], [-61, 25, 0.9], [-64, 22, 1], [-60, 22, 1.2], [-58, 24, 0.9], [-62, 19, 1.1], [-59, 20, 1], [-56, 22, 0.9], [-61, 16, 1.2], [-57, 18, 1], [-53, 20, 0.9], [-65, 19, 1], [-55, 26, 1]] as const) tuft(gx, gz, gs);
    // rocks, varied size + colour (not one flat tint)
    for (const [rx, rz, rs] of [[-63, 23, 0.9], [-59, 26, 1.2], [-66, 21, 0.7], [-57, 19, 1], [-61, 27, 0.6], [-54, 24, 0.8], [-65, 17, 1.3], [-58, 14, 1.1]] as const) {
      b.add(rockGeo, fgRockM[Math.floor(r59() * 4)], new THREE.Matrix4().compose(V(rx, rs * 0.25, rz),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(r59() * 3, r59() * 3, 0)), V(rs, rs * 0.6, rs)));
    }
    // sage bushes (squashed spheres, two grey-greens)
    for (const [bx, bz, bs] of [[-66, 24, 1], [-60, 27, 1.2], [-56, 16, 1.1], [-62, 18, 0.9], [-54, 23, 1], [-64, 24, 1]] as const) {
      b.add(bushGeo, fgBushM[Math.floor(r59() * 2)], new THREE.Matrix4().compose(V(bx, bs * 0.4, bz),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(0, r59() * 3, 0)), V(bs, bs * 0.5, bs)));
    }
    // one saguaro at the left frame edge (bottom of S2a), clear of the glide path + sight line
    {
      const cx = -64, cz = 19, ch = 3.0;
      b.add(new THREE.CylinderGeometry(0.22, 0.28, ch, 8), cactusM, new THREE.Matrix4().makeTranslation(cx, ch / 2, cz));
      for (const s of [-1, 1] as const) {
        b.add(new THREE.CylinderGeometry(0.13, 0.13, 0.9, 6), cactusM,
          new THREE.Matrix4().compose(V(cx + s * 0.45, ch * 0.55, cz), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, s * 0.5)), V(1, 1, 1)));
      }
    }
    // wagon track: two gravel ruts from the camp westward out of frame (leading line through the foreground)
    {
      const rutM = lam("rkRut", () => ({ map: sandTex(), color: "#b98d54" }));
      const yaw = 0.307; // road runs (-68,28.5) -> (-50,22.8)
      for (const [sx, sz] of [[-68, 28.5], [-62, 26.8], [-56, 24.8], [-50, 22.8]] as const) {
        for (const off of [-0.7, 0.7] as const) {
          const g = boxGeo(V(-3.6, 0.05, -0.22), V(3.6, 0.09, 0.22));
          b.add(g, rutM, new THREE.Matrix4().makeRotationY(yaw).setPosition(sx + Math.sin(yaw) * off, 0, sz + Math.cos(yaw) * off));
        }
      }
    }
    // spilled ballast stones along the wagon track + between the two lines (reuse the 5 stone colours)
    for (let i = 0; i < 20; i++) {
      const onTrack = i < 12;
      const sx = onTrack ? -68 + r59() * 20 : -66 + r59() * 18;
      const sz = onTrack ? 28.5 - (sx + 68) * 0.32 + (r59() - 0.5) * 2.2 : 2 + r59() * 3;
      const ss = 0.05 + r59() * 0.07, sc = Math.floor(r59() * 5);
      b.add(new THREE.SphereGeometry(1, 7, 5), lam("rkStone" + sc, () => ({ color: STONE_COLS[sc] })),
        new THREE.Matrix4().compose(V(sx, 0.1 + ss * 0.4, sz),
          new THREE.Quaternion().setFromEuler(new THREE.Euler(r59() * 3, r59() * 3, 0)), V(ss, ss * 0.55, ss)));
    }
    // camp prop cluster by the tents (right edge of S2a): crates + barrel + firewood
    b.add(boxGeo(V(-53.9, 0, 20.3), V(-53.1, 0.8, 21.1)), lam("rkCrate", () => ({ color: "#a8824e" })));
    b.add(boxGeo(V(-52.7, 0, 20.6), V(-52.1, 0.65, 21.2)), lam("rkCrate", () => ({ color: "#a8824e" })));
    b.add(new THREE.CylinderGeometry(0.35, 0.35, 0.9, 10), lam("rkBarrel", () => ({ color: "#6a4a2e" })), new THREE.Matrix4().makeTranslation(-52.6, 0.45, 21.9));
    for (let i = 0; i < 5; i++) { // firewood: 3 logs + 2 on top
      const row = i < 3 ? 0 : 1, k = i < 3 ? i : i - 3;
      b.add(new THREE.CylinderGeometry(0.09, 0.09, 0.8, 6).rotateZ(Math.PI / 2), woodM,
        new THREE.Matrix4().makeTranslation(-54.1 + k * 0.22, 0.09 + row * 0.17, 21.8 + (row ? 0.11 : 0)));
    }
  }
  // ---- telegraph poles along the line (z=-6), skipping the bridge span ----
  for (let x = -88; x <= 88; x += 18) {
    if (x > BRIDGE_X0 - 4 && x < BRIDGE_X1 + 4) continue;
    b.add(new THREE.CylinderGeometry(0.09, 0.12, 6, 8), woodDark, new THREE.Matrix4().makeTranslation(x, 3, -6));
    b.add(boxGeo(V(x - 1.1, 5.6, -6.08), V(x + 1.1, 5.75, -5.92)), woodDark);
    for (const s of [-1, 1] as const) {
      const ins = new THREE.SphereGeometry(0.09, 6, 5);
      b.add(ins, lam("rkGlassIns", () => ({ color: "#cfe4ee" })), new THREE.Matrix4().makeTranslation(x + s * 0.95, 5.85, -6)); // glassMat() never existed (draft bug, fixed 3 Des 2026) — pale glass insulator via lam()
    }
  }
  // ---- station: platform (planks) + house + glass-roof canopy + water tower + tents + cart ----
  b.add(boxGeo(V(-62, 0, -16), V(-42, 0.9, -6), 6), lam("rkPlatform", () => ({ color: "#a8825e" })));
  house(b, -56, -11, 0, 7, 6, 7, 1, 0.9); // station house on the platform
  // glass roof canopy over the platform: steel posts + transparent panels
  for (const [px, pz] of [[-61, -7], [-61, -15], [-43, -7], [-43, -15]] as const) {
    b.add(new THREE.CylinderGeometry(0.09, 0.09, 4.2, 8), trussM, new THREE.Matrix4().makeTranslation(px, 0.9 + 2.1, pz));
  }
  const roofPane = new THREE.Mesh(new THREE.BoxGeometry(20, 0.08, 10),
    new THREE.MeshLambertMaterial({ color: "#bcd8e8", transparent: true, opacity: 0.35 }));
  roofPane.position.set(-52, 5.2, -11); roofPane.rotation.z = 0.06;
  root.add(roofPane);
  // water tower: 4 legs + tank + cone roof
  for (const [lx, lz] of [[-69, 4], [-65, 4], [-69, 8], [-65, 8]] as const) {
    b.add(new THREE.CylinderGeometry(0.12, 0.14, 5, 8), woodDark, new THREE.Matrix4().makeTranslation(lx, 2.5, lz));
  }
  b.add(new THREE.CylinderGeometry(1.6, 1.6, 2.4, 14), lam("rkTank", () => ({ color: "#7a5a3c" })), new THREE.Matrix4().makeTranslation(-67, 6.2, 6));
  b.add(new THREE.ConeGeometry(1.8, 1.0, 14), lam("rkTankRoof", () => ({ color: "#5a4632" })), new THREE.Matrix4().makeTranslation(-67, 7.9, 6));
  // spout (referensi foto menara air 1880: pipa hitam panjang menjulur ke atas rel,
  // ujungnya turun vertikal — detail khas menara air kereta uap)
  b.add(new THREE.CylinderGeometry(0.09, 0.09, 3.6, 8).rotateX(Math.PI / 2), trussM, new THREE.Matrix4().makeTranslation(-67, 5.0, 2.6)); // horizontal arm, tank -> track
  b.add(new THREE.CylinderGeometry(0.09, 0.11, 1.1, 8), trussM, new THREE.Matrix4().makeTranslation(-67, 4.4, 0.9)); // vertical drop over the new line
  // tents + cart + crates at the camp
  for (const [tx, tz] of [[-48, 20], [-40, 16]] as const) { // (-48,20): was (-48,14) — the S2a->S2b camera glide swept 1.2 m past that tent (clearance QA 3 Des 2026); moved 6 m south into open desert
    b.add(new THREE.ConeGeometry(2.2, 2.4, 8), lam("rkTent", () => ({ color: "#d8c9a0" })), new THREE.Matrix4().makeTranslation(tx, 1.2, tz));
    b.add(boxGeo(V(tx - 2.2, 0, tz - 2.2), V(tx + 2.2, 0.5, tz + 2.2)), lam("rkTentBase", () => ({ color: "#b09a72" })));
  }
  b.add(boxGeo(V(-46, 0.5, -15), V(-42, 1.1, -13)), woodM); // cart bed
  for (const s of [-1, 1] as const) {
    const w = new THREE.CylinderGeometry(0.55, 0.55, 0.1, 12).rotateX(Math.PI / 2);
    b.add(w, woodDark, new THREE.Matrix4().makeTranslation(-44, 0.55, -15 + s * 1.1));
  }
  b.add(boxGeo(V(-50, 0.9, -14.5), V(-49, 1.9, -13.5)), lam("rkCrate", () => ({ color: "#a8824e" })));
  b.add(new THREE.CylinderGeometry(0.35, 0.35, 0.9, 10), lam("rkBarrel", () => ({ color: "#6a4a2e" })), new THREE.Matrix4().makeTranslation(-47, 1.35, -13));
  // ---- diagram yard (S5 cutaway): one 39-ft rail on trestles + red arrows ----
  const trestleM = woodDark;
  for (const tx of [-52, -42] as const) {
    b.add(boxGeo(V(tx - 0.15, 0, -25.4), V(tx + 0.15, 1.0, -24.6)), trestleM);
    b.add(boxGeo(V(tx - 0.5, 0.9, -25.4), V(tx + 0.5, 1.0, -24.6)), trestleM);
  }
  const diagramRail = new THREE.Mesh(new THREE.BoxGeometry(11.9, 0.18, 0.07), steelM.clone());
  diagramRail.position.set(-47, 1.1, -25);
  diagramRail.castShadow = true; diagramRail.receiveShadow = true;
  root.add(diagramRail);
  const diagramArrows: THREE.Group[] = [];
  const arrowM = new THREE.MeshLambertMaterial({ color: "#d83226" });
  for (const s of [-1, 1] as const) {
    const g = new THREE.Group();
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.6, 8).rotateZ(Math.PI / 2), arrowM);
    shaft.position.set(s * 0.8, 0, 0);
    const head = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.6, 10).rotateZ(s > 0 ? -Math.PI / 2 : Math.PI / 2), arrowM);
    head.position.set(s * 1.9, 0, 0);
    g.add(shaft, head);
    g.position.set(-47 + s * 6.8, 1.1, -25);
    root.add(g);
    diagramArrows.push(g);
  }
  // ---- distant mesas (layered, hazy) ringing the horizon ----
  const mesaCols = ["#b0704e", "#96604a", "#c08056", "#8a5a44"];
  ([[-320, -260, 150, 42, 90], [260, -300, 180, 55, 110], [420, 180, 150, 38, 90], [-380, 220, 170, 48, 100],
    [80, 380, 200, 60, 120], [-120, -380, 190, 50, 110], [520, -80, 140, 36, 80], [-520, -60, 160, 44, 95]] as const).forEach(([x, z, sx, sy, sz], i) => {
    const m = lam("rkMesa" + (i % 4), () => ({ color: mesaCols[i % 4] }));
    b.add(boxGeo(V(x - sx / 2, 0, z - sz / 2), V(x + sx / 2, sy, z + sz / 2)), m);
    b.add(boxGeo(V(x - sx / 2 + 8, sy, z - sz / 2 + 8), V(x + sx / 2 - 8, sy + sy * 0.35, z + sz / 2 - 8)), m);
  });
  b.build(root);
  // ---- the bridge rails (Strands, rebuilt every frame from buckleZ) ----
  const bridgeNew: Strand[] = [];
  for (const s of [-0.72, 0.72] as const) {
    const st = new Strand(40, 0.07, 0.13, steelM, 24, false); // tile 24: the span is ~22 m, so v = len/24 spans the heat gradient ONCE along the rail (tile 1 repeated it every metre = candy stripes, QA 3 Des 2026)
    st.mesh.position.set(0, 0, 0);
    (st.mesh as THREE.Mesh & { userData: Record<string, unknown> }).userData.railZ = NEW_Z + s;
    root.add(st.mesh);
    bridgeNew.push(st);
  }
  // ---- the coin + the newspaper (positioned per frame in world.ts) ----
  const coin = coinGroup();
  coin.visible = false;
  root.add(coin);
  const newspaper = newspaperGroup();
  newspaper.visible = false;
  root.add(newspaper);
  sight = [];
  return { bridgeNew, coin, newspaper, diagramRail, diagramArrows };
};
