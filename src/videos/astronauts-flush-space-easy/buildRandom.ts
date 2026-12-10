// Static scenery for Why Astronauts Can't Flush in Space — Video 117.
// SATU stasiun ISS dalam SATU dunia statis (buildISS):
// - MODUL UTAMA (x -2,6..2,6, z -2,4..2,4, tinggi 2,8): Node 3 / Tranquility,
//   dinding panel PUTIH bertekstur (seams + baut + label), lantai abu,
//   toilet UWMS titanium (silinder + tutup terbuka + kantong putih + kotak
//   abu + label kuning "2"), dudukan putih kecil + tutup terangkat, selang
//   HITAM melingkar + corong KUNING di dinding, handrail BIRU, kantong
//   penyimpanan putih, helm kaca transparan digantung, panel kontrol.
// - MODUL LAB (pusat x=6, identik): drum pemisah + pipa transparan air biru
//   + gelas kopi + tablet + 2 unit toilet Rusia abu-abu.
// - RUANG SISTEM (pusat x=-8): drum pemisah BESAR berputar + pipa + tangki
//   air + tetes air melayang.
// - KORIDOR (x -10..10, z 2,4..5,5, atrium 7 m): lantai abu, dinding jauh
//   z 5,5 dengan JENDELA CUPOLA bundar (Bumi biru + awan + limb atmosfer),
//   pintu modul + papan "UWMS — $23M" / "ZVEZDA", strip lampu putih HDR,
//   rak penyimpanan.
// - PROP KUNCI (3D volumetrik + PBR, foto referensi wajib): corong kuning
//   (kerucut + leher, dipegang Raka S1/S3/S5), selang fleksibel hitam,
//   unit UWMS titanium (ref 01/02/03), kursi toilet putih kecil (ref 04),
//   gelas kopi (S5/S6), tetes air (S6).
// Bentuk/warna/proporsi = ref-photos/01-07 (REFERENCES.md).
// Anti-flicker: bidang lantai/dinding berjarak 0,05-0,1 m, tidak koplanar.
// BLOOM: sumber cahaya HARUS HDR (warna > 1,0) — strip lampu putih di koridor.
import * as THREE from "three";
import { lam, Kit, Ray } from "./build";
import { ctex, rep } from "./paint";

export type ISSSet = {
  moduleGroup: THREE.Group; corridorGroup: THREE.Group; sysRoomGroup: THREE.Group;
  funnelGroup: THREE.Group; coffeeGroup: THREE.Group; dropletGroup: THREE.Group;
  separatorDrum: THREE.Group; separatorDrumLab: THREE.Group;
  neonStrips: THREE.Mesh[];
  signUWMS: THREE.Mesh; signZvezda: THREE.Mesh; earthDisc: THREE.Mesh;
};
export type PrisonSet = ISSSet;
export type ShipSet = ISSSet;
export type RandomSet = ISSSet;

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
/** batang lurus antara dua titik (handrail / tiang / gagang) */
const strut = (mat: THREE.Material, a: [number, number, number], b: [number, number, number], r: number): THREE.Mesh => {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
  const len = va.distanceTo(vb);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 8), mat);
  m.position.copy(va).add(vb).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize());
  m.castShadow = true; m.receiveShadow = true;
  return m;
};

/** Dinding panel putih ISS (ref 04/07): putih hangat + seams panel +
 *  baut-baut kecil + noda samar. */
const whitePanelTex = () => ctex("issWhitePanel", 512, 512, (g, r) => {
  g.fillStyle = "#eef0f2"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 500; i++) {
    const x = r() * 512, y = r() * 512, rad = 2 + r() * 10;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, r() > 0.5 ? "rgba(180,185,195,0.10)" : "rgba(255,255,255,0.12)");
    gr.addColorStop(1, "rgba(238,240,242,0)");
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill();
  }
  // seams panel (grid 128 px = 0,7 m)
  g.strokeStyle = "rgba(120,125,135,0.30)"; g.lineWidth = 2;
  for (let i = 128; i < 512; i += 128) {
    g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.stroke();
    g.beginPath(); g.moveTo(0, i); g.lineTo(512, i); g.stroke();
  }
  // baut di tiap sudut panel
  g.fillStyle = "rgba(90,95,105,0.55)";
  for (let x = 16; x < 512; x += 128) for (let y = 16; y < 512; y += 128) {
    g.beginPath(); g.arc(x, y, 4, 0, Math.PI * 2); g.fill();
  }
});
/** Dinding abu-abu (lantai modul + area sistem). */
const greyPanelTex = () => ctex("issGreyPanel", 512, 512, (g, r) => {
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
/** Lantai abu modul (speckle + seams). */
const floorTex = () => ctex("issFloor", 512, 512, (g, r) => {
  g.fillStyle = "#8a8a86"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1600; i++) {
    g.fillStyle = r() > 0.5 ? "rgba(60,60,58,0.14)" : "rgba(200,200,195,0.10)";
    g.fillRect(r() * 512, r() * 512, 2 + r() * 3, 2 + r() * 3);
  }
  g.strokeStyle = "rgba(50,50,48,0.35)"; g.lineWidth = 3;
  g.strokeRect(0, 0, 512, 512);
});
/** Titanium UWMS (ref 01/02): perak kusam + goresan halus + label. */
const titaniumTex = () => ctex("issTitanium", 512, 512, (g, r) => {
  g.fillStyle = "#b8bcc2"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 300; i++) {
    const x = r() * 512, y = r() * 512;
    g.strokeStyle = r() > 0.5 ? "rgba(140,145,155,0.18)" : "rgba(220,225,235,0.16)";
    g.lineWidth = 1 + r() * 2;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 60, y + (r() - 0.5) * 8); g.stroke();
  }
  g.strokeStyle = "rgba(90,95,105,0.25)"; g.lineWidth = 2;
  for (let y = 128; y < 512; y += 128) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
});
/** Bumi dari Cupola: biru laut + daratan hijau-cokelat + awan putih +
 *  limb atmosfer biru muda di tepi. Kanvas 1024x1024, Bumi memenuhi disc. */
