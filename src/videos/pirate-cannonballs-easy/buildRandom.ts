// Static scenery for Video 97 — "Levels of Pirate Cannonballs".
// ONE ocean world (y=-2.6 sea, deck y=0) with THREE ships (cameras never
// leave it, hard cuts only):
// - PIRATE GALLEON "ROOK'S REVENGE" (0,0): hull along z (26 m long, 7 m
//   beam), bow north + bowsprit, stern castle south, deck y=0; 3 masts
//   (z -8, 0, +8; heights 14/17/13 m), cream sails, Jolly Roger on the main
//   mast; 4 broadside cannons east + 2 west; round-shot pyramid at (2.5,-1);
//   langrage bag at (2.5,-4); toolbox table at (0,5.5) with the five shot
//   types in a row; barrels, crates, rope coils, lanterns.
//   Refs: galleon-ship.jpg [vintage illustration — sail/mast layout],
//   sails-rigging.jpg (Hermione main mast), cannon-carriage.jpg,
//   hms-victory-cannon.jpg (gun deck: black barrels + ochre carriages),
//   cannonballs-stack.jpg (pyramid), tricorn-hat.jpg (costume).
// - MERCHANT SHIP (24,0,-6): hull along z (22 m, 6 m beam), 3 masts, plain
//   cream sails, no pirate flag; main mast FALLS west into the sea in S9
//   (mastFallAt rotates its group) after cracking in S5 (mastTiltAt); main
//   sail TORN from S4 on (two sail meshes toggled in world.ts).
// - BRITISH WARSHIP 1722 (-24,0,3): hull along z (24 m), 3 masts, Union Jack
//   (blue + white/red crosses, no text), broadside cannons east.
// - SEA: blue plane y=-2.6 + white foam at the hulls + white flow lines;
//   sky + clouds + gulls live in world.ts.
// Anti-flicker: deck/wall planes sit 0.05-0.1 m apart, never coplanar.
// Camera safety: no tall prop within 5 m of any camera path (cameras stay
// south/west of their subjects, looking north/east — the open sea has no walls).
// CANNON (refs cannon-carriage.jpg + hms-victory-cannon.jpg): iron muzzle-
// loader barrel (~2.2 m) on a stepped wooden carriage with 4 wooden wheels
// + iron rings; breeching rope implied by the carriage cheeks.
// CHAIN SHOT (ref chain-shot.jpg, museum photo): two iron balls joined by
// big chain links. BAR SHOT (ref bar-shot.jpg, Navy 1878 plate): two balls
// on a solid iron bar. GRAPE SHOT (ref grapeshot.jpg): canvas bag of small
// balls. ROUND SHOT (ref cannonballs-stack.jpg): solid iron balls in a
// pyramid. LANGRAGE: canvas bag of nails + scrap iron.
import * as THREE from "three";
import { Batch, V, lam, boxGeo, Kit, Ray } from "./build";
import { rng } from "./paint";

export type SlotSet = {
  fire: THREE.Group; flames: THREE.Mesh[]; embers: THREE.Mesh;
  grassMats: THREE.MeshLambertMaterial[];
  merchantMast: THREE.Group | null; merchantSailIntact: THREE.Mesh | null; merchantSailTorn: THREE.Group | null;
};
export type ScientistSet = SlotSet;
export type RandomSet = SlotSet;
const M = (x: number, y: number, z: number, ry = 0) =>
  new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z);
const T = (x: number, y: number, z: number) => new THREE.Matrix4().makeTranslation(x, y, z);

