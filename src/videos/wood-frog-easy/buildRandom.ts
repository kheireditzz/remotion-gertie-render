// wood-frog — hutan salju Alaska 3D volumetrik + wood frog dari ref-photos/frog-0.jpg:
// badan cokelat/tan, masker hitam lewat mata sampai tympanum, garis bibir atas putih,
// mata besar cincin emas, lipatan dorsolateral terang, perut krem, paha terlipat bergaris.
// Cutaway sel (es DI LUAR sel, glukosa emas di dalam) + jantung + papan diegetik.
// Interface ReefSet dipertahankan dari pola mantis: shrimp=katak, shell=sel,
// spring=jantung, glass=balok es, crab=katak kecil, bubbles=salju jatuh, fish=burung,
// kelp=pinus muda, burst=partikel glukosa, antennae=kristal es di badan.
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
export function textPlane(text: string, w: number, h: number, bg = "#ffffff", fg = "#12303f",
  sub = "", accent = "#1a7a9a"): THREE.Mesh {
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
function board(text: string, w: number, h: number, bg: string, fg: string, sub = "", accent = "#1a7a9a"): THREE.Group {
  const grp = new THREE.Group();
  grp.add(box(w + 0.12, h + 0.12, 0.08, std("#4a3421", { roughness: 0.8 }), 0, 0, -0.05));
  const p = textPlane(text, w, h, bg, fg, sub, accent); p.position.z = 0.01; grp.add(p);
  for (const sx of [-1, 1]) grp.add(cyl(0.035, 0.045, 1.0, std("#4a3421"), sx * w * 0.38, -h / 2 - 0.45, -0.05, 10));
  return grp;
}
export type ReefSet = {
  shrimp: THREE.Group; clubR: THREE.Group; clubL: THREE.Group; head: THREE.Group;
  eyeL: THREE.Group; eyeR: THREE.Group; antennae: THREE.Group;
  shell: THREE.Group; crack1: THREE.Group; crack2: THREE.Group;
  burst: THREE.Group; ring: THREE.Mesh; bubbles: THREE.Mesh[];
  boards: Record<string, THREE.Group>; fish: THREE.Group[]; kelp: THREE.Group[];
  spring: THREE.Group; glass: THREE.Group; crab: THREE.Group;
  stars: THREE.Points; moon: THREE.Mesh; lampGlows: THREE.Mesh[];
};
export type JungleSet = ReefSet;
function pine(x: number, z: number, s: number, R: () => number): THREE.Group {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s);
  const trunkM = std("#5a4030", { roughness: 0.9 });
  const leafM = std("#1e5a3a", { roughness: 0.85 });
  const leafM2 = std("#2a6e46", { roughness: 0.85 });
  const snowM = std("#e6f0f8", { roughness: 0.95, emissive: "#9fc0d8", emissiveIntensity: 0.38 });
  g.add(cyl(0.09, 0.14, 1.1, trunkM, 0, 0.55, 0, 10));
  const tiers: [number, number, number][] = [[0.95, 1.25, 1.15], [0.75, 1.1, 1.85], [0.52, 0.95, 2.5], [0.3, 0.75, 3.05]];
  tiers.forEach(([r, h, y], i) => {
    g.add(cone(r, h, i % 2 ? leafM2 : leafM, 0, y, 0, 14));
    g.add(ell(r * 0.62, snowM, 0, y + h * 0.34, 0, 1.15, 0.30, 1.15));
  });
  for (let i = 0; i < 5; i++) {
    const a = R() * Math.PI * 2;
    g.add(ell(0.16, snowM, Math.cos(a) * 0.55, 1.25 + R() * 1.4, Math.sin(a) * 0.55, 1.4, 0.4, 1));
  }
  return g;
}
function makeFrog(scale: number): { g: THREE.Group; head: THREE.Group; eyeL: THREE.Group; eyeR: THREE.Group; legR: THREE.Group; legL: THREE.Group; ice: THREE.Group } {
  const g = new THREE.Group(); g.scale.setScalar(scale);
  const brown = std("#5e3c22", { roughness: 0.5 });
  const brown2 = std("#6b482a", { roughness: 0.5 });
  const dark = std("#2a1c12", { roughness: 0.55 });
  const cream = std("#e2d0ac", { roughness: 0.6 });
  const tan = std("#a87c4e", { roughness: 0.55 });
  g.add(ell(0.42, brown, 0, 0.34, -0.08, 1.05, 0.82, 1.25));
  g.add(ell(0.32, cream, 0, 0.18, 0.16, 0.80, 0.55, 0.95));
  g.add(ell(0.40, brown2, 0, 0.48, -0.16, 0.95, 0.62, 1.15));
  const R = rng(142);
  for (let i = 0; i < 14; i++)
    g.add(ell(0.035 + R() * 0.03, dark, (R() - 0.5) * 0.55, 0.62 + R() * 0.08, -0.45 + R() * 0.7, 1, 0.35, 1.4));
  for (const sx of [-1, 1])
    g.add(tube([[sx * 0.20, 0.66, 0.30], [sx * 0.30, 0.70, -0.05], [sx * 0.32, 0.60, -0.48]], 0.028, tan));
  const head = new THREE.Group(); head.position.set(0, 0.50, 0.46); g.add(head);
  head.add(ell(0.30, brown2, 0, 0, 0.02, 1.18, 0.78, 0.95));
  head.add(ell(0.22, tan, 0, -0.10, 0.14, 1.05, 0.6, 0.8));
  for (const sx of [-1, 1]) {
    const mask = ell(0.16, dark, sx * 0.27, 0.02, 0.02, 0.45, 0.85, 1.25);
    mask.rotation.y = sx * 0.35; head.add(mask);
    head.add(tube([[sx * 0.30, -0.10, 0.26], [sx * 0.34, -0.12, 0.02], [sx * 0.30, -0.10, -0.20]], 0.022, cream));
    const tym = cyl(0.075, 0.075, 0.02, std("#6a4a2c"), sx * 0.335, -0.02, -0.16, 18);
    tym.rotation.z = Math.PI / 2; head.add(tym);
  }
  const mkEye = (sx: number) => {
    const e = new THREE.Group(); e.position.set(sx * 0.20, 0.13, 0.12);
    e.add(sph(0.105, std("#c8982e", { roughness: 0.25 }), 0, 0, 0));
    e.add(ell(0.075, std("#120c08", { roughness: 0.15 }), 0, 0.01, 0.055, 1, 1, 0.7));
    e.add(sph(0.028, std("#ffffff", { roughness: 0.1 }), sx * 0.03, 0.05, 0.10));
    e.add(ell(0.11, brown, 0, 0.07, -0.01, 1.05, 0.55, 1.05));
    head.add(e); return e;
  };
  const eyeL = mkEye(-1), eyeR = mkEye(1);
  const mkFront = (sx: number) => {
    const leg = new THREE.Group(); leg.position.set(sx * 0.30, 0.34, 0.28);
    leg.add(tube([[0, 0, 0], [sx * 0.06, -0.18, 0.05], [sx * 0.04, -0.34, 0.10]], 0.055, tan));
    for (let i = 0; i < 4; i++) {
      const a = (i - 1.5) * 0.42;
      leg.add(tube([[sx * 0.04, -0.34, 0.10], [sx * 0.04 + Math.sin(a) * 0.16, -0.36, 0.10 + Math.cos(a) * 0.17]], 0.018, tan));
    }
    g.add(leg); return leg;
  };
  const legL = mkFront(-1), legR = mkFront(1);
  for (const sx of [-1, 1]) {
    const thigh = ell(0.20, brown2, sx * 0.42, 0.30, -0.28, 0.72, 0.95, 1.55);
    thigh.rotation.x = 0.25; g.add(thigh);
    for (let i = 0; i < 3; i++) {
      const band = ell(0.205, dark, sx * 0.42, 0.30, -0.48 + i * 0.20, 0.74, 0.97, 0.28);
      band.rotation.x = 0.25; g.add(band);
    }
    g.add(tube([[sx * 0.46, 0.16, -0.52], [sx * 0.50, 0.05, -0.15], [sx * 0.48, 0.03, 0.18]], 0.045, tan));
    for (let i = 0; i < 4; i++) {
      const a = (i - 1.5) * 0.38;
      g.add(tube([[sx * 0.48, 0.03, 0.18], [sx * 0.48 + Math.sin(a) * 0.15, 0.02, 0.18 + Math.cos(a) * 0.20]], 0.016, tan));
    }
  }
  const ice = new THREE.Group();
  const iceM = new THREE.MeshStandardMaterial({ color: "#bfe4f4", transparent: true, opacity: 0.75, roughness: 0.15 });
  for (let i = 0; i < 26; i++) {
    const a = R() * Math.PI * 2, rr = 0.25 + R() * 0.35;
    const c = cone(0.035 + R() * 0.04, 0.14 + R() * 0.18, iceM, Math.cos(a) * rr, 0.35 + R() * 0.45, Math.sin(a) * rr * 0.9 - 0.05, 6);
    c.rotation.set(R() - 0.5, R() * 3, R() - 0.5); c.castShadow = false; ice.add(c);
  }
  const shellIce = ell(0.46, new THREE.MeshStandardMaterial({ color: "#cfeaf8", transparent: true, opacity: 0.12, roughness: 0.1 }), 0, 0.38, -0.02, 1.08, 0.88, 1.3);
  shellIce.castShadow = false; ice.add(shellIce);
  g.add(ice);
  return { g, head, eyeL, eyeR, legR, legL, ice };
}
export function buildJungle(root: THREE.Object3D): ReefSet {
  const R = rng(1422026);
  const cv = document.createElement("canvas"); cv.width = 64; cv.height = 512;
  const gg = cv.getContext("2d")!;
  const grad = gg.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, "#a8d4ec"); grad.addColorStop(0.5, "#d8ecf6"); grad.addColorStop(1, "#f6ecd8");
  gg.fillStyle = grad; gg.fillRect(0, 0, 64, 512);
  const bgTex = new THREE.CanvasTexture(cv); bgTex.colorSpace = THREE.SRGBColorSpace;
  const backdrop = new THREE.Mesh(new THREE.PlaneGeometry(80, 36),
    new THREE.MeshBasicMaterial({ map: bgTex, fog: false }));
  backdrop.position.set(0, 8, -15); backdrop.castShadow = false; backdrop.receiveShadow = false;
  root.add(backdrop);
  const snow = mesh(new THREE.CircleGeometry(34, 48), std("#eef5fa", { roughness: 0.95 }), 0, 0, -6);
  snow.rotation.x = -Math.PI / 2; snow.castShadow = false; root.add(snow);
  for (let i = 0; i < 16; i++) {
    const x = -11 + R() * 22, z = -9 + R() * 13;
    if (Math.hypot(x, z + 1) < 2.2) continue;
    root.add(ell(0.7 + R() * 1.1, std(i % 2 ? "#f4f9fc" : "#e2eef6", { roughness: 0.95 }), x, 0.02, z, 1.5, 0.28, 1.1));
  }
  const litter = ell(1.05, std("#7a5a38", { roughness: 0.95 }), 0, 0.02, -1.0, 1.35, 0.20, 1.1);
  litter.castShadow = false; root.add(litter);
  const leafCols = ["#8a6238", "#6e4e2c", "#9a7444", "#5e4026", "#b08850"];
  for (let i = 0; i < 90; i++) {
    const a = R() * Math.PI * 2, rr = Math.sqrt(R()) * 1.9;
    const leaf = ell(0.09 + R() * 0.08, std(leafCols[i % 5], { roughness: 0.95 }),
      Math.cos(a) * rr, 0.10 + R() * 0.10, -1.0 + Math.sin(a) * rr * 0.75, 1.5, 0.16, 1);
    leaf.rotation.y = R() * Math.PI; leaf.castShadow = false; root.add(leaf);
  }
  const kelp: THREE.Group[] = [];
  const pinePos: [number, number, number][] = [
    [-3.4, -3.4, 1.15], [3.5, -3.6, 1.25], [-5.2, -2.2, 1.4], [5.4, -2.0, 1.35],
    [-2.2, -5.2, 1.5], [2.4, -5.4, 1.6], [0, -6.4, 1.8], [-7, -4.5, 1.7], [7.2, -4.6, 1.75],
    [-4.4, -6.8, 1.9], [4.6, -7, 2.0], [-1.4, -8.2, 2.1], [1.6, -8.4, 2.05],
    [-6.4, 0.6, 1.05], [6.6, 0.8, 1.1], [-8.6, -1.4, 1.5], [8.8, -1.2, 1.55],
  ];
  pinePos.forEach(([x, z, s], i) => {
    const p = pine(x, z, s, R); root.add(p);
    if (i < 6) kelp.push(p);
  });
  for (let i = 0; i < 12; i++) {
    const x = -8 + R() * 16, z = -5.5 + R() * 7;
    if (Math.hypot(x, z + 1) < 2.4) continue;
    root.add(ell(0.45 + R() * 0.4, std("#2a5e40", { roughness: 0.9 }), x, 0.28, z, 1.25, 0.75, 1.1));
    root.add(ell(0.4 + R() * 0.35, std("#f4f9fc", { roughness: 0.95 }), x, 0.52, z, 1.2, 0.4, 1.05));
  }
  for (let i = 0; i < 12; i++) {
    const x = -8 + R() * 16, z = -5 + R() * 8;
    if (Math.hypot(x, z + 1) < 2.2) continue;
    root.add(ell(0.25 + R() * 0.35, std(i % 2 ? "#8a929c" : "#767e88", { roughness: 0.9 }), x, 0.14, z, 1.3, 0.7, 1));
    root.add(ell(0.22 + R() * 0.3, std("#f4f9fc"), x, 0.32, z, 1.25, 0.35, 1));
  }
  const log = cyl(0.20, 0.24, 3.2, std("#5e4630", { roughness: 0.95 }), -3.1, 0.22, -0.7, 12);
  log.rotation.z = Math.PI / 2; log.rotation.y = 0.5; root.add(log);
  const pond = mesh(new THREE.CircleGeometry(1.55, 36),
    new THREE.MeshStandardMaterial({ color: "#7ec4e4", roughness: 0.15, metalness: 0.1 }), 2.9, 0.035, -0.9);
  pond.rotation.x = -Math.PI / 2; pond.castShadow = false; root.add(pond);
  const pondIce = mesh(new THREE.CircleGeometry(1.1, 32),
    new THREE.MeshStandardMaterial({ color: "#dff2fa", transparent: true, opacity: 0.65, roughness: 0.2 }), 2.75, 0.05, -1.05);
  pondIce.rotation.x = -Math.PI / 2; pondIce.castShadow = false; root.add(pondIce);
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    root.add(ell(0.22, std("#f4f9fc"), 2.9 + Math.cos(a) * 1.6, 0.06, -0.9 + Math.sin(a) * 1.6, 1.4, 0.35, 1));
  }
  for (let i = 0; i < 70; i++) {
    const x = -7 + R() * 14, z = -5 + R() * 8;
    if (Math.hypot(x, z + 1) < 1.8) continue;
    const blade = cone(0.02, 0.35 + R() * 0.3, std(i % 2 ? "#b89858" : "#8a7440", { roughness: 0.9 }), x, 0.2, z, 5);
    blade.rotation.set((R() - 0.5) * 0.5, 0, (R() - 0.5) * 0.5); blade.castShadow = false; root.add(blade);
  }
  const fishList: THREE.Group[] = [];
  for (let i = 0; i < 5; i++) {
    const b = new THREE.Group();
    const col = ["#c42a1e", "#3a6ea8", "#e8a02e", "#5a4a8a", "#2a8a6e"][i];
    b.add(ell(0.11, std(col), 0, 0, 0, 1.6, 0.9, 0.8));
    b.add(sph(0.075, std(col), 0.16, 0.06, 0));
    const beak = cone(0.03, 0.1, std("#e8a02e"), 0.27, 0.05, 0, 8); beak.rotation.z = -Math.PI / 2; b.add(beak);
    for (const sz of [-1, 1]) {
      const wing = ell(0.13, std(col), -0.02, 0.06, sz * 0.16, 1.5, 0.18, 0.9);
      wing.rotation.x = sz * 0.5; b.add(wing);
    }
    b.add(ell(0.09, std(col), -0.22, 0.02, 0, 1.4, 0.2, 0.7));
    b.position.set(-5 + i * 2.4, 3.9 + (i % 3) * 0.4, -6.2 - (i % 2)); b.scale.setScalar(0.8);
    root.add(b); fishList.push(b);
  }
  const bubbles: THREE.Mesh[] = [];
  const snowMat = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.9 });
  for (let i = 0; i < 90; i++) {
    const s = sph(0.02 + R() * 0.035, snowMat, -6 + R() * 12, R() * 5, -5 + R() * 7);
    s.castShadow = false; s.receiveShadow = false; bubbles.push(s); root.add(s);
  }
  const frog = makeFrog(1.55);
  frog.g.position.set(0, 0.42, -1.05); frog.g.rotation.y = 0.30;
  root.add(frog.g);
  const small = makeFrog(0.62);
  small.g.position.set(-1.55, 0.08, -0.35); small.g.rotation.y = 0.7;
  root.add(small.g);
  const shell = new THREE.Group(); shell.position.set(0.78, 1.30, -0.85); shell.scale.setScalar(0.95); root.add(shell);
  const membrane = sph(0.52, new THREE.MeshStandardMaterial({ color: "#f2b8c8", transparent: true, opacity: 0.42, roughness: 0.25 }), 0, 0, 0);
  membrane.castShadow = false; shell.add(membrane);
  shell.add(mesh(new THREE.TorusGeometry(0.52, 0.035, 12, 48), std("#d86a8a", { roughness: 0.4 }), 0, 0, 0));
  shell.add(sph(0.20, std("#8a3a6e", { roughness: 0.4 }), -0.08, 0.05, 0.05));
  shell.add(sph(0.09, std("#c86aa8"), -0.08, 0.05, 0.20));
  for (let i = 0; i < 10; i++) {
    const a = R() * Math.PI * 2, rr = 0.28 + R() * 0.15;
    shell.add(ell(0.055, std(i % 2 ? "#e88a5a" : "#7ab86e"), Math.cos(a) * rr, Math.sin(a) * rr, (R() - 0.5) * 0.3, 1.5, 0.7, 0.9));
  }
  const crack1 = new THREE.Group(); shell.add(crack1);
  for (let i = 0; i < 34; i++) {
    const a = R() * Math.PI * 2, rr = Math.sqrt(R()) * 0.42;
    const d = sph(0.032 + R() * 0.02, std("#f2c21e", { roughness: 0.3, emissive: "#8a6400", emissiveIntensity: 0.5 }),
      Math.cos(a) * rr, Math.sin(a) * rr, (R() - 0.5) * 0.5);
    d.castShadow = false; crack1.add(d);
  }
  const crack2 = new THREE.Group(); shell.add(crack2);
  const iceM2 = new THREE.MeshStandardMaterial({ color: "#a8dcf4", transparent: true, opacity: 0.85, roughness: 0.15 });
  for (let i = 0; i < 30; i++) {
    const a = (i / 30) * Math.PI * 2 + R() * 0.2, rr = 0.66 + R() * 0.22;
    const c = cone(0.05 + R() * 0.045, 0.22 + R() * 0.2, iceM2, Math.cos(a) * rr, Math.sin(a) * rr, (R() - 0.5) * 0.35, 6);
    c.rotation.z = a - Math.PI / 2; c.castShadow = false; crack2.add(c);
  }
  const burst = new THREE.Group(); burst.position.set(0.45, 1.0, -0.55); root.add(burst);
  for (let i = 0; i < 26; i++) {
    const d = sph(0.03 + R() * 0.035, std("#f2c21e", { emissive: "#8a6400", emissiveIntensity: 0.6 }),
      (R() - 0.5) * 0.9, (R() - 0.5) * 0.7, (R() - 0.5) * 0.3);
    d.castShadow = false; burst.add(d);
  }
  const ring = mesh(new THREE.TorusGeometry(0.42, 0.035, 12, 44),
    new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.75 }), 0.78, 1.30, -0.8);
  ring.castShadow = false; root.add(ring);
  const spring = new THREE.Group(); spring.position.set(-1.05, 1.55, -0.9); root.add(spring);
  const heartM = std("#c42a34", { roughness: 0.35 });
  spring.add(ell(0.24, heartM, -0.13, 0.12, 0, 1, 1.05, 0.9));
  spring.add(ell(0.24, heartM, 0.13, 0.12, 0, 1, 1.05, 0.9));
  const heartTip = cone(0.30, 0.55, heartM, 0, -0.22, 0, 20); heartTip.rotation.x = Math.PI; heartTip.scale.z = 0.85; spring.add(heartTip);
  spring.add(cyl(0.07, 0.09, 0.3, std("#8a1e28"), 0.1, 0.42, 0, 12));
  spring.add(cyl(0.055, 0.07, 0.26, std("#3a6ea8"), -0.14, 0.40, 0, 12));
  const glass = new THREE.Group(); glass.position.set(0, 0.72, -1.05); root.add(glass);
  const block = box(1.55, 1.35, 1.7, new THREE.MeshStandardMaterial({ color: "#cfeaf8", transparent: true, opacity: 0.14, roughness: 0.08 }), 0, 0, 0);
  block.castShadow = false; glass.add(block);
  for (let i = 0; i < 10; i++) {
    const c = cone(0.06, 0.3, iceM2, (R() - 0.5) * 1.4, 0.72, (R() - 0.5) * 1.5, 6);
    c.castShadow = false; glass.add(c);
  }
  const boards: Record<string, THREE.Group> = {};
  const mkBoard = (key: string, text: string, sub: string, x: number, y: number, accent = "#1a7a9a") => {
    const b = board(text, 1.45, 0.72, "#ffffff", "#12303f", sub, accent);
    b.position.set(x * 0.72, y + 0.22, -2.05); boards[key] = b; root.add(b);
  };
  mkBoard("alaska", "ALASKA", "WOOD FROG", -1.25, 2.35, "#1a7a9a");
  mkBoard("outside", "ICE OUTSIDE", "CELLS STAY SAFE", 1.25, 2.35, "#1a7a9a");
  mkBoard("glucose", "GLUCOSE", "SUGARY ANTIFREEZE", 1.3, 2.3, "#d8a01e");
  mkBoard("pct", "65-70%", "OF BODY WATER = ICE", -1.25, 2.35, "#c42a1e");
  mkBoard("heart", "HEART STOPPED", "ALL WINTER", 1.25, 2.35, "#c42a34");
  mkBoard("months", "WEEKS OR MONTHS", "NO SIGN OF LIFE", -1.2, 2.35, "#3a6ea8");
  mkBoard("spring", "SPRING THAW", "HEART RESTARTS", 1.25, 2.35, "#2a8a4e");
  mkBoard("hops", "FROZEN, THEN\nHOPS AWAY!", "", 0, 2.95, "#c42a1e");
  const stars = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial());
  stars.visible = false; root.add(stars);
  const moon = sph(0.1, std("#ffffff"), 0, -10, 0); moon.visible = false; root.add(moon);
  return {
    shrimp: frog.g, clubR: frog.legR, clubL: frog.legL, head: frog.head,
    eyeL: frog.eyeL, eyeR: frog.eyeR, antennae: frog.ice,
    shell, crack1, crack2, burst, ring, bubbles, boards,
    fish: fishList, kelp, spring, glass, crab: small.g,
    stars, moon, lampGlows: [],
  };
}
