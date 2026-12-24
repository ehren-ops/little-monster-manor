/* Way back to the arcade from inside a game: a small tab on the left edge. First tap opens it, second tap leaves, so nobody quits by accident. */
(function(){
var here=document.currentScript.src.replace(/arcade\.js.*$/,'');
window.arcadeExit=function(){location.href=here};
var b=document.createElement('button'),t=0,s=b.style;b.type='button';b.tabIndex=-1;b.setAttribute('aria-label','Back to the arcade');
function shut(){b.textContent='\u2039';s.width='22px';s.opacity='.5';s.fontSize='24px'}
s.cssText='position:fixed;left:env(safe-area-inset-left);top:42%;height:52px;padding:0;margin:0;border:2px solid rgba(255,255,255,.75);border-left:0;border-radius:0 12px 12px 0;background:#1b1438;color:#fff;font:700 24px/1 system-ui,sans-serif;z-index:2147483000;touch-action:manipulation;box-shadow:none;min-width:0;min-height:0;-webkit-tap-highlight-color:transparent';
shut();
['pointerdown','touchstart','mousedown','keydown'].forEach(function(n){b.addEventListener(n,function(e){e.stopPropagation()})});
b.onclick=function(e){e.stopPropagation();if(t){window.arcadeExit();return}b.textContent='ARCADE';s.width='92px';s.opacity='1';s.fontSize='15px';t=setTimeout(function(){t=0;shut()},2600)};
document.body.appendChild(b);
})();
