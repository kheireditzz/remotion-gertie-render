// Static scenery for The Boy Who Built a Windmill From Junk — Video 120.
// SATU desa Wimbe, Malawi (2001, golden hour + malam biru) dalam SATU dunia
// statis (buildVillage):
// - HALAMAN DESA (pusat 0,0,0): tanah merah padat bertekstur + rumput
//   berbilah BANYAK (InstancedMesh, ~4000 bilah, kering keemasan) + jalan
//   tanah + batu tersebar + pagar anyaman.
// - MENARA KINCIR (0,0,-3,5, tinggi 5 m, ref 01): 4 tiang blue gum lurus
//   diikat tali membentuk kisi meruncing + palang-palang; di puncak: 4 bilah
//   pipih lebar (PVC diratakan, putih pudar) + roda sepeda utuh di hub +
//   kipas traktor 6 bilah hitam di tengah + rantai + dinamo botol krom +
//   kabel merah menjuntai ke tanah. Rotor dianimasikan per frame di world.ts.
// - KINCIR KEDUA (7,5,0,-7,5, tinggi 4 m, S7): menara lebih kecil, rotor
//   berputar dari f1671.
// - RUMAH BATA-LUMPUR Kamkwamba (-4,5,0,-3,5, ref 03): dinding plester
//   lumpur cokelat-tanah + atap jerami tebal menjuntai + pintu kayu papan +
//   jendela kecil gelap + teras tiang kayu; 4 lampu pijar di teras/dalam
//   (menyala f1405, HDR + point light di world.ts).
// - RUMAH BATA MERAH (4,8,0,-4,2, ref 03): bata merah terekspos + atap
//   jerami + teras tiang kayu.
// - GUBUK BULAT (-8,8,0,4,2): dinding lumpur + atap jerami kerucut.
// - PERPUSTAKAAN DESA (-9,0,-0,5): rumah bata-lumpur kecil + atap logam +
//   rak buku terlihat lewat pintu terbuka + papan "LIBRARY".
// - JUNKYARD (7,5,0,1,0, ref 11): tumpukan besi berkarat + rangka sepeda
//   rusak + ban + pipa PVC + kipas traktor cadangan + mesin.
// - LADANG JAGUNG KERING (utara z -8..-18 + timur x 9..18, ref 04):
//   baris rapat tanaman menguning setinggi ~1,2 m (kering 2001) + malai +
//   tanah merah-cokelat retak di antara baris.
// - POHON BLUE GUM (14 pohon, ref 05): batang lurus TINGGI, kulit HALUS
//   pucat (putih keabu-abuan, bercak cokelat kemerahan) + tajuk daun
//   hijau-biru sempit — radius 11-22 m.
// - POMPA AIR (9,5,0,-5,5, ref 13): pompa diesel kecil biru + selang +
//   semburan air (mulai f1697) ke parit antar baris jagung.
// - BUKIT JAUH + LANGIT: bukit kering cokelat-hijau di kejauhan (bola pipih
//   besar), tanah meluas radius 60 m.
// - PROP KUNCI (3D volumetrik + PBR): buku "Using Energy" (sampul POLOS
//   tua + judul teks sederhana — sampul asli tidak ditemukan, JANGAN
//   mengarang), palu, radio kayu tua (ref 09), lampu pijar (ref 09),
//   lampu minyak tanah (ref 10, di teras sebelum listrik), pipa PVC
//   (ref 08), kipas traktor (ref 07), dinamo botol (ref 06), jagung.
// Bentuk/warna/proporsi = ref-photos/01-14 (REFERENCES.md).
// Anti-flicker: bidang tanah/batu berjarak 0,05-0,1 m, tidak koplanar.
// BLOOM: sumber cahaya HARUS HDR (warna > 1,0) — matahari golden hour +
// cakram matahari di world.ts + lampu pijar (emissive HDR saat menyala).
import * as THREE from "three";
import { lam, Kit, Ray } from "./build";
import { ctex, rep } from "./paint";

export type BushSet = {
  bushGroup: THREE.Group; fieldGroup: THREE.Group;
  rotorGroup: THREE.Group; rotor2Group: THREE.Group; wheelGroup: THREE.Group;
  dynamoGroup: THREE.Group; bladeGroups: THREE.Group[];
  bookGroup: THREE.Group; hammerGroup: THREE.Group;
  bulbGroup: THREE.Group; bulbMeshes: THREE.Mesh[]; bulbLights: THREE.PointLight[];
  pumpSprayGroup: THREE.Group; radioGroup: THREE.Group;
  burrowSign: THREE.Mesh; fieldSign: THREE.Mesh;
};
export type VillageSet = BushSet;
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

