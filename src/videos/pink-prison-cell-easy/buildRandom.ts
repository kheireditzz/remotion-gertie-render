// Static scenery for Pink Prison Cell Experiment — Video 110.
// SATU blok penjara U.S. Naval Correctional Center, Seattle, 1979, dalam
// SATU dunia statis (buildPrison):
// - SEL PINK (x -2,6..2,6, z -2,4..2,4, tinggi 2,8): dinding + langit-langit
//   pink P-618 #FF91AF bertekstur plester (BUKAN bidang datar — noise +
//   streaks + seams), lantai beton abu, pintu jeruji besi depan (batang
//   vertikal + 2 rel horizontal + kusen, bukaan x -0,9..0,9), ranjang besi
//   rangka anyam + kasur + bantal + selimut oranye, toilet + wastafel
//   porselen putih, rak dinding + buku + cangkir logam, papan "CELL 105 — PINK".
// - SEL ABU-ABU (pusat x=6, identik, dinding abu-abu #9a9a9a, papan
//   "CELL 104"), ranjang + toilet + rak yang sama.
// - RUANG TES SCHAUSS (pusat x=-8, dinding putih, meja kayu, kartu pink
//   18x24 inci di atas meja, papan tulis kecil).
// - KORIDOR (x -10..10, z 2,4..5,5, atrium 7 m): lantai beton, dinding jauh
//   z 5,5 dengan jendela tinggi + lampu neon hangat (strip emissive HDR),
//   pagar balkon lantai 2 (y 3,2), pintu-pintu sel jauh, bangku koridor.
// - PROP KUNCI (3D volumetrik + PBR, foto referensi wajib): kaleng cat pink
//   (silinder + pegangan + tutup + cat pink di dalam), rol cat (gagang kayu
//   + ferrule logam + rol busa pink), kuas cat lebar (gagang kayu + ferrule
//   + bulu), kartu pink 18x24 inci (karton tebal 3:4, #FF91AF).
// Bentuk/warna/proporsi = ref-photos/01-10 (REFERENCES.md).
// Anti-flicker: bidang lantai/dinding berjarak 0,05-0,1 m, tidak koplanar.
// BLOOM: sumber cahaya HARUS HDR (warna > 1,0) — strip neon hangat di koridor.
import * as THREE from "three";
import { lam, Kit, Ray } from "./build";
import { ctex, rep, plaster } from "./paint";

export type PrisonSet = {
  prisonGroup: THREE.Group; corridorGroup: THREE.Group; testRoomGroup: THREE.Group;
  paintCanGroup: THREE.Group; rollerGroup: THREE.Group; brushGroup: THREE.Group;
  pinkCardGroup: THREE.Group; pinkCardTable: THREE.Group;
  paintPatchGrey: THREE.Mesh; paintPatchPink: THREE.Mesh;
  neonStrips: THREE.Mesh[];
  cellSignPink: THREE.Mesh; cellSignGrey: THREE.Mesh;
};
export type ShipSet = PrisonSet;
export type RandomSet = PrisonSet;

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
/** batang lurus antara dua titik (jeruji / tiang / gagang) */
const strut = (mat: THREE.Material, a: [number, number, number], b: [number, number, number], r: number): THREE.Mesh => {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
  const len = va.distanceTo(vb);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 8), mat);
  m.position.copy(va).add(vb).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize());
  m.castShadow = true; m.receiveShadow = true;
  return m;
};

/** Dinding pink P-618 bertekstur: plester hot pink bertekstur (BUKAN bidang
 *  datar — noise + streaks + seams).
 *  WARNA ALBEDO #F9759F (BUKAN #FF91AF mentah): di bawah preset "calm"
 *  (sun 3,4 + hemi 1,15 + ACES) albedo #FF91AF ter-render jadi #E9AFBD
 *  (pucat, terukur di still s1 9 Des) — albedo diperdalam supaya HASIL
 *  render-nya terbaca #FF91AF. Fakta warna tetap P-618 #FF91AF. */
