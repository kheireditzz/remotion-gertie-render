// Static scenery for Would You Take This Challenge? (Video 77) — ONE white
// minimalist room, reused for every shot (Ricks recipe step 2): white tile
// floor + LED strip along the wall bases, low white bed, small white table
// (grey drink glass + dead phone), wall screen (countdown / TREAT #1), white
// door, red button, money stack, mystery boxes, green crayon scribbles, the
// note, Jimmy the beetle, red ceiling lamp. Merged batches (one mesh per
// material). Reuses the template's Batch / lam / quad / boxGeo / ctex helpers.
// Palette LIMITED: white + brick-red (Mikey's scrub) + teal (Kate's scrub) +
// green crayon / red button accents. HARUS BANYAK: rug, plant, shelves +
// books, pictures, stool, cushion — dense but neat, every shot foreground +
// midground + background.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { D0, type V3, ROOM, ROOM_H, BED_POS, TABLE_POS, SCREEN_POS, DOOR_X, DOOR_HINGE_X, BUTTON_POS, MONEY_POS, BOX_POS, SCRIBBLE_POS, NOTE_POS } from "./story";
import { rng, ctex } from "./paint";
import { NOINK } from "./ink";
import { twoTone } from "./shade";

export type Kit = Record<string, THREE.Object3D>;
export const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

// ---------------- materials (shared, cached) ----------------
const mats = new Map<string, THREE.Material>();
export const lam = (key: string, make: () => THREE.MeshLambertMaterialParameters) => {
  let m = mats.get(key) as THREE.MeshLambertMaterial | undefined;
  if (!m) { m = twoTone(new THREE.MeshLambertMaterial(make())); mats.set(key, m); }
  return m;
};

// ---------------- geometry pieces ----------------
const f32 = (a: THREE.BufferAttribute | THREE.InterleavedBufferAttribute) => {
  const out = new Float32Array(a.count * a.itemSize);
  for (let i = 0; i < a.count; i++) for (let k = 0; k < a.itemSize; k++) out[i * a.itemSize + k] = a.getComponent(i, k);
  return new THREE.Float32BufferAttribute(out, a.itemSize);
};
/** quad a,b,c,d counter-clockwise seen from its front; uv (u0,v0) at a, (u1,v1) at c */
export const quad = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, d: THREE.Vector3, u1 = 1, v1 = 1, u0 = 0, v0 = 0) => {
  const g = new THREE.BufferGeometry();
  const n = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(d, a)).normalize();
  g.setAttribute("position", new THREE.Float32BufferAttribute([a, b, c, a, c, d].flatMap((v) => [v.x, v.y, v.z]), 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute([0, 1, 2, 3, 4, 5].flatMap(() => [n.x, n.y, n.z]), 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([u0, v0, u1, v0, u1, v1, u0, v0, u1, v1, u0, v1], 2));
  return g;
};
export const tri = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3) => {
  const g = new THREE.BufferGeometry();
  const n = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(c, a)).normalize();
  g.setAttribute("position", new THREE.Float32BufferAttribute([a, b, c].flatMap((v) => [v.x, v.y, v.z]), 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute([0, 1, 2].flatMap(() => [n.x, n.y, n.z]), 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 1, 0, 0.5, 1], 2));
  return g;
};
/** axis box from min to max, texture tiled every `tile` metres (0 = one image per face) */
export const boxGeo = (min: THREE.Vector3, max: THREE.Vector3, tile = 0, bottom = false) => {
  const [x0, y0, z0] = [min.x, min.y, min.z], [x1, y1, z1] = [max.x, max.y, max.z];
  const t = (a: number) => (tile ? a / tile : 1);
  const w = x1 - x0, h = y1 - y0, d = z1 - z0;
  const faces = [
    quad(V(x0, y0, z1), V(x1, y0, z1), V(x1, y1, z1), V(x0, y1, z1), t(w), t(h)),
    quad(V(x1, y0, z0), V(x0, y0, z0), V(x0, y1, z0), V(x1, y1, z0), t(w), t(h)),
    quad(V(x0, y0, z0), V(x0, y0, z1), V(x0, y1, z1), V(x0, y1, z0), t(d), t(h)),
    quad(V(x1, y0, z1), V(x1, y0, z0), V(x1, y1, z0), V(x1, y1, z1), t(d), t(h)),
    quad(V(x0, y1, z1), V(x1, y1, z1), V(x1, y1, z0), V(x0, y1, z0), t(w), t(d)),
  ];
  if (bottom) faces.push(quad(V(x0, y0, z0), V(x1, y0, z0), V(x1, y0, z1), V(x0, y0, z1), t(w), t(d)));
  return mergeGeometries(faces, false);
};

