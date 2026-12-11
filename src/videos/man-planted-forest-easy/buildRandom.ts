// Static scenery for One Man Planted an Entire Forest — Alone — Video 122.
// SATU dunia statis (buildForest): gundukan pasir Sungai Brahmaputra, Majuli,
// Assam + Hutan Molai di timur, dalam SATU dunia statis:
// - GUNDUKAN PASIR (pusat 0,0,0): pasir sungai putih-krem bertekstur + rumput
//   kering jarang (InstancedMesh, ~1500 bilah) + batu tersebar + 5 ular mati.
// - SUNGAI BRAHMAPUTRA (z +6..+60): air biru-hijau beriak + tepi pasir basah.
// - BARIS BIBIT (z 0,5, x -1,4..1,4): 8 bibit bambu muda — tumbuh di S4
//   (skala Y dianimasikan world.ts via saplingGrowAt).
// - GUBUK DESA (x -7, z -4) + (x -9, z -2): dinding lumpur + atap jerami
//   kerucut + pintu gelap (ref 04: desa Assam).
// - HUTAN MOLAI (pusat 7,0,-1): rumpun bambu lebat (40 batang + tajuk) +
//   8 pohon besar berbatang + tajuk berlapis + semak — skala grup
//   dianimasikan world.ts via bambooGrowAt (0,25 bibit -> 1,0 hutan lebat).
// - HEWAN 3D (ref 05-08): GAJAH ASIA (telinga kecil, gading pendek, berjalan
//   S6) + HARIMAU BENGAL (loreng oranye-hitam, berbaring di teduh) + BADAK
//   INDIA (cula satu, kulit berlipat seperti baju besi, merumput) + 3 RUSA
//   (cokelat berbintik putih, merumput) + 3 BURUNG (terbang S5).
// - PAPAN DIEGETIK "MOLAI FOREST — ASSAM 1979" di tepi hutan.
// - BUKIT JAUH + LANGIT: bukit hijau-biru rendah di kejauhan (bola pipih
//   besar), tanah meluas radius 60 m.
// Bentuk/warna/proporsi = ref-photos/01-10 (REFERENCES.md).
// Anti-flicker: bidang tanah/batu berjarak 0,05-0,1 m, tidak koplanar.
// BLOOM: sumber cahaya HARUS HDR (warna > 1,0) — matahari golden hour +
// cakram matahari di world.ts.
import * as THREE from "three";
import { lam, Kit, Ray } from "./build";
import { ctex, rep } from "./paint";

export type ForestSet = {
  forestGroup: THREE.Group; groveGroup: THREE.Group; saplingRowGroup: THREE.Group;
  elephantGroup: THREE.Group; elephantHead: THREE.Group; elephantLegs: THREE.Mesh[]; elephantTrunk: THREE.Group;
  tigerGroup: THREE.Group; tigerHead: THREE.Group;
  rhinoGroup: THREE.Group; rhinoHead: THREE.Group;
  deerGroup: THREE.Group; deerHeads: THREE.Group[];
  snakeGroup: THREE.Group; saplingInHandGroup: THREE.Group; shovelGroup: THREE.Group;
  birdGroup: THREE.Group; birds: THREE.Mesh[];
  molaiSign: THREE.Mesh;
};
export type BushSet = ForestSet;
export type PrisonSet = ForestSet;
export type ShipSet = ForestSet;
export type RandomSet = ForestSet;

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

