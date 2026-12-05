// Perpustakaan aset bersama — MATERIAL PBR (katalog siap pakai).
// Dibuat 4 Des 2026 dari paint.ts kanonis (virginia-hall-long): tiap fungsi
// mengembalikan MeshLambertMaterial (twoTone) dengan tekstur kanvas yang benar
// untuk bendanya. ATURAN SKILL: warna datar DILARANG — selalu pakai salah satu
// material di sini (atau tekstur paint.ts langsung) untuk tiap permukaan.
// Semua material di-cache lewat lam() (world/batch.ts) berdasarkan key.
import { lam } from "../world/batch";
import {
  stone, stoneHD, brick, planks, planksHD, beam, beamHD, roof, roofHD,
  grass, grassHD, water, waterNear, waterFar, steelTex, glassFacadeTex,
  blanketTex, basketTex, cobble, cobbleHD, snowHD, plaster, tileTex,
  chainTex, paperTex, mapTex, awningTex, doorTex, windowTex, woodV, strataTex,
} from "./paint";

/** beton: agregat batu kecil + retakan halus (dinding, lantai, menara air) */
export const concreteMat = (key = "concrete") => lam(key, () => ({ map: stoneHD() }));
/** beton kasar (versi 512, untuk permukaan jauh) */
export const concreteRoughMat = (key = "concreteRough") => lam(key, () => ({ map: stone() }));
/** bata merah + nat (dinding, cerobong) */
export const brickMat = (key = "brick") => lam(key, () => ({ map: brick() }));
/** kayu papan HD (lantai, dinding kayu, meja) */
export const woodPlankMat = (key = "woodPlank") => lam(key, () => ({ map: planksHD() }));
/** kayu papan 512 (permukaan jauh) */
export const woodPlankLowMat = (key = "woodPlankLow") => lam(key, () => ({ map: planks() }));
/** balok kayu (struktur, kasau) */
export const woodBeamMat = (key = "woodBeam") => lam(key, () => ({ map: beamHD() }));
export const woodBeamLowMat = (key = "woodBeamLow") => lam(key, () => ({ map: beam() }));
/** kayu vertikal (pagar, dinding tegak) */
export const woodVerticalMat = (key = "woodV") => lam(key, () => ({ map: woodV() }));
/** genteng/atap (col = warna atap; slate=true untuk atap biru-abu) */
export const roofTileMat = (col: string, slate = false) => lam("roofTile" + col, () => ({ map: roofHD(col, slate) }));
export const roofTileLowMat = (col: string) => lam("roofTileLow" + col, () => ({ map: roof(col) }));
/** logam / baja (col = warna dasar; untuk rantai pakai chainMat) */
export const metalMat = (col = "#7a8490", key?: string) => lam(key ?? ("metal" + col), () => ({ map: steelTex(col) }));
/** kaca fasad (jendela gedung, etalase) */
export const glassMat = (key = "glassFacade") => lam(key, () => ({ map: glassFacadeTex() }));
/** kain / selimut / taplak (pola kotak lembut) */
export const clothMat = (key = "cloth") => lam(key, () => ({ map: blanketTex() }));
/** kain anyaman (keranjang, tikar) */
export const basketMat = (key = "basket") => lam(key, () => ({ map: basketTex() }));
/** air (permukaan + riak; near = dekat kamera, far = jauh) */
export const waterMat = (key = "water") => lam(key, () => ({ map: water() }));
export const waterNearMat = (key = "waterNear") => lam(key, () => ({ map: waterNear() }));
export const waterFarMat = (key = "waterFar") => lam(key, () => ({ map: waterFar() }));
/** rumput (tanah berumput) */
export const grassMat = (key = "grass") => lam(key, () => ({ map: grassHD() }));
export const grassLowMat = (key = "grassLow") => lam(key, () => ({ map: grass() }));
/** batu bulat jalan (cobble) */
export const cobbleMat = (key = "cobble") => lam(key, () => ({ map: cobbleHD() }));
export const cobbleLowMat = (key = "cobbleLow") => lam(key, () => ({ map: cobble() }));
/** salju */
export const snowMat = (key = "snow") => lam(key, () => ({ map: snowHD() }));
/** plester dinding (col = warna plester) */
export const plasterMat = (col: string) => lam("plaster" + col, () => ({ map: plaster(col) }));
/** ubin lantai */
export const tileMat = (key = "tile") => lam(key, () => ({ map: tileTex() }));
/** rantai besi */
export const chainMat = (key = "chain") => lam(key, () => ({ map: chainTex() }));
/** kertas (koran, poster, peta) */
export const paperMat = (key = "paper") => lam(key, () => ({ map: paperTex() }));
/** peta */
export const mapMat = (key = "map") => lam(key, () => ({ map: mapTex() }));
/** kain awning / tenda */
export const awningMat = (key = "awning") => lam(key, () => ({ map: awningTex() }));
/** pintu kayu */
export const doorMat = (key = "door") => lam(key, () => ({ map: doorTex() }));
/** jendela (kaca + pantulan langit) */
export const windowMat = (key = "window") => lam(key, () => ({ map: windowTex() }));
/** lapisan batuan / tebing (strata) */
export const strataMat = (key = "strata") => lam(key, () => ({ map: strataTex() }));

/** preset render PBR (skill video-detail-referensi §3): ACES tone mapping, satu
 *  matahari bayangan 4096 + PMREM environment + GTAO, MSAA, FOV 38, cahaya
 *  siang hangat + bayangan lembut. Terapkan di komposisi / Canvas three.js. */
export const RENDER_PRESET = {
  toneMapping: "ACESFilmic",
  sunShadowMapSize: 4096,
  pmremEnvironment: true,
  gtao: true,
  msaa: true,
  fov: 38,
} as const;
