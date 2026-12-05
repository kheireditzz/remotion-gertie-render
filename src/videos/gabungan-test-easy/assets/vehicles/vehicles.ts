// Perpustakaan aset bersama — KENDARAAN.
// Diekstrak 4 Des 2026: sepeda roadster India (BIKE + bicycleGroup) dari
// manjhi-easy/build.ts — v2 4 Des 2026, dimensi adalah SATU-SATUNYA sumber
// kebenaran untuk titik kontak penunggang (sadel/grip/pedal di cast.ts DAN
// putaran roda/crank di world.ts HARUS ikut angka ini);
// wagonGroup dari slow-eddie-easy/build.ts; buildTruck dari roswell-easy/world.ts.
// 4 Des 2026 (lanjut): horseGroup dari slow-eddie-easy/build.ts (kuda western
// + pelana + sanggurdi + kekang, gait canter via userData pivot);
// trainGroups + PAL_NEW/PAL_OLD dari railroad-sun-kink-easy/build.ts (lokomotif
// uap 4-4-0 + tender + boxcar + flatcar + caboose, roda bisa diputar);
// carGroup dari joan-ginther-easy/build.ts (sedan 4 pintu); airlinerGroup dari
// hudson-easy/world.ts (Airbus A320); artilleryGunGroup dari wojtek-bear-easy/
// world.ts (meriam lapangan + roda berjari-jari).
// Video lama TIDAK diubah; video BARU import dari sini.
import * as THREE from "three";
import { Batch, boxGeo, quad, V, lam, type V3 } from "../world/batch";
import { NOINK } from "../textures/ink";
import { twoTone } from "../textures/shade";
import { ctex } from "../textures/paint";

/** Dimensions of the roadster bicycle — ONE source of truth, shared with
 *  cast.ts (the rider's saddle/grips/pedals in the drawing) and world.ts
 *  (wheel spin + crank). If these numbers change, the rider's contact points
 *  MUST change with them, or the hands/feet will not land on the bike. */
export const BIKE = {
  saddle: { x: -0.25, y: 0.76 },   // saddle top (the butt sits here)
  grip: { x: 0.30, y: 0.90 },      // handlebar grip centre
  crank: { x: 0.0, y: 0.30, r: 0.15 }, // bottom bracket + crank radius
  wheel: { x: 0.52, r: 0.34 },     // wheel centres at ±x, full-size 700c radius
  gear: 2.75,                      // chainring/cog ratio (crank revs = wheel revs / gear)
};

/** a proper Indian roadster bicycle (v2, 4 Des 2026 — the v1 model was a squat
 *  frame with no crank/pedals/chain and a slab saddle; Kondo 4 Des: sepeda
 *  harus lengkap + benar, 100% kayak asli, bertekstur, cek vs foto asli).
 *  Full-size 700c wheels (r 0.34) with chrome rims, diamond frame in deep
 *  roadster green, upright handlebar with rubber grips, brown leather saddle
 *  (wide back + narrow nose), chainring + chain + rear cog, crank arms +
 *  level pedals, rear rack. Wheels / crank / pedals are exposed on userData
 *  so world.ts can turn them with the distance travelled. */
export const bicycleGroup = (): THREE.Group => {
  const g = new THREE.Group();
  const frame = lam("bikeFrame", () => ({ color: "#1f4d2e" })); // deep roadster green, painted steel
  const tire = lam("bikeTire", () => ({ color: "#141416" }));
  const chrome = lam("bikeChrome", () => ({ color: "#c8ccd2" }));
  const steel = lam("bikeSteel", () => ({ color: "#3a3a40" }));
  const leather = lam("bikeSaddle", () => ({ color: "#6b4226" })); // brown leather saddle
  const rubber = lam("bikeGrip", () => ({ color: "#1a1a1a" }));
  const W = BIKE.wheel;
  const wheel = (x: number) => {
    const w = new THREE.Group();
    const rimT = new THREE.Mesh(new THREE.TorusGeometry(W.r, 0.03, 8, 20), tire);
    w.add(rimT);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(W.r - 0.045, 0.015, 6, 20), chrome);
    w.add(rim);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.06, 8), chrome);
    hub.rotation.x = Math.PI / 2; w.add(hub);
    for (let i = 0; i < 6; i++) {
      const sp = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.015, 0.015), chrome);
      sp.rotation.z = (i * Math.PI) / 6; w.add(sp);
    }
    w.position.set(x, W.r, 0);
    return w;
  };
  const wheelR = wheel(-W.x), wheelF = wheel(W.x);
  g.add(wheelR, wheelF);
  const tube = (x0: number, y0: number, x1: number, y1: number, mat = frame) => {
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy);
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, len, 6), mat);
    t.position.set((x0 + x1) / 2, (y0 + y1) / 2, 0);
    t.rotation.z = Math.atan2(dy, dx) + Math.PI / 2;
    g.add(t);
  };
  // diamond frame: seat tube, top tube, down tube, head tube, fork, stays
  tube(0.0, 0.30, -0.25, 0.74);  // seat tube
  tube(-0.25, 0.74, 0.30, 0.86); // top tube
  tube(0.0, 0.30, 0.30, 0.80);   // down tube
  tube(0.30, 0.80, 0.30, 0.88);  // head tube
  tube(0.30, 0.84, 0.52, 0.34);  // fork
  tube(-0.25, 0.72, -0.52, 0.34);// seat stay
  tube(0.0, 0.30, -0.52, 0.34);  // chain stay
  // seat post + leather saddle (wide back, narrow nose — like a real saddle)
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.14, 6), steel);
  post.position.set(-0.25, 0.67, 0); g.add(post);
  const sadBack = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.045, 0.11), leather);
  sadBack.position.set(-0.29, 0.7375, 0); g.add(sadBack);
  const sadNose = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.04, 0.05), leather);
  sadNose.position.set(-0.17, 0.735, 0); g.add(sadNose);
  // handlebar: stem + chrome bar + rubber grips
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.08, 6), steel);
  stem.position.set(0.30, 0.87, 0); g.add(stem);
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.5, 6), chrome);
  bar.rotation.x = Math.PI / 2; bar.position.set(0.30, 0.90, 0); g.add(bar);
  for (const s of [-1, 1] as const) {
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.12, 6), rubber);
    grip.rotation.x = Math.PI / 2; grip.position.set(0.30, 0.90, s * 0.19); g.add(grip);
  }
  // chainring + chain + rear cog (drive side, z = +0.05)
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 0.02, 20), steel);
  ring.rotation.x = Math.PI / 2; ring.position.set(0.0, 0.30, 0.05); g.add(ring);
  const cog = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.02, 12), steel);
  cog.rotation.x = Math.PI / 2; cog.position.set(-0.52, 0.34, 0.05); g.add(cog);
  const chain = (x0: number, y0: number, x1: number, y1: number) => {
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy);
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, len, 4), steel);
    t.position.set((x0 + x1) / 2, (y0 + y1) / 2, 0.05);
    t.rotation.z = Math.atan2(dy, dx) + Math.PI / 2;
    g.add(t);
  };
  chain(0.0, 0.40, -0.52, 0.385); // top run (chainring top -> cog top)
  chain(0.0, 0.20, -0.52, 0.295); // bottom run
  // crank: two arms on the drive side, rotating with the pedals (world.ts)
  const crank = new THREE.Group();
  crank.position.set(BIKE.crank.x, BIKE.crank.y, 0.07);
  for (const s of [1, -1] as const) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(BIKE.crank.r, 0.03, 0.015), steel);
    arm.position.set(s * BIKE.crank.r / 2, 0, 0); crank.add(arm);
  }
  const crankCap = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.03, 8), steel);
  crankCap.rotation.x = Math.PI / 2; crank.add(crankCap);
  g.add(crank);
  // pedals: level boxes, positioned per frame by world.ts (they stay flat while the crank turns)
  const pedalGeo = new THREE.BoxGeometry(0.09, 0.02, 0.06);
  const pedalN = new THREE.Mesh(pedalGeo, rubber);
  const pedalF = new THREE.Mesh(pedalGeo, rubber);
  g.add(pedalN, pedalF);
  // rear rack (roadsters carry loads — a villager's bike has one)
  const rack = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.015, 0.24), steel);
  rack.position.set(-0.38, 0.70, 0); g.add(rack);
  tube(-0.52, 0.70, -0.52, 0.42, steel); // rack stay (rear)
  tube(-0.24, 0.70, -0.28, 0.56, steel); // rack stay (front)
  g.traverse((o) => o.layers.set(NOINK));
  g.userData = { wheelF, wheelR, crank, pedalN, pedalF };
  return g;
};

