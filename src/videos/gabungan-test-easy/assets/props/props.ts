// Perpustakaan aset bersama — PROP UMUM.
// Diekstrak 4 Des 2026: barrel / cactus / bannerProp dari slow-eddie-easy/
// build.ts (banner = kain gonfalon lukis, bukan pelat Kenney).
// Video lama TIDAK diubah; video BARU import dari sini.
import * as THREE from "three";
import { Batch, V, lam, boxGeo, inTheWay, type BlockedFn } from "../world/batch";
import { ctex } from "../textures/paint";
import { NOINK } from "../textures/ink";

/** a barrel: staved cylinder + iron hoops */
export const barrel = (b: Batch, x: number, z: number, s = 1, blocked: BlockedFn = inTheWay) => {
  if (blocked(x - 0.5 * s, x + 0.5 * s, 0, 1.1 * s, z - 0.5 * s, z + 0.5 * s, true)) return;
  const wood = lam("edBarrel", () => ({ color: "#8a6a44" }));
  const iron = lam("edHoop", () => ({ color: "#3a3a40" }));
  const m = new THREE.Matrix4().makeTranslation(x, 0, z);
  b.add(new THREE.CylinderGeometry(0.34 * s, 0.3 * s, 0.9 * s, 12), wood, m.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0.45 * s, 0)));
  for (const hy of [0.15, 0.75] as const) {
    b.add(new THREE.TorusGeometry(0.335 * s, 0.02 * s, 6, 16).rotateX(Math.PI / 2), iron,
      m.clone().multiply(new THREE.Matrix4().makeTranslation(0, hy * s, 0)));
  }
};
/** a saguaro cactus: trunk + 2 arms (desert dressing, far from the street) */
export const cactus = (b: Batch, x: number, z: number, h: number, blocked: BlockedFn = inTheWay) => {
  if (blocked(x - 0.6, x + 0.6, 0, h, z - 0.6, z + 0.6, true)) return;
  const green = lam("edCactus", () => ({ color: "#4f8a4a" }));
  b.add(new THREE.CylinderGeometry(0.28, 0.32, h, 10), green, new THREE.Matrix4().makeTranslation(x, h / 2, z));
  for (const s of [-1, 1] as const) {
    const ay = h * (0.45 + (s > 0 ? 0.1 : 0));
    b.add(new THREE.CylinderGeometry(0.16, 0.16, 0.8, 8), green, new THREE.Matrix4().makeTranslation(x + s * 0.55, ay, z));
    b.add(new THREE.CylinderGeometry(0.16, 0.16, 0.7, 8).rotateZ(Math.PI / 2), green, new THREE.Matrix4().makeTranslation(x + s * 0.28, ay - 0.4, z));
  }
  b.add(new THREE.SphereGeometry(0.28, 10, 6), green, new THREE.Matrix4().makeTranslation(x, h, z));
};