const pinkWallTex = () => ctex("ppPinkWall", 512, 512, (g, r) => {
  g.fillStyle = "#F9759F"; g.fillRect(0, 0, 512, 512);
  // blotch plester: diperkuat (alpha 0,16 -> 0,24, radius s/d 24 px) + blotch
  // besar lembut (30-60 px, alpha 0,10) supaya makro S6 terbaca bertekstur,
  // bukan bidang kosong (cacat still gate 9 Des + 10 Des). Rasio gelap/terang
  // tetap 50/50 jadi rata-rata warna dinding tidak berubah (#FF91AF).
  for (let i = 0; i < 900; i++) {
    const x = r() * 512, y = r() * 512, rad = 2 + r() * 22;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    const dark = r() > 0.5;
    gr.addColorStop(0, dark ? "rgba(214,90,130,0.24)" : "rgba(255,190,210,0.24)");
    gr.addColorStop(1, "rgba(249,117,159,0)");
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill();
  }
  for (let i = 0; i < 40; i++) {
    const x = r() * 512, y = r() * 512, rad = 30 + r() * 30;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    const dark = r() > 0.5;
    gr.addColorStop(0, dark ? "rgba(214,90,130,0.10)" : "rgba(255,190,210,0.10)");
    gr.addColorStop(1, "rgba(249,117,159,0)");
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill();
  }
  // streak vertikal samar (sapuan rol cat) — diperkuat (0,13 -> 0,22) supaya
  // makro S6 tidak terbaca bidang kosong (cacat still gate 9 Des).
  for (let i = 0; i < 26; i++) {
    const x = r() * 512;
    const lg = g.createLinearGradient(x, 0, x + 6 + r() * 10, 0);
    lg.addColorStop(0, "rgba(255,170,195,0)"); lg.addColorStop(0.5, "rgba(255,170,195,0.22)"); lg.addColorStop(1, "rgba(255,170,195,0)");
    g.fillStyle = lg; g.fillRect(x, 0, 16, 512);
  }
  // seams horizontal lembut tiap 128 px (= 0,7 m) — diperkuat
  g.strokeStyle = "rgba(190,70,110,0.26)"; g.lineWidth = 2;
  for (let y = 128; y < 512; y += 128) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
});
/** Dinding abu-abu bertekstur (sel pembanding + koridor bawah). */
const greyWallTex = () => ctex("ppGreyWall", 512, 512, (g, r) => {
  g.fillStyle = "#9a9a9a"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 700; i++) {
    const x = r() * 512, y = r() * 512, rad = 2 + r() * 12;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    const dark = r() > 0.5;
    gr.addColorStop(0, dark ? "rgba(90,90,90,0.12)" : "rgba(200,200,200,0.10)");
    gr.addColorStop(1, "rgba(154,154,154,0)");
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill();
  }
  g.strokeStyle = "rgba(70,70,70,0.18)"; g.lineWidth = 2;
  for (let y = 128; y < 512; y += 128) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
});
/** Dinding putih ruang tes (plester putih hangat + noda samar). */
const whiteWallTex = () => ctex("ppWhiteWall", 512, 512, (g, r) => {
  g.fillStyle = "#f2ede4"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 500; i++) {
    const x = r() * 512, y = r() * 512, rad = 2 + r() * 12;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, r() > 0.5 ? "rgba(190,175,150,0.10)" : "rgba(255,255,255,0.12)");
    gr.addColorStop(1, "rgba(242,237,228,0)");
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill();
  }
});
/** Lantai beton abu (speckle + retak samar + seams). */
const concreteTex = () => ctex("ppConcrete", 512, 512, (g, r) => {
  g.fillStyle = "#8a8a86"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1600; i++) {
    g.fillStyle = r() > 0.5 ? "rgba(60,60,58,0.14)" : "rgba(200,200,195,0.10)";
    g.fillRect(r() * 512, r() * 512, 2 + r() * 3, 2 + r() * 3);
  }
  g.strokeStyle = "rgba(50,50,48,0.35)"; g.lineWidth = 3;
  g.strokeRect(0, 0, 512, 512);
  g.strokeStyle = "rgba(50,50,48,0.14)"; g.lineWidth = 1.5;
  for (let i = 0; i < 5; i++) {
    g.beginPath(); let x = r() * 512, y = r() * 512; g.moveTo(x, y);
    for (let k = 0; k < 6; k++) { x += (r() - 0.5) * 90; y += (r() - 0.5) * 90; g.lineTo(x, y); }
    g.stroke();
  }
});
/** Anyaman rangka ranjang besi (grid logam, ref 04). */
const meshTex = () => ctex("ppBunkMesh", 256, 256, (g) => {
  g.fillStyle = "#5a5a60"; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = "#2e2e34"; g.lineWidth = 3;
  for (let i = 0; i <= 256; i += 16) {
    g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.stroke();
    g.beginPath(); g.moveTo(0, i); g.lineTo(256, i); g.stroke();
  }
  g.strokeStyle = "rgba(220,220,230,0.25)"; g.lineWidth = 1;
  for (let i = 8; i <= 256; i += 16) {
    g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.stroke();
  }
});
/** Teks diegetik papan nomor sel — kanvas 1024x256, teks HARUS muat
 *  (pelajaran Drain: spanduk "HEAD" terpotong karena teks melebihi kanvas). */