/** a wooden wagon: bed + wheels + shafts (livery dressing) */
export const wagonGroup = (): THREE.Group => {
  const g = new THREE.Group();
  const wood = lam("edWagon", () => ({ color: "#8a5a34" }));
  const iron = lam("edWagonIron", () => ({ color: "#3a3a40" }));
  const bed = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.18, 1.4), wood);
  bed.position.set(0, 0.95, 0); bed.castShadow = true; g.add(bed);
  for (const s of [-1, 1] as const) {
    const side = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.5, 0.08), wood);
    side.position.set(0, 1.25, s * 0.68); g.add(side);
  }
  for (const [wx, wz] of [[-0.9, -0.75], [-0.9, 0.75], [0.9, -0.75], [0.9, 0.75]] as const) {
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.06, 8, 18), wood);
    wheel.position.set(wx, 0.5, wz); g.add(wheel);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.1, 8), iron);
    hub.rotation.x = Math.PI / 2; hub.position.set(wx, 0.5, wz); g.add(hub);
    for (let i = 0; i < 4; i++) {
      const sp = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.05, 0.05), wood);
      sp.position.set(wx, 0.5, wz); sp.rotation.z = (i * Math.PI) / 4; g.add(sp);
    }
  }
  for (const s of [-1, 1] as const) {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.2, 6), wood);
    shaft.rotation.z = Math.PI / 2 - 0.12; shaft.position.set(2.2, 0.75, s * 0.4); g.add(shaft);
  }
  g.traverse((o) => o.layers.set(NOINK));
  return g;
};

/** truk bak terbuka generik (roswell-easy): bak + kabin + kap + kaca + lampu +
 *  bumper + 4 roda. bodyCol/darkCol menentukan livery (mis. ranch "#7a4a2a",
 *  militer "#4a5a3a"). Menghadap +z; putar dengan rotation.y. */
export function buildTruck(bodyCol: string, darkCol: string) {
  const g = new THREE.Group();
  const body = twoTone(new THREE.MeshLambertMaterial({ color: bodyCol }), 0.15);
  const dark = twoTone(new THREE.MeshLambertMaterial({ color: darkCol }), 0.15);
  const glass = twoTone(new THREE.MeshLambertMaterial({ color: "#b8d0ec" }), 0.15);
  const chrome = twoTone(new THREE.MeshLambertMaterial({ color: "#c9ccd2" }), 0.15);
  const tyre = twoTone(new THREE.MeshLambertMaterial({ color: "#1a1a1a" }), 0.15);
  const add = (m: THREE.Mesh, x: number, y: number, z: number) => { m.position.set(x, y, z); m.castShadow = true; g.add(m); return m; };
  add(new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.55, 1.9), body), 0, 0.95, -1.05); // bed
  add(new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.9, 1.2), body), 0, 1.25, 0.25); // cab
  add(new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.55, 1.25), body), 0, 1.0, 1.45); // hood
  add(new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.12, 1.25), body), 0, 1.76, 0.25); // roof
  const shield = add(new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.55, 0.06), glass), 0, 1.45, 0.88); // windshield
  shield.rotation.x = -0.12;
  add(new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.3, 0.08), chrome), 0, 0.95, 2.1); // grille
  for (const sx of [-1, 1]) {
    add(new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 8), chrome), sx * 0.6, 1.15, 2.08); // headlights
    add(new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.18, 0.12), dark), sx * 0.92, 1.5, 0.7); // mirrors
    add(new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.5, 0.5), dark), sx * 0.86, 0.85, -1.05); // bed side rails
  }
  add(new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.12, 0.12), chrome), 0, 0.55, 2.14); // front bumper
  add(new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.12, 0.12), chrome), 0, 0.55, -2.04); // rear bumper
  for (const [wx, wz] of [[-0.85, 1.45], [0.85, 1.45], [-0.85, -1.45], [0.85, -1.45]] as const) {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.22, 18), tyre);
    wheel.rotation.z = Math.PI / 2; wheel.position.set(wx, 0.38, wz); wheel.castShadow = true;
    g.add(wheel);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.24, 12), chrome);
    hub.rotation.z = Math.PI / 2; hub.position.set(wx, 0.38, wz);
    g.add(hub);
  }
  return g;
}

