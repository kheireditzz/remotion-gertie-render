// Dunia video test gabungan 30 detik: jalan kota yang ramai.
// Pola world.ts demo-10s-easy (template upgrade: ACES + shadow 4096 + PMREM
// env dari langit + GTAO/N8AO + MSAA 4 di komponen), diperluas jadi jalan
// PANJANG (x -25..+55) karena bus menempuh 45 m (x -8 -> +37) dalam 30 dtk.
// Siang PAGI (matahari rendah dari kiri-jauh — sun disc bisa masuk frame di
// wide, bloom halo + rim hangat + bayangan panjang) + god rays + debu.
// Bus kota kuning v2 (buildBus, aksi-benda.ts) + 8 penumpang kelihatan lewat
// lubang jendela + kerumunan: 8 pejalan kaki trotoar dekat + 4 trotoar jauh +
// 4 orang menunggu di halte (1 melambai saat bus dekat) + 4 orang mengobrol
// di trotoar jauh = 28 karakter, semua 2.98D (apply298), hidup (napas 0,45 Hz +
// kedip staggered + idle sway + walk cycle) + timbul (rim hangat, gradien,
// bayangan kontak blob). Rumput per-bilah (grass.ts) di tepi jalan + halaman.
import * as THREE from "three";
import { Batch, V, lam, boxGeo } from "./assets/world/batch";
import { makeSky, discTex, haloTex, cloudTex, hh } from "./assets/nature/terrain";
import { LIGHTS, LOOK } from "./assets/textures/lights";
import { TONE, CHAR, untone } from "./assets/textures/shade";
import { NOINK } from "./assets/textures/ink";
import { Pool, Actor } from "./assets/characters/cast-core";
import { bodySide, bodyFront, townsfolk, KID, type Outfit, type Expr } from "./assets/characters/toon";
import {
  buildBus, busPassengerPose, wheelRotation, rideBob, breathScaleY,
  isBlinkFrame, BUS, type BusUserData,
} from "./assets/aksi-benda";
import { apply298 } from "./toon28";
import { easyHouse } from "./assets/houses/houses";
import { addVeg } from "./assets/nature/trees";
import { groundSlab } from "./assets/streets/streets";
import { addGrassTuft, addWildflower, updateGrassTime } from "./grass";
import { rng } from "./assets/textures/paint";
import { camAt, FPS, busXAt, busDistanceAt, shotAt, type V3 } from "./story";

/** matahari PAGI: rendah dari kiri-jauh (elevasi ~19°) — cakram matahari bisa
 *  masuk frame di wide (sumber bloom HDR) + rim hangat + bayangan panjang. */
const SUN_DIR = new THREE.Vector3(-0.45, 0.32, -0.83).normalize();

/** 8 kartu di bus: kursi 0 sopir + kursi 1-7 penumpang (bus PENUH).
 *  Outfit vivid (palet es puter), ekspresi beda-beda supaya terbaca 8 orang. */
const RIDERS: { seat: number; outfit: Outfit; expr: Expr }[] = [
  { seat: 0, outfit: { jacket: "#2f5f8a", pants: "#3b3f52", boots: "#4a3426", hat: "cap", cap: "#ffb21a", skin: "#f5c9a0" }, expr: "smile" },
  { seat: 1, outfit: townsfolk(1), expr: "smile" },
  { seat: 2, outfit: townsfolk(2), expr: "grin" },
  { seat: 3, outfit: { ...KID, jacket: "#2f9e4f" }, expr: "smile_closed" },
  { seat: 4, outfit: townsfolk(3), expr: "grin" },
  { seat: 5, outfit: townsfolk(4), expr: "smile" },
  { seat: 6, outfit: { ...KID, jacket: "#e86a2a" }, expr: "laugh" },
  { seat: 7, outfit: townsfolk(5), expr: "smile" },
];
/** ekspresi penumpang per shot (S3 "heartbeat" + S4 punchline = lebih tertawa). */
const riderExpr = (seat: number, shot: number): Expr => {
  if (seat === 0) return shot === 1 ? "grin" : "smile";
  if (shot === 2) return seat === 1 || seat === 6 ? "laugh" : RIDERS[seat].expr;
  if (shot === 3) return seat === 2 || seat === 6 ? "laugh" : seat === 1 ? "grin" : RIDERS[seat].expr;
  return RIDERS[seat].expr;
};

