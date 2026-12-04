// Static scenery for Ngurah Rai (Desa Marga, Bali 1946): village houses with
// tile roofs, a pura gate, the Margarana monument, a cornfield battlefield,
// Gunung Agung + hills, palms/trees/bushes/rocks (HARUS BANYAK). Plus the B-25
// bomber, the Dutch trucks + armoured car, the village flag, the candle and the
// airliner. Merged batches (one mesh per material). Reuses the template's Batch /
// house / prop / addVeg / paint helpers.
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

/** 2D distance from a point (x,z) to a segment (ax,az)-(bx,bz) */
const segDist2 = (x: number, z: number, ax: number, az: number, bx: number, bz: number) => {
  const dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz;
  let t = L2 > 0 ? ((x - ax) * dx + (z - az) * dz) / L2 : 0;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(x - (ax + t * dx), z - (az + t * dz));
};
/** keep the shared SW->NE wide-shot sightlines clear (S1b/S5a/S6a all look
 *  north-east across the field from the south-west). A "fat" tree at ~(-15,35)
 *  stood dead-centre in S1b (and crowded the left edge of S5a/S6a) in the
 *  first render (run 47263162636): the direct addVeg() calls below never
 *  check inTheWay, so a tree can stand on a camera ray — only the exact
 *  centre line is culled for Kenney props. Radius 5 m covers the canopy
 *  (fat trees: canopy radius ~0.44*h, h up to 6 m). Same pattern as the
 *  monument-plaza exclusion below (draw x/z/h first so the rng stream
 *  stays in sync). */
const inWideCorridor = (x: number, z: number) =>
  segDist2(x, z, -28, 42, 15, 20) < 5 ||
  segDist2(x, z, -30, 45, 15, 28) < 5 ||
  segDist2(x, z, -22, 40, 10, 22) < 5;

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
export const house = (b: Batch, x: number, z: number, yaw: number, w: number, d: number, h: number, si: number, y = D0, chim = true) => {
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
  if (chim) b.add(boxGeo(V(cx - 0.4, h + rh * 0.3, -hd * 0.35 - 0.4), V(cx + 0.4, h + rh + 1.1, -hd * 0.35 + 0.4), 2), lam("chim", () => ({ map: rep(brick(), 1, 1) })), m); // chimney (Bali houses: none)
  houseDetail(b, m, w, d, h, rh, cx, chim);
};