/** collects pieces by material and merges them into one static mesh per material */
export class Batch {
  private g = new Map<THREE.Material, THREE.BufferGeometry[]>();
  add(geo: THREE.BufferGeometry, mat: THREE.Material, m?: THREE.Matrix4) {
    const src = geo.index ? geo.toNonIndexed() : geo;
    const x = new THREE.BufferGeometry();
    x.setAttribute("position", f32(src.attributes.position));
    if (src.attributes.normal) x.setAttribute("normal", f32(src.attributes.normal)); else x.computeVertexNormals();
    x.setAttribute("uv", src.attributes.uv ? f32(src.attributes.uv) : new THREE.Float32BufferAttribute(new Float32Array(src.attributes.position.count * 2), 2));
    if (m) x.applyMatrix4(m);
    const l = this.g.get(mat);
    if (l) l.push(x); else this.g.set(mat, [x]);
  }
  build(parent: THREE.Object3D, cast = true) {
    for (const [mat, list] of this.g) {
      const mesh = new THREE.Mesh(mergeGeometries(list, false), mat);
      mesh.castShadow = cast; mesh.receiveShadow = true; mesh.matrixAutoUpdate = false;
      parent.add(mesh);
    }
    this.g.clear();
  }
}

// ---------------- room textures (ctex canvases) ----------------
/** white floor tiles: large pale tiles + thin grey grout (256x256, tiled) */
const whiteTileTex = () => ctex("whiteTile", 256, 256, (g) => {
  g.fillStyle = "#f4f0e8"; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = "#d5cfc2"; g.lineWidth = 4;
  g.strokeRect(2, 2, 124, 124); g.strokeRect(130, 2, 124, 124);
  g.strokeRect(2, 130, 124, 124); g.strokeRect(130, 130, 124, 124);
  g.fillStyle = "rgba(210,204,190,0.25)";
  for (let i = 0; i < 40; i++) { g.fillRect((i * 53) % 256, (i * 91) % 256, 3, 3); }
});
/** warm white plaster wall with a faint vertical streak (512x512) */
const whiteWallTex = () => ctex("whiteWall", 512, 512, (g) => {
  g.fillStyle = "#f7f3ea"; g.fillRect(0, 0, 512, 512);
  g.fillStyle = "rgba(228,220,205,0.5)";
  for (let i = 0; i < 14; i++) { const x = (i * 37) % 512; g.fillRect(x, 0, 5 + (i % 3) * 3, 512); }
  g.fillStyle = "rgba(255,255,255,0.6)";
  for (let i = 0; i < 10; i++) { const x = (i * 61 + 20) % 512; g.fillRect(x, 0, 4, 512); }
});
/** the wall screen, OFF: dark glass with a faint diagonal sheen (512x288) */
const screenOffTex = () => ctex("screenOff", 512, 288, (g) => {
  g.fillStyle = "#1c1e26"; g.fillRect(0, 0, 512, 288);
  g.fillStyle = "rgba(120,140,180,0.25)";
  g.beginPath(); g.moveTo(120, 0); g.lineTo(220, 0); g.lineTo(80, 288); g.lineTo(0, 288); g.closePath(); g.fill();
});
/** the wall screen, COUNTDOWN: "DAY 50" + big timer + "DAYS LEFT" (512x288) */
const screenCountdownTex = () => ctex("screenCountdown", 512, 288, (g) => {
  g.fillStyle = "#14161e"; g.fillRect(0, 0, 512, 288);
  g.fillStyle = "#ffffff"; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = "900 64px 'Arial Black', sans-serif"; g.fillText("DAY 50", 256, 62);
  g.font = "900 96px 'Arial Black', sans-serif"; g.fillStyle = "#7ddfe8"; g.fillText("49:23:59", 256, 160);
  g.font = "700 30px Arial, sans-serif"; g.fillStyle = "#b8c4d8"; g.fillText("DAYS LEFT  •  $5,000,000", 256, 246);
});
/** the wall screen, TREAT #1: "$500,000" + green ACCEPT button (512x288).
 *  The text MUST read in the S9b straight-on close-up. */
