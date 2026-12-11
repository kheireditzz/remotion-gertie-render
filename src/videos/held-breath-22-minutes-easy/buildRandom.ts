// Static scenery for Why Wombats Poop Cubes — Video 119.
// SATU semak Australia (Tasmania, golden hour) dalam SATU dunia statis (buildBush):
// - CLEARING UTAMA (pusat 0,0,0): tanah merah-cokelat bertekstur + rumput
//   berbilah BANYAK (InstancedMesh, ~4000 bilah) + semak + batu tersebar.
// - LIANG WOMBAT (x -1,8, z -2,2): gundukan tanah + lubang masuk oval gelap +
//   tanah galian + papan diegetik "WOMBAT BURROW".
// - BATU DATAR BESAR (x 1,4, z -1,0, atas y 0,35): granit abu-cokelat,
//   tumpukan kubus wombat di atasnya (8 kubus, piramida 4+3+1).
// - BATANG KAYU TUMBANG (x 2,6, z 0,8, yaw 0,5): silinder kulit kayu +
//   ujung berlingkar + 5 kubus di atasnya.
// - POHON GUM (eucalyptus, 16 pohon): batang pucat keabu-abuan (2 segmen,
//   sedikit miring) + tajuk hijau-biru (3-5 bola pipih) — radius 7-20 m.
// - BUKIT JAUH + LANGIT: bukit hijau-biru rendah di kejauhan (bola pipih
//   besar), tanah meluas radius 60 m.
// - STASIUN LAPANGAN (pusat -8,0,0): meja kayu lapangan + MODEL USUS
//   (tabung lunak melengkung + 2 pita kaku gelap + 2 pita lentur terang +
//   penampang persegi di ujung + kubus baru di mulut tabung) + buku catatan
//   + papan "FIELD STATION — TASMANIA 2018".
// - WOMBAT 3D (ref 01): badan gempal berbulu abu-cokelat (tekstur noise),
//   kepala besar, hidung besar gelap, telinga kecil, mata kecil, kaki pendek
//   bercakar, tanpa ekor kelihatan. Grup dianimasikan per frame di world.ts
//   (wombatAt + waddle bob + head bob).
// - KUBUS WOMBAT (ref 02): kotak ~2 cm, cokelat gelap matte #4a3524, sudut
//   agak membulat (BoxGeometry + skala), permukaan kasar (noise texture).
// Bentuk/warna/proporsi = ref-photos/01-11 (REFERENCES.md).
// Anti-flicker: bidang tanah/batu berjarak 0,05-0,1 m, tidak koplanar.
// BLOOM: sumber cahaya HARUS HDR (warna > 1,0) — matahari golden hour +
// cakram matahari di world.ts.
import * as THREE from "three";
import { lam, Kit, Ray } from "./build";
import { ctex, rep } from "./paint";

export type BushSet = {
  bushGroup: THREE.Group; fieldGroup: THREE.Group;
  wombatGroup: THREE.Group; wombatHead: THREE.Group; wombatLegs: THREE.Mesh[];
  cubeInHandGroup: THREE.Group; gutModelGroup: THREE.Group; gutCube: THREE.Mesh;
  gutCrossSection: THREE.Group; ringGroup: THREE.Group; notebookGroup: THREE.Group;
  cubeDropGroup: THREE.Group; cubePileRock: THREE.Group; cubePileLog: THREE.Group;
  burrowSign: THREE.Mesh; fieldSign: THREE.Mesh;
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

/** Tanah merah-cokelat Australia: base #9a6a4a + blotch + bintik + retak samar. */
const dirtTex = () => ctex("wbDirt", 512, 512, (g, r) => {
  g.fillStyle = "#9a6a4a"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) {
    const x = r() * 512, y = r() * 512, rad = 2 + r() * 26;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    const dark = r() > 0.5;
    gr.addColorStop(0, dark ? "rgba(122,74,44,0.20)" : "rgba(178,128,88,0.20)");
    gr.addColorStop(1, "rgba(154,106,74,0)");
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill();
  }
  for (let i = 0; i < 2200; i++) {
    g.fillStyle = r() > 0.5 ? "rgba(70,44,26,0.16)" : "rgba(210,170,120,0.12)";
    g.fillRect(r() * 512, r() * 512, 2 + r() * 3, 2 + r() * 3);
  }
  // rumput kering samar (bintik hijau-kuning)
  for (let i = 0; i < 500; i++) {
    g.fillStyle = r() > 0.5 ? "rgba(122,140,62,0.12)" : "rgba(169,191,78,0.10)";
    g.fillRect(r() * 512, r() * 512, 2 + r() * 4, 2 + r() * 2);
  }
});
/** Bulu wombat: abu-cokelat #8a7a68 + serat kasar (garis pendek acak). */
const furTex = () => ctex("wbFur", 256, 256, (g, r) => {
  g.fillStyle = "#8a7a68"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1400; i++) {
    const x = r() * 256, y = r() * 256, a = r() * Math.PI;
    g.strokeStyle = r() > 0.5 ? "rgba(90,76,60,0.35)" : "rgba(178,164,142,0.30)";
    g.lineWidth = 1 + r() * 1.5;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * (4 + r() * 8), y + Math.sin(a) * (4 + r() * 8)); g.stroke();
  }
  for (let i = 0; i < 30; i++) {
    const x = r() * 256, y = r() * 256, rad = 8 + r() * 20;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, r() > 0.5 ? "rgba(70,58,46,0.14)" : "rgba(190,178,158,0.12)");
    gr.addColorStop(1, "rgba(138,122,104,0)");
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill();
  }
});
/** Kulit kayu gum: abu-cokelat pucat + garis vertikal + bercak. */
const barkTex = () => ctex("wbBark", 256, 512, (g, r) => {
  g.fillStyle = "#a89880"; g.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 90; i++) {
    const x = r() * 256;
    g.strokeStyle = r() > 0.5 ? "rgba(90,76,58,0.25)" : "rgba(200,188,164,0.22)";
    g.lineWidth = 1 + r() * 4;
    g.beginPath(); g.moveTo(x, 0); g.lineTo(x + (r() - 0.5) * 30, 512); g.stroke();
  }
  for (let i = 0; i < 40; i++) {
    const x = r() * 256, y = r() * 512, rad = 6 + r() * 18;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, "rgba(70,58,44,0.18)"); gr.addColorStop(1, "rgba(168,152,128,0)");
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill();
  }
});
/** Granit: abu-cokelat + speckle kasar. */
const rockTex = () => ctex("wbRock", 256, 256, (g, r) => {
  g.fillStyle = "#8a7d6c"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1200; i++) {
    g.fillStyle = r() > 0.5 ? "rgba(60,52,44,0.18)" : "rgba(190,178,158,0.14)";
    g.fillRect(r() * 256, r() * 256, 2 + r() * 4, 2 + r() * 4);
  }
  for (let i = 0; i < 24; i++) {
    const x = r() * 256, y = r() * 256, rad = 8 + r() * 22;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, r() > 0.5 ? "rgba(70,60,50,0.14)" : "rgba(200,190,170,0.10)");
    gr.addColorStop(1, "rgba(138,125,108,0)");
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill();
  }
});
/** Permukaan kubus: cokelat gelap #4a3524 + bintik kasar (ref 02). */
const cubeTex = () => ctex("wbCube", 128, 128, (g, r) => {
  g.fillStyle = "#4a3524"; g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 300; i++) {
    g.fillStyle = r() > 0.5 ? "rgba(30,20,12,0.25)" : "rgba(110,84,58,0.20)";
    g.fillRect(r() * 128, r() * 128, 2 + r() * 3, 2 + r() * 3);
  }
});
/** Teks diegetik papan — kanvas 1024x256, teks HARUS muat. */
const signTex = (line1: string, line2: string, bg: string, fg: string) => ctex(`wbSign_${line1}_${line2}`, 1024, 256, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, 1024, 256);
  g.strokeStyle = fg; g.lineWidth = 10; g.strokeRect(8, 8, 1008, 240);
  g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = "900 84px Arial, sans-serif";
  g.fillText(line1, 512, 84);
  g.font = "900 58px Arial, sans-serif";
  g.fillText(line2, 512, 186);
});

/** Satu kubus wombat 3D: kotak 2 cm, sudut agak membulat (skala sisi
 *  tengah sedikit lebih kecil memberi kesan membulat), matte. */
const buildCube = (s = 0.02): THREE.Mesh => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(s, s, s),
    lam("wbCubeMat", () => ({ map: cubeTex(), roughness: 0.95, metalness: 0 })));
  m.castShadow = true; m.receiveShadow = true;
  return m;
};
/** Tumpukan kubus: piramida n lapis di atas permukaan (y = base). */
const buildCubePile = (layers: number[], baseY: number, cx: number, cz: number, seed: number): THREE.Group => {
  const g = new THREE.Group();
  let y = baseY + 0.01;
  for (let li = 0; li < layers.length; li++) {
    const n = layers[li];
    for (let k = 0; k < n; k++) {
      const c = buildCube(0.023 + hh(seed + li * 7 + k, 3) * 0.004);
      const ox = (k - (n - 1) / 2) * 0.024 + (hh(seed + k, 5) - 0.5) * 0.004;
      const oz = (li % 2 === 0 ? 0 : 0.012) + (hh(seed + k, 7) - 0.5) * 0.004;
      c.position.set(cx + ox, y + 0.011, cz + oz);
      c.rotation.y = (hh(seed + li * 3 + k, 9) - 0.5) * 0.7;
      c.rotation.x = (hh(seed + li * 5 + k, 11) - 0.5) * 0.15;
      g.add(c);
    }
    y += 0.022;
  }
  return g;
};