const signTex = (line1: string, line2: string, bg: string, fg: string) => ctex(`ppSign_${line1}_${line2}`, 1024, 256, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, 1024, 256);
  g.strokeStyle = fg; g.lineWidth = 10; g.strokeRect(8, 8, 1008, 240);
  g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = "900 92px Arial, sans-serif";
  g.fillText(line1, 512, 84);
  g.font = "900 64px Arial, sans-serif";
  g.fillText(line2, 512, 186);
});
/** Papan tulis kecil ruang tes ("PINK = CALM?" — diegetik, terbaca). */
const boardTex = () => ctex("ppBoard", 512, 256, (g) => {
  g.fillStyle = "#2e4a3a"; g.fillRect(0, 0, 512, 256);
  g.strokeStyle = "#8a6a3a"; g.lineWidth = 12; g.strokeRect(6, 6, 500, 244);
  g.fillStyle = "#f2ede4"; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = "900 54px Arial, sans-serif";
  g.fillText("PINK = CALM?", 256, 88);
  g.font = "700 34px Arial, sans-serif";
  g.fillText("38 men  -6 to -23%", 256, 172);
});

/** Satu sel penjara lengkap (dinding + jeruji + ranjang + toilet +
 *  wastafel + rak + papan nomor). `cx` = pusat x sel, `pink` = warna dinding. */
