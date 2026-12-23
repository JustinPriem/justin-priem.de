"""Erzeugt js/minecraft-builds-data.js mit allen Bauwerken.

Start im Projektordner:  python tools/minecraft-builds/gen_builds.py
Jedes Bauwerk ist eine Funktion, die Blöcke Ebene für Ebene setzt.
Die Texte (Beschreibung, Bauschritte, Tipps) stehen unten in BUILDS,
die des Leuchtturms in lighthouse-meta.json.
"""
import contextlib, io, json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "..", "..", "js", "minecraft-builds-data.js")

# --- Gemeinsame Palette ---------------------------------------------------
def st(block, f, half=None):
    d = {"block": block, "facing": f}
    if half:
        d["half"] = half
    return d

PAL = {
    "C": {"block": "cobblestone"},
    "M": {"block": "mossy_cobblestone"},
    "L": {"block": "oak_log"},
    "P": {"block": "oak_planks"},
    "^": st("oak_stairs", "n"), ">": st("oak_stairs", "e"),
    "v": st("oak_stairs", "s"), "<": st("oak_stairs", "w"),
    "8": st("oak_stairs", "n", "top"), "6": st("oak_stairs", "e", "top"),
    "2": st("oak_stairs", "s", "top"), "4": st("oak_stairs", "w", "top"),
    "n": st("cobblestone_stairs", "n"), "e": st("cobblestone_stairs", "e"),
    "s": st("cobblestone_stairs", "s"), "w": st("cobblestone_stairs", "w"),
    "_": {"block": "oak_slab"},
    "=": {"block": "oak_slab", "half": "top"},
    "G": {"block": "glass_pane"},
    "F": {"block": "oak_fence"},
    "g": {"block": "oak_fence_gate"},
    "D": {"block": "oak_door"},
    "H": {"block": "ladder", "facing": "n"},
    "|": {"block": "ladder", "facing": "e"},
    "W": {"block": "glowstone"},
    "T": {"block": "lantern"},
    "j": {"block": "lantern", "hanging": True},
    "B": {"block": "barrel"},
    "Y": {"block": "hay_block"},
    "K": {"block": "cartography_table"},
    "E": {"block": "bell"},
    "b": {"block": "bell", "hanging": True},
    "O": {"block": "flower_pot"},
    "Q": {"block": "composter"},
    "R": {"block": "dirt_path"},
    "#": {"block": "grass_block"},
    "m": {"block": "mud"},
    "~": {"block": "water"},
    "%": {"block": "lava"},
    "U": {"block": "furnace", "facing": "s"},
    "V": {"block": "blast_furnace", "facing": "s"},
    "N": {"block": "chest", "facing": "s"},
    "A": {"block": "anvil"},
    "Z": {"block": "grindstone"},
    "X": {"block": "smithing_table"},
    "*": {"block": "campfire"},
    "J": {"block": "water_cauldron"},
    "x": {"block": "crafting_table"},
    "S": {"block": "bookshelf"},
    "k": {"block": "lectern", "facing": "s"},
    "r": {"block": "red_carpet"},
    "a": {"block": "white_wool"},
    "c": {"block": "red_wool"},
    "d": {"block": "yellow_wool"},
    "f": {"block": "blue_wool"},
    "h": {"block": "farmland"},
    "i": {"block": "wheat"},
    "l": {"block": "carrots"},
    "o": {"block": "potatoes"},
    "p": {"block": "beetroots"},
    "q": {"block": "pumpkin"},
    "t": {"block": "carved_pumpkin", "facing": "s"},
    "u": {"block": "melon"},
    "y": {"block": "beehive", "facing": "s"},
    "z": {"block": "poppy"},
    "0": {"block": "dandelion"},
    "1": {"block": "cornflower"},
    "3": {"block": "allium"},
    "5": {"block": "loom"},
    "7": {"block": "smoker", "facing": "s"},
    "9": {"block": "brewing_stand"},
    "!": {"block": "enchanting_table"},
    "[": {"block": "red_bed", "facing": "n", "part": "head"},
    "]": {"block": "red_bed", "facing": "n", "part": "foot"},
    ";": {"block": "oak_sign", "facing": "s"},
    ":": {"block": "oak_sign", "facing": "n"},
    "+": {"block": "oak_sign", "facing": "e"},
    "-": {"block": "oak_sign", "facing": "w"},
    "&": {"block": "stone_bricks"},
    "@": {"block": "cobblestone_wall"},
    ",": {"block": "cobblestone_slab"},
    "?": {"block": "gravel"},
    "(": {"block": "rail", "facing": "n"},
    ")": {"block": "rail", "facing": "e"},
    "{": {"block": "powered_rail", "facing": "n"},
    "}": {"block": "redstone_torch"},
    "'": {"block": "torch"},
    "/": {"block": "lily_pad"},
    "$": {"block": "sugar_cane"},
    "I": {"block": "oak_leaves"},
    "`": {"block": "dirt"},
    "ö": {"block": "stone"},
    "ü": {"block": "candle"},
    "ä": {"block": "ladder", "facing": "w"},
    "ň": st("cobblestone_stairs", "n", "top"), "ě": st("cobblestone_stairs", "e", "top"),
    "š": st("cobblestone_stairs", "s", "top"), "ŵ": st("cobblestone_stairs", "w", "top"),
}


