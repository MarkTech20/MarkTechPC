/* Licurio: an original one-tap flying game. Plain script, no libraries, no build step. */
(()=>{
'use strict';
const $=i=>document.getElementById(i);
const cv=$('c'),g=cv.getContext('2d',{alpha:false});
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const H=640,FLOOR=H-46,R=13,TAU=Math.PI*2,GRAV=1450,STEP=256;
let W=360,k=1;

/* ---------- words ---------- */
const roN=(n,one,many)=>n===1?`1 ${one}`:`${n}${n>0&&(n%100===0||n%100>19)?' de':''} ${many}`;
const enN=(n,one,many)=>`${n} ${n===1?one:many}`;
const WORDS={
en:{
  title:'Licurio',how:'Tap, click or press Space to flap. Five dewdrops give you a shield.',
  fly:'Fly',again:'Fly again',resume:'Keep flying',loading:'Loading…',
  paused:'Paused',pausedMsg:'Your firefly is right where you left it.',over:'Lights out',record:'New best!',
  score:'score',best:'best',dew:'dew',shop:'Fireflies',back:'Back',music:'Music',other:'Română',otherLang:'ro',
  run:n=>`Pass ${enN(n,'gate','gates')} in one flight`,drops:n=>`Collect ${enN(n,'dewdrop','dewdrops')} in one flight`,
  sum:n=>`Pass ${enN(n,'gate','gates')} in total`,shield:n=>n===1?'Survive a hit with your shield':`Survive ${n} hits with your shield`,
  plus:n=>`+${n} dew`,goalDone:n=>`Goal done! +${n} dew`,
  ranks:['Spark','Lantern','Star','Sunrise'],rank:r=>`Rank: ${r}.`,next:(n,r)=>`${enN(n,'more point','more points')} to reach ${r}.`,top:'That is the highest rank.',
  offer:'Light up again?',offerMsg:n=>`Carry on from ${enN(n,'point','points')}.`,offerAd:'Watch an ad to fly on',offerDew:n=>`Use ${n} dew to fly on`,offerNo:'End this flight',
  adNone:'No ad is available right now. Try again later.',adBlock:'The ad could not load. An ad blocker may be stopping it.',
  gift:n=>`Watch an ad for ${n} dew`,giftWait:s=>`Next gift in ${s}`,gifted:n=>`You got ${n} dew!`,
  using:'Chosen',use:'Choose',need:n=>`Collect ${n} more dew to unlock this one.`,
  zones:['Dusk','Night','Dawn','Morning','Blue hour'],
  hint:'Tap again and again to stay up',meter:n=>`Shield: ${n} of 5 dewdrops`,sound:'Sound',pause:'Pause',
  names:{licu:'Licu',mint:'Minty',ember:'Ember',acorn:'Acorn',petal:'Petal',frost:'Frost',moon:'Luna',queen:'Queen'}},
ro:{
  title:'Licurio',how:'Atinge, dă clic sau apasă Space ca să bați din aripi. Cinci picături de rouă îți dau un scut.',
  fly:'Zboară',again:'Încă o dată',resume:'Continuă',loading:'Se încarcă…',
  paused:'Pauză',pausedMsg:'Licuriciul te așteaptă exact unde ai rămas.',over:'S-\u2060a stins lumina',record:'Record nou!',
  score:'scor',best:'record',dew:'rouă',shop:'Licurici',back:'Înapoi',music:'Muzică',other:'English',otherLang:'en',
  run:n=>`Treci de ${roN(n,'obstacol','obstacole')} într-\u2060un zbor`,drops:n=>`Adună ${roN(n,'picătură','picături')} într-\u2060un zbor`,
  sum:n=>`Treci de ${roN(n,'obstacol','obstacole')} în total`,shield:n=>n===1?'Scapă de o lovitură cu scutul':`Scapă de ${roN(n,'lovitură','lovituri')} cu scutul`,
  plus:n=>`+${roN(n,'picătură','picături')}`,goalDone:n=>`Misiune îndeplinită! +${roN(n,'picătură','picături')}`,
  ranks:['Scânteie','Felinar','Stea','Răsărit'],rank:r=>`Rang: ${r}.`,next:(n,r)=>`Încă ${roN(n,'punct','puncte')} până la ${r}.`,top:'Acesta e cel mai înalt rang.',
  offer:'Te aprinzi din nou?',offerMsg:n=>`Continui de la ${roN(n,'punct','puncte')}.`,offerAd:'Vezi o reclamă și continui',offerDew:n=>`Dai ${roN(n,'picătură','picături')} și continui`,offerNo:'Închei zborul',
  adNone:'Nu e nicio reclamă disponibilă acum. Încearcă mai târziu.',adBlock:'Reclama nu s-a încărcat. Poate o oprește un program de blocare.',
  gift:n=>`Vezi o reclamă: +${roN(n,'picătură','picături')}`,giftWait:s=>`Următorul cadou în ${s}`,gifted:n=>`Ai primit ${roN(n,'picătură','picături')}!`,
  using:'Ales',use:'Alege',need:n=>`Mai adună ${roN(n,'picătură','picături')} ca să-\u2060l deblochezi.`,
  zones:['Apus','Noapte','Zori','Dimineață','Ora albastră'],
  hint:'Atinge de mai multe ori ca să rămâi în aer',meter:n=>`Scut: ${n} din 5 picături`,sound:'Sunet',pause:'Pauză',
  names:{licu:'Licu',mint:'Mentă',ember:'Jar',acorn:'Ghindă',petal:'Petală',frost:'Brumă',moon:'Luna',queen:'Regina'}}
};
let lang='en',tx=WORDS.en;

/* ---------- characters, goals, times of day ---------- */
const SKINS=[
 {id:'licu',cost:0,glow:'#ffe98a',tail:'#ffd34d',core:'#fff7cf',ring:'#d98a2b',body:'#5a2140',head:'#7c2f4f',wing:'#fff4e2',wing2:'#ffd9c2',acc:''},
 {id:'mint',cost:30,glow:'#a8f5cf',tail:'#7fe3b5',core:'#e9fff4',ring:'#3c9c78',body:'#1f4a47',head:'#2f6b60',wing:'#e6fff3',wing2:'#bdeed8',acc:'leaf'},
 {id:'ember',cost:80,glow:'#ff9d6b',tail:'#ff7a45',core:'#ffe0b8',ring:'#b5402a',body:'#2d2230',head:'#463347',wing:'#ffe3d2',wing2:'#ffb997',acc:'scarf'},
 {id:'acorn',cost:150,glow:'#ffd08a',tail:'#f2a94b',core:'#fff0cf',ring:'#a8692a',body:'#5b3a24',head:'#9a6a42',wing:'#fff0d6',wing2:'#f0cf9f',acc:'acorn'},
 {id:'petal',cost:250,glow:'#ffb3d1',tail:'#ff8fbb',core:'#ffe9f3',ring:'#c44f86',body:'#6b2350',head:'#93386d',wing:'#ffeaf4',wing2:'#ffc4dd',acc:'flower'},
 {id:'frost',cost:400,glow:'#b9ecff',tail:'#8fd8f7',core:'#f3fcff',ring:'#4b97bd',body:'#7fb4cc',head:'#b7dcea',wing:'#ffffff',wing2:'#cfeefb',acc:'ice'},
 {id:'moon',cost:600,glow:'#d9d4ff',tail:'#c3bbf2',core:'#f7f5ff',ring:'#6f66b0',body:'#2a2c5c',head:'#454a8c',wing:'#f1efff',wing2:'#cdc8f0',acc:'cap'},
 {id:'queen',cost:1000,glow:'#ffe27a',tail:'#ffc928',core:'#fffbe0',ring:'#c78a10',body:'#7a1f3d',head:'#a32d4f',wing:'#fff8d9',wing2:'#ffe08a',acc:'crown'}];
const skinOf=id=>SKINS.find(s=>s.id===id)||SKINS[0];
const GOALS=[['run',3,5],['drops',3,5],['sum',15,10],['run',8,10],['shield',1,15],['drops',8,15],['run',15,20],['sum',60,25],['shield',3,25],['run',25,30],
 ['drops',20,30],['sum',150,40],['run',40,50],['shield',8,50],['drops',35,50],['run',60,75],['sum',400,75],['run',80,100],['drops',60,100],['run',100,150]];
const RANKS=[10,25,50,100];
const REVIVE=15,GIFT=25,GIFT_EVERY=300e3,OFFER_EVERY=90e3,MID_EVERY=180e3;
// Each time of day: sky top, sky bottom, disc, far hills, haze, ground, stars 0..1
const ZONES=[
 ['#7a2348','#f58a5b','#ffe0a0','#d9605a','#a63a55','#4a1737',0],
 ['#0f3a4a','#3f9a97','#e9fbe8','#2b7a80','#1b5a68','#0d2f40',1],
 ['#a8527a','#ffd3b0','#fff6dc','#e793a0','#c0648a','#5c2550',.1],
 ['#2f7d78','#f4d98a','#fff8d8','#c9b56a','#7d9660','#2a4a45',0],
 ['#1d3566','#7d8fc4','#f3efff','#56699f','#35467c','#16234a',1]];
const mix=(a,b,t)=>{const p=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),x=p(a),y=p(b);const m=1.1*t*(1-t);return`rgb(${x.map((v,i)=>{const c=v+(y[i]-v)*t;return Math.round(c+([92,58,128][i]-c)*m)})})`}; // a touch of violet keeps the change of light from going grey
const hash=n=>{const x=Math.sin(n*127.1+31.7)*43758.5453;return x-Math.floor(x)};
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));