const buildCell = (
  root: THREE.Group, cx: number, pink: boolean,
  signL1: string, signL2: string,
): { sign: THREE.Mesh } => {
  const wallMat = pink
    ? lam("ppWallPink", () => ({ map: rep(pinkWallTex(), 2, 1.2) }))
    : lam("ppWallGrey", () => ({ map: rep(greyWallTex(), 2, 1.2) }));
  const ceilMat = pink
    ? lam("ppCeilPink", () => ({ map: rep(pinkWallTex(), 2, 1) }))
    : lam("ppCeilGrey", () => ({ map: rep(greyWallTex(), 2, 1) }));
  // dinding depan sel dilihat dari koridor (+z) — harus DoubleSide supaya
  // tidak tembus pandang dari luar (PlaneGeometry default FrontSide).
  wallMat.side = THREE.DoubleSide; ceilMat.side = THREE.DoubleSide;
  const floorMat = lam("ppFloor", () => ({ map: rep(concreteTex(), 3, 3) }));
  const steelMat = lam("ppSteel", () => ({ color: "#3a3f46", roughness: 0.45, metalness: 0.7 }));
  const steelLight = lam("ppSteelLight", () => ({ color: "#6a7078", roughness: 0.4, metalness: 0.75 }));
  const porcMat = lam("ppPorc", () => ({ color: "#f4f2ec", roughness: 0.15, metalness: 0.05 }));
  const woodMat = lam("ppWood", () => ({ color: "#7a5a3a", roughness: 0.8, metalness: 0 }));
  const g = new THREE.Group();
  const x0 = cx - 2.6, x1 = cx + 2.6, z0 = -2.4, z1 = 2.4, H = 2.8;
  // lantai (y 0, tebal 0,1, atas di y 0) + dinding belakang + samping
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 4.8), floorMat);
  floor.rotation.x = -Math.PI / 2; floor.position.set(cx, 0.001, 0);
  floor.receiveShadow = true; g.add(floor);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(5.2, H), wallMat);
  back.position.set(cx, H / 2, z0 + 0.01); back.receiveShadow = true; g.add(back);
  const left = new THREE.Mesh(new THREE.PlaneGeometry(4.8, H), wallMat);
  left.rotation.y = Math.PI / 2; left.position.set(x0 + 0.01, H / 2, 0); left.receiveShadow = true; g.add(left);
  const right = new THREE.Mesh(new THREE.PlaneGeometry(4.8, H), wallMat);
  right.rotation.y = -Math.PI / 2; right.position.set(x1 - 0.01, H / 2, 0); right.receiveShadow = true; g.add(right);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 4.8), ceilMat);
  ceil.rotation.x = Math.PI / 2; ceil.position.set(cx, H - 0.01, 0); g.add(ceil);
  // dinding depan (z 2,4): segmen padat di |x-cx| > 0,9 + jeruji di bukaan
  for (const [sx, w] of [[x0, 1.7], [x1 - 1.7, 1.7]] as [number, number][]) {
    const seg = new THREE.Mesh(new THREE.PlaneGeometry(w, H), wallMat);
    seg.position.set(sx + w / 2, H / 2, z1 - 0.01); seg.rotation.y = Math.PI; seg.receiveShadow = true; g.add(seg);
  }
  // kusen pintu jeruji (bukaan x cx±0,9, tinggi 2,2)
  g.add(box(steelMat, 0.08, 2.2, 0.08, cx - 0.9, 1.1, z1));
  g.add(box(steelMat, 0.08, 2.2, 0.08, cx + 0.9, 1.1, z1));
  g.add(box(steelMat, 1.88, 0.1, 0.08, cx, 2.2, z1));
  g.add(box(steelMat, 1.88, 0.08, 0.1, cx, 0.04, z1));
  // jeruji vertikal (batang r 0,02, jarak ~0,12 m, ref 08/09) + 2 rel horizontal
  for (let x = cx - 0.78; x <= cx + 0.78; x += 0.13) {
    g.add(strut(steelMat, [x, 0.08, z1], [x, 2.16, z1], 0.02));
  }
  g.add(box(steelLight, 1.8, 0.06, 0.05, cx, 0.75, z1));
  g.add(box(steelLight, 1.8, 0.06, 0.05, cx, 1.55, z1));
  // kotak kunci di kusen kanan
  g.add(box(steelLight, 0.12, 0.18, 0.06, cx + 0.9, 1.05, z1 + 0.03));
  // papan nomor sel (di atas pintu, menghadap koridor +z)
  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(1.5, 0.375),
    // latar papan pink diperdalam (#F9759F) — kompensasi cahaya, lihat pinkWallTex
    new THREE.MeshLambertMaterial({ map: signTex(signL1, signL2, pink ? "#F9759F" : "#6a6a6a", "#ffffff") }),
  );
  sign.position.set(cx, 2.5, z1 + 0.02); g.add(sign);
  // ---- ranjang besi (kiri, menempel dinding kiri; rangka anyam ref 04) ----
  const bed = new THREE.Group();
  bed.position.set(x0 + 0.55, 0, -1.2);
  for (const [px, pz] of [[-0.85, -0.4], [0.85, -0.4], [-0.85, 0.4], [0.85, 0.4]] as [number, number][]) {
    bed.add(cyl(steelMat, 0.03, 0.03, 0.55, px, 0.275, pz, 8));
  }
  bed.add(box(steelMat, 1.8, 0.06, 0.9, 0, 0.55, 0));
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.8), new THREE.MeshLambertMaterial({ map: rep(meshTex(), 2, 1) }));
  mesh.rotation.x = -Math.PI / 2; mesh.position.set(0, 0.59, 0); mesh.receiveShadow = true; bed.add(mesh);
  const mattress = box(lam("ppMattress", () => ({ color: "#e8e4da", roughness: 0.9 })), 1.7, 0.12, 0.8, 0, 0.64, 0);
  bed.add(mattress);
  bed.add(box(lam("ppPillow", () => ({ color: "#f4f2ec", roughness: 0.9 })), 0.5, 0.1, 0.35, -0.55, 0.74, 0));
  bed.add(box(lam("ppBlanket", () => ({ color: "#e86a1c", roughness: 0.9 })), 0.9, 0.05, 0.82, 0.35, 0.72, 0));
  // kepala ranjang (rel vertikal)
  bed.add(box(steelMat, 0.05, 0.7, 0.05, -0.85, 0.9, -0.4));
  bed.add(box(steelMat, 0.05, 0.7, 0.05, 0.85, 0.9, -0.4));
  bed.add(box(steelMat, 1.8, 0.05, 0.05, 0, 1.2, -0.4));
  g.add(bed);
  // ---- toilet + wastafel porselen putih (kanan belakang, ref 02/09) ----
  const wc = new THREE.Group();
  wc.position.set(x1 - 0.55, 0, -1.7);
  wc.add(box(porcMat, 0.45, 0.55, 0.18, 0, 0.55, -0.28)); // tangki
  wc.add(cyl(porcMat, 0.19, 0.15, 0.4, 0, 0.2, 0, 16)); // badan
  const seat = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.035, 10, 20), porcMat);
  seat.rotation.x = Math.PI / 2; seat.position.set(0, 0.42, 0); seat.castShadow = true; wc.add(seat);
  g.add(wc);
  const sink = new THREE.Group();
  sink.position.set(x1 - 0.55, 0, -0.7);
  sink.add(cyl(porcMat, 0.09, 0.12, 0.75, 0, 0.375, 0, 12)); // pedestal
  sink.add(cyl(porcMat, 0.26, 0.2, 0.14, 0, 0.82, 0, 16)); // baskom
  sink.add(cyl(steelLight, 0.02, 0.02, 0.22, 0, 0.98, -0.08, 8)); // keran
  g.add(sink);
  // ---- rak dinding + buku + cangkir (kanan, ref 05) ----
  const shelf = new THREE.Group();
  shelf.position.set(x1 - 0.08, 0, 0.6);
  shelf.add(box(woodMat, 0.06, 0.04, 1.1, 0, 1.5, 0));
  shelf.add(box(woodMat, 0.06, 0.04, 1.1, 0, 1.85, 0));
  const bookCols = ["#a83232", "#2a3a5f", "#c9a227", "#3a6a4a", "#7a4a8a"];
  for (let i = 0; i < 5; i++) {
    shelf.add(box(lam(`ppBook${i}`, () => ({ color: bookCols[i] })), 0.05, 0.24, 0.16, -0.02, 1.66, -0.35 + i * 0.18));
  }
  shelf.add(cyl(steelLight, 0.05, 0.04, 0.12, -0.02, 1.95, 0.3, 12)); // cangkir logam
  shelf.add(box(lam("ppTowel", () => ({ color: "#f4f2ec" })), 0.04, 0.4, 0.25, -0.02, 1.2, -0.3)); // handuk gantung
  g.add(shelf);
  // lampu langit-langit kecil (emissive hangat, di dalam sel)
  const lampMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.7, 1.1) });
  const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.04, 0.18), lampMat);
  lamp.position.set(cx, H - 0.06, 0); lamp.layers.set(3); g.add(lamp);
  root.add(g);
  return { sign };
};

