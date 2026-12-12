// ship-two-centuries — dunia 3D volumetrik satu dunia koheren: dek kapal uap
// SS Warrimoo 1892 (345 ft passenger/refrigerated liner, dari SCRIPT/sources.md;
// ref-photos/ kosong saat dibangun) di Pasifik malam berbintang -> fajar hangat.
// Hull lengkung bow/stern, superstructure putih, funnel buff/hitam + asap,
// 2 mast + rigging, lifeboats di davit, portholes menyala, dek kayu planks,
// railing, bridge + wheel + engine telegraph, cargo hatch, ventilator cowl,
// chart/globe equator+date line, kalender 3D taunt 31 DEC 1899 / 1 JAN 1900,
// sextant kuningan, arsip koran 1942 + stamp UNPROVEN. Prop volumetrik PBR
// (MeshStandardMaterial), bukan kartu (kecuali papan teks diegetik berbingkai
// + halaman kertas tipis). Legenda jujur: papan/stamp = tale/unproven.
import * as THREE from "three";
import { rep, planksHD, water } from "./paint";

const std = (color: string, o: Partial<THREE.MeshStandardMaterialParameters> = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.82, metalness: 0.0, ...o });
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
const cone = (r: number, h: number, mat: THREE.Material, x = 0, y = 0, z = 0, seg = 20) =>
  mesh(new THREE.ConeGeometry(r, h, seg), mat, x, y, z);
const tube = (pts: [number, number, number][], r: number, mat: THREE.Material) => {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
  return mesh(new THREE.TubeGeometry(curve, 24, r, 8, false), mat);
};
const rng = (seed: number) => { let s = seed; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; };

