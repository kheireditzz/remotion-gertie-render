// Static scenery for Town Built Around a Button — Video 106.
// SATU kota melingkar dalam SATU dunia (kamera mengorbit tombol seperti
// kota itu sendiri — tidak pernah lepas dari tombol):
// - ALUN-ALUN BUNDAR r 7 (foto 06: pola radial): paving batu melingkar +
//   8 jalan memancar seperti jari-jari + jalan lingkar konsentris.
// - PODIUM BATU (pusat): alas kayu bundar + kubah kaca cloche (foto 05) +
//   TOMBOL PEARL RAKSASA Ø1,2 m, 4 lubang tembus, rim terangkat, permukaan
//   sedikit cembung, kilau nacre (foto 01 + 04) — mesh 3D volumetrik, BUKAN kartu.
// - 10 RUMAH BATA (foto 03: bata 2 lantai, cornice, awning, tiang lampu) +
//   atap genteng oranye berlapis (foto 06), menghadap pusat (r 15).
// - TEMBOK BATA r 21, tinggi 6,5 m (lebih tinggi dari rumah) — melingkari kota.
// - PATUNG PENDIRI batu (perempuan, wajah mirip ibu Raka) di (-3,2, 2,0).
// - 2 TOMBAK PENJAGA (3D) di samping podium; UANG $5 (3D) di tangan teman S4.
// - RUMPUT BERBILAH (tekstur + 48 rumpun) + POHON berlapis + BUNGA + LAMPU
//   jalan HDR (bloom thr 1,0) + AWAN 3D (world.ts).
// - CUTAWAY MUSCATINE di (34, 0, 0): sungai Mississippi + kerang mussel
//   (foto 02) + tumpukan kancing pearl (foto 01) + jalan bata + fasad toko
//   bata (foto 03).
// - S7/S8: rumah + tembok + pohon DISEMBUNYIKAN per frame (world.ts,
//   townVisibleAt) — lapangan kosong. Alun-alun + podium + tombol TETAP.
// Anti-flicker: bidang lantai/dinding berjarak 0,05-0,1 m, tidak koplanar.
// BLOOM: sumber cahaya HARUS HDR (warna > 1,0) — lampu jalan (2.0,1.1,0.35),
// glow oranye di balik tembok (world.ts, sprite HDR + point light).
import * as THREE from "three";
import { lam, Kit, Ray } from "./build";
import { rng, ctex, rep, planks } from "./paint";

export type TownSet = {
  streetGroup: THREE.Group; housesGroup: THREE.Group; wallGroup: THREE.Group;
  waterGroup: THREE.Group; propsGroup: THREE.Group;
  buttonGroup: THREE.Group; buttonMesh: THREE.Mesh; buttonTop: THREE.Mesh;
  glassGroup: THREE.Group; glassDome: THREE.Mesh; scratch48: THREE.Mesh;
  statueGroup: THREE.Group; spearsGroup: THREE.Group; billGroup: THREE.Group;
  treesGroup: THREE.Group; lampsGroup: THREE.Group; cutawayGroup: THREE.Group;
  lampCores: THREE.Mesh[]; lampGroups: THREE.Group[];
  grassMat: THREE.MeshBasicMaterial;
};
export type DrainSet = TownSet;
export type RandomSet = TownSet;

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

