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

  /* Language is handled by real links to /en/ pages — no in-place toggle */

  document.querySelectorAll("[data-menu-toggle]").forEach((button) => {
    button.addEventListener("click", () => {
      const nav = document.querySelector("[data-site-nav]");
      const open = nav?.classList.toggle("is-open");
      button.setAttribute("aria-expanded", String(!!open));
    });
  });
  document.querySelectorAll("[data-site-nav] a").forEach((link) => {
    link.addEventListener("click", () => document.querySelector("[data-site-nav]")?.classList.remove("is-open"));
  });
  document.querySelectorAll("[data-year]").forEach((node) => node.textContent = new Date().getFullYear());
})();

/* Runtime: replace 2D canvas with interactive Three.js honeycomb */
(() => {
  if (!document.querySelector('script[type="importmap"]')) {
    const map = document.createElement("script");
    map.type = "importmap";
    map.textContent = JSON.stringify({
      imports: {
        three: "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js",
        "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/"
      }
    });
    document.head.appendChild(map);
  }

  const stage = document.querySelector(".geometry-stage");
  if (!stage) return;
  let mount = stage.querySelector("[data-honeycomb-3d]");
  if (!mount) {
    const old = stage.querySelector("[data-honeycomb-canvas], canvas.geometry-canvas");
    mount = document.createElement("div");
    mount.setAttribute("data-honeycomb-3d", "");
    mount.setAttribute("role", "img");
    mount.setAttribute("aria-label", "Interactive 3D honeycomb model");
    if (old) old.replaceWith(mount);
    else stage.insertBefore(mount, stage.firstChild);
  }
  if ([...document.scripts].some((s) => (s.src || "").includes("honeycomb-3d"))) return;
  const s = document.createElement("script");
  s.type = "module";
  s.src = "/assets/honeycomb-3d.js?v=20261226-50";
  document.body.appendChild(s);
})();

(()=>{document.querySelectorAll('body.material-page .material h1').forEach(el=>{el.style.setProperty('color','#fff','important');el.style.setProperty('opacity','1','important')});document.querySelectorAll('body.material-page .material-intro').forEach(el=>{el.style.setProperty('color','#c8c8c8','important')});})();
(()=>{const r=window.matchMedia('(prefers-reduced-motion: reduce)').matches;const h=document.querySelector('.site-header');if(h){const s=()=>h.classList.toggle('is-scrolled',window.scrollY>12);s();window.addEventListener('scroll',s,{passive:true})}const mark=()=>{document.querySelectorAll('.section-head,.product-card,.application-card,.info-card,.metric,.benefit,.contact-card,.table-wrap,.applications').forEach(el=>{if(!el.hasAttribute('data-reveal'))el.setAttribute('data-reveal','')});document.querySelectorAll('.product-grid,.application-grid,.benefits,.metric-grid').forEach(g=>{g.setAttribute('data-reveal-stagger','');g.querySelectorAll('[data-reveal]').forEach(c=>c.removeAttribute('data-reveal'))})};mark();const els=document.querySelectorAll('[data-reveal],[data-reveal-stagger]');if(!r&&'IntersectionObserver'in window){const io=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('is-visible');io.unobserve(e.target)}})},{threshold:.12,rootMargin:'0px 0px -8% 0px'});els.forEach(el=>io.observe(el))}else els.forEach(el=>el.classList.add('is-visible'));document.documentElement.classList.add('js-ready');requestAnimationFrame(()=>document.body.classList.add('is-loaded'))})();