/** Tanah merah padat Malawi: base #a06a42 + blotch + bintik + retak samar. */
const dirtTex = () => ctex("wmDirt", 512, 512, (g, r) => {
  g.fillStyle = "#a06a42"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) {
    const x = r() * 512, y = r() * 512, rad = 2 + r() * 26;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    const dark = r() > 0.5;
    gr.addColorStop(0, dark ? "rgba(122,74,44,0.20)" : "rgba(178,128,88,0.20)");
    gr.addColorStop(1, "rgba(160,106,66,0)");
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill();
  }
  for (let i = 0; i < 2200; i++) {
    g.fillStyle = r() > 0.5 ? "rgba(70,44,26,0.16)" : "rgba(210,170,120,0.12)";
    g.fillRect(r() * 512, r() * 512, 2 + r() * 3, 2 + r() * 3);
  }
  // rumput kering samar (bintik kuning-keemasan)
  for (let i = 0; i < 500; i++) {
    g.fillStyle = r() > 0.5 ? "rgba(190,160,80,0.12)" : "rgba(140,120,50,0.10)";
    g.fillRect(r() * 512, r() * 512, 2 + r() * 4, 2 + r() * 2);
  }
});
/** Plester lumpur: cokelat-tanah #b98a5a + bercak + retak halus (ref 03). */
const mudTex = () => ctex("wmMud", 512, 512, (g, r) => {
  g.fillStyle = "#b98a5a"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 700; i++) {
    const x = r() * 512, y = r() * 512, rad = 3 + r() * 30;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    const dark = r() > 0.5;
    gr.addColorStop(0, dark ? "rgba(140,100,60,0.18)" : "rgba(210,170,120,0.18)");
    gr.addColorStop(1, "rgba(185,138,90,0)");
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill();
  }
  for (let i = 0; i < 60; i++) { // retak halus
    const x = r() * 512, y = r() * 512;
    g.strokeStyle = "rgba(90,60,35,0.20)"; g.lineWidth = 1 + r() * 1.5;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 60, y + (r() - 0.5) * 60); g.stroke();
  }
});
/** Bata merah terekspos: bata #a04a30 + mortar #c8a888 (ref 03 kanan). */
const brickTex = () => ctex("wmBrick", 512, 512, (g, r) => {
  g.fillStyle = "#c8a888"; g.fillRect(0, 0, 512, 512);
  const bw = 64, bh = 32;
  for (let row = 0; row < 512 / bh; row++) {
    const off = (row % 2) * bw * 0.5;
    for (let col = -1; col < 512 / bw + 1; col++) {
      const x = col * bw + off, y = row * bh;
      g.fillStyle = ["#a04a30", "#96442c", "#b05438", "#8f4028"][Math.floor(r() * 4)];
      g.fillRect(x + 3, y + 3, bw - 6, bh - 6);
    }
  }
  for (let i = 0; i < 400; i++) {
    g.fillStyle = r() > 0.5 ? "rgba(60,30,18,0.12)" : "rgba(220,180,140,0.10)";
    g.fillRect(r() * 512, r() * 512, 2 + r() * 4, 2 + r() * 3);
  }
});
/** Jerami atap: #c9a86a kering + garis serat arah jatuhan (ref 03). */
const thatchTex = () => ctex("wmThatch", 512, 512, (g, r) => {
  g.fillStyle = "#c9a86a"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1600; i++) {
    const x = r() * 512, y = r() * 512;
    g.strokeStyle = r() > 0.5 ? "rgba(140,105,55,0.30)" : "rgba(230,205,140,0.28)";
    g.lineWidth = 1 + r() * 2;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 8, y + 10 + r() * 22); g.stroke();
  }
  for (let i = 0; i < 24; i++) { // lapis jerami (garis horizontal samar)
    const y = r() * 512;
    g.strokeStyle = "rgba(120,90,45,0.18)"; g.lineWidth = 3;
    g.beginPath(); g.moveTo(0, y); g.lineTo(512, y + (r() - 0.5) * 10); g.stroke();
  }
});
/** Kulit blue gum: pucat #d8d2c4 + strip mengelupas cokelat kemerahan (ref 05). */
const bluegumTex = () => ctex("wmBluegum", 256, 512, (g, r) => {
  g.fillStyle = "#d8d2c4"; g.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 70; i++) {
    const x = r() * 256;
    g.strokeStyle = r() > 0.5 ? "rgba(160,120,90,0.25)" : "rgba(240,236,224,0.25)";
    g.lineWidth = 1 + r() * 4;
    g.beginPath(); g.moveTo(x, 0); g.lineTo(x + (r() - 0.5) * 24, 512); g.stroke();
  }
  for (let i = 0; i < 26; i++) { // bercak kulit mengelupas
    const x = r() * 256, y = r() * 512, rad = 6 + r() * 20;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, r() > 0.5 ? "rgba(150,90,60,0.22)" : "rgba(180,170,110,0.18)");
    gr.addColorStop(1, "rgba(216,210,196,0)");
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill();
  }
});
/** Karat besi junkyard: oranye-cokelat #8a4a28 + bercak gelap (ref 11). */
const rustTex = () => ctex("wmRust", 256, 256, (g, r) => {
  g.fillStyle = "#8a4a28"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) {
    g.fillStyle = r() > 0.5 ? "rgba(50,25,12,0.25)" : "rgba(200,120,60,0.20)";
    g.fillRect(r() * 256, r() * 256, 2 + r() * 5, 2 + r() * 5);
  }
  for (let i = 0; i < 20; i++) {
    const x = r() * 256, y = r() * 256, rad = 8 + r() * 24;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, "rgba(40,20,10,0.20)"); gr.addColorStop(1, "rgba(138,74,40,0)");
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill();
  }
});
/** Kayu lapuk bilah kincir: cokelat muda #c8a878 + serat (ref 01). */
const paleWoodTex = () => ctex("wmPaleWood", 256, 256, (g, r) => {
  g.fillStyle = "#c8a878"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 120; i++) {
    const y = r() * 256;
    g.strokeStyle = r() > 0.5 ? "rgba(140,105,60,0.25)" : "rgba(230,205,150,0.25)";
    g.lineWidth = 1 + r() * 2;
    g.beginPath(); g.moveTo(0, y); g.lineTo(256, y + (r() - 0.5) * 14); g.stroke();
  }
});
/** Teks diegetik papan — kanvas 1024x256, teks HARUS muat. */
const signTex = (line1: string, line2: string, bg: string, fg: string) => ctex(`wmSign_${line1}_${line2}`, 1024, 256, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, 1024, 256);
  g.strokeStyle = fg; g.lineWidth = 10; g.strokeRect(8, 8, 1008, 240);
  g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = "900 84px Arial, sans-serif";
  g.fillText(line1, 512, 84);
  g.font = "900 58px Arial, sans-serif";
  g.fillText(line2, 512, 186);
});
/** Sampul buku "Using Energy" — POLOS tua + judul teks sederhana (sampul
 *  asli tidak ditemukan; JANGAN mengarang sampul — REFERENCES.md). */
const bookCoverTex = () => ctex("wmBookCover", 512, 640, (g) => {
  g.fillStyle = "#6a4a2a"; g.fillRect(0, 0, 512, 640);
  g.strokeStyle = "#e8dcc0"; g.lineWidth = 6; g.strokeRect(24, 24, 464, 592);
  g.fillStyle = "#e8dcc0"; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = "900 64px Arial, sans-serif";
  g.fillText("USING", 256, 200);
  g.fillText("ENERGY", 256, 280);
  g.font = "700 34px Arial, sans-serif";
  g.fillText("WIND  •  WATER  •  LIGHT", 256, 380);
  // garis-garis usang
  g.strokeStyle = "rgba(232,220,192,0.25)"; g.lineWidth = 2;
  for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(60, 460 + i * 14); g.lineTo(452, 460 + i * 14); g.stroke(); }
});

/** Pohon blue gum: batang lurus TINGGI pucat + tajuk hijau-biru sempit (ref 05). */
const buildBlueGum = (h: number, seed: number): THREE.Group => {
  const g = new THREE.Group();
  const bark = lam("wmBluegumMat", () => ({ map: bluegumTex(), roughness: 0.9 }));
  const leafCols = ["#5a7a62", "#6a8a72", "#4a6a58", "#7a9a7a"];
  const lean = (hh(seed, 2) - 0.5) * 0.16;
  const trunk = cyl(bark, 0.08 * h / 7, 0.15 * h / 7, h * 0.66, 0, h * 0.33, 0, 10);
  trunk.rotation.z = lean; g.add(trunk);
  const trunk2 = cyl(bark, 0.04 * h / 7, 0.08 * h / 7, h * 0.28, lean * h * 0.4, h * 0.76, 0, 8);
  trunk2.rotation.z = lean * 1.4; g.add(trunk2);
  const br1 = cyl(bark, 0.02 * h / 7, 0.04 * h / 7, h * 0.2, lean * h * 0.5, h * 0.72, 0, 6);
  br1.rotation.z = 0.7; g.add(br1);
  const nLobe = 3 + Math.floor(hh(seed, 4) * 3);
  for (let i = 0; i < nLobe; i++) {
    const lr = (0.8 + hh(seed + i, 6) * 0.8) * h / 7;
    const leaf = sph(lam(`wmLeaf${i % 4}`, () => ({ color: leafCols[i % 4], roughness: 0.9 })),
      lr, (hh(seed + i, 8) - 0.5) * 1.4 * h / 7, h * (0.86 + hh(seed + i, 10) * 0.2), (hh(seed + i, 12) - 0.5) * 1.4 * h / 7,
      1.1, 0.62, 1.1);
    g.add(leaf);
  }
  return g;
};

