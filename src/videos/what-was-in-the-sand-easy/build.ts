// Static scenery for Self-Healing Concrete (Video 74, Global, True Toon Tales):
// a warm Dutch town plaza — big cream paving tiles, a GIANT cream water tower
// (the star), red-roofed cream houses with green shutters, a curved colonnaded
// hall with a round balcony, layered trees, a blue hand pump, a concrete mixer,
// a wooden work table, benches, lamps and an iron-bar fence for the S4
// foreground. Reference: the water-tower video (ref-frames/f0..f10) — cream
// tiles + dark grout, cream concrete tower + teal railing + diamond-grid
// walkway, red roofs, cream walls, green doors/shutters, layered trees.
// Merged batches (one mesh per material). Reuses the template's Batch / house /
// prop / addVeg / paint helpers. Tekstur PBR wajib: NO flat colours on any
// large surface (skill video-detail-referensi) — concrete aggregate, tile +
// grout, wood grain, diamond grid metal, plaster, roof tiles.
// WORLD LAYOUT (metres, y=0 ground) — SAME coordinates as story.ts / cast.ts:
// - Plaza: x -30..+30, z -20..+20 (big cream tiles, dark grout).
// - WATER TOWER: centre (-14,0,-14), radius 6, height 16. Concrete wall with
//   aggregate + panel seams + fine cracks; diamond-grid walkway ring at y=7
//   + teal railing + steep stair (south side). EAST face (x=-8) kept CLEAN
//   for the chalk circles / drill (S5/S8) — no prop stands in front of it.
// - Houses (10, HARUS BANYAK): cream walls + red roofs + green shutters,
//   north row z=-25, east row x=28, south row z=25, west row x=-28.
// - Curved hall + columns + round balcony: (20,0,-22).
// - Blue hand pump (6,0,4). Concrete mixer (4,0,0). Wooden work table
//   (10,0,-2) with toolbox + blue cup + COLA bottle + drill.
// - Iron-bar fence foreground for S4 around (-6,0,-6). Benches + street lamps
//   around the plaza. Layered trees (7) + bushes + grass tufts at the edges.
// - Sky / clouds / birds / sun are world.ts's job, not this file's.
// Camera safety: no tall prop within 5 m of any camera path — enforced by the
// inTheWay() sight-line test (rays from world.ts) for houses, trees, benches
// and lamps; the tower, pump, mixer and work table are the subjects and are
// never gated. Anti-flicker: no coplanar planes (offsets 0.02-0.1 m).
// Budget EASY: total mesh < 60, no DOF / bloom / MSAA.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { D0 } from "./story";
import { brick, rng, ctex, rep, facadeHD, roofHD, stoneHD, grassHD, planksHD } from "./paint";
import { NOINK } from "./ink";
import { twoTone } from "./shade";

export type Kit = Record<string, THREE.Object3D>;
export const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

// ---------------- materials (shared, cached) ----------------
const mats = new Map<string, THREE.Material>();
export const lam = (key: string, make: () => THREE.MeshLambertMaterialParameters) => {
  let m = mats.get(key) as THREE.MeshLambertMaterial | undefined;
  if (!m) { m = twoTone(new THREE.MeshLambertMaterial(make())); mats.set(key, m); }
  return m;
};
const lamOf = new Map<string, THREE.MeshLambertMaterial>();
// the nature kit ships a teal palette; our plaza wants storybook greens and browns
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

/** merge several transformed geometries into one mesh (for the small hero props:
 *  tower railing, pump, mixer frame, work-table parts — one mesh per material) */
const mergedMesh = (parts: [THREE.BufferGeometry, THREE.Matrix4][], mat: THREE.Material) => {
  const geos = parts.map(([g, m]) => { const c = g.clone(); c.applyMatrix4(m); return c; });
  const mesh = new THREE.Mesh(mergeGeometries(geos, false)!, mat);
  mesh.castShadow = true; mesh.receiveShadow = true;
  return mesh;
};
const TX = (x: number, y: number, z: number) => new THREE.Matrix4().makeTranslation(x, y, z);

// ---------------- cartoon vegetation ----------------
// Kenney's faceted low-poly trees and box hedges -> rounded storybook shapes:
// clustered smooth spheres for canopies (the two-tone sun term gives each lobe
// a lit cap and a cool belly), tapered trunks, rounded-box hedges. Smooth
// normals mean the world ink draws clean silhouettes and lobe-to-lobe folds
// instead of a crease on every facet. NEVER a ball on a stick: every tree is
// a trunk + 3-5 layered canopy lobes.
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
export const addVeg = (b: Batch, k: VegKind, x: number, y: number, z: number, h: number, seed: number, q = 0) => {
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

// ---------------- painted cloth banner ----------------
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
 *  Trees, bushes and hedges are drawn as cartoon vegetation, banners as painted cloth instead. */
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
  if (vk) { // cartoon plant as its own object, base at y = 0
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
// Dutch plaza houses (ref f1/f6/f7/f10): cream plaster walls, RED tile roofs,
// GREEN shutters + doors, stone trim. All houses share h = 5 m so the facade
// textures (keyed by style + width + height) stay few — variety comes from
// width / depth / style, not height.
type Style = { wall: string; shutter: string; roof: string; timber?: boolean; brick?: boolean };
const STYLES: Style[] = [
  { wall: "#f2e3c2", shutter: "#2f6a43", roof: "#b83a2a" }, // cream
  { wall: "#e8d5a8", shutter: "#2f6a43", roof: "#b83a2a" }, // warm sand
  { wall: "#e5cfa0", shutter: "#2f6a43", roof: "#8f97a8" }, // cream, slate roof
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

// real 3D relief on every house (never a flat window-textured box): stone plinth,
// cornice under the eaves, window sills + lintel hoods matching facadeHD's window
// layout, front door step + door hood, chimney cap and pot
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
/** a painted shop sign: wood board + big readable text (lesson from Manjhi's
 *  board: measure the text against the canvas — 512 px wide, 72 px fits). */
export const signTex = (key: string, text: string, bg = "#5a3b2a", fg = "#f2e6c8") => ctex(key, 512, 128, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, 512, 128);
  g.strokeStyle = "#d1aa5c"; g.lineWidth = 6; g.strokeRect(8, 8, 496, 112);
  g.fillStyle = fg; g.textAlign = "center"; g.font = "900 72px Georgia, serif";
  g.fillText(text, 256, 92);
});
/** the Dutch flag (Holland, 2006 — Jonkers / TU Delft): red / white / blue
 *  horizontal tricolour, flown on the pole by the curved hall. */
export const flagTex = () => ctex("flagDutch", 256, 160, (g) => {
  g.fillStyle = "#ae1c28"; g.fillRect(0, 0, 256, 54);
  g.fillStyle = "#f4f0e6"; g.fillRect(0, 54, 256, 52);
  g.fillStyle = "#21468b"; g.fillRect(0, 106, 256, 54);
  g.fillStyle = "rgba(120,100,90,0.10)"; g.fillRect(0, 150, 256, 10); // soft hem shade
});

/** wood planks: horizontal boards, grain strokes, nail dots */
const plankTex = (key: string, base = "#a8724a") => ctex(key, 512, 512, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  const cols = ["#96683e", "#b8825a", "#8a5a34", "#c08a5e"];
  for (let y = 0; y < 512; y += 64) {
    g.fillStyle = cols[Math.floor(r() * cols.length)];
    g.fillRect(0, y, 512, 60);
    g.fillStyle = "rgba(60,35,15,0.55)"; g.fillRect(0, y + 60, 512, 4); // seam
    for (let i = 0; i < 26; i++) { // grain
      g.strokeStyle = "rgba(90,55,25,0.35)"; g.lineWidth = 1 + r() * 1.5;
      const gy = y + 6 + r() * 50;
      g.beginPath(); g.moveTo(r() * 512, gy); g.lineTo(60 + r() * 452, gy + (r() - 0.5) * 6); g.stroke();
    }
    for (let i = 0; i < 4; i++) { g.fillStyle = "rgba(40,25,12,0.6)"; g.beginPath(); g.arc(30 + i * 150 + r() * 20, y + 30, 3, 0, Math.PI * 2); g.fill(); }
  }
});
const woodMat = () => lam("shWood", () => ({ map: plankTex("shWood", "#a8724a") }));
/** shared small-part materials: teal painted metal (railing, trim) + dark iron (fence, lamp poles, mixer frame) */
const tealMat = () => lam("shTeal", () => ({ color: "#2f7f7a" }));
const ironMat = () => lam("shIron", () => ({ color: "#3a3a40" }));

/** a false-front storefront (kept from the template for the contract; not used
 *  in this plaza — the Dutch houses above are the right architecture here). */
