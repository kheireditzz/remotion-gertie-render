// scilly-335-year-war — dunia 3D volumetrik satu dunia koheren: dermaga
// Isles of Scilly (pulau hijau berbukit, rumah batu putih, mercusuar, dermaga
// batu, laut biru berombak, perahu nelayan, camar) + kapal perang Belanda
// abad-17 BESAR di laut (lambung kayu melengkung, 3 tiang layar krem, rigging,
// bendera merah-putih-biru, meriam gunwale TIDAK menembak, ukiran buritan) +
// meja arsip (gulungan treaty 3D, segel lilin merah, pena bulu, kalender
// tahun beterbangan 1651->1986) + meja signing 1986 di dermaga (bendera
// Belanda+Inggris). Prop volumetrik PBR (MeshStandardMaterial), bukan kartu
// (kecuali papan teks diegetik berbingkai kayu + halaman kertas tipis).
import * as THREE from "three";
import { ctex, rep, grass, cobble, stoneHD, planksHD, water, roofHD, plaster } from "./paint";

const std = (color: string, o: Partial<THREE.MeshStandardMaterialParameters> = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.82, metalness: 0.0, ...o });
const lam = (color: string, o: Partial<THREE.MeshLambertMaterialParameters> = {}) =>
  new THREE.MeshLambertMaterial({ color, ...o });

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

// bendera Belanda merah-putih-biru (3 balok tipis volumetrik, bisa bergelombang sbg grup)
export function dutchFlag(w = 1.5, h = 1.0): THREE.Group {
  const g = new THREE.Group();
  const cols = ["#ae1c28", "#ffffff", "#21468b"];
  cols.forEach((c, i) => g.add(box(w, h / 3, 0.03, std(c, { roughness: 0.95 }), w / 2, h / 2 - h / 6 - i * h / 3, 0)));
  return g;
}
export function ukFlag(w = 1.5, h = 1.0): THREE.Group {
  const g = new THREE.Group();
  g.add(box(w, h, 0.03, std("#1a2a6b", { roughness: 0.95 }), w / 2, 0, 0));
  const diag = Math.hypot(w, h) * 0.94, ang = Math.atan2(h, w);
  // dua sisi: bendera diputar PI saat dipasang, sisi belakang harus sama utuh
  for (const zz of [1, -1]) {
    for (const s of [1, -1]) {
      const dw = box(diag, h * 0.17, 0.02, std("#ffffff"), w / 2, 0, zz * 0.02); dw.rotation.z = s * ang; g.add(dw);
      const dr = box(diag, h * 0.07, 0.02, std("#c02030"), w / 2, 0, zz * 0.032); dr.rotation.z = s * ang; g.add(dr);
    }
    g.add(box(w, h * 0.34, 0.02, std("#ffffff"), w / 2, 0, zz * 0.042));
    g.add(box(w * 0.2, h, 0.02, std("#ffffff"), w / 2, 0, zz * 0.042));
    g.add(box(w, h * 0.2, 0.02, std("#c02030"), w / 2, 0, zz * 0.054));
    g.add(box(w * 0.12, h, 0.02, std("#c02030"), w / 2, 0, zz * 0.054));
  }
  return g;
}

