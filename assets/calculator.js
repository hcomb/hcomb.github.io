
(() => {
 const root=document.querySelector("[data-hc-calculator]"); if(!root)return;
 const en=document.documentElement.lang.toLowerCase().startsWith("en");
 const T=en?{
 eyebrow:"ORDER CALCULATOR",title:"Honeycomb core order calculator",intro:"Select the material and enter the required dimensions and quantity. Results are calculated separately for each material.",
 al:"Aluminium honeycomb",nomex:"Aramid honeycomb (Nomex)",alloy:"Alloy",cell:"Cell size",foil:"Foil thickness",perforation:"Perforation",oxidation:"Oxidation",yes:"Yes",no:"No",supply:"Supply format",packs:"Packages",panels:"Panels",packCount:"Number of packages",sheets:"Sheets per package",packageSize:"Package dimensions",height:"Panel height",length:"Required panel length",quantity:"Number of panels",minHeight:"Allowed panel height: 3–100 mm.",width:"Width",fixedLength:"Length",sheetsCalc:"Calculated sheets per package",actualLength:"Calculated actual panel length",difference:"Difference from requested length",results:"Calculation results",area:"Total area",volume:"Overall geometric volume",copy:"Copy order details",copied:"Order details copied.",packageNote:"Package area and volume are not calculated.",customTitle:"Need a different honeycomb core specification?",customText:"We are ready to consider manufacturing honeycomb cores to individual parameters in accordance with your technical requirements. Contact us to discuss production possibilities.",heightError:"Enter a panel height from 3 to 100 mm.",lengthError:"Enter a positive panel length.",qtyError:"Enter a quantity greater than zero.",sheetsError:"Enter the number of sheets per package.",request:"Honeycomb Structures — order request",material:"Material",format:"Supply format",notCalc:"Not calculated",paper:"Paper type",thickness:"Paper thickness"
 }:{
 eyebrow:"РОЗРАХУНОК ЗАМОВЛЕННЯ",title:"Калькулятор сотових заповнювачів",intro:"Оберіть матеріал і вкажіть потрібні параметри та кількість. Результати для кожного матеріалу розраховуються окремо.",
 al:"Алюмінієві стільники",nomex:"Арамідні стільники (Nomex)",alloy:"Марка сплаву",cell:"Розмір комірки",foil:"Товщина фольги",perforation:"Перфорація",oxidation:"Оксидація",yes:"Так",no:"Ні",supply:"Формат постачання",packs:"Пакети",panels:"Панелі",packCount:"Кількість пакетів",sheets:"Кількість листів у пакеті",packageSize:"Розмір пакета",height:"Висота панелі",length:"Бажана довжина панелі",quantity:"Кількість панелей",minHeight:"Допустима висота панелі: від 3 до 100 мм.",width:"Ширина",fixedLength:"Довжина",sheetsCalc:"Розрахункова кількість листів у пакеті",actualLength:"Фактична розрахункова довжина панелі",difference:"Різниця з бажаною довжиною",results:"Результати розрахунку",area:"Загальна площа",volume:"Габаритний об’єм",copy:"Скопіювати параметри замовлення",copied:"Параметри замовлення скопійовано.",packageNote:"Площа та об’єм пакета не розраховуються.",customTitle:"Потрібні інші параметри сотового заповнювача?",customText:"Ми готові розглянути можливість виготовлення сотових заповнювачів за індивідуальними параметрами відповідно до ваших технічних вимог. Зв’яжіться з нами для обговорення можливостей виробництва.",heightError:"Вкажіть висоту панелі від 3 до 100 мм.",lengthError:"Вкажіть довжину панелі більше нуля.",qtyError:"Вкажіть кількість більше нуля.",sheetsError:"Вкажіть кількість листів у пакеті.",request:"Honeycomb Structures — заявка на замовлення",material:"Матеріал",format:"Формат постачання",notCalc:"Не розраховано",paper:"Тип паперу",thickness:"Товщина паперу"
 };
 const cells=["2.25","2.5","3.0","3.5","5.0","6.0","12.0"];
 const fmt=(v,d=3)=>new Intl.NumberFormat(en?"en-US":"uk-UA",{maximumFractionDigits:d}).format(v);
 const opts=(arr,selected)=>arr.map(x=>'<option value="'+x[0]+'" '+(x[0]===selected?"selected":"")+'>'+x[1]+'</option>').join("");
 let material="al",delivery="panel";
 const s={alloy:"A5T",cell:"3.0",foil:"0.040",perforation:false,oxidation:false,packs:"1",sheets:"",length:"1000",height:"50",qty:"1",nCell:"3.0",nHeight:"50",nQty:"1"};
 function result(label,value,unit){return '<div class="hc-result"><span>'+label+'</span><strong>'+value+'</strong><em>'+(unit||"")+'</em></div>';}
 function render(){
  const al=material==="al";
  root.innerHTML='<div class="hc-calc"><div class="hc-calc-head"><div class="eyebrow">'+T.eyebrow+'</div><h2>'+T.title+'</h2><p>'+T.intro+'</p></div><div class="hc-tabs" role="group" aria-label="'+T.material+'"><button class="hc-tab" type="button" data-material="al" aria-pressed="'+al+'">'+T.al+'</button><button class="hc-tab" type="button" data-material="nomex" aria-pressed="'+(!al)+'">'+T.nomex+'</button></div>'+(al?renderAl():renderNomex())+'</div><div class="hc-custom-note"><h3>'+T.customTitle+'</h3><p>'+T.customText+'</p></div>';
  root.querySelectorAll("[data-material]").forEach(b=>b.addEventListener("click",()=>{material=b.dataset.material;render();}));
  root.querySelectorAll("[data-delivery]").forEach(b=>b.addEventListener("click",()=>{delivery=b.dataset.delivery;render();}));
  const fields={"hc-alloy":"alloy","hc-cell":"cell","hc-foil":"foil","hc-packs":"packs","hc-sheets":"sheets","hc-length":"length","hc-height":"height","hc-qty":"qty","hc-n-cell":"nCell","hc-n-height":"nHeight","hc-n-qty":"nQty"};
  Object.keys(fields).forEach(id=>{const e=root.querySelector("#"+id);if(e)e.addEventListener("input",()=>{s[fields[id]]=e.value;calc();});});
  ["perforation","oxidation"].forEach(k=>{const e=root.querySelector("#hc-"+k);if(e)e.addEventListener("change",()=>{s[k]=e.checked;calc();});});
  root.querySelector("#hc-copy").addEventListener("click",copy);
  calc();
 }
 function renderAl(){
  const alloy=opts([["AMg2","АМг2-Н / 5052"],["5056","5056"],["A5T","А5Т / 3003 / 1050"]],s.alloy);
  const cell=opts(cells.map(v=>[v,v.replace(".",",")+" мм"]),s.cell);
  const foil=opts([["0.020","0,020 мм"],["0.023","0,023 мм"],["0.030","0,030 мм"],["0.040","0,040 мм"],["0.050","0,050 мм"]],s.foil);
  return '<div class="hc-calc-panel"><div class="hc-calc-grid"><div class="hc-field"><label for="hc-alloy">'+T.alloy+'</label><select id="hc-alloy">'+alloy+'</select></div><div class="hc-field"><label for="hc-cell">'+T.cell+'</label><select id="hc-cell">'+cell+'</select></div><div class="hc-field"><label for="hc-foil">'+T.foil+'</label><select id="hc-foil">'+foil+'</select></div></div><div class="hc-checks"><label class="hc-check"><input id="hc-perforation" type="checkbox" '+(s.perforation?"checked":"")+'> '+T.perforation+'</label><label class="hc-check"><input id="hc-oxidation" type="checkbox" '+(s.oxidation?"checked":"")+'> '+T.oxidation+'</label></div><div class="hc-segments" role="group" aria-label="'+T.supply+'"><button class="hc-segment" type="button" data-delivery="package" aria-pressed="'+(delivery==="package")+'">'+T.packs+'</button><button class="hc-segment" type="button" data-delivery="panel" aria-pressed="'+(delivery==="panel")+'">'+T.panels+'</button></div>'+(delivery==="package"?renderPackages():renderPanels())+'<div class="hc-results" aria-live="polite"><h3>'+T.results+' — '+T.al+'</h3><div class="hc-result-grid" id="hc-results"></div><div class="hc-help" id="hc-note" style="color:#d0d0d0;margin-top:12px"></div><button class="hc-copy" type="button" id="hc-copy">'+T.copy+'</button></div></div>';
 }
 function renderPackages(){
  return '<div class="hc-calc-grid"><div class="hc-field"><label for="hc-packs">'+T.packCount+'</label><input id="hc-packs" type="number" min="1" step="1" value="'+s.packs+'"></div><div class="hc-field"><label for="hc-sheets">'+T.sheets+'</label><input id="hc-sheets" type="number" min="1" step="1" value="'+s.sheets+'" placeholder="—"></div></div><div class="hc-dimensions"><div class="hc-dimension"><span>'+T.packageSize+'</span><strong>640 × 480 мм</strong></div></div>';
 }
 function renderPanels(){
  return '<div class="hc-calc-grid"><div class="hc-field"><label for="hc-length">'+T.length+', мм</label><input id="hc-length" type="number" min="1" step="1" value="'+s.length+'"></div><div class="hc-field"><label for="hc-height">'+T.height+', мм</label><input id="hc-height" type="number" min="3" max="100" step="1" value="'+s.height+'"><small>'+T.minHeight+'</small></div><div class="hc-field"><label for="hc-qty">'+T.quantity+'</label><input id="hc-qty" type="number" min="1" step="1" value="'+s.qty+'"></div></div><div class="hc-dimensions"><div class="hc-dimension"><span>'+T.width+'</span><strong>500 мм</strong></div></div>';
 }
 function renderNomex(){
  return '<div class="hc-calc-panel"><div class="hc-calc-grid"><div class="hc-field"><label>'+T.paper+'</label><input value="Nomex 412" readonly></div><div class="hc-field"><label>'+T.thickness+'</label><input value="0,05 мм" readonly></div><div class="hc-field"><label for="hc-n-cell">'+T.cell+'</label><select id="hc-n-cell">'+opts(cells.map(v=>[v,v.replace(".",",")+" мм"]),s.nCell)+'</select></div><div class="hc-field"><label for="hc-n-height">'+T.height+', мм</label><input id="hc-n-height" type="number" min="3" max="100" step="1" value="'+s.nHeight+'"><small>'+T.minHeight+'</small></div><div class="hc-field"><label for="hc-n-qty">'+T.quantity+'</label><input id="hc-n-qty" type="number" min="1" step="1" value="'+s.nQty+'"></div></div><div class="hc-dimensions"><div class="hc-dimension"><span>'+T.width+'</span><strong>330 мм</strong></div><div class="hc-dimension"><span>'+T.fixedLength+'</span><strong>1200 мм</strong></div></div><div class="hc-results" aria-live="polite"><h3>'+T.results+' — '+T.nomex+'</h3><div class="hc-result-grid" id="hc-results"></div><button class="hc-copy" type="button" id="hc-copy">'+T.copy+'</button></div></div>';
 }
 function calc(){
  const out=root.querySelector("#hc-results");if(!out)return;
  let summary="",note="",html="";
  if(material==="al"&&delivery==="panel"){
   const L=Number(s.length),H=Number(s.height),Q=Number(s.qty),C=Number(s.cell),vL=L>0,vH=H>=3&&H<=100,vQ=Number.isInteger(Q)&&Q>0;
   [["hc-length",vL],["hc-height",vH],["hc-qty",vQ]].forEach(x=>root.querySelector("#"+x[0])?.setAttribute("aria-invalid",String(!x[1])));
   if(!vL||!vH||!vQ){out.innerHTML=result(T.area,"—","м²")+result(T.volume,"—","м³");root.dataset.summary="";const n=root.querySelector("#hc-note");n.textContent=!vH?T.heightError:!vL?T.lengthError:T.qtyError;return;}
   const N=Math.ceil(L/(.87*C)),actual=N*.87*C,diff=actual-L,area=.5*H/1000*Q,volume=area*actual/1000;
   html=result(T.sheetsCalc,fmt(N,0),"листів")+result(T.area,fmt(area,4),"м²")+result(T.volume,fmt(volume,5),"м³");
   summary=T.material+": "+T.al+"\n"+T.format+": "+T.panels+"\n"+T.alloy+": "+s.alloy+"\n"+T.cell+": "+s.cell+" мм\n"+T.foil+": "+s.foil+" мм\n"+T.perforation+": "+(s.perforation?T.yes:T.no)+"\n"+T.oxidation+": "+(s.oxidation?T.yes:T.no)+"\n"+T.height+": "+H+" мм\n"+T.length+": "+L+" мм\n"+T.sheetsCalc+": "+N+"\n"+T.actualLength+": "+fmt(actual,2)+" мм\n"+T.quantity+": "+Q+"\n"+T.area+": "+fmt(area,4)+" м²\n"+T.volume+": "+fmt(volume,5)+" м³";
  }else if(material==="al"){
   const P=Number(s.packs),S=Number(s.sheets),vP=Number.isInteger(P)&&P>0,vS=Number.isInteger(S)&&S>0;
   root.querySelector("#hc-packs")?.setAttribute("aria-invalid",String(!vP));root.querySelector("#hc-sheets")?.setAttribute("aria-invalid",String(!vS));
   if(!vP||!vS){out.innerHTML=result(T.area,"—","м²")+result(T.volume,"—","м³");root.dataset.summary="";root.querySelector("#hc-note").textContent=!vS?T.sheetsError:T.qtyError;return;}
   // PACKAGE RESULTS: area and volume are intentionally not calculated for now.
   // To enable either calculation later, add its approved formula here and replace the corresponding placeholder below.
   // Keep the result fields visible even while calculation is disabled.
   html=result(T.area,"—",T.notCalc)+result(T.volume,"—",T.notCalc);note=T.packageNote;
   summary=T.material+": "+T.al+"\n"+T.format+": "+T.packs+"\n"+T.alloy+": "+s.alloy+"\n"+T.cell+": "+s.cell+" мм\n"+T.foil+": "+s.foil+" мм\n"+T.perforation+": "+(s.perforation?T.yes:T.no)+"\n"+T.oxidation+": "+(s.oxidation?T.yes:T.no)+"\n"+T.packCount+": "+P+"\n"+T.sheets+": "+S+"\n"+T.packageSize+": 640 × 480 мм\n"+T.area+": "+T.notCalc+"\n"+T.volume+": "+T.notCalc+" — "+T.packageNote;
  }else{
   const H=Number(s.nHeight),Q=Number(s.nQty),C=Number(s.nCell),vH=H>=3&&H<=100,vQ=Number.isInteger(Q)&&Q>0;
   root.querySelector("#hc-n-height")?.setAttribute("aria-invalid",String(!vH));root.querySelector("#hc-n-qty")?.setAttribute("aria-invalid",String(!vQ));
   if(!vH||!vQ){out.innerHTML=result(T.area,"—","м²")+result(T.volume,"—","м³");root.dataset.summary="";return;}
   const area=.33*1.2*Q,volume=area*H/1000;html=result(T.area,fmt(area,4),"м²")+result(T.volume,fmt(volume,5),"м³");
   summary=T.material+": "+T.nomex+"\n"+T.paper+": Nomex 412\n"+T.thickness+": 0,05 мм\n"+T.cell+": "+C+" мм\n"+T.width+": 330 мм\n"+T.fixedLength+": 1200 мм\n"+T.height+": "+H+" мм\n"+T.quantity+": "+Q+"\n"+T.area+": "+fmt(area,4)+" м²\n"+T.volume+": "+fmt(volume,5)+" м³";
  }
  out.innerHTML=html;const noteEl=root.querySelector("#hc-note");if(noteEl)noteEl.textContent=note;root.dataset.summary=summary;
 }
 async function copy(){
  calc();const text=root.dataset.summary;if(!text)return;
  try{await navigator.clipboard.writeText(T.request+"\n"+text);const b=root.querySelector("#hc-copy");b.textContent=T.copied;window.setTimeout(()=>b.textContent=T.copy,1800);}
  catch(e){const b=root.querySelector("#hc-copy");b.textContent=en?"Clipboard access unavailable.":"Доступ до буфера обміну недоступний.";}
 }
 render();
})();