/** WOMBAT 3D (ref 01): badan gempal ~1 m, kepala besar, hidung besar gelap,
 *  telinga kecil, kaki pendek bercakar. Skala dunia: panjang 1,0 m,
 *  tinggi bahu ~0,42 m. Kepala di +z lokal (hadap +z, yaw diputar world.ts). */
const buildWombat = (): { group: THREE.Group; head: THREE.Group; legs: THREE.Mesh[] } => {
  const g = new THREE.Group();
  const fur = lam("wbFurMat", () => ({ map: furTex(), roughness: 0.95, metalness: 0 }));
  const furDark = lam("wbFurDark", () => ({ color: "#6a5a48", roughness: 0.95 }));
  const noseMat = lam("wbNose", () => ({ color: "#3a2f28", roughness: 0.6 }));
  const eyeMat = lam("wbEye", () => ({ color: "#14100c", roughness: 0.3 }));
  const clawMat = lam("wbClaw", () => ({ color: "#2a221c", roughness: 0.5 }));
  // badan: bola pipih (panjang 1,0, tinggi 0,62, lebar 0,55) + punuk bahu
  const body = sph(fur, 0.5, 0, 0.42, 0, 1.0, 0.62, 0.55);
  g.add(body);
  const hump = sph(fur, 0.3, 0, 0.58, -0.18, 1.0, 0.6, 0.8);
  g.add(hump);
  // kepala (grup sendiri — head bob di world.ts)
  const head = new THREE.Group();
  head.position.set(0, 0.52, 0.48);
  const skull = sph(fur, 0.22, 0, 0, 0, 1.0, 0.95, 0.95);
  head.add(skull);
  const muzzle = sph(furDark, 0.13, 0, -0.05, 0.16, 1.1, 0.8, 0.9);
  head.add(muzzle);
  // hidung besar lebar gelap (ref 01: hidung dominan, lebar, gelap)
  const nose = sph(noseMat, 0.075, 0, -0.02, 0.26, 1.35, 0.85, 0.6);
  head.add(nose);
  // mata kecil gelap (dua sisi)
  head.add(sph(eyeMat, 0.022, -0.09, 0.06, 0.16, 1, 1, 1));
  head.add(sph(eyeMat, 0.022, 0.09, 0.06, 0.16, 1, 1, 1));
  // telinga kecil membulat
  head.add(sph(furDark, 0.045, -0.14, 0.16, -0.02, 1, 1, 0.5));
  head.add(sph(furDark, 0.045, 0.14, 0.16, -0.02, 1, 1, 0.5));
  g.add(head);
  // kaki pendek tebal (4x) + cakar
  const legs: THREE.Mesh[] = [];
  for (const [lx, lz] of [[-0.2, 0.32], [0.2, 0.32], [-0.2, -0.32], [0.2, -0.32]] as [number, number][]) {
    const leg = cyl(furDark, 0.07, 0.08, 0.24, lx, 0.12, lz, 10);
    g.add(leg); legs.push(leg);
    // telapak + 3 cakar kecil di depan
    const paw = sph(furDark, 0.075, lx, 0.03, lz + 0.03, 1.1, 0.45, 1.2);
    g.add(paw);
    for (let ci = -1; ci <= 1; ci++) {
      const claw = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.05, 6), clawMat);
      claw.position.set(lx + ci * 0.035, 0.02, lz + 0.09);
      claw.rotation.x = Math.PI / 2 - 0.3; claw.castShadow = true;
      g.add(claw);
    }
  }
  return { group: g, head, legs };
};

/** MODEL USUS (S4/S5/S6): tabung lunak melengkung di atas meja + 2 pita kaku
 *  (gelap, tebal) + 2 pita lentur (terang, tipis) bergantian di sekeliling
 *  penampang + penampang persegi di ujung + kubus baru di mulut tabung.
 *  Tabung: TorusGeometry busur 200° (radius 0,28, tube 0,075), berbaring
 *  di atas meja (sumbu Y), ujung keluar menghadap +x. */
const buildGutModel = (): { group: THREE.Group; cube: THREE.Mesh; cross: THREE.Group } => {
  const g = new THREE.Group();
  const tubeMat = lam("wbGutTube", () => ({ color: "#b0604a", roughness: 0.5 }));
  const stiffMat = lam("wbGutStiff", () => ({ color: "#7a3527", roughness: 0.5 }));
  const softMat = lam("wbGutSoft", () => ({ color: "#d98a6a", roughness: 0.55 }));
  const innerMat = lam("wbGutInner", () => ({ color: "#6a3a2a", roughness: 0.8 }));
  // tabung utama (busur)
  const tube = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.075, 16, 40, Math.PI * 0.78), tubeMat);
  tube.rotation.x = Math.PI / 2; tube.rotation.z = 0.3;
  tube.position.set(0, 0.075, 0); tube.castShadow = true; tube.receiveShadow = true;
  g.add(tube);
  // pita kaku/lentur: 4 cincin torus kecil di sepanjang busur (bergantian)
  const bandAngles = [0.35, 0.95, 1.55, 2.15];
  bandAngles.forEach((a, i) => {
    const mat = i % 2 === 0 ? stiffMat : softMat;
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.28, i % 2 === 0 ? 0.088 : 0.084, 12, 20, 0.32), mat);
    band.rotation.x = Math.PI / 2; band.rotation.z = 0.3 + a;
    band.position.set(0, 0.075, 0); band.castShadow = true;
    g.add(band);
  });
  // penampang persegi di MULUT tabung (cincin persegi = lubang keluar):
  // 4 batang membentuk bingkai persegi + isi gelap. Mulut = awal busur
  // (sudut 0,3) yang menghadap kamera S5 — dulu di ujung jauh busur.
  const cross = new THREE.Group();
  const endA = 0.3; // mulut busur (awal arc torus)
  const exx = 0.28 * Math.cos(endA), ezz = 0.28 * Math.sin(endA);
  const sq = 0.11; // bingkai persegi lebih besar supaya penampang persegi terbaca
  cross.position.set(exx, 0.075, ezz);
  cross.rotation.y = -endA;
  cross.add(box(innerMat, sq, sq, 0.02, 0, 0, 0));
  cross.add(box(stiffMat, sq + 0.02, 0.018, 0.025, 0, sq / 2, 0));
  cross.add(box(stiffMat, sq + 0.02, 0.018, 0.025, 0, -sq / 2, 0));
  cross.add(box(softMat, 0.018, sq, 0.025, -sq / 2, 0, 0));
  cross.add(box(softMat, 0.018, sq, 0.025, sq / 2, 0, 0));
  g.add(cross);
  // kubus baru di mulut tabung (dianimasikan world.ts via gutCubeAt — meluncur +x)
  const cube = buildCube(0.07);
  cube.position.set(exx + 0.09, 0.075, ezz);
  g.add(cube);
  // alas papan model (papan kayu kecil di bawah tabung)
  g.add(box(lam("wbGutBoard", () => ({ color: "#7a5a3a", roughness: 0.8 })), 0.85, 0.02, 0.4, 0, 0.01, 0));
  return { group: g, cube, cross };
};

/** Pohon gum (eucalyptus): batang pucat 2 segmen + tajuk hijau-biru 3-5 bola pipih. */
const buildGumTree = (h: number, seed: number): THREE.Group => {
  const g = new THREE.Group();
  const bark = lam("wbBarkMat", () => ({ map: barkTex(), roughness: 0.9 }));
  const leafCols = ["#5a7a52", "#6a8a62", "#4a6a4e", "#7a9a6a"];
  const lean = (hh(seed, 2) - 0.5) * 0.24;
  const trunk = cyl(bark, 0.09 * h / 6, 0.16 * h / 6, h * 0.62, 0, h * 0.31, 0, 10);
  trunk.rotation.z = lean; g.add(trunk);
  const trunk2 = cyl(bark, 0.05 * h / 6, 0.09 * h / 6, h * 0.3, lean * h * 0.4, h * 0.72, 0, 8);
  trunk2.rotation.z = lean * 1.4; g.add(trunk2);
  // 2 cabang pendek di dekat tajuk (batang tidak polos seperti tiang)
  const br1 = cyl(bark, 0.02 * h / 6, 0.045 * h / 6, h * 0.22, lean * h * 0.5, h * 0.68, 0, 6);
  br1.rotation.z = 0.7; g.add(br1);
  const br2 = cyl(bark, 0.02 * h / 6, 0.04 * h / 6, h * 0.18, -lean * h * 0.4, h * 0.66, 0, 6);
  br2.rotation.z = -0.8; g.add(br2);
  const nLobe = 3 + Math.floor(hh(seed, 4) * 3);
  for (let i = 0; i < nLobe; i++) {
    const lr = (0.9 + hh(seed + i, 6) * 0.9) * h / 6;
    const leaf = sph(lam(`wbLeaf${i % 4}`, () => ({ color: leafCols[i % 4], roughness: 0.9 })),
      lr, (hh(seed + i, 8) - 0.5) * 1.6 * h / 6, h * (0.82 + hh(seed + i, 10) * 0.22), (hh(seed + i, 12) - 0.5) * 1.6 * h / 6,
      1.15, 0.72, 1.15);
    g.add(leaf);
  }
  return g;
};

