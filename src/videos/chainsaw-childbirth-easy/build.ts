// Video 128 build — hutan pinus (0,0), klinik Edinburgh 1785 (-16,0), toko perkakas (16,0).
// Prop volumetrik PBR ikut ref-photos: chainsaw modern oranye-putih (03/03b/04),
// flexible saw rantai mata-rantai bergigi + 2 gagang KAYU (01 + teks Aitken),
// osteotome engkol Heine (02), buku kulit 1785, sandwich, bayi selimut, log.
// Bukan kartu datar. Kontak: semua prop menapak meja/tanah/tangan.
import * as THREE from "three";
import { ctex, rep, grassHD, cobbleHD, stoneHD, planksHD, brick, plaster } from "./paint";

export const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const std = (color: string, rough = 0.75, metal = 0, map?: THREE.Texture) =>
  new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...(map ? { map } : {}) });
const ORANGE = std("#e8641e", 0.45), ORANGE2 = std("#f07a28", 0.5), WHITE = std("#f2efe8", 0.5),
  BLACK = std("#22242a", 0.6), STEEL = std("#8a929c", 0.35, 0.85), DARKSTEEL = std("#3c424a", 0.4, 0.8),
  WOOD = std("#8a5a34", 0.8), WOODD = std("#5f3d22", 0.85), BRASS = std("#b08d3e", 0.35, 0.8),
  IVORY = std("#ece2cc", 0.55), SKINM = std("#f2c69c", 0.65);

function mesh(parent: THREE.Object3D, geo: THREE.BufferGeometry, mat: THREE.Material,
  x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0): THREE.Mesh {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z); m.rotation.set(rx, ry, rz);
  m.castShadow = true; m.receiveShadow = true;
  parent.add(m); return m;
}
const box = (p: THREE.Object3D, w: number, h: number, d: number, x: number, y: number, z: number,
  mat: THREE.Material, ry = 0, rz = 0, rx = 0) => mesh(p, new THREE.BoxGeometry(w, h, d), mat, x, y, z, rx, ry, rz);
const cyl = (p: THREE.Object3D, r1: number, r2: number, h: number, x: number, y: number, z: number,
  mat: THREE.Material, seg = 18, rx = 0, rz = 0) => mesh(p, new THREE.CylinderGeometry(r1, r2, h, seg), mat, x, y, z, rx, 0, rz);
const sph = (p: THREE.Object3D, r: number, x: number, y: number, z: number, mat: THREE.Material,
  sx = 1, sy = 1, sz = 1) => { const m = mesh(p, new THREE.SphereGeometry(r, 20, 14), mat, x, y, z); m.scale.set(sx, sy, sz); return m; };
const tube = (p: THREE.Object3D, pts: [number, number, number][], r: number, mat: THREE.Material) => {
  const curve = new THREE.CatmullRomCurve3(pts.map((q) => V(...q)));
  return mesh(p, new THREE.TubeGeometry(curve, 24, r, 10), mat);
};
const rng = (seed: number) => { let s = seed; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; };

