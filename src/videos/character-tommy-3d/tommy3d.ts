// TOMMY 3D VOLUMETRIK — karakter utama channel True Toon Tales, sebagai
// MESH 3D PADAT (three.js), BUKAN kartu kanvas 2D.
// Perintah Kondo 8 Des 2026 ~00:42 WIB: "KARAKTER KOK GAK BAGUS LAGI, GAK
// KAYAK HIDUP, INI KAYAK KERTAS... KARAKTER HARUS KAYAK MANUSIA".
// Perintah Kondo 8 Des 2026 ~00:45 WIB: "cocokkan desain karakter, baju,
// dan lain-lain dengan keadaan" — baju harus cocok dengan situasi cerita.
// Maka rig ini: (1) volumetrik 3D penuh (badan/kepala/lengan/kaki padat,
// sendi bahu/siku/pinggul/lutut, tangan berjari, kaki menapak + bayangan
// kontak), (2) proporsi manusiawi (kepala ~1/7 tinggi, bukan 35%),
// (3) OUTFIT BISA DIGANTI per keadaan (Outfit3D) — outfit utama channel
// tetap v3 (fedora khaki + jaket olive + syal rust), varian per situasi
// didefinisikan di bawah (drain / perang / sekolah).
//
// IDENTITAS TETAP (CHARACTER-UTAMA.md, disetujui Kondo):
// wajah bean-head TANPA hidung, mata dot, alis tebal miring DI WAJAH,
// senyum hangat; kulit #FFE0BD; fedora #6B6046; jaket olive hangat #9c8a58;
// kemeja krem #f2e8d5; syal rust #9c4a2f; celana #4a4238; boots #3B2F2F;
// kancing kuningan #B08D3E; outline INK #17121a.
// Ukuran: total ~1,80 m (kepala ~0,26 m = 1/7 tinggi).
import * as THREE from "three";

export const TOMMY3D_PALETTE = {
  jacket: "#9c8a58",
  shirt: "#f2e8d5",
  scarf: "#9c4a2f",
  pants: "#4a4238",
  boots: "#3B2F2F",
  brass: "#B08D3E",
  fedora: "#6B6046",
  band: "#4a4238",
  skin: "#FFE0BD",
  ink: "#17121a",
  mouth: "#5a1e28",
  hair: "#4a3426",
};

export type HatKind = "fedora" | "cap" | "hair" | "none";
export type JacketStyle = "field" | "tee" | "uniform";
export type BootKind = "leather" | "rubber";

/** Outfit bisa diganti per keadaan cerita (Kondo 8 Des ~00:45 WIB). */
export interface Outfit3D {
  id: string;
  label: string;
  situation: string;
  hat: HatKind;
  hatColor: string;
  bandColor: string;
  jacket: string | null; // null = tanpa jaket (kaos/kemeja saja)
  jacketStyle: JacketStyle;
  shirt: string;
  scarf: string | null;
  pants: string;
  boots: BootKind;
  bootsColor: string;
  buttons: string | null;
}

/** OUTFIT UTAMA channel — host/pembawa cerita (v3, disetujui Kondo). */
export const TOMMY_MAIN_3D: Outfit3D = {
  id: "main",
  label: "Host channel",
  situation: "Pembawa cerita / host — fedora + jaket lapangan + syal",
  hat: "fedora",
  hatColor: "#6B6046",
  bandColor: "#4a4238",
  jacket: "#9c8a58",
  jacketStyle: "field",
  shirt: "#f2e8d5",
  scarf: "#9c4a2f",
  pants: "#4a4238",
  boots: "leather",
  bootsColor: "#3B2F2F",
  buttons: "#B08D3E",
};

/** VARIAN 1 — Tetangga di cerita got banjir (Drain Part 1). */
export const TOMMY_DRAIN_3D: Outfit3D = {
  id: "drain",
  label: "Tetangga got banjir",
  situation: "Cerita got banjir — baju sehari-hari tetangga + sepatu bot karet",
  hat: "cap",
  hatColor: "#3a4a3a",
  bandColor: "#2c382c",
  jacket: null,
  jacketStyle: "tee",
  shirt: "#efe8d8",
  scarf: null,
  pants: "#5a5a52",
  boots: "rubber",
  bootsColor: "#2e4a2e",
  buttons: null,
};