// round 4: real 3D relief on every house (was a flat window-textured box): stone plinth, cornice under the eaves,
// window sills + lintel hoods matching facadeHD's window layout, front door step + door hood, chimney cap and pot
const UB = new THREE.BoxGeometry(1, 1, 1);
const trimM = () => lam("trimStone", () => ({ color: "#efe3c8" }));
const capM = () => lam("chimCap", () => ({ color: "#9a8778" }));
const plinthM = () => lam("plinthHD", () => ({ map: stoneHD("copeHD") }));
const ub = (b: Batch, mat: THREE.Material, m: THREE.Matrix4, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) =>
  b.add(UB, mat, m.clone().multiply(new THREE.Matrix4().compose(V((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), new THREE.Quaternion(), V(x1 - x0, y1 - y0, z1 - z0))));
const houseDetail = (b: Batch, m: THREE.Matrix4, w: number, d: number, h: number, rh: number, chx: number, chim = true) => {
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
  // chimney cap + pot (only when the house has a chimney)
  if (chim) {
    const cz = -hd * 0.35, top = h + rh + 1.1;
    ub(b, capM(), m, chx - 0.52, chx + 0.52, top, top + 0.16, cz - 0.52, cz + 0.52);
    b.add(new THREE.CylinderGeometry(0.13, 0.16, 0.42, 10).translate(0, 0.21, 0), lam("chimPot", () => ({ color: "#b8684a" })), m.clone().multiply(new THREE.Matrix4().makeTranslation(chx, top + 0.16, cz)));
  }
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


// ---------------- Ngurah Rai — Desa Marga, Bali 1946 (Video 66) ----------------
// Dimensions from the real references (ref-photos/):
// - Cornfield Bali: tall green corn in rows, palms, Gunung Agung cone behind.
// - KNIL 1946: khaki uniforms, trucks, armoured car.
// - B-25 Mitchell: twin engines, twin tails, glass nose, olive drab, 16 m long,
//   20 m span. (The bomber from Makassar — type not named in the sources; the
//   B-25 is the standard Dutch bomber of the period.)
// - Margarana monument: tiered Balinese stone shrine + statues on top +
//   red-yellow flowers + green lawn.
// - Ngurah Rai: black peci + green uniform (ref-photos/ngurah-rai-portrait.jpg).
// - Balinese house: tile roof, white/cream walls, stone plinth, pura gate.
// Group origins: bomber/jet = centre of the fuselage; trucks = ground under the
// vehicle centre, nose faces -x (they drive WEST toward the village, i.e. -x).

/** a B-25 Mitchell medium bomber: twin engines, twin tails, glass nose */
export type BomberSet = { group: THREE.Group; props: THREE.Group[] };
export const bomberGroups = (): BomberSet => {
  const g = new THREE.Group();
  const olive = lam("b25Olive", () => ({ color: "#4a4a2c" })); // darker olive (QA 4 Des 2026: #5a5a3a washed pale grey in fog/bright sun at 130 m)
  const oliveDark = lam("b25OliveDark", () => ({ color: "#43432c" }));
  const glassM = lam("b25Glass", () => ({ color: "#9fc4d8" }));
  const darkM = lam("b25Dark", () => ({ color: "#2a2a30" }));
  // fuselage: tapered cylinder, nose (+x) glass, length 16
  const fus = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 0.9, 16, 14), olive);
  fus.rotation.z = -Math.PI / 2;
  fus.position.set(0, 0, 0);
  fus.castShadow = true;
  g.add(fus);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(1.1, 12, 10), glassM);
  nose.scale.set(1.2, 1, 1);
  nose.position.set(8.2, 0, 0);
  g.add(nose);
  // cockpit canopy (raised glass hump just behind the nose)
  const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.95, 10, 8), glassM);
  canopy.scale.set(1.6, 0.8, 1);
  canopy.position.set(5.2, 0.9, 0);
  g.add(canopy);
  // main wing: 20 m span, 3 m chord, mid-wing
  const wing = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.28, 20), olive);
  wing.position.set(0.5, -0.1, 0);
  wing.castShadow = true;
  g.add(wing);
  // two engine nacelles under the wing + spinning props
  const props: THREE.Group[] = [];
  for (const s of [-1, 1] as const) {
    const nac = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.7, 3.4, 12), oliveDark);
    nac.rotation.z = -Math.PI / 2;
    nac.position.set(0.8, -0.1, s * 4.6);
    g.add(nac);
    const prop = new THREE.Group();
    prop.position.set(2.6, -0.1, s * 4.6);
    for (let b = 0; b < 3; b++) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.6, 0.3), darkM);
      blade.rotation.x = (b * Math.PI * 2) / 3;
      prop.add(blade);
    }
    const spinner = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.6, 10), darkM);
    spinner.rotation.z = -Math.PI / 2;
    spinner.position.set(0.3, 0, 0);
    prop.add(spinner);
    g.add(prop);
    props.push(prop);
  }
  // twin tails: two vertical fins + horizontal stabilizer
  const stab = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.2, 7.2), olive);
  stab.position.set(-7.2, 0.3, 0);
  g.add(stab);
  for (const s of [-1, 1] as const) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.4, 0.18), olive);
    fin.position.set(-7.2, 1.4, s * 3.2);
    g.add(fin);
  }
  // dorsal turret (small dome on top)
  const turret = new THREE.Mesh(new THREE.SphereGeometry(0.55, 10, 8), glassM);
  turret.scale.set(1.4, 0.7, 1);
  turret.position.set(1.5, 1.0, 0);
  g.add(turret);
  g.traverse((o) => { o.layers.set(NOINK); });
  return { group: g, props };
};