/** Semak: bola pipih hijau gelap bergerombol. */
const buildShrub = (r: number, seed: number): THREE.Group => {
  const g = new THREE.Group();
  const cols = ["#33502a", "#3d5c30", "#2a4522"];
  for (let i = 0; i < 5; i++) {
    g.add(sph(lam(`wbShrub${i % 3}`, () => ({ color: cols[i % 3], roughness: 0.95 })),
      r * (0.6 + hh(seed + i, 3) * 0.5),
      (hh(seed + i, 5) - 0.5) * r, r * 0.45, (hh(seed + i, 7) - 0.5) * r,
      1.1, 0.7, 1.1));
  }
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
      lam("wbGround", () => ({ map: rep(dirtTex(), 12, 12) })));
    ground.rotation.x = -Math.PI / 2; ground.position.set(0, 0, 0);
    ground.receiveShadow = true;
    bushGroup.add(ground);
    // jalan tanah terang di clearing (elips, sedikit di atas tanah)
    const path = new THREE.Mesh(new THREE.CircleGeometry(2.4, 32),
      lam("wbPath", () => ({ color: "#a87a52", roughness: 0.95 })));
    path.rotation.x = -Math.PI / 2; path.position.set(0, 0.005, 0.2); path.scale.set(1.4, 0.9, 1);
    path.receiveShadow = true;
    bushGroup.add(path);
  }
  // ---- rumput berbilah BANYAK: InstancedMesh ~4000 bilah (segitiga tipis),
  // tersebar radius 1,5-18 m (tidak di tengah jalan clearing) ----
  {
    const bladeGeo = new THREE.BufferGeometry();
    const verts = new Float32Array([
      -0.02, 0, 0, 0.02, 0, 0, 0.014, 0.38, 0,
      -0.02, 0, 0, 0.014, 0.38, 0, -0.014, 0.38, 0,
    ]);
    bladeGeo.setAttribute("position", new THREE.BufferAttribute(verts, 3));
    bladeGeo.computeVertexNormals();
    const bladeCols = ["#8cc85e", "#6faf4a", "#b8cf5e"];
    const bladeMat = new THREE.MeshLambertMaterial({ color: "#ffffff", side: THREE.DoubleSide, emissive: "#1e3a10", emissiveIntensity: 0.4 }); // PUTIH: warna asli dari instanceColor; emissive mengangkat sisi gelap
    const N = 4000;
    const inst = new THREE.InstancedMesh(bladeGeo, bladeMat, N);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    const v = new THREE.Vector3(), sc = new THREE.Vector3();
    const col = new THREE.Color();
    for (let i = 0; i < N; i++) {
      const a = hh(i, 1) * Math.PI * 2;
      const d = 1.5 + Math.pow(hh(i, 2), 0.6) * 16.5;
      const x = Math.cos(a) * d, z = Math.sin(a) * d;
      // jangan di atas batu/liang/meja (jarak aman)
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
  // ---- pohon gum (16x) mengelilingi clearing, radius 7-20 m ----
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + hh(i, 13) * 0.3 + 0.35; // +0,35 rad: batang tidak lagi sejajar kepala Raka di S1/S3/S8
    // lewati pohon di sektor garis pandang kamera S1 (di belakang Raka): batang tepat di belakang kepala
    const da = Math.atan2(Math.sin(a - (-1.13)), Math.cos(a - (-1.13)));
    if (Math.abs(da) < 0.3) continue;
    const d = 9 + hh(i, 14) * 13;
    const h = 5 + hh(i, 15) * 4;
    const t = buildGumTree(h, i + 1);
    t.position.set(Math.cos(a) * d, 0, Math.sin(a) * d);
    t.rotation.y = hh(i, 16) * Math.PI * 2;
    bushGroup.add(t);
  }
  // ---- semak (24x) radius 2-14 m ----
  for (let i = 0; i < 24; i++) {
    const a = hh(i, 21) * Math.PI * 2;
    const d = 4.0 + hh(i, 22) * 10;
    const px = Math.cos(a) * d, pz = Math.sin(a) * d;
    // jangan di koridor kamera stasiun lapangan (stasiun di -8,0,0; kamera S4-S6 di sekitar -4..-6, z 1..3)
    if ((px + 8) * (px + 8) + pz * pz < 12) continue;
    const s = buildShrub(0.45 + hh(i, 23) * 0.4, i + 31);
    s.position.set(px, 0, pz);
    bushGroup.add(s);
  }
  // ---- batu tersebar (10x) + batu datar besar (meja kubus) ----
  {
    for (let i = 0; i < 10; i++) {
      const a = hh(i, 31) * Math.PI * 2;
      const d = 3 + hh(i, 32) * 12;
      const r = 0.25 + hh(i, 33) * 0.55;
      const rock = sph(lam("wbRockMat", () => ({ map: rockTex(), roughness: 0.95 })),
        r, Math.cos(a) * d, r * 0.35, Math.sin(a) * d, 1.3, 0.55, 1.0);
      rock.rotation.y = hh(i, 34) * Math.PI;
      bushGroup.add(rock);
    }
    // batu datar besar (x 1,4, z -1,0): silinder granit, atas y 0,35
    const flat = cyl(lam("wbFlatRock", () => ({ map: rockTex(), roughness: 0.95 })),
      0.75, 0.85, 0.3, 1.7, 0.15, -1.4, 24);
    bushGroup.add(flat);
    const flatTop = new THREE.Mesh(new THREE.CircleGeometry(0.72, 24),
      lam("wbFlatTop", () => ({ color: "#9a8d7a", roughness: 0.95 })));
    flatTop.rotation.x = -Math.PI / 2; flatTop.position.set(1.7, 0.302, -1.4);
    flatTop.receiveShadow = true;
    bushGroup.add(flatTop);
  }
  // ---- batang kayu tumbang (x 2,6, z 0,8) ----
  {
    const log = cyl(lam("wbLogBark", () => ({ map: barkTex(), roughness: 0.95 })),
      0.22, 0.24, 2.2, 2.6, 0.23, 0.8, 14);
    log.rotation.z = Math.PI / 2; log.rotation.y = 0.5;
    bushGroup.add(log);
    // ujung berlingkar (cokelat muda + cincin)
    const end = new THREE.Mesh(new THREE.CircleGeometry(0.22, 16),
      lam("wbLogEnd", () => ({ color: "#d8b88a", roughness: 0.9 })));
    end.position.set(2.6 + Math.cos(0.5) * 1.1, 0.23, 0.8 - Math.sin(0.5) * 1.1);
    end.rotation.y = 0.5 + Math.PI / 2;
    bushGroup.add(end);
  }
  // ---- liang wombat (gundukan + lubang + tanah galian + papan) ----
  let burrowSign: THREE.Mesh;
  {
    const mound = sph(lam("wbMound", () => ({ map: rep(dirtTex(), 2, 2) })),
      1.1, -1.8, 0.05, -2.2, 1.4, 0.32, 1.0);
    bushGroup.add(mound);
    // lubang masuk oval gelap (menghadap +z, di sisi gundukan)
    const hole = new THREE.Mesh(new THREE.CircleGeometry(0.32, 24),
      new THREE.MeshBasicMaterial({ color: "#140f0a" }));
    hole.position.set(-1.8, 0.28, -1.35); hole.scale.set(1.25, 0.9, 1);
    bushGroup.add(hole);
    // tanah galian (gumpalan kecil di depan lubang)
    for (let i = 0; i < 8; i++) {
      const clod = sph(lam("wbClod", () => ({ color: "#7a5238", roughness: 0.95 })),
        0.08 + hh(i, 41) * 0.08, -1.8 + (hh(i, 42) - 0.5) * 1.2, 0.05, -1.1 + hh(i, 43) * 0.5,
        1.2, 0.5, 1.0);
      bushGroup.add(clod);
    }
    // papan diegetik "WOMBAT BURROW" (tiang + papan kayu)
    const post = cyl(lam("wbSignPost", () => ({ color: "#6a4a2a", roughness: 0.85 })), 0.03, 0.03, 0.9, -2.9, 0.45, -1.6, 8);
    bushGroup.add(post);
    burrowSign = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.225),
      new THREE.MeshLambertMaterial({ map: signTex("WOMBAT", "BURROW", "#7a5a3a", "#f2ede4") }));
    burrowSign.position.set(-2.9, 0.95, -1.6);
    burrowSign.rotation.y = 0.4;
    bushGroup.add(burrowSign);
  }
  // ---- bukit jauh (3 bola pipih hijau-biru, radius 45-55 m) ----
  for (let i = 0; i < 3; i++) {
    const a = 2.2 + i * 1.1;
    const hill = sph(lam(`wbHill${i}`, () => ({ color: ["#6a8a6a", "#5a7a62", "#7a9a72"][i], roughness: 1 })),
      18, Math.cos(a) * 48, -1, Math.sin(a) * 48, 1.4, 0.22, 1.0);
    hill.castShadow = false;
    bushGroup.add(hill);
  }
  // ---- tumpukan kubus: di atas batu datar + di atas batang kayu + tersebar ----
  const cubePileRock = buildCubePile([4, 3, 1], 0.30, 2.25, -1.15, 101); // tepi batu baru, bebas dari wombat di [1.7,-1.4]
  bushGroup.add(cubePileRock);
  const cubePileLog = buildCubePile([3, 2], 0.45, 2.6, 0.8, 202);
  bushGroup.add(cubePileLog);
  // kubus tersebar di rumput (12 kubus, berpasangan 4-8 per titik — fakta)
  for (let i = 0; i < 12; i++) {
    const a = hh(i, 51) * Math.PI * 2;
    const d = 2.5 + hh(i, 52) * 4;
    const c = buildCube(0.02);
    c.position.set(Math.cos(a) * d, 0.011, Math.sin(a) * d);
    c.rotation.y = hh(i, 53) * Math.PI;
    bushGroup.add(c);
  }
  // ---- kubus jatuh S7 (grup, diposisikan per frame di world.ts) ----
  const cubeDropGroup = new THREE.Group();
  cubeDropGroup.add(buildCube(0.024));
  cubeDropGroup.visible = false;
  bushGroup.add(cubeDropGroup);
  // ---- kubus di tangan Raka (grup, diposisikan per frame di world.ts) ----
  const cubeInHandGroup = new THREE.Group();
  cubeInHandGroup.add(buildCube(0.085)); // diperbesar 4,25x supaya terbaca di frame (kubus asli 2 cm)
  cubeInHandGroup.visible = false;
  bushGroup.add(cubeInHandGroup);

  // ---- stasiun lapangan (pusat -8,0,0): meja + model usus + buku + papan ----
  let fieldSign: THREE.Mesh;
  {
    const g = fieldGroup;
    const wood = lam("wbTableWood", () => ({ color: "#6a4a2a", roughness: 0.75 }));
    g.add(box(wood, 1.2, 0.05, 0.75, -8, 0.78, 0.3));
    for (const [lx, lz] of [[-0.55, -0.32], [0.55, -0.32], [-0.55, 0.32], [0.55, 0.32]] as [number, number][]) {
      g.add(box(wood, 0.06, 0.76, 0.06, -8 + lx, 0.38, 0.3 + lz));
    }
    // papan "FIELD STATION — TASMANIA 2018" di belakang meja
    const post = cyl(lam("wbFieldPost", () => ({ color: "#6a4a2a", roughness: 0.85 })), 0.03, 0.03, 1.4, -9.2, 0.7, -1.2, 8);
    g.add(post);
    fieldSign = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.325),
      new THREE.MeshLambertMaterial({ map: signTex("FIELD STATION", "TASMANIA 2018", "#5a6a4a", "#f2ede4") }));
    fieldSign.position.set(-9.2, 1.5, -1.2);
    fieldSign.rotation.y = 0.3;
    g.add(fieldSign);
    // kotak peralatan di samping meja
    g.add(box(lam("wbKitBox", () => ({ color: "#8a6a42", roughness: 0.85 })), 0.45, 0.3, 0.35, -7.0, 0.15, 1.1));
    // teropong / tabung contoh di atas meja (silinder kecil)
    g.add(cyl(lam("wbSampleTube", () => ({ color: "#c8ccd2", roughness: 0.3, metalness: 0.7 })), 0.04, 0.04, 0.22, -7.5, 0.92, 0.1, 10));
  }
  // ---- model usus (grup, di atas meja; visible per frame di world.ts) ----
  const gut = buildGutModel();
  gut.group.position.set(-8, 0.82, 0.3);
  gut.group.rotation.y = -0.4;
  fieldGroup.add(gut.group);
  // ---- cincin bundar S6 (di tangan Raka — diposisikan world.ts) ----
  const ringGroup = new THREE.Group();
  {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.022, 10, 28),
      lam("wbRing", () => ({ color: "#a8724a", roughness: 0.7 })));
    ring.castShadow = true;
    ringGroup.add(ring);
    // kubus kecil di tengah cincin (square peg through round hole)
    const peg = buildCube(0.07);
    peg.position.set(0, 0, 0);
    ringGroup.add(peg);
  }
  ringGroup.visible = false;
  bushGroup.add(ringGroup);
  // ---- buku catatan lapangan (di tangan Raka S4/S5 — diposisikan world.ts) ----
  const notebookGroup = new THREE.Group();
  {
    notebookGroup.add(box(lam("wbNotebook", () => ({ color: "#f2ede4", roughness: 0.9 })), 0.16, 0.012, 0.22, 0, 0, 0));
    notebookGroup.add(box(lam("wbNotebookCover", () => ({ color: "#5a6a4a", roughness: 0.85 })), 0.165, 0.006, 0.225, 0, -0.008, 0));
  }
  notebookGroup.visible = false;
  bushGroup.add(notebookGroup);
  // ---- wombat 3D (grup, diposisikan per frame di world.ts) ----
  const wom = buildWombat();
  bushGroup.add(wom.group);

  return {
    bushGroup, fieldGroup,
    wombatGroup: wom.group, wombatHead: wom.head, wombatLegs: wom.legs,
    cubeInHandGroup, gutModelGroup: gut.group, gutCube: gut.cube,
    gutCrossSection: gut.cross, ringGroup, notebookGroup,
    cubeDropGroup, cubePileRock, cubePileLog,
    burrowSign, fieldSign,
  };
};
export const buildPrison = buildBush;
export const buildShip = buildBush;