/** Paving alun-alun: batu bundar konsentris + sambungan gelap. */
const plazaTex = () => ctex("btPlaza", 512, 512, (g, r) => {
  g.fillStyle = "#b8a888"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 220; i++) {
    g.fillStyle = ["#a89878", "#c8b898", "#9a8a68", "#c0b090"][Math.floor(r() * 4)];
    g.globalAlpha = 0.25 + r() * 0.4;
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 6 + r() * 18, 5 + r() * 12, r() * Math.PI, 0, Math.PI * 2); g.fill();
  }
  g.globalAlpha = 1; g.strokeStyle = "#8a7a5a"; g.lineWidth = 3;
  for (let rr = 40; rr <= 256; rr += 42) { g.beginPath(); g.arc(256, 256, rr, 0, Math.PI * 2); g.stroke(); }
  for (let a = 0; a < 8; a++) {
    g.beginPath(); g.moveTo(256, 256);
    g.lineTo(256 + Math.cos(a * Math.PI / 4) * 256, 256 + Math.sin(a * Math.PI / 4) * 256); g.stroke();
  }
  g.globalAlpha = 1;
});
/** Rumput: hijau + bilah-bilah rumput + bunga kecil (HARUS BANYAK, rapi). */
const grassTex = () => ctex("btGrass", 512, 512, (g, r) => {
  g.fillStyle = "#5a8a3a"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 500; i++) {
    g.strokeStyle = ["#4a7a2e", "#6a9a48", "#7ab058", "#3e6a28"][Math.floor(r() * 4)];
    g.globalAlpha = 0.4 + r() * 0.5; g.lineWidth = 1.5 + r() * 1.5;
    const x = r() * 512, y = r() * 512;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 6, y - 6 - r() * 10); g.stroke();
  }
  for (let i = 0; i < 40; i++) {
    g.fillStyle = ["#f2e8a8", "#e8a8c8", "#f2f2f2"][Math.floor(r() * 3)];
    g.globalAlpha = 0.8;
    g.beginPath(); g.arc(r() * 512, r() * 512, 2.5 + r() * 2, 0, Math.PI * 2); g.fill();
  }
  g.globalAlpha = 1;
});
/** Bata merah kota (foto 03): bata + mortar terang + variasi. */
const brickTex = () => ctex("btBrick", 512, 512, (g, r) => {
  g.fillStyle = "#b8a898"; g.fillRect(0, 0, 512, 512);
  const bh = 24, bw = 64;
  for (let y = 0; y < 512; y += bh) {
    const off = (y / bh) % 2 === 0 ? 0 : bw / 2;
    for (let x = -bw; x < 512 + bw; x += bw) {
      g.fillStyle = ["#a85838", "#b86848", "#98502f", "#c07050"][Math.floor(r() * 4)];
      g.fillRect(x + off + 2, y + 2, bw - 4, bh - 4);
    }
  }
});
/** Atap genteng oranye berlapis (foto 06). */
const roofTex = () => ctex("btRoof", 512, 512, (g, r) => {
  g.fillStyle = "#8a4a2e"; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 32) {
    for (let x = 0; x < 512; x += 32) {
      g.fillStyle = ["#c86a38", "#b85a30", "#d87a48", "#a84e28"][Math.floor(r() * 4)];
      g.beginPath(); g.arc(x + 16, y + 16, 15, 0, Math.PI * 2); g.fill();
    }
  }
});
/** Goresan kaca: 47 garis tipis terang acak dekat dasar kubah (foto: kaca
 *  tua tergores). Digambar di tekstur transparan pada bola kaca kedua. */