const earthTex = () => ctex("issEarth", 1024, 1024, (g, r) => {
  g.fillStyle = "#0a1a3a"; g.fillRect(0, 0, 1024, 1024);
  // disc Bumi
  const cx = 512, cy = 512, R = 500;
  const ocean = g.createRadialGradient(cx - 120, cy - 150, 60, cx, cy, R);
  ocean.addColorStop(0, "#3a7bd5"); ocean.addColorStop(0.6, "#1e5cb8"); ocean.addColorStop(1, "#123a7a");
  g.fillStyle = ocean; g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.fill();
  // daratan (gumpalan hijau-cokelat)
  for (let i = 0; i < 26; i++) {
    const a = r() * Math.PI * 2, d = r() * R * 0.72;
    const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * 0.85, rad = 30 + r() * 90;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    const green = r() > 0.4;
    gr.addColorStop(0, green ? "rgba(74,124,60,0.95)" : "rgba(150,120,70,0.9)");
    gr.addColorStop(1, "rgba(74,124,60,0)");
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill();
  }
  // awan putih (spiral samar)
  for (let i = 0; i < 60; i++) {
    const a = r() * Math.PI * 2, d = r() * R * 0.85;
    const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * 0.85, rad = 12 + r() * 42;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, "rgba(255,255,255,0.85)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill();
  }
  // limb atmosfer: cincin biru muda di tepi disc
  g.strokeStyle = "rgba(140,200,255,0.9)"; g.lineWidth = 10;
  g.beginPath(); g.arc(cx, cy, R - 5, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = "rgba(140,200,255,0.25)"; g.lineWidth = 26;
  g.beginPath(); g.arc(cx, cy, R - 16, 0, Math.PI * 2); g.stroke();
});
/** Teks diegetik papan modul — kanvas 1024x256, teks HARUS muat
 *  (pelajaran Drain: spanduk terpotong karena teks melebihi kanvas). */
const signTex = (line1: string, line2: string, bg: string, fg: string) => ctex(`issSign_${line1}_${line2}`, 1024, 256, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, 1024, 256);
  g.strokeStyle = fg; g.lineWidth = 10; g.strokeRect(8, 8, 1008, 240);
  g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = "900 92px Arial, sans-serif";
  g.fillText(line1, 512, 84);
  g.font = "900 64px Arial, sans-serif";
  g.fillText(line2, 512, 186);
});
/** Label kecil peralatan ("UWMS 2", "H2O", "O2") — kanvas 256x128. */
const labelTex = (txt: string, bg: string, fg: string) => ctex(`issLabel_${txt}`, 256, 128, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, 256, 128);
  g.strokeStyle = fg; g.lineWidth = 6; g.strokeRect(4, 4, 248, 120);
  g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = "900 56px Arial, sans-serif";
  g.fillText(txt, 128, 66);
});

/** Unit toilet UWMS 3D (ref 01/02/03): silinder titanium ~71 cm +
 *  tutup berengsel terbuka + kantong putih di dalam + kotak abu +
 *  label kuning "2" + dudukan putih kecil + tutup terangkat. */