// ---------------- kapal perang Belanda abad-17 ----------------
export function makeDutchWarship(): { group: THREE.Group; flag: THREE.Group; sails: THREE.Mesh[] } {
  const ship = new THREE.Group();
  const hullMat = new THREE.MeshStandardMaterial({ map: rep(planksHD(), 3, 1), color: "#8a5a34", roughness: 0.85 });
  const darkWood = std("#3d2716", { roughness: 0.9 });
  const gold = std("#c9a13b", { roughness: 0.35, metalness: 0.75 });
  const cream = std("#f2e7cf", { roughness: 0.95, side: THREE.DoubleSide });
  // lambung melengkung: bola diskala dipotong dek + buritan tinggi + haluan runcing
  const hull = sph(1, hullMat, 0, 0.9, 0); hull.scale.set(7.2, 1.85, 1.95); ship.add(hull);
  const hullLow = sph(1, std("#241610", { roughness: 0.92 }), 0, 0.35, 0); hullLow.scale.set(6.9, 1.5, 1.8); ship.add(hullLow);
  const deck = box(12.6, 0.28, 3.3, std("#a87c4c", { roughness: 0.9 }), -0.2, 2.35, 0); ship.add(deck);
  const stripe = box(12.9, 0.34, 3.72, gold, -0.2, 1.95, 0); ship.add(stripe);
  const bulwarkF = box(12.6, 0.85, 0.16, darkWood, -0.2, 2.85, 1.62); ship.add(bulwarkF);
  const bulwarkB = box(12.6, 0.85, 0.16, darkWood, -0.2, 2.85, -1.62); ship.add(bulwarkB);
  // buritan (stern castle) berukir + jendela emas + lentera
  const stern = box(2.6, 3.1, 3.5, hullMat, -6.1, 3.4, 0); ship.add(stern);
  const sternRoof = box(3.0, 0.3, 3.9, darkWood, -6.1, 5.05, 0); ship.add(sternRoof);
  for (let i = 0; i < 5; i++) {
    const win = box(0.12, 0.62, 0.44, std("#ffd98a", { emissive: "#8a5f10", roughness: 0.3 }), -7.45, 3.9, -1.2 + i * 0.6);
    ship.add(win);
    const winF = box(0.44, 0.55, 0.1, std("#ffd98a", { emissive: "#8a5f10", roughness: 0.3 }), -6.9 + i * 0.42, 3.55, 1.78);
    ship.add(winF);
  }
  for (let i = 0; i < 7; i++) { // ukiran buritan: bola emas berderet
    const orb = sph(0.17, gold, -7.35, 2.7 + 0.28 * Math.sin(i * 1.1), -1.5 + i * 0.5); ship.add(orb);
  }
  const lantern = sph(0.34, std("#ffdf9a", { emissive: "#a87414", roughness: 0.25 }), -7.6, 5.6, 0); ship.add(lantern);
  ship.add(cyl(0.05, 0.05, 0.7, darkWood, -7.6, 5.15, 0, 8));
  // haluan + figurehead emas + bowsprit
  const bow = cone(1.15, 3.4, hullMat, 7.3, 1.7, 0, 18); bow.rotation.z = -Math.PI / 2.25; bow.scale.z = 0.72; ship.add(bow);
  const fig = sph(0.42, gold, 8.35, 2.9, 0); fig.scale.set(1.5, 0.9, 0.7); ship.add(fig);
  const bowsprit = cyl(0.09, 0.14, 5.2, darkWood, 9.3, 4.1, 0, 10); bowsprit.rotation.z = -1.05; ship.add(bowsprit);
  // meriam di gunwale sisi kamera (+z) dan jauh — TIDAK menembak
  const iron = std("#23262b", { roughness: 0.45, metalness: 0.8 });
  for (let i = 0; i < 7; i++) {
    const x = -4.6 + i * 1.55;
    for (const sz of [1, -1]) {
      const port = box(0.62, 0.62, 0.1, std("#120c07"), x, 1.55, sz * 1.86); ship.add(port);
      const barrel = cyl(0.11, 0.16, 1.15, iron, x, 1.62, sz * 2.15, 14);
      barrel.rotation.x = Math.PI / 2; ship.add(barrel);
      const muzzle = cyl(0.17, 0.17, 0.16, iron, x, 1.62, sz * 2.68, 14);
      muzzle.rotation.x = Math.PI / 2; ship.add(muzzle);
      const deckGun = cyl(0.09, 0.13, 0.95, iron, x + 0.4, 3.05, sz * 1.45, 12);
      deckGun.rotation.x = Math.PI / 2; ship.add(deckGun);
    }
  }
  // 3 tiang + layar krem melengkung + rigging
  const sails: THREE.Mesh[] = [];
  const mastX = [-4.4, 0.2, 4.6]; const mastH = [9.5, 11.5, 8.6];
  mastX.forEach((mx, mi) => {
    ship.add(cyl(0.13, 0.22, mastH[mi], darkWood, mx, 2.4 + mastH[mi] / 2, 0, 12));
    const tiers = mi === 1 ? [0.42, 0.66, 0.87] : [0.48, 0.76];
    tiers.forEach((ty, ti) => {
      const y = 2.4 + mastH[mi] * ty;
      const wdt = (5.6 - ti * 1.15) * (mi === 1 ? 1.12 : 0.92);
      const yard = cyl(0.06, 0.06, wdt + 0.5, darkWood, mx, y + 1.05, 0, 8);
      yard.rotation.x = Math.PI / 2; ship.add(yard);
      const geo = new THREE.PlaneGeometry(wdt, 2.0, 14, 8);
      const pos = geo.attributes.position;
      for (let vi = 0; vi < pos.count; vi++) {
        const px = pos.getX(vi), py = pos.getY(vi);
        pos.setZ(vi, 0.55 * Math.cos((px / wdt) * Math.PI) * Math.cos((py / 2.0) * Math.PI * 0.85));
      }
      geo.computeVertexNormals();
      const sail = mesh(geo, cream, mx, y, 0);
      sail.rotation.y = Math.PI / 2; // bidang layar menghadap haluan/buritan, lebar melintang z
      ship.add(sail); sails.push(sail);
    });
    // rigging: tali dari puncak tiang ke haluan/buritan/sisi
    const top: [number, number, number] = [mx, 2.4 + mastH[mi], 0];
    ship.add(tube([top, [mx + 2.6, 3.2, 1.55]], 0.022, std("#2c2118")));
    ship.add(tube([top, [mx - 2.6, 3.2, 1.55]], 0.022, std("#2c2118")));
    ship.add(tube([top, [mx + 2.6, 3.2, -1.55]], 0.022, std("#2c2118")));
    ship.add(tube([top, [mx - 2.6, 3.2, -1.55]], 0.022, std("#2c2118")));
  });
  ship.add(tube([[0.2, 13.9, 0], [10.6, 5.6, 0]], 0.025, std("#2c2118")));
  ship.add(tube([[0.2, 13.9, 0], [-7.4, 5.4, 0]], 0.025, std("#2c2118")));
  // bendera Belanda besar di tiang utama + ensign buritan
  const flag = dutchFlag(2.6, 1.7); flag.position.set(0.2, 13.1, 0); ship.add(flag);
  const ensign = dutchFlag(1.9, 1.25); ensign.position.set(-7.55, 6.9, 0); ship.add(ensign);
  ship.add(cyl(0.045, 0.045, 2.6, darkWood, -7.55, 6.2, 0, 8));
  // tong + peti di dek
  for (let i = 0; i < 5; i++) {
    ship.add(cyl(0.34, 0.38, 0.85, std("#7a5230", { roughness: 0.9 }), -3 + i * 1.7, 2.95, i % 2 ? 0.9 : -0.9, 14));
  }
  return { group: ship, flag, sails };
}

