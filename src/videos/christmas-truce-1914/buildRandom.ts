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
// - HORIZON SELATAN (z -16): 3 meriam lapangan Inggris + kilatan artileri HDR (S9) + kolom asap.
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
import { rng, ctex, rep, planks, burlap, mapMilitary, ballLeather, firNeedles, tentCanvas, paperOrder, smokeSoft, ropeWrap } from "./paint";

export type ChristmasSet = {
  trenchBritGroup: THREE.Group; trenchGerGroup: THREE.Group;
  nmlGroup: THREE.Group; hqGroup: THREE.Group; groundGroup: THREE.Group;
  treesGroup: THREE.Group; trees: THREE.Group[]; candleFlames: THREE.Mesh[];
  lanternCore: THREE.Mesh; lanternGroup: THREE.Group;
  ball: THREE.Group; crosses: THREE.Group[];
  artyFlashes: THREE.Group[]; smokePuffs: THREE.Mesh[]; smokeMat: THREE.MeshBasicMaterial;
  table: THREE.Group; mapMesh: THREE.Mesh;
  harmonica: THREE.Group; cigGroup: THREE.Group; cigSmoke: THREE.Mesh[]; papers: THREE.Mesh[];
};
export type RandomSet = ChristmasSet;

const M = (x: number, y: number, z: number, ry = 0) =>
  new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z);
/** matriks komposisi penuh (posisi + quaternion + skala) — untuk dahan cemara
 *  (kerucut dimiringkan ke luar-bawah) dan karung pasir. */
const MQ = (x: number, y: number, z: number, q: THREE.Quaternion, sx = 1, sy = 1, sz = 1) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(sx, sy, sz));
const Q_AXIS = (ax: number, ay: number, az: number) =>
  new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(ax, ay, az).normalize());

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

/** Lumpur cokelat + salju tipis bertompok (BUKAN lapangan putih bersih) —
 *  v3: 400 bercak + jejak kaki berpasangan + batu kecil + rumput kering. */
const mudSnowTex = () => ctex("ctMudSnow", 512, 512, (g, r) => {
  g.fillStyle = "#6B4A2F"; g.fillRect(0, 0, 512, 512);
  // bercak lumpur gelap
  for (let i = 0; i < 400; i++) {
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
  // jejak kaki: 3 jalur tapak berpasangan (oval gelap, selang-seling)
  for (let t = 0; t < 3; t++) {
    let x = 60 + r() * 380, y = 40 + r() * 120; const a = r() * Math.PI;
    for (let s = 0; s < 14; s++) {
      g.fillStyle = "rgba(40,25,15,0.5)";
      g.beginPath(); g.ellipse(x + (s % 2 ? 7 : -7), y + s * 26, 7, 12, a, 0, Math.PI * 2); g.fill();
    }
  }
  // batu kecil + rumput kering
  for (let i = 0; i < 90; i++) {
    g.fillStyle = ["#8D8D8D", "#6E6E6E", "#A8A8A8"][Math.floor(r() * 3)];
    g.beginPath(); g.arc(r() * 512, r() * 512, 1.5 + r() * 3, 0, 7); g.fill();
  }
  g.strokeStyle = "rgba(90,90,40,0.7)"; g.lineWidth = 1.5;
  for (let i = 0; i < 120; i++) {
    const x = r() * 512, y = r() * 512;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 6, y - 6 - r() * 6); g.stroke();
  }
});
/** Mangkuk kawah: tengah hangus gelap -> tepi lumpur (radial gradient). */
const craterBowlTex = () => ctex("ctCraterBowl", 256, 256, (g, r) => {
  const gr = g.createRadialGradient(128, 128, 8, 128, 128, 128);
  gr.addColorStop(0, "#1A1210"); gr.addColorStop(0.45, "#2E1F16"); gr.addColorStop(0.75, "#4E3421"); gr.addColorStop(1, "#6B4A2F");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 60; i++) {
    g.fillStyle = ["#1A1210", "#3E2723", "#5D4037"][i % 3];
    g.globalAlpha = 0.4;
    g.beginPath(); g.ellipse(30 + r() * 196, 30 + r() * 196, 3 + r() * 10, 2 + r() * 7, 0, 0, 7); g.fill();
  }
  g.globalAlpha = 1;
});

