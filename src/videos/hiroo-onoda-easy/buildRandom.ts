// hiroo-onoda — hutan Lubang Filipina 3D volumetrik: kanopi berlapis, palem kelapa,
// daun pisang, pondok desa, kamp Onoda (tenda, senapan Arisaka, pedang, kelapa,
// pisang, karung beras), selebaran krem tepi merah, kalender 1945-1974.
// Ref: ref-photos/REFERENCES.md (seragam 1974, selebaran, Type 99). Prop PBR.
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
  sub = "", accent = "#2a7a3a"): THREE.Mesh {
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
function board(text: string, w: number, h: number, bg: string, fg: string, sub = "", accent = "#2a7a3a"): THREE.Group {
  const grp = new THREE.Group();
  grp.add(box(w + 0.12, h + 0.12, 0.08, std("#5a3d24", { roughness: 0.9 }), 0, 0, -0.05));
  const p = textPlane(text, w, h, bg, fg, sub, accent); p.position.z = 0.01; grp.add(p);
  for (const sx of [-1, 1]) grp.add(cyl(0.035, 0.045, 1.0, std("#4a3421"), sx * w * 0.38, -h / 2 - 0.45, -0.05, 10));
  return grp;
}
function leaf(len: number, mat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const shape = new THREE.Shape();
  shape.moveTo(0, -len / 2);
  shape.bezierCurveTo(len * 0.34, -len * 0.28, len * 0.34, len * 0.30, 0, len / 2);
  shape.bezierCurveTo(-len * 0.34, len * 0.30, -len * 0.34, -len * 0.28, 0, -len / 2);
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.018, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.01, bevelSegments: 2, curveSegments: 20 });
  g.add(mesh(geo, mat));
  g.add(cyl(0.008, 0.012, len * 0.94, std("#cfe89a", { roughness: 0.6 }), 0, 0, 0.025, 6));
  g.add(cyl(0.012, 0.016, len * 0.22, std("#6a8a3a"), 0, -len * 0.58, 0, 8));
  return g;
}
function tree(x: number, z: number, s: number, R: () => number, mats: THREE.Material[]): THREE.Group {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s);
  const bark = std("#5a4630", { roughness: 0.95 });
  const trunk = cyl(0.16, 0.30, 4.6, bark, 0, 2.3, 0, 14); trunk.rotation.z = (R() - 0.5) * 0.12; g.add(trunk);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + R();
    const root = cone(0.16, 1.0, bark, Math.cos(a) * 0.34, 0.32, Math.sin(a) * 0.34, 8);
    root.rotation.set(Math.sin(a) * 0.7, 0, -Math.cos(a) * 0.7); g.add(root);
  }
  for (let i = 0; i < 4; i++) {
    const a = R() * Math.PI * 2;
    g.add(tube([[0, 3.4 + R() * 0.8, 0], [Math.cos(a) * 0.9, 4.3 + R() * 0.5, Math.sin(a) * 0.9],
      [Math.cos(a) * 1.7, 4.9 + R() * 0.6, Math.sin(a) * 1.7]], 0.07, bark));
  }
  for (let i = 0; i < 9; i++) {
    const a = R() * Math.PI * 2, rr = R() * 1.5;
    g.add(ell(0.85 + R() * 0.55, mats[i % mats.length], Math.cos(a) * rr, 4.9 + R() * 1.1, Math.sin(a) * rr, 1.25, 0.72, 1.25));
  }
  for (let i = 0; i < 6; i++) g.add(ell(0.16, std("#5a8a3a"), (R() - 0.5) * 0.4, 0.6 + R() * 2.6, 0.22, 1, 1.6, 0.4));
  return g;
}

export type JungleSet = {
  camp: THREE.Group; heroLeaflet: THREE.Group; leaflets: THREE.Group[];
  boards: Record<string, THREE.Group>; calTiles: THREE.Group[];
  letters: THREE.Group; falling: THREE.Group[]; palms: THREE.Group[];
  stars: THREE.Points; moon: THREE.Mesh; lampGlows: THREE.Mesh[];
};
export type ShipSet = JungleSet;

