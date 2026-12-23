"""Erzeugt die Ebenen des Dorf-Leuchtturms als Zeichen-Raster.
Raster 13x13, Spalte = x (West -> Ost), Zeile = z (Nord -> Süd), Mitte (6,6)."""
import json, sys

N = 13
C = 6
H = 32

R2 = {13: 38, 11: 27, 9: 18.5, 7: 10.5, 5: 5, 3: 2}

def disk(d):
    r2 = R2[d]
    return {(dx, dz) for dx in range(-6, 7) for dz in range(-6, 7) if dx * dx + dz * dz <= r2}

def ring(d):
    s = disk(d)
    return {(dx, dz) for (dx, dz) in s
            if any((dx + a, dz + b) not in s for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)))}

def toward_center(dx, dz, top=False):
    if abs(dz) >= abs(dx):
        f = "s" if dz < 0 else "n"
    else:
        f = "e" if dx < 0 else "w"
    if top:
        return {"n": "8", "e": "6", "s": "2", "w": "4"}[f]
    return {"n": "^", "e": ">", "s": "v", "w": "<"}[f]

grid = [[["." for _ in range(N)] for _ in range(N)] for _ in range(H)]

def put(y, dx, dz, ch):
    grid[y][dz + C][dx + C] = ch

def mossy(y, dx, dz):
    return ((dx * 73856093) ^ (dz * 19349663) ^ (y * 83492791)) % 7 == 0

D13, D11, D9, D7, D5, D3 = (disk(d) for d in (13, 11, 9, 7, 5, 3))
R13, R11, R9, R7 = (ring(d) for d in (13, 11, 9, 7))
I9 = D9 - R9
I7 = D7 - R7

# --- Ebene 1 (y0): Fundament
for dx, dz in D13:
    put(0, dx, dz, "M" if mossy(0, dx, dz) else "C")
put(0, 0, 5, "R"); put(0, 0, 6, "R")

# --- Ebenen 2-6 (y1-y5): Wärterhaus, Ring Ø9
for y in range(1, 6):
    for dx, dz in R9:
        if abs(dx) == abs(dz):
            ch = "L"
        elif y <= 2:
            ch = "M" if mossy(y, dx, dz) else "C"
        else:
            ch = "P"
        put(y, dx, dz, ch)
    put(y, 0, -3, "L")          # Pfeiler, an dem die Leiter hängt
    put(y, 0, -2, "H")          # Leiter
put(1, 0, 4, "D"); put(2, 0, 4, "D")              # Tür Süd
for y in (2, 3):
    put(y, 4, 0, "G"); put(y, -4, 0, "G")       # Fenster Ost/West
# Innen
put(1, 2, -2, "K"); put(2, 2, -2, "T")          # Kartentisch + Laterne
put(1, -2, -2, "B"); put(1, -2, -1, "B"); put(2, -2, -2, "B")
put(1, -2, 2, "Y")
# Außen auf dem Sockel
put(1, -1, 5, "T"); put(1, 1, 5, "T")            # Laternen neben der Tür
put(1, 3, 5, "E")                                # Glocke
for p in ((-5, 1), (-5, 2), (-4, 3)):
    put(1, *p, "Y")
put(2, -5, 2, "Y")                               # Strohballen gestapelt
put(1, 4, -4, "Q")                               # Komposter
put(1, 5, -2, "B"); put(1, 5, -1, "B"); put(2, 5, -2, "T")
put(1, 5, 0, "O"); put(1, -5, 0, "O")            # Blumentöpfe unter den Fenstern

# --- Ebene 7 (y6): Balkenkranz, Zwischenboden, Vordach
for dx, dz in R9:
    put(6, dx, dz, "L")
for dx, dz in I9:
    put(6, dx, dz, "P")
put(6, 0, -3, "L"); put(6, 0, -2, "H")
for dx, dz in D11 - D9:
    put(6, dx, dz, toward_center(dx, dz))

# --- Ebenen 8-22 (y7-y21): Turmschaft Ø7, Bänder aus Brettern und Bruchstein
BANDS = {7: "P", 8: "P", 9: "P", 10: "L", 11: "C", 12: "C", 13: "C", 14: "L",
         15: "P", 16: "P", 17: "P", 18: "L", 19: "C", 20: "C", 21: "C"}
for y in range(7, 22):
    for dx, dz in R7:
        ch = "L" if abs(dx) == abs(dz) else BANDS[y]
        if ch == "C" and mossy(y, dx, dz):
            ch = "M"
        put(y, dx, dz, ch)
    put(y, 0, -2, "H")
for y in (8, 9):
    put(y, 3, 0, "G")
for y in (12, 13):
    put(y, 0, 3, "G")
for y in (16, 17):
    put(y, -3, 0, "G")
# Konsolen (verkehrt herum gesetzte Treppen)
for dx, dz in D9 - D7:
    put(20, dx, dz, toward_center(dx, dz, top=True))
    put(21, dx, dz, "P")
for dx, dz in D11 - D9:
    put(21, dx, dz, toward_center(dx, dz, top=True))

# --- Ebene 23 (y22): Galerieboden Ø13
G = 22
for dx, dz in D13:
    put(G, dx, dz, "P")
for dx, dz in R7:
    put(G, dx, dz, "L" if abs(dx) == abs(dz) else "P")
put(G, 0, -2, "H")

# --- Ebenen 24-26 (y23-y25): Laternenraum + Geländer
for dx, dz in R13:
    put(G + 1, dx, dz, "F")
for p in ((0, -6), (6, 0), (0, 6), (-6, 0), (4, -4), (4, 4), (-4, 4), (-4, -4)):
    put(G + 2, *p, "T")
for y in (G + 1, G + 2, G + 3):
    for dx, dz in R7:
        put(y, dx, dz, "L" if abs(dx) == abs(dz) else "G")
    put(y, 0, 0, "W")
put(G + 1, 0, 3, "D"); put(G + 2, 0, 3, "D")

# --- Ebenen 27-32 (y26-y31): Dach
R = G + 4
for dx, dz in D9 - D7:
    put(R, dx, dz, toward_center(dx, dz))
for dx, dz in D7:
    put(R, dx, dz, "P")
for dx, dz in D7 - D5:
    put(R + 1, dx, dz, toward_center(dx, dz))
for dx, dz in D5:
    put(R + 1, dx, dz, "P")
for dx, dz in D5 - D3:
    put(R + 2, dx, dz, toward_center(dx, dz))
for dx, dz in D3:
    put(R + 2, dx, dz, "P")
for dx, dz in D3 - {(0, 0)}:
    put(R + 3, dx, dz, toward_center(dx, dz))
put(R + 3, 0, 0, "P")
put(R + 4, 0, 0, "F")
put(R + 5, 0, 0, "T")

out = [["".join(row) for row in layer] for layer in grid]
lines = []
for i, layer in enumerate(out):
    lines.append(f"      [ // Ebene {i + 1}")
    for r in layer:
        lines.append(f'        "{r}",')
    lines.append("      ],")
sys.stdout.write("\n".join(lines) + "\n")
