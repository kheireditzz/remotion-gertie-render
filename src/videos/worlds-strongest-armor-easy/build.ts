// Static scenery for Video 84 "World's Strongest Armor" — ONE Ming dynasty
// palace courtyard (the whole video plays here): main hall with red brick
// walls + curved green tile roof (z=-14), side wings, south gate + wall
// (z=+12, doors swing open in S4), stone road + plaza, red lanterns, stone
// lions, layered trees (never a ball on a stick), blade grass tufts, bushes,
// rocks, puff clouds (world.ts). HARUS BANYAK: 3 halls, ~14 trees, ~20
// bushes, ~12 rocks, ~130 grass tufts, 8 lanterns, 2 lions.
// Textures are procedural PBR (brick, roof tiles, stone, cobble) — flat colour
// is forbidden. Merged batches (one mesh per material).
// Reuses the template's Batch / lam / quad / boxGeo / addVeg / addGrassTuft
// helpers and the sight-line culler (nothing may block a camera ray).
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { D0 } from "./story";
import { brick, rng, ctex, facadeHD, roofHD, stoneHD, cobbleHD, grass, gravel, plaster } from "./paint";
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

// ---------------- cartoon vegetation ----------------
type VegKind = "round" | "fat" | "tall" | "cone" | "bush" | "hedge";
const LEAF = ["#5aa83c", "#4c9a37", "#69b545", "#55a243", "#3f8f3c"];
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
  }
};

// ---------------- real grass blades ----------------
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

// ---------------- Ming palace pieces ----------------
const brickM = () => lam("palBrick", () => ({ map: brick() }));
const roofGreenM = () => lam("palRoofGreen", () => ({ map: roofHD("#2f6a43") }));
const roofGoldM = () => lam("palRoofGold", () => ({ map: roofHD("#c9a24e") }));
const woodRedM = () => lam("palWoodRed", () => ({ color: "#a33327" }));
const woodDarkM = () => lam("palWoodDark", () => ({ color: "#5a3a22" }));
const stoneM = () => lam("palStone", () => ({ map: stoneHD() }));
const goldM = () => lam("palGold", () => ({ color: "#c9a24e" }));
const plasterM = () => lam("palPlaster", () => ({ map: plaster() }));

/** curved Ming roof: two slopes + gable triangles + upturned eave corners +
 *  gold ridge ornaments. Ridge along local x at (0, wallH + rh, 0). */
const mingRoof = (b: Batch, m: THREE.Matrix4, w: number, d: number, wallH: number, rh: number, o = 0.8) => {
  const roof = roofGreenM(), gold = goldM();
  const hw = w / 2, hd = d / 2, ridgeY = wallH + rh;
  const M = (geo: THREE.BufferGeometry, mat: THREE.Material, mm?: THREE.Matrix4) =>
    b.add(geo, mat, mm ? m.clone().multiply(mm) : m);
  // front slope (faces +z): eave line y=wallH at z=hd+o, ridge y=ridgeY at z=0
  M(quad(V(-hw - o, wallH, hd + o), V(hw + o, wallH, hd + o), V(hw + o, ridgeY, 0), V(-hw - o, ridgeY, 0), 8, 2), roof);
  // back slope
  M(quad(V(hw + o, wallH, -hd - o), V(-hw - o, wallH, -hd - o), V(-hw - o, ridgeY, 0), V(hw + o, ridgeY, 0), 8, 2), roof);
  // gable triangles (plaster)
  M(tri(V(-hw, wallH, -hd), V(-hw, wallH, hd), V(-hw, ridgeY, 0)), plasterM());
  M(tri(V(hw, wallH, hd), V(hw, wallH, -hd), V(hw, ridgeY, 0)), plasterM());
  // upturned eave corners: small quads kicked up at the 4 eave ends
  const up = 0.55;
  for (const sx of [-1, 1] as const) {
    for (const sz of [-1, 1] as const) {
      const ex = sx * (hw + o), ez = sz * (hd + o);
      M(quad(
        V(ex - sx * 1.1, wallH, ez), V(ex, wallH, ez - sz * 0.0),
        V(ex, wallH + up, ez - sz * 0.9), V(ex - sx * 1.1, wallH + up * 0.7, ez - sz * 0.9),
      ), roof);
    }
  }
  // ridge beam + gold end ornaments (fish-tail finials)
  M(boxGeo(V(-hw - o, ridgeY - 0.08, -0.18), V(hw + o, ridgeY + 0.12, 0.18)), gold);
  for (const sx of [-1, 1] as const) {
    M(new THREE.SphereGeometry(0.28, 10, 8), gold,
      new THREE.Matrix4().makeTranslation(sx * (hw + o + 0.1), ridgeY + 0.3, 0));
    M(new THREE.CylinderGeometry(0.06, 0.1, 0.7, 8), gold,
      new THREE.Matrix4().makeTranslation(sx * (hw + o + 0.1), ridgeY + 0.55, 0));
  }
};

