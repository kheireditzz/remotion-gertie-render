// Perpustakaan aset bersama — JALAN & PERABOT JALAN.
// Diekstrak 4 Des 2026: telegraphPole / trough / hitchPost dari
// slow-eddie-easy/build.ts; buildBench dari philippe-petit-easy/world.ts;
// pola jalan + trotoar dari alaska-quake-easy/world.ts (quadUp + warna datar).
// Video lama TIDAK diubah; video BARU import dari sini.
import * as THREE from "three";
import { Batch, V, lam, boxGeo, inTheWay, type BlockedFn } from "../world/batch";
import { twoTone } from "../textures/shade";
import { quadUp } from "../nature/terrain";

/** a telegraph pole with crossarm + 2 insulators (wires = thin sagging quads) */
export const telegraphPole = (b: Batch, x: number, z: number, h = 7, blocked: BlockedFn = inTheWay) => {
  if (blocked(x - 0.4, x + 0.4, 0, h, z - 0.4, z + 0.4, true)) return;
  const pole = lam("edPole", () => ({ color: "#5a3b2a" }));
  b.add(new THREE.CylinderGeometry(0.09, 0.13, h, 8), pole, new THREE.Matrix4().makeTranslation(x, h / 2, z));
  b.add(boxGeo(V(x - 1.1, h - 0.7, z - 0.08), V(x + 1.1, h - 0.5, z + 0.08)), pole);
  for (const s of [-1, 1] as const) {
    b.add(new THREE.CylinderGeometry(0.05, 0.05, 0.22, 6), lam("edIns", () => ({ color: "#e8e2d2" })),
      new THREE.Matrix4().makeTranslation(x + s * 0.95, h - 0.38, z));
  }
};
/** a water trough + hitching post (street furniture) */
export const trough = (b: Batch, x: number, z: number, blocked: BlockedFn = inTheWay) => {
  if (blocked(x - 1.2, x + 1.2, 0, 0.9, z - 0.5, z + 0.5, true)) return;
  const wood = lam("edTrough", () => ({ color: "#6e4b33" }));
  b.add(boxGeo(V(x - 1.1, 0, z - 0.4), V(x + 1.1, 0.75, z + 0.4)), wood);
  b.add(boxGeo(V(x - 1.0, 0.6, z - 0.3), V(x + 1.0, 0.75, z + 0.3)), lam("edWater", () => ({ color: "#5a8fc2" })));
};
export const hitchPost = (b: Batch, x: number, z: number, blocked: BlockedFn = inTheWay) => {
  if (blocked(x - 0.4, x + 0.4, 0, 1.3, z - 0.4, z + 0.4, true)) return;
  const wood = lam("edHitch", () => ({ color: "#5a3b2a" }));
  b.add(new THREE.CylinderGeometry(0.07, 0.09, 1.2, 8), wood, new THREE.Matrix4().makeTranslation(x, 0.6, z));
  b.add(boxGeo(V(x - 0.5, 1.05, z - 0.07), V(x + 0.5, 1.18, z + 0.07)), wood);
};

/** bangku taman kayu + besi (1,8 m, dudukan 0,45 m) — Group siap pakai, posisi sendiri */
export function buildBench() {
  const g = new THREE.Group();
  const wood = twoTone(new THREE.MeshLambertMaterial({ color: "#8a6a4e" }), 0.15);
  const dark = twoTone(new THREE.MeshLambertMaterial({ color: "#2a2a2e" }), 0.15);
  const seat = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.08, 0.5), wood);
  seat.position.y = 0.45; seat.castShadow = true;
  g.add(seat);
  const back = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.5, 0.06), wood);
  back.position.set(0, 0.75, -0.24); back.castShadow = true;
  g.add(back);
  for (const lx of [-0.8, 0.8]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.45, 0.45), dark);
    leg.position.set(lx, 0.22, 0);
    g.add(leg);
  }
  return g;
}

/** lempeng tanah/jalan datar (pola alaska-quake-easy): quadUp + warna datar.
//  Pakai untuk jalan, trotoar, tanah di bawah rumah, danau/laut (warna biru).
//  Contoh: groundSlab(b, -7, 7, -31, 105, "#7a7568") = jalan Fourth Avenue. */
export const groundSlab = (b: Batch, x0: number, x1: number, z0: number, z1: number, color: string, key?: string, dy = 0) => {
  const m = lam(key ?? ("slab" + color), () => ({ color }));
  b.add(quadUp(x0, x1, z0, z1, Math.abs(x1 - x0) / 4, Math.abs(z1 - z0) / 4, dy), m);
};