/** Pasir sungai putih-krem (ref 04): base #e8dcc0 + blotch + bintik. */
const sandTex = () => ctex("mfSand", 512, 512, (g, r) => {
  g.fillStyle = "#e8dcc0"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) {
    const x = r() * 512, y = r() * 512, rad = 2 + r() * 26;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    const dark = r() > 0.5;
    gr.addColorStop(0, dark ? "rgba(190,170,130,0.20)" : "rgba(240,230,200,0.20)");
    gr.addColorStop(1, "rgba(232,220,192,0)");
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill();
  }
  for (let i = 0; i < 2200; i++) {
    g.fillStyle = r() > 0.5 ? "rgba(160,140,100,0.16)" : "rgba(250,244,220,0.12)";
    g.fillRect(r() * 512, r() * 512, 2 + r() * 3, 2 + r() * 3);
  }
});
/** Air Brahmaputra: biru-hijau #4a7a8a + riak terang. */
const waterTex = () => ctex("mfWater", 512, 512, (g, r) => {
  g.fillStyle = "#4a7a8a"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 500; i++) {
    const x = r() * 512, y = r() * 512;
    g.strokeStyle = r() > 0.5 ? "rgba(180,220,230,0.18)" : "rgba(40,90,110,0.18)";
    g.lineWidth = 1 + r() * 2;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + 20 + r() * 40, y + (r() - 0.5) * 6); g.stroke();
  }
  for (let i = 0; i < 60; i++) {
    const x = r() * 512, y = r() * 512, rad = 6 + r() * 20;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, "rgba(200,235,240,0.10)"); gr.addColorStop(1, "rgba(74,122,138,0)");
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill();
  }
});
/** Kulit bambu: hijau muda #7aaa4a + garis ruas horizontal gelap. */
const bambooTex = () => ctex("mfBamboo", 128, 256, (g, r) => {
  g.fillStyle = "#7aaa4a"; g.fillRect(0, 0, 128, 256);
  for (let y = 0; y < 256; y += 32) {
    g.fillStyle = "rgba(60,100,40,0.55)"; g.fillRect(0, y, 128, 4);
    g.fillStyle = "rgba(200,230,150,0.25)"; g.fillRect(0, y + 4, 128, 2);
  }
  for (let i = 0; i < 40; i++) {
    g.fillStyle = r() > 0.5 ? "rgba(90,130,60,0.15)" : "rgba(170,210,120,0.12)";
    g.fillRect(r() * 128, r() * 256, 2 + r() * 3, 6 + r() * 14);
  }
});
/** Kulit kayu pohon besar: cokelat-abu + garis vertikal + bercak. */
const barkTex = () => ctex("mfBark", 256, 512, (g, r) => {
  g.fillStyle = "#6a5138"; g.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 90; i++) {
    const x = r() * 256;
    g.strokeStyle = r() > 0.5 ? "rgba(40,28,18,0.25)" : "rgba(150,120,88,0.22)";
    g.lineWidth = 1 + r() * 4;
    g.beginPath(); g.moveTo(x, 0); g.lineTo(x + (r() - 0.5) * 30, 512); g.stroke();
  }
  for (let i = 0; i < 40; i++) {
    const x = r() * 256, y = r() * 512, rad = 6 + r() * 18;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, "rgba(40,28,18,0.18)"); gr.addColorStop(1, "rgba(106,81,56,0)");
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill();
  }
});
/** Kulit gajah Asia: abu-abu #8a8a86 + kerut (garis pendek) + bercak. */
const elephantTex = () => ctex("mfElephant", 256, 256, (g, r) => {
  g.fillStyle = "#8a8a86"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 400; i++) {
    const x = r() * 256, y = r() * 256, a = r() * Math.PI;
    g.strokeStyle = r() > 0.5 ? "rgba(70,70,66,0.25)" : "rgba(170,170,164,0.22)";
    g.lineWidth = 1 + r() * 1.5;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * (4 + r() * 10), y + Math.sin(a) * (4 + r() * 10)); g.stroke();
  }
  for (let i = 0; i < 24; i++) {
    const x = r() * 256, y = r() * 256, rad = 8 + r() * 20;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, r() > 0.5 ? "rgba(60,60,58,0.14)" : "rgba(180,180,174,0.12)");
    gr.addColorStop(1, "rgba(138,138,134,0)");
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill();
  }
});
/** Bulu harimau Bengal: oranye #d8842a + loreng hitam vertikal. */
const tigerTex = () => ctex("mfTiger", 256, 256, (g, r) => {
  g.fillStyle = "#d8842a"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 46; i++) {
    const x = r() * 256;
    g.fillStyle = "rgba(20,14,10,0.85)";
    g.beginPath();
    g.moveTo(x, 0);
    g.bezierCurveTo(x + 14, 85, x - 14, 170, x + 6, 256);
    g.lineTo(x + 16, 256);
    g.bezierCurveTo(x + 2, 170, x + 24, 85, x + 10, 0);
    g.closePath(); g.fill();
  }
  for (let i = 0; i < 300; i++) {
    g.fillStyle = r() > 0.5 ? "rgba(120,60,20,0.12)" : "rgba(240,180,100,0.10)";
    g.fillRect(r() * 256, r() * 256, 2 + r() * 3, 2 + r() * 3);
  }
});
/** Kulit badak India: abu-cokelat #8a7d74 + lipatan gelap horizontal (baju besi). */
const rhinoTex = () => ctex("mfRhino", 256, 256, (g, r) => {
  g.fillStyle = "#8a7d74"; g.fillRect(0, 0, 256, 256);
  for (let y = 40; y < 256; y += 52) {
    g.fillStyle = "rgba(50,42,36,0.35)"; g.fillRect(0, y, 256, 5);
    g.fillStyle = "rgba(190,175,160,0.18)"; g.fillRect(0, y + 5, 256, 3);
  }
  for (let i = 0; i < 500; i++) {
    g.fillStyle = r() > 0.5 ? "rgba(60,52,44,0.14)" : "rgba(190,180,165,0.12)";
    g.fillRect(r() * 256, r() * 256, 2 + r() * 3, 2 + r() * 3);
  }
});
/** Bulu rusa chital: cokelat #a8763e + bintik putih. */
const deerTex = () => ctex("mfDeer", 256, 256, (g, r) => {
  g.fillStyle = "#a8763e"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 160; i++) {
    g.fillStyle = "rgba(245,240,225,0.9)";
    g.beginPath(); g.arc(r() * 256, r() * 256, 2 + r() * 3, 0, Math.PI * 2); g.fill();
  }
  for (let i = 0; i < 200; i++) {
    g.fillStyle = r() > 0.5 ? "rgba(90,60,30,0.12)" : "rgba(200,160,110,0.10)";
    g.fillRect(r() * 256, r() * 256, 2 + r() * 3, 2 + r() * 3);
  }
});
/** Jerami atap gubuk: kuning-cokelat #c8a85e + garis. */
const thatchTex = () => ctex("mfThatch", 256, 256, (g, r) => {
  g.fillStyle = "#c8a85e"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 300; i++) {
    const x = r() * 256, y = r() * 256;
    g.strokeStyle = r() > 0.5 ? "rgba(120,90,40,0.30)" : "rgba(230,200,130,0.25)";
    g.lineWidth = 1 + r() * 1.5;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 8, y + 8 + r() * 16); g.stroke();
  }
});
/** Granit: abu-cokelat + speckle kasar. */
const rockTex = () => ctex("mfRock", 256, 256, (g, r) => {
  g.fillStyle = "#8a7d6c"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1200; i++) {
    g.fillStyle = r() > 0.5 ? "rgba(60,52,44,0.18)" : "rgba(190,178,158,0.14)";
    g.fillRect(r() * 256, r() * 256, 2 + r() * 4, 2 + r() * 4);
  }
});
/** Teks diegetik papan — kanvas 1024x256, teks HARUS muat. */
const signTex = (line1: string, line2: string, bg: string, fg: string) => ctex(`mfSign_${line1}_${line2}`, 1024, 256, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, 1024, 256);
  g.strokeStyle = fg; g.lineWidth = 10; g.strokeRect(8, 8, 1008, 240);
  g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = "900 84px Arial, sans-serif";
  g.fillText(line1, 512, 84);
  g.font = "900 58px Arial, sans-serif";
  g.fillText(line2, 512, 186);
});

