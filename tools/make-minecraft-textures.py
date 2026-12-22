"""Erzeugt die eigenen Pixel-Texturen für minecraft.html (assets/minecraft/).

Alles prozedural gezeichnet, keine Spielgrafiken. Aufruf: python tools/make-minecraft-textures.py
"""
import os
import random

from PIL import Image

OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "minecraft")
rnd = random.Random(1337)


def noise_tile(palette, weights, size=16):
    im = Image.new("RGB", (size, size))
    px = im.load()
    for y in range(size):
        for x in range(size):
            px[x, y] = rnd.choices(palette, weights)[0]
    return im


DIRT = ["#6b4a2e", "#7a5534", "#5c3f27", "#86603c", "#4f3521"]
DIRT_W = [5, 4, 3, 1, 1]
GRASS = ["#5d9a3a", "#6aab43", "#4c8a2f", "#79b84c", "#41782a"]
GRASS_W = [5, 3, 3, 1, 1]
STONE = ["#6f6f6f", "#7c7c7c", "#626262", "#888888", "#575757"]
STONE_W = [5, 4, 3, 1, 1]


def hexrgb(h):
    return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))


def tile(pal, w):
    return noise_tile([hexrgb(c) for c in pal], w)


os.makedirs(OUT, exist_ok=True)
tile(DIRT, DIRT_W).save(os.path.join(OUT, "dirt.png"))
tile(STONE, STONE_W).save(os.path.join(OUT, "stone.png"))

# Grasnarbe: 16 breit, 16 hoch – oben Gras mit unregelmäßiger Kante, unten Erde
g = tile(DIRT, DIRT_W)
gp = g.load()
grass = [hexrgb(c) for c in GRASS]
for x in range(16):
    depth = rnd.choice([3, 3, 4, 4, 5, 6])
    for y in range(depth):
        gp[x, y] = rnd.choices(grass, GRASS_W)[0]
g.save(os.path.join(OUT, "grass.png"))
print("ok", OUT)