/** Semak kering: bola pipih kuning-hijau bergerombol. */
const buildShrub = (r: number, seed: number): THREE.Group => {
  const g = new THREE.Group();
  const cols = ["#8a7a3a", "#7a6a32", "#9a8a42"];
  for (let i = 0; i < 5; i++) {
    g.add(sph(lam(`wmShrub${i % 3}`, () => ({ color: cols[i % 3], roughness: 0.95 })),
      r * (0.6 + hh(seed + i, 3) * 0.5),
      (hh(seed + i, 5) - 0.5) * r, r * 0.45, (hh(seed + i, 7) - 0.5) * r,
      1.1, 0.7, 1.1));
  }
  return g;
};

/** Rumah bata-lumpur / bata merah + atap jerami (ref 03): dinding + atap
 *  pelana menjuntai + pintu kayu + jendela kecil gelap + teras tiang kayu. */
const buildMudHouse = (x: number, z: number, w: number, d: number, h: number, yaw: number, brick: boolean): THREE.Group => {
  const g = new THREE.Group();
  const wallMat = brick
    ? lam("wmBrickWall", () => ({ map: brickTex(), roughness: 0.95 }))
    : lam("wmMudWall", () => ({ map: mudTex(), roughness: 0.95 }));
  const thatch = lam("wmThatchMat", () => ({ map: thatchTex(), roughness: 0.95 }));
  const wood = lam("wmHouseWood", () => ({ color: "#6a4a2a", roughness: 0.85 }));
  const dark = new THREE.MeshBasicMaterial({ color: "#140f0a" });
  // dinding
  g.add(box(wallMat, w, h, d, 0, h / 2, 0));
  // atap pelana: dua bidang miring menjuntai melewati dinding
  const roofLen = Math.sqrt((d / 2 + 0.55) ** 2 + (h * 0.55) ** 2);
  const roofAng = Math.atan2(h * 0.55, d / 2 + 0.55);
  for (const s of [1, -1]) {
    const roof = box(thatch, w + 0.7, 0.12, roofLen, 0, h + (h * 0.55) / 2, (s * d) / 4);
    roof.rotation.x = s * roofAng;
    g.add(roof);
  }
  // bubung jerami
  const ridge = cyl(thatch, 0.09, 0.09, w + 0.7, 0, h + h * 0.55 + 0.02, 0, 8);
  ridge.rotation.z = Math.PI / 2;
  g.add(ridge);
  // pintu kayu papan (menghadap +z lokal)
  g.add(box(wood, 0.8, 1.7, 0.06, 0, 0.85, d / 2 + 0.02));
  // jendela kecil gelap (dua, di kiri-kanan pintu)
  for (const sx of [-1, 1]) {
    const win = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.6), dark);
    win.position.set(sx * (w / 2 - 0.7), 1.35, d / 2 + 0.03);
    g.add(win);
    g.add(box(wood, 0.58, 0.06, 0.05, sx * (w / 2 - 0.7), 1.68, d / 2 + 0.03));
    g.add(box(wood, 0.58, 0.06, 0.05, sx * (w / 2 - 0.7), 1.02, d / 2 + 0.03));
  }
  // teras: 2 tiang kayu + atap jerami kecil di depan pintu
  for (const sx of [-1, 1]) {
    g.add(cyl(wood, 0.045, 0.05, 2.0, sx * 0.9, 1.0, d / 2 + 0.9, 8));
  }
  const porchRoof = box(thatch, 2.4, 0.08, 1.2, 0, 2.05, d / 2 + 0.9);
  porchRoof.rotation.x = 0.18;
  g.add(porchRoof);
  g.position.set(x, 0, z);
  g.rotation.y = yaw;
  return g;
};

/** Gubuk bulat + atap jerami kerucut (ref 03-malawi-village-2). */
const buildRoundHut = (x: number, z: number, r: number, h: number): THREE.Group => {
  const g = new THREE.Group();
  const wallMat = lam("wmHutWall", () => ({ map: mudTex(), roughness: 0.95 }));
  const thatch = lam("wmHutThatch", () => ({ map: thatchTex(), roughness: 0.95 }));
  const wood = lam("wmHutWood", () => ({ color: "#6a4a2a", roughness: 0.85 }));
  const wall = cyl(wallMat, r, r * 1.05, h, 0, h / 2, 0, 20);
  g.add(wall);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(r + 0.5, h * 0.9, 20), thatch);
  cone.position.set(0, h + (h * 0.9) / 2 - 0.05, 0); cone.castShadow = true; cone.receiveShadow = true;
  g.add(cone);
  g.add(box(wood, 0.7, 1.5, 0.06, 0, 0.75, r + 0.02));
  g.position.set(x, 0, z);
  return g;
};

/** Roda sepeda utuh (ref 01-1): ban hitam + pelek logam + 16 jari-jari +
 *  hub + gir + rantai ke dinamo. Diputar world.ts via wheelGroup. */
const buildBicycleWheel = (): THREE.Group => {
  const g = new THREE.Group();
  const tireMat = lam("wmTire", () => ({ color: "#1a1512", roughness: 0.9 }));
  const rimMat = lam("wmRim", () => ({ color: "#9aa0a4", roughness: 0.35, metalness: 0.8 }));
  const spokeMat = lam("wmSpoke", () => ({ color: "#c8ccd0", roughness: 0.3, metalness: 0.8 }));
  const tire = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.025, 10, 40), tireMat);
  tire.castShadow = true; g.add(tire);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.012, 8, 40), rimMat);
  rim.castShadow = true; g.add(rim);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const spoke = strut(spokeMat, [0, 0, 0], [Math.cos(a) * 0.30, Math.sin(a) * 0.30, 0], 0.004);
    g.add(spoke);
  }
  const hub = cyl(rimMat, 0.035, 0.035, 0.08, 0, 0, 0, 10);
  hub.rotation.x = Math.PI / 2; g.add(hub);
  // gir besar di hub (rantai ke dinamo)
  const gear = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.015, 24), rimMat);
  gear.rotation.x = Math.PI / 2; gear.position.z = 0.05; gear.castShadow = true;
  g.add(gear);
  return g;
};

/** Dinamo botol krom (ref 06): badan botol + tutup knurled + roller kecil
 *  menempel ban + kabel tipis. Diputar world.ts via dynamoGroup (roller). */
const buildDynamo = (): THREE.Group => {
  const g = new THREE.Group();
  const chrome = lam("wmChrome", () => ({ color: "#d8dde0", roughness: 0.2, metalness: 0.9 }));
  const dark = lam("wmDynamoDark", () => ({ color: "#3a3a3e", roughness: 0.5, metalness: 0.6 }));
  // badan botol: silinder + leher menyempit + tutup knurled
  const body = cyl(chrome, 0.035, 0.045, 0.10, 0, 0, 0, 16);
  g.add(body);
  const neck = cyl(chrome, 0.022, 0.035, 0.04, 0, 0.07, 0, 12);
  g.add(neck);
  const cap = cyl(dark, 0.028, 0.028, 0.025, 0, 0.10, 0, 12);
  g.add(cap);
  // roller kecil (silinder horizontal, menempel ban)
  const roller = cyl(dark, 0.015, 0.015, 0.03, 0.05, 0.02, 0, 10);
  roller.rotation.z = Math.PI / 2;
  g.add(roller);
  // kabel tipis keluar dari bawah
  const cable = cyl(dark, 0.004, 0.004, 0.12, 0, -0.11, 0, 6);
  g.add(cable);
  return g;
};

