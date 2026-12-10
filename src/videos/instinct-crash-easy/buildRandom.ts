// Static scenery for The Instinct That Makes You Crash — Video 115.
// SATU jalan pegunungan + tikungan kiri menyapu dalam SATU dunia statis
// (buildMountainRoad):
// - JALAN: aspal abu gelap bertekstur (speckle + retak) + garis tengah putih
//   putus-putus + garis tepi putih, lebar 7 m, centerline Catmull-Rom
//   (story.ROAD_WAYPOINTS): lurus barat (x -48..-14, z 14) -> tikungan kiri
//   (apex ~x 2, z 2) -> lurus utara (x -26..-2, z -21).
// - GUARDRAIL W-BEAM: baja galvanis abu-perak profil W ganda (2 balok
//   horizontal + tiang tiap ~2 m) di sisi LUAR tikungan (selatan/timur,
//   story.GUARDRAIL) — ref 04/05.
// - TEBING BATU: dinding batu berstrata di sisi DALAM tikungan (barat/utara)
//   + bongkahan batu di kaki tebing.
// - PINUS: ~70 pohon pinus kerucut hijau gelap berlapis di lereng (HARUS
//   BANYAK), jauh dari koridor jalan.
// - LEMBAH + PEGUNUNGAN: lantai lembah hijau di timur (di bawah guardrail,
//   y -6) + sungai biru + 7 puncak gunung berlapis di kejauhan + haze.
// - PULL-OFF: bahu jalan kerikil di (-30, 18.5) — tempat debat duo +
//   motor parkir + penonton latar.
// - PROP KUNCI (3D volumetrik + PBR, foto referensi wajib): motor sport
//   merah (2 roda bulat + ban hitam + tangki + jok + setang clip-on +
//   lampu depan + knalpot, roda berputar, MIRING saat menikung — ref 01/02/03),
//   P-47 Thunderbolt (badan gemuk olive drab + sayap lurus rendah +
//   baling-baling 4 bilah + bintang AS — ref 06/10), garis tatapan S5
//   (garis cahaya kuning + cincin target di tangent point), rambu tikungan
//   (diamond kuning + panah belok).
// Bentuk/warna/proporsi = ref-photos/01-10 (REFERENCES.md).
// Anti-flicker: bidang jalan/tanah berjarak 0,05 m, tidak koplanar.
// BLOOM: sumber cahaya HARUS HDR — matahari (sun disc, world.ts) + lensa
// lampu motor.
import * as THREE from "three";
import { lam, Kit, Ray } from "./build";
import { ctex, rep, gravel } from "./paint";
import { roadPoint, roadTangent, GUARDRAIL } from "./story";

export type MountainSet = {
  roadGroup: THREE.Group; guardrailGroup: THREE.Group; terrainGroup: THREE.Group;
  bikeGroup: THREE.Group; bikeWheels: THREE.Mesh[]; bikeLean: THREE.Group;
  planeGroup: THREE.Group; planeProp: THREE.Group;
  gazeGroup: THREE.Group; gazeLine: THREE.Mesh; gazeRing: THREE.Mesh;
};
export type PrisonSet = MountainSet;
export type ShipSet = MountainSet;
export type RandomSet = MountainSet;

