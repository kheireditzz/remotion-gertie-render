// Static scenery for Video 96 — "This Knight Found the Ultimate Loophole".
// ONE tiltyard at Westminster 1511 (cameras never leave it, hard cuts only):
// - TILTYARD (x -16..16, z -8..12): grass field + two dirt lists (south
//   z 0.6..2.4, north z -2.4..-0.6); the TILT barrier runs EAST-WEST along
//   z=0 (x -14..14, wooden fence ~1.2 m); ALDRED rides the SOUTH list
//   (z=+1.5) heading EAST, the CHAMPION the NORTH list (z=-1.5) heading WEST.
// - STANDS north (z -9..-12) + south (z 8..11): 3-tier wooden benches, FULL
//   of spectators (cast places 12 crowd members at z=-10 / z=9).
// - QUEEN PAVILION at (0,-10): striped canopy + throne (the QUEEN sits here).
// - HERALD PODIUM + SCOREBOARD TABLE at (0,-6): wooden table (the scoreFx
//   card hangs on it) + 2 torches flanking it (the "fire" interface).
// - CASTLE BACKDROP far north (0,-28): stone walls + 2 towers + flags
//   (Westminster, 1511 — ref westminster-roll.jpg, castle.jpg).
// - WORKSHOP BENCH at (12,5): wood bench + 3 spare lances leaning + saw.
// - GOALPOST PITCH at (-16,14): small green pitch with white line markings
//   (the goal itself is the goalFx card, S12).
// - TENTS (4, striped cones) + FLAG POLES with pennants along the field
//   edges; TREES (~14 round-canopy, es-puter style) + BUSHES + ROCKS around
//   the field; ~150 real GRASS BLADE tufts (blades, not cones — HARUS BANYAK).
// - TWO HORSES (3D, horseGroup adapted from burglar-furniture-easy):
//   ALDRED's brown horse (red caparison) + the CHAMPION's black horse (blue
//   caparison); leg pivots exposed via userData for the gallop in world.ts.
// Refs: joust-shatter-*.jpg, frogmouth-helm.jpg, horse-side.jpg,
// westminster-roll.jpg, herald-trumpet.jpg, sawing-wood.jpg, goalpost.jpg,
// castle.jpg, lance.jpg (see REFERENCES.md).
// Anti-flicker: floor planes sit 0.05-0.1 m apart, never coplanar.
// Camera safety: no tall prop within 5 m of any camera path (cameras stay
// south of their subjects, looking north — the castle is at z=-28, the
// stands' back is at z=-12).
import * as THREE from "three";
import { Batch, V, lam, boxGeo, Kit, Ray } from "./build";
import { rng, ctex } from "./paint";
import { NOINK } from "./ink";
import { WORKSHOP_POS, SCORE_POS, QUEEN_HOME, GOAL_POS, CASTLE_POS, TILT_X0, TILT_X1 } from "./story";

export type SlotSet = {
  fire: THREE.Group; flames: THREE.Mesh[]; embers: THREE.Mesh;
  grassMats: THREE.MeshLambertMaterial[];
  horses: { aldred: THREE.Group; champ: THREE.Group };
};
export type ScientistSet = SlotSet;
export type RandomSet = SlotSet;
const M = (x: number, y: number, z: number, ry = 0) =>
  new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z);
const T = (x: number, y: number, z: number) => new THREE.Matrix4().makeTranslation(x, y, z);

/** caparison cloth texture: solid colour + gold border + a gold diamond. */
const caparisonTex = (key: string, col: string) => ctex(key, 256, 160, (g) => {
  g.fillStyle = col; g.fillRect(0, 0, 256, 160);
  g.strokeStyle = "#e8c45a"; g.lineWidth = 10; g.strokeRect(8, 8, 240, 144);
  g.fillStyle = "#e8c45a";
  g.beginPath(); g.moveTo(128, 40); g.lineTo(168, 80); g.lineTo(128, 120); g.lineTo(88, 80); g.closePath(); g.fill();
});

/** a tube between two points (reins / ropes). */
const tubeBetween = (a: [number, number, number], b: [number, number, number], r: number, mat: THREE.Material) => {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
  const d = vb.clone().sub(va), len = d.length();
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 6), mat);
  m.position.copy(va).addScaledVector(d, 0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return m;
};

