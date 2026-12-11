// mansa-musa-gold — dunia 3D volumetrik satu dunia koheren: plaza gerbang
// Kairo abad-14 (batu pasir, gerbang melengkung, minaret Mamluk, kubah,
// tembok citadel, piramida jauh, pohon palem, kios pasar) + karavan unta
// Sahara BESAR bermuatan karung/peti emas di latar (unta volumetrik: badan,
// punuk, leher melengkung, 4 kaki, pelana warna-warni) + meja pasar
// (timbangan emas, koin, ledger "25 -> 22") + meja payoff (peti emas kosong
// + ledger pinjaman). Prop volumetrik PBR, bukan kartu (kecuali papan teks
// diegetik berbingkai kayu + halaman harga tipis).
// Nama field warisan template scilly dipertahankan (ship=karavan, sea=pasir,
// cannon=timbangan, treaty=ledger) supaya world.ts minim berubah.
import * as THREE from "three";
import { rep, cobble, stoneHD, planksHD, plaster } from "./paint";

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

const GOLD = () => std("#e8b93b", { roughness: 0.28, metalness: 0.85, emissive: "#5a3d05" });
const GOLD2 = () => std("#f6d365", { roughness: 0.22, metalness: 0.9, emissive: "#6a4a08" });

export function textPlane(text: string, w: number, h: number, bg = "#ffffff", fg = "#1a2433",
  sub = "", accent = "#b8860b"): THREE.Mesh {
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
function board(text: string, w: number, h: number, bg: string, fg: string, sub = "", accent = "#b8860b"): THREE.Group {
  const grp = new THREE.Group();
  grp.add(box(w + 0.12, h + 0.12, 0.08, std("#5a3d24", { roughness: 0.9 }), 0, 0, -0.05));
  const p = textPlane(text, w, h, bg, fg, sub, accent); p.position.z = 0.01; grp.add(p);
  for (const sx of [-1, 1]) grp.add(cyl(0.035, 0.045, 1.1, std("#4a3421"), sx * w * 0.38, -h / 2 - 0.5, -0.05, 10));
  return grp;
}

export function caravanBanner(w = 1.5, h = 1.0): THREE.Group {
  const g = new THREE.Group();
  g.add(box(w, h, 0.03, std("#14663c", { roughness: 0.95 }), w / 2, 0, 0));
  g.add(box(w, h * 0.18, 0.04, GOLD(), w / 2, h * 0.32, 0));
  g.add(box(w, h * 0.18, 0.04, GOLD(), w / 2, -h * 0.32, 0));
  const orb = sph(0.16, GOLD2(), w / 2, 0, 0.04); orb.scale.z = 0.35; g.add(orb);
  return g;
}
export function cairoBanner(w = 1.5, h = 1.0): THREE.Group {
  const g = new THREE.Group();
  g.add(box(w, h, 0.03, std("#7a1f2b", { roughness: 0.95 }), w / 2, 0, 0));
  g.add(box(w, h * 0.2, 0.04, std("#f2e7cf"), w / 2, 0, 0));
  const orb = sph(0.15, GOLD2(), w / 2, 0, 0.04); orb.scale.z = 0.35; g.add(orb);
  return g;
}

// ---------------- unta karavan bermuatan emas ----------------
export function makeCamel(blanketCol: string, load: "gold" | "sacks" | "chest"): THREE.Group {
  const g = new THREE.Group();
  const hide = std("#b98a58", { roughness: 0.95 });
  const hideDark = std("#a67c50", { roughness: 0.95 });
  const body = sph(1, hide, 0, 1.62, 0); body.scale.set(1.25, 0.72, 0.58); g.add(body);
  const belly = sph(1, hideDark, 0, 1.42, 0); belly.scale.set(1.1, 0.55, 0.5); g.add(belly);
  const hump = sph(0.52, hide, -0.05, 2.32, 0); hump.scale.set(1.05, 0.95, 0.72); g.add(hump);
  g.add(tube([[0.95, 1.75, 0], [1.35, 2.25, 0], [1.5, 2.85, 0]], 0.21, hide));
  const head = box(0.62, 0.34, 0.34, hide, 1.72, 3.02, 0); head.rotation.z = -0.18; g.add(head);
  const snout = box(0.4, 0.24, 0.26, hideDark, 2.08, 2.92, 0); snout.rotation.z = -0.1; g.add(snout);
  for (const sz of [-1, 1]) {
    g.add(cone(0.07, 0.2, hideDark, 1.48, 3.28, sz * 0.15, 8));
    g.add(sph(0.045, std("#1a120a", { roughness: 0.3 }), 1.82, 3.1, sz * 0.18));
  }
  g.add(tube([[1.95, 2.85, 0], [1.45, 2.3, 0.1], [0.9, 2.0, 0.15]], 0.025, std("#5a3d24")));
  g.add(sph(0.09, GOLD2(), 1.5, 2.32, 0.16));
  for (const [lx, lz] of [[0.78, 0.34], [0.78, -0.34], [-0.82, 0.34], [-0.82, -0.34]] as [number, number][]) {
    g.add(cyl(0.13, 0.1, 0.85, hide, lx, 1.02, lz, 12));
    g.add(cyl(0.085, 0.07, 0.75, hideDark, lx + (lx > 0 ? 0.05 : -0.05), 0.42, lz, 12));
    const foot = sph(0.13, hideDark, lx + (lx > 0 ? 0.1 : -0.02), 0.07, lz); foot.scale.set(1.5, 0.5, 1.1); g.add(foot);
    g.add(sph(0.12, hide, lx, 0.72, lz));
  }
  g.add(tube([[-1.22, 1.95, 0], [-1.42, 1.45, 0.05], [-1.38, 1.05, 0.05]], 0.05, hideDark));
  g.add(cone(0.09, 0.3, std("#5a4028"), -1.38, 0.92, 0.05, 8));
  g.add(box(1.15, 0.16, 1.25, std(blanketCol, { roughness: 0.95 }), -0.05, 2.52, 0));
  for (const sz of [-1, 1]) {
    g.add(box(1.15, 0.55, 0.07, std(blanketCol, { roughness: 0.95 }), -0.05, 2.2, sz * 0.62));
    g.add(box(1.15, 0.12, 0.08, GOLD(), -0.05, 1.98, sz * 0.62));
  }
  g.add(box(0.7, 0.22, 0.6, std("#6a4a2c", { roughness: 0.9 }), -0.05, 2.68, 0));
  for (const sz of [-1, 1]) {
    if (load === "chest") {
      g.add(box(0.72, 0.5, 0.34, std("#6a4a2c", { roughness: 0.9 }), -0.05, 2.15, sz * 0.82));
      g.add(box(0.74, 0.12, 0.36, GOLD(), -0.05, 2.42, sz * 0.82));
      g.add(box(0.16, 0.2, 0.06, GOLD2(), -0.05, 2.2, sz * 1.0));
    } else {
      const sack = sph(0.42, std(load === "gold" ? "#d9b45a" : "#b8a888", { roughness: 0.95 }), -0.05, 2.12, sz * 0.8);
      sack.scale.set(1.05, 1.15, 0.75); g.add(sack);
      g.add(cyl(0.13, 0.2, 0.22, std("#8a6a3c"), -0.05, 2.62, sz * 0.8, 10));
      if (load === "gold") for (let i = 0; i < 5; i++)
        g.add(sph(0.07, GOLD2(), -0.25 + i * 0.11, 2.68, sz * 0.8 + (i % 2 ? 0.06 : -0.06)));
    }
  }
  return g;
}

function makePalm(s = 1): THREE.Group {
  const g = new THREE.Group();
  const trunkMat = std("#8a6a48", { roughness: 1 });
  let x = 0, y = 0;
  for (let i = 0; i < 6; i++) {
    const seg = cyl(0.13 * s - i * 0.008 * s, 0.15 * s - i * 0.008 * s, 0.75 * s, trunkMat, x, y + 0.37 * s, 0, 10);
    seg.rotation.z = -0.024 * i; g.add(seg);
    x += 0.0315 * s * i; y += 0.72 * s;
  }
  const greens = ["#3f8f3a", "#4da544", "#5cb84e", "#357a30"];
  for (let i = 0; i < 9; i++) {
    const ang = (i / 9) * Math.PI * 2;
    g.add(tube([[x, y + 0.1 * s, 0],
      [x + Math.cos(ang) * 1.1 * s, y + 0.75 * s, Math.sin(ang) * 1.1 * s],
      [x + Math.cos(ang) * 2.0 * s, y + 0.15 * s, Math.sin(ang) * 2.0 * s]], 0.055 * s, std(greens[i % 4], { roughness: 0.95 })));
    const leaf = sph(0.5 * s, std(greens[(i + 1) % 4], { roughness: 0.95 }),
      x + Math.cos(ang) * 1.55 * s, y + 0.42 * s, Math.sin(ang) * 1.55 * s);
    leaf.scale.set(1.5, 0.28, 0.6); leaf.rotation.y = -ang; g.add(leaf);
  }
  for (let i = 0; i < 7; i++) g.add(sph(0.09 * s, std("#e8862a"), x + Math.cos(i * 2.4) * 0.28 * s, y - 0.12 * s, Math.sin(i * 2.4) * 0.28 * s));
  return g;
}

function makeBird(): { group: THREE.Group; wingL: THREE.Mesh; wingR: THREE.Mesh } {
  const g = new THREE.Group(); const white = std("#f6efdd", { roughness: 0.9 });
  const body = sph(0.16, white, 0, 0, 0); body.scale.set(1.7, 0.8, 0.8); g.add(body);
  g.add(sph(0.11, white, 0.26, 0.07, 0));
  const beak = cone(0.035, 0.22, std("#f2a81c"), 0.44, 0.05, 0, 8); beak.rotation.z = -Math.PI / 2; g.add(beak);
  const wingL = box(0.34, 0.03, 0.85, white, 0, 0.06, 0.48);
  const wingR = box(0.34, 0.03, 0.85, white, 0, 0.06, -0.48);
  g.add(wingL, wingR);
  return { group: g, wingL, wingR };
}

function makeTable(w = 2.4): THREE.Group {
  const g = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ map: rep(planksHD(), 2, 1), color: "#9a6c3e", roughness: 0.85 });
  g.add(box(w, 0.12, 1.15, wood, 0, 0.92, 0));
  for (const sx of [-1, 1]) for (const sz of [-1, 1])
    g.add(box(0.11, 0.92, 0.11, std("#5a3d24"), sx * (w / 2 - 0.14), 0.46, sz * 0.46));
  g.add(box(w - 0.2, 0.09, 0.95, std("#6a4a2c"), 0, 0.18, 0));
  return g;
}
export function makeLedger(len = 1.7): THREE.Group {
  const g = new THREE.Group();
  const paper = std("#f6ecd4", { roughness: 0.95 });
  g.add(box(len, 0.035, 0.95, paper, 0, 0.02, 0));
  const lines = textPlane("GOLD\n25 → 22", len * 0.66, 0.72, "#f6ecd4", "#3a2c18", "DIRHAMS", "#b8860b");
  lines.rotation.x = -Math.PI / 2; lines.position.y = 0.045; g.add(lines);
  for (const sx of [-1, 1]) {
    const roll = cyl(0.13, 0.13, 0.98, paper, sx * len / 2, 0.1, 0, 18);
    roll.rotation.x = Math.PI / 2; g.add(roll);
    g.add(sph(0.09, GOLD(), sx * len / 2, 0.1, 0.55));
    g.add(sph(0.09, GOLD(), sx * len / 2, 0.1, -0.55));
  }
  for (let i = 0; i < 8; i++)
    g.add(cyl(0.075, 0.075, 0.025, GOLD2(), -len * 0.38 + (i % 4) * 0.17, 0.06, 0.3 - Math.floor(i / 4) * 0.55, 16));
  return g;
}
export function makeQuill(): THREE.Group {
  const g = new THREE.Group();
  g.add(cyl(0.01, 0.016, 0.44, std("#e8e2d2"), 0, 0.22, 0, 8));
  const feather = sph(0.105, std("#ffffff", { roughness: 0.95 }), 0.04, 0.38, 0);
  feather.scale.set(0.5, 1.55, 0.14); feather.rotation.z = -0.28; g.add(feather);
  const tip = cone(0.025, 0.1, std("#1a2433"), 0, -0.03, 0, 8); tip.rotation.x = Math.PI; g.add(tip);
  return g;
}
function makeGoldPile(s = 1): THREE.Group {
  const g = new THREE.Group();
  for (let layer = 0; layer < 3; layer++)
    for (let i = 0; i < 4 - layer; i++) {
      const bar = box(0.52 * s, 0.16 * s, 0.26 * s, layer % 2 ? GOLD() : GOLD2(),
        (i - (3 - layer) / 2) * 0.56 * s, 0.09 * s + layer * 0.17 * s, (layer % 2 ? 0.1 : -0.05) * s);
      bar.rotation.y = (layer % 2 ? 0.12 : -0.08); g.add(bar);
    }
  for (let i = 0; i < 14; i++)
    g.add(cyl(0.09 * s, 0.09 * s, 0.03 * s, GOLD2(), (Math.sin(i * 2.7) * 0.85) * s, 0.03 * s + (i % 3) * 0.035 * s, (0.55 + Math.cos(i * 1.9) * 0.3) * s, 16));
  return g;
}
function makeMinaret(h: number): THREE.Group {
  const g = new THREE.Group();
  const stone = new THREE.MeshStandardMaterial({ map: rep(stoneHD(), 2, 3), color: "#e6d3ae", roughness: 0.95 });
  g.add(box(1.15, h * 0.42, 1.15, stone, 0, h * 0.21, 0));
  g.add(cyl(0.52, 0.62, h * 0.3, stone, 0, h * 0.57, 0, 14));
  g.add(cyl(0.78, 0.6, 0.34, std("#c9b183"), 0, h * 0.74, 0, 14));
  g.add(cyl(0.4, 0.48, h * 0.14, stone, 0, h * 0.81 + 0.17, 0, 12));
  g.add(cone(0.55, h * 0.16, std("#2a7a6a", { roughness: 0.7 }), 0, h * 0.95, 0, 14));
  g.add(sph(0.11, GOLD2(), 0, h * 1.04, 0));
  for (let i = 0; i < 3; i++)
    g.add(box(0.3, 0.62, 0.08, std("#3a2c18"), 0, h * (0.2 + i * 0.24), 0.6));
  return g;
}
function makeDomeHouse(w: number, h: number, wallCol: string): THREE.Group {
  const g = new THREE.Group();
  const wall = new THREE.MeshStandardMaterial({ map: rep(plaster(), 2, 1), color: wallCol, roughness: 0.92 });
  g.add(box(w, h, w * 0.85, wall, 0, h / 2, 0));
  const dome = sph(w * 0.42, std("#2a7a6a", { roughness: 0.65 }), 0, h + w * 0.1, 0);
  dome.scale.y = 0.85; g.add(dome);
  g.add(sph(0.09, GOLD2(), 0, h + w * 0.48, 0));
  g.add(box(0.5, 1.0, 0.08, std("#5a3d24"), -w * 0.2, 0.5, w * 0.44));
  for (const wx of [w * 0.26, -w * 0.26])
    g.add(box(0.42, 0.7, 0.08, std("#ffe2a0", { emissive: "#7a5510", roughness: 0.3 }), wx, h * 0.66, w * 0.44));
  for (let i = 0; i < 3; i++)
    g.add(box(0.26, 0.5, 0.07, std("#4a3826"), -w * 0.3 + i * w * 0.3, h * 0.34, w * 0.44));
  return g;
}