const screenTreatTex = () => ctex("screenTreat", 512, 288, (g) => {
  g.fillStyle = "#14161e"; g.fillRect(0, 0, 512, 288);
  g.fillStyle = "#ffffff"; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = "900 52px 'Arial Black', sans-serif"; g.fillText("TREAT #1", 256, 52);
  g.font = "900 84px 'Arial Black', sans-serif"; g.fillStyle = "#e8c45a"; g.fillText("$500,000", 256, 138);
  g.fillStyle = "#2fae5f"; g.beginPath(); g.roundRect(156, 196, 200, 64, 14); g.fill();
  g.fillStyle = "#ffffff"; g.font = "900 40px 'Arial Black', sans-serif"; g.fillText("ACCEPT", 256, 229);
});
/** Sarah's note on the wall (512x256): paper + handwriting. MUST read in S12a. */
const noteTex = () => ctex("noteSarah", 512, 256, (g) => {
  g.fillStyle = "#fdf6d8"; g.fillRect(0, 0, 512, 256);
  g.strokeStyle = "#d8cfae"; g.lineWidth = 4; g.strokeRect(4, 4, 504, 248);
  g.fillStyle = "#2a2a30"; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = "italic 700 44px Georgia, serif"; g.fillText("Thank you for the night", 256, 92);
  g.font = "italic 700 48px Georgia, serif"; g.fillText("— Sarah", 256, 168);
});
/** the green crayon scribbles on the wall (512x256, transparent background):
 *  loose wavy loops + a stick figure, drawn in green crayon strokes. */
const scribbleTex = () => ctex("scribbleGreen", 512, 256, (g) => {
  g.clearRect(0, 0, 512, 256);
  g.strokeStyle = "#3f9a3a"; g.lineCap = "round"; g.lineJoin = "round";
  const squiggle = (x0: number, y0: number, w: number, h: number, turns: number) => {
    g.lineWidth = 10; g.beginPath();
    for (let i = 0; i <= 60; i++) {
      const u = i / 60, x = x0 + u * w, y = y0 + Math.sin(u * turns * Math.PI * 2) * h * 0.5;
      if (i) g.lineTo(x, y); else g.moveTo(x, y);
    }
    g.stroke();
  };
  squiggle(30, 70, 200, 60, 3);
  squiggle(280, 150, 200, 70, 2.5);
  g.lineWidth = 9; g.beginPath(); g.arc(420, 70, 34, 0, 7); g.stroke(); // sun
  // a crayon stick figure
  g.lineWidth = 9;
  g.beginPath(); g.arc(90, 190, 16, 0, 7); g.stroke();
  g.beginPath(); g.moveTo(90, 206); g.lineTo(90, 236); g.moveTo(90, 216); g.lineTo(66, 226); g.moveTo(90, 216); g.lineTo(114, 226);
  g.moveTo(90, 236); g.lineTo(74, 254); g.moveTo(90, 236); g.lineTo(106, 254); g.stroke();
});

// ---------------- groups ----------------
const addBox = (g: THREE.Group, geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number, ry = 0, rx = 0, rz = 0) => {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z); m.rotation.set(rx, ry, rz);
  m.castShadow = true; m.receiveShadow = true; g.add(m);
  return m;
};
const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);