class Build:
    def __init__(self, W, D, H):
        self.W, self.D, self.H = W, D, H
        self.g = [[["." for _ in range(W)] for _ in range(D)] for _ in range(H)]

    def set(self, x, y, z, ch):
        assert 0 <= x < self.W and 0 <= y < self.H and 0 <= z < self.D, (x, y, z)
        assert ch in PAL, ch
        self.g[y][z][x] = ch

    def fill(self, x0, x1, y0, y1, z0, z1, ch):
        for y in range(y0, y1 + 1):
            for z in range(z0, z1 + 1):
                for x in range(x0, x1 + 1):
                    self.set(x, y, z, ch)

    def rows(self):
        return [["".join(r) for r in layer] for layer in self.g]


def gable_roof(b, x0, x1, z0, z1, y, ridge="_"):
    """Satteldach, First in x-Richtung. z0/z1 sind die Traufen (Überstand)."""
    lo, hi = z0, z1
    while hi - lo >= 2:
        for x in range(x0, x1 + 1):
            b.set(x, y, lo, "v")
            b.set(x, y, hi, "^")
        lo += 1; hi -= 1; y += 1
    if hi == lo:
        for x in range(x0, x1 + 1):
            b.set(x, y, lo, ridge)
    return y


def gable_wall(b, x, z0, z1, y):
    """Giebeldreieck aus Brettern über einer Wand von z0 bis z1."""
    while z0 <= z1:
        for z in range(z0, z1 + 1):
            b.set(x, y, z, "P")
        z0 += 1; z1 -= 1; y += 1


def toward(cx, cz, x, z):
    dx, dz = x - cx, z - cz
    if abs(dz) >= abs(dx):
        return "v" if dz < 0 else "^"
    return ">" if dx < 0 else "<"


# --- Leuchtturm (vorhandener Generator) -----------------------------------
def lighthouse():
    ns = {}
    with contextlib.redirect_stdout(io.StringIO()):
        exec(open(os.path.join(HERE, "gen_lighthouse.py"), encoding="utf-8").read(), ns)
    return ns["out"]


# --- Schweinestall ----------------------------------------------------------
def pigsty():
    b = Build(17, 15, 8)
    b.fill(0, 16, 0, 0, 0, 14, "#")
    b.fill(1, 15, 0, 0, 1, 5, "C")
    b.fill(2, 14, 0, 0, 2, 4, "P")
    b.fill(10, 13, 0, 0, 8, 10, "m")        # Schlammsuhle
    b.fill(3, 5, 0, 0, 7, 7, "~")            # Wassertrog
    b.set(8, 0, 14, "R")
    # Hütte
    for y in (1, 2, 3):
        wall = "C" if y == 1 else "P"
        for x in range(1, 16):
            b.set(x, y, 1, "L" if x in (1, 8, 15) else wall)
        for z in range(1, 6):
            for x in (1, 15):
                b.set(x, y, z, "L" if z in (1, 5) else wall)
        for x in (4, 8, 12):
            b.set(x, y, 5, "L")
    for x in range(1, 16):
        b.set(x, 3, 5, "L")                  # Sturz über der offenen Front
    for x in (4, 12):
        b.set(x, 2, 1, "G")
    b.set(1, 2, 3, "G"); b.set(15, 2, 3, "G")
    for x in range(1, 16):
        b.set(x, 4, 1, "P"); b.set(x, 4, 5, "P")
    gable_wall(b, 1, 1, 5, 4); gable_wall(b, 15, 1, 5, 4)
    for x in (5, 11):
        for z in (2, 3, 4):
            b.set(x, 4, z, "L")              # Zugbalken
        b.set(x, 3, 3, "j")
    gable_roof(b, 0, 16, 0, 6, 4)
    # Einrichtung
    for p in ((2, 1, 2), (3, 1, 2), (2, 1, 3), (2, 2, 2)):
        b.set(*p, "Y")
    b.set(14, 1, 2, "B"); b.set(13, 1, 2, "Q"); b.set(14, 1, 3, "B")
    b.set(0, 1, 3, "Y"); b.set(0, 1, 4, "Y"); b.set(0, 2, 4, "Y")
    # Auslauf
    for x in range(1, 16):
        b.set(x, 1, 13, "F")
    for z in range(6, 13):
        b.set(1, 1, z, "F"); b.set(15, 1, z, "F")
    b.set(8, 1, 13, "g")
    for p in ((1, 2, 13), (15, 2, 13), (1, 2, 9), (15, 2, 9)):
        b.set(*p, "T")
    return b.rows()


