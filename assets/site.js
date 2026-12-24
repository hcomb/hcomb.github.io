(() => {
  const root = document.documentElement;
  const buttons = document.querySelectorAll("[data-language-toggle]");
  const saved = localStorage.getItem("hcomb-language");
  const initial = saved === "en" ? "en" : "uk";
  function setLanguage(language) {
    root.lang = language;
    document.querySelectorAll("[data-uk][data-en]").forEach((node) => {
      node.textContent = node.dataset[language];
    });
    buttons.forEach((button) => {
      button.textContent = language === "uk" ? "EN" : "UA";
      button.setAttribute("aria-label", language === "uk" ? "Switch to English" : "Перемкнути українською");
    });
    localStorage.setItem("hcomb-language", language);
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

  // Lightweight canvas honeycomb: a quiet structural field, not a hero illustration.
  const canvas = document.querySelector("[data-honeycomb-canvas]");
  if (canvas) {
    const ctx = canvas.getContext("2d", { alpha: true });
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarsePointer = window.matchMedia("(pointer: coarse)").matches;
    let width = 0, height = 0, dpr = 1, raf = 0, last = 0;
    let pointer = { x: .5, y: .5, active: false };
    let cells = [];
    const hexR = 30;
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 1.7);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cells = [];
      const dx = hexR * 1.72, dy = hexR * 1.5;
      for (let row = -2, y = -dy; y < height + dy * 2; row++, y += dy) {
        for (let col = -2, x = -dx; x < width + dx * 2; col++, x += dx) {
          const stagger = row % 2 ? dx / 2 : 0;
          const px = x + stagger;
          const nx = px / width, ny = y / height;
          const edge = Math.min(nx, 1 - nx, ny, 1 - ny);
          const fade = Math.max(.12, Math.min(.78, .22 + edge * 1.5));
          cells.push({ x:px, y, phase:(col * .73 + row * .41), fade, row, col });
        }
      }
      draw(0);
    };
    const draw = (time) => {
      ctx.clearRect(0, 0, width, height);
      const t = time * .00022;
      const dx = hexR * 1.72, dy = hexR * 1.5;
      cells.forEach((cell) => {
        const wave = Math.sin(t + cell.phase) * .5 + .5;
        const drift = reduceMotion ? 0 : Math.sin(t * .55 + cell.phase) * 2.1;
        const px = cell.x + (pointer.active && !coarsePointer ? (pointer.x - .5) * 12 : 0);
        const py = cell.y + drift + (pointer.active && !coarsePointer ? (pointer.y - .5) * 8 : 0);
        const radius = hexR * (.94 + wave * (reduceMotion ? .015 : .035));
        const accent = (Math.sin(t * 1.4 + cell.phase * .8) > .88);
        ctx.beginPath();
        for (let k=0;k<6;k++) {
          const a = Math.PI / 3 * k + Math.PI / 6;
          const x = px + radius * Math.cos(a), y = py + radius * Math.sin(a);
          if (k===0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
        }
        ctx.closePath();
        ctx.strokeStyle = accent ? `rgba(255,138,61,${.22 + wave*.22})` : `rgba(205,211,215,${cell.fade * (.12 + wave*.07)})`;
        ctx.lineWidth = accent ? 1.25 : .8;
        ctx.stroke();
        if (accent) {
          ctx.beginPath();
          ctx.arc(px, py, 2.1, 0, Math.PI*2);
          ctx.fillStyle = "rgba(255,138,61,.68)";
          ctx.fill();
        }
      });
      // A fine orange signal travels through the field.
      if (!reduceMotion) {
        const scan = ((time * .035) % (width + 180)) - 90;
        ctx.beginPath();
        ctx.moveTo(scan, 0);
        ctx.lineTo(scan - 90, height);
        ctx.strokeStyle = "rgba(255,138,61,.12)";
        ctx.lineWidth = 1;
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
        pointer = { x:(event.clientX-rect.left)/rect.width, y:(event.clientY-rect.top)/rect.height, active:true };
      }, { passive:true });
      canvas.addEventListener("pointerleave", () => { pointer.active = false; }, { passive:true });
    }
    document.addEventListener("visibilitychange", () => document.hidden ? stop() : start());
    if ("ResizeObserver" in window) new ResizeObserver(resize).observe(canvas.parentElement);
    else window.addEventListener("resize", resize, { passive:true });
    resize();
    if (!reduceMotion) start();
  }
})();