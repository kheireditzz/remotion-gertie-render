// Static scenery for Desmond Doss / Hacksaw Ridge: the limestone cliff wall with
// painted texture + real 3D relief (ledges, rock outcrops), the grassy top
// plateau, the dirt base with the medic tent + stretcher rows, the stone well,
// the dirt gully ramp, sandbags, ruined bare trees, Okinawa village huts,
// distant hills, merged batches (one mesh per material). Reuses the template's
// Batch / house / prop / addVeg / paint helpers.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { brick, rng, ctex, rep, facadeHD, roofHD, stoneHD, grassHD, pockHD, roughStoneHD, dirtHD, woodHD, burlapHD, ropeHD, canvasHD } from "./paint";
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

/** gabled house: front facade (local +z) at width w, depth d, wall height h, ridge along local x (left out if it blocks a shot).
 *  REFERENSI — rumah Okinawa (3 Des 2026): atap genteng merah melengkung, dinding batu rendah, TANPA cerobong (minka Okinawa tidak
 *  pakai cerobong). okinawa=true: cerobong dimatikan + atap dipaksa genteng merah. */
export const house = (b: Batch, x: number, z: number, yaw: number, w: number, d: number, h: number, si: number, y = 0, okinawa = false) => {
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
  const ru = (w + 2 * o) / 4, rv = Math.hypot(hd + o, rh) / 4, rm = roofMat(okinawa ? "#b8644f" : st.roof);
  b.add(quad(V(-hw - o, h - 0.25, hd + o), V(hw + o, h - 0.25, hd + o), V(hw + o, h + rh, 0), V(-hw - o, h + rh, 0), ru, rv), rm, m);
  b.add(quad(V(hw + o, h - 0.25, -hd - o), V(-hw - o, h - 0.25, -hd - o), V(-hw - o, h + rh, 0), V(hw + o, h + rh, 0), ru, rv), rm, m);
  const cx = hw * 0.45 * (si % 2 ? 1 : -1);
  if (!okinawa) b.add(boxGeo(V(cx - 0.4, h + rh * 0.3, -hd * 0.35 - 0.4), V(cx + 0.4, h + rh + 1.1, -hd * 0.35 + 0.4), 2), lam("chim", () => ({ map: rep(brick(), 1, 1) })), m);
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
// ---------------- the ridge: Maeda Escarpment ("Hacksaw Ridge"), Okinawa ----------------
// Everything must read as the real thing in 1 second: the tall limestone cliff
// wall, the grassy top plateau, the dirt base with the medic tent + stretcher
// rows, the stone well with its bucket, the dirt gully ramp, sandbags, ruined
// bare trees, Okinawa village huts, distant hills. No flat grey planes, no
// faceted toys. Cliff top y=10, base y=0, face at x=0.

/** a stretcher: canvas bed + two wooden poles, lying flat (built as its own
 *  group so world.ts can move the dragged one every frame). */
export const stretcherGroup = (): THREE.Group => {
  const g = new THREE.Group();
  const canvas = lam("ddStretcherCanvas", () => ({ color: "#b3a284" }));  // REFERENSI: the real litter's canvas bed is LIGHT khaki, not olive (ww2online.org, 3 Des 2026)
  const wood = lam("ddStretcherWood", () => ({ map: woodHD() }));  // SUN KINK: wood grain, not flat colour
  const b = new Batch();
  b.add(boxGeo(V(-1.0, 0.12, -0.35), V(1.0, 0.2, 0.35)), canvas);
  for (const s of [-1, 1] as const) b.add(boxGeo(V(-1.25, 0.1, s * 0.42 - 0.04), V(1.25, 0.18, s * 0.42 + 0.04)), wood);
  // REFERENSI: the real litter's folding X-braces under the bed
  const braceM = (ang: number) => new THREE.Matrix4().compose(V(0, 0.06, 0),
    new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), ang), V(1, 1, 1));
  b.add(new THREE.BoxGeometry(0.6, 0.05, 0.06), wood, braceM(Math.PI / 4));
  b.add(new THREE.BoxGeometry(0.6, 0.05, 0.06), wood, braceM(-Math.PI / 4));
  b.build(g);
  return g;
};

