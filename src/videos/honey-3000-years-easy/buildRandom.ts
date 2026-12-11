// Static scenery for The Honey That Never Goes Bad — TEST VIDEO (cara baru).
// SATU gurun Mesir (Lembah Para Raja, golden hour) dalam SATU dunia statis (buildBush):
// - CLEARING UTAMA (pusat 0,0,0): pasir bertekstur + rumput kering berbilah
//   BANYAK (InstancedMesh, ~3500 bilah) + palem + batu tersebar + lempeng batu.
// - PIRAMIDA (utara, z -25..-40): 3 piramida batu pasir, besar, di kejauhan.
// - MAKAM (pusat -8,0,0): fasad batu pasir + pintu gelap + ruang dalam dangkal
//   (lantai batu + dinding belakang + bangku guci tersegel tanah liat + 2 obor)
//   + papan "TOMB OF TUTANKHAMUN — VALLEY OF THE KINGS 1922".
// - SARANG (2,6, 0,8): dudukan kayu + skep (sarang anyaman) + bingkai sarang
//   madu yang meluncur keluar + papan "HONEY HIVE — NILE VALLEY".
// - LEBAH 3D (ref: lebah madu): abdomen bergaris kuning-hitam, toraks berbulu,
//   kepala + mata besar, sayap bening, 6 kaki. Skala kartun ~0,5 m supaya
//   terbaca di frame. Grup dianimasikan per frame di world.ts (beeAt + hover bob
//   + kepak sayap 25 Hz).
// - GUCI MADU (ref: guci kaca madu + guci tanah liat Mesir): badan silinder
//   madu emas + tutup kayu; guci tersegel = badan tanah liat + segel tanah
//   liat + tali. Tumpukan guci di atas lempeng batu + di bangku makam.
// - HUJAN S6: grup hujan (InstancedMesh garis hujan tipis, area 6x4 m di
//   sekitar Raka) — visible + opacity dari rainAt(f) di world.ts.
// Bentuk/warna/proporsi = ref-photos/ (REFERENCES.md).
// Anti-flicker: bidang tanah/batu berjarak 0,05-0,1 m, tidak koplanar.
// BLOOM: sumber cahaya HARUS HDR (warna > 1,0) — matahari golden hour +
// cakram matahari di world.ts + api obor.
import * as THREE from "three";
import { lam, Kit, Ray } from "./build";
import { ctex, rep } from "./paint";

export type BushSet = {
  bushGroup: THREE.Group; fieldGroup: THREE.Group;
  beeGroup: THREE.Group; beeHead: THREE.Group; beeLegs: THREE.Mesh[]; beeWings: THREE.Mesh[];
  jarInHandGroup: THREE.Group; hiveModelGroup: THREE.Group; combFrame: THREE.Mesh;
  hiveCrossSection: THREE.Group; rainJarGroup: THREE.Group; notebookGroup: THREE.Group;
  jarDropGroup: THREE.Group; jarPileRock: THREE.Group; jarPileLog: THREE.Group;
  tombSign: THREE.Mesh; fieldSign: THREE.Mesh; rainGroup: THREE.Group;
};
export type PrisonSet = BushSet;
export type ShipSet = BushSet;
export type RandomSet = BushSet;

const box = (mat: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number, ry = 0): THREE.Mesh => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = true; m.receiveShadow = true;
  return m;
};
const cyl = (mat: THREE.Material, rt: number, rb: number, h: number, x: number, y: number, z: number, seg = 16): THREE.Mesh => {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
  return m;
};
const sph = (mat: THREE.Material, r: number, x: number, y: number, z: number, sx = 1, sy = 1, sz = 1): THREE.Mesh => {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 24), mat);
  m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = true; m.receiveShadow = true;
  return m;
};
/** batang lurus antara dua titik */
const strut = (mat: THREE.Material, a: [number, number, number], b: [number, number, number], r: number): THREE.Mesh => {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
  const len = va.distanceTo(vb);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 8), mat);
  m.position.copy(va).add(vb).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize());
  m.castShadow = true; m.receiveShadow = true;
  return m;
};
/** hash deterministik 0..1 (seeded, tanpa Math.random — render harus stabil). */
const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };

/** Pasir gurun: base #d8b878 + blotch + bintik. */
const sandTex = () => ctex("hySand", 512, 512, (g, r) => {
  g.fillStyle = "#d8b878"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) {
    const x = r() * 512, y = r() * 512, rad = 2 + r() * 26;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    const dark = r() > 0.5;
    gr.addColorStop(0, dark ? "rgba(178,138,74,0.20)" : "rgba(232,196,128,0.20)");
    gr.addColorStop(1, "rgba(216,184,120,0)");
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill();
  }
  for (let i = 0; i < 2200; i++) {
    g.fillStyle = r() > 0.5 ? "rgba(140,104,52,0.16)" : "rgba(240,210,150,0.12)";
    g.fillRect(r() * 512, r() * 512, 2 + r() * 3, 2 + r() * 3);
  }
  // rumput kering samar (bintik hijau-kuning)
  for (let i = 0; i < 500; i++) {
    g.fillStyle = r() > 0.5 ? "rgba(150,140,70,0.12)" : "rgba(190,180,90,0.10)";
    g.fillRect(r() * 512, r() * 512, 2 + r() * 4, 2 + r() * 2);
  }
});
/** Batu pasir (sandstone): #c8a878 + speckle kasar. */
const stoneTex = () => ctex("hyStone", 256, 256, (g, r) => {
  g.fillStyle = "#c8a878"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1200; i++) {
    g.fillStyle = r() > 0.5 ? "rgba(120,92,52,0.18)" : "rgba(230,205,150,0.14)";
    g.fillRect(r() * 256, r() * 256, 2 + r() * 4, 2 + r() * 4);
  }
  for (let i = 0; i < 24; i++) {
    const x = r() * 256, y = r() * 256, rad = 8 + r() * 22;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, r() > 0.5 ? "rgba(120,92,52,0.14)" : "rgba(235,210,160,0.10)");
    gr.addColorStop(1, "rgba(200,168,120,0)");
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill();
  }
  // garis blok batu (nat horizontal)
  for (let y = 42; y < 256; y += 64) {
    g.strokeStyle = "rgba(110,84,48,0.35)"; g.lineWidth = 3;
    g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke();
  }
});
/** Garis lebah: kuning emas + pita hitam (ref lebah madu). */
const beeStripeTex = () => ctex("hyBeeStripe", 256, 128, (g, r) => {
  g.fillStyle = "#e8a020"; g.fillRect(0, 0, 256, 128);
  for (const x of [70, 130, 190]) {
    g.fillStyle = "#241a12"; g.fillRect(x, 0, 26, 128);
  }
  for (let i = 0; i < 300; i++) {
    g.fillStyle = "rgba(60,40,10,0.15)";
    g.fillRect(r() * 256, r() * 128, 2, 2);
  }
});
/** Sarang madu: heksagon emas (ref honeycomb). */
const combTex = () => ctex("hyComb", 256, 256, (g) => {
  g.fillStyle = "#d89018"; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = "#8a5a08"; g.lineWidth = 4;
  const r = 18, w = Math.sqrt(3) * r, h = 1.5 * r;
  for (let row = -1; row < 12; row++) {
    for (let col = -1; col < 10; col++) {
      const x = col * w + (row % 2 ? w / 2 : 0), y = row * h;
      g.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = (Math.PI / 3) * k + Math.PI / 6;
        const px = x + r * Math.cos(a), py = y + r * Math.sin(a);
        if (k === 0) g.moveTo(px, py); else g.lineTo(px, py);
      }
      g.closePath(); g.stroke();
      g.fillStyle = "rgba(255,200,80,0.25)"; g.fill();
      g.fillStyle = "#d89018";
    }
  }
});
/** Teks diegetik papan — kanvas 1024x256, teks HARUS muat. */
const signTex = (line1: string, line2: string, bg: string, fg: string) => ctex(`hySign_${line1}_${line2}`, 1024, 256, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, 1024, 256);
  g.strokeStyle = fg; g.lineWidth = 10; g.strokeRect(8, 8, 1008, 240);
  g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = "900 84px Arial, sans-serif";
  g.fillText(line1, 512, 84);
  g.font = "900 58px Arial, sans-serif";
  g.fillText(line2, 512, 186);
});