// ---------- chainsaw modern (ref 03/03b/04): bodi oranye, tutup putih, bar baja + rantai ----------
export function makeChainsaw(scale = 1): THREE.Group {
  const g = new THREE.Group();
  // bodi mesin
  box(g, 0.44, 0.27, 0.21, 0, 0, 0, ORANGE);
  box(g, 0.40, 0.10, 0.19, -0.02, 0.17, 0, ORANGE2);            // tutup atas
  cyl(g, 0.082, 0.082, 0.035, 0.05, -0.03, 0.115, WHITE, 24, Math.PI / 2); // tutup samping putih
  cyl(g, 0.045, 0.045, 0.045, 0.02, -0.01, 0.12, DARKSTEEL, 16, Math.PI / 2); // mur bar
  cyl(g, 0.07, 0.07, 0.03, -0.13, 0.02, 0.11, BLACK, 20, Math.PI / 2);   // kisi starter
  for (let i = 0; i < 6; i++) box(g, 0.09, 0.012, 0.012, -0.13, -0.03 + i * 0.02, 0.13, DARKSTEEL);
  cyl(g, 0.035, 0.035, 0.05, 0.10, 0.24, 0, BLACK, 14);          // tutup tangki
  box(g, 0.10, 0.12, 0.16, 0.20, -0.06, 0, DARKSTEEL);           // muffler depan
  // handle belakang (memanjang ke belakang-bawah) + trigger
  tube(g, [[-0.18, 0.10, 0], [-0.38, 0.10, 0], [-0.50, 0.0, 0], [-0.46, -0.14, 0], [-0.24, -0.14, 0]], 0.032, BLACK);
  box(g, 0.16, 0.035, 0.05, -0.34, 0.055, 0, ORANGE);           // trigger guard oranye
  // handle depan melengkung hitam melingkari atas-samping
  tube(g, [[0.16, -0.10, 0.10], [0.20, 0.16, 0.13], [0.05, 0.34, 0.10], [-0.14, 0.36, 0.02], [-0.20, 0.20, -0.06]], 0.030, BLACK);
  // hand guard / chain brake tegak di depan handle
  box(g, 0.035, 0.24, 0.20, 0.24, 0.14, 0, BLACK, 0, -0.18);
  for (let i = 0; i < 4; i++) box(g, 0.04, 0.03, 0.16, 0.245, 0.05 + i * 0.055, 0, DARKSTEEL, 0, -0.18);
  // guide bar baja abu ujung bulat + rantai bergigi mengelilingi tepi
  const barShape = new THREE.Shape();
  barShape.moveTo(0.18, -0.055); barShape.lineTo(0.72, -0.055);
  barShape.absarc(0.72, 0, 0.055, -Math.PI / 2, Math.PI / 2, false);
  barShape.lineTo(0.18, 0.055); barShape.closePath();
  const bar = mesh(g, new THREE.ExtrudeGeometry(barShape, { depth: 0.022, bevelEnabled: false }), STEEL, 0, -0.02, -0.011);
  bar.castShadow = true;
  box(g, 0.46, 0.018, 0.026, 0.45, -0.02, 0, DARKSTEEL);        // alur bar
  const toothGeo = new THREE.BoxGeometry(0.028, 0.030, 0.030);
  const teeth = new THREE.InstancedMesh(toothGeo, DARKSTEEL, 44);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 44; i++) {
    const u = i / 44, per = u * 2 * Math.PI;
    // perimeter bar: lurus atas/bawah + ujung bulat
    let x: number, y: number, rz: number;
    if (u < 0.42) { x = 0.20 + (u / 0.42) * 0.52; y = 0.048; rz = 0.5; }
    else if (u < 0.58) { const a = Math.PI / 2 - ((u - 0.42) / 0.16) * Math.PI; x = 0.72 + Math.cos(a) * 0.068; y = Math.sin(a) * 0.068; rz = a; }
    else { x = 0.72 - ((u - 0.58) / 0.42) * 0.52; y = -0.088; rz = -0.5; }
    dummy.position.set(x, y - 0.02 + (y > 0 ? 0.0 : 0.0), 0);
    dummy.rotation.set(0, 0, rz + (i % 2 ? 0.35 : -0.35));
    dummy.updateMatrix(); teeth.setMatrixAt(i, dummy.matrix);
    void per;
  }
  teeth.castShadow = true; g.add(teeth);
  // jari menutup gagang (depan + belakang)
  for (let i = 0; i < 4; i++) {
    const f1 = mesh(g, new THREE.TorusGeometry(0.038, 0.016, 8, 14, Math.PI * 1.5), SKINM,
      -0.02 + i * 0.045, 0.345, 0.055, 0, 0.5, 2.4);
    f1.castShadow = true;
    mesh(g, new THREE.TorusGeometry(0.040, 0.016, 8, 14, Math.PI * 1.5), SKINM,
      -0.40 + i * 0.04, 0.095, 0, Math.PI / 2, 0, 0.6);
  }
  g.scale.setScalar(scale);
  return g;
}

// ---------- flexible saw abad-18: rantai mata-rantai bergigi + 2 gagang kayu ----------
export type FlexSaw = { group: THREE.Group; links: THREE.Mesh[]; hL: THREE.Group; hR: THREE.Group };
export function makeFlexSaw(): FlexSaw {
  const group = new THREE.Group();
  const links: THREE.Mesh[] = [];
  const linkGeo = new THREE.BoxGeometry(0.034, 0.020, 0.012);
  const toothGeo = new THREE.ConeGeometry(0.0065, 0.019, 6);
  for (let i = 0; i < 34; i++) {
    const l = new THREE.Group();
    const ring = mesh(l, linkGeo, i % 2 ? STEEL : DARKSTEEL);
    ring.rotation.x = i % 2 ? 0.5 : -0.5;
    mesh(l, toothGeo, DARKSTEEL, 0, -0.021, 0, Math.PI); // gigi halus ke bawah
    group.add(l); links.push(l as unknown as THREE.Mesh);
  }
  const handle = (): THREE.Group => {
    const h = new THREE.Group();
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i <= 10; i++) { const u = i / 10; pts.push(new THREE.Vector2(0.010 + Math.sin(u * Math.PI) * 0.024, u * 0.145)); }
    mesh(h, new THREE.LatheGeometry(pts, 16), std("#6a4020", 0.85));
    cyl(h, 0.017, 0.017, 0.030, 0, 0.158, 0, BRASS, 12); // ferrule kuningan
    sph(h, 0.030, 0, 0.005, 0, WOODD);
    return h;
  };
  const hL = handle(), hR = handle();
  group.add(hL, hR);
  return { group, links, hL, hR };
}
/** Pose rantai lentur antara dua titik gagang; bend = lengkung tengah (m), sag turun. */
export function poseFlex(fs: FlexSaw, a: THREE.Vector3, b: THREE.Vector3, bend: number, sag = 0.03) {
  const mid = a.clone().add(b).multiplyScalar(0.5); mid.y -= sag; mid.z += bend;
  const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
  fs.links.forEach((l, i) => {
    const u = (i + 0.5) / fs.links.length;
    const p = curve.getPoint(u), tan = curve.getTangent(u);
    l.position.copy(p);
    l.rotation.set(0, Math.atan2(tan.x, tan.z) + Math.PI / 2, Math.atan2(tan.y, Math.hypot(tan.x, tan.z)));
  });
  fs.hL.position.copy(a); fs.hL.rotation.set(0, 0, Math.PI / 2 + 0.25);
  fs.hR.position.copy(b); fs.hR.rotation.set(0, 0, -Math.PI / 2 - 0.25);
}

