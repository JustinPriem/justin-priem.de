"""Legt für alle Fotos in assets/raya/ die fehlenden Vorschaubilder an.

Start (im Projektordner):  python tools/make-raya-thumbs.py
Alle neu erzeugen:         python tools/make-raya-thumbs.py --alle
"""
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from PIL import Image, ImageOps

SRC = Path(__file__).resolve().parent.parent / "assets" / "raya"
OUT = SRC / "thumbs"
MIN_W, MIN_H = 600, 750  # deckt die 4:5-Kacheln auch auf scharfen Bildschirmen ab


def make(path):
    target = OUT / (path.name + ".webp")
    if target.exists() and "--alle" not in sys.argv:
        return 0
    img = ImageOps.exif_transpose(Image.open(path)).convert("RGB")
    scale = min(1, max(MIN_W / img.width, MIN_H / img.height))
    img = img.resize((round(img.width * scale), round(img.height * scale)), Image.LANCZOS)
    img.save(target, "WEBP", quality=74, method=6)
    return 1


if __name__ == "__main__":
    OUT.mkdir(exist_ok=True)
    photos = [p for p in SRC.iterdir() if p.suffix.lower() in (".jpg", ".jpeg", ".png", ".webp")]
    with ThreadPoolExecutor(4) as pool:
        count = sum(pool.map(make, photos))
    size = sum(p.stat().st_size for p in OUT.glob("*.webp")) / 1e6
    print(f"{count} neu, {len(photos)} Fotos, Vorschaubilder zusammen {size:.1f} MB")
