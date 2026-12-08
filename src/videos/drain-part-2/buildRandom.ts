// Static scenery for Drain Part 2 — "THE BANNER WAS HIS" (Video 104).
// SATU gang perumahan Indonesia dalam SATU dunia (pakai ulang Part 1):
// - JALAN (x -22..22, z -2,5..2,5): aspal basah + garis tengah putus-putus
//   + trotoar utara (z -6..-2,5) dan selatan (z 3,45..6).
// - GOT BETON TERBUKA (z 3,0, dinding z 2,55..3,45, lantai y -0,45, air
//   got y 0,05) + grate besi tiap 3 m — SATU grate HILANG di x 0,5 (lubang
//   tarikan Part 1); grate x 3 BISA DIANGKAT (grup terpisah, S7).
//   GENANGAN SURUT: air banjir jalan y 0,03 (Part 1: 0,12 sebetis).
// - RUMAH 2 BARIS (utara z -6..-9, selatan z 6..9, beranda menghadap
//   jalan): dinding warna pastel bervariasi, atap pelana genteng, pintu,
//   jendela beremissive hangat, beranda + tiang + lampu HDR (bloom thr 1,0).
// - POHON (5, tajuk bulat berlapis — standar es puter: bulat halus, bukan
//   kotak), kabel listrik antar rumah, pot tanaman, ember, peti, sapu.
//   POHON (3,-3,2) DIPINDAH ke (6,-3,2) — di jalur kamera tracking S6 Part 2.
// - PETA GOT (kertas di tanah, MAP_HOME), JARING SEROK (disandarkan di
//   beranda, latar), BENDA TARIKAN (sepatu / bola / layang-layang — posisi
//   istirahat Part 1, terlihat sejak f0), SPANDUK LAMA "HARTONO FOR
//   NEIGHBORHOOD HEAD" (di tangan Raka S1-S5, disandarkan S6-S8).
// - BARU Part 2: 3 EMBER plastik warna-warni + 2 SIKAT gosok + PALU cakar +
//   SPANDUK BARU "KEEP OUR DRAIN CLEAN" (S8) + TUMPUKAN LUMPUR di tepi got
//   (S6-S8) + DAUN beterbangan (S4) + ALIRAN air deras di got (S7-S8).
//   WARGA v2 = kartu stickman 2.98D di cast.ts (bukan figur 3D).
// Anti-flicker: bidang lantai/dinding berjarak 0,05-0,1 m, tidak koplanar.
// BLOOM: sumber cahaya HARUS HDR (warna > 1,0) — lampu beranda
// (2.0,1.1,0.35), kilat ditangani world.ts (boost sun + hemi).
import * as THREE from "three";
import { lam, Kit, Ray } from "./build";
import { rng, ctex, rep, planks } from "./paint";

export type DrainSet = {
  streetGroup: THREE.Group; housesGroup: THREE.Group; drainGroup: THREE.Group;
  waterGroup: THREE.Group; propsGroup: THREE.Group;
  mapMesh: THREE.Mesh; mapGroup: THREE.Group;
  netGroup: THREE.Group; netHoop: THREE.Mesh;
  shoeGroup: THREE.Group; ballGroup: THREE.Group; kiteGroup: THREE.Group;
  bannerGroup: THREE.Group; bannerCloth: THREE.Mesh;
  newBannerGroup: THREE.Group; newBannerCloth: THREE.Mesh;
  bucketGroups: THREE.Group[]; brushHandGroup: THREE.Group; brushLongGroup: THREE.Group;
  hammerGroup: THREE.Group; mudPileGroup: THREE.Group; flowGroup: THREE.Group;
  foamGroup: THREE.Group; leavesGroup: THREE.Group; grateLiftGroup: THREE.Group;
  lampCores: THREE.Mesh[]; lampGroups: THREE.Group[];
  treesGroup: THREE.Group; wiresGroup: THREE.Group;
  floodMat: THREE.MeshBasicMaterial; drainWaterMat: THREE.MeshBasicMaterial;
};
export type RandomSet = DrainSet;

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

/** Aspal basah: abu gelap + bercak genangan + retak halus. */
const asphaltTex = () => ctex("drAsphalt", 512, 512, (g, r) => {
  g.fillStyle = "#3a3a3e"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 300; i++) {
    g.fillStyle = ["#2e2e32", "#46464a", "#52525a", "#28282c"][Math.floor(r() * 4)];
    g.globalAlpha = 0.2 + r() * 0.4;
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 4 + r() * 22, 3 + r() * 14, r() * Math.PI, 0, Math.PI * 2); g.fill();
  }
  // genangan mengkilap (lebih terang, pantul langit mendung)
  g.globalAlpha = 1;
  for (let i = 0; i < 26; i++) {
    g.fillStyle = "#5a6068";
    g.globalAlpha = 0.25 + r() * 0.3;
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 14 + r() * 46, 8 + r() * 22, r() * Math.PI, 0, Math.PI * 2); g.fill();
  }
  g.globalAlpha = 1;
});
/** Beton got: abu-abu + lumut hijau di tepi bawah + noda lumpur. */
const concreteTex = () => ctex("drConcrete", 512, 512, (g, r) => {
  g.fillStyle = "#8a8578"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 220; i++) {
    g.fillStyle = ["#7a7568", "#9a9588", "#6e6a5e", "#a8a294"][Math.floor(r() * 4)];
    g.globalAlpha = 0.2 + r() * 0.4;
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 5 + r() * 26, 4 + r() * 16, r() * Math.PI, 0, Math.PI * 2); g.fill();
  }
  // lumut hijau di bawah
  g.globalAlpha = 1;
  for (let i = 0; i < 40; i++) {
    g.fillStyle = "#5a6e3a";
    g.globalAlpha = 0.3 + r() * 0.4;
    g.beginPath(); g.ellipse(r() * 512, 430 + r() * 82, 10 + r() * 30, 6 + r() * 12, r() * Math.PI, 0, Math.PI * 2); g.fill();
  }
  g.globalAlpha = 1;
});
/** Air banjir keruh: cokelat lumpur + riak + pantul langit.
 *  PERBAIKAN 8 Des ~03:15 WIB (gate f50: air terbaca lantai kayu): elips
 *  besar (8-42 px) di-stretch 7,4x oleh plane 46x6,2 m jadi guratan kayu.
 *  Sekarang bercak KECIL (3-16 px) + repeat 7x (rep, di buildDrain) supaya
 *  1 tile = 6,2 m persegi — bentuk riak utuh, bukan guratan. */