/* ---------- saved progress ---------- */
const KEY='licurio-save',OLD='licurici-best',HELD='licurio-flight',APP=!!window.LICURIO_APP;
const blank=()=>({v:1,best:0,dew:0,own:['licu'],skin:'licu',goal:0,prog:0,runs:0,snd:1,mus:1,lang:'',gift:0});
let prof=blank(),sdk=null,dataOff=false;
function tidy(o){
  const p=blank();if(!o||typeof o!=='object')return p;
  const int=(v,m=1e9)=>Number.isFinite(+v)?clamp(Math.floor(+v),0,m):0;
  for(const f of['best','dew','goal','prog','runs'])p[f]=int(o[f]);
  p.gift=int(o.gift,Date.now());
  if(Array.isArray(o.own))p.own=SKINS.filter(s=>!s.cost||o.own.includes(s.id)).map(s=>s.id);
  if(p.own.includes(o.skin))p.skin=o.skin;
  p.snd=o.snd===0?0:1;p.mus=o.mus===0?0:1;p.lang=WORDS[o.lang]?o.lang:'';
  return p;
}
function load(){
  let s=null,old=0,kit=false;
  if(sdk&&!dataOff)try{s=sdk.data.getItem(KEY);kit=!!s}catch{dataOff=true}
  if(!s)try{s=localStorage.getItem(KEY);old=+localStorage.getItem(OLD)||0}catch{}
  let o=null;try{o=s&&JSON.parse(s)}catch{}
  const p=tidy(o);p.best=Math.max(p.best,clamp(Math.floor(old),0,1e9));return{p,kit:kit&&!!o};
}
function save(){
  const s=JSON.stringify(prof);
  if(sdk&&!dataOff)try{sdk.data.setItem(KEY,s);return}catch{dataOff=true}
  try{localStorage.setItem(KEY,s)}catch{}
}

/* ---------- CrazyGames SDK (absent elsewhere: the game simply runs without ads) ---------- */
let adsOff=false,adBusy=false,adSeq=0,adMute=false,extMute=false,lastAd=Date.now(),lastOffer=-1e12,live=false,flights=0;
const tell=f=>{if(sdk)try{sdk.game[f]()}catch{}};
function gameplay(on){if(on===live)return;live=on;tell(on?'gameplayStart':'gameplayStop')}
const adsOn=()=>!!sdk&&!adsOff;
function showAd(type){
  return new Promise(done=>{
    if(!adsOn()||adBusy){done({ok:false,code:'other'});return}
    const id=++adSeq;let open=true,timer=0,late=0,started=false;adBusy=true;$('busy').hidden=false;
    const end=(ok,code='')=>{
      if(!open)return;open=false;clearTimeout(timer);adBusy=false;adMute=false;$('busy').hidden=true;mixAudio();
      if(ok||started)lastAd=Date.now();
      if(code==='adsDisabled'||code==='adblock')adsOff=true;
      done({ok,code});
    };
    const free=()=>{clearTimeout(late);adBusy=false;adMute=false;$('busy').hidden=true;lastAd=Date.now();mixAudio();if(cardOpen)card(cardOpen)};
    timer=setTimeout(()=>end(false,'timeout'),20000);
    try{
      sdk.ad.requestAd(type,{
        adStarted(){
          if(id!==adSeq)return;
          adMute=true;mixAudio();
          if(!open){adBusy=true;$('busy').hidden=false;pause();late=setTimeout(free,240000);return}
          started=true;clearTimeout(timer);timer=setTimeout(()=>end(false,'timeout'),240000);
        },
        adFinished(){if(open)end(true);else if(id===adSeq){if(type==='rewarded'){prof.dew+=GIFT;save()}free()}},
        adError(e){if(open)end(false,e&&e.code||'other');else if(id===adSeq)free()}
      });
    }catch(e){end(false,e&&e.code||'other')}
  });
}
async function bootSDK(){
  const c=window.CrazyGames&&window.CrazyGames.SDK;if(!c)return;
  try{await c.init()}catch{return}
  if(c.environment!=='local'&&c.environment!=='crazygames')return;
  sdk=c;tell('loadingStart');
  try{extMute=!!c.game.settings?.muteAudio;c.game.addSettingsChangeListener(s=>{extMute=!!(s&&s.muteAudio);mixAudio()})}catch{}
  try{c.ad.hasAdblock().then(b=>{if(b)adsOff=true},()=>{})}catch{}
}
const locale=()=>{let l='';try{l=sdk?.user?.systemInfo?.locale||''}catch{}return l||(sdk?'en':navigator.language||'en')};
function setLang(){lang=prof.lang||(/^ro\b/i.test(locale())?'ro':'en');tx=WORDS[lang];document.documentElement.lang=lang}

