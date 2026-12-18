#!/usr/bin/env python3
"""Erzeugt aus einem Seed eine Welt und rendert sie als Webkarte nach minecraft/map/.

Für Realms, deren Welt sich nicht als Datei herunterladen lässt: Aus dem Seed
entsteht das natürliche Gelände (Berge, Flüsse, Meere, Biome), aber nichts,
was gebaut oder abgebaut wurde.

Aufruf:
  python3 tools/generate-seed-map.py <seed> [--radius 1024] [--center-x 0] [--center-z 0]

Wie es funktioniert:
  1. Lädt den offiziellen Minecraft-Server (Java Edition, neueste Version) von
     Mojang nach .build/mcserver/ (in .gitignore, kommt nicht ins Repo).
  2. Startet ihn mit dem Seed und lässt das Gebiet chunkweise erzeugen
     (per /forceload, in Blöcken von 16x16 Chunks).
  3. Rendert die Welt mit tools/render-minecraft-map.sh (uNmINeD).

Java und Bedrock erzeugen seit 1.18 mit demselben Seed dasselbe Gelände.
Strukturen wie Dörfer liegen bei Bedrock an anderen Stellen, Bäume und
Pflanzen weichen ab.

WICHTIG: Das Skript akzeptiert die Minecraft-EULA (eula.txt), sonst startet
der Server nicht: https://aka.ms/MinecraftEULA
Wer es ausführt, stimmt ihr damit zu.

Braucht die Java-Version, die der Server verlangt (Minecraft 26.x: Java 25).
Pfad zu einer anderen Java-Installation über die Umgebungsvariable JAVA.
"""
import argparse
import glob
import hashlib
import json
import os
import shutil
import subprocess
import sys
import time
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BUILD = os.path.join(ROOT, ".build", "mcserver")
INFO = os.path.join(ROOT, "minecraft", "map-info.js")
MANIFEST = "https://piston-meta.mojang.com/mc/game/version_manifest_v2.json"
BATCH = 16  # Chunks pro Seite: 16x16 = 256, das Maximum von /forceload
BATCH_TIMEOUT = 60  # Sekunden, die ein Abschnitt höchstens brauchen sollte


def log(msg):
    print(f"» {msg}", flush=True)


def fetch_json(url):
    with urllib.request.urlopen(url) as r:
        return json.load(r)


def get_server():
    manifest = fetch_json(MANIFEST)
    version = manifest["latest"]["release"]
    meta_url = next(v["url"] for v in manifest["versions"] if v["id"] == version)
    meta = fetch_json(meta_url)
    dl = meta["downloads"]["server"]
    java_major = meta.get("javaVersion", {}).get("majorVersion", 21)
    jar = os.path.join(BUILD, version, "server.jar")
    if not os.path.exists(jar) or sha1(jar) != dl["sha1"]:
        log(f"Lade Minecraft-Server {version} …")
        os.makedirs(os.path.dirname(jar), exist_ok=True)
        urllib.request.urlretrieve(dl["url"], jar)
        if sha1(jar) != dl["sha1"]:
            sys.exit("Prüfsumme des Servers stimmt nicht.")
    return version, jar, java_major


def sha1(path):
    h = hashlib.sha1()
    with open(path, "rb") as f:
        for block in iter(lambda: f.read(1 << 20), b""):
            h.update(block)
    return h.hexdigest()


def find_java(major):
    candidates = [os.environ.get("JAVA")] + sorted(
        glob.glob(f"/usr/lib/jvm/java-{major}*/bin/java")
        + glob.glob(f"/Library/Java/JavaVirtualMachines/*{major}*/Contents/Home/bin/java")
    ) + [shutil.which("java")]
    for c in candidates:
        if not c or not os.path.exists(c):
            continue
        out = subprocess.run([c, "-version"], capture_output=True, text=True).stderr
        for line in out.splitlines():
            if "version" in line:
                v = line.split('"')[1] if '"' in line else ""
                if v and int(v.split(".")[0]) >= major:
                    return c
    sys.exit(f"Java {major} oder neuer wird gebraucht (Umgebungsvariable JAVA setzen).")


class Server:
    def __init__(self, java, jar, workdir):
        self.workdir = workdir
        self.logfile = os.path.join(workdir, "logs", "latest.log")
        self.proc = subprocess.Popen(
            [java, "-Xms2G", "-Xmx6G", "-jar", jar, "--nogui"],
            cwd=workdir, stdin=subprocess.PIPE, stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL, text=True,
        )

    def send(self, cmd):
        self.proc.stdin.write(cmd + "\n")
        self.proc.stdin.flush()

    def log_text(self):
        try:
            with open(self.logfile, encoding="utf-8", errors="replace") as f:
                return f.read()
        except FileNotFoundError:
            return ""

    def wait_for(self, text, start=0, timeout=600):
        end = time.time() + timeout
        while time.time() < end:
            if self.proc.poll() is not None:
                sys.exit("Der Server hat sich beendet, siehe " + self.logfile)
            if text in self.log_text()[start:]:
                return
            time.sleep(0.5)
        sys.exit(f"Zeitüberschreitung beim Warten auf: {text}")

    def all_loaded(self, points):
        """Prüft per /execute if loaded, ob die Chunks an diesen Punkten fertig sind."""
        start = len(self.log_text())
        for x, z in points:
            self.send(f"execute if loaded {x} 0 {z}")
        marker = f"check-{time.time_ns()}"
        self.send(f"say {marker}")
        self.wait_for(marker, start)
        out = self.log_text()[start:]
        return out.count("Test passed") == len(points)

    def stop(self):
        self.send("save-all flush")
        self.send("stop")
        self.proc.wait(timeout=300)


