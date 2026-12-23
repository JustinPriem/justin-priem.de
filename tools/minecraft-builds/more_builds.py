# Weitere Bauwerke aus der Ideenkiste.
# Wird von gen_builds.py eingelesen (exec) und nutzt dessen Build, PAL,
# gable_roof, gable_wall und toward. Ergebnis: Liste MORE mit (Texte, Ebenen).
#
# Koordinaten: x von Westen nach Osten, z von Norden nach Süden, y = Ebene - 1.
# Eingänge liegen meist im Süden, weil die 3D-Ansicht von Südosten schaut.
import math


def h3(x, y, z):
    """Fester Pseudo-Zufall je Block, damit Muster bei jedem Lauf gleich sind."""
    n = (x * 73856093) ^ (y * 19349663) ^ (z * 83492791)
    n = (n ^ (n >> 13)) * 1274126177
    return (n ^ (n >> 16)) & 0xFFFF


def stone(x, y, z, every=4):
    """Bruchstein, hier und da bemoost."""
    return "M" if h3(x, y, z) % every == 0 else "C"


def rect(x0, x1, z0, z1):
    return [(x, z) for z in range(z0, z1 + 1) for x in range(x0, x1 + 1)]


def ring(x0, x1, z0, z1):
    return [(x, z) for x, z in rect(x0, x1, z0, z1) if x in (x0, x1) or z in (z0, z1)]


def oct_area(x0, z0, n):
    """Quadrat n × n ohne die vier Ecken (Achteck)."""
    x1, z1 = x0 + n - 1, z0 + n - 1
    return [(x, z) for x, z in rect(x0, x1, z0, z1) if (x in (x0, x1)) + (z in (z0, z1)) < 2]


def oct_ring(x0, z0, n):
    """Rand des Achtecks, die schrägen Ecken nach innen geschlossen."""
    x1, z1 = x0 + n - 1, z0 + n - 1
    edge = [(x, z) for x, z in oct_area(x0, z0, n) if x in (x0, x1) or z in (z0, z1)]
    diag = [(x0 + 1, z0 + 1), (x1 - 1, z0 + 1), (x0 + 1, z1 - 1), (x1 - 1, z1 - 1)]
    return edge + diag


def toward_top(cx, cz, x, z):
    """Verkehrt herum gesetzte Treppe, deren volle Seite zur Mitte zeigt (Konsole)."""
    dx, dz = x - cx, z - cz
    if abs(dz) >= abs(dx):
        return "2" if dz < 0 else "8"
    return "6" if dx < 0 else "4"


def ring_roof(b, x0, x1, z0, z1, y, cap="P", fill=None):
    """Zeltdach: Treppenringe, die nach oben enger werden."""
    cx, cz = (x0 + x1) / 2, (z0 + z1) / 2
    while x1 - x0 >= 2 and z1 - z0 >= 2:
        for x, z in ring(x0, x1, z0, z1):
            b.set(x, y, z, toward(cx, cz, x, z))
        if fill:
            for x, z in rect(x0 + 1, x1 - 1, z0 + 1, z1 - 1):
                b.set(x, y, z, fill)
        x0 += 1; x1 -= 1; z0 += 1; z1 -= 1; y += 1
    for x, z in rect(x0, x1, z0, z1):
        b.set(x, y, z, cap)
    return y


def ground(b, ch="#"):
    b.fill(0, b.W - 1, 0, 0, 0, b.D - 1, ch)


def post_lantern(b, x, z, base="F", y=1):
    b.set(x, y, z, base)
    b.set(x, y + 1, z, "T")


# --- Windmühle -----------------------------------------------------------------
def windmill():
    b = Build(15, 12, 19)
    ground(b)
    low = oct_ring(4, 1, 7)
    corners = {(5, 1), (9, 1), (4, 2), (10, 2), (4, 6), (10, 6), (5, 7), (9, 7)}
    for x, z in oct_area(4, 1, 7):
        b.set(x, 0, z, "C")
    for y in range(1, 9):
        for x, z in low:
            b.set(x, y, z, "C" if y <= 2 else ("L" if (x, z) in corners else "P"))
    for y in range(1, 9):
        b.set(7, y, 2, "L")                       # Säule für die Leiter
    for y in range(1, 14):
        b.set(7, y, 3, "H")
    b.set(7, 1, 7, "D"); b.set(7, 2, 7, "D")
    b.set(4, 4, 4, "G"); b.set(10, 4, 4, "G"); b.set(7, 5, 1, "G")
    b.set(4, 6, 4, "G"); b.set(10, 6, 4, "G")
    # Einrichtung unten
    for p in ((5, 1, 4), (5, 1, 5), (5, 2, 4)):
        b.set(*p, "B")
    for p in ((9, 1, 3), (9, 1, 4), (9, 2, 3)):
        b.set(*p, "Y")
    b.set(6, 1, 3, "N")
    b.set(6, 8, 5, "j"); b.set(8, 8, 5, "j")
    # Konsolen und Galerie
    gal = oct_ring(3, 0, 9)
    for x, z in gal:
        b.set(x, 8, z, toward_top(7, 4, x, z))
    for x, z in oct_area(3, 0, 9):
        b.set(x, 9, z, "P")
    for x, z in low:
        b.set(x, 9, z, "L")
    b.set(7, 9, 3, "H")
    for x, z in gal:
        b.set(x, 10, z, "F")
    # Oberer Turm
    for y in range(10, 14):
        for x, z in ring(5, 9, 2, 6):
            b.set(x, y, z, "L" if x in (5, 9) and z in (2, 6) else "P")
    b.set(7, 10, 6, "D"); b.set(7, 11, 6, "D")
    b.set(5, 11, 4, "G"); b.set(9, 11, 4, "G")
    b.set(6, 10, 4, "Z"); b.set(8, 10, 4, "B"); b.set(8, 13, 5, "j")
    # Kappe
    ring_roof(b, 4, 10, 1, 7, 14, cap="P", fill="P")
    b.set(7, 17, 4, "_")
    # Welle und Flügel
    for z in (6, 7, 8, 9, 10):
        b.set(7, 12, z, "L")
    for y in range(13, 19):
        b.set(7, y, 10, "F")
    for y in range(14, 19):
        b.set(8, y, 10, "a")
    for x in range(8, 14):
        b.set(x, 12, 10, "F")
    for x in range(9, 14):
        b.set(x, 11, 10, "a")
    for y in range(6, 12):
        b.set(7, y, 10, "F")
    for y in range(6, 11):
        b.set(6, y, 10, "a")
    for x in range(1, 7):
        b.set(x, 12, 10, "F")
    for x in range(1, 6):
        b.set(x, 13, 10, "a")
    # Draußen
    for z in (8, 9, 10, 11):
        b.set(7, 0, z, "R")
    for p in ((12, 1, 5), (12, 1, 6), (13, 1, 6), (12, 2, 6)):
        b.set(*p, "Y")
    post_lantern(b, 3, 10); post_lantern(b, 11, 10)
    return b.rows()


# --- Getreidefelder -------------------------------------------------------------
def fields():
    b = Build(23, 13, 4)
    ground(b)
    for fx in (0, 12):
        for x, z in ring(fx, fx + 10, 1, 11):
            b.set(x, 0, z, "L")
        for x, z in rect(fx + 1, fx + 9, 2, 10):
            b.set(x, 0, z, "h")
        b.set(fx + 5, 0, 6, "~")
    for z in range(13):
        b.set(11, 0, z, "R")
    for x in range(23):
        b.set(x, 0, 12, "R")
    for x, z in rect(1, 9, 2, 10):
        if (x, z) != (5, 6):
            b.set(x, 1, z, "i")
    for x, z in rect(13, 21, 2, 10):
        if (x, z) == (17, 6):
            continue
        b.set(x, 1, z, "l" if z <= 4 else ("o" if z <= 7 else "p"))
    # Vogelscheuche
    b.set(3, 1, 4, "F"); b.set(3, 2, 4, "Y"); b.set(2, 2, 4, "F"); b.set(4, 2, 4, "F"); b.set(3, 3, 4, "t")
    for x in (0, 10, 12, 22):
        post_lantern(b, x, 1)
        post_lantern(b, x, 11)
    for p in ((1, 1, 0), (2, 1, 0), (1, 2, 0)):
        b.set(*p, "Y")
    b.set(9, 1, 0, "Q"); b.set(13, 1, 0, "Q")
    b.set(20, 1, 0, "B"); b.set(21, 1, 0, "B")
    return b.rows()


# --- Gemüsegarten ----------------------------------------------------------------
def garden():
    b = Build(11, 9, 3)
    ground(b)
    for x, z in ring(0, 10, 0, 8):
        b.set(x, 1, z, "F")
    b.set(5, 1, 8, "g")
    for z in range(1, 9):
        b.set(5, 0, z, "R")
    for x, z in rect(1, 4, 1, 6):
        b.set(x, 0, z, "h")
        b.set(x, 1, z, "l" if z <= 3 else "o")
    b.set(2, 0, 3, "~"); b.g[1][3][2] = "."
    for x, z in rect(6, 9, 1, 3):
        b.set(x, 0, z, "h")
        b.set(x, 1, z, "p")
    b.set(8, 0, 2, "~"); b.g[1][2][8] = "."
    for p in ((6, 1, 4), (8, 1, 5)):
        b.set(*p, "q")
    for p in ((7, 1, 6), (9, 1, 4)):
        b.set(*p, "u")
    b.set(4, 1, 7, "Q"); b.set(6, 1, 7, "B"); b.set(1, 1, 7, "O"); b.set(9, 1, 7, "O")
    for x, z in ((0, 0), (10, 0), (0, 8), (10, 8)):
        b.set(x, 2, z, "T")
    return b.rows()


# --- Imkerei --------------------------------------------------------------------
def apiary():
    b = Build(13, 13, 4)
    ground(b)
    for x, z in ring(0, 12, 0, 12):
        b.set(x, 1, z, "F")
    b.set(6, 1, 12, "g")
    for x, z in ((0, 0), (12, 0), (0, 12), (12, 12)):
        b.set(x, 2, z, "T")
    for z in range(4, 13):
        b.set(6, 0, z, "R")
    # Unterstand
    for x, z in ((4, 1), (8, 1), (4, 3), (8, 3)):
        b.set(x, 1, z, "L"); b.set(x, 2, z, "L")
    for x in (5, 6, 7):
        b.set(x, 1, 1, "P"); b.set(x, 2, 1, "P")
    b.set(5, 1, 2, "B"); b.set(7, 1, 2, "B"); b.set(5, 2, 2, "B"); b.set(6, 1, 2, "N")
    b.fill(3, 9, 3, 3, 0, 4, "_")
    b.set(6, 2, 3, "j")
    # Bienenstöcke über Lagerfeuern
    hives = ((2, 6), (10, 6), (2, 10), (10, 10))
    for x, z in hives:
        b.set(x, 1, z, "*"); b.set(x, 2, z, "y")
    flowers = "z013"
    for x, z in rect(1, 11, 1, 11):
        if b.g[1][z][x] != "." or x == 6 or (3 <= x <= 9 and z <= 4):
            continue
        if h3(x, 1, z) % 3 == 0:
            b.set(x, 1, z, flowers[h3(z, 2, x) % 4])
    return b.rows()