/** a Dutch military truck (canvas-covered bed) or armoured car */
export const truckGroup = (kind: "truck" | "armored"): THREE.Group => {
  const g = new THREE.Group();
  const khaki = lam("dTruckKhaki", () => ({ color: "#6a6a4a" }));
  const canvasM = lam("dTruckCanvas", () => ({ color: "#8a7a5a" }));
  const tireM = lam("dTruckTire", () => ({ color: "#1e1e22" }));
  const steelM = lam("dTruckSteel", () => ({ color: "#4a4a52" }));
  if (kind === "truck") {
    // cab + hood (nose faces -x: the column drives WEST)
    const hood = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.0, 1.9), khaki);
    hood.position.set(-2.2, 1.0, 0);
    g.add(hood);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.5, 1.9), khaki);
    cab.position.set(-0.9, 1.25, 0);
    g.add(cab);
    const windshield = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.6, 1.6), steelM);
    windshield.position.set(-1.58, 1.5, 0);
    g.add(windshield);
    // canvas-covered bed
    const bed = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.1, 2.0), khaki);
    bed.position.set(1.4, 1.05, 0);
    g.add(bed);
    const cover = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 3.2, 12, 1, false, 0, Math.PI), canvasM);
    cover.rotation.z = -Math.PI / 2; // half-cylinder along x, dome up
    cover.position.set(1.4, 1.6, 0);
    g.add(cover);
    // 4 wheels (spoked hubs so the spin reads)
    for (const [wx, wz] of [[-2.2, -1.0], [-2.2, 1.0], [1.2, -1.0], [1.2, 1.0]] as const) {
      const tireGeo = new THREE.CylinderGeometry(0.5, 0.5, 0.22, 14);
      tireGeo.rotateX(Math.PI / 2);
      const wheel = new THREE.Mesh(tireGeo, tireM);
      wheel.position.set(wx, 0.5, wz);
      wheel.castShadow = true;
      g.add(wheel);
    }
  } else {
    // armoured car: low hull + turret + gun barrel, 4 wheels
    const hull = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.1, 1.9), steelM);
    hull.position.set(0, 0.85, 0);
    hull.castShadow = true;
    g.add(hull);
    const turret = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.8, 0.6, 10), khaki);
    turret.position.set(0.2, 1.65, 0);
    g.add(turret);
    const gun = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.6, 8), darkM2());
    gun.rotation.z = Math.PI / 2;
    gun.position.set(-1.6, 1.65, 0);
    g.add(gun);
    for (const [wx, wz] of [[-1.2, -1.0], [-1.2, 1.0], [1.2, -1.0], [1.2, 1.0]] as const) {
      const tireGeo = new THREE.CylinderGeometry(0.48, 0.48, 0.22, 14);
      tireGeo.rotateX(Math.PI / 2);
      const wheel = new THREE.Mesh(tireGeo, tireM);
      wheel.position.set(wx, 0.48, wz);
      g.add(wheel);
    }
  }
  g.traverse((o) => { o.layers.set(NOINK); });
  return g;
};
const darkM2 = () => lam("dTruckDark2", () => ({ color: "#2a2a30" }));