export const falseFront = (b: Batch, x: number, z: number, yaw: number, w: number, d: number, h: number, si: number, sign: string, y = D0) => {
  const across = Math.abs(Math.sin(yaw)) > 0.5, hx = (across ? d : w) / 2 + 0.8, hz = (across ? w : d) / 2 + 0.8;
  if (inTheWay(x - hx, x + hx, y, y + h + 2.4, z - hz, z + hz)) return;
  const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, y, z);
  const wood = woodMat(), dark = lam("edDark", () => ({ color: "#3a2a1c" }));
  const hw = w / 2, hd = d / 2, par = 1.6; // parapet above the wall
  b.add(quad(V(-hw, 0, hd), V(hw, 0, hd), V(hw, h + par, hd), V(-hw, h + par, hd)), wood, m);
  b.add(quad(V(hw, 0, -hd), V(-hw, 0, -hd), V(-hw, h, -hd), V(hw, h, -hd)), wood, m);
  b.add(quad(V(-hw, 0, -hd), V(-hw, 0, hd), V(-hw, h, hd), V(-hw, h, -hd)), wood, m);
  b.add(quad(V(hw, 0, hd), V(hw, 0, -hd), V(hw, h, -hd), V(hw, h, hd)), wood, m);
  b.add(quad(V(-hw - 0.2, h, hd), V(hw + 0.2, h, hd), V(hw + 0.2, h + 0.4, -hd - 0.4), V(-hw - 0.2, h + 0.4, -hd - 0.4)), lam("edRoof", () => ({ color: "#6e4b33" })), m);
  b.add(boxGeo(V(-hw - 0.06, h + par - 0.12, hd - 0.02), V(hw + 0.06, h + par + 0.08, hd + 0.14)), lam("edTrim", () => ({ color: "#efe3c8" })), m);
  const signMesh = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(w - 1, 7), 1.5),
    new THREE.MeshLambertMaterial({ map: signTex("sign" + sign, sign) }));
  signMesh.position.set(0, h + par - 0.85, hd + 0.1);
  const sm = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, y, z);
  b.add(signMesh.geometry, signMesh.material as THREE.Material, sm.clone().multiply(new THREE.Matrix4().makeTranslation(0, h + par - 0.85, hd + 0.1)));
  b.add(boxGeo(V(-0.6, 0, hd - 0.02), V(0.6, 2.2, hd + 0.06)), dark, m);
  b.add(boxGeo(V(-0.75, 2.2, hd), V(0.75, 2.36, hd + 0.14)), wood, m);
  for (const wx of [-hw * 0.55, hw * 0.55] as const) {
    b.add(boxGeo(V(wx - 0.55, 1.0, hd - 0.02), V(wx + 0.55, 2.0, hd + 0.06)), dark, m);
    b.add(boxGeo(V(wx - 0.65, 0.92, hd), V(wx + 0.65, 1.0, hd + 0.1)), wood, m);
    b.add(boxGeo(V(wx - 0.65, 2.0, hd), V(wx + 0.65, 2.08, hd + 0.1)), wood, m);
  }
  const postM = lam("edPost", () => ({ color: "#5a3b2a" }));
  for (const px of [-hw + 0.3, -hw / 3, hw / 3, hw - 0.3] as const) {
    b.add(boxGeo(V(px - 0.09, 0, hd + 1.6), V(px + 0.09, 2.6, hd + 1.78)), postM, m);
  }
  b.add(quad(V(-hw - 0.1, 2.75, hd + 0.1), V(hw + 0.1, 2.75, hd + 0.1), V(hw + 0.1, 2.45, hd + 1.9), V(-hw - 0.1, 2.45, hd + 1.9)), lam("edAwning", () => ({ color: "#c47a5c", side: THREE.DoubleSide })), m);
};

/** a telegraph pole with crossarm + 2 insulators (kept from the template for the
 *  contract; not used in this plaza). */
export const telegraphPole = (b: Batch, x: number, z: number, h = 7) => {
  if (inTheWay(x - 0.4, x + 0.4, 0, h, z - 0.4, z + 0.4, true)) return;
  const pole = lam("edPole", () => ({ color: "#5a3b2a" }));
  b.add(new THREE.CylinderGeometry(0.09, 0.13, h, 8), pole, new THREE.Matrix4().makeTranslation(x, h / 2, z));
  b.add(boxGeo(V(x - 1.1, h - 0.7, z - 0.08), V(x + 1.1, h - 0.5, z + 0.08)), pole);
  for (const s of [-1, 1] as const) {
    b.add(new THREE.CylinderGeometry(0.05, 0.05, 0.22, 6), lam("edIns", () => ({ color: "#e8e2d2" })),
      new THREE.Matrix4().makeTranslation(x + s * 0.95, h - 0.38, z));
  }
};
/** a barrel: staved cylinder + iron hoops */
export const barrel = (b: Batch, x: number, z: number, s = 1) => {
  if (inTheWay(x - 0.5 * s, x + 0.5 * s, 0, 1.1 * s, z - 0.5 * s, z + 0.5 * s, true)) return;
  const wood = lam("edBarrel", () => ({ color: "#8a6a44" }));
  const iron = ironMat();
  const m = new THREE.Matrix4().makeTranslation(x, 0, z);
  b.add(new THREE.CylinderGeometry(0.34 * s, 0.3 * s, 0.9 * s, 12), wood, m.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0.45 * s, 0)));
  for (const hy of [0.15, 0.75] as const) {
    b.add(new THREE.TorusGeometry(0.335 * s, 0.02 * s, 6, 16).rotateX(Math.PI / 2), iron,
      m.clone().multiply(new THREE.Matrix4().makeTranslation(0, hy * s, 0)));
  }
};

// ---------------- plaza textures (PBR wajib — warna datar DILARANG) ----------------
/** big cream paving tiles (ref f1/f6): 2x2 tiles per canvas, each tile its own
 *  warm cream shade, dark grout joints, speckles + a few pebbles + soft stains.
 *  One canvas repeat = 4 m (boxGeo tile=4) -> tiles are 2 m, like the reference. */
const plazaTileTex = () => ctex("plazaTile", 1024, 1024, (g, r) => {
  const shades = ["#e8dcc0", "#e2d4b4", "#efe4c8", "#dccfb0"];
  for (let ty = 0; ty < 2; ty++) for (let tx = 0; tx < 2; tx++) {
    g.fillStyle = shades[(ty * 2 + tx) % 4];
    g.fillRect(tx * 512, ty * 512, 512, 512);
    for (let i = 0; i < 260; i++) { // grain + speckle per tile
      g.fillStyle = r() < 0.5 ? "rgba(150,125,90,0.10)" : "rgba(255,245,220,0.12)";
      g.fillRect(tx * 512 + r() * 512, ty * 512 + r() * 512, 1 + r() * 3, 1 + r() * 2);
    }
    for (let i = 0; i < 8; i++) { // pebbles caught in the tile
      g.fillStyle = r() < 0.5 ? "rgba(120,100,70,0.35)" : "rgba(240,225,190,0.4)";
      g.beginPath(); g.arc(tx * 512 + r() * 512, ty * 512 + r() * 512, 2 + r() * 3, 0, Math.PI * 2); g.fill();
    }
    g.fillStyle = "rgba(140,110,70,0.07)"; // soft stain
    g.beginPath(); g.ellipse(tx * 512 + r() * 512, ty * 512 + r() * 512, 60 + r() * 90, 40 + r() * 60, r() * 3, 0, Math.PI * 2); g.fill();
  }
  g.fillStyle = "#8a7a5e"; // dark grout joints
  g.fillRect(0, 0, 1024, 12); g.fillRect(0, 512 - 6, 1024, 12); g.fillRect(0, 1012, 1024, 12);
  g.fillRect(0, 0, 12, 1024); g.fillRect(512 - 6, 0, 12, 1024); g.fillRect(1012, 0, 12, 1024);
  g.fillStyle = "rgba(255,245,220,0.25)";
  g.fillRect(0, 12, 1024, 2); g.fillRect(0, 512 + 6, 1024, 2); g.fillRect(12, 0, 2, 1024); g.fillRect(512 + 6, 0, 2, 1024);
});
/** cream concrete (ref f4/f5/f8): aggregate pebbles in many greys/browns, vertical
 *  panel seams, one horizontal joint, fine hairline cracks, soft stains.
 *  `key` gives each repeat its own cached texture (wall / dome / east panel). */
