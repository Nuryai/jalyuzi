'use strict';
/* ===== ЧТО МЕНЯТЬ ПОД КЛИЕНТА: цены (манат за м²) и тексты ===== */
const KINDS = {
  derevo:   {name:'Деревянные',   price:300, fact:'Ламель 50 мм, натуральное дерево. Протирать сухой тканью, держать подальше от воды.', room:'derevo',   text:'Тёплые ламели 50 мм. В комнате сразу становится уютнее, а полосы света выходят широкими и мягкими.'},
  alu:      {name:'Алюминиевые',  price:220, fact:'Ламель 25 мм, лёгкий металл. Не ржавеет, не выгорает, моется влажной тряпкой.', text:'Тонкие ламели 25 мм. Не боятся пара и воды, протираются за минуту. Для кухни и офиса.'},
  rulon:    {name:'Рулонные',     price:200, fact:'Ткань от прозрачной до полного затемнения. В кассете край полотна спрятан.', text:'Одно ровное полотно. Опустили, и солнце стало мягким, подняли, и окна как будто ничем не закрыты.'},
  zebra:    {name:'День-ночь',    price:250, fact:'Плотная полоса и прозрачная сетка. Совпали полосы, и в окне видно город.', text:'Два слоя ткани с полосами. Сдвинули на пару сантиметров, и вместо города в окне спокойный полумрак.'},
  vertikal: {name:'Вертикальные', price:230, fact:'Ламель 89 мм. Поворачиваются и уезжают в сторону, как штора.', text:'Высокие ламели от потолка до пола. Для больших окон, балконных дверей и кабинетов.'}
};
const ROOMS = [
  ['Гостиная','derevo','Свет можно повернуть в потолок: светло, но солнце не бьёт в глаза и в телевизор.'],
  ['Спальня','rulon','Плотная ткань блэкаут держит утро за окном столько, сколько нужно.'],
  ['Кухня','alu','Жир и пар стираются с металла одним движением.'],
  ['Детская','zebra','Днём рассеянный свет для игр, в тихий час полумрак.'],
  ['Офис','vertikal','Закрывают всю стену окон и убирают блики с мониторов.']
];
const CMP = {
  polden: ['Солнце лежит на диване и бьёт в глаза. Ткань и дерево выгорают.','Солнце почти всё осталось снаружи, а город по-прежнему видно.'],
  vecher: ['Свет горит, и с улицы видно всё, как на витрине.','Повернули ламели, и дом снова только ваш.']
};
const TIMES = [[0,'Низкое утреннее солнце. Ламели чуть опущены, свет идёт на стену, а не в лицо.'],[.36,'Солнце поднялось. Полосы перешли на ковёр, диван уже в тени.'],[.6,'Самое пекло. Вместо слепящего пятна на ковре спокойные полосы.'],[.86,'Вечер. Открываем шире и ловим последний тёплый свет.']];
/* ============================================================== */

const $ = s => document.querySelector(s), clamp = (x,a=0,b=1) => Math.min(b,Math.max(a,x));
// calm: в системе отключены анимации (часто просто ради скорости). Убираем только самодвижение: пылинки, показ шторки. Плавность прокрутки и открытие остаются
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const TALL = innerWidth/innerHeight<.9, DIR = TALL?'kadry/m/':'kadry/', HALF = TALL?2:1; // телефону свои вертикальные кадры, в полёте через один