// ---------------- POOL HALL (Video 124) ----------------
// SATU aula kolam renang indoor London dalam SATU dunia statis (buildPool):
// - KOLAM (pusat 0,0,0): 12x5 m, air y=-0,25, dasar y=-2,0, dinding berubin
//   biru muda, tali lintasan 4x + pelampung, tangga, blok start, tepi putih.
// - DEK: ubin abu-biru di sekeliling kolam (4 bidang mengelilingi lubang).
// - AULA: dinding krem h 7 m + jendela tinggi (emissive) + langit-langit +
//   balok + 8 lampu gantung HDR (bloom) + papan skor 22:00/22:22 di dinding
//   utara + meja juri + kursi + clipboard.
// - STASIUN OKSIGEN (barat, x -8,5): bangku + tabung hijau + katup + selang
//   + masker (grup, diposisikan world.ts di wajah Raka S4) + papan "PURE OXYGEN".
// - MEJA ANATOMI (timur, x 8,5): meja + MODEL JANTUNG (merah, 2 lobus +
//   aorta) + LIMPA (ungu) + PONSEL (hitam, layar biru) + papan "DIVE REFLEX".
// - TANGKI ANJING LAUT (11,5, -3,5): silinder kaca + air + batu + ANJING
//   LAUT 3D abu-abu (kepala mengangguk di world.ts).
// - TANGKI HIU (x -13..-9, z -4,5..-1,5): kotak kaca + air + 3 HIU 3D
//   (badan torpedo + sirip + ekor; berenang elips di world.ts via sharkAt)
//   + papan "KATTEGAT 2010".
// - BACKDROP LAUT La Paz (dinding timur x 13,9): gradasi langit-laut +
//   papan "LA PAZ 2020 — 202 M".
// - DEK: kursi santai 2x + handuk 3x + papan kickboard + ban pelampung di
//   dinding utara + jam kolam 22:00 di dinding barat kolam.
// Bentuk/warna/proporsi = ref-photos/01-12 (REFERENCES.md).
// Anti-flicker: bidang berjarak 0,05-0,1 m, tidak koplanar.
// BLOOM: lampu gantung + jendela HARUS HDR (warna > 1,0).
export type PoolSet = {
  poolGroup: THREE.Group; hallGroup: THREE.Group;
  sharkGroup: THREE.Group; sharks: THREE.Group[];
  sealGroup: THREE.Group; sealHead: THREE.Group;
  heartGroup: THREE.Group; spleenGroup: THREE.Group; phoneGroup: THREE.Group;
  stopwatchGroup: THREE.Group; maskGroup: THREE.Group; monofinGroup: THREE.Group;
  boardA: THREE.Mesh; boardB: THREE.Mesh;
  bubbleGroup: THREE.Group; bubbles: THREE.Mesh[]; raysGroup: THREE.Group;
  waterSurface: THREE.Mesh; tankWater: THREE.Mesh;
};

