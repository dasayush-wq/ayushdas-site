(function(){var top=document.getElementById('top');if(!top)return;var hero=top.querySelector('.hero');
var sh=document.createElement('div');sh.className='rshade';sh.setAttribute('aria-hidden','true');top.appendChild(sh);
var rm=matchMedia('(prefers-reduced-motion:reduce)').matches,tk=false;
function tick(){tk=false;var h=innerHeight,p=Math.min(1,Math.max(0,scrollY/h));sh.style.opacity=(p*.55).toFixed(3);
 if(!rm&&hero){hero.style.opacity=(1-p*1.15).toFixed(3);hero.style.transform='translateY('+(-p*28).toFixed(1)+'px) scale('+(1-.05*p).toFixed(3)+')'}}
function req(){if(!tk){tk=true;requestAnimationFrame(tick)}}
addEventListener('scroll',req,{passive:true});addEventListener('resize',req);tick()})();
