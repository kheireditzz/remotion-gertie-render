// poon-lim — Atlantik Selatan 1942-43 rakit persegi kanopi (ref rekonstruksi US Navy) 3D volumetrik: rakit 9 log balsa lashing hemp tanpa paku,
// dek bambu, kabin anyaman, layar persegi wajah Kon-Tiki (ref raft-museum.jpg),
// tiang A, dayung kemudi, centreboard, laut+busa, hiu/paus, ikan terbang,
// pulau karang Raroia, dermaga Callao. Prop PBR.
import * as THREE from "three";
const std = (color: string, o: Partial<THREE.MeshStandardMaterialParameters> = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0.0, ...o });
function mesh(geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0): THREE.Mesh {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true; return m;
}
const box = (w: number, h: number, d: number, mat: THREE.Material, x = 0, y = 0, z = 0) =>
  mesh(new THREE.BoxGeometry(w, h, d), mat, x, y, z);
const cyl = (r0: number, r1: number, h: number, mat: THREE.Material, x = 0, y = 0, z = 0, seg = 20) =>
  mesh(new THREE.CylinderGeometry(r0, r1, h, seg), mat, x, y, z);
const sph = (r: number, mat: THREE.Material, x = 0, y = 0, z = 0) =>
  mesh(new THREE.SphereGeometry(r, 28, 20), mat, x, y, z);
const cone = (r: number, h: number, mat: THREE.Material, x = 0, y = 0, z = 0, seg = 16) =>
  mesh(new THREE.ConeGeometry(r, h, seg), mat, x, y, z);