const buildUWMS = (): THREE.Group => {
  const g = new THREE.Group();
  const ti = lam("issTi", () => ({ map: rep(titaniumTex(), 1, 1), roughness: 0.35, metalness: 0.75 }));
  const tiDark = lam("issTiDark", () => ({ color: "#8a8f96", roughness: 0.4, metalness: 0.8 }));
  const porc = lam("issPorc", () => ({ color: "#f4f2ec", roughness: 0.15, metalness: 0.05 }));
  const greyBox = lam("issGreyBox", () => ({ color: "#9a9a9a", roughness: 0.6, metalness: 0.2 }));
  // badan silinder titanium (r 0,26, tinggi 0,5, dasar di y 0)
  g.add(cyl(ti, 0.26, 0.28, 0.5, 0, 0.25, 0, 24));
  // ring atas + kantong putih di dalam (terlihat dari atas)
  g.add(cyl(tiDark, 0.27, 0.27, 0.04, 0, 0.51, 0, 24));
  const bag = cyl(lam("issBag", () => ({ color: "#f4f2ec", roughness: 0.9 })), 0.2, 0.16, 0.12, 0, 0.48, 0, 16);
  g.add(bag);
  // tutup berengsel TERBUKA (miring ~110° ke belakang)
  const lid = new THREE.Group();
  lid.position.set(0, 0.53, -0.24);
  lid.add(cyl(ti, 0.27, 0.27, 0.03, 0, 0, 0, 24));
  lid.rotation.x = -1.9; // terbuka ke belakang
  g.add(lid);
  // kotak kontrol abu + label kuning "2"
  g.add(box(greyBox, 0.34, 0.3, 0.2, 0.32, 0.62, -0.05));
  const lab = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.07),
    new THREE.MeshLambertMaterial({ map: labelTex("2", "#f2c200", "#1a1a1a") }));
  lab.position.set(0.32, 0.66, 0.06); g.add(lab);
  // dudukan putih kecil di atas badan + tutup dudukan terangkat
  g.add(box(porc, 0.45, 0.07, 0.4, 0, 0.56, 0.05));
  const seat = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.03, 10, 20), porc);
  seat.rotation.x = Math.PI / 2; seat.position.set(0, 0.6, 0.05); seat.castShadow = true; g.add(seat);
  const seatLid = box(porc, 0.4, 0.05, 0.34, 0, 0.78, -0.18);
  seatLid.rotation.x = -0.5; g.add(seatLid);
  // thigh straps (dua sabuk hitam di sisi dudukan — ref: leg restraints)
  const strapMat = lam("issStrap", () => ({ color: "#2a2a2e", roughness: 0.9 }));
  g.add(box(strapMat, 0.05, 0.02, 0.3, -0.24, 0.6, 0.05));
  g.add(box(strapMat, 0.05, 0.02, 0.3, 0.24, 0.6, 0.05));
  return g;
};

/** Unit toilet Rusia (Zvezda) 3D: silinder abu + dudukan + selang, lebih
 *  sederhana dari UWMS (ref: bentuk umum toilet ISS Rusia). */
const buildRussianToilet = (): THREE.Group => {
  const g = new THREE.Group();
  const grey = lam("issRusGrey", () => ({ color: "#8a8f94", roughness: 0.5, metalness: 0.6 }));
  const porc = lam("issPorc2", () => ({ color: "#f4f2ec", roughness: 0.15 }));
  g.add(cyl(grey, 0.3, 0.32, 0.6, 0, 0.3, 0, 20));
  g.add(box(porc, 0.45, 0.07, 0.4, 0, 0.63, 0.05));
  const seat = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.03, 10, 20), porc);
  seat.rotation.x = Math.PI / 2; seat.position.set(0, 0.67, 0.05); seat.castShadow = true; g.add(seat);
  return g;
};

/** Corong kuning 3D (ref 05/06): kerucut kuning + leher + selang pendek.
 *  Dipegang Raka (funnelGroup, diposisikan per frame di world.ts). */
const buildFunnel = (): THREE.Group => {
  const g = new THREE.Group();
  const yellow = lam("issFunnelYellow", () => ({ color: "#f2c200", roughness: 0.4, metalness: 0.1 }));
  const hoseMat = lam("issHoseGrey", () => ({ color: "#6a6a6a", roughness: 0.8 }));
  // kerucut corong (mulut r 0,09 -> leher r 0,025, tinggi 0,16), sumbu Y
  const cone = cyl(yellow, 0.09, 0.025, 0.16, 0, 0.08, 0, 20);
  g.add(cone);
  // leher + selang pendek ke bawah
  g.add(cyl(yellow, 0.028, 0.028, 0.05, 0, -0.02, 0, 12));
  g.add(cyl(hoseMat, 0.022, 0.022, 0.22, 0, -0.15, 0, 12));
  // ring di mulut corong (tepi lebih tebal, terbaca)
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.012, 8, 20), yellow);
  rim.rotation.x = Math.PI / 2; rim.position.set(0, 0.16, 0); rim.castShadow = true; g.add(rim);
  return g;
};

/** Selang hitam fleksibel (ref 04): TubeGeometry mengikuti kurva dari
 *  dinding ke unit UWMS. Statis di modul utama. */
