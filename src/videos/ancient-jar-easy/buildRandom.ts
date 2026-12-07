// Static scenery for Video 98 — "The Ancient Jar That Warned an Empire".
// ONE Han palace world (y=0 courtyard floor; cameras mostly south (+z) looking
// north — never inside a pillar or the roof):
// - GREAT HALL (x -13..13, z -13..9): stone floor, red pillars, curved tile
//   roof y 6.5-9, back wall z -13, throne at (0,-10.5) facing south.
// - BRONZE JAR (0,0): ~2 m tall (ref 01-seismoscope-museum-front.jpg: squat
//   wine-jar vessel on a low pedestal, 8 dragon heads ringed around the rim,
//   each holding a ball over a toad's open mouth below): belly sphere + neck
//   + rim, 8 dragons (neck + horned head + jaw + ball) + 8 toads. WEST dragon
//   (-x) drops its ball (S6/S12/S14) — Longxi lies west.
// - CUTAWAY JAR (same spot, visible only S14): 270-degree shell (gap faces
//   south, toward the camera) + heavy pendulum + 8 rods to the dragons.
// - COURTYARD (z 9..34): grass blades, layered trees, rocks, stone path, city
//   gate at z 30 (arch + towers), west road (x -40..0, z 9) for the messenger.
// - LONGXI RUINS (-70,-25): 8 collapsed mud-brick houses (tilted walls, fallen
//   roofs, rubble — refs 05-collapsed-mudbrick-houses.png,
//   05-earthquake-rubble-natgeo.jpg), dust clouds, hills far west.
// - TABLE + GLASS OF WATER (4.5,3.5) for the S15 analogy; truck on the
//   courtyard road in front of the hall (z 13) in S15; 4 lantern posts around the jar (night S8).
// Anti-flicker: floor/wall planes sit 0.05-0.1 m above the ground plane,
// never coplanar; camera safety: no tall prop within 5 m of any camera path
// (cameras stay south/west of their subjects, looking north/east).
// JAR (refs 01-seismoscope-museum-*.jpg, 01-seismoscope-studio-britannica.jpg,
// 06-seismoscope-diagram-sidebyside.jpg): bronze vessel, squat and round, on a
// low square pedestal; dragons small-headed with horns, mouths open, balls
// gold-bronze; toads squat with wide open mouths (refs 08-bronze-toad-*.jpg).
// HALL (refs 02-palace-hall-interior.jpg, 02-palace-weiyang-front-hall.jpg):
// red pillars + gold capitals, dark tiled curved roof with upturned eaves,
// plaster walls, throne with gold trim.
// GATE (refs 04-city-gate-han.jpg, 04-city-gate-aerial.webp): rammed-earth
// towers + tiled roofs + arched passage.
// HORSE (refs 04-horse-galloping-dust*.jpg, 04-horse-pottery-han.jpg): chestnut
// horse, 4 legs on pivots (gallop in world.ts via horseAt phase).
// TRUCK (ref 07-truck-dust-road.jpg): dusty box truck on the road outside.
// GLASS (refs 07-glass-water-ripples*.png): clear glass, water disc, ripple
// rings (scaled in world.ts via rippleAt).
import * as THREE from "three";
import { Batch, V, lam, boxGeo, quad, tri, prop, Kit, Ray } from "./build";
import { rng, grass } from "./paint";

export type HanSet = {
  fire: THREE.Group; flames: THREE.Mesh[]; embers: THREE.Mesh;
  grassMats: THREE.MeshLambertMaterial[];
  jarGroup: THREE.Group; ballWest: THREE.Mesh; jawWest: THREE.Group;
  pendulum: THREE.Group; rodWest: THREE.Group; jarCut: THREE.Group;
  cutBall: THREE.Mesh; cutJaw: THREE.Group;
  horse: THREE.Group; horseLegs: THREE.Group[];
  truck: THREE.Group; waterRings: THREE.Mesh[];
  lanternGlow: THREE.Mesh[]; dustClouds: THREE.Group;
};
export type ScientistSet = HanSet;
export type RandomSet = HanSet;
const M = (x: number, y: number, z: number, ry = 0) =>
  new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z);
const T = (x: number, y: number, z: number) => new THREE.Matrix4().makeTranslation(x, y, z);