// ---------------- painted cloth banner (MAT round 3) ----------------
// The Kenney banner is one flat face of the saturated colour atlas: in golden light it kept a uniform, hot red and
// read as pasted on. Ours is a hanging cloth with real folds (smooth normals, so the two-tone light rolls across
// them), a swallow-tail hem, a muted crimson (sat ~-25 %) with an ochre border and a diamond like the tower flags.
export const BANNER_COL: Record<string, string> = { "banner-red": "#b8553a", "banner-green": "#4f8a5a" }; // warm red: no purple in shade
export const FOLD = 0.27, CLOTH_W = 1.1, CLOTH_H = 2.6; // fold period across the cloth, cloth size (m)
export const bannerTex = (col: string) => ctex("bannerHD" + col, 256, 700, (g) => {
  const W = 256, H = 700, base = new THREE.Color(col);
  const gr = g.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, "#" + base.clone().offsetHSL(0, 0, 0.04).getHexString()); gr.addColorStop(1, "#" + base.clone().offsetHSL(0, 0, -0.06).getHexString());
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  for (let x = 0; x < W; x++) { // painted fold shading, in phase with the geometry folds
    const s = Math.sin((x / W) * (CLOTH_W / FOLD) * Math.PI * 2);
    g.fillStyle = s > 0 ? `rgba(255,235,215,${0.1 * s})` : `rgba(60,15,15,${-0.12 * s})`; g.fillRect(x, 0, 1, H);
  }
  g.fillStyle = "#" + base.clone().offsetHSL(0, -0.05, -0.12).getHexString(); g.fillRect(0, 0, W, 54); // top hem
  g.strokeStyle = "#d1aa5c"; g.lineWidth = 9; g.strokeRect(20, 66, W - 40, H - 86);                 // ochre border
  g.strokeStyle = "rgba(60,30,20,0.45)"; g.lineWidth = 2; g.strokeRect(14, 60, W - 28, H - 74); g.strokeRect(26, 72, W - 52, H - 98);
  g.fillStyle = "#d1aa5c"; g.fillRect(0, 46, W, 8);
  const cx = W / 2, cy = 250; // emblem: diamond (the tower flags' motif) on a light disc
  g.fillStyle = "#efe2c2"; g.beginPath(); g.arc(cx, cy, 62, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "rgba(60,30,20,0.55)"; g.lineWidth = 3; g.stroke();
  g.fillStyle = "#d1aa5c"; g.beginPath(); g.moveTo(cx, cy - 46); g.lineTo(cx + 34, cy); g.lineTo(cx, cy + 46); g.lineTo(cx - 34, cy); g.closePath(); g.fill();
  g.strokeStyle = "rgba(60,30,20,0.6)"; g.lineWidth = 2.5; g.stroke();
});
const bannerGeoCache = new Map<string, THREE.BufferGeometry>();
export const bannerGeo = () => {
  let geo = bannerGeoCache.get("banner");
  if (!geo) {
    const w = CLOTH_W, hh = CLOTH_H, notch = 0.42;
    geo = new THREE.PlaneGeometry(w, hh, 16, 20).translate(0, -hh / 2, 0); // top edge at y = 0
    const p = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), t = -y / hh; // 0 top .. 1 bottom
      p.setY(i, y + notch * (1 - Math.abs(x) / (w / 2)) * t * t);                              // swallow-tail hem
      p.setZ(i, (0.025 + 0.055 * t) * Math.sin((x / FOLD) * Math.PI * 2 + 0.6) + 0.04 * t * t); // folds deepen downwards
    }
    geo.computeVertexNormals();
    bannerGeoCache.set("banner", geo);
  }
  return geo;
};
/** gonfalon on a pole where the Kenney banner plate stood: its plate hung 0.4 x scale beside the placement point,
 *  facing local +-x, so the pole goes there (same framing) and the cloth faces that way */
export const bannerProp = (b: Batch, name: string, x0: number, y: number, z0: number, h: number, yaw0: number, blocked: BlockedFn = inTheWay) => {
  const off = 0.4 * (h / 0.84), x = x0 + Math.cos(yaw0) * off, z = z0 - Math.sin(yaw0) * off, yaw = yaw0 + Math.PI / 2;
  if (blocked(x - 0.7, x + 0.7, y, y + h, z - 0.7, z + 0.7, true)) return;
  const col = BANNER_COL[name] ?? "#b4524b";
  const M = (px: number, py: number, pz: number) => new THREE.Matrix4().makeRotationY(yaw).setPosition(x, y, z).multiply(new THREE.Matrix4().makeTranslation(px, py, pz));
  const pole = lam("bannerPole", () => ({ color: "#6e4b33" })), gold = lam("bannerGold", () => ({ color: "#c9a24e" }));
  b.add(new THREE.CylinderGeometry(0.045, 0.06, h, 10).translate(0, h / 2, 0), pole, M(0, 0, 0));
  b.add(new THREE.SphereGeometry(0.1, 14, 10), gold, M(0, h + 0.06, 0));
  b.add(new THREE.CylinderGeometry(0.03, 0.03, CLOTH_W + 0.2, 8).rotateZ(Math.PI / 2), pole, M(0, h - 0.18, 0.06));
  for (const s of [-1, 1]) b.add(new THREE.SphereGeometry(0.045, 10, 8), gold, M(s * (CLOTH_W / 2 + 0.12), h - 0.18, 0.06));
  b.add(bannerGeo(), lam("bannerHD" + col, () => ({ map: bannerTex(col), side: THREE.DoubleSide })), M(0, h - 0.2, 0.1));
};