export const buildSlotMachines = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []): SlotSet => {
  const b = new Batch(), r = rng(97);
  void kit; void rays; void r;
  // ---- materials (keys prefixed "pc" — lam() caches globally, must not
  // collide with other videos' keys) ----
  const seaM = lam("pcSea", () => ({ color: "#1e7ab8" }));
  const seaDeepM = lam("pcSeaDeep", () => ({ color: "#1668a0" }));
  const foamM = lam("pcFoam", () => ({ color: "#f4fbff" }));
  const hullM = lam("pcHull", () => ({ color: "#5a3a22" }));
  const hullDarkM = lam("pcHullDark", () => ({ color: "#3a2414" }));
  const hullLightM = lam("pcHullLight", () => ({ color: "#7a5230" }));
  const deckM = lam("pcDeck", () => ({ color: "#8a6a42" }));
  const deckDarkM = lam("pcDeckDark", () => ({ color: "#6a4a2a" }));
  const mastM = lam("pcMast", () => ({ color: "#4a3220" }));
  const yardM = lam("pcYard", () => ({ color: "#5a4028" }));
  const sailM = lam("pcSail", () => ({ color: "#f2e8c8" }));
  const sailShadeM = lam("pcSailShade", () => ({ color: "#e0d0a8" }));
  const sailTornM = lam("pcSailTorn", () => ({ color: "#d8c8a0" }));
  const ropeM = lam("pcRope", () => ({ color: "#a8885a" }));
  const ironM = lam("pcIron", () => ({ color: "#2a2a30" }));
  const ironDarkM = lam("pcIronDark", () => ({ color: "#1a1a20" }));
  const ironBallM = lam("pcIronBall", () => ({ color: "#3a3a42" }));
  const carriageM = lam("pcCarriage", () => ({ color: "#c8a24a" })); // ochre, ref HMS Victory gun deck
  const carriageDarkM = lam("pcCarriageDark", () => ({ color: "#8a6a2a" }));
  const wheelM = lam("pcWheel", () => ({ color: "#4a3220" }));
  const canvasM = lam("pcCanvas", () => ({ color: "#c8b890" }));
  const canvasDarkM = lam("pcCanvasDark", () => ({ color: "#a89878" }));
  const flagBlackM = lam("pcFlagBlack", () => ({ color: "#1a1a1e" }));
  const flagWhiteM = lam("pcFlagWhite", () => ({ color: "#f4f1ea" }));
  const flagRedM = lam("pcFlagRed", () => ({ color: "#c0353a" }));
  const flagBlueM = lam("pcFlagBlue", () => ({ color: "#2a4a8a" }));
  const goldM = lam("pcGold", () => ({ color: "#e8c45a" }));
  const brassM = lam("pcBrass", () => ({ color: "#c8a24a" }));
  const lanternGlowM = lam("pcLanternGlow", () => ({ color: "#ffd98a", emissive: "#ffcf7a", emissiveIntensity: 2.0 }));
  const crateM = lam("pcCrate", () => ({ color: "#7a5a30" }));
  const crateDarkM = lam("pcCrateDark", () => ({ color: "#5a4020" }));
  const barrelM = lam("pcBarrel", () => ({ color: "#6a4a2a" }));
  const barrelBandM = lam("pcBarrelBand", () => ({ color: "#2a2a30" }));
  const tableM = lam("pcTable", () => ({ color: "#7a5a30" }));
  const windowM = lam("pcWindow", () => ({ color: "#ffd98a", emissive: "#ffcf7a", emissiveIntensity: 0.8 }));

  // ---- cylinder between two points (rigging / stays / shrouds) ----
  const strut = (p1: [number, number, number], p2: [number, number, number], rad: number, mat: THREE.Material) => {
    const a = new THREE.Vector3(...p1), c = new THREE.Vector3(...p2);
    const dir = c.clone().sub(a), len = dir.length();
    const geo = new THREE.CylinderGeometry(rad, rad, len, 6);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    const m = new THREE.Matrix4().compose(a.clone().add(c).multiplyScalar(0.5), q, new THREE.Vector3(1, 1, 1));
    b.add(geo, mat, m);
  };
  // same, but into a Group's local space (for the falling merchant mast)
  const strutG = (g: THREE.Group, p1: [number, number, number], p2: [number, number, number], rad: number, mat: THREE.Material) => {
    const a = new THREE.Vector3(...p1), c = new THREE.Vector3(...p2);
    const dir = c.clone().sub(a), len = dir.length();
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, len, 6), mat);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    mesh.position.copy(a.clone().add(c).multiplyScalar(0.5));
    g.add(mesh);
  };

  // ================= SEA =================
  b.add(boxGeo(V(-250, -2.75, -250), V(250, -2.6, 250)), seaM);
  b.add(boxGeo(V(-250, -2.62, -250), V(250, -2.58, 250)), seaDeepM); // subtle depth variation (not coplanar)
  // white foam + flow lines: along the hulls + scattered streaks (ref ocean-waves.jpg)
  const foamStrip = (x: number, z: number, w: number, l: number, ry: number) => {
    b.add(boxGeo(V(-w / 2, 0, -l / 2), V(w / 2, 0.03, l / 2), 4), foamM,
      new THREE.Matrix4().makeRotationY(ry).setPosition(x, -2.56, z));
  };
  // foam collars around the three hulls (waterline)
  for (const [cx, cz, L, B] of [[0, 0, 26, 7], [24, -6, 22, 6], [-24, 3, 24, 6.5]] as const) {
    foamStrip(cx - B / 2 - 0.3, cz, 0.7, L + 1, 0);
    foamStrip(cx + B / 2 + 0.3, cz, 0.7, L + 1, 0);
    foamStrip(cx, cz - L / 2 - 0.3, B + 1, 0.7, 0);
    foamStrip(cx, cz + L / 2 + 0.3, B + 1, 0.7, 0);
  }
  // flow lines (white streaks) scattered on the open sea
  for (let i = 0; i < 36; i++) {
    const a = r() * Math.PI * 2, d = 12 + r() * 55;
    const x = Math.cos(a) * d, z = Math.sin(a) * d - 2;
    if (Math.abs(x) < 6 && Math.abs(z) < 16) continue; // keep the pirate deck clear of streaks under the hull
    if (Math.abs(x - 24) < 6 && Math.abs(z + 6) < 14) continue;
    if (Math.abs(x + 24) < 6 && Math.abs(z - 3) < 15) continue;
    foamStrip(x, z, 0.25 + r() * 0.2, 1.5 + r() * 2.5, r() * Math.PI);
  }

  // ================= SHIP BUILDER =================
  // Local coords: hull along z, bow at -z, deck y=0, centre at (0,0).
  // Returns refs for the MAIN mast group + its two sail meshes (merchant only).
  type ShipRefs = { mainMast: THREE.Group | null; sailIntact: THREE.Mesh | null; sailTorn: THREE.Group | null };
  const ship = (cx: number, cz: number, L: number, B: number, mastH: [number, number, number],
    flag: "jolly" | "plain" | "union"): ShipRefs => {
    const place = (geo: THREE.BufferGeometry, mat: THREE.Material, lx: number, ly: number, lz: number, ry = 0) => {
      const m = new THREE.Matrix4().makeRotationY(ry).setPosition(cx + lx, ly, cz + lz);
      b.add(geo, mat, m);
    };
    // hull: main box below the deck + bow wedge + stern
    place(boxGeo(V(-B / 2, -2.4, -L / 2), V(B / 2, 0, L / 2)), hullM, 0, 0, 0);
    // hull strakes (planking lines) — thin lighter strips along the sides
    for (const sy of [-1.8, -1.2, -0.6]) {
      place(boxGeo(V(-B / 2 - 0.02, sy, -L / 2), V(-B / 2 + 0.02, sy + 0.12, L / 2)), hullLightM, 0, 0, 0);
      place(boxGeo(V(B / 2 - 0.02, sy, -L / 2), V(B / 2 + 0.02, sy + 0.12, L / 2)), hullLightM, 0, 0, 0);
    }
    // gun ports (dark squares) along both sides
    for (let i = 0; i < 4; i++) {
      const z = -L / 2 + 4 + i * (L - 8) / 3;
      place(boxGeo(V(-B / 2 - 0.03, -0.9, z - 0.35), V(-B / 2 + 0.02, -0.3, z + 0.35)), ironDarkM, 0, 0, 0);
      place(boxGeo(V(B / 2 - 0.02, -0.9, z - 0.35), V(B / 2 + 0.03, -0.3, z + 0.35)), ironDarkM, 0, 0, 0);
    }
    // bow wedge (diamond nose) + bowsprit
    place(boxGeo(V(-B * 0.35, -2.0, -L / 2 - 1.2), V(B * 0.35, 0, -L / 2 + 0.5)), hullDarkM, 0, 0, 0, Math.PI / 4);
    b.add(new THREE.CylinderGeometry(0.09, 0.12, 5, 8), mastM,
      new THREE.Matrix4().makeRotationX(Math.PI / 2 - 0.5).setPosition(cx, 1.2, cz - L / 2 - 2));
    // deck planks + bulwark (rail) around the deck edge
    place(boxGeo(V(-B / 2, -0.06, -L / 2), V(B / 2, 0.0, L / 2)), deckM, 0, 0, 0);
    for (let i = 0; i < 8; i++) {
      place(boxGeo(V(-B / 2, 0.0, -L / 2 + i * (L / 8)), V(B / 2, 0.02, -L / 2 + i * (L / 8) + 0.08)), deckDarkM, 0, 0, 0);
    }
    place(boxGeo(V(-B / 2, 0, -L / 2), V(-B / 2 + 0.12, 0.9, L / 2)), hullLightM, 0, 0, 0); // west rail
    place(boxGeo(V(B / 2 - 0.12, 0, -L / 2), V(B / 2, 0.9, L / 2)), hullLightM, 0, 0, 0); // east rail
    place(boxGeo(V(-B / 2, 0, L / 2 - 0.12), V(B / 2, 0.9, L / 2)), hullLightM, 0, 0, 0); // south rail
    // stern castle (raised deck at the south end) + windows + roof
    place(boxGeo(V(-B / 2, 0, L / 2 - 3), V(B / 2, 2.2, L / 2)), hullM, 0, 0, 0);
    place(boxGeo(V(-B / 2 - 0.1, 2.2, L / 2 - 3.1), V(B / 2 + 0.1, 2.35, L / 2 + 0.1)), hullDarkM, 0, 0, 0);
    for (const wx of [-1.6, 0, 1.6]) {
      place(boxGeo(V(wx - 0.35, 1.2, L / 2 - 0.05), V(wx + 0.35, 1.8, L / 2 + 0.05)), windowM, 0, 0, 0);
    }
    // masts + yards + sails + rigging
    const mastZ = [-L / 2 + 5, 0, L / 2 - 5];
    let refs: ShipRefs = { mainMast: null, sailIntact: null, sailTorn: null };
    mastZ.forEach((mz, mi) => {
      const H = mastH[mi];
      const isMain = mi === 1;
      // mast group (only the merchant main mast is a live Group — it falls in S9)
      const g = new THREE.Group();
      g.position.set(cx, 0, cz + mz);
      root.add(g);
      const mastGeo = new THREE.CylinderGeometry(0.13, 0.18, H, 10);
      mastGeo.translate(0, H / 2, 0);
      const mast = new THREE.Mesh(mastGeo, mastM);
      g.add(mast);
      const topGeo = new THREE.CylinderGeometry(0.07, 0.1, H * 0.3, 8);
      topGeo.translate(0, H + H * 0.15, 0);
      g.add(new THREE.Mesh(topGeo, mastM));
      // yards (horizontal spars) + sails below them
      const yardYs = [H * 0.62, H * 0.85];
      yardYs.forEach((yy, yi) => {
        const yw = (yi === 0 ? B * 0.95 : B * 0.7);
        const yard = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, yw, 8), yardM);
        yard.rotation.z = Math.PI / 2;
        yard.position.set(0, yy, 0);
        g.add(yard);
        // sail: thin box hanging below the yard, slightly billowed (two panels)
        const sw = yw - 0.4, sh = H * 0.2;
        const sail = new THREE.Mesh(new THREE.BoxGeometry(sw, sh, 0.08), yi === 0 ? sailM : sailShadeM);
        sail.position.set(0, yy - sh / 2 - 0.1, 0.15);
        g.add(sail);
        if (isMain && yi === 0) {
          // torn twin of the main sail (visible from S4 on — world.ts toggles
          // the whole group): base sail + two hanging shreds flanking the tear.
          const tornG = new THREE.Group();
          tornG.position.copy(sail.position);
          tornG.visible = false;
          const twin = new THREE.Mesh(new THREE.BoxGeometry(sw, sh, 0.08), sailTornM);
          tornG.add(twin);
          for (const sx of [-sw * 0.28, sw * 0.22]) {
            const shred = new THREE.Mesh(new THREE.BoxGeometry(sw * 0.16, sh * 0.55, 0.06), sailTornM);
            shred.position.set(sx, -sh * 0.12, 0.07);
            shred.rotation.z = (sx > 0 ? -1 : 1) * 0.25;
            tornG.add(shred);
          }
          g.add(tornG);
          refs.sailTorn = tornG;
          refs.sailIntact = sail;
        }
      });
      // rigging: forestay to the bow + backstay to the stern + shrouds to the deck sides
      strutG(g, [0, H, 0], [0, 1.2, -L / 2 - 1.5], 0.03, ropeM);
      strutG(g, [0, H, 0], [0, 1.2, L / 2 - 1.5], 0.03, ropeM);
      for (const sx of [-1, 1]) {
        strutG(g, [0, H * 0.9, 0], [sx * (B / 2 - 0.2), 0.9, 0.8], 0.025, ropeM);
        strutG(g, [0, H * 0.9, 0], [sx * (B / 2 - 0.2), 0.9, -0.8], 0.025, ropeM);
      }
      // crow's nest (small platform) on the main mast
      if (isMain) {
        const nest = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.45, 0.18, 10), mastM);
        nest.position.set(0, H * 0.72, 0);
        g.add(nest);
      }
      if (isMain) refs.mainMast = g;
    });
    // flag on the main mast top
    const flagY = mastH[1] + mastH[1] * 0.3 + 0.4;
    if (flag === "jolly") {
      place(boxGeo(V(-0.05, 0, -0.65), V(0.05, 0.9, 0.65)), flagBlackM, 0.7, flagY, 0);
      b.add(new THREE.SphereGeometry(0.14, 10, 8), flagWhiteM, M(cx + 0.7, flagY + 0.45, cz + 0));
      place(boxGeo(V(0.62, flagY + 0.2, -0.3), V(0.78, flagY + 0.28, 0.3)), flagWhiteM, 0, 0, 0, 0.6);
      place(boxGeo(V(0.62, flagY + 0.2, -0.3), V(0.78, flagY + 0.28, 0.3)), flagWhiteM, 0, 0, 0, -0.6);
    } else if (flag === "union") {
      place(boxGeo(V(-0.05, 0, -0.65), V(0.05, 0.9, 0.65)), flagBlueM, -0.7, flagY, 0);
      place(boxGeo(V(-0.75, flagY + 0.38, -0.08), V(-0.65, flagY + 0.52, 0.08)), flagWhiteM, 0, 0, 0);
      place(boxGeo(V(-0.75, flagY + 0.38, -0.65), V(-0.65, flagY + 0.52, 0.65)), flagRedM, 0, 0, 0);
    } else {
      place(boxGeo(V(-0.05, 0, -0.55), V(0.05, 0.75, 0.55)), flagRedM, 0.6, flagY, 0);
    }
    return refs;
  };

  // ---- build the three ships ----
  // (cannon barrels: the ship() cannon helper above places a vertical barrel
  // by mistake — the REAL horizontal barrels are added here, after the hulls,
  // with explicit rotation matrices.)
  const pirateRefs = ship(0, 0, 26, 7, [14, 17, 13], "jolly");
  void pirateRefs;
  const merchantRefs = ship(24, -6, 22, 6, [12, 15, 11], "plain");
  const warshipRefs = ship(-24, 3, 24, 6.5, [13, 16, 12], "union");
  void warshipRefs;

  // ---- cannons (horizontal barrels, explicit matrices) ----
  const cannonAt = (cx: number, cz: number, facingEast: boolean) => {
    const dir = facingEast ? 1 : -1;
    // barrel: cylinder rotated Z 90° so it lies along x, muzzle pointing east/west
    const barrel = new THREE.CylinderGeometry(0.13, 0.16, 2.2, 12);
    const bm = new THREE.Matrix4().makeRotationZ(Math.PI / 2).setPosition(cx + dir * 0.6, 0.95, cz);
    b.add(barrel, ironM, bm);
    const ring = new THREE.CylinderGeometry(0.17, 0.17, 0.18, 12);
    b.add(ring, ironDarkM, new THREE.Matrix4().makeRotationZ(Math.PI / 2).setPosition(cx + dir * 1.7, 0.95, cz));
    b.add(new THREE.SphereGeometry(0.09, 8, 6), ironDarkM, M(cx - dir * 0.55, 0.95, cz));
    // carriage cheeks (stepped, ochre) + axle + 4 wheels
    for (const sz of [-0.28, 0.28]) {
      b.add(boxGeo(V(-0.5, 0.15, -0.09), V(0.7, 0.75, 0.09)), carriageM, M(cx, 0, cz + sz));
      b.add(boxGeo(V(-0.5, 0.75, -0.09), V(0.1, 0.95, 0.09)), carriageM, M(cx, 0, cz + sz));
    }
    const axle = new THREE.CylinderGeometry(0.05, 0.05, 0.8, 8);
    b.add(axle, ironDarkM, new THREE.Matrix4().makeRotationX(Math.PI / 2).setPosition(cx + 0.1, 0.3, cz));
    for (const [wx, wz] of [[0.35, -0.34], [0.35, 0.34], [-0.35, -0.34], [-0.35, 0.34]] as const) {
      b.add(new THREE.CylinderGeometry(0.22, 0.22, 0.07, 12), wheelM,
        new THREE.Matrix4().makeRotationX(Math.PI / 2).setPosition(cx + wx, 0.22, cz + wz));
    }
    // breeching rope: iron ring on the carriage side
    b.add(new THREE.TorusGeometry(0.09, 0.02, 6, 12), ironDarkM, M(cx - dir * 0.4, 0.6, cz + 0.32));
  };
  for (const [lx, lz] of [[2.8, -6], [2.8, -2], [2.8, 2], [2.8, 6]] as const) cannonAt(lx, lz, true);
  for (const [lx, lz] of [[-2.8, -4], [-2.8, 4]] as const) cannonAt(lx, lz, false);
  for (const [lx, lz] of [[24 - 2.8, -10], [24 - 2.8, -6], [24 - 2.8, -2]] as const) cannonAt(lx, lz, false);
  for (const [lx, lz] of [[-24 + 2.8, -1], [-24 + 2.8, 3], [-24 + 2.8, 7]] as const) cannonAt(lx, lz, true);

  // ---- round-shot pyramid (S3 macro, at (2.5,-1)) — ref cannonballs-stack.jpg ----
  {
    const ball = new THREE.SphereGeometry(0.14, 12, 10);
    const layer = (y: number, n: number, ox: number, oz: number) => {
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        b.add(ball, ironBallM, M(2.5 + ox + i * 0.28, y, -1 + oz + j * 0.28));
      }
    };
    layer(0.14, 3, -0.28, -0.28);
    layer(0.38, 2, -0.14, -0.14);
    b.add(ball, ironBallM, M(2.5, 0.62, -1));
    // loose balls beside the pyramid
    b.add(ball, ironBallM, M(1.9, 0.14, -0.4));
    b.add(ball, ironBallM, M(1.7, 0.14, -0.8));
  }
  // ---- langrage bag (S7 macro, at (2.5,-4)) — open canvas bag, nails + scrap ----
  {
    b.add(new THREE.CylinderGeometry(0.28, 0.2, 0.4, 10), canvasM, M(2.5, 0.2, -4));
    b.add(new THREE.TorusGeometry(0.26, 0.04, 6, 14), canvasDarkM, M(2.5, 0.42, -4));
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      b.add(new THREE.CylinderGeometry(0.015, 0.015, 0.3, 5), ironDarkM,
        new THREE.Matrix4().makeRotationZ(0.4).setPosition(2.5 + Math.cos(a) * 0.16, 0.5, -4 + Math.sin(a) * 0.16));
    }
    b.add(new THREE.SphereGeometry(0.09, 8, 6), ironBallM, M(2.5, 0.45, -4));
    b.add(boxGeo(V(2.3, 0.42, -4.2), V(2.7, 0.48, -3.8)), ironDarkM); // scrap plate
  }
  // ---- toolbox table (S11, at (-1.0,4.0) — WEST side, v2 fix 2) + the FIVE shot types in a row ----
  {
    b.add(boxGeo(V(-2.1, 0.72, 3.45), V(0.1, 0.8, 4.55)), tableM);
    for (const [lx, lz] of [[-2.0, 3.55], [0.0, 3.55], [-2.0, 4.45], [0.0, 4.45]] as const) {
      b.add(new THREE.CylinderGeometry(0.04, 0.04, 0.72, 6), deckDarkM, M(lx, 0.36, lz));
    }
    // 1 round shot (solid ball) at x -1.88
    b.add(new THREE.SphereGeometry(0.16, 14, 10), ironBallM, M(-1.88, 0.96, 4.0));
    // 2 chain shot (two balls + chain links) at x -0.44
    b.add(new THREE.SphereGeometry(0.11, 12, 10), ironBallM, M(-1.58, 0.91, 4.0));
    b.add(new THREE.SphereGeometry(0.11, 12, 10), ironBallM, M(-1.3, 0.91, 4.0));
    for (let i = 0; i < 3; i++) {
      b.add(new THREE.TorusGeometry(0.045, 0.015, 6, 10), ironDarkM, M(-1.52 + i * 0.08, 0.91, 4.0));
    }
    // 3 bar shot (two balls + iron bar) at x 0
    b.add(new THREE.SphereGeometry(0.11, 12, 10), ironBallM, M(-1.14, 0.91, 4.0));
    b.add(new THREE.SphereGeometry(0.11, 12, 10), ironBallM, M(-0.86, 0.91, 4.0));
    b.add(new THREE.CylinderGeometry(0.03, 0.03, 0.28, 8), ironDarkM,
      new THREE.Matrix4().makeRotationZ(Math.PI / 2).setPosition(-1.0, 0.91, 4.0));
    // 4 grape shot (canvas bag of small balls) at x 0.44
    b.add(new THREE.CylinderGeometry(0.13, 0.16, 0.3, 10), canvasM, M(-0.56, 0.95, 4.0));
    for (let i = 0; i < 3; i++) {
      b.add(new THREE.SphereGeometry(0.05, 8, 6), ironBallM, M(-0.62 + i * 0.06, 1.12, 4.0));
    }
    // 5 langrage (canvas bag + nails sticking out) at x 0.88
    b.add(new THREE.CylinderGeometry(0.13, 0.16, 0.3, 10), canvasDarkM, M(-0.12, 0.95, 4.0));
    for (let i = 0; i < 3; i++) {
      b.add(new THREE.CylinderGeometry(0.012, 0.012, 0.22, 5), ironDarkM,
        new THREE.Matrix4().makeRotationZ(0.5 + i * 0.2).setPosition(-0.12, 1.12, 4.0));
    }
  }
  // ---- deck props (HARUS BANYAK, rapi): barrels + crates + rope coils ----
  const barrel = (x: number, z: number) => {
    b.add(new THREE.CylinderGeometry(0.32, 0.36, 0.85, 12), barrelM, M(x, 0.43, z));
    b.add(new THREE.TorusGeometry(0.34, 0.02, 6, 14), barrelBandM, M(x, 0.2, z));
    b.add(new THREE.TorusGeometry(0.34, 0.02, 6, 14), barrelBandM, M(x, 0.65, z));
  };
  const crate = (x: number, z: number, s = 0.6) => {
    b.add(boxGeo(V(-s / 2, 0, -s / 2), V(s / 2, s, s / 2)), crateM, M(x, 0, z));
    b.add(boxGeo(V(-s / 2, s * 0.45, -s / 2 - 0.01), V(s / 2, s * 0.55, s / 2 + 0.01)), crateDarkM, M(x, 0, z));
  };
  barrel(-2.4, -8); barrel(-2.4, 8.5); barrel(1.8, -10.5); barrel(-1.8, 11);
  barrel(2.3, 4.6); // foreground accent for the S1 hook (south deck) — the crate here read as a blank tan box in S2, deleted
  crate(1.9, -7.5); crate(2.3, 9.5, 0.7); crate(-2.2, 10.8, 0.5);
  barrel(24 + 1.5, -11); barrel(24 - 1.5, -1); barrel(24 + 1.8, -8.5);
  crate(24 - 1.8, -11.5, 0.7); crate(24 + 1.8, -3, 0.6); crate(24 - 1.6, -4, 0.5);
  barrel(-24 - 1.5, -2); barrel(-24 + 1.5, 8); crate(-24 + 1.8, -4, 0.6);
  // rope coils (torus flat on deck)
  for (const [rx, rz] of [[-1.5, -3], [1.5, 7.5], [24 + 1.2, -7]] as const) {
    b.add(new THREE.TorusGeometry(0.3, 0.09, 8, 16), ropeM, M(rx, 0.09, rz));
  }
  // spyglass on the rail near ROOK (S2) — brass tube
  b.add(new THREE.CylinderGeometry(0.04, 0.05, 0.5, 10), brassM,
    new THREE.Matrix4().makeRotationZ(Math.PI / 2 - 0.3).setPosition(1.2, 1.0, 2.2));
  // ---- lanterns (world.ts "fire" interface: warm lantern glow, not a campfire) ----
  const fire = new THREE.Group();
  fire.visible = false;
  root.add(fire);
  const flameGeo = new THREE.SphereGeometry(0.09, 10, 8);
  const flameMat = new THREE.MeshBasicMaterial({ color: "#ffcf7a" });
  const flames: THREE.Mesh[] = [];
  for (const [lx, ly, lz] of [[0, 3.0, 0], [0, 2.6, 11], [24, 2.6, -6]] as const) {
    // lantern post + cage + glowing bulb
    b.add(new THREE.CylinderGeometry(0.04, 0.04, 1.2, 6), ironDarkM, M(lx, ly - 0.6, lz));
    b.add(boxGeo(V(lx - 0.12, ly - 0.15, lz - 0.12), V(lx + 0.12, ly + 0.15, lz + 0.12)), ironDarkM);
    const flm = new THREE.Mesh(flameGeo, flameMat);
    flm.position.set(lx, ly, lz);
    flm.layers.set(0);
    fire.add(flm);
    flames.push(flm);
    b.add(new THREE.SphereGeometry(0.1, 10, 8), lanternGlowM, M(lx, ly, lz));
  }
  const embers = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.05, 10),
    new THREE.MeshBasicMaterial({ color: "#ff7a1a" }));
  embers.position.set(0, 2.9, 0);
  embers.layers.set(0);
  fire.add(embers);

  b.build(root);
  return {
    fire, flames, embers, grassMats: [],
    merchantMast: merchantRefs.mainMast,
    merchantSailIntact: merchantRefs.sailIntact,
    merchantSailTorn: merchantRefs.sailTorn,
  };
};
export const buildScientist = buildSlotMachines;
export const buildRandomNumbers = buildSlotMachines;
