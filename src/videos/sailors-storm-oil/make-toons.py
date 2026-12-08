#!/usr/bin/env python3
"""Build toon-franklin.ts + toon-kapten.ts from drain toon-hartono.ts.

Franklin: mantel cokelat panjang + rompi krem + rambut putih panjang
tergerai sebahu (foto 04 — BUKAN kuncir). Kapten: topi kapten + mantel
biru laut + syal putih. Keduanya kartu 2.98D v2 (600x1000, sol y=975).
Pola: salin toon-hartono.ts utuh (Pen + bodyFront/Side/Back + apply298
sama), tambah cabang topi "hair-long"/"captain" + opsi mantel "coat".
"""
import re, sys

SRC = "/home/hatch/workspace/remotion-cartoon/src/videos/drain-part-1/toon-hartono.ts"
DST_DIR = "/home/hatch/workspace/remotion-cartoon/src/videos/sailors-storm-oil"

def base():
    with open(SRC, encoding="utf-8") as f:
        return f.read()

HEADER_FRANKLIN = """// BENJAMIN FRANKLIN — ilmuwan/diplomat, tokoh pendukung Video 108
// "WHY SAILORS CARRIED STORM OIL" (True Toon Tales).
// Dibuat 9 Des 2026 (agen build Video 108). Vendored dari toon-hartono.ts
// (Drain Part 1) — sistem yang SAMA: 2.98D v2 (apply298 + bayangan umber
// hangat), rim inner-only, satu outline gelap bersih (D1–D6).
// Yang BARU di file ini: rambut putih PANJANG tergerai sebahu
// ("hair-long", foto 04 — dahi lebar botak di depan, BUKAN kuncir),
// mantel cokelat panjang ("coat": rok mantel ke lutut), rompi krem +
// cravat putih (cabang "scarf" putih), kancing bundar besar.
// Franklin TIDAK bicara — hanya mengamati (S2) + menuang sendok (S4).
"""
HEADER_KAPTEN = """// KAPTEN KAPAL — tokoh pendukung Video 108 "WHY SAILORS CARRIED STORM OIL"
// (True Toon Tales). Dibuat 9 Des 2026 (agen build Video 108). Vendored
// dari toon-hartono.ts (Drain Part 1) — sistem yang SAMA: 2.98D v2
// (apply298 + bayangan umber hangat), rim inner-only, satu outline gelap
// bersih (D1–D6).
// Yang BARU di file ini: topi kapten ("captain" — mahkota putih + pita
// emas + visor hitam), mantel biru laut panjang ("coat"), syal putih
// (cabang "scarf" putih), kancing emas.
// Kapten TIDAK bicara — memberi perintah S5 (menunjuk ke laut).
"""

OUTFIT_FRANKLIN = """// BENJAMIN FRANKLIN — pria ~51 th, 1757. Mantel cokelat panjang + rompi
// krem + cravat putih + rambut putih panjang tergerai sebahu (foto 04,
// potret Duplessis 1778). Wajah bulat berisi, bijak. Kulit #f2c69c.
export const FRANKLIN_MAIN: Outfit = {
  jacket: "#7a5a3a", pants: "#3a3630", boots: "#4a2f22",
  hat: "hair-long", hair: "#e8e4dc", skin: "#f2c69c",
  shirt: "#f7f2e8", scarf: "#f5f0e6", buttons: "#6a4a2a",
  coat: true,
};"""
OUTFIT_KAPTEN = """// KAPTEN KAPAL — pria ~40-an, 1757. Topi kapten putih + mantel biru laut
// panjang + syal putih + kancing emas. Kulit #FFE0BD (sama Tommy/Raka).
export const KAPTEN_MAIN: Outfit = {
  jacket: "#1f3a5f", pants: "#2a2a30", boots: "#2a2018",
  hat: "captain", cap: "#f2ede4", skin: "#FFE0BD",
  shirt: "#f7f2e8", scarf: "#f5f0e6", buttons: "#c9a227",
  coat: true,
};"""