# --- Dorfbeleuchtung -----------------------------------------------------------
def lighting():
    b = Build(19, 8, 6)
    b.fill(0, 18, 0, 0, 0, 7, "#")
    b.fill(0, 18, 0, 0, 3, 4, "R")
    # Laternenpfahl
    b.set(2, 1, 2, "C"); b.set(2, 2, 2, "F"); b.set(2, 3, 2, "F"); b.set(2, 4, 2, "T")
    # Galgenlaterne
    b.set(6, 1, 2, "C")
    for y in (2, 3, 4):
        b.set(6, y, 2, "L")
    b.set(6, 5, 2, "_"); b.set(6, 4, 3, "F"); b.set(6, 3, 3, "j")
    # Doppellaterne
    b.set(11, 1, 2, "C"); b.set(11, 2, 2, "F"); b.set(11, 3, 2, "F"); b.set(11, 4, 2, "L"); b.set(11, 5, 2, "T")
    for x in (10, 12):
        b.set(x, 4, 2, "F"); b.set(x, 3, 2, "j")
    # Laternenbogen über dem Weg
    for z in (2, 5):
        b.set(16, 1, z, "C"); b.set(16, 2, z, "L"); b.set(16, 3, z, "L")
    for z in range(2, 6):
        b.set(16, 4, z, "L"); b.set(16, 5, z, "_")
    b.set(16, 3, 3, "j"); b.set(16, 3, 4, "j")
    return b.rows()


# --- Schmiede -------------------------------------------------------------------
def smithy():
    b = Build(13, 12, 11)
    b.fill(0, 12, 0, 0, 0, 11, "#")
    b.fill(1, 11, 0, 0, 1, 9, "C")
    b.fill(2, 5, 0, 0, 2, 8, "P")
    b.set(3, 0, 10, "R"); b.set(3, 0, 11, "R")
    for y in (1, 2, 3):
        wall = "C" if y == 1 else "P"
        for x in range(1, 7):
            b.set(x, y, 1, wall); b.set(x, y, 9, wall)
        for z in range(1, 10):
            b.set(1, y, z, wall); b.set(6, y, z, wall)
        for x, z in ((1, 1), (6, 1), (1, 9), (6, 9)):
            b.set(x, y, z, "L")
        for x in range(7, 12):
            b.set(x, y, 1, "C")              # Rückwand der Esse aus Stein
        for z in (5, 9):
            b.set(11, y, z, "L")
    for z in range(1, 10):
        b.set(11, 3, z, "L")
    for x in range(7, 12):
        b.set(x, 3, 9, "L")
    b.set(3, 1, 9, "D"); b.set(3, 2, 9, "D")
    b.set(6, 1, 5, "D"); b.set(6, 2, 5, "D")
    b.set(1, 2, 3, "G"); b.set(1, 2, 7, "G"); b.set(3, 2, 1, "G"); b.set(4, 2, 1, "G")
    # Esse
    b.set(8, 1, 2, "U"); b.set(9, 1, 2, "V"); b.set(10, 1, 2, "U")
    for y in (2, 3):
        for x in (8, 9, 10):
            b.set(x, y, 2, "C")
    b.set(7, 1, 2, "J"); b.set(11, 1, 2, "N")
    # Lavabecken
    for x, z in ((8, 4), (9, 4), (10, 4), (11, 4), (8, 5), (8, 6), (9, 6), (10, 6), (11, 6)):
        b.set(x, 1, z, "C")
    b.set(9, 1, 5, "%"); b.set(10, 1, 5, "%")
    b.set(7, 1, 8, "X"); b.set(8, 1, 8, "A"); b.set(10, 1, 8, "Z")
    # Lager
    b.set(2, 1, 2, "B"); b.set(2, 1, 3, "B"); b.set(2, 2, 2, "B")
    b.set(5, 1, 2, "N"); b.set(2, 1, 8, "x")
    # Balken
    for x in range(1, 12):
        b.set(x, 4, 1, "P"); b.set(x, 4, 9, "P")
    gable_wall(b, 1, 1, 9, 4); gable_wall(b, 11, 1, 9, 4)
    b.set(1, 6, 5, "G"); b.set(11, 6, 5, "G")
    for z in range(2, 9):
        b.set(3, 4, z, "L"); b.set(9, 4, z, "L")
    b.set(3, 3, 5, "j"); b.set(9, 3, 7, "j")
    gable_roof(b, 0, 12, 0, 10, 4)
    # Schornstein
    for y in range(4, 10):
        b.set(9, y, 1, "C")
    b.set(9, 10, 1, "*")
    # Draußen
    b.set(12, 1, 7, "B"); b.set(12, 1, 8, "B"); b.set(12, 2, 8, "T")
    b.set(5, 1, 10, "F"); b.set(5, 2, 10, "T")
    return b.rows()