/** Kipas traktor 6 bilah hitam (ref 07): hub bundar + 6 bilah datar miring. */
const buildTractorFan = (): THREE.Group => {
  const g = new THREE.Group();
  const black = lam("wmFanBlack", () => ({ color: "#1e1e22", roughness: 0.45, metalness: 0.5 }));
  const hub = cyl(black, 0.09, 0.09, 0.04, 0, 0, 0, 16);
  hub.rotation.x = Math.PI / 2; g.add(hub);
  const hubCap = cyl(lam("wmFanHub", () => ({ color: "#8a8e92", roughness: 0.3, metalness: 0.8 })), 0.045, 0.045, 0.05, 0, 0, 0, 12);
  hubCap.rotation.x = Math.PI / 2; g.add(hubCap);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const blade = box(black, 0.16, 0.24, 0.012, Math.cos(a) * 0.19, Math.sin(a) * 0.19, 0);
    blade.rotation.z = a + Math.PI / 2;
    blade.rotation.y = 0.35; // pitch bilah
    g.add(blade);
  }
  return g;
};

/** Satu bilah kincir pipih lebar (PVC diratakan, ref 01): papan pipih
 *  1,1 x 0,28 m, putih pudar, ujung membulat (kotak + setengah silinder). */
const buildBlade = (): THREE.Group => {
  const g = new THREE.Group();
  const pvc = lam("wmBladePVC", () => ({ map: paleWoodTex(), roughness: 0.85 }));
  const flat = box(pvc, 0.28, 1.05, 0.02, 0, 0.55, 0);
  g.add(flat);
  const tip = cyl(pvc, 0.14, 0.14, 0.02, 0, 1.08, 0, 16);
  tip.rotation.x = Math.PI / 2;
  g.add(tip);
  return g;
};

/** Menara kincir (ref 01): 4 tiang blue gum lurus diikat tali, kisi
 *  meruncing ke atas + palang-palang; rotor di puncak (grup terpisah,
 *  dianimasikan world.ts). Mengembalikan { tower, rotor, wheel, dynamo }. */
const buildWindmillTower = (x: number, z: number, h: number, scale = 1): {
  tower: THREE.Group; rotor: THREE.Group; wheel: THREE.Group; dynamo: THREE.Group; blades: THREE.Group[];
} => {
  const tower = new THREE.Group();
  const poleMat = lam("wmTowerPole", () => ({ map: bluegumTex(), roughness: 0.9 }));
  const ropeMat = lam("wmRope", () => ({ color: "#8a6a42", roughness: 0.95 }));
  const r0 = 0.55 * scale, r1 = 0.16 * scale;
  // 4 tiang miring meruncing (alas lebar -> puncak sempit)
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const bx = Math.cos(a) * r0, bz = Math.sin(a) * r0;
    const tx = Math.cos(a) * r1, tz = Math.sin(a) * r1;
    tower.add(strut(poleMat, [bx, 0, bz], [tx, h, tz], 0.045 * scale));
  }
  // palang-palang horizontal di 5 ketinggian (kisi) + diagonal
  for (let li = 1; li <= 5; li++) {
    const y = (li / 6) * h;
    const rr = r0 + (r1 - r0) * (li / 6);
    for (let i = 0; i < 4; i++) {
      const a0 = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const a1 = ((i + 1) / 4) * Math.PI * 2 + Math.PI / 4;
      tower.add(strut(poleMat,
        [Math.cos(a0) * rr, y, Math.sin(a0) * rr],
        [Math.cos(a1) * rr, y, Math.sin(a1) * rr], 0.028 * scale));
    }
    // ikatan tali di tiap simpul palang
    const ring = new THREE.Mesh(new THREE.TorusGeometry(rr, 0.012 * scale, 6, 24), ropeMat);
    ring.rotation.x = Math.PI / 2; ring.position.y = y; ring.castShadow = true;
    tower.add(ring);
  }
  // tiang puncak menjulang di atas hub (ref 01: ujung tiang runcing ke atas)
  tower.add(strut(poleMat, [0, h, 0], [0.06 * scale, h + 0.7 * scale, 0.04 * scale], 0.035 * scale));
  tower.position.set(x, 0, z);
  // ---- rotor di puncak (menghadap +z/selatan, bidang XY) ----
  const rotor = new THREE.Group();
  rotor.position.set(x, h - 0.1 * scale, z + 0.12 * scale);
  // kipas traktor di tengah hub
  const fan = buildTractorFan();
  fan.scale.setScalar(0.9 * scale);
  rotor.add(fan);
  // 4 bilah pipih lebar (sudut 45° seperti ref 01)
  const blades: THREE.Group[] = [];
  for (let i = 0; i < 4; i++) {
    const bg = buildBlade();
    bg.rotation.z = (i / 4) * Math.PI * 2 + Math.PI / 4;
    bg.position.set(Math.cos((i / 4) * Math.PI * 2 + Math.PI / 4) * 0.12 * scale, Math.sin((i / 4) * Math.PI * 2 + Math.PI / 4) * 0.12 * scale, 0);
    rotor.add(bg);
    blades.push(bg);
  }
  // roda sepeda utuh di hub (di depan bilah, menghadap kamera +z)
  const wheel = buildBicycleWheel();
  wheel.scale.setScalar(0.95 * scale);
  wheel.position.set(0, 0, 0.10 * scale);
  rotor.add(wheel);
  // dinamo botol di belakang hub (menempel roda) — STATIS, di grup tower
  // (bukan rotor: dinamo tidak ikut berputar, hanya rollernya yang diputar
  // ban — putaran roller diskip, roda + bilah yang berputar sudah
  // menyampaikan mekanismenya).
  const dynamo = buildDynamo();
  dynamo.position.set(0.28 * scale, h - 0.22 * scale, 0.04 * scale);
  dynamo.rotation.z = -0.5;
  tower.add(dynamo);
  // rantai: dari gir hub ke dinamo (statis, di grup tower)
  const chainMat = lam("wmChain", () => ({ color: "#4a4a4e", roughness: 0.4, metalness: 0.8 }));
  tower.add(strut(chainMat, [0, h - 0.1 * scale, 0.22 * scale], [0.28 * scale, h - 0.22 * scale, 0.04 * scale], 0.006 * scale));
  // kabel merah menjuntai dari hub ke tanah (ref 01: kabel merah tipis)
  // — koordinat LOKAL grup tower (grup sudah di (x,0,z)).
  const cableMat = lam("wmCable", () => ({ color: "#a02828", roughness: 0.7 }));
  const cable = strut(cableMat, [0.1 * scale, h - 0.2 * scale, 0.12 * scale], [0.7 * scale, 0.02, 0.9 * scale], 0.008);
  tower.add(cable);
  return { tower, rotor, wheel, dynamo, blades };
};

