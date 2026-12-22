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

  // Versionsparameter, damit nach neuem Rendern nicht der alte Viewer aus dem Cache kommt
  map.src = "minecraft/map/index.html?v=" + encodeURIComponent(info.updated || "");

  // Infos als Tooltip: Titelzeile weiß, Zeilen grau, Zahlen gelb
  const box = document.getElementById("mc-info");
  const lines = document.getElementById("mc-info-lines");
  const line = (value, label) => {
    const li = document.createElement("li");
    const strong = document.createElement("strong");
    strong.textContent = value;
    li.append(strong, " " + label);
    lines.append(li);
  };
  const de = n => n.toLocaleString("de-DE");

  if (info.source === "seed") {
    document.getElementById("mc-info-title").textContent = "Gelände aus dem Seed";
    if (info.size) line(`${de(info.size)} × ${de(info.size)}`, "Blöcke Ausschnitt");
    if (info.version) line(info.version, "Minecraft-Version");
    document.getElementById("mc-note").hidden = false;
  } else {
    document.getElementById("mc-info-title").textContent = "Erkundete Welt";
    if (info.chunks) line(de(info.chunks), "Chunks gespeichert");
    document.getElementById("mc-note-world").hidden = false;
  }
  if (info.updated) {
    const date = new Date(info.updated + "T00:00:00");
    const li = document.createElement("li");
    li.textContent = "Stand: " + (isNaN(date) ? info.updated
      : date.toLocaleDateString("de-DE", { day: "numeric", month: "long", year: "numeric" }));
    lines.append(li);
  }
  box.hidden = false;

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