const scratchTex = () => ctex("btScratch", 512, 512, (g, r) => {
  g.clearRect(0, 0, 512, 512);
  // FIX QA still f1032 (v1): garis putih alpha 0,55 + opacity 0,9 terbaca seperti
  // kaca RETAK saat kubah dekat kamera. Goresan tua harus samar: alpha 0,32,
  // garis lebih pendek (6-20 px), supaya terbaca "tergores", bukan "pecah".
  // FIX QA still v2-f221 (v2, 9 Des 2026): alpha 0,32 x opacity 0,45 = 0,14
  // efektif TIDAK TERBACA SAMA SEKALI di macro S2 (putih-di-putih). Naik ke
  // alpha 0,50 + opacity 0,60 (= 0,30 efektif — masih di bawah 0,50 yang
  // dulu terbaca "retak") + garis sedikit lebih panjang/tebal (10-28 px).
  // FIX QA still v2b-f221 (v2c, 10 Des 2026, verifikasi mandiri): 0,30
  // efektif MASIH hanya guratan samar di macro (beberapa streak putih tipis,
  // tidak terbaca "47 goresan"). Naik lagi ke alpha 0,60 + opacity 0,70
  // (= 0,42 efektif — masih di bawah 0,50 ambang "retak") + garis lebih
  // panjang/tebal (14-36 px, lebar 2-4 px). Dibarengi kamera macro S2 yang
  // lebih dekat (2,2 m) + fov 34 supaya goresan memenuhi frame.
  // FIX QA still v2c-f221 (v2d, 10 Des 2026, verifikasi mandiri): macro
  // v2c MASIH gagal — garis putih tipis di atas kaca pucat + latar terang
  // (pohon/tembok di balik kubah) tidak terbaca sebagai goresan, hanya
  // seperti noda pantulan. Akar: putih-di-putih, dan hanya ~7 garis yang
  // masuk frame (47 garis tersebar di seluruh kubah, macro hanya melihat
  // ~15% kelilingnya). Perbaikan: garis DUA NADA — halo gelap
  // (rgba(35,45,65,0,55), lebar +2,5 px) di bawah inti putih, supaya tiap
  // goresan terbaca di latar TERANG (halo gelap) maupun GELAP (inti putih);
  // garis sedikit lebih panjang (16-40 px). Efektif tetap 0,42 — di bawah
  // ambang "retak" 0,50.
  // FIX QA still v2d-f221 (v2e, 10 Des 2026, verifikasi mandiri): dua-nada
  // 0,42 efektif TETAP tidak terbaca (selisih piksel v2c→v2d maks 24/255).
  // DEBUG magenta (opacity 1,0, garis magenta penuh): garis TER-RENDER
  // jelas, panjang 100-300 px, di posisi yang benar — jadi masalahnya
  // BUKAN geometri/tekstur, melainkan kontras: garis putih/gelap 0,42
  // luntur oleh ACES + grade di atas kaca pucat. Perbaikan: naikkan ke
  // halo 0,85 + inti 0,95 + opacity material 0,9 (efektif ~0,8). Garis
  // dua-nada yang pendek (16-40 px), acak, dan berjumlah 47 tetap terbaca
  // "tergores" (bukan retak — retak itu garis tunggal panjang); ambang
  // 0,50 v1 berlaku untuk garis PUTIH saja, bukan dua-nada.
  g.lineCap = "round";
  for (let i = 0; i < 47; i++) {
    const lw = 2 + r() * 2;
    const x = 60 + r() * 392, y = 300 + r() * 180; // dekat dasar kaca
    const a = r() * Math.PI, len = 16 + r() * 24;
    const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len * 0.5;
    g.strokeStyle = "rgba(35,45,65,0.85)";
    g.lineWidth = lw + 2.5;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke();
    g.strokeStyle = "rgba(255,255,255,0.95)";
    g.lineWidth = lw;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke();
  }
});
/** Sungai Mississippi: biru kehijauan + riak + pantul langit. */
const riverTex = () => ctex("btRiver", 512, 512, (g, r) => {
  g.fillStyle = "#2a6a7a"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 120; i++) {
    g.fillStyle = ["#3a7a8a", "#1e5a6a", "#4a8a9a"][Math.floor(r() * 3)];
    g.globalAlpha = 0.2 + r() * 0.3;
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 10 + r() * 40, 4 + r() * 10, r() * Math.PI, 0, Math.PI * 2); g.fill();
  }
  g.globalAlpha = 1;
});

