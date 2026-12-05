// Would You Survive For $1M? — EASY-RENDER version (WouldYouSurvive1mEasy, 720x1280, 30 fps, 2109 frames).
// ONE concrete cell (x -3..3, z -2.5..2.5, height 3.2 m), reused for every shot —
// PINDAH KAMERA, bukan set baru. Textured concrete (aggregate + fine cracks +
// stains, NEVER flat colour), square hole in the ceiling + square hole in the
// floor (the platform passes through), iron bed on the back-left wall, wall lamp
// (red idle / GREEN when the platform comes / blue night), sink + bucket +
// pipes + vent + shelf + debris (HARUS BANYAK: dense but neat), floor-number
// sign on the wall ("48" / "133" / "171"), and a SEPARATE stacked-cells set for
// the S3 vertical-shaft cutaway (5 cells at (12, 0, -12), big "48").
// TEMPLATE UPGRADE (5 Des 2026, standar wajib — pola terverifikasi Video 75):
// ACES tone mapping + MSAA 4 + GTAO (N8AO) + shadow map 4096 + PMREM environment
// from the sky. Post chain: InkPass (world ink lines, own pass) -> [GTAO -> ACES
// tone mapping + colour grade], MSAA 4.
// Walls/ceiling are single-sided planes facing INWARD, so cameras sitting just
// outside the cell (S1 CU, S7) see straight through them (backface culled) while
// cameras inside see solid concrete. The same trick keeps the sun from being
// blocked by the ceiling: the interior is lit like a studio, shadows fall from
// the bed / platform / characters onto the floor.
// Anti-flicker: floor/ceiling planes around the holes are separate pieces,
// never coplanar; fog fades are not used (hard cuts only).
import * as THREE from "three";
import { V, lam } from "./build";
import { ctex } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, SHOTS, camAt, V3, smooth, clamp01, ShotDef, lightAt,
  fogAt, rainAt, gateOpenAt, flagDropAt, platformY, platformHere, heatAt,
  lampColor, floorAt, STACK_X, STACK_Z, STACK_CELL_H, BED } from "./story";

/** deterministic hash in [0, 1) */
const hh = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

/** textured concrete: grey base + aggregate speckle + fine cracks + stains.
 *  One 512 canvas, tiled 2x2 on the big walls so the grain stays visible. */
const concreteTex = () => ctex("concrete82", 512, 512, (g, r) => {
  g.fillStyle = "#8f8d88"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 5200; i++) {
    const x = r() * 512, y = r() * 512, s = 1 + r() * 3.2;
    const v = 110 + Math.floor(r() * 70);
    g.fillStyle = `rgba(${v},${v - 4},${v - 8},${0.25 + r() * 0.4})`;
    g.fillRect(x, y, s, s);
  }
  // fine cracks
  g.strokeStyle = "rgba(52,50,46,0.55)"; g.lineWidth = 1.4;
  for (let i = 0; i < 14; i++) {
    let x = r() * 512, y = r() * 512;
    g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 6; k++) { x += (r() - 0.5) * 70; y += (r() - 0.5) * 70; g.lineTo(x, y); }
    g.stroke();
  }
  // damp stains near the bottom + a dark corner blotch
  for (let i = 0; i < 9; i++) {
    const x = r() * 512, y = 380 + r() * 130, rad = 30 + r() * 60;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, "rgba(70,68,60,0.28)"); gr.addColorStop(1, "rgba(70,68,60,0)");
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill();
  }
});
const concreteMat = () => lam("concrete82", () => ({ map: concreteTex() }));
const concreteMatDark = () => lam("concrete82dark", () => ({ map: concreteTex(), color: "#b9b5ae" }));

/** floor-number sign texture: dark steel plate + big pale digits. */
const signTex = (num: string) => ctex("sign82" + num, 256, 160, (g) => {
  g.fillStyle = "#2e3138"; g.fillRect(0, 0, 256, 160);
  g.strokeStyle = "#c8cdd4"; g.lineWidth = 6; g.strokeRect(8, 8, 240, 144);
  g.fillStyle = "#e8ecf0"; g.font = "900 92px 'Arial Black', sans-serif";
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText(num, 128, 86);
  g.fillStyle = "#9aa2ac"; g.font = "700 22px Arial, sans-serif";
  g.fillText("FLOOR", 128, 138);
});