/** a modern white airliner (the airport bears his name — S7b flyover) */
export type JetSet = { group: THREE.Group };
export const jetGroup = (): JetSet => {
  const g = new THREE.Group();
  const white = lam("jetWhite", () => ({ color: "#e8e8ea" }));
  const blueM = lam("jetBlue", () => ({ color: "#2f5f8a" }));
  const glassM = lam("jetGlass", () => ({ color: "#1a2a3a" }));
  const fus = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.3, 22, 14), white);
  fus.rotation.z = -Math.PI / 2;
  fus.castShadow = true;
  g.add(fus);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(1.55, 12, 10), white);
  nose.scale.set(1.3, 1, 1);
  nose.position.set(11.2, 0, 0);
  g.add(nose);
  const stripe = new THREE.Mesh(new THREE.CylinderGeometry(1.62, 1.62, 20, 14, 1, true), blueM);
  stripe.rotation.z = -Math.PI / 2;
  stripe.position.set(0, -0.1, 0);
  g.add(stripe);
  const cockpit = new THREE.Mesh(new THREE.SphereGeometry(1.2, 10, 8), glassM);
  cockpit.scale.set(1.4, 0.6, 1);
  cockpit.position.set(9.6, 0.7, 0);
  g.add(cockpit);
  // swept wings + tail
  const wing = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.25, 26), white);
  wing.position.set(-1, -0.6, 0);
  wing.rotation.y = 0.35; // sweep back
  g.add(wing);
  const tail = new THREE.Mesh(new THREE.BoxGeometry(3, 0.2, 8), white);
  tail.position.set(-10, 0.8, 0);
  g.add(tail);
  const fin = new THREE.Mesh(new THREE.BoxGeometry(3, 5, 0.25), blueM);
  fin.position.set(-10, 2.8, 0);
  g.add(fin);
  for (const s of [-1, 1] as const) {
    const eng = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 3, 10), white);
    eng.rotation.z = -Math.PI / 2;
    eng.position.set(-1, -1.3, s * 5.5);
    g.add(eng);
  }
  g.traverse((o) => { o.layers.set(NOINK); });
  return { group: g };
};

/** the Margarana monument: tiered Balinese stone shrine + 3 dark statues on top */
const monumentGroup = (b: Batch) => {
  const stoneM = lam("monStone", () => ({ map: stoneHD("monStone") }));
  const darkM = lam("monDark", () => ({ color: "#3a3230" }));
  const goldM = lam("monGold", () => ({ color: "#c9a24e" })); // REVERTED after magenta test (bar stayed gold — not the statue pole)
  // three tiers, each smaller (base 6x6 -> 4.5x4.5 -> 3x3), total height 3.6
  b.add(boxGeo(V(31, 0, -33), V(37, 1.2, -27), 2), stoneM);
  b.add(boxGeo(V(31.75, 1.2, -32.25), V(36.25, 2.4, -27.75), 2), stoneM);
  b.add(boxGeo(V(32.5, 2.4, -31.5), V(35.5, 3.6, -28.5), 2), stoneM);
  // relief panels on the base front (lighter stone frames)
  const reliefM = lam("monRelief", () => ({ color: "#c8b898" }));
  for (const px of [32.2, 34, 35.8] as const) {
    b.add(boxGeo(V(px - 0.6, 0.25, -26.95), V(px + 0.6, 0.95, -26.85)), reliefM);
  }
  // three statues on top: standing figures (dark bronze), middle one holds the flag
  for (const [sx, sz, flag] of [[33, -29.2, false], [34, -30, true], [35, -29.2, false]] as const) {
    // body: tapered box; head: sphere; legs: two small boxes; rifle: thin box
    b.add(boxGeo(V(sx - 0.28, 3.6, sz - 0.2), V(sx + 0.28, 4.9, sz + 0.2)), darkM);
    b.add(new THREE.SphereGeometry(0.22, 10, 8), darkM, new THREE.Matrix4().makeTranslation(sx, 5.1, sz));
    b.add(boxGeo(V(sx - 0.24, 3.0, sz - 0.16), V(sx - 0.04, 3.6, sz + 0.16)), darkM);
    b.add(boxGeo(V(sx + 0.04, 3.0, sz - 0.16), V(sx + 0.24, 3.6, sz + 0.16)), darkM);
    b.add(boxGeo(V(sx + 0.3, 3.9, sz - 0.05), V(sx + 0.38, 5.0, sz + 0.05)), darkM); // rifle
    if (flag) {
      b.add(new THREE.CylinderGeometry(0.04, 0.04, 2.2, 6), goldM, new THREE.Matrix4().makeTranslation(sx - 0.4, 4.7, sz));
    }
  }
};