# --- Rathaus -----------------------------------------------------------------------
def townhall():
    b = Build(17, 14, 23)
    b.fill(0, 16, 0, 0, 0, 13, "#")
    b.fill(1, 15, 0, 0, 1, 11, "C")
    b.fill(2, 14, 0, 0, 2, 10, "P")
    b.fill(6, 10, 0, 0, 12, 12, "C")
    b.set(8, 0, 13, "R")
    PX, PZ = (1, 5, 11, 15), (1, 6, 11)
    for y in (1, 2, 3, 4, 6, 7, 8):
        wall = "C" if y == 1 else "P"
        for x in range(1, 16):
            for z in (1, 11):
                b.set(x, y, z, "L" if x in PX else wall)
        for z in range(1, 12):
            for x in (1, 15):
                b.set(x, y, z, "L" if z in PZ else wall)
    for y in (5, 9):
        for x in range(1, 16):
            b.set(x, y, 1, "L"); b.set(x, y, 11, "L")
        for z in range(1, 12):
            b.set(1, y, z, "L"); b.set(15, y, z, "L")
    b.fill(2, 14, 5, 5, 2, 10, "P")           # Zwischendecke
    for y in range(1, 6):
        b.set(14, y, 9, "|")                  # Leiter
    b.set(8, 1, 11, "D"); b.set(8, 2, 11, "D")
    # Fenster Erdgeschoss
    for y in (2, 3):
        for x in (3, 13):
            b.set(x, y, 11, "G")
        for x in (3, 8, 13):
            b.set(x, y, 1, "G")
        for z in (3, 4, 8, 9):
            b.set(1, y, z, "G"); b.set(15, y, z, "G")
    # Fenster Obergeschoss
    for y in (6, 7):
        for x in (3, 8, 13):
            b.set(x, y, 1, "G"); b.set(x, y, 11, "G")
        for z in (3, 9):
            b.set(1, y, z, "G"); b.set(15, y, z, "G")
    # Vordach
    for x in (6, 10):
        for y in (1, 2, 3):
            b.set(x, y, 12, "F")
    b.fill(6, 10, 4, 4, 12, 13, "_")
    b.set(8, 3, 12, "j")
    b.set(6, 1, 13, "T"); b.set(10, 1, 13, "T")
    # Erdgeschoss innen
    for z in range(4, 11):
        b.set(8, 1, z, "r")
    b.set(8, 1, 3, "k")
    for x in (2, 3, 4, 12, 13, 14):
        b.set(x, 1, 2, "S"); b.set(x, 2, 2, "S")
    for x0 in (3, 11):
        for x in range(x0, x0 + 3):
            b.set(x, 1, 6, "="); b.set(x, 1, 5, "^"); b.set(x, 1, 7, "v")
    b.set(2, 1, 10, "B"); b.set(2, 1, 9, "B")
    for p in ((4, 4, 6), (12, 4, 6), (8, 4, 8)):
        b.set(*p, "j")
    # Ratssaal oben
    for x in (2, 3, 4):
        b.set(x, 6, 2, "S"); b.set(x, 7, 2, "S")
    b.set(12, 6, 2, "K"); b.set(14, 6, 2, "B"); b.set(14, 6, 3, "B")
    b.set(8, 6, 3, "k")
    for x in range(6, 11):
        b.set(x, 6, 6, "="); b.set(x, 6, 5, "^"); b.set(x, 6, 7, "v")
    # Rähm, Zugbalken, Giebel, Dach
    for x in (5, 11):
        for z in range(2, 11):
            b.set(x, 9, z, "L")
        b.set(x, 8, 6, "j")
    gable_wall(b, 1, 2, 10, 10); gable_wall(b, 15, 2, 10, 10)
    for x in (1, 15):
        b.set(x, 11, 6, "G"); b.set(x, 12, 6, "G")
    gable_roof(b, 0, 16, 0, 12, 9)
    # Glockenturm
    for y in range(12, 15):
        for x in range(7, 10):
            for z in range(5, 8):
                if (x, z) == (8, 6):
                    b.g[y][z][x] = "."
                    continue
                b.set(x, y, z, "L" if x != 8 and z != 6 else "P")
    b.fill(7, 9, 15, 15, 5, 7, "P")
    for x, z in ((7, 5), (9, 5), (7, 7), (9, 7)):
        b.set(x, 15, z, "L")
        for y in (16, 17, 18):
            b.set(x, y, z, "L")
    for x, z in ((8, 5), (7, 6), (9, 6), (8, 7)):
        b.set(x, 16, z, "F")
    b.set(8, 18, 6, "b")
    b.fill(7, 9, 19, 19, 5, 7, "P")
    for x in range(6, 11):
        for z in range(4, 9):
            if x in (6, 10) or z in (4, 8):
                b.set(x, 19, z, toward(8, 6, x, z))
    for x in range(7, 10):
        for z in range(5, 8):
            b.set(x, 20, z, "P" if (x, z) == (8, 6) else toward(8, 6, x, z))
    b.set(8, 21, 6, "F"); b.set(8, 22, 6, "T")
    return b.rows()


