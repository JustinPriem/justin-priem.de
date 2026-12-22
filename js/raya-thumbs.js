/**
 * RAYA-VORSCHAUBILDER
 * -----------------------------------------------------------
 * Zu jedem Foto assets/raya/<datei> gehört ein kleines Vorschaubild
 * assets/raya/thumbs/<datei>.webp. Der Admin-Bereich legt es beim Hochladen
 * automatisch an, für Fotos auf anderem Weg: python tools/make-raya-thumbs.py
 * Fehlt ein Vorschaubild, lädt die Seite von selbst das große Foto.
 */
function rayaThumbPath(src) {
  const m = /^assets\/raya\/([^/]+)$/.exec(src || "");
  return m ? `assets/raya/thumbs/${m[1]}.webp` : src;
}

function rayaThumbImg(src, alt) {
  const safeAlt = (alt || "").replace(/&/g, "&amp;").replace(/"/g, "&quot;");
  return `<img src="${rayaThumbPath(src)}" data-full="${src}" alt="${safeAlt}" loading="lazy" decoding="async" onerror="this.onerror=null;this.src=this.dataset.full">`;
}
