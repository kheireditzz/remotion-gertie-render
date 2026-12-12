// arunima-everest — dunia 3D volumetrik: Everest + basecamp tenda dome + kereta
// India biru + ruang RS terang (4 setup redress satu panggung salju koheren),
// bendera India tricolour, prostetik karbon hero, papan diegetik. Ref: ref-photos/.
import * as THREE from "three";
const std = (color: string, o: Partial<THREE.MeshStandardMaterialParameters> = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0.0, ...o });
function mesh(geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0): THREE.Mesh {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true; return m;
}
const box = (w: number, h: number, d: number, mat: THREE.Material, x = 0, y = 0, z = 0) =>
  mesh(new THREE.BoxGeometry(w, h, d), mat, x, y, z);
const cyl = (r0: number, r1: number, h: number, mat: THREE.Material, x = 0, y = 0, z = 0, seg = 20) =>
  mesh(new THREE.CylinderGeometry(r0, r1, h, seg), mat, x, y, z);
const sph = (r: number, mat: THREE.Material, x = 0, y = 0, z = 0) =>
  mesh(new THREE.SphereGeometry(r, 28, 20), mat, x, y, z);
const cone = (r: number, h: number, mat: THREE.Material, x = 0, y = 0, z = 0, seg = 16) =>
  mesh(new THREE.ConeGeometry(r, h, seg), mat, x, y, z);
