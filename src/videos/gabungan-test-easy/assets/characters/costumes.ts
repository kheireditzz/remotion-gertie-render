// Perpustakaan aset bersama — KARAKTER: kostum sesuai profesi.
// Dibuat 4 Des 2026 atas perintah Kondo ("KARAKTER HARUS PAKEK BAJU YG SESUAI
// PROFESI DAN BAGUS DAN BENTUKNYA DAN WARNA DAN LAIN LAIN CARA MEMEGANG DAN
// LAIN LAIN LENGKAP POKOKNYA OK"). Baju HARUS menunjukkan profesi dalam 1 detik.
// Preset di sini memakai HANYA nilai `hat` yang didukung bodyFront di toon.ts:
// "cap" | "tophat" | "hair" | "cowboy" | "bonnet" | "shako" | "shako_tall" | "beanie".
// CATATAN: bodyFront BELUM punya "hardhat"/"helmet" — helm kuning pekerja untuk
// sementara digambar sebagai cap kuning (WORKER di bawah); kalau mau helm beneran,
// tambahkan dulu case "hardhat" di bodyFront toon.ts, lalu ubah preset ini.
import type { Outfit } from "./toon";
import { SKINS } from "./toon";

/** pekerja: helm kuning + overall hijau (helm = cap kuning sampai bodyFront punya "hardhat") */
export const WORKER: Outfit = { jacket: "#2f6a43", pants: "#3b3f52", boots: "#4a3426", hat: "cap", cap: "#f5c616", skin: SKINS[0] };
/** pejabat / wali kota: topi tinggi + jas biru + selempang merah + kancing emas */
export const MAYOR: Outfit = { jacket: "#2f3a5a", pants: "#2a2a30", boots: "#2a2a30", hat: "tophat", sash: "#c0353a", buttons: "#e8c45a", build: "stout" };
/** ilmuwan / tukang repair: topi coklat + kemeja kotak merah + kumis */
export const SCIENTIST: Outfit = { jacket: "#b03a2e", pattern: "check", pants: "#3b3f52", boots: "#4a3426", hat: "cap", cap: "#6e4b33", moustache: "#4a3020" };
/** dokter: jas putih + rambut rapi */
export const DOCTOR: Outfit = { jacket: "#f4f1ea", pants: "#3b3f52", boots: "#4a3426", hat: "hair", hair: "#3a3a40" };
/** petani: topi jerami (cap kuning) + kemeja kotak */
export const FARMER: Outfit = { jacket: "#7a5a3a", pattern: "check", pants: "#3b3f52", boots: "#5a3b2a", hat: "cap", cap: "#d9a441" };
/** koboi: topi koboi + jaket coklat + kumis */
export const COWBOY: Outfit = { jacket: "#6e4b33", pants: "#3b3f52", boots: "#4a3426", hat: "cowboy", moustache: "#4a3020" };
/** pencuri: topeng + hoodie gelap (field mask/hoodie dari burglar-furniture-easy) */
export const BURGLAR: Outfit = { jacket: "#2a2a30", pants: "#2a2a30", boots: "#2a2a30", hat: "hair", hair: "#2a2a30", mask: true, hoodie: true };
/** polisi: seragam biru + lencana dada (field badge dari burglar-furniture-easy) */
export const POLICE: Outfit = { jacket: "#2f4a6a", pants: "#2a2a30", boots: "#2a2a30", hat: "cap", cap: "#2f4a6a", badge: true };

export const PROFESSIONS = ["worker", "mayor", "scientist", "doctor", "farmer", "cowboy", "burglar", "police"] as const;
export type Profession = (typeof PROFESSIONS)[number];
/** kostum berdasarkan nama profesi (dipakai cast.ts: `outfit: professionOutfit("worker")`).
 *  Varian acak: beri `variant` 0..n untuk ganti warna kulit / kumis. */
export const professionOutfit = (profession: Profession, variant = 0): Outfit => {
  const base: Record<Profession, Outfit> = {
    worker: WORKER, mayor: MAYOR, scientist: SCIENTIST, doctor: DOCTOR,
    farmer: FARMER, cowboy: COWBOY, burglar: BURGLAR, police: POLICE,
  };
  const o: Outfit = { ...base[profession], skin: SKINS[variant % SKINS.length] };
  if (variant % 3 === 1 && !o.moustache) o.moustache = "#4a3020";
  return o;
};
