// orangutan-rakus — dunia hutan Leuser 3D volumetrik: kanopi berlapis, pohon
// berlumut, liana Akar Kuning berdaun oval mengkilap, pakis, batu, sungai kecil,
// Rakus orangutan jantan ber-flange (bulu cokelat kemerahan panjang, wajah gelap,
// pipi/flange besar, lengan sangat panjang, jari panjang) duduk di dahan besar.
// Ref: ref-photos/REFERENCES.md. Prop volumetrik PBR, papan teks diegetik berbingkai.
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
  rakus: THREE.Group; armR: THREE.Group; armL: THREE.Group; head: THREE.Group; jaw: THREE.Mesh;
  wound: THREE.Mesh; mash: THREE.Group; scar: THREE.Mesh; droplets: THREE.Mesh[];
  flies: THREE.Group[]; boards: Record<string, THREE.Group>; calTiles: THREE.Group[];
  bacteria: THREE.Group; shield: THREE.Group; rival: THREE.Group; falling: THREE.Group[];
  vine: THREE.Group; heroLeaf: THREE.Group; mortar: THREE.Group; clockHand: THREE.Mesh;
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

  const fur = std("#5a3420", { roughness: 0.98 });
  const furDark = std("#4e2c1c", { roughness: 0.98 });
  const furLight = std("#6e4026", { roughness: 0.98 });
  const faceMat = std("#4a3a34", { roughness: 0.72 });
  const rakus = new THREE.Group(); rakus.position.set(0.08, 0.72, -1.12); root.add(rakus);
  rakus.add(ell(0.46, fur, 0, 0.46, -0.04, 1.05, 1.18, 0.92));
  rakus.add(ell(0.36, furLight, 0, 0.38, 0.20, 0.92, 1.05, 0.62));
  rakus.add(ell(0.40, furDark, 0, 0.78, -0.10, 1.12, 0.82, 0.85));
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const tuft = cone(0.09, 0.42, i % 2 ? fur : furDark, Math.cos(a) * 0.47, 0.30 + R() * 0.25, Math.sin(a) * 0.36 - 0.03, 8);
    tuft.rotation.x = Math.PI; rakus.add(tuft);
  }
  for (const sx of [-1, 1]) {
    rakus.add(tube([[sx * 0.30, 0.22, 0.12], [sx * 0.55, 0.10, 0.34], [sx * 0.38, 0.02, 0.52]], 0.13, fur));
    rakus.add(ell(0.13, faceMat, sx * 0.36, 0.02, 0.58, 0.85, 0.5, 1.35));
    for (let t = 0; t < 4; t++) {
      const toe = cyl(0.022, 0.026, 0.17, faceMat, sx * 0.36 + (t - 1.5) * 0.055, 0.0, 0.74, 8);
      toe.rotation.x = Math.PI / 2 - 0.25; rakus.add(toe);
    }
  }
  const head = new THREE.Group(); head.position.set(0, 1.16, 0.10); rakus.add(head);
  head.add(ell(0.30, furDark, 0, 0.10, -0.06, 1.0, 1.12, 0.95));
  head.add(ell(0.24, faceMat, 0, 0.02, 0.13, 0.92, 1.08, 0.78));
  for (const sx of [-1, 1]) {
    head.add(ell(0.24, std("#54382c", { roughness: 0.8 }), sx * 0.30, 0.02, 0.06, 0.55, 1.25, 0.95));
    head.add(ell(0.075, faceMat, sx * 0.27, 0.30, 0.02, 0.5, 0.8, 0.8));
    head.add(sph(0.045, std("#ffffff", { roughness: 0.25 }), sx * 0.095, 0.13, 0.315));
    head.add(sph(0.024, std("#16100c", { roughness: 0.2 }), sx * 0.095, 0.13, 0.352));
    const brow = box(0.13, 0.035, 0.04, furDark, sx * 0.10, 0.215, 0.31); brow.rotation.z = -sx * 0.18; head.add(brow);
  }
  head.add(ell(0.13, std("#5d463c", { roughness: 0.75 }), 0, -0.10, 0.27, 1.05, 0.78, 0.72));
  for (const sx of [-1, 1]) head.add(sph(0.026, std("#241a16"), sx * 0.045, -0.015, 0.385));
  const jaw = ell(0.105, std("#6a5044", { roughness: 0.75 }), 0, -0.20, 0.26, 1.0, 0.62, 0.72);
  head.add(jaw);
  head.add(ell(0.16, fur, 0, -0.30, 0.10, 1.05, 0.95, 0.8));
  const wound = ell(0.085, std("#c42a2a", { roughness: 0.55 }), -0.335, 0.10, 0.20, 0.45, 1.15, 0.75);
  head.add(wound);
  const scar = ell(0.07, std("#d8b8a8", { roughness: 0.7 }), -0.335, 0.10, 0.205, 0.4, 1.05, 0.7);
  scar.visible = false; head.add(scar);
  const mash = new THREE.Group(); mash.position.set(-0.34, 0.10, 0.27); mash.scale.setScalar(1.55); head.add(mash);
  for (let i = 0; i < 7; i++)
    mash.add(ell(0.055 + R() * 0.03, i % 2 ? leafMat : leafMat2, (R() - 0.5) * 0.07, (R() - 0.5) * 0.17, R() * 0.03, 0.55, 1, 0.7));
  const mkArm = (sx: number) => {
    const arm = new THREE.Group(); arm.position.set(sx * 0.44, 0.86, 0.08); rakus.add(arm);
    arm.add(tube([[0, 0, 0], [sx * 0.22, -0.42, 0.14], [sx * 0.16, -0.80, 0.30]], 0.105, fur));
    arm.add(ell(0.115, furDark, sx * 0.16, -0.84, 0.32, 0.9, 1.15, 0.9));
    for (let t = 0; t < 4; t++) {
      arm.add(tube([[sx * 0.16 + (t - 1.5) * 0.05, -0.92, 0.36],
        [sx * 0.16 + (t - 1.5) * 0.055, -1.06, 0.42], [sx * 0.16 + (t - 1.5) * 0.05, -1.12, 0.34]], 0.021, faceMat));
    }
    return arm;
  };
  const armL = mkArm(-1); const armR = mkArm(1);
  const heroLeaf = leaf(0.62, leafMat2);
  heroLeaf.position.set(-0.74, 0.34, 0.52); heroLeaf.rotation.set(-0.4, 0.2, 0.7); rakus.add(heroLeaf);
  const droplets: THREE.Mesh[] = [];
  for (let i = 0; i < 6; i++) {
    const d = sph(0.028, std("#7ad84a", { roughness: 0.25 }), -0.30 + (R() - 0.5) * 0.12, 1.28 - i * 0.05, 0.42);
    d.visible = false; rakus.add(d); droplets.push(d);
  }
  const rival = new THREE.Group(); rival.position.set(-2.55, 1.55, -2.9); rival.scale.setScalar(0.92); root.add(rival);
  rival.add(ell(0.44, furDark, 0, 0.42, 0, 1.05, 1.15, 0.9));
  rival.add(ell(0.27, furDark, 0, 1.08, 0.05, 1, 1.1, 0.95));
  for (const sx of [-1, 1]) {
    rival.add(ell(0.22, std("#5d4034"), sx * 0.28, 1.08, 0.08, 0.55, 1.2, 0.9));
    rival.add(tube([[sx * 0.42, 0.8, 0], [sx * 0.85, 1.25, 0.1], [sx * 1.05, 1.85, 0]], 0.10, furDark));
  }
  rival.visible = false;

  const vine = new THREE.Group(); vine.position.set(1.72, 0, -1.55); root.add(vine);
  vine.add(tube([[0, 0, 0], [0.28, 1.1, 0.1], [-0.15, 2.2, 0], [0.22, 3.4, -0.1], [0, 4.6, 0]], 0.075, std("#6a7a3a", { roughness: 0.9 })));
  vine.add(tube([[0, 0.05, 0.1], [0.3, -0.02, 0.45], [0.65, 0.03, 0.7]], 0.06, std("#e8c84a", { roughness: 0.7 })));
  for (let i = 0; i < 11; i++) {
    const lf = leaf(0.58 + R() * 0.22, i % 2 ? leafMat : leafMat2);
    lf.position.set((i % 2 ? 0.34 : -0.34), 0.55 + i * 0.38, 0.14);
    lf.rotation.z = (i % 2 ? -0.85 : 0.85) + (R() - 0.5) * 0.3; vine.add(lf);
  }
  const mortar = new THREE.Group(); mortar.position.set(-1.55, 0, -0.75); root.add(mortar);
  mortar.add(cyl(0.30, 0.22, 0.30, std("#7a7f7a", { roughness: 0.8 }), 0, 0.42, 0, 22));
  mortar.add(ell(0.24, leafMat, 0, 0.58, 0, 1, 0.4, 1));
  const pestle = cyl(0.045, 0.06, 0.55, std("#9aa09a"), 0.16, 0.72, 0, 12); pestle.rotation.z = -0.6; mortar.add(pestle);
  mortar.add(box(0.95, 0.09, 0.7, std("#6a4a2c"), 0, 0.24, 0));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) mortar.add(box(0.08, 0.24, 0.08, std("#5a3d24"), sx * 0.4, 0.12, sz * 0.28));
  mortar.visible = false;

  const boards: Record<string, THREE.Group> = {};
  const mkBoard = (key: string, text: string, sub: string, x: number, y: number, accent = "#2a7a3a", bg = "#fff8e8") => {
    const b = board(text, 1.18, 0.62, bg, "#1a2a1a", sub, accent);
    b.position.set(x, y, -1.85); b.visible = false; root.add(b); boards[key] = b; return b;
  };
  mkBoard("akar", "AKAR\nKUNING", "Fibraurea tinctoria", 0.78, 3.02);
  mkBoard("seven", "7 MINUTES", "chewing, not swallowing", -0.78, 3.02, "#c47a1c");
  mkBoard("only", "ONLY THE\nWOUND", "again and again", -0.78, 3.02);
  mkBoard("bandage", "GREEN\nBANDAGE?", "made by Rakus", 0.78, 3.02);
  mkBoard("prove", "CAN'T PROVE\nIT YET", "scientists stay careful", -0.78, 3.02, "#b03a3a");
  mkBoard("first", "FIRST KNOWN\nCASE", "in a wild animal", 0.78, 3.02, "#7a3a9a");
  mkBoard("leuser", "GUNUNG\nLEUSER", "Sumatra, June 2022", -0.78, 3.02, "#1c6a8a");
  const clockHand = box(0.035, 0.30, 0.03, std("#1a2a1a"), 0, 0.12, 0.06);
  const clockGrp = new THREE.Group(); clockGrp.position.set(-0.78, 1.98, -1.8);
  const clockFace = cyl(0.30, 0.30, 0.07, std("#fff8e8"), 0, 0, 0, 28);
  clockFace.rotation.x = Math.PI / 2; clockGrp.add(clockFace);
  clockGrp.add(clockHand); clockGrp.visible = false; root.add(clockGrp);
  boards["clock"] = clockGrp;
  const calTiles: THREE.Group[] = [];
  for (let i = 0; i < 5; i++) {
    const t = board(`DAY\n${i + 1}`, 0.46, 0.58, i === 4 ? "#d8f2c8" : "#fff8e8", "#1a2a1a", i === 4 ? "CLOSED!" : "", i === 4 ? "#2a9a3a" : "#c47a1c");
    t.position.set(-0.96 + i * 0.48, 2.92, -1.9); t.visible = false; root.add(t); calTiles.push(t);
  }
  const bacteria = new THREE.Group(); bacteria.position.set(1.45, 1.95, -1.7); root.add(bacteria);
  for (let i = 0; i < 7; i++) {
    const b = ell(0.13, std(i % 2 ? "#e86a8a" : "#c44a7a", { roughness: 0.5 }),
      (R() - 0.5) * 0.85, (R() - 0.5) * 0.8, (R() - 0.5) * 0.3, 1.7, 0.75, 0.75);
    b.rotation.z = R() * 3; bacteria.add(b);
    for (let k = 0; k < 6; k++) {
      const spike = cyl(0.012, 0.012, 0.16, std("#f2a8c0"), b.position.x + (R() - 0.5) * 0.3, b.position.y + (R() - 0.5) * 0.2, 0.1, 6);
      spike.rotation.z = R() * 3; bacteria.add(spike);
    }
  }
  bacteria.visible = false;
  const shield = new THREE.Group(); shield.position.set(0.55, 1.95, -1.55); root.add(shield);
  const shieldShape = new THREE.Shape();
  shieldShape.moveTo(0, 0.55); shieldShape.lineTo(0.42, 0.38); shieldShape.lineTo(0.42, -0.05);
  shieldShape.quadraticCurveTo(0.42, -0.45, 0, -0.62); shieldShape.quadraticCurveTo(-0.42, -0.45, -0.42, -0.05);
  shieldShape.lineTo(-0.42, 0.38); shieldShape.closePath();
  shield.add(mesh(new THREE.ExtrudeGeometry(shieldShape, { depth: 0.09, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2 }),
    std("#3ab8d8", { roughness: 0.3, metalness: 0.25 })));
  shield.add(sph(0.11, std("#ffd23e", { roughness: 0.35 }), 0, 0.05, 0.13));
  shield.visible = false;
  const flies: THREE.Group[] = [];
  for (let i = 0; i < 5; i++) {
    const fly = new THREE.Group();
    fly.add(ell(0.035, std("#2a2a2a"), 0, 0, 0, 1, 0.85, 1.5));
    for (const sx of [-1, 1])
      fly.add(ell(0.045, std("#e8f4ff", { roughness: 0.2, transparent: true, opacity: 0.75 }), sx * 0.05, 0.035, -0.01, 1.3, 0.25, 0.8));
    fly.visible = false; root.add(fly); flies.push(fly);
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
  const tripod = new THREE.Group(); tripod.position.set(-1.85, 0, 0.55); root.add(tripod);
  for (let i = 0; i < 3; i++) {
    const leg = cyl(0.025, 0.025, 1.05, std("#2a2e33", { metalness: 0.6, roughness: 0.4 }),
      Math.cos(i * 2.1) * 0.28, 0.5, Math.sin(i * 2.1) * 0.28, 8);
    leg.rotation.set(Math.sin(i * 2.1) * 0.5, 0, -Math.cos(i * 2.1) * 0.5); tripod.add(leg);
  }
  tripod.add(box(0.34, 0.22, 0.42, std("#1e2228", { roughness: 0.45 }), 0, 1.12, 0));
  const lens = cyl(0.09, 0.11, 0.3, std("#101418", { roughness: 0.3 }), 0, 1.12, -0.34, 18);
  lens.rotation.x = Math.PI / 2; tripod.add(lens);
  tripod.add(sph(0.035, std("#ff3a3a"), 0.13, 1.26, 0.1));
  const desk = new THREE.Group(); desk.position.set(1.9, 0, 0.45); root.add(desk);
  desk.add(box(1.0, 0.08, 0.62, std("#6a4a2c"), 0, 0.72, 0));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) desk.add(box(0.07, 0.72, 0.07, std("#5a3d24"), sx * 0.43, 0.36, sz * 0.24));
  const notebook = box(0.42, 0.035, 0.55, std("#fff8e8"), -0.15, 0.78, 0); notebook.rotation.y = 0.3; desk.add(notebook);
  desk.add(cyl(0.07, 0.09, 0.2, std("#c47a1c"), 0.32, 0.86, 0.1, 14));
  desk.add(box(0.3, 0.13, 0.2, std("#22303a"), 0.28, 0.83, -0.14));

  return { rakus, armR, armL, head, jaw, wound, mash, scar, droplets, flies, boards, calTiles,
    bacteria, shield, rival, falling, vine, heroLeaf, mortar, clockHand, stars, moon, lampGlows };
}
export const buildShip = buildJungle;
