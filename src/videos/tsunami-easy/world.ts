// V2 Tsunami 3D World: 3/4 shoreline, visible diorama fault cutaway + rising ocean column,
// curling 3D tsunami wave, evacuation hill (y=8m), warning tower, houses, boats, rounded trees.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { lam } from "../alex-honnold-easy/build";
import { ctex, grass, rep } from "../alex-honnold-easy/paint";
import { LIGHTS, LOOK, LightPreset } from "../alex-honnold-easy/lights";
import { TONE, CHAR, twoTone, untone } from "../alex-honnold-easy/shade";
import { NOINK } from "../alex-honnold-easy/ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { SHOTS, camAt, tsunamiState } from "./story";

class Batch {
  private buckets = new Map<THREE.Material, THREE.BufferGeometry[]>();
  add(g: THREE.BufferGeometry, m: THREE.Material, xform?: THREE.Matrix4) {
    const gg = g.index ? g.toNonIndexed() : g.clone();
    if (!gg.getAttribute("uv")) {
      const n = gg.getAttribute("position").count;
      gg.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array(n * 2), 2));
    }
    if (xform) gg.applyMatrix4(xform);
    let list = this.buckets.get(m);
    if (!list) { list = []; this.buckets.set(m, list); }
    list.push(gg);
  }
  build(parent: THREE.Object3D) {
    for (const [m, list] of this.buckets) {
      const merged = mergeGeometries(list, false);
      if (!merged) continue;
      const mesh = new THREE.Mesh(merged, m);
      mesh.castShadow = true; mesh.receiveShadow = true;
      parent.add(mesh);
    }
  }
}

function quadUp(x0: number, x1: number, z0: number, z1: number, u: number, v: number, y = 0) {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([x0, y, z1, x1, y, z1, x1, y, z0, x0, y, z1, x1, y, z0, x0, y, z0], 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, u, 0, u, v, 0, 0, u, v, 0, v], 2));
  return g;
}

function addRoundTree(bTrunk: THREE.BufferGeometry[], bLeaf: THREE.BufferGeometry[], x: number, y: number, z: number, h: number) {
  const trunk = new THREE.CylinderGeometry(0.11 * h, 0.18 * h, 0.55 * h, 10);
  trunk.applyMatrix4(new THREE.Matrix4().makeTranslation(x, y + 0.275 * h, z));
  bTrunk.push(trunk);
  const lobes: [number, number, number, number][] = [
    [0, 0.68 * h, 0, 0.34 * h], [-0.17 * h, 0.58 * h, 0.08 * h, 0.24 * h],
    [0.16 * h, 0.60 * h, -0.07 * h, 0.23 * h], [0.02 * h, 0.88 * h, 0.01 * h, 0.22 * h],
  ];
  for (const [lx, ly, lz, lr] of lobes) {
    const lobe = new THREE.SphereGeometry(lr, 14, 10);
    lobe.applyMatrix4(new THREE.Matrix4().makeTranslation(x + lx, y + ly, z + lz));
    bLeaf.push(lobe);
  }
}

function addHouse(b: Batch, x: number, y: number, z: number, yaw: number, w: number, d: number, h: number, idx: number) {
  const walls = ["#f2dfb8", "#e8b97a", "#d98a6c", "#c8d9e6"];
  const roofs = ["#c95d4a", "#3d6b8f", "#a9503e", "#4d7863"];
  const wallM = lam("tsWall" + (idx % 4), () => ({ color: walls[idx % 4] }));
  const roofM = lam("tsRoof" + (idx % 4), () => ({ color: roofs[idx % 4] }));
  const winM = lam("tsWin", () => ({ color: "#273e4d" }));
  const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, y, z);
  b.add(new THREE.BoxGeometry(w, h, d), wallM, m.clone().multiply(new THREE.Matrix4().makeTranslation(0, h / 2, 0)));
  const roof = new THREE.ConeGeometry(Math.max(w, d) * 0.78, h * 0.55, 4);
  b.add(roof, roofM, m.clone().multiply(new THREE.Matrix4().makeRotationY(Math.PI / 4)).multiply(new THREE.Matrix4().makeTranslation(0, h + h * 0.275, 0)));
  for (const wx of [-w * 0.24, w * 0.24]) {
    b.add(new THREE.BoxGeometry(0.9, 1.0, 0.14), winM, m.clone().multiply(new THREE.Matrix4().makeTranslation(wx, h * 0.55, d / 2 + 0.04)));
  }
}