const concreteTex = (key: string) => ctex("concrete" + key, 1024, 1024, (g, r) => {
  g.fillStyle = "#ddd3bd"; g.fillRect(0, 0, 1024, 1024);
  const cols = ["#b8ab90", "#c9bda0", "#9a8f78", "#e5dcc6", "#8a7a66", "#cfc4a8"];
  for (let i = 0; i < 1500; i++) { // aggregate: small stones, varied colour
    g.fillStyle = cols[Math.floor(r() * cols.length)];
    g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 2 + r() * 5, 1.5 + r() * 4, r() * 3, 0, Math.PI * 2); g.fill();
  }
  for (let i = 0; i < 2600; i++) { // fine speckle
    g.fillStyle = r() < 0.5 ? "rgba(120,100,70,0.12)" : "rgba(255,245,220,0.10)";
    g.fillRect(r() * 1024, r() * 1024, 1 + r() * 2, 1 + r() * 2);
  }
  g.strokeStyle = "rgba(110,95,70,0.45)"; g.lineWidth = 3; // vertical panel seams
  for (const x of [128, 256, 384, 512, 640, 768, 896]) {
    g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 1024); g.stroke();
    g.strokeStyle = "rgba(255,245,220,0.20)"; g.lineWidth = 1;
    g.beginPath(); g.moveTo(x + 3, 0); g.lineTo(x + 3, 1024); g.stroke();
    g.strokeStyle = "rgba(110,95,70,0.45)"; g.lineWidth = 3;
  }
  g.beginPath(); g.moveTo(0, 512); g.lineTo(1024, 512); g.stroke(); // horizontal joint
  for (let i = 0; i < 9; i++) { // fine hairline cracks (the leak's cracks)
    let x = r() * 1024, y = r() * 700;
    g.strokeStyle = "rgba(90,75,55,0.4)"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 6; k++) { x += (r() - 0.5) * 26; y += 18 + r() * 30; g.lineTo(x, y); }
    g.stroke();
  }
  for (let i = 0; i < 10; i++) { // soft stains / water marks
    g.fillStyle = `rgba(120,95,60,${0.04 + r() * 0.05})`;
    g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 40 + r() * 110, 30 + r() * 80, r() * 3, 0, Math.PI * 2); g.fill();
  }
});
/** diamond-grid metal (ref f4/f5/f7: the walkway floor): dark steel + diagonal
 *  lattice both ways + a bright edge on each diamond. */
const gridTex = () => ctex("gridMetal", 512, 512, (g) => {
  g.fillStyle = "#6a6f75"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) { // steel speckle
    g.fillStyle = Math.random() < 0.5 ? "rgba(40,45,55,0.15)" : "rgba(220,225,235,0.10)";
    g.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }
  g.strokeStyle = "#33383e"; g.lineWidth = 7;
  for (let d = -512; d <= 1024; d += 42) {
    g.beginPath(); g.moveTo(d, 0); g.lineTo(d + 512, 512); g.stroke();
    g.beginPath(); g.moveTo(d + 512, 0); g.lineTo(d, 512); g.stroke();
  }
  g.strokeStyle = "rgba(230,235,245,0.28)"; g.lineWidth = 2;
  for (let d = -512; d <= 1024; d += 42) {
    g.beginPath(); g.moveTo(d + 4, 0); g.lineTo(d + 516, 512); g.stroke();
    g.beginPath(); g.moveTo(d + 516, 0); g.lineTo(d + 4, 512); g.stroke();
  }
});
/** cream plaster with soft vertical streaks + speckle (curved hall wall) */
const plasterTex = () => ctex("plasterCream", 512, 512, (g, r) => {
  g.fillStyle = "#f0e2c0"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 40; i++) {
    g.fillStyle = `rgba(180,150,100,${0.04 + r() * 0.05})`;
    g.fillRect(r() * 512, 0, 4 + r() * 14, 512);
  }
  for (let i = 0; i < 700; i++) {
    g.fillStyle = r() < 0.5 ? "rgba(150,125,90,0.08)" : "rgba(255,245,220,0.10)";
    g.fillRect(r() * 512, r() * 512, 1 + r() * 2, 1 + r() * 2);
  }
});
/** round window glass: pale blue with a white glint arc */
const glassTex = () => ctex("glassRound", 256, 256, (g) => {
  const gr = g.createRadialGradient(96, 80, 10, 128, 128, 128);
  gr.addColorStop(0, "#cfe4f2"); gr.addColorStop(0.6, "#9dbfd8"); gr.addColorStop(1, "#6f96b8");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = "rgba(255,255,255,0.75)"; g.lineWidth = 10; g.lineCap = "round";
  g.beginPath(); g.arc(128, 128, 88, Math.PI * 1.15, Math.PI * 1.5); g.stroke();
  g.strokeStyle = "rgba(255,255,255,0.35)"; g.lineWidth = 4;
  g.beginPath(); g.moveTo(128, 20); g.lineTo(128, 236); g.moveTo(20, 128); g.lineTo(236, 128); g.stroke();
});
/** COLA bottle (ref f3): orange glass + red label band with readable COLA text */
const colaTex = () => ctex("colaBottle", 256, 512, (g) => {
  const gr = g.createLinearGradient(0, 0, 256, 0);
  gr.addColorStop(0, "#c85a10"); gr.addColorStop(0.35, "#f08a30"); gr.addColorStop(0.5, "#ffc078"); gr.addColorStop(0.65, "#f08a30"); gr.addColorStop(1, "#c85a10");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 512);
  g.fillStyle = "#d8322a"; g.fillRect(0, 190, 256, 150); // label band
  g.fillStyle = "#f4f0e6"; g.fillRect(0, 190, 256, 10); g.fillRect(0, 330, 256, 10);
  g.fillStyle = "#ffffff"; g.textAlign = "center"; g.font = "900 64px Georgia, serif";
  g.fillText("COLA", 128, 292);
  g.fillStyle = "#a01818"; g.fillRect(0, 0, 256, 46); // cap
  g.fillStyle = "rgba(255,255,255,0.35)"; g.fillRect(36, 60, 18, 380); // glass highlight
});
/** wet concrete with glowing green bacteria (inside the mixer drum mouth) */
const wetConcreteTex = () => ctex("wetConcrete", 256, 256, (g, r) => {
  g.fillStyle = "#8a8578"; g.fillRect(0, 0, 256, 256);
  const cols = ["#6a6558", "#a39d8c", "#7a7568", "#b0aa9a"];
  for (let i = 0; i < 220; i++) {
    g.fillStyle = cols[Math.floor(r() * cols.length)];
    g.beginPath(); g.arc(r() * 256, r() * 256, 2 + r() * 5, 0, Math.PI * 2); g.fill();
  }
  for (let i = 0; i < 46; i++) { // bacteria: bright green rods
    g.fillStyle = "rgba(120,230,90,0.95)";
    g.save(); g.translate(r() * 256, r() * 256); g.rotate(r() * Math.PI);
    g.fillRect(-7, -2, 14, 4); g.restore();
  }
  g.fillStyle = "rgba(120,230,90,0.25)";
  for (let i = 0; i < 20; i++) { g.beginPath(); g.arc(r() * 256, r() * 256, 3 + r() * 8, 0, Math.PI * 2); g.fill(); }
});
/** brushed steel with a red paint band (mixer drum) */
const steelTex = () => ctex("steelDrum", 512, 512, (g, r) => {
  g.fillStyle = "#9aa0a8"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 300; i++) {
    g.fillStyle = r() < 0.5 ? "rgba(60,65,75,0.12)" : "rgba(230,235,245,0.12)";
    g.fillRect(r() * 512, r() * 512, 2 + r() * 8, 1);
  }
  g.fillStyle = "#b83a2a"; g.fillRect(0, 220, 512, 72); // red paint band
  g.fillStyle = "rgba(255,235,220,0.25)"; g.fillRect(0, 220, 512, 6);
  g.fillStyle = "rgba(60,20,15,0.35)"; g.fillRect(0, 286, 512, 6);
});

