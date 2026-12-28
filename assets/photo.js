(function(){
var d=document,$=function(s,c){return Array.prototype.slice.call((c||d).querySelectorAll(s))};
/* nav solid on scroll */
var nav=$('.nav-wrap')[0];function sc(){nav&&nav.classList.toggle('solid',window.scrollY>40)}sc();window.addEventListener('scroll',sc,{passive:true});
/* kinetic words */
var rot=$('.rot span'),ri=0;
if(rot.length){rot[0].className='on';setInterval(function(){var o=rot[ri];o.className='out';ri=(ri+1)%rot.length;var nx=rot[ri];nx.className='';void nx.offsetWidth;nx.className='on';setTimeout(function(){o.className=''},700)},2300)}
/* split reveal: tap/click to open */
var sp=$('.split article');sp.forEach(function(a){a.addEventListener('click',function(){sp.forEach(function(x){x.classList.toggle('open',x===a)})})});
/* photo shuffle */
var sh=$('.shuf')[0];
if(sh){var cards=$('figure',sh),busy=false,hov=false;
function order(){cards.forEach(function(c,i){c.style.setProperty('--i',i)})}
function next(){if(busy)return;busy=true;var f=cards[0];f.classList.add('fly');setTimeout(function(){cards.push(cards.shift());f.style.transition='none';f.classList.remove('fly');order();void f.offsetWidth;f.style.transition='';busy=false},650)}
sh.addEventListener('click',next);sh.addEventListener('mouseenter',function(){hov=true});sh.addEventListener('mouseleave',function(){hov=false});
if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches){setInterval(function(){if(!hov&&!d.hidden)next()},3200)}}
/* colour flood */
var fl=$('[data-flood]'),base='#ffffff',cur='';
function flood(){var mid=window.innerHeight*.5,c=base;fl.forEach(function(s){var r=s.getBoundingClientRect();if(r.top<=mid&&r.bottom>=mid)c=s.getAttribute('data-flood')});if(c!==cur){cur=c;d.body.style.backgroundColor=c}}
if(fl.length){window.addEventListener('scroll',flood,{passive:true});window.addEventListener('resize',flood);flood()}
/* links dropdown */
var db=$('.dd-b')[0],dm=$('.dd-m')[0];
if(db&&dm){
function pos(){var r=db.getBoundingClientRect(),w=dm.offsetWidth||340;dm.style.top=(r.bottom+10)+'px';dm.style.left=Math.max(12,Math.min(window.innerWidth-w-12,r.right-w))+'px'}
function dclose(){dm.hidden=true;db.setAttribute('aria-expanded','false')}
db.addEventListener('click',function(e){e.stopPropagation();if(dm.hidden){dm.hidden=false;db.setAttribute('aria-expanded','true');pos()}else dclose()});
d.addEventListener('click',function(e){if(!dm.hidden&&!dm.contains(e.target))dclose()});
d.addEventListener('keydown',function(e){if(e.key==='Escape'&&!dm.hidden){dclose();db.focus()}});
window.addEventListener('resize',function(){if(!dm.hidden)pos()});window.addEventListener('scroll',function(){if(!dm.hidden)dclose()},{passive:true})}
/* reveal */
var rv=$('.rv');
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12});rv.forEach(function(r){io.observe(r)})}else{rv.forEach(function(r){r.classList.add('in')})}
/* counter */
$('[data-count]').forEach(function(el){var end=+el.getAttribute('data-count'),done=false;el.textContent='0'+(el.getAttribute('data-suf')||'');var o=new IntersectionObserver(function(es){if(es[0].isIntersecting&&!done){done=true;var t0=null;(function f(t){t0=t0||t;var p=Math.min((t-t0)/1400,1);el.textContent=Math.round(end*(1-Math.pow(1-p,3)))+(el.getAttribute('data-suf')||'');if(p<1)requestAnimationFrame(f)})(performance.now())}},{threshold:.6});o.observe(el)});
/* gallery: shuffle on every load */
(function(){var m=document.querySelector('.mason');if(!m)return;var a=[].slice.call(m.children);for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}a.forEach(function(f){m.appendChild(f)})})();
/* filters */
var chips=$('.chip'),figs=$('.mason figure');
chips.forEach(function(c){c.addEventListener('click',function(){chips.forEach(function(x){x.setAttribute('aria-pressed',x===c)});var f=c.getAttribute('data-f');figs.forEach(function(g){g.hidden=!(f==='all'||g.getAttribute('data-c')===f)})})});
/* weddings cinematic carousel */
(function(){var fs=d.querySelector('.fs');if(!fs)return;
var st=fs.querySelector('.fs-stage'),sl=$('.fsf',fs),cnt=fs.querySelector('.fs-cnt'),bar=fs.querySelector('.fs-bar i'),cap=fs.querySelector('.fs-cap'),i=0,t=null,hov=false,vis=false,DUR=6000,rm=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function ld(k){var im=sl[(k+sl.length)%sl.length].querySelector('img');if(im&&!im.getAttribute('src')&&im.getAttribute('data-src'))im.src=im.getAttribute('data-src')}
function ldAll(){sl.forEach(function(_,k){ld(k)})}
if('IntersectionObserver' in window){new IntersectionObserver(function(e,o){if(e[0].isIntersecting){ldAll();o.disconnect()}},{rootMargin:'1200px'}).observe(st)}else ldAll();
function pad(n){return (n<10?'0':'')+n}
function run(){clearTimeout(t);bar.style.transition='none';bar.style.width='0';if(rm||hov||!vis||d.hidden)return;void bar.offsetWidth;bar.style.transition='width '+DUR+'ms linear';bar.style.width='100%';t=setTimeout(function(){go(i+1)},DUR)}
function go(n){i=(n+sl.length)%sl.length;ld(i);ld(i+1);ld(i-1);sl.forEach(function(s,k){s.classList.toggle('on',k===i)});cnt.textContent=pad(i+1)+' / '+pad(sl.length);var s=sl[i];cap.classList.add('sw');setTimeout(function(){cap.querySelector('b').textContent=s.getAttribute('data-t');cap.querySelector('span').textContent=s.getAttribute('data-e');cap.classList.remove('sw')},350);run()}
fs.querySelector('.fs-p').addEventListener('click',function(e){e.stopPropagation();go(i-1)});
fs.querySelector('.fs-n').addEventListener('click',function(e){e.stopPropagation();go(i+1)});
st.addEventListener('mouseenter',function(){hov=true;run()});st.addEventListener('mouseleave',function(){hov=false;run()});
st.addEventListener('keydown',function(e){if(e.key==='ArrowLeft'){e.preventDefault();go(i-1)}if(e.key==='ArrowRight'){e.preventDefault();go(i+1)}});
var sx=0;st.addEventListener('touchstart',function(e){sx=e.touches[0].clientX},{passive:true});st.addEventListener('touchend',function(e){var dx=e.changedTouches[0].clientX-sx;if(Math.abs(dx)>50){go(dx<0?i+1:i-1)}});
d.addEventListener('visibilitychange',run);
if('IntersectionObserver' in window){new IntersectionObserver(function(es){vis=es[0].isIntersecting;if(vis){ld(i+1)}run()},{threshold:.35}).observe(fs)}else{vis=true}
cnt.textContent=pad(1)+' / '+pad(sl.length);run()})();