/* ---------- sound: everything is synthesised here, including the music ---------- */
let ac=null,out,sfxBus,musBus,musTone,noiseBuf;
function audioInit(){
  if(ac)return;
  try{
    ac=new(window.AudioContext||window.webkitAudioContext)();
    out=ac.createGain();const lim=ac.createDynamicsCompressor();lim.threshold.value=-10;lim.ratio.value=8;out.connect(lim).connect(ac.destination);
    sfxBus=ac.createGain();sfxBus.gain.value=.9;sfxBus.connect(out);
    musBus=ac.createGain();musBus.gain.value=.0001;musTone=ac.createBiquadFilter();musTone.type='lowpass';musTone.frequency.value=900;
    musTone.connect(musBus).connect(out);
    const n=ac.sampleRate,ir=ac.createBuffer(2,Math.floor(n*1.7),n);
    for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,2.6)}
    const rev=ac.createConvolver(),wet=ac.createGain();wet.gain.value=.2;rev.buffer=ir;musTone.connect(rev).connect(wet).connect(musBus);
    noiseBuf=ac.createBuffer(1,n,n);const d=noiseBuf.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;
    setInterval(musicTick,120);
  }catch{ac=null}
  mixAudio();
}
const quiet=()=>!prof.snd||extMute||adMute||document.hidden;
function mixAudio(){
  if(!ac)return;const now=ac.currentTime,q=quiet();
  out.gain.cancelScheduledValues(now);out.gain.setTargetAtTime(q?0:1,now,.02);
  const m=S&&S.mode,on=prof.mus?(m==='play'||m==='count'?.62:.4):0;
  musBus.gain.setTargetAtTime(on,now,.25);musTone.frequency.setTargetAtTime(m==='play'?7000:1100,now,.3);
  try{if(document.hidden||adMute){if(ac.state==='running')ac.suspend().catch(()=>{})}else if(ac.state!=='running')ac.resume().catch(()=>{})}catch{}
}
function unlock(){audioInit();if(ac&&ac.state!=='running'&&!document.hidden&&!adMute)try{ac.resume().catch(()=>{})}catch{}}
function tone(f,d,o={}){
  if(!ac||quiet()||ac.state!=='running')return;
  const t=ac.currentTime+(o.at||0),s=ac.createOscillator(),a=ac.createGain();
  s.type=o.type||'sine';s.frequency.setValueAtTime(f,t);if(o.to)s.frequency.exponentialRampToValueAtTime(o.to,t+d);
  a.gain.setValueAtTime(.0001,t);a.gain.exponentialRampToValueAtTime(o.vol||.1,t+.006);a.gain.exponentialRampToValueAtTime(.0001,t+d);
  s.connect(a).connect(sfxBus);s.start(t);s.stop(t+d+.02);
}
function hiss(d,f,vol,type='bandpass'){
  if(!ac||quiet()||ac.state!=='running')return;
  const t=ac.currentTime,s=ac.createBufferSource(),b=ac.createBiquadFilter(),a=ac.createGain();
  s.buffer=noiseBuf;b.type=type;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(f*.5,t+d);
  a.gain.setValueAtTime(vol,t);a.gain.exponentialRampToValueAtTime(.0001,t+d);
  s.connect(b).connect(a).connect(sfxBus);s.start(t,Math.random()*.6);s.stop(t+d+.02);
}
const bellTone=(f,at=0,vol=.13)=>{tone(f,.5,{vol,at});tone(f*3,.12,{vol:vol*.22,at})};
const LADDER=[392,440,494,587,659,784,880,988];
const sfx={
  flap(){hiss(.09,1100,.07);tone(300,.07,{to:410,vol:.05})},
  pass(n){bellTone(LADDER[n%8]);if(n%10===0)[784,988,1175].forEach((f,i)=>bellTone(f,.08+i*.08,.1))},
  dew(){tone(1180,.1,{to:1760,vol:.08});tone(2350,.07,{vol:.025,at:.05})},
  ready(){[1047,1319,1568].forEach((f,i)=>tone(f,.22,{vol:.06,at:.08+i*.06}))},
  crack(){tone(760,.24,{type:'triangle',to:260,vol:.14});hiss(.16,2600,.12,'highpass')},
  hit(){tone(190,.3,{type:'triangle',to:58,vol:.26});hiss(.22,420,.3,'lowpass')},
  goal(){[784,988,1175,1568].forEach((f,i)=>bellTone(f,i*.09,.11))},
  buy(){[587,880].forEach((f,i)=>bellTone(f,i*.1,.14))},
  tick(){tone(620,.05,{vol:.05})}
};
// A slow waltz in G. Harmony is fixed, the tune is grown from short rhythms, so it never repeats exactly.
const hz=m=>440*Math.pow(2,(m-69)/12);
const CHORDS=[[43,[59,62,69],[67,71,74]],[40,[55,59,66],[64,67,71]],[36,[55,59,64],[64,67,72]],[38,[57,62,64],[62,66,69]]];
const SCALE=[67,69,71,74,76,79,81,83],RHYTHMS=[[1,0,0,1,0,1,1,0,0,0,0,0],[1,0,1,1,0,0,1,0,0,1,0,0],[0,0,1,1,0,1,1,0,0,0,0,0],[1,0,0,0,0,1,1,0,1,0,0,0]];
const rnd=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const EIGHTH=.31;let mStep=0,mNext=0,mTune=[],mShift=0;
function compose(part){
  const r=rnd(part*977+13),a=RHYTHMS[Math.floor(r()*4)],b=RHYTHMS[Math.floor(r()*4)];let i=2+Math.floor(r()*3);mTune=[];
  for(let half=0;half<4;half++)(half%2?b:a).forEach(h=>{if(!h){mTune.push(0);return}i=clamp(i+Math.floor(r()*5)-2,0,7);mTune.push(SCALE[i])});
  mTune[42]=[71,69,67,74][part%4];
}
function voice(c,bus,f,t,d,vol,type,attack){
  const s=c.createOscillator(),a=c.createGain();s.type=type;s.frequency.value=f;
  a.gain.setValueAtTime(.0001,t);a.gain.exponentialRampToValueAtTime(vol,t+attack);a.gain.exponentialRampToValueAtTime(.0001,t+d);
  s.connect(a).connect(bus);s.start(t);s.stop(t+d+.03);
}
function musicStep(c,bus,n,t){
  const bar=Math.floor(n/6),beat=n%6,part=Math.floor(n/48);
  if(n%48===0){compose(part);mShift=[0,-3,2,0,-5][Math.floor(S?S.zone:0)%5]}
  const[root,pad,arp]=CHORDS[Math.floor(bar/2)%4],up=mShift;
  if(n%12===0)for(const m of pad)voice(c,bus,hz(m+up),t,EIGHTH*13.5,.036,'triangle',.9);
  if(beat===0)voice(c,bus,hz(root+up),t,1.5,.15,'sine',.03);
  if(beat===2||beat===4)voice(c,bus,hz(arp[(bar+beat/2)%3]+up),t,.7,.034,'sine',.008);
  const m=mTune[n%48];
  if(m){voice(c,bus,hz(m+up),t,1.15,.088,'sine',.008);voice(c,bus,hz(m+up)*3,t,.2,.012,'sine',.004)}
}
function musicTick(){
  if(!ac||ac.state!=='running')return;
  if(!prof.mus||quiet()){mNext=0;return}
  const now=ac.currentTime;if(mNext<now)mNext=now+.06;
  while(mNext<now+.4){musicStep(ac,musTone,mStep++,mNext);mNext+=EIGHTH}
}

/* ---------- the flight ---------- */
let S=null;
function fresh(){
  return{mode:'idle',y:205,v:0,t:0,dist:0,score:0,dew:0,got:0,earn:0,safe:0,zone:0,obs:[],drops:[],bits:[],nextX:0,lastGap:290,n:0,cd:0,shake:0,fall:0,cont:false,taps:0,b0:prof.best,lockAt:0,trail:0,look:1,bell:2};
}
const px=()=>Math.min(W*.3,260);
function addGate(x){
  const n=S.n,gap=Math.max(150,200-n*1.4),lo=80+gap/2,hi=FLOOR-80-gap/2,was=S.lastGap;
  const y=clamp(was+(Math.random()-.5)*260,lo,hi);
  S.obs.push({x,y,gap,sway:n>=12&&n%3===0?18:0,open:n>=20&&n%5===0?36:0,ph:Math.random()*6,look:S.look=(S.look+1+Math.floor(Math.random()*3))%4,bell:S.bell=(S.bell+1+Math.floor(Math.random()*3))%4,done:false,flag:n===S.b0&&n>=3});
  const put=(f,dy=0)=>S.drops.push({x:x-STEP*(1-f),y:clamp(was+(y-was)*f*f*(3-2*f)+dy,70,FLOOR-60)});
  if(n===0)S.drops.push({x:x-128,y});
  else if(n%2===1)put(.5,(Math.random()-.5)*80);
  else if(n%4===0)for(const f of[.3,.5,.7])put(f);
  S.lastGap=y;S.n++;
}
const fill=()=>{while(S.nextX<W+80){addGate(S.nextX);S.nextX+=STEP}};
const gy=o=>o.y+Math.sin(S.t*1.7+o.ph)*o.sway;
const gg=o=>o.gap+(o.open?(1+Math.sin(S.t*2.1+o.ph))*.5*o.open:0);