/** the stone well (bucket analogy cutaway): round stone wall, wooden roof on
 *  two posts, a rope over the crossbar. The bucket itself is a separate mesh
 *  in world.ts (it descends). */
export const wellGroup = (): THREE.Group => {
  const g = new THREE.Group();
  const stone = lam("ddWellStone", () => ({ map: roughStoneHD() }));  // REFERENSI: rough Okinawa limestone + moss, not neat courses
  const wood = lam("ddWellWood", () => ({ map: woodHD() }));  // SUN KINK: wood grain, not flat colour
  const roof = lam("ddWellRoof", () => ({ color: "#8f5a3c" }));
  const b = new Batch();
  // round stone wall: 12-sided cylinder, open top
  const wall = new THREE.CylinderGeometry(0.85, 0.9, 1.0, 12, 1, true);
  wall.applyMatrix4(new THREE.Matrix4().makeTranslation(0, 0.5, 0));
  b.add(wall, stone);
  const rim = new THREE.TorusGeometry(0.85, 0.09, 8, 16);
  rim.applyMatrix4(new THREE.Matrix4().compose(V(0, 1.0, 0), new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0)), V(1, 1, 1)));
  b.add(rim, stone);
  // two posts + crossbar + little pitched roof
  for (const s of [-1, 1] as const) b.add(boxGeo(V(s * 0.8 - 0.07, 1.0, -0.07), V(s * 0.8 + 0.07, 2.3, 0.07)), wood);
  b.add(boxGeo(V(-0.95, 2.2, -0.07), V(0.95, 2.34, 0.07)), wood);
  b.add(quad(V(-1.2, 2.35, -0.7), V(-1.2, 2.95, 0), V(1.2, 2.95, 0), V(1.2, 2.35, -0.7)), roof);
  b.add(quad(V(1.2, 2.35, 0.7), V(1.2, 2.95, 0), V(-1.2, 2.95, 0), V(-1.2, 2.35, 0.7)), roof);
  b.build(g);
  return g;
};

/** the medic tent at the base: a LONG WARD TENT (canvas A-frame + poles +
 *  a red-cross flag). REFERENSI (foto RS lapangan WWII, 3 Des 2026): tenda
 *  bangsal itu PANJANG (bukan A-frame kecil), kanvas hijau zaitun, salib merah
 *  BESAR dalam lingkaran putih di atap + sisi, tali pancang ke tanah, pintu
 *  ujung gelap terbuka. */