export function textPlane(text: string, w: number, h: number, bg = "#ffffff", fg = "#1a2433",
  sub = "", accent = "#c02020"): THREE.Mesh {
  const cv = document.createElement("canvas"); cv.width = 512; cv.height = Math.round(512 * h / w);
  const g = cv.getContext("2d")!;
  g.fillStyle = bg; g.fillRect(0, 0, cv.width, cv.height);
  g.fillStyle = accent; g.fillRect(0, 0, cv.width, cv.height * 0.14);
  g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle";
  const lines = text.split("\n");
  const fs = Math.min(cv.width / (Math.max(...lines.map((l) => l.length)) * 0.62), cv.height / (lines.length + (sub ? 1.4 : 0.6)));
  g.font = `900 ${fs}px Arial, sans-serif`;
  lines.forEach((l, i) => g.fillText(l, cv.width / 2, cv.height * (sub ? 0.42 : 0.55) + (i - (lines.length - 1) / 2) * fs * 1.08));
  if (sub) { g.font = `700 ${fs * 0.42}px Arial, sans-serif`; g.fillStyle = accent; g.fillText(sub, cv.width / 2, cv.height * 0.82); }
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex }));
  m.castShadow = false; return m;
}
function board(text: string, w: number, h: number, bg: string, fg: string, sub = "", accent = "#c02020"): THREE.Group {
  const grp = new THREE.Group();
  grp.add(box(w + 0.12, h + 0.12, 0.08, std("#5a3d24", { roughness: 0.9 }), 0, 0, -0.05));
  const p = textPlane(text, w, h, bg, fg, sub, accent); p.position.z = 0.01; grp.add(p);
  for (const sx of [-1, 1]) grp.add(cyl(0.035, 0.045, 1.1, std("#4a3421"), sx * w * 0.38, -h / 2 - 0.5, -0.05, 10));
  return grp;
}
function makeTable(w: number): THREE.Group {
  const t = new THREE.Group(); const wood = std("#6a4a2c", { roughness: 0.9 });
  t.add(box(w, 0.09, 0.95, wood, 0, 0.92, 0));
  for (const sx of [-1, 1]) for (const sz of [-1, 1])
    t.add(box(0.09, 0.92, 0.09, wood, sx * (w / 2 - 0.12), 0.46, sz * 0.38));
  t.add(box(w - 0.2, 0.16, 0.8, std("#5a3d24"), 0, 0.74, 0));
  return t;
}
function makeSextant(): THREE.Group {
  const g = new THREE.Group();
  const brass = std("#3a3f46", { roughness: 0.4, metalness: 0.75 });
  const dark = std("#2a2118", { roughness: 0.6 });
  const arc = mesh(new THREE.TorusGeometry(0.21, 0.022, 8, 24, Math.PI * 0.62), brass, 0, 0, 0);
  arc.rotation.z = Math.PI * 0.72; g.add(arc);
  for (const a of [0.35, 1.15]) {
    const arm = cyl(0.016, 0.016, 0.24, brass, Math.cos(a + 1.9) * 0.1, Math.sin(a + 1.9) * 0.1 + 0.08, 0, 8);
    arm.rotation.z = a + 1.9 - Math.PI / 2; g.add(arm);
  }
  const scope = cyl(0.028, 0.036, 0.3, dark, 0.02, 0.1, 0.05, 12);
  scope.rotation.z = Math.PI / 2 - 0.25; g.add(scope);
  g.add(cyl(0.045, 0.045, 0.05, brass, 0.16, 0.14, 0.05, 12));
  const handle = cyl(0.024, 0.028, 0.17, std("#5a3d24"), -0.05, -0.16, 0, 10);
  handle.rotation.z = 0.35; g.add(handle);
  const mirror = box(0.07, 0.1, 0.012, std("#cfe4f2", { roughness: 0.12, metalness: 0.85 }), -0.1, 0.16, 0.02);
  mirror.rotation.z = 0.4; g.add(mirror);
  return g;
}
function chartTex(): THREE.CanvasTexture {
  const cv = document.createElement("canvas"); cv.width = 1024; cv.height = 640;
  const g = cv.getContext("2d")!;
  g.fillStyle = "#e9dcba"; g.fillRect(0, 0, 1024, 640);
  g.fillStyle = "#bcd6e8"; g.fillRect(30, 30, 964, 580);
  const R = rng(1899);
  g.fillStyle = "#8fbf7a";
  const blob = (cx: number, cy: number, r: number) => { g.beginPath(); for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, rr = r * (0.65 + R() * 0.55); const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr * 0.75; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath(); g.fill(); };
  blob(150, 190, 120); blob(190, 400, 85); blob(880, 480, 110); blob(830, 180, 70);
  g.strokeStyle = "rgba(90,120,150,0.5)"; g.lineWidth = 2;
  for (let i = 1; i < 8; i++) { g.beginPath(); g.moveTo(30 + i * 120, 30); g.lineTo(30 + i * 120, 610); g.stroke(); g.beginPath(); g.moveTo(30, 30 + i * 72); g.lineTo(994, 30 + i * 72); g.stroke(); }
  g.strokeStyle = "#c02020"; g.lineWidth = 9; g.beginPath(); g.moveTo(30, 330); g.lineTo(994, 330); g.stroke();
  g.strokeStyle = "#1a4a9a"; g.beginPath(); g.moveTo(560, 30); g.lineTo(600, 150); g.lineTo(530, 250); g.lineTo(560, 330); g.lineTo(620, 440); g.lineTo(545, 540); g.lineTo(575, 610); g.stroke();
  g.strokeStyle = "#f2a81c"; g.lineWidth = 12; g.beginPath(); g.arc(560, 330, 52, 0, Math.PI * 2); g.stroke();
  g.fillStyle = "#1a2433"; g.font = "900 40px Arial"; g.textAlign = "center";
  g.fillText("EQUATOR", 300, 305); g.save(); g.translate(600, 180); g.rotate(Math.PI / 2); g.fillText("DATE LINE", 0, 0); g.restore();
  g.strokeStyle = "#7a2a8a"; g.lineWidth = 6; g.setLineDash([18, 14]);
  g.beginPath(); g.moveTo(215, 150); g.quadraticCurveTo(560, 330, 845, 470); g.stroke(); g.setLineDash([]);
  const pin = (x: number, y: number, label: string) => { g.fillStyle = "#c02020"; g.beginPath(); g.arc(x, y, 17, 0, Math.PI * 2); g.fill(); g.fillStyle = "#ffffff"; g.beginPath(); g.arc(x, y, 7, 0, Math.PI * 2); g.fill(); g.fillStyle = "#1a2433"; g.font = "900 34px Arial"; g.fillText(label, x, y - 32); };
  pin(215, 150, "VANCOUVER"); pin(845, 470, "SYDNEY");
  g.font = "900 44px Arial"; g.fillStyle = "#1a2433"; g.fillText("PACIFIC 1899", 512, 84);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return tex;
}
function globeTex(): THREE.CanvasTexture {
  const cv = document.createElement("canvas"); cv.width = 1024; cv.height = 512;
  const g = cv.getContext("2d")!;
  g.fillStyle = "#2a7fc4"; g.fillRect(0, 0, 1024, 512);
  const R = rng(1900); g.fillStyle = "#69b84e";
  for (let k = 0; k < 7; k++) { const cx = 90 + k * 140 + R() * 50, cy = 110 + R() * 290; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, rr = 45 + R() * 55; const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr * 0.7; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath(); g.fill(); }
  g.strokeStyle = "#c02020"; g.lineWidth = 8; g.beginPath(); g.moveTo(0, 256); g.lineTo(1024, 256); g.stroke();
  g.strokeStyle = "#ffd23e"; g.lineWidth = 8; g.beginPath(); g.moveTo(560, 0); g.lineTo(560, 512); g.stroke();
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return tex;
}
function newspaperTex(year: string, head: string): THREE.CanvasTexture {
  const cv = document.createElement("canvas"); cv.width = 640; cv.height = 800;
  const g = cv.getContext("2d")!;
  g.fillStyle = "#f2e9d2"; g.fillRect(0, 0, 640, 800);
  g.strokeStyle = "#3a2c18"; g.lineWidth = 6; g.strokeRect(18, 18, 604, 764);
  g.fillStyle = "#1a1410"; g.textAlign = "center";
  g.font = "900 54px Georgia, serif"; g.fillText("THE DAILY", 320, 92);
  g.font = "900 96px Georgia, serif"; g.fillText(year, 320, 196);
  g.font = "900 40px Georgia, serif"; g.fillText(head, 320, 272);
  const R = rng(1942); g.fillStyle = "rgba(40,32,24,0.75)";
  for (let col = 0; col < 3; col++) for (let i = 0; i < 22; i++)
    g.fillRect(52 + col * 196, 320 + i * 20, 150 + R() * 26, 8);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return tex;
}

