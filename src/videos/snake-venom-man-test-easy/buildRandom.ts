// snake-venom-man-test — dunia 3D volumetrik (referensi ref-photos/REFERENCES.md):
// lab putih terang (meja, mikroskop, sentrifus, tangki ular, rak vial, biosafety
// cabinet), redress rumah sakit ICU (ranjang + monitor + infus), cutaway aliran
// darah (antibodi Y + kunci bisa + sel saraf), payung kubah + 19 awan badai.
// Ular: badan tabung melengkung (coil torus + leher TubeGeometry), kepala peti
// mati, mulut dalam HITAM (mamba), hood + tenggorokan krem (king cobra),
// bisa kuning pucat, vial kaca tutup crimp label ANTIVENOM.
import * as THREE from "three";

const lam = (color: string, o: Partial<THREE.MeshLambertMaterialParameters> = {}) =>
  new THREE.MeshLambertMaterial({ color, ...o });
const basic = (color: string, o: Partial<THREE.MeshBasicMaterialParameters> = {}) =>
  new THREE.MeshBasicMaterial({ color, ...o });
const glass = (color = "#cfe8f2", op = 0.32) =>
  new THREE.MeshLambertMaterial({ color, transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide });

function mesh(geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0): THREE.Mesh {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true; return m;
}
const box = (w: number, h: number, d: number, mat: THREE.Material, x = 0, y = 0, z = 0) =>
  mesh(new THREE.BoxGeometry(w, h, d), mat, x, y, z);
const cyl = (r0: number, r1: number, h: number, mat: THREE.Material, x = 0, y = 0, z = 0, seg = 20) =>
  mesh(new THREE.CylinderGeometry(r0, r1, h, seg), mat, x, y, z);
const sph = (r: number, mat: THREE.Material, x = 0, y = 0, z = 0) =>
  mesh(new THREE.SphereGeometry(r, 24, 18), mat, x, y, z);
const tube = (pts: [number, number, number][], r: number, mat: THREE.Material) => {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
  return mesh(new THREE.TubeGeometry(curve, 32, r, 12, false), mat);
};

export function textPlane(text: string, w: number, h: number, bg = "#ffffff", fg = "#1a2433",
  sub = "", accent = "#c02020"): THREE.Mesh {
  const cv = document.createElement("canvas"); cv.width = 512; cv.height = Math.round(512 * h / w);
  const g = cv.getContext("2d")!;
  g.fillStyle = bg; g.fillRect(0, 0, cv.width, cv.height);
  g.fillStyle = accent; g.fillRect(0, 0, cv.width, cv.height * 0.14);
  g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle";
  const lines = text.split("\n");
  let fs = Math.min(cv.width / (Math.max(...lines.map((l) => l.length)) * 0.62), cv.height / (lines.length + (sub ? 1.4 : 0.6)));
  g.font = `900 ${fs}px Arial, sans-serif`;
  const widest = Math.max(...lines.map((l) => g.measureText(l).width));
  if (widest > cv.width * 0.92) { fs *= (cv.width * 0.92) / widest; g.font = `900 ${fs}px Arial, sans-serif`; }
  lines.forEach((l, i) => g.fillText(l, cv.width / 2, cv.height * (sub ? 0.42 : 0.55) + (i - (lines.length - 1) / 2) * fs * 1.08));
  if (sub) { g.font = `700 ${fs * 0.42}px Arial, sans-serif`; g.fillStyle = accent; g.fillText(sub, cv.width / 2, cv.height * 0.82); }
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex }));
  m.castShadow = false; return m;
}
function board(text: string, w: number, h: number, bg: string, fg: string, sub = "", accent = "#c02020"): THREE.Group {
  const grp = new THREE.Group();
  grp.add(box(w + 0.1, h + 0.1, 0.07, lam("#2e3a4a"), 0, 0, -0.045));
  const p = textPlane(text, w, h, bg, fg, sub, accent); p.position.z = 0.01; grp.add(p);
  return grp;
}

// ---------------- vial kaca tutup crimp label ANTIVENOM ----------------
export function makeVial(h = 0.42, label = "ANTIVENOM", liquid = "#f2d060", grip = false): THREE.Group {
  const grp = new THREE.Group(); const r = h * 0.30;
  const body = cyl(r, r * 1.04, h * 0.78, glass("#eaf6fb", 0.30), 0, h * 0.39, 0, 28); body.castShadow = false;
  const liq = cyl(r * 0.86, r * 0.9, h * 0.5, lam(liquid, { emissive: "#6a5208" }), 0, h * 0.27, 0, 24);
  const neck = cyl(r * 0.62, r * 0.8, h * 0.12, glass("#eaf6fb", 0.35), 0, h * 0.83, 0, 24);
  const cap = cyl(r * 0.72, r * 0.72, h * 0.14, lam("#c8ccd4", { emissive: "#333840" }), 0, h * 0.95, 0, 28);
  const rim = mesh(new THREE.TorusGeometry(r * 0.72, h * 0.022, 10, 28), lam("#9aa4ae"), 0, h * 0.89, 0);
  rim.rotation.x = Math.PI / 2;
  const lab = textPlane(label, r * 1.78, h * 0.36, "#ffffff", "#1a2433", "VENOM LAB");
  lab.position.set(0, h * 0.42, r * 1.08);
  const base = cyl(r * 1.05, r * 1.1, h * 0.04, glass("#d8ecf4", 0.5), 0, h * 0.02, 0, 28);
  grp.add(body, liq, neck, cap, rim, lab, base);
  if (grip) {
    // tangan kartun menggenggam sisi kanan vial: telapak + 3 jari melingkungi
    // tepi depan + ibu jari; bayangan kontak elips di bawah vial.
    const skin = lam("#f5c9a0"); const skinD = lam("#e0a878");
    const palm = sph(r * 0.52, skin, r * 1.02, h * 0.40, r * 0.30); palm.scale.set(0.72, 1.05, 0.95); grp.add(palm);
    for (let i = 0; i < 3; i++) {
      const fin = mesh(new THREE.CapsuleGeometry(r * 0.17, r * 0.62, 6, 12), i === 1 ? skinD : skin,
        r * 0.78, h * (0.52 - i * 0.13), r * 0.92);
      fin.rotation.z = Math.PI / 2 - 0.18; fin.rotation.y = -0.35; grp.add(fin);
    }
    const thumb = mesh(new THREE.CapsuleGeometry(r * 0.18, r * 0.55, 6, 12), skin, r * 0.55, h * 0.24, r * 0.98);
    thumb.rotation.z = Math.PI / 2 + 0.55; grp.add(thumb);
    const sh = mesh(new THREE.CircleGeometry(r * 1.65, 28),
      new THREE.MeshBasicMaterial({ color: "#1a2433", transparent: true, opacity: 0.26, depthWrite: false }),
      0, -h * 0.015, -r * 0.25);
    sh.rotation.x = -Math.PI / 2; sh.scale.set(1, 0.62, 1); sh.castShadow = false; sh.receiveShadow = false; grp.add(sh);
  }
  return grp;
}