export const buildTown = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []): TownSet => {
  const r = rng(7);
  void kit; void rays; void r;
  // ---- materials (keys prefixed "bt") ----
  const plazaM = lam("btPlaza", () => ({ map: plazaTex() }));
  const grassM = lam("btGrass", () => ({ map: rep(grassTex(), 8, 8) }));
  const brickM = lam("btBrick", () => ({ map: rep(brickTex(), 2, 1) }));
  const brickDarkM = lam("btBrickDark", () => ({ map: rep(brickTex(), 3, 1), color: "#c8b8a8" }));
  const roofM = lam("btRoof", () => ({ map: roofTex() }));
  const stoneM = lam("btStone", () => ({ color: "#9a958a" }));
  const stoneDarkM = lam("btStoneDark", () => ({ color: "#7a7568" }));
  const woodM = lam("btWood", () => ({ map: planks() }));
  const woodDarkM = lam("btWoodDark", () => ({ color: "#5D4037" }));
  const leafM = lam("btLeaf", () => ({ color: "#2E7D32" }));
  const leafM2 = lam("btLeaf2", () => ({ color: "#388E3C" }));
  const trunkM = lam("btTrunk", () => ({ color: "#4E342E" }));
  const doorM = lam("btDoor", () => ({ color: "#5D4037" }));
  const winM = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.0, 0.45) });
  const awningM = lam("btAwning", () => ({ color: "#2E6B8A" }));
  const awningM2 = lam("btAwning2", () => ({ color: "#B65C3A" }));
  // Tombol pearl raksasa (foto 01): nacre putih-krem-merah muda, iridescent.
  const pearlM = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color("#f5efe0"), metalness: 0.05, roughness: 0.22,
    iridescence: 0.7, iridescenceIOR: 1.3, clearcoat: 0.8, clearcoatRoughness: 0.25,
  });
  const pearlDarkM = lam("btPearlDark", () => ({ color: "#2a2018" }));
  // Kaca cloche (foto 05): bening berketebalan + refleksi, bukan plane.
  const glassM = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color("#ffffff"), metalness: 0, roughness: 0.05,
    transparent: true, opacity: 0.22, clearcoat: 1, clearcoatRoughness: 0.05,
    side: THREE.DoubleSide, depthWrite: false,
  });
  const scratchM = new THREE.MeshBasicMaterial({
    map: scratchTex(), transparent: true, opacity: 0.9, depthWrite: false, side: THREE.DoubleSide,
  });
  // HDR light sources (bloom threshold 1,0)
  const lampM = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.0, 1.1, 0.35) });
  const riverM = lam("btRiver", () => ({ map: riverTex() }));
  const shellM = lam("btShell", () => ({ color: "#8a7a68" }));
  const shellM2 = lam("btShell2", () => ({ color: "#6a5a4a" }));
  const billM = lam("btBill", () => ({ color: "#3a7a4a" }));
  const metalM = new THREE.MeshStandardMaterial({ color: "#9aa0a8", metalness: 0.85, roughness: 0.35 });

  const streetGroup = new THREE.Group();
  const housesGroup = new THREE.Group();
  const wallGroup = new THREE.Group();
  const waterGroup = new THREE.Group();
  const propsGroup = new THREE.Group();
  const treesGroup = new THREE.Group();
  const lampsGroup = new THREE.Group();
  const cutawayGroup = new THREE.Group();
  root.add(streetGroup, housesGroup, wallGroup, waterGroup, propsGroup, treesGroup, lampsGroup, cutawayGroup);

  // ================= TANAH RUMPUT + ALUN-ALUN =================
  {
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(140, 140), grassM);
    ground.rotation.x = -Math.PI / 2; ground.position.set(0, 0, 0); ground.receiveShadow = true;
    streetGroup.add(ground);
    // alun-alun bundar r 7 (paving batu)
    const plaza = new THREE.Mesh(new THREE.CircleGeometry(7, 48), plazaM);
    plaza.rotation.x = -Math.PI / 2; plaza.position.set(0, 0.02, 0); plaza.receiveShadow = true;
    streetGroup.add(plaza);
    // jalan lingkar konsentris (r 10,5 + r 13,5) + 8 jalan memancar (foto 06)
    const ringM = lam("btRingRoad", () => ({ color: "#8a8078" }));
    for (const rr of [10.5, 13.5]) {
      const ring = new THREE.Mesh(new THREE.RingGeometry(rr - 0.8, rr + 0.8, 48), ringM);
      ring.rotation.x = -Math.PI / 2; ring.position.set(0, 0.03, 0); ring.receiveShadow = true;
      streetGroup.add(ring);
    }
    for (let a = 0; a < 8; a++) {
      const ang = a * Math.PI / 4;
      const road = box(ringM, 1.6, 0.02, 14, Math.cos(ang) * 14, 0.03, Math.sin(ang) * 14, -ang);
      road.receiveShadow = true;
      streetGroup.add(road);
    }
    // rumpun rumput berbilah (48 rumpun, seeded — HARUS BANYAK, rapi)
    const tuftM = lam("btTuft", () => ({ color: "#4a7a2e" }));
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * Math.PI * 2 + 0.31, d = 8 + ((i * 37) % 13);
      const x = Math.cos(a) * d, z = Math.sin(a) * d;
      const tuft = new THREE.Group();
      for (let b = 0; b < 3; b++) {
        const blade = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.45 + (b % 2) * 0.15, 4), tuftM);
        blade.position.set((b - 1) * 0.09, 0.25, ((i + b) % 3 - 1) * 0.06);
        blade.rotation.z = (b - 1) * 0.18; blade.castShadow = true;
        tuft.add(blade);
      }
      tuft.position.set(x, 0, z);
      treesGroup.add(tuft);
    }
    // bunga kecil di tepi alun-alun (24)
    const flowerM = lam("btFlower", () => ({ color: "#e8a8c8" }));
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2 + 0.13;
      streetGroup.add(sph(flowerM, 0.07, Math.cos(a) * 7.6, 0.12, Math.sin(a) * 7.6, 1, 0.8, 1));
    }
  }

  // ================= PODIUM + TOMBOL PEARL + KACA CLOCHE =================
  const buttonGroup = new THREE.Group();
  const glassGroup = new THREE.Group();
  let buttonMesh: THREE.Mesh;
  let buttonTop: THREE.Mesh;
  let glassDome: THREE.Mesh;
  let scratch48: THREE.Mesh;
  {
    // podium batu bundar (2 tingkat) + alas kayu bundar (foto 05)
    const pod1 = cyl(stoneM, 1.5, 1.7, 0.35, 0, 0.175, 0, 32);
    const pod2 = cyl(stoneDarkM, 1.3, 1.4, 0.3, 0, 0.5, 0, 32);
    const woodBase = cyl(woodDarkM, 1.05, 1.1, 0.18, 0, 0.74, 0, 32);
    buttonGroup.add(pod1, pod2, woodBase);
    // TOMBOL PEARL RAKSASA (foto 01 + 04): silinder pipih tebal + permukaan
    // atas sedikit cembung + rim luar terangkat + 4 lubang tembus.
    buttonMesh = cyl(pearlM, 0.6, 0.62, 0.16, 0, 0.95, 0, 48);
    // kubah atas (cembung): bola pipih di atas silinder
    buttonTop = sph(pearlM, 0.6, 0, 1.0, 0, 1, 0.28, 1);
    // rim terangkat: torus di tepi atas tombol
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.045, 12, 48), pearlM);
    rim.rotation.x = Math.PI / 2; rim.position.set(0, 1.08, 0); rim.castShadow = true;
    buttonGroup.add(buttonMesh, buttonTop, rim);
    // 4 lubang tembus (gelap, masuk ke dalam tombol — bukan gambar):
    // silinder gelap r 0,07 dari permukaan atas turun 0,12 m. Puncak lubang
    // HARUS menembus kubah cembung (permukaan kubah di r 0,23 = y 1,156).
    for (const [dx, dz] of [[-0.16, -0.16], [0.16, -0.16], [-0.16, 0.16], [0.16, 0.16]] as [number, number][]) {
      const hole = cyl(pearlDarkM, 0.07, 0.07, 0.2, dx, 1.08, dz, 16);
      hole.castShadow = false;
      buttonGroup.add(hole);
      // cincin bayangan di tiap lubang (tepi dalam lubang)
      const holeRim = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.012, 8, 20), pearlM);
      holeRim.rotation.x = Math.PI / 2; holeRim.position.set(dx, 1.16, dz);
      buttonGroup.add(holeRim);
    }
    // KACA CLOCHE (foto 05): kubah kaca transparan berketebalan — bola
    // setengah (thetaLength PI/2) + dinding tebal kedua (skala 0,97) + kenop
    // kaca kecil di puncak + alas kayu sudah di podium.
    glassDome = new THREE.Mesh(new THREE.SphereGeometry(0.95, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), glassM);
    glassDome.position.set(0, 0.83, 0); glassDome.castShadow = false;
    const glassInner = new THREE.Mesh(new THREE.SphereGeometry(0.92, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), glassM);
    glassInner.position.set(0, 0.83, 0); glassInner.castShadow = false;
    const knob = sph(glassM, 0.09, 0, 1.82, 0);
    knob.castShadow = false;
    // goresan 47: bola tekstur goresan (sedikit lebih besar dari kubah)
    const scratchDome = new THREE.Mesh(new THREE.SphereGeometry(0.96, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), scratchM);
    scratchDome.position.set(0, 0.83, 0);
    // goresan ke-48 (baru, berkilau emas): garis tipis di permukaan kaca
    // (di permukaan kubah: r horizontal 0,906 -> y permukaan ~1,13)
    scratch48 = box(new THREE.MeshBasicMaterial({ color: new THREE.Color(2.0, 1.6, 0.4) }), 0.3, 0.008, 0.02, 0.55, 1.13, 0.72, 0.5);
    scratch48.castShadow = false;
    glassGroup.add(glassDome, glassInner, knob, scratchDome, scratch48);
    glassGroup.position.set(0, 0, 0);
    propsGroup.add(buttonGroup, glassGroup);
  }

  // ================= RUMAH BATA MELINGKAR (10, menghadap pusat) =================
  const lampCores: THREE.Mesh[] = [];
  const lampGroups: THREE.Group[] = [];
  const wallCols = ["#b86848", "#a85838", "#c07050", "#98502f"];
  const buildHouse = (angle: number, ci: number) => {
    const g = new THREE.Group();
    const w = 5.0 + (ci % 3) * 0.4, d = 3.6, h = 3.4 + (ci % 2) * 0.4;
    const wallM = lam(`btWall${ci}`, () => ({ map: brickTex(), color: wallCols[ci % wallCols.length] }));
    const roofM2 = lam(`btRoof${ci}`, () => ({ map: roofTex() }));
    // dinding utama (2 lantai: garis lantai di tengah)
    g.add(box(wallM, w, h, d, 0, h / 2, 0));
    g.add(box(stoneM, w + 0.15, 0.18, d + 0.15, 0, h / 2, 0)); // cornice hias (foto 03)
    // atap pelana: 2 pelat miring + bubungan
    const roofSlab = (sx: number) => {
      const m = box(roofM2, w + 0.7, 0.12, 2.4, 0, h + 0.55, sx * 0.95);
      m.rotation.x = sx * 0.6;
      return m;
    };
    g.add(roofSlab(1), roofSlab(-1));
    g.add(box(roofM2, w + 0.7, 0.14, 0.3, 0, h + 1.05, 0));
    // pintu (menghadap pusat kota) + jendela 2x2 (emissive hangat) + awning toko
    const fz = d / 2; // sisi depan (menghadap pusat)
    g.add(box(doorM, 0.9, 2.0, 0.08, -1.2, 1.0, fz + 0.03));
    for (const wx of [0.6, 1.9]) {
      for (const wy of [1.7, 2.9]) {
        const win = box(winM, 0.9, 0.9, 0.06, wx, wy, fz + 0.03);
        win.castShadow = false;
        g.add(win);
        g.add(box(woodDarkM, 1.0, 0.08, 0.1, wx, wy + 0.5, fz + 0.04));
      }
    }
    // awning toko di atas pintu (foto 03)
    const awn = box(ci % 2 === 0 ? awningM : awningM2, 1.6, 0.06, 0.9, -1.2, 2.35, fz + 0.45);
    awn.rotation.x = 0.35;
    g.add(awn);
    // cerobong asap
    g.add(box(brickDarkM, 0.5, 1.0, 0.5, w / 2 - 0.6, h + 1.2, -0.8));
    // lampu jalan HDR di depan rumah (bloom)
    const lampG = new THREE.Group();
    const pole = cyl(metalM, 0.04, 0.05, 2.6, 0, 1.3, 0, 8);
    const core = sph(lampM, 0.13, 0, 2.7, 0, 1, 1.3, 1);
    core.castShadow = false;
    lampG.add(pole, core);
    lampG.position.set(w / 2 - 0.3, 0, fz + 1.2);
    lampCores.push(core); lampGroups.push(lampG);
    g.add(lampG);
    // pot bunga di depan
    g.add(cyl(lam("btPot", () => ({ color: "#B65C3A" })), 0.22, 0.16, 0.3, 1.9, 0.15, fz + 0.8, 12));
    g.add(sph(leafM, 0.28, 1.9, 0.45, fz + 0.8, 1, 0.8, 1));
    // posisi melingkar: rumah di r 15, menghadap pusat (rotY = -angle + PI)
    const R = 15;
    g.position.set(Math.cos(angle) * R, 0, Math.sin(angle) * R);
    g.rotation.y = -angle + Math.PI / 2 + Math.PI; // depan menghadap pusat
    housesGroup.add(g);
    return g;
  };
  for (let i = 0; i < 10; i++) buildHouse((i / 10) * Math.PI * 2 + 0.31, i);

  // ================= TEMBOK BATA (r 21, tinggi 6,5 m) =================
  {
    const wallGeo = new THREE.CylinderGeometry(21, 21, 6.5, 64, 1, true);
    const wallMat = new THREE.MeshStandardMaterial({ map: rep(brickTex(), 12, 1), side: THREE.DoubleSide, roughness: 0.9 });
    const wall = new THREE.Mesh(wallGeo, wallMat);
    wall.position.set(0, 3.25, 0); wall.castShadow = true; wall.receiveShadow = true;
    wallGroup.add(wall);
    // bibir atas tembok (bata lebih gelap) + menara kecil tiap 90 derajat
    const rimT = new THREE.Mesh(new THREE.TorusGeometry(21, 0.25, 8, 64), brickDarkM);
    rimT.rotation.x = Math.PI / 2; rimT.position.set(0, 6.5, 0); rimT.castShadow = true;
    wallGroup.add(rimT);
    for (let a = 0; a < 4; a++) {
      const ang = a * Math.PI / 2 + 0.4;
      const tower = cyl(brickM, 1.2, 1.4, 8.2, Math.cos(ang) * 21, 4.1, Math.sin(ang) * 21, 12);
      const towerTop = new THREE.Mesh(new THREE.ConeGeometry(1.4, 1.6, 12), roofM);
      towerTop.position.set(Math.cos(ang) * 21, 9.0, Math.sin(ang) * 21); towerTop.castShadow = true;
      wallGroup.add(tower, towerTop);
    }
  }

  // ================= POHON (tajuk bulat berlapis — standar es puter) =================
  for (const [x, z, s] of [[-9, -8, 1.1], [9, -8, 0.9], [-11, 6, 1.2], [11, 7, 1.0], [-6, -12, 1.1], [7, -12, 0.9], [13, -3, 1.0], [-13, -2, 1.0]] as [number, number, number][]) {
    treesGroup.add(cyl(trunkM, 0.14 * s, 0.2 * s, 2.2 * s, x, 1.1 * s, z, 10));
    treesGroup.add(sph(leafM, 1.1 * s, x, 2.7 * s, z, 1, 0.85, 1));
    treesGroup.add(sph(leafM2, 0.8 * s, x + 0.6 * s, 2.3 * s, z + 0.2, 1, 0.8, 1));
    treesGroup.add(sph(leafM, 0.7 * s, x - 0.6 * s, 2.4 * s, z - 0.2, 1, 0.8, 1));
    treesGroup.add(sph(leafM2, 0.55 * s, x, 3.3 * s, z, 1, 0.75, 1));
  }

  // ================= PATUNG PENDIRI (batu, perempuan — wajah mirip ibu) =================
  const statueGroup = new THREE.Group();
  {
    // alas batu + sosok perempuan batu: gaun (kerucut) + badan + kepala + rambut batu
    statueGroup.add(box(stoneDarkM, 1.2, 0.5, 1.2, 0, 0.25, 0));
    statueGroup.add(box(stoneM, 0.9, 0.4, 0.9, 0, 0.7, 0));
    const dress = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.4, 16), stoneM);
    dress.position.set(0, 1.6, 0); dress.castShadow = true; dress.receiveShadow = true;
    const torso = cyl(stoneM, 0.28, 0.4, 0.7, 0, 2.5, 0, 16);
    const head = sph(stoneM, 0.32, 0, 3.15, 0);
    const hair = sph(stoneDarkM, 0.33, 0, 3.25, -0.05, 1, 0.85, 1);
    // lengan terentang (menunjuk ke arah tombol — pendiri membangun kota)
    const arm = cyl(stoneM, 0.07, 0.07, 0.9, 0.45, 2.5, 0.35, 8);
    arm.rotation.z = -1.1; arm.rotation.x = 0.4;
    statueGroup.add(dress, torso, head, hair, arm);
    statueGroup.position.set(-3.2, 0, 2.0);
    // patung menghadap tombol (pusat)
    statueGroup.rotation.y = Math.atan2(0 - -3.2, 0 - 2.0);
    propsGroup.add(statueGroup);
  }

  // ================= TOMBAK PENJAGA + UANG $5 =================
  const spearsGroup = new THREE.Group();
  {
    for (const [gx, gz] of [[-1.7, 0.9], [1.7, 0.9]] as [number, number][]) {
      const spear = new THREE.Group();
      const shaft = cyl(woodM, 0.03, 0.03, 2.2, 0, 1.1, 0, 8);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.25, 8), metalM);
      tip.position.set(0, 2.3, 0); tip.castShadow = true;
      // ujung bawah tombak MENANCAP ke tanah (anti-melayang)
      spear.add(shaft, tip);
      spear.position.set(gx + 0.45, 0, gz + 0.25);
      spear.rotation.z = 0.08;
      spearsGroup.add(spear);
    }
    propsGroup.add(spearsGroup);
  }
  const billGroup = new THREE.Group();
  {
    // lembar $5 hijau di tangan teman (S4) — menempel di tangan, miring
    const bill = box(billM, 0.16, 0.008, 0.07, 1.8, 1.15, 3.4, 0.4);
    bill.rotation.z = 0.3;
    const billStripe = box(lam("btBillStripe", () => ({ color: "#e8e8d8" })), 0.1, 0.009, 0.05, 1.8, 1.15, 3.4, 0.4);
    billStripe.rotation.z = 0.3;
    billGroup.add(bill, billStripe);
    propsGroup.add(billGroup);
  }

  // ================= CUTAWAY MUSCATINE (34, 0, 0) =================
  {
    const cx = 34, cz = 0;
    // sungai Mississippi (bidang biru, mengalir di belakang tumpukan kancing)
    const river = new THREE.Mesh(new THREE.PlaneGeometry(16, 7), riverM);
    river.rotation.x = -Math.PI / 2; river.position.set(cx, 0.04, cz - 5.5); river.receiveShadow = true;
    cutawayGroup.add(river);
    // tepi sungai (pasir) + kerang mussel (foto 02): cangkang lonjong
    // cokelat-keabu-abuan, bertumpuk di permukaan basah.
    const sandM = lam("btSand", () => ({ color: "#c8b898" }));
    const sand = new THREE.Mesh(new THREE.PlaneGeometry(16, 2.5), sandM);
    sand.rotation.x = -Math.PI / 2; sand.position.set(cx, 0.05, cz - 1.2); sand.receiveShadow = true;
    cutawayGroup.add(sand);
    for (let i = 0; i < 12; i++) {
      const shell = sph(i % 2 === 0 ? shellM : shellM2, 0.16 + (i % 3) * 0.04, cx - 5 + (i % 6) * 1.8, 0.08, cz - 1.6 + (i % 4) * 0.5, 1.3, 0.5, 1);
      shell.rotation.y = (i * 0.7) % Math.PI;
      cutawayGroup.add(shell);
    }
    // tumpukan kancing pearl (foto 01): 30 kancing kecil pearl di gundukan
    const pileBase = sph(stoneDarkM, 1.1, cx, 0.25, cz + 1.5, 1, 0.45, 1);
    cutawayGroup.add(pileBase);
    for (let i = 0; i < 30; i++) {
      const a = (i / 30) * Math.PI * 2 + 0.2, rr = 0.25 + ((i * 13) % 10) / 12;
      const btn = cyl(pearlM, 0.14, 0.14, 0.04, cx + Math.cos(a) * rr, 0.55 + ((i * 7) % 5) * 0.09, cz + 1.5 + Math.sin(a) * rr, 16);
      btn.rotation.x = (i % 3) * 0.2; btn.rotation.z = (i % 4) * 0.15;
      cutawayGroup.add(btn);
    }
    // jalan bata Muscatine + 3 fasad toko bata (foto 03)
    const street = new THREE.Mesh(new THREE.PlaneGeometry(14, 5), brickDarkM);
    street.rotation.x = -Math.PI / 2; street.position.set(cx, 0.06, cz + 6); street.receiveShadow = true;
    cutawayGroup.add(street);
    for (let i = 0; i < 3; i++) {
      const fx = cx - 5 + i * 5;
      const facade = box(brickM, 4.2, 4.5, 1.2, fx, 2.25, cz + 9);
      cutawayGroup.add(facade);
      const awn = box(i % 2 === 0 ? awningM : awningM2, 3.6, 0.08, 1.0, fx, 2.2, cz + 8.3);
      awn.rotation.x = 0.3;
      cutawayGroup.add(awn);
      for (const wx of [-1.2, 1.2]) {
        const win = box(winM, 0.9, 1.0, 0.06, fx + wx, 1.6, cz + 8.35);
        win.castShadow = false;
        cutawayGroup.add(win);
      }
      // tiang lampu hitam + bendera (foto 03)
      const lampPole = cyl(metalM, 0.04, 0.05, 2.8, fx + 2.4, 1.4, cz + 7.5, 8);
      const flag = box(lam("btFlag", () => ({ color: "#c0392b" })), 0.7, 0.4, 0.02, fx + 2.75, 2.6, cz + 7.5);
      cutawayGroup.add(lampPole, flag);
    }
  }

  return {
    streetGroup, housesGroup, wallGroup, waterGroup, propsGroup,
    buttonGroup, buttonMesh, buttonTop, glassGroup, glassDome, scratch48,
    statueGroup, spearsGroup, billGroup, treesGroup, lampsGroup, cutawayGroup,
    lampCores, lampGroups,
    grassMat: new THREE.MeshBasicMaterial({ color: "#5a8a3a" }),
  };
};

export const buildDrain = buildTown;