export type ShipSet = {
  deck: THREE.Group; chart: THREE.Group; archive: THREE.Group;
  sea: THREE.Mesh; stars: THREE.Points; moon: THREE.Mesh; smoke: THREE.Mesh[];
  heroCal: THREE.Group; splitLine: THREE.Mesh; globe: THREE.Group;
  wheel: THREE.Group; telegraph: THREE.Group; telegraphLever: THREE.Group; clockHand: THREE.Mesh;
  sextants: THREE.Group[]; labels: THREE.Group; monSun: THREE.Group;
  news1942: THREE.Group; emptyNews: THREE.Group; logbook: THREE.Group;
  unproven: THREE.Group; paperPlane: THREE.Group; decades: THREE.Group;
  cal1901: THREE.Group; snow: THREE.Group; sunProp: THREE.Group;
  flag: THREE.Group; lampGlows: THREE.Mesh[]; bunting: THREE.Group;
  routeBoard: THREE.Group;
};

export function buildShip(root: THREE.Object3D): ShipSet {
  const R = rng(1321899);
  const deck = new THREE.Group(); root.add(deck);
  const iron = std("#23262b", { roughness: 0.45, metalness: 0.7 });
  const brass = std("#c9a13b", { roughness: 0.32, metalness: 0.8 });
  const whitePaint = std("#f4f1e8", { roughness: 0.62 });
  const darkWood = std("#4a3421", { roughness: 0.9 });

  const seaMat = new THREE.MeshStandardMaterial({ map: rep(water(), 30, 18), color: "#1e6aa8", roughness: 0.3, metalness: 0.05 });
  const seaGeo = new THREE.PlaneGeometry(320, 190, 80, 40);
  const sp = seaGeo.attributes.position;
  for (let i = 0; i < sp.count; i++) {
    const x = sp.getX(i), y = sp.getY(i);
    sp.setZ(i, 0.22 * Math.sin(x * 0.3 + y * 0.2) + 0.13 * Math.cos(x * 0.12 - y * 0.38));
  }
  seaGeo.computeVertexNormals();
  const sea = mesh(seaGeo, seaMat, 0, -3.45, -45);
  sea.rotation.x = -Math.PI / 2; sea.castShadow = false; deck.add(sea);
  for (let i = 0; i < 44; i++) {
    const near = i < 26;
    const foam = sph(0.3 + R() * 0.45, std("#eaf6fb", { roughness: 0.55 }),
      near ? -9 + i * 0.72 + R() * 0.4 : -26 + R() * 52, -3.25 + R() * 0.15, near ? 3.6 + R() * 0.9 : -8 - R() * 26);
    foam.scale.set(1.7, 0.26, 0.8); foam.castShadow = false; deck.add(foam);
  }
  for (let i = 0; i < 10; i++) {
    const w = sph(0.5 + i * 0.14, std("#dff2fa", { roughness: 0.6 }), -9.6 - i * 1.15, -3.3, -0.7 + (R() - 0.5) * (1 + i * 0.35));
    w.scale.set(1.8, 0.2, 0.9); w.castShadow = false; deck.add(w);
  }
  const starGeo = new THREE.BufferGeometry();
  const starPos = new Float32Array(700 * 3);
  for (let i = 0; i < 700; i++) {
    const a = (R() - 0.5) * Math.PI * 1.5, e = 0.12 + R() * 1.25, r = 260;
    starPos[i * 3] = Math.sin(a) * Math.cos(e) * r;
    starPos[i * 3 + 1] = Math.sin(e) * r;
    starPos[i * 3 + 2] = -Math.cos(a) * Math.cos(e) * r;
  }
  starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
  const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: "#ffffff", size: 1.6, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.95 }));
  stars.frustumCulled = false; deck.add(stars);
  const moon = sph(7, std("#f6eed2", { emissive: "#8a7a4a", roughness: 0.9 }), -52, 58, -190);
  moon.castShadow = false; deck.add(moon);
  for (let i = 0; i < 8; i++) {
    const cloud = new THREE.Group(); const cm = std("#e8ecf4", { roughness: 1 });
    for (let k = 0; k < 4; k++) {
      const puff = sph(1.4 + R() * 1.6, cm, k * 1.9 - 2.8, R() * 0.6, R() * 0.9);
      puff.scale.y = 0.52; puff.castShadow = false; cloud.add(puff);
    }
    cloud.position.set(-34 + i * 9.5 + R() * 4, 15 + R() * 6, -42 - R() * 26);
    deck.add(cloud);
  }

  const hullMat = std("#1c2126", { roughness: 0.55, metalness: 0.25 });
  const hull = sph(1, hullMat, 0, -2.05, -0.75); hull.scale.set(8.7, 2.15, 3.85); deck.add(hull);
  const hullRed = sph(1, std("#8a2a22", { roughness: 0.7 }), 0, -3.15, -0.75); hullRed.scale.set(8.3, 1.35, 3.6); deck.add(hullRed);
  const bow = cone(1.55, 3.6, hullMat, 9.15, -1.15, -0.75, 20);
  bow.rotation.z = -Math.PI / 2.15; bow.scale.z = 0.78; deck.add(bow);
  const stern = sph(1, hullMat, -8.35, -1.35, -0.75); stern.scale.set(1.7, 1.75, 3.1); deck.add(stern);
  deck.add(box(16.9, 0.34, 7.35, std("#e8e2d2", { roughness: 0.7 }), 0, -0.32, -0.75));
  const portMat = std("#ffd98a", { emissive: "#a87414", roughness: 0.3 });
  for (let i = 0; i < 13; i++) {
    const p = cyl(0.13, 0.13, 0.07, portMat, -6.6 + i * 1.1, -1.25, 2.83 - Math.abs(i - 6) * 0.055, 14);
    p.rotation.x = Math.PI / 2; deck.add(p);
    deck.add(mesh(new THREE.TorusGeometry(0.14, 0.028, 8, 18), brass, p.position.x, -1.25, p.position.z + 0.03));
  }
  const deckMat = new THREE.MeshStandardMaterial({ map: rep(planksHD(), 7, 3), color: "#cfa06a", roughness: 0.88 });
  deck.add(box(17.2, 0.3, 7.5, deckMat, 0, -0.15, -0.75));
  const railMat = std("#2e3a44", { roughness: 0.5, metalness: 0.55 });
  for (const rz of [2.85, -4.35]) {
    const len = 16.6;
    for (let i = 0; i <= 22; i++) deck.add(cyl(0.028, 0.028, 0.78, railMat, -len / 2 + i * len / 22, 0.39, rz, 8));
    for (const ry of [0.78, 0.48]) {
      const rail = cyl(0.035, 0.035, len, darkWood, 0, ry, rz, 10);
      rail.rotation.z = Math.PI / 2; deck.add(rail);
    }
    deck.add(box(len, 0.3, 0.09, hullMat, 0, 0.15, rz + (rz > 0 ? 0.12 : -0.12)));
  }
  const sup = new THREE.Group(); deck.add(sup);
  sup.add(box(5.6, 2.15, 1.9, whitePaint, 0, 1.08, -3.05));
  sup.add(box(5.9, 0.22, 2.15, darkWood, 0, 2.26, -3.05));
  sup.add(box(3.9, 1.15, 1.8, whitePaint, 0, 2.95, -3.05));
  sup.add(box(4.2, 0.2, 2.05, darkWood, 0, 3.62, -3.05));
  for (let i = 0; i < 7; i++)
    sup.add(box(0.44, 0.52, 0.06, std(i % 2 ? "#ffd98a" : "#9fd4e8", { emissive: i % 2 ? "#8a5f10" : "#2a4a5a", roughness: 0.25 }), -1.62 + i * 0.54, 3.08, -2.12));
  for (let i = 0; i < 9; i++) {
    const p = cyl(0.11, 0.11, 0.06, portMat, -2.35 + i * 0.59, 1.45, -2.08, 14);
    p.rotation.x = Math.PI / 2; sup.add(p);
  }
  for (const dx of [-1.9, 1.9]) {
    sup.add(box(0.62, 1.5, 0.08, std("#5a3d24"), dx, 0.78, -2.08));
    sup.add(sph(0.05, brass, dx + 0.2, 0.82, -2.02));
  }
  const nameBoard = textPlane("WARRIMOO", 2.5, 0.42, "#1c2a3a", "#ffd98a", "", "#c9a13b");
  nameBoard.position.set(0, 1.98, -2.07); sup.add(nameBoard);
  const clock = cyl(0.3, 0.3, 0.08, whitePaint, 0, 2.62, -2.1, 24); clock.rotation.x = Math.PI / 2; sup.add(clock);
  sup.add(mesh(new THREE.TorusGeometry(0.3, 0.035, 8, 24), brass, 0, 2.62, -2.05));
  const clockHand = box(0.045, 0.26, 0.03, iron, 0, 2.72, -2.04); sup.add(clockHand);
  const funnel = new THREE.Group(); funnel.position.set(0, 3.7, -3.35); deck.add(funnel);
  funnel.add(cyl(0.5, 0.6, 3.0, std("#23262b", { roughness: 0.55, metalness: 0.3 }), 0, 1.5, 0, 24)); funnel.rotation.z = 0.035;
  funnel.add(cyl(0.52, 0.52, 0.6, std("#14171b", { roughness: 0.5 }), 0, 2.75, 0, 24));
  funnel.add(cyl(0.68, 0.74, 0.3, iron, 0, 0.12, 0, 24));
  const smoke: THREE.Mesh[] = [];
  for (let i = 0; i < 7; i++) {
    const puff = sph(0.42, std("#4a4d52", { roughness: 1, transparent: true, opacity: 0.8 }), 0, 6.7, -3.35);
    puff.castShadow = false; deck.add(puff); smoke.push(puff);
  }
  const flag = new THREE.Group();
  for (const [mx, mh] of [[5.7, 8.4], [-1.15, 7.9], [-6.9, 6.5]] as [number, number][]) {
    deck.add(cyl(0.07, 0.15, mh, darkWood, mx, mh / 2, -2.3, 12));
    for (const [yy, ww] of [[5.1, 3.4], [6.5, 2.7]] as [number, number][]) {
      const yard = cyl(0.04, 0.04, ww, darkWood, mx, yy, -2.3, 8);
      yard.rotation.z = Math.PI / 2; deck.add(yard);
    }
    deck.add(cyl(0.34, 0.26, 0.5, darkWood, mx, 5.85, -2.3, 12));
    const rig = std("#2a2118", { roughness: 0.9 });
    deck.add(tube([[mx, mh - 0.1, -2.3], [mx > 0 ? 9.3 : -8.9, 0.4, -0.8]], 0.016, rig));
    deck.add(tube([[mx, mh - 0.1, -2.3], [0, 6.6, -3.35]], 0.016, rig));
    deck.add(tube([[mx, 6.5, -2.3], [mx + (mx > 0 ? 2.2 : -2.2), 0.1, 1.8]], 0.014, rig));
    deck.add(tube([[mx, 6.5, -2.3], [mx + (mx > 0 ? -2.2 : 2.2), 0.1, 1.8]], 0.014, rig));
    deck.add(tube([[mx, 5.1, -2.3], [mx + 1.6, 0.1, -4.2]], 0.014, rig));
    deck.add(tube([[mx, 5.1, -2.3], [mx - 1.6, 0.1, -4.2]], 0.014, rig));
  }
  for (const [dx, dz] of [[-1.5, 0.9], [1.5, 0.9], [-1.5, -0.9], [1.5, -0.9]] as [number, number][]) {
    // derrick booms menyilang V besar di fore mast (ref 01)
    deck.add(tube([[5.7, 0.25, -2.3], [5.7 + dx, 3.9, -2.3 + dz]], 0.055, darkWood));
    deck.add(tube([[5.7 + dx, 3.9, -2.3 + dz], [5.7, 6.2, -2.3]], 0.014, std("#2a2118")));
  }
  // anchor hawse besar sisi haluan tegak + jangkar (ref 01)
  const hawse = mesh(new THREE.TorusGeometry(0.24, 0.07, 10, 20), iron, 8.35, -0.8, 1.72);
  hawse.rotation.y = 0.5; deck.add(hawse);
  deck.add(cyl(0.05, 0.05, 0.85, iron, 8.5, -1.25, 1.78, 10));
  const fluke = cone(0.22, 0.5, iron, 8.5, -1.72, 1.78, 4); fluke.rotation.x = Math.PI; deck.add(fluke);
  deck.add(cyl(0.03, 0.045, 2.2, darkWood, 8.75, 1.0, -0.75, 8)); // jack staff haluan
  deck.add(box(0.72, 0.42, 0.03, std("#1a2a6b", { roughness: 0.95 }), 8.42, 1.85, -0.75));
  const ensign = new THREE.Group(); ensign.position.set(-8.55, 2.1, -0.75); deck.add(ensign);
  ensign.add(cyl(0.035, 0.05, 2.6, darkWood, 0, 0.6, 0, 8));
  flag.position.set(0, 1.55, 0); ensign.add(flag);
  flag.add(box(1.15, 0.62, 0.03, std("#b03a2e", { roughness: 0.95 }), -0.58, 0, 0));
  flag.add(box(0.5, 0.3, 0.04, std("#1a2a6b"), -0.9, 0.15, 0));
  for (const lx of [-4.95, -3.55, 3.55, 4.95]) {
    const boat = new THREE.Group(); boat.position.set(lx, 2.5, -2.15); deck.add(boat);
    const bh = sph(1, whitePaint, 0, 0, 0); bh.scale.set(1.18, 0.38, 0.48); boat.add(bh);
    boat.add(box(2.25, 0.12, 0.9, std("#e8e2d2", { roughness: 0.7 }), 0, 0.28, 0));
    boat.add(box(1.95, 0.08, 0.64, darkWood, 0, 0.32, 0));
    for (const sx of [-1, 1]) {
      deck.add(tube([[lx + sx * 1.02, 0.1, -2.15], [lx + sx * 1.02, 3.3, -2.15], [lx + sx * 0.85, 3.45, -2.15]], 0.04, iron));
      deck.add(tube([[lx + sx * 0.85, 3.45, -2.15], [lx + sx * 0.85, 2.85, -2.15]], 0.018, std("#2a2118")));
    }
  }
  for (const vx of [-4.35, -1.75, 1.75, 4.35]) {
    deck.add(cyl(0.17, 0.2, 1.25, whitePaint, vx, 0.62, -1.55, 14));
    const cowl = sph(0.3, std("#b03a2e", { roughness: 0.6 }), vx, 1.38, -1.45);
    cowl.scale.set(1, 0.9, 1.15); deck.add(cowl);
    const mouth = cyl(0.21, 0.24, 0.22, iron, vx, 1.34, -1.18, 14);
    mouth.rotation.x = Math.PI / 2.4; deck.add(mouth);
  }
  for (const hx of [-6.55, 6.55]) {
    deck.add(box(2.5, 0.65, 2.1, darkWood, hx, 0.33, -0.55));
    for (let i = 0; i < 5; i++) deck.add(box(2.56, 0.09, 0.3, std("#7a5a36", { roughness: 0.9 }), hx, 0.7, -1.35 + i * 0.4));
    deck.add(cyl(0.3, 0.3, 0.8, iron, hx + (hx > 0 ? -1.7 : 1.7), 0.4, -0.55, 14));
  }
  for (let i = 0; i < 12; i++) {
    const x = (i % 2 ? -1 : 1) * (3.1 + R() * 4.6), z = -0.4 + R() * 2.4;
    if (i % 3 === 0) deck.add(box(0.66, 0.66, 0.66, std("#9a6c3e", { roughness: 0.9 }), x, 0.33, z));
    else deck.add(cyl(0.3, 0.34, 0.78, std(i % 2 ? "#7a5230" : "#8a6238", { roughness: 0.9 }), x, 0.39, z, 14));
  }
  for (let i = 0; i < 5; i++) {
    const coil = mesh(new THREE.TorusGeometry(0.3, 0.085, 10, 24), std("#c2a878", { roughness: 1 }),
      (i % 2 ? -1 : 1) * (2.4 + R() * 4), 0.09, 0.9 + R() * 1.4);
    coil.rotation.x = Math.PI / 2; deck.add(coil);
  }
  const lampGlows: THREE.Mesh[] = [];
  for (const lx of [-3.1, 3.1]) {
    deck.add(cyl(0.045, 0.06, 2.5, iron, lx, 1.25, 0.65, 10));
    const lamp = sph(0.17, std("#ffe6b0", { emissive: "#c98f1a", roughness: 0.3 }), lx, 2.62, 0.65);
    deck.add(lamp); lampGlows.push(lamp);
    deck.add(cone(0.27, 0.24, iron, lx, 2.86, 0.65, 12));
  }
  const wheel = new THREE.Group(); wheel.position.set(-0.18, 0, -0.42); deck.add(wheel);
  wheel.add(box(0.34, 0.95, 0.3, darkWood, 0, 0.48, -0.08));
  const wheelRing = new THREE.Group(); wheelRing.position.set(0, 1.12, 0.06); wheel.add(wheelRing);
  wheelRing.add(mesh(new THREE.TorusGeometry(0.42, 0.04, 10, 28), darkWood, 0, 0, 0));
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2;
    const spoke = cyl(0.022, 0.022, 1.02, darkWood, 0, 0, 0, 8);
    spoke.rotation.z = a; wheelRing.add(spoke);
    wheelRing.add(sph(0.045, brass, Math.cos(a + Math.PI / 2) * 0.51, Math.sin(a + Math.PI / 2) * 0.51, 0));
  }
  const hub = cyl(0.09, 0.09, 0.14, brass, 0, 0, 0, 12); hub.rotation.x = Math.PI / 2; wheelRing.add(hub);
  wheel.userData.ring = wheelRing;
  const telegraph = new THREE.Group(); telegraph.position.set(0.62, 0, -0.5); deck.add(telegraph);
  telegraph.add(cyl(0.09, 0.14, 0.95, brass, 0, 0.48, 0, 14));
  const dial = cyl(0.3, 0.3, 0.09, whitePaint, 0, 1.18, 0, 24); dial.rotation.x = Math.PI / 2; telegraph.add(dial);
  telegraph.add(mesh(new THREE.TorusGeometry(0.3, 0.035, 8, 24), brass, 0, 1.18, 0.05));
  const teleFace = textPlane("FULL\nAHEAD", 0.42, 0.42, "#fdf8ea", "#1a2433", "", "#c02020");
  teleFace.position.set(0, 1.18, 0.06); telegraph.add(teleFace);
  const telegraphLever = new THREE.Group(); telegraphLever.position.set(0, 1.18, 0.1); telegraph.add(telegraphLever);
  telegraphLever.add(cyl(0.025, 0.025, 0.44, iron, 0, 0.2, 0, 8));
  telegraphLever.add(sph(0.06, std("#b03a2e"), 0, 0.44, 0));

  const heroCal = new THREE.Group(); deck.add(heroCal);
  const cal1899 = board("31 DEC\n1899", 0.76, 0.72, "#dbe8f6", "#1a2a4a", "NORTH - WINTER", "#1a4a9a");
  cal1899.position.set(-0.60, 2.06, -1.58); cal1899.rotation.y = 0.14; heroCal.add(cal1899);
  const cal1900 = board("1 JAN\n1900", 0.76, 0.72, "#fff0d2", "#4a2a10", "SOUTH - SUMMER", "#e86a1c");
  cal1900.position.set(0.60, 2.06, -1.58); cal1900.rotation.y = -0.14; heroCal.add(cal1900);
  const splitLine = box(0.09, 0.035, 3.1, std("#ffd23e", { emissive: "#9a6a08", roughness: 0.4 }), 0, 0.02, -0.25);
  deck.add(splitLine);
  heroCal.add(box(0.035, 2.5, 0.035, std("#ffe98a", { emissive: "#b98a10", roughness: 0.4, transparent: true, opacity: 0.75 }), 0, 1.25, -1.72));
  const labels = new THREE.Group(); deck.add(labels);
  ["2 DAYS", "2 MONTHS", "2 SEASONS", "2 YEARS"].forEach((t, i) => {
    const b = board(t, 0.7, 0.4, i % 2 ? "#fff0d2" : "#dbe8f6", "#1a2433", "", i % 2 ? "#e86a1c" : "#1a4a9a");
    b.position.set(-1.08 + i * 0.72, 3.12, -1.55); labels.add(b);
  });
  const monSun = new THREE.Group(); deck.add(monSun);
  for (const [t, x, bg] of [["MONDAY", -0.52, "#fff0d2"], ["SUNDAY", 0.52, "#dbe8f6"]] as [string, number, string][]) {
    const p = textPlane(t, 0.95, 0.5, bg, "#1a2433", "", "#c02020");
    p.rotation.x = -Math.PI / 2 + 0.35; p.position.set(x, 0.06, 1.15); monSun.add(p);
    monSun.add(box(1.0, 0.05, 0.55, darkWood, x, 0.025, 1.15));
  }
  const sunProp = new THREE.Group(); sunProp.position.set(2.75, 3.35, -2.4); deck.add(sunProp);
  sunProp.add(sph(0.42, std("#ffd23e", { emissive: "#b98a10", roughness: 0.4 }), 0, 0, 0));
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2;
    const ray = cone(0.11, 0.42, std("#f2a81c", { emissive: "#8a5a08" }), Math.cos(a) * 0.62, Math.sin(a) * 0.62, 0, 8);
    ray.rotation.z = a - Math.PI / 2; sunProp.add(ray);
  }
  const snow = new THREE.Group(); deck.add(snow);
  for (let i = 0; i < 60; i++) {
    const fl = sph(0.035 + R() * 0.03, std("#ffffff", { roughness: 0.6 }), -3.4 + R() * 3.2, 0.4 + R() * 3.2, -1.9 + R() * 2.4);
    fl.castShadow = false; snow.add(fl);
  }
  const decades = new THREE.Group(); deck.add(decades);
  ["1900", "1920", "1940"].forEach((t, i) => {
    const b = board(t, 0.86, 0.56, "#f6ecd4", "#3a2c18", "", "#7a2a8a");
    b.position.set(-1.35 + i * 1.35, 2.65, -2.05); decades.add(b);
  });
  const paperPlane = new THREE.Group(); deck.add(paperPlane);
  const ppBody = cone(0.16, 0.62, std("#fdf8ea", { roughness: 0.9 }), 0, 0, 0, 4);
  ppBody.rotation.z = -Math.PI / 2; ppBody.scale.set(1, 1, 0.32); paperPlane.add(ppBody);
  const ppWing = box(0.4, 0.02, 0.44, std("#f2e9d2", { roughness: 0.9 }), -0.08, 0.03, 0);
  ppWing.rotation.x = 0.5; paperPlane.add(ppWing);
  const cal1901 = board("1901", 0.76, 0.72, "#eaf7e2", "#1a3a1a", "20TH CENTURY", "#2a8a5a");
  cal1901.position.set(0.60, 2.06, -1.58); cal1901.rotation.y = -0.14; deck.add(cal1901);
  const bunting = new THREE.Group(); deck.add(bunting);
  const buntCols = ["#c02020", "#ffffff", "#1a4a9a", "#f2a81c"];
  for (let i = 0; i < 13; i++) {
    const tri = cone(0.15, 0.4, std(buntCols[i % 4], { roughness: 0.95 }), -3.1 + i * 0.52, 3.55 - 0.35 * Math.sin((i / 12) * Math.PI), -1.95, 3);
    tri.rotation.x = Math.PI; tri.scale.z = 0.18; bunting.add(tri);
  }
  bunting.add(tube([[-3.1, 3.78, -1.95], [0, 3.32, -1.95], [3.1, 3.78, -1.95]], 0.016, std("#3a2c18")));
  const sextants: THREE.Group[] = [];
  for (let i = 0; i < 5; i++) { const sx = makeSextant(); deck.add(sx); sextants.push(sx); }

  const chart = new THREE.Group(); root.add(chart);
  const chartTable = makeTable(2.9); chartTable.position.set(0, 0, -1.3); chart.add(chartTable);
  const chartBoard = new THREE.Group(); chartBoard.position.set(0, 2.2, -1.92); chart.add(chartBoard);
  chartBoard.add(box(3.6, 2.3, 0.09, darkWood, 0, 0, -0.05));
  const chartFace = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.12),
    new THREE.MeshBasicMaterial({ map: chartTex() }));
  chartFace.position.z = 0.01; chartBoard.add(chartFace);
  chartBoard.add(mesh(new THREE.TorusGeometry(0.3, 0.035, 10, 28), std("#ffd23e", { emissive: "#9a6a08" }), 0.36, -0.06, 0.06));
  const paper = box(1.7, 0.025, 0.78, std("#e9dcba", { roughness: 0.95 }), -0.35, 0.99, -1.3);
  paper.rotation.y = 0.08; chart.add(paper);
  chart.add(box(1.1, 0.03, 0.09, brass, -0.3, 1.03, -1.22));
  chart.add(cyl(0.14, 0.14, 0.05, brass, 0.55, 1.0, -1.45, 18));
  const globe = new THREE.Group(); globe.position.set(1.12, 0, -1.35); chart.add(globe);
  globe.add(cyl(0.2, 0.26, 0.1, darkWood, 0, 1.02, 0, 16));
  globe.add(cyl(0.035, 0.035, 0.5, brass, 0, 1.3, 0, 10));
  const globeBall = new THREE.Group(); globeBall.position.y = 1.72; globeBall.rotation.z = 0.41; globe.add(globeBall);
  globeBall.add(mesh(new THREE.SphereGeometry(0.44, 36, 24),
    new THREE.MeshStandardMaterial({ map: globeTex(), roughness: 0.55 }), 0, 0, 0));
  const eqRing = mesh(new THREE.TorusGeometry(0.455, 0.016, 8, 40), std("#c02020", { emissive: "#6a0d0d" }), 0, 0, 0);
  eqRing.rotation.x = Math.PI / 2; globeBall.add(eqRing);
  const dlRing = mesh(new THREE.TorusGeometry(0.455, 0.016, 8, 40), std("#ffd23e", { emissive: "#9a6a08" }), 0, 0, 0);
  dlRing.rotation.y = 0.6; globeBall.add(dlRing);
  globe.userData.ball = globeBall;
  const routeBoard = board("VANCOUVER\n-> SYDNEY", 1.5, 0.95, "#e9dcba", "#1a2433", "NEW YEAR'S EVE 1899", "#7a2a8a");
  routeBoard.position.set(-1.95, 2.05, -1.85); routeBoard.rotation.y = 0.2; chart.add(routeBoard);

  const archive = new THREE.Group(); root.add(archive);
  for (let i = 0; i < 3; i++) {
    archive.add(box(1.7, 2.9, 0.45, std("#5a3d24", { roughness: 0.9 }), -2.7 + i * 2.7, 1.45, -2.02));
    for (let r2 = 0; r2 < 3; r2++) for (let bIdx = 0; bIdx < 5; bIdx++)
      archive.add(box(0.26, 0.56, 0.32, std(["#7a3a2e", "#2a4a6a", "#3a6a4a", "#8a6a2a", "#5a3a6a"][(bIdx + r2 + i) % 5]),
        -3.25 + i * 2.7 + bIdx * 0.31, 0.72 + r2 * 0.82, -1.75));
  }
  const desk = makeTable(3.0); desk.position.set(0, 0, -1.35); archive.add(desk);
  for (let i = 0; i < 4; i++) {
    const stackH = 0.16 + i * 0.12;
    archive.add(box(0.62, stackH, 0.46, std(i % 2 ? "#e8dcc0" : "#f2e9d2", { roughness: 0.95 }),
      -1.25 + (i % 2) * 2.5, 0.97 + stackH / 2, -1.55 + Math.floor(i / 2) * 0.5));
  }
  const mkNews = (year: string, head: string): THREE.Group => {
    const g = new THREE.Group();
    g.add(box(1.06, 1.34, 0.035, std("#e8dcc0", { roughness: 0.95 }), 0, 0, 0));
    const face = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.28),
      new THREE.MeshBasicMaterial({ map: newspaperTex(year, head) }));
    face.position.z = 0.021; g.add(face);
    return g;
  };
  const news1942 = mkNews("1942", "SHIP IN TWO CENTURIES?");
  news1942.position.set(0.15, 2.0, -1.58); news1942.rotation.z = -0.04; archive.add(news1942);
  const emptyNews = board("NO REPORT\n?", 1.25, 1.05, "#f2e9d2", "#6a5a44", "1899-1900: NOTHING", "#8a7a5a");
  emptyNews.position.set(-0.15, 2.1, -1.55); archive.add(emptyNews);
  const logbook = new THREE.Group(); logbook.position.set(0, 1.0, -1.25); archive.add(logbook);
  for (const sx of [-1, 1]) {
    const page = box(0.62, 0.035, 0.46, std("#fdf8ea", { roughness: 0.95 }), sx * 0.3, 0.05, 0);
    page.rotation.z = sx * -0.1; logbook.add(page);
  }
  logbook.add(box(1.3, 0.05, 0.52, std("#3a2c4a", { roughness: 0.8 }), 0, 0.0, 0));
  const logFace = textPlane("SHIP'S LOG\n(blank)", 0.85, 0.34, "#fdf8ea", "#8a7a5a", "", "#3a2c4a");
  logFace.rotation.x = -Math.PI / 2 + 0.42; logFace.position.set(0, 0.14, 0.02); logbook.add(logFace);
  const unproven = new THREE.Group(); archive.add(unproven);
  const stampFace = textPlane("UNPROVEN", 1.7, 0.55, "#fdf8ea", "#c02020", "SNOPES", "#c02020");
  stampFace.rotation.z = -0.16; unproven.add(stampFace);
  const stampBack = box(1.78, 0.63, 0.04, std("#c02020", { roughness: 0.7 }), 0, 0, -0.035);
  stampBack.rotation.z = -0.16; unproven.add(stampBack);
  unproven.position.set(0.2, 1.85, -1.42);
  archive.add(mesh(new THREE.TorusGeometry(0.42, 0.028, 8, 32), std("#c02020", { emissive: "#6a0d0d", transparent: true, opacity: 0.85 }), -1.7, 2.3, -1.65));
  const uncLabel = textPlane("± ? MILES", 0.95, 0.34, "#fdf8ea", "#c02020", "", "#c02020");
  uncLabel.position.set(-1.7, 1.7, -1.65); archive.add(uncLabel);

  return {
    deck, chart, archive, sea, stars, moon, smoke, heroCal, splitLine, globe,
    wheel, telegraph, telegraphLever, clockHand, sextants, labels, monSun,
    news1942, emptyNews, logbook, unproven, paperPlane, decades,
    cal1901, snow, sunProp, flag, lampGlows, bunting, routeBoard,
  };
}