# --- Pferdestall ---------------------------------------------------------------
def stable():
    b = Build(19, 18, 9)
    ground(b)
    for x, z in rect(1, 17, 1, 7):
        b.set(x, 0, z, "C")
    for x, z in rect(2, 16, 2, 6):
        b.set(x, 0, z, "P")
    for y in (1, 2, 3):
        for x, z in ring(1, 17, 1, 7):
            post = (z in (1, 7) and x in (1, 5, 9, 13, 17)) or (x in (1, 17) and z in (1, 4, 7))
            b.set(x, y, z, "L" if post else ("C" if y == 1 else "P"))
        for z in range(2, 7):
            b.set(13, y, z, "P")
    b.set(13, 1, 6, "D"); b.set(13, 2, 6, "D")
    b.set(7, 1, 7, "D"); b.set(7, 2, 7, "D")
    b.set(15, 1, 7, "D"); b.set(15, 2, 7, "D")
    for x in (3, 7, 11, 15):
        b.set(x, 2, 1, "G")
    for z in (3, 5):
        b.set(1, 2, z, "G"); b.set(17, 2, z, "G")
    # Boxen
    for x in (5, 9):
        for z in (2, 3, 4):
            b.set(x, 1, z, "F")
    for x in range(2, 13):
        b.set(x, 1, 5, "g" if x in (3, 7, 11) else "F")
    for x in (2, 6, 10):
        b.set(x, 1, 2, "Y")
    for x in (4, 8, 12):
        b.set(x, 1, 2, "J")
    # Sattelkammer
    b.set(14, 1, 2, "N"); b.set(15, 1, 2, "N"); b.set(16, 1, 2, "B"); b.set(16, 1, 3, "B"); b.set(16, 1, 5, "Y")
    # Balken, Giebel, Dach
    for x in range(1, 18):
        b.set(x, 4, 1, "P"); b.set(x, 4, 7, "P")
    for x in (5, 9, 13, 15):
        for z in range(2, 7):
            b.set(x, 4, z, "L")
    b.set(5, 3, 6, "j"); b.set(9, 3, 6, "j"); b.set(15, 3, 4, "j")
    gable_wall(b, 1, 1, 7, 4); gable_wall(b, 17, 1, 7, 4)
    b.set(1, 6, 4, "G"); b.set(17, 6, 4, "G")
    gable_roof(b, 0, 18, 0, 8, 4)
    # Koppel
    for z in range(8, 17):
        b.set(1, 1, z, "F"); b.set(17, 1, z, "F")
    for x in range(1, 18):
        b.set(x, 1, 16, "F")
    b.set(9, 1, 16, "g")
    b.set(9, 0, 17, "R")
    for x, z in ((1, 16), (17, 16), (1, 8), (17, 8)):
        b.set(x, 2, z, "T")
    b.set(14, 0, 12, "~"); b.set(15, 0, 12, "~")
    b.set(3, 1, 13, "Y"); b.set(4, 1, 13, "Y"); b.set(3, 2, 13, "Y")
    return b.rows()


# --- Schafweide mit Scheune -------------------------------------------------------
def sheep_barn():
    b = Build(13, 17, 10)
    ground(b)
    for x, z in rect(2, 10, 1, 7):
        b.set(x, 0, z, "C")
    for x, z in rect(3, 9, 2, 6):
        b.set(x, 0, z, "P")
    for y in range(1, 5):
        for x, z in ring(2, 10, 1, 7):
            post = (z in (1, 7) and x in (2, 6, 10)) or (x in (2, 10) and z in (1, 4, 7))
            b.set(x, y, z, "L" if post else ("C" if y == 1 else "P"))
    for y in range(1, 4):
        for x in range(4, 9):
            b.g[y][7][x] = "."                     # offene Front
        b.set(3, y, 7, "L"); b.set(9, y, 7, "L")
    for x in range(3, 10):
        b.set(x, 4, 7, "L")
    b.set(2, 2, 3, "G"); b.set(10, 2, 3, "G"); b.set(2, 2, 5, "G"); b.set(10, 2, 5, "G")
    # Heuboden
    for x, z in rect(3, 9, 2, 4):
        b.set(x, 4, z, "P")
    for y in range(1, 5):
        b.set(9, y, 2, "H")
    for x in range(3, 9):
        b.set(x, 5, 2, "Y")
    for x in (3, 4, 5):
        b.set(x, 5, 3, "Y")
    b.set(3, 6, 2, "Y"); b.set(4, 6, 2, "Y")
    # Unten
    b.set(3, 1, 2, "5"); b.set(4, 1, 2, "N"); b.set(5, 1, 2, "N"); b.set(3, 1, 3, "B")
    b.set(7, 1, 2, "a"); b.set(8, 1, 2, "c"); b.set(7, 2, 2, "d"); b.set(8, 2, 2, "f"); b.set(7, 3, 2, "a")
    b.set(6, 3, 4, "j")
    # Dach
    for x in range(2, 11):
        b.set(x, 5, 1, "P"); b.set(x, 5, 7, "P")
    gable_wall(b, 2, 1, 7, 5); gable_wall(b, 10, 1, 7, 5)
    b.set(2, 7, 4, "G"); b.set(10, 7, 4, "G")
    gable_roof(b, 1, 11, 0, 8, 5)
    # Weide
    for z in range(7, 16):
        b.set(0, 1, z, "F"); b.set(12, 1, z, "F")
    for x in range(13):
        b.set(x, 1, 15, "F")
    b.set(1, 1, 7, "F"); b.set(11, 1, 7, "F")
    b.set(6, 1, 15, "g"); b.set(6, 0, 16, "R")
    for x, z in ((0, 15), (12, 15), (0, 7), (12, 7)):
        b.set(x, 2, z, "T")
    b.set(3, 0, 12, "~"); b.set(4, 0, 12, "~")
    b.set(9, 1, 11, "Y"); b.set(10, 1, 11, "Y"); b.set(9, 2, 11, "Y")
    return b.rows()


# --- Dorfbrunnen -------------------------------------------------------------------
def well():
    b = Build(11, 11, 8)
    ground(b)
    for x, z in rect(1, 9, 1, 9):
        b.set(x, 0, z, "?")
    for i in range(11):
        b.set(5, 0, i, "R"); b.set(i, 0, 5, "R")
    for x, z in ring(3, 7, 3, 7):
        b.set(x, 0, z, "C"); b.set(x, 1, z, stone(x, 1, z))
    for x, z in rect(4, 6, 4, 6):
        b.set(x, 0, z, "~"); b.set(x, 1, z, "~")
    for x, z in ((3, 3), (7, 3), (3, 7), (7, 7)):
        b.set(x, 2, z, "F"); b.set(x, 3, z, "F")
    for x in range(3, 8):
        b.set(x, 4, 3, "L"); b.set(x, 4, 7, "L")
    for z in range(4, 7):
        b.set(5, 4, z, "L")
    b.set(5, 3, 5, "j")
    gable_roof(b, 2, 8, 2, 8, 4)
    for x in (3, 7):
        for z in (4, 5, 6):
            b.set(x, 5, z, "P")
        b.set(x, 6, 5, "P")
    # Bänke
    for x in (3, 4, 6, 7):
        b.set(x, 1, 9, "v"); b.set(x, 1, 1, "^")
    for z in (3, 4, 6, 7):
        b.set(1, 1, z, "<"); b.set(9, 1, z, ">")
    for x, z in ((1, 1), (9, 1), (1, 9), (9, 9)):
        b.set(x, 1, z, "@"); b.set(x, 2, z, "T")
    b.set(8, 1, 2, "J")
    b.set(2, 1, 8, "O"); b.set(8, 1, 8, "O")
    return b.rows()


# --- Marktplatz --------------------------------------------------------------------
def market():
    b = Build(15, 15, 5)
    ground(b)
    for x, z in rect(1, 13, 1, 13):
        b.set(x, 0, z, "R")
    for x, z in rect(6, 8, 6, 8):
        b.set(x, 0, z, "C")
    b.set(7, 1, 7, "C"); b.set(7, 2, 7, "F"); b.set(7, 3, 7, "F"); b.set(7, 4, 7, "T")

    def stall(a, back, front, job, c1, c2, side):
        mid = (back + front) // 2
        for x in (a, a + 2):
            for z in (back, front):
                b.set(x, 1, z, "F"); b.set(x, 2, z, "F")
        b.set(a + 1, 1, back, job)
        b.set(a + 1, 1, front, "=")
        b.set(a, 1, mid, side[0]); b.set(a + 2, 1, mid, side[1])
        for x in range(a, a + 3):
            for z in range(min(back, front), max(back, front) + 1):
                b.set(x, 3, z, c2 if x == a + 1 else c1)
            awning = front + (1 if front > back else -1)
            b.set(x, 3, awning, c1 if x != a + 1 else c2)

    stall(2, 1, 3, "7", "c", "a", "BN")    # Metzger
    stall(10, 1, 3, "B", "d", "a", "BJ")   # Fischer
    stall(2, 13, 11, "5", "f", "a", "af")  # Schäfer
    stall(10, 13, 11, "Q", "c", "d", "qu")  # Bauer
    for x, z in ((1, 1), (13, 1), (1, 13), (13, 13)):
        b.set(x, 1, z, "F"); b.set(x, 2, z, "T")
    for p in ((6, 1, 2), (6, 1, 3), (6, 2, 2)):
        b.set(*p, "Y")
    b.set(8, 1, 12, "q"); b.set(8, 1, 11, "q"); b.set(8, 2, 12, "q")
    b.set(1, 1, 7, "B"); b.set(1, 1, 8, "B"); b.set(13, 1, 6, "B")
    return b.rows()


# --- Taverne -------------------------------------------------------------------------
def tavern():
    b = Build(13, 12, 16)
    ground(b)
    for x, z in rect(1, 11, 1, 9):
        b.set(x, 0, z, "C")
    for x, z in rect(2, 10, 2, 8):
        b.set(x, 0, z, "P")
    posts_x, posts_z = (1, 4, 8, 11), (1, 5, 9)

    def wall(y, low):
        for x, z in ring(1, 11, 1, 9):
            post = (z in (1, 9) and x in posts_x) or (x in (1, 11) and z in posts_z)
            b.set(x, y, z, "L" if post else (low if y == 1 else "P"))
    for y in (1, 2, 3):
        wall(y, "C")
    for x, z in ring(1, 11, 1, 9):
        b.set(x, 4, z, "L")
    for x, z in rect(2, 10, 2, 8):
        b.set(x, 4, z, "P")
    for y in (5, 6, 7):
        wall(y, "P")
    for x, z in ring(1, 11, 1, 9):
        b.set(x, 8, z, "L")
    # Tür, Fenster, Schild
    b.set(6, 1, 9, "D"); b.set(6, 2, 9, "D")
    for x in (3, 9):
        b.set(x, 2, 9, "G")
    b.set(6, 2, 1, "G")
    for z in (3, 7):
        b.set(1, 2, z, "G")
    b.set(11, 2, 4, "G")
    for x in (3, 6, 9):
        b.set(x, 6, 9, "G"); b.set(x, 6, 1, "G")
    for z in (3, 7):
        b.set(1, 6, z, "G"); b.set(11, 6, z, "G")
    b.set(6, 3, 10, ";")
    post_lantern(b, 4, 10); post_lantern(b, 8, 10)
    b.set(6, 0, 10, "R"); b.set(6, 0, 11, "R")
    # Gaststube
    for p in ((8, 1, 2), (9, 1, 2), (10, 1, 2), (8, 2, 2), (10, 2, 2)):
        b.set(*p, "B")
    for x in (7, 8, 9):
        b.set(x, 1, 4, "B")
    b.set(8, 2, 4, "9")
    for tx, tz in ((4, 3), (4, 7), (8, 7)):
        b.set(tx, 1, tz, "="); b.set(tx - 1, 1, tz, "<"); b.set(tx + 1, 1, tz, ">")
    b.set(4, 3, 5, "j"); b.set(8, 3, 6, "j")
    for y in range(1, 5):
        b.set(10, y, 7, "|")
    # Kamin
    b.set(2, 1, 5, "*")
    for p in ((2, 1, 4), (2, 1, 6), (2, 2, 4), (2, 2, 6), (2, 3, 4), (2, 3, 5), (2, 3, 6)):
        b.set(*p, "C")
    # Gästezimmer
    for x in (3, 6, 9):
        b.set(x, 5, 2, "["); b.set(x, 5, 3, "]")
    for x in (4, 7, 10):
        b.set(x, 5, 2, "N")
    for x in range(3, 9):
        b.set(x, 5, 6, "r")
    for z in range(2, 9):
        b.set(6, 8, z, "L")
    b.set(6, 7, 5, "j")
    # Dach und Schornstein
    gable_roof(b, 0, 12, 0, 10, 8)
    gable_wall(b, 1, 2, 8, 9); gable_wall(b, 11, 2, 8, 9)
    b.set(11, 10, 5, "G")
    for y in range(1, 15):
        b.set(1, y, 5, "C")
    b.set(1, 15, 5, "*")
    return b.rows()


