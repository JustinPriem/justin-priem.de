#!/usr/bin/env bash
# Rendert eine Minecraft-Welt als Webkarte nach minecraft/map/.
# Bedrock (.mcworld, gezippter Weltordner oder Ordner) oder Java (Weltordner
# mit region/, z. B. von tools/generate-seed-map.py).
#
# Aufruf:
#   tools/render-minecraft-map.sh <welt.mcworld | Weltordner> [--area=...]
#
# Beispiele:
#   tools/render-minecraft-map.sh ~/Downloads/Realm.mcworld
#   tools/render-minecraft-map.sh ~/Downloads/Realm.mcworld --area='b((-1000,-1000),(1000,1000))'
#
# Benutzt die uNmINeD-CLI (https://unmined.net). Sie wird beim ersten Lauf
# nach .build/unmined/ geladen (in .gitignore) und NICHT ins Repo gelegt:
# Die uNmINeD-Lizenz erlaubt keine Weitergabe des Programms, nur die Nutzung.
# Die erzeugte Karte (Bilder + Viewer) darf ganz normal veröffentlicht werden.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT="$ROOT/minecraft/map"
INFO="$ROOT/minecraft/map-info.js"
CLI_DIR="$ROOT/.build/unmined"

if [ $# -lt 1 ]; then
  sed -n '2,10p' "$0" | sed 's/^# \{0,1\}//'
  exit 1
fi
WORLD_IN="$1"; shift

# --- uNmINeD-CLI besorgen (passend zum Betriebssystem) ---------------------
case "$(uname -s)-$(uname -m)" in
  Linux-x86_64)  PKG=unmined-cli-linux-x64-dev ;;
  Linux-aarch64) PKG=unmined-cli-linux-arm64-dev ;;
  Darwin-arm64)  PKG=unmined-cli-macos-arm64-dev ;;
  Darwin-x86_64) PKG=unmined-cli-macos-intel-dev ;;
  *) echo "Unbekanntes System: $(uname -s)-$(uname -m). Unter Windows siehe README." >&2; exit 1 ;;
esac
CLI="$(find "$CLI_DIR" -maxdepth 3 -type f -name unmined-cli 2>/dev/null | head -n1 || true)"
if [ -z "$CLI" ]; then
  echo "» Lade uNmINeD-CLI ($PKG) …"
  mkdir -p "$CLI_DIR"
  curl -fsSL -o "$CLI_DIR/cli.tgz" "https://unmined.net/download/$PKG/"
  tar -xzf "$CLI_DIR/cli.tgz" -C "$CLI_DIR"
  rm "$CLI_DIR/cli.tgz"
  CLI="$(find "$CLI_DIR" -maxdepth 3 -type f -name unmined-cli | head -n1)"
  chmod +x "$CLI"
fi

# --- Welt vorbereiten: .mcworld/.zip ist ein ZIP mit level.dat + db/ -------
TMP=""
cleanup() { if [ -n "$TMP" ]; then rm -rf "$TMP"; fi; }
trap cleanup EXIT
if [ -f "$WORLD_IN" ]; then
  TMP="$(mktemp -d)"
  echo "» Entpacke $(basename "$WORLD_IN") …"
  unzip -q "$WORLD_IN" -d "$TMP"
  WORLD="$(dirname "$(find "$TMP" -maxdepth 3 -name level.dat | head -n1)")"
else
  WORLD="$WORLD_IN"
fi
if [ ! -f "$WORLD/level.dat" ] || { [ ! -d "$WORLD/db" ] && [ ! -d "$WORLD/region" ] && [ ! -d "$WORLD/dimensions" ]; }; then
  echo "Keine Minecraft-Welt gefunden (level.dat und db/, region/ oder dimensions/ fehlen) in: $WORLD_IN" >&2
  exit 1
fi

# --- Rendern ---------------------------------------------------------------
# webp (verlustbehaftet) hält die Karte klein genug für GitHub Pages.
# Absichtlich OHNE --players: Gamertags und Positionen der Mitspieler
# landen so nicht öffentlich im Netz.
echo "» Rendere Karte nach minecraft/map/ …"
mkdir -p "$OUT"
"$CLI" web render \
  --world="$WORLD" \
  --output="$OUT" \
  --imageformat=webp --webp-format=lossy --webp-quality=80 \
  --zoomin=1 \
  --shadows=true \
  --background='#0D1220' \
  --showgrid=false \
  -c \
  "$@"

printf 'window.MC_MAP_INFO = { updated: "%s" };\n' "$(date +%Y-%m-%d)" > "$INFO"

echo
echo "Fertig. Größe der Karte: $(du -sh "$OUT" | cut -f1)"
echo "Ansehen: im Repo-Ordner 'python3 -m http.server' starten und http://localhost:8000/minecraft.html öffnen."
echo "Veröffentlichen: minecraft/ committen und pushen."
