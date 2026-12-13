(function(){var d=document,db=d.querySelector('.dd-b'),dm=d.querySelector('.dd-m');if(!db||!dm)return;
function pos(){var r=db.getBoundingClientRect(),w=dm.offsetWidth||320;dm.style.top=(r.bottom+10)+'px';dm.style.left=Math.max(12,Math.min(window.innerWidth-w-12,r.right-w))+'px'}
var y0=0;function close(){dm.hidden=true;db.setAttribute('aria-expanded','false')}
db.addEventListener('click',function(e){e.stopPropagation();if(dm.hidden){dm.hidden=false;db.setAttribute('aria-expanded','true');y0=window.scrollY;pos()}else close()});
d.addEventListener('click',function(e){if(!dm.hidden&&!dm.contains(e.target))close()});
dm.addEventListener('click',function(e){if(e.target.closest('a'))close()});
d.addEventListener('keydown',function(e){if(e.key==='Escape'&&!dm.hidden){close();db.focus()}});
window.addEventListener('resize',function(){if(!dm.hidden)pos()});
window.addEventListener('scroll',function(){if(!dm.hidden&&Math.abs(window.scrollY-y0)>40)close()},{passive:true});
})();

(function(){var d=document,all=[];
function init(b){var p=d.getElementById(b.getAttribute('aria-controls'));if(!p)return;
var pinned=false,tm=0,y0=0,fine=window.matchMedia('(hover:hover) and (pointer:fine)').matches;d.body.appendChild(p);
function pos(){var r=b.getBoundingClientRect(),w=p.offsetWidth,h=p.offsetHeight,vw=window.innerWidth,vh=window.innerHeight;
 var left=Math.max(12,Math.min(vw-w-12,r.left-8));var top=r.bottom+10;if(top+h>vh-12)top=Math.max(12,r.top-h-10);
 p.style.left=left+'px';p.style.top=top+'px'}
var o={hide:hide,isOpen:function(){return !p.hidden}};all.push(o);
function show(){clearTimeout(tm);if(!p.hidden)return;all.forEach(function(x){if(x!==o)x.hide()});p.hidden=false;b.setAttribute('aria-expanded','true');y0=window.scrollY;pos()}
function hide(){clearTimeout(tm);pinned=false;p.hidden=true;b.setAttribute('aria-expanded','false')}
function later(){clearTimeout(tm);if(!pinned)tm=setTimeout(hide,220)}
b.addEventListener('click',function(e){e.stopPropagation();if(!p.hidden&&pinned){hide()}else{pinned=true;show()}});
if(fine){b.addEventListener('mouseenter',show);b.addEventListener('mouseleave',later);p.addEventListener('mouseenter',function(){clearTimeout(tm)});p.addEventListener('mouseleave',later)}
d.addEventListener('click',function(e){if(!p.hidden&&!p.contains(e.target))hide()});
d.addEventListener('keydown',function(e){if(e.key==='Escape'&&!p.hidden){hide();b.focus()}});
window.addEventListener('resize',function(){if(!p.hidden)pos()});
window.addEventListener('scroll',function(){if(!p.hidden&&Math.abs(window.scrollY-y0)>40)hide()},{passive:true})}
Array.prototype.slice.call(d.querySelectorAll('.info-b')).forEach(init);
})();

(function(){var w=document.getElementById('camino');if(!w)return;
var tabs=w.querySelectorAll('.ptab'),ps=w.querySelectorAll('.ppanel');
function set(k){tabs.forEach(function(t){var on=+t.dataset.k===k;t.classList.toggle('on',on);t.setAttribute('aria-selected',on?'true':'false')});
ps.forEach(function(p){p.hidden=+p.dataset.k!==k})}
tabs.forEach(function(t){t.addEventListener('click',function(){set(+t.dataset.k)})});
document.documentElement.classList.add('js');set(0)})();

/* animated stat counters */
(function(){var els=document.querySelectorAll('.stats .stat b');if(!els.length)return;
var rm=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function fmt(v){return String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g,'.')}
els.forEach(function(b){var t=b.textContent;if(/IELTS/i.test(t))return;var m=t.match(/(\d[\d.]*)/);if(!m)return;
var end=parseInt(m[1].replace(/\./g,''),10);if(!end)return;var pre=t.slice(0,m.index),post=t.slice(m.index+m[1].length);
b.style.minWidth=b.getBoundingClientRect().width+'px';b._c=[pre,post,end];});
function run(b){var c=b._c;if(!c||b._d)return;b._d=1;if(rm){return}
var t0=null;(function f(ts){if(t0===null)t0=ts;var p=Math.min((ts-t0)/1200,1),e=1-Math.pow(1-p,3);
b.textContent=c[0]+fmt(c[2]*e)+(p>=1?c[1]:'');if(p<1)requestAnimationFrame(f)})(performance.now())}
if(!('IntersectionObserver' in window)){return}
els.forEach(function(b){if(b._c&&!rm)b.textContent=b._c[0]+'0'+b._c[1]});
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){run(e.target);io.unobserve(e.target)}})},{threshold:.6});
els.forEach(function(b){if(b._c)io.observe(b)})})();