/** Satu guci madu kaca 3D: badan silinder madu emas + tutup kayu + tetes di bibir. */
const buildJar = (s = 0.16): THREE.Group => {
  const g = new THREE.Group();
  const honey = lam("hyHoneyMat", () => ({ color: "#e8a020", roughness: 0.25, metalness: 0 }));
  const glass = lam("hyGlassMat", () => ({ color: "#f2c860", roughness: 0.15, metalness: 0 }));
  const lidMat = lam("hyJarLid", () => ({ color: "#8a6a42", roughness: 0.8 }));
  const body = cyl(honey, 0.09 * s / 0.16, 0.10 * s / 0.16, 0.20 * s / 0.16, 0, 0.10 * s / 0.16, 0, 20);
  g.add(body);
  const shoulder = cyl(glass, 0.06 * s / 0.16, 0.09 * s / 0.16, 0.04 * s / 0.16, 0, 0.22 * s / 0.16, 0, 20);
  g.add(shoulder);
  const lid = cyl(lidMat, 0.075 * s / 0.16, 0.075 * s / 0.16, 0.045 * s / 0.16, 0, 0.26 * s / 0.16, 0, 20);
  g.add(lid);
  // tetes madu di bibir guci (bola kecil emas, mengilap)
  g.add(sph(honey, 0.018 * s / 0.16, 0.07 * s / 0.16, 0.20 * s / 0.16, 0.05 * s / 0.16, 1, 1.4, 1));
  return g;
};
/** Guci tanah liat Mesir tersegel: badan + leher + segel tanah liat + tali. */
const buildSealedJar = (s = 0.16): THREE.Group => {
  const g = new THREE.Group();
  const clay = lam("hyClayMat", () => ({ color: "#b08a5a", roughness: 0.9 }));
  const clayDark = lam("hyClayDark", () => ({ color: "#8a6a42", roughness: 0.9 }));
  const sealMat = lam("hySealMat", () => ({ color: "#a8906a", roughness: 0.95 }));
  const body = cyl(clay, 0.075 * s / 0.16, 0.10 * s / 0.16, 0.22 * s / 0.16, 0, 0.11 * s / 0.16, 0, 18);
  g.add(body);
  const belly = sph(clay, 0.10 * s / 0.16, 0, 0.11 * s / 0.16, 0, 1, 1.1, 1);
  g.add(belly);
  const neck = cyl(clayDark, 0.05 * s / 0.16, 0.07 * s / 0.16, 0.07 * s / 0.16, 0, 0.25 * s / 0.16, 0, 14);
  g.add(neck);
  // segel tanah liat (bola pipih di atas leher) + tali melingkar
  const seal = sph(sealMat, 0.055 * s / 0.16, 0, 0.30 * s / 0.16, 0, 1, 0.6, 1);
  g.add(seal);
  const rope = new THREE.Mesh(new THREE.TorusGeometry(0.075 * s / 0.16, 0.008 * s / 0.16, 6, 20),
    lam("hyRope", () => ({ color: "#6a4a2a", roughness: 0.95 })));
  rope.rotation.x = Math.PI / 2; rope.position.y = 0.27 * s / 0.16; rope.castShadow = true;
  g.add(rope);
  return g;
};
/** Tumpukan guci tersegel: baris di atas permukaan (y = base). */
const buildJarPile = (n: number, baseY: number, cx: number, cz: number, seed: number, spread = 0.24): THREE.Group => {
  const g = new THREE.Group();
  for (let k = 0; k < n; k++) {
    const j = buildSealedJar(0.15 + hh(seed + k, 3) * 0.03);
    j.position.set(cx + (k - (n - 1) / 2) * spread + (hh(seed + k, 5) - 0.5) * 0.04, baseY, cz + (hh(seed + k, 7) - 0.5) * 0.08);
    j.rotation.y = (hh(seed + k, 9) - 0.5) * 0.8;
    g.add(j);
  }
  return g;
};

/** LEBAH MADU 3D (ref): abdomen bergaris ~0,5 m, toraks berbulu, kepala +
 *  mata besar, sayap bening, 6 kaki. Kepala di +z lokal (hadap +z). */
const buildBee = (): { group: THREE.Group; head: THREE.Group; legs: THREE.Mesh[]; wings: THREE.Mesh[] } => {
  const g = new THREE.Group();
  const stripe = lam("hyBeeMat", () => ({ map: beeStripeTex(), roughness: 0.7 }));
  const fur = lam("hyBeeFur", () => ({ color: "#c8a050", roughness: 0.95 }));
  const dark = lam("hyBeeDark", () => ({ color: "#241a12", roughness: 0.6 }));
  const eyeMat = lam("hyBeeEye", () => ({ color: "#14100c", roughness: 0.2 }));
  const wingMat = new THREE.MeshLambertMaterial({ color: "#e8f0ff", transparent: true, opacity: 0.35, side: THREE.DoubleSide });
  // abdomen: ellipsoid bergaris (panjang 0,34 m)
  const abdomen = sph(stripe, 0.17, 0, 0, -0.16, 1, 0.9, 1.35);
  g.add(abdomen);
  // toraks berbulu
  const thorax = sph(fur, 0.13, 0, 0.02, 0.10, 1, 1, 1);
  g.add(thorax);
  // kepala (grup sendiri — head bob di world.ts)
  const head = new THREE.Group();
  head.position.set(0, 0.03, 0.26);
  const skull = sph(dark, 0.09, 0, 0, 0, 1, 1, 1);
  head.add(skull);
  head.add(sph(eyeMat, 0.035, -0.055, 0.03, 0.06, 1, 1, 1));
  head.add(sph(eyeMat, 0.035, 0.055, 0.03, 0.06, 1, 1, 1));
  // antena (2 batang tipis melengkung)
  head.add(strut(dark, [-0.03, 0.07, 0.05], [-0.06, 0.16, 0.10], 0.006));
  head.add(strut(dark, [0.03, 0.07, 0.05], [0.06, 0.16, 0.10], 0.006));
  g.add(head);
  // sayap bening (2x, di atas toraks — kepak di world.ts): bentuk tetes
  // (ShapeGeometry, ujung membulat, pangkal sempit) menyapu ke belakang
  // di atas abdomen, seperti sayap lebah asli — BUKAN persegi putih.
  const wings: THREE.Mesh[] = [];
  for (const side of [-1, 1]) {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.quadraticCurveTo(0.10, 0.055, 0.20, 0.035);
    shape.quadraticCurveTo(0.21, 0.0, 0.16, -0.03);
    shape.quadraticCurveTo(0.08, -0.05, 0, 0);
    const w = new THREE.Mesh(new THREE.ShapeGeometry(shape, 8), wingMat);
    w.position.set(side * 0.08, 0.12, 0.02);
    w.rotation.set(-1.0, 0, side * 0.6);
    w.castShadow = false;
    g.add(w); wings.push(w);
  }
  // kaki (6x, tipis, menggantung)
  const legs: THREE.Mesh[] = [];
  for (const [lx, lz] of [[-0.07, 0.16], [0.07, 0.16], [-0.08, 0.06], [0.08, 0.06], [-0.07, -0.04], [0.07, -0.04]] as [number, number][]) {
    const leg = cyl(dark, 0.008, 0.008, 0.12, lx, -0.10, lz, 6);
    g.add(leg); legs.push(leg);
  }
  return { group: g, head, legs, wings };
};

