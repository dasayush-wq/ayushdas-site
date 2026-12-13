(function(){if(!document.body.classList.contains('glass'))return;
var sel='.quiz,.card,.vs,.paper,.faq details,.calc,.club,.ppanel,.rcard,.rsub div,.stat,.tile,.flow>div,.big,.coach,.eab-t,.hero-v .panel,.howto';
var els=[].slice.call(document.querySelectorAll(sel));
var rm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
els.forEach(function(e,i){if(!rm&&!e.closest('.hero')&&!e.classList.contains('rcard')){e.classList.add('grv');e.style.setProperty('--i',i%4)}
e.addEventListener('pointermove',function(ev){var r=e.getBoundingClientRect();e.style.setProperty('--mx',(ev.clientX-r.left)+'px');e.style.setProperty('--my',(ev.clientY-r.top)+'px')})});
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}})},{threshold:.12,rootMargin:'0px 0px -6% 0px'});document.querySelectorAll('.grv').forEach(function(e){io.observe(e)})}else document.querySelectorAll('.grv').forEach(function(e){e.classList.add('in')});
var pr=document.createElement('div');pr.className='gprog';document.body.appendChild(pr);var nv=document.querySelector('.nav-sticky');
function sc(){var h=document.documentElement.scrollHeight-innerHeight;pr.style.width=(h>0?scrollY/h*100:0)+'%';if(nv)nv.classList.toggle('sm',scrollY>40)}addEventListener('scroll',sc,{passive:true});sc();
var pn=document.querySelector('.hero-v .panel');if(pn&&!rm){pn.addEventListener('pointermove',function(e){var r=pn.getBoundingClientRect();pn.style.setProperty('--ry',((e.clientX-r.left)/r.width-.5)*8+'deg');pn.style.setProperty('--rx',-((e.clientY-r.top)/r.height-.5)*8+'deg')});pn.addEventListener('pointerleave',function(){pn.style.setProperty('--ry','0deg');pn.style.setProperty('--rx','0deg')})}
var mg=document.querySelector('.hero .btn-teal');if(mg&&!rm){mg.addEventListener('pointermove',function(e){var r=mg.getBoundingClientRect();mg.style.transform='translate('+((e.clientX-r.left-r.width/2)*.1)+'px,'+((e.clientY-r.top-r.height/2)*.18)+'px) scale(1.03)'});mg.addEventListener('pointerleave',function(){mg.style.transform=''})}
})();