function makeBoat(idx: number): THREE.Group {
  const g = new THREE.Group();
  const hullCols = ["#e85d44", "#2c7da0", "#f4a261"];
  const hullM = twoTone(new THREE.MeshLambertMaterial({ color: hullCols[idx % 3] }));
  const whiteM = twoTone(new THREE.MeshLambertMaterial({ color: "#f6f2e8" }));
  const woodM = twoTone(new THREE.MeshLambertMaterial({ color: "#7a5236" }));
  const hull = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.1, 5.2), hullM);
  hull.position.y = 0.55; hull.castShadow = hull.receiveShadow = true;
  const cab = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.2, 2.0), whiteM);
  cab.position.set(0, 1.5, -0.4); cab.castShadow = cab.receiveShadow = true;
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 2.6, 8), woodM);
  mast.position.set(0, 2.5, 0.8); mast.castShadow = true;
  g.add(hull, cab, mast);
  return g;
}

const discTex = () => ctex("tsSunDisc", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 58, 64, 64, 64);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});

export class World {
  root = new THREE.Group();
  private skyMat: THREE.ShaderMaterial;
  private sky: THREE.Mesh;
  private sunDisc: THREE.Sprite;
  private hemi: THREE.HemisphereLight;
  private sun: THREE.DirectionalLight;
  private oceanMesh: THREE.Mesh;
  private floodMesh: THREE.Mesh;
  private cutawayGroup: THREE.Group;
  private faultPlate: THREE.Mesh;
  private waterColumn: THREE.Mesh;
  private waveGroup: THREE.Group;
  private boats: { g: THREE.Group; x: number; z: number }[] = [];
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private curLight = "";

