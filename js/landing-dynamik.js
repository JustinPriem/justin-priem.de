/**
 * STARTSEITE — DYNAMIK
 * -----------------------------------------------------------
 * 1. Begleiter am Faden reagiert auf sein Kapitel   createTravelerFx()  (Aufruf in setupFlow)
 * 2. Zahlen + Höhenprofil laufen mit dem Scrollen   setupScrubbing()
 * 3. Projektkarten kippen, Vorschau scrollt         setupProjectCards()
 * 4. Name setzt sich aus Partikeln zusammen         setupHeroName()
 * Bei „reduzierte Bewegung“ zeigt alles sofort den fertigen Zustand.
 */

const fxClamp = (v, a, b) => Math.min(b, Math.max(a, v));
const fxRand = (a, b) => a + Math.random() * (b - a);
const fxPick = (list) => list[Math.floor(Math.random() * list.length)];

// ---------- 1. Begleiter ----------

const PAW_SVG =
  '<svg viewBox="0 0 24 24" fill="currentColor"><ellipse cx="12" cy="16.4" rx="5.4" ry="4.5"/><ellipse cx="4.6" cy="10.8" rx="2.1" ry="2.8"/><ellipse cx="9" cy="6" rx="2.2" ry="3"/><ellipse cx="15" cy="6" rx="2.2" ry="3"/><ellipse cx="19.4" cy="10.8" rx="2.1" ry="2.8"/></svg>';

// Alle wie viele Pixel Weg ein Kapitel etwas auswirft. An den Weg statt an die Zeit gekoppelt:
// Wer nicht scrollt, sieht auch nichts herumfliegen.
const FX_STEP = { hero: 60, gaming: 74, minecraft: 66, projects: 84, cycling: 24, raya: 40, unbesiegbar: 44, finale: 52 };

