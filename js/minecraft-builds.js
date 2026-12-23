// Minecraft Bauwerk-Ideen: zeigt die Bauwerke aus js/minecraft-builds-data.js.
// Übersicht (minecraft-bauwerke.html): Karten mit Vorschaubild.
// Einzelseite (minecraft-bauwerk.html?id=…): drehbare 3D-Ansicht, Bauplan
// Ebene für Ebene, Bauschritte und Materialliste.
// Alle Texturen werden hier gezeichnet (16 × 16 Pixel, wie im Spiel).
(function () {
  const BUILDS = window.MC_BUILDS || [];
  const overviewEl = document.getElementById("mb-overview");
  const buildEl = document.getElementById("mb-build");
  if (!BUILDS.length || (!overviewEl && !buildEl)) return;

  const DETAIL = "minecraft-bauwerk";
  const DIRS = { n: "Norden", e: "Osten", s: "Süden", w: "Westen" };
  const ROT = { n: "e", e: "s", s: "w", w: "n" };
  const de = n => n.toLocaleString("de-DE");

  // --- Zufall mit festem Startwert, damit Texturen immer gleich aussehen ----
  function rng(str) {
    let h = 2166136261;
    for (const c of str) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
    let s = h >>> 0 || 1;
    return () => {
      s ^= s << 13; s >>>= 0;
      s ^= s >>> 17;
      s ^= s << 5; s >>>= 0;
      return s / 4294967296;
    };
  }
  const pick = (r, list) => list[Math.floor(r() * list.length)];
  const noise = (c, r, tones, x0 = 0, y0 = 0, x1 = 16, y1 = 16) => {
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      c.fillStyle = pick(r, tones); c.fillRect(x, y, 1, 1);
    }
  };
  const frame = (c, color, w = 1) => {
    c.fillStyle = color;
    c.fillRect(0, 0, 16, w); c.fillRect(0, 16 - w, 16, w); c.fillRect(0, 0, w, 16); c.fillRect(16 - w, 0, w, 16);
  };

  // --- Texturen ------------------------------------------------------------
  const STONE = ["#5d5d5d", "#6f6f6f", "#7e7e7e", "#8c8c8c", "#9d9d9d"];
  const PLANK = ["#9a7b47", "#a4844e", "#ad8c55", "#9f804a"];
  const PAINT = {
    cobble(c, r) {
      noise(c, r, STONE);
      c.fillStyle = "#4a4a4a";
      for (let k = 0; k < 9; k++) {
        const x = Math.floor(r() * 16), y = Math.floor(r() * 16), len = 2 + Math.floor(r() * 4);
        if (r() < .5) c.fillRect(x, y, len, 1); else c.fillRect(x, y, 1, len);
      }
    },
    mossy(c, r) {
      PAINT.cobble(c, r);
      const greens = ["#4f6f2c", "#5e7f33", "#6c913b"];
      for (let k = 0; k < 7; k++) {
        const cx = Math.floor(r() * 16), cy = Math.floor(r() * 16);
        for (let j = 0; j < 6; j++) {
          c.fillStyle = pick(r, greens);
          c.fillRect((cx + Math.floor(r() * 4) - 1) & 15, (cy + Math.floor(r() * 3) - 1) & 15, 1, 1);
        }
      }
    },
    planks(c, r) {
      noise(c, r, PLANK);
      c.fillStyle = "#735932";
      for (let b = 0; b < 4; b++) {
        c.fillRect(0, b * 4 + 3, 16, 1);
        c.fillRect((b * 7 + 3) % 16, b * 4, 1, 3);
      }
      c.fillStyle = "#b8975e";
      for (let k = 0; k < 6; k++) c.fillRect(Math.floor(r() * 14), Math.floor(r() * 4) * 4 + 1, 2, 1);
    },
    logSide(c, r) {
      const tones = ["#5b4426", "#6a5030", "#4d3920", "#614a2b"];
      for (let x = 0; x < 16; x++) {
        const base = pick(r, tones);
        for (let y = 0; y < 16; y++) {
          c.fillStyle = r() < .2 ? pick(r, tones) : base; c.fillRect(x, y, 1, 1);
        }
      }
    },
    logTop(c, r) {
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
        const d = Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5));
        let col;
        if (d > 6.5) col = r() < .5 ? "#5b4426" : "#4d3920";
        else col = Math.floor(d) % 2 ? "#b4925a" : "#9e7c47";
        c.fillStyle = col; c.fillRect(x, y, 1, 1);
      }
    },
    glass(c) {
      c.fillStyle = "rgba(196, 228, 240, .28)"; c.fillRect(0, 0, 16, 16);
      frame(c, "rgba(232, 246, 251, .95)");
      c.fillStyle = "rgba(255, 255, 255, .75)";
      for (let k = 0; k < 3; k++) c.fillRect(3 + k, 5 - k, 1, 1);
      c.fillRect(10, 11, 1, 1); c.fillRect(11, 10, 1, 1);
    },
    glowstone(c, r) { noise(c, r, ["#f9d27a", "#e7b04b", "#fff0b0", "#c98d30", "#f4c45c"]); },
    lantern(c) {
      c.fillStyle = "#34343c"; c.fillRect(0, 0, 16, 16);
      c.fillStyle = "#f2b54a"; c.fillRect(3, 3, 10, 10);
      c.fillStyle = "#ffe08a"; c.fillRect(5, 5, 6, 6);
      c.fillStyle = "#fff6cf"; c.fillRect(7, 6, 2, 4);
    },
    metal(c, r) { noise(c, r, ["#2b2b32", "#34343c", "#3e3e47"]); },
    barrelSide(c, r) {
      const tones = ["#7a5a34", "#6d4f2c", "#836139"];
      for (let x = 0; x < 16; x++) {
        const base = x % 4 === 3 ? "#563f22" : pick(r, tones);
        for (let y = 0; y < 16; y++) { c.fillStyle = base; c.fillRect(x, y, 1, 1); }
      }
      c.fillStyle = "#4b4b52"; c.fillRect(0, 2, 16, 1); c.fillRect(0, 13, 16, 1);
    },
    barrelTop(c, r) {
      PAINT.barrelSide(c, r);
      frame(c, "#563f22", 2);
      c.fillStyle = "#3b2a17"; c.fillRect(6, 6, 4, 4);
    },
    haySide(c, r) {
      noise(c, r, ["#c9a630", "#b8962a", "#d6b644", "#a9862a"]);
      c.fillStyle = "#7a4a1e"; c.fillRect(0, 3, 16, 1); c.fillRect(0, 12, 16, 1);
    },
    hayTop(c, r) {
      noise(c, r, ["#c9a630", "#b8962a", "#d6b644"]);
      frame(c, "#7a4a1e");
    },
    mapSide(c, r) {
      noise(c, r, ["#5a4126", "#4e3820", "#634829"]);
      c.fillStyle = "#d8c9a0"; c.fillRect(0, 0, 16, 2);
      c.fillStyle = "#3a2a17"; c.fillRect(2, 5, 12, 1);
    },
    mapTop(c, r) {
      c.fillStyle = "#5a4126"; c.fillRect(0, 0, 16, 16);
      c.fillStyle = "#dccfa6"; c.fillRect(1, 1, 14, 14);
      const spots = ["#7aa04a", "#4a7ab8", "#8fb35a"];
      for (let k = 0; k < 14; k++) {
        c.fillStyle = pick(r, spots); c.fillRect(2 + Math.floor(r() * 11), 2 + Math.floor(r() * 11), 2, 1);
      }
      c.fillStyle = "#c23a2a"; c.fillRect(9, 6, 1, 1);
    },
    bell(c, r) {
      noise(c, r, ["#e5b83a", "#f5d35a", "#c9992b"]);
      c.fillStyle = "#9c7420"; c.fillRect(0, 13, 16, 1);
    },
    pot(c, r) { noise(c, r, ["#8a4a33", "#7b4231", "#95543a"]); },
    flower(c) {
      c.fillStyle = "#3f7a2a"; c.fillRect(0, 0, 16, 16);
      c.fillStyle = "#c8282a"; c.fillRect(0, 0, 16, 8);
      c.fillStyle = "#1e1e1e"; c.fillRect(6, 3, 4, 2);
    },
    compSide(c, r) {
      const tones = ["#7a5a34", "#6d4f2c", "#836139"];
      for (let y = 0; y < 16; y++) {
        const base = y % 4 === 3 ? "#563f22" : pick(r, tones);
        for (let x = 0; x < 16; x++) { c.fillStyle = base; c.fillRect(x, y, 1, 1); }
      }
      c.fillStyle = "#563f22"; c.fillRect(0, 0, 2, 16); c.fillRect(14, 0, 2, 16);
    },
    compTop(c, r) {
      PAINT.compSide(c, r);
      noise(c, r, ["#3a2a1a", "#46331f", "#4f6f2c"], 2, 2, 14, 14);
    },
    pathTop(c, r) { noise(c, r, ["#9c8b4e", "#8f7f45", "#a89657", "#94834a"]); },
    dirt(c, r) { noise(c, r, ["#7a5534", "#6b4a2c", "#8a6440", "#73502f"]); },
    pathSide(c, r) {
      PAINT.dirt(c, r);
      c.fillStyle = "#9c8b4e"; c.fillRect(0, 0, 16, 2);
    },
    grassTop(c, r) { noise(c, r, ["#5b8c32", "#679b3a", "#4f7d2b", "#72a541"]); },
    grassSide(c, r) {
      PAINT.dirt(c, r);
      noise(c, r, ["#5b8c32", "#679b3a", "#4f7d2b"], 0, 0, 16, 3);
      for (let x = 0; x < 16; x++) if (r() < .5) { c.fillStyle = "#4f7d2b"; c.fillRect(x, 3, 1, 1 + Math.floor(r() * 2)); }
    },
    mud(c, r) { noise(c, r, ["#3c3837", "#45403d", "#4e4845", "#36312f"]); },
    water(c, r) {
      noise(c, r, ["rgba(52, 104, 214, .72)", "rgba(63, 118, 228, .72)", "rgba(44, 92, 196, .72)"]);
      c.fillStyle = "rgba(170, 205, 255, .55)";
      for (let k = 0; k < 6; k++) c.fillRect(Math.floor(r() * 13), Math.floor(r() * 16), 3, 1);
    },
    lava(c, r) {
      noise(c, r, ["#d4560f", "#e8721a", "#f59a2a", "#c2420c"]);
      c.fillStyle = "#ffd25a";
      for (let k = 0; k < 7; k++) c.fillRect(Math.floor(r() * 14), Math.floor(r() * 16), 2, 1);
    },
    door(c, r) {
      const tones = ["#8a6a3d", "#7e6036", "#957344"];
      for (let x = 0; x < 16; x++) {
        const base = x % 5 === 4 ? "#614a2a" : pick(r, tones);
        for (let y = 0; y < 16; y++) { c.fillStyle = base; c.fillRect(x, y, 1, 1); }
      }
      c.fillStyle = "#614a2a"; c.fillRect(0, 0, 16, 1); c.fillRect(0, 15, 16, 1);
      c.fillStyle = "#3a2c18"; c.fillRect(12, 8, 2, 1);
    },
    ladder(c) {
      c.fillStyle = "#9c7a45";
      c.fillRect(2, 0, 2, 16); c.fillRect(12, 0, 2, 16);
      for (let y = 1; y < 16; y += 4) c.fillRect(2, y, 12, 2);
      c.fillStyle = "#6e5430";
      c.fillRect(3, 0, 1, 16); c.fillRect(13, 0, 1, 16);
    },
    furnaceSide(c, r) { noise(c, r, ["#6f6f6f", "#7b7b7b", "#868686", "#636363"]); frame(c, "#555555"); },
    furnaceTop(c, r) { noise(c, r, ["#7b7b7b", "#868686", "#6f6f6f"]); },
    furnaceFront(c, r) {
      PAINT.furnaceSide(c, r);
      c.fillStyle = "#1e1e1e"; c.fillRect(4, 8, 8, 5);
      c.fillStyle = "#3a3a3a"; c.fillRect(3, 3, 10, 2);
      c.fillStyle = "#d06a1a"; c.fillRect(5, 11, 6, 2);
      c.fillStyle = "#f5b13a"; c.fillRect(6, 12, 4, 1);
    },
    blastSide(c, r) {
      noise(c, r, ["#55555c", "#5f5f66", "#4a4a50"]);
      c.fillStyle = "#3a3a40"; c.fillRect(0, 0, 16, 2); c.fillRect(0, 14, 16, 2);
      c.fillStyle = "#8a8a92"; c.fillRect(2, 5, 12, 1); c.fillRect(2, 10, 12, 1);
    },
    blastTop(c, r) { noise(c, r, ["#55555c", "#4a4a50"]); frame(c, "#8a8a92"); },
    blastFront(c, r) {
      PAINT.blastSide(c, r);
      c.fillStyle = "#1a1a1e"; c.fillRect(3, 7, 10, 6);
      c.fillStyle = "#e0782a";
      for (let x = 4; x < 12; x += 2) c.fillRect(x, 9, 1, 3);
    },
    chestSide(c, r) {
      noise(c, r, ["#a0702a", "#946624", "#ab7a32"]);
      frame(c, "#5e3c12");
      c.fillStyle = "#5e3c12"; c.fillRect(0, 5, 16, 1);
    },
    chestFront(c, r) {
      PAINT.chestSide(c, r);
      c.fillStyle = "#c9c9c9"; c.fillRect(7, 4, 2, 4);
      c.fillStyle = "#6b6b6b"; c.fillRect(7, 7, 2, 1);
    },
    chestTop(c, r) { noise(c, r, ["#a0702a", "#946624", "#ab7a32"]); frame(c, "#5e3c12"); },
    anvil(c, r) { noise(c, r, ["#3f3f44", "#47474d", "#38383c", "#505056"]); },
    grindstone(c, r) {
      noise(c, r, ["#8d8d8d", "#9a9a9a", "#7f7f7f"]);
      c.fillStyle = "#6a6a6a"; c.fillRect(0, 7, 16, 2);
    },
    smithTop(c, r) {
      noise(c, r, ["#2f2f36", "#383840"]);
      frame(c, "#6b3f2a", 2);
      c.fillStyle = "#8a8a92"; c.fillRect(4, 4, 8, 8);
    },
    smithSide(c, r) {
      noise(c, r, ["#4a2f22", "#553627", "#3f281d"]);
      c.fillStyle = "#2f2f36"; c.fillRect(0, 0, 16, 4);
      c.fillStyle = "#8a8a92"; c.fillRect(3, 7, 3, 3); c.fillRect(10, 7, 3, 3);
    },
    campfireSide(c, r) {
      c.fillStyle = "#4d3920"; c.fillRect(0, 0, 16, 16);
      noise(c, r, ["#5b4426", "#4d3920", "#6a5030"], 0, 9, 16, 16);
      c.fillStyle = "#e8721a"; c.fillRect(3, 6, 10, 3);
    },
    campfireTop(c, r) {
      noise(c, r, ["#5b4426", "#4d3920"]);
      c.fillStyle = "#f59a2a"; c.fillRect(4, 4, 8, 8);
      c.fillStyle = "#ffd25a"; c.fillRect(6, 6, 4, 4);
    },
    fire(c, r) {
      noise(c, r, ["rgba(245, 154, 42, .9)", "rgba(232, 114, 26, .85)", "rgba(255, 210, 90, .9)"]);
      c.clearRect(0, 0, 3, 6); c.clearRect(13, 0, 3, 6); c.clearRect(6, 0, 4, 3);
    },
    cauldronSide(c, r) {
      noise(c, r, ["#3f3f44", "#47474d", "#38383c"]);
      c.fillStyle = "#2a2a2e"; c.fillRect(0, 12, 4, 4); c.fillRect(12, 12, 4, 4);
      c.clearRect(4, 13, 8, 3);
    },
    cauldronTop(c, r) {
      PAINT.water(c, r);
      frame(c, "#3f3f44", 2);
    },
    craftTop(c, r) {
      PAINT.planks(c, r);
      frame(c, "#6b5132", 1);
      c.fillStyle = "#6b5132"; c.fillRect(5, 1, 1, 14); c.fillRect(10, 1, 1, 14); c.fillRect(1, 5, 14, 1); c.fillRect(1, 10, 14, 1);
    },
    craftSide(c, r) {
      PAINT.planks(c, r);
      c.fillStyle = "#6b5132"; c.fillRect(0, 0, 16, 3);
      c.fillStyle = "#8a8a92"; c.fillRect(3, 6, 1, 6); c.fillRect(2, 6, 3, 1);
      c.fillStyle = "#6e5430"; c.fillRect(11, 6, 1, 7);
      c.fillStyle = "#8a8a92"; c.fillRect(10, 5, 3, 2);
    },
    bookshelf(c, r) {
      PAINT.planks(c, r);
      const books = ["#8e2a20", "#2a4f8e", "#2f7a3a", "#c9a630", "#6a3a7a", "#a85a20"];
      for (const row of [1, 9]) {
        c.fillStyle = "#3a2a17"; c.fillRect(1, row, 14, 6);
        for (let x = 1; x < 15; x++) {
          if (r() < .15) continue;
          c.fillStyle = pick(r, books);
          c.fillRect(x, row + (r() < .3 ? 1 : 0), 1, 6 - (r() < .3 ? 1 : 0));
        }
      }
    },
    lectern(c, r) {
      PAINT.planks(c, r);
      c.fillStyle = "#e6dcc0"; c.fillRect(3, 3, 10, 10);
      c.fillStyle = "#8e2a20"; c.fillRect(7, 3, 2, 10);
    },
    carpet(c, r) { noise(c, r, ["#a12722", "#b02e28", "#962320"]); },
    woolWhite(c, r) { wool(c, r, ["#e9ecec", "#dfe3e3", "#f3f5f5", "#d6dada"], "#c4c9c9"); },
    woolRed(c, r) { wool(c, r, ["#a12722", "#b02e28", "#962320", "#8c1f1c"], "#771a17"); },
    woolYellow(c, r) { wool(c, r, ["#f8c527", "#f0b81c", "#fdd43a", "#e5a913"], "#c8900f"); },
    woolBlue(c, r) { wool(c, r, ["#35399d", "#3c44aa", "#2e3290", "#424ab5"], "#262a7a"); },
    stoneBricks(c, r) {
      noise(c, r, ["#7a7a7a", "#858585", "#717171", "#7f7f7f"]);
      c.fillStyle = "#5a5a5a";
      c.fillRect(0, 7, 16, 1); c.fillRect(0, 15, 16, 1);
      c.fillRect(7, 0, 1, 7); c.fillRect(15, 0, 1, 7); c.fillRect(3, 8, 1, 7); c.fillRect(11, 8, 1, 7);
      c.fillStyle = "#9a9a9a"; c.fillRect(0, 0, 7, 1); c.fillRect(8, 0, 7, 1); c.fillRect(0, 8, 3, 1); c.fillRect(4, 8, 7, 1);
    },
    stone(c, r) { noise(c, r, ["#7d7d7d", "#747474", "#868686", "#6e6e6e", "#828282"]); },
    gravel(c, r) { noise(c, r, ["#837f7e", "#6d6a69", "#9a9493", "#5c5958", "#a8a2a0", "#7a6f68"]); },
    leaves(c, r) {
      noise(c, r, ["#3f7a24", "#4a8a2b", "#356b1e", "#2c5a18", "#57962f"]);
      c.fillStyle = "#1f4012";
      for (let k = 0; k < 14; k++) c.fillRect(Math.floor(r() * 16), Math.floor(r() * 16), 1, 1);
    },
    farmTop(c, r) {
      noise(c, r, ["#4a3018", "#55381d", "#3f2914", "#5c3d20"]);
      c.fillStyle = "#2f1f0e";
      for (let y = 1; y < 16; y += 4) c.fillRect(0, y, 16, 1);
    },
    wheat(c, r) {
      for (const x of [1, 4, 7, 10, 13]) {
        const h = 2 + Math.floor(r() * 3);
        c.fillStyle = "#8fa43a"; c.fillRect(x, h + 4, 1, 12 - h);
        c.fillStyle = "#6f8a2a"; c.fillRect(x + 1, h + 7, 1, 9 - h);
        c.fillStyle = pick(r, ["#d6b23c", "#c9a230", "#e2c25a"]); c.fillRect(x, h, 2, 5);
        c.fillStyle = "#a8832a"; c.fillRect(x + 1, h + 1, 1, 1); c.fillRect(x, h + 3, 1, 1);
      }
    },
    carrots(c, r) {
      crop(c, r, ["#4f9a2e", "#3f8226", "#5fae38"]);
      c.fillStyle = "#e3812a";
      for (const x of [2, 7, 12]) c.fillRect(x, 13, 2, 3);
    },
    potatoes(c, r) {
      crop(c, r, ["#4f9a2e", "#3f8226", "#5fae38", "#356f1f"]);
      c.fillStyle = "#c9a35a";
      for (const x of [3, 10]) c.fillRect(x, 14, 3, 2);
    },
    beetroots(c, r) {
      crop(c, r, ["#4f9a2e", "#3f8226", "#5fae38"]);
      c.fillStyle = "#9c2a35";
      for (const x of [2, 6, 10, 13]) c.fillRect(x, 9, 1, 7);
      c.fillStyle = "#7a1f2a"; c.fillRect(5, 14, 4, 2);
    },
    cane(c, r) {
      for (const x of [2, 7, 12]) {
        for (let y = 0; y < 16; y++) {
          c.fillStyle = y % 5 === 0 ? "#6f9a3a" : pick(r, ["#99c45a", "#8ab84c", "#a6cf66"]);
          c.fillRect(x, y, 2, 1);
        }
        c.fillStyle = "#5f8a30"; c.fillRect(x + 2, 3 + (x % 4), 2, 1);
      }
    },
    flowerRed(c, r) { bloom(c, r, ["#c8282a", "#e0393a", "#a81e20"], "#1e1e1e"); },
    flowerYellow(c, r) { bloom(c, r, ["#f5d32a", "#ffe24a", "#e0b81a"], "#c98d10"); },
    flowerBlue(c, r) { bloom(c, r, ["#4a6fd8", "#5f85ea", "#3a5bc0"], "#2a3f90"); },
    flowerPurple(c, r) { bloom(c, r, ["#b05ad0", "#c47ae0", "#9446b8"], "#7a2f9a"); },
    lily(c, r) {
      c.fillStyle = "#2f6e1c";
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
        const d = Math.hypot(x - 7.5, y - 7.5);
        if (d > 7.2 || (x > 7 && x < 10 && y < 8)) continue;
        c.fillStyle = pick(r, ["#2f6e1c", "#3a8024", "#285f17"]); c.fillRect(x, y, 1, 1);
      }
    },
    pumpkinSide(c, r) {
      noise(c, r, ["#d9861c", "#e3922a", "#c97614"]);
      c.fillStyle = "#b0650f";
      for (const x of [0, 5, 10, 15]) c.fillRect(x, 0, 1, 16);
    },
    pumpkinTop(c, r) {
      noise(c, r, ["#d9861c", "#e3922a", "#c97614"]);
      c.fillStyle = "#b0650f"; frame(c, "#b0650f");
      c.fillStyle = "#5a7a2a"; c.fillRect(6, 6, 4, 4);
    },
    pumpkinFace(c, r) {
      PAINT.pumpkinSide(c, r);
      c.fillStyle = "#3a2008";
      c.fillRect(3, 4, 3, 3); c.fillRect(10, 4, 3, 3);
      c.fillRect(3, 10, 10, 2); c.fillRect(5, 12, 2, 1); c.fillRect(9, 12, 2, 1);
    },
    melonSide(c, r) {
      noise(c, r, ["#8ab23a", "#7aa22e", "#96be44"]);
      c.fillStyle = "#4f7a1e";
      for (const x of [1, 5, 9, 13]) c.fillRect(x, 0, 2, 16);
    },
    melonTop(c, r) { PAINT.melonSide(c, r); c.fillStyle = "#5a7a2a"; c.fillRect(7, 7, 2, 2); },
    hiveSide(c, r) {
      noise(c, r, ["#b88a4a", "#c49553", "#a97c40"]);
      c.fillStyle = "#8a6430"; c.fillRect(0, 0, 16, 2); c.fillRect(0, 14, 16, 2);
      c.fillStyle = "#e0a828"; c.fillRect(0, 6, 16, 1);
    },
    hiveTop(c, r) {
      PAINT.planks(c, r);
      frame(c, "#8a6430", 2);
    },
    hiveFront(c, r) {
      PAINT.hiveSide(c, r);
      c.fillStyle = "#2a1a08"; c.fillRect(5, 8, 6, 3);
      c.fillStyle = "#f0b830"; c.fillRect(4, 2, 8, 3); c.fillRect(6, 5, 1, 2); c.fillRect(9, 5, 1, 3);
    },
    loomTop(c, r) {
      PAINT.planks(c, r);
      c.fillStyle = "#e8e0d0";
      for (let x = 3; x < 13; x += 2) c.fillRect(x, 1, 1, 14);
      c.fillStyle = "#6b5132"; c.fillRect(0, 0, 16, 2); c.fillRect(0, 14, 16, 2);
    },
    loomSide(c, r) {
      PAINT.planks(c, r);
      c.fillStyle = "#6b5132"; c.fillRect(1, 0, 2, 16); c.fillRect(13, 0, 2, 16);
      c.fillStyle = "#e8e0d0"; c.fillRect(3, 3, 10, 2);
      c.fillStyle = "#b02e28"; c.fillRect(3, 8, 10, 3);
    },
    smokerSide(c, r) {
      PAINT.logSide(c, r);
      c.fillStyle = "#4b4b52"; c.fillRect(0, 0, 16, 3); c.fillRect(0, 13, 16, 3);
    },
    smokerTop(c, r) { noise(c, r, ["#4b4b52", "#55555c", "#3f3f46"]); c.fillStyle = "#2a2a2e"; c.fillRect(3, 3, 10, 10); },
    smokerFront(c, r) {
      PAINT.smokerSide(c, r);
      c.fillStyle = "#1e1e1e"; c.fillRect(3, 6, 10, 6);
      c.fillStyle = "#4b4b52"; for (let x = 4; x < 13; x += 2) c.fillRect(x, 6, 1, 6);
      c.fillStyle = "#d06a1a"; c.fillRect(4, 10, 8, 2);
    },
    brewBase(c, r) { noise(c, r, ["#6f6f6f", "#7b7b7b", "#5f5f5f"]); },
    blazeRod(c, r) { noise(c, r, ["#f0b830", "#e09a1a", "#ffd25a"]); },
    enchantTop(c, r) {
      noise(c, r, ["#2a1838", "#1f1229", "#33203f"]);
      c.fillStyle = "#4fd0d8"; c.fillRect(0, 0, 3, 3); c.fillRect(13, 0, 3, 3); c.fillRect(0, 13, 3, 3); c.fillRect(13, 13, 3, 3);
      c.fillStyle = "#a12722"; c.fillRect(4, 4, 8, 8);
      c.fillStyle = "#e6dcc0"; c.fillRect(5, 5, 6, 6);
    },
    enchantSide(c, r) {
      noise(c, r, ["#2a1838", "#1f1229", "#33203f"]);
      c.fillStyle = "#a12722"; c.fillRect(0, 0, 16, 4);
      c.fillStyle = "#d6b23c"; c.fillRect(0, 4, 16, 1);
      c.fillStyle = "#4fd0d8"; c.fillRect(2, 9, 2, 2); c.fillRect(12, 9, 2, 2);
    },
    bedFoot(c, r) { noise(c, r, ["#a12722", "#b02e28", "#962320"]); frame(c, "#771a17"); },
    bedHeadN(c, r) { bedHead(c, r, "n"); },
    bedHeadE(c, r) { bedHead(c, r, "e"); },
    bedHeadS(c, r) { bedHead(c, r, "s"); },
    bedHeadW(c, r) { bedHead(c, r, "w"); },
    bedSide(c, r) {
      noise(c, r, ["#a12722", "#b02e28"], 0, 0, 16, 9);
      noise(c, r, PLANK, 0, 9, 16, 16);
    },
    sign(c, r) {
      noise(c, r, ["#b8975e", "#ad8c55", "#c2a067"]);
      frame(c, "#735932");
      c.fillStyle = "#2a1e10";
      for (const y of [4, 7, 10]) c.fillRect(3, y, 6 + Math.floor(r() * 5), 1);
    },
    railZ(c) { rail(c, false, "#7a7a7a"); },
    railX(c) { rail(c, true, "#7a7a7a"); },
    pRailZ(c) { rail(c, false, "#e0b81a", true); },
    pRailX(c) { rail(c, true, "#e0b81a", true); },
    torch(c) {
      c.fillStyle = "#6b5132"; c.fillRect(6, 6, 4, 10);
      c.fillStyle = "#ffd25a"; c.fillRect(6, 0, 4, 6);
      c.fillStyle = "#fff3b0"; c.fillRect(7, 1, 2, 3);
    },
    torchTop(c) { c.fillStyle = "#ffd25a"; c.fillRect(0, 0, 16, 16); c.fillStyle = "#fff3b0"; c.fillRect(4, 4, 8, 8); },
    rTorch(c) {
      c.fillStyle = "#6b5132"; c.fillRect(6, 6, 4, 10);
      c.fillStyle = "#e02a1a"; c.fillRect(6, 0, 4, 6);
      c.fillStyle = "#ff7a5a"; c.fillRect(7, 1, 2, 3);
    },
    rTorchTop(c) { c.fillStyle = "#e02a1a"; c.fillRect(0, 0, 16, 16); },
    candle(c) {
      c.fillStyle = "#ece4d0"; c.fillRect(0, 4, 16, 12);
      c.fillStyle = "#d6ccb4"; c.fillRect(0, 4, 4, 12);
      c.fillStyle = "#2a2a2a"; c.fillRect(7, 1, 2, 3);
      c.fillStyle = "#ffd25a"; c.fillRect(6, 0, 4, 2);
    },
    candleTop(c) { c.fillStyle = "#ece4d0"; c.fillRect(0, 0, 16, 16); c.fillStyle = "#ffd25a"; c.fillRect(5, 5, 6, 6); },
  };

  function wool(c, r, tones, dark) {
    noise(c, r, tones);
    c.fillStyle = dark;
    for (let k = 0; k < 10; k++) c.fillRect(Math.floor(r() * 15), Math.floor(r() * 16), 2, 1);
  }
  // Pflanzen auf durchsichtigem Grund
  function crop(c, r, greens) {
    for (const x of [1, 4, 7, 10, 13]) {
      const h = 3 + Math.floor(r() * 4);
      for (let y = h; y < 16; y++) {
        c.fillStyle = pick(r, greens);
        c.fillRect(x + (y < h + 4 ? (r() < .5 ? -1 : 1) : 0), y, 2, 1);
      }
    }
  }
  function bloom(c, r, petals, middle) {
    c.fillStyle = "#3f7a2a"; c.fillRect(7, 6, 2, 10);
    c.fillStyle = "#4f9a2e"; c.fillRect(4, 11, 3, 2); c.fillRect(9, 9, 3, 2);
    for (const [x, y] of [[6, 1], [5, 2], [9, 2], [6, 4], [8, 1], [4, 3], [10, 3], [8, 4]]) {
      c.fillStyle = pick(r, petals); c.fillRect(x, y, 2, 2);
    }
    c.fillStyle = middle; c.fillRect(7, 2, 2, 2);
  }
  function bedHead(c, r, f) {
    noise(c, r, ["#a12722", "#b02e28", "#962320"]);
    c.fillStyle = "#eeeeee";
    if (f === "n") c.fillRect(1, 1, 14, 6);
    if (f === "s") c.fillRect(1, 9, 14, 6);
    if (f === "w") c.fillRect(1, 1, 6, 14);
    if (f === "e") c.fillRect(9, 1, 6, 14);
  }
  function rail(c, alongX, color, powered) {
    const T = (x, y, w, h) => alongX ? c.fillRect(y, x, h, w) : c.fillRect(x, y, w, h);
    c.fillStyle = "#6b5132";
    for (let y = 1; y < 16; y += 4) T(1, y, 14, 2);
    c.fillStyle = color; T(2, 0, 2, 16); T(12, 0, 2, 16);
    if (powered) { c.fillStyle = "#b0201a"; T(7, 0, 2, 16); }
  }

  // Gezeichnete Texturen, je Seite unterschiedlich abgedunkelt (Licht von oben)
  const SHADE = { top: 0, south: .2, east: .38, flat: 0 };
  const texCache = new Map();
  function texture(key, side) {
    const id = key + ":" + side;
    if (texCache.has(id)) return texCache.get(id);
    const cv = document.createElement("canvas");
    cv.width = cv.height = 16;
    const c = cv.getContext("2d");
    PAINT[key](c, rng(key));
    if (SHADE[side]) {
      c.globalCompositeOperation = "source-atop";
      c.fillStyle = `rgba(0, 0, 0, ${SHADE[side]})`;
      c.fillRect(0, 0, 16, 16);
    }
    texCache.set(id, cv);
    return cv;
  }

  // --- Blöcke ----------------------------------------------------------------
  // shape: Form für die Ansicht · solid: voller, undurchsichtiger Würfel
  // ground: vorhandener Boden, zählt nicht zum Material
  // perItem: wie viele Rasterfelder ein Gegenstand belegt (Türen sind 2 hoch)
  const BLOCKS = {
    cobblestone: { name: "Bruchstein", tex: "cobble", solid: true },
    mossy_cobblestone: { name: "Bemooster Bruchstein", tex: "mossy", solid: true },
    cobblestone_stairs: { name: "Bruchsteintreppe", tex: "cobble", shape: "stairs" },
    oak_log: { name: "Eichenstamm", tex: { top: "logTop", side: "logSide" }, solid: true },
    oak_planks: { name: "Eichenholzbretter", tex: "planks", solid: true },
    oak_stairs: { name: "Eichenholztreppe", tex: "planks", shape: "stairs" },
    oak_slab: { name: "Eichenholzstufe", tex: "planks", shape: "slab" },
    glass_pane: { name: "Glasscheibe", tex: "glass", shape: "pane" },
    oak_fence: { name: "Eichenholzzaun", tex: "planks", shape: "fence" },
    oak_fence_gate: { name: "Eichenholzzauntor", tex: "planks", shape: "gate" },
    oak_door: { name: "Eichenholztür", tex: "door", shape: "door", perItem: 2 },
    ladder: { name: "Leiter", tex: "ladder", shape: "ladder" },
    glowstone: { name: "Leuchtstein", tex: "glowstone", solid: true, glow: true },
    lantern: { name: "Laterne", tex: { top: "metal", side: "lantern" }, shape: "lantern", glow: true },
    barrel: { name: "Fass", tex: { top: "barrelTop", side: "barrelSide" }, solid: true },
    hay_block: { name: "Strohballen", tex: { top: "hayTop", side: "haySide" }, solid: true },
    cartography_table: { name: "Kartentisch", tex: { top: "mapTop", side: "mapSide" }, solid: true },
    bell: { name: "Glocke", tex: "bell", shape: "bell", note: "findest du in Dörfern" },
    flower_pot: { name: "Blumentopf mit Mohn", tex: "pot", shape: "pot", note: "je ein Topf und ein Mohn" },
    composter: { name: "Komposter", tex: { top: "compTop", side: "compSide" }, solid: true },
    dirt_path: { name: "Trampelpfad", tex: { top: "pathTop", side: "pathSide" }, shape: "path", ground: true },
    grass_block: { name: "Grasblock", tex: { top: "grassTop", side: "grassSide" }, solid: true, ground: true },
    mud: { name: "Schlamm", tex: "mud", solid: true, note: "Wasserflasche auf Erde" },
    water: { name: "Wasser", tex: "water", shape: "liquid", liquid: true, note: "mit dem Eimer" },
    lava: { name: "Lava", tex: "lava", shape: "liquid", liquid: true, glow: true, note: "mit dem Eimer" },
    furnace: { name: "Ofen", tex: { top: "furnaceTop", side: "furnaceSide", front: "furnaceFront" }, solid: true },
    blast_furnace: { name: "Schmelzofen", tex: { top: "blastTop", side: "blastSide", front: "blastFront" }, solid: true },
    chest: { name: "Truhe", tex: { top: "chestTop", side: "chestSide", front: "chestFront" }, shape: "chest" },
    anvil: { name: "Amboss", tex: "anvil", shape: "anvil" },
    grindstone: { name: "Schleifstein", tex: "grindstone", shape: "grindstone" },
    smithing_table: { name: "Schmiedetisch", tex: { top: "smithTop", side: "smithSide" }, solid: true },
    campfire: { name: "Lagerfeuer", tex: { top: "campfireTop", side: "campfireSide" }, shape: "campfire", glow: true },
    water_cauldron: { name: "Kessel mit Wasser", tex: { top: "cauldronTop", side: "cauldronSide" }, shape: "cauldron", note: "mit dem Eimer füllen" },
    crafting_table: { name: "Werkbank", tex: { top: "craftTop", side: "craftSide" }, solid: true },
    bookshelf: { name: "Bücherregal", tex: { top: "planks", side: "bookshelf" }, solid: true },
    lectern: { name: "Lesepult", tex: { top: "lectern", side: "planks" }, shape: "lectern" },
    red_carpet: { name: "Roter Teppich", tex: "carpet", shape: "carpet" },
    white_wool: { name: "Weiße Wolle", tex: "woolWhite", solid: true },
    red_wool: { name: "Rote Wolle", tex: "woolRed", solid: true },
    yellow_wool: { name: "Gelbe Wolle", tex: "woolYellow", solid: true },
    blue_wool: { name: "Blaue Wolle", tex: "woolBlue", solid: true },
    stone_bricks: { name: "Steinziegel", tex: "stoneBricks", solid: true },
    cobblestone_wall: { name: "Bruchsteinmauer", tex: "cobble", shape: "wall" },
    cobblestone_slab: { name: "Bruchsteinstufe", tex: "cobble", shape: "slab" },
    gravel: { name: "Kies", tex: "gravel", solid: true },
    dirt: { name: "Erde", tex: "dirt", solid: true, ground: true },
    stone: { name: "Stein", tex: "stone", solid: true, ground: true },
    oak_leaves: { name: "Eichenlaub", tex: "leaves", solid: true, ground: true, hint: "Laub vom Baum, wächst von selbst" },
    farmland: { name: "Ackerboden", tex: { top: "farmTop", side: "dirt" }, shape: "path", ground: true, hint: "Erde mit der Hacke umgraben" },
    wheat: { name: "Weizenkörner", tex: "wheat", shape: "crop", note: "auf Ackerboden säen" },
    carrots: { name: "Karotte", tex: "carrots", shape: "crop", note: "auf Ackerboden pflanzen" },
    potatoes: { name: "Kartoffel", tex: "potatoes", shape: "crop", note: "auf Ackerboden pflanzen" },
    beetroots: { name: "Rote-Bete-Samen", tex: "beetroots", shape: "crop", note: "auf Ackerboden säen" },
    sugar_cane: { name: "Zuckerrohr", tex: "cane", shape: "cane", note: "direkt neben Wasser" },
    poppy: { name: "Mohn", tex: "flowerRed", shape: "flower" },
    dandelion: { name: "Löwenzahn", tex: "flowerYellow", shape: "flower" },
    cornflower: { name: "Kornblume", tex: "flowerBlue", shape: "flower" },
    allium: { name: "Zierlauch", tex: "flowerPurple", shape: "flower" },
    lily_pad: { name: "Seerose", tex: "lily", shape: "carpet", note: "nur auf Wasser" },
    pumpkin: { name: "Kürbis", tex: { top: "pumpkinTop", side: "pumpkinSide" }, solid: true },
    carved_pumpkin: { name: "Geschnitzter Kürbis", tex: { top: "pumpkinTop", side: "pumpkinSide", front: "pumpkinFace" }, solid: true, note: "Schere am Kürbis benutzen" },
    melon: { name: "Melone", tex: { top: "melonTop", side: "melonSide" }, solid: true },
    beehive: { name: "Bienenstock", tex: { top: "hiveTop", side: "hiveSide", front: "hiveFront" }, solid: true, note: "Bienen kommen von selbst" },
    loom: { name: "Webstuhl", tex: { top: "loomTop", side: "loomSide" }, solid: true },
    smoker: { name: "Räucherofen", tex: { top: "smokerTop", side: "smokerSide", front: "smokerFront" }, solid: true },
    brewing_stand: { name: "Braustand", tex: { top: "brewBase", side: "brewBase" }, shape: "brewing" },
    enchanting_table: { name: "Zaubertisch", tex: { top: "enchantTop", side: "enchantSide" }, shape: "enchant" },
    red_bed: { name: "Rotes Bett", tex: { top: "bedFoot", headBy: { n: "bedHeadN", e: "bedHeadE", s: "bedHeadS", w: "bedHeadW" }, side: "bedSide" }, shape: "bed", perItem: 2 },
    oak_sign: { name: "Schild", tex: { top: "planks", side: "planks", front: "sign" }, shape: "sign", note: "Text beim Setzen eingeben" },
    rail: { name: "Schiene", tex: { topBy: { n: "railZ", s: "railZ", e: "railX", w: "railX" }, side: "metal" }, shape: "rail" },
    powered_rail: { name: "Antriebsschiene", tex: { topBy: { n: "pRailZ", s: "pRailZ", e: "pRailX", w: "pRailX" }, side: "metal" }, shape: "rail" },
    torch: { name: "Fackel", tex: { top: "torchTop", side: "torch" }, shape: "torch", glow: true },
    redstone_torch: { name: "Redstone-Fackel", tex: { top: "rTorchTop", side: "rTorch" }, shape: "torch" },
    candle: { name: "Kerze", tex: { top: "candleTop", side: "candle" }, shape: "candle", glow: true },
  };
  const texKey = (block, face, facing, dir, part) => {
    const t = BLOCKS[block].tex;
    if (typeof t === "string") return t;
    if (face === "top") {
      if (t.topBy) return t.topBy[facing || "n"];
      if (part === "head" && t.headBy) return t.headBy[facing || "n"];
      return t.top;
    }
    if (t.front && facing && facing === dir) return t.front;
    return t.side;
  };

  // --- Bauwerk vorbereiten ---------------------------------------------------
  function prepare(build) {
    const H = build.layers.length;
    const D = build.layers[0].length;
    const W = build.layers[0][0].length;
    const cells = [];
    for (let y = 0; y < H; y++) {
      cells.push(build.layers[y].map(row => [...row].map(ch => {
        if (ch === "." || ch === " ") return null;
        const p = build.palette[ch];
        if (!p || !BLOCKS[p.block]) return null;
        return { block: p.block, facing: p.facing, half: p.half, hanging: p.hanging, part: p.part };
      })));
    }
    const mats = materials(cells);
    return { build, W, D, H, cells, rotations: [cells], mats, total: mats.reduce((s, m) => s + m.n, 0) };
  }

  // Um 90° im Uhrzeigersinn drehen (von oben gesehen)
  function rotated(model, times) {
    times = ((times % 4) + 4) % 4;
    while (model.rotations.length <= times) {
      const src = model.rotations[model.rotations.length - 1];
      const D = src[0].length, W = src[0][0].length;
      const out = src.map(layer => {
        const next = Array.from({ length: W }, () => Array(D).fill(null));
        for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) {
          const c = layer[z][x];
          if (!c) continue;
          next[x][D - 1 - z] = c.facing ? { ...c, facing: ROT[c.facing] } : c;
        }
        return next;
      });
      model.rotations.push(out);
    }
    return model.rotations[times];
  }

  // --- Formen als Quader (Koordinaten innerhalb eines Blocks, 0 bis 1) -------
  const FENCE_LINK = ["oak_fence", "oak_fence_gate"];
  const WALL_LINK = ["cobblestone_wall", "oak_fence_gate"];
  const PANE_LINK = ["glass_pane", "oak_door"];
  const CHAIN = { top: "metal", side: "metal" };

  function shapeBoxes(cell, at) {
    const b = BLOCKS[cell.block];
    const solidOrSame = (dx, dz, same) => {
      const n = at(dx, 0, dz);
      return n && (BLOCKS[n.block].solid || same.includes(n.block));
    };
    const box = (x0, y0, z0, x1, y1, z1, tex) => ({ x0, y0, z0, x1, y1, z1, tex });
    switch (b.shape) {
      case "stairs": {
        const top = cell.half === "top";
        const out = [top ? box(0, .5, 0, 1, 1, 1) : box(0, 0, 0, 1, .5, 1)];
        const y0 = top ? 0 : .5, y1 = top ? .5 : 1;
        const f = cell.facing;
        if (f === "n") out.push(box(0, y0, 0, 1, y1, .5));
        if (f === "s") out.push(box(0, y0, .5, 1, y1, 1));
        if (f === "e") out.push(box(.5, y0, 0, 1, y1, 1));
        if (f === "w") out.push(box(0, y0, 0, .5, y1, 1));
        return out;
      }
      case "slab":
        return [cell.half === "top" ? box(0, .5, 0, 1, 1, 1) : box(0, 0, 0, 1, .5, 1)];
      case "fence": {
        const out = [box(.375, 0, .375, .625, 1, .625)];
        for (const [y0, y1] of [[.375, .5625], [.75, .9375]]) {
          if (solidOrSame(0, -1, FENCE_LINK)) out.push(box(.4375, y0, 0, .5625, y1, .375));
          if (solidOrSame(0, 1, FENCE_LINK)) out.push(box(.4375, y0, .625, .5625, y1, 1));
          if (solidOrSame(-1, 0, FENCE_LINK)) out.push(box(0, y0, .4375, .375, y1, .5625));
          if (solidOrSame(1, 0, FENCE_LINK)) out.push(box(.625, y0, .4375, 1, y1, .5625));
        }
        return out;
      }
      case "gate": {
        const alongX = solidOrSame(-1, 0, FENCE_LINK) || solidOrSame(1, 0, FENCE_LINK);
        return alongX
          ? [box(0, .3125, .4375, .125, 1, .5625), box(.875, .3125, .4375, 1, 1, .5625), box(.125, .375, .4375, .875, .9375, .5625)]
          : [box(.4375, .3125, 0, .5625, 1, .125), box(.4375, .3125, .875, .5625, 1, 1), box(.4375, .375, .125, .5625, .9375, .875)];
      }
      case "pane": {
        const n = solidOrSame(0, -1, PANE_LINK), s = solidOrSame(0, 1, PANE_LINK);
        const w = solidOrSame(-1, 0, PANE_LINK), e = solidOrSame(1, 0, PANE_LINK);
        const out = [];
        if (n || s || !(e || w)) out.push(box(.4375, 0, n ? 0 : .4375, .5625, 1, s ? 1 : .5625));
        if (e || w || !(n || s)) out.push(box(w ? 0 : .4375, 0, .4375, e ? 1 : .5625, 1, .5625));
        return out;
      }
      case "door": {
        const alongX = at(-1, 0, 0) || at(1, 0, 0);
        return [alongX ? box(0, 0, .40625, 1, 1, .59375) : box(.40625, 0, 0, .59375, 1, 1)];
      }
      case "ladder": {
        const f = cell.facing || "n";
        if (f === "n") return [box(0, 0, 0, 1, 1, .125)];
        if (f === "s") return [box(0, 0, .875, 1, 1, 1)];
        if (f === "w") return [box(0, 0, 0, .125, 1, 1)];
        return [box(.875, 0, 0, 1, 1, 1)];
      }
      case "lantern":
        if (cell.hanging) return [
          box(.3125, .0625, .3125, .6875, .5, .6875),
          box(.375, .5, .375, .625, .625, .625, CHAIN),
          box(.46875, .625, .46875, .53125, 1, .53125, CHAIN),
        ];
        return [box(.3125, 0, .3125, .6875, .4375, .6875), box(.375, .4375, .375, .625, .5625, .625, CHAIN)];
      case "bell":
        if (cell.hanging) return [box(.3125, .125, .3125, .6875, .6875, .6875), box(.4375, .6875, .4375, .5625, 1, .5625, CHAIN)];
        return [box(.3125, .1, .3125, .6875, .55, .6875), box(.25, 0, .25, .75, .12, .75)];
      case "pot":
        return [box(.3125, 0, .3125, .6875, .375, .6875), box(.4375, .375, .4375, .5625, .8, .5625, { top: "flower", side: "flower" })];
      case "path":
        return [box(0, 0, 0, 1, .9375, 1)];
      case "wall": {
        const out = [box(.25, 0, .25, .75, 1, .75)];
        if (solidOrSame(0, -1, WALL_LINK)) out.push(box(.3125, 0, 0, .6875, .8125, .25));
        if (solidOrSame(0, 1, WALL_LINK)) out.push(box(.3125, 0, .75, .6875, .8125, 1));
        if (solidOrSame(-1, 0, WALL_LINK)) out.push(box(0, 0, .3125, .25, .8125, .6875));
        if (solidOrSame(1, 0, WALL_LINK)) out.push(box(.75, 0, .3125, 1, .8125, .6875));
        return out;
      }
      case "crop":
      case "cane": {
        const h = b.shape === "cane" ? 1 : .875;
        return [box(.22, 0, 0, .28, h, 1), box(.72, 0, 0, .78, h, 1), box(0, 0, .22, 1, h, .28), box(0, 0, .72, 1, h, .78)];
      }
      case "flower":
        return [box(.47, 0, .15, .53, .75, .85), box(.15, 0, .47, .85, .75, .53)];
      case "rail":
        return [box(0, 0, 0, 1, .0625, 1)];
      case "torch":
        return [box(.4375, 0, .4375, .5625, .625, .5625)];
      case "candle":
        return [box(.4375, 0, .4375, .5625, .375, .5625)];
      case "brewing":
        return [box(.125, 0, .125, .875, .125, .875), box(.4375, .125, .4375, .5625, .875, .5625, { top: "blazeRod", side: "blazeRod" })];
      case "enchant":
        return [box(0, 0, 0, 1, .75, 1)];
      case "bed":
        return [box(0, 0, 0, 1, .5625, 1)];
      case "sign": {
        const f = cell.facing || "s";
        if (f === "s") return [box(0, .28, 0, 1, .78, .125)];
        if (f === "n") return [box(0, .28, .875, 1, .78, 1)];
        if (f === "e") return [box(0, .28, 0, .125, .78, 1)];
        return [box(.875, .28, 0, 1, .78, 1)];
      }
      case "liquid":
        return [box(0, 0, 0, 1, .875, 1)];
      case "carpet":
        return [box(0, 0, 0, 1, .0625, 1)];
      case "chest":
        return [box(.0625, 0, .0625, .9375, .875, .9375)];
      case "anvil":
        return [box(.125, 0, .125, .875, .25, .875), box(.3125, .25, .25, .6875, .625, .75), box(.1875, .625, 0, .8125, 1, 1)];
      case "grindstone": {
        const wood = { top: "planks", side: "planks" };
        return [box(.125, 0, .375, .25, .5, .625, wood), box(.75, 0, .375, .875, .5, .625, wood), box(.25, .25, .125, .75, .875, .875)];
      }
      case "campfire":
        return [box(0, 0, 0, 1, .4375, 1), box(.1875, .4375, .1875, .8125, .875, .8125, { top: "fire", side: "fire" })];
      case "cauldron":
        return [box(0, .1875, 0, 1, 1, 1), box(0, 0, 0, .25, .1875, .25), box(.75, 0, .75, 1, .1875, 1), box(.75, 0, 0, 1, .1875, .25), box(0, 0, .75, .25, .1875, 1)];
      case "lectern":
        return [box(0, 0, 0, 1, .125, 1, { top: "planks", side: "planks" }), box(.25, .125, .25, .75, .8125, .75, { top: "planks", side: "planks" }), box(0, .8125, 0, 1, 1, 1)];
      default:
        return [box(0, 0, 0, 1, 1, 1)];
    }
  }

  // --- Isometrische Ansicht ------------------------------------------------------
  const COS30 = Math.cos(Math.PI / 6);

  function drawIso(canvas, model, opts) {
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const cw = Math.max(1, Math.round(rect.width * dpr));
    const ch = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== cw) canvas.width = cw;
    if (canvas.height !== ch) canvas.height = ch;
    const ctx = canvas.getContext("2d");
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cw, ch);
    ctx.imageSmoothingEnabled = false;

    const cells = rotated(model, opts.rotation || 0);
    const H = model.H, D = cells[0].length, W = cells[0][0].length;
    const maxY = Math.min(H - 1, opts.maxY == null ? H - 1 : opts.maxY);
    const pad = (opts.pad == null ? 18 : opts.pad) * dpr;
    const s = Math.min((cw - pad * 2) / ((W + D) * COS30), (ch - pad * 2) / ((W + D) / 2 + H));
    const totalW = (W + D) * COS30 * s, totalH = ((W + D) / 2 + H) * s;
    const ox = (cw - totalW) / 2 + D * COS30 * s;
    const oy = (ch - totalH) / 2 + H * s;
    const P = (x, y, z) => ({ x: ox + (x - z) * COS30 * s, y: oy + (x + z) * s / 2 - y * s });

    const get = (x, y, z) => (y < 0 || y > maxY || z < 0 || z >= D || x < 0 || x >= W) ? null : cells[y][z][x];
    const solid = (x, y, z) => { const c = get(x, y, z); return !!(c && BLOCKS[c.block].solid); };
    const covers = (def, block, x, y, z) => {
      if (def.solid) return solid(x, y, z);
      if (def.liquid) { const c = get(x, y, z); return !!(c && (c.block === block || BLOCKS[c.block].solid)); }
      return false;
    };

    const faces = [];
    const glows = [];
    for (let y = 0; y <= maxY; y++) for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) {
      const cell = cells[y][z][x];
      if (!cell) continue;
      const def = BLOCKS[cell.block];
      const at = (dx, dy, dz) => get(x + dx, y + dy, z + dz);
      const full = def.solid || def.liquid;
      for (const b of shapeBoxes(cell, at)) {
        faces.push({
          x, y, z, b, block: cell.block, facing: cell.facing, part: cell.part,
          top: !(full && covers(def, cell.block, x, y + 1, z)),
          east: !(full && covers(def, cell.block, x + 1, y, z)),
          south: !(full && covers(def, cell.block, x, y, z + 1)),
          depth: x + (b.x0 + b.x1) / 2 + y + (b.y0 + b.y1) / 2 + z + (b.z0 + b.z1) / 2,
        });
      }
      if (def.glow && !(solid(x + 1, y, z) && solid(x, y, z + 1) && solid(x, y + 1, z))) {
        let hidden = false;
        for (let k = 1; k < 40 && !hidden; k++) hidden = solid(x + k, y + k, z + k);
        if (!hidden) glows.push(P(x + .5, y + .5, z + .5));
      }
    }
    faces.sort((a, b) => a.depth - b.depth);

    const E = .35; // kleine Überlappung gegen Haarlinien zwischen den Flächen
    const face = (img, o, u, v, sx, sy, sw, sh) => {
      sw = Math.max(sw, .5); sh = Math.max(sh, .5);
      ctx.setTransform((u.x - o.x) / sw, (u.y - o.y) / sw, (v.x - o.x) / sh, (v.y - o.y) / sh, o.x, o.y);
      ctx.drawImage(img, sx, sy, sw, sh, -E, -E, sw + E * 2, sh + E * 2);
    };

    for (const f of faces) {
      const { x, y, z, b } = f;
      const X0 = x + b.x0, X1 = x + b.x1, Y0 = y + b.y0, Y1 = y + b.y1, Z0 = z + b.z0, Z1 = z + b.z1;
      const tk = (side, dir) => b.tex ? (side === "top" ? b.tex.top : b.tex.side) : texKey(f.block, side, f.facing, dir, f.part);
      if (f.east) face(texture(tk("side", "e"), "east"), P(X1, Y1, Z1), P(X1, Y1, Z0), P(X1, Y0, Z1),
        (1 - b.z1) * 16, (1 - b.y1) * 16, (b.z1 - b.z0) * 16, (b.y1 - b.y0) * 16);
      if (f.south) face(texture(tk("side", "s"), "south"), P(X0, Y1, Z1), P(X1, Y1, Z1), P(X0, Y0, Z1),
        b.x0 * 16, (1 - b.y1) * 16, (b.x1 - b.x0) * 16, (b.y1 - b.y0) * 16);
      if (f.top) face(texture(tk("top"), "top"), P(X0, Y1, Z0), P(X1, Y1, Z0), P(X0, Y1, Z1),
        b.x0 * 16, b.z0 * 16, (b.x1 - b.x0) * 16, (b.z1 - b.z0) * 16);
    }

    // Warmes Licht um Leuchtstein, Laternen, Lava und Feuer
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (opts.glow !== false && glows.length) {
      ctx.globalCompositeOperation = "lighter";
      for (const g of glows) {
        const r = s * 1.8;
        const grad = ctx.createRadialGradient(g.x, g.y, 0, g.x, g.y, r);
        grad.addColorStop(0, "rgba(255, 196, 92, .3)");
        grad.addColorStop(1, "rgba(255, 196, 92, 0)");
        ctx.fillStyle = grad;
        ctx.fillRect(g.x - r, g.y - r, r * 2, r * 2);
      }
      ctx.globalCompositeOperation = "source-over";
    }
  }

  // Einzelner Block als Symbol (für Materialliste und Legende)
  const iconCache = new Map();
  function icon(cellIn) {
    const def = BLOCKS[cellIn.block];
    const cell = { block: cellIn.block, half: cellIn.half, hanging: cellIn.hanging, part: cellIn.part, facing: def.tex.front || def.shape === "sign" ? "s" : "w" };
    const id = [cell.block, cell.half, cell.hanging, cell.part].join(":");
    if (iconCache.has(id)) return iconCache.get(id);
    const cv = document.createElement("canvas");
    cv.style.cssText = "position:absolute;left:-9999px;width:48px;height:48px";
    document.body.append(cv);
    const one = { H: 1, rotations: [[[[cell]]]] };
    drawIso(cv, one, { pad: 4, glow: false });
    const url = cv.toDataURL();
    cv.remove();
    iconCache.set(id, url);
    return url;
  }

  // --- Bauplan von oben ----------------------------------------------------------
  function drawPlan(canvas, model, y) {
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const cw = Math.max(1, Math.round(rect.width * dpr)), ch = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== cw) canvas.width = cw;
    if (canvas.height !== ch) canvas.height = ch;
    const ctx = canvas.getContext("2d");
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cw, ch);
    ctx.imageSmoothingEnabled = false;
    const { W, D, cells } = model;
    const c = Math.floor(Math.min(cw / W, ch / D));
    const offX = Math.floor((cw - c * W) / 2), offZ = Math.floor((ch - c * D) / 2);
    model.plan = { c, offX, offZ, dpr };

    for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) {
      const px = offX + x * c, pz = offZ + z * c;
      const cell = cells[y][z][x];
      if (!cell) {
        // Darunterliegende Ebene schwach zeigen, damit man sich orientieren kann
        const below = y > 0 && cells[y - 1][z][x];
        if (below) {
          ctx.globalAlpha = .18;
          ctx.drawImage(texture(texKey(below.block, "top", below.facing, null, below.part), "top"), px, pz, c, c);
          ctx.globalAlpha = 1;
        }
        continue;
      }
      drawPlanCell(ctx, cell, px, pz, c, (dx, dz) => (cells[y][z + dz] || [])[x + dx]);
    }

    // Raster, Mittellinien betont
    const cx = Math.floor(W / 2), cz = Math.floor(D / 2);
    ctx.lineWidth = Math.max(1, dpr);
    for (let x = 0; x <= W; x++) {
      ctx.strokeStyle = (x === cx || x === cx + 1) ? "rgba(255, 255, 85, .35)" : "rgba(255, 255, 255, .08)";
      ctx.beginPath(); ctx.moveTo(offX + x * c + .5, offZ); ctx.lineTo(offX + x * c + .5, offZ + D * c); ctx.stroke();
    }
    for (let z = 0; z <= D; z++) {
      ctx.strokeStyle = (z === cz || z === cz + 1) ? "rgba(255, 255, 85, .35)" : "rgba(255, 255, 255, .08)";
      ctx.beginPath(); ctx.moveTo(offX, offZ + z * c + .5); ctx.lineTo(offX + W * c, offZ + z * c + .5); ctx.stroke();
    }
  }

  const INSET = { lantern: 4, bell: 3, pot: 4, chest: 1, anvil: 2, grindstone: 3, crop: 1, cane: 1, flower: 2, torch: 5, candle: 5, brewing: 2 };

  function drawPlanCell(ctx, cell, px, pz, c, near) {
    const def = BLOCKS[cell.block];
    const top = texture(texKey(cell.block, "top", cell.facing, null, cell.part), "top");
    const side = texture(texKey(cell.block, "side"), "flat");
    const t = n => Math.round(c * n / 16);
    const dashed = () => {
      ctx.strokeStyle = "rgba(255, 255, 255, .6)";
      ctx.setLineDash([Math.max(2, c / 8), Math.max(2, c / 8)]);
      ctx.lineWidth = Math.max(1, c / 16);
      ctx.strokeRect(px + c * .12, pz + c * .12, c * .76, c * .76);
      ctx.setLineDash([]);
    };
    const arrow = (f, color) => {
      const mx = px + c / 2, mz = pz + c / 2, a = c * .2;
      const v = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0] }[f];
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(mx + v[0] * a * 1.3, mz + v[1] * a * 1.3);
      ctx.lineTo(mx - v[1] * a - v[0] * a * .4, mz + v[0] * a - v[1] * a * .4);
      ctx.lineTo(mx + v[1] * a - v[0] * a * .4, mz - v[0] * a - v[1] * a * .4);
      ctx.closePath(); ctx.fill();
    };
    switch (def.shape) {
      case "stairs": {
        ctx.drawImage(top, px, pz, c, c);
        const f = cell.facing;
        if (cell.half !== "top") {
          // niedrige Hälfte abdunkeln, die hohe Stufe bleibt hell
          ctx.fillStyle = "rgba(0, 0, 0, .42)";
          if (f === "n") ctx.fillRect(px, pz + c / 2, c, c / 2);
          if (f === "s") ctx.fillRect(px, pz, c, c / 2);
          if (f === "e") ctx.fillRect(px, pz, c / 2, c);
          if (f === "w") ctx.fillRect(px + c / 2, pz, c / 2, c);
        } else dashed();
        arrow(f, "rgba(255, 255, 255, .85)");
        break;
      }
      case "slab":
        ctx.drawImage(top, px, pz, c, c);
        if (cell.half === "top") dashed();
        else { ctx.fillStyle = "rgba(0, 0, 0, .25)"; ctx.fillRect(px, pz, c, c); }
        break;
      case "fence": {
        ctx.fillStyle = "#a4844e";
        const link = n => n && (FENCE_LINK.includes(n.block) || BLOCKS[n.block].solid);
        ctx.fillRect(px + t(6), pz + t(6), t(4), t(4));
        if (link(near(0, -1))) ctx.fillRect(px + t(7), pz, t(2), t(6));
        if (link(near(0, 1))) ctx.fillRect(px + t(7), pz + t(10), t(2), c - t(10));
        if (link(near(-1, 0))) ctx.fillRect(px, pz + t(7), t(6), t(2));
        if (link(near(1, 0))) ctx.fillRect(px + t(10), pz + t(7), c - t(10), t(2));
        ctx.strokeStyle = "#5e4728"; ctx.lineWidth = 1;
        ctx.strokeRect(px + t(6) + .5, pz + t(6) + .5, t(4) - 1, t(4) - 1);
        break;
      }
      case "gate": {
        const link = n => n && (FENCE_LINK.includes(n.block) || BLOCKS[n.block].solid);
        const alongX = link(near(-1, 0)) || link(near(1, 0));
        ctx.fillStyle = "#a4844e";
        if (alongX) ctx.fillRect(px, pz + t(6.5), c, t(3)); else ctx.fillRect(px + t(6.5), pz, t(3), c);
        ctx.fillStyle = "#5e4728";
        if (alongX) { ctx.fillRect(px, pz + t(6), t(2), t(4)); ctx.fillRect(px + c - t(2), pz + t(6), t(2), t(4)); }
        else { ctx.fillRect(px + t(6), pz, t(4), t(2)); ctx.fillRect(px + t(6), pz + c - t(2), t(4), t(2)); }
        break;
      }
      case "pane": {
        const link = n => n && (PANE_LINK.includes(n.block) || BLOCKS[n.block].solid);
        const n = link(near(0, -1)), s = link(near(0, 1)), w = link(near(-1, 0)), e = link(near(1, 0));
        ctx.fillStyle = "rgba(196, 228, 240, .85)";
        if (n || s || !(e || w)) ctx.fillRect(px + t(6.5), pz + (n ? 0 : t(6.5)), t(3), (s ? c : t(9.5)) - (n ? 0 : t(6.5)));
        if (e || w || !(n || s)) ctx.fillRect(px + (w ? 0 : t(6.5)), pz + t(6.5), (e ? c : t(9.5)) - (w ? 0 : t(6.5)), t(3));
        break;
      }
      case "door": {
        const alongX = near(-1, 0) || near(1, 0);
        ctx.fillStyle = "#8a6a3d";
        if (alongX) ctx.fillRect(px, pz + t(6.5), c, t(3)); else ctx.fillRect(px + t(6.5), pz, t(3), c);
        ctx.fillStyle = "#3a2c18";
        if (alongX) ctx.fillRect(px + t(12), pz + t(6), t(2), t(4)); else ctx.fillRect(px + t(6), pz + t(12), t(4), t(2));
        break;
      }
      case "ladder": {
        ctx.fillStyle = "rgba(156, 122, 69, .35)";
        ctx.fillRect(px + t(1), pz + t(1), c - t(2), c - t(2));
        ctx.fillStyle = "#9c7a45";
        const f = cell.facing || "n";
        if (f === "n") ctx.fillRect(px + t(1), pz, c - t(2), t(3));
        if (f === "s") ctx.fillRect(px + t(1), pz + c - t(3), c - t(2), t(3));
        if (f === "w") ctx.fillRect(px, pz + t(1), t(3), c - t(2));
        if (f === "e") ctx.fillRect(px + c - t(3), pz + t(1), t(3), c - t(2));
        break;
      }
      case "wall": {
        ctx.fillStyle = "#7e7e7e";
        const link = n => n && (WALL_LINK.includes(n.block) || BLOCKS[n.block].solid);
        ctx.fillRect(px + t(4), pz + t(4), t(8), t(8));
        if (link(near(0, -1))) ctx.fillRect(px + t(5), pz, t(6), t(4));
        if (link(near(0, 1))) ctx.fillRect(px + t(5), pz + t(12), t(6), c - t(12));
        if (link(near(-1, 0))) ctx.fillRect(px, pz + t(5), t(4), t(6));
        if (link(near(1, 0))) ctx.fillRect(px + t(12), pz + t(5), c - t(12), t(6));
        ctx.strokeStyle = "#4a4a4a"; ctx.lineWidth = 1;
        ctx.strokeRect(px + t(4) + .5, pz + t(4) + .5, t(8) - 1, t(8) - 1);
        break;
      }
      case "sign": {
        ctx.fillStyle = "#b8975e";
        const f = cell.facing || "s";
        if (f === "s") ctx.fillRect(px, pz, c, t(3));
        if (f === "n") ctx.fillRect(px, pz + c - t(3), c, t(3));
        if (f === "e") ctx.fillRect(px, pz, t(3), c);
        if (f === "w") ctx.fillRect(px + c - t(3), pz, t(3), c);
        arrow(f, "rgba(60, 40, 20, .85)");
        break;
      }
      case "lantern":
      case "bell":
      case "pot":
      case "chest":
      case "anvil":
      case "grindstone":
      case "crop":
      case "cane":
      case "flower":
      case "torch":
      case "candle":
      case "brewing": {
        const i = INSET[def.shape];
        const img = ["lantern", "crop", "cane", "flower", "torch", "candle"].includes(def.shape) ? side : top;
        if (cell.hanging) {
          ctx.strokeStyle = "rgba(255, 255, 255, .45)";
          ctx.lineWidth = Math.max(1, c / 16);
          ctx.strokeRect(px + t(2), pz + t(2), c - t(4), c - t(4));
        }
        ctx.drawImage(img, px + t(i), pz + t(i), c - t(i * 2), c - t(i * 2));
        if (def.shape === "pot") { ctx.fillStyle = "#c8282a"; ctx.fillRect(px + t(6), pz + t(6), t(4), t(4)); }
        if (def.tex.front && cell.facing) arrow(cell.facing, "rgba(255, 255, 255, .7)");
        break;
      }
      default:
        ctx.drawImage(top, px, pz, c, c);
        if (def.tex.front && cell.facing) arrow(cell.facing, "rgba(255, 255, 255, .7)");
        if (def.shape === "lectern" && cell.facing) arrow(cell.facing, "rgba(60, 40, 20, .8)");
        if (def.shape === "bed" && cell.facing) arrow(cell.facing, "rgba(255, 255, 255, .75)");
    }
  }

  // --- Texte und Zählungen ---------------------------------------------------------
  function variantTag(cell) {
    const def = BLOCKS[cell.block];
    if (def.shape === "stairs" && cell.half === "top") return "verkehrt herum";
    if (def.shape === "slab" && cell.half === "top") return "obere Hälfte";
    if (cell.hanging) return "hängend";
    if (cell.part === "head") return "Kopfende";
    if (cell.part === "foot") return "Fußende";
    return "";
  }
  function variantName(cell) {
    const tag = variantTag(cell);
    return BLOCKS[cell.block].name + (tag ? ` (${tag})` : "");
  }

  function cellDetail(cell) {
    const def = BLOCKS[cell.block];
    if (def.shape === "stairs") return "hohe Stufe nach " + DIRS[cell.facing];
    if (def.shape === "ladder") return "hängt an der Wand im " + DIRS[cell.facing || "n"];
    if (def.shape === "sign") return "Schrift zeigt nach " + DIRS[cell.facing || "s"];
    if (def.shape === "bed") return "Kopfende nach " + DIRS[cell.facing || "n"];
    if (def.shape === "rail") return "läuft nach " + (cell.facing === "e" || cell.facing === "w" ? "Osten und Westen" : "Norden und Süden");
    if (cell.hanging) return "hängt an der Decke";
    if ((def.tex.front || def.shape === "lectern") && cell.facing) return "Vorderseite nach " + DIRS[cell.facing];
    if (def.hint) return def.hint;
    if (def.ground) return "vorhandener Boden";
    return "";
  }

  function countLayer(model, y) {
    const map = new Map();
    for (const row of model.cells[y]) for (const cell of row) {
      if (!cell) continue;
      const key = cell.block + ":" + variantTag(cell);
      const e = map.get(key) || { cell, name: variantName(cell), n: 0 };
      e.n++;
      map.set(key, e);
    }
    return [...map.values()].sort((a, b) => b.n - a.n);
  }

  function materials(cells) {
    const map = new Map();
    for (const layer of cells) for (const row of layer) for (const cell of row) {
      if (cell && !BLOCKS[cell.block].ground) map.set(cell.block, (map.get(cell.block) || 0) + 1);
    }
    return [...map.entries()].map(([block, n]) => ({
      block, n: Math.ceil(n / (BLOCKS[block].perItem || 1)),
    })).sort((a, b) => b.n - a.n);
  }

  function stacks(n) {
    const full = Math.floor(n / 64), rest = n % 64;
    if (!full) return "";
    return full + " Stapel" + (rest ? " + " + rest : "");
  }

  function relPos(x, z, W, D) {
    const dx = x - Math.floor(W / 2), dz = z - Math.floor(D / 2);
    if (!dx && !dz) return "genau in der Mitte";
    const parts = [];
    if (dz) parts.push(Math.abs(dz) + (dz < 0 ? " nach Norden" : " nach Süden"));
    if (dx) parts.push(Math.abs(dx) + (dx < 0 ? " nach Westen" : " nach Osten"));
    return "Von der Mitte: " + parts.join(", ");
  }

  // --- Seite aufbauen ------------------------------------------------------------------
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };
  const link = id => `${DETAIL}?id=${encodeURIComponent(id)}`;

  const models = BUILDS.map(prepare);

  // Karte eines Bauwerks (Übersicht und „Weitere Bauwerke“)
  function card(m, small) {
    const b = m.build;
    const a = el("a", small ? "mb-card mb-card-small" : "mb-card");
    a.href = link(b.id);
    const slot = el("span", "mb-card-slot");
    const cv = el("canvas", "mb-card-art");
    cv.setAttribute("aria-hidden", "true");
    slot.append(cv);
    const body = el("span", "mb-card-body");
    if (b.category) body.append(el("span", "mb-card-cat", b.category));
    body.append(el("span", "mb-card-title", b.title));
    if (!small) body.append(el("span", "mb-card-text", b.tagline));
    body.append(el("span", "mb-card-meta", `${m.W} × ${m.D} · ${m.H} Ebenen · ${de(m.total)} Blöcke · ${b.difficulty}`));
    a.append(slot, body);
    return { a, m, draw: () => { if (!a.hidden) drawIso(cv, m, { pad: small ? 6 : 14 }); } };
  }

  function renderCards(container, list, small) {
    const cards = list.map(m => card(m, small));
    container.replaceChildren(...cards.map(c => c.a));
    const drawAll = () => cards.forEach(c => c.draw());
    requestAnimationFrame(drawAll);
    new ResizeObserver(drawAll).observe(container);
    return cards;
  }

  function renderBuild(model) {
    const b = model.build;
    const state = { y: 0, rotation: 0, cut: true };

    const win = el("article", "mb-window");
    win.id = "bauwerk";

    // Kopf
    const head = el("div", "mb-head");
    const intro = el("div", "mb-intro");
    for (const p of b.intro || []) intro.append(el("p", null, p));
    const stats = el("div", "mc-tooltip mb-stats");
    stats.append(el("p", "mc-tt-title", b.title));
    const lines = el("ul", "mc-tt-lines");
    const line = (v, label) => {
      const li = el("li"); const s = el("strong", null, v);
      li.append(s, " " + label); lines.append(li);
    };
    line(`${model.W} × ${model.D}`, "Blöcke Grundfläche");
    line(String(model.H), "Ebenen hoch");
    line(de(model.total), "Blöcke zum Verbauen");
    line(b.difficulty, "Schwierigkeit");
    stats.append(lines, el("p", "mc-tt-lore", `${b.style} · ${b.time}`));
    head.append(intro, stats);
    win.append(head);

    // Ansichten
    const views = el("div", "mb-views");

    const p3d = el("section", "mb-panel");
    const bar3d = el("div", "mb-panel-bar");
    bar3d.append(el("h2", "mb-panel-title", "3D-Ansicht"));
    const rotBox = el("div", "mb-actions");
    const rotL = el("button", "mc-btn mb-icon-btn", "↺"); rotL.type = "button"; rotL.setAttribute("aria-label", "Nach links drehen");
    const rotR = el("button", "mc-btn mb-icon-btn", "↻"); rotR.type = "button"; rotR.setAttribute("aria-label", "Nach rechts drehen");
    rotBox.append(rotL, rotR);
    bar3d.append(rotBox);
    const slot3d = el("div", "mb-slot mb-slot-3d");
    const wide = model.W + model.D > model.H * 1.6;
    if (wide) slot3d.classList.add("is-wide");
    const cv3d = el("canvas", "mb-canvas");
    cv3d.setAttribute("role", "img");
    cv3d.setAttribute("aria-label", `3D-Ansicht: ${b.title}`);
    slot3d.append(cv3d);
    const cutLabel = el("label", "mb-check");
    const cut = el("input"); cut.type = "checkbox"; cut.checked = true;
    cutLabel.append(cut, " Nur bis zur gewählten Ebene zeigen");
    p3d.append(bar3d, slot3d, cutLabel);

    const pPlan = el("section", "mb-panel");
    const barPlan = el("div", "mb-panel-bar");
    const planTitle = el("h2", "mb-panel-title");
    barPlan.append(planTitle);
    const stepBox = el("div", "mb-actions");
    const prev = el("button", "mc-btn mb-icon-btn", "▼"); prev.type = "button"; prev.setAttribute("aria-label", "Eine Ebene tiefer");
    const next = el("button", "mc-btn mb-icon-btn", "▲"); next.type = "button"; next.setAttribute("aria-label", "Eine Ebene höher");
    stepBox.append(prev, next);
    barPlan.append(stepBox);
    const range = el("input", "mb-range");
    range.type = "range"; range.min = 1; range.max = model.H; range.value = 1;
    range.setAttribute("aria-label", "Ebene wählen");
    const slotPlan = el("div", "mb-slot mb-slot-plan");
    slotPlan.style.aspectRatio = `${Math.min(model.W / model.D, 2.6)}`;
    const cvPlan = el("canvas", "mb-canvas");
    cvPlan.setAttribute("role", "img");
    const north = el("span", "mb-north", "N");
    north.setAttribute("aria-hidden", "true");
    const tip = el("div", "mc-tooltip mb-hover");
    tip.hidden = true;
    slotPlan.append(cvPlan, north, tip);
    const stepNow = el("p", "mb-step-now");
    const legend = el("ul", "mb-legend");
    pPlan.append(barPlan, range, slotPlan, stepNow, legend);

    views.append(p3d, pPlan);
    if (wide) views.classList.add("is-wide");
    win.append(views);

    // Bauschritte
    const stepsSec = el("section", "mb-section");
    stepsSec.append(el("h2", "mb-section-title", "Bauschritte"));
    const ol = el("ol", "mb-steps");
    const stepButtons = [];
    (b.steps || []).forEach((st, i) => {
      const li = el("li");
      const btn = el("button", "mb-step");
      btn.type = "button";
      const lbl = st.from === st.to ? `Ebene ${st.from}` : `Ebenen ${st.from}–${st.to}`;
      btn.append(el("span", "mb-step-num", String(i + 1)), el("span", "mb-step-head", st.title), el("span", "mb-step-layers", lbl));
      btn.addEventListener("click", () => {
        setLayer(st.from - 1, st);
        pPlan.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      li.append(btn, el("p", "mb-step-text", st.text));
      ol.append(li);
      stepButtons.push({ btn, st });
    });
    stepsSec.append(ol);

    // Material
    const matSec = el("section", "mb-section");
    matSec.append(el("h2", "mb-section-title", "Materialliste"));
    const inv = el("ul", "mb-inv");
    for (const m of model.mats) {
      const def = BLOCKS[m.block];
      const li = el("li", "mb-item");
      const s = el("span", "mb-slot-item");
      const img = el("img"); img.src = icon({ block: m.block }); img.alt = "";
      img.width = img.height = 40;
      s.append(img, el("span", "mb-count", String(m.n)));
      const txt = el("span", "mb-item-text");
      txt.append(el("span", "mb-item-name", def.name));
      const sub = [stacks(m.n), def.note].filter(Boolean).join(" · ");
      if (sub) txt.append(el("span", "mb-item-sub", sub));
      li.append(s, txt);
      inv.append(li);
    }
    matSec.append(inv);

    // Tipps
    const tipSec = el("section", "mb-section");
    tipSec.append(el("h2", "mb-section-title", "Tipps"));
    const ul = el("ul", "mb-tips");
    for (const t of b.tips || []) ul.append(el("li", null, t));
    tipSec.append(ul);

    const lower = el("div", "mb-lower");
    const side = el("div", "mb-side");
    side.append(matSec, tipSec);
    lower.append(stepsSec, side);
    win.append(lower);

    buildEl.replaceChildren(win);

    // --- Zustand ---
    function draw3d() {
      drawIso(cv3d, model, { rotation: state.rotation, maxY: state.cut ? state.y : null });
    }
    function setLayer(y, step) {
      state.y = Math.max(0, Math.min(model.H - 1, y));
      range.value = state.y + 1;
      planTitle.textContent = "";
      planTitle.append("Ebene ", el("strong", null, String(state.y + 1)), ` von ${model.H}`);
      cvPlan.setAttribute("aria-label", `Bauplan von oben, Ebene ${state.y + 1}`);
      prev.disabled = state.y === 0;
      next.disabled = state.y === model.H - 1;
      const inStep = s => state.y + 1 >= s.from && state.y + 1 <= s.to;
      const current = step && inStep(step) ? step : (b.steps || []).find(inStep);
      stepNow.textContent = (b.steps || []).filter(inStep).map(s => s.title).join(" · ");
      stepButtons.forEach(({ btn, st }) => btn.classList.toggle("is-active", st === current));
      legend.replaceChildren();
      for (const e of countLayer(model, state.y)) {
        const li = el("li", "mb-legend-item");
        const img = el("img"); img.src = icon(e.cell); img.alt = ""; img.width = img.height = 28;
        li.append(img, el("span", "mb-legend-name", e.name), el("span", "mb-legend-n", "× " + e.n));
        legend.append(li);
      }
      tip.hidden = true;
      drawPlan(cvPlan, model, state.y);
      draw3d();
    }

    range.addEventListener("input", () => setLayer(range.valueAsNumber - 1));
    prev.addEventListener("click", () => setLayer(state.y - 1));
    next.addEventListener("click", () => setLayer(state.y + 1));
    rotL.addEventListener("click", () => { state.rotation = (state.rotation + 3) % 4; draw3d(); });
    rotR.addEventListener("click", () => { state.rotation = (state.rotation + 1) % 4; draw3d(); });
    cut.addEventListener("change", () => { state.cut = cut.checked; draw3d(); });

    // Block unter der Maus im Bauplan
    function hover(ev) {
      const p = model.plan;
      if (!p) return;
      const r = cvPlan.getBoundingClientRect();
      const mx = (ev.clientX - r.left) * p.dpr, mz = (ev.clientY - r.top) * p.dpr;
      const x = Math.floor((mx - p.offX) / p.c), z = Math.floor((mz - p.offZ) / p.c);
      const cell = x >= 0 && z >= 0 && x < model.W && z < model.D && model.cells[state.y][z][x];
      if (!cell) { tip.hidden = true; return; }
      tip.replaceChildren(el("p", "mc-tt-title", variantName(cell)));
      const ulx = el("ul", "mc-tt-lines");
      const d = cellDetail(cell);
      if (d) ulx.append(el("li", null, d));
      ulx.append(el("li", null, relPos(x, z, model.W, model.D)));
      tip.append(ulx);
      tip.hidden = false;
      const sr = slotPlan.getBoundingClientRect();
      let left = ev.clientX - sr.left + 16, top = ev.clientY - sr.top + 16;
      if (left + tip.offsetWidth > sr.width) left = ev.clientX - sr.left - tip.offsetWidth - 12;
      if (top + tip.offsetHeight > sr.height) top = ev.clientY - sr.top - tip.offsetHeight - 12;
      tip.style.left = Math.max(0, left) + "px";
      tip.style.top = Math.max(0, top) + "px";
    }
    cvPlan.addEventListener("pointermove", hover);
    cvPlan.addEventListener("pointerdown", hover);
    cvPlan.addEventListener("pointerleave", () => { tip.hidden = true; });

    const ro = new ResizeObserver(() => { drawPlan(cvPlan, model, state.y); draw3d(); });
    ro.observe(slot3d); ro.observe(slotPlan);
    setLayer(0);
  }

  // --- Übersicht ---
  if (overviewEl) {
    // Alte Links wie minecraft-bauwerke#dorf-leuchtturm weiterleiten
    const old = decodeURIComponent(location.hash.slice(1));
    if (models.some(m => m.build.id === old)) { location.replace(link(old)); return; }
    const cards = renderCards(overviewEl, models, false);
    const filterEl = document.getElementById("mb-filter");
    if (filterEl) renderFilter(filterEl, cards);
  }

  // Filter nach Kategorie über den Karten der Übersicht
  function renderFilter(filterEl, cards) {
    const cats = ["Alle", ...new Set(models.map(m => m.build.category).filter(Boolean))];
    const counts = c => c === "Alle" ? models.length : models.filter(m => m.build.category === c).length;
    const buttons = cats.map(cat => {
      const btn = el("button", "mc-btn mb-filter", `${cat} (${counts(cat)})`);
      btn.type = "button";
      btn.setAttribute("aria-pressed", String(cat === "Alle"));
      btn.addEventListener("click", () => {
        buttons.forEach(b => b.setAttribute("aria-pressed", String(b === btn)));
        cards.forEach(c => { c.a.hidden = cat !== "Alle" && c.m.build.category !== cat; });
        cards.forEach(c => { if (!c.a.hidden) c.draw(); });
      });
      return btn;
    });
    filterEl.replaceChildren(...buttons);
  }

  // --- Einzelseite ---
  if (buildEl) {
    const id = new URLSearchParams(location.search).get("id");
    const model = models.find(m => m.build.id === id);
    const titleEl = document.getElementById("mb-title");
    const ledeEl = document.getElementById("mb-lede");
    if (!model) {
      titleEl.textContent = "Bauwerk nicht gefunden";
      ledeEl.textContent = "Dieses Bauwerk gibt es nicht (mehr). In der Übersicht findest du alle Bauanleitungen.";
      buildEl.replaceChildren();
      return;
    }
    const b = model.build;
    titleEl.textContent = b.title;
    ledeEl.textContent = b.tagline;
    document.title = `${b.title}: Minecraft Bauwerk Ideen — Justin Priem`;
    const desc = document.querySelector('meta[name="description"]');
    if (desc) desc.content = `Minecraft-Bauanleitung ${b.title}: ${b.tagline}`;
    const canon = document.querySelector('link[rel="canonical"]');
    if (canon) canon.href = `https://justin-priem.de/${link(b.id)}`;
    renderBuild(model);
    const more = document.getElementById("mb-more");
    if (more) {
      const others = models.filter(m => m !== model);
      const same = others.filter(m => m.build.category === b.category);
      renderCards(more, [...same, ...others.filter(m => !same.includes(m))].slice(0, 8), true);
    }
  }
})();