function begin(wait){
  const y=S?S.y:205;S=fresh();if(!wait)S.y=clamp(y,120,330);
  S.nextX=Math.max(W+60,440);fill();flights++;
  if(wait){S.mode='count';S.cd=2.4;S.v=-300}else{S.mode='play';S.v=-400;S.taps=1;gameplay(true);sfx.flap()}
  shut();hud();mixAudio();
}
function goLive(v){S.mode='play';S.v=v;gameplay(true);mixAudio()}
function pause(auto){
  if(S.mode!=='play'&&S.mode!=='count')return;
  S.mode='pause';if(!auto)gameplay(false);keepBest();save();card('panel');mixAudio();
}
function resume(){if(S.mode!=='pause'||adBusy)return;S.mode='count';S.cd=2.4;shut();mixAudio()}
const keepBest=()=>{if(S.score>prof.best)prof.best=S.score};
const locked=()=>performance.now()<S.lockAt;
const wantMid=()=>adsOn()&&S.mode==='over'&&!S.offered&&flights>=2&&Date.now()-lastAd>=MID_EVERY&&!sdk.game.isOfflineMode;
async function launch(){
  if(adBusy||locked()||!ready)return;
  if(S.mode!=='idle'&&S.mode!=='over')return;
  if(wantMid()){await showAd('midgame');begin(true)}else begin(false);
}
function die(){
  S.mode='fall';S.fall=.6;S.shake=calm?0:.3;keepBest();save();gameplay(false);sfx.hit();burst(16,skinOf(prof.skin).tail);mixAudio();
}
function settle(){
  const now=Date.now(),can=!S.cont&&S.score>=5&&prof.runs>=2&&now-lastOffer>OFFER_EVERY&&(adsOn()||prof.dew>=REVIVE);
  if(can){lastOffer=now;S.offered=true;S.mode='offer';S.lockAt=performance.now()+350;card('offer')}else finish();
}
function finish(){
  S.mode='over';S.lockAt=performance.now()+650;prof.best=Math.max(prof.best,load().p.best);S.rec=S.score>S.b0&&S.score>=prof.best&&S.score>0;keepBest();prof.runs++;save();
  if(S.rec&&S.score>=10&&S.b0>0)tell('happytime');
  card('panel');mixAudio();
}
function revive(){
  const X=px();S.cont=true;S.obs=S.obs.filter(o=>o.done||o.x<X-60||o.x>X+130);
  const o=S.obs.find(o=>!o.done&&o.x>X);S.y=o?clamp(o.y,130,FLOOR-130):290;S.v=0;S.safe=2.6;S.mode='count';S.cd=2.4;shut();hud();mixAudio();
}
function hit(floor){
  if(S.safe>0){if(floor)S.v=-430;return}
  if(S.dew>=5){S.dew=0;S.safe=1.6;S.v=floor?-460:-260;burst(14,'#c9f4ff');sfx.crack();hud();bump('shield');return}
  die();
}
function flap(){
  if(!S||adBusy)return;
  if(S.mode==='play'){S.v=-415;S.taps++;sfx.flap();if(!calm)S.bits.push({x:-10,y:S.y+8,vx:-60,vy:50,l:.4,c:skinOf(prof.skin).core})}
  else if(!$('shop').hidden)return;
  else if(S.mode==='idle'||S.mode==='over')launch();
  else if(S.mode==='pause')resume();
}
function burst(n,c){if(calm)return;for(let i=0;i<n;i++){const a=i/n*TAU,s=90+Math.random()*120;S.bits.push({x:0,y:S.y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:.7,c})}}

const goalNow=()=>GOALS[prof.goal]||['sum',300,60];
const goalHave=()=>{const[t,n]=goalNow();return Math.min(n,t==='run'?S.score:t==='drops'?S.got:prof.prog)};
function bump(type){
  let[t,n,r]=goalNow(),won=0;if(t!==type)return;
  if(t==='sum'||t==='shield')prof.prog++;
  while(goalHave()>=n){prof.goal++;prof.prog=0;won+=r;[t,n,r]=goalNow()} // the next goal may already be met too
  if(!won)return;
  prof.dew+=won;S.earn+=won;toast(tx.goalDone(won),2400);sfx.goal();save();
}

const touch=(x,y,l,t,r,b)=>{const dx=x-clamp(x,l,r),dy=y-clamp(y,t,b);return dx*dx+dy*dy<R*R};
function step(dt){
  if(S.mode==='pause')return;
  if(S.mode==='count'){S.cd-=dt;if(S.cd<=0)goLive(Math.min(S.v,250));return} // the world waits; a fast fall is softened, never cancelled
  S.t+=dt;S.shake=Math.max(0,S.shake-dt);
  for(const b of S.bits){b.x+=b.vx*dt;b.y+=b.vy*dt;b.l-=dt}
  if(S.bits.length)S.bits=S.bits.filter(b=>b.l>0);
  if(S.mode==='idle'){
    const m=calm?0:40*dt;S.y=205+Math.sin(S.t*2.4)*(calm?0:10);S.dist+=m;
    for(const o of S.obs){o.x-=m;if(o.x<-80)o.x=W+80}return;
  }
  if(S.mode!=='play'){
    S.y+=S.v*dt+.5*GRAV*dt*dt;S.v+=GRAV*dt;if(S.y>FLOOR-R){S.y=FLOOR-R;S.v=0}
    if(S.mode==='fall'&&(S.fall-=dt)<=0)settle();
    return;
  }
  const sp=Math.min(235,168+S.score*1.5),X=px();
  S.dist+=sp*dt;S.safe=Math.max(0,S.safe-dt);
  S.y+=S.v*dt+.5*GRAV*dt*dt;S.v=Math.min(620,S.v+GRAV*dt); // exact for any frame rate
  if(S.y<R){S.y=R;S.v=Math.max(0,S.v)}
  S.nextX-=sp*dt;fill();
  const want=Math.floor(S.score/10);if(S.zone<want)S.zone=Math.min(want,S.zone+dt*.5);
  for(const o of S.obs){
    o.x-=sp*dt;
    if(!o.done&&o.x<X){
      o.done=true;S.score++;sfx.pass(S.score);hud(true);
      if(S.score%10===0&&$('toast').className!=='on')toast(tx.zones[S.score/10%5],1500);
      bump('run');bump('sum');
    }
  }
  for(const d of S.drops){
    d.x-=sp*dt;
    if(!d.got&&Math.hypot(d.x-X,d.y-S.y)<R+15){
      d.got=true;S.got++;S.earn++;prof.dew++;sfx.dew();
      if(S.dew<5&&++S.dew===5)sfx.ready();
      if(!calm)for(let i=0;i<5;i++)S.bits.push({x:0,y:S.y,vx:(Math.random()-.3)*120,vy:-40-Math.random()*90,l:.45,c:'#c9f4ff'});
      hud();bump('drops');
    }
  }
  if(S.obs[0]&&S.obs[0].x<-160)S.obs.shift();
  while(S.drops[0]&&(S.drops[0].x<-40))S.drops.shift();
  if(!calm&&(S.trail+=dt)>.07){S.trail=0;S.bits.push({x:-14,y:S.y+4,vx:-sp*.8,vy:8,l:.5,c:skinOf(prof.skin).glow,s:2.4})}
  if(S.y>FLOOR-R){S.y=FLOOR-R;hit(true);return}
  for(const o of S.obs){
    if(o.x>X+60)break;if(o.x<X-60)continue;
    const y=gy(o),h=gg(o)/2,a=y-h,b=y+h;
    if(touch(X,S.y,o.x-13,-50,o.x+13,a-36)||touch(X,S.y,o.x-27,a-38,o.x+27,a-4)||
       touch(X,S.y,o.x-27,b+7,o.x+27,b+29)||touch(X,S.y,o.x-37,b+17,o.x+37,b+29)||touch(X,S.y,o.x-15,b+29,o.x+15,H)){hit(false);break}
  }
}