// ---------- osteotome Heine: badan gading, rel rantai, engkol ----------
export function makeOsteotome(): { group: THREE.Group; crank: THREE.Group; chain: THREE.Mesh } {
  const g = new THREE.Group();
  cyl(g, 0.055, 0.065, 0.42, -0.28, 0, 0, IVORY, 18, 0, Math.PI / 2); // badan gading
  sph(g, 0.062, -0.49, 0, 0, IVORY);
  box(g, 0.16, 0.09, 0.07, -0.02, 0.01, 0, BRASS);                    // rumah sprocket
  box(g, 0.52, 0.035, 0.045, 0.32, 0.045, 0, STEEL);                  // rel pemandu atas
  box(g, 0.52, 0.025, 0.035, 0.32, -0.045, 0, STEEL);                 // batang pemandu bawah
  const chain = box(g, 0.50, 0.020, 0.052, 0.32, 0.012, 0, DARKSTEEL);
  for (let i = 0; i < 18; i++) mesh(g, new THREE.ConeGeometry(0.008, 0.022, 6), STEEL, 0.10 + i * 0.026, -0.012, 0, Math.PI);
  mesh(g, new THREE.ConeGeometry(0.030, 0.12, 12), STEEL, 0.63, 0, 0, 0, 0, -Math.PI / 2); // ujung runcing
  cyl(g, 0.028, 0.028, 0.05, -0.02, 0.09, 0, BRASS, 12);              // knop pengatur
  const crank = new THREE.Group(); crank.position.set(-0.02, 0.06, 0.06);
  cyl(crank, 0.016, 0.016, 0.10, 0, 0, 0.03, STEEL, 10, Math.PI / 2);
  box(crank, 0.035, 0.20, 0.025, 0, 0.10, 0.085, STEEL);              // lengan engkol
  const knob = cyl(crank, 0.030, 0.036, 0.13, 0, 0.20, 0.13, IVORY, 14, Math.PI / 2); // kenop gading
  knob.castShadow = true;
  g.add(crank);
  return { group: g, crank, chain };
}

// ---------- buku 1785 ----------
export function makeBook(): THREE.Group {
  const g = new THREE.Group();
  const coverTex = ctex("book1785", 512, 720, (c) => {
    c.fillStyle = "#4a2e1c"; c.fillRect(0, 0, 512, 720);
    c.strokeStyle = "#c9a45c"; c.lineWidth = 6; c.strokeRect(36, 36, 440, 648);
    c.fillStyle = "#e8d9ae"; c.textAlign = "center";
    c.font = "bold 52px Georgia, serif";
    c.fillText("PRINCIPLES", 256, 210); c.fillText("OF", 256, 285); c.fillText("MIDWIFERY", 256, 360);
    c.font = "36px Georgia, serif"; c.fillText("JOHN AITKEN", 256, 480);
    c.font = "bold 44px Georgia, serif"; c.fillText("1785", 256, 590);
  });
  const cover = new THREE.MeshStandardMaterial({ map: coverTex, roughness: 0.7 });
  const leather = std("#4a2e1c", 0.75), pages = std("#efe6cc", 0.9);
  const bk = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.48, 0.075),
    [pages, leather, pages, pages, cover, leather]);
  bk.castShadow = true; bk.receiveShadow = true; g.add(bk);
  for (let i = 0; i < 5; i++) box(g, 0.02, 0.035, 0.085, -0.175, -0.18 + i * 0.09, 0, WOODD); // raised bands
  return g;
}