/** Ubin dek: abu-biru #b8c8d8 + grid + bintik. */
const tileTex = () => ctex("hbTile", 256, 256, (g, r) => {
  g.fillStyle = "#b8c8d8"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 600; i++) {
    g.fillStyle = r() > 0.5 ? "rgba(140,160,180,0.15)" : "rgba(220,232,240,0.12)";
    g.fillRect(r() * 256, r() * 256, 2 + r() * 3, 2 + r() * 3);
  }
  g.strokeStyle = "rgba(90,110,130,0.55)"; g.lineWidth = 3;
  for (let k = 0; k <= 4; k++) {
    g.beginPath(); g.moveTo(k * 64, 0); g.lineTo(k * 64, 256); g.stroke();
    g.beginPath(); g.moveTo(0, k * 64); g.lineTo(256, k * 64); g.stroke();
  }
});
/** Ubin dasar kolam: biru muda #7ec8e8 + grid + kilau kaustik. */
const poolTileTex = () => ctex("hbPoolTile", 256, 256, (g, r) => {
  g.fillStyle = "#7ec8e8"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 24; i++) {
    const x = r() * 256, y = r() * 256, rad = 10 + r() * 30;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, "rgba(255,255,255,0.18)"); gr.addColorStop(1, "rgba(126,200,232,0)");
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill();
  }
  g.strokeStyle = "rgba(60,140,180,0.6)"; g.lineWidth = 3;
  for (let k = 0; k <= 4; k++) {
    g.beginPath(); g.moveTo(k * 64, 0); g.lineTo(k * 64, 256); g.stroke();
    g.beginPath(); g.moveTo(0, k * 64); g.lineTo(256, k * 64); g.stroke();
  }
});
/** Permukaan air: biru #2a8ab0 + kaustik terang. */
const waterTex = () => ctex("hbWater", 256, 256, (g, r) => {
  g.fillStyle = "#2a8ab0"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 40; i++) {
    const x = r() * 256, y = r() * 256, rad = 8 + r() * 26;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, "rgba(180,230,255,0.28)"); gr.addColorStop(1, "rgba(42,138,176,0)");
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill();
  }
});
/** Papan skor / jam digital: latar gelap + angka kuning besar + baris kecil putih. */
const scoreTex = (line1: string, line2: string) => ctex(`hbScore_${line1}_${line2}`, 1024, 512, (g) => {
  g.fillStyle = "#14181f"; g.fillRect(0, 0, 1024, 512);
  g.strokeStyle = "#3a4250"; g.lineWidth = 12; g.strokeRect(10, 10, 1004, 492);
  g.fillStyle = "#ffe14d"; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = "900 260px Arial, sans-serif";
  g.fillText(line1, 512, line2 ? 210 : 256);
  if (line2) {
    g.fillStyle = "#f2f2f2"; g.font = "900 72px Arial, sans-serif";
    g.fillText(line2, 512, 400);
  }
});
/** Backdrop laut La Paz: langit terang -> horizon -> laut biru + garis ombak putih. */
const seaTex = () => ctex("hbSea", 512, 256, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, "#b8d8f0"); gr.addColorStop(0.38, "#e8f0f8");
  gr.addColorStop(0.42, "#2a7ab0"); gr.addColorStop(1, "#124a78");
  g.fillStyle = gr; g.fillRect(0, 0, 512, 256);
  g.strokeStyle = "rgba(255,255,255,0.7)"; g.lineWidth = 3;
  for (let i = 0; i < 9; i++) {
    const y = 120 + i * 14 + r() * 6;
    g.beginPath();
    for (let x = 0; x <= 512; x += 32) g.lineTo(x, y + Math.sin(x * 0.03 + i) * 4);
    g.stroke();
  }
  // matahari kecil di horizon
  const sg = g.createRadialGradient(400, 100, 2, 400, 100, 26);
  sg.addColorStop(0, "rgba(255,240,200,1)"); sg.addColorStop(1, "rgba(255,240,200,0)");
  g.fillStyle = sg; g.beginPath(); g.arc(400, 100, 26, 0, Math.PI * 2); g.fill();
});

/** HIU karang sirip-hitam 3D (ref 09): badan torpedo abu-biru, perut muda,
 *  sirip punggung + sirip dada + ekor tegak, kepala di +z lokal. */
const buildShark = (): THREE.Group => {
  const g = new THREE.Group();
  // STILL GATE v2-f1400: hiu biru = mainan, bukan blacktip reef shark (ref #09:
  // abu-abu cokelat di atas, putih di bawah). Sekarang abu-abu hangat.
  const top = lam("hbSharkTop", () => ({ color: "#6e6a63", roughness: 0.55 }));
  const belly = lam("hbSharkBelly", () => ({ color: "#d8d2c4", roughness: 0.6 }));
  const fin = lam("hbSharkFin", () => ({ color: "#5a564e", roughness: 0.55 }));
  const eyeMat = lam("hbSharkEye", () => ({ color: "#14100c", roughness: 0.3 }));
  const body = sph(top, 0.45, 0, 0, 0, 0.55, 0.55, 1.6);
  g.add(body);
  const bel = sph(belly, 0.42, 0, -0.1, 0.05, 0.5, 0.4, 1.45);
  g.add(bel);
  // moncong runcing (+z)
  const snout = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.5, 12), top);
  snout.rotation.x = Math.PI / 2; snout.position.set(0, -0.02, 0.85); snout.castShadow = true;
  g.add(snout);
  // sirip punggung (segitiga pipih)
  const dorsal = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.42, 4), fin);
  dorsal.position.set(0, 0.32, -0.05); dorsal.scale.set(1, 1, 0.35); dorsal.rotation.y = Math.PI / 4; dorsal.castShadow = true;
  g.add(dorsal);
  // sirip dada (2x, ke samping-bawah)
  for (const sgn of [-1, 1]) {
    const pec = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.4, 4), fin);
    pec.position.set(sgn * 0.28, -0.18, 0.25); pec.rotation.z = sgn * 1.1; pec.scale.set(1, 1, 0.4); pec.castShadow = true;
    g.add(pec);
  }
  // ekor tegak (2 lobus)
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.55, 4), fin);
  tail.position.set(0, 0.18, -0.85); tail.rotation.x = -0.5; tail.scale.set(0.4, 1, 1); tail.castShadow = true;
  g.add(tail);
  const tail2 = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.35, 4), fin);
  tail2.position.set(0, -0.12, -0.82); tail2.rotation.x = 0.7; tail2.scale.set(0.4, 1, 1); tail2.castShadow = true;
  g.add(tail2);
  // mata kecil
  g.add(sph(eyeMat, 0.025, -0.14, 0.06, 0.62, 1, 1, 1));
  g.add(sph(eyeMat, 0.025, 0.14, 0.06, 0.62, 1, 1, 1));
  return g;
};

/** ANJING LAUT abu-abu 3D (ref 08): badan lonjong + kepala + sirip depan +
 *  ekor pipih. Kepala di -x lokal (menghadap kamera S5 dari barat). */
const buildSeal = (): { group: THREE.Group; head: THREE.Group } => {
  const g = new THREE.Group();
  const fur = lam("hbSealFur", () => ({ color: "#8a9aa0", roughness: 0.8 }));
  const dark = lam("hbSealDark", () => ({ color: "#5a6a72", roughness: 0.8 }));
  const eyeMat = lam("hbSealEye", () => ({ color: "#14100c", roughness: 0.3 }));
  const body = sph(fur, 0.55, 0, 0.18, 0, 1.0, 0.32, 0.4);
  g.add(body);
  const head = new THREE.Group();
  head.position.set(-0.55, 0.3, 0);
  head.add(sph(fur, 0.16, 0, 0, 0, 1.1, 0.95, 0.95));
  head.add(sph(dark, 0.08, -0.13, -0.02, 0, 1.2, 0.8, 0.9)); // moncong
  head.add(sph(eyeMat, 0.02, -0.08, 0.08, 0.1, 1, 1, 1));
  head.add(sph(eyeMat, 0.02, -0.08, 0.08, -0.1, 1, 1, 1));
  g.add(head);
  // sirip depan (2x)
  for (const sgn of [-1, 1]) {
    const fl = box(dark, 0.08, 0.05, 0.3, -0.3, 0.06, sgn * 0.22, 0);
    fl.rotation.x = sgn * 0.5;
    g.add(fl);
  }
  // ekor pipih
  const tail = box(fur, 0.35, 0.06, 0.22, 0.62, 0.12, 0, 0);
  g.add(tail);
  return { group: g, head };
};

/** MODEL JANTUNG 3D: dua lobus merah + aorta + pembuluh kecil. */
const buildHeart = (): THREE.Group => {
  const g = new THREE.Group();
  const red = lam("hbHeartRed", () => ({ color: "#b02020", roughness: 0.45 }));
  const dark = lam("hbHeartDark", () => ({ color: "#7a1414", roughness: 0.5 }));
  const tube = lam("hbHeartTube", () => ({ color: "#d06060", roughness: 0.5 }));
  g.add(sph(red, 0.13, -0.05, 0, 0, 1.0, 1.15, 0.9));
  g.add(sph(red, 0.12, 0.08, 0.02, 0, 0.95, 1.05, 0.9));
  g.add(sph(dark, 0.07, 0, -0.12, 0, 1, 0.8, 1)); // ujung bawah
  const aorta = cyl(tube, 0.035, 0.045, 0.28, 0.02, 0.22, 0, 10);
  aorta.rotation.z = -0.4;
  g.add(aorta);
  const v1 = cyl(dark, 0.02, 0.02, 0.18, -0.08, 0.18, 0.05, 8);
  v1.rotation.z = 0.5;
  g.add(v1);
  return g;
};