DEF_FRANKLIN = """/** Registry Benjamin Franklin — pola TOMMY_DEF/RAKA_DEF (id tidak dikenal = throw). */
export const FRANKLIN_DEF = {
  id: "franklin", name: "Benjamin Franklin", body: "#7a5a3a", legs: "#3a3630", shoes: "#4a2f22",
  skin: "#f2c69c", hat: "hair-long" as const, hatColor: "#e8e4dc",
  brow: "#e8e4dc", browThick: 0.04, buttons: "#6a4a2a", pocket: "#f7f2e8", scale: 1.0,
  outfit: FRANKLIN_MAIN,
};"""
DEF_KAPTEN = """/** Registry Kapten — pola TOMMY_DEF/RAKA_DEF (id tidak dikenal = throw). */
export const KAPTEN_DEF = {
  id: "kapten", name: "Kapten", body: "#1f3a5f", legs: "#2a2a30", shoes: "#2a2018",
  skin: "#FFE0BD", hat: "captain" as const, hatColor: "#f2ede4",
  brow: "#241a12", browThick: 0.04, buttons: "#c9a227", pocket: "#f7f2e8", scale: 1.0,
  outfit: KAPTEN_MAIN,
};"""

FN_FRANKLIN = 'export const franklin = (extra: Partial<Outfit> = {}): Outfit => ({ ...FRANKLIN_MAIN, ...extra });'
FN_KAPTEN = 'export const kapten = (extra: Partial<Outfit> = {}): Outfit => ({ ...KAPTEN_MAIN, ...extra });'

# ---- potongan baru: cabang topi + mantel ----
HAIRLONG_HATBEHIND = '''  if (o.hat === "hair-long") {
    // RAMBUT PANJANG PUTIH (FRANKLIN, foto 04): massa rambut di BELAKANG
    // kepala, menjuntai ke bahu; digambar SEBELUM kepala (kepala menutup
    // tengahnya, sisi kiri-kanan menjuntai di samping wajah). Samping:
    // massa bergeser ke belakang kepala.
    const col = o.hair ?? "#e8e4dc";
    const pts = ellPts(cx + (side ? -0.10 * W : 0), hc + 0.30 * HH, 0.58 * W, 0.52 * HH, 0, 360);
    p.shadedFill(pts, col, mul(col, SH_FELT), light, 0.58 * W, 0.35);
    p.poly(pts, null, ow * 0.85);
    return;
  }
'''