// ---------- sandwich / bayi / log ----------
export function makeSandwich(): THREE.Group {
  const g = new THREE.Group();
  const bread = std("#e8c88f", 0.85), crust = std("#b57e3e", 0.85);
  box(g, 0.30, 0.055, 0.24, 0, -0.055, 0, bread); box(g, 0.315, 0.02, 0.255, 0, -0.085, 0, crust);
  box(g, 0.29, 0.028, 0.23, 0, -0.012, 0, std("#7ab648", 0.8));   // selada
  box(g, 0.28, 0.026, 0.22, 0, 0.016, 0, std("#e8544a", 0.7));    // tomat
  box(g, 0.29, 0.022, 0.23, 0, 0.042, 0, std("#f2b63e", 0.7));    // keju
  const top = box(g, 0.30, 0.06, 0.24, 0, 0.085, 0, bread); top.rotation.z = 0.04;
  box(g, 0.315, 0.02, 0.255, 0, 0.118, 0, crust);
  return g;
}
export function makeBaby(): THREE.Group {
  const g = new THREE.Group();
  const blanket = std("#a8c8e8", 0.9), blanket2 = std("#f2d8e0", 0.9);
  const body = mesh(g, new THREE.CapsuleGeometry(0.11, 0.20, 6, 14), blanket, 0, 0, 0, 0, 0, Math.PI / 2.4);
  body.castShadow = true;
  mesh(g, new THREE.TorusGeometry(0.105, 0.028, 8, 18), blanket2, -0.05, 0.02, 0, 0, 0.9, 0.6);
  const faceTex = ctex("babyface", 256, 256, (c) => {
    c.fillStyle = "#ffe0bd"; c.fillRect(0, 0, 256, 256);
    c.strokeStyle = "#4a3226"; c.lineWidth = 7; c.lineCap = "round";
    c.beginPath(); c.arc(88, 112, 20, Math.PI * 1.08, Math.PI * 1.92); c.stroke();
    c.beginPath(); c.arc(168, 112, 20, Math.PI * 1.08, Math.PI * 1.92); c.stroke();
    c.beginPath(); c.arc(128, 148, 30, Math.PI * 0.15, Math.PI * 0.85); c.stroke();
    c.fillStyle = "rgba(240,140,140,0.55)";
    c.beginPath(); c.ellipse(66, 150, 24, 14, 0, 0, 7); c.fill();
    c.beginPath(); c.ellipse(190, 150, 24, 14, 0, 0, 7); c.fill();
  });
  const head = mesh(g, new THREE.SphereGeometry(0.095, 22, 16),
    new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.65 }), 0.20, 0.10, 0.02);
  head.rotation.y = -2.0;
  sph(g, 0.032, 0.10, -0.06, 0.10, SKINM); sph(g, 0.032, -0.02, -0.10, 0.09, SKINM);
  return g;
}
const barkTex = () => ctex("bark", 256, 256, (c, r) => {
  c.fillStyle = "#6a4a30"; c.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 90; i++) { c.fillStyle = ["#54381f", "#7d5a3a", "#453018"][i % 3];
    c.fillRect(r() * 256, 0, 3 + r() * 7, 256); }
});
const ringsTex = () => ctex("rings", 256, 256, (c) => {
  c.fillStyle = "#e0c090"; c.fillRect(0, 0, 256, 256);
  for (let r = 118; r > 8; r -= 13) { c.strokeStyle = r % 26 ? "#b98d54" : "#cfa66a"; c.lineWidth = 5;
    c.beginPath(); c.arc(128, 128, r, 0, 7); c.stroke(); }
});
export function makeLog(len = 1.5, r = 0.17): THREE.Group {
  const g = new THREE.Group();
  const side = new THREE.MeshStandardMaterial({ map: rep(barkTex(), 3, 1), roughness: 0.9 });
  const end = new THREE.MeshStandardMaterial({ map: ringsTex(), roughness: 0.85 });
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.05, len, 20), [side, end, end]);
  m.rotation.z = Math.PI / 2; m.castShadow = true; m.receiveShadow = true; g.add(m);
  return g;
}

// ---------- set hutan pinus ----------
function pine(parent: THREE.Object3D, x: number, z: number, h: number, r: () => number) {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  const bark = std("#6a4f38", 0.95);
  cyl(g, 0.08, 0.15, h * 0.70, 0, h * 0.35, 0, bark, 10); // batang lurus gundul bawah (ref 07)
  const greens = ["#2e5d33", "#386b3a", "#2a5230", "#417a42"];
  for (let i = 0; i < 4; i++) {
    const u = i / 4, rad = (1 - u * 0.60) * h * 0.115;
    mesh(g, new THREE.ConeGeometry(rad, h * 0.36, 12), std(greens[i % 4], 0.9),
      (r() - 0.5) * 0.1, h * (0.62 + u * 0.30), (r() - 0.5) * 0.1);
  }
  sph(g, h * 0.16, 0, 0.06, 0, std("#4a6a38", 1), 1.4, 0.25, 1.4); // lumut kaki
}
function buildForest(root: THREE.Group) {
  const r = rng(12801);
  const ground = mesh(root, new THREE.CircleGeometry(10.5, 40),
    new THREE.MeshStandardMaterial({ map: rep(grassHD(), 14, 14), roughness: 1 }), 0, 0, -4, -Math.PI / 2);
  ground.castShadow = false;
  // clearing tanah + lumut
  const clear = mesh(root, new THREE.CircleGeometry(4.6, 32), std("#7a8a4e", 1), 0.4, 0.012, -1.2, -Math.PI / 2);
  clear.castShadow = false;
  for (let i = 0; i < 34; i++) {
    const a = r() * Math.PI * 2, d = 2.5 + r() * 6;
    if (Math.abs(Math.cos(a) * d) > 8.6) continue;
    const m = mesh(root, new THREE.CircleGeometry(0.5 + r() * 1.1, 14),
      std(["#5d7a3e", "#6d8a46", "#527038"][i % 3], 1), Math.cos(a) * d, 0.015 + i * 0.0004, -2 + Math.sin(a) * d * 0.7, -Math.PI / 2);
    m.castShadow = false;
  }
  // pinus berlapis banyak (hindari clearing + koridor kamera z>1 x -2..3)
  let placed = 0;
  for (let i = 0; i < 220 && placed < 64; i++) {
    const a = r() * Math.PI * 2, d = 6.5 + r() * 14;
    const x = Math.cos(a) * d, z = -2.5 + Math.sin(a) * d * 0.75;
    if (Math.abs(x) > 8.8) continue;
    if (z > 1.2 && x > -4 && x < 5) continue;
    pine(root, x, z, 5.5 + r() * 4.5, r); placed++;
  }
  // pinus FG dekat tepi frame
  pine(root, -4.4, -4.4, 7.5, r); pine(root, 5.0, -4.6, 8.2, r); pine(root, -5.4, -1.4, 6.4, r); pine(root, 6.2, -1.2, 6.8, r);
  // semak, batu, tunggul, tumpukan log
  for (let i = 0; i < 34; i++) {
    const a = r() * Math.PI * 2, d = 3.4 + r() * 5.2;
    const x = Math.cos(a) * d, z = -2 + Math.sin(a) * d * 0.7;
    if (z > 0.8 && Math.abs(x) < 3.4) continue;
    sph(root, 0.32 + r() * 0.4, x, 0.22, z, std(["#3d6b34", "#4a7a3a", "#356030"][i % 3], 0.95), 1.25, 0.72, 1.1);
  }
  for (let i = 0; i < 30; i++) {
    const a = r() * Math.PI * 2, d = 2.2 + r() * 6;
    const rock = mesh(root, new THREE.DodecahedronGeometry(0.12 + r() * 0.24, 0), std("#8a7f72", 0.95),
      Math.cos(a) * d, 0.05, -1.8 + Math.sin(a) * d * 0.7, r() * 3, r() * 3, 0);
    rock.scale.y = 0.65;
  }
  for (const [x, z] of [[-2.2, -2.9], [3.9, -1.0], [-3.4, 0.2]] as const) {
    const st = makeLog(0.42, 0.30); st.rotation.z = Math.PI / 2; st.position.set(x, 0.21, z); root.add(st);
  }
  for (let i = 0; i < 5; i++) {
    const lg = makeLog(1.7, 0.16);
    lg.position.set(-2.9 + (i % 2) * 0.34, 0.17 + Math.floor(i / 2) * 0.30, -3.6);
    lg.rotation.y = 0.25; root.add(lg);
  }
  // rumput berbilah (instanced cone tipis)
  const blade = new THREE.ConeGeometry(0.014, 0.14, 5);
  const grass = new THREE.InstancedMesh(blade, std("#4d7a34", 1), 900);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 900; i++) {
    const a = r() * Math.PI * 2, d = 0.8 + Math.pow(r(), 0.6) * 7;
    dummy.position.set(Math.cos(a) * d, 0.085, -1.6 + Math.sin(a) * d * 0.72);
    dummy.rotation.set((r() - 0.5) * 0.5, r() * 3, (r() - 0.5) * 0.5);
    const s = 0.55 + r() * 0.65; dummy.scale.set(s, s, s);
    dummy.updateMatrix(); grass.setMatrixAt(i, dummy.matrix);
  }
  grass.receiveShadow = true; root.add(grass);
  for (let i = 0; i < 40; i++) sph(root, 0.024, -4 + r() * 8, 0.09, -4.5 + r() * 5,
    std(["#f2d84e", "#f6f2e8", "#e88ab0"][i % 3], 0.8));
}

