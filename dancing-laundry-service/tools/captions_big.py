#!/usr/bin/env python3
"""Caption Anton BESAR kata-per-kata -> captions.ass (pengganti 96px contoh Soldier).

Usage:
  python3 tools/captions_big.py work/words.json captions.ass [--keys "thirty,years,never,impossible"] [--y 1380] [--size 164]

words.json: [{"w":..,"start":..,"end":..}] (make_voice) ATAU [{"w":..,"s":..,"e":..}] (timing.py).
Aturan (Kondo 14 Des 2026): jauh lebih besar dari 96px, terbaca 1 detik, kata penting
KUNING, outline hitam tebal, posisi lower-third y=1380/1920 (72%) supaya tidak menimpa
wajah (wajah di 1/3 atas-tengah) dan tidak kena UI Shorts bawah. Kata panjang auto-kecil
supaya tidak keluar frame. Pop 86%->100% dalam 70ms. Kata pertama wajib start 0.00.
Bakar: ffmpeg -vf "ass=captions.ass:fontsdir=."  (Anton.ttf di folder yang sama)
"""
import json, sys, re

SIZE = 164          # px di 1080x1920 (contoh lama 96 -> +71%)
SIZE_LONG = 128     # kata >= 10 huruf
Y = 1380            # pusat caption (alignment 5)
OUTLINE = 13
KEY_DEFAULT = set()  # isi lewat --keys; angka & kata berhuruf kapital semua otomatis kuning

def ts(t):
    return f"{int(t//3600)}:{int(t%3600//60):02d}:{t%60:05.2f}"

def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    src, dst = args[0], args[1]
    keys = set(KEY_DEFAULT)
    if "--keys" in sys.argv:
        keys |= {k.strip().lower() for k in sys.argv[sys.argv.index("--keys") + 1].split(",") if k.strip()}
    y = int(sys.argv[sys.argv.index("--y") + 1]) if "--y" in sys.argv else Y
    size = int(sys.argv[sys.argv.index("--size") + 1]) if "--size" in sys.argv else SIZE
    W = json.load(open(src))
    words = []
    for w in W:
        words.append({"w": w["w"], "s": float(w.get("start", w.get("s", 0))),
                      "e": float(w.get("end", w.get("e", 0)))})
    assert words and abs(words[0]["s"]) < 0.05, f"kata pertama harus 0.00, dapat {words[0]['s']}"
    head = f"""[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,Anton,{size},&H00FFFFFF,&H00FFFFFF,&H00000000,&H64000000,0,0,0,0,100,100,1,0,1,{OUTLINE},4,5,40,40,0,1
Style: CapKey,Anton,{size},&H0000FFFF,&H0000FFFF,&H00000000,&H64000000,0,0,0,0,100,100,1,0,1,{OUTLINE},4,5,40,40,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    lines = []
    for k, w in enumerate(words):
        end = words[k + 1]["s"] if k + 1 < len(words) and words[k + 1]["s"] - w["e"] < 0.4 else w["e"] + 0.08
        core = re.sub(r"[^A-Za-z0-9]", "", w["w"])
        is_key = core.lower() in keys or bool(re.search(r"\d", w["w"]))
        style = "CapKey" if is_key else "Cap"
        fs = SIZE_LONG if len(core) >= 10 else size
        text = w["w"].upper()
        lines.append(f"Dialogue: 0,{ts(w['s'])},{ts(end)},{style},,0,0,0,,"
                     f"{{\\pos(540,{y})\\fs{fs}\\fscx86\\fscy86\\t(0,70,\\fscx100\\fscy100)}}{text}")
    open(dst, "w", encoding="utf-8").write(head + "\n".join(lines) + "\n")
    print(f"{len(lines)} kata -> {dst} (Anton {size}px, y={y}, outline {OUTLINE})")

if __name__ == "__main__":
    main()