// ---------------- kuda + kereta api ----------------

/** matrix translate (+rotasi) — helper lokal untuk builder di bawah */
const M4 = (x: number, y: number, z: number, rx = 0, ry = 0, rz = 0) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1));

/** tekstur blanket kuda: wol berwarna + nama (negara bagian / label), terbaca dari samping.
 *  `flap`: teks digeser ke setengah BELAKANG (tengah x=72) — pada flap samping,
 *  kaki penunggang menutupi tengah blanket, jadi nama harus di bagian belakang
 *  yang tidak tertutup kaki. Label panjang di flap ditulis DUA BARIS.
 *  (Nama horseBlanketTex — bukan blanketTex — karena paint.ts sudah punya blanketTex lain.) */
export const horseBlanketTex = (label: string, col: string, flap = false) => ctex("blanket" + label + (flap ? "F" : ""), 256, 128, (g) => {
  g.fillStyle = col; g.fillRect(0, 0, 256, 128);
  g.strokeStyle = "#f2e6c8"; g.lineWidth = 5; g.strokeRect(8, 8, 240, 112);
  g.fillStyle = "#f2e6c8"; g.textAlign = "center";
  if (flap && label.includes(" ")) {
    const [w1, w2] = label.split(" ");
    g.font = "900 36px Georgia, serif";
    g.fillText(w1, 72, 62); g.fillText(w2, 72, 104);
  } else {
    const fs = flap ? 36 : (label.length > 6 ? 32 : 44);
    g.font = `900 ${fs}px Georgia, serif`;
    g.fillText(label, flap ? 72 : 128, 82);
  }
});

const tubeBetween = (a: V3, b: V3, r: number, mat: THREE.Material): THREE.Mesh => {
  const dir = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const len = dir.length();
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 5), mat);
  m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  return m;
};

/** a horse: body + neck + head + 4 legs + tail + mane + labelled blanket +
 *  western saddle + stirrups + reins. Faces +x. Origin = ground under the body centre.
 *  REFERENSI (foto asli): badan = BARREL dalam (dada membulat + perut dalam + paha
 *  belakang bulat, BUKAN elipsoid sosis); leher TEBAL 45° dari bahu; kepala PANJANG +
 *  moncong + 2 telinga tegak; kaki BERUAS (paha/lengan atas tebal -> lutut/hock ->
 *  betis ramping -> kuku lebar, menapak bergantian); ekor panjang menjuntai ke
 *  belakang; surai di sepanjang leher; pelana WESTERN (dudukan + cantle terangkat +
 *  horn + fender) + blanket menjulur; SANGGURDI menggantung di kedua sisi (x=+0,18,
 *  pijakan y=1,02 — TEPAT di kaki penunggang); TALI KEKANG dari mulut ke tangan
 *  penunggang (sisi selatan, menghadap kamera).
 *  Gait: kaki = pivot Group (pangkal) + knee Group (lutut/hock) — world.ts
 *  memutarnya per frame (canter, periode 15 f = horseBob). userData menyimpan
 *  semua pivot + ekor + leher + kepala untuk animasi. */
