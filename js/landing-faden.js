/**
 * STARTSEITE — VERLAUF DES ROTEN FADENS
 * -----------------------------------------------------------
 * Berechnet eine durchgehende Linie, die in jedem Kapitel dessen Thema zeichnet:
 * Unterstreichung (Start), Leiterbahn (Gaming), Blockstufen (Minecraft), Klammer (Projekte),
 * Serpentinen + Höhenprofil (Radfahren), Pfote (Raya), Krone (Unbesiegbar), Monogramm (Ende).
 *
 * Neben dem Text ist rechts Platz: dort stehen die Formen groß. Reicht er nicht (Handy,
 * schmale Fenster), stehen sie klein im freien Streifen über dem Kapiteltext.
 *
 * Jeder Punkt hat zwei Werte: s = Weg entlang der Linie, k = Scrollposition, bei der die
 * Spitze dort ankommt. So kann die Linie auch quer, im Kreis oder nach oben laufen.
 */

class FadenRoute {
  constructor(x, y) { this.p = [[x, y]]; this.marks = []; this.nodes = []; this.stubs = []; }
  get x() { return this.p[this.p.length - 1][0]; }
  get y() { return this.p[this.p.length - 1][1]; }

  // Ab hier gilt: Spitze ist an diesem Punkt, wenn bis k gescrollt wurde
  key(k = this.y) {
    const last = this.marks[this.marks.length - 1];
    this.marks.push({ i: this.p.length - 1, k: last ? Math.max(last.k + 1, k) : k });
    return this;
  }
  line(x, y) {
    const [x0, y0] = [this.x, this.y], n = Math.max(1, Math.ceil(Math.hypot(x - x0, y - y0) / 8));
    for (let i = 1; i <= n; i++) this.p.push([x0 + ((x - x0) * i) / n, y0 + ((y - y0) * i) / n]);
    return this;
  }
  curve(ax, ay, bx, by, x, y) {
    const [x0, y0] = [this.x, this.y];
    const n = Math.max(6, Math.ceil((Math.hypot(ax - x0, ay - y0) + Math.hypot(bx - ax, by - ay) + Math.hypot(x - bx, y - by)) / 6));
    for (let i = 1; i <= n; i++) {
      const t = i / n, u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
      this.p.push([a * x0 + b * ax + c * bx + d * x, a * y0 + b * ay + c * by + d * y]);
    }
    return this;
  }
  // Weich nach unten zu einem Punkt: Anfang und Ende laufen senkrecht
  flow(x, y) {
    const d = Math.max(20, Math.abs(y - this.y) * 0.5);
    return this.curve(this.x, this.y + d, x, y - d, x, y);
  }
  arc(cx, cy, rx, ry, from, to) {
    const n = Math.max(8, Math.ceil((Math.abs(to - from) * Math.max(rx, ry)) / 5));
    for (let i = 1; i <= n; i++) {
      const a = from + ((to - from) * i) / n;
      this.p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return this;
  }
  // Rechtwinklige Bahn mit abgeschrägten Ecken
  circuit(points, cut) {
    points.forEach(([x, y], i) => {
      const next = points[i + 1];
      if (!next) return this.line(x, y);
      const [px, py] = [this.x, this.y];
      const c1 = Math.min(cut, Math.hypot(x - px, y - py) / 2), c2 = Math.min(cut, Math.hypot(next[0] - x, next[1] - y) / 2);
      this.line(x - Math.sign(x - px) * c1, y - Math.sign(y - py) * c1);
      this.line(x + Math.sign(next[0] - x) * c2, y + Math.sign(next[1] - y) * c2);
    });
    return this;
  }
  // Kleiner Kreis auf der Linie, leuchtet auf, sobald die Spitze ihn erreicht
  node(r = 4) { this.nodes.push({ x: this.x, y: this.y, r, i: this.p.length - 1 }); return this; }
  stub(d, x, y) { this.stubs.push({ d, x, y, i: this.p.length - 1 }); return this; }

  finish() {
    const n = this.p.length, S = new Float64Array(n), K = new Float64Array(n);
    for (let i = 1; i < n; i++) S[i] = S[i - 1] + Math.hypot(this.p[i][0] - this.p[i - 1][0], this.p[i][1] - this.p[i - 1][1]);
    this.marks.forEach((m, mi) => {
      const next = this.marks[mi + 1];
      if (!next) { for (let i = m.i; i < n; i++) K[i] = m.k + (S[i] - S[m.i]); return; }
      const span = S[next.i] - S[m.i] || 1;
      for (let i = m.i; i <= next.i; i++) K[i] = m.k + ((next.k - m.k) * (S[i] - S[m.i])) / span;
    });
    this.S = S; this.K = K; this.length = S[n - 1];
    return this;
  }
  find(list, v) { // letzter Index mit list[i] <= v
    let lo = 0, hi = list.length - 1;
    while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (list[mid] <= v) lo = mid; else hi = mid - 1; }
    return lo;
  }
  lengthAt(k) {
    const i = this.find(this.K, k);
    if (i >= this.K.length - 1) return this.length;
    return this.S[i] + (this.S[i + 1] - this.S[i]) * fxClamp((k - this.K[i]) / (this.K[i + 1] - this.K[i] || 1), 0, 1);
  }
  // Position und Richtung (Einheitsvektor) nach s Pixeln Weg
  at(s) {
    const i = Math.min(this.find(this.S, s), this.p.length - 2);
    const [a, b] = [this.p[i], this.p[i + 1]], len = this.S[i + 1] - this.S[i] || 1, t = fxClamp((s - this.S[i]) / len, 0, 1);
    return { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, tx: (b[0] - a[0]) / len, ty: (b[1] - a[1]) / len };
  }
}

