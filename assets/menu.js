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

var pq=document.getElementById('porque');
if(pq&&window.matchMedia&&window.matchMedia('(hover:hover) and (pointer:fine) and (min-width:900px)').matches){
pq.classList.add('flip-on');
pq.querySelectorAll('.card[data-ex]').forEach(function(c){var h=c.innerHTML;c.tabIndex=0;c.setAttribute('role','button');c.setAttribute('aria-pressed','false');
var tm;function t(){clearTimeout(tm);var f=c.classList.toggle('flipped');c.setAttribute('aria-pressed',f?'true':'false');c.innerHTML=f?'<p>'+c.dataset.ex+'</p>':h;if(f)tm=setTimeout(function(){if(c.classList.contains('flipped'))t()},7000)}
c.addEventListener('click',t);c.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();t()}})})}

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
if(hero){var bk=document.createElement('a');bk.className='bk';bk.href='https://wa.me/56947438112?text='+encodeURIComponent(es?'Hola! Quiero saber más sobre el coaching de inglés':"Hi! I'd like to know more about English coaching");bk.target='_blank';bk.rel='noopener';bk.textContent=es?'Llamada de diagnóstico GRATIS':'FREE diagnostic call';document.body.appendChild(bk);
var cta=document.getElementById('diagnostico');
function bkv(){var y=window.scrollY,hh=hero.getBoundingClientRect().bottom+y;var inCta=cta&&cta.getBoundingClientRect().top<innerHeight&&cta.getBoundingClientRect().bottom>0;bk.classList.toggle('on',y>hh&&!inCta)}
addEventListener('scroll',bkv,{passive:true});addEventListener('resize',bkv);bkv()}
/* chapter rail */
var ch=[].slice.call(document.querySelectorAll('.chapter')).filter(function(c){return !c.hidden&&c.offsetParent!==null});
if(ch.length){var rl=document.createElement('nav');rl.className='rail';rl.setAttribute('aria-label',es?'Capítulos':'Chapters');
function vt(h){if(h.getAttribute('data-short'))return h.getAttribute('data-short');var c=h.cloneNode(true);[].forEach.call(c.querySelectorAll('.focus-sr'),function(x){x.parentNode.removeChild(x)});return c.textContent}
ch.forEach(function(c){var n=c.querySelector('.chap'),h=c.querySelector('h2')||c.querySelector('h3');var a=document.createElement('a');a.href='#'+c.id;a.setAttribute('aria-label',(n?n.textContent+' ':'')+(h?vt(h):''));a.innerHTML='<span>'+(n?n.textContent+' · ':'')+(h?vt(h):'')+'</span><i></i>';a.style.setProperty('--rc',getComputedStyle(c).getPropertyValue('--cn').trim()||'#14796F');rl.appendChild(a)});
document.body.appendChild(rl);var as=[].slice.call(rl.children);
function rv(){var act=-1;ch.forEach(function(c,i){if(c.getBoundingClientRect().top<=innerHeight*.4)act=i});as.forEach(function(a,i){a.classList.toggle('on',i===act)});rl.style.visibility=act<0?'hidden':'visible'}
addEventListener('scroll',rv,{passive:true});addEventListener('resize',rv);rv()}
})();

