// Minecraft Bauwerk-Ideen: zeigt die Bauwerke aus js/minecraft-builds-data.js
// als drehbare 3D-Ansicht, als Bauplan Ebene für Ebene und als Materialliste.
// Alle Texturen werden hier gezeichnet (16 × 16 Pixel, wie im Spiel).
(function () {
  const BUILDS = window.MC_BUILDS || [];
  const indexEl = document.getElementById("mb-index");
  const buildEl = document.getElementById("mb-build");
  if (!BUILDS.length || !buildEl) return;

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

  // --- Texturen ------------------------------------------------------------
  const PAINT = {
    cobble(c, r) {
      const tones = ["#5d5d5d", "#6f6f6f", "#7e7e7e", "#8c8c8c", "#9d9d9d"];
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
        c.fillStyle = pick(r, tones); c.fillRect(x, y, 1, 1);
      }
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
      const tones = ["#9a7b47", "#a4844e", "#ad8c55", "#9f804a"];
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
        c.fillStyle = pick(r, tones); c.fillRect(x, y, 1, 1);
      }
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
    glass(c, r) {
      c.fillStyle = "rgba(196, 228, 240, .28)"; c.fillRect(0, 0, 16, 16);
      c.fillStyle = "rgba(232, 246, 251, .95)";
      c.fillRect(0, 0, 16, 1); c.fillRect(0, 15, 16, 1); c.fillRect(0, 0, 1, 16); c.fillRect(15, 0, 1, 16);
      c.fillStyle = "rgba(255, 255, 255, .75)";
      for (let k = 0; k < 3; k++) c.fillRect(3 + k, 5 - k, 1, 1);
      c.fillRect(10, 11, 1, 1); c.fillRect(11, 10, 1, 1);
    },
    glowstone(c, r) {
      const tones = ["#f9d27a", "#e7b04b", "#fff0b0", "#c98d30", "#f4c45c"];
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
        c.fillStyle = pick(r, tones); c.fillRect(x, y, 1, 1);
      }
    },
    lantern(c, r) {
      c.fillStyle = "#34343c"; c.fillRect(0, 0, 16, 16);
      c.fillStyle = "#f2b54a"; c.fillRect(3, 3, 10, 10);
      c.fillStyle = "#ffe08a"; c.fillRect(5, 5, 6, 6);
      c.fillStyle = "#fff6cf"; c.fillRect(7, 6, 2, 4);
    },
    lanternTop(c) {
      c.fillStyle = "#2b2b32"; c.fillRect(0, 0, 16, 16);
      c.fillStyle = "#4a4a54"; c.fillRect(2, 2, 12, 12);
    },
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
      c.fillStyle = "#563f22"; c.fillRect(0, 0, 16, 2); c.fillRect(0, 14, 16, 2); c.fillRect(0, 0, 2, 16); c.fillRect(14, 0, 2, 16);
      c.fillStyle = "#3b2a17"; c.fillRect(6, 6, 4, 4);
    },
    haySide(c, r) {
      const tones = ["#c9a630", "#b8962a", "#d6b644", "#a9862a"];
      for (let x = 0; x < 16; x++) for (let y = 0; y < 16; y++) {
        c.fillStyle = pick(r, tones); c.fillRect(x, y, 1, 1);
      }
      c.fillStyle = "#7a4a1e"; c.fillRect(0, 3, 16, 1); c.fillRect(0, 12, 16, 1);
    },
    hayTop(c, r) {
      const tones = ["#c9a630", "#b8962a", "#d6b644"];
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
        const d = Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5));
        c.fillStyle = d > 6.5 ? "#7a4a1e" : pick(r, tones); c.fillRect(x, y, 1, 1);
      }
    },
    mapSide(c, r) {
      const tones = ["#5a4126", "#4e3820", "#634829"];
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
        c.fillStyle = pick(r, tones); c.fillRect(x, y, 1, 1);
      }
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
      const tones = ["#e5b83a", "#f5d35a", "#c9992b"];
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
        c.fillStyle = pick(r, tones); c.fillRect(x, y, 1, 1);
      }
      c.fillStyle = "#9c7420"; c.fillRect(0, 13, 16, 1);
    },
    pot(c, r) {
      const tones = ["#8a4a33", "#7b4231", "#95543a"];
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
        c.fillStyle = pick(r, tones); c.fillRect(x, y, 1, 1);
      }
    },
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
      const tones = ["#3a2a1a", "#46331f", "#4f6f2c"];
      for (let y = 2; y < 14; y++) for (let x = 2; x < 14; x++) {
        c.fillStyle = pick(r, tones); c.fillRect(x, y, 1, 1);
      }
    },
    pathTop(c, r) {
      const tones = ["#9c8b4e", "#8f7f45", "#a89657", "#94834a"];
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
        c.fillStyle = pick(r, tones); c.fillRect(x, y, 1, 1);
      }
    },
    pathSide(c, r) {
      const dirt = ["#7a5534", "#6b4a2c", "#8a6440", "#73502f"];
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
        c.fillStyle = y < 2 ? "#9c8b4e" : pick(r, dirt); c.fillRect(x, y, 1, 1);
      }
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
  };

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
  // perItem: wie viele Rasterfelder ein Gegenstand belegt (Türen sind 2 hoch)
  const BLOCKS = {
    cobblestone: { name: "Bruchstein", tex: "cobble", solid: true },
    mossy_cobblestone: { name: "Bemooster Bruchstein", tex: "mossy", solid: true },
    oak_log: { name: "Eichenstamm", tex: { top: "logTop", side: "logSide" }, solid: true },
    oak_planks: { name: "Eichenholzbretter", tex: "planks", solid: true },
    oak_stairs: { name: "Eichenholztreppe", tex: "planks", shape: "stairs" },
    glass_pane: { name: "Glasscheibe", tex: "glass", shape: "pane" },
    oak_fence: { name: "Eichenholzzaun", tex: "planks", shape: "fence" },
    oak_door: { name: "Eichenholztür", tex: "door", shape: "door", perItem: 2 },
    ladder: { name: "Leiter", tex: "ladder", shape: "ladder" },
    glowstone: { name: "Leuchtstein", tex: "glowstone", solid: true, glow: true },
    lantern: { name: "Laterne", tex: { top: "lanternTop", side: "lantern" }, shape: "lantern", glow: true },
    barrel: { name: "Fass", tex: { top: "barrelTop", side: "barrelSide" }, solid: true },
    hay_block: { name: "Strohballen", tex: { top: "hayTop", side: "haySide" }, solid: true },
    cartography_table: { name: "Kartentisch", tex: { top: "mapTop", side: "mapSide" }, solid: true },
    bell: { name: "Glocke", tex: "bell", shape: "bell", note: "findest du in jedem Dorf" },
    flower_pot: { name: "Blumentopf mit Mohn", tex: "pot", shape: "pot", note: "je ein Topf und ein Mohn" },
    composter: { name: "Komposter", tex: { top: "compTop", side: "compSide" }, solid: true },
    dirt_path: { name: "Trampelpfad", tex: { top: "pathTop", side: "pathSide" }, shape: "path", note: "Schaufel auf Gras oder Erde" },
  };
  const texKey = (block, face) => {
    const t = BLOCKS[block].tex;
    return typeof t === "string" ? t : (face === "top" ? t.top : t.side);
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
        return { block: p.block, facing: p.facing, half: p.half };
      })));
    }
    return { build, W, D, H, cells, rotations: [cells] };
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
      case "fence": {
        const out = [box(.375, 0, .375, .625, 1, .625)];
        const link = ["oak_fence"];
        for (const [y0, y1] of [[.375, .5625], [.75, .9375]]) {
          if (solidOrSame(0, -1, link)) out.push(box(.4375, y0, 0, .5625, y1, .375));
          if (solidOrSame(0, 1, link)) out.push(box(.4375, y0, .625, .5625, y1, 1));
          if (solidOrSame(-1, 0, link)) out.push(box(0, y0, .4375, .375, y1, .5625));
          if (solidOrSame(1, 0, link)) out.push(box(.625, y0, .4375, 1, y1, .5625));
        }
        return out;
      }
      case "pane": {
        const link = ["glass_pane", "oak_door"];
        const n = solidOrSame(0, -1, link), s = solidOrSame(0, 1, link);
        const w = solidOrSame(-1, 0, link), e = solidOrSame(1, 0, link);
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
        return [box(.3125, 0, .3125, .6875, .4375, .6875), box(.375, .4375, .375, .625, .5625, .625, { top: "lanternTop", side: "lanternTop" })];
      case "bell":
        return [box(.3125, .1, .3125, .6875, .55, .6875), box(.25, 0, .25, .75, .12, .75)];
      case "pot":
        return [box(.3125, 0, .3125, .6875, .375, .6875), box(.4375, .375, .4375, .5625, .8, .5625, { top: "flower", side: "flower" })];
      case "path":
        return [box(0, 0, 0, 1, .9375, 1)];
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

    const faces = [];
    const glows = [];
    for (let y = 0; y <= maxY; y++) for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) {
      const cell = cells[y][z][x];
      if (!cell) continue;
      const def = BLOCKS[cell.block];
      const at = (dx, dy, dz) => get(x + dx, y + dy, z + dz);
      for (const b of shapeBoxes(cell, at)) {
        const full = def.solid;
        faces.push({
          x, y, z, b, block: cell.block,
          top: !(full && solid(x, y + 1, z)),
          east: !(full && solid(x + 1, y, z)),
          south: !(full && solid(x, y, z + 1)),
          depth: x + (b.x0 + b.x1) / 2 + y + (b.y0 + b.y1) / 2 + z + (b.z0 + b.z1) / 2,
        });
      }
      if (def.glow && !(solid(x + 1, y, z) && solid(x, y, z + 1) && solid(x, y + 1, z))) {
        let hidden = false;
        for (let k = 1; k < 30 && !hidden; k++) hidden = solid(x + k, y + k, z + k);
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
      const tk = side => b.tex ? (side === "top" ? b.tex.top : b.tex.side) : texKey(f.block, side);
      if (f.east) face(texture(tk("side"), "east"), P(X1, Y1, Z1), P(X1, Y1, Z0), P(X1, Y0, Z1),
        (1 - b.z1) * 16, (1 - b.y1) * 16, (b.z1 - b.z0) * 16, (b.y1 - b.y0) * 16);
      if (f.south) face(texture(tk("side"), "south"), P(X0, Y1, Z1), P(X1, Y1, Z1), P(X0, Y0, Z1),
        b.x0 * 16, (1 - b.y1) * 16, (b.x1 - b.x0) * 16, (b.y1 - b.y0) * 16);
      if (f.top) face(texture(tk("top"), "top"), P(X0, Y1, Z0), P(X1, Y1, Z0), P(X0, Y1, Z1),
        b.x0 * 16, b.z0 * 16, (b.x1 - b.x0) * 16, (b.z1 - b.z0) * 16);
    }

    // Warmes Licht um Leuchtstein und Laternen
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (opts.glow !== false && glows.length) {
      ctx.globalCompositeOperation = "lighter";
      for (const g of glows) {
        const r = s * 1.8;
        const grad = ctx.createRadialGradient(g.x, g.y, 0, g.x, g.y, r);
        grad.addColorStop(0, "rgba(255, 196, 92, .32)");
        grad.addColorStop(1, "rgba(255, 196, 92, 0)");
        ctx.fillStyle = grad;
        ctx.fillRect(g.x - r, g.y - r, r * 2, r * 2);
      }
      ctx.globalCompositeOperation = "source-over";
    }
  }

  // Einzelner Block als Symbol (für Materialliste und Legende)
  const iconCache = new Map();
  function icon(block, half) {
    const id = block + ":" + (half || "");
    if (iconCache.has(id)) return iconCache.get(id);
    const cv = document.createElement("canvas");
    cv.style.width = cv.style.height = "48px";
    document.body.append(cv);
    const cell = { block, facing: "w", half };
    const one = { H: 1, cells: [[[cell]]], rotations: [[[[cell]]]] };
    cv.width = cv.height = 96;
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
    const size = Math.round(Math.min(rect.width, rect.height) * dpr);
    if (canvas.width !== size) { canvas.width = size; canvas.height = size; }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, size, size);
    ctx.imageSmoothingEnabled = false;
    const { W, D, cells } = model;
    const c = Math.floor(size / Math.max(W, D));
    const offX = Math.floor((size - c * W) / 2), offZ = Math.floor((size - c * D) / 2);
    model.plan = { c, offX, offZ, dpr };

    for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) {
      const px = offX + x * c, pz = offZ + z * c;
      const cell = cells[y][z][x];
      if (!cell) {
        // Darunterliegende Ebene schwach zeigen, damit man sich orientieren kann
        const below = y > 0 && cells[y - 1][z][x];
        if (below) {
          ctx.globalAlpha = .18;
          ctx.drawImage(texture(texKey(below.block, "top"), "top"), px, pz, c, c);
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

  function drawPlanCell(ctx, cell, px, pz, c, near) {
    const def = BLOCKS[cell.block];
    const top = texture(texKey(cell.block, "top"), "top");
    const side = texture(texKey(cell.block, "side"), "flat");
    const t = n => Math.round(c * n / 16);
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
        } else {
          ctx.strokeStyle = "rgba(255, 255, 255, .55)";
          ctx.setLineDash([Math.max(2, c / 8), Math.max(2, c / 8)]);
          ctx.lineWidth = Math.max(1, c / 16);
          ctx.strokeRect(px + c * .12, pz + c * .12, c * .76, c * .76);
          ctx.setLineDash([]);
        }
        // Pfeil zur hohen Seite
        const mx = px + c / 2, mz = pz + c / 2, a = c * .2;
        const v = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0] }[f];
        ctx.fillStyle = "rgba(255, 255, 255, .85)";
        ctx.beginPath();
        ctx.moveTo(mx + v[0] * a * 1.3, mz + v[1] * a * 1.3);
        ctx.lineTo(mx - v[1] * a - v[0] * a * .4, mz + v[0] * a - v[1] * a * .4);
        ctx.lineTo(mx + v[1] * a - v[0] * a * .4, mz - v[0] * a - v[1] * a * .4);
        ctx.closePath(); ctx.fill();
        break;
      }
      case "fence": {
        ctx.fillStyle = "#a4844e";
        const link = n => n && (n.block === "oak_fence" || BLOCKS[n.block].solid);
        ctx.fillRect(px + t(6), pz + t(6), t(4), t(4));
        if (link(near(0, -1))) ctx.fillRect(px + t(7), pz, t(2), t(6));
        if (link(near(0, 1))) ctx.fillRect(px + t(7), pz + t(10), t(2), c - t(10));
        if (link(near(-1, 0))) ctx.fillRect(px, pz + t(7), t(6), t(2));
        if (link(near(1, 0))) ctx.fillRect(px + t(10), pz + t(7), c - t(10), t(2));
        ctx.strokeStyle = "#5e4728"; ctx.lineWidth = 1;
        ctx.strokeRect(px + t(6) + .5, pz + t(6) + .5, t(4) - 1, t(4) - 1);
        break;
      }
      case "pane": {
        const link = n => n && (n.block === "glass_pane" || n.block === "oak_door" || BLOCKS[n.block].solid);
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
        ctx.fillStyle = "#9c7a45";
        const f = cell.facing || "n";
        if (f === "n") ctx.fillRect(px + t(1), pz, c - t(2), t(3));
        if (f === "s") ctx.fillRect(px + t(1), pz + c - t(3), c - t(2), t(3));
        if (f === "w") ctx.fillRect(px, pz + t(1), t(3), c - t(2));
        if (f === "e") ctx.fillRect(px + c - t(3), pz + t(1), t(3), c - t(2));
        ctx.fillStyle = "rgba(156, 122, 69, .35)";
        ctx.fillRect(px + t(1), pz + t(1), c - t(2), c - t(2));
        break;
      }
      case "lantern":
        ctx.drawImage(side, px + t(4), pz + t(4), t(8), t(8));
        break;
      case "bell":
        ctx.drawImage(top, px + t(3), pz + t(3), t(10), t(10));
        break;
      case "pot":
        ctx.drawImage(top, px + t(4), pz + t(4), t(8), t(8));
        ctx.fillStyle = "#c8282a"; ctx.fillRect(px + t(6), pz + t(6), t(4), t(4));
        break;
      default:
        ctx.drawImage(top, px, pz, c, c);
    }
  }

  // --- Texte und Zählungen ---------------------------------------------------------
  function variantName(cell) {
    const name = BLOCKS[cell.block].name;
    return cell.block === "oak_stairs" && cell.half === "top" ? name + " (verkehrt herum)" : name;
  }

  function cellDetail(cell) {
    const def = BLOCKS[cell.block];
    if (def.shape === "stairs") return "hohe Stufe nach " + DIRS[cell.facing];
    if (def.shape === "ladder") return "hängt an der Wand im " + DIRS[cell.facing || "n"];
    return "";
  }

  function countLayer(model, y) {
    const map = new Map();
    for (const row of model.cells[y]) for (const cell of row) {
      if (!cell) continue;
      const key = cell.block + ":" + (cell.block === "oak_stairs" ? cell.half || "" : "");
      const e = map.get(key) || { block: cell.block, half: cell.block === "oak_stairs" ? cell.half : undefined, name: variantName(cell), n: 0 };
      e.n++;
      map.set(key, e);
    }
    return [...map.values()].sort((a, b) => b.n - a.n);
  }

  function materials(model) {
    const map = new Map();
    for (const layer of model.cells) for (const row of layer) for (const cell of row) {
      if (cell) map.set(cell.block, (map.get(cell.block) || 0) + 1);
    }
    return [...map.entries()].map(([block, cells]) => ({
      block, n: Math.ceil(cells / (BLOCKS[block].perItem || 1)),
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

  const models = BUILDS.map(prepare);

  function renderIndex(activeId) {
    if (!indexEl) return;
    indexEl.replaceChildren();
    for (const m of models) {
      const b = m.build;
      const a = el("a", "mb-card");
      a.href = "#" + b.id;
      if (b.id === activeId) a.setAttribute("aria-current", "true");
      const slot = el("span", "mb-card-slot");
      const cv = el("canvas", "mb-card-art");
      cv.setAttribute("aria-hidden", "true");
      slot.append(cv);
      const body = el("span", "mb-card-body");
      body.append(el("span", "mb-card-title", b.title), el("span", "mb-card-meta", `${b.style} · ${m.W} × ${m.D} · ${m.H} Ebenen`));
      a.append(slot, body);
      indexEl.append(a);
      requestAnimationFrame(() => drawIso(cv, m, { rotation: 0, pad: 6 }));
    }
  }

  function renderBuild(model) {
    const b = model.build;
    const state = { y: 0, rotation: 0, cut: true };
    const mats = materials(model);
    const total = mats.reduce((sum, m) => sum + m.n, 0);

    const win = el("article", "mb-window");
    win.id = "bauwerk-" + b.id;

    // Kopf
    const bar = el("div", "mb-window-bar");
    bar.append(el("h2", "mb-window-title", b.title));
    win.append(bar);

    const head = el("div", "mb-head");
    const intro = el("div", "mb-intro");
    intro.append(el("p", "mb-tagline", b.tagline));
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
    line(de(total), "Blöcke insgesamt");
    line(b.difficulty, "Schwierigkeit");
    stats.append(lines, el("p", "mc-tt-lore", `${b.style} · ${b.time}`));
    head.append(intro, stats);
    win.append(head);

    // Ansichten
    const views = el("div", "mb-views");

    const p3d = el("section", "mb-panel");
    const bar3d = el("div", "mb-panel-bar");
    bar3d.append(el("h3", "mb-panel-title", "3D-Ansicht"));
    const rotBox = el("div", "mb-actions");
    const rotL = el("button", "mc-btn mb-icon-btn", "↺"); rotL.type = "button"; rotL.setAttribute("aria-label", "Nach links drehen");
    const rotR = el("button", "mc-btn mb-icon-btn", "↻"); rotR.type = "button"; rotR.setAttribute("aria-label", "Nach rechts drehen");
    rotBox.append(rotL, rotR);
    bar3d.append(rotBox);
    const slot3d = el("div", "mb-slot mb-slot-3d");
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
    const planTitle = el("h3", "mb-panel-title");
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
    win.append(views);

    // Bauschritte
    const stepsSec = el("section", "mb-section");
    stepsSec.append(el("h3", "mb-section-title", "Bauschritte"));
    const ol = el("ol", "mb-steps");
    const stepButtons = [];
    (b.steps || []).forEach((st, i) => {
      const li = el("li");
      const btn = el("button", "mb-step");
      btn.type = "button";
      const lbl = st.from === st.to ? `Ebene ${st.from}` : `Ebenen ${st.from}–${st.to}`;
      btn.append(el("span", "mb-step-num", String(i + 1)), el("span", "mb-step-head", st.title), el("span", "mb-step-layers", lbl));
      btn.addEventListener("click", () => {
        setLayer(st.from - 1);
        pPlan.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      li.append(btn, el("p", "mb-step-text", st.text));
      ol.append(li);
      stepButtons.push({ btn, st });
    });
    stepsSec.append(ol);

    // Material
    const matSec = el("section", "mb-section");
    matSec.append(el("h3", "mb-section-title", "Materialliste"));
    const inv = el("ul", "mb-inv");
    for (const m of mats) {
      const def = BLOCKS[m.block];
      const li = el("li", "mb-item");
      const s = el("span", "mb-slot-item");
      const img = el("img"); img.src = icon(m.block); img.alt = "";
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
    tipSec.append(el("h3", "mb-section-title", "Tipps"));
    const ul = el("ul", "mb-tips");
    for (const t of b.tips || []) ul.append(el("li", null, t));
    tipSec.append(ul);

    const lower = el("div", "mb-lower");
    lower.append(stepsSec, el("div", "mb-side"));
    lower.lastChild.append(matSec, tipSec);
    win.append(lower);

    buildEl.replaceChildren(win);

    // --- Zustand ---
    function draw3d() {
      drawIso(cv3d, model, { rotation: state.rotation, maxY: state.cut ? state.y : null });
    }
    function drawLayer() {
      drawPlan(cvPlan, model, state.y);
    }
    function setLayer(y) {
      state.y = Math.max(0, Math.min(model.H - 1, y));
      range.value = state.y + 1;
      planTitle.textContent = "";
      planTitle.append("Ebene ", el("strong", null, String(state.y + 1)), ` von ${model.H}`);
      cvPlan.setAttribute("aria-label", `Bauplan von oben, Ebene ${state.y + 1}`);
      prev.disabled = state.y === 0;
      next.disabled = state.y === model.H - 1;
      const st = (b.steps || []).find(s => state.y + 1 >= s.from && state.y + 1 <= s.to);
      stepNow.textContent = st ? st.title : "";
      stepButtons.forEach(({ btn, st: s }) => btn.classList.toggle("is-active", s === st));
      legend.replaceChildren();
      for (const e of countLayer(model, state.y)) {
        const li = el("li", "mb-legend-item");
        const img = el("img"); img.src = icon(e.block, e.half); img.alt = ""; img.width = img.height = 28;
        li.append(img, el("span", "mb-legend-name", e.name), el("span", "mb-legend-n", "× " + e.n));
        legend.append(li);
      }
      tip.hidden = true;
      drawLayer();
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

    const ro = new ResizeObserver(() => { drawLayer(); draw3d(); });
    ro.observe(slot3d); ro.observe(slotPlan);
    setLayer(0);
  }

  function show() {
    const id = decodeURIComponent(location.hash.slice(1));
    const model = models.find(m => m.build.id === id) || models[0];
    renderIndex(model.build.id);
    renderBuild(model);
  }
  window.addEventListener("hashchange", () => {
    show();
    document.getElementById("mb-build").scrollIntoView({ behavior: "smooth", block: "start" });
  });
  show();
})();