function buildThreadRoute(main) {
  const W = main.clientWidth, vh = window.innerHeight, phone = W < 640;
  const $ = (q) => main.querySelector(q);
  const box = (el) => { // Layout-Position in <main>, unabhängig von laufenden Animationen
    let x = 0, y = 0;
    for (let n = el; n && n !== main; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop; }
    return { x, y, w: el.offsetWidth, h: el.offsetHeight, r: x + el.offsetWidth, b: y + el.offsetHeight };
  };
  const seam = parseFloat(getComputedStyle($("#gaming"), "::before").height) || 120;
  const edge = W - (phone ? 13 : 26);
  const chapter = (id) => {
    const sec = box($(id)), inner = box($(`${id} .story-inner`));
    const a = inner.r + 44, b = Math.min(W - 40, a + 320);
    return { sec, inner, a, b, c: (a + b) / 2, w: b - a, big: b - a >= 160, room: inner.y - sec.y };
  };

  // ----- Start: Unterstreichung unter dem Namen -----
  const h1 = box($("#hero h1")), words = [...main.querySelectorAll("#hero .hero-word")].map(box), lede = box($("#hero .lede"));
  const nx = Math.min(...words.map((w) => w.x)), nr = Math.max(...words.map((w) => w.r)), nw = nr - nx, uy = h1.b + 7;
  const r = new FadenRoute(nx - 4, uy + 4);
  r.key(Math.min(uy - 60, vh * 0.3));
  r.curve(nx + nw * 0.35, uy - 6, nx + nw * 0.7, uy - 4, nr + 6, uy + 2).key(Math.min(uy + 40, vh * 0.5));
  const hx = phone ? edge : Math.min(W - 60, Math.max(nr + 110, lede.r + 60));
  r.curve(hx - (hx - nr) * 0.35, uy + 8, hx, uy + 24, hx, uy + (phone ? 90 : 160)).key();

  // ----- Gaming: Leiterbahn mit Lötpunkten -----
  {
    const z = chapter("#gaming"), { sec } = z;
    if (z.big) {
      const y = (f) => sec.y + sec.h * f;
      const y0 = Math.max(sec.y + seam * 0.7, r.y + 60), m = z.a + z.w * 0.5;
      r.flow(z.c, y0).key();
      r.circuit([[z.c, y(0.32)], [z.a + 8, y(0.32)], [z.a + 8, y(0.42)]], 14).node();
      r.stub(`M${z.a + 8},${y(0.42)}m0,18l-14,14v22`, z.a - 6, y(0.42) + 54);
      r.circuit([[z.a + 8, y(0.52)], [z.b - 8, y(0.52)], [z.b - 8, y(0.62)]], 14).node();
      r.stub(`M${m},${y(0.52)}l16,-16h26`, m + 42, y(0.52) - 16);
      r.circuit([[z.b - 8, y(0.72)], [m, y(0.72)], [m, y(0.86)]], 14).node().key();
      r.stub(`M${(m + z.b) / 2},${y(0.72)}l16,16v24`, (m + z.b) / 2 + 16, y(0.72) + 40);
    } else {
      const y = (f) => sec.y + 10 + (z.room - 40) * f;
      r.flow(edge, sec.y - 10).key();
      r.circuit([[edge, y(0.2)], [W * 0.3, y(0.2)], [W * 0.3, y(0.4)]], 9).node(3);
      r.circuit([[W * 0.3, y(0.6)], [W * 0.62, y(0.6)], [W * 0.62, y(0.8)]], 9).node(3);
      r.circuit([[W * 0.62, y(1)], [edge, y(1)], [edge, z.inner.y + 70]], 9).key();
    }
  }

  // ----- Minecraft: Blockstufen, dann durch den Erdboden -----
  {
    const z = chapter("#minecraft"), { sec } = z, ground = box($("#minecraft .mcs-ground")), moon = box($("#minecraft .mcs-moon"));
    const st = z.big ? 28 : 17;
    const steps = (dir, count) => { for (let i = 0; i < count; i++) r.line(r.x + dir * st, r.y).line(r.x, r.y + st); };
    if (z.big) {
      const y0 = Math.max(sec.y + seam * 0.7, moon.r > z.a ? moon.b + 30 : 0);
      r.flow(z.a + 6, y0).key();
      const across = Math.max(2, Math.floor((z.w - 12) / st));
      let dir = 1, left = across;
      while (r.y + st * 1.5 < ground.y) {
        steps(dir, 1);
        if (--left <= 0) { dir *= -1; left = across; }
      }
    } else {
      const count = Math.max(3, Math.floor((z.room - 44) / st));
      r.line(edge, sec.y - 90).flow(W * 0.22, sec.y + 10).key();
      steps(1, count);
      r.line(edge, r.y).key(r.y + 20);
    }
    r.line(r.x, ground.y + 8);
    const g = ground.h - 8, side = r.x - st * 2 < 12 || r.x < W * 0.7 ? 1 : -1;
    r.line(r.x, r.y + g * 0.25).line(r.x + side * st, r.y).line(r.x, r.y + g * 0.4).line(r.x - side * st * (z.big ? 2 : 0.6), r.y).line(r.x, sec.b).key();
  }

  // ----- Projekte: geschweifte Klammer -----
  {
    const z = chapter("#projects"), { sec, inner } = z, grid = box($("#projects-grid")), free = W - grid.r;
    const brace = (xl, top, bottom, amp) => {
      const xm = xl + amp, xt = xl + amp * 2, mid = (top + bottom) / 2, q = Math.min(amp * 1.3, (bottom - top) / 5);
      r.curve(xl + amp * 0.7, top, xm, top + q * 0.3, xm, top + q).line(xm, mid - q);
      r.curve(xm, mid - q * 0.3, xm + amp * 0.3, mid, xt, mid).curve(xm + amp * 0.3, mid, xm, mid + q * 0.3, xm, mid + q);
      r.line(xm, bottom - q).curve(xm, bottom - q * 0.3, xl + amp * 0.7, bottom, xl, bottom);
    };
    if (free >= 84) {
      const amp = Math.min(30, (free - 40) / 2), xl = grid.r + 14, top = grid.y - 8;
      r.curve(r.x, r.y + 120, xl - 110, top, xl, top).key();
      brace(xl, top, grid.b + 8, amp);
      r.key();
    } else if (W >= 900) { // rechts neben Überschrift und Text, über den Karten
      const top = inner.y - 6, bottom = grid.y - 46, x = W - 270, side = grid.r + free / 2;
      r.curve(r.x, r.y + seam * 0.5, x - 90, top, x, top).key();
      brace(x, top, bottom, 30);
      r.key().curve(x - 70, bottom, x - 60, bottom + 24, x + 20, bottom + 24);
      r.curve(x + 130, bottom + 24, side, bottom + 24, side, bottom + 64).key();
      r.line(side, sec.b - 60).key();
    } else {
      const top = sec.y + seam * 0.35, bottom = inner.y - 18, x = phone ? W * 0.46 : W * 0.6;
      r.curve(r.x, r.y + seam * 0.25, x - 70, top, x, top).key();
      brace(x, top, bottom, 18);
      const side = grid.r + free / 2;
      r.key().curve(x - 24, bottom, x - 24, bottom + 13, x + 6, bottom + 13).curve(x + 80, bottom + 13, side, bottom + 13, side, bottom + 90).key();
      r.line(side, sec.b - 60).key();
    }
  }

  // ----- Radfahren: Serpentinen, dann über das Höhenprofil -----
  {
    const z = chapter("#cycling"), { sec, inner } = z, el = $("#cycling-profile"), pr = box(el);
    const lx = Math.max(11, inner.x - (phone ? 14 : 30));
    const y0 = sec.y + seam * 0.2, gap = (inner.y - 26 - y0) / 2.5, h = gap / 2, Q = Math.PI / 2;
    const x1 = W * 0.7, d = Math.max(30, (y0 - r.y) * 0.6);
    if (r.x > W - 60 && phone) r.curve(r.x, r.y + d, x1 + 90, y0, x1, y0);
    else r.curve(r.x - 60, r.y + 6, x1 + 160, y0, x1, y0);
    r.key(y0 - 70);
    r.line(W * 0.52, y0).arc(W * 0.52, y0 + h, h, h, -Q, -3 * Q);
    r.line(W * 0.8, y0 + gap).arc(W * 0.8, y0 + gap + h, h, h, -Q, Q);
    r.line(lx + h, y0 + 2 * gap).arc(lx + h, y0 + 2 * gap + h, h, h, -Q, -2 * Q).key(r.y + 60);

    const ridge = el.ridge.map(([x, y]) => [pr.x + x * pr.w, pr.y + y * pr.h]), [fx, fy] = ridge[0];
    r.line(lx, fy - 16).curve(lx, fy - 4, lx + 4, fy, fx, fy).key();
    const from = r.p.length - 1, base = Math.max(fy, r.marks[r.marks.length - 1].k), span = Math.min(200, vh * 0.24);
    ridge.slice(1).forEach(([x, y]) => r.p.push([x, y]));
    r.profile = { from, to: r.p.length - 1, x: pr.x, w: pr.w };
    r.key(base + span);
    const ex = z.big ? z.c : edge;
    r.curve(r.x + (ex - r.x) * 0.7, fy, ex, fy + 20, ex, fy + (z.big ? 110 : 50));
    r.line(ex, Math.max(r.y + 10, base + span + 50)).key();
  }

  // ----- Raya: Schlaufe und Pfote in einem Zug -----
  {
    const z = chapter("#raya"), { sec, inner } = z, Q = Math.PI / 2;
    const size = z.big ? Math.min(z.w, 210, Math.max(150, vh * 0.3)) : Math.min(120, z.room - 50);
    const px = z.big ? z.c - size / 2 : W * 0.5 - size / 2;
    const top = z.big ? Math.max(sec.y + (sec.h - size) * 0.5, r.y + 120) : sec.y + 22;
    const X = (u) => px + u * size, Y = (v) => top + v * size;
    if (z.big) {
      const ly = Math.max(sec.y + seam * 0.8, r.y + 24), lr = 20;
      if (ly + 60 < top) r.flow(z.c, ly).key().arc(z.c - lr, ly, lr, lr, 0, 4 * Q).key(ly + 34);
    }
    r.flow(X(-0.04), Y(0.44)).key(Y(0.05)).curve(X(-0.04), Y(0.54), X(0.08), Y(0.6), X(0.19), Y(0.585));
    const toe = (u, v) => r.arc(X(u), Y(v - 0.135), size * 0.088, size * 0.135, Q, -3 * Q);
    toe(0.19, 0.585);
    r.curve(X(0.28), Y(0.57), X(0.29), Y(0.39), X(0.385), Y(0.37)); toe(0.385, 0.37);
    r.curve(X(0.45), Y(0.36), X(0.55), Y(0.36), X(0.615), Y(0.37)); toe(0.615, 0.37);
    r.curve(X(0.71), Y(0.39), X(0.72), Y(0.57), X(0.81), Y(0.585)); toe(0.81, 0.585);
    r.curve(X(0.9), Y(0.6), X(0.79), Y(0.7), X(0.79), Y(0.8));
    r.curve(X(0.79), Y(0.98), X(0.62), Y(0.92), X(0.5), Y(0.92)).curve(X(0.38), Y(0.92), X(0.21), Y(0.98), X(0.21), Y(0.8));
    r.curve(X(0.21), Y(0.66), X(0.38), Y(0.53), X(0.5), Y(0.53)).curve(X(0.62), Y(0.53), X(0.79), Y(0.66), X(0.79), Y(0.8)).key(Y(1));
    if (z.big) r.flow(z.c + size * 0.3, Y(1) + 70).key();
    else r.curve(X(0.8), Y(1.05), edge, Y(0.95), edge, inner.y + 60).key();
  }

  // ----- Unbesiegbar: Krone -----
  {
    const z = chapter("#unbesiegbar"), { sec, inner } = z;
    const cw = z.big ? Math.min(z.w, 200) : 112, ch = cw * (z.big ? 0.72 : 0.56);
    const px = z.big ? z.c - cw / 2 : W * 0.5 - cw / 2;
    const top = z.big ? Math.max(sec.y + (sec.h - ch) * 0.46, r.y + 120) : Math.min(sec.y + seam * 0.62, inner.y - ch * 1.2 - 12);
    const X = (u) => px + u * cw, Y = (v) => top + v * ch;
    if (!z.big) r.line(edge, sec.y - 90);
    r.flow(X(-0.1), Y(0.72)).key(Y(-0.1)).curve(X(-0.1), Y(0.95), X(-0.02), Y(1), X(0.1), Y(1));
    r.line(X(0), Y(0.28)).node(z.big ? 5 : 3.5).line(X(0.28), Y(0.64)).line(X(0.5), Y(0)).node(z.big ? 6 : 4);
    r.line(X(0.72), Y(0.64)).line(X(1), Y(0.28)).node(z.big ? 5 : 3.5).line(X(0.9), Y(1)).line(X(0.1), Y(1));
    r.line(X(0.1), Y(1.16)).line(X(0.82), Y(1.16)).key(Y(1.16) + (z.big ? 40 : 10));
    const out = z.big ? z.c + cw * 0.5 : edge;
    r.curve(X(0.82) + (out - X(0.82)) * 0.7, Y(1.16), out, Y(1.2), out, Y(1.16) + (z.big ? 90 : 50)).key();
  }

  // ----- Ende: in den Ring um das Monogramm (Radius ca. 74px) -----
  const stage = box($("#finale-stage")), end = stage.y + stage.h / 2 - 76;
  if (r.y < end - 240) r.line(r.x, Math.min(end - 240, box($("#unbesiegbar")).b - 60)).key();
  r.flow(W / 2, end - 60).line(W / 2, end).key();

  r.tops = [...main.querySelectorAll(".story")].map((sec) => ({ theme: sec.dataset.theme, y: sec.offsetTop }));
  r.seam = seam;
  return r.finish();
}

