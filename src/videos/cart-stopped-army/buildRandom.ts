// Static scenery for Video 107 — "How a Mirror Rigged a Horse Race".
// ONE 1898 racetrack world (y=0 dirt track; cameras mostly south (+z) looking
// north — never inside the grandstand or a tree):
// - DIRT TRACK (x -70..70, z -4..7): brown dirt + hoof-print texture, white
//   chalk line, white rail fences both sides (posts + 2 rails).
// - GRANDSTAND NORTH (x -32..32, z -16..-30): 5 wooden tiers, roof on posts,
//   flags on top, back wall — tiers full of 2.98D spectators (cast.ts).
// - STARTING GATE (x -46, z lanes): 4 stalls, front doors on pivots (open S8).
// - FINISH POST (x 20, z 1.5): tall blue-white striped post + pennant.
// - PADDOCK TABLE (8,10.5) south of the track, for S2 + the S15 macro.
// - GRASS + layered trees + hills beyond the track and behind the paddock.
// - HORSES (4, 3D volumetric): thoroughbred — body + chest + rump, neck on a
//   pivot (rival raises his head), head + ears + blinkers, mane + tail on
//   pivots, 4 two-piece legs on pivots (gallop in world.ts via horseAt phase),
//   saddle + coloured saddle cloth, leather reins to the saddle (rider's hands).
//   Refs 01-04 (lithograph 1892 + gallop photos) + 09-11 (blinkers + silks).
// - MIRROR GLASSES (hero prop, 3D volumetric, ref 12 patent drawing): round
//   gold spectacles + 2 small round mirrors on hinged arms above the lenses
//   (mirror: metalness 1, roughness 0.05); the arms FOLD (foldAt, S15) so the
//   mirrors cover the lenses; a tiny rival-horse silhouette sits on the right
//   mirror (visible S10-S11 = "seen in the mirror"). Two instances: worn-size
//   (on Raka's face, world.ts) + macro-size (on the table, S15).
// - MARMON WASP 1911 (S16-S17): yellow race car, spoked wheels, brass lamps,
//   steering wheel, small round mirror on the bonnet (painted reflection:
//   road + horse behind).
// Anti-flicker: floor/patch planes sit 0.05-0.1 m above the ground plane,
// never coplanar; camera safety: no tall prop within 5 m of any camera path
// (cameras stay south of the track, looking north).
import * as THREE from "three";
import { Batch, V, lam, boxGeo, prop, house, Kit, Ray } from "./build";
import { rng, grass, ctex } from "./paint";
import { LANE_Z } from "./story";
import { NOINK } from "./ink";

export type HorseRig = {
  group: THREE.Group; legs: THREE.Group[]; knees: THREE.Group[];
  neck: THREE.Group; head: THREE.Group; mane: THREE.Mesh; tail: THREE.Group;
  body: THREE.Group;
};
export type MirrorGlasses = {
  group: THREE.Group; armL: THREE.Group; armR: THREE.Group;
  reflectHorse: THREE.Group;
  /** hinge angles (rad): open = mirrors readable, fold = mirrors cover the lenses. */
  armOpen: number; armFold: number;
};
export type RaceSet = {
  fire: THREE.Group; flames: THREE.Mesh[]; embers: THREE.Mesh;
  grassMats: THREE.MeshLambertMaterial[];
  horses: HorseRig[]; // 12 war horses (lanes 0-3 charge, 4-11 extra cavalry)
  wagons: THREE.Group; wagonHero: THREE.Group; // 12 chained war wagons
  houfnice: THREE.Group; houfniceFlash: THREE.Mesh; // little cannon in the gap
  truck: THREE.Group; truckCars: THREE.Group; // S16 highway analogy
  mudSplash: THREE.Group; // S10 marsh mud bursts
  gateDust: THREE.Group; trackDust: THREE.Group;
  lanternGlow: THREE.Mesh[]; dustClouds: THREE.Group;
};
export type HanSet = RaceSet;
export type ScientistSet = RaceSet;
export type RandomSet = RaceSet;
const M = (x: number, y: number, z: number, ry = 0) =>
  new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z);

const dirtTex = () => ctex("mrDirt", 512, 512, (g, r) => {
  g.fillStyle = "#8a6a44"; g.fillRect(0, 0, 512, 512);
  // speckles: BIG (r 3-9 px) so that, tiled every 5 m, they read as
  // 3-9 cm dirt grains — v1 speckles (r 1-4 px over a 140 m face) stretched
  // into horizontal planks.
  for (let i = 0; i < 2600; i++) {
    g.fillStyle = ["#7a5a38", "#9a7a52", "#6a4a2e", "#a8885e"][Math.floor(r() * 4)];
    g.beginPath(); g.arc(r() * 512, r() * 512, 3 + r() * 6, 0, 7); g.fill();
  }
  // hoof prints: small dark crescents
  for (let i = 0; i < 110; i++) {
    g.strokeStyle = "rgba(60,40,20,0.35)"; g.lineWidth = 3;
    g.beginPath(); g.arc(r() * 512, r() * 512, 8 + r() * 7, r() * 3, r() * 3 + 2.2); g.stroke();
  }
});

/** round gold spectacles + 2 small mirrors on hinged arms (ref 12, patent
 *  614,673 fig. 1: round lenses B/C, mirrors F on hinged arms E above the
 *  lenses, temples D). Local space: lenses in the XY plane, facing +z
 *  (toward the camera when worn); mirrors face -z (behind the wearer) when
 *  open. Scale 1 = worn size (~0.28 m wide); S15 uses scale 4 on the table.
 *  `macro` = the S15 table instance: mirrors face +z (same side as the
 *  lenses, like the patent drawing — visible from above when the glasses
 *  lie flat), arms short + thick so the mirrors read as ATTACHED (v1: thin
 *  arms + mirrors facing down into the table read as two floating rings),
 *  temples folded BACK along the table (v1: folded ACROSS the lenses — the
 *  diagonal bar across the lens in stills v1). */