# --- Kapelle ------------------------------------------------------------------------
def chapel():
    b = Build(11, 17, 18)
    ground(b)
    for x, z in rect(2, 8, 1, 11) + rect(3, 7, 11, 15):
        b.set(x, 0, z, "C")
    for x, z in rect(3, 7, 2, 10) + rect(4, 6, 12, 14):
        b.set(x, 0, z, "&")
    # Kirchenschiff
    for y in range(1, 6):
        for x, z in ring(2, 8, 1, 11):
            corner = x in (2, 8) and z in (1, 11)
            b.set(x, y, z, "&" if (y == 1 or corner) else stone(x, y, z))
    for z in (3, 6, 9):
        for y in (2, 3, 4):
            b.set(2, y, z, "G"); b.set(8, y, z, "G")
    b.set(5, 3, 1, "G"); b.set(5, 4, 1, "G")
    # Dach (First in Nord-Süd-Richtung)
    tower = lambda x, y, z: 3 <= x <= 7 and z >= 11 and y <= 12
    for i in range(5):
        y = 6 + i
        for z in range(0, 12):
            if i < 4:
                if not tower(1 + i, y, z):
                    b.set(1 + i, y, z, ">")
                if not tower(9 - i, y, z):
                    b.set(9 - i, y, z, "<")
            elif not tower(5, y, z):
                b.set(5, y, z, "_")
    for i in range(4):
        for x in range(2 + i, 9 - i):
            b.set(x, 6 + i, 1, stone(x, 6 + i, 1))
            if not tower(x, 6 + i, 11):
                b.set(x, 6 + i, 11, "C")
    b.set(5, 7, 1, "G")
    # Innen
    for z in range(4, 11):
        b.set(5, 1, z, "r")
    for z in range(5, 10):
        for x in (3, 4, 6, 7):
            b.set(x, 1, z, "v")
    for x in (4, 5, 6):
        b.set(x, 1, 2, "&")
    b.set(4, 2, 2, "ü"); b.set(6, 2, 2, "ü"); b.set(5, 2, 2, "9")
    b.set(5, 1, 3, "k")
    b.set(5, 9, 4, "j"); b.set(5, 9, 8, "j")
    # Turm
    for y in range(1, 10):
        for x, z in ring(3, 7, 11, 15):
            corner = x in (3, 7) and z in (11, 15)
            b.set(x, y, z, "&" if corner else stone(x, y, z))
    for y in (1, 2):
        b.g[y][11][5] = "."
        b.set(5, y, 15, "D")
    b.set(5, 5, 15, "G"); b.set(5, 7, 15, "G")
    b.set(3, 5, 13, "G"); b.set(7, 5, 13, "G")
    for y in range(1, 10):
        b.set(4, y, 12, "H")
    for x, z in rect(4, 6, 12, 14):
        if (x, z) != (4, 12):
            b.set(x, 9, z, "P")
    for y in (10, 11):
        for x, z in ((3, 11), (7, 11), (3, 15), (7, 15)):
            b.set(x, y, z, "&")
    for x, z in ring(3, 7, 11, 15):
        if not (x in (3, 7) and z in (11, 15)):
            b.set(x, 10, z, "F")
    b.fill(3, 7, 12, 12, 11, 15, "&")
    b.set(5, 11, 13, "b")
    ring_roof(b, 2, 8, 10, 16, 13, cap="P", fill="P")
    b.set(5, 16, 13, "F"); b.set(5, 17, 13, "T")
    b.set(5, 0, 16, "R")
    return b.rows()


# --- Bibliothek ------------------------------------------------------------------
def library():
    b = Build(13, 13, 15)
    ground(b)
    for x, z in rect(1, 11, 1, 11):
        b.set(x, 0, z, "C")
    for x, z in rect(2, 10, 2, 10):
        b.set(x, 0, z, "P")
    for y in range(1, 8):
        for x, z in ring(1, 11, 1, 11):
            post = (x in (1, 6, 11) and z in (1, 11)) or (z in (1, 6, 11) and x in (1, 11))
            if y == 4:
                b.set(x, y, z, "L")
            else:
                b.set(x, y, z, "L" if post else ("C" if y == 1 else "P"))
    b.set(6, 1, 11, "D"); b.set(6, 2, 11, "D")
    for x in (3, 9):
        b.set(x, 2, 11, "G"); b.set(x, 3, 11, "G")
    for x in (4, 8):
        b.set(x, 5, 11, "G"); b.set(x, 6, 11, "G")
    for y in (2, 3, 5, 6):
        b.set(1, y, 7, "G"); b.set(11, y, 7, "G")
    b.set(6, 5, 1, "G"); b.set(6, 6, 1, "G")
    # Regale an den Wänden
    for y in (1, 2, 3, 5, 6):
        for z in range(3, 10):
            if z != 7:
                b.set(2, y, z, "S"); b.set(10, y, z, "S")
        for x in range(2, 11):
            if not (y >= 5 and x == 6):
                b.set(x, y, 2, "S")
    # Zaubertisch mit 15 Regalen
    b.set(6, 1, 6, "!")
    for x, z in ring(4, 8, 4, 8):
        if (x, z) != (6, 8):
            b.set(x, 1, z, "S")
    b.set(3, 1, 3, "k"); b.set(9, 1, 3, "k")
    # Galerie
    for x, z in rect(2, 10, 2, 10):
        if not (5 <= x <= 7 and 5 <= z <= 7):
            b.set(x, 4, z, "P")
    for y in range(1, 5):
        b.set(3, y, 9, "ä")
    for x, z in ring(4, 8, 4, 8):
        b.set(x, 5, z, "F")
    for x, z in ((3, 3), (9, 3), (9, 9)):
        b.set(x, 3, z, "j")
    # Dach
    for x, z in ring(1, 11, 1, 11):
        b.set(x, 8, z, "P")
    ring_roof(b, 0, 12, 0, 12, 8, cap="P")
    b.set(6, 13, 6, "j")
    b.set(6, 0, 12, "R")
    return b.rows()


# --- Baumhaus ----------------------------------------------------------------------
def treehouse():
    b = Build(22, 14, 17)
    ground(b)
    trunk = rect(5, 6, 6, 7)

    def canopy(cx, cy, cz, rx, ry, rz, ymin):
        for y in range(ymin, b.H):
            for z in range(b.D):
                for x in range(b.W):
                    d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 + ((z - cz) / rz) ** 2
                    if d <= 1 and b.g[y][z][x] == "." and h3(x, y, z) % 7:
                        b.set(x, y, z, "I")
    for y in range(1, 14):
        for x, z in trunk:
            b.set(x, y, z, "L")
    for y in range(1, 8):
        b.set(5, y, 8, "H")
    for x, z in ((1, 2), (10, 2), (1, 11), (10, 11)):
        for y in range(1, 7):
            b.set(x, y, z, "L")
    for x, z in rect(1, 10, 2, 11):
        if (x, z) not in trunk and (x, z) != (5, 8):
            b.set(x, 7, z, "P")
    for x, z in ring(1, 10, 2, 11):
        if (x, z) != (10, 7):
            b.set(x, 8, z, "F")
    for x, z in ((1, 2), (10, 2), (1, 11), (10, 11)):
        b.set(x, 9, z, "T")
    # Haus
    for y in (8, 9, 10):
        for x, z in ring(3, 8, 4, 9):
            b.set(x, y, z, "L" if x in (3, 8) and z in (4, 9) else "P")
    b.set(8, 8, 7, "D"); b.set(8, 9, 7, "D")
    for p in ((3, 9, 6), (5, 9, 4), (4, 9, 9), (6, 9, 9)):
        b.set(*p, "G")
    b.set(4, 8, 5, "["); b.set(4, 8, 6, "]")
    b.set(7, 8, 5, "N"); b.set(6, 8, 5, "x")
    for x, z in rect(2, 9, 3, 10):
        if (x, z) not in trunk:
            b.set(x, 11, z, "_")
    b.set(7, 10, 8, "j")
    # Hängebrücke und zweiter Baum
    b.set(11, 7, 7, "P"); b.set(15, 7, 7, "P")
    for x in (12, 13, 14):
        b.set(x, 7, 7, "_")
    for x in range(11, 15):
        b.set(x, 8, 6, "F"); b.set(x, 8, 8, "F")
    for y in range(1, 13):
        b.set(17, y, 7, "L")
    for x, z in rect(15, 19, 5, 9):
        if (x, z) != (17, 7):
            b.set(x, 7, z, "P")
    for x, z in ring(15, 19, 5, 9):
        if (x, z) != (15, 7):
            b.set(x, 8, z, "F")
    for x, z in ((15, 5), (19, 5), (15, 9), (19, 9)):
        b.set(x, 9, z, "T")
    b.set(18, 8, 6, "B")
    canopy(5.5, 13.5, 6.5, 5.6, 3.6, 5.2, 12)
    canopy(17, 12, 7, 3.6, 2.6, 3.4, 10)
    return b.rows()


# --- Teich mit Seerosen -------------------------------------------------------------
def pond():
    b = Build(13, 11, 3)
    ground(b)
    water = set()
    for x, z in rect(0, 12, 0, 10):
        d = ((x - 6) / 4.7) ** 2 + ((z - 5) / 3.4) ** 2
        if d <= 1 and (x, z) not in ((10, 3), (2, 7), (9, 8)):
            water.add((x, z))
    water |= {(11, 5), (6, 1)}
    for x, z in water:
        b.set(x, 0, z, "~")
    for x, z in ((4, 4), (5, 6), (7, 3), (8, 5), (3, 6)):
        b.set(x, 1, z, "/")
    # Steg vom Südufer
    for z in (6, 7, 8):
        b.set(9, 1, z, "_")
    b.set(9, 0, 6, "L")
    b.set(4, 1, 9, "v"); b.set(5, 1, 9, "v")
    for x, z in ((2, 3), (3, 2), (11, 4), (9, 2)):
        b.set(x, 1, z, "$"); b.set(x, 2, z, "$")
    post_lantern(b, 2, 9); post_lantern(b, 11, 2)
    flowers = "z013"
    for x, z in rect(0, 12, 0, 10):
        if b.g[1][z][x] != "." or (x, z) in water:
            continue
        near = any((x + dx, z + dz) in water for dx in (-1, 0, 1) for dz in (-1, 0, 1))
        if not near and h3(x, 1, z) % 4 == 0:
            b.set(x, 1, z, flowers[h3(z, 3, x) % 4])
    return b.rows()


