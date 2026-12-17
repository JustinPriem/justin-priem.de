// Realm-Karte: bindet die von uNmINeD erzeugte Karte (minecraft/map/) ein.
// minecraft/map-info.js gibt es erst, nachdem tools/render-minecraft-map.sh
// gelaufen ist — bis dahin zeigt die Seite einen Platzhalter.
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

  if (info.updated) {
    const meta = document.getElementById("mc-meta");
    const date = new Date(info.updated + "T00:00:00");
    const text = isNaN(date) ? info.updated
      : date.toLocaleDateString("de-DE", { day: "numeric", month: "long", year: "numeric" });
    meta.innerHTML = "Stand der Karte: <strong></strong>";
    meta.querySelector("strong").textContent = text;
    meta.hidden = false;
  }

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
