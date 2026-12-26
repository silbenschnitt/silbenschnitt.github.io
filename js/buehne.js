/* Silbenschnitt – Bühne: Vorschau mit Zoom, Verschieben, Anfassen des Drucks und Animationen */
(function (root) {
  'use strict';
  var RED = matchMedia('(prefers-reduced-motion:reduce)');
  function ruhig() { return RED.matches; }
  function mk(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }
  function create(o) { // o: box, cv, grip, label, onMove(dx,dy,ende), onSize(cm,ende), onStart()
    var box = o.box, cv = o.cv, gv = o.grip, sc = null, z = 1, px = 0, py = 0, W = 0, H = 0, dpr = 1, last = null, job = 0, slow = 0, raf = 0, ptr = {}, act = null, hover = false, busy = false, again = false, fade = null, playing = null, fest = null, zeig = null, tief = null;
    function measure() { var b = box.getBoundingClientRect(); dpr = Math.min(2, window.devicePixelRatio || 1); W = Math.round(b.width * dpr); H = Math.round(b.height * dpr); if (W * H > 3.4e6) { var q = Math.sqrt(3.4e6 / W / H); dpr *= q; W = Math.round(W * q); H = Math.round(H * q); } if (cv.width !== W || cv.height !== H) { cv.width = gv.width = Math.max(1, W); cv.height = gv.height = Math.max(1, H); last = null; } return W > 20 && H > 20; }
    function view() { var f = sc.fit(W, H), B = f.base, k = f.k * z, w = W / k, h = H / k, cx = f.x + W / f.k / 2 + px, cy = f.y + H / f.k / 2 + py; if (z > 1.001 && B) { cx = w >= B.w ? B.x + B.w / 2 : Math.max(B.x + w / 2, Math.min(B.x + B.w - w / 2, cx)); cy = h >= B.h ? (B.fill ? B.y + B.h - h / 2 : B.y + B.h / 2) : Math.max(B.y + h / 2, Math.min(B.y + B.h - h / 2, cy)); px = cx - f.x - W / f.k / 2; py = cy - f.y - H / f.k / 2; } else px = py = 0; if (z <= 1.001) { cx = f.x + W / f.k / 2; cy = f.y + H / f.k / 2; } return { k: k, x: cx - w / 2, y: cy - h / 2 }; }
    function blit(v) { var x = cv.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H); if (last) { var q = v.k / last.v.k; x.imageSmoothingQuality = 'high'; x.drawImage(last.c, (last.v.x - v.x) * v.k, (last.v.y - v.y) * v.k, last.c.width * q / last.s, last.c.height * q / last.s); } grips(v); }
    function label() { o.label && o.label(Math.round(z * 100)); box.classList.toggle('gezoomt', z > 1.01); }
    /* vollständig zeichnen; fast = halbe Auflösung beim Ziehen */
    function render(opt) {
      opt = opt || {}; if (!sc || !measure()) return Promise.resolve(); if (busy) { again = opt; return Promise.resolve(); } var s = opt.fast ? 0.5 : 1, v = view(), c = mk(W * s, H * s), id = ++job, me = sc; busy = true;
      return Promise.resolve(me.paint(c, { k: v.k * s, x: v.x, y: v.y }, !!opt.fast)).then(function (t) {
        busy = false; if (me === sc) { var old = last; last = { c: c, v: v, s: s }; if (!playing) { if (opt.fade && old && !ruhig()) fadeIn(old); else blit(view()); } } if (again) { var n = again; again = false; return render(n).then(function () { return t; }); } return t;
      }, function (e) { busy = false; again = false; throw e; });
    }
    function fadeIn(old) { var t0 = performance.now(), snap = mk(W, H); snap.getContext('2d').drawImage(cv, 0, 0); cancelAnimationFrame(fade); (function run(now) { var t = Math.min(1, (now - t0) / 260); blit(view()); if (t < 1) { var x = cv.getContext('2d'); x.globalAlpha = 1 - t; x.drawImage(snap, 0, 0); x.globalAlpha = 1; fade = requestAnimationFrame(run); } })(t0); }
    function later(ms) { clearTimeout(slow); slow = setTimeout(function () { render(); }, ms); }
    function quick() { if (raf) return; raf = requestAnimationFrame(function () { raf = 0; if (sc && last && !playing) blit(view()); label(); }); }
    function zoomAt(f, X, Y) { if (!sc || !W) return; var v = view(), nz = Math.max(1, Math.min(o.maxZoom || 4, z * f)); if (nz === z) return; var wx = v.x + X / v.k, wy = v.y + Y / v.k, fk = sc.fit(W, H), k2 = fk.k * nz; px = wx - X / k2 + W / k2 / 2 - (fk.x + W / fk.k / 2); py = wy - Y / k2 + H / k2 / 2 - (fk.y + H / fk.k / 2); z = nz; quick(); later(140); }
    function reset(anim) { z = 1; px = py = 0; quick(); later(anim ? 60 : 0); }

    /* ---- Anfasser um den Druck ---- */
    function rectPx(v) { var r = sc && sc.rect && sc.rect(); if (!r) return null; return { x: (r.x - v.x) * v.k, y: (r.y - v.y) * v.k, w: r.w * v.k, h: r.h * v.k, cm: r.cm * v.k }; }
    function grips(v) {
      var x = gv.getContext('2d'), r = rectPx(v); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); if (!playing) [zeig, fest].forEach(function (q) { if (!q) return; x.lineWidth = 5 * dpr; x.strokeStyle = '#1b1a1f'; x.setLineDash([]); var a = (q[0] - v.x) * v.k, b = (q[1] - v.y) * v.k; x.strokeRect(a, b, q[2] * v.k, q[3] * v.k); x.lineWidth = 2.5 * dpr; x.strokeStyle = '#ffcf1a'; x.setLineDash(q === fest ? [] : [7 * dpr, 5 * dpr]); x.strokeRect(a, b, q[2] * v.k, q[3] * v.k); x.setLineDash([]); }); if (!r || playing || !(hover || act || (sc.hint && sc.hint()))) return; var on = hover || act, L = Math.min(26 * dpr, r.w * 0.3, r.h * 0.3), g = 5 * dpr; x.lineWidth = (on ? 3 : 2) * dpr; x.globalAlpha = on ? 1 : 0.75; x.lineCap = 'round'; x.lineJoin = 'round';
      [['#1b1a1f', 6], ['#ffcf1a', 0]].forEach(function (q) { x.strokeStyle = q[0]; x.lineWidth = ((on ? 3 : 2) + q[1] * 0.6) * dpr; x.beginPath(); [[r.x - g, r.y - g, 1, 1], [r.x + r.w + g, r.y - g, -1, 1], [r.x - g, r.y + r.h + g, 1, -1], [r.x + r.w + g, r.y + r.h + g, -1, -1]].forEach(function (c) { x.moveTo(c[0] + c[2] * L, c[1]); x.lineTo(c[0], c[1]); x.lineTo(c[0], c[1] + c[3] * L); }); x.stroke(); });
      if (sc.size) { x.globalAlpha = 1; x.beginPath(); x.arc(r.x + r.w + g, r.y + r.h + g, 9 * dpr, 0, 7); x.fillStyle = '#ffcf1a'; x.fill(); x.strokeStyle = '#1b1a1f'; x.lineWidth = 2.5 * dpr; x.stroke(); }
      if (act && act.t === 'move' && sc.guide) { x.setLineDash([6 * dpr, 6 * dpr]); x.lineWidth = 1.5 * dpr; x.strokeStyle = sc.guide() ? '#ffcf1a' : 'rgba(255,207,26,.45)'; x.beginPath(); x.moveTo(r.x + r.w / 2, 0); x.lineTo(r.x + r.w / 2, H); x.stroke(); }
    }
    function pos(e) { var b = box.getBoundingClientRect(); return [(e.clientX - b.left) * W / b.width, (e.clientY - b.top) * H / b.height]; }
    function hit(p) { if (!sc || !W) return ''; var r = rectPx(view()); if (!r) return ''; var g = 5 * dpr; if (sc.size && Math.hypot(p[0] - r.x - r.w - g, p[1] - r.y - r.h - g) < 22 * dpr) return 'size'; var m = 10 * dpr; return p[0] > r.x - m && p[0] < r.x + r.w + m && p[1] > r.y - m && p[1] < r.y + r.h + m ? 'move' : ''; }
    box.addEventListener('wheel', function (e) { if (!sc) return; e.preventDefault(); var p = pos(e), d = e.deltaY * (e.deltaMode === 1 ? 18 : e.deltaMode === 2 ? 300 : 1); zoomAt(Math.exp(-Math.max(-240, Math.min(240, d)) * (e.ctrlKey ? 0.011 : 0.0019)), p[0], p[1]); }, { passive: false });
    box.addEventListener('dblclick', function (e) { var p = pos(e); if (z > 1.3) reset(true); else zoomAt(2.6, p[0], p[1]); });
    box.addEventListener('touchstart', function (e) { if (e.touches.length > 1 || z > 1.01 || (sc && hit(pos(e.touches[0])))) e.preventDefault(); }, { passive: false });
    box.addEventListener('pointerdown', function (e) {
      if (!sc || e.button > 0) return; ptr[e.pointerId] = pos(e); var ids = Object.keys(ptr), p = pos(e); tief = ids.length === 1 ? { p: p, t: performance.now() } : null; try { box.setPointerCapture(e.pointerId); } catch (x) {}
      if (ids.length === 2) { var a = ptr[ids[0]], b = ptr[ids[1]]; if (act && act.moved) finish(); act = { t: 'pinch', d: Math.hypot(a[0] - b[0], a[1] - b[1]), m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] }; return; }
      var h = hit(p); if (h && (h !== 'move' || sc.move)) { act = { t: h, p: p, r: rectPx(view()) }; o.onStart && o.onStart(); quick(); } else if (z > 1.01) act = { t: 'pan', p: p };
    });
    box.addEventListener('pointermove', function (e) {
      var p = pos(e); if (!ptr[e.pointerId]) { var h0 = hit(p), hv = !!h0; var t0 = !h0 && e.pointerType === 'mouse' && o.onHover && sc && last && !playing ? o.onHover.apply(null, welt(p)) : null, n0 = t0 && t0.rahmen || null; box.style.cursor = h0 === 'size' ? 'nwse-resize' : h0 && sc.move ? 'grab' : t0 ? 'pointer' : z > 1.01 ? 'move' : ''; if (hv !== hover || String(n0) !== String(zeig)) { hover = hv; zeig = n0; quick(); } return; } ptr[e.pointerId] = p; if (!act) return;
      if (act.t === 'pinch') { var ids = Object.keys(ptr); if (ids.length < 2) return; var a = ptr[ids[0]], b = ptr[ids[1]], d = Math.hypot(a[0] - b[0], a[1] - b[1]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], v = view(); px -= (m[0] - act.m[0]) / v.k; py -= (m[1] - act.m[1]) / v.k; zoomAt(d / (act.d || 1), m[0], m[1]); quick(); act.d = d; act.m = m; return; }
      if (act.t === 'pan') { var v2 = view(); px -= (p[0] - act.p[0]) / v2.k; py -= (p[1] - act.p[1]) / v2.k; act.p = p; quick(); later(140); return; }
      if (!act.moved && tief && Math.hypot(p[0] - tief.p[0], p[1] - tief.p[1]) < 5 * dpr) return; if (act.t === 'move') { act.moved = true; box.style.cursor = 'grabbing'; o.onMove((p[0] - act.p[0]) / act.r.cm, (p[1] - act.p[1]) / act.r.cm, false); }
      if (act.t === 'size') { act.moved = true; o.onSize(Math.max(3, act.r.w / act.r.cm + 2 * (p[0] - act.p[0]) / act.r.cm), false); }
      if (act.moved) render({ fast: true });
    });
    function finish() { var a = act; act = null; if (a && a.moved) { if (a.t === 'move') o.onMove(0, 0, true); if (a.t === 'size') o.onSize(0, true); render(); } else quick(); }
    function welt(p) { var v = view(); return [v.x + p[0] / v.k, v.y + p[1] / v.k]; }
    function up(e) { delete ptr[e.pointerId]; var d = tief, p = pos(e); tief = null; if (e.type === 'pointerup' && d && o.onTap && last && !playing && !(act && act.moved) && !(act && act.t === 'pinch') && performance.now() - d.t < 500 && Math.hypot(p[0] - d.p[0], p[1] - d.p[1]) < 7 * dpr && (!act || act.t !== 'size')) { var q = welt(p), im = act && act.t === 'move'; if (!im) o.onTap(q[0], q[1], e.clientX, e.clientY); } if (act && act.t === 'pinch') { act = null; later(60); return; } finish(); }
    box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up); box.addEventListener('pointerleave', function (e) { if (!ptr[e.pointerId] && (hover || zeig)) { hover = false; zeig = null; quick(); } });
    box.addEventListener('keydown', function (e) { var k = e.key; if (k === '+' || k === '=') zoomAt(1.3, W / 2, H / 2); else if (k === '-') zoomAt(1 / 1.3, W / 2, H / 2); else if (k === '0') reset(true); else if (sc && sc.move && /^Arrow/.test(k)) { var s = e.shiftKey ? 2 : 0.5; o.onStart && o.onStart(); o.onMove(k === 'ArrowLeft' ? -s : k === 'ArrowRight' ? s : 0, k === 'ArrowUp' ? -s : k === 'ArrowDown' ? s : 0, false); o.onMove(0, 0, true); render(); } else return; e.preventDefault(); });

    /* ---- Namen fliegen an ihren Platz ---- */
    function reveal(D, st, back, dur, ueber) { // Motivansicht; gibt ein Versprechen zurück
      if (!sc || !measure()) return Promise.resolve(); if (playing) playing.stop = true; var me = { stop: false }; playing = me; var v = view(), base = mk(W, H), bx = base.getContext('2d'); back(bx, v); Motif.draw(bx, D, st, -v.x * v.k, -v.y * v.k, v.k, { ohneText: true });
      var P = D.paths, n = P.length, order = P.map(function (_, i) { return i; }), rille = D.variant === 'rille'; if (!rille) order.sort(function (a, b) { return P[b].cap - P[a].cap; }); var rank = []; order.forEach(function (i, r) { rank[i] = r / Math.max(1, n - 1); });
      var seed = P.map(function (_, i) { return Math.sin(i * 12.9898) * 43758.5453 % 1; }), cx = D.S.W / 2, cy = D.S.H / 2, T = dur || (rille ? 2100 : 1500), each = rille ? 0.16 : 0.42, tmp = mk(W, H), tx = tmp.getContext('2d'), x = cv.getContext('2d'); o.grip.getContext('2d').clearRect(0, 0, W, H); var deck = null; if (ueber) { deck = mk(W, H); ueber(deck.getContext('2d'), v); }
      return new Promise(function (ok) {
        var t0 = performance.now(); (function run(now) {
          var t = (now - t0) / T; if (me.stop || t >= 1 || cv.width !== W) { if (playing === me) playing = null; ok(!me.stop); return; }
          x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.drawImage(base, 0, 0); x.setTransform(v.k, 0, 0, v.k, -v.x * v.k, -v.y * v.k); x.lineJoin = 'round';
          for (var i = 0; i < n; i++) { var q = (t - rank[i] * (1 - each)) / each; if (q <= 0) continue; q = Math.min(1, q); var w = P[i], e = 1 - Math.pow(1 - q, 3), mx = (w.x0 + w.x1) / 2, my = (w.y0 + w.y1) / 2; x.save(); if (rille) { x.globalAlpha = e; } else { var dx = mx - cx, dy = my - cy, l = Math.hypot(dx, dy) || 1, far = (1 - e) * (260 + 200 * Math.abs(seed[i])), s = 0.55 + 0.45 * e; x.globalAlpha = Math.min(1, q * 2.2); x.translate(mx + dx / l * far, my + dy / l * far); x.rotate((1 - e) * seed[i] * 1.1); x.scale(s, s); x.translate(-mx, -my); } x.fillStyle = Motif.color(st, w); x.fill(w.path); x.restore(); }
          if (deck) { x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(deck, 0, 0); }
          requestAnimationFrame(run);
        })(t0);
      });
    }
    new ResizeObserver(function () { if (sc) { last = null; render(); } }).observe(box);
    return {
      show: function (s, opt) { var neu = !sc || sc.id !== s.id; sc = s; if (neu) { z = 1; px = py = 0; if (hover) hover = false; zeig = fest = null; } label(); return render(opt); },
      render: render, reset: reset, marke: function (q) { if (String(q) === String(fest)) return; fest = q; quick(); }, zoom: function (f) { zoomAt(f, W / 2, H / 2); }, reveal: reveal, stop: function () { if (playing) playing.stop = true; }, playing: function () { return !!playing; }, size: function () { return [W, H]; }
    };
  }
  /* ---- Warten: die Form wird ausgeschnitten ---- */
  function schneiden(cv, S) { // liefert stop()
    var d = Motif.offset(S, 0), p = document.createElementNS('http://www.w3.org/2000/svg', 'path'), on = true, L = 0; if (!d) return function () {}; p.setAttribute('d', d); try { L = p.getTotalLength(); } catch (e) { return function () {}; } var path = new Path2D(d), t0 = performance.now(), x = cv.getContext('2d');
    (function run(now) {
      if (!on) return; var b = cv.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1), W = Math.round(b.width * dpr), H = Math.round(b.height * dpr); if (W < 10) { requestAnimationFrame(run); return; } if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
      var k = Math.min(W * 0.8 / S.W, H * 0.8 / S.H), t = ruhig() ? 0.999 : ((now - t0) / 4200) % 1, e = t, at = p.getPointAtLength(L * e), nx = p.getPointAtLength(Math.min(L, L * e + 4)), a = Math.atan2(nx.y - at.y, nx.x - at.x); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); x.setTransform(k, 0, 0, k, (W - S.W * k) / 2, (H - S.H * k) / 2);
      x.lineJoin = x.lineCap = 'round'; x.strokeStyle = 'rgba(27,26,31,.28)'; x.lineWidth = 3; x.setLineDash([14, 14]); x.stroke(path); x.strokeStyle = '#1b1a1f'; x.lineWidth = 7; x.setLineDash([L * e, L]); x.stroke(path); x.setLineDash([]);
      if (!ruhig()) { var o = 0.28 + 0.22 * Math.sin(now / 70); x.translate(at.x, at.y); x.rotate(a); x.lineWidth = 9; x.strokeStyle = '#1b1a1f'; [1, -1].forEach(function (s) { x.save(); x.rotate(s * o); x.beginPath(); x.moveTo(46, 0); x.lineTo(-34, 0); x.stroke(); x.beginPath(); x.arc(-52, 0, 18, 0, 7); x.stroke(); x.restore(); }); requestAnimationFrame(run); }
    })(t0);
    return function () { on = false; };
  }
  root.Buehne = { create: create, schneiden: schneiden, ruhig: ruhig };
})(window);