/** SKEP (sarang anyaman): 3 tingkat mengecil + kubah + lubang masuk gelap. */
const buildSkep = (): { group: THREE.Group; frame: THREE.Mesh; cross: THREE.Group } => {
  const g = new THREE.Group();
  const straw = lam("hyStraw", () => ({ color: "#d8a860", roughness: 0.9 }));
  const strawDark = lam("hyStrawDark", () => ({ color: "#b08848", roughness: 0.9 }));
  const tiers: [number, number, number][] = [[0.30, 0.22, 0.11], [0.26, 0.14, 0.29], [0.20, 0.08, 0.45]];
  for (const [rb, rt, y] of tiers) {
    g.add(cyl(straw, rt, rb, 0.18, 0, y, 0, 18));
  }
  const dome = sph(straw, 0.20, 0, 0.54, 0, 1, 0.55, 1);
  g.add(dome);
  // garis anyaman horizontal (torus tipis di tiap tingkat)
  for (const y of [0.2, 0.38, 0.52]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.008, 6, 24), strawDark);
    ring.rotation.x = Math.PI / 2; ring.position.y = y; ring.castShadow = true;
    g.add(ring);
  }
  // lubang masuk gelap (menghadap +z)
  const hole = new THREE.Mesh(new THREE.CircleGeometry(0.05, 16),
    new THREE.MeshBasicMaterial({ color: "#140f0a" }));
  hole.position.set(0, 0.10, 0.295);
  g.add(hole);
  // bingkai sarang madu (meluncur keluar di S4 — dianimasikan world.ts):
  // bingkai kayu + sarang madu heksagon di tengah
  const cross = new THREE.Group();
  const frameMat = lam("hyFrameWood", () => ({ color: "#7a5a3a", roughness: 0.8 }));
  const combMat = lam("hyCombMat", () => ({ map: combTex(), roughness: 0.6 }));
  cross.add(box(frameMat, 0.34, 0.03, 0.03, 0, 0.14, 0));
  cross.add(box(frameMat, 0.34, 0.03, 0.03, 0, -0.14, 0));
  cross.add(box(frameMat, 0.03, 0.31, 0.03, -0.155, 0, 0));
  cross.add(box(frameMat, 0.03, 0.31, 0.03, 0.155, 0, 0));
  const comb = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.25), combMat);
  comb.position.set(0, 0, 0.005);
  cross.add(comb);
  // frame mesh = panel sarang (untuk animasi posisi world.ts)
  const frame = comb as unknown as THREE.Mesh;
  g.add(cross);
  return { group: g, frame, cross };
};

/** Pohon palem: batang melengkung 2 segmen + 8 pelepah hijau. */
const buildPalmTree = (h: number, seed: number): THREE.Group => {
  const g = new THREE.Group();
  const bark = lam("hyPalmBark", () => ({ color: "#a88868", roughness: 0.9 }));
  const leafMat = lam("hyPalmLeaf", () => ({ color: "#4a7a3a", roughness: 0.9 }));
  const lean = (hh(seed, 2) - 0.5) * 0.3;
  const trunk = cyl(bark, 0.10 * h / 6, 0.17 * h / 6, h * 0.62, 0, h * 0.31, 0, 10);
  trunk.rotation.z = lean; g.add(trunk);
  const trunk2 = cyl(bark, 0.06 * h / 6, 0.10 * h / 6, h * 0.3, lean * h * 0.4, h * 0.72, 0, 8);
  trunk2.rotation.z = lean * 1.4; g.add(trunk2);
  // pelepah: kerucut pipih LEBAR menjuntai dari puncak (bukan paku tipis)
  const topX = lean * h * 0.55, topY = h * 0.88;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + hh(seed + i, 4) * 0.4;
    const len = h * (0.32 + hh(seed + i, 6) * 0.1);
    const frond = new THREE.Mesh(new THREE.ConeGeometry(0.16 * h / 6, len, 4), leafMat);
    frond.position.set(topX + Math.cos(a) * len * 0.32, topY - len * 0.18, Math.sin(a) * len * 0.32);
    frond.rotation.set(Math.sin(a) * 2.1, 0, -Math.cos(a) * 2.1);
    frond.scale.set(1, 1, 0.55);
    frond.castShadow = true;
    g.add(frond);
  }
  // tandan kurma (bola kecil cokelat di bawah tajuk)
  g.add(sph(lam("hyDates", () => ({ color: "#a86828", roughness: 0.8 })), 0.09, topX + 0.15, topY - 0.25, 0.1, 1, 1.2, 1));
  return g;
};