export function buildJungle(root: THREE.Object3D): JungleSet {
  const R = rng(1352022);
  const greens = ["#3e8a3a", "#57a047", "#2f7038", "#6db356", "#478f4e"].map((c) => std(c, { roughness: 0.92 }));
  const leafMat = std("#3f9a3f", { roughness: 0.45 });
  const leafMat2 = std("#57b34a", { roughness: 0.45 });

  const ground = mesh(new THREE.CircleGeometry(26, 48), std("#4a7a3a", { roughness: 0.95 }), 0, 0, -6);
  ground.rotation.x = -Math.PI / 2; ground.castShadow = false; root.add(ground);
  const clearing = mesh(new THREE.CircleGeometry(4.6, 40), std("#7a9a4e", { roughness: 0.95 }), 0, 0.012, -0.6);
  clearing.rotation.x = -Math.PI / 2; clearing.castShadow = false; root.add(clearing);
  const stream = mesh(new THREE.PlaneGeometry(11, 1.15, 40, 6),
    std("#3a9ac4", { roughness: 0.18, metalness: 0.1 }), 0, 0.03, 2.55);
  stream.rotation.x = -Math.PI / 2; stream.castShadow = false; root.add(stream);
  for (let i = 0; i < 26; i++) {
    const x = -5 + R() * 10, z = 2.0 + R() * 1.1;
    root.add(ell(0.14 + R() * 0.22, std(i % 3 ? "#8a8f88" : "#6a8a52"), x, 0.06, z, 1.3, 0.55, 1));
  }
  for (let i = 0; i < 130; i++) {
    const x = -6.5 + R() * 13, z = -4.5 + R() * 6.5;
    if (Math.abs(x) < 1.5 && z > -0.4 && z < 1.6) continue;
    const blade = cone(0.035, 0.34 + R() * 0.3, greens[i % greens.length], x, 0.17, z, 6);
    blade.rotation.z = (R() - 0.5) * 0.45; root.add(blade);
  }
  for (let i = 0; i < 22; i++) {
    const x = -6 + R() * 12, z = -4.2 + R() * 5.6;
    if (Math.abs(x) < 1.7 && z > -0.6) continue;
    const fern = new THREE.Group(); fern.position.set(x, 0.05, z);
    for (let k = 0; k < 7; k++) {
      const lf = leaf(0.62, greens[k % greens.length]);
      lf.rotation.set(-0.9, (k / 7) * Math.PI * 2, 0, "YXZ"); lf.position.y = 0.16; fern.add(lf);
    }
    root.add(fern);
  }
  for (let i = 0; i < 30; i++) {
    const x = -6 + R() * 12, z = -3.8 + R() * 5.4;
    root.add(sph(0.05, std(["#ff8ab0", "#ffd23e", "#ffffff", "#ff7a4d"][i % 4], { roughness: 0.5 }), x, 0.16 + R() * 0.12, z));
    root.add(cyl(0.012, 0.012, 0.18, greens[0], x, 0.08, z, 6));
  }
  const treePos: [number, number, number][] = [
    [-7.5, -9, 1.5], [-4.2, -10, 1.7], [-0.8, -11, 1.6], [2.8, -10, 1.75], [6.4, -9, 1.5], [9.5, -8, 1.4],
    [-6.2, -5.5, 1.15], [6.0, -5.8, 1.2], [-4.6, -3.4, 0.95], [4.7, -3.6, 1.0],
    [-3.4, 1.9, 0.8], [3.6, 2.1, 0.85], [-8.8, -4, 1.3], [8.9, -4.2, 1.3],
  ];
  for (const [x, z, s] of treePos) root.add(tree(x, z, s, R, greens));
  for (let i = 0; i < 20; i++) {
    const x = -6.5 + R() * 13, z = -4.8 + R() * 4.6;
    if (Math.abs(x) < 2.0 && z > -2.6) continue;
    root.add(ell(0.42 + R() * 0.4, greens[i % greens.length], x, 0.34, z, 1.3, 0.75, 1.1));
  }
  for (let i = 0; i < 9; i++) {
    const x = -6 + i * 1.5 + R() * 0.6;
    root.add(tube([[x, 6.4, -4.6 - R()], [x + 0.35, 4.4, -4.4], [x - 0.2, 2.6 + R(), -4.2]], 0.035, std("#5a7a3a")));
    for (let k = 0; k < 4; k++) {
      const lf = leaf(0.5, k % 2 ? leafMat : leafMat2);
      lf.position.set(x + (R() - 0.5) * 0.5, 5.6 - k * 0.85, -4.3); lf.rotation.z = (R() - 0.5) * 1.4; root.add(lf);
    }
  }
  for (const sx of [-1, 1]) for (let k = 0; k < 5; k++) {
    const lf = leaf(0.95, k % 2 ? leafMat : leafMat2);
    lf.position.set(sx * (2.15 + R() * 0.5), 3.15 - k * 0.28, 1.55);
    lf.rotation.z = sx * (0.7 + R() * 0.6); root.add(lf);
  }

  for (let i = 0; i < 16; i++) { // dinding semak/kanopi rendah midground
    const x = -5.2 + i * 0.68 + (R() - 0.5) * 0.3;
    root.add(ell(0.55 + R() * 0.35, greens[i % greens.length], x, 1.15 + R() * 0.85, -3.35 - R() * 0.7, 1.35, 0.95, 1.0));
    root.add(ell(0.4 + R() * 0.3, greens[(i + 2) % greens.length], x + 0.3, 0.55 + R() * 0.4, -2.85 - R() * 0.5, 1.3, 0.8, 1.0));
  }
  for (const sx of [-1, 1]) for (let i = 0; i < 7; i++) { // rumpun pakis foreground tepi
    const fern = new THREE.Group(); fern.position.set(sx * (1.75 + R() * 0.8), 0.04, 1.35 + R() * 0.7);
    for (let k = 0; k < 6; k++) {
      const lf = leaf(0.72, greens[k % greens.length]);
      lf.rotation.set(-0.85, (k / 6) * Math.PI * 2, 0, "YXZ"); lf.position.y = 0.2; fern.add(lf);
    }
    root.add(fern);
  }
  const bark = std("#5a4630", { roughness: 0.95 });
  const branch = cyl(0.17, 0.21, 4.6, bark, 0, 0.82, -1.18, 18);
  branch.rotation.z = Math.PI / 2 - 0.05; root.add(branch);
  root.add(tube([[-2.2, 0, -1.7], [-2.05, 1.4, -1.45], [-1.9, 3.2, -1.6]], 0.24, bark));
  root.add(tube([[2.25, 0, -1.75], [2.1, 1.5, -1.5], [2.0, 3.4, -1.65]], 0.24, bark));
  for (let i = 0; i < 8; i++) root.add(ell(0.2, greens[i % greens.length], -2 + i * 0.55, 0.80, -1.38, 1.3, 0.5, 0.8));


  // ---- palem kelapa Filipina ----
  const palms: THREE.Group[] = [];
  const palmPos: [number, number, number][] = [[-3.1, -2.6, 1.0], [3.2, -2.8, 1.05], [-4.4, -1.2, 0.85], [4.5, -1.4, 0.9], [-2.4, -4.2, 1.15], [2.6, -4.4, 1.1]];
  for (const [px, pz, ps] of palmPos) {
    const palm = new THREE.Group(); palm.position.set(px, 0, pz); palm.scale.setScalar(ps); root.add(palm); palms.push(palm);
    const lean = px < 0 ? 0.35 : -0.35;
    palm.add(tube([[0, 0, 0], [lean * 0.4, 1.6, 0], [lean, 3.2, 0]], 0.11, std("#8a7a5a", { roughness: 0.95 })));
    for (let k = 0; k < 9; k++) {
      const a = (k / 9) * Math.PI * 2;
      const frond = leaf(1.5, k % 2 ? leafMat : leafMat2);
      frond.position.set(lean + Math.cos(a) * 0.55, 3.35 - Math.abs(Math.sin(a)) * 0.15, Math.sin(a) * 0.55);
      frond.rotation.set(Math.sin(a) * 1.05, 0, -Math.cos(a) * 1.05 + (Math.cos(a) > 0 ? -0.5 : 0.5));
      palm.add(frond);
    }
    for (let k = 0; k < 5; k++) palm.add(sph(0.11, std("#6a8a3a", { roughness: 0.7 }), lean + (R() - 0.5) * 0.3, 3.05, (R() - 0.5) * 0.3));
  }
  // daun pisang lebar foreground
  for (const sx of [-1, 1]) for (let k = 0; k < 4; k++) {
    const bl = leaf(1.25, k % 2 ? leafMat2 : leafMat);
    bl.position.set(sx * (2.5 + R() * 0.4), 1.15 + k * 0.32, 1.15);
    bl.rotation.z = sx * (0.95 + R() * 0.35); root.add(bl);
  }
  // ---- pondok desa Lubang ----
  const hut = (hx: number, hz: number, hs: number) => {
    const g = new THREE.Group(); g.position.set(hx, 0, hz); g.scale.setScalar(hs); root.add(g);
    g.add(box(1.5, 1.05, 1.15, std("#c8a878", { roughness: 0.9 }), 0, 0.62, 0));
    for (let i = 0; i < 5; i++) g.add(box(1.54, 0.045, 1.19, std("#a8885c"), 0, 0.25 + i * 0.2, 0));
    const roof = cone(1.25, 0.85, std("#8a6a3a", { roughness: 0.98 }), 0, 1.58, 0, 4);
    roof.rotation.y = Math.PI / 4; roof.scale.set(1.15, 1, 0.95); g.add(roof);
    g.add(box(0.42, 0.78, 0.06, std("#4a3421"), -0.3, 0.5, 0.6));
    g.add(box(0.4, 0.4, 0.06, std("#ffe8a8", { roughness: 0.35 }), 0.38, 0.78, 0.6));
    g.add(box(0.46, 0.05, 0.08, std("#5a3d24"), 0.38, 0.78, 0.62));
    for (const sx of [-1, 1]) g.add(cyl(0.05, 0.05, 0.35, std("#5a4630"), sx * 0.65, 0.08, 0.45, 8));
    return g;
  };
  hut(-3.35, -3.1, 1.05); hut(3.45, -3.3, 0.95); hut(-4.7, -4.6, 0.8); hut(4.8, -4.8, 0.85);

  // ---- kamp Onoda tengah-belakang ----
  const camp = new THREE.Group(); camp.position.set(0, 0, -1.55); root.add(camp);
  const tentShape = new THREE.Shape();
  tentShape.moveTo(-0.85, 0); tentShape.lineTo(0, 1.05); tentShape.lineTo(0.85, 0); tentShape.closePath();
  const tent = mesh(new THREE.ExtrudeGeometry(tentShape, { depth: 1.35, bevelEnabled: false }),
    std("#6a7048", { roughness: 0.95 }), -1.55, 0.02, -0.65);
  camp.add(tent);
  camp.add(box(0.62, 0.82, 0.05, std("#3f442c"), -1.55, 0.42, 0.72));
  // api unggun batu + kayu (tanpa api besar)
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    camp.add(ell(0.11, std("#7a7f7a"), 1.45 + Math.cos(a) * 0.34, 0.07, 0.55 + Math.sin(a) * 0.3, 1.2, 0.65, 1));
  }
  for (let i = 0; i < 3; i++) {
    const log = cyl(0.045, 0.055, 0.62, std("#5a3d24"), 1.45, 0.1, 0.55, 8);
    log.rotation.set(Math.PI / 2.4, 0, i * 1.05); camp.add(log);
  }
  camp.add(ell(0.16, std("#ff9a3a", { roughness: 0.4, emissive: "#cc5a00", emissiveIntensity: 0.55 }), 1.45, 0.2, 0.55, 0.8, 1.25, 0.8));
  // senapan Arisaka Type 99 bersandar: stok kayu panjang, laras, bolt, magasin
  const rifle = new THREE.Group(); rifle.position.set(0.92, 0, 0.35); rifle.rotation.z = -0.16; camp.add(rifle);
  rifle.add(box(0.075, 1.05, 0.11, std("#6a4526", { roughness: 0.75 }), 0, 0.55, 0));
  rifle.add(box(0.09, 0.34, 0.13, std("#5a3a20", { roughness: 0.8 }), 0.015, 0.16, 0));
  rifle.add(cyl(0.021, 0.021, 0.72, std("#2c2f33", { metalness: 0.75, roughness: 0.35 }), 0, 1.32, 0.015, 10));
  rifle.add(sph(0.035, std("#2c2f33", { metalness: 0.75, roughness: 0.35 }), 0.075, 0.92, 0.02));
  rifle.add(box(0.05, 0.16, 0.09, std("#3a3e42", { metalness: 0.6, roughness: 0.45 }), 0, 0.72, 0.075));
  rifle.add(box(0.03, 0.09, 0.03, std("#2c2f33"), 0, 1.7, 0.015));
  // pedang dalam sarung + ransel + botol
  const sword = new THREE.Group(); sword.position.set(1.14, 0.02, 0.42); sword.rotation.z = 0.22; camp.add(sword);
  sword.add(box(0.055, 0.92, 0.09, std("#3a3428", { roughness: 0.6 }), 0, 0.48, 0));
  sword.add(cyl(0.028, 0.028, 0.24, std("#2a2118"), 0, 1.05, 0, 8));
  sword.add(cyl(0.075, 0.075, 0.025, std("#b89a4a", { metalness: 0.6, roughness: 0.4 }), 0, 0.94, 0, 16));
  camp.add(ell(0.34, std("#7a7a52", { roughness: 0.95 }), -0.75, 0.34, 0.55, 1, 1.25, 0.78));
  camp.add(box(0.5, 0.14, 0.3, std("#5f5f3e"), -0.75, 0.78, 0.55));
  camp.add(cyl(0.09, 0.1, 0.3, std("#4a6a5a", { metalness: 0.4, roughness: 0.5 }), -0.32, 0.16, 0.68, 14));
  // kelapa + pisang + karung beras petani
  for (let i = 0; i < 7; i++)
    camp.add(sph(0.15, std(i % 2 ? "#6a8a3a" : "#7a5a34", { roughness: 0.75 }), -1.15 + (i % 4) * 0.3, 0.14 + Math.floor(i / 4) * 0.24, 1.05 + (i % 2) * 0.12));
  camp.add(sph(0.14, std("#f4ecd8"), -0.55, 0.15, 1.22));
  for (let i = 0; i < 5; i++) camp.add(ell(0.07, std("#f2c93a", { roughness: 0.55 }), -1.62 + (i % 3) * 0.13, 0.1 + Math.floor(i / 3) * 0.12, 1.05, 0.7, 1.7, 0.7));
  const sack = ell(0.36, std("#d8c8a0", { roughness: 0.95 }), 1.95, 0.36, 0.15, 1, 1.2, 0.85); camp.add(sack);
  const sackLabel = textPlane("RICE", 0.42, 0.24, "#fff8e8", "#5a4630", "", "#c47a1c");
  sackLabel.position.set(1.95, 0.42, 0.48); camp.add(sackLabel);

  // ---- selebaran hero krem tepi merah (ref selebaran WWII) ----
  const heroLeaflet = new THREE.Group(); heroLeaflet.position.set(0, 2.42, -1.72); root.add(heroLeaflet);
  heroLeaflet.add(box(1.24, 1.5, 0.035, std("#b03a2a", { roughness: 0.85 }), 0, 0, -0.02));
  const heroFace = textPlane("THE WAR\nIS OVER", 1.12, 1.38, "#f4e8c8", "#8a2018", "JAPAN SURRENDERED - 1945", "#b03a2a");
  heroFace.position.z = 0.012; heroLeaflet.add(heroFace);
  heroLeaflet.visible = false;
  const leaflets: THREE.Group[] = [];
  for (let i = 0; i < 16; i++) {
    const lf = new THREE.Group();
    lf.add(box(0.3, 0.4, 0.012, std("#b03a2a"), 0, 0, -0.006));
    const face = textPlane("1945", 0.26, 0.36, "#f4e8c8", "#8a2018", "", "#b03a2a");
    face.position.z = 0.006; lf.add(face);
    const face2 = textPlane("1945", 0.26, 0.36, "#f4e8c8", "#8a2018", "", "#b03a2a");
    face2.position.z = -0.018; face2.rotation.y = Math.PI; lf.add(face2);
    lf.position.set(-2.4 + R() * 4.8, 1 + R() * 3.2, -2.2 + R() * 2.4);
    lf.visible = false; root.add(lf); leaflets.push(lf);
  }
  // surat + foto keluarga + koran
  const letters = new THREE.Group(); letters.position.set(0, 0, -0.9); root.add(letters);
  for (let i = 0; i < 6; i++) {
    const env = box(0.52, 0.34, 0.02, std(i % 2 ? "#fff4dc" : "#f4e2bc"), -0.85 + (i % 3) * 0.42, 0.35 + Math.floor(i / 3) * 0.4, 0);
    env.rotation.z = (R() - 0.5) * 0.35; letters.add(env);
  }
  const photo = board("FAMILY\nPHOTO", 0.52, 0.62, "#e8dcc0", "#4a3421", "1952", "#8a6a3a");
  photo.position.set(0.72, 0.72, 0); letters.add(photo);
  const news = board("NEWS-\nPAPER", 0.58, 0.72, "#f8f4e8", "#2a2a2a", "WAR ENDED", "#5a5a5a");
  news.position.set(1.42, 0.78, -0.1); letters.add(news);
  letters.visible = false;

  const boards: Record<string, THREE.Group> = {};
  const mkBoard = (key: string, text: string, sub: string, x: number, y: number, accent = "#2a7a3a", bg = "#fff8e8") => {
    const b = board(text, 1.3, 0.66, bg, "#1a2a1a", sub, accent);
    b.position.set(x, y, -1.95); b.visible = false; root.add(b); boards[key] = b; return b;
  };
  mkBoard("lubang", "LUBANG\n1944", "Philippines", -0.85, 3.05, "#1c6a8a");
  mkBoard("never", "NEVER\nSURRENDER", "we will come back for you", 0.85, 3.05, "#b03a2a");
  mkBoard("fake", "FAKE?", "he trusted none of them", 0.85, 3.05, "#b03a2a", "#f8e0d8");
  mkBoard("victims", "ABOUT 30\nISLANDERS KILLED", "Lubang paid the price", 0, 3.12, "#3a3a3a", "#e8e2d4");
  mkBoard("families", "LUBANG\nFAMILIES", "the war never ended for them", 0.85, 3.05, "#5a4630", "#f0e8d8");
  mkBoard("alone", "ALONE\n1972", "one surrendered, two died", 0.85, 3.05, "#3a4a6a");
  mkBoard("march", "MARCH 9\n1974", "Major Taniguchi relieves him", 0, 3.12, "#2a7a3a", "#e4f2d8");
  mkBoard("true", "TRUE ALL\nALONG", "the leaflet was right", 0.85, 3.05, "#c47a1c");
  const calTiles: THREE.Group[] = [];
  const years = ["1945", "1955", "1965", "1972", "1974"];
  for (let i = 0; i < 5; i++) {
    const t = board(years[i], 0.5, 0.6, i === 4 ? "#d8f2c8" : "#fff8e8", "#1a2a1a", i === 4 ? "29 YEARS" : "", i === 4 ? "#2a9a3a" : "#c47a1c");
    t.position.set(-1.04 + i * 0.52, 2.98, -2.0); t.visible = false; root.add(t); calTiles.push(t);
  }
  const falling: THREE.Group[] = [];
  for (let i = 0; i < 10; i++) {
    const lf = leaf(0.34, i % 2 ? leafMat : leafMat2);
    lf.position.set(-3 + R() * 6, 2 + R() * 3, -2.5 + R() * 2); root.add(lf); falling.push(lf);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(3), 3));
  const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: "#ffffff", size: 0.1 }));
  stars.visible = false; root.add(stars);
  const moon = sph(0.4, std("#f4ecd8"), 6, 7, -14); moon.visible = false; root.add(moon);
  const lampGlows: THREE.Mesh[] = [];
  return { camp, heroLeaflet, leaflets, boards, calTiles, letters, falling, palms, stars, moon, lampGlows };
}
export const buildShip = buildJungle;