/* plan calculator */
(function(){var c=document.querySelector('.calc');if(!c)return;var cfg=JSON.parse(c.getAttribute('data-cfg'));
function fmt(v){return String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g,'.')}
var sel={p:c.querySelector('[data-g=p] .on'),n:c.querySelector('[data-g=n] .on'),f:c.querySelector('[data-g=f] .on')};
function draw(){var q=sel.p.dataset.quote,fx=+sel.p.dataset.fixed||0,rate=+sel.p.dataset.rate,add=+sel.f.dataset.add,nr=c.querySelector('[data-row=n]');
if(nr)nr.style.display=(q||fx)?'none':'';
var n=fx||+sel.n.dataset.n,d=(q||fx)?0:+sel.n.dataset.d;
if(q){c.querySelector('.ctot').textContent=cfg.quote;c.querySelector('.csub').textContent=cfg.quotesub;
c.querySelector('.cwa').href=cfg.base+'?text='+encodeURIComponent(cfg.waq.replace('{plan}',sel.p.dataset.name));return}
var tot=rate*n*(1-d/100)+add*n;
c.querySelector('.ctot').textContent=fmt(tot)+' CLP';
c.querySelector('.csub').textContent=fx?cfg.fixed.replace('{p}',fmt(tot/n)):(n+' '+cfg.per.replace('{p}',fmt(tot/n))+(d?cfg.disc.replace('{d}',d):''));
var msg=cfg.wa.replace('{plan}',sel.p.dataset.name).replace('{n}',n).replace('{fmt}',sel.f.dataset.fmt.toLowerCase());
c.querySelector('.cwa').href=cfg.base+'?text='+encodeURIComponent(msg)}
c.querySelectorAll('.cg').forEach(function(g){var k=g.dataset.g;g.querySelectorAll('.ctab').forEach(function(b){b.addEventListener('click',function(){
g.querySelectorAll('.ctab').forEach(function(x){x.classList.remove('on');x.setAttribute('aria-checked','false')});
b.classList.add('on');b.setAttribute('aria-checked','true');sel[k]=b;draw()})})});draw()})();

/* scroll progress + active menu item */
(function(){var bar=document.querySelector('.rbar i');var links=[].slice.call(document.querySelectorAll('.dd-m a[href^="#"]'));if(!bar&&!links.length)return;
var secs=links.map(function(a){return document.querySelector(a.getAttribute('href'))});var tk=false;
function upd(){tk=false;var h=document.documentElement,max=h.scrollHeight-innerHeight;
if(bar)bar.style.width=(max>0?Math.min(100,Math.max(0,scrollY/max*100)):0)+'%';
var act=-1,line=140;secs.forEach(function(s,i){if(s&&s.getBoundingClientRect().top<=line)act=i});
links.forEach(function(a,i){var on=i===act;a.classList.toggle('on',on);if(on)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})}
addEventListener('scroll',function(){if(!tk){tk=true;requestAnimationFrame(upd)}},{passive:true});addEventListener('resize',upd);upd()})();

/* hero: rotating word + CEFR chip */
(function(){var r=document.querySelector('.rot');if(!r||(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches))return;
var w=r.getAttribute('data-w').split('|'),i=0,cf=document.querySelector('.cf'),C=['B1','B1+','B2'],c=0;
setInterval(function(){if(document.hidden)return;r.classList.add('out');setTimeout(function(){i=(i+1)%w.length;r.textContent=w[i];r.classList.remove('out')},300);
if(cf){c=(c+1)%C.length;cf.textContent=C[c]}},2600)})();