const box = (mat: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number, ry = 0): THREE.Mesh => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = true; m.receiveShadow = true;
  return m;
};
const cyl = (mat: THREE.Material, rt: number, rb: number, h: number, x: number, y: number, z: number, seg = 16): THREE.Mesh => {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
  return m;
};
const sph = (mat: THREE.Material, r: number, x: number, y: number, z: number, sx = 1, sy = 1, sz = 1): THREE.Mesh => {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 24), mat);
  m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = true; m.receiveShadow = true;
  return m;
};
/** batang lurus antara dua titik */
const strut = (mat: THREE.Material, a: [number, number, number], b: [number, number, number], r: number): THREE.Mesh => {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
  const len = va.distanceTo(vb);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 8), mat);
  m.position.copy(va).add(vb).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize());
  m.castShadow = true; m.receiveShadow = true;
  return m;
};
/** RNG deterministik (seeded) — dunia sama di tiap render. */
const mulberry = (seed: number) => {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/** Aspal abu gelap bertekstur: speckle + retak samar + tambalan. */
const asphaltTex = () => ctex("icAsphalt", 512, 512, (g, r) => {
  g.fillStyle = "#3a3a3c"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 5200; i++) {
    g.fillStyle = r() > 0.5 ? "rgba(20,20,22,0.20)" : "rgba(150,150,155,0.12)";
    g.fillRect(r() * 512, r() * 512, 1 + r() * 2, 1 + r() * 2);
  }
  // tambalan aspal lebih gelap (persegi panjang samar)
  for (let i = 0; i < 8; i++) {
    g.fillStyle = "rgba(25,25,28,0.35)";
    g.fillRect(r() * 400, r() * 400, 60 + r() * 80, 40 + r() * 60);
  }
  // retak samar
  g.strokeStyle = "rgba(15,15,18,0.5)"; g.lineWidth = 1.5;
  for (let i = 0; i < 6; i++) {
    g.beginPath(); let x = r() * 512, y = r() * 512; g.moveTo(x, y);
    for (let k = 0; k < 5; k++) { x += (r() - 0.5) * 70; y += (r() - 0.5) * 70; g.lineTo(x, y); }
    g.stroke();
  }
});
/** Rumput pegunungan: hijau bertekstur bilah + bercak tanah. */
const meadowTex = () => ctex("icMeadow", 512, 512, (g, r) => {
  g.fillStyle = "#4a6a35"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4200; i++) {
    g.fillStyle = r() > 0.5 ? "rgba(30,60,20,0.25)" : "rgba(120,160,70,0.20)";
    const x = r() * 512, y = r() * 512;
    g.fillRect(x, y, 1.5, 4 + r() * 5);
  }
  for (let i = 0; i < 24; i++) {
    g.fillStyle = "rgba(110,85,55,0.18)";
    g.beginPath(); g.arc(r() * 512, r() * 512, 8 + r() * 22, 0, Math.PI * 2); g.fill();
  }
});
/** Batu berstrata horizontal (tebing) — ref 07 + standar rel kereta. */
const strataTex = () => ctex("icStrata", 512, 512, (g, r) => {
  g.fillStyle = "#7a7268"; g.fillRect(0, 0, 512, 512);
  const cols = ["#6a6258", "#8a7f72", "#5a5248", "#9a8f80", "#746a5e", "#7d6a55", "#5e5648"];
  // lapis TIDAK teratur: lebar + offset acak, tepi bergelombang (bukan garis lurus sempurna)
  let y = 0;
  while (y < 512) {
    const hgt = 10 + Math.floor(r() * 30);
    g.fillStyle = cols[Math.floor(r() * cols.length)];
    g.fillRect(0, y, 512, hgt);
    g.fillStyle = "rgba(30,25,20,0.35)";
    g.beginPath(); g.moveTo(0, y + hgt);
    for (let x = 0; x <= 512; x += 32) g.lineTo(x, y + hgt + (r() - 0.5) * 6);
    g.lineTo(512, y + hgt + 3); g.lineTo(512, y + hgt - 3); g.lineTo(0, y + hgt - 3);
    g.closePath(); g.fill();
    y += hgt;
  }
  for (let i = 0; i < 300; i++) {
    g.fillStyle = r() > 0.5 ? "rgba(40,35,30,0.2)" : "rgba(200,190,175,0.12)";
    g.fillRect(r() * 512, r() * 512, 2 + r() * 4, 2 + r() * 4);
  }
  // retak vertikal
  g.strokeStyle = "rgba(35,30,25,0.45)"; g.lineWidth = 2;
  for (let i = 0; i < 10; i++) {
    const x = r() * 512;
    g.beginPath(); g.moveTo(x, 0);
    let xx = x; for (let y = 0; y < 512; y += 40) { xx += (r() - 0.5) * 24; g.lineTo(xx, y); }
    g.stroke();
  }
});
/** Rambu tikungan: diamond kuning + panah belok hitam. */
const curveSignTex = () => ctex("icCurveSign", 256, 256, (g) => {
  g.fillStyle = "#f2c200"; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = "#1a1a1a"; g.lineWidth = 10; g.strokeRect(6, 6, 244, 244);
  // panah belok kiri (menukik ke kiri)
  g.strokeStyle = "#1a1a1a"; g.lineWidth = 16; g.lineCap = "round";
  g.beginPath(); g.moveTo(150, 210); g.lineTo(150, 130); g.quadraticCurveTo(150, 70, 85, 70); g.stroke();
  g.fillStyle = "#1a1a1a";
  g.beginPath(); g.moveTo(85, 45); g.lineTo(55, 78); g.lineTo(115, 78); g.closePath(); g.fill();
});
/** Bintang AS (P-47): lingkaran biru + bintang putih. */
const usStarTex = () => ctex("icUsStar", 128, 128, (g) => {
  g.fillStyle = "#2a3a6a"; g.beginPath(); g.arc(64, 64, 62, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#f4f2ec";
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 === 0 ? 46 : 19;
    const x = 64 + Math.cos(a) * rr, y = 64 + Math.sin(a) * rr;
    if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
  }
  g.closePath(); g.fill();
});