HAIRLONG_CAPTAIN_HATON = '''  } else if (o.hat === "hair-long") {
    // RAMBUT PANJANG PUTIH (FRANKLIN, foto 04): tergerai sebahu, dahi
    // lebar botak di depan (hairline TINGGI, cut crown+0,10*HH), gelombang
    // lembut, ujung rambut di samping wajah (massa belakang sudah digambar
    // hatBehind). Samping: jambul belakang menjuntai ke bahu.
    const cut = crown + 0.10 * HH;
    const keep = (x: number, y: number) => y < cut;
    const n = hp.length, startIdx = Math.max(0, hp.findIndex(([x, y], i) => keep(x, y) && !keep(hp[(i + n - 1) % n][0], hp[(i + n - 1) % n][1])));
    const arc = [...hp.slice(startIdx), ...hp.slice(0, startIdx)].filter(([x, y]) => keep(x, y))
      .map(([x, y]) => [cx + (x - cx) * 1.02, hc + (y - hc) * 1.02] as P2);
    if (arc.length >= 3) {
      const [x0, y0] = arc[arc.length - 1], [x1, y1] = arc[0];
      const hl: P2[] = [
        [x0, y0 + 2 * u],
        [cx + 0.30 * W, cut + 6 * u],
        [cx + 0.12 * W, cut + 1 * u],
        [cx - 0.10 * W, cut - 2 * u],
        [cx - 0.28 * W, cut + 2 * u],
        [x1, y1 + 2 * u],
      ];
      for (let i = 0; i < hl.length - 1; i++) {
        const a = hl[i], b = hl[i + 1];
        arc.push(...curve(a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], b, 4).slice(1));
      }
      const col = o.hair ?? "#e8e4dc";
      p.shadedFill(arc, col, mul(col, SH_FELT), light, H.a, 0.35);
      p.poly(arc, null, ow);
      const s = side ? -1 : facing || 1;
      p.clip(arc, () => {
        p.stroke(curve([cx - s * 18 * u, crown + 0.08 * HH], [cx, crown + 0.07 * HH], [cx + s * 16 * u, cut + 1 * u]), 1.3 * u, shade(col, 0.7));
        p.stroke(curve([cx - s * 10 * u, crown + 0.13 * HH], [cx + s * 6 * u, crown + 0.11 * HH], [cx + s * 20 * u, cut + 3 * u]), 1.3 * u, shade(col, 0.7));
      });
      if (side) {
        // samping: jambul belakang menjuntai ke bahu (di belakang kepala)
        const lock: P2[] = [
          [cx - 0.42 * W, crown + 0.10 * HH], [cx - 0.30 * W, crown + 0.05 * HH],
          [cx - 0.28 * W, hc + 0.55 * HH], [cx - 0.42 * W, hc + 0.62 * HH],
          [cx - 0.52 * W, hc + 0.30 * HH],
        ];
        p.shadedFill(lock, col, mul(col, SH_FELT), light, 0.3 * W, 0.35);
        p.poly(lock, null, 2.5 * u);
      }
    }
  } else if (o.hat === "captain") {
    // TOPI KAPTEN: mahkota putih + pita emas + visor hitam mengkilap.
    // Pola fedora (kubah + pita + brim), warna kapten.
    const yb = crown + 0.18 * HH, ht = 0.40 * HH, wb = 0.30 * W, wt = 0.24 * W;
    const col = o.cap ?? "#f2ede4";
    const brass = o.buttons ?? "#c9a227";
    const deg = (a * 180) / Math.PI;
    const dome = R([...sag(yb, wb).reverse(), [cx - wt, yb - ht], [cx + wt, yb - ht]]);
    p.shadedFill(dome, col, mul(col, SH_FELT), light, wt, 0.4);
    p.clip(dome, () => p.band(R([[cx - wt - 4 * u, yb - 0.10 * HH], [cx + wt + 4 * u, yb - 0.10 * HH]]), brass, 0.09 * HH, 0.8 * u));
    p.poly(dome, null, 2.5 * u);
    if (side) {
      const [bx, by] = R([[cx + 10 * u, yb + 1 * u]])[0];
      p.ell(bx, by, 0.58 * W, 0.05 * HH, "#1a1a1a", 2 * u, 0, 360, deg - 8);
    } else {
      const s = facing || (rnd(seed, 21) < 0.5 ? -1 : 1), [px, py] = R([[cx + s * 4 * u, yb - 7 * u]])[0];
      p.ell(px, py, 32 * u, 0.12 * HH, "#1a1a1a", 2 * u, 0, 180, deg);
      // lencana emas kecil di dahi topi
      const [bx, by] = R([[cx, yb - 0.28 * ht]])[0];
      p.ell(bx, by, 6 * u, 5 * u, brass, 2 * u, 0, 360, deg);
    }
'''

