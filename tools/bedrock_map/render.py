"""Rendert eine Bedrock-Welt (.mcworld oder Weltordner) als Webkarte.

Erzeugt Kacheln im Format des uNmINeD-Viewers unter minecraft/map/tiles/
und schreibt unmined.map.properties.js, unmined.map.regions.js sowie
minecraft/map-info.js. Gezeichnet werden nur Chunks, die in der Welt
gespeichert sind, also schon einmal geladen wurden. Spieler werden nicht
exportiert.

Aufruf (im Repo-Ordner):
    python tools/bedrock_map/render.py "C:/Pfad/Welt.mcworld"

Nur Python 3 + numpy + Pillow, keine externen Programme.
"""
import argparse
import datetime
import json
import os
import re
import shutil
import struct
import sys
import tempfile
import time
import zipfile

import numpy as np
from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import chunks  # noqa: E402
import colors  # noqa: E402
import leveldb  # noqa: E402

BACKGROUND = (0x0D, 0x12, 0x20)
MIN_ZOOM, MAX_ZOOM = -4, 1
DEFAULT_ZOOM = -3  # 8 Blöcke je Pixel; braucht die angepasste Zeile in minecraft/map/unmined.js
TILE = 256
Y_MIN = -64


class Palette:
    """Globale Block-IDs mit Art, Farbe und Tönung."""

    def __init__(self):
        self.ids = {}
        self.names = []
        self.kind = []
        self.rgb = []
        self.tint = []

    def __call__(self, name, states):
        i = self.ids.get(name)
        if i is None:
            i = self.ids[name] = len(self.names)
            kind, rgb, tint = colors.classify(name)
            self.names.append(name)
            self.kind.append(kind)
            self.rgb.append(rgb)
            self.tint.append(tint)
        return i

    def arrays(self):
        return (np.array(self.kind, dtype=np.uint8),
                np.array(self.rgb, dtype=np.float32).reshape(-1, 3),
                np.array(self.tint, dtype=np.uint8))


def load_world(path):
    """Entpackt .mcworld bei Bedarf und gibt (weltordner, tempordner) zurück."""
    if os.path.isdir(path):
        return path, None
    tmp = tempfile.mkdtemp(prefix="mcworld-")
    with zipfile.ZipFile(path) as z:
        z.extractall(tmp)
    for root, _, files in os.walk(tmp):
        if "level.dat" in files:
            return root, tmp
    raise SystemExit("Keine level.dat in " + path)


def scan_chunk(subs, pal, kind_lut):
    """Oberste sichtbare Blöcke einer Chunk-Säule.

    Gibt (block_id, höhe, wassertiefe, wasseroberfläche) je [x, z] zurück.
    """
    done = np.zeros((16, 16), dtype=bool)
    top_id = np.full((16, 16), -1, dtype=np.int32)
    top_y = np.full((16, 16), -9999, dtype=np.int32)
    water_top = np.full((16, 16), -9999, dtype=np.int32)
    for sy, val in sorted(subs, key=lambda s: -s[0]):
        ids, _ = chunks.parse_subchunk(val, pal)
        if ids is None:
            continue
        if len(kind_lut) < len(pal.kind):
            kind_lut = np.array(pal.kind, dtype=np.uint8)
        kinds = kind_lut[ids]
        if not kinds.any():
            continue
        for ly in range(15, -1, -1):
            k = kinds[:, :, ly]
            y = sy * 16 + ly
            wet = (k == colors.WATER) & ~done & (water_top == -9999)
            water_top[wet] = y
            hit = (k == colors.SOLID) & ~done
            if hit.any():
                top_id[hit] = ids[:, :, ly][hit]
                top_y[hit] = y
                done |= hit
        if done.all():
            break
    depth = np.where(water_top > -9999, water_top - top_y, 0)
    # Wasser ohne Grund darunter
    bottomless = (water_top > -9999) & ~done
    depth[bottomless] = 30
    top_y[bottomless] = water_top[bottomless] - 30
    return top_id, top_y, depth, water_top, kind_lut


