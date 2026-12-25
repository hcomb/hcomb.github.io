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

  // Enhanced animated honeycomb core: layered metallic cells, moving light scan and subtle parallax.
  const canvas = document.querySelector("[data-honeycomb-canvas]");
  if (!canvas) return;
  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) return;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const coarsePointer = window.matchMedia("(pointer: coarse)").matches;
  let width = 1, height = 1, dpr = 1, raf = 0, last = 0;
  let pointer = { x: 0, y: 0, active: false };
  const cols = 8, rows = 7, radius = 28, depth = 24, layers = 1;
  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    dpr = Math.min(window.devicePixelRatio || 1, coarsePointer ? 1.35 : 1.7);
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
    const perspective = 760 / (760 + z2);
    return { x: width * .51 + x1 * perspective, y: height * .48 + y1 * perspective, z: z2 };
  };

  const drawHex = (cx, cy, cz, ay, ax, pulse, scan, phase, layer) => {
    const front = [], back = [];
    const r = radius * pulse * (1 - layer * .025);
    for (let i = 0; i < 6; i++) {
      const angle = Math.PI / 3 * i + Math.PI / 6;
      const vx = Math.cos(angle) * r;
      const vy = Math.sin(angle) * r;
      front.push(project(cx + vx, cy + vy, cz + depth / 2, ay, ax));
      back.push(project(cx + vx, cy + vy, cz - depth / 2, ay, ax));
    }
    const avgZ = front.reduce((sum, p) => sum + p.z, 0) / 6;
    const near = Math.max(0, Math.min(1, 1 - avgZ / 430));
    const glow = Math.max(0, 1 - Math.abs(scan) / 1.5);
    const baseAlpha = .045 + near * .055 + glow * .055;

    // Subtle metallic face.
    ctx.beginPath();
    front.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
    ctx.closePath();
    const face = ctx.createLinearGradient(front[0].x, front[0].y, front[3].x, front[3].y);
    face.addColorStop(0, `rgba(220,228,235,${baseAlpha + glow * .035})`);
    face.addColorStop(.52, `rgba(112,126,139,${baseAlpha * .65})`);
    face.addColorStop(1, `rgba(25,31,38,${baseAlpha * .8})`);
    ctx.fillStyle = face;
    ctx.fill();

    // Extruded side walls with a warm highlight on the illuminated cells.
    for (let i = 0; i < 6; i++) {
      const j = (i + 1) % 6;
      ctx.beginPath();
      ctx.moveTo(front[i].x, front[i].y);
      ctx.lineTo(front[j].x, front[j].y);
      ctx.lineTo(back[j].x, back[j].y);
      ctx.lineTo(back[i].x, back[i].y);
      ctx.closePath();
      ctx.fillStyle = glow > .45 && i % 2 === 0
        ? "rgba(255,145,77,.13)"
        : `rgba(9,14,19,${.12 + near * .12})`;
      ctx.fill();
      ctx.strokeStyle = glow > .58 && i % 2 === 0
        ? `rgba(255,160,96,${.25 + glow * .35})`
        : `rgba(205,215,224,${.08 + near * .10})`;
      ctx.lineWidth = .75;
      ctx.stroke();
    }

    ctx.beginPath();
    front.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
    ctx.closePath();
    ctx.strokeStyle = `rgba(255,145,77,${.16 + near * .12 + glow * .32})`;
    ctx.lineWidth = 1 + glow * .25;
    ctx.stroke();

    // A fine inner contour gives the material a machined, engineered finish.
    if (layer === 0) {
      ctx.beginPath();
      front.forEach((p, i) => {
        const x = width * .51 + (p.x - width * .51) * .82;
        const y = height * .48 + (p.y - height * .48) * .82;
        i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      });
      ctx.closePath();
      ctx.strokeStyle = `rgba(220,228,235,${.055 + glow * .10})`;
      ctx.lineWidth = .6;
      ctx.stroke();
    }
  };

  const drawApplicationIcon = (kind, x, y, alpha, size = 1) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size, size);
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = "rgba(255,174,119,.96)";
    ctx.fillStyle = "rgba(255,174,119,.10)";
    ctx.lineWidth = 1.65;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.shadowColor = "rgba(255,145,77,.55)";
    ctx.shadowBlur = 7;
    ctx.beginPath();
    switch (kind) {
      case 0: // rocket
        ctx.moveTo(0,-11); ctx.quadraticCurveTo(7,-5,5,4); ctx.lineTo(0,9); ctx.lineTo(-5,4); ctx.quadraticCurveTo(-7,-5,0,-11);
        ctx.moveTo(-4,1); ctx.lineTo(-9,6); ctx.lineTo(-5,7);
        ctx.moveTo(4,1); ctx.lineTo(9,6); ctx.lineTo(5,7);
        ctx.moveTo(-2,9); ctx.lineTo(0,13); ctx.lineTo(2,9);
        ctx.moveTo(0,-4); ctx.arc(0,-4,1.8,0,Math.PI*2); break;
      case 1: // satellite
        ctx.moveTo(0,-5); ctx.lineTo(5,0); ctx.lineTo(0,5); ctx.lineTo(-5,0); ctx.closePath();
        ctx.moveTo(-8,-8); ctx.lineTo(-4,-4); ctx.lineTo(-8,0); ctx.lineTo(-12,-4); ctx.closePath();
        ctx.moveTo(8,8); ctx.lineTo(4,4); ctx.lineTo(8,0); ctx.lineTo(12,4); ctx.closePath();
        ctx.moveTo(-5,0); ctx.lineTo(-9,4); ctx.moveTo(5,0); ctx.lineTo(9,-4);
        ctx.moveTo(0,-5); ctx.lineTo(0,-10); ctx.arc(0,-11,1,0,Math.PI*2); break;
      case 2: // helicopter
        ctx.moveTo(-7,1); ctx.quadraticCurveTo(-6,-5,1,-5); ctx.lineTo(5,-3); ctx.lineTo(7,1); ctx.lineTo(2,4); ctx.lineTo(-5,4); ctx.closePath();
        ctx.moveTo(1,-5); ctx.lineTo(1,-9); ctx.moveTo(-7,-10); ctx.lineTo(9,-10);
        ctx.moveTo(7,-1); ctx.lineTo(11,-4); ctx.moveTo(11,-6); ctx.lineTo(11,-2);
        ctx.moveTo(-4,5); ctx.lineTo(-6,8); ctx.moveTo(3,5); ctx.lineTo(5,8); ctx.moveTo(-7,8); ctx.lineTo(7,8); break;
      case 3: // civilian UAV / quadcopter
        ctx.moveTo(-4,-2); ctx.lineTo(0,1); ctx.lineTo(4,-2); ctx.lineTo(0,5); ctx.closePath();
        ctx.moveTo(-3,-2); ctx.lineTo(-8,-7); ctx.moveTo(-8,-10); ctx.lineTo(-8,-4);
        ctx.moveTo(3,-2); ctx.lineTo(8,-7); ctx.moveTo(8,-10); ctx.lineTo(8,-4);
        ctx.moveTo(-3,2); ctx.lineTo(-8,7); ctx.moveTo(-11,7); ctx.lineTo(-5,7);
        ctx.moveTo(3,2); ctx.lineTo(8,7); ctx.moveTo(5,7); ctx.lineTo(11,7);
        ctx.moveTo(-10,-10); ctx.lineTo(-6,-10); ctx.moveTo(6,-10); ctx.lineTo(10,-10); break;
      case 4: // airplane
        ctx.moveTo(0,-11); ctx.lineTo(2,-2); ctx.lineTo(10,3); ctx.lineTo(10,5); ctx.lineTo(2,3);
        ctx.lineTo(1,9); ctx.lineTo(4,11); ctx.lineTo(4,12); ctx.lineTo(0,11); ctx.lineTo(-4,12);
        ctx.lineTo(-4,11); ctx.lineTo(-1,9); ctx.lineTo(-2,3); ctx.lineTo(-10,5); ctx.lineTo(-10,3); ctx.lineTo(-2,-2); ctx.closePath(); break;
      case 5: // vessel
        ctx.moveTo(-11,4); ctx.lineTo(10,4); ctx.lineTo(6,9); ctx.lineTo(-7,9); ctx.closePath();
        ctx.moveTo(-5,3); ctx.lineTo(-5,-4); ctx.lineTo(3,-4); ctx.lineTo(3,3);
        ctx.moveTo(-1,-4); ctx.lineTo(-1,-10); ctx.moveTo(-1,-9); ctx.lineTo(5,-5);
        ctx.moveTo(-8,12); ctx.quadraticCurveTo(0,14,8,12); break;
      case 6: // train
        ctx.moveTo(-8,7); ctx.lineTo(-8,-5); ctx.quadraticCurveTo(-8,-8,-5,-8); ctx.lineTo(5,-8); ctx.quadraticCurveTo(8,-8,8,-5); ctx.lineTo(8,7); ctx.closePath();
        ctx.moveTo(-5,-4); ctx.lineTo(5,-4); ctx.lineTo(5,1); ctx.lineTo(-5,1); ctx.closePath();
        ctx.moveTo(-5,7); ctx.arc(-4,8,2,0,Math.PI*2); ctx.moveTo(7,8); ctx.arc(4,8,2,0,Math.PI*2);
        ctx.moveTo(-3,-11); ctx.lineTo(3,-11); break;
      case 7: // building
        ctx.moveTo(-8,11); ctx.lineTo(-8,-8); ctx.lineTo(8,-8); ctx.lineTo(8,11); ctx.closePath();
        for (let yy=-4; yy<=5; yy+=5) for (let xx=-4; xx<=4; xx+=8) { ctx.moveTo(xx-1,yy-1); ctx.lineTo(xx+1,yy-1); ctx.lineTo(xx+1,yy+1); ctx.lineTo(xx-1,yy+1); ctx.closePath(); }
        ctx.moveTo(-2,11); ctx.lineTo(-2,5); ctx.lineTo(2,5); ctx.lineTo(2,11); break;
      case 8: // furniture / chair
        ctx.moveTo(-6,-9); ctx.lineTo(-6,2); ctx.lineTo(6,2); ctx.lineTo(6,-5);
        ctx.moveTo(-7,2); ctx.lineTo(-7,6); ctx.lineTo(7,6); ctx.lineTo(7,2);
        ctx.moveTo(-5,6); ctx.lineTo(-6,11); ctx.moveTo(5,6); ctx.lineTo(6,11);
        ctx.moveTo(-6,-9); ctx.lineTo(6,-9); break;
      default: // packaging
        ctx.moveTo(0,-10); ctx.lineTo(10,-5); ctx.lineTo(0,0); ctx.lineTo(-10,-5); ctx.closePath();
        ctx.moveTo(-10,-5); ctx.lineTo(-10,6); ctx.lineTo(0,12); ctx.lineTo(10,6); ctx.lineTo(10,-5);
        ctx.moveTo(0,0); ctx.lineTo(0,12); ctx.moveTo(-5,-7); ctx.lineTo(5,-2); break;
    }
    ctx.stroke();
    ctx.restore();
  };

  // Company mark is the closing frame of the application showcase.
  const brandMark = new Image();
  brandMark.src = "/assets/hcomb-logo.svg";

  const draw = (time) => {
    ctx.clearRect(0, 0, width, height);
    const t = reduceMotion ? 0 : time * .00016;
    const parallaxX = pointer.active && !coarsePointer ? pointer.x : 0;
    const parallaxY = pointer.active && !coarsePointer ? pointer.y : 0;
    const ay = .48 + Math.sin(t) * .19 + parallaxX * .15;
    const ax = -.18 + Math.cos(t * .8) * .10 + parallaxY * .10;
    const spacingX = radius * 1.72;
    const spacingY = radius * 1.5;
    const offsetX = (cols - 1) * spacingX / 2;
    const offsetY = (rows - 1) * spacingY / 2;
    const scanPosition = ((t * .42) % 2.2) - 1.1;
    const cells = [];

    for (let layer = layers - 1; layer >= 0; layer--) {
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const x = col * spacingX - offsetX + (row % 2 ? spacingX / 2 : 0) + (layer - (layers - 1) / 2) * 10;
          const y = row * spacingY - offsetY + (layer - (layers - 1) / 2) * 5;
          const phase = row * .8 + col * .62 + layer * .9;
          const wave = Math.sin(t * 2.1 + phase);
          const scan = x / (cols * spacingX * .5) - scanPosition;
          cells.push({
            row, col, x, y, z: wave * 10 + (layer - (layers - 1) / 2) * 34,
            pulse: 1 + wave * .035,
            phase, scan, layer
          });
        }
      }
    }
    cells.sort((a, b) => a.z - b.z);
    // Highlight the central cell and its six immediate hexagonal neighbours.
    const iconStep = Math.floor(time / 3000) % 11;
    const iconPhase = (time % 3000) / 3000;
    const iconFade = Math.max(0, Math.min(1, iconPhase / .16, (1 - iconPhase) / .16));
    const iconCell = cells.find((cell) => cell.row === 3 && cell.col === 3);
    const iconCluster = new Set(["3:3", "3:2", "3:4", "2:3", "2:4", "4:3", "4:4"]);

    cells.forEach((cell) => {
      const isIconClusterCell = iconCluster.has(`${cell.row}:${cell.col}`);
      const cellScan = isIconClusterCell && iconFade > 0
        ? (1 - iconFade) * 1.5
        : cell.scan;
      drawHex(
        cell.x, cell.y, cell.z, ay, ax, cell.pulse, cellScan, t + cell.phase, cell.layer
      );
    });

    // The larger pictogram spans the seven-cell area. The final cycle step
    // replaces it with the illuminated company mark.
    if (iconCell && iconFade > 0) {
      const point = project(iconCell.x, iconCell.y, iconCell.z + depth / 2 + 1, ay, ax);
      if (iconStep < 10) {
        drawApplicationIcon(iconStep, point.x, point.y, iconFade * .82, 2.85);
      } else if (brandMark.complete && brandMark.naturalWidth > 0) {
        const markWidth = 76;
        const markHeight = markWidth * 1045 / 902;
        ctx.save();
        ctx.globalAlpha = iconFade;
        ctx.shadowColor = "rgba(255,138,61,.95)";
        ctx.shadowBlur = 10 + 18 * iconFade;
        ctx.drawImage(brandMark, point.x - markWidth / 2, point.y - markHeight / 2, markWidth, markHeight);
        ctx.restore();
      }

      cells.forEach((cell) => {
        if (!iconCluster.has(`${cell.row}:${cell.col}`)) return;
        const r = radius * cell.pulse;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const angle = Math.PI / 3 * i + Math.PI / 6;
          const p = project(
            cell.x + Math.cos(angle) * r,
            cell.y + Math.sin(angle) * r,
            cell.z + depth / 2 + 1.5,
            ay, ax
          );
          i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y);
        }
        ctx.closePath();
        ctx.strokeStyle = `rgba(218,226,234,${.34 + iconFade * .24})`;
        ctx.lineWidth = .9;
        ctx.stroke();
      });
    }

  };

  const animate = (now) => {
    if (now - last > 32) { draw(now); last = now; }
    raf = requestAnimationFrame(animate);
  };
  const stop = () => { if (raf) cancelAnimationFrame(raf); raf = 0; };
  const start = () => {
    if (!reduceMotion && !document.hidden && !raf) raf = requestAnimationFrame(animate);
  };

  if (!coarsePointer) {
    canvas.addEventListener("pointermove", (event) => {
      const rect = canvas.getBoundingClientRect();
      pointer = {
        x: (event.clientX - rect.left) / rect.width - .5,
        y: (event.clientY - rect.top) / rect.height - .5,
        active: true
      };
    }, { passive: true });
    canvas.addEventListener("pointerleave", () => { pointer.active = false; }, { passive: true });
  }
  document.addEventListener("visibilitychange", () => document.hidden ? stop() : start());
  if ("ResizeObserver" in window) new ResizeObserver(resize).observe(canvas.parentElement);
  else window.addEventListener("resize", resize, { passive: true });
  resize();
  if (!reduceMotion) start();
})();