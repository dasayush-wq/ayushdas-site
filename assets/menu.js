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