/* lightbox */
var lb=$('.lb')[0],li=lb.querySelector('img'),ct=lb.querySelector('.ct'),cur=0,list=[];

function open(f){list=f.closest('.fs')?$('.fs-stage .fsf'):$('.mason figure:not([hidden])');cur=list.indexOf(f);paint();lb.classList.add('open');d.body.style.overflow='hidden'}
function paint(){var f=list[cur];li.src=f.getAttribute('data-full');li.alt=f.querySelector('img').alt;ct.textContent=(cur+1)+' / '+list.length}
function close(){lb.classList.remove('open');d.body.style.overflow='';li.removeAttribute('src')}
function go(k){cur=(cur+k+list.length)%list.length;paint()}
$('.mason figure,.fs-stage .fsf').forEach(function(f){f.addEventListener('click',function(){open(f)})});
lb.querySelector('.x').onclick=close;lb.querySelector('.pv').onclick=function(){go(-1)};lb.querySelector('.nx').onclick=function(){go(1)};
lb.addEventListener('click',function(e){if(e.target===lb)close()});
d.addEventListener('keydown',function(e){if(!lb.classList.contains('open'))return;if(e.key==='Escape')close();if(e.key==='ArrowLeft')go(-1);if(e.key==='ArrowRight')go(1)});
var sx=0;lb.addEventListener('touchstart',function(e){sx=e.touches[0].clientX},{passive:true});lb.addEventListener('touchend',function(e){var dx=e.changedTouches[0].clientX-sx;if(Math.abs(dx)>50)go(dx<0?1:-1)});
})();