/** Kaleng cat pink 3D (ref 06/07): silinder logam + cat pink di dalam +
 *  pegangan kawat + tutup di samping. */
const buildPaintCan = (): THREE.Group => {
  const g = new THREE.Group();
  const metal = lam("ppCanMetal", () => ({ color: "#b8bcc2", roughness: 0.35, metalness: 0.8 }));
  const pinkPaint = lam("ppCanPaint", () => ({ color: "#F9759F", roughness: 0.25, metalness: 0 }));
  g.add(cyl(metal, 0.11, 0.11, 0.24, 0, 0.12, 0, 24));
  g.add(cyl(pinkPaint, 0.10, 0.10, 0.015, 0, 0.235, 0, 24)); // permukaan cat
  g.add(cyl(metal, 0.115, 0.115, 0.02, 0, 0.01, 0, 24)); // dasar
  // pegangan kawat (setengah torus)
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.008, 8, 24, Math.PI), metal);
  handle.position.set(0, 0.24, 0); handle.castShadow = true; g.add(handle);
  // tutup logam bersandar di samping kaleng
  const lid = cyl(metal, 0.11, 0.11, 0.015, 0.17, 0.008, 0.05, 24);
  lid.rotation.z = 0.15; g.add(lid);
  // label pink di badan kaleng
  const label = new THREE.Mesh(new THREE.CylinderGeometry(0.112, 0.112, 0.1, 24, 1, true),
    new THREE.MeshLambertMaterial({ color: "#F9759F" }));
  label.position.set(0, 0.12, 0); g.add(label);
  return g;
};

/** Rol cat 3D: gagang kayu + ferrule logam + rol busa pink (dipegang Raka S4). */
const buildRoller = (): THREE.Group => {
  const g = new THREE.Group();
  const wood = lam("ppRollerWood", () => ({ color: "#a8724a", roughness: 0.8 }));
  const metal = lam("ppRollerMetal", () => ({ color: "#b8bcc2", roughness: 0.35, metalness: 0.8 }));
  const foam = lam("ppRollerFoam", () => ({ color: "#F9759F", roughness: 0.95 }));
  // gagang (sumbu Y, tangan menggenggam di y 0..0,16)
  g.add(cyl(wood, 0.018, 0.02, 0.22, 0, 0.11, 0, 10));
  g.add(cyl(metal, 0.012, 0.012, 0.08, 0, 0.24, 0, 8)); // batang bengkok ke rol
  const arm = strut(metal, [0, 0.28, 0], [0.09, 0.32, 0], 0.008);
  g.add(arm);
  // rol busa (sumbu X, panjang 0,23, diameter 0,07) di ujung atas
  const roll = cyl(foam, 0.035, 0.035, 0.23, 0.2, 0.32, 0, 16);
  roll.rotation.z = Math.PI / 2; g.add(roll);
  return g;
};