export const tentGroup = (): THREE.Group => {
  const g = new THREE.Group();
  const canvas = lam("ddTentCanvas", () => ({ map: canvasHD(), color: "#a8a070" }));  // REFERENSI: olive-khaki canvas, not light tan
  const canvasD = lam("ddTentCanvasD", () => ({ map: canvasHD(), color: "#8f8a62" }));
  const wood = lam("ddTentWood", () => ({ map: woodHD() }));
  const guyMat = lam("ddTentGuy", () => ({ color: "#6a5a42" }));
  const doorMat = lam("ddTentDoor", () => ({ color: "#191a18" }));
  const b = new Batch();
  // long ward tent: 7.2 m long (x -3.6..3.6), 3.4 m wide, 2.8 m high
  b.add(quad(V(-3.6, 0.05, -1.7), V(-3.6, 2.8, 0), V(3.6, 2.8, 0), V(3.6, 0.05, -1.7)), canvas);
  b.add(quad(V(3.6, 0.05, 1.7), V(3.6, 2.8, 0), V(-3.6, 2.8, 0), V(-3.6, 0.05, 1.7)), canvasD);
  b.add(tri(V(-3.6, 0.05, -1.7), V(-3.6, 0.05, 1.7), V(-3.6, 2.8, 0)), canvasD);
  b.add(tri(V(3.6, 0.05, 1.7), V(3.6, 0.05, -1.7), V(3.6, 2.8, 0)), canvasD);
  // dark open doorway on the east end
  b.add(quad(V(3.62, 0.05, -0.7), V(3.62, 1.7, -0.7), V(3.62, 1.7, 0.7), V(3.62, 0.05, 0.7)), doorMat);
  // ridge pole + end poles
  b.add(boxGeo(V(-3.8, 2.7, -0.07), V(3.8, 2.84, 0.07)), wood);
  for (const s of [-1, 1] as const) b.add(boxGeo(V(s * 3.6 - 0.06, 0.05, -1.8), V(s * 3.6 + 0.06, 2.8, -1.66)), wood);
  // guy ropes: from the ridge down to ground stakes, 3 per side
  const guy = (ax: number, bz: number) => {
    const a = V(ax, 2.8, 0), bb = V(ax, 0, bz);
    const dir = V(0, 0, 0).subVectors(bb, a), len = dir.length();
    const geo = new THREE.CylinderGeometry(0.02, 0.02, len, 6);
    b.add(geo, guyMat, new THREE.Matrix4().compose(
      V(0, 0, 0).addVectors(a, bb).multiplyScalar(0.5),
      new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dir.normalize()), V(1, 1, 1)));
  };
  for (const ax of [-2.4, 0, 2.4] as const) { guy(ax, 2.6); guy(ax, -2.6); }
  b.build(g);
  // REFERENSI: BIG red cross in a white circle on BOTH roof slopes (decal
  // planes hugging the slopes — a cross reads in 1 second, from any angle)
  const crossTex = ctex("ddTentCross", 256, 256, (gr) => {
    gr.clearRect(0, 0, 256, 256);
    gr.fillStyle = "#f4f1ea"; gr.beginPath(); gr.arc(128, 128, 95, 0, Math.PI * 2); gr.fill();
    gr.fillStyle = "#c8102e"; gr.fillRect(98, 58, 60, 140); gr.fillRect(58, 98, 140, 60);
  });
  const crossMat = lam("ddTentCrossMat", () => ({ map: crossTex, transparent: true, side: THREE.DoubleSide }));
  for (const s of [-1, 1] as const) {
    const decal = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.9), crossMat);
    decal.position.set(0, 1.436, s * 0.875);
    decal.rotation.x = s < 0 ? -2.59 : -0.553; // slope angle: 31.7 deg off vertical
    g.add(decal);
  }
  // SUN KINK: red-cross flag on a pole at the tent's east end — the medic
  // tent must read as a medic tent in 1 second, from any angle
  const flagPole = lam("ddTentFlagPole", () => ({ color: "#e8e2d2" }));
  const fp = new Batch();
  fp.add(new THREE.CylinderGeometry(0.04, 0.05, 3.2, 8), flagPole, new THREE.Matrix4().makeTranslation(4.3, 1.6, 0));
  fp.build(g);
  const crossTex2 = ctex("ddRedCross", 160, 110, (gr) => {
    gr.fillStyle = "#f4f1ea"; gr.fillRect(0, 0, 160, 110);
    gr.fillStyle = "#c8102e"; gr.fillRect(70, 15, 20, 80); gr.fillRect(40, 45, 80, 20);
  });
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.58),
    lam("ddTentFlag", () => ({ map: crossTex2, side: THREE.DoubleSide })));
  flag.position.set(4.72, 2.85, 0);
  g.add(flag);
  return g;
};

/** a sandbag: rounded box, stacked in rows. */
const sandbagRows = (b: Batch, x0: number, z0: number, rows: number, per: number, yaw: number) => {
  const sand = lam("ddSandbag", () => ({ map: burlapHD() }));  // SUN KINK: burlap weave + seam, not flat tan
  const geo = new THREE.BoxGeometry(0.7, 0.25, 0.4);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), yaw);
  for (let r = 0; r < rows; r++) for (let i = 0; i < per; i++) {
    const x = x0 + Math.cos(yaw) * (i * 0.68) + Math.sin(yaw) * (r % 2 ? 0.34 : 0);
    const z = z0 + Math.sin(yaw) * (i * 0.68) - Math.cos(yaw) * (r % 2 ? 0.34 : 0);
    m.compose(V(x, 0.14 + r * 0.24, z), q, V(1, 1, 1));
    b.add(geo, sand, m);
  }
};