/** Pejalan kaki: posisi x(f) = busXAt(f) + off + drift*t (drift = speed - 1,5);
 *  mereka berjalan dengan kecepatan DUNIA-nya sendiri (1,2 / 1,0 m/dtk) tapi
 *  tetap di sekitar bus sepanjang video (drift kecil). Fase jalan dari jarak
 *  tempuh: 1 siklus = 2 langkah x 0,74 m (stride kartu march) = 1,48 m. */
interface Walker {
  off: number; z: number; speed: number; dir: 1 | -1;
  outfit: Outfit; expr: Expr; scale: number; seed: number;
}
const NEAR_WALKERS: Walker[] = Array.from({ length: 8 }, (_, i) => ({
  off: -12 + i * 3.43, z: 4.2 + (i % 3) * 0.25, speed: 1.2, dir: 1 as const,
  outfit: townsfolk((i * 2 + 1) % 6), expr: i % 3 === 0 ? "smile" : "neutral",
  scale: 0.92 + (i % 3) * 0.06, seed: 11 + i * 7,
}));
const FAR_WALKERS: Walker[] = [
  { off: -9, z: -4.3, speed: 1.0, dir: 1, outfit: townsfolk(2), expr: "neutral", scale: 0.98, seed: 51 },
  { off: -2, z: -4.55, speed: 1.0, dir: 1, outfit: { ...KID, jacket: "#c25a7a" }, expr: "smile", scale: 0.85, seed: 58 },
  { off: 5, z: -4.3, speed: 1.0, dir: 1, outfit: townsfolk(4), expr: "smile", scale: 1.02, seed: 65 },
  { off: 8, z: -4.5, speed: 1.0, dir: -1, outfit: townsfolk(0), expr: "neutral", scale: 0.95, seed: 72 },
];
/** Orang menunggu di halte (x=22, statis — bus sampai di f600, frame validasi S3). */
const HALTE_WAIT: { x: number; z: number; outfit: Outfit; expr: Expr; wave: boolean }[] = [
  { x: 21.2, z: 4.9, outfit: townsfolk(3), expr: "neutral", wave: false },
  { x: 22.0, z: 4.35, outfit: { ...KID, jacket: "#e86a2a" }, expr: "smile", wave: true },
  { x: 22.8, z: 4.9, outfit: townsfolk(5), expr: "smile", wave: false },
  { x: 23.6, z: 4.5, outfit: townsfolk(1), expr: "neutral", wave: false },
];
/** Orang mengobrol di trotoar jauh (statis, x=6-9,6). */
const FAR_CHAT: { x: number; z: number; rot: number; outfit: Outfit; expr: Expr }[] = [
  { x: 6.0, z: -4.35, rot: 0.3, outfit: townsfolk(0), expr: "smile" },
  { x: 7.2, z: -4.6, rot: Math.PI - 0.3, outfit: townsfolk(4), expr: "grin" },
  { x: 8.4, z: -4.35, rot: -0.3, outfit: { ...KID, jacket: "#2f9e4f" }, expr: "laugh" },
  { x: 9.6, z: -4.6, rot: Math.PI + 0.3, outfit: townsfolk(2), expr: "smile" },
];

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private riders: Actor[] = [];
  private walkers: Actor[] = [];
  private standers: Actor[] = [];
  private blobs: THREE.Mesh[] = [];
  private bus: THREE.Group;
  private wheels: { m: THREE.Group; r: number }[];
  private hemi: THREE.HemisphereLight;
  private sun: THREE.DirectionalLight;
  private fill: THREE.DirectionalLight;
  private rim: THREE.DirectionalLight;
  private sky: THREE.Mesh;
  private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#b8d0ec", 25, 420);
  private sunDisc: THREE.Sprite;
  private sunHalo: THREE.Sprite;
  private clouds: THREE.Mesh[] = [];
  private shafts: THREE.Mesh[] = [];
  private dust: THREE.Points;
  private dustSeed: { x: number; y: number; z: number; ph: number; sp: number }[] = [];
  private pmrem: THREE.PMREMGenerator | null = null;
  private envRT: THREE.WebGLRenderTarget | null = null;
  private envKey = "";
  private v = new THREE.Vector3();

  constructor() {
    const R = this.root;
    const L = LIGHTS.day, K = LOOK.day;
    // ---- langit gradien siang (5 stop LOOK.day; shader memakai 4 ambang
    // e[1..4] seperti demo — e[0]=0 hanya titik awal gradien) ----
    this.skyMat = makeSky(K.sky.c as [string, string, string, string, string],
      [K.sky.e[1], K.sky.e[2], K.sky.e[3], K.sky.e[4]] as [number, number, number, number]).material as THREE.ShaderMaterial;
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1100, 48, 24), this.skyMat);
    this.sky.renderOrder = -1;
    this.sky.frustumCulled = false;
    this.sky.layers.set(NOINK);
    R.add(this.sky);
    // ---- matahari (cakram HDR supaya bloom thr 1,0 menangkapnya) + halo ----
    this.sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: discTex(), color: new THREE.Color(2.6, 2.3, 1.6), fog: false, depthWrite: false }));
    this.sunHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: new THREE.Color(1, 1, 1), fog: false, depthWrite: false, transparent: true, blending: THREE.AdditiveBlending }));
    this.sunDisc.renderOrder = -0.5;
    this.sunHalo.renderOrder = 5;
    for (const m of [this.sunDisc, this.sunHalo]) { m.frustumCulled = false; m.layers.set(NOINK); R.add(m); }
    // ---- cahaya: hemi + matahari bayangan 4096 + fill dingin + rim hangat ----
    this.hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", L.hemiI);
    this.sun = new THREE.DirectionalLight("#fff0d6", L.sunI);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(4096, 4096);
    this.fill = new THREE.DirectionalLight("#9fb8ff", 0.6); // v2: 0,6 (v1 0,35 — sisi kamera bus gelap/kusam di CU f45)
    this.rim = new THREE.DirectionalLight("#ffb066", 0.7); // 2.8D: rim LEBIH KUAT
    R.add(this.hemi, this.sun, this.sun.target, this.fill, this.fill.target, this.rim, this.rim.target);
    // ---- awan (billboard, putih siang) ----
    const ct = cloudTex();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.4, d = 150 + (i % 3) * 60;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1),
        new THREE.MeshBasicMaterial({ map: ct, transparent: true, opacity: 0.95, depthWrite: false, fog: false }));
      const w = 45 + (i % 3) * 12;
      m.position.set(Math.cos(a) * d, 48 + (i % 3) * 12, Math.sin(a) * d);
      m.scale.set(w, w / 2, 1);
      m.layers.set(NOINK);
      this.clouds.push(m);
      R.add(m);
    }
    // ---- dunia statis: jalan panjang + trotoar + halaman + rumah + pohon ----
    {
      const b = new Batch();
      const r = rng(20261206);
      // v2 (6 Des ~01:40 WIB): slab dasar di bawah SEMUA — v1 tidak punya
      // ground di z>9,5 / z<-9,5 sehingga frame wide f132/f300 menunjukkan
      // VOID abu-abu terang di ~35% bawah frame (kamera melihat tanah kosong).
      groundSlab(b, -30, 60, -30, 30, "#69a24e", "gBase", -0.01);
      // tanah rumput (halaman dekat + jauh), jalan aspal, trotoar
      groundSlab(b, -25, 55, 5.5, 9.5, "#69a24e", "gLawnNear", 0);
      groundSlab(b, -25, 55, -9.5, -5.5, "#69a24e", "gLawnFar", 0);
      groundSlab(b, -25, 55, -3, 3, "#3a3a40", "gRoad", 0.02);
      groundSlab(b, -25, 55, 3, 5.5, "#b8b8b0", "gWalkNear", 0.06);
      groundSlab(b, -25, 55, -5.5, -3, "#b8b8b0", "gWalkFar", 0.06);
      // garis tengah putus-putus + garis tepi jalan
      for (let x = -24; x < 55; x += 4) groundSlab(b, x, x + 2, -0.15, 0.15, "#f2f2e8", "gDash", 0.04);
      groundSlab(b, -25, 55, 2.85, 3.0, "#e8e8e0", "gEdgeN", 0.04);
      groundSlab(b, -25, 55, -3.0, -2.85, "#e8e8e0", "gEdgeF", 0.04);
      // zebra di x=28 (bus sampai di f~720, S4)
      for (let k = 0; k < 5; k++) groundSlab(b, 25.8 + k * 1.1, 26.35 + k * 1.1, -2.8, 2.8, "#f2f2e8", "gZebra", 0.04);
      // petak tanah (tanah kelihatan di sela rumpun rumput)
      for (let i = 0; i < 12; i++) {
        const dx = -22 + r() * 72, dz = r() < 0.5 ? 6.2 + r() * 2.4 : -8.6 + r() * 2.4;
        groundSlab(b, dx, dx + 1 + r() * 1.2, dz, dz + 0.8 + r() * 0.8, "#7a5c3e", "gDirt", 0.01);
      }
      // rumah deret jauh (z=-11) + baris belakang (z=-19)
      for (let i = 0; i < 13; i++) {
        const x = -20 + i * 5.5;
        easyHouse(b, x, -11, 0, 4 + hh(i, 2) * 1.5, 4 + hh(i, 3), 3 + hh(i, 5) * 0.8, i * 3 + 1);
      }
      for (let i = 0; i < 8; i++) {
        const x = -15 + i * 8;
        easyHouse(b, x, -19, 0, 5 + hh(i, 7) * 1, 5, 3.6 + hh(i, 11) * 0.4, i * 5 + 2);
      }
      // pohon berlapis jauh (z=-7,5) + semak dekat (z=6,8) + semak jauh (z=-6,2)
      const kinds = ["round", "fat", "tall", "cone"] as const;
      for (let i = 0; i < 22; i++) {
        const x = -22 + i * 3.4 + hh(i, 2) * 1.2;
        addVeg(b, kinds[i % 4], x, 0, -7.5, 2.6 + hh(i, 5) * 1.8, i * 7 + 3);
      }
      for (let i = 0; i < 15; i++) {
        const x = -22 + i * 5 + hh(i, 4) * 1.5;
        addVeg(b, "bush", x, 0, 6.8, 0.5 + hh(i, 9) * 0.35, i * 11 + 5);
      }
      for (let i = 0; i < 12; i++) {
        const x = -20 + i * 6 + hh(i, 6) * 1.5;
        addVeg(b, "bush", x, 0, -6.2, 0.4 + hh(i, 8) * 0.3, i * 13 + 8);
      }
      // ---- rumput ASLI per-bilah (grass.ts) — v4 PADAT (Kondo 6 Des 03:03 WIB,
      // "padatkan rumput"): ~600 rumpun + bunga liar + semak + petak tanah.
      // Geometri frame S2 wide (kamera z ~19, eyeH 2,7, fov 55): bawah frame =
      // tanah z 9,5..15 — di v3 zona ini HANYA slab dasar hijau polos (halaman
      // berhenti di z=9,5) sehingga foreground ~35% frame kosong.
      // Band foreground (z 9,5..15, x -8..24): PADAT + bilah TINGGI 0,35-0,65 m
      // — hanya terlihat di S2 (di S3 kamera z~12: zona ini di bawah frame /
      // di belakang kamera, jadi aman). Halaman dekat (z 5,8..9,2): 65→160
      // rumpun + strip padat tepi trotoar (z 5,8..7,0) = foreground S3.
      // Halaman jauh (z -9,2..-5,8): 65→130 rumpun (kedalaman di balik bus).
      for (let i = 0; i < 250; i++) {
        const x = -8 + r() * 32, z = 9.5 + r() * 5.5;
        addGrassTuft(b, x, z, 10000 + i * 23, { hMin: 0.35, hMax: 0.65 });
      }
      for (let i = 0; i < 160; i++) {
        const x = -24 + r() * 78, z = 5.8 + r() * 3.4;
        addGrassTuft(b, x, z, 1000 + i * 17);
      }
      for (let i = 0; i < 60; i++) {
        const x = -8 + r() * 40, z = 5.8 + r() * 1.2;
        addGrassTuft(b, x, z, 20000 + i * 29);
      }
      for (let i = 0; i < 130; i++) {
        const x = -24 + r() * 78, z = -9.2 + r() * 3.4;
        addGrassTuft(b, x, z, 5000 + i * 19);
      }
      // ---- bunga liar (putih/kuning/merah muda) di band foreground + halaman ----
      for (let i = 0; i < 50; i++) {
        const x = -8 + r() * 32, z = 9.5 + r() * 5.5;
        addWildflower(b, x, z, 30000 + i * 31);
      }
      for (let i = 0; i < 25; i++) {
        const x = -8 + r() * 40, z = 5.8 + r() * 3.4;
        addWildflower(b, x, z, 40000 + i * 37);
      }
      // ---- semak foreground (z 12,5..14,5 — hanya terlihat di S2) + petak
      // tanah di band foreground (tanah kelihatan di sela rumpun) ----
      for (let i = 0; i < 8; i++) {
        const x = -6 + i * 4.2 + hh(i, 4) * 1.5;
        addVeg(b, "bush", x, 0, 12.5 + hh(i, 9) * 2, 0.5 + hh(i, 9) * 0.35, i * 17 + 5);
      }
      for (let i = 0; i < 8; i++) {
        const dx = -6 + r() * 28, dz = 9.8 + r() * 4.6;
        groundSlab(b, dx, dx + 1 + r() * 1.2, dz, dz + 0.8 + r() * 0.8, "#7a5c3e", "gDirt", 0.01);
      }
      // ---- lampu jalan: tiang + lengan + kepala (jauh z=-3,4 tiap 10 m;
      // dekat z=3,4 tiap 14 m — tiang dekat = foreground parallax, tipis) ----
      const poleM = lam("lampPole", () => ({ color: "#2a2a30" }));
      const headM = lam("lampHead", () => ({ color: "#ffe9a8" }));
      const lamp = (x: number, z: number, toward: number) => {
        b.add(boxGeo(V(x - 0.06, 0, z - 0.06), V(x + 0.06, 4.5, z + 0.06)), poleM);
        b.add(boxGeo(V(x, 4.4, z), V(x + toward * 1.0, 4.5, z + 0.1)), poleM);
        b.add(boxGeo(V(x + toward * 0.7, 4.28, z - 0.1), V(x + toward * 1.2, 4.4, z + 0.2)), headM);
      };
      for (let x = -20; x <= 50; x += 10) lamp(x, -3.4, 1);
      for (let x = -14; x <= 50; x += 14) lamp(x, 3.4, -1);
      // ---- halte bus (x=22, z=4,3): atap + tiang + bangku + papan (TANPA huruf) ----
      // v2: pindah dari x=12 — bus sudah lewat x=12 di f400 (S2), jadi halte
      // TIDAK PERNAH masuk S3; di x=22 bus sampai tepat di f600 (validasi S3).
      const roofM = lam("halteRoof", () => ({ color: "#2f5f8a" }));
      const benchM = lam("halteBench", () => ({ color: "#8a5a3c" }));
      b.add(boxGeo(V(20.4, 2.6, 3.8), V(23.6, 2.72, 5.2)), roofM);
      b.add(boxGeo(V(20.54, 0.06, 4.95), V(20.66, 2.6, 5.07)), poleM);
      b.add(boxGeo(V(23.34, 0.06, 4.95), V(23.46, 2.6, 5.07)), poleM);
      b.add(boxGeo(V(20.9, 0.55, 4.7), V(23.1, 0.63, 5.0)), benchM);
      b.add(boxGeo(V(21.0, 0.06, 4.75), V(21.08, 0.55, 4.83)), benchM);
      b.add(boxGeo(V(23.0, 0.06, 4.75), V(23.08, 0.55, 4.83)), benchM);
      b.add(boxGeo(V(24.16, 0.06, 3.96), V(24.24, 2.4, 4.04)), poleM);
      b.add(boxGeo(V(23.95, 2.0, 3.94), V(24.45, 2.45, 4.06)), roofM); // papan halte (tanpa huruf)
      b.build(R);
    }
    // ---- god rays: 3 kerucut aditif mengikuti titik tatap (seperti demo) ----
    {
      const shaftTex = (() => {
        const cv = document.createElement("canvas");
        cv.width = 64; cv.height = 256;
        const g2 = cv.getContext("2d")!;
        const gr = g2.createRadialGradient(32, 60, 0, 32, 128, 150);
        gr.addColorStop(0, "rgba(255,240,200,0.9)");
        gr.addColorStop(0.5, "rgba(255,240,200,0.35)");
        gr.addColorStop(1, "rgba(255,240,200,0)");
        g2.fillStyle = gr;
        g2.fillRect(0, 0, 64, 256);
        const t = new THREE.CanvasTexture(cv);
        t.colorSpace = THREE.SRGBColorSpace;
        return t;
      })();
      for (let i = 0; i < 3; i++) {
        const cone = new THREE.Mesh(new THREE.ConeGeometry(1.1, 9, 12, 1, true),
          new THREE.MeshBasicMaterial({ map: shaftTex, transparent: true, opacity: 0.05, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })); // v2: 0,05 (v1 0,07 terlalu kuat di atap rumah f300)
        cone.layers.set(NOINK);
        cone.frustumCulled = false;
        this.shafts.push(cone);
        R.add(cone);
      }
    }
    // ---- debu halus melayang di berkas cahaya ----
    {
      const n = 40, pos = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) {
        this.dustSeed.push({ x: hh(i, 3) * 4 - 2, y: 0.3 + hh(i, 5) * 0.8, z: hh(i, 7) * 4 - 2, ph: hh(i, 11) * Math.PI * 2, sp: 0.5 + hh(i, 13) }); // v2: *0,8 (v1 *2,2 → debu sampai y 3,9 m, kelihatan di langit f482)
        pos[i * 3] = this.dustSeed[i].x;
        pos[i * 3 + 1] = this.dustSeed[i].y;
        pos[i * 3 + 2] = this.dustSeed[i].z;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      const dustMat = new THREE.PointsMaterial({ map: discTex(), color: "#fff2cc", size: 0.05, transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true });
      this.dust = new THREE.Points(geo, dustMat);
      this.dust.layers.set(NOINK);
      this.dust.frustumCulled = false;
      R.add(this.dust);
    }
    // ---- bus kuning v2 + 8 kartu penumpang (anak dari group bus) ----
    this.bus = buildBus();
    this.wheels = (this.bus.userData as BusUserData).wheels;
    R.add(this.bus);
    for (let i = 0; i < RIDERS.length; i++) this.riders.push(new Actor(this.bus));
    // ---- kerumunan trotoar (anak root) + bayangan kontak blob ----
    // v2.98D (6 Des 02:00 WIB): blob pakai discTex (cakram lembut, inti gelap
    // memudar ke tepi) opacity 0,5 — soft drop shadow 2 lapis dalam 1 mesh
    // (inti gelap + tepi lembut), menancapkan karakter ke trotoar. v2.8D:
    // lingkaran datar opacity 0,3 (tepi keras).
    const blobMat = new THREE.MeshBasicMaterial({ map: discTex(), color: "#000000", transparent: true, opacity: 0.5, depthWrite: false });
    const nWalk = NEAR_WALKERS.length + FAR_WALKERS.length;
    const nStand = HALTE_WAIT.length + FAR_CHAT.length;
    for (let i = 0; i < nWalk; i++) this.walkers.push(new Actor(R));
    for (let i = 0; i < nStand; i++) this.standers.push(new Actor(R));
    for (let i = 0; i < nWalk + nStand; i++) {
      const blob = new THREE.Mesh(new THREE.CircleGeometry(0.4, 20), blobMat);
      blob.rotation.x = -Math.PI / 2;
      blob.layers.set(NOINK);
      this.blobs.push(blob);
      R.add(blob);
    }
  }

  /** PMREM environment dari langit (template upgrade) — regenerasi hanya bila
   *  light berubah; di sini selalu "day" jadi sekali saja. */
  public applySkyEnvironment(renderer: THREE.WebGLRenderer, scene: THREE.Scene, lightKey: string): void {
    if (this.envKey === lightKey && this.envRT) { scene.environment = this.envRT.texture; return; }
    this.pmrem ??= new THREE.PMREMGenerator(renderer);
    const skyScene = new THREE.Scene();
    const dome = this.sky.clone();
    dome.position.set(0, 0, 0);
    dome.layers.set(0);
    skyScene.add(dome);
    this.envRT?.dispose();
    this.envRT = this.pmrem.fromScene(skyScene, 0.04, 0.1, 2000);
    scene.environment = this.envRT.texture;
    this.envKey = lightKey;
  }

  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene): THREE.Vector3 {
    const t = f / FPS;
    const L = LIGHTS.day, K = LOOK.day;
    const shot = shotAt(f);
    const bx = busXAt(f);
    // ---- kamera (tracking mengikuti bus) — TANPA getar mikro (brief: halus) ----
    const c = camAt(f);
    cam.position.set(...c.pos);
    cam.up.set(0, 1, 0);
    cam.lookAt(...c.look);
    cam.rotateZ(c.roll ?? 0);
    cam.fov = c.fov;
    cam.near = 0.2;
    cam.far = 1500;
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);
    // ---- light rig (matahari tetap, bayangan mengikuti titik tatap) ----
    this.hemi.color.set(L.sky);
    this.hemi.groundColor.set(L.ground);
    this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol);
    this.sun.intensity = L.sunI;
    const Rr = THREE.MathUtils.clamp(dist * 1.15 + 7, 12, 95);
    this.sun.position.copy(focus).addScaledVector(SUN_DIR, 220);
    this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 480;
    sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias;
    this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    this.v.subVectors(focus, cam.position).normalize();
    this.fill.position.copy(cam.position);
    this.fill.target.position.copy(focus);
    this.fill.intensity = 0.6; // v2 (sinkron dengan konstruktor)
    this.rim.position.copy(focus).addScaledVector(this.v, 150);
    this.rim.target.position.copy(focus);
    this.rim.intensity = 0.7;
    this.rim.color.set("#ffb066");
    TONE.uLitCol.value.set(...L.lit);
    TONE.uShadeCol.value.set(...L.shade);
    TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert;
    TONE.uSideK.value = L.sideK;
    TONE.uTerm.value = L.term;
    TONE.uBounce.value.set(...K.bounce);
    TONE.uSat.value = K.sat;
    CHAR.uCharTint.value.set(...L.charTint);
    CHAR.uCharShade.value = L.charShade;
    CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad;
    CHAR.uSideTint.value.set(...L.sideTint);
    // ---- langit, kabut, matahari, awan ----
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value as THREE.Color));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    (su.e.value as THREE.Vector4).set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color);
    this.fog.near = L.fogNear;
    this.fog.far = L.fogFar;
    scene.fog = this.fog;
    scene.background = null;
    this.sunDisc.position.copy(cam.position).addScaledVector(SUN_DIR, 900);
    this.sunDisc.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(1.7)));
    this.sunHalo.position.copy(this.sunDisc.position);
    this.sunHalo.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(24)));
    (this.sunHalo.material as THREE.SpriteMaterial).color.set(L.sunDisc).multiplyScalar(1.3);
    for (const m2 of this.clouds) {
      m2.lookAt(cam.position.x, m2.position.y, cam.position.z);
      (m2.material as THREE.MeshBasicMaterial).color.set("#fbf8f1");
    }
    // ---- god rays + debu mengikuti titik tatap ----
    for (let i = 0; i < this.shafts.length; i++) {
      const cone = this.shafts[i];
      const perp = V(-SUN_DIR.z, 0, SUN_DIR.x).normalize();
      cone.position.copy(focus).addScaledVector(SUN_DIR, 4).addScaledVector(perp, (i - 1) * 1.8);
      cone.quaternion.setFromUnitVectors(V(0, 1, 0), SUN_DIR);
      (cone.material as THREE.MeshBasicMaterial).opacity = 0.05; // v2 (sinkron)
    }
    {
      const dp = this.dust.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < this.dustSeed.length; i++) {
        const sd = this.dustSeed[i], tt = t * sd.sp + sd.ph;
        dp.setXYZ(i, focus.x + sd.x + Math.sin(tt * 0.5) * 0.3, focus.y + sd.y + Math.sin(tt * 0.3) * 0.2, focus.z + sd.z + Math.cos(tt * 0.4) * 0.3);
      }
      dp.needsUpdate = true;
    }
    // ---- rumput: goyang angin (uTime) ----
    updateGrassTime(t);
    // ---- BUS: maju + roda berputar sesuai jarak + getar bodi halus ----
    this.bus.position.set(bx, rideBob(t, 1.5), 0);
    const ang = wheelRotation(busDistanceAt(f), BUS.wheelR);
    for (const w of this.wheels) w.m.rotation.z = ang;
    // ---- PENUMPANG (8): kartu di kursi (anak bus), napas + kedip + sway — HIDUP, 2.8D ----
    for (let i = 0; i < RIDERS.length; i++) {
      const r = RIDERS[i], a = this.riders[i], pose = busPassengerPose(r.seat);
      const blink = isBlinkFrame(f + r.seat * 17) ? 1 : 0;
      const expr = riderExpr(r.seat, shot);
      a.r = this.pool.req(`bus|${r.seat}|${blink}|${expr}|298`, 720, 1200, 1.2, (p) => {
        bodySide(p, r.outfit, { mode: "ride", expr, blink, seed: r.seat + 1 });
        apply298(p);
      });
      a.mesh.visible = true;
      a.mesh.position.set(pose.x, pose.y, pose.z);
      a.mesh.rotation.set(0, 0, Math.sin(t * 0.6 + r.seat * 1.3) * 0.015);
      const sy = breathScaleY(t + r.seat * 0.7) * pose.scale;
      a.mesh.scale.set(pose.scale, sy, pose.scale);
    }
    // ---- PEJALAN KAKI (12): jalan di trotoar (walk cycle, fase dari jarak) ----
    const allWalk: Walker[] = [...NEAR_WALKERS, ...FAR_WALKERS];
    for (let i = 0; i < allWalk.length; i++) {
      const w = allWalk[i], a = this.walkers[i];
      const drift = w.speed * w.dir - 1.5; // kecepatan relatif terhadap bus
      const x = bx + w.off + drift * t;
      const dist = Math.abs(w.speed) * t; // jarak tempuh pejalan kaki
      const ph = Math.floor((dist / 1.48) * 8) / 8; // fase jalan, kuantisasi 8 langkah/siklus
      const blink = isBlinkFrame(f + i * 23) ? 1 : 0;
      a.r = this.pool.req(`walk|${i}|${ph}|${blink}|298`, 720, 1200, 1.2, (p) => {
        bodySide(p, w.outfit, { mode: "march", phase: ph, expr: w.expr, blink, seed: w.seed });
        apply298(p);
      });
      a.mesh.visible = true;
      a.mesh.position.set(x, 0, w.z);
      a.mesh.rotation.set(0, w.dir < 0 ? Math.PI : 0, 0);
      const sy = breathScaleY(t + i * 0.9) * w.scale;
      a.mesh.scale.set(w.scale, sy, w.scale);
      this.blobs[i].position.set(x, 0.07, w.z);
    }
    // ---- ORANG BERDIRI (8): halte (1 melambai saat bus dekat) + mengobrol ----
    const nWalk = allWalk.length;
    for (let i = 0; i < HALTE_WAIT.length; i++) {
      const s = HALTE_WAIT[i], a = this.standers[i];
      const blink = isBlinkFrame(f + i * 29) ? 1 : 0;
      // melambai hanya saat bus dekat (jarak < 8 m): wave 0..0,9; di bawah 0,05
      // lengan TURUN (wave: undefined — kalau wave=0 lengan tetap terangkat).
      const wave = s.wave ? Math.max(0, Math.min(0.9, 0.9 * (1 - Math.abs(bx - 22) / 8))) : 0; // v2: halte pindah x=22
      const waving = s.wave && wave > 0.05;
      const wq = waving ? Math.round(wave * 4) : 0;
      a.r = this.pool.req(`halte|${i}|${blink}|${wq}|298`, 720, 1200, 1.2, (p) => {
        bodyFront(p, s.outfit, { mode: "stand", expr: s.expr, blink, wave: waving ? wave : undefined, seed: 31 + i });
        apply298(p);
      });
      a.mesh.visible = true;
      a.mesh.position.set(s.x, 0, s.z);
      a.mesh.rotation.set(0, 0, Math.sin(t * 0.5 + i * 1.7) * 0.015);
      const sy = breathScaleY(t + i * 0.8);
      a.mesh.scale.set(1, sy, 1);
      this.blobs[nWalk + i].position.set(s.x, 0.07, s.z);
    }
    for (let i = 0; i < FAR_CHAT.length; i++) {
      const s = FAR_CHAT[i], a = this.standers[HALTE_WAIT.length + i];
      const blink = isBlinkFrame(f + i * 31 + 7) ? 1 : 0;
      a.r = this.pool.req(`chat|${i}|${blink}|298`, 720, 1200, 1.2, (p) => {
        bodyFront(p, s.outfit, { mode: "stand", expr: s.expr, blink, seed: 41 + i });
        apply298(p);
      });
      a.mesh.visible = true;
      a.mesh.position.set(s.x, 0, s.z);
      a.mesh.rotation.set(0, s.rot, Math.sin(t * 0.5 + i * 2.1) * 0.015);
      const sy = breathScaleY(t + i * 1.1);
      a.mesh.scale.set(1, sy, 1);
      this.blobs[nWalk + HALTE_WAIT.length + i].position.set(s.x, 0.07, s.z);
    }
    this.pool.flush();
    for (const a of [...this.riders, ...this.walkers, ...this.standers]) a.bind();
    return focus;
  }
}