const buildMirrorGlasses = (foldTemples = false): MirrorGlasses => {
  const macro = foldTemples;
  const group = new THREE.Group();
  const goldM = new THREE.MeshStandardMaterial({ color: "#d9a441", metalness: 0.9, roughness: 0.25 });
  const mirrorM = new THREE.MeshStandardMaterial({ color: "#ffffff", metalness: 1, roughness: 0.05, side: THREE.DoubleSide });
  const lensM = new THREE.MeshStandardMaterial({ color: "#cfe8f2", transparent: true, opacity: 0.35, roughness: 0.05, metalness: 0.1, side: THREE.DoubleSide });
  const darkM = new THREE.MeshStandardMaterial({ color: "#2a2018", metalness: 0.6, roughness: 0.4 });
  for (const s of [-1, 1]) {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.006, 8, 24), goldM);
    rim.position.set(s * 0.065, 0, 0); group.add(rim);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.052, 24), lensM);
    lens.position.set(s * 0.065, 0, -0.002); group.add(lens);
    // temple: thin gold arm from the outer rim edge. MACRO (lying flat on
    // the table): folded BACK along the table surface (local +y, which maps
    // to world north when the group lies flat) — never across a lens.
    const temple = new THREE.Mesh(new THREE.CylinderGeometry(0.0035, 0.0035, 0.11, 6), goldM);
    if (macro) {
      temple.rotation.x = 0; // long axis along local Y: flat on the table, pointing away
      temple.position.set(s * 0.122, 0.055, 0.008); // folded back from the outer rim
    } else {
      temple.rotation.x = Math.PI / 2 - 0.12;
      temple.position.set(s * 0.122, 0.008, -0.055);
    }
    group.add(temple);
  }
  // bridge between the rims
  const bridge = new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.004, 6, 12, Math.PI), goldM);
  bridge.position.set(0, 0.012, 0); bridge.rotation.z = 0; group.add(bridge);
  // hinged mirror arms: pivot at the top-outer edge of each rim (patent: the
  // mirrors sit ABOVE and slightly OUTSIDE their lens, arms E on the rim).
  // Mirror ~1/2 a lens across (r 0.03 vs lens r 0.055), thick gold rim so it
  // reads as a mirror, not a wire ring.
  const armOpen = macro ? -0.15 : -0.5;
  const armFold = macro ? 2.4 : 1.75;
  const mkArm = (s: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(s * 0.078, 0.052, 0);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.042, 6), goldM);
    arm.position.y = 0.021; pivot.add(arm);
    const mRim = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.005, 8, 20), goldM);
    mRim.position.y = 0.052; pivot.add(mRim);
    const mir = new THREE.Mesh(new THREE.CircleGeometry(0.028, 20), mirrorM);
    mir.position.y = 0.052;
    if (!macro) mir.rotation.y = Math.PI; // worn: faces -z (behind the wearer)
    // macro: faces +z, same side as the lenses (patent front view)
    pivot.add(mir);
    const hinge = new THREE.Mesh(new THREE.SphereGeometry(0.007, 8, 6), darkM);
    pivot.add(hinge);
    pivot.rotation.x = armOpen; // open: mirrors tilted back, catching the track behind
    group.add(pivot);
    return pivot;
  };
  const armL = mkArm(-1), armR = mkArm(1);
  // tiny rival-horse silhouette ON the right mirror (the "reflection" seen
  // in S10-S11): dark horse shape 0.004 in front of the mirror face.
  const reflectHorse = new THREE.Group();
  const rhM = new THREE.MeshStandardMaterial({ color: "#1a1210", metalness: 0.2, roughness: 0.6 });
  const rhBody = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.012, 0.004), rhM);
  reflectHorse.add(rhBody);
  const rhNeck = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.014, 0.004), rhM);
  rhNeck.position.set(0.016, 0.008, 0); rhNeck.rotation.z = -0.6; reflectHorse.add(rhNeck);
  const rhHead = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.006, 0.004), rhM);
  rhHead.position.set(0.021, 0.016, 0); reflectHorse.add(rhHead);
  for (const [lx, lz] of [[-0.012, 0], [0.012, 0]] as const) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.003, 0.012, 0.002), rhM);
    leg.position.set(lx, -0.011, 0); reflectHorse.add(leg);
  }
  reflectHorse.position.set(0.078, 0.098, -0.028);
  reflectHorse.visible = false;
  group.add(reflectHorse);
  return { group, armL, armR, reflectHorse, armOpen, armFold };
};

/** one thoroughbred (refs 01-04 + Slow Eddie horseGroup): barrel body +
 *  round chest/rump, LONG arched neck (tapered, 50 deg), ELONGATED head
 *  (rounded skull + tapered muzzle + 2 cone ears + eyes, NO boxes — v1 box
 *  skull/muzzle read as a grey machine and got the head cut at the frame
 *  edge), mane as a dark strip following the neck (not a sharp triangle),
 *  flowing tube tail, 4 jointed legs (thick thigh -> knee/hock -> slim shin
 *  -> dark hoof), shaped English saddle + draped saddle cloth (calm colours,
 *  not flat bright boxes), stirrup straps + iron loops at boot height
 *  (y 0.98 — the rider's boots, card soles at yOff 0.95), leather reins from
 *  the mouth back to the rider's hands (near side, z +0.34).
 *  Faces +x; origin = ground under the body centre. Pivots kept for
 *  world.ts: legs[i]/knees[i] rotation.z (gallop), neck rotation.z (head
 *  up/down), head (poll), mane (mesh in the neck), tail rotation.x/z. */
