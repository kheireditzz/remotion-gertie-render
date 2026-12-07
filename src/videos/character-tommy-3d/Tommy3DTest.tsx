// TOMMY 3D — komposisi bukti (stills + video uji gerak).
// Stills: depan/samping/belakang/close-up (frame 0, pose idle).
// Motion (240 frame = 8 dtk @30fps): jalan ke arah kamera → menoleh
// kiri-kanan → melambai + mengucapkan satu kalimat (lip-sync, voice
// Weary Suitcase) → menunjuk ke penonton + senyum. Kamera GERAK TERUS
// (dolly/push-in/orbit/pull-back/crane — bahasa kamera Kondo 8 Des 00:43).
import React, { useMemo, useRef } from "react";
import type { PerspectiveCamera } from "three";
import * as THREE from "three";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer, N8AO, Bloom } from "@react-three/postprocessing";
import { ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { Tommy3D, TOMMY_OUTFITS, NEUTRAL_POSE, type TommyPose } from "./tommy3d";

export type Tommy3DView = "front" | "side" | "back" | "closeup";
export type Tommy3DOutfit = "main" | "drain" | "war" | "school";
export interface Tommy3DProps {
  view?: Tommy3DView;
  outfit?: Tommy3DOutfit;
  mode?: "still" | "motion";
}

export const TOMMY_3D_MOTION_FRAMES = 240;

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const bump = (f: number, c: number, w: number) => Math.max(0, 1 - Math.abs(f - c) / w);

/** Amplop lip-sync: 8 kata "Hello, I'm Tommy — and this is our story!"
 * (voice 2,05 dtk, mulai f120). */
const talkAt = (f: number): number => {
  if (f < 120 || f > 184) return 0;
  let open = 0;
  for (let i = 0; i < 8; i++) {
    const c = 120 + i * 7.7 + 3.8;
    open = Math.max(open, bump(f, c, 4.2));
  }
  return Math.min(1, open * (0.75 + 0.25 * Math.sin(f * 0.9)));
};

const poseAt = (f: number): TommyPose => {
  const p: TommyPose = { ...NEUTRAL_POSE };
  const t = f / 30;
  p.breath = 0.5 + 0.5 * Math.sin(2 * Math.PI * 0.45 * t);
  // kedip berkala
  p.blink = Math.max(bump(f, 78, 2), bump(f, 108, 2), bump(f, 150, 2), bump(f, 210, 2));
  // --- f0-60: JALAN ke arah kamera (2 langkah/detik) ---
  // Jarak jalan dibatasi 0,2 -> 1,4 m: kamera harus bisa menjaga jarak
  // (lihat camAt — kamera mengikuti rootZ, bukan posisi absolut).
  const ph = 2 * Math.PI * 2.0 * t;
  const walkBlend = 1 - smooth((f - 60) / 12);
  if (f < 72) {
    const w = walkBlend;
    p.rootZ = lerp(0.2, 1.4, smooth(f / 60));
    p.rootY = 0.03 * Math.abs(Math.cos(ph)) * w;
    p.spinePitch = 0.06 * w;
    p.hipL = 0.55 * Math.sin(ph) * w;
    p.hipR = -0.55 * Math.sin(ph) * w;
    p.kneeL = (0.1 + 0.9 * Math.max(0, -Math.sin(ph))) * w;
    p.kneeR = (0.1 + 0.9 * Math.max(0, Math.sin(ph))) * w;
    p.ankleL = (-p.hipL * 0.4 + p.kneeL * 0.25) * w;
    p.ankleR = (-p.hipR * 0.4 + p.kneeR * 0.25) * w;
    p.shoulderLx = 0.45 * Math.sin(ph) * w;
    p.shoulderRx = -0.45 * Math.sin(ph) * w;
    p.elbowL = -0.3 * w + -0.18 * (1 - w);
    p.elbowR = -0.3 * w + -0.18 * (1 - w);
    p.rootRoll = 0.02 * Math.sin(ph) * w;
  } else {
    p.rootZ = 1.4;
  }
  // --- f72-120: BERHENTI, menoleh kiri-kanan, goyang berat ---
  if (f >= 72 && f < 120) {
    p.headYaw = 0.55 * Math.sin(((f - 72) / 24) * Math.PI);
    p.headPitch = 0.04 * Math.sin(((f - 72) / 30) * Math.PI);
    p.rootRoll = 0.02 * Math.sin(((f - 72) / 30) * Math.PI);
    p.rootX = 0.03 * Math.sin(((f - 72) / 30) * Math.PI);
  }
  // --- f120-182: MELAMBAI + BICARA ---
  if (f >= 120 && f < 182) {
    const waveIn = smooth((f - 120) / 12);
    p.shoulderRx = -2.2 * waveIn;
    p.shoulderRz = -0.5 * waveIn;
    p.elbowR = -0.5 * waveIn;
    p.wristR = 0.45 * Math.sin((f - 120) * 0.45) * waveIn;
    p.headPitch = -0.05 + 0.04 * Math.sin((f - 120) * 0.35);
    p.talk = talkAt(f);
    p.smile = 0.7;
  }
  // --- f182-240: MENUNJUK ke penonton + senyum ---
  if (f >= 182) {
    const pt = smooth((f - 182) / 10);
    p.shoulderRx = lerp(-2.2, -1.5, pt);
    p.shoulderRz = lerp(-0.5, -0.15, pt);
    p.elbowR = lerp(-0.5, -0.05, pt);
    p.wristR = 0;
    p.fingersCurl = lerp(0.15, 0.1, pt);
    p.headRoll = 0.06 * pt;
    p.headPitch = -0.03 + 0.05 * bump(f, 200, 8);
    p.talk = 0;
    p.smile = 1;
  }
  return p;
};

type CamKey = { f: number; dist: number; x: number; y: number; lookY: number };
const MOTION_CAM: CamKey[] = [
  { f: 0, dist: 3.6, x: 0.6, y: 1.05, lookY: 1.0 },
  { f: 60, dist: 3.4, x: 0.5, y: 1.0, lookY: 1.0 },
  { f: 120, dist: 3.4, x: 0.4, y: 1.05, lookY: 1.1 },
  { f: 182, dist: 3.6, x: 0.2, y: 1.1, lookY: 1.15 },
  { f: 240, dist: 4.2, x: 0, y: 1.3, lookY: 1.05 },
];
// Posisi z karakter = rootZ pose (0,2 -> 1,4 selama f0-60, lalu 1,4).
const charZAt = (f: number): number => (f < 72 ? lerp(0.2, 1.4, smooth(f / 60)) : 1.4);
const camAt = (f: number): { pos: [number, number, number]; look: [number, number, number] } => {
  let a = MOTION_CAM[0];
  let b = MOTION_CAM[MOTION_CAM.length - 1];
  for (let i = 0; i < MOTION_CAM.length - 1; i++) {
    if (f >= MOTION_CAM[i].f && f <= MOTION_CAM[i + 1].f) {
      a = MOTION_CAM[i];
      b = MOTION_CAM[i + 1];
      break;
    }
  }
  const t = smooth((f - a.f) / Math.max(1, b.f - a.f));
  const cz = charZAt(f);
  const dist = lerp(a.dist, b.dist, t);
  return {
    pos: [lerp(a.x, b.x, t), lerp(a.y, b.y, t), cz + dist],
    look: [0, lerp(a.lookY, b.lookY, t), cz],
  };
};

const STILL_CAM: Record<Tommy3DView, { pos: [number, number, number]; look: [number, number, number] }> = {
  front: { pos: [0, 1.02, 3.6], look: [0, 0.98, 0] },
  side: { pos: [3.6, 1.02, 0], look: [0, 0.98, 0] },
  back: { pos: [0, 1.02, -3.6], look: [0, 0.98, 0] },
  closeup: { pos: [0, 1.6, 0.95], look: [0, 1.62, 0] },
};

const Inner: React.FC<Tommy3DProps> = ({ view = "front", outfit = "main", mode = "still" }) => {
  const f = useCurrentFrame();
  const { camera, gl, scene } = useThree();
  const rig = useMemo(() => new Tommy3D(TOMMY_OUTFITS[outfit]), [outfit]);
  const tone = useMemo(() => new ToneMappingEffect({ mode: ToneMappingMode.ACES_FILMIC }), []);
  // PMREM environment (RoomEnvironment, sekali per halaman) — pola
  // applySkyEnvironment Christmas: dipanggil saat render, cache per key.
  // Memberi pantulan PBR + fill lembut; intensitas dijaga rendah supaya
  // key light hangat tetap dominan.
  const pmremDone = useRef(false);
  if (!pmremDone.current) {
    const pmrem = new THREE.PMREMGenerator(gl);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.25;
    pmrem.dispose();
    pmremDone.current = true;
  }
  // Soft shadow: VSM + radius (PCFSoft sudah dihapus di three 0.187).
  gl.shadowMap.type = THREE.VSMShadowMap;
  const env = useMemo(() => {
    // backdrop gradasi hangat (canvas) + lantai + bayangan kontak
    const cv = document.createElement("canvas");
    cv.width = 16;
    cv.height = 512;
    const ctx = cv.getContext("2d")!;
    const g = ctx.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, "#f7ecd4");
    g.addColorStop(0.55, "#e9d9b8");
    g.addColorStop(1, "#c9b18a");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 16, 512);
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    const backdrop = new THREE.Mesh(
      new THREE.PlaneGeometry(30, 18),
      new THREE.MeshBasicMaterial({ map: tex })
    );
    backdrop.position.set(0, 5, -7);
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(9, 48),
      new THREE.MeshStandardMaterial({ color: "#b59a72", roughness: 0.95 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    const blob = new THREE.Mesh(
      new THREE.CircleGeometry(0.34, 32),
      new THREE.MeshBasicMaterial({ color: "#000000", transparent: true, opacity: 0.28 })
    );
    blob.rotation.x = -Math.PI / 2;
    blob.position.y = 0.006;
    const key = new THREE.DirectionalLight(0xffe0b3, 2.4);
    key.position.set(3.5, 5.5, 4);
    key.castShadow = true;
    key.shadow.mapSize.set(4096, 4096);
    key.shadow.camera.left = -3;
    key.shadow.camera.right = 3;
    key.shadow.camera.top = 4;
    key.shadow.camera.bottom = -2;
    key.shadow.camera.near = 1;
    key.shadow.camera.far = 15;
    key.shadow.bias = -0.0002;
    key.shadow.normalBias = 0.02;
    key.shadow.radius = 12;
    key.shadow.blurSamples = 16;
    const fill = new THREE.DirectionalLight(0xb8c8ff, 0.55);
    fill.position.set(-4, 2.5, 2);
    const rim = new THREE.DirectionalLight(0xffc882, 1.4);
    rim.position.set(-1.5, 3.5, -4.5);
    const hemi = new THREE.HemisphereLight(0xfff2dd, 0x5a4632, 0.35);
    // Lampu praktis hangat (sumber bloom: warna HDR >1, di atas threshold
    // Bloom 1.0) — tiang + bohlam di belakang-kiri, memberi kedalaman.
    const lampPole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.02, 0.03, 1.1, 12),
      new THREE.MeshStandardMaterial({ color: "#3a2f28", roughness: 0.6, metalness: 0.4 })
    );
    lampPole.position.set(-0.85, 0.55, -1.0);
    lampPole.castShadow = true;
    const lampShade = new THREE.Mesh(
      new THREE.ConeGeometry(0.16, 0.14, 24, 1, true),
      new THREE.MeshStandardMaterial({ color: "#2c4a2c", roughness: 0.5, metalness: 0.3, side: THREE.DoubleSide })
    );
    lampShade.position.set(-0.85, 1.16, -1.0);
    const lampBulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.06, 20, 14),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.5, 0.7) })
    );
    lampBulb.position.set(-0.85, 1.1, -1.0);
    const lampLight = new THREE.PointLight(0xffc06a, 6, 6, 1.8);
    lampLight.position.set(-0.85, 1.1, -1.0);
    return { backdrop, floor, blob, key, fill, rim, hemi, lampPole, lampShade, lampBulb, lampLight };
  }, []);
  const cam = camera as PerspectiveCamera;
  // Tone mapping dikerjakan ToneMappingEffect di EffectComposer (ACES) —
  // JANGAN set gl.toneMapping di sini (postprocessing menonaktifkannya).
  // pose + kamera per frame
  if (mode === "motion") {
    rig.applyPose(poseAt(f));
    const c = camAt(f);
    cam.position.set(...c.pos);
    cam.lookAt(...c.look);
  } else {
    rig.applyPose({ ...NEUTRAL_POSE, breath: 0.5 });
    const c = STILL_CAM[view];
    cam.position.set(...c.pos);
    cam.lookAt(...c.look);
  }
  env.blob.position.x = rig.group.position.x;
  env.blob.position.z = rig.group.position.z;
  // Lampu praktis mengikuti karakter saat ia jalan (tetap di belakang-kiri).
  env.lampPole.position.x = -0.85 + rig.group.position.x * 0.3;
  env.lampShade.position.x = -0.85 + rig.group.position.x * 0.3;
  env.lampBulb.position.x = -0.85 + rig.group.position.x * 0.3;
  env.lampLight.position.x = -0.85 + rig.group.position.x * 0.3;
  return (
    <>
      <primitive object={env.backdrop} dispose={null} />
      <primitive object={env.floor} dispose={null} />
      <primitive object={env.blob} dispose={null} />
      <primitive object={env.key} dispose={null} />
      <primitive object={env.fill} dispose={null} />
      <primitive object={env.rim} dispose={null} />
      <primitive object={env.hemi} dispose={null} />
      <primitive object={env.lampPole} dispose={null} />
      <primitive object={env.lampShade} dispose={null} />
      <primitive object={env.lampBulb} dispose={null} />
      <primitive object={env.lampLight} dispose={null} />
      <primitive object={rig.group} dispose={null} />
      {/* Post stack standar pabrik: MSAA 4 + N8AO + Bloom (thr 1.0, hanya
          sumber HDR seperti bohlam yang glow) + ACES. */}
      <EffectComposer multisampling={4}>
        <N8AO quality="performance" intensity={1} aoRadius={2} distanceFalloff={1} />
        <Bloom mipmapBlur intensity={0.4} luminanceThreshold={1.0} luminanceSmoothing={0.1} />
        <primitive object={tone} dispose={null} />
      </EffectComposer>
    </>
  );
};

export const Tommy3DTest: React.FC<Tommy3DProps> = (props) => {
  const { mode = "still" } = props;
  return (
    <AbsoluteFill style={{ background: "#e9d9b8" }}>
      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }}
        camera={{ fov: 40, near: 0.2, far: 1500 }}
      >
        <Inner {...props} />
      </ThreeCanvas>
      {mode === "motion" && (
        <Audio src={staticFile("tommy-3d-voice.mp3")} startFrom={120} />
      )}
    </AbsoluteFill>
  );
};
