// Static scenery for Video 101 — "What the Grave Bell Really Meant".
// ONE Victorian cemetery world (y=0 ground; cameras mostly south (+z) or
// west (-x) looking north/east — never inside a wall or a tree):
// - CHURCH + BELL TOWER north at (0,-28): stone nave (10x7 m) + square
//   tower (4x4 m, 18 m tall) with arched belfry openings + spire.
// - HERO GRAVE (0,0): open pit (dark hole 2.2x0.9 m) + earth mound beside
//   it + coffin on trestles + BELL POLE at (0.9,-0.6) with a BRASS BELL
//   (live Group — world.ts swings it via bellSwingAt) + rope/string from
//   the bell down into the pit.
// - SAFETY-COFFIN CUTAWAY set at (-6,2): open coffin showing a small bell,
//   a breathing pipe and a ladder inside.
// - GUTSMUTH cross-section at (-10,-6): earth block cut open (front face
//   removed), a coffin inside with GUTSMUTH sitting up eating soup, a pipe
//   rising to the surface with a soup bowl + beer mug on top.
// - VESTER set at (6,2): coffin + LADDER leaning out of the pit + peephole
//   tube + small bell on a post.
// - KARNICE set at (4,-4): grave + GLASS BALL on the chest mound + FLAG on
//   a short pole (live mesh — world.ts scales it via flagPopAt) + small bell.
// - SEXTON'S HUT at (12,-10): stone hut (4x3 m) with a WOODEN DOOR on the
//   west face + a doorbell string + a small bell above the door.
// - ~40 varied gravestones (cross / rounded / obelisk / arched, grey stone,
//   seeded), ~10 layered yew trees (dark green cones + trunks), iron fence
//   + gate around the yard (x ±20, z -24..14), 8 mourning lantern posts,
//   blade grass tufts, a gravel path from the gate (0,14) to the hero grave.
// Refs: highgate-cemetery.jpg (varied gravestones, overgrown, tall bare
// trees), coffin-19th-century.jpg (hexagonal dark wood coffin, metal
// handles), safety-coffin-diagram.jpg (patent diagram: coffin + vertical
// pipe + bell B on pole), taberger-1829.jpg, brass-bell-rope.jpg,
// church-belltower.jpg, gravedigger.webp, stethoscope-1800s.jpg.
// Anti-flicker: ground/path planes sit 0.05-0.1 m apart, never coplanar.
// Camera safety: no tall prop within 5 m of any camera path (cameras stay
// south/west of their subjects, looking north/east; trees + church are at
// the edges, gravestones are low ~1 m).
import * as THREE from "three";
import { Batch, V, lam, boxGeo, Kit, Ray } from "./build";
import { rng } from "./paint";

export type SlotSet = {
  fire: THREE.Group; flames: THREE.Mesh[]; embers: THREE.Mesh;
  grassMats: THREE.MeshLambertMaterial[];
  bellGroup: THREE.Group | null; karniceFlag: THREE.Mesh | null; karniceBall: THREE.Mesh | null;
};
export type ScientistSet = SlotSet;
export type RandomSet = SlotSet;
const M = (x: number, y: number, z: number, ry = 0) =>
  new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z);
const T = (x: number, y: number, z: number) => new THREE.Matrix4().makeTranslation(x, y, z);