/* ---------- drawing ---------- */
const el=(c,x,y,a,b,f,r=0)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,a,b,r,0,TAU);c.fill()};
const baked=new Map();
function stamp(name,w,h,ox,oy,fn,x,y){ // draws once per size, then reuses the picture
  let s=baked.get(name);
  if(!s){s=document.createElement('canvas');s.width=Math.max(1,Math.ceil(w*k));s.height=Math.max(1,Math.ceil(h*k));const c=s.getContext('2d');c.setTransform(k,0,0,k,ox*k,oy*k);fn(c);baked.set(name,s)}
  g.drawImage(s,x-ox,y-oy,s.width/k,s.height/k);
}
const CAPS=[['#d9425a','#9c2145','#ffd9b8'],['#f0a23c','#b9652a','#fff0cf'],['#e56f9c','#a33a72','#ffe3ee'],['#5fb7a6','#2f7a78','#e4fff2']];
const BELLS=[['#9a68d0','#633a9b'],['#4a9bd4','#2a659e'],['#f3ead8','#c2aca6'],['#ef7f7a','#b04560']];
function capShape(c,x,y,w,h){c.beginPath();c.moveTo(x-w,y+h);c.bezierCurveTo(x-w,y-h*.35,x+w,y-h*.35,x+w,y+h);c.quadraticCurveTo(x,y+h*1.35,x-w,y+h);c.closePath()}
function drawCap(c,i){ // origin: top centre of the cap
  const[a,b,d]=CAPS[i];el(c,0,30,38,7,'#7d3f4e');
  capShape(c,0,3,42,26);c.fillStyle=a;c.fill();c.save();capShape(c,0,3,42,26);c.clip();
  c.fillStyle=b;c.beginPath();c.moveTo(13,-8);c.quadraticCurveTo(24,16,-4,46);c.lineTo(50,46);c.lineTo(50,-8);c.fill();
  c.strokeStyle=d;c.lineWidth=2.6;c.lineCap='round';c.globalAlpha=.9;
  for(const[u,v,l]of[[-26,22,5],[-15,13,6],[-3,8,6],[9,11,5],[21,16,5],[31,23,4]]){c.beginPath();c.moveTo(u,v);c.lineTo(u+u*.05,v+l);c.stroke()}
  c.globalAlpha=.35;c.lineWidth=3;c.beginPath();c.moveTo(-34,20);c.quadraticCurveTo(-24,4,-4,2);c.stroke();c.restore();
}
function drawStem(c){ // origin: under the cap, grows down
  c.beginPath();c.moveTo(-13,0);c.quadraticCurveTo(-10,180,-19,420);c.lineTo(-20,600);c.lineTo(20,600);c.lineTo(19,420);c.quadraticCurveTo(10,180,13,0);c.closePath();
  c.fillStyle='#fbe6c8';c.fill();c.save();c.clip();c.fillStyle='#dcb098';c.fillRect(4,0,30,600);c.fillStyle='#8d4a55';c.globalAlpha=.42;c.fillRect(-30,0,60,13);c.restore();
  c.fillStyle='#f3cfae';c.beginPath();c.ellipse(0,24,19,7,0,0,Math.PI);c.fill();
  c.strokeStyle='#e3bd9c';c.lineWidth=2;for(let y=70;y<560;y+=66){c.beginPath();c.moveTo(-5,y);c.lineTo(-5,y+18);c.stroke()}
}
function drawVine(c){ // origin: where the flower hangs, grows up
  c.fillStyle='#4a2740';c.fillRect(-8,-660,16,662);c.fillStyle='#5f3650';c.fillRect(-8,-660,5,662);
  c.strokeStyle='#4f7f4c';c.lineWidth=7;c.lineCap='round';c.beginPath();c.moveTo(0,0);for(let q=0;q>-660;q-=8)c.lineTo(Math.sin(q*.055)*9,q);c.stroke();
  for(let q=-32,i=0;q>-650;q-=44,i++){const s=i%2?1:-1;el(c,s*13,q,12,5.5,i%2?'#7db566':'#639a58',s*.55);el(c,s*14,q-1,6,1.6,'#a9d68a',s*.55)}
}
function drawBell(c,i){ // origin: middle of the rim
  const[a,b]=BELLS[i],p=()=>{c.beginPath();c.moveTo(-9,-40);c.bezierCurveTo(-28,-34,-18,-14,-32,-3);c.quadraticCurveTo(-20,3,-11,-4);c.quadraticCurveTo(0,5,11,-4);c.quadraticCurveTo(20,3,32,-3);c.bezierCurveTo(18,-14,28,-34,9,-40);c.closePath()};
  p();c.strokeStyle='#3b1430';c.lineWidth=3;c.lineJoin='round';c.stroke();c.fillStyle=a;c.fill();c.save();p();c.clip();
  c.fillStyle=b;c.beginPath();c.moveTo(2,-44);c.quadraticCurveTo(4,-14,12,6);c.lineTo(40,6);c.lineTo(40,-44);c.fill();
  c.strokeStyle='#fff';c.globalAlpha=.35;c.lineWidth=2.4;c.beginPath();c.moveTo(-13,-32);c.quadraticCurveTo(-14,-16,-22,-6);c.stroke();c.restore();
  el(c,0,-40,12,6,'#639a58');
}
function drawDrop(c){
  const p=()=>{c.beginPath();c.moveTo(0,-14);c.bezierCurveTo(4,-5,10.5,0,10.5,4);c.arc(0,4,10.5,0,Math.PI);c.bezierCurveTo(-10.5,0,-4,-5,0,-14);c.closePath()};
  c.globalAlpha=.28;el(c,0,2,18,18,'#e6fbff');c.globalAlpha=1;p();c.lineWidth=3.4;c.lineJoin='round';c.strokeStyle='#2b6f86';c.stroke();c.fillStyle='#bdeeff';c.fill();
  c.save();p();c.clip();el(c,4,7,10,9,'#8fd9f5');c.restore();el(c,-3.6,3,2.7,4.4,'#fff',.4);
}
function layer(speed,gap,fn){const off=S.dist*speed,a=Math.floor(off/gap)-1;for(let i=a;i*gap-off<W+gap;i++)fn(i*gap-off,hash(i+speed*99),i)}
function sky(){
  const z=Math.floor(S.zone),f=S.zone-z,A=ZONES[z%5],B=ZONES[(z+1)%5];
  const P=A.map((c,i)=>i===6?c+(B[i]-c)*f:f?mix(c,B[i],f):c),X=W*.66;
  const s=g.createLinearGradient(0,0,0,FLOOR);s.addColorStop(0,P[0]);s.addColorStop(1,P[1]);g.fillStyle=s;g.fillRect(-20,-20,W+40,H+40);
  if(P[6]>.02)for(let i=0;i<46;i++){const u=hash(i+.5),w=hash(i+77);g.globalAlpha=P[6]*(.45+.4*(calm?.5:Math.sin(S.t*1.6+i)));el(g,(u*(W+60)+W*4-S.dist*.02)%(W+60)-30,20+w*330,1.2+u*1.3,1.2+u*1.3,'#fff')}
  g.globalAlpha=.14;el(g,X,300,190,190,P[2]);g.globalAlpha=.22;el(g,X,300,148,148,P[2]);g.globalAlpha=1;el(g,X,300,104,104,P[2]);
  g.globalAlpha=.1;el(g,X+30,276,26,26,P[3]);el(g,X-38,322,16,16,P[3]);el(g,X-10,248,10,10,P[3]);g.globalAlpha=1;
  const hill=(sp,y,a,b,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(-20,H);for(let x=-20;x<=W+40;x+=20){const u=x+S.dist*sp;g.lineTo(x,y+Math.sin(u*.011)*a+Math.sin(u*.027+1)*b)}g.lineTo(W+40,H);g.fill()};
  g.globalAlpha=.5;hill(.05,404,26,14,P[3]);g.globalAlpha=1;hill(.09,440,32,11,P[3]);
  layer(.2,170,(x,r)=>{ // tall mushrooms in the haze
    const h=120+r*150,w=44+r*34;g.fillStyle=P[4];g.beginPath();g.moveTo(x-8,FLOOR-h);g.quadraticCurveTo(x-5,FLOOR-h/2,x-19,H);g.lineTo(x+19,H);g.quadraticCurveTo(x+5,FLOOR-h/2,x+8,FLOOR-h);g.fill();
    capShape(g,x,FLOOR-h-27,w,34);g.fill();
  });
  layer(.35,96,(x,r)=>{el(g,x,-14,74,32+r*24,P[4])}); // canopy
  if(!calm)for(let i=0;i<9;i++){ // other fireflies, far away
    const u=(hash(i+9)*(W+80)+W*9-S.dist*.3+Math.sin(S.t*.5+i)*24)%(W+80)-40,v=150+hash(i+40)*330+Math.sin(S.t*.8+i*2)*18,p=.35+.35*Math.sin(S.t*2+i*1.7);
    g.globalAlpha=p*.35;el(g,u,v,7,7,'#ffe98a');g.globalAlpha=p;el(g,u,v,2.2,2.2,'#fff7cf');
  }
  g.globalAlpha=1;return P;
}
function ground(P){
  g.fillStyle=P[5];g.fillRect(-20,FLOOR,W+40,H-FLOOR+20);
  g.beginPath();
  layer(1,34,(x,r)=>{for(const d of[-10,-3,5]){g.moveTo(x+d-4,FLOOR+3);g.quadraticCurveTo(x+d,FLOOR-8,x+d*2.2,FLOOR-10-r*15);g.quadraticCurveTo(x+d+3,FLOOR-6,x+d+4,FLOOR+3)}});
  g.fill();g.globalAlpha=.4;layer(1,150,(x,r)=>{el(g,x,FLOOR+24+r*8,20+r*18,3.5,P[3])});g.globalAlpha=1;
}
function gate(o){
  const y=gy(o),h=gg(o)/2,a=y-h,b=y+h,x=o.x;
  stamp('vine',56,664,28,662,drawVine,x,a-38);
  stamp('bell'+o.bell,72,56,36,48,c=>drawBell(c,o.bell),x,a);
  stamp('stem',48,602,24,1,drawStem,x,b+24);
  stamp('cap'+o.look,92,52,46,8,c=>drawCap(c,o.look),x,b);
  if(o.flag){ // the gate where your best flight ended
    g.strokeStyle='#3b1430';g.lineWidth=3;g.lineCap='round';g.beginPath();g.moveTo(x-26,b+18);g.lineTo(x-26,b-16);g.stroke();
    g.fillStyle='#ffd76a';g.beginPath();g.moveTo(x-25,b-16);g.lineTo(x-4,b-10);g.lineTo(x-25,b-3);g.fill();
  }
}
function bug(c,s,o){ // the firefly, facing right, centred on its body
  const E=(x,y,a,b,f,r)=>el(c,x,y,a,b,f,r),on=o.live!==false;
  if(on){const q=o.halo||62,h=c.createRadialGradient(-9,3,4,-9,3,q);h.addColorStop(0,s.glow+'cc');h.addColorStop(1,s.glow+'00');c.fillStyle=h;c.beginPath();c.arc(-9,3,q,0,TAU);c.fill()}
  if(o.ring){c.strokeStyle=o.ring;c.lineWidth=2.5;c.beginPath();c.arc(-1,0,27,0,TAU);c.stroke()}
  E(-11,4,14,10,on?s.tail:'#9a7a63',-.18);if(on)E(-13,1,7,4,s.core,-.18);
  c.strokeStyle=on?s.ring:'#6d5148';c.lineWidth=2;for(const q of[-15,-8]){c.beginPath();c.moveTo(q,-4);c.quadraticCurveTo(q-3,4,q,13);c.stroke()}
  c.strokeStyle='#3b1430';c.lineWidth=2.2;c.lineCap='round';c.beginPath();c.moveTo(1,8);c.lineTo(-2,15);c.moveTo(6,8);c.lineTo(5,15);c.stroke();
  E(3,1,9,9,s.body);
  if(s.acc==='scarf'){const f=Math.sin(o.t*9)*2;c.fillStyle='#ffcf5c';c.beginPath();c.moveTo(4,-4);c.quadraticCurveTo(-8,-6+f,-17,-9+f);c.lineTo(-15,-3+f);c.quadraticCurveTo(-6,-1,4,2);c.fill()}
  E(12,-3,9.5,9,s.head);
  if(s.acc==='scarf'){c.strokeStyle='#ffcf5c';c.lineWidth=4.5;c.beginPath();c.moveTo(5,-6);c.quadraticCurveTo(6,3,11,6);c.stroke()}
  c.strokeStyle='#3b1430';c.lineWidth=2.2;c.beginPath();c.moveTo(14,-11);c.quadraticCurveTo(17,-20,24,-19);c.moveTo(10,-11);c.quadraticCurveTo(10,-21,16,-24);c.stroke();
  if(s.acc==='ice'){c.fillStyle='#eafaff';c.strokeStyle='#4b97bd';c.lineWidth=1.2;for(const[x,y]of[[24.5,-19],[16.5,-25]]){c.beginPath();c.moveTo(x,y-5);c.lineTo(x+3.4,y);c.lineTo(x,y+5);c.lineTo(x-3.4,y);c.closePath();c.fill();c.stroke()}}
  else{E(24,-19,2.3,2.3,s.tail);E(16,-24,2.3,2.3,s.tail)}
  if(on){E(15,-4,5,5.6,'#fff');E(16.6,-3.6,2.5,3.2,'#2a0d22');E(17.4,-4.8,.9,1.1,'#fff')}
  else{c.strokeStyle='#2a0d22';c.beginPath();c.moveTo(12,-7);c.lineTo(18,-1);c.moveTo(18,-7);c.lineTo(12,-1);c.stroke()}
  E(11,2.5,2.6,1.7,'#e9698f');
  if(s.acc==='leaf'){c.fillStyle='#4e9a55';c.beginPath();c.moveTo(1,-8);c.quadraticCurveTo(6,-19,21,-11);c.quadraticCurveTo(12,-6,1,-8);c.fill();c.strokeStyle='#bfe8a4';c.lineWidth=1.3;c.beginPath();c.moveTo(3,-9);c.quadraticCurveTo(10,-13,19,-11);c.stroke()}
  if(s.acc==='acorn'){c.fillStyle='#6b4326';c.beginPath();c.moveTo(1.5,-7);c.quadraticCurveTo(3,-18,12,-17);c.quadraticCurveTo(21,-17,22,-8);c.quadraticCurveTo(12,-12,1.5,-7);c.fill();c.strokeStyle='#a87a48';c.lineWidth=1.2;for(const x of[6,11,16]){c.beginPath();c.moveTo(x,-15);c.lineTo(x-1,-10);c.stroke()}c.strokeStyle='#6b4326';c.lineWidth=2.4;c.beginPath();c.moveTo(11,-17);c.lineTo(8,-21);c.stroke()}
  if(s.acc==='flower'){for(let i=0;i<5;i++){const a=i/5*TAU;E(7+Math.cos(a)*3.8,-11+Math.sin(a)*3.8,3,3,'#fff')}E(7,-11,2.3,2.3,'#ffc928')}
  if(s.acc==='cap'){c.fillStyle='#8f86dd';c.beginPath();c.moveTo(3,-8);c.quadraticCurveTo(4,-20,-9,-19);c.quadraticCurveTo(13,-29,21,-9);c.quadraticCurveTo(12,-13,3,-8);c.fill();c.strokeStyle='#f3efff';c.lineWidth=2.6;c.beginPath();c.moveTo(3,-8);c.quadraticCurveTo(12,-13,21,-9);c.stroke();E(-9.5,-18.5,3,3,'#f3efff')}
  if(s.acc==='crown'){c.fillStyle='#ffd23c';c.strokeStyle='#a86a08';c.lineWidth=1.1;c.beginPath();c.moveTo(3,-9);c.lineTo(1.5,-19);c.lineTo(7,-14);c.lineTo(11,-21);c.lineTo(15,-14);c.lineTo(21,-18);c.lineTo(19.5,-9);c.quadraticCurveTo(11,-13,3,-9);c.closePath();c.fill();c.stroke();for(const[x,y]of[[1.5,-20],[11,-22],[21,-19]])E(x,y,2,2,'#bdeeff')}
  const w=on?(o.still?-.5:Math.sin(o.t*(o.v<0?46:26))*.55-.5):.5;
  c.save();c.translate(1,-6);c.rotate(w);c.globalAlpha=.88;E(-9,-9,17,7.5,s.wing,.75);c.globalAlpha=.62;E(-14,-1,12,5.5,s.wing2,.2);c.restore();
}
function hero(x,y){
  const on=S.mode!=='fall'&&S.mode!=='over'&&S.mode!=='offer',tilt=S.mode==='idle'?0:clamp(S.v/800,-.4,.8);
  if(S.safe>0&&S.mode==='play'&&Math.sin(S.t*26)>.35)g.globalAlpha=.45;
  g.save();g.translate(x,y);g.rotate(tilt);
  const q=calm||S.mode!=='play'?0:clamp(-S.v/2600,-.14,.16);g.scale(1-q*.6,1+q*.6);
  bug(g,skinOf(prof.skin),{t:S.t,v:S.v,live:on,still:calm,ring:S.safe>0||S.dew>=5?'#c9f4ff':''});g.restore();g.globalAlpha=1;
}
function label(s,x,y,size,width){
  g.font=`800 ${size}px Grandstander,"Trebuchet MS",sans-serif`;g.textAlign='center';g.textBaseline='middle';
  const m=g.measureText(s).width;if(m>width){g.font=`800 ${size*width/m}px Grandstander,"Trebuchet MS",sans-serif`}
  g.lineJoin='round';g.lineWidth=size*.16;g.strokeStyle='#3b1430';g.strokeText(s,x,y);g.fillStyle='#fff4e2';g.fillText(s,x,y);
}
function draw(){
  g.setTransform(k,0,0,k,0,0);if(S.shake)g.translate(Math.sin(S.shake*90)*S.shake*18,Math.cos(S.shake*70)*S.shake*12);
  const P=sky(),X=px();
  for(const o of S.obs)gate(o);
  for(const d of S.drops)if(!d.got)stamp('drop',40,40,20,20,drawDrop,d.x,d.y+(calm?0:Math.sin(S.t*3+d.x*.01)*3));
  ground(P);
  for(const b of S.bits){g.globalAlpha=clamp(b.l*2,0,1);const r=b.s||3.5;el(g,X+b.x,b.y,r,r,b.c)}g.globalAlpha=1;
  hero(X,S.y);
  if(S.mode==='play'&&prof.runs<2&&S.taps<5&&S.score<1)label(tx.hint,W/2,470,24,W-40);
  if(S.mode==='count')label(String(clamp(Math.ceil(S.cd/.8),1,3)),W/2,H/2,120,W);
}