/* ===== student voices (navy, marquee) ===== */
(function(){var ROOT=document.getElementById('voces');if(!ROOT)return;var ES=(document.documentElement.lang||'').indexOf('es')===0;

var R=[{"n": "Mikaël", "d": "2024-09", "t": "I’ve been working with Ayush for the past 6 months, and it’s been an exceptional experience. His flexible approach, in-depth knowledge, and open discussions have greatly helped me improve. The lessons are always high quality, engaging, and tailored to my needs. I highly recommend him to anyone looking to improve their English!", "k": "fr", "c": "France", "g": "", "ce": "Francia", "p": "/assets/reviewers/mikael.jpg"}, {"n": "Dawid", "d": "2025-12", "t": "Ayush is very open person, who want really to teach you and helps achive your goals, which he reaserched on the ferst meeting. I like lessons with him a lot and I can recommend him for English lessons anyone!", "k": "ru", "c": "Russia", "g": "trial", "ce": "Rusia"}, {"n": "Denis", "d": "2025-10", "t": "Ayush is a great tutor! We always have fun during the classes.", "k": "br", "c": "Brazil", "g": "kind", "ce": "Brasil", "p": "/assets/reviewers/denis.jpg"}, {"n": "Maessio", "d": "2025-05", "t": "Ayush is very helpful with students' needs and is always eager to assist them", "k": "br", "c": "Brazil", "g": "", "ce": "Brasil", "p": "/assets/reviewers/maessio.jpg"}, {"n": "Akhil", "d": "2025-03", "t": "Amazing learning experience", "k": "in", "c": "India", "g": "", "ce": "India"}, {"n": "Sunita", "d": "2024-11", "t": "I’ve been taking classes with Ayush over the past month, and I must say he is outstanding. Ayush is not only highly skilled but also very professional in his approach. His teaching style has been incredibly helpful, and I’ve noticed significant improvement.", "k": "in", "c": "India", "g": "biz", "ce": "India"}, {"n": "Ashwin", "d": "2024-10", "t": "I have been taking classes from Ayush for the last 3 months. As an Indian living abroad, my goal was to gain more confidence in my communication skills at work and I am happy to have achived that. I appreciate Ayush's engaging teaching methods and the home work assignments, which have improved my writing and speaking skills. I value the feedbacks received for each class with the corrections. Thank you, Ayush, for the numerous tips that you regularly recommend which are beneficial in the long term. Overall, I have noticed a tremendous improvement in my grammar and pronounciation. Thanks a lot for your help! I would recommend Ayush to anyone looking to improve their English", "k": "in", "c": "India", "g": "biz", "ce": "India"}, {"n": "Tiffany", "d": "2024-07", "t": "Great teacher !", "k": "fr", "c": "France", "g": "", "ce": "Francia"}, {"n": "Sumana", "d": "2024-04", "t": "It is very easy to learn and improve your level of English with Ayush. He makes it very easy and has completely adapted to what I was looking for. In the trial class, he listened to my goals, adapting the lessons and suggesting a very fun way to improve my level of English. I continue to enjoy every class with Ayush and I have noticed that I have gained a lot of fluency since I started his classes. I am very happy, I would definitely recommend him to everyone.", "k": "es", "c": "Spain", "g": "", "ce": "España", "p": "/assets/reviewers/sumana.jpg"}, {"n": "Żaneta", "d": "2024-04", "t": "Ayush is a very good teacher who pays attention to details, corrects pronunciation, and shows areas that need improvement and development. Lessons with him are pure pleasure, always conducted in a friendly and pleasant atmosphere. With a clear conscience, I recommend lessons with Ayush – you will definitely not regret it. See for yourselves during a trial lesson.", "k": "pl", "c": "Poland", "g": "corr kind", "ce": "Polonia", "p": "/assets/reviewers/zaneta.jpg"}, {"n": "Anonymous", "d": "2024-03", "t": "I had a great trial session with ayush, the reason why I chose him over other tutors is because I connected with him instantly when I read this phrase in his bio “books, not me” I immediately felt that this is the right teacher for me and I decided to book the trial session. Apart from obvious problems he was also able to identify problems which I hadn’t thought about before and he made me understand how I can improve by following a systematic approach. I would recommend you all to book his trial class once and try it for yourself once.", "k": "cl", "c": "Chile", "g": "trial", "ce": "Chile"}, {"n": "saul", "d": "2024-03", "t": "Ayush is helping me gain more confidence little by little, I like the way he explains the different topics :D", "k": "mx", "c": "Mexico", "g": "conf", "ce": "México"}, {"n": "Anonymous", "d": "2024-03", "t": "Ayush is exceptionally great tutor. I am surprised how can someone tell you about yourself in just 1 trial session. While other tutors were talking about how they would teach me theory, he evaluated and suggested the right balance for practical and theory. I would love to be his student.", "k": "cl", "c": "Chile", "g": "trial", "ce": "Chile"}, {"n": "Rajeev", "d": "2024-01", "t": "I am writing this feedback honestly and you will realize it after talking to him in your initial session. You will know that you have made the right decision. Ayush is a great person, he is a very good mentor. He is not here just to make money. He is someone who guides students very well, he knows whether a particular course is required for a student or not, rather than just going ahead and assigning unnecessary courses. He understands your personality very well and is a very good psychologist. It is very hard to find such a trainer from the pool of this ocean. He works hard for you and designs the course accordingly. He is a hardworking person dedicated to making you better. He takes ownership to deliver the right results. Go ahead and book his sessions without a second thought in your mind, you will not regret.", "k": "in", "c": "India", "g": "trial", "ce": "India"}, {"n": "mayana", "d": "2023-12", "t": "The class was very productive. The teacher was very attentive, even going over time in the trial class, correcting all the sentences I said wrong. He did a job interview simulation with me and made me feel calm enough to pronounce the words correctly. I signed up for more classes with him.", "k": "br", "c": "Brazil", "g": "biz conf", "ce": "Brasil", "p": "/assets/reviewers/mayana.jpg"}, {"n": "Anonymous", "d": "2023-11", "t": "Ayush is an excellent teacher. He is fully fluent in English. He was very focused on my needs and what I really need at the moment. Perfect!", "k": "br", "c": "Brazil", "g": "", "ce": "Brasil"}, {"n": "Juliana", "d": "2023-11", "t": "He is an excellent teacher. He has a very good methodology for teaching and is very patient, especially in my case since I am starting from scratch. I highly recommend him.", "k": "de", "c": "Germany", "g": "kind", "ce": "Alemania", "p": "/assets/reviewers/juliana.jpg"}, {"n": "Anonymous", "d": "2023-11", "t": "Fantastic Ayush", "k": "es", "c": "Spain", "g": "", "ce": "España"}, {"n": "Priscila", "d": "2023-11", "t": "Great teacher, dynamic, and the classes are super. I recommend it.", "k": "ve", "c": "Venezuela", "g": "", "ce": "Venezuela", "p": "/assets/reviewers/priscila.jpg"}, {"n": "Sunil", "d": "2023-11", "t": "I attended a trial class with Ayush during which I shared my English language concerns with him. He identified some issues and has plans to rectify them. I found his teaching methods to be effective, and he is flexible with scheduling, even willing to allocate more time if it is available.", "k": "in", "c": "India", "g": "trial", "ce": "India", "p": "/assets/reviewers/sunil.jpg"}, {"n": "Sachin", "d": "2023-10", "t": "I am glad having Ayush as my tutor, he is very understanding and soft spoken", "k": "in", "c": "India", "g": "kind", "ce": "India", "p": "/assets/reviewers/sachin.jpg"}, {"n": "Anonymous", "d": "2023-10", "t": "I've had a couple of classes with Ayush so far and I can already tell that he's a great professor (I've already scheduled two more classes with him). Things that I learned that he is good with: - He is able to adapt to your objectives and roleplay if needed. - He's your guy if you need to improve professional and business related english. - He writes down a lot of notes during conversation so you can fix/improve some points later. - His english is very good and he has a vast vocabulary from which you can learn from. - He has a flexible schedule, so you should talk to him if you need more classes or more class time.", "k": null, "c": "", "g": "biz corr", "ce": ""}, {"n": "daniel", "d": "2023-10", "t": "Ayush is a wonderful tutor. I'm learning a lot of English conversation and grammar too. He has excellent teaching techniques, passion, and patience. All The classes together are worth it. you'll be satisfied if you have a trial lesson with him.", "k": "cl", "c": "Chile", "g": "kind", "ce": "Chile"}, {"n": "Gabriel", "d": "2023-12", "t": "The best teacher I've seen on Preply. Very professional, friendly, and creative. You have fun from the first lesson, and he helps you understand your weaknesses. He not only helps with grammar and fluency but also with important things like your body language or how you develop ideas in English. 100% recommended.", "k": "es", "c": "Spain", "g": "", "ce": "España", "p": "/assets/reviewers/gabriel.jpg"}, {"n": "Magdalena", "d": "2024-04", "t": "Ayush is the best English teacher I've had on the Preply platform. He's creative, engaging, the lessons fly by, and the language progress is just as fast. I highly recommend him!", "k": "pl", "c": "Poland", "g": "", "ce": "Polonia", "p": "/assets/reviewers/magdalena.jpg"}, {"n": "Anonymous", "d": "2024-06", "t": "Ayush is a dedicated tutor committed to the students' learning progress. His knowledge of the English language is enviable, along with his life experience, having lived in more than 20 countries. With this experience, he can identify the real needs and difficulties that a non-native speaker faces when learning the language. He is punctual, never late or rescheduling his lessons, good-humored, and also patient. This was the best choice I could have made; I am very happy and recommend everyone to take a trial lesson with Ayush.", "k": "cl", "c": "Chile", "g": "", "ce": "Chile"}, {"n": "Danilo", "d": "2023-11", "t": "I've tried a couple of teachers here at Preply, but I have to say that Ayush is the best of the best. His materials are great. In my opinion what sets him apart is the way his approach is with regards to teaching English. He makes you feel comfortable, and creates a friendly atmosphere where I am free to speak anything even if it isn't correct; then he corrects them in a friendly way and keeps nothing down in the error correction box so I can refer to it anytime. He is very creative and I can talk about anything I want and he focuses on learning about me, my history and uses real world scenarios to improve my English; in other words- based on your experiences. This helps me to easily acquire the language. BEST TEACHER EVER!", "k": "br", "c": "Brazil", "g": "", "ce": "Brasil", "p": "/assets/reviewers/danilo.jpg"}],PAL=[['#F5C4B3','#4A1B0C'],['#9FE1CB','#04342C'],['#B5D4F4','#042C53'],['#CECBF6','#26215C'],['#F4C0D1','#4B1528'],['#FAC775','#412402'],['#C0DD97','#173404']];
(function(){var N=R.filter(function(r){return r.k!=='in'}),I=R.filter(function(r){return r.k==='in'});for(var i=I.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=I[i];I[i]=I[j];I[j]=t}var top=N.slice(0,3),rest=N.slice(3);for(var m=I.length;m>0;m--){rest.splice(Math.round(m*rest.length/(I.length+1)),0,I[m-1])}R=top.concat(rest)})();
function pal(n){var h=0;for(var i=0;i<n.length;i++)h=(h*31+n.charCodeAt(i))>>>0;return PAL[h%PAL.length]}
var MO=(ES?['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic']:['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']);
function dt(d){var p=d.split('-');return MO[+p[1]-1]+' '+p[0]}
function av(r,el){var p=pal(r.n);if(r.p){el.style.background='#e8e4dc url('+r.p+') center/cover no-repeat';el.textContent='';return}el.style.background=p[0];el.style.color=p[1];el.textContent=r.n[0].toUpperCase()}
function flag(r){return '/assets/flags/'+r.k+'.svg'}
var off=0,tgt=0,half=1,play=!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches),hov=false,drag=false,moved=0,SP=(ES?[[.5,'Lenta'],[1,'Normal'],[2,'Rápida']]:[[.5,'Slow'],[1,'Normal'],[2,'Fast']]),si=1,last=0;
var track=document.getElementById('vxtrack'),spot=document.getElementById('vxspot'),rail=document.getElementById('vxrail'),pp=document.getElementById('vxpp'),cur=0,cat='all',L=R.slice(),cards=[],ready=false;
function card(r,i,dup){var b=document.createElement('button');b.className='cardb'+(dup?' in':'');b.style.setProperty('--d',Math.min(i,10));b.dataset.i=i;
if(dup){b.setAttribute('aria-hidden','true');b.tabIndex=-1}
b.innerHTML='<div class="hd"><div class="av"></div><div><div class="nm"></div><div class="fl"></div></div></div><p class="q"></p><div class="st">\u2605\u2605\u2605\u2605\u2605</div>';
av(r,b.querySelector('.av'));b.querySelector('.nm').textContent=r.n;b.querySelector('.q').textContent=r.t;
b.querySelector('.fl').innerHTML=(r.k?'<img src="'+flag(r)+'" alt=""> '+(ES?r.ce:r.c)+' \u00b7 ':'')+dt(r.d);
b.onclick=function(){if(moved>6)return;show(i)};return b}
function render(){track.innerHTML='';cards=[];var reps=Math.max(1,Math.ceil(1500/(L.length*346)));
for(var d=0;d<2;d++)for(var q=0;q<reps;q++)L.forEach(function(r,i){var b=card(r,i,d>0||q>0);track.appendChild(b);cards.push(b)});
off=0;tgt=0;half=L.length*reps*(cards[0].offsetWidth+16);track.style.transform='translateX(0)'}
function show(i,first){cur=(i+L.length)%L.length;var r=L[cur];cards.forEach(function(c){c.classList.toggle('sel',+c.dataset.i===cur)});
function fill(){av(r,document.getElementById('vxsav'));document.getElementById('vxsq').textContent=r.t;document.getElementById('vxsw').innerHTML='<b></b>'+(r.k?'<span class="cc"><img src="'+flag(r)+'" alt="">'+(ES?r.ce:r.c)+'</span>':'')+'<span>'+dt(r.d)+'</span><span style="color:#F0B94A">\u2605\u2605\u2605\u2605\u2605</span>';ROOT.querySelector('#vxsw b').textContent=r.n;spot.classList.remove('sw')}
if(first){fill();return}spot.classList.add('sw');setTimeout(fill,260)}

function cw(){return cards[0]?cards[0].offsetWidth+16:346}
function pan(dx){tgt=off+dx}
function ppUI(){pp.textContent=play?'\u275a\u275a':'\u25b6';pp.setAttribute('aria-label',(ES?play?'Pausar desplazamiento':'Reanudar desplazamiento':play?'Pause scrolling':'Resume scrolling'))}
pp.onclick=function(){play=!play;ppUI()};ppUI();
document.getElementById('vxpv').onclick=function(){pan(-cw())};document.getElementById('vxnx').onclick=function(){pan(cw())};
var spd=document.getElementById('vxspd');spd.onclick=function(){si=(si+1)%3;spd.textContent=(ES?'Velocidad: '+SP[si][1]:'Speed: '+SP[si][1]);spd.setAttribute('aria-label',(ES?'Velocidad de desplazamiento: '+SP[si][1].toLowerCase():'Scroll speed: '+SP[si][1].toLowerCase()))};
rail.addEventListener('mouseenter',function(){hov=true});rail.addEventListener('mouseleave',function(){hov=false});
var sx=0,so=0;
rail.addEventListener('pointerdown',function(e){if(e.button>0)return;drag=true;moved=0;sx=e.clientX;so=off;rail.classList.add('drag')});
window.addEventListener('pointermove',function(e){if(!drag)return;var dx=e.clientX-sx;moved=Math.max(moved,Math.abs(dx));off=so-dx;tgt=off});
window.addEventListener('pointerup',function(){if(!drag)return;drag=false;rail.classList.remove('drag');setTimeout(function(){moved=0},0)});
rail.addEventListener('wheel',function(e){if(Math.abs(e.deltaX)>Math.abs(e.deltaY)){e.preventDefault();off+=e.deltaX;tgt=off}},{passive:false});
rail.addEventListener('keydown',function(e){if(e.key==='ArrowRight'){e.preventDefault();pan(cw())}else if(e.key==='ArrowLeft'){e.preventDefault();pan(-cw())}else if(e.key===' '&&e.target===rail){e.preventDefault();pp.click()}});
function tick(t){var dt=Math.min((t-last)/1000||0,.05);last=t;
if(!drag){if(Math.abs(tgt-off)>.5)off+=(tgt-off)*Math.min(1,dt*9);else{if(play&&!hov)off+=38*SP[si][0]*dt;tgt=off}}
while(off>=half){off-=half;tgt-=half}while(off<0){off+=half;tgt+=half}
track.style.transform='translate3d('+(-off)+'px,0,0)';if(vis)requestAnimationFrame(tick);else running=false}
var vis=true,running=true;requestAnimationFrame(tick);
if('IntersectionObserver' in window)new IntersectionObserver(function(e){vis=e[0].isIntersecting;if(vis&&!running){running=true;last=0;requestAnimationFrame(tick)}},{rootMargin:'80px'}).observe(ROOT);
var cnt=document.getElementById('vxcnt2');
ROOT.querySelectorAll('.chip[data-c]').forEach(function(b){b.onclick=function(){ROOT.querySelectorAll('.chip[data-c]').forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});cat=b.dataset.c;
L=cat==='all'?R.slice():R.filter(function(r){return (' '+r.g+' ').indexOf(' '+cat+' ')>-1});
play=play;track.classList.add('fade');spot.classList.add('sw');setTimeout(function(){render();track.classList.remove('fade');cards.forEach(function(c){c.style.transitionDelay='0s'});show(0,true);spot.classList.remove('sw');
cnt.textContent=cat==='all'?(ES?'Arrastra, desliza o usa las flechas \u00b7 pasa el cursor para pausar \u00b7 haz clic en una tarjeta para leerla':'Drag, swipe or use the arrows \u00b7 hover to pause \u00b7 click a card to read it'):(ES?L.length+(L.length>1?' reseñas':' reseña')+' en este grupo \u00b7 pasa el cursor para pausar \u00b7 haz clic en una tarjeta para leerla':L.length+' review'+(L.length>1?'s':'')+' in this group \u00b7 hover to pause \u00b7 click a card to read it')},280)}});
render();show(0,true);
var v=ROOT,big=document.getElementById('vxbig');if(big)big.textContent='5.0';
function go(){v.classList.add('on');var t0=null;(function f(t){if(!t0)t0=t;var p=Math.min((t-t0)/1500,1),e=1-Math.pow(1-p,3);if(p<1)requestAnimationFrame(f)})(performance.now())}
if('IntersectionObserver' in window){new IntersectionObserver(function(e,o){if(e[0].isIntersecting){go();o.disconnect()}},{threshold:.2}).observe(v)}else go();

