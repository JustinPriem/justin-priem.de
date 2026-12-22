"""Erzeugt die Link-Vorschaubilder assets/og/*.jpg aus tools/og-bild.html (braucht Chrome oder Edge).

Start (im Projektordner):  python tools/make-og-images.py
"""
import subprocess
import tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "og"
PAGES = ["start", "gaming", "minecraft", "bauwerke", "cycling", "raya", "unbesiegbar", "visuals"]
BROWSER = next(p for p in (
    Path(r"C:\Program Files\Google\Chrome\Application\chrome.exe"),
    Path(r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"),
) if p.exists())


def render(name):
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as tmp:
        png = Path(tmp) / "bild.png"
        subprocess.run([
            str(BROWSER), "--headless=new", "--disable-gpu", "--hide-scrollbars", "--no-first-run",
            f"--user-data-dir={tmp}/profil", "--window-size=1200,630", "--virtual-time-budget=8000",
            f"--screenshot={png}", (ROOT / "tools" / "og-bild.html").as_uri() + "#" + name,
        ], check=True, capture_output=True, timeout=60)
        img = Image.open(png).convert("RGB")
        assert img.size == (1200, 630), (name, img.size)
        img.save(OUT / f"{name}.jpg", quality=88, optimize=True)
    return name


if __name__ == "__main__":
    OUT.mkdir(exist_ok=True)
    with ThreadPoolExecutor(3) as pool:
        for name in pool.map(render, PAGES):
            print(name, (OUT / f"{name}.jpg").stat().st_size // 1024, "KB")