function createTravelerFx(thread, traveler) {
  const MAX_LIVE = 48;
  let live = 0, lastS = null, lastTheme = "", acc = 0, dist = 0, flip = 1, lean = 0, side = 1;

  function spawn(cls, x, y, content, frames, options) {
    if (live >= MAX_LIVE) return;
    const el = document.createElement("span");
    el.className = `fx ${cls}`;
    el.style.left = `${x.toFixed(1)}px`;
    el.style.top = `${y.toFixed(1)}px`;
    if (content.color) el.style.color = content.color;
    if (content.html) el.innerHTML = content.html;
    else if (content.text) el.textContent = content.text;
    thread.insertBefore(el, traveler);
    live++;
    el.animate(frames, { fill: "both", ...options }).onfinish = () => { el.remove(); live--; };
  }

  // Der Faden liegt meist am rechten Rand: dort fliegt alles eher nach links ins Bild
  const drift = (x, amount) => fxRand(x > thread.clientWidth * 0.7 ? -amount : -amount * 0.6, x > thread.clientWidth * 0.7 ? amount * 0.15 : amount * 0.6);

  const emit = {
    minecraft(x, y) {
      for (let i = 0; i < 4; i++) {
        const dx = drift(x, 46), up = fxRand(-26, -10), down = fxRand(34, 62), spin = fxRand(-260, 260);
        spawn("fx-block", x, y, { color: fxPick(["#6AA84F", "#8B6243", "#79553A", "#8C8C8C"]) }, [
          { transform: "translate(-50%,-50%) rotate(0deg)", opacity: 1, easing: "cubic-bezier(.2,.7,.5,1)" },
          { transform: `translate(calc(-50% + ${dx * 0.55}px), calc(-50% + ${up}px)) rotate(${spin * 0.4}deg)`, opacity: 1, offset: 0.35, easing: "cubic-bezier(.5,0,.9,.6)" },
          { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${down}px)) rotate(${spin}deg)`, opacity: 0 },
        ], { duration: fxRand(620, 880) });
      }
    },
    cycling(x, y, hx, hy) { // hx/hy: Fahrtrichtung, der Staub bleibt dahinter
      spawn("fx-dust", x - hx * 12 + fxRand(-4, 4), y - hy * 12, {}, [
        { transform: "translate(-50%,-50%) scale(.5)", opacity: 0.5 },
        { transform: `translate(calc(-50% + ${-hx * fxRand(8, 22) + fxRand(-6, 6)}px), calc(-50% + ${-hy * fxRand(8, 22) - fxRand(2, 10)}px)) scale(${fxRand(2, 3.2)})`, opacity: 0 },
      ], { duration: fxRand(700, 1100), easing: "ease-out" });
    },
    raya(x, y, hx, hy) {
      side *= -1;
      const angle = (Math.atan2(hx, -hy) * 180) / Math.PI;
      const at = `translate(-50%,-50%) rotate(${angle.toFixed(0)}deg)`;
      spawn("fx-paw", x - side * 9 * hy, y + side * 9 * hx, { html: PAW_SVG }, [
        { transform: `${at} scale(1.5)`, opacity: 0 },
        { transform: `${at} scale(1)`, opacity: 0.6, offset: 0.05 },
        { transform: `${at} scale(1)`, opacity: 0.6, offset: 0.6 },
        { transform: `${at} scale(1)`, opacity: 0 },
      ], { duration: 3600 });
    },
    projects(x, y) {
      float("fx-code", x, y, { text: fxPick(["</>", "{ }", ";", "#", "( )", "=>"]) }, 62, 1500);
    },
    gaming(x, y) {
      const [text, color] = fxPick([["△", "#33E7FF"], ["○", "#ff3ea5"], ["✕", "#8FB4FF"], ["□", "#C264FF"]]);
      float("fx-button", x, y, { text, color }, 54, 1200);
    },
    unbesiegbar(x, y) { sparkle(x, y, 2, ["#ffc94a", "#ffe08a", "#ff3ea5"]); },
    hero(x, y) { sparkle(x, y, 1, ["#ECEAE3", "#33E7FF"]); },
    finale(x, y) { sparkle(x, y, 2, ["#ffc94a", "#33E7FF", "#4FC9B0", "#D45A22", "#C98572"]); },
  };

  function float(cls, x, y, content, height, duration) {
    const dx = drift(x, 58), tilt = fxRand(-22, 22);
    spawn(cls, x, y, content, [
      { transform: "translate(-50%,-50%) scale(.4)", opacity: 0 },
      { transform: `translate(calc(-50% + ${dx * 0.4}px), calc(-50% - ${height * 0.35}px)) rotate(${tilt * 0.4}deg) scale(1)`, opacity: 0.95, offset: 0.25 },
      { transform: `translate(calc(-50% + ${dx}px), calc(-50% - ${height}px)) rotate(${tilt}deg) scale(1)`, opacity: 0 },
    ], { duration, easing: "ease-out" });
  }

  function sparkle(x, y, count, colors) {
    for (let i = 0; i < count; i++) {
      const dx = drift(x, 40), dy = fxRand(-26, 34);
      spawn("fx-spark", x, y, { text: "✦", color: fxPick(colors) }, [
        { transform: "translate(-50%,-50%) scale(.2)", opacity: 1 },
        { transform: `translate(calc(-50% + ${dx * 0.7}px), calc(-50% + ${dy * 0.7}px)) scale(${fxRand(0.8, 1.3)}) rotate(60deg)`, opacity: 1, offset: 0.4 },
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(0) rotate(160deg)`, opacity: 0 },
      ], { duration: fxRand(700, 1100), easing: "ease-out" });
    }
  }

  // Haltung des Symbols, abhängig vom zurückgelegten Weg
  function pose(theme, hx, hy) {
    switch (theme) {
      case "minecraft": { // ausholen, zuschlagen; der Treffer fällt mit dem Auswurf zusammen
        const p = acc / FX_STEP.minecraft;
        return `rotate(${(p < 0.72 ? 14 - 54 * (p / 0.72) : -40 + 54 * ((p - 0.72) / 0.28)).toFixed(1)}deg)`;
      }
      case "cycling": { // fährt auf der Linie, schaut in Fahrtrichtung und neigt sich mit der Steigung
        if (Math.abs(hx) > 0.25) flip += ((hx > 0 ? -1 : 1) - flip) * 0.2;
        else flip += (Math.sign(flip || 1) - flip) * 0.2;
        const flat = Math.abs(hx);
        lean += (fxClamp((Math.atan2(hy, flat) * 180) / Math.PI, -38, 38) * Math.sign(hx || 1) * Math.min(1, flat * 1.6) - lean) * 0.25;
        return `translateY(${(-9 * flat + Math.sin(dist / 9) * 1.2).toFixed(1)}px) rotate(${lean.toFixed(1)}deg) scaleX(${flip.toFixed(2)})`;
      }
      case "raya": return `rotate(${(Math.sin(dist / 13) * 13).toFixed(1)}deg)`;
      case "gaming": return `rotate(${(Math.sin(dist / 11) * 9).toFixed(1)}deg)`;
      case "projects": return `translateY(${(Math.sin(dist / 26) * 3.5).toFixed(1)}px)`;
      case "unbesiegbar": return `translateY(${(-Math.abs(Math.sin(dist / 30)) * 11).toFixed(1)}px) rotate(${(Math.sin(dist / 30) * 9).toFixed(1)}deg)`;
      default: return `rotate(${((dist / 3) % 360).toFixed(1)}deg)`;
    }
  }

  // s = Weg entlang des Fadens
  return function update(theme, s, visible, route) {
    if (theme !== lastTheme) { lastTheme = theme; acc = 0; }
    const ds = lastS === null ? 0 : s - lastS;
    lastS = s;
    const dir = ds < 0 ? -1 : 1;
    const tip = route.at(s);

    // Sprünge (Klick im Menü, neu geladene Seite) hinterlassen keine Spur
    if (ds && visible && Math.abs(ds) < 260) {
      const step = FX_STEP[theme] || 60;
      dist += Math.abs(ds);
      acc += Math.abs(ds);
      for (let n = 0; acc >= step && n < 4; n++) {
        acc -= step;
        const e = route.at(s - dir * Math.min(Math.abs(ds), acc));
        emit[theme]?.(e.x, e.y, e.tx * dir, e.ty * dir);
      }
      acc %= step;
    }
    traveler.style.transform = pose(theme, tip.tx * dir, tip.ty * dir);
  };
}