export const buildChristmas = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []): ChristmasSet => {
  const b = new Batch(), r = rng(7);
  void kit; void rays; void r;
  const trenchBritGroup = new THREE.Group();
  const trenchGerGroup = new THREE.Group();
  const nmlGroup = new THREE.Group();
  const hqGroup = new THREE.Group();
  const groundGroup = new THREE.Group();
  const treesGroup = new THREE.Group();
  root.add(trenchBritGroup, trenchGerGroup, nmlGroup, hqGroup, groundGroup, treesGroup);

  // ---- materials (keys prefixed "ct" — lam() caches globally) ----
  const mudM = lam("ctMud", () => ({ map: mudSnowTex() }));
  const hqFloorM = lam("ctHqFloor", () => ({ map: rep(mudSnowTex(), 3, 2) })); // lantai tenda: tompok kecil (rep clone — mudM tak berubah)
  const snowM = lam("ctSnow", () => ({ color: "#E8EAF0" }));
  const sandbagM = lam("ctSandbag", () => ({ map: burlap() }));
  const sandbagM2 = lam("ctSandbag2", () => ({ map: burlap(), color: "#B8A888" }));
  const woodM = lam("ctWood", () => ({ map: planks() }));
  const woodDarkM = lam("ctWoodDark", () => ({ color: "#5D4037" }));
  const trunkM = lam("ctTrunk", () => ({ color: "#4E342E" }));
  const candleWaxM = lam("ctCandleWax", () => ({ color: "#FFF8E1" }));
  const ballM = lam("ctBall", () => ({ map: ballLeather() }));
  const wireM = lam("ctWire", () => ({ color: "#37474F" }));
  const tentM = lam("ctTent", () => ({ map: tentCanvas() }));
  const tentDarkM = lam("ctTentDark", () => ({ map: tentCanvas(), color: "#B8A888" })); // atap: kanvas berjahitan (dulu flat oranye — area kosong S7)
  const tableM = lam("ctTable", () => ({ color: "#6D4C41" }));
  const mapM = lam("ctMap", () => ({ map: mapMilitary() }));
  const crateM = lam("ctCrate", () => ({ color: "#8D6E63" }));
  const craterM = lam("ctCrater", () => ({ color: "#3E2723" }));
  const craterBowlM = lam("ctCraterBowl", () => ({ map: craterBowlTex() }));
  const steelM = lam("ctSteel", () => ({ color: "#546E7A" }));
  const brassM = lam("ctBrass", () => ({ color: "#FFC107" }));
  // v3: jarum cemara, kayu roda meriam, olive drab, baja laras, tali recoil
  const needleM = lam("ctNeedle", () => ({ map: firNeedles() }));
  const gunOliveM = lam("ctGunOlive", () => ({ color: "#4A5240" }));
  const gunSteelM = lam("ctGunSteel", () => ({ color: "#2F3A42" }));
  const wheelWoodM = lam("ctWheelWood", () => ({ color: "#5D4037" }));
  const ropeM = lam("ctRope", () => ({ map: ropeWrap() }));
  const redOrnM = lam("ctRedOrn", () => ({ color: "#C62828" }));
  const paperTopM = lam("ctPaperTop", () => ({ map: paperOrder() }));
  const paperEdgeM = lam("ctPaperEdge", () => ({ color: "#F5F0DC" }));
  const cigWhiteM = lam("ctCigWhite", () => ({ color: "#FAFAFA" }));
  const harmWoodM = lam("ctHarmWood", () => ({ color: "#B5651D" }));
  const harmChromeM = lam("ctHarmChrome", () => ({ color: "#C0C0C0" }));
  // HDR light sources (bloom threshold 1,0 — warna HARUS > 1,0)
  const flameM = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 0.85, 0.03) });
  const lanternM = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.0, 1.1, 0.35) });
  const flashM = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.5, 1.1, 0.25), transparent: true, opacity: 0.95 }); // API ORANYE (merah dominan — dulu (3.2,2.4,1.2) meledak putih kena bloom)
  const flashCoreM = new THREE.MeshBasicMaterial({ color: new THREE.Color(4.0, 2.0, 0.5), transparent: true, opacity: 0.98 }); // inti kuning-oranye
  const sparkM = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.5, 1.8, 0.4) }); // percikan oranye
  const ringM = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.6, 0.9), transparent: true, opacity: 0, depthWrite: false });
  const smokeMat = new THREE.MeshBasicMaterial({ map: smokeSoft(), color: "#BDBDBD", transparent: true, opacity: 0.45, depthWrite: false });
  const cigSmokeMat = new THREE.MeshBasicMaterial({ map: smokeSoft(), color: "#E0E0E0", transparent: true, opacity: 0.4, depthWrite: false });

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
  // v3: karung pasir = KAPSUL 3D bertekstur goni (bukan kotak datar) —
  // kapsul terbaring + dipipihkan vertikal + 2 lapis berselang-seling.
  const bagGeo = (() => {
    const g = new THREE.CapsuleGeometry(0.17, 0.6, 4, 10);
    g.scale(0.62, 1, 1); // pipihkan penampang -> tinggi karung ~0,21 m setelah dibaringkan
    return g;
  })();
  const bagMatrix = (x: number, y: number, z: number, ry: number) => {
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, Math.PI / 2));
    return MQ(x, y, z, q);
  };
  const buildTrench = (parent: THREE.Group, zFront: number, zBack: number, flip: number) => {
    const sand = new Batch();
    const zMid = (zFront + zBack) / 2;
    // parapet: 2 lapis karung kapsul sepanjang x -20..20 (jitter seeded)
    for (let x = -20; x <= 20; x += 1.0) {
      for (let layer = 0; layer < 2; layer++) {
        const jx = (rng(11 + Math.round(x * 10) + layer * 57)() - 0.5) * 0.24;
        const mat = layer === 0 ? sandbagM : sandbagM2;
        const ry = (rng(23 + Math.round(x) + layer * 7)() - 0.5) * 0.25;
        sand.add(bagGeo, mat, bagMatrix(x + jx + (layer % 2 ? 0.45 : 0), 0.11 + layer * 0.2, zFront + (layer % 2 ? 0.08 : 0), ry));
      }
    }
    // dinding belakang: 1 lapis karung kapsul
    for (let x = -20; x <= 20; x += 1.0) {
      sand.add(bagGeo, sandbagM2, bagMatrix(x + (rng(31 + Math.round(x))() - 0.5) * 0.2, 0.11, zBack, (rng(33 + Math.round(x))() - 0.5) * 0.2));
    }
    // ujung parit (x ±20): karung melintang (sumbu z)
    for (let z = zBack; z <= zFront; z += 1.0) {
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0));
      sand.add(bagGeo, sandbagM, MQ(-20, 0.11, z, q));
      sand.add(bagGeo, sandbagM2, MQ(20, 0.11, z, q));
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
  // v3: cemara ASLI — batang + 4 tingkat dahan MENUNDUK (kerucut berjarum,
  // tekstur firNeedles) + hiasan bola + bintang + lilin di dahan + salju.
  // BUKAN 3 kerucut bertumpuk. Referensi: 06-fir-branches.jpg.
  const trees: THREE.Group[] = [];
  const candleFlames: THREE.Mesh[] = [];
  const TREES_X = [-1, 1, 3], TREE_Z = 5.5; // FIX gate3: z 4,2 menutupi penyanyi S3 — pohon mundur 1,3 m ke belakang penyanyi (z 4,5)
  const TIERS: { y: number; r: number; n: number; len: number }[] = [
    { y: 1.05, r: 0.85, n: 6, len: 0.95 },
    { y: 1.6, r: 0.65, n: 6, len: 0.78 },
    { y: 2.1, r: 0.45, n: 5, len: 0.62 },
    { y: 2.5, r: 0.28, n: 4, len: 0.48 },
  ];
  for (let ti = 0; ti < 3; ti++) {
    const tx = TREES_X[ti];
    const tree = new THREE.Group();
    tree.position.set(tx, 0, TREE_Z);
    // batang
    tree.add(cyl(trunkM, 0.09, 0.12, 0.7, 0, 0.7, 0));
    // dahan: kerucut berjarum, sumbu dimiringkan 35° di bawah horizontal
    const branch = new Batch();
    const DROOP = 0.6; // sin 35° ~ 0,57 — arah dahan: keluar + turun
    for (const tier of TIERS) {
      for (let k = 0; k < tier.n; k++) {
        const a = (k / tier.n) * Math.PI * 2 + ti * 0.5 + tier.y;
        const dir = new THREE.Vector3(Math.cos(a) * 0.82, -DROOP, Math.sin(a) * 0.82);
        const cx = Math.cos(a) * tier.r * 0.52, cz = Math.sin(a) * tier.r * 0.52;
        branch.add(new THREE.ConeGeometry(0.17, tier.len, 8), needleM,
          MQ(cx, tier.y - 0.12, cz, Q_AXIS(dir.x, dir.y, dir.z)));
      }
    }
    branch.build(tree, true);
    // pucuk
    tree.add(cone(needleM, 0.16, 0.5, 0, 2.85, 0, 8));
    // hiasan: bola kuningan + merah di ujung dahan
    const orn = new Batch();
    for (let s = 0; s < 8; s++) {
      const a = rng(52 + ti * 10 + s)() * Math.PI * 2;
      const tier = TIERS[s % TIERS.length];
      const rr = tier.r * (0.7 + rng(54 + ti * 10 + s)() * 0.25);
      orn.add(new THREE.SphereGeometry(0.06, 10, 8), s % 2 ? redOrnM : brassM,
        M(Math.cos(a) * rr, tier.y - 0.05, Math.sin(a) * rr));
    }
    orn.build(tree, true);
    // bintang kuningan di puncak
    const star = sph(brassM, 0.09, 0, 3.05, 0);
    tree.add(star);
    // lilin: 5 batang lilin putih + api HDR di tiap pohon (di dahan)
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
    // salju tipis DI ATAS dahan (bola putih kecil di tiap tingkat)
    for (let s = 0; s < 6; s++) {
      const tier = TIERS[s % TIERS.length];
      const a = rng(50 + ti * 10 + s)() * Math.PI * 2;
      const rr = tier.r * (0.3 + rng(60 + ti * 10 + s)() * 0.5);
      tree.add(sph(snowM, 0.08, Math.cos(a) * rr, tier.y + 0.06, Math.sin(a) * rr));
    }
    treesGroup.add(tree);
    trees.push(tree);
  }

  // ================= NO-MAN'S LAND =================
  // v3: kawah ASLI — mangkuk cekung bertekstur hangus + cincin gosong +
  // gundukan tanah terangkat di tepi (gumpalan 3D) + serpihan tersebar.
  // BUKAN oval putih + bercak cokelat (bug "telur ceplok" v2: gundukan salju
  // putih di sebelah kawah gelap). Salju di dekat kawah dipindah (lihat bawah).
  const craterPos: [number, number, number][] = [
    [-12, 1.8, -1.5], [-6, 2.4, 2.0], [6, 2.0, -2.0], [12, 2.6, 1.0], [-2, 1.6, -2.5], [9, 1.5, 2.4],
  ];
  for (const [cx, cr, cz] of craterPos) {
    // mangkuk cekung (lingkaran bertekstur hangus, 2 cm di atas tanah)
    const bowl = new THREE.Mesh(new THREE.CircleGeometry(cr * 0.85, 24), craterBowlM);
    bowl.rotation.x = -Math.PI / 2; bowl.position.set(cx, 0.02, cz); bowl.receiveShadow = true;
    nmlGroup.add(bowl);
    // cincin gosong di tepi mangkuk
    const scorch = new THREE.Mesh(new THREE.RingGeometry(cr * 0.85, cr * 1.2, 24), craterM);
    scorch.rotation.x = -Math.PI / 2; scorch.position.set(cx, 0.015, cz); scorch.receiveShadow = true;
    nmlGroup.add(scorch);
    // gundukan tanah terangkat: 10 gumpalan 3D mengelilingi tepi kawah
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2 + rng(190 + Math.round(cx * 10) + k)() * 0.5;
      const rr = cr * (0.9 + rng(195 + Math.round(cx * 10) + k)() * 0.25);
      const clodR = cr * (0.12 + rng(200 + Math.round(cx * 10) + k)() * 0.1);
      nmlGroup.add(sph(craterM, clodR, cx + Math.cos(a) * rr, 0.04, cz + Math.sin(a) * rr, 1, 0.45, 1)); // lumpur GELAP polos (mudSnow di bola kecil = bola salju putih — bukti still)
    }
    // serpihan tanah tersebar di luar kawah
    for (let k = 0; k < 5; k++) {
      const a = rng(205 + Math.round(cx * 10) + k)() * Math.PI * 2;
      const rr = cr * (1.4 + rng(210 + Math.round(cx * 10) + k)() * 0.8);
      nmlGroup.add(sph(craterM, 0.08 + rng(215 + Math.round(cx * 10) + k)() * 0.08, cx + Math.cos(a) * rr, 0.03, cz + Math.sin(a) * rr, 1, 0.4, 1));
    }
  }
  // kawat berduri v3: HELIX 3D ASLI — tabung melingkar (TubeGeometry) +
  // duri kerucut kecil di sepanjang lilitan + 1 strand lurus antar tiang.
  // BUKAN torus miring + bola (mirip pegas, v2).
  const wirePos: [number, number][] = [[-8, -1], [2, 1.5], [10, -0.5]];
  const barbBatch = new Batch();
  for (const [wx, wz] of wirePos) {
    // tiang pancang bersilangan (3 tiang)
    nmlGroup.add(box(woodDarkM, 0.12, 1.4, 0.12, wx, 0.7, wz, 0.5));
    nmlGroup.add(box(woodDarkM, 0.12, 1.4, 0.12, wx, 0.7, wz, -0.5));
    nmlGroup.add(box(woodDarkM, 0.12, 1.3, 0.12, wx + 0.4, 0.65, wz + 0.2, 0.15));
    // 3 gulungan helix (sumbu X, jari-jari 0,28, 3 putaran, panjang 1,6 m)
    for (let k = 0; k < 3; k++) {
      const pts: THREE.Vector3[] = [];
      const turns = 3, segs = 48;
      for (let s = 0; s <= segs; s++) {
        const u = s / segs, a = u * turns * Math.PI * 2 + k * 1.3;
        pts.push(new THREE.Vector3(wx - 0.8 + u * 1.6, 0.35 + k * 0.32 + Math.sin(a) * 0.26, wz + Math.cos(a) * 0.26));
      }
      const helix = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 64, 0.012, 5, false), wireM);
      helix.castShadow = true;
      nmlGroup.add(helix);
      // duri: 8 pasang kerucut kecil menyilang di sepanjang helix
      for (let b = 0; b < 8; b++) {
        const u = (b + 0.5) / 8, a = u * turns * Math.PI * 2 + k * 1.3;
        const px = wx - 0.8 + u * 1.6, py = 0.35 + k * 0.32 + Math.sin(a) * 0.26, pz = wz + Math.cos(a) * 0.26;
        barbBatch.add(new THREE.ConeGeometry(0.02, 0.07, 5), wireM,
          MQ(px, py, pz, Q_AXIS(Math.cos(a), 0.4, Math.sin(a))));
        barbBatch.add(new THREE.ConeGeometry(0.02, 0.07, 5), wireM,
          MQ(px, py, pz, Q_AXIS(-Math.cos(a), -0.4, -Math.sin(a))));
      }
    }
    // strand lurus antar tiang (kawat tegang + duri)
    const strand = cyl(wireM, 0.012, 0.012, 2.4, wx + 1.4, 0.85, wz, 5);
    strand.rotation.z = Math.PI / 2;
    nmlGroup.add(strand);
    for (let b = 0; b < 6; b++) {
      barbBatch.add(new THREE.ConeGeometry(0.02, 0.06, 5), wireM,
        M(wx + 0.3 + b * 0.44, 0.85, wz, b * 0.7));
    }
  }
  barbBatch.build(nmlGroup, true);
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
  // v3: JANGAN dalam 3 m dari kawah mana pun (bug "telur ceplok" v2: oval
  // putih + bercak cokelat berdampingan di tengah frame S8).
  for (let s = 0; s < 8; s++) {
    let sx = (rng(130 + s)() < 0.5 ? -1 : 1) * (8 + rng(135 + s)() * 10);
    let sz = -3 + rng(140 + s)() * 6;
    for (let tries = 0; tries < 6; tries++) {
      const clash = craterPos.some(([cx, cr, cz]) => Math.hypot(sx - cx, sz - cz) < cr + 3);
      if (!clash) break;
      sx += (sx < 0 ? -2.5 : 2.5); sz += 1.5;
      if (Math.abs(sx) > 19) sx = -sx;
    }
    nmlGroup.add(sph(snowM, 0.3 + rng(150 + s)() * 0.4, sx, 0.04, sz, 1, 0.22, 1));
  }
  // puing: papan patah + karung jatuh
  for (let s = 0; s < 8; s++) {
    const px = -16 + rng(160 + s)() * 32;
    const pz = -3 + rng(170 + s)() * 6;
    nmlGroup.add(box(woodM, 1.2, 0.08, 0.3, px, 0.05, pz, rng(180 + s)() * Math.PI));
  }
  // BOLA KULIT (hero prop S6 + callback S10) — v3: tekstur kulit panel +
  // jahitan (ballLeather) + tali; BUKAN 6 titik gelap di permukaan (v2).
  const ball = new THREE.Group();
  ball.add(sph(ballM, 0.22, 0, 0.22, 0));
  const lace = box(new THREE.MeshLambertMaterial({ color: "#D7CCC8" }), 0.1, 0.015, 0.03, 0, 0.435, 0);
  lace.castShadow = false;
  ball.add(lace);
  ball.position.set(0, 0, 0);
  nmlGroup.add(ball);

  // ================= HQ (markas, zona terpisah di x -30, z -14) =================
  // tenda TERBUKA sisi +z (utara — kamera S7 high-angle dari utara, az 0):
  // dinding -z (selatan) + timur + barat saja, TANPA dinding +z — kalau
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
  // v3: peta MILITER ASLI (tekstur mapMilitary: kontur + jalan + sungai +
  // garis depan merah + nama kota YPRES/LILLE) — strip merah datar v2 DIHAPUS.
  // Pin peta + pensil + penggaris di atas meja.
  hqGroup.add(sph(redOrnM, 0.025, -30.4, 0.87, -14.2));
  hqGroup.add(sph(new THREE.MeshLambertMaterial({ color: "#1565C0" }), 0.025, -29.6, 0.87, -13.8));
  hqGroup.add(sph(redOrnM, 0.025, -30.1, 0.87, -13.7));
  const pencil = cyl(new THREE.MeshLambertMaterial({ color: "#F9A825" }), 0.012, 0.012, 0.18, -29.3, 0.87, -13.9, 6);
  pencil.rotation.z = Math.PI / 2; pencil.rotation.y = 0.5;
  hqGroup.add(pencil);
  hqGroup.add(box(woodM, 0.3, 0.01, 0.04, -30.6, 0.87, -14.3, 0.4));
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

  // ================= HQ DRESSING (v3 — isi area kosong ~30% di S7) ================
  // Lantai lumpur dalam tenda + papan peta di dinding utara (di belakang
  // jenderal, terlihat di frame) + mantel gantung + bedroll + kertas
  // berserakan + kursi jatuh + rak senapan + rak buku + ember.
  {
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(5.9, 3.9), hqFloorM);
    floor.rotation.x = -Math.PI / 2; floor.position.set(-30, 0.015, -14); floor.receiveShadow = true;
    hqGroup.add(floor);
    // papan peta di dinding -z (di belakang jenderal, terlihat di frame)
    const board = box(mapM, 1.6, 0.9, 0.04, -30, 1.55, -15.92, 0);
    hqGroup.add(board);
    hqGroup.add(box(woodDarkM, 1.7, 0.06, 0.06, -30, 1.08, -15.9, 0));
    // mantel gantung di dinding -z (kiri + kanan papan peta)
    for (const mx of [-32.2, -27.8]) {
      const coat = sph(new THREE.MeshLambertMaterial({ color: "#4E342E" }), 0.28, mx, 1.45, -15.85, 0.75, 1.5, 0.4);
      hqGroup.add(coat);
      hqGroup.add(sph(new THREE.MeshLambertMaterial({ color: "#3E2723" }), 0.1, mx, 2.05, -15.9, 1, 0.6, 0.6));
    }
    // bedroll (gulungan selimut) di lantai kiri-depan
    const bed = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.9, 4, 10), new THREE.MeshLambertMaterial({ color: "#5D4037" }));
    bed.rotation.z = Math.PI / 2; bed.rotation.y = 0.4; bed.position.set(-32, 0.22, -12.8);
    bed.castShadow = true; bed.receiveShadow = true;
    hqGroup.add(bed);
    // kertas berserakan di lantai kanan-depan (3 lembar putih)
    for (let k = 0; k < 3; k++) {
      hqGroup.add(box(paperEdgeM, 0.24, 0.006, 0.32, -28.4 + k * 0.35, 0.03, -12.6 + (k % 2) * 0.4, k * 0.9));
    }
    // kursi JATUH di sisi kanan (gag S7: kursi terbalik saat bantingan)
    const fallen = new THREE.Group();
    fallen.position.set(-27.8, 0.12, -13.2); fallen.rotation.z = Math.PI / 2 - 0.15; fallen.rotation.y = 0.7;
    fallen.add(box(woodDarkM, 0.5, 0.06, 0.5, 0, 0, 0));
    fallen.add(box(woodDarkM, 0.5, 0.9, 0.06, 0, 0.45, -0.24));
    hqGroup.add(fallen);
    // rak buku kecil di dinding barat + ember di sudut
    hqGroup.add(box(woodDarkM, 0.7, 0.05, 0.25, -32.9, 1.1, -14, 0));
    for (let k = 0; k < 4; k++) hqGroup.add(box(new THREE.MeshLambertMaterial({ color: ["#6D4C41", "#4E342E", "#5D4037", "#795548"][k] }), 0.07, 0.28, 0.18, -33.1 + k * 0.09, 1.26, -14, (k - 1.5) * 0.06));
    hqGroup.add(cyl(steelM, 0.16, 0.13, 0.3, -32.6, 0.15, -12.4, 10));
  }

  // ================= SENAPAN LEE-ENFIELD SMLE Mk III (v3 — referensi 05) =======
  // 1,13 m: popor kayu + laras baja + magasin menonjol + bolt + tali.
  // Disandarkan di parapet (Inggris + Jerman), 1 tripod di NML, 2 di rak HQ.
  const rifle = (): THREE.Group => {
    const g = new THREE.Group();
    g.add(box(woodDarkM, 0.05, 0.35, 0.09, 0, 0.175, 0)); // popor
    g.add(box(woodDarkM, 0.045, 0.45, 0.07, 0, 0.575, 0)); // fore-end
    g.add(cyl(gunSteelM, 0.016, 0.016, 0.5, 0, 0.95, 0, 8)); // laras
    g.add(box(woodDarkM, 0.05, 0.06, 0.08, 0, 1.05, 0)); // nose cap
    g.add(box(gunSteelM, 0.04, 0.12, 0.08, 0, 0.42, -0.055)); // magasin menonjol
    g.add(cyl(gunSteelM, 0.012, 0.012, 0.07, 0.055, 0.55, 0, 6)); // bolt
    g.add(sph(brassM, 0.02, 0.09, 0.55, 0)); // gagang bolt
    g.add(box(gunSteelM, 0.02, 0.9, 0.006, -0.035, 0.6, 0)); // tali
    g.add(box(gunSteelM, 0.03, 0.04, 0.06, 0, 0.36, -0.03)); // trigger guard
    return g;
  };
  const leanRifle = (parent: THREE.Group, x: number, z: number, lean: number, ry: number) => {
    const rf = rifle();
    rf.position.set(x, 0, z);
    rf.rotation.order = "YXZ"; // yaw DULU lalu lean — arah lean mengikuti ry (penting untuk tripod: tiap senapan miring KE TENGAH)
    rf.rotation.set(lean, ry, 0);
    parent.add(rf);
  };
  // Inggris: bersandar di parapet (muzzle ke utara, ke parapet)
  leanRifle(trenchBritGroup, -6, -3.2, -0.26, 0.3);
  leanRifle(trenchBritGroup, -2, -3.2, -0.24, -0.2);
  leanRifle(trenchBritGroup, 4, -3.2, -0.27, 0.5);
  // Jerman: bersandar di parapet (muzzle ke selatan)
  leanRifle(trenchGerGroup, -3, 3.2, 0.26, 0.4);
  leanRifle(trenchGerGroup, 2, 3.2, 0.25, -0.3);
  // Tripod 3 senapan di NML (muzzle bertemu di atas, klasik 1914)
  for (let k = 0; k < 3; k++) {
    const a = (k / 3) * Math.PI * 2;
    leanRifle(nmlGroup, -5 + Math.cos(a) * 0.3, 1.5 + Math.sin(a) * 0.3, 0.32, -a - Math.PI / 2);
  }
  // Rak senapan HQ: 2 senapan bersandar di dinding -z tenda
  leanRifle(hqGroup, -31.5, -15.8, -0.18, 0.2);
  leanRifle(hqGroup, -28.5, -15.8, -0.18, -0.15);

  // ================= HARMONIKA S3 (v3 — referensi 15, Hohner Marine Band) ======
  // Di mulut penyanyi Jerman #2 (2, 2.0): comb kayu + cover chrome +
  // reed plate kuningan + 10 lubang. Terlihat HANYA di S3 (world.ts).
  const harmonica = new THREE.Group();
  harmonica.position.set(2, 1.02, 1.88); // mulut penyanyi (diag: y0,95 = di bawah bibir — naik 7 cm agar menutup mulut)
  harmonica.add(box(harmWoodM, 0.13, 0.02, 0.025, 0, 0, 0));
  harmonica.add(box(harmChromeM, 0.13, 0.012, 0.028, 0, 0.016, 0));
  harmonica.add(box(harmChromeM, 0.13, 0.012, 0.028, 0, -0.016, 0));
  harmonica.add(box(brassM, 0.135, 0.004, 0.027, 0, 0.011, 0));
  harmonica.add(box(brassM, 0.135, 0.004, 0.027, 0, -0.011, 0));
  for (let h = 0; h < 10; h++) {
    harmonica.add(box(wireM, 0.004, 0.02, 0.002, -0.055 + h * 0.0122, 0, 0.013)); // lubang menghadap mulut (utara, +z)
  }
  harmonica.add(cyl(brassM, 0.006, 0.006, 0.03, -0.06, 0, 0, 6));
  harmonica.add(cyl(brassM, 0.006, 0.006, 0.03, 0.06, 0, 0, 6));
  harmonica.visible = false;
  root.add(harmonica);

  // ================= KERTAS PERINTAH 3D S7 (v3 — ganti paperFx kartu 2D) ======
  // 4 lembar kertas BERVOLUME (kotak tipis 8 mm, teks perintah terbaca di
  // muka atas) — beterbangan dari meja saat bantingan f1233, TIDAK PERNAH
  // naik ke wajah jenderal (mulai dari meja y 0,86, terbang ke +z/±x).
  // Animasi di world.ts.
  const papers: THREE.Mesh[] = [];
  const paperMats = [paperEdgeM, paperEdgeM, paperTopM, paperEdgeM, paperEdgeM, paperEdgeM];
  for (let p = 0; p < 4; p++) {
    const sheet = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.008, 0.32), paperMats);
    sheet.position.set(-30, 0.86, -14);
    sheet.castShadow = true;
    sheet.visible = false;
    root.add(sheet);
    papers.push(sheet);
  }

  // ================= ROKOK 3D S8 (v3 — ganti smokeFx kartu 2D) ================
  // Rokok putih + bara HDR di tangan Fritz (duduk, punggung ke kamera) +
  // 6 kepul asap 3D naik dari bara. Animasi asap di world.ts.
  const cigGroup = new THREE.Group();
  cigGroup.position.set(0.3, 0.75, -1.35);
  const cig = cyl(cigWhiteM, 0.008, 0.008, 0.07, 0, 0, 0, 6);
  cig.rotation.x = Math.PI / 2; // sumbu ke utara (ke mulut Fritz)
  cigGroup.add(cig);
  const ember = sph(flameM, 0.012, 0, 0, -0.038);
  ember.castShadow = false;
  cigGroup.add(ember);
  cigGroup.visible = false;
  root.add(cigGroup);
  const cigSmoke: THREE.Mesh[] = [];
  for (let i = 0; i < 6; i++) {
    const puff = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.16), cigSmokeMat);
    puff.position.set(0.3, 0.85, -1.38);
    puff.visible = false;
    root.add(puff);
    cigSmoke.push(puff);
  }

  // ================= MERIAM LAPANGAN WWI (v3 — referensi 14/14b) ==============
  // QF 18-pounder Mk I: 2 roda besar berjari kayu + shield melengkung +
  // laras baja panjang + recoil berbalut tali + trail + sekop. 3 unit di
  // horizon utara (z -16), laras menghadap selatan (ke garis depan/kamera).
  const ARTY_X = [-4, 0, 4];
  const fieldGun = (): THREE.Group => {
    const g = new THREE.Group();
    // roda: torus pelek besi + 12 jari kayu + hub kuningan
    for (const sx of [-0.75, 0.75]) {
      const wheel = new THREE.Group();
      wheel.position.set(sx, 0.68, 0);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.055, 8, 28), gunSteelM);
      rim.rotation.y = Math.PI / 2;
      rim.castShadow = true;
      wheel.add(rim);
      for (let k = 0; k < 12; k++) {
        const spoke = cyl(wheelWoodM, 0.025, 0.025, 1.3, 0, 0, 0, 6);
        spoke.rotation.x = (k / 12) * Math.PI * 2;
        wheel.add(spoke);
      }
      const hub = cyl(brassM, 0.12, 0.12, 0.18, 0, 0, 0, 10);
      hub.rotation.z = Math.PI / 2;
      wheel.add(hub);
      g.add(wheel);
    }
    const axle = cyl(gunSteelM, 0.05, 0.05, 1.6, 0, 0.68, 0, 8);
    axle.rotation.z = Math.PI / 2;
    g.add(axle);
    // laras + recoil + breech (grup elevasi 6°)
    const elev = new THREE.Group();
    elev.position.set(0, 1.15, -0.2);
    elev.rotation.x = -0.1;
    const barrel = cyl(gunSteelM, 0.085, 0.095, 2.6, 0, 0, 0.3, 12);
    barrel.rotation.x = Math.PI / 2;
    elev.add(barrel);
    const recoil = cyl(ropeM, 0.13, 0.13, 1.1, 0, 0.17, 0.1, 10);
    recoil.rotation.x = Math.PI / 2;
    elev.add(recoil);
    elev.add(box(gunOliveM, 0.3, 0.28, 0.45, 0, 0, -0.9)); // breech
    elev.add(box(gunSteelM, 0.12, 0.18, 0.12, 0, 0.32, -0.35)); // sight box
    const muzzle = cyl(gunSteelM, 0.1, 0.1, 0.15, 0, 0, 1.55, 10);
    muzzle.rotation.x = Math.PI / 2;
    elev.add(muzzle);
    g.add(elev);
    // shield melengkung (segmen silinder, menghadap selatan/+z)
    const shield = new THREE.Mesh(
      new THREE.CylinderGeometry(1.6, 1.6, 1.1, 12, 1, true, -0.5, 1.0),
      new THREE.MeshLambertMaterial({ color: "#4A5240", side: THREE.DoubleSide }));
    shield.position.set(0, 1.15, -1.6);
    shield.castShadow = true;
    g.add(shield);
    // trail: 2 balok miring ke tanah + sekop penahan
    for (const sx of [-0.25, 0.25]) {
      const beam = box(gunOliveM, 0.12, 0.12, 1.8, sx, 0.45, -1.4, 0);
      beam.rotation.x = -0.35; // ujung belakang (-z) turun ke tanah
      g.add(beam);
    }
    g.add(box(gunSteelM, 0.4, 0.05, 0.25, 0, 0.02, -2.2, 0)); // sekop menancap di tanah (anti-melayang)
    return g;
  };
  for (let i = 0; i < 3; i++) {
    const gun = fieldGun();
    gun.position.set(ARTY_X[i], 0, -16);
    nmlGroup.add(gun);
  }

  // ================= ARTILLERY FLASHES + SMOKE (horizon utara, S9) =================
  // v3: kilatan API 3D ASLI — kerucut api HDR (luar oranye + inti kuning
  // putih) + 8 percikan terbang + cincin gelombang kejut di tanah. BUKAN
  // ellipsoid putih polos (v2, nyaris tak kelihatan). Muzzle di (x, 1,4, -14,6).
  // Animasi (skala/percikan/cincin) di world.ts dari artyAt(f, i).
  const artyFlashes: THREE.Group[] = [];
  for (let i = 0; i < 3; i++) {
    const grp = new THREE.Group();
    const outer = cone(flashM, 0.5, 2.0, ARTY_X[i], 1.4, -13.8, 12); // kerucut api: ramping + panjang (nyala api), apex ke muzzle
    outer.rotation.x = -Math.PI / 2; // apex ke muzzle, melebar ke kamera
    outer.castShadow = false;
    const core = cone(flashCoreM, 0.3, 1.2, ARTY_X[i], 1.4, -14.1, 10);
    core.rotation.x = -Math.PI / 2;
    core.castShadow = false;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.06, 6, 32), ringM.clone());
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(ARTY_X[i], 0.08, -15.5);
    ring.visible = false;
    const sparks: THREE.Mesh[] = [];
    for (let k = 0; k < 8; k++) {
      const sp = sph(sparkM, 0.05, ARTY_X[i], 1.4, -14.6);
      sp.castShadow = false;
      sparks.push(sp);
      grp.add(sp);
    }
    grp.add(outer, core, ring);
    grp.visible = false;
    grp.userData = { outer, core, ring, ringMat: ring.material as THREE.MeshBasicMaterial, sparks };
    root.add(grp);
    artyFlashes.push(grp);
  }
  const smokePuffs: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    for (let k = 0; k < 4; k++) {
      const puff = new THREE.Mesh(new THREE.PlaneGeometry(1.4 + k * 0.5, 1.4 + k * 0.5), smokeMat);
      puff.position.set(ARTY_X[i], 3.2 + k * 1.1, -16);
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
    harmonica, cigGroup, cigSmoke, papers,
  };
};
