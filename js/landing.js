// ---------- Teaser-Inhalte aus den echten Daten-Dateien ----------

function statBlock(value, label) {
  // data-count = Zielwert für die Zähl-Animation, angezeigter Text kommt erst beim Reveal
  return `<div><span class="value" data-count="${value}">0</span><span class="label">${label}</span></div>`;
}

function fillGamingTeaser(GAMES) {
  const totalHours = GAMES.reduce((s, g) => s + g.hours, 0);
  document.getElementById("gaming-stats").innerHTML =
    statBlock(GAMES.length, "Spiele") + statBlock(totalHours, "Stunden");

  const top = [...GAMES].sort((a, b) => b.hours - a.hours).slice(0, 4);
  document.getElementById("gaming-chips").innerHTML = top
    .map(
      (g) => `
      <span class="chip" style="--accent:${g.accent}">
        <span class="chip-dot"></span>${g.title}
        <span class="chip-value">${g.hours.toLocaleString("de-DE")}h</span>
      </span>`
    )
    .join("");
}

function fillCyclingTeaser(TOURS) {
  const totalKm = TOURS.reduce((s, t) => s + t.distanceKm, 0);
  const totalHm = TOURS.reduce((s, t) => s + t.elevationM, 0);
  document.getElementById("cycling-stats").innerHTML =
    statBlock(TOURS.length, "Touren") +
    statBlock(totalKm, "Kilometer") +
    statBlock(totalHm, "Höhenmeter");

  document.getElementById("cycling-chips").innerHTML = TOURS.slice(0, 4)
    .map(
      (t) => `
      <span class="chip">
        ${t.title}
        <span class="chip-value">${t.distanceKm.toLocaleString("de-DE")} km</span>
      </span>`
    )
    .join("");
}

function fillProjectsTeaser(PROJECTS) {
  document.getElementById("projects-stats").innerHTML = statBlock(PROJECTS.length, "Live-Projekte");

  document.getElementById("projects-grid").innerHTML = PROJECTS.map((p, i) => {
    const host = new URL(p.url).host;
    // thum.io rendert synchron beim ersten Aufruf (kein "generating"-Platzhalter
    // wie bei mshots), danach cacht der Dienst das Bild selbst.
    const shotSrc = `https://image.thum.io/get/width/700/crop/460/noanimate/${p.url}`;
    return `
      <a class="project-card" style="--i:${i}" href="${p.url}" target="_blank" rel="noopener noreferrer" aria-label="${p.name} öffnen (neuer Tab)">
        <span class="project-chrome" aria-hidden="true">
          <span class="project-dots"><span></span><span></span><span></span></span>
          <span class="project-url">${host}</span>
        </span>
        <span class="project-shot">
          <img src="${shotSrc}" alt="Vorschau von ${p.name}" loading="lazy" onerror="this.style.display='none'">
        </span>
        <span class="project-meta">
          <span class="project-name">${p.name}</span>
          <span class="project-tag">${p.tag}</span>
        </span>
        <span class="project-visit" aria-hidden="true">Website öffnen <i>→</i></span>
      </a>`;
  }).join("");
}

function fillMinecraftTeaser() {
  const stats = document.getElementById("minecraft-stats");
  if (!stats) return;
  // Die Daten kommen aus minecraft/map-info.js (vom Render-Skript geschrieben) und
  // js/minecraft-builds-data.js; fehlt eine der Dateien, entfällt einfach die Kennzahl.
  const chunks = window.MC_MAP_INFO && window.MC_MAP_INFO.chunks;
  const builds = Array.isArray(window.MC_BUILDS) ? window.MC_BUILDS.length : 0;
  let html = "";
  if (chunks) html += statBlock(chunks, "Chunks erkundet");
  if (builds) html += statBlock(builds, builds === 1 ? "Bauanleitung" : "Bauanleitungen");
  stats.innerHTML = html;
}

function fillRayaTeaser(RAYA_PHOTOS) {
  document.getElementById("raya-stats").innerHTML = statBlock(RAYA_PHOTOS.length, "Fotos");

  // Immer die 3 Fotos mit dem aktuellsten Datum
  const latest = [...RAYA_PHOTOS].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);
  document.getElementById("raya-preview").innerHTML = latest
    .map((photo) =>
      photo.src
        ? `
      <div class="preview-tile" aria-hidden="true">
        ${rayaThumbImg(photo.src, "")}
      </div>`
        : `
      <div class="preview-tile" aria-hidden="true">
        <svg viewBox="0 0 48 48" fill="none"><circle cx="24" cy="30" r="10" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="14" r="5" stroke="currentColor" stroke-width="2"/><circle cx="24" cy="9" r="5" stroke="currentColor" stroke-width="2"/><circle cx="36" cy="14" r="5" stroke="currentColor" stroke-width="2"/></svg>
      </div>`
    )
    .join("");
}