/** Tanaman jagung kering (ref 04, versi kering 2001): batang + daun
 *  menguning + malai di pucuk, tinggi ~1,2 m. */
const buildMaizePlant = (h: number, seed: number): THREE.Group => {
  const g = new THREE.Group();
  const stalkMat = lam("wmMaizeStalk", () => ({ color: "#b8a05a", roughness: 0.9 }));
  const leafMat = lam("wmMaizeLeaf", () => ({ color: "#a89848", roughness: 0.9 }));
  const tasselMat = lam("wmMaizeTassel", () => ({ color: "#c8b060", roughness: 0.9 }));
  const stalk = cyl(stalkMat, 0.02, 0.03, h, 0, h / 2, 0, 6);
  g.add(stalk);
  for (let i = 0; i < 5; i++) {
    const a = hh(seed + i, 3) * Math.PI * 2;
    const leaf = box(leafMat, 0.06, h * 0.55, 0.005, Math.cos(a) * 0.12, h * (0.35 + i * 0.1), Math.sin(a) * 0.12);
    leaf.rotation.z = 0.6 + hh(seed + i, 5) * 0.4;
    leaf.rotation.y = a;
    g.add(leaf);
  }
  const tassel = cyl(tasselMat, 0.015, 0.05, 0.22, 0, h + 0.08, 0, 6);
  g.add(tassel);
  // 1-2 tongkol jagung di batang
  const cob = sph(lam("wmMaizeCob", () => ({ color: "#d8b860", roughness: 0.85 })), 0.05, 0.05, h * 0.55, 0, 1.4, 0.5, 1.4);
  g.add(cob);
  return g;
};

/** Lampu pijar (ref 09): bohlam kaca + filamen + fitting; emissive HDR
 *  diatur world.ts via bulbsAt (menyala f1405). */
const buildBulb = (): { group: THREE.Group; glass: THREE.Mesh } => {
  const g = new THREE.Group();
  const glassMat = new THREE.MeshLambertMaterial({ color: "#f2ede4", emissive: "#000000", emissiveIntensity: 1 });
  const glass = sph(glassMat, 0.055, 0, -0.06, 0, 1, 1.25, 1);
  glass.castShadow = false;
  g.add(glass);
  const fitMat = lam("wmBulbFit", () => ({ color: "#8a8a8e", roughness: 0.3, metalness: 0.8 }));
  const fitting = cyl(fitMat, 0.025, 0.03, 0.05, 0, 0.03, 0, 10);
  g.add(fitting);
  const cord = cyl(lam("wmBulbCord", () => ({ color: "#2a2018", roughness: 0.9 })), 0.004, 0.004, 0.25, 0, 0.18, 0, 6);
  g.add(cord);
  return { group: g, glass };
};

/** Radio kayu tua (ref 09): kotak kayu + grille + dial + knop. */
const buildRadio = (): THREE.Group => {
  const g = new THREE.Group();
  const wood = lam("wmRadioWood", () => ({ color: "#6a4a2a", roughness: 0.7 }));
  const dark = lam("wmRadioDark", () => ({ color: "#2a2018", roughness: 0.8 }));
  g.add(box(wood, 0.42, 0.26, 0.16, 0, 0.13, 0));
  // grille speaker (kain, kiri) + dial angka (kanan) + 2 knop
  g.add(box(dark, 0.16, 0.18, 0.01, -0.10, 0.13, 0.085));
  g.add(box(lam("wmRadioDial", () => ({ color: "#e8dcc0", roughness: 0.6 })), 0.14, 0.05, 0.01, 0.09, 0.18, 0.085));
  const knob1 = cyl(dark, 0.02, 0.02, 0.02, 0.05, 0.08, 0.085, 10);
  knob1.rotation.x = Math.PI / 2; g.add(knob1);
  const knob2 = cyl(dark, 0.02, 0.02, 0.02, 0.13, 0.08, 0.085, 10);
  knob2.rotation.x = Math.PI / 2; g.add(knob2);
  // antena teleskopik miring
  const ant = cyl(lam("wmRadioAnt", () => ({ color: "#c8ccd0", roughness: 0.3, metalness: 0.8 })), 0.004, 0.004, 0.4, 0.16, 0.42, 0, 6);
  ant.rotation.z = -0.5;
  g.add(ant);
  return g;
};

/** Buku "Using Energy" (S4, di tangan Raka — diposisikan world.ts):
 *  hardcover tebal + halaman menguning + sampul POLOS (bookCoverTex). */
const buildBook = (): THREE.Group => {
  const g = new THREE.Group();
  const cover = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.012, 0.24),
    new THREE.MeshLambertMaterial({ map: bookCoverTex() }));
  cover.castShadow = true; cover.receiveShadow = true;
  g.add(cover);
  const pages = box(lam("wmBookPages", () => ({ color: "#e8dcc0", roughness: 0.9 })), 0.16, 0.02, 0.23, 0, -0.008, 0);
  g.add(pages);
  const back = box(lam("wmBookBack", () => ({ color: "#5a3d22", roughness: 0.85 })), 0.17, 0.006, 0.24, 0, -0.02, 0);
  g.add(back);
  return g;
};

/** Palu (S6): gagang kayu + kepala besi. */
const buildHammer = (): THREE.Group => {
  const g = new THREE.Group();
  const wood = lam("wmHammerWood", () => ({ color: "#8a6a42", roughness: 0.8 }));
  const steel = lam("wmHammerSteel", () => ({ color: "#6a6e72", roughness: 0.35, metalness: 0.8 }));
  const handle = cyl(wood, 0.018, 0.022, 0.3, 0, 0, 0, 8);
  g.add(handle);
  const head = box(steel, 0.11, 0.045, 0.045, 0, 0.16, 0);
  g.add(head);
  return g;
};