// perahu nelayan kecil
function makeBoat(col: string): THREE.Group {
  const g = new THREE.Group();
  const hull = sph(1, std(col, { roughness: 0.85 }), 0, 0.32, 0); hull.scale.set(1.9, 0.62, 0.72); g.add(hull);
  g.add(box(3.1, 0.14, 1.15, std("#a87c4c"), 0, 0.72, 0));
  g.add(cyl(0.05, 0.07, 2.6, std("#4a3421"), 0.2, 1.9, 0, 8));
  const sailGeo = new THREE.PlaneGeometry(1.5, 1.9, 8, 6);
  const p = sailGeo.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, 0.28 * Math.cos((p.getX(i) / 1.5) * Math.PI));
  sailGeo.computeVertexNormals();
  const sail = mesh(sailGeo, std("#f6efdd", { side: THREE.DoubleSide, roughness: 0.95 }), 0.2, 2.0, 0.1);
  sail.rotation.y = Math.PI / 2; g.add(sail);
  g.add(cyl(0.26, 0.3, 0.6, std("#7a5230"), -1.0, 0.95, 0, 12));
  return g;
}

// rumah batu putih Scilly
function makeHouse(w: number, h: number, roofCol: string): THREE.Group {
  const g = new THREE.Group();
  const wall = new THREE.MeshStandardMaterial({ map: rep(plaster(), 2, 1), color: "#fdfaf2", roughness: 0.92 });
  g.add(box(w, h, w * 0.82, wall, 0, h / 2, 0));
  const roofMat = new THREE.MeshStandardMaterial({ map: rep(roofHD(roofCol), 2, 1), roughness: 0.95 });
  const roof = cyl(0.01, w * 0.74, h * 0.62, roofMat, 0, h + h * 0.3, 0, 4);
  roof.rotation.y = Math.PI / 4; roof.scale.z = 0.82; g.add(roof);
  g.add(box(0.34, 0.9, 0.34, std("#9a8d7a"), w * 0.28, h + h * 0.42, 0));
  const door = box(0.52, 1.05, 0.08, std("#2a5a7a"), -w * 0.22, 0.53, w * 0.42); g.add(door);
  for (const wx of [w * 0.24, -w * 0.24]) for (const wy of [h * 0.68]) {
    g.add(box(0.5, 0.62, 0.08, std("#ffe2a0", { emissive: "#7a5510", roughness: 0.3 }), wx, wy, w * 0.42));
    g.add(box(0.56, 0.08, 0.1, std("#ffffff"), wx, wy + 0.35, w * 0.42));
  }
  return g;
}