/** VARIAN 2 — Tentara 1914 (cerita perang, mis. Christmas Truce). */
export const TOMMY_WAR_3D: Outfit3D = {
  id: "war",
  label: "Tentara 1914",
  situation: "Cerita perang — seragam khaki + peaked cap + boots tentara",
  hat: "cap",
  hatColor: "#7C7050",
  bandColor: "#5a5040",
  jacket: "#7C7050",
  jacketStyle: "uniform",
  shirt: "#f2e8d5",
  scarf: null,
  pants: "#6B6046",
  boots: "leather",
  bootsColor: "#3B2F2F",
  buttons: "#B08D3E",
};

/** VARIAN 3 — Guru / penjaga sekolah (cerita sekolah). */
export const TOMMY_SCHOOL_3D: Outfit3D = {
  id: "school",
  label: "Guru sekolah",
  situation: "Cerita sekolah — kemeja putih + celana gelap, tanpa topi",
  hat: "hair",
  hatColor: "#4a3426",
  bandColor: "#4a3426",
  jacket: null,
  jacketStyle: "tee",
  shirt: "#f7f5ef",
  scarf: null,
  pants: "#23272e",
  boots: "leather",
  bootsColor: "#14100f",
  buttons: null,
};

export const TOMMY_OUTFITS: Record<string, Outfit3D> = {
  main: TOMMY_MAIN_3D,
  drain: TOMMY_DRAIN_3D,
  war: TOMMY_WAR_3D,
  school: TOMMY_SCHOOL_3D,
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
const std = (color: string, roughness = 0.85, metalness = 0) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness });

const shadeHex = (hex: string, k: number): string => {
  const n = parseInt(hex.slice(1), 16);
  const ch = (v: number) => Math.min(255, Math.round(v * k)).toString(16).padStart(2, "0");
  return `#${ch((n >> 16) & 255)}${ch((n >> 8) & 255)}${ch(n & 255)}`;
};

/** Outline tipis gaya kartun (inverted hull) pada volume besar saja.
 * Outline adalah ANAK dari mesh (posisi/rotasi lokal 0 — jangan salin
 * posisi parent, itu menggandakan offset). */
const outline = (mesh: THREE.Mesh, scale = 1.04): THREE.Mesh => {
  const o = new THREE.Mesh(
    mesh.geometry,
    new THREE.MeshBasicMaterial({ color: TOMMY3D_PALETTE.ink, side: THREE.BackSide })
  );
  o.scale.setScalar(scale);
  o.position.set(0, 0, 0);
  o.rotation.set(0, 0, 0);
  o.castShadow = false;
  o.receiveShadow = false;
  o.userData.isOutline = true;
  mesh.add(o);
  return o;
};

const cyl = (
  rTop: number,
  rBottom: number,
  h: number,
  mat: THREE.Material,
  radial = 24
): THREE.Mesh => new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBottom, h, radial), mat);

const sph = (r: number, mat: THREE.Material, w = 28, h = 20): THREE.Mesh =>
  new THREE.Mesh(new THREE.SphereGeometry(r, w, h), mat);

const box = (w: number, h: number, d: number, mat: THREE.Material): THREE.Mesh =>
  new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);

// ---------------------------------------------------------------------------
// Pose
// ---------------------------------------------------------------------------
export interface TommyPose {
  rootX: number;
  rootY: number;
  rootZ: number;
  rootYaw: number;
  rootRoll: number;
  hipsYaw: number;
  spinePitch: number;
  spineRoll: number;
  breath: number; // 0..1 — dada naik
  headYaw: number;
  headPitch: number;
  headRoll: number;
  shoulderLx: number;
  shoulderLz: number;
  elbowL: number;
  shoulderRx: number;
  shoulderRz: number;
  elbowR: number;
  wristR: number;
  hipL: number;
  hipR: number;
  kneeL: number;
  kneeR: number;
  ankleL: number;
  ankleR: number;
  blink: number; // 0 buka .. 1 tutup
  talk: number; // 0..1 mulut terbuka
  smile: number; // 0..1 senyum
  fingersCurl: number;
}