export const buildBush = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []): BushSet => {
  void kit; void rays;
  const bushGroup = new THREE.Group();
  const fieldGroup = new THREE.Group();
  root.add(bushGroup, fieldGroup);

  // ---- tanah (radius 60 m, tekstur dirt, repeat 12x) ----
  {
    const ground = new THREE.Mesh(new THREE.CircleGeometry(60, 48),
      lam("wmGround", () => ({ map: rep(dirtTex(), 12, 12) })));
    ground.rotation.x = -Math.PI / 2; ground.position.set(0, 0, 0);
    ground.receiveShadow = true;
    bushGroup.add(ground);
    // jalan tanah terang di halaman (elips, sedikit di atas tanah)
    const path = new THREE.Mesh(new THREE.CircleGeometry(2.6, 32),
      lam("wmPath", () => ({ color: "#b98a5a", roughness: 0.95 })));
    path.rotation.x = -Math.PI / 2; path.position.set(0, 0.005, 0.5); path.scale.set(1.3, 1.0, 1);
    path.receiveShadow = true;
    bushGroup.add(path);
    // jalan ke perpustakaan (barat) + ke junkyard (timur)
    for (const [px, pz, ry] of [[-5.5, 0.2, 1.2], [4.0, 0.6, 1.2]] as [number, number, number][]) {
      const p2 = new THREE.Mesh(new THREE.CircleGeometry(1.6, 24),
        lam("wmPath2", () => ({ color: "#b98a5a", roughness: 0.95 })));
      p2.rotation.x = -Math.PI / 2; p2.position.set(px, 0.005, pz); p2.scale.set(1.6, 0.7, 1);
      p2.rotation.z = ry;
      p2.receiveShadow = true;
      bushGroup.add(p2);
    }
  }
  // ---- rumput berbilah BANYAK: InstancedMesh ~4000 bilah kering keemasan,
  // tersebar radius 1,5-18 m (tidak di tengah jalan halaman) ----
  {
    const bladeGeo = new THREE.BufferGeometry();
    const verts = new Float32Array([
      -0.02, 0, 0, 0.02, 0, 0, 0.014, 0.38, 0,
      -0.02, 0, 0, 0.014, 0.38, 0, -0.014, 0.38, 0,
    ]);
    bladeGeo.setAttribute("position", new THREE.BufferAttribute(verts, 3));
    bladeGeo.computeVertexNormals();
    const bladeCols = ["#c8a858", "#b89848", "#d8c078"];
    const bladeMat = new THREE.MeshLambertMaterial({ color: "#ffffff", side: THREE.DoubleSide, emissive: "#3a2a10", emissiveIntensity: 0.4 }); // PUTIH: warna asli dari instanceColor; emissive mengangkat sisi gelap
    const N = 4000;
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
  // ---- pohon blue gum (14x) mengelilingi desa, radius 11-22 m ----
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2 + hh(i, 13) * 0.3 + 0.35;
    // lewati pohon di sektor garis pandang kamera S1 (di belakang Raka):
    // batang tepat di belakang kepala = gagal
    const da = Math.atan2(Math.sin(a - (-1.13)), Math.cos(a - (-1.13)));
    if (Math.abs(da) < 0.3) continue;
    const d = 11 + hh(i, 14) * 11;
    const h = 7 + hh(i, 15) * 5;
    const t = buildBlueGum(h, i + 1);
    t.position.set(Math.cos(a) * d, 0, Math.sin(a) * d);
    t.rotation.y = hh(i, 16) * Math.PI * 2;
    bushGroup.add(t);
  }
  // ---- semak kering (24x) radius 3-14 m ----
  for (let i = 0; i < 24; i++) {
    const a = hh(i, 21) * Math.PI * 2;
    const d = 4.0 + hh(i, 22) * 10;
    const px = Math.cos(a) * d, pz = Math.sin(a) * d;
    // jangan di koridor kamera perpustakaan (barat) + junkyard (timur)
    if ((px + 9) * (px + 9) + (pz + 0.5) * (pz + 0.5) < 9) continue;
    if ((px - 7.5) * (px - 7.5) + (pz - 1) * (pz - 1) < 9) continue;
    const s = buildShrub(0.45 + hh(i, 23) * 0.4, i + 31);
    s.position.set(px, 0, pz);
    bushGroup.add(s);
  }
  // ---- batu tersebar (10x) ----
  for (let i = 0; i < 10; i++) {
    const a = hh(i, 31) * Math.PI * 2;
    const d = 3 + hh(i, 32) * 12;
    const r = 0.25 + hh(i, 33) * 0.55;
    const rock = sph(lam("wmRockMat", () => ({ color: "#8a7a68", roughness: 0.95 })),
      r, Math.cos(a) * d, r * 0.35, Math.sin(a) * d, 1.3, 0.55, 1.0);
    rock.rotation.y = hh(i, 34) * Math.PI;
    bushGroup.add(rock);
  }
  // ---- rumah-rumah desa (ref 03) ----
  bushGroup.add(buildMudHouse(-4.5, -3.5, 4.2, 3.2, 2.2, 0, false)); // Kamkwamba (plester)
  bushGroup.add(buildMudHouse(4.8, -4.2, 4.0, 3.0, 2.2, -0.15, true)); // bata merah
  bushGroup.add(buildRoundHut(-8.8, 4.2, 1.8, 2.0)); // gubuk bulat (dipindah dari (-7,5, 2,5): jalur kamera S4 crane-down menembus gubuk di posisi lama — audit kamera 11 Des)
  // ---- perpustakaan desa (-9,0,-0,5): bata-lumpur + atap logam + rak buku ----
  let fieldSign: THREE.Mesh;
  {
    const g = fieldGroup;
    const lib = buildMudHouse(-9, -0.5, 3.4, 2.8, 2.4, Math.PI / 2, false);
    // atap logam (ganti jerami): timpa dengan bidang logam di atas atap
    const metal = lam("wmMetalRoof", () => ({ color: "#8a8e92", roughness: 0.4, metalness: 0.7 }));
    const mroof = box(metal, 3.9, 0.06, 2.2, -9, 2.4 + 0.66 + 0.35, -0.5);
    mroof.rotation.z = 0.35; mroof.rotation.y = Math.PI / 2;
    g.add(lib, mroof);
    // rak buku di dalam (terlihat lewat pintu terbuka menghadap +x)
    const shelfWood = lam("wmShelf", () => ({ color: "#6a4a2a", roughness: 0.8 }));
    for (let s = 0; s < 3; s++) {
      g.add(box(shelfWood, 0.06, 0.04, 1.6, -9.6, 0.6 + s * 0.5, -1.6));
      for (let b = 0; b < 8; b++) {
        const bc = ["#a03a2a", "#3a5a8a", "#5a7a3a", "#c8a038", "#7a3a6a"][b % 5];
        g.add(box(lam(`wmShelfBook${b % 5}`, () => ({ color: bc, roughness: 0.85 })), 0.05, 0.32 + hh(b, s) * 0.08, 0.16, -9.6, 0.78 + s * 0.5, -2.2 + b * 0.19));
      }
    }
    // papan "LIBRARY — WIMBE" di depan perpustakaan
    const post = cyl(lam("wmLibPost", () => ({ color: "#6a4a2a", roughness: 0.85 })), 0.03, 0.03, 1.2, -7.6, 0.6, 0.8, 8);
    g.add(post);
    fieldSign = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.275),
      new THREE.MeshLambertMaterial({ map: signTex("LIBRARY", "WIMBE", "#5a6a4a", "#f2ede4") }));
    fieldSign.position.set(-7.6, 1.3, 0.8);
    fieldSign.rotation.y = -0.5;
    g.add(fieldSign);
  }
  // ---- pagar anyaman jerami di antara rumah (ref 03) ----
  {
    const fenceMat = lam("wmFence", () => ({ map: thatchTex(), roughness: 0.95 }));
    for (const [fx, fz, fw, ry] of [
      [-1.2, -5.2, 4.5, 0], [1.8, -5.6, 3.5, 0.15], [-8.5, -3.2, 3.0, Math.PI / 2],
    ] as [number, number, number, number][]) {
      const fence = box(fenceMat, fw, 1.4, 0.08, fx, 0.7, fz, ry);
      bushGroup.add(fence);
      for (let p = 0; p < 3; p++) {
        bushGroup.add(cyl(lam("wmFencePost", () => ({ color: "#5a3d22", roughness: 0.9 })), 0.04, 0.04, 1.6, fx - fw / 2 + (p * fw) / 2, 0.8, fz, 6));
      }
    }
  }
  // ---- bukit jauh (3 bola pipih kering, radius 45-55 m) ----
  for (let i = 0; i < 3; i++) {
    const a = 2.2 + i * 1.1;
    const hill = sph(lam(`wmHill${i}`, () => ({ color: ["#8a7a52", "#7a6a48", "#9a8a5e"][i], roughness: 1 })),
      18, Math.cos(a) * 48, -1, Math.sin(a) * 48, 1.4, 0.22, 1.0);
    hill.castShadow = false;
    bushGroup.add(hill);
  }
  // ---- ladang jagung kering: utara (z -8..-18) + timur (x 9..18) ----
  {
    const rowsN = 8;
    for (let r = 0; r < rowsN; r++) {
      const z = -8.5 - r * 1.2;
      for (let x = -12; x <= 12; x += 0.9) {
        if (hh(Math.round(x * 10) + r, 61) < 0.12) continue; // celah acak
        const p = buildMaizePlant(1.1 + hh(Math.round(x * 10) + r, 62) * 0.4, Math.round(x * 10) + r);
        p.position.set(x + (hh(Math.round(x * 10), 63) - 0.5) * 0.3, 0, z + (hh(Math.round(x * 10), 64) - 0.5) * 0.3);
        p.rotation.y = hh(Math.round(x * 10) + r, 65) * Math.PI;
        bushGroup.add(p);
      }
    }
    const rowsE = 6;
    for (let r = 0; r < rowsE; r++) {
      const x = 9.5 + r * 1.2;
      for (let z = -8; z <= 2; z += 0.9) {
        if (hh(Math.round(z * 10) + r, 66) < 0.12) continue;
        const p = buildMaizePlant(1.1 + hh(Math.round(z * 10) + r, 67) * 0.4, Math.round(z * 10) + r);
        p.position.set(x + (hh(Math.round(z * 10), 68) - 0.5) * 0.3, 0, z + (hh(Math.round(z * 10), 69) - 0.5) * 0.3);
        p.rotation.y = hh(Math.round(z * 10) + r, 70) * Math.PI;
        bushGroup.add(p);
      }
    }
  }
  // ---- menara kincir utama + kincir kedua ----
  const wm1 = buildWindmillTower(0, -3.5, 5.0, 1);
  bushGroup.add(wm1.tower, wm1.rotor);
  const wm2 = buildWindmillTower(7.5, -7.5, 4.0, 0.8);
  bushGroup.add(wm2.tower, wm2.rotor);
  // ---- junkyard (7,5,0,1,0): tumpukan besi karat + sepeda rusak + ban + pipa ----
  {
    const g = fieldGroup;
    const rust = lam("wmJunkRust", () => ({ map: rustTex(), roughness: 0.9 }));
    const rustPlain = lam("wmJunkRust2", () => ({ color: "#7a4022", roughness: 0.9 }));
    // tumpukan utama: balok + pelat + mesin acak
    for (let i = 0; i < 14; i++) {
      const px = 7.5 + (hh(i, 71) - 0.5) * 2.2, pz = 1.0 + (hh(i, 72) - 0.5) * 1.8;
      const m = box(i % 2 ? rust : rustPlain, 0.3 + hh(i, 73) * 0.5, 0.12 + hh(i, 74) * 0.2, 0.2 + hh(i, 75) * 0.3, px, 0.1 + hh(i, 76) * 0.5, pz, hh(i, 77) * Math.PI);
      m.rotation.z = (hh(i, 78) - 0.5) * 0.5;
      g.add(m);
    }
    // rangka sepeda rusak (ref 14): 2 segitiga rangka karat + roda bengkok
    const bike = new THREE.Group();
    bike.add(strut(rustPlain, [0, 0.1, 0], [0.5, 0.55, 0], 0.025));
    bike.add(strut(rustPlain, [0.5, 0.55, 0], [1.0, 0.1, 0], 0.025));
    bike.add(strut(rustPlain, [0, 0.1, 0], [1.0, 0.1, 0], 0.02));
    bike.add(strut(rustPlain, [0.5, 0.55, 0], [0.35, 0.1, 0], 0.02));
    const bentWheel = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.02, 8, 24), rustPlain);
    bentWheel.position.set(1.05, 0.32, 0); bentWheel.rotation.z = 0.2; bentWheel.castShadow = true;
    bike.add(bentWheel);
    bike.position.set(6.6, 0, 0.2); bike.rotation.y = 0.6;
    g.add(bike);
    // ban-ban bekas (3x, menumpuk)
    for (let i = 0; i < 3; i++) {
      const tire = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.07, 10, 24),
        lam("wmJunkTire", () => ({ color: "#1a1512", roughness: 0.95 })));
      tire.position.set(8.6, 0.08 + i * 0.13, 1.8); tire.rotation.x = Math.PI / 2; tire.castShadow = true;
      g.add(tire);
    }
    // tumpukan pipa PVC putih (ref 08)
    const pvcMat = lam("wmJunkPVC", () => ({ color: "#e8e8e6", roughness: 0.6 }));
    for (let i = 0; i < 6; i++) {
      const pipe = cyl(pvcMat, 0.05, 0.05, 1.4 + hh(i, 79) * 0.4, 6.4 + (i % 3) * 0.12, 0.06 + Math.floor(i / 3) * 0.11, 2.2, 12);
      pipe.rotation.z = Math.PI / 2; pipe.rotation.y = 0.3;
      g.add(pipe);
    }
    // kipas traktor cadangan (bersandar di tumpukan)
    const fan2 = buildTractorFan();
    fan2.position.set(8.4, 0.5, 0.0); fan2.rotation.set(0.4, 0.5, 0.3);
    g.add(fan2);
    // papan "JUNKYARD" kecil
    const post = cyl(lam("wmJunkPost", () => ({ color: "#6a4a2a", roughness: 0.85 })), 0.03, 0.03, 1.0, 6.2, 0.5, 2.6, 8);
    g.add(post);
    const jsign = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.225),
      new THREE.MeshLambertMaterial({ map: signTex("JUNKYARD", "SCRAP", "#5a4a3a", "#f2ede4") }));
    jsign.position.set(6.2, 1.05, 2.6); jsign.rotation.y = 0.5;
    g.add(jsign);
  }
  // ---- pompa air diesel biru (9,5,0,-5,5, ref 13) + selang + parit ----
  const pumpSprayGroup = new THREE.Group();
  {
    const g = fieldGroup;
    const blue = lam("wmPumpBlue", () => ({ color: "#2a5a9a", roughness: 0.5, metalness: 0.3 }));
    const dark = lam("wmPumpDark", () => ({ color: "#2a2a2e", roughness: 0.6 }));
    g.add(box(blue, 0.5, 0.35, 0.4, 9.5, 0.18, -5.5));
    g.add(cyl(dark, 0.12, 0.14, 0.25, 9.5, 0.48, -5.5, 12));
    const pumpPipe = cyl(blue, 0.05, 0.05, 0.8, 9.5, 0.1, -5.0, 10);
    pumpPipe.rotation.x = Math.PI / 2;
    g.add(pumpPipe);
    // selang ke parit jagung
    const hose = strut(dark, [9.5, 0.15, -5.0], [8.6, 0.05, -4.2], 0.03);
    g.add(hose);
    // semburan air: kerucut + tetesan (visible dari f1697, world.ts)
    const waterMat = new THREE.MeshLambertMaterial({ color: "#9ac8e8", transparent: true, opacity: 0.75 });
    const spray = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.9, 16), waterMat);
    spray.position.set(8.6, 0.35, -4.2); spray.rotation.x = 0.7; spray.castShadow = false;
    pumpSprayGroup.add(spray);
    for (let i = 0; i < 10; i++) {
      const drop = sph(waterMat, 0.03 + hh(i, 81) * 0.02, 8.6 + (hh(i, 82) - 0.5) * 0.5, 0.3 + hh(i, 83) * 0.4, -4.2 + hh(i, 84) * 0.5);
      drop.castShadow = false;
      pumpSprayGroup.add(drop);
    }
    pumpSprayGroup.visible = false;
    g.add(pumpSprayGroup);
    // tanah basah berlumpur di sekitar pompa
    const wet = new THREE.Mesh(new THREE.CircleGeometry(0.9, 24),
      lam("wmWetMud", () => ({ color: "#5a3a22", roughness: 0.9 })));
    wet.rotation.x = -Math.PI / 2; wet.position.set(9.2, 0.008, -5.0);
    wet.receiveShadow = true;
    g.add(wet);
  }
  // ---- 4 lampu pijar di rumah Kamkwamba (teras + dalam, menyala f1405) ----
  const bulbGroup = new THREE.Group();
  const bulbMeshes: THREE.Mesh[] = [];
  const bulbLights: THREE.PointLight[] = [];
  {
    const bulbSpots: [number, number, number][] = [
      [-4.5, 1.9, -1.9], // teras depan
      [-5.6, 1.9, -3.5], // dalam kiri (jendela)
      [-3.4, 1.9, -3.5], // dalam kanan (jendela)
      [-4.5, 1.9, -4.6], // belakang rumah
    ];
    for (const [bx, by, bz] of bulbSpots) {
      const b = buildBulb();
      b.group.position.set(bx, by, bz);
      bulbGroup.add(b.group);
      bulbMeshes.push(b.glass);
      const pl = new THREE.PointLight("#ffb45e", 0, 9, 1.8);
      pl.position.set(bx, by - 0.1, bz);
      bulbGroup.add(pl);
      bulbLights.push(pl);
    }
    bushGroup.add(bulbGroup);
    // lampu minyak tanah di teras (ref 10 — sebelum listrik, redup)
    const lamp = new THREE.Group();
    const lampMetal = lam("wmKeroMetal", () => ({ color: "#3a3028", roughness: 0.4, metalness: 0.7 }));
    lamp.add(cyl(lampMetal, 0.09, 0.11, 0.12, 0, 0.06, 0, 12));
    lamp.add(cyl(lam("wmKeroGlass", () => ({ color: "#e8d8a8", transparent: true, opacity: 0.6 })), 0.05, 0.07, 0.16, 0, 0.2, 0, 12));
    const flame = sph(lam("wmKeroFlame", () => ({ color: "#ff9a2a", emissive: "#ff7a00", emissiveIntensity: 1 })), 0.025, 0, 0.2, 0, 1, 1.6, 1);
    flame.castShadow = false;
    lamp.add(flame);
    lamp.position.set(-5.4, 0, -1.7);
    bushGroup.add(lamp);
  }
  // ---- radio kayu di meja teras rumah Kamkwamba (S7a) ----
  const radioGroup = new THREE.Group();
  {
    const tableWood = lam("wmPorchTable", () => ({ color: "#6a4a2a", roughness: 0.8 }));
    radioGroup.add(box(tableWood, 0.9, 0.05, 0.5, -5.6, 0.72, -1.9));
    for (const [lx, lz] of [[-0.4, -0.2], [0.4, -0.2], [-0.4, 0.2], [0.4, 0.2]] as [number, number][]) {
      radioGroup.add(box(tableWood, 0.05, 0.7, 0.05, -5.6 + lx, 0.35, -1.9 + lz));
    }
    const radio = buildRadio();
    radio.position.set(-5.6, 0.75, -1.9); radio.rotation.y = 0.4;
    radioGroup.add(radio);
    bushGroup.add(radioGroup);
  }
  // ---- buku + palu (grup, diposisikan per frame di world.ts) ----
  const bookGroup = new THREE.Group();
  bookGroup.add(buildBook());
  bookGroup.visible = false;
  bushGroup.add(bookGroup);
  const hammerGroup = new THREE.Group();
  hammerGroup.add(buildHammer());
  hammerGroup.visible = false;
  bushGroup.add(hammerGroup);
  // ---- papan "WIMBE" di halaman desa ----
  let burrowSign: THREE.Mesh;
  {
    const post = cyl(lam("wmVillagePost", () => ({ color: "#6a4a2a", roughness: 0.85 })), 0.03, 0.03, 1.3, 2.8, 0.65, 2.2, 8);
    bushGroup.add(post);
    burrowSign = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.25),
      new THREE.MeshLambertMaterial({ map: signTex("WIMBE", "MALAWI", "#7a5a3a", "#f2ede4") }));
    burrowSign.position.set(2.8, 1.35, 2.2);
    burrowSign.rotation.y = -0.4;
    bushGroup.add(burrowSign);
  }
  // ---- jagung kering menumpuk di halaman (karung + tongkol) ----
  {
    const sackMat = lam("wmSack", () => ({ color: "#c8b088", roughness: 0.95 }));
    for (let i = 0; i < 4; i++) {
      const sack = sph(sackMat, 0.28, -6.2 + (i % 2) * 0.6, 0.16, 3.4 + Math.floor(i / 2) * 0.55, 1.2, 0.6, 1.0);
      bushGroup.add(sack);
    }
    for (let i = 0; i < 6; i++) {
      const cob = sph(lam("wmCobPile", () => ({ color: "#d8b860", roughness: 0.85 })), 0.06, -6.0 + hh(i, 85) * 1.2, 0.06, 2.6 + hh(i, 86) * 0.8, 1.4, 0.6, 1.4);
      bushGroup.add(cob);
    }
  }

  return {
    bushGroup, fieldGroup,
    rotorGroup: wm1.rotor, rotor2Group: wm2.rotor, wheelGroup: wm1.wheel,
    dynamoGroup: wm1.dynamo, bladeGroups: wm1.blades,
    bookGroup, hammerGroup,
    bulbGroup, bulbMeshes, bulbLights,
    pumpSprayGroup, radioGroup,
    burrowSign, fieldSign,
  };
};
export const buildPrison = buildBush;
export const buildShip = buildBush;