/** HORSE (adapted from burglar-furniture-easy/build.ts horseGroup):
 *  barrel body (3 spheres) + thick 45° neck + long head + muzzle + ears +
 *  2-segment legs with pivots + hooves + tail + mane + MEDIEVAL saddle
 *  (high cantle + pommel, NO western horn) + caparison cloth + stirrups
 *  (tread y=1.02) + reins to the rider's hand. Faces +x (head at +x).
 *  userData: { legFL, legFR, legBL, legBR, tailPivot, neck, head }. */
export const horseGroup = (label: string, coat: string, caparisonCol: string): THREE.Group => {
  const g = new THREE.Group();
  const coatM = lam("klHorse" + coat, () => ({ color: coat }));
  const darkM = lam("klHorseDark", () => ({ color: "#2a2018" }));
  const leatherM = lam("klHorseLeather", () => ({ color: "#5a3b22" }));
  const steelM = lam("klHorseSteel", () => ({ color: "#8a8a96" }));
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
  const legFL = mkLeg(0.70, 1.00, 0.17, 0.085, 0.055, 0.50, 0.42);
  const legFR = mkLeg(0.70, 1.00, -0.17, 0.085, 0.055, 0.50, 0.42);
  const legBL = mkLeg(-0.70, 1.02, 0.17, 0.13, 0.06, 0.48, 0.44);
  const legBR = mkLeg(-0.70, 1.02, -0.17, 0.13, 0.06, 0.48, 0.44);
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
  // ---- caparison (medieval cloth over the barrel, sticks out past the saddle) ----
  const caparison = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.06, 1.0),
    new THREE.MeshLambertMaterial({ map: caparisonTex("cap" + label, caparisonCol) }));
  caparison.position.set(0.0, 1.30, 0); g.add(caparison);
  // cloth skirt hanging down both flanks — SMALLER (QA stills v1: the
  // 1.5x0.75 m skirt read as a giant red wall in every close shot and
  // buried the rider; now 1.15x0.55, bottom y 0.75, legs + barrel show).
  for (const s of [-1, 1] as const) {
    const skirt = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.55),
      new THREE.MeshLambertMaterial({ map: caparisonTex("capSk" + label + s, caparisonCol), side: THREE.DoubleSide }));
    skirt.position.set(0.0, 1.02, s * 0.42);
    if (s < 0) skirt.rotation.y = Math.PI;
    g.add(skirt);
  }
  // ---- MEDIEVAL saddle: high cantle + pommel, NO western horn ----
  const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.10, 0.48), leatherM);
  saddle.position.set(0.05, 1.46, 0); saddle.castShadow = true; g.add(saddle);
  const cantle = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.22, 0.48), leatherM);
  cantle.position.set(-0.18, 1.53, 0); g.add(cantle); // raised back (rider sits IN it)
  const pommel = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.18, 0.30), leatherM);
  pommel.position.set(0.28, 1.52, 0); g.add(pommel); // raised front
  for (const s of [-1, 1] as const) {
    const fender = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.30, 0.03), leatherM);
    fender.position.set(0.05, 1.27, s * 0.44); g.add(fender);
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.40, 0.02), darkM);
    strap.position.set(0.18, 1.24, s * 0.42); g.add(strap);
    const stirrup = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.018, 6, 12), steelM);
    stirrup.position.set(0.18, 1.02, s * 0.42); g.add(stirrup); // tread y=1.02
  }
  // ---- reins (south side, camera side): mouth -> rider's hand ----
  g.add(tubeBetween([1.50, 1.55, 0.12], [0.28, 1.68, 0.38], 0.015, darkM));
  g.traverse((o) => o.layers.set(NOINK)); // like burglar's horseGroup: horses are NOINK (ink pass skips them)
  g.userData = { legFL, legFR, legBL, legBR, tailPivot, neck, head };
  return g;
};