# --- Weitere Bauwerke (Ideenkiste) ----------------------------------------------
exec(open(os.path.join(HERE, "more_builds.py"), encoding="utf-8").read())

# --- Texte -----------------------------------------------------------------------
LH = json.load(open(os.path.join(HERE, "lighthouse-meta.json"), encoding="utf-8"))

BUILDS = [
    (LH, lighthouse()),
    ({
        "id": "schweinestall",
        "title": "Schweinestall",
        "tagline": "Platz für rund 20 Schweine: eine offene Unterstellhütte mit Heu und ein eingezäunter Auslauf mit Schlammsuhle und Wassertrog.",
        "style": "Ebenen-Dorf",
        "difficulty": "Leicht",
        "time": "ca. 30–45 Minuten",
        "intro": [
            "Die Hütte ist zum Auslauf hin offen, damit die Schweine selbst rein- und rausgehen können. Hinten und an den Seiten ist sie geschlossen, mit Bruchsteinsockel, Bretterwänden, Eichenstämmen als Pfosten und einem Satteldach aus Treppen.",
            "Innen haben die Schweine 39 Felder Platz, draußen im Auslauf noch einmal 91. Zusammen sind das gut 130 Felder, genug für etwa 20 Schweine, ohne dass es eng wird.",
        ],
        "steps": [
            {"from": 1, "to": 1, "title": "Boden",
             "text": "Unter die Hütte kommt ein Sockel aus Bruchstein, innen ein Boden aus Brettern. Im Auslauf bleibt das Gras liegen. Für die Schlammsuhle ersetzt du 4 × 3 Grasblöcke durch Schlamm, für den Trog gräbst du drei Blöcke aus und füllst sie mit Wasser. Vor dem Tor liegt ein Trampelpfad."},
            {"from": 2, "to": 4, "title": "Unterstellhütte",
             "text": "Rückwand und Seiten: unten Bruchstein, darüber zwei Lagen Bretter, Eichenstämme an den Ecken und in der Mitte. Die Front zum Auslauf bleibt offen, nur fünf Stämme tragen einen Sturz aus Stämmen in Ebene 4. Innen stehen Strohballen, Fässer und ein Komposter, die Hütte bekommt drei kleine Fenster."},
            {"from": 2, "to": 3, "title": "Auslauf",
             "text": "Ein Zaun schließt den Auslauf an die beiden Seitenwände der Hütte an. Vorne in der Mitte sitzt ein Zauntor. Auf vier Zaunpfosten stehen Laternen, damit nachts keine Monster im Gehege spawnen."},
            {"from": 5, "to": 5, "title": "Balken und Giebel",
             "text": "Über den Wänden liegt eine Lage Bretter. Zwei Zugbalken aus Stämmen laufen quer durch die Hütte, an jedem hängt eine Laterne. Die Giebeldreiecke an beiden Seiten füllst du mit Brettern."},
            {"from": 5, "to": 8, "title": "Dach",
             "text": "Treppenreihen von beiden Seiten, jede Reihe eine Stufe höher und einen Block weiter innen. Oben schließt eine Reihe Eichenholzstufen den First. Das Dach steht an allen Seiten einen Block über."},
        ],
        "tips": [
            "Schweine folgen dir, wenn du Karotten, Kartoffeln oder Rote Bete in der Hand hältst. So lockst du sie ins Gehege.",
            "Mit denselben Pflanzen kannst du zwei Schweine füttern, dann bekommen sie ein Ferkel.",
            "Der Zaun ist für Schweine zu hoch zum Drüberspringen, nur das Tor musst du immer schließen.",
            "Schlamm gibt es ab Version 1.19: Wasserflasche auf Erde benutzen.",
        ],
    }, pigsty()),
    ({
        "id": "dorfbeleuchtung",
        "title": "Dorfbeleuchtung",
        "tagline": "Vier Laternen für Wege und Plätze im Dorf, vom einfachen Pfahl bis zum Bogen über der Straße.",
        "style": "Ebenen-Dorf",
        "difficulty": "Leicht",
        "time": "je Laterne ca. 2 Minuten",
        "intro": [
            "Wo es dunkel ist, spawnen Monster. Ein Dorf braucht deshalb Licht an allen Wegen. Die vier Laternen hier stehen nebeneinander an einem Trampelpfad. Im Bauplan liegt Norden oben, die Laternen stehen von Westen (links) nach Osten (rechts).",
            "Alle vier nutzen dieselben Blöcke wie die Dorfhäuser: Bruchstein als Fuß, Eichenzaun und Eichenstämme als Pfosten. Stell sie ungefähr alle 8 bis 10 Blöcke auf, dann bleibt der Weg nachts hell.",
        ],
        "steps": [
            {"from": 1, "to": 1, "title": "Weg",
             "text": "Der Trampelpfad ist nur zur Orientierung. Er entsteht, wenn du mit einer Schaufel auf Gras klickst."},
            {"from": 2, "to": 5, "title": "Laternenpfahl (ganz links)",
             "text": "Die einfachste Laterne: ein Bruchstein, zwei Zäune, oben eine Laterne. Passt überall an den Wegrand."},
            {"from": 2, "to": 6, "title": "Galgenlaterne (zweite von links)",
             "text": "Auf einen Bruchstein kommen drei Eichenstämme und oben eine Stufe. Ganz oben ragt ein Zaun über den Weg, darunter hängt eine Laterne. Laternen hängst du auf, indem du auf die Unterseite eines Blocks klickst."},
            {"from": 2, "to": 6, "title": "Doppellaterne (dritte von links)",
             "text": "Ein Pfosten aus Bruchstein, zwei Zäunen und einem Stamm. Am Stamm gehen links und rechts zwei Zäune ab, an jedem hängt eine Laterne, eine dritte steht obendrauf. Gut für Plätze und Kreuzungen."},
            {"from": 2, "to": 6, "title": "Laternenbogen (rechts)",
             "text": "Zwei Pfosten links und rechts vom Weg, oben verbunden durch einen Balken aus Stämmen mit einer Reihe Stufen darauf. Darunter hängen zwei Laternen. Ein schöner Dorfeingang."},
        ],
        "tips": [
            "Laternen leuchten mit Stärke 15, genauso hell wie Fackeln, sehen aber schöner aus.",
            "Für eine Laterne brauchst du eine Fackel und acht Eisennuggets.",
            "Statt Bruchstein als Fuß passt auch eine Bruchsteinmauer, dann wirkt der Pfahl schlanker.",
        ],
    }, lighting()),
    ({
        "id": "schmiede",
        "title": "Schmiede",
        "tagline": "Eine offene Werkstatt mit Esse, Lavabecken und Amboss, daneben ein kleines Lager mit Werkbank und Truhen.",
        "style": "Ebenen-Dorf",
        "difficulty": "Mittel",
        "time": "ca. 1 Stunde",
        "intro": [
            "Die Schmiede besteht aus zwei Teilen unter einem gemeinsamen Satteldach. Im Westen liegt ein geschlossenes Lager mit Tür, Fenstern, Fässern und Werkbank. Im Osten ist die Werkstatt zu zwei Seiten offen, damit Rauch und Hitze rauskönnen.",
            "An der steinernen Rückwand sitzt die Esse aus zwei Öfen und einem Schmelzofen, darüber ein Schornstein mit Lagerfeuer, das echten Rauch macht. Davor glüht ein kleines Lavabecken, vorne stehen Schmiedetisch, Amboss und Schleifstein.",
        ],
        "steps": [
            {"from": 1, "to": 1, "title": "Boden",
             "text": "Die ganze Grundfläche wird Bruchstein, nur im Lager liegen Bretter. Vor der Tür im Süden ein Trampelpfad."},
            {"from": 2, "to": 4, "title": "Lager",
             "text": "Ein Raum von 6 × 9 Blöcken: unten Bruchstein, darüber Bretter, Stämme an den Ecken. Die Haustür zeigt nach Süden, eine zweite Tür in der Ostwand führt in die Werkstatt. Innen Fässer, eine Truhe und eine Werkbank."},
            {"from": 2, "to": 4, "title": "Werkstatt und Esse",
             "text": "Die Rückwand der Werkstatt ist ganz aus Bruchstein, weil hier das Feuer ist. Davor stehen Ofen, Schmelzofen und Ofen, darüber zwei Lagen Bruchstein. Das Lavabecken bekommt einen Rand aus Bruchstein, die Lava füllst du mit dem Eimer ein. Die Ost- und Südseite bleiben offen, Stämme tragen einen Balken in Ebene 4."},
            {"from": 5, "to": 5, "title": "Balken",
             "text": "Auf die Wände kommt eine Lage Bretter, quer darüber zwei Zugbalken aus Stämmen. An beiden hängt eine Laterne."},
            {"from": 5, "to": 10, "title": "Giebel und Dach",
             "text": "Die Giebel im Westen und Osten füllst du mit Brettern, jeweils mit einem kleinen Fenster. Das Dach aus Treppen steht an allen Seiten einen Block über und endet oben mit Stufen."},
            {"from": 5, "to": 11, "title": "Schornstein",
             "text": "Über dem Schmelzofen läuft eine Säule aus Bruchstein durch die Rückwand und das Dach nach oben. Oben drauf kommt ein Lagerfeuer, das Rauch aufsteigen lässt."},
        ],
        "tips": [
            "Lava kann Holz in der Nähe anzünden. Halte Bretter und Stämme mindestens zwei Blöcke von der Lava weg.",
            "Ein Dorfbewohner ohne Beruf wird am Schmelzofen zum Rüstungsschmied, am Schleifstein zum Waffenschmied und am Schmiedetisch zum Werkzeugschmied.",
            "Das Lagerfeuer im Schornstein raucht höher, wenn du einen Heuballen darunter setzt.",
        ],
    }, smithy()),
    ({
        "id": "rathaus",
        "title": "Rathaus",
        "tagline": "Ein großes Fachwerk-Rathaus mit zwei Stockwerken, Ratssaal, Vordach und einem Glockenturm auf dem First.",
        "style": "Ebenen-Dorf",
        "difficulty": "Schwer",
        "time": "ca. 2–3 Stunden",
        "intro": [
            "Das Rathaus ist das größte Haus im Dorf: 15 × 11 Blöcke Grundfläche, zwei volle Stockwerke und ein hohes Satteldach. Die Wände folgen dem Muster der Dorfhäuser, mit Bruchstein unten, Brettern dazwischen und Eichenstämmen als Fachwerk.",
            "Unten führt ein roter Teppich vom Eingang zum Lesepult, an den Seiten stehen Bücherregale und zwei Tische mit Stühlen. Oben liegt der Ratssaal mit einem langen Tisch. Auf dem Dach hängt die Dorfglocke in einem offenen Turm.",
        ],
        "steps": [
            {"from": 1, "to": 1, "title": "Fundament",
             "text": "Ein Sockel aus Bruchstein, 15 × 11 Blöcke, innen mit Brettern gefüllt. Vor dem Eingang im Süden kommt noch ein Streifen Bruchstein für das Vordach dazu."},
            {"from": 2, "to": 5, "title": "Erdgeschoss",
             "text": "Die Wände sind vier Blöcke hoch: unten Bruchstein, darüber Bretter. Stämme stehen an den Ecken und als Fachwerk in jeder Wand. Fenster sind zwei Blöcke hoch. Innen: roter Teppich zum Lesepult, Bücherregale, zwei Tische aus oberen Stufen mit Treppen als Stühlen, Fässer und eine Leiter an der Ostwand."},
            {"from": 2, "to": 5, "title": "Vordach",
             "text": "Zwei Zaunpfosten vor der Tür tragen eine Reihe Eichenholzstufen. Darunter hängt eine Laterne, zwei weitere stehen neben dem Weg."},
            {"from": 6, "to": 6, "title": "Zwischendecke",
             "text": "Ein Kranz aus Eichenstämmen über allen Wänden, innen ein Boden aus Brettern. Die Leiter endet bündig im Boden. Unter der Decke hängen drei Laternen."},
            {"from": 7, "to": 9, "title": "Obergeschoss",
             "text": "Drei Blöcke hoch, mit Fenstern in allen Wänden. Im Ratssaal stehen ein langer Tisch mit Stühlen, ein Lesepult, Bücherregale, ein Kartentisch und Fässer."},
            {"from": 10, "to": 10, "title": "Rähm und Zugbalken",
             "text": "Noch ein Kranz aus Stämmen schließt die Wände ab. Zwei Zugbalken laufen quer durch das Haus, an jedem hängt eine Laterne über dem Ratssaal."},
            {"from": 10, "to": 16, "title": "Giebel und Dach",
             "text": "Die Giebel im Westen und Osten werden mit Brettern gefüllt, mit einem hohen Fenster in der Mitte. Das Dach aus Treppen steht überall einen Block über, der First ist eine Reihe Stufen."},
            {"from": 13, "to": 23, "title": "Glockenturm",
             "text": "Mitten auf dem First sitzt ein Turm von 3 × 3 Blöcken. Darüber ist die Glockenstube offen, vier Stämme tragen das Dach, ein Zaun dient als Geländer. Die Glocke hängt unter der Decke. Das Turmdach besteht aus zwei Treppenringen, oben ein Zaun und eine Laterne."},
        ],
        "tips": [
            "Wenn du die Glocke läutest, rennen alle Dorfbewohner in ihre Häuser. Gut, wenn ein Überfall droht.",
            "Ein Dorfbewohner ohne Beruf wird am Lesepult zum Bibliothekar.",
            "Baue erst das Gerüst für das Dach, bevor du den Glockenturm setzt. Der steht hoch über dem Boden.",
            "Die Treppenstühle drehst du, indem du von der passenden Seite aus baust: die hohe Lehne zeigt immer von dir weg.",
        ],
    }, townhall()),
] + MORE