const floodTex = () => ctex("drFlood", 512, 512, (g, r) => {
  g.fillStyle = "#6a5a3e"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 260; i++) {
    g.fillStyle = ["#7a6a4a", "#5a4a32", "#8a7a58", "#4a3e2e"][Math.floor(r() * 4)];
    g.globalAlpha = 0.18 + r() * 0.3;
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 3 + r() * 13, 2 + r() * 8, r() * Math.PI, 0, Math.PI * 2); g.fill();
  }
  // pantul langit (kilau abu-abu kebiruan, tipis — air, bukan kayu)
  for (let i = 0; i < 26; i++) {
    g.fillStyle = "#a8b0b8"; g.globalAlpha = 0.1 + r() * 0.18;
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 6 + r() * 20, 3 + r() * 7, r() * Math.PI, 0, Math.PI * 2); g.fill();
  }
  // riak hujan (lingkaran tipis)
  g.globalAlpha = 1; g.strokeStyle = "#a89a7a";
  for (let i = 0; i < 60; i++) {
    g.globalAlpha = 0.12 + r() * 0.25; g.lineWidth = 1 + r() * 1.2;
    g.beginPath(); g.arc(r() * 512, r() * 512, 2 + r() * 9, 0, Math.PI * 2); g.stroke();
  }
  g.globalAlpha = 1;
});
/** Peta got: kertas krem + garis got biru + tanda X merah + panah. */
const mapTex = () => ctex("drMap", 512, 384, (g) => {
  g.fillStyle = "#f2e8c8"; g.fillRect(0, 0, 512, 384);
  g.strokeStyle = "#8a7a5a"; g.lineWidth = 3; g.strokeRect(8, 8, 496, 368);
  // garis got (biru) — denah gang
  g.strokeStyle = "#2a5a8a"; g.lineWidth = 10; g.lineCap = "round";
  g.beginPath(); g.moveTo(40, 300); g.lineTo(472, 300); g.stroke();
  g.beginPath(); g.moveTo(40, 300); g.lineTo(40, 80); g.stroke();
  g.beginPath(); g.moveTo(472, 300); g.lineTo(472, 80); g.stroke();
  // rumah-rumah (kotak kecil)
  g.strokeStyle = "#5a4a3a"; g.lineWidth = 3;
  for (let i = 0; i < 6; i++) { g.strokeRect(60 + i * 70, 320, 44, 34); g.strokeRect(60 + i * 70, 30, 44, 34); }
  // X merah = titik sumbatan
  g.strokeStyle = "#c0392b"; g.lineWidth = 12;
  g.beginPath(); g.moveTo(230, 270); g.lineTo(290, 330); g.moveTo(290, 270); g.lineTo(230, 330); g.stroke();
  // panah aliran
  g.fillStyle = "#2a5a8a"; g.font = "bold 44px sans-serif";
  g.fillText("→", 330, 315); g.fillText("→", 150, 315);
});
/** Spanduk kuning: kain + teks besar biru tua — DIEGETIK, harus terbaca 1 dtk. */
const bannerTex = () => ctex("drBanner", 1024, 512, (g) => {
  g.fillStyle = "#f2c230"; g.fillRect(0, 0, 1024, 512);
  // tepi kain (jahitan)
  g.strokeStyle = "#c89a1a"; g.lineWidth = 10; g.strokeRect(14, 14, 996, 484);
  // garis dekoratif
  g.fillStyle = "#1f3a5f"; g.fillRect(40, 40, 944, 10); g.fillRect(40, 462, 944, 10);
  // teks utama — besar, tebal, kontras tinggi
  g.fillStyle = "#1f3a5f"; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = "900 120px sans-serif";
  g.fillText("HARTONO", 512, 190);
  g.font = "900 56px sans-serif";
  g.fillText("FOR NEIGHBORHOOD HEAD", 512, 320);
  g.font = "700 52px sans-serif";
  g.fillText("★ VOTE ★", 512, 420);
});
/** Spanduk BARU (S8): kain BERSIH putih-krem + teks hijau tua — DIEGETIK,
 *  harus terbaca 1 dtk, tidak mirror, tidak terpotong. Font 56px (pelajaran
 *  Part 1: 84px terpotong di tekstur 1024px). */
const newBannerTex = () => ctex("drNewBanner", 1024, 512, (g) => {
  g.fillStyle = "#f7f5ef"; g.fillRect(0, 0, 1024, 512);
  // tepi kain (jahitan hijau)
  g.strokeStyle = "#2e7d32"; g.lineWidth = 10; g.strokeRect(14, 14, 996, 484);
  // garis dekoratif
  g.fillStyle = "#2e7d32"; g.fillRect(40, 40, 944, 10); g.fillRect(40, 462, 944, 10);
  // teks utama — besar, tebal, kontras tinggi
  g.fillStyle = "#1b5e20"; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = "900 120px sans-serif";
  g.fillText("KEEP OUR", 512, 190);
  g.font = "900 56px sans-serif";
  g.fillText("DRAIN CLEAN", 512, 320);
  g.font = "700 52px sans-serif";
  g.fillText("★ NO LITTER ★", 512, 420);
});
/** Jaring serok: kantong mesh HITAM (foto 03-jaring.jpg) — grid diamond,
 *  latar TRANSPARAN (celah jaring tembus pandang). Dipakai sebagai map +
 *  alphaTest di cone kantong — bukan cone pucat tembus pandang. */
const netTex = () => ctex("drNetMesh", 256, 256, (g) => {
  g.clearRect(0, 0, 256, 256);
  g.strokeStyle = "#14100e"; g.lineWidth = 5; g.lineCap = "round";
  for (let i = -8; i <= 16; i++) {
    const x = i * 32;
    g.beginPath(); g.moveTo(x, -10); g.lineTo(x + 276, 266); g.stroke();
    g.beginPath(); g.moveTo(x, -10); g.lineTo(x - 276, 266); g.stroke();
  }
});