export const horseGroup = (label: string, coat: string, blanketCol: string): THREE.Group => {
  const g = new THREE.Group();
  const coatM = lam("horse" + coat, () => ({ color: coat }));
  const darkM = lam("horseDark", () => ({ color: "#2a2018" }));
  const leatherM = lam("horseLeather", () => ({ color: "#5a3b22" }));
  const steelM = lam("horseSteel", () => ({ color: "#8a8a96" }));
  // ---- body: THREE overlapping spheres = chest + barrel + round rump ----
  const barrel = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), coatM);
  barrel.scale.set(1.0, 0.40, 0.33); barrel.position.set(0, 0.98, 0); barrel.castShadow = true; g.add(barrel);
  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.36, 14, 10), coatM);
  chest.position.set(0.78, 0.98, 0); chest.castShadow = true; g.add(chest);
  const rump = new THREE.Mesh(new THREE.SphereGeometry(0.36, 14, 10), coatM);
  rump.position.set(-0.78, 1.0, 0); rump.castShadow = true; g.add(rump);
  // ---- neck: thick, 45°, tapered (base 0.30 -> top 0.17) ----
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.30, 0.95, 8), coatM);
  neck.position.set(0.88, 1.32, 0); neck.rotation.z = -0.60; neck.castShadow = true; g.add(neck);
  // ---- head: long + muzzle + ears + bridle ----
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.28, 0.24), coatM);
  head.position.set(1.32, 1.66, 0); head.rotation.z = -0.35; head.castShadow = true; g.add(head);
  const muzzle = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.18, 0.18), darkM);
  muzzle.position.set(1.58, 1.55, 0); muzzle.rotation.z = -0.35; g.add(muzzle);
  for (const s of [-1, 1] as const) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.24, 6), coatM);
    ear.position.set(1.18, 1.88, s * 0.08); g.add(ear);
  }
  const bridle = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.30, 0.26), darkM);
  bridle.position.set(1.45, 1.62, 0); bridle.rotation.z = -0.35; g.add(bridle);
  const forelock = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.10), darkM);
  forelock.position.set(1.22, 1.82, 0); forelock.rotation.z = -0.35; g.add(forelock);
  // ---- legs: 2 segments + hoof, pivoted at shoulder/hip + knee/hock ----
  const mkLeg = (px: number, py: number, pz: number, upR: number, loR: number, upLen: number, loLen: number) => {
    const pivot = new THREE.Group(); pivot.position.set(px, py, pz);
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(upR * 0.8, upR, upLen, 6), coatM);
    upper.position.set(0, -upLen / 2, 0); upper.castShadow = true; pivot.add(upper);
    const knee = new THREE.Group(); knee.position.set(0, -upLen, 0); pivot.add(knee);
    const lower = new THREE.Mesh(new THREE.CylinderGeometry(loR * 0.85, loR, loLen, 6), coatM);
    lower.position.set(0, -loLen / 2, 0); lower.castShadow = true; knee.add(lower);
    const hoof = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.09, 0.09, 6), darkM);
    hoof.position.set(0, -loLen - 0.02, 0); knee.add(hoof);
    g.add(pivot);
    return { pivot, knee };
  };
  const legFL = mkLeg(0.70, 1.00, 0.17, 0.085, 0.055, 0.50, 0.42); // front left
  const legFR = mkLeg(0.70, 1.00, -0.17, 0.085, 0.055, 0.50, 0.42); // front right
  const legBL = mkLeg(-0.70, 1.02, 0.17, 0.13, 0.06, 0.48, 0.44); // hind left (thigh thick)
  const legBR = mkLeg(-0.70, 1.02, -0.17, 0.13, 0.06, 0.48, 0.44); // hind right
  // ---- tail: long, angled back ~37°, swaying (pivot at the tailhead) ----
  const tailPivot = new THREE.Group(); tailPivot.position.set(-0.95, 1.05, 0);
  const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.10, 0.85, 6), darkM);
  tail.position.set(-0.17, -0.42, 0); tailPivot.add(tail);
  const tailTuft = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.13, 0.30, 6), darkM);
  tailTuft.position.set(-0.30, -0.78, 0); tailPivot.add(tailTuft);
  tailPivot.rotation.z = 0.65; g.add(tailPivot);
  // ---- mane: tufts along the neck's top edge ----
  const mane = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.13, 0.09), darkM);
  mane.position.set(0.82, 1.42, 0); mane.rotation.z = -0.60; g.add(mane);
  for (const [mx, my] of [[0.62, 1.22], [0.82, 1.42], [1.02, 1.60]] as const) {
    const tuft = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 0.10), darkM);
    tuft.position.set(mx, my + 0.06, 0); tuft.rotation.z = -0.60; g.add(tuft);
  }
  // ---- blanket (sticks out past the saddle) + WESTERN saddle ----
  const blanket = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.07, 0.95),
    new THREE.MeshLambertMaterial({ map: horseBlanketTex(label, blanketCol, true) }));
  blanket.position.set(0.05, 1.38, 0); g.add(blanket);
  const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.10, 0.48), leatherM);
  saddle.position.set(0.05, 1.46, 0); saddle.castShadow = true; g.add(saddle);
  const cantle = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.20, 0.48), leatherM);
  cantle.position.set(-0.18, 1.52, 0); g.add(cantle); // raised back (penunggang duduk DI DALAM)
  const horn = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.14, 6), leatherM);
  horn.position.set(0.28, 1.56, 0); g.add(horn); // pommel horn
  const hornCap = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), leatherM);
  hornCap.position.set(0.28, 1.63, 0); g.add(hornCap);
  for (const s of [-1, 1] as const) {
    const fender = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.38, 0.03), leatherM);
    fender.position.set(0.05, 1.24, s * 0.44); g.add(fender); // wide leather flap
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.40, 0.02), darkM);
    strap.position.set(0.18, 1.24, s * 0.42); g.add(strap); // stirrup strap
    const stirrup = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.018, 6, 12), steelM);
    stirrup.position.set(0.18, 1.02, s * 0.42); g.add(stirrup); // stirrup loop, tread y=1,02
  }
  // ---- reins (south side, camera side): mouth -> rider's hand ----
  g.add(tubeBetween([1.50, 1.55, 0.12], [0.28, 1.68, 0.38], 0.015, darkM));
  // side label flaps: the state name hanging down the flank, readable from the
  // side camera. Text sits on the REAR half so the rider's legs never cover it.
  for (const s of [-1, 1] as const) {
    const flap = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.42),
      new THREE.MeshLambertMaterial({ map: horseBlanketTex(label, blanketCol, true), side: THREE.DoubleSide }));
    flap.position.set(0.0, 1.08, s * 0.46);
    if (s < 0) flap.rotation.y = Math.PI;
    g.add(flap);
  }
  g.traverse((o) => o.layers.set(NOINK));
  g.userData = { legFL, legFR, legBL, legBR, tailPivot, neck, head };
  return g;
};

/** one steam train: loco + tender + 3 cars, each its own group (world.ts positions
 *  and tips them per frame). Origin = front-bottom-centre of each vehicle, +x forward.
 *  Loco: boiler, smokebox, chimney (diamond/balloon stack khas lokomotif 1880),
 *  brass domes, bell, cab with glass windows, red cowcatcher, headlamp, 3 big
 *  driving wheels + front truck wheel + connecting rod.
 *  Wheels are returned with their radius so world.ts can spin them by distance. */