/** the low white bed: white frame + headboard + mattress + pillow + light-grey
 *  blanket. Headboard at local -z (against the north wall). Returns the group
 *  plus the pillow + blanket meshes — world.ts hides them during S6a
 *  (TIDUR REBAHAN: diganti kartu top-down "sleepersTop" di cast.ts). */
export const bedGroup = (w = 1.2, len = 2.0): THREE.Group & { pillow: THREE.Mesh; blanket: THREE.Mesh } => {
  const g = new THREE.Group();
  const frame = lam("chBedFrame", () => ({ color: "#efe9dc" }));
  const sheet = lam("chBedSheet", () => ({ color: "#ffffff" }));
  const blanket = lam("chBedBlanket", () => ({ color: "#d8d8de" }));
  addBox(g, box(w, 0.25, len), frame, 0, 0.2, 0);
  addBox(g, box(w, 0.9, 0.08), frame, 0, 0.7, -len / 2);
  addBox(g, box(w - 0.08, 0.22, len - 0.08), sheet, 0, 0.42, 0);
  const pillow = addBox(g, box(0.6, 0.12, 0.4), lam("chBedPillow", () => ({ color: "#ffffff" })), 0, 0.56, -len / 2 + 0.35);
  const blanketMesh = addBox(g, box(w - 0.04, 0.1, len * 0.58), blanket, 0, 0.52, len * 0.2);
  const out = g as THREE.Group & { pillow: THREE.Mesh; blanket: THREE.Mesh };
  out.pillow = pillow; out.blanket = blanketMesh;
  return out;
};

/** the small white table: round top + 4 legs + the grey drink glass + dead phone
 *  on top (small 3D props; the S3 close-ups use detailed Fx cards at the same spot). */
export const tableGroup = (): THREE.Group => {
  const g = new THREE.Group();
  const top = lam("chTable", () => ({ color: "#f4f0e6" }));
  const legM = lam("chTableLeg", () => ({ color: "#d8d2c2" }));
  const cyl = (r: number, h: number) => new THREE.CylinderGeometry(r, r, h, 12);
  addBox(g, cyl(0.42, 0.05), top, 0, 0.72, 0);
  for (const [lx, lz] of [[-0.32, -0.32], [0.32, -0.32], [-0.32, 0.32], [0.32, 0.32]] as const) {
    addBox(g, cyl(0.03, 0.7), legM, lx, 0.36, lz);
  }
  // grey drink glass (tumbler, grey liquid) — right side of the table top
  addBox(g, cyl(0.055, 0.16), lam("chGlass", () => ({ color: "#9a9a9e", transparent: true, opacity: 0.85 })), 0.18, 0.82, 0.1);
  addBox(g, cyl(0.048, 0.1), lam("chDrink", () => ({ color: "#8a8a8e" })), 0.18, 0.79, 0.1);
  // dead phone (dark slab, screen down) — left side of the table top
  addBox(g, box(0.09, 0.015, 0.17), lam("chPhone", () => ({ color: "#1c1e26" })), -0.18, 0.75, -0.08, 0.2);
  return g;
};

/** the white door on the north wall: panel + knob, origin at the hinge so
 *  world.ts can swing it open (rotation.y = -doorOpen * 1.9, into the room). */
export const doorGroup = (): THREE.Group => {
  const g = new THREE.Group();
  const panel = lam("chDoor", () => ({ color: "#f2ede2" }));
  const knobM = lam("chDoorKnob", () => ({ color: "#c9a24e" }));
  addBox(g, box(1.05, 2.2, 0.06), panel, 0.525, 1.1, 0);
  addBox(g, box(0.9, 0.9, 0.02), lam("chDoorPanel", () => ({ color: "#e8e2d2" })), 0.525, 1.55, 0.035);
  addBox(g, box(0.9, 0.9, 0.02), lam("chDoorPanel2", () => ({ color: "#e8e2d2" })), 0.525, 0.65, 0.035);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), knobM);
  knob.position.set(0.95, 1.05, 0.06); knob.castShadow = true; g.add(knob);
  return g;
};