/** Satu batang bambu: silinder hijau beruas + 2-3 gugus daun di puncak. */
const buildBamboo = (h: number, seed: number): THREE.Group => {
  const g = new THREE.Group();
  const culm = cyl(lam("mfBambooMat", () => ({ map: bambooTex(), roughness: 0.8 })),
    0.05 * h / 5, 0.07 * h / 5, h, 0, h / 2, 0, 10);
  culm.rotation.z = (hh(seed, 2) - 0.5) * 0.12;
  g.add(culm);
  const leafMat = lam("mfBambooLeaf", () => ({ color: "#4a7a3a", roughness: 0.9 }));
  for (let i = 0; i < 3; i++) {
    const leaf = sph(leafMat, 0.28 * h / 5,
      (hh(seed + i, 4) - 0.5) * 0.5, h * (0.92 + hh(seed + i, 6) * 0.08), (hh(seed + i, 8) - 0.5) * 0.5,
      1.4, 0.35, 0.7);
    leaf.rotation.y = hh(seed + i, 10) * Math.PI;
    g.add(leaf);
  }
  return g;
};
/** Pohon besar hutan: batang cokelat 2 segmen + tajuk hijau berlapis 4-6 bola pipih. */
const buildBigTree = (h: number, seed: number): THREE.Group => {
  const g = new THREE.Group();
  const bark = lam("mfBarkMat", () => ({ map: barkTex(), roughness: 0.9 }));
  const lean = (hh(seed, 2) - 0.5) * 0.2;
  const trunk = cyl(bark, 0.14 * h / 8, 0.24 * h / 8, h * 0.6, 0, h * 0.3, 0, 10);
  trunk.rotation.z = lean; g.add(trunk);
  const trunk2 = cyl(bark, 0.08 * h / 8, 0.14 * h / 8, h * 0.3, lean * h * 0.4, h * 0.7, 0, 8);
  trunk2.rotation.z = lean * 1.4; g.add(trunk2);
  const br1 = cyl(bark, 0.03 * h / 8, 0.06 * h / 8, h * 0.22, lean * h * 0.5, h * 0.66, 0, 6);
  br1.rotation.z = 0.7; g.add(br1);
  const br2 = cyl(bark, 0.03 * h / 8, 0.05 * h / 8, h * 0.18, -lean * h * 0.4, h * 0.64, 0, 6);
  br2.rotation.z = -0.8; g.add(br2);
  const leafCols = ["#3a6a2e", "#4a7a3a", "#2e5a26", "#5a8a42"];
  const nLobe = 4 + Math.floor(hh(seed, 4) * 3);
  for (let i = 0; i < nLobe; i++) {
    const lr = (1.0 + hh(seed + i, 6) * 1.0) * h / 8;
    const leaf = sph(lam(`mfLeaf${i % 4}`, () => ({ color: leafCols[i % 4], roughness: 0.9 })),
      lr, (hh(seed + i, 8) - 0.5) * 2.0 * h / 8, h * (0.8 + hh(seed + i, 10) * 0.24), (hh(seed + i, 12) - 0.5) * 2.0 * h / 8,
      1.2, 0.7, 1.2);
    g.add(leaf);
  }
  return g;
};
/** Semak: bola pipih hijau gelap bergerombol. */
const buildShrub = (r: number, seed: number): THREE.Group => {
  const g = new THREE.Group();
  const cols = ["#2e5a26", "#3a6a2e", "#24481e"];
  for (let i = 0; i < 5; i++) {
    g.add(sph(lam(`mfShrub${i % 3}`, () => ({ color: cols[i % 3], roughness: 0.95 })),
      r * (0.6 + hh(seed + i, 3) * 0.5),
      (hh(seed + i, 5) - 0.5) * r, r * 0.45, (hh(seed + i, 7) - 0.5) * r,
      1.1, 0.7, 1.1));
  }
  return g;
};
/** Gubuk desa Assam: dinding lumpur + atap jerami kerucut + pintu gelap. */
const buildHut = (seed: number): THREE.Group => {
  const g = new THREE.Group();
  const mud = lam("mfMud", () => ({ color: "#b89a6a", roughness: 0.95 }));
  const thatch = lam("mfThatchMat", () => ({ map: thatchTex(), roughness: 0.95 }));
  const dark = new THREE.MeshBasicMaterial({ color: "#241a12" });
  g.add(box(mud, 2.2, 1.8, 1.8, 0, 0.9, 0));
  const roof = new THREE.Mesh(new THREE.ConeGeometry(1.9, 1.4, 4), thatch);
  roof.position.set(0, 2.5, 0); roof.rotation.y = Math.PI / 4 + hh(seed, 2) * 0.3;
  roof.castShadow = true; roof.receiveShadow = true;
  g.add(roof);
  const door = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 1.2), dark);
  door.position.set(0, 0.6, 0.91); g.add(door);
  // 2 jendela kecil
  for (const wx of [-0.7, 0.7]) {
    const win = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.4), dark);
    win.position.set(wx, 1.2, 0.91); g.add(win);
  }
  // tiang bambu di depan + pagar anyaman rendah
  g.add(cyl(lam("mfHutPost", () => ({ color: "#7aaa4a", roughness: 0.85 })), 0.04, 0.04, 1.6, -1.4, 0.8, 0.6, 8));
  g.add(cyl(lam("mfHutPost", () => ({ color: "#7aaa4a", roughness: 0.85 })), 0.04, 0.04, 1.6, 1.4, 0.8, 0.6, 8));
  return g;
};
/** Ular mati: tubuh huruf-S tergeletak di pasir (TubeGeometry mengikuti kurva
 *  Catmull-Rom — ular ASLI tidak pernah melingkar sempurna; torus busur 200°
 *  di versi lama terbaca sebagai CINCIN EMAS di still S6, f700). Kulit cokelat
 *  gelap kusam (ular mati kekeringan), kepala pipih di ujung, ekor meruncing. */