/* ===== section interactions ===== */
(function(){
var jc=document.querySelector('.jc');
if(jc){var jt=document.querySelector('.jt');jc.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;jc.querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed','false')});b.setAttribute('aria-pressed','true');jt.textContent=b.dataset.t})}
var gs=document.getElementById('gs');
if(gs){var gv=document.getElementById('gv'),gb=document.getElementById('gb'),gt=document.getElementById('gt'),T=gs.dataset;
function g(){var n=+gs.value,m=Math.round(40/n);gv.textContent=n===1?'1:1':n+' '+T.ppl;gb.style.width=Math.round(m/40*100)+'%';gt.textContent=(n===1?T.one:T.many).replace('{m}',m)}
gs.addEventListener('input',g);g()}
var pq=document.getElementById('porque');
if(pq&&window.matchMedia&&window.matchMedia('(hover:hover) and (pointer:fine) and (min-width:900px)').matches){
pq.classList.add('flip-on');
pq.querySelectorAll('.card[data-ex]').forEach(function(c){var h=c.innerHTML;c.tabIndex=0;c.setAttribute('role','button');c.setAttribute('aria-pressed','false');
function t(){var f=c.classList.toggle('flipped');c.setAttribute('aria-pressed',f?'true':'false');c.innerHTML=f?'<p>'+c.dataset.ex+'</p>':h}
c.addEventListener('click',t);c.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();t()}})})}
var cs=document.getElementById('cs');
if(cs){cs.addEventListener('input',function(){document.getElementById('csb').style.clipPath='inset(0 0 0 '+this.value+'%)'})}
})();