/** the wall screen: dark frame + three state planes at the same spot (off /
 *  countdown / treat); world.ts toggles visibility by screenState(f). */
export const screenGroup = (): { frame: THREE.Group; off: THREE.Mesh; countdown: THREE.Mesh; treat: THREE.Mesh } => {
  const g = new THREE.Group();
  addBox(g, box(1.8, 1.05, 0.06), lam("chScreenFrame", () => ({ color: "#1a1a22" })), 0, 0, -0.02);
  const mk = (tex: THREE.Texture) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.95),
      new THREE.MeshLambertMaterial({ map: tex }));
    m.position.set(0, 0, 0.015); m.castShadow = false; m.receiveShadow = false;
    g.add(m);
    return m;
  };
  const off = mk(screenOffTex());
  const countdown = mk(screenCountdownTex());
  const treat = mk(screenTreatTex());
  return { frame: g, off, countdown, treat };
};

/** a mystery box: brown cardboard + tape cross + red ribbon + bow. Origin at
 *  the floor centre; world.ts scales it in (no pop-in). */
export const mysteryBoxGroup = (): THREE.Group => {
  const g = new THREE.Group();
  const card = lam("chCardboard", () => ({ color: "#c9a06a" }));
  const tapeM = lam("chCardTape", () => ({ color: "#e8dcc0" }));
  const ribbon = lam("chRibbon", () => ({ color: "#c8352c" }));
  addBox(g, box(0.55, 0.5, 0.55), card, 0, 0.25, 0);
  addBox(g, box(0.56, 0.02, 0.12), tapeM, 0, 0.5, 0);
  addBox(g, box(0.12, 0.51, 0.56), ribbon, 0, 0.25, 0);
  addBox(g, box(0.56, 0.51, 0.12), ribbon, 0, 0.25, 0);
  // bow: two small red loops on top
  const bow = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.025, 8, 12, Math.PI), ribbon);
  bow.position.set(0, 0.52, 0); bow.rotation.set(0, 0, 0); bow.castShadow = true; g.add(bow);
  const bow2 = bow.clone(); bow2.rotation.y = Math.PI / 2; g.add(bow2);
  return g;
};

/** the money stack (S1 hook only): three green bill stacks + white bands. */
export const moneyGroup = (): THREE.Group => {
  const g = new THREE.Group();
  const bill = lam("chBill", () => ({ color: "#4f8a4a" }));
  const band = lam("chBillBand", () => ({ color: "#f4f0e6" }));
  for (let i = 0; i < 3; i++) {
    addBox(g, box(0.5, 0.09, 0.32), bill, (i - 1) * 0.28, 0.045 + i * 0.095, (i % 2) * 0.1 - 0.05, (i - 1) * 0.12);
    addBox(g, box(0.1, 0.095, 0.33), band, (i - 1) * 0.28, 0.045 + i * 0.095, (i % 2) * 0.1 - 0.05, (i - 1) * 0.12);
  }
  return g;
};

/** Jimmy the beetle: black body + head + 6 legs. Origin at the floor.
 *  QA fix Video 77: diperbesar (badan ~0.15 m) + kaki lebih panjang supaya
 *  JELAS terbaca sebagai kumbang di still S7/S8 — dulu sekecil titik dan
 *  terkubur di bawah karpet. */
export const jimmyGroup = (): THREE.Group => {
  const g = new THREE.Group();
  const black = lam("chJimmy", () => ({ color: "#1a1a1e" }));
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), black);
  body.scale.set(1, 0.6, 1.4); body.position.y = 0.033; body.castShadow = true; g.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), black);
  head.position.set(0, 0.028, 0.078); head.castShadow = true; g.add(head);
  for (const s of [-1, 1] as const) for (let i = 0; i < 3; i++) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.008, 0.008), black);
    leg.position.set(s * 0.062, 0.022, -0.035 + i * 0.035);
    leg.rotation.z = s * 0.7; leg.rotation.y = s * (0.4 - i * 0.4);
    g.add(leg);
  }
  return g;
};