/* Секвенция кадров на canvas: сначала каждый 8-й кадр, потом остальные; рисуем ближайший загруженный */
class Seq{
  constructor(canvas,path,n,{blend=false,fx=.5,fy=.5,step=1,from=0}={}){Object.assign(this,{canvas,path,n,blend,fx,fy,step,from,img:[],t:0,last:'',started:false});this.ctx=canvas.getContext('2d')}
  load(){
    if(this.started) return this.first; this.started=true;
    const order=[]; for(const s of [8,4,2,1]) for(let i=0;i<this.n;i+=s) if(!order.includes(i)) order.push(i);
    if(!order.includes(this.n-1)) order.unshift(this.n-1);
    let k=0; const next=()=>{ if(k>=order.length) return; const i=order[k++]; return this.one(i).then(next) };
    this.first=this.one(0); this.first.then(()=>{ for(let j=0;j<8;j++) next() }); return this.first;
  }
  one(i){return new Promise(r=>{const m=new Image(); m.onload=()=>{this.img[i]=m; this.last=''; if(this!==opn&&this!==fly||this===(tick.s||opn)) this.draw(); r()}; m.onerror=()=>r(); m.src=`${this.path}/${String(Math.min(this.from+i*this.step,this.max||1e9)).padStart(3,'0')}.webp`})}
  get got(){return this.img.filter(Boolean).length/this.n}
  near(i){for(let d=0;d<this.n;d++){if(this.img[i-d])return i-d;if(this.img[i+d])return i+d}return -1}
  put(m,a,fx){const c=this.canvas,s=Math.max(c.width/m.width,c.height/m.height),w=m.width*s,h=m.height*s;this.ctx.globalAlpha=a;this.ctx.drawImage(m,(c.width-w)*fx,(c.height-h)*this.fy,w,h)}
  draw(t=this.t){
    this.t=t; const c=this.canvas,r=c.getBoundingClientRect(); if(!r.width) return; const d=Math.min(devicePixelRatio||1,2),W=Math.round(r.width*d),H=Math.round(r.height*d);
    if(c.width!==W||c.height!==H){c.width=W;c.height=H;this.last='';this.ctx.imageSmoothingQuality='high'}
    const x=clamp(t)*(this.n-1); let i=this.near(Math.round(x)),j=-1; if(i<0) return;
    if(this.blend){let a=Math.floor(x);while(a>=0&&!this.img[a])a--; if(a>=0){i=a;j=a+1;while(j<this.n&&!this.img[j])j++}}   // плавный переход между соседними загруженными, даже если часть ещё в пути
    const f=j>0&&j<this.n?(x-i)/(j-i):0,key=i+'|'+j+'|'+f.toFixed(2); if(key===this.last) return; this.last=key;
    const fx=typeof this.fx==='function'?this.fx(t):this.fx; this.put(this.img[i],1,fx); if(f>.02) this.put(this.img[j],f,fx);
  }
}