const tube = (pts: [number, number, number][], r: number, mat: THREE.Material) => {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
  return mesh(new THREE.TubeGeometry(curve, 28, r, 10, false), mat);
};
const rng = (seed: number) => { let s = seed; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; };
const ell = (r: number, mat: THREE.Material, x: number, y: number, z: number, sx: number, sy: number, sz: number) => {
  const m = sph(r, mat, x, y, z); m.scale.set(sx, sy, sz); return m;
};
export function textPlane(text: string, w: number, h: number, bg = "#ffffff", fg = "#1a2a1a",
  sub = "", accent = "#c0392b"): THREE.Mesh {
  const cv = document.createElement("canvas"); cv.width = 640; cv.height = Math.round(640 * h / w);
  const g = cv.getContext("2d")!;
  g.fillStyle = bg; g.fillRect(0, 0, cv.width, cv.height);
  g.fillStyle = accent; g.fillRect(0, 0, cv.width, cv.height * 0.14);
  g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle";
  const lines = text.split("\n");
  const fs = Math.min(cv.width / (Math.max(...lines.map((l) => l.length)) * 0.74), cv.height / (lines.length + (sub ? 1.4 : 0.6)));
  g.font = `900 ${fs}px Arial, sans-serif`;
  lines.forEach((l, i) => g.fillText(l, cv.width / 2, cv.height * (sub ? 0.42 : 0.55) + (i - (lines.length - 1) / 2) * fs * 1.08));
  if (sub) { g.font = `700 ${fs * 0.34}px Arial, sans-serif`; g.fillStyle = accent; g.fillText(sub, cv.width / 2, cv.height * 0.82); }
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex }));
  m.castShadow = false; return m;
}
function board(text: string, w: number, h: number, bg: string, fg: string, sub = "", accent = "#c0392b"): THREE.Group {
  const grp = new THREE.Group();
  grp.add(box(w + 0.12, h + 0.12, 0.08, std("#5a3d24", { roughness: 0.9 }), 0, 0, -0.05));
  const p = textPlane(text, w, h, bg, fg, sub, accent); p.position.z = 0.01; grp.add(p);
  for (const sx of [-1, 1]) grp.add(cyl(0.035, 0.045, 1.0, std("#4a3421"), sx * w * 0.38, -h / 2 - 0.45, -0.05, 10));
  return grp;
}
function indiaFlag(w: number, h: number): THREE.Mesh {
  const cv = document.createElement("canvas"); cv.width = 512; cv.height = 342;
  const g = cv.getContext("2d")!;
  g.fillStyle = "#f4923f"; g.fillRect(0, 0, 512, 114);
  g.fillStyle = "#ffffff"; g.fillRect(0, 114, 512, 114);
  g.fillStyle = "#1a7a3a"; g.fillRect(0, 228, 512, 114);
  g.strokeStyle = "#1a2a8a"; g.lineWidth = 9;
  g.beginPath(); g.arc(256, 171, 48, 0, Math.PI * 2); g.stroke();
  g.lineWidth = 5;
  for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2;
    g.beginPath(); g.moveTo(256, 171); g.lineTo(256 + Math.cos(a) * 48, 171 + Math.sin(a) * 48); g.stroke(); }
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const geo = new THREE.PlaneGeometry(w, h, 24, 8);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) pos.setZ(i, Math.sin(pos.getX(i) * 5.5) * 0.055 * (pos.getX(i) / w + 0.5));
  geo.computeVertexNormals();
  return mesh(geo, new THREE.MeshStandardMaterial({ map: tex, side: THREE.DoubleSide, roughness: 0.7 }));
}
function tent(color: string, s = 1): THREE.Group {
  const g = new THREE.Group();
  const dome = mesh(new THREE.SphereGeometry(0.85, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2), std(color, { roughness: 0.65 }), 0, 0, 0);
  dome.scale.set(1.15, 0.82, 1.0); g.add(dome);
  g.add(box(0.52, 0.62, 0.06, std("#2a2e33"), 0, 0.31, 0.80));
  g.add(box(0.06, 0.62, 0.07, std("#f2f2f2"), 0, 0.31, 0.82));
  for (const a of [0.6, 2.2, 3.8, 5.4])
    g.add(tube([[Math.cos(a) * 0.8, 0.55, Math.sin(a) * 0.75], [Math.cos(a) * 1.35, 0.02, Math.sin(a) * 1.25]], 0.014, std("#e8e8e8")));
  g.scale.setScalar(s); return g;
}
function peak(x: number, z: number, h: number, r: number, rock: string, snow: string): THREE.Group {
  const g = new THREE.Group(); g.position.set(x, 0, z);
  const body = cone(r, h, std(rock, { roughness: 0.95, flatShading: true }), 0, h / 2, 0, 7);
  body.rotation.y = 0.4; g.add(body);
  const cap = cone(r * 0.46, h * 0.46, std(snow, { roughness: 0.55, flatShading: true }), 0, h * 0.77, 0, 7);
  cap.rotation.y = 0.4; g.add(cap);
  for (let i = 0; i < 5; i++) {
    const rib = cone(r * 0.20, h * 0.55, std(snow, { roughness: 0.6, flatShading: true }),
      Math.cos(i * 1.35) * r * 0.42, h * 0.42, Math.sin(i * 1.35) * r * 0.42, 5);
    g.add(rib);
  }
  return g;
}
export type JungleSet = {
  flag: THREE.Group; flagCloth: THREE.Mesh; prosthetic: THREE.Group; train: THREE.Group;
  hospital: THREE.Group; boards: Record<string, THREE.Group>; calTiles: THREE.Group[];
  seven: THREE.Group; medal: THREE.Group; volleyball: THREE.Group; oxygen: THREE.Group;
  snowfall: THREE.Group[]; stars: THREE.Points; moon: THREE.Mesh; lampGlows: THREE.Mesh[];
  bag: THREE.Group; rope: THREE.Group;
};
export type ShipSet = JungleSet;
export function buildJungle(root: THREE.Object3D): JungleSet {
  const R = rng(1382013);
  const snowMat = std("#eef4fb", { roughness: 0.6 });
  const ground = mesh(new THREE.CircleGeometry(30, 48), snowMat, 0, 0, -8);
  ground.rotation.x = -Math.PI / 2; ground.castShadow = false; root.add(ground);
  const stage = mesh(new THREE.CircleGeometry(4.8, 40), std("#f7fbff", { roughness: 0.5 }), 0, 0.012, -0.6);
  stage.rotation.x = -Math.PI / 2; stage.castShadow = false; root.add(stage);
  // Everest + Himalaya berlapis (ref everest-0)
  root.add(peak(0, -17, 13.5, 7.5, "#8a9bb0", "#ffffff"));
  root.add(peak(-8.5, -14, 9, 5.5, "#6a7a8d", "#f2f7fd"));
  root.add(peak(8.5, -14.5, 10, 6, "#64748a", "#ffffff"));
  root.add(peak(-14, -11, 7, 4.5, "#7a8a9d", "#eef4fb"));
  root.add(peak(14.5, -11, 7.5, 4.8, "#74849a", "#f7fbff"));
  root.add(peak(-5.5, -9.5, 5.5, 3.6, "#7d8fa3", "#ffffff"));
  root.add(peak(6, -9, 6, 3.9, "#71839a", "#f2f7fd"));
  // plume salju puncak
  for (let i = 0; i < 7; i++)
    root.add(ell(0.55 + i * 0.16, std("#ffffff", { roughness: 0.4, transparent: true, opacity: 0.85 }),
      0.7 + i * 0.75, 13.4 + i * 0.10, -17, 1.5, 0.5, 0.8));
  // moraine batu + gundukan salju padat rapi
  for (let i = 0; i < 70; i++) {
    const x = -7 + R() * 14, z = -5 + R() * 7;
    if (Math.abs(x) < 1.9 && z > -1.8 && z < 1.8) continue;
    root.add(ell(0.13 + R() * 0.3, std(i % 3 ? "#8a95a3" : "#ffffff", { roughness: 0.9 }), x, 0.07, z, 1.3, 0.55, 1));
  }
  for (let i = 0; i < 26; i++) { // es biru retakan crevasse tepi
    const x = -6 + R() * 12, z = 1.9 + R() * 1.2;
    root.add(ell(0.22 + R() * 0.3, std("#a8d4f0", { roughness: 0.3 }), x, 0.06, z, 1.4, 0.4, 0.9));
  }
  // basecamp tenda dome warna (ref tent-0/1)
  const tentCols = ["#f2b705", "#e86a1c", "#1c7ac4", "#d83a2e", "#f2b705", "#2a9a6a"];
  const tentPos: [number, number, number][] = [[-3.1, -3.2, 1.05], [3.15, -3.3, 1.1], [-4.3, -1.9, 0.9], [4.35, -1.8, 0.92], [-2.5, -4.6, 0.85], [2.6, -4.7, 0.88]];
  tentPos.forEach(([x, z, s], i) => { const t = tent(tentCols[i], s); t.position.set(x, 0, z); t.rotation.y = (R() - 0.5) * 0.7; root.add(t); });
  // bendera doa prayer flags
  const flagCols = ["#2a5ac4", "#ffffff", "#d83a2e", "#2a9a3a", "#f2c705"];
  for (const sx of [-1, 1]) {
    root.add(cyl(0.03, 0.04, 3.4, std("#6a4a2c"), sx * 3.4, 1.7, -2.6, 8));
    for (let i = 0; i < 9; i++) {
      const u = i / 8, x = sx * (3.4 - u * 2.1), y = 3.35 - Math.sin(u * Math.PI) * 0.45 - u * 0.5;
      const f = box(0.20, 0.26, 0.015, std(flagCols[i % 5], { roughness: 0.7 }), x, y, -2.6);
      f.rotation.z = sx * 0.25; root.add(f);
    }
  }
  // tali tetap fixed rope + tongkat salju
  const rope = new THREE.Group(); root.add(rope);
  rope.add(tube([[-2.2, 0.55, -1.5], [-1.1, 0.75, -1.35], [0, 0.6, -1.5], [1.1, 0.35, -1.35], [2.2, 0.55, -1.5]], 0.022, std("#d83a2e", { roughness: 0.6 })));
  for (let i = 0; i < 5; i++) rope.add(cyl(0.025, 0.03, 0.85, std("#c4ccd4", { metalness: 0.6, roughness: 0.4 }), -2.2 + i * 1.1, 0.42, -1.45, 8));
  // tabung oksigen + ransel + kapak es
  const oxygen = new THREE.Group(); oxygen.position.set(1.72, 0, -0.55); root.add(oxygen);
  for (let i = 0; i < 3; i++) {
    oxygen.add(cyl(0.11, 0.11, 0.72, std(i === 1 ? "#f2b705" : "#2a7ac4", { metalness: 0.5, roughness: 0.35 }), i * 0.27 - 0.27, 0.38, 0, 16));
    oxygen.add(sph(0.11, std("#c4ccd4", { metalness: 0.7, roughness: 0.3 }), i * 0.27 - 0.27, 0.74, 0));
    oxygen.add(cyl(0.035, 0.035, 0.12, std("#2a2e33"), i * 0.27 - 0.27, 0.86, 0, 8));
  }
  const pack = ell(0.34, std("#d83a2e", { roughness: 0.7 }), -1.78, 0.42, -0.5, 1, 1.25, 0.75); root.add(pack);
  root.add(box(0.44, 0.30, 0.10, std("#f2b705"), -1.78, 0.52, -0.22));
  const axe = new THREE.Group(); axe.position.set(-1.35, 0, 0.35); axe.rotation.z = 0.5; root.add(axe);
  axe.add(cyl(0.025, 0.03, 0.95, std("#f26a1c"), 0, 0.48, 0, 10));
  axe.add(box(0.42, 0.07, 0.05, std("#c4ccd4", { metalness: 0.8, roughness: 0.3 }), 0.05, 0.95, 0));
  // bendera India puncak (taunt object / callback)
  const flag = new THREE.Group(); flag.position.set(0.30, 0, -1.35); root.add(flag);
  flag.add(cyl(0.028, 0.035, 2.9, std("#8a8f96", { metalness: 0.7, roughness: 0.35 }), 0, 1.45, 0, 10));
  const flagCloth = indiaFlag(0.92, 0.61); flagCloth.position.set(0.48, 2.52, 0); flag.add(flagCloth);
  flag.add(sph(0.055, std("#f2c705", { metalness: 0.7, roughness: 0.3 }), 0, 2.93, 0));
  // prostetik hero karbon (ref prosthetic): socket + pylon + kaki + crampon
  const prosthetic = new THREE.Group(); prosthetic.position.set(0, 0, -0.95); root.add(prosthetic);
  prosthetic.add(cyl(0.20, 0.13, 0.52, std("#3a3f46", { roughness: 0.45 }), 0, 1.06, 0, 20));
  prosthetic.add(cyl(0.215, 0.20, 0.10, std("#d83a2e", { roughness: 0.5 }), 0, 1.30, 0, 20));
  prosthetic.add(cyl(0.045, 0.045, 0.62, std("#16181c", { roughness: 0.3, metalness: 0.4 }), 0, 0.50, 0, 14));
  prosthetic.add(box(0.16, 0.12, 0.20, std("#c4ccd4", { metalness: 0.8, roughness: 0.3 }), 0, 0.80, 0));
  const boot = box(0.20, 0.16, 0.46, std("#f26a1c", { roughness: 0.55 }), 0, 0.13, 0.08); prosthetic.add(boot);
  prosthetic.add(box(0.22, 0.07, 0.50, std("#2a2e33"), 0, 0.035, 0.08));
  for (let i = 0; i < 6; i++) prosthetic.add(cone(0.018, 0.07, std("#e8eef4", { metalness: 0.8, roughness: 0.25 }), (i % 2 ? 0.07 : -0.07), 0.0, -0.10 + Math.floor(i / 2) * 0.17, 6));
  prosthetic.visible = false;
  // kereta India biru krem (setup train)
  const train = new THREE.Group(); train.position.set(0, 0, -3.1); root.add(train);
  const railMat = std("#8a8f96", { metalness: 0.8, roughness: 0.35 });
  for (const dz of [-0.42, 0.42]) train.add(box(13, 0.07, 0.09, railMat, 0, 0.10, dz));
  for (let i = 0; i < 26; i++) train.add(box(0.24, 0.06, 1.25, std("#5a4630"), -6.2 + i * 0.5, 0.04, 0));
  const coach = new THREE.Group(); coach.position.y = 0.55; train.add(coach);
  coach.add(box(8.6, 1.55, 1.35, std("#1c4a8a", { roughness: 0.45, metalness: 0.25 }), 0, 1.05, 0));
  coach.add(box(8.65, 0.34, 1.38, std("#f2e7cf", { roughness: 0.5 }), 0, 1.48, 0));
  coach.add(box(8.7, 0.16, 1.45, std("#8a8f96", { metalness: 0.5, roughness: 0.4 }), 0, 1.92, 0));
  for (let i = 0; i < 9; i++) {
    coach.add(box(0.62, 0.55, 0.05, std("#bfe0f2", { roughness: 0.15, metalness: 0.3 }), -3.6 + i * 0.9, 1.48, 0.70));
    coach.add(box(0.68, 0.61, 0.03, std("#2a2e33"), -3.6 + i * 0.9, 1.48, 0.685));
  }
  coach.add(box(0.78, 1.45, 0.06, std("#12325e"), 4.05, 1.0, 0.70)); // pintu terbuka gelap
  coach.add(box(0.10, 1.45, 0.08, std("#f2c705"), 3.62, 1.0, 0.72));
  for (const bx of [-3.2, 3.2]) for (const wx of [-0.55, 0.55]) for (const wz of [-0.45, 0.45]) {
    const wh = cyl(0.34, 0.34, 0.12, std("#22262c", { metalness: 0.6, roughness: 0.4 }), bx + wx, 0.34, wz, 20);
    wh.rotation.x = Math.PI / 2; train.add(wh);
  }
  train.visible = false;
  const bag = new THREE.Group(); bag.position.set(2.2, 0.25, -1.9); root.add(bag);
  bag.add(box(0.55, 0.42, 0.22, std("#7a3a9a", { roughness: 0.7 }), 0, 0, 0));
  bag.add(tube([[-0.16, 0.21, 0], [0, 0.42, 0], [0.16, 0.21, 0]], 0.03, std("#4a2a5e")));
  bag.visible = false;
  // ruang RS terang (setup hospital): dinding, ranjang, jendela gunung, IV
  const hospital = new THREE.Group(); hospital.position.set(0, 0, -2.7); root.add(hospital);
  hospital.add(box(7.5, 4.4, 0.18, std("#eaf4f2", { roughness: 0.8 }), 0, 2.2, -0.4));
  hospital.add(box(7.5, 0.5, 0.20, std("#2a9a8a"), 0, 3.9, -0.38));
  hospital.add(box(1.7, 1.5, 0.06, std("#bfe0f2", { roughness: 0.2 }), -2.2, 2.5, -0.28));
  const winPeak = cone(0.55, 1.0, std("#ffffff", { flatShading: true }), -2.2, 2.35, -0.24, 6); hospital.add(winPeak);
  hospital.add(box(0.08, 1.5, 0.07, std("#ffffff"), -2.2, 2.5, -0.26));
  hospital.add(box(0.55, 0.55, 0.06, std("#ffffff"), 2.4, 3.0, -0.28));
  hospital.add(box(0.14, 0.42, 0.07, std("#d83a2e"), 2.4, 3.0, -0.27));
  hospital.add(box(0.42, 0.14, 0.07, std("#d83a2e"), 2.4, 3.0, -0.27));
  const bed = new THREE.Group(); bed.position.set(-0.9, 0, 0.55); hospital.add(bed);
  bed.add(box(2.3, 0.18, 0.95, std("#c4ccd4", { metalness: 0.6, roughness: 0.4 }), 0, 0.55, 0));
  bed.add(box(2.25, 0.16, 0.90, std("#ffffff"), 0, 0.72, 0));
  bed.add(box(1.35, 0.10, 0.92, std("#7ac4b8"), 0.42, 0.83, 0));
  bed.add(box(0.55, 0.14, 0.62, std("#ffffff"), -0.35, 0.86, 0));
  bed.add(box(0.08, 0.85, 0.95, std("#8a8f96", { metalness: 0.6 }), -1.18, 0.75, 0));
  bed.add(box(0.08, 0.65, 0.95, std("#8a8f96", { metalness: 0.6 }), 1.18, 0.65, 0));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) bed.add(cyl(0.035, 0.035, 0.55, std("#8a8f96", { metalness: 0.7 }), sx * 1.02, 0.28, sz * 0.38, 8));
  hospital.add(cyl(0.025, 0.025, 1.9, std("#8a8f96", { metalness: 0.7 }), 0.75, 0.95, 0.55, 8));
  hospital.add(box(0.22, 0.34, 0.05, std("#dff2fa", { transparent: true, opacity: 0.85 }), 0.75, 1.72, 0.55));
  hospital.visible = false;
  // bola voli (atlet)
  const volleyball = new THREE.Group(); volleyball.position.set(-1.55, 0.42, 0.15); root.add(volleyball);
  volleyball.add(sph(0.42, std("#ffffff", { roughness: 0.5 })));
  for (let i = 0; i < 3; i++) {
    const band = mesh(new THREE.TorusGeometry(0.42, 0.055, 10, 36), std(["#2a5ac4", "#f2c705", "#d83a2e"][i]), 0, 0, 0);
    band.rotation.set(i * 1.05, i * 0.7, 0); volleyball.add(band);
  }
  volleyball.visible = false;
  // tujuh puncak mini + medali Padma Shri
  const seven = new THREE.Group(); seven.position.set(0, 0, -2.15); root.add(seven);
  for (let i = 0; i < 7; i++) {
    const h = 0.85 + (i === 3 ? 0.55 : (i % 3) * 0.18);
    seven.add(peak(-1.8 + i * 0.6, 0, h, 0.34, "#64748a", "#ffffff"));
    const dot = sph(0.055, std("#f2c705", { metalness: 0.6, roughness: 0.3 }), -1.8 + i * 0.6, h + 0.08, 0.1);
    seven.add(dot);
  }
  seven.visible = false;
  const medal = new THREE.Group(); medal.position.set(1.45, 1.85, -1.35); root.add(medal);
  const disc = cyl(0.34, 0.34, 0.07, std("#d8a83a", { metalness: 0.85, roughness: 0.28 }), 0, 0, 0, 36);
  disc.rotation.x = Math.PI / 2; medal.add(disc);
  medal.add(sph(0.13, std("#c0392b", { roughness: 0.4 }), 0, 0, 0.06));
  medal.add(box(0.20, 0.55, 0.03, std("#f4923f"), -0.12, 0.55, -0.02));
  medal.add(box(0.20, 0.55, 0.03, std("#1a7a3a"), 0.12, 0.55, -0.02));
  medal.visible = false;
  // papan per shot
  const boards: Record<string, THREE.Group> = {};
  const mkBoard = (key: string, text: string, sub: string, x: number, accent = "#c0392b", bg = "#fff8e8") => {
    const b = board(text, 1.18, 0.62, bg, "#1a2a1a", sub, accent);
    b.position.set(x, 3.02, -1.85); b.visible = false; root.add(b); boards[key] = b; return b;
  };
  mkBoard("name", "ARUNIMA\nSINHA", "national volleyball player", -0.35, "#1c6a8a");
  mkBoard("train", "APRIL\n2011", "the moving train", -0.35, "#1c4a8a");
  mkBoard("promise", "EVEREST", "her impossible promise", 0.35, "#2a9a8a");
  mkBoard("train2", "TWO YEARS", "step by step", -0.35, "#c47a1c");
  mkBoard("summit", "21 MAY\n2013", "Everest summit", -0.35, "#c0392b");
  mkBoard("first", "FIRST FEMALE\nAMPUTEE", "on top of Everest", 0.35, "#7a3a9a");
  mkBoard("seven", "SEVEN\nSUMMITS", "every continent", -0.35, "#1c6a8a");
  mkBoard("padma", "PADMA SHRI", "India, 2015", 0.35, "#d8a83a");
  const calTiles: THREE.Group[] = [];
  for (let i = 0; i < 5; i++) {
    const t = board(`STEP\n${i + 1}`, 0.46, 0.58, i === 4 ? "#d8f2c8" : "#fff8e8", "#1a2a1a", i === 4 ? "STRONGER!" : "", "#c47a1c");
    t.position.set(-0.96 + i * 0.48, 2.92, -1.9); t.visible = false; root.add(t); calTiles.push(t);
  }
  const snowfall: THREE.Group[] = [];
  for (let i = 0; i < 14; i++) {
    const fl = new THREE.Group();
    fl.add(sph(0.035, std("#ffffff", { roughness: 0.3 }), 0, 0, 0));
    fl.position.set(-3.5 + R() * 7, 1 + R() * 3.5, -2.5 + R() * 3);
    root.add(fl); snowfall.push(fl);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(3), 3));
  const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: "#ffffff", size: 0.1 }));
  stars.visible = false; root.add(stars);
  const moon = sph(0.4, std("#f4ecd8"), 6, 7, -14); moon.visible = false; root.add(moon);
  const lampGlows: THREE.Mesh[] = [];
  return { flag, flagCloth, prosthetic, train, hospital, boards, calTiles, seven, medal,
    volleyball, oxygen, snowfall, stars, moon, lampGlows, bag, rope };
}
export const buildShip = buildJungle;