def main():
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("seed")
    ap.add_argument("--radius", type=int, default=1024, help="Halbe Kantenlänge in Blöcken (Standard 1024)")
    ap.add_argument("--center-x", type=int, default=0)
    ap.add_argument("--center-z", type=int, default=0)
    args = ap.parse_args()

    version, jar, java_major = get_server()
    java = find_java(java_major)

    workdir = os.path.join(BUILD, "world-" + args.seed.lstrip("-").replace("/", "_")[:40])
    os.makedirs(workdir, exist_ok=True)
    with open(os.path.join(workdir, "eula.txt"), "w") as f:
        f.write("# https://aka.ms/MinecraftEULA (akzeptiert durch Aufruf von generate-seed-map.py)\neula=true\n")
    props = {
        "level-seed": args.seed,
        "level-name": "world",
        "online-mode": "false",
        "server-ip": "127.0.0.1",
        "server-port": "25599",
        "view-distance": "2",
        "simulation-distance": "2",
        "spawn-protection": "0",
        "sync-chunk-writes": "false",
        "max-tick-time": "-1",
        # Sonst pausiert der Server nach 60 s ohne Spieler und erzeugt nichts mehr.
        "pause-when-empty-seconds": "-1",
        "enable-query": "false",
        "enable-rcon": "false",
    }
    with open(os.path.join(workdir, "server.properties"), "w") as f:
        f.writelines(f"{k}={v}\n" for k, v in props.items())

    log(f"Starte Server (Minecraft {version}, Seed {args.seed}) …")
    srv = Server(java, jar, workdir)
    srv.wait_for("Done (")

    cx0 = (args.center_x - args.radius) >> 4
    cz0 = (args.center_z - args.radius) >> 4
    cx1 = (args.center_x + args.radius - 1) >> 4
    cz1 = (args.center_z + args.radius - 1) >> 4
    batches = [
        (x, z, min(x + BATCH - 1, cx1), min(z + BATCH - 1, cz1))
        for z in range(cz0, cz1 + 1, BATCH)
        for x in range(cx0, cx1 + 1, BATCH)
    ]
    total_chunks = (cx1 - cx0 + 1) * (cz1 - cz0 + 1)
    log(f"Erzeuge {total_chunks} Chunks in {len(batches)} Abschnitten …")
    t0 = time.time()
    for i, (x0, z0, x1, z1) in enumerate(batches, 1):
        bx0, bz0, bx1, bz1 = x0 * 16, z0 * 16, x1 * 16 + 15, z1 * 16 + 15
        srv.send(f"forceload add {bx0} {bz0} {bx1} {bz1}")
        mx, mz = (bx0 + bx1) // 2, (bz0 + bz1) // 2
        points = [(bx0, bz0), (bx1, bz0), (bx0, bz1), (bx1, bz1), (mx, mz)]
        time.sleep(1)
        # Selten meldet ein Chunk nie "fertig". Nach einer Weile die
        # Markierung einmal erneuern und dann trotzdem weitermachen: Das
        # Gelände ist zu dem Zeitpunkt längst erzeugt und gespeichert.
        deadline = time.time() + BATCH_TIMEOUT
        retried = False
        while not srv.all_loaded(points):
            if time.time() > deadline:
                if retried:
                    log(f"Abschnitt {i} meldet nicht alle Chunks als fertig, mache weiter.")
                    break
                srv.send("forceload remove all")
                srv.send(f"forceload add {bx0} {bz0} {bx1} {bz1}")
                deadline, retried = time.time() + BATCH_TIMEOUT, True
            time.sleep(2)
        srv.send("forceload remove all")
        if i % 8 == 0 or i == len(batches):
            srv.send("save-all")
            rate = i * BATCH * BATCH / (time.time() - t0)
            log(f"{i}/{len(batches)} Abschnitte, ~{rate:.0f} Chunks/s")
    srv.stop()

    world = os.path.join(workdir, "world")
    area = f"b(({args.center_x - args.radius},{args.center_z - args.radius}),({args.center_x + args.radius},{args.center_z + args.radius}))"
    subprocess.run(
        [os.path.join(ROOT, "tools", "render-minecraft-map.sh"), world,
         f"--area={area}", f"--centerx={args.center_x}", f"--centerz={args.center_z}"],
        check=True,
    )

    info = {
        "updated": time.strftime("%Y-%m-%d"),
        "source": "seed",
        "seed": args.seed,
        "version": version,
        "size": 2 * args.radius,
    }
    with open(INFO, "w") as f:
        f.write("window.MC_MAP_INFO = " + json.dumps(info, ensure_ascii=False) + ";\n")
    log("Fertig.")


if __name__ == "__main__":
    main()