/** a Ming hall: red brick walls on a white stone plinth, red columns along the
 *  front, double red doors with gold studs, lattice windows, curved tile roof.
 *  Front faces local +z. Left out if it blocks a shot. */
const hall = (b: Batch, x: number, z: number, yaw: number, w: number, d: number, wallH: number) => {
  const across = Math.abs(Math.sin(yaw)) > 0.5, hx = (across ? d : w) / 2 + 1.2, hz = (across ? w : d) / 2 + 1.2;
  if (inTheWay(x - hx, x + hx, 0, wallH + d * 0.45 + 1.2, z - hz, z + hz)) return;
  const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, 0, z);
  const hw = w / 2, hd = d / 2, rh = d * 0.45;
  const M = (geo: THREE.BufferGeometry, mat: THREE.Material, mm?: THREE.Matrix4) =>
    b.add(geo, mat, mm ? m.clone().multiply(mm) : m);
  // plinth + walls + steps
  M(boxGeo(V(-hw - 0.3, 0, -hd - 0.3), V(hw + 0.3, 0.5, hd + 0.3), 6), stoneM());
  M(boxGeo(V(-hw, 0.5, -hd), V(hw, 0.5 + wallH, hd), 4), brickM());
  // front steps (3 stone steps, full width of the door bay)
  for (let i = 0; i < 3; i++) {
    M(boxGeo(V(-2.2, 0.12 * i, hd + 0.3 + 0.35 * (2 - i)), V(2.2, 0.12 * (i + 1), hd + 0.3 + 0.35 * (3 - i))), stoneM());
  }
  // red columns along the front (local +z face)
  const colM = woodRedM();
  for (let i = 0; i <= 6; i++) {
    const cx = -hw + 0.6 + (i * (w - 1.2)) / 6;
    if (Math.abs(cx) < 1.9) continue; // door bay stays open
    M(new THREE.CylinderGeometry(0.22, 0.26, wallH, 10).translate(0, 0.5 + wallH / 2, 0), colM,
      new THREE.Matrix4().makeTranslation(cx, 0, hd + 0.15));
  }
  // double red doors with gold studs (centre bay)
  M(boxGeo(V(-1.5, 0.5, hd - 0.05), V(1.5, 0.5 + 3.6, hd + 0.12)), woodRedM());
  M(boxGeo(V(-0.08, 0.5, hd + 0.1), V(0.08, 0.5 + 3.6, hd + 0.16)), goldM());
  for (let r = 0; r < 4; r++) for (const sx of [-1, 1] as const) {
    M(new THREE.SphereGeometry(0.09, 8, 6), goldM(),
      new THREE.Matrix4().makeTranslation(sx * 0.85, 1.1 + r * 0.7, hd + 0.14));
  }
  // lattice windows (dark inset + gold lattice bars)
  for (const wx of [-hw + 2.2, -hw + 5.2, hw - 5.2, hw - 2.2]) {
    M(boxGeo(V(wx - 0.8, 1.8, hd - 0.02), V(wx + 0.8, 3.4, hd + 0.06)), woodDarkM());
    M(boxGeo(V(wx - 0.05, 1.8, hd + 0.05), V(wx + 0.05, 3.4, hd + 0.08)), goldM());
    M(boxGeo(V(wx - 0.8, 2.55, hd + 0.05), V(wx + 0.8, 2.65, hd + 0.08)), goldM());
  }
  // curved tile roof
  mingRoof(b, m, w, d, 0.5 + wallH, rh);
  void D0; void facadeHD;
};