/* ---- 1 и 3. Прокрутка ---- */
/* начало: открытие (112 кадров) идёт само по времени от первого движения вниз, дальше прокрутка ведёт камеру по комнате */
const OPEN_S=4.6, F0=37, opn=new Seq($('#cFly'),DIR+'open',TALL?57:112,{step:HALF,blend:true}), fly=new Seq($('#cFly'),DIR+'fly',TALL?32:63,{step:HALF,from:F0});
opn.max=111; fly.max=99; const day=new Seq($('#cDay'),DIR+'day',20,{blend:true,fx:t=>TALL?.82-.62*t:.5});
opn.load();
const caps=[...document.querySelectorAll('[data-cap]')].map(e=>[e,...e.dataset.cap.split(' ').map(Number)]);
const cord=$('#cord'),top_=$('#top'),prog=el=>{const r=el.getBoundingClientRect();return clamp(-r.top/(r.height-innerHeight))};
const S={fly:0,day:0,o:0},slats=$('#slats'); let lastY=0;
for(let i=0;i<16;i++) slats.append(document.createElement('i'));
/* пылинки в солнечном луче: чем шире открыты ламели, тем их больше видно */
const cD=$('#cDust'),xD=cD.getContext('2d'),motes=Array.from({length:TALL?34:70},()=>({x:Math.random(),y:Math.random(),r:.4+Math.random()**3*2.6,v:.2+Math.random(),p:Math.random()*6.3}));
function dust(t){
  if(calm) return; const W=innerWidth,H=innerHeight,n=performance.now()/1000,a=clamp((t-.10)*4)*.75; if(cD.width!==W||cD.height!==H){cD.width=W;cD.height=H} xD.clearRect(0,0,W,H); if(!a) return;
  for(const m of motes){const x=((m.x+n*.006*m.v+Math.sin(n*.3+m.p)*.012)%1)*W,y=((m.y+n*.004*m.v-t*.35*m.v+9)%1)*H;xD.globalAlpha=a*(.35+.65*Math.sin(n*.7*m.v+m.p)**2);xD.fillStyle='#ffd9a0';xD.beginPath();xD.arc(x,y,m.r,0,6.3);xD.fill()}
}
function tick(){
  const k=.16,a=prog($('#fly')),b=prog($('#day'));
  const now=performance.now(),dt=Math.min(.05,(now-(tick.p||now))/1000); tick.p=now;
  // o: время открытия 0..1; у самого верха жалюзи снова закрываются
  S.o=clamp(S.o+(scrollY>6?dt/OPEN_S*(.35+.65*Math.min(1,opn.got*1.6)):-dt/2.2));
  S.fly+=(a-S.fly)*(1-Math.exp(-dt*7)); S.day+=(b-S.day)*k;
  if(!fly.started&&(opn.got>.5||S.fly>.08)) fly.load();   // сначала открытие, потом комната
  const fr=$('#fly').getBoundingClientRect(); const e=S.o*S.o*(3-2*S.o),f=e*F0+clamp((S.fly-.06)/.94)*(99-F0),T=f/99;   // T: место в ролике 0..1, по нему идут подписи
  if(fr.bottom>0){const s=f<F0?opn:fly,z=f<F0?f/F0:(f-F0)/(99-F0); if(tick.s!==s){s.last='';tick.s=s} s.draw(z)}
  for(const [e,x,y] of caps) e.classList.toggle('on',T>=x&&T<=y);
  cord.classList.toggle('gone',T>.02); if(fr.bottom>0) dust(T);
  const dr=$('#day').getBoundingClientRect();
  if(dr.top<innerHeight*2.5) day.load();
  if(dr.top<innerHeight&&dr.bottom>0){day.draw(S.day);const m=430+Math.round(S.day*760/10)*10;$('#clock').textContent=String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');const t=TIMES.filter(q=>S.day>=q[0]).pop()[1];if($('#clockText').textContent!==t)$('#clockText').textContent=t}
  const er=$('#end').getBoundingClientRect(),q=clamp((innerHeight-er.top)/Math.min(er.height,innerHeight));
  if(er.top<innerHeight){slats.style.setProperty('--a',(82*(1-clamp(q*1.15))).toFixed(1)+'deg');$('#end').style.setProperty('--o',calm?1:clamp((q-.55)*4))}
  requestAnimationFrame(tick);
}
addEventListener('scroll',()=>{const y=scrollY,inFly=$('#fly').getBoundingClientRect().bottom>80;top_.classList.toggle('solid',!inFly);top_.classList.toggle('hide',y>lastY&&y>200);lastY=y},{passive:true});
addEventListener('resize',()=>{[opn,fly,day,...Object.values(fits)].forEach(s=>s.last='');fitDraw()});

/* шнур: потянул, жалюзи открылись */
let y0=null,pull=0;
const openUp=()=>scrollTo({top:$('#fly').offsetTop+($('#fly').offsetHeight-innerHeight)*.05,behavior:'smooth'});
cord.addEventListener('pointerdown',e=>{y0=e.clientY;pull=0;cord.classList.add('drag');cord.setPointerCapture(e.pointerId)});
cord.addEventListener('pointermove',e=>{if(y0===null)return;pull=clamp(e.clientY-y0,0,170);cord.style.setProperty('--pull',pull+'px')});
const drop=go=>{if(y0===null)return;y0=null;cord.classList.remove('drag');cord.style.setProperty('--pull','0px');if(go)openUp()};
cord.addEventListener('pointerup',()=>drop(true));cord.addEventListener('pointercancel',()=>drop(false));
cord.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openUp()}});