// ---------------- the water tower (the star) ----------------
// Group in LOCAL coords (origin = tower centre at ground); positioned at
// (-14,0,-14) by buildSelfHealing. East face = local +x (world x=-8).
// S5/S6/S9 chalk zone: the east panel is CLEAN concrete — no windows, no pipes,
// no protrusion in the central 4x3 m (y 1-4 m, z -16..-12) — the cast.ts chalk
// Fx cards sit flush on it. (b) The panel follows the wall curve (r=6.12, 0.12
// proud) so it never floats off the wall at its edges.
const TOWER = { x: -14, z: -14, r: 6, h: 16 };
const towerGroup = () => {
  const g = new THREE.Group();
  const walkway = new THREE.Group();
  const wallMat = lam("towerWall", () => ({ map: rep(concreteTex("Wall"), 6, 2) }));
  const domeMat = lam("towerDome", () => ({ map: rep(concreteTex("Dome"), 3, 1) }));
  const eastMat = lam("towerEast", () => ({ map: rep(concreteTex("East"), 1, 1), side: THREE.DoubleSide }));
  const gridMat = lam("towerGrid", () => ({ map: rep(gridTex(), 6, 6) }));
  const gridStepMat = lam("towerGridSteps", () => ({ map: rep(gridTex(), 2, 2) }));
  const teal = tealMat(), stone = plinthM(), iron = ironMat();
  // wall: slightly tapered cylinder, 48 segments (smooth, never faceted)
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(6, 6.2, 16, 48, 1), wallMat);
  wall.position.set(0, 8, 0); wall.castShadow = true; wall.receiveShadow = true;
  g.add(wall);
  // domed cap + finial
  const dome = new THREE.Mesh(new THREE.SphereGeometry(6, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2), domeMat);
  dome.scale.set(1, 0.5, 1); dome.position.set(0, 16, 0); dome.castShadow = true; dome.receiveShadow = true;
  g.add(dome);
  g.add(mergedMesh([
    [new THREE.CylinderGeometry(0.08, 0.08, 0.9, 8), TX(0, 19.3, 0)],
    [new THREE.SphereGeometry(0.2, 12, 8), TX(0, 19.85, 0)],
  ], iron));
  // EAST PANEL (towerWallEast): clean chalk surface, y 0.5..6.5, arc ~5.5 m wide
  const east = new THREE.Mesh(
    new THREE.CylinderGeometry(6.12, 6.12, 6, 24, 1, true, Math.PI / 2 - 0.45, 0.9), eastMat);
  east.position.set(0, 3.5, 0); east.castShadow = false; east.receiveShadow = true;
  g.add(east);
  // walkway ring at y=7: diamond-grid deck + teal fascia + railing + columns + stair
  const deck = new THREE.Mesh(new THREE.CylinderGeometry(7.4, 7.4, 0.18, 48), gridMat);
  deck.position.set(0, 7, 0); deck.castShadow = true; deck.receiveShadow = true;
  walkway.add(deck);
  const railParts: [THREE.BufferGeometry, THREE.Matrix4][] = [];
  for (let i = 0; i < 24; i++) { // railing posts
    const a = (i * Math.PI * 2) / 24;
    railParts.push([new THREE.CylinderGeometry(0.04, 0.04, 1.05, 6), TX(7.3 * Math.sin(a), 7.62, 7.3 * Math.cos(a))]);
  }
  for (const ry of [7.72, 8.12]) // two rails
    railParts.push([new THREE.TorusGeometry(7.3, 0.045, 6, 48).rotateX(Math.PI / 2), TX(0, ry, 0)]);
  railParts.push([new THREE.TorusGeometry(7.32, 0.14, 8, 48).rotateX(Math.PI / 2), TX(0, 6.95, 0)]); // teal fascia under the deck rim
  // stair handrail (south side, outer edge z=7.55 local): sloped bar + 3 posts
  railParts.push([new THREE.BoxGeometry(8.49, 0.06, 0.06),
    new THREE.Matrix4().makeRotationZ(2.269).setPosition(3.47, 4.75, 7.55)]);
  for (const [px, py] of [[5.5, 1.83], [3.5, 4.2], [1.5, 6.6]] as const)
    railParts.push([new THREE.BoxGeometry(0.06, 1.0, 0.06), TX(px, py, 7.55)]);
  walkway.add(mergedMesh(railParts, teal));
  const colParts: [THREE.BufferGeometry, THREE.Matrix4][] = [];
  for (let i = 0; i < 8; i++) { // support columns under the walkway (ref f6 colonnade)
    const a = (i * Math.PI) / 4;
    colParts.push([new THREE.CylinderGeometry(0.32, 0.36, 7, 10), TX(6.6 * Math.sin(a), 3.5, 6.6 * Math.cos(a))]);
  }
  walkway.add(mergedMesh(colParts, stone));
  const stepParts: [THREE.BufferGeometry, THREE.Matrix4][] = [];
  for (let i = 0; i < 14; i++) // steep stair, south side: ground (6.2,0) -> deck edge (0.74,7)
    stepParts.push([new THREE.BoxGeometry(0.45, 0.18, 1.2), TX(6.2 - i * 0.42, 0.5 * (i + 1) - 0.09, 7.0)]);
  walkway.add(mergedMesh(stepParts, gridStepMat));
  g.add(walkway);
  return { group: g, walkway, wallEast: east };
};

// ---------------- the blue hand pump (6,0,4) ----------------
// Real hand pump: concrete base, blue body + cap, spout with nozzle, pivoted
// lever handle. (ref f1/f6: blue pump beside the work table.)
const pumpGroup = () => {
  const g = new THREE.Group();
  const blue = lam("pumpBlue", () => ({ color: "#2f5f9e" }));
  const iron = ironMat();
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.35, 0.9), plinthM());
  base.position.set(0, 0.175, 0); base.castShadow = true; base.receiveShadow = true;
  g.add(base);
  g.add(mergedMesh([
    [new THREE.CylinderGeometry(0.16, 0.19, 1.15, 14), TX(0, 0.925, 0)],          // body
    [new THREE.SphereGeometry(0.17, 14, 10), TX(0, 1.5, 0)],                      // cap
    [new THREE.CylinderGeometry(0.09, 0.09, 0.6, 10).rotateZ(Math.PI / 2), TX(0.35, 1.25, 0)], // spout
    [new THREE.CylinderGeometry(0.07, 0.06, 0.15, 10), TX(0.62, 1.15, 0)],        // nozzle
  ], blue));
  g.add(mergedMesh([
    [new THREE.BoxGeometry(0.06, 0.9, 0.06), new THREE.Matrix4().makeRotationZ(0.5).setPosition(-0.22, 1.75, 0)], // lever
    [new THREE.CylinderGeometry(0.05, 0.05, 0.3, 8).rotateX(Math.PI / 2), TX(0, 1.35, 0)],                      // pivot
  ], iron));
  return g;
};

// ---------------- the concrete mixer (4,0,0) ----------------
// Real mixer: tilted steel drum (red band) with wet bacteria concrete visible
// in the mouth, A-frame + axle + 2 round wheels on the ground + tow bar.
const mixerGroup = () => {
  const g = new THREE.Group();
  const steel = lam("mixerSteel", () => ({ map: steelTex() }));
  const iron = ironMat();
  const tilt = -0.65, axis = V(Math.sin(-tilt), Math.cos(-tilt), 0).normalize(); // drum axis after rotZ(tilt)
  const drumParts: [THREE.BufferGeometry, THREE.Matrix4][] = [
    [new THREE.CylinderGeometry(0.55, 0.5, 0.9, 20), new THREE.Matrix4().makeRotationZ(tilt).setPosition(0, 0.95, 0)],
  ];
  // rim ring at the mouth, perpendicular to the drum axis
  const rimQ = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), axis);
  const rimM = new THREE.Matrix4().compose(V(axis.x * 0.45, 0.95 + axis.y * 0.45, 0), rimQ, V(1, 1, 1));
  drumParts.push([new THREE.TorusGeometry(0.5, 0.05, 8, 24), rimM]);
  g.add(mergedMesh(drumParts, steel));
  // wet concrete + green bacteria, just inside the mouth
  const wet = new THREE.Mesh(new THREE.CircleGeometry(0.48, 20),
    lam("wetConcrete", () => ({ map: wetConcreteTex() })));
  wet.position.set(axis.x * 0.37, 0.95 + axis.y * 0.37, 0);
  wet.quaternion.copy(rimQ); wet.castShadow = false; wet.receiveShadow = true;
  g.add(wet);
  const frameParts: [THREE.BufferGeometry, THREE.Matrix4][] = [
    [new THREE.CylinderGeometry(0.05, 0.05, 1.2, 8).rotateX(Math.PI / 2), TX(-0.1, 0.32, 0)], // axle
    [new THREE.BoxGeometry(1.3, 0.07, 0.07), new THREE.Matrix4().makeRotationZ(0.12).setPosition(-0.75, 0.45, 0)], // tow bar
    [new THREE.CylinderGeometry(0.04, 0.04, 0.3, 8).rotateX(Math.PI / 2), TX(-1.38, 0.53, 0)], // tow grip
  ];
  for (const s of [-1, 1] as const) { // A-legs + wheels + hubs, both sides
    frameParts.push([new THREE.BoxGeometry(0.08, 1.0, 0.08),
      new THREE.Matrix4().makeRotationZ(-0.25).setPosition(0, 0.62, s * 0.45)]);
    frameParts.push([new THREE.TorusGeometry(0.32, 0.07, 8, 20), TX(-0.1, 0.32, s * 0.58)]);
    frameParts.push([new THREE.CylinderGeometry(0.08, 0.08, 0.1, 8).rotateX(Math.PI / 2), TX(-0.1, 0.32, s * 0.58)]);
  }
  g.add(mergedMesh(frameParts, iron));
  return g;
};