// ---------- 2. Zahlen und Höhenprofil laufen mit dem Scrollen ----------

function setupScrubbing() {
  const counters = [...document.querySelectorAll(".story-stats [data-count]")].map((el) => {
    const target = Number(el.dataset.count);
    const final = target.toLocaleString("de-DE");
    return { el, range: 0.42, apply: (p) => { el.textContent = p >= 1 ? final : Math.round(target * p * (2 - p)).toLocaleString("de-DE"); }, final };
  });
  const items = [...counters];
  const profile = document.getElementById("cycling-profile");

  // Das Höhenprofil zeichnet sonst der rote Faden (setupFlow)
  if (prefersReducedMotion) { items.forEach((item) => item.apply(1)); profile?.drawTo?.(1); return; }

  // Breite der fertigen Zahl reservieren, damit beim Hochzählen nichts daneben verrutscht
  const reserve = () => counters.forEach((c) => {
    const now = c.el.textContent;
    c.el.style.minWidth = "";
    c.el.textContent = c.final;
    c.el.style.minWidth = `${Math.ceil(c.el.offsetWidth)}px`;
    c.el.textContent = now;
  });
  reserve();
  document.fonts?.ready.then(reserve);

  items.forEach((item) => { item.section = item.el.closest(".story"); item.now = 0; item.shown = -1; });

  let running = false, last = 0;
  function frame(now) {
    const dt = fxClamp(now - last, 1, 100) / 16.67;
    last = now;
    const vh = window.innerHeight;
    let busy = false;
    items.forEach((item) => {
      const top = item.el.getBoundingClientRect().top;
      const inSection = top - item.section.getBoundingClientRect().top;
      // Fertig, spätestens wenn das Kapitel oben anliegt (dorthin springt auch das Menü)
      const end = fxClamp(inSection + 12, vh * 0.5, vh * 0.9);
      const goal = fxClamp((end + vh * item.range - top) / (vh * item.range), 0, 1);
      item.now += (goal - item.now) * (1 - Math.pow(0.84, dt));
      if (Math.abs(goal - item.now) < 0.002) item.now = goal;
      else busy = true;
      if (item.now !== item.shown) { item.shown = item.now; item.apply(item.now); }
    });
    if (busy) requestAnimationFrame(frame);
    else running = false;
  }
  function kick() {
    if (running) return;
    running = true;
    last = performance.now();
    requestAnimationFrame(frame);
  }
  window.addEventListener("scroll", kick, { passive: true });
  window.addEventListener("resize", kick);
  kick();
}

