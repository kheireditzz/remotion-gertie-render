// Perpustakaan aset bersama — RUMAH.
// Diekstrak 4 Des 2026: house() IDENTIK di 88 dari 92 video (4 varian kecil
// tidak diambil), falseFront dari slow-eddie-easy, easyHouse + palet dari
// alaska-quake-easy/world.ts. Video lama TIDAK diubah; video BARU import dari sini.
// Perbedaan vs aslinya: builder menerima param `blocked` (default: inTheWay dari
// world/batch.ts) supaya bisa dipakai tanpa mendaftarkan sight lines dulu.
import * as THREE from "three";
import { Batch, V, lam, quad, tri, boxGeo, D0, inTheWay, type BlockedFn } from "../world/batch";
import { facadeHD, roofHD, brick, rep, ctex, stoneHD } from "../textures/paint";

export type Style = { wall: string; shutter: string; roof: string; timber?: boolean; brick?: boolean };
// MAT pass: warm ochre / cream / sandstone / salmon walls + one blue-grey (the old pinks, whites and grey-blues read
// lavender: the two-tone shade multiplies by a blue-violet, so a near-neutral albedo turns lilac on every shaded face)
// round 3: saturation -35 % on every wall (neutral warm grey / beige; the salmon became a warm greige)
// round 4: the pale greiges still read lavender-grey in shade -> a muted brick / cream / ochre / terracotta spread
export const STYLES: Style[] = [
  { wall: "#ecdab2", shutter: "#3f6fb5", roof: "#d27a62" },              // cream
  { wall: "#d8a95f", shutter: "#2f6a43", roof: "#b8644f" },              // ochre
  { wall: "#c47a5c", shutter: "#2f5f6a", roof: "#8f97a8" },              // muted brick-red plaster
  { wall: "#efdcb8", shutter: "#2f5f6a", roof: "#c9775a", timber: true }, // cream timber frame
  { wall: "#ddbd78", shutter: "#5a3b2a", roof: "#d27a62" },              // straw ochre
  { wall: "#cc9a6c", shutter: "#3f6fb5", roof: "#8e7aa0" },              // terracotta sand
  { wall: "#e2c49a", shutter: "#8c3b4a", roof: "#c9775a" },              // warm sandstone
  { wall: "#e3d2b8", shutter: "#2f6a43", roof: "#8f97a8", brick: true },
];
export const roofMat = (col: string) => lam("roof" + col, () => ({ map: roofHD(col, col === "#8f97a8"), side: THREE.DoubleSide }));

/** kayu papan bertekstur (serat + simpul + sambungan) — dipakai woodMat di bawah */
export const plankTex = (key: string, base = "#a8724a") => ctex(key, 512, 512, (g, r) => {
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
/** a painted shop sign: wood board + big readable text (lesson from Manjhi's
 *  board: measure the text against the canvas — 512 px wide, 72 px fits). */
export const signTex = (key: string, text: string, bg = "#5a3b2a", fg = "#f2e6c8") => ctex(key, 512, 128, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, 512, 128);
  g.strokeStyle = "#d1aa5c"; g.lineWidth = 6; g.strokeRect(8, 8, 496, 112);
  g.fillStyle = fg; g.textAlign = "center"; g.font = "900 72px Georgia, serif";
  g.fillText(text, 256, 92);
});

export const woodMat = (si: number) => lam("edWood" + si, () => ({ map: plankTex("edWood" + si, ["#a8724a", "#96683e", "#8a5a34", "#b8825a"][si % 4]) }));

