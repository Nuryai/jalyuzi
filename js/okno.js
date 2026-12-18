'use strict';
/* «Примерьте на своё окно»: фото + 4 угла -> жалюзи в перспективе. Фото никуда не отправляется, всё считается в браузере */
(()=>{
const $=s=>document.querySelector(s), cv=$('#okCv'), cx=cv.getContext('2d'), st=$('#okSt'), clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const DEMO=TALL?[[.163,.192],[.463,.212],[.460,.674],[.164,.690]]:[[.143,.139],[.606,.212],[.605,.674],[.148,.731]];
let photo=null,own=false,Q=DEMO.map(p=>[...p]),k='derevo',t=.45,light=[1,1,1],dirty=true,before=false;
const tex=document.createElement('canvas'),tx=tex.getContext('2d');

/* ---- полотно жалюзи «в лоб», прозрачное там, где видно улицу ---- */
function texture(){
  const hcm=+$('#h').value||160, W=tex.width=1100, H=tex.height=1400, cm=H/Math.max(hcm,90), r=(x,y,w,h,c)=>{tx.fillStyle=c;tx.fillRect(x,y,w,h)};
  tx.clearRect(0,0,W,H);
  const grad=(y,h,a)=>{const g=tx.createLinearGradient(0,y,0,y+h);a.forEach((c,i)=>g.addColorStop(i/(a.length-1),c));return g};
  if(k==='derevo'||k==='alu'){
    const wood=k==='derevo',pitch=(wood?4.35:2.15)*cm,dep=(wood?5:2.5)*cm,top=(wood?6:3)*cm,ang=(1-t)*77*Math.PI/180,vis=Math.max(dep*Math.sin(ang),wood?.5*cm:.28*cm);
    for(let y=top+pitch*.2,i=0;y<H-pitch*.4;y+=pitch,i++){
      const v=Math.min(vis,H-y),j=Math.sin(i*12.9)*.5+.5;
      tx.fillStyle=grad(y,v,wood?[`rgb(${168+j*14},${103+j*9},${58+j*6})`,`rgb(${134+j*12},${75+j*8},${38+j*5})`,'rgb(84,42,20)']:['#fafaf8','#d9dad8','#9fa2a3']);tx.fillRect(0,y,W,v);
      if(wood&&v>7){tx.globalAlpha=.13;tx.strokeStyle='#3a1a08';tx.lineWidth=1;for(let q=0;q<3;q++){tx.beginPath();const yy=y+v*(.25+.25*q);tx.moveTo(0,yy);for(let x=0;x<=W;x+=110)tx.lineTo(x,yy+Math.sin(x*.011+i*2.3+q)*v*.07);tx.stroke()}tx.globalAlpha=1}
      r(0,y+v,W,Math.min(pitch*.16,pitch-v<0?0:pitch-v),'rgba(20,10,4,.28)');
    }
    for(const q of [.12,.5,.88]) r(W*q-1.3,0,2.6,H,wood?'rgba(120,88,56,.9)':'rgba(225,225,222,.9)');
    r(0,0,W,top,grad(0,top,wood?['#a5653a','#7d4522','#54290f']:['#fff','#d5d6d4','#a9abab'])); r(0,H-.9*cm*1.6,W,1.5*cm,wood?'#6d3a1a':'#c9cac8');
  }
  if(k==='rulon'){const b=H*(1-.80*t);r(0,0,W,b,'rgba(236,224,204,.965)');tx.globalAlpha=.05;for(let y=0;y<b;y+=4)r(0,y,W,1.4,'#5b4630');tx.globalAlpha=1;r(0,b-2.6*cm,W,2.6*cm,grad(b-2.6*cm,2.6*cm,['#e9ddc9','#b9a88d']));r(0,0,W,8*cm,grad(0,8*cm,['#f5eee2','#d9ccb6','#b3a287']))}
  if(k==='zebra'){const B=7.8*cm,G=5.6*cm,P=B+G,s=(1-t)*P/2;r(0,0,W,H,'rgba(240,233,220,.42)');for(const o of [0,s])for(let y=8*cm-P+o;y<H;y+=P)r(0,y,W,B,'rgba(150,135,114,.93)');r(0,0,W,8*cm,grad(0,8*cm,['#5a5048','#3b332d','#26201c']));r(0,H-2*cm,W,2*cm,'#3b332d')}
  if(k==='vertikal'){const wcm=+$('#w').value||180,c2=W/Math.max(wcm,60),pit=7.9*c2,w=Math.max(8.9*c2*Math.cos(t*80*Math.PI/180),.9*c2);for(let x=0;x<W;x+=pit){const g=tx.createLinearGradient(x,0,x+w,0);g.addColorStop(0,'#c9bda9');g.addColorStop(.45,'#f3ebde');g.addColorStop(1,'#ddd1bd');tx.globalAlpha=.97;r(x,0,w,H,g);tx.globalAlpha=1;r(x+w,0,Math.min(pit*.06,Math.max(0,pit-w)),H,'rgba(30,18,8,.3)')}r(0,0,W,4*cm,grad(0,4*cm,['#efe8dc','#b7aa95']))}
  // свет комнаты: цвет и яркость берём с фото вокруг окна; сверху тень от откоса
  tx.globalCompositeOperation='source-atop';
  const L=(light[0]+light[1]+light[2])/3,d=clamp(.78-L*1.15,0,.62); r(0,0,W,H,`rgba(${Math.round(26*light[0]/L)},${Math.round(17*light[1]/L)},${Math.round(12*light[2]/L)},${d.toFixed(2)})`);
  r(0,0,W,H*.10,grad(0,H*.10,['rgba(15,8,3,.42)','rgba(15,8,3,0)']));
  tx.globalCompositeOperation='source-over';
}
/* средний цвет фото вокруг проёма */
function measure(){
  const n=96,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(photo,0,0,n,n);const d=x.getImageData(0,0,n,n).data,m=[0,1].map(i=>Q.reduce((s,p)=>s+p[i],0)/4);let s=[0,0,0],z=0;
  for(let i=0;i<4;i++)for(let j=0;j<12;j++){const a=Q[i],b=Q[(i+1)%4],u=j/12;let px=a[0]+(b[0]-a[0])*u,py=a[1]+(b[1]-a[1])*u;px=m[0]+(px-m[0])*1.16;py=m[1]+(py-m[1])*1.16;if(px<0||py<0||px>=1||py>=1)continue;const o=((py*n|0)*n+(px*n|0))*4;for(let q=0;q<3;q++)s[q]+=d[o+q]/255;z++}
  light=z?s.map(v=>Math.max(.06,v/z)):[.6,.6,.6];
}
/* перспектива: единичный квадрат -> 4 угла */
function homo(q){
  const [[x0,y0],[x1,y1],[x2,y2],[x3,y3]]=q,dx1=x1-x2,dx2=x3-x2,dx3=x0-x1+x2-x3,dy1=y1-y2,dy2=y3-y2,dy3=y0-y1+y2-y3,D=dx1*dy2-dx2*dy1||1e-9,g=(dx3*dy2-dx2*dy3)/D,h=(dx1*dy3-dx3*dy1)/D;
  const a=x1-x0+g*x1,b=x3-x0+h*x3,d=y1-y0+g*y1,e=y3-y0+h*y3; return (u,v)=>{const w=g*u+h*v+1;return [(a*u+b*v+x0)/w,(d*u+e*v+y0)/w]};
}
const convex=q=>{let s=0;for(let i=0;i<4;i++){const a=q[i],b=q[(i+1)%4],c=q[(i+2)%4],z=(b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0]);if(z<=0)return false;s++}return true};
function tri(c,s,d){
  const [[u0,v0],[u1,v1],[u2,v2]]=s,[[x0,y0],[x1,y1],[x2,y2]]=d,D=(u1-u0)*(v2-v0)-(u2-u0)*(v1-v0); if(!D) return;
  const a=((x1-x0)*(v2-v0)-(x2-x0)*(v1-v0))/D,b=((y1-y0)*(v2-v0)-(y2-y0)*(v1-v0))/D,e=((x2-x0)*(u1-u0)-(x1-x0)*(u2-u0))/D,f=((y2-y0)*(u1-u0)-(y1-y0)*(u2-u0))/D;
  const mx=(x0+x1+x2)/3,my=(y0+y1+y2)/3,o=p=>{const l=Math.hypot(p[0]-mx,p[1]-my)||1;return [p[0]+(p[0]-mx)/l*.9,p[1]+(p[1]-my)/l*.9]};   // чуть шире, чтобы не было швов
  c.save();c.beginPath();d.map(o).forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.clip();c.transform(a,b,e,f,x0-a*u0-e*v0,y0-b*u0-f*v0);c.drawImage(tex,0,0);c.restore();
}
function paint(){
  if(!photo) return; cx.drawImage(photo,0,0,cv.width,cv.height); if(before) return;
  const q=Q.map(p=>[p[0]*cv.width,p[1]*cv.height]),ok=convex(q); st.classList.toggle('bad',!ok); if(!ok) return;
  texture(); const lay=document.createElement('canvas');lay.width=cv.width;lay.height=cv.height;const l=lay.getContext('2d'),f=homo(q),N=12,W=tex.width,H=tex.height;
  for(let i=0;i<N;i++)for(let j=0;j<N;j++){const P=(a,b)=>f(a/N,b/N),S=(a,b)=>[a/N*W,b/N*H];tri(l,[S(i,j),S(i+1,j),S(i+1,j+1)],[P(i,j),P(i+1,j),P(i+1,j+1)]);tri(l,[S(i,j),S(i+1,j+1),S(i,j+1)],[P(i,j),P(i+1,j+1),P(i,j+1)])}
  cx.save();cx.beginPath();q.forEach((p,i)=>i?cx.lineTo(...p):cx.moveTo(...p));cx.closePath();cx.clip();cx.drawImage(lay,0,0);cx.restore();
}
const draw=()=>{if(!dirty)return;dirty=false;requestAnimationFrame(()=>{dirty=true;paint();hs.forEach((h,i)=>{h.style.left=Q[i][0]*100+'%';h.style.top=Q[i][1]*100+'%'})})};

/* ---- углы ---- */
const NAMES=['левый верхний','правый верхний','правый нижний','левый нижний'];
const hs=NAMES.map((n,i)=>{const h=document.createElement('button');h.type='button';h.className='ok-h';h.setAttribute('aria-label',`Угол окна, ${n}. Двигать стрелками`);st.append(h);let d=null;
  h.addEventListener('pointerdown',e=>{e.preventDefault();h.focus({preventScroll:true});h.setPointerCapture(e.pointerId);d=[e.clientX,e.clientY,...Q[i]];h.classList.add('on')});
  h.addEventListener('pointermove',e=>{if(!d)return;const r=st.getBoundingClientRect();Q[i]=[clamp(d[2]+(e.clientX-d[0])/r.width),clamp(d[3]+(e.clientY-d[1])/r.height)];draw()});
  const up=()=>{if(!d)return;d=null;h.classList.remove('on');measure();draw()};h.addEventListener('pointerup',up);h.addEventListener('pointercancel',up);
  h.addEventListener('keydown',e=>{const m={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!m)return;e.preventDefault();const s=e.shiftKey?.02:.004;Q[i]=[clamp(Q[i][0]+m[0]*s),clamp(Q[i][1]+m[1]*s)];measure();draw()});return h});

/* ---- фото ---- */
function setPhoto(src,w,h){const m=Math.min(1,1800/Math.max(w,h));cv.width=Math.round(w*m);cv.height=Math.round(h*m);const c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;c.getContext('2d').drawImage(src,0,0,c.width,c.height);photo=c;st.style.aspectRatio=cv.width+'/'+cv.height;st.style.setProperty('--ar',cv.width/cv.height);measure();draw()}
async function open(file){
  const msg=$('#okMsg');msg.textContent=''; if(!file) return;
  const url=URL.createObjectURL(file),m=new Image(); m.onload=()=>{own=true;Q=[[.25,.2],[.75,.2],[.75,.75],[.25,.75]];setPhoto(m,m.naturalWidth,m.naturalHeight);URL.revokeObjectURL(url);msg.textContent='Теперь поставьте четыре кружка на углы окна.';$('#okPick span').textContent='Другое фото'};
  m.onerror=()=>{URL.revokeObjectURL(url);msg.textContent='Этот файл не открылся. Подойдёт обычное фото JPG или PNG, можно снимок экрана.'}; m.src=url;
}
$('#okFile').addEventListener('change',e=>{open(e.target.files[0]);e.target.value=''});
st.addEventListener('dragover',e=>e.preventDefault());st.addEventListener('drop',e=>{e.preventDefault();open(e.dataTransfer.files[0])});

/* ---- управление ---- */
$('#okKinds').innerHTML=Object.entries(KINDS).map(([q,v],i)=>`<label><input type="radio" name="okKind" value="${q}"${i?'':' checked'}><span>${v.name}</span></label>`).join('');
$('#okKinds').addEventListener('change',e=>{k=e.target.value;draw()});
$('#okT').addEventListener('input',e=>{t=e.target.value/100;draw()});
const bf=$('#okBefore'),hold=v=>{before=v;st.classList.toggle('clean',v);bf.setAttribute('aria-pressed',v);draw()};bf.addEventListener('click',()=>hold(!before));
$('#okSave').addEventListener('click',()=>{const was=before;before=false;paint();cv.toBlob(async b=>{before=was;draw();const f=new File([b],'moyo-okno.jpg',{type:'image/jpeg'});
  if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f]})}catch{}return}
  const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);$('#okMsg').textContent='Картинка сохранена.'},'image/jpeg',.92)});
$('#okCalc').addEventListener('click',()=>{const i=$(`#chips input[value=${k}]`);i.checked=true;i.dispatchEvent(new Event('input',{bubbles:true}));$('#raschet').scrollIntoView({behavior:calm?'auto':'smooth'})});
new IntersectionObserver((en,o)=>{if(!en[0].isIntersecting)return;o.disconnect();const m=new Image();m.onload=()=>{if(!own)setPhoto(m,m.naturalWidth,m.naturalHeight)};m.src=DIR+'polden-bez.webp'},{rootMargin:'900px'}).observe(st);
})();