export const NEUTRAL_POSE: TommyPose = {
  rootX: 0, rootY: 0, rootZ: 0, rootYaw: 0, rootRoll: 0,
  hipsYaw: 0, spinePitch: 0, spineRoll: 0, breath: 0.5,
  headYaw: 0, headPitch: 0, headRoll: 0,
  shoulderLx: 0, shoulderLz: 0.1, elbowL: -0.18,
  shoulderRx: 0, shoulderRz: -0.1, elbowR: -0.18, wristR: 0,
  hipL: 0, hipR: 0, kneeL: 0, kneeR: 0, ankleL: 0, ankleR: 0,
  blink: 0, talk: 0, smile: 1, fingersCurl: 0.15,
};

// ---------------------------------------------------------------------------
// Rig
// ---------------------------------------------------------------------------
export class Tommy3D {
  readonly group = new THREE.Group();
  private hips = new THREE.Group();
  private spine = new THREE.Group();
  private chest = new THREE.Group();
  private head = new THREE.Group();
  private shoulderL = new THREE.Group();
  private shoulderR = new THREE.Group();
  private elbowL = new THREE.Group();
  private elbowR = new THREE.Group();
  private hipL = new THREE.Group();
  private hipR = new THREE.Group();
  private kneeL = new THREE.Group();
  private kneeR = new THREE.Group();
  private ankleL = new THREE.Group();
  private ankleR = new THREE.Group();
  private eyeL: THREE.Mesh;
  private eyeR: THREE.Mesh;
  private mouthSmile: THREE.Mesh;
  private mouthOpen: THREE.Mesh;
  private fingersR = new THREE.Group();
  private fingersL = new THREE.Group();

