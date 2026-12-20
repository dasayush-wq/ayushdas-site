/* CLP <-> approx. USD. Chile sees pesos; visitors whose browser time zone/language point to other South American countries see USD first.
   USD uses the Banco Central de Chile "dolar observado", refreshed daily into assets/rate.json by a GitHub Action.
   No IP lookup, no outside service. If the rate file is missing or older than 10 days, prices simply stay in CLP. */
(function(){
var KEY='ad_cur',src=(document.currentScript&&document.currentScript.src)||'';
var ES=/^es/i.test(document.documentElement.lang||'');
var RE=/(\d{1,3}(?:[.,]\d{3})+)\s*CLP/g;
var rate=null,cur='CLP',conv=new Set(),orig=new WeakMap(),pill=null;
function usd(n){var u=n/rate.v,r=u<200?Math.round(u):u<1000?Math.round(u/5)*5:Math.round(u/10)*10;return '\u2248 US$'+r.toLocaleString('en-US')}
function skip(n){var p=n.parentNode;if(!p)return true;var t=p.nodeName;if(t==='SCRIPT'||t==='STYLE'||t==='NOSCRIPT'||t==='TEXTAREA')return true;return !!(p.closest&&p.closest('#cc,.cur-note'))}
var RB=/(\+?)(\d{1,3}(?:[.,]\d{3})+)(?![\d.,])(?=\s*(?:\/h\b|\/hr\b|por sesi|per session|\u00b7|\)|$))/g,RP=/(Tarifas por hora en|Totales en|Rates per hour in|Totals in) CLP/g;
function num(d){return parseInt(d.replace(/[.,]/g,''),10)}
function cv(t){return t.replace(RP,function(_,a){return a+(ES?' US$ aprox.':' approx. US$')}).replace(RB,function(m,pl,d){var v=num(d);return v<10000?m:(pl?'+US$'+usd(v).slice(5):usd(v))}).replace(RE,function(_,d){return usd(num(d))})}
function one(n){var t=n.nodeValue;if(!/\d[.,]\d{3}|CLP/.test(t)||skip(n))return;var r=cv(t);if(r===t)return;orig.set(n,t);n.nodeValue=r;conv.add(n)}
function walk(root){var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null),n,a=[];while((n=w.nextNode()))a.push(n);a.forEach(one)}
function restore(){conv.forEach(function(n){if(n.isConnected&&orig.has(n))n.nodeValue=orig.get(n)});conv.clear()}
function fmtDate(d){try{return new Date(d+'T12:00:00').toLocaleDateString(ES?'es-CL':'en-GB',{day:'numeric',month:'short',year:'numeric'})}catch(e){return d}}
function note(){var on=cur==='USD';document.querySelectorAll('.cur-note').forEach(function(e){e.remove()});if(!on)return;
var r=Math.round(rate.v).toLocaleString('es-CL'),d=fmtDate(rate.d);
var tx=ES?'Los precios est\u00e1n en pesos chilenos (CLP). El valor en d\u00f3lares es una referencia, calculada con el d\u00f3lar observado del Banco Central de Chile del '+d+' (1 US$ = $'+r+' CLP).'
:'Prices are set in Chilean pesos (CLP). The US$ figure is a guide, based on the Banco Central de Chile observed rate of '+d+' (US$1 = CLP '+r+').';
var spots=[document.querySelector('.calc .cres'),document.querySelector('.foot,.lf-foot')].filter(Boolean);
spots.forEach(function(s){var p=document.createElement('p');p.className='cur-note';p.textContent=tx;if(s.classList.contains('cres'))s.insertAdjacentElement('afterend',p);else s.insertBefore(p,s.firstChild)})}
function set(c,save){cur=c;if(save){try{localStorage.setItem(KEY,c)}catch(e){}}
if(c==='USD'){walk(document.body)}else restore();
if(pill)pill.querySelectorAll('button').forEach(function(b){var on=b.dataset.c===c;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on?'true':'false')});note()}
function guess(){var tz='',lg=(navigator.language||'').toLowerCase();try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||''}catch(e){}
if(/^(America\/Santiago|America\/Punta_Arenas|Pacific\/Easter)$/.test(tz))return 'CLP';
if(/^America\/(Argentina\/|Buenos_Aires|Cordoba|Mendoza|Lima|Bogota|Montevideo|Asuncion|La_Paz|Guayaquil|Caracas|Sao_Paulo|Manaus|Bahia|Fortaleza|Recife|Belem|Cuiaba|Campo_Grande|Porto_Velho|Rio_Branco|Maceio|Boa_Vista|Santarem|Araguaina|Paramaribo|Cayenne)/.test(tz))return 'USD';
if(!tz&&/^(es-(ar|pe|co|uy|py|bo|ec|ve)|pt-br)$/.test(lg))return 'USD';
return 'CLP'}
function css(){var s=document.createElement('style');s.textContent='.cur{display:inline-flex;border:1px solid #E8DFD0;border-radius:999px;padding:2px;background:#fff;margin:0 2px}.cur button{font:600 12px/1 Inter,system-ui,sans-serif;border:0;background:none;color:#6B7280;padding:7px 10px;border-radius:999px;cursor:pointer;transition:background .25s,color .25s}.cur button.on{background:#1B2740;color:#fff}.cur button:focus-visible{outline:2px solid #B8742F;outline-offset:2px}.cur-note{font-size:12px;color:#6B7280;margin:10px 0 0;max-width:620px;line-height:1.5}.calc .cur-note{margin:14px auto 0;text-align:center}@media(max-width:560px){.cur{margin:0}.cur button{font-size:11px;padding:7px 8px}}@media(prefers-reduced-motion:reduce){.cur button{transition:none}}';document.head.appendChild(s)}
function build(){var host=document.querySelector('.nav-r');if(!host)return;pill=document.createElement('div');pill.className='cur';pill.setAttribute('role','group');pill.setAttribute('aria-label',ES?'Moneda':'Currency');
pill.innerHTML='<button type="button" data-c="CLP">CLP</button><button type="button" data-c="USD">USD</button>';
pill.addEventListener('click',function(e){var c=e.target.dataset&&e.target.dataset.c;if(c&&c!==cur)set(c,true)});
var nav=host.parentNode,lang=host.querySelector('.lang'),mq=window.matchMedia('(max-width:560px)');
function place(){if(mq.matches){nav.insertBefore(pill,host);pill.style.marginLeft='auto'}else{host.insertBefore(pill,lang||host.firstChild);pill.style.marginLeft=''}}
place();if(mq.addEventListener)mq.addEventListener('change',place)}
function start(){css();build();var saved=null;try{saved=localStorage.getItem(KEY)}catch(e){}
cur='CLP';set(saved==='USD'||saved==='CLP'?saved:guess(),false);
new MutationObserver(function(ms){if(cur!=='USD')return;ms.forEach(function(m){if(m.type==='characterData')one(m.target);else m.addedNodes.forEach(function(n){if(n.nodeType===3)one(n);else if(n.nodeType===1)walk(n)})})}).observe(document.body,{childList:true,subtree:true,characterData:true})}
var url=src.replace(/currency\.js.*$/,'rate.json');
fetch(url,{cache:'no-cache'}).then(function(r){return r.ok?r.json():null}).then(function(j){
if(!j||!(j.clp_per_usd>400&&j.clp_per_usd<3000)||!j.date)return;var age=(Date.now()-new Date(j.date+'T12:00:00').getTime())/864e5;if(!(age<=10))return;
rate={v:j.clp_per_usd,d:j.date};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start()}).catch(function(){});
})();
