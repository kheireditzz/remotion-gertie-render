// Perpustakaan aset bersama — KARAKTER: matematika walk cycle.
// Diekstrak 4 Des 2026 dari repo walking-characters-remotion
// (~/workspace/research/walking-characters-remotion/src/components/characters/
// CharacterAnimations.ts + Character.ts) + skill utama bagian "GERAKAN KARAKTER".
// Rumus-rumus ini MURNI (tanpa dependensi three.js) — dipakai cast.ts tiap
// video untuk menggerakkan kaki/lengan/badan. Karakter kita TETAP stickman 2D;
// yang ditransfer hanya MATEMATIKA gerakannya.

/** fase jalan: t = waktu (detik), speed = kecepatan gerak, offset = fase awal karakter */
export const walkPhase = (t: number, speed: number, offset = 0) => t * 4 * speed + offset;
/** ayunan kaki ±15° berlawanan fase, poros di pinggul. Mengembalikan [kakiKiri, kakiKanan] (radian). */
export const legSwing = (phase: number): [number, number] => {
  const a = (15 * Math.PI) / 180;
  return [Math.sin(phase) * a, Math.sin(phase + Math.PI) * a];
};
/** kaki terangkat saat mengayun ke depan (meter, skala karakter ~1,7 m) */
export const footLift = (phase: number) => Math.max(0, Math.sin(phase)) * 0.1;
/** badan naik-turun 2x frekuensi langkah */
export const bodyBob = (phase: number) => Math.sin(phase * 2) * 0.05;
/** badan bergoyang menyamping */
export const bodySway = (phase: number) => Math.sin(phase) * 0.02;
/** lengan ayun BERLAWANAN dengan kaki sisi yang sama (±25°). Mengembalikan [lenganKiri, lenganKanan] (radian). */
export const armSwing = (phase: number): [number, number] => {
  const a = (25 * Math.PI) / 180;
  return [Math.sin(phase + Math.PI) * a, Math.sin(phase) * a];
};
/** kepala bob + angguk sesekali (radian) */
export const headBob = (phase: number, t: number) => Math.sin(phase * 2) * ((2 * Math.PI) / 180) + Math.sin(t * 0.3) * ((5 * Math.PI) / 180);
/** MAJU = LANGKAH x FREKUENSI: kecepatan maju (m/detik) = panjang langkah (m) x frekuensi langkah (langkah/detik).
 *  Kaki bergerak tapi badan tidak maju = BUG treadmill. Badan maju tapi kaki diam = BUG meluncur. */
export const advanceSpeed = (strideLength: number, stepFrequency: number) => strideLength * stepFrequency;
/** posisi pedal sepeda pada sudut engkol `angle` (radian): crank berputar, pedal
 *  TETAP DATAR (world.ts memposisikan pedal dari sini tiap frame).
 *  crank = { x, y, r } dari BIKE (vehicles.ts). Mengembalikan [x, y] pedal. */
export const pedalPosition = (crankX: number, crankY: number, crankR: number, angle: number): [number, number] =>
  [crankX + Math.cos(angle) * crankR, crankY + Math.sin(angle) * crankR];
/** titik kontak naik kendaraan (satuan meter, relatif terhadap kendaraan):
 *  pantat HARUS di sadel, kaki HARUS di pedal, tangan HARUS di stang.
 *  Berdiri mengangkangi kendaraan sambil meluncur = BUG. */
export const RIDE_CONTACTS = {
  saddle: "pantat MENEMPEL sadel (BIKE.saddle)",
  pedals: "kaki DI pedal, mengikuti lingkaran crank (pedalPosition)",
  grips: "tangan DI stang, lengan ke depan menempel (BIKE.grip)",
  push: "mendorong = orang DI SAMPING kendaraan, satu tangan di stang, berjalan",
} as const;
/** pose penunggang kuda (dari skill utama): duduk + pegang kendali + bob */
export const HORSE_RIDE = { seat: "duduk di sadel", hands: "pegang kendali", bob: "badan bob mengikuti langkah kuda" } as const;