(function(){var bar=document.querySelector('.rbar i');var links=[].slice.call(document.querySelectorAll('.dd-m a.sp'));if(!bar&&!links.length)return;
var secs=links.map(function(a){return document.querySelector(a.getAttribute('href'))});var tk=false;
function upd(){tk=false;var h=document.documentElement,max=h.scrollHeight-innerHeight;
if(bar)bar.style.width=(max>0?Math.min(100,Math.max(0,scrollY/max*100)):0)+'%';
var act=-1,line=160;secs.forEach(function(s,i){if(s&&s.getBoundingClientRect().top<=line)act=i});
links.forEach(function(a,i){var on=i===act;a.classList.toggle('on',on);if(on)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})}
addEventListener('scroll',function(){if(!tk){tk=true;requestAnimationFrame(upd)}},{passive:true});addEventListener('resize',upd);upd()})();

/* hero reel: shuffle on every load */
(function(){var rw=document.querySelectorAll('.reel .row');if(rw.length<2)return;var u=[];rw.forEach(function(r){var n=r.children.length/2;for(var k=0;k<n;k++){u.push(r.children[k].querySelector('img').getAttribute('src'))}});for(var i=u.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=u[i];u[i]=u[j];u[j]=t}var h=Math.ceil(u.length/2),parts=[u.slice(0,h),u.slice(h)];rw.forEach(function(r,x){var tl=parts[x].map(function(s){return '<i><img src="'+s+'" alt="" loading="eager" referrerpolicy="no-referrer"></i>'}).join('');r.innerHTML=tl+tl})})();

/* hero: camera burst, aperture-iris cut every 1.4s (still photo if "reduce motion") */
(function(){var st=document.querySelector('.hstack');if(!st)return;
var mob=matchMedia('(max-width:900px)').matches,all=[].slice.call(st.children),imgs;
if(mob){imgs=all.slice(0,8);all.slice(8).forEach(function(i){i.remove()})}else{imgs=all.filter(function(i){return !i.classList.contains('pt')});all.forEach(function(i){if(i.classList.contains('pt'))i.remove()})}
var n=imgs.length,hero=st.parentNode,cnt=hero.querySelector('.cnt'),af=hero.querySelector('.af'),pz=hero.querySelector('.hpz'),idx=0,z=1,paused=false,vis=true,timer;
var rm=matchMedia('(prefers-reduced-motion:reduce)');
function pad(k){return k<10?'0'+k:''+k}
if(cnt)cnt.textContent='01 / '+pad(n);
function load(im){if(im.getAttribute('data-src')){im.src=im.getAttribute('data-src');im.removeAttribute('data-src')}}
function loadAll(){imgs.forEach(function(im,i){setTimeout(function(){load(im)},i*300)})}
if(document.readyState==='complete')loadAll();else addEventListener('load',loadAll);
function tick(){var nx=(idx+1)%n,im=imgs[nx];load(im);if(!im.complete||!im.naturalWidth)return;
idx=nx;im.style.zIndex=++z;
if(im.animate)im.animate([{clipPath:'circle(0% at 50% 50%)'},{clipPath:'circle(75% at 50% 50%)'}],{duration:420,easing:'cubic-bezier(.3,.7,.2,1)'});
if(cnt)cnt.textContent=pad(idx+1)+' / '+pad(n);
if(af){af.classList.remove('lock');void af.offsetWidth;af.classList.add('lock')}}
function run(){clearInterval(timer);if(!paused&&vis&&!rm.matches&&n>1)timer=setInterval(tick,1400)}
if(pz)pz.addEventListener('click',function(){paused=!paused;pz.textContent=pz.getAttribute(paused?'data-play':'data-pause');run()});
if('IntersectionObserver' in window)new IntersectionObserver(function(e){vis=e[0].isIntersecting;run()},{threshold:.05}).observe(hero);
document.addEventListener('visibilitychange',function(){vis=!document.hidden;run()});
if(rm.addEventListener)rm.addEventListener('change',run);
run()})();
