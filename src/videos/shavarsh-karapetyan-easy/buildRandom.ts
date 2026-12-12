// Video 147 Shavarsh Karapetyan — Danau Yerevan 1976: troli-bus Soviet
// krem/merah-oranye (ref 01), bendungan beton + waduk turkuois + bukit hijau
// (ref 02), finswimming monofin (ref 03), bus tenggelam air hijau keruh silt
// (ref 04). Satu set koheren redress lake/under/shore/pool. Hormat korban:
// tanpa mayat/gore, penumpang hanya siluet hidup dibantu ke tepi, lilin/bunga
// memorial untuk 46. Air keruh tapi TERBACA terang (luminance dijaga).
import * as THREE from "three";

const std = (color: string, o: Partial<THREE.MeshStandardMaterialParameters> = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.05, ...o });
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

export function textPlane(text: string, w: number, h: number, bg = "#ffffff", fg = "#0a2a3a",
  sub = "", accent = "#c42a1e"): THREE.Mesh {
  const cv = document.createElement("canvas"); cv.width = 640; cv.height = Math.round(640 * h / w);
  const g = cv.getContext("2d")!;
  g.fillStyle = bg; g.fillRect(0, 0, cv.width, cv.height);
  g.fillStyle = accent; g.fillRect(0, 0, cv.width, cv.height * 0.14);
  g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle";
  const lines = text.split("\n");
  const fs = Math.min(cv.width / (Math.max(...lines.map((l) => l.length)) * 0.60), cv.height / (lines.length + (sub ? 1.4 : 0.6)));
  g.font = `900 ${fs}px Arial, sans-serif`;
  lines.forEach((l, i) => g.fillText(l, cv.width / 2, cv.height * (sub ? 0.42 : 0.55) + (i - (lines.length - 1) / 2) * fs * 1.08));
  if (sub) { g.font = `700 ${fs * 0.42}px Arial, sans-serif`; g.fillStyle = accent; g.fillText(sub, cv.width / 2, cv.height * 0.82); }
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex }));
  m.castShadow = false; return m;
}
function board(text: string, w: number, h: number, bg: string, fg: string, sub = "", accent = "#c42a1e"): THREE.Group {
  const grp = new THREE.Group();
  grp.add(box(w + 0.12, h + 0.12, 0.08, std("#274b5a", { roughness: 0.7 }), 0, 0, -0.05));
  const p = textPlane(text, w, h, bg, fg, sub, accent); p.position.z = 0.01; grp.add(p);
  for (const sx of [-1, 1]) grp.add(cyl(0.035, 0.045, 1.0, std("#274b5a"), sx * w * 0.38, -h / 2 - 0.45, -0.05, 10));
  return grp;
}
function tree(x: number, z: number, s: number, R: () => number): THREE.Group {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s);
  g.add(cyl(0.07, 0.11, 0.9, std("#4a3421", { roughness: 0.9 }), 0, 0.45, 0, 10));
  const greens = ["#2e7a3a", "#3a8a44", "#276e46"];
  for (let i = 0; i < 3; i++)
    g.add(ell(0.62 - i * 0.13, std(greens[i % 3], { roughness: 0.85 }), (R() - 0.5) * 0.3, 1.15 + i * 0.42, (R() - 0.5) * 0.3, 1, 0.9, 1));
  g.rotation.y = R() * 3;
  return g;
}

export type ShavarshSet = {
  bus: THREE.Group; rearWindow: THREE.Group; rearGlass: THREE.Mesh; poles: THREE.Group;
  water: THREE.Mesh; ripples: THREE.Mesh[]; bubbles: THREE.Mesh[]; silt: THREE.Mesh[];
  siltBase: [number, number, number][]; rays: THREE.Mesh[];
  bed: THREE.Group; blanket: THREE.Mesh; pool: THREE.Group; memorial: THREE.Group;
  candles: THREE.Mesh[]; boat: THREE.Group; boards: Record<string, THREE.Group>;
  counter: THREE.Group; tally: THREE.Mesh[]; stars: THREE.Points; moon: THREE.Mesh; lampGlows: THREE.Mesh[];
};
export type JungleSet = ShavarshSet;

