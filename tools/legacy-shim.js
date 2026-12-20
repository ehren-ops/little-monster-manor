// Compatibility layer for old Safari (iOS 12). Only the legacy build includes this file.
// 1) Pointer events: iOS 12 has no PointerEvent, so touch and mouse input is turned into pointerdown / pointerup / pointercancel.
// 2) Blocks page scrolling and pinch zoom (touch-action:none is not supported before iOS 13).
// 3) Stands in for CSS :has() on the puzzle stage (adds the class "hs" to #fit when it holds a .slots row).
// 4) replaceChildren() for browsers older than Safari 14.
(function () {
  if (!Element.prototype.replaceChildren) {
    Element.prototype.replaceChildren = function () {
      while (this.firstChild) this.removeChild(this.firstChild);
      for (var i = 0; i < arguments.length; i++) {
        var n = arguments[i];
        this.appendChild(typeof n === 'string' ? document.createTextNode(n) : n);
      }
    };
  }
  if (!Element.prototype.setPointerCapture) { Element.prototype.setPointerCapture = function () {}; Element.prototype.releasePointerCapture = function () {}; }

  if (!window.PointerEvent) {
    var touches = {}, lastTouch = 0, mouseTarget = null;
    var fire = function (type, target, pt, id, kind) {
      var e = document.createEvent('Event');
      e.initEvent(type, true, true);
      e.pointerId = id; e.pointerType = kind; e.isPrimary = true; e.button = 0;
      e.clientX = pt.clientX; e.clientY = pt.clientY;
      target.dispatchEvent(e);
      return e;
    };
    var tdown = function (ev) {
      lastTouch = Date.now();
      for (var i = 0; i < ev.changedTouches.length; i++) {
        var t = ev.changedTouches[i];
        touches[t.identifier] = t.target;
        // When a pointerdown handler calls preventDefault(), cancel the touch too so no extra mouse events or clicks follow.
        if (fire('pointerdown', t.target, t, t.identifier + 1, 'touch').defaultPrevented && ev.cancelable) ev.preventDefault();
      }
    };
    var tend = function (type) {
      return function (ev) {
        lastTouch = Date.now();
        for (var i = 0; i < ev.changedTouches.length; i++) {
          var t = ev.changedTouches[i], tg = touches[t.identifier];
          delete touches[t.identifier];
          if (tg) fire(type, tg, t, t.identifier + 1, 'touch');
        }
      };
    };
    document.addEventListener('touchstart', tdown, { capture: true, passive: false });
    document.addEventListener('touchend', tend('pointerup'), { capture: true, passive: false });
    document.addEventListener('touchcancel', tend('pointercancel'), { capture: true, passive: false });
    document.addEventListener('mousedown', function (ev) {
      if (Date.now() - lastTouch < 1000) return;
      mouseTarget = ev.target; fire('pointerdown', ev.target, ev, 1, 'mouse');
    }, true);
    document.addEventListener('mouseup', function (ev) {
      if (Date.now() - lastTouch < 1000 || !mouseTarget) return;
      var t = mouseTarget; mouseTarget = null; fire('pointerup', t, ev, 1, 'mouse');
    }, true);
  }

  // No scrolling, rubber banding or pinch zoom while playing.
  document.addEventListener('touchmove', function (ev) { ev.preventDefault(); }, { passive: false });
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(function (n) { document.addEventListener(n, function (ev) { ev.preventDefault(); }); });

  var init = function () {
    var f = document.getElementById('fit');
    if (!f) return;
    var upd = function () { f.classList.toggle('hs', !!f.querySelector('.slots')); };
    new MutationObserver(upd).observe(f, { childList: true, subtree: true });
    upd();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
