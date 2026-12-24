<script>
let language='uk';const langBtn=document.getElementById('lang');
function setLanguage(next){language=next;document.documentElement.lang=next;document.querySelectorAll('[data-ua]').forEach(el=>{const v=el.dataset[next];if(v!==undefined)el.textContent=v});langBtn.textContent=next==='uk'?'EN':'UA';}
langBtn.addEventListener('click',()=>setLanguage(language==='uk'?'en':'uk'));
document.getElementById('menu').addEventListener('click',()=>document.getElementById('nav').classList.toggle('open'));
document.querySelectorAll('#nav a').forEach(a=>a.addEventListener('click',()=>document.getElementById('nav').classList.remove('open')));
document.getElementById('year').textContent=new Date().getFullYear();
</script>