CATEGORY = {
    "dorf-leuchtturm": "Wege & Wasser", "schweinestall": "Tiere", "dorfbeleuchtung": "Dorfleben",
    "schmiede": "Handwerk", "rathaus": "Dorfleben",
}
for meta, _ in BUILDS:
    if "category" not in meta:
        meta["category"] = CATEGORY[meta["id"]]


def emit():
    used_all = []
    parts = []
    for meta, rows in BUILDS:
        used = sorted({c for layer in rows for r in layer for c in r} - {"."})
        palette = {c: PAL[c] for c in used}
        m = dict(meta)
        m.pop("palette", None); m.pop("layers", None)
        js = json.dumps(m, ensure_ascii=False, indent=2)
        js = js[:-2]  # letzte "\n}" weg
        js += ',\n  "palette": {\n'
        js += ",\n".join(f'    {json.dumps(c)}: {json.dumps(PAL[c], ensure_ascii=False)}' for c in used)
        js += '\n  },\n  "layers": [\n'
        for i, layer in enumerate(rows):
            js += f"    [ // Ebene {i + 1}\n"
            js += "".join(f'      "{r}",\n' for r in layer)
            js += "    ],\n"
        js += "  ]\n}"
        parts.append("\n".join("  " + l if l else l for l in js.split("\n")))
    head = open(os.path.join(HERE, "data-header.txt"), encoding="utf-8").read()
    with open(OUT, "w", encoding="utf-8", newline="\n") as f:
        f.write(head + "window.MC_BUILDS = [\n" + ",\n".join(parts) + ",\n];\n")


emit()
for meta, rows in BUILDS:
    print(meta["id"], len(rows), len(rows[0]), len(rows[0][0]))