export const buildDrain = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []): DrainSet => {
  const r = rng(7);
  void kit; void rays; void r;
  // ---- materials (keys prefixed "dr") ----
  const asphaltM = lam("drAsphalt", () => ({ map: asphaltTex() }));
  const concreteM = lam("drConcrete", () => ({ map: concreteTex() }));
  const sidewalkM = lam("drSidewalk", () => ({ color: "#9a958a" }));
  const floodM = new THREE.MeshBasicMaterial({ map: rep(floodTex(), 7, 1), transparent: true, opacity: 0.6, depthWrite: false });
  const drainWaterM = new THREE.MeshBasicMaterial({ map: rep(floodTex(), 7, 1), transparent: true, opacity: 0.92, depthWrite: false });
  const grateM = lam("drGrate", () => ({ color: "#3a3f45" }));
  const woodM = lam("drWood", () => ({ map: planks() }));
  const woodDarkM = lam("drWoodDark", () => ({ color: "#5D4037" }));
  const leafM = lam("drLeaf", () => ({ color: "#2E7D32" }));
  const leafM2 = lam("drLeaf2", () => ({ color: "#388E3C" }));
  const trunkM = lam("drTrunk", () => ({ color: "#4E342E" }));
  const wireM = lam("drWire", () => ({ color: "#37474F" }));
  const potM = lam("drPot", () => ({ color: "#B65C3A" }));
  const bucketM = lam("drBucket", () => ({ color: "#2E6B8A" }));
  const crateM = lam("drCrate", () => ({ color: "#8D6E63" }));
  const paperM = lam("drPaper", () => ({ map: mapTex() }));
  const shoeM = lam("drShoe", () => ({ color: "#6D4C41" }));
  const shoeSoleM = lam("drShoeSole", () => ({ color: "#3E2723" }));
  const ballM = lam("drBall", () => ({ color: "#C62828" }));
  const ballWhiteM = lam("drBallWhite", () => ({ color: "#F5F5F5" }));
  const kiteM = lam("drKite", () => ({ color: "#E65100", side: THREE.DoubleSide }));
  const kiteM2 = lam("drKite2", () => ({ color: "#1565C0", side: THREE.DoubleSide }));
  const bannerM = lam("drBanner", () => ({ map: bannerTex(), side: THREE.DoubleSide }));
  const poleM = lam("drPole", () => ({ color: "#6D4C41" }));
  // Rangka jaring LOGAM (foto 03: rangka lingkaran logam) — PBR metal.
  const netM = new THREE.MeshStandardMaterial({ color: "#9aa0a8", metalness: 0.85, roughness: 0.35 });
  // Kantong jaring HITAM mesh (foto 03) — map grid diamond + alphaTest
  // (celah tembus pandang), DoubleSide. Bukan cone pucat opacity 0,5.
  const netMeshM = new THREE.MeshLambertMaterial({ map: netTex(), transparent: true, alphaTest: 0.15, side: THREE.DoubleSide });
  // Bambu rangka layang-layang + tepi kertas peta.
  const bambooM = lam("drBamboo", () => ({ color: "#C8A15A" }));
  const paperEdgeM = lam("drPaperEdge", () => ({ color: "#E8E0C8" }));
  // HDR light sources (bloom threshold 1,0)
  const lampM = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.0, 1.1, 0.35) });

  const streetGroup = new THREE.Group();
  const housesGroup = new THREE.Group();
  const drainGroup = new THREE.Group();
  const waterGroup = new THREE.Group();
  const propsGroup = new THREE.Group();
  const treesGroup = new THREE.Group();
  const wiresGroup = new THREE.Group();
  const grateLiftGroup = new THREE.Group(); // grate x 3 — diangkat Hartono S7
  root.add(streetGroup, housesGroup, drainGroup, waterGroup, propsGroup, treesGroup, wiresGroup);

  // ================= JALAN + TROTOAR =================
  {
    const road = new THREE.Mesh(new THREE.PlaneGeometry(46, 5), asphaltM);
    road.rotation.x = -Math.PI / 2; road.position.set(0, 0, 0); road.receiveShadow = true;
    streetGroup.add(road);
    // garis tengah putus-putus — CAT JALAN PUDAR (bukan papan):
    // GATE f1300 Part 2: dash v1 (1,4 m, kuning cerah #8a7a1e) terbaca papan
    // kuning acak di tengah frame bawah. Akar: terlalu cerah + terlalu
    // panjang untuk cat jalan yang sudah pudar di bawah genangan. v2: lebih
    // gelap (#5f5518), lebih pendek (1,0 m), lebih sempit (0,09 m).
    const lineM = lam("drLine", () => ({ color: "#5f5518" }));
    for (let x = -21; x <= 21; x += 3) streetGroup.add(box(lineM, 1.0, 0.01, 0.09, x, 0.01, 0));
    // trotoar utara + selatan
    const walkN = new THREE.Mesh(new THREE.PlaneGeometry(46, 3.5), sidewalkM);
    walkN.rotation.x = -Math.PI / 2; walkN.position.set(0, 0.06, -4.25); walkN.receiveShadow = true;
    const walkS = new THREE.Mesh(new THREE.PlaneGeometry(46, 2.55), sidewalkM);
    walkS.rotation.x = -Math.PI / 2; walkS.position.set(0, 0.06, 4.72); walkS.receiveShadow = true;
    streetGroup.add(walkN, walkS);
    // tanah dasar di bawah rumah (rumput tipis di tepi)
    const base = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), lam("drBase", () => ({ color: "#5a6e3a" })));
    base.rotation.x = -Math.PI / 2; base.position.set(0, -0.05, 0); base.receiveShadow = true;
    streetGroup.add(base);
  }

  // ================= AIR BANJIR (jalan + got) =================
  {
    // GENANGAN SURUT (Part 2): air tinggal tipis y 0,03 (Part 1: 0,12 sebetis).
    const flood = new THREE.Mesh(new THREE.PlaneGeometry(46, 6.2), floodM);
    flood.rotation.x = -Math.PI / 2; flood.position.set(0, 0.03, 0.45); flood.receiveShadow = true;
    waterGroup.add(flood);
    const dw = new THREE.Mesh(new THREE.PlaneGeometry(46, 0.9), drainWaterM);
    dw.rotation.x = -Math.PI / 2; dw.position.set(0, 0.05, 3.0); dw.receiveShadow = true;
    waterGroup.add(dw);
  }

  // ================= GOT BETON TERBUKA =================
  {
    // lantai got
    drainGroup.add(box(concreteM, 46, 0.1, 0.9, 0, -0.45, 3.0));
    // dinding got (utara + selatan) — atas dinding y 0,15 (15 cm di atas jalan)
    drainGroup.add(box(concreteM, 46, 0.6, 0.12, 0, -0.15, 2.55));
    drainGroup.add(box(concreteM, 46, 0.6, 0.12, 0, -0.15, 3.45));
    // grate besi tiap 3 m — SATU HILANG di x 0,5 (lubang tarikan Raka).
    // Grate x 3 = GRUP TERPISAH (grateLiftGroup) supaya Hartono bisa
    // MENGANGKATNYA di S7 (kata "lifted" f1454) — bukan bagian drainGroup.
    for (let i = 0; i < 4; i++) {
      grateLiftGroup.add(box(grateM, 0.08, 0.04, 0.86, -0.36 + i * 0.24, 0, 0));
    }
    grateLiftGroup.add(box(grateM, 1.1, 0.04, 0.08, 0, 0, -0.38));
    grateLiftGroup.add(box(grateM, 1.1, 0.04, 0.08, 0, 0, 0.38));
    grateLiftGroup.position.set(3, 0.16, 3.0);
    drainGroup.add(grateLiftGroup);
    for (let x = -21; x <= 21; x += 3) {
      if (Math.abs(x - 0.5) < 1.6) continue; // lubang terbuka
      if (x === 3) continue; // grate x 3 di grup terpisah (bisa diangkat)
      for (let i = 0; i < 4; i++) {
        drainGroup.add(box(grateM, 0.08, 0.04, 0.86, x - 0.36 + i * 0.24, 0.16, 3.0));
      }
      drainGroup.add(box(grateM, 1.1, 0.04, 0.08, x, 0.16, 2.62));
      drainGroup.add(box(grateM, 1.1, 0.04, 0.08, x, 0.16, 3.38));
    }
    // lumpur + daun di dalam got (tumpukan di dekat lubang)
    const mudM = lam("drMud", () => ({ color: "#4a3e2e" }));
    for (let i = 0; i < 12; i++) {
      const x = -1.5 + (i % 6) * 0.7, z = 2.8 + (i % 3) * 0.2;
      drainGroup.add(sph(mudM, 0.12 + (i % 3) * 0.04, x, -0.3, z, 1, 0.5, 1));
    }
    for (let i = 0; i < 20; i++) {
      drainGroup.add(sph(leafM2, 0.05, -2 + (i % 10) * 0.5, -0.2, 2.75 + (i % 4) * 0.15, 1, 0.3, 1));
    }
  }

  // ================= RUMAH (2 baris, beranda menghadap jalan) =================
  const wallCols = ["#E8DCC8", "#D9C6A8", "#C8D4C0", "#E0C8C0", "#C8CCD8", "#E8D8B0"];
  const roofCols = ["#A84A2F", "#7A3B2E", "#5A4A3A", "#8A5A3B"];
  const lampCores: THREE.Mesh[] = [];
  const lampGroups: THREE.Group[] = [];
  const buildHouse = (x: number, z: number, faceSouth: boolean, ci: number) => {
    const g = new THREE.Group();
    const w = 5.2 + (ci % 3) * 0.4, d = 3.4, h = 3.1 + (ci % 2) * 0.3;
    const wallM = lam(`drWall${ci}`, () => ({ color: wallCols[ci % wallCols.length] }));
    const roofM = lam(`drRoof${ci}`, () => ({ color: roofCols[ci % roofCols.length] }));
    // dinding utama
    g.add(box(wallM, w, h, d, 0, h / 2, 0));
    // atap pelana: 2 pelat miring + bubungan
    const roofSlab = (sx: number) => {
      const m = box(roofM, w + 0.7, 0.12, 2.3, 0, h + 0.55, sx * 0.95);
      m.rotation.x = sx * 0.6;
      return m;
    };
    g.add(roofSlab(1), roofSlab(-1));
    g.add(box(roofM, w + 0.7, 0.14, 0.3, 0, h + 1.05, 0));
    // pintu (menghadap jalan) + jendela 2x (emissive hangat)
    // fz = sisi depan: rumah utara (faceSouth) depannya +z (ke jalan);
    // rumah selatan depannya -z (ke jalan).
    const doorM = lam(`drDoor${ci}`, () => ({ color: "#5D4037" }));
    const winM = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.0, 0.45) });
    const fz = faceSouth ? d / 2 : -d / 2; // sisi depan (menghadap jalan)
    const door = box(doorM, 0.9, 2.0, 0.08, -1.2, 1.0, fz + (faceSouth ? 0.03 : -0.03));
    g.add(door);
    for (const wx of [0.6, 1.9]) {
      const win = box(winM, 0.9, 1.0, 0.06, wx, 1.7, fz + (faceSouth ? 0.03 : -0.03));
      win.castShadow = false;
      g.add(win);
      // kusen jendela
      g.add(box(woodDarkM, 1.0, 0.08, 0.1, wx, 2.25, fz + (faceSouth ? 0.04 : -0.04)));
      g.add(box(woodDarkM, 1.0, 0.08, 0.1, wx, 1.15, fz + (faceSouth ? 0.04 : -0.04)));
    }
    // beranda: pelat + 2 tiang + atap kecil + lampu HDR (di sisi jalan)
    const porchZ = fz + (faceSouth ? 0.9 : -0.9);
    g.add(box(concreteM, w * 0.8, 0.14, 1.8, 0, 0.22, porchZ));
    // ANTI-MELAYANG (Kondo 8 Des ~06:12 WIB): fondasi di bawah pelat beranda
    // (pelat bawah y 0,15, trotoar y 0,06 — v1 ada celah 9 cm di bawah pelat).
    g.add(box(concreteM, w * 0.8, 0.15, 1.8, 0, 0.075, porchZ));
    for (const px of [-w * 0.32, w * 0.32]) {
      g.add(cyl(woodDarkM, 0.07, 0.07, 2.4, px, 1.35, porchZ + (faceSouth ? 0.7 : -0.7), 8));
    }
    g.add(box(roofM, w * 0.8 + 0.3, 0.1, 2.0, 0, 2.55, porchZ));
    // lampu beranda HDR (bloom) — di tiang kanan beranda
    const lampG = new THREE.Group();
    const core = sph(lampM, 0.12, w * 0.32, 2.3, porchZ + (faceSouth ? 0.7 : -0.7), 1, 1.3, 1);
    core.castShadow = false;
    lampG.add(core);
    lampG.add(cyl(woodDarkM, 0.03, 0.03, 0.3, w * 0.32, 2.45, porchZ + (faceSouth ? 0.7 : -0.7), 6));
    lampCores.push(core); lampGroups.push(lampG);
    g.add(lampG);
    // pot tanaman di beranda
    for (const px of [-1.9, 1.9]) {
      g.add(cyl(potM, 0.22, 0.16, 0.3, px, 0.44, porchZ));
      g.add(sph(leafM, 0.28, px, 0.75, porchZ, 1, 0.8, 1));
    }
    g.position.set(x, 0, z);
    housesGroup.add(g);
    return g;
  };
  // utara: menghadap selatan (jalan); selatan: menghadap utara (jalan)
  const houseXs = [-18, -12, -6, 0, 6, 12, 18];
  houseXs.forEach((x, i) => buildHouse(x, -7.7, true, i));
  houseXs.forEach((x, i) => buildHouse(x, 7.7, false, i + 3));

  // ================= POHON (tajuk bulat berlapis — standar es puter) =================
  // POHON (3,-3,2) DIPINDAH ke (6,-3,2) — pohon lama tepat di jalur kamera
  // tracking S6 Part 2 (x -1,5 -> 2,5, z -3,6): kanopi menutup frame.
  for (const [x, z, s] of [[-15, -3.2, 1.1], [-9, 5.6, 0.9], [-3, 5.6, 1.2], [6, -3.2, 1.0], [9, -3.2, 1.1], [15, 5.6, 0.9], [19, -3.2, 1.0]] as [number, number, number][]) {
    treesGroup.add(cyl(trunkM, 0.14 * s, 0.2 * s, 2.2 * s, x, 1.1 * s, z, 10));
    treesGroup.add(sph(leafM, 1.1 * s, x, 2.7 * s, z, 1, 0.85, 1));
    treesGroup.add(sph(leafM2, 0.8 * s, x + 0.6 * s, 2.3 * s, z + 0.2, 1, 0.8, 1));
    treesGroup.add(sph(leafM, 0.7 * s, x - 0.6 * s, 2.4 * s, z - 0.2, 1, 0.8, 1));
    treesGroup.add(sph(leafM2, 0.55 * s, x, 3.3 * s, z, 1, 0.75, 1));
  }

  // ================= KABEL LISTRIK antar rumah =================
  {
    const wirePts = (x0: number, z0: number, x1: number, z1: number) => {
      const segs = 8;
      for (let i = 0; i < segs; i++) {
        const u0 = i / segs, u1 = (i + 1) / segs;
        const sag = (u: number) => 4.6 - Math.sin(u * Math.PI) * 0.5;
        const p0 = [x0 + (x1 - x0) * u0, sag(u0), z0 + (z1 - z0) * u0];
        const p1 = [x0 + (x1 - x0) * u1, sag(u1), z0 + (z1 - z0) * u1];
        const len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]);
        const m = cyl(wireM, 0.02, 0.02, len, (p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, (p0[2] + p1[2]) / 2, 4);
        m.rotation.z = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]) + Math.PI / 2;
        m.rotation.y = Math.atan2(p1[2] - p0[2], p1[0] - p0[0]);
        m.castShadow = false;
        wiresGroup.add(m);
      }
    };
    wirePts(-18, -7.7, 18, -7.7);
    wirePts(-18, 7.7, 18, 7.7);
    wirePts(-6, -7.7, -6, 7.7); // kabel melintasi gang (di atas jalan)
  }

  // ================= PROPS: ember, peti, sapu, sandal =================
  {
    for (const [x, z] of [[-8, 4.6], [4, 4.6], [-14, -4.4], [11, -4.4]] as [number, number][]) {
      propsGroup.add(cyl(bucketM, 0.22, 0.18, 0.3, x, 0.21, z, 12));
    }
    for (const [x, z] of [[-4, 5.4], [8, 5.4], [14, -4.6]] as [number, number][]) {
      propsGroup.add(box(crateM, 0.6, 0.4, 0.6, x, 0.26, z));
      propsGroup.add(box(crateM, 0.5, 0.3, 0.5, x + 0.1, 0.61, z));
    }
    // sapu bersandar di dinding (2x)
    for (const [x, z, ry] of [[-5.2, -5.9, 0.3], [6.8, 6.4, -0.4]] as [number, number, number][]) {
      const broom = new THREE.Group();
      broom.add(cyl(woodM, 0.03, 0.03, 1.4, 0, 0.7, 0, 6));
      broom.add(box(woodDarkM, 0.3, 0.08, 0.12, 0, 0.05, 0));
      broom.position.set(x, 0.1, z); broom.rotation.z = 0.25; broom.rotation.y = ry;
      propsGroup.add(broom);
    }
    // sandal jepit berpasangan di beranda
    const sandalM = lam("drSandal", () => ({ color: "#1565C0" }));
    for (const [x, z] of [[-5.4, -5.6], [0.8, 6.2], [-11.2, -5.6]] as [number, number][]) {
      propsGroup.add(box(sandalM, 0.12, 0.03, 0.3, x, 0.08, z));
      propsGroup.add(box(sandalM, 0.12, 0.03, 0.3, x + 0.16, 0.08, z));
    }
  }

  // ================= PETA GOT (kertas di tanah) =================
  const mapGroup = new THREE.Group();
  const mapMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.675), paperM);
  mapMesh.rotation.x = -Math.PI / 2; mapMesh.rotation.z = 0.15;
  // ANTI-MELAYANG: kertas di permukaan genangan SURUT (y 0,03) — Part 1 di
  // 0,122 (air sebetis 0,12); Part 2 air surut jadi kertas ikut turun.
  mapMesh.position.set(0, 0.035, 0); mapMesh.receiveShadow = true;
  mapGroup.add(mapMesh);
  // Tebal kertas: peta adalah LEMBAR KERTAS NYATA (bukan kartu tempel) — ada
  // tepi 8 mm di bawah bidang gambar, terlihat dari samping saat close-up.
  const mapEdge = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.675, 0.008), paperEdgeM);
  mapEdge.rotation.x = -Math.PI / 2; mapEdge.rotation.z = 0.15;
  mapEdge.position.set(0, 0.03, 0); mapEdge.castShadow = true; mapEdge.receiveShadow = true;
  mapGroup.add(mapEdge);
  // batu penahan kertas (4 sudut) — menapak genangan surut
  for (const [dx, dz] of [[-0.4, -0.28], [0.4, -0.28], [-0.4, 0.28], [0.4, 0.28]] as [number, number][]) {
    mapGroup.add(sph(lam("drStone", () => ({ color: "#7a7568" })), 0.06, dx, 0.05, dz, 1, 0.6, 1));
  }
  mapGroup.position.set(0.3, 0, 1.2);
  propsGroup.add(mapGroup);

  // ================= JARING SEROK (gagang + hoop + jaring) =================
  const netGroup = new THREE.Group();
  const netHoop = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.03, 8, 24), netM);
  netHoop.castShadow = true;
  const netCone = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.4, 16, 1, true), netMeshM);
  netCone.rotation.x = Math.PI; netCone.position.y = -0.2;
  const netHandle = cyl(woodM, 0.025, 0.025, 1.1, 0, -0.55, 0, 8);
  // Gagang menempel di RIM hoop (x -0,28), bukan menembus tengah hoop.
  netHandle.rotation.z = Math.PI / 2; netHandle.position.set(-0.83, 0, 0);
  netGroup.add(netHoop, netCone, netHandle);
  propsGroup.add(netGroup);

  // ================= BENDA TARIKAN =================
  // sepatu kulit cokelat (sol + badan + tali)
  const shoeGroup = new THREE.Group();
  shoeGroup.add(box(shoeSoleM, 0.34, 0.06, 0.13, 0, 0.03, 0));
  shoeGroup.add(box(shoeM, 0.3, 0.09, 0.12, -0.01, 0.1, 0));
  shoeGroup.add(box(shoeM, 0.12, 0.12, 0.12, 0.1, 0.12, 0));
  for (let i = 0; i < 3; i++) shoeGroup.add(box(shoeSoleM, 0.02, 0.02, 0.13, -0.05 + i * 0.05, 0.15, 0));
  propsGroup.add(shoeGroup);
  // bola merah-putih
  const ballGroup = new THREE.Group();
  const ballCore = sph(ballM, 0.22, 0, 0.22, 0);
  const ballBand = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.03, 8, 24), ballWhiteM);
  ballBand.rotation.x = Math.PI / 2; ballBand.position.y = 0.22; ballBand.castShadow = true;
  ballGroup.add(ballCore, ballBand);
  propsGroup.add(ballGroup);
  // layang-layang diamond — BENDA 3D NYATA (bukan kartu datar): kulit tebal
  // (Extrude 20 mm) + rangka bambu (tulang punggung + palang) + pita timbul
  // + tali ekor + 3 simpul. Rangka terlihat dari atas saat layang tergeletak.
  const kiteGroup = new THREE.Group();
  const kiteShape = new THREE.Shape();
  kiteShape.moveTo(0, 0.45); kiteShape.lineTo(0.3, 0); kiteShape.lineTo(0, -0.35); kiteShape.lineTo(-0.3, 0); kiteShape.closePath();
  const kiteGeo = new THREE.ExtrudeGeometry(kiteShape, { depth: 0.02, bevelEnabled: false });
  const kiteMesh = new THREE.Mesh(kiteGeo, kiteM);
  kiteMesh.castShadow = true;
  // rangka bambu: tulang punggung (vertikal) + palang (horizontal)
  const kiteSpine = cyl(bambooM, 0.012, 0.012, 0.8, 0, 0.05, 0.024, 6);
  const kiteBar = cyl(bambooM, 0.012, 0.012, 0.6, 0, 0, 0.024, 6);
  kiteBar.rotation.z = Math.PI / 2;
  // pita biru timbul (bukan cat datar)
  const kiteStripe = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.08, 0.006), kiteM2);
  kiteStripe.position.set(0, 0.05, 0.024); kiteStripe.castShadow = true;
  kiteGroup.add(kiteMesh, kiteSpine, kiteBar, kiteStripe);
  // tali ekor + 3 simpul pita
  const kiteString = cyl(kiteM2, 0.008, 0.008, 0.34, 0, -0.52, 0.005, 6);
  kiteGroup.add(kiteString);
  for (let i = 0; i < 3; i++) {
    const tail = sph(kiteM2, 0.04, 0, -0.45 - i * 0.12, 0.005);
    kiteGroup.add(tail);
  }
  propsGroup.add(kiteGroup);

  // ================= SPANDUK (naik dari got di S9) =================
  const bannerGroup = new THREE.Group();
  const bannerCloth = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.9), bannerM);
  bannerCloth.castShadow = true;
  bannerGroup.add(bannerCloth);
  // sisi balik: kain kedua diputar 180 derajat agar tulisan terbaca BENAR dari utara
  // (kamera S9 di utara; satu bidang DoubleSide saja menampilkan teks terbalik).
  const bannerClothBack = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.9), bannerM);
  bannerClothBack.rotation.y = Math.PI;
  bannerClothBack.position.z = -0.012;
  bannerClothBack.castShadow = true;
  bannerGroup.add(bannerClothBack);
  // tiang bambu di kedua ujung spanduk (ikut naik; Raka memegang tiang timur)
  // Tiang 1,1 m, tengah y -0,2 (span -0,75..0,35 relatif): saat spanduk
  // dipegang di y 0,72, ujung bawah tiang di y ~0,0 = menapak tanah (bukan
  // melayang, bukan masuk jauh ke tanah); saat disandarkan (y 0,75, rotX
  // -0,22) ujung bawah ~0,02 = menapak. Part 1 pakai 1,5 m / tengah -0,25
  // (ujung bawah masuk got — benar untuk S9 Part 1, salah untuk Part 2).
  bannerGroup.add(cyl(poleM, 0.03, 0.03, 1.1, -0.95, -0.2, 0, 8));
  bannerGroup.add(cyl(poleM, 0.03, 0.03, 1.1, 0.95, -0.2, 0, 8));
  bannerGroup.position.set(0.5, -0.5, 2.7);
  propsGroup.add(bannerGroup);

  // ================= SPANDUK BARU (S8 — "KEEP OUR DRAIN CLEAN") =================
  // Kain BERSIH, teks hijau 56px, 2 sisi (belakang diputar 180 derajat supaya
  // terbaca benar dari utara — pelajaran Part 1: satu bidang DoubleSide saja
  // menampilkan teks terbalik). Tiang kayu di kedua ujung, dari tanah (y 0)
  // sampai y 2,6 — spanduk tergantung di atas got (pusat y 2,0, z 3,0).
  const newBannerGroup = new THREE.Group();
  const newBannerM = lam("drNewBanner", () => ({ map: newBannerTex(), side: THREE.DoubleSide }));
  const newBannerCloth = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.9), newBannerM);
  newBannerCloth.castShadow = true;
  newBannerGroup.add(newBannerCloth);
  const newBannerClothBack = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.9), newBannerM);
  newBannerClothBack.rotation.y = Math.PI;
  newBannerClothBack.position.z = -0.012;
  newBannerClothBack.castShadow = true;
  newBannerGroup.add(newBannerClothBack);
  // tiang kayu (menapak tanah, ujung bawah y 0 — ANTI-MELAYANG)
  newBannerGroup.add(cyl(poleM, 0.035, 0.035, 2.6, -0.95, -0.7, 0, 8));
  newBannerGroup.add(cyl(poleM, 0.035, 0.035, 2.6, 0.95, -0.7, 0, 8));
  // paku di keempat sudut kain (batang silinder + kepala datar)
  const nailM = new THREE.MeshStandardMaterial({ color: "#c0c4c8", metalness: 0.9, roughness: 0.3 });
  for (const [nx, ny] of [[-0.85, 0.4], [0.85, 0.4], [-0.85, -0.4], [0.85, -0.4]] as [number, number][]) {
    const nail = cyl(nailM, 0.012, 0.012, 0.03, nx, ny, 0.02, 6);
    nail.rotation.x = Math.PI / 2;
    newBannerGroup.add(nail);
  }
  newBannerGroup.position.set(0.5, 2.0, 3.0);
  propsGroup.add(newBannerGroup);

  // ================= EMBER PLASTIK (3, warna-warni — foto 06) =================
  // Ember plastik bulat, dinding miring (atas lebih lebar dari bawah), bibir
  // atas tebal, gagang plastik melengkung di atas (menempel di rim, bukan
  // melayang), dasar datar stabil. Tanpa tutup, berisi air/lumpur.
  const makeBucket = (color: string) => {
    const g = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0 });
    // badan miring: atas r 0,24, bawah r 0,18, tinggi 0,32
    g.add(cyl(mat, 0.24, 0.18, 0.32, 0, 0.16, 0, 20));
    // bibir atas tebal (torus)
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.018, 8, 24), mat);
    rim.rotation.x = Math.PI / 2; rim.position.y = 0.32; rim.castShadow = true;
    g.add(rim);
    // gagang melengkung di atas (setengah torus, ujung menempel di rim)
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.014, 6, 16, Math.PI), mat);
    handle.position.y = 0.32; handle.castShadow = true;
    g.add(handle);
    return g;
  };
  const bucketGroups: THREE.Group[] = [];
  const bucketCols = ["#2563eb", "#dc2626", "#16a34a"]; // biru, merah, hijau
  const bucketPos: [number, number, number][] = [[-2.2, 0, 2.6], [2.8, 0, 2.6], [3.6, 0, 2.2]];
  bucketCols.forEach((c, i) => {
    const b = makeBucket(c);
    // isi: air/lumpur di dalam ember (cakram di y 0,26)
    const fillM = lam(`drBucketFill${i}`, () => ({ color: i === 0 ? "#4a3e2e" : "#5a6a7a" }));
    b.add(cyl(fillM, 0.21, 0.21, 0.02, 0, 0.26, 0, 16));
    b.position.set(...bucketPos[i]);
    bucketGroups.push(b);
    propsGroup.add(b);
  });

  // ================= SIKAT GOSOK (2 — foto 07) =================
  // Sikat genggam: blok kayu/plastik + BULU SIKAT KELIHATAN (pad bulu +
  // serat tipis, bukan blok polos) + gagang pendek menyatu. Sikat gagang
  // panjang: kepala sama + gagang kayu 0,9 m.
  const makeBrushHead = () => {
    const g = new THREE.Group();
    const blockM = lam("drBrushBlock", () => ({ color: "#8D6E63" }));
    g.add(box(blockM, 0.2, 0.06, 0.09, 0, 0.03, 0));
    // bulu sikat: pad krem + 5 baris serat tipis (terlihat dari dekat)
    const bristleM = lam("drBristle", () => ({ color: "#e8dcc0" }));
    g.add(box(bristleM, 0.18, 0.04, 0.08, 0, -0.02, 0));
    for (let i = 0; i < 5; i++) {
      g.add(box(bristleM, 0.18, 0.03, 0.008, 0, -0.05, -0.032 + i * 0.016));
    }
    return g;
  };
  const brushHandGroup = new THREE.Group();
  brushHandGroup.add(makeBrushHead());
  // gagang pendek menyatu dengan blok
  brushHandGroup.add(box(lam("drBrushHandle", () => ({ color: "#6D4C41" })), 0.08, 0.04, 0.16, 0, 0.05, -0.1));
  propsGroup.add(brushHandGroup);
  const brushLongGroup = new THREE.Group();
  brushLongGroup.add(makeBrushHead());
  // gagang panjang 0,9 m (kayu) — Tommy menyikat dari posisi berdiri
  const longHandle = cyl(woodM, 0.02, 0.02, 0.9, 0, 0.06, -0.48, 8);
  longHandle.rotation.x = Math.PI / 2 - 0.15;
  brushLongGroup.add(longHandle);
  propsGroup.add(brushLongGroup);

  // ================= PALU CAKAR (foto 08) =================
  // Kepala baja (sisi pukul datar + cakar V melengkung di belakang) + gagang
  // kayu lurus ~30 cm, kepala menempel kuat di ujung gagang.
  const hammerGroup = new THREE.Group();
  const steelM = new THREE.MeshStandardMaterial({ color: "#9aa0a8", metalness: 0.85, roughness: 0.35 });
  const hammerHead = box(steelM, 0.13, 0.045, 0.045, 0, 0.15, 0);
  hammerGroup.add(hammerHead);
  // cakar V: dua bilah miring di belakang kepala
  const clawL = box(steelM, 0.07, 0.02, 0.03, -0.09, 0.15, 0.015);
  clawL.rotation.z = 0.5;
  const clawR = box(steelM, 0.07, 0.02, 0.03, -0.09, 0.15, -0.015);
  clawR.rotation.z = 0.5;
  hammerGroup.add(clawL, clawR);
  // gagang kayu 30 cm (dari kepala ke bawah)
  hammerGroup.add(cyl(woodM, 0.016, 0.018, 0.3, 0, 0, 0, 8));
  propsGroup.add(hammerGroup);

  // ================= TUMPUKAN LUMPUR di tepi got (S6-S8) =================
  // Gumpalan tidak beraturan, cokelat gelap basah — lumpur yang diangkut
  // dari got, menumpuk di tepi selatan got. Skala dianimasikan world.ts
  // (tumbuh selama S6, penuh di S7-S8).
  const mudPileGroup = new THREE.Group();
  const mudPileM = lam("drMudPile", () => ({ color: "#4a3e2e" }));
  const mudPileM2 = lam("drMudPile2", () => ({ color: "#5a4a32" }));
  for (let i = 0; i < 9; i++) {
    const mx = (i % 3 - 1) * 0.22, mz = (Math.floor(i / 3) - 1) * 0.16;
    mudPileGroup.add(sph(i % 2 ? mudPileM : mudPileM2, 0.14 + (i % 3) * 0.05, mx, 0.08 + (i % 2) * 0.06, mz, 1, 0.55, 1));
  }
  mudPileGroup.position.set(-2.0, 0, 3.7);
  propsGroup.add(mudPileGroup);

  // ================= ALIRAN AIR DERAS di got (S7-S8) =================
  // Garis alir putih (streak di permukaan air got) + buih (bola putih
  // di dekat grate). Dianimasikan world.ts (bergerak +x, opacity naik
  // saat flowAt naik).
  // PERBAIKAN S7 RONDE 2 (GATE f1550/f1600): streak v2 (0,6 x 0,05 x 0,14,
  // y 0,16) dari kamera rendah az 160 nyaris edge-on — hanya 1 streak tipis
  // terlihat. Akar: diperbesar (0,9 x 0,09 x 0,2, y 0,13, tetap DI DALAM
  // saluran got z 2,55-3,45, bukan di tanah) + opacity naik (world.ts) +
  // 4 streak "rush" TETAP di mulut got (x 1,6-4,0, y 0,22, 0,7 x 0,14 x
  // 0,22 — air menyembur saat grate terangkat) + buih diperbesar & ditambah
  // di mulut got (di bawah).
  const flowGroup = new THREE.Group();
  const flowM = new THREE.MeshBasicMaterial({ color: "#eaf6ff", transparent: true, opacity: 0.85, depthWrite: false });
  for (let i = 0; i < 10; i++) {
    const streak = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.09, 0.2), flowM);
    streak.position.set(-10 + i * 2.2, 0.13, 3.0 + (i % 3 - 1) * 0.22);
    streak.castShadow = false;
    flowGroup.add(streak);
  }
  // Streak "rush" tetap di mulut got (grate x 3) — userData.fixed supaya
  // world.ts tidak menggesernya mengikuti aliran (hanya goyang kecil).
  // RONDE 2b (GATE f1550): rush v1 (0,7 x 0,14 x 0,22, y 0,22) masih kalah
  // dengan bidang air — diperbesar (0,8 x 0,18 x 0,24, y 0,24, puncak 0,33:
  // air MENYEMBUR di atas bibir got saat grate terangkat) + 3 bola cipratan
  // di mulut got (di bawah, foamGroup).
  for (let i = 0; i < 4; i++) {
    const rush = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.18, 0.24), flowM);
    const bx = 1.6 + i * 0.8;
    rush.position.set(bx, 0.24, 2.9 + (i % 2) * 0.2);
    rush.userData.fixed = true;
    rush.userData.baseX = bx;
    rush.castShadow = false;
    flowGroup.add(rush);
  }
  propsGroup.add(flowGroup);
  const foamGroup = new THREE.Group();
  const foamM = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.85, depthWrite: false });
  // RONDE 2: buih v2 (r 0,09-0,15, 8 buah, x 0,5-2,6) hanya 2-3 oval kecil
  // di still. v3: r 0,13-0,21, 12 buah, x 0,5-4,0 — buih menumpuk di mulut
  // got saat grate terangkat (y 0,14, z 2,8-3,2, di dalam saluran got).
  for (let i = 0; i < 12; i++) {
    const f2 = sph(foamM, 0.13 + (i % 3) * 0.04, 0.5 + (i % 6) * 0.7, 0.14, 2.8 + (i % 3) * 0.2, 1, 0.5, 1);
    f2.castShadow = false;
    foamGroup.add(f2);
  }
  // RONDE 2b: 3 bola cipratan di mulut got (y 0,3 — di atas permukaan air,
  // di bawah tepi bawah grate y 0,46) — air menyembur saat grate terangkat.
  for (const [fx, fy, fz, fr] of [[2.2, 0.3, 3.0, 0.11], [2.9, 0.32, 2.9, 0.13], [3.6, 0.3, 3.1, 0.11]] as [number, number, number, number][]) {
    const f2 = sph(foamM, fr, fx, fy, fz, 1, 0.7, 1);
    f2.castShadow = false;
    foamGroup.add(f2);
  }
  propsGroup.add(foamGroup);

  // ================= DAUN BETERBANGAN (S4 cutaway angin) =================
  // Daun hijau/kuning — posisi dianimasikan world.ts (f650-912), terbang
  // dari dinding rumah Hartono ke arah got (angin merobek spanduk).
  const leavesGroup = new THREE.Group();
  const leafCols = ["#4a7a3a", "#6a8a3a", "#a8a03a", "#3a6a2a"];
  for (let i = 0; i < 12; i++) {
    const leafM = lam(`drLeafFly${i}`, () => ({ color: leafCols[i % leafCols.length], side: THREE.DoubleSide }));
    const leaf = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.18), leafM);
    leaf.castShadow = false;
    leavesGroup.add(leaf);
  }
  propsGroup.add(leavesGroup);

  // ================= WARGA — DIHAPUS v2 (Kondo 8 Des ~06:11 WIB) =================
  // v1: 10 figur 3D (silinder + bola) di beranda — BUKAN stickman 2.98D
  // (Kondo: "kok orang lain bukan 2,98d stickman") DAN melayang 9 cm di
  // atas trotoar (grup y 0,15, kaki di y lokal 0, trotoar y 0,06).
  // v2: warga = kartu stickman 2.98D via wargaCrowd() di cast.ts (10 posisi
  // DECK_CREW, kostum warna-warni, blob kontak, sol di y 0,06 = trotoar).
  return {
    streetGroup, housesGroup, drainGroup, waterGroup, propsGroup,
    mapMesh, mapGroup, netGroup, netHoop, shoeGroup, ballGroup, kiteGroup,
    bannerGroup, bannerCloth, newBannerGroup, newBannerCloth,
    bucketGroups, brushHandGroup, brushLongGroup, hammerGroup,
    mudPileGroup, flowGroup, foamGroup, leavesGroup, grateLiftGroup,
    lampCores, lampGroups,
    treesGroup, wiresGroup, floodMat: floodM, drainWaterMat: drainWaterM,
  };
};