def bump(path, pattern, stamp):
    """Setzt ?v=<stamp> an die passenden <script src="…">-Angaben."""
    if not os.path.isfile(path):
        return
    with open(path, encoding="utf-8", newline="") as fh:
        html = fh.read()
    html = re.sub(pattern, lambda m: f'{m.group(1)}?v={stamp}"', html)
    with open(path, "w", encoding="utf-8", newline="") as fh:
        fh.write(html)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("world", help=".mcworld-Datei oder entpackter Weltordner")
    ap.add_argument("--out", default=None, help="Zielordner (Standard: minecraft/map im Repo)")
    ap.add_argument("--quality", type=int, default=82, help="WebP-Qualität")
    ap.add_argument("--dump", help=argparse.SUPPRESS)
    args = ap.parse_args()
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")

    repo = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    out = args.out or os.path.join(repo, "minecraft", "map")
    t0 = time.time()

    world, tmp = load_world(args.world)
    world_name = "world"
    name_file = os.path.join(world, "levelname.txt")
    if os.path.isfile(name_file):
        with open(name_file, encoding="utf-8", errors="replace") as fh:
            world_name = re.sub(r"\s*[-–]\s*Kopie$", "", fh.read().strip()) or world_name
    try:
        print("» Lese Weltdatenbank …")
        db = leveldb.read_db(os.path.join(world, "db"),
                             lambda k: (len(k) == 10 and k[8] == chunks.TAG_SUBCHUNK)
                             or (len(k) == 9 and k[8] == chunks.TAG_DATA3D))
    finally:
        if tmp:
            shutil.rmtree(tmp, ignore_errors=True)

    subs, biomes = {}, {}
    for k, v in db.items():
        cx, cz = struct.unpack_from("<ii", k, 0)
        if k[8] == chunks.TAG_SUBCHUNK:
            subs.setdefault((cx, cz), []).append((struct.unpack_from("<b", k, 9)[0], v))
        else:
            biomes[(cx, cz)] = v
    del db
    if not subs:
        raise SystemExit("Keine Oberwelt-Chunks gefunden.")

    xs = [c[0] for c in subs]
    zs = [c[1] for c in subs]
    cx0, cz0 = min(xs), min(zs)
    W = (max(xs) - cx0 + 1) * 16
    H = (max(zs) - cz0 + 1) * 16
    bx0, bz0 = cx0 * 16, cz0 * 16
    print(f"» {len(subs)} Chunks, Ausdehnung {W} × {H} Blöcke")

    pal = Palette()
    ID = np.full((H, W), -1, dtype=np.int32)
    HT = np.zeros((H, W), dtype=np.int32)
    WD = np.zeros((H, W), dtype=np.int32)
    WS = np.full((H, W), -9999, dtype=np.int32)
    BIO = np.zeros((H, W), dtype=np.int32)
    kind_lut = np.zeros(0, dtype=np.uint8)
    xi, zi = np.meshgrid(np.arange(16), np.arange(16), indexing="ij")

    for n, ((cx, cz), sl) in enumerate(subs.items()):
        top_id, top_y, depth, wtop, kind_lut = scan_chunk(sl, pal, kind_lut)
        px, pz = (cx - cx0) * 16, (cz - cz0) * 16
        # Arrays sind [x, z]; Bild ist [z, x]
        ID[pz:pz + 16, px:px + 16] = top_id.T
        HT[pz:pz + 16, px:px + 16] = top_y.T
        WD[pz:pz + 16, px:px + 16] = depth.T
        WS[pz:pz + 16, px:px + 16] = wtop.T
        bl = biomes.get((cx, cz))
        if bl:
            try:
                stack = chunks.parse_biomes(bl)
                surf = np.where(wtop > -9999, wtop, top_y)
                si = np.clip((surf - Y_MIN) // 16, 0, len(stack) - 1)
                b = np.zeros((16, 16), dtype=np.int32)
                for s in np.unique(si):
                    arr = stack[s] if stack[s] is not None else None
                    if arr is None:
                        continue
                    m = si == s
                    b[m] = arr[xi[m], zi[m], (surf[m] - Y_MIN) % 16]
                BIO[pz:pz + 16, px:px + 16] = b.T
            except Exception:
                pass
        if n % 2000 == 0:
            print(f"  {n}/{len(subs)} Chunks …")

    if args.dump:
        np.savez_compressed(args.dump, ID=ID, HT=HT, WD=WD, BIO=BIO, names=np.array(pal.names),
                            origin=np.array([bx0, bz0]))
    print("» Färbe Karte …")
    _, rgb_lut, tint_lut = pal.arrays()
    present = ID >= 0
    safe = np.where(present, ID, 0)
    img = rgb_lut[safe].copy()

    # Biomtönung
    uniq = np.unique(BIO)
    grass = np.zeros((H, W, 3), dtype=np.float32)
    fol = np.zeros((H, W, 3), dtype=np.float32)
    wat = np.zeros((H, W, 3), dtype=np.float32)
    for b in uniq:
        g, f, w = colors.biome_colors(int(b))
        m = BIO == b
        grass[m], fol[m], wat[m] = g, f, w
    tint = tint_lut[safe]
    tg = present & (tint == colors.TINT_GRASS)
    tf = present & (tint == colors.TINT_FOLIAGE)
    img[tg] = grass[tg] * 0.86
    img[tf] = fol[tf] * 0.82
    del grass, fol

    # Relief: Licht von Nordwesten
    hs = HT.astype(np.float32)
    north = np.vstack([hs[:1], hs[:-1]])
    west = np.hstack([hs[:, :1], hs[:, :-1]])
    pn = np.vstack([present[:1], present[:-1]])
    pw = np.hstack([present[:, :1], present[:, :-1]])
    dh = np.where(pn, hs - north, 0) + np.where(pw, hs - west, 0)
    shade = 1.0 + np.clip(dh * 0.05, -0.28, 0.22)
    img *= shade[:, :, None]

    # Wasser: Farbe je Biom, Deckkraft nach Tiefe
    water = present & (WS > -9999)
    alpha = np.clip(0.5 + WD * 0.055, 0.5, 0.88)[:, :, None]
    img = np.where(water[:, :, None], img * (1 - alpha) + wat * alpha, img)
    del wat

    img[~present] = BACKGROUND
    img = np.clip(img, 0, 255).astype(np.uint8)

    print("» Schreibe Kacheln …")
    tiles_dir = os.path.join(out, "tiles")
    if os.path.isdir(tiles_dir):
        shutil.rmtree(tiles_dir)
    count = 0
    for zoom in range(MAX_ZOOM, MIN_ZOOM - 1, -1):
        if zoom >= 0:
            f = 1
            zimg, zpres, zx0, zz0 = img, present, bx0, bz0
            up = 2 ** zoom
        else:
            f = 2 ** -zoom
            up = 1
            # Ursprung auf Vielfache von f ausrichten, dann mitteln
            ax0 = (bx0 // f) * f
            az0 = (bz0 // f) * f
            pw_ = -(-(bx0 + W - ax0) // f) * f
            ph_ = -(-(bz0 + H - az0) // f) * f
            canvas = np.empty((ph_, pw_, 3), dtype=np.uint8)
            canvas[:] = BACKGROUND
            canvas[bz0 - az0:bz0 - az0 + H, bx0 - ax0:bx0 - ax0 + W] = img
            pcan = np.zeros((ph_, pw_), dtype=bool)
            pcan[bz0 - az0:bz0 - az0 + H, bx0 - ax0:bx0 - ax0 + W] = present
            zimg = np.asarray(Image.fromarray(canvas).reduce(f))
            zpres = pcan.reshape(ph_ // f, f, pw_ // f, f).any(axis=(1, 3))
            zx0, zz0 = ax0 // f, az0 // f
        # zx0/zz0: Pixelkoordinate (in dieser Zoomstufe, vor Vergrößerung) der linken oberen Ecke
        span = TILE // up  # Quellpixel je Kachel
        zh, zw = zpres.shape
        tx_min, tx_max = zx0 // span, (zx0 + zw - 1) // span
        tz_min, tz_max = zz0 // span, (zz0 + zh - 1) // span
        for tx in range(tx_min, tx_max + 1):
            for tz in range(tz_min, tz_max + 1):
                sx, sz = tx * span - zx0, tz * span - zz0
                x0, z0 = max(sx, 0), max(sz, 0)
                x1, z1 = min(sx + span, zw), min(sz + span, zh)
                if x1 <= x0 or z1 <= z0 or not zpres[z0:z1, x0:x1].any():
                    continue
                tile = np.empty((span, span, 3), dtype=np.uint8)
                tile[:] = BACKGROUND
                tile[z0 - sz:z1 - sz, x0 - sx:x1 - sx] = zimg[z0:z1, x0:x1]
                im = Image.fromarray(tile)
                if up > 1:
                    im = im.resize((TILE, TILE), Image.NEAREST)
                d = os.path.join(tiles_dir, f"zoom.{zoom}", str(tx // 10), str(tz // 10))
                os.makedirs(d, exist_ok=True)
                im.save(os.path.join(d, f"tile.{tx}.{tz}.webp"), "WEBP", quality=args.quality, method=5)
                count += 1
        print(f"  Zoom {zoom}: fertig")

    # Regionen-Bitmap (512er-Regionen, in 32×32-Gruppen) für den Viewer
    regions = set()
    for cx, cz in subs:
        regions.add((cx // 32, cz // 32))
    groups = {}
    for rx, rz in regions:
        gx, gz = rx // 32, rz // 32
        m = groups.setdefault((gx, gz), [0] * 32)
        inx = (rz - gz * 32) * 32 + (rx - gx * 32)
        m[inx // 32] |= 1 << (inx % 32)
    with open(os.path.join(out, "unmined.map.regions.js"), "w", encoding="utf-8") as fh:
        fh.write("var UnminedRegions = [\n")
        fh.write(",\n".join(
            f"{{ x: {gx}, z: {gz}, m: new Uint32Array([{','.join(str(v) for v in m)}]) }}"
            for (gx, gz), m in sorted(groups.items())))
        fh.write("\n];\n")

    rxs = [r[0] for r in regions]
    rzs = [r[1] for r in regions]
    # Mitte des erkundeten Bereichs; Startzoom so, dass alles sichtbar ist
    ccx = bx0 + W // 2
    ccz = bz0 + H // 2
    with open(os.path.join(out, "unmined.map.properties.js"), "w", encoding="utf-8") as fh:
        fh.write(f"""/* Erzeugt von tools/bedrock_map/render.py */
var UnminedMapProperties = {{
    minZoom: {MIN_ZOOM},
    maxZoom: {MAX_ZOOM},
    defaultZoom: {DEFAULT_ZOOM},
    imageFormat: "webp",
    minRegionX: {min(rxs)},
    minRegionZ: {min(rzs)},
    maxRegionX: {max(rxs)},
    maxRegionZ: {max(rzs)},
    worldName: {json.dumps(world_name)},
    background: "#0D1220",
    markers: new Array(),
    enableGrid: true,
    showGrid: false,
    centerX: {ccx},
    centerZ: {ccz}
}}
""")
    with open(os.path.join(out, "unmined.map.players.js"), "w", encoding="utf-8") as fh:
        fh.write("var UnminedPlayers = [];\n")

    # Cache-Busting: GitHub Pages liefert mit max-age=600 aus
    stamp = datetime.datetime.now().strftime("%Y%m%d%H%M")
    bump(os.path.join(out, "index.html"), r'(src="unmined[^"?]*\.js)(\?v=[^"]*)?"', stamp)
    if not args.out:
        bump(os.path.join(repo, "minecraft.html"),
             r'(src="(?:minecraft/map-info|js/minecraft)\.js)(\?v=[^"]*)?"', stamp)

    info = os.path.join(repo, "minecraft", "map-info.js")
    if not args.out:
        with open(info, "w", encoding="utf-8") as fh:
            fh.write('window.MC_MAP_INFO = {"updated": "%s", "source": "world", "chunks": %d};\n'
                     % (datetime.date.today().isoformat(), len(subs)))

    print(f"Fertig: {count} Kacheln in {time.time() - t0:.0f} s.")


if __name__ == "__main__":
    main()
