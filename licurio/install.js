/* Only in the web-app version: offline copy and the "put it on your Home Screen" button. */
(()=>{
'use strict';
if('serviceWorker'in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
const ua=navigator.userAgent,ios=/iP(hone|ad|od)/.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
if(navigator.standalone===true||matchMedia('(display-mode: standalone),(display-mode: fullscreen)').matches)return;
const WORDS={
 ro:{put:'Pune-\u2060l pe ecranul principal',title:'Pe ecranul principal',s1:'Apasă butonul „Partajați”. Dacă nu-\u2060l vezi, e în meniul paginii.',s2:'Alege „Adăugați la ecranul principal”.',s3:'Lasă pornit „Deschideți ca aplicație web”, apoi apasă „Adăugați”.',note:'Merge din Safari. Dacă ești în altă aplicație, deschide linkul în Safari.',ok:'Am înțeles'},
 en:{put:'Add to Home Screen',title:'On your Home Screen',s1:'Tap the Share button. If you cannot see it, it is in the page menu.',s2:'Choose “Add to Home Screen”.',s3:'Keep “Open as Web App” on, then tap “Add”.',note:'This works from Safari. If you are in another app, open the link in Safari.',ok:'Got it'}};
const w=()=>WORDS[document.documentElement.lang]||WORDS.en,$=i=>document.getElementById(i);
const b=document.createElement('button');b.id='inst';b.className='side';b.hidden=true;
b.innerHTML='<svg class="i" viewBox="0 0 24 24"><path d="M12 3v11M7.500 9.500 12 14l4.500-4.500M5 20h14"/></svg><span></span>';
$('row').after(b);
const box=document.createElement('div');box.id='add';box.hidden=true;
box.innerHTML='<section class="card mid" role="dialog" aria-labelledby="addT" tabindex="-1"><h2 id="addT"></h2><ol><li><svg class="i" viewBox="0 0 24 24"><path d="M12 15V3.500M8 7l4-4 4 4M7 10.500H5.500V21h13V10.500H17"/></svg><span></span></li><li><svg class="i" viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.500v7M8.500 12h7"/></svg><span></span></li><li><svg class="i" viewBox="0 0 24 24"><path d="M5 12.500 10 17.500 19 7"/></svg><span></span></li></ol><p></p><button class="big"></button></section>';
document.body.append(box);
let ask=null;
const paint=()=>{const t=w(),s=box.querySelectorAll('span');b.lastChild.textContent=t.put;$('addT').textContent=t.title;s[0].textContent=t.s1;s[1].textContent=t.s2;s[2].textContent=t.s3;box.querySelector('p').textContent=t.note;box.querySelector('.big').textContent=t.ok;b.hidden=!(ios||ask)};
const close=()=>{box.hidden=true};
b.addEventListener('click',async()=>{
  if(ask){const a=ask;ask=null;a.prompt();try{await a.userChoice}catch{}paint();return}
  paint();box.hidden=false;box.firstChild.focus({preventScroll:true});
});
box.addEventListener('click',e=>{if(e.target===box||e.target.closest('.big'))close()});
box.addEventListener('keydown',e=>e.stopPropagation());
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e;paint()});
addEventListener('appinstalled',()=>{ask=null;b.hidden=true});
new MutationObserver(paint).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
paint();
})();