// Jede Tour ist ein Berg: Breite = Kilometer, Höhe = Höhenmeter (beides aus cycling-data.js).
// Der Verlauf der Hänge dazwischen ist gezeichnet, nicht gemessen.
function fillCyclingProfile(tours) {
  const box = document.getElementById("cycling-profile");
  if (!box || !tours.length) return;
  const W = 640, H = 130, base = H - 2, top = 34;
  const maxHm = Math.max(...tours.map((t) => t.elevationM), 1);
  const sumKm = tours.reduce((s, t) => s + t.distanceKm, 0) || 1;
  const pts = [], peaks = [];
  let x0 = 0;
  tours.forEach((tour, ti) => {
    const w = (tour.distanceKm / sumKm) * W;
    const h = Math.max(0.14, tour.elevationM / maxHm) * (base - top);
    const n = Math.max(8, Math.round(w / 7));
    let best = null;
    for (let i = ti ? 1 : 0; i <= n; i++) {
      const t = i / n;
      const hill = Math.pow(Math.sin(Math.PI * t), 0.75);
      const rough = 0.8 + 0.2 * Math.sin(t * 17 + ti * 2.1) * Math.cos(t * 7.3 + ti);
      const p = [x0 + t * w, base - h * hill * rough];
      pts.push(p);
      if (!best || p[1] < best[1]) best = p;
    }
    // Der höchste Punkt jedes Berges entspricht exakt den Höhenmetern der Tour
    const k = h / (base - best[1]);
    pts.slice(-(ti ? n : n + 1)).forEach((p) => { p[1] = base - (base - p[1]) * k; });
    peaks.push({ x: best[0], y: best[1], tour });
    x0 += w;
  });

  const line = pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join("");
  box.innerHTML = `
    <svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">
      <path class="cp-area" d="${line}L${W},${H}L0,${H}Z"/><path class="cp-line" d="${line}"/>
    </svg>
    <span class="cp-dot" aria-hidden="true"></span>
    ${peaks.map((p) => `<span class="cp-peak${p.x / W > 0.88 ? " cp-peak--edge" : ""}" style="left:${((p.x / W) * 100).toFixed(1)}%; top:${((p.y / H) * 100).toFixed(1)}%">${p.tour.elevationM.toLocaleString("de-DE")} Hm</span>`).join("")}`;
  box.setAttribute("role", "img");
  box.setAttribute("aria-label", `Höhenmeter je Tour: ${tours.map((t) => `${t.title} ${t.elevationM.toLocaleString("de-DE")}`).join(", ")}`);

  box.ridge = pts.map(([x, y]) => [x / W, y / H]); // darüber läuft der rote Faden
  const svg = box.querySelector("svg"), dot = box.querySelector(".cp-dot"), labels = [...box.querySelectorAll(".cp-peak")];
  box.drawTo = (p) => {
    const x = p * W;
    svg.style.clipPath = `inset(-6px ${((1 - p) * 100).toFixed(2)}% -6px 0)`;
    let i = pts.findIndex((q) => q[0] >= x);
    if (i < 1) i = i === 0 ? 1 : pts.length - 1;
    const [a, b] = [pts[i - 1], pts[i]];
    const y = a[1] + (b[1] - a[1]) * fxClamp((x - a[0]) / (b[0] - a[0] || 1), 0, 1);
    dot.style.left = `${(p * 100).toFixed(2)}%`;
    dot.style.top = `${((y / H) * 100).toFixed(2)}%`;
    dot.style.opacity = p > 0.01 && p < 0.995 ? "1" : "0";
    labels.forEach((el, li) => el.classList.toggle("is-on", x >= peaks[li].x - 1));
  };
}

// ---------- 3. Projektkarten: kippen zur Maus, Vorschau fährt durch die Website ----------