const buildSnake = (seed: number): THREE.Group => {
  const g = new THREE.Group();
  const skin = lam(`mfSnake${seed % 3}`, () => ({ color: ["#4a3a24", "#54432c", "#3e301e"][seed % 3], roughness: 0.85 }));
  // kurva-S: 5 titik kontrol, panjang ~0,9 m, meliuk di bidang pasir (y ~0,045)
  const pts = [
    new THREE.Vector3(-0.45, 0.045, (hh(seed, 11) - 0.5) * 0.2),
    new THREE.Vector3(-0.2, 0.045, 0.14 + (hh(seed, 12) - 0.5) * 0.1),
    new THREE.Vector3(0.05, 0.045, -0.1 + (hh(seed, 13) - 0.5) * 0.1),
    new THREE.Vector3(0.28, 0.045, 0.12),
    new THREE.Vector3(0.45, 0.045, -0.02 + (hh(seed, 14) - 0.5) * 0.12),
  ];
  const curve = new THREE.CatmullRomCurve3(pts);
  const body = new THREE.Mesh(new THREE.TubeGeometry(curve, 32, 0.042, 8, false), skin);
  body.castShadow = true; body.receiveShadow = true;
  g.add(body);
  // kepala pipih di ujung awal kurva (menghadap arah -x)
  const head = sph(skin, 0.07, -0.5, 0.05, (hh(seed, 11) - 0.5) * 0.2, 1.5, 0.55, 1.0);
  g.add(head);
  // ekor meruncing di ujung akhir kurva
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.18, 8), skin);
  tail.position.set(0.52, 0.04, -0.02);
  tail.rotation.z = -Math.PI / 2 + 0.3; tail.castShadow = true;
  g.add(tail);
  g.rotation.y = hh(seed, 5) * Math.PI * 2;
  return g;
};
/** Bibit bambu muda di tangan: batang ramping hijau + 4-5 daun sempit. */
const buildSapling = (): THREE.Group => {
  const g = new THREE.Group();
  const stem = cyl(lam("mfSaplingStem", () => ({ color: "#5a8a3a", roughness: 0.7 })), 0.012, 0.018, 0.34, 0, 0.17, 0, 8);
  g.add(stem);
  const leafMat = lam("mfSaplingLeaf", () => ({ color: "#3a6a2e", roughness: 0.85 }));
  for (let i = 0; i < 5; i++) {
    const leaf = sph(leafMat, 0.05, (hh(i, 3) - 0.5) * 0.12, 0.3 + hh(i, 5) * 0.06, (hh(i, 7) - 0.5) * 0.12, 1.8, 0.25, 0.6);
    leaf.rotation.y = hh(i, 9) * Math.PI;
    g.add(leaf);
  }
  // gumpalan tanah di akar
  g.add(sph(lam("mfSaplingSoil", () => ({ color: "#6a4a2a", roughness: 0.95 })), 0.035, 0, 0.02, 0, 1.2, 0.6, 1.2));
  return g;
};
/** Sekop kecil: gagang kayu + bilah logam. */
const buildShovel = (): THREE.Group => {
  const g = new THREE.Group();
  const handle = cyl(lam("mfShovelWood", () => ({ color: "#8a6a42", roughness: 0.8 })), 0.018, 0.018, 0.5, 0, 0.25, 0, 8);
  g.add(handle);
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.14, 0.015),
    lam("mfShovelBlade", () => ({ color: "#9aa0a4", roughness: 0.4, metalness: 0.6 })));
  blade.position.set(0, -0.05, 0); blade.castShadow = true;
  g.add(blade);
  return g;
};
/** GAJAH ASIA (ref 06): badan besar abu-abu, kepala besar, telinga KECIL,
 *  gading pendek, belalai melengkung, kaki tiang 4x, ekor + jumbai.
 *  Skala dunia: tinggi bahu ~2,7 m, panjang ~3 m. Kepala di +z lokal. */