/** stone lion flanking the hall steps: plinth + seated body + maned head. */
const stoneLion = (b: Batch, x: number, z: number, yaw: number) => {
  if (inTheWay(x - 0.8, x + 0.8, 0, 1.6, z - 0.8, z + 0.8, true)) return;
  const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, 0, z);
  const stone = stoneM();
  const M = (geo: THREE.BufferGeometry, mat: THREE.Material, mm: THREE.Matrix4) => b.add(geo, mat, m.clone().multiply(mm));
  M(boxGeo(V(-0.55, 0, -0.55), V(0.55, 0.3, 0.55)), stone, new THREE.Matrix4());
  M(new THREE.SphereGeometry(0.5, 12, 10), stone,
    new THREE.Matrix4().compose(V(0, 0.75, 0), new THREE.Quaternion(), V(1, 0.95, 1.25)));
  M(new THREE.SphereGeometry(0.34, 12, 10), stone,
    new THREE.Matrix4().compose(V(0, 1.35, 0.35), new THREE.Quaternion(), V(1, 1, 1)));
  // mane ring: small lobes around the head
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    M(new THREE.SphereGeometry(0.13, 8, 6), stone,
      new THREE.Matrix4().makeTranslation(Math.cos(a) * 0.32, 1.35 + Math.sin(a) * 0.32, 0.35));
  }
  // front paws
  for (const sx of [-1, 1] as const) {
    M(boxGeo(V(sx * 0.28 - 0.14, 0.3, 0.45), V(sx * 0.28 + 0.14, 0.62, 0.75)), stone, new THREE.Matrix4());
  }
};

/** red paper lantern on a dark post: glowing red cylinder + gold caps + tassel. */
const lanternPost = (b: Batch, x: number, z: number) => {
  if (inTheWay(x - 0.5, x + 0.5, 0, 3.4, z - 0.5, z + 0.5, true)) return;
  const post = lam("palPost", () => ({ color: "#2a2a30" }));
  const red = lam("palLantern", () => ({ color: "#c8322a" }));
  const gold = goldM();
  const M = (geo: THREE.BufferGeometry, mat: THREE.Material, mm: THREE.Matrix4) => b.add(geo, mat, mm);
  M(new THREE.CylinderGeometry(0.06, 0.09, 3.2, 8).translate(0, 1.6, 0), post, new THREE.Matrix4().makeTranslation(x, 0, z));
  M(new THREE.SphereGeometry(0.09, 8, 6), gold, new THREE.Matrix4().makeTranslation(x, 3.25, z));
  // lantern body: squashed sphere, red, hanging from a short arm
  M(new THREE.CylinderGeometry(0.04, 0.04, 0.5, 6).rotateZ(Math.PI / 2), post,
    new THREE.Matrix4().makeTranslation(x, 3.05, z));
  M(new THREE.SphereGeometry(0.32, 12, 10), red,
    new THREE.Matrix4().compose(V(x, 2.75, z), new THREE.Quaternion(), V(1, 1.25, 1)));
  M(new THREE.CylinderGeometry(0.1, 0.12, 0.08, 8), gold, new THREE.Matrix4().makeTranslation(x, 3.12, z));
  M(new THREE.CylinderGeometry(0.1, 0.12, 0.08, 8), gold, new THREE.Matrix4().makeTranslation(x, 2.38, z));
  M(new THREE.CylinderGeometry(0.02, 0.02, 0.35, 6), gold, new THREE.Matrix4().makeTranslation(x, 2.2, z));
};

/** south gate: brick wall + two towers + tile roof over the opening + two
 *  wooden doors as separate Groups (world.ts swings them open in S4). */
