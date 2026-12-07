// Static scenery for Video 100 — "Why Cashiers Keep Winning The Lottery".
// THREE zones in ONE world (cameras never leave it, hard cuts only):
// - STORE (x -10..10, z -8..12): Florida convenience store — cream tile
//   floor, wooden counter EAST (x 8.4..9.0, z 1.5..5) + LOTTERY TERMINAL on
//   it (8.7,3.2, screen faces west) + scratch-off rack on the east wall +
//   merchandise shelves (west wall + mid-store rows) + drink fridges on the
//   north wall + RED SELF-CHECK machine (-8.5,9.0, screen faces east) +
//   glass front door south (z=12) + pendant lamps + plants.
//   Refs: counter-terminal-scan.jpg (terminal + green scanner light),
//   counter-clerk-cash.jpg (clerk + cash + scratch rack + WINNING poster),
//   selfcheck-terminal.jpg (red machine + blue screen + white arrow),
//   scratch-ticket-florida.jpg (red-yellow "$500 MADNESS" ticket).
// - FLORIDA STREET (x -26..-14, z -8..6): daytime street — storefront
//   (one story, sloped brown roof, big glass windows) + BLUE-WHITE gas
//   canopy + 2 pumps + red car + PALM TREES (layered fronds) + grass
//   tufts + sidewalks + crosswalk. Ref: storefront-florida.jpg.
// - MATH BOARD (x 14..26, z -8..6): chalkboard on an easel at (20,-3)
//   facing south (dark green board 2.6x1.6 m; the NUMBERS are an Fx card,
//   boardFx in cast.ts, staged by mathAt) + grass + palms + bench.
// Anti-flicker: floor/wall planes sit 0.05-0.1 m apart, never coplanar.
// Camera safety: no tall prop within 5 m of any camera path.
// HARUS BANYAK: 10 customers (cast.ts) + palms + grass tufts + clouds
// (world.ts) + merchandise on every shelf — no empty areas.
import * as THREE from "three";
import { Batch, V, lam, boxGeo, addGrassTuft, Kit, Ray } from "./build";
import { rng } from "./paint";

export type SlotSet = {
  fire: THREE.Group; flames: THREE.Mesh[]; embers: THREE.Mesh;
  grassMats: THREE.MeshLambertMaterial[];
  ballSmall: THREE.Group; ballBig: THREE.Group;
};
export type ScientistSet = SlotSet;
export type RandomSet = SlotSet;
const M = (x: number, y: number, z: number, ry = 0) =>
  new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z);
const T = (x: number, y: number, z: number) => new THREE.Matrix4().makeTranslation(x, y, z);