// ---------------- the wooden work table (10,0,-2) ----------------
// Plank top + 4 legs, red toolbox + lid + handle, blue cup, COLA bottle with
// readable label, orange drill lying on the top. (S7: repairman + drill + cat.)
const workTableGroup = () => {
  const g = new THREE.Group();
  const wood = woodMat();
  const tableParts: [THREE.BufferGeometry, THREE.Matrix4][] = [
    [new THREE.BoxGeometry(1.8, 0.08, 0.9), TX(0, 0.78, 0)], // top
  ];
  for (const [lx, lz] of [[-0.8, -0.35], [0.8, -0.35], [-0.8, 0.35], [0.8, 0.35]] as const)
    tableParts.push([new THREE.BoxGeometry(0.09, 0.78, 0.09), TX(lx, 0.39, lz)]);
  g.add(mergedMesh(tableParts, wood));
  g.add(mergedMesh([
    [new THREE.BoxGeometry(0.55, 0.26, 0.28), TX(-0.45, 0.95, 0)],   // toolbox
    [new THREE.BoxGeometry(0.57, 0.06, 0.3), TX(-0.45, 1.1, 0)],     // lid
    [new THREE.BoxGeometry(0.2, 0.04, 0.04), TX(-0.45, 1.18, 0)],    // handle
  ], lam("toolRed", () => ({ color: "#b83a2a" }))));
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.06, 0.18, 12),
    lam("cupBlue", () => ({ color: "#2f5f9e" })));
  cup.position.set(0.5, 0.91, 0.2); cup.castShadow = true; g.add(cup);
  const cola = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.42, 14),
    lam("colaGlass", () => ({ map: colaTex() })));
  cola.position.set(0.15, 1.03, -0.25); cola.castShadow = true; g.add(cola);
  g.add(mergedMesh([
    [new THREE.BoxGeometry(0.3, 0.12, 0.1), TX(0.55, 0.88, -0.2)],   // drill body
    [new THREE.BoxGeometry(0.08, 0.16, 0.09), TX(0.48, 0.8, -0.2)], // grip
    [new THREE.CylinderGeometry(0.035, 0.035, 0.12, 8).rotateZ(Math.PI / 2), TX(0.74, 0.88, -0.2)], // chuck
  ], lam("drillOrange", () => ({ color: "#d06a2a" }))));
  return g;
};

// ---------------- the curved hall (20,0,-22) ----------------
// Ref f0/f3/f6: a curved colonnaded building — half-cylinder cream wall, columns,
// round balcony with railing, round windows with white rings, arched green door,
// TOWN HALL sign, Dutch flag on a pole beside it.
const curvedHall = (b: Batch) => {
  const plaster = lam("plasterCurve", () => ({ map: plasterTex(), side: THREE.DoubleSide }));
  const stone = plinthM(), teal = tealMat(), trim = trimM();
  const cx = 20, cz = -22;
  // curved south-facing wall (theta -90°..90° = the south half) + flat back wall
  b.add(new THREE.CylinderGeometry(4.5, 4.5, 7, 32, 1, true, -Math.PI / 2, Math.PI), plaster,
    TX(cx, 3.5, cz));
  b.add(quad(V(cx - 4.5, 0, cz), V(cx + 4.5, 0, cz), V(cx + 4.5, 7, cz), V(cx - 4.5, 7, cz)), plaster);
  // flattened domed roof (red tile, shared with the houses)
  b.add(new THREE.SphereGeometry(4.6, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), roofMat("#b83a2a"),
    new THREE.Matrix4().compose(V(cx, 7, cz), new THREE.Quaternion(), V(1, 0.55, 1)));
  // 5 columns along the arc front (ref f6 colonnade)
  for (const deg of [-60, -30, 0, 30, 60]) {
    const a = (deg * Math.PI) / 180;
    b.add(new THREE.CylinderGeometry(0.28, 0.32, 6, 10), stone,
      TX(cx + 5.3 * Math.sin(a), 3, cz + 5.3 * Math.cos(a)));
  }
  // round balcony: stone disc + teal railing ring + posts
  b.add(new THREE.CylinderGeometry(5.0, 5.0, 0.22, 32), stone, TX(cx, 3.6, cz));
  b.add(new THREE.TorusGeometry(5.0, 0.04, 6, 48).rotateX(Math.PI / 2), teal, TX(cx, 4.5, cz));
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI * 2) / 12;
    b.add(new THREE.CylinderGeometry(0.03, 0.03, 0.85, 6), teal,
      TX(cx + 5.0 * Math.sin(a), 4.07, cz + 5.0 * Math.cos(a)));
  }
  b.add(new THREE.CylinderGeometry(4.56, 4.56, 0.25, 32, 1, true), teal, TX(cx, 3.35, cz)); // teal trim band
  // 3 round windows with white rings + arched green door + step
  const glass = lam("glassRound", () => ({ map: glassTex() }));
  for (const deg of [-40, 0, 40]) {
    const a = (deg * Math.PI) / 180, wx = cx + 4.56 * Math.sin(a), wz = cz + 4.56 * Math.cos(a);
    const q = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), a);
    b.add(new THREE.CircleGeometry(0.55, 24), glass,
      new THREE.Matrix4().compose(V(wx, 4.9, wz), q, V(1, 1, 1)));
    b.add(new THREE.TorusGeometry(0.55, 0.06, 8, 24), trim,
      new THREE.Matrix4().compose(V(wx, 4.9, wz), q, V(1, 1, 1)));
  }
  const doorM = lam("doorGreen", () => ({ color: "#2f6a43" }));
  b.add(boxGeo(V(cx - 0.65, 0, cz + 4.5), V(cx + 0.65, 2.3, cz + 4.62)), doorM);
  b.add(new THREE.CircleGeometry(0.65, 16, 0, Math.PI), doorM,
    new THREE.Matrix4().compose(V(cx, 2.3, cz + 4.62), new THREE.Quaternion(), V(1, 1, 1)));
  b.add(boxGeo(V(cx - 0.85, 0, cz + 4.5), V(cx + 0.85, 0.18, cz + 5.1)), stone);
  // TOWN HALL sign above the door + Dutch flag pole beside the hall
  b.add(new THREE.PlaneGeometry(3.2, 0.8),
    lam("signTownHall", () => ({ map: signTex("signTownHall", "TOWN HALL") })),
    TX(cx, 3.1, cz + 4.66));
  b.add(new THREE.CylinderGeometry(0.06, 0.08, 6, 8), ironMat(), TX(cx + 4.8, 3, cz + 3.5));
  b.add(new THREE.PlaneGeometry(1.2, 0.8),
    lam("flagDutch", () => ({ map: flagTex(), side: THREE.DoubleSide })),
    TX(cx + 5.45, 5.5, cz + 3.5));
};

// ---------------- street furniture ----------------
/** a wooden bench: 3 seat slats + 2 back slats + iron sides (gated: never in front of the lens) */
const bench = (b: Batch, x: number, z: number, yaw: number) => {
  if (inTheWay(x - 1.1, x + 1.1, 0, 1.1, z - 0.6, z + 0.6, true)) return;
  const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, 0, z);
  const wood = woodMat(), iron = ironMat();
  for (const dz of [-0.14, 0, 0.14] as const)
    b.add(boxGeo(V(-0.9, 0.42, dz - 0.07), V(0.9, 0.48, dz + 0.07)), wood, m);
  for (const dy of [0.72, 0.92] as const)
    b.add(boxGeo(V(-0.9, dy, -0.26), V(0.9, dy + 0.14, -0.21)), wood, m);
  for (const s of [-1, 1] as const) {
    b.add(boxGeo(V(s * 0.8 - 0.03, 0, -0.25), V(s * 0.8 + 0.03, 0.45, 0.25)), iron, m);
    b.add(boxGeo(V(s * 0.8 - 0.03, 0.45, -0.26), V(s * 0.8 + 0.03, 1.0, -0.2)), iron, m);
  }
};
/** a street lamp: black pole + arm + head + warm glowing bulb (gated) */
const lampPost = (b: Batch, x: number, z: number) => {
  if (inTheWay(x - 0.5, x + 0.5, 0, 3.5, z - 0.5, z + 0.5, true)) return;
  const iron = ironMat();
  b.add(new THREE.CylinderGeometry(0.07, 0.1, 3.4, 8), iron, TX(x, 1.7, z));
  b.add(boxGeo(V(x + 0.0, 3.32, z - 0.03), V(x + 0.48, 3.38, z + 0.03)), iron);
  b.add(boxGeo(V(x + 0.32, 3.2, z - 0.1), V(x + 0.62, 3.32, z + 0.1)), iron);
  b.add(new THREE.SphereGeometry(0.1, 10, 8), lam("lampGlow", () => ({ color: "#ffd24a" })), TX(x + 0.47, 3.12, z));
};
/** IRON-BAR FENCE — S4 foreground (a): vertical bars + 2 rails, L-shaped so the
 *  camera can shoot the leaking tower THROUGH the bars from either side:
 *  - run A along z at x=-4.5 (z -17.5..-10.5): BETWEEN the S4 camera (east of
 *    the tower) and the east wall — the ref f2 framing;
 *  - run B along x at z=-6 (x -9..-4.5): the original brief's (-6,0,-6) spot,
 *    for a diagonal S4 camera from the north-east.
 *  Deliberately NOT gated by inTheWay: it is meant to stand in front of the
 *  lens in S4. Close-up cameras (S5/S8) sit 1.5-3 m from the wall, i.e. WEST
 *  of run A, so the bars never cross a chalk/drill close-up. */