export const buildHanPalace = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []): HanSet => {
  const b = new Batch(), r = rng(98);
  void kit; void rays;
  // ---- materials (keys prefixed "aj" — lam() caches globally, must not
  // collide with other videos' keys) ----
  const stoneM = lam("ajStone", () => ({ color: "#b8a888" }));
  const stoneDarkM = lam("ajStoneDark", () => ({ color: "#9a8a72" }));
  const grassM = lam("ajGrass", () => ({ map: grass() }));
  const dirtM = lam("ajDirt", () => ({ color: "#8a6a4a" }));
  const plasterM = lam("ajPlaster", () => ({ color: "#e8dcc0" }));
  const pillarM = lam("ajPillar", () => ({ color: "#a03028" }));
  const goldM = lam("ajGold", () => ({ color: "#d9a441" }));
  const roofM = lam("ajRoof", () => ({ color: "#3f4a5a" }));
  const roofDarkM = lam("ajRoofDark", () => ({ color: "#2f3844" }));
  const woodM = lam("ajWood", () => ({ color: "#6a4a2a" }));
  const woodDarkM = lam("ajWoodDark", () => ({ color: "#4a3220" }));
  const bronzeM = lam("ajBronze", () => ({ color: "#8a6a2a" }));
  const bronzeDarkM = lam("ajBronzeDark", () => ({ color: "#5a4218" }));
  const ballM = lam("ajBall", () => ({ color: "#e8b93a" }));
  const ironM = lam("ajIron", () => ({ color: "#3a3a42" }));
  const toadM = lam("ajToad", () => ({ color: "#8a7a3a" }));
  const mouthM = lam("ajMouth", () => ({ color: "#1a1210" }));
  const leafM = lam("ajLeaf", () => ({ color: "#4a8a3a" }));
  const trunkM = lam("ajTrunk", () => ({ color: "#6a4a2a" }));
  const rockM = lam("ajRock", () => ({ color: "#8a8578" }));
  const mudM = lam("ajMud", () => ({ color: "#b89a6a" }));
  const mudDarkM = lam("ajMudDark", () => ({ color: "#a8885a" }));
  const rubbleM = lam("ajRubble", () => ({ color: "#9a7a52" }));
  const hillM = lam("ajHill", () => ({ color: "#7a9a6a" }));
  const horseM = lam("ajHorse", () => ({ color: "#7a4a28" }));
  const horseDarkM = lam("ajHorseDark", () => ({ color: "#4a2a16" }));
  const truckM = lam("ajTruck", () => ({ color: "#7a8a9a" }));
  const truckDarkM = lam("ajTruckDark", () => ({ color: "#3a3a42" }));
  const glassM = lam("ajGlass", () => ({ color: "#cfe8f2", transparent: true, opacity: 0.55 }));
  const waterM = lam("ajWater", () => ({ color: "#7ab8d8" }));
  const lanternM = lam("ajLantern", () => ({ color: "#c0353a", emissive: "#ff7a1a", emissiveIntensity: 0.6 }));
  const lanternGlowM = lam("ajLanternGlow", () => ({ color: "#ffd98a", emissive: "#ffcf7a", emissiveIntensity: 2.0 }));
  const dustM = lam("ajDust", () => ({ color: "#a8906a", transparent: true, opacity: 0.2 })); // v2 FLASH FIX: was #c8b898 opacity 0.3 — gumpalan debu putih besar menutupi reruntuhan + memutihkan S12
  const throneM = lam("ajThrone", () => ({ color: "#8a1f2b" }));
  const longxiDirtM = lam("ajLongxiDirt", () => ({ color: "#7e6f4e" })); // v2 FLASH FIX: tanah kering cokelat di bawah reruntuhan (lihat GROUND); v2b: #8a7a58 -> #7e6f4e — S12 masih 166,9 (margin tipis ke 170), digelapkan sedikit lagi untuk margin aman

  // ---- cylinder between two points (necks, rods, poles) ----
  const strut = (p1: [number, number, number], p2: [number, number, number], rad: number, mat: THREE.Material) => {
    const a = new THREE.Vector3(...p1), c = new THREE.Vector3(...p2);
    const dir = c.clone().sub(a), len = dir.length();
    const geo = new THREE.CylinderGeometry(rad, rad, len, 6);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    const m = new THREE.Matrix4().compose(a.clone().add(c).multiplyScalar(0.5), q, new THREE.Vector3(1, 1, 1));
    b.add(geo, mat, m);
  };
  // same, but into a Group's local space
  const strutG = (g: THREE.Group, p1: [number, number, number], p2: [number, number, number], rad: number, mat: THREE.Material) => {
    const a = new THREE.Vector3(...p1), c = new THREE.Vector3(...p2);
    const dir = c.clone().sub(a), len = dir.length();
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, len, 6), mat);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    mesh.position.copy(a.clone().add(c).multiplyScalar(0.5));
    g.add(mesh);
  };

  // ================= GROUND =================
  // big grass ground (top y=0), hall stone floor + courtyard stone above it
  b.add(boxGeo(V(-160, -0.5, -160), V(160, -0.02, 160)), grassM);
  b.add(boxGeo(V(-13, -0.02, -13), V(13, 0.08, 9)), stoneM); // hall floor
  b.add(boxGeo(V(-20, -0.02, 9), V(20, 0.06, 34)), stoneM); // courtyard stone
  b.add(boxGeo(V(-40, 0.0, 8), V(0, 0.05, 10)), dirtM); // west road (messenger)
  b.add(boxGeo(V(-40, 0.0, 32), V(40, 0.05, 34.5)), dirtM); // road outside the gate (truck)
  b.add(boxGeo(V(-2, 0.06, 9), V(2, 0.1, 30)), stoneDarkM); // stone path hall -> gate
  // LONGXI DRY EARTH (v2 FLASH FIX, 8 Des 2026): kota reruntuhan berdiri di
  // tanah kering cokelat berdebu (sesuai ref reruntuhan 05-*), BUKAN rumput
  // hijau pucat — rumput di bawah Longxi-lah yang mencuci S12 sampai mean
  // ~194. Patch 0.06 m di atas rumput (aturan anti-flicker), hanya kelihatan
  // dari kamera high-wide S12 di ujung barat (x -98..-44, z -46..-4).
  b.add(boxGeo(V(-98, 0.0, -46), V(-44, 0.06, -4)), longxiDirtM);

  // ---- grass blades (HARUS BANYAK — gerbang still 1): thin tapered blades,
  // ~350 of them along the courtyard edges, road sides, gate and Longxi.
  {
    const blade = new THREE.BoxGeometry(0.03, 0.5, 0.008).translate(0, 0.25, 0);
    const bladeM = lam("ajBlade", () => ({ color: "#5a9a3a" }));
    const zones: [number, number, number, number, number][] = [
      [-12, 12, 10, 28, 140], [-20, -12, 10, 28, 40], [12, 20, 10, 28, 40],
      [-40, 0, 10.5, 12, 40], [-12, 12, 30, 34, 30], [-85, -55, -40, -10, 60],
    ];
    for (const [x0, x1, z0, z1, n] of zones) {
      for (let i = 0; i < n; i++) {
        const x = x0 + r() * (x1 - x0), z = z0 + r() * (z1 - z0);
        if (Math.abs(x) < 2.2 && z > 9 && z < 30) continue; // keep the stone path clear
        const s = 0.7 + r() * 0.8;
        const m = new THREE.Matrix4().makeRotationY(r() * 6.28)
          .multiply(new THREE.Matrix4().makeRotationX((r() - 0.5) * 0.35))
          .multiply(new THREE.Matrix4().makeRotationZ((r() - 0.5) * 0.35));
        m.setPosition(x, 0, z);
        m.scale(new THREE.Vector3(s, s, s));
        b.add(blade, bladeM, m);
      }
    }
  }
  // ---- rocks (HARUS BANYAK): flattened grey boulders around the courtyard
  for (let i = 0; i < 26; i++) {
    const x = (r() - 0.5) * 60, z = 8 + r() * 26;
    if (Math.abs(x) < 4 && z < 32) continue;
    const s = 0.25 + r() * 0.55;
    b.add(new THREE.SphereGeometry(0.5, 10, 8), rockM,
      M(x, 0.05, z).multiply(new THREE.Matrix4().makeScale(s, s * 0.6, s)));
  }
  // ---- trees + bushes (HARUS BANYAK, berlapis — prop VEG) ----
  const treeSpots: [string, number, number, number][] = [
    ["tree_detailed", -14, 12, 6], ["tree", -16, 16, 7], ["tree_detailed", 14, 12, 6.5],
    ["tree", 16, 17, 7], ["tree_fat", -18, 22, 5.5], ["tree", 18, 22, 6],
    ["tree_detailed", -12, 28, 5], ["tree", 12, 28, 5.5], ["tree", -24, 9, 6],
    ["tree_fat", 22, 9, 5], ["tree", -34, 12, 7], ["tree_cone", -44, -8, 8],
    ["tree", -52, -14, 9], ["tree_detailed", -88, -38, 10], ["tree", -58, -40, 8],
    ["tree", -80, -12, 9],
  ];
  for (const [name, tx, tz, th] of treeSpots) prop(b, {}, name, tx, 0, tz, th);
  const bushSpots: [number, number][] = [
    [-11, 11], [11, 11], [-13, 20], [13, 20], [-20, 14], [20, 14],
    [-8, 30], [8, 30], [-30, 10], [-48, -12], [-62, -14], [-84, -30],
  ];
  for (const [bx, bz] of bushSpots) prop(b, {}, "plant_bushDetailed", bx, 0, bz, 1.1);


  // ================= GREAT HALL =================
  // back wall (z -13) + side walls + red pillars + beams + curved tile roof
  b.add(boxGeo(V(-13, 0.08, -13.2), V(13, 7, -12.8)), plasterM); // back wall
  b.add(boxGeo(V(-13.2, 0.08, -13), V(-12.8, 7, 0)), plasterM); // west wall (partial)
  b.add(boxGeo(V(12.8, 0.08, -13), V(13.2, 7, 0)), plasterM); // east wall (partial)
  // big double door in the back wall (red, gold studs)
  b.add(boxGeo(V(-1.6, 0.08, -12.75), V(1.6, 4.2, -12.6)), woodDarkM);
  for (const sx of [-1, 1]) for (const sy of [0.8, 2.0, 3.2])
    b.add(new THREE.SphereGeometry(0.09, 8, 6), goldM, T(sx * 0.8, sy, -12.55));
  // red pillars (x +-6/+-10, z -8/-2/4) + gold capitals + beams
  for (const px of [-10, -6, 6, 10]) for (const pz of [-8, -2, 4]) {
    b.add(new THREE.CylinderGeometry(0.28, 0.32, 6.2, 12), pillarM, T(px, 0.08 + 3.1, pz));
    b.add(boxGeo(V(px - 0.45, 6.28, pz - 0.45), V(px + 0.45, 6.55, pz + 0.45)), goldM);
  }
  for (const pz of [-8, -2, 4])
    b.add(boxGeo(V(-11, 6.55, pz - 0.3), V(11, 6.95, pz + 0.3)), woodM); // beams
  // curved tile roof: two big sloped quads + ridge + upturned eaves
  b.add(quad(V(-14.5, 6.95, 10.5), V(14.5, 6.95, 10.5), V(14.5, 9.2, -2), V(-14.5, 9.2, -2)), roofM);
  b.add(quad(V(14.5, 6.95, -14.5), V(-14.5, 6.95, -14.5), V(-14.5, 9.2, -2), V(14.5, 9.2, -2)), roofDarkM);
  b.add(boxGeo(V(-14.8, 9.2, -2.4), V(14.8, 9.6, -1.6)), goldM); // ridge
  for (const sx of [-1, 1]) {
    // upturned eave corners (front)
    b.add(tri(V(sx * 14.5, 6.95, 10.5), V(sx * 15.6, 7.6, 10.5), V(sx * 14.5, 6.95, 8.5)), roofM);
    b.add(tri(V(sx * 14.5, 6.95, -14.5), V(sx * 15.6, 7.6, -14.5), V(sx * 14.5, 6.95, -12.5)), roofDarkM);
  }
  // gable triangles (front + back, above the beams)
  b.add(tri(V(-13, 6.95, 9), V(13, 6.95, 9), V(0, 9.2, 9)), plasterM);
  b.add(tri(V(13, 6.95, -13), V(-13, 6.95, -13), V(0, 9.2, -13)), plasterM);
  // throne dais + throne (0,-10.5), facing south (+z)
  b.add(boxGeo(V(-2.2, 0.08, -11.6), V(2.2, 0.5, -9.4)), stoneDarkM);
  b.add(boxGeo(V(-1.6, 0.5, -11.2), V(1.6, 0.85, -9.8)), stoneM);
  b.add(boxGeo(V(-0.9, 0.85, -11.0), V(0.9, 1.5, -10.2)), throneM); // throne back
  b.add(boxGeo(V(-0.9, 0.85, -10.2), V(0.9, 1.05, -9.9)), throneM); // throne seat
  for (const sx of [-1, 1]) b.add(boxGeo(V(sx * 0.9, 0.85, -10.6), V(sx * 1.1, 1.35, -10.0)), goldM); // arms
  b.add(new THREE.SphereGeometry(0.16, 10, 8), goldM, T(0, 1.65, -10.6)); // finial
  // historian desk (4.5,-1.0) — beside the jar, east side: table + rolled
  // scroll + flat sheet ON TOP at waist height (y 0.85-1.02) so the historian
  // standing behind it (4.5,-1.9) reads as writing. v2: was (5,-5.5) at the
  // throne wall with the top slab at ankle height (y 0.08-0.16) — the scroll
  // sat on the floor and the jar covered the historian from the S16 camera.
  b.add(boxGeo(V(3.7, 0.85, -1.6), V(5.3, 0.93, -0.4)), woodM);
  for (const [lx, lz] of [[3.85, -1.45], [5.15, -1.45], [3.85, -0.55], [5.15, -0.55]] as const)
    b.add(boxGeo(V(lx, 0.08, lz), V(lx + 0.12, 0.85, lz + 0.12)), woodDarkM);
  b.add(new THREE.CylinderGeometry(0.09, 0.09, 1.1, 10).rotateZ(Math.PI / 2), woodDarkM, T(4.5, 1.02, -1.0)); // rolled scroll
  b.add(boxGeo(V(4.1, 0.93, -1.3), V(4.9, 0.97, -0.9)), plasterM); // flat sheet

  // ---- lantern posts (4, around the jar) ----
  const fire = new THREE.Group();
  const flames: THREE.Mesh[] = [];
  const lanternGlow: THREE.Mesh[] = [];
  for (const [lx, lz] of [[-3, -3], [3, -3], [-3, 3], [3, 3]] as const) {
    b.add(new THREE.CylinderGeometry(0.05, 0.07, 2.6, 8), woodDarkM, T(lx, 0.08 + 1.3, lz));
    b.add(boxGeo(V(lx - 0.22, 2.6, lz - 0.22), V(lx + 0.22, 3.05, lz + 0.22)), lanternM);
    b.add(new THREE.ConeGeometry(0.32, 0.22, 4).rotateY(Math.PI / 4), roofDarkM, T(lx, 3.16, lz));
    const fl = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), lanternGlowM);
    fl.position.set(lx, 2.82, lz); fire.add(fl); flames.push(fl);
    const glow = new THREE.Mesh(new THREE.SphereGeometry(0.4, 10, 8),
      new THREE.MeshBasicMaterial({ color: "#ffcf7a", transparent: true, opacity: 0.18, blending: THREE.AdditiveBlending, depthWrite: false }));
    glow.position.set(lx, 2.82, lz); fire.add(glow); lanternGlow.push(glow);
  }
  root.add(fire);
  const embers = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 4),
    new THREE.MeshBasicMaterial({ color: "#ff5a00" }));
  embers.position.set(0, 2.82, -3); fire.add(embers);

  // ================= CITY GATE (z 30) =================
  for (const sx of [-1, 1]) {
    b.add(boxGeo(V(sx * 6 - 2.2, 0.06, 29), V(sx * 6 + 2.2, 7, 31)), mudM); // tower
    b.add(boxGeo(V(sx * 6 - 2.6, 7, 28.6), V(sx * 6 + 2.6, 7.4, 31.4)), woodDarkM); // eave
    b.add(quad(V(sx * 6 - 2.6, 7.4, 31.4), V(sx * 6 + 2.6, 7.4, 31.4), V(sx * 6 + 1.2, 9.0, 30), V(sx * 6 - 1.2, 9.0, 30)), roofM);
    b.add(quad(V(sx * 6 + 2.6, 7.4, 28.6), V(sx * 6 - 2.6, 7.4, 28.6), V(sx * 6 - 1.2, 9.0, 30), V(sx * 6 + 1.2, 9.0, 30)), roofDarkM);
    b.add(boxGeo(V(sx * 6 - 0.5, 1, 28.9), V(sx * 6 + 0.5, 2.2, 29.1)), woodDarkM); // tower window
  }
  b.add(boxGeo(V(-8.2, 5.2, 29.2), V(8.2, 7, 30.8)), mudDarkM); // arch span
  b.add(boxGeo(V(-2.4, 0.06, 29.4), V(2.4, 5.2, 30.6)), woodDarkM); // gate doors (closed)

  // ================= LONGXI RUINS (-70,-25) =================
  // 8 collapsed mud-brick houses: tilted walls + fallen roofs + rubble piles
  const ruinSpots: [number, number, number][] = [
    [-70, -25, 0.2], [-64, -20, -0.3], [-76, -20, 0.4], [-66, -31, -0.2],
    [-74, -30, 0.3], [-60, -26, -0.4], [-78, -28, 0.1], [-68, -16, -0.25],
  ];
  for (let i = 0; i < ruinSpots.length; i++) {
    const [hx, hz, tilt] = ruinSpots[i];
    const w = 4 + (i % 3), d = 3.5 + (i % 2), h = 2.2 + (i % 3) * 0.4;
    // standing wall stubs (leaning)
    const m1 = M(hx, 0, hz, tilt).multiply(new THREE.Matrix4().makeRotationZ(tilt * 0.5));
    b.add(boxGeo(V(-w / 2, 0, -0.15), V(w / 2, h * 0.7, 0.15)), i % 2 ? mudM : mudDarkM, m1);
    const m2 = M(hx, 0, hz, tilt + 0.5).multiply(new THREE.Matrix4().makeRotationX(-tilt * 0.6));
    b.add(boxGeo(V(-0.15, 0, -d / 2), V(0.15, h * 0.45, d / 2)), mudDarkM, m2);
    // fallen roof slab (sloped quad on the ground)
    b.add(quad(V(hx - w / 2, 0.4, hz + d / 2 + 0.5), V(hx + w / 2, 0.4, hz + d / 2 + 0.5), V(hx + w / 2, 0.1, hz + d + 1.5), V(hx - w / 2, 0.1, hz + d + 1.5)), roofM);
    // rubble pile: small boxes + spheres
    for (let j = 0; j < 7; j++) {
      const rx = hx + (r() - 0.5) * w, rz = hz + (r() - 0.5) * d, s = 0.2 + r() * 0.45;
      b.add(new THREE.BoxGeometry(s, s * 0.6, s), rubbleM,
        M(rx, 0.1, rz, r() * 3).multiply(new THREE.Matrix4().makeRotationX(r() * 0.8)));
    }
  }
  // dust clouds over the ruins (visible in S12, animated opacity in world.ts)
  const dustClouds = new THREE.Group();
  for (let i = 0; i < 6; i++) {
    const c = new THREE.Mesh(new THREE.SphereGeometry(2.5 + r() * 2, 12, 10), dustM);
    c.position.set(-70 + (r() - 0.5) * 18, 1.5 + r() * 2.5, -25 + (r() - 0.5) * 16);
    c.scale.y = 0.55;
    dustClouds.add(c);
  }
  root.add(dustClouds);
  // hills far west (hazy, layered)
  for (let i = 0; i < 6; i++) {
    const hx = -95 - (i % 3) * 8, hz = -60 + i * 14, hr = 14 + (i % 3) * 6;
    b.add(new THREE.SphereGeometry(hr, 16, 12), hillM,
      M(hx, -3, hz).multiply(new THREE.Matrix4().makeScale(1, 0.35, 1)));
  }

  // ================= THE BRONZE JAR (0,0) =================
  const jarGroup = new THREE.Group();
  // pedestal + belly + neck + rim (batched into the jar group via a local Batch)
  {
    const jb = new Batch();
    jb.add(boxGeo(V(-1.25, 0.08, -1.25), V(1.25, 0.32, 1.25)), stoneDarkM); // pedestal
    jb.add(new THREE.SphereGeometry(1.0, 28, 20), bronzeM, T(0, 1.05, 0).multiply(new THREE.Matrix4().makeScale(1, 1.05, 1))); // belly
    jb.add(new THREE.CylinderGeometry(0.5, 0.68, 0.5, 18), bronzeM, T(0, 2.0, 0)); // neck
    jb.add(new THREE.TorusGeometry(0.52, 0.07, 10, 24).rotateX(Math.PI / 2), bronzeDarkM, T(0, 2.25, 0)); // rim
    jb.add(new THREE.TorusGeometry(1.02, 0.05, 8, 28).rotateX(Math.PI / 2), goldM, T(0, 1.45, 0)); // gold band
    jb.add(new THREE.TorusGeometry(0.95, 0.04, 8, 28).rotateX(Math.PI / 2), goldM, T(0, 0.62, 0)); // gold band
    jb.build(jarGroup);
  }
  // 8 dragons (one per compass point) + 8 toads
  let ballWest: THREE.Mesh | null = null;
  let jawWest: THREE.Group | null = null;
  for (let k = 0; k < 8; k++) {
    const a = (k * Math.PI) / 4, dx = Math.cos(a), dz = Math.sin(a);
    const west = k === 4; // a = PI -> (-1, 0): the WEST dragon (Longxi side)
    // dragon neck: from the belly (r 0.7, y 1.2) up-out to the head (r 1.15, y 1.75)
    strutG(jarGroup, [dx * 0.7, 1.2, dz * 0.7], [dx * 1.12, 1.72, dz * 1.12], 0.13, bronzeM);
    // dragon head: long snout + crest + swept horns + eyes, facing OUTWARD.
    // BUGFIX (still gate f710, 8 Des): rotation.y was `-a + PI/2`, which maps
    // local +x (the snout) to a TANGENT direction — every dragon faced
    // sideways and the ball floated beside the head instead of in its mouth.
    // R_y(-a) maps local +x to (cos a, 0, sin a) = outward. Same fix for the
    // jaws and the toads below (their -x side must face the jar).
    const head = new THREE.Group();
    head.position.set(dx * 1.22, 1.78, dz * 1.22);
    head.rotation.y = -a;
    const snout = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.2, 0.26), bronzeM);
    snout.position.set(0.14, 0, 0); head.add(snout);
    const crest = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.18, 0.04), goldM);
    crest.position.set(-0.02, 0.18, 0); head.add(crest);
    const hornGeo = new THREE.ConeGeometry(0.055, 0.4, 6);
    for (const s of [-1, 1]) {
      const horn = new THREE.Mesh(hornGeo, goldM);
      horn.position.set(-0.1, 0.16, s * 0.1); horn.rotation.z = -0.7; head.add(horn);
    }
    for (const s of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), goldM);
      eye.position.set(0.12, 0.08, s * 0.14); head.add(eye);
    }
    // upper jaw ridge (fixed)
    const upper = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.07, 0.22), bronzeDarkM);
    upper.position.set(0.28, -0.1, 0); head.add(upper);
    jarGroup.add(head);
    // lower jaw (pivot at the head's rear-bottom): west dragon's jaw is
    // ANIMATED (jawWestAt); the other seven are fixed slightly open.
    const jaw = new THREE.Group();
    jaw.position.set(dx * 1.14, 1.68, dz * 1.14);
    jaw.rotation.y = -a;
    const jawMesh = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, 0.2), bronzeDarkM);
    jawMesh.position.set(0.18, -0.06, 0); jaw.add(jawMesh);
    jarGroup.add(jaw);
    if (west) jawWest = jaw; else jaw.rotation.z = -0.08;
    // bronze ball in the mouth (west ball is the ANIMATED mesh, ballWest)
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 10), ballM);
    ball.position.set(dx * 1.4, 1.72, dz * 1.4);
    jarGroup.add(ball);
    if (west) ballWest = ball;
    // toad below the dragon (r 1.45), facing the jar (mouth open, up-inward).
    // rotation.y = -a so the head (-x local) points at the jar centre; the
    // mouth disc sits at local x -0.05, i.e. world r 1.40 — directly under
    // the falling ball (ball drops at r 1.40, y 0.42).
    const toad = new THREE.Group();
    toad.position.set(dx * 1.45, 0.32, dz * 1.45);
    toad.rotation.y = -a;
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.36, 14, 10), toadM);
    body.scale.set(1, 0.55, 1.2); toad.add(body);
    const toadHead = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), toadM);
    toadHead.position.set(-0.2, 0.12, 0); toad.add(toadHead);
    const mouth = new THREE.Mesh(new THREE.CircleGeometry(0.17, 14), mouthM);
    mouth.position.set(-0.05, 0.26, 0); mouth.rotation.set(0, -Math.PI / 2, -0.5); toad.add(mouth);
    for (const s of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), goldM);
      eye.position.set(-0.26, 0.26, s * 0.1); toad.add(eye);
    }
    jarGroup.add(toad);
  }
  root.add(jarGroup);

  // ================= CUTAWAY JAR (S14 only, visible=false) =================
  const jarCut = new THREE.Group();
  {
    const cb = new Batch();
    cb.add(boxGeo(V(-1.25, 0.08, -1.25), V(1.25, 0.32, 1.25)), stoneDarkM);
    // 240-degree shell: the 120-degree gap faces south (+z, toward the S14
    // camera at az ~0). phi 90 deg = +z, so the gap (30..150 deg) is centred
    // on +z. BUGFIX (still gate f1660): gap was only 90 deg and the camera
    // sat at az -45, so the frame showed the shell wall, not the mechanism.
    cb.add(new THREE.SphereGeometry(1.0, 28, 20, Math.PI * 5 / 6, Math.PI * 4 / 3), bronzeM,
      T(0, 1.05, 0).multiply(new THREE.Matrix4().makeScale(1, 1.05, 1)));
    cb.add(new THREE.CylinderGeometry(0.5, 0.68, 0.5, 18), bronzeM, T(0, 2.0, 0));
    cb.add(new THREE.TorusGeometry(0.52, 0.07, 10, 24).rotateX(Math.PI / 2), bronzeDarkM, T(0, 2.25, 0));
    cb.build(jarCut);
  }
  // central pillar (the Hou Han Shu pillar) + pendulum (rod + heavy bob)
  const pendulum = new THREE.Group();
  pendulum.position.set(0, 2.0, 0);
  {
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.4, 8), ironM);
    rod.position.y = -0.7; pendulum.add(rod);
    const bob = new THREE.Mesh(new THREE.SphereGeometry(0.36, 16, 12), goldM);
    bob.position.y = -1.4; pendulum.add(bob);
    const hub = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), goldM);
    hub.position.y = 0; pendulum.add(hub);
  }
  jarCut.add(pendulum);
  // 8 rods from the hub to the dragons (west rod is ANIMATED, rodWest)
  let rodWest: THREE.Group | null = null;
  for (let k = 0; k < 8; k++) {
    const a = (k * Math.PI) / 4, dx = Math.cos(a), dz = Math.sin(a);
    const rod = new THREE.Group();
    rod.position.set(0, 1.5, 0);
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.05, 6), ironM);
    bar.rotation.z = Math.PI / 2; bar.rotation.y = -a;
    bar.position.set(dx * 0.52, 0, dz * 0.52);
    rod.add(bar);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), goldM);
    tip.position.set(dx * 1.02, 0, dz * 1.02); rod.add(tip);
    jarCut.add(rod);
    if (k === 4) rodWest = rod;
  }
  // cutaway west dragon head + jaw + ball (animated via cutJawAt / cutBallAt).
  // West = a PI, so the outward rotation is -a = -PI = PI (same -a fix as
  // the full jar: the head used to face north, the ball beside its cheek).
  const cutJaw = new THREE.Group();
  const cutBall = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 10), ballM);
  {
    const head = new THREE.Group();
    head.position.set(-1.22, 1.78, 0);
    head.rotation.y = Math.PI;
    const snout = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.2, 0.26), bronzeM);
    snout.position.set(0.14, 0, 0); head.add(snout);
    const crest = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.18, 0.04), goldM);
    crest.position.set(-0.02, 0.18, 0); head.add(crest);
    const hornGeo = new THREE.ConeGeometry(0.055, 0.4, 6);
    for (const s of [-1, 1]) {
      const horn = new THREE.Mesh(hornGeo, goldM);
      horn.position.set(-0.1, 0.16, s * 0.1); horn.rotation.z = -0.7; head.add(horn);
    }
    const upper = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.07, 0.22), bronzeDarkM);
    upper.position.set(0.28, -0.1, 0); head.add(upper);
    jarCut.add(head);
    cutJaw.position.set(-1.14, 1.68, 0);
    cutJaw.rotation.y = Math.PI;
    const jawMesh = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, 0.2), bronzeDarkM);
    jawMesh.position.set(0.18, -0.06, 0); cutJaw.add(jawMesh);
    jarCut.add(cutJaw);
    cutBall.position.set(-1.4, 1.72, 0);
    jarCut.add(cutBall);
    // cutaway west toad (mouth open, waiting below — mouth at r 1.40, under
    // the falling ball, same as the full jar)
    const toad = new THREE.Group();
    toad.position.set(-1.45, 0.32, 0);
    toad.rotation.y = Math.PI;
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.36, 14, 10), toadM);
    body.scale.set(1, 0.55, 1.2); toad.add(body);
    const mouth = new THREE.Mesh(new THREE.CircleGeometry(0.17, 14), mouthM);
    mouth.position.set(-0.05, 0.26, 0); mouth.rotation.set(0, -Math.PI / 2, -0.5); toad.add(mouth);
    jarCut.add(toad);
  }
  jarCut.visible = false;
  root.add(jarCut);

  // ================= HORSE (messenger, S9 + S13) =================
  const horse = new THREE.Group();
  const horseLegs: THREE.Group[] = [];
  {
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.62, 16, 12), horseM);
    body.scale.set(1.5, 0.72, 0.6); body.position.y = 1.15; horse.add(body);
    const neck = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.7, 0.3), horseM);
    neck.position.set(0.85, 1.55, 0); neck.rotation.z = -0.7; horse.add(neck);
    const headH = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.28, 0.26), horseM);
    headH.position.set(1.25, 1.85, 0); horse.add(headH);
    for (const s of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.18, 6), horseDarkM);
      ear.position.set(1.05, 2.02, s * 0.08); horse.add(ear);
    }
    const mane = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.16, 0.1), horseDarkM);
    mane.position.set(0.8, 1.75, 0); mane.rotation.z = -0.7; horse.add(mane);
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.7, 8), horseDarkM);
    tail.position.set(-1.0, 1.0, 0); tail.rotation.z = 0.9; horse.add(tail);
    const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.12, 0.55), lanternM);
    saddle.position.set(0, 1.55, 0); horse.add(saddle);
    for (const [lx, lz] of [[0.55, 0.22], [0.55, -0.22], [-0.55, 0.22], [-0.55, -0.22]] as const) {
      const leg = new THREE.Group();
      leg.position.set(lx, 0.95, lz);
      const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.05, 0.95, 8), horseM);
      shin.position.y = -0.48; leg.add(shin);
      horse.add(leg); horseLegs.push(leg);
    }
  }
  horse.visible = false;
  root.add(horse);

  // ================= TRUCK (S15, road outside the gate) =================
  const truck = new THREE.Group();
  {
    const bed = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.0, 1.9), truckM);
    bed.position.set(-0.6, 1.15, 0); truck.add(bed);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.3, 1.9), truckDarkM);
    cab.position.set(1.25, 1.3, 0); truck.add(cab);
    const shield = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.6, 1.6), glassM);
    shield.position.set(1.92, 1.5, 0); truck.add(shield);
    for (const [wx, wz] of [[1.3, 0.95], [1.3, -0.95], [-1.2, 0.95], [-1.2, -0.95]] as const) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.25, 14).rotateX(Math.PI / 2), ironM);
      wheel.position.set(wx, 0.42, wz); truck.add(wheel);
    }
  }
  truck.visible = false;
  root.add(truck);

  // ================= TABLE + GLASS OF WATER (S15) =================
  const waterRings: THREE.Mesh[] = [];
  {
    const tg = new THREE.Group();
    tg.position.set(4.5, 0, 3.5);
    const top = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.1, 1.0), woodM);
    top.position.y = 0.85; tg.add(top);
    for (const [lx, lz] of [[-0.7, -0.4], [0.7, -0.4], [-0.7, 0.4], [0.7, 0.4]] as const) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.85, 0.1), woodDarkM);
      leg.position.set(lx, 0.42, lz); tg.add(leg);
    }
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.11, 0.3, 16), glassM);
    glass.position.set(-0.3, 1.05, 0); tg.add(glass);
    const water = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.03, 16), waterM);
    water.position.set(-0.3, 1.14, 0); tg.add(water);
    // 3 ripple rings (scaled in world.ts via rippleAt)
    for (let i = 0; i < 3; i++) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.008, 6, 20).rotateX(Math.PI / 2), waterM);
      ring.position.set(-0.3, 1.16, 0); tg.add(ring); waterRings.push(ring);
    }
    // a small scroll + brush on the table (historian's tools, S16 dressing)
    const scroll = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.8, 10).rotateZ(Math.PI / 2), woodDarkM);
    scroll.position.set(0.35, 0.95, 0.15); tg.add(scroll);
    root.add(tg);
  }

  // ---- trees + bushes via prop() (VEG: layered canopies, not balls on sticks) ----
  b.build(root);
  // shadows: batched meshes already cast; give the direct groups (jar, horse,
  // truck, cutaway) shadows too — except transparent things (dust, glow, glass,
  // water) which must never cast.
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    const mat = m.material as THREE.Material;
    m.castShadow = !(mat as THREE.MeshLambertMaterial).transparent;
    m.receiveShadow = true;
  });
  return {
    fire, flames, embers, grassMats: [],
    jarGroup, ballWest: ballWest!, jawWest: jawWest!,
    pendulum, rodWest: rodWest!, jarCut,
    cutBall, cutJaw,
    horse, horseLegs,
    truck, waterRings,
    lanternGlow, dustClouds,
  };
};
export const buildSlotMachines = buildHanPalace;
export const buildScientist = buildHanPalace;
export const buildRandomNumbers = buildHanPalace;