const buildHorse = (
  coat: string, dark: string, cloth: string,
): HorseRig => {
  const coatM = lam("mrHorse" + coat.slice(1), () => ({ color: coat }));
  const darkM = lam("mrHorseDark" + dark.slice(1), () => ({ color: dark }));
  const clothM = lam("mrCloth" + cloth.slice(1), () => ({ color: cloth }));
  const clothDarkM = lam("mrClothD" + cloth.slice(1), () => ({ color: cloth, }));
  const leatherM = lam("mrLeather", () => ({ color: "#4a3220" }));
  const hoofM = lam("mrHoof", () => ({ color: "#1a1210" }));
  const group = new THREE.Group();
  const bodyG = new THREE.Group();
  group.add(bodyG);
  // body: barrel + round chest + round rump (thoroughbred: slim, muscular,
  // deep chest — NOT a sausage ellipsoid); darker belly underneath.
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.62, 20, 14), coatM);
  body.scale.set(1.45, 0.68, 0.52); body.position.y = 1.18; bodyG.add(body);
  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.40, 16, 12), coatM);
  chest.position.set(0.72, 1.15, 0); bodyG.add(chest);
  const rump = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 12), coatM);
  rump.position.set(-0.72, 1.16, 0); bodyG.add(rump);
  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.5, 14, 10), darkM);
  belly.scale.set(1.4, 0.4, 0.45); belly.position.set(0, 0.95, 0); bodyG.add(belly);
  // neck (pivot at the withers): LONG, arched, tapered (base r 0.27 -> top
  // r 0.15), leaning ~50 deg forward-up. Head pivot at the poll.
  const neck = new THREE.Group();
  neck.position.set(0.78, 1.30, 0);
  const neckMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.27, 0.95, 12), coatM);
  neckMesh.position.set(0.28, 0.36, 0); neckMesh.rotation.z = -0.55; neck.add(neckMesh);
  // mane: dark strip FOLLOWING the neck's top edge (3 overlapping rounded
  // tufts along the lean) + a forelock tuft between the ears.
  const mane = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), darkM);
  mane.scale.set(2.6, 0.55, 0.45); mane.position.set(0.38, 0.62, 0); mane.rotation.z = -0.55; neck.add(mane);
  const mane2 = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), darkM);
  mane2.scale.set(1.6, 0.6, 0.5); mane2.position.set(0.08, 0.42, 0); mane2.rotation.z = -0.55; neck.add(mane2);
  const head = new THREE.Group();
  head.position.set(0.55, 0.78, 0);
  head.rotation.z = -0.18; // muzzle points forward-down, gallop carriage
  // skull: rounded, elongated (sphere scaled along x) — NOT a box.
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), coatM);
  skull.scale.set(1.5, 0.9, 0.8); skull.position.set(0.10, 0.02, 0); head.add(skull);
  // muzzle: tapered cylinder, narrowing toward the nose.
  const muzzle = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.105, 0.32, 10), coatM);
  muzzle.position.set(0.36, -0.05, 0); muzzle.rotation.z = Math.PI / 2 + 0.18; head.add(muzzle);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), darkM);
  nose.scale.set(1.1, 0.85, 0.9); nose.position.set(0.52, -0.09, 0); head.add(nose);
  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.17, 6), coatM);
    ear.position.set(-0.02, 0.17, s * 0.07); ear.rotation.z = 0.15; ear.rotation.x = s * 0.12; head.add(ear);
    // blinker cup (refs 09-10): dark cup beside each eye
    const blinker = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), darkM);
    blinker.scale.set(1, 1, 0.35); blinker.position.set(0.05, 0.02, s * 0.12); head.add(blinker);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 6), hoofM);
    eye.position.set(0.15, 0.04, s * 0.105); head.add(eye);
  }
  const forelock = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), darkM);
  forelock.scale.set(1.4, 0.8, 0.7); forelock.position.set(0.02, 0.15, 0); forelock.rotation.z = 0.4; head.add(forelock);
  // bridle band across the face (dark strap over the nose)
  const bridle = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.018, 6, 14), darkM);
  bridle.position.set(0.34, -0.03, 0); bridle.rotation.y = Math.PI / 2; bridle.rotation.x = 0.18; bridle.scale.set(1, 1, 0.85); head.add(bridle);
  neck.add(head);
  group.add(neck);
  // tail (pivot at the rump): long tube flowing back-down + tuft at the end.
  const tail = new THREE.Group();
  tail.position.set(-1.02, 1.28, 0);
  const tailMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.10, 0.85, 8), darkM);
  tailMesh.position.y = -0.40; tail.add(tailMesh);
  const tailTuft = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), darkM);
  tailTuft.scale.set(1, 1.6, 1); tailTuft.position.y = -0.82; tail.add(tailTuft);
  group.add(tail);
  // English racing saddle, SHAPED (not a flat box): rounded seat + raised
  // pommel + raised cantle so the rider sits IN it; draped saddle cloth:
  // top panel + two side flaps hanging down the flanks, slightly flared,
  // with a darker edge trim — calm muted colours.
  const seat = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 8), leatherM);
  seat.scale.set(1.05, 0.32, 0.9); seat.position.set(0.05, 1.54, 0); group.add(seat);
  const pommel = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), leatherM);
  pommel.position.set(0.30, 1.60, 0); group.add(pommel);
  const cantle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 0.42), leatherM);
  cantle.position.set(-0.20, 1.60, 0); cantle.rotation.z = 0.25; group.add(cantle);
  const clothTop = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.05, 0.52), clothM);
  clothTop.position.set(0.05, 1.48, 0); group.add(clothTop);
  for (const s of [-1, 1]) {
    const flap = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.32, 0.03), clothM);
    flap.position.set(0.05, 1.32, s * 0.29); flap.rotation.x = s * -0.08; group.add(flap);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.04, 0.035), clothDarkM);
    trim.position.set(0.05, 1.17, s * 0.305); trim.rotation.x = s * -0.08; group.add(trim);
  }
  // stirrups: leather straps + iron loops hanging on BOTH sides at boot
  // height (iron centre y 0.98 — the rider's boots hang at ~0.95).
  for (const s of [-1, 1]) {
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.52, 0.02), leatherM);
    strap.position.set(0.05, 1.26, s * 0.32); group.add(strap);
    const iron = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.013, 6, 12), hoofM);
    iron.position.set(0.05, 0.98, s * 0.32); group.add(iron);
  }
  // reins: thin leather lines from the mouth back to the rider's hands
  // (near side ends at z +0.34, y 1.52 — the card's hand height/plane).
  const strut = (p1: [number, number, number], p2: [number, number, number]) => {
    const a = new THREE.Vector3(...p1), c = new THREE.Vector3(...p2);
    const dir = c.clone().sub(a), len = dir.length();
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, len, 5), leatherM);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    mesh.position.copy(a.clone().add(c).multiplyScalar(0.5));
    group.add(mesh);
  };
  for (const s of [-1, 1]) {
    strut([1.72, 1.86, s * 0.07], [0.15, 1.52, s * 0.34]);
  }
  // legs: 4 pivots (shoulder/hip), each with a knee sub-pivot (shin + hoof).
  // Front legs slim, hind legs thick-thighed (Slow Eddie pattern).
  const legs: THREE.Group[] = [];
  const knees: THREE.Group[] = [];
  const mkLeg = (lx: number, lz: number, upR: number, loR: number) => {
    const leg = new THREE.Group();
    leg.position.set(lx, 1.0, lz);
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(upR * 0.75, upR, 0.48, 8), coatM);
    upper.position.y = -0.24; leg.add(upper);
    const knee = new THREE.Group();
    knee.position.y = -0.48;
    const shin = new THREE.Mesh(new THREE.CylinderGeometry(loR * 0.85, loR, 0.44, 8), coatM);
    shin.position.y = -0.22; knee.add(shin);
    const hoof = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.09, 8), hoofM);
    hoof.position.y = -0.46; knee.add(hoof);
    leg.add(knee);
    group.add(leg); legs.push(leg); knees.push(knee);
  };
  mkLeg(0.62, 0.20, 0.085, 0.05); mkLeg(0.62, -0.20, 0.085, 0.05);
  mkLeg(-0.62, 0.20, 0.125, 0.055); mkLeg(-0.62, -0.20, 0.125, 0.055);
  // hindquarter muscle: round thigh bulge over each hind leg pivot.
  for (const s of [-1, 1]) {
    const thigh = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), coatM);
    thigh.scale.set(1.3, 1.1, 0.7); thigh.position.set(-0.68, 1.08, s * 0.18); group.add(thigh);
  }
  return { group, legs, knees, neck, head, mane, tail, body: bodyG };
};

