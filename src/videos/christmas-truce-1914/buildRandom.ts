// Static scenery for Christmas Truce 1914 — "The Christmas the War Stopped".
// SATU garis depan dalam SATU dunia (hard cut antar shot, kamera tidak pernah
// meninggalkan zonanya):
// - TRENCH-BRIT / PARIT INGGRIS (x -20..20, z -8..-3,5): parapet karung
//   pasir + duckboard + dinding kayu (revetment) + firestep.
// - TRENCH-GER / PARIT JERMAN (x -20..20, z 3,5..8): sama, cermin —
//   + 3 POHON NATAL kecil di parapet (x -1/1/3, z 4,2) dengan lilin HDR.
// - NML / TANAH TAK BERTUAN (x -20..20, z -3,5..3,5): lumpur + salju tipis
//   (BUKAN lapangan putih bersih), kawah, kawat berduri, 3 salib kayu,
//   bola kulit, puing.
// - HQ / MARKAS (x -30, z -14, zona terpisah): tenda + meja + peta +
//   lentera HDR + kursi + peti.
// - HORIZON UTARA (z -16): 3 kilatan artileri HDR (S9) + kolom asap.
// Anti-flicker: bidang lantai/dinding berjarak 0,05-0,1 m, tidak pernah
// koplanar. Perangap: pohon + lilin DISEMBUNYIKAN di S9 (Natal 1915 — parit
// sepi perayaan); lilin hanya menyala di shot malam (S2/S3/S8).
// KOREKSI SEJARAH WAJIB: Inggris 1914 = topi peaked khaki, BUKAN helm Brodie
// (jangan ada Brodie di frame mana pun — tidak ada prop helm di sini).
// BLOOM (pelajaran KapalShort 7 Des 2026): sumber cahaya HARUS HDR
// (warna > 1,0) supaya lolos threshold bloom 1,0 — lilin (2.6,0.85,0.03),
// lentera (2.0,1.1,0.35), kilatan (3.2,2.4,1.2).
import * as THREE from "three";
import { Batch, lam, Kit, Ray } from "./build";
import { rng, ctex, planks } from "./paint";

export type ChristmasSet = {
  trenchBritGroup: THREE.Group; trenchGerGroup: THREE.Group;
  nmlGroup: THREE.Group; hqGroup: THREE.Group; groundGroup: THREE.Group;
  treesGroup: THREE.Group; trees: THREE.Group[]; candleFlames: THREE.Mesh[];
  lanternCore: THREE.Mesh; lanternGroup: THREE.Group;
  ball: THREE.Group; crosses: THREE.Group[];
  artyFlashes: THREE.Mesh[]; smokePuffs: THREE.Mesh[]; smokeMat: THREE.MeshBasicMaterial;
  table: THREE.Group; mapMesh: THREE.Mesh;
};
export type RandomSet = ChristmasSet;

const M = (x: number, y: number, z: number, ry = 0) =>
  new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z);

const box = (mat: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number, ry = 0): THREE.Mesh => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = true; m.receiveShadow = true;
  return m;
};
const cyl = (mat: THREE.Material, rt: number, rb: number, h: number, x: number, y: number, z: number, seg = 12): THREE.Mesh => {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
  return m;
};
const sph = (mat: THREE.Material, r: number, x: number, y: number, z: number, sx = 1, sy = 1, sz = 1): THREE.Mesh => {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 24), mat);
  m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = true; m.receiveShadow = true;
  return m;
};
const cone = (mat: THREE.Material, r: number, h: number, x: number, y: number, z: number, seg = 16): THREE.Mesh => {
  const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, seg), mat);
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
  return m;
};

/** Lumpur cokelat + salju tipis bertompok (BUKAN lapangan putih bersih). */
const mudSnowTex = () => ctex("ctMudSnow", 512, 512, (g, r) => {
  g.fillStyle = "#6B4A2F"; g.fillRect(0, 0, 512, 512);
  // bercak lumpur gelap
  for (let i = 0; i < 260; i++) {
    g.fillStyle = ["#5A3D26", "#7A5638", "#4E3421", "#8D6E63"][Math.floor(r() * 4)];
    g.globalAlpha = 0.25 + r() * 0.4;
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 8 + r() * 30, 6 + r() * 20, r() * Math.PI, 0, Math.PI * 2); g.fill();
  }
  // tompok salju tipis di atas lumpur
  g.globalAlpha = 1;
  for (let i = 0; i < 130; i++) {
    g.fillStyle = ["#E8EAF0", "#F5F5F5", "#DDE3EA"][Math.floor(r() * 3)];
    g.globalAlpha = 0.5 + r() * 0.45;
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 10 + r() * 42, 8 + r() * 28, r() * Math.PI, 0, Math.PI * 2); g.fill();
  }
  g.globalAlpha = 1;
});