// ---------------- ular volumetrik ----------------
export type Snake = { group: THREE.Group; head: THREE.Group; jaw: THREE.Group };
export function makeSnake(bodyCol: string, bellyCol: string, opts: { hood?: boolean; pattern?: boolean; scale?: number } = {}): Snake {
  const grp = new THREE.Group();
  const bodyM = lam(bodyCol); const bellyM = lam(bellyCol);
  const coil1 = mesh(new THREE.TorusGeometry(0.42, 0.13, 14, 36), bodyM, 0, 0.13, 0);
  coil1.rotation.x = Math.PI / 2; coil1.scale.set(1, 1, 0.72);
  const coil2 = mesh(new THREE.TorusGeometry(0.30, 0.115, 14, 32), bodyM, 0.05, 0.30, -0.03);
  coil2.rotation.x = Math.PI / 2; coil2.scale.set(1, 1, 0.72);
  const tail = tube([[0.42, 0.10, 0.1], [0.60, 0.07, 0.34], [0.50, 0.05, 0.54]], 0.055, bodyM);
  const neck = tube([[0.05, 0.32, -0.03], [0.02, 0.62, 0.02], [0, 0.92, 0.10], [0, 1.12, 0.22]], 0.105, bodyM);
  const throat = tube([[0.05, 0.36, 0.07], [0.02, 0.64, 0.12], [0, 0.92, 0.20], [0, 1.10, 0.31]], 0.082, bellyM);
  grp.add(coil1, coil2, tail, neck, throat);
  if (opts.pattern) {
    const dark = lam("#4a3421");
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const s = sph(0.075, dark, Math.cos(a) * 0.42, 0.24, Math.sin(a) * 0.42);
      s.scale.set(1, 0.45, 1); grp.add(s);
    }
  }
  if (opts.hood) {
    const hood = sph(0.30, bodyM, 0, 0.92, 0.02); hood.scale.set(1.05, 1.45, 0.42);
    const hoodFront = sph(0.27, bellyM, 0, 0.90, 0.10); hoodFront.scale.set(0.88, 1.32, 0.34);
    grp.add(hood, hoodFront);
  }
  const head = new THREE.Group(); head.position.set(0, 1.16, 0.26);
  const skull = sph(0.145, bodyM, 0, 0.03, 0); skull.scale.set(1.02, 0.72, 1.55);
  const snout = sph(0.105, bodyM, 0, 0.015, 0.17); snout.scale.set(0.80, 0.62, 1.1);
  const mouth = sph(0.115, lam("#0a0a0c"), 0, -0.045, 0.10); mouth.scale.set(0.98, 0.72, 1.42);
  head.add(skull, snout, mouth);
  for (const sx of [-1, 1]) {
    const eye = sph(0.032, lam("#14100c"), sx * 0.085, 0.075, 0.10);
    const glint = sph(0.010, basic("#ffffff"), sx * 0.095, 0.09, 0.125);
    const fang = mesh(new THREE.ConeGeometry(0.018, 0.15, 10), lam("#f7f2df"), sx * 0.055, -0.12, 0.20);
    fang.rotation.x = Math.PI;
    head.add(eye, glint, fang);
  }
  const jaw = new THREE.Group(); jaw.position.set(0, -0.05, -0.05);
  const jawM = sph(0.115, bellyM, 0, -0.035, 0.13); jawM.scale.set(0.85, 0.42, 1.45);
  const tongue = box(0.028, 0.012, 0.20, lam("#c02040"), 0, -0.02, 0.36);
  const forkL = box(0.014, 0.010, 0.09, lam("#c02040"), -0.035, -0.02, 0.49); forkL.rotation.y = 0.5;
  const forkR = box(0.014, 0.010, 0.09, lam("#c02040"), 0.035, -0.02, 0.49); forkR.rotation.y = -0.5;
  jaw.add(jawM, tongue, forkL, forkR); jaw.rotation.x = 0.55;
  head.add(jaw);
  grp.add(head);
  grp.scale.setScalar(opts.scale ?? 1);
  return { group: grp, head, jaw };
}