const buildElephant = (): { group: THREE.Group; head: THREE.Group; trunk: THREE.Group; legs: THREE.Mesh[] } => {
  const g = new THREE.Group();
  const skin = lam("mfElephantMat", () => ({ map: elephantTex(), roughness: 0.95 }));
  const skinDark = lam("mfElephantDark", () => ({ color: "#6a6a66", roughness: 0.95 }));
  const ivory = lam("mfIvory", () => ({ color: "#f2ede0", roughness: 0.5 }));
  const eyeMat = lam("mfElephantEye", () => ({ color: "#14100c", roughness: 0.3 }));
  // badan: BAHU + PINGGUL (dua bola tumpang tindih) + perut menggantung —
  // gajah asli dari samping: punuk bahu tinggi, punggung melekuk, pinggul
  // membulat. SATU bola = "balon" (still S9 f1350-f1540, 3 ronde gagal).
  const shoulder = sph(skin, 1.0, 0, 1.7, 0.55, 1.05, 1.0, 0.92);
  g.add(shoulder);
  const hip = sph(skin, 0.92, 0, 1.6, -0.75, 0.95, 0.95, 0.88);
  g.add(hip);
  const belly = sph(skinDark, 0.8, 0, 1.1, -0.1, 1.35, 0.7, 0.82);
  g.add(belly);
  const hump = sph(skin, 0.7, 0, 2.15, 0.6, 1.2, 0.65, 0.8);
  g.add(hump);
  // kepala (grup sendiri — belalai + telinga bergerak di world.ts)
  const head = new THREE.Group();
  head.position.set(0, 2.0, 1.15);
  const skull = sph(skin, 0.72, 0, 0, 0, 1.0, 1.05, 0.95);
  head.add(skull);
  // telinga khas gajah Asia: tetap lebih kecil dari Afrika, tapi CUKUP BESAR
  // & terang supaya terbaca dari samping (0,28 terlalu kecil = hilang).
  const earMat = lam("mfElephantEar", () => ({ color: "#a8a8a0", roughness: 0.95 }));
  head.add(sph(earMat, 0.46, -0.62, 0.05, -0.02, 0.3, 1.0, 0.85));
  head.add(sph(earMat, 0.46, 0.62, 0.05, -0.02, 0.3, 1.0, 0.85));
  // mata kecil
  head.add(sph(eyeMat, 0.05, -0.28, 0.12, 0.5, 1, 1, 1));
  head.add(sph(eyeMat, 0.05, 0.28, 0.12, 0.5, 1, 1, 1));
  // gading pendek (gajah Asia jantan)
  for (const sx of [-1, 1]) {
    const tusk = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.85, 8), ivory);
    tusk.position.set(sx * 0.22, -0.35, 0.55);
    tusk.rotation.x = Math.PI / 2 + 0.5; tusk.castShadow = true;
    head.add(tusk);
  }
  g.add(head);
  // belalai: 3 segmen silinder mengecil, melengkung ke bawah (grup sendiri)
  const trunk = new THREE.Group();
  trunk.position.set(0, 1.85, 1.75);
  // belalai LEBIH GELAP dari badan (skinDark): kolom vertikal gelap di depan
  // kepala = ciri gajah yang terbaca dari jauh; ujung sampai dekat tanah.
  const t1 = cyl(skinDark, 0.22, 0.26, 0.85, 0, -0.35, 0.1, 10); t1.rotation.x = 0.25;
  const t2 = cyl(skinDark, 0.15, 0.19, 0.75, 0, -0.95, 0.3, 10); t2.rotation.x = 0.5;
  const t3 = cyl(skinDark, 0.1, 0.14, 0.65, 0, -1.45, 0.55, 10); t3.rotation.x = 0.9;
  trunk.add(t1, t2, t3);
  g.add(trunk);
  // kaki tiang 4x + telapak
  const legs: THREE.Mesh[] = [];
  for (const [lx, lz] of [[-0.65, 0.9], [0.65, 0.9], [-0.65, -0.9], [0.65, -0.9]] as [number, number][]) {
    const leg = cyl(skinDark, 0.22, 0.24, 1.6, lx, 0.8, lz, 12);
    g.add(leg); legs.push(leg);
    const foot = cyl(skinDark, 0.26, 0.28, 0.18, lx, 0.09, lz, 12);
    g.add(foot);
  }
  // ekor + jumbai
  const tail = cyl(skinDark, 0.06, 0.07, 0.9, 0, 1.6, -1.55, 8);
  tail.rotation.x = 0.25; g.add(tail);
  g.add(sph(skinDark, 0.09, 0, 1.15, -1.65, 1, 1.4, 1));
  return { group: g, head, trunk, legs };
};
/** HARIMAU BENGAL (ref 05): oranye loreng, berbaring di teduh, kepala tegak. */
const buildTiger = (): { group: THREE.Group; head: THREE.Group } => {
  const g = new THREE.Group();
  const fur = lam("mfTigerMat", () => ({ map: tigerTex(), roughness: 0.9 }));
  const cream = lam("mfTigerCream", () => ({ color: "#f2e8d5", roughness: 0.9 }));
  const eyeMat = lam("mfTigerEye", () => ({ color: "#c8a02a", roughness: 0.3 }));
  // badan berbaring: bola pipih (panjang 1,7, tinggi 0,6)
  const body = sph(fur, 0.6, 0, 0.45, 0, 1.45, 0.55, 0.6);
  g.add(body);
  const chest = sph(cream, 0.4, 0, 0.35, 0.55, 1.0, 0.7, 0.8);
  g.add(chest);
  // kepala (grup sendiri — menoleh di world.ts)
  const head = new THREE.Group();
  head.position.set(0, 0.85, 0.85);
  const skull = sph(fur, 0.26, 0, 0, 0, 1.05, 0.95, 0.95);
  head.add(skull);
  const muzzle = sph(cream, 0.14, 0, -0.06, 0.2, 1.2, 0.8, 0.9);
  head.add(muzzle);
  head.add(sph(lam("mfTigerNose", () => ({ color: "#8a3a2a", roughness: 0.5 })), 0.05, 0, -0.02, 0.3, 1.3, 0.8, 0.6));
  head.add(sph(eyeMat, 0.03, -0.11, 0.07, 0.2, 1, 1, 1));
  head.add(sph(eyeMat, 0.03, 0.11, 0.07, 0.2, 1, 1, 1));
  head.add(sph(fur, 0.06, -0.17, 0.2, -0.02, 1, 1, 0.5));
  head.add(sph(fur, 0.06, 0.17, 0.2, -0.02, 1, 1, 0.5));
  g.add(head);
  // kaki depan terlipat ke depan, kaki belakang terlipat ke samping
  for (const [lx, lz, ry] of [[-0.22, 0.85, 0], [0.22, 0.85, 0], [-0.3, -0.55, 0.6], [0.3, -0.55, -0.6]] as [number, number, number][]) {
    const leg = cyl(fur, 0.09, 0.1, 0.55, lx, 0.12, lz, 10);
    leg.rotation.x = Math.PI / 2 - 0.15; leg.rotation.z = ry * 0.3;
    g.add(leg);
  }
  // ekor panjang melengkung di samping
  const tail = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.05, 8, 20, Math.PI * 1.2), fur);
  tail.rotation.x = Math.PI / 2; tail.rotation.z = 0.4;
  tail.position.set(0.5, 0.1, -0.7); tail.castShadow = true;
  g.add(tail);
  return { group: g, head };
};
/** BADAK INDIA (ref 07): abu-cokelat, cula satu, kulit berlipat baju besi, merumput. */
const buildRhino = (): { group: THREE.Group; head: THREE.Group } => {
  const g = new THREE.Group();
  const skin = lam("mfRhinoMat", () => ({ map: rhinoTex(), roughness: 0.95 }));
  const skinDark = lam("mfRhinoDark", () => ({ color: "#6a5e52", roughness: 0.95 }));
  const hornMat = lam("mfRhinoHorn", () => ({ color: "#c8b890", roughness: 0.6 }));
  // badan: bahu + pinggul (bukan satu bola — bola = "balon", pelajaran gajah)
  const shoulder = sph(skin, 0.9, 0, 1.2, 0.45, 1.45, 0.85, 0.8);
  g.add(shoulder);
  const hip = sph(skin, 0.82, 0, 1.1, -0.6, 1.35, 0.8, 0.78);
  g.add(hip);
  const hump = sph(skin, 0.55, 0, 1.75, 0.5, 1.1, 0.6, 0.8);
  g.add(hump);
  // kepala (grup sendiri — menunduk merumput di world.ts)
  const head = new THREE.Group();
  head.position.set(0, 1.35, 1.25);
  const skull = sph(skin, 0.42, 0, 0, 0, 1.0, 0.9, 1.15);
  head.add(skull);
  const muzzle = sph(skinDark, 0.24, 0, -0.12, 0.32, 1.1, 0.75, 0.9);
  head.add(muzzle);
  // CULA SATU di hidung (ref 07: cula tunggal, panjang ~25 cm)
  const horn = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.45, 10), hornMat);
  horn.position.set(0, 0.22, 0.45); horn.rotation.x = -0.25; horn.castShadow = true;
  head.add(horn);
  head.add(sph(lam("mfRhinoEye", () => ({ color: "#14100c", roughness: 0.3 })), 0.035, -0.2, 0.1, 0.3, 1, 1, 1));
  head.add(sph(lam("mfRhinoEye", () => ({ color: "#14100c", roughness: 0.3 })), 0.035, 0.2, 0.1, 0.3, 1, 1, 1));
  head.add(sph(skinDark, 0.08, -0.28, 0.32, -0.1, 0.6, 1.0, 0.5));
  head.add(sph(skinDark, 0.08, 0.28, 0.32, -0.1, 0.6, 1.0, 0.5));
  g.add(head);
  // kaki pendek tebal 4x
  for (const [lx, lz] of [[-0.45, 0.75], [0.45, 0.75], [-0.45, -0.75], [0.45, -0.75]] as [number, number][]) {
    g.add(cyl(skinDark, 0.17, 0.19, 0.9, lx, 0.45, lz, 12));
    g.add(cyl(skinDark, 0.2, 0.22, 0.14, lx, 0.07, lz, 12));
  }
  // ekor pendek + jumbai
  const tail = cyl(skinDark, 0.03, 0.04, 0.6, 0, 1.1, -1.25, 8);
  tail.rotation.x = 0.3; g.add(tail);
  return { group: g, head };
};
/** RUSA CHITAL (ref 08): cokelat berbintik putih, leher tegak, kaki ramping.
 *  antlers=true -> tanduk bercabang (jantan). */