const ironFence = (b: Batch) => {
  const iron = ironMat();
  const run = (alongZ: boolean, fixed: number, from: number, to: number) => {
    const len = to - from, n = Math.max(2, Math.round(len / 0.375));
    for (const ry of [0.55, 1.55]) {
      if (alongZ) b.add(boxGeo(V(fixed - 0.03, ry - 0.03, from), V(fixed + 0.03, ry + 0.03, to)), iron);
      else b.add(boxGeo(V(from, ry - 0.03, fixed - 0.03), V(to, ry + 0.03, fixed + 0.03)), iron);
    }
    for (let i = 0; i <= n; i++) {
      const p = from + (i * len) / n;
      if (alongZ) b.add(boxGeo(V(fixed - 0.025, 0, p - 0.025), V(fixed + 0.025, 1.7, p + 0.025)), iron);
      else b.add(boxGeo(V(p - 0.025, 0, fixed - 0.025), V(p + 0.025, 1.7, fixed + 0.025)), iron);
    }
    for (const p of [from, to]) {
      if (alongZ) b.add(boxGeo(V(fixed - 0.06, 0, p - 0.06), V(fixed + 0.06, 1.85, p + 0.06)), iron);
      else b.add(boxGeo(V(p - 0.06, 0, fixed - 0.06), V(p + 0.06, 1.85, fixed + 0.06)), iron);
    }
  };
  run(true, -4.5, -17.5, -10.5); // run A: east of the tower wall
  run(false, -6, -9, -4.5);      // run B: north-east return
};

// ---------------- Self-Healing Concrete (Video 74) ----------------
export type SelfHealingSet = {
  tower: THREE.Group; towerWallEast: THREE.Mesh; pump: THREE.Group;
  mixer: THREE.Group; workTable: THREE.Group; walkway: THREE.Group;
};

/** build the whole static plaza. Returns the hero pieces: the tower group, its
 *  clean east chalk wall, the pump, the mixer, the work table and the walkway.
 *  The tower / pump / mixer / work table are never gated — they ARE the set.
 *  Houses, trees, benches and lamps are gated by the sight lines (rays). */
export const buildSelfHealing = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []): SelfHealingSet => {
  const b = new Batch(), r = rng(74);
  sight = rays;
  void kit;

  // ---- base ground: grass everywhere, plaza slab raised 0.02-0.06 (no z-fight) ----
  b.add(boxGeo(V(-70, -0.5, -70), V(70, 0, 70), 4), lam("shGrass", () => ({ map: grassHD() })));
  b.add(boxGeo(V(-30, 0.02, -20), V(30, 0.06, 20), 4), lam("plazaTile", () => ({ map: plazaTileTex() })));
  // stone ring around the tower base (ref f6 paved base), top 0.12 > plaza 0.06
  b.add(new THREE.CylinderGeometry(7.6, 7.6, 0.12, 48), plinthM(), TX(TOWER.x, 0.06, TOWER.z));

  // ---- the water tower (never gated) ----
  const tower = towerGroup();
  tower.group.position.set(TOWER.x, 0, TOWER.z);
  root.add(tower.group);

  // ---- houses (10, HARUS BANYAK): north z=-25, east x=28, south z=25, west x=-28 ----
  // all h=5 (shared facade textures), variety from width / depth / style
  house(b, -25, -25, 0, 8, 7, 5, 0);
  house(b, -13, -25, 0, 8, 6, 5, 1);
  house(b, -1, -25, 0, 7, 8, 5, 2);
  house(b, 9, -25, 0, 7, 6, 5, 0);
  house(b, 28, -8, -Math.PI / 2, 8, 7, 5, 1);
  house(b, 28, 8, -Math.PI / 2, 7, 6, 5, 2);
  house(b, -18, 25, Math.PI, 8, 7, 5, 0);
  house(b, 6, 25, Math.PI, 7, 8, 5, 1);
  house(b, -28, -4, Math.PI / 2, 8, 6, 5, 2);
  house(b, -28, 12, Math.PI / 2, 7, 7, 5, 0);

  // ---- curved hall + columns + round balcony (20,0,-22) ----
  curvedHall(b);

  // ---- layered trees (7, HARUS BANYAK — never a ball on a stick) ----
  const TREES: [number, number, VegKind, number][] = [
    [-26, -18, "round", 5.5], [-22, 16, "fat", 6], [26, -16, "tall", 6.5],
    [24, 16, "round", 5], [-6, 18, "fat", 5.5], [14, 18, "tall", 6], [-24, -12, "round", 5],
  ];
  TREES.forEach(([x, z, k, h], i) => {
    const rad = vegRad(k, h);
    if (inTheWay(x - rad, x + rad, 0, h, z - rad, z + rad, true)) return;
    addVeg(b, k, x, 0, z, h, 300 + i);
  });
  // ---- bushes (14) + grass tufts (12) along the plaza edges ----
  const BUSHES: [number, number][] = [
    [-28, 18], [-20, 19], [-12, 19], [20, 19], [26, 2], [26, -14], [-28, -16],
    [-27, 6], [14, -19], [12, -19], [-18, -19], [8, 19], [-24, 17], [25, 17],
  ];
  BUSHES.forEach(([x, z], i) => {
    if (inTheWay(x - 0.9, x + 0.9, 0, 1.3, z - 0.9, z + 0.9, true)) return;
    addVeg(b, "bush", x, 0.06, z, 0.8 + r() * 0.5, 400 + i);
  });
  const TUFTS: [number, number][] = [
    [-25, 17], [-15, 18.5], [-5, 18.5], [5, 18.5], [15, 18.5], [22, 18.5],
    [-26, 2], [24, -2], [-27, -14], [27, -18], [-16, -19.5], [10, -19.5],
  ];
  TUFTS.forEach(([x, z], i) => {
    if (inTheWay(x - 0.5, x + 0.5, 0, 0.6, z - 0.5, z + 0.5, true)) return;
    addVeg(b, "bush", x, 0.06, z, 0.35 + r() * 0.2, 500 + i);
  });

  // ---- street furniture: benches (3), lamps (4), fence (S4), barrels, crates ----
  bench(b, -2, 14, Math.PI);
  bench(b, 16, 10, -Math.PI / 2);
  bench(b, -22, 6, Math.PI / 2);
  lampPost(b, -20, 10);
  lampPost(b, 20, -10);
  lampPost(b, 2, 16);
  lampPost(b, -24, -14);
  ironFence(b);
  barrel(b, 1.5, -3.5);
  barrel(b, 13, 0.5);
  b.build(root);

  // ---- hero props (never gated — they are the subjects) ----
  const pump = pumpGroup();
  pump.position.set(6, 0, 4);
  root.add(pump);
  const mixer = mixerGroup();
  mixer.position.set(4, 0, 0);
  root.add(mixer);
  const workTable = workTableGroup();
  workTable.position.set(10, 0, -2);
  root.add(workTable);
  sight = [];
  return { tower: tower.group, towerWallEast: tower.wallEast, pump, mixer, workTable, walkway: tower.walkway };
};

// ---------------- What Was In The Sand? (Video 75) ----------------
// Desert + stone well. Layout constants DUPLICATE story.ts (single source of
// truth there; build.ts follows the SHC pattern of local constants).
// - Well at (0,0): shaft r=1.15, floor y=-6.2, rim r=1.5 h=0.5; tripod apex
//   (0,2.8,0); rope down the shaft centre; wet patch on the EAST wall.
// - Ground: 800x800 sand plane WITH A HOLE at the well (ShapeGeometry) so
//   the shaft is one continuous hole — exterior and interior shots share it.
// - HARUS BANYAK: 8 dunes, 3 mesas, 24 rocks, 48 dry tufts, 8 FG props on
//   the S5 orbit ring (r=6.2 m, 1.8 m from the lens = parallax foreground).
export type DesertSet = { well: THREE.Group; tripod: THREE.Group; rope: THREE.Mesh; cans: THREE.Group };

