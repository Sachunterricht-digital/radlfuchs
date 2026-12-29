"""Macht aus app/bilder/fuchs.webp den Fuchs für die Karte: app/bilder/fuchs-karte.webp.
Weißer Rand wie bei einem Aufkleber und ein weicher Schatten, damit er sich von Häusern und Bäumen abhebt.
Aufruf: python3 werkzeuge/fuchs-karte.py (braucht Pillow). RAND und LUFT gehören zu .steher in app/css/radlfuchs.css."""
import math
from pathlib import Path
from PIL import Image, ImageChops, ImageFilter
RAND, LUFT = 17, 34  # Pixel im Bild: Breite des weißen Rands, freier Platz ringsum
ort = Path(__file__).resolve().parent.parent / 'app/bilder'
fuchs = Image.open(ort / 'fuchs.webp').convert('RGBA')
gross = (fuchs.width + 2 * LUFT, fuchs.height + 2 * LUFT)
form = Image.new('L', gross); form.paste(fuchs.getchannel('A'), (LUFT, LUFT))
rand = form
for i in range(72):
    w = i * math.pi / 36; rand = ImageChops.lighter(rand, ImageChops.offset(form, round(RAND * math.cos(w)), round(RAND * math.sin(w))))
rand = rand.filter(ImageFilter.GaussianBlur(1.2))
schatten = ImageChops.offset(rand, 0, 6).filter(ImageFilter.GaussianBlur(7)).point(lambda a: a * 0.42)
bild = Image.new('RGBA', gross, (18, 48, 63, 0)); bild.putalpha(schatten)
weiss = Image.new('RGBA', gross, (255, 255, 255, 0)); weiss.putalpha(rand)
bild = Image.alpha_composite(bild, weiss)
oben = Image.new('RGBA', gross); oben.paste(fuchs, (LUFT, LUFT)); bild = Image.alpha_composite(bild, oben)
bild.save(ort / 'fuchs-karte.webp', quality=88, method=6)
print(bild.size, (ort / 'fuchs-karte.webp').stat().st_size)
