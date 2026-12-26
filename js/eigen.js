/* Silbenschnitt – eigenes Foto: freistellen, Umriss nachzeichnen, nachbearbeiten */
(function (root) {
  'use strict';
  function mk(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }
  function ctx(c) { return c.getContext('2d', { willReadFrequently: true }); }
  var worker = null;
  function netz(img, onStand) {
    return new Promise(function (ok, no) {
      try { if (!worker) worker = new Worker('js/freisteller.js?v=16', { type: 'module' }); } catch (e) { no(e); return; }
      var c = mk(320, 320), x = ctx(c); x.imageSmoothingQuality = 'high'; var h = mk(Math.min(img.width, 900), Math.min(img.height, 900)); h.getContext('2d').imageSmoothingQuality = 'high'; h.getContext('2d').drawImage(img, 0, 0, h.width, h.height); x.drawImage(h, 0, 0, 320, 320);
      var t = setTimeout(function () { worker.terminate(); worker = null; no(new Error('Zeit überschritten')); }, 90000);
      worker.onmessage = function (e) { if (e.data.stand) { onStand && onStand(e.data.stand); return; } clearTimeout(t); if (e.data.fehler) { worker.terminate(); worker = null; no(new Error(e.data.fehler)); } else ok(e.data.maske); };
      worker.onerror = function (e) { clearTimeout(t); worker.terminate(); worker = null; no(new Error(e.message || 'Freisteller startet nicht')); };
      var d = x.getImageData(0, 0, 320, 320).data; worker.postMessage({ px: d }, [d.buffer]);
    });
  }
  function box(a, W, H, r) { // schneller Mittelwertfilter
    var t = new Float32Array(W * H), o = new Float32Array(W * H), x, y, s, i, n; for (y = 0; y < H; y++) { s = 0; n = 0; for (x = 0; x < Math.min(r, W); x++) { s += a[y * W + x]; n++; } for (x = 0; x < W; x++) { if (x + r < W) { s += a[y * W + x + r]; n++; } if (x - r - 1 >= 0) { s -= a[y * W + x - r - 1]; n--; } t[y * W + x] = s / n; } }
    for (x = 0; x < W; x++) { s = 0; n = 0; for (y = 0; y < Math.min(r, H); y++) { s += t[y * W + x]; n++; } for (y = 0; y < H; y++) { i = y * W + x; if (y + r < H) { s += t[i + r * W]; n++; } if (y - r - 1 >= 0) { s -= t[i - (r + 1) * W]; n--; } o[i] = s / n; } } return o;
  }
  function mulA(a, b) { var o = new Float32Array(a.length); for (var i = 0; i < a.length; i++) o[i] = a[i] * b[i]; return o; }
  /* Maske an den Bildkanten ausrichten (geführter Filter) */
  function guided(I, p, W, H, r, eps) { var mI = box(I, W, H, r), mp = box(p, W, H, r), cI = box(mulA(I, I), W, H, r), cp = box(mulA(I, p), W, H, r), a = new Float32Array(W * H), b = new Float32Array(W * H), i; for (i = 0; i < a.length; i++) { a[i] = (cp[i] - mI[i] * mp[i]) / (cI[i] - mI[i] * mI[i] + eps); b[i] = mp[i] - a[i] * mI[i]; } a = box(a, W, H, r); b = box(b, W, H, r); for (i = 0; i < a.length; i++) a[i] = Math.max(0, Math.min(1, a[i] * I[i] + b[i])); return a; }

  var N = 720, E = null; // aktueller Entwurf
  function fromAlpha(d, n) { var a = 0, f = new Float32Array(n); for (var i = 0; i < n; i++) { f[i] = d[i * 4 + 3] / 255; if (d[i * 4 + 3] < 100) a++; } return a > n * 0.04 ? f : null; }
  /* Scherenschnitt oder Strichzeichnung auf einfarbigem Grund? Dann reicht die Farbe des Randes. */
  function fromPlain(d, W, H, force) {
    var n = W * H, i, x, y, rs = [], q = []; for (x = 0; x < W; x += 3) { q.push(x, (H - 1) * W + x); } for (y = 0; y < H; y += 3) { q.push(y * W, y * W + W - 1); } for (i = 0; i < 3; i++) rs.push(q.map(function (k) { return d[k * 4 + i]; }).sort(function (a, b) { return a - b; })[q.length >> 1]);
    function dist(k) { return Math.hypot(d[k * 4] - rs[0], d[k * 4 + 1] - rs[1], d[k * 4 + 2] - rs[2]); }
    var far = 0; q.forEach(function (k) { if (dist(k) > 34) far++; }); if (!force && far > q.length * 0.06) return null;
    var D = new Float32Array(n), mid = 0, on = 0; for (i = 0; i < n; i++) { D[i] = dist(i); if (D[i] > 40) { on++; if (D[i] < 190) mid++; } } if (!force && (mid > on * 0.28 || on < n * 0.01)) return null;
    // vom Rand her auffüllen, Inseln in der Farbe des Grundes gehören zur Form
    var out = new Uint8Array(n), st = q.filter(function (k) { return D[k] < 60; }); st.forEach(function (k) { out[k] = 1; }); while (st.length) { var k = st.pop(), kx = k % W; if (kx > 0 && !out[k - 1] && D[k - 1] < 60) { out[k - 1] = 1; st.push(k - 1); } if (kx < W - 1 && !out[k + 1] && D[k + 1] < 60) { out[k + 1] = 1; st.push(k + 1); } if (k >= W && !out[k - W] && D[k - W] < 60) { out[k - W] = 1; st.push(k - W); } if (k < n - W && !out[k + W] && D[k + W] < 60) { out[k + W] = 1; st.push(k + W); } }
    var f = new Float32Array(n), innen = new Float32Array(n); for (i = 0; i < n; i++) { f[i] = out[i] ? Math.min(0.49, D[i] / 120) : 1; innen[i] = !out[i] && D[i] < 60 ? 1 : 0; } return { f: f, innen: innen };
  }
  /* Foto übernehmen und sofort freistellen */
  function open(img, name, onStand) {
    var k = Math.min(1, N / Math.max(img.width, img.height)), W = Math.max(16, Math.round(img.width * k)), H = Math.max(16, Math.round(img.height * k)), c = mk(W, H), x = ctx(c); x.imageSmoothingQuality = 'high'; x.drawImage(img, 0, 0, W, H); var d = x.getImageData(0, 0, W, H).data, n = W * H, g = new Float32Array(n), i; for (i = 0; i < n; i++) g[i] = (0.3 * d[i * 4] + 0.59 * d[i * 4 + 1] + 0.11 * d[i * 4 + 2]) / 255;
    E = { img: img, small: c, W: W, H: H, g: g, d: d, name: name || 'Eigenes Bild', edit: new Int8Array(n), undo: [], T: 50, smooth: 18, holes: true, one: true, det: 0, art: '' };
    var a = fromAlpha(d, n); if (a) { E.f = a; E.art = 'alpha'; return Promise.resolve(shape()); }
    var p = fromPlain(d, W, H); if (p) { E.f = p.f; E.innen = p.innen; E.det = 60; E.art = 'zeichnung'; return Promise.resolve(shape()); }
    return netz(img, onStand).then(function (m) {
      var t = mk(320, 320), q = t.getContext('2d'), I = q.createImageData(320, 320); for (i = 0; i < m.length; i++) { I.data[i * 4 + 3] = m[i] * 255; } q.putImageData(I, 0, 0); var u = mk(W, H), ux = ctx(u); ux.imageSmoothingQuality = 'high'; ux.drawImage(t, 0, 0, W, H); var ud = ux.getImageData(0, 0, W, H).data, f = new Float32Array(n); for (i = 0; i < n; i++) f[i] = ud[i * 4 + 3] / 255;
      var r = Math.max(3, Math.round(Math.max(W, H) / 110)), z = guided(g, f, W, H, r, 0.0012); for (i = 0; i < n; i++) z[i] = Math.max(0, Math.min(1, (z[i] - 0.5) * 1.9 + 0.5)); E.f = z; E.det = 45; E.art = 'foto'; return shape();
    }, function (err) { console.warn('Freisteller:', err.message); var p2 = fromPlain(d, W, H, true); E.f = p2.f; E.art = 'ersatz'; return shape(); });
  }
  /* endgültiges Feld aus Freisteller, Pinsel und Reglern */
  function field() {
    var n = E.W * E.H, f = new Float32Array(n), T = E.T / 100, i; for (i = 0; i < n; i++) f[i] = E.edit[i] > 0 ? 1 : E.edit[i] < 0 ? 0 : Math.max(0, Math.min(1, E.f[i] + 0.5 - T));
    var r = Math.round(E.smooth / 100 * 9); if (r > 0) f = box(box(f, E.W, E.H, r), E.W, E.H, r); return f;
  }
  function contours() {
    var f = field(), L = Kontur.loops(f, E.W, E.H, 0.5), all = E.W * E.H; L = L.map(function (l) { return { l: l, a: Kontur.area(l) }; }).filter(function (q) { return Math.abs(q.a) > all * 0.0007; }); if (!L.length) return null;
    // Umlaufsinn: große Außenform bestimmt das Vorzeichen
    L.sort(function (a, b) { return Math.abs(b.a) - Math.abs(a.a); }); var s = L[0].a > 0 ? 1 : -1, out = L.filter(function (q) { return q.a * s > 0; }), ho = L.filter(function (q) { return q.a * s < 0; });
    if (E.one) out = out.slice(0, 1); else out = out.filter(function (q) { return Math.abs(q.a) > Math.abs(L[0].a) * 0.012; });
    function inside(p, l) { var c = false; for (var i = 0, j = l.length - 1; i < l.length; j = i++) if ((l[i][1] > p[1]) !== (l[j][1] > p[1]) && p[0] < (l[j][0] - l[i][0]) * (p[1] - l[i][1]) / (l[j][1] - l[i][1]) + l[i][0]) c = !c; return c; }
    ho = E.holes ? [] : ho.filter(function (h) { return out.some(function (o) { return inside(h.l[0], o.l); }); }); return { out: out.map(function (q) { return q.l; }), holes: ho.map(function (q) { return q.l; }) };
  }
  /* Innenzeichnung: dunkle Linien und Kanten des Fotos (Differenz zweier Weichzeichner) */
  function inner(f, o) {
    if (!E.det) return ''; var W = E.W, H = E.H, n = W * H, i, q = new Float32Array(n), s = Math.max(1, Math.round(Math.max(W, H) / 520)), lvl = E.det / 100, m = box(f, W, H, Math.round(Math.max(W, H) * 0.014));
    if (E.innen) { var iv = box(E.innen, W, H, 1); for (i = 0; i < n; i++) q[i] = E.edit[i] < 0 ? 0 : iv[i]; }
    else { var lo = 1, hi = 0, v = []; for (i = 0; i < n; i += 5) if (f[i] > 0.6) v.push(E.g[i]); v.sort(function (a, b) { return a - b; }); lo = v[(v.length * 0.02) | 0] || 0; hi = v[(v.length * 0.98) | 0] || 1; var G = new Float32Array(n); for (i = 0; i < n; i++) G[i] = Math.max(0, Math.min(1, (E.g[i] - lo) / (hi - lo || 1))); var a = box(box(G, W, H, s), W, H, s), b = box(box(G, W, H, s * 5), W, H, s * 5), cut = 0.16 - lvl * 0.125; for (i = 0; i < n; i++) q[i] = m[i] > 0.9 ? Math.max(0, Math.min(1, (b[i] - a[i] - cut) * 14 + 0.5)) : 0; }
    return Kontur.trace(q, W, H, Object.assign({ min: Math.max(12, n * (0.0004 - lvl * 0.0003)), smooth: 1.1, tol: 0.45, step: 1.4, corner: 4 }, o));
  }
  /* stößt das Motiv an mindestens einer Seite deutlich an den Bildrand? */
  function beschnitten() { if (!E) return false; var f = field(), W = E.W, H = E.H, n = [0, 0, 0, 0], i; for (i = 0; i < W; i++) { if (f[W + i] > 0.6) n[0]++; if (f[(H - 2) * W + i] > 0.6) n[1]++; } for (i = 0; i < H; i++) { if (f[i * W + 1] > 0.6) n[2]++; if (f[i * W + W - 2] > 0.6) n[3]++; } return n[0] > W * 0.12 || n[2] > H * 0.12 || n[3] > H * 0.12 || n[1] > W * 0.6; }
  function shape() {
    var c = contours(); if (!c) return null; var b = Kontur.bounds(c.out), k = 1000 / Math.max(b[2] - b[0], b[3] - b[1]), sm = 0.9 + E.smooth / 100 * 3.4, o = { smooth: sm, tol: 0.28, step: 1, corner: 7, angle: 1.05, scale: k, x: b[0], y: b[1] }, d = c.out.concat(c.holes).map(function (l) { return Kontur.curve(l, o); }).join('');
    var bb = inner(field(), { scale: k, x: b[0], y: b[1] });
    E.last = c; return { id: 'eigene', name: E.name, cat: 'eigene', w: (b[2] - b[0]) * k, h: (b[3] - b[1]) * k, out: [d], a: [], b: bb, l: [], eo: 1, fit: { x: b[0] / E.W, y: b[1] / E.H, w: (b[2] - b[0]) / E.W, h: (b[3] - b[1]) / E.H } };
  }

  /* ---- Nachbearbeiten: Pinsel auf dem Foto ---- */
  function editor(cv, onChange) {
    var mode = 1, size = 26, down = false, last = null, raf = 0, veil = mk(E.W, E.H), dirty = true;
    function refresh() { var f = field(), x = ctx(veil), I = x.createImageData(E.W, E.H); for (var i = 0; i < f.length; i++) { I.data[i * 4] = 236; I.data[i * 4 + 1] = 234; I.data[i * 4 + 2] = 241; I.data[i * 4 + 3] = (1 - Math.max(0, Math.min(1, (f[i] - 0.5) * 6 + 0.5))) * 218; } x.putImageData(I, 0, 0); E.last = contours(); dirty = false; }
    function paint(p) {
      raf = 0; var r = cv.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1), W = Math.round(r.width * dpr), H = Math.round(r.height * dpr); if (W < 4) return; if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } if (dirty) refresh(); var x = cv.getContext('2d'), k = Math.min(W / E.W, H / E.H), ox = (W - E.W * k) / 2, oy = (H - E.H * k) / 2; cv._map = { k: k / dpr, ox: ox / dpr, oy: oy / dpr };
      x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); x.setTransform(k, 0, 0, k, ox, oy); x.imageSmoothingQuality = 'high'; x.drawImage(E.img, 0, 0, E.W, E.H); x.drawImage(veil, 0, 0);
      if (E.last) { x.lineJoin = 'round'; E.last.out.concat(E.last.holes).forEach(function (l) { x.beginPath(); l.forEach(function (q, i) { i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]); }); x.closePath(); x.lineWidth = 6 * dpr / k; x.strokeStyle = '#1b1a1f'; x.stroke(); x.lineWidth = 2.8 * dpr / k; x.strokeStyle = '#ffcf1a'; x.stroke(); }); }
      if (last) { x.beginPath(); x.arc(last[0], last[1], size / 2, 0, 7); x.lineWidth = 2 * dpr / k; x.strokeStyle = mode > 0 ? '#17663b' : '#b3201a'; x.stroke(); }
    }
    function draw() { if (!raf) raf = requestAnimationFrame(paint); }
    function at(e) { var r = cv.getBoundingClientRect(), m = cv._map; return [(e.clientX - r.left - m.ox) / m.k, (e.clientY - r.top - m.oy) / m.k]; }
    function stroke(a, b) { var R = size / 2, n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / (R * 0.4))), x = ctx(veil); for (var i = 0; i <= n; i++) { var cx = a[0] + (b[0] - a[0]) * i / n, cy = a[1] + (b[1] - a[1]) * i / n, x0 = Math.max(0, Math.floor(cx - R)), x1 = Math.min(E.W - 1, Math.ceil(cx + R)), y0 = Math.max(0, Math.floor(cy - R)), y1 = Math.min(E.H - 1, Math.ceil(cy + R)); for (var y = y0; y <= y1; y++) for (var q = x0; q <= x1; q++) if ((q - cx) * (q - cx) + (y - cy) * (y - cy) <= R * R) E.edit[y * E.W + q] = mode; x.globalCompositeOperation = mode > 0 ? 'destination-out' : 'source-over'; x.fillStyle = 'rgba(236,234,241,.86)'; x.beginPath(); x.arc(cx, cy, R, 0, 7); x.fill(); } x.globalCompositeOperation = 'source-over'; }
    cv.onpointerdown = function (e) { e.preventDefault(); cv.setPointerCapture(e.pointerId); down = true; E.undo.push(E.edit.slice()); if (E.undo.length > 25) E.undo.shift(); last = at(e); stroke(last, last); draw(); };
    cv.onpointermove = function (e) { var p = at(e); if (down) stroke(last, p); last = p; draw(); };
    cv.onpointerup = cv.onpointercancel = function () { if (!down) return; down = false; dirty = true; draw(); onChange && onChange(); }; cv.onpointerleave = function () { if (!down) { last = null; draw(); } };
    draw();
    return { mode: function (m) { mode = m; draw(); }, size: function (s) { size = s; draw(); }, set: function (k, v) { E[k] = v; dirty = true; draw(); onChange && onChange(); }, undo: function () { if (E.undo.length) { E.edit = E.undo.pop(); dirty = true; draw(); onChange && onChange(); } }, reset: function () { E.undo.push(E.edit.slice()); E.edit = new Int8Array(E.W * E.H); dirty = true; draw(); onChange && onChange(); }, draw: draw, get: function (k) { return E[k]; } };
  }
  root.Eigen = { beschnitten: beschnitten, open: open, shape: shape, editor: editor, has: function () { return !!E; }, art: function () { return E && E.art; }, image: function () { return E && E.img; }, editorValue: function (k) { return E && E[k]; } };
})(window);