const sandTex = () => ctex("sand75", 1024, 1024, (g, r) => {
  g.fillStyle = "#d8c49a"; g.fillRect(0, 0, 1024, 1024);
  // soft wind ripples: low-contrast wavy bands
  for (let i = 0; i < 26; i++) {
    const y = r() * 1024;
    g.strokeStyle = i % 2 ? "rgba(190,165,120,0.25)" : "rgba(232,214,170,0.25)";
    g.lineWidth = 8 + r() * 14; g.beginPath();
    for (let x = 0; x <= 1024; x += 32) g.lineTo(x, y + Math.sin(x * 0.01 + i) * 12);
    g.stroke();
  }
  // grain speckles + a few pebbles
  for (let i = 0; i < 5200; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? "rgba(160,135,95,0.5)" : "rgba(240,224,185,0.5)";
    g.fillRect(r() * 1024, r() * 1024, 2, 2);
  }
  for (let i = 0; i < 60; i++) {
    g.fillStyle = "rgba(140,118,82,0.6)";
    g.beginPath(); g.arc(r() * 1024, r() * 1024, 2 + r() * 4, 0, Math.PI * 2); g.fill();
  }
});
const dryGrassTex = () => ctex("dryGrass75", 256, 256, (g, r) => {
  g.clearRect(0, 0, 256, 256);
  // 7 dry blades fanning from the base, straw colours
  const cols = ["#c9a86a", "#b98d4e", "#d8bd85", "#a8823f"];
  for (let i = 0; i < 7; i++) {
    const x0 = 128 + (i - 3) * 10, lean = (i - 3) * 14 + (r() - 0.5) * 12;
    g.strokeStyle = cols[i % 4]; g.lineWidth = 4 + r() * 3; g.lineCap = "round";
    g.beginPath(); g.moveTo(x0, 256);
    g.quadraticCurveTo(x0 + lean * 0.4, 150, x0 + lean, 20 + r() * 40); g.stroke();
  }
});
const tinTex = () => ctex("tin75", 256, 256, (g, r) => {
  g.fillStyle = "#9aa0a8"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 40; i++) {
    g.strokeStyle = "rgba(200,205,212,0.35)"; g.lineWidth = 2;
    const x = r() * 256; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke();
  }
  for (let i = 0; i < 12; i++) {
    g.fillStyle = "rgba(138,90,52,0.55)";
    g.beginPath(); g.arc(r() * 256, r() * 256, 4 + r() * 10, 0, Math.PI * 2); g.fill();
  }
});
const sandMat = () => lam("sand75", () => ({ map: sandTex() }));
const sandDarkMat = () => lam("sandDark75", () => ({ map: sandTex(), color: "#b9a075" }));
const stoneDesertMat = () => lam("stoneDesert75", () => ({ map: stoneHD("stoneDesert75", ["#d8c49a", "#cbb287", "#e0cfa8", "#bfa87e"], "#a08a64") }));
const shaftMat = () => lam("shaft75", () => ({ map: stoneHD("shaft75", ["#c9b183", "#bfa87e", "#d8c49a", "#a88f66"], "#8a7a52"), side: THREE.BackSide }));
const floorMat = () => lam("shaftFloor75", () => ({ color: "#6a5638" }));
const woodDesertMat = () => lam("woodDesert75", () => ({ map: planksHD() }));
const tinMat = () => lam("tin75", () => ({ map: tinTex() }));
const rockMat = () => lam("rockDesert75", () => ({ color: "#b3a284" }));
const tuftMat = () => lam("tuft75", () => ({ map: dryGrassTex(), alphaTest: 0.5, side: THREE.DoubleSide }));

/** cylinder strut between two points, added to a batch */
const strut = (b: Batch, a: THREE.Vector3, b2: THREE.Vector3, radius: number, mat: THREE.Material) => {
  const dir = new THREE.Vector3().subVectors(b2, a);
  const len = dir.length();
  const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
  const m = new THREE.Matrix4().compose(new THREE.Vector3().addVectors(a, b2).multiplyScalar(0.5), quat, new THREE.Vector3(1, 1, 1));
  b.add(new THREE.CylinderGeometry(radius, radius, len, 8), mat, m);
};