const gateGroup = (root: THREE.Object3D, b: Batch): { left: THREE.Group; right: THREE.Group } => {
  const gz = 12, brick = brickM(), stone = stoneM(), wood = woodDarkM(), gold = goldM();
  // wall segments (opening x -2..2)
  b.add(boxGeo(V(-12, 0, gz - 0.4), V(-2, 4, gz + 0.4), 4), brick);
  b.add(boxGeo(V(2, 0, gz - 0.4), V(12, 4, gz + 0.4), 4), brick);
  // wall cap (stone coping)
  b.add(boxGeo(V(-12, 4, gz - 0.5), V(-2, 4.35, gz + 0.5)), stone);
  b.add(boxGeo(V(2, 4, gz - 0.5), V(12, 4.35, gz + 0.5)), stone);
  // gate towers flanking the opening
  for (const sx of [-1, 1] as const) {
    const tx0 = sx * 3.4, tx1 = sx * 2.0;
    b.add(boxGeo(V(Math.min(tx0, tx1), 0, gz - 0.7), V(Math.max(tx0, tx1), 5.5, gz + 0.7), 3), brick);
    b.add(boxGeo(V(Math.min(tx0, tx1) - 0.2, 5.5, gz - 0.9), V(Math.max(tx0, tx1) + 0.2, 5.8, gz + 0.9)), stone);
  }
  // gatehouse roof over the opening (green tiles, small)
  const gm = new THREE.Matrix4().makeTranslation(0, 0, gz);
  mingRoof(b, gm, 7.6, 2.4, 5.8, 1.1, 0.5);
  // lintel beam + gold studs above the doors
  b.add(boxGeo(V(-2, 3.4, gz - 0.5), V(2, 3.9, gz + 0.5)), wood);
  for (let i = 0; i < 5; i++) {
    b.add(new THREE.SphereGeometry(0.09, 8, 6), gold,
      new THREE.Matrix4().makeTranslation(-1.6 + i * 0.8, 3.65, gz + 0.52));
  }
  // doors: two groups, hinge pivots at x=∓2, panels 2 m wide x 3.4 high
  const doorM = lam("palGateDoor", () => ({ map: woodDarkM().map ?? null, color: "#6a4a2a" }));
  const mkDoor = (hingeX: number, dir: number): THREE.Group => {
    const g = new THREE.Group();
    const x0 = Math.min(0, dir * 2), x1 = Math.max(0, dir * 2);
    const panel = new THREE.Mesh(boxGeo(V(x0, 0, -0.08), V(x1, 3.4, 0.08)), doorM);
    panel.castShadow = true; panel.receiveShadow = true;
    g.add(panel);
    // iron bands + studs on the door face
    for (const yy of [0.7, 1.7, 2.7]) {
      const band = new THREE.Mesh(boxGeo(V(x0, yy, -0.1), V(x1, yy + 0.12, 0.1)), lam("palIron", () => ({ color: "#3a3a44" })));
      g.add(band);
    }
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      const stud = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), gold);
      stud.position.set(dir * (0.4 + c * 0.6), 0.5 + r * 1.1, 0.12);
      g.add(stud);
    }
    g.position.set(hingeX, 0, gz);
    root.add(g);
    return g;
  };
  const left = mkDoor(-2, 1);
  const right = mkDoor(2, -1);
  return { left, right };
};

export type PalaceSet = {
  gateLeft: THREE.Group; gateRight: THREE.Group;
  grassMats: THREE.MeshLambertMaterial[]; // real-grass blade materials (uTime wind sway, world.ts)
};

/** build the whole static Ming palace courtyard. Returns the per-frame
 *  animated pieces: the two gate doors (world.ts swings them open in S4). */