/** Ribbon jalan mengikuti roadPoint (t 0..1): aspal + garis tengah + tepi.
 *  Mengembalikan grup + daftar titik tengah (untuk guardrail/tebing/pinus). */
const buildRoad = (root: THREE.Group): { center: [number, number][] } => {
  const g = new THREE.Group();
  const N = 160;
  const center: [number, number][] = [];
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  const asphalt = lam("icAsphaltM", () => ({ map: rep(asphaltTex(), 48, 1) }));
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const [px, pz] = roadPoint(t);
    const [dx, dz] = roadTangent(t);
    const nx = dz, nz = -dx; // normal kanan
    center.push([px, pz]);
    pos.push(px - nx * 3.5, 0.01, pz - nz * 3.5, px + nx * 3.5, 0.01, pz + nz * 3.5);
    uv.push(0, t * 48, 1, t * 48);
    if (i < N) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const road = new THREE.Mesh(geo, asphalt);
  road.receiveShadow = true;
  g.add(road);
  // garis tengah putih putus-putus (kotak 1,6 x 0,14 tiap 4 m)
  const lineMat = lam("icLineWhite", () => ({ color: "#e8e6de", roughness: 0.7 }));
  for (let i = 0; i < center.length; i += 5) {
    const [px, pz] = center[i];
    const [dx, dz] = roadTangent(i / N);
    const yaw = Math.atan2(dx, dz);
    const dash = box(lineMat, 0.14, 0.02, 1.6, px, 0.025, pz, yaw);
    dash.castShadow = false;
    g.add(dash);
  }
  // garis tepi putih kontinu (strip tipis di ±3,2 m)
  for (const side of [-1, 1] as const) {
    const epos: number[] = [], eidx: number[] = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      const [px, pz] = center[i];
      const [dx, dz] = roadTangent(t);
      const nx = dz, nz = -dx;
      const cx = px + nx * 3.2 * side, cz = pz + nz * 3.2 * side;
      epos.push(cx - nx * 0.07, 0.025, cz - nz * 0.07, cx + nx * 0.07, 0.025, cz + nz * 0.07);
      if (i < N) { const a = i * 2; eidx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    }
    const egeo = new THREE.BufferGeometry();
    egeo.setAttribute("position", new THREE.Float32BufferAttribute(epos, 3));
    egeo.setIndex(eidx);
    egeo.computeVertexNormals();
    const edge = new THREE.Mesh(egeo, lineMat);
    edge.receiveShadow = false;
    g.add(edge);
  }
  root.add(g);
  return { center };
};

/** Guardrail W-beam baja galvanis di sepanjang GUARDRAIL: 2 balok horizontal
 *  (profil W disederhanakan jadi 2 strip) + tiang baja tiap ~2 m. */