# --- Hafen ---------------------------------------------------------------------------
def harbour():
    b = Build(17, 16, 8)
    ground(b)
    for x in range(17):
        b.set(x, 0, 6, stone(x, 0, 6))
        for z in range(7, 16):
            b.set(x, 0, z, "~")
    # Steg
    for x, z in rect(9, 11, 7, 13) + rect(6, 14, 13, 14):
        b.set(x, 0, z, "P")
    for x, z in ((9, 7), (11, 7), (6, 14), (14, 14)):
        post_lantern(b, x, z)
    b.set(9, 1, 10, "F"); b.set(11, 1, 10, "F")
    b.set(8, 1, 13, "B"); b.set(7, 1, 13, "B"); b.set(7, 2, 13, "B"); b.set(12, 1, 13, "N")
    # Fischerhütte
    for x, z in rect(1, 7, 1, 5):
        b.set(x, 0, z, "C" if (x, z) in ring(1, 7, 1, 5) else "P")
    for y in (1, 2, 3):
        for x, z in ring(1, 7, 1, 5):
            corner = x in (1, 7) and z in (1, 5)
            b.set(x, y, z, "L" if corner else ("C" if y == 1 else "P"))
    b.set(4, 1, 5, "D"); b.set(4, 2, 5, "D")
    b.set(2, 2, 5, "G"); b.set(6, 2, 5, "G"); b.set(1, 2, 3, "G"); b.set(7, 2, 3, "G")
    for p in ((2, 1, 2), (2, 1, 3), (2, 2, 2)):
        b.set(*p, "B")
    b.set(6, 1, 2, "N"); b.set(5, 1, 2, "x"); b.set(6, 1, 4, "J")
    for x in range(1, 8):
        b.set(x, 4, 1, "P"); b.set(x, 4, 5, "P")
    for x in range(2, 7):
        b.set(x, 4, 3, "L")
    b.set(4, 3, 3, "j")
    gable_wall(b, 1, 1, 5, 4); gable_wall(b, 7, 1, 5, 4)
    gable_roof(b, 0, 8, 0, 6, 4)
    b.set(4, 0, 6, "R")
    post_lantern(b, 3, 6, base="F")
    return b.rows()


# --- Steinbrücke ------------------------------------------------------------------------
def bridge():
    b = Build(9, 19, 6)
    ground(b)
    for x, z in rect(0, 8, 5, 13):
        b.set(x, 0, z, "~")
    for z in list(range(0, 5)) + list(range(14, 19)):
        b.set(4, 0, z, "R")
    for x in range(2, 7):
        S = lambda y, z: b.set(x, y, z, stone(x, y, z))
        S(0, 5); S(0, 13)
        b.set(x, 1, 1, "s"); S(1, 2); b.set(x, 2, 2, "s")
        S(1, 3); S(2, 3); b.set(x, 3, 3, "s")
        for z in (4, 14):
            S(1, z); S(2, z)
        S(1, 15); S(2, 15); b.set(x, 3, 15, "n")
        S(1, 16); b.set(x, 2, 16, "n")
        b.set(x, 1, 17, "n")
        # Bogen
        S(1, 5); S(1, 13); b.set(x, 1, 6, "ň"); b.set(x, 1, 12, "š")
        S(2, 5); S(2, 6); S(2, 12); S(2, 13); b.set(x, 2, 7, "ň"); b.set(x, 2, 11, "š")
        for z in range(4, 15):
            S(3, z)
    for z in range(4, 15):
        b.set(2, 4, z, "@"); b.set(6, 4, z, "@")
    for x, z in ((2, 4), (6, 4), (2, 14), (6, 14)):
        b.set(x, 5, z, "T")
    b.set(4, 0, 2, "R")
    return b.rows()


# --- Wegweiser -----------------------------------------------------------------------
def signpost():
    b = Build(9, 9, 6)
    ground(b)
    for i in range(9):
        b.set(4, 0, i, "R"); b.set(i, 0, 4, "R")
    b.set(5, 1, 3, "C")
    for y in (2, 3, 4):
        b.set(5, y, 3, "L")
    b.set(5, 4, 2, ":"); b.set(5, 4, 4, ";"); b.set(6, 3, 3, "+"); b.set(4, 3, 3, "-")
    b.set(5, 5, 3, "T")
    b.set(6, 1, 2, "z"); b.set(6, 1, 3, "0"); b.set(5, 1, 2, "1"); b.set(7, 1, 2, "3")
    b.set(3, 1, 5, "<"); b.set(3, 1, 6, "<"); b.set(3, 1, 7, "O")
    post_lantern(b, 2, 2)
    return b.rows()


# --- Mineneingang -------------------------------------------------------------------
def mine():
    b = Build(11, 12, 6)
    ground(b)
    for x, z in rect(0, 10, 0, 5):
        for y in range(0, 6):
            b.set(x, y, z, "#" if y == 5 else ("`" if y == 4 else "ö"))
    for x, z in rect(4, 6, 0, 5):
        for y in (1, 2, 3):
            b.g[y][z][x] = "."
    for y in (1, 2, 3):
        b.set(3, y, 5, "L"); b.set(7, y, 5, "L")
    for x in range(3, 8):
        b.set(x, 4, 5, "L")
    for y in (1, 2):
        b.set(4, y, 2, "L"); b.set(6, y, 2, "L")
    for x in (4, 5, 6):
        b.set(x, 3, 2, "L")
    b.set(5, 4, 6, ";")
    for z in range(0, 11):
        b.set(5, 1, z, "(")
    b.set(5, 1, 8, "{"); b.set(4, 1, 8, "}")
    b.set(4, 1, 4, "'"); b.set(6, 1, 0, "'")
    # Lagerplatz
    for x, z in rect(1, 9, 6, 9):
        if x != 5:
            b.set(x, 0, z, "?")
    b.set(8, 1, 6, "N"); b.set(8, 1, 7, "B"); b.set(9, 1, 7, "B")
    b.set(2, 1, 6, "U"); b.set(3, 1, 6, "x")
    post_lantern(b, 1, 8); post_lantern(b, 9, 9)
    return b.rows()


# --- Stadtmauer mit Torhaus -----------------------------------------------------------------
def city_wall():
    b = Build(21, 9, 11)
    ground(b)
    for z in range(9):
        b.set(10, 0, z, "R")
    for x in list(range(0, 7)) + list(range(14, 21)):
        for y in range(1, 6):
            for z in (3, 4, 5):
                b.set(x, y, z, stone(x, y, z))
        b.set(x, 6, 3, stone(x, 6, 3))
        if x % 2 == 0:
            b.set(x, 7, 3, stone(x, 7, 3))
    # Torhaus unten
    for x, z in rect(7, 13, 1, 7):
        for y in range(1, 5):
            b.set(x, y, z, "&" if x in (7, 13) and z in (1, 7) else stone(x, y, z))
    for z in range(1, 8):
        for x in (9, 10, 11):
            for y in range(1, 5):
                b.g[y][z][x] = "."
        b.set(9, 4, z, "ŵ"); b.set(11, 4, z, "ě")
    for x in (9, 10, 11):
        b.set(x, 1, 1, "g"); b.set(x, 2, 1, "g"); b.set(x, 3, 1, "F")
    b.set(10, 4, 1, "&")
    for x, z in rect(7, 13, 1, 7):
        b.set(x, 5, z, "&")
    # Wachstube
    for y in (6, 7, 8):
        for x, z in ring(7, 13, 1, 7):
            b.set(x, y, z, "&" if x in (7, 13) and z in (1, 7) else stone(x, y, z))
    b.set(7, 6, 4, "D"); b.set(7, 7, 4, "D"); b.set(13, 6, 4, "D"); b.set(13, 7, 4, "D")
    for x in (9, 11):
        b.set(x, 7, 1, "G"); b.set(x, 7, 7, "G")
    b.set(8, 6, 2, "N"); b.set(12, 6, 2, "B"); b.set(8, 6, 6, "x")
    b.set(12, 6, 5, "["); b.set(12, 6, 6, "]")
    b.set(10, 8, 4, "j")
    for x, z in rect(7, 13, 1, 7):
        b.set(x, 9, z, "&")
    for x, z in ring(7, 13, 1, 7):
        if (x + z) % 2 == 0:
            b.set(x, 10, z, "&")
    for x, z in ((8, 0), (12, 0), (8, 8), (12, 8)):
        b.set(x, 1, z, "@"); b.set(x, 2, z, "T")
    # Treppen auf die Mauer
    for i in range(5):
        for y in range(1, i + 1):
            b.set(1 + i, y, 6, stone(1 + i, y, 6))
            b.set(19 - i, y, 6, stone(19 - i, y, 6))
        b.set(1 + i, i + 1, 6, "e"); b.set(19 - i, i + 1, 6, "w")
    return b.rows()


# --- Wachturm --------------------------------------------------------------------------
def watchtower():
    b = Build(7, 7, 19)
    ground(b)
    for x, z in rect(1, 5, 1, 5):
        b.set(x, 0, z, "C")
    for y in range(1, 12):
        for x, z in ((1, 1), (5, 1), (1, 5), (5, 5)):
            b.set(x, y, z, "L")
        for x in (2, 3, 4):
            b.set(x, y, 1, "P")
        if y in (4, 8):
            for x, z in ring(1, 5, 1, 5):
                b.set(x, y, z, "L")
    for y in range(1, 13):
        b.set(3, y, 2, "H")
    for x, z in ring(0, 6, 0, 6):
        b.set(x, 11, z, toward_top(3, 3, x, z))
    for x, z in rect(0, 6, 0, 6):
        if (x, z) != (3, 2):
            b.set(x, 12, z, "P")
    for x, z in ring(0, 6, 0, 6):
        b.set(x, 13, z, "F")
    for x, z in ((0, 0), (6, 0), (0, 6), (6, 6)):
        b.set(x, 14, z, "F")
    for x, z in ((3, 0), (3, 6), (0, 3), (6, 3)):
        b.set(x, 14, z, "T")
    b.set(5, 13, 5, "B"); b.set(1, 13, 5, "E"); b.set(5, 13, 1, "N")
    ring_roof(b, 0, 6, 0, 6, 15, cap="P")
    b.set(3, 17, 3, "j")
    return b.rows()


# --- Lagerfeuerplatz ------------------------------------------------------------------------
def campfire_place():
    b = Build(11, 11, 3)
    ground(b)
    for x, z in rect(0, 10, 0, 10):
        if math.hypot(x - 5, z - 5) <= 3.7:
            b.set(x, 0, z, "?")
    for x, z in rect(4, 6, 4, 6):
        b.set(x, 0, z, "C")
    b.set(5, 1, 5, "*")
    for x in (4, 5, 6):
        b.set(x, 1, 2, "^")
    for x in (4, 6):
        b.set(x, 1, 8, "v")
    for z in (4, 5, 6):
        b.set(2, 1, z, "<"); b.set(8, 1, z, ">")
    for z in (8, 9, 10):
        b.set(5, 0, z, "R")
    for x, z in ((2, 2), (8, 2), (2, 8), (8, 8)):
        post_lantern(b, x, z)
    for p in ((9, 1, 1), (10, 1, 1), (9, 2, 1), (10, 1, 2)):
        b.set(*p, "L")
    b.set(1, 1, 9, "N")
    flowers = "z013"
    for x, z in rect(0, 10, 0, 10):
        if b.g[0][z][x] == "#" and b.g[1][z][x] == "." and h3(x, 1, z) % 5 == 0:
            b.set(x, 1, z, flowers[h3(z, 1, x) % 4])
    return b.rows()