export type TrainPalette = { key: string; loco: string; tender: string; boxcar: string; flatcar: string; caboose: string };
export const PAL_NEW: TrainPalette = { key: "new", loco: "#1a1a1e", tender: "#1a1a1e", boxcar: "#8a6a44", flatcar: "#7a5a3c", caboose: "#a83226" };
export const PAL_OLD: TrainPalette = { key: "old", loco: "#5e2418", tender: "#5e2418", boxcar: "#6a5a44", flatcar: "#5a4a38", caboose: "#7a5a34" };
export type TrainSet = { loco: THREE.Group; tender: THREE.Group; cars: THREE.Group[]; wheels: { m: THREE.Mesh; r: number }[] };
export const trainGroups = (pal: TrainPalette): TrainSet => {
  const K = pal.key;
  const dark = lam("trDark" + K, () => ({ color: "#2a2a30" }));
  const locoM = lam("trLoco" + K, () => ({ color: pal.loco }));
  const brass = lam("trBrass" + K, () => ({ color: "#c9a24e" }));
  const red = lam("trRed" + K, () => ({ color: "#c83226" }));
  const glass = lam("trGlass" + K, () => ({ color: "#18242e" }));
  const lampM = new THREE.MeshBasicMaterial({ color: "#fff2c0" });
  const wheels: { m: THREE.Mesh; r: number }[] = [];
  const spin = (parent: THREE.Group, r: number, x: number, y: number, z: number) => {
    // a spinning wheel: tyre + spokes in a group; world.ts rotates group.rotation.z
    const grp = new THREE.Group();
    grp.position.set(x, y, z);
    const tyre = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.12, 20).rotateX(Math.PI / 2), dark);
    grp.add(tyre);
    const spokeMat = lam("trSpoke" + K, () => ({ color: "#c9c9d2" }));
    for (let k = 0; k < 4; k++) {
      const s = new THREE.Mesh(new THREE.BoxGeometry(r * 1.7, 0.09, 0.14), spokeMat);
      s.rotation.z = (k * Math.PI) / 4;
      grp.add(s);
    }
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.32, r * 0.32, 0.18, 10).rotateX(Math.PI / 2), spokeMat);
    grp.add(hub);
    parent.add(grp);
    wheels.push({ m: grp as unknown as THREE.Mesh, r });
  };
  // ---- loco (origin front-bottom-centre, +x forward, length ~6.2) ----
  const loco = new THREE.Group();
  {
    const b = new Batch();
    b.add(boxGeo(V(-6.2, 0.5, -0.95), V(0.2, 0.95, 0.95)), dark); // frame
    const boiler = new THREE.CylinderGeometry(0.85, 0.85, 4.4, 20).rotateZ(Math.PI / 2);
    b.add(boiler, locoM, new THREE.Matrix4().makeTranslation(-2.7, 1.75, 0));
    const smokebox = new THREE.CylinderGeometry(0.88, 0.88, 0.6, 20).rotateZ(Math.PI / 2);
    b.add(smokebox, dark, new THREE.Matrix4().makeTranslation(-0.6, 1.75, 0));
    b.add(new THREE.CylinderGeometry(0.2, 0.14, 0.7, 12), dark, new THREE.Matrix4().makeTranslation(-0.9, 2.95, 0)); // chimney pipe
    // diamond/balloon stack (referensi foto 4-4-0 1880, NPS): corong melebar ke atas,
    // siluet khas lokomotif 1880 — BUKAN cerobong lurus
    b.add(new THREE.CylinderGeometry(0.55, 0.16, 0.55, 12), dark, new THREE.Matrix4().makeTranslation(-0.9, 3.55, 0)); // flared funnel
    b.add(new THREE.CylinderGeometry(0.58, 0.58, 0.08, 12), dark, new THREE.Matrix4().makeTranslation(-0.9, 3.85, 0)); // funnel rim
    const dome = new THREE.SphereGeometry(0.45, 14, 10);
    b.add(dome, brass, new THREE.Matrix4().compose(V(-2.4, 2.62, 0), new THREE.Quaternion(), V(1, 0.8, 1)));
    const dome2 = new THREE.SphereGeometry(0.3, 12, 8);
    b.add(dome2, brass, new THREE.Matrix4().compose(V(-3.4, 2.55, 0), new THREE.Quaternion(), V(1, 0.8, 1)));
    // bell on the boiler between the domes (referensi 4-4-0: lonceng kuningan di atas boiler)
    const bell = new THREE.SphereGeometry(0.17, 12, 8);
    b.add(bell, brass, new THREE.Matrix4().compose(V(-1.55, 2.72, 0), new THREE.Quaternion(), V(1, 0.9, 1)));
    b.add(new THREE.CylinderGeometry(0.1, 0.2, 0.12, 10), brass, new THREE.Matrix4().makeTranslation(-1.55, 2.6, 0)); // bell skirt
    b.add(boxGeo(V(-6.2, 0.95, -1.15), V(-4.6, 3.5, 1.15)), locoM); // cab
    b.add(boxGeo(V(-6.4, 3.5, -1.3), V(-4.4, 3.65, 1.3)), dark); // cab roof
    b.add(boxGeo(V(-5.9, 2.4, -1.16), V(-5.0, 3.1, -1.12)), glass); // cab window L
    b.add(boxGeo(V(-5.9, 2.4, 1.12), V(-5.0, 3.1, 1.16)), glass); // cab window R
    b.add(boxGeo(V(-4.62, 2.4, -0.5), V(-4.58, 3.1, 0.5)), glass); // cab front window
    b.add(boxGeo(V(-6.2, 1.1, -1.16), V(-4.6, 1.25, -1.12)), red); // cab trim L
    b.add(boxGeo(V(-6.2, 1.1, 1.12), V(-4.6, 1.25, 1.16)), red); // cab trim R
    // cowcatcher: red wedge + slats (referensi foto: ~10 bilah kayu merah vertikal,
    // bentuk V terbuka; bilah 4 -> 7 agar terbaca seperti aslinya, bukan segitiga polos)
    b.add(boxGeo(V(0.1, 0.1, -0.9), V(0.95, 1.05, 0.9)), red, new THREE.Matrix4().makeRotationZ(-0.6).setPosition(0.45, 0.55, 0));
    for (let k = 0; k < 7; k++) {
      const z = -0.78 + k * 0.26;
      b.add(new THREE.BoxGeometry(0.08, 1.0, 0.1), red, new THREE.Matrix4().makeRotationZ(-0.6).setPosition(0.62, 0.55, z));
    }
    b.add(boxGeo(V(-0.15, 2.55, -0.14), V(0.1, 2.8, 0.14)), dark); // headlamp housing
    b.build(loco);
    const lamp = new THREE.Mesh(new THREE.CircleGeometry(0.11, 12), lampM);
    lamp.position.set(0.11, 2.68, 0); lamp.rotation.y = Math.PI / 2;
    loco.add(lamp);
    // wheels: 3 big drivers + front truck wheel, both sides
    for (const s of [-1, 1] as const) {
      for (const wx of [-1.8, -3.1, -4.4]) spin(loco, 0.72, wx, 0.72, s * 0.78);
      spin(loco, 0.42, -0.6, 0.42, s * 0.78);
      // connecting rod along the drivers
      const rod = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.09, 0.06), lam("trRod" + K, () => ({ color: "#8a8a96" })));
      rod.position.set(-3.1, 0.72, s * 0.86);
      loco.add(rod);
    }
  }
  // ---- tender (origin front-bottom-centre, length 5) ----
  const tender = new THREE.Group();
  {
    const b = new Batch();
    b.add(boxGeo(V(-5, 0.9, -1.05), V(0, 2.3, 1.05)), lam("trTender" + K, () => ({ color: pal.tender })));
    b.add(boxGeo(V(-5, 2.3, -1.05), V(0, 2.45, 1.05)), dark); // rim
    b.build(tender);
    const coalM = lam("trCoal" + K, () => ({ color: "#14141a" }));
    const coal = new THREE.Group();
    for (let i = 0; i < 9; i++) {
      const c = new THREE.Mesh(new THREE.SphereGeometry(0.22 + (i % 3) * 0.06, 8, 6), coalM);
      c.position.set(-0.6 - (i % 3) * 1.4, 2.5, -0.5 + Math.floor(i / 3) * 0.5);
      coal.add(c);
    }
    tender.add(coal);
    for (const s of [-1, 1] as const) {
      spin(tender, 0.45, -0.8, 0.45, s * 0.78);
      spin(tender, 0.45, -4.2, 0.45, s * 0.78);
    }
  }
  // ---- boxcar (wood planks, sliding door, roof) ----
  const boxcar = new THREE.Group();
  {
    const b = new Batch();
    const woodM = lam("trBoxWoodM" + K, () => ({ color: pal.boxcar }));
    b.add(boxGeo(V(-6.5, 0.9, -1.2), V(0, 3.1, 1.2)), woodM);
    b.add(boxGeo(V(-6.6, 3.1, -1.3), V(0.1, 3.28, 1.3)), dark); // roof
    b.add(boxGeo(V(-3.8, 1.1, 1.21), V(-2.2, 2.9, 1.26)), lam("trBoxDoor" + K, () => ({ color: "#5a4632" }))); // sliding door
    b.add(boxGeo(V(-3.8, 1.1, -1.26), V(-2.2, 2.9, -1.21)), lam("trBoxDoor2" + K, () => ({ color: "#5a4632" })));
    b.build(boxcar);
    for (const s of [-1, 1] as const) {
      spin(boxcar, 0.45, -0.9, 0.45, s * 0.78);
      spin(boxcar, 0.45, -5.6, 0.45, s * 0.78);
    }
  }
  // ---- flatcar (deck + crates + barrel) ----
  const flatcar = new THREE.Group();
  {
    const b = new Batch();
    b.add(boxGeo(V(-6.5, 0.8, -1.25), V(0, 1.05, 1.25)), lam("trFlat" + K, () => ({ color: pal.flatcar })));
    b.add(boxGeo(V(-2.1, 1.05, -0.6), V(-0.9, 2.25, 0.6)), lam("trCrateA" + K, () => ({ color: "#a8824e" })));
    b.add(boxGeo(V(-3.9, 1.05, -0.55), V(-2.9, 2.05, 0.55)), lam("trCrateB" + K, () => ({ color: "#8a6a3e" })));
    b.add(boxGeo(V(-5.3, 1.05, -0.5), V(-4.5, 1.85, 0.5)), lam("trCrateC" + K, () => ({ color: "#b08a5a" })));
    b.add(new THREE.CylinderGeometry(0.35, 0.35, 0.9, 12), lam("trBarrel" + K, () => ({ color: "#6a4a2e" })), new THREE.Matrix4().makeTranslation(-6.0, 1.5, 0.5));
    b.build(flatcar);
    for (const s of [-1, 1] as const) {
      spin(flatcar, 0.45, -0.9, 0.45, s * 0.78);
      spin(flatcar, 0.45, -5.6, 0.45, s * 0.78);
    }
  }
  // ---- caboose (red, cupola, windows) ----
  const caboose = new THREE.Group();
  {
    const b = new Batch();
    b.add(boxGeo(V(-6, 0.9, -1.15), V(0, 2.9, 1.15)), lam("trCaboose" + K, () => ({ color: pal.caboose })));
    b.add(boxGeo(V(-3.5, 2.9, -0.6), V(-2.5, 3.6, 0.6)), lam("trCupola" + K, () => ({ color: pal.caboose })));
    b.add(boxGeo(V(-6.1, 2.9, -1.25), V(0.1, 3.05, 1.25)), dark); // roof
    b.add(boxGeo(V(-3.4, 3.0, -0.61), V(-2.6, 3.5, -0.57)), glass);
    b.add(boxGeo(V(-3.4, 3.0, 0.57), V(-2.6, 3.5, 0.61)), glass);
    b.add(boxGeo(V(-5.5, 1.5, -1.16), V(-4.7, 2.2, -1.12)), glass);
    b.add(boxGeo(V(-5.5, 1.5, 1.12), V(-4.7, 2.2, 1.16)), glass);
    b.build(caboose);
    for (const s of [-1, 1] as const) {
      spin(caboose, 0.45, -0.9, 0.45, s * 0.78);
      spin(caboose, 0.45, -5.1, 0.45, s * 0.78);
    }
  }
  return { loco, tender, cars: [boxcar, flatcar, caboose], wheels };
};

