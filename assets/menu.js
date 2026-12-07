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