// ---------------- papan WANTED + meja telepon + batu + koin + koran ----------------

/** tekstur poster WANTED: kertas tua bertekstur (noda + bintik + tepi gelap),
 *  judul WANTED + siluet koboi + "SLOW EDDIE / THE FASTEST GUN IN THE WEST /
 *  $500 REWARD" — terbaca dalam 1 detik. (Teks spesifik Eddie: untuk video
 *  lain, salin pola ini dengan teks sendiri.) */
export const wantedTex = () => ctex("wantedEddie", 512, 640, (g, r) => {
  g.fillStyle = "#efe2c2"; g.fillRect(0, 0, 512, 640);
  for (let i = 0; i < 22; i++) {
    g.fillStyle = `rgba(150,110,60,${0.05 + r() * 0.08})`;
    g.beginPath(); g.ellipse(r() * 512, r() * 640, 20 + r() * 60, 14 + r() * 40, r() * 3, 0, Math.PI * 2); g.fill();
  }
  for (let i = 0; i < 500; i++) {
    g.fillStyle = r() < 0.5 ? "rgba(120,85,40,0.10)" : "rgba(255,245,220,0.12)";
    g.fillRect(r() * 512, r() * 640, 1 + r() * 2, 1 + r() * 2);
  }
  g.strokeStyle = "rgba(120,85,40,0.35)"; g.lineWidth = 14; g.strokeRect(7, 7, 498, 626);
  g.strokeStyle = "#5a3b2a"; g.lineWidth = 8; g.strokeRect(14, 14, 484, 612);
  g.fillStyle = "#2a2a30"; g.textAlign = "center";
  g.font = "900 64px Georgia, serif"; g.fillText("WANTED", 256, 104);
  g.fillRect(70, 126, 372, 4);
  // portrait: a round-headed cowboy silhouette (hat + head, no face detail)
  g.fillStyle = "#2a2a30";
  g.beginPath(); g.arc(256, 250, 62, 0, Math.PI * 2); g.fill();
  g.fillRect(176, 196, 160, 14); // hat brim
  g.fillRect(206, 150, 100, 52); // hat crown
  g.font = "900 44px Georgia, serif"; g.fillText("SLOW EDDIE", 256, 390);
  g.font = "700 32px Georgia, serif"; g.fillText("THE FASTEST GUN", 256, 448);
  g.fillText("IN THE WEST", 256, 492);
  g.font = "900 44px Georgia, serif"; g.fillText("$500 REWARD", 256, 576);
});

/** the WANTED board: posts + the poster, facing the street (+z) */
export const wantedBoardGroup = (): THREE.Group => {
  const g = new THREE.Group();
  const panel = new THREE.Mesh(new THREE.BoxGeometry(2.0, 2.5, 0.1),
    new THREE.MeshLambertMaterial({ map: wantedTex() }));
  panel.position.set(0, 1.9, 0); panel.castShadow = true; g.add(panel);
  const postM = lam("edWantedPost", () => ({ color: "#5a3b2a" }));
  for (const s of [-1, 1] as const) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.0, 0.14), postM);
    post.position.set(s * 0.9, 1.0, -0.05); g.add(post);
  }
  const roof = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.08, 0.5), postM);
  roof.position.set(0, 3.2, 0); roof.rotation.x = 0.15; g.add(roof);
  return g;
};