// ---------- set klinik Edinburgh ----------
function table(parent: THREE.Object3D, x: number, z: number, w = 1.7) {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  const top = new THREE.MeshStandardMaterial({ map: rep(planksHD(), 1, 1), roughness: 0.8 });
  box(g, w, 0.07, 0.85, 0, 0.86, 0, top);
  for (const [lx, lz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const)
    box(g, 0.09, 0.84, 0.09, lx * (w / 2 - 0.10), 0.42, lz * 0.33, WOODD);
  box(g, w - 0.2, 0.06, 0.06, 0, 0.18, 0.33, WOODD);
  return g;
}
function candle(parent: THREE.Object3D, x: number, y: number, z: number) {
  cyl(parent, 0.035, 0.045, 0.16, x, y + 0.08, z, IVORY, 12);
  cyl(parent, 0.07, 0.09, 0.025, x, y + 0.012, z, BRASS, 14);
  const flame = sph(parent, 0.028, x, y + 0.21, z,
    new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 1.7, 0.55) }), 0.75, 1.7, 0.75);
  flame.castShadow = false;
}
function buildClinic(root: THREE.Group) {
  const CX = -16, r = rng(1785);
  const floor = mesh(root, new THREE.BoxGeometry(11, 0.04, 8),
    new THREE.MeshStandardMaterial({ map: rep(planksHD(), 3, 2), roughness: 0.85 }), CX, -0.02, -0.6);
  floor.castShadow = false;
  // cobble Edinburgh di depan klinik + gedung batu sisi
  const cob = mesh(root, new THREE.BoxGeometry(11, 0.06, 3),
    new THREE.MeshStandardMaterial({ map: rep(cobbleHD(), 4, 1), roughness: 0.95 }), CX, -0.03, 4.6);
  cob.castShadow = false;
  const stone = new THREE.MeshStandardMaterial({ map: rep(stoneHD(), 3, 2), roughness: 0.95 });
  box(root, 11, 5.2, 0.35, CX, 2.6, -3.6, stone);                       // dinding belakang batu
  box(root, 0.35, 5.2, 8, CX - 5.4, 2.6, -0.6, stone);
  box(root, 0.35, 5.2, 8, CX + 5.4, 2.6, -0.6, stone);
  box(root, 11, 0.3, 8, CX, 5.05, -0.6, WOODD);                        // balok langit-langit
  for (let i = 0; i < 6; i++) box(root, 0.22, 0.26, 8, CX - 4.5 + i * 1.8, 4.82, -0.6, WOODD);
  const warmWall = new THREE.MeshStandardMaterial({ map: rep(stoneHD("clinicwall"), 3, 1), roughness: 0.95, color: "#e2cfae" });
  box(root, 10.6, 2.5, 0.08, CX, 1.25, -3.38, warmWall);               // plester hangat bawah
  // jendela lengkung cahaya sore
  for (const wx of [CX - 3.4, CX + 3.4]) {
    const win = box(root, 1.5, 2.6, 0.06, wx, 3.1, -3.36,
      new THREE.MeshBasicMaterial({ color: new THREE.Color(1.55, 1.18, 0.72) }));
    win.castShadow = false;
    const arch = mesh(root, new THREE.CylinderGeometry(0.75, 0.75, 0.06, 20, 1, false, 0, Math.PI),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(1.55, 1.18, 0.72) }), wx, 4.4, -3.36, Math.PI / 2, 0, 0);
    arch.castShadow = false;
    box(root, 0.07, 2.6, 0.09, wx, 3.1, -3.32, WOODD);
    box(root, 1.5, 0.07, 0.09, wx, 3.1, -3.32, WOODD);
    box(root, 1.7, 0.10, 0.14, wx, 1.76, -3.30, WOODD);
  }
  // rak botol kaca + buku + instrumen kuningan
  for (const sx of [CX - 0.2, CX + 4.6]) {
    for (let lvl = 0; lvl < 3; lvl++) {
      box(root, 1.9, 0.06, 0.34, sx, 1.7 + lvl * 0.62, -3.15, WOODD);
      for (let i = 0; i < 7; i++) {
        const bx = sx - 0.8 + i * 0.26;
        if ((i + lvl) % 3 === 2) box(root, 0.16, 0.34 + r() * 0.1, 0.24, bx, 1.92 + lvl * 0.62, -3.15,
          std(["#6a3a2a", "#2e4a5a", "#5a6a3a", "#7a2e3a"][i % 4], 0.85));
        else {
          cyl(root, 0.055, 0.065, 0.26, bx, 1.87 + lvl * 0.62, -3.15,
            new THREE.MeshStandardMaterial({ color: ["#7ab8a8", "#c8a85a", "#8aa8c8"][i % 3], roughness: 0.2, metalness: 0.1, transparent: true, opacity: 0.85 }), 12);
          cyl(root, 0.025, 0.035, 0.09, bx, 2.04 + lvl * 0.62, -3.15, WOODD, 10);
        }
      }
    }
  }
  // perapian
  box(root, 1.5, 1.7, 0.5, CX - 4.7, 0.85, -3.15, new THREE.MeshStandardMaterial({ map: rep(brick(), 1, 1), roughness: 0.95 }));
  box(root, 0.9, 0.95, 0.42, CX - 4.7, 0.55, -3.05, std("#2a1c12", 1));
  const fire = sph(root, 0.30, CX - 4.7, 0.42, -2.95,
    new THREE.MeshBasicMaterial({ color: new THREE.Color(2.8, 1.25, 0.4) }), 1.25, 0.85, 0.6);
  fire.castShadow = false;
  const fl = makeLog(0.7, 0.09); fl.position.set(CX - 4.7, 0.14, -2.92); root.add(fl);
  // meja Aitken + Jeffray TERPISAH + meja peraga Heine
  table(root, -17.4, -1.7, 1.9); table(root, -13.6, -1.7, 1.9); table(root, -15.5, -1.5, 1.6);
  candle(root, -18.1, 0.90, -1.95); candle(root, -12.9, 0.90, -1.95); candle(root, -16.1, 0.90, -1.85);
  // kertas, mangkuk, instrumen di meja
  for (const tx of [-17.4, -13.6]) {
    box(root, 0.55, 0.015, 0.40, tx + 0.35, 0.905, -1.55, std("#f2ead2", 0.9), 0.2);
    cyl(root, 0.13, 0.09, 0.09, tx - 0.55, 0.945, -1.5, BRASS, 16);
    box(root, 0.30, 0.05, 0.22, tx - 0.15, 0.925, -2.0, std("#5a3a2a", 0.85), -0.15);
  }
  // bangku + kursi
  for (const [x, z] of [[-18.8, -0.9], [-12.2, -0.9], [-19.2, 0.9]] as const) {
    cyl(root, 0.24, 0.24, 0.06, x, 0.52, z, WOOD, 16);
    for (let i = 0; i < 3; i++) cyl(root, 0.03, 0.03, 0.52, x + Math.cos(i * 2.1) * 0.16, 0.26, z + Math.sin(i * 2.1) * 0.16, WOODD, 8);
  }
  // tirai besar + siluet ibu di baliknya (sopan, simbolis)
  const rod = cyl(root, 0.03, 0.03, 2.6, -19.7, 3.05, -2.3, BRASS, 10, 0, Math.PI / 2);
  rod.rotation.y = 0;
  const silTex = ctex("mothersil", 256, 512, (c) => {
    c.clearRect(0, 0, 256, 512);
    c.fillStyle = "rgba(58,44,52,0.88)";
    c.beginPath(); c.ellipse(128, 92, 42, 52, 0, 0, 7); c.fill();          // kepala
    c.beginPath(); c.ellipse(128, 300, 78, 190, 0, 0, 7); c.fill();        // badan berbaring/duduk
    c.beginPath(); c.ellipse(128, 205, 52, 70, 0, 0, 7); c.fill();
  });
  const sil = mesh(root, new THREE.PlaneGeometry(1.15, 2.3),
    new THREE.MeshBasicMaterial({ map: silTex, transparent: true, opacity: 0.55, depthWrite: false }),
    -19.7, 1.35, -2.52);
  sil.castShadow = false;
  const curtainGeo = new THREE.PlaneGeometry(2.4, 2.95, 48, 8);
  const pos = curtainGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) pos.setZ(i, Math.sin(pos.getX(i) * 9) * 0.09);
  curtainGeo.computeVertexNormals();
  const curtain = mesh(root, curtainGeo,
    new THREE.MeshStandardMaterial({ color: "#d9c9a8", roughness: 0.95, side: THREE.DoubleSide, transparent: true, opacity: 0.92 }),
    -19.7, 1.55, -2.3);
  curtain.castShadow = false;
  box(root, 2.5, 0.16, 0.10, -19.7, 3.0, -2.28, std("#8a6a4a", 0.9)); // valance
  // karpet
  const rug = mesh(root, new THREE.BoxGeometry(4.6, 0.025, 2.0), std("#7a423c", 1), CX, 0.015, -0.5);
  rug.castShadow = false;
  box(root, 4.2, 0.028, 1.7, CX, 0.016, -0.5, std("#96604c", 1)).castShadow = false;
}