/** a ruined bare tree: leaning trunk + a few bare branches (no leaves — the
 *  ridge was shelled bare). Merged into the given batches. */
function addRuinedTree(bTrunk: THREE.BufferGeometry[], x: number, z: number, h: number, y0: number, seed: number) {
  const lean = 0.05 + (seed % 5) * 0.02;
  const trunk = new THREE.CylinderGeometry(0.08 * h / 5, 0.14 * h / 5, h, 8);
  trunk.applyMatrix4(new THREE.Matrix4().makeTranslation(0, h / 2, 0));
  trunk.applyMatrix4(new THREE.Matrix4().makeRotationZ(lean));
  trunk.applyMatrix4(new THREE.Matrix4().makeTranslation(x, y0, z));
  bTrunk.push(trunk);
  const topX = x - Math.sin(lean) * h, topY = y0 + Math.cos(lean) * h;
  for (let k = 0; k < 3; k++) {
    const a = (k / 3) * Math.PI * 2 + seed;
    const br = new THREE.CylinderGeometry(0.02, 0.05, 1.6, 6);
    br.translate(0, 0.8, 0);
    br.applyMatrix4(new THREE.Matrix4().makeRotationZ(0.7));
    br.applyMatrix4(new THREE.Matrix4().makeRotationY(a));
    br.applyMatrix4(new THREE.Matrix4().makeTranslation(topX, topY - 0.4, z));
    bTrunk.push(br);
  }
}