export const buildSlotMachines = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []): SlotSet => {
  const b = new Batch(), r = rng(101);
  void kit; void rays; void r;
  // ---- materials (keys prefixed "gb" — lam() caches globally, must not
  // collide with other videos' keys) ----
  const grassM = lam("gbGrass", () => ({ color: "#4a7a3a" }));
  const grassDarkM = lam("gbGrassDark", () => ({ color: "#3a6a30" }));
  const grassDryM = lam("gbGrassDry", () => ({ color: "#6a8a3a" }));
  const pathM = lam("gbPath", () => ({ color: "#9a8a6a" }));
  const pathDarkM = lam("gbPathDark", () => ({ color: "#7a6a4a" }));
  const stoneM = lam("gbStone", () => ({ color: "#8a8a84" }));
  const stoneDarkM = lam("gbStoneDark", () => ({ color: "#6a6a64" }));
  const stoneLightM = lam("gbStoneLight", () => ({ color: "#a8a8a0" }));
  const stoneWarmM = lam("gbStoneWarm", () => ({ color: "#9a8a78" }));
  const churchM = lam("gbChurch", () => ({ color: "#8a7a68" }));
  const churchDarkM = lam("gbChurchDark", () => ({ color: "#6a5a48" }));
  const roofM = lam("gbRoof", () => ({ color: "#4a3a48" }));
  const roofDarkM = lam("gbRoofDark", () => ({ color: "#3a2a38" }));
  const woodM = lam("gbWood", () => ({ color: "#5a3a22" }));
  const woodDarkM = lam("gbWoodDark", () => ({ color: "#3a2414" }));
  const woodLightM = lam("gbWoodLight", () => ({ color: "#7a5230" }));
  const coffinM = lam("gbCoffin", () => ({ color: "#2a1a12" }));
  const coffinTrimM = lam("gbCoffinTrim", () => ({ color: "#c8a24a" }));
  const ironM = lam("gbIron", () => ({ color: "#2a2a30" }));
  const ironDarkM = lam("gbIronDark", () => ({ color: "#1a1a20" }));
  const brassM = lam("gbBrass", () => ({ color: "#c8a24a" }));
  const brassDarkM = lam("gbBrassDark", () => ({ color: "#8a6a2a" }));
  const bellM = lam("gbBell", () => ({ color: "#d8b45a" }));
  const ropeM = lam("gbRope", () => ({ color: "#a8885a" }));
  const earthM = lam("gbEarth", () => ({ color: "#4a3220" }));
  const earthDarkM = lam("gbEarthDark", () => ({ color: "#33241a" }));
  const earthLightM = lam("gbEarthLight", () => ({ color: "#5a4028" }));
  const yewM = lam("gbYew", () => ({ color: "#1e4a24" }));
  const yewDarkM = lam("gbYewDark", () => ({ color: "#14331a" }));
  const yewLightM = lam("gbYewLight", () => ({ color: "#2a5a30" }));
  const trunkM = lam("gbTrunk", () => ({ color: "#3a2a1a" }));
  const glassM = lam("gbGlass", () => ({ color: "#bfe4ff", emissive: "#6aa8cc", emissiveIntensity: 0.35 }));
  const flagRedM = lam("gbFlagRed", () => ({ color: "#c0353a" }));
  const flagWhiteM = lam("gbFlagWhite", () => ({ color: "#f4f1ea" }));
  const doorM = lam("gbDoor", () => ({ color: "#4a3220" }));
  const windowM = lam("gbWindow", () => ({ color: "#ffd98a", emissive: "#ffcf7a", emissiveIntensity: 0.8 }));
  const windowDarkM = lam("gbWindowDark", () => ({ color: "#2a3444" }));
  const lanternGlowM = lam("gbLanternGlow", () => ({ color: "#ffd98a", emissive: "#ffcf7a", emissiveIntensity: 2.0 }));
  const soupM = lam("gbSoup", () => ({ color: "#c8a24a" }));
  const bowlM = lam("gbBowl", () => ({ color: "#f4f1ea" }));
  const flowerM = lam("gbFlower", () => ({ color: "#c25a7a" }));
  const flowerWhiteM = lam("gbFlowerWhite", () => ({ color: "#f4f1ea" }));

  // ---- cylinder between two points (poles / pipes / rails) ----
  const strut = (p1: [number, number, number], p2: [number, number, number], rad: number, mat: THREE.Material) => {
    const a = new THREE.Vector3(...p1), c = new THREE.Vector3(...p2);
    const dir = c.clone().sub(a), len = dir.length();
    const geo = new THREE.CylinderGeometry(rad, rad, len, 6);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    const m = new THREE.Matrix4().compose(a.clone().add(c).multiplyScalar(0.5), q, new THREE.Vector3(1, 1, 1));
    b.add(geo, mat, m);
  };
  const strutG = (g: THREE.Group, p1: [number, number, number], p2: [number, number, number], rad: number, mat: THREE.Material) => {
    const a = new THREE.Vector3(...p1), c = new THREE.Vector3(...p2);
    const dir = c.clone().sub(a), len = dir.length();
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, len, 6), mat);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    mesh.position.copy(a.clone().add(c).multiplyScalar(0.5));
    g.add(mesh);
  };

  // ================= GROUND + PATH =================
  // RONDE 2 ROOT FIX (8 Des 2026): the old single 500x500 m slab SEALED
  // the Gutsmuth pit — its top face at y=0 capped the whole cross-section,
  // so from ANY above-ground camera the pit read as flat grass (proven by
  // a steep 50-degree still: rim + pipe visible, pit interior still flat
  // green). The ground is now 4 tiles leaving a rectangular HOLE exactly
  // over the pit footprint (x -11.6..-8.4, z -7..-5), for BOTH layers
  // (the dark layer at y -0.12..-0.08 would otherwise cap it 8 cm down).
  // Tiles only meet edge-to-edge (no overlap), so no z-fighting on the
  // top faces; the slab edge faces around the hole read as the cut edge
  // of the ground. Nothing else frames this hole: only S6 looks at it.
  b.add(boxGeo(V(-250, -0.25, -250), V(-11.6, 0, 250)), grassM); // west of the pit
  b.add(boxGeo(V(-8.4, -0.25, -250), V(250, 0, 250)), grassM); // east of the pit
  b.add(boxGeo(V(-11.6, -0.25, -250), V(-8.4, 0, -7)), grassM); // north strip
  b.add(boxGeo(V(-11.6, -0.25, -5), V(-8.4, 0, 250)), grassM); // south strip
  b.add(boxGeo(V(-250, -0.12, -250), V(-11.6, -0.08, 250)), grassDarkM); // west (dark layer)
  b.add(boxGeo(V(-8.4, -0.12, -250), V(250, -0.08, 250)), grassDarkM); // east (dark layer)
  b.add(boxGeo(V(-11.6, -0.12, -250), V(-8.4, -0.08, -7)), grassDarkM); // north strip (dark layer)
  b.add(boxGeo(V(-11.6, -0.12, -5), V(-8.4, -0.08, 250)), grassDarkM); // south strip (dark layer)
  // gravel path: gate (0,14) -> hero grave (0,0) -> church (0,-28)
  b.add(boxGeo(V(-1.1, 0.02, -28), V(1.1, 0.06, 14)), pathM);
  b.add(boxGeo(V(-0.7, 0.06, -28), V(0.7, 0.09, 14)), pathDarkM);
  // side paths to the sets
  b.add(boxGeo(V(-8.4, 0.02, -6.6), V(-5.5, 0.06, -5.4)), pathM); // to Gutsmuth (ends at the block's east wall — must NOT bridge the open pit)
  b.add(boxGeo(V(3.5, 0.02, -4.6), V(6.5, 0.06, -3.4)), pathM); // to Karnice
  b.add(boxGeo(V(11.5, 0.02, -10.6), V(12.5, 0.06, -3.4)), pathM); // to the hut
  // blade grass tufts (HARUS BANYAK, rapi): thin crossed blades scattered,
  // kept off the path and off the camera corridors (south of the grave).
  for (let i = 0; i < 220; i++) {
    const a = r() * Math.PI * 2, d = 3 + r() * 17;
    const x = Math.cos(a) * d, z = Math.sin(a) * d - 6;
    if (Math.abs(x) < 1.6 && z > -28 && z < 14) continue; // keep the path clear
    if (Math.hypot(x - 0, z - 0) < 2.2) continue; // hero grave clear
    if (Math.hypot(x + 6, z - 2) < 2.0) continue; // cutaway clear
    if (Math.hypot(x + 10, z + 6) < 3.0) continue; // Gutsmuth clear
    if (Math.hypot(x - 6, z - 2) < 2.0) continue; // Vester clear
    if (Math.hypot(x - 4, z + 4) < 2.0) continue; // Karnice clear
    if (Math.hypot(x - 12, z + 10) < 3.0) continue; // hut clear
    const h = 0.25 + r() * 0.25, w = 0.05 + r() * 0.03;
    const mat = r() < 0.7 ? grassM : (r() < 0.5 ? grassDarkM : grassDryM);
    b.add(boxGeo(V(-w, 0, -w), V(w, h, w)), mat, M(x, 0.06, z, r() * Math.PI));
    b.add(boxGeo(V(-w, 0, -w), V(w, h * 0.8, w)), mat, M(x + 0.08, 0.06, z + 0.05, r() * Math.PI + 0.8));
  }

  // ================= CHURCH + BELL TOWER (0,-28) =================
  {
    // nave: stone box + pitched roof + arched windows + door
    b.add(boxGeo(V(-5, 0, -31), V(5, 6, -25)), churchM);
    b.add(boxGeo(V(-5.3, 6, -31.3), V(5.3, 6.3, -24.7)), churchDarkM); // cornice
    // roof: two slabs meeting at the ridge (y 8.5). v2 fix: the box dims
    // were swapped (X=hypot(dx,dz), Z=hypot(dx,dy)) and the rotation sign
    // was wrong, so a giant dark plane cut across the frame corner.
    const roofSlab = (x0: number, x1: number, z0: number, z1: number, y0: number, y1: number) => {
      const dx = x1 - x0, dz = z1 - z0, dy = y1 - y0;
      const geo = new THREE.BoxGeometry(Math.abs(dx), 0.18, Math.hypot(dz, dy));
      const m = new THREE.Matrix4().makeRotationX(-Math.atan2(dy, dz)).setPosition((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
      b.add(geo, roofM, m);
    };
    roofSlab(-5.4, 5.4, -31.2, -28, 6.3, 8.6);
    roofSlab(-5.4, 5.4, -28, -24.8, 8.6, 6.3);
    // tower: square, 18 m, at the west end (-4,-28); belfry openings + spire
    b.add(boxGeo(V(-6, 0, -30), V(-2, 14, -26)), churchM);
    b.add(boxGeo(V(-6.2, 14, -30.2), V(-1.8, 14.3, -25.8)), churchDarkM);
    for (const [wx, wz] of [[-5.9, -28], [-2.1, -28], [-4, -29.9], [-4, -26.1]] as const) {
      b.add(boxGeo(V(wx - 0.45, 11.5, wz - 0.45), V(wx + 0.45, 13.2, wz + 0.45)), windowDarkM);
    }
    // spire (4-sided pyramid)
    const spire = new THREE.ConeGeometry(3.1, 4.5, 4);
    b.add(spire, roofDarkM, new THREE.Matrix4().makeRotationY(Math.PI / 4).setPosition(-4, 16.5, -28));
    // cross on the spire
    b.add(boxGeo(V(-4.05, 18.6, -28.05), V(-3.95, 19.6, -27.95)), brassM);
    b.add(boxGeo(V(-4.5, 19.0, -28.05), V(-3.5, 19.1, -27.95)), brassM);
    // nave windows (arched: box + half-cylinder top) + door
    for (const wx of [-3, 0, 3]) {
      b.add(boxGeo(V(wx - 0.5, 2, -24.95), V(wx + 0.5, 4.5, -24.85)), windowM);
      b.add(new THREE.CylinderGeometry(0.5, 0.5, 0.1, 10), windowM,
        new THREE.Matrix4().makeRotationX(Math.PI / 2).setPosition(wx, 4.5, -24.9));
    }
    b.add(boxGeo(V(-0.9, 0, -24.95), V(0.9, 3.2, -24.85)), doorM);
    b.add(new THREE.CylinderGeometry(0.9, 0.9, 0.1, 12), doorM,
      new THREE.Matrix4().makeRotationX(Math.PI / 2).setPosition(0, 3.2, -24.9));
    // churchyard wall low + gate posts near the church
    b.add(boxGeo(V(-8, 0, -24.4), V(8, 1.1, -24.2)), stoneDarkM);
  }

  // ================= HERO GRAVE (0,0) =================
  {
    // open pit: dark hole (recessed box) + earth rim
    b.add(boxGeo(V(-1.1, -1.4, -0.45), V(1.1, 0.02, 0.45)), earthDarkM);
    b.add(boxGeo(V(-1.25, 0.02, -0.6), V(1.25, 0.14, 0.6)), earthM); // rim lip
    b.add(boxGeo(V(-1.1, 0.02, -0.45), V(1.1, 0.1, 0.45)), earthDarkM); // inner dark
    // earth mound beside the pit (fresh-dug pile)
    const mound = new THREE.SphereGeometry(1.1, 12, 8);
    mound.scale(1.4, 0.45, 0.9);
    b.add(mound, earthM, M(-2.2, 0.05, 0.6));
    const mound2 = new THREE.SphereGeometry(0.7, 10, 8);
    mound2.scale(1.2, 0.4, 0.8);
    b.add(mound2, earthLightM, M(-1.9, 0.05, -0.7));
    // shovel stuck in the mound
    strut([-2.0, 0.3, 0.4], [-1.7, 1.5, 0.3], 0.03, woodLightM);
    b.add(boxGeo(V(-1.85, 1.4, 0.22), V(-1.55, 1.75, 0.38)), ironDarkM);
    // coffin on trestles beside the pit (hexagonal, dark wood, brass handles)
    const coffinAt = (cx: number, cz: number, ry: number) => {
      const m = new THREE.Matrix4().makeRotationY(ry).setPosition(cx, 0.55, cz);
      b.add(boxGeo(V(-1.05, -0.25, -0.35), V(1.05, 0.25, 0.35)), coffinM, m);
      // thin gold edge strips along the long sides (NOT a full gold top —
      // the v1 full gold top read as a yellow bench/tabletop in stills)
      b.add(boxGeo(V(-1.05, 0.25, -0.38), V(1.05, 0.30, -0.32)), coffinTrimM, m);
      b.add(boxGeo(V(-1.05, 0.25, 0.32), V(1.05, 0.30, 0.38)), coffinTrimM, m);
      // lid ridge
      b.add(boxGeo(V(-0.9, 0.32, -0.12), V(0.9, 0.42, 0.12)), coffinM, m);
      // brass handles on both sides
      for (const sz of [-0.38, 0.38]) {
        b.add(new THREE.TorusGeometry(0.09, 0.02, 6, 12), brassM, M(cx, 0.55, cz + sz));
      }
      // trestles (two X-legs)
      for (const tx of [-0.7, 0.7]) {
        strut([cx + tx - 0.25, 0, cz - 0.3], [cx + tx + 0.25, 0.55, cz + 0.3], 0.04, woodDarkM);
        strut([cx + tx + 0.25, 0, cz - 0.3], [cx + tx - 0.25, 0.55, cz + 0.3], 0.04, woodDarkM);
      }
    };
    // north-east of the pit, long axis north-south (narrow profile to the
    // south cameras) — v1 had it at (1.6,1.6) where it filled the right
    // third of the S1 hook frame as a blank grey box.
    coffinAt(2.8, -1.2, 1.2);
    // headstone at the grave head (arched, with a small cross) — DIAGNOSED
    // (diag4): the tall headstone ON the hook camera axis read as a giant
    // blank grey slab filling the hook's right third. Fix: smaller, lower,
    // and shifted WEST off the axis (-1.0,-1.9) so it reads as a normal
    // background gravestone, not a wall.
    b.add(boxGeo(V(-1.35, 0, -1.97), V(-0.65, 0.85, -1.83)), stoneLightM);
    b.add(new THREE.CylinderGeometry(0.35, 0.35, 0.14, 12), stoneLightM,
      new THREE.Matrix4().makeRotationX(Math.PI / 2).setPosition(-1.0, 0.85, -1.9));
    b.add(boxGeo(V(-1.05, 0.9, -1.94), V(-0.95, 1.15, -1.86)), stoneDarkM);
    b.add(boxGeo(V(-1.17, 1.0, -1.94), V(-0.83, 1.06, -1.86)), stoneDarkM);
    // flowers on the mound
    for (let i = 0; i < 6; i++) {
      const a = r() * Math.PI * 2;
      b.add(new THREE.SphereGeometry(0.06, 8, 6), i % 2 ? flowerM : flowerWhiteM,
        M(-2.2 + Math.cos(a) * 0.7, 0.5, 0.6 + Math.sin(a) * 0.45));
    }
  }

  // ---- bell pole + LIVE brass bell (hero grave, (0.9,-0.6)) ----
  // The bell hangs in a Group so world.ts can swing it (bellSwingAt).
  const bellGroup = new THREE.Group();
  bellGroup.position.set(0.9, 2.1, -0.6);
  root.add(bellGroup);
  {
    // pole + crossbar (static, in the batch)
    strut([0.9, 0, -0.6], [0.9, 2.3, -0.6], 0.05, woodDarkM);
    strut([0.5, 2.25, -0.6], [1.3, 2.25, -0.6], 0.04, woodDarkM);
    // string from the bell down into the pit
    strut([0.9, 2.05, -0.6], [0.4, 0.1, -0.2], 0.012, ropeM);
    // bell (in the live group): classic bell profile — dome + skirt + clapper
    const bellGeo = new THREE.CylinderGeometry(0.09, 0.22, 0.3, 14);
    const bell = new THREE.Mesh(bellGeo, bellM);
    bell.position.set(0, -0.12, 0);
    bellGroup.add(bell);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 8), bellM);
    dome.position.set(0, 0.05, 0);
    bellGroup.add(dome);
    const clapper = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), brassDarkM);
    clapper.position.set(0, -0.32, 0);
    bellGroup.add(clapper);
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.015, 6, 10), brassDarkM);
    loop.position.set(0, 0.12, 0);
    bellGroup.add(loop);
  }

  // ================= SAFETY-COFFIN CUTAWAY (-6,2) =================
  {
    // open coffin on the ground, lid leaning against it, showing the inside:
    // a small bell + a breathing pipe + a ladder.
    const m = new THREE.Matrix4().makeRotationY(0.3).setPosition(-6, 0.15, 2);
    b.add(boxGeo(V(-1.05, -0.15, -0.35), V(1.05, 0.15, 0.35)), coffinM, m);
    // thin gold edge strips (same fix as the hero coffin — no full gold top)
    b.add(boxGeo(V(-1.05, 0.15, -0.38), V(1.05, 0.20, -0.32)), coffinTrimM, m);
    b.add(boxGeo(V(-1.05, 0.15, 0.32), V(1.05, 0.20, 0.38)), coffinTrimM, m);
    // lid leaning on the coffin's north side
    b.add(boxGeo(V(-1.05, 0, -0.06), V(1.05, 0.3, 0.06)), woodDarkM,
      new THREE.Matrix4().makeRotationX(-0.5).makeRotationY(0.3).setPosition(-6, 0.35, 1.55));
    // small bell inside the coffin (on a tiny post) — BIGGER so it reads
    strut([-6.7, 0.3, 1.9], [-6.7, 0.85, 1.9], 0.025, woodDarkM);
    b.add(new THREE.CylinderGeometry(0.08, 0.17, 0.22, 10), bellM, M(-6.7, 0.72, 1.9));
    // breathing pipe rising from the coffin — BRASS + thicker so it reads
    strut([-5.4, 0.3, 2.1], [-5.4, 1.9, 2.1], 0.07, brassM);
    b.add(new THREE.CylinderGeometry(0.11, 0.11, 0.14, 10), brassM, M(-5.4, 1.95, 2.1));
    // ladder LEANING UP against the coffin's south side (v1 lay flat and
    // vanished under the gold top) — rungs visible
    strut([-6.9, 0.3, 2.5], [-6.9, 1.5, 2.0], 0.03, woodLightM);
    strut([-6.5, 0.3, 2.5], [-6.5, 1.5, 2.0], 0.03, woodLightM);
    for (let i = 0; i < 4; i++) {
      const u = i / 3;
      strut([-6.9, 0.3 + 1.2 * u, 2.5 - 0.5 * u], [-6.5, 0.3 + 1.2 * u, 2.5 - 0.5 * u], 0.02, woodLightM);
    }
    // rope/string coiled beside the coffin
    b.add(new THREE.TorusGeometry(0.18, 0.05, 8, 14), ropeM, M(-5.2, 0.08, 2.8));
  }

  // ================= GUTSMUTH CROSS-SECTION (-10,-6) =================
  {
    // earth block cut open (front face removed): the coffin sits inside at
    // y -1.6, GUTSMUTH (cast.ts, mode "sit") eats soup in it; a pipe rises
    // to the surface with a soup bowl + beer mug on top.
    // ROOT FIX (Video 101 S6, 8 Des 2026): the old "block base" was a SOLID
    // box — boxGeo closes all 5 faces, so the "front face removed" comment
    // was false and the coffin + GUTSMUTH sat INSIDE solid earth, invisible
    // from every angle (verified numerically: sightlines to Gutsmuth cross
    // the front plane inside the solid face). Rebuilt as a genuinely hollow
    // cross-section: floor + back + west + east walls, SOUTH face (+z) fully
    // open so the camera looks INTO the cut. Floor top (-1.75) meets the
    // coffin bottom exactly, so nothing floats.
    b.add(boxGeo(V(-11.6, -2.2, -7.0), V(-8.4, -1.75, -5.0)), earthDarkM); // floor
    b.add(boxGeo(V(-11.6, -2.2, -7.0), V(-8.4, 0.02, -6.9)), earthM); // back wall (north)
    b.add(boxGeo(V(-11.6, -2.2, -7.0), V(-11.5, 0.02, -5.0)), earthDarkM); // west wall
    b.add(boxGeo(V(-8.5, -2.2, -7.0), V(-8.4, 0.02, -5.0)), earthDarkM); // east wall
    // top rim frame (proud of the grass) so the cut reads as a solid earth
    // mass with a rectangular opening — NOT a flat wooden platform. South
    // side has NO rim: that is the open cut face.
    b.add(boxGeo(V(-11.6, 0.02, -7.0), V(-8.4, 0.14, -6.75)), earthLightM); // rim north
    b.add(boxGeo(V(-11.6, 0.02, -7.0), V(-11.35, 0.14, -5.0)), earthLightM); // rim west
    b.add(boxGeo(V(-8.65, 0.02, -7.0), V(-8.4, 0.14, -5.0)), earthLightM); // rim east
    // coffin inside the block (lid off, leaning on the block edge)
    b.add(boxGeo(V(-11.0, -1.75, -6.5), V(-9.0, -1.45, -5.5)), coffinM);
    b.add(boxGeo(V(-11.05, -1.45, -6.55), V(-8.95, -1.38, -5.45)), coffinTrimM);
    // soup pipe: from the coffin up to the surface, with a bowl + mug on top
    strut([-10.9, -1.5, -5.8], [-10.9, 0.9, -5.8], 0.06, brassDarkM);
    b.add(new THREE.CylinderGeometry(0.16, 0.12, 0.12, 10), bowlM, M(-10.9, 0.95, -5.8));
    b.add(new THREE.CylinderGeometry(0.11, 0.11, 0.05, 10), soupM, M(-10.9, 1.0, -5.8));
    // beer mug on the WEST rim (was floating over the open pit on the old
    // solid block top — the top face is gone now, so it needs the rim).
    b.add(new THREE.CylinderGeometry(0.07, 0.07, 0.22, 10), woodLightM, M(-11.47, 0.25, -5.8)); // beer mug
    b.add(new THREE.CylinderGeometry(0.09, 0.09, 0.03, 10), woodDarkM, M(-11.47, 0.37, -5.8));
    // sausages on a plate beside the pipe — on the NORTH rim (same reason).
    b.add(new THREE.CylinderGeometry(0.14, 0.14, 0.03, 10), bowlM, M(-10.2, 0.15, -6.87));
    for (let i = 0; i < 3; i++) {
      b.add(new THREE.CylinderGeometry(0.03, 0.03, 0.22, 6), soupM,
        new THREE.Matrix4().makeRotationZ(Math.PI / 2).setPosition(-10.25 + i * 0.07, 0.18, -6.87));
    }
  }

  // ================= VESTER SET (6,2) =================
  {
    // coffin in an open pit + LADDER leaning out + peephole tube + small bell
    b.add(boxGeo(V(5.0, -1.2, 1.55), V(7.0, 0.02, 2.45)), earthDarkM); // pit
    b.add(boxGeo(V(4.85, 0.02, 1.4), V(7.15, 0.12, 2.6)), earthM); // rim
    b.add(boxGeo(V(5.1, -1.0, 1.65), V(6.9, -0.7, 2.35)), coffinM); // coffin in the pit
    // ladder: leaning from the pit floor up to the south edge (RAKA climbs it)
    strut([5.7, -0.9, 2.0], [5.7, 1.3, 3.1], 0.035, woodLightM);
    strut([6.3, -0.9, 2.0], [6.3, 1.3, 3.1], 0.035, woodLightM);
    for (let i = 0; i < 5; i++) {
      const u = i / 4;
      strut([5.7, -0.9 + 2.2 * u, 2.0 + 1.1 * u], [6.3, -0.9 + 2.2 * u, 2.0 + 1.1 * u], 0.02, woodLightM);
    }
    // peephole tube (brass, angled down into the coffin)
    strut([6.9, 0.1, 1.7], [6.5, 1.0, 1.7], 0.045, brassM);
    // small bell on a short post + string into the pit
    strut([7.3, 0, 1.6], [7.3, 1.5, 1.6], 0.03, woodDarkM);
    b.add(new THREE.CylinderGeometry(0.06, 0.13, 0.18, 10), bellM, M(7.3, 1.35, 1.6));
    strut([7.3, 1.25, 1.6], [6.6, -0.6, 2.0], 0.01, ropeM);
    // headstone
    b.add(boxGeo(V(5.55, 0, 0.9), V(6.45, 1.1, 1.05)), stoneM);
    b.add(new THREE.CylinderGeometry(0.45, 0.45, 0.15, 12), stoneM,
      new THREE.Matrix4().makeRotationX(Math.PI / 2).setPosition(6.0, 1.1, 0.97));
  }

  // ================= KARNICE SET (4,-4) =================
  let karniceFlag: THREE.Mesh | null = null;
  let karniceBall: THREE.Mesh | null = null;
  {
    // low grave mound + GLASS BALL on the chest + FLAG on a short pole +
    // small bell. The flag is a LIVE mesh (world.ts scales it via flagPopAt).
    const mound = new THREE.SphereGeometry(1.0, 12, 8);
    mound.scale(1.3, 0.35, 0.8);
    b.add(mound, earthM, M(4, 0.05, -4));
    b.add(boxGeo(V(3.4, 0, -4.5), V(4.6, 0.25, -3.5)), stoneDarkM); // slab edge
    // glass ball (on the mound, where the chest would be)
    karniceBall = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 10), glassM);
    karniceBall.position.set(4, 0.45, -4);
    root.add(karniceBall);
    // flag pole + flag (flag starts scale 0 — world.ts pops it at f1106)
    strut([4.9, 0, -4.6], [4.9, 1.6, -4.6], 0.025, woodDarkM);
    karniceFlag = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.35, 0.03), flagRedM);
    karniceFlag.position.set(5.2, 1.4, -4.6);
    karniceFlag.scale.set(0.001, 0.001, 0.001);
    root.add(karniceFlag);
    // small bell on a post beside the mound
    strut([3.1, 0, -4.7], [3.1, 1.2, -4.7], 0.03, woodDarkM);
    b.add(new THREE.CylinderGeometry(0.06, 0.12, 0.16, 10), bellM, M(3.1, 1.05, -4.7));
    strut([3.1, 0.95, -4.7], [4.0, 0.4, -4.2], 0.01, ropeM);
    // headstone (obelisk)
    b.add(boxGeo(V(3.7, 0, -5.3), V(4.3, 1.5, -4.9)), stoneLightM);
    const obTop = new THREE.ConeGeometry(0.32, 0.5, 4);
    b.add(obTop, stoneLightM, new THREE.Matrix4().makeRotationY(Math.PI / 4).setPosition(4.0, 1.75, -5.1));
  }

  // ================= SEXTON'S HUT (12,-10) =================
  {
    // stone hut (4x3 m) with a WOODEN DOOR on the WEST face + a doorbell
    // string + a small bell above the door (S13 doorbell analogy).
    b.add(boxGeo(V(10, 0, -11.5), V(14, 3.2, -8.5)), stoneWarmM);
    b.add(boxGeo(V(9.8, 3.2, -11.7), V(14.2, 3.4, -8.3)), stoneDarkM); // cornice
    const hutRoof = new THREE.ConeGeometry(3.4, 1.6, 4);
    b.add(hutRoof, roofDarkM, new THREE.Matrix4().makeRotationY(Math.PI / 4).setPosition(12, 4.2, -10));
    // door on the west face (x=10), arched top
    b.add(boxGeo(V(9.95, 0, -10.7), V(10.05, 2.2, -9.3)), doorM);
    b.add(new THREE.CylinderGeometry(0.7, 0.7, 0.1, 12), doorM,
      new THREE.Matrix4().makeRotationZ(Math.PI / 2).setPosition(10.0, 2.2, -10));
    b.add(new THREE.SphereGeometry(0.05, 8, 6), brassM, M(9.9, 1.1, -9.5)); // knob
    // doorbell: string + small bell above the door
    strut([9.9, 2.4, -9.7], [9.9, 1.6, -9.7], 0.012, ropeM);
    b.add(new THREE.CylinderGeometry(0.05, 0.1, 0.13, 10), bellM, M(9.9, 2.5, -9.7));
    // window (warm, lit at night) on the south face
    b.add(boxGeo(V(11.2, 1.2, -8.45), V(12.8, 2.2, -8.35)), windowM);
    // chimney + wood pile + tools by the hut
    b.add(boxGeo(V(13.2, 3.2, -11.0), V(13.8, 4.6, -10.4)), stoneDarkM);
    b.add(boxGeo(V(13.15, 4.6, -11.05), V(13.85, 4.75, -10.35)), stoneM);
    for (let i = 0; i < 4; i++) {
      b.add(new THREE.CylinderGeometry(0.09, 0.09, 0.9, 8), woodM,
        new THREE.Matrix4().makeRotationZ(Math.PI / 2).setPosition(10.6, 0.1 + i * 0.19, -8.0));
    }
  }

  // ================= GRAVESTONES (~40, varied, seeded) =================
  {
    const spots: [number, number][] = [];
    let guard = 0;
    while (spots.length < 40 && guard++ < 600) {
      const x = -19 + r() * 38, z = -22 + r() * 34;
      if (Math.abs(x) < 1.6 && z > -28 && z < 14) continue; // path
      if (Math.hypot(x, z) < 2.6) continue; // hero grave
      if (Math.hypot(x + 6, z - 2) < 2.4) continue; // cutaway
      if (Math.hypot(x + 10, z + 6) < 3.4) continue; // Gutsmuth
      if (Math.hypot(x - 6, z - 2) < 2.4) continue; // Vester
      if (Math.hypot(x - 4, z + 4) < 2.4) continue; // Karnice
      if (Math.hypot(x - 12, z + 10) < 3.6) continue; // hut
      if (Math.hypot(x, z + 28) < 7) continue; // church
      // CAMERA SAFETY (stills v2 lesson): no tall prop within 5 m of any
      // camera path — a seeded gravestone 1 m from the S1 hook camera filled
      // the right third of the frame as a blank grey slab. Keep the camera
      // zones around every set clear.
      if (Math.hypot(x - 0, z - 2) < 5) continue; // hero grave cameras
      if (Math.hypot(x + 6, z - 2) < 4) continue; // cutaway cameras
      if (Math.hypot(x + 10, z + 6) < 4) continue; // Gutsmuth cameras
      if (Math.hypot(x - 6, z - 2) < 4) continue; // Vester cameras
      if (Math.hypot(x - 4, z + 4) < 4) continue; // Karnice cameras
      if (Math.hypot(x - 11, z + 10) < 4) continue; // hut cameras
      if (spots.some(([sx, sz]) => Math.hypot(x - sx, z - sz) < 1.6)) continue;
      spots.push([x, z]);
    }
    for (const [x, z] of spots) {
      const kind = Math.floor(r() * 4);
      const s = 0.8 + r() * 0.5;
      const mat = r() < 0.5 ? stoneM : (r() < 0.75 ? stoneLightM : stoneDarkM);
      const ry = (r() - 0.5) * 0.3;
      if (kind === 0) { // cross
        b.add(boxGeo(V(-0.28 * s, 0, -0.08), V(0.28 * s, 1.15 * s, 0.08)), mat, M(x, 0, z, ry));
        b.add(boxGeo(V(-0.08, 0.75 * s, -0.08), V(0.08, 0.85 * s, 0.08)), mat, M(x, 0, z, ry));
        b.add(boxGeo(V(-0.22 * s, 0.8 * s, -0.08), V(0.22 * s, 0.92 * s, 0.08)), mat, M(x, 0, z, ry));
      } else if (kind === 1) { // rounded top
        b.add(boxGeo(V(-0.4 * s, 0, -0.09), V(0.4 * s, 0.9 * s, 0.09)), mat, M(x, 0, z, ry));
        b.add(new THREE.CylinderGeometry(0.4 * s, 0.4 * s, 0.18, 12), mat,
          new THREE.Matrix4().makeRotationX(Math.PI / 2).setPosition(x, 0.9 * s, z));
      } else if (kind === 2) { // obelisk
        b.add(boxGeo(V(-0.3 * s, 0, -0.3 * s), V(0.3 * s, 1.3 * s, 0.3 * s)), mat, M(x, 0, z, ry));
        const top = new THREE.ConeGeometry(0.34 * s, 0.45 * s, 4);
        b.add(top, mat, new THREE.Matrix4().makeRotationY(Math.PI / 4).setPosition(x, 1.5 * s, z));
      } else { // arched slab
        b.add(boxGeo(V(-0.45 * s, 0, -0.1), V(0.45 * s, 1.0 * s, 0.1)), mat, M(x, 0, z, ry));
        b.add(new THREE.CylinderGeometry(0.45 * s, 0.45 * s, 0.2, 12), mat,
          new THREE.Matrix4().makeRotationX(Math.PI / 2).setPosition(x, 1.0 * s, z));
      }
      // base slab
      b.add(boxGeo(V(-0.55 * s, 0, -0.25), V(0.55 * s, 0.12, 0.25)), stoneDarkM, M(x, 0, z, ry));
    }
  }

  // ================= YEW TREES (~10, layered) =================
  {
    const treeSpots: [number, number][] = [
      [-16, -18], [-18, -6], [-15, 6], [-17, 12], [16, -18], [18, -8], [15, 4], [17, 10], [-8, -20], [9, -20],
    ];
    for (const [x, z] of treeSpots) {
      const h = 4.5 + r() * 2;
      b.add(new THREE.CylinderGeometry(0.16, 0.24, 1.6, 8), trunkM, M(x, 0.8, z));
      // layered cones (dark yew)
      for (let l = 0; l < 3; l++) {
        const cone = new THREE.ConeGeometry(1.5 - l * 0.35, 1.9, 10);
        b.add(cone, l === 1 ? yewLightM : (l === 2 ? yewM : yewDarkM),
          M(x, 1.6 + l * 1.35, z));
      }
      // bare branches on two of them (tall bare trees, ref highgate)
      if (Math.abs(x) > 16) {
        strut([x, 3.2, z], [x + 0.9, 4.4, z + 0.3], 0.05, trunkM);
        strut([x, 3.6, z], [x - 0.8, 4.6, z - 0.2], 0.05, trunkM);
      }
    }
  }

  // ================= IRON FENCE + GATE =================
  {
    const fenceRun = (x0: number, z0: number, x1: number, z1: number) => {
      const len = Math.hypot(x1 - x0, z1 - z0), n = Math.floor(len / 0.9);
      for (let i = 0; i <= n; i++) {
        const u = i / n;
        const x = x0 + (x1 - x0) * u, z = z0 + (z1 - z0) * u;
        b.add(new THREE.CylinderGeometry(0.03, 0.03, 1.1, 6), ironM, M(x, 0.55, z));
        const tip = new THREE.ConeGeometry(0.05, 0.12, 6);
        b.add(tip, ironM, M(x, 1.16, z));
      }
      // two horizontal rails
      const mid = [(x0 + x1) / 2, (z0 + z1) / 2] as const;
      const ang = Math.atan2(-(z1 - z0), x1 - x0);
      for (const y of [0.4, 0.9]) {
        b.add(boxGeo(V(-len / 2, -0.02, -0.02), V(len / 2, 0.02, 0.02)), ironDarkM,
          new THREE.Matrix4().makeRotationY(ang).setPosition(mid[0], y, mid[1]));
      }
    };
    // ROOT FIX RONDE 2 (8 Des 2026): sudut rel pagar 90 derajat SALAH —
    // `atan2(dx, dz)` memutar rel yang dibangun sepanjang sumbu X menjadi
    // tegak lurus arah pagar: rel pagar BARAT (mestinya N-S di x=-20) malah
    // membentang TIMUR-BARAT di z=-5 (x -39..-1), TEPAT di atas bibir
    // selatan lubang Gutsmuth — itulah 2 palang hitam yang melintasi wajah
    // Gutsmuth di semua still S6 v2 (terbukti: still tanpa pagar = palang
    // hilang). Rumus benar: rel sepanjang X harus diputar sebesar
    // atan2(-dz, dx) supaya +X sejajar arah lari pagar.
    fenceRun(-20, -24, 20, -24); // north (behind the church)
    fenceRun(-20, 14, -1.6, 14); // south west of the gate
    fenceRun(1.6, 14, 20, 14); // south east of the gate
    fenceRun(-20, -24, -20, 14); // west
    fenceRun(20, -24, 20, 14); // east
    // gate posts + open gate leaves at (0,14)
    for (const gx of [-1.6, 1.6]) {
      b.add(boxGeo(V(gx - 0.18, 0, 13.8), V(gx + 0.18, 1.7, 14.2)), stoneM);
      const ball = new THREE.SphereGeometry(0.22, 10, 8);
      b.add(ball, stoneLightM, M(gx, 1.85, 14));
    }
    // gate leaves swung open (inward)
    for (const [gx, sgn] of [[-1.5, 1], [1.5, -1]] as const) {
      const leaf = new THREE.Group();
      leaf.position.set(gx, 0, 14);
      leaf.rotation.y = sgn * 1.1;
      const bar = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.05, 0.05), ironM);
      bar.position.set(sgn * 0.75, 0.5, 0);
      leaf.add(bar);
      const bar2 = bar.clone(); bar2.position.y = 0.95; leaf.add(bar2);
      for (let i = 0; i < 4; i++) {
        const picket = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.0, 6), ironM);
        picket.position.set(sgn * (0.2 + i * 0.35), 0.55, 0);
        leaf.add(picket);
      }
      root.add(leaf);
    }
  }

  // ================= LANTERNS (world.ts "fire" interface) =================
  const fire = new THREE.Group();
  fire.visible = false;
  root.add(fire);
  const flameGeo = new THREE.SphereGeometry(0.09, 10, 8);
  const flameMat = new THREE.MeshBasicMaterial({ color: "#ffcf7a" });
  const flames: THREE.Mesh[] = [];
  for (const [lx, ly, lz] of [[-2.8, 1.6, -0.5], [1.8, 1.6, -1.8], [12, 1.6, -8.2], [0, 1.6, 12.5]] as const) {
    // lantern post + OPEN cage (4 thin corner posts + top/bottom plates —
    // the v1 solid cage box blocked the sexton's head in the night still)
    // + glowing bulb (at the hero grave, the hut, the gate)
    b.add(new THREE.CylinderGeometry(0.04, 0.04, 1.5, 6), ironDarkM, M(lx, ly - 0.75, lz));
    for (const [ox, oz] of [[-0.1, -0.1], [0.1, -0.1], [-0.1, 0.1], [0.1, 0.1]] as const) {
      b.add(new THREE.CylinderGeometry(0.015, 0.015, 0.3, 6), ironDarkM, M(lx + ox, ly, lz + oz));
    }
    b.add(boxGeo(V(lx - 0.13, ly + 0.13, lz - 0.13), V(lx + 0.13, ly + 0.17, lz + 0.13)), ironDarkM);
    b.add(boxGeo(V(lx - 0.13, ly - 0.17, lz - 0.13), V(lx + 0.13, ly - 0.13, lz + 0.13)), ironDarkM);
    const flm = new THREE.Mesh(flameGeo, flameMat);
    flm.position.set(lx, ly, lz);
    flm.layers.set(0);
    fire.add(flm);
    flames.push(flm);
    b.add(new THREE.SphereGeometry(0.1, 10, 8), lanternGlowM, M(lx, ly, lz));
  }
  const embers = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.05, 10),
    new THREE.MeshBasicMaterial({ color: "#ff7a1a" }));
  embers.position.set(-2.8, 1.5, -0.5);
  embers.layers.set(0);
  fire.add(embers);

  b.build(root);
  return {
    fire, flames, embers, grassMats: [],
    bellGroup, karniceFlag, karniceBall,
  };
};
export const buildScientist = buildSlotMachines;
export const buildRandomNumbers = buildSlotMachines;
export const buildCemetery = buildSlotMachines;
