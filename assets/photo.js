(function(){
var d=document,$=function(s,c){return Array.prototype.slice.call((c||d).querySelectorAll(s))};
/* nav solid on scroll */
var nav=$('.nav-wrap')[0];function sc(){nav&&nav.classList.toggle('solid',window.scrollY>40)}sc();window.addEventListener('scroll',sc,{passive:true});
/* hero slider */
var sl=$('.hero2 .slide'),dots=$('.dots i'),n=0,T;
function show(i){sl.forEach(function(s,k){s.classList.toggle('on',k===i)});dots.forEach(function(s,k){s.classList.remove('on');if(k===i){void s.offsetWidth;s.classList.add('on')}});n=i}
function loop(){clearInterval(T);T=setInterval(function(){show((n+1)%sl.length)},5500)}
if(sl.length>1){show(0);loop();dots.forEach(function(x,i){x.addEventListener('click',function(){show(i);loop()})})}
/* reveal */
var rv=$('.rv');
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12});rv.forEach(function(r){io.observe(r)})}else{rv.forEach(function(r){r.classList.add('in')})}
/* counter */
$('[data-count]').forEach(function(el){var end=+el.getAttribute('data-count'),done=false;el.textContent='0'+(el.getAttribute('data-suf')||'');var o=new IntersectionObserver(function(es){if(es[0].isIntersecting&&!done){done=true;var t0=null;(function f(t){t0=t0||t;var p=Math.min((t-t0)/1400,1);el.textContent=Math.round(end*(1-Math.pow(1-p,3)))+(el.getAttribute('data-suf')||'');if(p<1)requestAnimationFrame(f)})(performance.now())}},{threshold:.6});o.observe(el)});
/* filters */
var chips=$('.chip'),figs=$('.mason figure');
chips.forEach(function(c){c.addEventListener('click',function(){chips.forEach(function(x){x.setAttribute('aria-pressed',x===c)});var f=c.getAttribute('data-f');figs.forEach(function(g){g.hidden=!(f==='all'||g.getAttribute('data-c')===f)})})});
/* lightbox */
var lb=$('.lb')[0],li=lb.querySelector('img'),ct=lb.querySelector('.ct'),cur=0,list=[];
function setList(){return $('.mason figure:not([hidden]),.strip figure')}
function open(f){list=f.closest('.strip')?$('.strip figure'):$('.mason figure:not([hidden])');cur=list.indexOf(f);paint();lb.classList.add('open');d.body.style.overflow='hidden'}
function paint(){var f=list[cur];li.src=f.getAttribute('data-full');li.alt=f.querySelector('img').alt;ct.textContent=(cur+1)+' / '+list.length}
function close(){lb.classList.remove('open');d.body.style.overflow='';li.removeAttribute('src')}
function go(k){cur=(cur+k+list.length)%list.length;paint()}
$('.mason figure,.strip figure').forEach(function(f){f.addEventListener('click',function(){open(f)})});
lb.querySelector('.x').onclick=close;lb.querySelector('.pv').onclick=function(){go(-1)};lb.querySelector('.nx').onclick=function(){go(1)};
lb.addEventListener('click',function(e){if(e.target===lb)close()});
d.addEventListener('keydown',function(e){if(!lb.classList.contains('open'))return;if(e.key==='Escape')close();if(e.key==='ArrowLeft')go(-1);if(e.key==='ArrowRight')go(1)});
var sx=0;lb.addEventListener('touchstart',function(e){sx=e.touches[0].clientX},{passive:true});lb.addEventListener('touchend',function(e){var dx=e.changedTouches[0].clientX-sx;if(Math.abs(dx)>50)go(dx<0?1:-1)});
})();
