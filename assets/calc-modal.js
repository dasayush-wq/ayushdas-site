/* Plan calculator in a pop-up: the real calculator is moved into a dialog and back */
(function(){
var calc=document.querySelector('#calculadora .calc');if(!calc)return;
var es=/^es/i.test(document.documentElement.lang||'');
var sec=calc.closest('.sec');if(!sec)return;
var note=calc.nextElementSibling;if(!(note&&note.classList&&note.classList.contains('note')))note=null;
function vt(h){if(h.getAttribute('data-short'))return h.getAttribute('data-short');var c=h.cloneNode(true);[].forEach.call(c.querySelectorAll('.focus-sr'),function(x){x.parentNode.removeChild(x)});return c.textContent}
var eb=sec.querySelector('.eyebrow'),h2=sec.querySelector('h2'),intro=sec.querySelector('.intro');
var hold=document.createComment('calc-home');calc.parentNode.insertBefore(hold,calc);
var RM=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
var m=null,bd=null,x=null,last=null,isOpen=false,tm;
function build(){
m=document.createElement('div');m.className='cm';m.hidden=true;m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');m.setAttribute('aria-labelledby','cm-t');
m.innerHTML='<div class="cm-b"><button type="button" class="cm-x" aria-label="'+(es?'Cerrar':'Close')+'">&times;</button><div class="cm-e"></div><h2 id="cm-t"></h2><p class="cm-i"></p><div class="cm-c"></div></div>';
document.body.appendChild(m);
m.querySelector('.cm-e').textContent=eb?eb.textContent:'';m.querySelector('#cm-t').textContent=h2?vt(h2):'';m.querySelector('.cm-i').textContent=intro?intro.textContent:'';
bd=m.querySelector('.cm-c');x=m.querySelector('.cm-x');
x.addEventListener('click',close);
m.addEventListener('mousedown',function(e){if(e.target===m)close()});
m.addEventListener('keydown',function(e){if(e.key==='Tab'){var f=[].slice.call(m.querySelectorAll('button,a[href],input,[tabindex]:not([tabindex="-1"])')).filter(function(n){return n.offsetParent!==null});if(!f.length)return;var a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}})}
function open(t){if(isOpen)return;if(!m)build();last=t||document.activeElement;isOpen=true;
bd.appendChild(calc);if(note)bd.appendChild(note);
m.hidden=false;document.documentElement.classList.add('cm-lock');
requestAnimationFrame(function(){m.classList.add('on');x.focus({preventScroll:true})});bd.parentNode.scrollTop=0}
function close(){if(!isOpen)return;isOpen=false;m.classList.remove('on');clearTimeout(tm);
tm=setTimeout(function(){m.hidden=true;hold.parentNode.insertBefore(calc,hold);if(note)hold.parentNode.insertBefore(note,hold);document.documentElement.classList.remove('cm-lock')},RM?0:240);
if(last&&last.focus)last.focus({preventScroll:true})}
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&isOpen)close()});
document.addEventListener('click',function(e){
if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.button)return;
var a=e.target.closest&&e.target.closest('#plans a.pick, #plans .simple-cta a[href="#calculadora"]');if(!a)return;
e.preventDefault();open(a)});
})();