export const buildDesert = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []): DesertSet => {
  const b = new Batch(), r = rng(75);
  sight = rays;
  void kit;

  // ---- base ground: 800x800 sand WITH A HOLE at the well (r=1.35) ----
  {
    const shape = new THREE.Shape();
    shape.moveTo(-400, -400); shape.lineTo(400, -400); shape.lineTo(400, 400); shape.lineTo(-400, 400); shape.closePath();
    const hole = new THREE.Path();
    hole.absarc(0, 0, 1.35, 0, Math.PI * 2, true);
    shape.holes.push(hole);
    const groundGeo = new THREE.ShapeGeometry(shape, 4);
    groundGeo.rotateX(-Math.PI / 2);
    const uv = groundGeo.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 12, uv.getY(i) / 12);
    b.add(groundGeo, sandMat());
  }
  // poking patch: slightly darker sand disc where Tambul pokes (S1/S2)
  {
    const disc = new THREE.CircleGeometry(1.4, 24);
    disc.rotateX(-Math.PI / 2);
    b.add(disc, sandDarkMat(), TX(1.9, 0.02, 2.6));
    // 5 tiny poke holes (dark dots)
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + 0.5, rr = 0.3 + (i % 3) * 0.25;
      const dot = new THREE.CircleGeometry(0.045, 8);
      dot.rotateX(-Math.PI / 2);
      b.add(dot, floorMat(), TX(1.9 + rr * Math.cos(a), 0.035, 2.6 + rr * Math.sin(a)));
    }
  }

  // ---- the well shaft (one continuous hole, exterior + interior share it) ----
  {
    const shaftGeo = new THREE.CylinderGeometry(1.15, 1.15, 6.7, 24, 1, true);
    shaftGeo.translate(0, -2.85, 0); // y -6.2 .. 0.5
    b.add(shaftGeo, shaftMat());
    const floorGeo = new THREE.CircleGeometry(1.15, 24);
    floorGeo.rotateX(-Math.PI / 2);
    b.add(floorGeo, floorMat(), TX(0, -6.2, 0));
    // (bercak basah di dinding timur digambar sebagai kartu Fx di cast.ts
    // S9 — mesh 3D dihapus: twoTone uShadeLift membuat mesh gelap tidak kontras)
    // stone rim: outer wall + top ring
    const rimGeo = new THREE.CylinderGeometry(1.5, 1.5, 0.5, 24, 1, true);
    rimGeo.translate(0, 0.25, 0);
    b.add(rimGeo, stoneDesertMat());
    const ringGeo = new THREE.RingGeometry(1.15, 1.5, 24);
    ringGeo.rotateX(-Math.PI / 2);
    b.add(ringGeo, stoneDesertMat(), TX(0, 0.5, 0));
    // rim stones (S6 foreground, south side)
    const rimStoneGeo = new THREE.DodecahedronGeometry(0.22, 0);
    b.add(rimStoneGeo, rockMat(), new THREE.Matrix4().compose(V(0.8, 0.55, 1.8), yawQ(0.4), V(1, 0.8, 1)));
    b.add(rimStoneGeo, rockMat(), new THREE.Matrix4().compose(V(-0.6, 0.55, 1.9), yawQ(1.2), V(1.2, 0.9, 1)));
  }

  // ---- dunes (8, HARUS BANYAK): big scaled sand domes, r=55-85 m ----
  const DUNES: [number, number, number, number, number][] = [
    // x, z, width, height, depth
    [-60, -40, 70, 12, 45], [55, -65, 80, 14, 50], [70, 30, 65, 10, 40],
    [-45, 70, 75, 13, 48], [10, -85, 85, 11, 55], [-85, 5, 60, 9, 38],
    [30, 80, 70, 12, 42], [85, -15, 55, 8, 35],
  ];
  for (const [x, z, w, h, d] of DUNES) {
    const g = new THREE.SphereGeometry(1, 20, 14);
    const m = new THREE.Matrix4().compose(V(x, -h * 0.55, z), yawQ(x * 0.01), V(w / 2, h, d / 2));
    b.add(g, sandMat(), m);
  }
  // ---- mesas (3): stacked strata boxes, 140-190 m ----
  const MESAS: [number, number, number][] = [[-150, -90, 1], [165, 60, 2], [40, 175, 3]];
  const mesaCols = ["#c9a86a", "#b98d4e", "#a8823f"];
  MESAS.forEach(([x, z, s], mi) => {
    const w = 42 - s * 4, d = 26 - s * 2;
    b.add(boxGeo(V(-w / 2, 0, -d / 2), V(w / 2, 9, d / 2), 6), lam("mesa" + mi + "a", () => ({ color: mesaCols[0] })), TX(x, 0, z));
    b.add(boxGeo(V(-w / 2 + 5, 9, -d / 2 + 4), V(w / 2 - 5, 15, d / 2 - 4), 6), lam("mesa" + mi + "b", () => ({ color: mesaCols[1] })), TX(x, 0, z));
    b.add(boxGeo(V(-w / 2 + 10, 15, -d / 2 + 7), V(w / 2 - 10, 19, d / 2 - 7), 6), lam("mesa" + mi + "c", () => ({ color: mesaCols[2] })), TX(x, 0, z));
  });

  // ---- rocks (24, HARUS BANYAK): r=8-45 m, gated by sight lines; the S5
  // orbit ring (7.5-8.5 m) is kept clear — FG props there are placed by hand.
  const rockGeo = new THREE.DodecahedronGeometry(1, 0);
  for (let i = 0; i < 24; i++) {
    const a = r() * Math.PI * 2, rad = 8 + r() * 37;
    const x = rad * Math.cos(a), z = rad * Math.sin(a);
    const s = 0.2 + r() * 1.0;
    if (rad > 7.5 && rad < 8.5) continue;
    if (Math.hypot(x - 2.4, z - 3.2) < 2) continue; // keep Tambul's patch clear
    if (inTheWay(x - s, x + s, 0, s * 1.2, z - s, z + s, true)) continue;
    const m = new THREE.Matrix4().compose(V(x, s * 0.35, z), yawQ(r() * 6.28), V(s, s * (0.7 + r() * 0.4), s));
    b.add(rockGeo, rockMat(), m);
  }
  // ---- dry grass tufts (48, HARUS BANYAK): crossed quads, r=3-50 m ----
  const tuftQuad = (x: number, z: number, h: number, yaw: number) => {
    const w = h * 0.7;
    const q1 = quad(V(x - w / 2, 0, z), V(x + w / 2, 0, z), V(x + w / 2, h, z), V(x - w / 2, h, z));
    const q2 = quad(V(x, 0, z - w / 2), V(x, 0, z + w / 2), V(x, h, z + w / 2), V(x, h, z - w / 2));
    void yaw;
    b.add(q1, tuftMat());
    b.add(q2, tuftMat());
  };
  for (let i = 0; i < 48; i++) {
    const a = r() * Math.PI * 2, rad = 3 + r() * 47;
    const x = rad * Math.cos(a), z = rad * Math.sin(a);
    if (Math.hypot(x - 2.4, z - 3.2) < 1.5) continue;
    if (Math.hypot(x, z) < 2.2) continue; // keep the rim clear
    if (inTheWay(x - 0.4, x + 0.4, 0, 0.6, z - 0.4, z + 0.4, true)) continue;
    tuftQuad(x, z, 0.35 + r() * 0.25, r() * 6.28);
  }
  // ---- explicit foreground props (NOT gated — they ARE the FG layer) ----
  // S1 FG: rock + tufts 2.1 m from the low-angle lens (2.4,0,6.3 / 7.0).
  // QA still S1 v1: batu 0,5 m di 1,5 m dari lensa mengisi 1/3 frame bawah
  // seperti lempengan — diperkecil + dimundurkan.
  {
    const m = new THREE.Matrix4().compose(V(2.4, 0.1, 6.3), yawQ(0.7), V(0.35, 0.28, 0.35));
    b.add(rockGeo, rockMat(), m);
    tuftQuad(2.0, 7.0, 0.5, 0.5);
    tuftQuad(2.8, 6.6, 0.45, 1.2);
  }
  // S2 FG: tufts along the tracking path
  tuftQuad(2.0, 4.6, 0.5, 0.3);
  tuftQuad(1.6, 4.3, 0.45, 1.0);
  // S5 FG ring (r=6.2 m, 1.8 m from the orbit lens): rock / tuft / shovel
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.2, x = 6.2 * Math.cos(a), z = 6.2 * Math.sin(a);
    if (i % 3 === 0) {
      const m = new THREE.Matrix4().compose(V(x, 0.2, z), yawQ(a), V(0.55, 0.45, 0.55));
      b.add(rockGeo, rockMat(), m);
    } else if (i % 3 === 1) {
      tuftQuad(x, z, 0.55, a);
    }
  }
  // S7 FG: rock near the captain's sight line
  {
    const m = new THREE.Matrix4().compose(V(5.4, 0.2, 1.9), yawQ(0.9), V(0.6, 0.5, 0.6));
    b.add(rockGeo, rockMat(), m);
  }
  b.build(root);

  // ---- hero props (never gated — they are the subjects) ----
  // well group: tripod + rope (the rim/shaft are batched above)
  const well = new THREE.Group();
  // tripod: 3 wooden legs + apex joint
  const tripod = new THREE.Group();
  {
    const legA = V(1.5, 0, 1.0), legB = V(-1.5, 0, 1.0), legC = V(0, 0, -1.8), apex = V(0, 2.8, 0);
    const parts: [THREE.BufferGeometry, THREE.Matrix4][] = [];
    for (const foot of [legA, legB, legC]) {
      const dir = new THREE.Vector3().subVectors(apex, foot);
      const len = dir.length();
      const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
      const m = new THREE.Matrix4().compose(new THREE.Vector3().addVectors(foot, apex).multiplyScalar(0.5), quat, new THREE.Vector3(1, 1, 1));
      parts.push([new THREE.CylinderGeometry(0.07, 0.07, len, 8), m]);
    }
    const legs = mergedMesh(parts, woodDesertMat());
    tripod.add(legs);
    const joint = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 8), woodDesertMat());
    joint.position.set(0, 2.8, 0); joint.castShadow = true;
    tripod.add(joint);
  }
  well.add(tripod);
  // rope: apex down the shaft centre to the floor (static; the can slides on it)
  const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 8.8, 6), lam("rope75", () => ({ color: "#8a6a3a" })));
  rope.position.set(0, -1.6, 0); rope.castShadow = true;
  well.add(rope);
  root.add(well);
  // tin cans + metal cups + rope coil at the west rim (-2.2, 1.8)
  const cans = new THREE.Group();
  {
    const canGeo = new THREE.CylinderGeometry(0.09, 0.09, 0.14, 12);
    const cupGeo = new THREE.CylinderGeometry(0.06, 0.05, 0.09, 12);
    const spots: [number, number, number][] = [[-2.2, 0.07, 1.8], [-1.95, 0.07, 2.05], [-2.45, 0.07, 2.0]];
    for (const [x, y, z] of spots) {
      const c = new THREE.Mesh(canGeo, tinMat());
      c.position.set(x, y, z); c.castShadow = true; c.receiveShadow = true;
      cans.add(c);
    }
    for (const [x, z] of [[-2.1, 1.55], [-2.35, 1.6]] as const) {
      const c = new THREE.Mesh(cupGeo, tinMat());
      c.position.set(x, 0.045, z); c.castShadow = true;
      cans.add(c);
    }
    const coil = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.05, 8, 20), lam("ropeCoil75", () => ({ color: "#8a6a3a" })));
    coil.rotation.x = -Math.PI / 2; coil.position.set(-2.6, 0.05, 1.5); coil.castShadow = true;
    cans.add(coil);
  }
  root.add(cans);
  // stone pile the captain picks from (3.4, -2.2): 6 small rocks
  {
    const pile = new THREE.Group();
    for (let i = 0; i < 6; i++) {
      const s = 0.12 + r() * 0.1;
      const m = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), rockMat());
      m.position.set(3.4 + (r() - 0.5) * 0.5, s * 0.5, -2.2 + (r() - 0.5) * 0.5);
      m.rotation.set(r() * 3, r() * 3, r() * 3);
      m.castShadow = true; m.receiveShadow = true;
      pile.add(m);
    }
    root.add(pile);
  }
  // shovels stuck in the sand (3): handle + blade, tilted
  {
    const shovelSpots: [number, number, number][] = [[4.0, 2.0, 0.5], [-3.5, 3.0, -0.4], [1.0, -4.3, 0.7]];
    for (const [x, z, lean] of shovelSpots) {
      const g = new THREE.Group();
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.3, 6), woodDesertMat());
      handle.position.y = 0.65; handle.rotation.z = lean; handle.castShadow = true;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.3, 0.03), tinMat());
      blade.position.set(-Math.sin(lean) * 0.65, 0.08, 0); blade.rotation.z = lean; blade.castShadow = true;
      g.add(handle, blade);
      g.position.set(x, 0, z);
      root.add(g);
    }
  }
  sight = [];
  return { well, tripod, rope, cans };
};
