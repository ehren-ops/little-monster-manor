(() => {
  // legacy-shim.js
  (function() {
    if (!Element.prototype.replaceChildren) {
      Element.prototype.replaceChildren = function() {
        while (this.firstChild) this.removeChild(this.firstChild);
        for (var i = 0; i < arguments.length; i++) {
          var n = arguments[i];
          this.appendChild(typeof n === "string" ? document.createTextNode(n) : n);
        }
      };
    }
    if (!Element.prototype.setPointerCapture) {
      Element.prototype.setPointerCapture = function() {
      };
      Element.prototype.releasePointerCapture = function() {
      };
    }
    if (!window.PointerEvent) {
      var touches = {}, lastTouch = 0, mouseTarget = null;
      var fire = function(type, target, pt, id, kind) {
        var e = document.createEvent("Event");
        e.initEvent(type, true, true);
        e.pointerId = id;
        e.pointerType = kind;
        e.isPrimary = true;
        e.button = 0;
        e.clientX = pt.clientX;
        e.clientY = pt.clientY;
        target.dispatchEvent(e);
        return e;
      };
      var tdown = function(ev) {
        lastTouch = Date.now();
        for (var i = 0; i < ev.changedTouches.length; i++) {
          var t = ev.changedTouches[i];
          touches[t.identifier] = t.target;
          if (fire("pointerdown", t.target, t, t.identifier + 1, "touch").defaultPrevented && ev.cancelable) ev.preventDefault();
        }
      };
      var tend = function(type) {
        return function(ev) {
          lastTouch = Date.now();
          for (var i = 0; i < ev.changedTouches.length; i++) {
            var t = ev.changedTouches[i], tg = touches[t.identifier];
            delete touches[t.identifier];
            if (tg) fire(type, tg, t, t.identifier + 1, "touch");
          }
        };
      };
      document.addEventListener("touchstart", tdown, { capture: true, passive: false });
      document.addEventListener("touchend", tend("pointerup"), { capture: true, passive: false });
      document.addEventListener("touchcancel", tend("pointercancel"), { capture: true, passive: false });
      document.addEventListener("mousedown", function(ev) {
        if (Date.now() - lastTouch < 1e3) return;
        mouseTarget = ev.target;
        fire("pointerdown", ev.target, ev, 1, "mouse");
      }, true);
      document.addEventListener("mouseup", function(ev) {
        if (Date.now() - lastTouch < 1e3 || !mouseTarget) return;
        var t = mouseTarget;
        mouseTarget = null;
        fire("pointerup", t, ev, 1, "mouse");
      }, true);
    }
    document.addEventListener("touchmove", function(ev) {
      ev.preventDefault();
    }, { passive: false });
    ["gesturestart", "gesturechange", "gestureend"].forEach(function(n) {
      document.addEventListener(n, function(ev) {
        ev.preventDefault();
      });
    });
    var init = function() {
      var f = document.getElementById("fit");
      if (!f) return;
      var upd = function() {
        f.classList.toggle("hs", !!f.querySelector(".slots"));
      };
      new MutationObserver(upd).observe(f, { childList: true, subtree: true });
      upd();
    };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
    else init();
  })();

  // ../js/render.js
  var W = 256;
  var H = 144;
  var R = (cx) => (x, y, w, h, c) => {
    cx.fillStyle = c;
    cx.fillRect(x, y, w, h);
  };
  function spr(cx, fn, oc = "#0c0712", s = 1) {
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      fn((x, y, w, h, c) => {
        cx.fillStyle = oc;
        cx.fillRect(x + dx / s, y + dy / s, w, h);
      });
    }
    fn(R(cx));
  }
  var soft = {};
  function softDot(rgb) {
    if (soft[rgb]) return soft[rgb];
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const K2 = c.getContext("2d"), g = K2.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "rgba(" + rgb + ",1)");
    g.addColorStop(0.45, "rgba(" + rgb + ",0.55)");
    g.addColorStop(1, "rgba(" + rgb + ",0)");
    K2.fillStyle = g;
    K2.fillRect(0, 0, 64, 64);
    return soft[rgb] = c;
  }
  function glow(cx, x, y, rad, c) {
    const m = /rgba\((\d+,\s*\d+,\s*\d+),\s*([\d.]+)\)/.exec(c);
    if (!m) return;
    const R22 = rad * 1.35, was = cx.imageSmoothingEnabled, a = cx.globalAlpha;
    cx.imageSmoothingEnabled = true;
    cx.globalAlpha = a * Math.min(1, m[2] * 1.7);
    cx.drawImage(softDot(m[1]), x - R22, y - R22, R22 * 2, R22 * 2);
    cx.globalAlpha = a;
    cx.imageSmoothingEnabled = was;
  }
  function arch(r, x, y, w, h, c, p = 0) {
    const ah = Math.round(w * 0.75);
    for (let i = 0; i < ah; i++) {
      const t = (i + 1) / ah, hw = Math.round(w / 2 * (1 - Math.pow(1 - t, 1.8)));
      r(x + w / 2 - hw - p, y + i - p, 2 * hw + 2 * p, 1, c);
    }
    r(x - p, y + ah - p, w + 2 * p, h - ah + 2 * p, c);
    return ah;
  }
  function bricks(r, w, h, b, hi, dk, top, ox = 0) {
    for (let y = 0; y < h; y += 8) {
      const o = y / 8 % 2 ? 8 : 0;
      for (let x = -16; x < w; x += 16) {
        const xx = x + o, v = ((xx + ox) * 3 + y * 5 >> 3) % 7;
        r(xx, y, 15, 7, v === 0 ? hi : v === 3 ? dk : b);
        r(xx, y, 15, 1, top);
      }
    }
  }
  function win(r, x, y, w, h, fr, gl, pal, lead) {
    arch(r, x, y, w, h, fr, 2);
    const ah = arch(r, x, y, w, h, gl, 0);
    for (let cy = 0; y + ah + cy * 10 < y + h - 2; cy++) for (let cx = 0; cx < w / 8; cx++) r(x + cx * 8 + 1, y + ah + cy * 10 + 1, 6, 8, pal[(cx * 3 + cy) % pal.length]);
    r(x + w / 2, y + 2, 1, h - 2, lead);
    for (let yy = y + ah; yy < y + h; yy += 10) r(x, yy, w, 1, lead);
    return ah;
  }
  function sconceStatic(r, x, y) {
    r(x, y + 8, 4, 10, "#7a6a40");
    r(x - 2, y + 8, 8, 2, "#a08a50");
    r(x + 1, y + 2, 2, 6, "#efe6cc");
  }
  function flame(cx, r, x, y, f, glowOn = true) {
    if (glowOn) glow(cx, x + 2, y, 16, "rgba(255,170,70,0.10)");
    r(x + 1, y - 2, 2, 4, f % 2 ? "#ffb347" : "#ffd27a");
    r(x + 1, y - 3, 1, 1, "#fff3b0");
  }
  function cobweb(K2, flip, ox = 0) {
    K2.save();
    K2.translate(ox, 0);
    if (flip) {
      K2.translate(256, 0);
      K2.scale(-1, 1);
    }
    K2.strokeStyle = "rgba(200,200,235,0.30)";
    K2.lineWidth = 1;
    K2.beginPath();
    for (let i = 0; i < 5; i++) {
      K2.moveTo(0, 0);
      K2.lineTo(28 - i * 5, i * 6);
    }
    for (let k = 1; k < 4; k++) {
      K2.moveTo(0, k * 7);
      K2.quadraticCurveTo(k * 5, k * 5, k * 7, 0);
    }
    K2.stroke();
    K2.restore();
  }
  function fog(K2, f, camX = 0) {
    K2.fillStyle = "rgba(180,170,230,0.07)";
    for (let i = 0; i < 6; i++) {
      K2.beginPath();
      K2.ellipse(((i * 52 + f * 0.4 - camX * 0.3) % 300 + 300) % 300 - 20, 102 + i % 2 * 6, 30, 5, 0, 0, 7);
      K2.fill();
    }
  }

  // ../js/save.js
  var KEY = "lmm-save";
  var newKid = () => ({ name: "", hero: null, diff: "easy", lvl: 1, x: null, levels: {}, seen: {}, ms: 0, eggs: {} });
  var fresh = () => ({ v: 1, cur: 0, kids: [newKid()], sound: true, music: true, voice: false, track: "waltz", world: "dark", vz: 3 });
  function load() {
    try {
      const d = JSON.parse(localStorage.getItem(KEY) || "null");
      if (d && Array.isArray(d.kids) && d.kids.length) {
        d.kids = d.kids.map((k) => Object.assign(newKid(), k));
        if (!(d.vz >= 2)) d.voice = false;
        if (!(d.vz >= 3)) d.track = "waltz";
        d.vz = 3;
        return Object.assign(fresh(), d);
      }
    } catch (e) {
    }
    return fresh();
  }
  var data = load();
  var kid = () => data.kids[data.cur] || data.kids[0];
  function world() {
    return rec();
  }
  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch (e) {
    }
  }
  var rec = () => {
    const k = kid();
    if (data.world !== "sunny") return k;
    return k.sunny || (k.sunny = { hero: null, lvl: 1, x: null, p: null, levels: {}, eggs: {} });
  };
  function levelState(id) {
    const k = rec();
    const s = k.levels[id] || (k.levels[id] = { hs: {}, monster: false, done: false, plays: 0 });
    return s;
  }
  var pieces = (id) => Object.keys(levelState(id).hs).length;
  function resetLevel(id) {
    const k = rec(), old = k.levels[id] || {}, plays = (old.plays || 0) + 1;
    k.levels[id] = { hs: {}, monster: false, done: false, plays, best: old.best || 0 };
    k.x = null;
    save();
  }
  var MAX_KIDS = 2;
  function addKid() {
    if (data.kids.length >= MAX_KIDS) return false;
    data.kids.push(newKid());
    data.cur = data.kids.length - 1;
    save();
    return true;
  }
  function switchKid(i) {
    if (data.kids[i]) {
      data.cur = i;
      save();
    }
  }

  // ../js/hd-assets.js
  var HD_ROOMS = { "d1": "d1.f48c612c.jpg", "d2": "d2.2b63ae36.jpg", "d3": "d3.964aef77.jpg", "d4": "d4.8860a782.jpg", "d5": "d5.1fd0724a.jpg", "d6": "d6.f970fc8d.jpg", "d7": "d7.2b105031.jpg", "s1": "s1.5d74f002.jpg", "s2": "s2.dc12e93b.jpg", "s3": "s3.9c7d4c7f.jpg", "s4": "s4.511dc719.jpg", "s5": "s5.ff9c7223.jpg", "s6": "s6.fb808dcb.jpg", "s7": "s7.5ace85cf.jpg" };
  var HD_CHARS = { "h_br": { "n": 4, "cw": 240, "ch": 390, "box": [-12, -9, 24, 39], "file": "h_br.1a2c3ec6.webp" }, "h_cl": { "n": 4, "cw": 280, "ch": 480, "box": [-14, -18, 28, 48], "file": "h_cl.201f6288.webp" }, "h_co": { "n": 4, "cw": 280, "ch": 390, "box": [-14, -8, 28, 39], "file": "h_co.dc1156ce.webp" }, "h_fr": { "n": 4, "cw": 280, "ch": 410, "box": [-14, -11, 28, 41], "file": "h_fr.9caec40a.webp" }, "h_gh": { "n": 4, "cw": 260, "ch": 330, "box": [-13, -3, 26, 33], "file": "h_gh.e86ccc64.webp" }, "h_lu": { "n": 4, "cw": 360, "ch": 420, "box": [-18, -12, 36, 42], "file": "h_lu.21b76ea3.webp" }, "h_ro": { "n": 4, "cw": 260, "ch": 420, "box": [-13, -12, 26, 42], "file": "h_ro.f41251ef.webp" }, "h_so": { "n": 4, "cw": 260, "ch": 400, "box": [-13, -10, 26, 40], "file": "h_so.b811ef9c.webp" }, "h_sp": { "n": 4, "cw": 300, "ch": 430, "box": [-15, -13, 30, 43], "file": "h_sp.bc58b6fb.webp" }, "h_vp": { "n": 4, "cw": 260, "ch": 420, "box": [-13, -12, 26, 42], "file": "h_vp.4cecc266.webp" }, "h_wa": { "n": 4, "cw": 360, "ch": 470, "box": [-18, -17, 36, 47], "file": "h_wa.9136b1dc.webp" }, "h_wi": { "n": 4, "cw": 320, "ch": 480, "box": [-16, -18, 32, 48], "file": "h_wi.1100e330.webp" }, "m_bat": { "n": 2, "cw": 400, "ch": 210, "box": [-20, -4, 40, 21], "file": "m_bat.2f301630.webp" }, "m_chirp": { "n": 2, "cw": 400, "ch": 430, "box": [-20, -6, 40, 43], "file": "m_chirp.80d8073b.webp" }, "m_dracula": { "n": 3, "cw": 480, "ch": 580, "box": [-24, -5, 48, 58], "file": "m_dracula.b200b651.webp" }, "m_flora": { "n": 2, "cw": 400, "ch": 430, "box": [-20, -8, 40, 43], "file": "m_flora.b48d7587.webp" }, "m_gargoyle": { "n": 2, "cw": 440, "ch": 430, "box": [-22, -4, 44, 43], "file": "m_gargoyle.29c3e790.webp" }, "m_knight": { "n": 2, "cw": 460, "ch": 480, "box": [-23, -5, 46, 48], "file": "m_knight.85686b8e.webp" }, "m_ladybug": { "n": 2, "cw": 440, "ch": 500, "box": [-22, -7, 44, 50], "file": "m_ladybug.029f2b27.webp" }, "m_owl": { "n": 2, "cw": 400, "ch": 410, "box": [-20, -4, 40, 41], "file": "m_owl.e10c58c0.webp" }, "m_skeleton": { "n": 2, "cw": 320, "ch": 470, "box": [-16, -4, 32, 47], "file": "m_skeleton.f6078289.webp" }, "m_sunbeam": { "n": 3, "cw": 400, "ch": 620, "box": [-20, -13, 40, 62], "file": "m_sunbeam.d13b7680.webp" }, "m_swan": { "n": 2, "cw": 480, "ch": 510, "box": [-24, -8, 48, 51], "file": "m_swan.a1bc9774.webp" }, "m_twinkle": { "n": 2, "cw": 460, "ch": 400, "box": [-23, -3, 46, 40], "file": "m_twinkle.30047d08.webp" }, "m_unicorn": { "n": 2, "cw": 460, "ch": 630, "box": [-23, -18, 46, 63], "file": "m_unicorn.41cd5ca3.webp" }, "m_worm": { "n": 2, "cw": 380, "ch": 400, "box": [-19, -3, 38, 40], "file": "m_worm.0414955c.webp" } };

  // ../js/clips.js
  var BASE = /\/legacy\//.test(location.pathname) ? "../audio/" : "audio/";
  var list = { dark: {}, sunny: {}, sfx: {} };
  var buffers = /* @__PURE__ */ new Map();
  var clipsReady = fetch(BASE + "manifest.json").then((r) => r.ok ? r.json() : null).then((m) => {
    if (m) list = Object.assign(list, m);
  }).catch(() => {
  });
  var lineKey = (text) => String(text).toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  var sentences = (text) => String(text).match(/[^.!?]+[.!?]*/g) || [];
  function withoutName(text, name) {
    if (!name) return text;
    const n = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return String(text).replace(new RegExp(",? *\\b" + n + "\\b", "g"), "");
  }
  var TEMPLATE = /^(which one (starts|ends) with|let us spell|give me|i need|find the group with|please give me|take away|you gave me|yes|count by)\b|\b(plus|minus|and|takes? away|makes|leaves|at the end)\b/;
  function stitch(have, key) {
    const words2 = key.split(" ");
    if (words2.length > 4 && !TEMPLATE.test(key)) return null;
    const best = [];
    const from = (i) => {
      if (i === words2.length) return [];
      if (best[i] !== void 0) return best[i];
      best[i] = null;
      for (let j = words2.length; j > i; j--) {
        const piece = words2.slice(i, j).join(" ");
        if (!have[piece]) continue;
        const rest = from(j);
        if (rest) {
          best[i] = [have[piece]].concat(rest);
          break;
        }
      }
      return best[i];
    };
    return from(0);
  }
  function clipsFor(world2, text) {
    const have = list[world2] || {}, keys = sentences(text).map(lineKey).filter(Boolean);
    const files = keys.map((k) => have[k] ? [have[k]] : stitch(have, k));
    if (!keys.length || !files.every(Boolean)) return null;
    return [].concat(...files).map((f) => BASE + world2 + "/" + f);
  }
  var sfxFile = (world2, name) => {
    const f = list.sfx[world2 + "/" + name] || list.sfx[name];
    return f ? BASE + "sfx/" + f : null;
  };
  var allClips = (world2) => Object.values(list[world2] || {}).map((f) => BASE + world2 + "/" + f).concat(Object.values(list.sfx || {}).map((f) => BASE + "sfx/" + f));
  var KEEP = 40;
  function load2(ac2, url) {
    if (buffers.has(url)) {
      const p = buffers.get(url);
      buffers.delete(url);
      buffers.set(url, p);
    } else {
      for (const k of buffers.keys()) {
        if (buffers.size < KEEP) break;
        buffers.delete(k);
      }
      buffers.set(url, fetch(url).then((r) => {
        if (!r.ok) throw new Error(url);
        return r.arrayBuffer();
      }).then((b) => new Promise((ok, no) => ac2.decodeAudioData(b, ok, no))).catch(() => {
        buffers.delete(url);
        return null;
      }));
    }
    return buffers.get(url);
  }
  var loaded = /* @__PURE__ */ new Map();
  var warm = (ac2, url) => load2(ac2, url).then((b) => {
    if (b) loaded.set(url, b);
    return b;
  });

  // ../js/audio.js
  var prefs = { sound: true, music: true, voice: true, track: "waltz" };
  var ac = null;
  var mst = null;
  var nb = null;
  var voice = null;
  var cheery = null;
  function au() {
    try {
      if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === "suspended") ac.resume();
      return ac;
    } catch (e) {
      return null;
    }
  }
  var silentEl = null;
  function makeSilent() {
    const n = 8e3, b = new Uint8Array(44 + n), dv = new DataView(b.buffer), w = (o, t) => [...t].forEach((c, i) => dv.setUint8(o + i, c.charCodeAt(0)));
    w(0, "RIFF");
    dv.setUint32(4, 36 + n, true);
    w(8, "WAVEfmt ");
    dv.setUint32(16, 16, true);
    dv.setUint16(20, 1, true);
    dv.setUint16(22, 1, true);
    dv.setUint32(24, 8e3, true);
    dv.setUint32(28, 8e3, true);
    dv.setUint16(32, 1, true);
    dv.setUint16(34, 8, true);
    w(36, "data");
    dv.setUint32(40, n, true);
    b.fill(128, 44);
    return URL.createObjectURL(new Blob([b], { type: "audio/wav" }));
  }
  var gestured = false;
  function unlock() {
    au();
    gestured = true;
    try {
      if (!silentEl) {
        silentEl = new Audio(makeSilent());
        silentEl.loop = true;
        silentEl.setAttribute("playsinline", "");
      }
      if (silentEl.paused) silentEl.play().catch(() => {
      });
    } catch (e) {
    }
    if (prefs.music && !mus.timer && !document.hidden) startMusic();
  }
  ["pointerdown", "touchend", "click", "keydown"].forEach((ev) => document.addEventListener(ev, unlock, { passive: true }));
  function master() {
    const a = au();
    if (!mst) {
      mst = a.createDynamicsCompressor();
      mst.threshold.value = -24;
      mst.knee.value = 20;
      mst.ratio.value = 8;
      const g = a.createGain();
      g.gain.value = 0.6;
      mst.connect(g);
      g.connect(a.destination);
    }
    return mst;
  }
  function tone(f, t0, d, type, v) {
    const a = au();
    if (!a || !prefs.sound || a.state !== "running") return;
    const o = a.createOscillator(), g = a.createGain();
    o.type = type || "sine";
    o.frequency.value = f;
    const t = a.currentTime + t0;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(v, t + 0.01);
    g.gain.exponentialRampToValueAtTime(1e-4, t + d);
    o.connect(g);
    g.connect(master());
    o.start(t);
    o.stop(t + d + 0.05);
  }
  function bell(f, t0, d, v) {
    tone(f, t0, d, "sine", v);
    tone(f * 2, t0, d * 0.6, "sine", v * 0.35);
    tone(f * 3.01, t0, d * 0.3, "sine", v * 0.12);
  }
  function noise(t0, d, v, ftype, freq) {
    const a = au();
    if (!a || !prefs.sound || a.state !== "running") return;
    if (!nb) {
      nb = a.createBuffer(1, a.sampleRate, a.sampleRate);
      const dd = nb.getChannelData(0);
      for (let i = 0; i < dd.length; i++) dd[i] = Math.random() * 2 - 1;
    }
    const s = a.createBufferSource();
    s.buffer = nb;
    const f = a.createBiquadFilter();
    f.type = ftype;
    f.frequency.value = freq;
    const g = a.createGain();
    const t = a.currentTime + t0;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(v, t + 0.05);
    g.gain.exponentialRampToValueAtTime(1e-4, t + d);
    s.connect(f);
    f.connect(g);
    g.connect(master());
    s.start(t);
    s.stop(t + d + 0.05);
  }
  var rnd = (n) => Math.floor(Math.random() * n);
  var sfx = {
    chime() {
      bell(784, 0, 0.5, 0.07);
      bell(1047, 0.09, 0.6, 0.06);
      bell(1319, 0.2, 0.8, 0.05);
    },
    hero(t) {
      try {
        if (HERO_SND[t]) HERO_SND[t]();
      } catch (e) {
      }
    },
    pop() {
      tone(880, 0, 0.12, "sine", 0.14);
      tone(1320, 0.05, 0.12, "sine", 0.1);
    },
    oops() {
      tone(300, 0, 0.2, "sine", 0.12);
      tone(240, 0.14, 0.25, "sine", 0.1);
    },
    ping(i) {
      tone(500 + i * 50, 0, 0.25, "triangle", 0.16);
    },
    boom() {
      bell(1100 + rnd(900), 0, 0.45, 0.07);
      tone(2600 + rnd(1400), 0.05, 0.25, "sine", 0.035);
    },
    fanfare() {
      [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => bell(f, i * 0.13, 0.6, 0.11));
    },
    piece() {
      [659, 784, 988, 1319].forEach((f, i) => bell(f, i * 0.07, 0.5, 0.09));
    },
    sparkle() {
      [1047, 1319, 1568, 2093].forEach((f, i) => tone(f, i * 0.05, 0.35, "sine", 0.05));
    },
    squeak() {
      tone(1500, 0, 0.08, "sine", 0.07);
      tone(1900, 0.1, 0.1, "sine", 0.06);
      tone(1650, 0.22, 0.08, "sine", 0.05);
    },
    whoosh() {
      noise(0, 0.7, 0.05, "bandpass", 900);
      tone(520, 0, 0.5, "sine", 0.03);
      tone(780, 0.1, 0.5, "sine", 0.025);
    },
    doorOpen() {
      sfx.creak();
      [523, 659, 784, 1047].forEach((f, i) => bell(f, 0.5 + i * 0.12, 0.9, 0.08));
    },
    soft() {
      tone(660, 0, 0.1, "sine", 0.06);
    },
    step() {
      noise(0, 0.06, 0.012, "lowpass", 500 + rnd(300));
    },
    creak() {
      if (prefs.world === "sunny") {
        bell(880, 0, 0.4, 0.04);
        bell(1175, 0.1, 0.5, 0.035);
        return;
      }
      const a = au();
      if (!a || !prefs.sound || a.state !== "running") return;
      const o = a.createOscillator(), g = a.createGain(), f = a.createBiquadFilter();
      o.type = "sawtooth";
      f.type = "lowpass";
      f.frequency.value = 500;
      const t = a.currentTime;
      o.frequency.setValueAtTime(70, t);
      o.frequency.linearRampToValueAtTime(115, t + 0.35);
      o.frequency.linearRampToValueAtTime(85, t + 0.6);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.05, t + 0.08);
      g.gain.exponentialRampToValueAtTime(1e-4, t + 0.65);
      o.connect(f);
      f.connect(g);
      g.connect(master());
      o.start(t);
      o.stop(t + 0.7);
      noise(0, 0.5, 0.02, "bandpass", 900);
    }
  };
  var mus = { gain: null, inp: null, timer: 0, next: 0, n: 0, duck: 1, T: null };
  var hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  function mnote(f, t, d, type, v, att) {
    const a = au();
    if (!a || !mus.inp) return;
    const o = a.createOscillator(), g = a.createGain();
    o.type = type;
    o.frequency.value = f;
    g.gain.setValueAtTime(1e-4, t);
    g.gain.linearRampToValueAtTime(v, t + (att || 0.01));
    g.gain.exponentialRampToValueAtTime(1e-4, t + d);
    o.connect(g);
    g.connect(mus.inp);
    o.start(t);
    o.stop(t + d + 0.05);
  }
  function mwind(t, d, v) {
    const a = au();
    if (!a || !mus.inp) return;
    if (!nb) {
      nb = a.createBuffer(1, a.sampleRate, a.sampleRate);
      const dd = nb.getChannelData(0);
      for (let i = 0; i < dd.length; i++) dd[i] = Math.random() * 2 - 1;
    }
    const s = a.createBufferSource();
    s.buffer = nb;
    s.loop = true;
    const f = a.createBiquadFilter();
    f.type = "bandpass";
    f.frequency.value = 420;
    f.Q.value = 0.7;
    const g = a.createGain();
    g.gain.setValueAtTime(1e-4, t);
    g.gain.linearRampToValueAtTime(v, t + d * 0.5);
    g.gain.linearRampToValueAtTime(1e-4, t + d);
    s.connect(f);
    f.connect(g);
    g.connect(mus.inp);
    s.start(t);
    s.stop(t + d + 0.1);
  }
  function glide(t0, d, pts, type, v, lp, vib) {
    const a = au();
    if (!a || !prefs.sound || a.state !== "running") return;
    const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + t0;
    o.type = type;
    o.frequency.setValueAtTime(pts[0][1], t);
    pts.slice(1).forEach((p) => o.frequency.linearRampToValueAtTime(p[1], t + p[0] * d));
    g.gain.setValueAtTime(1e-4, t);
    g.gain.linearRampToValueAtTime(v, t + Math.min(0.04, d * 0.2));
    g.gain.exponentialRampToValueAtTime(1e-4, t + d);
    o.connect(g);
    let out = g;
    if (lp) {
      const f = a.createBiquadFilter();
      f.type = "lowpass";
      f.frequency.value = lp;
      g.connect(f);
      out = f;
    }
    if (vib) {
      const l = a.createOscillator(), lg = a.createGain();
      l.frequency.value = vib[0];
      lg.gain.value = vib[1];
      l.connect(lg);
      lg.connect(o.frequency);
      l.start(t);
      l.stop(t + d + 0.05);
    }
    out.connect(master());
    o.start(t);
    o.stop(t + d + 0.05);
  }
  var HERO_SND = {
    vp() {
      glide(0, 0.09, [[0, 1700], [1, 2600]], "sine", 0.07);
      glide(0.13, 0.09, [[0, 1800], [1, 2800]], "sine", 0.07);
      bell(1568, 0.3, 0.5, 0.05);
      bell(2093, 0.38, 0.5, 0.04);
    },
    // bat squeaks and a bright bell
    wi() {
      for (let i = 0; i < 5; i++) glide(i * 0.13, 0.11, [[0, 430 + i % 2 * 70], [1, 300 + i % 2 * 60]], "sawtooth", 0.05, 1500);
      sfx.sparkle && setTimeout(() => sfx.sparkle(), 700);
    },
    // a cackle
    gh() {
      glide(0, 1.1, [[0, 330], [0.4, 540], [1, 300]], "sine", 0.12, null, [6, 12]);
      glide(0, 1.1, [[0, 660], [0.4, 1080], [1, 600]], "sine", 0.03, null, [6, 20]);
    },
    // wooooo
    co() {
      [262, 330, 392].forEach((f, i) => tone(f, i * 0.17, 0.16, "triangle", 0.12));
      tone(131, 0.55, 0.7, "sawtooth", 0.05);
      tone(196, 0.55, 0.7, "sawtooth", 0.04);
    },
    // one, two, three, dramatic chord
    fr() {
      noise(0, 0.25, 0.08, "bandpass", 2500);
      glide(0, 0.3, [[0, 1400], [1, 90]], "sawtooth", 0.06, 2e3);
      glide(0.35, 0.5, [[0, 120], [0.5, 95], [1, 70]], "sawtooth", 0.1, 350, [7, 6]);
    },
    // zap and a grumble
    wa() {
      [392, 494, 587, 740, 988].forEach((f, i) => tone(f, i * 0.07, 0.35, "triangle", 0.08));
      bell(1976, 0.4, 0.6, 0.04);
      tone(110, 0.36, 0.3, "sine", 0.12);
    },
    // spell and a thump
    ro() {
      [1047, 1319, 1568, 2093].forEach((f, i) => bell(f, i * 0.1, 0.6, 0.06));
    },
    // crown chime
    lu() {
      [1760, 2349, 1976, 2637, 2217].forEach((f, i) => tone(f, i * 0.09, 0.5, "sine", 0.045));
    },
    // wind chime
    cl() {
      glide(0, 0.28, [[0, 220], [1, 700]], "sine", 0.13);
      [0, 1, 2].forEach((i) => glide(0.34 + i * 0.11, 0.08, [[0, 900 - i * 60], [1, 1150 - i * 60]], "sine", 0.07));
    },
    // boing and giggle
    so() {
      [[523, 0, 0.12], [523, 0.14, 0.12], [659, 0.28, 0.12], [784, 0.42, 0.5]].forEach(([f, t, d]) => tone(f, t, d, "sawtooth", 0.06));
    },
    // trumpet
    br() {
      glide(0, 0.5, [[0, 160], [0.4, 240], [1, 150]], "sawtooth", 0.09, 600, [11, 14]);
    },
    // happy growl
    sp() {
      glide(0, 0.09, [[0, 500], [1, 1100]], "sine", 0.12);
      glide(0.13, 0.09, [[0, 700], [1, 1400]], "sine", 0.1);
      bell(1568, 0.28, 0.4, 0.05);
    }
    // leafy pop
  };
  var MON_SND = {
    bat() {
      sfx.squeak();
      setTimeout(() => sfx.squeak(), 260);
    },
    worm() {
      glide(0, 0.3, [[0, 200], [0.5, 520], [1, 240]], "sine", 0.13);
      glide(0.32, 0.25, [[0, 260], [1, 480]], "sine", 0.1);
    },
    knight() {
      noise(0, 0.12, 0.12, "bandpass", 3e3);
      tone(180, 0, 0.15, "square", 0.05);
      noise(0.18, 0.12, 0.1, "bandpass", 2500);
      tone(140, 0.18, 0.15, "square", 0.05);
    },
    gargoyle() {
      glide(0, 0.8, [[0, 120], [0.5, 85], [1, 60]], "sawtooth", 0.1, 420, [8, 5]);
    },
    owl() {
      glide(0, 0.3, [[0, 430], [1, 370]], "sine", 0.14);
      glide(0.42, 0.5, [[0, 430], [1, 330]], "sine", 0.14);
    },
    skeleton() {
      for (let i = 0; i < 7; i++) {
        noise(i * 0.06, 0.05, 0.08, "bandpass", 3500 + i % 3 * 600);
        tone(900 + i % 3 * 200, i * 0.06, 0.04, "square", 0.02);
      }
    },
    dracula() {
      for (let i = 0; i < 3; i++) glide(i * 0.27, 0.22, [[0, 260 - i * 30], [1, 190 - i * 25]], "sawtooth", 0.07, 900, [9, 6]);
    },
    flora() {
      [1319, 1568, 1319, 1760, 2093].forEach((f, i) => tone(f, i * 0.08, 0.2, "sine", 0.06));
    },
    // flutter
    chirp() {
      [0, 0.16, 0.42].forEach((t) => glide(t, 0.1, [[0, 1900], [1, 2700]], "sine", 0.08));
    },
    ladybug() {
      [523, 659, 784].forEach((f, i) => tone(f, i * 0.12, 0.2, "triangle", 0.1));
      tone(1047, 0.4, 0.35, "triangle", 0.09);
    },
    // a little salute
    swan() {
      glide(0, 0.35, [[0, 620], [0.4, 700], [1, 520]], "triangle", 0.11, 1800);
      noise(0.4, 0.25, 0.07, "bandpass", 1500);
    },
    // honk and a splash
    unicorn() {
      glide(0, 0.7, [[0, 700], [0.2, 1050], [1, 520]], "triangle", 0.08, null, [16, 40]);
      bell(1976, 0.55, 0.6, 0.04);
    },
    // a soft whinny
    twinkle() {
      [1568, 2093, 2637, 3136].forEach((f, i) => bell(f, i * 0.09, 0.45, 0.045));
    },
    sunbeam() {
      [784, 988, 1175, 1568].forEach((f, i) => bell(f, i * 0.14, 0.7, 0.07));
    }
  };
  function playSfx(url) {
    const a = au(), b = loaded.get(url);
    if (!a || !b || !prefs.sound || a.state !== "running") return false;
    const s = a.createBufferSource(), g = a.createGain();
    g.gain.value = 0.7;
    s.buffer = b;
    s.connect(g);
    g.connect(a.destination);
    s.start();
    return true;
  }
  var worldSfx = (name) => {
    const u = sfxFile(prefs.world === "sunny" ? "sunny" : "dark", name);
    if (!u) return false;
    if (playSfx(u)) return true;
    const a = au();
    if (a) warm(a, u);
    return false;
  };
  ["chime", "pop", "oops", "boom", "fanfare", "piece", "sparkle", "squeak", "whoosh", "doorOpen", "creak"].forEach((n) => {
    const synth = sfx[n];
    sfx[n] = (...x) => {
      if (!worldSfx(n)) synth(...x);
    };
  });
  var heroSynth = sfx.hero;
  sfx.hero = (t) => {
    if (!worldSfx("hero-" + t)) heroSynth(t);
  };
  function warmSfx(names) {
    clipsReady.then(() => {
      const a = au();
      if (!a) return;
      names.forEach((n) => {
        const u = sfxFile(prefs.world === "sunny" ? "sunny" : "dark", n);
        if (u) warm(a, u);
      });
    });
  }
  sfx.noise = (at, d, v, freq) => noise(at, d, v, "bandpass", freq);
  sfx.slide = (pts, d, v, at) => glide(at || 0, d, pts, "triangle", v);
  sfx.mon = (t) => {
    if (worldSfx("mon-" + t)) return;
    try {
      if (MON_SND[t]) MON_SND[t]();
    } catch (e) {
    }
  };
  var TRACKS = {
    lullaby: {
      eighth: 0.44,
      bars: 16,
      vol: 0.26,
      lp: 2200,
      echo: [0.52, 0.34, 0.32],
      // first half moody A minor, second half lifts to C major so it stays gentle and never tense
      CH: [[57, 60, 64], [57, 60, 64], [53, 57, 60], [55, 60, 64], [50, 53, 57], [57, 60, 64], [52, 56, 59], [57, 60, 64], [55, 60, 64], [55, 59, 62], [53, 57, 60], [55, 60, 64], [50, 53, 57], [57, 60, 64], [53, 57, 60], [52, 56, 59]],
      MEL: [[76, 0, 0, 81, 0, 79], [76, 0, 72, 0, 0, 0], [77, 0, 0, 81, 0, 77], [76, 0, 72, 0, 79, 0], [77, 0, 74, 0, 0, 81], [79, 0, 76, 0, 72, 0], [80, 0, 0, 83, 0, 80], [81, 0, 0, 0, 0, 0], [79, 0, 0, 84, 0, 79], [79, 0, 74, 0, 83, 0], [81, 0, 77, 0, 0, 72], [76, 0, 0, 79, 0, 76], [74, 0, 77, 0, 81, 0], [76, 0, 0, 72, 0, 69], [77, 0, 0, 72, 0, 0], [80, 0, 0, 76, 0, 0]],
      step(t, n) {
        const bar = Math.floor(n / 6) % 16, s = n % 6, E2 = this.eighth;
        if (s === 0) {
          this.CH[bar].forEach((m2) => {
            mnote(hz(m2), t, E2 * 6.4, "sine", 0.05, 0.9);
            mnote(hz(m2) * 1.003, t, E2 * 6.4, "triangle", 0.018, 1.1);
          });
          mnote(hz(this.CH[bar][0] - 24), t, E2 * 6, "sine", 0.1, 0.4);
          if (bar % 4 === 1) mwind(t, E2 * 8, 0.035);
        }
        if (s === 3) mnote(hz(this.CH[bar][0] - 12), t, E2 * 2.6, "sine", 0.05, 0.05);
        const m = this.MEL[bar][s];
        if (m) {
          mnote(hz(m), t, 1.8, "sine", 0.075, 6e-3);
          mnote(hz(m) * 2, t, 0.45, "sine", 0.022, 4e-3);
          mnote(hz(m) * 3.01, t, 0.15, "sine", 8e-3, 2e-3);
        }
        if (bar === 15 && s === 5) mnote(hz(93), t, 2.2, "sine", 0.03, 0.01);
      }
    },
    waltz: {
      eighth: 0.36,
      bars: 8,
      vol: 0.3,
      lp: 9e3,
      echo: null,
      CH: [[57, 60, 64], [53, 57, 60], [50, 53, 57], [52, 56, 59], [57, 60, 64], [53, 57, 60], [52, 56, 59], [57, 60, 64]],
      MEL: [[81, 0, 76, 0, 72, 76], [77, 0, 72, 0, 69, 72], [74, 0, 77, 0, 81, 77], [76, 0, 80, 0, 83, 80], [81, 0, 84, 0, 81, 76], [77, 0, 81, 0, 77, 72], [80, 0, 76, 0, 71, 76], [69, 0, 72, 0, 76, 0]],
      step(t, n) {
        const bar = Math.floor(n / 6) % 8, s = n % 6, E2 = this.eighth;
        if (s === 0) {
          this.CH[bar].forEach((m2) => mnote(hz(m2), t, E2 * 6.2, "triangle", 0.05, 0.5));
          mnote(hz(this.CH[bar][0] - 12), t, E2 * 2.8, "sine", 0.11, 0.03);
        }
        if (s === 3) mnote(hz(this.CH[bar][0] - 12), t, E2 * 2.4, "sine", 0.07, 0.03);
        const m = this.MEL[bar][s];
        if (m) {
          mnote(hz(m), t, 1.3, "sine", 0.085, 6e-3);
          mnote(hz(m) * 2, t, 0.35, "sine", 0.03, 4e-3);
        }
      }
    },
    calm: {
      eighth: 0.5,
      bars: 8,
      vol: 0.27,
      lp: 3200,
      echo: [0.6, 0.35, 0.3],
      CH: [[48, 55, 64], [52, 55, 59], [53, 57, 60], [48, 55, 64], [57, 60, 64], [50, 57, 62], [55, 59, 62], [48, 55, 64]],
      MEL: [[79, 0, 76, 0, 72, 0], [76, 0, 79, 0, 71, 0], [77, 0, 72, 0, 69, 0], [76, 0, 72, 0, 67, 0], [81, 0, 76, 0, 72, 0], [77, 0, 74, 0, 69, 0], [74, 0, 79, 0, 83, 0], [79, 0, 0, 0, 0, 0]],
      step(t, n) {
        const bar = Math.floor(n / 6) % 8, s = n % 6, E2 = this.eighth, C3 = this.CH[bar];
        if (s === 0) {
          C3.forEach((m2) => mnote(hz(m2 + 12), t, E2 * 6.5, "sine", 0.04, 0.8));
          mnote(hz(C3[0] - 12), t, E2 * 6, "sine", 0.08, 0.3);
        }
        if (s === 2 || s === 4) mnote(hz(C3[s === 2 ? 1 : 2] + 12), t, 1.4, "sine", 0.028, 0.01);
        const m = this.MEL[bar][s];
        if (m) {
          mnote(hz(m), t, 1.9, "sine", 0.07, 0.01);
          mnote(hz(m) * 2, t, 0.5, "sine", 0.018, 5e-3);
        }
      }
    },
    sunshine: {
      eighth: 0.31,
      bars: 8,
      vol: 0.27,
      lp: 9e3,
      echo: [0.3, 0.22, 0.2],
      CH: [[60, 64, 67], [59, 62, 67], [57, 60, 64], [57, 60, 65], [60, 64, 67], [59, 62, 67], [57, 60, 65], [60, 64, 67]],
      MEL: [[84, 0, 79, 0, 76, 79], [83, 0, 79, 0, 74, 79], [81, 0, 84, 0, 81, 76], [77, 0, 81, 0, 84, 81], [84, 0, 88, 0, 84, 79], [86, 0, 83, 0, 79, 83], [84, 0, 81, 0, 77, 81], [79, 0, 84, 0, 0, 0]],
      step(t, n) {
        const bar = Math.floor(n / 6) % 8, s = n % 6, E2 = this.eighth, C3 = this.CH[bar];
        if (s === 0) mnote(hz(C3[0] - 24), t, E2 * 2.6, "sine", 0.12, 0.01);
        if (s === 3) mnote(hz(C3[2] - 24), t, E2 * 2.2, "sine", 0.08, 0.01);
        if (s === 2 || s === 4 || s === 5) C3.forEach((m2) => mnote(hz(m2), t, E2 * 1.5, "triangle", 0.022, 0.015));
        const m = this.MEL[bar][s];
        if (m) {
          mnote(hz(m), t, 1.2, "sine", 0.085, 5e-3);
          mnote(hz(m) * 2, t, 0.4, "sine", 0.03, 3e-3);
          mnote(hz(m) * 3.01, t, 0.12, "sine", 0.01, 2e-3);
        }
        if (bar % 2 === 1 && s === 5) mnote(hz(96), t, 0.35, "sine", 0.02, 2e-3);
      }
    }
  };
  function startMusic() {
    const a = au();
    if (!a || !prefs.music || mus.timer) return;
    const T2 = TRACKS[prefs.track] || TRACKS.waltz;
    mus.T = T2;
    mus.gain = a.createGain();
    mus.gain.gain.value = 1e-4;
    mus.gain.gain.linearRampToValueAtTime(T2.vol * mus.duck, a.currentTime + 2);
    mus.gain.connect(master());
    mus.inp = a.createGain();
    const lp = a.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = T2.lp;
    mus.inp.connect(lp);
    lp.connect(mus.gain);
    if (T2.echo) {
      const dl = a.createDelay(1);
      dl.delayTime.value = T2.echo[0];
      const fb = a.createGain();
      fb.gain.value = T2.echo[1];
      const wet = a.createGain();
      wet.gain.value = T2.echo[2];
      lp.connect(dl);
      dl.connect(fb);
      fb.connect(dl);
      dl.connect(wet);
      wet.connect(mus.gain);
    }
    mus.next = a.currentTime + 0.1;
    mus.n = 0;
    mus.timer = setInterval(() => {
      while (mus.next < a.currentTime + 0.6) {
        T2.step(mus.next, mus.n++);
        mus.next += T2.eighth;
      }
    }, 120);
  }
  function stopMusic() {
    if (!mus.timer) return;
    clearInterval(mus.timer);
    mus.timer = 0;
    const g = mus.gain, a = ac;
    mus.gain = null;
    mus.inp = null;
    try {
      g.gain.cancelScheduledValues(a.currentTime);
      g.gain.setTargetAtTime(1e-4, a.currentTime, 0.2);
      setTimeout(() => {
        try {
          g.disconnect();
        } catch (e) {
        }
      }, 1200);
    } catch (e) {
    }
  }
  function setTrack(name) {
    if (!TRACKS[name]) return;
    prefs.track = name;
    if (mus.timer) {
      stopMusic();
      startMusic();
    }
  }
  function setMusic(on) {
    prefs.music = on;
    if (on && gestured) startMusic();
    else stopMusic();
  }
  function duckMusic(on) {
    mus.duck = on ? 0.35 : 1;
    if (mus.gain && ac) mus.gain.gain.setTargetAtTime((mus.T ? mus.T.vol : 0.26) * mus.duck, ac.currentTime, 0.2);
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stopMusic();
      try {
        if (silentEl) silentEl.pause();
        if (ac && ac.state === "running") ac.suspend();
      } catch (e) {
      }
    } else if (gestured) {
      try {
        if (ac) ac.resume();
        if (silentEl) silentEl.play().catch(() => {
        });
      } catch (e) {
      }
      if (prefs.music) startMusic();
    }
  });
  var sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  function pickVoice() {
    try {
      const vs = speechSynthesis.getVoices();
      voice = vs.find((v) => /en[-_]GB/i.test(v.lang) && /(Daniel|Arthur|Male)/i.test(v.name)) || vs.find((v) => /en[-_]US/i.test(v.lang) && /(Samantha|Google US English|Jenny|Aria|Zira|Ava|Allison)/i.test(v.name)) || vs.find((v) => /^en/i.test(v.lang)) || null;
      const local = vs.filter((v) => /^en/i.test(v.lang) && v.localService !== false);
      cheery = [/Kate|Serena|Stephanie/i, /Moira/i, /Karen/i, /Tessa|Fiona|Martha/i, /Samantha/i, /Jenny|Aria|Ava|Allison|Zira|Female/i].reduce((found, re) => found || local.find((v) => re.test(v.name)), null) || voice;
    } catch (e) {
    }
  }
  try {
    pickVoice();
    speechSynthesis.onvoiceschanged = pickVoice;
  } catch (e) {
  }
  var speaking = [];
  var tail = 0;
  var turn = 0;
  function stopClips() {
    turn++;
    tail = 0;
    speaking.forEach((s) => {
      try {
        s.stop();
      } catch (e) {
      }
    });
    speaking = [];
  }
  function playClips(urls, o) {
    const a = au();
    if (!a) return Promise.resolve();
    if (o.cancel !== false) {
      stopClips();
      try {
        speechSynthesis.cancel();
      } catch (e) {
      }
    }
    const mine = turn;
    return Promise.all(urls.map((u) => load2(a, u))).then((bufs) => new Promise((res) => {
      if (mine !== turn) return res();
      if (!bufs.every(Boolean)) return res(deviceSay(o.text, o));
      let at = Math.max(a.currentTime + 0.02, tail);
      bufs.forEach((b) => {
        const s = a.createBufferSource();
        s.buffer = b;
        s.connect(a.destination);
        s.start(at);
        at += b.duration + 0.12;
        speaking.push(s);
      });
      tail = at;
      setTimeout(res, Math.min(o.max || 3e4, (at - a.currentTime) * 1e3));
    }));
  }
  var kidName = () => "";
  var setNameSource = (fn) => {
    kidName = fn;
  };
  function say(text, o) {
    o = o || {};
    if (!prefs.voice) return sleep(o.quiet || 350);
    const world2 = prefs.world === "sunny" ? "sunny" : "dark", urls = clipsFor(world2, withoutName(text, kidName()));
    if (urls) return playClips(urls, Object.assign({ text }, o));
    if (o.cancel !== false) stopClips();
    return deviceSay(text, o);
  }
  function deviceSay(text, o) {
    if (!("speechSynthesis" in window)) return sleep(o.quiet || 350);
    return new Promise((res) => {
      let done = false;
      const fin = () => {
        if (!done) {
          done = true;
          res();
        }
      };
      try {
        const cancel = o.cancel !== false;
        if (cancel) speechSynthesis.cancel();
        setTimeout(() => {
          try {
            speechSynthesis.resume();
            const happy = prefs.world === "sunny", v = happy ? cheery : voice;
            const u = new SpeechSynthesisUtterance(text);
            if (v) u.voice = v;
            u.lang = v && v.lang || "en-US";
            u.rate = (o.rate || 0.85) * (happy ? 1.08 : 1);
            u.pitch = happy ? 1.12 : 1;
            u.volume = 1;
            let started = false;
            u.onstart = () => {
              started = true;
            };
            u.onend = fin;
            u.onerror = fin;
            setTimeout(() => {
              if (!started) fin();
            }, 1100);
            setTimeout(fin, o.max || 6500);
            speechSynthesis.speak(u);
          } catch (e) {
            fin();
          }
        }, cancel ? 80 : 0);
      } catch (e) {
        fin();
      }
    });
  }
  function saveForOffline() {
    if (!("serviceWorker" in navigator) || !navigator.serviceWorker.controller) return;
    clipsReady.then(() => trickle(allClips(prefs.world === "sunny" ? "sunny" : "dark"), "lmm-offline-audio-" + (prefs.world === "sunny" ? "sunny" : "dark")));
  }
  function stopSay() {
    stopClips();
    try {
      speechSynthesis.cancel();
    } catch (e) {
    }
  }
  function trickle(urls, key) {
    const sig = urls.length + ":" + (urls[0] || "") + ":" + (urls[urls.length - 1] || "");
    try {
      if (localStorage.getItem(key) === sig) return;
    } catch (e) {
    }
    const idle = window.requestIdleCallback ? (f) => requestIdleCallback(f, { timeout: 3e3 }) : (f) => setTimeout(f, 250);
    let fails = 0;
    const next = (i) => {
      if (i >= urls.length) {
        if (!fails) try {
          localStorage.setItem(key, sig);
        } catch (e) {
        }
        return;
      }
      if (document.hidden) {
        setTimeout(next, 2e3, i);
        return;
      }
      fetch(urls[i]).then((r) => {
        if (!r.ok) fails++;
        return r.arrayBuffer();
      }).catch(() => {
        fails++;
      }).then(() => idle(() => next(i + 1)));
    };
    idle(() => next(0));
  }

  // ../js/hd-frames.js
  var HD_FRAMES = {
    "d1/armor": [356, 51, 20, 48],
    "d1/book": [175, 25, 36, 78],
    "d1/candles": [233, 46, 22, 58],
    "d1/cat": [112, 18, 37, 48],
    "d2/fire": [446, 71, 64, 39],
    "d2/globe": [226, 63, 33, 47],
    "d2/ink": [500, 40, 44, 21],
    "d2/shelf": [82, 27, 61, 74],
    "d3/chandelier": [448, 117, 62, 50],
    "d3/mirror": [275, 30, 47, 71],
    "d3/portraits": [71, 192, 133, 48],
    "d3/tapestry": [557, 114, 41, 75],
    "d4/balls": [284, 71, 36, 29],
    "d4/flags": [84, 26, 62, 63],
    "d4/nest": [584, 17, 42, 87],
    "d4/vane": [454, 32, 34, 78],
    "d5/clock": [294, 104, 72, 75],
    "d5/gearbox": [554, 74, 44, 34],
    "d5/pendulum": [62, 153, 55, 101],
    "d5/rope": [403, 97, 26, 86],
    "d6/cell": [516, 171, 54, 79],
    "d6/map": [266, 181, 47, 40],
    "d6/potions": [347, 184, 50, 72],
    "d6/skulls": [439, 193, 40, 42],
    "d7/cat": [252, 44, 51, 57],
    "d7/chimney": [114, 37, 56, 76],
    "d7/choir": [497, 36, 66, 75],
    "d7/dial": [344, 60, 29, 39],
    "d7/scope": [425, 43, 54, 71],
    "s1/armor": [356, 45, 20, 60],
    "s1/book": [174, 32, 37, 68],
    "s1/candles": [232, 62, 26, 44],
    "s1/cat": [111, 8, 40, 59],
    "s2/fire": [444, 75, 66, 39],
    "s2/globe": [226, 60, 35, 47],
    "s2/ink": [500, 32, 44, 30],
    "s2/shelf": [79, 20, 68, 90],
    "s3/chandelier": [458, 117, 56, 43],
    "s3/mirror": [276, 30, 44, 72],
    "s3/portraits": [69, 194, 136, 50],
    "s3/tapestry": [554, 112, 46, 67],
    "s4/balls": [284, 71, 36, 30],
    "s4/flags": [84, 24, 63, 64],
    "s4/nest": [575, 12, 56, 88],
    "s4/vane": [457, 30, 28, 83],
    "s5/clock": [294, 103, 72, 78],
    "s5/gearbox": [553, 69, 44, 40],
    "s5/pendulum": [60, 154, 59, 99],
    "s5/rope": [405, 98, 22, 82],
    "s6/cell": [517, 172, 52, 82],
    "s6/map": [268, 182, 44, 40],
    "s6/potions": [350, 187, 46, 67],
    "s6/skulls": [443, 202, 36, 50],
    "s7/cat": [266, 39, 33, 57],
    "s7/chimney": [107, 46, 66, 67],
    "s7/choir": [499, 31, 65, 77],
    "s7/dial": [342, 57, 29, 39],
    "s7/scope": [419, 55, 60, 56]
  };

  // ../js/hd.js
  var canHD = !/\/legacy\//.test(location.pathname);
  var hdOn = canHD && data.gfx !== "classic";
  var HD_PPU = 5;
  var cache = {};
  var BY_FILE = {};
  Object.values(HD_CHARS).forEach((m) => {
    BY_FILE["art/hd/chars/" + m.file] = m;
  });
  function load3(src, onReady) {
    let i = cache[src];
    if (!i) {
      i = cache[src] = new Image();
      i.decoding = "async";
      i.waiting = [];
      const done = () => {
        if (cache[src] !== i) return;
        const m = BY_FILE[src];
        if (m) i.small = shrink(i, m);
        i.ok = true;
        i.waiting.forEach((f) => f());
        i.waiting = [];
      };
      i.onload = () => {
        if (i.decode) i.decode().then(done, done);
        else done();
      };
      i.src = src;
    }
    if (!i.ok && onReady) i.waiting.push(onReady);
    return i;
  }
  var roomKey = (level) => (level.sunny ? "s" : "d") + level.id;
  var hasRoom = (level) => hdOn && !!HD_ROOMS[roomKey(level)];
  function roomImg(level, onReady) {
    if (!hasRoom(level)) return null;
    const i = load3("art/hd/rooms/" + HD_ROOMS[roomKey(level)], onReady);
    return i.ok ? i : null;
  }
  function preloadRooms(levels, drop2) {
    if (!hdOn) return;
    const keep = levels.filter(hasRoom).map((l) => "art/hd/rooms/" + HD_ROOMS[roomKey(l)]);
    if (drop2) Object.keys(cache).forEach((src) => {
      if (src.startsWith("art/hd/rooms/") && !keep.includes(src)) {
        cache[src].src = "";
        delete cache[src];
      }
    });
    keep.forEach((src) => load3(src));
  }
  function charArt(key) {
    if (!hdOn || !HD_CHARS[key]) return null;
    const i = load3("art/hd/chars/" + HD_CHARS[key].file), meta = HD_CHARS[key];
    if (!i.ok) return null;
    if (!i.small) i.small = shrink(i, meta);
    return { img: i.small, meta: { ...meta, cw: i.small.cw, ch: i.small.ch } };
  }
  function shrink(img, meta) {
    const k = HD_PPU / (meta.cw / meta.box[2]);
    if (!(k < 0.99)) {
      const c2 = img;
      c2.cw = meta.cw;
      c2.ch = meta.ch;
      return c2;
    }
    const cw = Math.round(meta.cw * k), ch = Math.round(meta.ch * k), c = document.createElement("canvas");
    c.width = cw * meta.n;
    c.height = ch;
    const X = c.getContext("2d");
    X.imageSmoothingEnabled = true;
    X.imageSmoothingQuality = "high";
    for (let f = 0; f < meta.n; f++) X.drawImage(img, f * meta.cw, 0, meta.cw, meta.ch, f * cw, 0, cw, ch);
    c.cw = cw;
    c.ch = ch;
    img.removeAttribute("src");
    return c;
  }
  function onCharsReady(keys, fn) {
    if (hdOn) keys.forEach((k) => {
      if (HD_CHARS[k]) {
        load3("art/hd/chars/" + HD_CHARS[k].file, fn);
      }
    });
  }
  function preloadChars(keys) {
    if (hdOn) keys.forEach((k) => {
      if (HD_CHARS[k]) load3("art/hd/chars/" + HD_CHARS[k].file);
    });
  }
  function drawCharFrame(K2, art, f, ox, oy, flipAbout) {
    const { img, meta } = art, [bx, by, bw, bh] = meta.box, fr = Math.min(f, meta.n - 1);
    const was = K2.imageSmoothingEnabled;
    K2.imageSmoothingEnabled = true;
    K2.imageSmoothingQuality = "low";
    if (flipAbout != null) {
      K2.save();
      K2.translate(flipAbout * 2, 0);
      K2.scale(-1, 1);
    }
    K2.drawImage(img, fr * meta.cw, 0, meta.cw, meta.ch, ox + bx, oy + by, bw, bh);
    if (flipAbout != null) K2.restore();
    K2.imageSmoothingEnabled = was;
  }
  function saveHDForOffline() {
    if (!hdOn || !("serviceWorker" in navigator) || !navigator.serviceWorker.controller) return;
    const urls = Object.values(HD_ROOMS).map((f) => "art/hd/rooms/" + f).concat(Object.values(HD_CHARS).map((m) => "art/hd/chars/" + m.file));
    trickle(urls, "lmm-offline-hd");
  }
  function applyFrames(level) {
    if (!hdOn || level.framed || !hasRoom(level)) return;
    level.framed = true;
    const key = (level.sunny ? "s" : "d") + level.id;
    level.hotspots.forEach((h) => {
      const f = HD_FRAMES[key + "/" + h.id];
      if (!f) return;
      const [x, y, w, hh] = f, cx = x + w / 2, cy = y + hh / 2;
      h.frame = f;
      h.glow = [Math.round(cx), Math.round(cy), h.glow[2]];
      const x0 = Math.min(h.hit[0], x - 3), y0 = Math.min(h.hit[1], y - 3), x1 = Math.max(h.hit[0] + h.hit[2], x + w + 3), y1 = Math.max(h.hit[1] + h.hit[3], y + hh + 3);
      h.hit = [x0, y0, x1 - x0, y1 - y0];
      h.cx = Math.round(cx);
    });
  }

  // ../js/hires.js
  var HI = hdOn ? HD_PPU : 2;
  var blank = (w, h) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c;
  };
  function hiCanvas(cv2, w, h) {
    cv2.width = w * HI;
    cv2.height = h * HI;
    const K2 = cv2.getContext("2d");
    K2.setTransform(HI, 0, 0, HI, 0, 0);
    K2.imageSmoothingEnabled = false;
    return K2;
  }
  function scale2x(src) {
    const w = src.width, h = src.height, s = src.getContext("2d").getImageData(0, 0, w, h), out = blank(w * 2, h * 2), K2 = out.getContext("2d"), d = K2.createImageData(w * 2, h * 2);
    const a = new Uint32Array(s.data.buffer), b = new Uint32Array(d.data.buffer), W3 = w * 2;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x, p = a[i], up2 = y ? a[i - w] : p, dn = y < h - 1 ? a[i + w] : p, lf = x ? a[i - 1] : p, rt = x < w - 1 ? a[i + 1] : p, o = y * 2 * W3 + x * 2;
      let e0 = p, e1 = p, e2 = p, e3 = p;
      if (up2 !== dn && lf !== rt) {
        if (lf === up2) e0 = lf;
        if (up2 === rt) e1 = rt;
        if (lf === dn) e2 = lf;
        if (dn === rt) e3 = rt;
      }
      b[o] = e0;
      b[o + 1] = e1;
      b[o + W3] = e2;
      b[o + W3 + 1] = e3;
    }
    K2.putImageData(d, 0, 0);
    return out;
  }
  var luma = (d, i) => d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11;
  var tint = (d, i, k) => {
    for (let j = 0; j < 3; j++) d[i + j] = k > 0 ? d[i + j] + (255 - d[i + j]) * k : d[i + j] * (1 + k);
  };
  function shadeSprite(c, rows) {
    const w = c.width, h = c.height, K2 = c.getContext("2d"), img = K2.getImageData(0, 0, w, h), d = img.data, src = new Uint8ClampedArray(d);
    const edge = (x, y) => {
      if (y < 0 || y >= h) return true;
      const i = (y * w + x) * 4;
      return src[i + 3] < 128 || luma(src, i) < 48;
    };
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      if (src[i + 3] < 128 || luma(src, i) < 48) continue;
      for (let n = 1; n <= rows; n++) {
        if (edge(x, y - n)) {
          tint(d, i, 0.3 / n);
          break;
        }
        if (edge(x, y + n)) {
          tint(d, i, -0.26 / n);
          break;
        }
      }
    }
    K2.putImageData(img, 0, 0);
    return c;
  }
  function hiRoom(src, sunny2) {
    const c = scale2x(src), w = c.width, h = c.height, K2 = c.getContext("2d"), img = K2.getImageData(0, 0, w, h), d = img.data, src2 = new Uint8ClampedArray(d);
    const hi = sunny2 ? 0.16 : 0.13, lo = sunny2 ? -0.12 : -0.2, grain = sunny2 ? 0.012 : 0.035;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4, me = luma(src2, i), up2 = y ? luma(src2, i - w * 4) : me, dn = y < h - 1 ? luma(src2, i + w * 4) : me;
      if (me - up2 > 14) tint(d, i, hi);
      else if (me - dn > 14) tint(d, i, lo);
      else {
        const n = (x * 73 + y * 151 + x * y % 13 * 37) % 17 - 8;
        tint(d, i, n * grain / 8);
      }
    }
    K2.putImageData(img, 0, 0);
    return c;
  }
  var cache2 = {};
  function sprite(key, w, h, draw, doubles = 1) {
    if (cache2[key]) return cache2[key];
    let c = blank(w, h);
    draw(c.getContext("2d"));
    for (let i = 0; i < doubles; i++) c = scale2x(c);
    return cache2[key] = shadeSprite(c, doubles * 2);
  }

  // ../js/sprites-sunny.js
  var SUN_HEROES = ["ro", "lu", "cl", "so", "br", "sp"];
  var SUN_NAMES = { ro: "Princess Rosie", lu: "Fairy Lumi", cl: "Clover the Bunny", so: "Prince Sol", br: "Bruno the Bear", sp: "Sprout the Elf" };
  var SP = {
    ro: { s: "#ffd9bd", ss: "#efb796", h: "#8a4a22", hh: "#c47a3a", o: "#ff7fb0", os: "#e05a92", i: "#3a8a5a", leg: "#ffd9bd", shoe: "#d8417a" },
    lu: { s: "#c98a62", ss: "#a86c48", h: "#8a5ae0", hh: "#b992ff", o: "#5fd8b8", os: "#38b294", i: "#7a4ad0", leg: "#c98a62", shoe: "#8a5ae0" },
    cl: { s: "#fbf6ee", ss: "#ddd2c4", h: "#fbf6ee", hh: "#ffffff", o: "#ffc83d", os: "#e0a41e", i: "#c04a7a", leg: "#fbf6ee", shoe: "#ddd2c4" },
    so: { s: "#f6c9a0", ss: "#dca87e", h: "#ffcf3a", hh: "#ffe894", o: "#3f8ce8", os: "#2a6cc0", i: "#2a5aa0", leg: "#f4f0ff", shoe: "#7a4424" },
    br: { s: "#b0733e", ss: "#8f5a2c", h: "#b0733e", hh: "#cf9258", o: "#ff7a5a", os: "#d85a3c", i: "#3a2412", leg: "#8f5a2c", shoe: "#6a3f1c" },
    sp: { s: "#f2cfa6", ss: "#d4ab80", h: "#c8501e", hh: "#ee7a3a", o: "#4fbf4a", os: "#35933a", i: "#2a7a3a", leg: "#7a5a30", shoe: "#2f7a34" }
  };
  function sunChibi(r, x, y, t, f = 0, pose = {}) {
    const p = SP[t], ls = pose.ls || 0, rs = pose.rs || 0, ll = pose.ll || 0, rl = pose.rl || 0, al = pose.al || 0, ar = pose.ar || 0;
    const animal = t === "cl" || t === "br";
    if (t === "lu") {
      const w = f % 2;
      r(x - 5, y + 11 + w, 7, 8, "#dff4ff");
      r(x + 16, y + 11 + w, 7, 8, "#dff4ff");
      r(x - 4, y + 18 + w, 5, 5, "#bfe6ff");
      r(x + 17, y + 18 + w, 5, 5, "#bfe6ff");
      r(x - 3, y + 13 + w, 2, 2, "#ff9ac8");
      r(x + 19, y + 13 + w, 2, 2, "#ff9ac8");
    }
    if (t === "ro") {
      r(x, y + 3, 2, 17, p.h);
      r(x + 16, y + 3, 2, 17, p.h);
      r(x + 1, y + 18, 2, 2, p.h);
      r(x + 15, y + 18, 2, 2, p.h);
    }
    for (let i = 0; i < 4; i++) {
      r(x + 6 + ls, y + 21 + i - ll, 2, 1, p.leg);
      r(x + 10 + rs, y + 21 + i - rl, 2, 1, p.leg);
    }
    r(x + 5 + ls, y + 25 - ll, 4, 2, p.shoe);
    r(x + 10 + rs, y + 25 - rl, 4, 2, p.shoe);
    r(x + 5, y + 14, 8, 7, p.o);
    r(x + 11, y + 14, 2, 7, p.os);
    if (!pose.up) {
      r(x + 3, y + 15 + al, 2, 5, p.o);
      r(x + 13, y + 15 + ar, 2, 5, p.os);
      r(x + 3, y + 20 + al, 2, 1, p.s);
      r(x + 13, y + 20 + ar, 2, 1, p.s);
    }
    if (t === "ro" || t === "cl") {
      r(x + 3, y + 18, 12, 3, p.o);
      r(x + 2, y + 21, 14, 2, p.o);
      r(x + 12, y + 18, 3, 5, p.os);
      r(x + 2, y + 22, 14, 1, "#fff");
    }
    if (t === "ro") {
      r(x + 8, y + 16, 2, 2, "#ffe14a");
      r(x + 5, y + 19, 1, 1, "#fff");
      r(x + 12, y + 20, 1, 1, "#fff");
    }
    if (t === "lu") {
      r(x + 3, y + 19, 12, 3, p.o);
      r(x + 4, y + 22, 2, 1, p.o);
      r(x + 8, y + 22, 2, 1, p.o);
      r(x + 12, y + 22, 2, 1, p.os);
      r(x + 6, y + 14, 6, 1, "#ffe14a");
      r(x + 17, y + 8, 1, 14, "#c89a3a");
      r(x + 16, y + 5, 3, 3, "#ffe14a");
      r(x + 17, y + 4, 1, 5, "#fff3b0");
    }
    if (t === "cl") {
      r(x + 7, y + 16, 4, 3, "#fff");
      r(x + 8, y + 17, 2, 1, "#3fb86a");
    }
    if (t === "so") {
      r(x + 6, y + 14, 6, 7, p.o);
      r(x + 5, y + 18, 8, 1, "#c89a3a");
      r(x + 8, y + 14, 2, 4, "#e0364f");
      r(x + 4, y + 14, 2, 3, "#ffe14a");
      r(x + 12, y + 14, 2, 3, "#ffe14a");
    }
    if (t === "br") {
      r(x + 6, y + 16, 6, 4, "#ffd9a0");
      r(x + 8, y + 15, 2, 1, "#fff");
    }
    if (t === "sp") {
      r(x + 4, y + 20, 10, 2, p.o);
      r(x + 5, y + 22, 2, 1, p.o);
      r(x + 11, y + 22, 2, 1, p.o);
      r(x + 5, y + 18, 8, 1, "#7a5a30");
      r(x + 8, y + 18, 2, 1, "#ffe14a");
    }
    if (pose.up) {
      r(x - 1, y + 14, 5, 2, p.o);
      r(x - 2, y + 5, 2, 11, p.o);
      r(x - 2, y + 3, 2, 2, p.s);
      r(x + 14, y + 14, 5, 2, p.os);
      r(x + 18, y + 5, 2, 11, p.os);
      r(x + 18, y + 3, 2, 2, p.s);
    }
    r(x + 4, y, 10, 1, p.s);
    r(x + 2, y + 1, 14, 1, p.s);
    r(x + 1, y + 2, 16, 10, p.s);
    r(x + 2, y + 12, 14, 1, p.s);
    r(x + 4, y + 13, 10, 1, p.ss);
    r(x + 15, y + 3, 2, 9, p.ss);
    if (!animal) {
      r(x + 3, y - 1, 12, 1, p.h);
      r(x + 1, y, 16, 4, p.h);
      r(x + 4, y, 4, 1, p.hh);
      r(x + 9, y + 1, 3, 1, p.hh);
      r(x + 1, y + 4, 3, 2, p.h);
      r(x + 6, y + 4, 2, 1, p.h);
      r(x + 10, y + 4, 3, 1, p.h);
      r(x + 15, y + 4, 2, 3, p.h);
    }
    if (t === "cl") {
      const tw = f % 2;
      r(x + 3, y - 11 + tw, 4, 13, p.s);
      r(x + 11, y - 11, 4, 12, p.s);
      r(x + 4, y - 9 + tw, 2, 8, "#ffb0c8");
      r(x + 12, y - 9, 2, 8, "#ffb0c8");
      r(x + 3, y - 2, 4, 3, p.s);
      r(x + 1, y - 1, 3, 2, "#ff7fb0");
    }
    if (t === "br") {
      r(x + 1, y - 3, 5, 5, p.h);
      r(x + 12, y - 3, 5, 5, p.h);
      r(x + 2, y - 2, 3, 3, "#ffd9a0");
      r(x + 13, y - 2, 3, 3, "#ffd9a0");
      r(x + 3, y, 12, 1, p.h);
      r(x + 5, y + 8, 8, 5, "#ffd9a0");
    }
    r(x + 4, y + 6, 3, 4, "#2a1a30");
    r(x + 11, y + 6, 3, 4, "#2a1a30");
    r(x + 4, y + 8, 3, 2, p.i);
    r(x + 11, y + 8, 3, 2, p.i);
    r(x + 4, y + 6, 1, 1, "#fff");
    r(x + 11, y + 6, 1, 1, "#fff");
    r(x + 2, y + 10, 2, 1, "#ff8fa8");
    r(x + 14, y + 10, 2, 1, "#ff8fa8");
    if (t === "br") {
      r(x + 8, y + 9, 2, 2, "#3a2412");
      r(x + 8, y + 12, 2, 1, "#7a3a2a");
    } else if (t === "cl") {
      r(x + 8, y + 10, 2, 1, "#ff7fa0");
      r(x + 8, y + 11, 2, 1, "#6a2236");
      r(x + 8, y + 12, 2, 1, "#fff");
    } else r(x + 8, y + 11, 2, 1, "#a0364a");
    if (t === "ro") {
      r(x + 5, y - 3, 8, 2, "#ffd25a");
      r(x + 5, y - 5, 2, 2, "#ffd25a");
      r(x + 8, y - 6, 2, 3, "#ffd25a");
      r(x + 11, y - 5, 2, 2, "#ffd25a");
      r(x + 8, y - 3, 2, 1, "#e0366f");
    }
    if (t === "lu") {
      r(x - 1, y - 1, 4, 5, p.h);
      r(x + 15, y - 1, 4, 5, p.h);
      r(x + 6, y - 2, 2, 2, "#ff9ac8");
      r(x + 10, y - 2, 2, 2, "#ffe14a");
    }
    if (t === "so") {
      r(x + 3, y + 1, 12, 1, "#c89a3a");
      r(x + 8, y - 1, 2, 2, "#ffe14a");
      r(x + 8, y + 1, 2, 1, "#e0364f");
      r(x + 1, y + 4, 2, 4, p.h);
    }
    if (t === "sp") {
      r(x - 2, y + 6, 3, 3, p.s);
      r(x + 17, y + 6, 3, 3, p.ss);
      r(x + 2, y - 2, 14, 3, p.o);
      r(x + 5, y - 6, 9, 4, p.o);
      r(x + 8, y - 9, 5, 3, p.os);
      r(x + 11, y - 11, 3, 2, p.os);
      r(x + 13, y - 12, 4, 2, "#9fe070");
      r(x + 2, y, 14, 1, p.os);
    }
  }
  var SUN_MON = {
    flora(r, x, y, f) {
      const o = f % 2 ? 1 : 0, a = "#ff8ac0", b = "#ffd25a", c = "#7fd0ff";
      r(x + o, y + 1, 7 - o, 8, a);
      r(x + 9, y + 1, 7 - o, 8, a);
      r(x + 1 + o, y + 9, 6 - o, 6, c);
      r(x + 9, y + 9, 6 - o, 6, c);
      r(x + 2 + o, y + 3, 3, 3, b);
      r(x + 11 - o, y + 3, 3, 3, b);
      r(x + 3, y + 11, 2, 2, "#fff");
      r(x + 11, y + 11, 2, 2, "#fff");
      r(x + 7, y + 4, 2, 12, "#6a3a8a");
      r(x + 6, y + 2, 4, 4, "#8a52b0");
      r(x + 5, y - 1, 1, 3, "#6a3a8a");
      r(x + 10, y - 1, 1, 3, "#6a3a8a");
      r(x + 4, y - 2, 2, 2, b);
      r(x + 10, y - 2, 2, 2, b);
      r(x + 6, y + 3, 1, 1, "#fff");
      r(x + 9, y + 3, 1, 1, "#fff");
      r(x + 7, y + 5, 2, 1, "#ffd0e4");
    },
    chirp(r, x, y, f) {
      const b = "#4aa8f0", bs = "#2a80c8", w = f % 2;
      r(x + 4, y + 2, 9, 3, b);
      r(x + 3, y + 4, 11, 11, b);
      r(x + 12, y + 5, 2, 9, bs);
      r(x + 5, y + 10, 7, 5, "#eaf6ff");
      r(x + 7, y, 3, 3, b);
      r(x + 9, y - 1, 2, 2, b);
      r(x + 4, y + 5, 4, 4, "#fff");
      r(x + 9, y + 5, 4, 4, "#fff");
      r(x + 5, y + 6, 2, 2, "#1a1028");
      r(x + 10, y + 6, 2, 2, "#1a1028");
      r(x + 3, y + 4, 5, 1, "#c89a3a");
      r(x + 9, y + 4, 5, 1, "#c89a3a");
      r(x + 3, y + 9, 5, 1, "#c89a3a");
      r(x + 9, y + 9, 5, 1, "#c89a3a");
      r(x + 3, y + 5, 1, 4, "#c89a3a");
      r(x + 13, y + 5, 1, 4, "#c89a3a");
      r(x + 8, y + 6, 1, 1, "#c89a3a");
      r(x + 7, y + 9, 3, 2, "#ffb03a");
      r(x + 8, y + 11, 1, 1, "#ffb03a");
      r(x + 1, y + 8 + w * 2, 3, 5, bs);
      r(x + 13, y + 8 + w * 2, 3, 5, bs);
      r(x + 5, y + 15, 2, 2, "#ffb03a");
      r(x + 10, y + 15, 2, 2, "#ffb03a");
    },
    ladybug(r, x, y, f) {
      const b = f % 2;
      r(x + 4, y + 7, 9, 2, "#e8384a");
      r(x + 2, y + 9, 13, 8, "#e8384a");
      r(x + 3, y + 17, 11, 1, "#b82436");
      r(x + 8, y + 7, 1, 11, "#241424");
      r(x + 4, y + 10, 2, 2, "#241424");
      r(x + 11, y + 10, 2, 2, "#241424");
      r(x + 5, y + 14, 2, 2, "#241424");
      r(x + 11, y + 14, 2, 2, "#241424");
      r(x + 3, y + 9, 2, 1, "#ff8a92");
      r(x + 5, y + 2, 7, 6, "#2c1c34");
      r(x + 6, y + 4, 2, 2, "#fff");
      r(x + 10, y + 4, 2, 2, "#fff");
      r(x + 7, y + 7, 3, 1, "#ff9ac0");
      r(x + 6, y, 5, 2, "#ffd25a");
      r(x + 8, y - 2, 1, 2, "#ffd25a");
      r(x + 4, y + 1 - b, 1, 2, "#2c1c34");
      r(x + 12, y + 1 - b, 1, 2, "#2c1c34");
      r(x + 3, y + 18, 3, 2, "#241424");
      r(x + 11, y + 18, 3, 2, "#241424");
      r(x + 15, y + 8 - b, 1, 10, "#c0c6dc");
      r(x + 14, y + 17 - b, 3, 1, "#c89a3a");
    },
    swan(r, x, y, f) {
      const w = "#ffffff", ws = "#d6e4f4", b = f % 2;
      r(x + 1, y + 11, 13, 7, w);
      r(x + 3, y + 18, 10, 1, ws);
      r(x, y + 9, 3, 4, w);
      r(x + 3, y + 10 - b, 8, 5, ws);
      r(x + 4, y + 10 - b, 6, 3, w);
      r(x + 11, y + 4, 3, 9, w);
      r(x + 10, y + 1, 5, 5, w);
      r(x + 15, y + 4, 3, 2, "#ff9a2a");
      r(x + 13, y + 2, 1, 2, "#1a1028");
      r(x + 12, y + 5, 1, 1, "#ff9ac0");
      r(x + 10, y - 1, 4, 2, "#ff8ac0");
      r(x + 11, y - 2, 2, 1, "#ffd25a");
      r(x - 1, y + 19, 6, 1, "#8fd8ff");
      r(x + 9, y + 19, 7, 1, "#8fd8ff");
    },
    unicorn(r, x, y, f) {
      const w = "#ffffff", ws = "#dccdf2", b = f % 2;
      r(x + 1, y + 9, 11, 7, w);
      r(x + 2, y + 15, 10, 1, ws);
      r(x + 9, y + 4, 4, 8, w);
      r(x + 9, y + 2, 7, 6, w);
      r(x + 14, y + 5, 3, 4, w);
      r(x + 14, y + 8, 3, 1, ws);
      r(x + 12, y - 4, 2, 6, "#ffd25a");
      r(x + 13, y - 6, 1, 2, "#ffd25a");
      r(x + 9, y, 2, 3, w);
      r(x + 12, y + 4, 2, 2, "#3a2a6a");
      r(x + 12, y + 4, 1, 1, "#fff");
      r(x + 14, y + 7, 1, 1, "#ff9ac0");
      r(x + 7, y + 2, 3, 3, "#ff8ac0");
      r(x + 6, y + 5, 3, 3, "#ffd25a");
      r(x + 6, y + 8, 3, 3, "#6fd8b8");
      r(x, y + 9 + b, 2, 3, "#ff8ac0");
      r(x - 1, y + 12 + b, 2, 3, "#b992ff");
      r(x, y + 15 + b, 2, 2, "#7fd0ff");
      r(x + 2, y + 16, 2, 4, w);
      r(x + 5, y + 16, 2, 4 - b, ws);
      r(x + 8, y + 16, 2, 4 - b, ws);
      r(x + 10, y + 16, 2, 4, w);
      r(x + 2, y + 20, 2, 1, "#ffd25a");
      r(x + 10, y + 20, 2, 1, "#ffd25a");
    },
    twinkle(r, x, y, f) {
      const a = "#8fe6ff", b = "#4ab8e8", c = "#e8fbff";
      r(x + 7, y, 2, 2, a);
      r(x + 5, y + 2, 6, 2, a);
      r(x + 3, y + 4, 10, 2, a);
      r(x + 2, y + 6, 12, 4, a);
      r(x + 3, y + 10, 10, 3, b);
      r(x + 5, y + 13, 6, 2, b);
      r(x + 7, y + 15, 2, 2, b);
      r(x + 4, y + 4, 2, 2, c);
      r(x + 6, y + 2, 2, 2, c);
      r(x + 5, y + 7, 2, 3, "#1a2a4a");
      r(x + 9, y + 7, 2, 3, "#1a2a4a");
      r(x + 5, y + 7, 1, 1, "#fff");
      r(x + 9, y + 7, 1, 1, "#fff");
      r(x + 4, y + 10, 2, 1, "#ff9ac0");
      r(x + 10, y + 10, 2, 1, "#ff9ac0");
      r(x + 7, y + 11, 2, 1, "#1a2a4a");
      const w = f % 2 ? 0 : 2;
      r(x - 1, y + 5 + w, 3, 4, "#ffd0ec");
      r(x + 14, y + 5 + w, 3, 4, "#ffd0ec");
      if (f % 4 < 2) {
        r(x, y + 1, 1, 3, "#fff");
        r(x - 1, y + 2, 3, 1, "#fff");
      } else {
        r(x + 15, y + 13, 1, 3, "#fff");
        r(x + 14, y + 14, 3, 1, "#fff");
      }
    },
    sunbeam(r, x, y, f, crown) {
      const b = f % 2;
      r(x + 3, y + 2, 14, 12, "#ffc83d");
      r(x + 2, y + 8, 3, 10, "#ffc83d");
      r(x + 15, y + 8, 3, 10, "#e8a81e");
      r(x + 5, y + 3, 10, 9, "#ffd9bd");
      r(x + 5, y + 2, 10, 2, "#ffc83d");
      r(x + 6, y + 6, 3, 2, "#3a2a5a");
      r(x + 11, y + 6, 3, 2, "#3a2a5a");
      r(x + 6, y + 6, 1, 1, "#fff");
      r(x + 11, y + 6, 1, 1, "#fff");
      r(x + 5, y + 9, 2, 1, "#ff8fa8");
      r(x + 13, y + 9, 2, 1, "#ff8fa8");
      r(x + 8, y + 10, 4, 1, "#c0455a");
      r(x + 7, y + 12, 6, 4, "#ff9a5a");
      r(x + 5, y + 15, 10, 4, "#ffb46a");
      r(x + 3, y + 18, 14, 5, "#ffcf80");
      r(x + 3, y + 22, 14, 1, "#fff");
      r(x + 9, y + 13, 2, 2, "#fff");
      r(x + 5, y + 12 + b, 2, 5, "#ffd9bd");
      r(x + 13, y + 12 - b, 2, 5, "#ffd9bd");
      r(x + 9, y + 18, 2, 4, "#ff8ac0");
      r(x + 8, y + 19, 4, 2, "#ff8ac0");
      if (crown) {
        r(x + 5, y - 1, 10, 3, "#ffe14a");
        r(x + 5, y - 4, 2, 3, "#ffe14a");
        r(x + 9, y - 5, 2, 4, "#ffe14a");
        r(x + 13, y - 4, 2, 3, "#ffe14a");
        r(x + 9, y, 2, 2, "#e0366f");
      }
    }
  };
  var SUN_WIDE = { sunbeam: 20 };

  // ../js/sprites.js
  var CP = {
    vp: { s: "#f2e0e6", ss: "#d6bfcb", h: "#2a1638", hh: "#5a3a7a", o: "#b0183a", os: "#7a0f28", i: "#c8213a" },
    wi: { s: "#f6d2b4", ss: "#dcb294", h: "#e0662a", hh: "#ff9a4a", o: "#1f5f63", os: "#164447", i: "#4fb85a" },
    co: { s: "#e4dff0", ss: "#c6bfd8", h: "#14101c", hh: "#3a3450", o: "#e8e4ee", os: "#bfb8cc", i: "#c8213a" },
    fr: { s: "#8ccf7e", ss: "#6aaa5e", h: "#14121a", hh: "#2e2c38", o: "#5e4330", os: "#46301f", i: "#e0a030" },
    wa: { s: "#f2cfae", ss: "#d6ae8c", h: "#d8d8e8", hh: "#ffffff", o: "#233b8a", os: "#182a63", i: "#4a8ae0" }
  };
  var HEROES = ["vp", "wi", "gh", "co", "fr", "wa"];
  var HERO_NAMES = { vp: "Vampire Princess", wi: "Little Witch", gh: "Ghost Girl", co: "Little Count", fr: "Frankie", wa: "Boy Warlock", ...SUN_NAMES };
  function ghost(r, x, y, f, pose = {}) {
    y += f % 2;
    const g = "#eef2ff", gs = "#c9d2f2";
    r(x + 5, y, 8, 1, g);
    r(x + 3, y + 1, 12, 1, g);
    r(x + 2, y + 2, 14, 4, g);
    r(x + 1, y + 6, 16, 16, g);
    r(x + 14, y + 5, 3, 17, gs);
    for (let i = 0; i < 16; i += 4) r(x + 1 + i, y + 22, 2, 2, i > 11 ? gs : g);
    if (pose.up) {
      r(x - 1, y + 3, 2, 6, g);
      r(x + 17, y + 3, 2, 6, gs);
      r(x - 2, y + 9, 2, 2, g);
      r(x + 18, y + 9, 2, 2, gs);
    } else {
      r(x - 1, y + 12, 2, 3, g);
      r(x + 17, y + 12, 2, 3, gs);
    }
    r(x + 4, y + 7, 3, 4, "#1a1028");
    r(x + 11, y + 7, 3, 4, "#1a1028");
    r(x + 4, y + 7, 1, 1, "#fff");
    r(x + 11, y + 7, 1, 1, "#fff");
    r(x + 3, y + 11, 2, 1, "#f08aa8");
    r(x + 13, y + 11, 2, 1, "#f08aa8");
    r(x + 8, y + 12, 2, 2, "#4a2a5a");
    r(x + 3, y - 1, 4, 3, "#d04a8a");
    r(x + 7, y, 2, 2, "#a02a6a");
    r(x + 9, y - 1, 4, 3, "#d04a8a");
  }
  function chibi(r, x, y, t, f = 0, pose = {}) {
    if (t === "gh") return ghost(r, x, y + 2, f, pose);
    if (SUN_HEROES.includes(t)) return sunChibi(r, x, y, t, f, pose);
    const ls = pose.ls || 0, rs = pose.rs || 0, ll = pose.ll || 0, rl = pose.rl || 0, al = pose.al || 0, ar = pose.ar || 0;
    const p = CP[t];
    if (t === "co") {
      r(x - 2, y + 13, 22, 15, "#14101c");
      r(x - 1, y + 14, 20, 12, "#8a0f24");
    }
    if (t === "vp") {
      r(x, y + 3, 2, 16, p.h);
      r(x + 16, y + 3, 2, 16, p.h);
    }
    if (t === "wi") {
      r(x - 1, y + 8, 2, 10, p.h);
      r(x + 17, y + 8, 2, 10, p.h);
      r(x - 1, y + 18, 2, 1, "#8fd14f");
      r(x + 17, y + 18, 2, 1, "#8fd14f");
    }
    for (let i = 0; i < 4; i++) {
      const c = t === "wi" ? i % 2 ? "#1a1424" : "#7a3fa0" : "#2a2238";
      r(x + 6 + ls, y + 21 + i - ll, 2, 1, c);
      r(x + 10 + rs, y + 21 + i - rl, 2, 1, c);
    }
    r(x + 5 + ls, y + 25 - ll, 4, 2, "#1a1220");
    r(x + 10 + rs, y + 25 - rl, 4, 2, "#1a1220");
    r(x + 5, y + 14, 8, 7, p.o);
    r(x + 11, y + 14, 2, 7, p.os);
    if (!pose.up) {
      r(x + 3, y + 15 + al, 2, 5, p.o);
      r(x + 13, y + 15 + ar, 2, 5, p.os);
      r(x + 3, y + 20 + al, 2, 1, p.s);
      r(x + 13, y + 20 + ar, 2, 1, p.s);
    }
    if (t === "vp" || t === "wi") {
      r(x + 3, y + 18, 12, 3, p.o);
      r(x + 2, y + 21, 14, 3, p.o);
      r(x + 12, y + 18, 3, 6, p.os);
      r(x + 2, y + 23, 14, 1, t === "vp" ? "#e8c25a" : "#8fd14f");
    }
    if (t === "vp") {
      r(x + 2, y + 12, 3, 4, "#3a1d52");
      r(x + 13, y + 12, 3, 4, "#3a1d52");
      r(x + 7, y + 15, 4, 1, "#e8c25a");
    }
    if (t === "wi") {
      r(x + 5, y + 14, 8, 1, "#8fd14f");
      r(x + 8, y + 16, 2, 2, "#e8c25a");
    }
    if (t === "co") {
      r(x + 5, y + 14, 2, 7, "#14101c");
      r(x + 11, y + 14, 2, 7, "#14101c");
      r(x + 8, y + 14, 2, 1, "#c8213a");
      r(x + 8, y + 17, 2, 2, "#e8c25a");
      r(x, y + 8, 3, 6, "#14101c");
      r(x + 15, y + 8, 3, 6, "#14101c");
    }
    if (t === "fr") {
      r(x + 6, y + 16, 2, 2, "#4a7fc4");
      r(x + 10, y + 15, 1, 4, "#2e2018");
    }
    if (t === "wa") {
      r(x + 4, y + 14, 10, 11, p.o);
      r(x + 11, y + 14, 3, 11, p.os);
      r(x + 8, y + 14, 2, 11, "#e8c25a");
      r(x + 5, y + 18, 1, 1, "#ffe14a");
      r(x + 12, y + 21, 1, 1, "#ffe14a");
      r(x + 17, y + 4, 1, 23, "#6e4426");
      r(x + 16, y + 1, 3, 3, "#7fe0ff");
      r(x + 16, y + 1, 1, 1, "#fff");
    }
    if (pose.up) {
      r(x - 1, y + 14, 5, 2, p.o);
      r(x - 2, y + 5, 2, 11, p.o);
      r(x - 2, y + 3, 2, 2, p.s);
      r(x + 14, y + 14, 5, 2, p.os);
      r(x + 18, y + 5, 2, 11, p.os);
      r(x + 18, y + 3, 2, 2, p.s);
    }
    r(x + 4, y, 10, 1, p.s);
    r(x + 2, y + 1, 14, 1, p.s);
    r(x + 1, y + 2, 16, 10, p.s);
    r(x + 2, y + 12, 14, 1, p.s);
    r(x + 4, y + 13, 10, 1, p.ss);
    r(x + 15, y + 3, 2, 9, p.ss);
    r(x + 3, y - 1, 12, 1, p.h);
    r(x + 1, y, 16, 4, p.h);
    r(x + 4, y, 4, 1, p.hh);
    r(x + 9, y + 1, 3, 1, p.hh);
    if (t === "co") {
      r(x + 1, y + 4, 2, 4, p.h);
      r(x + 15, y + 4, 2, 4, p.h);
      r(x + 8, y + 4, 2, 2, p.h);
    } else if (t === "fr") {
      r(x + 1, y - 3, 16, 7, p.h);
      r(x + 2, y + 4, 2, 1, p.h);
      r(x + 7, y + 4, 2, 1, p.h);
      r(x + 12, y + 4, 2, 1, p.h);
      r(x - 1, y + 8, 2, 3, "#9aa3ad");
      r(x + 17, y + 8, 2, 3, "#9aa3ad");
      r(x + 11, y + 5, 4, 1, "#3e6e36");
    } else {
      r(x + 1, y + 4, 3, 2, p.h);
      r(x + 6, y + 4, 2, 1, p.h);
      r(x + 10, y + 4, 3, 1, p.h);
      r(x + 15, y + 4, 2, 3, p.h);
    }
    r(x + 4, y + 6, 3, 4, "#1a1028");
    r(x + 11, y + 6, 3, 4, "#1a1028");
    r(x + 4, y + 8, 3, 2, p.i);
    r(x + 11, y + 8, 3, 2, p.i);
    r(x + 4, y + 6, 1, 1, "#fff");
    r(x + 11, y + 6, 1, 1, "#fff");
    const bl = t === "fr" ? "#6aaa5e" : "#f08aa8";
    r(x + 2, y + 10, 2, 1, bl);
    r(x + 14, y + 10, 2, 1, bl);
    r(x + 8, y + 11, 2, 1, "#6a2236");
    if (t === "vp" || t === "co") r(x + 9, y + 12, 1, 1, "#fff");
    if (t === "vp") {
      r(x + 6, y - 3, 6, 2, "#d8dde8");
      r(x + 6, y - 4, 1, 1, "#d8dde8");
      r(x + 8, y - 5, 2, 2, "#d8dde8");
      r(x + 11, y - 4, 1, 1, "#d8dde8");
      r(x + 8, y - 3, 2, 1, "#c8213a");
    }
    if (t === "wi" || t === "wa") {
      const hc = t === "wi" ? "#3a2457" : "#1f3a8a", hs = t === "wi" ? "#2a1a3a" : "#152a63";
      r(x - 2, y + 1, 22, 2, hs);
      r(x + 3, y - 4, 12, 5, hc);
      r(x + 5, y - 8, 9, 4, hc);
      r(x + 8, y - 11, 6, 3, hc);
      r(x + 11, y - 13, 4, 2, hc);
      r(x + 14, y - 14, 3, 1, hc);
      r(x + 16, y - 13, 2, 2, hc);
      r(x + 12, y - 4, 3, 5, hs);
      if (t === "wi") {
        r(x + 3, y - 1, 12, 1, "#8fd14f");
        r(x + 8, y - 1, 2, 1, "#e8c25a");
      } else {
        r(x + 7, y - 6, 2, 2, "#ffe14a");
        r(x + 6, y - 5, 1, 1, "#ffe14a");
      }
    }
  }
  function bat(r, x, y, f) {
    r(x + 5, y + 2, 6, 5, "#4a2a7a");
    r(x + 5, y, 1, 2, "#4a2a7a");
    r(x + 10, y, 1, 2, "#4a2a7a");
    const wy = f % 2 ? y : y + 3;
    r(x, wy, 5, 2, "#6a3fb0");
    r(x + 11, wy, 5, 2, "#6a3fb0");
    r(x + 1, wy + 2, 3, 1, "#6a3fb0");
    r(x + 12, wy + 2, 3, 1, "#6a3fb0");
    r(x + 6, y + 3, 1, 1, "#ffe14a");
    r(x + 9, y + 3, 1, 1, "#ffe14a");
    r(x + 7, y + 5, 2, 1, "#ff9ac0");
  }
  var WALK = [{}, { ls: -1, rs: 1, rl: 1, al: 1, ar: -1 }, { bob: -1 }, { ls: 1, rs: -1, ll: 1, al: -1, ar: 1 }];
  function poseOf(kind, frame) {
    if (kind === "walk") return WALK[frame % 4];
    if (kind === "climb") return frame % 2 ? { up: 1, bob: -1, ll: 2 } : { up: 1, bob: 0, rl: 2 };
    if (kind === "cheer") return frame % 2 ? { up: 1, bob: -4 } : { up: 1, bob: -1 };
    return frame % 2 ? { bob: 1 } : {};
  }
  var OX = 7;
  var OY = 19;
  var BW = 34;
  var BH = 52;
  var HD_WALK = [1, 0, 2, 0];
  function hdHeroFrame(kind, frame, pose) {
    if (kind === "walk") return HD_WALK[frame % 4];
    if (kind === "climb") return 1 + frame % 2;
    if (kind === "cheer" || pose && pose.up) return 3;
    return 0;
  }
  function drawHDHero(K2, x, y, t, f) {
    const a = charArt("h_" + t);
    if (!a) return false;
    drawCharFrame(K2, a, f, x + 9, y);
    return true;
  }
  function drawChibi(K2, x, y, t, frame = 0, pose = {}, key = "", hdf) {
    if (drawHDHero(K2, x, y, t, hdf != null ? hdf : hdHeroFrame("idle", frame, pose))) return;
    const oc = SUN_HEROES.includes(t) ? "#4a2a4a" : void 0, f = frame % 4;
    const c = sprite("h|" + t + "|" + f + "|" + key + "|" + JSON.stringify(pose), BW, BH, (C3) => spr(C3, (rr) => chibi(rr, OX, OY, t, f, pose), oc));
    K2.drawImage(c, x - OX, y - OY, BW, BH);
  }
  function drawHero(K2, cx, top, t, kind, frame, flip) {
    const pose = poseOf(kind, frame);
    K2.save();
    if (flip) {
      K2.translate(cx * 2, 0);
      K2.scale(-1, 1);
    }
    drawChibi(K2, cx - 9, top + (pose.bob || 0), t, frame, pose, "", hdHeroFrame(kind, frame, pose));
    K2.restore();
  }
  function drawBatBig(K2, cx, y, f) {
    const c = sprite("bat|" + f % 2, 22, 14, (C3) => spr(C3, (rr) => bat(rr, 3, 3, f % 2)), 2);
    K2.drawImage(c, cx - 22, y - 6, 44, 28);
  }
  var MON = {
    worm(r, x, y, f) {
      const g = "#6ac04a", gs = "#4a9a34", b = f % 2 ? 1 : 0;
      r(x + 2, y + 14, 12, 3, g);
      r(x + 1, y + 11, 4, 4, g);
      r(x + 11, y + 11, 4, 4, g);
      r(x + 11, y + 6 + b, 4, 6, g);
      r(x + 8, y + 3 + b, 7, 6, g);
      r(x + 7, y + 1 + b, 7, 3, g);
      r(x + 2, y + 16, 12, 1, gs);
      r(x + 12, y + 8 + b, 2, 4, gs);
      r(x + 8, y + 4 + b, 3, 3, "#fff");
      r(x + 12, y + 4 + b, 3, 3, "#fff");
      r(x + 9, y + 5 + b, 1, 1, "#1a1028");
      r(x + 13, y + 5 + b, 1, 1, "#1a1028");
      r(x + 7, y + 3 + b, 9, 1, "#c89a3a");
      r(x + 11, y + 5 + b, 1, 1, "#c89a3a");
      r(x + 10, y + 8 + b, 3, 1, "#a02a4a");
      r(x + 3, y + 12, 1, 1, gs);
      r(x + 7, y + 12, 1, 1, gs);
    },
    knight(r, x, y, f) {
      const b = f % 2;
      r(x + 5, y + 1, 6, 2, "#c8213a");
      r(x + 4, y + 3, 8, 6, "#b8bed8");
      r(x + 10, y + 3, 2, 6, "#989ebc");
      r(x + 5, y + 5, 6, 2, "#1a1a24");
      r(x + 7, y + 5, 1, 2, "#ffe14a");
      r(x + 10, y + 5, 1, 1, "#ffe14a");
      r(x + 3, y + 9, 10, 7, "#a8aec8");
      r(x + 10, y + 9, 3, 7, "#8a90ac");
      r(x + 7, y + 10, 2, 4, "#c89a3a");
      r(x + 1, y + 10 + b, 3, 5, "#8a8fa8");
      r(x + 13, y + 10 - b, 3, 5, "#8a8fa8");
      r(x + 4, y + 16, 3, 4, "#8a8fa8");
      r(x + 9, y + 16, 3, 4, "#6a6f88");
      r(x + 15, y + 5 - b, 1, 14, "#6e4426");
      r(x + 14, y + 3 - b, 3, 3, "#c0c6dc");
    },
    gargoyle(r, x, y, f) {
      const g = "#8a8fa0", gs = "#666b80", w = f % 2 ? 0 : 2;
      r(x + 5, y + 7, 7, 8, g);
      r(x + 10, y + 7, 2, 8, gs);
      r(x + 4, y + 2, 9, 6, g);
      r(x + 11, y + 2, 2, 6, gs);
      r(x + 4, y, 2, 3, gs);
      r(x + 11, y, 2, 3, gs);
      r(x + 5, y + 4, 2, 2, "#ffe14a");
      r(x + 10, y + 4, 2, 2, "#ffe14a");
      r(x + 7, y + 6, 3, 2, "#4a4a5a");
      r(x + 7, y + 7, 1, 1, "#fff");
      r(x + 9, y + 7, 1, 1, "#fff");
      r(x, y + 5 + w, 5, 6, "#6a6f88");
      r(x + 12, y + 5 + w, 5, 6, "#6a6f88");
      r(x + 1, y + 11 + w, 3, 2, "#6a6f88");
      r(x + 13, y + 11 + w, 3, 2, "#6a6f88");
      r(x + 4, y + 15, 4, 3, g);
      r(x + 9, y + 15, 4, 3, gs);
      r(x + 12, y + 12, 4, 1, g);
      r(x + 15, y + 11, 1, 2, g);
    },
    owl(r, x, y, f) {
      const b = "#8a5a34", bs = "#6a4222", e = f % 4 === 3;
      r(x + 4, y + 1, 8, 2, b);
      r(x + 3, y + 3, 10, 12, b);
      r(x + 11, y + 3, 2, 12, bs);
      r(x + 4, y, 2, 2, bs);
      r(x + 10, y, 2, 2, bs);
      r(x + 4, y + 4, 4, 4, "#fff3b0");
      r(x + 9, y + 4, 4, 4, "#fff3b0");
      if (!e) {
        r(x + 5, y + 5, 2, 2, "#1a1028");
        r(x + 10, y + 5, 2, 2, "#1a1028");
      } else {
        r(x + 4, y + 6, 4, 1, "#1a1028");
        r(x + 9, y + 6, 4, 1, "#1a1028");
      }
      r(x + 7, y + 7, 3, 2, "#ffb347");
      r(x + 5, y + 10, 7, 4, "#d8b890");
      r(x + 7, y + 11, 3, 1, "#c89a3a");
      r(x + 1, y + 6 + f % 2, 3, 7, bs);
      r(x + 13, y + 6 + f % 2, 3, 7, bs);
      r(x + 4, y + 15, 3, 2, "#ffb347");
      r(x + 9, y + 15, 3, 2, "#ffb347");
    },
    skeleton(r, x, y, f) {
      const w = "#ece8dc", ws = "#bdb8a8", b = f % 2;
      r(x + 4, y, 8, 7, w);
      r(x + 10, y + 1, 2, 6, ws);
      r(x + 5, y + 3, 2, 2, "#1a1028");
      r(x + 9, y + 3, 2, 2, "#1a1028");
      r(x + 7, y + 5, 2, 1, "#1a1028");
      r(x + 5, y + 6, 6, 1, ws);
      r(x + 6, y + 7, 4, 1, w);
      r(x + 4, y + 8, 8, 1, w);
      r(x + 4, y + 10, 8, 1, w);
      r(x + 4, y + 12, 8, 1, w);
      r(x + 7, y + 8, 2, 6, ws);
      r(x + 2, y + 8 + b, 2, 6, w);
      r(x + 12, y + 8 - b, 2, 6, w);
      r(x + 5, y + 14, 2, 5, w);
      r(x + 9, y + 14, 2, 5, ws);
      r(x + 4, y + 19, 4, 1, w);
      r(x + 8, y + 19, 4, 1, ws);
    },
    dracula(r, x, y, f, shades) {
      const b = f % 2;
      r(x + 1, y + 9, 18, 13, "#2a1638");
      r(x + 0, y + 14, 2, 8, "#2a1638");
      r(x + 18, y + 14, 2, 8, "#2a1638");
      r(x + 3, y + 9, 14, 13, "#5a1430");
      r(x + 7, y + 9, 6, 3, "#f4f0ff");
      r(x + 9, y + 13, 2, 2, "#c89a3a");
      r(x + 5, y + 1, 10, 9, "#d8d4e4");
      r(x + 13, y + 2, 2, 7, "#b0acc4");
      r(x + 4, y, 12, 3, "#d8d8e8");
      r(x + 8, y + 2, 4, 1, "#d8d8e8");
      r(x + 5, y + 1, 3, 3, "#e8e8f4");
      r(x + 9, y + 3, 2, 1, "#8a8aa0");
      r(x + 9, y + 7, 2, 1, "#b0acc4");
      if (shades) {
        r(x + 5, y + 4, 4, 3, "#14101c");
        r(x + 11, y + 4, 4, 3, "#14101c");
        r(x + 9, y + 4, 2, 1, "#c89a3a");
        r(x + 5, y + 4, 2, 1, "#7a7aa8");
        r(x + 11, y + 4, 2, 1, "#7a7aa8");
      } else {
        r(x + 6, y + 5, 3, 2, "#fff");
        r(x + 11, y + 5, 3, 2, "#fff");
        r(x + 7, y + 5, 1, 2, "#c8213a");
        r(x + 12, y + 5, 1, 2, "#c8213a");
        r(x + 6, y + 4, 3, 1, "#8a8aa0");
        r(x + 11, y + 4, 3, 1, "#8a8aa0");
      }
      r(x + 8, y + 8, 4, 1, "#7a1430");
      r(x + 8, y + 9, 1, 1, "#fff");
      r(x + 11, y + 9, 1, 1, "#fff");
      r(x + 3, y + 22 + b, 5, 2, "#14101c");
      r(x + 12, y + 22 + b, 5, 2, "#14101c");
    }
  };
  function drawHDMon(K2, type, cx, y, f, opt) {
    const a = charArt("m_" + type);
    if (!a) return false;
    const fr = opt.shades && a.meta.n > 2 ? 2 : f % 2;
    drawCharFrame(K2, a, fr, cx, y, opt.flip ? cx : null);
    return true;
  }
  function drawMon(K2, type, cx, y, f, opt = {}) {
    if (drawHDMon(K2, type, cx, y, f, opt)) return;
    if (type === "bat") return drawBatBig(K2, cx, y, f);
    const fn = MON[type] || SUN_MON[type];
    if (!fn) return;
    const wide = type === "dracula" ? 20 : SUN_WIDE[type] || 16, bw = wide + 12, bh = 52, ox = 6, oy = 16;
    const g = f % 4, c = sprite("m|" + type + "|" + g + "|" + (opt.shades ? 1 : 0), bw, bh, (C3) => spr(C3, (rr) => fn(rr, ox, oy, g, opt.shades), SUN_MON[type] ? "#4a2a4a" : "#0c0712"), 2);
    K2.save();
    K2.translate(cx - wide, y);
    if (opt.flip) {
      K2.translate(wide * 2, 0);
      K2.scale(-1, 1);
    }
    K2.drawImage(c, -ox * 2, -oy * 2, bw * 2, bh * 2);
    K2.restore();
  }

  // ../js/hd-critters.js
  var ell = (K2, x, y, rx, ry, c, a = 0) => {
    K2.fillStyle = c;
    K2.beginPath();
    K2.ellipse(x, y, rx, ry, a, 0, 7);
    K2.fill();
  };
  var line = (K2, x0, y0, x1, y1, c, w) => {
    K2.strokeStyle = c;
    K2.lineWidth = w;
    K2.lineCap = "round";
    K2.beginPath();
    K2.moveTo(x0, y0);
    K2.lineTo(x1, y1);
    K2.stroke();
  };
  function hdButterfly(K2, x, y, c, flap) {
    const s = flap ? 0.45 : 1;
    K2.save();
    K2.translate(x, y);
    [-1, 1].forEach((d) => {
      K2.save();
      K2.scale(d * s, 1);
      ell(K2, 2.2, -1.4, 2.4, 1.9, c, -0.5);
      ell(K2, 1.8, 1.4, 1.6, 1.2, c, 0.5);
      ell(K2, 2.4, -1.6, 0.8, 0.6, "rgba(255,255,255,0.55)");
      K2.restore();
    });
    ell(K2, 0, 0, 0.55, 2.6, "#4a2350");
    line(K2, 0, -2.4, -1, -3.8, "#4a2350", 0.35);
    line(K2, 0, -2.4, 1, -3.8, "#4a2350", 0.35);
    K2.restore();
  }
  function hdBird(K2, x, y, flap) {
    ell(K2, x, y + 1.5, 3.8, 2.2, "#4aa8f0");
    ell(K2, x + 3.4, y - 0.2, 1.9, 1.8, "#4aa8f0");
    ell(K2, x + 0.2, y + 2.4, 2.4, 1, "#bfe2ff");
    K2.fillStyle = "#ffb03a";
    K2.beginPath();
    K2.moveTo(x + 5, y - 0.6);
    K2.lineTo(x + 6.8, y);
    K2.lineTo(x + 5, y + 0.5);
    K2.fill();
    ell(K2, x + 3.9, y - 0.5, 0.45, 0.45, "#1a1028");
    ell(K2, x - 3.6, y + 1.2, 1.6, 0.7, "#2a80c8", 0.3);
    ell(K2, x - 0.6, flap ? y - 1.2 : y + 2.6, 2.4, 1.2, "#2a80c8", flap ? -0.6 : 0.4);
  }
  function hdBee(K2, x, y, flap) {
    ell(K2, x - 1, y - (flap ? 2 : 2.6), 1.6, 1.1, "rgba(255,255,255,0.85)", -0.5);
    ell(K2, x + 1.2, y - (flap ? 2.6 : 2), 1.6, 1.1, "rgba(255,255,255,0.85)", 0.5);
    ell(K2, x + 0.5, y + 1.6, 2.8, 2, "#ffd25a");
    K2.save();
    K2.beginPath();
    K2.ellipse(x + 0.5, y + 1.6, 2.8, 2, 0, 0, 7);
    K2.clip();
    K2.fillStyle = "#3a2a2a";
    K2.fillRect(x - 0.8, y - 1, 0.9, 6);
    K2.fillRect(x + 1.2, y - 1, 0.9, 6);
    K2.restore();
  }
  function hdSwing(K2, mx, my, sw) {
    line(K2, mx - 7 + sw * 0.6, my - 6, mx - 7 + sw, my + 9, "#3f9a4a", 0.8);
    line(K2, mx + 7 + sw * 0.6, my - 6, mx + 7 + sw, my + 9, "#3f9a4a", 0.8);
    K2.fillStyle = "#c8884a";
    K2.beginPath();
    K2.roundRect ? K2.roundRect(mx - 9 + sw, my + 8, 18, 4, 1.5) : K2.rect(mx - 9 + sw, my + 8, 18, 4);
    K2.fill();
    K2.fillStyle = "rgba(255,255,255,0.25)";
    K2.fillRect(mx - 8 + sw, my + 8.5, 16, 0.8);
    [0, 1.3, 2.6, 3.9, 5.2].forEach((a) => ell(K2, mx + sw + Math.cos(a) * 1.4, my + 11.5 + Math.sin(a) * 1.4, 1, 1, "#ff7fb0"));
    ell(K2, mx + sw, my + 11.5, 0.8, 0.8, "#ffd25a");
  }
  function hdSpider(K2, x, len, odd) {
    line(K2, x, 0, x, len, "rgba(220,220,245,0.4)", 0.4);
    [-1, 1].forEach((s) => {
      [0, 1, 2].forEach((j) => {
        const y = len + 1 + j;
        line(K2, x + s * 1.5, y, x + s * 4, y - 1.5 + j * 1.5 + (odd ? 0.5 : 0), "#0c0712", 0.5);
      });
    });
    ell(K2, x, len + 2.2, 2.6, 2.2, "#0c0712");
    ell(K2, x - 0.9, len + 2.6, 0.45, 0.45, "#ff6a8a");
    ell(K2, x + 0.9, len + 2.6, 0.45, 0.45, "#ff6a8a");
  }
  function hdBat(K2, x, y, up2) {
    ell(K2, x + 1.5, y + 1, 1.8, 1.3, "#0c0a1c");
    K2.fillStyle = "#0c0a1c";
    [-1, 1].forEach((s) => {
      K2.beginPath();
      K2.moveTo(x + 1.5, y + 0.6);
      K2.quadraticCurveTo(x + 1.5 + s * 3, y + (up2 ? -2.5 : 0.5), x + 1.5 + s * 6, y + (up2 ? -1.5 : 1.5));
      K2.quadraticCurveTo(x + 1.5 + s * 3.5, y + 1.2, x + 1.5, y + 1.8);
      K2.fill();
    });
  }
  function hdDrip(K2, x, y) {
    ell(K2, x + 0.5, y + 1.5, 0.6, 1.3, "#8fd8ff");
  }
  function hdSplash(K2, x) {
    ell(K2, x + 0.5, 253.5, 3.5, 0.6, "rgba(143,216,255,0.6)");
  }
  function hdSpark(K2, x, y, sun) {
    const c = sun ? "#ffffff" : "#fff3b0", s = sun ? 2.6 : 1.6;
    K2.fillStyle = c;
    K2.beginPath();
    K2.moveTo(x, y - s);
    K2.quadraticCurveTo(x, y, x + s, y);
    K2.quadraticCurveTo(x, y, x, y + s);
    K2.quadraticCurveTo(x, y, x - s, y);
    K2.quadraticCurveTo(x, y, x, y - s);
    K2.fill();
    if (sun) ell(K2, x, y, 0.6, 0.6, "#f0a400");
  }
  function hdTwinkle(K2, x, y, a, c) {
    K2.globalAlpha = a;
    K2.fillStyle = c;
    K2.beginPath();
    K2.moveTo(x, y - 4.5);
    K2.quadraticCurveTo(x, y, x + 4.5, y);
    K2.quadraticCurveTo(x, y, x, y + 4.5);
    K2.quadraticCurveTo(x, y, x - 4.5, y);
    K2.quadraticCurveTo(x, y, x, y - 4.5);
    K2.fill();
    K2.globalAlpha = 1;
  }
  function hdExitDoor(K2, x, y, w, h, t, sun) {
    const arc = (ox, oy, ww, hh) => {
      K2.beginPath();
      K2.moveTo(ox, oy + hh);
      K2.lineTo(ox, oy + ww / 2);
      K2.arc(ox + ww / 2, oy + ww / 2, ww / 2, Math.PI, 0);
      K2.lineTo(ox + ww, oy + hh);
      K2.closePath();
    };
    const g = K2.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, "#fff8d8");
    g.addColorStop(1, "#ffd98a");
    arc(x + 2, y + 2, w - 4, h - 4);
    K2.fillStyle = g;
    K2.fill();
    K2.lineWidth = 2;
    K2.strokeStyle = sun ? "#ffffff" : "#2a2048";
    arc(x + 1, y + 1, w - 2, h - 2);
    K2.stroke();
    ell(K2, x + w / 2, y + 34 + Math.sin(t / 16) * 1.5, 2.2, 2.2, "#ffffff");
    ell(K2, x + 7, y + 18, 0.6, 0.6, "#ffffff");
    ell(K2, x + w - 8, y + 42, 0.6, 0.6, "#ffffff");
  }
  function hdArrow(K2, mid, by, c) {
    K2.fillStyle = c;
    K2.beginPath();
    K2.moveTo(mid - 5, by);
    K2.lineTo(mid + 5, by);
    K2.lineTo(mid + 5, by + 2);
    K2.lineTo(mid + 2, by + 2);
    K2.lineTo(mid + 2, by + 4);
    K2.lineTo(mid + 4.5, by + 4);
    K2.lineTo(mid, by + 10);
    K2.lineTo(mid - 4.5, by + 4);
    K2.lineTo(mid - 2, by + 4);
    K2.lineTo(mid - 2, by + 2);
    K2.lineTo(mid - 5, by + 2);
    K2.closePath();
    K2.lineJoin = "round";
    K2.strokeStyle = "rgba(0,0,0,0.25)";
    K2.lineWidth = 0.6;
    K2.fill();
    K2.stroke();
  }
  function hdVine(K2, x, top, bottom) {
    K2.strokeStyle = "#3fa864";
    K2.lineWidth = 2.4;
    K2.lineCap = "round";
    K2.beginPath();
    K2.moveTo(x, bottom);
    for (let y = bottom; y > top; y -= 4) K2.lineTo(x + Math.sin(y / 9) * 1.2, Math.max(top, y - 4));
    K2.stroke();
    for (let y = bottom - 6; y > top; y -= 10) {
      ell(K2, x - 3.5, y, 3, 1.5, "#5fd08a", -0.5);
      ell(K2, x + 3.5, y - 4, 3, 1.5, "#5fd08a", 0.5);
    }
  }
  function hdHeart(K2, x, y, c) {
    K2.fillStyle = c;
    K2.beginPath();
    K2.moveTo(x, y + 3.2);
    K2.bezierCurveTo(x - 4, y + 0.5, x - 2.6, y - 2.6, x, y - 0.6);
    K2.bezierCurveTo(x + 2.6, y - 2.6, x + 4, y + 0.5, x, y + 3.2);
    K2.fill();
  }
  function hdGear(K2, x, y, rad, ang) {
    const n = rad >= 10 ? 10 : 8, ri = rad + 0.5, ro = rad + Math.min(5, rad * 0.6);
    K2.save();
    K2.translate(x, y);
    K2.rotate(ang);
    K2.beginPath();
    for (let i = 0; i < n; i++) {
      const a0 = i / n * Math.PI * 2, s = Math.PI / n;
      K2.lineTo(Math.cos(a0 - s * 0.55) * ri, Math.sin(a0 - s * 0.55) * ri);
      K2.lineTo(Math.cos(a0 - s * 0.35) * ro, Math.sin(a0 - s * 0.35) * ro);
      K2.lineTo(Math.cos(a0 + s * 0.35) * ro, Math.sin(a0 + s * 0.35) * ro);
      K2.lineTo(Math.cos(a0 + s * 0.55) * ri, Math.sin(a0 + s * 0.55) * ri);
    }
    K2.closePath();
    K2.restore();
    const g = K2.createRadialGradient(x - rad * 0.35, y - rad * 0.4, rad * 0.1, x, y, rad * 1.05);
    g.addColorStop(0, "#f3d27a");
    g.addColorStop(0.55, "#c8963a");
    g.addColorStop(1, "#7a5216");
    K2.fillStyle = g;
    K2.fill();
    K2.lineWidth = Math.max(0.5, rad * 0.06);
    K2.strokeStyle = "#4a300c";
    K2.stroke();
    K2.save();
    K2.translate(x, y);
    K2.rotate(ang);
    K2.lineWidth = rad * 0.08;
    K2.strokeStyle = "rgba(74,48,12,0.55)";
    K2.beginPath();
    K2.arc(0, 0, rad * 0.58, 0, 7);
    K2.stroke();
    for (let i = 0; i < 4; i++) {
      K2.rotate(Math.PI / 2);
      K2.fillStyle = "rgba(74,48,12,0.35)";
      K2.fillRect(rad * 0.22, -rad * 0.06, rad * 0.34, rad * 0.12);
    }
    K2.restore();
    ell(K2, x, y, rad * 0.24, rad * 0.24, "#6a4614");
    ell(K2, x - rad * 0.06, y - rad * 0.07, rad * 0.12, rad * 0.12, "#f6dc8a");
  }

  // ../js/rooms-sunny.js
  var disc = (K2, x, y, rad, c) => {
    K2.fillStyle = c;
    K2.beginPath();
    K2.arc(x, y, rad, 0, 7);
    K2.fill();
  };
  var flower = (r, x, y, c, mid) => {
    r(x + 1, y, 2, 1, c);
    r(x, y + 1, 4, 2, c);
    r(x + 1, y + 3, 2, 1, c);
    r(x + 1, y + 1, 2, 2, mid || "#ffe14a");
  };
  var PETALS = ["#ff7fb0", "#ffd25a", "#b992ff", "#ff9a5a", "#7fd0ff"];
  var bunch = (r, x, y, n) => {
    for (let i = 0; i < n; i++) {
      const fx = x + i % 4 * 5 + (i > 3 ? 2 : 0), fy = y + Math.floor(i / 4) * 4 + i % 2 * 2;
      r(fx + 1, fy + 4, 1, 5, "#3f9a4a");
      flower(r, fx, fy, PETALS[i % 5]);
    }
  };
  var vase = (r, x, y, c) => {
    r(x + 2, y, 10, 3, c);
    r(x + 3, y + 3, 8, 2, c);
    r(x + 1, y + 5, 12, 9, c);
    r(x + 3, y + 14, 8, 2, c);
    r(x + 3, y + 7, 2, 5, "rgba(255,255,255,0.55)");
  };
  var cloud = (K2, x, y, s) => {
    K2.fillStyle = "#ffffff";
    [[0, 0, 7], [8, -4, 9], [18, -1, 8], [26, 1, 5]].forEach(([dx, dy, rr]) => {
      K2.beginPath();
      K2.arc(x + dx * s, y + dy * s, rr * s, 0, 7);
      K2.fill();
    });
  };
  var BOOKS = ["#ff7fb0", "#4aa8f0", "#ffc83d", "#8a62e0", "#3fbf7a", "#ff8a4a"];
  function books(r, x, y, w, h, seed) {
    for (let bx = x, j = 0; bx < x + w - 2; bx += 3, j++) {
      const hh = h - 2 - (j + seed) % 3 * 2;
      r(bx, y + h - hh, 2, hh, BOOKS[(j + seed) % 6]);
    }
  }
  var balloon = (K2, r, x, y, c) => {
    r(x, y + 7, 1, 12, "#9a8a9a");
    disc(K2, x, y, 7, c);
    r(x - 4, y - 4, 2, 3, "#fff");
  };
  var DRAW = {
    banner(r, K2, d) {
      const x = d.x;
      r(x, 5, 22, 2, "#c89a3a");
      r(x + 3, 7, 16, 44, "#ff8ac0");
      r(x + 15, 7, 4, 44, "#e86aa4");
      r(x + 3, 51, 6, 4, "#ff8ac0");
      r(x + 13, 51, 6, 4, "#e86aa4");
      r(x + 3, 8, 16, 1, "#ffd25a");
      disc(K2, x + 11, 26, 6, "#ffd25a");
      disc(K2, x + 11, 26, 3, "#fff3b0");
    },
    window(r, K2, d) {
      const x = d.x, y = d.y == null ? 14 : d.y, h = d.h || 70, by = y + h;
      K2.fillStyle = "rgba(255,240,150,0.28)";
      K2.beginPath();
      K2.moveTo(x, by);
      K2.lineTo(x + 32, by);
      K2.lineTo(x + 86, by + 46);
      K2.lineTo(x + 30, by + 46);
      K2.fill();
      arch(r, x, y, 32, h, "#ffffff", 3);
      const ah = arch(r, x, y, 32, h, "#8fd4ff", 0);
      disc(K2, x + 22, y + ah - 8, 5, "#ffe14a");
      cloud(K2, x + 6, y + ah + 8, 0.55);
      r(x, by - 16, 32, 16, "#8fdc7a");
      disc(K2, x + 8, by - 16, 6, "#8fdc7a");
      [[5, 9], [15, 6], [25, 11]].forEach(([dx, dy], i) => flower(r, x + dx, by - dy, PETALS[i]));
      r(x + 15, y + 2, 2, h - 2, "#ffffff");
      r(x, y + ah + 12, 32, 2, "#ffffff");
      r(x - 5, by, 42, 4, "#ffffff");
      r(x - 5, by + 3, 42, 1, "#d8c0a8");
    },
    sconce(r, K2, d) {
      const x = d.x, y = d.y;
      r(x, y + 8, 4, 8, "#c89a3a");
      r(x - 4, y + 2, 12, 7, "#ff9a5a");
      r(x - 4, y + 2, 12, 2, "#ffb884");
      flower(r, x - 4, y - 2, "#ff7fb0");
      flower(r, x + 3, y - 3, "#b992ff");
      flower(r, x, y - 5, "#ffd25a");
    },
    cat(r, K2, d) {
      const x = d.x;
      r(x, 19, 36, 46, "#e0a93a");
      r(x + 2, 21, 32, 42, "#ffd25a");
      r(x + 4, 23, 28, 38, "#bfe8ff");
      r(x + 4, 48, 28, 13, "#9fe08a");
      r(x + 11, 32, 14, 16, "#ffc83d");
      r(x + 13, 34, 10, 10, "#ffd9bd");
      r(x + 13, 33, 10, 2, "#ffc83d");
      r(x + 15, 38, 2, 2, "#3a2a5a");
      r(x + 20, 38, 2, 2, "#3a2a5a");
      r(x + 16, 42, 4, 1, "#c0455a");
      r(x + 12, 46, 12, 15, "#ff9a5a");
      r(x + 13, 28, 10, 4, "#e0a93a");
      r(x + 13, 26, 2, 3, "#e0a93a");
      r(x + 17, 25, 2, 4, "#e0a93a");
      r(x + 21, 26, 2, 3, "#e0a93a");
      r(x + 17, 30, 2, 2, "#e0366f");
      r(x + 14, 8, 8, 5, "#ff7fb0");
      r(x + 17, 11, 2, 5, "#3f9a4a");
      r(x + 11, 16, 14, 3, "#ffffff");
    },
    shelf(r, K2, d) {
      const x = d.x;
      r(x, 32, 34, 68, "#ffffff");
      [36, 52, 68, 84].forEach((sy, si) => {
        r(x + 2, sy, 30, 14, "#ffe9c8");
        books(r, x + 3, sy, 30, 14, si);
        r(x, sy + 14, 34, 2, "#e8d0b0");
      });
      vase(r, x + 10, 17, "#4aa8f0");
      flower(r, x + 12, 12, "#ff7fb0");
      flower(r, x + 19, 13, "#ffd25a");
    },
    candelabra(r, K2, d) {
      const x = d.x;
      r(x, 96, 26, 3, "#ffffff");
      r(x + 3, 99, 3, 11, "#d8c0a8");
      r(x + 20, 99, 3, 11, "#d8c0a8");
      vase(r, x + 6, 80, "#ff8ac0");
      bunch(r, x + 1, 58, 12);
    },
    armor(r, K2, d) {
      const x = d.x;
      r(x + 2, 98, 16, 3, "#ffffff");
      r(x + 8, 60, 4, 38, "#c89a3a");
      r(x + 3, 62, 14, 18, "#ff8ac0");
      r(x + 1, 80, 18, 12, "#ff8ac0");
      r(x, 92, 20, 3, "#fff");
      r(x + 6, 62, 8, 3, "#fff");
      r(x + 9, 68, 2, 2, "#ffe14a");
      r(x + 9, 74, 2, 2, "#ffe14a");
      r(x + 3, 50, 14, 4, "#ffd25a");
      r(x + 6, 45, 8, 6, "#ffd25a");
      r(x + 3, 52, 14, 1, "#e0366f");
    },
    door(r, K2, d) {
      const x = d.x;
      arch(r, x, 38, 30, 62, "#ffffff", 3);
      arch(r, x, 38, 30, 62, "#ff9a8a", 0);
      [x + 7, x + 14, x + 21].forEach((px) => r(px, 46, 1, 54, "#e87a70"));
      r(x + 18, 70, 5, 5, "#ffd25a");
      flower(r, x + 13, 56, "#ffffff");
    },
    lamp(r, K2, d) {
      const x = d.x;
      r(x + 2, 60, 3, 50, "#ffffff");
      r(x - 3, 108, 13, 2, "#d8c0a8");
      r(x - 4, 50, 15, 10, "#ffd25a");
      r(x - 2, 46, 11, 4, "#ffd25a");
      r(x - 4, 58, 15, 2, "#e0a93a");
    },
    bigshelf(r, K2, d) {
      const x = d.x;
      r(x, 22, 66, 86, "#ffffff");
      r(x, 20, 66, 3, "#ff8ac0");
      [28, 48, 68, 88].forEach((sy, i) => {
        r(x + 3, sy, 60, 16, "#ffe9c8");
        books(r, x + 4, sy, 58, 16, i * 2);
        r(x + 2, sy + 16, 62, 2, "#e8d0b0");
      });
      r(x + 36, 49, 4, 2, "#e8eef8");
      r(x + 30, 69, 3, 10, "#ffd25a");
    },
    globe(r, K2, d) {
      const x = d.x;
      r(x + 20, 100, 4, 8, "#c89a3a");
      r(x + 12, 106, 20, 4, "#c89a3a");
      disc(K2, x + 22, 82, 15, "#4aa8f0");
      r(x + 16, 74, 8, 5, "#6fd06a");
      r(x + 24, 84, 6, 8, "#6fd06a");
      r(x + 14, 87, 5, 4, "#6fd06a");
      r(x + 8, 79, 2, 8, "#c89a3a");
      r(x + 34, 79, 2, 8, "#c89a3a");
      r(x + 14, 72, 5, 2, "#fff");
    },
    loft(r, K2, d) {
      const x = d.x, w = d.w, y = d.y;
      r(x, y + 8, w, 5, "#ffffff");
      r(x, y + 13, w, 1, "#d8c0a8");
      r(x + 4, y + 14, 5, 110 - y - 14, "#ffffff");
      r(x + w - 9, y + 14, 5, 110 - y - 14, "#ffffff");
      for (let px = x + 12; px < x + w - 10; px += 20) flower(r, px, y + 15, PETALS[(px / 20 | 0) % 5]);
    },
    fireplace(r, K2, d) {
      const x = d.x;
      r(x, 74, 64, 36, "#ff9a8a");
      r(x + 4, 70, 56, 5, "#ffffff");
      r(x + 8, 84, 48, 26, "#6a3a3a");
      r(x + 12, 104, 40, 5, "#8a5a34");
      for (let i = 0; i < 3; i++) {
        flower(r, x + 6 + i * 24, 66, PETALS[i]);
      }
    },
    desk(r, K2, d) {
      const x = d.x, y = d.y;
      r(x, y - 14, 44, 4, "#ffffff");
      r(x + 2, y - 10, 4, 10, "#d8c0a8");
      r(x + 38, y - 10, 4, 10, "#d8c0a8");
      r(x + 14, y - 22, 14, 8, "#fff8e8");
      r(x + 17, y - 20, 8, 1, "#8a8a9a");
      r(x + 17, y - 17, 6, 1, "#8a8a9a");
      r(x + 27, y - 27, 2, 13, "#ff7fb0");
      r(x + 26, y - 30, 4, 4, "#b992ff");
      vase(r, x + 1, y - 29, "#7fd0ff");
    },
    shelfdoor(r, K2, d) {
      const x = d.x;
      r(x, 54, 28, 56, "#ffffff");
      [58, 76, 94].forEach((sy, i) => {
        r(x + 2, sy, 24, 14, "#ffe9c8");
        books(r, x + 3, sy, 22, 14, i);
      });
      r(x + 22, 84, 3, 5, "#ffd25a");
    },
    portraits(r, K2, d) {
      const x = d.x, y = d.y, cols = ["#bfe8ff", "#ffd6ec", "#d8f5c8"], who = ["#8a4a22", "#ffcf3a", "#b0733e"];
      [0, 1, 2].forEach((i) => {
        const px = x + i * 48;
        r(px, y, 38, 46, "#e0a93a");
        r(px + 3, y + 3, 32, 40, cols[i]);
        r(px + 11, y + 10, 16, 8, who[i]);
        r(px + 12, y + 14, 14, 13, i === 2 ? "#b0733e" : "#ffd9bd");
        r(px + 14, y + 18, 3, 3, "#2a1a30");
        r(px + 21, y + 18, 3, 3, "#2a1a30");
        r(px + 16, y + 24, 6, 1, "#a0364a");
        r(px + 9, y + 28, 20, 15, ["#ff7fb0", "#4aa8f0", "#ffc83d"][i]);
      });
    },
    chandelier(r, K2, d) {
      const x = d.x, y = d.y;
      r(x + 34, y - 8, 2, 14, "#c89a3a");
      r(x + 4, y + 6, 62, 4, "#ffd25a");
      r(x + 10, y + 10, 50, 3, "#e0a93a");
      r(x + 31, y + 10, 8, 14, "#ffd25a");
      [x + 5, x + 21, x + 49, x + 63].forEach((cx, i) => {
        flower(r, cx - 1, y, PETALS[i]);
        r(cx, y + 4, 2, 3, "#3f9a4a");
      });
      [14, 26, 42, 54].forEach((dx) => {
        r(x + dx, y + 13, 2, 4, "#bfe8ff");
      });
    },
    tapestry(r, K2, d) {
      const x = d.x, y = d.y;
      r(x - 2, y - 2, 46, 3, "#c89a3a");
      r(x, y, 42, 64, "#b992ff");
      r(x + 3, y + 3, 36, 58, "#d8c4ff");
      const rb = ["#ff6a8a", "#ffa84a", "#ffe14a", "#6fd06a", "#4aa8f0"];
      rb.forEach((c, i) => {
        K2.strokeStyle = c;
        K2.lineWidth = 3;
        K2.beginPath();
        K2.arc(x + 21, y + 36, 17 - i * 3, Math.PI, 0);
        K2.stroke();
      });
      cloud(K2, x + 6, y + 37, 0.4);
      cloud(K2, x + 26, y + 37, 0.4);
      r(x, y + 64, 8, 4, "#b992ff");
      r(x + 17, y + 64, 8, 4, "#b992ff");
      r(x + 34, y + 64, 8, 4, "#b992ff");
    },
    mirror(r, K2, d) {
      const x = d.x, y = d.y;
      K2.fillStyle = "#ffd25a";
      K2.beginPath();
      K2.ellipse(x + 18, y + 32, 20, 33, 0, 0, 7);
      K2.fill();
      K2.fillStyle = "#cfeeff";
      K2.beginPath();
      K2.ellipse(x + 18, y + 32, 16, 29, 0, 0, 7);
      K2.fill();
      K2.fillStyle = "rgba(255,255,255,0.85)";
      K2.fillRect(x + 8, y + 12, 3, 18);
      K2.fillRect(x + 12, y + 8, 2, 6);
      flower(r, x + 16, y - 3, "#ff7fb0");
    },
    lantern(r, K2, d) {
      const x = d.x, y = d.y;
      r(x + 7, y - 20, 1, 20, "#c89a3a");
      r(x + 2, y, 12, 3, "#ff8ac0");
      r(x + 3, y + 3, 10, 12, "#fff3b0");
      r(x + 3, y + 3, 1, 12, "#ff8ac0");
      r(x + 12, y + 3, 1, 12, "#ff8ac0");
      r(x + 2, y + 15, 12, 2, "#ff8ac0");
    },
    flags(r, K2, d) {
      const x = d.x;
      r(x, 26, 3, 84, "#ffffff");
      r(x + 58, 26, 3, 84, "#ffffff");
      for (let i = 0; i < 5; i++) {
        const fx = x + 4 + i * 11, fy = 32 + Math.round(Math.sin(i / 4 * Math.PI) * 10), c = PETALS[i];
        r(fx, fy, 1, 1, "#9a8a9a");
        r(fx, fy, 10, 3, c);
        r(fx + 1, fy + 3, 8, 3, c);
        r(fx + 2, fy + 6, 6, 3, c);
        r(fx + 4, fy + 9, 2, 3, c);
      }
      bunch(r, x - 4, 92, 4);
      bunch(r, x + 48, 92, 4);
    },
    cannon(r, K2, d) {
      const x = d.x;
      r(x - 16, 88, 30, 12, "#c8884a");
      r(x - 16, 88, 30, 3, "#e8a86a");
      r(x - 13, 98, 6, 6, "#8a5a34");
      r(x + 4, 98, 6, 6, "#8a5a34");
      bunch(r, x - 14, 76, 8);
      [[0, 0], [12, 0], [24, 0], [6, -9], [18, -9], [12, -18]].forEach(([dx, dy], i) => {
        disc(K2, x + 20 + dx, 95 + dy, 6, PETALS[i % 5]);
        r(x + 17 + dx, 92 + dy, 2, 2, "#fff");
      });
    },
    vane(r, K2, d) {
      const x = d.x;
      r(x + 17, 40, 3, 70, "#ffffff");
      r(x + 8, 36, 22, 14, "#ff8ac0");
      r(x + 5, 40, 28, 6, "#ff8ac0");
      r(x + 16, 40, 6, 6, "#3a2a4a");
      r(x + 8, 34, 22, 3, "#ffd25a");
      r(x + 14, 30, 10, 4, "#ffd25a");
      r(x + 14, 100, 10, 10, "#d8c0a8");
    },
    nest(r, K2, d) {
      const x = d.x;
      r(x + 20, 30, 4, 70, "#a86a3a");
      disc(K2, x + 22, 30, 18, "#5fc85a");
      disc(K2, x + 10, 40, 11, "#6fd06a");
      disc(K2, x + 35, 40, 11, "#4fb84a");
      [[8, 22], [26, 18], [36, 36], [6, 40], [20, 34]].forEach(([dx, dy], i) => flower(r, x + dx, dy, PETALS[i]));
      r(x + 2, 100, 40, 3, "#c8884a");
    },
    gapsign(r, K2, d) {
      const x = d.x;
      r(x + 6, 80, 2, 20, "#a86a3a");
      r(x, 66, 14, 14, "#fff3b0");
      r(x + 3, 70, 8, 2, "#e0366f");
      r(x + 7, 68, 2, 6, "#e0366f");
    },
    pendulum(r, K2, d) {
      const x = d.x;
      r(x - 28, 152, 56, 8, "#ffffff");
      r(x - 24, 160, 5, 94, "#ffffff");
      r(x + 19, 160, 5, 94, "#ffffff");
      for (let y = 168; y < 250; y += 18) {
        flower(r, x - 24, y, PETALS[(y / 18 | 0) % 5]);
        flower(r, x + 19, y + 8, PETALS[(y / 18 | 0 + 2) % 5]);
      }
    },
    clockface(r, K2, d) {
      const cx = d.x, cy = d.y + 2;
      disc(K2, cx, cy, 36, "#2f8a3a");
      disc(K2, cx, cy, 31, "#8fdc7a");
      K2.strokeStyle = "#2f8a3a";
      K2.lineWidth = 3;
      [[0, 0, 22], [0, 0, 11]].forEach(([, , rr], i) => {
        K2.beginPath();
        K2.arc(cx, cy, rr, i * 2.2, i * 2.2 + 4.8);
        K2.stroke();
      });
      K2.beginPath();
      K2.moveTo(cx, cy - 31);
      K2.lineTo(cx, cy - 22);
      K2.moveTo(cx + 11, cy);
      K2.lineTo(cx + 22, cy);
      K2.stroke();
      flower(r, cx - 2, cy - 2, "#ff7fb0");
      flower(r, cx + 14, cy + 20, "#ffd25a");
    },
    bellrope(r, K2, d) {
      const x = d.x;
      r(x - 4, 96, 22, 14, "#ffd25a");
      r(x, 100, 14, 10, "#e0a93a");
      r(x + 5, 110, 4, 3, "#c89a3a");
      r(x + 6, 113, 2, 50, "#3f9a4a");
      for (let y = 118; y < 160; y += 9) r(x + 2 + y % 2 * 6, y, 4, 3, "#5fc85a");
      flower(r, x + 4, 160, "#ff7fb0");
      flower(r, x + 2, 167, "#b992ff");
      flower(r, x + 7, 170, "#ffd25a");
    },
    gearbox(r, K2, d) {
      const x = d.x;
      r(x, 82, 44, 28, "#c8884a");
      r(x, 82, 44, 3, "#e8a86a");
      for (let i = 4; i < 44; i += 9) r(x + i, 86, 1, 22, "#a86a3a");
      bunch(r, x + 3, 70, 8);
      r(x + 18, 90, 8, 8, "#c0c6dc");
      r(x + 20, 92, 4, 6, "#c8884a");
    },
    gearwall(r, K2, d) {
      disc(K2, d.x, d.y, 24, "#4fb84a");
      disc(K2, d.x - 14, d.y + 8, 14, "#5fc85a");
      disc(K2, d.x + 16, d.y + 6, 13, "#3fa84a");
      [[-14, -6], [6, -14], [12, 8], [-4, 10], [-20, 12]].forEach(([dx, dy], i) => flower(r, d.x + dx, d.y + dy, PETALS[i]));
    },
    liftdoor(r, K2, d) {
      const x = d.x;
      arch(r, x - 4, 50, 32, 60, "#2f8a3a", 2);
      arch(r, x, 56, 24, 54, "#bfe8ff", 0);
      for (let i = 0; i < 6; i++) r(x + 2 + i * 4, 76, 1, 34, "#ffffff");
      r(x, 86, 24, 1, "#ffffff");
      flower(r, x + 10, 50, "#ff7fb0");
    },
    torch(r, K2, d) {
      const x = d.x, y = d.y;
      r(x, y + 8, 4, 8, "#c89a3a");
      r(x - 2, y + 4, 8, 5, "#ffffff");
      r(x - 1, y - 2, 6, 7, "#8fe6ff");
      r(x + 1, y - 5, 2, 3, "#8fe6ff");
      r(x, y - 1, 2, 3, "#fff");
    },
    cell(r, K2, d) {
      const x = d.x, y = d.y;
      r(x - 2, y - 2, 50, 80, "#ffffff");
      r(x + 2, y + 2, 42, 74, "#ffd6ec");
      for (let i = 0; i < 8; i++) r(x + 4 + i * 5, y + 2, 2, 74, "#ffd25a");
      r(x + 2, y + 20, 42, 2, "#ffd25a");
      r(x + 2, y + 52, 42, 2, "#ffd25a");
      r(x + 36, y + 36, 6, 8, "#ff7fb0");
      r(x + 14, y + 62, 14, 10, "#4aa8f0");
      r(x + 17, y + 56, 8, 7, "#4aa8f0");
      r(x + 18, y + 58, 2, 2, "#fff");
      r(x + 25, y + 59, 4, 2, "#ffb03a");
    },
    potions(r, K2, d) {
      const x = d.x, y = d.y, cs = ["#ff7fb0", "#6fd06a", "#ffd25a", "#4aa8f0", "#b992ff"];
      r(x, y, 44, 68, "#ffffff");
      [y + 20, y + 42, y + 64].forEach((sy, i) => {
        r(x + 2, sy, 40, 3, "#e8d0b0");
        for (let j = 0; j < 4; j++) {
          const bx = x + 5 + j * 10, c = cs[(i + j) % 5];
          r(bx, sy - 12, 6, 12, c);
          r(bx + 1, sy - 15, 4, 4, "#c89a3a");
          r(bx + 1, sy - 11, 1, 6, "#fff");
        }
      });
    },
    skullcandles(r, K2, d) {
      const x = d.x, y = d.y;
      r(x + 2, y + 40, 32, 14, "#c8b4f0");
      r(x + 6, y + 34, 24, 6, "#b09ae0");
      [[x + 2, y + 16, "#ff8ac0"], [x + 22, y + 18, "#4fd0c0"], [x + 11, y + 2, "#ffd25a"]].forEach(([sx, sy, c]) => {
        r(sx + 4, sy, 4, 4, c);
        r(sx + 2, sy + 4, 8, 6, c);
        r(sx + 1, sy + 10, 10, 8, c);
        r(sx + 4, sy + 5, 2, 8, "#fff");
      });
    },
    dmap(r, K2, d) {
      const x = d.x, y = d.y;
      r(x - 2, y - 2, 48, 3, "#c89a3a");
      r(x, y, 44, 38, "#fff3d0");
      r(x + 2, y + 2, 40, 34, "#ffe9b8");
      for (let i = 0; i < 7; i++) r(x + 8 + i * 4, y + 10 + i % 3 * 7, 2, 2, "#e0366f");
      r(x + 30, y + 6, 8, 8, "#6fd06a");
      flower(r, x + 30, y + 26, "#ff7fb0");
      r(x + 6, y + 26, 8, 6, "#4aa8f0");
    },
    well(r, K2, d) {
      const x = d.x;
      r(x + 20, 80, 3, 30, "#a86a3a");
      r(x + 44, 80, 3, 30, "#a86a3a");
      r(x + 16, 76, 34, 6, "#ff7fb0");
      r(x + 18, 70, 30, 6, "#ff9ac8");
      r(x + 33, 82, 1, 18, "#c89a3a");
      r(x + 30, 100, 8, 7, "#c8884a");
      r(x + 8, 100, 50, 10, "#e8eef8");
      r(x + 8, 100, 50, 2, "#ffffff");
      for (let px = x + 14; px < x + 56; px += 10) r(px, 102, 1, 8, "#c8d0e0");
    },
    chimney(r, K2, d) {
      const x = d.x;
      r(x, 50, 48, 60, "#ffffff");
      r(x - 4, 46, 56, 5, "#ffd25a");
      r(x + 6, 32, 36, 14, "#ff8ac0");
      r(x + 14, 22, 20, 10, "#ff8ac0");
      r(x + 22, 14, 4, 8, "#ffd25a");
      arch(r, x + 14, 66, 20, 30, "#8fd4ff", 0);
      r(x + 23, 66, 2, 30, "#fff");
      r(x + 12, 96, 24, 3, "#ffd25a");
    },
    weathercat(r, K2, d) {
      const x = d.x;
      r(x + 15, 66, 3, 32, "#ffffff");
      r(x + 4, 74, 26, 2, "#ffd25a");
      disc(K2, x + 18, 54, 12, "#ffd25a");
      r(x + 10, 40, 5, 6, "#ffd25a");
      r(x + 22, 40, 5, 6, "#ffd25a");
      r(x + 12, 51, 3, 3, "#3a2a4a");
      r(x + 21, 51, 3, 3, "#3a2a4a");
      r(x + 17, 56, 3, 2, "#ff7fa0");
      r(x + 26, 60, 9, 3, "#e0a93a");
    },
    moondial(r, K2, d) {
      const x = d.x;
      r(x + 14, 82, 16, 16, "#ffffff");
      r(x + 10, 96, 24, 3, "#d8c0a8");
      disc(K2, x + 22, 72, 14, "#ffd25a");
      disc(K2, x + 22, 72, 9, "#fff3b0");
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4;
        r(Math.round(x + 22 + Math.sin(a) * 11) - 1, Math.round(72 - Math.cos(a) * 11) - 1, 2, 2, "#c87a1a");
      }
      r(x + 21, 65, 2, 8, "#e0366f");
    },
    telescope(r, K2, d) {
      const x = d.x;
      K2.save();
      K2.translate(x + 22, 74);
      K2.rotate(-0.55);
      r(-20, -5, 40, 8, "#4aa8f0");
      r(-20, -5, 40, 2, "#8fd4ff");
      r(14, -7, 10, 12, "#ffd25a");
      r(-26, -4, 6, 6, "#2a5aa0");
      K2.restore();
      r(x + 20, 76, 3, 34, "#c89a3a");
      r(x + 10, 108, 24, 2, "#c89a3a");
      r(x + 8, 96, 3, 14, "#c89a3a");
      r(x + 32, 96, 3, 14, "#c89a3a");
    },
    batchoir(r, K2, d) {
      const x = d.x;
      r(x, 34, 64, 4, "#ffffff");
      r(x + 2, 38, 3, 72, "#ffffff");
      r(x + 58, 38, 3, 72, "#ffffff");
      for (let px = x + 4; px < x + 60; px += 10) flower(r, px, 32, PETALS[(px / 10 | 0) % 5]);
      for (let i = 0; i < 4; i++) {
        const bx = x + 8 + i * 14, c = PETALS[[0, 4, 2, 1][i]];
        r(bx + 3, 38, 1, 6, "#c89a3a");
        r(bx, 44, 8, 8, c);
        r(bx - 2, 47, 3, 5, c);
        r(bx + 7, 47, 3, 5, c);
        r(bx + 1, 45, 2, 2, "#2a1a30");
        r(bx + 5, 45, 2, 2, "#2a1a30");
        r(bx + 3, 48, 2, 2, "#ffb03a");
      }
    },
    sunrise(r, K2, d) {
      balloon(K2, r, d.x + 4, 56, "#ff7fb0");
      balloon(K2, r, d.x + 16, 46, "#ffd25a");
      balloon(K2, r, d.x + 24, 60, "#4aa8f0");
    }
  };
  var TH = {
    "sun-hall": { slab: "#ff9ac0", trim: "#ffffff" },
    "sun-library": { slab: "#c8884a", trim: "#ffffff" },
    "sun-stair": { slab: "#e8a0b8", trim: "#ffffff" },
    "sun-pond": { slab: "#c8884a", trim: "#e8a86a" },
    "sun-maze": { slab: "#3fa84a", trim: "#8fdc7a" },
    "sun-grotto": { slab: "#9a82d8", trim: "#e8dcff" },
    "sun-balcony": { slab: "#e8d8c8", trim: "#ffffff" }
  };
  function sky(K2, w, h) {
    const g = K2.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#7ecbff");
    g.addColorStop(1, "#e8f7ff");
    K2.fillStyle = g;
    K2.fillRect(0, 0, w, h);
  }
  function stripes(r, w, h, a, b) {
    r(0, 0, w, h, a);
    for (let x = 6; x < w; x += 24) r(x, 0, 10, h, b);
  }
  function band(r, p, th) {
    const w = p.x2 - p.x1 + 6, x = p.x1 - 3;
    r(x, p.y - 1, w, 11, th.slab);
    r(x, p.y - 1, w, 2, th.trim);
    r(x, p.y + 9, w, 2, "rgba(90,40,80,0.22)");
    for (let xx = x + 4; xx < x + w - 4; xx += 16) r(xx + 1, p.y + 3, 2, 3, "rgba(255,255,255,0.45)");
  }
  function hills(K2, w, base) {
    for (let x = 30, i = 0; x < w + 90; x += 118, i++) disc(K2, x, base + 44 + i % 3 * 7, 62 + i % 2 * 14, "#c4f0a6");
    for (let x = 96, i = 0; x < w + 90; x += 134, i++) disc(K2, x, base + 58 + i % 2 * 8, 54 + i % 3 * 9, "#a4e28c");
    const r = R(K2);
    for (let x = 52, i = 0; x < w; x += 97, i++) {
      const y = base + 8 + i * 11 % 18;
      r(x, y + 6, 2, 7, "#8a5a34");
      disc(K2, x + 1, y + 3, 6, "#6fc85a");
      disc(K2, x + 3, y + 1, 3, "#8fdc7a");
    }
  }
  function bunting(r, x, y, w) {
    for (let i = 0; i * 9 < w; i++) {
      const px = x + i * 9, py = y + Math.round(Math.sin(i * 9 / w * Math.PI) * 9), c = PETALS[i % 5];
      r(px, py, 9, 1, "#c89a8a");
      r(px + 1, py + 1, 6, 2, c);
      r(px + 2, py + 3, 4, 2, c);
      r(px + 3, py + 5, 2, 2, c);
    }
  }
  function topiary(K2, r, x, base, tall) {
    r(x - 1, base - 14, 3, 14, "#a86a3a");
    r(x - 7, base - 2, 15, 6, "#e8845a");
    disc(K2, x, base - 20, 10, "#2f8f36");
    disc(K2, x - 2, base - 22, 6, "#46a844");
    if (tall) {
      disc(K2, x, base - 34, 7, "#2f8f36");
      disc(K2, x - 1, base - 36, 4, "#46a844");
    }
    flower(r, x + 2, base - 22, PETALS[x % 5]);
  }
  function hedgeRows(r, w, h) {
    for (let y = 116, j = 0; y < h - 6; y += 34, j++) {
      for (let x = -30 + j * 41 % 60, i = 0; x < w; x += 92, i++) {
        const len = 46 + (i * 29 + j * 17) % 30;
        r(x, y, len, 9, "#46a03c");
        r(x, y, len, 3, "#72c65c");
        r(x, y + 9, len, 2, "rgba(20,80,20,0.25)");
        if ((i + j) % 2) {
          r(x + len - 9, y - 18, 9, 18, "#46a03c");
          r(x + len - 9, y - 18, 9, 3, "#72c65c");
        }
        if ((i * 3 + j) % 4 === 0) flower(r, x + 8, y + 2, "#ffffff", "#ffd25a");
      }
    }
  }
  function cave(K2, r, x0, x1, y0, h) {
    r(x0, y0, x1 - x0, h - y0, "#7a68b0");
    r(x0, y0 + 34, x1 - x0, 46, "#8674bc");
    r(x0, y0 + 80, x1 - x0, h - y0 - 80, "#6a58a0");
    for (let x = x0, i = 0; x < x1; x += 22, i++) {
      const d = 8 + i * 13 % 18;
      r(x, y0, 22, 4 + i % 3 * 3, "#5a4888");
      for (let k = 0; k < d; k += 2) r(x + 8 + k / 4, y0 + 4 + k, Math.max(1, 8 - k / 2 | 0), 2, "#5a4888");
    }
    const gem = (x, y, c, hi, s) => {
      r(x, y - 8 * s, 5, 8 * s, c);
      r(x + 1, y - 8 * s - 3, 3, 3, c);
      r(x + 1, y - 8 * s, 1, 6 * s, hi);
      r(x + 6, y - 5 * s, 4, 5 * s, c);
      r(x + 7, y - 5 * s - 2, 2, 2, c);
    };
    for (let x = x0 + 26, i = 0; x < x1 - 20; x += 62, i++) gem(x, h - 34, ["#ff9ac8", "#8fe6ff", "#ffe27a"][i % 3], "#ffffff", 1 + i % 2);
    for (let x = x0 + 14, i = 0; x < x1; x += 37, i++) {
      r(x, y0 + 40 + i * 23 % 60, 2, 2, "#e8dcff");
      r(x + 17, y0 + 24 + i * 31 % 80, 1, 1, "#ffffff");
    }
  }
  function link(r, K2, lk, A, B) {
    const ax = lk.a.x, ay = A.y, bx = lk.b.x, by = B.y;
    if (lk.type === "ladder") {
      const top = Math.min(ay, by), bot = Math.max(ay, by);
      r(ax - 7, top, 3, bot - top, "#ffffff");
      r(ax + 5, top, 3, bot - top, "#ffffff");
      r(ax - 4, top, 1, bot - top, "#d8c0a8");
      r(ax + 8, top, 1, bot - top, "#d8c0a8");
      for (let y = top + 5; y < bot; y += 8) r(ax - 7, y, 15, 2, "#ff8ac0");
    } else if (lk.type === "stairs") {
      const n = 12;
      for (let i = 0; i <= n; i++) {
        const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
        r(Math.round(x) - 5, Math.round(y), 10, 8, i % 2 ? "#ffffff" : "#fdf0e0");
        r(Math.round(x) - 5, Math.round(y), 10, 2, "#ff9ac0");
      }
      K2.strokeStyle = "#e0a93a";
      K2.lineWidth = 2;
      K2.beginPath();
      K2.moveTo(ax, ay - 16);
      K2.lineTo(bx, by - 16);
      K2.stroke();
    } else if (lk.type === "ride") {
      K2.strokeStyle = "#3f9a4a";
      K2.lineWidth = 3;
      K2.beginPath();
      K2.moveTo(ax, ay - 2);
      K2.quadraticCurveTo((ax + bx) / 2, (ay + by) / 2 + 24, bx, by - 2);
      K2.stroke();
      for (let i = 1; i < 6; i++) {
        const t = i / 6, u = 1 - t, x = u * u * ax + 2 * u * t * (ax + bx) / 2 + t * t * bx, y = u * u * ay + 2 * u * t * ((ay + by) / 2 + 24) + t * t * by;
        flower(r, Math.round(x) - 2, Math.round(y) - 4, PETALS[i % 5]);
      }
    }
  }
  function buildSunny(level) {
    const w = level.w, h = level.h || H, cv2 = document.createElement("canvas");
    cv2.width = w;
    cv2.height = h;
    const K2 = cv2.getContext("2d"), r = R(K2), t = level.theme, th = TH[t], pl = (id) => level.platforms.find((p) => p.id === id);
    if (t === "sun-hall") {
      stripes(r, w, 101, "#fff1b8", "#ffe89a");
      r(0, 84, w, 17, "#ffffff");
      r(0, 84, w, 2, "#ffd25a");
      for (let x = 8; x < w; x += 22) r(x, 90, 14, 8, "#fdf0e0");
      r(0, 101, w, 43, "#f4dcc0");
      for (let y = 101; y < 144; y += 11) {
        const o = y % 2 ? 12 : 0;
        for (let x = -24; x < w; x += 24) r(x + o, y, 1, 11, "#e0c2a0");
        r(0, y, w, 1, "#e0c2a0");
      }
      r(0, 108, w, 12, "#ff9ac0");
      r(0, 108, w, 1, "#ffffff");
      r(0, 119, w, 1, "#ffffff");
      for (let x = 20; x < w; x += 46) flower(r, x, 111 + (x % 92 ? 3 : 0), "#ffffff", "#ffd25a");
    } else if (t === "sun-library") {
      stripes(r, w, 101, "#c8f0dc", "#baeacf");
      r(0, 96, w, 6, "#ffffff");
      r(0, 101, w, 43, "#d8a870");
      for (let x = 0; x < w; x += 20) r(x, 110, 1, 34, "#b88850");
      r(0, 108, w, 2, "#ffffff");
      for (let x = 6; x < w; x += 118) bunting(r, x, 8, 100);
      level.platforms.filter((q2) => q2.id !== "f").forEach((q2) => band(r, q2, th));
    } else if (t === "sun-stair") {
      stripes(r, w, h, "#ffdbe6", "#ffd0de");
      for (let y = 40; y < h; y += 72) {
        r(0, y, w, 3, "#ffffff");
      }
      for (let x = 6, i = 0; x < w; x += 118, i++) {
        bunting(r, x, 4, 100);
        bunting(r, x + 40, 148, 100);
      }
      for (let x = 22, i = 0; x < w; x += 58, i++) for (const y of [26, 132, 218, 268]) flower(r, x + y % 3 * 9, y + i % 2 * 8, "#ffffff", "#ffc4da");
      level.platforms.forEach((p) => band(r, p, th));
    } else if (t === "sun-pond") {
      sky(K2, w, h);
      cloud(K2, 40, 24, 1);
      cloud(K2, 300, 18, 1.2);
      cloud(K2, 540, 28, 0.9);
      hills(K2, w, 70);
      r(0, 108, w, 36, "#5ac0ee");
      for (let y = 114; y < 144; y += 8) for (let x = y % 16; x < w; x += 34) r(x, y, 10, 1, "#c8efff");
      for (let x = 2; x < w; x += 47) {
        const y = 130 + x % 3 * 4;
        disc(K2, x + 8, y, 7, "#3fa85a");
        r(x + 8, y - 1, 8, 2, "#5ac0ee");
        if (x % 2) flower(r, x + 4, y - 4, "#ffffff", "#ffd25a");
        r(x + 26, 112, 1, 12, "#3f9a4a");
        r(x + 25, 110, 3, 5, "#a86a3a");
      }
      level.platforms.forEach((p) => {
        r(p.x1 - 3, p.y - 1, p.x2 - p.x1 + 6, 145 - p.y, "#6fd06a");
        r(p.x1 - 3, p.y - 1, p.x2 - p.x1 + 6, 3, "#a8ec8a");
        r(p.x1 - 3, p.y + 12, p.x2 - p.x1 + 6, 133 - p.y, "#c8884a");
        for (let x = p.x1 + 8; x < p.x2 - 4; x += 26) flower(r, x, p.y + 5, PETALS[(x / 26 | 0) % 5]);
      });
    } else if (t === "sun-maze") {
      sky(K2, w, h);
      cloud(K2, 80, 30, 1);
      cloud(K2, 420, 20, 1.1);
      cloud(K2, 250, 14, 0.8);
      for (let x = 0; x < w; x += 16) {
        disc(K2, x + 8, 96 + (x % 32 ? 0 : 6), 12, "#6fc85a");
      }
      r(0, 98, w, h - 98, "#5ab84a");
      hedgeRows(r, w, h);
      topiary(K2, r, 214, 254, true);
      topiary(K2, r, 486, 182, true);
      topiary(K2, r, 196, 110, false);
      topiary(K2, r, 600, 254, true);
      topiary(K2, r, 410, 254, false);
      r(327, 174, 6, 8, "#2f8a3a");
      level.platforms.forEach((p) => band(r, p, th));
    } else if (t === "sun-grotto") {
      sky(K2, w, 130);
      cloud(K2, 30, 30, 1);
      cloud(K2, 320, 22, 0.9);
      cloud(K2, 560, 34, 1);
      hills(K2, w, 62);
      r(0, 108, w, 36, "#6fd06a");
      r(0, 108, w, 2, "#a8ec8a");
      for (let x = 16; x < w - 70; x += 34) flower(r, x, 112 + x % 3 * 2, PETALS[x % 5]);
      r(0, 126, w, h - 126, "#c8884a");
      for (let x = 8; x < w; x += 29) {
        r(x, 134 + x % 5 * 3, 4, 3, "#a86a3a");
      }
      cave(K2, r, 214, w, 138, h);
      r(0, 138, 214, h - 138, "#c8884a");
      for (let y = 150; y < h; y += 22) for (let x = y % 44 ? 12 : 30; x < 190; x += 46) r(x, y, 7, 4, "#a86a3a");
      r(200, 106, 30, 160, "#4a3a6a");
      r(198, 106, 2, 150, "#ffffff");
      r(230, 106, 2, 150, "#ffffff");
      r(634, 108, 34, 34, "#5a4888");
      r(634, 108, 2, 34, "#ffffff");
      r(666, 108, 2, 34, "#ffffff");
      level.platforms.filter((p) => p.id !== "t").forEach((p) => band(r, p, th));
    } else {
      sky(K2, w, h);
      ["#ff8aa0", "#ffb86a", "#ffe47a", "#9fe08a", "#8fd4ff"].forEach((c, i) => {
        K2.strokeStyle = c;
        K2.lineWidth = 5;
        K2.beginPath();
        K2.arc(w * 0.62, 150, 128 - i * 5, Math.PI, 0);
        K2.stroke();
      });
      cloud(K2, 60, 30, 1.1);
      cloud(K2, 420, 24, 1);
      cloud(K2, 610, 46, 0.8);
      for (let x = 100; x < w; x += 200) bunting(r, x, 14, 110);
      level.platforms.forEach((p) => {
        r(p.x1 - 3, p.y - 1, p.x2 - p.x1 + 6, 145 - p.y, "#fdf0e0");
        r(p.x1 - 3, p.y - 1, p.x2 - p.x1 + 6, 3, "#ffd25a");
        for (let x = p.x1 + 2; x < p.x2 - 4; x += 14) {
          r(x, p.y + 6, 6, 22, "#ffffff");
          r(x + 6, p.y + 6, 1, 22, "#d8c0a8");
        }
        r(p.x1 - 3, p.y + 28, p.x2 - p.x1 + 6, 4, "#ff9ac0");
      });
    }
    level.links.forEach((lk) => link(r, K2, lk, pl(lk.a.p), pl(lk.b.p)));
    const first = ["window", "banner", "gearwall", "portraits", "tapestry"];
    level.decor.filter((d) => first.includes(d.t)).forEach((d) => DRAW[d.t] && DRAW[d.t](r, K2, d));
    level.decor.filter((d) => !first.includes(d.t)).forEach((d) => DRAW[d.t] && DRAW[d.t](r, K2, d));
    return cv2;
  }
  function critters(K2, t, x0, x1, y0, hd) {
    const r = R(K2);
    for (let i = 0, x = x0; x < x1; x += 190, i++) {
      const kind = 1 + i % 2, cx = x + 70 + Math.sin(t / 130 + i * 2) * 46, cy = y0 + 22 + i % 2 * 14 + Math.sin(t / 34 + i) * 6, f = Math.floor(t / 10 + i) % 2;
      if (hd) {
        if (kind === 1) hdBird(K2, cx, cy, f);
        else hdBee(K2, cx, cy, f);
        continue;
      }
      if (kind === 1) {
        r(cx - 3, cy, 7, 4, "#4aa8f0");
        r(cx + 3, cy - 2, 3, 3, "#4aa8f0");
        r(cx + 6, cy - 1, 2, 1, "#ffb03a");
        r(cx + 4, cy - 1, 1, 1, "#1a1028");
        r(cx - 2, f ? cy - 3 : cy + 2, 3, 3, "#2a80c8");
      } else {
        r(cx - 2, cy, 5, 4, "#ffd25a");
        r(cx - 1, cy, 1, 4, "#3a2a2a");
        r(cx + 1, cy, 1, 4, "#3a2a2a");
        r(cx - 2, cy - (f ? 2 : 3), 2, 2, "#ffffff");
        r(cx + 1, cy - (f ? 3 : 2), 2, 2, "#ffffff");
      }
    }
  }
  function sunnyMotion(K2, level, t, hd) {
    const r = R(K2);
    level.links.forEach((lk) => {
      if (lk.type !== "ride") return;
      const A = level.platforms.find((p) => p.id === lk.a.p), B = level.platforms.find((p) => p.id === lk.b.p), mx = (lk.a.x + lk.b.x) / 2, my = (A.y + B.y) / 2, sw = Math.sin(t / 40 + mx) * 6;
      if (hd) {
        hdSwing(K2, mx, my, sw);
        return;
      }
      r(mx - 9 + sw, my + 8, 18, 4, "#c8884a");
      r(mx - 8 + sw * 0.6, my - 6, 1, 14, "#3f9a4a");
      r(mx + 7 + sw * 0.6, my - 6, 1, 14, "#3f9a4a");
      flower(r, mx - 3 + sw, my + 11, "#ff7fb0");
    });
    level.decor.forEach((d) => {
      if (d.t === "window") {
        const y = (d.y == null ? 14 : d.y) + (d.h || 70);
        for (let i = 0; i < 4; i++) {
          const p = (t + i * 70) % 280 / 280;
          r(d.x + 20 + p * 44, y + p * 34 + Math.sin(t / 30 + i) * 3, 1, 1, "rgba(255,255,255," + (Math.sin(p * Math.PI) * 0.9).toFixed(2) + ")");
        }
      }
      if (d.t === "torch") glow(K2, d.x + 2, d.y + 1, 14, "rgba(160,240,255," + (0.18 + Math.sin(t / 30 + d.x) * 0.06).toFixed(3) + ")");
      if (d.t === "fireplace") for (let i = 0; i < 3; i++) flower(r, d.x + 16 + i * 14, 92 + Math.round(Math.sin(t / 40 + i)), PETALS[i + 1]);
    });
    const h = level.h || H;
    for (let y = 0; y + H <= h; y += H - 8) critters(K2, t + y * 7, 0, level.w, y + (level.theme === "sun-grotto" && y ? 20 : 0), hd);
  }

  // ../js/levels.js
  var LEVELS = [
    {
      id: 1,
      theme: "hall",
      name: "Moonlit Hall",
      item: "Moon Key",
      w: 512,
      h: 144,
      start: { p: "a", x: 40 },
      story: "Grandpa Dracula is in a grumpy mood. The sun comes up soon and he cannot find his sunglasses! Find the pieces of the Moon Key to open the way.",
      egg: { id: "note", p: "a", hit: [262, 64, 18, 20], cx: 271, clue: "A tiny note is hidden in the wall: Grandpa was last seen reading in the library.", riddle: 1 },
      intro: "Welcome to my manor, little one! Tap the glowing things to find the pieces of the Moon Key.",
      platforms: [{ id: "a", x1: 10, x2: 502, y: 110 }],
      links: [],
      decor: [
        { t: "banner", x: 13 },
        { t: "window", x: 64 },
        { t: "sconce", x: 44, y: 44 },
        { t: "cat", x: 113 },
        { t: "sconce", x: 158, y: 44 },
        { t: "shelf", x: 176 },
        { t: "candelabra", x: 232 },
        { t: "sconce", x: 276, y: 44 },
        { t: "window", x: 300 },
        { t: "sconce", x: 346, y: 44 },
        { t: "armor", x: 356 },
        { t: "banner", x: 392 },
        { t: "sconce", x: 428, y: 44 },
        { t: "door", x: 440 },
        { t: "sconce", x: 484, y: 44 }
      ],
      hotspots: [
        { id: "cat", games: ["stars", "spell"], p: "a", hit: [108, 14, 46, 54], cx: 131, glow: [131, 42, 28] },
        { id: "book", games: ["spell", "wizard"], p: "a", hit: [176, 30, 34, 70], cx: 193, glow: [192, 48, 12] },
        { id: "candles", games: ["count", "order"], p: "a", hit: [228, 52, 34, 50], cx: 244, glow: [244, 70, 20] },
        { id: "armor", games: ["order", "count"], p: "a", hit: [352, 48, 28, 54], cx: 366, glow: [366, 76, 22] }
      ],
      monster: { type: "bat", games: ["basket", "add"], p: "a", x: 416, y: 62, blockX: 394, dir: "right", size: 2, patrol: [270, 470] },
      exit: { kind: "door", p: "a", cx: 455, hit: [436, 36, 38, 66], x: 440 }
    },
    {
      id: 2,
      theme: "library",
      name: "Library",
      item: "Book Key",
      w: 640,
      h: 144,
      start: { p: "f", x: 40 },
      story: "The Moon Key worked! Grandpa Dracula loves to read at night, so the sunglasses might be somewhere in the library. Make the Book Key to move on.",
      egg: { id: "bookmark", p: "f", hit: [186, 88, 20, 22], cx: 196, clue: "A bookmark slips out of a book: He ran up the grand stairs, chased by a hungry bookworm!", riddle: 2 },
      intro: "Shh, this is my library! Find the pieces of the Book Key. Climb the ladder to reach the desk.",
      platforms: [{ id: "f", x1: 10, x2: 630, y: 110 }, { id: "l", x1: 360, x2: 600, y: 62 }],
      links: [{ id: "lad", type: "ladder", a: { p: "f", x: 380 }, b: { p: "l", x: 380 }, auto: false }],
      decor: [
        { t: "lamp", x: 40 },
        { t: "bigshelf", x: 80 },
        { t: "lamp", x: 168 },
        { t: "globe", x: 222 },
        { t: "lamp", x: 300 },
        { t: "loft", x: 360, w: 240, y: 62 },
        { t: "fireplace", x: 446 },
        { t: "desk", x: 500, y: 62 },
        { t: "shelfdoor", x: 604 }
      ],
      hotspots: [
        { id: "shelf", games: ["wizard", "stars"], p: "f", hit: [78, 22, 66, 84], cx: 111, glow: [111, 58, 20] },
        { id: "globe", games: ["add", "count"], p: "f", hit: [214, 62, 44, 48], cx: 236, glow: [236, 84, 18] },
        { id: "fire", games: ["count", "add"], p: "f", hit: [444, 72, 64, 38], cx: 476, glow: [476, 94, 22] },
        { id: "ink", games: ["spell", "wizard"], p: "l", hit: [496, 34, 46, 28], cx: 520, glow: [520, 50, 16] }
      ],
      monster: { type: "worm", games: ["stars", "wizard"], p: "f", x: 586, y: 96, blockX: 566, dir: "right", patrol: [340, 600] },
      exit: { kind: "door", p: "f", cx: 616, hit: [600, 54, 34, 56], x: 604 }
    },
    {
      id: 3,
      theme: "stair",
      name: "Grand Stairwell",
      item: "Lantern",
      w: 640,
      h: 288,
      start: { p: "f1", x: 40 },
      story: "Up the grand stairs we go! A bookworm chased Grandpa up here, and he may have dropped his sunglasses. Find the pieces of the Lantern.",
      egg: { id: "whisper", p: "f3", hit: [214, 84, 22, 22], cx: 225, clue: "A portrait whispers: He went out to the ramparts to look at the moon.", riddle: 3 },
      intro: "Up we go! Climb the grand stairs and find the pieces of the Lantern.",
      platforms: [{ id: "f1", x1: 10, x2: 250, y: 254 }, { id: "f2", x1: 370, x2: 630, y: 182 }, { id: "f3", x1: 10, x2: 510, y: 110 }],
      links: [
        { id: "s1", type: "stairs", a: { p: "f1", x: 250 }, b: { p: "f2", x: 370 }, auto: true },
        { id: "s2", type: "stairs", a: { p: "f2", x: 630 }, b: { p: "f3", x: 510 }, auto: true }
      ],
      decor: [
        { t: "window", x: 30, y: 150, h: 96 },
        { t: "portraits", x: 70, y: 196 },
        { t: "chandelier", x: 446, y: 128 },
        { t: "window", x: 400, y: 70, h: 100 },
        { t: "tapestry", x: 556, y: 116 },
        { t: "window", x: 100, y: 10, h: 90 },
        { t: "mirror", x: 280, y: 36 },
        { t: "lantern", x: 20, y: 70 },
        { t: "door", x: 24 },
        { t: "sconce", x: 200, y: 44 },
        { t: "sconce", x: 380, y: 44 }
      ],
      hotspots: [
        { id: "portraits", games: ["order", "add"], p: "f1", hit: [66, 190, 150, 60], cx: 140, glow: [140, 220, 46] },
        { id: "chandelier", games: ["minus", "count"], p: "f2", hit: [446, 120, 70, 44], cx: 480, glow: [480, 142, 26] },
        { id: "tapestry", games: ["wizard", "stars"], p: "f2", hit: [552, 112, 50, 70], cx: 578, glow: [578, 146, 22] },
        { id: "mirror", games: ["oddOneOut", "order"], p: "f3", hit: [276, 32, 46, 70], cx: 300, glow: [300, 66, 26] }
      ],
      monster: { type: "knight", games: ["give", "minus"], p: "f3", x: 146, y: 82, blockX: 172, dir: "left", patrol: [90, 300] },
      exit: { kind: "door", p: "f3", cx: 40, hit: [18, 36, 44, 74], x: 24, style: "landing" }
    },
    {
      id: 4,
      theme: "ramparts",
      name: "Ramparts",
      item: "Bat Wings",
      w: 704,
      h: 144,
      start: { p: "p1", x: 40 },
      story: "The cold night air! Grandpa came out to the ramparts to look at the moon. Hop along the wall and find the Bat Wings.",
      egg: { id: "crow", p: "p3", hit: [496, 88, 22, 22], cx: 507, clue: "A friendly crow caws: He dropped something near the old clock tower!", riddle: 4 },
      intro: "Fresh night air! Hop along the castle walls and find the Bat Wings.",
      platforms: [{ id: "p1", x1: 10, x2: 210, y: 110 }, { id: "p2", x1: 240, x2: 380, y: 100 }, { id: "p3", x1: 410, x2: 530, y: 110 }, { id: "p4", x1: 560, x2: 692, y: 100 }],
      links: [
        { id: "h1", type: "hop", a: { p: "p1", x: 210 }, b: { p: "p2", x: 240 }, auto: true },
        { id: "h2", type: "hop", a: { p: "p2", x: 380 }, b: { p: "p3", x: 410 }, auto: true },
        { id: "h3", type: "hop", a: { p: "p3", x: 530 }, b: { p: "p4", x: 560 }, auto: true }
      ],
      decor: [{ t: "flags", x: 84, y: 110 }, { t: "cannon", x: 270, y: 100 }, { t: "vane", x: 452, y: 110 }, { t: "nest", x: 584, y: 100 }, { t: "gapsign", x: 664, y: 100 }],
      hotspots: [
        { id: "flags", games: ["pattern", "count"], p: "p1", hit: [84, 24, 62, 58], cx: 112, glow: [114, 46, 28] },
        { id: "balls", games: ["add", "minus"], p: "p2", hit: [272, 68, 52, 32], cx: 296, glow: [298, 86, 18] },
        { id: "vane", games: ["stars", "wizard"], p: "p3", hit: [452, 28, 38, 82], cx: 470, glow: [470, 56, 18] },
        { id: "nest", games: ["count", "order"], p: "p4", hit: [582, 16, 50, 84], cx: 606, glow: [606, 40, 20] }
      ],
      monster: { type: "gargoyle", games: ["spell", "stars"], p: "p4", x: 650, y: 72, blockX: 640, dir: "right", patrol: [578, 676] },
      exit: { kind: "glide", p: "p4", cx: 684, hit: [664, 40, 40, 60], x: 672 }
    },
    {
      id: 5,
      theme: "clock",
      name: "Clock Tower",
      item: "Brass Gear",
      w: 672,
      h: 288,
      start: { p: "a", x: 40 },
      story: "Tick tock! Grandpa passed through the clock tower, and something fell here. Ride the gears up and find the Brass Gear.",
      egg: { id: "cog", p: "a", hit: [132, 230, 22, 24], cx: 143, clue: "A tiny gear box clicks open: The glasses fell down the old well when the clock struck!", riddle: 5 },
      intro: "Tick tock! Ride the gears up the tower and find the Brass Gear pieces.",
      platforms: [{ id: "a", x1: 10, x2: 170, y: 254 }, { id: "b", x1: 250, x2: 440, y: 182 }, { id: "c", x1: 520, x2: 660, y: 110 }],
      links: [
        { id: "r1", type: "ride", a: { p: "a", x: 170 }, b: { p: "b", x: 250 }, auto: true },
        { id: "r2", type: "ride", a: { p: "b", x: 440 }, b: { p: "c", x: 520 }, auto: true }
      ],
      decor: [{ t: "pendulum", x: 90, y: 160 }, { t: "clockface", x: 330, y: 138 }, { t: "bellrope", x: 410, y: 100 }, { t: "gearbox", x: 554, y: 96 }, { t: "gearwall", x: 60, y: 60 }, { t: "gearwall", x: 470, y: 230 }, { t: "liftdoor", x: 636, y: 110 }],
      hotspots: [
        { id: "pendulum", games: ["order", "add"], p: "a", hit: [64, 160, 52, 94], cx: 90, glow: [90, 214, 24] },
        { id: "clock", games: ["clock", "order"], p: "b", hit: [296, 106, 68, 68], cx: 330, glow: [330, 140, 32] },
        { id: "rope", games: ["minus", "count"], p: "b", hit: [398, 104, 26, 78], cx: 410, glow: [410, 150, 14] },
        { id: "gearbox", games: ["pattern", "oddOneOut"], p: "c", hit: [548, 70, 44, 40], cx: 570, glow: [570, 92, 18] }
      ],
      monster: { type: "owl", games: ["wizard", "stars"], p: "c", x: 628, y: 78, blockX: 610, dir: "right", patrol: [536, 646] },
      exit: { kind: "lift", p: "c", cx: 646, hit: [630, 60, 34, 50], x: 636 }
    },
    {
      id: 6,
      theme: "dungeon",
      name: "Dungeon",
      item: "Moon Potion",
      w: 704,
      h: 288,
      start: { p: "t", x: 40 },
      story: "Down the well and into the dungeon. The sunglasses fell all the way down here. Find the Moon Potion to grow a vine and climb back out.",
      egg: { id: "bone", p: "d", hit: [486, 232, 20, 22], cx: 496, clue: "A friendly skeleton rattles: A bat carried them up to the rooftop. Hurry before sunrise!", riddle: 6 },
      intro: "Down the well we go! Look for the glowing maze, and find the pieces of the Moon Potion.",
      platforms: [{ id: "t", x1: 10, x2: 200, y: 110 }, { id: "d", x1: 230, x2: 650, y: 254 }, { id: "v", x1: 650, x2: 692, y: 110 }],
      links: [
        { id: "well", type: "well", a: { p: "t", x: 200 }, b: { p: "d", x: 230 }, auto: true },
        { id: "vine", type: "vine", a: { p: "d", x: 650 }, b: { p: "v", x: 650 }, auto: false, locked: true }
      ],
      decor: [{ t: "well", x: 150 }, { t: "torch", x: 50, y: 60 }, { t: "cell", x: 520, y: 176 }, { t: "potions", x: 350, y: 188 }, { t: "skullcandles", x: 444, y: 200 }, { t: "dmap", x: 268, y: 184 }, { t: "torch", x: 326, y: 190 }, { t: "torch", x: 600, y: 190 }],
      hotspots: [
        { id: "map", games: ["maze", "maze"], p: "d", hit: [266, 182, 48, 44], cx: 290, glow: [290, 204, 20] },
        { id: "potions", games: ["basket", "count"], p: "d", hit: [348, 186, 44, 68], cx: 370, glow: [370, 222, 22] },
        { id: "skulls", games: ["count", "order"], p: "d", hit: [440, 200, 36, 54], cx: 458, glow: [458, 226, 18] },
        { id: "cell", games: ["spell", "wizard"], p: "d", hit: [518, 176, 48, 78], cx: 542, glow: [542, 216, 26] }
      ],
      monster: { type: "skeleton", games: ["add", "minus"], p: "d", x: 624, y: 222, blockX: 604, dir: "right", patrol: [330, 632] },
      exit: { kind: "vine", p: "d", cx: 650, hit: [630, 110, 40, 144], x: 650, link: "vine" }
    },
    {
      id: 7,
      theme: "roof",
      name: "Rooftop",
      item: "Sunglasses",
      w: 672,
      h: 144,
      start: { p: "r1", x: 40 },
      story: "The rooftop at last, and the sky is turning pink! Grandpa Dracula is waiting. Find the clues, then solve his sunglasses puzzle before the sun comes up.",
      egg: { id: "sunkey", p: "r1", hit: [172, 90, 22, 22], cx: 183, clue: "A tiny sun charm: Grandpa hid his glasses so the sun could not find him. Silly Grandpa!", riddle: 7 },
      intro: "The rooftop! Grandpa Dracula lost his sunglasses. Help him find them before sunrise.",
      platforms: [{ id: "r1", x1: 10, x2: 200, y: 110 }, { id: "r2", x1: 230, x2: 380, y: 98 }, { id: "r3", x1: 410, x2: 650, y: 110 }],
      links: [
        { id: "h1", type: "hop", a: { p: "r1", x: 200 }, b: { p: "r2", x: 230 }, auto: true },
        { id: "h2", type: "hop", a: { p: "r2", x: 380 }, b: { p: "r3", x: 410 }, auto: true }
      ],
      decor: [{ t: "chimney", x: 118, y: 110 }, { t: "weathercat", x: 262, y: 98 }, { t: "moondial", x: 334, y: 98 }, { t: "telescope", x: 430, y: 110 }, { t: "batchoir", x: 500, y: 110 }, { t: "sunrise", x: 620, y: 110 }],
      hotspots: [
        { id: "chimney", games: ["count", "order"], p: "r1", hit: [114, 44, 52, 66], cx: 140, glow: [140, 70, 24] },
        { id: "cat", games: ["stars", "wizard"], p: "r2", hit: [256, 46, 40, 52], cx: 276, glow: [276, 70, 18] },
        { id: "dial", games: ["clock", "order"], p: "r2", hit: [330, 58, 44, 40], cx: 352, glow: [352, 80, 18] },
        { id: "scope", games: ["oddOneOut", "pattern"], p: "r3", hit: [426, 50, 46, 60], cx: 450, glow: [450, 80, 20] },
        { id: "choir", games: ["spell", "wizard"], p: "r3", hit: [496, 26, 60, 84], cx: 526, glow: [526, 56, 26] }
      ],
      monster: { type: "dracula", games: [["bossSun", "count", "glasses"]], p: "r3", x: 606, y: 70, blockX: 584, dir: "right", boss: true, patrol: [432, 628] },
      exit: { kind: "ending", p: "r3", cx: 630, hit: [600, 40, 50, 70], x: 620 }
    }
  ];

  // ../js/levels-sunny.js
  var TXT = [
    {
      theme: "sun-hall",
      name: "Sunshine Hallway",
      item: "Sun Key",
      story: "Good morning! Princess Sunbeam cannot find her crown, and the Flower Festival starts today. Follow the petals down the sunny hallway and find the pieces of the Sun Key.",
      intro: "Good morning! Tap the glowing things to find the pieces of the Sun Key.",
      egg: { id: "acorn", clue: "A golden acorn hides behind the flower vase! A note says: the petals went past the library window." },
      games: { cat: ["count", "basket"], book: ["add", "count"], candles: ["basket", "add"], armor: ["order", "count"] },
      mid: "A petal landed right on Flora\u2019s nose. She says the princess was smelling flowers here.",
      thanks: "Flora flutters happily: Good luck, friend!",
      monster: { type: "flora", games: ["basket", "add"] }
    },
    {
      theme: "sun-library",
      name: "Window Library",
      item: "Storybook Key",
      story: "The hall door opened! Professor Chirp saw something shiny from the library window. Find the pieces of the Storybook Key.",
      intro: "Tweet tweet! Find the pieces of the Storybook Key. Climb the white ladder to the reading nook.",
      egg: { id: "silver", clue: "A silver bookmark slides out of a storybook. It says: the petals floated up the stairs!" },
      games: { shelf: ["wizard", "stars"], globe: ["stars", "spell"], fire: ["stars", "wizard"], ink: ["spell", "wizard"] },
      mid: "Professor Chirp flips a page: the crown was last seen sparkling near the stairs.",
      thanks: "Tweet! Professor Chirp gives you a gold star for reading.",
      monster: { type: "chirp", y: 78, games: ["stars", "wizard"] }
    },
    {
      theme: "sun-stair",
      name: "Grand Sunny Stairs",
      item: "Lantern",
      story: "Up we go! The petals lead up the stairs. Sir Ladybug needs help with the party plates. Find the pieces of the Lantern.",
      intro: "At your service! Climb the sunny stairs and find the pieces of the Lantern.",
      egg: { id: "pearl", clue: "A pearl button was under the top step! Sir Ladybug says: the petals blew out to the garden." },
      games: { portraits: ["order", "add"], chandelier: ["minus", "count"], tapestry: ["give", "minus"], mirror: ["oddOneOut", "order"] },
      mid: "Sir Ladybug bows: The party plates are nearly ready!",
      thanks: "Sir Ladybug salutes: Well done, brave friend!",
      monster: { type: "ladybug", y: 82, games: ["give", "minus"] }
    },
    {
      theme: "sun-pond",
      name: "Lily Pond Garden",
      item: "Garden Key",
      story: "Out into the garden! Lily the Swan saw the petals cross the pond. Hop over and find the pieces of the Garden Key.",
      intro: "Splish, splash! Hop over the water and find the pieces of the Garden Key.",
      egg: { id: "ring", clue: "A tiny ring sparkles under a lily pad! Lily says: try the hedge maze next." },
      games: { flags: ["spell", "stars"], balls: ["stars", "wizard"], vane: ["wizard", "spell"], nest: ["pattern", "count"] },
      mid: "Ripples on the pond! Lily saw something gold hop by.",
      thanks: "Lily the Swan flaps: You hop almost as well as a frog!",
      monster: { type: "swan", y: 72, games: ["spell", "stars"] }
    },
    {
      theme: "sun-maze",
      name: "Hedge Maze",
      item: "Rose Compass",
      story: "The hedge maze is tall and twisty. Starlight the Unicorn knows the way, if you can help find it. Find the pieces of the Rose Compass.",
      intro: "Neigh! Follow me! Look for the glowing maze, and find the pieces of the Rose Compass.",
      egg: { id: "horseshoe", clue: "A lucky horseshoe was waiting in a dead end! Starlight says: a petal fell down the wishing well." },
      games: { pendulum: ["stars", "spell"], clock: ["maze", "maze"], rope: ["wizard", "stars"], gearbox: ["pattern", "oddOneOut"] },
      mid: "Starlight stamps a hoof: the flowers in the maze are pointing the way!",
      thanks: "Starlight tosses her mane: You found the way!",
      monster: { type: "unicorn", y: 78, games: ["maze"] }
    },
    {
      theme: "sun-grotto",
      name: "Wishing Well Grotto",
      item: "Sunbeam Potion",
      story: "A petal fell down the wishing well! Find the pieces of the Sunbeam Potion to grow a flower vine back up.",
      intro: "Ting, ting! Find the pieces of the Sunbeam Potion to grow the flower vine.",
      egg: { id: "coin", clue: "A wishing coin glints beside the well! Twinkle says: the princess is waiting at the top of the castle." },
      games: { cell: ["add", "minus"], potions: ["basket", "count"], skulls: ["count", "order"], map: ["minus", "add"] },
      mid: "Twinkle glows: the well water is sparkling. We are close!",
      thanks: "Twinkle chimes: Ting, ting! Up you go!",
      monster: { type: "twinkle", y: 222, games: ["add", "minus"] }
    },
    {
      theme: "sun-balcony",
      name: "Princess Balcony",
      item: "Crown",
      story: "The top of the castle at last! Princess Sunbeam is waiting. Solve her crown puzzle so the Flower Festival can begin.",
      intro: "The balcony! Princess Sunbeam needs her crown. Help her before the festival starts.",
      egg: { id: "locket", clue: "A heart locket hangs on the railing! Inside is a picture of all your new friends." },
      games: { chimney: ["count", "order"], cat: ["stars", "wizard"], dial: ["clock", "order"], scope: ["oddOneOut", "pattern"], choir: ["spell", "wizard"] },
      mid: "Princess Sunbeam smiles: I can hear the festival music starting!",
      thanks: "Princess Sunbeam says: My crown! Thank you, my friend!",
      monster: { type: "sunbeam", y: 70, games: [["bossCrown", "count", "crowns"]] }
    }
  ];
  var SUNNY = LEVELS.map((L, i) => {
    const t = TXT[i];
    return Object.assign({}, L, {
      sunny: true,
      theme: t.theme,
      name: t.name,
      item: t.item,
      story: t.story,
      intro: t.intro,
      mid: t.mid,
      thanks: t.thanks,
      egg: Object.assign({}, L.egg, t.egg, { riddle: L.id }),
      hotspots: L.hotspots.map((h) => Object.assign({}, h, { games: t.games[h.id] })),
      monster: Object.assign({}, L.monster, t.monster)
    });
  });

  // ../js/world.js
  var sunny = () => data.world === "sunny";
  var wk = world;

  // ../js/rooms.js
  function makeCanvas(w, h) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c;
  }
  var DRAW2 = {
    banner(r, K2, d) {
      const x = d.x;
      r(x, 5, 22, 2, "#c89a3a");
      r(x + 3, 7, 16, 44, "#5a1430");
      r(x + 15, 7, 4, 44, "#43102a");
      r(x + 3, 51, 6, 4, "#5a1430");
      r(x + 13, 51, 6, 4, "#43102a");
      r(x + 3, 8, 16, 1, "#c89a3a");
      r(x + 7, 24, 8, 3, "#c89a3a");
      r(x + 4, 23, 3, 2, "#c89a3a");
      r(x + 15, 23, 3, 2, "#c89a3a");
      r(x + 9, 22, 1, 2, "#c89a3a");
      r(x + 12, 22, 1, 2, "#c89a3a");
    },
    window(r, K2, d) {
      const x = d.x, y = d.y == null ? 14 : d.y, h = d.h || 70, by = y + h;
      K2.fillStyle = "rgba(190,200,255,0.07)";
      K2.beginPath();
      K2.moveTo(x, by);
      K2.lineTo(x + 32, by);
      K2.lineTo(x + 86, by + 60);
      K2.lineTo(x + 32, by + 60);
      K2.fill();
      win(r, x, y, 32, h, "#4a4268", "#1a2050", ["#3a2a6a", "#1f4a5a", "#5a2a4a", "#2a3a6a"], "#120e20");
      r(x + 13, y + 7, 6, 6, "#f2ecd0");
      r(x + 12, y + 8, 8, 4, "#f2ecd0");
      r(x + 15, y + 8, 2, 2, "#d8d0b0");
      r(x - 4, by, 40, 3, "#4a4268");
    },
    sconce(r, K2, d) {
      sconceStatic(r, d.x, d.y);
    },
    cat(r, K2, d) {
      const x = d.x;
      r(x, 19, 36, 46, "#8a6a2a");
      r(x + 1, 20, 34, 44, "#8a6a2a");
      r(x + 2, 21, 32, 42, "#c89a3a");
      r(x + 4, 23, 28, 38, "#6a4a1a");
      r(x + 5, 24, 26, 36, "#1f2e3a");
      r(x + 11, 41, 14, 19, "#1a1a24");
      r(x + 12, 30, 12, 11, "#1a1a24");
      r(x + 12, 28, 3, 3, "#1a1a24");
      r(x + 21, 28, 3, 3, "#1a1a24");
      r(x + 14, 34, 2, 2, "#9ff06a");
      r(x + 20, 34, 2, 2, "#9ff06a");
      r(x + 17, 38, 2, 1, "#ff9ac0");
      r(x + 10, 41, 16, 3, "#e8e4ee");
      r(x + 10, 43, 16, 1, "#bfb8cc");
      r(x + 12, 7, 12, 11, "#f4f0ff");
      r(x + 17, 9, 2, 5, "#5a2a8a");
      r(x + 17, 15, 2, 1, "#5a2a8a");
      r(x + 16, 18, 3, 1, "#f4f0ff");
      r(x + 17, 19, 1, 1, "#f4f0ff");
    },
    shelf(r, K2, d) {
      const x = d.x;
      r(x, 32, 34, 68, "#3a2418");
      const bc = ["#6a1a2a", "#1f4a5a", "#5a4a1a", "#3a2a6a", "#2a4a2a"];
      [36, 52, 68, 84].forEach((sy, si) => {
        r(x + 2, sy, 30, 14, "#20140c");
        for (let bx = x + 3, j = 0; bx < x + 30; bx += 3, j++) {
          const hh = 9 + (j + si) % 3 * 2;
          r(bx, sy + 14 - hh, 2, hh, si === 1 && j === 4 ? "#4ab0d0" : bc[(j + si) % 5]);
        }
        r(x, sy + 14, 34, 2, "#5a3a24");
      });
      r(x + 10, 27, 7, 5, "#e8e4d8");
      r(x + 11, 29, 2, 1, "#120e20");
      r(x + 14, 29, 2, 1, "#120e20");
      r(x + 12, 31, 3, 1, "#c8c2b4");
    },
    candelabra(r, K2, d) {
      const x = d.x;
      r(x + 10, 62, 4, 34, "#a08a50");
      r(x + 4, 96, 16, 3, "#7a6a40");
      r(x + 2, 99, 20, 2, "#5a4a28");
      r(x + 8, 76, 8, 2, "#c89a3a");
      r(x + 2, 60, 20, 2, "#c89a3a");
      r(x + 2, 56, 2, 5, "#c89a3a");
      r(x + 20, 56, 2, 5, "#c89a3a");
      r(x + 11, 54, 2, 7, "#c89a3a");
      [x + 2, x + 11, x + 20].forEach((cx) => {
        r(cx, 48, 2, 8, "#efe6cc");
      });
    },
    armor(r, K2, d) {
      const x = d.x;
      r(x + 2, 98, 16, 3, "#4a4a5a");
      r(x + 5, 80, 10, 18, "#8a8fa8");
      r(x + 12, 80, 3, 18, "#6a6f88");
      r(x + 3, 62, 14, 18, "#a8aec8");
      r(x + 13, 62, 4, 18, "#8a90ac");
      r(x + 1, 64, 3, 12, "#8a8fa8");
      r(x + 16, 64, 3, 12, "#6a6f88");
      r(x + 6, 52, 8, 10, "#b8bed8");
      r(x + 12, 52, 2, 10, "#989ebc");
      r(x + 7, 55, 6, 2, "#1a1a24");
      r(x + 9, 49, 2, 4, "#c8213a");
      r(x + 8, 47, 4, 3, "#c8213a");
      r(x + 8, 66, 4, 4, "#c89a3a");
      r(x + 18, 56, 1, 40, "#6e4426");
      r(x + 17, 52, 3, 5, "#c0c6dc");
    },
    door(r, K2, d) {
      const x = d.x;
      arch(r, x, 38, 30, 62, "#3d3466", 2);
      arch(r, x, 38, 30, 62, "#4a2c1a", 0);
      [x + 7, x + 14, x + 21].forEach((px) => r(px, 46, 1, 54, "#3a2012"));
      r(x, 58, 30, 2, "#2a2a34");
      r(x, 82, 30, 2, "#2a2a34");
      r(x + 18, 66, 6, 8, "#c89a3a");
      r(x + 20, 68, 2, 3, "#120e20");
    }
  };
  var bk = (r, x, y, w, h, c, hi) => {
    r(x, y, w, h, c);
    if (hi) r(x, y, w, 1, hi);
  };
  var BOOKC = ["#6a1a2a", "#1f4a5a", "#5a4a1a", "#3a2a6a", "#2a4a2a", "#8a4a1a"];
  function books2(r, x, y, w, h, seed) {
    for (let bx = x, j = 0; bx < x + w - 2; bx += 3, j++) {
      const hh = h - 2 - (j + seed) % 3 * 2;
      r(bx, y + h - hh, 2, hh, BOOKC[(j + seed) % 6]);
    }
  }
  Object.assign(DRAW2, {
    lamp(r, K2, d) {
      const x = d.x;
      r(x + 2, 52, 3, 58, "#7a6a40");
      r(x - 3, 108, 13, 2, "#5a4a28");
      r(x - 4, 44, 15, 8, "#e8d8a0");
      r(x - 4, 44, 15, 1, "#fff3c0");
    },
    bigshelf(r, K2, d) {
      const x = d.x;
      bk(r, x, 22, 66, 86, "#3a2418", "#5a3a24");
      [28, 48, 68, 88].forEach((sy, i) => {
        r(x + 3, sy, 60, 16, "#20140c");
        books2(r, x + 4, sy, 58, 16, i * 2);
        r(x + 2, sy + 16, 62, 2, "#5a3a24");
      });
      r(x + 36, 49, 4, 2, "#4ab0d0");
      r(x + 30, 69, 3, 10, "#c89a3a");
    },
    globe(r, K2, d) {
      const x = d.x;
      r(x + 20, 100, 4, 8, "#5a3a24");
      r(x + 12, 106, 20, 4, "#5a3a24");
      K2.fillStyle = "#2a6a8a";
      K2.beginPath();
      K2.arc(x + 22, 82, 15, 0, 7);
      K2.fill();
      r(x + 16, 74, 8, 5, "#4a9a4a");
      r(x + 24, 84, 6, 8, "#4a9a4a");
      r(x + 8, 79, 2, 8, "#c89a3a");
      r(x + 34, 79, 2, 8, "#c89a3a");
      r(x + 14, 72, 5, 2, "#fff");
    },
    loft(r, K2, d) {
      const x = d.x, w = d.w, y = d.y;
      r(x, y + 8, w, 6, "#3a2418");
      r(x, y + 8, w, 1, "#5a3a24");
      r(x + 4, y + 14, 5, 110 - y - 14, "#3a2418");
      r(x + w - 9, y + 14, 5, 110 - y - 14, "#3a2418");
      for (let px = x + 20; px < x + w - 12; px += 24) r(px, y + 14, 2, 6, "#5a3a24");
    },
    fireplace(r, K2, d) {
      const x = d.x;
      bk(r, x, 74, 64, 36, "#4a4458", "#6a6478");
      r(x + 8, 84, 48, 26, "#120a0a");
      r(x + 4, 70, 56, 4, "#6a6478");
      r(x + 12, 104, 40, 4, "#3a2a2a");
      r(x + 18, 100, 28, 4, "#5a3a24");
    },
    desk(r, K2, d) {
      const x = d.x, y = d.y;
      r(x, y - 14, 44, 4, "#6a4424");
      r(x + 2, y - 10, 4, 10, "#4a2e18");
      r(x + 38, y - 10, 4, 10, "#4a2e18");
      r(x + 14, y - 22, 14, 8, "#e8e4d8");
      r(x + 18, y - 21, 6, 1, "#8a8a9a");
      r(x + 26, y - 26, 3, 12, "#1a1a24");
      r(x + 25, y - 29, 2, 6, "#e8e4ee");
      r(x + 4, y - 20, 8, 6, "#2a2a4a");
      r(x + 5, y - 19, 6, 1, "#7fe0ff");
    },
    shelfdoor(r, K2, d) {
      const x = d.x;
      bk(r, x, 54, 28, 56, "#3a2418", "#5a3a24");
      [58, 76, 94].forEach((sy, i) => {
        r(x + 2, sy, 24, 14, "#20140c");
        books2(r, x + 3, sy, 22, 14, i);
      });
      r(x + 22, 84, 3, 5, "#c89a3a");
    },
    portraits(r, K2, d) {
      const x = d.x, y = d.y, cols = ["#5a1430", "#1f4a5a", "#3a2a6a"];
      [0, 1, 2].forEach((i) => {
        const px = x + i * 48;
        r(px, y, 38, 46, "#8a6a2a");
        r(px + 3, y + 3, 32, 40, cols[i]);
        r(px + 12, y + 10, 14, 14, "#d8c8b8");
        r(px + 14, y + 14, 3, 3, "#1a1028");
        r(px + 21, y + 14, 3, 3, "#1a1028");
        r(px + 15, y + 20, 8, 2, "#8a2a3a");
        r(px + 8, y + 26, 22, 16, "#14101c");
        r(px + 15, y + 6, 8, 5, i === 1 ? "#c89a3a" : "#2a1638");
      });
    },
    chandelier(r, K2, d) {
      const x = d.x, y = d.y;
      r(x + 34, y - 8, 2, 14, "#7a6a40");
      r(x + 4, y + 6, 62, 4, "#c89a3a");
      r(x + 10, y + 10, 50, 3, "#a08a50");
      r(x + 31, y + 10, 8, 14, "#c89a3a");
      [x + 5, x + 21, x + 49, x + 63].forEach((cx) => {
        r(cx, y - 2, 2, 8, "#efe6cc");
      });
    },
    tapestry(r, K2, d) {
      const x = d.x, y = d.y;
      r(x - 2, y - 2, 46, 3, "#c89a3a");
      r(x, y, 42, 64, "#1f4a5a");
      r(x + 3, y + 3, 36, 58, "#2a6a7a");
      r(x + 16, y + 16, 10, 22, "#ffd25a");
      r(x + 12, y + 24, 18, 6, "#ffd25a");
      r(x + 14, y + 40, 14, 3, "#c89a3a");
      r(x, y + 64, 8, 4, "#1f4a5a");
      r(x + 17, y + 64, 8, 4, "#1f4a5a");
      r(x + 34, y + 64, 8, 4, "#1f4a5a");
    },
    mirror(r, K2, d) {
      const x = d.x, y = d.y;
      K2.fillStyle = "#c89a3a";
      K2.beginPath();
      K2.ellipse(x + 18, y + 32, 20, 33, 0, 0, 7);
      K2.fill();
      K2.fillStyle = "#8fb8d0";
      K2.beginPath();
      K2.ellipse(x + 18, y + 32, 16, 29, 0, 0, 7);
      K2.fill();
      K2.fillStyle = "rgba(255,255,255,0.35)";
      K2.fillRect(x + 8, y + 12, 3, 18);
      K2.fillRect(x + 12, y + 8, 2, 6);
    },
    lantern(r, K2, d) {
      const x = d.x, y = d.y;
      r(x + 7, y - 20, 1, 20, "#7a6a40");
      r(x + 2, y, 12, 3, "#c89a3a");
      r(x + 3, y + 3, 10, 12, "#ffe9a8");
      r(x + 3, y + 3, 1, 12, "#c89a3a");
      r(x + 12, y + 3, 1, 12, "#c89a3a");
      r(x + 2, y + 15, 12, 2, "#c89a3a");
    },
    flags(r, K2, d) {
      const x = d.x, cols = ["#e0364f", "#ffd25a", "#3a7ad0", "#3fb86a", "#a05ae0"];
      r(x, 26, 3, 84, "#6e4426");
      r(x + 58, 26, 3, 84, "#6e4426");
      for (let i = 0; i < 5; i++) {
        const fx = x + 4 + i * 11, fy = 32 + Math.round(Math.sin(i / 4 * Math.PI) * 10);
        r(fx, fy, 1, 1, "#c8b8a0");
        r(fx, fy, 10, 3, cols[i]);
        r(fx + 1, fy + 3, 8, 3, cols[i]);
        r(fx + 2, fy + 6, 6, 3, cols[i]);
        r(fx + 4, fy + 9, 2, 3, cols[i]);
      }
    },
    cannon(r, K2, d) {
      const x = d.x;
      r(x - 14, 90, 30, 10, "#4a4a5a");
      r(x - 16, 84, 22, 8, "#6a6f88");
      r(x - 12, 98, 10, 6, "#3a2a1a");
      r(x + 4, 98, 10, 6, "#3a2a1a");
      [[0, 0], [12, 0], [24, 0], [6, -9], [18, -9], [12, -18]].forEach(([dx, dy]) => {
        K2.fillStyle = "#2a2a34";
        K2.beginPath();
        K2.arc(x + 20 + dx, 95 + dy, 6, 0, 7);
        K2.fill();
        r(x + 17 + dx, 92 + dy, 2, 2, "#6a6f88");
      });
    },
    vane(r, K2, d) {
      const x = d.x;
      r(x + 17, 34, 3, 76, "#4a4a5a");
      r(x + 10, 54, 17, 2, "#4a4a5a");
      r(x + 17, 44, 3, 2, "#c89a3a");
      r(x + 4, 36, 30, 3, "#c89a3a");
      r(x + 30, 32, 6, 11, "#c89a3a");
      r(x + 2, 33, 6, 9, "#c89a3a");
      r(x + 14, 100, 10, 10, "#5a5a6a");
    },
    nest(r, K2, d) {
      const x = d.x;
      r(x + 20, 24, 4, 76, "#6e4426");
      r(x + 8, 18, 28, 4, "#6e4426");
      r(x + 10, 22, 24, 4, "#8a5a34");
      r(x + 12, 26, 20, 3, "#6e4426");
      r(x + 16, 12, 10, 8, "#2a2236");
      r(x + 25, 14, 3, 2, "#ffb347");
      r(x + 20, 14, 1, 1, "#fff");
      r(x + 14, 20, 3, 2, "#2a2236");
      r(x + 2, 100, 40, 3, "#5a5a6a");
    },
    gapsign(r, K2, d) {
      const x = d.x;
      r(x + 6, 80, 2, 20, "#6e4426");
      r(x, 66, 14, 14, "#e8c25a");
      r(x + 6, 70, 2, 6, "#5a1430");
      r(x + 6, 78, 2, 1, "#5a1430");
    },
    pendulum(r, K2, d) {
      const x = d.x;
      bk(r, x - 28, 152, 56, 102, "#4a3a1a", "#7a5a1a");
      r(x - 22, 158, 44, 90, "#1a1408");
      r(x - 4, 150, 8, 6, "#c89a3a");
    },
    clockface(r, K2, d) {
      const cx = d.x, cy = d.y + 2;
      K2.fillStyle = "#7a5a1a";
      K2.beginPath();
      K2.arc(cx, cy, 36, 0, 7);
      K2.fill();
      K2.fillStyle = "#f6efd8";
      K2.beginPath();
      K2.arc(cx, cy, 31, 0, 7);
      K2.fill();
      for (let i = 0; i < 12; i++) {
        const a = i * Math.PI / 6;
        r(Math.round(cx + Math.sin(a) * 26) - 1, Math.round(cy - Math.cos(a) * 26) - 1, 3, 3, "#2a1a3a");
      }
      r(cx - 3, cy - 3, 6, 6, "#c89a3a");
    },
    bellrope(r, K2, d) {
      const x = d.x;
      r(x - 4, 96, 22, 14, "#c89a3a");
      r(x, 100, 14, 10, "#a07a1a");
      r(x + 5, 110, 4, 3, "#5a3a14");
      r(x + 6, 113, 2, 50, "#c8a878");
      r(x + 3, 160, 8, 12, "#a02a3a");
      r(x + 2, 170, 10, 4, "#7a1a2a");
    },
    gearbox(r, K2, d) {
      const x = d.x;
      bk(r, x, 76, 44, 34, "#6a4a1a", "#a07a2a");
      r(x + 2, 80, 40, 3, "#8a6a22");
      r(x + 18, 88, 8, 8, "#e8c25a");
      r(x + 20, 90, 4, 4, "#6a4a1a");
      r(x + 14, 90, 2, 4, "#e8c25a");
      r(x + 28, 90, 2, 4, "#e8c25a");
      r(x + 20, 84, 4, 2, "#e8c25a");
      r(x + 20, 98, 4, 2, "#e8c25a");
    },
    gearwall(r, K2, d) {
      gear(K2, d.x, d.y, 26, 0, "#3a2a14", "#5a4020");
    },
    liftdoor(r, K2, d) {
      const x = d.x;
      bk(r, x - 4, 56, 32, 54, "#6a4a1a", "#a07a2a");
      r(x, 60, 24, 50, "#2a1a08");
      for (let i = 0; i < 6; i++) r(x + 2 + i * 4, 60, 1, 50, "#c89a3a");
      r(x + 10, 52, 4, 4, "#e8c25a");
    },
    torch(r, K2, d) {
      const x = d.x, y = d.y;
      r(x, y + 6, 4, 12, "#6e4426");
      r(x - 2, y + 6, 8, 3, "#7a6a40");
      r(x + 1, y + 2, 2, 4, "#c8a050");
    },
    cell(r, K2, d) {
      const x = d.x, y = d.y;
      bk(r, x - 2, y - 2, 50, 80, "#24303a", "#3a4a58");
      r(x + 2, y + 2, 42, 74, "#0c1218");
      for (let i = 0; i < 8; i++) r(x + 4 + i * 5, y + 2, 2, 74, "#7a8090");
      r(x + 2, y + 20, 42, 2, "#7a8090");
      r(x + 2, y + 52, 42, 2, "#7a8090");
      r(x + 36, y + 36, 6, 8, "#c89a3a");
      r(x + 38, y + 38, 2, 3, "#120e20");
      r(x + 14, y + 60, 8, 14, "#d8d4c4");
      r(x + 15, y + 56, 6, 5, "#ece8dc");
    },
    potions(r, K2, d) {
      const x = d.x, y = d.y, cs = ["#a05ae0", "#3fb86a", "#e0364f", "#3a9ad0", "#ffd25a"];
      bk(r, x, y, 44, 68, "#2a1c14", "#4a3624");
      [y + 20, y + 42, y + 64].forEach((sy, i) => {
        r(x + 2, sy, 40, 3, "#5a3a24");
        for (let j = 0; j < 4; j++) {
          const bx = x + 5 + j * 10, c = cs[(i + j) % 5];
          r(bx, sy - 12, 6, 12, c);
          r(bx + 1, sy - 15, 4, 4, "#d8d4c4");
          r(bx + 1, sy - 11, 1, 6, "#fff");
        }
      });
    },
    skullcandles(r, K2, d) {
      const x = d.x, y = d.y;
      r(x + 2, y + 40, 32, 14, "#3a4a58");
      r(x + 6, y + 34, 24, 6, "#24303a");
      [[x + 4, y + 22], [x + 20, y + 22], [x + 12, y + 8]].forEach(([sx, sy]) => {
        r(sx, sy, 12, 10, "#ece8dc");
        r(sx + 2, sy + 3, 3, 3, "#1a1028");
        r(sx + 7, sy + 3, 3, 3, "#1a1028");
        r(sx + 4, sy + 8, 4, 2, "#bdb8a8");
        r(sx + 3, sy - 6, 3, 6, "#efe6cc");
      });
    },
    dmap(r, K2, d) {
      const x = d.x, y = d.y;
      r(x - 2, y - 2, 48, 3, "#6e4426");
      r(x, y, 44, 38, "#d8c8a0");
      r(x + 2, y + 2, 40, 34, "#c8b488");
      r(x + 8, y + 10, 14, 2, "#8a2a3a");
      r(x + 20, y + 12, 2, 12, "#8a2a3a");
      r(x + 20, y + 24, 14, 2, "#8a2a3a");
      r(x + 30, y + 8, 6, 6, "#2a6a3a");
      r(x + 32, y + 26, 5, 5, "#c8213a");
      r(x + 33, y + 27, 3, 3, "#fff");
    },
    well(r, K2, d) {
      const x = d.x;
      r(x + 20, 80, 3, 30, "#6e4426");
      r(x + 44, 80, 3, 30, "#6e4426");
      r(x + 16, 76, 34, 6, "#5a1430");
      r(x + 18, 70, 30, 6, "#7a2040");
      r(x + 33, 82, 1, 18, "#c8a878");
      r(x + 30, 100, 8, 7, "#6a4424");
      bk(r, x + 8, 100, 50, 10, "#4a5868", "#7a8898");
    },
    chimney(r, K2, d) {
      const x = d.x;
      bk(r, x, 46, 48, 64, "#5a3a46", "#7a5a66");
      for (let y = 52; y < 110; y += 8) r(x, y, 48, 1, "#3a2230");
      r(x - 4, 42, 56, 6, "#3a2230");
      r(x + 8, 36, 32, 6, "#4a3040");
    },
    weathercat(r, K2, d) {
      const x = d.x;
      r(x + 15, 56, 3, 42, "#4a4a5a");
      r(x + 4, 74, 26, 2, "#4a4a5a");
      K2.fillStyle = "#14101c";
      K2.fillRect(x + 8, 46, 20, 18);
      K2.fillRect(x + 8, 40, 5, 6);
      K2.fillRect(x + 22, 40, 5, 6);
      r(x + 12, 50, 3, 3, "#9ff06a");
      r(x + 21, 50, 3, 3, "#9ff06a");
      r(x + 26, 58, 8, 3, "#14101c");
    },
    moondial(r, K2, d) {
      const x = d.x;
      r(x + 14, 82, 16, 16, "#6a6a80");
      r(x + 10, 96, 24, 3, "#4a4a60");
      K2.fillStyle = "#e8e4ee";
      K2.beginPath();
      K2.arc(x + 22, 72, 14, 0, 7);
      K2.fill();
      K2.fillStyle = "#c8c4d8";
      K2.beginPath();
      K2.arc(x + 22, 72, 14, 4.2, 5.8);
      K2.lineTo(x + 22, 72);
      K2.fill();
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4;
        r(Math.round(x + 22 + Math.sin(a) * 10), Math.round(72 - Math.cos(a) * 10), 2, 2, "#4a4a60");
      }
    },
    telescope(r, K2, d) {
      const x = d.x;
      K2.save();
      K2.translate(x + 22, 74);
      K2.rotate(-0.55);
      r(-20, -5, 40, 8, "#c89a3a");
      r(-20, -5, 40, 2, "#e8c25a");
      r(14, -7, 10, 12, "#6a4a1a");
      r(-26, -4, 6, 6, "#1a2a4a");
      K2.restore();
      r(x + 20, 76, 3, 34, "#4a3a2a");
      r(x + 10, 108, 24, 2, "#4a3a2a");
      r(x + 8, 96, 3, 14, "#4a3a2a");
      r(x + 32, 96, 3, 14, "#4a3a2a");
    },
    batchoir(r, K2, d) {
      const x = d.x;
      r(x, 34, 64, 4, "#6e4426");
      r(x + 2, 38, 3, 72, "#6e4426");
      r(x + 58, 38, 3, 72, "#6e4426");
      for (let i = 0; i < 4; i++) {
        const bx = x + 8 + i * 14;
        r(bx + 3, 38, 1, 4, "#2a2236");
        r(bx, 42, 8, 8, "#4a2a7a");
        r(bx - 2, 46, 3, 5, "#6a3fb0");
        r(bx + 7, 46, 3, 5, "#6a3fb0");
        r(bx + 1, 43, 1, 1, "#ffe14a");
        r(bx + 6, 43, 1, 1, "#ffe14a");
        r(bx + 3, 46, 2, 2, "#ff9ac0");
      }
    },
    sunrise() {
    }
  });
  function gear(K2, x, y, rad, ang, c1, c2) {
    K2.save();
    K2.translate(x, y);
    K2.rotate(ang);
    K2.fillStyle = c1;
    for (let i = 0; i < 8; i++) {
      K2.rotate(Math.PI / 4);
      K2.fillRect(-4, -rad - 5, 8, 10);
    }
    K2.beginPath();
    K2.arc(0, 0, rad, 0, 7);
    K2.fill();
    K2.fillStyle = c2;
    K2.beginPath();
    K2.arc(0, 0, rad * 0.55, 0, 7);
    K2.fill();
    K2.fillStyle = c1;
    K2.beginPath();
    K2.arc(0, 0, rad * 0.22, 0, 7);
    K2.fill();
    K2.restore();
  }
  var TH2 = {
    hall: { wall: ["#2b2448", "#362e58", "#231d3d", "#3a3260"], slab: "#5a1424", trim: "#c89a3a" },
    library: { wall: ["#33201c", "#40291f", "#2a1a16", "#4a3024"], slab: "#6a4424", trim: "#c89a3a" },
    stair: { wall: ["#2b2448", "#362e58", "#231d3d", "#3a3260"], slab: "#4a4268", trim: "#8a82b0" },
    ramparts: { wall: ["#3a3560", "#46406e", "#2e2a4e", "#52497e"], slab: "#52497e", trim: "#7a72a8" },
    clock: { wall: ["#2e2418", "#3a2e1c", "#241a10", "#46361e"], slab: "#8a6a22", trim: "#e8c25a" },
    dungeon: { wall: ["#1a2630", "#222f3a", "#141e26", "#2a3a48"], slab: "#3a4a58", trim: "#7a8898" },
    roof: { wall: ["#3a2a4a", "#46345a", "#2e2040", "#52406a"], slab: "#46345a", trim: "#7a5a8a" }
  };
  function sky2(K2, w, h, a, b, stars) {
    const g = K2.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, a);
    g.addColorStop(1, b);
    K2.fillStyle = g;
    K2.fillRect(0, 0, w, h);
    const r = R(K2);
    for (let i = 0; i < stars; i++) {
      const sx = (i * 97 + 13) % w, sy = (i * 53 + 7) % (h * 0.8 | 0);
      r(sx, sy, 1, 1, i % 5 === 0 ? "#fff3b0" : "#b8b0e0");
    }
  }
  function moon(r, x, y, K2) {
    const cx = x + 9, cy = y + 9, disc2 = (dx, dy, rad, c) => {
      K2.fillStyle = c;
      K2.beginPath();
      K2.arc(cx + dx, cy + dy, rad, 0, 7);
      K2.fill();
    };
    glow(K2, cx, cy, 30, "rgba(200,200,255,0.20)");
    disc2(0, 0, 11, "#f6f0d6");
    disc2(-4, -2, 3, "#ddd5b4");
    disc2(3, 4, 2.5, "#ddd5b4");
    disc2(4, -5, 1.5, "#ddd5b4");
    disc2(-2, 6, 1.2, "#ddd5b4");
  }
  function skyline(r, w, base) {
    for (let x = 14, i = 0; x < w; x += 74, i++) {
      const h = 30 + i * 17 % 26, bw = 18 + i % 3 * 5, top = base - h;
      r(x, top, bw, h, "#171434");
      for (let k = 0; k < bw / 2; k++) r(x + k, top - k, bw - k * 2, 1, "#171434");
      if (i % 2 === 0) r(x + bw / 2 - 1, top + 8, 2, 4, "#ffd27a");
      if (i % 3 === 1) r(x + 4, top + 18, 2, 3, "#ffb860");
    }
  }
  var LIGHTS = { sconce: (d) => [d.x + 2, d.y, 34, "255,160,70", 0.34], lamp: (d) => [d.x + 3, 52, 44, "255,190,90", 0.34], torch: (d) => [d.x + 1, d.y, 44, "255,150,60", 0.36], candelabra: (d) => [d.x + 12, 50, 40, "255,170,80", 0.34], chandelier: (d) => [d.x + 35, d.y, 60, "255,190,100", 0.3], fireplace: (d) => [d.x + 32, 96, 54, "255,130,50", 0.34], lantern: (d) => [d.x + 8, d.y + 9, 40, "255,210,120", 0.34], window: (d) => [d.x + 16, (d.y == null ? 14 : d.y) + 36, 40, "120,150,255", 0.22] };
  function lightRoom(K2, level) {
    K2.save();
    K2.globalCompositeOperation = "lighter";
    level.decor.forEach((d) => {
      if (!LIGHTS[d.t]) return;
      const [x, y, rad, rgb, a] = LIGHTS[d.t](d);
      glow(K2, x, y, rad, "rgba(" + rgb + "," + (a * 0.55).toFixed(2) + ")");
    });
    K2.restore();
  }
  function floorBand(r, p, th, solidTo) {
    const w = p.x2 - p.x1 + 6, x = p.x1 - 3;
    if (solidTo) {
      r(x, p.y - 1, w, solidTo - p.y + 1, th.slab);
      r(x, p.y - 1, w, 2, th.trim);
      for (let yy = p.y + 4; yy < solidTo; yy += 8) {
        r(x, yy, w, 1, "rgba(0,0,0,0.25)");
        for (let xx = x + ((yy >> 3) % 2 ? 6 : 0); xx < x + w; xx += 12) r(xx, yy, 1, 8, "rgba(0,0,0,0.2)");
      }
    } else {
      r(x, p.y - 1, w, 12, th.slab);
      r(x, p.y - 1, w, 2, th.trim);
      r(x, p.y + 10, w, 2, "rgba(0,0,0,0.45)");
      for (let xx = x + 4; xx < x + w; xx += 16) {
        r(xx + 1, p.y + 3, 2, 4, "rgba(255,255,255,0.12)");
      }
    }
  }
  function crenels(r, p, th, to) {
    for (let xx = p.x1 - 3; xx < p.x2 + 3; xx += 14) {
      r(xx, p.y - 7, 8, 7, th.slab);
      r(xx, p.y - 7, 8, 1, th.trim);
    }
  }
  function drawLink(r, K2, L, lk, pl, th) {
    const A = pl(lk.a.p), B = pl(lk.b.p), ax = lk.a.x, ay = A.y, bx = lk.b.x, by = B.y;
    if (lk.type === "ladder") {
      const top = Math.min(ay, by), bot = Math.max(ay, by);
      r(ax - 7, top, 3, bot - top, "#6e4426");
      r(ax + 5, top, 3, bot - top, "#6e4426");
      for (let y = top + 5; y < bot; y += 8) r(ax - 7, y, 15, 2, "#8a5a34");
    } else if (lk.type === "stairs") {
      const n = 12;
      for (let i = 0; i <= n; i++) {
        const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
        r(Math.round(x) - 5, Math.round(y), 10, 8, i % 2 ? "#4a4268" : "#5a5280");
        r(Math.round(x) - 5, Math.round(y), 10, 1, "#8a82b0");
      }
      r(Math.min(ax, bx), Math.min(ay, by) - 18, 1, 1, th.trim);
      K2.strokeStyle = "#c89a3a";
      K2.lineWidth = 2;
      K2.beginPath();
      K2.moveTo(ax, ay - 16);
      K2.lineTo(bx, by - 16);
      K2.stroke();
    } else if (lk.type === "ride") {
      const mx = (ax + bx) / 2, my = (ay + by) / 2;
      r(Math.min(ax, bx), Math.round(my) - 1, Math.abs(bx - ax), 3, "#3a2a14");
    } else if (lk.type === "hop") {
      r(Math.min(ax, bx) + 2, Math.max(ay, by) + 8, Math.abs(bx - ax) - 4, 2, "rgba(255,255,255,0.0)");
    }
  }
  var rooms = {};
  function buildRoom(level) {
    const hd = roomImg(level);
    if (hd) return hd;
    const key = (level.sunny ? "s" : "d") + level.id;
    if (!rooms[key]) {
      Object.keys(rooms).forEach((k) => delete rooms[k]);
      rooms[key] = hiRoom(paintRoom(level), level.sunny);
    }
    return rooms[key];
  }
  var roomScale = (room, level) => room.width / level.w;
  function paintRoom(level) {
    if (level.sunny) return buildSunny(level);
    const w = level.w, h = level.h || H, cv2 = makeCanvas(w, h), K2 = cv2.getContext("2d"), r = R(K2), th = TH2[level.theme || "hall"], pl = (id) => level.platforms.find((p) => p.id === id);
    const t = level.theme || "hall";
    if (t === "hall") {
      r(0, 0, w, h, "#16122a");
      bricks(r, w, 100, ...th.wall);
      r(0, 98, w, 3, "#3d3466");
      r(0, 101, w, 43, "#120f22");
      for (let y = 101; y < 144; y += 11) {
        const o = y % 2 ? 12 : 0;
        for (let x = -24; x < w; x += 24) {
          r(x + o, y, 23, 10, "#1d1934");
          r(x + o, y, 23, 1, "#272244");
        }
      }
      r(0, 108, w, 12, "#5a1424");
      r(0, 108, w, 1, "#c89a3a");
      r(0, 119, w, 1, "#c89a3a");
      for (let x = 4; x < w; x += 16) {
        r(x + 1, 112, 2, 4, "#8a2a3a");
        r(x, 113, 4, 2, "#8a2a3a");
      }
    } else if (t === "ramparts") {
      sky2(K2, w, h, "#0e0c24", "#2a2450", 70);
      moon(r, 140, 18, K2);
      skyline(r, w, 96);
      r(0, 80, w, 30, "#1c1838");
      for (let x = 0; x < w; x += 40) {
        r(x, 62 + (x % 80 ? 8 : 0), 24, 48, "#201c40");
      }
      level.platforms.forEach((p) => {
        r(p.x1 - 3, p.y - 1, p.x2 - p.x1 + 6, 145 - p.y, th.wall[0]);
      });
      level.platforms.forEach((p) => {
        for (let yy = p.y + 4; yy < h; yy += 8) {
          for (let xx = p.x1 - 3 + ((yy >> 3) % 2 ? 8 : 0); xx < p.x2 + 3; xx += 16) {
            r(xx, yy, 15, 7, (xx * 3 + yy * 5 >> 3) % 7 === 0 ? th.wall[1] : th.wall[0]);
          }
        }
        crenels(r, { x1: p.x1, x2: p.x2, y: p.y }, th);
        r(p.x1 - 3, p.y - 1, p.x2 - p.x1 + 6, 3, th.trim);
      });
    } else if (t === "roof") {
      sky2(K2, w, h, "#14103a", "#7a4a6a", 80);
      const g = K2.createRadialGradient(w - 40, 112, 4, w - 40, 112, 150);
      g.addColorStop(0, "rgba(255,170,90,0.55)");
      g.addColorStop(1, "rgba(255,170,90,0)");
      K2.fillStyle = g;
      K2.fillRect(0, 0, w, h);
      K2.fillStyle = "#ffb860";
      K2.beginPath();
      K2.arc(w - 40, 118, 26, Math.PI, 0);
      K2.fill();
      K2.fillStyle = "#ffe2a0";
      K2.beginPath();
      K2.arc(w - 40, 118, 16, Math.PI, 0);
      K2.fill();
      moon(r, 90, 16, K2);
      skyline(r, w, 100);
      for (let x = 0; x < w; x += 36) r(x, 82 + (x % 72 ? 6 : 0), 26, 40, "#241a3c");
      level.platforms.forEach((p) => {
        r(p.x1 - 3, p.y - 1, p.x2 - p.x1 + 6, 145 - p.y, th.wall[0]);
        for (let yy = p.y + 3; yy < h; yy += 7) for (let xx = p.x1 - 3 + ((yy / 7 | 0) % 2 ? 6 : 0); xx < p.x2 + 3; xx += 12) {
          r(xx, yy, 11, 6, (xx + yy >> 3) % 4 === 0 ? th.wall[1] : th.wall[2]);
          r(xx, yy + 5, 11, 1, th.wall[3]);
        }
        r(p.x1 - 3, p.y - 1, p.x2 - p.x1 + 6, 3, th.trim);
      });
    } else if (t === "dungeon") {
      sky2(K2, w, 124, "#0e0c24", "#2a2450", 50);
      moon(r, 60, 14, K2);
      skyline(r, 230, 100);
      for (let x = 0; x < w; x += 44) r(x, 70 + (x % 88 ? 8 : 0), 26, 50, "#16122e");
      r(0, 124, w, h - 124, "#141e26");
      K2.save();
      K2.translate(0, 124);
      bricks(r, w, h - 124, ...th.wall);
      K2.restore();
      r(0, 108, w, 20, "#2a3a48");
      r(0, 108, w, 2, "#7a8898");
      for (let x = 0; x < w; x += 14) r(x, 112, 1, 14, "#1a2630");
      r(200, 106, 30, 160, "#06090e");
      r(198, 106, 2, 150, "#4a5868");
      r(230, 106, 2, 150, "#4a5868");
      for (let y = 140; y < 254; y += 14) {
        r(200, y, 30, 1, "#10161e");
      }
    } else {
      r(0, 0, w, h, "#16122a");
      bricks(r, w, h, ...th.wall);
      if (t === "stair" || t === "clock") {
        for (let y = 40; y < h; y += 40) r(0, y, w, 1, "rgba(0,0,0,0.12)");
      }
      if (t === "library") {
        r(0, 0, w, h, "#2a1a16");
        bricks(r, w, 100, ...th.wall);
        r(0, 96, w, 6, "#3a2418");
      }
    }
    if (t === "ramparts" || t === "roof") {
    } else if (t === "hall") {
    } else if (t === "library") {
      const p = pl("f");
      r(0, 101, w, 43, "#120f22");
      r(0, 108, w, 36, "#4a2e18");
      for (let x = 0; x < w; x += 20) r(x, 110, 1, 34, "#2a1a0e");
      r(0, 108, w, 2, th.trim);
      level.platforms.filter((q2) => q2.id !== "f").forEach((q2) => floorBand(r, q2, th));
    } else level.platforms.forEach((p) => floorBand(r, p, th));
    level.links.forEach((lk) => drawLink(r, K2, level, lk, pl, th));
    const order = ["window", "banner", "gearwall", "portraits", "tapestry"];
    level.decor.filter((d) => order.includes(d.t)).forEach((d) => DRAW2[d.t] && DRAW2[d.t](r, K2, d));
    level.decor.filter((d) => !order.includes(d.t)).forEach((d) => DRAW2[d.t] && DRAW2[d.t](r, K2, d));
    if (t === "hall") {
      cobweb(K2, false, 0);
      cobweb(K2, true, w - 256);
    }
    if (t === "stair" || t === "dungeon" || t === "library" || t === "clock") {
      cobweb(K2, false, 0);
      cobweb(K2, true, w - 256);
    }
    lightRoom(K2, level);
    return cv2;
  }
  function nightLife(K2, r, level, t, hd) {
    const w = level.w, th = level.theme || "hall";
    if (th === "ramparts" || th === "roof") {
      for (let i = 0; i < 3; i++) {
        const x = (t * (0.08 + i * 0.03) + i * 260) % (w + 80) - 40;
        K2.fillStyle = "rgba(150,140,200,0.14)";
        [[0, 0, 16, 5], [14, -3, 12, 5], [-12, 2, 10, 4]].forEach(([dx, dy, rx, ry]) => {
          K2.beginPath();
          K2.ellipse(x + dx, 26 + i * 13 + dy, rx, ry, 0, 0, 7);
          K2.fill();
        });
      }
      const p = t % 900 / 420;
      if (p < 1) {
        const x = p * (w + 40) - 20, y = 34 + Math.sin(p * 14) * 8, up2 = t >> 3 & 1;
        if (hd) hdBat(K2, x, y, up2);
        else {
          r(x, y, 3, 2, "#0c0a1c");
          r(x - 4, y - (up2 ? 2 : 0), 4, 2, "#0c0a1c");
          r(x + 3, y - (up2 ? 2 : 0), 4, 2, "#0c0a1c");
        }
      }
    } else {
      for (let i = 0, x = 214; x < w - 20; x += 330, i++) {
        const len = 16 + Math.sin(t / 120 + i * 2) * 9;
        if (hd) {
          hdSpider(K2, x, len, i % 2);
          continue;
        }
        r(x, 0, 1, len, "rgba(220,220,245,0.35)");
        r(x - 2, len, 5, 4, "#0c0712");
        r(x - 1, len + 1, 1, 1, "#ff6a8a");
        r(x + 1, len + 1, 1, 1, "#ff6a8a");
        [-1, 1].forEach((s) => {
          r(x + s * 3, len + i % 2, 2, 1, "#0c0712");
          r(x + s * 4, len + 2, 1, 2, "#0c0712");
        });
      }
      if (th === "dungeon") [262, 420, 580].forEach((x, i) => {
        const p = (t + i * 47) % 130 / 60;
        if (p < 1) {
          if (hd) hdDrip(K2, x, 140 + p * p * 112);
          else r(x, 140 + p * p * 112, 1, 3, "#8fd8ff");
        } else if (p < 1.3) {
          if (hd) hdSplash(K2, x);
          else r(x - 3, 253, 7, 1, "rgba(143,216,255,0.6)");
        }
      });
    }
  }
  function hdLights(K2, level, t) {
    const b = (i, a, s) => (a + Math.sin(t / (s || 11) + i * 2.1) * a * 0.35).toFixed(3);
    if (level.sunny) return;
    level.decor.forEach((d, i) => {
      switch (d.t) {
        case "sconce":
          glow(K2, d.x + 2, d.y - 1, 12, "rgba(255,175,80," + b(i, 0.14) + ")");
          break;
        case "lamp":
          glow(K2, d.x + 3, 48, 18, "rgba(255,200,110," + b(i, 0.12) + ")");
          break;
        case "torch":
          glow(K2, d.x + 1, d.y, 16, "rgba(255,160,70," + b(i, 0.15, 7) + ")");
          break;
        case "lantern":
          glow(K2, d.x + 8, d.y + 9, 14, "rgba(255,220,130," + b(i, 0.12, 20) + ")");
          break;
        case "candelabra":
          glow(K2, d.x + 12, 46, 16, "rgba(255,175,80," + b(i, 0.14) + ")");
          break;
        case "chandelier":
          glow(K2, d.x + 35, d.y - 4, 30, "rgba(255,190,100," + b(i, 0.12) + ")");
          break;
        case "skullcandles":
          glow(K2, d.x + 14, d.y + 12, 16, "rgba(255,170,80," + b(i, 0.14) + ")");
          break;
        case "fireplace":
          glow(K2, d.x + 32, 96, 30, "rgba(255,130,50," + b(i, 0.18, 6) + ")");
          glow(K2, d.x + 32, 100, 14, "rgba(255,200,90," + b(i + 1, 0.22, 5) + ")");
          break;
        case "pendulum": {
          const a = Math.sin(t / 36) * 0.5;
          K2.save();
          K2.translate(d.x, 158);
          K2.rotate(a);
          K2.fillStyle = "#c89a3a";
          K2.fillRect(-1, 0, 2, 70);
          K2.fillStyle = "#e8c25a";
          K2.beginPath();
          K2.arc(0, 74, 9, 0, 7);
          K2.fill();
          K2.fillStyle = "#a07a1a";
          K2.beginPath();
          K2.arc(0, 74, 4, 0, 7);
          K2.fill();
          K2.restore();
          break;
        }
        case "clockface": {
          const cx = d.x, cy = d.y + 2, ma = t / 240, ha = t / 2880;
          K2.lineCap = "round";
          K2.strokeStyle = "#3a1020";
          K2.lineWidth = 3;
          K2.beginPath();
          K2.moveTo(cx, cy);
          K2.lineTo(cx + Math.sin(ha + 1.5) * 14, cy - Math.cos(ha + 1.5) * 14);
          K2.stroke();
          K2.strokeStyle = "#14303a";
          K2.lineWidth = 2;
          K2.beginPath();
          K2.moveTo(cx, cy);
          K2.lineTo(cx + Math.sin(ma) * 21, cy - Math.cos(ma) * 21);
          K2.stroke();
          K2.fillStyle = "#c89a3a";
          K2.beginPath();
          K2.arc(cx, cy, 2.2, 0, 7);
          K2.fill();
          break;
        }
        case "chimney": {
          for (let j = 0; j < 4; j++) {
            const p = (t / 2 + j * 40) % 160 / 160;
            K2.fillStyle = "rgba(200,190,230," + (0.28 * (1 - p)).toFixed(3) + ")";
            K2.beginPath();
            K2.arc(d.x + 24 + Math.sin(p * 6 + j) * 6, 34 - p * 34, 4 + p * 7, 0, 7);
            K2.fill();
          }
          break;
        }
      }
    });
  }
  var flicker = (K2, r, x, y, f, glowR) => {
    glow(K2, x + 1, y, glowR || 12, "rgba(255,170,70,0.10)");
    r(x, y - 1, 2, 3, f % 2 ? "#ffb347" : "#ffd27a");
    r(x, y - 2, 1, 1, "#fff3b0");
  };
  function drawDynamic(K2, level, st) {
    const r = R(K2), f = Math.floor(st.t / 18), t = st.t, sun = level.sunny, hd = st.hd;
    if (hd) {
      hdLights(K2, level, t);
    }
    if (sun) sunnyMotion(K2, level, t, hd);
    (sun || hd ? [] : level.decor).forEach((d) => {
      switch (d.t) {
        case "sconce":
          flame(K2, r, d.x, d.y, f + (d.x >> 3));
          break;
        case "lamp":
          flicker(K2, r, d.x + 3, 50, f, 22);
          break;
        case "torch":
          flicker(K2, r, d.x + 1, d.y + 1, f + (d.x >> 3), 24);
          break;
        case "lantern":
          glow(K2, d.x + 8, d.y + 9, 14, "rgba(255,220,130," + (0.12 + Math.sin(t / 20) * 0.03).toFixed(3) + ")");
          break;
        case "candelabra":
          [d.x + 2, d.x + 11, d.x + 20].forEach((cx, i) => {
            glow(K2, cx + 1, 44, 10, "rgba(255,170,70,0.09)");
            r(cx, 45, 2, 3, (f + i) % 2 ? "#ffb347" : "#ffd27a");
            r(cx, 44, 1, 1, "#fff3b0");
          });
          break;
        case "chandelier":
          [d.x + 5, d.x + 21, d.x + 49, d.x + 63].forEach((cx, i) => {
            flicker(K2, r, cx, d.y - 4, f + i, 12);
          });
          break;
        case "skullcandles":
          [[4, 16], [20, 16], [12, 2]].forEach(([dx, dy], i) => flicker(K2, r, d.x + dx + 4, d.y + dy + 1, f + i, 12));
          break;
        case "fireplace": {
          glow(K2, d.x + 32, 98, 34, "rgba(255,140,50,0.12)");
          for (let i = 0; i < 5; i++) {
            const hh = 8 + (f * 3 + i * 5) % 7;
            r(d.x + 14 + i * 7, 104 - hh, 5, hh, (f + i) % 2 ? "#ff8a2a" : "#ffb347");
            r(d.x + 15 + i * 7, 104 - hh + 3, 3, hh - 3, "#ffe27a");
          }
          break;
        }
        case "pendulum": {
          const a = Math.sin(t / 36 * 1) * 0.5, px = d.x, py = 158;
          K2.save();
          K2.translate(px, py);
          K2.rotate(a);
          r(-1, 0, 2, 70, "#c89a3a");
          K2.fillStyle = "#e8c25a";
          K2.beginPath();
          K2.arc(0, 74, 9, 0, 7);
          K2.fill();
          K2.fillStyle = "#a07a1a";
          K2.beginPath();
          K2.arc(0, 74, 4, 0, 7);
          K2.fill();
          K2.restore();
          break;
        }
        case "clockface": {
          const cx = d.x, cy = d.y + 2, ma = t / 240, ha = t / 2880;
          K2.strokeStyle = "#5a1430";
          K2.lineWidth = 3;
          K2.beginPath();
          K2.moveTo(cx, cy);
          K2.lineTo(cx + Math.sin(ha + 1.5) * 15, cy - Math.cos(ha + 1.5) * 15);
          K2.stroke();
          K2.strokeStyle = "#1f4a5a";
          K2.lineWidth = 2;
          K2.beginPath();
          K2.moveTo(cx, cy);
          K2.lineTo(cx + Math.sin(ma) * 23, cy - Math.cos(ma) * 23);
          K2.stroke();
          r(cx - 2, cy - 2, 4, 4, "#c89a3a");
          break;
        }
        case "gearwall": {
          K2.save();
          K2.globalAlpha = 1;
          gear(K2, d.x, d.y, 26, t / 200 * (d.x % 2 ? 1 : -1), "#3a2a14", "#5a4020");
          K2.restore();
          break;
        }
        case "vane": {
          const flip = Math.sin(t / 90) > 0;
          r(d.x + 4 + (flip ? 0 : 2), 36, 1, 1, "rgba(0,0,0,0)");
          break;
        }
        case "chimney": {
          for (let i = 0; i < 4; i++) {
            const p = (t / 2 + i * 40) % 160 / 160;
            K2.fillStyle = "rgba(200,190,230," + (0.28 * (1 - p)).toFixed(3) + ")";
            K2.beginPath();
            K2.arc(d.x + 24 + Math.sin(p * 6 + i) * 6, 34 - p * 34, 4 + p * 7, 0, 7);
            K2.fill();
          }
          break;
        }
        case "sunrise":
          break;
      }
    });
    const pulse = (Math.sin(t / 54 * Math.PI * 2) + 1) / 2;
    if (!sun) nightLife(K2, r, level, t, hd);
    level.hotspots.forEach((h) => {
      if (st.doneHs[h.id]) return;
      const [gx, gy, gr] = h.glow;
      glow(K2, gx, gy, gr + pulse * 5, (sun ? "rgba(255,90,160," : "rgba(255,224,138,") + (sun ? 0.04 + pulse * 0.08 : 0.1 + pulse * 0.16).toFixed(3) + ")");
      K2.strokeStyle = (sun ? "rgba(214,40,120," : "rgba(255,226,140,") + (0.35 + pulse * 0.55).toFixed(3) + ")";
      K2.lineWidth = sun ? 2 : 1;
      const f2 = hd && h.frame, [hx, hy, hw, hh] = f2 || h.hit, pad = f2 ? -3 : 4.5, x0 = hx + pad, y0 = hy + pad, x1 = hx + hw - pad, y1 = hy + hh - pad, c = 6;
      K2.beginPath();
      [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]].forEach(([px, py, dx, dy]) => {
        K2.moveTo(px, py + dy * c);
        K2.lineTo(px, py);
        K2.lineTo(px + dx * c, py);
      });
      K2.stroke();
      const sp = Math.floor(t / 9) % 4;
      const ox = [0, 1, 0, -1][sp], oy = [-1, 0, 1, 0][sp];
      const spark = (x, y) => {
        if (hd) {
          hdSpark(K2, x, y, sun);
          return;
        }
        if (!sun) {
          r(x, y, 1, 1, "#fff3b0");
          return;
        }
        r(x - 2, y, 5, 1, "#ffffff");
        r(x, y - 2, 1, 5, "#ffffff");
        r(x, y, 1, 1, "#f0a400");
      };
      spark(gx + gr * 0.6 | 0, gy - gr * 0.6 + oy | 0);
      spark(gx - gr * 0.7 + ox | 0, gy + gr * 0.4 | 0);
    });
    level.links.forEach((lk) => {
      if (lk.type === "vine") {
        const A = level.platforms.find((p) => p.id === lk.a.p), B = level.platforms.find((p) => p.id === lk.b.p);
        const grow = st.unlocked ? 1 : Math.min(1, st.vine || 0), top = A.y - (A.y - B.y) * grow;
        if ((st.unlocked || grow > 0) && hd) hdVine(K2, lk.a.x, top, A.y);
        else if (st.unlocked || grow > 0) {
          r(lk.a.x - 1, top, 3, A.y - top, "#3fb86a");
          r(lk.a.x + 1, top, 1, A.y - top, "#2a8a4a");
          for (let y = A.y - 6; y > top; y -= 10) {
            r(lk.a.x - 5, y, 5, 3, "#4fd07a");
            r(lk.a.x + 3, y - 4, 5, 3, "#4fd07a");
          }
        }
      }
      if (lk.type === "ride") {
        const A = level.platforms.find((p) => p.id === lk.a.p), B = level.platforms.find((p) => p.id === lk.b.p), mx = (lk.a.x + lk.b.x) / 2, my = (A.y + B.y) / 2;
        if (!sun && hd) {
          hdGear(K2, mx, my, 14, t / 40);
          hdGear(K2, lk.a.x + 6, A.y - 2, 6, -t / 25);
          hdGear(K2, lk.b.x - 6, B.y - 2, 6, t / 25);
        } else if (!sun) {
          gear(K2, mx, my, 14, t / 40, "#a07a1a", "#6a4a1a");
          gear(K2, lk.a.x + 6, A.y - 2, 6, -t / 25, "#a07a1a", "#6a4a1a");
          gear(K2, lk.b.x - 6, B.y - 2, 6, t / 25, "#a07a1a", "#6a4a1a");
        }
      }
      if (lk.type === "ladder") {
        const A = level.platforms.find((p) => p.id === lk.a.p), B = level.platforms.find((p) => p.id === lk.b.p);
        glow(K2, lk.a.x, (A.y + B.y) / 2, 14 + pulse * 3, "rgba(255,224,138," + (0.06 + pulse * 0.1).toFixed(3) + ")");
      }
    });
    if (st.egg && level.egg) {
      const [hx, hy, hw, hh] = level.egg.hit, ph = t % 150 / 150, a = ph < 0.3 ? Math.sin(ph / 0.3 * Math.PI) : 0, cx = hx + hw / 2, cy = hy + hh / 2;
      if (a > 0) {
        const c = sun ? "rgba(150,60,200," : "rgba(255,240,255,";
        glow(K2, cx, cy, 6 + a * 4, (sun ? "rgba(190,100,255," : "rgba(255,220,255,") + (a * 0.35).toFixed(2) + ")");
        if (hd) hdTwinkle(K2, cx, cy, a, sun ? "#9a3cc8" : "#fff0ff");
        else {
          r(cx - 1, cy - 4, 2, 8, c + a.toFixed(2) + ")");
          r(cx - 4, cy - 1, 8, 2, c + a.toFixed(2) + ")");
        }
      }
    }
    const ex = level.exit, ep = level.platforms.find((p) => p.id === ex.p);
    if (st.doorOpen) {
      const p = 0.6 + 0.4 * Math.sin(t / 12), [hx, hy, hw] = ex.hit, mid = hx + hw / 2;
      if (ex.kind === "door") {
        const dy = ep.y - 72;
        if (hd) hdExitDoor(K2, ex.x, dy, 30, 62, t, sun);
        else {
          arch(r, ex.x, dy, 30, 62, sun ? "#ffffff" : "#2a2048", 2);
          arch(r, ex.x + 2, dy + 2, 26, 58, "#ffe9a8", 0);
        }
        glow(K2, ex.x + 15, dy + 38, 30 + p * 4, "rgba(255,233,168,0.12)");
        if (!hd) {
          r(ex.x + 13, dy + 32 + (t >> 4 & 1), 4, 4, "#fff");
          r(ex.x + 7, dy + 18, 1, 1, "#fff");
          r(ex.x + 22, dy + 42, 1, 1, "#fff");
        }
      } else glow(K2, mid, hy + 30, 34 + p * 5, "rgba(255,233,168,0.18)");
      const by = hy - 16 + Math.round(Math.sin(t / 8) * 3);
      const ac2 = sun ? "#d6287a" : "#ffd25a";
      if (hd) {
        hdArrow(K2, mid, by, ac2);
        return;
      }
      r(mid - 4, by, 8, 3, ac2);
      r(mid - 3, by + 3, 6, 3, ac2);
      r(mid - 2, by + 6, 4, 2, ac2);
      r(mid - 1, by + 8, 2, 2, ac2);
    }
  }

  // ../js/engine.js
  function fitCanvas(canvas, well2) {
    const bw = well2.clientWidth, bh = well2.clientHeight;
    const s = Math.max(1, Math.floor(Math.min(bw / W, bh / H)));
    canvas.style.width = W * s + "px";
    canvas.style.height = H * s + "px";
    return s;
  }
  var Loop = class {
    constructor(update2, render2) {
      this.update = update2;
      this.render = render2;
      this.run = false;
      this.acc = 0;
      this.last = 0;
      this.raf = 0;
      this.paused = false;
      this.maxFrame = 0;
      this.slow = 0;
    }
    start() {
      if (this.run) return;
      this.run = true;
      this.last = 0;
      this.raf = requestAnimationFrame((t) => this.frame(t));
    }
    stop() {
      this.run = false;
      cancelAnimationFrame(this.raf);
    }
    frame(t) {
      if (!this.run) return;
      if (!this.last) this.last = t;
      let dt = t - this.last;
      this.last = t;
      if (dt > 250) dt = 16.7;
      if (dt > this.maxFrame) this.maxFrame = dt;
      if (dt > 50) this.slow++;
      if (!this.paused) {
        this.acc += dt;
        let n = 0;
        while (this.acc >= 1e3 / 60 && n < 5) {
          this.update();
          this.acc -= 1e3 / 60;
          n++;
        }
        if (n === 5) this.acc = 0;
      } else this.acc = 0;
      this.render();
      this.raf = requestAnimationFrame((t2) => this.frame(t2));
    }
  };
  var input = { left: false, right: false, act: false };
  var keyL = /* @__PURE__ */ new Set(["ArrowLeft", "a", "A"]);
  var keyR = /* @__PURE__ */ new Set(["ArrowRight", "d", "D"]);
  var keyA = /* @__PURE__ */ new Set([" ", "Enter", "e", "E"]);
  function bindKeys(onAct) {
    addEventListener("keydown", (e) => {
      if (e.target && /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
      if (e.repeat) {
        if (keyL.has(e.key) || keyR.has(e.key) || keyA.has(e.key)) e.preventDefault();
        return;
      }
      if (keyL.has(e.key)) {
        input.left = true;
        e.preventDefault();
      }
      if (keyR.has(e.key)) {
        input.right = true;
        e.preventDefault();
      }
      if (keyA.has(e.key)) {
        onAct();
        e.preventDefault();
      }
    });
    addEventListener("keyup", (e) => {
      if (e.target && /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
      if (keyL.has(e.key)) input.left = false;
      if (keyR.has(e.key)) input.right = false;
    });
    addEventListener("blur", () => {
      input.left = input.right = false;
    });
  }
  function holdButton(el4, key) {
    const on = (e) => {
      e.preventDefault();
      try {
        el4.setPointerCapture(e.pointerId);
      } catch (x) {
      }
      input[key] = true;
      el4.classList.add("down");
    };
    const off = (e) => {
      input[key] = false;
      el4.classList.remove("down");
    };
    el4.addEventListener("pointerdown", on);
    el4.addEventListener("pointerup", off);
    el4.addEventListener("pointercancel", off);
    el4.addEventListener("lostpointercapture", off);
    el4.addEventListener("contextmenu", (e) => e.preventDefault());
  }

  // ../js/puzzles/art.js
  var EDGE_C = "#2a1646";
  var EDGE_W = 2.4;
  var svg = (inner) => {
    const under = inner.replace(/<(path|circle|ellipse|rect|polygon|line|polyline)\b[^>]*?\/?>/g, (t) => {
      const m = /stroke-width="([\d.]+)"/.exec(t);
      if (/\bstroke="/.test(t) && (m ? +m[1] : 1) >= 3.5) {
        t = t.replace(/stroke-width="([\d.]+)"/, (x, n) => 'stroke-width="' + (+n + EDGE_W).toFixed(2) + '"').replace(/stroke="[^"]*"/, 'stroke="' + EDGE_C + '"');
      }
      return t;
    });
    return '<svg class="svgp" viewBox="0 0 64 64" aria-hidden="true" shape-rendering="geometricPrecision"><g stroke="' + EDGE_C + '" stroke-width="' + EDGE_W + '" stroke-linejoin="round" stroke-linecap="round" opacity=".85">' + under + "</g>" + inner + "</svg>";
  };
  var ART = {
    mop: svg('<line x1="46" y1="6" x2="28" y2="40" stroke="#b9772f" stroke-width="5" stroke-linecap="round"/><path d="M14 44Q27 36 40 44L44 60H10Z" fill="#ff8ac4"/><path d="M18 46V58M26 44V58M34 44V58M40 48V58" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>'),
    rug: svg('<rect x="8" y="18" width="48" height="28" rx="6" fill="#7d4fd6"/><rect x="14" y="24" width="36" height="16" rx="4" fill="#ff8ac4"/><circle cx="32" cy="32" r="5" fill="#ffd23f"/><path d="M8 24H3M8 32H3M8 40H3M56 24h5M56 32h5M56 40h5" stroke="#b992ff" stroke-width="3" stroke-linecap="round"/>'),
    jug: svg('<path d="M22 12H42V22Q52 26 52 40Q52 56 32 56Q12 56 12 40Q12 26 22 22Z" fill="#3fa2ff"/><path d="M50 28Q62 28 62 40Q62 50 50 50" fill="none" stroke="#1f7fe0" stroke-width="5" stroke-linecap="round"/><rect x="20" y="8" width="24" height="8" rx="3" fill="#1f7fe0"/><ellipse cx="26" cy="36" rx="4" ry="8" fill="#fff" opacity=".45"/>'),
    lamp: svg('<path d="M18 6H46L54 30H10Z" fill="#ffd23f"/><rect x="30" y="30" width="4" height="22" fill="#7d4fd6"/><ellipse cx="32" cy="55" rx="15" ry="5" fill="#7d4fd6"/><path d="M22 10L16 28" stroke="#fff" stroke-width="3" opacity=".6" stroke-linecap="round"/>'),
    plum: svg('<circle cx="32" cy="38" r="19" fill="#7d4fd6"/><path d="M32 19Q31 12 36 8" stroke="#6b4a20" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="42" cy="12" rx="9" ry="5" transform="rotate(-25 42 12)" fill="#3cc98b"/><ellipse cx="24" cy="32" rx="4" ry="7" fill="#fff" opacity=".35"/>'),
    sled: svg('<rect x="8" y="26" width="48" height="9" rx="4" fill="#ff5fa8"/><path d="M5 48H48Q60 48 60 36" fill="none" stroke="#1f7fe0" stroke-width="5" stroke-linecap="round"/><path d="M18 35V48M42 35V48" stroke="#1f7fe0" stroke-width="4"/><path d="M12 26Q4 20 8 14" stroke="#ffd23f" stroke-width="3" fill="none" stroke-linecap="round"/>'),
    stick: svg('<line x1="12" y1="54" x2="52" y2="10" stroke="#a8692a" stroke-width="8" stroke-linecap="round"/><line x1="34" y1="32" x2="48" y2="38" stroke="#a8692a" stroke-width="4" stroke-linecap="round"/><circle cx="26" cy="40" r="1.8" fill="#6b4218"/><circle cx="40" cy="24" r="1.8" fill="#6b4218"/>'),
    brush: svg('<g transform="rotate(35 32 32)"><rect x="28" y="2" width="8" height="30" rx="4" fill="#ffb74a"/><rect x="25" y="32" width="14" height="8" fill="#b9b3c9"/><path d="M25 40H39L37 58H27Z" fill="#ff5fa8"/><path d="M29 44V56M32 44V56M35 44V56" stroke="#fff" stroke-width="1.8"/></g>'),
    pot: svg('<path d="M10 24H54V42Q54 56 40 56H24Q10 56 10 42Z" fill="#7d4fd6"/><rect x="8" y="20" width="48" height="7" rx="3" fill="#b992ff"/><path d="M4 30Q10 30 10 36M60 30Q54 30 54 36" stroke="#7d4fd6" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M24 14Q20 8 24 4M34 14Q30 8 34 4M44 14Q40 8 44 4" stroke="#b992ff" stroke-width="3" fill="none" stroke-linecap="round"/>'),
    jam: svg('<rect x="14" y="22" width="36" height="34" rx="9" fill="#ff5fa8"/><rect x="12" y="12" width="40" height="11" rx="4" fill="#ffd23f"/><ellipse cx="32" cy="40" rx="11" ry="9" fill="#fff"/><path d="M32 46C24 40 26 33 32 36C38 33 40 40 32 46Z" fill="#d83a86"/>')
  };
  var RD = "#ff5d6c";
  var PK = "#ff8ac4";
  var YL = "#ffd23f";
  var OR = "#ff9a3c";
  var GR = "#3cc98b";
  var BL = "#3fa2ff";
  var PU = "#7d4fd6";
  var BR = "#a8692a";
  var GY = "#b9b3c9";
  var WH = "#fff";
  var DK = "#43246f";
  var C = (x, y, r, f, st) => '<circle cx="'.concat(x, '" cy="').concat(y, '" r="').concat(r, '" fill="').concat(f, '"').concat(st ? ' stroke="'.concat(st, '" stroke-width="2.5"') : "", "/>");
  var E = (x, y, rx, ry, f) => '<ellipse cx="'.concat(x, '" cy="').concat(y, '" rx="').concat(rx, '" ry="').concat(ry, '" fill="').concat(f, '"/>');
  var R2 = (x, y, w, h, f, rx) => '<rect x="'.concat(x, '" y="').concat(y, '" width="').concat(w, '" height="').concat(h, '" rx="').concat(rx || 0, '" fill="').concat(f, '"/>');
  var Pa = (d, f, st, w) => '<path d="'.concat(d, '" fill="').concat(f || "none", '"').concat(st ? ' stroke="'.concat(st, '" stroke-width="').concat(w || 3, '" stroke-linecap="round" stroke-linejoin="round"') : "", "/>");
  var gearSvg = (f, h) => '<g fill="' + f + '"><rect x="28" y="4" width="8" height="14"/><rect x="28" y="46" width="8" height="14"/><rect x="4" y="28" width="14" height="8"/><rect x="46" y="28" width="14" height="8"/><rect x="28" y="4" width="8" height="14" transform="rotate(45 32 32)"/><rect x="28" y="46" width="8" height="14" transform="rotate(45 32 32)"/><rect x="28" y="4" width="8" height="14" transform="rotate(-45 32 32)"/><rect x="28" y="46" width="8" height="14" transform="rotate(-45 32 32)"/></g>' + C(32, 32, 19, f) + C(32, 32, 8, h);
  var cloudS = C(22, 38, 14, "#e6f0ff") + C(38, 32, 18, "#e6f0ff") + C(50, 42, 12, "#e6f0ff") + R2(14, 40, 44, 14, "#e6f0ff", 6);
  Object.entries({
    cat: C(32, 36, 20, OR) + Pa("M14 24L16 6L28 18Z", OR) + Pa("M50 24L48 6L36 18Z", OR) + C(25, 34, 3, DK) + C(39, 34, 3, DK) + Pa("M29 41h6l-3 4z", PK) + Pa("M8 40H20M8 46L20 44M56 40H44M56 46L44 44", null, DK, 2),
    cap: Pa("M10 40Q10 16 34 16Q54 16 54 40Z", BL) + R2(8, 38, 48, 6, "#1f7fe0", 3) + Pa("M34 38Q58 38 60 46Q46 46 34 44Z", "#1f7fe0") + C(34, 14, 3, YL),
    pan: C(28, 34, 20, "#6b6480") + C(28, 34, 15, "#8d87a3") + R2(46, 31, 16, 6, BR, 3),
    pin: Pa("M32 60Q14 36 14 26A18 18 0 0 1 50 26Q50 36 32 60Z", RD) + C(32, 26, 7, WH),
    dog: E(11, 32, 7, 14, "#8a5a2b") + E(53, 32, 7, 14, "#8a5a2b") + C(32, 34, 19, "#d9a066") + C(25, 30, 3, DK) + C(39, 30, 3, DK) + E(32, 41, 8, 6, DK) + Pa("M32 47V52Q28 55 25 52M32 52Q36 55 39 52", null, DK, 2.5),
    pig: Pa("M12 20L18 6L28 16Z", PK) + Pa("M52 20L46 6L36 16Z", PK) + C(32, 34, 22, "#ffb3d1") + E(32, 41, 10, 7, PK) + C(28, 41, 1.8, DK) + C(36, 41, 1.8, DK) + C(23, 28, 3, DK) + C(41, 28, 3, DK),
    hat: E(32, 44, 29, 9, "#ffb74a") + Pa("M16 42Q16 12 32 12Q48 12 48 42Z", "#ffb74a") + R2(16, 32, 32, 6, PK),
    bag: R2(12, 22, 40, 34, PU, 6) + Pa("M22 22Q22 8 32 8Q42 8 42 22", null, "#5b34ad", 4) + C(32, 38, 5, YL),
    sun: C(32, 32, 13, YL) + Pa("M32 4V14M32 50V60M4 32H14M50 32H60M12 12L19 19M45 45L52 52M52 12L45 19M19 45L12 52", null, OR, 4),
    bus: R2(6, 18, 52, 30, YL, 6) + R2(11, 23, 12, 10, "#cfeaff", 2) + R2(26, 23, 12, 10, "#cfeaff", 2) + R2(41, 23, 12, 10, "#cfeaff", 2) + C(18, 50, 6, DK) + C(46, 50, 6, DK),
    bug: C(32, 38, 20, RD) + Pa("M32 18V58", null, DK, 3) + C(24, 34, 4, DK) + C(40, 34, 4, DK) + C(26, 47, 3, DK) + C(38, 47, 3, DK) + C(32, 16, 8, DK),
    cup: Pa("M14 16H44L40 54H18Z", BL) + Pa("M44 24Q56 24 54 36Q52 44 42 44", null, "#1f7fe0", 4) + R2(14, 16, 30, 5, "#8fd0ff"),
    nut: Pa("M16 30Q16 56 32 58Q48 56 48 30Z", "#c98a4b") + Pa("M12 30Q12 12 32 12Q52 12 52 30Z", "#8a5a2b") + R2(30, 6, 4, 8, "#8a5a2b"),
    bed: R2(6, 34, 52, 14, "#b992ff", 3) + R2(6, 24, 10, 34, PU, 3) + R2(10, 26, 18, 10, WH, 4) + R2(54, 40, 4, 18, PU),
    web: Pa("M32 4V60M4 32H60M12 12L52 52M52 12L12 52", null, GY, 2) + Pa("M32 18L46 32L32 46L18 32Z", null, GY, 2) + Pa("M32 8L56 32L32 56L8 32Z", null, GY, 2) + C(32, 32, 3, DK),
    box: R2(8, 18, 48, 38, "#c98a4b", 3) + R2(8, 18, 48, 10, BR, 3) + R2(26, 18, 12, 16, "#ffd9a0"),
    frog: C(32, 38, 22, GR) + C(20, 18, 9, GR) + C(44, 18, 9, GR) + C(20, 18, 5, WH) + C(44, 18, 5, WH) + C(20, 18, 2.5, DK) + C(44, 18, 2.5, DK) + Pa("M20 44Q32 54 44 44", null, DK, 3),
    drum: Pa("M10 22V46Q32 58 54 46V22Z", RD) + E(32, 22, 22, 8, "#ffb3b3") + Pa("M18 30L28 50M46 30L36 50", null, YL, 3) + Pa("M14 6L30 20M50 6L34 20", null, BR, 3),
    flag: R2(14, 6, 4, 54, BR) + Pa("M18 8H54L44 20L54 32H18Z", RD),
    tent: Pa("M4 54L32 8L60 54Z", PU) + Pa("M32 8L32 54L20 54Z", "#b992ff") + Pa("M32 54L24 54L32 34L40 54Z", DK),
    duck: C(30, 40, 20, YL) + C(44, 22, 12, YL) + Pa("M54 22L64 26L54 28Z", OR) + C(46, 19, 2.5, DK) + Pa("M14 40Q24 52 38 44", null, "#ffb74a", 3),
    fish: E(28, 32, 22, 14, OR) + Pa("M48 32L62 20V44Z", OR) + C(16, 29, 3, DK) + Pa("M24 22Q32 32 24 42", null, "#e07b1a", 3),
    ship: Pa("M6 40H58L50 54H14Z", RD) + R2(30, 10, 3, 30, "#6b6480") + Pa("M33 10L52 34H33Z", WH) + Pa("M30 16L14 34H30Z", "#cfeaff") + Pa("M4 58Q16 52 28 58T52 58", null, BL, 3),
    bell: Pa("M32 8Q16 10 16 30V40L10 48H54L48 40V30Q48 10 32 8Z", YL) + C(32, 52, 5, OR),
    moon: Pa("M44 8A24 24 0 1 0 56 44A20 20 0 1 1 44 8Z", YL),
    sock: Pa("M20 6H40V32L56 42Q60 56 46 58Q36 58 26 48L20 36Z", PK) + R2(20, 6, 20, 8, PU),
    truck: R2(4, 22, 34, 26, BL, 3) + Pa("M38 30H52L60 40V48H38Z", "#1f7fe0") + C(16, 50, 7, DK) + C(48, 50, 7, DK) + R2(42, 32, 10, 8, "#cfeaff", 2),
    chick: C(32, 36, 22, YL) + Pa("M26 14Q32 4 38 14", null, OR, 3) + C(24, 32, 3, DK) + C(40, 32, 3, DK) + Pa("M28 40L32 46L36 40Z", OR),
    clock: C(32, 32, 24, WH, DK) + Pa("M32 16V32L44 38", null, DK, 4) + C(32, 32, 2.5, DK),
    shell: Pa("M32 54L8 30Q8 8 32 8Q56 8 56 30Z", "#ffc4dc") + Pa("M32 54L32 12M32 54L18 14M32 54L46 14M32 54L10 30M32 54L54 30", null, PK, 2.5),
    snail: C(38, 28, 18, "#b992ff") + Pa("M28 28A10 10 0 1 1 38 38", null, PU, 3) + Pa("M4 54Q4 44 20 44H56Q60 54 50 54Z", GR) + Pa("M10 44V32M16 44V34", null, GR, 3),
    spoon: E(32, 16, 12, 14, GY) + R2(29, 28, 6, 30, GY, 3),
    sheep: C(22, 30, 12, WH, GY) + C(34, 24, 12, WH, GY) + C(44, 32, 12, WH, GY) + C(32, 38, 13, WH, GY) + E(32, 44, 9, 10, DK) + C(28, 42, 2, WH) + C(36, 42, 2, WH),
    train: R2(6, 26, 34, 22, RD, 3) + R2(40, 16, 16, 32, "#6b6480", 3) + R2(10, 30, 10, 8, "#cfeaff") + R2(44, 10, 8, 10, DK) + C(16, 50, 6, DK) + C(32, 50, 6, DK) + C(48, 50, 6, DK),
    plant: Pa("M16 40H48L44 58H20Z", "#c98a4b") + Pa("M32 40V20", null, GR, 3) + Pa("M32 28Q16 28 14 14Q30 14 32 28Z", GR) + Pa("M32 24Q48 24 50 10Q34 10 32 24Z", GR),
    cloud: cloudS,
    apple: C(32, 38, 20, RD) + Pa("M32 18Q31 10 36 6", null, "#6b4a20", 3) + E(42, 12, 9, 5, GR),
    orange: C(32, 38, 20, OR) + E(40, 14, 9, 5, GR) + Pa("M32 18V12", null, "#6b4a20", 3),
    grapes: C(22, 28, 8, PU) + C(36, 28, 8, PU) + C(50, 28, 8, PU) + C(29, 41, 8, "#9a6bea") + C(43, 41, 8, PU) + C(36, 53, 8, "#9a6bea") + Pa("M36 18V8Q42 6 48 8", null, GR, 3),
    umbrella: Pa("M6 34A26 26 0 0 1 58 34Z", PK) + Pa("M32 34V52Q32 60 40 58", null, DK, 3.5) + Pa("M19 34Q19 28 32 28Q45 28 45 34", null, "#ffd3e8", 2),
    egg: E(32, 36, 16, 21, "#fff6e0") + Pa("M16 36Q16 14 32 15Q48 14 48 36Q48 57 32 57Q16 57 16 36Z", null, "#e8c98a", 3),
    rainbow: Pa("M6 52A26 26 0 0 1 58 52", null, RD, 7) + Pa("M13 52A19 19 0 0 1 51 52", null, YL, 7) + Pa("M20 52A12 12 0 0 1 44 52", null, BL, 7),
    kite: Pa("M32 4L52 28L32 52L12 28Z", PK) + Pa("M32 4V52M12 28H52", null, WH, 2) + Pa("M32 52Q22 58 32 60Q42 58 32 62", null, PU, 3),
    igloo: Pa("M6 52A26 26 0 0 1 58 52Z", WH, GY, 3) + R2(24, 40, 16, 12, DK, 6) + Pa("M10 40H54M14 28H50M32 26V40", null, GY, 2),
    leaf: Pa("M10 54Q8 14 54 10Q56 52 10 54Z", GR) + Pa("M10 54L40 24", null, "#25a06c", 3),
    star: '<polygon points="32,5 39,24 59,25 43,37 49,57 32,46 15,57 21,37 5,25 25,24" fill="#ffd23f"/>',
    heart: Pa("M32 56C6 38 6 14 20 12Q30 12 32 22Q34 12 44 12C58 14 58 38 32 56Z", "#ff5fa8"),
    gem: Pa("M18 10H46L58 26L32 58L6 26Z", BL) + Pa("M6 26H58M18 10L24 26L32 58M46 10L40 26L32 58M24 26L32 10L40 26", null, "#cfeaff", 2),
    crown: Pa("M6 46L10 18L22 30L32 12L42 30L54 18L58 46Z", YL) + R2(6, 46, 52, 8, OR, 3) + C(10, 16, 4, RD) + C(32, 10, 4, RD) + C(54, 16, 4, RD),
    flower: C(32, 14, 10, PK) + C(50, 28, 10, PK) + C(43, 50, 10, PK) + C(21, 50, 10, PK) + C(14, 28, 10, PK) + C(32, 32, 9, YL),
    car: Pa("M6 38Q6 30 14 30L22 18H42L50 30Q58 30 58 38V46H6Z", RD) + R2(24, 22, 16, 8, "#cfeaff") + C(18, 48, 7, DK) + C(46, 48, 7, DK),
    rocket: Pa("M32 4Q48 20 44 44H20Q16 20 32 4Z", WH, GY, 2) + C(32, 24, 6, BL) + Pa("M20 34L8 48L20 44Z", RD) + Pa("M44 34L56 48L44 44Z", RD) + Pa("M26 46L32 60L38 46Z", OR),
    wrench: Pa("M44 8A12 12 0 0 0 30 22L8 44A6 6 0 0 0 20 56L42 34A12 12 0 0 0 56 20L48 26L40 22L38 14Z", GY),
    gear: gearSvg(GY, WH),
    cog: gearSvg(PU, WH),
    cone: Pa("M32 6L48 52H16Z", OR) + R2(10, 52, 44, 8, "#ff7a1a", 3) + Pa("M26 24H38M22 38H42", null, WH, 5),
    trophy: Pa("M18 8H46V26Q46 40 32 42Q18 40 18 26Z", YL) + Pa("M18 12H8Q8 28 20 30M46 12H56Q56 28 44 30", null, YL, 4) + R2(28, 42, 8, 10, OR) + R2(18, 52, 28, 8, OR, 3),
    wand: Pa("M10 56L40 26", null, BR, 6) + '<polygon points="46,4 50,14 60,14 52,21 55,31 46,25 37,31 40,21 32,14 42,14" fill="#ffd23f"/>',
    book: R2(8, 10, 48, 44, PU, 4) + R2(14, 10, 36, 40, WH, 2) + Pa("M20 22H44M20 30H44M20 38H36", null, GY, 3),
    basket: Pa("M8 28H56L50 56H14Z", "#c98a4b") + Pa("M18 28Q18 6 32 6Q46 6 46 28", null, BR, 4) + Pa("M14 38H50M16 48H48", null, BR, 2),
    dino: E(28, 40, 22, 14, GR) + Pa("M8 42L0 50L14 48Z", GR) + R2(18, 50, 7, 10, "#25a06c", 2) + R2(34, 50, 7, 10, "#25a06c", 2) + Pa("M40 34L50 14Q52 8 58 12Q62 18 56 24L48 38Z", GR) + C(54, 16, 2.3, DK) + Pa("M20 28L24 20L28 28M30 28L34 20L38 28", null, "#25a06c", 3),
    unicorn: E(34, 40, 18, 17, WH) + Pa("M30 6L38 22L26 22Z", YL) + Pa("M18 22L22 34L12 30Z", PU) + Pa("M16 40Q8 50 16 60", null, PK, 5) + C(40, 36, 3, DK) + E(44, 48, 6, 4, PK) + Pa("M24 20L30 26", null, PK, 4),
    princess: Pa("M32 34L9 60H55Z", PK) + R2(24, 32, 16, 6, PK, 2) + Pa("M21 24Q19 6 32 6Q45 6 43 24Q39 14 32 14Q25 14 21 24Z", BR) + C(32, 23, 10, "#ffd9b8") + C(28, 23, 1.6, DK) + C(36, 23, 1.6, DK) + Pa("M28 28Q32 31 36 28", null, RD, 1.6) + Pa("M23 12L25 3L29 9L32 1L35 9L39 3L41 12Z", YL),
    castle: R2(8, 28, 48, 30, "#e9dcff", 2) + R2(4, 16, 14, 42, "#d4c4ff", 2) + R2(46, 16, 14, 42, "#d4c4ff", 2) + Pa("M4 16L11 4L18 16Z", PK) + Pa("M46 16L53 4L60 16Z", PK) + Pa("M24 28L32 12L40 28Z", PK) + R2(27, 42, 10, 16, PU, 5) + C(11, 30, 3, YL) + C(53, 30, 3, YL),
    home: Pa("M6 32L32 8L58 32V56H6Z", PU) + R2(26, 38, 12, 18, WH, 2),
    back: Pa("M54 32H14M30 14L12 32L30 50", null, PU, 8),
    speaker: Pa("M6 24H18L32 12V52L18 40H6Z", PU) + Pa("M40 22Q48 32 40 42M46 14Q60 32 46 50", null, PU, 4),
    muted: Pa("M6 24H18L32 12V52L18 40H6Z", PU) + Pa("M42 24L58 42M58 24L42 42", null, "#e0436b", 5),
    note: C(20, 48, 9, PU) + C(46, 42, 9, PU) + Pa("M28 48V12L54 6V42", null, PU, 5),
    check: Pa("M10 34L26 50L56 14", null, WH, 9),
    lock: R2(14, 28, 36, 28, "#8d87a3", 6) + Pa("M22 28V20Q22 8 32 8Q42 8 42 20V28", null, "#8d87a3", 6) + C(32, 42, 4, WH),
    rain: cloudS + Pa("M20 48L16 58M32 48L28 58M44 48L40 58", null, BL, 3)
  }).forEach(([k, v]) => {
    ART[k] = svg(v);
  });
  Object.entries({
    map: R2(6, 12, 52, 40, "#ffe9a8", 3) + Pa("M6 22L22 16L42 24L58 18", null, "#e0a84a", 2) + Pa("M22 16V50M42 24V50", null, "#e0a84a", 2) + Pa("M14 42Q26 30 38 42T54 34", null, RD, 3),
    can: R2(14, 12, 36, 42, "#ff7a7a", 4) + R2(14, 12, 36, 7, GY) + R2(14, 47, 36, 7, GY) + R2(14, 26, 36, 14, WH) + C(32, 33, 4, RD),
    ant: C(14, 40, 9, DK) + C(32, 40, 10, DK) + C(51, 35, 8, DK) + Pa("M53 29L58 18M48 29L44 18", null, DK, 2.5) + Pa("M14 48L10 58M24 48L22 58M32 50V60M40 48L44 58", null, DK, 2.5),
    bat: E(32, 36, 9, 12, DK) + Pa("M23 30Q8 14 3 30Q9 28 12 38Q17 34 23 40Z", DK) + Pa("M41 30Q56 14 61 30Q55 28 52 38Q47 34 41 40Z", DK) + Pa("M26 26L24 16L31 23M38 26L40 16L33 23", DK) + C(29, 32, 2, YL) + C(35, 32, 2, YL),
    hen: C(30, 40, 19, "#f1d9b5") + C(46, 24, 11, "#f1d9b5") + Pa("M40 14Q43 6 47 12Q51 5 54 14", RD) + Pa("M56 24L63 28L56 30Z", OR) + C(48, 22, 2.2, DK) + Pa("M22 48Q34 46 40 36", null, "#c98a4b", 3) + Pa("M26 58V62M34 58V62", null, OR, 3),
    fox: Pa("M8 8L26 22L38 22L56 8L58 34Q50 56 32 58Q14 56 6 34Z", OR) + Pa("M20 44Q32 58 44 44Q32 40 20 44Z", WH) + C(24, 34, 3, DK) + C(40, 34, 3, DK) + C(32, 50, 3, DK),
    log: E(12, 34, 7, 15, "#e0b070") + R2(12, 19, 40, 30, BR) + E(52, 34, 7, 15, "#c98a4b") + Pa("M52 29A3 5 0 1 0 52 39", null, BR, 1.5),
    mug: R2(12, 18, 34, 38, PK, 6) + Pa("M46 26Q60 26 58 40Q56 50 46 48", null, PK, 5) + Pa("M22 12Q18 6 22 2M32 12Q28 6 32 2", null, GY, 2.5),
    rat: E(30, 40, 22, 13, GY) + C(50, 34, 9, GY) + C(46, 24, 5, "#ffb3d1") + C(52, 33, 1.8, DK) + C(58, 36, 2, PK) + Pa("M8 44Q-2 52 10 58", null, PK, 3),
    lip: Pa("M6 32Q20 16 32 26Q44 16 58 32Q44 52 32 50Q20 52 6 32Z", RD) + Pa("M10 32Q32 37 54 32", null, "#a8203a", 3),
    van: R2(4, 20, 56, 28, BL, 6) + R2(10, 26, 14, 10, "#cfeaff", 2) + R2(28, 26, 14, 10, "#cfeaff", 2) + R2(46, 26, 10, 10, "#cfeaff", 2) + C(16, 50, 7, DK) + C(48, 50, 7, DK),
    crab: E(32, 38, 20, 14, RD) + Pa("M14 30Q4 20 12 12Q18 14 18 22M50 30Q60 20 52 12Q46 14 46 22", null, RD, 5) + C(26, 30, 3, WH) + C(38, 30, 3, WH) + Pa("M10 46L2 54M14 50L8 60M54 46L62 54M50 50L56 60", null, RD, 3),
    milk: Pa("M18 22L32 8L46 22V58H18Z", WH, GY, 2.5) + R2(18, 32, 28, 16, BL) + C(32, 40, 4, WH),
    nest: E(26, 28, 6, 8, "#cfeaff") + E(38, 28, 6, 8, "#cfeaff") + Pa("M6 34Q32 66 58 34Q56 50 32 56Q8 50 6 34Z", BR),
    hand: Pa("M18 58V36L12 26Q10 22 16 22L22 30V10Q22 6 26 6T30 10V8Q30 4 34 4T38 8V12Q38 8 42 8T46 12V32L50 22Q54 20 54 26L48 44Q46 58 36 58Z", "#ffd3a8", "#d9a066", 2),
    stop: '<polygon points="22,6 42,6 58,22 58,42 42,58 22,58 6,42 6,22" fill="#ff5d6c"/>' + R2(16, 28, 32, 8, WH, 3),
    gift: R2(8, 26, 48, 30, PK, 3) + R2(6, 18, 52, 12, "#ff5fa8", 3) + R2(28, 18, 8, 38, YL) + Pa("M32 18Q20 2 14 12Q18 22 32 18Q46 22 50 12Q44 2 32 18Z", YL),
    drop: Pa("M32 4Q54 30 50 42A18 18 0 0 1 14 42Q10 30 32 4Z", BL) + Pa("M22 42A10 10 0 0 0 30 52", null, "#cfeaff", 3),
    tree: R2(28, 36, 8, 24, BR) + C(32, 24, 16, GR) + C(20, 32, 12, GR) + C(44, 32, 12, GR),
    bee: E(32, 38, 18, 13, YL) + Pa("M24 28V48M32 26V50M40 28V48", null, DK, 4) + E(24, 20, 9, 6, "#cfeaff") + E(40, 20, 9, 6, "#cfeaff") + C(51, 36, 2, DK),
    owl: E(32, 36, 19, 22, BR) + E(32, 46, 10, 9, "#d9b27a") + C(23, 28, 8, WH) + C(41, 28, 8, WH) + C(23, 28, 3.5, DK) + C(41, 28, 3.5, DK) + Pa("M28 37L32 45L36 37Z", OR) + Pa("M16 12L24 20M48 12L40 20", null, BR, 4),
    cow: R2(10, 18, 44, 34, WH, 10) + C(18, 30, 7, DK) + C(46, 40, 6, DK) + Pa("M10 22L4 14M54 22L60 14", null, GY, 3) + E(32, 48, 13, 8, PK) + C(27, 48, 1.8, DK) + C(37, 48, 1.8, DK) + C(24, 28, 2.5, DK) + C(40, 28, 2.5, DK),
    toy: C(18, 16, 8, "#c98a4b") + C(46, 16, 8, "#c98a4b") + C(32, 40, 17, "#c98a4b") + C(32, 26, 13, "#c98a4b") + E(32, 30, 6, 5, "#f1d9b5") + C(27, 23, 2, DK) + C(37, 23, 2, DK) + C(32, 29, 2, DK),
    light: Pa("M32 4A18 18 0 0 0 20 36Q22 42 22 46H42Q42 42 44 36A18 18 0 0 0 32 4Z", YL) + R2(24, 46, 16, 5, GY, 2) + R2(26, 53, 12, 5, GY, 2) + Pa("M27 30L32 20L37 30", null, OR, 2),
    boat: Pa("M8 44H56L48 56H16Z", BR) + R2(31, 8, 3, 36, "#6b6480") + Pa("M34 10L52 40H34Z", WH, GY, 1.5) + Pa("M30 16L14 40H30Z", PK),
    shirt: Pa("M22 8L6 18L12 30L20 26V56H44V26L52 30L58 18L42 8Q32 18 22 8Z", BL),
    bird: C(30, 34, 18, BL) + C(46, 24, 10, BL) + Pa("M54 24L62 28L54 30Z", OR) + C(48, 22, 2.2, DK) + Pa("M14 34Q4 30 6 42Q14 44 22 40Z", "#1f7fe0") + Pa("M26 52V60M34 52V60", null, OR, 3),
    fork: Pa("M20 6V22Q20 30 28 30V58H36V30Q44 30 44 22V6M32 6V28", null, GY, 5),
    tooth: Pa("M14 14Q22 6 32 12Q42 6 50 14Q54 28 46 36Q44 58 38 58Q34 58 32 44Q30 58 26 58Q20 58 18 36Q10 28 14 14Z", WH, GY, 2.5),
    spider: C(32, 38, 10, DK) + C(32, 22, 7, DK) + Pa("M24 36L8 28L4 40M24 40L10 48L8 58M40 36L56 28L60 40M40 40L54 48L56 58", null, DK, 3) + C(29, 20, 1.8, WH) + C(35, 20, 1.8, WH),
    goat: C(32, 36, 18, "#f1e6d0") + Pa("M20 22L14 8L26 18M44 22L50 8L38 18", null, "#8d87a3", 3.5) + Pa("M22 46Q32 62 42 46", null, "#f1e6d0", 4) + C(25, 32, 2.5, DK) + C(39, 32, 2.5, DK) + E(32, 44, 5, 3, PK),
    coat: Pa("M22 6L6 16V56H24V30L32 40L40 30V56H58V16L42 6L32 20Z", "#c98a4b") + C(32, 48, 2.5, DK) + C(32, 38, 2.5, DK),
    ring: Pa("M32 58A18 18 0 1 1 32 22A18 18 0 0 1 32 58Z", null, YL, 7) + '<polygon points="22,18 32,4 42,18 32,28" fill="#3fa2ff"/>',
    jet: E(32, 32, 28, 6, "#e6f0ff") + Pa("M26 30L16 12H26L42 30Z", GY) + Pa("M26 34L16 52H26L42 34Z", GY) + Pa("M54 30L60 24V32Z", RD) + C(48, 31, 2.5, BL),
    pen: Pa("M10 54L12 42L44 10L54 20L22 52Z", BL) + Pa("M10 54L12 42L22 52Z", PK) + Pa("M44 10L54 20L50 24L40 14Z", GY),
    snake: Pa("M8 54Q16 36 26 48T44 40T56 22", null, GR, 8) + C(56, 18, 7, GR) + C(58, 16, 1.8, DK),
    seed: E(32, 36, 10, 14, BR) + Pa("M4 54Q32 46 60 54", null, "#8a5a2b", 4),
    sprout: Pa("M32 56V34", null, GR, 4) + Pa("M32 40Q18 40 16 28Q30 28 32 40Z", GR) + Pa("M32 34Q46 34 48 22Q34 22 32 34Z", GR) + Pa("M6 58H58", null, BR, 5),
    sunrise: Pa("M16 48A16 16 0 0 1 48 48Z", YL) + Pa("M4 48H60", null, BR, 4) + Pa("M32 22V10M12 30L6 24M52 30L58 24", null, OR, 3),
    sunset: Pa("M16 48A16 16 0 0 1 48 48Z", OR) + Pa("M4 48H60", null, PU, 4) + Pa("M10 56H54", null, PK, 3),
    hatch: E(32, 46, 17, 13, "#fff6e0") + C(32, 30, 10, YL) + C(29, 28, 1.8, DK) + C(35, 28, 1.8, DK) + Pa("M31 33L33 33L32 36Z", OR) + Pa("M15 42L21 36L27 42L33 36L39 42L45 36L49 42", null, "#e8c98a", 2.5)
  }).forEach(([k, v]) => {
    ART[k] = svg(v);
  });
  Object.entries(window.SPARKLE_ART_EXTRA || {}).forEach(([k, v]) => {
    ART[k] = svg('<g transform="translate(32 32) scale(.93) translate(-32 -32)">' + v + "</g>");
  });
  var nz = (x) => x.replace(/️/g, "");
  var E2A = {};
  Object.entries({ "\u{1F431}": "cat", "\u{1F9E2}": "cap", "\u{1F373}": "pan", "\u{1F4CC}": "pin", "\u{1F436}": "dog", "\u{1F437}": "pig", "\u{1F452}": "hat", "\u{1F45C}": "bag", "\u2600\uFE0F": "sun", "\u{1F68C}": "bus", "\u{1F41B}": "bug", "\u{1F964}": "cup", "\u{1F95C}": "nut", "\u{1F6CF}\uFE0F": "bed", "\u{1F578}\uFE0F": "web", "\u{1F4E6}": "box", "\u{1F438}": "frog", "\u{1F941}": "drum", "\u{1F6A9}": "flag", "\u26FA": "tent", "\u{1F986}": "duck", "\u{1F41F}": "fish", "\u{1F6A2}": "ship", "\u{1F514}": "bell", "\u{1F319}": "moon", "\u{1F9E6}": "sock", "\u{1F69A}": "truck", "\u{1F424}": "chick", "\u{1F550}": "clock", "\u{1F41A}": "shell", "\u{1F40C}": "snail", "\u{1F944}": "spoon", "\u{1F411}": "sheep", "\u{1F682}": "train", "\u{1F331}": "plant", "\u2601\uFE0F": "cloud", "\u{1F34E}": "apple", "\u{1F34A}": "orange", "\u{1F347}": "grapes", "\u2602\uFE0F": "umbrella", "\u{1F95A}": "egg", "\u{1F308}": "rainbow", "\u{1FA81}": "kite", "\u{1F343}": "leaf" }).forEach(([k, v]) => {
    E2A[nz(k)] = v;
  });
  Object.entries({ "\u{1F5FA}\uFE0F": "map", "\u{1F96B}": "can", "\u{1F41C}": "ant", "\u{1F987}": "bat", "\u{1F414}": "hen", "\u{1F98A}": "fox", "\u2615": "mug", "\u{1F400}": "rat", "\u{1F444}": "lip", "\u{1F690}": "van", "\u{1F980}": "crab", "\u{1F95B}": "milk", "\u270B": "hand", "\u{1F6D1}": "stop", "\u{1F381}": "gift", "\u{1F4A7}": "drop", "\u{1F333}": "tree", "\u{1F41D}": "bee", "\u{1F989}": "owl", "\u{1F42E}": "cow", "\u{1F9F8}": "toy", "\u{1F4A1}": "light", "\u26F5": "boat", "\u{1F455}": "shirt", "\u{1F426}": "bird", "\u{1F374}": "fork", "\u{1F9B7}": "tooth", "\u{1F577}\uFE0F": "spider", "\u{1F410}": "goat", "\u{1F9E5}": "coat", "\u{1F48D}": "ring", "\u2708\uFE0F": "jet", "\u{1F58A}\uFE0F": "pen", "\u{1F3C6}": "trophy", "\u{1F48E}": "gem", "\u2B50": "star", "\u{1F697}": "car", "\u{1F4D6}": "book", "\u{1F451}": "crown", "\u{1F3B5}": "note", "\u{1F327}\uFE0F": "rain", "\u{1F40D}": "snake", "\u{1F337}": "flower" }).forEach(([k, v]) => {
    E2A[nz(k)] = v;
  });
  Object.entries({ "\u{1F42F}": "tiger", "\u{1F422}": "turtle", "\u{1F42D}": "mouse", "\u{1F43B}": "bear", "\u{1F434}": "horse", "\u{1F418}": "elephant", "\u{1F981}": "lion", "\u{1F430}": "rabbit", "\u{1F433}": "whale", "\u{1F993}": "zebra", "\u{1F419}": "octopus", "\u{1F988}": "shark", "\u{1F9A2}": "swan", "\u{1F355}": "pizza", "\u{1F34C}": "banana", "\u{1F349}": "watermelon", "\u{1F9C0}": "cheese", "\u{1F33D}": "corn", "\u{1F351}": "peach", "\u{1F511}": "key", "\u{1FA91}": "chair", "\u{1F6C1}": "tub", "\u{1F9FC}": "soap", "\u{1F4EC}": "mail", "\u26D3\uFE0F": "chain", "\u{1F97E}": "boot", "\u{1F9F9}": "broom", "\u{1F6D2}": "cart", "\u{1F9E3}": "scarf", "\u{1F699}": "jeep", "\u26EA": "church", "\u{1F921}": "clown", "\u{1F466}": "boy", "\u{1F467}": "girl", "\u{1F30A}": "sea", "\u{1F375}": "tea", "\u{1F37D}\uFE0F": "dish", "\u{1F9A8}": "skunk", "\u{1F3A8}": "paint", "\u{1F3E0}": "home", "\u{1F680}": "rocket", "\u{1F512}": "lock" }).forEach(([k, v]) => {
    E2A[nz(k)] = v;
  });
  Object.entries({ "\u{1F468}": "man", "\u{1F9D2}": "kid", "\u{1F6B0}": "tap", "\u{1F634}": "nap", "\u{1F356}": "ham", "\u{1F5D1}\uFE0F": "bin", "\u26FD": "gas", "\u{1F622}": "sad", "\u{1F621}": "mad", "\u{1F9B5}": "leg", "\u{1F917}": "hug", "\u{1F3C3}": "run", "\u2702\uFE0F": "cut", "\u{1F51F}": "ten", "\u{1F534}": "red", "\u{1F945}": "net", "\u{1F4A6}": "wet", "\u26A1": "zap", "\u{1F525}": "fire", "\u{1F695}": "cab", "\u{1F4DD}": "pad", "\u{1F3F7}\uFE0F": "tag", "\u2699\uFE0F": "cog" }).forEach(([k, v]) => {
    E2A[nz(k)] = v;
  });

  // ../js/puzzles/sparkle.js
  var rnd2 = (n) => Math.floor(Math.random() * n);
  var pick = (a) => a[rnd2(a.length)];
  var shuffle = (a) => {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = rnd2(i + 1);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  var sleep2 = (ms) => new Promise((r) => setTimeout(r, ms));
  var el = (t, c, h) => {
    const e = document.createElement(t);
    if (c) e.className = c;
    if (h != null) e.innerHTML = h;
    return e;
  };
  var RUN = null;
  function setRunner(r) {
    RUN = r;
  }
  var cur = { tok: 0, key: null, idx: 0, miss: 0, locked: false, restarting: false, last: null, q: { wrong: 0 }, say: "" };
  var S = { seen: {} };
  var $ = (s) => RUN.root.querySelector(s);
  var stage = () => RUN.stage;
  var W2 = innerWidth;
  var H2 = innerHeight;
  addEventListener("resize", () => {
    W2 = innerWidth;
    H2 = innerHeight;
  });
  var say2 = (t, o) => {
    say(t, o);
    return sleep2(Math.min(o && o.max || 700, 700));
  };
  var burst = (x, y, n, p) => RUN && RUN.burst && RUN.burst(x, y, n, p);
  function setPrompt(text, spoken, opts) {
    RUN.promptEl.textContent = text;
    cur.say = spoken || text;
    RUN.setSay(cur.say);
    if (!opts || !opts.silent) return say2(cur.say);
    return Promise.resolve();
  }
  function slip(node, o) {
    RUN.onWrong(node, o);
  }
  async function win2(node, phrase) {
    if (cur.locked) return;
    cur.locked = true;
    await RUN.onRight(node, phrase);
  }
  var T = () => ({ castP: "Tap the magic wand to cast the spell!", castS: "Abracadabra! " });
  var OBJL = () => [document.body.classList.contains("sunny") ? "flower" : "bat", "star", "gem", "crown", "heart", "flower"].map((n) => ART[n]).filter(Boolean);
  var WANDI = () => ART.wand;
  var hasArt = (p) => p.startsWith("svg:") || !!E2A[nz(p)];
  var P = (p) => {
    if (p.startsWith("svg:")) return ART[p.slice(4)];
    if (E2A[nz(p)]) return ART[E2A[nz(p)]];
    return p;
  };
  var IC = (n) => ART[n] || "";
  var tokHTML = (t) => t.map((x) => '<b class="' + tokCls(x) + '">' + x + "</b>").join("");
  var chunk = (n, k) => {
    const r = [];
    while (n > 0) {
      r.push(Math.min(k, n));
      n -= k;
    }
    return r;
  };
  var words = () => WORDS.filter((w) => hasArt(w.pic));
  var pics = () => PICS.filter((p) => hasArt(p[1]));
  var SND = { a: "ay", b: "bee", c: "see", d: "dee", e: "ee", f: "eff", g: "gee", h: "aitch", i: "eye", j: "jay", k: "kay", l: "el", m: "em", n: "en", o: "oh", p: "pee", q: "cue", r: "are", s: "ess", t: "tee", u: "you", v: "vee", w: "double you", x: "ex", y: "why", z: "zee", sh: "sh as in ship", ch: "ch as in chip", th: "th as in thumb", ck: "kay", ll: "el", oo: "oo as in moon", ee: "ee as in bee", ai: "ay as in rain", ar: "are as in car", ou: "ow as in cloud", ng: "ing", nk: "ink", oa: "oh as in boat", or: "or as in fork", ir: "er as in bird", er: "er as in tiger", ur: "er as in surf", igh: "eye as in light", ea: "ee as in leaf", oy: "oy as in toy", oi: "oy as in oil", ow: "ow as in cow", ay: "ay as in day" };
  var VT = ["a", "e", "i", "o", "u", "ee", "ea", "oa", "ai", "ay", "oo", "ow", "oy", "oi", "ar", "or", "er", "ir", "ur", "igh", "ou"];
  var snd = (t) => SND[t] || t;
  var base3 = "atpnmcisodgbhuefljrwzkv".split("");
  var DIST5 = ["sh", "ch", "th", "ck", "ng", "oo", "ee", "ai", "oa", "ar", "or", "ow", "ou"];
  var LET = { 1: "atpnmcis".split(""), 2: "atpnmcisodgbh".split(""), 3: base3, 4: base3, 5: [...base3, "sh", "ch", "th"] };
  var PICS0 = [
    ["a", "\u{1F34E}", "apple"],
    ["a", "\u{1F41C}", "ant"],
    ["t", "\u{1F42F}", "tiger"],
    ["t", "\u{1F422}", "turtle"],
    ["p", "\u{1F437}", "pig"],
    ["p", "\u{1F355}", "pizza"],
    ["n", "svg:nest", "nest"],
    ["n", "\u{1F443}", "nose"],
    ["m", "\u{1F319}", "moon"],
    ["m", "\u{1F42D}", "mouse"],
    ["c", "\u{1F431}", "cat"],
    ["c", "\u{1F42E}", "cow"],
    ["i", "\u{1F98E}", "iguana"],
    ["s", "\u2600\uFE0F", "sun"],
    ["s", "\u2B50", "star"],
    ["s", "\u{1F40D}", "snake"],
    ["o", "\u{1F419}", "octopus"],
    ["o", "\u{1F34A}", "orange"],
    ["d", "\u{1F436}", "dog"],
    ["d", "\u{1F986}", "duck"],
    ["g", "\u{1F410}", "goat"],
    ["g", "\u{1F347}", "grapes"],
    ["b", "\u{1F34C}", "banana"],
    ["b", "\u{1F43B}", "bear"],
    ["h", "\u{1F434}", "horse"],
    ["h", "\u{1F3E0}", "house"],
    ["u", "\u2602\uFE0F", "umbrella"],
    ["e", "\u{1F95A}", "egg"],
    ["e", "\u{1F418}", "elephant"],
    ["f", "\u{1F41F}", "fish"],
    ["f", "\u{1F438}", "frog"],
    ["l", "\u{1F981}", "lion"],
    ["l", "\u{1F343}", "leaf"],
    ["r", "\u{1F430}", "rabbit"],
    ["r", "\u{1F308}", "rainbow"],
    ["w", "\u{1F433}", "whale"],
    ["w", "\u{1F349}", "watermelon"],
    ["z", "\u{1F993}", "zebra"],
    ["k", "\u{1FA81}", "kite"],
    ["j", "svg:jam", "jam"],
    ["j", "\u{1F579}\uFE0F", "joystick"],
    ["sh", "\u{1F6A2}", "ship"],
    ["sh", "\u{1F411}", "sheep"],
    ["sh", "\u{1F41A}", "shell"],
    ["ch", "\u{1F424}", "chick"],
    ["ch", "\u{1F9C0}", "cheese"],
    ["ch", "\u{1FA91}", "chair"],
    ["th", "\u{1F44D}", "thumb"],
    ["th", "\u{1F9F5}", "thread"],
    ["t", "\u26FA", "tent"],
    ["h", "\u{1F452}", "hat"],
    ["b", "\u{1F68C}", "bus"],
    ["b", "\u{1F41B}", "bug"],
    ["d", "\u{1F941}", "drum"],
    ["f", "\u{1F6A9}", "flag"],
    ["l", "svg:lamp", "lamp"],
    ["s", "\u{1F9E6}", "sock"],
    ["n", "\u{1F95C}", "nut"],
    ["i", "svg:igloo", "igloo"],
    ["w", "\u{1F578}\uFE0F", "web"],
    ["j", "svg:jug", "jug"],
    ["r", "svg:rug", "rug"],
    ["m", "svg:mop", "mop"],
    ["c", "\u{1F9E2}", "cap"],
    ["c", "\u{1F964}", "cup"],
    ["p", "\u{1F373}", "pan"],
    ["b", "\u{1F514}", "bell"],
    ["v", "\u{1F690}", "van"],
    ["v", "\u{1F3BB}", "violin"],
    ["v", "\u{1F30B}", "volcano"],
    ["k", "\u{1F511}", "key"],
    ["k", "\u{1F95D}", "kiwi"],
    ["k", "\u{1F998}", "kangaroo"],
    ["z", "\u26A1", "zap"],
    ["z", "\u{1F910}", "zipper"],
    ["u", "\u2B06\uFE0F", "up"]
  ];
  var WORDLIST = [
    [1, "c.a.t", "\u{1F431}"],
    [1, "m.a.p", "\u{1F5FA}\uFE0F"],
    [1, "c.a.p", "\u{1F9E2}"],
    [1, "p.a.n", "\u{1F373}"],
    [1, "p.i.n", "\u{1F4CC}"],
    [1, "m.a.n", "\u{1F468}"],
    [1, "c.a.n", "\u{1F96B}"],
    [1, "t.a.p", "\u{1F6B0}"],
    [1, "n.a.p", "\u{1F634}"],
    [1, "a.n.t", "\u{1F41C}"],
    [1, "m.a.t", "svg:mat"],
    [1, "t.i.n", "svg:tin"],
    [1, "s.i.t", "svg:sit"],
    [1, "s.i.p", "svg:sip"],
    [2, "d.o.g", "\u{1F436}"],
    [2, "p.i.g", "\u{1F437}"],
    [2, "b.a.t", "\u{1F987}"],
    [2, "h.a.t", "\u{1F452}"],
    [2, "b.a.g", "\u{1F45C}"],
    [2, "p.o.t", "svg:pot"],
    [2, "m.o.p", "svg:mop"],
    [2, "h.a.m", "\u{1F356}"],
    [2, "b.i.n", "\u{1F5D1}\uFE0F"],
    [2, "h.o.t", "\u{1F525}"],
    [2, "g.a.s", "\u26FD"],
    [2, "s.a.d", "\u{1F622}"],
    [2, "m.a.d", "\u{1F621}"],
    [2, "c.a.b", "\u{1F695}"],
    [2, "p.a.d", "\u{1F4DD}"],
    [2, "t.a.g", "\u{1F3F7}\uFE0F"],
    [2, "b.i.b", "svg:bib"],
    [2, "c.o.g", "\u2699\uFE0F"],
    [2, "d.i.g", "svg:dig"],
    [2, "p.o.d", "svg:pod"],
    [3, "s.u.n", "\u2600\uFE0F"],
    [3, "b.u.s", "\u{1F68C}"],
    [3, "b.u.g", "\u{1F41B}"],
    [3, "c.u.p", "\u{1F964}"],
    [3, "n.u.t", "\u{1F95C}"],
    [3, "b.e.d", "\u{1F6CF}\uFE0F"],
    [3, "h.e.n", "\u{1F414}"],
    [3, "p.e.n", "\u{1F58A}\uFE0F"],
    [3, "w.e.b", "\u{1F578}\uFE0F"],
    [3, "l.e.g", "\u{1F9B5}"],
    [3, "j.e.t", "\u2708\uFE0F"],
    [3, "f.o.x", "\u{1F98A}"],
    [3, "b.o.x", "\u{1F4E6}"],
    [3, "r.u.g", "svg:rug"],
    [3, "j.u.g", "svg:jug"],
    [3, "j.a.m", "svg:jam"],
    [3, "r.a.t", "\u{1F400}"],
    [3, "l.i.p", "\u{1F444}"],
    [3, "k.i.d", "\u{1F9D2}"],
    [3, "w.i.n", "\u{1F3C6}"],
    [3, "l.o.g", "svg:log"],
    [3, "h.u.g", "\u{1F917}"],
    [3, "m.u.g", "\u2615"],
    [3, "t.u.b", "\u{1F6C1}"],
    [3, "r.u.n", "\u{1F3C3}"],
    [3, "c.u.t", "\u2702\uFE0F"],
    [3, "t.e.n", "\u{1F51F}"],
    [3, "g.e.m", "\u{1F48E}"],
    [3, "r.e.d", "\u{1F534}"],
    [3, "n.e.t", "\u{1F945}"],
    [3, "w.e.t", "\u{1F4A6}"],
    [3, "v.a.n", "\u{1F690}"],
    [3, "z.a.p", "\u26A1"],
    [3, "b.u.n", "svg:bun"],
    [3, "f.a.n", "svg:fan"],
    [3, "f.i.n", "svg:fin"],
    [3, "h.u.t", "svg:hut"],
    [3, "w.i.g", "svg:wig"],
    [3, "j.a.r", "svg:jar"],
    [3, "f.i.g", "svg:fig"],
    [3, "g.u.m", "svg:gum"],
    [4, "f.r.o.g", "\u{1F438}"],
    [4, "c.r.a.b", "\u{1F980}"],
    [4, "d.r.u.m", "\u{1F941}"],
    [4, "f.l.a.g", "\u{1F6A9}"],
    [4, "t.e.n.t", "\u26FA"],
    [4, "l.a.m.p", "svg:lamp"],
    [4, "s.o.ck", "\u{1F9E6}"],
    [4, "d.u.ck", "\u{1F986}"],
    [4, "f.i.sh", "\u{1F41F}"],
    [4, "sh.i.p", "\u{1F6A2}"],
    [4, "m.i.l.k", "\u{1F95B}"],
    [4, "n.e.s.t", "svg:nest"],
    [4, "b.e.ll", "\u{1F514}"],
    [4, "h.a.n.d", "\u270B"],
    [4, "p.l.u.m", "svg:plum"],
    [4, "s.l.e.d", "svg:sled"],
    [4, "m.oo.n", "\u{1F319}"],
    [4, "c.l.a.p", "\u{1F44F}"],
    [4, "d.r.i.p", "\u{1F4A7}"],
    [4, "w.a.n.d", "svg:wand"],
    [4, "s.t.o.p", "\u{1F6D1}"],
    [4, "g.i.f.t", "\u{1F381}"],
    [4, "s.w.a.n", "\u{1F9A2}"],
    [4, "c.l.i.p", "\u{1F4CE}"],
    [4, "p.l.u.g", "\u{1F50C}"],
    [4, "s.a.n.d", "\u{1F3DC}\uFE0F"],
    [4, "g.r.i.n", "\u{1F601}"],
    [4, "s.p.i.n", "\u{1F300}"],
    [4, "s.w.i.m", "\u{1F3CA}"],
    [4, "d.i.sh", "\u{1F37D}\uFE0F"],
    [4, "sh.o.p", "\u{1F3EA}"],
    [4, "p.i.ll", "\u{1F48A}"],
    [4, "l.o.ck", "\u{1F512}"],
    [4, "ch.i.p", "\u{1F35F}"],
    [5, "r.o.ck.e.t", "\u{1F680}"],
    [5, "t.r.u.ck", "\u{1F69A}"],
    [5, "ch.i.ck", "\u{1F424}"],
    [5, "c.l.o.ck", "\u{1F550}"],
    [5, "sh.e.ll", "\u{1F41A}"],
    [5, "s.n.ai.l", "\u{1F40C}"],
    [5, "s.p.oo.n", "\u{1F944}"],
    [5, "sh.ee.p", "\u{1F411}"],
    [5, "t.r.ai.n", "\u{1F682}"],
    [5, "sh.ar.k", "\u{1F988}"],
    [5, "p.l.a.n.t", "\u{1F331}"],
    [5, "s.k.u.n.k", "\u{1F9A8}"],
    [5, "s.t.i.ck", "svg:stick"],
    [5, "b.r.u.sh", "svg:brush"],
    [5, "c.l.ou.d", "\u2601\uFE0F"],
    [5, "g.oa.t", "\u{1F410}"],
    [5, "b.oa.t", "\u26F5"],
    [5, "c.oa.t", "\u{1F9E5}"],
    [5, "s.oa.p", "\u{1F9FC}"],
    [5, "r.ai.n", "\u{1F327}\uFE0F"],
    [5, "m.ai.l", "\u{1F4EC}"],
    [5, "p.ai.n.t", "\u{1F3A8}"],
    [5, "ch.ai.n", "\u26D3\uFE0F"],
    [5, "t.r.ee", "\u{1F333}"],
    [5, "b.ee", "\u{1F41D}"],
    [5, "f.ee.t", "\u{1F9B6}"],
    [5, "j.ee.p", "\u{1F699}"],
    [5, "b.oo.k", "\u{1F4D6}"],
    [5, "b.oo.t", "\u{1F97E}"],
    [5, "b.r.oo.m", "\u{1F9F9}"],
    [5, "t.oo.th", "\u{1F9B7}"],
    [5, "c.ar", "\u{1F697}"],
    [5, "ar.m", "\u{1F4AA}"],
    [5, "c.ar.t", "\u{1F6D2}"],
    [5, "s.c.ar.f", "\u{1F9E3}"],
    [5, "f.or.k", "\u{1F374}"],
    [5, "c.or.n", "\u{1F33D}"],
    [5, "ow.l", "\u{1F989}"],
    [5, "c.ow", "\u{1F42E}"],
    [5, "c.l.ow.n", "\u{1F921}"],
    [5, "c.r.ow.n", "\u{1F451}"],
    [5, "s.o.ng", "\u{1F3B5}"],
    [5, "s.i.ng", "\u{1F3A4}"],
    [5, "r.i.ng", "\u{1F48D}"],
    [5, "k.i.ng", "\u{1F934}"],
    [5, "b.a.nk", "\u{1F3E6}"],
    [5, "t.oy", "\u{1F9F8}"],
    [5, "b.oy", "\u{1F466}"],
    [5, "oi.l", "\u{1F6E2}\uFE0F"],
    [5, "l.igh.t", "\u{1F4A1}"],
    [5, "n.igh.t", "\u{1F303}"],
    [5, "l.ea.f", "\u{1F343}"],
    [5, "p.ea.ch", "\u{1F351}"],
    [5, "b.ea.ch", "\u{1F3D6}\uFE0F"],
    [5, "t.ea", "\u{1F375}"],
    [5, "s.ea", "\u{1F30A}"],
    [5, "m.ea.t", "\u{1F969}"],
    [5, "b.ir.d", "\u{1F426}"],
    [5, "g.ir.l", "\u{1F467}"],
    [5, "sh.ir.t", "\u{1F455}"],
    [5, "s.ur.f", "\u{1F3C4}"],
    [5, "ch.ur.ch", "\u26EA"],
    [5, "s.p.i.d.er", "\u{1F577}\uFE0F"],
    [5, "t.i.g.er", "\u{1F42F}"],
    [5, "l.u.n.ch", "\u{1F371}"],
    [5, "m.a.th", "\u{1F522}"],
    [5, "s.t.ar", "\u2B50"]
  ];
  var WORDS = WORDLIST.map(([L, s, pic]) => ({ L, t: s.split("."), word: s.split(".").join(""), pic }));
  var INITSET = new Set(LET[5]);
  var HINT = { "cap": "a hat with a brim", "pan": "a pan for cooking", "pin": "a pin that holds things", "can": "a tin can", "tap": "a tap that water comes out of", "nap": "a short sleep", "mat": "a mat on the floor", "tin": "a tin, a small metal box", "sit": "to sit down", "sip": "to sip a drink", "pot": "a pot for cooking", "mop": "a mop for cleaning the floor", "ham": "ham, a pink meat", "bin": "a bin for rubbish", "hot": "hot, like fire", "gas": "gas for the car", "sad": "feeling sad", "mad": "feeling mad or cross", "cab": "a taxi cab", "pad": "a pad of paper for writing", "tag": "a tag with a price", "bib": "a bib you wear when you eat", "cog": "a cog, a gear wheel", "dig": "to dig a hole", "pod": "a pea pod", "cup": "a cup to drink from", "pen": "a pen for writing", "web": "a spider web", "jet": "a jet plane", "rug": "a rug on the floor", "jug": "a jug for pouring", "jam": "sweet jam to spread", "kid": "a child", "win": "to win a prize", "hug": "to hug someone", "mug": "a mug for a hot drink", "tub": "a bath tub", "run": "to run fast", "cut": "to cut with scissors", "ten": "the number ten", "gem": "a shiny gem", "red": "the color red", "net": "a net", "wet": "wet, covered in water", "zap": "a zap of lightning", "bun": "a bread bun", "fan": "a fan that blows cool air", "fin": "a fish fin", "hut": "a little hut", "wig": "a wig of hair", "jar": "a glass jar", "fig": "a fig fruit", "gum": "chewing gum", "clap": "to clap your hands", "drip": "a drip of water", "wand": "a magic wand", "stop": "a stop sign", "gift": "a gift with a bow", "plug": "a plug for electricity", "sand": "sand in the desert", "grin": "a big smile", "spin": "to spin around", "swim": "to swim in water", "dish": "a dish for food", "shop": "a shop to buy things", "pill": "a pill of medicine", "lock": "a lock that keeps things shut", "chip": "a crunchy potato chip", "plant": "a plant that grows", "stick": "a stick of wood", "brush": "a brush", "coat": "a warm coat to wear outside", "soap": "soap for washing", "mail": "letters in the mail box", "paint": "to paint a picture", "chain": "a metal chain", "feet": "two feet", "arm": "a strong arm", "cart": "a shopping cart", "song": "a song to sing", "sing": "to sing a song", "ring": "a ring for your finger", "bank": "a bank for money", "light": "a light bulb", "night": "night time", "tea": "a cup of tea", "sea": "the sea", "surf": "to surf on a wave", "lunch": "a lunch box", "math": "numbers and math", "sock": "a sock for your foot", "boot": "a boot for your foot", "scarf": "a scarf for your neck", "shirt": "a shirt to wear", "bat": "a bat that flies at night" };
  var hintBar = (w, spk) => {
    const t = HINT[w];
    if (!t) return null;
    const b = el("button", "pzhint", w + ": " + t);
    b.setAttribute("aria-label", "Hear what the picture means");
    b.onclick = () => {
      sfx.pop();
      say2(w + ". " + t, { rate: 0.8 });
    };
    return b;
  };
  var PICS = [...PICS0];
  (() => {
    const seen = new Set(PICS0.map((p) => p[1]));
    WORDS.forEach((w) => {
      const t = w.t[0];
      if (!INITSET.has(t) || w.word === "gem" || seen.has(w.pic)) return;
      seen.add(w.pic);
      PICS.push([t, w.pic, w.word]);
    });
  })();
  var NW = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty"];
  var MAXN = { 1: 3, 2: 6, 3: 10, 4: 15, 5: 20 };
  var VOW = "aeiou";
  var wordPool = (L) => {
    let p = [];
    words().forEach((w) => {
      if (L <= 3) {
        if (w.L <= L) {
          p.push(w);
          if (w.L === L) p.push(w);
        }
      } else {
        if (w.L === L) {
          p.push(w, w, w);
        } else if (w.L === L - 1) p.push(w);
      }
    });
    return p;
  };
  var tokCls = (t) => t.length > 1 ? "g" : VOW.includes(t) ? "v" : "c";
  var SIGHT = [["the", 1], ["a", 1], ["I", 1], ["is", 1], ["to", 1], ["go", 1], ["no", 1], ["my", 1], ["we", 1], ["me", 1], ["he", 1], ["and", 1], ["she", 2], ["you", 2], ["was", 2], ["are", 2], ["for", 2], ["of", 2], ["see", 2], ["said", 3], ["have", 3], ["they", 3], ["like", 3], ["come", 3], ["here", 3], ["with", 3], ["there", 4], ["what", 4], ["where", 4], ["when", 4], ["little", 5], ["could", 5], ["can", 2], ["do", 2], ["will", 3], ["this", 3], ["that", 3], ["look", 3], ["play", 4], ["want", 4], ["good", 4], ["put", 4]];
  var RECENT = {};
  var seenN = (k) => S.seen && S.seen[k] || 0;
  function fresh2(pool, key, bucket) {
    const kf = typeof key === "function" ? key : ((x) => x);
    const rec2 = RECENT[bucket] || (RECENT[bucket] = []), sset = /* @__PURE__ */ new Set(), uniq = [];
    pool.forEach((x) => {
      const k2 = kf(x);
      if (!sset.has(k2)) {
        sset.add(k2);
        uniq.push(x);
      }
    });
    const keep = Math.min(12, Math.floor(uniq.length / 2));
    let c = uniq.filter((x) => !rec2.slice(-keep).includes(kf(x)));
    if (!c.length) c = uniq;
    let min = 1e9;
    c.forEach((x) => {
      min = Math.min(min, seenN(bucket + ":" + kf(x)));
    });
    const pk = pick(c.filter((x) => seenN(bucket + ":" + kf(x)) <= min + 1)), k = kf(pk);
    rec2.push(k);
    if (rec2.length > 40) rec2.shift();
    S.seen = S.seen || {};
    S.seen[bucket + ":" + k] = seenN(bucket + ":" + k) + 1;
    return pk;
  }
  function rowsOf(n, maxRow) {
    const rows = [], lo = Math.max(2, Math.ceil(maxRow / 2));
    let left = n;
    while (left > 0) {
      let k = Math.min(left, lo + rnd2(maxRow - lo + 1));
      if (left - k === 1 && left > 1) k -= 1;
      rows.push(Math.max(1, k));
      left -= rows[rows.length - 1];
    }
    return shuffle(rows);
  }
  var jig = (b) => {
    b.style.setProperty("--r", rnd2(25) - 12 + "deg");
    return b;
  };
  var numChoices = (N, lo, hi, count) => {
    const c = [];
    for (let k = N - 3; k <= N + 3; k++) if (k >= lo && k <= hi && k !== N) c.push(k);
    return shuffle([N, ...shuffle(c).slice(0, count - 1)]);
  };
  var GAMES = {
    stars: { w: "reading", make(L, tok) {
      const nOpt = L >= 4 ? 4 : 3;
      let big, item, phrase, prompt, spoken, opts;
      const useEnd = L >= 4 && Math.random() < 0.45;
      if (useEnd) {
        const pool = words().filter((w2) => w2.L <= L && w2.L >= 3 && !VT.includes(w2.t[w2.t.length - 1]) && SND[w2.t[w2.t.length - 1]]);
        const w = fresh2(pool, (x) => x.word, "stars-end");
        cur.last = w.word;
        const t = w.t[w.t.length - 1];
        const seen = /* @__PURE__ */ new Set([snd(t)]), others = [];
        shuffle(pool).forEach((x) => {
          const e = snd(x.t[x.t.length - 1]);
          if (others.length < nOpt - 1 && !seen.has(e) && x.pic !== w.pic) {
            seen.add(e);
            others.push(x);
          }
        });
        opts = shuffle([w, ...others]).map((x) => ({ html: P(x.pic), label: x.word, ok: x === w }));
        big = t;
        phrase = SND[t] + " at the end, " + w.word;
        prompt = "Which one ends with this sound?";
        spoken = "Which one ends with " + SND[t] + "?";
      } else {
        const letters = LET[L].filter((l) => pics().some((p) => p[0] === l));
        const t = fresh2(letters, (x) => x, "stars-l");
        cur.last = t;
        item = fresh2(pics().filter((p) => p[0] === t), (p) => p[1], "stars-p");
        const seen = /* @__PURE__ */ new Set([snd(t)]), others = [];
        shuffle(pics().filter((p) => letters.includes(p[0]))).forEach((p) => {
          if (others.length < nOpt - 1 && !seen.has(snd(p[0]))) {
            seen.add(snd(p[0]));
            others.push(p);
          }
        });
        opts = shuffle([item, ...others]).map((p) => ({ html: P(p[1]), label: p[2], ok: p === item }));
        big = t;
        phrase = SND[t] + ", " + item[2];
        prompt = "Which one starts with this sound?";
        spoken = "Which one starts with " + SND[t] + "?";
      }
      const bl = el("button", "bigletter " + tokCls(big) + (big.length > 1 ? " two" : ""), big);
      bl.setAttribute("aria-label", "Hear the sound");
      bl.onclick = () => {
        sfx.pop();
        say2(SND[big], { rate: 0.7 });
      };
      const ch = el("div", "choices");
      opts.forEach((o) => {
        const b = el("button", "choice", o.html);
        if (o.ok) b.dataset.ok = "1";
        b.setAttribute("aria-label", o.label);
        b.onclick = () => {
          if (cur.locked) return;
          if (o.ok) win2(b, phrase);
          else slip(b);
        };
        ch.appendChild(b);
      });
      stage().append(bl, ch);
      setPrompt(prompt, spoken);
    } },
    spell: { w: "reading", make(L, tok) {
      const w = fresh2(wordPool(L), (x) => x.word, "spell");
      cur.last = w.word;
      const toks = w.t, n = toks.length;
      const pool = (L >= 5 ? [...LET[5], ...DIST5] : LET[L]).filter((l) => !toks.includes(l));
      const tiles = shuffle([...toks, ...shuffle(pool).slice(0, L >= 4 ? 4 : 3)]);
      const pic = el("button", "pic", P(w.pic));
      pic.setAttribute("aria-label", "Hear the word");
      pic.onclick = () => say2(w.word, { rate: 0.75 });
      const slots2 = el("div", "slots");
      slots2.style.setProperty("--n", n);
      const sl = toks.map(() => {
        const s = el("div", "slot");
        slots2.appendChild(s);
        return s;
      });
      const tray = el("div", "tray");
      let pos = 0;
      tiles.forEach((l) => {
        const b = el("button", "tile " + tokCls(l) + (l.length > 1 ? " two" : ""), l);
        b.dataset.l = l;
        b.onclick = async () => {
          if (cur.locked || pos >= n || b.disabled) return;
          if (l === toks[pos]) {
            const s = sl[pos];
            s.textContent = l;
            s.classList.add(tokCls(l));
            b.disabled = true;
            b.classList.remove("hint");
            pos++;
            sfx.pop();
            const rc = s.getBoundingClientRect();
            burst(rc.left + rc.width / 2, rc.top + rc.height / 2, 3, 0.3);
            if (pos < n) {
              say2(SND[l], { rate: 0.7 });
            } else {
              cur.locked = true;
              for (let i = 0; i < n; i++) {
                sl[i].classList.add("lit");
              }
              await say2(w.word, { rate: 0.8, cancel: false });
              if (tok !== cur.tok) return;
              $("#prompt").textContent = T().castP;
              cur.say = T().castP;
              const wd = el("button", "wand", WANDI());
              wd.setAttribute("aria-label", "Finish the word");
              tray.replaceChildren(wd);
              say2(cur.say);
              wd.onclick = () => {
                wd.disabled = true;
                pic.classList.add("cast");
                burst(W2 / 2, H2 * 0.35, 70, 1.2);
                cur.locked = false;
                win2(pic, "");
              };
            }
          } else {
            slip(b);
            if (cur.q && cur.q.wrong >= 2) {
              const nx = [...tray.children].find((x) => !x.disabled && x.dataset.l === toks[pos]);
              if (nx) {
                nx.classList.add("hint");
                nx.dataset.ok = "1";
              }
            }
          }
        };
        tray.appendChild(b);
      });
      stage().append(pic, slots2, tray);
      {
        const hb = hintBar(w.word);
        if (hb) stage().append(hb);
      }
      setPrompt("Build the word. Tap the sounds in order.", "Let us build the word. Tap the first sound.");
    } },
    wizard: { w: "reading", make(L, tok) {
      const w = fresh2(wordPool(L), (x) => x.word, "wizard");
      cur.last = w.word;
      const nOth = L >= 4 ? 3 : 2;
      const cand = words().filter((x) => x.L <= L && x.word !== w.word && x.pic !== w.pic);
      const sim = shuffle(cand.filter((x) => x.t[0] === w.t[0] || x.t[x.t.length - 1] === w.t[w.t.length - 1]));
      const others = [];
      if (L >= 3 && sim.length) others.push(sim[0]);
      shuffle(cand).forEach((x) => {
        if (others.length < nOth && !others.includes(x) && !others.some((o) => o.pic === x.pic)) others.push(x);
      });
      const opts = shuffle([w, ...others]);
      if (L >= 2 && Math.random() < 0.4) {
        const pc = el("div", "pic", P(w.pic)), wc = el("div", "wcards");
        opts.forEach((o) => {
          const b = el("button", "wcard" + (o.word.length >= 4 ? " long" : ""), tokHTML(o.t));
          b.setAttribute("aria-label", o.word);
          if (o === w) b.dataset.ok = "1";
          b.onclick = () => {
            if (cur.locked) return;
            if (o === w) win2(b, w.word);
            else slip(b);
          };
          wc.appendChild(b);
        });
        stage().append(pc, wc);
        setPrompt("Which word matches the picture?", "Which word matches the picture?");
        return;
      }
      const card = el("button", "wordcard" + (w.word.length >= 4 ? " long" : ""), w.t.map((t) => '<b class="' + tokCls(t) + '">' + t + "</b>").join(""));
      card.setAttribute("aria-label", "Hear the word sounded out");
      card.onclick = async () => {
        const bs = [...card.querySelectorAll("b")];
        for (let i = 0; i < bs.length; i++) {
          bs[i].classList.remove("lit");
          void bs[i].offsetWidth;
          bs[i].classList.add("lit");
          await say2(SND[w.t[i]], { rate: 0.65, cancel: i === 0 });
          if (tok !== cur.tok) return;
        }
        await say2(w.word, { rate: 0.8, cancel: false });
      };
      const ch = el("div", "choices");
      opts.forEach((o) => {
        const b = el("button", "choice", P(o.pic));
        if (o === w) b.dataset.ok = "1";
        b.setAttribute("aria-label", o.word);
        b.onclick = () => {
          if (cur.locked) return;
          if (o === w) win2(b, w.word);
          else slip(b);
        };
        ch.appendChild(b);
      });
      stage().append(card, ch);
      setPrompt("Read the word. Which picture is it?", "Tap the word to hear it. Which picture is it?");
    } },
    count: { w: "math", make(L, tok) {
      const max = MAXN[L];
      const N = fresh2(Array.from({ length: max }, (_, i) => i + Math.min(2, max)).filter((n) => n <= max), (x) => x, "n");
      cur.last = N;
      const em = pick(OBJL());
      let counted = 0, along = false;
      const live = () => tok === cur.tok && !cur.locked;
      const grid = el("div", "cgrid" + (N > 10 ? " dense" : ""));
      grid.style.setProperty("--cols", String(Math.min(5, N)));
      const items = [];
      for (let i = 0; i < N; i++) {
        const b = el("button", "cobj", em + '<span class="cnum"></span>');
        b.setAttribute("aria-label", "Item");
        items.push(b);
        grid.appendChild(b);
        b.onclick = () => {
          if (along || !live() || b.classList.contains("on")) return;
          mark2(b);
        };
      }
      const bar = el("div", "cbar");
      const tally = el("div", "ctally", "Tap to count");
      const again = el("button", "cagain", "Start over");
      again.hidden = true;
      bar.append(tally, again);
      function mark2(b) {
        counted++;
        b.classList.add("on");
        b.querySelector(".cnum").textContent = counted;
        sfx.ping(counted);
        const rc = b.getBoundingClientRect();
        burst(rc.left + rc.width / 2, rc.top + rc.height / 2, 3, 0.3);
        say(NW[counted], { rate: 0.9, max: 900 });
        tally.textContent = "Counted: " + counted;
        again.hidden = false;
      }
      function clear() {
        counted = 0;
        items.forEach((b) => {
          b.classList.remove("on", "lead");
          b.querySelector(".cnum").textContent = "";
        });
        tally.textContent = "Tap to count";
        again.hidden = true;
      }
      again.onclick = () => {
        if (along || !live()) return;
        clear();
      };
      async function countAlong() {
        along = true;
        grid.classList.add("along");
        clear();
        await sleep2(500);
        say("Let's count together!", { max: 1400 });
        await sleep2(1300);
        for (const b of items) {
          if (tok !== cur.tok) return;
          b.classList.add("lead");
          mark2(b);
          await sleep2(650);
          b.classList.remove("lead");
        }
        if (tok !== cur.tok) return;
        say(NW[N] + " in all! Now pick " + NW[N] + ".", { max: 2600 });
        holder.querySelectorAll("[data-ok]").forEach((c) => c.classList.add("hintglow"));
        along = false;
        grid.classList.remove("along");
      }
      const holder = el("div", "choices below");
      numChoices(N, 1, Math.min(20, max + 2), L >= 4 ? 4 : 3).forEach((n) => {
        const b = el("button", "choice num", String(n));
        if (n === N) b.dataset.ok = "1";
        b.onclick = () => {
          if (along || !live()) return;
          if (n === N) {
            win2(b, NW[N]);
            return;
          }
          slip(b, { quiet: true });
          if (cur.q.wrong === 1) countAlong();
          else say("Look at the last number we counted.", { max: 2200 });
        };
        holder.appendChild(b);
      });
      stage().append(grid, bar, holder);
      setPrompt("How many? Tap each one to count.", "How many are there? Tap each one to count them.");
    } },
    basket: { w: "math", make(L, tok) {
      const max = MAXN[L];
      const N = fresh2(Array.from({ length: max }, (_, i) => i + 1), (x) => x, "n");
      cur.last = N;
      const opts = numChoices(N, 1, Math.min(20, max + 2), L >= 4 ? 4 : 3);
      const em = pick(OBJL());
      const big = el("div", "bignum", String(N));
      big.onclick = () => say2(NW[N]);
      const ch = el("div", "choices below");
      opts.forEach((n) => {
        const g = el("button", "group" + (n > 10 ? " dense" : ""));
        if (n === N) g.dataset.ok = "1";
        g.setAttribute("aria-label", "Group");
        rowsOf(n, 5).forEach((c) => {
          const r = el("div", "row");
          for (let i = 0; i < c; i++) r.appendChild(jig(el("span", "obj", em)));
          g.appendChild(r);
        });
        g.onclick = () => {
          if (cur.locked) return;
          if (n === N) win2(g, NW[N]);
          else slip(g);
        };
        ch.appendChild(g);
      });
      stage().append(big, ch);
      setPrompt("Find the group with this many.", "Find the group with " + NW[N] + ".");
    } },
    give: { w: "math", make(L, tok) {
      const max = MAXN[L];
      const N = fresh2(Array.from({ length: max }, (_, i) => i + 1), (x) => x, "n");
      cur.last = N;
      const em = pick(OBJL());
      const total2 = Math.min(20, Math.max(5, N + 3));
      const items = [];
      for (let i = 0; i < total2; i++) items.push({ in: false });
      const big = el("div", "bignum", String(N));
      big.onclick = () => say2("Give me " + NW[N]);
      const dn = total2 > 10 ? " dense" : "";
      const plate = el("div", "plate" + dn), shelf = el("div", "shelf" + dn);
      const go = el("button", "go", IC("check"));
      go.setAttribute("aria-label", "All done");
      const draw = () => {
        plate.innerHTML = "";
        shelf.innerHTML = "";
        items.forEach((it) => {
          const b = el("button", "obj", em);
          b.onclick = () => {
            if (cur.locked) return;
            it.in = !it.in;
            draw();
            const n = items.filter((x) => x.in).length;
            sfx.ping(n);
            if (it.in) say2(NW[n], { rate: 0.8, max: 1500 });
          };
          (it.in ? plate : shelf).appendChild(b);
        });
      };
      draw();
      go.onclick = async () => {
        if (cur.locked) return;
        const n = items.filter((x) => x.in).length;
        if (n === N) {
          win2(plate, "You gave me " + NW[N]);
        } else {
          slip(plate);
          if (cur.restarting) return;
          cur.locked = true;
          await sleep2(500);
          const bs = [...plate.children];
          for (let i = 0; i < bs.length; i++) {
            bs[i].classList.add("flash");
            await say2(NW[i + 1], { rate: 0.8, cancel: i === 0, max: 1500 });
            if (tok !== cur.tok) return;
          }
          await say2("I need " + NW[N] + ".", { cancel: false });
          if (tok !== cur.tok) return;
          cur.locked = false;
        }
      };
      const rowA = el("div", "giverow"), rowB = el("div", "giverow"), rowC = el("div", "giverow");
      rowA.append(shelf);
      rowB.append(big, plate);
      rowC.append(go);
      stage().append(rowA, rowB, rowC);
      setPrompt("Put this many on the plate.", "Please give me " + NW[N] + " on the plate.");
    } },
    add: { w: "math", make(L, tok) {
      const max = MAXN[L], cap = L <= 3 ? 5 : L === 4 ? 9 : 10;
      let a, b, key;
      const prs = [];
      for (let x = 1; x <= Math.min(cap, max - 1); x++) for (let y = 1; y <= Math.min(cap, max - x); y++) prs.push([x, y]);
      const pr = fresh2(prs, (q2) => Math.min(q2[0], q2[1]) + "+" + Math.max(q2[0], q2[1]), "add");
      a = pr[0];
      b = pr[1];
      if (Math.random() < 0.5) {
        const tmp = a;
        a = b;
        b = tmp;
      }
      key = a + "+" + b;
      cur.last = key;
      const sum = a + b;
      const o = shuffle(OBJL());
      const e1 = o[0], e2 = o[1];
      const mk = (n, em, cls) => {
        const g = el("div", "bub " + cls + (n > 6 ? " dense" : ""));
        chunk(n, n > 6 ? 5 : 3).forEach((c) => {
          const r = el("div", "row");
          for (let i = 0; i < c; i++) r.appendChild(el("button", "obj", em));
          g.appendChild(r);
        });
        return g;
      };
      const A = mk(a, e1, "a"), B = mk(b, e2, "b");
      const eq = el("div", "eq");
      const ans = el("div", "ans", "?");
      const tail2 = el("div", "eqtail");
      tail2.append(el("span", "sym", "="), ans);
      eq.append(A, el("span", "sym", "+"), B, tail2);
      const line2 = el("div", "small", a + " + " + b + " = ?");
      const cnt = el("button", "count", "Count them");
      cnt.onclick = async () => {
        if (cur.locked) return;
        const os = [...eq.querySelectorAll(".obj")];
        os.forEach((x) => x.classList.remove("flash"));
        for (let i = 0; i < os.length; i++) {
          os[i].classList.add("flash");
          sfx.ping(i + 1);
          await say2(NW[i + 1], { rate: 0.8, cancel: i === 0, max: 1500 });
          if (tok !== cur.tok) return;
        }
      };
      const ch = el("div", "choices");
      numChoices(sum, 2, Math.min(20, max + 2), L >= 4 ? 4 : 3).forEach((n) => {
        const bt = el("button", "choice num", String(n));
        if (n === sum) bt.dataset.ok = "1";
        bt.onclick = () => {
          if (cur.locked) return;
          if (n === sum) {
            ans.textContent = sum;
            ans.classList.add("ok");
            A.style.transform = "translateX(10px)";
            B.style.transform = "translateX(-10px)";
            win2(bt, NW[a] + " and " + NW[b] + " makes " + NW[sum]);
          } else slip(bt);
        };
        ch.appendChild(bt);
      });
      line2.className = "eqline";
      ch.className = "choices far";
      stage().append(line2, eq, cnt, ch);
      setPrompt("How many altogether?", NW[a] + " and " + NW[b] + ". How many altogether?");
    } },
    minus: { w: "math", make(L, tok) {
      const max = MAXN[L];
      let a, b, key;
      const prs = [];
      for (let x = 2; x <= max; x++) for (let y = 1; y <= Math.min(x - 1, 10); y++) prs.push([x, y]);
      const pr = fresh2(prs, (q2) => q2[0] + "-" + q2[1], "minus");
      a = pr[0];
      b = pr[1];
      key = a + "-" + b;
      cur.last = key;
      const rem = a - b;
      let taken = 0;
      const em = pick(OBJL());
      const frame = el("div", "frame" + (a > 10 ? " dense" : ""));
      const holder = el("div", "choices");
      rowsOf(a, 5).forEach((n) => {
        const r = el("div", "row");
        for (let i = 0; i < n; i++) {
          const o = jig(el("button", "obj", em));
          o.setAttribute("aria-label", "Item");
          o.onclick = () => {
            if (taken >= b || o.classList.contains("gone") || cur.locked) return;
            o.classList.add("gone");
            taken++;
            sfx.ping(taken);
            const rc = o.getBoundingClientRect();
            burst(rc.left + rc.width / 2, rc.top + rc.height / 2, 3, 0.3);
            say2(NW[taken], { rate: 0.8, max: 1500 });
            if (taken === b) setTimeout(() => {
              if (tok !== cur.tok) return;
              $("#prompt").textContent = "How many are left?";
              cur.say = "How many are left?";
              say2(cur.say);
              numChoices(rem, 1, Math.min(20, max), L >= 4 ? 4 : 3).forEach((n2) => {
                const bt = el("button", "choice num", String(n2));
                if (n2 === rem) bt.dataset.ok = "1";
                bt.onclick = () => {
                  if (cur.locked) return;
                  if (n2 === rem) win2(bt, NW[a] + " take away " + NW[b] + " leaves " + NW[rem]);
                  else slip(bt);
                };
                holder.appendChild(bt);
              });
            }, 600);
          };
          r.appendChild(o);
        }
        frame.appendChild(r);
      });
      const line2 = el("div", "small", a + " - " + b + " = ?");
      line2.className = "eqline";
      holder.className = "choices far";
      stage().append(line2, frame, holder);
      setPrompt("Pop " + b + " away. Tap them.", "Take away " + NW[b] + ". Tap them to pop them away.");
    } },
    order: { w: "math", make(L, tok) {
      const max = MAXN[L], len = L === 1 ? 3 : L === 2 ? 4 : 5;
      let start, mi, key;
      const prs = [];
      for (let x = 1; x <= max - len + 1; x++) for (let y = L === 1 ? 1 : 0; y < (L === 1 ? 2 : len); y++) prs.push([x, y]);
      const pr = fresh2(prs, (q2) => q2[0] + "/" + q2[1], "order" + L);
      start = pr[0];
      mi = pr[1];
      key = start + "/" + mi;
      cur.last = key;
      const seq = [];
      for (let i = 0; i < len; i++) seq.push(start + i);
      const miss = seq[mi];
      const row = el("div", "row");
      row.style.flexWrap = "wrap";
      const ansBox = el("div", "nbox ans", "?");
      seq.forEach((n, i) => row.appendChild(i === mi ? ansBox : el("div", "nbox", String(n))));
      const ch = el("div", "choices");
      let cand = [];
      for (let k = 1; k <= Math.min(20, max + 2); k++) if (!seq.includes(k) && Math.abs(k - miss) <= 3) cand.push(k);
      const opts = shuffle([miss, ...shuffle(cand).slice(0, L >= 4 ? 3 : 2)]);
      opts.forEach((n) => {
        const b = el("button", "choice num", String(n));
        if (n === miss) b.dataset.ok = "1";
        b.onclick = () => {
          if (cur.locked) return;
          if (n === miss) {
            ansBox.textContent = miss;
            win2(b, seq.map((x) => NW[x]).join(", "));
          } else slip(b);
        };
        ch.appendChild(b);
      });
      ch.className = "choices far";
      stage().append(row, ch);
      setPrompt("Which number is missing?", "Count along the path. Which number is missing?");
    } }
  };
  var HX = { el, rnd: rnd2, pick, shuffle, sleep: sleep2, setPrompt, slip, win: win2, stage, say: say2, sfx, burst, fresh: fresh2, NW, numChoices, IC, tokCls, SND, P, ART, jig, rowsOf, SIGHT, WORDS, words, tokHTML };

  // ../js/puzzles/maze.js
  var { el: el2, rnd: rnd3, shuffle: shuffle2, setPrompt: setPrompt2, win: win3, stage: stage2, sfx: sfx2 } = HX;
  var SIZES = { easy: [4, 3], medium: [5, 4], hard: [7, 5], expert: [8, 6] };
  var DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  var C2 = 34;
  function carve(cols, rows) {
    const open = Array.from({ length: cols * rows }, () => [false, false, false, false]), seen = /* @__PURE__ */ new Set([0]), st = [0];
    while (st.length) {
      const c = st[st.length - 1], x = c % cols, y = Math.floor(c / cols);
      const next = shuffle2([0, 1, 2, 3]).find((d) => {
        const nx = x + DIRS[d][0], ny = y + DIRS[d][1];
        return nx >= 0 && ny >= 0 && nx < cols && ny < rows && !seen.has(ny * cols + nx);
      });
      if (next === void 0) {
        st.pop();
        continue;
      }
      const n = c + DIRS[next][0] + DIRS[next][1] * cols;
      open[c][next] = true;
      open[n][(next + 2) % 4] = true;
      seen.add(n);
      st.push(n);
    }
    return open;
  }
  var maze = {
    w: "math",
    make(L, tok) {
      const diff = kid().diff, [cols, rows] = SIZES[diff] || SIZES.easy, open = carve(cols, rows);
      const step = (c, d) => open[c][d] ? c + DIRS[d][0] + DIRS[d][1] * cols : -1;
      const path = (from, to) => {
        const prev = /* @__PURE__ */ new Map([[from, from]]), q2 = [from];
        while (q2.length) {
          const c = q2.shift();
          if (c === to) break;
          for (let d = 0; d < 4; d++) {
            const n = step(c, d);
            if (n >= 0 && !prev.has(n)) {
              prev.set(n, c);
              q2.push(n);
            }
          }
        }
        const out = [];
        for (let c = to; c !== from; c = prev.get(c)) out.unshift(c);
        return out;
      };
      const goal = cols * rows - 1;
      const ends = shuffle2(open.map((o, i) => i).filter((i) => i !== 0 && i !== goal && open[i].filter(Boolean).length === 1));
      let key = diff === "expert" ? ends.length ? ends.shift() : cols - 1 : -1, hasKey = key < 0;
      const petals = new Set(ends.slice(0, 2));
      const STEP = 180;
      let leg = 0, t0 = 0, cells = [], pending = null, ghostWhen = 0;
      let at = 0, face2 = 1, walking = false, bumps = 0, idle = 0, hint = [], flash = 0, done = false, got = 0;
      const trail = /* @__PURE__ */ new Set([0]), dark = !sunny();
      let ghost2 = goal - cols + (rows > 1 ? 0 : cols), ghostFrom = ghost2, ghostT = 0, booed = false;
      const lairs = shuffle2(open.map((o, i) => i).filter((i) => i !== 0 && i !== goal && i !== key && !petals.has(i))).slice(0, 3);
      const W0 = cols * C2 + 4, H0 = rows * C2 + 4, HI2 = 2;
      const cv2 = el2("canvas", "mazecv");
      cv2.width = W0 * HI2;
      cv2.height = H0 * HI2;
      cv2.setAttribute("aria-label", dark ? "Crypt maze. Walk to the door." : "Hedge maze. Walk to the flower.");
      if (dark) cv2.className += " crypt";
      let K2 = cv2.getContext("2d"), r = R(K2);
      K2.setTransform(HI2, 0, 0, HI2, 0, 0);
      const pad = el2("div", "mazepad");
      [["up", 0, "M12 5l8 13H4z"], ["left", 3, "M5 12l13-8v16z"], ["right", 1, "M19 12L6 20V4z"], ["down", 2, "M12 19L4 6h16z"]].forEach(([n, d, p]) => {
        const b = el2("button", "mz " + n, '<svg viewBox="0 0 24 24"><path d="' + p + '"/></svg>');
        b.setAttribute("aria-label", "Go " + n);
        b.onclick = () => move(d);
        pad.appendChild(b);
      });
      const box2 = el2("div", "mazebox");
      box2.append(cv2, pad);
      const size = () => {
        const s = stage2().getBoundingClientRect();
        if (!s.width) return;
        const padW = pad.getBoundingClientRect().width + 24, k = Math.min((s.width - padW - 40) / cv2.width, (s.height - 12) / cv2.height);
        cv2.style.width = Math.floor(cv2.width * k) + "px";
        cv2.style.height = Math.floor(cv2.height * k) + "px";
      };
      const flower2 = (x, y, c) => {
        [[-6, 0], [6, 0], [0, -6], [0, 6]].forEach(([dx, dy]) => {
          K2.fillStyle = c;
          K2.beginPath();
          K2.arc(x + dx, y + dy, 5, 0, 7);
          K2.fill();
        });
        K2.fillStyle = "#ffe14a";
        K2.beginPath();
        K2.arc(x, y, 4, 0, 7);
        K2.fill();
      };
      const mid = (c) => [2 + c % cols * C2 + C2 / 2, 2 + Math.floor(c / cols) * C2 + C2 / 2];
      let t = 0;
      const hedge = (x, y, w, h) => {
        r(x - 2, y - 2, w + 4, h + 4, "#3a9a3a");
        r(x - 1, y - 1, w + 2, 2, "#7fd86a");
      };
      const stone = (x, y, w, h) => {
        r(x - 3, y - 3, w + 6, h + 6, "#6e6690");
        r(x - 3, y - 3, w + 6, 1, "#a89ec8");
        r(x - 3, y + h + 2, w + 6, 1, "#2a2440");
        for (let i = 8; i < w; i += 11) r(x + i, y - 2, 1, 5, "#3a3458");
        for (let i = 8; i < h; i += 11) r(x - 2, y + i, 5, 1, "#3a3458");
        if ((x + y) % 3 === 0) r(x - 2, y - 2, 5, 2, "#4a7a4a");
      };
      const walls = (wall) => {
        for (let c = 0; c < cols * rows; c++) {
          const x = 2 + c % cols * C2, y = 2 + Math.floor(c / cols) * C2;
          if (!open[c][0]) wall(x, y, C2, 0);
          if (!open[c][3]) wall(x, y, 0, C2);
          if (c % cols === cols - 1) wall(x + C2, y, 0, C2);
          if (c >= cols * (rows - 1)) wall(x, y + C2, C2, 0);
        }
      };
      const floor = () => {
        if (!dark) {
          r(0, 0, W0, H0, "#fdf0c8");
          return;
        }
        r(0, 0, W0, H0, "#453c62");
        for (let y = 2, j = 0; y < H0; y += 17, j++) for (let x = j % 2 ? -9 : 2, i = 0; x < W0; x += 22, i++) {
          r(x, y, 21, 16, (i * 5 + j * 3) % 7 === 0 ? "#4e456e" : "#4a4168");
          r(x, y, 21, 1, "#584e7a");
        }
        lairs.forEach((c, i) => {
          const [x, y] = mid(c);
          if (i === 0) {
            r(x - 6, y - 4, 12, 9, "#e8e4d4");
            r(x - 4, y + 5, 8, 4, "#d8d4c4");
            r(x - 4, y - 1, 3, 3, "#1a1028");
            r(x + 1, y - 1, 3, 3, "#1a1028");
          } else {
            K2.strokeStyle = "rgba(220,220,245,0.5)";
            K2.lineWidth = 1;
            K2.beginPath();
            for (let a = 0; a < 5; a++) {
              K2.moveTo(x - C2 / 2 + 2, y - C2 / 2 + 2);
              K2.lineTo(x - C2 / 2 + 2 + Math.cos(a * 0.39) * 22, y - C2 / 2 + 2 + Math.sin(a * 0.39) * 22);
            }
            K2.moveTo(x - 4, y - C2 / 2 + 2);
            K2.quadraticCurveTo(x - 8, y - 8, x - C2 / 2 + 2, y - 4);
            K2.stroke();
          }
        });
      };
      const door = (x, y) => {
        r(x - 10, y - 8, 20, 22, "#2a1c14");
        r(x - 8, y - 12, 16, 4, "#2a1c14");
        r(x - 8, y - 8, 16, 22, hasKey ? "#ffd27a" : "#6a4a2a");
        r(x - 6, y - 10, 12, 2, hasKey ? "#ffd27a" : "#6a4a2a");
        if (hasKey) r(x - 3, y - 2, 6, 16, "#fff3c0");
        else {
          [-4, 0, 4].forEach((dx) => r(x + dx, y - 8, 1, 22, "#3a2818"));
          r(x + 3, y + 3, 3, 4, "#c89a3a");
        }
      };
      const eyesAndGhost = () => {
        lairs.forEach((c, i) => {
          if (c === at || (t + i * 23) % 60 > 34) return;
          const [x2, y2] = mid(c), ey = y2 - 9;
          r(x2 - 7, ey, 4, 3, i ? "#ffd23a" : "#9ff06a");
          r(x2 + 3, ey, 4, 3, i ? "#ffd23a" : "#9ff06a");
          r(x2 - 6, ey, 1, 3, "#1a1028");
          r(x2 + 4, ey, 1, 3, "#1a1028");
        });
        const k = Math.min(1, (performance.now() - ghostWhen) / 1100), [ax, ay] = mid(ghostFrom), [bx, by] = mid(ghost2), x = Math.round(ax + (bx - ax) * k), y = Math.round(ay + (by - ay) * k + Math.sin(t / 3) * 2);
        glow(K2, x, y, 16, "rgba(180,220,255,0.30)");
        K2.globalAlpha = 0.85;
        r(x - 6, y - 12, 12, 2, "#eef2ff");
        r(x - 8, y - 10, 16, 18, "#eef2ff");
        r(x - 8, y + 8, 4, 3, "#eef2ff");
        r(x - 2, y + 8, 4, 3, "#eef2ff");
        r(x + 4, y + 8, 4, 3, "#c9d2f2");
        r(x + 4, y - 9, 4, 17, "#c9d2f2");
        r(x - 5, y - 6, 3, 4, "#1a1028");
        r(x + 2, y - 6, 3, 4, "#1a1028");
        r(x - 1, y + 1, 3, booed && ghost2 === at ? 5 : 2, "#4a2a5a");
        K2.globalAlpha = 1;
      };
      const night = (hx, hy) => {
        const dim = diff === "easy" ? 0.32 : diff === "medium" ? 0.42 : diff === "hard" ? 0.5 : 0.56, near2 = C2 * (diff === "easy" ? 2.2 : 1.7) + Math.sin(t / 2) * 2;
        const g = K2.createRadialGradient(hx, hy, C2 * 0.6, hx, hy, near2);
        g.addColorStop(0, "rgba(10,6,22,0)");
        g.addColorStop(1, "rgba(10,6,22," + dim + ")");
        K2.fillStyle = g;
        K2.fillRect(0, 0, W0, H0);
        glow(K2, hx, hy, C2 * 1.1, "rgba(255,170,70,0.20)");
        const bp = t % 70 / 34;
        if (bp < 1) {
          const x = W0 * bp, y = H0 * 0.3 + Math.sin(bp * 9) * 14, up2 = t & 1;
          r(x - 2, y, 4, 3, "#0c0712");
          r(x - 8, y - (up2 ? 3 : 0), 6, 3, "#0c0712");
          r(x + 2, y - (up2 ? 3 : 0), 6, 3, "#0c0712");
        }
      };
      const layer = (fn) => {
        const c = document.createElement("canvas"), was = K2;
        c.width = cv2.width;
        c.height = cv2.height;
        K2 = c.getContext("2d");
        K2.setTransform(HI2, 0, 0, HI2, 0, 0);
        r = R(K2);
        fn();
        K2 = was;
        r = R(K2);
        return c;
      };
      let ground = null, fence = null;
      const where = () => {
        if (!walking) return mid(at);
        const [ax, ay] = mid(at), [bx, by] = mid(leg), p = Math.min(1, (performance.now() - t0) / STEP);
        return [ax + (bx - ax) * p, ay + (by - ay) * p];
      };
      const draw = () => {
        ground = ground || layer(floor);
        fence = fence || layer(() => walls(dark ? stone : hedge));
        K2.drawImage(ground, 0, 0, W0, H0);
        trail.forEach((c) => {
          const [x, y] = mid(c);
          if (dark) {
            r(x - 5, y + 8, 3, 2, "#8a82b8");
            r(x + 2, y + 11, 3, 2, "#8a82b8");
          } else r(x - 3, y + 6, 6, 4, "#ff9ac0");
        });
        petals.forEach((c) => {
          const [x, y] = mid(c);
          if (dark) {
            r(x - 5, y - 4, 10, 8, "#ff8a2a");
            r(x - 9, y - 3, 4, 6, "#b992ff");
            r(x + 5, y - 3, 4, 6, "#b992ff");
            r(x - 2, y - 4, 2, 8, "#ffd27a");
          } else {
            r(x - 5, y - 3, 6, 7, "#ff7fb0");
            r(x + 1, y - 5, 5, 6, "#b992ff");
          }
        });
        const [hx, hy] = where(), [gx, gy] = mid(goal), shake = flash > 0 ? flash % 4 < 2 ? 2 : -2 : 0;
        if (dark) {
          door(gx, gy);
          K2.drawImage(fence, 0, 0, W0, H0);
          night(hx, hy);
          eyesAndGhost();
          if (hasKey) glow(K2, gx, gy, 18 + Math.sin(t / 4) * 3, "rgba(255,220,130,0.35)");
        } else {
          flower2(gx, gy, hasKey ? "#ff5a9a" : "#b8b0b8");
          K2.drawImage(fence, 0, 0, W0, H0);
        }
        if (!hasKey) {
          const [x, y] = mid(key);
          if (dark) glow(K2, x, y, 16, "rgba(255,220,130,0.40)");
          const k = dark ? "#ffd25a" : "#c87a1a";
          r(x - 8, y - 4, 8, 8, k);
          r(x - 6, y - 2, 4, 4, dark ? "#453c62" : "#fdf0c8");
          r(x, y - 1, 10, 3, k);
          r(x + 6, y + 2, 3, 4, k);
        }
        hint.forEach((c, i) => {
          const [x, y] = mid(c), a = 0.35 + 0.3 * Math.sin(t / 3 - i);
          K2.fillStyle = (dark ? "rgba(160,255,120," : "rgba(255,190,40,") + a.toFixed(2) + ")";
          K2.beginPath();
          K2.arc(x, y, 11, 0, 7);
          K2.fill();
        });
        drawHero(K2, Math.round(hx + shake), Math.round(hy - 14), wk().hero || (dark ? "vp" : "ro"), walking ? "walk" : done ? "cheer" : "idle", walking ? Math.floor(performance.now() / 100) % 4 : Math.floor(t / 6), face2 < 0);
      };
      const boo = () => {
        if (!dark) return;
        if (ghost2 === at && !booed) {
          booed = true;
          sfx2.hero("gh");
          setPrompt2("Boo! Hee hee!", "Boo! Hee hee! I am a friendly ghost.");
        } else if (ghost2 !== at) booed = false;
      };
      const haunt = () => {
        ghostT++;
        if (ghostT >= 14) {
          const ways = [0, 1, 2, 3].map((d) => step(ghost2, d)).filter((n2) => n2 >= 0);
          let n = ways[rnd3(ways.length)];
          if (n === ghostFrom && ways.length > 1) n = ways.find((w) => w !== ghostFrom);
          ghostFrom = ghost2;
          ghost2 = n;
          ghostT = 0;
          ghostWhen = performance.now();
          boo();
        }
        if (t % 75 === 40) {
          if (rnd3(2)) sfx2.creak();
          else sfx2.mon(rnd3(2) ? "owl" : "bat");
        }
      };
      const arrive = (c) => {
        at = c;
        trail.add(c);
        hint = hint.filter((h) => h !== c);
        if (petals.delete(c)) {
          got++;
          sfx2.ping(6 + got * 2);
        }
        boo();
        if (c === key && !hasKey) {
          hasKey = true;
          hint = [];
          sfx2.piece();
          setPrompt2("You found the key! Now find the " + (dark ? "door." : "flower."), "You found the key! Now walk to the " + (dark ? "door." : "flower."));
        }
        if (c === goal) {
          if (hasKey) {
            done = true;
            const goalName = dark ? "the way out" : "the flower";
            win3(cv2, got ? "You found " + goalName + ", and " + got + " " + (dark ? got === 1 ? "candy" : "candies" : got === 1 ? "petal" : "petals") : "You found " + goalName);
          } else setPrompt2("Find the key first!", (dark ? "The door" : "The flower") + " is locked. Find the key first.");
        }
      };
      const walk = (list2) => {
        cells = list2.slice();
        walking = true;
        idle = 0;
        t0 = performance.now();
        nextLeg();
      };
      const nextLeg = () => {
        if (!cells.length || done) {
          walking = false;
          if (pending !== null) {
            const d = pending;
            pending = null;
            move(d);
          }
          return;
        }
        leg = cells.shift();
        face2 = leg % cols < at % cols ? -1 : leg % cols > at % cols ? 1 : face2;
      };
      let frames2 = 0;
      const frame = () => {
        if (tok !== cur.tok || !cv2.parentNode) return;
        if (walking && performance.now() - t0 >= STEP) {
          t0 += STEP;
          if (performance.now() - t0 > STEP) t0 = performance.now();
          sfx2.step();
          arrive(leg);
          nextLeg();
        }
        if (walking || !(++frames2 % 3)) draw();
        requestAnimationFrame(frame);
      };
      const bump = () => {
        bumps++;
        flash = 8;
        sfx2.soft();
        if (bumps >= 6) showHint();
      };
      const showHint = () => {
        bumps = 0;
        hint = path(at, hasKey ? goal : key).slice(0, 3);
      };
      const move = (d) => {
        if (done || cur.locked) return;
        if (walking) {
          pending = d;
          return;
        }
        const n = step(at, d);
        if (n < 0) {
          bump();
          return;
        }
        if (d === 3) face2 = -1;
        if (d === 1) face2 = 1;
        walk([n]);
      };
      cv2.onclick = (e) => {
        if (walking || done || cur.locked) return;
        const rc = cv2.getBoundingClientRect(), x = Math.floor(((e.clientX - rc.left) / rc.width * W0 - 2) / C2), y = Math.floor(((e.clientY - rc.top) / rc.height * H0 - 2) / C2);
        if (x < 0 || y < 0 || x >= cols || y >= rows) return;
        const to = y * cols + x;
        if (to === at) return;
        const way = path(at, to), straight = way.every((c) => c % cols === at % cols) || way.every((c) => Math.floor(c / cols) === Math.floor(at / cols));
        if (straight || way.length <= 3) walk(way);
        else bump();
      };
      cv2.route = () => path(at, hasKey ? goal : key);
      stage2().append(box2);
      if (dark) {
        sfx2.creak();
        setPrompt2(hasKey ? "Find the way out of the crypt!" : "Find the key, then the door!", hasKey ? "Take your lantern through the spooky crypt and find the door." : "Find the key in the crypt, then walk to the door.");
      } else setPrompt2(hasKey ? "Walk to the flower!" : "Find the key, then the flower!", hasKey ? "Help me through the hedge maze. Walk to the flower." : "Find the key in the maze, then walk to the flower.");
      size();
      draw();
      requestAnimationFrame(() => {
        size();
        frame();
      });
      const timer2 = setInterval(() => {
        if (tok !== cur.tok || !cv2.parentNode) {
          clearInterval(timer2);
          removeEventListener("resize", size);
          return;
        }
        t++;
        if (flash > 0) flash -= 2;
        if (dark && !done) haunt();
        if (!walking && !done && ++idle > 100) {
          idle = 0;
          showHint();
        }
      }, 120);
      addEventListener("resize", size);
    }
  };

  // ../js/puzzles/manor.js
  var { el: el3, rnd: rnd4, pick: pick2, shuffle: shuffle3, sleep: sleep3, setPrompt: setPrompt3, slip: slip2, win: win4, stage: stage3, say: say3, sfx: sfx3, burst: burst2, fresh: fresh3, NW: NW2, numChoices: numChoices2, tokCls: tokCls2, SND: SND2, SIGHT: SIGHT2 } = HX;
  var numWord = (n) => {
    if (n >= 100) return "one hundred" + (n > 100 ? " " + numWord(n - 100) : "");
    if (n <= 20) return NW2[n];
    const T2 = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"], t = Math.floor(n / 10), o = n % 10;
    return T2[t] + (o ? " " + NW2[o] : "");
  };
  var COLORS = ["#e0364f", "#3a7ad0", "#ffd25a", "#3fb86a", "#a05ae0", "#ff8a3a"];
  var SHAPES = ["circle", "star", "square", "moon"];
  function shapeEl(shape, color, size) {
    const e = el3("span", "pshape " + shape);
    e.style.background = color;
    if (size) e.style.setProperty("--sz", size);
    return e;
  }
  var sameTok = (a, b) => a.shape === b.shape && a.color === b.color;
  var tokEl = (t) => shapeEl(t.shape, t.color);
  var NAME = { "#e0364f": "red", "#3a7ad0": "blue", "#ffd25a": "yellow", "#3fb86a": "green", "#a05ae0": "purple", "#ff8a3a": "orange" };
  function distinctToks(n, byShape) {
    const cs = shuffle3(COLORS), ss = shuffle3(SHAPES), out = [];
    for (let i = 0; i < n; i++) out.push({ shape: byShape ? ss[i] : "circle", color: cs[i] });
    return out;
  }
  var pattern = {
    w: "math",
    make(L, tok) {
      let seq, answer, opts, prompt = "What comes next?";
      if (L >= 5 && Math.random() < 0.4) {
        const t = { shape: pick2(SHAPES), color: pick2(COLORS) }, start = pick2([1, 2]), n = 3;
        seq = [];
        for (let i = 0; i < n; i++) seq.push({ grow: start + i, t });
        const next = start + n;
        stage3().append(el3("div", "patrow"));
        const row2 = stage3().lastChild;
        seq.forEach((s) => {
          const g = el3("div", "pgroup");
          for (let i = 0; i < s.grow; i++) g.appendChild(tokEl(s.t));
          row2.appendChild(g);
        });
        row2.appendChild(el3("div", "pgroup q", "?"));
        const ch2 = el3("div", "choices");
        numChoices2(next, 1, 9, 3).forEach((k) => {
          const b = el3("button", "choice");
          const g = el3("div", "pgroup");
          for (let i = 0; i < k; i++) g.appendChild(tokEl(t));
          b.appendChild(g);
          if (k === next) b.dataset.ok = "1";
          b.setAttribute("aria-label", NW2[k]);
          b.onclick = () => {
            if (cur.locked) return;
            if (k === next) win4(b, "It grows by one. " + NW2[k]);
            else slip2(b);
          };
          ch2.appendChild(b);
        });
        stage3().append(ch2);
        setPrompt3("How many come next?", "The pattern grows. How many come next?");
        return;
      }
      if (L >= 6) {
        const kind = pick2(["add", "add", "sub", "dbl"]);
        let a, st, seq6 = [];
        if (kind === "dbl") {
          a = pick2([1, 2, 3]);
          for (let i = 0; i < 5; i++) seq6.push(a * Math.pow(2, i));
        } else {
          st = pick2([2, 3, 4, 5, 10]);
          a = kind === "add" ? 1 + rnd4(20) : 40 + rnd4(30);
          for (let i = 0; i < 5; i++) seq6.push(kind === "add" ? a + st * i : a - st * i);
        }
        const ans = seq6[4], row2 = el3("div", "patrow");
        seq6.slice(0, 4).forEach((n) => row2.appendChild(el3("div", "pgroup num", String(n))));
        row2.appendChild(el3("div", "pgroup q", "?"));
        const ch2 = el3("div", "choices"), step = seq6[1] - seq6[0];
        const set = /* @__PURE__ */ new Set([ans]);
        [ans + 1, ans - 1, ans + 10, ans - 10, ans + 2, ans - 2, ans * 2].forEach((v) => {
          if (set.size < 4 && v > 0) set.add(v);
        });
        shuffle3([...set]).forEach((n) => {
          const b = el3("button", "choice num", String(n));
          if (n === ans) b.dataset.ok = "1";
          b.onclick = () => {
            if (cur.locked) return;
            if (n === ans) win4(b, "Yes! " + numWord(ans));
            else slip2(b);
          };
          ch2.appendChild(b);
        });
        stage3().append(row2, ch2);
        setPrompt3("What number comes next?", "Find the rule. What number comes next?");
        return;
      }
      let unit;
      const byShape = L >= 3 && Math.random() < 0.5;
      if (L <= 2) {
        const [a, b] = distinctToks(2, false);
        unit = [a, b];
      } else if (L <= 4) {
        const [a, b] = distinctToks(2, byShape);
        unit = pick2([[a, b], [a, a, b], [a, b, b]]);
      } else {
        const [a, b, c] = distinctToks(3, byShape);
        unit = pick2([[a, b, c], [a, a, b, c], [a, b, a, c]]);
      }
      const reps = L <= 2 ? 2 : 2, show2 = unit.length * reps + (L <= 2 ? 1 : unit.length === 2 ? 1 : 0);
      seq = [];
      for (let i = 0; i < show2; i++) seq.push(unit[i % unit.length]);
      answer = unit[show2 % unit.length];
      const pool = [];
      unit.forEach((u) => {
        if (!pool.some((p) => sameTok(p, u))) pool.push(u);
      });
      opts = pool.slice();
      const nOpt = L >= 3 ? 4 : 3;
      while (opts.length < nOpt) {
        const x = { shape: byShape || L >= 5 ? pick2(SHAPES) : "circle", color: pick2(COLORS) };
        if (!opts.some((p) => sameTok(p, x))) opts.push(x);
      }
      opts = shuffle3(opts);
      const row = el3("div", "patrow");
      seq.forEach((s) => {
        const g = el3("div", "pgroup");
        g.appendChild(tokEl(s));
        row.appendChild(g);
      });
      row.appendChild(el3("div", "pgroup q", "?"));
      const ch = el3("div", "choices");
      opts.forEach((o) => {
        const b = el3("button", "choice");
        b.appendChild(tokEl(o));
        const ok = sameTok(o, answer);
        if (ok) b.dataset.ok = "1";
        b.setAttribute("aria-label", NAME[o.color] + " " + o.shape);
        b.onclick = () => {
          if (cur.locked) return;
          if (ok) win4(b, "Yes, the pattern keeps going.");
          else slip2(b);
        };
        ch.appendChild(b);
      });
      stage3().append(row, ch);
      setPrompt3(prompt, "Look at the pattern. What comes next?");
    }
  };
  var ODD = [["\u{1F987}", "\u{1F577}\uFE0F"], ["\u{1F319}", "\u2B50"], ["\u{1F383}", "\u{1F47B}"], ["\u{1F34E}", "\u{1F34C}"], ["\u{1F431}", "\u{1F436}"], ["\u{1F511}", "\u{1F514}"], ["\u{1F56F}\uFE0F", "\u{1F52E}"], ["\u{1F344}", "\u{1F339}"]];
  function oddGame(L, pairs, prompt, spoken, fixed) {
    const n = L <= 2 ? 3 : L <= 4 ? 4 : L === 5 ? 6 : 8, pr = pick2(fixed ? pairs : sunny() ? L >= 6 ? SUN_SIMILAR : SUN_ODD : L >= 6 ? SIMILAR : pairs), [same, diff] = Math.random() < 0.5 ? pr : [pr[1], pr[0]];
    const idx = rnd4(n), ch = el3("div", "choices odd");
    for (let i = 0; i < n; i++) {
      const isOdd = i === idx, b = el3("button", "choice", isOdd ? diff : same);
      if (isOdd) b.dataset.ok = "1";
      b.onclick = () => {
        if (cur.locked) return;
        if (isOdd) win4(b, "That one is different!");
        else slip2(b);
      };
      ch.appendChild(b);
    }
    stage3().append(ch);
    setPrompt3(prompt, spoken || prompt);
  }
  var SIMILAR = [["\u{1F339}", "\u{1F337}"], ["\u{1F34E}", "\u{1F345}"], ["\u{1F319}", "\u{1F31B}"], ["\u{1F514}", "\u{1F6CE}\uFE0F"], ["\u{1F987}", "\u{1F989}"], ["\u2B50", "\u{1F31F}"], ["\u{1F383}", "\u{1F34A}"]];
  var SUN_ODD = [["\u{1F98B}", "\u{1F41D}"], ["\u2600\uFE0F", "\u2B50"], ["\u{1F338}", "\u{1F33B}"], ["\u{1F34E}", "\u{1F34C}"], ["\u{1F431}", "\u{1F436}"], ["\u{1F511}", "\u{1F514}"], ["\u{1F41E}", "\u{1F422}"], ["\u{1F353}", "\u{1F347}"]];
  var SUN_SIMILAR = [["\u{1F339}", "\u{1F337}"], ["\u{1F34E}", "\u{1F345}"], ["\u{1F338}", "\u{1F33A}"], ["\u{1F33B}", "\u{1F33C}"], ["\u{1F424}", "\u{1F425}"], ["\u2B50", "\u{1F31F}"], ["\u{1F353}", "\u{1F352}"]];
  var oddOneOut = { w: "math", make(L) {
    oddGame(L, ODD, "Which one is different?");
  } };
  var glasses = { w: "math", make(L) {
    oddGame(5, [["\u{1F576}\uFE0F", "\u{1F453}"], ["\u{1F453}", "\u{1F576}\uFE0F"]], "Which glasses are different?", null, true);
  } };
  function clockSvg(h, m) {
    const ha = (h % 12 + m / 60) * 30, ma = m * 6, num = [];
    for (let i = 1; i <= 12; i++) {
      const a = i * Math.PI / 6;
      num.push('<text x="' + (50 + Math.sin(a) * 36).toFixed(1) + '" y="' + (54 - Math.cos(a) * 36).toFixed(1) + '" text-anchor="middle" font-size="11" font-weight="700" fill="#2a1a3a" font-family="Fredoka,sans-serif">' + i + "</text>");
    }
    return '<svg viewBox="0 0 100 100" class="clk"><circle cx="50" cy="50" r="47" fill="#f6efd8" stroke="#c89a3a" stroke-width="5"/>' + num.join("") + '<line x1="50" y1="50" x2="' + (50 + Math.sin(ha * Math.PI / 180) * 21).toFixed(1) + '" y2="' + (50 - Math.cos(ha * Math.PI / 180) * 21).toFixed(1) + '" stroke="#5a1430" stroke-width="5" stroke-linecap="round"/><line x1="50" y1="50" x2="' + (50 + Math.sin(ma * Math.PI / 180) * 31).toFixed(1) + '" y2="' + (50 - Math.cos(ma * Math.PI / 180) * 31).toFixed(1) + '" stroke="#1f4a5a" stroke-width="3.5" stroke-linecap="round"/><circle cx="50" cy="50" r="3.5" fill="#c89a3a"/></svg>';
  }
  var fmt = (h, m) => h + ":" + (m < 10 ? "0" : "") + m;
  var MW = { 5: "five", 10: "ten", 20: "twenty", 25: "twenty five" };
  var sayTime = (h, m) => m % 5 === 0 && m !== 0 && m !== 15 && m !== 30 && m !== 45 ? m < 30 ? MW[m] + " past " + numWord(h) : MW[60 - m] + " to " + numWord(h % 12 + 1) : m === 0 ? numWord(h) + " o'clock" : m === 30 ? "half past " + numWord(h) : m === 15 ? "quarter past " + numWord(h) : "quarter to " + numWord(h % 12 + 1);
  var clock = {
    w: "math",
    make(L, tok) {
      const mins = L <= 2 ? [0] : L <= 4 ? [0, 30] : L === 5 ? [0, 15, 30, 45] : [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];
      const key = fresh3(Array.from({ length: 12 }, (_, i) => i + 1).flatMap((h2) => mins.map((m2) => [h2, m2])), (q2) => q2[0] + ":" + q2[1], "clock" + L);
      const [h, m] = key;
      cur.last = fmt(h, m);
      const opts = [[h, m]];
      const tries = shuffle3([...L >= 6 && m % 5 === 0 ? [[Math.max(1, m / 5 || 12), h * 5 % 60]] : [], [h % 12 + 1, m], [(h + 10) % 12 + 1, m], [h, m === 0 ? 30 : 0], [h, 30 - m < 0 ? 0 : 30], [(h + 1) % 12 + 1, m], [h, m === 45 ? 15 : 45]]);
      const nOpt = L >= 3 ? 4 : 3;
      tries.forEach((t) => {
        if (opts.length < nOpt && !opts.some((o) => o[0] === t[0] && o[1] === t[1])) opts.push(t);
      });
      const face2 = el3("div", "clockbox", clockSvg(h, m));
      const ch = el3("div", "choices");
      shuffle3(opts).forEach((o) => {
        const ok = o[0] === h && o[1] === m, b = el3("button", "choice time", fmt(o[0], o[1]));
        if (ok) b.dataset.ok = "1";
        b.onclick = () => {
          if (cur.locked) return;
          if (ok) win4(b, "It is " + sayTime(h, m) + ".");
          else slip2(b);
        };
        ch.appendChild(b);
      });
      stage3().append(face2, ch);
      setPrompt3("What time is it?", L <= 2 ? "The short hand points to the hour. What time is it?" : "What time is it?");
    }
  };
  function frames(n, color) {
    const box2 = el3("div", "tfs");
    for (let left = n; left > 0; left -= 10) {
      const f = el3("div", "tf"), c = Math.min(10, left);
      for (let i = 0; i < 10; i++) {
        const d = el3("i", i < c ? "on" : "");
        if (i < c) d.style.background = color;
        f.appendChild(d);
      }
      box2.appendChild(f);
    }
    return box2;
  }
  var recentQ = [];
  function twoDigit(plus) {
    return {
      w: "math",
      make(L, tok) {
        let a, b, ans, k;
        for (let t = 0; t < 30; t++) {
          if (plus) {
            a = 10 + rnd4(11);
            b = 1 + rnd4(9);
            ans = a + b;
          } else {
            a = 11 + rnd4(15);
            b = 1 + rnd4(9);
            if (Math.random() < 0.5 && a % 10 >= b) b = a % 10 + 1 > 9 ? 9 : a % 10 + 1;
            ans = a - b;
          }
          k = a + (plus ? "+" : "-") + b;
          if (!recentQ.includes(k)) break;
        }
        recentQ.push(k);
        if (recentQ.length > 6) recentQ.shift();
        cur.last = k;
        const eq = el3("div", "small eqline", a + (plus ? " + " : " \u2212 ") + b + " = ?");
        const vis = el3("div", "tfrow");
        vis.append(frames(a, "#ffd25a"), el3("span", "sym", plus ? "+" : "\u2212"), frames(b, plus ? "#7fe0ff" : "#ff9ac0"));
        const ch = el3("div", "choices far");
        numChoices2(ans, 1, 40, 4).forEach((n) => {
          const bt = el3("button", "choice num", String(n));
          if (n === ans) bt.dataset.ok = "1";
          bt.onclick = () => {
            if (cur.locked) return;
            if (n === ans) win4(bt, numWord(a) + (plus ? " plus " : " minus ") + numWord(b) + " is " + numWord(ans));
            else slip2(bt);
          };
          ch.appendChild(bt);
        });
        stage3().append(eq, vis, ch);
        setPrompt3(plus ? "How many altogether?" : "How many are left?", numWord(a) + (plus ? " plus " : " minus ") + numWord(b) + ". What is the answer?");
      }
    };
  }
  function spellWord(word, pic, L, tok, prompt) {
    const toks = word.split(""), n = toks.length, abc = "abcdefghijklmnopqrstuvwxyz".split("").filter((c) => !toks.includes(c.toLowerCase()));
    const tiles = shuffle3([...toks, ...shuffle3(abc).slice(0, 3)]);
    const card = el3("button", "wordcard" + (n >= 4 ? " long" : ""), pic ? pic : toks.map((t) => '<b class="' + tokCls2(t) + '">' + t + "</b>").join(""));
    card.setAttribute("aria-label", "Hear the word");
    card.onclick = () => say3(word, { rate: 0.75 });
    const slots2 = el3("div", "slots");
    slots2.style.setProperty("--n", n);
    const sl = toks.map(() => {
      const s = el3("div", "slot");
      slots2.appendChild(s);
      return s;
    });
    const tray = el3("div", "tray");
    let pos = 0;
    tiles.forEach((l) => {
      const b = el3("button", "tile " + tokCls2(l), l);
      b.dataset.l = l;
      b.onclick = async () => {
        if (cur.locked || pos >= n || b.disabled) return;
        if (l === toks[pos]) {
          const s = sl[pos];
          s.textContent = l;
          s.classList.add(tokCls2(l));
          b.disabled = true;
          b.classList.remove("hint");
          pos++;
          sfx3.pop();
          const rc = s.getBoundingClientRect();
          burst2(rc.left + rc.width / 2, rc.top + rc.height / 2, 3, 0.3);
          if (pos === n) {
            cur.locked = true;
            await say3(word, { rate: 0.8 });
            if (tok !== cur.tok) return;
            cur.locked = false;
            win4(card, "");
          }
        } else {
          slip2(b);
          if (cur.q && cur.q.wrong >= 2) {
            const nx = [...tray.children].find((x) => !x.disabled && x.dataset.l === toks[pos]);
            if (nx) {
              nx.classList.add("hint");
              nx.dataset.ok = "1";
            }
          }
        }
      };
      tray.appendChild(b);
    });
    stage3().append(card, slots2, tray);
    setPrompt3(prompt || "Spell the word. Tap the letters in order.", "Let us spell " + word + ". Tap the first letter.");
  }
  var sight = { w: "reading", make(L, tok) {
    const w = fresh3(SIGHT2.filter((s) => s[1] <= 4 && s[0].length >= 2), (s) => s[0], "sight");
    cur.last = w[0];
    spellWord(w[0].toLowerCase(), null, L, tok);
  } };
  var bossSun = { w: "reading", make(L, tok) {
    spellWord("sun", '<span class="bigemoji">\u2600\uFE0F</span>', L, tok, "Spell SUN to bring back the sunglasses.");
  } };
  var near = (ans, lo, hi) => {
    const set = /* @__PURE__ */ new Set([ans]);
    shuffle3([ans + 1, ans - 1, ans + 10, ans - 10, ans + 2, ans - 2, ans + 5, ans - 5]).forEach((v) => {
      if (set.size < 4 && v >= lo && v <= hi) set.add(v);
    });
    return shuffle3([...set]);
  };
  function numberQuiz(make, far) {
    const recent = [];
    return { w: "math", make() {
      let q2 = make(), tries = 0;
      while (cur.last != null && recent.includes(cur.last) && tries++ < 30) q2 = make();
      recent.push(cur.last);
      if (recent.length > 6) recent.shift();
      const ch = el3("div", far ? "choices far" : "choices");
      near(q2.ans, 0, 199).forEach((n) => {
        const b = el3("button", "choice num", String(n));
        if (n === q2.ans) b.dataset.ok = "1";
        b.onclick = () => {
          if (cur.locked) return;
          if (n === q2.ans) win4(b, q2.say);
          else slip2(b);
        };
        ch.appendChild(b);
      });
      stage3().append(el3("div", "small eqline", q2.line), ch);
      setPrompt3(q2.prompt, q2.spoken);
    } };
  }
  var skip = numberQuiz(() => {
    const st = pick2([2, 3, 4, 5, 10]), a = st * (1 + rnd4(4)), seq = [0, 1, 2, 3].map((i) => a + st * i), ans = a + st * 4;
    cur.last = st + ":" + a;
    return { ans, line: seq.join(", ") + ", ?", prompt: "Count by " + numWord(st) + "s. What comes next?", spoken: "Count by " + numWord(st) + "s. What comes next?", say: "Yes, " + numWord(ans) };
  });
  var add3 = numberQuiz(() => {
    const a = 12 + rnd4(50), b = 11 + rnd4(Math.min(39, 98 - a));
    cur.last = a + "+" + b;
    return { ans: a + b, line: a + " + " + b + " = ?", prompt: "What is the sum?", spoken: numWord(a) + " plus " + numWord(b) + ". What is the sum?", say: numWord(a) + " plus " + numWord(b) + " is " + numWord(a + b) };
  }, true);
  var minus3 = numberQuiz(() => {
    const a = 40 + rnd4(60), b = 11 + rnd4(a - 20);
    cur.last = a + "-" + b;
    return { ans: a - b, line: a + " \u2212 " + b + " = ?", prompt: "What is the difference?", spoken: numWord(a) + " minus " + numWord(b) + ". What is the answer?", say: numWord(a) + " minus " + numWord(b) + " is " + numWord(a - b) };
  }, true);
  var TRICKY = ["because", "friend", "people", "enough", "thought", "through", "laugh", "whole", "mother", "father", "sister", "brother", "castle", "tonight", "together", "different", "favorite", "beautiful", "monster", "shadow"];
  var sight2 = { w: "reading", make(L, tok) {
    const w = fresh3(TRICKY, (x) => x, "tricky");
    cur.last = w;
    spellWord(w, null, L, tok);
  } };
  var bossCrown = { w: "reading", make(L, tok) {
    const w = kid().diff === "easy" ? "sun" : "crown";
    spellWord(w, '<span class="bigemoji">' + (w === "sun" ? "\u2600\uFE0F" : "\u{1F451}") + "</span>", L, tok, "Spell " + w.toUpperCase() + " for the princess.");
  } };
  var crownSvg = (gem, pts) => '<svg viewBox="0 0 60 50" class="crown"><path d="' + (pts === 3 ? "M6 42V10l14 16L30 6l10 20 14-16v32z" : "M6 42V10l8 14 7-18 9 18 9-18 7 18 8-14v32z") + '" fill="#ffd25a" stroke="#c87a1a" stroke-width="3" stroke-linejoin="round"/><circle cx="30" cy="33" r="6" fill="' + gem + '"/></svg>';
  var crowns = { w: "math", make(L) {
    const n = L <= 2 ? 3 : L <= 4 ? 4 : 6, idx = rnd4(n), [a, b] = shuffle3(["#e0366f", "#2a80c8", "#2f9a4a"]), byPoints = L >= 5 && Math.random() < 0.5;
    const ch = el3("div", "choices odd");
    for (let i = 0; i < n; i++) {
      const isOdd = i === idx, bt = el3("button", "choice", crownSvg(isOdd && !byPoints ? b : a, isOdd && byPoints ? 5 : 3));
      if (isOdd) bt.dataset.ok = "1";
      bt.setAttribute("aria-label", isOdd ? "different crown" : "crown");
      bt.onclick = () => {
        if (cur.locked) return;
        if (isOdd) win4(bt, "That is the princess crown!");
        else slip2(bt);
      };
      ch.appendChild(bt);
    }
    stage3().append(ch);
    setPrompt3("Which crown is different?", "One crown is different. Which one is it?");
  } };
  var RIDDLES = {
    1: ["I fly at night and sleep upside down. What am I?", "\u{1F987}", ["\u{1F41F}", "\u{1F436}"]],
    2: ["I have pages and a cover, and I tell stories. What am I?", "\u{1F4D6}", ["\u{1F34E}", "\u{1FA91}"]],
    3: ["You climb me to go up, but I never move. What am I?", "\u{1FA9C}", ["\u{1F388}", "\u{1F41F}"]],
    4: ["I shine at night and change my shape. What am I?", "\u{1F319}", ["\u{1F333}", "\u{1F355}"]],
    5: ["I have a face and hands, but I cannot wave. What am I?", "\u{1F550}", ["\u{1F431}", "\u{1F36A}"]],
    6: ["I bubble in a pot and I am a magic drink. What am I?", "\u{1F9EA}", ["\u{1F9F8}", "\u{1F97E}"]],
    7: ["I come up in the morning and make the day bright. What am I?", "\u2600\uFE0F", ["\u{1F319}", "\u2B50"]]
  };
  var SUN_RIDDLES = {
    1: ["I am small and brown with a little cap, and squirrels love me. What am I?", "\u{1F330}", ["\u{1F41F}", "\u{1F697}"]],
    2: ["I have pretty wings and I visit flowers. What am I?", "\u{1F98B}", ["\u{1F418}", "\u{1FA91}"]],
    3: ["I am red with black spots. What am I?", "\u{1F41E}", ["\u{1F438}", "\u{1F34C}"]],
    4: ["I float on the pond and go quack. What am I?", "\u{1F986}", ["\u{1F431}", "\u{1F41D}"]],
    5: ["I am a horse with a horn. What am I?", "\u{1F984}", ["\u{1F437}", "\u{1F422}"]],
    6: ["After the rain I paint the sky with colors. What am I?", "\u{1F308}", ["\u{1F332}", "\u{1F9C0}"]],
    7: ["A queen or a princess wears me on her head. What am I?", "\u{1F451}", ["\u{1F45F}", "\u{1F366}"]]
  };
  var riddles = {};
  [...Object.entries(RIDDLES).map(([k, v]) => ["riddle" + k, v]), ...Object.entries(SUN_RIDDLES).map(([k, v]) => ["sriddle" + k, v])].forEach(([id, [q2, ok, bad]]) => {
    riddles[id] = { w: "reading", make() {
      const ch = el3("div", "choices");
      shuffle3([ok, ...bad]).forEach((e) => {
        const b = el3("button", "choice", e);
        if (e === ok) b.dataset.ok = "1";
        b.onclick = () => {
          if (cur.locked) return;
          if (e === ok) win4(b, "Yes!");
          else slip2(b);
        };
        ch.appendChild(b);
      });
      stage3().append(ch);
      setPrompt3(q2, q2);
    } };
  });
  var MANOR = { ...riddles, pattern, oddOneOut, glasses, clock, add2: twoDigit(true), minus2: twoDigit(false), sight, sight2, skip, add3, minus3, bossSun, bossCrown, crowns, maze };

  // ../js/puzzles/center.js
  var SEL = ".tile,.bigletter,.bignum,.slot,.wordcard,.wcard,.choice,.nbox";
  var DROP = { Andika: [0.145, 0.28, 0.035, 0.1, 0.17], Fredoka: [0.115, 0.225, 0.01, 0.04, 0.12] };
  function drop(text, font) {
    const d = DROP[/^\W*Andika/.test(font) ? "Andika" : "Fredoka"];
    const tall = /[A-Z0-9bdfhijkl?]/.test(text), low = /[gjpqy]/.test(text);
    return d[tall && low ? 0 : low ? 1 : tall ? 2 : text.indexOf("t") >= 0 ? 3 : 4];
  }
  function fix(el4) {
    const text = el4.textContent.trim(), first = el4.firstElementChild;
    if (!/^[A-Za-z0-9?:]+$/.test(text) || first && first.className === "ink" && el4.childNodes.length === 1) return;
    if ([].some.call(el4.children, (c) => c.tagName !== "B")) return;
    const ink = document.createElement("span");
    ink.className = "ink";
    while (el4.firstChild) ink.appendChild(el4.firstChild);
    ink.style.top = "-" + drop(text, getComputedStyle(el4).fontFamily) + "em";
    el4.appendChild(ink);
  }
  function centerLetters(root3) {
    const run = () => [].forEach.call(root3.querySelectorAll(SEL), fix);
    new MutationObserver(run).observe(root3, { childList: true, subtree: true });
    run();
  }

  // ../js/pieces.js
  var circle = (x, y, r) => "M".concat(x - r, " ").concat(y, "a").concat(r, " ").concat(r, " 0 1 0 ").concat(r * 2, " 0a").concat(r, " ").concat(r, " 0 1 0 ").concat(-r * 2, " 0z");
  var ring = (x, y, r, hole) => circle(x, y, r) + "M".concat(x - hole, " ").concat(y, "a").concat(hole, " ").concat(hole, " 0 1 1 ").concat(hole * 2, " 0a").concat(hole, " ").concat(hole, " 0 1 1 ").concat(-hole * 2, " 0z");
  var box = (x, y, w, h) => "M".concat(x, " ").concat(y, "h").concat(w, "v").concat(h, "h").concat(-w, "z");
  var star = (x, y, r) => "M" + Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + i * Math.PI / 5, q2 = i % 2 ? r * 0.45 : r;
    return (x + Math.cos(a) * q2).toFixed(1) + " " + (y + Math.sin(a) * q2).toFixed(1);
  }).join("L") + "z";
  var rays = (x, y, a, b, n) => Array.from({ length: n }, (_, i) => {
    const t = i * 2 * Math.PI / n, p = (r, d) => (x + Math.cos(t + d) * r).toFixed(1) + " " + (y + Math.sin(t + d) * r).toFixed(1);
    return "M".concat(p(a, -0.25), "L").concat(p(b, 0), "L").concat(p(a, 0.25), "z");
  }).join("");
  var part = (name, ...shapes) => ({ name, shapes });
  var GOLD = "#ffd25a";
  var DEEP = "#c89a3a";
  var PALE = "#fff3b0";
  var PINK = "#ff8fc0";
  var ROSE = "#e0457f";
  var MINT = "#7fd8a0";
  var LEAF = "#3faf5f";
  var SKY = "#7fd0ff";
  var PLUM = "#8a5ad0";
  var LILAC = "#c9a8ff";
  var WHITE = "#ffffff";
  var INK = "#2a1a3c";
  var RED = "#d8354a";
  var STEEL = "#8b93b5";
  var shaft = (c) => part("key stick", [c, box(44, 38, 12, 52)], [PALE, box(46, 40, 3, 48)]);
  var teeth = (c) => part("key teeth", [c, "M56 68h20v9h-9v5h13v9H56z"]);
  var bookTop = (cover, page) => part("story book", [cover, "M18 8Q34 2 50 10Q66 2 82 8V40Q66 34 50 42Q34 34 18 40z"], [page, "M23 12Q36 8 47 14V35Q36 29 23 33zM53 14Q64 8 77 12V33Q64 29 53 35z"]);
  var lantern = (metal, glass) => [
    part("lantern base", [metal, "M30 76h40l7 16H23z"], [PALE, box(32, 79, 36, 3)]),
    part("lantern glass", [glass, "M32 34h36l2 42H30z"], [metal, box(30, 34, 4, 42) + box(66, 34, 4, 42)]),
    part("lantern top", [metal, "M24 34L40 18h20l16 16z"], [metal, "M38 18a12 12 0 1 1 24 0h-6a6 6 0 1 0 -12 0z"]),
    part("flame", ["#ff8a2a", "M50 40Q66 58 60 66Q58 73 50 73Q42 73 40 66Q34 58 50 40z"], ["#ffe14a", "M50 54Q58 64 55 69Q50 74 45 69Q42 64 50 54z"])
  ];
  var bottle = "M40 22h20v16Q82 46 82 68Q82 92 50 92Q18 92 18 68Q18 46 40 38z";
  var potion = (liquid, mark2) => [
    part("magic bottle", ["#d6ecff", bottle], [WHITE, "M27 60q3-12 14-16l2 5q-9 3-11 13z"]),
    part("magic drink", [liquid, "M22 66Q36 60 50 66Q64 72 78 66Q80 88 50 88Q20 88 22 66z"], [WHITE, circle(36, 76, 3) + circle(46, 82, 2)]),
    part("cork", ["#b9854a", "M39 8h22l-3 16H42z"]),
    part("magic label", [WHITE, circle(62, 66, 13)], ...mark2)
  ];
  var gearArc = (i) => {
    const pts = [], at = (a, r) => (50 + Math.cos(a) * r).toFixed(1) + " " + (50 + Math.sin(a) * r).toFixed(1), q2 = Math.PI / 2, s = -Math.PI + i * q2;
    for (let k = 0; k < 3; k++) {
      const a = s + k * q2 / 3, u = q2 / 3;
      pts.push(at(a, 33), at(a + u * 0.2, 45), at(a + u * 0.65, 45), at(a + u * 0.85, 33));
    }
    pts.push(at(s + q2, 33), at(s + q2, 14));
    return "M".concat(pts.join("L"), "A14 14 0 0 0 ").concat(at(s, 14), "z");
  };
  var gear2 = ["top left", "top right", "bottom right", "bottom left"].map((n, i) => part(n + " gear piece", [i % 2 ? GOLD : "#eab23c", gearArc(i)]));
  var ITEMS = {
    d1: [part("moon", [PALE, "M62 6A22 22 0 1 0 62 46A17 17 0 1 1 62 6z"]), shaft(GOLD), teeth(GOLD), part("star jewel", [SKY, star(50, 46, 14)], [WHITE, circle(47, 43, 3)])],
    d2: [bookTop(RED, "#f8ecd0"), shaft(DEEP), teeth(DEEP), part("bookmark", [PLUM, "M45 30h10v28l-5-6l-5 6z"])],
    d3: lantern(DEEP, "#8fd8ff"),
    d4: [
      part("bat body", [PLUM, circle(50, 58, 17) + "M36 50L38 28L48 43zM64 50L62 28L52 43z"]),
      part("left wing", ["#6a3fb0", "M36 50Q22 24 2 30Q12 40 8 54Q18 50 22 62Q28 54 36 66z"]),
      part("right wing", ["#6a3fb0", "M64 50Q78 24 98 30Q88 40 92 54Q82 50 78 62Q72 54 64 66z"]),
      part("bat face", [PALE, circle(43, 55, 4.5) + circle(57, 55, 4.5)], [INK, circle(43, 55, 2) + circle(57, 55, 2)], [WHITE, "M45 66h4l-2 6zM51 66h4l-2 6z"])
    ],
    d5: gear2,
    d6: potion("#9a6cf0", [[PLUM, "M66 57A10 10 0 1 0 66 75A8 8 0 1 1 66 57z"]]),
    d7: [
      part("left glass", [INK, "M12 42h32q2 28-16 28t-16-28z"], [STEEL, "M17 46h12l-10 12z"]),
      part("right glass", [INK, "M56 42h32q2 28-16 28t-16-28z"], [STEEL, "M61 46h12l-10 12z"]),
      part("nose bridge", [GOLD, "M42 43q8-9 16 0v7q-8-8-16 0z"]),
      part("left arm", [GOLD, "M14 43L3 30q-3-4 2-5l6 1v5l-4 1l12 11z"]),
      part("right arm", [GOLD, "M86 43l11-13q3-4-2-5l-6 1v5l4 1l-12 11z"])
    ],
    s1: [
      part("sunshine", [GOLD, circle(50, 25, 15)], [INK, circle(45, 23, 2) + circle(55, 23, 2)], [ROSE, "M43 29q7 7 14 0q-7 3-14 0z"]),
      shaft(DEEP),
      teeth(DEEP),
      part("sun rays", ["#ff9a3a", rays(50, 25, 17, 25, 10)])
    ],
    s2: [bookTop(ROSE, WHITE), shaft(GOLD), teeth(GOLD), part("bookmark", [SKY, "M45 30h10v28l-5-6l-5 6z"])],
    s3: lantern("#eab23c", "#ffd9ec"),
    s4: [
      part("flower", [PINK, [0, 1, 2, 3, 4].map((i) => circle(50 + 13 * Math.cos(i * 1.2566 - 1.5708), 24 + 13 * Math.sin(i * 1.2566 - 1.5708), 10)).join("")], [GOLD, circle(50, 24, 9)]),
      shaft(LEAF),
      teeth(LEAF),
      part("leaf", [MINT, "M44 66Q20 70 14 48Q38 44 44 66z"], [LEAF, "M20 52L44 66L43 68L19 54z"])
    ],
    s5: [
      part("compass case", [GOLD, ring(50, 56, 38, 29)], [DEEP, circle(50, 18, 6)]),
      part("compass face", [WHITE, circle(50, 56, 29)], [STEEL, box(48.5, 30, 3, 6) + box(48.5, 76, 3, 6) + box(24, 54.5, 6, 3) + box(70, 54.5, 6, 3)]),
      part("needle", [ROSE, "M70 36L55 61L45 51z"], [STEEL, "M30 76L45 51L55 61z"], [INK, circle(50, 56, 3.5)]),
      part("rose", [LEAF, "M20 30Q6 30 6 18Q20 16 24 26z"], [ROSE, circle(24, 24, 13)], [PINK, "M24 16a8 8 0 1 1-8 8h4a4 4 0 1 0 4-4z"])
    ],
    s6: potion(GOLD, [["#ff9a3a", rays(62, 66, 6, 11, 8) + circle(62, 66, 5.5)]]),
    s7: [
      part("crown band", [GOLD, box(16, 68, 68, 18)], [PALE, box(19, 71, 62, 3)]),
      part("left point", [GOLD, "M16 68V30L40 68z"], [PINK, circle(16, 28, 6)]),
      part("middle point", [GOLD, "M32 68L50 18L68 68z"], [SKY, circle(50, 16, 7)]),
      part("right point", [GOLD, "M60 68L84 30V68z"], [PINK, circle(84, 28, 6)]),
      part("jewels", [ROSE, "M50 71l7 6l-7 6l-7-6z"], [SKY, circle(30, 77, 5) + circle(70, 77, 5)], [LILAC, circle(50, 52, 7)])
    ]
  };
  var EDGE = "#2a1030";
  var paths = (shapes) => shapes.map(([c, d]) => '<path fill="'.concat(c, '" d="').concat(d, '"/>')).join("");
  var outline = (p) => p.shapes.map(([, d]) => '<path d="'.concat(d, '"/>')).join("");
  function itemSVG(key, got, ghost2) {
    const list2 = ITEMS[key];
    const holes = list2.map((p, i) => i > got ? '<g fill="none" stroke="'.concat(ghost2, '" stroke-width="1.6" stroke-dasharray="3 3">').concat(outline(p), "</g>") : i === got ? '<g class="slot" fill="'.concat(ghost2, '">').concat(outline(p), "</g>") : "").join("");
    const made = list2.slice(0, got).map((p) => '<g><g stroke="'.concat(EDGE, '" stroke-width="3.5" stroke-linejoin="round" fill="').concat(EDGE, '">').concat(outline(p), "</g>").concat(paths(p.shapes), "</g>")).join("");
    const fresh4 = '<g class="fresh"><g stroke="'.concat(WHITE, '" stroke-width="7" stroke-linejoin="round" fill="').concat(WHITE, '">').concat(outline(list2[got]), '</g><g stroke="').concat(EDGE, '" stroke-width="3" stroke-linejoin="round" fill="').concat(EDGE, '">').concat(outline(list2[got]), "</g>").concat(paths(list2[got].shapes), "</g>");
    return '<svg viewBox="-4 -4 108 108" aria-hidden="true">'.concat(holes).concat(made).concat(fresh4, "</svg>");
  }
  var cache3 = /* @__PURE__ */ new Map();
  var path2d = (d) => cache3.get(d) || cache3.set(d, new Path2D(d)).get(d);
  function paint(K2, p) {
    K2.lineWidth = 6;
    K2.lineJoin = "round";
    K2.strokeStyle = EDGE;
    for (const [, d] of p.shapes) K2.stroke(path2d(d));
    for (const [c, d] of p.shapes) {
      K2.fillStyle = c;
      K2.fill(path2d(d));
    }
  }
  function drawItem(K2, key, have, x, y, size, empty) {
    K2.save();
    K2.translate(x, y);
    K2.scale(size / 100, size / 100);
    ITEMS[key].forEach((p, i) => {
      if (i >= have) {
        K2.fillStyle = empty;
        for (const [, d] of p.shapes) K2.fill(path2d(d));
      }
    });
    ITEMS[key].forEach((p, i) => {
      if (i < have) paint(K2, p);
    });
    K2.restore();
  }
  function drawPart(K2, key, i, x, y, size) {
    K2.save();
    K2.translate(x - size / 2, y - size / 2);
    K2.scale(size / 100, size / 100);
    paint(K2, ITEMS[key][i]);
    K2.restore();
  }

  // ../js/puzzles/core.js
  var STAR = '<svg viewBox="0 0 100 100"><path fill="#ffd25a" stroke="#c89a3a" stroke-width="4" stroke-linejoin="round" d="M50 4L62 37L97 39L70 60L80 95L50 75L20 95L30 60L3 39L38 37z"/></svg>';
  var $2 = (id) => document.getElementById(id);
  var root = $2("puz");
  var stageEl = $2("fit");
  var promptEl = $2("prompt");
  var pipsEl = $2("pips");
  var fxCv = $2("puzfx");
  centerLetters(stageEl);
  var rnd5 = (n) => Math.floor(Math.random() * n);
  var pick3 = (a) => a[rnd5(a.length)];
  var sleep4 = (ms) => new Promise((r) => setTimeout(r, ms));
  var PRAISE = ["Wonderful!", "You did it!", "Hooray!", "So smart!", "Magnificent!", "Spooktacular!", "Hoo hoo, well done!"];
  var SUN_PRAISE = ["Wonderful!", "You did it!", "Hooray!", "So smart!", "Magnificent!", "Super!", "Brilliant, well done!"];
  var praise = () => {
    const n = kid().name, p = pick3(sunny() ? SUN_PRAISE : PRAISE);
    return n && Math.random() < 0.5 ? p.replace(/[!.]$/, "") + ", " + n + "!" : p;
  };
  var OOPS = ["Hmm, try again!", "Almost! Try again.", "Look again, little one."];
  var ALL = Object.assign({}, GAMES, MANOR);
  var PLAN = { easy: [1, 2], medium: [3, 4, 3], hard: [5, 5, 5], expert: [6, 6, 6, 6] };
  function variant(game, diff) {
    if (diff === "expert") {
      const m = { add: "add3", minus: "minus3", count: "skip", basket: "skip", spell: "sight2" };
      return m[game] || game;
    }
    if (diff !== "hard") return game;
    if (game === "add") return "add2";
    if (game === "minus") return "minus2";
    if (game === "spell" && Math.random() < 0.4) return "sight";
    return game;
  }
  var resolveQ = null;
  var resolveAll = null;
  var total = 0;
  var closed = true;
  var completed = false;
  var runStats = { q: 0, ft: 0 };
  var getRunStats = () => runStats;
  var parts = [];
  var fxRaf = 0;
  var fxCx = null;
  var dpr = 1;
  function fxSize() {
    dpr = Math.min(2, devicePixelRatio || 1);
    fxCv.width = innerWidth * dpr;
    fxCv.height = innerHeight * dpr;
    fxCx = fxCv.getContext("2d");
    fxCx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  var COL = ["#ffd25a", "#fff3b0", "#ff9ad0", "#b992ff", "#7fe0ff", "#ffffff"];
  function burst3(x, y, n, power) {
    n = n || 30;
    power = power || 1;
    if (!fxCx) fxSize();
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.283, s = (2 + Math.random() * 5) * power;
      parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 1, age: 0, life: 50 + rnd5(35), c: pick3(COL), r: 2 + Math.random() * 3 });
    }
    if (!fxRaf) fxRaf = requestAnimationFrame(fxTick);
  }
  function fxTick() {
    fxCx.clearRect(0, 0, innerWidth, innerHeight);
    for (const p of parts) {
      p.age++;
      p.vy += 0.09;
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.992;
      fxCx.globalAlpha = Math.max(0, 1 - p.age / p.life);
      fxCx.fillStyle = p.c;
      fxCx.fillRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
    }
    fxCx.globalAlpha = 1;
    parts = parts.filter((p) => p.age < p.life);
    fxRaf = parts.length ? requestAnimationFrame(fxTick) : 0;
    if (!fxRaf) fxCx.clearRect(0, 0, innerWidth, innerHeight);
  }
  var centerOf = (n) => {
    const r = n ? n.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 };
    return [r.left + r.width / 2, r.top + r.height / 2];
  };
  function renderPips(done) {
    pipsEl.innerHTML = "";
    for (let i = 0; i < total; i++) {
      const s = document.createElement("span");
      s.className = "pip" + (i < done ? " full" : "");
      pipsEl.appendChild(s);
    }
  }
  var runner = {
    root,
    stage: stageEl,
    promptEl,
    burst: burst3,
    setSay() {
    },
    onWrong(node, o) {
      cur.miss++;
      cur.q.wrong++;
      sfx.oops();
      if (node) {
        node.classList.remove("wobble");
        void node.offsetWidth;
        node.classList.add("wobble");
      }
      const w = cur.q.wrong;
      if (o && o.quiet) return;
      if (w === 1) say(pick3(OOPS));
      else if (w === 2) {
        stageEl.querySelectorAll("[data-ok]").forEach((b) => b.classList.add("hintglow"));
        say(cur.say, { rate: 0.65 });
      } else {
        stageEl.querySelectorAll("[data-ok]").forEach((b) => {
          b.classList.remove("hintglow");
          b.classList.add("pulse3");
        });
        if (w === 3) say("Tap the glowing one!");
      }
    },
    async onRight(node, phrase) {
      const tok = cur.tok;
      sfx.chime();
      const [x, y] = centerOf(node);
      burst3(x, y, 22, 0.7);
      renderPips(cur.idx + 1);
      runStats.q++;
      if (!cur.q.wrong) runStats.ft++;
      if (cur.idx === total - 1) {
        completed = true;
        say(praise());
        if (resolveQ) {
          const r = resolveQ;
          resolveQ = null;
          r();
        }
        return;
      }
      say(phrase ? phrase + ". " + praise() : praise(), { rate: 0.85 });
      await sleep4(1500);
      if (tok !== cur.tok) return;
      if (resolveQ) {
        const r = resolveQ;
        resolveQ = null;
        r();
      }
    }
  };
  setRunner(runner);
  var fitQ = 0;
  function fitStage() {
    const kids = [...stageEl.children];
    if (!kids.length) return;
    let z = 1;
    const apply = () => kids.forEach((k) => {
      k.style.zoom = z < 1 ? z.toFixed(2) : "";
    });
    const fits = () => {
      const r = stageEl.getBoundingClientRect();
      return kids.every((k) => {
        const b = k.getBoundingClientRect();
        return b.top >= r.top - 1 && b.bottom <= r.bottom - 6 && b.left >= r.left - 1 && b.right <= r.right + 1;
      });
    };
    apply();
    for (let i = 0; i < 24 && !fits(); i++) {
      z -= 0.04;
      apply();
    }
    stageEl.dataset.zoom = z.toFixed(2);
  }
  var queueFit = () => {
    cancelAnimationFrame(fitQ);
    fitQ = requestAnimationFrame(fitStage);
  };
  new MutationObserver(queueFit).observe(stageEl, { childList: true });
  addEventListener("resize", queueFit);
  function ask(game, i, L) {
    if (Array.isArray(game)) game = game[i];
    if (GAMES[game]) L = Math.min(L, 5);
    cur.tok++;
    cur.key = game;
    cur.idx = i;
    cur.locked = false;
    cur.q = { wrong: 0 };
    cur.miss = 0;
    cur.say = "";
    stageEl.innerHTML = "";
    promptEl.textContent = "";
    return new Promise((res) => {
      resolveQ = res;
      ALL[game].make(L, cur.tok);
    });
  }
  function runPuzzle({ game, diff, seen, prize }) {
    if (!closed) return Promise.resolve("quit");
    closed = false;
    completed = false;
    runStats = { q: 0, ft: 0 };
    S.seen = seen || S.seen;
    fxSize();
    const boss = Array.isArray(game);
    const solo = typeof game === "string" && /^s?riddle/.test(game), one = solo || game === "maze";
    const plan = one ? [3] : boss ? game.map((_, i) => {
      const pl = PLAN[diff] || PLAN.easy;
      return pl[i % pl.length];
    }) : PLAN[diff] || PLAN.easy;
    total = plan.length;
    if (!boss) game = variant(game, diff);
    else game = game.map((g) => variant(g, diff));
    cur.last = null;
    renderPips(0);
    root.hidden = false;
    sfx.creak();
    duckMusic(true);
    return new Promise(async (resolve) => {
      resolveAll = resolve;
      try {
        for (let i = 0; i < plan.length; i++) {
          const myTok = cur.tok + 1;
          await ask(game, i, plan[i]);
          if (closed) return;
          if (cur.tok < myTok) return;
          await sleep4(50);
        }
        let line2 = solo ? "You found a secret!" : "Well done!", art = '<div class="gem">' + STAR + "</div>", done = false;
        if (prize) {
          const parts2 = ITEMS[prize.key], got = Math.min(prize.got, parts2.length - 1);
          done = got === parts2.length - 1;
          line2 = done ? "You made the " + prize.item + "!" : "You found the " + parts2[got].name + "!";
          art = '<div class="build' + (done ? " done" : "") + '">' + itemSVG(prize.key, got, document.body.classList.contains("sunny") ? "#d9a9c4" : "#8d7cb8") + "</div>";
          if (!done) art += '<div class="sub">' + (got + 1) + " of " + parts2.length + " for the " + prize.item + "</div>";
        }
        stageEl.innerHTML = '<div class="reward">' + art + "<div>" + line2 + "</div></div>";
        promptEl.textContent = "Hooray!";
        sfx.fanfare();
        burst3(innerWidth / 2, innerHeight * 0.45, done ? 80 : 40, 1.1);
        say(line2, { cancel: false });
        await sleep4(900);
        sfx.chime();
        await sleep4(done ? 1900 : 1300);
        close("done");
      } catch (e) {
        console.error(e);
        close("quit");
      }
    });
  }
  function close(result) {
    if (closed) return;
    if (completed) result = "done";
    closed = true;
    cur.tok++;
    resolveQ = null;
    root.hidden = true;
    stageEl.innerHTML = "";
    duckMusic(false);
    const r = resolveAll;
    resolveAll = null;
    if (r) r(result);
  }
  $2("puzX").onclick = () => {
    sfx.pop();
    close("quit");
  };
  $2("puzSay").onclick = () => {
    sfx.pop();
    if (cur.say) say(cur.say);
  };

  // ../js/reactions.js
  var TAP = {
    banner: [0, 6, 22, 46, "flyers", "flap"],
    window: [0, 16, 32, 66, "flyers", "flap"],
    sconce: [-6, -8, 16, 26, "flare", "flame"],
    cat: [2, 20, 32, 42, "face", "meow"],
    shelf: [0, 30, 34, 66, "notes", "pages"],
    candelabra: [0, 46, 24, 50, "flare", "flame"],
    armor: [0, 46, 20, 50, "face", "clank"],
    door: [0, 40, 30, 58, "puff", "knock"],
    lamp: [-4, 42, 15, 60, "flare", "flame"],
    bigshelf: [0, 24, 66, 80, "notes", "pages"],
    globe: [6, 68, 32, 36, "ring", "spin"],
    fireplace: [6, 74, 52, 34, "flare", "flame"],
    desk: [0, -30, 44, 28, "notes", "pages"],
    shelfdoor: [0, 56, 28, 52, "notes", "pages"],
    portraits: [0, 0, 134, 46, "face", "giggle"],
    chandelier: [0, -10, 70, 34, "flare", "chime"],
    tapestry: [0, 0, 42, 64, "ring", "chime"],
    mirror: [0, 0, 36, 64, "sparkle", "chime"],
    lantern: [0, -4, 16, 22, "flare", "flame"],
    flags: [0, 28, 60, 40, "flyers", "flap"],
    cannon: [-16, 76, 56, 28, "puff", "boom"],
    vane: [2, 30, 36, 30, "ring", "spin"],
    nest: [2, 12, 40, 44, "hearts", "hoot"],
    gapsign: [0, 64, 14, 30, "ring", "knock"],
    pendulum: [-24, 154, 48, 90, "ring", "tick"],
    clockface: [-34, -34, 68, 68, "notes", "bell"],
    bellrope: [-4, 96, 22, 78, "notes", "bell"],
    gearbox: [0, 72, 44, 36, "ring", "clank"],
    gearwall: [-30, -30, 60, 60, "ring", "clank"],
    liftdoor: [0, 56, 24, 52, "puff", "clank"],
    torch: [-4, -6, 12, 24, "flare", "flame"],
    cell: [0, 0, 46, 76, "face", "clank"],
    potions: [0, 0, 44, 66, "bubbles", "bubble"],
    skullcandles: [2, 4, 32, 50, "flare", "rattle"],
    dmap: [0, 0, 44, 38, "sparkle", "pages"],
    well: [10, 72, 46, 36, "bubbles", "echo"],
    chimney: [0, 36, 48, 70, "puff", "boom"],
    weathercat: [4, 40, 28, 40, "hearts", "meow"],
    moondial: [6, 58, 32, 40, "sparkle", "chime"],
    telescope: [2, 58, 44, 40, "sparkle", "chime"],
    batchoir: [4, 36, 58, 30, "notes", "squeak"],
    sunrise: [-4, 40, 34, 40, "hearts", "chime"]
  };
  var SOUND = {
    flap: () => {
      sfx.noise(0, 0.08, 0.06, 900);
      sfx.noise(0.12, 0.08, 0.06, 1100);
      sfx.noise(0.24, 0.08, 0.05, 1300);
      sfx.squeak();
    },
    flame: () => sfx.noise(0, 0.4, 0.05, 1400),
    meow: () => sfx.slide([[0, 620], [0.35, 880], [1, 480]], 0.5, 0.11),
    pages: () => {
      sfx.noise(0, 0.1, 0.07, 3e3);
      sfx.noise(0.14, 0.14, 0.06, 2400);
    },
    clank: () => sfx.mon("knight"),
    knock: () => {
      sfx.noise(0, 0.07, 0.22, 350);
      sfx.noise(0.18, 0.07, 0.22, 350);
    },
    giggle: () => [0, 1, 2, 3].forEach((i) => sfx.slide([[0, 600 + i * 90], [1, 820 + i * 90]], 0.09, 0.08, i * 0.11)),
    chime: () => sfx.sparkle(),
    spin: () => sfx.slide([[0, 300], [1, 900]], 0.5, 0.08),
    boom: () => sfx.noise(0, 0.35, 0.2, 220),
    hoot: () => sfx.mon("owl"),
    tick: () => [0, 0.3, 0.6].forEach((t) => sfx.noise(t, 0.04, 0.18, 2600)),
    bell: () => sfx.chime(),
    bubble: () => [0, 1, 2, 3, 4].forEach((i) => sfx.slide([[0, 300 + i * 80], [1, 700 + i * 80]], 0.1, 0.08, i * 0.09)),
    rattle: () => sfx.mon("skeleton"),
    echo: () => [0, 0.28, 0.56].forEach((t, i) => sfx.slide([[0, 520], [1, 330]], 0.25, 0.1 - i * 0.03, t)),
    squeak: () => {
      sfx.squeak();
      setTimeout(() => sfx.squeak(), 200);
    }
  };
  function react(level, lx, ly) {
    for (let i = level.decor.length - 1; i >= 0; i--) {
      const d = level.decor[i], e = TAP[d.t];
      if (!e) continue;
      const x = d.x + e[0], y = d.y == null || d.t === "sunrise" ? e[1] : d.y + e[1], y0 = d.t === "window" && d.y != null ? d.y : y, h = d.t === "window" ? d.h || 70 : e[3];
      if (lx < x - 3 || lx > x + e[2] + 3 || ly < y0 - 3 || ly > y0 + h + 3) continue;
      try {
        SOUND[e[5]]();
      } catch (err) {
      }
      return { kind: e[4], d, x: x + e[2] / 2, y: y0 + h / 2, w: e[2], h, t: 0 };
    }
    return null;
  }
  var COL2 = ["#ff7fb0", "#ffd25a", "#b992ff", "#7fd0ff", "#ff9a5a"];
  function drawReactions(K2, list2, sun, hd) {
    const r = R(K2);
    list2.forEach((f) => {
      const t = ++f.t, p = t / 70, x = Math.round(f.x), y = Math.round(f.y), d = f.d;
      if (f.kind === "flyers") for (let i = 0; i < 3; i++) {
        const fx = x + (i - 1) * (6 + t * 0.7), fy = y - t * (0.5 + i * 0.12) + Math.sin(t / 5 + i) * 4, up2 = t >> 2 & 1, c = sun ? COL2[i] : "#6a3fb0";
        r(fx - 1, fy, 3, 3, sun ? "#6a3a6a" : "#3a2262");
        r(fx - 6, fy - (up2 ? 3 : 0), 5, 3, c);
        r(fx + 2, fy - (up2 ? 3 : 0), 5, 3, c);
        if (!sun) {
          r(fx - 1, fy + 1, 1, 1, "#ffe14a");
          r(fx + 1, fy + 1, 1, 1, "#ffe14a");
        }
      }
      else if (f.kind === "flare") {
        glow(K2, x, y - f.h / 4, 26 + Math.sin(t / 3) * 4, "rgba(255,170,60," + (0.45 * (1 - p)).toFixed(2) + ")");
        for (let i = 0; i < 6; i++) r(x + Math.sin(i * 2.2 + t / 9) * 9, y - f.h / 4 - (t + i * 11) % 36 * 0.8, 1, 2, "#ffd27a");
      } else if (f.kind === "puff") for (let i = 0; i < 5; i++) {
        K2.fillStyle = "rgba(" + (sun ? "255,255,255," : "200,190,230,") + (0.6 * (1 - p)).toFixed(2) + ")";
        K2.beginPath();
        K2.arc(x + (i - 2) * 6 + Math.sin(t / 8 + i) * 3, y - t * 0.6 - i % 2 * 6, 3 + p * 7, 0, 7);
        K2.fill();
      }
      else if (f.kind === "notes") for (let i = 0; i < 3; i++) {
        const nx = x + (i - 1) * 12 + Math.sin(t / 8 + i * 2) * 4, ny = y - (t * 0.8 + i * 9) % 46, c = sun ? COL2[i] : "#ffe9a8";
        r(nx, ny, 3, 3, c);
        r(nx + 2, ny - 7, 1, 8, c);
        r(nx + 3, ny - 7, 3, 2, c);
      }
      else if (f.kind === "bubbles") for (let i = 0; i < 6; i++) {
        K2.strokeStyle = sun ? "#2a80c8" : "#8fffb0";
        K2.lineWidth = 1;
        K2.beginPath();
        K2.arc(x + Math.sin(i * 3 + t / 10) * f.w / 3, y + 8 - (t + i * 12) % 50, 2 + i % 3, 0, 7);
        K2.stroke();
      }
      else if (f.kind === "hearts") for (let i = 0; i < 3; i++) {
        const hx = x + (i - 1) * 10, hy = y - 6 - (t * 0.7 + i * 8) % 36;
        hdHeart(K2, hx, hy + 1, "#ff7fb0");
      }
      else if (f.kind === "ring") for (let i = 0; i < 2; i++) {
        const q2 = (p * 2 + i * 0.5) % 1;
        K2.strokeStyle = "rgba(" + (sun ? "214,40,120," : "255,226,140,") + (0.8 * (1 - q2)).toFixed(2) + ")";
        K2.lineWidth = 1.5;
        K2.beginPath();
        K2.arc(x, y, 6 + q2 * Math.min(34, f.w), 0, 7);
        K2.stroke();
      }
      else if (f.kind === "sparkle") for (let i = 0; i < 6; i++) {
        const q2 = (t + i * 9) % 30 / 30, sx = x + Math.cos(i * 2.4) * f.w * 0.4, sy = y + Math.sin(i * 1.7) * f.h * 0.4, n = Math.round(Math.sin(q2 * Math.PI) * 3), c = sun ? "#c02a92" : "#fff3ff";
        r(sx - n, sy, n * 2 + 1, 1, c);
        r(sx, sy - n, 1, n * 2 + 1, c);
      }
      else if (f.kind === "face") {
        if (hd) {
          glow(K2, x, y, 16 + Math.sin(t / 4) * 3, "rgba(255,230,160," + (0.35 * (1 - p)).toFixed(2) + ")");
          for (let i = 0; i < 3; i++) {
            const hx = x + (i - 1) * 10, hy = y - 6 - (t * 0.7 + i * 8) % 36;
            hdHeart(K2, hx, hy + 1, "#ff7fb0");
          }
        } else face(r, d, t, sun);
      }
    });
    return list2.filter((f) => f.t < 70);
  }
  function face(r, d, t, sun) {
    const blink = t > 8 && t < 18 || t > 30 && t < 40, x = d.x;
    if (d.t === "cat") {
      if (sun) {
        if (blink) r(x + 20, 38, 2, 1, "#3a2a5a"), r(x + 20, 37, 2, 1, "#ffd9bd");
        r(x + 28, 24 - (t >> 3), 2, 2, "#e0366f");
        r(x + 31, 24 - (t >> 3), 2, 2, "#e0366f");
        r(x + 29, 26 - (t >> 3), 3, 1, "#e0366f");
      } else if (blink) {
        r(x + 14, 34, 2, 2, "#1a1a24");
        r(x + 20, 34, 2, 2, "#1a1a24");
        r(x + 14, 35, 2, 1, "#4a4a5a");
        r(x + 20, 35, 2, 1, "#4a4a5a");
      } else r(x + 17, 39, 2, 2, "#ff9ac0");
    } else if (d.t === "portraits") {
      const dx = Math.round(Math.sin(t / 8) * 2);
      [0, 1, 2].forEach((i) => {
        const px = x + i * 48, ey = d.y + (sun ? 18 : 14), a = px + 14, b = px + 21, skin = sun ? i === 2 ? "#b0733e" : "#ffd9bd" : "#d8c8b8";
        r(a - 2, ey, 7, 3, skin);
        r(b - 2, ey, 7, 3, skin);
        r(a + dx, ey, 3, 3, "#2a1a30");
        r(b + dx, ey, 3, 3, "#2a1a30");
      });
    } else if (d.t === "armor") {
      if (sun) for (let i = 0; i < 4; i++) r(x + 4 + i * 4, 44 - (t >> 2) - i % 2 * 4, 2, 2, COL2[i]);
      else if (!blink) {
        r(x + 8, 55, 2, 2, "#ffe14a");
        r(x + 12, 55, 2, 2, "#ffe14a");
      }
    } else if (d.t === "cell") {
      const up2 = Math.min(1, t / 14, (70 - t) / 14), ex = x + 16, ey = d.y + 40 - up2 * 10;
      if (sun) {
        r(ex + 2, ey, 3, 3, "#ff7fb0");
        r(ex + 9, ey, 3, 3, "#ff7fb0");
      } else if (!blink) {
        r(ex, ey, 3, 3, "#9ff06a");
        r(ex + 9, ey, 3, 3, "#9ff06a");
      }
    }
  }

  // ../js/game.js
  var rooms2 = () => sunny() ? SUNNY : LEVELS;
  var $3 = (id) => document.getElementById(id);
  var cv = $3("gameCv");
  var K = cv.getContext("2d");
  var well = $3("gameWell");
  var SPEED = 1.35;
  var HERO_TOP = 82;
  var REACH = 22;
  var FEET = 110;
  var slots = () => G.level.hotspots.length;
  var itemKey = () => (G.level.sunny ? "s" : "d") + G.level.id;
  var VW = W;
  var G = null;
  var loop = null;
  var bg = null;
  var scale = 1;
  var wired = false;
  var cb = {};
  function setup() {
    if (wired) return;
    wired = true;
    holdButton($3("bLeft"), "left");
    holdButton($3("bRight"), "right");
    $3("bAct").addEventListener("pointerdown", (e) => {
      e.preventDefault();
      act();
    });
    bindKeys(() => {
      if (G && !G.busy && !$3("game").hidden) act();
    });
    cv.addEventListener("pointerdown", onTap);
    $3("homeBtn").addEventListener("click", () => {
      sfx.pop();
      leave();
      cb.onHome && cb.onHome();
    });
    addEventListener("resize", fit);
    addEventListener("orientationchange", () => setTimeout(fit, 200));
    addEventListener("pagehide", persist);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) persist();
    });
    setInterval(() => {
      if (G && !G.busy) persist();
    }, 3e3);
    K.imageSmoothingEnabled = false;
  }
  function fireflySpots(L) {
    const total2 = L.platforms.reduce((n, p) => n + p.x2 - p.x1, 0), out = [];
    for (let i = 0; i < 5; i++) {
      let d = total2 * (i + 0.6) / 5.2;
      for (const p of L.platforms) {
        const len = p.x2 - p.x1;
        if (d <= len) {
          out.push({ i, p: p.id, x: Math.round(Math.max(p.x1 + 22, Math.min(p.x2 - 22, p.x1 + d))), y: p.y - 14 });
          break;
        }
        d -= len;
      }
    }
    return out;
  }
  var NUM = ["One", "Two", "Three", "Four", "Five"];
  var WINGS = ["#ff5aa0", "#f0a400", "#8a5ae0", "#2a90e0", "#ff7a3a"];
  function catchFireflies() {
    if (!G.ff.length || G.trav) return;
    G.ff.forEach((s) => {
      if (G.ls.ff[s.i] || s.p !== G.p || Math.abs(G.x - s.x) > 9) return;
      G.ls.ff[s.i] = 1;
      const n = Object.keys(G.ls.ff).length;
      sfx.ping(n * 2 + 2);
      G.pop = { x: s.x, y: s.y, t: 0 };
      save();
      const what = G.level.sunny ? "butterflies" : "fireflies";
      if (n === 5) {
        toast("You caught all five " + what + "! " + (G.level.sunny ? "They will flutter along with you." : "They will light your way."), 5e3);
        say("Five! You caught all the " + what + "!", { rate: 0.85 });
        G.cheer = 50;
      } else say(NUM[n - 1] + "!", { rate: 0.9, cancel: false });
    });
  }
  function drawFireflies() {
    if (!G.ff.length) return;
    const r = R(K), t = G.t, all = Object.keys(G.ls.ff).length === 5;
    const fly1 = (x, y, i) => {
      if (G.level.sunny && hdOn) {
        glow(K, x, y, 8, "rgba(255,255,255,0.45)");
        hdButterfly(K, x, y, WINGS[i], (t >> 3) + i & 1);
        return;
      }
      if (G.level.sunny) {
        const w = (t >> 3) + i & 1 ? 2 : 4, c = WINGS[i], px = Math.round(x), py = Math.round(y);
        glow(K, px, py, 8, "rgba(255,255,255,0.45)");
        r(px - w, py - 3, w, 4, c);
        r(px + 1, py - 3, w, 4, c);
        r(px - w + 1, py + 1, w - 1, 2, c);
        r(px + 1, py + 1, w - 1, 2, c);
        r(px, py - 3, 1, 6, "#4a2350");
        r(px - 1, py - 4, 1, 1, "#4a2350");
        r(px + 1, py - 4, 1, 1, "#4a2350");
        return;
      }
      const b = 0.6 + 0.4 * Math.sin(t / 9 + i * 2);
      if (hdOn) {
        glow(K, x, y, 5 + b * 2, "rgba(220,255,120," + (0.3 + b * 0.25).toFixed(2) + ")");
        K.fillStyle = "#f8ffc8";
        K.beginPath();
        K.arc(x, y, 0.8, 0, 7);
        K.fill();
        return;
      }
      glow(K, x, y, 6 + b * 2, "rgba(220,255,120," + (0.2 + b * 0.2).toFixed(2) + ")");
      r(Math.round(x) - 1, Math.round(y) - 1, 2, 2, "#f4ffb0");
      r(Math.round(x) - 2 - (t >> 2 & 1), Math.round(y) - 2, 1, 1, "#c8d8ff");
      r(Math.round(x) + 1 + (t >> 2 & 1), Math.round(y) - 2, 1, 1, "#c8d8ff");
    };
    G.ff.forEach((s) => {
      if (all) fly1(G.x + Math.cos(t / 40 + s.i * 1.26) * 17, G.y - 18 + Math.sin(t / 27 + s.i * 1.9) * 13, s.i);
      else if (!G.ls.ff[s.i]) fly1(s.x + Math.sin(t / 37 + s.i * 3) * 4, s.y + Math.sin(t / 23 + s.i) * 4, s.i);
    });
    if (G.pop && G.pop.t < 24) {
      const k = G.pop.t++;
      for (let i = 0; i < 6; i++) r(Math.round(G.pop.x + Math.cos(i) * k * 0.7), Math.round(G.pop.y + Math.sin(i) * k * 0.7 - k * 0.3), 1, 1, "#f4ffb0");
    }
  }
  function drawMazeGlow(camX, camY) {
    const L = G.level, r = R(K), sun = L.sunny;
    L.hotspots.forEach((h) => {
      if (h.games.indexOf("maze") < 0 || G.ls.hs[h.id]) return;
      const x = Math.round(h.cx - camX), y = Math.round(h.hit[1] + h.hit[3] / 2 - camY), rad = Math.max(h.hit[2], h.hit[3]) / 2;
      if (x < -40 || x > VW + 40 || y < -40 || y > H + 40) return;
      const beat = Math.sin(G.t / 12);
      glow(K, x, y, rad * 1.7 + beat * 5, sun ? "rgba(255,190,30," + (0.34 + beat * 0.08).toFixed(2) + ")" : "rgba(255,200,80," + (0.3 + beat * 0.08).toFixed(2) + ")");
      const q2 = G.t % 70 / 70;
      K.strokeStyle = "rgba(" + (sun ? "255,150,0," : "255,220,120,") + (0.8 * (1 - q2)).toFixed(2) + ")";
      K.lineWidth = 2;
      K.beginPath();
      K.arc(x, y, rad * (0.8 + q2 * 0.7), 0, 7);
      K.stroke();
      for (let i = 0; i < 6; i++) {
        const a = G.t / 40 + i * 1.05, sx = Math.round(x + Math.cos(a) * (rad + 6)), sy = Math.round(y + Math.sin(a) * (rad + 2)), n = (G.t >> 3) + i & 1 ? 2 : 1;
        r(sx - n, sy, n * 2 + 1, 1, "#fff6c8");
        r(sx, sy - n, 1, n * 2 + 1, "#fff6c8");
      }
    });
  }
  function drawGuide(camX, camY) {
    if (G.idle < 360 || G.busy || G.ended || G.trav) return;
    const g = nextGoal();
    if (!g) return;
    const L = G.level, h = g.kind === "hs" && L.hotspots.find((x) => x.id === g.id), gy = h ? h.hit[1] - 4 : plat(g.p).y - 52;
    const sx = g.x - camX, sy = gy - camY, bob = Math.sin(G.t / 12) * 2.5, r = R(K), c = L.sunny ? "#d6287a" : "#ffd25a", edge = L.sunny ? "#ffffff" : "#3a1a0a";
    const arrow = (x, y, ang) => {
      K.save();
      K.translate(x, y);
      K.rotate(ang);
      K.beginPath();
      K.moveTo(0, 7);
      K.lineTo(-7, -1);
      K.lineTo(-3, -1);
      K.lineTo(-3, -7);
      K.lineTo(3, -7);
      K.lineTo(3, -1);
      K.lineTo(7, -1);
      K.closePath();
      K.lineWidth = 2.5;
      K.strokeStyle = edge;
      K.stroke();
      K.fillStyle = c;
      K.fill();
      K.restore();
    };
    if (sx < 6) arrow(14 - bob, H / 2, Math.PI / 2);
    else if (sx > VW - 6) arrow(VW - 14 + bob, H / 2, -Math.PI / 2);
    else if (sy < 4) arrow(sx, 24 - bob, Math.PI);
    else if (sy > H - 6) arrow(sx, H - 34 + bob, 0);
    else arrow(sx, Math.max(24, sy - 8) + bob, 0);
  }
  function fit() {
    const bw = well.clientWidth || innerWidth, bh = well.clientHeight || innerHeight;
    scale = Math.max(1, Math.min(bh / H, bw / W));
    VW = Math.max(W, Math.min(G ? G.level.w : 512, Math.ceil(bw / scale)));
    if (cv.width !== VW * HI || cv.height !== H * HI) hiCanvas(cv, VW, H);
    cv.style.imageRendering = hdOn ? "auto" : "";
    cv.style.width = Math.round(VW * scale) + "px";
    cv.style.height = Math.round(H * scale) + "px";
    if (G) G.cam.x = Math.max(0, Math.min(G.level.w - VW, G.cam.x));
  }
  var plat = (id) => G.level.platforms.find((p) => p.id === id);
  var lh = () => G.level.h || H;
  var LEAD = 0.21;
  var BACK = 0.22;
  var FRONT = 0.78;
  var LOW = 122;
  var HIGH = 56;
  var TURN = 18;
  var clampX = (x) => Math.max(0, Math.min(G.level.w - VW, x));
  var clampY = (y) => Math.max(0, Math.min(lh() - H, y));
  var snap = (v) => Math.round(v * HI) / HI;
  function lookWay() {
    const T2 = G.trav;
    if (T2) return Math.sign(T2.to.x - T2.from.x) || G.face;
    if (G.moving) return G.dir;
    if (G.idle < 30) return G.face;
    if (G.ended) return G.face;
    const n = nextGoal();
    if (!n) return G.face;
    const r = route(G.p, n.p), x = r && r.length ? (r[0].dir > 0 ? r[0].link.a : r[0].link.b).x : n.x;
    return Math.abs(x - G.x) < 20 ? G.face : Math.sign(x - G.x);
  }
  function feetAt() {
    const T2 = G.trav;
    return !T2 || Math.abs(T2.ty - T2.fy) < 30 ? FEET : T2.ty > T2.fy ? 84 : 118;
  }
  function camSet() {
    G.face = G.dir;
    G.want = G.dir;
    G.wantT = 0;
    G.lead = G.face * LEAD;
    G.cam.x = clampX(G.x - VW / 2 + G.lead * VW);
    G.cam.y = clampY(G.y - FEET);
  }
  function camUpdate() {
    if (G.t % 4 === 0 || G.moving) {
      const way = lookWay();
      if (way !== G.want) {
        G.want = way;
        G.wantT = G.t;
      }
      if (G.t - G.wantT >= TURN) G.face = G.want;
    }
    G.lead += (G.face * LEAD - G.lead) * 0.035;
    const tx = clampX(G.x - VW / 2 + G.lead * VW);
    G.cam.x += (tx - G.cam.x) * 0.2;
    if (Math.abs(tx - G.cam.x) < 0.25) G.cam.x = tx;
    G.cam.x = clampX(Math.max(G.x - VW * FRONT, Math.min(G.x - VW * BACK, G.cam.x)));
    const ty = clampY(G.y - feetAt());
    G.cam.y += (ty - G.cam.y) * 0.12;
    if (Math.abs(ty - G.cam.y) < 0.25) G.cam.y = ty;
    G.cam.y = clampY(Math.max(G.y - LOW, Math.min(G.y - HIGH, G.cam.y)));
  }
  function startLevel(id, callbacks) {
    setup();
    cb = callbacks || {};
    let level = rooms2().find((l) => l.id === id);
    const ls = levelState(id), k = wk();
    applyFrames(level);
    bg = buildRoom(level);
    const list2 = rooms2(), i = list2.indexOf(level);
    preloadRooms(list2.slice(i, i + 2), true);
    preloadChars(["h_" + (k.hero || (level.sunny ? "ro" : "vp"))].concat(level.monster ? ["m_" + level.monster.type] : []));
    G = { level, ls, p: level.start.p, x: level.start.x, y: 0, dir: 1, moving: false, cam: { x: 0, y: 0 }, t: 0, goal: null, steps: [], trav: null, linkCool: 0, busy: false, cool: 0, cheer: 0, fly: [], hud: pieces(id), mon: { t: 0, state: ls.monster ? "gone" : "idle", x: level.monster ? level.monster.x : 0, d: level.monster && level.monster.dir === "left" ? 1 : -1, wait: 0 }, ended: false, vine: 0, idle: 0, pop: null, fx: [], ff: fireflySpots(level) };
    ls.ff = ls.ff || {};
    const sv = k.x != null && !ls.done && k.p && level.platforms.find((p) => p.id === k.p);
    if (sv) {
      G.p = k.p;
      G.x = Math.min(Math.max(k.x, plat(k.p).x1), plat(k.p).x2);
    }
    G.y = plat(G.p).y;
    fit();
    camSet();
    if (loop) loop.stop();
    loop = new Loop(update, render);
    loop.start();
    const fresh4 = !Object.keys(ls.hs).length && !ls.monster;
    if (fresh4 && !sv && !(ls.plays > 0)) showStory(level);
    updateAct();
  }
  function showStory(level) {
    const nm = kid().name, name = nm ? nm + ", " : "";
    $3("storyTitle").textContent = level.id + ". " + level.name;
    $3("storyTxt").textContent = level.story;
    $3("storyTip").textContent = (level.id === 1 ? "In a hurry? You can say hello to the " + (level.sunny ? "friend in this room" : "guardian") + " at the end for a quick pass, but you only get one star. " : "") + "Psst: one secret hides in every room. Look for a little twinkle!";
    $3("story").hidden = false;
    loop.paused = true;
    say((nm ? "Hello, " + nm + ". " : "") + level.story, { rate: 0.85 });
    $3("storyGo").onclick = () => {
      sfx.pop();
      $3("story").hidden = true;
      if (loop) {
        loop.paused = false;
        loop.last = 0;
      }
      toast(nm ? "Tap the glowing things, " + nm + "!" : "Tap the glowing things!", 4200);
    };
  }
  function stopLevel() {
    if (loop) loop.stop();
    loop = null;
    stopSay();
    persist();
    G = null;
  }
  function leave() {
    stopLevel();
  }
  function persist() {
    if (!G || G.trav) return;
    wk().x = Math.round(G.x);
    wk().p = G.p;
    save();
  }
  var stats = () => loop ? { maxFrame: loop.maxFrame, slow: loop.slow } : null;
  var debugState = () => G;
  var MON_NAME = { bat: "bat", worm: "bookworm", knight: "suit of armor", gargoyle: "gargoyle", owl: "cuckoo owl", skeleton: "skeleton", dracula: "Grandpa Dracula", flora: "butterfly", chirp: "bluebird", ladybug: "ladybug", swan: "swan", unicorn: "unicorn", twinkle: "gem sprite", sunbeam: "princess" };
  var FLYERS = ["bat", "gargoyle", "owl", "flora", "chirp", "twinkle"];
  var TALL = { worm: 17, knight: 20, gargoyle: 18, owl: 17, skeleton: 20, dracula: 24, ladybug: 20, swan: 20, unicorn: 22, sunbeam: 23 };
  var monY = (m) => TALL[m.type] && !(m.type === "gargoyle") ? plat(m.p).y - TALL[m.type] * 2 + 2 : m.y;
  var monsterActive = () => G.level.monster && G.mon.state === "idle";
  var allPieces = () => pieces(G.level.id) >= slots();
  var doorOpen = () => (allPieces() || G.ls.quick) && !monsterActive();
  function toast(t, ms) {
    const e = $3("toast");
    e.textContent = t;
    e.hidden = false;
    clearTimeout(toast.h);
    toast.h = setTimeout(() => {
      e.hidden = true;
    }, ms || 3200);
  }
  function bounds() {
    const p = plat(G.p);
    let lo = p.x1, hi = p.x2;
    return [lo, hi];
  }
  var usable = (lk) => !lk.locked;
  function route(from, to) {
    if (from === to) return [];
    const q2 = [[from, []]], seen = /* @__PURE__ */ new Set([from]);
    while (q2.length) {
      const [p, path] = q2.shift();
      for (const lk of G.level.links) {
        if (!usable(lk)) continue;
        let dir = 0, nx = null;
        if (lk.a.p === p) {
          dir = 1;
          nx = lk.b.p;
        } else if (lk.b.p === p) {
          dir = -1;
          nx = lk.a.p;
        } else continue;
        if (seen.has(nx)) continue;
        seen.add(nx);
        const np = path.concat([{ link: lk, dir }]);
        if (nx === to) return np;
        q2.push([nx, np]);
      }
    }
    return null;
  }
  function goalList() {
    const L = G.level, c = [];
    if (!G.ls.quick) L.hotspots.forEach((h) => {
      if (!G.ls.hs[h.id]) c.push({ kind: "hs", id: h.id, x: h.cx, p: h.p });
    });
    if (monsterActive() && (pieces(L.id) >= slots() || c.length === 0)) c.push({ kind: "monster", x: G.mon.x, p: L.monster.p });
    if (doorOpen()) c.push({ kind: "exit", x: L.exit.cx, p: L.exit.p });
    return c;
  }
  function cost(g) {
    const r = route(G.p, g.p);
    if (!r) return 1e9;
    return r.length * 1e3 + Math.abs(g.x - G.x);
  }
  function nextGoal() {
    const c = goalList().filter((g) => cost(g) < 1e9);
    c.sort((a, b) => cost(a) - cost(b));
    return c[0] || null;
  }
  function nearLink() {
    for (const lk of G.level.links) {
      if (lk.auto || !usable(lk)) continue;
      for (const [e, dir] of [[lk.a, 1], [lk.b, -1]]) if (e.p === G.p && Math.abs(G.x - e.x) <= 16) return { kind: "climb", link: lk, dir };
    }
    return null;
  }
  function eggOpen() {
    const e = G.level.egg;
    return e && !(wk().eggs || {})[G.level.id];
  }
  function nearGoal() {
    const L = G.level;
    for (const h of L.hotspots) if (!G.ls.hs[h.id] && h.p === G.p && Math.abs(G.x - h.cx) <= REACH) return { kind: "hs", id: h.id, x: h.cx, p: h.p };
    if (eggOpen() && L.egg.p === G.p && Math.abs(G.x - L.egg.cx) <= 16) return { kind: "egg", x: L.egg.cx, p: G.p };
    if (monsterActive() && L.monster.p === G.p && Math.abs(G.x - G.mon.x) <= 30) return { kind: "monster", x: G.mon.x, p: G.p };
    if (L.exit.p === G.p && Math.abs(G.x - L.exit.cx) <= 26) return { kind: "exit", x: L.exit.cx, p: G.p };
    return nearLink();
  }
  function updateAct() {
    const b = $3("bAct");
    const ready = G && !G.busy && !G.trav && !!nearGoal();
    b.classList.toggle("ready", ready);
  }
  function act() {
    if (!G || G.busy || G.ended || G.trav) return;
    const n = nearGoal(), g = nextGoal();
    if (n && !(n.kind === "climb" && g && g.p === G.p)) {
      if (n.kind === "climb") startTravel(n.link, n.dir);
      else trigger(n);
      return;
    }
    if (g) setGoal(g);
  }
  function setGoal(g) {
    const r = route(G.p, g.p);
    if (!r) return;
    G.goal = g;
    G.steps = r;
  }
  function onTap(e) {
    if (!G || G.busy || G.ended || G.trav) return;
    e.preventDefault();
    const rc = cv.getBoundingClientRect();
    const lx = (e.clientX - rc.left) / rc.width * VW + Math.round(G.cam.x), ly = (e.clientY - rc.top) / rc.height * H + Math.round(G.cam.y);
    const L = G.level, inR = ([x, y, w, h]) => lx >= x && lx <= x + w && ly >= y && ly <= y + h;
    for (const h of L.hotspots) if (!G.ls.hs[h.id] && inR(h.hit)) {
      setGoal({ kind: "hs", id: h.id, x: h.cx, p: h.p });
      return;
    }
    if (eggOpen() && inR(L.egg.hit)) {
      setGoal({ kind: "egg", x: L.egg.cx, p: L.egg.p });
      return;
    }
    if (monsterActive()) {
      const m = L.monster;
      if (inR([G.mon.x - 24, monY(m) - 12, 48, 52])) {
        setGoal({ kind: "monster", x: G.mon.x, p: m.p });
        return;
      }
    }
    if (inR(L.exit.hit)) {
      setGoal({ kind: "exit", x: L.exit.cx, p: L.exit.p });
      return;
    }
    for (const lk of L.links) {
      if (!usable(lk)) continue;
      const ax = lk.a.x, bx = lk.b.x, ay = plat(lk.a.p).y, by = plat(lk.b.p).y;
      if (lx >= Math.min(ax, bx) - 14 && lx <= Math.max(ax, bx) + 14 && ly >= Math.min(ay, by) - 20 && ly <= Math.max(ay, by) + 6 && lk.type !== "hop" && lk.type !== "ride") {
        const from = plat(lk.a.p) && G.p === lk.a.p ? 1 : G.p === lk.b.p ? -1 : 0;
        if (from) {
          G.goal = { kind: "climb", x: (from > 0 ? lk.a : lk.b).x, p: G.p };
          G.steps = [{ link: lk, dir: from }];
          return;
        }
      }
    }
    const fx = react(L, lx, ly);
    if (fx) {
      if (!G.fx.some((f) => f.d === fx.d)) G.fx.push(fx);
      return;
    }
    let best = null, bd = 1e9;
    for (const p of L.platforms) {
      const d = Math.abs(ly - p.y + 20);
      if (lx >= p.x1 - 10 && lx <= p.x2 + 10 && d < bd && d < 70) {
        bd = d;
        best = p;
      }
    }
    if (best) {
      const g = { kind: "walk", x: Math.max(best.x1, Math.min(best.x2, lx)), p: best.id };
      setGoal(g);
    }
  }
  function startTravel(lk, dir) {
    if (G.trav) return;
    if (G.steps.length && G.steps[0].link === lk) G.steps.shift();
    else {
      G.goal = null;
      G.steps = [];
    }
    if (G.goal && !G.steps.length && G.goal.kind === "climb") G.goal = null;
    const from = dir > 0 ? lk.a : lk.b, to = dir > 0 ? lk.b : lk.a, fy = plat(from.p).y, ty = plat(to.p).y;
    const dist = Math.hypot(to.x - from.x, ty - fy);
    const dur = lk.type === "hop" ? 26 : lk.type === "ride" ? 80 : lk.type === "well" ? 54 : Math.max(30, Math.round(dist / SPEED));
    G.trav = { lk, from, to, fy, ty, t: 0, dur, dir };
    G.moving = false;
    input.left = input.right = false;
    G.target = null;
    if (lk.type === "hop") sfx.whoosh();
    else if (lk.type === "ride") sfx.creak();
    else if (lk.type === "well") sfx.whoosh();
    G.dir = to.x >= from.x ? 1 : -1;
    if (to.x === from.x) G.dir = 1;
    updateAct();
  }
  function travelStep() {
    const T2 = G.trav;
    T2.t++;
    const p = Math.min(1, T2.t / T2.dur), e = T2.lk.type === "well" ? p * p : p * p * (3 - 2 * p);
    G.x = T2.from.x + (T2.to.x - T2.from.x) * (T2.lk.type === "ladder" || T2.lk.type === "vine" ? p : e);
    G.y = T2.fy + (T2.ty - T2.fy) * (T2.lk.type === "hop" ? p : e);
    if (T2.lk.type === "hop") G.y -= Math.sin(p * Math.PI) * 22;
    if ((T2.lk.type === "ladder" || T2.lk.type === "vine" || T2.lk.type === "stairs") && T2.t % 12 === 0) sfx.step();
    if (p >= 1) {
      const to = T2.to, pl2 = plat(to.p), end = G.trav;
      G.trav = null;
      G.p = to.p;
      G.y = pl2.y;
      if (T2.lk.auto) {
        const inward = (pl2.x1 + pl2.x2) / 2 > to.x ? 1 : -1;
        G.x = to.x + inward * 16;
        G.dir = inward;
        G.linkCool = 45;
      } else G.x = to.x;
      if (T2.lk.type === "hop") sfx.step();
      if (end.exit) finishExit();
      persist();
    }
  }
  function gameFor(h) {
    const g = h.games;
    return g[(G.ls.plays || 0) % g.length];
  }
  async function trigger(g) {
    if (G.busy) return;
    const L = G.level;
    if (g.kind === "exit") return tryExit();
    if (g.kind === "walk" || g.kind === "climb") return;
    if (g.kind === "egg" && !eggOpen()) return;
    const m = L.monster;
    const game = g.kind === "egg" ? (L.sunny ? "sriddle" : "riddle") + L.id : g.kind === "monster" ? m.games[(G.ls.plays || 0) % m.games.length] : gameFor(L.hotspots.find((h) => h.id === g.id));
    sfx.sparkle();
    if (g.kind === "monster") {
      if (L.sunny) sfx.mon(m.type);
      else sfx.squeak();
    }
    const egg = g.kind === "egg";
    G.busy = true;
    loop.paused = true;
    G.goal = null;
    G.steps = [];
    input.left = input.right = false;
    $3("toast").hidden = true;
    const prize = g.kind === "hs" ? { key: itemKey(), got: pieces(L.id), item: L.item } : null;
    const res = await runPuzzle({ game, diff: kid().diff, seen: kid().seen, prize });
    G.busy = false;
    loop.paused = false;
    loop.last = 0;
    if (!G || G.ended) return;
    if (res === "done" && g.kind === "egg") {
      foundEgg();
      return;
    }
    if (res === "done") {
      const st = getRunStats();
      G.ls.q = (G.ls.q || 0) + st.q;
      G.ls.ft = (G.ls.ft || 0) + st.ft;
      award(g);
    } else {
      if (g.kind === "monster") {
        const side = G.x <= G.mon.x ? -1 : 1;
        G.x = Math.max(plat(G.p).x1, Math.min(plat(G.p).x2, G.mon.x + side * 34));
        G.cool = 90;
        G.mon.wait = 150;
        G.mon.d = -side;
      }
      updateAct();
      save();
    }
  }
  function foundEgg() {
    const L = G.level;
    wk().eggs = wk().eggs || {};
    wk().eggs[L.id] = 1;
    G.cheer = 90;
    sfx.piece();
    save();
    const n = Object.keys(wk().eggs).length, t = L.egg.clue + " (Secrets found: " + n + " of 7)";
    toast(t, 1e4);
    say(L.egg.clue + (n === 7 ? " You found every secret!" : ""), { rate: 0.85 });
    updateAct();
  }
  function award(g) {
    const L = G.level;
    G.cheer = 70;
    sfx.piece();
    if (g.kind === "hs") {
      G.ls.hs[g.id] = 1;
      const h = L.hotspots.find((x) => x.id === g.id);
      G.fly.push({ x0: h.glow[0] - G.cam.x, y0: h.glow[1] - G.cam.y, slot: pieces(L.id) - 1, t: 0 });
    } else {
      G.ls.monster = true;
      G.mon.state = "leaving";
      G.mon.t = 0;
      sfx.whoosh();
      if (pieces(L.id) < slots()) {
        G.ls.quick = true;
        setTimeout(() => {
          if (G && !G.ended && !G.busy) announceDoor();
        }, 1800);
      }
      if (G.hud >= slots() && pieces(L.id) >= slots()) setTimeout(() => {
        if (G && !G.ended && !G.busy) announceDoor();
      }, 1800);
    }
    save();
    persist();
    updateAct();
  }
  function pieceLanded() {
    G.hud = Math.min(slots(), G.hud + 1);
    sfx.chime();
    if (G.hud === 2 && G.level.mid) {
      toast(G.level.mid, 6500);
      say(G.level.mid, { rate: 0.85 });
    }
    if (G.hud >= slots()) {
      if (monsterActive()) {
        const nm = MON_NAME[G.level.monster.type] || "guard";
        const t = "You made the " + G.level.item + "! Now say hello to the " + nm + ".";
        toast(t, 6e3);
        say(t, { rate: 0.8 });
      } else announceDoor();
    }
  }
  var OUT = { door: "Tap the door, or press the star button, to go inside.", glide: "Tap the glowing spot, or press the star button, to glide to the next place.", lift: "Tap the lift, or press the star button, to ride up.", vine: "The vine grew! Tap it, or press the star button, to climb.", sunending: "The festival is ready! Tap the glowing spot, or press the star button.", ending: "The sun is coming! Tap the glowing spot, or press the star button." };
  function announceDoor() {
    sfx.doorOpen();
    const L = G.level, kind = L.sunny && L.exit.kind === "ending" ? "sunending" : L.exit.kind;
    const t = (G.ls.monster && L.thanks ? L.thanks + " " : "") + (L.exit.kind === "door" ? "The door is open! " : "The way is open! ") + (OUT[kind] || OUT.door);
    toast(t, 7e3);
    say(t, { rate: 0.8 });
    if (G.level.exit.kind === "vine") G.vineGrow = true;
  }
  async function tryExit() {
    const L = G.level, ex = L.exit;
    if (!doorOpen()) {
      const nm = L.monster ? MON_NAME[L.monster.type] : "guard";
      const t = pieces(L.id) < slots() ? "The way is closed. Find the glowing things to make the " + L.item + ", or " + (L.sunny ? "say hello to the " : "play the ") + nm + " for a quick pass with one star." : "Say hello to the " + nm + " first.";
      toast(t, 4500);
      say(t, { rate: 0.8 });
      G.goal = null;
      G.steps = [];
      return;
    }
    G.goal = null;
    G.steps = [];
    input.left = input.right = false;
    const stars = () => {
      const q2 = G.ls.q || 0, r = q2 ? (G.ls.ft || 0) / q2 : 1;
      G.ls.stars = G.ls.quick && pieces(L.id) < slots() ? 1 : r >= 0.85 ? 3 : r >= 0.6 ? 2 : 1;
      G.ls.best = Math.max(G.ls.best || 0, G.ls.stars);
    };
    stars();
    if (ex.link) {
      const lk = L.links.find((l) => l.id === ex.link);
      lk.locked = false;
      G.ended = true;
      sfx.creak();
      startTravel(lk, 1);
      G.trav.exit = true;
      return;
    }
    G.ended = true;
    sfx.creak();
    if (ex.kind === "glide" || ex.kind === "lift") {
      G.exitAnim = { kind: ex.kind, t: 0 };
      sfx.whoosh();
    }
    setTimeout(finishExit, ex.kind === "glide" || ex.kind === "lift" ? 1300 : 700);
  }
  function finishExit() {
    if (!G || G.done) return;
    G.done = true;
    const L = G.level;
    setTimeout(() => {
      sfx.fanfare();
      G.ls.done = true;
      save();
      stopLevel();
      if (L.exit.kind === "ending" && cb.onEnding) cb.onEnding(L);
      else cb.onComplete && cb.onComplete(L);
    }, L.exit.link ? 500 : 0);
  }
  function update() {
    const L = G.level;
    G.t++;
    if (G.cool > 0) G.cool--;
    if (G.linkCool > 0) G.linkCool--;
    if (G.vineGrow || G.level.exit.link && doorOpen()) G.vine = Math.min(1, G.vine + 0.02);
    if (G.trav) {
      travelStep();
      camUpdate();
      fly();
      monUpdate();
      return;
    }
    if (G.exitAnim) G.exitAnim.t++;
    const p = plat(G.p), [lo, hi] = bounds();
    let dx = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    if (dx) {
      G.goal = null;
      G.steps = [];
    } else if (G.goal && !G.ended) {
      let tx;
      if (G.steps.length) {
        const s = G.steps[0], end = s.dir > 0 ? s.link.a : s.link.b;
        tx = end.x;
        if (Math.abs(tx - G.x) <= SPEED) {
          G.x = tx;
          const st = G.steps[0];
          startTravel(st.link, st.dir);
          camUpdate();
          return;
        }
      } else {
        if (G.goal.kind === "monster" && monsterActive()) G.goal.x = G.mon.x;
        tx = Math.max(lo, Math.min(hi, G.goal.x));
        if (Math.abs(tx - G.x) <= SPEED) {
          G.x = tx;
          const g = G.goal;
          G.goal = null;
          if (g.kind !== "walk") trigger(g);
        }
      }
      if (G.goal && Math.abs(tx - G.x) > SPEED) dx = Math.sign(tx - G.x);
    }
    G.moving = dx !== 0;
    G.idle = G.moving ? 0 : G.idle + 1;
    catchFireflies();
    if (G.moving && G.t % 14 === 0) sfx.step();
    if (dx) {
      G.dir = dx;
      G.x += dx * SPEED;
    }
    G.x = Math.max(lo, Math.min(hi, G.x));
    if (!G.ended && G.linkCool === 0 && !G.busy && dx) {
      for (const lk of L.links) {
        if (!lk.auto || !usable(lk)) continue;
        for (const [e, dir] of [[lk.a, 1], [lk.b, -1]]) if (e.p === G.p && Math.abs(G.x - e.x) <= 1.2 && dx === (e.x <= (p.x1 + p.x2) / 2 ? -1 : 1)) {
          startTravel(lk, dir);
          return;
        }
      }
    }
    const m = L.monster;
    if (monsterActive() && m.p === G.p && G.cool === 0 && !G.busy && G.linkCool === 0 && !G.trav && !G.ended && Math.abs(G.x - G.mon.x) <= 14) trigger({ kind: "monster", x: G.mon.x, p: m.p });
    camUpdate();
    fly();
    monUpdate();
    if (G.cheer > 0) G.cheer--;
    if (G.t % 6 === 0) updateAct();
  }
  function fly() {
    G.fly.forEach((f) => {
      f.t++;
    });
    const landed = G.fly.filter((f) => f.t >= 40);
    G.fly = G.fly.filter((f) => f.t < 40);
    landed.forEach(pieceLanded);
  }
  function monUpdate() {
    const M = G.mon, m = G.level.monster;
    if (M.state === "leaving") {
      M.t++;
      if (M.t > 130) M.state = "gone";
      return;
    }
    if (M.state !== "idle" || !m.patrol || G.busy || G.ended) return;
    if (M.wait > 0) {
      M.wait--;
      return;
    }
    const flyer = FLYERS.includes(m.type), sp = flyer ? 0.4 : m.boss ? 0.22 : 0.27;
    M.x += M.d * sp;
    if (M.x <= m.patrol[0]) {
      M.x = m.patrol[0];
      M.d = 1;
      M.wait = 70;
    } else if (M.x >= m.patrol[1]) {
      M.x = m.patrol[1];
      M.d = -1;
      M.wait = 70;
    } else if (G.t % 150 === 0 && Math.random() < 0.35) M.wait = 45;
  }
  function drawMonster() {
    const m = G.level.monster;
    if (!m || G.mon.state === "gone") return;
    const t = G.t, flyer = FLYERS.includes(m.type) && m.type !== "owl", base = monY(m);
    let x = G.mon.x, y = base + (flyer ? Math.sin(t / 20) * 3 : Math.round(Math.sin(t / 30) * 0.6)), f = Math.floor(t / 10);
    const away = m.dir === "left" ? -1 : 1;
    if (G.mon.state === "leaving") {
      const p = G.mon.t / 130;
      f = Math.floor(t / 4);
      x = G.mon.x + away * p * (flyer ? 150 : 110);
      y = flyer ? base - p * 70 + Math.sin(t / 6) * 3 : base - Math.abs(Math.sin(p * 16)) * 10;
    } else {
      const pulse = (Math.sin(t / 54 * Math.PI * 2) + 1) / 2;
      glow(K, x, y + 8, 22 + pulse * 5, "rgba(255,224,138," + (0.1 + pulse * 0.16).toFixed(3) + ")");
    }
    const shades = (m.type === "dracula" || m.type === "sunbeam") && G.mon.state === "leaving";
    {
      const fl = plat(m.p).y, sw = flyer || m.type === "gargoyle" ? 9 : 14;
      K.fillStyle = "rgba(0,0,0,0.28)";
      K.beginPath();
      K.ellipse(x, fl + 2, sw, 2.5, 0, 0, 7);
      K.fill();
    }
    drawMon(K, m.type, x, y, f, { flip: G.mon.d < 0, shades });
    if (G.mon.state === "leaving" && G.mon.t < 70) {
      const r = R(K);
      const hy = y - 8 - G.mon.t % 30 / 3;
      r(x - 2, hy, 2, 2, "#ff9ac0");
      r(x, hy - 1, 2, 2, "#ff9ac0");
      r(x + 2, hy, 2, 2, "#ff9ac0");
      r(x - 1, hy + 2, 4, 1, "#ff9ac0");
    }
  }
  function drawHeroLayer() {
    let kind = "idle", fr = Math.floor(G.t / 40);
    const T2 = G.trav;
    if (G.cheer > 0) {
      kind = "cheer";
      fr = Math.floor(G.t / 9);
    } else if (T2) {
      const lt = T2.lk.type;
      if (lt === "ladder" || lt === "vine" || lt === "well" && T2.ty < T2.fy) {
        kind = "climb";
        fr = Math.floor(G.t / 8);
      } else if (lt === "stairs") {
        kind = "walk";
        fr = Math.floor(G.t / 7);
      } else if (lt === "hop" || lt === "well") {
        kind = "cheer";
        fr = Math.floor(G.t / 6);
      }
    } else if (G.moving) {
      kind = "walk";
      fr = Math.floor(G.t / 7);
    }
    const hero = wk().hero || (G.level.sunny ? "ro" : "vp");
    const top = G.y - (FEET - HERO_TOP) + (hero === "gh" ? Math.round(Math.sin(G.t / 18) * 2) - 1 : 0);
    const r = R(K);
    if (!T2 || T2.lk.type === "stairs") r(snap(G.x) - 8, snap(G.y), 16, 2, "rgba(0,0,0,0.3)");
    const ea = G.exitAnim;
    let ey = 0, ex = 0;
    if (ea) {
      ey = ea.kind === "lift" ? -ea.t * 1.4 : -Math.sin(Math.min(1, ea.t / 70) * Math.PI / 2) * 40;
      ex = ea.kind === "glide" ? ea.t * 1.6 : 0;
    }
    drawHero(K, snap(G.x + ex), snap(top + ey), hero, kind, fr, G.dir < 0);
  }
  function drawHud() {
    const r = R(K);
    const hw = 34, light = G.level.sunny;
    const small = 1;
    K.save();
    K.scale(small, small);
    r(4, 4, hw, 34, light ? "rgba(255,255,255,0.88)" : "rgba(8,4,16,0.7)");
    r(4, 4, hw, 1, "#c89a3a");
    r(4, 37, hw, 1, "#c89a3a");
    drawItem(K, itemKey(), G.hud, 6, 6, 30, light ? "#e6cfe0" : "#4a3d6e");
    if ((wk().eggs || {})[G.level.id]) {
      const ex = 4 + hw + 4;
      r(ex, 5, 12, 12, G.level.sunny ? "rgba(255,255,255,0.85)" : "rgba(8,4,16,0.65)");
      r(ex + 6, 7, 2, 8, "#ff9ac0");
      r(ex + 3, 10, 8, 2, "#ff9ac0");
      r(ex + 5, 9, 4, 4, "#ffd0e4");
    }
    if (G.ff.length) {
      const fx = 4, n = Object.keys(G.ls.ff).length;
      r(fx, 40, 39, 11, G.level.sunny ? "rgba(255,255,255,0.85)" : "rgba(8,4,16,0.65)");
      for (let i = 0; i < 5; i++) {
        if (i < n && !G.level.sunny) glow(K, fx + 6 + i * 7, 45, 4, "rgba(220,255,120,0.45)");
        r(fx + 5 + i * 7, 44, 3, 3, i < n ? G.level.sunny ? WINGS[i] : "#f4ffb0" : G.level.sunny ? "#e8c8da" : "#3a3054");
      }
    }
    K.restore();
    G.fly.forEach((f) => {
      const p = f.t / 40, e = p * p * (3 - 2 * p), tx = 21 * small, ty = 21 * small;
      const x = f.x0 + (tx - f.x0) * e, y = f.y0 + (ty - f.y0) * e - Math.sin(p * Math.PI) * 24;
      glow(K, x, y, 16, "rgba(255,226,140,0.45)");
      drawPart(K, itemKey(), f.slot, x, y, 30 + Math.sin(p * Math.PI) * 14);
    });
  }
  function render() {
    if (!G) return;
    const L = G.level, camX = snap(G.cam.x), camY = snap(G.cam.y);
    bg = buildRoom(L);
    const s = roomScale(bg, L), painted = !(bg instanceof HTMLCanvasElement);
    K.setTransform(HI, 0, 0, HI, 0, 0);
    K.imageSmoothingEnabled = painted;
    K.imageSmoothingQuality = "low";
    K.drawImage(bg, camX * s, camY * s, VW * s, H * s, 0, 0, VW, H);
    K.save();
    K.translate(-camX, -camY);
    const st = { t: G.t, egg: eggOpen(), doneHs: G.ls.hs, doorOpen: doorOpen(), unlocked: G.vine >= 1, vine: G.vine, hd: painted };
    drawDynamic(K, L, st);
    G.fx = drawReactions(K, G.fx, L.sunny, painted);
    drawMonster();
    drawHeroLayer();
    drawFireflies();
    K.restore();
    if (!L.sunny && (L.h === void 0 || L.h <= H)) fog(K, G.t, camX);
    if (!L.sunny) shade();
    K.imageSmoothingEnabled = false;
    drawMazeGlow(camX, camY);
    drawGuide(camX, camY);
    drawHud();
  }
  var vig = null;
  function shade() {
    const bw = Math.round(VW * HI), bh = Math.round(H * HI);
    if (!vig || vig.width !== bw || vig.height !== bh) {
      vig = document.createElement("canvas");
      vig.width = bw;
      vig.height = bh;
      const V = vig.getContext("2d"), g = V.createRadialGradient(bw / 2, bh * 0.6, bh * 0.45, bw / 2, bh * 0.6, Math.max(bw, bh) * 0.72);
      g.addColorStop(0, "rgba(6,3,14,0)");
      g.addColorStop(1, "rgba(6,3,14,0.55)");
      V.fillStyle = g;
      V.fillRect(0, 0, bw, bh);
    }
    K.save();
    K.setTransform(1, 0, 0, 1, 0, 0);
    K.drawImage(vig, 0, 0);
    K.restore();
  }

  // ../js/icons.js
  var P2 = {
    home: "M12 3L2 12h3v8h5v-5h4v5h5v-8h3z",
    play: "M7 4l13 8-13 8z",
    back: "M15 4L7 12l8 8z",
    next: "M4 10h9V5l8 7-8 7v-5H4z",
    replay: "M12 5V1L7 6l5 5V7a5 5 0 11-5 5H5a7 7 0 107-7z",
    lock: "M6 10V8a6 6 0 1112 0v2h1v11H5V10zm2 0h8V8a4 4 0 10-8 0z",
    gear: "M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 00.12-.61l-1.92-3.32a.488.488 0 00-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.484.484 0 00-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58a.49.49 0 00-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z",
    sound: "M3 9v6h4l5 4V5L7 9zM16.5 12A4.5 4.5 0 0014 8v8a4.5 4.5 0 002.5-4zM14 3.2v2.1a7 7 0 010 13.4v2.1a9 9 0 000-17.6z",
    note: "M12 3v10.55A4 4 0 1014 17V7h4V3z",
    voice: "M4 4h16a2 2 0 012 2v10a2 2 0 01-2 2H9l-5 4v-4a2 2 0 01-2-2V6a2 2 0 012-2zm4 6a1.5 1.5 0 100 3 1.5 1.5 0 000-3zm4 0a1.5 1.5 0 100 3 1.5 1.5 0 000-3zm4 0a1.5 1.5 0 100 3 1.5 1.5 0 000-3z",
    star: "M12 1l2.6 7.2L22 9l-5.8 4.7L18 21l-6-4.2L6 21l1.8-7.3L2 9l7.4-.8z",
    plus: "M10 4h4v6h6v4h-6v6h-4v-6H4v-4h6z",
    check: "M9 16.2L4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z",
    x: "M6.4 5l-1.4 1.4L10.6 12 5 17.6 6.4 19 12 13.4 17.6 19 19 17.6 13.4 12 19 6.4 17.6 5 12 10.6z",
    sun: "M12 7a5 5 0 100 10 5 5 0 000-10zM11 1h2v3h-2zM11 20h2v3h-2zM1 11h3v2H1zM20 11h3v2h-3zM4.2 5.6l1.4-1.4 2.1 2.1-1.4 1.4zM16.3 17.7l1.4-1.4 2.1 2.1-1.4 1.4zM4.2 18.4l2.1-2.1 1.4 1.4-2.1 2.1zM16.3 6.3l2.1-2.1 1.4 1.4-2.1 2.1z",
    moon: "M12 3a9 9 0 109 9 7 7 0 01-9-9z",
    bell: "M12 22a2.5 2.5 0 002.4-2h-4.8A2.5 2.5 0 0012 22zm6-6v-5a6 6 0 00-5-5.9V4a1 1 0 00-2 0v1.1A6 6 0 006 11v5l-2 2v1h16v-1z",
    pencil: "M3 17.25V21h3.75L17.8 9.94l-3.75-3.75zM20.7 7.04a1 1 0 000-1.41l-2.34-2.34a1 1 0 00-1.41 0l-1.83 1.83 3.75 3.75z",
    person: "M12 12a5 5 0 100-10 5 5 0 000 10zm0 2c-4 0-8 2-8 5v3h16v-3c0-3-4-5-8-5z"
  };
  var ic = (n) => '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="' + P2[n] + '"/></svg>';
  function paintIcons(root3 = document) {
    root3.querySelectorAll("[data-ic]").forEach((e) => {
      e.innerHTML = ic(e.dataset.ic) + (e.dataset.label ? '<span class="lbl">' + e.dataset.label + "</span>" : "");
    });
  }

  // ../js/version.js
  var VERSION = "73c87ac9c4";

  // ../js/update.js
  var legacy = /\/legacy\//.test(location.pathname);
  var root2 = location.pathname.replace(/legacy\/[^/]*$/, "").replace(/[^/]*$/, "");
  var TRY_KEY = "lmm-update-try";
  var busy = false;
  var banner = null;
  var q = (id) => document.getElementById(id);
  var safe = () => q("game") && q("name") && q("game").hidden && q("name").hidden && !document.hidden;
  function tried(v) {
    try {
      const t = JSON.parse(sessionStorage.getItem(TRY_KEY) || "null");
      return t && t.v === v && Date.now() - t.t < 5 * 60 * 1e3;
    } catch (e) {
      return false;
    }
  }
  function mark(v) {
    try {
      sessionStorage.setItem(TRY_KEY, JSON.stringify({ v, t: Date.now() }));
    } catch (e) {
    }
  }
  function say4(text) {
    if (!banner) {
      banner = document.createElement("div");
      banner.setAttribute("style", "position:fixed;left:50%;top:12px;transform:translateX(-50%);-webkit-transform:translateX(-50%);z-index:9999;background:#2b2448;color:#ffe38a;border:3px solid #e0a93a;border-radius:16px;padding:10px 18px;font:700 18px/1.2 Fredoka,sans-serif;box-shadow:0 4px 0 #14102a");
      document.body.appendChild(banner);
    }
    banner.textContent = text;
  }
  async function refresh(info) {
    const list2 = (legacy ? info.legacyFiles : info.files) || [];
    say4("Getting the newest version...");
    await Promise.all(list2.map((f) => fetch(root2 + f + "?v=" + info.v, { cache: "reload" }).catch(() => null)));
    await Promise.all(list2.map((f) => fetch(root2 + f, { cache: "reload" }).catch(() => null)));
    try {
      const regs = await navigator.serviceWorker.getRegistrations();
      await Promise.all(regs.map((r) => r.update().catch(() => null)));
    } catch (e) {
    }
    mark(info.v);
    location.reload();
  }
  async function checkForUpdate() {
    if (busy || navigator.onLine === false) return;
    busy = true;
    try {
      const r = await fetch(root2 + "version.json?t=" + Date.now(), { cache: "no-store" });
      if (!r.ok) return;
      const info = await r.json();
      if (!info || !info.v || info.v === VERSION || tried(info.v)) return;
      if (!safe()) return;
      await refresh(info);
    } catch (e) {
    } finally {
      busy = false;
    }
  }
  function watchForUpdates() {
    checkForUpdate();
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) checkForUpdate();
    });
    addEventListener("online", checkForUpdate);
    addEventListener("pageshow", (e) => {
      if (e.persisted) checkForUpdate();
    });
    setInterval(checkForUpdate, 3 * 60 * 1e3);
  }

  // ../js/main.js
  setNameSource(() => kid().name);
  setTimeout(saveForOffline, 15e3);
  warmSfx(["chime", "pop", "oops", "fanfare", "piece", "sparkle", "creak", "doorOpen", "whoosh"]);
  var $4 = (id) => document.getElementById(id);
  var rooms3 = () => sunny() ? SUNNY : LEVELS;
  var heroes = () => sunny() ? SUN_HEROES : HEROES;
  var myHero = () => wk().hero || heroes()[0];
  function paintWorld() {
    document.body.classList.toggle("sunny", sunny());
    document.querySelector(".titleui h1").textContent = sunny() ? "Sparkle Magic Kingdom" : "Little Monster Manor";
    document.querySelector(".mission").textContent = sunny() ? "Princess Sunbeam lost her crown! Follow the petals, solve puzzles and find it before the Flower Festival." : "Grandpa Dracula lost his sunglasses! Explore the manor, solve puzzles and find them before sunrise.";
    hall = null;
    [["titleDark", !sunny()], ["titleSunny", sunny()]].forEach(([id, on]) => {
      $4(id).classList.toggle("on", on);
      $4(id).setAttribute("aria-checked", on);
    });
  }
  var screens = ["title", "who", "settings", "name", "select", "game"];
  var current = "";
  var timer = 0;
  prefs.sound = data.sound !== false;
  prefs.music = data.music !== false;
  prefs.voice = data.voice === true;
  var TRACKS_OK = ["lullaby", "waltz", "calm", "sunshine"];
  if (!TRACKS_OK.includes(data.track)) data.track = "waltz";
  prefs.world = data.world === "sunny" ? "sunny" : "dark";
  prefs.track = prefs.world === "sunny" ? "sunshine" : data.track;
  paintIcons();
  S.seen = kid().seen;
  var qs = new URLSearchParams(location.search);
  if (["easy", "medium", "hard", "expert"].includes(qs.get("d"))) {
    kid().diff = qs.get("d");
    save();
  }
  function show(name) {
    current = name;
    clearInterval(timer);
    screens.forEach((s) => {
      $4(s).hidden = s !== name;
    });
    if (name === "title") {
      fitTitle();
      drawTitle(0);
      let f = 0;
      timer = setInterval(() => drawTitle(++f), 450);
    }
    if (name === "select") {
      fitSelect();
      drawSelect(0);
      let f = 0;
      timer = setInterval(() => drawSelect(++f), 450);
    }
    if (name === "select") {
      buildSelBtns();
      picked = Math.max(0, heroes().indexOf(myHero()));
      drawSelect(0);
    }
    if (name === "who") buildWho();
    if (name === "settings") paintSettings();
    if (name === "title") offerResume();
  }
  var asked = {};
  var askKey = () => data.cur + ":" + (sunny() ? "sunny" : "dark");
  var inProgress = () => {
    const k = wk();
    return (k.lvl || 1) > 1 || Object.keys(k.levels || {}).some((id) => {
      const l = k.levels[id];
      return l.done || l.monster || Object.keys(l.hs || {}).length;
    });
  };
  var lastRoom = () => rooms3()[rooms3().length - 1];
  var finished = () => {
    const l = (wk().levels || {})[lastRoom().id];
    return !!(l && l.done);
  };
  function resumeCard(confirming) {
    const world2 = sunny() ? "Sunny Kingdom" : "Dark Manor", k = wk(), room = rooms3().find((l) => l.id === (k.lvl || 1)) || rooms3()[0], end = finished(), nm = kid().name ? ", " + kid().name : "";
    $4("resume").dataset.step = confirming ? "confirm" : "ask";
    $4("resumeTitle").textContent = confirming ? "Start over?" : end ? "You finished the game" + nm + "!" : "Welcome back" + nm + "!";
    $4("resumeTxt").textContent = confirming ? "This clears the rooms and stars in the " + world2 + "." : end ? "Start a new game from the first room, or play the last room again?" : "You were in the " + room.name + ". Keep playing, or start a new game?";
    $4("resumeNew").querySelector(".lbl").textContent = confirming ? "Start over" : "New game";
    $4("resumeGo").querySelector(".lbl").textContent = confirming ? "Keep my game" : end ? "Last room" : "Resume";
  }
  function openResume(confirming) {
    asked[askKey()] = true;
    resumeCard(confirming);
    $4("resume").hidden = false;
    say($4("resumeTitle").textContent + " " + $4("resumeTxt").textContent, { rate: 0.85 });
  }
  function offerResume() {
    if (!asked[askKey()] && inProgress()) openResume(false);
  }
  $4("resumeGo").onclick = () => {
    sfx.pop();
    stopSay();
    $4("resume").hidden = true;
    if (finished()) {
      if ($4("resume").dataset.step === "confirm") return;
      resetLevel(lastRoom().id);
      wk().lvl = lastRoom().id;
      save();
    }
    startPlay();
  };
  $4("resumeLater").onclick = () => {
    sfx.pop();
    stopSay();
    $4("resume").hidden = true;
  };
  $4("resumeNew").onclick = () => {
    sfx.pop();
    if ($4("resume").dataset.step !== "confirm") {
      openResume(true);
      return;
    }
    newGame();
  };
  function newGame() {
    const k = wk();
    k.levels = {};
    k.eggs = {};
    k.lvl = 1;
    k.x = null;
    k.p = null;
    k.golden = false;
    save();
    $4("resume").hidden = true;
    startPlay();
  }
  var nameNext = "title";
  function openName(next) {
    nameNext = next;
    $4("nameIn").value = kid().name || "";
    show("name");
    $4("nameIn").focus();
    say("What is your name?", { rate: 0.85 });
  }
  function finishName() {
    const v = $4("nameIn").value.trim().replace(/\s+/g, " ");
    if (!v) {
      const e = $4("nameIn");
      e.classList.remove("shake");
      void e.offsetWidth;
      e.classList.add("shake");
      sfx.oops();
      e.focus();
      return;
    }
    $4("nameIn").blur();
    kid().name = v.charAt(0).toUpperCase() + v.slice(1);
    save();
    sfx.chime();
    say("Nice to meet you, " + kid().name + "!", { rate: 0.85 });
    if (nameNext === "play") {
      if (wk().hero) play();
      else show("select");
    } else show(nameNext);
  }
  $4("nameGo").onclick = finishName;
  $4("nameIn").addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      finishName();
    }
  });
  $4("nameBack").onclick = () => {
    sfx.pop();
    $4("nameIn").blur();
    show(kid().name ? nameNext === "settings" ? "settings" : "title" : "title");
  };
  function portrait(cv2, heroes2) {
    const K2 = hiCanvas(cv2, heroes2.length > 1 ? 66 : 30, 40);
    heroes2.forEach((t, i) => drawChibi(K2, 6 + i * 32, 16, t));
    cv2.style.imageRendering = hdOn ? "auto" : "";
    if (cv2.id === "whoCv") centerArt(cv2);
  }
  function centerArt(cv2) {
    try {
      const w = cv2.width, h = cv2.height, d = cv2.getContext("2d").getImageData(0, 0, w, h).data;
      let x0 = w, y0 = h, x1 = -1, y1 = -1;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 40) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
      if (x1 < 0) return;
      const dx = 0.5 - (x0 + x1 + 1) / 2 / w, dy = 0.5 - (y0 + y1 + 1) / 2 / h;
      cv2.style.transform = "translate(" + (dx * 100).toFixed(1) + "%," + (dy * 100).toFixed(1) + "%)";
    } catch (e) {
    }
  }
  function paintTitleIcons() {
    const icons = sunny() ? ["lu", "so"] : ["wi", "co"];
    portrait($4("whoCv"), [myHero()]);
    portrait($4("heroIc"), icons);
    onCharsReady(["h_" + myHero(), ...icons.map((h) => "h_" + h)], () => {
      portrait($4("whoCv"), [myHero()]);
      portrait($4("heroIc"), sunny() ? ["lu", "so"] : ["wi", "co"]);
    });
  }
  function buildWho() {
    const box2 = $4("whoCards");
    box2.innerHTML = "";
    data.kids.forEach((k, i) => {
      const b = document.createElement("button");
      b.className = "pcard" + (i === data.cur ? " on" : "");
      b.setAttribute("aria-label", "Player " + (i + 1));
      const c = document.createElement("canvas");
      portrait(c, [sunny() ? k.sunny && k.sunny.hero || "ro" : k.hero || "vp"]);
      const n = document.createElement("span");
      n.className = "num";
      n.textContent = k.name || String(i + 1);
      b.append(c, n);
      b.onclick = () => {
        sfx.pop();
        switchKid(i);
        S.seen = kid().seen;
        paintTitleIcons();
        show(wk().hero ? "title" : "select");
      };
      box2.appendChild(b);
    });
    if (data.kids.length < MAX_KIDS) {
      const b = document.createElement("button");
      b.className = "pcard";
      b.setAttribute("aria-label", "New player");
      b.innerHTML = ic("plus");
      b.onclick = () => {
        sfx.pop();
        addKid();
        S.seen = kid().seen;
        picked = 0;
        paintTitleIcons();
        show("select");
      };
      box2.appendChild(b);
    }
  }
  $4("whoBtn").onclick = () => {
    sfx.pop();
    show("who");
  };
  $4("whoBack").onclick = () => {
    sfx.pop();
    show("title");
  };
  function paintSettings() {
    document.querySelectorAll("#diffRow .diff").forEach((b) => b.classList.toggle("on", b.dataset.d === kid().diff));
    $4("nameLbl").textContent = kid().name || "Name";
    document.querySelectorAll("#trkSeg button").forEach((b) => {
      const on = b.dataset.t === prefs.track;
      b.classList.toggle("on", on);
      b.setAttribute("aria-checked", on);
    });
    $4("trkSeg").classList.toggle("sunlock", prefs.world === "sunny");
    $4("worldDark").classList.toggle("on", prefs.world !== "sunny");
    $4("worldSunny").classList.toggle("on", prefs.world === "sunny");
    $4("gfxSeg").hidden = !canHD;
    document.querySelectorAll("#gfxSeg button").forEach((b) => {
      const on = b.dataset.g === (hdOn ? "hd" : "classic");
      b.classList.toggle("on", on);
      b.setAttribute("aria-checked", on);
    });
    document.querySelectorAll("#settings .tog").forEach((b) => {
      const on = !!prefs[b.dataset.k];
      b.classList.toggle("on", on);
      b.setAttribute("aria-checked", on);
    });
  }
  document.querySelectorAll("#diffRow .diff").forEach((b) => b.onclick = () => {
    kid().diff = b.dataset.d;
    save();
    sfx.chime();
    say(b.getAttribute("aria-label"), { rate: 0.85 });
    paintSettings();
  });
  document.querySelectorAll("#settings .tog").forEach((b) => b.onclick = () => {
    const k = b.dataset.k;
    prefs[k] = !prefs[k];
    data[k] = prefs[k];
    save();
    if (k === "music") setMusic(prefs.music);
    if (prefs[k]) {
      if (k === "sound") sfx.chime();
      if (k === "voice") say("Hello, little one!");
    } else if (k === "voice") stopSay();
    paintSettings();
  });
  document.querySelectorAll("#trkSeg button").forEach((b) => b.onclick = () => {
    if (prefs.world === "sunny") {
      sfx.pop();
      return;
    }
    data.track = prefs.track = b.dataset.t;
    data.music = prefs.music = true;
    save();
    setMusic(true);
    setTrack(prefs.track);
    sfx.pop();
    paintSettings();
  });
  document.querySelectorAll("#gfxSeg button").forEach((b) => b.onclick = () => {
    const want = b.dataset.g;
    if (want === "hd" === hdOn) return;
    data.gfx = want;
    save();
    sfx.pop();
    location.hash = "settings";
    setTimeout(() => location.reload(), 150);
  });
  function chooseWorld(w) {
    data.world = prefs.world = w;
    prefs.track = w === "sunny" ? "sunshine" : data.track;
    save();
    setTrack(prefs.track);
    paintWorld();
    sfx.chime();
    say(w === "sunny" ? "Sunny Kingdom!" : "Dark Manor!", { rate: 0.85 });
    paintSettings();
  }
  $4("worldDark").onclick = () => chooseWorld("dark");
  $4("worldSunny").onclick = () => chooseWorld("sunny");
  [["titleDark", "dark"], ["titleSunny", "sunny"]].forEach(([id, w]) => {
    $4(id).onclick = () => {
      if (w === "sunny" === sunny()) {
        sfx.pop();
        return;
      }
      chooseWorld(w);
      show("title");
    };
  });
  $4("nameBtn").onclick = () => {
    sfx.pop();
    openName("settings");
  };
  $4("gearBtn").onclick = () => {
    sfx.pop();
    show("settings");
  };
  $4("sparkLink").addEventListener("click", () => sfx.pop());
  $4("setBack").onclick = () => {
    sfx.pop();
    show("title");
  };
  var tcv = $4("titleCv");
  var tK = tcv.getContext("2d");
  var hall = null;
  function fitTitle() {
    fitCanvas(tcv, $4("titleWell"));
  }
  function drawTitle(f) {
    if (f === 0) paintTitleIcons();
    hall = buildRoom(rooms3()[0]);
    if (tcv.width !== 256 * HI) hiCanvas(tcv, 256, 144);
    const r = R(tK), hs = roomScale(hall, rooms3()[0]);
    tK.imageSmoothingEnabled = !(hall instanceof HTMLCanvasElement);
    tK.imageSmoothingQuality = "high";
    tK.drawImage(hall, 0, 0, 256 * hs, 144 * hs, 0, 0, 256, 144);
    if (sunny()) {
      drawHero(tK, 60, 82, "cl", "idle", f, false);
      drawHero(tK, 128, 82, myHero() === "cl" ? "so" : myHero(), "idle", f, false);
      drawHero(tK, 196, 82, myHero() === "br" ? "sp" : "br", "idle", f, true);
      const wide = innerWidth / innerHeight > 1.65, bob = f % 2 * 2;
      drawMon(tK, "flora", wide ? 26 : 94, (wide ? 74 : 50) + bob, f, {});
      drawMon(tK, "chirp", wide ? 230 : 162, (wide ? 76 : 52) - bob, f, {});
      critters(tK, f * 26, 0, 256, 34, hdOn);
      return;
    }
    tK.fillStyle = "rgba(8,4,16,0.35)";
    tK.fillRect(0, 0, 256, 144);
    drawHero(tK, 60, 82, "gh", "idle", f, false);
    drawHero(tK, 128, 82, myHero() === "gh" ? "co" : myHero(), "idle", f, false);
    drawHero(tK, 196, 82, "wa", "idle", f, true);
    if (hdOn) drawMon(tK, "bat", 103, 70 + f % 2 * 2, f, {});
    else spr(tK, (rr) => bat(rr, 92, 68 + f % 2 * 2, f));
    fog(tK, f * 3, 0);
    const g = tK.createLinearGradient(0, 0, 0, 144);
    g.addColorStop(0, "rgba(8,4,16,0.0)");
    g.addColorStop(1, "rgba(8,4,16,0.35)");
    tK.fillStyle = g;
    tK.fillRect(0, 0, 256, 144);
  }
  function importName() {
    if (kid().name) return;
    try {
      const o = JSON.parse(localStorage.getItem("sparkle-candy-kingdom-v4") || "{}");
      const n = String(o.name || "").trim().slice(0, 12);
      if (n) {
        kid().name = n.charAt(0).toUpperCase() + n.slice(1);
        save();
      }
    } catch (e) {
    }
  }
  importName();
  function startPlay() {
    importName();
    if (!wk().hero) show("select");
    else if (!kid().name) openName("play");
    else play();
  }
  $4("playBtn").onclick = () => {
    sfx.pop();
    if (finished()) openResume(false);
    else startPlay();
  };
  $4("heroBtn").onclick = () => {
    sfx.pop();
    show("select");
  };
  var scv = $4("selCv");
  var sK = scv.getContext("2d");
  var picked = 0;
  function fitSelect() {
    const s = Math.max(1, Math.floor(Math.min($4("selWell").clientWidth / 256, $4("selWell").clientHeight / 64)));
    scv.style.width = 256 * s + "px";
    scv.style.height = 64 * s + "px";
    const b = $4("selBtns");
    b.style.width = 256 * s + "px";
    b.style.height = 64 * s + "px";
  }
  function buildSelBtns() {
    const b = $4("selBtns");
    b.innerHTML = "";
    heroes().forEach((t, i) => {
      const el4 = document.createElement("button");
      el4.setAttribute("aria-label", HERO_NAMES[t]);
      el4.onclick = () => {
        picked = i;
        sfx.hero(t);
        say(HERO_NAMES[t], { rate: 0.85 });
        drawSelect(0);
      };
      b.appendChild(el4);
    });
  }
  function drawSelect(f) {
    if (scv.width !== 256 * HI) hiCanvas(scv, 256, 64);
    const C3 = sK, r = R(C3);
    C3.imageSmoothingEnabled = hdOn;
    if (sunny()) {
      r(0, 0, 256, 64, "#fff1b8");
      for (let x = 6; x < 256; x += 24) r(x, 0, 10, 56, "#ffe89a");
      r(0, 56, 256, 8, "#ff9ac0");
    } else {
      r(0, 0, 256, 64, "#16122a");
      bricks(r, 256, 56, "#241e3e", "#2e2750", "#1c1834", "#302a54");
      r(0, 56, 256, 8, "#120f22");
    }
    heroes().forEach((t, i) => {
      const x = 14 + i * 41;
      if (i === picked) {
        C3.fillStyle = sunny() ? "rgba(255,255,255,0.75)" : "rgba(255,220,150,0.13)";
        C3.beginPath();
        C3.moveTo(x + 4, 0);
        C3.lineTo(x + 14, 0);
        C3.lineTo(x + 24, 56);
        C3.lineTo(x - 6, 56);
        C3.fill();
      }
      r(x - 4, 52, 26, 6, sunny() ? "#ffffff" : "#3d3466");
      r(x - 4, 52, 26, 1, sunny() ? "#ffd25a" : "#6a5f99");
      drawChibi(C3, x, 24, t, f, f % 2 ? { bob: 0 } : {});
    });
    $4("heroName").textContent = HERO_NAMES[heroes()[picked]];
    [...$4("selBtns").children].forEach((b, i) => b.classList.toggle("on", i === picked));
  }
  $4("selBack").onclick = () => {
    sfx.pop();
    paintTitleIcons();
    show("title");
  };
  $4("selGo").onclick = () => {
    sfx.pop();
    wk().hero = heroes()[picked];
    save();
    paintTitleIcons();
    importName();
    if (!kid().name) openName("play");
    else play();
  };
  var lvlId = 1;
  function play() {
    asked[askKey()] = true;
    lvlId = wk().lvl || 1;
    if (!rooms3().find((l) => l.id === lvlId)) lvlId = 1;
    show("game");
    clearInterval(timer);
    startLevel(lvlId, { onComplete, onEnding, onHome: () => show("title") });
  }
  var nextLevel = () => rooms3().find((l) => l.id === lvlId + 1);
  function onComplete(level) {
    const nx = nextLevel(), stars = levelState(level.id).stars || 1;
    $4("rating").innerHTML = [1, 2, 3].map((i) => '<span class="' + (i <= stars ? "on" : "") + '">' + ic("star") + "</span>").join("");
    [0, 1, 2].forEach((i) => {
      if (i < stars) setTimeout(() => sfx.ping(i * 3 + 4), 300 + i * 350);
    });
    $4("doneTxt").textContent = (kid().name ? "Congratulations, " + kid().name + "! " : "") + "You made the " + level.item + " and found the way on!" + (levelState(level.id).quick && stars === 1 ? " (Quick pass. Play again to find every piece and earn more stars.)" : "") + " Secrets found: " + Object.keys(wk().eggs || {}).length + " of 7." + (sunny() ? " Butterflies: " : " Fireflies: ") + Object.keys(levelState(level.id).ff || {}).length + " of 5." + (nx ? "" : " More rooms are coming soon.");
    $4("doneNext").classList.toggle("locked", !nx);
    $4("doneAgain").classList.remove("nudge");
    $4("done").hidden = false;
    say((kid().name ? "Congratulations, " + kid().name + "! " : "") + (stars === 3 ? "Three stars! " : stars === 2 ? "Two stars! " : "One star! ") + "You made the " + level.item + "! " + (nx ? "Tap the big arrow for the next room, or the round arrows to play again with new puzzles." : "The next room is not ready yet. Tap the round arrows to play again with new puzzles."), { rate: 0.8 });
  }
  $4("doneAgain").onclick = () => {
    sfx.pop();
    $4("done").hidden = true;
    resetLevel(lvlId);
    play();
  };
  $4("doneNext").onclick = () => {
    const nx = nextLevel();
    sfx.pop();
    if (!nx) {
      say("The next room is not ready yet. Play this one again with new puzzles!", { rate: 0.8 });
      $4("doneAgain").classList.add("nudge");
      return;
    }
    $4("done").hidden = true;
    wk().lvl = nx.id;
    save();
    play();
  };
  var endRaf = 0;
  var endT = 0;
  var endOn = false;
  var endHops = {};
  var END_LINES = {
    vp: ["Squeak! I love my bat friends!", "Eek! We did it!"],
    wi: ["Hee hee hee! Abracadabra!", "Look, I can cackle!"],
    gh: ["Woooo! Boo! Just kidding!", "I can float right through walls!"],
    co: ["One! Two! Three! I love counting!", "Bleh! Hello, friend!"],
    fr: ["Zap! Hello, friend!", "Frankie is happy!"],
    wa: ["Poof! Magic time!", "Hocus pocus, we did it!"],
    bat: ["Flap flap! Squeak!", "Wheee! I can fly!"],
    worm: ["Wiggle wiggle! Boing!", "Hello from the bookshelf!"],
    knight: ["Clank clank! At your service!", "A brave knight says hooray!"],
    gargoyle: ["Rooar! I am a friendly rock!", "Hee hee, I can wiggle my wings!"],
    owl: ["Hoo hoo! Who is that? You!", "Hoo! What a good night!"],
    skeleton: ["Rattle rattle! I am so bony!", "I have a funny bone!"],
    dracula: ["Ha ha ha! My glasses look great!", "Thank you for finding my sunglasses!"],
    ro: ["My crown chime says hooray!", "Let us twirl!"],
    lu: ["Twinkle, twinkle! I can fly!", "A wish for you!"],
    cl: ["Boing, boing! Hee hee!", "I love carrots and hugs!"],
    so: ["Ta da! I play the trumpet!", "At the festival we go!"],
    br: ["Grr! That is my happy growl!", "Bear hugs for everyone!"],
    sp: ["Pop! A new leaf!", "I helped the flowers grow!"],
    flora: ["Flutter, flutter!", "The flowers smell so sweet!"],
    chirp: ["Tweet tweet! Story time!", "You are a great reader!"],
    ladybug: ["At your service!", "Cake for everyone!"],
    swan: ["Splish, splash!", "Come and dance by the pond!"],
    unicorn: ["Neigh! Follow me!", "Hop on for a rainbow ride!"],
    twinkle: ["Ting, ting!", "I am all sparkly today!"],
    sunbeam: ["You found it! My crown!", "Happy Flower Festival, my friend!"]
  };
  var FRIENDS = ["flora", "chirp", "ladybug", "swan", "unicorn", "twinkle"];
  var MANOR_MONS = ["bat", "worm", "knight", "gargoyle", "owl", "skeleton"];
  var MX = [24, 56, 88, 168, 200, 232];
  var up = (m) => m === "bat" || m === "gargoyle" || m === "flora" || m === "chirp" || m === "twinkle" ? -16 : 0;
  var endTap = (ev) => {
    if (!endOn) return;
    const cv2 = $4("endCv"), rc = cv2.getBoundingClientRect(), sc = Math.max(rc.width / 256, rc.height / 144);
    const ox = (rc.width - 256 * sc) / 2, oy = (rc.height - 144 * sc) / 2;
    const px = (ev.clientX - rc.left - ox) / sc, py = (ev.clientY - rc.top - oy) / sc;
    const star2 = sunny() ? "sunbeam" : "dracula", boxes = [[star2, "d", 108, sunny() ? 23 : 8, 40, 46], ...(sunny() ? FRIENDS : MANOR_MONS).map((m, i) => [m, "m" + i, MX[i] - 16, 30 + up(m), 32, 40]), ...heroes().map((h, i) => [h, "h" + i, 28 + i * 40 - 11, 70, 22, 32])];
    const hit = boxes.find((b) => px >= b[2] && px <= b[2] + b[4] && py >= b[3] && py <= b[3] + b[5]);
    if (!hit) return;
    const [id, key, bx, by, bw] = hit;
    endHops[key] = endT;
    if (heroes().includes(id)) sfx.hero(id);
    else sfx.mon(id);
    const n = endHops[key + "n"] = (endHops[key + "n"] || 0) + 1, lines = END_LINES[id], line2 = lines[(n - 1) % lines.length];
    const bub = $4("endBubble");
    bub.textContent = line2;
    const below = key === "d";
    bub.style.left = Math.max(rc.width * 0.22, Math.min(rc.width * 0.78, ox + (bx + bw / 2) * sc)) + "px";
    bub.style.top = oy + (below ? by + 50 : by) * sc + "px";
    bub.style.transform = below ? "translate(-50%,0)" : "";
    bub.classList.remove("show");
    void bub.offsetWidth;
    bub.classList.add("show");
    clearTimeout(endTap.h);
    endTap.h = setTimeout(() => bub.classList.remove("show"), 2600);
    say(line2, { rate: 0.85 });
  };
  $4("endCv").addEventListener("click", endTap);
  var hopOf = (key) => {
    const s = endHops[key];
    if (s == null) return 0;
    const d = endT - s;
    return d > 28 ? 0 : -Math.round(Math.abs(Math.sin(d / 28 * Math.PI * 2)) * 9);
  };
  function onEnding(level) {
    const stars = levelState(level.id).stars || 1;
    const cv2 = $4("endCv"), E2 = hiCanvas(cv2, 256, 144);
    $4("ending").hidden = false;
    $4("endText").classList.remove("show");
    $4("endHint").classList.remove("show");
    $4("endBubble").classList.remove("show");
    Object.keys(endHops).forEach((k) => delete endHops[k]);
    const found = Object.keys(wk().eggs || {}).length, all = found >= 7, nm = kid().name || "little one", S2 = sunny();
    if (all) wk().golden = true;
    save();
    delete asked[askKey()];
    $4("endTitle").textContent = S2 ? all ? "The Rainbow Ride!" : "The Flower Festival!" : all ? "The Secret Ending!" : "The sun is up!";
    $4("endSub").textContent = S2 ? all ? "You found every secret, " + nm + "! Starlight takes you on a rainbow ride over the whole kingdom." : "The princess wears her crown and everyone celebrates. Thank you, " + nm + "! (Secrets found: " + found + " of 7. Find them all for a rainbow ride.)" : all ? "You found every secret, " + nm + "! Grandpa Dracula gives you the Golden Sunglasses and names you Guardian of the Manor." : "Thank you for playing, " + nm + "! Grandpa Dracula has his sunglasses. (Secrets found: " + found + " of 7. Can you find them all?)";
    say(S2 ? all ? "You found every secret, " + nm + "! Starlight takes you on a rainbow ride!" : "Happy Flower Festival! The princess has her crown. Thank you, " + nm + "!" : all ? "You found every secret, " + nm + "! You are the Guardian of the Manor!" : "The sun is up! Thank you for playing, " + nm + ". Grandpa Dracula has his sunglasses!", { rate: 0.8 });
    let t = 0;
    endOn = true;
    sfx.fanfare();
    const r = R(E2), mons = S2 ? FRIENDS : MANOR_MONS;
    cancelAnimationFrame(endRaf);
    const festival = () => {
      const g = E2.createLinearGradient(0, 0, 0, 144);
      g.addColorStop(0, "#7ecbff");
      g.addColorStop(1, "#fff1d8");
      E2.fillStyle = g;
      E2.fillRect(0, 0, 256, 144);
      const p = Math.min(1, t / 240);
      ["#ff8aa0", "#ffb86a", "#ffe47a", "#9fe08a", "#8fd4ff"].forEach((c, i) => {
        E2.strokeStyle = c;
        E2.lineWidth = 4;
        E2.beginPath();
        E2.arc(128, 116, 112 - i * 4, Math.PI, Math.PI * (1 + p));
        E2.stroke();
      });
      E2.fillStyle = "#ffe14a";
      E2.beginPath();
      E2.arc(30, 26, 12, 0, 7);
      E2.fill();
      r(0, 100, 256, 44, "#8fdc7a");
      r(0, 100, 256, 2, "#c0f0a0");
      for (let x = 4; x < 256; x += 17) r(x, 106 + (x % 34 ? 8 : 0), 3, 3, ["#ff7fb0", "#ffd25a", "#b992ff", "#ffffff"][x % 4]);
      heroes().forEach((h, i) => drawHero(E2, 28 + i * 40, 74 + hopOf("h" + i), h, "cheer", Math.floor((t + i * 7) / 10), i > 2));
      mons.forEach((m, i) => drawMon(E2, m, MX[i], 31 + up(m) + hopOf("m" + i) + Math.round(Math.sin((t + i * 9) / 12) * 2), Math.floor(t / 10 + i), {}));
      drawMon(E2, "sunbeam", 128, 25 + hopOf("d") + Math.round(Math.sin(t / 14) * 2), Math.floor(t / 12), { shades: true });
      for (let i = 0; i < 14; i++) r((i * 53 + Math.sin(t / 40 + i) * 12 + 256) % 256, (i * 41 + t * (0.3 + i % 3 * 0.1)) % 144, 2, 2, ["#ff7fb0", "#ffffff", "#ffd25a"][i % 3]);
      if (all) {
        const rx = t * 0.7 % 320 - 30, ry = 30 + Math.sin(t / 20) * 8;
        drawMon(E2, "unicorn", rx, ry, Math.floor(t / 8), {});
        drawHero(E2, rx - 6, ry - 8 + Math.round(Math.sin(t / 20) * 1), myHero(), "cheer", Math.floor(t / 10), false);
      }
    };
    const tick = () => {
      if (t === 360) $4("endText").classList.add("show");
      if (t === 200) $4("endHint").classList.add("show");
    };
    const draw = () => {
      t++;
      endT = t;
      if (S2) {
        festival();
        tick();
        endRaf = requestAnimationFrame(draw);
        return;
      }
      const p = Math.min(1, t / 420);
      const g = E2.createLinearGradient(0, 0, 0, 144);
      const mix = (a, b) => a.map((v, i) => Math.round(v + (b[i] - v) * p));
      g.addColorStop(0, "rgb(" + mix([14, 12, 36], [90, 150, 220]).join(",") + ")");
      g.addColorStop(1, "rgb(" + mix([42, 36, 80], [255, 190, 120]).join(",") + ")");
      E2.fillStyle = g;
      E2.fillRect(0, 0, 256, 144);
      const sy = 112 - p * 62;
      glow(E2, 128, sy, 40, "rgba(255,220,140," + (0.2 + p * 0.2).toFixed(2) + ")");
      E2.fillStyle = "#ffd25a";
      E2.beginPath();
      E2.arc(128, sy, 16, 0, 7);
      E2.fill();
      for (let i = 0; i < 40; i++) r(i * 61 % 256, i * 37 % 80, 1, 1, "rgba(255,255,255," + (0.8 * (1 - p)).toFixed(2) + ")");
      r(0, 100, 256, 44, "#241a3c");
      r(0, 100, 256, 2, "#46345a");
      for (let x = 0; x < 256; x += 10) r(x, 106 + (x % 20 ? 4 : 0), 8, 3, "#2e2248");
      HEROES.forEach((h, i) => drawHero(E2, 28 + i * 40, 74 + hopOf("h" + i), h, "cheer", Math.floor((t + i * 7) / 10), i > 2));
      mons.forEach((m, i) => drawMon(E2, m, MX[i], 31 + up(m) + hopOf("m" + i) + Math.round(Math.sin((t + i * 9) / 12) * 2), Math.floor(t / 10 + i), {}));
      drawMon(E2, "dracula", 128, 16 + hopOf("d") + Math.round(Math.sin(t / 14) * 2), Math.floor(t / 12), { shades: true });
      if (all) {
        for (let i = 0; i < 26; i++) {
          const cx = (i * 47 + t * (1 + i % 3)) % 256, cy = (i * 31 + t * (1 + i % 2) * 1.5) % 144;
          r(cx, cy, 2, 2, ["#ffd25a", "#ff9ac0", "#7fe0ff", "#b992ff"][i % 4]);
        }
        glow(E2, 128, 30, 26 + Math.sin(t / 10) * 3, "rgba(255,210,90,0.35)");
        r(118, 26, 20, 4, "#ffd25a");
        r(120, 22, 16, 4, "#14101c");
        r(122, 23, 5, 2, "#ffd25a");
        r(129, 23, 5, 2, "#ffd25a");
      }
      tick();
      endRaf = requestAnimationFrame(draw);
    };
    draw();
    $4("endHome").onclick = () => {
      sfx.pop();
      cancelAnimationFrame(endRaf);
      endOn = false;
      $4("ending").hidden = true;
      show("title");
    };
    $4("endAgain").onclick = () => {
      sfx.pop();
      cancelAnimationFrame(endRaf);
      endOn = false;
      $4("ending").hidden = true;
      asked[askKey()] = true;
      show("title");
      openResume(true);
    };
  }
  $4("doneTitle").onclick = () => {
    sfx.pop();
    $4("done").hidden = true;
    show("title");
  };
  addEventListener("resize", () => {
    if (current === "title") fitTitle();
    if (current === "select") fitSelect();
  });
  paintWorld();
  buildSelBtns();
  if (hdOn) {
    preloadRooms([LEVELS[0], SUNNY[0]]);
    preloadChars([...HEROES, ...SUN_HEROES].map((h) => "h_" + h).concat(["bat", "flora", "chirp", "dracula", "sunbeam"].map((m) => "m_" + m)));
    setTimeout(saveHDForOffline, 25e3);
  }
  if (location.hash === "#settings") {
    history.replaceState(null, "", location.pathname);
    show("settings");
  } else show("title");
  window.__lmm = { stats, kid, data, go: (id) => {
    wk().lvl = id;
    if (!kid().name) kid().name = "Tester";
    if (!wk().hero) wk().hero = heroes()[0];
    save();
    play();
  }, state: debugState, ending: () => {
    kid().name = kid().name || "Tester";
    onEnding({ id: 7 });
  } };
  if ("serviceWorker" in navigator && location.protocol !== "file:") addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).then((r) => r.update()).catch(() => {
    });
  });
  if (location.protocol !== "file:") watchForUpdates();
})();