function setupProjectCards() {
  const cards = [...document.querySelectorAll(".project-card")].map((card) => ({
    card, shot: card.querySelector(".project-shot"), img: card.querySelector("img"),
  }));
  if (prefersReducedMotion || !cards.length) return;
  const travelOf = (c) => Math.max(0, c.img.offsetHeight - c.shot.clientHeight);
  const hasMouse = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  cards.forEach((c) => {
    const roll = () => {
      const travel = travelOf(c);
      c.card.style.setProperty("--travel", `${-travel}px`);
      c.card.style.setProperty("--roll", `${fxClamp(travel / 130, 1.2, 8).toFixed(1)}s`);
    };
    c.card.addEventListener("focus", roll);
    if (!hasMouse) return;
    c.card.addEventListener("pointerenter", roll);
    c.card.addEventListener("pointermove", (e) => {
      const r = c.card.getBoundingClientRect();
      const px = fxClamp((e.clientX - r.left) / r.width, 0, 1), py = fxClamp((e.clientY - r.top) / r.height, 0, 1);
      c.card.style.setProperty("--ry", `${((px - 0.5) * 13).toFixed(1)}deg`);
      c.card.style.setProperty("--rx", `${((0.5 - py) * 10).toFixed(1)}deg`);
      c.card.style.setProperty("--mx", `${(px * 100).toFixed(0)}%`);
      c.card.style.setProperty("--my", `${(py * 100).toFixed(0)}%`);
    });
    c.card.addEventListener("pointerleave", () => { c.card.style.setProperty("--rx", "0deg"); c.card.style.setProperty("--ry", "0deg"); });
  });

  // Ohne Maus übernimmt das Scrollen: Die Vorschau wandert, während die Karte durchs Bild zieht
  if (hasMouse) return;
  let ticking = false;
  const update = () => {
    ticking = false;
    const vh = window.innerHeight;
    cards.forEach((c) => {
      const r = c.shot.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      const p = fxClamp((vh * 0.72 - r.top) / (vh * 0.6), 0, 1);
      c.img.style.transform = `translateY(${(-p * Math.min(travelOf(c), r.height * 2)).toFixed(1)}px)`;
    });
  };
  window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  update();
}

// ---------- 4. Name: setzt sich aus Partikeln zusammen, Buchstaben weichen der Maus aus ----------

function setupHeroName() {
  const hero = document.getElementById("hero");
  const h1 = hero?.querySelector("h1");
  if (!h1 || prefersReducedMotion) return;

  h1.setAttribute("aria-label", h1.textContent.trim());
  h1.querySelectorAll(".hero-word").forEach((word) => {
    word.setAttribute("aria-hidden", "true");
    word.innerHTML = [...word.textContent].map((ch) => `<span class="hero-letter">${ch}</span>`).join("");
  });
  const letters = [...h1.querySelectorAll(".hero-letter")].map((el) => ({ el, x: 0, y: 0, vx: 0, vy: 0 }));

  formHeroName(hero, h1, letters);
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) dodgePointer(hero, letters);
}