// ---------------- antibodi Y ----------------
export function makeAntibody(h = 0.8, c1 = "#2a7fd4", c2 = "#7a4fd0"): THREE.Group {
  const grp = new THREE.Group(); const r = h * 0.09;
  const stem = cyl(r, r, h * 0.52, lam(c1, { emissive: "#0a2a4a" }), 0, h * 0.26, 0, 14);
  grp.add(stem, sph(r * 1.25, lam(c1), 0, h * 0.52, 0));
  for (const sx of [-1, 1]) {
    const arm = cyl(r * 0.92, r * 0.92, h * 0.5, lam(c2, { emissive: "#2a1050" }), sx * h * 0.16, h * 0.72, 0, 14);
    arm.rotation.z = sx * -0.62;
    const tip = sph(r * 1.5, lam("#ffd94d", { emissive: "#7a5a08" }), sx * h * 0.31, h * 0.93, 0);
    grp.add(arm, tip);
  }
  return grp;
}
export function makeToxinKey(h = 0.55): THREE.Group {
  const grp = new THREE.Group(); const m = lam("#e8c832", { emissive: "#5a4406" });
  const ring = mesh(new THREE.TorusGeometry(h * 0.20, h * 0.055, 10, 24), m, 0, h * 0.78, 0);
  const shaft = cyl(h * 0.055, h * 0.055, h * 0.62, m, 0, h * 0.36, 0, 12);
  const tooth1 = box(h * 0.20, h * 0.09, h * 0.09, m, h * 0.12, h * 0.14, 0);
  const tooth2 = box(h * 0.16, h * 0.09, h * 0.09, m, h * 0.10, h * 0.30, 0);
  grp.add(ring, shaft, tooth1, tooth2);
  return grp;
}
export function makeMouse(s = 1): THREE.Group {
  const grp = new THREE.Group(); const white = lam("#f7f5f0"); const pink = lam("#f2a8b8");
  const body = sph(0.16, white, 0, 0.14, 0); body.scale.set(0.85, 0.78, 1.35);
  const head = sph(0.105, white, 0, 0.17, 0.20); head.scale.set(0.85, 0.8, 1.1);
  const nose = sph(0.032, pink, 0, 0.15, 0.32);
  grp.add(body, head, nose);
  for (const sx of [-1, 1]) {
    const ear = sph(0.055, pink, sx * 0.075, 0.27, 0.15); ear.scale.set(1, 1, 0.4);
    const eye = sph(0.020, lam("#1a1410"), sx * 0.055, 0.20, 0.27);
    const foot = sph(0.045, pink, sx * 0.09, 0.035, 0.14); foot.scale.set(1, 0.5, 1.4);
    grp.add(ear, eye, foot);
  }
  grp.add(tube([[0, 0.12, -0.20], [0.10, 0.06, -0.42], [0.26, 0.05, -0.55]], 0.016, pink));
  grp.scale.setScalar(s);
  return grp;
}

export type SnakeSet = {
  lab: THREE.Group; hospital: THREE.Group; blood: THREE.Group; umbrella: THREE.Group;
  heroVial: THREE.Group; labelVenom: THREE.Mesh; labelMedicine: THREE.Mesh;
  skull: THREE.Group; redX: THREE.Group;
  counter202: THREE.Group; counter654: THREE.Group; mapBoard: THREE.Group; tanks: THREE.Group;
  cabinetDoor: THREE.Group; screenY: THREE.Group[]; cocktail: THREE.Group;
  mice: THREE.Group[]; icon13: THREE.Group; icon6: THREE.Group; shieldY: THREE.Group;
  mamba: Snake; cobra: Snake; king: Snake; viper: Snake;
  antibodies: THREE.Group[]; toxinKeys: THREE.Group[]; toxinDots: THREE.Mesh[];
  vessel: THREE.Group; nerve: THREE.Group; nerveGlow: THREE.Mesh;
  rain: THREE.Group; clouds: THREE.Group[]; canopy: THREE.Group;
  monitorLine: THREE.Group; calendar: THREE.Mesh[]; pending: THREE.Group; mon: THREE.Group; hSign: THREE.Group;
  bloodVial: THREE.Group; shelfGroup: THREE.Group; tankSign: THREE.Group;
};