/** gabled house: front facade (local +z) at width w, depth d, wall height h, ridge along local x (left out if it blocks a shot) */
export const house = (b: Batch, x: number, z: number, yaw: number, w: number, d: number, h: number, si: number, y = D0, blocked: BlockedFn = inTheWay) => {
  const across = Math.abs(Math.sin(yaw)) > 0.5, hx = (across ? d : w) / 2 + 0.6, hz = (across ? w : d) / 2 + 0.6;
  if (blocked(x - hx, x + hx, y, y + h + d * 0.42 + 1.2, z - hz, z + hz)) return;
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
export const ub = (b: Batch, mat: THREE.Material, m: THREE.Matrix4, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) =>
  b.add(UB, mat, m.clone().multiply(new THREE.Matrix4().compose(V((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), new THREE.Quaternion(), V(x1 - x0, y1 - y0, z1 - z0))));
export const houseDetail = (b: Batch, m: THREE.Matrix4, w: number, d: number, h: number, rh: number, chx: number) => {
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

/** a false-front Western storefront: front wall (local +z) with a tall parapet,
 *  side walls, flat roof, door + windows, porch posts + awning, painted sign.
 *  (The template house() is a gabled European house — wrong here.) */
export const falseFront = (b: Batch, x: number, z: number, yaw: number, w: number, d: number, h: number, si: number, sign: string, y = D0, blocked: BlockedFn = inTheWay) => {
  const across = Math.abs(Math.sin(yaw)) > 0.5, hx = (across ? d : w) / 2 + 0.8, hz = (across ? w : d) / 2 + 0.8;
  if (blocked(x - hx, x + hx, y, y + h + 2.4, z - hz, z + hz)) return;
  const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, y, z);
  const wood = woodMat(si), dark = lam("edDark", () => ({ color: "#3a2a1c" }));
  const hw = w / 2, hd = d / 2, par = 1.6; // parapet above the wall
  // front wall (with parapet) + back + sides
  b.add(quad(V(-hw, 0, hd), V(hw, 0, hd), V(hw, h + par, hd), V(-hw, h + par, hd)), wood, m);
  b.add(quad(V(hw, 0, -hd), V(-hw, 0, -hd), V(-hw, h, -hd), V(hw, h, -hd)), wood, m);
  b.add(quad(V(-hw, 0, -hd), V(-hw, 0, hd), V(-hw, h, hd), V(-hw, h, -hd)), wood, m);
  b.add(quad(V(hw, 0, hd), V(hw, 0, -hd), V(hw, h, -hd), V(hw, h, hd)), wood, m);
  // flat roof, slightly sloped back, with a rear overhang
  b.add(quad(V(-hw - 0.2, h, hd), V(hw + 0.2, h, hd), V(hw + 0.2, h + 0.4, -hd - 0.4), V(-hw - 0.2, h + 0.4, -hd - 0.4)), lam("edRoof", () => ({ color: "#6e4b33" })), m);
  // parapet cap board
  b.add(boxGeo(V(-hw - 0.06, h + par - 0.12, hd - 0.02), V(hw + 0.06, h + par + 0.08, hd + 0.14)), lam("edTrim", () => ({ color: "#efe3c8" })), m);
  // sign board on the parapet (painted, readable)
  const signMesh = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(w - 1, 7), 1.5),
    new THREE.MeshLambertMaterial({ map: signTex("sign" + sign, sign) }));
  signMesh.position.set(0, h + par - 0.85, hd + 0.1);
  const sm = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, y, z);
  b.add(signMesh.geometry, signMesh.material as THREE.Material, sm.clone().multiply(new THREE.Matrix4().makeTranslation(0, h + par - 0.85, hd + 0.1)));
  // door (dark inset + step) + two windows with frames, front face
  b.add(boxGeo(V(-0.6, 0, hd - 0.02), V(0.6, 2.2, hd + 0.06)), dark, m);
  b.add(boxGeo(V(-0.75, 2.2, hd), V(0.75, 2.36, hd + 0.14)), wood, m);
  for (const wx of [-hw * 0.55, hw * 0.55] as const) {
    b.add(boxGeo(V(wx - 0.55, 1.0, hd - 0.02), V(wx + 0.55, 2.0, hd + 0.06)), dark, m);
    b.add(boxGeo(V(wx - 0.65, 0.92, hd), V(wx + 0.65, 1.0, hd + 0.1)), wood, m);
    b.add(boxGeo(V(wx - 0.65, 2.0, hd), V(wx + 0.65, 2.08, hd + 0.1)), wood, m);
  }
  // porch: 4 posts + sloped awning over the boardwalk
  const postM = lam("edPost", () => ({ color: "#5a3b2a" }));
  for (const px of [-hw + 0.3, -hw / 3, hw / 3, hw - 0.3] as const) {
    b.add(boxGeo(V(px - 0.09, 0, hd + 1.6), V(px + 0.09, 2.6, hd + 1.78)), postM, m);
  }
  b.add(quad(V(-hw - 0.1, 2.75, hd + 0.1), V(hw + 0.1, 2.75, hd + 0.1), V(hw + 0.1, 2.45, hd + 1.9), V(-hw - 0.1, 2.45, hd + 1.9)), lam("edAwning", () => ({ color: "#c47a5c", side: THREE.DoubleSide })), m);
};