export const buildRaceTrack = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []): RaceSet => {
  const b = new Batch(), r = rng(107);
  void kit; void rays;
  // ---- materials (keys prefixed "mr" — lam() caches globally, must not collide) ----
  const grassM = lam("mrGrass", () => ({ map: grass() }));
  const dirtM = lam("mrDirtM", () => ({ map: dirtTex() }));
  const woodM = lam("mrWood", () => ({ color: "#7a5a34" }));
  const woodDarkM = lam("mrWoodDark", () => ({ color: "#5a4026" }));
  const woodLightM = lam("mrWoodLight", () => ({ color: "#a8885a" }));
  // grandstand tier planks (stills v1: flat brown bands — horizontal boards
  // + grain + butt joints so the tiers read as WOOD, not flat colour).
  // 4 boards per tile, HARD seams + nail dots: at 30 m the seams must still
  // read (v1: 8 hairline boards washed out to flat brown).
  const plankTex = () => ctex("mrPlank", 256, 256, (g) => {
    for (let i = 0; i < 4; i++) {
      const y = i * 64;
      g.fillStyle = i % 2 ? "#8f6f45" : "#a37c4e"; g.fillRect(0, y, 256, 64);
      g.fillStyle = "rgba(28,17,7,0.8)"; g.fillRect(0, y, 256, 5); // board seam
      g.fillStyle = "rgba(255,235,200,0.14)"; g.fillRect(0, y + 5, 256, 3);
      g.strokeStyle = "rgba(60,40,18,0.3)"; g.lineWidth = 2;
      for (let s = 0; s < 3; s++) { const gy = y + 16 + s * 18; g.beginPath(); g.moveTo(0, gy); g.bezierCurveTo(80, gy + 3, 170, gy - 3, 256, gy); g.stroke(); }
      g.fillStyle = "rgba(28,17,7,0.55)"; g.fillRect(i % 2 ? 90 : 180, y, 4, 64); // butt joint, staggered
      g.fillStyle = "rgba(30,20,10,0.7)"; // nail dots
      g.beginPath(); g.arc(14, y + 32, 3, 0, 7); g.fill();
      g.beginPath(); g.arc(242, y + 32, 3, 0, 7); g.fill();
    }
  });
  const grandM = lam("mrGrandWood", () => ({ map: plankTex() }));
  const grandLightM = lam("mrGrandWoodLight", () => ({ map: plankTex(), color: "#c8a878" }));
  const railM = lam("mrRail", () => ({ color: "#f2ede2" }));
  const roofM = lam("mrRoof", () => ({ color: "#5a3a2a" }));
  const ironM = lam("mrIron", () => ({ color: "#3a3a42" }));
  const leafM = lam("mrLeaf", () => ({ color: "#4a8a3a" }));
  const trunkM = lam("mrTrunk", () => ({ color: "#6a4a2a" }));
  const rockM = lam("mrRock", () => ({ color: "#8a8578" }));
  const hillM = lam("mrHill", () => ({ color: "#6a9a58" }));
  const chalkM = lam("mrChalk", () => ({ color: "#f7f5ee" }));
  const postBlueM = lam("mrPostBlue", () => ({ color: "#2f5fb5" }));
  const postWhiteM = lam("mrPostWhite", () => ({ color: "#f7f5ee" }));
  const carYellowM = lam("mrCarYellow", () => ({ color: "#e8b820" }));
  const carDarkM = lam("mrCarDark", () => ({ color: "#2a2418" }));
  const brassM = lam("mrBrass", () => ({ color: "#c8a24a" }));
  const dustM = lam("mrDust", () => ({ color: "#b89a6a", transparent: true, opacity: 0.28 }));

  // ---- cylinder between two points (reins, rails, flag poles) ----
  const strut = (p1: [number, number, number], p2: [number, number, number], rad: number, mat: THREE.Material) => {
    const a = new THREE.Vector3(...p1), c = new THREE.Vector3(...p2);
    const dir = c.clone().sub(a), len = dir.length();
    const geo = new THREE.CylinderGeometry(rad, rad, len, 6);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    const m = new THREE.Matrix4().compose(a.clone().add(c).multiplyScalar(0.5), q, new THREE.Vector3(1, 1, 1));
    b.add(geo, mat, m);
  };

  // ================= GROUND =================
  // big grass ground (top y=0); dirt track patch above it (anti-flicker +0.06).
  // Tile every 5 m (dirt) / 8 m (grass) so the painted speckles stay SQUARE
  // grains instead of stretching into horizontal planks (stills v1).
  b.add(boxGeo(V(-160, -0.5, -160), V(160, -0.02, 160), 8), grassM);
  b.add(boxGeo(V(-70, -0.02, -4), V(70, 0.06, 7), 5), dirtM); // dirt straight
  // ---- TWO PONDS (Markovec north, Škaredý south): calm blue water
  // planes just below the dam banks (y 0.03, anti-flicker above grass).
  const waterM = lam("csWater", () => ({ color: "#2f6fb5" }));
  const waterDarkM = lam("csWaterDark", () => ({ color: "#245a94" }));
  const mudM = lam("csMud", () => ({ color: "#6a4a2e" }));
  b.add(boxGeo(V(-70, -0.02, -34), V(70, 0.03, -5)), waterM); // Markovec (north)
  b.add(boxGeo(V(-70, -0.02, 12), V(70, 0.03, 34)), waterM); // Škaredý (south) — bank z 7..12 stays DRY land where Raka/Tommy stand (f30: they stood IN the pond)
  b.add(boxGeo(V(-70, 0.03, -5.2), V(70, 0.05, -4.0)), mudM); // north mud bank (meets the road, no grass gap)
  b.add(boxGeo(V(-70, 0.03, 7.0), V(70, 0.05, 12)), mudM); // south mud bank (meets the road, no grass gap)
  // ---- DRAINED MARSH (Škaredý east, S10): brown cracked mud where the
  // second charge sinks to its knees.
  const marshM = lam("csMarsh", () => ({ color: "#5a3d24" }));
  b.add(boxGeo(V(26, 0.04, -4), V(48, 0.08, 7), 5), marshM);
  for (let i = 0; i < 10; i++) {
    const mx = 27 + r() * 20, mz = -3 + r() * 9, ms = 0.3 + r() * 0.5;
    b.add(new THREE.SphereGeometry(0.5, 10, 8), marshM,
      new THREE.Matrix4().compose(V(mx, 0.08, mz), new THREE.Quaternion(), V(ms, ms * 0.4, ms)));
  }
  // ---- REEDS along both pond banks (tall thin cones, 3 greens)
  {
    const reedM = lam("csReed", () => ({ color: "#4a7a34" }));
    const reedM2 = lam("csReed2", () => ({ color: "#6a8a3a" }));
    for (let i = 0; i < 120; i++) {
      const north = i % 2 === 0;
      const rx = -68 + r() * 136, rz = north ? -5.6 - r() * 1.2 : 12.6 + r() * 1.2;
      const rh = 0.7 + r() * 0.6;
      const m = new THREE.Matrix4().makeRotationZ((r() - 0.5) * 0.25);
      m.setPosition(rx, 0, rz); m.scale(new THREE.Vector3(1, rh, 1));
      b.add(new THREE.ConeGeometry(0.05, 1, 5).translate(0, 0.5, 0), i % 3 ? reedM : reedM2, m);
    }
  }
  // paddock dirt patch (table area, south of the track)
  b.add(boxGeo(V(4, -0.02, 9), V(12, 0.05, 12.5), 5), dirtM);

  // ---- grass tufts (HARUS BANYAK — gerbang still 1): DENSE clusters of
  // tapered, leaning blades (3 greens) along the track edges, paddock,
  // infield, grandstand sides and the S18 finale foreground. v1: 660 lone
  // flat box blades, ~1 per m2 — the foreground read as a flat green carpet.
  {
    const bladeGeo = new THREE.ConeGeometry(0.02, 1, 5).translate(0, 0.5, 0);
    const bladeMats = [
      lam("mrBlade", () => ({ color: "#5a9a3a" })),
      lam("mrBlade2", () => ({ color: "#7ab84a" })),
      lam("mrBlade3", () => ({ color: "#3f8a34" })),
    ];
    const tuft = (x: number, z: number, n: number) => {
      for (let i = 0; i < n; i++) {
        const bx = x + (r() - 0.5) * 0.3, bz = z + (r() - 0.5) * 0.3;
        const s = 0.35 + r() * 0.3; // blade height 0.35-0.65 m
        const m = new THREE.Matrix4().makeRotationY(r() * 6.28)
          .multiply(new THREE.Matrix4().makeRotationX((r() - 0.5) * 0.7))
          .multiply(new THREE.Matrix4().makeRotationZ((r() - 0.5) * 0.7));
        m.setPosition(bx, 0, bz);
        m.scale(new THREE.Vector3(s * (0.8 + r() * 0.5), s, s * (0.8 + r() * 0.5)));
        b.add(bladeGeo, bladeMats[Math.floor(r() * 3)], m);
      }
    };
    const zones: [number, number, number, number, number][] = [
      [-60, 60, 7.6, 9.4, 170], [-60, 60, -5.4, -4.2, 130], // dam banks (blade grass)
      [-60, 60, -35, -33, 60], [-60, 60, 34, 36, 60], // far pond banks
      [26, 48, -4, 7, 60], // marsh rim
      [-8, 10, 11, 16, 130], // S18 finale foreground (dense, in front of the camera)
      [-30, 30, 9.6, 10.6, 80], // south bank strip behind Raka's hook spot
      [-70, -40, -4, 7, 40], [40, 70, -4, 7, 40],
    ];
    for (const [x0, x1, z0, z1, n] of zones) {
      for (let i = 0; i < n; i++) tuft(x0 + r() * (x1 - x0), z0 + r() * (z1 - z0), 8 + Math.floor(r() * 4));
    }
  }
  // ---- flowers + stones in the S18 finale foreground (colour + texture
  // where v1 was an empty green half-frame) ----
  {
    const stemM = lam("mrStem", () => ({ color: "#3f8a34" }));
    const petalCols = ["#ffd24d", "#ff8ab0", "#ffffff", "#e86a5a"];
    const stemGeo = new THREE.CylinderGeometry(0.008, 0.008, 0.28, 5).translate(0, 0.14, 0);
    for (let i = 0; i < 34; i++) {
      const x = -6 + r() * 15, z = 11 + r() * 4.5;
      const pm = lam("mrPetal" + (i % 4), () => ({ color: petalCols[i % 4] }));
      b.add(stemGeo, stemM, new THREE.Matrix4().makeRotationZ((r() - 0.5) * 0.3).setPosition(x, 0, z));
      b.add(new THREE.SphereGeometry(0.045, 8, 6), pm,
        new THREE.Matrix4().compose(V(x, 0.3, z), new THREE.Quaternion(), V(1, 0.8, 1)));
    }
    for (let i = 0; i < 8; i++) {
      const x = -6 + r() * 15, z = 11 + r() * 4.5, s = 0.12 + r() * 0.2;
      b.add(new THREE.SphereGeometry(0.5, 10, 8), rockM,
        new THREE.Matrix4().compose(V(x, 0.02, z), new THREE.Quaternion(), V(s, s * 0.55, s)));
    }
  }
  // ---- rocks (HARUS BANYAK): flattened grey boulders at the field edges ----
  for (let i = 0; i < 24; i++) {
    const x = (r() - 0.5) * 130, z = i % 2 ? -36 - r() * 14 : 36 + r() * 14; // hills beyond the ponds (f300/f450: rocks floated in the pond)
    const s = 0.25 + r() * 0.55;
    b.add(new THREE.SphereGeometry(0.5, 10, 8), rockM,
      new THREE.Matrix4().compose(V(x, 0.05, z), new THREE.Quaternion(), V(s, s * 0.6, s)));
  }
  // ---- hills far north + east/west (layered green mounds) ----
  for (const [hx, hz, hr] of [[-80, -70, 42], [0, -85, 55], [80, -70, 42], [-110, -20, 30], [110, -20, 30]] as const) {
    b.add(new THREE.SphereGeometry(1, 20, 12), hillM,
      new THREE.Matrix4().compose(V(hx, -0.5, hz), new THREE.Quaternion(), V(hr, hr * 0.22, hr * 0.6)));
  }

  // ================= BOHEMIAN VILLAGE (north hill + south hill) =================
  // Timber houses with thatch roofs (build.ts house()), MANY, in two rows
  // on the hills behind the ponds — the grandstand is GONE (no racetrack here).
  // Roof thatch = style indices cycle 0/1/2 (house() styles).
  {
    const village: [number, number, number, number, number, number, number][] = [
      // x, z, yaw, w, d, h, style
      [-28, -44, 0.15, 7, 6, 5.5, 0], [-16, -46, -0.1, 6, 5.5, 5, 1], [-4, -44, 0.2, 8, 6, 6, 2],
      [8, -46, -0.15, 7, 6, 5.5, 0], [20, -44, 0.1, 6, 5, 5, 1], [32, -46, -0.2, 8, 7, 6, 2],
      [-38, -48, 0.3, 6, 5, 5, 1], [42, -48, -0.1, 7, 6, 5.5, 0], [-10, -52, 0.05, 7, 6, 5.5, 2],
      [14, -52, -0.05, 6, 5, 5, 0], [-24, 40, 0.2, 7, 6, 5.5, 1], [-12, 42, -0.1, 6, 5, 5, 2],
      [2, 40, 0.15, 8, 6, 6, 0], [16, 42, -0.2, 7, 6, 5.5, 1], [28, 40, 0.1, 6, 5, 5, 2],
    ];
    for (const [hx, hz, hy, hw, hd, hh2, si] of village) house(b, hx, hz, hy, hw, hd, hh2, si);
  }

  // ================= WAR WAGONS (12, chained across the dam) =================
  // Hussite war wagon (refs 01 + 02): 4-wheeled wooden farm wagon, front
  // wheels SMALLER than rear (ref 02), thick side boards SLANTED outward,
  // iron plates, shooting holes, iron chain to the next wagon. Two rows of 6
  // across the road (front x=0, back x=-3.4, staggered) — the wall that
  // stops the army. Hero wagon = front row, z 4.6 (nearest south camera).
  // v3 FIX: the last two wagons of each row sit +1.0 m further south so the
  // houfnice gap (z 2.65..3.75, centre 3.2) is 1.1 m wide — the cannon used
  // to be buried in a 0.1 m slot, invisible from every angle.
  const buildWarWagon = (hero: boolean): THREE.Group => {
    const g = new THREE.Group();
    const woodM2 = lam("csWagonWood", () => ({ color: "#7a5a34" }));
    const woodDarkM2 = lam("csWagonDark", () => ({ color: "#4a3220" }));
    const ironM2 = lam("csWagonIron", () => ({ color: "#3a3a42" }));
    const holeM = lam("csWagonHole", () => ({ color: "#14100c" }));
    // bed: plank box (2.4 long x, 1.7 wide z) at y ~1.0
    const bed = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.12, 1.7), woodM2);
    bed.position.y = 1.0; g.add(bed);
    // floor planks + side rails
    for (const sz of [-1, 1]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.08, 0.08), woodDarkM2);
      rail.position.set(0, 1.08, sz * 0.82); g.add(rail);
    }
    // slanted side boards (lean OUT ~20 deg), both long sides + ends
    for (const sz of [-1, 1]) {
      const board = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.85, 0.09), woodM2);
      board.position.set(0, 1.45, sz * 0.95); board.rotation.x = sz * -0.35; g.add(board);
      // iron plates on the board (2 per side)
      for (const px of [-0.6, 0.6]) {
        const plate = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.4, 0.03), ironM2);
        plate.position.set(px, 1.5, sz * 1.0); plate.rotation.x = sz * -0.35; g.add(plate);
      }
      // shooting holes (dark squares in the board)
      for (const px of [-1.0, 0, 1.0]) {
        const hole = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.04), holeM);
        hole.position.set(px, 1.28, sz * 1.0); hole.rotation.x = sz * -0.35; g.add(hole);
      }
    }
    // end boards (front/back, slanted out)
    for (const sx of [-1, 1]) {
      const end = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.8, 1.7), woodM2);
      end.position.set(sx * 1.18, 1.42, 0); end.rotation.z = sx * 0.35; g.add(end);
    }
    // chassis + tongue
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.1, 0.3), woodDarkM2);
    chassis.position.y = 0.62; g.add(chassis);
    const tongue = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.07, 0.07), woodDarkM2);
    tongue.position.set(1.6, 0.55, 0); g.add(tongue);
    // 4 spoked wooden wheels: front (x +0.85) SMALLER r 0.45, rear r 0.6
    const mkWheel = (wx: number, wr: number) => {
      for (const sz of [-1, 1]) {
        const wg = new THREE.Group();
        wg.position.set(wx, wr, sz * 0.82);
        const tyre = new THREE.Mesh(new THREE.TorusGeometry(wr, 0.05, 8, 20), woodDarkM2);
        wg.add(tyre);
        const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.1, 8).rotateX(Math.PI / 2), ironM2);
        wg.add(hub);
        for (let i = 0; i < 8; i++) {
          const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.035, wr * 1.85, 0.035), woodM2);
          spoke.rotation.z = (i / 8) * Math.PI; wg.add(spoke);
        }
        // axle
        const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.7, 6).rotateX(Math.PI / 2), woodDarkM2);
        axle.position.set(wx, wr, 0); g.add(axle);
        g.add(wg);
      }
    };
    mkWheel(0.85, 0.45); mkWheel(-0.85, 0.6);
    // hero wagon: extra iron plates + a red banner pennant so it reads
    if (hero) {
      const banner = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.7, 0.5),
        lam("csHeroBanner", () => ({ color: "#c0353a", side: THREE.DoubleSide })));
      banner.position.set(-0.9, 2.1, 0); g.add(banner);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.0, 6), woodDarkM2);
      pole.position.set(-0.9, 2.0, 0); g.add(pole);
    }
    return g;
  };
  const wagons = new THREE.Group();
  const wagonHero = buildWarWagon(true);
  const frontZ = [-3.6, -1.8, 0, 1.8, 4.6, 6.4];
  const backZ = [-2.7, -0.9, 0.9, 2.7, 5.5, 7.3];
  const wagonGroups: THREE.Group[] = [];
  frontZ.forEach((z, i) => {
    const w = i === 4 ? wagonHero : buildWarWagon(false);
    w.position.set(0, 0, z); wagons.add(w); wagonGroups.push(w);
  });
  backZ.forEach((z) => {
    const w = buildWarWagon(false);
    w.position.set(-3.4, 0, z); wagons.add(w); wagonGroups.push(w);
  });
  root.add(wagons);
  // iron chains between neighbouring wagons in each row (taut: 5 torus links)
  {
    const chainM = lam("csChain", () => ({ color: "#2a2a30" }));
    const link = (x: number, z: number, ry: number) => {
      const t = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.025, 6, 12), chainM);
      t.position.set(x, 1.05, z); t.rotation.y = ry; wagons.add(t);
    };
    for (let i = 0; i < 5; i++) {
      // chain centred on the MIDPOINT between neighbours (v3 FIX: the
      // houfnice gap is now 1.1 m wide, so frontZ[i]+0.9 no longer lands
      // mid-gap; midpoint keeps every chain spanning its own gap).
      const z = (frontZ[i] + frontZ[i + 1]) / 2;
      for (let k = 0; k < 5; k++) link(0, z - 0.35 + k * 0.18, k % 2 ? Math.PI / 2 : 0);
      const zb = (backZ[i] + backZ[i + 1]) / 2;
      for (let k = 0; k < 5; k++) link(-3.4, zb - 0.35 + k * 0.18, k % 2 ? Math.PI / 2 : 0);
    }
    // chain from hero wagon south edge to Raka's hand height (the chain he holds, S2/S11)
    for (let k = 0; k < 4; k++) link(0.6 + k * 0.35, 4.6 + k * 0.9, k % 2 ? Math.PI / 2 : 0);
  }
  // ---- HOUFNICE: little cannon in the WIDENED gap (1.1 m, z 2.65..3.75)
  // between hero wagon (z 4.6) and its neighbour (z 1.8) — v3 FIX: the old
  // 0.1 m gap buried the cannon INSIDE the wagons' boards (invisible from
  // every angle, f1800 v2/v3). Gap centre z 3.2.
  const houfnice = new THREE.Group();
  houfnice.position.set(-0.6, 0, 3.2);
  {
    const ironH = lam("csHoufniceIron", () => ({ color: "#2a2a30" }));
    const woodH = lam("csHoufniceWood", () => ({ color: "#5a4026" }));
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 0.9, 10).rotateZ(Math.PI / 2), ironH);
    tube.position.set(0, 0.75, 0); houfnice.add(tube);
    const muzzle = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.12, 10).rotateZ(Math.PI / 2), ironH);
    muzzle.position.set(0.48, 0.75, 0); houfnice.add(muzzle);
    const carriage = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.25, 0.4), woodH);
    carriage.position.set(-0.1, 0.45, 0); houfnice.add(carriage);
    for (const sz of [-1, 1]) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.08, 12).rotateX(Math.PI / 2), woodH);
      wheel.position.set(-0.1, 0.28, sz * 0.24); houfnice.add(wheel);
    }
  }
  root.add(houfnice);
  // muzzle flash (orange sphere at the muzzle, scaled by houfniceAt in world.ts)
  const houfniceFlash = new THREE.Mesh(new THREE.SphereGeometry(0.35, 12, 10),
    new THREE.MeshBasicMaterial({ color: "#ffb52a", transparent: true, opacity: 0.9 }));
  houfniceFlash.position.set(-0.05, 0.75, 3.2);
  houfniceFlash.visible = false; houfniceFlash.layers.set(NOINK);
  root.add(houfniceFlash);

  // ================= TRUCK + QUEUED CARS (S16 analogy, hidden except S16) =================
  // One modern truck parked ACROSS the highway + 5 cars queued behind it
  // (red tail lights in a row). Built facing +z (across the road).
  const truck = new THREE.Group();
  truck.position.set(2, 0, 1.5);
  {
    const cabM = lam("csTruckCab", () => ({ color: "#c0353a" }));
    const bedM = lam("csTruckBed", () => ({ color: "#8a8f96" }));
    const tyreM = lam("csTruckTyre", () => ({ color: "#1a1a1a" }));
    const glassM = lam("csTruckGlass", () => ({ color: "#9cc0e8" }));
    const cab = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.7, 2.2), cabM);
    cab.position.set(0, 1.15, 1.6); truck.add(cab);
    const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.7, 0.06), glassM);
    windshield.position.set(0, 1.45, 2.72); truck.add(windshield);
    const bed = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.1, 3.4), bedM);
    bed.position.set(0, 0.95, -1.2); truck.add(bed);
    const bedTop = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.08, 3.45), bedM);
    bedTop.position.set(0, 1.55, -1.2); truck.add(bedTop);
    for (const [wx, wz] of [[0.95, 2.2], [-0.95, 2.2], [0.95, -2.4], [-0.95, -2.4]] as const) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.3, 14).rotateZ(Math.PI / 2), tyreM);
      wheel.position.set(wx, 0.5, wz); truck.add(wheel);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.32, 10).rotateZ(Math.PI / 2),
        lam("csTruckHub", () => ({ color: "#c8c8c8" })));
      hub.position.set(wx, 0.5, wz); truck.add(hub);
    }
    for (const sx of [-1, 1]) {
      const light = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.18, 0.06),
        new THREE.MeshBasicMaterial({ color: "#ff2a1a" }));
      light.position.set(sx * 0.7, 0.75, 2.72); truck.add(light);
    }
  }
  truck.visible = false;
  root.add(truck);
  // queued cars behind the truck (west along the road), each with red tail lights
  const truckCars = new THREE.Group();
  {
    const carCols = ["#2f5fb5", "#e8e8e8", "#3a3a3a", "#c8a24a", "#5a8a4a"];
    for (let i = 0; i < 5; i++) {
      const cg = new THREE.Group();
      cg.position.set(-6 - i * 5, 0, 1.5);
      const body = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.75, 1.8),
        lam("csCar" + i, () => ({ color: carCols[i] })));
      body.position.y = 0.65; cg.add(body);
      const top = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.6, 1.6),
        lam("csCarTop" + i, () => ({ color: carCols[i] })));
      top.position.set(-0.2, 1.3, 0); cg.add(top);
      for (const [wx, wz] of [[1.2, 0.95], [1.2, -0.95], [-1.2, 0.95], [-1.2, -0.95]] as const) {
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.25, 12).rotateX(Math.PI / 2),
          lam("csCarTyre", () => ({ color: "#1a1a1a" })));
        wheel.position.set(wx, 0.36, wz); cg.add(wheel);
      }
      for (const sz of [-1, 1]) {
        const tl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 0.3),
          new THREE.MeshBasicMaterial({ color: "#ff2a1a" }));
        tl.position.set(-1.82, 0.7, sz * 0.6); cg.add(tl);
      }
      truckCars.add(cg);
    }
  }
  truckCars.visible = false;
  root.add(truckCars);

  // ================= HORSES (4) =================
  const horses: HorseRig[] = [
    buildHorse("#3a2418", "#241610", "#8a1f1a"), // lead Hospitaller: dark bay, dark-red caparison
    buildHorse("#5a3018", "#3a1e0e", "#1f3a6a"), // knight 2: bay, dark-blue caparison
    buildHorse("#2a1a12", "#140e08", "#2a2a2a"), // knight 3: black, black caparison
    buildHorse("#6a4020", "#4a2a12", "#6a2a3a"), // knight 4: chestnut, burgundy caparison
    buildHorse("#4a2e1c", "#2e1c10", "#8a1f1a"),
    buildHorse("#8a4a28", "#5a2e16", "#1f3a6a"),
    buildHorse("#5a3a22", "#3a2414", "#2a2a2a"),
    buildHorse("#3a2418", "#241610", "#6a2a3a"),
    buildHorse("#6a4020", "#4a2a12", "#8a1f1a"),
    buildHorse("#2a1a12", "#140e08", "#1f3a6a"),
    buildHorse("#5a3018", "#3a1e0e", "#2a2a2a"),
    buildHorse("#8a4a28", "#5a2e16", "#6a2a3a"),
  ];
  for (const h of horses) { h.group.visible = false; root.add(h.group); }

  // ---- gate dust + track dust: MANY SMALL particles, NO ink outline
  // (NOINK layer), low opacity — v1: 8-10 big transparent ovals WITH ink
  // outlines read as soap bubbles / boulders. Particles cluster under the
  // hooves + behind the horses; the group is moved by world.ts to follow them.
  const dustPuffM = lam("mrDustP", () => ({ color: "#c2a878", transparent: true, opacity: 0.22 }));
  const mkDust = (n: number, cx: number, cz: number, sx: number, sz: number) => {
    const g = new THREE.Group();
    for (let i = 0; i < n; i++) {
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.05 + r() * 0.09, 8, 6), dustPuffM);
      p.position.set(cx + (r() - 0.5) * sx, 0.08 + r() * 0.55, cz + (r() - 0.5) * sz);
      p.scale.y = 0.7;
      p.layers.set(NOINK);
      g.add(p);
    }
    return g;
  };
  const gateDust = mkDust(48, -44.5, 2.5, 4, 7); // burst at the gate doors (lanes -0.6..5.6)
  gateDust.visible = false;
  root.add(gateDust);
  const trackDust = mkDust(56, 0, 0, 5, 5); // world.ts positions the group at the lead horse
  trackDust.visible = false;
  root.add(trackDust);

  // ---- layered trees + bushes (built here, NOT prop()/addVeg: those make
  // ONE canopy ball on a thin trunk — "ball on a stick", forbidden by the
  // skill; stills v1). Each tree: forked trunk (2-3 tapered cylinders) + 3
  // stacked canopy blobs in 3 DIFFERENT greens, offset so the crown reads
  // as layered foliage, not a sphere.
  {
    const trunkM = lam("mrTrunk", () => ({ color: "#5a3a22" }));
    const leafMats = [
      lam("mrLeaf1", () => ({ color: "#2f6a24" })),
      lam("mrLeaf2", () => ({ color: "#4a8a34" })),
      lam("mrLeaf3", () => ({ color: "#6aa844" })),
    ];
    const mkTree = (tx: number, tz: number, h: number) => {
      const tree = new THREE.Group();
      tree.position.set(tx, 0, tz);
      const s = h / 6; // scale: h = total height in metres
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22 * s, 0.34 * s, 2.6 * s, 8), trunkM); // thicker trunk: no "ball on a stick" (f150/f300 trees read as lollipops)
      trunk.position.y = 1.3 * s; tree.add(trunk);
      const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.08 * s, 0.14 * s, 1.6 * s, 6), trunkM);
      branch.position.set(0.5 * s, 2.4 * s, 0); branch.rotation.z = -0.5; tree.add(branch);
      const branch2 = new THREE.Mesh(new THREE.CylinderGeometry(0.07 * s, 0.12 * s, 1.4 * s, 6), trunkM);
      branch2.position.set(-0.45 * s, 2.3 * s, 0.2 * s); branch2.rotation.z = 0.55; tree.add(branch2);
      const blobs: [number, number, number, number, number][] = [
        [0, 3.4, 0, 1.5, 0], [-0.9, 4.2, 0.3, 1.1, 1], [0.9, 4.3, -0.3, 1.05, 2],
        [0, 5.0, 0, 0.95, 1], [-0.5, 3.0, -0.5, 0.9, 2],
        [-1.2, 3.6, 0.5, 0.8, 0], [1.2, 3.5, -0.5, 0.8, 2], // low wide blobs: layered crown, not one ball
      ];
      for (const [bx, by, bz, br, mi] of blobs) {
        const blob = new THREE.Mesh(new THREE.SphereGeometry(br * s, 12, 9), leafMats[mi]);
        blob.scale.set(1.25, 0.85, 1.25);
        blob.position.set(bx * s, by * s, bz * s);
        tree.add(blob);
      }
      root.add(tree);
    };
    const treeSpots: [number, number, number][] = [
      [-38, -36, 7], [-18, -38, 6], [2, -36, 7.5], [20, -38, 6], [38, -36, 7],
      [-48, -34, 6], [48, -34, 6.5], [-28, 33, 5.5], [-12, 33, 6.5], [18, 33, 5],
      [30, 33, 6], [-58, -8, 6], [58, -8, 6.5], [-68, 8, 5.5], [68, 8, 5.5],
      [-45, -14, 7], [45, -14, 7], [-20, 33, 6], [25, 33, 6], // SOUTH trees at z 33: the S6/S9/S12 tracking cameras run at z ~25.6 — v1 trees at z 18/25 stood ON the camera path and filled the frame (stills v2 S09)
    ];
    for (const [tx, tz, th] of treeSpots) mkTree(tx, tz, th);
    // bushes: 3 blobs in 2 greens, low and wide
    const bushSpots: [number, number][] = [
      [-30, -40], [30, -40], [-45, 10.8], [25, 10.8], [-60, -38], [60, -38], [12, -42], [-12, -42], // dry land only (f450: a bush floated on the pond)
    ];
    for (const [bx, bz] of bushSpots) {
      const bush = new THREE.Group();
      bush.position.set(bx, 0, bz);
      const blobs: [number, number, number, number][] = [
        [0, 0.35, 0, 0.55], [-0.4, 0.28, 0.15, 0.4], [0.4, 0.3, -0.15, 0.42],
      ];
      for (const [ox, oy, oz, br] of blobs) {
        const blob = new THREE.Mesh(new THREE.SphereGeometry(br, 10, 8), leafMats[1]);
        blob.scale.set(1.3, 0.75, 1.3);
        blob.position.set(ox, oy, oz);
        bush.add(blob);
      }
      const top = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 8), leafMats[2]);
      top.scale.set(1.2, 0.7, 1.2); top.position.set(0.1, 0.55, 0); bush.add(top);
      root.add(bush);
    }
  }

  b.build(root);
  // shadows: batched meshes already cast; give the direct groups (gate, horses,
  // car, table, glasses) shadows too — except transparent things (dust, glass,
  // water) which must never cast.
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    const mat = m.material as THREE.Material;
    m.castShadow = !(mat as THREE.MeshLambertMaterial).transparent;
    m.receiveShadow = true;
  });
  // the houfnice flash must never cast a shadow.
  houfniceFlash.castShadow = false;
  // ---- marsh mud splash (S10): brown clods above the sinking horses
  const mudSplash = mkDust(40, 33, 1, 8, 6);
  mudSplash.visible = false;
  root.add(mudSplash);
  const fire = new THREE.Group();
  const embers = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.1), dustM);
  root.add(fire);
  return {
    fire, flames: [], embers, grassMats: [],
    horses, wagons, wagonHero, houfnice, houfniceFlash, truck, truckCars, mudSplash,
    gateDust, trackDust,
    lanternGlow: [], dustClouds: trackDust,
  };
};
export const buildHanPalace = buildRaceTrack;
export const buildSlotMachines = buildRaceTrack;
export const buildScientist = buildRaceTrack;
export const buildRandomNumbers = buildRaceTrack;