export function buildSnakeLab(root: THREE.Object3D): SnakeSet {
  const lab = new THREE.Group(); const hospital = new THREE.Group();
  const blood = new THREE.Group(); const umbrella = new THREE.Group();
  root.add(lab, hospital, blood, umbrella);
  const wallM = lam("#f2e4cc"); const floorM = lam("#c9b498"); const steel = lam("#9aa4ae");
  const steelD = lam("#5a6672"); const teal = lam("#0a7a8a"); const white = lam("#f7f9fa");

  const floor = box(18, 0.1, 13, floorM, 0, -0.05, 0.5); floor.castShadow = false; lab.add(floor);
  for (let i = -4; i <= 4; i++) lab.add(box(0.035, 0.012, 13, lam("#aebac2"), i * 2, 0.006, 0.5));
  for (let i = -2; i <= 3; i++) lab.add(box(18, 0.012, 0.035, lam("#aebac2"), 0, 0.006, i * 2));
  lab.add(box(18, 5.6, 0.2, wallM, 0, 2.8, -4.7));
  lab.add(box(0.2, 5.6, 13, lam("#ecdcc0"), -8.2, 2.8, 0.5));
  lab.add(box(0.2, 5.6, 13, lam("#ecdcc0"), 8.2, 2.8, 0.5));
  const ceil = box(18, 0.15, 13, lam("#e8e4da"), 0, 5.6, 0.5); ceil.castShadow = false; lab.add(ceil);
  for (const wx of [-5.6, 5.6]) {
    const win = box(3.4, 2.2, 0.06, basic("#dff2ff"), wx, 3.4, -4.58); win.castShadow = false; lab.add(win);
    lab.add(box(3.55, 0.09, 0.09, steelD, wx, 4.52, -4.56), box(3.55, 0.09, 0.09, steelD, wx, 2.28, -4.56));
    lab.add(box(0.09, 2.3, 0.09, steelD, wx, 3.4, -4.56));
  }
  for (const [lx, lz] of [[-3.5, -1.5], [3.5, -1.5], [0, 2.5], [-5, 2.5], [5, 2.5]] as const) {
    const lamp = box(1.9, 0.07, 0.55, basic("#fff3d0"), lx, 5.05, lz); lamp.castShadow = false; lab.add(lamp);
    lab.add(box(0.05, 0.5, 0.05, steelD, lx, 5.32, lz));
  }
  const poster = board("Y", 0.95, 1.25, "#eaf4ff", "#2a7fd4", "ANTIBODY", "#2a7fd4");
  poster.position.set(-7.0, 2.9, -4.55); lab.add(poster);
  const clock = cyl(0.34, 0.34, 0.06, white, 7.0, 3.9, -4.55, 28); clock.rotation.x = Math.PI / 2; lab.add(clock);
  lab.add(box(0.035, 0.26, 0.02, lam("#1a2433"), 7.0, 4.0, -4.50), box(0.20, 0.035, 0.02, lam("#1a2433"), 7.09, 3.9, -4.50));

  const bench = (x: number, z: number, w: number) => {
    const g = new THREE.Group();
    g.add(box(w, 0.09, 1.05, lam("#e8d8b8"), 0, 0.92, 0));
    g.add(box(w - 0.15, 0.72, 0.9, lam("#a8b8a0"), 0, 0.48, 0));
    for (let i = 0; i < Math.floor(w / 0.85); i++)
      g.add(box(0.62, 0.5, 0.03, lam("#7a9a8a"), -w / 2 + 0.55 + i * 0.85, 0.5, 0.47));
    g.position.set(x, 0, z); lab.add(g); return g;
  };
  bench(0, -1.15, 5.6); bench(-4.6, -3.6, 4.6); bench(4.6, -3.6, 4.6); bench(-6.6, 0.8, 2.6); bench(6.6, 0.8, 2.6);
  const shelfGroup = new THREE.Group(); lab.add(shelfGroup);
  const vialCols = ["#f2d060", "#7fd4ff", "#ff9fb0", "#9fe8a8", "#c8a8ff", "#ffb060"];
  for (const sy of [1.85, 2.45, 3.05]) {
    shelfGroup.add(box(4.4, 0.06, 0.42, steel, 0, sy, -4.35));
    for (let i = 0; i < 13; i++) {
      const v = makeVial(0.34, i % 4 === 0 ? "ANTIVENOM" : "VENOM", vialCols[i % 6]);
      v.position.set(-2.0 + i * 0.335, sy + 0.03, -4.35); shelfGroup.add(v);
    }
  }
  const counter202 = board("202", 1.55, 1.05, "#12263f", "#ffd94d", "BITES LOGGED", "#ffd94d");
  counter202.position.set(-2.85, 2.55, -3.15); lab.add(counter202);
  const counter654 = board("654", 1.55, 1.05, "#12263f", "#7fe8ff", "VENOM INJECTIONS", "#7fe8ff");
  counter654.position.set(-1.35, 2.55, -3.15); lab.add(counter654);
  for (const bx of [-2.85, -1.35]) lab.add(box(0.08, 1.55, 0.08, steelD, bx, 1.25, -3.2));
  const mapBoard = board("100,000", 1.9, 1.25, "#fff4e0", "#b03030", "SNAKEBITE DEATHS / YEAR", "#b03030");
  mapBoard.position.set(3.15, 2.6, -3.15); lab.add(mapBoard);
  lab.add(box(0.08, 1.6, 0.08, steelD, 3.15, 1.28, -3.2));
  const tanks = new THREE.Group(); lab.add(tanks);
  const tankCols = ["#8a7a52", "#6a7a4a", "#7a5a3a", "#5a6a5a"];
  for (let i = 0; i < 8; i++) {
    const tx = -0.35 + (i % 4) * 0.78, ty = i < 4 ? 0.97 : 1.72;
    const frame = box(0.70, 0.68, 0.06, lam("#cfe0d8"), tx, ty + 0.34, -3.80);
    const glassB = box(0.62, 0.58, 0.47, glass("#d8f0e8", 0.28), tx, ty + 0.34, -3.53); glassB.castShadow = false;
    const coil = mesh(new THREE.TorusGeometry(0.17, 0.055, 10, 24), lam(tankCols[i % 4]), tx, ty + 0.16, -3.53);
    coil.rotation.x = Math.PI / 2;
    const hd = sph(0.07, lam(tankCols[i % 4]), tx + 0.1, ty + 0.34, -3.45); hd.scale.set(0.9, 0.75, 1.4);
    const labP = textPlane(`SP ${i + 1}`, 0.34, 0.13, "#ffffff", "#1a2433"); labP.position.set(tx, ty + 0.10, -3.26);
    tanks.add(frame, glassB, coil, hd, labP, box(0.74,0.06,0.58,steelD,tx,ty+0.70,-3.55), box(0.74,0.06,0.58,steelD,tx,ty+0.02,-3.55));
  }
  const tankSign = board("16 SPECIES", 1.5, 0.5, "#eaf4ff", "#1a4a7a", "18 YEARS OF RECORDS", "#1a4a7a");
  tankSign.position.set(0.82, 2.85, -3.3); tanks.add(tankSign);
  const micro = new THREE.Group(); micro.position.set(-1.45, 0.97, -1.15); lab.add(micro);
  micro.add(box(0.42, 0.07, 0.55, lam("#2e3440"), 0, 0.035, 0));
  micro.add(box(0.34, 0.04, 0.34, steelD, 0, 0.30, 0.02));
  const mtube = cyl(0.055, 0.07, 0.55, lam("#3a4250"), 0, 0.52, -0.02, 16); mtube.rotation.x = 0.5; micro.add(mtube);
  micro.add(cyl(0.035, 0.035, 0.16, steel, -0.09, 0.72, -0.14, 12), cyl(0.035, 0.035, 0.16, steel, 0.09, 0.72, -0.14, 12));
  const knob = cyl(0.06, 0.06, 0.05, steelD, 0.17, 0.32, -0.08, 16); knob.rotation.z = Math.PI / 2; micro.add(knob);
  const cent = new THREE.Group(); cent.position.set(-2.35, 0.97, -1.45); lab.add(cent);
  cent.add(box(0.78, 0.52, 0.72, lam("#e8e0cc"), 0, 0.26, 0));
  cent.add(cyl(0.30, 0.32, 0.09, lam("#d8cdb2"), 0, 0.56, 0, 24));
  cent.add(cyl(0.20, 0.20, 0.05, steel, 0, 0.63, 0, 24));
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    cent.add(cyl(0.035, 0.035, 0.10, lam(vialCols[i]), Math.cos(a) * 0.13, 0.68, Math.sin(a) * 0.13, 10));
  }
  const cknob = cyl(0.07, 0.07, 0.06, steelD, 0.22, 0.22, 0.38, 16); cknob.rotation.x = Math.PI / 2; cent.add(cknob);
  for (const rx of [-1.35, 1.45]) {
    lab.add(box(0.85, 0.16, 0.30, lam("#2a7fd4"), rx, 1.05, -1.45));
    for (let i = 0; i < 6; i++)
      lab.add(cyl(0.038, 0.038, 0.30, lam(vialCols[(i + (rx > 0 ? 2 : 0)) % 6], { emissive: "#222222" }), rx - 0.32 + i * 0.13, 1.24, -1.45, 12));
  }
  const bio = new THREE.Group(); bio.position.set(-6.6, 0, -3.4); lab.add(bio);
  bio.add(box(2.2, 2.5, 0.9, white, 0, 1.25, 0));
  const bioGlass = box(1.9, 1.15, 0.05, glass("#cfe8f2", 0.30), 0, 1.55, 0.46); bioGlass.castShadow = false; bio.add(bioGlass);
  bio.add(box(2.0, 0.08, 0.7, steel, 0, 0.95, 0.1));
  for (let i = 0; i < 5; i++) bio.add(cyl(0.05, 0.05, 0.26, lam(vialCols[i]), -0.7 + i * 0.35, 1.12, 0.1, 12));
  const cab = new THREE.Group(); cab.position.set(3.1, 0, -2.7); lab.add(cab);
  cab.add(box(1.7, 2.6, 0.8, lam("#d5dee5"), 0, 1.3, 0));
  for (const sy of [0.75, 1.35, 1.95]) {
    cab.add(box(1.45, 0.05, 0.6, steel, 0, sy, 0.05));
    for (let i = 0; i < 4; i++) {
      const v = makeVial(0.32, "VENOM", vialCols[i % 6]); v.position.set(-0.52 + i * 0.35, sy + 0.03, 0.05); cab.add(v);
    }
  }
  const cabinetDoor = new THREE.Group(); cabinetDoor.position.set(-0.82, 1.3, 0.42); cab.add(cabinetDoor);
  const doorGlass = box(1.6, 2.35, 0.045, glass("#cfe8f2", 0.26), 0.82, 0, 0); doorGlass.castShadow = false;
  cabinetDoor.add(doorGlass, box(1.66, 0.09, 0.07, steelD, 0.82, 1.2, 0), box(1.66, 0.09, 0.07, steelD, 0.82, -1.2, 0));
  cabinetDoor.add(box(0.17, 0.22, 0.07, lam("#e8b830", { emissive: "#5a4406" }), 1.45, -0.1, 0.06));
  const sign2018 = board("2018", 0.9, 0.55, "#fff4e0", "#8a5a10", "TIM STOPS", "#8a5a10");
  sign2018.position.set(3.1, 3.05, -2.6); lab.add(sign2018);
  const screen = board("", 2.3, 1.45, "#12263f", "#ffffff", "", "#12263f");
  screen.position.set(0, 2.75, -4.45); lab.add(screen);
  const screenY = [makeAntibody(0.95, "#2a7fd4", "#7a4fd0"), makeAntibody(0.95, "#18b8a8", "#e86ab0")];
  screenY[0].position.set(-0.55, 2.25, -4.32); screenY[1].position.set(0.55, 2.25, -4.32);
  lab.add(screenY[0], screenY[1]);
  const icon13 = board("13", 1.35, 1.0, "#e2f6e2", "#187a30", "FULLY PROTECTED", "#2aa84a");
  icon13.position.set(-1.05, 2.7, -3.3); lab.add(icon13);
  const icon6 = board("+6", 1.35, 1.0, "#fff6da", "#9a7a10", "PARTIAL", "#e8b830");
  icon6.position.set(0.55, 2.7, -3.3); lab.add(icon6);
  for (const bx of [-1.05, 0.55]) lab.add(box(0.08, 1.7, 0.08, steelD, bx, 1.35, -3.35));
  const pending = board("PENDING", 1.7, 0.85, "#fff4e0", "#b03030", "HUMAN TRIALS", "#b03030");
  pending.position.set(-2.6, 2.45, -3.2); lab.add(pending);
  lab.add(box(0.08, 1.9, 0.08, steelD, -2.6, 1.2, -3.25));
  for (let i = 0; i < 4; i++) {
    const ch = new THREE.Group(); ch.position.set(-3.6 + i * 0.85, 0, -1.9); lab.add(ch);
    ch.add(box(0.55, 0.07, 0.52, teal, 0, 0.47, 0), box(0.55, 0.62, 0.07, teal, 0, 0.82, -0.25));
    for (const [lx, lz] of [[-0.24, -0.22], [0.24, -0.22], [-0.24, 0.22], [0.24, 0.22]] as const)
      ch.add(box(0.05, 0.47, 0.05, steelD, lx, 0.235, lz));
  }
  for (const [px, pz] of [[-4.9, 2.6], [4.9, 2.6]] as const) {
    lab.add(cyl(0.34, 0.27, 0.5, lam("#a85a3a"), px, 0.25, pz, 16));
    const bush = sph(0.48, lam("#3a8a4a"), px, 0.85, pz); bush.scale.set(1, 0.85, 1); lab.add(bush);
    lab.add(sph(0.34, lam("#4aa85a"), px + 0.3, 1.05, pz + 0.1), sph(0.30, lam("#2f7a3e"), px - 0.3, 1.0, pz - 0.05));
  }
  const cage = new THREE.Group(); cage.position.set(1.85, 0.97, -0.95); lab.add(cage);
  cage.add(box(1.5, 0.08, 0.85, lam("#e8dcc0"), 0, 0.04, 0));
  const cageGlass = box(1.5, 0.62, 0.85, glass("#e2f2f8", 0.20), 0, 0.39, 0); cageGlass.castShadow = false; cage.add(cageGlass);
  for (let i = 0; i < 7; i++) cage.add(box(0.025, 0.62, 0.025, steel, -0.66 + i * 0.22, 0.39, 0.43));
  cage.add(box(1.54, 0.05, 0.89, steelD, 0, 0.72, 0));
  cage.add(cyl(0.09, 0.11, 0.16, lam("#c8a86a"), -0.5, 0.16, -0.2, 14));
  const mice = [makeMouse(1.15), makeMouse(1.0), makeMouse(0.9)];
  mice[0].position.set(1.60, 1.05, -0.9); mice[1].position.set(2.20, 1.05, -1.05); mice[2].position.set(1.90, 1.05, -0.72);
  mice[1].rotation.y = -0.7; mice[2].rotation.y = 0.9;
  lab.add(mice[0], mice[1], mice[2]);
  const heroVial = makeVial(0.95, "ANTIVENOM", "#f2d060", true); lab.add(heroVial);
  const labelVenom = textPlane("VENOM", 0.52, 0.30, "#ffffff", "#b03030", "DANGER");
  const labelMedicine = textPlane("MEDICINE", 0.58, 0.30, "#e2f6e2", "#187a30", "ANTIVENOM", "#2aa84a");
  lab.add(labelVenom, labelMedicine);
  const cocktail = makeVial(0.62, "COCKTAIL", "#a8e8c8"); lab.add(cocktail);
  const bloodVial = makeVial(0.5, "BLOOD", "#c02030"); lab.add(bloodVial);
  const skull = new THREE.Group();
  const cranium = sph(0.17, lam("#f2ecdc"), 0, 0.05, 0); cranium.scale.set(0.9, 1.05, 0.95);
  skull.add(cranium, box(0.20, 0.13, 0.16, lam("#f2ecdc"), 0, -0.14, 0.02));
  for (const sx of [-1, 1]) skull.add(sph(0.045, lam("#14100c"), sx * 0.065, 0.05, 0.145));
  skull.add(box(0.04, 0.07, 0.03, lam("#14100c"), 0, -0.04, 0.155));
  lab.add(skull);
  const redX = new THREE.Group();
  for (const rz of [0.78, -0.78]) { const bar = box(0.14, 1.05, 0.06, lam("#d81f2f", { emissive: "#5a0810" })); bar.rotation.z = rz; redX.add(bar); }
  lab.add(redX);
  const shieldY = makeAntibody(1.35); lab.add(shieldY);
  const mamba = makeSnake("#6f6248", "#b8a888");
  const cobra = makeSnake("#7a6a4a", "#e8dcc0", { hood: true, scale: 0.92 });
  const king = makeSnake("#6f7355", "#f0e6cc", { hood: true, scale: 1.12 });
  const viper = makeSnake("#9a7a52", "#e0cda8", { pattern: true, scale: 0.85 });
  lab.add(mamba.group, cobra.group, king.group, viper.group);

  // ===== RUMAH SAKIT ICU =====
  hospital.add(box(18, 0.1, 13, lam("#b8a888"), 0, -0.05, 0.5));
  hospital.add(box(18, 5.6, 0.2, lam("#e0cfa8", { emissive: "#3a2c14" }), 0, 2.8, -4.7));
  hospital.add(box(0.2, 5.6, 13, lam("#d8c8a8"), -8.2, 2.8, 0.5), box(0.2, 5.6, 13, lam("#d8c8a8"), 8.2, 2.8, 0.5));
  const hceil = box(18, 0.15, 13, lam("#d8cbb2"), 0, 5.6, 0.5); hceil.castShadow = false; hospital.add(hceil);
  for (const [lx, lz] of [[-3, -1], [3, -1], [0, 2.5]] as const) {
    const lamp = box(1.9, 0.07, 0.55, basic("#fff3d0"), lx, 5.05, lz); lamp.castShadow = false; hospital.add(lamp);
  }
  const bed = new THREE.Group(); bed.position.set(-0.25, 0, -0.1); hospital.add(bed);
  bed.add(box(2.5, 0.16, 1.15, steel, 0, 0.62, 0));
  bed.add(box(2.45, 0.20, 1.08, white, 0, 0.80, 0));
  bed.add(box(1.55, 0.14, 1.10, teal, 0.38, 0.94, 0));
  bed.add(box(0.55, 0.16, 0.8, white, -0.88, 0.95, 0));
  bed.add(box(0.09, 0.95, 1.15, lam("#b9c6cf"), -1.3, 0.85, 0), box(0.09, 0.7, 1.15, lam("#b9c6cf"), 1.3, 0.72, 0));
  for (const [lx, lz] of [[-1.1, -0.48], [1.1, -0.48], [-1.1, 0.48], [1.1, 0.48]] as const) {
    bed.add(box(0.07, 0.55, 0.07, steelD, lx, 0.32, lz));
    const wheel = cyl(0.09, 0.09, 0.05, lam("#2e3440"), lx, 0.09, lz, 16); wheel.rotation.x = Math.PI / 2; bed.add(wheel);
  }
  bed.add(box(1.5, 0.05, 0.05, steel, 0.1, 1.12, 0.58), box(1.5, 0.05, 0.05, steel, 0.1, 1.12, -0.58));
  const mon = new THREE.Group(); mon.position.set(-1.95, 0, -1.15); hospital.add(mon);
  mon.add(box(0.07, 1.55, 0.07, steelD, 0, 0.78, 0), box(0.55, 0.06, 0.45, steelD, 0, 0.03, 0));
  mon.add(box(1.05, 0.78, 0.09, lam("#1c2733"), 0, 1.85, 0));
  const monScreen = box(0.94, 0.66, 0.03, basic("#0a2a1c"), 0, 1.85, 0.055); monScreen.castShadow = false; mon.add(monScreen);
  const monitorLine = new THREE.Group(); monitorLine.position.set(-1.95, 1.85, -1.07); hospital.add(monitorLine);
  const ecgPts: [number, number, number][] = [[-0.42, 0, 0], [-0.28, 0, 0], [-0.20, 0.16, 0], [-0.12, -0.10, 0], [-0.04, 0.22, 0], [0.04, 0, 0], [0.18, 0, 0], [0.26, 0.16, 0], [0.34, -0.10, 0], [0.42, 0.05, 0]];
  monitorLine.add(tube(ecgPts, 0.016, basic("#39e75f")));
  const iv = new THREE.Group(); iv.position.set(1.55, 0, -1.2); hospital.add(iv);
  iv.add(cyl(0.035, 0.035, 2.3, steel, 0, 1.15, 0, 12), box(0.55, 0.05, 0.05, steel, 0, 2.28, 0));
  iv.add(box(0.30, 0.46, 0.09, glass("#eaf6fb", 0.55), -0.2, 1.98, 0));
  iv.add(tube([[-0.2, 1.75, 0], [-0.35, 1.3, 0.15], [-0.7, 1.02, 0.35]], 0.014, glass("#ffffff", 0.7)));
  hospital.add(box(0.06, 3.1, 3.4, lam("#9fd4d8"), 3.1, 1.85, -1.6));
  hospital.add(box(0.05, 0.05, 3.6, steel, 3.1, 3.45, -1.6));
  const calendar: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const pg = textPlane(`DAY ${i + 1}`, 0.52, 0.66, "#ffffff", "#b03030", "COMA");
    pg.position.set(0.85 + i * 0.55, 2.75, -4.55); hospital.add(pg); calendar.push(pg);
  }
  const hSign = board("ICU", 1.1, 0.6, "#eaf4ff", "#1a4a7a", "INTENSIVE CARE", "#1a4a7a");
  hSign.position.set(-2.9, 3.1, -4.55); hospital.add(hSign);
  hospital.add(box(0.9, 0.75, 0.55, lam("#c9d6de"), 2.3, 0.38, 0.6));

  // ===== CUTAWAY DARAH / SARAF =====
  const backdrop = box(18, 7, 0.2, lam("#d84a62", { emissive: "#5a1220" }), 0, 2.6, -3.4); backdrop.castShadow = false; blood.add(backdrop);
  blood.add(box(18, 0.1, 13, lam("#c95a6e", { emissive: "#4a0e1a" }), 0, -0.05, 0.5));
  const vessel = new THREE.Group(); vessel.position.set(0, 1.55, -1.5); blood.add(vessel);
  const vWall = cyl(1.05, 1.05, 6.4, glass("#e86a7a", 0.30), 0, 0, 0, 36);
  vWall.rotation.z = Math.PI / 2; vWall.castShadow = false; vessel.add(vWall);
  const vInner = cyl(0.88, 0.88, 6.35, lam("#e85a6a", { emissive: "#7a1626" }), 0, 0, -0.12, 32);
  vInner.rotation.z = Math.PI / 2; vessel.add(vInner);
  for (let i = 0; i < 26; i++) {
    const a = i * 2.399, rr = 0.25 + (i % 5) * 0.14;
    const cell = sph(0.13, lam("#f06a76", { emissive: "#8a1a2a" }), -2.9 + (i % 13) * 0.48, Math.cos(a) * rr, Math.sin(a) * rr * 0.6 + 0.25);
    cell.scale.set(1, 1, 0.45); vessel.add(cell);
  }
  const antibodies = [makeAntibody(1.25), makeAntibody(1.05, "#18b8a8", "#e86ab0"), makeAntibody(0.9, "#e8a820", "#2a7fd4")];
  antibodies[0].position.set(-0.15, 1.05, -0.75); antibodies[1].position.set(-1.05, 1.38, -1.0);
  antibodies[2].position.set(0.95, 1.28, -1.0);
  blood.add(antibodies[0], antibodies[1], antibodies[2]);
  const toxinKeys = [makeToxinKey(0.72), makeToxinKey(0.6), makeToxinKey(0.6)];
  toxinKeys[0].position.set(0.85, 1.5, -0.7); toxinKeys[1].position.set(-1.9, 1.7, -0.9); toxinKeys[2].position.set(2.0, 1.25, -0.9);
  toxinKeys.forEach((k) => { k.rotation.z = 2.4; blood.add(k); });
  const toxinDots: THREE.Mesh[] = [];
  for (let i = 0; i < 9; i++) {
    const d = sph(0.085, lam("#f2d060", { emissive: "#7a5a08" }), -2.2 + i * 0.55, 2.15 - (i % 3) * 0.35, -0.85);
    toxinDots.push(d); blood.add(d);
  }
  const nerve = new THREE.Group(); nerve.position.set(0.15, 1.6, -1.3); blood.add(nerve);
  const soma = sph(0.55, lam("#f2b84d", { emissive: "#6a4408" })); soma.scale.set(1, 0.92, 0.8); nerve.add(soma);
  nerve.add(sph(0.24, lam("#c86a20"), 0, 0, 0.30));
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + 0.4;
    nerve.add(tube([[Math.cos(a) * 0.45, Math.sin(a) * 0.42, 0], [Math.cos(a) * 0.95, Math.sin(a) * 0.9, -0.1],
      [Math.cos(a) * 1.35, Math.sin(a) * 1.25, -0.15]], 0.045, lam("#e8a83a")));
  }
  nerve.add(tube([[0.5, -0.15, 0], [1.4, -0.3, -0.1], [2.5, -0.35, -0.15]], 0.09, lam("#f7d98a")));
  const nerveGlow = sph(0.72, basic("#ffd94d", { transparent: true, opacity: 0.30, depthWrite: false }), 0, 0, 0.1);
  nerveGlow.castShadow = false; nerve.add(nerveGlow);

  // ===== PAYUNG 19 BADAI =====
  umbrella.add(box(20, 0.1, 14, lam("#7a9a84"), 0, -0.05, 0.5));
  const skyPlane = box(24, 10, 0.2, lam("#a8c4de", { emissive: "#2a3a4a" }), 0, 4.2, -6.5); skyPlane.castShadow = false; umbrella.add(skyPlane);
  for (let i = 0; i < 7; i++) {
    const pud = cyl(0.55 + (i % 3) * 0.25, 0.55 + (i % 3) * 0.25, 0.02, lam("#9fc8e8", { emissive: "#2a4a6a" }),
      -4.5 + i * 1.5, 0.012, 0.9 - (i % 2) * 2.2, 24); pud.castShadow = false; umbrella.add(pud);
  }
  for (const tx of [-5.5, -3.8, 4.2, 5.8]) {
    umbrella.add(cyl(0.09, 0.13, 1.6, lam("#5a4632"), tx, 0.8, -3.6, 12));
    const can = sph(0.95, lam("#3a7a4a"), tx, 2.2, -3.6); can.scale.set(1, 0.85, 1); umbrella.add(can);
    umbrella.add(sph(0.65, lam("#4a9a5a"), tx + 0.55, 2.6, -3.5));
  }
  const clouds: THREE.Group[] = [];
  for (let i = 0; i < 19; i++) {
    const cl = new THREE.Group();
    const cm = lam(i % 2 ? "#8a9ab2" : "#9db0c6");
    const c1 = sph(0.42, cm); c1.scale.set(1.35, 0.72, 0.9);
    const c2 = sph(0.32, cm, 0.38, 0.10, 0); c2.scale.set(1.2, 0.75, 0.9);
    const c3 = sph(0.30, cm, -0.38, 0.08, 0); c3.scale.set(1.2, 0.75, 0.9);
    cl.add(c1, c2, c3);
    const tag = textPlane(`${i + 1}`, 0.30, 0.30, "#ffffff", "#1a4a7a"); tag.position.set(0, -0.05, 0.42); cl.add(tag);
    const col = i % 7, row = Math.floor(i / 7);
    cl.position.set(-3.6 + col * 1.2, 4.35 - row * 0.62, -2.6 - row * 0.5);
    clouds.push(cl); umbrella.add(cl);
  }
  const canopy = new THREE.Group(); umbrella.add(canopy);
  const dome = mesh(new THREE.SphereGeometry(1.55, 32, 14, 0, Math.PI * 2, 0, Math.PI * 0.42),
    lam("#d81f3a", { side: THREE.DoubleSide }), 0, 2.02, 0);
  dome.scale.set(1, 0.62, 1); canopy.add(dome);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    canopy.add(tube([[0, 2.95, 0], [Math.cos(a) * 0.85, 2.78, Math.sin(a) * 0.85],
      [Math.cos(a) * 1.52, 2.42, Math.sin(a) * 1.52]], 0.020, lam("#2e3440")));
    canopy.add(sph(0.035, glass("#cfeaff", 0.8), Math.cos(a) * 1.45, 2.38, Math.sin(a) * 1.45));
  }
  canopy.add(cyl(0.028, 0.028, 2.15, lam("#2e3440"), 0, 1.85, 0, 12));
  const jHandle = mesh(new THREE.TorusGeometry(0.14, 0.028, 10, 20, Math.PI), lam("#2e3440"), 0.14, 0.82, 0);
  jHandle.rotation.z = Math.PI; canopy.add(jHandle);
  canopy.add(sph(0.05, lam("#e8b830"), 0, 3.02, 0));
  const rain = new THREE.Group(); umbrella.add(rain);
  const rainM = basic("#bfe2ff", { transparent: true, opacity: 0.75 });
  for (let i = 0; i < 130; i++) {
    const a = i * 2.399, rr = 1.75 + (i % 17) * 0.22;
    const drop = box(0.016, 0.34, 0.016, rainM, Math.cos(a) * rr, 0.4 + (i % 23) * 0.17, Math.sin(a) * rr * 0.8 - 0.4);
    drop.castShadow = false; drop.rotation.z = 0.16; rain.add(drop);
  }

  return { lab, hospital, blood, umbrella, heroVial, labelVenom, labelMedicine, skull, redX,
    counter202, counter654, mapBoard, tanks, cabinetDoor, screenY, cocktail, mice, icon13, icon6, mon, hSign,
    shieldY, mamba, cobra, king, viper, antibodies, toxinKeys, toxinDots, vessel, nerve, nerveGlow,
    rain, clouds, canopy, monitorLine, calendar, pending, bloodVial, shelfGroup, tankSign };
}