export const buildCashiers = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []): SlotSet => {
  const b = new Batch(), r = rng(100);
  void kit; void rays; void r;
  // ---- materials (keys prefixed "cl" — lam() caches globally, must not
  // collide with other videos' keys) ----
  const groundM = lam("clGround", () => ({ color: "#3a5a3a" }));
  const tileM = lam("clTile", () => ({ color: "#efe8d8" }));
  const tileGreenM = lam("clTileGreen", () => ({ color: "#2e6b4a" }));
  const wallM = lam("clWall", () => ({ color: "#e8dcc2" }));
  const wallDarkM = lam("clWallDark", () => ({ color: "#b8a888" }));
  const woodM = lam("clWood", () => ({ color: "#6a4a2a" }));
  const woodDarkM = lam("clWoodDark", () => ({ color: "#5a4028" }));
  const woodLightM = lam("clWoodLight", () => ({ color: "#8a6a42" }));
  const woodTableM = lam("clWoodTable", () => ({ color: "#7a5230" }));
  const asphaltM = lam("clAsphalt", () => ({ color: "#3a3a42" }));
  const sidewalkM = lam("clSidewalk", () => ({ color: "#b8b8b0" }));
  const crosswalkM = lam("clCrosswalk", () => ({ color: "#e8e8e8" }));
  const counterM = lam("clCounter", () => ({ color: "#7a5230" }));
  const counterTopM = lam("clCounterTop", () => ({ color: "#a8724a" }));
  const brassM = lam("clBrass", () => ({ color: "#c8a24a" }));
  const terminalM = lam("clTerminal", () => ({ color: "#23233a" }));
  const terminalScreenM = lam("clTerminalScreen", () => ({ color: "#fdf8ec" }));
  const scannerM = lam("clScanner", () => ({ color: "#1a1a22" }));
  const scanGreenM = lam("clScanGreen", () => ({ color: "#3aff8a", emissive: "#2aff7a", emissiveIntensity: 1.8 }));
  const shelfM = lam("clShelf", () => ({ color: "#8a6a42" }));
  const goodsRedM = lam("clGoodsRed", () => ({ color: "#c0353a" }));
  const goodsYellowM = lam("clGoodsYellow", () => ({ color: "#f2c230" }));
  const goodsGreenM = lam("clGoodsGreen", () => ({ color: "#2a8a4a" }));
  const goodsBlueM = lam("clGoodsBlue", () => ({ color: "#3a6ab8" }));
  const goodsOrangeM = lam("clGoodsOrange", () => ({ color: "#e86e2a" }));
  const goodsWhiteM = lam("clGoodsWhite", () => ({ color: "#f4f1ea" }));
  const fridgeM = lam("clFridge", () => ({ color: "#c8ccd2" }));
  const fridgeGlassM = lam("clFridgeGlass", () => ({ color: "#9fd4e8" }));
  const drinkRedM = lam("clDrinkRed", () => ({ color: "#c0353a", emissive: "#8a1a20", emissiveIntensity: 0.6 }));
  const drinkGreenM = lam("clDrinkGreen", () => ({ color: "#2a8a4a", emissive: "#1a5a2a", emissiveIntensity: 0.6 }));
  const drinkBlueM = lam("clDrinkBlue", () => ({ color: "#3a6ab8", emissive: "#1a3a6a", emissiveIntensity: 0.6 }));
  const selfcheckRedM = lam("clSelfcheckRed", () => ({ color: "#c01828" }));
  const selfcheckScreenM = lam("clSelfcheckScreen", () => ({ color: "#1a3a8a" }));
  const selfcheckWhiteM = lam("clSelfcheckWhite", () => ({ color: "#f4f1ea" }));
  const boardM = lam("clBoard", () => ({ color: "#1e4a2a" }));
  const boardFrameM = lam("clBoardFrame", () => ({ color: "#8a6a42" }));
  const chalkM = lam("clChalk", () => ({ color: "#fdf8ec" }));
  const glassDarkM = lam("clGlassDark", () => ({ color: "#3a4a5a" }));
  const ironM = lam("clIron", () => ({ color: "#3a3a42" }));
  const ironDarkM = lam("clIronDark", () => ({ color: "#24242c" }));
  const chromeM = lam("clChrome", () => ({ color: "#c8ccd2" }));
  const lampGlowM = lam("clLampGlow", () => ({ color: "#ffd98a", emissive: "#ffcf7a", emissiveIntensity: 2.0 }));
  const windowLitM = lam("clWindowLit", () => ({ color: "#ffd98a", emissive: "#ffcf7a", emissiveIntensity: 1.2 }));
  const windowDarkM = lam("clWindowDark", () => ({ color: "#2a3442" }));
  const plantM = lam("clPlant", () => ({ color: "#2e6b2e" }));
  const plantM2 = lam("clPlant2", () => ({ color: "#4a8a3a" }));
  const potM = lam("clPot", () => ({ color: "#8a4a2a" }));
  const palmTrunkM = lam("clPalmTrunk", () => ({ color: "#8a6a42" }));
  const palmLeafM = lam("clPalmLeaf", () => ({ color: "#2e7a2e" }));
  const palmLeaf2M = lam("clPalmLeaf2", () => ({ color: "#4a9a3a" }));
  const grassM1 = lam("clGrass1", () => ({ color: "#3a8a3a" }));
  const grassM2 = lam("clGrass2", () => ({ color: "#5aa82a" }));
  const canopyBlueM = lam("clCanopyBlue", () => ({ color: "#2a5ab8" }));
  const canopyWhiteM = lam("clCanopyWhite", () => ({ color: "#f4f1ea" }));
  const pumpRedM = lam("clPumpRed", () => ({ color: "#c01828" }));
  const pumpWhiteM = lam("clPumpWhite", () => ({ color: "#f4f1ea" }));
  const carRedM = lam("clCarRed", () => ({ color: "#a01828" }));
  const carGlassM = lam("clCarGlass", () => ({ color: "#1a2a3a" }));
  const tireM = lam("clTire", () => ({ color: "#1a1a1a" }));
  const headlightM = lam("clHeadlight", () => ({ color: "#fff2cc", emissive: "#ffe9a8", emissiveIntensity: 2.2 }));
  const taillightM = lam("clTaillight", () => ({ color: "#ff2a2a", emissive: "#ff1a1a", emissiveIntensity: 1.6 }));
  const buildingM = lam("clBuilding", () => ({ color: "#e8d8b8" }));
  const building2M = lam("clBuilding2", () => ({ color: "#d8c8a8" }));
  const roofM = lam("clRoof", () => ({ color: "#8a5a3a" }));
  const roofBrownM = lam("clRoofBrown", () => ({ color: "#6a4a2a" }));
  const signBlueM = lam("clSignBlue", () => ({ color: "#2a5ab8", emissive: "#1a3a7a", emissiveIntensity: 0.5 }));
  const signRedM = lam("clSignRed", () => ({ color: "#d21f26", emissive: "#a01828", emissiveIntensity: 0.8 }));
  const posterRedM = lam("clPosterRed", () => ({ color: "#d21f26" }));
  const posterYellowM = lam("clPosterYellow", () => ({ color: "#f2c230" }));
  const cashGreenM = lam("clCashGreen", () => ({ color: "#5a9a4a" }));
  const cashDarkM = lam("clCashDark", () => ({ color: "#3a7a3a" }));
  const rugM = lam("clRug", () => ({ color: "#8a2a30" }));
  const dirtM = lam("clDirt", () => ({ color: "#8a7a5a" }));
  const ticketRedM = lam("clTicketRed", () => ({ color: "#d21f26" }));
  const ticketYellowM = lam("clTicketYellow", () => ({ color: "#f2c230" }));
  const ceilLightM = lam("clCeilLight", () => ({ color: "#ffffff", emissive: "#ffffff", emissiveIntensity: 1.4 }));

  // ---- ground plane under all zones (no void strip between them) ----
  b.add(boxGeo(V(-30, -0.1, -30), V(30, -0.02, 40)), groundM);

  // ================= STORE (x -10..10, z -8..12) =================
  // cream tile floor + green tile border
  b.add(boxGeo(V(-10, -0.02, -8), V(10, 0.02, 12), 4), tileM);
  b.add(boxGeo(V(-10, 0.02, -8), V(10, 0.04, 12), 4), tileGreenM);
  b.add(boxGeo(V(-9.7, 0.04, -7.7), V(9.7, 0.06, 11.7)), tileM); // inner field
  // store walls (h 5): back z=-8, sides x=+-10, front z=12 (glass door x -1..1)
  b.add(boxGeo(V(-10, 0, -8.3), V(10, 5, -8.0)), wallM);
  b.add(boxGeo(V(-10.3, 0, -8), V(-10.0, 5, 12)), wallDarkM);
  b.add(boxGeo(V(10.0, 0, -8), V(10.3, 5, 12)), wallDarkM);
  b.add(boxGeo(V(-10, 0, 11.7), V(-1, 5, 12.0)), wallDarkM);
  b.add(boxGeo(V(1, 0, 11.7), V(10, 5, 12.0)), wallDarkM);
  b.add(boxGeo(V(-1, 2.2, 11.7), V(1, 5, 12.0)), wallDarkM); // lintel above door
  // glass double door + red OPEN panel above it (no text — red panel only)
  b.add(boxGeo(V(-1, 0, 11.9), V(-0.06, 2.2, 12.0)), glassDarkM);
  b.add(boxGeo(V(0.06, 0, 11.9), V(1, 2.2, 12.0)), glassDarkM);
  b.add(boxGeo(V(-1.05, 0, 11.85), V(-0.95, 2.2, 12.0)), ironDarkM);
  b.add(boxGeo(V(0.95, 0, 11.85), V(1.05, 2.2, 12.0)), ironDarkM);
  b.add(boxGeo(V(-1, 2.15, 11.85), V(1, 2.25, 12.0)), ironDarkM);
  b.add(boxGeo(V(-0.12, 0.9, 11.82), V(-0.06, 1.3, 11.88)), chromeM);
  b.add(boxGeo(V(0.06, 0.9, 11.82), V(0.12, 1.3, 11.88)), chromeM);
  b.add(boxGeo(V(-1.6, 2.5, 11.75), V(1.6, 3.1, 11.9)), signRedM); // OPEN panel
  // "WINNING" poster on the north wall (red + yellow panels, no text)
  b.add(boxGeo(V(-4.5, 2.2, -7.95), V(-2.5, 3.6, -7.88)), posterRedM);
  b.add(boxGeo(V(-4.4, 2.3, -7.94), V(-2.6, 2.7, -7.87)), posterYellowM);
  b.add(boxGeo(V(2.5, 2.2, -7.95), V(4.5, 3.6, -7.88)), posterYellowM);
  b.add(boxGeo(V(2.6, 2.3, -7.94), V(4.4, 2.7, -7.87)), posterRedM);
  // HOOK FIX Video 100 (8 Des 2026, still f0 v1): latar hook (kamera S1
  // az 195, Raka di (0,5)) hanya memperlihatkan dinding selatan krem —
  // celah frustum di belakang Raka: x −0,5..0,35 (kanan layar) dan
  // x 3,1..4,5 (kiri layar) pada z 11–12; sinar kamera->wajah Raka
  // memotong dinding di (x≈2,45, y≈4,0) — display ini DI LUAR sinar itu
  // (x 3,3..4,4) sehingga tak pernah menutupi wajah. Stasiun lotre
  // dinding selatan: poster WINNING + rak scratch-off + konter display
  // (ujung konter) — pasangan rak/poster dinding utara. Muka dinding
  // selatan di z=11,7 (ke arah kamera) — panel di z 11,56..11,65.
  b.add(boxGeo(V(3.3, 2.6, 11.58), V(4.4, 3.9, 11.65)), posterRedM); // WINNING poster
  b.add(boxGeo(V(3.4, 2.75, 11.56), V(4.3, 3.15, 11.64)), posterYellowM);
  // rak scratch-off di bawah poster (2 papan + paket tiket warna-warni)
  for (const sy of [1.35, 1.95]) {
    b.add(boxGeo(V(3.3, sy, 11.58), V(4.4, sy + 0.06, 11.65)), shelfM);
  }
  for (let i = 0; i < 6; i++) {
    const px = 3.35 + (i % 3) * 0.35, py = 1.41 + Math.floor(i / 3) * 0.6;
    b.add(boxGeo(V(px, py, 11.59), V(px + 0.3, py + 0.32, 11.65)),
      [ticketRedM, ticketYellowM, goodsGreenM, goodsBlueM, goodsOrangeM, ticketRedM][i]);
  }
  // konter display rendah di depan dinding (ujung konter) + paket di atasnya
  b.add(boxGeo(V(3.25, 0, 10.9), V(4.35, 1.0, 11.6)), counterM);
  b.add(boxGeo(V(3.2, 1.0, 10.85), V(4.4, 1.07, 11.65)), counterTopM);
  for (let i = 0; i < 3; i++) {
    b.add(boxGeo(V(3.35 + i * 0.35, 1.07, 11.1), V(3.62 + i * 0.35, 1.2, 11.4)),
      [ticketRedM, ticketYellowM, goodsGreenM][i]);
  }
  // ---- AISLE FOREGROUND (S2 fix, v1: lantai putih kosong setengah frame):
  // red runner rug + 2 shopping baskets with groceries between the S2
  // camera (z ~11) and Raka/Tommy (z 5) — lower-frame foreground. v2-r1
  // put the rug too close to the lens (z 6.8..8.4) so it read as a solid
  // red band across the whole bottom of the frame; v2-r2 moves it under
  // the characters' feet (z 5.6..6.8, green inner panel as border) and
  // the baskets to either side of it (x -0.3 / 1.3, z 6.4..6.6), inside
  // the S2 FOV. Also visible as foreground in the S3 wide.
  b.add(boxGeo(V(-0.5, 0.07, 5.6), V(2.0, 0.09, 6.8)), rugM);
  b.add(boxGeo(V(-0.3, 0.09, 5.8), V(1.8, 0.11, 6.6)), goodsGreenM);
  const basket3d = (x: number, z: number) => {
    b.add(boxGeo(V(x - 0.2, 0.09, z - 0.15), V(x + 0.2, 0.37, z + 0.15)), goodsRedM);
    b.add(new THREE.SphereGeometry(0.11, 10, 8), goodsGreenM, M(x - 0.08, 0.42, z));
    b.add(new THREE.SphereGeometry(0.1, 10, 8), goodsOrangeM, M(x + 0.09, 0.4, z + 0.02));
    b.add(boxGeo(V(x - 0.16, 0.37, z - 0.02), V(x + 0.16, 0.4, z + 0.02)), ironDarkM);
  };
  basket3d(1.3, 6.4); basket3d(-0.3, 6.6);
  // pendant lamps hanging over the store floor
  for (const [lx, lz] of [[-4, 2], [0, 3], [4, 2], [-4, 8], [4, 8]] as const) {
    b.add(new THREE.CylinderGeometry(0.015, 0.015, 1.2, 6), ironDarkM, M(lx, 4.4, lz));
    b.add(new THREE.ConeGeometry(0.42, 0.35, 12), brassM, M(lx, 3.7, lz));
    b.add(new THREE.SphereGeometry(0.14, 10, 8), lampGlowM, M(lx, 3.55, lz));
  }

  // ---- WOODEN COUNTER (east, x 8.4..9.0, z 1.5..5.0) ----
  b.add(boxGeo(V(8.4, 0, 1.5), V(9.0, 1.05, 5.0)), counterM);
  b.add(boxGeo(V(8.35, 1.05, 1.45), V(9.05, 1.12, 5.05)), counterTopM);
  b.add(boxGeo(V(8.4, 0.1, 1.6), V(9.0, 0.2, 4.9)), brassM);
  // ---- LOTTERY TERMINAL on the counter (8.7,3.2), screen faces WEST ----
  // Ref: counter-terminal-scan.jpg (tilted touchscreen + scanner + green light).
  b.add(boxGeo(V(8.55, 1.12, 2.95), V(8.95, 1.55, 3.45)), terminalM); // cabinet
  b.add(boxGeo(V(8.5, 1.5, 3.0), V(8.56, 1.62, 3.4)), terminalScreenM); // screen face (west)
  b.add(boxGeo(V(8.5, 1.12, 2.95), V(8.95, 1.2, 3.45)), scannerM); // scanner base
  b.add(boxGeo(V(8.48, 1.14, 3.1), V(8.52, 1.18, 3.3)), scanGreenM); // green scanner light
  // ---- ticket bundles on the counter (world.ts toggles: small = S5/S11/S13) ----
  const ballSmall = new THREE.Group();
  const ballBig = new THREE.Group();
  const packGeo = new THREE.BoxGeometry(0.28, 0.06, 0.2);
  const packMats = [ticketRedM, ticketYellowM, goodsGreenM, goodsBlueM];
  // white label on the west face of every pack (v1: plain colour slabs
  // read as blank gift boxes in S11) + thin red band across the top.
  const labelGeo = new THREE.BoxGeometry(0.02, 0.035, 0.12);
  const bandGeo = new THREE.BoxGeometry(0.29, 0.012, 0.05);
  const addPackLabel = (grp: THREE.Group, x: number, y: number, z: number) => {
    const lb = new THREE.Mesh(labelGeo, goodsWhiteM);
    lb.position.set(x - 0.145, y + 0.005, z);
    grp.add(lb);
    const bd = new THREE.Mesh(bandGeo, ticketRedM);
    bd.position.set(x, y + 0.032, z);
    grp.add(bd);
  };
  for (let i = 0; i < 4; i++) {
    const m = new THREE.Mesh(packGeo, packMats[i % 4]);
    m.position.set(8.7, 1.15 + i * 0.065, 3.9);
    ballSmall.add(m);
    addPackLabel(ballSmall, 8.7, 1.15 + i * 0.065, 3.9);
  }
  for (let layer = 0; layer < 3; layer++) {
    for (let i = 0; i < 4 - layer; i++) {
      const m = new THREE.Mesh(packGeo, packMats[(i + layer) % 4]);
      m.position.set(8.6 + i * 0.05, 1.15 + layer * 0.065, 1.9 + layer * 0.05);
      ballBig.add(m);
      if (layer === 0) addPackLabel(ballBig, 8.6 + i * 0.05, 1.15, 1.9);
    }
  }
  root.add(ballSmall, ballBig);
  // ---- SCRATCH-OFF RACK on the east wall behind the counter (x 9.7..10) ----
  for (const sy of [1.8, 2.6, 3.4]) {
    b.add(boxGeo(V(9.7, sy, 1.0), V(9.95, sy + 0.06, 5.5)), shelfM);
  }
  for (let i = 0; i < 9; i++) {
    const pz = 1.4 + (i % 5) * 0.75, py = 1.83 + Math.floor(i / 5) * 0.8;
    b.add(boxGeo(V(9.72, py, pz - 0.2), V(9.93, py + 0.3, pz + 0.2)),
      [ticketRedM, ticketYellowM, goodsGreenM, goodsBlueM, goodsOrangeM][i % 5]);
  }
  // ---- MERCHANDISE SHELVES: west wall + mid-store rows (HARUS BANYAK) ----
  const shelfRow = (x0: number, z0: number, x1: number, z1: number) => {
    b.add(boxGeo(V(x0, 0, z0), V(x1, 1.9, z1)), shelfM);
    for (const sy of [0.6, 1.2, 1.8]) {
      b.add(boxGeo(V(x0 - 0.05, sy, z0 - 0.05), V(x1 + 0.05, sy + 0.05, z1 + 0.05)), woodDarkM);
    }
    // colourful goods on each shelf level
    const gm = [goodsRedM, goodsYellowM, goodsGreenM, goodsBlueM, goodsOrangeM, goodsWhiteM];
    for (let level = 0; level < 3; level++) {
      const n = 5;
      for (let i = 0; i < n; i++) {
        const t = i / (n - 1);
        const gx0 = x0 + 0.1 + t * (x1 - x0 - 0.5), gz0 = z0 + 0.1 + (level % 2) * 0.1;
        b.add(boxGeo(V(gx0, 0.65 + level * 0.6, gz0), V(gx0 + 0.35, 0.95 + level * 0.6, gz0 + 0.3)), gm[(i + level) % 6]);
      }
    }
  };
  shelfRow(-9.7, -6, -9.0, 8); // west wall (long)
  shelfRow(-6.5, -3.5, -6.0, 1.5); // mid-store west row
  shelfRow(-1.5, -3.5, -1.0, 1.5); // mid-store east row
  shelfRow(3.5, -3.5, 4.0, 1.5); // mid-store far-east row
  // ---- DRINK FRIDGES on the north wall (z -7.9..-7, x -6..6) ----
  for (let fi = 0; fi < 3; fi++) {
    const fx0 = -6 + fi * 4.2;
    b.add(boxGeo(V(fx0, 0, -7.9), V(fx0 + 3.6, 2.2, -7.0)), fridgeM);
    b.add(boxGeo(V(fx0 + 0.2, 0.3, -7.02), V(fx0 + 3.4, 2.0, -6.98)), fridgeGlassM);
    // glowing drink rows inside
    const dm = [drinkRedM, drinkGreenM, drinkBlueM];
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 6; col++) {
        b.add(boxGeo(V(fx0 + 0.4 + col * 0.5, 0.5 + row * 0.5, -7.05), V(fx0 + 0.7 + col * 0.5, 0.9 + row * 0.5, -6.99)), dm[(row + col) % 3]);
      }
    }
  }
  // ---- RED SELF-CHECK MACHINE (-8.5,9.0), screen faces EAST ----
  // Ref: selfcheck-terminal.jpg (red upright machine, blue screen, white
  // down-arrow, ticket slot). Screen + arrow are Fx (selfcheckFx) + 3D body here.
  b.add(boxGeo(V(-8.85, 0, 8.6), V(-8.15, 1.9, 9.4)), selfcheckRedM); // cabinet
  b.add(boxGeo(V(-8.15, 1.9, 8.6), V(-8.05, 2.0, 9.4)), selfcheckRedM); // top cap
  b.add(boxGeo(V(-8.16, 1.1, 8.85), V(-8.12, 1.65, 9.15)), selfcheckScreenM); // screen face (east)
  b.add(boxGeo(V(-8.16, 0.85, 8.9), V(-8.12, 0.95, 9.1)), scannerM); // ticket slot
  // white down-arrow (geometry: shaft + head) on the screen face
  b.add(boxGeo(V(-8.11, 1.35, 8.98), V(-8.09, 1.55, 9.02)), selfcheckWhiteM);
  b.add(boxGeo(V(-8.11, 1.25, 8.93), V(-8.09, 1.38, 9.07)), selfcheckWhiteM);
  // scratch ticket case left of the machine (ref: case tiket di kiri mesin)
  b.add(boxGeo(V(-9.6, 0.9, 8.7), V(-9.3, 1.9, 9.3)), shelfM);
  for (let i = 0; i < 3; i++) {
    b.add(boxGeo(V(-9.58, 1.0 + i * 0.3, 8.75), V(-9.32, 1.25 + i * 0.3, 9.25)), [ticketRedM, ticketYellowM, goodsGreenM][i]);
  }
  // potted plants at the store corners (HARUS BANYAK green)
  const plant = (x: number, z: number) => {
    b.add(new THREE.CylinderGeometry(0.22, 0.18, 0.4, 10), potM, M(x, 0.2, z));
    b.add(new THREE.SphereGeometry(0.42, 10, 8), plantM, M(x, 0.75, z));
    b.add(new THREE.SphereGeometry(0.32, 10, 8), plantM2, M(x + 0.15, 0.95, z + 0.1));
    b.add(new THREE.SphereGeometry(0.28, 10, 8), plantM, M(x - 0.14, 0.92, z - 0.08));
  };
  plant(-9.2, -7.2); plant(9.2, -7.2); plant(-9.2, 11.2); plant(9.2, 11.2);
  // ---- scanner glow bulbs above the terminal (world.ts "fire" interface:
  // this video's warm light is the terminal scanner glow, not a campfire).
  // Positioned at the terminal (8.7, 2.0, 3.2); world.ts moves the point
  // light here and scales intensity by neonAt(f). v2-r2: the bulbs + strip
  // are MOUNTED on a dark scanner bar (8.5..9.0, y 1.55..1.62) sitting on
  // the cabinet top — v2-r1 floated them at y 1.88..1.92, 0.37 m above the
  // terminal, reading as a "floating green ball + orange tray" in S11/S12.
  const fire = new THREE.Group();
  fire.visible = false;
  root.add(fire);
  const flameGeo = new THREE.SphereGeometry(0.05, 10, 8);
  const flameMat = new THREE.MeshBasicMaterial({ color: "#5aff7a" });
  const flames: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const flm = new THREE.Mesh(flameGeo, flameMat);
    flm.position.set(8.6 + i * 0.15, 1.66, 3.2);
    flm.layers.set(0);
    fire.add(flm);
    flames.push(flm);
  }
  const embers = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.05, 0.12),
    new THREE.MeshBasicMaterial({ color: "#2aff7a" }));
  embers.position.set(8.7, 1.585, 3.1);
  embers.layers.set(0);
  fire.add(embers);
  // dark mounting bar for the scanner glow (always visible — it is part
  // of the terminal; only the glow bulbs/strip toggle with the fire group)
  b.add(boxGeo(V(8.5, 1.55, 3.12), V(9.0, 1.62, 3.28)), scannerM);

  // ================= FLORIDA STREET (x -26..-14, z -8..6) =================
  b.add(boxGeo(V(-26, -0.02, -8), V(-14, 0.02, 6), 4), asphaltM);
  b.add(boxGeo(V(-26, 0.02, 3.0), V(-14, 0.04, 5.5)), sidewalkM); // south sidewalk
  b.add(boxGeo(V(-26, 0.02, -3.5), V(-14, 0.04, -1.0)), sidewalkM); // north sidewalk
  for (let i = 0; i < 4; i++) {
    b.add(boxGeo(V(-21 + i * 0.55, 0.04, -1), V(-20.6 + i * 0.55, 0.05, 3)), crosswalkM);
  }
  // STOREFRONT (ref storefront-florida.jpg): one story, sloped brown roof,
  // big glass windows, blue-white sign band, red OPEN panel in the window.
  b.add(boxGeo(V(-26, 0, -7), V(-14, 3.4, -4)), buildingM);
  b.add(boxGeo(V(-26, 3.4, -7.2), V(-14, 3.7, -3.8)), roofBrownM); // sloped roof slab
  b.add(boxGeo(V(-25.5, 3.7, -6.8), V(-14.5, 4.3, -4.2)), roofM); // roof ridge
  b.add(boxGeo(V(-25.5, 2.9, -4.02), V(-14.5, 3.4, -3.98)), signBlueM); // sign band
  b.add(boxGeo(V(-25.5, 2.9, -4.02), V(-14.5, 3.0, -3.98)), canopyWhiteM); // white stripe
  // big glass windows + door
  for (const [wx0, wx1] of [[-25, -22.5], [-21.5, -19], [-18, -15.5]] as const) {
    b.add(boxGeo(V(wx0, 0.6, -4.02), V(wx1, 2.6, -3.98)), glassDarkM);
  }
  b.add(boxGeo(V(-20.5, 0.6, -4.02), V(-19.5, 2.6, -3.98)), windowLitM); // lit window
  b.add(boxGeo(V(-22.4, 0.6, -4.02), V(-21.6, 2.6, -3.98)), signRedM); // OPEN panel
  // south buildings (z 5..7.5, pastel, behind the S17 camera)
  const southB = [[-25, 5, 4, building2M], [-20.5, 5, 5, buildingM], [-16, 5, 4, building2M]] as const;
  for (const [bx, bz, bh, bm] of southB) {
    b.add(boxGeo(V(bx, 0, bz), V(bx + 3.8, bh, 7.5)), bm);
    b.add(boxGeo(V(bx, bh, bz), V(bx + 3.8, bh + 0.15, 7.5)), roofBrownM);
    for (let wy = 1.2; wy < bh - 1; wy += 1.6) {
      for (let wx = 0.5; wx < 3.5; wx += 1.2) {
        b.add(boxGeo(V(bx + wx, wy, bz - 0.02), V(bx + wx + 0.6, wy + 0.9, bz + 0.02)), (wx + wy) % 3 === 0 ? windowDarkM : windowLitM);
      }
    }
  }
  // GAS CANOPY (ref: kanopi biru-putih) + 2 PUMPS
  // v2-r2: the south-east pillar moved (-18,4) -> (-17,4), to the canopy's
  // east edge — at (-18,4) it stood 1.4 m in front of the S17b lens and
  // split the frame as a 25%-wide dark bar (and crossed S17a as well).
  for (const [px, pz] of [[-24, 1], [-18, 1], [-24, 4], [-17, 4]] as const) {
    b.add(new THREE.CylinderGeometry(0.12, 0.12, 3.4, 8), ironM, M(px, 1.7, pz));
  }
  b.add(boxGeo(V(-25, 3.4, 0.5), V(-17, 3.7, 4.5)), canopyBlueM);
  b.add(boxGeo(V(-25, 3.7, 0.5), V(-17, 3.85, 4.5)), canopyWhiteM);
  const pump = (x: number, z: number) => {
    b.add(boxGeo(V(x - 0.3, 0, z - 0.25), V(x + 0.3, 1.3, z + 0.25)), pumpRedM);
    b.add(boxGeo(V(x - 0.3, 1.3, z - 0.25), V(x + 0.3, 1.45, z + 0.25)), pumpWhiteM);
    b.add(boxGeo(V(x - 0.2, 0.4, z + 0.25), V(x + 0.2, 1.0, z + 0.28)), glassDarkM); // display
    b.add(boxGeo(V(x + 0.3, 0.3, z - 0.1), V(x + 0.38, 1.1, z + 0.1)), ironDarkM); // hose box
  };
  pump(-22.5, 2.5); pump(-19.5, 2.5);
  // street lamps
  for (const [lx, lz] of [[-24, 4.8], [-16, 4.8], [-22, -2.2], [-18, -2.2]] as const) {
    b.add(new THREE.CylinderGeometry(0.05, 0.06, 3.4, 8), ironDarkM, M(lx, 1.7, lz));
    b.add(new THREE.SphereGeometry(0.15, 10, 8), lampGlowM, M(lx, 3.5, lz));
  }
  // ---- cars (complete: body + cabin + windows + 4 wheels + lights +
  // mirrors — skill: mobil harus bagus dan seperti nyata) ----
  const car = (cx: number, cz: number, ry: number, mat: THREE.Material) => {
    const place = (geo: THREE.BufferGeometry, m: THREE.Material, lx: number, ly: number, lz: number, rz = 0) => {
      const mm = new THREE.Matrix4().makeRotationY(ry).setPosition(cx, 0, cz);
      const lm = new THREE.Matrix4().makeRotationZ(rz).setPosition(lx, ly, lz);
      mm.multiply(lm);
      b.add(geo, m, mm);
    };
    place(boxGeo(V(-0.9, 0.25, -2.1), V(0.9, 0.75, 2.1)), mat, 0, 0, 0);
    place(boxGeo(V(-0.8, 0.75, -1.0), V(0.8, 1.25, 1.0)), mat, 0, 0, 0);
    place(boxGeo(V(-0.82, 0.8, -0.9), V(0.82, 1.2, 0.9)), carGlassM, 0, 0, 0);
    place(boxGeo(V(-0.82, 0.8, 1.0), V(0.82, 1.2, 1.05)), carGlassM, 0, 0, 0);
    place(boxGeo(V(-0.82, 0.8, -1.05), V(0.82, 1.2, -1.0)), carGlassM, 0, 0, 0);
    for (const [wx, wz] of [[-0.85, -1.3], [0.85, -1.3], [-0.85, 1.3], [0.85, 1.3]] as const) {
      place(new THREE.CylinderGeometry(0.32, 0.32, 0.2, 14), tireM, wx, 0.32, wz, Math.PI / 2);
    }
    place(boxGeo(V(-0.6, 0.45, 2.12), V(-0.2, 0.6, 2.16)), headlightM, 0, 0, 0);
    place(boxGeo(V(0.2, 0.45, 2.12), V(0.6, 0.6, 2.16)), headlightM, 0, 0, 0);
    place(boxGeo(V(-0.6, 0.5, -2.16), V(-0.2, 0.65, -2.12)), taillightM, 0, 0, 0);
    place(boxGeo(V(0.2, 0.5, -2.16), V(0.6, 0.65, -2.12)), taillightM, 0, 0, 0);
    place(boxGeo(V(-0.95, 0.85, 0.6), V(-0.85, 0.95, 0.8)), chromeM, 0, 0, 0);
    place(boxGeo(V(0.85, 0.85, 0.6), V(0.95, 0.95, 0.8)), chromeM, 0, 0, 0);
  };
  car(-22, 1.0, Math.PI / 2, carRedM); // red car at the pumps (ref: mobil merah)
  car(-17, 0.2, -Math.PI / 2, lam("clCarBlue", () => ({ color: "#1a3a6e" })));
  // ---- PALM TREES (layered fronds) + GRASS TUFTS (HARUS BANYAK) ----
  const palm = (x: number, z: number, h = 4.5) => {
    b.add(new THREE.CylinderGeometry(0.14, 0.2, h, 8), palmTrunkM, M(x, h / 2, z, 0));
    const top = h;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const frond = new THREE.BoxGeometry(1.6, 0.04, 0.5);
      const m = new THREE.Matrix4().makeRotationY(-a);
      const tilt = new THREE.Matrix4().makeRotationZ(0.5);
      m.multiply(tilt);
      m.setPosition(x + Math.cos(a) * 0.8, top + 0.1, z + Math.sin(a) * 0.8);
      b.add(frond, i % 2 === 0 ? palmLeafM : palmLeaf2M, m);
    }
    b.add(new THREE.SphereGeometry(0.18, 8, 6), palmTrunkM, M(x, top - 0.1, z));
    for (let i = 0; i < 3; i++) {
      b.add(new THREE.SphereGeometry(0.12, 8, 6), palmTrunkM, M(x + 0.2 - i * 0.2, top - 0.25, z + 0.1));
    }
  };
  palm(-25, -2.5, 5); palm(-15.5, -2.5, 4.5); palm(-24.5, 5.2, 4); palm(-15.5, 5.2, 5);
  const grassTuft = (x: number, z: number) => {
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI - 0.4;
      const blade = new THREE.BoxGeometry(0.03, 0.28, 0.03);
      const m = new THREE.Matrix4().makeRotationZ(a * 0.3);
      m.setPosition(x + (i - 2) * 0.07, 0.14, z + ((i * 37) % 3 - 1) * 0.05);
      b.add(blade, i % 2 === 0 ? grassM1 : grassM2, m);
    }
  };
  for (const [gx, gz] of [[-25, 2.8], [-23, 5.6], [-21, 2.8], [-19, 5.6], [-17, 2.8], [-15, 5.6], [-24, -3.6], [-16, -3.6]] as const) {
    grassTuft(gx, gz);
  }

  // ================= MATH BOARD (x 14..26, z -8..6) =================
  b.add(boxGeo(V(14, -0.02, -8), V(26, 0.02, 6), 4), grassM1); // grass ground
  b.add(boxGeo(V(14, 0.02, 2.5), V(26, 0.04, 6), 4), sidewalkM); // path
  // BOARD FIX v2 (v1: flat green lawn + board shadow like a dark stain):
  // worn dirt patch under the easel (the shadow now falls on varied
  // ground, not a flat green sheet) + REAL grass-blade tufts
  // (build.ts addGrassTuft) all around the board front. Tufts keep clear
  // of the characters (19,-1)/(21,-1), the easel legs and the bench.
  b.add(boxGeo(V(18, 0.02, -3.6), V(22, 0.04, 0.6)), dirtM);
  for (const [gx, gz] of [
    [15.5, -2.5], [16.5, -0.5], [17.5, 1.5], [18.5, -2.5], [18.5, 0.5],
    [19.5, 1.5], [20.5, -2.5], [20.5, 0.5], [21.5, 1.5], [22.5, -2.5],
    [22.5, 0.5], [23.5, -0.5], [24.5, 1.5], [15.5, 0.5], [16.5, 2.0],
    [17.5, -4.5], [19.5, -4.5], [22.5, -4.5], [24.5, -4.5], [15.0, -4.5],
    [23.5, 2.0], [21.5, -2.5], [18.5, -4.5], [25.0, -0.5],
  ] as const) {
    addGrassTuft(b, gx, gz, gx * 131.7 + gz * 57.3 + 11);
  }
  // chalkboard on an easel at (20,-3), facing south (front face z=-2.94).
  // The NUMBERS are the boardFx card (cast.ts) at z=-2.8, staged by mathAt.
  b.add(boxGeo(V(18.7, 0.7, -3.06), V(21.3, 2.3, -2.94)), boardM); // board
  b.add(boxGeo(V(18.6, 0.6, -3.08), V(21.4, 0.72, -2.92)), boardFrameM); // bottom frame
  b.add(boxGeo(V(18.6, 2.28, -3.08), V(21.4, 2.4, -2.92)), boardFrameM); // top frame
  b.add(boxGeo(V(18.6, 0.6, -3.08), V(18.72, 2.4, -2.92)), boardFrameM); // left frame
  b.add(boxGeo(V(21.28, 0.6, -3.08), V(21.4, 2.4, -2.92)), boardFrameM); // right frame
  b.add(boxGeo(V(18.9, 0.62, -2.92), V(21.1, 0.68, -2.86)), chalkM); // chalk tray
  for (const [lx, lz] of [[18.9, -3.4], [21.1, -3.4], [18.9, -2.6], [21.1, -2.6]] as const) {
    b.add(new THREE.CylinderGeometry(0.04, 0.04, 0.75, 6), woodDarkM, M(lx, 0.37, lz));
  }
  // bench + palms + grass around the board
  b.add(boxGeo(V(16.5, 0.45, 4.5), V(19.5, 0.5, 5.0)), woodTableM);
  for (const [lx, lz] of [[16.7, 4.6], [19.3, 4.6], [16.7, 4.9], [19.3, 4.9]] as const) {
    b.add(new THREE.CylinderGeometry(0.04, 0.04, 0.45, 6), woodDarkM, M(lx, 0.22, lz));
  }
  palm(15.5, -6, 4.5); palm(24.5, -6, 5); palm(24.5, 4.5, 4);
  for (const [gx, gz] of [[16, -2], [18, 1], [22, 1], [24, -2], [17, -6], [23, -6], [15, 3], [25, 3]] as const) {
    grassTuft(gx, gz);
  }
  plant(15, 5); plant(25, -7);

  b.build(root);
  return { fire, flames, embers, grassMats: [grassM1, grassM2], ballSmall, ballBig };
};
export const buildPachinko = buildCashiers;
export const buildSlotMachines = buildCashiers;
export const buildScientist = buildCashiers;
export const buildRandomNumbers = buildCashiers;