export const buildRidge = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []): { well: THREE.Group; tent: THREE.Group } => {
  const b = new Batch(), r = rng(54);
  sight = rays;
  void kit;
  const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length) % a.length];
  void pick;
  const rock = lam("ddRock", () => ({ map: pockHD() }));  // REFERENSI: Hacksaw limestone is POCKMARKED (foto 1945 + modern), not strata bands
  const grass = lam("ddGrass", () => ({ map: grassHD() }));
  const dirt = lam("ddDirt", () => ({ map: dirtHD() }));  // SUN KINK: dirt = grains + pebbles + boot prints
  const dirtDark = lam("ddDirtDark", () => ({ map: dirtHD(), color: "#8a7a68" }));

  // ---- cliff top plateau: grass with dirt patches, y=10, x -70..0 ----
  b.add(quad(V(-70, 10, -40), V(-70, 10, 40), V(0, 10, 40), V(0, 10, -40), 14, 16), grass);  // winding: normal +y (was -y, invisible from above)
  // dirt patches on the plateau (raised 0.05 to avoid z-fighting; rotated
  // ~15 deg so the edges never read as flat rectangles — SUN KINK)
  for (const [x, z, w, d, a] of [[-30, -10, 14, 10, 0.26], [-18, 8, 10, 8, -0.3], [-45, 5, 12, 9, 0.2],
    [-8, -18, 9, 7, -0.22], [-12, -2, 10, 7, 0.3], [-2, 8, 8, 6, -0.26]] as const) {
    const c = Math.cos(a), s = Math.sin(a);
    const rot = (px: number, pz: number): [number, number] => [x + (px - x) * c - (pz - z) * s, z + (px - x) * s + (pz - z) * c];
    const [ax, az] = rot(x - w / 2, z - d / 2), [bx2, bz2] = rot(x - w / 2, z + d / 2);
    const [cx2, cz2] = rot(x + w / 2, z + d / 2), [dx2, dz2] = rot(x + w / 2, z - d / 2);
    b.add(quad(V(ax, 10.05, az), V(bx2, 10.05, bz2), V(cx2, 10.05, cz2), V(dx2, 10.05, dz2), 3, 2), dirt);
  }
  // ---- cliff face: vertical rock wall at x=0, y 0..10, z -40..40 ----
  b.add(quad(V(0, 0, -40), V(0, 10, -40), V(0, 10, 40), V(0, 0, 40), 8, 1), rock);  // winding: normal +x (was -x, invisible from the base)
  // rock ledges jutting from the face (real 3D relief, not a flat wall)
  for (const [y, z, w] of [[2.5, -14, 3], [5, 10, 4], [7.5, -6, 3], [3.5, 18, 3.5], [8, 24, 3]] as const)
    b.add(boxGeo(V(-0.15, y - 0.4, z - w / 2), V(0.45, y + 0.4, z + w / 2)), rock);
  // ---- base ground: dirt, y=0, x 0..70 ----
  b.add(quad(V(0, 0, -40), V(0, 0, 40), V(70, 0, 40), V(70, 0, -40), 10, 12), dirt);
  b.add(quad(V(0, 0.05, -40), V(0, 0.05, 40), V(70, 0.05, 40), V(70, 0.05, -40), 10, 12), dirtDark);
  // grass tufts at the base edges (raised 0.05)
  for (const [x, z, w, d] of [[30, -20, 16, 8], [45, 12, 14, 9], [20, 25, 12, 7]] as const)
    b.add(quad(V(x - w / 2, 0.06, z - d / 2), V(x - w / 2, 0.06, z + d / 2), V(x + w / 2, 0.06, z + d / 2), V(x + w / 2, 0.06, z - d / 2), 4, 2), grass);
  // ---- the retreat gully: dirt ramp at z=-12, from (-8, 10) down to (8, 0) ----
  b.add(quad(V(-8, 10, -14.5), V(-8, 10, -9.5), V(8, 0, -9.5), V(8, 0, -14.5), 3, 2), dirt);
  // ---- Okinawa village huts far west on the plateau (okinawa=true: red tile roofs, NO chimney) ----
  house(b, -56, -16, Math.PI / 2, 7, 6, 7, 1, 10, true);
  house(b, -56, 0, Math.PI / 2, 7, 6, 8.4, 4, 10, true);
  house(b, -56, 16, Math.PI / 2, 7, 6, 7, 5, 10, true);
  // ---- sandbag rows: at the edge + around the base camp ----
  sandbagRows(b, -6, -6, 2, 6, 0);
  sandbagRows(b, -6, 6, 2, 5, 0.3);
  sandbagRows(b, 8, -14, 2, 7, 1.57);
  sandbagRows(b, 18, 10, 2, 6, 0);
  // ---- ruined bare trees on the plateau (camClear-enforced in world.ts) ----
  // (trunks are added in world.ts via camClear; positions live there)
  // ---- distant rounded hills ringing the horizon (REFERENSI: Okinawa hills are
  //  FULLY FORESTED green domes — mottled forest texture, not flat colour) ----
  const hill = new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2);
  const hm = [lam("ddMtA", () => ({ map: grassHD(), color: "#7a8a7a" })), lam("ddMtB", () => ({ map: grassHD(), color: "#6a7a6a" })), lam("ddMtC", () => ({ map: grassHD(), color: "#8a8a6a" }))];
  ([[-320, 260, 200, 70, 130], [160, 380, 240, 85, 150], [420, 140, 180, 60, 130], [-420, -120, 200, 55, 150], [-80, -400, 260, 75, 150],
    [330, -330, 220, 70, 140], [520, -60, 170, 50, 130], [-560, 80, 210, 60, 150]] as const).forEach(([x, z, sx, sy, sz], i) =>
    b.add(hill, hm[i % 3], new THREE.Matrix4().compose(V(x, -2, z), new THREE.Quaternion(), V(sx, sy, sz))));

  // SUN KINK: foreground rocks at the cliff edge (depth layer for S1c/S4a)
  // + grass tuft patches on the plateau near the action
  for (const [x, z, w, h, d] of [[3, 5, 1.2, 0.7, 1.0], [-4, -8, 0.9, 0.5, 0.8], [5, -2, 1.5, 0.8, 1.1]] as const)
    b.add(boxGeo(V(x - w / 2, 9.9, z - d / 2), V(x + w / 2, 9.9 + h, z + d / 2), 1), rock);
  for (const [x, z, w, d] of [[-12, 4, 3, 2], [-6, -8, 3, 2], [2, 8, 3, 2], [-18, -4, 4, 2]] as const)
    b.add(quad(V(x - w / 2, 10.06, z - d / 2), V(x - w / 2, 10.06, z + d / 2), V(x + w / 2, 10.06, z + d / 2), V(x + w / 2, 10.06, z - d / 2), 2, 1), grass);
  b.build(root);
  // ---- the well + the tent (own groups: world.ts positions the bucket) ----
  const well = wellGroup();
  well.position.set(-14, 10, 14);
  root.add(well);
  const tent = tentGroup();
  tent.position.set(14, 0, -10);
  root.add(tent);
  // SUN KINK: triage station in front of the tent's east end — medical crate
  // with a red cross on top, a lit lantern on a pole, a cot: the field
  // hospital is built, not a backdrop (seen in S7a)
  {
    const crate = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.55, 0.7),
      lam("ddCrateWood", () => ({ map: woodHD() })));
    crate.position.set(19.6, 0.28, -7.6); crate.castShadow = true; crate.receiveShadow = true;  // east of the (now longer) tent
    root.add(crate);
    const crossTex2 = ctex("ddRedCross2", 160, 110, (gr) => {
      gr.fillStyle = "#f4f1ea"; gr.fillRect(0, 0, 160, 110);
      gr.fillStyle = "#c8102e"; gr.fillRect(70, 15, 20, 80); gr.fillRect(40, 45, 80, 20);
    });
    const crossTop = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.42),
      lam("ddCrateCross", () => ({ map: crossTex2 })));
    crossTop.rotation.x = -Math.PI / 2; crossTop.position.set(19.6, 0.56, -7.6);
    root.add(crossTop);
    const lampPole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 2.2, 8),
      lam("ddLampPole", () => ({ color: "#5a4632" })));
    lampPole.position.set(20.2, 1.1, -11.5); lampPole.castShadow = true;
    root.add(lampPole);
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.3, 0.22),
      new THREE.MeshBasicMaterial({ color: "#ffd27a" }));
    lamp.position.set(20.2, 2.05, -11.5);
    root.add(lamp);
    const lampGlow = new THREE.Mesh(new THREE.SphereGeometry(0.35, 10, 8),
      new THREE.MeshBasicMaterial({ color: "#ffca66", transparent: true, opacity: 0.35, depthWrite: false }));
    lampGlow.position.set(20.2, 2.05, -11.5);
    root.add(lampGlow);
    const cot = stretcherGroup();
    cot.position.set(20.0, 0.06, -11.8); cot.rotation.y = -0.5;
    root.add(cot);
  }
  // ---- static stretchers at the base (the dragged one is separate, in world.ts) ----
  for (const [x, z] of [[8, 4], [11, 0], [14, 5], [17, -2]] as const) {
    const s = stretcherGroup();
    s.position.set(x, 0.06, z);
    s.rotation.y = 0.2;
    root.add(s);
  }
  // ---- US flag (48 stars, 1945) on a pole at the ceremony clearing ----
  {
    const pole = lam("ddFlagPole", () => ({ color: "#e8e2d2" }));
    const bb = new Batch();
    bb.add(new THREE.CylinderGeometry(0.05, 0.07, 6, 8), pole, new THREE.Matrix4().makeTranslation(10, 3, -4));
    bb.build(root);
    const usTex = ctex("ddUSFlag", 380, 200, (g) => {
      for (let i = 0; i < 13; i++) { g.fillStyle = i % 2 ? "#f4f1ea" : "#b22234"; g.fillRect(0, (i * 200) / 13, 380, 200 / 13 + 1); }
      g.fillStyle = "#3c3b6e"; g.fillRect(0, 0, 152, (200 * 7) / 13);
      g.fillStyle = "#f4f1ea";
      for (let row = 0; row < 6; row++) for (let col = 0; col < 8; col++) {
        const x = 10 + col * 18 + (row % 2 ? 9 : 0), y = 8 + row * 15;
        g.beginPath(); g.arc(x, y, 3.2, 0, Math.PI * 2); g.fill();
      }
    });
    const flag = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.16),
      lam("ddFlag", () => ({ map: usTex, side: THREE.DoubleSide })));
    flag.position.set(11.1, 5.2, -4);
    root.add(flag);
  }
  sight = [];
  return { well, tent };
};
export { addRuinedTree };