// ---------- set toko perkakas ----------
function buildShop(root: THREE.Group) {
  const SX = 16, r = rng(1926);
  const floor = mesh(root, new THREE.BoxGeometry(11, 0.04, 8),
    new THREE.MeshStandardMaterial({ map: rep(cobbleHD(), 3, 2), roughness: 0.9, color: "#cfc8ba" }), SX, -0.02, -0.6);
  floor.castShadow = false;
  const wall = new THREE.MeshStandardMaterial({ map: rep(plaster(), 3, 1), roughness: 0.95, color: "#e6ddc8" });
  box(root, 11, 5.2, 0.35, SX, 2.6, -3.6, wall);
  box(root, 0.35, 5.2, 8, SX - 5.4, 2.6, -0.6, wall);
  box(root, 0.35, 5.2, 8, SX + 5.4, 2.6, -0.6, wall);
  box(root, 11, 0.3, 8, SX, 5.05, -0.6, std("#d8d2c2", 0.95));
  // jendela besar + lampu langit-langit
  for (const wx of [SX - 3.8, SX + 3.8]) {
    const win = box(root, 2.0, 2.4, 0.06, wx, 3.2, -3.38,
      new THREE.MeshBasicMaterial({ color: new THREE.Color(1.35, 1.30, 1.12) }));
    win.castShadow = false;
    box(root, 0.07, 2.4, 0.09, wx, 3.2, -3.34, DARKSTEEL);
    box(root, 2.0, 0.07, 0.09, wx, 3.2, -3.34, DARKSTEEL);
  }
  for (let i = 0; i < 3; i++) {
    const lamp = box(root, 1.6, 0.06, 0.4, SX - 3 + i * 3, 4.75, -0.8,
      new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2.05, 1.7) }));
    lamp.castShadow = false;
  }
  // pegboard tengah + perkakas gantung
  const pegTex = ctex("pegboard", 512, 512, (c) => {
    c.fillStyle = "#b98d5f"; c.fillRect(0, 0, 512, 512);
    c.fillStyle = "#8a653e";
    for (let y = 16; y < 512; y += 32) for (let x = 16; x < 512; x += 32) { c.beginPath(); c.arc(x, y, 4, 0, 7); c.fill(); }
  });
  box(root, 4.6, 2.9, 0.10, SX, 2.35, -3.30,
    new THREE.MeshStandardMaterial({ map: pegTex, roughness: 0.9 }));
  for (let i = 0; i < 8; i++) { // kapak/gagang berjajar (ref 08)
    const x = SX - 2.0 + i * 0.55;
    cyl(root, 0.028, 0.032, 1.05, x, 2.1, -3.18, WOOD, 10);
    box(root, 0.20, 0.16, 0.05, x + 0.07, 2.62, -3.18, STEEL);
  }
  // rak chainsaw oranye berderet (3 tingkat x 4)
  for (let lvl = 0; lvl < 3; lvl++) {
    box(root, 5.6, 0.08, 0.85, SX, 0.55 + lvl * 0.78, -2.75, DARKSTEEL);
    for (let i = 0; i < 4; i++) {
      const saw = makeChainsaw(0.82);
      saw.position.set(SX - 2.05 + i * 1.38, 0.78 + lvl * 0.78, -2.75);
      saw.rotation.y = -0.12 + (i % 2) * 0.2;
      root.add(saw);
      box(root, 0.30, 0.16, 0.02, SX - 2.05 + i * 1.38, 0.50 + lvl * 0.78, -2.30, WHITE); // papan harga
    }
  }
  // poster keselamatan
  const posterTex = ctex("poster", 384, 512, (c) => {
    c.fillStyle = "#f4efe2"; c.fillRect(0, 0, 384, 512);
    c.fillStyle = "#e8641e"; c.fillRect(0, 0, 384, 110);
    c.fillStyle = "#fff"; c.textAlign = "center"; c.font = "bold 52px Arial";
    c.fillText("SAFETY", 192, 72);
    c.fillStyle = "#2a2e36"; c.font = "bold 40px Arial";
    c.fillText("FIRST", 192, 175);
    c.fillStyle = "#e8641e"; c.beginPath(); c.ellipse(192, 300, 95, 62, 0, 0, 7); c.fill();
    c.fillStyle = "#8a929c"; c.fillRect(270, 288, 95, 22);
    c.fillStyle = "#2a2e36"; c.font = "28px Arial"; c.fillText("WEAR YOUR HELMET", 192, 440);
  });
  box(root, 0.95, 1.28, 0.04, SX + 4.35, 2.5, -3.36,
    new THREE.MeshStandardMaterial({ map: posterTex, roughness: 0.85 }));
  const signTex = ctex("shopsign", 1024, 192, (c) => {
    c.fillStyle = "#2e4a3a"; c.fillRect(0, 0, 1024, 192);
    c.fillStyle = "#f6e8c8"; c.textAlign = "center"; c.font = "bold 92px Arial";
    c.fillText("TIMBER & TOOLS", 512, 128);
  });
  box(root, 4.4, 0.82, 0.08, SX, 4.35, -3.36,
    new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.85 }));
  // rak gondola barang kecil + kasir + cone
  for (const gx of [SX - 4.2, SX + 4.2]) {
    box(root, 1.4, 1.7, 0.7, gx, 0.85, -1.4, DARKSTEEL);
    for (let lvl = 0; lvl < 4; lvl++) for (let i = 0; i < 4; i++)
      box(root, 0.26, 0.30, 0.5, gx - 0.48 + i * 0.32, 0.35 + lvl * 0.42, -1.4,
        std(["#e8641e", "#3f6fb5", "#d8b83e", "#5d8a3e", "#c84a5a"][Math.floor(r() * 5)], 0.8));
  }
  box(root, 1.9, 1.0, 0.8, SX + 3.6, 0.5, 0.9, WOOD);
  box(root, 0.5, 0.38, 0.08, SX + 3.6, 1.25, 0.75, DARKSTEEL, 0, 0, -0.25);
  mesh(root, new THREE.ConeGeometry(0.24, 0.62, 16), ORANGE, SX - 3.4, 0.31, 1.3);
  box(root, 0.5, 0.05, 0.5, SX - 3.4, 0.025, 1.3, ORANGE);
}