export const buildKnight = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []): SlotSet => {
  const b = new Batch(), r = rng(96);
  void kit; void rays; void r;
  void T; void WORKSHOP_POS; void SCORE_POS; void QUEEN_HOME; void GOAL_POS; void CASTLE_POS;
  // ---- materials (keys prefixed "kl" — lam() caches globally, must not
  // collide with other videos' keys) ----
  const grassM = lam("klGrass", () => ({ color: "#5f9c3d" }));
  const grassDarkM = lam("klGrassDark", () => ({ color: "#4a8a34" }));
  const dirtM = lam("klDirt", () => ({ color: "#a8845a" }));
  const dirtDarkM = lam("klDirtDark", () => ({ color: "#8a6a42" }));
  const groundM = lam("klGround", () => ({ color: "#3a5a28" }));
  const woodM = lam("klWood", () => ({ color: "#6a4a2a" }));
  const woodDarkM = lam("klWoodDark", () => ({ color: "#4a3220" }));
  const woodLightM = lam("klWoodLight", () => ({ color: "#8a6a42" }));
  const stoneM = lam("klStone", () => ({ color: "#9a9a92" }));
  const stoneDarkM = lam("klStoneDark", () => ({ color: "#6a6a62" }));
  const stoneLightM = lam("klStoneLight", () => ({ color: "#c8c8bc" }));
  const clothRedM = lam("klClothRed", () => ({ color: "#a01f24" }));
  const clothBlueM = lam("klClothBlue", () => ({ color: "#1f3a8a" }));
  const clothGoldM = lam("klClothGold", () => ({ color: "#e8c45a" }));
  const clothWhiteM = lam("klClothWhite", () => ({ color: "#f4f1e8" }));
  const clothGreenM = lam("klClothGreen", () => ({ color: "#2a7a4b" }));
  const leafM = lam("klLeaf", () => ({ color: "#4a8a34" }));
  const leafM2 = lam("klLeaf2", () => ({ color: "#5f9c3d" }));
  const leafM3 = lam("klLeaf3", () => ({ color: "#7cb84e" }));
  const trunkM = lam("klTrunk", () => ({ color: "#5a3b22" }));
  const rockM = lam("klRock", () => ({ color: "#8a8a82" }));
  const rockDarkM = lam("klRockDark", () => ({ color: "#6a6a62" }));
  const ironM = lam("klIron", () => ({ color: "#3a3a42" }));
  const steelM = lam("klSteel", () => ({ color: "#9aa4ae" }));
  const leatherM = lam("klLeather", () => ({ color: "#5a3b22" }));
  const torchFlameM = new THREE.MeshBasicMaterial({ color: "#ffcf7a" });
  const torchEmberM = new THREE.MeshBasicMaterial({ color: "#ff7a1a" });

  // ---- ground: grass field + dirt lists + goalpost pitch ----
  b.add(boxGeo(V(-40, -0.1, -40), V(40, -0.02, 40)), groundM);
  b.add(boxGeo(V(-20, -0.02, -14), V(20, 0.02, 30), 4), grassM); // QA v2: south edge 16 left the S2 foreground on the dark ground plane
  // dirt lists (the jousting lanes, 0.04 above grass: no z-fight)
  b.add(boxGeo(V(TILT_X0, 0.02, 0.6), V(TILT_X1, 0.06, 2.4), 4), dirtM); // south list
  b.add(boxGeo(V(TILT_X0, 0.02, -2.4), V(TILT_X1, 0.06, -0.6), 4), dirtM); // north list
  b.add(boxGeo(V(TILT_X0, 0.06, 1.4), V(TILT_X1, 0.08, 1.6), 4), dirtDarkM); // centre wear line
  // goalpost pitch: darker green + white line markings
  b.add(boxGeo(V(-20, 0.02, 12), V(-12, 0.06, 18), 4), grassDarkM);
  b.add(boxGeo(V(-20, 0.06, 14.9), V(-12, 0.08, 15.1)), clothWhiteM);
  b.add(boxGeo(V(-16.1, 0.06, 12), V(-15.9, 0.08, 18)), clothWhiteM);

  // ---- TILT barrier (z=0, x -14..14): posts + 2 rails, ~1.2 m ----
  for (let x = TILT_X0; x <= TILT_X1; x += 2) {
    b.add(boxGeo(V(x - 0.07, 0, -0.07), V(x + 0.07, 1.2, 0.07)), woodDarkM);
  }
  b.add(boxGeo(V(TILT_X0, 0.55, -0.06), V(TILT_X1, 0.65, 0.06)), woodM);
  b.add(boxGeo(V(TILT_X0, 1.0, -0.06), V(TILT_X1, 1.1, 0.06)), woodLightM);

  // ---- STANDS north (z -9..-12) + south (z 8..11): 3-tier benches ----
  const stand = (zc: number) => {
    for (let tier = 0; tier < 3; tier++) {
      const z0 = zc - 1.5 + tier * 1.0, y = 0.35 + tier * 0.45;
      b.add(boxGeo(V(-12, y, z0 - 0.45), V(12, y + 0.1, z0 + 0.45)), woodM); // bench seat
      b.add(boxGeo(V(-12, y + 0.1, z0 + 0.35), V(12, y + 0.55, z0 + 0.45)), woodDarkM); // backrest
      for (let x = -11; x <= 11; x += 2.2) {
        b.add(boxGeo(V(x - 0.06, 0, z0 - 0.4), V(x + 0.06, y, z0 + 0.4)), woodDarkM); // legs
      }
    }
    // side posts + bunting (red-gold pennants on a rope)
    for (const px of [-12, 12]) {
      b.add(new THREE.CylinderGeometry(0.06, 0.06, 2.2, 6), woodDarkM, M(px, 1.1, zc));
    }
  };
  stand(-10.5); stand(9.5);

  // ---- QUEEN PAVILION at (0,-10): 4 posts + striped canopy + throne ----
  for (const [px, pz] of [[-1.6, -11.2], [1.6, -11.2], [-1.6, -8.8], [1.6, -8.8]] as const) {
    b.add(new THREE.CylinderGeometry(0.09, 0.09, 2.6, 8), woodDarkM, M(px, 1.3, pz));
  }
  // striped canopy: alternating red/white panels (sloped)
  for (let i = 0; i < 6; i++) {
    const x0 = -1.9 + i * 0.65;
    b.add(boxGeo(V(x0, 2.6, -11.5), V(x0 + 0.65, 2.75, -8.5)), i % 2 ? clothWhiteM : clothRedM);
  }
  b.add(boxGeo(V(-1.9, 2.55, -11.5), V(1.9, 2.62, -8.5)), woodDarkM); // canopy edge
  // throne: high-backed chair with gold trim (seat top 0.55 — matches bodyFront "sit")
  b.add(boxGeo(V(-0.45, 0, -10.9), V(0.45, 0.55, -10.1)), woodDarkM); // seat
  b.add(boxGeo(V(-0.45, 0.55, -10.9), V(0.45, 1.7, -10.8)), woodM); // high back
  b.add(boxGeo(V(-0.4, 1.65, -10.9), V(0.4, 1.8, -10.8)), clothGoldM); // gold crest
  b.add(boxGeo(V(-0.5, 0.5, -10.95), V(0.5, 0.58, -10.05)), clothRedM); // cushion

  // ---- HERALD PODIUM + SCOREBOARD TABLE at (0,-6) ----
  b.add(boxGeo(V(-0.9, 0.72, -6.6), V(0.9, 0.78, -5.4)), woodM); // table top
  for (const [lx, lz] of [[-0.8, -6.5], [0.8, -6.5], [-0.8, -5.5], [0.8, -5.5]] as const) {
    b.add(new THREE.CylinderGeometry(0.05, 0.05, 0.72, 6), woodDarkM, M(lx, 0.36, lz));
  }
  // podium steps (the herald stands on a low dais)
  b.add(boxGeo(V(-0.7, 0, -5.2), V(0.7, 0.12, -4.6)), stoneLightM);

  // ---- TORCHES flanking the podium (the "fire" interface) ----
  const fire = new THREE.Group();
  fire.visible = false;
  root.add(fire);
  const flames: THREE.Mesh[] = [];
  for (const tx of [-1.5, 1.5]) {
    b.add(new THREE.CylinderGeometry(0.05, 0.07, 1.9, 6), woodDarkM, M(tx, 0.95, -6));
    b.add(new THREE.CylinderGeometry(0.12, 0.08, 0.25, 8), ironM, M(tx, 1.95, -6)); // torch cup
    const flm = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), torchFlameM);
    flm.position.set(tx, 2.15, -6);
    flm.scale.set(1, 1.6, 1);
    flm.layers.set(0);
    fire.add(flm);
    flames.push(flm);
  }
  const embers = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.05, 10), torchEmberM);
  embers.position.set(0, 1.95, -6);
  embers.layers.set(0);
  fire.add(embers);

  // ---- CASTLE BACKDROP at (0,-28): stone walls + 2 towers + gate + flags ----
  b.add(boxGeo(V(-12, 0, -28.6), V(12, 6, -27.8)), stoneM); // curtain wall
  b.add(boxGeo(V(-12, 6, -28.6), V(12, 6.5, -27.8)), stoneDarkM); // wall cap
  for (let x = -11; x <= 11; x += 2) { // battlements
    b.add(boxGeo(V(x - 0.4, 6.5, -28.6), V(x + 0.4, 7.3, -27.8)), stoneM);
  }
  for (const tx of [-10, 10]) { // round towers
    b.add(new THREE.CylinderGeometry(2.2, 2.4, 9, 12), stoneM, M(tx, 4.5, -28.2));
    b.add(new THREE.CylinderGeometry(2.4, 2.2, 0.8, 12), stoneDarkM, M(tx, 9.2, -28.2));
    for (let i = 0; i < 6; i++) { // tower battlements
      const a = (i / 6) * Math.PI * 2;
      b.add(boxGeo(V(tx + Math.cos(a) * 2.1 - 0.3, 9.6, -28.2 + Math.sin(a) * 2.1 - 0.3),
        V(tx + Math.cos(a) * 2.1 + 0.3, 10.3, -28.2 + Math.sin(a) * 2.1 + 0.3)), stoneM);
    }
    b.add(new THREE.CylinderGeometry(0.04, 0.04, 2.0, 6), woodDarkM, M(tx, 11.0, -28.2)); // flag pole
    b.add(boxGeo(V(tx, 11.6, -28.2), V(tx + 1.1, 12.4, -28.15)), clothRedM); // pennant
  }
  // gate: dark arch + portcullis bars
  b.add(boxGeo(V(-1.6, 0, -28.7), V(1.6, 3.6, -27.7)), stoneDarkM);
  for (let i = 0; i < 5; i++) {
    b.add(boxGeo(V(-1.3 + i * 0.65, 0, -28.65), V(-1.2 + i * 0.65, 3.4, -27.75)), ironM);
  }
  // keep: a taller tower behind the wall centre
  b.add(boxGeo(V(-2.5, 0, -30.5), V(2.5, 11, -28.6)), stoneM);
  b.add(boxGeo(V(-2.5, 11, -30.5), V(2.5, 11.6, -28.6)), stoneDarkM);
  for (let x = -2.2; x <= 2.2; x += 1.1) {
    b.add(boxGeo(V(x - 0.3, 11.6, -30.5), V(x + 0.3, 12.3, -28.6)), stoneM);
  }

  // ---- TENTS (4 striped cones at the field corners) ----
  const tent = (x: number, z: number, col: THREE.Material, col2: THREE.Material) => {
    b.add(new THREE.CylinderGeometry(1.6, 1.7, 1.8, 10), col, M(x, 0.9, z)); // wall
    b.add(new THREE.ConeGeometry(2.0, 1.6, 10), col2, M(x, 2.6, z)); // roof
    b.add(new THREE.CylinderGeometry(0.04, 0.04, 1.0, 6), woodDarkM, M(x, 4.0, z)); // pole
    b.add(boxGeo(V(x, 4.3, z), V(x + 0.7, 4.7, z + 0.05)), col); // pennant
    b.add(boxGeo(V(x - 0.5, 0, z + 1.65), V(x + 0.5, 1.4, z + 1.75)), clothWhiteM); // door flap
  };
  tent(-14, -6, clothRedM, clothGoldM);
  tent(14, -6, clothBlueM, clothWhiteM);
  tent(-14, 6, clothBlueM, clothGoldM);
  tent(17, 11, clothGreenM, clothWhiteM); // QA stills v1: (14,8) stood right
  // beside the S5/S6 cameras and read as a flat green wall — moved away.

  // ---- FLAG POLES with pennants along the field edges ----
  for (let i = 0; i < 8; i++) {
    const fx = -14 + i * 4;
    b.add(new THREE.CylinderGeometry(0.05, 0.05, 3.0, 6), woodDarkM, M(fx, 1.5, -13.5));
    b.add(boxGeo(V(fx, 2.7, -13.5), V(fx + 0.9, 3.1, -13.45)), i % 2 ? clothRedM : clothBlueM);
    b.add(new THREE.CylinderGeometry(0.05, 0.05, 3.0, 6), woodDarkM, M(fx, 1.5, 13.5));
    b.add(boxGeo(V(fx, 2.7, 13.5), V(fx + 0.9, 3.1, 13.55)), i % 2 ? clothBlueM : clothGoldM);
  }

  // ---- WORKSHOP BENCH at (12,5): table + 3 spare lances + saw ----
  b.add(boxGeo(V(11.2, 0.72, 4.4), V(12.8, 0.78, 5.6)), woodM); // bench top
  for (const [lx, lz] of [[11.3, 4.5], [12.7, 4.5], [11.3, 5.5], [12.7, 5.5]] as const) {
    b.add(new THREE.CylinderGeometry(0.05, 0.05, 0.72, 6), woodDarkM, M(lx, 0.36, lz));
  }
  // 3 spare lances LYING FLAT on the bench (QA stills v1: leaning them tall
  // put 3 giant poles across the S5/S6 frame, blocking both faces).
  // Shafts along x at bench-top height + coronel cones at the east ends.
  for (let i = 0; i < 3; i++) {
    const lz = 4.75 + i * 0.3;
    b.add(new THREE.CylinderGeometry(0.035, 0.035, 2.2, 6), woodLightM,
      new THREE.Matrix4().makeRotationZ(Math.PI / 2).setPosition(12.0, 0.85, lz));
    b.add(new THREE.CylinderGeometry(0.07, 0.035, 0.22, 6), steelM,
      new THREE.Matrix4().makeRotationZ(Math.PI / 2).setPosition(13.15, 0.85, lz));
    b.add(new THREE.CylinderGeometry(0.06, 0.06, 0.1, 6), leatherM,
      new THREE.Matrix4().makeRotationZ(Math.PI / 2).setPosition(11.6, 0.85, lz));
  }
  // saw on the bench (blade + handle)
  b.add(boxGeo(V(11.4, 0.78, 4.9), V(12.2, 0.84, 5.05)), steelM);
  b.add(boxGeo(V(12.2, 0.78, 4.9), V(12.45, 0.84, 5.05)), leatherM);

  // ---- TREES (round layered canopies, es-puter style) + BUSHES + ROCKS ----
  const tree = (x: number, z: number, h: number, seed: number) => {
    const rr = rng(seed);
    b.add(new THREE.CylinderGeometry(0.14, 0.2, h * 0.45, 8), trunkM, M(x, h * 0.22, z));
    const cy = h * 0.62;
    b.add(new THREE.SphereGeometry(h * 0.32, 12, 10), leafM, M(x, cy, z));
    b.add(new THREE.SphereGeometry(h * 0.24, 12, 10), leafM2, M(x + h * 0.16, cy + h * 0.14, z + h * 0.06));
    b.add(new THREE.SphereGeometry(h * 0.22, 12, 10), leafM3, M(x - h * 0.15, cy + h * 0.12, z - h * 0.08));
    b.add(new THREE.SphereGeometry(h * 0.18, 10, 8), leafM2, M(x, cy + h * 0.28, z));
    void rr;
  };
  const treeSpots: [number, number, number][] = [
    [-18, -12, 4.2], [-20, -4, 5.0], [-19, 4, 4.5], [-18, 12, 5.2], [-17, -16, 4.8],
    [18, -12, 4.6], [20, -4, 5.1], [19, 4, 4.3], [18, 12, 4.9], [17, -16, 4.4],
    [-8, -18, 5.0], [8, -18, 4.7], [-24, 0, 5.3], [24, 0, 4.8],
  ];
  treeSpots.forEach(([x, z, h], i) => tree(x, z, h, 100 + i));
  const bush = (x: number, z: number, s: number) => {
    b.add(new THREE.SphereGeometry(s, 10, 8), leafM2, M(x, s * 0.7, z));
    b.add(new THREE.SphereGeometry(s * 0.7, 10, 8), leafM3, M(x + s * 0.4, s * 0.9, z + s * 0.2));
  };
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + 0.4, d = 17 + (i % 3) * 2;
    const bx = Math.cos(a) * d, bz = Math.sin(a) * d * 0.8;
    if (bz > 12) continue; // keep the south foreground strip (S2 camera) clear
    bush(bx, bz, 0.5 + (i % 3) * 0.2);
  }
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + 0.9, d = 15 + (i % 4) * 2.5;
    const rx = Math.cos(a) * d, rz = Math.sin(a) * d * 0.85;
    if (Math.abs(rx) < 13 && rz > -8 && rz < 12) continue; // keep the lists clear
    if (rz > 12) continue; // keep the south foreground strip (S2 camera) clear
    const s = 0.25 + (i % 3) * 0.15;
    b.add(new THREE.SphereGeometry(s, 8, 6), i % 2 ? rockM : rockDarkM, M(rx, s * 0.5, rz));
  }

  // ---- GRASS TUFTS (real blades, ~150 tufts — HARUS BANYAK, kept off the dirt lists) ----
  const bladeGeo = (() => {
    const g = new THREE.PlaneGeometry(0.055, 1, 1, 3).translate(0, 0.5, 0);
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i);
      p.setX(i, x * (1 - 0.92 * y) + 0.03 * y * y);
      p.setZ(i, 0.09 * y * y);
    }
    g.computeVertexNormals();
    return g;
  })();
  const bladeMats = [
    lam("klBlade1", () => ({ color: "#7cb84e", side: THREE.DoubleSide })),
    lam("klBlade2", () => ({ color: "#5f9c3d", side: THREE.DoubleSide })),
    lam("klBlade3", () => ({ color: "#a9bf4e", side: THREE.DoubleSide })),
  ];
  const tuft = (x: number, z: number, seed: number) => {
    const rr = rng(Math.abs(Math.floor(seed)) % 200000 + 7);
    const n = 8 + Math.floor(rr() * 4);
    for (let k = 0; k < n; k++) {
      const a = rr() * Math.PI * 2, d = rr() * 0.26;
      const px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d;
      const h = 0.22 + rr() * 0.26;
      const yaw = rr() * Math.PI * 2;
      const tilt = 0.05 + rr() * 0.14, tiltDir = rr() * Math.PI * 2;
      const q = new THREE.Quaternion().setFromEuler(
        new THREE.Euler(Math.sin(tiltDir) * tilt, yaw, Math.cos(tiltDir) * tilt));
      const w = 0.8 + rr() * 0.5;
      const mat = bladeMats[Math.floor(rr() * bladeMats.length)];
      b.add(bladeGeo, mat, new THREE.Matrix4().compose(V(px, 0.02, pz), q, V(w, h, 1)));
    }
  };
  for (let i = 0; i < 150; i++) {
    const x = -19 + r() * 38, z = -13 + r() * 28;
    if (z > -2.6 && z < 2.6 && x > -14.5 && x < 14.5) continue; // keep the dirt lists clear
    if (z > 11.8 && z < 18.2 && x > -20.2 && x < -11.8) continue; // keep the goal pitch clear
    if (Math.abs(x) < 2 && z > -7.5 && z < -4.5) continue; // keep the podium clear
    tuft(x, z, 500 + i);
  }

  // ---- HORSES ----
  const aldredHorse = horseGroup("ALDRED", "#6a4a26", "#a01f24");
  const champHorse = horseGroup("CHAMP", "#1a1a1e", "#1f3a8a");
  aldredHorse.position.set(0, 0, 1.5);
  champHorse.position.set(0, 0, -1.5);
  champHorse.rotation.y = Math.PI; // CHAMPION rides west
  aldredHorse.visible = false; champHorse.visible = false; // world.ts shows them when mounted
  root.add(aldredHorse, champHorse);

  b.build(root);
  return { fire, flames, embers, grassMats: bladeMats, horses: { aldred: aldredHorse, champ: champHorse } };
};
export const buildScientist = buildKnight;
export const buildRandomNumbers = buildKnight;
export const buildSlotMachines = buildKnight;