/* ---------- panels ---------- */
let toastTimer=0,cardOpen='';
function toast(s,ms){const e=$('toast');e.textContent=s;e.className='on';clearTimeout(toastTimer);toastTimer=setTimeout(()=>{e.className=''},ms)}
function hud(pop){
  $('score').textContent=S.score;
  if(pop&&!calm&&$('score').animate)$('score').animate([{transform:'scale(1.22)'},{transform:'scale(1)'}],{duration:180,easing:'ease-out'});
  const d=$('dew');[...d.children].forEach((e,i)=>{e.className=i<S.dew?'on':''});d.className=S.dew>=5?'full':'';d.setAttribute('aria-label',tx.meter(S.dew));
}
function card(id){
  cardOpen=id;if(id)$('toast').className='';for(const c of['panel','offer','shop'])$(c).hidden=c!==id;
  document.body.className=id?'carded':'';$('pau').classList.toggle('off',S.mode!=='play'&&S.mode!=='count');
  if(id==='panel')paintPanel();if(id==='offer')paintOffer();if(id==='shop')paintShop();
  if(id)$(id).focus({preventScroll:true});
}
function shut(){card('');document.activeElement?.blur?.();try{window.focus()}catch{}}
function verdict(){
  const i=RANKS.filter(n=>S.score>=n).length;
  return(i?tx.rank(tx.ranks[i-1])+' ':'')+(i<4?tx.next(RANKS[i]-S.score,tx.ranks[i]):tx.top);
}
function paintPanel(){
  const m=S.mode,first=prof.runs===0&&m==='idle';
  $('panel').classList.toggle('mid',m!=='idle');
  $('ttl').textContent=m==='pause'?tx.paused:m==='over'?(S.rec?tx.record:tx.over):tx.title;
  $('msg').textContent=m==='pause'?tx.pausedMsg:m==='over'?verdict():tx.how;
  $('go').textContent=!ready?tx.loading:m==='pause'?tx.resume:m==='over'?tx.again:tx.fly;$('go').disabled=!ready;
  $('msg').hidden=m==='idle'&&!first;$('nums').hidden=m==='idle'&&!prof.best;$('nScore').hidden=m==='idle';$('nDew').hidden=m!=='over';
  $('last').textContent=S.score;$('best').textContent=prof.best;$('earn').textContent='+'+S.earn;
  $('lScore').textContent=tx.score;$('lBest').textContent=tx.best;$('lDew').textContent=tx.dew;
  const[t,n,r]=goalNow(),have=goalHave();
  $('goal').hidden=first;$('goalTxt').textContent=tx[t](n);$('goalRw').textContent=tx.plus(r);$('goalBar').style.width=have/n*100+'%';$('goalNum').textContent=`${have}/${n}`;
  $('toShop').hidden=first||m==='pause';$('shopTxt').textContent=tx.shop;$('purse').textContent=prof.dew;
  $('mus').textContent=tx.music;$('mus').setAttribute('aria-pressed',!!prof.mus);$('lng').textContent=tx.other;$('lng').lang=tx.otherLang;
  $('snd').setAttribute('aria-label',tx.sound);$('snd').setAttribute('aria-pressed',!!prof.snd);$('wave').style.display=prof.snd?'':'none';$('mute').style.display=prof.snd?'none':'';
  $('pau').setAttribute('aria-label',tx.pause);
}
function paintOffer(msg=''){
  $('offT').textContent=tx.offer;$('offMsg').textContent=tx.offerMsg(S.score);
  $('offAd').hidden=!adsOn();$('offAdT').textContent=tx.offerAd;
  $('offDew').hidden=prof.dew<REVIVE;$('offDewT').textContent=tx.offerDew(REVIVE);$('offNo').textContent=tx.offerNo;$('offErr').textContent=msg;
}
const mmss=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`};
function paintGift(){
  if(cardOpen!=='shop')return;const wait=prof.gift+GIFT_EVERY-Date.now(),b=$('gift');
  b.hidden=!adsOn();b.disabled=wait>0;$('giftT').textContent=wait>0?tx.giftWait(mmss(wait)):tx.gift(GIFT);
}
function paintShop(msg=''){
  $('shopT').textContent=tx.shop;$('wallet').textContent=prof.dew;$('back').textContent=tx.back;$('shopMsg').textContent=msg;paintGift();
  const box=$('skins');
  if(!box.children.length)for(const s of SKINS){
    const b=document.createElement('button');b.id='skin-'+s.id;b.innerHTML='<canvas width="152" height="116" aria-hidden="true"></canvas><b></b><span></span>';
    b.addEventListener('click',()=>pick(s));box.append(b);
    const c=b.firstChild.getContext('2d');c.setTransform(1.75,0,0,1.75,78,68);bug(c,s,{t:0,v:0,still:true,halo:27});
  }
  for(const s of SKINS){
    const b=$('skin-'+s.id),own=prof.own.includes(s.id),on=prof.skin===s.id,q=b.children;
    b.className=on?'on':own?'own':prof.dew>=s.cost?'can':'far';b.setAttribute('aria-pressed',on);
    q[1].textContent=tx.names[s.id];q[2].textContent=on?tx.using:own?tx.use:s.cost;q[2].className=own?'':'price';
  }
}
function pick(s){
  if(prof.own.includes(s.id)){prof.skin=s.id;sfx.tick()}
  else if(prof.dew>=s.cost){prof.dew-=s.cost;prof.own.push(s.id);prof.skin=s.id;sfx.buy()}
  else{paintShop(tx.need(s.cost-prof.dew));sfx.tick();return}
  save();paintShop();
}
const adText=c=>c==='adblock'?tx.adBlock:tx.adNone;

/* ---------- controls ---------- */
const press=(id,fn)=>$(id).addEventListener('click',e=>{unlock();if(adBusy)return;fn(e)});
press('go',()=>S.mode==='pause'?resume():launch());
press('pau',()=>pause());
press('snd',e=>{prof.snd=prof.snd?0:1;save();mixAudio();paintPanel();if(prof.snd)sfx.tick();if(e.detail)$('snd').blur()});
press('mus',e=>{if(locked())return;if(e.detail)$('mus').blur();prof.mus=prof.mus?0:1;save();mixAudio();paintPanel()});
press('lng',e=>{if(locked())return;if(e.detail)$('lng').blur();prof.lang=tx.otherLang;save();setLang();hud();paintPanel()});
press('toShop',()=>{if(locked())return;sfx.tick();card('shop')});
press('back',()=>{sfx.tick();card('panel')});
press('offNo',()=>{if(!locked())finish()});
press('offDew',()=>{if(locked()||S.mode!=='offer'||prof.dew<REVIVE)return;prof.dew-=REVIVE;save();sfx.buy();revive()});
press('offAd',async()=>{
  if(locked()||S.mode!=='offer')return;
  const r=await showAd('rewarded');if(S.mode!=='offer')return;
  if(r.ok){revive();return}
  paintOffer(adText(r.code));$('offer').focus({preventScroll:true});
});
press('gift',async()=>{
  if(prof.gift+GIFT_EVERY>Date.now())return;
  const r=await showAd('rewarded');
  if(r.ok){prof.gift=Date.now();prof.dew+=GIFT;save();sfx.goal()}
  if(cardOpen==='shop')paintShop(r.ok?tx.gifted(GIFT):adText(r.code));
});
setInterval(paintGift,1000);
cv.addEventListener('pointerdown',e=>{e.preventDefault();try{window.focus()}catch{}document.activeElement?.blur?.();unlock();if(!e.button)flap()});
cv.addEventListener('contextmenu',e=>e.preventDefault());
for(const t of['pointerup','touchend','click','keydown'])addEventListener(t,unlock,{passive:true});
addEventListener('keydown',e=>{
  if(!S||e.ctrlKey||e.metaKey||e.altKey)return;
  const c=e.code,onButton=e.target instanceof Element&&e.target.closest('button');
  if(c==='KeyP'){if(!e.repeat&&!adBusy)S.mode==='pause'?resume():pause();return}
  if((c==='Space'||c==='Enter')&&onButton)return; // the button handles it
  if(c==='Space'||c==='ArrowUp'||c==='KeyW'||(c==='Enter'&&S.mode!=='play')){e.preventDefault();if(!e.repeat)flap()}
  else if(c==='ArrowDown'&&!cardOpen)e.preventDefault();
});
document.addEventListener('visibilitychange',()=>{if(!S)return;if(document.hidden){pause(true);save();hold()}mixAudio()});
function size(){
  const d=Math.min(devicePixelRatio||1,2),w=Math.round(cv.clientWidth*d),h=Math.round(cv.clientHeight*d);
  if(!w||!h||(sized&&w===cv.width&&h===cv.height))return;
  const before=S?px():0,old=W;sized=true;
  cv.width=w;cv.height=h;k=h/H;W=w/k;baked.clear();
  if(!S)return;
  const move=px()-before;
  if(S.mode==='idle'){for(const o of S.obs)o.x*=W/old}
  else{for(const o of S.obs)o.x+=move;for(const q of S.drops)q.x+=move;S.nextX+=move;fill();if(Math.abs(W/old-1)>.25)pause()}
}
addEventListener('resize',size);
if(window.ResizeObserver)new ResizeObserver(size).observe(cv);

function hold(){if(APP)try{if(S.mode==='pause')localStorage.setItem(HELD,JSON.stringify({at:Date.now(),S,W}));else localStorage.removeItem(HELD)}catch{}}
function held(){if(!APP)return null;try{const o=JSON.parse(localStorage.getItem(HELD));localStorage.removeItem(HELD);return o&&o.S&&o.S.mode==='pause'&&Array.isArray(o.S.obs)&&Date.now()-o.at<36e5?o:null}catch{return null}}
addEventListener('pagehide',()=>{if(S){pause(true);save();hold()}});

/* ---------- start ---------- */
let prev=0,ready=false,sized=false;
function loop(now){
  requestAnimationFrame(loop);
  const dt=prev?clamp((now-prev)/1000,0,.1):0,n=Math.ceil(dt*120-.01);prev=now;
  if(!adBusy)for(let i=0;i<n;i++)step(dt/n);
  draw();
}
function start(d){
  S=d&&d.S&&d.S.mode?Object.assign(fresh(),d.S):fresh();W=d&&d.W>0?d.W:cv.clientWidth/cv.clientHeight*H||W;size();
  if(S.mode==='idle'&&!S.obs.length)S.obs=[{x:W*.84,y:215,gap:196,sway:0,open:0,ph:0,look:0,bell:0,done:true}];
  hud();
  const m=S.mode;
  if(m==='play'||m==='count')pause();else if(m==='fall'||m==='offer')finish();else card('panel');
  requestAnimationFrame(loop);
}
async function boot(){
  prof=load().p;setLang();const base=prof.dew;
  const wait=ms=>new Promise(r=>setTimeout(r,ms)),here=/(^|\.)(crazygames\.[a-z.]+|localhost|127\.0\.0\.1)$/.test(location.hostname)||/useLocalSdk=true/.test(location.search);
  const kit=bootSDK().then(()=>{
    if(!sdk)return;
    const was=prof,{p,kit}=load();
    if(ready&&kit){ // the kit came late: add what was won meanwhile to the saved progress
      p.best=Math.max(p.best,was.best);p.dew=Math.max(0,p.dew+was.dew-base);p.runs=Math.max(p.runs,was.runs);
      p.own=SKINS.filter(q=>p.own.includes(q.id)||was.own.includes(q.id)).map(q=>q.id);
    }
    prof=ready&&!kit?was:p;if(ready)save();setLang();tell('loadingStop');if(live)tell('gameplayStart');
    if(S&&cardOpen)card(cardOpen);if(S)hud();mixAudio();
  });
  const hot=window.claude&&window.claude.hot;
  hot?.snapshot?.(()=>({S,W}));
  if(hot?.ready)hot.ready(start);else start(hot?.data||held());
  if(window.CrazyGames&&here)await Promise.race([kit,wait(4000)]);
  ready=true;if(S&&cardOpen==='panel')paintPanel();
}
try{document.fonts.load('800 60px Grandstander');document.fonts.load('600 17px Grandstander')}catch{}
boot();
})();
