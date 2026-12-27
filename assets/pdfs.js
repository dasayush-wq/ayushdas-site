/* PDF shelf (display + Buy button). Money logic lives in the server (worker/), not here.
   To go live: deploy the worker, paste its address in API, set live:true on a product
   (and live:true in worker/src/products.js too). While API is empty or live is false,
   the button falls back to "ask on WhatsApp", so nothing breaks. */
(function(){
var API='https://ef-pdf-shop.ayushdas.workers.dev';            // e.g. 'https://pay.ayushdas.com' (the deployed worker). Empty = shop not active yet.
var WA='56947438112';
var P=[
{id:'cheatsheet',img:'/assets/pdf-covers/36-habits.jpg',cover:'c4',pages:8,level:'B1–B2',price:990,live:true,
 t:{en:['36 Habits to Stop Translating from Spanish','The Cheat-Sheet: false friends, grammar habits, preposition traps and a 60-second self-check.','Cheat-Sheet'],es:['36 hábitos para dejar de traducir del español','La hoja de trucos: falsos amigos, gramática, preposiciones y un autochequeo de 60 segundos.','Hoja de trucos']}},
{id:'email',cover:'c1',pages:24,level:'B1–C1',price:15000,live:false,soon:true,
 t:{en:['The Business English Toolkit','Ready-to-use phrases and templates for clear, polite work emails.','Business English'],es:['El kit de inglés para negocios','Frases y plantillas listas para usar en emails de trabajo claros y cordiales.','Negocios']}},
{id:'meetings',cover:'c2',pages:18,level:'B1–C1',price:4999,live:false,soon:true,
 t:{en:['Meeting Phrases Pack','What to say when you need to interrupt, disagree or buy time.','Meetings'],es:['Pack de frases para reuniones','Qué decir cuando necesitas interrumpir, discrepar o ganar tiempo.','Reuniones']}},
{id:'interview',cover:'c3',pages:30,level:'B2+',price:4999,live:false,soon:true,
 t:{en:['Interview Answers Guide','Frameworks for the 12 questions every interview asks.','Interviews'],es:['Guía de respuestas para entrevistas','Estructuras para las 12 preguntas que aparecen en toda entrevista.','Entrevistas']}}
];
var es=document.documentElement.lang==='es',L=es?'es':'en',root=document.getElementById('shelf');if(!root)return;
var mailBox=null,mailIn=null,mailErr=null;
if(API&&P.some(function(p){return p.live})){
 mailBox=document.createElement('div');mailBox.className='pmail';
 mailBox.innerHTML='<label for="pmail-in"></label><input id="pmail-in" type="email" inputmode="email" autocomplete="email" maxlength="128"><p class="pmail-err" role="alert" hidden></p>';
 mailBox.querySelector('label').textContent=es?'📩 ¿A qué correo te enviamos el PDF?':'📩 Which email should we send the PDF to?';
 mailIn=mailBox.querySelector('input');mailIn.placeholder=es?'tucorreo@ejemplo.com':'you@example.com';
 mailErr=mailBox.querySelector('.pmail-err');mailErr.textContent=es?'Escribe un correo válido para poder enviarte el PDF.':'Please enter a valid email so we can send you the PDF.';
 mailIn.addEventListener('input',function(){mailErr.hidden=true;mailIn.removeAttribute('aria-invalid')});
 root.parentNode.insertBefore(mailBox,root);
}
function validMail(v){return v.length<=128&&/^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]{2,}$/.test(v)}
function clp(n){return '$'+String(n).replace(/\B(?=(\d{3})+(?!\d))/g,'.')}
function track(o){try{window.dataLayer=window.dataLayer||[];window.dataLayer.push(o)}catch(e){}}
P.forEach(function(p,i){var t=p.t[L],a=document.createElement('article');a.className='pc rv';a.style.setProperty('--d',(i*90)+'ms');
var soon=!!p.soon,buy=!soon&&!!(API&&p.live);
if(soon)a.className+=' soon';
a.innerHTML=(p.img?'<div class="pcv has-img"><img width="800" height="600" loading="lazy" decoding="async" src="'+p.img+'" alt=""></div>':'<div class="pcv '+p.cover+'"><span class="pbadge">PDF</span><span class="pcn"></span></div>')+'<h3></h3><p class="pd"></p><div class="pm">'+(soon?'':'<span>📄 '+p.pages+(es?' páginas':' pages')+'</span>')+'<span>📩 '+(es?'Llega a tu correo':'Sent to your email')+'</span><span>'+p.level+'</span></div><div class="prow">'+(soon?'<span class="psoon">'+(es?'Próximamente':'Coming soon')+'</span>':'<div class="pp">'+clp(p.price)+'<small>CLP</small></div>')+'</div>';
if(p.img)a.querySelector('.pcv img').alt=t[0]+(es?' (PDF): portada y páginas interiores':' (PDF): cover and inside pages');else a.querySelector('.pcn').textContent=t[2];a.querySelector('h3').textContent=t[0];a.querySelector('.pd').textContent=t[1];
var row=a.querySelector('.prow'),b;
if(soon){}else if(buy){
 b=document.createElement('button');b.type='button';b.className='pbtn';var label=es?'Comprar':'Buy';b.textContent=label;
 var err=document.createElement('p');err.className='perr';err.setAttribute('role','alert');err.hidden=true;
 err.textContent=es?'No pudimos abrir el pago. Inténtalo de nuevo o escríbeme por WhatsApp.':"We couldn't open the payment. Try again or message me on WhatsApp.";
 b.addEventListener('click',function(){
  if(b.getAttribute('aria-busy')==='true')return;
  var em=(mailIn&&mailIn.value||'').trim();
  if(!validMail(em)){mailErr.hidden=false;mailIn.setAttribute('aria-invalid','true');mailIn.focus();mailBox.scrollIntoView({block:'center',behavior:'smooth'});return}
  err.hidden=true;b.setAttribute('aria-busy','true');b.textContent=es?'Abriendo pago seguro…':'Opening secure payment…';
  track({event:'pdf_click',pdf:p.id,live:true});
  fetch(API+'/checkout',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({productId:p.id,lang:L,email:em})})
   .then(function(r){return r.json().then(function(j){return {ok:r.ok,j:j}})})
   .then(function(x){if(x.ok&&x.j&&x.j.url){location.href=x.j.url}else{throw new Error('checkout')}})
   .catch(function(){b.removeAttribute('aria-busy');b.textContent=label;err.hidden=false});
 });
 row.appendChild(b);row.appendChild(err);
}else{
 b=document.createElement('a');b.className='pbtn wa';b.target='_blank';b.rel='noopener';
 b.href='https://wa.me/'+WA+'?text='+encodeURIComponent((es?'Hola! Quiero el PDF: ':"Hi! I'd like the PDF: ")+t[0]);
 b.textContent=es?'Pedir por WhatsApp →':'Ask on WhatsApp →';
 b.addEventListener('click',function(){track({event:'pdf_click',pdf:p.id,live:false})});
 row.appendChild(b);
}
root.appendChild(a)});
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('on');io.unobserve(e.target)}})},{threshold:.15});[].forEach.call(root.querySelectorAll('.rv'),function(n){io.observe(n)})}else{[].forEach.call(root.querySelectorAll('.rv'),function(n){n.classList.add('on')})}
})();