/* ---- 2. Примерка ---- */
const fits={}; let kind='derevo',fitT=.85,anim=0;
const fitSeq=k=>fits[k]||(fits[k]=new Seq($('#cFit'),DIR+'conf-'+k,7,{blend:true,fy:.62}));
function fitDraw(){const s=fitSeq(kind);s.last='';s.draw(fitT);$('#openOut').textContent=Math.round(fitT*100)+' %';$('#open').value=Math.round(fitT*100)}
for(const k in KINDS){const b=document.createElement('button');b.type='button';b.role='radio';b.textContent=KINDS[k].name;b.dataset.k=k;b.onclick=()=>setKind(k,true);$('#tabs').append(b)}
$('#tabs').addEventListener('keydown',e=>{const d={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key];if(!d)return;e.preventDefault();const a=Object.keys(KINDS),k=a[(a.indexOf(kind)+d+a.length)%a.length];setKind(k,true);$(`#tabs [data-k=${k}]`).focus()});
async function setKind(k,play){
  kind=k;calcKind(k);
  document.querySelectorAll('#tabs button').forEach(b=>{const on=b.dataset.k===k;b.setAttribute('aria-checked',on);b.tabIndex=on?0:-1;if(on&&innerWidth<900)b.parentNode.scrollTo({left:b.offsetLeft-40,behavior:'smooth'})});
  $('#kName').textContent=KINDS[k].name;$('#kText').textContent=KINDS[k].text;$('#kPrice').textContent=KINDS[k].price;
  // у старых секвенций забираем право рисовать
  for(const o in fits) if(o!==k) fits[o].draw=()=>{}; const s=fitSeq(k); delete s.draw; s.last='';
  const wait=setTimeout(()=>$('#fitLoad').hidden=false,250); await s.load(); clearTimeout(wait);$('#fitLoad').hidden=true; if(kind!==k)return;
  cancelAnimationFrame(anim);
  if(!play){fitDraw();return}
  const t0=performance.now();(function go(n){const u=clamp((n-t0)/1700);fitT=.05+.8*(u*u*(3-2*u));fitDraw();if(u<1&&kind===k)anim=requestAnimationFrame(go)})(t0);
}
$('#open').addEventListener('input',e=>{cancelAnimationFrame(anim);fitT=e.target.value/100;fitDraw()});

/* ---- С жалюзи и без ---- */
const cmpV=$('#cmpView'),cmpR=$('#cmpR'),cmpSet=v=>{cmpR.value=v;cmpV.style.setProperty('--x',v+'%')};
function cmpTo(c,move){
  $('#cmpA').src=DIR+c+'-bez.webp';$('#cmpB').src=DIR+c+'-s.webp';[$('#cmpTA').textContent,$('#cmpTB').textContent]=CMP[c];
  document.querySelectorAll('#cmpTabs button').forEach(b=>{const on=b.dataset.c===c;b.setAttribute('aria-checked',on);b.tabIndex=on?0:-1;if(on&&move)b.focus()});
}
cmpR.addEventListener('input',()=>cmpSet(cmpR.value));
$('#cmpTabs').addEventListener('click',e=>{const c=e.target.dataset.c;if(c)cmpTo(c)});
$('#cmpTabs').addEventListener('keydown',e=>{if(/^Arrow/.test(e.key)){e.preventDefault();cmpTo(e.target.dataset.c==='polden'?'vecher':'polden',true)}});
new IntersectionObserver((en,o)=>{if(!en[0].isIntersecting)return;o.disconnect();cmpTo('polden')},{rootMargin:'900px'}).observe($('#raznica'));
new IntersectionObserver((en,o)=>{if(!en[0].isIntersecting)return;o.disconnect();if(calm)return;const t0=performance.now();let stop=false;cmpR.addEventListener('pointerdown',()=>stop=true,{once:true});(function go(n){const u=clamp((n-t0)/2200);if(!stop)cmpSet(52+40*Math.sin(u*Math.PI*2)*(1-u));if(u<1&&!stop)requestAnimationFrame(go)})(t0)},{threshold:.6}).observe(cmpV);

/* ---- Материалы ---- */
$('#mats').innerHTML=Object.entries(KINDS).map(([k,v],i)=>`<button type="button" class="mat${i?'':' act'}" data-k="${k}" aria-label="${v.name}: примерить в комнате"><img src="kadry/makro-${k}.webp" alt="" loading="lazy" width="1000" height="1250"><b>${v.name}</b><span class="mat-in"><strong>${v.name}</strong><span>${v.fact}</span><em>${v.price} манат за м². Примерить в комнате</em></span></button>`).join('');
const matOn=m=>{if(m)document.querySelectorAll('.mat').forEach(x=>x.classList.toggle('act',x===m))};
$('#mats').addEventListener('pointerover',e=>{if(e.pointerType==='mouse')matOn(e.target.closest('.mat'))});
$('#mats').addEventListener('focusin',e=>matOn(e.target.closest('.mat')));
$('#mats').addEventListener('click',e=>{const m=e.target.closest('.mat');if(!m)return;setKind(m.dataset.k,true);$('#primerka').scrollIntoView({behavior:calm?'auto':'smooth'})});