  constructor(outfit: Outfit3D) {
    const P = TOMMY3D_PALETTE;
    const skin = std(P.skin, 0.7);
    const jacketMat = std(outfit.jacket ?? outfit.shirt, 0.9);
    const shirtMat = std(outfit.shirt, 0.9);
    const pantsMat = std(outfit.pants, 0.9);
    const bootsMat = std(outfit.bootsColor, outfit.boots === "leather" ? 0.45 : 0.75);
    const inkMat = std(P.ink, 0.6);
    const mouthMat = std(P.mouth, 0.7);
    const scarfMat = outfit.scarf ? std(outfit.scarf, 0.95) : null;
    const brassMat = outfit.buttons ? std(outfit.buttons, 0.35, 0.7) : null;

    // ---- root -> hips (y 0.95) -> spine (napas) -> chest ----
    this.hips.position.y = 0.95;
    this.group.add(this.hips);
    this.spine.position.y = 0;
    this.hips.add(this.spine);
    this.chest.position.y = 0;
    this.spine.add(this.chest);

    // ---- torso (jaket): silinder meruncing, dipipihkan depan-belakang ----
    const torso = cyl(0.2, 0.165, 0.48, jacketMat, 48);
    torso.position.y = 0.24;
    torso.scale.z = 0.72;
    torso.castShadow = true;
    outline(torso, 1.02);
    this.chest.add(torso);
    // bahu membulat
    const shoulders = sph(0.2, jacketMat);
    shoulders.scale.set(1, 0.45, 0.72);
    shoulders.position.y = 0.47;
    shoulders.castShadow = true;
    this.chest.add(shoulders);

    // ---- kemeja + lapel + saku + kancing (gaya field/uniform) ----
    // Panel kemeja MELENGKUNG mengikuti torso (segmen silinder, BUKAN
    // segitiga datar — segitiga datar melayang di depan dada).
    if (outfit.jacketStyle !== "tee") {
      const shirtSide = shirtMat.clone();
      shirtSide.side = THREE.DoubleSide;
      const panel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.203, 0.17, 0.24, 64, 1, true, -0.55, 1.1),
        shirtSide
      );
      panel.position.y = 0.35;
      panel.scale.z = 0.72;
      this.chest.add(panel);
      if (outfit.jacketStyle === "field") {
        const lapelMat = std(shadeHex(outfit.jacket ?? "#9c8a58", 0.82), 0.9);
        const lapL = box(0.05, 0.17, 0.012, lapelMat);
        lapL.position.set(-0.082, 0.375, 0.142);
        lapL.rotation.set(0.06, 0, 0.5);
        this.chest.add(lapL);
        const lapR = box(0.05, 0.17, 0.012, lapelMat);
        lapR.position.set(0.082, 0.375, 0.142);
        lapR.rotation.set(0.06, 0, -0.5);
        this.chest.add(lapR);
        // saku dada
        const pocketMat = std(shadeHex(outfit.jacket ?? "#9c8a58", 0.88), 0.9);
        for (const sx of [-1, 1]) {
          const pk = box(0.075, 0.055, 0.012, pocketMat);
          pk.position.set(sx * 0.108, 0.31, 0.136);
          this.chest.add(pk);
        }
      }
      if (brassMat) {
        for (const by of [0.19, 0.09]) {
          const b = sph(0.013, brassMat, 12, 10);
          b.position.set(0, by, 0.132);
          this.chest.add(b);
        }
      }
    } else {
      // kaos: dada = warna kemeja (torso sudah pakai warna shirt lewat jacketMat)
      // kerah kecil di leher
      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.012, 10, 48), std(shadeHex(outfit.shirt, 0.85), 0.9));
      collar.rotation.x = Math.PI / 2;
      collar.position.y = 0.47;
      this.chest.add(collar);
    }

    // ---- syal (bila ada): lilitan + simpul + ujung menjuntai ----
    if (scarfMat) {
      const wrap = new THREE.Mesh(new THREE.TorusGeometry(0.078, 0.024, 12, 28), scarfMat);
      wrap.rotation.x = Math.PI / 2;
      wrap.position.y = 0.5;
      wrap.castShadow = true;
      this.chest.add(wrap);
      const knot = sph(0.03, scarfMat, 14, 10);
      knot.scale.set(1, 0.8, 1);
      knot.position.set(0.075, 0.5, 0.03);
      this.chest.add(knot);
      const tail = box(0.055, 0.13, 0.016, scarfMat);
      tail.position.set(0.095, 0.4, 0.148);
      tail.rotation.z = -0.08;
      tail.castShadow = true;
      this.chest.add(tail);
      const tail2 = box(0.055, 0.09, 0.016, scarfMat);
      tail2.position.set(0.108, 0.295, 0.15);
      tail2.rotation.z = 0.12;
      tail2.castShadow = true;
      this.chest.add(tail2);
      for (let i = 0; i < 3; i++) {
        const fr = box(0.014, 0.028, 0.016, scarfMat);
        fr.position.set(0.088 + i * 0.02, 0.24, 0.15);
        fr.rotation.z = 0.12;
        this.chest.add(fr);
      }
    }

    // ---- leher + kepala ----
    const neck = cyl(0.05, 0.055, 0.1, skin);
    neck.position.y = 0.52;
    neck.castShadow = true;
    this.chest.add(neck);
    this.head.position.y = 0.68; // pusat kepala ~1,63 m
    this.chest.add(this.head);
    const headMesh = sph(0.13, skin);
    headMesh.scale.set(1, 1.06, 0.98);
    headMesh.castShadow = true;
    outline(headMesh, 1.035);
    this.head.add(headMesh);
    // rahang penuh (bean-head)
    const jaw = sph(0.105, skin);
    jaw.scale.set(1, 0.85, 0.95);
    jaw.position.set(0, -0.03, 0.012);
    this.head.add(jaw);
    // telinga
    for (const sx of [-1, 1]) {
      const ear = sph(0.022, skin, 12, 10);
      ear.scale.set(0.5, 1, 0.8);
      ear.position.set(sx * 0.126, 0, 0);
      this.head.add(ear);
    }
    // mata dot
    this.eyeL = sph(0.0165, inkMat, 14, 12);
    this.eyeL.position.set(-0.048, 0.012, 0.118);
    this.head.add(this.eyeL);
    this.eyeR = sph(0.0165, inkMat, 14, 12);
    this.eyeR.position.set(0.048, 0.012, 0.118);
    this.head.add(this.eyeR);
    // alis tebal miring ke tengah (DI WAJAH, di atas mata)
    for (const sx of [-1, 1]) {
      const brow = box(0.058, 0.014, 0.014, inkMat);
      brow.position.set(sx * 0.048, 0.062, 0.118);
      brow.rotation.z = sx * 0.3;
      this.head.add(brow);
    }
    // mulut senyum (torus busur bawah) + mulut terbuka (lip-sync)
    const smileGeo = new THREE.TorusGeometry(0.034, 0.006, 8, 24, Math.PI * 0.75);
    this.mouthSmile = new THREE.Mesh(smileGeo, mouthMat);
    this.mouthSmile.position.set(0, -0.048, 0.117);
    this.mouthSmile.rotation.z = Math.PI * 1.125;
    this.head.add(this.mouthSmile);
    this.mouthOpen = sph(0.02, mouthMat, 14, 10);
    this.mouthOpen.scale.set(1, 0.6, 0.5);
    this.mouthOpen.position.set(0, -0.05, 0.112);
    this.mouthOpen.visible = false;
    this.head.add(this.mouthOpen);

    // ---- topi / rambut ----
    this.buildHat(outfit, P);

    // ---- lengan ----
    const sleeveLen = outfit.jacketStyle === "tee" ? 0.16 : 0.28;
    const sleeveMat = outfit.jacketStyle === "tee" ? shirtMat : jacketMat;
    this.buildArm(this.shoulderL, -1, sleeveMat, skin, sleeveLen);
    this.buildArm(this.shoulderR, 1, sleeveMat, skin, sleeveLen);
    this.shoulderL.position.set(-0.215, 0.45, 0);
    this.shoulderR.position.set(0.215, 0.45, 0);
    this.chest.add(this.shoulderL, this.shoulderR);

    // ---- kaki ----
    this.buildLeg(this.hipL, pantsMat, bootsMat, outfit);
    this.buildLeg(this.hipR, pantsMat, bootsMat, outfit);
    this.hipL.position.set(-0.095, 0, 0);
    this.hipR.position.set(0.095, 0, 0);
    this.hips.add(this.hipL, this.hipR);

    this.group.traverse((o) => {
      if ((o as THREE.Mesh).isMesh && !o.userData.isOutline) o.castShadow = true;
    });
  }

  private buildHat(outfit: Outfit3D, P: typeof TOMMY3D_PALETTE): void {
    const hat = new THREE.Group();
    hat.position.y = 0.115; // di atas pusat kepala (kepala r 0,13*1,06)
    this.head.add(hat);
    if (outfit.hat === "fedora") {
      const mat = std(outfit.hatColor, 0.9);
      // Profil lathe HARUS bawah->atas (brim -> puncak) supaya normal
      // menghadap keluar; urutan terbalik = topi inside-out (gelap).
      // Puncak dibuat berlekuk (center crease fedora): tengah sedikit
      // lebih rendah dari sisi kubah.
      const pts: THREE.Vector2[] = [
        new THREE.Vector2(0.205, -0.012),
        new THREE.Vector2(0.2, -0.008),
        new THREE.Vector2(0.125, 0.005),
        new THREE.Vector2(0.118, 0.02),
        new THREE.Vector2(0.115, 0.045),
        new THREE.Vector2(0.105, 0.085),
        new THREE.Vector2(0.085, 0.108),
        new THREE.Vector2(0.05, 0.115),
        new THREE.Vector2(0.02, 0.1),
        new THREE.Vector2(0.001, 0.098),
      ];
      const crown = new THREE.Mesh(new THREE.LatheGeometry(pts, 32), mat);
      crown.castShadow = true;
      outline(crown, 1.03);
      hat.add(crown);
      const band = cyl(0.12, 0.121, 0.022, std(outfit.bandColor, 0.9));
      band.position.y = 0.032;
      hat.add(band);
      hat.rotation.x = 0.07; // brim depan sedikit menunduk
    } else if (outfit.hat === "cap") {
      const mat = std(outfit.hatColor, 0.9);
      // Kubah topi duduk RENDAH (rim tepat di atas alis) — posisi dome
      // dihitung dari kepala, BUKAN dari posisi fedora (0,115 terlalu tinggi).
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(0.132, 24, 12, 0, Math.PI * 2, 0, 1.35),
        mat
      );
      dome.position.y = -0.013;
      dome.castShadow = true;
      hat.add(dome);
      // Visor = CINCIN DATAR (annulus sector), bukan dinding cincin:
      // dinding tipis dari depan terbaca sebagai garis hitam di dahi.
      // RingGeometry dirotasi datar (rotation.x -90° + tilt 0,22 ke bawah
      // di depan) sehingga dari depan terbaca sebagai rak topi yang
      // melengkung — permukaan atasnya kena cahaya, bukan garis.
      const visorGeo = new THREE.RingGeometry(0.1, 0.185, 32, 1, -Math.PI / 2 - 0.65, 1.3);
      const visorMat = std(outfit.hatColor, 0.85);
      visorMat.side = THREE.DoubleSide;
      const visor = new THREE.Mesh(visorGeo, visorMat);
      visor.position.set(0, -0.045, 0.01);
      visor.rotation.x = -Math.PI / 2 + 0.22;
      visor.castShadow = true;
      hat.add(visor);
    } else if (outfit.hat === "hair") {
      const hair = new THREE.Mesh(
        new THREE.SphereGeometry(0.132, 24, 12, 0, Math.PI * 2, 0, 1.75),
        std(P.hair, 0.95)
      );
      hair.position.y = 0.005;
      hair.castShadow = true;
      hat.add(hair);
    }
    // hat === "none": tanpa topi/rambut
  }

  private buildArm(
    shoulder: THREE.Group,
    side: -1 | 1,
    sleeveMat: THREE.Material,
    skin: THREE.Material,
    sleeveLen: number
  ): void {
    // lengan atas: lengan baju + kulit (bila lengan pendek)
    const upper = cyl(0.046, 0.042, 0.28, sleeveMat);
    upper.position.y = -0.14;
    shoulder.add(upper);
    if (sleeveLen < 0.28) {
      const skinPart = cyl(0.042, 0.04, 0.28 - sleeveLen, skin);
      skinPart.position.y = -(sleeveLen + (0.28 - sleeveLen) / 2);
      shoulder.add(skinPart);
      const cuff = cyl(0.047, 0.047, 0.015, sleeveMat);
      cuff.position.y = -sleeveLen;
      shoulder.add(cuff);
    }
    const elbow = side === -1 ? this.elbowL : this.elbowR;
    elbow.position.y = -0.28;
    shoulder.add(elbow);
    // lengan bawah (kulit — digulung / kaos)
    const fore = cyl(0.042, 0.038, 0.26, skin);
    fore.position.y = -0.13;
    elbow.add(fore);
    // tangan: telapak + 4 jari + jempol
    const hand = new THREE.Group();
    hand.position.y = -0.28;
    elbow.add(hand);
    const palm = box(0.075, 0.1, 0.035, skin);
    palm.position.y = -0.03;
    hand.add(palm);
    const fingers = side === -1 ? this.fingersL : this.fingersR;
    fingers.position.y = -0.085;
    hand.add(fingers);
    for (let i = 0; i < 4; i++) {
      const f = new THREE.Mesh(new THREE.CapsuleGeometry(0.009, 0.04, 4, 8), skin);
      f.position.set(-0.027 + i * 0.018, -0.02, 0);
      fingers.add(f);
    }
    const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.01, 0.03, 4, 8), skin);
    thumb.position.set(side * -0.045, -0.03, 0.01);
    thumb.rotation.z = side * 0.6;
    hand.add(thumb);
  }

  private buildLeg(
    hip: THREE.Group,
    pantsMat: THREE.Material,
    bootsMat: THREE.Material,
    outfit: Outfit3D
  ): void {
    const thigh = cyl(0.068, 0.058, 0.42, pantsMat);
    thigh.position.y = -0.21;
    hip.add(thigh);
    const knee = hip === this.hipL ? this.kneeL : this.kneeR;
    knee.position.y = -0.42;
    hip.add(knee);
    const shin = cyl(0.058, 0.05, 0.43, pantsMat);
    shin.position.y = -0.215;
    knee.add(shin);
    // pergelangan kaki (pivot sendiri — kaki harus bisa datar saat jalan)
    const ankle = hip === this.hipL ? this.ankleL : this.ankleR;
    ankle.position.y = -0.43;
    knee.add(ankle);
    // boots: kulit (pendek + kilap) atau karet (tinggi, tanpa kilap)
    const bootH = outfit.boots === "rubber" ? 0.18 : 0.09;
    const boot = new THREE.Group();
    boot.position.y = 0;
    ankle.add(boot);
    const bootBox = box(0.115, bootH, 0.27, bootsMat);
    bootBox.position.set(0, bootH / 2 - 0.095, 0.035);
    boot.add(bootBox);
    const toe = sph(0.055, bootsMat, 16, 12);
    toe.scale.set(0.9, 0.7, 1.25);
    toe.position.set(0, -0.055, 0.14);
    boot.add(toe);
    if (outfit.boots === "leather") {
      const shine = sph(0.025, new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.2, transparent: true, opacity: 0.55 }), 10, 8);
      shine.scale.set(1, 0.35, 1.8);
      shine.position.set(0, -0.015, 0.155);
      boot.add(shine);
    }
    outline(bootBox, 1.04);
  }

  /** Terapkan satu pose penuh (semua sendi + wajah). */
  applyPose(p: TommyPose): void {
    this.group.position.set(p.rootX, p.rootY, p.rootZ);
    this.group.rotation.set(0, p.rootYaw, p.rootRoll);
    this.hips.rotation.y = p.hipsYaw;
    this.spine.rotation.x = p.spinePitch;
    this.spine.rotation.z = p.spineRoll;
    const b = 1 + 0.02 * (p.breath - 0.5) * 2;
    this.spine.scale.set(b, 1 + 0.012 * (p.breath - 0.5) * 2, b);
    this.head.rotation.set(p.headPitch, p.headYaw, p.headRoll);
    this.shoulderL.rotation.set(p.shoulderLx, 0, p.shoulderLz);
    this.shoulderR.rotation.set(p.shoulderRx, 0, p.shoulderRz);
    this.elbowL.rotation.x = p.elbowL;
    this.elbowR.rotation.x = p.elbowR;
    this.elbowR.rotation.z = p.wristR;
    this.hipL.rotation.x = p.hipL;
    this.hipR.rotation.x = p.hipR;
    this.kneeL.rotation.x = p.kneeL;
    this.kneeR.rotation.x = p.kneeR;
    this.ankleL.rotation.x = p.ankleL;
    this.ankleR.rotation.x = p.ankleR;
    // kedip: mata mengecil vertikal
    const eyeScaleY = Math.max(0.08, 1 - p.blink);
    this.eyeL.scale.y = eyeScaleY;
    this.eyeR.scale.y = eyeScaleY;
    // mulut: senyum vs terbuka (lip-sync)
    this.mouthSmile.visible = p.talk < 0.45;
    const openScale = 0.25 + p.talk * 1.5;
    this.mouthOpen.visible = p.talk > 0.08;
    this.mouthOpen.scale.set(1 + p.talk * 0.35, openScale, 0.5);
    this.mouthSmile.scale.setScalar(0.7 + p.smile * 0.3);
    this.fingersL.rotation.x = -p.fingersCurl * 0.9;
    this.fingersR.rotation.x = -p.fingersCurl * 0.9;
  }
}