const tube = (pts: [number, number, number][], r: number, mat: THREE.Material) => {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
  return mesh(new THREE.TubeGeometry(curve, 28, r, 10, false), mat);
};
const rng = (seed: number) => { let s = seed; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; };
const ell = (r: number, mat: THREE.Material, x: number, y: number, z: number, sx: number, sy: number, sz: number) => {
  const m = sph(r, mat, x, y, z); m.scale.set(sx, sy, sz); return m;
};
export function textPlane(text: string, w: number, h: number, bg = "#ffffff", fg = "#14324a",
  sub = "", accent = "#1c6a8a"): THREE.Mesh {
  const cv = document.createElement("canvas"); cv.width = 640; cv.height = Math.round(640 * h / w);
  const g = cv.getContext("2d")!;
  g.fillStyle = bg; g.fillRect(0, 0, cv.width, cv.height);
  g.fillStyle = accent; g.fillRect(0, 0, cv.width, cv.height * 0.14);
  g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle";
  const lines = text.split("\n");
  const fs = Math.min(cv.width / (Math.max(...lines.map((l) => l.length)) * 0.60), cv.height / (lines.length + (sub ? 1.4 : 0.6)));
  g.font = `900 ${fs}px Arial, sans-serif`;
  lines.forEach((l, i) => g.fillText(l, cv.width / 2, cv.height * (sub ? 0.42 : 0.55) + (i - (lines.length - 1) / 2) * fs * 1.08));
  if (sub) { g.font = `700 ${fs * 0.42}px Arial, sans-serif`; g.fillStyle = accent; g.fillText(sub, cv.width / 2, cv.height * 0.82); }
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex }));
  m.castShadow = false; return m;
}
function board(text: string, w: number, h: number, bg: string, fg: string, sub = "", accent = "#1c6a8a"): THREE.Group {
  const grp = new THREE.Group();
  grp.add(box(w + 0.12, h + 0.12, 0.08, std("#5a3d24", { roughness: 0.9 }), 0, 0, -0.05));
  const p = textPlane(text, w, h, bg, fg, sub, accent); p.position.z = 0.01; grp.add(p);
  for (const sx of [-1, 1]) grp.add(cyl(0.035, 0.045, 1.0, std("#4a3421"), sx * w * 0.38, -h / 2 - 0.45, -0.05, 10));
  return grp;
}
function sailFace(): THREE.Mesh {
  const cv = document.createElement("canvas"); cv.width = 768; cv.height = 640;
  const g = cv.getContext("2d")!;
  g.fillStyle = "#e8dcc0"; g.fillRect(0, 0, 768, 640);
  const R = rng(47);
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(160,130,90,${0.05 + R() * 0.08})`; g.fillRect(R() * 768, R() * 640, 3, 3); }
  g.strokeStyle = "rgba(140,110,70,0.55)"; g.lineWidth = 3;
  for (let x = 96; x < 768; x += 96) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 640); g.stroke(); }
  g.strokeStyle = "#6e3418"; g.lineWidth = 11; g.lineCap = "round";
  g.beginPath(); g.moveTo(264, 150);
  for (let i = 0; i < 6; i++) { g.lineTo(264 + (i + 0.5) * 40, 108 + (i % 2) * 34); g.lineTo(264 + (i + 1) * 40, 150); }
  g.stroke();
  g.beginPath(); g.moveTo(252, 176); g.lineTo(516, 176); g.stroke();
  g.beginPath(); g.moveTo(262, 190); g.quadraticCurveTo(258, 380, 384, 520); g.quadraticCurveTo(510, 380, 506, 190); g.stroke();
  for (const ex of [326, 442]) { g.beginPath(); g.arc(ex, 282, 34, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.arc(ex, 282, 10, 0, Math.PI * 2); g.fillStyle = "#6e3418"; g.fill(); }
  g.beginPath(); g.moveTo(384, 300); g.lineTo(366, 392); g.lineTo(402, 392); g.stroke();
  g.beginPath(); g.roundRect(336, 424, 96, 44, 18); g.stroke();
  g.beginPath(); g.moveTo(352, 446); g.lineTo(416, 446); g.stroke();
  g.lineWidth = 7;
  for (let i = 0; i < 9; i++) { const x = 140 + i * 61; if (x > 300 && x < 470) continue; g.beginPath(); g.moveTo(x, 360); g.lineTo(x, 470); g.stroke(); }
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const geo = new THREE.PlaneGeometry(2.95, 2.55, 24, 18);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i);
    pos.setZ(i, 0.20 * Math.cos((x / 2.95) * Math.PI) * Math.cos((y / 2.55) * Math.PI * 0.8));
  }
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.92, side: THREE.DoubleSide }));
  m.castShadow = true; m.receiveShadow = true; return m;
}
function leaf(len: number, mat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const shape = new THREE.Shape();
  shape.moveTo(0, -len / 2);
  shape.bezierCurveTo(len * 0.34, -len * 0.28, len * 0.34, len * 0.30, 0, len / 2);
  shape.bezierCurveTo(-len * 0.34, len * 0.30, -len * 0.34, -len * 0.28, 0, -len / 2);
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.018, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.01, bevelSegments: 2, curveSegments: 20 });
  g.add(mesh(geo, mat));
  g.add(cyl(0.008, 0.012, len * 0.94, std("#cfe89a", { roughness: 0.6 }), 0, 0, 0.025, 6));
  return g;
}
export type JungleSet = {
  camp: THREE.Group; heroLeaflet: THREE.Group; leaflets: THREE.Group[];
  boards: Record<string, THREE.Group>; calTiles: THREE.Group[];
  letters: THREE.Group; falling: THREE.Group[]; palms: THREE.Group[];
  stars: THREE.Points; moon: THREE.Mesh; lampGlows: THREE.Mesh[];
  island: THREE.Group; dock: THREE.Group; shark: THREE.Group; sail: THREE.Group;
  waves: THREE.Group[]; centreboards: THREE.Group; raft: THREE.Group;
};
export type ShipSet = JungleSet;

export function buildJungle(root: THREE.Object3D): JungleSet {
  const R = rng(19470428);
  const balsa = std("#c8a878", { roughness: 0.82 });
  const balsaDark = std("#a8885c", { roughness: 0.88 });
  const hemp = std("#8a7648", { roughness: 0.98 });
  const bamboo = std("#d8c078", { roughness: 0.7 });
  const woven = std("#c4a468", { roughness: 0.95 });
  const sea = mesh(new THREE.CircleGeometry(60, 56), std("#1478b4", { roughness: 0.22, metalness: 0.08 }), 0, -0.62, -10);
  sea.rotation.x = -Math.PI / 2; sea.castShadow = false; root.add(sea);
  const shallow = mesh(new THREE.CircleGeometry(9, 44), std("#2aa8c8", { roughness: 0.3 }), 0, -0.60, -2);
  shallow.rotation.x = -Math.PI / 2; shallow.castShadow = false; root.add(shallow);
  const waves: THREE.Group[] = [];
  const waveMats = [std("#1e8ac2", { roughness: 0.35 }), std("#35a8d4", { roughness: 0.35 }), std("#eaf6fc", { roughness: 0.5 })];
  for (let i = 0; i < 90; i++) {
    const x = -11 + R() * 22, z = -11 + R() * 13.5;
    if (Math.abs(x) < 2.5 && z > -4.2 && z < 2.9) continue;
    const w = new THREE.Group(); w.position.set(x, -0.58 + R() * 0.05, z);
    w.add(ell(0.42 + R() * 0.5, waveMats[i % 2], 0, 0, 0, 1.7, 0.30, 0.62));
    w.add(ell(0.30 + R() * 0.3, waveMats[2], 0.18, 0.10, 0.05, 1.6, 0.22, 0.5));
    root.add(w); waves.push(w);
  }
  for (let i = 0; i < 14; i++) {
    const cl = new THREE.Group();
    cl.position.set(-16 + R() * 32, 6.5 + R() * 4, -20 - R() * 12);
    for (let k = 0; k < 5; k++) cl.add(ell(1.1 + R(), std("#ffffff", { roughness: 1 }), (k - 2) * 1.15, R() * 0.5, R() * 0.6, 1.35, 0.55, 1));
    cl.traverse((o) => { o.castShadow = false; });
    root.add(cl);
  }
  const raft = new THREE.Group(); root.add(raft);
  const camp = raft;
  for (let i = 0; i < 9; i++) {
    const x = (i - 4) * 0.44;
    const len = 4.3 - Math.abs(i - 4) * 0.06; // rakit papan persegi 2,4m (ref rekonstruksi)
    const zc = -0.55;
    const log = cyl(0.225, 0.225, len, i % 2 ? balsa : balsaDark, x, -0.30, zc, 22);
    log.rotation.x = Math.PI / 2; raft.add(log);
    const cap = cyl(0.20, 0.20, 0.03, std("#e2c898", { roughness: 0.9 }), x, -0.30, zc + len / 2 + 0.01, 22);
    cap.rotation.x = Math.PI / 2; raft.add(cap);
    raft.add(mesh(new THREE.TorusGeometry(0.12, 0.018, 8, 24), balsaDark, x, -0.30, cap.position.z + 0.02));
  }
  for (const z of [-2.45, -1.5, -0.55, 0.4, 1.35]) {
    const cross = cyl(0.095, 0.095, 4.15, balsaDark, 0, -0.045, z, 16);
    cross.rotation.z = Math.PI / 2; raft.add(cross);
    for (let i = 0; i < 9; i += 2) {
      const x = (i - 4) * 0.44;
      raft.add(mesh(new THREE.TorusGeometry(0.245, 0.035, 8, 22), hemp, x, -0.28, z));
      raft.add(box(0.09, 0.30, 0.09, hemp, x, -0.02, z));
    }
  }
  raft.add(box(3.55, 0.09, 3.85, std('#9a7a4e',{roughness:0.9}), 0, 0.035, -0.55)); for(let i=0;i<8;i++) raft.add(box(0.40,0.05,3.8,i%2?balsa:balsaDark,-1.55+i*0.44,0.10,-0.55)); raft.add(box(3.7,0.34,0.22,std('#6a5136'),0,-0.08,1.42)); raft.add(box(3.7,0.34,0.22,std('#6a5136'),0,-0.08,-2.52));
  for (let i = 0; i < 11; i++) {
    const pole = cyl(0.045, 0.045, 4.5, i % 2 ? bamboo : std("#c8b068"), -1.2 + i * 0.24, 0.09, -0.85, 10);
    pole.rotation.x = Math.PI / 2; raft.add(pole);
  }
  const cabin = new THREE.Group(); cabin.position.set(0, -6, -2.55); cabin.visible=false; raft.add(cabin);
  cabin.add(box(2.5, 1.25, 1.5, woven, 0, 0.63, 0));
  for (let i = 0; i < 7; i++) cabin.add(box(2.54, 0.05, 1.54, std("#a8885c"), 0, 0.14 + i * 0.17, 0));
  cabin.add(box(0.78, 0.95, 0.06, std("#3a2c1a"), 0, 0.52, 0.77));
  cabin.add(box(0.5, 0.42, 0.06, std("#ffe8a8", { roughness: 0.35 }), -0.82, 0.82, 0.77));
  cabin.add(box(0.5, 0.42, 0.06, std("#ffe8a8", { roughness: 0.35 }), 0.82, 0.82, 0.77));
  const roofL = box(2.85, 0.09, 1.15, std("#7a9a3a", { roughness: 0.95 }), 0, 1.48, 0.42); roofL.rotation.x = 0.42; cabin.add(roofL);
  const roofR = box(2.85, 0.09, 1.15, std("#688a32", { roughness: 0.95 }), 0, 1.48, -0.42); roofR.rotation.x = -0.42; cabin.add(roofR);
  for (let i = 0; i < 8; i++) {
    const lf = leaf(0.85, std(i % 2 ? "#57b34a" : "#3f9a3f", { roughness: 0.5 }));
    lf.position.set(-1.25 + i * 0.36, 1.62, 0.55); lf.rotation.x = -1.15; cabin.add(lf);
  }
  const sail = new THREE.Group(); sail.position.set(0, 0, -1.55); raft.add(sail);
  for (const sx of [-1, 1]) {
    const pole = cyl(0.04, 0.055, 4.5, std("#5a4630", { roughness: 0.9 }), sx * 0.85, 2.2, -0.05, 12);
    pole.rotation.z = -sx * 0.17; sail.add(pole);
  }
  for (let i = 0; i < 6; i++) sail.add(box(1.7 - i * 0.16, 0.045, 0.045, bamboo, 0, 0.9 + i * 0.62, -0.34));
  const sailMesh = sailFace(); sailMesh.visible=false; sail.add(sailMesh);
  // KANOPI KANVAS ref rekonstruksi: 4 tiang sudut + kanvas melengkung + layar segitiga kecil
  for (const px of [-1.65,1.65]) for (const pz of [-2.35,0.55]) { const pole=cyl(0.045,0.055,3.7,std('#5a4630',{roughness:0.9}),px,1.85,pz+1.55,12); sail.add(pole); }
  const canGeo=new THREE.PlaneGeometry(3.5,2.9,20,20); const cp=canGeo.attributes.position;
  for(let i=0;i<cp.count;i++){const x=cp.getX(i),y=cp.getY(i); cp.setZ(i,-0.16*Math.cos(x/3.5*Math.PI)*Math.cos(y/2.9*Math.PI));}
  canGeo.computeVertexNormals();
  const canopy=new THREE.Mesh(canGeo,new THREE.MeshStandardMaterial({color:'#a89068',roughness:0.95,side:THREE.DoubleSide}));
  canopy.rotation.x=-Math.PI/2+0.10; canopy.position.set(0,3.68,0.45); canopy.castShadow=true; canopy.receiveShadow=true; sail.add(canopy);
  const triGeo=new THREE.BufferGeometry(); triGeo.setAttribute('position',new THREE.Float32BufferAttribute([0,4.35,0.55, 0,3.05,0.55, 1.05,3.05,0.55],3)); triGeo.setAttribute('uv',new THREE.Float32BufferAttribute([0,1,0,0,1,0],2)); triGeo.computeVertexNormals();
  const tri=new THREE.Mesh(triGeo,new THREE.MeshStandardMaterial({color:'#e8dcc0',roughness:0.92,side:THREE.DoubleSide})); tri.castShadow=true; sail.add(tri);
  sail.add(cyl(0.03,0.04,4.4,std('#5a4630'),0,2.2,0.55,10));
  // jeriken air + kaleng bekal + kail/tali pancing
  raft.add(cyl(0.30,0.34,0.72,std('#8a8f96',{metalness:0.55,roughness:0.4}),-1.25,0.48,0.95,20));
  raft.add(cyl(0.12,0.12,0.16,std('#5a6068',{metalness:0.6,roughness:0.35}),-1.25,0.92,0.95,14));
  for(let i=0;i<6;i++) raft.add(cyl(0.11,0.11,0.20,std(i%2?'#c8b060':'#9ab0b8',{metalness:0.65,roughness:0.3}),1.05+(i%3)*0.27,0.23,0.95-Math.floor(i/3)*0.3,16));
  raft.add(tube([[0.9,0.75,1.25],[1.55,0.35,1.95],[1.95,-0.35,2.35]],0.012,hemp));
  const hook=mesh(new THREE.TorusGeometry(0.09,0.016,8,20,Math.PI*1.45),std('#d8dde2',{metalness:0.85,roughness:0.25}),1.95,-0.42,2.35); hook.rotation.z=2.4; raft.add(hook);
  raft.add(box(1.15,0.05,0.75,std('#f0e8d8',{roughness:0.95}),-0.95,0.15,-1.75)); // kain putih ref
  const yard = cyl(0.045, 0.045, 3.25, bamboo, 0, 4.55, -0.18, 10); yard.rotation.z = Math.PI / 2; sail.add(yard);
  const boom = cyl(0.04, 0.04, 3.15, bamboo, 0, 1.92, -0.18, 10); boom.rotation.z = Math.PI / 2; sail.add(boom);
  for (const sx of [-1, 1]) {
    sail.add(tube([[sx * 1.5, 4.5, -0.18], [sx * 1.85, 2.6, 0.5], [sx * 1.8, 0.25, 1.7]], 0.018, hemp));
    sail.add(tube([[0, 4.55, -0.18], [sx * 1.7, 0.3, -1.6]], 0.016, hemp));
  }
  raft.add(cyl(0.03, 0.04, 2.1, bamboo, -1.72, 1.05, -3.35, 8));
  const norFlag = new THREE.Group(); norFlag.position.set(-1.72, 1.82, -3.35); raft.add(norFlag);
  norFlag.visible=false; norFlag.add(box(0.78, 0.52, 0.02, std("#c02030"), 0.4, 0, 0));
  norFlag.add(box(0.78, 0.16, 0.025, std("#ffffff"), 0.4, 0, 0));
  norFlag.add(box(0.16, 0.52, 0.025, std("#ffffff"), 0.22, 0, 0));
  norFlag.add(box(0.78, 0.09, 0.03, std("#1a3a7a"), 0.4, 0, 0));
  norFlag.add(box(0.09, 0.52, 0.03, std("#1a3a7a"), 0.22, 0, 0));
  const oar = new THREE.Group(); oar.visible=false; oar.position.set(1.95, 0.1, -2.9); oar.rotation.z = 0.5; raft.add(oar);
  oar.add(cyl(0.04, 0.05, 2.3, std("#8a6a42"), 0, -0.7, 0, 10));
  oar.add(box(0.30, 0.85, 0.05, std("#a87e4e"), 0, -1.95, 0));
  const centreboards = new THREE.Group(); raft.add(centreboards);
  for (const sx of [-1, 1]) {
    const cb = box(0.07, 1.15, 0.62, std("#b89a68", { roughness: 0.8 }), sx * 2.02, -0.72, -0.4);
    cb.rotation.z = sx * 0.18; centreboards.add(cb);
    centreboards.add(cyl(0.03, 0.03, 0.8, hemp, sx * 1.95, 0.05, -0.4, 8));
  }
  const crate = (x: number, z: number, s = 1) => {
    const g = new THREE.Group(); g.position.set(x, 0.07, z); g.scale.setScalar(s); raft.add(g);
    g.add(box(0.62, 0.5, 0.62, std("#b08a54", { roughness: 0.9 }), 0, 0.25, 0));
    g.add(box(0.66, 0.07, 0.66, std("#8a6a3e"), 0, 0.5, 0));
    g.add(box(0.66, 0.07, 0.66, std("#8a6a3e"), 0, 0.06, 0));
  };
  crate(-1.18, 1.02); crate(-1.22, 0.35, 0.85); crate(1.2, 0.98, 0.92); crate(1.28, -1.15, 0.8);
  for (let i = 0; i < 8; i++)
    raft.add(sph(0.15, std(i % 2 ? "#6a8a3a" : "#7a5a34", { roughness: 0.7 }), 1.02 + (i % 4) * 0.28, 0.22 + Math.floor(i / 4) * 0.24, 1.32));
  raft.add(cyl(0.30, 0.23, 0.52, woven, -1.28, 0.33, -1.25, 18));
  for (let i = 0; i < 4; i++) {
    const tw = cyl(0.09, 0.09, 1.15, bamboo, -1.42, 0.22, -0.35 + i * 0.24, 12);
    tw.rotation.z = Math.PI / 2 - 0.06; raft.add(tw);
  }
  raft.add(cyl(0.17, 0.15, 0.22, std("#8a8f96", { metalness: 0.7, roughness: 0.35 }), 1.22, 0.20, 0.55, 18));
  const parrot = new THREE.Group(); parrot.visible=false; parrot.position.set(0.95, 1.78, -2.35); raft.add(parrot);
  parrot.add(ell(0.13, std("#3aa84a", { roughness: 0.6 }), 0, 0.16, 0, 0.85, 1.25, 0.85));
  parrot.add(sph(0.10, std("#57c45a"), 0, 0.38, 0.03));
  const beak = cone(0.05, 0.13, std("#f2a03a"), 0, 0.36, 0.14, 10); beak.rotation.x = Math.PI / 2.3; parrot.add(beak);
  const tail = box(0.07, 0.42, 0.03, std("#2a7a8a"), 0, -0.12, -0.10); tail.rotation.x = 0.5; parrot.add(tail);
  for (let i = 0; i < 42; i++) {
    const side = i % 2 ? 1 : -1;
    raft.add(ell(0.16 + R() * 0.2, waveMats[2], side * (2.15 + R() * 0.5), -0.52, -3.6 + R() * 6.6, 1.5, 0.28, 0.8));
  }
  const dock = new THREE.Group(); dock.visible = false; root.add(dock);
  for (const sx of [-1, 1]) {
    dock.add(box(2.6, 0.18, 7.5, std("#8a6a42", { roughness: 0.95 }), sx * 4.1, -0.18, -0.6));
    for (let i = 0; i < 6; i++) dock.add(cyl(0.11, 0.13, 1.1, std("#5a4630"), sx * (3.1 + (i % 2) * 1.9), -0.65, -3.6 + Math.floor(i / 2) * 2.8, 10));
    for (let i = 0; i < 4; i++) {
      const bx = sx * (3.7 + (i % 2) * 0.85), bz = -2.6 + Math.floor(i / 2) * 1.15;
      dock.add(cyl(0.34, 0.34, 0.85, std(i % 2 ? "#9a7040" : "#7a5a34", { roughness: 0.85 }), bx, 0.34, bz, 18));
      const band = mesh(new THREE.TorusGeometry(0.35, 0.025, 8, 24), std("#3a3e42", { metalness: 0.6, roughness: 0.4 }), bx, 0.55, bz);
      band.rotation.x = Math.PI / 2; dock.add(band);
    }
    for (let i = 0; i < 3; i++) {
      const coil = mesh(new THREE.TorusGeometry(0.34 - i * 0.07, 0.055, 10, 28), hemp, sx * 3.55, 0.02 + i * 0.09, 1.65);
      coil.rotation.x = Math.PI / 2; dock.add(coil);
    }
  }
  { const boat=new THREE.Group(); boat.position.set(3.55,-0.25,-2.6); boat.rotation.y=-0.35; dock.add(boat);
    boat.add(box(2.9,0.75,1.05,std('#2a6a8a',{roughness:0.6}),0,0.35,0));
    const bow=cone(0.55,1.15,std('#2a6a8a'),1.95,0.35,0,4); bow.rotation.z=-Math.PI/2; bow.scale.set(1,1,0.95); boat.add(bow);
    boat.add(box(3.0,0.14,1.16,std('#f0e4c8'),0,0.78,0)); boat.add(box(0.95,0.75,0.85,std('#f4ecd8'),-0.55,1.2,0));
    boat.add(box(1.05,0.10,0.95,std('#b03a2a'),-0.55,1.63,0)); boat.add(cyl(0.035,0.045,2.3,std('#6a5136'),0.75,1.85,0,10));
    boat.add(box(0.72,0.5,0.03,std('#2a9a5a'),1.12,2.65,0)); boat.add(box(0.72,0.17,0.035,std('#f2d03a'),1.12,2.65,0));
    for(let i=0;i<4;i++) boat.add(cyl(0.17,0.14,0.34,woven,0.35+i*0.38,1.0,0.28,14)); }
  for (const [hx, hz, hs] of [[-11, -15, 5], [0, -18, 6.5], [11, -15, 5]] as [number, number, number][]) {
    const hill = ell(1, std("#c8a878", { roughness: 1 }), hx, -0.4, hz, hs, hs * 0.42, hs * 0.7);
    hill.castShadow = false; dock.add(hill);
  }
  const island = new THREE.Group(); island.visible = false; root.add(island);
  const lagoon = mesh(new THREE.CircleGeometry(10, 44), std("#3ac4d8", { roughness: 0.25 }), 0, -0.56, -8);
  lagoon.rotation.x = -Math.PI / 2; lagoon.castShadow = false; island.add(lagoon);
  const sand = mesh(new THREE.CircleGeometry(7.5, 44), std("#f4e4bc", { roughness: 0.95 }), 0, -0.50, -10.5);
  sand.rotation.x = -Math.PI / 2; sand.castShadow = false; island.add(sand);
  const palms: THREE.Group[] = [];
  const palmPos: [number, number, number][] = [[-4.6, -7.5, 1.25], [4.7, -7.8, 1.3], [-3.2, -9.5, 1.45], [3.4, -9.8, 1.5], [0.4, -11, 1.6], [-6.2, -9, 1.1], [6.4, -9.2, 1.15]];
  for (const [px, pz, ps] of palmPos) {
    const palm = new THREE.Group(); palm.position.set(px, -0.45, pz); palm.scale.setScalar(ps); island.add(palm); palms.push(palm);
    const lean = px < 0 ? 0.4 : -0.4;
    palm.add(tube([[0, 0, 0], [lean * 0.4, 1.7, 0], [lean, 3.3, 0]], 0.11, std("#8a7a5a", { roughness: 0.95 })));
    for (let k = 0; k < 9; k++) {
      const a = (k / 9) * Math.PI * 2;
      const frond = leaf(1.55, std(k % 2 ? "#57b34a" : "#3f9a3f", { roughness: 0.5 }));
      frond.position.set(lean + Math.cos(a) * 0.55, 3.45, Math.sin(a) * 0.55);
      frond.rotation.set(Math.sin(a) * 1.05, 0, -Math.cos(a) * 1.05 + (Math.cos(a) > 0 ? -0.5 : 0.5));
      palm.add(frond);
    }
    for (let k = 0; k < 5; k++) palm.add(sph(0.11, std("#6a8a3a"), lean + (R() - 0.5) * 0.3, 3.15, (R() - 0.5) * 0.3));
  }
  for (let i = 0; i < 26; i++) {
    const x = -5.5 + R() * 11, z = 1.8 + R() * 2.2;
    if (Math.abs(x) < 2.6) continue;
    island.add(ell(0.22 + R() * 0.3, std(["#d88a6a", "#c46a7a", "#e8b088"][i % 3], { roughness: 0.9 }), x, -0.48, z, 1.3, 0.6, 1));
    island.add(ell(0.3 + R() * 0.3, waveMats[2], x + 0.3, -0.42, z + 0.25, 1.6, 0.25, 0.8));
  }
  const shark = new THREE.Group(); shark.visible = false; root.add(shark);
  const fin = cone(0.34, 0.95, std("#5a6e7e", { roughness: 0.45 }), 2.25, -0.18, -0.9, 14);
  fin.scale.set(0.32, 1, 1.15); fin.rotation.z = -0.22; shark.add(fin);
  shark.add(ell(0.5, std("#6e8494", { roughness: 0.45 }), 2.25, -0.62, -0.55, 0.55, 0.4, 1.9));
  const whaleTail = new THREE.Group(); whaleTail.position.set(-3.15, -0.45, -2.1); shark.add(whaleTail);
  for (const sx of [-1, 1]) {
    const fluke = ell(0.55, std("#3a5a74", { roughness: 0.45 }), sx * 0.5, 0.42, 0, 1.25, 0.28, 0.62);
    fluke.rotation.z = sx * 0.55; whaleTail.add(fluke);
  }
  whaleTail.add(cyl(0.16, 0.26, 0.85, std("#3a5a74"), 0, 0, 0, 14));
  shark.add(ell(0.5, waveMats[2], -3.15, -0.52, -2.1, 1.9, 0.25, 1));
  const heroLeaflet = new THREE.Group(); heroLeaflet.position.set(0, 2.62, -1.05); root.add(heroLeaflet);
  heroLeaflet.add(box(1.5, 1.06, 0.05, std("#8a5a2a", { roughness: 0.85 }), 0, 0, -0.03));
  const heroFace = textPlane("133 DAYS\nALONE", 1.38, 0.94, "#f4e8c8", "#6a3a14", "one tiny raft", "#b03a2a");
  heroFace.position.z = 0.012; heroLeaflet.add(heroFace);
  for (let i = 0; i < 5; i++) {
    const mini = cyl(0.055, 0.055, 1.3, i % 2 ? balsa : balsaDark, 0, -0.68, -0.12 + i * 0.06, 12);
    mini.rotation.z = Math.PI / 2; heroLeaflet.add(mini);
  }
  heroLeaflet.visible = false;
  const leaflets: THREE.Group[] = [];
  for (let i = 0; i < 14; i++) {
    const fish = new THREE.Group();
    fish.add(ell(0.16, std("#c8d8e2", { metalness: 0.35, roughness: 0.35 }), 0, 0, 0, 0.55, 0.55, 1.9));
    for (const sx of [-1, 1]) {
      const wing = ell(0.16, std("#9ac4d8", { roughness: 0.4 }), sx * 0.17, 0.05, -0.02, 1.35, 0.12, 0.55);
      wing.rotation.z = sx * 0.45; fish.add(wing);
    }
    const ftail = cone(0.09, 0.2, std("#7aa8bc"), 0, 0, -0.36, 8); ftail.rotation.x = -Math.PI / 2; fish.add(ftail);
    fish.position.set((i % 2 ? 1 : -1) * (2.3 + R() * 0.9), 0.4 + R() * 1.4, -2.6 + R() * 2.6); fish.scale.setScalar(0.72);
    fish.visible = false; root.add(fish); leaflets.push(fish);
  }
  const letters = new THREE.Group(); letters.position.set(0.18, 2.88, -1.25); root.add(letters);
  letters.add(box(2.35, 1.5, 0.06, std("#5a3d24"), 0, 0, -0.04));
  const mapCv = document.createElement("canvas"); mapCv.width = 900; mapCv.height = 560;
  const mg = mapCv.getContext("2d")!;
  mg.fillStyle = "#bfe4f2"; mg.fillRect(0, 0, 900, 560);
  mg.fillStyle = "#7ab85a";
  mg.beginPath(); mg.ellipse(150, 190, 130, 105, -0.3, 0, Math.PI * 2); mg.fill();
  mg.beginPath(); mg.ellipse(790, 400, 105, 80, 0.25, 0, Math.PI * 2); mg.fill();
  mg.fillStyle = "#f2d878";
  for (const [ix, iy] of [[430, 300], [520, 345], [600, 320], [665, 375], [555, 420]] as [number, number][]) {
    mg.beginPath(); mg.ellipse(ix, iy, 34, 20, 0.3, 0, Math.PI * 2); mg.fill();
  }
  mg.strokeStyle = "#1c6a8a"; mg.lineWidth = 13; mg.lineCap = "round";
  mg.beginPath(); mg.moveTo(265, 235); mg.quadraticCurveTo(430, 270, 585, 330); mg.stroke();
  mg.fillStyle = "#1c6a8a";
  mg.beginPath(); mg.moveTo(625, 338); mg.lineTo(565, 302); mg.lineTo(572, 362); mg.closePath(); mg.fill();
  mg.strokeStyle = "#b03a2a"; mg.lineWidth = 8; mg.setLineDash([18, 14]);
  mg.beginPath(); mg.moveTo(715, 395); mg.quadraticCurveTo(660, 360, 640, 368); mg.stroke(); mg.setLineDash([]);
  mg.fillStyle = "#14324a"; mg.textAlign = "center"; mg.font = "900 52px Arial";
  mg.fillText("S. ATLANTIC", 170, 205); mg.font = "900 40px Arial"; mg.fillText("750 MILES WEST", 470, 478);
  mg.font = "900 34px Arial"; mg.fillStyle = "#7a2a1a"; mg.fillText("BRAZIL", 790, 412);
  const mapTex = new THREE.CanvasTexture(mapCv); mapTex.colorSpace = THREE.SRGBColorSpace; mapTex.anisotropy = 8;
  const mapMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.22, 1.38), new THREE.MeshBasicMaterial({ map: mapTex }));
  mapMesh.position.z = 0.01; letters.add(mapMesh);
  letters.visible = false;
  const boards: Record<string, THREE.Group> = {};
  const mkBoard = (key: string, text: string, sub: string, x: number, y: number, accent = "#1c6a8a", bg = "#fff8e8") => {
    const b = board(text, 1.42, 0.72, bg, "#14324a", sub, accent);
    b.position.set(x, y, -1.15); b.visible = false; root.add(b); boards[key] = b; return b;
  };
  mkBoard("experts", "BENLOMOND\nSUNK", "November 23, 1942", 0.92, 2.95, "#b03a2a", "#f8e0d8");
  mkBoard("callao", "EIGHT FEET\nWIDE", "water - biscuits - chocolate", -0.92, 2.95, "#1c6a8a");
  mkBoard("steer", "DAY 55\nFOOD GONE", "then hooks and rain", 0.92, 2.95, "#2a7a8a");
  mkBoard("aug7", "APRIL 5\n1943", "three Brazilian fishermen", 0, 3.02, "#c47a1c", "#fdeec8");
  mkBoard("possible", "LIFE-RAFT\nRECORD", "British Empire Medal", 0.92, 2.95, "#2a7a3a", "#e4f2d8");
  mkBoard("genetics", "SEEN...\nNO RESCUE", "ships and planes passed", -0.92, 2.95, "#1c6a8a", "#dceef8");
  mkBoard("wrong", "HOOK FROM\nA NAIL", "small fish, bigger fish", 0.92, 2.95, "#b03a2a", "#f8e0d8");
  const calTiles: THREE.Group[] = [];
  const days = ["DAY 0", "DAY 33", "DAY 66", "DAY 100", "DAY 133"];
  for (let i = 0; i < 5; i++) {
    const t = board(days[i], 0.56, 0.62, i === 4 ? "#d8f2c8" : "#fff8e8", "#14324a", i === 4 ? "750 MILES" : "", i === 4 ? "#2a9a3a" : "#1c6a8a");
    t.position.set(-1.16 + i * 0.58, 2.95, -1.2); t.visible = false; root.add(t); calTiles.push(t);
  }
  const falling: THREE.Group[] = [];
  for (let i = 0; i < 9; i++) {
    const gull = new THREE.Group();
    gull.add(ell(0.14, std("#ffffff", { roughness: 0.7 }), 0, 0, 0, 0.7, 0.6, 1.7));
    for (const sx of [-1, 1]) {
      const wing = ell(0.2, std("#eef2f4"), sx * 0.24, 0.06, 0, 1.6, 0.14, 0.6);
      wing.rotation.z = sx * 0.5; gull.add(wing);
    }
    const bk = cone(0.04, 0.14, std("#f2a03a"), 0, 0, 0.3, 8); bk.rotation.x = Math.PI / 2; gull.add(bk);
    gull.position.set(-4 + R() * 8, 3.4 + R() * 1.6, -5 + R() * 3);
    root.add(gull); falling.push(gull);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(3), 3));
  const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: "#ffffff", size: 0.1 }));
  stars.visible = false; root.add(stars);
  const moon = sph(0.4, std("#f4ecd8"), 6, 7, -14); moon.visible = false; root.add(moon);
  const lampGlows: THREE.Mesh[] = [];
  return { camp, heroLeaflet, leaflets, boards, calTiles, letters, falling, palms, stars, moon, lampGlows, island, dock, shark, sail, waves, centreboards, raft };
}
export const buildShip = buildJungle;
