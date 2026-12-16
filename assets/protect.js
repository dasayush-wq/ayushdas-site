/* Light image protection: blocks right-click / long-press menu and dragging on photos (not on text or links). */
(function(){
var S='img,picture,video,canvas,.lb';
var st=document.createElement('style');
st.textContent='img,video,canvas{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none;-webkit-user-drag:none}a:has(>img),.lb,.lb *{-webkit-touch-callout:none}';
document.head.appendChild(st);
function hit(t){return t&&t.closest&&t.closest(S)}
document.addEventListener('contextmenu',function(e){if(hit(e.target))e.preventDefault()},true);
document.addEventListener('dragstart',function(e){if(e.target&&e.target.tagName==='IMG')e.preventDefault()},true);
})();
