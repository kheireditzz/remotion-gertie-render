// Static scenery for Video 94 — "How Painkillers Actually Work".
// EIGHT zones in ONE world (cameras never leave it, hard cuts only):
// - LIVING ROOM (x -10..10, z -8..12): warm beige/brown room (ref 09) —
//   brown sofa at (0,2.5) facing north to the TV, round wood coffee table
//   at (0,0.5), red rug, standing + table lamps, bookshelf, plants, east
//   window, paintings, wall clock. The pharmacy console + shelves share the
//   north wall (see PHARMACY) — the white console reads as a TV console in
//   the living-room shots and as the pharmacy counter in S8.
// - WILLOW GROVE 1763 (x 14..26, z -8..6): big weeping willow at (20,-2)
//   drooping over the pond (ref 02: grey-brown grooved bark + narrow
//   lanceolate leaves), STONE's chair + writing table at (20,1.5), cottage
//   + fence + 6 willows + bushes + grass BLADES + rocks.
// - BAYER LAB 1899 (x -26..-14, z -8..6): long lab bench, hero aspirin
//   bottle at (-19,-3.5) — short glass bottle + cork + yellowed label
//   (ref 03), test tubes + glass bottles + candle, shelf on the north wall.
// - BLOODSTREAM (x -26..-14, z 12..24): red vessel tunnel + red blood cells
//   (biconcave discs, MANY, ref 08) + bright light at the north end. The
//   tunnel group is VISIBLE ONLY in S5 (world.ts toggles it) — it sits in
//   its own zone, but the toggle keeps it out of every other shot.
// - TISSUE FACTORY (x 14..26, z 12..24): 4 COX machines (gear + stamp) in
//   a row, conveyor belt, red prostaglandin sirens (MANY). The gears
//   themselves are Fx cards (cast.ts gearFx) so they can TURN and JAM.
// - PHARMACY (x -10..10, z -8..12 — REUSE living room footprint): white
//   console counter at (0,-4), colourful medicine shelves on the north +
//   east walls, green cross on the north wall (ref 04).
// - MIND SPACE (x -26..-14, z -8..6 — REUSE lab footprint, dark blue): a
//   dark room built INSIDE the lab — dark floor overlay + dark backdrop
//   plane at z -0.5 hiding the lab bench/shelves — brain pedestal at
//   (-20,1.0). VISIBLE ONLY in S10-S11 (world.ts toggles it).
// - STOMACH INTERIOR (x 14..26, z -8..6 — REUSE grove footprint, pink): a
//   big pink chamber (sphere, BackSide) centred (20,0.5,5) + rugae rings.
//   VISIBLE ONLY in S12 (world.ts toggles it) — the willow/cottage stay
//   outside the chamber.
// Anti-flicker: floor/wall planes sit 0.05-0.1 m apart, never coplanar.
// Camera safety: no tall prop within 5 m of any camera path (cameras stay
// south of their subjects, looking north).
// HERO BOTTLE (ref 03-aspirin-bottle-1899.jpg): short squat glass bottle,
// cork stopper, yellowed label with big ASPIRIN — the label is an Fx card
// (aspirinLabelFx, cast.ts) so the word reads; the bottle body is 3D here.
import * as THREE from "three";
import { Batch, V, lam, boxGeo, Kit, Ray, house } from "./build";
import { rng } from "./paint";

export type SlotSet = {
  fire: THREE.Group; flames: THREE.Mesh[]; embers: THREE.Mesh;
  grassMats: THREE.MeshLambertMaterial[];
  bloodGroup: THREE.Group; stomachGroup: THREE.Group; mindGroup: THREE.Group;
};
export type ScientistSet = SlotSet;
export type RandomSet = SlotSet;
const M = (x: number, y: number, z: number, ry = 0) =>
  new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z);
const T = (x: number, y: number, z: number) => new THREE.Matrix4().makeTranslation(x, y, z);

