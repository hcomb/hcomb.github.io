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

  // One-shot transition: engineering drawing becomes a close-up metallic honeycomb core.
  const canvas = document.querySelector("[data-honeycomb-canvas]");
  if (!canvas) return;
  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) return;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const coarsePointer = window.matchMedia("(pointer: coarse)").matches;
  let width=1,height=1,dpr=1,raf=0,startedAt=0,progress=reduceMotion?1:0;
  let pointer={x:0,y:0,active:false};
  const radius=29,cols=9,rows=8;
  const ease=(v)=>{const x=Math.max(0,Math.min(1,v));return x*x*(3-2*x);};
  function resize(){
    const rect=canvas.getBoundingClientRect();width=Math.max(1,rect.width);height=Math.max(1,rect.height);
    dpr=Math.min(window.devicePixelRatio||1,coarsePointer?1.35:1.7);
    canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);draw(progress);
  }
  function point(x,y,z,tilt,yaw,scale){
    const xx=x*Math.cos(yaw)-z*Math.sin(yaw),zz=x*Math.sin(yaw)+z*Math.cos(yaw);
    const yy=y*Math.cos(tilt)-zz*Math.sin(tilt),z2=y*Math.sin(tilt)+zz*Math.cos(tilt);
    const perspective=900/(900+z2);
    return {x:width*.52+xx*scale*perspective,y:height*.49+yy*scale*perspective,z:z2};
  }
  function polygon(points,fill,stroke,lineWidth=1){
    ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();
    if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lineWidth;ctx.stroke();}
  }
  function draw(value){
    const p=ease(value),blueprint=1-p;ctx.clearRect(0,0,width,height);
    const scale=Math.min(width/620,height/440)*1.05;
    const tilt=.48+(pointer.active&&!coarsePointer?pointer.y*.035:0),yaw=-.12+(pointer.active&&!coarsePointer?pointer.x*.045:0);
    const sx=radius*1.72,sy=radius*1.49,ox=(cols-1)*sx/2,oy=(rows-1)*sy/2,cells=[];
    for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
      const x=col*sx-ox+(row%2?sx/2:0),y=row*sy-oy,vertices=[];
      for(let k=0;k<6;k++){const a=Math.PI/3*k+Math.PI/6;vertices.push([x+Math.cos(a)*radius,y+Math.sin(a)*radius]);}
      const depth=15+28*p,front=vertices.map(([vx,vy])=>point(vx,vy,depth/2,tilt,yaw,scale)),back=vertices.map(([vx,vy])=>point(vx,vy,-depth/2,tilt,yaw,scale));
      cells.push({front,back,z:front.reduce((s,q)=>s+q.z,0)/6});
    }
    cells.sort((a,b)=>a.z-b.z);
    cells.forEach(cell=>{
      const f=cell.front,b=cell.back;
      for(let k=0;k<6;k++){const n=(k+1)%6;if(p>.08)polygon([f[k],f[n],b[n],b[k]],"rgba(112,124,132,"+(p*(.16+(k%3)*.035))+")","rgba(75,83,88,"+(.12*p)+")",.7);}
      if(p>.08){
        const g=ctx.createLinearGradient(f[0].x,f[0].y,f[3].x,f[3].y);
        g.addColorStop(0,"rgba(238,241,240,"+p+")");g.addColorStop(.48,"rgba(174,184,185,"+p+")");g.addColorStop(1,"rgba(112,124,128,"+p+")");
        polygon(f,g,"rgba(85,96,101,"+(.72*p)+")",.85);
        const inner=f.map(q=>({x:width*.52+(q.x-width*.52)*.83,y:height*.49+(q.y-height*.49)*.83}));
        polygon(inner,"rgba(255,255,255,"+(.045*p)+")","rgba(255,255,255,"+(.34*p)+")",.65);
      }
      if(blueprint>.015){
        polygon(f,null,"rgba(240,120,36,"+(.82*blueprint)+")",1.05);
        ctx.beginPath();ctx.moveTo(f[0].x,f[0].y);ctx.lineTo(f[3].x,f[3].y);
        ctx.strokeStyle="rgba(240,120,36,"+(.24*blueprint)+")";ctx.lineWidth=.55;ctx.stroke();
      }
    });
    if(blueprint>.01){
      ctx.save();ctx.strokeStyle="rgba(240,120,36,"+(.3*blueprint)+")";ctx.lineWidth=.7;ctx.setLineDash([3,7]);
      ctx.beginPath();ctx.moveTo(width*.07,height*.87);ctx.lineTo(width*.93,height*.87);ctx.stroke();
      ctx.beginPath();ctx.moveTo(width*.12,height*.14);ctx.lineTo(width*.12,height*.82);ctx.stroke();ctx.restore();
    }
    if(p>.2){
      const glow=ctx.createRadialGradient(width*.52,height*.35,5,width*.52,height*.42,Math.max(width,height)*.62);
      glow.addColorStop(0,"rgba(255,255,255,"+(.09*p)+")");glow.addColorStop(1,"rgba(255,255,255,0)");
      ctx.fillStyle=glow;ctx.fillRect(0,0,width,height);
    }
  }
  function animate(now){
    if(!startedAt)startedAt=now;progress=Math.min(1,(now-startedAt)/5200);draw(progress);
    if(progress<1)raf=requestAnimationFrame(animate);else raf=0;
  }
  if(!reduceMotion)raf=requestAnimationFrame(animate);else draw(1);
  if(!coarsePointer){
    canvas.addEventListener("pointermove",event=>{
      const rect=canvas.getBoundingClientRect();pointer={x:(event.clientX-rect.left)/rect.width-.5,y:(event.clientY-rect.top)/rect.height-.5,active:true};
      if(!raf)draw(progress);
    },{passive:true});
    canvas.addEventListener("pointerleave",()=>{pointer.active=false;if(!raf)draw(progress);},{passive:true});
  }
  if("ResizeObserver" in window)new ResizeObserver(resize).observe(canvas.parentElement);
  else window.addEventListener("resize",resize,{passive:true});
  document.addEventListener("visibilitychange",()=>{
    if(document.hidden&&raf){cancelAnimationFrame(raf);raf=0;}
    else if(!document.hidden&&progress<1&&!reduceMotion)raf=requestAnimationFrame(animate);
  });
  resize();
})();