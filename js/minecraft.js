// Realm-Karte: bindet die gerenderte Karte (minecraft/map/) ein.
// minecraft/map-info.js schreibt tools/bedrock_map/render.py; fehlt die
// Datei, zeigt die Seite einen Platzhalter.
(function () {
  const info = window.MC_MAP_INFO;
  const frame = document.getElementById("mc-frame");
  const map = document.getElementById("mc-map");

  if (!info) {
    document.getElementById("mc-empty").hidden = false;
    map.hidden = true;
    document.querySelectorAll(".mc-actions .mc-btn").forEach(el => (el.hidden = true));
    return;
  }

  map.src = "minecraft/map/index.html";

  const meta = document.getElementById("mc-meta");
  const parts = [];
  if (info.source === "seed") {
    parts.push(["Gelände aus dem Seed", null]);
    if (info.version) parts.push(["Minecraft", info.version]);
    if (info.size) parts.push(["Ausschnitt", `${info.size.toLocaleString("de-DE")} × ${info.size.toLocaleString("de-DE")} Blöcke`]);
    document.getElementById("mc-note").hidden = false;
  } else if (info.source === "world") {
    parts.push(["Unsere echte Welt", null]);
    if (info.chunks) parts.push(["Erkundet", `${info.chunks.toLocaleString("de-DE")} Chunks`]);
    document.getElementById("mc-note-world").hidden = false;
  }
  if (info.updated) {
    const date = new Date(info.updated + "T00:00:00");
    parts.push(["Stand", isNaN(date) ? info.updated
      : date.toLocaleDateString("de-DE", { day: "numeric", month: "long", year: "numeric" })]);
  }
  parts.forEach(([label, value], i) => {
    if (i) meta.append(" · ");
    meta.append(label + (value ? ": " : ""));
    if (value) {
      const strong = document.createElement("strong");
      strong.textContent = value;
      meta.append(strong);
    }
  });
  meta.hidden = parts.length === 0;

  const fsBtn = document.getElementById("mc-fullscreen");
  if (!frame.requestFullscreen) { fsBtn.hidden = true; return; }
  fsBtn.addEventListener("click", () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else frame.requestFullscreen();
  });
  document.addEventListener("fullscreenchange", () => {
    fsBtn.textContent = document.fullscreenElement ? "Vollbild beenden" : "Vollbild";
  });
})();