const buildGuardrail = (root: THREE.Group) => {
  const g = new THREE.Group();
  const steel = lam("icGuardSteel", () => ({ color: "#b8bcc2", roughness: 0.35, metalness: 0.75 }));
  const steelDark = lam("icGuardPost", () => ({ color: "#6a7078", roughness: 0.5, metalness: 0.6 }));
  const pts = GUARDRAIL;
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, z0] = pts[i], [x1, z1] = pts[i + 1];
    const dx = x1 - x0, dz = z1 - z0, len = Math.hypot(dx, dz);
    const yaw = Math.atan2(dx, dz);
    const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
    // 2 strip balok W (atas y 0,72, bawah y 0,45)
    g.add(box(steel, 0.07, 0.14, len, mx, 0.72, mz, yaw));
    g.add(box(steel, 0.07, 0.14, len, mx, 0.45, mz, yaw));
    // tiang tiap ~2 m di sepanjang segmen
    const nPosts = Math.max(1, Math.round(len / 2));
    for (let k = 0; k <= nPosts; k++) {
      const u = k / nPosts;
      g.add(box(steelDark, 0.14, 0.7, 0.14, x0 + dx * u, 0.35, z0 + dz * u));
    }
  }
  root.add(g);
};

/** Satu pohon pinus: batang + 3 kerucut hijau gelap berlapis. */
const buildPine = (r: () => number, h: number): THREE.Group => {
  const g = new THREE.Group();
  const bark = lam("icBark", () => ({ color: "#6a4a2f", roughness: 0.9 }));
  const leafCols = ["#2a4a26", "#33552c", "#243f22"];
  const leaf = lam("icPine" + Math.floor(r() * 3), () => ({ color: leafCols[Math.floor(r() * 3)], roughness: 0.9 }));
  g.add(cyl(bark, 0.09 * h / 4, 0.13 * h / 4, 1.1 * h / 4, 0, 0.55 * h / 4, 0, 8));
  const tiers: [number, number, number][] = [[1.15, 1.5, 1.15], [0.88, 1.3, 2.15], [0.6, 1.1, 3.05]];
  for (const [rad, ch, cy] of tiers) {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(rad * h / 4, ch * h / 4, 10), leaf);
    cone.position.set(0, (cy * h) / 4, 0);
    cone.castShadow = true; cone.receiveShadow = true;
    g.add(cone);
  }
  return g;
};

/** Motor sport merah 3D (ref 01/02/03): 2 roda bulat + tangki + jok +
 *  setang clip-on + lampu depan + knalpot + fairing. Nose +x, origin tanah
 *  di tengah motor. Roda dikembalikan supaya world.ts bisa memutarnya. */