// ---------------- EASY flat house (alaska-quake-easy) ----------------
// EASY flat house: box walls + prism roof + flat windows, all merged into the batch
// (no facadeHD / roofHD canvas textures — flat colours only). Pakai ini untuk
// rumah latar jauh / desa padat (murah, cepat); pakai house() untuk rumah dekat kamera.
export const HOUSE_COLS = ["#ecdab2", "#d8a95f", "#c47a5c", "#efdcb8", "#ddbd78", "#cc9a6c"];
export const HOUSE_ROOFS = ["#d27a62", "#b8644f", "#8f97a8", "#c9775a"];
export function easyHouse(b: Batch, x: number, z: number, yaw: number, w: number, d: number, h: number, si: number, y = 0) {
  const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, y, z);
  const wallM = lam("ehWall" + (si % 3), () => ({ color: HOUSE_COLS[si % 3] }));
  const roofM = lam("ehRoof" + (si % 2), () => ({ color: HOUSE_ROOFS[si % 2], side: THREE.DoubleSide }));
  const winM = lam("ehWin", () => ({ color: "#2f4a5a" }));
  const hw = w / 2, hd = d / 2, rh = d * 0.42;
  b.add(new THREE.BoxGeometry(w, h, d), wallM, m.clone().multiply(new THREE.Matrix4().makeTranslation(0, h / 2, 0)));
  b.add(quad(V(-hw - 0.3, h, hd + 0.3), V(hw + 0.3, h, hd + 0.3), V(hw + 0.3, h + rh, 0), V(-hw - 0.3, h + rh, 0)), roofM, m);
  b.add(quad(V(hw + 0.3, h, -hd - 0.3), V(-hw - 0.3, h, -hd - 0.3), V(-hw - 0.3, h + rh, 0), V(hw + 0.3, h + rh, 0)), roofM, m);
  b.add(tri(V(-hw, h, -hd), V(-hw, h, hd), V(-hw, h + rh, 0)), wallM, m);
  b.add(tri(V(hw, h, hd), V(hw, h, -hd), V(hw, h + rh, 0)), wallM, m);
  const nWin = Math.max(1, Math.floor(w / 2.2)), nFl = Math.max(1, Math.floor(h / 2.8));
  for (let fl = 0; fl < nFl; fl++) for (let i = 0; i < nWin; i++) {
    const px = -hw + ((i + 0.5) / nWin) * w;
    b.add(new THREE.PlaneGeometry(0.9, 1.2), winM,
      new THREE.Matrix4().multiplyMatrices(m, new THREE.Matrix4().makeTranslation(px, fl * 2.8 + 1.6, hd + 0.02)));
  }
  b.add(new THREE.BoxGeometry(0.8, 1.6, 0.8), wallM,
    m.clone().multiply(new THREE.Matrix4().makeTranslation(hw * 0.45, h + rh * 0.5, -hd * 0.3)));
}