COAT_FRONT = '''    if (o.coat) {
      // MANTEL PANJANG (FRANKLIN/KAPTEN): rok mantel dari pinggang ke
      // lutut — menutupi paha, betis + bot tetap terlihat. Digambar di
      // atas kaki (kaki digambar duluan) dan di bawah lengan depan.
      const skirtTop = torsoBot - 0.12 * HH, skirtBot = sole - 0.52 * HH;
      const sk: P2[] = [
        [tcx - 0.82 * T.a, skirtTop], [tcx + 0.82 * T.a, skirtTop],
        [tcx + 1.04 * T.a, skirtBot], [tcx - 1.04 * T.a, skirtBot],
      ];
      p.gradFill(sk, o.jacket, jacketShadow(o), light);
      p.clip(sk, () => {
        p.stroke([[tcx, skirtTop + 0.04 * HH], [tcx, skirtBot - 0.02 * HH]], 1.8 * u, mix(o.jacket, INK, 0.35));
        for (let i = 0; i < 2; i++) {
          const y = skirtTop + (0.30 + i * 0.32) * (skirtBot - skirtTop);
          p.dot(tcx + 2 * u * facing, y, 2.2 * u, INK);
          p.dot(tcx + 2 * u * facing, y, 1.6 * u, o.buttons ?? shade(o.jacket, 0.7));
        }
      });
      p.rimLight(sk, light, 2.2 * u, ow, thick, o.jacket);
      p.inkRing(sk, ow, thick);
    }
'''

COAT_SIDE = '''  if (o.coat) {
    // mantel panjang dari samping: rok mantel ke lutut + belahan tengah
    const skirtTop = torsoBot - 0.12 * HH, skirtBot = sole - 0.52 * HH;
    const sk: P2[] = [
      [tcx - 0.85 * T.a, skirtTop], [tcx + 0.9 * T.a, skirtTop],
      [tcx + 1.05 * T.a, skirtBot], [tcx - 0.95 * T.a, skirtBot],
    ];
    p.gradFill(sk, o.jacket, jacketShadow(o), light);
    p.clip(sk, () => {
      p.stroke([[tcx + 0.1 * T.a, skirtTop + 0.04 * HH], [tcx + 0.15 * T.a, skirtBot - 0.02 * HH]], 1.8 * u, mix(o.jacket, INK, 0.35));
    });
    p.rimLight(sk, light, 2.2 * u, ow, thick, o.jacket);
    p.inkRing(sk, ow, thick);
  }
'''

COAT_BACK = '''  if (o.coat) {
    // mantel panjang dari belakang: rok mantel + jahitan tengah
    const skirtTop = torsoBot - 0.12 * HH, skirtBot = sole - 0.52 * HH;
    const sk: P2[] = [
      [tcx - 0.82 * T.a, skirtTop], [tcx + 0.82 * T.a, skirtTop],
      [tcx + 1.04 * T.a, skirtBot], [tcx - 1.04 * T.a, skirtBot],
    ];
    p.gradFill(sk, o.jacket, jacketShadow(o), light);
    p.clip(sk, () => {
      p.stroke([[tcx, skirtTop + 0.04 * HH], [tcx, skirtBot - 0.02 * HH]], 1.8 * u, mix(o.jacket, INK, 0.35));
    });
    p.rimLight(sk, light, 2.2 * u, ow, thick, o.jacket);
    p.inkRing(sk, ow, thick);
  }
'''

HAIRLONG_BACK_PANEL = '''    if (o.hat === "hair-long") {
      // rambut panjang dari belakang: menjuntai dari belakang kepala ke
      // bahu (di atas mantel) — tanpa inkRing penuh (garis atas melintasi
      // kepala akan terbaca belahan palsu); tepi samping digaris INK.
      const col2 = hairCol;
      const hp2 = rrect(300 - 0.44 * W, hc + 0.10 * HH, 300 + 0.44 * W, chin + 0.72 * HH, 0.18 * W);
      p.gradFill(hp2, col2, mul(col2, SH_FELT), light);
      p.clip(hp2, () => {
        p.stroke(curve([300 - 0.2 * W, hc + 0.3 * HH], [300, hc + 0.35 * HH], [300 + 0.15 * W, chin + 0.4 * HH]), 2.5 * u, shade(col2, 0.7));
        p.stroke(curve([300 + 0.2 * W, hc + 0.35 * HH], [300 + 0.05 * W, hc + 0.4 * HH], [300 - 0.1 * W, chin + 0.5 * HH]), 2.5 * u, shade(col2, 0.7));
      });
      p.stroke([[300 - 0.44 * W, hc + 0.12 * HH], [300 - 0.44 * W, chin + 0.68 * HH]], 2.5 * u, INK);
      p.stroke([[300 + 0.44 * W, hc + 0.12 * HH], [300 + 0.44 * W, chin + 0.68 * HH]], 2.5 * u, INK);
    }
'''