const buildDeer = (antlers: boolean, seed: number): { group: THREE.Group; head: THREE.Group } => {
  const g = new THREE.Group();
  const fur = lam("mfDeerMat", () => ({ map: deerTex(), roughness: 0.9 }));
  const cream = lam("mfDeerCream", () => ({ color: "#e8dcc0", roughness: 0.9 }));
  const antlerMat = lam("mfAntler", () => ({ color: "#8a6a42", roughness: 0.8 }));
  // badan: bola pipih (panjang 1,1, tinggi 0,65)
  const body = sph(fur, 0.42, 0, 0.75, 0, 1.35, 0.8, 0.55);
  g.add(body);
  const rump = sph(cream, 0.2, 0, 0.85, -0.5, 1.0, 0.8, 0.5);
  g.add(rump);
  // leher miring + kepala (grup sendiri — menunduk merumput di world.ts)
  const head = new THREE.Group();
  head.position.set(0, 1.15, 0.5);
  const neck = cyl(fur, 0.09, 0.12, 0.5, 0, 0.15, 0.08, 10);
  neck.rotation.x = -0.5; head.add(neck);
  const skull = sph(fur, 0.14, 0, 0.42, 0.22, 1.0, 0.9, 1.2);
  head.add(skull);
  const muzzle = sph(cream, 0.07, 0, 0.38, 0.34, 1.0, 0.8, 1.0);
  head.add(muzzle);
  head.add(sph(lam("mfDeerEye", () => ({ color: "#14100c", roughness: 0.3 })), 0.02, -0.06, 0.46, 0.26, 1, 1, 1));
  head.add(sph(lam("mfDeerEye", () => ({ color: "#14100c", roughness: 0.3 })), 0.02, 0.06, 0.46, 0.26, 1, 1, 1));
  head.add(sph(fur, 0.035, -0.09, 0.52, 0.14, 0.6, 1.2, 0.5));
  head.add(sph(fur, 0.035, 0.09, 0.52, 0.14, 0.6, 1.2, 0.5));
  if (antlers) {
    for (const sx of [-1, 1]) {
      const a1 = strut(antlerMat, [sx * 0.05, 0.52, 0.18], [sx * 0.14, 0.85, 0.12], 0.02);
      const a2 = strut(antlerMat, [sx * 0.12, 0.72, 0.14], [sx * 0.22, 0.95, 0.2], 0.015);
      head.add(a1, a2);
    }
  }
  g.add(head);
  // kaki ramping 4x
  for (const [lx, lz] of [[-0.16, 0.4], [0.16, 0.4], [-0.16, -0.4], [0.16, -0.4]] as [number, number][]) {
    g.add(cyl(fur, 0.035, 0.045, 0.72, lx, 0.36, lz, 8));
  }
  // ekor pendek putih
  g.add(sph(cream, 0.06, 0, 0.95, -0.58, 1, 1.2, 0.8));
  void seed;
  return { group: g, head };
};
/** BURUNG (siluet terbang): badan kecil + 2 sayap segitiga. */
const buildBird = (): THREE.Mesh => {
  const g = new THREE.Group();
  const mat = lam("mfBird", () => ({ color: "#2a2a26", roughness: 0.9 }));
  const body = sph(mat, 0.09, 0, 0, 0, 1.6, 0.7, 0.7);
  g.add(body);
  for (const sx of [-1, 1]) {
    const wing = new THREE.Mesh(new THREE.BufferGeometry(), mat);
    const verts = new Float32Array([0, 0, 0, sx * 0.45, 0.08, -0.08, sx * 0.4, -0.02, 0.12]);
    wing.geometry.setAttribute("position", new THREE.BufferAttribute(verts, 3));
    wing.geometry.computeVertexNormals();
    wing.castShadow = false;
    g.add(wing);
  }
  const m = g as unknown as THREE.Mesh;
  return m;
};