  constructor() {
    const R = this.root;
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: {
        c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() },
        c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() },
      },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 c0,c1,c2,c3,c4; uniform vec4 e; varying vec3 vP;
        void main(){ float el = asin(clamp(normalize(vP).y, -1.0, 1.0));
          vec3 c = mix(c0,c1,smoothstep(0.0,e.x,el));
          c = mix(c,c2,smoothstep(e.x,e.y,el));
          c = mix(c,c3,smoothstep(e.y,e.z,el));
          c = mix(c,c4,smoothstep(e.z,e.w,el));
          gl_FragColor = vec4(c,1.0); }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16), this.skyMat);
    this.sky.layers.set(NOINK); R.add(this.sky);

    this.sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: discTex(), color: new THREE.Color(6, 4.5, 2.5), fog: false, depthWrite: false }));
    this.sunDisc.layers.set(NOINK); R.add(this.sunDisc);

    this.hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 1.1);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.6);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(1024, 1024);
    R.add(this.hemi, this.sun, this.sun.target);

    const b = new Batch();
    const sandM = lam("tsSand", () => ({ color: "#dfca9f" }));
    const seabedM = lam("tsSeabed", () => ({ color: "#8c7f68" }));
    const roadM = lam("tsRoad", () => ({ color: "#575c66" }));
    const grassM = lam("tsGrass", () => ({ map: rep(grass(), 16, 16) }));
    const woodM = lam("tsWood", () => ({ color: "#8b5a3c" }));
    const concM = lam("tsConc", () => ({ color: "#b7b9bf" }));
    const towerM = lam("tsTower", () => ({ color: "#d64545" }));
    const rockM = lam("tsRock", () => ({ color: "#8a857e" }));
    const mtnM = lam("tsMtn", () => ({ color: "#68899e" }));

    b.add(quadUp(-180, 180, -180, -12, 10, 10, -2.5), seabedM);
    b.add(quadUp(-180, 180, -18, 2, 10, 4, -0.05), sandM);
    b.add(quadUp(-180, 180, 0, 16, 12, 4, 0.02), grassM);
    b.add(quadUp(-180, 180, -1.5, 2.5, 10, 1, 0.06), roadM);
    b.add(quadUp(-180, 180, 24, 160, 16, 16, 8.0), grassM);

    for (let i = 0; i < 8; i++) {
      const z0 = 16 + i * 1.125, z1 = z0 + 1.25;
      const y0 = (i / 8) * 8.0, y1 = ((i + 1) / 8) * 8.0;
      const ramp = new THREE.BoxGeometry(360, 1.4, 2.2);
      b.add(ramp, grassM, new THREE.Matrix4().makeRotationX(-Math.atan2(y1 - y0, 1.125)).setPosition(0, (y0 + y1) / 2 - 0.5, (z0 + z1) / 2));
    }

    b.add(new THREE.BoxGeometry(360, 1.0, 0.8), concM, new THREE.Matrix4().makeTranslation(0, 0.35, -1.9));
    b.add(new THREE.BoxGeometry(3.6, 0.3, 24), woodM, new THREE.Matrix4().makeTranslation(-8, 1.0, -14));
    for (let pz = -6; pz >= -25; pz -= 4) {
      b.add(new THREE.CylinderGeometry(0.18, 0.18, 3.8, 8), woodM, new THREE.Matrix4().makeTranslation(-9.5, -0.8, pz));
      b.add(new THREE.CylinderGeometry(0.18, 0.18, 3.8, 8), woodM, new THREE.Matrix4().makeTranslation(-6.5, -0.8, pz));
    }

    const houseSpecs: [number, number, number, number, number, number][] = [
      [-15, 7, 0.1, 6.2, 5.0, 4.2], [-7, 8, -0.05, 5.4, 4.8, 4.8],
      [7, 7.5, 0.08, 6.0, 5.2, 4.4], [15, 8.2, -0.1, 6.5, 5.4, 5.0],
      [-23, 9, 0.12, 5.8, 5.0, 4.0], [23, 9, -0.12, 5.8, 5.0, 4.3],
    ];
    houseSpecs.forEach(([x, z, yaw, w, d, h], i) => addHouse(b, x, 0.03, z, yaw, w, d, h, i));

    b.add(new THREE.CylinderGeometry(0.28, 0.45, 6.8, 10), concM, new THREE.Matrix4().makeTranslation(5.8, 8.0 + 3.4, 29));
    b.add(new THREE.CylinderGeometry(0.75, 0.75, 0.9, 12), towerM, new THREE.Matrix4().makeTranslation(5.8, 8.0 + 6.9, 29));

    const bTrunk: THREE.BufferGeometry[] = [], bLeaf: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 24; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const tx = side * (9 + (i * 5) % 28);
      const tz = i < 10 ? 11 + (i % 4) : 26 + (i % 7) * 3.5;
      const ty = tz >= 24 ? 8.0 : 0.03;
      addRoundTree(bTrunk, bLeaf, tx, ty, tz, 4.0 + (i % 3) * 0.9);
    }
    const trunkM = lam("tsTrunk", () => ({ color: "#7d5336" }));
    const leafM = lam("tsLeaf", () => ({ color: "#4d9e45" }));
    bTrunk.forEach((g) => b.add(g, trunkM));
    bLeaf.forEach((g) => b.add(g, leafM));

    for (let i = 0; i < 12; i++) {
      const rx = -24 + i * 4.4, rz = -4 - (i % 3) * 2.5;
      b.add(new THREE.DodecahedronGeometry(0.6 + (i % 3) * 0.25, 1), rockM, new THREE.Matrix4().makeTranslation(rx, 0.05, rz));
    }
    for (let i = 0; i < 6; i++) {
      b.add(new THREE.SphereGeometry(28 + (i % 2) * 8, 16, 12), mtnM, new THREE.Matrix4().makeTranslation(-95 + i * 38, -4, 95));
    }
    b.build(R);

    const oceanMat = twoTone(new THREE.MeshPhongMaterial({ color: "#1d82a8", specular: "#9be4f5", shininess: 35 }));
    this.oceanMesh = new THREE.Mesh(quadUp(-180, 180, -180, -2, 1, 1, 0), oceanMat);
    this.oceanMesh.receiveShadow = true; R.add(this.oceanMesh);

    const floodMat = twoTone(new THREE.MeshPhongMaterial({ color: "#257996", specular: "#b3ecfa", shininess: 30, transparent: true, opacity: 0.9 }));
    this.floodMesh = new THREE.Mesh(quadUp(-180, 180, -20, 26, 1, 1, 0), floodMat);
    this.floodMesh.receiveShadow = true; R.add(this.floodMesh);

    // Shot 2 Tectonic Diorama Cutaway: fixed left plate + snapping right plate + translucent water column above it
    this.cutawayGroup = new THREE.Group();
    const plateBaseM = twoTone(new THREE.MeshLambertMaterial({ color: "#735a44" }));
    const plateTopM = twoTone(new THREE.MeshLambertMaterial({ color: "#a68563" }));
    const fixedPlate = new THREE.Mesh(new THREE.BoxGeometry(10, 3.5, 14), plateBaseM);
    fixedPlate.position.set(-5.2, 0.2, -52);
    fixedPlate.castShadow = fixedPlate.receiveShadow = true;
    this.faultPlate = new THREE.Mesh(new THREE.BoxGeometry(11, 3.5, 14), plateTopM);
    this.faultPlate.position.set(5.4, 0.2, -52);
    this.faultPlate.castShadow = this.faultPlate.receiveShadow = true;
    const colM = twoTone(new THREE.MeshPhongMaterial({ color: "#249dc7", specular: "#c8f6ff", shininess: 40, transparent: true, opacity: 0.82 }));
    this.waterColumn = new THREE.Mesh(new THREE.BoxGeometry(21.5, 4.5, 14), colM);
    this.waterColumn.position.set(0, 4.2, -52);
    this.cutawayGroup.add(fixedPlate, this.faultPlate, this.waterColumn);
    R.add(this.cutawayGroup);

    this.waveGroup = new THREE.Group();
    const waveMat = twoTone(new THREE.MeshPhongMaterial({ color: "#156d96", specular: "#c2f2ff", shininess: 45 }));
    const foamMat = twoTone(new THREE.MeshLambertMaterial({ color: "#eefaff" }));
    const waveBody = new THREE.Mesh(new THREE.CylinderGeometry(7.5, 9.5, 140, 24, 1, false, 0, Math.PI), waveMat);
    waveBody.rotation.z = Math.PI / 2; waveBody.scale.set(1.0, 1.0, 0.75);
    const waveCrest = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, 140, 16), foamMat);
    waveCrest.rotation.z = Math.PI / 2; waveCrest.position.set(0, 6.2, 4.5);
    this.waveGroup.add(waveBody, waveCrest); R.add(this.waveGroup);

    [[-12, -16], [-3, -20], [5, -15]].forEach(([bx, bz], i) => {
      const g = makeBoat(i); g.position.set(bx, 0, bz); R.add(g);
      this.boats.push({ g, x: bx, z: bz });
    });
  }

  private applyLight(name: "day" | "golden", cam: THREE.PerspectiveCamera) {
    if (this.curLight !== name) {
      this.curLight = name;
      const p: LightPreset = LIGHTS[name], lk = LOOK[name];
      TONE.uLitCol.value.set(...p.lit); TONE.uShadeCol.value.set(...p.shade); TONE.uShadeLift.value.set(...p.lift);
      TONE.uLambert.value = p.lambert; TONE.uSideK.value = p.sideK; TONE.uTerm.value = p.term;
      TONE.uBounce.value.set(...lk.bounce); TONE.uSat.value = lk.sat;
      CHAR.uCharTint.value.set(...p.charTint); CHAR.uCharShade.value = p.charShade;
      CHAR.uGrad.value = p.charGrad; CHAR.uBodyGrad.value = p.bodyGrad; CHAR.uSideTint.value.set(...p.sideTint);
      const cols = [this.skyMat.uniforms.c0, this.skyMat.uniforms.c1, this.skyMat.uniforms.c2, this.skyMat.uniforms.c3, this.skyMat.uniforms.c4];
      lk.sky.c.forEach((hex, i) => untone(hex, cols[i].value));
      this.skyMat.uniforms.e.value.set(lk.sky.e[1] * Math.PI / 180, lk.sky.e[2] * Math.PI / 180, lk.sky.e[3] * Math.PI / 180, lk.sky.e[4] * Math.PI / 180);
      this.hemi.color.set(p.sky); this.hemi.groundColor.set(p.ground); this.hemi.intensity = p.hemiI;
      this.sun.color.set(p.sunCol); this.sun.intensity = p.sunI;
    }
    const dir = new THREE.Vector3(0.5, 0.75, -0.4).normalize();
    this.sun.position.copy(cam.position).addScaledVector(dir, 100);
    this.sun.target.position.copy(cam.position); this.sun.target.updateMatrixWorld();
    this.sunDisc.position.copy(cam.position).addScaledVector(dir, 700);
    this.sunDisc.scale.set(70, 70, 1);
  }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, _scene: THREE.Scene) {
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.lookAt(...c.look); cam.fov = c.fov;
    cam.updateProjectionMatrix(); cam.rotateZ(c.roll); cam.updateMatrixWorld();

    const s = SHOTS[id - 1];
    this.applyLight(s.light, cam);
    const st = tsunamiState(f);

    this.oceanMesh.visible = id !== 2;
    this.oceanMesh.position.set(0, st.seaLevel, st.shoreZ + 2);
    this.floodMesh.visible = st.floodY > 0.05;
    this.floodMesh.position.set(0, st.floodY - 0.2, 0);

    this.cutawayGroup.visible = id === 2;
    this.faultPlate.position.y = 0.2 + st.faultLift;
    this.waterColumn.position.y = 4.2 + st.faultLift * 0.9;

    this.waveGroup.visible = st.waveLive;
    this.waveGroup.position.set(0, Math.max(0.2, st.waveH * 0.45), st.waveZ);
    this.waveGroup.scale.set(1, Math.max(0.15, st.waveH / 12), 1);

    this.boats.forEach((b, i) => {
      const stranded = st.shoreZ < b.z;
      b.g.position.set(b.x, stranded ? -1.9 : st.seaLevel + Math.sin(st.t * 2 + i) * 0.18, b.z + (st.floodY > 0.3 ? st.floodY * 4 : 0));
      b.g.rotation.z = stranded ? (i % 2 ? 0.34 : -0.3) : Math.sin(st.t * 1.8 + i) * 0.06;
    });

    const right = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0).normalize();
    const stg = stage(id, f, st, { pos: cam.position.clone(), right });
    while (this.actors.length < stg.places.length) this.actors.push(new Actor(this.root));
    while (this.fxs.length < stg.fx.length) this.fxs.push(new Fx(this.root));

    this.actors.forEach((a, i) => {
      const p = stg.places[i];
      if (!p) { a.mesh.visible = false; return; }
      const [w, h, k] = p.size ?? [360, 600, 0.6];
      a.r = this.pool.req(p.key, w, h, k, p.draw);
      a.mesh.visible = true; a.mesh.position.set(p.x, p.y, p.z);
      const sc = p.scale ?? 1;
      a.mesh.scale.set(p.mirror ? -sc : sc, sc, 1);
      a.mesh.lookAt(cam.position.x, p.y, cam.position.z);
    });

    this.fxs.forEach((fx, i) => {
      const fp = stg.fx[i];
      if (!fp) { fx.mesh.visible = false; return; }
      fx.r = this.pool.req(fp.key, fp.cw, fp.ch, 1, fp.draw);
      fx.use(!!fp.soft);
      fx.mesh.visible = true; fx.mesh.position.set(fp.x, fp.y, fp.z);
      fx.mesh.scale.set(fp.w, fp.h, 1);
      if (fp.flat) fx.mesh.rotation.set(-Math.PI / 2, 0, fp.rot ?? 0);
      else { fx.mesh.lookAt(cam.position); if (fp.rot) fx.mesh.rotateZ(fp.rot); }
    });

    this.pool.flush();
    this.actors.forEach((a) => a.bind());
    this.fxs.forEach((fx) => fx.bind());
  }
}
