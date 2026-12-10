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