export const buildForest = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []): ForestSet => {
  void kit; void rays;
  const forestGroup = new THREE.Group();
  const groveGroup = new THREE.Group();
  groveGroup.position.set(7, 0, -1);
  const saplingRowGroup = new THREE.Group();
  saplingRowGroup.position.set(0, 0, 0.5);
  root.add(forestGroup, groveGroup, saplingRowGroup);

  // ---- tanah pasir (radius 60 m, tekstur pasir, repeat 12x) ----
  {
    const ground = new THREE.Mesh(new THREE.CircleGeometry(60, 48),
      lam("mfGround", () => ({ map: rep(sandTex(), 12, 12) })));
    ground.rotation.x = -Math.PI / 2; ground.position.set(0, 0, 0);
    ground.receiveShadow = true;
    forestGroup.add(ground);
    // jalur pasir terang di gundukan (elips, sedikit di atas tanah)
    const path = new THREE.Mesh(new THREE.CircleGeometry(2.4, 32),
      lam("mfPath", () => ({ color: "#f2e8cc", roughness: 0.95 })));
    path.rotation.x = -Math.PI / 2; path.position.set(0, 0.005, 0.2); path.scale.set(1.4, 0.9, 1);
    path.receiveShadow = true;
    forestGroup.add(path);
  }
  // ---- sungai Brahmaputra (z +6..+60): air biru-hijau beriak + tepi basah ----
  {
    const water = new THREE.Mesh(new THREE.PlaneGeometry(120, 54),
      lam("mfWaterMat", () => ({ map: rep(waterTex(), 8, 4), roughness: 0.35, metalness: 0.1 })));
    water.rotation.x = -Math.PI / 2; water.position.set(0, 0.02, 33);
    water.receiveShadow = true;
    forestGroup.add(water);
    // tepi pasir basah (pita gelap di z 5,5-6,5)
    const wet = new THREE.Mesh(new THREE.PlaneGeometry(120, 1.0),
      lam("mfWetSand", () => ({ color: "#c8b088", roughness: 0.9 })));
    wet.rotation.x = -Math.PI / 2; wet.position.set(0, 0.012, 6);
    wet.receiveShadow = true;
    forestGroup.add(wet);
  }
  // ---- rumput kering JARANG: InstancedMesh ~1500 bilah, z -18..5 (tidak di sungai) ----
  {
    const bladeGeo = new THREE.BufferGeometry();
    const verts = new Float32Array([
      -0.02, 0, 0, 0.02, 0, 0, 0.014, 0.38, 0,
      -0.02, 0, 0, 0.014, 0.38, 0, -0.014, 0.38, 0,
    ]);
    bladeGeo.setAttribute("position", new THREE.BufferAttribute(verts, 3));
    bladeGeo.computeVertexNormals();
    const bladeCols = ["#c8b85e", "#a8a04a", "#d8c878"];
    const bladeMat = new THREE.MeshLambertMaterial({ color: "#ffffff", side: THREE.DoubleSide, emissive: "#3a3410", emissiveIntensity: 0.4 });
    const N = 1500;
    const inst = new THREE.InstancedMesh(bladeGeo, bladeMat, N);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    const v = new THREE.Vector3(), sc = new THREE.Vector3();
    const col = new THREE.Color();
    for (let i = 0; i < N; i++) {
      const a = hh(i, 1) * Math.PI * 2;
      const d = 2.0 + Math.pow(hh(i, 2), 0.6) * 16;
      const x = Math.cos(a) * d, z = Math.sin(a) * d * 0.9 - 2;
      // jangan di sungai (z > 5) dan jangan di baris bibit (z 0,5, |x| < 2)
      if (z > 5 || (Math.abs(z - 0.5) < 0.8 && Math.abs(x) < 2.2)) { sc.set(0, 0, 0); }
      else {
        e.set((hh(i, 3) - 0.5) * 0.25, hh(i, 4) * Math.PI * 2, (hh(i, 5) - 0.5) * 0.25);
        q.setFromEuler(e);
        const s = 0.7 + hh(i, 6) * 0.9;
        sc.set(s, s * (0.8 + hh(i, 7) * 0.6), s);
      }
      m4.compose(v.set(x, 0, z), q, sc);
      inst.setMatrixAt(i, m4);
      col.set(bladeCols[i % 3]);
      inst.setColorAt(i, col);
    }
    inst.castShadow = false; inst.receiveShadow = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    forestGroup.add(inst);
  }
  // ---- rumpun bambu lebat (40 batang) di groveGroup (lokal, pusat 7,0,-1) ----
  for (let i = 0; i < 40; i++) {
    const a = hh(i, 61) * Math.PI * 2;
    const d = 0.5 + hh(i, 62) * 3.5;
    const h = 4 + hh(i, 63) * 3;
    // jangan ada batang bambu menembus badak di (10, -2,8) — beri jarak 1,3 m
    if (Math.hypot(7 + Math.cos(a) * d - 10, -1 + Math.sin(a) * d + 2.8) < 1.3) continue;
    const b = buildBamboo(h, i + 71);
    b.position.set(Math.cos(a) * d, 0, Math.sin(a) * d);
    b.rotation.y = hh(i, 64) * Math.PI * 2;
    groveGroup.add(b);
  }
  // ---- pohon besar (8x) di sekitar rumpun bambu, radius 5-9 m dari pusat grove ----
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + hh(i, 73) * 0.3;
    const d = 5 + hh(i, 74) * 4;
    const h = 7 + hh(i, 75) * 3;
    // KORIDOR KAMERA: jangan ada pohon besar di jalur kamera S7/S8/S10-S12
    // (selatan rumpun, x 4,0-7,5, z 1,5-6,0 — posisi dunia skala 1).
    const wx = 7 + Math.cos(a) * d, wz = -1 + Math.sin(a) * d;
    if (wx >= 4.0 && wx <= 7.5 && wz >= 1.5 && wz <= 6.0) continue;
    // KORIDOR KAMERA S9: kamera crane-up (13, 3-8, 9-11,5) + jalur pandang
    // ke ensemble — jangan ada pohon besar di koridor selatan-timur ini.
    if (wx >= 10.0 && wx <= 14.0 && wz >= 4.0 && wz <= 7.5) continue;
    const t = buildBigTree(h, i + 81);
    t.position.set(Math.cos(a) * d, 0, Math.sin(a) * d);
    t.rotation.y = hh(i, 76) * Math.PI * 2;
    groveGroup.add(t);
  }
  // ---- 4 pohon besar tersebar di barat-laut (dekat gubuk) — di luar groveGroup ----
  for (let i = 0; i < 4; i++) {
    const a = hh(i, 83) * Math.PI * 2;
    const d = 8 + hh(i, 84) * 4;
    const px = -7 + Math.cos(a) * d * 0.5, pz = -4 + Math.sin(a) * d * 0.5;
    const h = 6 + hh(i, 85) * 3;
    const t = buildBigTree(h, i + 91);
    t.position.set(px, 0, pz);
    t.rotation.y = hh(i, 86) * Math.PI * 2;
    forestGroup.add(t);
  }
  // ---- semak (20x) di tepi hutan + sekitar gubuk ----
  for (let i = 0; i < 20; i++) {
    const a = hh(i, 21) * Math.PI * 2;
    const d = 4.0 + hh(i, 22) * 10;
    const px = 7 + Math.cos(a) * d * 0.6, pz = -1 + Math.sin(a) * d * 0.6;
    if (pz > 5) continue; // jangan di sungai
    const s = buildShrub(0.45 + hh(i, 23) * 0.4, i + 31);
    s.position.set(px, 0, pz);
    forestGroup.add(s);
  }
  // ---- batu tersebar (10x) di pasir ----
  for (let i = 0; i < 10; i++) {
    const a = hh(i, 31) * Math.PI * 2;
    const d = 3 + hh(i, 32) * 12;
    const r = 0.25 + hh(i, 33) * 0.55;
    const px = Math.cos(a) * d, pz = Math.sin(a) * d - 2;
    if (pz > 5) continue;
    const rock = sph(lam("mfRockMat", () => ({ map: rockTex(), roughness: 0.95 })),
      r, px, r * 0.35, pz, 1.3, 0.55, 1.0);
    rock.rotation.y = hh(i, 34) * Math.PI;
    forestGroup.add(rock);
  }
  // ---- gubuk desa (2x) di barat-laut ----
  {
    const h1 = buildHut(1); h1.position.set(-7, 0, -4); h1.rotation.y = 0.4;
    const h2 = buildHut(2); h2.position.set(-9, 0, -2); h2.rotation.y = -0.3;
    forestGroup.add(h1, h2);
  }
  // ---- bukit jauh (3 bola pipih hijau-biru, radius 45-55 m, di utara) ----
  for (let i = 0; i < 3; i++) {
    const a = Math.PI + (i - 1) * 0.9;
    const hill = sph(lam(`mfHill${i}`, () => ({ color: ["#6a8a6a", "#5a7a62", "#7a9a72"][i], roughness: 1 })),
      18, Math.cos(a) * 48, -1, Math.sin(a) * 48, 1.4, 0.22, 1.0);
    hill.castShadow = false;
    forestGroup.add(hill);
  }
  // ---- ular mati (5x) di pasir — grup, visible per frame di world.ts ----
  const snakeGroup = new THREE.Group();
  {
    const spots: [number, number][] = [[0.8, -0.5], [1.3, 0.2], [0.2, 0.6], [-0.5, -0.9], [1.6, -1.2]];
    spots.forEach(([sx, sz], i) => {
      const s = buildSnake(i + 1);
      s.position.set(sx, 0.02, sz);
      snakeGroup.add(s);
    });
  }
  forestGroup.add(snakeGroup);
  // ---- baris bibit (8x) — grup, skala Y dianimasikan world.ts ----
  for (let i = 0; i < 8; i++) {
    const x = -1.4 + i * 0.4;
    const s = buildSapling();
    s.position.set(x, 0, 0);
    s.scale.setScalar(0.9 + hh(i, 93) * 0.2);
    saplingRowGroup.add(s);
  }
  // ---- bibit di tangan Raka (grup, diposisikan per frame di world.ts) ----
  const saplingInHandGroup = new THREE.Group();
  saplingInHandGroup.add(buildSapling());
  saplingInHandGroup.visible = false;
  forestGroup.add(saplingInHandGroup);
  // ---- sekop kecil (grup, diposisikan per frame di world.ts) ----
  const shovelGroup = new THREE.Group();
  const sh = buildShovel();
  sh.rotation.z = 0.5;
  shovelGroup.add(sh);
  shovelGroup.visible = false;
  forestGroup.add(shovelGroup);
  // ---- papan diegetik "MOLAI FOREST — ASSAM 1979" di tepi hutan ----
  let molaiSign: THREE.Mesh;
  {
    const post = cyl(lam("mfSignPost", () => ({ color: "#6a4a2a", roughness: 0.85 })), 0.03, 0.03, 0.9, 5.0, 0.45, -2.5, 8);
    forestGroup.add(post);
    molaiSign = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.275),
      new THREE.MeshLambertMaterial({ map: signTex("MOLAI FOREST", "ASSAM 1979", "#3a6a2e", "#f2ede4") }));
    molaiSign.position.set(5.0, 0.95, -2.5);
    molaiSign.rotation.y = -0.5;
    forestGroup.add(molaiSign);
  }
  // ---- gajah Asia (grup, diposisikan per frame di world.ts) ----
  const ele = buildElephant();
  ele.group.position.set(12, 0, -1);
  forestGroup.add(ele.group);
  // ---- harimau Bengal berbaring di teduh (grup statis + kepala menoleh) ----
  const tig = buildTiger();
  tig.group.position.set(12.5, 0, -2.2);
  tig.group.rotation.y = -0.7;
  forestGroup.add(tig.group);
  // ---- badak India merumput (grup statis + kepala menunduk) ----
  const rhi = buildRhino();
  rhi.group.position.set(10.0, 0, -2.8);
  rhi.group.rotation.y = 0.5;
  forestGroup.add(rhi.group);
  // ---- 3 rusa merumput (grup + kepala menunduk) ----
  const deerGroup = new THREE.Group();
  const deerHeads: THREE.Group[] = [];
  {
    const spots: [number, number, boolean][] = [[12, -2.6, true], [12.8, -3.2, false], [11.2, -2.0, false]];
    spots.forEach(([dx, dz, ant], i) => {
      const d = buildDeer(ant, i + 1);
      d.group.position.set(dx, 0, dz);
      d.group.rotation.y = hh(i, 101) * Math.PI * 2;
      deerGroup.add(d.group);
      deerHeads.push(d.head);
    });
  }
  forestGroup.add(deerGroup);
  // ---- 3 burung (grup, diposisikan per frame di world.ts) ----
  const birdGroup = new THREE.Group();
  const birds: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const b = buildBird();
    b.position.set(-6 + i * 0.8, 4.5 + i * 0.7, -2 - i * 1.2);
    birdGroup.add(b);
    birds.push(b);
  }
  forestGroup.add(birdGroup);

  return {
    forestGroup, groveGroup, saplingRowGroup,
    elephantGroup: ele.group, elephantHead: ele.head, elephantLegs: ele.legs, elephantTrunk: ele.trunk,
    tigerGroup: tig.group, tigerHead: tig.head,
    rhinoGroup: rhi.group, rhinoHead: rhi.head,
    deerGroup, deerHeads,
    snakeGroup, saplingInHandGroup, shovelGroup,
    birdGroup, birds,
    molaiSign,
  };
};
export const buildBush = buildForest;
export const buildPrison = buildForest;
export const buildShip = buildForest;