export function buildJungle(root: THREE.Object3D): ShavarshSet {
  const R = rng(1471976);
  // tanah tepi danau: pasir + rumput
  const ground = mesh(new THREE.CircleGeometry(36, 48), std("#8fae6a", { roughness: 0.95 }), 0, -0.02, -8);
  ground.rotation.x = -Math.PI / 2; ground.castShadow = false; root.add(ground);
  const shore = mesh(new THREE.CircleGeometry(6.4, 40), std("#d8c49a", { roughness: 0.95 }), 0, 0.0, 0.4);
  shore.rotation.x = -Math.PI / 2; shore.scale.set(1.25, 0.72, 1); shore.castShadow = false; root.add(shore);
  // danau turkuois (ref 02) — permukaan terang terbaca
  const water = mesh(new THREE.CircleGeometry(15, 48),
    new THREE.MeshStandardMaterial({ color: "#3fa8b8", roughness: 0.18, metalness: 0.05, transparent: true, opacity: 0.88 }), 0, 0.34, -7.9);
  water.rotation.x = -Math.PI / 2; water.scale.set(1.35, 0.48, 1); water.castShadow = false; root.add(water);
  const ripples: THREE.Mesh[] = [];
  for (let i = 0; i < 26; i++) {
    const ring = mesh(new THREE.TorusGeometry(0.16 + R() * 0.3, 0.014, 8, 28),
      new THREE.MeshBasicMaterial({ color: "#dff6f8", transparent: true, opacity: 0.65 }),
      -4.6 + R() * 9.2, 0.36, -3.4 - R() * 4.4);
    ring.rotation.x = Math.PI / 2; ring.castShadow = false; ripples.push(ring); root.add(ring);
  }
  // bukit hijau + gunung jauh (ref 02)
  for (let i = 0; i < 8; i++) {
    const x = -16 + i * 4.6 + R() * 1.6, h = 3.6 + R() * 2.6, mz = -19 - R() * 4;
    root.add(ell(3.2 + R() * 1.4, std(i % 2 ? "#4a7a4e" : "#3d6e46", { roughness: 0.95 }), x, h * 0.32, mz, 1.25, h / 3.4, 1));
  }
  // bendungan beton melengkung (ref 02) di belakang danau
  const dam = new THREE.Group(); dam.position.set(0, 0, -11.5); root.add(dam);
  for (let i = 0; i < 9; i++) {
    const a = (i - 4) * 0.16;
    const seg = box(2.3, 2.5, 0.7, std(i % 2 ? "#b9c0c6" : "#aeb6bc", { roughness: 0.85 }), Math.sin(a) * 11, 1.05, -Math.cos(a) * 2.2 + 2.2);
    seg.rotation.y = -a; dam.add(seg);
    const cap = box(2.35, 0.22, 0.95, std("#d4dade", { roughness: 0.8 }), Math.sin(a) * 11, 2.4, -Math.cos(a) * 2.2 + 2.2);
    cap.rotation.y = -a; dam.add(cap);
  }
  // gedung batu Yerevan kiri-kanan jauh
  for (const [bx, bz, bw, bh] of [[-6.4, -7.6, 2.6, 3.4], [6.6, -7.8, 3.0, 4.0], [-8.6, -6.2, 2.0, 2.6], [8.8, -6.0, 2.2, 3.0]] as const) {
    const b = new THREE.Group(); b.position.set(bx, 0, bz); b.rotation.y = bx < 0 ? 0.3 : -0.3; root.add(b);
    b.add(box(bw, bh, 1.5, std("#c9a582", { roughness: 0.9 }), 0, bh / 2, 0));
    b.add(box(bw + 0.24, 0.2, 1.7, std("#8a6a4a", { roughness: 0.9 }), 0, bh + 0.08, 0));
    for (let r2 = 0; r2 < 3; r2++) for (let c = 0; c < 3; c++) {
      const win = box(0.36, 0.46, 0.05, new THREE.MeshStandardMaterial({ color: "#bfe0f2", emissive: "#7ab8d8", emissiveIntensity: 0.3 }),
        -bw / 2 + 0.45 + c * (bw - 0.9) / 2, 0.8 + r2 * (bh - 1.2) / 2, 0.78);
      win.castShadow = false; b.add(win);
    }
  }
  // pohon banyak + batu + rumput
  for (let i = 0; i < 56; i++) {
    const x = -10 + R() * 20, z = -8.6 + R() * 7.6;
    if (Math.abs(x) < 3.9 && z > -4.6) continue;
    root.add(tree(x, z, 0.7 + R() * 0.85, R));
  }
  for (let i = 0; i < 20; i++) root.add(tree(-7.4 + i * 0.78 + R() * 0.3, -9.0 - R(), 0.9 + R() * 0.5, R));
  for (let i = 0; i < 64; i++) {
    const x = -7 + R() * 14, z = -4.6 + R() * 6.4;
    if (Math.abs(x) < 2.0 && z > -2.4 && z < 1.8) continue;
    root.add(ell(0.12 + R() * 0.26, std(i % 3 ? "#b9b2a2" : "#8a949e", { roughness: 0.95 }), x, 0.05, z, 1.4, 0.55, 1));
  }
  for (let i = 0; i < 90; i++) {
    const x = -6.5 + R() * 13, z = -3.8 + R() * 5.6;
    if (Math.abs(x) < 1.8 && z > -2.2 && z < 1.6) continue;
    root.add(cone(0.05, 0.3 + R() * 0.22, std(i % 2 ? "#4a9a4e" : "#5aae54", { roughness: 0.9 }), x, 0.16, z, 7));
  }
  // awan
  for (let i = 0; i < 7; i++) {
    const cl = new THREE.Group(); cl.position.set(-9 + i * 3.1 + R(), 5.6 + R() * 1.6, -13 - R() * 3); root.add(cl);
    for (let k = 0; k < 4; k++) {
      const puff = ell(0.62, std("#ffffff", { roughness: 1 }), k * 0.62 - 0.9, (R() - 0.5) * 0.24, 0, 1.25, 0.62, 0.9);
      puff.castShadow = false; cl.add(puff);
    }
  }

  // ===== TROLI-BUS Soviet krem/merah-oranye (ref 01), setengah tenggelam =====
  const bus = new THREE.Group(); bus.position.set(0, 0.1, -3.15); bus.rotation.y = 0.45; bus.scale.setScalar(0.84); bus.rotation.z = 0.045; root.add(bus);
  const cream = std("#f2e3c2", { roughness: 0.42, metalness: 0.08 });
  const redOr = std("#d84a26", { roughness: 0.42, metalness: 0.08 });
  const glassM = new THREE.MeshStandardMaterial({ color: "#17384a", roughness: 0.14, metalness: 0.25 });
  bus.add(box(4.7, 1.02, 1.72, redOr, 0, 0.78, 0));                 // bodi bawah merah
  bus.add(box(4.7, 0.92, 1.72, cream, 0, 1.74, 0));                 // bodi atas krem
  const roof = cyl(0.88, 0.88, 4.62, cream, 0, 2.18, 0, 24);        // atap membulat
  roof.rotation.z = Math.PI / 2; roof.scale.set(1, 1, 0.42); bus.add(roof);
  bus.add(box(4.74, 0.16, 1.76, redOr, 0, 1.26, 0));                // stripe tengah
  // garis diagonal samping (ref 01)
  for (let i = 0; i < 5; i++) {
    const stripe = box(0.2, 1.05, 0.03, redOr, -1.9 + i * 0.95, 0.82, 0.875);
    stripe.rotation.z = 0.62; bus.add(stripe);
  }
  // jendela samping berderet
  for (let i = 0; i < 6; i++) {
    const win = box(0.58, 0.62, 0.04, glassM, -1.92 + i * 0.76, 1.82, 0.875);
    win.castShadow = false; bus.add(win);
    bus.add(box(0.64, 0.68, 0.02, std("#8a949e", { metalness: 0.5, roughness: 0.4 }), -1.92 + i * 0.76, 1.82, 0.862));
  }
  // pintu lipat tengah + depan (ref 01)
  for (const dx of [-0.35, 1.95]) {
    bus.add(box(0.72, 1.72, 0.05, std("#e8d9b8", { roughness: 0.5 }), dx, 1.12, 0.875));
    for (const px of [-0.18, 0.18]) {
      const dw = box(0.3, 0.72, 0.03, glassM, dx + px, 1.52, 0.9); dw.castShadow = false; bus.add(dw);
    }
    bus.add(box(0.035, 1.72, 0.03, std("#5a646e"), dx, 1.12, 0.905));
  }
  // muka depan: kaca lebar, lampu bulat, bumper
  const shield = box(0.04, 0.78, 1.44, glassM, 2.36, 1.82, 0); shield.castShadow = false; bus.add(shield);
  bus.add(box(0.05, 0.3, 0.8, std("#ffffff", { roughness: 0.5 }), 2.37, 2.32, 0));
  for (const lz of [-0.58, 0.58]) {
    const lamp = cyl(0.13, 0.13, 0.07, new THREE.MeshStandardMaterial({ color: "#fff2c2", emissive: "#ffdf8a", emissiveIntensity: 0.55 }), 2.38, 0.92, lz, 18);
    lamp.rotation.z = Math.PI / 2; bus.add(lamp);
  }
  bus.add(box(0.16, 0.24, 1.78, std("#3a424c", { roughness: 0.5 }), 2.4, 0.42, 0));
  bus.add(box(0.16, 0.24, 1.78, std("#3a424c", { roughness: 0.5 }), -2.4, 0.42, 0));
  // roda 4 menempel dasar danau
  for (const [wx, wz] of [[-1.62, 0.82], [1.62, 0.82], [-1.62, -0.82], [1.62, -0.82]] as const) {
    const wheel = cyl(0.42, 0.42, 0.24, std("#14181e", { roughness: 0.6 }), wx, 0.42, wz, 26);
    wheel.rotation.x = Math.PI / 2; bus.add(wheel);
    const hub = cyl(0.19, 0.19, 0.26, std("#d8dee4", { metalness: 0.6, roughness: 0.3 }), wx, 0.42, wz, 18);
    hub.rotation.x = Math.PI / 2; bus.add(hub);
  }
  // tiang troli 2 ke kabel atas (ref 01) — hanya pangkal terlihat di atas air
  const poles = new THREE.Group(); bus.add(poles);
  for (const pz of [-0.34, 0.34]) {
    poles.add(tube([[-1.5, 2.42, pz], [-2.5, 3.6, pz], [-3.7, 4.5, pz]], 0.035, std("#3a424c", { metalness: 0.6, roughness: 0.35 })));
    poles.add(sph(0.07, std("#22262e"), -3.7, 4.5, pz));
  }
  poles.add(tube([[-5.6, 4.62, -0.34], [-3.7, 4.52, -0.34], [-1.6, 4.62, -0.34]], 0.016, std("#22262e")));
  poles.add(tube([[-5.6, 4.62, 0.34], [-3.7, 4.52, 0.34], [-1.6, 4.62, 0.34]], 0.016, std("#22262e")));
  // JENDELA BELAKANG hero (taunt object): bingkai + kaca pecah terbuka
  const rearWindow = new THREE.Group(); rearWindow.position.set(-2.37, 1.78, 0); rearWindow.rotation.y = -Math.PI / 2; bus.add(rearWindow);
  rearWindow.add(box(1.34, 0.94, 0.06, std("#8a949e", { metalness: 0.55, roughness: 0.35 }), 0, 0, -0.02));
  const rearGlass = box(1.2, 0.8, 0.03, new THREE.MeshStandardMaterial({ color: "#0e2c3a", roughness: 0.12, emissive: "#1e6a7a", emissiveIntensity: 0.5 }), 0, 0, 0.015);
  rearGlass.castShadow = false; rearWindow.add(rearGlass);
  for (let i = 0; i < 9; i++) { // serpih kaca di bingkai (tanpa gore)
    const a = i / 9 * Math.PI * 2;
    const shard = cone(0.07, 0.24, new THREE.MeshStandardMaterial({ color: "#cfeef4", transparent: true, opacity: 0.85, roughness: 0.1 }),
      Math.cos(a) * 0.56, Math.sin(a) * 0.36, 0.05, 4);
    shard.rotation.z = a + Math.PI / 2; shard.castShadow = false; rearWindow.add(shard);
  }
  const rearLight = box(0.05, 0.16, 0.3, new THREE.MeshStandardMaterial({ color: "#c42a1e", emissive: "#c42a1e", emissiveIntensity: 0.6 }), -2.37, 0.85, 0.62);
  bus.add(rearLight);
  // silt di atap/bodi (ref 04)
  for (let i = 0; i < 14; i++)
    bus.add(ell(0.07 + R() * 0.11, std("#8aa492", { roughness: 1 }), -2.1 + R() * 4.2, 2.3 + R() * 0.06, (R() - 0.5) * 1.2, 1.6, 0.22, 1));

  // gelembung + partikel silt + sinar cahaya miring (ref 04, tetap terang)
  const bubbles: THREE.Mesh[] = [];
  const bubMat = new THREE.MeshStandardMaterial({ color: "#eaf8ff", transparent: true, opacity: 0.6, roughness: 0.1 });
  for (let i = 0; i < 30; i++) {
    const b = sph(0.03 + R() * 0.055, bubMat, -2.4 + R() * 4.8, 0.4 + R() * 1.8, -2.6 + (R() - 0.5) * 1.8);
    b.castShadow = false; bubbles.push(b); root.add(b);
  }
  const silt: THREE.Mesh[] = []; const siltBase: [number, number, number][] = [];
  const siltMat = std("#cfe4d8", { roughness: 1 });
  for (let i = 0; i < 70; i++) {
    const bx = -3.4 + R() * 6.8, by = 0.3 + R() * 2.4, bz = -3.8 + R() * 2.6;
    const p = sph(0.018 + R() * 0.028, siltMat, bx, by, bz);
    p.castShadow = false; silt.push(p); siltBase.push([bx, by, bz]); root.add(p);
  }
  const rays: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const ray = mesh(new THREE.ConeGeometry(0.55, 3.6, 18, 1, true),
      new THREE.MeshBasicMaterial({ color: "#fff6d8", transparent: true, opacity: 0.07, depthWrite: false, side: THREE.DoubleSide }),
      -1.8 + i * 1.2, 1.85, -2.9);
    ray.rotation.z = 0.34; ray.castShadow = false; rays.push(ray); root.add(ray);
  }

  // perahu penyelamat / kayak tepi
  const boat = new THREE.Group(); boat.position.set(2.85, 0.34, -1.55); boat.rotation.y = 0.7; root.add(boat);
  boat.add(ell(0.55, std("#e86a1e", { roughness: 0.45 }), 0, 0.1, 0, 2.1, 0.42, 0.72));
  boat.add(ell(0.48, std("#f4f6f8", { roughness: 0.5 }), 0, 0.22, 0, 1.95, 0.34, 0.6));
  boat.add(box(0.7, 0.09, 0.34, std("#8a6a4a"), -0.25, 0.3, 0));
  boat.add(box(0.7, 0.09, 0.34, std("#8a6a4a"), 0.45, 0.3, 0));
  for (const sz of [-0.42, 0.42]) boat.add(tube([[-0.2, 0.42, sz], [0.35, 0.3, sz * 1.5], [0.8, 0.16, sz * 1.7]], 0.028, std("#a86a34")));

  // memorial: lilin + bunga putih di tepi (hormat 46)
  const memorial = new THREE.Group(); memorial.position.set(0, 0, -1.15); root.add(memorial);
  const candles: THREE.Mesh[] = [];
  for (let i = 0; i < 14; i++) {
    const x = -1.85 + i * 0.285;
    memorial.add(cyl(0.045, 0.055, 0.2, std("#ffffff", { roughness: 0.6 }), x, 0.1, 0, 12));
    const flame = ell(0.035, new THREE.MeshBasicMaterial({ color: "#ffcf6a" }), x, 0.27, 0, 0.75, 1.5, 0.75);
    flame.castShadow = false; candles.push(flame); memorial.add(flame);
    memorial.add(ell(0.07, std(i % 2 ? "#ffffff" : "#f2d8e4", { roughness: 0.8 }), x + 0.11, 0.05, 0.13, 1, 0.55, 1));
    memorial.add(cone(0.035, 0.16, std("#3a8a44"), x + 0.11, 0.08, 0.16, 7));
  }

  // ranjang RS (pneumonia) redress tepi
  const bed = new THREE.Group(); bed.position.set(0.1, 0, -1.5); bed.scale.setScalar(1.1); bed.rotation.y = 0.1; root.add(bed);
  bed.add(box(2.15, 0.16, 0.95, std("#d8dee4", { roughness: 0.5 }), 0, 0.62, 0));
  bed.add(box(2.0, 0.2, 0.85, std("#f4f6f8", { roughness: 0.85 }), 0, 0.78, 0));
  const blanket = ell(0.62, std("#1e8a9a", { roughness: 0.85 }), 0.12, 0.86, 0, 1.55, 0.42, 0.72);
  bed.add(blanket);
  bed.add(ell(0.3, std("#ffffff", { roughness: 0.9 }), -0.82, 0.92, 0, 1.1, 0.42, 1.15));
  for (const [lx, lz] of [[-0.95, -0.38], [0.95, -0.38], [-0.95, 0.38], [0.95, 0.38]] as const) {
    bed.add(cyl(0.035, 0.035, 0.62, std("#8a949e", { metalness: 0.6, roughness: 0.35 }), lx, 0.31, lz, 10));
    bed.add(sph(0.07, std("#3a424c"), lx, 0.07, lz));
  }
  bed.add(box(0.08, 0.85, 0.95, std("#b9c4ce", { metalness: 0.4, roughness: 0.4 }), -1.12, 0.85, 0));
  bed.add(box(0.08, 0.65, 0.95, std("#b9c4ce", { metalness: 0.4, roughness: 0.4 }), 1.12, 0.75, 0));

  // kolam finswimming (ref 03): lane biru + rope kuning + blok start + bendera finish
  const pool = new THREE.Group(); pool.position.set(0, 0, -2.3); root.add(pool);
  pool.add(box(5.6, 0.22, 2.6, std("#e8eef2", { roughness: 0.6 }), 0, 0.11, 0));
  pool.add(box(5.25, 0.1, 2.25, std("#2a9ad8", { roughness: 0.15 }), 0, 0.24, 0));
  for (let i = 0; i < 4; i++) pool.add(box(5.25, 0.03, 0.09, std("#0e3a6a"), 0, 0.3, -0.82 + i * 0.55));
  for (let r2 = 0; r2 < 3; r2++)
    for (let i = 0; i < 16; i++)
      pool.add(sph(0.055, std(i % 2 ? "#f2d81e" : "#d83a1e", { roughness: 0.45 }), -2.45 + i * 0.33, 0.36, -0.55 + r2 * 0.55));
  for (const sx of [-2.2, 2.2]) {
    pool.add(box(0.55, 0.62, 0.55, std("#f4f6f8", { roughness: 0.5 }), sx, 0.53, 0));
    pool.add(box(0.58, 0.1, 0.58, std("#1e5ac4", { roughness: 0.45 }), sx, 0.88, 0));
  }
  for (const sx of [-2.55, 2.55]) pool.add(cyl(0.04, 0.05, 2.5, std("#8a949e", { metalness: 0.6, roughness: 0.35 }), sx, 1.25, -0.9, 10));
  for (let i = 0; i < 9; i++) {
    const flag = cone(0.14, 0.34, std(i % 2 ? "#f2d81e" : "#1e7a8a", { roughness: 0.6 }), -2.3 + i * 0.575, 2.32, -0.9, 4);
    flag.rotation.x = Math.PI; pool.add(flag);
  }
  pool.add(tube([[-2.55, 2.48, -0.9], [0, 2.36, -0.9], [2.55, 2.48, -0.9]], 0.018, std("#3a424c")));

  // counter dive: papan tally 20
  const counter = new THREE.Group(); counter.position.set(1.05, 0, -1.6); counter.rotation.y = -0.22; root.add(counter);
  counter.add(box(1.05, 1.35, 0.08, std("#0a2a3a", { roughness: 0.6 }), 0, 1.55, -0.05));
  const cnt = textPlane("20 DIVES", 0.95, 0.42, "#0a2a3a", "#ffffff", "25 SECONDS EACH", "#f2d81e");
  cnt.position.set(0, 1.98, 0.01); counter.add(cnt);
  const tally: THREE.Mesh[] = [];
  for (let i = 0; i < 20; i++) {
    const t = box(0.045, 0.3, 0.03, new THREE.MeshBasicMaterial({ color: "#f2d81e" }),
      -0.4 + (i % 10) * 0.09, 1.42 - Math.floor(i / 10) * 0.42, 0.02);
    t.castShadow = false; tally.push(t); counter.add(t);
  }
  for (const sx of [-0.38, 0.38]) counter.add(cyl(0.035, 0.045, 0.95, std("#274b5a"), sx, 0.48, -0.05, 10));

  const boards: Record<string, THREE.Group> = {};
  const mkBoard = (key: string, text: string, sub: string, x: number, y: number, accent = "#c42a1e") => {
    const b = board(text, 1.34, 0.64, "#ffffff", "#0a2a3a", sub, accent);
    b.position.set(x * 0.55, y + 0.3, -1.45); boards[key] = b; root.add(b);
  };
  mkBoard("dives", "20 DIVES", "INTO A SUNKEN BUS", -1.3, 2.55, "#1e7a8a");
  mkBoard("champion", "FINSWIMMING\nCHAMPION", "BREATH HELD UNDERWATER", 1.3, 2.55, "#1e5ac4");
  mkBoard("yerevan", "YEREVAN 1976", "LAKE RESERVOIR", -1.3, 2.55, "#1e5ac4");
  mkBoard("aboard", "92 ABOARD", "10 METERS DOWN", 1.3, 2.55);
  mkBoard("window", "REAR WINDOW\nKICKED OPEN", "", -0.85, 2.55, "#d86a1e");
  mkBoard("pulled", "37 PULLED OUT", "9 MORE ESCAPED", 1.3, 2.55, "#1e7a3a");
  mkBoard("remember", "20 SURVIVED", "46 REMEMBERED", 0, 2.9, "#274b5a");
  mkBoard("lungs", "ONE LAST RACE", "THEN HIS LUNGS GAVE OUT", 1.3, 2.55, "#274b5a");
  mkBoard("name", "SIX YEARS\nLATER", "HIS NAME WAS KNOWN", -1.3, 2.55, "#1e5ac4");
  mkBoard("finish", "THE WINDOW WAS\nHIS FINISH LINE", "", 0, 2.9, "#1e7a8a");

  const stars = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial());
  stars.visible = false; root.add(stars);
  const moon = sph(0.1, std("#ffffff"), 0, -10, 0); moon.visible = false; root.add(moon);
  return {
    bus, rearWindow, rearGlass, poles, water, ripples, bubbles, silt, siltBase, rays,
    bed, blanket, pool, memorial, candles, boat, boards, counter, tally, stars, moon, lampGlows: [],
  };
}