/** sedan 4 pintu generik (joan-ginther-easy): bodi + kabin + kaca + lampu +
 *  bumper + spion + grille + 4 roda bulat menempel tanah + nat pintu +
 *  garis trim krom (supaya bodi bukan satu pelat warna datar).
 *  Menghadap +x; putar dengan rotation.y. `color` = warna bodi. */
export const carGroup = (color: string): THREE.Group => {
  const g = new THREE.Group();
  const body = lam("jgCar" + color, () => ({ color }));
  const glass = lam("jgCarGlass", () => ({ color: "#1a2a3a" }));
  const dark = lam("jgCarDark", () => ({ color: "#2a2a30" }));
  const chrome = lam("jgCarChrome", () => ({ color: "#c8ccd2" }));
  const lightF = lam("jgCarLightF", () => ({ color: "#ffe9a8" }));
  const lightR = lam("jgCarLightR", () => ({ color: "#c02020" }));
  const b = new Batch();
  // body: lower box + rounded hood/trunk via a slightly smaller upper box
  b.add(boxGeo(V(-2.1, 0.35, -0.9), V(2.1, 1.0, 0.9)), body);
  b.add(boxGeo(V(-1.1, 1.0, -0.8), V(1.0, 1.55, 0.8)), body); // cabin
  b.add(boxGeo(V(-1.0, 1.08, -0.82), V(0.9, 1.45, -0.78)), glass); // side glass L
  b.add(boxGeo(V(-1.0, 1.08, 0.78), V(0.9, 1.45, 0.82)), glass); // side glass R
  b.add(quad(V(1.0, 1.05, -0.8), V(1.0, 1.5, -0.8), V(1.35, 1.15, -0.65), V(1.35, 1.0, -0.65)), glass); // windshield
  b.add(quad(V(1.0, 1.05, 0.8), V(1.35, 1.0, 0.65), V(1.35, 1.15, 0.65), V(1.0, 1.5, 0.8)), glass);
  b.add(boxGeo(V(-1.12, 1.05, -0.8), V(-1.0, 1.5, 0.8)), glass); // rear window
  // wheels: 4 round tyres + hubcaps, touching the ground (y centre 0.33, r 0.33)
  for (const [wx, wz] of [[-1.4, -0.85], [1.4, -0.85], [-1.4, 0.85], [1.4, 0.85]] as const) {
    const tyre = new THREE.CylinderGeometry(0.33, 0.33, 0.22, 16);
    tyre.rotateX(Math.PI / 2);
    tyre.applyMatrix4(new THREE.Matrix4().makeTranslation(wx, 0.33, wz));
    b.add(tyre, dark);
    const hub = new THREE.CylinderGeometry(0.16, 0.16, 0.24, 12);
    hub.rotateX(Math.PI / 2);
    hub.applyMatrix4(new THREE.Matrix4().makeTranslation(wx, 0.33, wz));
    b.add(hub, chrome);
  }
  // headlights (front, +x) + taillights (rear) + bumpers + mirrors + grille
  b.add(boxGeo(V(2.08, 0.62, -0.7), V(2.14, 0.82, -0.25)), lightF);
  b.add(boxGeo(V(2.08, 0.62, 0.25), V(2.14, 0.82, 0.7)), lightF);
  b.add(boxGeo(V(-2.14, 0.62, -0.7), V(-2.08, 0.82, -0.25)), lightR);
  b.add(boxGeo(V(-2.14, 0.62, 0.25), V(-2.08, 0.82, 0.7)), lightR);
  b.add(boxGeo(V(2.05, 0.35, -0.92), V(2.2, 0.55, 0.92)), chrome);
  b.add(boxGeo(V(-2.2, 0.35, -0.92), V(-2.05, 0.55, 0.92)), chrome);
  b.add(boxGeo(V(0.9, 1.15, -0.92), V(1.05, 1.3, -0.82)), dark);
  b.add(boxGeo(V(0.9, 1.15, 0.82), V(1.05, 1.3, 0.92)), dark);
  b.add(boxGeo(V(2.1, 0.6, -0.25), V(2.16, 0.8, 0.25)), dark);
  // door seams + a chrome side trim line, so the body is not one flat colour slab
  for (const zs of [-1, 1] as const) {
    const z0 = zs * 0.9, z1 = zs * 0.93;
    b.add(boxGeo(V(-0.35, 0.5, z0), V(-0.31, 1.0, z1)), dark); // front door seam
    b.add(boxGeo(V(0.45, 0.5, z0), V(0.49, 1.0, z1)), dark); // rear door seam
    b.add(boxGeo(V(-2.0, 0.82, z0), V(2.0, 0.9, z1)), chrome); // side trim line
  }
  b.build(g);
  return g;
};