// ---------- Zähl-Animation für Kennzahlen ----------

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function animateCount(el) {
  const target = Number(el.dataset.count);
  if (Number.isNaN(target) || el.dataset.counted) return;
  el.dataset.counted = "true";

  if (prefersReducedMotion) {
    el.textContent = target.toLocaleString("de-DE");
    return;
  }

  const duration = 1100;
  const start = performance.now();
  const easeOutExpo = (t) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));

  function tick(now) {
    const progress = Math.min((now - start) / duration, 1);
    const value = Math.round(target * easeOutExpo(progress));
    el.textContent = value.toLocaleString("de-DE");
    if (progress < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

// ---------- Partikelfeld je Sektion ----------
// Nur in #hero, #gaming und #unbesiegbar (Nutzerentscheidung) — jede Instanz liegt IN
// ihrer Sektion (position: absolute, siehe .section-particles) und scrollt dadurch mit
// der Seite mit, statt als Bildschirm-Overlay stehen zu bleiben.

const SECTION_PARTICLE_CONFIG = [
  { id: "hero-particles-canvas", colors: ["#33E7FF", "#C264FF", "#ff3ea5"] },
  { id: "gaming-particles-canvas", colors: ["#33E7FF", "#C264FF", "#ff3ea5"] },
  { id: "unbesiegbar-particles-canvas", colors: ["#ffc94a", "#ff3ea5", "#fff8ec"] },
  // Finale: alle Kapitelfarben zusammen
  { id: "finale-particles-canvas", colors: ["#33E7FF", "#FFFF55", "#4FC9B0", "#D45A22", "#C98572", "#ffc94a"] },
];

function setupSectionParticles() {
  if (typeof createParticleField !== "function") return;
  SECTION_PARTICLE_CONFIG.forEach(({ id, colors }) => {
    const container = document.getElementById(id);
    if (!container) return;
    createParticleField(container, { colors, interactive: true });
  });
}

// ---------- Side-Nav-"Walze": Kapitel liegen auf einer gedachten liegenden Walze ----------
// Jeder Link bekommt anhand seines Index-Abstands zum aktiven Kapitel eine Position
// entlang eines Kreisbogens (Sinus für die Höhe, Kosinus für Skalierung/Blässe/Rückzug
// nach links) verpasst — reines 2D-Trigonometrie-Layout statt echtem 3D-Transform,
// damit der Text lesbar bleibt statt perspektivisch verzerrt zu werden. Winkel-Schritt
// bewusst klein gehalten (statt vorher 30°), damit bei 7 Kapiteln auch der am
// weitesten entfernte Eintrag (±6 Schritte) noch eine positive Skalierung/Deckkraft
// behält — so bleiben ALLE Punkte sichtbar und klickbar, man kann also z.B. von
// "Unbesiegbar" direkt zurück zu "Start" springen statt sich durchscrollen zu müssen.
const SIDE_WHEEL_ORDER = ["hero", "gaming", "minecraft", "projects", "cycling", "raya", "unbesiegbar", "finale"];
const SIDE_WHEEL_ANGLE_STEP = 10; // Grad pro Kapitel-Abstand (8 Kapitel: ±7 Schritte bleiben < 90°)
const SIDE_WHEEL_RADIUS = 205; // px, steuert den vertikalen Abstand der Einträge

function updateSideWheel(theme) {
  const sideLinks = document.querySelectorAll(".side-nav a");
  if (!sideLinks.length) return;
  const activeIndex = SIDE_WHEEL_ORDER.indexOf(theme);

  sideLinks.forEach((link) => {
    const index = SIDE_WHEEL_ORDER.indexOf(link.dataset.section);
    const d = index - activeIndex;
    const angleRad = (d * SIDE_WHEEL_ANGLE_STEP * Math.PI) / 180;
    const y = Math.sin(angleRad) * SIDE_WHEEL_RADIUS;
    const scale = Math.cos(angleRad);
    // Zurückweichen nach links, je kleiner (=weiter weg auf der Walze) ein Eintrag wird
    const x = (1 - Math.max(scale, 0)) * -34;
    // Mindest-Deckkraft, damit auch die äußersten Einträge klar lesbar/klickbar bleiben
    const opacity = Math.max(0.45, scale);

    // Gestauchte Skalierung: auch die äußersten Einträge bleiben lesbar
    link.style.transform = `translate(${x.toFixed(1)}px, calc(-50% + ${y.toFixed(1)}px)) scale(${(0.6 + 0.4 * Math.max(scale, 0)).toFixed(3)})`;
    link.style.opacity = opacity.toFixed(2);
    link.style.zIndex = String(100 - Math.abs(d));
    link.style.pointerEvents = "auto";
    link.classList.toggle("is-active", d === 0);
    link.setAttribute("aria-current", d === 0 ? "true" : "false");
  });
}

// ---------- Scroll-Story: Reveal, Zähler, Quicknav-Theme ----------

function setupScrollStory() {
  const nav = document.getElementById("quicknav");
  const sideNav = document.getElementById("side-nav");
  const sections = document.querySelectorAll(".story");
  const navLinks = document.querySelectorAll(".qn-links a");

  const themeObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const theme = entry.target.dataset.theme;
        nav.dataset.theme = theme;
        if (sideNav) sideNav.dataset.theme = theme;
        navLinks.forEach((link) =>
          link.classList.toggle("is-active", link.dataset.section === theme)
        );
        updateSideWheel(theme);
        onChapterChange(theme);
      });
    },
    // Löst aus, sobald die Sektion die Viewport-Mitte kreuzt — funktioniert unabhängig
    // von der Sektionshöhe (wichtig für die Projekte-Sektion, die auf schmalen
    // Bildschirmen durch die einspaltige Kartenliste deutlich höher als 100svh wird
    // und mit einem flächenbasierten Schwellwert wie 0.55 nie "sichtbar genug" wäre).
    { threshold: 0, rootMargin: "-45% 0px -45% 0px" }
  );
  sections.forEach((section) => themeObserver.observe(section));

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const inner = entry.target;
        inner.classList.add("is-visible");
        inner.closest(".story")?.classList.add("is-visible");
        inner.querySelectorAll("[data-count]").forEach(animateCount);
        revealObserver.unobserve(inner);
      });
    },
    // threshold 0 + rootMargin statt eines Flächen-Schwellwerts: löst zuverlässig aus,
    // sobald der obere Teil des Elements in Sicht kommt — auch bei sehr hohen
    // .story-inner-Elementen (z.B. die Projekte-Karten-Liste einspaltig auf Mobile),
    // die mit einem Flächen-Schwellwert wie 0.3 nie ausreichend sichtbar wären.
    { threshold: 0, rootMargin: "0px 0px -15% 0px" }
  );
  document.querySelectorAll(".story-inner").forEach((inner) => revealObserver.observe(inner));
}

