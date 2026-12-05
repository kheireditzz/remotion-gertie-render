// Rumput ASLI per-bilah — adaptasi pola buildPattimura demo-10s-easy
// (build.ts:1381-1447, terverifikasi di demo v2/v3): tiap bilah melengkung
// sedikit + ujung meruncing (bukan kerucut/segitiga hijau polos), variasi
// warna PER BILAH (hijau muda / hijau tua / kuning kehijauan — 3 material
// terpisah, bukan satu warna per rumpun), tanah terlihat di sela-sela rumpun
// (rumpun tersebar, bukan karpet penuh), goyangan angin halus dan pelan lewat
// vertex shader (uTime, amplitudo 3 cm di ujung, frekuensi 0,7 rad/dtk —
// bukan getar; dasar bilah diam di tanah). Bilah = PlaneGeometry yang
// diruncingkan + dilengkungkan, digabung lewat Batch (3 mesh gabungan,
// bukan ribuan draw call).
import * as THREE from "three";
import { Batch, V } from "./assets/world/batch";
import { twoTone } from "./assets/textures/shade";
import { rng } from "./assets/textures/paint";

/** satu bilah rumput: 5,5 cm lebar, 1 m tinggi (unit), meruncing + melengkung */
const bladeGeo = (() => {
  let g: THREE.BufferGeometry | null = null;
  return (): THREE.BufferGeometry => {
    if (g) return g;
    g = new THREE.PlaneGeometry(0.055, 1, 1, 3).translate(0, 0.5, 0);
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i); // y = t: 0 dasar .. 1 ujung
      p.setX(i, x * (1 - 0.92 * y) + 0.03 * y * y);
      p.setZ(i, 0.09 * y * y); // lengkung halus, ujung condong ke depan
    }
    g.computeVertexNormals();
    return g;
  };
})();

/** variasi warna per bilah: 3 material two-tone Lambert + goyang angin.
 *  onBeforeCompile dirantai ke twoTone (cahaya two-tone tetap jalan);
 *  cache key diberi suffix rumput supaya program angin tidak bertabrakan. */
const GRASS_BLADE_COLS = ["#7cb84e", "#5f9c3d", "#a9bf4e"]; // muda / tua / kuning kehijauan
export const grassMats: THREE.MeshLambertMaterial[] = GRASS_BLADE_COLS.map((c, i) => {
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

/** satu rumpun rumput: 8-11 bilah, yaw / condong / tinggi / lebar / warna
 *  acak, mengelompok dalam radius 0,26 m dengan tanah kosong di sekelilingnya
 *  (tanah kelihatan di sela rumpun). v4 (Kondo 03:03 WIB, padatkan rumput):
 *  tinggi bisa diatur lewat opts — bilah foreground dibuat LEBIH TINGGI
 *  (0,35-0,65 m) supaya terbaca dari kamera wide yang jauh. */
export interface TuftOpts { hMin?: number; hMax?: number; }
export const addGrassTuft = (b: Batch, x: number, z: number, seed: number, opts?: TuftOpts) => {
  const r = rng(Math.abs(Math.floor(seed)) % 200000 + 7);
  const n = 8 + Math.floor(r() * 4);
  const hMin = opts?.hMin ?? 0.22, hMax = opts?.hMax ?? 0.48;
  for (let k = 0; k < n; k++) {
    const a = r() * Math.PI * 2, d = r() * 0.26;
    const px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d;
    const h = hMin + r() * (hMax - hMin);
    const yaw = r() * Math.PI * 2;
    const tilt = 0.05 + r() * 0.14, tiltDir = r() * Math.PI * 2;
    const q = new THREE.Quaternion().setFromEuler(
      new THREE.Euler(Math.sin(tiltDir) * tilt, yaw, Math.cos(tiltDir) * tilt));
    const w = 0.8 + r() * 0.5;
    const mat = grassMats[Math.floor(r() * grassMats.length)];
    b.add(bladeGeo(), mat, new THREE.Matrix4().compose(V(px, 0.02, pz), q, V(w, h, 1)));
  }
};

/** bunga liar kecil (v4 — variasi warna di antara rumput supaya foreground
 *  tidak monoton hijau): batang tipis + kepala bulat kecil putih / kuning /
 *  merah muda, tinggi 0,28-0,46 m. Digabung lewat Batch seperti rumput
 *  (bukan mesh per bunga) supaya draw call tetap sedikit. */
const FLOWER_HEAD_COLS = ["#ffffff", "#ffd94d", "#ff9ecf"];
const flowerStemMat = twoTone(new THREE.MeshLambertMaterial({ color: "#4d7a35", side: THREE.DoubleSide }));
const flowerHeadMats: THREE.MeshLambertMaterial[] = FLOWER_HEAD_COLS.map((c) =>
  twoTone(new THREE.MeshLambertMaterial({ color: c })));
export const addWildflower = (b: Batch, x: number, z: number, seed: number) => {
  const r = rng(Math.abs(Math.floor(seed)) % 200000 + 11);
  const h = 0.28 + r() * 0.18;
  const tilt = (r() - 0.5) * 0.3;
  const stemGeo = new THREE.BoxGeometry(0.02, h, 0.02).translate(0, h / 2, 0);
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(tilt, 0, tilt * 0.7));
  b.add(stemGeo, flowerStemMat, new THREE.Matrix4().compose(V(x, 0.02, z), q, V(1, 1, 1)));
  const headGeo = new THREE.SphereGeometry(0.055, 6, 5);
  const hx = x + Math.sin(tilt) * h, hz = z + Math.sin(tilt * 0.7) * h;
  b.add(headGeo, flowerHeadMats[Math.floor(r() * flowerHeadMats.length)],
    new THREE.Matrix4().compose(V(hx, h + 0.02, hz), new THREE.Quaternion(), V(1, 1, 1)));
};

/** perbarui uTime semua material rumput (dipanggil tiap frame dari world.update). */
export const updateGrassTime = (tSec: number) => {
  for (const gm of grassMats) {
    const sh = (gm.userData as { shader?: { uniforms: { uTime: { value: number } } } }).shader;
    if (sh) sh.uniforms.uTime.value = tSec;
  }
};