// Zeichnet die Route: gepunktet als Vorschau, darüber die Linie bis zur Spitze.
// Aufgeteilt in Stücke, damit pro Bild nur ein kleiner Teil neu gemalt werden muss.
function renderThread(thread, route, W, H) {
  const style = getComputedStyle(document.documentElement);
  const color = {
    hero: "#ECEAE3", gaming: "--gaming-cyan", minecraft: "--mc-gold", projects: "--proj-accent",
    cycling: "--cycling-clay", raya: "--raya-blush", unbesiegbar: "--ub-gold", finale: "--ub-gold",
  };
  const colorOf = (theme) => (color[theme][0] === "#" ? color[theme] : style.getPropertyValue(color[theme]).trim());
  const stops = route.tops.flatMap((t, i) => {
    const prev = route.tops[i - 1];
    if (!prev) return [[0, colorOf(t.theme)]];
    return [[t.y + route.seam * 0.1, colorOf(prev.theme)], [t.y + route.seam * 0.55, colorOf(t.theme)]];
  }).map(([y, c]) => `<stop offset="${(y / H).toFixed(5)}" stop-color="${c}"/>`).join("");

  const pieces = [];
  const PIECE = 900;
  for (let i = 0; i < route.p.length - 1;) {
    const j = Math.min(route.p.length - 1, Math.max(i + 1, route.find(route.S, route.S[i] + PIECE)));
    const y = route.p[i][1], theme = route.tops.filter((t) => t.y <= y + 40).pop().theme;
    pieces.push({
      from: route.S[i], len: route.S[j] - route.S[i], color: colorOf(theme),
      d: route.p.slice(i, j + 1).map((q, n) => `${n ? "L" : "M"}${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(""),
    });
    i = j;
  }
  const size = `width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"`;
  const extras = [
    ...route.stubs.map((s) => ({ s: route.S[s.i], html: `<path d="${s.d}"/><circle cx="${s.x}" cy="${s.y}" r="4"/>` })),
    ...route.nodes.map((n) => ({ s: route.S[n.i], html: `<circle cx="${n.x.toFixed(1)}" cy="${n.y.toFixed(1)}" r="${n.r}"/>` })),
  ];
  thread.querySelectorAll("svg").forEach((svg) => svg.remove());
  thread.insertAdjacentHTML("afterbegin", `
    <svg class="thread-svg thread-track" ${size}>
      <defs><linearGradient id="faden-farbe" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${H}">${stops}</linearGradient></defs>
      ${pieces.map((p) => `<path d="${p.d}"/>`).join("")}
    </svg>
    <svg class="thread-svg thread-fill" ${size}>
      ${pieces.map((p) => `<path d="${p.d}" style="color:${p.color};stroke-dasharray:${(p.len + 1).toFixed(1)} ${(p.len + 20).toFixed(1)}"/>`).join("")}
      ${extras.map((e) => `<g class="thread-extra">${e.html}</g>`).join("")}
    </svg>`);
  thread.querySelectorAll(".thread-fill > path").forEach((el, i) => { pieces[i].el = el; });
  thread.querySelectorAll(".thread-extra").forEach((el, i) => { extras[i].el = el; });

  return function draw(s) {
    pieces.forEach((p) => {
      const shown = fxClamp(s - p.from, 0, p.len);
      if (shown === p.shown) return;
      p.shown = shown;
      p.el.style.visibility = shown > 0 ? "visible" : "hidden";
      p.el.style.strokeDashoffset = (p.len + 1 - (shown >= p.len ? p.len + 1 : shown)).toFixed(1);
    });
    extras.forEach((e) => {
      const on = s >= e.s;
      if (on !== e.on) { e.on = on; e.el.classList.toggle("is-on", on); }
    });
  };
}