function formHeroName(hero, h1, letters) {
  // Nur beim normalen Einstieg ganz oben, nicht beim Zurückkommen mitten auf die Seite
  if (window.scrollY > window.innerHeight * 0.3 || (location.hash && location.hash !== "#hero")) return;
  h1.classList.add("is-forming");
  let canvas = null, done = false;
  const finish = () => {
    if (done) return;
    done = true;
    h1.classList.remove("is-forming");
    h1.classList.add("is-formed");
    window.dispatchEvent(new Event("hero-formed"));
    if (canvas) {
      canvas.style.opacity = "0";
      setTimeout(() => canvas.remove(), 500);
    }
  };
  setTimeout(finish, 4500); // Sicherheitsnetz: Der Name erscheint in jedem Fall

  const fontReady = document.fonts ? document.fonts.load('600 80px "Fraunces"', "Justin Priem").catch(() => {}) : Promise.resolve();
  Promise.race([fontReady, new Promise((r) => setTimeout(r, 1200))]).then(() => requestAnimationFrame(start));

  function start() {
    if (done) return;
    const W = hero.clientWidth, H = hero.clientHeight;
    const cs = getComputedStyle(h1);
    const px = parseFloat(cs.fontSize);

    // Position über das Layout statt getBoundingClientRect: unabhängig von der Einblend-Bewegung
    const place = (el) => {
      let x = 0, y = 0;
      for (let n = el; n && n !== hero; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop; }
      return [x, y];
    };
    const mask = document.createElement("canvas");
    mask.width = W; mask.height = H;
    const m = mask.getContext("2d", { willReadFrequently: true });
    m.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    letters.forEach(({ el }) => {
      const [x, y] = place(el);
      const f = m.measureText(el.textContent);
      m.fillText(el.textContent, x, y + (el.offsetHeight - f.fontBoundingBoxAscent - f.fontBoundingBoxDescent) / 2 + f.fontBoundingBoxAscent);
    });
    const [hx, hy] = place(h1);
    const area = [Math.max(0, hx - 10), Math.max(0, hy - 20), Math.min(W, h1.offsetWidth + 20), h1.offsetHeight + 40].map(Math.round);
    const data = m.getImageData(...area).data;

    const step = px > 60 ? 3 : 2;
    const colors = [[51, 231, 255], [194, 100, 255], [255, 62, 165]], end = [236, 234, 227];
    const dots = [];
    for (let y = 0; y < area[3]; y += step) {
      for (let x = 0; x < area[2]; x += step) {
        if (data[(y * area[2] + x) * 4 + 3] < 128) continue;
        const tx = area[0] + x, ty = area[1] + y;
        dots.push({ tx, ty, sx: Math.random() * W, sy: Math.random() * H, wait: Math.random() * 0.3 + (tx / W) * 0.15, bend: fxRand(-90, 90), c: fxPick(colors) });
      }
    }
    if (!dots.length) return finish();

    canvas = document.createElement("canvas");
    canvas.className = "hero-forming";
    canvas.setAttribute("aria-hidden", "true");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr; canvas.height = H * dpr;
    hero.appendChild(canvas);
    const ctx = canvas.getContext("2d");
    ctx.scale(dpr, dpr);

    const t0 = performance.now(), FLY = 1.25;
    const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    (function draw(now) {
      if (!canvas.isConnected) return;
      const t = Math.max(0, now - t0) / 1000;
      ctx.clearRect(0, 0, W, H);
      for (const d of dots) {
        const p = fxClamp((t - d.wait) / FLY, 0, 1), e = ease(p), arc = Math.sin(e * Math.PI) * d.bend;
        const mix = fxClamp((p - 0.55) / 0.45, 0, 1);
        const c = d.c.map((v, i) => Math.round(v + (end[i] - v) * mix));
        ctx.globalAlpha = fxClamp(t * 3, 0, 1) * (0.45 + 0.55 * e);
        ctx.fillStyle = `rgb(${c[0]},${c[1]},${c[2]})`;
        const s = 1.4 + (step - 1.2) * e;
        ctx.fillRect(d.sx + (d.tx - d.sx) * e + arc, d.sy + (d.ty - d.sy) * e - arc * 0.5, s, s);
      }
      if (t > FLY + 0.45) finish();
      requestAnimationFrame(draw);
    })(t0);
  }
}

function dodgePointer(hero, letters) {
  const RADIUS = 130, PUSH = 20;
  const mouse = { x: -9999, y: -9999 };
  let running = false, last = 0;

  function frame(now) {
    const dt = fxClamp(now - last, 1, 40) / 16.67;
    last = now;
    let busy = false;
    const rects = letters.map((l) => l.el.getBoundingClientRect()); // erst lesen, dann schreiben
    letters.forEach((l, i) => {
      const cx = rects[i].left + rects[i].width / 2 - l.x, cy = rects[i].top + rects[i].height / 2 - l.y;
      const dx = cx - mouse.x, dy = cy - mouse.y, d = Math.hypot(dx, dy) || 1;
      const force = d < RADIUS ? Math.pow(1 - d / RADIUS, 1.4) * PUSH : 0;
      l.vx = (l.vx + ((dx / d) * force - l.x) * 0.12 * dt) * Math.pow(0.76, dt);
      l.vy = (l.vy + ((dy / d) * force - l.y) * 0.12 * dt) * Math.pow(0.76, dt);
      l.x += l.vx * dt;
      l.y += l.vy * dt;
      // Am Umkehrpunkt der Feder ist die Geschwindigkeit kurz null: deshalb auch den Weg prüfen
      if (force || Math.abs(l.vx) + Math.abs(l.vy) + Math.abs(l.x) + Math.abs(l.y) > 0.05) busy = true;
      else l.x = l.y = l.vx = l.vy = 0;
      l.el.style.translate = `${l.x.toFixed(2)}px ${l.y.toFixed(2)}px`;
    });
    if (busy) requestAnimationFrame(frame);
    else running = false;
  }
  function kick() {
    if (running) return;
    running = true;
    last = performance.now();
    requestAnimationFrame(frame);
  }
  hero.addEventListener("pointermove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; kick(); }, { passive: true });
  hero.addEventListener("pointerleave", () => { mouse.x = mouse.y = -9999; kick(); });
}