window.__VR=R;
})();


/* ===== site upgrade: hero review, counters, talk time, proof, report, reveals ===== */
(function(){
var ES=(document.documentElement.lang||'').indexOf('es')===0,RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches,HIO='IntersectionObserver' in window;
function once(el,fn,th){if(!el)return;if(!HIO){fn();return}var o=new IntersectionObserver(function(e){if(e[0].isIntersecting){o.disconnect();fn()}},{threshold:th||.3});o.observe(el)}
/* hero: random review each load */
(function(){var gl=document.getElementById('gl');if(!gl||!window.__VR)return;
var P=window.__VR.filter(function(r){return r.k!=='in'&&r.n.toLowerCase().indexOf('anonym')<0&&r.t&&r.t.length>40});if(!P.length)return;var r=P[Math.floor(Math.random()*P.length)],t=r.t.replace(/\s+/g,' ').trim();
if(t.length>170){t=t.slice(0,170);t=t.slice(0,t.lastIndexOf(' '))+'\u2026'}
document.getElementById('gq').textContent='\u201c'+t+'\u201d';document.getElementById('gnm').textContent=r.n;document.getElementById('gav').textContent=r.n.charAt(0).toUpperCase();
var f=document.getElementById('gfl');if(r.k){f.src='/assets/flags/'+r.k+'.svg';document.getElementById('gct').textContent=ES?r.ce:r.c}else f.remove();
gl.classList.add('ready')})();
/* counters */
function cu(el){var n=+el.dataset.n,dd=+el.dataset.d||0,s=el.dataset.s||'',fin=el.dataset.f,t0=null;if(RM){el.textContent=fin||n;return}
(function f(t){if(!t0)t0=t;var p=Math.min((t-t0)/1300,1),e=1-Math.pow(1-p,3),v=(n*e).toFixed(dd);if(n>=1000)v=v.replace(/\B(?=(\d{3})+(?!\d))/g,'.');el.textContent=p>=1?(fin||v):v+(s&&p>.98?s:'');if(p<1)requestAnimationFrame(f)})(performance.now())}
var st=document.getElementById('astats');if(st)once(st,function(){st.classList.add('in');st.querySelectorAll('em[data-n]').forEach(cu)},.25);
/* talk time */
var gx=document.getElementById('gxp');
if(gx){var seg=document.getElementById('gseg'),g60=document.getElementById('g60'),wave=document.getElementById('gwave'),gm=document.getElementById('gm'),D=gx.dataset;
for(var i=0;i<60;i++){var c=document.createElement('i');c.style.setProperty('--d',i);g60.appendChild(c)}
for(var i=0;i<40;i++){var w=document.createElement('i');w.style.setProperty('--i',i);wave.appendChild(w)}
for(var n=1;n<=8;n++)(function(n){var b=document.createElement('button');b.type='button';b.setAttribute('role','radio');b.textContent=n===1?'1:1':n;b.setAttribute('aria-label',n===1?'1:1':n+' '+D.ppl);b.onclick=function(){setN(n)};seg.appendChild(b)})(n);
function fm(v){return String(Math.round(v*10)/10)}
function cnt(el,to){var from=+el.textContent||0,t0=null;if(RM){el.textContent=fm(to);return}(function f(t){if(!t0)t0=t;var p=Math.min((t-t0)/700,1),e=1-Math.pow(1-p,3);el.textContent=fm(from+(to-from)*e);if(p<1)requestAnimationFrame(f)})(performance.now())}
function setN(n){var m=42/n,m8=42/8,mr=Math.round(m);[].forEach.call(seg.children,function(b,i){b.setAttribute('aria-checked',i+1===n?'true':'false')});
[].forEach.call(g60.children,function(c,i){c.classList.toggle('on',i<mr)});
var a=Math.max(.3,m/42*1.9);[].forEach.call(wave.children,function(w){w.style.setProperty('--a',(a*(.45+Math.random()*.9)).toFixed(2))});
cnt(gm,m);document.getElementById('gt').textContent=(n===1?D.one:D.many).replace('{m}',fm(m)).replace('{n}',n);
var x=fm(m/m8);document.getElementById('gcmp').innerHTML='<span>'+D.c8+': <b>'+fm(m8)+' min</b></span><span>'+D.cn.replace('{n}',n===1?'1 (1:1)':n)+': <b>'+fm(m)+' min</b></span><span>'+D.cx.replace('{x}',x)+'</span>'}
setN(1);gm.textContent='0';once(gx,function(){setN(1)},.4);if(HIO)new IntersectionObserver(function(e){gx.classList.toggle('live',e[0].isIntersecting)},{threshold:.1}).observe(gx);else gx.classList.add('live')}
/* proof */
var pf=document.getElementById('pflow');
if(pf)once(pf,function(){pf.classList.add('go');var f=document.getElementById('ladf'),m=document.getElementById('ladm'),fr=document.querySelector('.lad-r .from'),to=document.querySelector('.lad-r .to');
f.style.width='66%';m.style.left='66%';setTimeout(function(){fr.classList.add('lit')},300);setTimeout(function(){fr.classList.remove('lit');to.classList.add('lit')},1900)},.25);
var cs=document.getElementById('cs'),cz=document.getElementById('cmpz'),cb=document.getElementById('cb');
if(cs&&cz){cz.style.setProperty('--p','12%');cs.addEventListener('input',function(){var v=+cs.value;cz.style.setProperty('--p',v+'%');var D=cs.dataset;cb.textContent=v<34?D.b1:v>66?D.b2:D.b3})}
/* report */
var paper=document.getElementById('paper'),parts=[].slice.call(document.querySelectorAll('#parts li'));
if(paper&&parts.length){var pz=[].slice.call(paper.querySelectorAll('.pz'));
function pick(z){paper.classList.toggle('all',z==null);pz.forEach(function(p){p.classList.toggle('on',z!=null&&+p.dataset.z===z)});parts.forEach(function(l,i){l.classList.toggle('on',z!=null&&i===z)})}
parts.forEach(function(l,i){l.tabIndex=0;l.addEventListener('mouseenter',function(){pick(i)});l.addEventListener('focus',function(){pick(i)});l.addEventListener('click',function(){pick(i)});l.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();pick(i)}})});
document.getElementById('parts').addEventListener('mouseleave',function(){pick(null)});document.getElementById('parts').addEventListener('focusout',function(e){if(!document.getElementById('parts').contains(e.relatedTarget))pick(null)});
var bi=[].slice.call(paper.querySelectorAll('.bars i'));bi.forEach(function(i){i.dataset.w=i.style.width;if(!RM)i.style.width='0'});
var tl=[].slice.call(paper.querySelectorAll('.tile b')).filter(function(b){return /^\d+\.\d$/.test(b.textContent.trim())});tl.forEach(function(b){b.dataset.f=b.textContent.trim();b.dataset.n=b.dataset.f;b.dataset.d=1});
once(paper,function(){bi.forEach(function(i){i.style.width=i.dataset.w});tl.forEach(cu)},.3)}
/* scroll reveals + hover lift for the other sections */
var SEL='#por-que-1a1 .vs-r,#porque .card,#personas .card,#personas .quiz,#calculadora .calc,#empresas .card,#club .club,#terminos .card,#camino .ptabs,#camino .ppanels,#faq .fsearch,#faq details';
var els=[].slice.call(document.querySelectorAll(SEL));
els.forEach(function(e,i){e.classList.add('rv');if(e.matches('.card,.quiz,.calc,#faq details'))e.classList.add('hv');e.style.setProperty('--rk',(i%4))});
if(!HIO||RM){els.forEach(function(e){e.classList.add('in')})}else{var io=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}})},{threshold:.08});els.forEach(function(e){io.observe(e)})}