/** the red ceiling lamp: small red dome + glowing red bulb (MeshBasicMaterial,
 *  stays red-bright even in the dark). Visible only while the lights are out. */
export const redLampGroup = (): THREE.Group => {
  const g = new THREE.Group();
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2),
    lam("chLampDome", () => ({ color: "#c8352c", side: THREE.DoubleSide })));
  dome.position.y = 0; dome.castShadow = true; g.add(dome);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), new THREE.MeshBasicMaterial({ color: "#ff5a3a" }));
  bulb.position.y = -0.06; g.add(bulb);
  return g;
};

export type ChallengeSet = {
  door: THREE.Group;
  screenOff: THREE.Mesh; screenCountdown: THREE.Mesh; screenTreat: THREE.Mesh;
  box1: THREE.Group; box2: THREE.Group;
  scribbles: THREE.Mesh; note: THREE.Mesh;
  money: THREE.Group; jimmy: THREE.Group; redLamp: THREE.Group;
  bedPillow: THREE.Mesh; bedBlanket: THREE.Mesh;
};

/** a theatre-set room shell: white tile floor + north (back) wall + two side
 *  walls, OPEN on the south side toward the camera. Walls are added with
 *  b.add directly — NO inTheWay cull (a back wall 1 m behind the look target
 *  would be culled by the ray test). LED strip (unlit white, MeshBasic) runs
 *  along the base of all three walls. */
const roomShell = (b: Batch, x0: number, z0: number, x1: number, z1: number) => {
  const floorM = lam("chFloor", () => ({ map: whiteTileTex() }));
  const wall = lam("chWall", () => ({ map: whiteWallTex() }));
  const H = ROOM_H;
  b.add(boxGeo(V(x0, 0.02, z0), V(x1, 0.06, z1), 1), floorM); // floor (tile 1 m)
  b.add(quad(V(x0, 0, z0), V(x1, 0, z0), V(x1, H, z0), V(x0, H, z0), (x1 - x0) / 2, 1), wall); // back (north)
  b.add(quad(V(x0, 0, z1), V(x0, 0, z0), V(x0, H, z0), V(x0, H, z1), (z1 - z0) / 2, 1), wall); // west
  b.add(quad(V(x1, 0, z0), V(x1, 0, z1), V(x1, H, z1), V(x1, H, z0), (z1 - z0) / 2, 1), wall); // east
  // baseboards along the three walls
  const base = lam("chBase", () => ({ color: "#e8e2d2" }));
  b.add(boxGeo(V(x0, 0.06, z0), V(x1, 0.16, z0 + 0.05), 4), base);
  b.add(boxGeo(V(x0, 0.06, z0), V(x0 + 0.05, 0.16, z1), 4), base);
  b.add(boxGeo(V(x1 - 0.05, 0.06, z0), V(x1, 0.16, z1), 4), base);
  // LED strip: thin glowing white band just above the baseboards (unlit)
  const led = new THREE.MeshBasicMaterial({ color: "#ffffff" });
  b.add(boxGeo(V(x0 + 0.05, 0.17, z0 + 0.02), V(x1 - 0.05, 0.21, z0 + 0.05), 4), led);
  b.add(boxGeo(V(x0 + 0.02, 0.17, z0 + 0.05), V(x0 + 0.05, 0.21, z1 - 0.05), 4), led);
  b.add(boxGeo(V(x1 - 0.05, 0.17, z0 + 0.05), V(x1 - 0.02, 0.21, z1 - 0.05), 4), led);
};

/** build the whole challenge world. Returns the per-frame animated pieces:
 *  the door (swings per doorOpen), the three screen states, the two mystery
 *  boxes (scale in), the scribbles + note planes, the money stack (S1 only),
 *  Jimmy (walks the floor), the red lamp (lights-out only). Visibility and
 *  transforms are set per frame in world.ts. */
