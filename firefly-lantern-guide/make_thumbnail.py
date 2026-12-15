#!/usr/bin/env python3
"""Thumbnail SENDOK AJAIB 9:16 dari still hook: teks 2 baris raksasa + lingkaran kuning-hitam."""
import sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance
src, dst = sys.argv[1], sys.argv[2]
cx, cy, cr = (int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5])) if len(sys.argv) > 5 else (700, 820, 210)
im = Image.open(src).convert("RGB").resize((1080, 1920))
im = ImageEnhance.Color(im).enhance(1.12)
# gelapkan atas untuk teks
grad = Image.new("L", (1, 1920))
for y in range(1920):
    grad.putpixel((0, y), int(190 * max(0, 1 - y / 760)) + int(120 * max(0, (y - 1620) / 300)))
dark = Image.new("RGB", (1080, 1920), (8, 6, 18))
im = Image.composite(dark, im, grad.resize((1080, 1920)))
d = ImageDraw.Draw(im)
def text_line(txt, y, fill, size):
    font = ImageFont.truetype("Anton.ttf", size)
    while d.textlength(txt, font=font) > 1010 and size > 60:
        size -= 8; font = ImageFont.truetype("Anton.ttf", size)
    d.text((540, y), txt, font=font, fill=fill, anchor="mm", stroke_width=16, stroke_fill=(0, 0, 0))
    return size
text_line("LIGHT LANTERN =", 215, (255, 255, 255), 250)
text_line("FIREFLIES POINT?!", 455, (255, 217, 0), 250)
# lingkaran kuning-hitam menyorot paperclip
for wdt, col in [(26, (0, 0, 0)), (15, (255, 217, 0))]:
    d.ellipse([cx - cr, cy - cr, cx + cr, cy + cr], outline=col, width=wdt)
im.save(dst, quality=92)
print(dst, im.size)