# --- Texte -----------------------------------------------------------------------------
def meta(id, title, category, difficulty, time, tagline, intro, steps, tips):
    return {
        "id": id, "title": title, "tagline": tagline, "style": "Ebenen-Dorf",
        "difficulty": difficulty, "time": time, "category": category, "intro": intro,
        "steps": [{"from": a, "to": z, "title": t, "text": x} for a, z, t, x in steps],
        "tips": tips,
    }


MORE = [
    (meta(
        "windmuehle", "Windmühle", "Landwirtschaft", "Mittel", "ca. 1,5 Stunden",
        "Ein achteckiger Mühlenturm mit Galerie, Kappe aus Treppen und vier großen Flügeln aus Zaun und weißer Wolle.",
        [
            "Die Mühle steht am besten am Rand des Dorfes neben den Feldern. Unten ist der Turm achteckig: Die Ecken des 7 × 7-Quadrats bleiben frei, dafür schließen Bretter die schrägen Seiten. In Ebene 10 läuft eine Galerie mit Geländer rund um den Turm.",
            "Darüber wird der Turm schmaler und trägt eine Kappe aus Treppen. Eine Welle aus Eichenstämmen führt aus der Kappe nach Süden zu den Flügeln. Die vier Flügel drehen sich nicht, sehen aber von weitem so aus, als würden sie es gleich tun.",
        ],
        [
            (1, 1, "Fundament", "Lege ein Achteck aus Bruchstein: ein 7 × 7-Quadrat ohne die vier Ecken. Vom Eingang im Süden führt ein Trampelpfad weg."),
            (2, 9, "Unterer Turm", "Die ersten zwei Lagen sind Bruchstein, darüber Bretter mit Eichenstämmen an den acht Kanten. Die Tür zeigt nach Süden. Innen steht eine Säule aus Stämmen, an der eine Leiter bis ganz nach oben führt. Dazu kommen Fässer, Strohballen und eine Truhe."),
            (9, 9, "Konsolen", "Rund um den Turm setzt du verkehrt herum Treppen in Ebene 9. Sie tragen die Galerie und lassen sie aussehen, als würde sie auf Balken ruhen."),
            (10, 10, "Galerie", "Ein Boden aus Brettern, ein Block breiter als der Turm. Über den Wänden liegt ein Kranz aus Stämmen. Unter dem Boden hängen zwei Laternen."),
            (11, 14, "Oberer Turm", "Ein 5 × 5-Turm aus Brettern mit Stämmen an den Ecken. Eine Tür führt auf die Galerie, ein Zaun bildet dort das Geländer. Innen stehen ein Schleifstein als Mahlwerk und ein Fass."),
            (15, 18, "Kappe", "Drei Treppenringe, jeder einen Block kleiner. Die Ringe füllst du innen mit Brettern, ganz oben kommt eine Stufe."),
            (7, 19, "Welle und Flügel", "In Ebene 13 ragen fünf Eichenstämme aus der Kappe nach Süden. Am letzten sitzen vier Flügel aus Zaun, je sechs Blöcke lang. Neben jedem Flügel hängt ein Streifen weiße Wolle, immer auf der gleichen Drehseite."),
        ],
        [
            "Die Flügel wirken leichter, wenn nur jedes zweite Feld Wolle ist und der Rest Zaun bleibt.",
            "Baue die Flügel von einem Gerüst aus Erde aus und reiß es danach wieder ab.",
            "Neben der Mühle passen die Getreidefelder aus dieser Sammlung gut, dann hat das Dorf einen Bauernhof.",
        ],
    ), windmill()),
    (meta(
        "getreidefelder", "Getreidefelder mit Vogelscheuche", "Landwirtschaft", "Leicht", "ca. 20 Minuten",
        "Zwei Felder im Dorfstil mit Rahmen aus Eichenstämmen, einem Wasserblock in der Mitte und einer Vogelscheuche.",
        [
            "Jedes Feld ist 9 × 9 Blöcke groß. Ein Wasserblock in der Mitte reicht, um alle Felder feucht zu halten. Der Rahmen aus Eichenstämmen ist genau wie bei den Feldern in den Dörfern.",
            "Im linken Feld wächst Weizen, im rechten drei Reihen Karotten, Kartoffeln und Rote Bete. Zwischen den Feldern läuft ein Trampelpfad, an den Ecken stehen Laternen, damit nachts keine Monster die Ernte zertrampeln.",
        ],
        [
            (1, 1, "Felder anlegen", "Lege zwei Rahmen aus Eichenstämmen, je 11 × 11 Blöcke. Grabe innen mit der Hacke Ackerboden, in die Mitte kommt ein Wasserblock. Zwischen und unter den Feldern liegen Trampelpfade."),
            (2, 2, "Säen", "Links Weizenkörner auf alle Felder. Rechts die oberen drei Reihen Karotten, dann drei Reihen Kartoffeln, unten Rote-Bete-Samen."),
            (2, 4, "Vogelscheuche", "Ein Zaun als Bein, darauf ein Strohballen als Körper, links und rechts je ein Zaun als Arm, oben ein geschnitzter Kürbis als Kopf."),
            (2, 3, "Laternen und Zubehör", "Auf jede Ecke der Rahmen kommt ein Zaun mit Laterne. Am Nordrand stehen Strohballen, zwei Komposter und zwei Fässer."),
        ],
        [
            "Ein Wasserblock bewässert den Ackerboden bis zu 4 Blöcke in jede Richtung, ein 9 × 9-Feld reicht also mit einem Block in der Mitte.",
            "Spring nicht auf Ackerboden, sonst wird er wieder zu Erde.",
            "Ein Dorfbewohner, der am Komposter Bauer geworden ist, erntet und pflanzt die Felder von selbst nach.",
        ],
    ), fields()),
    (meta(
        "gemuesegarten", "Gemüsegarten", "Landwirtschaft", "Leicht", "ca. 15 Minuten",
        "Ein eingezäunter Garten hinter dem Haus mit Beeten für Karotten, Kartoffeln und Rote Bete, dazu Kürbisse und Melonen.",
        [
            "Der Garten passt hinter jedes Dorfhaus: 11 × 9 Blöcke mit Zaun und Gartentor. Ein Weg in der Mitte teilt ihn in zwei Beete, jedes mit einem eigenen Wasserblock.",
            "Vorne beim Tor stehen ein Komposter und ein Fass. Am Komposter wird ein Dorfbewohner ohne Beruf zum Bauern und pflegt den Garten dann selbst.",
        ],
        [
            (1, 1, "Beete", "Links ein Beet von 4 × 6 Blöcken, rechts eines von 4 × 3 Blöcken, beide mit der Hacke umgegraben. In jedes Beet kommt ein Wasserblock, der Weg in der Mitte ist ein Trampelpfad."),
            (2, 2, "Zaun und Pflanzen", "Ein Zaun rundherum mit Tor in der Mitte vorne. Links Karotten und Kartoffeln, rechts Rote Bete. Kürbisse und Melonen stehen auf dem Gras daneben. Vorne Komposter, Fass und zwei Blumentöpfe."),
            (3, 3, "Laternen", "Auf die vier Eckpfosten des Zauns setzt du Laternen."),
        ],
        [
            "Am Komposter wird ein Dorfbewohner ohne Beruf zum Bauern und erntet die Beete dann selbst.",
            "Kürbisse und Melonen wachsen aus Kernen auf Ackerboden. Neben dem Stiel braucht die Frucht ein freies Feld mit Erde oder Gras.",
            "Ein Wassereimer im Beet sieht wie ein Brunnen aus, wenn du eine Stufe darüber legst. Das Wasser bewässert trotzdem.",
        ],
    ), garden()),
    (meta(
        "imkerei", "Imkerei mit Blumenwiese", "Tiere", "Leicht", "ca. 20 Minuten",
        "Vier Bienenstöcke auf einer bunten Blumenwiese, dazu ein kleiner Unterstand mit Fässern für den Honig.",
        [
            "Bienen fliegen von Blume zu Blume und bringen den Pollen zurück in ihren Stock. Je mehr Blumen in der Nähe sind, desto schneller füllen sich die Stöcke mit Honig. Die Wiese ist deshalb voller Mohn, Löwenzahn, Kornblumen und Zierlauch.",
            "Jeder Bienenstock steht auf einem Lagerfeuer. Der Rauch beruhigt die Bienen, damit sie dich beim Ernten nicht stechen. Im Unterstand im Norden lagern Fässer und eine Truhe für Honigflaschen und Waben.",
        ],
        [
            (1, 1, "Wiese und Weg", "Eine Grasfläche von 13 × 13 Blöcken. Vom Tor im Süden führt ein Trampelpfad zum Unterstand."),
            (2, 2, "Zaun, Lagerfeuer und Blumen", "Ein Zaun rund um die Wiese, vorne ein Tor, an den Ecken Laternen. An vier Stellen kommt ein Lagerfeuer hin. Auf das Gras dazwischen setzt du Blumen."),
            (3, 3, "Bienenstöcke", "Auf jedes Lagerfeuer kommt ein Bienenstock, das Loch zeigt nach Süden."),
            (2, 4, "Unterstand", "Vier Eichenstämme als Pfosten, eine Rückwand aus Brettern und ein Dach aus Stufen. Darunter stehen Fässer, eine Truhe und eine hängende Laterne."),
        ],
        [
            "Ein Lagerfeuer unter dem Bienenstock beruhigt die Bienen, dann kannst du Honig ernten, ohne gestochen zu werden.",
            "Bienen bekommst du mit Blumen in der Hand: Sie folgen dir dann bis zur Wiese. Ein Bienenstock hat Platz für drei Bienen.",
            "Mit einer Glasflasche erntest du Honig, mit einer Schere Honigwaben. Ein voller Stock tropft gelb.",
        ],
    ), apiary()),
    (meta(
        "pferdestall", "Pferdestall mit Koppel", "Tiere", "Mittel", "ca. 1 Stunde",
        "Ein langer Stall mit drei Pferdeboxen und Sattelkammer, davor eine große eingezäunte Koppel.",
        [
            "Der Stall ist wie die Dorfhäuser gebaut: Bruchsteinsockel, Bretterwände und Eichenstämme als Pfosten. Innen gibt es drei Boxen mit eigenem Zauntor, Heuballen und einem Kessel als Wassertrog. Davor verläuft ein schmaler Gang.",
            "Im Osten liegt die Sattelkammer mit Truhen für Sättel und Rüstungen. Die Stalltür im Süden führt direkt auf die Koppel, auf der die Pferde frei laufen können.",
        ],
        [
            (1, 1, "Fundament", "Ein Sockel aus Bruchstein von 17 × 7 Blöcken, innen Bretter."),
            (2, 4, "Wände und Boxen", "Unten Bruchstein, darüber Bretter, Stämme an den Ecken und alle vier Blöcke. Zäune teilen drei Boxen von je 3 × 3 Feldern ab, vorne hat jede ein Zauntor. Die Sattelkammer trennt eine Bretterwand mit Tür ab. Zwei Türen im Süden führen nach draußen."),
            (2, 3, "Koppel", "Ein Zaun von den beiden Ecken des Stalls nach Süden und rundherum, mit Tor in der Mitte. Auf der Koppel liegen ein Wassertrog und Strohballen, an den Ecken stehen Laternen."),
            (5, 5, "Balken und Giebel", "Eine Lage Bretter auf den Längswänden, vier Zugbalken aus Stämmen quer durch den Stall. Unter den Balken hängen Laternen. Die Giebel im Westen und Osten füllst du mit Brettern, mit je einem Fenster."),
            (5, 9, "Dach", "Ein Satteldach aus Treppen, das an allen Seiten einen Block übersteht. Oben schließt eine Reihe Stufen den First."),
        ],
        [
            "Pferde fressen Heuballen. Wenn du sie damit fütterst, wachsen Fohlen schneller.",
            "Ein Pferd zähmst du, indem du immer wieder aufsteigst, bis Herzen erscheinen. Danach kannst du ihm einen Sattel anlegen.",
            "Zauntore öffnen sich zur Seite, von der aus du sie benutzt. Schließ sie, sonst laufen die Pferde weg.",
        ],
    ), stable()),
    (meta(
        "schafweide", "Schafweide mit Scheune", "Tiere", "Mittel", "ca. 45 Minuten",
        "Eine offene Scheune mit Heuboden, Webstuhl und Wolllager, davor eine eingezäunte Weide für bunte Schafe.",
        [
            "Die Scheune ist zur Weide hin offen, damit die Schafe bei Regen unterstehen können. Über dem hinteren Teil liegt ein Heuboden, auf den eine Leiter führt.",
            "Unten stehen der Webstuhl, an dem ein Dorfbewohner zum Schäfer wird, zwei Truhen und ein Lager aus bunter Wolle. Auf der Weide gibt es einen Wassertrog und Heu.",
        ],
        [
            (1, 1, "Boden", "Ein Sockel aus Bruchstein von 9 × 7 Blöcken, innen Bretter."),
            (2, 5, "Scheune", "Vier Blöcke hohe Wände: unten Bruchstein, darüber Bretter, Stämme an den Ecken. Die Südseite bleibt fünf Blöcke breit offen, oben liegt ein Sturz aus Stämmen. Innen Webstuhl, Truhen, ein Fass und Wolle in Weiß, Rot, Gelb und Blau."),
            (5, 7, "Heuboden", "Über der hinteren Hälfte liegt in Ebene 5 ein Bretterboden. Eine Leiter an der Nordwand führt hinauf, oben liegen Strohballen. Unter dem Boden hängt eine Laterne."),
            (2, 3, "Weide", "Ein Zaun schließt die Weide an die Scheune an. Vorne ist ein Tor, an den Ecken stehen Laternen. Dazu kommen ein Wassertrog aus zwei Wasserblöcken und ein paar Strohballen."),
            (6, 10, "Dach", "Eine Lage Bretter auf den Längswänden, Giebel aus Brettern mit Fenstern und ein Satteldach aus Treppen mit Stufen auf dem First."),
        ],
        [
            "Färbst du ein Schaf, bekommen auch seine Lämmer oft diese Farbe. So bekommt die Weide schnell bunte Herden.",
            "Schafe scherst du mit der Schere, die Wolle wächst nach, wenn sie Gras fressen. Lass deshalb Gras auf der Weide.",
            "Mit Weizen in der Hand lockst du Schafe auf die Weide.",
        ],
    ), sheep_barn()),
    (meta(
        "dorfbrunnen", "Brunnen auf dem Dorfplatz", "Dorfleben", "Leicht", "ca. 20 Minuten",
        "Ein Brunnen mit Dach und Laterne auf einem Platz aus Kies, rundherum Bänke zum Ausruhen.",
        [
            "Der Brunnen ist der Treffpunkt in der Mitte des Dorfes. Ein Becken aus Bruchstein voll Wasser, darüber vier Zaunpfosten mit einem kleinen Satteldach. In der Mitte hängt eine Laterne.",
            "Der Platz drumherum ist aus Kies, zwei Trampelpfade kreuzen ihn. An allen vier Seiten stehen Bänke aus Treppen, an den Ecken Laternen auf Bruchsteinmauern.",
        ],
        [
            (1, 1, "Platz", "Lege 9 × 9 Blöcke Kies und zwei Trampelpfade, die sich in der Mitte kreuzen. Für den Brunnen gräbst du 3 × 3 Blöcke aus und füllst sie mit Wasser, rundherum kommt Bruchstein."),
            (2, 2, "Beckenrand und Bänke", "Ein Rand aus Bruchstein um das Becken, das Wasser reicht bis oben. An jede Seite des Platzes kommen zwei Bänke aus Treppen, die Lehne zeigt nach außen. Dazu ein Kessel und zwei Blumentöpfe."),
            (3, 5, "Pfosten und Balken", "Auf die Ecken des Beckens kommen je zwei Zäune. Oben verbinden Eichenstämme die Pfosten, ein Balken quer in der Mitte trägt die Laterne."),
            (5, 8, "Dach", "Ein kleines Satteldach aus Treppen mit Giebeln aus Brettern und Stufen auf dem First."),
        ],
        [
            "Ein Kessel neben dem Brunnen sieht aus wie ein Wassereimer und wird zum Berufsblock für den Gerber.",
            "Wasser fließt nicht weg, wenn jeder Block im Becken eine Quelle ist. Kipp den Eimer deshalb in jedes Feld einzeln.",
            "Laternen auf Bruchsteinmauern wirken schlanker als auf ganzen Blöcken.",
        ],
    ), well()),
    (meta(
        "marktplatz", "Marktplatz mit Ständen", "Dorfleben", "Mittel", "ca. 45 Minuten",
        "Vier Marktstände mit bunten Wolldächern, in jedem der Berufsblock eines Händlers: Metzger, Fischer, Schäfer und Bauer.",
        [
            "Jeder Stand ist 3 × 3 Blöcke groß: vier Zaunpfosten, eine Theke aus einer Stufe und ein Dach aus gestreifter Wolle. Hinten steht der Berufsblock, an den Seiten liegt die Ware.",
            "Weil Dorfbewohner tagsüber zu ihrem Berufsblock gehen, stehen die Händler dann wirklich an ihrem Stand. In der Mitte des Platzes steht ein Laternenpfahl.",
        ],
        [
            (1, 1, "Platz", "Ein Platz aus Trampelpfad von 13 × 13 Blöcken, in der Mitte 3 × 3 Blöcke Bruchstein."),
            (2, 3, "Stände", "Je vier Zaunpfosten, zwei Blöcke hoch. Hinten der Berufsblock: Räucherofen für den Metzger, Fass für den Fischer, Webstuhl für den Schäfer, Komposter für den Bauern. Vorne eine Stufe als Theke, an den Seiten Fässer, Truhen, Wolle, Kürbis und Melone."),
            (4, 4, "Dächer", "Auf jeden Stand kommt ein Dach aus Wolle, die Mitte in einer anderen Farbe als die Seiten. Eine Reihe ragt nach vorne über die Theke."),
            (2, 5, "Laternen und Waren", "Laternen auf Zäunen an den Ecken und ein Pfahl in der Mitte. Dazu Strohballen, Kürbisse und Fässer zwischen den Ständen."),
        ],
        [
            "Dorfbewohner gehen tagsüber zu ihrem Berufsblock. Steht er im Marktstand, sieht man sie dort arbeiten.",
            "Ein Berufsblock gehört immer nur einem Dorfbewohner. Für jeden Händler brauchst du einen eigenen Block.",
            "Farbige Wolle machst du aus weißer Wolle und Farbstoff an der Werkbank.",
        ],
    ), market()),
    (meta(
        "taverne", "Taverne", "Dorfleben", "Mittel", "ca. 1,5 Stunden",
        "Eine Gaststube mit Theke, Kamin und Tischen, oben Gästezimmer mit drei Betten.",
        [
            "Die Taverne hat zwei Stockwerke. Unten liegt die Gaststube mit einer Theke aus Fässern, einem Braustand, drei Tischen mit Stühlen und einem Kamin mit Lagerfeuer. Über der Tür hängt ein Schild.",
            "Eine Leiter führt nach oben zu den Gästezimmern: drei Betten mit Truhen und ein roter Teppich im Gang. Ein Schornstein aus Bruchstein läuft an der Westwand durch das ganze Haus und raucht oben.",
        ],
        [
            (1, 1, "Fundament", "Ein Sockel aus Bruchstein von 11 × 9 Blöcken, innen Bretter."),
            (2, 4, "Gaststube", "Unten Bruchstein, darüber Bretter, Stämme an den Ecken und als Fachwerk. Hinten eine Theke aus drei Fässern mit Braustand, dahinter ein Regal aus Fässern. Drei Tische aus oberen Stufen mit Treppen als Stühle. Eine Leiter an der Ostwand führt nach oben."),
            (2, 4, "Kamin", "An der Westwand steht ein Lagerfeuer, links, rechts und oben von Bruchstein eingerahmt."),
            (5, 5, "Decke", "Ein Kranz aus Stämmen über den Wänden, innen ein Boden aus Brettern. Darunter hängen zwei Laternen."),
            (6, 9, "Gästezimmer", "Drei Blöcke hohe Wände mit Fenstern. An der Nordwand stehen drei Betten mit je einer Truhe, im Gang liegt ein roter Teppich. In Ebene 9 schließt ein Kranz aus Stämmen ab, ein Balken quer trägt eine Laterne."),
            (9, 14, "Dach", "Ein Satteldach aus Treppen mit Giebeln aus Brettern. Es steht an allen Seiten einen Block über."),
            (2, 16, "Schornstein", "Eine Säule aus Bruchstein in der Westwand, durch Giebel und Dach bis über den First. Oben drauf ein Lagerfeuer."),
        ],
        [
            "Ein Lagerfeuer im Kamin raucht. Eine Bruchsteinmauer darüber als Schornstein sieht echt aus.",
            "Betten setzt du von der Seite des Fußendes aus, das Kopfende zeigt dann von dir weg.",
            "Am Braustand wird ein Dorfbewohner ohne Beruf zum Geistlichen, in der Taverne ist er der Wirt.",
        ],
    ), tavern()),
    (meta(
        "kapelle", "Kapelle mit Glockenturm", "Dorfleben", "Schwer", "ca. 2 Stunden",
        "Eine Kapelle aus Bruchstein mit hohen Fenstern, Bänken und Altar, davor ein Turm mit Glocke und spitzem Dach.",
        [
            "Das Kirchenschiff ist 7 Blöcke breit und 11 lang, mit einem steilen Satteldach. In den Seiten sitzen hohe Fenster, innen führt ein roter Teppich zwischen zwei Reihen Bänken zum Altar mit Kerzen und Braustand.",
            "Der Turm steht vor dem Eingang im Süden. Durch ihn betrittst du die Kapelle. Oben hängt die Glocke in einer offenen Glockenstube, darüber sitzt ein spitzes Dach aus Treppen.",
        ],
        [
            (1, 1, "Fundament", "Bruchstein unter Schiff und Turm, innen Steinziegel als Boden."),
            (2, 6, "Kirchenschiff", "Die unterste Lage und die Ecken sind Steinziegel, der Rest Bruchstein, ab und zu bemoost. Je drei Fenster in den Seitenwände, drei Blöcke hoch. In der Nordwand ein Fenster über dem Altar."),
            (2, 3, "Innen", "Ein Altar aus drei Steinziegeln mit zwei Kerzen und einem Braustand. Davor ein Lesepult, dann ein roter Teppich. Links und rechts davon fünf Reihen Bänke aus Treppen, die Lehnen zeigen nach Süden."),
            (7, 11, "Dach", "Treppen von beiden Seiten, jede Reihe einen Block weiter innen und höher. Oben eine Reihe Stufen. Den Nordgiebel füllst du mit Bruchstein und einem kleinen Fenster. Unter dem First hängen zwei Laternen."),
            (2, 10, "Turm", "Ein 5 × 5-Turm vor der Südwand, mit Steinziegeln an den Ecken. Unten ist die Tür, innen führt eine Leiter nach oben. In Ebene 10 liegt ein Boden aus Brettern."),
            (11, 13, "Glockenstube", "Nur die Ecken sind gemauert, dazwischen ist ein Geländer aus Zaun. Darüber eine Decke aus Steinziegeln, darunter hängt die Glocke."),
            (14, 18, "Turmspitze", "Drei Ringe aus Treppen, der erste steht einen Block über. Oben ein Zaun mit einer Laterne."),
        ],
        [
            "Am Braustand wird ein Dorfbewohner zum Geistlichen, der Erfahrungsflaschen und Enderperlen verkauft.",
            "Kerzen zündest du mit Feuerstein und Stahl an. Bis zu vier Kerzen passen auf einen Block.",
            "Die Glocke findest du in Dörfern. Läutest du sie, laufen alle Dorfbewohner in ihre Häuser.",
        ],
    ), chapel()),
    (meta(
        "bibliothek", "Bibliothek mit Zaubertisch", "Handwerk", "Mittel", "ca. 1,5 Stunden",
        "Ein hoher Raum mit Bücherregalen bis unters Dach, einer Galerie und einem Zaubertisch, der die volle Stufe 30 erreicht.",
        [
            "In der Mitte steht der Zaubertisch, rundherum 15 Bücherregale mit genau einem Block Abstand. Das ist genau die Zahl, die du für die stärksten Verzauberungen brauchst. Eine Lücke vorne dient als Eingang.",
            "Die Wände sind innen mit Regalen ausgekleidet, zwei Stockwerke hoch. Eine Galerie mit Geländer läuft rundherum, darüber spannt sich ein Zeltdach. Zwei Lesepulte machen Dorfbewohner zu Bibliothekaren.",
        ],
        [
            (1, 1, "Fundament", "Ein Sockel aus Bruchstein von 11 × 11 Blöcken, innen Bretter."),
            (2, 4, "Erdgeschoss mit Regalen", "Wände aus Bruchstein und Brettern mit Stämmen an den Ecken und in der Mitte jeder Seite. Innen stehen drei Lagen Bücherregale an den Wänden. Vorne Tür und Fenster, an den Seiten je ein Fenster. Eine Leiter in der Südwestecke führt nach oben."),
            (2, 2, "Zaubertisch", "Der Zaubertisch steht genau in der Mitte. Im Abstand von zwei Blöcken bilden 15 Bücherregale einen Ring, vorne bleibt eine Lücke. Dazu zwei Lesepulte."),
            (5, 5, "Galerie", "Ein Kranz aus Stämmen außen, innen ein Bretterboden mit einem 3 × 3-Loch über dem Zaubertisch. Unter der Galerie hängen Laternen."),
            (6, 8, "Obergeschoss", "Ein Geländer aus Zaun um das Loch, an den Wänden zwei weitere Lagen Regale. In jeder Wand ein Fenster."),
            (9, 15, "Dach", "Eine Lage Bretter auf den Wänden, dann ein Zeltdach aus Treppenringen, die nach oben immer kleiner werden. Ganz oben hängt eine Laterne über dem Zaubertisch."),
        ],
        [
            "Für die stärksten Verzauberungen brauchst du 15 Bücherregale rund um den Zaubertisch, mit genau einem Block Luft dazwischen.",
            "Ein Teppich oder eine Fackel zwischen Tisch und Regal blockiert die Bücher. Halte den Ring frei.",
            "Am Lesepult wird ein Dorfbewohner zum Bibliothekar. Er verkauft verzauberte Bücher, manchmal sogar Reparatur.",
        ],
    ), library()),
    (meta(
        "baumhaus", "Baumhaus", "Natur", "Mittel", "ca. 1,5 Stunden",
        "Ein Häuschen hoch oben in einer großen Eiche, mit umlaufender Terrasse und einer Hängebrücke zu einem zweiten Baum.",
        [
            "Das Haus sitzt auf einer Plattform in Ebene 8, gestützt von vier Pfosten und dem Stamm. Der Stamm wächst mitten durch das Haus, eine Leiter am Stamm führt hinauf. Innen ist Platz für ein Bett, eine Truhe und eine Werkbank.",
            "Von der Terrasse führt eine Hängebrücke aus Stufen und Zäunen zu einem kleineren Baum mit einer Aussichtsplattform. Die Baumkronen bestehen aus Laub, das bei einem echten Baum schon da ist.",
        ],
        [
            (1, 1, "Boden", "Such dir eine Wiese oder einen Waldrand. Der Baum hat einen Stamm aus 2 × 2 Eichenstämmen."),
            (2, 14, "Stamm und Leiter", "Der Stamm ist 13 Blöcke hoch. An seiner Südseite führt eine Leiter bis zur Plattform."),
            (2, 8, "Stützen und Plattform", "Vier Eichenstämme stützen die Ecken einer Plattform aus Brettern von 10 × 10 Blöcken. Ein Zaun bildet das Geländer, an den Ecken stehen Laternen."),
            (9, 11, "Haus", "Ein Haus von 6 × 6 Blöcken aus Brettern mit Stämmen an den Ecken, der Baumstamm steht drin. Fenster in drei Seiten, eine Tür im Osten zur Brücke. Innen Bett, Truhe und Werkbank."),
            (12, 12, "Dach", "Ein flaches Dach aus Stufen, das einen Block übersteht. Darunter hängt eine Laterne."),
            (8, 10, "Hängebrücke und zweiter Baum", "Vier Blöcke Brücke aus Stufen, an beiden Seiten ein Zaun. Drüben steht ein Baum mit einfachem Stamm und einer Plattform von 5 × 5 Blöcken mit Geländer und Laternen."),
            (11, 17, "Baumkronen", "Bei einem echten Baum ist das Laub schon da. Baust du den Baum selbst, setzt du Laub in einer runden Form um die Stämme."),
        ],
        [
            "Große Eichen wachsen, wenn du einen Setzling mit Knochenmehl düngst. Mit etwas Glück wird es eine besonders große Eiche.",
            "Laub, das nicht an einem Stamm hängt, verschwindet von selbst. Setzt du Laub von Hand, bleibt es liegen.",
            "Leg unter die Leiter einen Heuballen. Wer abrutscht, fällt dann weich.",
        ],
    ), treehouse()),
    (meta(
        "teich", "Teich mit Seerosen", "Natur", "Leicht", "ca. 15 Minuten",
        "Ein natürlich geformter Teich mit Seerosen, Zuckerrohr am Ufer, einem kleinen Steg und einer Bank.",
        [
            "Der Teich hat keine geraden Kanten, sondern ist rund mit ein paar Buchten. So sieht er aus, als wäre er schon immer da gewesen. Auf dem Wasser schwimmen Seerosen, am Ufer wächst Zuckerrohr.",
            "Vom Südufer führt ein Steg aus Stufen ins Wasser, gut zum Angeln. Daneben steht eine Bank, rundherum blühen Blumen und zwei Laternen leuchten nachts.",
        ],
        [
            (1, 1, "Teich ausheben", "Grabe eine runde Form von etwa 9 × 7 Blöcken aus und fülle sie mit Wasser. Ein Eichenstamm im Wasser trägt das Ende des Stegs."),
            (2, 2, "Ufer", "Seerosen auf das Wasser, ein Steg aus drei Stufen, eine Bank aus zwei Treppen mit Blick auf den Teich und Blumen auf dem Gras."),
            (2, 3, "Zuckerrohr und Laternen", "Zuckerrohr direkt am Wasser, zwei Blöcke hoch. Zwei Zäune mit Laternen am Ufer."),
        ],
        [
            "Seerosen lassen sich nur auf Wasser setzen, und man kann darüber laufen, als wären es Trittsteine.",
            "Zuckerrohr wächst nur direkt neben Wasser, auf Gras, Erde oder Sand.",
            "Ein tieferer Teich wirkt natürlicher: Mach die Mitte zwei oder drei Blöcke tief.",
        ],
    ), pond()),
    (meta(
        "hafen", "Hafen mit Steg und Fischerhütte", "Wege & Wasser", "Mittel", "ca. 45 Minuten",
        "Eine Fischerhütte am Ufer und ein langer Steg mit Laternen, Fässern und Platz für Boote. Passt gut zum Leuchtturm.",
        [
            "Am Ufer steht eine kleine Fischerhütte mit Fässern, einer Truhe, einer Werkbank und einem Kessel. Das Fass macht einen Dorfbewohner zum Fischer, bei dem du Fisch und Kohle gegen Smaragde tauschen kannst.",
            "Eine Kaimauer aus Bruchstein trennt das Land vom Wasser. Von dort läuft ein Steg drei Blöcke breit hinaus und endet in einem Querstück, an dem Boote anlegen können.",
        ],
        [
            (1, 1, "Ufer und Steg", "Eine Reihe Bruchstein als Kaimauer. Im Wasser liegt ein Steg aus Brettern: drei Blöcke breit und sieben lang, am Ende ein Querstück von 9 × 2 Blöcken."),
            (2, 4, "Fischerhütte", "Eine Hütte von 7 × 5 Blöcken: unten Bruchstein, darüber Bretter, Stämme an den Ecken. Tür und Fenster zeigen zum Wasser. Innen Fässer, Truhe, Werkbank und Kessel."),
            (2, 3, "Laternen und Fässer am Steg", "Zäune mit Laternen am Anfang und an beiden Enden des Querstücks. Zwei einzelne Zäune als Poller, Fässer und eine Truhe."),
            (5, 8, "Dach", "Eine Lage Bretter, ein Balken mit Laterne, Giebel aus Brettern und ein Satteldach aus Treppen."),
        ],
        [
            "Ein Fass macht einen Dorfbewohner zum Fischer. Bei ihm kannst du Kohle und Fisch gegen Smaragde tauschen.",
            "Boote bleiben am Steg liegen, wenn du sie auf das Wasser direkt daneben setzt.",
            "Willst du den Steg auf Pfählen bauen, setze ihn eine Ebene höher und stelle Eichenstämme darunter ins Wasser.",
        ],
    ), harbour()),
    (meta(
        "steinbruecke", "Steinbrücke über den Fluss", "Wege & Wasser", "Mittel", "ca. 45 Minuten",
        "Eine Bogenbrücke aus Bruchstein mit Geländer aus Mauern und Laternen an beiden Enden.",
        [
            "Die Brücke führt mit einem einzigen Bogen über einen Fluss, der neun Blöcke breit ist. Der Bogen entsteht aus verkehrt herum gesetzten Treppen, die unter der Fahrbahn eine Rundung bilden.",
            "An beiden Ufern führen flache Rampen aus Treppen hinauf. Ein Geländer aus Bruchsteinmauern sichert die Fahrbahn, auf den Eckpfosten stehen Laternen. Ein paar bemooste Steine lassen die Brücke alt aussehen.",
        ],
        [
            (1, 1, "Fluss und Fundamente", "Der Fluss fließt quer unter der Brücke durch. Direkt an den Ufern kommt je eine Reihe Bruchstein ins Wasser, darauf stehen die Brückenpfeiler."),
            (2, 3, "Bogen", "Über den Pfeilern zwei Lagen Bruchstein. Daneben setzt du verkehrt herum Treppen, die zur Mitte hin aufsteigen. So entsteht die Rundung."),
            (2, 4, "Rampen und Fahrbahn", "Eine Fahrbahn aus Bruchstein in Ebene 4, fünf Blöcke breit. An beiden Enden drei Stufen aus Treppen und Bruchstein als Rampe."),
            (5, 6, "Geländer und Laternen", "Eine Bruchsteinmauer an beiden Seiten der Fahrbahn. Auf die vier Eckpfosten kommen Laternen."),
        ],
        [
            "Für den Bogen setzt du Treppen verkehrt herum unter die Brücke, dann sieht er rund aus.",
            "Verkehrt herum setzt du eine Treppe, wenn du auf die obere Hälfte eines Blocks klickst.",
            "Bemoosten Bruchstein bekommst du, wenn du Moos und Bruchstein an der Werkbank verbindest oder Knochenmehl auf Moos streust.",
        ],
    ), bridge()),
    (meta(
        "wegweiser", "Wegweiser an der Kreuzung", "Wege & Wasser", "Leicht", "ca. 5 Minuten",
        "Ein Pfahl mit Schildern in alle vier Richtungen, dazu Blumen, eine Bank und eine Laterne. Klein, aber das Dorf wirkt sofort bewohnt.",
        [
            "Der Wegweiser steht an der Ecke einer Kreuzung. Auf einem Bruchstein ruhen drei Eichenstämme, an denen vier Schilder hängen. Oben leuchtet eine Laterne.",
            "Schreib auf die Schilder, wohin die Wege führen: zum Rathaus, zur Schmiede, zum Hafen, zum Portal. Davor blühen ein paar Blumen, gegenüber steht eine Bank.",
        ],
        [
            (1, 1, "Kreuzung", "Zwei Trampelpfade, die sich kreuzen. Mit der Schaufel machst du aus Gras einen Pfad."),
            (2, 4, "Pfosten", "Ein Bruchstein an der Nordostecke der Kreuzung, darauf drei Eichenstämme."),
            (4, 5, "Schilder", "Zwei Schilder in der obersten Ebene nach Norden und Süden, zwei eine Ebene tiefer nach Osten und Westen. Klick dazu mit dem Schild an die Seite des Stamms."),
            (2, 6, "Laterne, Blumen und Bank", "Eine Laterne oben auf den Stamm, Blumen daneben, eine Bank aus zwei Treppen und ein Blumentopf an der anderen Seite. Eine zweite Laterne steht auf einem Zaun."),
        ],
        [
            "Schilder lassen sich mit Farbstoff einfärben und mit einem Leuchttintenbeutel zum Leuchten bringen.",
            "Mit Wachs von der Wabe wird ein Schild versiegelt, dann kann es niemand mehr aus Versehen ändern.",
            "Ein Wegweiser an jeder Kreuzung hilft auch Freunden, die zum ersten Mal ins Dorf kommen.",
        ],
    ), signpost()),
    (meta(
        "mineneingang", "Mineneingang", "Handwerk", "Leicht", "ca. 30 Minuten",
        "Ein Stolleneingang im Berghang mit Stützbalken, Schienen, die in den Berg führen, und einem kleinen Lagerplatz davor.",
        [
            "Der Stollen ist drei Blöcke breit und drei hoch. Rahmen aus Eichenstämmen stützen ihn, wie in den verlassenen Minen. Über dem Eingang hängt ein Schild.",
            "Eine Schiene führt aus dem Berg auf den Lagerplatz. Eine Antriebsschiene mit Redstone-Fackel gibt der Lore Schwung. Draußen stehen Truhe, Fässer, Ofen und Werkbank auf Kies.",
        ],
        [
            (1, 6, "Hang", "Such dir einen Berghang oder schütte einen aus Stein und Erde auf. Gras, Erde und Stein zählen nicht zum Material."),
            (2, 5, "Stollen und Rahmen", "Grabe einen Gang von 3 × 3 Blöcken in den Berg. Am Eingang zwei Stämme als Pfosten und einer als Balken darüber, weiter drinnen ein zweiter, schmalerer Rahmen. Darüber ein Schild, drinnen zwei Fackeln."),
            (2, 2, "Schienen", "Eine Schiene vom Ende des Stollens bis auf den Lagerplatz. Auf dem Platz eine Antriebsschiene mit einer Redstone-Fackel daneben."),
            (1, 3, "Lagerplatz", "Kies vor dem Eingang, dazu eine Truhe, zwei Fässer, ein Ofen und eine Werkbank. Zwei Zäune mit Laternen."),
        ],
        [
            "Antriebsschienen beschleunigen die Lore nur mit Strom. Eine Redstone-Fackel daneben versorgt sie dauerhaft, ohne Strom bremsen sie.",
            "Stelle die Lore auf die Schiene im Stollen und gib ihr einen Schubs, dann rollt sie bis auf den Platz.",
            "Fackeln im Stollen verhindern, dass dort Monster spawnen.",
        ],
    ), mine()),
    (meta(
        "stadtmauer", "Stadtmauer mit Torhaus", "Verteidigung", "Schwer", "ca. 2 Stunden",
        "Ein Torhaus mit Tor aus Zauntoren und Wachstube, links und rechts eine Mauer mit Wehrgang und Zinnen.",
        [
            "Die Mauer ist drei Blöcke dick und fünf hoch. Oben läuft ein Wehrgang, nach außen schützt eine Brustwehr mit Zinnen. Treppen an beiden Enden führen hinauf.",
            "In der Mitte steht das Torhaus. Durch einen Gang mit gewölbter Decke führt der Weg ins Dorf, außen verschließt ihn ein Tor aus Zauntoren. Oben liegt die Wachstube mit Bett, Truhe und Werkbank, ganz oben ein Dach mit Zinnen.",
        ],
        [
            (1, 1, "Weg", "Ein Trampelpfad führt von außen durch das Tor ins Dorf."),
            (2, 6, "Mauer", "Links und rechts vom Torhaus je sieben Blöcke Mauer, drei dick und fünf hoch, aus Bruchstein mit ein paar bemoosten Steinen."),
            (7, 8, "Brustwehr und Zinnen", "Auf der Außenseite der Mauer noch eine Lage Bruchstein, darauf auf jedem zweiten Block eine Zinne."),
            (2, 6, "Torhaus unten", "Ein Block von 7 × 7, vier Blöcke hoch, mit Steinziegeln an den Ecken. Durch die Mitte geht ein Tordurchgang von drei Blöcken Breite. Verkehrt herum gesetzte Treppen runden die Decke ab. Außen zwei Lagen Zauntore und Zäune darüber. In Ebene 6 eine Decke aus Steinziegeln."),
            (7, 9, "Wachstube", "Drei Blöcke hohe Wände mit Fensterschlitzen. Je eine Tür führt links und rechts auf den Wehrgang. Innen Bett, Truhe, Fass, Werkbank und eine Laterne."),
            (10, 11, "Dach und Zinnen", "Ein Dach aus Steinziegeln und am Rand Zinnen auf jedem zweiten Block."),
            (2, 6, "Treppen", "An beiden Enden der Mauer führen auf der Innenseite fünf Stufen aus Bruchsteintreppen hinauf."),
        ],
        [
            "Gut beleuchtet und mit Mauer drumherum spawnen kaum Monster im Dorf. Bei einem Überfall hilft das trotzdem nur, wenn die Tore zu sind.",
            "Zauntore lassen sich übereinander setzen. So wird das Tor zwei Blöcke hoch und lässt sich trotzdem öffnen.",
            "Bau die Mauer nach und nach um das ganze Dorf, die Ecken kannst du mit Wachtürmen aus dieser Sammlung verstärken.",
        ],
    ), city_wall()),
    (meta(
        "wachturm", "Wachturm am Waldrand", "Verteidigung", "Leicht", "ca. 45 Minuten",
        "Ein schlanker Turm aus vier Eichenstämmen mit Leiter, Aussichtsplattform, Alarmglocke und spitzem Dach.",
        [
            "Vier Eichenstämme tragen eine Plattform in 13 Blöcken Höhe. Eine Bretterwand auf der Nordseite hält die Leiter, zwei Ringe aus Stämmen geben dem Turm Halt.",
            "Oben hast du von der Plattform aus den Wald im Blick. Ein Geländer aus Zaun, Laternen, eine Glocke für den Alarm und ein spitzes Dach aus Treppen machen den Turm fertig.",
        ],
        [
            (1, 1, "Sockel", "Ein Sockel aus Bruchstein von 5 × 5 Blöcken."),
            (2, 12, "Turm", "Vier Eichenstämme an den Ecken, elf Blöcke hoch. Auf der Nordseite eine Wand aus Brettern, an der die Leiter hängt. In Ebene 5 und 9 verbindet je ein Ring aus Stämmen die Ecken."),
            (12, 13, "Plattform", "Ein Kranz aus verkehrt herum gesetzten Treppen trägt eine Plattform aus Brettern von 7 × 7 Blöcken. Die Leiter endet in einem Loch im Boden."),
            (14, 15, "Geländer", "Ein Zaun rund um die Plattform, an den Ecken zwei Zäune hoch als Pfosten für das Dach. In der Mitte jeder Seite eine Laterne. Dazu ein Fass, eine Truhe und eine Glocke."),
            (16, 19, "Dach", "Drei Ringe aus Treppen, die nach oben enger werden, oben ein Block Bretter. Darunter hängt eine Laterne."),
        ],
        [
            "Nimm ein Fernrohr mit nach oben. Es wird aus zwei Kupferbarren und einem Amethystsplitter gebaut und zeigt weit über den Wald.",
            "Wenn du die Glocke läutest, rennen die Dorfbewohner in ihre Häuser.",
            "Ein Heuballen unten an der Leiter fängt Stürze ab.",
        ],
    ), watchtower()),
    (meta(
        "lagerfeuerplatz", "Lagerfeuerplatz", "Natur", "Leicht", "ca. 10 Minuten",
        "Ein runder Platz aus Kies mit Lagerfeuer in der Mitte und Bänken rundherum. Ein guter Treffpunkt für den Abend.",
        [
            "Das Lagerfeuer brennt auf einem Kreis aus Bruchstein, außen herum liegt ein Ring aus Kies. An allen vier Seiten stehen Bänke aus Treppen, die zum Feuer zeigen.",
            "An den Ecken leuchten Laternen, daneben liegt ein Stapel Feuerholz. Ein Trampelpfad führt von Süden zum Platz.",
        ],
        [
            (1, 1, "Platz", "Ein Kreis aus Kies, etwa sieben Blöcke breit, in der Mitte 3 × 3 Blöcke Bruchstein. Von Süden ein Trampelpfad."),
            (2, 2, "Feuer und Bänke", "Ein Lagerfeuer in die Mitte. Im Abstand von drei Blöcken Bänke aus Treppen, die Lehne zeigt nach außen. Dazu Feuerholz aus Eichenstämmen, eine Truhe und Blumen."),
            (2, 3, "Laternen", "Vier Zäune mit Laternen schräg zwischen den Bänken."),
        ],
        [
            "Auf einem Lagerfeuer kannst du rohes Fleisch und Fisch garen, ganz ohne Kohle.",
            "Ein Heuballen unter dem Lagerfeuer lässt den Rauch viel höher steigen. So sieht man den Platz von weitem.",
            "Mit einer Schaufel löschst du das Feuer, mit Feuerstein und Stahl zündest du es wieder an.",
        ],
    ), campfire_place()),
]