/* ---- 4. Комнаты ---- */
$('#rooms').innerHTML=ROOMS.map(([r,k,t])=>`<a href="#primerka" data-k="${k}"><b>${r}</b><i>${KINDS[k].name}</i><span>${t}</span><svg width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M13 22V4M5 12l8-8 8 8"/></svg></a>`).join('');
$('#rooms').addEventListener('click',e=>{const a=e.target.closest('a');if(a)setKind(a.dataset.k,true)});

/* ---- 5. Расчёт ---- */
let qty=1;
$('#chips').innerHTML=Object.entries(KINDS).map(([k,v])=>`<label><input type="radio" name="kind" value="${k}"><span>${v.name}</span></label>`).join('');
const cur=()=>$('#chips input:checked')?.value||'derevo';
function calcKind(k){const i=$(`#chips input[value=${k}]`);if(i){i.checked=true;calc()}}
const nf=n=>Math.round(n).toLocaleString('ru-RU');
function calc(){
  const w=+$('#w').value,h=+$('#h').value,k=cur(),a=w*h/1e4*qty,sum=Math.round(a*KINDS[k].price/5)*5;
  $('#wO').textContent=w+' см';$('#hO').textContent=h+' см';$('#qO').textContent=qty;
  $('#area').textContent=a.toFixed(2).replace('.',',')+' м² по '+KINDS[k].price+' манат';$('#total').textContent='≈ '+nf(sum);$('#total').insertAdjacentHTML('beforeend','<small> манат</small>');
  drawWin(w,h,k);return {w,h,k,a,sum};
}
function drawWin(w,h,k){
  const M=.45+.55*Math.min(420/w,400/h),W=w*M,H=h*M,x=70+(420-W)/2,y=50+(400-H)*.5,P=[];const r=(x,y,w,h,f,o='')=>P.push(`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${Math.max(0,w).toFixed(1)}" height="${Math.max(0,h).toFixed(1)}" fill="${f}" ${o}/>`);
  r(x-9,y-9,W+18,H+18,'#19110c');r(x,y,W,H,'#dfe7ec');
  P.push(`<clipPath id="cw"><rect x="${x}" y="${y}" width="${W}" height="${H}"/></clipPath><g clip-path="url(#cw)">`);
  for(const [bx,bw,bh] of [[.08,.13,.42],[.26,.1,.3],[.4,.26,.36],[.72,.12,.46],[.88,.16,.28]]) r(x+W*bx,y+H*(1-bh),W*bw,H*bh,'#f7f8f8');
  if(k==='derevo')for(let q=y;q<y+H;q+=4.3)r(x,q,W,1.9,'#8c4216');
  if(k==='alu')for(let q=y;q<y+H;q+=2.5)r(x,q,W,.95,'#8f9496');
  if(k==='rulon'){r(x,y,W,H*.62,'#d8c6ab');r(x,y+H*.62-3,W,4,'#8d7a60')}
  if(k==='zebra')for(let q=y;q<y+H;q+=13.4){r(x,q,W,7.8,'#857a6c');r(x,q+7.8,W,5.6,'#ece7dd','opacity=".55"')}
  if(k==='vertikal')for(let q=x;q<x+W;q+=7.9)r(q,y,4.6,H,'#e6ddcf','stroke="#b9ab97" stroke-width=".4"');
  P.push('</g>');r(x-2,y-6,W+4,8,k==='derevo'?'#5d2d14':'#3a302a');if(w>=120)r(x+W/2-2,y,4,H,'#19110c');r(x-18,y+H+9,W+36,8,'#eef0ef');
  const l='stroke="#19110c" stroke-width="1.4"';
  P.push(`<path d="M${x} ${y+H+40}H${x+W}M${x} ${y+H+33}v14M${x+W} ${y+H+33}v14M${x-40} ${y}V${y+H}M${x-47} ${y}h14M${x-47} ${y+H}h14" ${l} fill="none"/><text x="${x+W/2}" y="${y+H+66}" text-anchor="middle">${w} см</text><text transform="translate(${x-52} ${y+H/2}) rotate(-90)" text-anchor="middle">${h} см</text>`);
  $('#win').innerHTML='<style>text{font:500 19px Geologica,sans-serif;fill:#19110c}</style>'+P.join('');
}
$('#calc').addEventListener('input',e=>{$('#added').textContent='';calc();if(e.target.name==='kind'&&e.target.value!==kind)setKind(e.target.value,false)});
$('#calc').addEventListener('click',e=>{const q=e.target.dataset.q;if(q){qty=clamp(qty+ +q,1,40);$('#added').textContent='';calc()}});
/* список на всю квартиру, хранится в браузере посетителя */
let list=[]; try{list=(JSON.parse(localStorage.getItem('okna'))||[]).filter(i=>KINDS[i.k]&&i.w>0&&i.h>0&&i.n>0)}catch{}
const itemSum=i=>Math.round(i.w*i.h/1e4*i.n*KINDS[i.k].price/5)*5, m2=a=>a.toFixed(2).replace('.',',')+' м²';
const el=(tag,txt,cls)=>{const e=document.createElement(tag);if(txt!==undefined)e.textContent=txt;if(cls)e.className=cls;return e};
function flat(){
  try{localStorage.setItem('okna',JSON.stringify(list))}catch{}
  $('#flat').classList.toggle('has',!!list.length);
  $('#list').replaceChildren(...list.map((i,n)=>{const li=el('li'),x=el('button','Убрать','link');x.type='button';x.dataset.x=n;x.setAttribute('aria-label',`Убрать: ${i.r}, ${i.w} на ${i.h}`);li.append(el('b',i.r),el('span',KINDS[i.k].name),el('span',`${i.w} × ${i.h} см`+(i.n>1?`, ${i.n} шт.`:'')),el('strong',nf(itemSum(i))),x);return li}));
  const cnt=list.reduce((s,i)=>s+i.n,0);$('#flatArea').textContent=`Окон: ${cnt}, ${m2(list.reduce((s,i)=>s+i.w*i.h/1e4*i.n,0))}`;$('#flatSum').textContent='≈ '+nf(list.reduce((s,i)=>s+itemSum(i),0))+' манат';
}
$('#add').addEventListener('click',()=>{const c=calc(),i={r:$('#room').value,k:c.k,w:c.w,h:c.h,n:qty},same=list.find(o=>o.r===i.r&&o.k===i.k&&o.w===i.w&&o.h===i.h);if(same)same.n=Math.min(99,same.n+i.n);else list.push(i);qty=1;calc();flat();$('#copied').textContent='';$('#added').textContent=`${i.r}: добавлено. Выберите следующую комнату или смотрите итог ниже.`});
$('#list').addEventListener('click',e=>{const n=e.target.dataset.x;if(n===undefined)return;list.splice(+n,1);flat();$('#copied').textContent='';$('#added').textContent='';($('#list button')||$('#add')).focus()});
$('#calc').addEventListener('submit',async e=>{
  e.preventDefault();if(!list.length)return;
  const t='Здравствуйте! Хочу жалюзи:\n'+list.map((i,n)=>`${n+1}. ${i.r}: ${KINDS[i.k].name.toLowerCase()}, ${i.w}×${i.h} см, ${i.n} шт.`).join('\n')+`\nНа сайте вышло примерно ${nf(list.reduce((s,i)=>s+itemSum(i),0))} манат. Когда можно сделать замер?`;
  let ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch{const a=document.createElement('textarea');a.value=t;document.body.append(a);a.select();try{ok=document.execCommand('copy')}catch{}a.remove()}
  $('#copied').textContent=ok?'Готово. Вставьте текст в сообщение нам.':t;
});
flat();

setKind('derevo',false);
new IntersectionObserver((en,o)=>{if(en[0].isIntersecting){o.disconnect();setKind(kind,true)}},{threshold:.45}).observe($('#primerka'));
tick();