const buildBike = (): { group: THREE.Group; wheels: THREE.Mesh[] } => {
  const g = new THREE.Group();
  const lean = new THREE.Group(); // grup dalam untuk lean (roll) — world.ts memutar lean.rotation.x
  g.add(lean);
  const red = lam("icBikeRed", () => ({ color: "#b01e1e", roughness: 0.35, metalness: 0.25 }));
  const black = lam("icBikeBlack", () => ({ color: "#1e1e22", roughness: 0.6, metalness: 0.2 }));
  const tireM = lam("icBikeTire", () => ({ color: "#141416", roughness: 0.95 }));
  const steel = lam("icBikeSteel", () => ({ color: "#c8ccd2", roughness: 0.3, metalness: 0.85 }));
  const chrome = lam("icBikeChrome", () => ({ color: "#d8dce2", roughness: 0.15, metalness: 0.95 }));
  const lensM = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 2.2, 1.6) });
  const wheels: THREE.Mesh[] = [];
  const mkWheel = (x: number): THREE.Group => {
    const w = new THREE.Group();
    w.position.set(x, 0.31, 0);
    const tireGeo = new THREE.TorusGeometry(0.24, 0.075, 12, 28);
    const tire = new THREE.Mesh(tireGeo, tireM);
    tire.castShadow = true;
    w.add(tire);
    const hubGeo = new THREE.CylinderGeometry(0.1, 0.1, 0.06, 12);
    hubGeo.rotateX(Math.PI / 2);
    const hub = new THREE.Mesh(hubGeo, steel);
    w.add(hub);
    // 5 jari-jari (parented ke roda supaya ikut berputar)
    for (let i = 0; i < 5; i++) {
      const sp = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.42, 0.02), steel);
      sp.position.set(0, 0, 0.035);
      sp.rotation.z = (i * Math.PI * 2) / 5;
      w.add(sp);
    }
    // cakram rem
    const discGeo = new THREE.CylinderGeometry(0.14, 0.14, 0.02, 16);
    discGeo.rotateX(Math.PI / 2);
    const disc = new THREE.Mesh(discGeo, chrome);
    disc.position.set(0, 0, -0.045);
    w.add(disc);
    lean.add(w);
    wheels.push(w as unknown as THREE.Mesh);
    return w;
  };
  mkWheel(0.72); mkWheel(-0.72);
  // rangka + tangki + jok + ekor
  lean.add(box(red, 1.15, 0.12, 0.22, 0, 0.62, 0)); // rangka
  const tank = sph(red, 0.20, 0.22, 0.76, 0, 1.05, 0.8, 0.85); // tangki (kecil — v1 terlalu bulat/besar)
  lean.add(tank);
  lean.add(box(black, 0.55, 0.09, 0.26, -0.32, 0.8, 0)); // jok
  const tail = box(red, 0.42, 0.07, 0.24, -0.68, 0.83, 0);
  tail.rotation.z = 0.15; lean.add(tail); // ekor naik landai (v1 0,28 = papan tegak)
  // garpu depan + setang clip-on
  lean.add(strut(steel, [0.72, 0.31, 0.09], [0.58, 0.92, 0.09], 0.03));
  lean.add(strut(steel, [0.72, 0.31, -0.09], [0.58, 0.92, -0.09], 0.03));
  const bar = cyl(black, 0.02, 0.02, 0.56, 0.58, 0.95, 0, 8);
  bar.rotation.x = Math.PI / 2; lean.add(bar); // setang (sumbu z)
  lean.add(box(black, 0.06, 0.05, 0.12, 0.58, 0.95, 0.28)); // grip kanan
  lean.add(box(black, 0.06, 0.05, 0.12, 0.58, 0.95, -0.28)); // grip kiri
  // fairing + windscreen + lampu depan
  const fair = box(red, 0.3, 0.32, 0.3, 0.55, 0.72, 0);
  fair.rotation.z = -0.35; lean.add(fair);
  const screen = box(new THREE.MeshLambertMaterial({ color: "#5a6a72", transparent: true, opacity: 0.6 }), 0.12, 0.16, 0.2, 0.52, 0.92, 0);
  screen.rotation.z = -0.6; lean.add(screen);
  const head = cyl(lensM, 0.07, 0.07, 0.05, 0.72, 0.78, 0, 12);
  head.rotation.z = Math.PI / 2; lean.add(head);
  // knalpot kanan + spion + plat nomor belakang
  const exh = cyl(chrome, 0.05, 0.06, 0.7, -0.1, 0.32, 0.16, 12);
  exh.rotation.z = Math.PI / 2 - 0.08; lean.add(exh);
  lean.add(strut(steel, [0.58, 0.95, 0.2], [0.52, 1.08, 0.28], 0.012));
  lean.add(box(black, 0.03, 0.07, 0.1, 0.52, 1.1, 0.29));
  lean.add(strut(steel, [0.58, 0.95, -0.2], [0.52, 1.08, -0.28], 0.012));
  lean.add(box(black, 0.03, 0.07, 0.1, 0.52, 1.1, -0.29));
  lean.add(box(lam("icBikePlate", () => ({ color: "#e8e6de" })), 0.02, 0.12, 0.18, -0.9, 0.72, 0));
  return { group: g, wheels };
};

/** P-47 Thunderbolt 3D (ref 06/10): badan gemuk olive drab + sayap lurus
 *  rendah + baling-baling 4 bilah + ekor + kanopi + bintang AS.
 *  Nose +x, origin di tengah pesawat (fuselage center y 0). */