/** pesawat jet penumpang (Airbus A320, hudson-easy — Flight 1549): fuselage
 *  putih + garis perut biru + sayap (span 34 m) + wingtip + 2 mesin + ekor.
 *  Menghadap +z; putar dengan rotation.y. `bodyCol`/`bellyCol` menentukan livery.
 *  (Slide evakuasi kuning KHUSUS Hudson tidak ikut — itu set adegan, bukan pesawat.) */
export const airlinerGroup = (bodyCol = "#e8e8e2", bellyCol = "#1e3a6e"): THREE.Group => {
  const plane = new THREE.Group();
  const white = twoTone(new THREE.MeshPhongMaterial({ color: bodyCol, specular: "#b0b0b0", shininess: 50 }), 0.15);
  const blue = twoTone(new THREE.MeshPhongMaterial({ color: bellyCol, specular: "#5a5a5a", shininess: 40 }), 0.15);
  const dark = twoTone(new THREE.MeshPhongMaterial({ color: "#2a2a30", specular: "#6a6a6a", shininess: 30 }), 0.15);
  const fus = new THREE.Mesh(new THREE.CylinderGeometry(2, 2, 30, 20), white);
  fus.rotation.x = Math.PI / 2; fus.castShadow = true; fus.receiveShadow = true;
  plane.add(fus);
  const nose = new THREE.Mesh(new THREE.ConeGeometry(2, 5, 20), white);
  nose.rotation.x = Math.PI / 2; nose.position.z = 17.5; nose.castShadow = true;
  plane.add(nose);
  const tailCone = new THREE.Mesh(new THREE.ConeGeometry(2, 6, 20), white);
  tailCone.rotation.x = -Math.PI / 2; tailCone.position.z = -18; tailCone.castShadow = true;
  plane.add(tailCone);
  // cockpit windows + passenger window stripes (merged = 1 mesh)
  const cockpit = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.0, 2.2), dark);
  cockpit.position.set(0, 1.1, 16.2); cockpit.rotation.x = -0.25;
  plane.add(cockpit);
  const stripeB = new Batch();
  for (const s of [-1, 1]) stripeB.add(new THREE.BoxGeometry(0.08, 0.7, 24), dark, M4(s * 2.02, 0.6, 0));
  stripeB.build(plane);
  // blue belly stripe
  const belly = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.5, 29), blue);
  belly.position.set(0, -1.7, 0);
  plane.add(belly);
  // wings (span 34 m)
  const wing = new THREE.Mesh(new THREE.BoxGeometry(34, 0.45, 5.5), white);
  wing.position.set(0, -0.6, 1); wing.castShadow = true;
  plane.add(wing);
  const tipB = new Batch(); const engB = new Batch(); const intB = new Batch();
  const tipGeo = new THREE.BoxGeometry(0.3, 2.2, 1.2);
  const engGeo = new THREE.CylinderGeometry(1.05, 1.05, 4.2, 14);
  const intGeo = new THREE.CylinderGeometry(0.95, 0.95, 0.3, 14);
  for (const s of [-1, 1]) {
    tipB.add(tipGeo, blue, M4(s * 16.8, 0.3, 1));
    engB.add(engGeo, white, M4(s * 5.2, -1.9, 1.5, Math.PI / 2, 0, 0));
    intB.add(intGeo, dark, M4(s * 5.2, -1.9, 3.7, Math.PI / 2, 0, 0));
  }
  tipB.build(plane); engB.build(plane); intB.build(plane);
  // tail fin + stabilisers
  const fin = new THREE.Mesh(new THREE.BoxGeometry(0.5, 7, 5), blue);
  fin.position.set(0, 4.5, -15.5); fin.rotation.x = 0.35; fin.castShadow = true;
  plane.add(fin);
  const stab = new THREE.Mesh(new THREE.BoxGeometry(12, 0.4, 3.5), white);
  stab.position.set(0, 1.2, -16.5);
  plane.add(stab);
  return plane;
};

