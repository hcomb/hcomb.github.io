(() => {
  const root = document.documentElement;
  const themeButtons = document.querySelectorAll("[data-theme-choice]");
  const themeMedia = window.matchMedia("(prefers-color-scheme: dark)");
  const readSetting = (key) => { try { return localStorage.getItem(key); } catch (_) { return null; } };
  const writeSetting = (key, value) => { try { localStorage.setItem(key, value); } catch (_) {} };
  const savedTheme = readSetting("hcomb-theme");
  let themeMode = ["light", "dark", "auto"].includes(savedTheme) ? savedTheme : "auto";

  function applyTheme() {
    const resolved = themeMode === "auto" ? (themeMedia.matches ? "dark" : "light") : themeMode;
    root.dataset.theme = resolved;
    root.style.colorScheme = resolved;
    themeButtons.forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.themeChoice === themeMode));
    });
  }

  themeButtons.forEach((button) => button.addEventListener("click", () => {
    themeMode = button.dataset.themeChoice;
    writeSetting("hcomb-theme", themeMode);
    applyTheme();
  }));
  themeMedia.addEventListener?.("change", () => {
    if (themeMode === "auto") applyTheme();
  });
  applyTheme();

  const buttons = document.querySelectorAll("[data-language-toggle]");
  const saved = readSetting("hcomb-language");
  const initial = root.lang === "en" ? "en" : "uk";

  function setLanguage(language) {
    root.lang = language;
    document.querySelectorAll("[data-uk][data-en]").forEach((node) => {
      node.textContent = node.dataset[language];
    });
    buttons.forEach((button) => {
      button.textContent = language === "uk" ? "EN" : "UA";
      button.setAttribute("aria-label", language === "uk" ? "Switch to English" : "Перемкнути українською");
    });
    writeSetting("hcomb-language", language);
  }

  buttons.forEach((button) => button.addEventListener("click", () => setLanguage(root.lang === "uk" ? "en" : "uk")));
  document.querySelectorAll("[data-menu-toggle]").forEach((button) => {
    button.addEventListener("click", () => document.querySelector("[data-site-nav]")?.classList.toggle("open"));
  });
  document.querySelectorAll("[data-site-nav] a").forEach((link) => {
    link.addEventListener("click", () => document.querySelector("[data-site-nav]")?.classList.remove("open"));
  });
  document.querySelectorAll("[data-year]").forEach((node) => node.textContent = new Date().getFullYear());
  setLanguage(initial);

  // Animated 3D honeycomb core: extruded hexagonal cells rotate gently in perspective.
  const canvas = document.querySelector("[data-honeycomb-canvas]");
  if (!canvas) return;
  const ctx = canvas.getContext("2d", { alpha: true });
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const coarsePointer = window.matchMedia("(pointer: coarse)").matches;
  let width = 1, height = 1, dpr = 1, raf = 0, last = 0;
  let pointer = { x: 0, y: 0, active: false };
  const cols = 8, rows = 7, radius = 29, depth = 23;

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    dpr = Math.min(window.devicePixelRatio || 1, 1.7);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw(0);
  };

  const project = (x, y, z, ay, ax) => {
    const x1 = x * Math.cos(ay) - z * Math.sin(ay);
    const z1 = x * Math.sin(ay) + z * Math.cos(ay);
    const y1 = y * Math.cos(ax) - z1 * Math.sin(ax);
    const z2 = y * Math.sin(ax) + z1 * Math.cos(ax);
    const perspective = 720 / (720 + z2);
    return { x: width * .51 + x1 * perspective, y: height * .49 + y1 * perspective, z: z2 };
  };

  const drawHex = (cx, cy, cz, ay, ax, pulse, phase) => {
    const front = [], back = [];
    for (let i = 0; i < 6; i++) {
      const angle = Math.PI / 3 * i + Math.PI / 6;
      const vx = Math.cos(angle) * radius * pulse;
      const vy = Math.sin(angle) * radius * pulse;
      front.push(project(cx + vx, cy + vy, cz + depth / 2, ay, ax));
      back.push(project(cx + vx, cy + vy, cz - depth / 2, ay, ax));
    }
    const avgZ = front.reduce((sum, p) => sum + p.z, 0) / 6;
    ctx.beginPath();
    front.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
    ctx.closePath();
    ctx.strokeStyle = `rgba(255,145,77,${.22 + pulse * .12})`;
    ctx.lineWidth = 1.05;
    ctx.stroke();

    for (let i = 0; i < 6; i++) {
      const a = front[i], b = back[i];
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      const glow = Math.sin(phase) > .72 && i % 2 === 0;
      ctx.strokeStyle = glow ? "rgba(255,145,77,.7)" : `rgba(220,225,230,${.12 + Math.max(0, 1 - avgZ / 360) * .13})`;
      ctx.lineWidth = glow ? 1.4 : .75;
      ctx.stroke();
    }
    ctx.beginPath();
    back.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
    ctx.closePath();
    ctx.strokeStyle = "rgba(255,145,77,.15)";
    ctx.lineWidth = .75;
    ctx.stroke();
  };

  const draw = (time) => {
    ctx.clearRect(0, 0, width, height);
    const t = reduceMotion ? 0 : time * .00018;
    const ay = .48 + Math.sin(t) * .22 + (pointer.active && !coarsePointer ? pointer.x * .12 : 0);
    const ax = -.18 + Math.cos(t * .8) * .11 + (pointer.active && !coarsePointer ? pointer.y * .08 : 0);
    const spacingX = radius * 1.72;
    const spacingY = radius * 1.5;
    const offsetX = (cols - 1) * spacingX / 2;
    const offsetY = (rows - 1) * spacingY / 2;

    const cells = [];
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const x = col * spacingX - offsetX + (row % 2 ? spacingX / 2 : 0);
        const y = row * spacingY - offsetY;
        const phase = row * .8 + col * .62;
        const wave = Math.sin(t * 2 + phase);
        cells.push({ x, y, z: wave * 7, pulse: 1 + wave * .045, phase });
      }
    }
    cells.sort((a, b) => a.z - b.z);
    cells.forEach((cell) => drawHex(cell.x, cell.y, cell.z, ay, ax, cell.pulse, t + cell.phase));

    // Fine orange datum line and small technical registration marks.
    ctx.strokeStyle = "rgba(255,145,77,.25)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(width * .08, height * .88);
    ctx.lineTo(width * .92, height * .88);
    ctx.stroke();
    for (let i = 0; i < 9; i++) {
      const x = width * (.08 + i * .105);
      ctx.beginPath();
      ctx.moveTo(x, height * .88 - 3);
      ctx.lineTo(x, height * .88 + 3);
      ctx.stroke();
    }
  };

  const animate = (now) => {
    if (now - last > 32) { draw(now); last = now; }
    raf = requestAnimationFrame(animate);
  };
  const stop = () => { if (raf) cancelAnimationFrame(raf); raf = 0; };
  const start = () => { if (!reduceMotion && !document.hidden && !raf) raf = requestAnimationFrame(animate); };

  if (!coarsePointer) {
    canvas.addEventListener("pointermove", (event) => {
      const rect = canvas.getBoundingClientRect();
      pointer = { x: (event.clientX - rect.left) / rect.width - .5, y: (event.clientY - rect.top) / rect.height - .5, active: true };
    }, { passive: true });
    canvas.addEventListener("pointerleave", () => { pointer.active = false; }, { passive: true });
  }
  document.addEventListener("visibilitychange", () => document.hidden ? stop() : start());
  if ("ResizeObserver" in window) new ResizeObserver(resize).observe(canvas.parentElement);
  else window.addEventListener("resize", resize, { passive: true });
  resize();
  if (!reduceMotion) start();
})();