/**
 * PROJEKTE — Daten
 * -----------------------------------------------------------
 * Live-Websites, die ich gebaut habe/pflege. Felder:
 *  id     eindeutiger Schlüssel
 *  name   Anzeigename der Karte
 *  url    volle URL, wird sowohl als Link als auch fürs Vorschaubild genutzt
 *  tag    kurzer Ein-Wort/Zwei-Wort-Tag, z.B. "Shop", "Portfolio"
 * Vorschaubild nach einem neuen Eintrag erzeugen: python tools/make-project-shots.py <id>
 */
const PROJECTS = [
  { id: "justin-priem", name: "Justin Priem", url: "https://justin-priem.de/", tag: "Portfolio" },
  { id: "aelke", name: "Aelke", url: "https://justinpriem.github.io/aelke.de/", tag: "Website" },
  { id: "egghof1677", name: "Egghof 1677", url: "https://egghof1677.it/", tag: "Website" },
  { id: "priema-nageldesign", name: "Priema Nageldesign", url: "https://justinpriem.github.io/priema-nageldesign.de/", tag: "Website" },
  { id: "repxo", name: "Repxo", url: "https://justinpriem.github.io/repxo/", tag: "Website" },
  { id: "tortenbild-druckerei", name: "Tortenbild-Druckerei", url: "https://www.tortenbild-druckerei.de/de/", tag: "Shop" },
  { id: "apoldaer-shop", name: "Apoldaer Shop", url: "https://www.apoldaer-shop.de/", tag: "Shop" },
  { id: "meingluehwein", name: "Mein Glühwein", url: "https://meingluehwein.de/", tag: "Shop" },
  { id: "sugarprint", name: "Sugarprint", url: "https://sugarprint.de/", tag: "Shop" },
  { id: "neunspringe-shop", name: "Neunspringe Shop", url: "https://www.neunspringe-shop.de/", tag: "Shop" },
  { id: "watzdorfer-shop", name: "Watzdorfer Shop", url: "https://www.watzdorfer-shop.de/", tag: "Shop" },
  { id: "twentysixers-badberka", name: "Twentysixers Bad Berka", url: "https://twentysixersbadberka.de/", tag: "Website" },
];