const buildHose = (pts: [number, number, number][]): THREE.Mesh => {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
  const geo = new THREE.TubeGeometry(curve, 32, 0.035, 10, false);
  const m = new THREE.Mesh(geo, lam("issHoseBlack", () => ({ color: "#1e1e22", roughness: 0.85 })));
  m.castShadow = true; m.receiveShadow = true;
  return m;
};

/** Drum pemisah berputar 3D: silinder logam horizontal + sirip + rangka.
 *  `drum` (mesh dalam) diputar per frame di world.ts. */
const buildSeparator = (): { group: THREE.Group; drum: THREE.Group } => {
  const g = new THREE.Group();
  const steel = lam("issSepSteel", () => ({ color: "#9aa2ac", roughness: 0.35, metalness: 0.8 }));
  const frame = lam("issSepFrame", () => ({ color: "#4a4f55", roughness: 0.6, metalness: 0.5 }));
  // rangka (4 kaki + rel atas)
  for (const [px, pz] of [[-0.45, -0.3], [0.45, -0.3], [-0.45, 0.3], [0.45, 0.3]] as [number, number][]) {
    g.add(box(frame, 0.08, 0.9, 0.08, px, 0.45, pz));
  }
  g.add(box(frame, 1.0, 0.08, 0.7, 0, 0.92, 0));
  // grup putar (sumbu X): drum + sirip berputar bersama di world.ts
  const spin = new THREE.Group();
  spin.position.set(0, 0.55, 0);
  const drum = cyl(steel, 0.32, 0.32, 0.8, 0, 0, 0, 24);
  drum.rotation.z = Math.PI / 2;
  spin.add(drum);
  // cincin + hub di ujung kiri drum (menghadap kamera S5/S6 — drum terbaca
  // sebagai silinder berputar, bukan kotak abu).
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.025, 8, 28), frame);
  ring.position.set(-0.41, 0, 0); ring.rotation.y = Math.PI / 2; ring.castShadow = true;
  spin.add(ring);
  const hub = cyl(frame, 0.09, 0.09, 0.05, -0.42, 0, 0, 12);
  hub.rotation.z = Math.PI / 2;
  spin.add(hub);
  // sirip di sekeliling drum (8 bilah — terlihat berputar)
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const fin = box(lam("issSepFin", () => ({ color: "#6a7078", roughness: 0.4, metalness: 0.7 })),
      0.8, 0.1, 0.02, 0, Math.sin(a) * 0.32, Math.cos(a) * 0.32);
    fin.rotation.x = -a;
    spin.add(fin);
  }
  g.add(spin);
  return { group: g, drum: spin };
};

/** Pipa transparan berisi air biru (cutaway S5/S6): tabung kaca + air di dalam. */
const buildWaterPipe = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number): THREE.Group => {
  const g = new THREE.Group();
  const va = new THREE.Vector3(x0, y0, z0), vb = new THREE.Vector3(x1, y1, z1);
  const len = va.distanceTo(vb);
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, len, 12),
    new THREE.MeshLambertMaterial({ color: "#cfe8ff", transparent: true, opacity: 0.35 }));
  glass.position.copy(va).add(vb).multiplyScalar(0.5);
  glass.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize());
  glass.castShadow = false; g.add(glass);
  const water = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, len, 12),
    new THREE.MeshLambertMaterial({ color: "#2a7fd5", transparent: true, opacity: 0.85 }));
  water.position.copy(glass.position); water.quaternion.copy(glass.quaternion);
  g.add(water);
  return g;
};

/** Gelas kopi 3D (S5/S6): silinder putih + kopi cokelat + gagang. */
const buildCoffeeCup = (): THREE.Group => {
  const g = new THREE.Group();
  const white = lam("issCupWhite", () => ({ color: "#f4f2ec", roughness: 0.3 }));
  const coffee = lam("issCoffee", () => ({ color: "#4a2c14", roughness: 0.2 }));
  const steel = lam("issCupSteel", () => ({ color: "#b8bcc2", roughness: 0.35, metalness: 0.8 }));
  g.add(cyl(white, 0.05, 0.045, 0.11, 0, 0.055, 0, 16));
  g.add(cyl(coffee, 0.045, 0.045, 0.01, 0, 0.105, 0, 16));
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.008, 8, 16, Math.PI), steel);
  handle.position.set(0.05, 0.055, 0); handle.rotation.z = -Math.PI / 2; g.add(handle);
  return g;
};

/** Tetes air melayang 3D (S6 makro): bola biru berkilau + highlight putih. */
const buildDroplet = (): THREE.Group => {
  const g = new THREE.Group();
  const water = lam("issDropWater", () => ({ color: "#3a90e0", roughness: 0.05, metalness: 0.1 }));
  g.add(sph(water, 0.12, 0, 0, 0));
  const hi = sph(lam("issDropHi", () => ({ color: "#ffffff", roughness: 0.1 })), 0.035, -0.04, 0.05, 0.08);
  hi.castShadow = false; g.add(hi);
  return g;
};