const buildP47 = (): { group: THREE.Group; prop: THREE.Group } => {
  const g = new THREE.Group();
  const olive = lam("icP47Olive", () => ({ color: "#4a5238", roughness: 0.55, metalness: 0.15 }));
  const oliveDark = lam("icP47Dark", () => ({ color: "#3a4028", roughness: 0.6, metalness: 0.15 }));
  const darkM = lam("icP47Dark2", () => ({ color: "#2a2a30", roughness: 0.5, metalness: 0.3 }));
  const glassM = lam("icP47Glass", () => ({ color: "#7a9ab0", roughness: 0.15, metalness: 0.4 }));
  // fuselage: silinder meruncing, nose (+x) r 0,55 -> ekor r 0,28, panjang 7
  const fus = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.28, 7, 16), olive);
  fus.rotation.z = -Math.PI / 2;
  fus.position.set(0, 0, 0);
  fus.castShadow = true; fus.receiveShadow = true;
  g.add(fus);
  // cowl mesin (cincin gelap di hidung)
  const cowl = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.55, 0.5, 16), darkM);
  cowl.rotation.z = -Math.PI / 2;
  cowl.position.set(3.4, 0, 0);
  g.add(cowl);
  // baling-baling 4 bilah + spinner (berputar di world.ts)
  const prop = new THREE.Group();
  prop.position.set(3.72, 0, 0);
  for (let i = 0; i < 4; i++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.9, 0.2), darkM);
    blade.position.set(0, 0, 0);
    blade.rotation.x = (i * Math.PI) / 2 + 0.35;
    // bilah memanjang radial: geser dari pusat
    const holder = new THREE.Group();
    holder.rotation.x = (i * Math.PI) / 2;
    const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.9, 0.2), darkM);
    b2.position.set(0, 0.95, 0);
    b2.rotation.x = 0.35;
    holder.add(b2);
    prop.add(holder);
    void blade;
  }
  const spinner = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.4, 12), oliveDark);
  spinner.rotation.z = -Math.PI / 2;
  spinner.position.set(0.2, 0, 0);
  prop.add(spinner);
  g.add(prop);
  // sayap lurus rendah: span 11 m, chord 1,8 m
  const wing = box(olive, 1.8, 0.1, 11, 0.3, -0.15, 0);
  g.add(wing);
  // ujung sayap (lampu navigasi: merah kiri, hijau kanan)
  const navL = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.08, 0.1), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.0, 0.2, 0.2) }));
  navL.position.set(0.3, -0.15, -5.5); g.add(navL);
  const navR = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.08, 0.1), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.2, 2.0, 0.4) }));
  navR.position.set(0.3, -0.15, 5.5); g.add(navR);
  // ekor: stabilizer horizontal + fin vertikal
  g.add(box(olive, 1.1, 0.08, 3.4, -3.2, 0.05, 0));
  g.add(box(olive, 1.1, 1.3, 0.08, -3.2, 0.6, 0));
  // windscreen kecil di depan kokpit (kanopi gelembung DIHAPUS — kanopi
  // opaque menyembunyikan pilot; kokpit TERBUKA: kepala + bahu pilot
  // terlihat di atas fuselage seperti pilot WWII sungguhan)
  const windshield = box(glassM, 0.08, 0.3, 0.55, 0.85, 0.35, 0);
  windshield.rotation.z = -0.5;
  g.add(windshield);
  // bintang AS di kedua sisi fuselage
  for (const s of [-1, 1] as const) {
    const star = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.8),
      new THREE.MeshBasicMaterial({ map: usStarTex(), transparent: true }));
    star.position.set(0.6, 0.05, s * 0.56);
    star.rotation.y = s > 0 ? 0 : Math.PI;
    g.add(star);
  }
  return { group: g, prop };
};