// ---------- Handy-Menü ----------

function setupMobileMenu() {
  const nav = document.getElementById("quicknav");
  const toggle = document.getElementById("qn-toggle");
  const panel = document.getElementById("qn-links");
  if (!nav || !toggle || !panel) return;
  const label = toggle.querySelector(".qn-toggle-label");

  function setOpen(open) {
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    label.textContent = open ? "Schließen" : "Menü";
    document.documentElement.classList.toggle("menu-open", open);
  }

  toggle.addEventListener("click", () => setOpen(!nav.classList.contains("is-open")));
  // Klick auf einen Eintrag oder das Logo schließt das Menü (Capture: vor dem Anker-Scrollen)
  nav.addEventListener("click", (e) => { if (e.target.closest("a")) setOpen(false); }, true);
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || !nav.classList.contains("is-open")) return;
    setOpen(false);
    toggle.focus();
  });
  // Tab-Taste bleibt im Menü: nach dem letzten Eintrag wieder zum Knopf
  panel.addEventListener("keydown", (e) => {
    if (e.key !== "Tab" || e.shiftKey || !nav.classList.contains("is-open")) return;
    const links = panel.querySelectorAll("a");
    if (document.activeElement === links[links.length - 1]) { e.preventDefault(); toggle.focus(); }
  });
  // Beim Drehen/Vergrößern oder nach „Zurück“ nicht offen hängen bleiben
  window.matchMedia("(min-width: 761px)").addEventListener("change", (e) => { if (e.matches) setOpen(false); });
  window.addEventListener("pageshow", () => setOpen(false));
}

// ---------- Scroll-Fortschritt in der Quicknav ----------