/** one corn plant: stalk + 4 leaves + tassel + cob (merged into the Batch) */
const cornMats = () => ({
  stalk: lam("cornStalk", () => ({ color: "#558233" })),
  leaf: lam("cornLeaf", () => ({ color: "#5aa83c" })),
  tassel: lam("cornTassel", () => ({ color: "#d8c25a" })),
  cob: lam("cornCob", () => ({ color: "#a8a83e" })),          // muted yellow-green husk (was bright #c8b25a — read as yellow signposts, QA 4 Des 2026)
  husk: lam("cornHusk", () => ({ color: "#6a8a34" })),        // green husk wrapping the cob
});
const addCorn = (b: Batch, x: number, z: number, h: number, seed: number) => {
  const r = rng(Math.abs(Math.floor(seed)) % 200000 + 7), M = cornMats();
  const lean = (r() - 0.5) * 0.12;
  // stalk (thicker + lighter than v1: 0.1 m poles read as scaffolding, QA 4 Des 2026)
  b.add(boxGeo(V(x - 0.07, 0, z - 0.07), V(x + 0.07, h, z + 0.07)), M.stalk);
  // leaves: 6 long narrow arching leaves at staggered heights (v2 leaves were
  // too wide + too flat — they read as green planks; longer + narrower + a
  // stronger droop reads as corn leaves)
  for (let i = 0; i < 6; i++) {
    const ly = h * (0.3 + i * 0.12), a = r() * Math.PI * 2, len = 1.2 + r() * 0.5;
    const dx = Math.cos(a) * len, dz = Math.sin(a) * len;
    const m = new THREE.Matrix4().makeRotationY(-a).multiply(new THREE.Matrix4().makeRotationZ(0.55)).setPosition(x + dx / 2, ly, z + dz / 2);
    b.add(boxGeo(V(-len / 2, -0.03, -0.11), V(len / 2, 0.03, 0.11)), M.leaf, m);
  }
  // tassel on top + one cob halfway up, hugging the stalk: green husk with a
  // small muted-yellow tip (was a big bright-yellow box floating off the stalk)
  b.add(boxGeo(V(x - 0.06 + lean * h, h, z - 0.06), V(x + 0.06 + lean * h, h + 0.35, z + 0.06)), M.tassel);
  b.add(boxGeo(V(x + 0.03, h * 0.55, z - 0.06), V(x + 0.12, h * 0.55 + 0.2, z + 0.06)), M.husk);
  b.add(boxGeo(V(x + 0.05, h * 0.55 + 0.2, z - 0.04), V(x + 0.1, h * 0.55 + 0.26, z + 0.04)), M.cob);
};

/** the village flag: pole + red-white flag (the cloth is returned for waving) */
export const flagGroup = (): { group: THREE.Group; cloth: THREE.Mesh } => {
  const g = new THREE.Group();
  const poleM = lam("flagPole", () => ({ color: "#8a7a5a" }));
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 6.5, 8), poleM);
  pole.position.set(0, 3.25, 0);
  pole.castShadow = true;
  g.add(pole);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), lam("flagGold", () => ({ color: "#c9a24e" })));
  ball.position.set(0, 6.6, 0);
  g.add(ball);
  // flag cloth: red over white, 1.6 x 1.0, hinged at the pole (geometry offset so
  // rotation.y waves it around the pole)
  const redM = new THREE.MeshLambertMaterial({ color: "#c8323a", side: THREE.DoubleSide });
  const whiteM = new THREE.MeshLambertMaterial({ color: "#f4f0e6", side: THREE.DoubleSide });
  const cloth = new THREE.Group();
  const red = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.5), redM);
  red.position.set(0.8, 0.25, 0);
  const white = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.5), whiteM);
  white.position.set(0.8, -0.25, 0);
  cloth.add(red, white);
  cloth.position.set(0, 6.0, 0);
  g.add(cloth);
  const clothMesh = red; // representative mesh for the wave rotation (group rotates)
  g.traverse((o) => { o.layers.set(NOINK); });
  return { group: g, cloth: clothMesh };
};