CAPTAIN_BACK = '''  if (o.hat === "captain") {
    // topi kapten dari belakang: kubah putih + pita emas + visor hitam
    const yb = crown + 0.18 * HH, ht = 0.40 * HH, wt = 0.30 * W;
    const col = o.cap ?? "#f2ede4";
    const brass = o.buttons ?? "#c9a227";
    const domePts = ellPts(300, yb, wt, ht, 180, 360);
    p.shadedFill(domePts, col, mul(col, SH_FELT), light, wt, 0.4);
    p.clip(domePts, () => p.band([[300 - wt - 4 * u, yb - 0.10 * HH], [300 + wt + 4 * u, yb - 0.10 * HH]], brass, 0.09 * HH, 0.8 * u));
    p.poly(domePts, null, 2.5 * u);
    p.ell(300, yb + 1 * u, 0.58 * W, 0.05 * HH, "#1a1a1a", 2 * u, 0, 360, 0);
  }
'''

def transform(src: str, who: str) -> str:
    s = src
    # 1. header (baris 1..13, sampai sebelum "// Our own flat 2D")
    marker = "// Our own flat 2D cartoon cast"
    idx = s.index(marker)
    header = HEADER_FRANKLIN if who == "franklin" else HEADER_KAPTEN
    s = header + s[idx:]
    # 2. Outfit type: tambah coat
    old = "  batik?: string; sandals?: boolean; moustacheThin?: boolean;\n};"
    assert old in s, "Outfit type anchor hilang"
    s = s.replace(old, "  batik?: string; sandals?: boolean; moustacheThin?: boolean;\n  /** mantel panjang: rok mantel dari pinggang ke lutut (Franklin/Kapten) */\n  coat?: boolean;\n};", 1)
    # 3. outfit + def + fn
    pat_outfit = re.compile(r"// PAK HARTONO — KEPALA LINGKUNGAN.*?export const HARTONO_MAIN: Outfit = \{.*?\n\};", re.DOTALL)
    assert pat_outfit.search(s), "blok HARTONO_MAIN hilang"
    s = pat_outfit.sub(OUTFIT_FRANKLIN if who == "franklin" else OUTFIT_KAPTEN, s, count=1)
    pat_def = re.compile(r"/\*\* Registry Pak Hartono.*?export const HARTONO_DEF = \{.*?\n\};", re.DOTALL)
    assert pat_def.search(s), "blok HARTONO_DEF hilang"
    s = pat_def.sub(DEF_FRANKLIN if who == "franklin" else DEF_KAPTEN, s, count=1)
    old_fn = 'export const hartono = (extra: Partial<Outfit> = {}): Outfit => ({ ...HARTONO_MAIN, ...extra });'
    assert old_fn in s, "fn hartono hilang"
    s = s.replace(old_fn, FN_FRANKLIN if who == "franklin" else FN_KAPTEN, 1)
    # 4. hatBehind: hair-long
    old_hb = '  if (o.hat !== "bonnet") return;\n'
    assert old_hb in s, "hatBehind anchor hilang"
    s = s.replace(old_hb, HAIRLONG_HATBEHIND + old_hb, 1)
    # 5. hatOn: cabang hair-long + captain sebelum bowler
    old_bowler = '  } else if (o.hat === "bowler") {'
    assert old_bowler in s, "hatOn bowler anchor hilang"
    s = s.replace(old_bowler, HAIRLONG_CAPTAIN_HATON + old_bowler, 1)
    # 6. capHat + brim (3x capHat, 2x brim)
    old_cap = 'const capHat = o.hat === "cap" || o.hat === "peaked" || o.hat === "pickelhaube" || o.hat === "fedora";'
    assert s.count(old_cap) == 3, f"capHat count {s.count(old_cap)} != 3"
    s = s.replace(old_cap, 'const capHat = o.hat === "cap" || o.hat === "peaked" || o.hat === "pickelhaube" || o.hat === "fedora" || o.hat === "captain";')
    old_brim = 'const brim = !!o.hat && o.hat !== "hair" && o.hat !== "hair-short" && o.hat !== "bonnet" && !capHat;'
    assert s.count(old_brim) == 2, f"brim count {s.count(old_brim)} != 2"
    s = s.replace(old_brim, 'const brim = !!o.hat && o.hat !== "hair" && o.hat !== "hair-short" && o.hat !== "hair-long" && o.hat !== "bonnet" && !capHat;')
    # 7. coat skirt — bodyFront (sebelum "if (o.sash) { const s = facing")
    old_sash = '    if (o.sash) { const s = facing || 1;'
    assert s.count(old_sash) == 1, f"sash anchor count {s.count(old_sash)}"
    s = s.replace(old_sash, COAT_FRONT + old_sash, 1)
    # 8. coat skirt — bodySide (sebelum "if (rifle) {" setelah inkRing tp)
    old_rifle = '  p.rimLight(tp, light, 2.2 * u, ow, thick, o.jacket);\n  p.inkRing(tp, ow, thick);\n  if (rifle) {'
    assert s.count(old_rifle) == 1, f"side rifle anchor count {s.count(old_rifle)}"
    s = s.replace(old_rifle, '  p.rimLight(tp, light, 2.2 * u, ow, thick, o.jacket);\n  p.inkRing(tp, ow, thick);\n' + COAT_SIDE + '  if (rifle) {', 1)
    # 9. coat skirt — bodyBack (setelah drawTorsoBack(tp) else)
    old_back = '  } else {\n    drawTorsoBack(tp);\n  }\n'
    assert s.count(old_back) == 1, f"back anchor count {s.count(old_back)}"
    s = s.replace(old_back, old_back + COAT_BACK, 1)
    # 10. bodyBack hair-long panel (setelah stroke lengkung kedua)
    old_stroke = '    p.stroke(curve([300 - 0.4 * H.a, crown + 0.55 * HH], [300 + 0.05 * H.a, hc + 0.1 * HH], [300 + 0.45 * H.a, hc + 0.40 * HH]), 3 * u, shade(hairCol, 0.7));\n'
    assert s.count(old_stroke) == 1, f"back stroke anchor count {s.count(old_stroke)}"
    s = s.replace(old_stroke, old_stroke + HAIRLONG_BACK_PANEL, 1)
    # 11. bodyBack captain (setelah ell fedora belakang)
    old_fed = '    p.ell(300, yb + 1 * u, 0.58 * W, 0.05 * HH, shade(col, 0.92), 2 * u, 0, 360, 0);\n  }\n'
    assert s.count(old_fed) == 1, f"back fedora anchor count {s.count(old_fed)}"
    s = s.replace(old_fed, old_fed + CAPTAIN_BACK, 1)
    # 12. sisa kata Hartono di komentar generik -> netralkan
    s = s.replace("v2 (HARTONO): ujung lengkung kedua v1", "v2: ujung lengkung kedua v1")
    assert "HARTONO_MAIN" not in s and "HARTONO_DEF" not in s and 'id: "hartono"' not in s, "masih ada Hartono"
    assert "hair-short" in s  # cabang generik tetap ada (tidak dipakai outfit baru)
    return s

for who in ("franklin", "kapten"):
    out = transform(base(), who)
    path = f"{DST_DIR}/toon-{who}.ts"
    with open(path, "w", encoding="utf-8") as f:
        f.write(out)
    print("wrote", path, len(out), "chars")