export const buildChallenge = (root: THREE.Object3D, kit: Kit, rays: unknown[] = []): ChallengeSet => {
  const b = new Batch(), r = rng(77);
  void kit; void rays; void r;
  const [x0, z0, x1, z1] = ROOM;

  // ---- the room shell ----
  roomShell(b, x0, z0, x1, z1);

  // ---- red button on the north wall (small red disc + ring) ----
  b.add(new THREE.CylinderGeometry(0.09, 0.09, 0.04, 16), lam("chButton", () => ({ color: "#c8352c" })),
    new THREE.Matrix4().compose(V(BUTTON_POS[0], BUTTON_POS[1], BUTTON_POS[2] + 0.02),
      new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), Math.PI / 2), V(1, 1, 1)));
  b.add(new THREE.CylinderGeometry(0.12, 0.12, 0.02, 16), lam("chButtonRing", () => ({ color: "#8a8a96" })),
    new THREE.Matrix4().compose(V(BUTTON_POS[0], BUTTON_POS[1], BUTTON_POS[2] + 0.01),
      new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), Math.PI / 2), V(1, 1, 1)));

  // ---- HARUS BANYAK density props (all static, merged in the batch) ----
  // white rug (flat cylinder) in the middle of the room
  b.add(new THREE.CylinderGeometry(1.1, 1.1, 0.02, 24), lam("chRug", () => ({ color: "#e8e2d2" })),
    new THREE.Matrix4().makeTranslation(0, 0.07, 0.3));
  b.add(new THREE.CylinderGeometry(0.85, 0.85, 0.022, 24), lam("chRugIn", () => ({ color: "#d8cfc0" })),
    new THREE.Matrix4().makeTranslation(0, 0.071, 0.3));
  // plant in a white pot (east corner) — the one green accent besides the crayon
  b.add(new THREE.CylinderGeometry(0.16, 0.12, 0.3, 12), lam("chPot", () => ({ color: "#f4f0e6" })),
    new THREE.Matrix4().makeTranslation(3.5, 0.21, -2.5));
  b.add(new THREE.SphereGeometry(0.32, 10, 8), lam("chPlant", () => ({ color: "#4f8a4a" })),
    new THREE.Matrix4().makeTranslation(3.5, 0.55, -2.5));
  b.add(new THREE.SphereGeometry(0.22, 10, 8), lam("chPlant2", () => ({ color: "#62ae4c" })),
    new THREE.Matrix4().makeTranslation(3.35, 0.75, -2.45));
  // two white wall shelves on the north wall with small coloured books
  const shelfM = lam("chShelf", () => ({ color: "#efe9dc" }));
  const bookCols = ["#b8553a", "#2f7a7a", "#e8c45a", "#4f8a5a", "#3f6fb5", "#c25a7a"];
  for (const sy of [1.9, 2.4] as const) {
    b.add(boxGeo(V(-3.6, sy, -2.98), V(-2.2, sy + 0.05, -2.88), 2), shelfM);
    for (let i = 0; i < 5; i++) {
      const bx = -3.5 + i * 0.26;
      b.add(boxGeo(V(bx, sy + 0.05, -2.96), V(bx + 0.2, sy + 0.32, -2.9), 1),
        lam("chBook" + sy + i, () => ({ color: bookCols[(i + (sy === 1.9 ? 0 : 2)) % 6] })));
    }
  }
  // three framed pictures on the walls (white frames, soft colour art)
  const picCols = ["#e8c45a", "#7ddfe8", "#e8a0a0"];
  for (let i = 0; i < 3; i++) {
    const px = -0.6 + i * 0.9;
    b.add(boxGeo(V(px - 0.3, 2.1, -2.98), V(px + 0.3, 2.6, -2.93), 2), lam("chPicFrame", () => ({ color: "#efe9dc" })));
    b.add(boxGeo(V(px - 0.24, 2.16, -2.97), V(px + 0.24, 2.54, -2.92), 1), lam("chPic" + i, () => ({ color: picCols[i] })));
  }
  // white stool + floor cushion (south-west corner, foreground in wide shots)
  b.add(new THREE.CylinderGeometry(0.28, 0.28, 0.06, 12), lam("chStool", () => ({ color: "#f4f0e6" })),
    new THREE.Matrix4().makeTranslation(-2.6, 0.45, 1.8));
  for (const a of [0, 1.57, 3.14, 4.71] as const) {
    b.add(new THREE.CylinderGeometry(0.03, 0.03, 0.42, 8), lam("chStoolLeg", () => ({ color: "#d8d2c2" })),
      new THREE.Matrix4().makeTranslation(-2.6 + Math.cos(a) * 0.2, 0.21, 1.8 + Math.sin(a) * 0.2));
  }
  b.add(boxGeo(V(1.9, 0.06, 1.9), V(2.6, 0.2, 2.6), 2), lam("chCushion", () => ({ color: "#e8c45a" })));

  b.build(root);

  // ---- separate groups (animated per frame in world.ts) ----
  const bed = bedGroup();
  bed.position.set(BED_POS[0], BED_POS[1], BED_POS[2]);
  root.add(bed);

  const table = tableGroup();
  table.position.set(TABLE_POS[0], TABLE_POS[1], TABLE_POS[2]);
  root.add(table);

  const door = doorGroup();
  door.position.set(DOOR_HINGE_X, 0, -2.97);
  root.add(door);
  // door frame (static, in its own small batch so it doesn't merge with the door)
  {
    const fb = new Batch();
    const frameM = lam("chDoorFrame", () => ({ color: "#e8e2d2" }));
    fb.add(boxGeo(V(DOOR_X - 0.6, 0, -3.0), V(DOOR_X - 0.53, 2.3, -2.94), 2), frameM);
    fb.add(boxGeo(V(DOOR_X + 0.53, 0, -3.0), V(DOOR_X + 0.6, 2.3, -2.94), 2), frameM);
    fb.add(boxGeo(V(DOOR_X - 0.6, 2.24, -3.0), V(DOOR_X + 0.6, 2.3, -2.94), 2), frameM);
    fb.build(root);
  }

  const screen = screenGroup();
  screen.frame.position.set(SCREEN_POS[0], SCREEN_POS[1], SCREEN_POS[2]);
  root.add(screen.frame);

  const box1 = mysteryBoxGroup();
  box1.position.set(BOX_POS[0], BOX_POS[1], BOX_POS[2]);
  box1.scale.setScalar(0);
  root.add(box1);
  const box2 = mysteryBoxGroup();
  box2.position.set(BOX_POS[0], BOX_POS[1], BOX_POS[2]);
  box2.scale.setScalar(0);
  root.add(box2);

  // green scribbles plane (transparent, on the north wall, west section)
  const scribbles = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.8),
    new THREE.MeshLambertMaterial({ map: scribbleTex(), transparent: true }));
  scribbles.position.set(SCRIBBLE_POS[0], SCRIBBLE_POS[1], SCRIBBLE_POS[2]);
  scribbles.visible = false;
  root.add(scribbles);

  // Sarah's note plane (on the north wall)
  const note = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.45),
    new THREE.MeshLambertMaterial({ map: noteTex() }));
  note.position.set(NOTE_POS[0], NOTE_POS[1], NOTE_POS[2]);
  note.visible = false;
  root.add(note);

  const money = moneyGroup();
  money.position.set(MONEY_POS[0], MONEY_POS[1], MONEY_POS[2]);
  root.add(money);

  const jimmy = jimmyGroup();
  jimmy.position.set(0.2, 0, 1.2);
  jimmy.visible = false;
  root.add(jimmy);

  const redLamp = redLampGroup();
  redLamp.position.set(0, ROOM_H - 0.05, 0);
  redLamp.visible = false;
  root.add(redLamp);

  void NOINK;
  void D0;
  return { door, screenOff: screen.off, screenCountdown: screen.countdown, screenTreat: screen.treat, box1, box2, scribbles, note, money, jimmy, redLamp, bedPillow: bed.pillow, bedBlanket: bed.blanket };
};