function setupProgressBar() {
  const nav = document.getElementById("quicknav");
  let ticking = false;

  function update() {
    const doc = document.documentElement;
    const scrolled = doc.scrollTop;
    const max = doc.scrollHeight - doc.clientHeight;
    const pct = max > 0 ? (scrolled / max) * 100 : 0;
    nav.style.setProperty("--progress", pct + "%");
    ticking = false;
  }

  update();
  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        requestAnimationFrame(update);
        ticking = true;
      }
    },
    { passive: true }
  );
}

// ---------- Dezenter Parallax-Effekt auf den Kapitel-Hintergründen ----------

function setupParallax() {
  if (prefersReducedMotion) return;

  // Hero-Hintergrund hat seine eigene CSS-Animation (glow-shift) — hier ausgenommen,
  // sonst würde die Animation den per JS gesetzten transform-Wert jeden Frame überschreiben.
  const layers = Array.from(document.querySelectorAll(".story:not(.story-hero) .story-bg"));
  if (!layers.length) return;

  let ticking = false;

  function update() {
    const viewportH = window.innerHeight;
    layers.forEach((layer) => {
      const rect = layer.parentElement.getBoundingClientRect();
      // 0 = Sektion mittig im Viewport; negativ/positiv je nach Scrollrichtung
      const center = rect.top + rect.height / 2 - viewportH / 2;
      const offset = center * -0.08;
      layer.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
    });
    ticking = false;
  }

  update();
  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        requestAnimationFrame(update);
        ticking = true;
      }
    },
    { passive: true }
  );
  window.addEventListener("resize", update);
}

const hasFineCursor = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

// ---------- Magnetischer CTA-Button: zieht sich leicht zum Cursor ----------

function setupMagnetic(selector, strength, maxOffset) {
  if (prefersReducedMotion || !hasFineCursor) return;

  document.body.addEventListener("mouseover", (e) => {
    const el = e.target.closest(selector);
    if (!el || el.dataset.magnetBound) return;
    el.dataset.magnetBound = "true";

    el.addEventListener("mousemove", (ev) => {
      const rect = el.getBoundingClientRect();
      const relX = ev.clientX - (rect.left + rect.width / 2);
      const relY = ev.clientY - (rect.top + rect.height / 2);
      const x = Math.max(-maxOffset, Math.min(maxOffset, relX * strength));
      const y = Math.max(-maxOffset, Math.min(maxOffset, relY * strength));
      el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    });
    el.addEventListener("mouseleave", () => {
      el.style.transform = "";
    });
  });
}

// ---------- Themen-Spur: die Maus hinterlässt in jedem Kapitel ein passendes Symbol ----------

const TRAIL_ICONS = {
  hero: "✨",
  gaming: "⚡",
  minecraft: "⛏️",
  projects: "🔗",
  cycling: "🚲",
  raya: "🐾",
  unbesiegbar: "👑",
  finale: "✨",
};

function setupCursorTrails() {
  if (prefersReducedMotion || !hasFineCursor) return;

  Object.entries(TRAIL_ICONS).forEach(([sectionId, icon]) => {
    const section = document.getElementById(sectionId);
    if (!section) return;

    let lastSpawn = 0;
    let flip = 1;

    section.addEventListener(
      "mousemove",
      (e) => {
        const now = performance.now();
        if (now - lastSpawn < 150) return;
        lastSpawn = now;
        flip *= -1;

        const rect = section.getBoundingClientRect();
        const mark = document.createElement("span");
        mark.className = "cursor-trail-mark";
        mark.textContent = icon;
        mark.style.left = `${e.clientX - rect.left}px`;
        mark.style.top = `${e.clientY - rect.top}px`;
        mark.style.setProperty("--flip", flip);
        mark.style.setProperty("--rot", `${(Math.random() * 20 - 10).toFixed(1)}deg`);
        section.appendChild(mark);
        mark.addEventListener("animationend", () => mark.remove());
      },
      { passive: true }
    );
  });
}


// ---------- Ein großes Ganzes: roter Faden, Tempo-Effekte, Finale, weiches Scrollen ----------

const THREAD_ICONS = {
  hero: "✨", gaming: "🎮", minecraft: "⛏️", projects: "💻",
  cycling: "🚲", raya: "🐾", unbesiegbar: "👑", finale: "✨",
};

// Wird vom Kapitel-Observer aufgerufen: Farbe des Fadens + Symbol des Begleiters wechseln.
function onChapterChange(theme) {
  document.body.dataset.theme = theme;
  const traveler = document.getElementById("thread-traveler");
  const icon = THREAD_ICONS[theme];
  if (traveler && icon && traveler.dataset.icon !== icon) {
    traveler.dataset.icon = icon;
    swapTravelerIcon(traveler);
  }
}

