(function(){
/* Owner opt-out: open any page once with ?notrack=1 to switch ALL tracking off in this browser (GA, Cloudflare, Umami). ?notrack=0 turns it back on. */
try{var q=location.search.match(/[?&]notrack=([01])/);if(q)localStorage.setItem('ad_notrack',q[1]);
if(localStorage.getItem('ad_notrack')==='1'){if(q){var t=document.createElement('div');t.textContent='Tracking is OFF in this browser \u2713';t.setAttribute('style','position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:99999;background:#1B2740;color:#fff;font:600 13px Inter,system-ui,sans-serif;padding:10px 16px;border-radius:999px;box-shadow:0 8px 24px rgba(0,0,0,.25)');document.addEventListener('DOMContentLoaded',function(){document.body.appendChild(t);setTimeout(function(){t.remove()},3500)})}return}}catch(e){}
var ID='GTM-WLKKSBNS',KEY='ad_cookie_consent_v2';
window.dataLayer=window.dataLayer||[];
function gtag(){dataLayer.push(arguments)}
var saved=null;try{saved=localStorage.getItem(KEY)}catch(e){}
if(saved!=='denied')saved='granted'; /* no banner: tracking on by default; an earlier explicit Decline is still respected */
function st(v){return v==='granted'?'granted':'denied'}
gtag('consent','default',{ad_storage:st(saved),ad_user_data:st(saved),ad_personalization:st(saved),analytics_storage:st(saved),wait_for_update:500});
gtag('js',new Date());
/* Google Ads: WhatsApp conversion (respects the consent choice above) */
var AW='AW-1067238611',AWL=AW+'/IY3HCNjkttYdENOJ8_wD';
var gs=document.createElement('script');gs.async=true;gs.src='https://www.googletagmanager.com/gtag/js?id='+AW;document.head.appendChild(gs);gtag('config',AW);
var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtm.js?id='+ID;document.head.appendChild(s);
/* Cloudflare Web Analytics: cookieless, no personal data, counts every visit regardless of the choice below */
if(!/^(localhost|127\.0\.0\.1)$/.test(location.hostname)){var cf=document.createElement('script');cf.type='module';cf.src='https://static.cloudflareinsights.com/beacon.min.js';cf.setAttribute('data-cf-beacon','{"token": "723cb53e1b0b4de8ad8f70da1fe20e74"}');document.head.appendChild(cf);
/* Umami: cookieless too; honours Do Not Track; production domain only */
var um=document.createElement('script');um.defer=true;um.src='https://cloud.umami.is/script.js';um.setAttribute('data-website-id','5c88e8de-3872-463c-9d7f-eb4d6739f970');um.setAttribute('data-domains','ayushdas.com,www.ayushdas.com');um.setAttribute('data-do-not-track','true');document.head.appendChild(um)}

var es=/^es/i.test(document.documentElement.lang||'');
var T=es?{t:'Uso cookies de Google Analytics para ver qué páginas son útiles. Si aceptas, también las uso para medir mis anuncios de Google. Además, estadísticas anónimas sin cookies (Cloudflare y Umami). No vendo tus datos.',a:'Aceptar',d:'Rechazar',l:'Preferencias de cookies'}
        :{t:'I use Google Analytics cookies to see which pages are useful. If you accept, I also use them to measure my Google ads. I also keep anonymous cookie-free stats (Cloudflare, Umami). I never sell your data.',a:'Accept',d:'Decline',l:'Cookie settings'};
function choose(v){try{localStorage.setItem(KEY,v)}catch(e){}
gtag('consent','update',{analytics_storage:st(v),ad_storage:st(v),ad_user_data:st(v),ad_personalization:st(v)});var b=document.getElementById('cc');if(b)b.remove()}
function css(){if(document.getElementById('cc-css'))return;var c=document.createElement('style');c.id='cc-css';
c.textContent='#cc{position:fixed;left:16px;right:16px;bottom:16px;max-width:430px;margin:0;z-index:99999;background:#fff;color:#14213D;border:1px solid #D9DEE8;border-radius:16px;padding:12px 14px;box-shadow:0 10px 30px rgba(16,19,31,.22);font:13px/1.45 "DM Sans",system-ui,sans-serif;display:flex;flex-wrap:wrap;gap:12px 16px;align-items:center;justify-content:space-between}#cc p{margin:0;flex:1 1 260px}#cc div{display:flex;gap:8px}#cc button{font:inherit;font-weight:600;padding:7px 14px;border-radius:999px;border:1.5px solid #14796F;background:#fff;color:#14796F;cursor:pointer}#cc button.y{background:#14796F;color:#fff}#cc button:focus-visible{outline:3px solid #F2A94B;outline-offset:2px}.cc-l{cursor:pointer;text-decoration:underline;margin-left:14px}';document.head.appendChild(c)}
function show(){if(document.getElementById('cc'))return;css();var b=document.createElement('div');b.id='cc';b.setAttribute('role','dialog');b.setAttribute('aria-label',T.l);
b.innerHTML='<p>'+T.t+'</p><div><button type="button" data-v="denied">'+T.d+'</button><button type="button" class="y" data-v="granted">'+T.a+'</button></div>';
b.addEventListener('click',function(e){var v=e.target.getAttribute&&e.target.getAttribute('data-v');if(v)choose(v)});document.body.appendChild(b)}
function init(){var f=document.querySelector('.foot,.lf-foot');if(f&&!document.getElementById('an-note')){var n=document.createElement('span');n.id='an-note';n.className='cc-l';n.style.cssText='text-decoration:none;cursor:default;opacity:.85;margin-left:.6em';n.textContent='· '+(es?'Uso analítica para mejorar este sitio.':'I use analytics to improve this site.');f.appendChild(n)}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();

function ev(n,p){gtag('event',n,p||{});try{if(window.umami&&window.umami.track)window.umami.track(n,p||{})}catch(e){}}
function lang(){return es?'es':'en'}
document.addEventListener('click',function(e){var t=e.target;if(!t||!t.closest)return;
var a=t.closest('a');
if(a){var h=a.getAttribute('href')||'';
if(a.classList.contains('biz-main')){ev('main_site_click',{from_page:location.pathname,page_lang:lang()});return}
if(/#diagnostico/.test(h)){var ds=a.closest('[id]');ev('diagnostic_click',{link_text:(a.textContent||'').trim().slice(0,60),section:ds?ds.id:'',page_lang:lang(),page_path:location.pathname});return}
if(/wa\.me|whatsapp/i.test(h)){var sec=a.closest('[id]');var bs=a.closest('.biz-hero')?'biz-hero':a.closest('.biz-final')?'biz-final':a.closest('.biz-s')?'biz-body':'';
if(!a.closest('#club'))gtag('event','conversion',{send_to:AWL});
ev(a.closest('#club')?'waitlist_click':'whatsapp_click',{link_text:(a.textContent||'').trim().slice(0,60),section:bs||(sec?sec.id:''),page_lang:lang(),page_path:location.pathname});return}
if(a.closest('.dd-m')&&h.charAt(0)==='#'){ev('menu_click',{menu_item:h.slice(1),page_lang:lang()});return}
}
var tb=t.closest('.ptab');if(tb){ev('audience_tab',{tab:(tb.textContent||'').trim(),page_lang:lang()});return}
var ct=t.closest('.ctab');if(ct){setTimeout(function(){var c=document.querySelector('.calc');if(!c)return;var g=function(k){var o=c.querySelector('[data-g='+k+'] .on');return o?o.textContent.trim():''};
ev('calculator_choice',{plan:g('p'),sessions:g('n'),format:g('f'),total:(c.querySelector('.ctot')||{}).textContent||'',page_lang:lang()})},50)}
},true);
})();