/* ===== UX upgrades ===== */
(function(){
var es=/^es/i.test(document.documentElement.lang||'');
function pickPlan(i){var t=document.querySelectorAll('.calc [data-g=p] .ctab');if(t[i])t[i].click()}
document.addEventListener('click',function(e){var p=e.target.closest('.pick');if(p&&p.dataset.plan!==undefined)pickPlan(+p.dataset.plan)});
/* quiz */
var qz=document.getElementById('quiz');
if(qz){var N=es?['La Suite Ejecutiva','El Núcleo Profesional','La Narrativa Global','Módulo de Presentaciones','Coaching de Entrevistas']:['The Executive Suite','The Professional Core','The Global Narrative','Presentations module','Interview Coaching'];
var D=es?['45.000 CLP por hora · Niveles B2 · C1','35.000 CLP por hora · Niveles B1 · B2','25.000 CLP por hora · Niveles A2 · B1','Pide una cotización · Nivel B2 · C1','35.000 CLP por clase, 2 clases · Nivel B1 · C1']:['45.000 CLP per hour · Levels B2 · C1','35.000 CLP per hour · Levels B1 · B2','25.000 CLP per hour · Levels A2 · B1','Ask for a quote · Level B2 · C1','35.000 CLP per class, 2 lessons · Level B1 · C1'];
var T=qz.dataset;
function sel(k){var o=qz.querySelector('[data-q="'+k+'"] [aria-pressed="true"]');return o?o.dataset.v:''}
function draw(){var a=sel('1'),b=sel('2'),i;
if(a==='i')i=4;else if(a==='p')i=3;else if(a==='t')i=2;else i=b==='f'?0:b==='m'?1:2;
var r=document.getElementById('qr');r.querySelector('.qn').textContent=N[i];r.querySelector('.qd').textContent=D[i];
var bt=r.querySelector('.pick');bt.dataset.plan=i;bt.textContent=i===3?T.ask:T.calc}
qz.querySelectorAll('.qo').forEach(function(g){g.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;g.querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed','false')});b.setAttribute('aria-pressed','true');draw()})});draw()}
/* FAQ search */
var fq=document.getElementById('fq');
if(fq){var ds=[].slice.call(document.querySelectorAll('#faq details')),cat='all',no=document.getElementById('fnone');
function f(){var q=fq.value.toLowerCase().trim(),n=0;ds.forEach(function(d){var ok=(cat==='all'||d.dataset.cat===cat)&&(!q||d.textContent.toLowerCase().indexOf(q)>-1);d.style.display=ok?'':'none';if(ok)n++});no.style.display=n?'none':''}
fq.addEventListener('input',f);
document.querySelector('.fcats').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;this.querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed','false')});b.setAttribute('aria-pressed','true');cat=b.dataset.c;f()})}
/* booking pill */
var hero=document.querySelector('.hero');
if(hero){var bk=document.createElement('a');bk.className='bk';bk.href='https://wa.me/56947438112?text='+encodeURIComponent(es?'Hola! Quiero saber más sobre el coaching de inglés':"Hi! I'd like to know more about English coaching");bk.target='_blank';bk.rel='noopener';bk.textContent=es?'Reserva tu diagnóstico GRATIS de 20 min':'Book your FREE 20-min diagnostic';document.body.appendChild(bk);
var cta=document.getElementById('diagnostico');
function bkv(){var y=window.scrollY,hh=hero.getBoundingClientRect().bottom+y;var inCta=cta&&cta.getBoundingClientRect().top<innerHeight&&cta.getBoundingClientRect().bottom>0;bk.classList.toggle('on',y>hh&&!inCta)}
addEventListener('scroll',bkv,{passive:true});addEventListener('resize',bkv);bkv()}
/* chapter rail */
var ch=[].slice.call(document.querySelectorAll('.chapter'));
if(ch.length){var rl=document.createElement('nav');rl.className='rail';rl.setAttribute('aria-label',es?'Capítulos':'Chapters');
ch.forEach(function(c){var n=c.querySelector('.chap'),h=c.querySelector('h2');var a=document.createElement('a');a.href='#'+c.id;a.setAttribute('aria-label',(n?n.textContent+' ':'')+(h?h.textContent:''));a.innerHTML='<span>'+(n?n.textContent+' · ':'')+(h?h.textContent:'')+'</span><i></i>';a.style.setProperty('--rc',getComputedStyle(c).getPropertyValue('--cn').trim()||'#14796F');rl.appendChild(a)});
document.body.appendChild(rl);var as=[].slice.call(rl.children);
function rv(){var act=-1;ch.forEach(function(c,i){if(c.getBoundingClientRect().top<=innerHeight*.4)act=i});as.forEach(function(a,i){a.classList.toggle('on',i===act)});rl.style.visibility=act<0?'hidden':'visible'}
addEventListener('scroll',rv,{passive:true});addEventListener('resize',rv);rv()}
})();

/* ===== student voices ===== */
(function(){var v=document.getElementById('voces');if(!v)return;
var cards=[].slice.call(v.querySelectorAll('.rcard')),list=v.querySelector('.rlist'),T=v.dataset,best=cards.filter(function(c){return c.dataset.best==='1'}),i=0,cat='all',ctry='all',sort='best',shown=5;
var hq=v.querySelector('.rhl blockquote'),hc=v.querySelector('.rhl cite'),dots=v.querySelector('.rdots');
function H(){var c=best[i];hq.textContent=c.querySelector('p').textContent;hc.textContent=c.dataset.n+(c.dataset.cn?' · '+c.dataset.cn:'')+' · '+c.dataset.d;[].forEach.call(dots.children,function(d,k){if(k===i)d.setAttribute('aria-current','true');else d.removeAttribute('aria-current')})}
best.forEach(function(_,k){var b=document.createElement('button');b.type='button';b.setAttribute('aria-label',(k+1)+'/'+best.length);b.onclick=function(){i=k;H()};dots.appendChild(b)});
v.querySelector('.rprev').onclick=function(){i=(i+best.length-1)%best.length;H()};v.querySelector('.rnext').onclick=function(){i=(i+1)%best.length;H()};
var tm=null;function auto(){if(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;clearInterval(tm);tm=setInterval(function(){if(document.hidden)return;i=(i+1)%best.length;H()},7000)}
v.querySelector('.rhl').addEventListener('mouseenter',function(){clearInterval(tm)});v.querySelector('.rhl').addEventListener('mouseleave',auto);v.querySelectorAll('.rctl button').forEach(function(b){b.addEventListener('click',function(){clearInterval(tm)})});
cards.forEach(function(c){var p=c.querySelector('p');if(p.textContent.length>230){c.classList.add('clamp');var b=document.createElement('button');b.type='button';b.className='rtog';b.textContent=T.rm;b.setAttribute('aria-expanded','false');b.onclick=function(){var o=c.classList.toggle('clamp');b.textContent=o?T.rm:T.rl;b.setAttribute('aria-expanded',o?'false':'true')};(c.querySelector('.rb')||c).appendChild(b)}});
var none=document.createElement('p');none.className='rnone';none.textContent=T.none;none.hidden=true;list.after(none);
function L(){var a=cards.filter(function(c){return (cat==='all'||(' '+c.dataset.t+' ').indexOf(' '+cat+' ')>-1)&&(ctry==='all'||c.dataset.k===ctry)});
a.sort(function(x,y){return sort==='best'?(y.dataset.best-x.dataset.best)||(y.dataset.ts-x.dataset.ts):(y.dataset.ts-x.dataset.ts)});
cards.forEach(function(c){c.hidden=true});a.forEach(function(c,k){list.appendChild(c);c.hidden=k>=shown;var bt=c.querySelector('.bt');if(bt)bt.hidden=false});
none.hidden=a.length>0;more.hidden=a.length<=shown}
var more=v.querySelector('.rmore');more.onclick=function(){shown+=5;L()};
v.querySelector('.rchips').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;if(b.dataset.c){cat=b.dataset.c;shown=5;v.querySelectorAll('.rchips [data-c]').forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')})}
else if(b.classList.contains('rsort')){sort=sort==='best'?'new':'best';b.textContent=sort==='best'?T.sb:T.sn}L()});
v.querySelector('.rcty').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;ctry=b.dataset.k;shown=5;v.querySelectorAll('.rcty button').forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});L()});
H();L();auto()})();
