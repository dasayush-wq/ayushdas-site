(function(){var root=document.getElementById('students-globe');if(!root)return;var started=false;function load(src,cb){var s=document.createElement('script');s.src=src;s.onload=cb;document.head.appendChild(s)}
function start(){if(started)return;started=true;load(root.dataset.lib,function(){fetch(root.dataset.land).then(function(r){return r.json()}).then(function(LAND){init(LAND)})})}
var running=false,frameFn=null;
function init(LAND){const HOME={n:'Santiago, Chile',c:[-70.65,-33.45]};
const D=[
 {n:'India',e:'India',f:'🇮🇳',c:[72.88,19.08],k:6},
 {n:'Brazil',e:'Brasil',f:'🇧🇷',c:[-46.63,-23.55],k:5},
 {n:'Chile',e:'Chile',f:'🇨🇱',c:[-71.4,-35.4],k:4},
 {n:'Spain',e:'España',f:'🇪🇸',c:[-3.7,40.4],k:3},
 {n:'France',e:'Francia',f:'🇫🇷',c:[2.35,48.85],k:2},
 {n:'Poland',e:'Polonia',f:'🇵🇱',c:[21.0,52.23],k:2},
 {n:'Germany',e:'Alemania',f:'🇩🇪',c:[13.4,52.5],k:1},
 {n:'Russia',e:'Rusia',f:'🇷🇺',c:[37.6,55.75],k:1},
 {n:'Mexico',e:'México',f:'🇲🇽',c:[-99.13,19.43],k:1},
 {n:'Venezuela',e:'Venezuela',f:'🇻🇪',c:[-66.9,10.5],k:1}
];
let LANG=(document.documentElement.lang||'en').slice(0,2)=='es'?'es':'en';
const T={en:{h:'Students from around the world',p:'Live online classes from Santiago, Chile. My 27 student reviews come from learners in 10 countries.',hint:'Drag to spin · tap a country',rv:n=>n+(n>1?' reviews':' review')},
 es:{h:'Estudiantes de todo el mundo',p:'Clases online en vivo desde Santiago, Chile. Mis 27 reseñas vienen de estudiantes de 10 países.',hint:'Arrastra para girar · toca un país',rv:n=>n+(n>1?' reseñas':' reseña')}};
function labels(){const t=T[LANG];D.forEach(d=>{const nm=LANG=='es'?d.e:d.n;d.el.querySelector('b').textContent=nm;d.el.querySelector('em').textContent=t.rv(d.k);d.chip.querySelector('u').textContent=nm;d.chip.querySelector('small').textContent=d.k});root.querySelector('.sg-txt h2').textContent=t.h;root.querySelector('.sg-txt p').textContent=t.p;root.querySelector('.sg-hint').textContent=t.hint}
const land=G.feature(LAND,LAND.objects.land),grat=G.geoGraticule10();
const cv=root.querySelector('.sg-cv'),ctx=cv.getContext('2d'),stage=root.querySelector('.sg-stage'),pillsEl=root.querySelector('.sg-pills'),chipsEl=root.querySelector('.sg-chips'),card=root.querySelector('.sg-card');
const proj=G.geoOrthographic().clipAngle(90).precision(.4),path=G.geoPath(proj,ctx);
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
let W=0,H=0,dpr=1,rot=[62,10],target=null,dragging=false,lastInteract=0,active=[],cycleAt=0,cycleI=0;
const TH={light:{sph0:'#FFFFFF',sph1:'#F3F1EC',land:'#E7E5E0',coast:'#C9D3F5',grat:'rgba(120,120,110,.08)',rim:'rgba(0,0,0,.08)',a0:'#5B7CFA',a1:'#E85FB0',dot:'#5B7CFA',home:'#B8742F'},
 navy:{sph0:'#2B3B5E',sph1:'#1F2D4B',land:'#3A4D78',coast:'#5F78B0',grat:'rgba(255,255,255,.06)',rim:'rgba(255,255,255,.15)',a0:'#D9A441',a1:'#F2D28A',dot:'#D9A441',home:'#fff'}};
let th=TH.light;
D.forEach((d,i)=>{const el=document.createElement('div');el.className='sg-pill';el.innerHTML='<span class="sgfl">'+d.f+'</span><b></b><em></em>';pillsEl.appendChild(el);d.el=el;
 const ch=document.createElement('button');ch.className='sg-chip';ch.innerHTML='<span>'+d.f+'</span><u></u> <small></small>';ch.onclick=()=>select(i,true);chipsEl.appendChild(ch);d.chip=ch;d.interp=G.geoInterpolate(HOME.c,d.c);});
labels();
const HERO=root.dataset.mode==='hero';function resize(){dpr=Math.min(2,devicePixelRatio||1);W=stage.clientWidth;const R=HERO?Math.min(W*.44,230):Math.min(W*(W<700?.46:.43),460),top=HERO?18:(W<700?34:52);stage.style.height=Math.round(HERO?R*2+top*2:R*1.62+top)+'px';H=stage.clientHeight;cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);proj.scale(R).translate([W/2,top+R]);}
addEventListener('resize',resize);resize();
function center(){return[-rot[0],-rot[1]]}
function vis(c,m){return G.geoDistance(c,center())<(Math.PI/2-(m||0))}
function lift(p,t){const o=proj.translate(),k=1+.12*Math.sin(Math.PI*t);return[o[0]+(p[0]-o[0])*k,o[1]+(p[1]-o[1])*k]}
function select(i,fly){active=[i];cycleAt=performance.now()+6000;lastInteract=performance.now();if(fly){target=[-D[i].c[0],Math.max(-45,Math.min(10,-D[i].c[1]*.6))]}}
function frame(t){
 if(!dragging&&!reduce){if(target){rot[0]+=(target[0]-rot[0]+540)%360-180>0?Math.min(4,((target[0]-rot[0]+540)%360)-180):Math.max(-4,((target[0]-rot[0]+540)%360)-180);rot[1]+=(target[1]-rot[1])*.08;if(Math.abs(((target[0]-rot[0]+540)%360)-180)<.6)target=null}
 else if(t-lastInteract>2500){rot[0]+=Math.min(50,t-(window._sgT||t))*.036}}window._sgT=t;
 if(reduce&&target){rot=target.slice();target=null}
 proj.rotate([rot[0],rot[1]]);
 ctx.clearRect(0,0,W,H);
 const o=proj.translate(),R=proj.scale();
 const g=ctx.createRadialGradient(o[0]-R*.3,o[1]-R*.4,R*.1,o[0],o[1],R);g.addColorStop(0,th.sph0);g.addColorStop(1,th.sph1);
 ctx.beginPath();path({type:'Sphere'});ctx.fillStyle=g;ctx.fill();ctx.lineWidth=1;ctx.strokeStyle=th.rim;ctx.stroke();
 ctx.beginPath();path(grat);ctx.strokeStyle=th.grat;ctx.lineWidth=.6;ctx.stroke();
 ctx.beginPath();path(land);ctx.fillStyle=th.land;ctx.fill();ctx.strokeStyle=th.coast;ctx.lineWidth=.7;ctx.stroke();
 const sel=active;
 D.forEach((d,i)=>{const on=sel.includes(i);
  const N=48,pts=[];for(let k=0;k<=N;k++){const tt=k/N,ll=d.interp(tt);pts.push({v:vis(ll,.02),p:lift(proj(ll),tt),tt})}
  const a=proj(HOME.c),b=proj(d.c);const gr=ctx.createLinearGradient(a[0],a[1],b[0],b[1]);gr.addColorStop(0,th.a0);gr.addColorStop(1,th.a1);
  ctx.strokeStyle=gr;ctx.lineWidth=on?2.2:1.3;ctx.globalAlpha=on?1:.55;ctx.beginPath();let pen=false;
  pts.forEach(q=>{if(q.v){pen?ctx.lineTo(q.p[0],q.p[1]):ctx.moveTo(q.p[0],q.p[1]);pen=true}else pen=false});ctx.stroke();ctx.globalAlpha=1;
  const tt=((t*.00018+i*.097)%1),ll=d.interp(tt);if(vis(ll,.02)){const p=lift(proj(ll),tt);ctx.beginPath();ctx.arc(p[0],p[1],on?3.2:2.2,0,7);ctx.fillStyle=th.a1;ctx.fill()}
  if(vis(d.c,.02)){ctx.beginPath();ctx.arc(b[0],b[1],on?7:5,0,7);ctx.fillStyle='#fff';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle=th.dot;ctx.stroke();d.sx=b[0];d.sy=b[1];d.show=true}else d.show=false;
  if(d.show&&on){const pw=d.el.offsetWidth,px=(b[0]+14+pw>W-6)?b[0]-14-pw:b[0]+14;d.el.style.transform='translate('+Math.max(6,px)+'px,'+(b[1]-18)+'px)';d.el.classList.add('on')}else d.el.classList.remove('on');
  d.chip.classList.toggle('on',on);});
 if(vis(HOME.c,.02)){const h=proj(HOME.c),pr=(t%2000)/2000;ctx.beginPath();ctx.arc(h[0],h[1],6+pr*16,0,7);ctx.strokeStyle=th.home;ctx.globalAlpha=1-pr;ctx.lineWidth=1.5;ctx.stroke();ctx.globalAlpha=1;ctx.beginPath();ctx.arc(h[0],h[1],6,0,7);ctx.fillStyle=th.home;ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='#fff';ctx.stroke()}
 if(t>cycleAt&&!dragging){const vs=D.map((d,i)=>i).filter(i=>D[i].show);if(vs.length){cycleI=(cycleI+1)%vs.length;active=[vs[cycleI]];cycleAt=t+2600}}
 if(running)requestAnimationFrame(frame)}
stage.addEventListener('pointerdown',e=>{dragging=true;stage.classList.add('drag');stage._x=e.clientX;stage._y=e.clientY;stage._m=0;target=null;stage.setPointerCapture(e.pointerId)});
stage.addEventListener('pointermove',e=>{const r=stage.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
 if(dragging){const dx=e.clientX-stage._x,dy=e.clientY-stage._y;stage._x=e.clientX;stage._y=e.clientY;stage._m+=Math.abs(dx)+Math.abs(dy);rot[0]+=dx*.35;if(e.pointerType!=='touch')rot[1]=Math.max(-60,Math.min(30,rot[1]-dy*.25));lastInteract=performance.now()}
 else{let hit=-1;D.forEach((d,i)=>{if(d.show&&Math.hypot(d.sx-x,d.sy-y)<16)hit=i});stage.style.cursor=hit>-1?'pointer':'';if(hit>-1&&!active.includes(hit))select(hit,false)}});
const up=e=>{dragging=false;stage.classList.remove('drag');lastInteract=performance.now();if(stage._m<6){const r=stage.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;D.forEach((d,i)=>{if(d.show&&Math.hypot(d.sx-x,d.sy-y)<20)select(i,true)})}};
stage.addEventListener('pointerup',up);stage.addEventListener('pointercancel',()=>{dragging=false;stage.classList.remove('drag')});
select(0,false);lastInteract=-1e9;
frameFn=frame;var io=new IntersectionObserver(function(es){var v=es[0].isIntersecting;if(v&&!running){running=true;requestAnimationFrame(frame)}else if(!v)running=false},{rootMargin:'100px'});io.observe(root);root.classList.add('sg-ready')}
if('IntersectionObserver' in window){var o=new IntersectionObserver(function(es){if(es[0].isIntersecting){start();o.disconnect()}},{rootMargin:'600px'});o.observe(root)}else start();})();