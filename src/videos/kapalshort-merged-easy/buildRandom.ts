// Static scenery for KapalShort Merged — "The Ship With a Giant Nose".
// ENAM zona dalam SATU dunia (hard cut antar shot, kamera tidak pernah
// meninggalkan zonanya):
// - YARD / GALANGAN (x -14..14, z -12..10): lambung kapal uap raksasa
//   putih/merah (ref 02: bentuk lambung era uap — foto hitam-putih hanya
//   untuk BENTUK, warna ikut ref 01 + palet template), bulb baja MERAH Ø ~3 m
//   (ref 01), perancah kayu/baja, 2 crane kuning, pelat baja + tong + tali.
// - BOILER / RUANG KETEL (x -40..-20, z -8..8): 3 tungku (ref 04: tungku
//   besi hitam + pintu api oranye + stoker menyekop), tumpukan batu bara
//   90+ bongkah seeded (ref 12), pipa + katup + tangga, sekop + ember.
// - DECK / DEK KAYU (x 14..34, z -10..8): dek papan cokelat (ref 05),
//   reling putih, tiang layar + tali-temali, cerobong hitam berasap GELAP
//   (batu bara — BUKAN putih, PROGRESS.md), sekoci + peti + tong.
// - OCEAN / LAUT (x -20..20, z 20..44): laut sinus per-vertex (pola template
//   §1d), lambung kapal (haluan ke barat), gelombang haluan putih (ref 06),
//   7 bebek mallard (ref 07), ombak raksasa S7 + 6 camar (ref 08).
// - UNDERWATER / BAWAH AIR (x 14..34, z 20..44, y -6..2): cutaway bersih
//   ala es puter — lambung melintang + bulb MERAH + crest + trough +
//   permukaan datar setelah bertemu, gelembung + ikan + dasar pasir.
// - HARBOR / PELABUHAN (x -44..-14, z 20..44): 10 kapal berlabuh (ref 13:
//   pelabuhan ramai), dermaga kayu + gudang + crane, camar di langit.
// Anti-flicker: bidang lantai/dinding berjarak 0,05-0,1 m, tidak pernah
// koplanar. Perangap: bulb UNGU hanya sebagai mesh terpisah (purpleBulb,
// terlihat HANYA di S2 — world.ts toggle); asap cerobong GELAP #3A3A3A.
import * as THREE from "three";
import { Batch, V, lam, boxGeo, Kit, Ray, house } from "./build";
import { rng, planks } from "./paint";
import { twoTone } from "./shade";

export type KapalSet = {
  fire: THREE.Group; flames: THREE.Mesh[]; embers: THREE.Mesh;
  grassMats: THREE.MeshLambertMaterial[];
  yardGroup: THREE.Group; boilerGroup: THREE.Group; deckGroup: THREE.Group;
  oceanGroup: THREE.Group; uwGroup: THREE.Group; harborGroup: THREE.Group;
  oceanMesh: THREE.Mesh; oceanBase: Float32Array;
  ducks: THREE.Group[]; gulls: { g: THREE.Group; wl: THREE.Mesh; wr: THREE.Mesh }[];
  bigWave: THREE.Mesh; crestFoam: THREE.Mesh; crest: THREE.Mesh; trough: THREE.Mesh; flatWater: THREE.Mesh;
  coalGroup: THREE.Group; coalLumps: THREE.Mesh[];
  furniture: { g: THREE.Group; home: THREE.Vector3 }[];
  deckFire: THREE.Group; deckFlames: THREE.Mesh[]; deckEmbers: THREE.Mesh;
  smokePuffs: THREE.Mesh[]; smokeMat: THREE.MeshBasicMaterial;
  purpleBulb: THREE.Mesh; redBulb: THREE.Mesh;
  furnaceFlames: THREE.Mesh[]; furnaceFire: THREE.Mesh[];
};
export type ScientistSet = KapalSet;
export type RandomSet = KapalSet;

const M = (x: number, y: number, z: number, ry = 0) =>
  new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z);
const T = (x: number, y: number, z: number) => new THREE.Matrix4().makeTranslation(x, y, z);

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
  // FIX (7 Des): segmen 20x14 -> 32x24 — v6 bulb merah raksasa di hook
  // menampakkan faset segitiga di zoom penuh (bentuk tidak sempurna).
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 24), mat);
  m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = true; m.receiveShadow = true;
  return m;
};