/** Kuas cat lebar 3D (ref 07): gagang kayu + ferrule logam + bulu. */
const buildBrush = (): THREE.Group => {
  const g = new THREE.Group();
  const wood = lam("ppBrushWood", () => ({ color: "#a8724a", roughness: 0.8 }));
  const metal = lam("ppBrushMetal", () => ({ color: "#c8ccd2", roughness: 0.3, metalness: 0.85 }));
  const bristle = lam("ppBrushBristle", () => ({ color: "#3a2a1a", roughness: 0.95 }));
  g.add(box(wood, 0.035, 0.16, 0.012, 0, 0.08, 0));
  g.add(box(metal, 0.08, 0.05, 0.014, 0, 0.18, 0));
  g.add(box(bristle, 0.08, 0.06, 0.014, 0, 0.235, 0));
  // ujung bulu dicelup pink
  g.add(box(lam("ppBrushPink", () => ({ color: "#F9759F" })), 0.08, 0.02, 0.014, 0, 0.26, 0));
  return g;
};

/** Kartu pink 18x24 inci (46x61 cm, rasio 3:4, P-618, ref 10): karton
 *  tebal 3 mm, tepi rapi. Albedo diperdalam (#F9759F) — kompensasi cahaya,
 *  lihat pinkWallTex, supaya hasil render terbaca #FF91AF. */
const buildPinkCard = (): THREE.Group => {
  const g = new THREE.Group();
  const card = box(lam("ppCardPink", () => ({ color: "#F9759F", roughness: 0.85 })), 0.46, 0.61, 0.006, 0, 0, 0);
  g.add(card);
  // tepi karton (sisi lebih gelap, terbaca tebal)
  g.add(box(lam("ppCardEdge", () => ({ color: "#d65a82" })), 0.46, 0.006, 0.006, 0, 0.305, 0));
  g.add(box(lam("ppCardEdge2", () => ({ color: "#d65a82" })), 0.46, 0.006, 0.006, 0, -0.305, 0));
  return g;
};

