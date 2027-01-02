(function(){
var S=document.querySelector('.stats');if(!S||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
var base=document.currentScript?document.currentScript.src.replace(/flicker\.js.*$/,'gal/'):'/assets/gal/';
var P=["i107", "i137", "i159", "i169", "i229", "i233", "i273", "i52", "i54", "i61", "i73", "i85", "g1", "g2", "g3", "g4"].map(function(n){return base+n+'-t.jpg'});
var cols=[].slice.call(S.querySelectorAll('.st')),cur=[-1,-1,-1,-1],tok=[0,0,0,0],tm=[0,0,0,0],loaded=false,touch=matchMedia('(hover:none)').matches;
function load(){if(loaded)return;loaded=true;P.forEach(function(u){var i=new Image();i.src=u})}
function flash(el,a,d){el.style.transition='none';el.style.opacity=a;requestAnimationFrame(function(){requestAnimationFrame(function(){el.style.transition='opacity '+d+'ms ease-out';el.style.opacity=0})})}
function jit(img){var s=1.02+Math.random()*.1,x=(Math.random()-.5)*5,y=(Math.random()-.5)*5;img.style.transform='translate('+x+'%,'+y+'%) scale('+s+')'}
function play(i){
  load();var c=cols[i],img=c.querySelector('.fx img'),fl=c.querySelector('.flash');
  clearTimeout(tm[i]);var my=++tok[i];c.classList.add('on');flash(fl,.85,140);var last=-1,t0=Date.now();
  (function step(){
    if(my!==tok[i])return;
    if(touch&&Date.now()-t0>8000){img.style.transform='scale(1.04)';return}
    var k;do{k=Math.floor(Math.random()*P.length)}while(k===last||cur.indexOf(k)>-1);last=k;cur[i]=k;img.src=P[k];jit(img);
    tm[i]=setTimeout(step,62);
  })();
}
function stop(i){var c=cols[i];clearTimeout(tm[i]);tok[i]++;cur[i]=-1;flash(c.querySelector('.flash'),.55,220);c.classList.remove('on')}
if('IntersectionObserver' in window){new IntersectionObserver(function(en,o){if(en[0].isIntersecting){load();o.disconnect()}},{rootMargin:'400px'}).observe(S)}
cols.forEach(function(c,i){
  c.addEventListener('mouseenter',function(){if(!touch)play(i)});
  c.addEventListener('mouseleave',function(){if(!touch)stop(i)});
  c.addEventListener('click',function(){if(touch){c.classList.contains('on')?stop(i):play(i)}});
});
})();