// Weiches Trägheits-Scrolling (Lenis, dieselbe Bibliothek wie auf der Visuals-Seite).
// Fehlt die Bibliothek (offline/blockiert), bleibt das normale Scrollen.
function setupSmoothScroll() {
  if (prefersReducedMotion || typeof Lenis === "undefined") return;
  const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
  const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
  requestAnimationFrame(raf);

  // Anker-Links (#gaming, #hero …) über Lenis scrollen, damit es zur Trägheit passt
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.getAttribute("href").length < 2) return;
    const target = document.querySelector(a.getAttribute("href"));
    if (!target) return;
    e.preventDefault();
    lenis.scrollTo(target, { duration: 1.5 });
  });
}

// Altes Symbol schrumpft an Ort und Stelle, das neue wächst dort heraus. Beim schnellen
// Durchscrollen läuft nur ein Wechsel, er übernimmt am Umschaltpunkt das neueste Symbol.
function swapTravelerIcon(el) {
  if (prefersReducedMotion || !el.animate) { el.textContent = el.dataset.icon; return; }
  if (el.dataset.swapping) return;
  el.dataset.swapping = "1";
  const out = el.animate([{ scale: 1 }, { scale: 0 }], { duration: 130, easing: "ease-in", fill: "forwards" });
  out.onfinish = () => {
    el.textContent = el.dataset.icon;
    delete el.dataset.swapping;
    el.animate([{ scale: 0 }, { scale: 1 }], { duration: 320, easing: "cubic-bezier(.34,1.56,.64,1)" });
    out.cancel();
  };
}

