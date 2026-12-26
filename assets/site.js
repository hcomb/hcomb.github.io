(()=>{
  // Import map so OrbitControls can resolve "three"
  if (!document.querySelector('script[type="importmap"]')) {
    const map = document.createElement('script');
    map.type = 'importmap';
    map.textContent = JSON.stringify({
      imports: {
        three: 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js',
        'three/addons/': 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/'
      }
    });
    document.head.appendChild(map);
  }

  const load=()=>{
    document.querySelectorAll('body.material-page .material h1').forEach(el=>{
      el.style.setProperty('color','#fff','important');
      el.style.setProperty('opacity','1','important');
    });
    document.querySelectorAll('body.material-page .material-intro').forEach(el=>{
      el.style.setProperty('color','#c8c8c8','important');
    });
    const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const header=document.querySelector('.site-header');
    if(header){
      const onScroll=()=>header.classList.toggle('is-scrolled',window.scrollY>12);
      onScroll();
      window.addEventListener('scroll',onScroll,{passive:true});
    }
    const auto=['.section-head','.product-card','.application-card','.info-card','.metric','.benefit','.contact-card','.table-wrap','.applications'];
    auto.forEach(sel=>document.querySelectorAll(sel).forEach(el=>{if(!el.hasAttribute('data-reveal'))el.setAttribute('data-reveal','')}));
    document.querySelectorAll('.product-grid,.application-grid,.benefits,.metric-grid').forEach(g=>{
      g.setAttribute('data-reveal-stagger','');
      g.querySelectorAll('[data-reveal]').forEach(c=>c.removeAttribute('data-reveal'));
    });
    const els=document.querySelectorAll('[data-reveal],[data-reveal-stagger]');
    if(!reduceMotion&&'IntersectionObserver'in window){
      const io=new IntersectionObserver(entries=>{entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('is-visible');io.unobserve(e.target)}})},{threshold:.12,rootMargin:'0px 0px -8% 0px'});
      els.forEach(el=>io.observe(el));
    } else els.forEach(el=>el.classList.add('is-visible'));
    document.documentElement.classList.add('js-ready');
    requestAnimationFrame(()=>document.body.classList.add('is-loaded'));
  };
  const s=document.createElement('script');
  s.src='https://cdn.jsdelivr.net/gh/hcomb/hcomb.github.io@9ba3b99eb0c6e48fc97f64a9d91c83136884e7b5/assets/site.js';
  s.onload=load;
  s.onerror=load;
  document.head.appendChild(s);
})();

/* Runtime upgrade: 2D canvas -> interactive 3D mount */
(() => {
  const stage = document.querySelector(".geometry-stage");
  if (!stage || stage.querySelector("[data-honeycomb-3d]")) return;
  const old = stage.querySelector("[data-honeycomb-canvas], canvas.geometry-canvas");
  const mount = document.createElement("div");
  mount.setAttribute("data-honeycomb-3d", "");
  mount.setAttribute("role", "img");
  mount.setAttribute("aria-label", "Interactive 3D honeycomb model");
  if (old) old.replaceWith(mount);
  else stage.insertBefore(mount, stage.firstChild);
  if (![...document.scripts].some((s) => (s.src || "").includes("honeycomb-3d"))) {
    const s = document.createElement("script");
    s.type = "module";
    const local = document.querySelector('script[src*="assets/site.js"]');
    let src = "/assets/honeycomb-3d.js?v=20261226-33";
    if (local && local.src) {
      src = local.src.replace(/site\.js[^/]*$/, "honeycomb-3d.js?v=20261226-33");
    }
    s.src = src;
    document.body.appendChild(s);
  }
})();