/** build the whole static Ngurah Rai world. Returns the per-frame animated pieces:
 *  the bomber + bombs, the Dutch trucks, the flag cloth, the candle, the jet. */
export const buildNgurahRai = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []): {
  bomber: BomberSet; bombs: THREE.Mesh[]; trucks: THREE.Group[]; flagCloth: THREE.Group; candle: THREE.Group; jet: JetSet;
} => {
  const b = new Batch(), r = rng(66);
  sight = rays;
  void kit;
  const grassM = lam("nrGrass", () => ({ map: grass() }));
  const dirtM = lam("nrDirt", () => ({ color: "#a8885c" }));
  const dirtDark = lam("nrDirtDark", () => ({ color: "#8a6f4c" }));
  const hillM = lam("nrHill", () => ({ color: "#5a8a4a" }));
  const agungM = lam("nrAgung", () => ({ color: "#6a6a60" })); // darker than v1 #7a7a72 (QA 4 Des 2026: Agung read as a white tent in the haze)
  const agungTop = lam("nrAgungTop", () => ({ color: "#4a4438" }));
  const woodM = lam("nrWood", () => ({ color: "#8a6a44" }));
  const woodDark = lam("nrWoodDark", () => ({ color: "#5a4632" }));
  const stoneM = lam("nrStone", () => ({ map: stoneHD("nrStone") }));

  // ---- ground: big grass field + dirt road along x ----
  b.add(boxGeo(V(-220, -0.5, -140), V(220, 0, 140), 12), grassM);
  b.add(boxGeo(V(-90, 0, -3), V(130, 0.06, 3), 10), dirtM); // village road (0.06 above grass: no z-fight)
  for (const s of [-1.1, 1.1] as const) {
    b.add(boxGeo(V(-90, 0.06, s - 0.16), V(130, 0.09, s + 0.16)), dirtDark); // wheel ruts
  }
  // ---- cornfield: rows z 26..54, x -50..90 (plants culled where they would block a lens) ----
  for (let zi = 0; zi < 8; zi++) {
    const z = 26 + zi * 4;
    for (let x = -50; x <= 90; x += 2) {
      if (inTheWay(x - 0.5, x + 0.5, 0, 2.4, z - 0.5, z + 0.5, true)) continue;
      addCorn(b, x, z, 2.0 + r() * 0.5, x * 13.7 + z * 7.1);
    }
  }
  // a few corn clumps south of the road for depth in the village shots
  for (let i = 0; i < 24; i++) {
    const x = -70 + r() * 160, z = -40 - r() * 12;
    if (inTheWay(x - 0.5, x + 0.5, 0, 2.4, z - 0.5, z + 0.5, true)) continue;
    addCorn(b, x, z, 1.9 + r() * 0.5, 500 + i * 31);
  }
  // ---- Gunung Agung + distant hills (layered depth, haze does the rest) ----
  {
    const cone = new THREE.ConeGeometry(180, 100, 24);
    b.add(cone, agungM, new THREE.Matrix4().makeTranslation(260, 50, -200));
    const top = new THREE.ConeGeometry(42, 26, 16);
    b.add(top, agungTop, new THREE.Matrix4().makeTranslation(260, 88, -200));
  }
  for (const [hx, hz, hr, hh2] of [[-160, -120, 90, 26], [180, -150, 110, 30], [-190, 90, 80, 22]] as const) {
    const hill = new THREE.SphereGeometry(1, 16, 10);
    b.add(hill, hillM, new THREE.Matrix4().compose(V(hx, -2, hz), new THREE.Quaternion(), V(hr, hh2, hr * 0.7)));
  }
  // ---- village houses (Balinese tile-roof, south side of the road) ----
  // ---- Balinese village houses (single story, tall tile roof, NO chimney):
  // styles 4 (straw + brown wood shutters + terracotta roof) and 6 (warm
  // sandstone + dark-red shutters + terracotta roof). QA still 4 Des 2026:
  // the template's 2-3 story European houses (grey roofs, blue shutters,
  // chimneys) read wrong in a Balinese village — replaced here.
  house(b, -58, -16, 0.15, 8, 7, 4.0, 4, D0, false);
  house(b, -42, -24, -0.1, 7, 6, 3.8, 6, D0, false);
  house(b, -26, -15, 0.2, 9, 7, 4.2, 4, D0, false);
  house(b, -10, -26, 0, 8, 6, 4.0, 6, D0, false);
  house(b, 8, -16, -0.15, 7, 7, 3.8, 4, D0, false);
  house(b, 24, -25, 0.1, 8, 6, 4.0, 6, D0, false);
  house(b, 42, -15, -0.2, 7, 6, 3.8, 4, D0, false);
  house(b, 58, -24, 0.15, 9, 7, 4.2, 6, D0, false);
  house(b, -70, -28, 0.3, 7, 6, 3.8, 4, D0, false);
  house(b, 70, -28, -0.2, 8, 7, 4.0, 6, D0, false);
  // ---- pura gate (candi bentar: two split towers) at (-30, 0, -8) ----
  for (const s of [-1, 1] as const) {
    const px = -30 + s * 1.5;
    b.add(boxGeo(V(px - 0.7, 0, -8.7), V(px + 0.7, 2.6, -7.3), 2), stoneM);
    b.add(boxGeo(V(px - 0.55, 2.6, -8.55), V(px + 0.55, 3.3, -7.45), 2), stoneM);
    b.add(boxGeo(V(px - 0.4, 3.3, -8.4), V(px + 0.4, 3.8, -7.6), 2), stoneM);
  }
  // ---- monument (tiered shrine + statues) + flowers around it ----
  monumentGroup(b);
  const flowerCols = ["#c8352a", "#e8a13a", "#d85a7a"];
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2 + 0.2, fx = 34 + Math.cos(a) * (5.5 + r() * 2), fz = -30 + Math.sin(a) * (5.5 + r() * 2);
    const fm = lam("flower" + (i % 3), () => ({ color: flowerCols[i % 3] }));
    b.add(new THREE.SphereGeometry(0.45 + r() * 0.25, 8, 6), fm,
      new THREE.Matrix4().compose(V(fx, 0.35, fz), new THREE.Quaternion(), V(1, 0.7, 1)));
  }
  // ---- flag pole at the village square (4, 0, 8) ----
  const flag = flagGroup();
  flag.group.position.set(4, 0, 8);
  flag.group.visible = false; // DIAGNOSTIC 4 Des 2026: hide the village flag to test whether the gold bar + red/white band in the S7a candle still is the village flag — REVERT after the test
  root.add(flag.group);
  // ---- candle stone in front of the monument (34, 0, -26.5) ----
  const candle = new THREE.Group();
  {
    const stone = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 0.9), stoneM);
    stone.position.set(0, 0.45, 0);
    stone.castShadow = true;
    candle.add(stone);
    const wax = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.35, 10),
      lam("candleWax", () => ({ color: "#f4f0e6" })));
    wax.position.set(0, 1.05, 0);
    candle.add(wax);
    const wick = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.08, 6), darkM2());
    wick.position.set(0, 1.26, 0);
    candle.add(wick);
  }
  candle.position.set(34, 0, -26.5);
  candle.visible = false;
  root.add(candle);
  // ---- palms + trees + bushes + rocks (HARUS BANYAK) ----
  for (let i = 0; i < 16; i++) { // palms along the village + field edges
    const x = -75 + r() * 180, z = (r() < 0.5 ? -1 : 1) * (36 + r() * 14);
    const h = 5 + r() * 2.5; // drawn before the check so the rng stream stays in sync
    if (inWideCorridor(x, z)) continue; // keep the S1b/S5a/S6a sightlines clear (QA 4 Des 2026)
    addVeg(b, "tall", x, 0, z, h, i + 1);
  }
  for (let i = 0; i < 14; i++) { // round trees around the village
    const x = -70 + r() * 170, z = (r() < 0.5 ? -1 : 1) * (30 + r() * 16);
    const h = 3.5 + r() * 2.5;
    // keep the monument plaza clear: a tree at ~(33,-31) stood right in front
    // of the S7a candle camera — its trunk filled the frame (QA 4 Des 2026).
    // (h is drawn before the check so the rng stream stays in sync.)
    if (x > 26 && x < 42 && z > -36 && z < -22) continue;
    if (inWideCorridor(x, z)) continue; // keep the S1b/S5a/S6a sightlines clear (QA 4 Des 2026: fat tree at ~(-15,35) dead-centre in S1b)
    addVeg(b, "fat", x, 0, z, h, 30 + i);
  }
  for (let i = 0; i < 26; i++) { // bushes along the road + field edge
    const x = -80 + r() * 200, z = (r() < 0.5 ? -1 : 1) * (5 + r() * 7);
    addVeg(b, "bush", x, 0.06, z, 0.7 + r() * 0.7, 60 + i);
  }
  const rockM = lam("nrRock", () => ({ color: "#8a7a68" }));
  for (let i = 0; i < 16; i++) {
    const x = -80 + r() * 200, z = (r() < 0.5 ? -1 : 1) * (14 + r() * 30);
    const s = 0.4 + r() * 1.1;
    if (x > 26 && x < 42 && z > -36 && z < -22) continue; // keep the monument plaza clear (same reason as the trees above)
    b.add(new THREE.SphereGeometry(1, 9, 7), rockM,
      new THREE.Matrix4().compose(V(x, s * 0.25, z), new THREE.Quaternion(), V(s, s * 0.6, s)));
  }
  // ---- crates + baskets in the village square (1946 dressing) ----
  for (let i = 0; i < 5; i++) {
    const dx = -14 + (i % 3) * 2.0, dz = 10 + Math.floor(i / 3) * 2.0;
    b.add(boxGeo(V(dx, 0, dz), V(dx + 1.1, 0.9, dz + 1.1)), woodM);
  }
  b.add(boxGeo(V(12, 0, 12), V(13, 1, 13)), woodM);
  b.add(boxGeo(V(12.2, 1, 12), V(12.8, 2, 13)), woodDark);
  b.build(root);
  // ---- the bomber + bombs (posed per frame in world.ts) ----
  const bomber = bomberGroups();
  bomber.group.frustumCulled = false;
  root.add(bomber.group);
  const bombs: THREE.Mesh[] = [];
  const bombM = lam("bombDark", () => ({ color: "#2a2a30" }));
  for (let i = 0; i < 2; i++) {
    const bomb = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), bombM);
    bomb.scale.set(1.8, 1, 1);
    bomb.visible = false;
    bomb.frustumCulled = false;
    root.add(bomb);
    bombs.push(bomb);
  }
  // ---- the Dutch trucks (posed per frame from dutchAt) ----
  const trucks = [truckGroup("armored"), truckGroup("truck"), truckGroup("truck")];
  for (const tr of trucks) { tr.frustumCulled = false; root.add(tr); }
  // ---- the airliner (posed per frame from jetAt) ----
  const jet = jetGroup();
  jet.group.frustumCulled = false;
  root.add(jet.group);
  sight = [];
  return { bomber, bombs, trucks, flagCloth: flag.group, candle, jet };
};
