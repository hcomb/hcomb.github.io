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

  // Slowly scan the honeycomb block and reveal its application areas.
  const canvas=document.querySelector("[data-honeycomb-canvas]"); if(!canvas)return;
  const ctx=canvas.getContext("2d",{alpha:true}); if(!ctx)return;
  const reduceMotion=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const coarsePointer=window.matchMedia("(pointer: coarse)").matches;
  let width=1,height=1,dpr=1,raf=0,startedAt=0,elapsed=0,pointer={x:0,y:0,active:false};
  const apps=[
    {icon:"🚀",uk:"РАКЕТОБУДУВАННЯ",en:"AEROSPACE"},{icon:"🚁",uk:"ВЕРТОЛЬОТИ",en:"HELICOPTERS"},
    {icon:"✈️",uk:"АВІАЦІЯ",en:"AVIATION"},{icon:"🚢",uk:"СУДНОБУДУВАННЯ",en:"MARINE"},
    {icon:"🚆",uk:"ЗАЛІЗНИЧНИЙ ТРАНСПОРТ",en:"RAIL"},{icon:"🏢",uk:"БУДІВНИЦТВО",en:"BUILDING"},
    {icon:"🪑",uk:"МЕБЛІ",en:"FURNITURE"},{icon:"📦",uk:"ПАКУВАННЯ",en:"PACKAGING"}
  ];
  const cols=12,rows=8,cell=20;
  function hex(x,y,r){return Array.from({length:6},(_,i)=>({x:x+Math.cos(Math.PI/3*i+Math.PI/6)*r,y:y+Math.sin(Math.PI/3*i+Math.PI/6)*r}));}
  function polygon(points,fill,stroke,w=1){
    ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();
    if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke();}
  }
  function draw(time){
    const isDark=root.dataset.theme==="dark",edge=isDark?"#9aa5a8":"#687478",glow=isDark?"rgba(255,157,75,":"rgba(226,112,43,";
    ctx.clearRect(0,0,width,height);
    const scale=Math.min(width/520,height/360)*1.05,tilt=.38+(pointer.active&&!coarsePointer?pointer.y*.025:0),yaw=-.18+(pointer.active&&!coarsePointer?pointer.x*.035:0);
    const ox=(cols-1)*cell*1.5/2,oy=(rows-1)*cell*Math.sqrt(3)/2/2;
    const project=(x,y,z)=>{
      const xx=x*Math.cos(yaw)-z*Math.sin(yaw),zz=x*Math.sin(yaw)+z*Math.cos(yaw);
      const yy=y*Math.cos(tilt)-zz*Math.sin(tilt),depth=y*Math.sin(tilt)+zz*Math.cos(tilt),perspective=900/(900+depth*scale*.55);
      return {x:width*.5+xx*scale*perspective,y:height*.5+yy*scale*perspective,z:depth};
    };
    const sweep=(time%24000)/24000,active=Math.floor(sweep*apps.length),phase=sweep*apps.length%1,cells=[];
    for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
      const x=c*cell*1.5-ox+(r%2?cell*.75:0),y=r*cell*Math.sqrt(3)/2-oy;
      const front=hex(x,y,cell*.86).map(p=>project(p.x,p.y,18)),back=hex(x,y,cell*.86).map(p=>project(p.x,p.y,-18));
      const n=c/cols*.58+r/rows*.42,target=(active/apps.length+phase*.14)%1;
      let delta=Math.abs(n-target);delta=Math.min(delta,1-delta);
      cells.push({front,back,z:front.reduce((s,p)=>s+p.z,0)/6,lit:Math.max(0,1-delta*8)});
    }
    cells.sort((a,b)=>a.z-b.z);
    cells.forEach(({front:f,back:b,lit})=>{
      for(let k=0;k<6;k++){const n=(k+1)%6;polygon([f[k],f[n],b[n],b[k]],isDark?"rgba(100,111,116,.42)":"rgba(105,117,121,.25)",isDark?"rgba(190,199,201,.24)":"rgba(78,89,93,.22)",.65);}
      polygon(b,isDark?"#333a3d":"#c6cccd",isDark?"#778286":"#7b8588",.8);
      polygon(f,isDark?"#596266":"#aeb7b8",isDark?"#a7b0b2":"#788286",.85);
      const inner=f.map(p=>({x:width*.5+(p.x-width*.5)*.83,y:height*.5+(p.y-height*.5)*.83}));
      polygon(inner,isDark?"rgba(25,29,31,.30)":"rgba(255,255,255,.22)",null);
      if(lit>.08){ctx.save();ctx.shadowColor=glow+"1)";ctx.shadowBlur=7+lit*15;polygon(f,null,glow+(0.22+lit*.78)+")",.9+lit*1.5);ctx.restore();}
      else polygon(f,null,edge,isDark?.55:.48);
    });
    const anchors=[[.12,.19],[.50,.07],[.87,.19],[.91,.78],[.67,.91],[.31,.91],[.08,.70],[.50,.02]];
    const lang=root.lang==="en"?"en":"uk";
    apps.forEach((app,i)=>{
      let d=Math.abs(i-(time%24000)/24000*apps.length);d=Math.min(d,apps.length-d);
      const strength=Math.max(0,1-d*.9);if(strength<.025)return;
      const x=Math.max(42,Math.min(width-42,width*anchors[i][0])),y=Math.max(30,Math.min(height-30,height*anchors[i][1]));
      ctx.save();ctx.globalAlpha=.35+strength*.65;ctx.beginPath();ctx.arc(x,y,18+strength*2,0,Math.PI*2);
      ctx.fillStyle=isDark?"rgba(28,32,34,.94)":"rgba(248,248,246,.96)";ctx.fill();ctx.strokeStyle=glow+(0.25+strength*.65)+")";ctx.lineWidth=1+strength;ctx.stroke();
      ctx.font="19px system-ui, Apple Color Emoji, Segoe UI Emoji";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillStyle=isDark?"#f5f5f2":"#303638";ctx.fillText(app.icon,x,y+1);
      ctx.font="700 8px Inter,Arial,sans-serif";ctx.fillStyle=isDark?"#e6e8e7":"#343b3d";ctx.fillText(app[lang],x,y+29);ctx.restore();
    });
  }
  function resize(){const rect=canvas.getBoundingClientRect();width=Math.max(1,rect.width);height=Math.max(1,rect.height);dpr=Math.min(window.devicePixelRatio||1,coarsePointer?1.35:1.7);canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);draw(elapsed);}
  function animate(now){if(!startedAt)startedAt=now;elapsed=now-startedAt;draw(elapsed);raf=requestAnimationFrame(animate);}
  if(!reduceMotion)raf=requestAnimationFrame(animate);else draw(0);
  if(!coarsePointer){canvas.addEventListener("pointermove",e=>{const r=canvas.getBoundingClientRect();pointer={x:(e.clientX-r.left)/r.width-.5,y:(e.clientY-r.top)/r.height-.5,active:true};if(!raf)draw(elapsed);},{passive:true});canvas.addEventListener("pointerleave",()=>{pointer.active=false;if(!raf)draw(elapsed);},{passive:true});}
  if("ResizeObserver"in window)new ResizeObserver(resize).observe(canvas.parentElement);else window.addEventListener("resize",resize,{passive:true});
  document.addEventListener("visibilitychange",()=>{if(document.hidden&&raf){cancelAnimationFrame(raf);raf=0;}else if(!document.hidden&&!reduceMotion)raf=requestAnimationFrame(animate);});
  themeButtons.forEach(b=>b.addEventListener("click",()=>requestAnimationFrame(()=>draw(elapsed))));resize();
})();