export const buildChristmas = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []): ChristmasSet => {
  const b = new Batch(), r = rng(7);
  void kit; void rays; void r;
  // ---- materials (keys prefixed "ct" — lam() caches globally) ----
  const mudM = lam("ctMud", () => ({ map: mudSnowTex() }));
  const snowM = lam("ctSnow", () => ({ color: "#E8EAF0" }));
  const sandbagM = lam("ctSandbag", () => ({ color: "#8A7D5C" }));
  const sandbagM2 = lam("ctSandbag2", () => ({ color: "#7A6E4E" }));
  const woodM = lam("ctWood", () => ({ map: planks() }));
  const woodDarkM = lam("ctWoodDark", () => ({ color: "#5D4037" }));
  const treeM = lam("ctTree", () => ({ color: "#1B5E20" }));
  const treeM2 = lam("ctTree2", () => ({ color: "#2E7D32" }));
  const trunkM = lam("ctTrunk", () => ({ color: "#4E342E" }));
  const candleWaxM = lam("ctCandleWax", () => ({ color: "#FFF8E1" }));
  const ballM = lam("ctBall", () => ({ color: "#7B5E3A" }));
  const ballDarkM = lam("ctBallDark", () => ({ color: "#5D4037" }));
  const wireM = lam("ctWire", () => ({ color: "#37474F" }));
  const tentM = lam("ctTent", () => ({ color: "#C9BFA5" }));
  const tentDarkM = lam("ctTentDark", () => ({ color: "#A89B7E" }));
  const tableM = lam("ctTable", () => ({ color: "#6D4C41" }));
  const mapM = lam("ctMap", () => ({ color: "#FFFDE7" }));
  const crateM = lam("ctCrate", () => ({ color: "#8D6E63" }));
  const craterM = lam("ctCrater", () => ({ color: "#3E2723" }));
  const steelM = lam("ctSteel", () => ({ color: "#546E7A" }));
  const brassM = lam("ctBrass", () => ({ color: "#FFC107" }));
  // HDR light sources (bloom threshold 1,0 — warna HARUS > 1,0)
  const flameM = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 0.85, 0.03) });
  const lanternM = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.0, 1.1, 0.35) });
  const flashM = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 2.4, 1.2), transparent: true, opacity: 0.95 });
  const smokeMat = new THREE.MeshBasicMaterial({ color: "#9E9E9E", transparent: true, opacity: 0.45, depthWrite: false });

  const trenchBritGroup = new THREE.Group();
  const trenchGerGroup = new THREE.Group();
  const nmlGroup = new THREE.Group();
  const hqGroup = new THREE.Group();
  const groundGroup = new THREE.Group();
  const treesGroup = new THREE.Group();
  root.add(trenchBritGroup, trenchGerGroup, nmlGroup, hqGroup, groundGroup, treesGroup);

  // ================= GROUND (lumpur + salju, satu bidang besar) =================
  {
    const g = new THREE.Mesh(new THREE.PlaneGeometry(120, 70), mudM);
    g.rotation.x = -Math.PI / 2; g.position.set(-5, 0, 0); g.receiveShadow = true;
    groundGroup.add(g);
  }

  // ================= TRENCH BUILDER (parit Inggris / Jerman) =================
  // Parit = strip di antara parapet (depan, menghadap NML) dan dinding
  // belakang; lantai duckboard; firestep di bawah parapet. Dinding samping
  // (revetment) dari papan kayu vertikal. Karung pasir di-batch (merged).
  const buildTrench = (parent: THREE.Group, zFront: number, zBack: number, flip: number) => {
    const sand = new Batch();
    const zMid = (zFront + zBack) / 2;
    // parapet: 2 lapis karung pasir sepanjang x -20..20 (jitter seeded)
    for (let x = -20; x <= 20; x += 1.0) {
      for (let layer = 0; layer < 2; layer++) {
        const jx = (rng(11 + Math.round(x * 10) + layer * 57)() - 0.5) * 0.24;
        const mat = layer === 0 ? sandbagM : sandbagM2;
        sand.add(new THREE.BoxGeometry(0.95, 0.34, 0.5), mat,
          M(x + jx + (layer % 2 ? 0.45 : 0), 0.17 + layer * 0.33, zFront + (layer % 2 ? 0.06 : 0), (rng(23 + Math.round(x))() - 0.5) * 0.12));
      }
    }
    // dinding belakang: 1 lapis karung pasir
    for (let x = -20; x <= 20; x += 1.0) {
      sand.add(new THREE.BoxGeometry(0.95, 0.34, 0.5), sandbagM2,
        M(x + (rng(31 + Math.round(x))() - 0.5) * 0.2, 0.17, zBack, 0));
    }
    // ujung parit (x ±20): dinding karung melintang
    for (let z = zBack; z <= zFront; z += 1.0) {
      sand.add(new THREE.BoxGeometry(0.5, 0.34, 0.95), sandbagM,
        M(-20, 0.17, z, 0));
      sand.add(new THREE.BoxGeometry(0.5, 0.34, 0.95), sandbagM2,
        M(20, 0.17, z, 0));
    }
    sand.build(parent, true);
    // duckboard: lantai papan sepanjang parit
    const duck = new Batch();
    for (let x = -20; x <= 20; x += 1.1) {
      duck.add(new THREE.BoxGeometry(1.0, 0.06, 1.6), woodM, M(x, 0.06, zMid, (rng(41 + Math.round(x))() - 0.5) * 0.05));
    }
    duck.build(parent, true);
    // firestep: pijakan di bawah parapet (tentara berdiri untuk mengintip)
    parent.add(box(woodDarkM, 40, 0.35, 0.8, 0, 0.2, zFront - flip * 0.7));
    // revetment: papan kayu vertikal di dinding parit (depan + belakang)
    const rev = new Batch();
    for (let x = -20; x <= 20; x += 0.55) {
      rev.add(new THREE.BoxGeometry(0.5, 1.1, 0.06), woodDarkM, M(x, 0.55, zFront - flip * 0.28, 0));
      rev.add(new THREE.BoxGeometry(0.5, 1.1, 0.06), woodDarkM, M(x + 0.27, 0.55, zBack + flip * 0.28, 0));
    }
    rev.build(parent, false);
    // tiang penyangga kayu tiap 4 m
    for (let x = -20; x <= 20; x += 4) {
      parent.add(box(woodDarkM, 0.18, 1.3, 0.18, x, 0.65, zFront - flip * 0.3));
      parent.add(box(woodDarkM, 0.18, 1.3, 0.18, x, 0.65, zBack + flip * 0.3));
    }
  };
  // Inggris: parapet z -3,5 (depan, menghadap NML), belakang z -8
  buildTrench(trenchBritGroup, -3.5, -8, 1);
  // Jerman: parapet z 3,5, belakang z 8
  buildTrench(trenchGerGroup, 3.5, 8, -1);

  // ================= CHRISTMAS TREES (3 pohon di parapet Jerman) =================
  const trees: THREE.Group[] = [];
  const candleFlames: THREE.Mesh[] = [];
  const TREES_X = [-1, 1, 3], TREE_Z = 5.5; // FIX gate3: z 4,2 menutupi penyanyi S3 — pohon mundur 1,3 m ke belakang penyanyi (z 4,5)
  for (let ti = 0; ti < 3; ti++) {
    const tx = TREES_X[ti];
    const tree = new THREE.Group();
    tree.position.set(tx, 0, TREE_Z);
    // batang + 3 lapis kerucut cemara (bulat, berlapis — standar es puter)
    tree.add(cyl(trunkM, 0.09, 0.12, 0.5, 0, 0.85, 0));
    tree.add(cone(treeM, 0.85, 1.1, 0, 1.15, 0));
    tree.add(cone(treeM2, 0.68, 1.0, 0, 1.75, 0));
    tree.add(cone(treeM, 0.48, 0.9, 0, 2.3, 0));
    // bintang kuningan di puncak
    const star = sph(brassM, 0.09, 0, 2.85, 0);
    tree.add(star);
    // lilin: 5 batang lilin putih + api HDR di tiap pohon
    const candlePos: [number, number, number][] = [
      [-0.55, 1.15, 0.25], [0.5, 1.25, -0.2], [-0.35, 1.75, 0.3], [0.3, 1.85, -0.25], [0, 2.3, 0.3],
    ];
    for (const [cx, cy, cz] of candlePos) {
      tree.add(cyl(candleWaxM, 0.035, 0.035, 0.22, cx, cy, cz, 8));
      const flame = cone(flameM, 0.07, 0.2, cx, cy + 0.2, cz, 8); // v2: api 1,5x lebih besar (r 0,045->0,07, h 0,13->0,20) — di jarak 12 m harus terbaca menyala + bloom, bukan titik oranye
      flame.castShadow = false;
      tree.add(flame);
      candleFlames.push(flame);
    }
    // salju tipis di dahan (bola putih kecil)
    for (let s = 0; s < 6; s++) {
      const a = rng(50 + ti * 10 + s)() * Math.PI * 2;
      const rr = 0.3 + rng(60 + ti * 10 + s)() * 0.45;
      tree.add(sph(snowM, 0.09, Math.cos(a) * rr, 1.1 + rng(70 + ti * 10 + s)() * 1.2, Math.sin(a) * rr));
    }
    treesGroup.add(tree);
    trees.push(tree);
  }

  // ================= NO-MAN'S LAND =================
  // kawah ledakan (cekung gelap + gundukan)
  const craterPos: [number, number, number][] = [
    [-12, 1.8, -1.5], [-6, 2.4, 2.0], [6, 2.0, -2.0], [12, 2.6, 1.0], [-2, 1.6, -2.5], [9, 1.5, 2.4],
  ];
  for (const [cx, cr, cz] of craterPos) {
    const c = cyl(craterM, cr, cr * 0.7, 0.12, cx, 0.02, cz, 20);
    c.scale.y = 0.5;
    nmlGroup.add(c);
    // gundukan tanah di tepi kawah
    nmlGroup.add(sph(mudM, cr * 0.45, cx + cr * 0.7, 0.05, cz + cr * 0.3, 1, 0.25, 1));
  }
  // kawat berduri: 3 gulungan (tiang X + lilitan kawat)
  const wirePos: [number, number][] = [[-8, -1], [2, 1.5], [10, -0.5]];
  for (const [wx, wz] of wirePos) {
    // tiang pancang bersilangan
    nmlGroup.add(box(woodDarkM, 0.12, 1.4, 0.12, wx, 0.7, wz, 0.5));
    nmlGroup.add(box(woodDarkM, 0.12, 1.4, 0.12, wx, 0.7, wz, -0.5));
    // lilitan kawat: 3 torus miring bertumpuk
    for (let k = 0; k < 3; k++) {
      const coil = new THREE.Mesh(new THREE.TorusGeometry(0.55 - k * 0.12, 0.02, 6, 20), wireM);
      coil.position.set(wx, 0.35 + k * 0.35, wz);
      coil.rotation.x = Math.PI / 2 + (rng(80 + k)() - 0.5) * 0.3;
      coil.rotation.y = rng(90 + k)() * 0.5;
      coil.castShadow = true;
      nmlGroup.add(coil);
    }
    // duri kecil di kawat (bola kecil gelap di sekeliling torus)
    for (let k = 0; k < 8; k++) {
      const a = rng(100 + k)() * Math.PI * 2;
      nmlGroup.add(sph(wireM, 0.03, wx + Math.cos(a) * 0.5, 0.7 + (rng(110 + k)() - 0.5) * 0.5, wz + Math.sin(a) * 0.5));
    }
  }
  // 3 salib kayu (makam sementara)
  const crosses: THREE.Group[] = [];
  const CROSS_POS: [number, number][] = [[-1.5, 2.5], [0, 3], [1.5, 2.5]]; // FIX gate3: x +-5 di luar frame crane S10 (34 derajat off-axis) + menghalangi jalan S4 — kini tengah-selatan, terlihat S10 + bersih dari jalur jalan/bola
  for (const [cx, cz] of CROSS_POS) {
    const cross = new THREE.Group();
    cross.add(box(woodDarkM, 0.12, 1.1, 0.12, 0, 0.55, 0));
    cross.add(box(woodDarkM, 0.7, 0.12, 0.12, 0, 0.85, 0));
    cross.position.set(cx, 0, cz);
    cross.rotation.y = rng(120 + Math.round(cx * 10))() * 0.6 - 0.3;
    nmlGroup.add(cross);
    crosses.push(cross);
  }
  // gundukan salju di NML (bola putih pipih)
  // FIX 7 Des: gundukan HANYA di tepi (|x| 8..18), kecil (0,3-0,7), 8 buah —
  // yang lama (14 buah r s.d. 1,4 m di tengah) menutup lensa S5/S6/S8.
  for (let s = 0; s < 8; s++) {
    const sx = (rng(130 + s)() < 0.5 ? -1 : 1) * (8 + rng(135 + s)() * 10);
    const sz = -3 + rng(140 + s)() * 6;
    nmlGroup.add(sph(snowM, 0.3 + rng(150 + s)() * 0.4, sx, 0.04, sz, 1, 0.22, 1));
  }
  // puing: papan patah + karung jatuh
  for (let s = 0; s < 8; s++) {
    const px = -16 + rng(160 + s)() * 32;
    const pz = -3 + rng(170 + s)() * 6;
    nmlGroup.add(box(woodM, 1.2, 0.08, 0.3, px, 0.05, pz, rng(180 + s)() * Math.PI));
  }
  // BOLA KULIT (hero prop S6 + callback S10)
  const ball = new THREE.Group();
  ball.add(sph(ballM, 0.22, 0, 0.22, 0));
  // panel gelap bola (bola kulit era 1914: panel-panel)
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2;
    ball.add(sph(ballDarkM, 0.07, Math.cos(a) * 0.16, 0.22 + Math.sin(a * 2) * 0.1, Math.sin(a) * 0.16));
  }
  ball.position.set(0, 0, 0);
  nmlGroup.add(ball);

  // ================= HQ (markas, zona terpisah di x -30, z -14) =================
  // tenda TERBUKA sisi selatan (kamera S7 high-angle dari selatan, az 0):
  // dinding utara + timur + barat saja, TANPA dinding selatan — kalau
  // tertutup, meja + jenderal tidak kelihatan dari kamera. Atap prisma
  // (2 bidang miring) tetap di atas (garis pandang lewat di bawah lis atap).
  const tent = new THREE.Group();
  tent.position.set(-30, 0, -14);
  tent.add(box(tentM, 6, 2.2, 0.12, 0, 1.1, -2)); // dinding utara
  tent.add(box(tentM, 0.12, 2.2, 4, -3, 1.1, 0)); // dinding barat
  tent.add(box(tentM, 0.12, 2.2, 4, 3, 1.1, 0)); // dinding timur
  const roofL = box(tentDarkM, 6.4, 0.12, 2.4, 0, 2.6, -1.05, 0);
  roofL.rotation.x = 0.55;
  const roofR = box(tentDarkM, 6.4, 0.12, 2.4, 0, 2.6, 1.05, 0);
  roofR.rotation.x = -0.55;
  tent.add(roofL, roofR);
  // tiang tenda + tali pancang
  tent.add(cyl(woodDarkM, 0.06, 0.06, 3.4, -2.8, 1.7, -1.8, 8));
  tent.add(cyl(woodDarkM, 0.06, 0.06, 3.4, 2.8, 1.7, -1.8, 8));
  tent.add(cyl(woodDarkM, 0.06, 0.06, 3.4, -2.8, 1.7, 1.8, 8));
  tent.add(cyl(woodDarkM, 0.06, 0.06, 3.4, 2.8, 1.7, 1.8, 8));
  hqGroup.add(tent);
  // meja + peta + kursi
  const table = new THREE.Group();
  table.position.set(-30, 0, -14);
  table.add(box(tableM, 2.4, 0.1, 1.4, 0, 0.78, 0));
  for (const [lx, lz] of [[-1.1, -0.6], [1.1, -0.6], [-1.1, 0.6], [1.1, 0.6]] as const) {
    table.add(box(tableM, 0.12, 0.78, 0.12, lx, 0.39, lz));
  }
  hqGroup.add(table);
  const mapMesh = box(mapM, 1.8, 0.02, 1.0, -30, 0.85, -14, 0.06);
  hqGroup.add(mapMesh);
  // garis peta (garis depan) — strip tipis merah di atas peta
  hqGroup.add(box(new THREE.MeshBasicMaterial({ color: "#C62828" }), 1.6, 0.005, 0.06, -30, 0.87, -14, 0.06));
  // 2 kursi aide
  for (const [cx, cz] of [[-32.5, -14.5], [-27.5, -14.5]] as const) {
    const chair = new THREE.Group();
    chair.position.set(cx, 0, cz);
    chair.add(box(woodDarkM, 0.5, 0.06, 0.5, 0, 0.45, 0));
    chair.add(box(woodDarkM, 0.5, 0.9, 0.06, 0, 0.9, -0.24));
    for (const [lx, lz] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]] as const) {
      chair.add(box(woodDarkM, 0.06, 0.45, 0.06, lx, 0.22, lz));
    }
    hqGroup.add(chair);
  }
  // peti + tumpukan kertas di meja
  hqGroup.add(box(crateM, 0.7, 0.7, 0.7, -32.8, 0.35, -12.6, 0.2));
  hqGroup.add(box(crateM, 0.6, 0.6, 0.6, -32.8, 1.0, -12.6, 0.5));
  hqGroup.add(box(mapM, 0.4, 0.08, 0.3, -29.2, 0.87, -13.6, 0.3));
  // LENTERA (hero light S7): tiang + sangkar + inti HDR hangat
  const lanternGroup = new THREE.Group();
  lanternGroup.position.set(-29.2, 0.83, -14.4);
  lanternGroup.add(cyl(steelM, 0.02, 0.02, 0.5, 0, 0.25, 0, 6));
  const lanternCore = sph(lanternM, 0.11, 0, 0.55, 0);
  lanternCore.castShadow = false;
  lanternGroup.add(lanternCore);
  // FIX 7 Des: sangkar TERBUKA (4 jeruji + 2 cincin) — silinder padat lama
  // menutupi inti HDR sehingga lentera tidak menyala / bloom tidak kelihatan.
  for (const [bx, bz] of [[0.13, 0], [-0.13, 0], [0, 0.13], [0, -0.13]] as const)
    lanternGroup.add(cyl(steelM, 0.015, 0.015, 0.3, bx, 0.55, bz, 6));
  lanternGroup.add(cyl(steelM, 0.15, 0.15, 0.03, 0, 0.4, 0, 12));
  lanternGroup.add(cyl(steelM, 0.15, 0.15, 0.03, 0, 0.7, 0, 12));
  lanternGroup.add(cone(steelM, 0.18, 0.12, 0, 0.76, 0, 8));
  hqGroup.add(lanternGroup);

  // ================= ARTILLERY FLASHES + SMOKE (horizon utara, S9) =================
  const artyFlashes: THREE.Mesh[] = [];
  const ARTY_X = [-4, 0, 4];
  for (let i = 0; i < 3; i++) {
    const flash = sph(flashM, 1.2, ARTY_X[i], 2.2, -16, 1, 0.6, 0.4);
    flash.castShadow = false;
    flash.visible = false;
    root.add(flash);
    artyFlashes.push(flash);
  }
  const smokePuffs: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    for (let k = 0; k < 4; k++) {
      const puff = sph(smokeMat, 0.6 + k * 0.25, ARTY_X[i] + (rng(200 + i * 10 + k)() - 0.5) * 1.2, 3.2 + k * 1.1, -16 + (rng(210 + i * 10 + k)() - 0.5) * 0.8);
      puff.castShadow = false;
      puff.visible = false;
      root.add(puff);
      smokePuffs.push(puff);
    }
  }

  // b.flush() — Batch utama tidak dipakai (tiap grup punya Batch sendiri);
  // pastikan tidak ada geometri tertinggal.
  void b;

  return {
    trenchBritGroup, trenchGerGroup, nmlGroup, hqGroup, groundGroup,
    treesGroup, trees, candleFlames,
    lanternCore, lanternGroup,
    ball, crosses,
    artyFlashes, smokePuffs, smokeMat,
    table, mapMesh,
  };
};