export type MansaSet = {
  harbour: THREE.Group; archive: THREE.Group; signing: THREE.Group;
  ship: THREE.Group; shipFlag: THREE.Group; boats: THREE.Group[];
  gulls: { group: THREE.Group; wingL: THREE.Mesh; wingR: THREE.Mesh }[];
  sea: THREE.Mesh; heroBoard: THREE.Group; board1651: THREE.Group; board1986: THREE.Group;
  calendarPages: THREE.Group[]; treaty: THREE.Group; quill: THREE.Group;
  signQuill: THREE.Group; signDoc: THREE.Group; flagsWave: THREE.Group[];
  chest: THREE.Group; cannon: THREE.Group; lampGlow: THREE.Mesh;
};

export function buildMansa(root: THREE.Object3D): MansaSet {
  const R = rng(1341324);
  const harbour = new THREE.Group(); root.add(harbour);
  const sandMat = new THREE.MeshStandardMaterial({ map: rep(cobble(), 30, 18), color: "#e3c288", roughness: 1 });
  const sandGeo = new THREE.PlaneGeometry(280, 160, 72, 36);
  const sp = sandGeo.attributes.position;
  for (let i = 0; i < sp.count; i++) {
    const x = sp.getX(i), y = sp.getY(i);
    sp.setZ(i, 0.35 * Math.sin(x * 0.11 + y * 0.07) + 0.22 * Math.cos(x * 0.05 - y * 0.13));
  }
  sandGeo.computeVertexNormals();
  const sea = mesh(sandGeo, sandMat, 0, -0.55, -58);
  sea.rotation.x = -Math.PI / 2; sea.castShadow = false; harbour.add(sea);
  for (let i = 0; i < 7; i++) {
    const dune = sph(1, std("#e8c98f", { roughness: 1 }), -34 + i * 11 + R() * 4, -1.4, -30 - R() * 14);
    dune.scale.set(9 + R() * 5, 2.6 + R() * 1.4, 6); dune.castShadow = false; harbour.add(dune);
  }
  for (const [px, pz, ps] of [[-26, -46, 13], [-15, -52, 9.5], [-35, -55, 8]] as [number, number, number][]) {
    const pyr = cone(ps * 0.72, ps * 0.62, std("#dcbd85", { roughness: 1 }), px, ps * 0.31 - 0.4, pz, 4);
    pyr.rotation.y = Math.PI / 4; pyr.castShadow = false; harbour.add(pyr);
  }
  const plazaMat = new THREE.MeshStandardMaterial({ map: rep(cobble(), 22, 12), color: "#d9bd8f", roughness: 0.95 });
  harbour.add(box(30, 0.7, 14, plazaMat, 0, -0.35, 1.8));
  harbour.add(box(2.3, 0.06, 11, std("#7a1f2b", { roughness: 1 }), 0, 0.03, -0.6));
  harbour.add(box(2.6, 0.04, 11, GOLD(), 0, 0.015, -0.6));
  const gateStone = new THREE.MeshStandardMaterial({ map: rep(stoneHD(), 6, 3), color: "#e2c99c", roughness: 0.95 });
  for (const sx of [-1, 1]) {
    harbour.add(box(2.6, 6.4, 1.6, gateStone, sx * 3.6, 3.2, -7.2));
    harbour.add(cyl(1.5, 1.7, 0.5, std("#c9b183"), sx * 3.6, 6.65, -7.2, 14));
    const dome = sph(1.25, std("#2a7a6a", { roughness: 0.65 }), sx * 3.6, 7.3, -7.2); dome.scale.y = 0.9; harbour.add(dome);
    harbour.add(sph(0.14, GOLD2(), sx * 3.6, 8.55, -7.2));
    harbour.add(box(0.7, 1.3, 0.1, std("#3a2c18"), sx * 3.6, 4.4, -6.35));
    harbour.add(box(9.5, 4.4, 1.3, gateStone, sx * 9.4, 2.2, -7.4));
    for (let i = 0; i < 6; i++)
      harbour.add(box(0.7, 0.7, 1.35, gateStone, sx * (5.6 + i * 1.55), 4.75, -7.4));
  }
  harbour.add(box(4.8, 1.5, 1.6, gateStone, 0, 5.65, -7.2));
  harbour.add(mesh(new THREE.TorusGeometry(2.3, 0.42, 12, 28, Math.PI), std("#c9a86a", { roughness: 0.9 }), 0, 3.1, -6.35));
  harbour.add(box(4.6, 0.5, 0.3, GOLD(), 0, 4.85, -6.32));
  const houseSpots: [number, number, number, string][] = [
    [-8.8, -11.5, 3.0, "#f2e2c4"], [-12.5, -13, 3.6, "#e8d3ac"], [8.9, -11.5, 3.1, "#f6e8cc"],
    [12.8, -13.5, 3.8, "#ecd9b4"], [-6.4, -14.5, 2.7, "#e2c99c"], [6.6, -15, 2.8, "#f2e2c4"],
    [-16, -16, 4.2, "#e8d3ac"], [16.5, -16.5, 4.3, "#f6e8cc"],
  ];
  houseSpots.forEach(([x, z, w, c], i) => {
    const hse = makeDomeHouse(w, w * 0.85, c);
    hse.position.set(x, 0, z); hse.rotation.y = (i % 2 ? -0.18 : 0.16); harbour.add(hse);
  });
  const min1 = makeMinaret(11.5); min1.position.set(-5.6, 0, -13.5); harbour.add(min1);
  const min2 = makeMinaret(9.5); min2.position.set(5.8, 0, -14.5); harbour.add(min2);
  const min3 = makeMinaret(13); min3.position.set(13.5, 0, -18); harbour.add(min3);
  const lampGlow = sph(0.3, std("#fff0bc", { emissive: "#c98f1a", roughness: 0.25 }), -5.6, 11.2, -13.5);
  harbour.add(lampGlow);
  for (let i = 0; i < 16; i++) {
    const side = i % 2 ? -1 : 1;
    const palm = makePalm(0.8 + R() * 0.55);
    palm.position.set(side * (4.6 + R() * 7.5), 0, -5.8 + R() * 8.5);
    palm.rotation.y = R() * 6.28; harbour.add(palm);
  }
  const awnCols = ["#b03a2e", "#14663c", "#2a5a8a", "#c9862a", "#7a3a6a"];
  for (let i = 0; i < 8; i++) {
    const side = i % 2 ? -1 : 1;
    const stall = new THREE.Group();
    stall.position.set(side * (4.3 + Math.floor(i / 2) * 0.4), 0, -4.2 + Math.floor(i / 2) * 2.5);
    stall.rotation.y = side * -0.35;
    stall.add(box(1.9, 0.85, 1.0, std("#8a6238", { roughness: 0.9 }), 0, 0.43, 0));
    for (const px of [-0.85, 0.85]) for (const pz of [-0.42, 0.42])
      stall.add(cyl(0.04, 0.05, 2.15, std("#5a3d24"), px, 1.07, pz, 8));
    const awn = box(2.25, 0.09, 1.45, std(awnCols[i % 5], { roughness: 0.95 }), 0, 2.22, 0);
    awn.rotation.x = 0.16; stall.add(awn);
    for (let k = 0; k < 5; k++)
      stall.add(sph(0.17, std(["#e8862a", "#c92430", "#e8c93b", "#7a4a8a", "#3f8f3a"][k], { roughness: 0.8 }), -0.7 + k * 0.35, 1.0, 0.18));
    stall.add(cyl(0.2, 0.26, 0.5, std("#a85a34", { roughness: 0.9 }), 0.75, 1.1, -0.25, 12));
    harbour.add(stall);
  }
  for (let i = 0; i < 16; i++) {
    const x = (i % 2 ? -1 : 1) * (3.2 + R() * 6.5), z = -3.8 + R() * 6;
    if (i % 3 === 0) harbour.add(box(0.72, 0.72, 0.72, std("#9a6c3e", { roughness: 0.9 }), x, 0.36, z));
    else if (i % 3 === 1) harbour.add(cyl(0.34, 0.4, 0.85, std("#a85a34", { roughness: 0.9 }), x, 0.43, z, 14));
    else { const s = sph(0.42, std("#c9b183", { roughness: 1 }), x, 0.36, z); s.scale.y = 0.85; harbour.add(s); }
  }
  for (const lx of [-4.6, 4.6]) {
    harbour.add(cyl(0.06, 0.09, 3.0, std("#3a2c18", { metalness: 0.4, roughness: 0.6 }), lx, 1.5, -4.4, 10));
    harbour.add(sph(0.22, std("#ffe6b0", { emissive: "#9a6c14", roughness: 0.3 }), lx, 3.15, -4.4));
    harbour.add(cone(0.36, 0.34, std("#14663c"), lx, 3.48, -4.4, 12));
  }
  const pileL = makeGoldPile(0.85); pileL.position.set(-1.02, 0, 0.95); harbour.add(pileL);
  const pileR = makeGoldPile(0.75); pileR.position.set(1.05, 0, 0.85); pileR.rotation.y = 0.5; harbour.add(pileR);
  // karavan unta BESAR melintasi latar (ship)
  const ship = new THREE.Group();
  const blanketCols = ["#b03a2e", "#14663c", "#2a5a8a", "#c9862a", "#7a3a6a", "#8a2432"];
  for (let i = 0; i < 6; i++) {
    const camel = makeCamel(blanketCols[i], i % 3 === 0 ? "chest" : i % 3 === 1 ? "gold" : "sacks");
    camel.position.set(-8.5 + i * 3.4, 0, (i % 2 ? 0.55 : -0.4));
    camel.scale.setScalar(0.92 + (i % 3) * 0.07);
    ship.add(camel);
    if (i < 5) ship.add(tube([[-8.5 + i * 3.4 + 1.9, 2.75, (i % 2 ? 0.55 : -0.4)],
      [-8.5 + i * 3.4 + 2.7, 2.15, 0], [-8.5 + (i + 1) * 3.4 - 1.25, 2.3, ((i + 1) % 2 ? 0.55 : -0.4)]], 0.028, std("#5a3d24")));
  }
  const shipFlag = caravanBanner(1.9, 1.25);
  shipFlag.position.set(8.6, 3.6, 0); ship.add(shipFlag);
  ship.add(cyl(0.045, 0.045, 3.4, std("#4a3421"), 8.6, 2.6, 0, 8));
  ship.position.set(0.4, 0, -10.2); ship.rotation.y = 0.1;
  harbour.add(ship);
  const boats: THREE.Group[] = [];
  [[-4.9, -3.1, "#14663c", 0.55], [5.1, -3.4, "#b03a2e", -2.6], [-6.3, 0.6, "#c9862a", 0.9]].forEach(([x, z, c, ry]) => {
    const camel = makeCamel(c as string, "gold");
    camel.position.set(x as number, 0, z as number); camel.rotation.y = ry as number;
    camel.scale.setScalar(0.78);
    harbour.add(camel); boats.push(camel);
  });
  // timbangan emas pasar (cannon)
  const cannon = new THREE.Group(); cannon.position.set(2.15, 0, -2.6); cannon.rotation.y = -0.3;
  cannon.add(cyl(0.3, 0.42, 0.22, std("#5a3d24"), 0, 0.11, 0, 14));
  cannon.add(cyl(0.05, 0.07, 1.7, std("#8a6a2a", { metalness: 0.7, roughness: 0.35 }), 0, 1.0, 0, 10));
  cannon.add(box(1.7, 0.07, 0.07, std("#8a6a2a", { metalness: 0.7, roughness: 0.35 }), 0, 1.82, 0));
  cannon.add(sph(0.1, GOLD2(), 0, 1.95, 0));
  for (const sx of [-1, 1]) {
    for (const dz of [-0.16, 0.16])
      cannon.add(tube([[sx * 0.82, 1.82, 0], [sx * 0.82, 1.28, dz]], 0.014, std("#3a2c18")));
    cannon.add(cyl(0.34, 0.2, 0.1, std("#c9a13b", { metalness: 0.8, roughness: 0.3 }), sx * 0.82, 1.24, 0, 18));
    for (let i = 0; i < 4; i++)
      cannon.add(cyl(0.085, 0.085, 0.03, sx < 0 ? GOLD2() : std("#c8ccd2", { metalness: 0.85, roughness: 0.3 }),
        sx * 0.82 + Math.cos(i * 1.7) * 0.14, 1.33 + (i % 2) * 0.035, Math.sin(i * 1.7) * 0.14, 14));
  }
  harbour.add(cannon);
  const chest = new THREE.Group(); chest.position.set(-2.05, 0, -2.5); chest.rotation.y = 0.4;
  chest.add(box(0.98, 0.52, 0.64, std("#6a4a2c", { roughness: 0.9 }), 0, 0.26, 0));
  const lid = box(0.98, 0.15, 0.64, std("#5a3d24"), 0, 0.76, -0.36); lid.rotation.x = -0.95; chest.add(lid);
  chest.add(box(0.2, 0.26, 0.08, GOLD(), 0, 0.44, 0.34));
  for (let i = 0; i < 9; i++)
    chest.add(sph(0.11, GOLD2(), -0.34 + (i % 5) * 0.17, 0.56 + Math.floor(i / 5) * 0.1, (i % 2 ? 0.12 : -0.1)));
  harbour.add(chest);
  const heroBoard = board("TOO\nMUCH\nGOLD!", 1.22, 1.28, "#fff6da", "#3a2c08", "PRICE CRASHED", "#b8860b");
  heroBoard.position.set(0.12, 2.28, -2.7); harbour.add(heroBoard);
  const board1651 = board("1324", 1.5, 1.0, "#f6ecd4", "#3a2c18", "MANSA MUSA", "#14663c");
  board1651.position.set(-3.15, 1.8, -2.3); board1651.rotation.y = 0.3; harbour.add(board1651);
  const board1986 = board("25 → 22", 1.55, 1.0, "#fff6da", "#3a2c08", "GOLD PRICE", "#b8860b");
  board1986.position.set(3.15, 1.8, -2.3); board1986.rotation.y = -0.3; harbour.add(board1986);
  const gulls: MansaSet["gulls"] = [];
  for (let i = 0; i < 7; i++) { const gu = makeBird(); harbour.add(gu.group); gulls.push(gu); }
  for (let i = 0; i < 9; i++) {
    const cloud = new THREE.Group();
    const cm = std("#ffffff", { roughness: 1 });
    for (let k = 0; k < 4; k++) {
      const puff = sph(1.1 + R() * 1.3, cm, k * 1.5 - 2.2, R() * 0.5, R() * 0.8);
      puff.scale.y = 0.55; puff.castShadow = false; cloud.add(puff);
    }
    cloud.position.set(-26 + i * 6.5 + R() * 3, 14 + R() * 5, -36 - R() * 22);
    harbour.add(cloud);
  }

  // meja pasar (archive)
  const archive = new THREE.Group(); root.add(archive);
  const desk = makeTable(3.0); desk.position.set(0, 0, -1.55); archive.add(desk);
  const treaty = makeLedger(1.9); treaty.position.set(-0.25, 1.0, -1.5); treaty.rotation.y = 0.12; archive.add(treaty);
  const quill = makeQuill(); quill.position.set(0.95, 1.02, -1.35); quill.rotation.z = 0.7; archive.add(quill);
  archive.add(cyl(0.11, 0.13, 0.18, std("#1a2433", { roughness: 0.4 }), 1.18, 1.07, -1.7, 14));
  const pileDesk = makeGoldPile(0.62); pileDesk.position.set(-1.35, 0.98, -1.75); archive.add(pileDesk);
  for (let i = 0; i < 4; i++) {
    const sack = sph(0.4, std(i % 2 ? "#d9b45a" : "#b8a888", { roughness: 0.95 }),
      -1.7 + (i % 2) * 3.4, 0.36, -1.9 + Math.floor(i / 2) * 0.85);
    sack.scale.y = 0.9; archive.add(sack);
    archive.add(cyl(0.12, 0.19, 0.2, std("#8a6a3c"), -1.7 + (i % 2) * 3.4, 0.82, -1.9 + Math.floor(i / 2) * 0.85, 10));
  }
  for (let i = 0; i < 3; i++) {
    archive.add(box(1.5, 2.3, 0.42, std("#5a3d24", { roughness: 0.9 }), -2.6 + i * 2.6, 1.15, -3.7));
    for (let r2 = 0; r2 < 3; r2++) for (let bIdx = 0; bIdx < 4; bIdx++)
      archive.add(cyl(0.11, 0.11, 0.52, std(awnCols[(bIdx + r2 + i) % 5]),
        -3.05 + i * 2.6 + bIdx * 0.3, 0.55 + r2 * 0.68, -3.42, 12));
  }
  const calendarPages: THREE.Group[] = [];
  ["25", "24", "23", "22", "12 YRS"].forEach((yr, i) => {
    const pg = new THREE.Group();
    pg.add(box(0.72, 0.92, 0.025, std("#fdf8ea", { roughness: 0.95 }), 0, 0, 0));
    const tp = textPlane(yr, 0.64, 0.8, "#fdf8ea", "#3a2c08", i === 0 ? "DIRHAMS" : i === 4 ? "CHEAP GOLD" : "", "#b8860b");
    tp.position.z = 0.016; pg.add(tp);
    const tp2 = textPlane(yr, 0.64, 0.8, "#fdf8ea", "#3a2c08", "", "#b8860b");
    tp2.rotation.y = Math.PI; tp2.position.z = -0.016; pg.add(tp2);
    archive.add(pg); calendarPages.push(pg);
  });

  // meja payoff (signing)
  const signing = new THREE.Group(); root.add(signing);
  const signTable = makeTable(2.7); signTable.position.set(0, 0, -1.45); signing.add(signTable);
  const signDoc = makeLedger(1.6); signDoc.position.set(0, 1.0, -1.42); signing.add(signDoc);
  const signQuill = makeQuill(); signQuill.position.set(0.45, 1.25, -1.3); signQuill.rotation.z = 0.55; signing.add(signQuill);
  const flagsWave: THREE.Group[] = [];
  signing.add(cyl(0.04, 0.05, 3.3, std("#4a3421"), -1.28, 1.65, -1.9, 10));
  signing.add(cyl(0.04, 0.05, 3.3, std("#4a3421"), 1.28, 1.65, -1.9, 10));
  const dFlag = caravanBanner(1.0, 0.68); dFlag.position.set(-1.25, 2.3, -1.9); signing.add(dFlag); flagsWave.push(dFlag);
  const uFlag = cairoBanner(1.0, 0.68); uFlag.position.set(1.31, 2.3, -1.9); uFlag.rotation.y = Math.PI; signing.add(uFlag); flagsWave.push(uFlag);
  for (const cx of [-0.85, 0.85]) {
    signing.add(box(0.52, 0.08, 0.5, std("#6a4a2c"), cx, 0.52, -2.25));
    signing.add(box(0.52, 0.85, 0.08, std("#6a4a2c"), cx, 0.98, -2.48));
    for (const sx of [-1, 1]) for (const sz of [-1, 1])
      signing.add(box(0.07, 0.52, 0.07, std("#4a3421"), cx + sx * 0.2, 0.26, -2.25 + sz * 0.2));
  }
  const buntCols = ["#14663c", "#e8b93b", "#7a1f2b", "#f2e7cf"];
  for (let i = 0; i < 11; i++) {
    const tri = cone(0.15, 0.38, std(buntCols[i % 4], { roughness: 0.95 }), -1.28 + i * 0.256, 3.05 - 0.2 * Math.sin((i / 10) * Math.PI), -1.9, 3);
    tri.rotation.x = Math.PI; tri.scale.z = 0.18; signing.add(tri);
  }
  signing.add(tube([[-1.28, 3.28, -1.9], [0, 2.95, -1.9], [1.28, 3.28, -1.9]], 0.016, std("#3a2c18")));

  return {
    harbour, archive, signing, ship, shipFlag, boats, gulls, sea,
    heroBoard, board1651, board1986, calendarPages, treaty, quill,
    signQuill, signDoc, flagsWave, chest, cannon, lampGlow,
  };
}