/** a small porch side table (meja kayu 4 kaki) */
export const phoneTableGroup = (): THREE.Group => {
  const g = new THREE.Group();
  const wood = lam("edPhoneTable", () => ({ color: "#6e4b33" }));
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.08, 0.8), wood);
  top.position.set(0, 0.78, 0); top.castShadow = true; g.add(top);
  for (const [lx, lz] of [[-0.5, -0.3], [0.5, -0.3], [-0.5, 0.3], [0.5, 0.3]] as const) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.78, 0.08), wood);
    leg.position.set(lx, 0.39, lz); g.add(leg);
  }
  g.traverse((o) => o.layers.set(NOINK));
  return g;
};

/** a desert boulder: squashed sphere, warm brown-grey rock */
export const boulder = (b: Batch, x: number, z: number, s: number, mat?: THREE.Material) => {
  const m = mat ?? lam("edBoulder", () => ({ color: "#8a6a58" }));
  b.add(new THREE.SphereGeometry(1, 9, 7), m,
    new THREE.Matrix4().compose(V(x, s * 0.22, z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), x * 0.7 + z), V(s, s * 0.62, s * (0.8 + (x % 3) * 0.1))));
};

/** the newspaper: masthead + headline + train sketch + columns — READABLE in 1 s
 *  (skill: prop kunci WAJIB terbaca). "The Red Mesa Herald / THE CLICKETY-CLACK LINE!" */
export const newsTex = () => ctex("newsHerald", 512, 700, (g) => {
  g.fillStyle = "#efe8d2"; g.fillRect(0, 0, 512, 700);
  g.fillStyle = "#1a1a1a"; g.textAlign = "center";
  g.font = "bold 44px Georgia, serif"; g.fillText("The Red Mesa Herald", 256, 58);
  g.fillRect(24, 74, 464, 3);
  g.font = "bold 64px Georgia, serif"; g.fillText("THE CLICKETY-", 256, 150); g.fillText("CLACK LINE!", 256, 220);
  g.fillRect(24, 240, 464, 2);
  // train sketch: boiler + chimney + cab + wheels
  g.strokeStyle = "#1a1a1a"; g.lineWidth = 4;
  g.strokeRect(90, 300, 220, 60); // boiler
  g.strokeRect(310, 300, 70, 80); // cab
  g.beginPath(); g.moveTo(110, 300); g.lineTo(110, 260); g.lineTo(140, 260); g.lineTo(140, 300); g.stroke(); // chimney
  for (const wx of [130, 210, 290, 350]) { g.beginPath(); g.arc(wx, 400, 26, 0, Math.PI * 2); g.stroke(); }
  g.beginPath(); g.moveTo(60, 430); g.lineTo(452, 430); g.stroke(); // rail line
  g.fillRect(24, 452, 464, 2);
  g.fillStyle = "#3a3a3a"; // columns of body text
  for (let c = 0; c < 2; c++) for (let y = 0; y < 9; y++) g.fillRect(28 + c * 240, 478 + y * 22, 210 - (y % 3) * 22, 5);
  g.font = "bold 30px Georgia, serif"; g.fillStyle = "#1a1a1a";
  g.fillText("Price: Two Cents", 256, 688);
});

/** the gold coin — flat cylinder, edge-on readable */
export const coinGroup = (): THREE.Group => {
  const g = new THREE.Group();
  const gold = lam("coinGold", () => ({ color: "#e8c33a" }));
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.015, 20), gold);
  g.add(m);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.008, 6, 20).rotateX(Math.PI / 2), lam("coinRim", () => ({ color: "#b89a2a" })));
  g.add(rim);
  return g;
};

/** the newspaper, readable headline — held up by a character */
export const newspaperGroup = (): THREE.Group => {
  const g = new THREE.Group();
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 1.28),
    lam("newsPaper", () => ({ map: newsTex(), side: THREE.DoubleSide })));
  g.add(m);
  return g;
};