export const buildMountainRoad = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []): MountainSet => {
  void kit; void rays;
  const roadGroup = new THREE.Group();
  const guardrailGroup = new THREE.Group();
  const terrainGroup = new THREE.Group();
  root.add(roadGroup, guardrailGroup, terrainGroup);
  const r = mulberry(115);

  // ---- tanah padang rumput 600x600 (y -0,05, di bawah jalan) ----
  {
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(600, 600),
      lam("icGround", () => ({ map: rep(meadowTex(), 24, 24) })));
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(0, -0.05, 0);
    ground.receiveShadow = true;
    terrainGroup.add(ground);
  }
  // ---- lantai lembah timur (y -6, di luar guardrail) + sungai ----
  {
    const valley = new THREE.Mesh(new THREE.PlaneGeometry(420, 260),
      lam("icValley", () => ({ map: rep(meadowTex(), 10, 8), color: "#5a7a40" })));
    valley.rotation.x = -Math.PI / 2;
    valley.position.set(220, -6, -10);
    valley.receiveShadow = true;
    terrainGroup.add(valley);
    // sungai biru berliku di lembah
    const riverPts: [number, number][] = [[60, -60], [110, -30], [150, 10], [210, 30], [280, -10], [350, -40]];
    const rpos: number[] = [], ridx: number[] = [];
    for (let i = 0; i < riverPts.length; i++) {
      const [rx, rz] = riverPts[i];
      const [nx, nz] = i + 1 < riverPts.length
        ? [riverPts[i + 1][0] - rx, riverPts[i + 1][1] - rz]
        : [riverPts[i][0] - riverPts[i - 1][0], riverPts[i][1] - riverPts[i - 1][1]];
      const n = Math.hypot(nx, nz) || 1, px = -nz / n, pz = nx / n;
      rpos.push(rx - px * 5, -5.9, rz - pz * 5, rx + px * 5, -5.9, rz + pz * 5);
      if (i < riverPts.length - 1) { const a = i * 2; ridx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    }
    const rgeo = new THREE.BufferGeometry();
    rgeo.setAttribute("position", new THREE.Float32BufferAttribute(rpos, 3));
    rgeo.setIndex(ridx);
    rgeo.computeVertexNormals();
    const river = new THREE.Mesh(rgeo, lam("icRiver", () => ({ color: "#3a7ab0", roughness: 0.25, metalness: 0.1 })));
    terrainGroup.add(river);
  }
  // ---- jalan + guardrail ----
  const { center } = buildRoad(roadGroup);
  buildGuardrail(guardrailGroup);
  // ---- tebing batu di sisi DALAM tikungan ----
  {
    const rockMat = lam("icRock", () => ({ map: rep(strataTex(), 2, 1.5) }));
    const cliffPts: [number, number, number, number][] = [
      // x, z, tinggi, lebar — TINGGI (10-14 m, puncak di luar frame) +
      // rotasi acak besar supaya terbaca DINDING batu, bukan kotak kardus
      [-10, 5, 12, 8], [-6, -3, 14, 7], [-11, -11, 13, 8], [-19, -16, 11, 7], [-27, -18, 10, 6],
      [-16, 0, 9, 5], [-3, -9, 10, 5],
    ];
    for (const [cx, cz, h, w] of cliffPts) {
      const rock = box(rockMat, w, h, 2.2 + r() * 1.6, cx, h / 2 - 0.3, cz + (r() - 0.5) * 2, r() * 1.6 - 0.8); // rotasi + depth acak — muka tebing tidak satu bidang datar
      terrainGroup.add(rock);
    }
    // bongkahan batu di kaki tebing + pinggir jalan
    for (let i = 0; i < 26; i++) {
      const a = r() * Math.PI * 2, d = 8 + r() * 14;
      const bx = -8 + Math.cos(a) * d, bz = -6 + Math.sin(a) * d * 0.8;
      // jauh dari jalan (cek jarak ke centerline)
      let near = false;
      for (const [cx, cz] of center) if (Math.hypot(bx - cx, bz - cz) < 5.5) { near = true; break; }
      if (near) continue;
      const s = 0.4 + r() * 0.9;
      terrainGroup.add(sph(rockMat, s, bx, s * 0.4, bz, 1 + r() * 0.5, 0.6 + r() * 0.4, 1));
    }
  }
  // ---- pinus BANYAK di lereng (jauh dari jalan + pull-off) ----
  {
    let placed = 0, tries = 0;
    while (placed < 70 && tries < 600) {
      tries++;
      const x = -60 + r() * 110, z = -42 + r() * 78;
      if (Math.hypot(x - -30, z - 18.5) < 7) continue; // pull-off bersih
      let near = false;
      for (const [cx, cz] of center) if (Math.hypot(x - cx, z - cz) < 6.5) { near = true; break; }
      if (near) continue;
      // jauh dari guardrail juga (jangan menembus pagar)
      for (const [gx, gz] of GUARDRAIL) if (Math.hypot(x - gx, z - gz) < 2.5) { near = true; break; }
      if (near) continue;
      const tree = buildPine(r, 3.6 + r() * 1.8);
      tree.position.set(x, -0.05, z);
      tree.rotation.y = r() * Math.PI * 2;
      terrainGroup.add(tree);
      placed++;
    }
  }
  // ---- pegunungan berlapis di kejauhan ----
  {
    const peaks: [number, number, number, number][] = [
      // x, z, radius, tinggi
      [-260, -180, 110, 150], [-120, -280, 130, 180], [60, -260, 120, 160],
      [220, -180, 140, 190], [300, 40, 120, 150], [180, 220, 130, 170],
      [-40, 260, 120, 150], [-240, 120, 110, 140],
    ];
    const cols = ["#5a6a7a", "#6a7a8a", "#4a5a6a", "#7a8a9a"];
    peaks.forEach(([px, pz, pr, ph], i) => {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(pr, ph, 7),
        lam("icPeak" + i, () => ({ color: cols[i % cols.length], roughness: 1 })));
      cone.position.set(px, ph / 2 - 8, pz);
      cone.rotation.y = r() * Math.PI;
      terrainGroup.add(cone);
      // salju di puncak (kerucut kecil putih di atas)
      const snow = new THREE.Mesh(new THREE.ConeGeometry(pr * 0.28, ph * 0.28, 7),
        lam("icSnow" + i, () => ({ color: "#e8ecf2", roughness: 0.9 })));
      snow.position.set(px, ph - 8 - (ph * 0.28) / 2 + (ph * 0.28) / 2, pz);
      snow.position.y = ph * 0.86 - 8;
      snow.rotation.y = cone.rotation.y;
      terrainGroup.add(snow);
    });
  }
  // ---- pull-off kerikil (tempat debat) ----
  {
    const pad = new THREE.Mesh(new THREE.CircleGeometry(6.5, 28),
      lam("icPulloff", () => ({ map: rep(gravel(), 4, 4) })));
    pad.rotation.x = -Math.PI / 2;
    pad.position.set(-30, -0.02, 18.5);
    pad.receiveShadow = true;
    terrainGroup.add(pad);
    // rambu tikungan di tepi jalan (x -20, z 17,2 — menghadap lalu lintas dari barat)
    const post = cyl(lam("icSignPost", () => ({ color: "#8a8a86", roughness: 0.5, metalness: 0.6 })), 0.04, 0.04, 2.2, -20, 1.1, 17.2, 8);
    terrainGroup.add(post);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.85),
      new THREE.MeshBasicMaterial({ map: curveSignTex() }));
    sign.position.set(-20, 2.3, 17.2);
    sign.rotation.y = -Math.PI / 2; // menghadap barat (-x, arah datang kendaraan)
    sign.rotation.z = Math.PI / 4; // diamond
    terrainGroup.add(sign);
    // batu pembatas pull-off (3 batu besar)
    const rockMat = lam("icRock2", () => ({ map: rep(strataTex(), 1, 1) }));
    for (const [bx, bz] of [[-35.5, 15.5], [-24.5, 15.8], [-36, 21.5]] as [number, number][]) {
      terrainGroup.add(sph(rockMat, 0.55, bx, 0.25, bz, 1.2, 0.7, 1));
    }
  }
  // ---- motor sport (grup, diposisikan per frame di world.ts) ----
  const { group: bikeGroup, wheels: bikeWheels } = buildBike();
  bikeGroup.visible = true;
  root.add(bikeGroup);
  const bikeLean = bikeGroup.children[0] as THREE.Group;
  // ---- P-47 (grup, diposisikan per frame di world.ts) ----
  const { group: planeGroup, prop: planeProp } = buildP47();
  planeGroup.visible = false;
  root.add(planeGroup);
  // ---- gaze line S5 (grup, diposisikan per frame di world.ts) ----
  const gazeGroup = new THREE.Group();
  const gazeMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.8, 0.4) });
  const gazeLine = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1, 8), gazeMat);
  gazeLine.castShadow = false;
  gazeGroup.add(gazeLine);
  const gazeRing = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.07, 10, 28),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.8, 0.4) }));
  gazeRing.rotation.x = -Math.PI / 2;
  gazeRing.visible = false;
  root.add(gazeRing); // di root (TIDAK ikut rotasi gazeGroup) — posisi dunia langsung
  gazeGroup.visible = false;
  root.add(gazeGroup);

  return {
    roadGroup, guardrailGroup, terrainGroup,
    bikeGroup, bikeWheels, bikeLean,
    planeGroup, planeProp,
    gazeGroup, gazeLine, gazeRing,
  };
};
export const buildPrison = buildMountainRoad;
export const buildShip = buildMountainRoad;