export const buildPainkillers = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []): SlotSet => {
  const b = new Batch(), r = rng(94);
  void kit; void rays; void r;
  // ---- materials (keys prefixed "pk" — lam() caches globally, must not
  // collide with other videos' keys) ----
  const groundM = lam("pkGround", () => ({ color: "#2a2018" }));
  const woodFloorM = lam("pkWoodFloor", () => ({ color: "#8a6a44" }));
  const woodFloor2M = lam("pkWoodFloor2", () => ({ color: "#7a5a38" }));
  const rugM = lam("pkRug", () => ({ color: "#8a2a2a" }));
  const rugGoldM = lam("pkRugGold", () => ({ color: "#c8a24a" }));
  const wallWarmM = lam("pkWallWarm", () => ({ color: "#e8dcc8" }));
  const wallWarm2M = lam("pkWallWarm2", () => ({ color: "#d8c8b0" }));
  const sofaM = lam("pkSofa", () => ({ color: "#7a5a3a" }));
  const sofaDarkM = lam("pkSofaDark", () => ({ color: "#5a422a" }));
  const cushionM = lam("pkCushion", () => ({ color: "#8a6a4a" }));
  const pillow1M = lam("pkPillow1", () => ({ color: "#c8a24a" }));
  const pillow2M = lam("pkPillow2", () => ({ color: "#7a3a3a" }));
  const pillow3M = lam("pkPillow3", () => ({ color: "#5a7a4a" }));
  const woodDarkM = lam("pkWoodDark", () => ({ color: "#4a3220" }));
  const woodM = lam("pkWood", () => ({ color: "#6a4a2a" }));
  const woodLightM = lam("pkWoodLight", () => ({ color: "#a8825a" }));
  const tvM = lam("pkTv", () => ({ color: "#14141c" }));
  const tvGlowM = lam("pkTvGlow", () => ({ color: "#2a3a5a", emissive: "#1a2a4a", emissiveIntensity: 0.8 }));
  const lampGlowM = lam("pkLampGlow", () => ({ color: "#ffd98a", emissive: "#ffcf7a", emissiveIntensity: 2.0 }));
  const shadeM = lam("pkShade", () => ({ color: "#f2e2c0" }));
  const brassM = lam("pkBrass", () => ({ color: "#c8a24a" }));
  const chromeM = lam("pkChrome", () => ({ color: "#c8ccd2" }));
  const paperM = lam("pkPaper", () => ({ color: "#fdf8ec" }));
  const bookRedM = lam("pkBookRed", () => ({ color: "#a03a3a" }));
  const bookBlueM = lam("pkBookBlue", () => ({ color: "#3a5a9a" }));
  const bookGreenM = lam("pkBookGreen", () => ({ color: "#3a7a4a" }));
  const bookGoldM = lam("pkBookGold", () => ({ color: "#c8a24a" }));
  const plantM = lam("pkPlant", () => ({ color: "#2e6b2e" }));
  const plantM2 = lam("pkPlant2", () => ({ color: "#4a8a3a" }));
  const potM = lam("pkPot", () => ({ color: "#8a4a2a" }));
  const clockM = lam("pkClock", () => ({ color: "#f4f1ea" }));
  const ironM = lam("pkIron", () => ({ color: "#3a3a42" }));
  const ironDarkM = lam("pkIronDark", () => ({ color: "#24242c" }));
  // grove
  const grassM = lam("pkGrass", () => ({ color: "#5a9a3a" }));
  const grassDarkM = lam("pkGrassDark", () => ({ color: "#4a8a32" }));
  const dirtM = lam("pkDirt", () => ({ color: "#8a6a44" }));
  const pondM = lam("pkPond", () => ({ color: "#4a8ab8" }));
  const pondLightM = lam("pkPondLight", () => ({ color: "#7ab8d8" }));
  const barkM = lam("pkBark", () => ({ color: "#7a6a58" })); // willow bark: grey-brown (ref 02)
  const barkDarkM = lam("pkBarkDark", () => ({ color: "#5a4a3a" }));
  const leafM = lam("pkLeaf", () => ({ color: "#5aa83c" }));
  const leafM2 = lam("pkLeaf2", () => ({ color: "#4c9a37" }));
  const leafM3 = lam("pkLeaf3", () => ({ color: "#69b545" }));
  const willowLeafM = lam("pkWillowLeaf", () => ({ color: "#6a9a4a" })); // narrow lanceolate leaves, yellow-green
  const rockM = lam("pkRock", () => ({ color: "#8a8a84" }));
  const reedM = lam("pkReed", () => ({ color: "#6a8a3a" }));
  // lab
  const labFloorM = lam("pkLabFloor", () => ({ color: "#d8dce0" }));
  const labWallM = lam("pkLabWall", () => ({ color: "#e8ecef" }));
  const labWall2M = lam("pkLabWall2", () => ({ color: "#c8ccd2" }));
  const benchM = lam("pkBench", () => ({ color: "#5a4a3a" }));
  const glassM = lam("pkGlass", () => ({ color: "#d8e0d8" }));
  const corkM = lam("pkCork", () => ({ color: "#c8a06a" }));
  const powderM = lam("pkPowder", () => ({ color: "#f4f1ea" }));
  const bottleGreenM = lam("pkBottleGreen", () => ({ color: "#2a6a3a" }));
  const bottleAmberM = lam("pkBottleAmber", () => ({ color: "#8a5a1a" }));
  const bottleClearM = lam("pkBottleClear", () => ({ color: "#c8d8e8" }));
  const candleM = lam("pkCandle", () => ({ color: "#f4efe2" }));
  const flameM = lam("pkFlame", () => ({ color: "#ffb52a", emissive: "#ff9a1a", emissiveIntensity: 2.2 }));
  const liquidBlueM = lam("pkLiquidBlue", () => ({ color: "#3a7ab8" }));
  const liquidRedM = lam("pkLiquidRed", () => ({ color: "#c0353a" }));
  const liquidGreenM = lam("pkLiquidGreen", () => ({ color: "#3a9a5a" }));
  // bloodstream
  const vesselM = lam("pkVessel", () => ({ color: "#a01828", side: THREE.BackSide }));
  const vesselDarkM = lam("pkVesselDark", () => ({ color: "#7a1220", side: THREE.BackSide }));
  // v2r2: the tunnel mouth cap MUST be FrontSide — v2's cap reused the
  // BackSide vesselDarkM, so from the camera (south of it) it was culled
  // and the grey lab wall + floor showed straight through the mouth.
  const mouthCapM = lam("pkMouthCap", () => ({ color: "#7a1220" }));
  const cellM = lam("pkCell", () => ({ color: "#d21f26" }));
  const cellDarkM = lam("pkCellDark", () => ({ color: "#a01820" }));
  const lightEndM = lam("pkLightEnd", () => ({ color: "#fff2cc", emissive: "#ffdf8a", emissiveIntensity: 1.0 }));
  // factory
  const factoryFloorM = lam("pkFactoryFloor", () => ({ color: "#c8c8c4" }));
  const factoryWallM = lam("pkFactoryWall", () => ({ color: "#b8c4cc" }));
  const machineM = lam("pkMachine", () => ({ color: "#5a6a7a" }));
  const machineDarkM = lam("pkMachineDark", () => ({ color: "#3a4a5a" }));
  const steelM = lam("pkSteel", () => ({ color: "#8a9098" }));
  const beltM = lam("pkBelt", () => ({ color: "#2a2a30" }));
  const sirenM = lam("pkSiren", () => ({ color: "#d21f26", emissive: "#ff2a1a", emissiveIntensity: 1.6 }));
  const sirenDimM = lam("pkSirenDim", () => ({ color: "#8a2a2a" }));
  const pillWhiteM = lam("pkPillWhite", () => ({ color: "#f4f1ea" }));
  // pharmacy
  const counterM = lam("pkCounter", () => ({ color: "#f4f1ea" }));
  const counterWoodM = lam("pkCounterWood", () => ({ color: "#c8a878" }));
  const medRedM = lam("pkMedRed", () => ({ color: "#c0353a" }));
  const medBlueM = lam("pkMedBlue", () => ({ color: "#3a6ab8" }));
  const medGreenM = lam("pkMedGreen", () => ({ color: "#3a9a5a" }));
  const medYellowM = lam("pkMedYellow", () => ({ color: "#e8c832" }));
  const medOrangeM = lam("pkMedOrange", () => ({ color: "#e8822a" }));
  const medPurpleM = lam("pkMedPurple", () => ({ color: "#7b5ac9" }));
  const crossM = lam("pkCross", () => ({ color: "#2a9a4a", emissive: "#2a9a4a", emissiveIntensity: 1.4 }));
  // mind space
  const mindFloorM = lam("pkMindFloor", () => ({ color: "#141a2e" }));
  const mindWallM = lam("pkMindWall", () => ({ color: "#1a2040" }));
  const pedestalM = lam("pkPedestal", () => ({ color: "#3a4260" }));
  const ringGlowM = lam("pkRingGlow", () => ({ color: "#4a7ad8", emissive: "#3a6ad8", emissiveIntensity: 1.6 }));
  // stomach
  const stomachM = lam("pkStomach", () => ({ color: "#d8707a", side: THREE.BackSide }));
  const rugaeM = lam("pkRugae", () => ({ color: "#c85a68", side: THREE.BackSide }));
  // v2: FrontSide versions — the stomach FLOOR disc (covers the grove dirt
  // path + grass tufts inside the chamber) and the rugae fold rings near the
  // north pole (BackSide materials render hollow on a torus/box from inside).
  const stomachFloorM = lam("pkStomachFloor", () => ({ color: "#d8707a" }));
  const rugaeFrontM = lam("pkRugaeFront", () => ({ color: "#c85a68" }));
  const shieldGoldM = lam("pkShieldGold", () => ({ color: "#e8c45a", emissive: "#c89a1a", emissiveIntensity: 0.5 }));

  // ---- local helpers ----
  /** one grass tuft: 8-11 tapered blades (NOT cones — real blades), clumped. */
  const grassTuft = (x: number, z: number, seed: number) => {
    const rr = rng(Math.abs(Math.floor(seed)) % 200000 + 7);
    const n = 8 + Math.floor(rr() * 4);
    for (let k = 0; k < n; k++) {
      const a = rr() * Math.PI * 2, d = rr() * 0.26;
      const px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d;
      const h = 0.22 + rr() * 0.26;
      const geo = new THREE.BoxGeometry(0.05, 1, 0.012);
      geo.translate(0, 0.5, 0);
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler((rr() - 0.5) * 0.3, rr() * Math.PI * 2, (rr() - 0.5) * 0.3));
      const mat = [leafM, leafM2, leafM3][Math.floor(rr() * 3)];
      b.add(geo, mat, new THREE.Matrix4().compose(V(px, 0.02, pz), q, V(1, h, 1)));
    }
  };
  /** layered tree (trunk + stacked lobes, NOT a ball on a stick). */
  const treeLayered = (x: number, z: number, h: number, seed: number) => {
    const rr = rng(Math.abs(Math.floor(seed)) % 200000 + 7);
    b.add(new THREE.CylinderGeometry(0.1 * h / 3, 0.16 * h / 3, 0.4 * h, 8), barkM, M(x, 0.2 * h, z));
    const lobes: [number, number, number, number][] = [
      [0, 0.55 * h, 0, 0.26 * h], [-0.14 * h, 0.48 * h, 0.08 * h, 0.19 * h],
      [0.13 * h, 0.5 * h, -0.07 * h, 0.18 * h], [0, 0.72 * h, 0, 0.17 * h],
    ];
    lobes.forEach(([dx, dy, dz, rad], i) => {
      const g = new THREE.SphereGeometry(rad, 12, 9);
      b.add(g, [leafM, leafM2, leafM3][(i + Math.floor(rr() * 3)) % 3], M(x + dx, dy, z + dz));
    });
  };
  /** weeping willow (ref 02): grooved trunk + layered canopy + drooping strands. */
  const willow = (x: number, z: number, h: number, seed: number, strands = 16) => {
    const rr = rng(Math.abs(Math.floor(seed)) % 200000 + 7);
    // trunk: tapered, grooved (two stacked cylinders, darker base)
    b.add(new THREE.CylinderGeometry(0.14 * h / 3.2, 0.22 * h / 3.2, 0.55 * h, 10), barkM, M(x, 0.27 * h, z));
    b.add(new THREE.CylinderGeometry(0.1 * h / 3.2, 0.14 * h / 3.2, 0.3 * h, 8), barkDarkM, M(x, 0.55 * h, z));
    // layered canopy: 5 overlapping lobes (not one ball)
    const lobes: [number, number, number, number][] = [
      [0, 0.78 * h, 0, 0.3 * h], [-0.2 * h, 0.7 * h, 0.1 * h, 0.22 * h],
      [0.2 * h, 0.72 * h, -0.08 * h, 0.21 * h], [-0.08 * h, 0.88 * h, -0.12 * h, 0.18 * h],
      [0.1 * h, 0.9 * h, 0.12 * h, 0.17 * h],
    ];
    lobes.forEach(([dx, dy, dz, rad], i) => {
      const g = new THREE.SphereGeometry(rad, 12, 9);
      b.add(g, i % 2 ? willowLeafM : leafM2, M(x + dx, dy, z + dz));
    });
    // drooping strands: TAPERED FLAT RIBBONS of leafy green (not thin
    // cylinders). v2 (PERBAIKAN v2): v1's thin cylinders (r 0.02) rendered as
    // BLACK straight lines — the ink pass outlines a thin cylinder into a
    // line, so the willow read as rain. Now each strand is a flattened
    // tapered ribbon (0.11 m wide, leaf-green) with 3 small leaf blobs along
    // it, so it reads as drooping leafy foliage in one still.
    for (let i = 0; i < strands; i++) {
      const a = (i / strands) * Math.PI * 2 + rr() * 0.4;
      const rad = 0.32 * h * (0.85 + rr() * 0.3);
      const sx = x + Math.cos(a) * rad, sz = z + Math.sin(a) * rad;
      const len = (0.42 + rr() * 0.18) * h;
      const top = 0.72 * h;
      const geo = new THREE.CylinderGeometry(0.055, 0.018, len, 6);
      geo.translate(0, -len / 2, 0);
      const tilt = 0.12 + rr() * 0.1;
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.sin(a) * tilt, 0, -Math.cos(a) * tilt));
      // flatten in z (local) so the strand reads as a wide flat ribbon
      const m4 = new THREE.Matrix4().compose(V(sx, top, sz), q, V(1, 1, 0.38));
      b.add(geo, i % 2 ? willowLeafM : leafM2, m4);
      // leaf blobs along the strand (flattened spheres, alternating greens)
      for (let j = 0; j < 3; j++) {
        const ly = top - len * (0.25 + j * 0.3);
        const lx = sx + Math.sin(a) * tilt * (top - ly) * 0.4;
        const lz = sz - Math.cos(a) * tilt * (top - ly) * 0.4;
        const lg = new THREE.SphereGeometry(0.07, 8, 6);
        b.add(lg, j % 2 ? leafM3 : willowLeafM,
          new THREE.Matrix4().compose(V(lx, ly, lz), new THREE.Quaternion(), V(1, 1.7, 0.45)));
      }
    }
  };
  const bush = (x: number, z: number, s: number) => {
    const g = new THREE.SphereGeometry(s, 10, 8);
    b.add(g, plantM, M(x, s * 0.55, z));
    const g2 = new THREE.SphereGeometry(s * 0.7, 10, 8);
    b.add(g2, plantM2, M(x + s * 0.4, s * 0.7, z + s * 0.2));
  };
  const rock = (x: number, z: number, s: number) => {
    const g = new THREE.SphereGeometry(s, 8, 6);
    b.add(g, rockM, new THREE.Matrix4().compose(V(x, s * 0.4, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, r() * 3, 0)), V(1.2, 0.7, 1)));
  };

  // ---- ground plane under all zones (no void strip between them) ----
  b.add(boxGeo(V(-30, -0.1, -30), V(30, -0.02, 40)), groundM);

  // ================= LIVING ROOM (x -10..10, z -8..12) =================
  b.add(boxGeo(V(-10, -0.02, -8), V(10, 0.02, 12), 4), woodFloorM);
  for (let i = 0; i < 8; i++) { // plank seams
    b.add(boxGeo(V(-10, 0.02, -7 + i * 2.4), V(10, 0.03, -6.9 + i * 2.4)), woodFloor2M);
  }
  // red rug + gold border under the coffee table
  b.add(boxGeo(V(-3.5, 0.02, -1), V(3.5, 0.05, 6)), rugM);
  b.add(boxGeo(V(-3.4, 0.05, -0.9), V(3.4, 0.06, -0.7)), rugGoldM);
  b.add(boxGeo(V(-3.4, 0.05, 5.7), V(3.4, 0.06, 5.9)), rugGoldM);
  b.add(boxGeo(V(-3.4, 0.05, -0.9), V(-3.2, 0.06, 5.9)), rugGoldM);
  b.add(boxGeo(V(3.2, 0.05, -0.9), V(3.4, 0.06, 5.9)), rugGoldM);
  // walls (h 5): north z=-8, west x=-10, east x=10, south z=12 (behind cameras)
  b.add(boxGeo(V(-10, 0, -8.3), V(10, 5, -8.0)), wallWarmM);
  b.add(boxGeo(V(-10.3, 0, -8), V(-10.0, 5, 12)), wallWarm2M);
  b.add(boxGeo(V(10.0, 0, -8), V(10.3, 5, 12)), wallWarm2M);
  b.add(boxGeo(V(-10, 0, 11.7), V(10, 5, 12.0)), wallWarm2M);
  // TV on the north wall (flat panel, dark screen with a faint glow)
  b.add(boxGeo(V(-1.1, 1.5, -7.95), V(1.1, 2.7, -7.88)), ironDarkM);
  b.add(boxGeo(V(-1.0, 1.6, -7.97), V(1.0, 2.6, -7.9)), tvGlowM);
  b.add(boxGeo(V(-0.2, 1.0, -7.9), V(0.2, 1.5, -7.85)), woodDarkM); // TV stand column
  // SOFA at (0,2.5) facing north — seat top at 0.52 (matches bodyBack "sit"):
  // base + backrest + arms + 2 seat cushions + 2 back cushions + 3 pillows
  b.add(boxGeo(V(-1.15, 0.2, 2.05), V(1.15, 0.45, 2.95)), sofaM); // base
  // LOW backrest (top 0.6, a lip just above the seat) — QA STILLS v1 (Video 94):
  // the 1.15 m backrest hid seated MARCUS from every south camera (only his
  // crown showed above it in the S1 hook still); a low lip lets his torso +
  // raised arm read while the sofa still reads as a sofa (arms kept at 0.95).
  b.add(boxGeo(V(-1.15, 0.45, 2.75), V(1.15, 0.6, 2.95)), sofaM); // backrest (low)
  b.add(boxGeo(V(-1.15, 0.45, 2.05), V(-0.95, 0.95, 2.95)), sofaDarkM); // left arm
  b.add(boxGeo(V(0.95, 0.45, 2.05), V(1.15, 0.95, 2.95)), sofaDarkM); // right arm
  b.add(boxGeo(V(-0.92, 0.45, 2.1), V(-0.02, 0.52, 2.72)), cushionM); // seat cushion L
  b.add(boxGeo(V(0.02, 0.45, 2.1), V(0.92, 0.52, 2.72)), cushionM); // seat cushion R
  // (no back cushions / upright pillows — they stood 1.05 m tall and hid
  // MARCUS the same way the tall backrest did; one flat pillow on the left
  // seat keeps the sofa comfy without blocking him)
  b.add(boxGeo(V(-0.85, 0.52, 2.15), V(-0.45, 0.62, 2.6)), pillow1M); // flat pillow (gold)
  for (const [lx, lz] of [[-1.05, 2.15], [1.05, 2.15], [-1.05, 2.85], [1.05, 2.85]] as const) {
    b.add(new THREE.CylinderGeometry(0.04, 0.04, 0.2, 6), woodDarkM, M(lx, 0.1, lz)); // sofa legs
  }
  // round wood coffee table at (0,0.5) + books + vase
  b.add(new THREE.CylinderGeometry(0.55, 0.55, 0.05, 18), woodM, M(0, 0.72, 0.5));
  b.add(new THREE.CylinderGeometry(0.04, 0.04, 0.7, 8), ironDarkM, M(0, 0.36, 0.5));
  b.add(new THREE.CylinderGeometry(0.25, 0.28, 0.03, 14), ironDarkM, M(0, 0.02, 0.5));
  b.add(boxGeo(V(-0.35, 0.75, 0.3), V(-0.05, 0.79, 0.65)), bookRedM); // book on table
  b.add(boxGeo(V(-0.02, 0.75, 0.35), V(0.28, 0.78, 0.6)), bookBlueM); // book on table
  b.add(new THREE.CylinderGeometry(0.07, 0.09, 0.22, 10), potM, M(0.35, 0.86, 0.35)); // vase
  // standing lamp (west) + table lamp (east side table) — warm light (ref 09)
  b.add(new THREE.CylinderGeometry(0.03, 0.03, 1.6, 8), ironDarkM, M(-3.5, 0.8, 0));
  b.add(new THREE.CylinderGeometry(0.2, 0.22, 0.03, 12), ironDarkM, M(-3.5, 0.02, 0));
  b.add(new THREE.ConeGeometry(0.32, 0.35, 12), shadeM, M(-3.5, 1.7, 0));
  b.add(new THREE.SphereGeometry(0.09, 10, 8), lampGlowM, M(-3.5, 1.58, 0));
  b.add(boxGeo(V(2.9, 0.55, 1.3), V(3.5, 0.6, 1.9)), woodDarkM); // side table top
  b.add(new THREE.CylinderGeometry(0.03, 0.03, 0.55, 8), woodDarkM, M(3.2, 0.28, 1.6));
  b.add(new THREE.CylinderGeometry(0.09, 0.11, 0.28, 10), paperM, M(3.2, 0.75, 1.6)); // lamp base
  b.add(new THREE.ConeGeometry(0.2, 0.26, 12), shadeM, M(3.2, 0.98, 1.6));
  b.add(new THREE.SphereGeometry(0.06, 8, 6), lampGlowM, M(3.2, 0.9, 1.6));
  // pendant lamp above the coffee table (the "fire" bulbs live here)
  b.add(new THREE.CylinderGeometry(0.015, 0.015, 0.9, 6), ironDarkM, M(0, 3.4, 0.5));
  b.add(new THREE.ConeGeometry(0.4, 0.32, 12), woodLightM, M(0, 2.95, 0.5));
  // bookshelf on the west wall + MANY colourful books
  b.add(boxGeo(V(-9.9, 0, -5.5), V(-9.5, 2.6, -2.5)), woodDarkM);
  for (const sy of [0.6, 1.2, 1.8, 2.4]) {
    b.add(boxGeo(V(-9.9, sy, -5.5), V(-9.55, sy + 0.05, -2.5)), woodM);
  }
  const bookCols = [bookRedM, bookBlueM, bookGreenM, bookGoldM, bookRedM, bookBlueM];
  for (let s = 0; s < 4; s++) {
    for (let i = 0; i < 9; i++) {
      const bx = -9.75, by = 0.65 + s * 0.6, bz = -5.3 + i * 0.32;
      b.add(boxGeo(V(bx - 0.08, by, bz), V(bx + 0.08, by + 0.42, bz + 0.22)), bookCols[(i + s) % 6]);
    }
  }
  // potted plants (corners + near the window)
  const plant = (x: number, z: number) => {
    b.add(new THREE.CylinderGeometry(0.22, 0.18, 0.4, 10), potM, M(x, 0.2, z));
    b.add(new THREE.SphereGeometry(0.42, 10, 8), plantM, M(x, 0.75, z));
    b.add(new THREE.SphereGeometry(0.32, 10, 8), plantM2, M(x + 0.15, 0.95, z + 0.1));
    b.add(new THREE.SphereGeometry(0.28, 10, 8), plantM, M(x - 0.14, 0.92, z - 0.08));
  };
  plant(-8.5, -6.5); plant(8.5, -6.5); plant(-8.5, 10.5); plant(8.8, 4.5);
  // east window (warm light) + curtains
  b.add(boxGeo(V(9.95, 1.4, -0.5), V(10.02, 3.4, 2.5)), lampGlowM);
  b.add(boxGeo(V(9.92, 1.3, -0.6), V(10.05, 1.45, 2.6)), woodDarkM);
  b.add(boxGeo(V(9.92, 3.3, -0.6), V(10.05, 3.45, 2.6)), woodDarkM);
  b.add(boxGeo(V(9.92, 1.3, 0.9), V(10.05, 3.45, 1.05)), woodDarkM);
  b.add(boxGeo(V(9.9, 1.2, -0.9), V(9.98, 3.6, -0.6)), wallWarm2M); // curtain L
  b.add(boxGeo(V(9.9, 1.2, 2.6), V(9.98, 3.6, 2.9)), wallWarm2M); // curtain R
  // paintings on the north wall + wall clock
  b.add(boxGeo(V(-4.2, 1.9, -7.95), V(-2.8, 3.0, -7.88)), woodDarkM);
  b.add(boxGeo(V(-4.1, 2.0, -7.97), V(-2.9, 2.9, -7.9)), plantM2);
  b.add(boxGeo(V(2.8, 1.9, -7.95), V(4.2, 3.0, -7.88)), woodDarkM);
  b.add(boxGeo(V(2.9, 2.0, -7.97), V(4.1, 2.9, -7.9)), bookBlueM);
  b.add(new THREE.CylinderGeometry(0.3, 0.3, 0.05, 20), clockM,
    new THREE.Matrix4().makeRotationX(Math.PI / 2).setPosition(5.8, 2.8, -7.9));
  b.add(boxGeo(V(5.78, 2.78, -7.93), V(5.82, 2.92, -7.87)), ironDarkM); // minute hand
  b.add(boxGeo(V(5.72, 2.8, -7.93), V(5.82, 2.82, -7.87)), ironDarkM); // hour hand

  // ================= PHARMACY (shares the living-room north wall) =================
  // white console counter at (0,-4) — TV console in living-room shots,
  // pharmacy counter in S8 (AMARA stands behind it at (0,-5)).
  b.add(boxGeo(V(-1.6, 0, -4.3), V(1.6, 0.95, -3.7)), counterM);
  b.add(boxGeo(V(-1.65, 0.95, -4.35), V(1.65, 1.0, -3.65)), counterWoodM);
  b.add(boxGeo(V(-1.5, 0.1, -3.68), V(-0.6, 0.45, -3.66)), woodLightM); // drawer fronts
  b.add(boxGeo(V(0.6, 0.1, -3.68), V(1.5, 0.45, -3.66)), woodLightM);
  // upper drawer row + handles — QA STILLS v1: the counter front read as one
  // big blank slab in the S8 still (only the lower drawers showed).
  b.add(boxGeo(V(-1.5, 0.55, -3.68), V(-0.6, 0.88, -3.66)), woodLightM);
  b.add(boxGeo(V(0.6, 0.55, -3.68), V(1.5, 0.88, -3.66)), woodLightM);
  for (const hx of [-1.05, 1.05]) {
    b.add(boxGeo(V(hx - 0.12, 0.32, -3.72), V(hx + 0.12, 0.36, -3.68)), ironDarkM); // handle (lower)
    b.add(boxGeo(V(hx - 0.12, 0.78, -3.72), V(hx + 0.12, 0.82, -3.68)), ironDarkM); // handle (upper)
  }
  // pill bottles on the counter (small, colourful)
  for (let i = 0; i < 5; i++) {
    // offset so no bottle sits dead-centre in front of AMARA's face — QA STILLS
    // v2: the x -0.1 bottle hid her mouth while she talked.
    const bx = -1.45 + i * 0.55;
    const bm = [medRedM, medBlueM, medGreenM, medYellowM, medOrangeM][i];
    b.add(new THREE.CylinderGeometry(0.07, 0.07, 0.22, 10), bm, M(bx, 1.11, -4.0));
    b.add(new THREE.CylinderGeometry(0.05, 0.05, 0.05, 8), paperM, M(bx, 1.24, -4.0));
  }
  // colourful medicine shelves on the north wall (x -3..3, y 1.8 + 2.5)
  const medCols = [medRedM, medBlueM, medGreenM, medYellowM, medOrangeM, medPurpleM];
  for (const sy of [1.8, 2.5]) {
    b.add(boxGeo(V(-3.2, sy, -7.9), V(3.2, sy + 0.06, -7.7)), woodDarkM);
    for (let i = 0; i < 12; i++) {
      const bx = -3.0 + i * 0.52, bh = 0.3 + (i % 3) * 0.08;
      b.add(boxGeo(V(bx, sy + 0.06, -7.88), V(bx + 0.4, sy + 0.06 + bh, -7.72)), medCols[(i + (sy > 2 ? 3 : 0)) % 6]);
    }
  }
  // east-wall medicine shelf
  b.add(boxGeo(V(9.85, 1.8, -4), V(9.98, 1.86, 0)), woodDarkM);
  for (let i = 0; i < 7; i++) {
    const bz = -3.7 + i * 0.55;
    b.add(boxGeo(V(9.86, 1.86, bz), V(9.96, 2.2, bz + 0.4)), medCols[i % 6]);
  }
  // green cross (pharmacy sign) on the north wall
  b.add(boxGeo(V(4.45, 2.9, -7.95), V(5.05, 3.7, -7.88)), crossM);
  b.add(boxGeo(V(4.65, 2.7, -7.95), V(4.85, 3.9, -7.88)), crossM);

  // ================= WILLOW GROVE 1763 (x 14..26, z -8..6) =================
  b.add(boxGeo(V(14, -0.02, -8), V(26, 0.02, 6), 4), grassM);
  b.add(boxGeo(V(14, 0.02, -8), V(26, 0.04, 6), 4), grassDarkM);
  // dirt path from the south to STONE's table (v2: moved west with STONE)
  b.add(boxGeo(V(16.5, 0.04, 0.5), V(18.5, 0.06, 5.5)), dirtM);
  // pond (x 16..24, z -6..-2) + reeds + lily pads
  b.add(boxGeo(V(16, 0.04, -6), V(24, 0.06, -2)), pondM);
  b.add(boxGeo(V(17, 0.06, -5), V(23, 0.07, -3)), pondLightM);
  for (const [rx, rz] of [[16.3, -5.5], [23.7, -2.5], [17, -2.3], [23, -5.6]] as const) {
    for (let i = 0; i < 3; i++) {
      b.add(new THREE.ConeGeometry(0.03, 0.7 + i * 0.15, 5), reedM, M(rx + i * 0.12, 0.4, rz + (i % 2) * 0.15));
    }
  }
  b.add(new THREE.CylinderGeometry(0.35, 0.35, 0.02, 10), plantM, M(18, 0.08, -4));
  b.add(new THREE.CylinderGeometry(0.28, 0.28, 0.02, 10), plantM2, M(22, 0.08, -3.5));
  // HERO willow at (20,-2) + 6 more willows + layered trees + bushes
  willow(20, -2, 4.2, 11, 18);
  willow(15, -6, 3.2, 21, 10);
  willow(24, -6, 3.0, 22, 10);
  willow(15.5, 5, 3.4, 23, 10);
  willow(24.5, 4.5, 3.1, 24, 10);
  willow(16.5, -7.5, 2.8, 25, 8);
  willow(23, -7.5, 2.9, 26, 8);
  treeLayered(15, 2, 3.0, 31);
  treeLayered(25, -1, 3.4, 32);
  treeLayered(18, 5.5, 2.6, 33);
  treeLayered(22.5, -7, 3.0, 34);
  bush(16, -1, 0.6); bush(24, 0, 0.55); bush(15.2, 3, 0.5); bush(24.8, 2, 0.6); bush(18.5, -7, 0.5); bush(21.5, 5.2, 0.55);
  // grass blades MANY (deterministic scatter, avoiding the pond + path)
  for (let i = 0; i < 70; i++) {
    const gx = 14.5 + r() * 11, gz = -7.5 + r() * 13;
    if (gx > 16 && gx < 24 && gz > -6 && gz < -2) continue; // pond
    if (gx > 16.5 && gx < 18.5 && gz > 0.5 && gz < 5.5) continue; // path
    grassTuft(gx, gz, 1000 + i);
  }
  // rocks near the pond
  rock(16.2, -2.2, 0.3); rock(23.8, -5.8, 0.35); rock(17.5, -6.2, 0.25); rock(24.2, -2.4, 0.3);
  rock(15.8, 1.5, 0.28); rock(24.5, 5.5, 0.32); rock(19, 5.8, 0.25);
  // cottage (house helper) + fence along the south edge
  house(b, 23.5, 4.8, 0.3, 4, 3.5, 3, 1);
  for (let i = 0; i < 10; i++) {
    const fx = 15 + i * 1.1;
    b.add(boxGeo(V(fx - 0.05, 0, 5.6), V(fx + 0.05, 0.9, 5.7)), woodM);
  }
  b.add(boxGeo(V(15, 0.5, 5.6), V(25, 0.58, 5.7)), woodDarkM);
  b.add(boxGeo(V(15, 0.25, 5.6), V(25, 0.32, 5.7)), woodDarkM);
  // STONE's wooden chair + small writing table (17,0.2) + letter + ink.
  // v2 (PERBAIKAN v2): STONE sits NORTH of the desk, facing SOUTH toward the
  // camera — the desk (with the letter + ink) sits between him and the lens,
  // so the "write" prop (quill in his reaching hand) reads as writing on the
  // letter. v1 had him SOUTH of the desk, back to it. The whole setup also
  // moved west (x 20 -> 17) so the chair sits OUTSIDE the stomach chamber
  // (S12) — v1's chair at (20,1.5) stood inside the chamber and read as a
  // "chair" blocking the middle COX machine in S12.
  b.add(boxGeo(V(17.2, 0.45, 0.0), V(17.8, 0.5, 0.4)), woodM); // chair seat
  b.add(boxGeo(V(17.2, 0.5, -0.05), V(17.8, 1.2, 0.02)), woodM); // chair back (north side)
  for (const [lx, lz] of [[17.25, 0.05], [17.75, 0.05], [17.25, 0.35], [17.75, 0.35]] as const) {
    b.add(new THREE.CylinderGeometry(0.03, 0.03, 0.45, 6), woodDarkM, M(lx, 0.22, lz));
  }
  b.add(boxGeo(V(17.0, 0.7, 0.5), V(18.0, 0.76, 1.0)), woodLightM); // writing table top
  for (const [lx, lz] of [[17.05, 0.55], [17.95, 0.55], [17.05, 0.95], [17.95, 0.95]] as const) {
    b.add(new THREE.CylinderGeometry(0.03, 0.03, 0.7, 6), woodDarkM, M(lx, 0.35, lz));
  }
  b.add(boxGeo(V(17.25, 0.76, 0.65), V(17.75, 0.78, 0.95)), paperM); // the letter
  b.add(new THREE.CylinderGeometry(0.05, 0.06, 0.12, 8), ironDarkM, M(17.9, 0.82, 0.6)); // ink bottle

  // ================= BAYER LAB 1899 (x -26..-14, z -8..6) =================
  b.add(boxGeo(V(-26, -0.02, -8), V(-14, 0.02, 6), 4), labFloorM);
  b.add(boxGeo(V(-26, 0, -8.3), V(-14, 4, -8.0)), labWallM);
  b.add(boxGeo(V(-26.3, 0, -8), V(-26.0, 4, 6)), labWall2M);
  b.add(boxGeo(V(-14.3, 0, -8), V(-14.0, 4, 6)), labWall2M);
  b.add(boxGeo(V(-26, 0, 5.7), V(-14, 4, 6.0)), labWallM);
  // long lab bench (x -22..-16, z -3.5..-2.5, top y 0.9)
  b.add(boxGeo(V(-22, 0.85, -3.5), V(-16, 0.92, -2.5)), benchM);
  for (const [lx, lz] of [[-21.8, -3.3], [-16.2, -3.3], [-21.8, -2.7], [-16.2, -2.7]] as const) {
    b.add(boxGeo(V(lx - 0.06, 0, lz - 0.06), V(lx + 0.06, 0.85, lz + 0.06)), woodDarkM);
  }
  // HERO ASPIRIN BOTTLE at (-19,-3.5) on the bench (ref 03): short squat
  // glass bottle + cork + white powder; label is an Fx card (cast.ts).
  b.add(new THREE.CylinderGeometry(0.16, 0.17, 0.5, 14), glassM, M(-19, 1.17, -3.5));
  b.add(new THREE.CylinderGeometry(0.14, 0.14, 0.3, 12), powderM, M(-19, 1.07, -3.5));
  b.add(new THREE.CylinderGeometry(0.09, 0.12, 0.15, 12), glassM, M(-19, 1.5, -3.5));
  b.add(new THREE.CylinderGeometry(0.1, 0.1, 0.12, 10), corkM, M(-19, 1.62, -3.5));
  // test-tube rack + 5 tubes with coloured liquids
  b.add(boxGeo(V(-21.6, 0.92, -3.3), V(-20.6, 0.98, -2.9)), woodDarkM);
  const liquids = [liquidBlueM, liquidRedM, liquidGreenM, liquidBlueM, liquidRedM];
  for (let i = 0; i < 5; i++) {
    const tx = -21.45 + i * 0.2;
    b.add(new THREE.CylinderGeometry(0.035, 0.035, 0.3, 8), bottleClearM, M(tx, 1.12, -3.1));
    b.add(new THREE.CylinderGeometry(0.03, 0.03, 0.14, 8), liquids[i], M(tx, 1.02, -3.1));
  }
  // glass bottles on the bench + candle
  for (let i = 0; i < 6; i++) {
    const bx = -17.8 + i * 0.5;
    const bm = i % 3 === 0 ? bottleGreenM : i % 3 === 1 ? bottleAmberM : bottleClearM;
    b.add(new THREE.CylinderGeometry(0.08, 0.08, 0.34, 10), bm, M(bx, 1.09, -3.2));
    b.add(new THREE.CylinderGeometry(0.03, 0.04, 0.1, 6), corkM, M(bx, 1.3, -3.2));
  }
  b.add(new THREE.CylinderGeometry(0.05, 0.06, 0.22, 10), candleM, M(-17.2, 1.03, -2.8));
  b.add(new THREE.SphereGeometry(0.045, 8, 6), flameM, M(-17.2, 1.18, -2.8));
  // bottle shelf on the north wall (MANY bottles)
  for (const sy of [1.8, 2.5]) {
    b.add(boxGeo(V(-23.5, sy, -7.9), V(-15.5, sy + 0.06, -7.7)), woodDarkM);
    for (let i = 0; i < 10; i++) {
      const bx = -23.2 + i * 0.75;
      const bm = i % 3 === 0 ? bottleGreenM : i % 3 === 1 ? bottleAmberM : bottleClearM;
      b.add(new THREE.CylinderGeometry(0.09, 0.09, 0.36, 10), bm, M(bx, sy + 0.24, -7.8));
    }
  }
  // wall chart (coloured chart, no text) + mortar + pestle on the bench
  b.add(boxGeo(V(-24.5, 1.6, -7.98), V(-22.5, 3.0, -7.9)), paperM);
  b.add(boxGeo(V(-24.3, 1.9, -8.0), V(-23.3, 2.8, -7.92)), liquidBlueM);
  b.add(boxGeo(V(-23.2, 2.2, -8.0), V(-22.7, 2.7, -7.92)), liquidRedM);
  b.add(new THREE.CylinderGeometry(0.09, 0.06, 0.1, 10), rockM, M(-16.5, 0.97, -3.0));
  b.add(new THREE.CylinderGeometry(0.02, 0.02, 0.22, 6), woodDarkM,
    new THREE.Matrix4().makeRotationZ(0.6).setPosition(-16.5, 1.05, -3.0));

  // ================= BLOODSTREAM (x -26..-14, z 12..24) — group, S5 only =================
  const bloodGroup = new THREE.Group();
  {
    const bb = new Batch();
    // vessel tunnel: radius 3.4, length 16 along z, centre (-20, 1.6, 18).
    // v2 (PERBAIKAN v2): v1 was 12 long (z 12..24) — the tracking camera
    // (pill z + 3.0) started at z 25.4, OUTSIDE the tunnel, so the walls
    // (BackSide) vanished and the grey lab wall + night sky leaked through
    // the mouth. Now the tunnel spans z 10..26 and the camera stays inside
    // it for the whole shot.
    const tunnel = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.4, 16, 24, 1, true), vesselM);
    tunnel.rotation.x = Math.PI / 2;
    tunnel.position.set(-20, 1.6, 18);
    bloodGroup.add(tunnel);
    // wall ridges (torus rings inside the tunnel)
    for (const rz of [13, 18, 21.5, 24.5]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(3.35, 0.14, 8, 28), vesselDarkM);
      ring.position.set(-20, 1.6, rz);
      bloodGroup.add(ring);
    }
    // dark red backdrop capping the north mouth (z 9.9) — v2: v1's open
    // mouth showed the grey lab wall + a blue sky blob behind the pill.
    // Now the mouth reads as a dark vessel wall with a small bright light.
    // v2r2: v2's cap (r 3.4, BackSide vesselDarkM) was CULLED from the
    // camera side, so the grey lab still showed through as a band AND the
    // sky showed over the tunnel rim as a blue blob. Now: FrontSide
    // mouthCapM, r 5.5 (tall enough to block the sky over the rim).
    const mouthCap = new THREE.Mesh(new THREE.CircleGeometry(5.5, 28), mouthCapM);
    mouthCap.position.set(-20, 1.6, 9.9);
    bloodGroup.add(mouthCap);
    // bright light at the north end (emissive disc — bloom glows).
    // v2: r 1.6 -> 0.9, emissive 2.4 -> 1.5 — v1's disc bloomed into a giant
    // white ball that swallowed the pill (f540/f600/f630).
    // v2r2: r 0.9 -> 0.8, emissive 1.5 -> 1.0 — v2's disc still read as a
    // big glowing ball behind the capsule.
    const end = new THREE.Mesh(new THREE.CircleGeometry(0.8, 24), lightEndM);
    end.position.set(-20, 1.6, 10.1);
    bloodGroup.add(end);
    // red blood cells (biconcave discs, MANY) floating in the tunnel
    const rr = rng(95);
    for (let i = 0; i < 44; i++) {
      const cx = -22.6 + rr() * 5.2, cy = 0.3 + rr() * 2.9, cz = 11 + rr() * 14;
      const cell = new THREE.Mesh(new THREE.SphereGeometry(0.35, 12, 8), i % 3 === 0 ? cellDarkM : cellM);
      cell.scale.set(1, 0.32, 1);
      cell.position.set(cx, cy, cz);
      cell.rotation.set(rr() * 0.6 - 0.3, rr() * Math.PI * 2, rr() * 0.6 - 0.3);
      bloodGroup.add(cell);
    }
    void bb;
  }
  bloodGroup.visible = false;
  root.add(bloodGroup);

  // ================= TISSUE FACTORY (x 14..26, z 12..24) =================
  b.add(boxGeo(V(14, -0.02, 12), V(26, 0.02, 24), 4), factoryFloorM);
  b.add(boxGeo(V(14, 0, 11.7), V(26, 5, 12.0)), factoryWallM);
  b.add(boxGeo(V(13.7, 0, 12), V(14.0, 5, 24)), factoryWallM);
  b.add(boxGeo(V(25.7, 0, 12), V(26.0, 5, 24)), factoryWallM);
  b.add(boxGeo(V(14, 0, 23.7), V(26, 5, 24.0)), factoryWallM);
  // 4 COX machines in a row — the gear Fx cards hang IN FRONT at z 17.6
  // (cast.ts gearFx); the 3D discs at z 16.7 are backing plates only.
  // QA STILLS v1: cards at z 16.62 were hidden behind the discs (south is
  // +z toward the camera, so "in front" = LARGER z).
  const coxX = [17, 19.5, 22, 24.5];
  for (const mx of coxX) {
    b.add(boxGeo(V(mx - 0.5, 0, 16.8), V(mx + 0.5, 1.1, 17.5)), machineM); // base
    b.add(boxGeo(V(mx - 0.55, 1.1, 16.75), V(mx + 0.55, 1.25, 17.55)), machineDarkM); // top plate
    b.add(new THREE.CylinderGeometry(0.48, 0.48, 0.06, 20), machineDarkM,
      new THREE.Matrix4().makeRotationX(Math.PI / 2).setPosition(mx, 1.55, 16.7)); // gear backing disc
    // stamp piston WEST of the gear (mx-0.62) — QA STILLS v1: the gear Fx card
    // now hangs in front (z 17.6) and would hide a centred piston behind it.
    b.add(boxGeo(V(mx - 0.74, 1.25, 16.9), V(mx - 0.50, 1.95, 17.3)), steelM); // stamp piston
    b.add(new THREE.CylinderGeometry(0.28, 0.4, 0.35, 10), machineDarkM, M(mx, 2.1, 17.1)); // hopper
    b.add(boxGeo(V(mx - 0.4, 0, 17.5), V(mx + 0.4, 0.35, 17.9)), machineDarkM); // plinth
  }
  // conveyor belt (dark, with rollers) in front of the machines
  b.add(boxGeo(V(16, 0.35, 18.6), V(25.5, 0.45, 19.2)), beltM);
  for (let i = 0; i < 9; i++) {
    b.add(new THREE.CylinderGeometry(0.06, 0.06, 0.6, 8), steelM,
      new THREE.Matrix4().makeRotationX(Math.PI / 2).setPosition(16.5 + i * 1.05, 0.42, 18.9));
  }
  for (const lx of [16.2, 20.7, 25.3]) {
    b.add(boxGeo(V(lx - 0.05, 0, 18.7), V(lx + 0.05, 0.35, 19.1)), ironDarkM);
  }
  // red prostaglandin sirens (MANY) along the belt + on the machines
  for (let i = 0; i < 8; i++) {
    const sx = 16.8 + i * 1.15;
    b.add(new THREE.CylinderGeometry(0.03, 0.03, 0.3, 6), ironDarkM, M(sx, 0.6, 18.9));
    b.add(new THREE.SphereGeometry(0.09, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2), i % 2 ? sirenM : sirenDimM, M(sx, 0.75, 18.9));
  }
  for (const mx of coxX) {
    // EAST of the gear (mx+0.62, z 17.0) — QA STILLS v1: the gear Fx card in
    // front (z 17.6) would hide a siren at mx+0.42 behind it.
    b.add(new THREE.CylinderGeometry(0.03, 0.03, 0.25, 6), ironDarkM, M(mx + 0.62, 1.35, 17.0));
    b.add(new THREE.SphereGeometry(0.08, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2), sirenM, M(mx + 0.62, 1.48, 17.0));
  }

  // ================= MIND SPACE (dark room inside the lab) — group, S10-S11 only =================
  const mindGroup = new THREE.Group();
  {
    const mb = new Batch();
    // dark floor overlay + dark backdrop plane at z -0.5 (hides the lab bench)
    mb.add(boxGeo(V(-26, 0.02, -0.5), V(-14, 0.05, 6)), mindFloorM);
    mb.add(boxGeo(V(-25.5, 0, -0.6), V(-14.5, 6, -0.5)), mindWallM);
    // side dark panels (hide the lab side walls at the frame edges)
    mb.add(boxGeo(V(-25.9, 0, -0.5), V(-25.8, 6, 6)), mindWallM);
    mb.add(boxGeo(V(-14.2, 0, -0.5), V(-14.1, 6, 6)), mindWallM);
    // brain pedestal at (-20,1.0) + glowing floor ring — v2r2: v2's pedestal
    // (r 0.85, h 1.0, near-black #232a48) filled the bottom 45% of the S10
    // frame as a black slab and hid the drawn brainstem/cerebellum. Now
    // slimmer (r 0.55), shorter (top y 0.96 meets the smaller brain card's
    // bottom edge) and lighter (#3a4260) so it reads as a display stand.
    mb.add(new THREE.CylinderGeometry(0.45, 0.55, 0.9, 16), pedestalM, M(-20, 0.45, 1.0));
    mb.add(new THREE.CylinderGeometry(0.5, 0.5, 0.08, 16), pedestalM, M(-20, 0.92, 1.0));
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.05, 8, 32), ringGlowM);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(-20, 0.08, 1.0);
    mindGroup.add(ring);
    mb.build(mindGroup);
  }
  mindGroup.visible = false;
  root.add(mindGroup);

  // ================= STOMACH INTERIOR (pink chamber) — group, S12 only =================
  const stomachGroup = new THREE.Group();
  {
    // big pink chamber centred (20,0.5,5), radius 4.5 — the willow/cottage
    // sit OUTSIDE it (willow at z -2, cottage at (23.5,4.8) is 3.5 m off
    // centre in x but the camera looks north, so it stays out of frame).
    const chamber = new THREE.Mesh(new THREE.SphereGeometry(4.5, 28, 20), stomachM);
    chamber.position.set(20, 0.5, 5);
    stomachGroup.add(chamber);
    // rugae folds: 3 rings inside the chamber (at the wall) + 2 smaller
    // rings near the north pole (r 1.5 @ z 0.85, r 2.2 @ z 1.5) — v2: the big
    // rings sit at the frame edges and never read as folds; the small rings
    // arch OVER the shield/machines and read as stomach folds in one still.
    // FrontSide material so the tubes read solid from inside the chamber.
    for (const rz of [1.5, 3, 4.5]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.28, 8, 28), rugaeM);
      ring.position.set(20, 0.5, rz);
      stomachGroup.add(ring);
    }
    for (const [rr2, rz2, tb] of [[1.5, 0.85, 0.16], [2.2, 1.5, 0.18]] as const) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(rr2, tb, 8, 28), rugaeFrontM);
      ring.position.set(20, 0.5, rz2);
      stomachGroup.add(ring);
    }
    // pink stomach FLOOR (v2): a flat disc at y 0.55, r 4.45 — it meets the
    // chamber wall at the equator and covers the grove dirt path (orange) +
    // grass tufts (tops ≤ 0.5) + rocks inside the chamber, so the S12 floor
    // reads pink, not orange grove ground. The S12 machines sit ON it.
    const stomachFloor = new THREE.Mesh(new THREE.CircleGeometry(4.45, 32), stomachFloorM);
    stomachFloor.rotation.x = -Math.PI / 2;
    stomachFloor.position.set(20, 0.55, 5);
    stomachGroup.add(stomachFloor);
    // floor folds (v2r2): v2's floor was a flat pink disc — the bottom 40%
    // of the S12 frame was empty pink. Three low darker-pink ridges in the
    // foreground break it up so it reads as stomach wall, not blank floor.
    // v2r3: v2r2's centre fold (20, 2.6) read as a giant RED PILL at the
    // bottom of the frame. Now two SMALL flat ridges at the bottom corners
    // only — they break up the floor without competing with the white pill.
    for (const [fx, fz, fs] of [[19.65, 3.1, 1.0], [20.35, 3.1, 1.0]] as const) {
      const fold = new THREE.Mesh(new THREE.SphereGeometry(0.25, 12, 8), rugaeFrontM);
      fold.scale.set(fs, 0.2, 0.5);
      fold.position.set(fx, 0.58, fz);
      stomachGroup.add(fold);
    }
    // small COX machines guarding the wall (3, at z 1.2) — v2: bases lowered
    // to sit ON the pink floor (centre y 0.8, spans 0.55..1.05), widened to
    // 0.65, + a top plate and a side piston each so they read as MACHINES
    // (box + gear), not furniture. The gear Fx cards hang on the south face
    // at z 1.47 (cast.ts).
    // v2r2: v2's side machines at x 18/22 sat OUTSIDE the 2.1 m S12 frame, so
    // only the middle gear ever showed. Now x 19.3/20.0/20.7 — all three fit.
    for (const mx of [19.3, 20, 20.7]) {
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.5, 0.45), machineM);
      base.position.set(mx, 0.8, 1.2);
      stomachGroup.add(base);
      const plate = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.06, 0.5), machineDarkM);
      plate.position.set(mx, 1.08, 1.2);
      stomachGroup.add(plate);
      const piston = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.5, 0.12), steelM);
      piston.position.set(mx - 0.42, 0.85, 1.25);
      stomachGroup.add(piston);
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.06, 14), machineDarkM);
      disc.rotation.x = Math.PI / 2;
      disc.position.set(mx, 1.05, 1.42); // south face — QA STILLS v1: z 1.0 was the hidden north face (camera is south)
      stomachGroup.add(disc);
    }
  }
  stomachGroup.visible = false;
  root.add(stomachGroup);

  // ---- warm lamp bulbs (world.ts "fire" interface: this video's warm light
  // is the living-room lamps, not a campfire). Positioned at the pendant
  // lamp (0,2.85,0.5), the standing lamp (-3.5,1.58,0) and the table lamp
  // (3.2,0.9,1.6); world.ts moves the point light to the pendant and scales
  // intensity by neonAt(f). ----
  const fire = new THREE.Group();
  fire.visible = false;
  root.add(fire);
  const flameGeo = new THREE.SphereGeometry(0.09, 10, 8);
  const flameMat = new THREE.MeshBasicMaterial({ color: "#ffcf7a" });
  const flames: THREE.Mesh[] = [];
  for (const [fx, fy, fz] of [[0, 2.85, 0.5], [-3.5, 1.58, 0], [3.2, 0.9, 1.6]] as const) {
    const flm = new THREE.Mesh(flameGeo, flameMat);
    flm.position.set(fx, fy, fz);
    flm.layers.set(0);
    fire.add(flm);
    flames.push(flm);
  }
  const embers = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.05, 10),
    new THREE.MeshBasicMaterial({ color: "#ff7a1a" }));
  embers.position.set(0, 2.8, 0.5);
  embers.layers.set(0);
  fire.add(embers);

  b.build(root);
  return { fire, flames, embers, grassMats: [], bloodGroup, stomachGroup, mindGroup };
};
export const buildScientist = buildPainkillers;
export const buildRandomNumbers = buildPainkillers;