type Mats = Record<string, THREE.Material>;

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight; private fill: THREE.DirectionalLight; private rim: THREE.DirectionalLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#8a8f98", 8, 45);
  private sunCache = new Map<string, THREE.Vector3>();
  private pmrem: THREE.PMREMGenerator | null = null; private envRT: THREE.WebGLRenderTarget | null = null; private envKey = "";
  private shafts: THREE.Mesh[] = []; // god-ray cones through the ceiling hole
  private dust: THREE.Points; private dustMat: THREE.PointsMaterial;
  private dustSeed: { x: number; y: number; z: number; ph: number; sp: number }[] = [];
  private platform: THREE.Group;
  private lampLens: THREE.Mesh; private lampLight: THREE.PointLight;
  private heatLight: THREE.PointLight;
  private signMeshes: Record<string, THREE.Mesh> = {};
  private stackGroup: THREE.Group;
  private dummy = new THREE.Object3D();
  private frustum = new THREE.Frustum();
  private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph = new THREE.Sphere();

  constructor() {
    const R = this.root, M: Mats = {};
    void M;
    // ---- sky + light ----
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() },
        c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; varying vec3 vP;
        void main(){ float el = asin(clamp(normalize(vP).y, -1.0, 1.0));
          vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el));
          c = mix(c, c2, smoothstep(e.x, e.y, el));
          c = mix(c, c3, smoothstep(e.y, e.z, el));
          c = mix(c, c4, smoothstep(e.z, e.w, el));
          gl_FragColor = vec4(c, 1.0); }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1100, 48, 24), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK);
    R.add(this.sky);
    this.hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 1.1);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.6);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(4096, 4096); // TEMPLATE UPGRADE: 4096 shadow map (was 1024)
    this.fill = new THREE.DirectionalLight("#9fb8ff", 0.35);
    // FILM LIGHT: rim light from behind the subject, warm edge on the shadow side.
    this.rim = new THREE.DirectionalLight("#ffb066", 0.5);
    R.add(this.hemi, this.sun, this.sun.target, this.fill, this.fill.target, this.rim, this.rim.target);
    // ---- heat light (S4): orange point light in the middle of the cell ----
    this.heatLight = new THREE.PointLight(0xff7a2a, 0, 9, 1.6);
    this.heatLight.position.set(0, 1.8, 0);
    R.add(this.heatLight);

    // ---- the cell: inward-facing planes (see header note) ----
    const cell = new THREE.Group();
    const conc = concreteMat(), concD = concreteMatDark();
    const wall = (w: number, h: number, mat: THREE.Material) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
      m.receiveShadow = true;
      cell.add(m);
      return m;
    };
    // back wall (z -2.5, faces +z)
    const bw = wall(6, 3.2, conc); bw.position.set(0, 1.6, -2.5);
    // front wall (z +2.5, faces -z)
    const fw = wall(6, 3.2, conc); fw.position.set(0, 1.6, 2.5); fw.rotation.y = Math.PI;
    // left wall (x -3, faces +x)
    const lw = wall(5, 3.2, concD); lw.position.set(-3, 1.6, 0); lw.rotation.y = Math.PI / 2;
    // right wall (x +3, faces -x)
    const rw = wall(5, 3.2, concD); rw.position.set(3, 1.6, 0); rw.rotation.y = -Math.PI / 2;
    // floor: 4 planes around the 1.5x1.5 hole at (0, 0), facing up
    const floorPiece = (w: number, d: number, x: number, z: number) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), concD);
      m.rotation.x = -Math.PI / 2; m.position.set(x, 0.001, z); m.receiveShadow = true;
      cell.add(m);
    };
    floorPiece(6, 1.75, 0, 1.625);   // front strip z 0.75..2.5
    floorPiece(6, 1.75, 0, -1.625);  // back strip z -2.5..-0.75
    floorPiece(2.25, 1.5, -1.875, 0); // left strip x -3..-0.75
    floorPiece(2.25, 1.5, 1.875, 0);  // right strip x 0.75..3
    // ceiling: 4 planes around the hole at y 3.2, facing down
    const ceilPiece = (w: number, d: number, x: number, z: number) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), conc);
      m.rotation.x = Math.PI / 2; m.position.set(x, 3.2, z);
      cell.add(m);
    };
    ceilPiece(6, 1.75, 0, 1.625);
    ceilPiece(6, 1.75, 0, -1.625);
    ceilPiece(2.25, 1.5, -1.875, 0);
    ceilPiece(2.25, 1.5, 1.875, 0);
    // hole rims: dark steel frames around both holes (readable, neat)
    const rimMat = lam("holeRim82", () => ({ color: "#3a3d42" }));
    const rimGeoH = new THREE.BoxGeometry(1.7, 0.06, 0.1);
    const rimGeoV = new THREE.BoxGeometry(0.1, 0.06, 1.7);
    for (const y of [0.02, 3.18]) {
      for (const dz of [-0.8, 0.8]) { const m = new THREE.Mesh(rimGeoH, rimMat); m.position.set(0, y, dz); cell.add(m); }
      for (const dx of [-0.8, 0.8]) { const m = new THREE.Mesh(rimGeoV, rimMat); m.position.set(dx, y, 0); cell.add(m); }
    }
    R.add(cell);

    // ---- iron bed (back-left wall): frame + mattress + pillow + blanket ----
    {
      const bed = new THREE.Group();
      const iron = lam("iron82", () => ({ color: "#3f444a" }));
      const frameTop = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.08, 0.9), iron);
      frameTop.position.set(-1.8, 0.42, -2.0); bed.add(frameTop);
      for (const [lx, lz] of [[-2.8, -2.42], [-0.8, -2.42], [-2.8, -1.58], [-0.8, -1.58]] as const) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.42, 0.07), iron);
        leg.position.set(lx, 0.21, lz); bed.add(leg);
      }
      // headboard bars
      for (let i = 0; i < 4; i++) {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.55, 0.05), iron);
        bar.position.set(-2.82 + i * 0.02, 0.7, -2.0); bar.position.x = -2.82; bar.position.z = -2.42 + i * 0.28;
        bed.add(bar);
      }
      const mattress = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.14, 0.85),
        lam("mattress82", () => ({ color: "#cfc8b8" })));
      mattress.position.set(-1.8, 0.53, -2.0); mattress.castShadow = true; mattress.receiveShadow = true; bed.add(mattress);
      const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.12, 0.7),
        lam("pillow82", () => ({ color: "#efe9db" })));
      pillow.position.set(-2.55, 0.64, -2.0); pillow.rotation.y = 0.08; bed.add(pillow);
      const blanket = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.07, 0.88),
        lam("blanket82", () => ({ color: "#5a6e7a" })));
      blanket.position.set(-1.35, 0.62, -2.0); blanket.rotation.y = -0.04; bed.add(blanket);
      R.add(bed);
    }

    // ---- wall props (HARUS BANYAK, padat tapi rapi) ----
    const steel = lam("steel82", () => ({ color: "#7d838c" }));
    const darkSteel = lam("darkSteel82", () => ({ color: "#4a4e55" }));
    // vertical pipes on the right wall
    for (const [px, pz, pr] of [[2.92, -0.6, 0.09], [2.92, 0.1, 0.06]] as const) {
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(pr, pr, 3.2, 10), steel);
      pipe.position.set(px, 1.6, pz); R.add(pipe);
    }
    // vent grille high on the back wall
    {
      const vent = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.45, 0.06), darkSteel);
      vent.position.set(-2.0, 2.8, -2.47); R.add(vent);
      for (let i = 0; i < 4; i++) {
        const slat = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.05, 0.02), steel);
        slat.position.set(-2.0, 2.68 + i * 0.09, -2.43); R.add(slat);
      }
    }
    // sink + faucet on the right wall (back corner)
    {
      const basin = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.22, 0.42),
        lam("sink82", () => ({ color: "#b9bec4" })));
      basin.position.set(2.72, 0.95, -1.9); basin.castShadow = true; R.add(basin);
      const tap = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.3, 8), steel);
      tap.position.set(2.9, 1.18, -1.9); tap.rotation.z = 0.5; R.add(tap);
      const pipeD = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.85, 8), steel);
      pipeD.position.set(2.9, 0.5, -1.9); R.add(pipeD);
    }
    // bucket + mop in the front-right corner
    {
      const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.17, 0.3, 14),
        lam("bucket82", () => ({ color: "#6a7076" })));
      bucket.position.set(2.4, 0.15, 1.9); bucket.castShadow = true; R.add(bucket);
      const mop = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.5, 8),
        lam("mop82", () => ({ color: "#8a6a3a" })));
      mop.position.set(2.75, 0.75, 2.2); mop.rotation.z = 0.22; mop.rotation.x = -0.1; R.add(mop);
      const mopHead = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.08, 0.08),
        lam("mopHead82", () => ({ color: "#c8b890" })));
      mopHead.position.set(2.62, 0.06, 2.24); mopHead.rotation.z = 0.22; R.add(mopHead);
    }
    // shelf with cups on the back wall
    {
      const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.05, 0.28),
        lam("shelf82", () => ({ color: "#6a5a42" })));
      shelf.position.set(0.6, 1.7, -2.38); R.add(shelf);
      const cupCols = ["#b8452a", "#3f6fb5", "#c8a03a"];
      cupCols.forEach((c, i) => {
        const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.12, 10),
          lam("cup82" + i, () => ({ color: c })));
        cup.position.set(0.3 + i * 0.3, 1.79, -2.38); R.add(cup);
      });
    }
    // floor debris near the walls (crumpled paper, small stones, a broken plate)
    for (let i = 0; i < 8; i++) {
      const s = 0.05 + hh(i, 5) * 0.06;
      const d = new THREE.Mesh(new THREE.BoxGeometry(s, s * 0.6, s),
        lam("debris82" + i, () => ({ color: i % 2 ? "#a89f8d" : "#7a766c" })));
      const side = i % 2 ? 1 : -1;
      d.position.set(side * (2.2 + hh(i, 9) * 0.6), s * 0.3, -2.1 + hh(i, 13) * 4.0);
      d.rotation.y = hh(i, 17) * Math.PI;
      R.add(d);
    }

    // ---- wall lamp (back wall, right side) + its point light ----
    {
      const housing = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.18, 0.1), darkSteel);
      housing.position.set(1.8, 2.3, -2.46); R.add(housing);
      this.lampLens = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.1, 0.06),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 0.3, 0.2) }));
      this.lampLens.position.set(1.8, 2.3, -2.4); R.add(this.lampLens);
      this.lampLight = new THREE.PointLight(0xff3020, 1.1, 8, 1.5);
      this.lampLight.position.set(1.8, 2.3, -2.1);
      R.add(this.lampLight);
    }

    // ---- floor-number signs on the back wall (one mesh per number, toggled) ----
    for (const num of ["48", "133", "171"] as const) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.6),
        new THREE.MeshLambertMaterial({ map: signTex(num) }));
      m.position.set(-1.55, 1.6, -2.47);
      m.visible = false;
      this.signMeshes[num] = m;
      R.add(m);
    }

    // ---- the platform: concrete slab + LOTS of leftover food (3D props) ----
    {
      const g = new THREE.Group();
      const slab = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.12, 1.3), concreteMatDark());
      slab.castShadow = true; slab.receiveShadow = true; g.add(slab);
      const slabRim = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.05, 1.38), darkSteel);
      slabRim.position.y = -0.07; g.add(slabRim);
      const plateM = lam("plate82", () => ({ color: "#e8e4da" }));
      const bowlM = lam("bowl82", () => ({ color: "#d8d2c4" }));
      const bottleG = lam("bottleG82", () => ({ color: "#3a6a3a" }));
      const bottleB = lam("bottleB82", () => ({ color: "#5a3a22" }));
      const breadM = lam("bread82", () => ({ color: "#c98a4a" }));
      const appleM = lam("apple3d82", () => ({ color: "#d81f2a" }));
      const boneM = lam("bone82", () => ({ color: "#efe8d8" }));
      const glassM = lam("glass82", () => ({ color: "#c8d8e0" }));
      const meatM = lam("meat82", () => ({ color: "#8a4a2a" }));
      const add = (mesh: THREE.Mesh, x: number, y: number, z: number, ry = 0, rz = 0) => {
        mesh.position.set(x, y, z); mesh.rotation.y = ry; mesh.rotation.z = rz;
        mesh.castShadow = true; g.add(mesh);
      };
      // plates (some empty, some tilted — leftovers)
      for (let i = 0; i < 5; i++) {
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.13, 0.03, 16), plateM);
        add(p, -0.42 + (i % 3) * 0.42, 0.075, -0.42 + Math.floor(i / 3) * 0.5, hh(i, 3) * 3, i === 3 ? 0.35 : 0);
      }
      // bowls
      for (let i = 0; i < 3; i++) {
        const b = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.08, 0.09, 14), bowlM);
        add(b, 0.45 - i * 0.45, 0.105, 0.42, hh(i, 7) * 3);
      }
      // bottles (one tipped over)
      for (let i = 0; i < 3; i++) {
        const b = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.28, 10), i % 2 ? bottleG : bottleB);
        if (i === 2) { b.rotation.z = Math.PI / 2 - 0.08; add(b, -0.1, 0.11, 0.05, 0, 0); }
        else add(b, -0.5 + i * 0.95, 0.2, -0.05, hh(i, 11) * 3);
      }
      // bread loaves + rolls
      for (let i = 0; i < 3; i++) {
        const b = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.09, 0.13), breadM);
        add(b, 0.35 - i * 0.4, 0.105, 0.28 - i * 0.12, hh(i, 15) * 3);
      }
      // apples (red, round — the hero fruit also sits here)
      for (let i = 0; i < 3; i++) {
        const a = new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 10), appleM);
        add(a, 0.35, 0.12, 0.25, 0, 0);
        a.position.set(0.15 + i * 0.14, 0.12, -0.35 + (i % 2) * 0.2);
      }
      // chicken bones + a drumstick
      for (let i = 0; i < 3; i++) {
        const bone = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.03, 0.03), boneM);
        add(bone, -0.35 + i * 0.35, 0.075, 0.5, hh(i, 19) * 3);
      }
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.07, 0.07), meatM);
      add(leg, 0.05, 0.095, -0.5, 0.7);
      // drinking glasses
      for (let i = 0; i < 2; i++) {
        const gl = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.13, 12), glassM);
        add(gl, -0.55 + i * 1.05, 0.125, 0.15, 0, 0);
      }
      g.position.set(0, 3.6, 0);
      this.platform = g;
      R.add(g);
    }

    // ---- cutaway stack: 5 cells at (12, 0, -12), visible only f560-700 ----
    {
      const g = new THREE.Group();
      const wallM = concreteMat();
      for (let lv = 0; lv < 5; lv++) {
        const y0 = lv * STACK_CELL_H;
        const floor = new THREE.Mesh(new THREE.BoxGeometry(6, 0.18, 4), concreteMatDark());
        floor.position.set(STACK_X, y0 + 0.09, STACK_Z); g.add(floor);
        const back = new THREE.Mesh(new THREE.BoxGeometry(6, STACK_CELL_H, 0.18), wallM);
        back.position.set(STACK_X, y0 + STACK_CELL_H / 2, STACK_Z - 2); g.add(back);
        const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.18, STACK_CELL_H, 4), wallM);
        sideL.position.set(STACK_X - 3, y0 + STACK_CELL_H / 2, STACK_Z); g.add(sideL);
        const sideR = new THREE.Mesh(new THREE.BoxGeometry(0.18, STACK_CELL_H, 4), wallM);
        sideR.position.set(STACK_X + 3, y0 + STACK_CELL_H / 2, STACK_Z); g.add(sideR);
        if (lv === 4) {
          const roof = new THREE.Mesh(new THREE.BoxGeometry(6, 0.18, 4), concreteMatDark());
          roof.position.set(STACK_X, y0 + STACK_CELL_H + 0.09, STACK_Z); g.add(roof);
        }
        // bedroll in every cell (prisoners sleep here)
        const roll = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.12, 0.7),
          lam("roll82" + lv, () => ({ color: lv % 2 ? "#7a6e5a" : "#5a6e7a" })));
        roll.position.set(STACK_X - 1.6, y0 + 0.24, STACK_Z - 1.2); g.add(roll);
      }
      // big "48" on the middle cell (lv 2: y 6.4..9.6, centre 8.0)
      const big48 = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.4),
        new THREE.MeshLambertMaterial({ map: signTex("48") }));
      big48.position.set(STACK_X + 1.2, 8.0, STACK_Z - 1.88);
      g.add(big48);
      g.visible = false;
      this.stackGroup = g;
      R.add(g);
    }

    // ---- god rays through the ceiling hole (day + golden only) ----
    {
      const shaftTex = (() => {
        const cv = document.createElement("canvas"); cv.width = 64; cv.height = 256;
        const g = cv.getContext("2d")!;
        const gr = g.createRadialGradient(32, 60, 0, 32, 128, 150);
        gr.addColorStop(0, "rgba(255,240,200,0.9)"); gr.addColorStop(0.5, "rgba(255,240,200,0.35)"); gr.addColorStop(1, "rgba(255,240,200,0)");
        g.fillStyle = gr; g.fillRect(0, 0, 64, 256);
        const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
      })();
      for (let i = 0; i < 3; i++) {
        const cone = new THREE.Mesh(new THREE.ConeGeometry(1.1, 9, 12, 1, true),
          new THREE.MeshBasicMaterial({ map: shaftTex, transparent: true, opacity: 0.08, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
        cone.layers.set(NOINK); cone.frustumCulled = false;
        this.shafts.push(cone); R.add(cone);
      }
    }
    // ---- dust motes: 40 fine specks in a box around the look point ----
    {
      const n = 40, pos = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) {
        this.dustSeed.push({ x: hh(i, 3) * 4 - 2, y: 0.3 + hh(i, 5) * 2.2, z: hh(i, 7) * 4 - 2, ph: hh(i, 11) * Math.PI * 2, sp: 0.5 + hh(i, 13) });
        pos[i * 3] = this.dustSeed[i].x; pos[i * 3 + 1] = this.dustSeed[i].y; pos[i * 3 + 2] = this.dustSeed[i].z;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      this.dustMat = new THREE.PointsMaterial({ color: "#fff2cc", size: 0.06, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true });
      this.dust = new THREE.Points(geo, this.dustMat);
      this.dust.layers.set(NOINK); this.dust.frustumCulled = false;
      R.add(this.dust);
    }
  }

  /** camera-relative sun, frozen per shot */
  private shotSun(id: number, s: ShotDef, L: LightPreset) {
    const key = id + ":" + L.az + ":" + L.el;
    let v = this.sunCache.get(key);
    if (v) return v;
    let fx = 0, fz = 0;
    for (let f = s.a; f < s.b; f += 3) {
      const c = camAt(id, f), x = c.look[0] - c.pos[0], z = c.look[2] - c.pos[2], n = Math.hypot(x, z) || 1;
      fx += x / n; fz += z / n;
    }
    const n = Math.hypot(fx, fz) || 1; fx /= n; fz /= n;
    const ss = s as ShotDef & { sunAz?: number; sunEl?: number };
    const az = THREE.MathUtils.degToRad(ss.sunAz ?? L.az), el = THREE.MathUtils.degToRad(ss.sunEl ?? L.el);
    const hx = fx * Math.cos(az) - fz * Math.sin(az), hz = fz * Math.cos(az) + fx * Math.sin(az);
    v = new THREE.Vector3(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
    this.sunCache.set(key, v);
    return v;
  }

  private actor(i: number) {
    while (this.actors.length <= i) this.actors.push(new Actor(this.root));
    return this.actors[i];
  }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  /** PMREM environment from the sky dome itself (template upgrade: ACES + PMREM). */
  public applySkyEnvironment(renderer: THREE.WebGLRenderer, scene: THREE.Scene, lightKey: string): void {
    if (this.envKey === lightKey && this.envRT) { scene.environment = this.envRT.texture; return; }
    this.pmrem ??= new THREE.PMREMGenerator(renderer);
    const skyScene = new THREE.Scene();
    const dome = this.sky.clone();
    dome.position.set(0, 0, 0);
    dome.layers.set(0);
    skyScene.add(dome);
    this.envRT?.dispose();
    this.envRT = this.pmrem.fromScene(skyScene, 0.04, 0.1, 2000);
    scene.environment = this.envRT.texture;
    this.envKey = lightKey;
  }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = SHOTS[id - 1];
    const light = lightAt(f);
    const tau = s.tau(t);
    const L = LIGHTS[light];
    // ---- camera ----
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.2; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    // MICRO-VIBRATION (kit stickman 2.5D): ±1.8 px deterministic handheld drift
    // on EVERY shot — slow sin combo, never reads as "getar".
    {
      const pxW = 2 * dist * Math.tan((c.fov * Math.PI / 180) / 2) / 1280;
      const amp = 1.8 * pxW;
      const nx = Math.sin(f * 0.11) * 0.6 + Math.sin(f * 0.023 + 1.7) * 0.4;
      const ny = Math.sin(f * 0.09 + 2.1) * 0.6 + Math.sin(f * 0.031 + 0.4) * 0.4;
      const rgt = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
      const upv = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 1);
      cam.position.addScaledVector(rgt, nx * amp).addScaledVector(upv, ny * amp);
      cam.updateMatrixWorld();
    }
    cam.layers.enable(NOINK);
    // ---- light rig ----
    const K = LOOK[light], sunDir = this.shotSun(id, s, L);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    const Rr = THREE.MathUtils.clamp(dist * 1.15 + 7, 12, 95);
    this.sun.position.copy(focus).addScaledVector(sunDir, 220); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 480; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    this.v.subVectors(focus, cam.position).normalize();
    this.fill.position.copy(cam.position); this.fill.target.position.copy(focus);
    this.fill.intensity = 0.3;
    this.rim.position.copy(focus).addScaledVector(this.v, 150); this.rim.target.position.copy(focus);
    this.rim.intensity = 0.5;
    this.rim.color.set(light === "silver" ? "#b9ccff" : "#ffb066");
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...LOOK[light].bounce); TONE.uSat.value = LOOK[light].sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    // ---- sky, fog, sun disc ----
    const golden = light === "golden";
    const night = light === "night";
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color);
    // interior fog: short range — the cell is 6 m wide, the stack ~13 m away.
    this.fog.near = 8; this.fog.far = 45;
    scene.fog = this.fog; scene.background = null;
    // ---- animated cell state ----
    this.platform.position.y = platformY(f);
    this.platform.visible = platformHere(f);
    // wall lamp: red idle / green (platform) / blue (night) — HDR lens for bloom
    const lc = lampColor(f);
    const lensMat = this.lampLens.material as THREE.MeshBasicMaterial;
    if (lc === "green") { lensMat.color.setRGB(0.2, 3.0, 0.6); this.lampLight.color.set(0x30ff70); this.lampLight.intensity = 1.6; }
    else if (lc === "blue") { lensMat.color.setRGB(0.3, 0.8, 3.0); this.lampLight.color.set(0x3a7bff); this.lampLight.intensity = 0.9; }
    else { lensMat.color.setRGB(3.0, 0.3, 0.2); this.lampLight.color.set(0xff3020); this.lampLight.intensity = 0.8; }
    // heat: orange point light ramps with heatAt
    this.heatLight.intensity = heatAt(f) * 3.0;
    // floor-number sign follows floorAt
    const fl = floorAt(f);
    for (const [num, m] of Object.entries(this.signMeshes)) m.visible = num === fl;
    // cutaway stack only during the S3 cutaway
    this.stackGroup.visible = id === 3 && f >= 560 && f < 700;
    // ---- god rays + dust motes (day + golden only): shafts hang under the
    // ceiling hole above the platform; dust drifts around the look point.
    const showBeam = light === "day" || light === "golden";
    for (let i = 0; i < this.shafts.length; i++) {
      const cone = this.shafts[i];
      cone.visible = showBeam;
      if (!showBeam) continue;
      const perp = V(-sunDir.z, 0, sunDir.x).normalize();
      cone.position.set((i - 1) * 0.7, 2.0, (i - 1) * 0.4);
      cone.quaternion.setFromUnitVectors(V(0, 1, 0), sunDir);
      (cone.material as THREE.MeshBasicMaterial).opacity = light === "golden" ? 0.11 : 0.07;
      void perp;
    }
    this.dust.visible = showBeam;
    if (showBeam) {
      const dp = this.dust.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < this.dustSeed.length; i++) {
        const sd = this.dustSeed[i], tt = t * sd.sp + sd.ph;
        dp.setXYZ(i, focus.x + sd.x + Math.sin(tt * 0.5) * 0.3, focus.y + sd.y + Math.sin(tt * 0.3) * 0.2, focus.z + sd.z + Math.cos(tt * 0.4) * 0.3);
      }
      dp.needsUpdate = true;
    }
    void night; void golden;
    // ---- cast + effects ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const st = stage(id, t, f, { pos: cam.position, right });
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    const tint = light === "golden" ? "#ffcf9e" : "#ffffff";
    let ai = 0;
    const used: Actor[] = [];
    for (const p2 of st.places) {
      const sc2 = p2.scale ?? 1;
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p2.x, p2.y + 1.1 * sc2, p2.z), 3.5))) continue;
      const a = this.actor(ai++);
      const [w, h, k] = p2.size ?? [300, 500, 0.5];
      a.r = this.pool.req(p2.key, w, h, k, p2.draw);
      a.mesh.visible = true;
      a.mesh.position.set(p2.x, p2.y, p2.z);
      a.mesh.rotation.set(0, p2.yaw ?? Math.atan2(cam.position.x - p2.x, cam.position.z - p2.z), p2.roll ?? 0);
      const sy2 = (p2.sy ?? 1) * sc2, sx2 = sc2 * (1 - ((p2.sy ?? 1) - 1) * 0.5);
      a.mesh.scale.set(p2.mirror ? -sx2 : sx2, sy2, sc2);
      if (a.mat.emissiveMap) a.mat.emissive.set(tint);
      a.mesh.castShadow = L.actorShadow;
      used.push(a);
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = false;
    let fi = 0;
    const fused: Fx[] = [];
    for (const p2 of st.fx) {
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p2.x, p2.y, p2.z), Math.max(p2.w, p2.h)))) continue;
      const e = this.fx(fi++);
      e.r = this.pool.req(p2.key, p2.cw, p2.ch, 1, p2.draw);
      e.use(!!p2.soft);
      e.mesh.visible = true;
      e.mesh.position.set(p2.x, p2.y, p2.z);
      if (p2.flat) e.mesh.rotation.set(-Math.PI / 2, 0, p2.rot ?? 0);
      else { e.mesh.quaternion.copy(cam.quaternion); e.mesh.rotateZ(p2.rot ?? 0); }
      e.mesh.scale.set(p2.w, p2.h, 1);
      fused.push(e);
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    for (const a of used) a.bind();
    for (const e of fused) e.bind();
    void tau; void smooth; void clamp01; void fogAt; void rainAt; void gateOpenAt; void flagDropAt;
    return focus;
  }
}