/** Satu modul ISS lengkap (dinding panel putih + lantai + handrail biru +
 *  kantong penyimpanan + lampu + pintu ke koridor). `cx` = pusat x modul. */
const buildModule = (
  root: THREE.Group, cx: number,
  signL1: string, signL2: string,
): { sign: THREE.Mesh } => {
  const wallMat = lam("issWallWhite", () => ({ map: rep(whitePanelTex(), 2, 1.2) }));
  const ceilMat = lam("issCeilWhite", () => ({ map: rep(whitePanelTex(), 2, 1) }));
  wallMat.side = THREE.DoubleSide; ceilMat.side = THREE.DoubleSide;
  const floorMat = lam("issFloor", () => ({ map: rep(floorTex(), 3, 3) }));
  const blueRail = lam("issRailBlue", () => ({ color: "#1e4a8a", roughness: 0.4, metalness: 0.3 }));
  const bagMat = lam("issBagWhite", () => ({ color: "#e8e6e0", roughness: 0.9 }));
  const strapMat = lam("issBagStrap", () => ({ color: "#3a3a3e", roughness: 0.9 }));
  const g = new THREE.Group();
  const x0 = cx - 2.6, x1 = cx + 2.6, z0 = -2.4, z1 = 2.4, H = 2.8;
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
  // dinding depan (z 2,4): segmen padat di |x-cx| > 0,9 + pintu terbuka
  for (const [sx, w] of [[x0, 1.7], [x1 - 1.7, 1.7]] as [number, number][]) {
    const seg = new THREE.Mesh(new THREE.PlaneGeometry(w, H), wallMat);
    seg.position.set(sx + w / 2, H / 2, z1 - 0.01); seg.rotation.y = Math.PI; seg.receiveShadow = true; g.add(seg);
  }
  // kusen pintu (bukaan x cx±0,9, tinggi 2,2)
  const frameMat = lam("issDoorFrame", () => ({ color: "#6a7078", roughness: 0.5, metalness: 0.6 }));
  g.add(box(frameMat, 0.08, 2.2, 0.08, cx - 0.9, 1.1, z1));
  g.add(box(frameMat, 0.08, 2.2, 0.08, cx + 0.9, 1.1, z1));
  g.add(box(frameMat, 1.88, 0.1, 0.08, cx, 2.2, z1));
  // papan nama modul (di atas pintu, menghadap koridor +z)
  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(1.5, 0.375),
    new THREE.MeshLambertMaterial({ map: signTex(signL1, signL2, "#1e4a8a", "#ffffff") }),
  );
  sign.position.set(cx, 2.5, z1 + 0.02); g.add(sign);
  // handrail BIRU horizontal di dinding belakang + samping (ref 04)
  g.add(strut(blueRail, [x0 + 0.3, 1.5, z0 + 0.08], [x1 - 0.3, 1.5, z0 + 0.08], 0.025));
  g.add(strut(blueRail, [x0 + 0.08, 1.5, -1.8], [x0 + 0.08, 1.5, 1.8], 0.025));
  g.add(strut(blueRail, [x1 - 0.08, 1.1, -1.8], [x1 - 0.08, 1.1, 1.8], 0.025));
  // kantong penyimpanan putih (3 kantong di dinding kiri + 2 di kanan)
  for (const [bx, bz, by] of [[x0 + 0.18, -1.6, 0.9], [x0 + 0.18, -0.6, 1.3], [x0 + 0.18, 0.6, 0.9], [x1 - 0.18, -1.0, 1.1], [x1 - 0.18, 0.4, 1.5]] as [number, number, number][]) {
    g.add(box(bagMat, 0.3, 0.5, 0.4, bx, by, bz));
    g.add(box(strapMat, 0.32, 0.05, 0.42, bx, by + 0.1, bz));
    g.add(box(strapMat, 0.32, 0.05, 0.42, bx, by - 0.1, bz));
  }
  // lampu strip putih di langit-langit (emissive HDR — bloom)
  const lampMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2.2, 2.0) });
  const lamp = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.04, 0.25), lampMat);
  lamp.position.set(cx, H - 0.06, 0); lamp.layers.set(3); g.add(lamp);
  // foot loops di lantai (lingkaran logam — penanda zero-g: kaki berlabuh)
  const loopMat = lam("issLoop", () => ({ color: "#4a4f55", roughness: 0.5, metalness: 0.7 }));
  for (const [lx, lz] of [[-0.6, -0.9], [0.6, -0.9], [0, 0.6]] as [number, number][]) {
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.015, 8, 20), loopMat);
    loop.rotation.x = Math.PI / 2; loop.position.set(cx + lx, 0.03, lz); loop.castShadow = true; g.add(loop);
  }
  root.add(g);
  return { sign };
};