function setupFlow() {
  const main = document.getElementById("story-main");
  const thread = document.getElementById("thread");
  if (!main || !thread) return;

  const sections = Array.from(main.querySelectorAll(".story"));
  const finale = document.getElementById("finale");
  const stage = document.getElementById("finale-stage");
  const trackSvg = thread.querySelector(".thread-track");
  const fillSvg = thread.querySelector(".thread-fill");
  const traveler = document.getElementById("thread-traveler");
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const gauss = (d, sigma) => Math.exp(-(d * d) / (sigma * sigma));

  // ----- Finale: ohne Bewegung direkt im verschmolzenen Zustand zeigen -----
  if (prefersReducedMotion && finale) {
    finale.style.setProperty("--m", "1");
    finale.classList.add("is-merged");
  }

  // ----- Pfad des Fadens -----
  let W = 0, H = 0, baseX = 0, amp = 0, yStart = 0, yEnd = 0, bumps = [];

  function xAt(y) {
    let x = baseX + Math.sin(y / 260) * amp;
    const cx = W / 2;
    for (const b of bumps) {
      let w;
      if (b.mode === "start") w = y <= b.c ? 1 : gauss(y - b.c, b.s);
      else if (b.mode === "end") w = y >= b.c ? 1 : gauss(y - b.c, b.s);
      else w = gauss(y - b.c, b.s);
      x += (cx - x) * w;
    }
    return x;
  }

  function build() {
    W = main.clientWidth;
    H = main.offsetHeight;
    const small = W < 640;
    baseX = W - (small ? 16 : clamp(W * 0.035, 30, 64));
    amp = small ? 3 : 20;

    const tops = sections.map((sec) => sec.offsetTop);
    bumps = [];
    for (let i = 1; i < sections.length - 1; i++) {
      bumps.push({ c: tops[i] + 70, s: 85, mode: i === 1 ? "start" : "mid" });
    }
    yStart = (tops[1] || 600) - 130;
    if (finale && stage) {
      // Der Faden endet am oberen Rand des Monogramm-Rings (Radius ca. 74px)
      yEnd = finale.offsetTop + stage.offsetTop + stage.offsetHeight / 2 - 76;
      bumps.push({ c: yEnd - 230, s: 150, mode: "end" });
    } else {
      yEnd = H - 200;
    }

    let d = "";
    for (let y = yStart; y <= yEnd; y += 8) {
      d += (d ? "L" : "M") + xAt(y).toFixed(1) + "," + y + " ";
    }
    [trackSvg, fillSvg].forEach((svg) => {
      svg.setAttribute("width", W);
      svg.setAttribute("height", H);
      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      svg.querySelector("path").setAttribute("d", d);
    });
    thread.classList.add("is-ready");
    kick();
  }

  // ----- Pro Frame: Faden, Tempo, Kapitel-Fortschritt, Finale -----
  let lastY = window.scrollY, lastT = 0, vel = 0, running = false, idle = 0;

  function frame(now) {
    const vh = window.innerHeight;
    const y = window.scrollY;
    const dy = y - lastY;
    lastY = y;

    // Geschwindigkeit in px pro 1/60 s, damit der Effekt auf 60- und 165-Hz-Bildschirmen
    // gleich stark ist; weich geglättet und auf -1 … 1 normiert
    const dt = clamp(now - lastT, 1, 100) / 16.67;
    lastT = now;
    vel += (clamp(dy / dt, -120, 120) - vel) * (1 - Math.pow(0.82, dt));
    if (!prefersReducedMotion) {
      const n = clamp(vel / 45, -1, 1);
      main.style.setProperty("--vel", n.toFixed(3));
      main.style.setProperty("--vel-abs", Math.abs(n).toFixed(3));
    }

    // Position jedes sichtbaren Kapitels im Viewport (-1 oben … 1 unten) für den Tiefen-Parallax
    if (!prefersReducedMotion) {
      sections.forEach((sec) => {
        const r = sec.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        const sp = clamp((r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2), -1, 1);
        sec.style.setProperty("--sp", sp.toFixed(3));
      });
    }

    // Roter Faden: bis zur Bildschirmmitte gezeichnet, Begleiter sitzt an der Spitze
    if (W && !prefersReducedMotion) {
      const yDoc = y + vh * 0.55;
      const ty = clamp(yDoc, yStart, yEnd);
      const x = xAt(ty);
      const tilt = clamp((xAt(ty + 6) - xAt(ty - 6)) * 0.35, -18, 18);
      // Als translate/rotate statt transform: sonst skaliert der Symbolwechsel (scale)
      // die Position mit und das Symbol fliegt vom Bildschirmrand herein.
      traveler.style.translate = `calc(${x.toFixed(1)}px - 50%) calc(${ty.toFixed(1)}px - 50%)`;
      traveler.style.rotate = `${tilt.toFixed(1)}deg`;
      traveler.style.opacity = yDoc < yStart - 120 || yDoc >= yEnd ? "0" : "1";
      fillSvg.style.clipPath = `inset(0 0 ${Math.max(0, H - ty).toFixed(0)}px 0)`;
    }

    // Finale: Kapitel-Symbole fliegen zusammen und verschmelzen zum Monogramm
    if (finale && stage && !prefersReducedMotion) {
      const r = stage.getBoundingClientRect();
      const c = r.top + r.height / 2;
      let m = clamp((vh * 0.95 - c) / (vh * 0.45), 0, 1);
      m = m * m * (3 - 2 * m);
      finale.style.setProperty("--m", m.toFixed(3));
      if (m >= 0.98) finale.classList.add("is-merged");
      else if (m < 0.9) finale.classList.remove("is-merged");
    }

    // Schleife nur laufen lassen, solange sich etwas bewegt
    idle = Math.abs(dy) < 0.05 && Math.abs(vel) < 0.05 ? idle + 1 : 0;
    if (idle > 12) { running = false; return; }
    requestAnimationFrame(frame);
  }

  function kick() {
    if (running) return;
    running = true;
    idle = 0;
    lastT = performance.now();
    requestAnimationFrame(frame);
  }

  window.addEventListener("scroll", kick, { passive: true });
  window.addEventListener("resize", () => { build(); kick(); });
  // Bilder/Schriften verändern die Seitenhöhe nachträglich -> Pfad neu berechnen
  if (typeof ResizeObserver === "function") {
    let lastH = main.offsetHeight;
    new ResizeObserver(() => {
      if (Math.abs(main.offsetHeight - lastH) > 4) { lastH = main.offsetHeight; build(); }
    }).observe(main);
  }
  build();
  kick();
}

document.addEventListener("DOMContentLoaded", () => {
  fillGamingTeaser(GAMES);
  fillMinecraftTeaser();
  fillProjectsTeaser(PROJECTS);
  fillCyclingTeaser(TOURS);
  fillRayaTeaser(RAYA_PHOTOS);
  setupSectionParticles();
  setupScrollStory();
  setupMobileMenu();
  setupProgressBar();
  setupParallax();
  setupMagnetic(".story-cta", 0.25, 8);
  setupCursorTrails();
  setupSmoothScroll();
  setupFlow();
});