/** STOPWATCH analog 3D (ref 07): badan perak + muka putih + tombol + tali. */
const buildStopwatch = (): THREE.Group => {
  const g = new THREE.Group();
  const silver = lam("hbWatchSilver", () => ({ color: "#c8ccd2", roughness: 0.3, metalness: 0.7 }));
  const face = lam("hbWatchFace", () => ({ color: "#f8f8f8", roughness: 0.4 }));
  const dark = lam("hbWatchDark", () => ({ color: "#222222", roughness: 0.4 }));
  const body = cyl(silver, 0.09, 0.09, 0.03, 0, 0, 0, 24);
  body.rotation.x = Math.PI / 2;
  g.add(body);
  const faceM = new THREE.Mesh(new THREE.CircleGeometry(0.075, 24), face);
  faceM.position.set(0, 0, 0.016);
  g.add(faceM);
  // jarum (2 garis tipis)
  const needle = box(dark, 0.006, 0.06, 0.002, 0, 0.02, 0.017, 0);
  needle.rotation.z = 0.7;
  g.add(needle);
  const btn = cyl(dark, 0.012, 0.012, 0.03, 0, 0.1, 0, 8);
  g.add(btn);
  const strap = box(dark, 0.03, 0.12, 0.01, 0, -0.14, 0, 0);
  g.add(strap);
  return g;
};

/** MASKER OKSIGEN 3D (ref 06): corong bening + katup + tali. */
const buildMask = (): THREE.Group => {
  const g = new THREE.Group();
  const clear = new THREE.MeshLambertMaterial({ color: "#cfe8f0", transparent: true, opacity: 0.55 });
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.14, 16, 1, true), clear);
  cone.rotation.x = Math.PI / 2;
  g.add(cone);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.015, 8, 20),
    lam("hbMaskRim", () => ({ color: "#4a6a7a", roughness: 0.6 })));
  g.add(rim);
  const valve = cyl(lam("hbMaskValve", () => ({ color: "#8a929a", roughness: 0.4, metalness: 0.6 })), 0.025, 0.03, 0.06, 0, 0, 0.09, 10);
  valve.rotation.x = Math.PI / 2;
  g.add(valve);
  return g;
};

/** MONOFIN 3D (ref 12): sirip lebar teal + 2 kantong kaki. */
const buildMonofin = (): THREE.Group => {
  const g = new THREE.Group();
  const fin = lam("hbFinTeal", () => ({ color: "#0a7a8a", roughness: 0.5 }));
  const dark = lam("hbFinDark", () => ({ color: "#12303a", roughness: 0.6 }));
  const blade = box(fin, 0.5, 0.03, 0.7, 0, 0, 0.1, 0);
  g.add(blade);
  g.add(box(dark, 0.14, 0.06, 0.2, -0.09, 0.03, -0.18, 0));
  g.add(box(dark, 0.14, 0.06, 0.2, 0.09, 0.03, -0.18, 0));
  return g;
};