function makeTree(s = 1): THREE.Group {
  const g = new THREE.Group();
  g.add(cyl(0.09 * s, 0.16 * s, 1.15 * s, std("#6a4a2c", { roughness: 0.95 }), 0, 0.57 * s, 0, 10));
  const greens = ["#3f8f3a", "#4da544", "#5cb84e"];
  greens.forEach((c, i) => {
    const blob = sph((0.78 - i * 0.17) * s, std(c, { roughness: 0.95 }), (i - 1) * 0.24 * s, (1.35 + i * 0.42) * s, (i % 2 ? 0.18 : -0.14) * s);
    blob.scale.y = 0.88; g.add(blob);
  });
  return g;
}

function makeGull(): { group: THREE.Group; wingL: THREE.Mesh; wingR: THREE.Mesh } {
  const g = new THREE.Group(); const white = std("#ffffff", { roughness: 0.9 });
  const body = sph(0.16, white, 0, 0, 0); body.scale.set(1.7, 0.8, 0.8); g.add(body);
  g.add(sph(0.11, white, 0.26, 0.07, 0));
  const beak = cone(0.035, 0.22, std("#f2a81c"), 0.44, 0.05, 0, 8); beak.rotation.z = -Math.PI / 2; g.add(beak);
  const wingL = box(0.34, 0.03, 0.85, white, 0, 0.06, 0.48);
  const wingR = box(0.34, 0.03, 0.85, white, 0, 0.06, -0.48);
  g.add(wingL, wingR);
  return { group: g, wingL, wingR };
}

// meja kayu + dokumen + pena
function makeTable(w = 2.4): THREE.Group {
  const g = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ map: rep(planksHD(), 2, 1), color: "#9a6c3e", roughness: 0.85 });
  g.add(box(w, 0.12, 1.15, wood, 0, 0.92, 0));
  for (const sx of [-1, 1]) for (const sz of [-1, 1])
    g.add(box(0.11, 0.92, 0.11, std("#5a3d24"), sx * (w / 2 - 0.14), 0.46, sz * 0.46));
  g.add(box(w - 0.2, 0.09, 0.95, std("#6a4a2c"), 0, 0.18, 0));
  return g;
}
export function makeTreatyScroll(len = 1.7): THREE.Group {
  const g = new THREE.Group();
  const paper = std("#f6ecd4", { roughness: 0.95 });
  const sheet = box(len, 0.035, 0.95, paper, 0, 0.02, 0); g.add(sheet);
  const lines = textPlane("WAR\n1651", len * 0.62, 0.72, "#f6ecd4", "#3a2c18", "ISLES OF SCILLY", "#ae1c28");
  lines.rotation.x = -Math.PI / 2; lines.position.y = 0.045; g.add(lines);
  for (const sx of [-1, 1]) {
    const roll = cyl(0.13, 0.13, 0.98, paper, sx * len / 2, 0.1, 0, 18);
    roll.rotation.x = Math.PI / 2; g.add(roll);
    const knob = sph(0.09, std("#8a5a2a", { roughness: 0.5 }), sx * len / 2, 0.1, 0.55); g.add(knob);
    const knob2 = sph(0.09, std("#8a5a2a", { roughness: 0.5 }), sx * len / 2, 0.1, -0.55); g.add(knob2);
  }
  // segel lilin merah + pita
  const seal = cyl(0.17, 0.19, 0.06, std("#b01a24", { roughness: 0.4 }), len * 0.28, 0.07, 0.22, 20); g.add(seal);
  const sealTop = sph(0.1, std("#c92430", { roughness: 0.35 }), len * 0.28, 0.11, 0.22); sealTop.scale.y = 0.45; g.add(sealTop);
  const ribbon = box(0.5, 0.02, 0.11, std("#21468b"), len * 0.28, 0.045, 0.02); ribbon.rotation.y = 0.5; g.add(ribbon);
  return g;
}
export function makeQuill(): THREE.Group {
  const g = new THREE.Group();
  const shaft = cyl(0.01, 0.016, 0.44, std("#e8e2d2"), 0, 0.22, 0, 8); g.add(shaft);
  const feather = sph(0.105, std("#ffffff", { roughness: 0.95 }), 0.04, 0.38, 0);
  feather.scale.set(0.5, 1.55, 0.14); feather.rotation.z = -0.28; g.add(feather);
  const tip = cone(0.025, 0.1, std("#1a2433"), 0, -0.03, 0, 8); tip.rotation.x = Math.PI; g.add(tip);
  return g;
}