/** meriam lapangan (wojtek-bear-easy): laras panjang miring 25° + muzzle +
 *  breech + perisai + 2 roda besar berjari-jari + kaki trail + as.
 *  Laras mengarah -z (miring ke atas-depan); putar dengan rotation.y. */
export const artilleryGunGroup = (): THREE.Group => {
  const g = new THREE.Group();
  const olive = twoTone(new THREE.MeshLambertMaterial({ color: "#5a5a36" }), 0.15);
  const dark = twoTone(new THREE.MeshLambertMaterial({ color: "#2a2a22" }), 0.15);
  const steel = twoTone(new THREE.MeshLambertMaterial({ color: "#4a4a44" }), 0.15);
  // barrel: long cylinder pointing up-forward (-z, tilted 25 deg)
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 3.4, 12), steel);
  barrel.position.set(0, 1.25, -0.7); barrel.rotation.x = Math.PI / 2 - 0.45;
  barrel.castShadow = true;
  g.add(barrel);
  const muzzle = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.25, 12), dark);
  muzzle.position.set(0, 1.95, -2.1); muzzle.rotation.x = Math.PI / 2 - 0.45;
  g.add(muzzle);
  // breech block
  const breech = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.4, 0.5), dark);
  breech.position.set(0, 0.95, 0.15); breech.castShadow = true;
  g.add(breech);
  // gun shield: a wide plate in front of the wheels
  const shield = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.0, 0.06), olive);
  shield.position.set(0, 1.0, -0.35); shield.castShadow = true;
  g.add(shield);
  // two big spoked wheels (round, touching the ground)
  const wheelGeo = new THREE.CylinderGeometry(0.72, 0.72, 0.12, 20);
  wheelGeo.rotateZ(Math.PI / 2);
  const hubGeo = new THREE.CylinderGeometry(0.16, 0.16, 0.16, 10);
  hubGeo.rotateZ(Math.PI / 2);
  for (const wx of [-0.85, 0.85]) {
    const wheel = new THREE.Mesh(wheelGeo, dark);
    wheel.position.set(wx, 0.72, 0); wheel.castShadow = true;
    g.add(wheel);
    const hub = new THREE.Mesh(hubGeo, steel);
    hub.position.set(wx, 0.72, 0);
    g.add(hub);
    // spokes
    for (let i = 0; i < 4; i++) {
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.3, 0.05), steel);
      spoke.position.set(wx, 0.72, 0); spoke.rotation.z = (i * Math.PI) / 4;
      g.add(spoke);
    }
  }
  // trail legs back to the ground
  for (const tx of [-0.3, 0.3]) {
    const trail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 2.2), olive);
    trail.position.set(tx, 0.45, 1.3); trail.rotation.x = 0.35; trail.castShadow = true;
    g.add(trail);
  }
  // axle
  const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.8, 8), dark);
  axle.rotation.z = Math.PI / 2; axle.position.set(0, 0.72, 0);
  g.add(axle);
  return g;
};