export const buildKapalshort = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []): KapalSet => {
  const b = new Batch(), r = rng(7);
  void kit; void rays; void r;
  // ---- materials (keys prefixed "ks" — lam() caches globally) ----
  const concreteM = lam("ksConcrete", () => ({ color: "#9a938a" }));
  const hullWhiteM = lam("ksHullWhite", () => ({ color: "#e8e4da" }));
  const hullBlackM = lam("ksHullBlack", () => ({ color: "#212121" }));
  const hullRedM = lam("ksHullRed", () => ({ color: "#B71C1C" }));
  // FIX (7 Des): lam() = MeshLambertMaterial — roughness/metalness BUKAN
  // propertinya, three.js memperingatkan tiap frame. Dihapus dari semua lam().
  // FIX BLOOM (7 Des 2026): warna bulb LDR (#D32F2F lum linear 0,23 /
  // #7B1FA2 lum 0,11) TIDAK PERNAH lolos Bloom threshold 1,0 — bulb
  // adalah satu-satunya sumber cahaya di frame S1/S2, jadi S1/S2 tidak
  // bisa bloom tanpa ini. Albedo HDR: lit-cap (ndl~1, day) lum ~1,1-1,2
  // (mask Bloom = 1, halo merah/ungu), sisi kamera tetap merah/ungu
  // dalam (shade x0,36). ITERASI 2: G/B HARUS dekat 0 — ACES_IN
  // membocorkan R ke G (koef 0,076), jadi albedo (2.6, 0.30, 0.26)
  // v1 jadi SALMON PINK (ACES 255,163,128), bukan merah. Sekarang
  // (3.2, 0.08, 0.06): cap (255,127,62) oranye-merah, shade (249,10,5)
  // merah murni. Efek samping: badan bulb lebih terang dari v7 (tetap
  // MERAH, bukan pink) — harga supaya bloom kelihatan; diverifikasi
  // di still S1/S2.
  const bulbRedM = lam("ksBulbRed", () => ({ color: new THREE.Color(3.2, 0.08, 0.06) }));
  const bulbPurpleM = lam("ksBulbPurple", () => ({ color: new THREE.Color(2.4, 0.06, 3.6) }));
  const steelM = lam("ksSteel", () => ({ color: "#78909C" }));
  const darkSteelM = lam("ksDarkSteel", () => ({ color: "#37474F" }));
  const woodM = lam("ksWood", () => ({ color: "#8D6E63" }));
  const woodDarkM = lam("ksWoodDark", () => ({ color: "#5D4037" }));
  const deckM = lam("ksDeck", () => ({ map: planks() }));
  const craneYellowM = lam("ksCrane", () => ({ color: "#F9A825" }));
  const coalM = lam("ksCoal", () => ({ color: "#1a1a1a" }));
  const coalM2 = lam("ksCoal2", () => ({ color: "#2e2e2e" }));
  const fireM = lam("ksFire", () => ({ color: "#FF6F00", emissive: "#FF6F00", emissiveIntensity: 0.9 }));
  const waterM = lam("ksWater", () => ({ color: "#167FB2" }));
  const waterDeepM = lam("ksWaterDeep", () => ({ color: "#0D47A1" }));
  const sandM = lam("ksSand", () => ({ color: "#D7CCC8" }));
  const whiteM = lam("ksWhite", () => ({ color: "#F5F5F5" }));
  const ropeM = lam("ksRope", () => ({ color: "#A1887F" }));
  const wallM = lam("ksWall", () => ({ color: "#6D4C41" }));
  const floorDarkM = lam("ksFloorDark", () => ({ color: "#3E2723" }));
  const brassM = lam("ksBrass", () => ({ color: "#FFC107" }));

  const yardGroup = new THREE.Group();
  const boilerGroup = new THREE.Group();
  const deckGroup = new THREE.Group();
  const oceanGroup = new THREE.Group();
  const uwGroup = new THREE.Group();
  const harborGroup = new THREE.Group();
  root.add(yardGroup, boilerGroup, deckGroup, oceanGroup, uwGroup, harborGroup);

  // ================= YARD (galangan) =================
  {
    const g = yardGroup;
    // lantai beton galangan + rel
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 24), twoTone(new THREE.MeshLambertMaterial({ color: "#9a938a" }), 1));
    floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0.02, -1); floor.receiveShadow = true; g.add(floor);
    b.add(new THREE.BoxGeometry(30, 0.08, 0.5), darkSteelM, T(0, 0.06, 4));
    b.add(new THREE.BoxGeometry(30, 0.08, 0.5), darkSteelM, T(0, 0.06, 6));
    // lambung kapal uap raksasa (ref 02: bentuk era uap; haluan ke selatan +z).
    // FIX (7 Des, gerbang still S1): lambung HARUS di utara kapten — v1 muka
    // lambung di z=1, hanya 1,3 m dari kamera S1 dan kerucut haluan (r 4,9,
    // z -1..4) MENELAN kamera + kapten + bulb, jadi still hanya bidang warna.
    // Sekarang muka lambung di z=-2 (4,7 m dari kamera), haluan runcing
    // berakhir di z<=0,85 (di utara kapten z=0,5), bulb di depan muka lambung.
    const hull = new THREE.Group();
    hull.add(box(hullWhiteM, 7, 4.5, 18, 0, 3.2, -11));
    hull.add(box(hullBlackM, 7.1, 1.2, 18, 0, 1.1, -11));
    hull.add(box(hullRedM, 7.1, 0.8, 18, 0, 0.5, -11));
    // haluan runcing (kerucut 4 sisi, dipipihkan) di ujung selatan — apex
    // di z<=0,85, di ATAS kepala kapten (y 3,2), tidak pernah menyentuh kapten.
    const bow = new THREE.Mesh(new THREE.ConeGeometry(3.4, 3, 4), hullWhiteM);
    bow.rotation.x = Math.PI / 2; bow.rotation.y = Math.PI / 4; bow.scale.set(1, 1, 0.9);
    bow.position.set(0, 3.2, -0.8); bow.castShadow = true; hull.add(bow);
    const bowB = new THREE.Mesh(new THREE.ConeGeometry(3.5, 3, 4), hullBlackM);
    bowB.rotation.x = Math.PI / 2; bowB.rotation.y = Math.PI / 4; bowB.scale.set(1, 1, 0.9);
    bowB.position.set(0, 1.1, -1.2); bowB.castShadow = true; hull.add(bowB);
    // 2 cerobong + 2 tiang di atas lambung
    hull.add(cyl(darkSteelM, 0.9, 1.0, 4, -1.5, 7.5, -13));
    hull.add(cyl(darkSteelM, 0.9, 1.0, 4, 1.5, 7.5, -9));
    hull.add(cyl(woodDarkM, 0.12, 0.15, 7, 0, 9, -15));
    hull.add(cyl(woodDarkM, 0.12, 0.15, 7, 0, 9, -7));
    // jendela kapal (deret kotak kecil kuning di SISI lambung, x=±3,56 —
    // v1 di muka selatan x -2..7,8, keluar dari lambung 7 m)
    for (let i = 0; i < 7; i++) {
      hull.add(box(brassM, 0.1, 0.5, 0.5, -3.56, 4.2, -18 + i * 2.2));
      hull.add(box(brassM, 0.1, 0.5, 0.5, 3.56, 4.2, -18 + i * 2.2));
    }
    // jendela (porthole) di MUKA SELATAN lambung (z=-1,95, x -2,4..2,4) —
    // muka lambung adalah latar S1/S2, tanpa ini latar hanya dinding polos.
    for (let i = 0; i < 5; i++) {
      hull.add(box(brassM, 0.5, 0.5, 0.1, -2.4 + i * 1.2, 4.2, -1.95));
      hull.add(box(brassM, 0.5, 0.5, 0.1, -2.4 + i * 1.2, 2.6, -1.95));
    }
    g.add(hull);
    // bulb baja MERAH Ø ~2 m DI DEPAN muka lambung (z=-1,2) + varian UNGU
    // (S2 saja). FIX (7 Des): v2 r=1,5 di z=-1,0 ujung depannya z=1,17 —
    // MELEWATI Kapten (z=0,5), Kapten di DALAM bola bulb, tak terlihat.
    // Sekarang r=1,0, ujung depan z=0,25 (0,25 m DI BELAKANG Kapten),
    // permukaan bulb di dada Kapten di z≈-0,03 — Kapten selalu di depan bulb.
    const redBulb = sph(bulbRedM, 1.0, 0, 0.5, -1.2, 1, 0.85, 1.45);
    const purpleBulb = sph(bulbPurpleM, 1.0, 0, 0.5, -1.2, 1, 0.85, 1.45);
    purpleBulb.visible = false;
    g.add(redBulb, purpleBulb);
    // perancah kayu/baja di kiri-kanan lambung (MANY)
    for (let i = 0; i < 6; i++) {
      const x = i % 2 ? 5.2 : -5.2, z = -12 + i * 2.4;
      g.add(cyl(woodM, 0.09, 0.09, 6.5, x, 3.25, z));
      g.add(cyl(woodM, 0.09, 0.09, 6.5, x + (i % 2 ? 0.8 : -0.8), 3.25, z));
      g.add(box(woodM, 1.8, 0.12, 0.9, x + (i % 2 ? 0.4 : -0.4), 4.4, z));
      g.add(box(woodM, 1.8, 0.12, 0.9, x + (i % 2 ? 0.4 : -0.4), 2.2, z));
    }
    // 2 crane kuning (gantry)
    for (const cx of [-10, 10]) {
      g.add(box(craneYellowM, 0.8, 9, 0.8, cx, 4.5, -6));
      g.add(box(craneYellowM, 0.8, 9, 0.8, cx, 4.5, 2));
      g.add(box(craneYellowM, 0.8, 0.8, 9, cx, 9, -2));
      g.add(box(craneYellowM, 1.6, 1.0, 1.6, cx, 8.2, -2));
    }
    // tumpukan pelat baja + tong + tali
    for (let i = 0; i < 5; i++) g.add(box(steelM, 2.2, 0.15, 1.2, -9 + i * 0.4, 0.2 + i * 0.16, 5, 0.1 * i));
    for (let i = 0; i < 6; i++) g.add(cyl(darkSteelM, 0.45, 0.45, 1.1, 8 + (i % 3) * 1.1, 0.55, 4 + Math.floor(i / 3) * 1.2));
    for (let i = 0; i < 3; i++) {
      const coil = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.16, 8, 16), ropeM);
      coil.rotation.x = Math.PI / 2; coil.position.set(-7 + i * 2.5, 0.18, 7); coil.castShadow = true; g.add(coil);
    }
    // awan + rumput tepi galangan (dunia penuh, bukan beton kosong)
    for (let i = 0; i < 8; i++) {
      const bush = sph(lam(`ksBush${i}`, () => ({ color: i % 2 ? "#2E7D32" : "#388E3C" })), 0.7, -13 + i * 3.7, 0.5, 8.5, 1, 0.8, 1);
      g.add(bush);
    }
    b.build(g);
    // simpan referensi bulb untuk toggle S2
    (g as unknown as { userData: Record<string, THREE.Object3D> }).userData = {};
    yardGroup.userData.redBulb = redBulb;
    yardGroup.userData.purpleBulb = purpleBulb;
  }

  // ================= BOILER (ruang ketel) =================
  const furnaceFlames: THREE.Mesh[] = [];
  const furnaceFire: THREE.Mesh[] = [];
  const coalLumps: THREE.Mesh[] = [];
  const coalGroup = new THREE.Group();
  {
    const g = boilerGroup;
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(22, 18), floorDarkM);
    floor.rotation.x = -Math.PI / 2; floor.position.set(-30, 0.02, 0); floor.receiveShadow = true; g.add(floor);
    // dinding utara + samping (gelap berminyak)
    g.add(box(wallM, 22, 6, 0.6, -30, 3, -8));
    g.add(box(wallM, 0.6, 6, 18, -41, 3, 0));
    g.add(box(wallM, 0.6, 6, 18, -19, 3, 0));
    // 3 tungku batu bara berderet (ref 04) di dinding utara z -6.5
    for (let k = 0; k < 3; k++) {
      const fx = -34 + k * 4;
      g.add(box(darkSteelM, 2.6, 2.4, 1.4, fx, 1.2, -6.5));
      g.add(box(steelM, 2.7, 0.3, 1.5, fx, 2.55, -6.5));
      // pintu api (terbuka, oranye menyala)
      // FIX BLOOM (7 Des 2026): #FF6F00 lum linear 0,33 — di bawah
      // threshold Bloom 1,0, api tungku tidak pernah bloom. HDR
      // (2.6, 0.85, 0.03) lum ~1,16 (iterasi 3: v2 (2.6,1.05,0.05)
      // jadi krem pucat — G diturunkan). world.ts menimpa warna ini tiap
      // frame — nilai di sana HARUS sama (lihat FIX BLOOM di world.ts).
      const fire = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.0),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 0.85, 0.03) }));
      fire.position.set(fx, 0.9, -5.75); g.add(fire);
      furnaceFire.push(fire);
      // lidah api (cone oranye, skala berkedip 2 sinus di world.ts)
      // FIX BLOOM (7 Des 2026): #FFB300 lum 0,55 -> HDR (2.6, 0.85, 0.03)
      // lum ~1,16. ITERASI 2: v1 (2.8, 1.9, 0.1) jadi KUNING PUCAT
      // (ACES 242,225,118) — G terlalu tinggi; api harus oranye, bukan
      // putih-kuning. ITERASI 3: (2.6,1.05,0.05) masih krem (254,243,187)
      // — G diturunkan lagi + intensity day diturunkan.
      const flame = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.4, 10),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 0.85, 0.03) }));
      flame.position.set(fx, 1.0, -5.5); g.add(flame);
      furnaceFlames.push(flame);
      // cerobong kecil di atas tungku
      g.add(cyl(darkSteelM, 0.3, 0.35, 2.5, fx, 3.8, -6.5));
    }
    // tumpukan batu bara 90+ bongkah seeded di atas gundukan (ref 12)
    const mound = sph(coalM, 2.2, -27, 0.1, 0.5, 1.4, 0.55, 1.2);
    coalGroup.add(mound);
    const lumpGeo = new THREE.DodecahedronGeometry(0.22, 0);
    for (let i = 0; i < 92; i++) {
      const m = new THREE.Mesh(lumpGeo, i % 2 ? coalM : coalM2);
      const a = r() * Math.PI * 2, rr = Math.sqrt(r()) * 2.6;
      const lx = -27 + Math.cos(a) * rr * 1.3, lz = 0.5 + Math.sin(a) * rr * 1.1;
      const ly = 0.25 + (1 - rr / 2.6) * 0.9 + r() * 0.25;
      m.position.set(lx, ly, lz);
      m.rotation.set(r() * 3, r() * 3, r() * 3);
      const s = 0.7 + r() * 0.8; m.scale.setScalar(s);
      m.castShadow = true; m.receiveShadow = true;
      coalGroup.add(m); coalLumps.push(m);
    }
    // tumpukan kedua (latar) — 30 bongkah
    for (let i = 0; i < 30; i++) {
      const m = new THREE.Mesh(lumpGeo, coalM2);
      const a = r() * Math.PI * 2, rr = Math.sqrt(r()) * 1.4;
      m.position.set(-36 + Math.cos(a) * rr, 0.25 + r() * 0.5, 4 + Math.sin(a) * rr);
      m.rotation.set(r() * 3, r() * 3, r() * 3); m.scale.setScalar(0.7 + r() * 0.6);
      m.castShadow = true; g.add(m);
    }
    g.add(coalGroup);
    // pipa besi + katup + tangga di dinding
    for (let i = 0; i < 3; i++) {
      const pipe = cyl(steelM, 0.14, 0.14, 16, -38 + i * 0.5, 4.6, -7.6, 8);
      pipe.rotation.z = Math.PI / 2; g.add(pipe);
    }
    for (let i = 0; i < 3; i++) {
      const valve = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.07, 8, 16), brassM);
      valve.position.set(-24 + i * 3, 2.2, -7.6); valve.castShadow = true; g.add(valve);
    }
    for (let i = 0; i < 5; i++) g.add(box(woodM, 0.9, 0.08, 0.25, -21, 0.8 + i * 0.9, -7.5));
    g.add(box(woodM, 0.08, 5, 0.08, -21.4, 2.8, -7.5));
    g.add(box(woodM, 0.08, 5, 0.08, -20.6, 2.8, -7.5));
    // ember + sekop kedua bersandar dinding
    g.add(cyl(darkSteelM, 0.35, 0.28, 0.6, -25, 0.3, 2.5));
    const shovel = box(woodM, 0.08, 1.4, 0.08, -22.5, 0.7, -7.4, 0);
    shovel.rotation.z = 0.25; g.add(shovel);
    b.build(g);
  }

  // ================= DECK (dek kayu) =================
  const furniture: { g: THREE.Group; home: THREE.Vector3 }[] = [];
  const deckFlames: THREE.Mesh[] = [];
  const smokePuffs: THREE.Mesh[] = [];
  const smokeMat = new THREE.MeshBasicMaterial({ color: "#3A3A3A", transparent: true, opacity: 0.85 });
  const deckFire = new THREE.Group();
  // FIX BLOOM (7 Des 2026): #FF5A00 lum 0,30 -> HDR (2.6, 0.85, 0.03)
  // lum ~1,16 (iterasi 3, sama dengan api). world.ts menimpa warna ini
  // tiap frame (burn > 0,3) — nilai di sana HARUS sama.
  const deckEmbers = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.25, 1.6),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 0.85, 0.03) }));
  {
    const g = deckGroup;
    // dek kayu papan + sambungan
    const deck = new THREE.Mesh(new THREE.PlaneGeometry(22, 20), deckM);
    deck.rotation.x = -Math.PI / 2; deck.position.set(24, 0.02, -1); deck.receiveShadow = true; g.add(deck);
    // lambung samping dek (pagar kapal)
    g.add(box(hullWhiteM, 22, 1.2, 0.5, 24, 0.6, -10.5));
    g.add(box(hullBlackM, 22, 0.4, 0.55, 24, 0.15, -10.5));
    // reling putih di tepi selatan + tiang-tiangnya
    for (let i = 0; i < 9; i++) g.add(cyl(whiteM, 0.05, 0.05, 1.1, 14.5 + i * 2.4, 0.55, 8));
    const rail = cyl(whiteM, 0.05, 0.05, 21, 24, 1.1, 8, 8);
    rail.rotation.z = Math.PI / 2; g.add(rail);
    // tiang layar + tali-temali
    g.add(cyl(woodDarkM, 0.16, 0.2, 9, 28, 4.5, -6));
    g.add(box(woodDarkM, 3.2, 0.14, 0.14, 28, 7.5, -6));
    for (const [x1, z1, x2, z2] of [[28, -6, 20, -9], [28, -6, 32, -9], [28, 7.5, 20, 8], [28, 7.5, 32, 8]] as const) {
      const dx = x2 - x1, dz = z2 - z1, len = Math.hypot(dx, dz);
      const rope = cyl(ropeM, 0.03, 0.03, len, (x1 + x2) / 2, 5.5, (z1 + z2) / 2, 6);
      rope.rotation.z = Math.PI / 2; rope.rotation.y = -Math.atan2(dz, dx);
      g.add(rope);
    }
    // cerobong hitam berasap (ref 09: bentuk cerobong + arah asap; asap GELAP)
    g.add(cyl(darkSteelM, 0.9, 1.05, 5, 20, 2.5, -7));
    g.add(cyl(steelM, 1.0, 0.9, 0.5, 20, 5.2, -7));
    for (let i = 0; i < 6; i++) {
      const puff = sph(smokeMat, 0.7 + i * 0.12, 20, 5.8 + i * 0.9, -7);
      puff.castShadow = false;
      smokePuffs.push(puff); g.add(puff);
    }
    // sekoci + peti + tong + gulungan tali
    const boat = new THREE.Group();
    boat.add(box(woodM, 2.6, 0.5, 1.1, 0, 0.4, 0));
    boat.add(box(woodDarkM, 2.2, 0.3, 0.9, 0, 0.75, 0));
    boat.position.set(30, 0, 5); g.add(boat);
    for (let i = 0; i < 4; i++) g.add(box(woodM, 0.9, 0.9, 0.9, 16 + (i % 2) * 1.1, 0.45, 5 + Math.floor(i / 2) * 1.1));
    for (let i = 0; i < 4; i++) g.add(cyl(woodDarkM, 0.4, 0.4, 1.0, 31 + i * 0.2, 0.5, -2 + i * 0.5));
    // furnitur kayu UTUH (4 kursi + 2 meja) — dibakar di S5
    const chair = (x: number, z: number): THREE.Group => {
      const c = new THREE.Group();
      c.add(box(woodM, 0.55, 0.06, 0.55, 0, 0.45, 0));
      c.add(box(woodM, 0.55, 0.7, 0.06, 0, 0.8, -0.25));
      for (const [lx, lz] of [[-0.24, -0.24], [0.24, -0.24], [-0.24, 0.24], [0.24, 0.24]] as const)
        c.add(box(woodDarkM, 0.06, 0.45, 0.06, lx, 0.22, lz));
      c.position.set(x, 0, z);
      return c;
    };
    const table = (x: number, z: number): THREE.Group => {
      const tb = new THREE.Group();
      tb.add(box(woodM, 1.3, 0.08, 0.8, 0, 0.75, 0));
      for (const [lx, lz] of [[-0.55, -0.3], [0.55, -0.3], [-0.55, 0.3], [0.55, 0.3]] as const)
        tb.add(box(woodDarkM, 0.08, 0.75, 0.08, lx, 0.37, lz));
      tb.position.set(x, 0, z);
      return tb;
    };
    // FIX (7 Des): z 0,5..2 -> -2..-3,2 (sisi utara, DI BELAKANG garis jalan
    // kapten/welder z~0) — v3 kursi di (22,5, 0,5) duduk TEPAT di tengah
    // frame S4, menghalangi two-shot kapten-welder. Di S5 (high angle)
    // furnitur tetap terlihat + jatuh ke api (24,0,-1) dari jarak dekat.
    const spots: [number, number][] = [[22.5, -2.5], [23.5, -2.8], [25.5, -2.5], [25.8, -2.0], [22.8, -3.0], [25.5, -3.2]];
    spots.forEach(([x, z], i) => {
      const f = i < 4 ? chair(x, z) : table(x, z);
      g.add(f);
      furniture.push({ g: f, home: new THREE.Vector3(x, 0, z) });
    });
    // api furnitur (24,0,-1): cincin batu + lidah api + bara
    deckFire.position.set(24, 0, -1);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      deckFire.add(box(lam("ksStone", () => ({ color: "#8D8D8D" })), 0.35, 0.25, 0.3, Math.cos(a) * 0.9, 0.12, Math.sin(a) * 0.9));
    }
    for (let k = 0; k < 3; k++) {
      // FIX BLOOM (7 Des 2026): #FFB300/#FF6F00 lum 0,55/0,33 -> HDR
      // (2.6, 0.85, 0.03) lum ~1,16 (iterasi 3: v2 (2.6,1.05,0.05)
      // masih krem — G diturunkan lagi).
      const fl = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.3, 10),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 0.85, 0.03) }));
      fl.position.set((k - 1) * 0.4, 0.7, (k % 2) * 0.3 - 0.15);
      deckFire.add(fl); deckFlames.push(fl);
    }
    deckEmbers.position.set(0, 0.15, 0);
    deckFire.add(deckEmbers);
    g.add(deckFire);
    b.build(g);
  }

  // ================= OCEAN (laut) =================
  const ducks: THREE.Group[] = [];
  const gulls: { g: THREE.Group; wl: THREE.Mesh; wr: THREE.Mesh }[] = [];
  let oceanMesh: THREE.Mesh;
  let oceanBase: Float32Array;
  let bigWave: THREE.Mesh;
  let crestFoam: THREE.Mesh;
  {
    const g = oceanGroup;
    // laut sinus per-vertex (pola template §1d) — animasi di world.ts
    const geo = new THREE.PlaneGeometry(52, 28, 52, 28);
    geo.rotateX(-Math.PI / 2);
    oceanBase = new Float32Array(geo.attributes.position.array as Float32Array);
    oceanMesh = new THREE.Mesh(geo, waterM);
    oceanMesh.position.set(0, 0, 32); oceanMesh.receiveShadow = true;
    g.add(oceanMesh);
    // lambung kapal di tengah (haluan ke barat, -x), buih di haluan
    const ship = new THREE.Group();
    ship.add(box(hullWhiteM, 16, 3.5, 5, 0, 2.2, 0));
    ship.add(box(hullBlackM, 16.1, 1.0, 5.1, 0, 0.7, 0));
    ship.add(box(hullRedM, 16.1, 0.6, 5.1, 0, 0.2, 0));
    const bowW = new THREE.Mesh(new THREE.ConeGeometry(3.6, 4, 4), hullWhiteM);
    bowW.rotation.z = Math.PI / 2; bowW.rotation.y = Math.PI / 4; bowW.scale.set(1, 1, 0.7);
    bowW.position.set(-9.5, 2.2, 0); bowW.castShadow = true; ship.add(bowW);
    ship.add(cyl(darkSteelM, 0.7, 0.8, 3.5, -2, 5.5, 0));
    ship.add(cyl(darkSteelM, 0.7, 0.8, 3.5, 3, 5.5, 0));
    ship.add(cyl(woodDarkM, 0.1, 0.12, 6, 6, 6.5, 0));
    ship.add(box(woodM, 5, 0.3, 4.6, 0, 4.1, 0)); // dek kapal
    // FIX (7 Des): sisi selatan lambung v1 dinding polos raksasa di S6 —
    // porthole kuning + rumah geladak berjendela supaya latar terbaca.
    for (let i = 0; i < 8; i++) ship.add(box(brassM, 0.5, 0.5, 0.1, -7 + i * 2, 2.6, 2.56));
    ship.add(box(whiteM, 4, 1.2, 3, 0, 4.7, 0)); // rumah geladak
    for (let i = 0; i < 3; i++) ship.add(box(darkSteelM, 0.7, 0.7, 0.1, -1.2 + i * 1.2, 4.8, 1.56));
    ship.position.set(0, 1.0, 30);
    g.add(ship);
    // gelombang haluan putih (ref 06: bentuk V + buih) di depan haluan
    const bowWave = sph(lam("ksFoam", () => ({ color: "#FFFFFF" })), 1.6, -11, 0.25, 30, 1.6, 0.35, 1);
    bowWave.castShadow = false; g.add(bowWave);
    const bowWave2 = sph(lam("ksFoam2", () => ({ color: "#E3F2FD" })), 1.1, -10, 0.2, 27.5, 1.4, 0.3, 0.8);
    bowWave2.castShadow = false; g.add(bowWave2);
    // 7 bebek mallard (ref 07: kepala hijau + paruh kuning + badan cokelat)
    for (let i = 0; i < 7; i++) {
      const d = new THREE.Group();
      const body = sph(lam("ksDuckBody", () => ({ color: "#8D6E63" })), 0.28, 0, 0.14, 0, 1, 0.7, 1.5);
      const head = sph(lam("ksDuckHead", () => ({ color: "#1B5E20" })), 0.13, 0, 0.34, 0.38);
      const beak = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.16, 8), lam("ksDuckBeak", () => ({ color: "#FFC107" })));
      beak.rotation.x = Math.PI / 2; beak.position.set(0, 0.34, 0.55);
      const tail = box(lam("ksDuckTail", () => ({ color: "#5D4037" })), 0.16, 0.08, 0.2, 0, 0.22, -0.42);
      d.add(body, head, beak, tail);
      // FIX (7 Des): jarak 1,15 -> 0,7 (cocok duckAt).
      d.position.set(-11 + i * 0.7, 0, 34);
      g.add(d); ducks.push(d);
    }
    // ombak haluan RAKSASA S7 (~4 m, puncak berbusa) — dome biru-putih
    bigWave = new THREE.Mesh(
      new THREE.SphereGeometry(2.4, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2),
      lam("ksBigWave", () => ({ color: "#1E88E5" })));
    bigWave.position.set(2, 0, 32); bigWave.castShadow = true; bigWave.receiveShadow = true;
    g.add(bigWave);
    // FIX (7 Des): v1 busa statis di y=3,4, skala (1,8,0,4,0,9) = piring
    // putih 4 m MELAYANG 0,66 m di atas puncak ombak (2,74 m) — menutupi
    // camar + terbaca piring terbang. Sekarang busa mengikuti puncak
    // (dianimasi di world.ts: y = 0,75*wh) + lebih kecil/datar (2,0x0,33 m,
    // v4: 1,98x0,33 — camar pindah ke lereng selatan supaya tidak tertutup).
    const crestFoam0 = sph(lam("ksCrestFoam", () => ({ color: "#FFFFFF" })), 1.1, 2, 2.8, 32, 0.9, 0.15, 0.5);
    crestFoam0.castShadow = false; g.add(crestFoam0); crestFoam = crestFoam0;
    // 6 camar (ref 08): 2 duduk di puncak ombak, 4 terbang
    for (let i = 0; i < 6; i++) {
      const gg = new THREE.Group();
      const mat = lam("ksGull", () => ({ color: "#FAFAFA" }));
      const matG = lam("ksGullGrey", () => ({ color: "#B0BEC5" }));
      const body = sph(mat, 0.16, 0, 0, 0, 1, 0.8, 1.6);
      const head = sph(mat, 0.09, 0, 0.12, 0.24);
      const beak = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.12, 6), lam("ksGullBeak", () => ({ color: "#FFC107" })));
      beak.rotation.x = Math.PI / 2; beak.position.set(0, 0.12, 0.36);
      const wingGeoL = new THREE.BoxGeometry(0.55, 0.03, 0.22); wingGeoL.translate(-0.28, 0, 0);
      const wingGeoR = new THREE.BoxGeometry(0.55, 0.03, 0.22); wingGeoR.translate(0.28, 0, 0);
      const wl = new THREE.Mesh(wingGeoL, matG); wl.position.set(-0.05, 0.06, 0);
      const wr = new THREE.Mesh(wingGeoR, matG); wr.position.set(0.05, 0.06, 0);
      gg.add(body, head, beak, wl, wr);
      // FIX (7 Des): skala 1,4x — v1 camar 0,5 m tak terbaca di jarak 8,5 m.
      gg.scale.setScalar(1.4);
      gg.position.set(2 + i, 4, 32);
      g.add(gg); gulls.push({ g: gg, wl, wr });
    }
    // pelabuhan di kejauhan (latar S6): 3 kapal kecil + dermaga
    for (let i = 0; i < 3; i++) {
      const far = box(hullBlackM, 8 - i, 2, 3, -14 + i * 12, 1, 42);
      g.add(far);
      g.add(cyl(darkSteelM, 0.4, 0.45, 2.2, -14 + i * 12, 3, 42));
    }
    b.build(g);
  }

  // ================= UNDERWATER (bawah air, cutaway S9) =================
  let crest: THREE.Mesh;
  let trough: THREE.Mesh;
  let flatWater: THREE.Mesh;
  {
    const g = uwGroup;
    // air teal gelap: permukaan dari bawah (bidang tembus pandang di atas)
    const surface = new THREE.Mesh(new THREE.PlaneGeometry(30, 24),
      new THREE.MeshBasicMaterial({ color: "#4DD0E1", transparent: true, opacity: 0.35, side: THREE.DoubleSide }));
    surface.rotation.x = Math.PI / 2; surface.position.set(24, 2, 32); g.add(surface);
    // dasar laut berpasir jauh di bawah
    const sand = new THREE.Mesh(new THREE.PlaneGeometry(30, 24), sandM);
    sand.rotation.x = -Math.PI / 2; sand.position.set(24, -6, 32); sand.receiveShadow = true; g.add(sand);
    // potongan melintang lambung (cutaway bersih ala es puter)
    g.add(box(hullBlackM, 7, 3.2, 2.2, 24, 1.6, 31));
    g.add(box(hullRedM, 7.1, 0.6, 2.3, 24, 0.2, 31));
    g.add(box(hullWhiteM, 7, 1.0, 2.2, 24, 3.4, 31));
    // bulb MERAH di depan bawah haluan — MeshBasicMaterial (bukan Lambert):
    // di bawah air cahaya "silver" membuat Lambert #D32F2F jadi PINK (v2);
    // basic #D32F2F selalu merah — warna cerita harus terbaca.
    // FIX BLOOM (7 Des 2026): #D32F2F lum linear 0,16 — tidak pernah
    // lolos threshold Bloom 1,0, jadi S9 tidak bisa bloom. HDR
    // (6.0, 0.08, 0.05) lum ~1,34. ITERASI 2: v1 (4.0, 0.45, 0.40) jadi
    // PINK PUCAT (ACES 255,166,141); v2 (5.5,0.15,0.12) masih krem-pink
    // (254,228,203) — G/B diturunkan lagi + intensity silver diturunkan
    // supaya bulb tetap MERAH, bukan krem.
    const uwBulb = sph(new THREE.MeshBasicMaterial({ color: new THREE.Color(6.0, 0.08, 0.05) }), 1.4, 24, -1.2, 33, 1, 0.85, 1.45);
    g.add(uwBulb);
    // GELOMBANG HALUAN (crest, naik) — gundukan biru-putih
    crest = sph(lam("ksCrest", () => ({ color: "#4FC3F7" })), 1.6, 22.5, 0.6, 33, 1.4, 0.7, 1.1);
    crest.castShadow = false; g.add(crest);
    // GELOMBANG BULB (trough, turun) — lembah teal gelap di atas bulb
    trough = sph(lam("ksTrough", () => ({ color: "#01579B" })), 1.5, 25.5, -0.4, 33, 1.4, 0.5, 1.1);
    trough.castShadow = false; g.add(trough);
    // permukaan DATAR setelah bertemu (muncul saat cancel)
    flatWater = new THREE.Mesh(new THREE.PlaneGeometry(14, 8),
      new THREE.MeshBasicMaterial({ color: "#81D4FA", transparent: true, opacity: 0.55, side: THREE.DoubleSide }));
    flatWater.rotation.x = Math.PI / 2; flatWater.position.set(24, 0.05, 33);
    flatWater.visible = false; g.add(flatWater);
    // batu + rumput laut di dasar — FIX (7 Des): batu v1 kecil-bulat di atas
    // rumput tipis = terbaca "lollipop"; sekarang batu BESAR + PIPIH (di pasir)
    // dan rumput lebih tebal.
    for (let i = 0; i < 6; i++) g.add(sph(lam(`ksUwRock${i}`, () => ({ color: "#78909C" })), 0.7 + (i % 3) * 0.3, 16 + i * 3, -5.6, 28 + (i % 2) * 6, 1, 0.55, 1));
    for (let i = 0; i < 8; i++) {
      const weed = cyl(lam("ksWeed", () => ({ color: "#2E7D32" })), 0.09, 0.12, 1.2 + (i % 3) * 0.4, 15 + i * 2.2, -5.2, 26 + (i % 3) * 4, 6);
      weed.rotation.z = 0.15 * (i % 2 ? 1 : -1);
      g.add(weed);
    }
    b.build(g);
  }

  // ================= HARBOR (pelabuhan S10) =================
  {
    const g = harborGroup;
    const water = new THREE.Mesh(new THREE.PlaneGeometry(34, 26), waterDeepM);
    water.rotation.x = -Math.PI / 2; water.position.set(-30, 0.02, 32); water.receiveShadow = true; g.add(water);
    // 10 kapal berlabuh (warna-warni, ukuran bervariasi; 2 terdekat bulb
    // merah mengintip di bawah garis air — callback visual)
    // FIX (7 Des): baris 1 v1 z 26-28 MENUMPUK DI ATAS dermaga (z 25-29) dan
    // menutup kapten — sekarang baris 1 z 32-34, baris 2 z 40-42 (di belakang
    // dermaga dari kamera utara).
    const hullCols = ["#212121", "#37474F", "#5D4037", "#1A237E", "#B71C1C", "#004D40", "#4E342E", "#263238", "#3E2723", "#0D47A1"];
    for (let i = 0; i < 10; i++) {
      const hx = -42 + (i % 5) * 6.5, hz = 32 + Math.floor(i / 5) * 8 + (i % 2) * 2;
      const len = 8 + (i % 4) * 2.5, wid = 3 + (i % 3);
      const col = lam(`ksHarborHull${i}`, () => ({ color: hullCols[i] }));
      const ship = new THREE.Group();
      ship.add(box(col, len, 2.2, wid, 0, 1.1, 0));
      ship.add(box(whiteM, len * 0.5, 1.0, wid * 0.7, -len * 0.15, 2.6, 0));
      ship.add(cyl(darkSteelM, 0.45, 0.55, 2.4, len * 0.2, 3.4, 0));
      ship.add(cyl(woodDarkM, 0.08, 0.1, 4.5, -len * 0.3, 4.2, 0));
      ship.add(cyl(woodDarkM, 0.08, 0.1, 4.5, len * 0.3, 4.2, 0));
      if (i < 2) ship.add(sph(bulbRedM, 0.8, -len / 2 - 0.5, -0.3, 0, 1, 0.8, 1.3)); // bulb mengintip
      ship.position.set(hx, 0, hz);
      ship.rotation.y = (i % 3 - 1) * 0.25;
      g.add(ship);
    }
    // dermaga kayu + gudang + crane di latar
    const pier = new THREE.Group();
    pier.add(box(woodM, 12, 0.4, 4, 0, 0.5, 0));
    for (let i = 0; i < 6; i++) pier.add(cyl(woodDarkM, 0.12, 0.12, 1.0, -5 + i * 2, 0, 1.8));
    pier.position.set(-30, 0, 27);
    g.add(pier);
    house(b, -40, 22, 0, 6, 5, 5, 0);
    house(b, -18, 20, 0.2, 5, 4, 4.5, 1);
    g.add(box(craneYellowM, 0.7, 8, 0.7, -14, 4, 22));
    g.add(box(craneYellowM, 0.7, 0.7, 7, -14, 8, 22));
    // camar di langit sore (statis di sini; yang terbang di world.ts birds)
    b.build(g);
  }

  // ---- api tungku (kelompok + bara, world.ts mengatur intensitas) ----
  const fire = new THREE.Group();
  fire.position.set(-30, 1.2, -6);
  // FIX BLOOM (7 Des 2026): #FF5A00 lum 0,30 -> HDR (2.6, 0.85, 0.03)
  // lum ~1,16 (iterasi 3). world.ts menimpa warna ini tiap frame
  // (fa > 0,3) — nilai di sana HARUS sama.
  const embers = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.3, 0.8),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 0.85, 0.03) }));
  embers.position.set(0, -0.4, 0);
  fire.add(embers);
  root.add(fire);

  const flames = [...furnaceFlames, ...deckFlames];
  return {
    fire, flames, embers, grassMats: [],
    yardGroup, boilerGroup, deckGroup, oceanGroup, uwGroup, harborGroup,
    oceanMesh, oceanBase, ducks, gulls, bigWave, crestFoam, crest, trough, flatWater,
    coalGroup, coalLumps, furniture, deckFire, deckFlames, deckEmbers,
    smokePuffs, smokeMat, purpleBulb: yardGroup.userData.purpleBulb as THREE.Mesh,
    redBulb: yardGroup.userData.redBulb as THREE.Mesh,
    furnaceFlames, furnaceFire,
  };
};
export const buildScientist = buildKapalshort;
export const buildRandomNumbers = buildKapalshort;