export const buildPool = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []): PoolSet => {
  void kit; void rays;
  const poolGroup = new THREE.Group();
  const hallGroup = new THREE.Group();
  root.add(poolGroup, hallGroup);

  const wood = lam("hbWood", () => ({ color: "#6a4a2a", roughness: 0.75 }));
  const white = lam("hbWhite", () => ({ color: "#f2f2f2", roughness: 0.7 }));
  const wallMat = lam("hbWall", () => ({ color: "#e8e4da", roughness: 0.9 }));
  const ceilMat = lam("hbCeil", () => ({ color: "#d8d4cc", roughness: 0.95 }));
  const deckMat = lam("hbDeck", () => ({ map: rep(tileTex(), 14, 10), roughness: 0.85 }));
  const basinMat = lam("hbBasin", () => ({ map: rep(poolTileTex(), 6, 3), roughness: 0.7 }));
  const basinFloorMat = lam("hbBasinFloor", () => ({ map: rep(poolTileTex(), 6, 3), roughness: 0.7 }));

  // ---- dek (4 bidang mengelilingi lubang kolam) ----
  const deckPlane = (w: number, d: number, x: number, z: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), deckMat);
    m.rotation.x = -Math.PI / 2; m.position.set(x, 0, z); m.receiveShadow = true;
    hallGroup.add(m);
  };
  deckPlane(28, 7.5, 0, -6.25); deckPlane(28, 7.5, 0, 6.25);
  deckPlane(8, 5, -10, 0); deckPlane(8, 5, 10, 0);
  // tepi kolam putih (4 bilah)
  hallGroup.add(box(white, 12.6, 0.04, 0.3, 0, 0.02, -2.65, 0));
  hallGroup.add(box(white, 12.6, 0.04, 0.3, 0, 0.02, 2.65, 0));
  hallGroup.add(box(white, 0.3, 0.04, 5.6, -6.15, 0.02, 0, 0));
  hallGroup.add(box(white, 0.3, 0.04, 5.6, 6.15, 0.02, 0, 0));
  // ---- bak kolam: dasar + 4 dinding berubin ----
  {
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(12, 5), basinFloorMat);
    floor.rotation.x = -Math.PI / 2; floor.position.set(0, -2.0, 0); floor.receiveShadow = true;
    poolGroup.add(floor);
    poolGroup.add(box(basinMat, 12, 2, 0.15, 0, -1.0, -2.5, 0));
    poolGroup.add(box(basinMat, 12, 2, 0.15, 0, -1.0, 2.5, 0));
    poolGroup.add(box(basinMat, 0.15, 2, 5, -6, -1.0, 0, 0));
    poolGroup.add(box(basinMat, 0.15, 2, 5, 6, -1.0, 0, 0));
  }
  // ---- permukaan air + volume air (tint biru untuk kamera bawah air) ----
  const waterSurface = new THREE.Mesh(new THREE.PlaneGeometry(12, 5),
    new THREE.MeshLambertMaterial({ map: rep(waterTex(), 3, 2), color: "#9fd4e8", transparent: true, opacity: 0.6, side: THREE.DoubleSide }));
  waterSurface.rotation.x = -Math.PI / 2; waterSurface.position.set(0, -0.25, 0); waterSurface.receiveShadow = true;
  poolGroup.add(waterSurface);
  {
    const vol = new THREE.Mesh(new THREE.BoxGeometry(12, 1.75, 5),
      new THREE.MeshBasicMaterial({ color: "#1a6a8a", transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false }));
    vol.position.set(0, -1.125, 0);
    poolGroup.add(vol);
  }
  // ---- sinar cahaya dari permukaan (S1 saja) ----
  const raysGroup = new THREE.Group();
  for (const [rx, rz] of [[-1, 0.5], [0.5, -0.5], [2, 0.8]] as [number, number][]) {
    const ray = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 1.8),
      new THREE.MeshBasicMaterial({ color: "#bfe8ff", transparent: true, opacity: 0.08, side: THREE.DoubleSide, depthWrite: false }));
    ray.position.set(rx, -1.1, rz); ray.rotation.y = 0.4;
    raysGroup.add(ray);
  }
  raysGroup.visible = false;
  poolGroup.add(raysGroup);
  // ---- gelembung S1 (14 bola kecil di sekitar kepala Raka) ----
  const bubbleGroup = new THREE.Group();
  const bubbles: THREE.Mesh[] = [];
  const bubMat = new THREE.MeshBasicMaterial({ color: "#dff4ff", transparent: true, opacity: 0.7 });
  for (let i = 0; i < 14; i++) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.02 + hh(i, 61) * 0.03, 8, 6), bubMat);
    b.position.set(0.1 + (hh(i, 63) - 0.5) * 1.2, -1.0, 1.2 + (hh(i, 65) - 0.5) * 1.0);
    bubbleGroup.add(b); bubbles.push(b);
  }
  bubbleGroup.visible = false;
  poolGroup.add(bubbleGroup);
  // ---- tali lintasan 4x + pelampung (InstancedMesh 48) ----
  {
    const ropeMat = lam("hbRope", () => ({ color: "#e8e8e8", roughness: 0.6 }));
    for (const rz of [-1.5, -0.5, 0.5, 1.5]) {
      const rope = cyl(ropeMat, 0.02, 0.02, 11.6, 0, -0.22, rz, 8);
      rope.rotation.z = Math.PI / 2;
      poolGroup.add(rope);
    }
    const buoyGeo = new THREE.SphereGeometry(0.05, 8, 6);
    const buoyMat = new THREE.MeshLambertMaterial({ color: "#ffffff" });
    const inst = new THREE.InstancedMesh(buoyGeo, buoyMat, 48);
    const m4 = new THREE.Matrix4(), col = new THREE.Color();
    let bi = 0;
    for (const rz of [-1.5, -0.5, 0.5, 1.5]) {
      for (let k = 0; k < 12; k++) {
        m4.makeTranslation(-5.5 + k, -0.22, rz);
        inst.setMatrixAt(bi, m4);
        col.set(k % 2 === 0 ? "#ffffff" : "#2a7ab0");
        inst.setColorAt(bi, col);
        bi++;
      }
    }
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    poolGroup.add(inst);
  }
  // ---- blok start (2x) + tangga (2x) ----
  for (const bz of [-1.2, 1.2]) {
    hallGroup.add(box(white, 0.6, 0.5, 0.6, 5.5, 0.25, bz, 0));
    hallGroup.add(box(lam("hbBlockTop", () => ({ color: "#2a7ab0", roughness: 0.6 })), 0.62, 0.04, 0.62, 5.5, 0.52, bz, 0));
  }
  {
    const metal = lam("hbMetal", () => ({ color: "#c8ccd2", roughness: 0.3, metalness: 0.7 }));
    for (const lz of [-2.5, 2.5]) {
      for (const lx of [-5.8, -5.4]) {
        hallGroup.add(cyl(metal, 0.03, 0.03, 1.2, lx, 0.6, lz, 8));
      }
      for (let r = 0; r < 3; r++) {
        const rung = cyl(metal, 0.02, 0.02, 0.4, -5.6, 0.3 + r * 0.35, lz, 8);
        rung.rotation.x = Math.PI / 2;
        hallGroup.add(rung);
      }
    }
  }
  // ---- dinding aula + jendela tinggi + langit-langit + balok + lampu ----
  {
    const wallN = box(wallMat, 28, 7, 0.2, 0, 3.5, -10, 0); wallN.castShadow = false; hallGroup.add(wallN);
    const wallS = box(wallMat, 28, 7, 0.2, 0, 3.5, 10, 0); wallS.castShadow = false; hallGroup.add(wallS);
    const wallW = box(wallMat, 0.2, 7, 20, -14, 3.5, 0, 0); wallW.castShadow = false; hallGroup.add(wallW);
    const wallE = box(wallMat, 0.2, 7, 20, 14, 3.5, 0, 0); wallE.castShadow = false; hallGroup.add(wallE);
    const ceil = new THREE.Mesh(new THREE.PlaneGeometry(28, 20), ceilMat);
    ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 7, 0); ceil.castShadow = false; ceil.receiveShadow = true;
    hallGroup.add(ceil);
    const beamMat = lam("hbBeam", () => ({ color: "#b8b0a0", roughness: 0.9 }));
    for (const bx of [-10, -6, -2, 2, 6, 10]) {
      const beam = box(beamMat, 0.3, 0.4, 20, bx, 6.8, 0, 0);
      beam.castShadow = false;
      hallGroup.add(beam);
    }
    // jendela tinggi (emissive HDR — bloom): 6x di utara + 6x di selatan
    const winMat = new THREE.MeshBasicMaterial({ fog: false });
    winMat.color.setRGB(1.5, 1.85, 2.3);
    for (const wx of [-10, -6, -2, 2, 6, 10]) {
      const wn = new THREE.Mesh(new THREE.PlaneGeometry(2, 1.5), winMat);
      wn.position.set(wx, 5.2, -9.88); hallGroup.add(wn);
      const ws = new THREE.Mesh(new THREE.PlaneGeometry(2, 1.5), winMat);
      ws.position.set(wx, 5.2, 9.88); ws.rotation.y = Math.PI; hallGroup.add(ws);
    }
    // lampu gantung HDR (bloom): panel + kabel
    const lampMat = new THREE.MeshBasicMaterial({ fog: false });
    lampMat.color.setRGB(2.2, 2.0, 1.6);
    const cordMat = lam("hbCord", () => ({ color: "#3a3a3a", roughness: 0.8 }));
    for (const lx of [-9, -3, 3, 9]) {
      for (const lz of [-4, 4]) {
        hallGroup.add(cyl(cordMat, 0.015, 0.015, 1.5, lx, 6.25, lz, 6));
        const panel = box(lampMat, 1.2, 0.08, 0.6, lx, 5.5, lz, 0);
        panel.castShadow = false;
        hallGroup.add(panel);
      }
    }
  }
  // ---- papan skor 22:00 (A) / 22:22 (B) + GUINNESS + ban pelampung ----
  let boardA: THREE.Mesh, boardB: THREE.Mesh;
  {
    const frame = box(lam("hbBoardFrame", () => ({ color: "#14181f", roughness: 0.5 })), 4.2, 2.2, 0.15, 0, 4.0, -9.85, 0);
    frame.castShadow = false;
    hallGroup.add(frame);
    boardA = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 2.0),
      new THREE.MeshLambertMaterial({ map: scoreTex("22:00", "LONDON 2012") }));
    boardA.position.set(0, 4.0, -9.76);
    hallGroup.add(boardA);
    boardB = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 2.0),
      new THREE.MeshLambertMaterial({ map: scoreTex("22:22", "LONDON 2012") }));
    boardB.position.set(0, 4.0, -9.76);
    boardB.visible = false;
    hallGroup.add(boardB);
    const gsign = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.6),
      new THREE.MeshLambertMaterial({ map: signTex("GUINNESS", "WORLD RECORD", "#14181f", "#ffe14d") }));
    gsign.position.set(0, 2.6, -9.87);
    hallGroup.add(gsign);
    // STILL GATE f1050: dinding atas di belakang meja kosong (beige polos).
    // Spanduk biru di dinding utara, tepat di belakang meja anatomi (S5).
    const hbanner = new THREE.Mesh(new THREE.PlaneGeometry(5.0, 1.2),
      new THREE.MeshLambertMaterial({ map: signTex("HEART SLOWS TO", "20 BEATS A MINUTE", "#1a5a8a", "#f2f2f2") }));
    hbanner.position.set(8.5, 3.4, -9.87);
    hallGroup.add(hbanner);
    // ban pelampung di dinding utara
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.08, 10, 24),
      lam("hbLifeRing", () => ({ color: "#f2f2f2", roughness: 0.6 })));
    ring.position.set(-5, 2.5, -9.85);
    hallGroup.add(ring);
    const ringRed = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.03, 8, 24),
      lam("hbLifeRingRed", () => ({ color: "#c02020", roughness: 0.6 })));
    ringRed.position.set(-5, 2.5, -9.83);
    hallGroup.add(ringRed);
  }
  // ---- jam kolam 22:00 di dinding barat bak (terlihat dari timur) ----
  {
    const clock = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.55),
      new THREE.MeshLambertMaterial({ map: scoreTex("22:00", "") }));
    clock.position.set(-5.9, -1.0, 0); clock.rotation.y = Math.PI / 2;
    poolGroup.add(clock);
  }
  // ---- meja juri + clipboard + kursi ----
  {
    hallGroup.add(box(wood, 2.4, 0.06, 0.8, 0, 0.75, -3.6, 0));
    for (const [lx, lz] of [[-1.1, -0.35], [1.1, -0.35], [-1.1, 0.35], [1.1, 0.35]] as [number, number][]) {
      hallGroup.add(box(wood, 0.06, 0.72, 0.06, lx, 0.36, -3.6 + lz, 0));
    }
    hallGroup.add(box(white, 0.3, 0.02, 0.4, -0.6, 0.79, -3.6, 0));
    for (const cx of [-1.2, 1.2]) {
      hallGroup.add(box(wood, 0.45, 0.06, 0.45, cx, 0.45, -4.3, 0));
      hallGroup.add(box(wood, 0.45, 0.5, 0.06, cx, 0.72, -4.5, 0));
      for (const [lx, lz] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]] as [number, number][]) {
        hallGroup.add(box(wood, 0.05, 0.42, 0.05, cx + lx, 0.21, -4.3 + lz, 0));
      }
    }
  }
  // ---- stasiun oksigen: bangku + tabung + katup + selang + papan ----
  {
    hallGroup.add(box(wood, 1.8, 0.08, 0.5, -8.5, 0.45, 2.0, 0));
    hallGroup.add(box(wood, 0.08, 0.41, 0.45, -9.2, 0.2, 2.0, 0));
    hallGroup.add(box(wood, 0.08, 0.41, 0.45, -7.8, 0.2, 2.0, 0));
    const green = lam("hbOxyGreen", () => ({ color: "#2a7a3a", roughness: 0.4, metalness: 0.4 }));
    hallGroup.add(cyl(green, 0.16, 0.16, 1.1, -9.4, 0.55, 1.5, 16));
    hallGroup.add(sph(green, 0.16, -9.4, 1.1, 1.5, 1, 0.6, 1));
    hallGroup.add(cyl(lam("hbOxyValve", () => ({ color: "#c8a020", roughness: 0.35, metalness: 0.7 })), 0.04, 0.04, 0.1, -9.4, 1.22, 1.5, 8));
    hallGroup.add(strut(lam("hbHose", () => ({ color: "#222222", roughness: 0.7 })), [-9.4, 1.2, 1.5], [-8.9, 0.9, 1.9], 0.015));
    const post = cyl(wood, 0.03, 0.03, 1.4, -10.2, 0.7, 3.2, 8);
    hallGroup.add(post);
    const osign = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.275),
      new THREE.MeshLambertMaterial({ map: signTex("PURE", "OXYGEN", "#2a7a3a", "#f2f2f2") }));
    osign.position.set(-10.2, 1.5, 3.2); osign.rotation.y = Math.PI / 2;
    hallGroup.add(osign);
  }
  // ---- meja anatomi: meja + jantung + limpa + ponsel + papan DIVE REFLEX ----
  const heartGroup = new THREE.Group();
  const spleenGroup = new THREE.Group();
  const phoneGroup = new THREE.Group();
  {
    hallGroup.add(box(wood, 1.6, 0.06, 0.9, 8.5, 0.8, 1.0, 0));
    for (const [lx, lz] of [[-0.7, -0.4], [0.7, -0.4], [-0.7, 0.4], [0.7, 0.4]] as [number, number][]) {
      hallGroup.add(box(wood, 0.06, 0.77, 0.06, 8.5 + lx, 0.38, 1.0 + lz, 0));
    }
    const heart = buildHeart();
    heart.position.set(8.2, 0.98, 0.7);
    heartGroup.add(heart);
    hallGroup.add(heartGroup);
    const spleen = sph(lam("hbSpleen", () => ({ color: "#7a3a8a", roughness: 0.5 })), 0.14, 0, 0, 0, 1.6, 0.85, 0.85);
    spleen.position.set(8.9, 0.92, 1.3);
    spleenGroup.add(spleen);
    hallGroup.add(spleenGroup);
    // STILL GATE f1050: ponsel tergeletak datar = tidak terbaca; papan DIVE
    // REFLEX menghadap barat (edge-on dari kamera S5) = tidak terlihat.
    // Sekarang ponsel BERDIRI (layar "20 BPM" menghadap selatan/kamera) dan
    // papan pindah ke tengah belakang meja menghadap selatan.
    phoneGroup.add(box(lam("hbPhone", () => ({ color: "#1a1a1a", roughness: 0.4 })), 0.16, 0.09, 0.02, 0, 0, 0, 0));
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.07),
      new THREE.MeshBasicMaterial({ map: signTex("20", "BPM", "#0a3a5a", "#7ec8e8") }));
    scr.position.set(0, 0, 0.011);
    phoneGroup.add(scr);
    phoneGroup.position.set(8.5, 0.88, 1.45);
    hallGroup.add(phoneGroup);
    const post = cyl(wood, 0.03, 0.03, 1.4, 8.5, 0.7, 0.2, 8);
    hallGroup.add(post);
    const dsign = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.3),
      new THREE.MeshLambertMaterial({ map: signTex("DIVE", "REFLEX", "#1a5a8a", "#f2f2f2") }));
    dsign.position.set(8.5, 1.5, 0.2); dsign.rotation.y = 0;
    hallGroup.add(dsign);
  }
  // ---- tangki anjing laut: kaca + air + batu + anjing laut 3D ----
  let sealHead: THREE.Group;
  const sealGroup = new THREE.Group();
  {
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 0.9, 24, 1, true),
      new THREE.MeshLambertMaterial({ color: "#bfe8ff", transparent: true, opacity: 0.15, side: THREE.DoubleSide, depthWrite: false }));
    glass.position.set(11.5, 0.45, -3.5);
    hallGroup.add(glass);
    const wdisc = new THREE.Mesh(new THREE.CircleGeometry(1.5, 24),
      new THREE.MeshLambertMaterial({ color: "#2a8ab0", transparent: true, opacity: 0.7 }));
    wdisc.rotation.x = -Math.PI / 2; wdisc.position.set(11.5, 0.7, -3.5);
    hallGroup.add(wdisc);
    const rock = sph(lam("hbSealRock", () => ({ color: "#8a8a86", roughness: 0.95 })), 0.9, 11.5, 0.72, -3.5, 1.2, 0.3, 1.0);
    hallGroup.add(rock);
    const seal = buildSeal();
    seal.group.position.set(11.5, 0.95, -3.5);
    seal.group.rotation.y = Math.PI / 2; // kepala ke barat (kamera S5)
    sealHead = seal.head;
    sealGroup.add(seal.group);
    hallGroup.add(sealGroup);
  }
  // ---- tangki hiu kaca: panel + air + 3 hiu + papan KATTEGAT 2010 ----
  const sharkGroup = new THREE.Group();
  const sharks: THREE.Group[] = [];
  let tankWater: THREE.Mesh;
  {
    const glassMat = new THREE.MeshLambertMaterial({ color: "#bfe8ff", transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false });
    const mkPanel = (w: number, h: number, x: number, y: number, z: number, ry: number) => {
      const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), glassMat);
      p.position.set(x, y, z); p.rotation.y = ry;
      hallGroup.add(p);
    };
    mkPanel(4, 2.4, -11, 0.9, -1.5, 0);
    mkPanel(4, 2.4, -11, 0.9, -4.5, Math.PI);
    mkPanel(3, 2.4, -13, 0.9, -3, Math.PI / 2);
    mkPanel(3, 2.4, -9, 0.9, -3, -Math.PI / 2);
    hallGroup.add(box(lam("hbTankBase", () => ({ color: "#2a3a44", roughness: 0.7 })), 4.2, 0.3, 3.2, -11, -0.15, -3, 0));
    for (const [rx, rz, rw] of [[-11, -1.45, 4.2], [-11, -4.55, 4.2]] as [number, number, number][]) {
      hallGroup.add(box(lam("hbTankRim", () => ({ color: "#c8ccd2", roughness: 0.35, metalness: 0.6 })), rw, 0.08, 0.1, rx, 2.12, rz, 0));
    }
    tankWater = new THREE.Mesh(new THREE.BoxGeometry(3.9, 2.1, 2.9),
      new THREE.MeshLambertMaterial({ color: "#1a6a8a", transparent: true, opacity: 0.3, depthWrite: false }));
    tankWater.position.set(-11, 0.85, -3);
    hallGroup.add(tankWater);
    for (let i = 0; i < 3; i++) {
      const sh = buildShark();
      // STILL GATE v3-f1400: hiu 2,5 m terlalu besar di tangki 4,2 m — skala 0,8
      // (~2,0 m, ukuran blacktip reef shark asli).
      sh.scale.setScalar(0.8);
      sharkGroup.add(sh); sharks.push(sh);
    }
    hallGroup.add(sharkGroup);
    // STILL GATE v2-f1400: papan 1,8 m di y 2,5 terlalu besar + terpotong tepi.
    const ksign = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.35),
      new THREE.MeshLambertMaterial({ map: signTex("KATTEGAT", "2010", "#1a3a44", "#f2f2f2") }));
    // STILL GATE v3-f1400: 'K' terpotong tepi kiri — geser ke timur 0,7 m.
    ksign.position.set(-10.3, 1.9, -1.45);
    hallGroup.add(ksign);
  }
  // ---- backdrop laut La Paz + papan 202 M ----
  {
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(9, 3.5),
      new THREE.MeshLambertMaterial({ map: seaTex() }));
    sea.position.set(13.85, 1.8, 0); sea.rotation.y = -Math.PI / 2;
    hallGroup.add(sea);
    const lpsign = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.65),
      new THREE.MeshLambertMaterial({ map: signTex("LA PAZ 2020", "202 M", "#124a78", "#ffe14d") }));
    lpsign.position.set(13.8, 3.9, 0); lpsign.rotation.y = -Math.PI / 2;
    hallGroup.add(lpsign);
  }
  // ---- dek: kursi santai + handuk + kickboard ----
  {
    const chairMat = lam("hbChair", () => ({ color: "#2a7ab0", roughness: 0.8 }));
    for (const [cx, cz] of [[-3, 7.5], [4, 7.8]] as [number, number][]) {
      const seat = box(chairMat, 0.6, 0.06, 1.4, cx, 0.3, cz, 0);
      seat.rotation.x = -0.15;
      hallGroup.add(seat);
      const back = box(chairMat, 0.6, 0.7, 0.06, cx, 0.55, cz - 0.7, 0);
      back.rotation.x = -0.5;
      hallGroup.add(back);
    }
    const towelCols = ["#0a7a8a", "#e86a1c", "#f2f2f2"];
    for (let i = 0; i < 3; i++) {
      const tw = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 1.2),
        lam(`hbTowel${i}`, () => ({ color: towelCols[i], roughness: 0.9 })));
      tw.rotation.x = -Math.PI / 2; tw.rotation.z = (i - 1) * 0.3;
      tw.position.set(1.5 + i * 1.2, 0.012, 4.4);
      tw.receiveShadow = true;
      hallGroup.add(tw);
    }
    for (let i = 0; i < 3; i++) {
      hallGroup.add(box(lam(`hbKick${i}`, () => ({ color: ["#e86a1c", "#2a7ab0", "#ffe14d"][i], roughness: 0.7 })), 0.35, 0.04, 0.5, 6.5, 0.06 + i * 0.045, 4.0, 0.2 * i));
    }
  }
  // ---- stopwatch / masker / monofin (grup, diposisikan per frame di world.ts) ----
  const stopwatchGroup = new THREE.Group();
  stopwatchGroup.add(buildStopwatch());
  stopwatchGroup.visible = false;
  hallGroup.add(stopwatchGroup);
  const maskGroup = new THREE.Group();
  maskGroup.add(buildMask());
  maskGroup.visible = false;
  hallGroup.add(maskGroup);
  const monofinGroup = new THREE.Group();
  monofinGroup.add(buildMonofin());
  monofinGroup.visible = false;
  hallGroup.add(monofinGroup);

  return {
    poolGroup, hallGroup,
    sharkGroup, sharks,
    sealGroup, sealHead,
    heartGroup, spleenGroup, phoneGroup,
    stopwatchGroup, maskGroup, monofinGroup,
    boardA, boardB,
    bubbleGroup, bubbles, raysGroup,
    waterSurface, tankWater,
  };
};
export const buildPoolHall = buildPool;
