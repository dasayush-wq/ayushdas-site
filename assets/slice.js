/* Hero fruit-slice emojis + score. Decorative: aria-hidden, pointer-events none, off for reduced motion. Score is in memory only (refresh = 0). */
(function(){
var hero=document.querySelector('.hero'),hv=document.querySelector('.hero-v');
if(!hero||!hv||!document.createElement('canvas').getContext)return;
if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
var ES=(document.documentElement.lang||'').slice(0,2)==='es',
T=ES?{score:'PUNTOS',hint:'Desliza para cortar 🔪',tap:'Toca un emoji para cortarlo 🔪',nm:['¡BIEN!','¡EN LLAMAS!','¡IMPARABLE!','¡LEYENDA!']}:{score:'SCORE',hint:'Swipe to slice 🔪',tap:'Tap an emoji to slice 🔪',nm:['NICE!','ON FIRE!','UNSTOPPABLE!','LEGEND!']},
ICO=['🔥','🚀','⚡','👑'],
touch=matchMedia('(pointer:coarse)').matches,rot=document.querySelector('.rot'),W_=rot?rot.getAttribute('data-w').split('|'):[];
function el(t,c,p,x){var d=document.createElement(t);if(c)d.className=c;if(x)d.textContent=x;if(p)p.appendChild(d);return d}
var ov=el('div','sl-ov',hero);ov.setAttribute('aria-hidden','true');
var flash=el('div','sl-flash',ov),cv=el('canvas','',ov),cx=cv.getContext('2d'),ms=el('div','sl-ms',ov),hint=el('div','sl-hint',ov,touch?T.tap:T.hint);
var hud=el('div','sl-hud',hv);hud.setAttribute('aria-hidden','true');
var combEl=el('div','sl-combo',hud),sc=el('div','sl-score',hud),r1=el('i','sl-ring',sc),r2=el('i','sl-ring',sc);el('span','sl-lbl',sc,T.score);var num=el('b','sl-num',sc,'0');
var W=0,H=0,score=0,shown=0,G=1500,COL=['#F2A94B','#E0457B','#14796F','#3B82F6','#2BB3C0','#fff','#FFD98A'],items=[],parts=[],vis=true,running=false,pt=0;
function size(){var r=hero.getBoundingClientRect();ov.style.left=(-r.left)+'px';ov.style.width=document.documentElement.clientWidth+'px';W=ov.clientWidth;H=ov.clientHeight;cv.width=W;cv.height=H}
size();addEventListener('resize',size);if(window.ResizeObserver)new ResizeObserver(size).observe(hero);
var SET=[['💼','#14796F'],['🤝','#F2A94B'],['📞','#3B82F6'],['🎤','#E0457B'],['✈️','#2BB3C0'],['🌍','#2BB3C0'],['💬','#F2A94B'],['📊','#14796F'],['🎯','#E0457B']];
var N=innerWidth<=700?5:9;
for(var i=0;i<N;i++){(function(i){var d=el('div','sl-fx',ov,SET[i][0]);d.style.display='none';items.push({d:d,e:SET[i][0],c:SET[i][1],i:i,on:false,wait:i*450+700,x:0,y:0,vx:0,vy:0,r:0,vr:0})})(i)}
function restart(e,c){e.classList.remove(c);void e.offsetWidth;e.classList.add(c)}
function launch(o){var R=parseFloat(getComputedStyle(o.d).fontSize)||42;o.R=R;o.x=W*(.1+Math.random()*.8);o.y=H+R;var apex=H*(.45+Math.random()*.4);o.vy=-Math.sqrt(2*G*apex);o.vx=(Math.random()-.5)*(W*.35);if(o.x<W*.25)o.vx=Math.abs(o.vx);if(o.x>W*.75)o.vx=-Math.abs(o.vx);o.r=0;o.vr=(Math.random()-.5)*540;o.on=true;o.d.style.display='block'}
function burst(x,y,c,n,spd,decay){n=n||14;spd=spd||1;decay=decay||1.4;for(var k=0;k<n;k++){var d=el('div','sl-dot',ov),s=5+Math.random()*7;d.style.width=d.style.height=s+'px';d.style.borderRadius=Math.random()<.5?'50%':'2px';d.style.background=Array.isArray(c)?c[Math.random()*c.length|0]:c;var a=Math.random()*6.28,v=(150+Math.random()*320)*spd;parts.push({d:d,x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-120*spd,life:1,decay:decay})}}
function pop(x,y,t,big){var d=el('div','sl-pop'+(big?' sl-big':''),ov,t);d.style.left=x+'px';d.style.top=y+'px';d.addEventListener('animationend',function(){d.remove()})}
var combo=0,lastHit=0,comboT=0;
function addPoints(p){var old=score;score+=p;restart(sc,'sl-bump');var a=Math.floor(old/100),b=Math.floor(score/100);if(b>a)milestone(b)}
function milestone(L){var k=Math.min(L,4)-1;ms.textContent=L*100+' · '+T.nm[k]+' '+ICO[k];restart(ms,'sl-go');restart(flash,'sl-go');restart(r1,'sl-go');restart(r2,'sl-go2');restart(sc,'sl-mile');
if(L>=2)restart(hero,'sl-shake');
var r=sc.getBoundingClientRect(),h=ov.getBoundingClientRect(),bx=r.left-h.left+r.width/2,by=r.top-h.top+r.height/2;
burst(bx,by,COL,Math.min(160,50+L*30),1.25,.7);
if(L>=2){burst(W*.2,H,COL,50,1.4,.6);burst(W*.8,H,COL,50,1.4,.6)}
if(L>=3)burst(W/2,H*.45,COL,90,1.6,.6);
var n=Math.min(30,8+L*5);for(var j=0;j<n;j++){var d=el('div','sl-fx',ov,SET[Math.random()*SET.length|0][0]);parts.push({d:d,rain:true,x:Math.random()*(W-40),y:-60-Math.random()*320,vx:(Math.random()-.5)*120,vy:60+Math.random()*120,r:0,vr:(Math.random()-.5)*400})}
items.forEach(function(o){if(!o.on)o.wait=Math.random()*350})}
function slice(o,ang){o.on=false;o.d.style.display='none';hint.style.opacity=0;
var now=performance.now();combo=(now-lastHit<750)?combo+1:1;lastHit=now;var pts=10+(combo-1)*5,px=o.x+o.R/2,py=o.y+o.R/2;
pop(px,py-10,'+'+pts,combo>=3);
if(combo>=2){combEl.textContent='COMBO ×'+combo+' 🔥';combEl.classList.add('sl-on');clearTimeout(comboT);comboT=setTimeout(function(){combEl.classList.remove('sl-on')},1100)}
addPoints(pts);
[['inset(0 50% 0 0)',-1],['inset(0 0 0 50%)',1]].forEach(function(a){var h=el('div','sl-fx sl-half',ov,o.e),dir=a[1],n=ang+Math.PI/2;h.style.clipPath=a[0];
parts.push({half:h,x:o.x,y:o.y,vx:o.vx*.4+Math.cos(n)*dir*170,vy:o.vy*.4+Math.sin(n)*dir*170-60,r:o.r,vr:o.vr+dir*260,life:1})});
burst(o.x,o.y,o.c);o.wait=900+Math.random()*900;
if(o.i<5&&rot&&W_[o.i])rot.textContent=W_[o.i]}
function sliceAt(a,b){items.forEach(function(o){if(!o.on)return;var px=o.x+o.R/2,py=o.y+o.R/2,dx=b.x-a.x,dy=b.y-a.y,l2=dx*dx+dy*dy||1,t=((px-a.x)*dx+(py-a.y)*dy)/l2;t=Math.max(0,Math.min(1,t));if(Math.hypot(px-(a.x+t*dx),py-(a.y+t*dy))<o.R*.62)slice(o,Math.atan2(dy,dx))})}
var last=null,trail=[];
function pos(e){var r=ov.getBoundingClientRect();if(e.clientY<r.top||e.clientY>r.bottom)return null;return{x:e.clientX-r.left,y:e.clientY-r.top}}
document.addEventListener('pointermove',function(e){if(e.pointerType==='touch'||!vis)return;var p=pos(e);if(!p){last=null;return}if(last)sliceAt(last,p);last=p;trail.push({x:p.x,y:p.y,t:performance.now()})},{passive:true});
document.addEventListener('pointerdown',function(e){if(!vis||(e.target.closest&&e.target.closest('a,button,input,textarea,select,.gl')))return;var p=pos(e);if(!p)return;sliceAt({x:p.x-40,y:p.y-14},{x:p.x+40,y:p.y+14});trail.push({x:p.x-30,y:p.y-10,t:performance.now()},{x:p.x+30,y:p.y+10,t:performance.now()})},{passive:true});
function tick(now){if(!vis||document.hidden){running=false;return}
var dt=Math.min(.033,(now-pt)/1000);pt=now;
if(shown<score){shown+=Math.max(1,Math.ceil((score-shown)*.18));if(shown>score)shown=score;num.textContent=shown}
items.forEach(function(o){if(!o.on){if((o.wait-=dt*1000)<=0)launch(o);return}o.vy+=G*dt;o.x+=o.vx*dt;o.y+=o.vy*dt;o.r+=o.vr*dt;o.d.style.transform='translate('+o.x.toFixed(1)+'px,'+o.y.toFixed(1)+'px) rotate('+o.r.toFixed(0)+'deg)';if(o.y>H+o.R*1.5&&o.vy>0){o.on=false;o.d.style.display='none';o.wait=500+Math.random()*1200}});
for(var i=parts.length-1;i>=0;i--){var p=parts[i];
if(p.rain){p.vy+=G*.3*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.vr*dt;p.d.style.transform='translate('+p.x.toFixed(1)+'px,'+p.y.toFixed(1)+'px) rotate('+p.r.toFixed(0)+'deg)';if(p.y>H+60){p.d.remove();parts.splice(i,1)}continue}
p.life-=dt*(p.half?.45:(p.decay||1.4));p.vy+=(p.half?G:900)*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
if(p.half){p.r+=p.vr*dt;p.half.style.transform='translate('+p.x.toFixed(1)+'px,'+p.y.toFixed(1)+'px) rotate('+p.r.toFixed(0)+'deg)';p.half.style.opacity=Math.max(0,Math.min(1,p.life*1.6))}else{p.d.style.transform='translate('+p.x.toFixed(1)+'px,'+p.y.toFixed(1)+'px) scale('+Math.max(0,p.life).toFixed(2)+')';p.d.style.opacity=Math.max(0,p.life)}
if(p.life<=0||p.y>H+80){(p.half||p.d).remove();parts.splice(i,1)}}
cx.clearRect(0,0,W,H);var n=performance.now();trail=trail.filter(function(t){return n-t.t<260});
if(trail.length>1){for(var j=1;j<trail.length;j++){var a=trail[j-1],b=trail[j],k=1-(n-b.t)/260;cx.strokeStyle='rgba(255,255,255,'+k+')';cx.lineWidth=2+7*k;cx.lineCap='round';cx.shadowColor='#F2A94B';cx.shadowBlur=12;cx.beginPath();cx.moveTo(a.x,a.y);cx.lineTo(b.x,b.y);cx.stroke()}}
requestAnimationFrame(tick)}
function go(){if(running||!vis||document.hidden)return;running=true;pt=performance.now();requestAnimationFrame(tick)}
if('IntersectionObserver' in window)new IntersectionObserver(function(en){vis=en[0].isIntersecting;if(vis)go()},{threshold:0}).observe(hero);
document.addEventListener('visibilitychange',go);
go();
})();