export const buildISS = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []): ISSSet => {
  void kit; void rays;
  const moduleGroup = new THREE.Group();
  const corridorGroup = new THREE.Group();
  const sysRoomGroup = new THREE.Group();
  root.add(moduleGroup, corridorGroup, sysRoomGroup);

  // ---- modul utama (UWMS) + modul lab ----
  const { sign: signUWMS } = buildModule(moduleGroup, 0, "UWMS", "$23M");
  const { sign: signZvezda } = buildModule(moduleGroup, 6, "ZVEZDA", "TOILET 2");

  // kantong penyimpanan di dinding belakang modul utama (kepadatan —
  // dinding belakang kosong di S1/S3/S7a/S7c).
  {
    const bagMat = lam("issBagBack", () => ({ color: "#e8e6e0", roughness: 0.9 }));
    const strapMat = lam("issBagBackStrap", () => ({ color: "#3a3a3e", roughness: 0.9 }));
    for (const [bx, by] of [[-1.9, 0.9], [1.9, 1.3]] as [number, number][]) {
      moduleGroup.add(box(bagMat, 0.5, 0.5, 0.16, bx, by, -2.28));
      moduleGroup.add(box(strapMat, 0.52, 0.05, 0.18, bx, by + 0.12, -2.28));
      moduleGroup.add(box(strapMat, 0.52, 0.05, 0.18, bx, by - 0.12, -2.28));
    }
  }
  // ---- toilet UWMS di modul utama (dinding belakang, x 0, z -1,6) ----
  const uwms = buildUWMS();
  uwms.position.set(0, 0, -1.6);
  moduleGroup.add(uwms);
  // selang hitam melingkar dari UWMS ke dinding kanan (ref 04)
  moduleGroup.add(buildHose([
    [0.26, 0.5, -1.6], [0.9, 0.35, -1.9], [1.6, 0.6, -2.1], [2.2, 1.2, -2.2],
    [2.45, 1.9, -2.0], [2.45, 2.3, -1.2],
  ]));
  // corong KUNING terpasang di dinding kanan atas (dock, ref 04 — corong
  // di ujung selang hitam vertikal di kanan unit)
  const dockFunnel = buildFunnel();
  dockFunnel.position.set(2.45, 2.45, -1.2);
  dockFunnel.rotation.z = 0.2;
  moduleGroup.add(dockFunnel);
  // panel kontrol di dinding kiri (kotak + tombol + label)
  const panelMat = lam("issPanel", () => ({ color: "#c8ccd2", roughness: 0.5, metalness: 0.3 }));
  moduleGroup.add(box(panelMat, 0.08, 0.5, 0.4, -2.5, 1.5, -0.5));
  const btnCols = ["#c0353a", "#2a7f3a", "#f2c200"];
  btnCols.forEach((c, i) => {
    moduleGroup.add(cyl(lam(`issBtn${i}`, () => ({ color: c })), 0.03, 0.03, 0.02, -2.44, 1.65 - i * 0.12, -0.5, 10));
  });
  // helm kaca transparan digantung di dinding kiri (prop latar)
  const helmetGlass = new THREE.Mesh(new THREE.SphereGeometry(0.16, 24, 18),
    new THREE.MeshLambertMaterial({ color: "#cfe8ff", transparent: true, opacity: 0.28 }));
  helmetGlass.position.set(-2.45, 1.9, 0.8); helmetGlass.castShadow = false;
  moduleGroup.add(helmetGlass);
  const helmetRim = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.015, 8, 20),
    lam("issHelmetRim", () => ({ color: "#f4f2ec", roughness: 0.4 })));
  helmetRim.position.set(-2.45, 1.78, 0.8); helmetRim.rotation.x = Math.PI / 2;
  moduleGroup.add(helmetRim);
  // tablet di dinding belakang (layar biru menyala — HDR tipis)
  const tablet = new THREE.Mesh(new THREE.PlaneGeometry(0.35, 0.25),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(1.2, 1.6, 2.2) }));
  tablet.position.set(-1.6, 1.6, -2.38); moduleGroup.add(tablet);
  moduleGroup.add(box(lam("issTabletFrame", () => ({ color: "#2a2a2e" })), 0.38, 0.28, 0.02, -1.6, 1.6, -2.39));

  // ---- modul lab: drum pemisah + pipa air + 2 toilet Rusia ----
  const sepLab = buildSeparator();
  sepLab.group.position.set(6, 0, -1.5);
  moduleGroup.add(sepLab.group);
  moduleGroup.add(buildWaterPipe(6.6, 0.55, -1.5, 7.6, 0.55, -1.5));
  moduleGroup.add(buildWaterPipe(7.6, 0.55, -1.5, 7.6, 1.4, -0.6));
  const rus1 = buildRussianToilet();
  rus1.position.set(4.6, 0, -1.7);
  moduleGroup.add(rus1);
  const rus2 = buildRussianToilet();
  rus2.position.set(7.8, 0, -1.7);
  moduleGroup.add(rus2);
  // gelas kopi di meja lab (prop statis) + label H2O di pipa
  const cupStatic = buildCoffeeCup();
  cupStatic.position.set(7.6, 0.85, -0.5);
  moduleGroup.add(cupStatic);
  const h2o = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.1),
    new THREE.MeshLambertMaterial({ map: labelTex("H2O", "#1e5cb8", "#ffffff") }));
  h2o.position.set(7.1, 0.75, -1.44); moduleGroup.add(h2o);

  // ---- ruang sistem (x -8): drum pemisah BESAR + pipa + tangki air ----
  {
    const g = sysRoomGroup;
    const wallMat = lam("issSysWall", () => ({ map: rep(whitePanelTex(), 2, 1.2) }));
    const floorMat = lam("issSysFloor", () => ({ map: rep(floorTex(), 2, 2) }));
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(4, 4.8), floorMat);
    floor.rotation.x = -Math.PI / 2; floor.position.set(-8, 0.001, 0); floor.receiveShadow = true; g.add(floor);
    const back = new THREE.Mesh(new THREE.PlaneGeometry(4, 2.8), wallMat);
    back.position.set(-8, 1.4, -2.39); back.receiveShadow = true; g.add(back);
    const left = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 2.8), wallMat);
    left.rotation.y = Math.PI / 2; left.position.set(-9.99, 1.4, 0); left.receiveShadow = true; g.add(left);
    const ceil = new THREE.Mesh(new THREE.PlaneGeometry(4, 4.8), wallMat);
    ceil.rotation.x = Math.PI / 2; ceil.position.set(-8, 2.79, 0); g.add(ceil);
    // drum pemisah besar (pusat -8, 0, -1,0)
    const sepBig = buildSeparator();
    sepBig.group.position.set(-8, 0, -1.0);
    sepBig.group.scale.setScalar(1.3);
    g.add(sepBig.group);
    // pipa air dari drum ke tangki (sisi KIRI — v1 tangki di (-6,6) menutupi
    // 1/3 frame S5/S6 karena tepat di depan kamera koridor).
    g.add(buildWaterPipe(-8.6, 0.7, -1.0, -9.4, 0.7, -1.0));
    g.add(buildWaterPipe(-9.4, 0.7, -1.0, -9.4, 1.5, 0.4));
    // tangki air silinder transparan biru (sisi kiri, menempel dinding kiri)
    const tank = cyl(new THREE.MeshLambertMaterial({ color: "#2a7fd5", transparent: true, opacity: 0.55 }), 0.35, 0.35, 1.0, -9.4, 1.6, 0.6, 20);
    g.add(tank);
    const tankCap = cyl(lam("issTankCap", () => ({ color: "#4a4f55", roughness: 0.5, metalness: 0.6 })), 0.37, 0.37, 0.06, -9.4, 2.12, 0.6, 20);
    g.add(tankCap);
    // label "WATER RECYCLER" di dinding belakang
    const wlabel = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.35),
      new THREE.MeshLambertMaterial({ map: signTex("WATER", "RECYCLER", "#1e5cb8", "#ffffff") }));
    wlabel.position.set(-8, 2.1, -2.36); g.add(wlabel);
    // lampu langit-langit ruang sistem
    const lampMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2.2, 2.0) });
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.04, 0.2), lampMat);
    lamp.position.set(-8, 2.74, 0); lamp.layers.set(3); g.add(lamp);
    // simpan drum besar untuk rotasi di world.ts (via separatorDrum)
    (g as unknown as { __drum: THREE.Group }).__drum = sepBig.drum;
  }

  // ---- koridor (x -10..10, z 2,4..5,5): lantai + dinding jauh + Cupola ----
  const neonStrips: THREE.Mesh[] = [];
  let earthDisc!: THREE.Mesh;
  {
    const g = corridorGroup;
    const floorMat = lam("issCorrFloor", () => ({ map: rep(floorTex(), 8, 2) }));
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(20, 3.1), floorMat);
    floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0.002, 3.95); floor.receiveShadow = true; g.add(floor);
    const wallMat = lam("issCorrWall", () => ({ map: rep(greyPanelTex(), 8, 2) }));
    const far = new THREE.Mesh(new THREE.PlaneGeometry(20, 7), wallMat);
    far.position.set(0, 3.5, 5.49); far.rotation.y = Math.PI; far.receiveShadow = true; g.add(far);
    const ceilMat = lam("issCorrCeil", () => ({ color: "#7a7a76", roughness: 0.9 }));
    const ceil = new THREE.Mesh(new THREE.PlaneGeometry(20, 3.1), ceilMat);
    ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 6.99, 3.95); g.add(ceil);
    // JENDELA CUPOLA bundar (x 2,5, y 2,2): Bumi di dalam bingkai logam
    const frameMat = lam("issCupolaFrame", () => ({ color: "#3a3f46", roughness: 0.4, metalness: 0.8 }));
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.7, 0.12, 12, 40), frameMat);
    rim.position.set(2.5, 2.2, 5.44); rim.castShadow = true; g.add(rim);
    earthDisc = new THREE.Mesh(new THREE.CircleGeometry(1.65, 48),
      new THREE.MeshBasicMaterial({ map: earthTex() }));
    earthDisc.position.set(2.5, 2.2, 5.46); earthDisc.rotation.y = Math.PI;
    g.add(earthDisc);
    // jeruji Cupola (4 batang radial tipis di atas Bumi — bingkai jendela)
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI + Math.PI / 4;
      g.add(strut(frameMat, [2.5, 2.2, 5.42], [2.5 + Math.cos(a) * 1.65, 2.2 + Math.sin(a) * 1.65, 5.42], 0.02));
    }
    // dinding pemisah antar modul di koridor (x 2,6..3,4) — pilaster abu
    const pilMat = lam("issPilaster", () => ({ map: rep(greyPanelTex(), 1, 1) }));
    g.add(box(pilMat, 0.7, 2.8, 0.14, 3.0, 1.4, 2.47));
    g.add(box(lam("issPilasterCap", () => ({ color: "#4a4a48", roughness: 0.8 })), 0.8, 0.08, 0.2, 3.0, 2.82, 2.47));
    // papan di pilaster (menghadap koridor +z) — tengah dolly S7b (x 3,0)
    // bukan dinding kosong: "ISS / NODE 3".
    const pilSign = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.3),
      new THREE.MeshLambertMaterial({ map: signTex("ISS", "NODE 3", "#1e4a8a", "#ffffff") }));
    pilSign.position.set(3.0, 2.0, 2.55); g.add(pilSign);
    // strip lampu putih HDR di langit-langit koridor (bloom)
    const neonMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 2.6, 2.4) });
    for (const nx of [-6, 0, 6]) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.05, 0.25), neonMat);
      strip.position.set(nx, 6.9, 3.95); strip.layers.set(3);
      neonStrips.push(strip); g.add(strip);
      g.add(box(lam("issNeonCase", () => ({ color: "#4a4a48" })), 2.3, 0.06, 0.3, nx, 6.95, 3.95));
    }
    // rak penyimpanan koridor (kotak-kotak putih di dinding jauh)
    const rackMat = lam("issRack", () => ({ color: "#d8d5cc", roughness: 0.85 }));
    for (const [rx, ry] of [[-8, 0.8], [-8, 1.5], [-4, 0.8], [8, 0.8], [8, 1.5]] as [number, number][]) {
      g.add(box(rackMat, 1.2, 0.55, 0.3, rx, ry, 5.3));
    }
    // atap modul (di atas langit-langit, terlihat dari koridor atas)
    const roofMat = lam("issRoof", () => ({ color: "#5a5a58", roughness: 0.9 }));
    const roof = new THREE.Mesh(new THREE.PlaneGeometry(11.2, 4.8), roofMat);
    roof.rotation.x = Math.PI / 2; roof.position.set(3, 2.82, 0); moduleGroup.add(roof);
    const roof2 = new THREE.Mesh(new THREE.PlaneGeometry(4, 4.8), roofMat);
    roof2.rotation.x = Math.PI / 2; roof2.position.set(-8, 2.82, 0); sysRoomGroup.add(roof2);
  }

  // ---- prop kunci (grup, diposisikan per frame di world.ts) ----
  const funnelGroup = buildFunnel();
  funnelGroup.visible = false;
  moduleGroup.add(funnelGroup);
  const coffeeGroup = buildCoffeeCup();
  coffeeGroup.visible = false;
  moduleGroup.add(coffeeGroup);
  const dropletGroup = buildDroplet();
  dropletGroup.visible = false;
  sysRoomGroup.add(dropletGroup);

  // drum besar ruang sistem (untuk rotasi) — diambil dari sysRoomGroup
  const sysDrum = (sysRoomGroup as unknown as { __drum: THREE.Group }).__drum;

  return {
    moduleGroup, corridorGroup, sysRoomGroup,
    funnelGroup, coffeeGroup, dropletGroup,
    separatorDrum: sysDrum, separatorDrumLab: sepLab.drum,
    neonStrips,
    signUWMS, signZvezda, earthDisc,
  };
};
export const buildPrison = buildISS;
export const buildShip = buildISS;