/** Piramida batu pasir: kerucut 4 sisi + lapisan blok (garis horizontal samar). */
const buildPyramid = (base: number, height: number, seed: number): THREE.Group => {
  const g = new THREE.Group();
  const sand = lam(`hyPyramid${seed}`, () => ({ map: stoneTex(), roughness: 0.95 }));
  const p = new THREE.Mesh(new THREE.ConeGeometry(base * 0.72, height, 4, 1), sand);
  p.rotation.y = Math.PI / 4;
  p.position.y = height / 2;
  p.castShadow = true; p.receiveShadow = true;
  g.add(p);
  // puncak piramida (capstone, sedikit lebih gelap)
  const cap = new THREE.Mesh(new THREE.ConeGeometry(base * 0.10, height * 0.08, 4, 1),
    lam(`hyCap${seed}`, () => ({ color: "#a88858", roughness: 0.9 })));
  cap.rotation.y = Math.PI / 4;
  cap.position.y = height - height * 0.04;
  cap.castShadow = true;
  g.add(cap);
  return g;
};

export const buildBush = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []): BushSet => {
  void kit; void rays;
  const bushGroup = new THREE.Group();
  const fieldGroup = new THREE.Group();
  root.add(bushGroup, fieldGroup);

  // ---- tanah pasir (radius 60 m, tekstur sand, repeat 12x) ----
  {
    const ground = new THREE.Mesh(new THREE.CircleGeometry(60, 48),
      lam("hyGround", () => ({ map: rep(sandTex(), 12, 12) })));
    ground.rotation.x = -Math.PI / 2; ground.position.set(0, 0, 0);
    ground.receiveShadow = true;
    bushGroup.add(ground);
    // jalan pasir terang di clearing (elips, sedikit di atas tanah)
    const path = new THREE.Mesh(new THREE.CircleGeometry(2.4, 32),
      lam("hyPath", () => ({ color: "#e8cc90", roughness: 0.95 })));
    path.rotation.x = -Math.PI / 2; path.position.set(0, 0.005, 0.2); path.scale.set(1.4, 0.9, 1);
    path.receiveShadow = true;
    bushGroup.add(path);
  }
  // ---- rumput kering berbilah BANYAK: InstancedMesh ~3500 bilah ----
  {
    const bladeGeo = new THREE.BufferGeometry();
    const verts = new Float32Array([
      -0.02, 0, 0, 0.02, 0, 0, 0.014, 0.38, 0,
      -0.02, 0, 0, 0.014, 0.38, 0, -0.014, 0.38, 0,
    ]);
    bladeGeo.setAttribute("position", new THREE.BufferAttribute(verts, 3));
    bladeGeo.computeVertexNormals();
    const bladeCols = ["#c8b85e", "#a8a04a", "#d8c878"];
    const bladeMat = new THREE.MeshLambertMaterial({ color: "#ffffff", side: THREE.DoubleSide, emissive: "#3a2f10", emissiveIntensity: 0.4 });
    const N = 3500;
    const inst = new THREE.InstancedMesh(bladeGeo, bladeMat, N);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    const v = new THREE.Vector3(), sc = new THREE.Vector3();
    const col = new THREE.Color();
    for (let i = 0; i < N; i++) {
      const a = hh(i, 1) * Math.PI * 2;
      const d = 1.5 + Math.pow(hh(i, 2), 0.6) * 16.5;
      const x = Math.cos(a) * d, z = Math.sin(a) * d;
      e.set((hh(i, 3) - 0.5) * 0.25, hh(i, 4) * Math.PI * 2, (hh(i, 5) - 0.5) * 0.25);
      q.setFromEuler(e);
      const s = 0.7 + hh(i, 6) * 0.9;
      sc.set(s, s * (0.8 + hh(i, 7) * 0.6), s);
      m4.compose(v.set(x, 0, z), q, sc);
      inst.setMatrixAt(i, m4);
      col.set(bladeCols[i % 3]);
      inst.setColorAt(i, col);
    }
    inst.castShadow = false; inst.receiveShadow = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    bushGroup.add(inst);
  }
  // ---- pohon palem (10x) mengelilingi clearing, radius 7-20 m ----
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + hh(i, 13) * 0.3 + 0.35;
    // jangan ada palem di arah makam (sudut π) — menghalangi kamera S2/S7
    const da = Math.atan2(Math.sin(a - Math.PI), Math.cos(a - Math.PI));
    if (Math.abs(da) < 0.35) continue;
    const d = 9 + hh(i, 14) * 13;
    const h = 5 + hh(i, 15) * 3;
    const t = buildPalmTree(h, i + 1);
    t.position.set(Math.cos(a) * d, 0, Math.sin(a) * d);
    t.rotation.y = hh(i, 16) * Math.PI * 2;
    bushGroup.add(t);
  }
  // ---- semak kering (18x) radius 2-14 m ----
  for (let i = 0; i < 18; i++) {
    const a = hh(i, 21) * Math.PI * 2;
    const d = 4.0 + hh(i, 22) * 10;
    const px = Math.cos(a) * d, pz = Math.sin(a) * d;
    if ((px + 8) * (px + 8) + pz * pz < 12) continue;
    const s = new THREE.Group();
    const cols = ["#8a7a3a", "#7a6a30", "#9a8a42"];
    for (let k = 0; k < 5; k++) {
      s.add(sph(lam(`hyShrub${k % 3}`, () => ({ color: cols[k % 3], roughness: 0.95 })),
        0.35 * (0.6 + hh(i + k, 3) * 0.5),
        (hh(i + k, 5) - 0.5) * 0.35, 0.16, (hh(i + k, 7) - 0.5) * 0.35,
        1.1, 0.7, 1.1));
    }
    s.position.set(px, 0, pz);
    bushGroup.add(s);
  }
  // ---- batu tersebar (10x) + lempeng batu besar (meja guci) ----
  {
    for (let i = 0; i < 10; i++) {
      const a = hh(i, 31) * Math.PI * 2;
      const d = 3 + hh(i, 32) * 12;
      const r = 0.25 + hh(i, 33) * 0.55;
      const rock = sph(lam("hyRockMat", () => ({ map: stoneTex(), roughness: 0.95 })),
        r, Math.cos(a) * d, r * 0.35, Math.sin(a) * d, 1.3, 0.55, 1.0);
      rock.rotation.y = hh(i, 34) * Math.PI;
      bushGroup.add(rock);
    }
    // lempeng batu besar (x 1,7, z -1,4): silinder batu pasir, atas y 0,35
    const flat = cyl(lam("hyFlatRock", () => ({ map: stoneTex(), roughness: 0.95 })),
      0.75, 0.85, 0.3, 1.7, 0.15, -1.4, 24);
    bushGroup.add(flat);
    const flatTop = new THREE.Mesh(new THREE.CircleGeometry(0.72, 24),
      lam("hyFlatTop", () => ({ color: "#d8c098", roughness: 0.95 })));
    flatTop.rotation.x = -Math.PI / 2; flatTop.position.set(1.7, 0.302, -1.4);
    flatTop.receiveShadow = true;
    bushGroup.add(flatTop);
  }
  // ---- piramida (3x, utara, z -25..-40) ----
  {
    const p1 = buildPyramid(16, 13, 1); p1.position.set(-18, 0, -30); bushGroup.add(p1);
    const p2 = buildPyramid(20, 17, 2); p2.position.set(5, 0, -38); bushGroup.add(p2);
    const p3 = buildPyramid(12, 9, 3); p3.position.set(22, 0, -28); bushGroup.add(p3);
  }
  // ---- bukit pasir jauh (3 bola pipih, radius 45-55 m) ----
  for (let i = 0; i < 3; i++) {
    const a = 2.2 + i * 1.1;
    const hill = sph(lam(`hyHill${i}`, () => ({ color: ["#d8b878", "#c8a868", "#e0c088"][i], roughness: 1 })),
      18, Math.cos(a) * 48, -1, Math.sin(a) * 48, 1.4, 0.22, 1.0);
    hill.castShadow = false;
    bushGroup.add(hill);
  }
  // ---- tumpukan guci: di atas lempeng batu + di atas peti kayu + tersebar ----
  const jarPileRock = buildJarPile(5, 0.31, 1.7, -1.4, 101);
  bushGroup.add(jarPileRock);
  const jarPileLog = buildJarPile(3, 0.45, 2.6, 0.8, 202);
  bushGroup.add(jarPileLog);
  // guci tersebar di pasir (8 guci)
  for (let i = 0; i < 8; i++) {
    const a = hh(i, 51) * Math.PI * 2;
    const d = 2.5 + hh(i, 52) * 4;
    const j = buildSealedJar(0.14);
    j.position.set(Math.cos(a) * d, 0, Math.sin(a) * d);
    j.rotation.y = hh(i, 53) * Math.PI;
    bushGroup.add(j);
  }
  // ---- guci jatuh S7 (grup, diposisikan per frame di world.ts) ----
  const jarDropGroup = new THREE.Group();
  jarDropGroup.add(buildSealedJar(0.16));
  jarDropGroup.visible = false;
  bushGroup.add(jarDropGroup);
  // ---- guci madu di tangan Raka (grup, diposisikan per frame di world.ts) ----
  const jarInHandGroup = new THREE.Group();
  jarInHandGroup.add(buildJar(0.22)); // diperbesar supaya terbaca di frame
  jarInHandGroup.visible = false;
  bushGroup.add(jarInHandGroup);

  // ---- makam (pusat -8,0,0): fasad + pintu + ruang dalam + bangku guci + obor ----
  let tombSign: THREE.Mesh;
  {
    const g = fieldGroup;
    const stone = lam("hyTombStone", () => ({ map: stoneTex(), roughness: 0.95 }));
    const stoneDark = lam("hyTombDark", () => ({ color: "#a88858", roughness: 0.95 }));
    // fasad: dinding menghadap +x (timur), pintu 1,6 m lebar di tengah
    // pilar kiri/kanan + ambang atas + dinding samping + dinding belakang (x -10,4)
    g.add(box(stone, 0.5, 2.8, 1.6, -8, 1.4, -1.6)); // pilar utara
    g.add(box(stone, 0.5, 2.8, 1.6, -8, 1.4, 1.6)); // pilar selatan
    g.add(box(stone, 0.5, 0.8, 1.6, -8, 2.4, 0)); // ambang atas (di atas pintu)
    g.add(box(stone, 0.5, 0.4, 4.8, -8, 2.6, 0)); // mahkota fasad
    // lantai batu ruang dalam (x -8..-10,4)
    const floor = box(stoneDark, 2.6, 0.08, 4.8, -9.2, 0.04, 0);
    floor.receiveShadow = true;
    g.add(floor);
    // dinding belakang + dinding samping ruang dalam
    g.add(box(stone, 0.4, 2.8, 4.8, -10.4, 1.4, 0));
    g.add(box(stone, 2.4, 2.8, 0.4, -9.2, 1.4, -2.4));
    g.add(box(stone, 2.4, 2.8, 0.4, -9.2, 1.4, 2.4));
    // PINTU TERBUKA: tidak ada bidang hitam menutupi pintu (cacat still
    // S2/S7: pintu hitam pekat menutupi seluruh ruang dalam + bangku guci).
    // Pintu batu (lempeng 1,5 x 1,9 m) sudah digeser ke samping, bersandar
    // di pilar utara luar — ruang dalam terlihat, diterangi obor.
    const doorSlab = box(stone, 0.15, 1.9, 1.5, -7.55, 0.95, -2.0, 0.5);
    doorSlab.rotation.z = 0.12;
    g.add(doorSlab);
    // bangku guci di dalam (x -9,3): meja batu + 5 guci tersegel
    g.add(box(stoneDark, 0.7, 0.08, 2.2, -9.3, 0.78, 0.3));
    for (const [lx, lz] of [[-0.25, -0.32], [0.25, -0.32], [-0.25, 0.32], [0.25, 0.32]] as [number, number][]) {
      g.add(box(stoneDark, 0.07, 0.76, 0.07, -9.3 + lx, 0.38, 0.3 + lz));
    }
    const benchJars = buildJarPile(5, 0.83, -9.3, 0.3, 301, 0.14);
    g.add(benchJars);
    // obor (2x, di sisi pintu): tiang + api kerucut emissive
    for (const tz of [-1.9, 1.9]) {
      const pole = cyl(lam("hyTorchPole", () => ({ color: "#5a3a22", roughness: 0.9 })), 0.03, 0.035, 1.1, -7.6, 0.55, tz, 8);
      g.add(pole);
      const flame = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.28, 10),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(3.0, 1.6, 0.5) }));
      flame.position.set(-7.6, 1.25, tz);
      g.add(flame);
    }
    // papan "TOMB OF TUTANKHAMUN — VALLEY OF THE KINGS 1922" di fasad,
    // sisi selatan (menghadap kamera S2 dari arah +z)
    const post = cyl(lam("hyTombPost", () => ({ color: "#6a4a2a", roughness: 0.85 })), 0.03, 0.03, 1.4, -6.8, 0.7, 2.6, 8);
    g.add(post);
    tombSign = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.375),
      new THREE.MeshLambertMaterial({ map: signTex("TOMB OF TUTANKHAMUN", "VALLEY OF THE KINGS 1922", "#8a6a42", "#f2ede4") }));
    tombSign.position.set(-6.8, 1.55, 2.6);
    tombSign.rotation.y = 0.3;
    g.add(tombSign);
  }
  // ---- sarang (2,6, 0,8): dudukan kayu + skep + papan "HONEY HIVE" ----
  let fieldSign: THREE.Mesh;
  {
    const g = bushGroup;
    const wood = lam("hyHiveWood", () => ({ color: "#6a4a2a", roughness: 0.75 }));
    g.add(box(wood, 0.9, 0.05, 0.7, 2.6, 0.78, 0.8));
    for (const [lx, lz] of [[-0.4, -0.3], [0.4, -0.3], [-0.4, 0.3], [0.4, 0.3]] as [number, number][]) {
      g.add(box(wood, 0.06, 0.76, 0.06, 2.6 + lx, 0.38, 0.8 + lz));
    }
    const post = cyl(lam("hyHivePost", () => ({ color: "#6a4a2a", roughness: 0.85 })), 0.03, 0.03, 1.4, 3.6, 0.7, -0.4, 8);
    g.add(post);
    fieldSign = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.275),
      new THREE.MeshLambertMaterial({ map: signTex("HONEY HIVE", "NILE VALLEY", "#8a6a42", "#f2ede4") }));
    fieldSign.position.set(3.6, 1.5, -0.4);
    fieldSign.rotation.y = -0.3;
    g.add(fieldSign);
    // peti peralatan di samping dudukan
    g.add(box(lam("hyKitBox", () => ({ color: "#8a6a42", roughness: 0.85 })), 0.45, 0.3, 0.35, 3.6, 0.15, 1.6));
  }
  // ---- model sarang (grup, di atas dudukan; visible per frame di world.ts) ----
  const skep = buildSkep();
  skep.group.position.set(2.6, 0.82, 0.8);
  skep.group.rotation.y = -0.4;
  bushGroup.add(skep.group);
  // ---- guci terbuka saat hujan S6 (di tangan Raka — diposisikan world.ts) ----
  const rainJarGroup = new THREE.Group();
  {
    const openJar = buildJar(0.22);
    // tanpa tutup: tutup disembunyikan dengan menutupinya? — bangun ulang tanpa tutup:
    openJar.children = openJar.children.filter((c) => c.position.y < 0.24 * 0.22 / 0.16);
    rainJarGroup.add(openJar);
    // madu keruh (pucat + gelembung kecil)
    const cloudy = sph(lam("hyCloudyHoney", () => ({ color: "#d8c890", roughness: 0.4 })), 0.06, 0, 0.05, 0, 1, 0.3, 1);
    rainJarGroup.add(cloudy);
    for (let i = 0; i < 5; i++) {
      rainJarGroup.add(sph(lam("hyBubble", () => ({ color: "#f2e8c8", roughness: 0.3 })), 0.012, (hh(i, 61) - 0.5) * 0.08, 0.07 + hh(i, 62) * 0.02, (hh(i, 63) - 0.5) * 0.08, 1, 1, 1));
    }
  }
  rainJarGroup.visible = false;
  bushGroup.add(rainJarGroup);
  // ---- buku catatan lapangan (di tangan Raka S2/S7 — diposisikan world.ts) ----
  const notebookGroup = new THREE.Group();
  {
    notebookGroup.add(box(lam("hyNotebook", () => ({ color: "#f2ede4", roughness: 0.9 })), 0.16, 0.012, 0.22, 0, 0, 0));
    notebookGroup.add(box(lam("hyNotebookCover", () => ({ color: "#5a6a4a", roughness: 0.85 })), 0.165, 0.006, 0.225, 0, -0.008, 0));
  }
  notebookGroup.visible = false;
  bushGroup.add(notebookGroup);
  // ---- lebah 3D (grup, diposisikan per frame di world.ts) ----
  const bee = buildBee();
  bushGroup.add(bee.group);
  // ---- hujan S6 (grup, visible + opacity dari rainAt di world.ts) ----
  const rainGroup = new THREE.Group();
  {
    // garis hujan: tipis (r 0,003), pendek (0,35 m), biru pucat — BUKAN
    // garis hitam tebal (cacat still S6: hujan terbaca seperti goresan).
    const streakGeo = new THREE.CylinderGeometry(0.003, 0.003, 0.35, 4);
    const streakMat = new THREE.MeshBasicMaterial({ color: "#c8d4ea", transparent: true, opacity: 0.45 });
    const N = 240;
    const inst = new THREE.InstancedMesh(streakGeo, streakMat, N);
    const m4 = new THREE.Matrix4();
    for (let i = 0; i < N; i++) {
      const x = 0.6 + (hh(i, 71) - 0.5) * 6;
      const z = 0.2 + (hh(i, 72) - 0.5) * 4;
      const y = hh(i, 73) * 3;
      m4.makeTranslation(x, y, z);
      inst.setMatrixAt(i, m4);
    }
    inst.instanceMatrix.needsUpdate = true;
    rainGroup.add(inst);
  }
  rainGroup.visible = false;
  bushGroup.add(rainGroup);

  return {
    bushGroup, fieldGroup,
    beeGroup: bee.group, beeHead: bee.head, beeLegs: bee.legs, beeWings: bee.wings,
    jarInHandGroup, hiveModelGroup: skep.group, combFrame: skep.frame,
    hiveCrossSection: skep.cross, rainJarGroup, notebookGroup,
    jarDropGroup, jarPileRock, jarPileLog,
    tombSign, fieldSign, rainGroup,
  };
};
export const buildPrison = buildBush;
export const buildShip = buildBush;
