/* Home page: hover-to-widen halves, custom cursor and the "fix the email" mini-game. */
(function(){
var d=document,$=function(s,r){return(r||d).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||d).querySelectorAll(s))};
var A=$('#A');if(!A)return;
var es=(d.documentElement.lang||'es').slice(0,2)==='es';
var T=es?{choose:'Elige',view:'Ver',cls:'Clases',head:'Correo a tu jefa · borrador',fixed:' / 3 corregidos',tap:'Toca lo subrayado',good:'Muy bien. Quedan ',done:'¡Listo!',pick:'¿Cuál suena natural?',send:'Enviar ➤',sent:'Enviado ✓',again:'Otra vez',cta:'Descubre tu nivel · diagnóstico gratis →',ctaHref:'ingles/index.html#diagnostico'}
 :{choose:'Choose',view:'View',cls:'Classes',head:'Email to your boss · draft',fixed:' / 3 fixed',tap:'Tap what’s underlined',good:'Nice. ',done:'Done!',pick:'Which sounds natural?',send:'Send ➤',sent:'Sent ✓',again:'Try again',cta:'Find your level · free diagnostic →',ctaHref:'english/index.html#diagnostico'};
var left=es?' quedan':' left';
var E=es?[{w:'am agree',ok:'agree',bad:'am agreeing',hint:'“agree” ya es el verbo. No lleva “am”.'},{w:'have a doubt',ok:'have a question',bad:'have a consult',hint:'En inglés una “doubt” es desconfianza. Para una consulta: “question”.'},{w:'explain me',ok:'explain to me',bad:'explain for me',hint:'Con “explain” se usa “to”: explain to me.'}]
:[{w:'am agree',ok:'agree',bad:'am agreeing',hint:'“Agree” is already the verb. It doesn’t take “am”.'},{w:'have a doubt',ok:'have a question',bad:'have a consult',hint:'A “doubt” means you distrust something. To ask about something, say “question”.'},{w:'explain me',ok:'explain to me',bad:'explain for me',hint:'“Explain” takes “to”: explain to me.'}];
function setHov(k){if(A.dataset.open)return;A.dataset.hov=k||'';var c=$('#cur');if(c)c.textContent=k==='ph'?T.view:k==='en'?T.cls:T.choose}
var fine=window.matchMedia('(hover:hover) and (pointer:fine) and (min-width:861px)');
var panes=$$('#A .pane');
panes.forEach(function(p){
 p.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse'&&fine.matches)setHov(p.dataset.k)});
 p.addEventListener('focusin',function(){if(fine.matches)setHov(p.dataset.k)});
 p.addEventListener('click',function(e){
  if(e.target.closest('.demo,a,button'))return;
  var a=$('a.f',p);if(!a)return;
  if(fine.matches){go(a.href,p.dataset.k)}
 });
});
A.addEventListener('pointerleave',function(){if(!A.dataset.open)setHov('');A.classList.remove('in','ond')});
var demo=$('#demo');
if(demo){demo.addEventListener('pointerenter',function(){A.classList.add('ond')});demo.addEventListener('pointerleave',function(){A.classList.remove('ond')})}
var ap={x:0,y:0,cx:0,cy:0},cur=$('#cur'),raf=null;
A.addEventListener('pointermove',function(e){if(e.pointerType!=='mouse'||!fine.matches)return;var r=A.getBoundingClientRect();ap.x=e.clientX-r.left;ap.y=e.clientY-r.top;A.classList.add('in');if(!raf)loop()});
function loop(){ap.cx+=(ap.x-ap.cx)*.18;ap.cy+=(ap.y-ap.cy)*.18;if(cur){cur.style.left=ap.cx+'px';cur.style.top=ap.cy+'px'}
 if(Math.abs(ap.x-ap.cx)<.5&&Math.abs(ap.y-ap.cy)<.5){raf=null;return}raf=requestAnimationFrame(loop)}
function go(href,k){if(!fine.matches||matchMedia('(prefers-reduced-motion:reduce)').matches){location.href=href;return}A.dataset.open=k;setTimeout(function(){location.href=href},450)}
window.addEventListener('pageshow',function(){delete A.dataset.open;setHov('')});
setTimeout(function(){A.classList.remove('intro')},1200);

/* mini-game: fix the email */
if(!demo)return;
var gen=0;function sleep(ms){return new Promise(function(r){setTimeout(r,ms)})}
function game(){
 var my=++gen,done=0;
 demo.innerHTML='<div class="dh"><span>'+T.head+'</span><span class="badge" id="bd">0'+T.fixed+'</span></div>'
 +'<div class="mail">Hi Carla, I <button type="button" class="err" data-e="0">am agree</button> with the plan, but I <button type="button" class="err" data-e="1">have a doubt</button> about the budget. Can you <button type="button" class="err" data-e="2">explain me</button> the numbers?</div>'
 +'<div class="prog"><i></i><i></i><i></i><span id="pt">'+T.tap+'</span><button type="button" class="send" id="sd" disabled>'+T.send+'</button></div><div id="rp" aria-live="polite"></div>';
 function close(){$$('.pop',demo).forEach(function(p){p.remove()})}
 $$('.err',demo).forEach(function(sp){sp.addEventListener('click',function(ev){
  ev.stopPropagation();var e=E[+sp.dataset.e];close();
  var pop=d.createElement('div');pop.className='pop';pop.innerHTML='<small>'+T.pick+'</small>';
  var opts=Math.random()<.5?[e.ok,e.bad]:[e.bad,e.ok];
  opts.forEach(function(o){var b=d.createElement('button');b.type='button';b.textContent=o;b.onclick=function(ev2){ev2.stopPropagation();
   if(o===e.ok){sp.className='fixed';sp.textContent=e.ok;sp.disabled=true;close();done++;$$('.prog i',demo)[done-1].classList.add('on');$('#bd').textContent=done+T.fixed;
    $('#pt').textContent=done<3?T.good+(3-done)+left:T.done;if(done===3){var s=$('#sd');s.disabled=false;s.classList.add('ready')}}
   else{b.classList.add('bad');var em=$('em',pop)||pop.appendChild(d.createElement('em'));em.textContent=e.hint}};pop.appendChild(b)});
  demo.appendChild(pop);var r=sp.getBoundingClientRect(),dr=demo.getBoundingClientRect();
  pop.style.left=Math.max(8,Math.min(r.left-dr.left,dr.width-pop.offsetWidth-8))+'px';pop.style.top=(r.bottom-dr.top+8)+'px';
 })});
 demo.addEventListener('click',function(e){if(!e.target.closest('.err,.pop'))close()});
 $('#sd').addEventListener('click',function(e){e.stopPropagation();var s=$('#sd');if(!s.classList.contains('ready'))return;
  s.classList.remove('ready');s.disabled=true;s.textContent=T.sent;var pl=d.createElement('span');pl.className='plane';pl.textContent='✈️';pl.setAttribute('aria-hidden','true');demo.appendChild(pl);
  sleep(1200).then(function(){if(my!==gen)return;
   $('#rp').innerHTML='<div class="reply"><b>Carla:</b> Great, thanks! Let\u2019s go through the numbers tomorrow 👍</div><div class="after"><a class="btn f" href="'+T.ctaHref+'">'+T.cta+'</a><button type="button" class="again" id="ag">'+T.again+'</button></div>';
   $('#ag').onclick=function(ev){ev.stopPropagation();game()}})});
}
game();
})();