/* terms: hanging emojis + click burst */
var TC=[].slice.call(document.querySelectorAll('#terminos .card')),EM=['\ud83d\udcc5','\ud83d\udcb8','\u23f0','\ud83e\uddf1'];
TC.forEach(function(c,i){var e=document.createElement('span');e.className='emo';e.setAttribute('aria-hidden','true');e.textContent=EM[i%EM.length];c.appendChild(e);
c.addEventListener('click',function(ev){if(RM)return;c.classList.remove('bump');void c.offsetWidth;c.classList.add('bump');
for(var k=0;k<6;k++){var s=document.createElement('span');s.className='burst';s.textContent=EM[i%EM.length];s.style.setProperty('--dx',((Math.random()-.5)*120).toFixed(0)+'px');s.style.setProperty('--dy',(-(50+Math.random()*70)).toFixed(0)+'px');s.style.setProperty('--r',((Math.random()-.5)*80).toFixed(0)+'deg');c.appendChild(s);setTimeout(function(x){x.remove()}.bind(null,s),900)}})});
})();

/* floating testimonial: new review at every chapter */
(function(){if(!window.__VR||!('IntersectionObserver' in window))return;
var es=document.documentElement.lang==='es',ch=[].slice.call(document.querySelectorAll('.chapter'));if(!ch.length)return;
var hero=((document.getElementById('gnm')||{}).textContent||'').trim();
var P=window.__VR.filter(function(r){return r.t&&r.t.length>40&&(r.n!==hero||r.n.toLowerCase().indexOf('anonym')===0)});if(P.length<2)return;
for(var i=P.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),x=P[i];P[i]=P[j];P[j]=x}
var box=document.createElement('div');box.className='ftr';box.setAttribute('aria-live','off');document.body.appendChild(box);
var n=0,cur=null,off=false,last=null;
function kill(o){o.classList.add('out');setTimeout(function(){o.remove()},520)}
function hide(){if(cur){kill(cur);cur=null}}
function show(){if(off)return;var r=P[n++%P.length],d=document.createElement('aside');d.className='ftc in';
var t=r.t.replace(/\s+/g,' ').trim(),f=r.k?'<img src="'+(location.pathname.indexOf('/en/')>-1?'../../':'../')+'assets/flags/'+r.k+'.svg" alt="" width="19" height="13">':'';
d.innerHTML='<button type="button" class="ftx" aria-label="'+(es?'Cerrar':'Close')+'">×</button><div class="ftt">'+(es?'Lo que dicen mis alumnos':'What students say')+'</div><div class="fts" aria-hidden="true">★★★★★</div><q></q><div class="ftw"><span class="fta"></span><b></b>'+f+'<small></small></div>';
d.querySelector('q').textContent='“'+t+'”';var fa=d.querySelector('.fta');if(r.p){fa.style.cssText='background:#e8e4dc url('+r.p+') center/cover no-repeat;color:transparent';fa.textContent=''}else fa.textContent=r.n.charAt(0).toUpperCase();d.querySelector('b').textContent=(es&&r.n.toLowerCase().indexOf('anonym')===0)?'An\u00f3nimo':r.n;d.querySelector('small').textContent=(es?r.ce:r.c)||'';
d.querySelector('.ftx').onclick=function(){off=true;hide()};
box.appendChild(d);requestAnimationFrame(function(){requestAnimationFrame(function(){d.classList.remove('in')})});hide();cur=d}
var io=new IntersectionObserver(function(e){e.forEach(function(en){if(!en.isIntersecting||en.target===last)return;last=en.target;
if(en.target.id==='voces')hide();else show()})},{rootMargin:'-45% 0px -50% 0px'});
ch.forEach(function(c){io.observe(c)});
/* hide again if the user returns to the hero */
var hh=document.querySelector('.hero-v')||document.querySelector('.hero');if(hh){new IntersectionObserver(function(e){if(e[0].isIntersecting){last=null;hide()}},{threshold:.35}).observe(hh)}
})();