export type WorldSet = {
  heroSaw: THREE.Group; flex: FlexSaw; jeffFlex: FlexSaw; book: THREE.Group;
  osteo: { group: THREE.Group; crank: THREE.Group; chain: THREE.Mesh };
  sandwich: THREE.Group; lumberSaw: THREE.Group; logSlice: THREE.Group;
  sawdust: THREE.Points; baby: THREE.Group; tommyLog: THREE.Group; helmet: THREE.Group;
};
export function buildWorld(root: THREE.Group): WorldSet {
  buildForest(root); buildClinic(root); buildShop(root);
  const heroSaw = makeChainsaw(0.70); root.add(heroSaw);
  const flex = makeFlexSaw(); root.add(flex.group);
  const jeffFlex = makeFlexSaw(); root.add(jeffFlex.group);
  poseFlex(jeffFlex, V(-14.05, 0.96, -1.62), V(-13.25, 0.96, -1.80), 0.10, 0.005);
  const book = makeBook(); book.position.set(-17.55, 1.13, -1.78); book.rotation.set(-0.32, 0.12, 0); root.add(book);
  box(root, 0.5, 0.05, 0.4, -17.55, 0.915, -1.72, WOODD); // dudukan buku
  const osteo = makeOsteotome(); osteo.group.position.set(-15.5, 1.02, -1.5); osteo.group.rotation.y = -0.35; root.add(osteo.group);
  box(root, 0.95, 0.05, 0.34, -15.5, 0.925, -1.5, WOODD, -0.35); // alas tipis osteotome
  const sandwich = makeSandwich(); root.add(sandwich);
  const lumberSaw = makeChainsaw(1.05); root.add(lumberSaw);
  // log yang dipotong penebang + irisan terpotong
  const cutLog = makeLog(1.6, 0.19); cutLog.position.set(2.7, 0.42, -1.55); cutLog.rotation.y = 0.5; root.add(cutLog);
  box(root, 0.7, 0.30, 0.5, 2.35, 0.15, -1.75, WOODD, 0.5); box(root, 0.7, 0.30, 0.5, 3.1, 0.15, -1.35, WOODD, 0.5);
  const logSlice = makeLog(0.14, 0.19); root.add(logSlice);
  // serbuk kayu (points, dianimasikan world.ts)
  const N = 260, posArr = new Float32Array(N * 3);
  const sawdust = new THREE.Points(new THREE.BufferGeometry(),
    new THREE.PointsMaterial({ color: "#e8c88f", size: 0.035, transparent: true, opacity: 0.95 }));
  sawdust.geometry.setAttribute("position", new THREE.BufferAttribute(posArr, 3));
  sawdust.frustumCulled = false; root.add(sawdust);
  const baby = makeBaby(); root.add(baby);
  const tommyLog = makeLog(0.85, 0.14); root.add(tommyLog);
  // helm + pelindung telinga penebang (3D di atas kartu)
  const helmet = new THREE.Group();
  const dome = mesh(helmet, new THREE.SphereGeometry(0.30, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), ORANGE2, 0, 0.02, 0);
  dome.scale.set(1, 0.78, 1);
  cyl(helmet, 0.33, 0.35, 0.045, 0, 0.0, 0, ORANGE, 20);
  cyl(helmet, 0.11, 0.11, 0.07, -0.30, -0.16, 0, BLACK, 14, 0, Math.PI / 2);
  cyl(helmet, 0.11, 0.11, 0.07, 0.30, -0.16, 0, BLACK, 14, 0, Math.PI / 2);
  root.add(helmet);
  return { heroSaw, flex, jeffFlex, book, osteo, sandwich, lumberSaw, logSlice, sawdust, baby, tommyLog, helmet };
}