export const buildPrison = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []): PrisonSet => {
  void kit; void rays;
  const prisonGroup = new THREE.Group();
  const corridorGroup = new THREE.Group();
  const testRoomGroup = new THREE.Group();
  root.add(prisonGroup, corridorGroup, testRoomGroup);

  // ---- sel pink + sel abu ----
  const { sign: signPink } = buildCell(prisonGroup, 0, true, "CELL 105", "PINK");
  const { sign: signGrey } = buildCell(prisonGroup, 6, false, "CELL 104", "GREY");

  // ---- patch cat S4: bidang abu di dinding belakang sel pink + bidang
  // pink yang tumbuh menutupinya (world.update). FIX 10 Des: diperlebar
  // 1,4 -> 2,6 -> 3,0 m (pusat x 0,6, x -0,9..2,1) supaya rol cat Raka
  // (kepala rol x rak.x+0,28..rak.x+0,68 selama jalan) selalu di atas patch
  // saat mengecat, bukan di dinding pink polos.
  // Patch HANYA kelihatan selama S4 (world.ts) — di luar S4 dinding utuh pink.
  const patchGrey = new THREE.Mesh(
    new THREE.PlaneGeometry(3.0, 1.2),
    new THREE.MeshLambertMaterial({ map: rep(greyWallTex(), 1, 1) }),
  );
  patchGrey.position.set(0.6, 1.0, -2.38); patchGrey.receiveShadow = true;
  prisonGroup.add(patchGrey);
  const patchPink = new THREE.Mesh(
    new THREE.PlaneGeometry(3.0, 1.2),
    new THREE.MeshLambertMaterial({ map: rep(pinkWallTex(), 1, 1) }),
  );
  patchPink.position.set(0.6, 1.0, -2.36); patchPink.receiveShadow = true;
  patchPink.scale.set(0.001, 1, 1);
  prisonGroup.add(patchPink);

  // ---- pilaster koridor di celah antar sel (x 2,6..3,4 tidak ada dinding
  // depan): kolom abu menutupi void, jadi dolly S7b tidak melewati dinding
  // kosong + langit di tengah whip. FIX 10 Des (still gate s7b).
  {
    const pilMat = lam("ppPilaster", () => ({ map: rep(greyWallTex(), 1, 1) }));
    const pil = box(pilMat, 0.7, 2.8, 0.14, 3.0, 1.4, 2.47);
    prisonGroup.add(pil);
    const pilCap = box(lam("ppPilasterCap", () => ({ color: "#4a4a48", roughness: 0.8 })), 0.8, 0.08, 0.2, 3.0, 2.82, 2.47);
    prisonGroup.add(pilCap);
  }

  // ---- ruang tes Schauss (x -10..-6): dinding putih + lantai + meja ----
  {
    const wallMat = lam("ppTestWall", () => ({ map: rep(whiteWallTex(), 2, 1.2) }));
    const floorMat = lam("ppTestFloor", () => ({ map: rep(concreteTex(), 2, 2) }));
    const g = testRoomGroup;
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(4, 4.8), floorMat);
    floor.rotation.x = -Math.PI / 2; floor.position.set(-8, 0.001, 0); floor.receiveShadow = true; g.add(floor);
    const back = new THREE.Mesh(new THREE.PlaneGeometry(4, 2.8), wallMat);
    back.position.set(-8, 1.4, -2.39); back.receiveShadow = true; g.add(back);
    const left = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 2.8), wallMat);
    left.rotation.y = Math.PI / 2; left.position.set(-9.99, 1.4, 0); left.receiveShadow = true; g.add(left);
    const ceil = new THREE.Mesh(new THREE.PlaneGeometry(4, 4.8), wallMat);
    ceil.rotation.x = Math.PI / 2; ceil.position.set(-8, 2.79, 0); g.add(ceil);
    // meja kayu (meja tes, 1,2x0,75 m, tinggi 0,78)
    const wood = lam("ppTableWood", () => ({ color: "#6a4a2a", roughness: 0.75 }));
    g.add(box(wood, 1.2, 0.05, 0.75, -8, 0.78, 0.3));
    for (const [lx, lz] of [[-0.55, -0.32], [0.55, -0.32], [-0.55, 0.32], [0.55, 0.32]] as [number, number][]) {
      g.add(box(wood, 0.06, 0.76, 0.06, -8 + lx, 0.38, 0.3 + lz));
    }
    // papan tulis kecil di dinding belakang
    const board = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.5),
      new THREE.MeshLambertMaterial({ map: boardTex() }));
    board.position.set(-9.2, 1.7, -2.36); g.add(board);
    // lampu langit-langit ruang tes
    const lampMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.9, 1.4) });
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.04, 0.2), lampMat);
    lamp.position.set(-8, 2.74, 0); lamp.layers.set(3); g.add(lamp);
  }

  // ---- koridor (x -10..10, z 2,4..5,5): lantai + dinding jauh + jendela
  // tinggi + pagar balkon lantai 2 + pintu sel jauh + bangku ----
  const neonStrips: THREE.Mesh[] = [];
  {
    const g = corridorGroup;
    const floorMat = lam("ppCorrFloor", () => ({ map: rep(concreteTex(), 8, 2) }));
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(20, 3.1), floorMat);
    floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0.002, 3.95); floor.receiveShadow = true; g.add(floor);
    const wallMat = lam("ppCorrWall", () => ({ map: rep(greyWallTex(), 8, 2) }));
    const far = new THREE.Mesh(new THREE.PlaneGeometry(20, 7), wallMat);
    far.position.set(0, 3.5, 5.49); far.rotation.y = Math.PI; far.receiveShadow = true; g.add(far);
    const ceilMat = lam("ppCorrCeil", () => ({ color: "#7a7a76", roughness: 0.9 }));
    const ceil = new THREE.Mesh(new THREE.PlaneGeometry(20, 3.1), ceilMat);
    ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 6.99, 3.95); g.add(ceil);
    // jendela tinggi di dinding jauh (3 jendela, cahaya hangat masuk)
    const winMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.9, 1.2) });
    for (const wx of [-7, 0, 7]) {
      const win = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.2), winMat);
      win.position.set(wx, 5.2, 5.47); win.rotation.y = Math.PI; win.layers.set(3); g.add(win);
      // jeruji jendela (2 batang vertikal + 1 horizontal)
      const steel = lam("ppWinSteel", () => ({ color: "#3a3f46", roughness: 0.45, metalness: 0.7 }));
      g.add(box(steel, 0.04, 1.2, 0.04, wx - 0.4, 5.2, 5.44));
      g.add(box(steel, 0.04, 1.2, 0.04, wx + 0.4, 5.2, 5.44));
      g.add(box(steel, 1.6, 0.04, 0.04, wx, 5.2, 5.44));
    }
    // pagar balkon lantai 2 (y 3,2, di dinding jauh) + lantai balkon
    const steel = lam("ppRailSteel", () => ({ color: "#3a3f46", roughness: 0.45, metalness: 0.7 }));
    g.add(box(steel, 20, 0.06, 0.06, 0, 4.25, 5.35));
    for (let x = -9.8; x <= 9.8; x += 0.35) {
      g.add(strut(steel, [x, 3.2, 5.35], [x, 4.25, 5.35], 0.015));
    }
    g.add(box(lam("ppBalcony", () => ({ color: "#6a6a66", roughness: 0.85 })), 20, 0.12, 0.5, 0, 3.14, 5.25));
    // pintu-pintu sel jauh di dinding jauh (gelap, berjeruji, untuk kedalaman)
    for (const dx of [-8.5, -4.5, 4.5, 8.5]) {
      g.add(box(lam("ppFarDoor", () => ({ color: "#2e2e32", roughness: 0.8 })), 1.1, 2.2, 0.06, dx, 1.1, 5.44));
      for (let bx = dx - 0.4; bx <= dx + 0.4; bx += 0.2) {
        g.add(strut(steel, [bx, 0.1, 5.4], [bx, 2.1, 5.4], 0.012));
      }
    }
    // strip neon hangat di langit-langit koridor (HDR — bloom)
    const neonMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 2.0, 1.3) });
    for (const nx of [-6, 0, 6]) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.05, 0.25), neonMat);
      strip.position.set(nx, 6.9, 3.95); strip.layers.set(3);
      neonStrips.push(strip); g.add(strip);
      // rumah lampu
      g.add(box(lam("ppNeonCase", () => ({ color: "#4a4a48" })), 2.3, 0.06, 0.3, nx, 6.95, 3.95));
    }
    // bangku koridor (kayu + besi)
    const wood = lam("ppBenchWood", () => ({ color: "#6a4a2a", roughness: 0.8 }));
    g.add(box(wood, 1.6, 0.06, 0.4, -3, 0.45, 5.2));
    g.add(box(wood, 1.6, 0.5, 0.06, -3, 0.75, 5.38));
    g.add(box(steel, 0.06, 0.45, 0.06, -3.7, 0.22, 5.2));
    g.add(box(steel, 0.06, 0.45, 0.06, -2.3, 0.22, 5.2));
  }

  // ---- prop kunci (grup, diposisikan per frame di world.ts) ----
  const paintCanGroup = buildPaintCan();
  paintCanGroup.position.set(0.4, 0, -1.3);
  prisonGroup.add(paintCanGroup);
  const rollerGroup = buildRoller();
  rollerGroup.visible = false;
  prisonGroup.add(rollerGroup);
  const brushGroup = buildBrush();
  brushGroup.visible = false;
  prisonGroup.add(brushGroup);
  const pinkCardGroup = buildPinkCard();
  pinkCardGroup.visible = false;
  prisonGroup.add(pinkCardGroup);
  const pinkCardTable = buildPinkCard();
  pinkCardTable.position.set(-8, 0.83, 0.3);
  pinkCardTable.rotation.x = -Math.PI / 2 + 0.06; // tergeletak di meja, miring sedikit
  pinkCardTable.rotation.z = 0.2;
  testRoomGroup.add(pinkCardTable);

  // dinding pemisah antara ruang tes dan sel pink (x -6..-2,6, z -2,4..2,4)
  // + dinding pemisah sel pink / sel abu (x 2,6..3,4) — supaya tidak ada void
  {
    const wallMat = lam("ppDivider", () => ({ map: rep(greyWallTex(), 2, 1.2) }));
    const d1 = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.8), wallMat);
    d1.position.set(-4.3, 1.4, -2.39); prisonGroup.add(d1);
    const d2 = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 2.8), wallMat);
    d2.rotation.y = Math.PI / 2; d2.position.set(3.0, 1.4, 0); prisonGroup.add(d2);
    // atap sel (di atas langit-langit sel, terlihat dari koridor atas)
    const roofMat = lam("ppRoof", () => ({ color: "#5a5a58", roughness: 0.9 }));
    const roof = new THREE.Mesh(new THREE.PlaneGeometry(11.2, 4.8), roofMat);
    roof.rotation.x = Math.PI / 2; roof.position.set(3, 2.82, 0); prisonGroup.add(roof);
    const roof2 = new THREE.Mesh(new THREE.PlaneGeometry(4, 4.8), roofMat);
    roof2.rotation.x = Math.PI / 2; roof2.position.set(-8, 2.82, 0); prisonGroup.add(roof2);
  }

  return {
    prisonGroup, corridorGroup, testRoomGroup,
    paintCanGroup, rollerGroup, brushGroup,
    pinkCardGroup, pinkCardTable,
    paintPatchGrey: patchGrey, paintPatchPink: patchPink,
    neonStrips,
    cellSignPink: signPink, cellSignGrey: signGrey,
  };
};
export const buildShip = buildPrison;