/* mobile bio read more */
(function(){var b=document.getElementById('biorm'),c=document.getElementById('bioc');if(!b||!c)return;var t=c.parentNode,sc=t.parentNode;t.classList.add('bio-on');sc.classList.add('bio-js');b.hidden=false;
b.addEventListener('click',function(){var o=c.classList.toggle('open');sc.classList.toggle('bio-open',o);c.style.maxHeight=o?c.scrollHeight+'px':'';b.setAttribute('aria-expanded',o);b.firstElementChild.textContent=o?b.dataset.less:b.dataset.more});
window.addEventListener('resize',function(){if(c.classList.contains('open'))c.style.maxHeight=c.scrollHeight+'px'})})();

/* proof: replay the CEFR ladder every time the section is opened */
(function(){var pr=document.getElementById('proof');if(!pr)return;var f=document.getElementById('ladf'),m=document.getElementById('ladm'),fr=document.querySelector('.lad-r .from'),to=document.querySelector('.lad-r .to');if(!f||!m||!fr||!to)return;
var RM=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches,t1,t2,t3,was=pr.classList.contains('open');
function reset(){clearTimeout(t1);clearTimeout(t2);clearTimeout(t3);f.style.transition='none';m.style.transition='none';f.style.width='0';m.style.left='0';fr.classList.remove('lit');to.classList.remove('lit');void f.offsetWidth;f.style.transition='';m.style.transition=''}
function play(){if(RM){f.style.width='66%';m.style.left='66%';to.classList.add('lit');return}
t1=setTimeout(function(){f.style.width='66%';m.style.left='66%';t2=setTimeout(function(){fr.classList.add('lit')},300);t3=setTimeout(function(){fr.classList.remove('lit');to.classList.add('lit')},1900)},450)}
new MutationObserver(function(){var o=pr.classList.contains('open');if(o&&!was){reset();play()}else if(!o&&was){reset()}was=o}).observe(pr,{attributes:true,attributeFilter:['class']})})();
