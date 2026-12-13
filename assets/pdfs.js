/* PDF shop config. To sell a PDF: paste its Mercado Pago payment link in `pay`
   (and set `soon:false`). Empty `pay` => the button falls back to WhatsApp. */
(function(){
var WA='56947438112';
var P=[
{id:'email',cover:'c1',pages:24,level:'B1–C1',price:4999,pay:'',
 t:{en:['The Email English Toolkit','Ready-to-use phrases and templates for clear, polite work emails.','Email English'],es:['El kit de inglés para emails','Frases y plantillas listas para usar en emails de trabajo claros y cordiales.','Emails']}},
{id:'meetings',cover:'c2',pages:18,level:'B1–C1',price:4999,pay:'',
 t:{en:['Meeting Phrases Pack','What to say when you need to interrupt, disagree or buy time.','Meetings'],es:['Pack de frases para reuniones','Qué decir cuando necesitas interrumpir, discrepar o ganar tiempo.','Reuniones']}},
{id:'interview',cover:'c3',pages:30,level:'B2+',price:4999,pay:'',
 t:{en:['Interview Answers Guide','Frameworks for the 12 questions every interview asks.','Interviews'],es:['Guía de respuestas para entrevistas','Estructuras para las 12 preguntas que aparecen en toda entrevista.','Entrevistas']}}
];
var es=document.documentElement.lang==='es',L=es?'es':'en',root=document.getElementById('shelf');if(!root)return;
function clp(n){return '$'+String(n).replace(/\B(?=(\d{3})+(?!\d))/g,'.')}
P.forEach(function(p,i){var t=p.t[L],a=document.createElement('article');a.className='pc rv';a.style.setProperty('--d',(i*90)+'ms');
var live=!!p.pay,href=live?p.pay:'https://wa.me/'+WA+'?text='+encodeURIComponent((es?'Hola! Quiero el PDF: ':"Hi! I'd like the PDF: ")+t[0]);
a.innerHTML='<div class="pcv '+p.cover+'"><span class="pbadge">PDF</span><span class="pcn"></span></div><h3></h3><p class="pd"></p><div class="pm"><span>📄 '+p.pages+(es?' páginas':' pages')+'</span><span>⚡ '+(es?'Descarga inmediata':'Instant download')+'</span><span>'+p.level+'</span></div><div class="prow"><div class="pp">'+clp(p.price)+'<small> CLP</small></div><a class="pbtn'+(live?'':' wa')+'" target="_blank" rel="noopener"></a></div>';
a.querySelector('.pcn').textContent=t[2];a.querySelector('h3').textContent=t[0];a.querySelector('.pd').textContent=t[1];
var b=a.querySelector('.pbtn');b.href=href;b.textContent=live?(es?'Pagar con Mercado Pago →':'Pay with Mercado Pago →'):(es?'Pedir por WhatsApp →':'Ask on WhatsApp →');
b.addEventListener('click',function(){try{window.dataLayer=window.dataLayer||[];window.dataLayer.push({event:'pdf_click',pdf:p.id,live:live})}catch(e){}});
root.appendChild(a)});
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('on');io.unobserve(e.target)}})},{threshold:.15});[].forEach.call(root.querySelectorAll('.rv'),function(n){io.observe(n)})}else{[].forEach.call(root.querySelectorAll('.rv'),function(n){n.classList.add('on')})}
})();