export const buildPalace = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []): PalaceSet => {
  const b = new Batch(), r = rng(84);
  sight = rays;
  void kit;
  const grassM = lam("palGrass", () => ({ map: grass() }));
  const paveM = lam("palPave", () => ({ map: stoneHD() }));
  const roadM = lam("palRoad", () => ({ map: cobbleHD() }));
  const dirtM = lam("palDirt", () => ({ map: gravel() }));

  // ---- ground: grass everywhere + raised plaza + stone road (no z-fight) ----
  b.add(boxGeo(V(-30, -0.5, -26), V(30, 0, 20), 12), grassM);
  b.add(boxGeo(V(-9, 0, -10), V(9, 0.06, 11), 10), paveM); // plaza slab
  b.add(boxGeo(V(-2.2, 0.06, -11), V(2.2, 0.12, 12), 4), roadM); // stone road
  b.add(boxGeo(V(-9, 0.06, 11), V(9, 0.1, 12.5), 4), paveM); // gate apron

  // ---- main hall + side wings (HARUS BANYAK: 3 halls, not one) ----
  hall(b, 0, -13, 0, 24, 4, 5);          // main hall, facade z=-11
  hall(b, -17, -9, 0.12, 10, 5, 3.5);    // west wing
  hall(b, 17, -9, -0.12, 10, 5, 3.5);    // east wing

  // ---- stone lions flanking the hall steps ----
  stoneLion(b, -3.2, -9.3, 0.3);
  stoneLion(b, 3.2, -9.3, -0.3);

  // ---- red lanterns along the road (x ±4, clear of every camera ray) ----
  for (const [lx, lz] of [[-4, -6], [4, -6], [-4, -2], [4, -2], [-4, 6], [4, 6], [-4, 10], [4, 10]] as const) {
    lanternPost(b, lx, lz);
  }

  // ---- trees + bushes + rocks (HARUS BANYAK) ----
  const treeSpots: [number, number, VegKind, number][] = [
    [14, -14, "fat", 6], [-15, -12, "round", 5.5], [18, -4, "tall", 7], [-19, 2, "fat", 6.5],
    [16, 8, "round", 5], [-17, 9, "tall", 6], [12, -18, "fat", 6], [-12, -17, "round", 5.5],
    [20, -12, "tall", 7.5], [-20, -10, "fat", 6], [9, -20, "round", 5], [-9, -19, "tall", 6.5],
    [22, 4, "fat", 6], [-22, 6, "round", 5.5], [24, -6, "cone", 5], [-24, -4, "cone", 5.5],
  ];
  for (let i = 0; i < treeSpots.length; i++) {
    const [x, z, k, h] = treeSpots[i];
    const rad = vegRad(k, h);
    if (inTheWay(x - rad, x + rad, 0, h, z - rad, z + rad, true)) continue;
    addVeg(b, k, x, 0, z, h, 800 + i);
  }
  for (let i = 0; i < 20; i++) {
    const x = -26 + r() * 52, z = (r() < 0.5 ? -1 : 1) * (11 + r() * 9) - (r() < 0.5 ? 2 : 0);
    if (x > -9 && x < 9 && z > -10 && z < 12) continue; // plaza/road
    const h = 0.7 + r() * 0.7;
    if (inTheWay(x - 0.7, x + 0.7, 0, h, z - 0.7, z + 0.7, true)) continue;
    addVeg(b, "bush", x, 0.06, z, h, 1000 + i);
  }
  const rockM = lam("palRock", () => ({ color: "#8a7a68" }));
  for (let i = 0; i < 12; i++) {
    const x = -24 + r() * 48, z = (r() < 0.5 ? -1 : 1) * (11 + r() * 9);
    if (x > -9 && x < 9 && z > -10 && z < 12) continue;
    const s = 0.4 + r() * 1.0;
    if (inTheWay(x - s, x + s, 0, s, z - s, z + s, true)) continue;
    b.add(new THREE.SphereGeometry(1, 9, 7), rockM,
      new THREE.Matrix4().compose(V(x, s * 0.25, z), new THREE.Quaternion(), V(s, s * 0.6, s)));
  }

  // ---- REAL GRASS tufts (bilah 3D) on the green strips around the plaza ----
  {
    const patches: [number, number, number, number, number][] = [
      [-29, -9, -24, 18, 45],
      [9, 29, -24, 18, 45],
      [-29, 29, -24, -11, 25],
      [-29, 29, 12, 18, 15],
    ];
    let placed = 0;
    for (const [x0, x1, z0, z1, count] of patches) {
      for (let i = 0; i < count; i++) {
        const x = x0 + r() * (x1 - x0), z = z0 + r() * (z1 - z0);
        if (x > -9 && x < 9 && z > -10 && z < 12) continue; // plaza slab
        if (inTheWay(x - 0.3, x + 0.3, 0, 0.5, z - 0.3, z + 0.3)) continue;
        addGrassTuft(b, x, z, x * 131.7 + z * 57.3 + placed * 17.1);
        placed++;
      }
    }
  }

  b.build(root);
  // ---- south gate (doors animated by world.ts) ----
  const { left: gateLeft, right: gateRight } = gateGroup(root, b);
  sight = [];
  return { gateLeft, gateRight, grassMats: grassBladeMats };
};
