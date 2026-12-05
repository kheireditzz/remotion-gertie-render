// Perpustakaan aset bersama — TANAH, LANGIT & MATAHARI.
// Diekstrak 4 Des 2026: hh IDENTIK di 64 world.ts; quadUp di 60+17; boxAt di 39;
// wallX/wallZ dari apollo-13-easy; discTex/haloTex di 91 world.ts; smokeTex di 13;
// cloudTex + langit gradien dari alaska-quake-easy/world.ts.
// Video lama TIDAK diubah; video BARU import dari sini.
import * as THREE from "three";
import { Batch, V, boxGeo, lam, D0 } from "../world/batch";
import { ctex, strataTex } from "../textures/paint";
import { Pen } from "../characters/toon";
import { NOINK } from "../textures/ink";

/** deterministic hash in [0, 1) */
export const hh = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

/** horizontal quad facing up at height D0 + dy covering x0..x1, z0..z1 (z0 < z1) */
export function quadUp(x0: number, x1: number, z0: number, z1: number, u: number, v: number, dy = 0) {
  const y = D0 + dy, g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([x0, y, z1, x1, y, z1, x1, y, z0, x0, y, z1, x1, y, z0, x0, y, z0], 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, u, 0, u, v, 0, 0, u, v, 0, v], 2));
  return g;
}

/** box geometry placed by matrix (for merged single-material groups) */
export function boxAt(w: number, h: number, d: number, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0) {
  const g = new THREE.BoxGeometry(w, h, d);
  const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1));
  g.applyMatrix4(m);
  return g;
}

/** vertical quad facing +z (a front wall) at z, covering x0..x1, y0..y1 */
export function wallZ(x0: number, x1: number, y0: number, y1: number, z: number) {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([x0, y1, z, x1, y1, z, x1, y0, z, x0, y1, z, x1, y0, z, x0, y0, z], 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 1, 1, 0, 0, 0], 2));
  return g;
}
/** vertical quad facing +x (a side wall) at x, covering z0..z1, y0..y1 */
export function wallX(x: number, z0: number, z1: number, y0: number, y1: number) {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([x, y1, z0, x, y1, z1, x, y0, z1, x, y1, z0, x, y0, z1, x, y0, z0], 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute([1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0], 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 0], 2));
  return g;
}

/** sun disc (solid, soft rim) and the flat golden halo */
export const discTex = () => ctex("sunDisc", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 58, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});
export const haloTex = () => ctex("sunHalo", 256, 256, (g) => {
  const im = g.createImageData(256, 256);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
    const u = Math.hypot(x - 127.5, y - 127.5) / 128;
    const a = (0.55 * Math.exp(-((u / 0.25) ** 2)) + 0.35 * Math.exp(-((u / 0.6) ** 2))) * (1 - Math.min(1, Math.max(0, (u - 0.8) / 0.2)));
    const i = (y * 256 + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = Math.round(255 * Math.min(1, a));
  }
  g.putImageData(im, 0, 0);
});

/** asap: 4 gumpalan abu-abu (dipakai cerobong, kebakaran, ledakan) */
export const smokeTex = () => ctex("smoke", 256, 256, (g) => {
  const p = new Pen(g);
  for (const [x, y, r, c] of [[90, 150, 60, "#8f8d96"], [150, 120, 70, "#a3a1aa"], [170, 165, 55, "#8f8d96"], [120, 100, 50, "#b4b2ba"]] as const) p.ell(x, y, r, r * 0.85, c, 0);
});

/** awan kartun: 4 gumpalan putih lembut (satu tekstur dipakai semua awan) */
export const cloudTex = (() => {
  let t: THREE.CanvasTexture | null = null;
  return () => {
    if (t) return t;
    const cv = document.createElement("canvas"); cv.width = 256; cv.height = 128;
    const g = cv.getContext("2d")!;
    const blob = (x: number, y: number, r: number) => {
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.7, "rgba(255,255,255,0.9)"); gr.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    };
    blob(128, 78, 55); blob(78, 88, 42); blob(180, 88, 42); blob(128, 55, 38);
    t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
  };
})();

/** langit gradien 5 warna (horizon -> zenith), bola raksasa BackSide, tanpa fog.
 *  `cols`: [c0 horizon bawah, c1, c2, c3, c4 zenith]; `e`: 4 batas elevasi (rad).
 *  Contoh siang: c0 "#dfe9f5" c1 "#b8d0ec" c2 "#8fb4e0" c3 "#6f9fd4" c4 "#4a7fb8", e (0.02, 0.18, 0.5, 0.9). */
export const makeSkyMaterial = (cols: [string, string, string, string, string], e: [number, number, number, number]) => new THREE.ShaderMaterial({
  uniforms: { c0: { value: new THREE.Color(cols[0]) }, c1: { value: new THREE.Color(cols[1]) }, c2: { value: new THREE.Color(cols[2]) },
    c3: { value: new THREE.Color(cols[3]) }, c4: { value: new THREE.Color(cols[4]) }, e: { value: new THREE.Vector4(...e) } },
  vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
  fragmentShader: `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; varying vec3 vP;
    void main(){ float el = asin(clamp(normalize(vP).y, -1.0, 1.0));
      vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el));
      c = mix(c, c2, smoothstep(e.x, e.y, el));
      c = mix(c, c3, smoothstep(e.y, e.z, el));
      c = mix(c, c4, smoothstep(e.z, e.w, el));
      gl_FragColor = vec4(c, 1.0); }`,
  side: THREE.BackSide, depthWrite: false, fog: false,
});
/** mesh langit siap pakai (bola r=1100, renderOrder -1, layer NOINK supaya tidak kena outline) */
export const makeSky = (cols: [string, string, string, string, string], e: [number, number, number, number]) => {
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1100, 48, 24), makeSkyMaterial(cols, e));
  sky.renderOrder = -1; sky.frustumCulled = false; sky.layers.set(NOINK);
  return sky;
};

// ---------------- mesa (gurun) ----------------

const mesaMat = () => lam("edMesa", () => ({ map: strataTex() }));
const mesaDarkMat = () => lam("edMesaDark", () => ({ color: "#7a3020" }));

/** a mesa: flat-topped layered rock mass on the horizon (depth + haze).
 *  x/z = pusat, w/d = tapak, h = tinggi. Lapisan gelap di tengah + cap rock. */
export const mesa = (b: Batch, x: number, z: number, w: number, h: number, d: number) => {
  const rock = mesaMat(), dark = mesaDarkMat();
  b.add(boxGeo(V(x - w / 2, 0, z - d / 2), V(x + w / 2, h, z + d / 2), 12), rock);
  b.add(boxGeo(V(x - w / 2 - 0.6, h * 0.55, z - d / 2 - 0.6), V(x + w / 2 + 0.6, h * 0.55 + 0.9, z + d / 2 + 0.6)), dark);
  b.add(boxGeo(V(x - w / 2 + 1, h, z - d / 2 + 1), V(x + w / 2 - 1, h + 1.2, z + d / 2 - 1)), dark); // cap rock
};