export type ScillySet = {
  harbour: THREE.Group; archive: THREE.Group; signing: THREE.Group;
  ship: THREE.Group; shipFlag: THREE.Group; boats: THREE.Group[];
  gulls: { group: THREE.Group; wingL: THREE.Mesh; wingR: THREE.Mesh }[];
  sea: THREE.Mesh; heroBoard: THREE.Group; board1651: THREE.Group; board1986: THREE.Group;
  calendarPages: THREE.Group[]; treaty: THREE.Group; quill: THREE.Group;
  signQuill: THREE.Group; signDoc: THREE.Group; flagsWave: THREE.Group[];
  chest: THREE.Group; cannon: THREE.Group; lampGlow: THREE.Mesh;
};

export function buildScilly(root: THREE.Object3D): ScillySet {
  const R = rng(1261651);
  const harbour = new THREE.Group(); root.add(harbour);
  // ---- laut biru berombak ----
  const seaMat = new THREE.MeshStandardMaterial({
    map: rep(water(), 26, 16), color: "#2a7fc4", roughness: 0.32, metalness: 0.05,
  });
  const seaGeo = new THREE.PlaneGeometry(260, 150, 72, 36);
  const sp = seaGeo.attributes.position;
  for (let i = 0; i < sp.count; i++) {
    const x = sp.getX(i), y = sp.getY(i);
    sp.setZ(i, 0.16 * Math.sin(x * 0.32 + y * 0.21) + 0.1 * Math.cos(x * 0.13 - y * 0.4));
  }
  seaGeo.computeVertexNormals();
  const sea = mesh(seaGeo, seaMat, 0, -0.42, -52);
  sea.rotation.x = -Math.PI / 2; sea.castShadow = false; harbour.add(sea);
  // buih ombak di tepi dermaga
  for (let i = 0; i < 26; i++) {
    const foam = sph(0.32 + R() * 0.4, std("#eaf6fb", { roughness: 0.6 }), -13 + i * 1.05 + R() * 0.4, -0.3, -5.3 - R() * 1.6);
    foam.scale.set(1.6, 0.28, 0.8); foam.castShadow = false; harbour.add(foam);
  }
  // ---- dermaga batu ----
  const quayMat = new THREE.MeshStandardMaterial({ map: rep(cobble(), 24, 12), roughness: 0.95 });
  const quay = box(30, 0.7, 13, quayMat, 0, -0.35, 1.6); harbour.add(quay);
  const quayWall = new THREE.MeshStandardMaterial({ map: rep(stoneHD(), 16, 1), roughness: 0.95 });
  harbour.add(box(30, 1.15, 0.7, quayWall, 0, -0.55, -4.95));
  // bollard + tali + tong + peti + jaring
  for (let i = 0; i < 9; i++) {
    const x = -11 + i * 2.75;
    harbour.add(cyl(0.14, 0.18, 0.62, std("#2e3440", { roughness: 0.5, metalness: 0.6 }), x, 0.31, -4.35, 12));
    harbour.add(sph(0.17, std("#2e3440", { roughness: 0.5, metalness: 0.6 }), x, 0.64, -4.35));
  }
  for (let i = 0; i < 14; i++) {
    const x = (i % 2 ? -1 : 1) * (3.4 + R() * 7.5), z = -3.6 + R() * 5.5;
    if (i % 3 === 0) harbour.add(box(0.72, 0.72, 0.72, std("#9a6c3e", { roughness: 0.9 }), x, 0.36, z));
    else harbour.add(cyl(0.34, 0.38, 0.85, std(i % 2 ? "#7a5230" : "#8a6238", { roughness: 0.9 }), x, 0.43, z, 14));
  }
  for (let i = 0; i < 6; i++) {
    const coil = mesh(new THREE.TorusGeometry(0.34, 0.09, 10, 24), std("#c2a878", { roughness: 1 }),
      (i % 2 ? -1 : 1) * (2.6 + R() * 6), 0.09, -3.9 + R() * 4);
    coil.rotation.x = Math.PI / 2; harbour.add(coil);
  }
  // lampu dermaga
  for (const lx of [-5.2, 5.2]) {
    harbour.add(cyl(0.06, 0.09, 3.1, std("#24303c", { metalness: 0.5, roughness: 0.5 }), lx, 1.55, -3.9, 10));
    const lamp = sph(0.21, std("#ffe6b0", { emissive: "#9a6c14", roughness: 0.3 }), lx, 3.25, -3.9); harbour.add(lamp);
    harbour.add(cone(0.34, 0.3, std("#24303c"), lx, 3.55, -3.9, 12));
  }
  // ---- pulau hijau berbukit kiri/kanan + rumah putih + pohon ----
  const grassMat = new THREE.MeshStandardMaterial({ map: rep(grass(), 10, 6), color: "#69b84e", roughness: 1 });
  for (const side of [-1, 1]) {
    const hill = sph(1, grassMat, side * 13.5, -1.6, -8); hill.scale.set(10.5, 4.6, 8.5); harbour.add(hill);
    const hill2 = sph(1, grassMat, side * 17, -2.2, -19); hill2.scale.set(13, 5.6, 10); harbour.add(hill2);
    const bank = box(11, 1.5, 9, grassMat, side * 10.6, 0.1, 1.5); harbour.add(bank);
  }
  const houseSpots: [number, number, number, number, string][] = [
    [-8.6, 0.85, -1.2, 2.5, "#5a6a7a"], [-11.2, 1.15, -3.4, 2.9, "#8a4a3a"], [-7.4, 0.85, 2.6, 2.2, "#4a5a6a"],
    [8.8, 0.85, -0.8, 2.6, "#8a4a3a"], [11.4, 1.2, -3.8, 3.0, "#5a6a7a"], [7.6, 0.85, 3.0, 2.2, "#6a4a3a"],
    [-13.5, 2.0, -7.5, 3.1, "#5a6a7a"], [13.8, 2.1, -8.0, 3.2, "#8a4a3a"],
  ];
  houseSpots.forEach(([x, y, z, w, rc], i) => {
    const hse = makeHouse(w, w * 0.78, rc);
    hse.position.set(x * 0.72, y, z); hse.rotation.y = (i % 2 ? -0.22 : 0.2); harbour.add(hse);
  });
  for (let i = 0; i < 42; i++) {
    const side = i % 2 ? -1 : 1;
    const tree = makeTree(0.85 + R() * 0.9);
    tree.position.set(side * (4.9 + R() * 8.5), 0.75 + R() * 1.7, -6.5 + R() * 9.5);
    harbour.add(tree);
  }
  // rumput bilah (kerucut kecil) di tepi bank
  const bladeMat = std("#4da544", { roughness: 1 });
  const bladeGeo = new THREE.ConeGeometry(0.045, 0.42, 5);
  const blades = new THREE.InstancedMesh(bladeGeo, bladeMat, 420);
  const m4 = new THREE.Matrix4();
  for (let i = 0; i < 420; i++) {
    const side = i % 2 ? -1 : 1;
    m4.makeRotationZ((R() - 0.5) * 0.5);
    m4.setPosition(side * (5.4 + R() * 6.5), 0.95 + R() * 0.5, -3.5 + R() * 8);
    blades.setMatrixAt(i, m4);
  }
  blades.castShadow = false; harbour.add(blades);
  // batu-batu pantai
  for (let i = 0; i < 22; i++) {
    const rock = sph(0.3 + R() * 0.65, std("#8d9299", { roughness: 1 }), (i % 2 ? -1 : 1) * (5.8 + R() * 8), -0.25 + R() * 0.5, -5.6 - R() * 3);
    rock.scale.y = 0.62; harbour.add(rock);
  }
  // ---- mercusuar ----
  const lh = new THREE.Group(); lh.position.set(8.4, 0.8, -9.2);
  lh.add(cyl(1.05, 1.35, 1.0, std("#7d838c"), 0, 0.5, 0, 18));
  const bands = ["#ffffff", "#c92430", "#ffffff", "#c92430", "#ffffff"];
  bands.forEach((c, i) => lh.add(cyl(0.72 - i * 0.07, 0.79 - i * 0.07, 1.35, std(c, { roughness: 0.85 }), 0, 1.65 + i * 1.35, 0, 20)));
  lh.add(cyl(0.78, 0.78, 0.22, std("#24303c"), 0, 8.5, 0, 20));
  const lampGlow = sph(0.46, std("#fff0bc", { emissive: "#c98f1a", roughness: 0.25 }), 0, 9.05, 0); lh.add(lampGlow);
  lh.add(cone(0.72, 0.85, std("#24303c"), 0, 9.85, 0, 18));
  harbour.add(lh);
  // ---- kapal Belanda BESAR + perahu nelayan ----
  const { group: ship, flag: shipFlag } = makeDutchWarship();
  ship.position.set(0.6, -0.55, -18.5); ship.rotation.y = 0.48; ship.scale.setScalar(0.86);
  harbour.add(ship);
  const boats: THREE.Group[] = [];
  [[-5.6, -8.2, "#2a6a9a", 0.5], [6.2, -8.8, "#b03a2e", -0.6], [-9.5, -11, "#2a8a5a", 0.9]].forEach(([x, z, c, ry]) => {
    const b = makeBoat(c as string); b.position.set(x as number, -0.35, z as number); b.rotation.y = ry as number;
    harbour.add(b); boats.push(b);
  });
  // meriam dermaga (joke: tidak pernah menembak, sarang laba-laba = cincin putih tipis)
  const cannon = new THREE.Group(); cannon.position.set(2.9, 0, -2.7); cannon.rotation.y = -0.35;
  const iron = std("#23262b", { roughness: 0.45, metalness: 0.8 });
  const cbarrel = cyl(0.13, 0.19, 1.5, iron, 0, 0.62, 0, 16); cbarrel.rotation.x = Math.PI / 2 - 0.12; cannon.add(cbarrel);
  cannon.add(box(0.55, 0.42, 1.0, std("#5a3d24"), 0, 0.38, 0.25));
  for (const sx of [-1, 1]) {
    const wheel = cyl(0.34, 0.34, 0.1, std("#4a3421"), sx * 0.34, 0.34, 0.3, 16);
    wheel.rotation.z = Math.PI / 2; cannon.add(wheel);
  }
  for (let i = 0; i < 3; i++) cannon.add(sph(0.19, iron, 0.65, 0.19 + (i === 2 ? 0.3 : 0), 0.15 + (i % 2) * 0.36));
  const web = mesh(new THREE.TorusGeometry(0.2, 0.018, 6, 20), std("#f2f2f2", { roughness: 1 }), 0, 0.78, -0.72);
  cannon.add(web);
  harbour.add(cannon);
  // peti uang kosong (Tromp menuntut)
  const chest = new THREE.Group(); chest.position.set(-2.8, 0, -2.4); chest.rotation.y = 0.4;
  chest.add(box(0.95, 0.5, 0.62, std("#6a4a2c", { roughness: 0.9 }), 0, 0.25, 0));
  const lid = box(0.95, 0.14, 0.62, std("#5a3d24"), 0, 0.72, -0.34); lid.rotation.x = -0.95; chest.add(lid);
  chest.add(box(0.2, 0.26, 0.08, std("#c9a13b", { metalness: 0.7, roughness: 0.35 }), 0, 0.42, 0.33));
  harbour.add(chest);
  // papan hero 335 + papan tahun
  const heroBoard = board("335\nYEARS", 1.55, 1.35, "#fff8e6", "#1a2433", "ZERO SHOTS", "#ae1c28");
  heroBoard.position.set(0.15, 2.05, -1.9); harbour.add(heroBoard);
  const board1651 = board("1651", 1.5, 1.0, "#f6ecd4", "#3a2c18", "WAR DECLARED", "#ae1c28");
  board1651.position.set(-3.1, 1.75, -2.2); board1651.rotation.y = 0.3; harbour.add(board1651);
  const board1986 = board("1986", 1.5, 1.0, "#eaf4ff", "#1a2433", "PEACE AT LAST", "#21468b");
  board1986.position.set(3.1, 1.75, -2.2); board1986.rotation.y = -0.3; harbour.add(board1986);
  // camar
  const gulls: ScillySet["gulls"] = [];
  for (let i = 0; i < 7; i++) { const gu = makeGull(); harbour.add(gu.group); gulls.push(gu); }
  // awan volumetrik
  for (let i = 0; i < 9; i++) {
    const cloud = new THREE.Group();
    const cm = std("#ffffff", { roughness: 1 });
    for (let k = 0; k < 4; k++) {
      const puff = sph(1.1 + R() * 1.3, cm, k * 1.5 - 2.2, R() * 0.5, R() * 0.8);
      puff.scale.y = 0.55; puff.castShadow = false; cloud.add(puff);
    }
    cloud.position.set(-26 + i * 6.5 + R() * 3, 13 + R() * 5, -34 - R() * 22);
    harbour.add(cloud);
  }

  // ---- meja arsip: treaty besar, segel, pena, tumpukan kertas ----
  const archive = new THREE.Group(); root.add(archive);
  const desk = makeTable(3.0); desk.position.set(0, 0, -1.55); archive.add(desk);
  const treaty = makeTreatyScroll(1.9); treaty.position.set(-0.25, 1.0, -1.5); treaty.rotation.y = 0.12; archive.add(treaty);
  const quill = makeQuill(); quill.position.set(0.95, 1.02, -1.35); quill.rotation.z = 0.7; archive.add(quill);
  archive.add(cyl(0.11, 0.13, 0.18, std("#1a2433", { roughness: 0.4 }), 1.18, 1.07, -1.7, 14));
  for (let i = 0; i < 4; i++) { // tumpukan kertas/kotak arsip
    const stackH = 0.16 + i * 0.13;
    archive.add(box(0.62, stackH, 0.46, std(i % 2 ? "#e8dcc0" : "#f2e9d2", { roughness: 0.95 }),
      -1.55 + (i % 2) * 3.1, 0.98 + stackH / 2, -1.75 + Math.floor(i / 2) * 0.55));
  }
  for (let i = 0; i < 3; i++) { // rak arsip belakang
    const shelf = box(1.5, 2.3, 0.42, std("#5a3d24", { roughness: 0.9 }), -2.6 + i * 2.6, 1.15, -3.6);
    archive.add(shelf);
    for (let r2 = 0; r2 < 3; r2++) for (let bIdx = 0; bIdx < 4; bIdx++)
      archive.add(box(0.24, 0.52, 0.3, std(["#7a3a2e", "#2a4a6a", "#3a6a4a", "#8a6a2a"][(bIdx + r2 + i) % 4]),
        -3.05 + i * 2.6 + bIdx * 0.3, 0.55 + r2 * 0.68, -3.35));
  }
  // halaman kalender tahun beterbangan (thin box volumetrik)
  const calendarPages: THREE.Group[] = [];
  ["1651", "1700", "1800", "1900", "1986"].forEach((yr, i) => {
    const pg = new THREE.Group();
    pg.add(box(0.72, 0.92, 0.025, std("#fdf8ea", { roughness: 0.95 }), 0, 0, 0));
    const tp = textPlane(yr, 0.64, 0.8, "#fdf8ea", "#1a2433", i === 0 ? "WAR" : i === 4 ? "PEACE" : "", i === 4 ? "#21468b" : "#ae1c28");
    tp.position.z = 0.016; pg.add(tp);
    const tp2 = textPlane(yr, 0.64, 0.8, "#fdf8ea", "#1a2433", "", "#ae1c28");
    tp2.rotation.y = Math.PI; tp2.position.z = -0.016; pg.add(tp2);
    archive.add(pg); calendarPages.push(pg);
  });

  // ---- meja signing 1986 di dermaga ----
  const signing = new THREE.Group(); root.add(signing);
  const signTable = makeTable(2.7); signTable.position.set(0, 0, -1.45); signing.add(signTable);
  const signDoc = makeTreatyScroll(1.6); signDoc.position.set(0, 1.0, -1.42); signing.add(signDoc);
  const signQuill = makeQuill(); signQuill.position.set(0.45, 1.25, -1.3); signQuill.rotation.z = 0.55; signing.add(signQuill);
  const flagsWave: THREE.Group[] = [];
  const poleL = cyl(0.04, 0.05, 3.3, std("#4a3421"), -1.28, 1.65, -1.9, 10); signing.add(poleL);
  const poleR = cyl(0.04, 0.05, 3.3, std("#4a3421"), 1.28, 1.65, -1.9, 10); signing.add(poleR);
  const dFlag = dutchFlag(1.0, 0.68); dFlag.position.set(-1.25, 2.3, -1.9); signing.add(dFlag); flagsWave.push(dFlag);
  const uFlag = ukFlag(1.0, 0.68); uFlag.position.set(1.31, 2.3, -1.9); uFlag.rotation.y = Math.PI; signing.add(uFlag); flagsWave.push(uFlag);
  for (const cx of [-0.85, 0.85]) { // kursi
    signing.add(box(0.52, 0.08, 0.5, std("#6a4a2c"), cx, 0.52, -2.25));
    signing.add(box(0.52, 0.85, 0.08, std("#6a4a2c"), cx, 0.98, -2.48));
    for (const sx of [-1, 1]) for (const sz of [-1, 1])
      signing.add(box(0.07, 0.52, 0.07, std("#4a3421"), cx + sx * 0.2, 0.26, -2.25 + sz * 0.2));
  }
  // bunting segitiga warna-warni di atas meja
  const buntCols = ["#ae1c28", "#ffffff", "#21468b", "#f2a81c"];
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
