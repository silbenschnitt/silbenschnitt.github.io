/* Silbenschnitt – eigenes Foto: freistellen, Umriss nachzeichnen, nachbearbeiten */
(function (root) {
  'use strict';
  function mk(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }
  function ctx(c) { return c.getContext('2d', { willReadFrequently: true }); }
  var worker = null, wahl = '';
  /* Große Netze brauchen Arbeitsspeicher. Ist ein Gerät dabei schon einmal ausgestiegen, bekommt es das kleine Netz. */
  function welches() { if (wahl) return wahl; var m = navigator.deviceMemory || 8, x = ''; try { x = localStorage.getItem('freisteller'); } catch (e) { /* egal */ } return (wahl = m < 3 || x === 'klein' || x === 'laeuft' ? 'klein' : 'gross'); }
  function merk(v) { try { if (v) localStorage.setItem('freisteller', v); else localStorage.removeItem('freisteller'); } catch (e) { /* egal */ } }
  function stufen(q, sx, sy, sw, sh, n) { // in Halbschritten verkleinern, damit feine Kanten erhalten bleiben
    var c = q, w = sw, h = sh, x = sx, y = sy; while (w > n * 2 || h > n * 2) { var nw = Math.max(n, Math.round(w / 2)), nh = Math.max(n, Math.round(h / 2)), t = mk(nw, nh), g = t.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(c, x, y, w, h, 0, 0, nw, nh); c = t; x = y = 0; w = nw; h = nh; }
    var o = mk(n, n), z = ctx(o); z.imageSmoothingQuality = 'high'; z.drawImage(c, x, y, w, h, 0, 0, n, n); return z.getImageData(0, 0, n, n).data;
  }
  /* ein Durchgang über den Ausschnitt R (in Bildpunkten des Fotos) */
  function netz(img, R, onStand) {
    return new Promise(function (ok, no) {
      var w = welches(), n = w === 'gross' ? 1024 : 320; try { if (!worker) worker = new Worker('js/freisteller.js?v=20', { type: 'module' }); } catch (e) { no(e); return; }
      if (w === 'gross') merk('laeuft');
      function aus(e) { clearTimeout(t); if (worker) worker.terminate(); worker = null; merk(''); if (w === 'gross') { wahl = 'klein'; netz(img, R, onStand).then(ok, no); } else no(e); }
      var t = setTimeout(function () { aus(new Error('Zeit überschritten')); }, 180000);
      worker.onmessage = function (e) { var q = e.data; if (q.stand) { onStand && onStand(q.stand, q.wert); return; } if (q.fehler) { aus(new Error(q.fehler)); return; } clearTimeout(t); merk(''); ok({ m: q.maske, n: q.n }); };
      worker.onerror = function (e) { aus(new Error(e.message || 'Freisteller startet nicht')); };
      var d = stufen(img, R[0], R[1], R[2], R[3], n); worker.postMessage({ px: d, netz: w }, [d.buffer]);
    });
  }
  /* Gesichter in der Silhouette suchen. Klappt das auf einem Gerät nicht, bleibt die Silhouette ohne. */
  function gesichter(e) {
    return new Promise(function (ok) {
      try { if (!worker) worker = new Worker('js/freisteller.js?v=20', { type: 'module' }); } catch (x) { ok([]); return; } var n = e.W * e.H, m = new Uint8Array(n), d = e.d.slice(); for (var i = 0; i < n; i++) m[i] = e.f[i] > 0.5 ? 1 : 0;
      var t = setTimeout(function () { if (worker) worker.terminate(); worker = null; ok([]); }, 40000); worker.onmessage = function (q) { clearTimeout(t); if (q.data.fehler) console.warn('Gesicht:', q.data.fehler); ok(q.data.gesichter || []); }; worker.onerror = function () { clearTimeout(t); worker = null; ok([]); };
      worker.postMessage({ gesicht: true, px: d, W: e.W, H: e.H, m: m }, [d.buffer, m.buffer]);
    });
  }
  /* Augen, Nase, Mund und Ohren zur aktuellen Maske zeichnen. Was von Hand dazukam, bleibt. */
  function zeichne(e) { if (!e.F) return; var h = e.teile.filter(function (t) { return t.hand; }); e.teile = (e.auto === false ? [] : root.Gesicht.mensch(e, e.F)).concat(h); }
  /* Maske des Netzes auf das Arbeitsfeld ziehen; außerhalb des Ausschnitts bleibt -1 */
  function aufFeld(q, x0, y0, w, h, W, H) {
    var f = new Float32Array(W * H).fill(-1), n = q.n, m = q.m; for (var y = Math.max(0, Math.floor(y0)); y < Math.min(H, Math.ceil(y0 + h)); y++) { var v = Math.max(0, Math.min(n - 1.001, (y + 0.5 - y0) / h * n - 0.5)), b = v | 0, fy = v - b; for (var x = Math.max(0, Math.floor(x0)); x < Math.min(W, Math.ceil(x0 + w)); x++) { var u = Math.max(0, Math.min(n - 1.001, (x + 0.5 - x0) / w * n - 0.5)), a = u | 0, fx = u - a, k = b * n + a; f[y * W + x] = (m[k] * (1 - fx) + m[k + 1] * fx) * (1 - fy) + (m[k + n] * (1 - fx) + m[k + n + 1] * fx) * fy; } } return f;
  }
  function box(a, W, H, r) { // schneller Mittelwertfilter
    var t = new Float32Array(W * H), o = new Float32Array(W * H), x, y, s, i, n; for (y = 0; y < H; y++) { s = 0; n = 0; for (x = 0; x < Math.min(r, W); x++) { s += a[y * W + x]; n++; } for (x = 0; x < W; x++) { if (x + r < W) { s += a[y * W + x + r]; n++; } if (x - r - 1 >= 0) { s -= a[y * W + x - r - 1]; n--; } t[y * W + x] = s / n; } }
    for (x = 0; x < W; x++) { s = 0; n = 0; for (y = 0; y < Math.min(r, H); y++) { s += t[y * W + x]; n++; } for (y = 0; y < H; y++) { i = y * W + x; if (y + r < H) { s += t[i + r * W]; n++; } if (y - r - 1 >= 0) { s -= t[i - (r + 1) * W]; n--; } o[i] = s / n; } } return o;
  }
  function mulA(a, b) { var o = new Float32Array(a.length); for (var i = 0; i < a.length; i++) o[i] = a[i] * b[i]; return o; }
  /* Maske an den Bildkanten ausrichten (geführter Filter) */
  function guided(I, p, W, H, r, eps) { var mI = box(I, W, H, r), mp = box(p, W, H, r), cI = box(mulA(I, I), W, H, r), cp = box(mulA(I, p), W, H, r), a = new Float32Array(W * H), b = new Float32Array(W * H), i; for (i = 0; i < a.length; i++) { a[i] = (cp[i] - mI[i] * mp[i]) / (cI[i] - mI[i] * mI[i] + eps); b[i] = mp[i] - a[i] * mI[i]; } a = box(a, W, H, r); b = box(b, W, H, r); for (i = 0; i < a.length; i++) a[i] = Math.max(0, Math.min(1, a[i] * I[i] + b[i])); return a; }

  var N = Math.max(screen.width, screen.height) > 1100 ? 1200 : 960, E = null; // aktueller Entwurf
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
  function open(img, name, onStand, onFein) {
    var k = Math.min(1, N / Math.max(img.width, img.height)); if (Math.max(img.width, img.height) < 720) k = 720 / Math.max(img.width, img.height); var W = Math.max(16, Math.round(img.width * k)), H = Math.max(16, Math.round(img.height * k)), c = mk(W, H), x = ctx(c); x.imageSmoothingQuality = 'high'; x.drawImage(img, 0, 0, W, H); var d = x.getImageData(0, 0, W, H).data, n = W * H, g = new Float32Array(n), i; for (i = 0; i < n; i++) g[i] = (0.3 * d[i * 4] + 0.59 * d[i * 4 + 1] + 0.11 * d[i * 4 + 2]) / 255;
    var e = E = { img: img, small: c, W: W, H: H, q: Math.max(W, H) / 720, g: g, d: d, name: name || 'Eigenes Bild', edit: new Int8Array(n), undo: [], T: 50, smooth: 10, holes: false, one: true, det: 0, art: '', teile: [], zeigen: true };
    var a = fromAlpha(d, n); if (a) { E.f = a; E.art = 'alpha'; return Promise.resolve(shape()); }
    var p = fromPlain(d, W, H); if (p) { E.f = p.f; E.innen = p.innen; E.holes = true; E.det = 60; E.art = 'zeichnung'; return Promise.resolve(shape()); }
    return netz(img, [0, 0, img.width, img.height], onStand).then(function (m) {
      if (E !== e) return null; var A = aufFeld(m, 0, 0, W, H, W, H); e.f = kante(A); e.det = 0; e.art = 'foto'; mehrere(); var s = shape(); if (!s) return null; e.suche = gesichter(e).then(function (F) { if (E !== e) return; e.F = F; zeichne(e); if (e.teile.length && onFein && !e.fertig) onFein(shape()); });
      // zweiter Durchgang: nur der Ausschnitt mit dem Motiv, dafür mit voller Auflösung
      if (m.n > 500) { var b = [W, H, 0, 0], X, Y; for (Y = 0; Y < H; Y++) for (X = 0; X < W; X++) if (A[Y * W + X] > 0.4) { if (X < b[0]) b[0] = X; if (X > b[2]) b[2] = X; if (Y < b[1]) b[1] = Y; if (Y > b[3]) b[3] = Y; } var r = Math.max(b[2] - b[0], b[3] - b[1]) * 0.12 + 6, x0 = Math.max(0, b[0] - r), y0 = Math.max(0, b[1] - r), x1 = Math.min(W, b[2] + r), y1 = Math.min(H, b[3] + r);
        e.fein = e.suche.then(function () { return netz(img, [x0 / k, y0 / k, (x1 - x0) / k, (y1 - y0) / k], null); }).then(function (z) { if (E !== e || z.n < 500) return; var B = aufFeld(z, x0, y0, x1 - x0, y1 - y0, W, H), o = new Float32Array(n); for (i = 0; i < n; i++) { var u = B[i] < 0 ? 0 : B[i], v = A[i], hi = Math.max(u, v); o[i] = hi > 0.5 && Math.min(u, v) < 0.5 ? 0.5 + (u + v - 0.86) * 0.7 : (u + v) / 2; } e.f = kante(o); mehrere(); if (!e.undo.length) zeichne(e); e.fertig = true; onFein && onFein(shape()); }, function (err) { console.warn('Feinschliff:', err.message); }); }
      return s;
    }, function (err) { console.warn('Freisteller:', err.message); if (E !== e) return null; var p2 = fromPlain(d, W, H, true); E.f = p2.f; E.art = 'ersatz'; return shape(); });
  }
  /* unsicherer Saum: an den Bildkanten ausrichten, sonst bleibt die Maske, wie das Netz sie liefert */
  function kante(m) {
    var W = E.W, H = E.H, n = W * H, z = guided(E.g, m, W, H, Math.max(2, Math.round(2.4 * E.q)), 0.0009), o = new Float32Array(n); for (var i = 0; i < n; i++) { var v = Math.max(0, Math.min(1, m[i])), s = v > 0.06 && v < 0.94 ? 0.6 : 0; o[i] = v * (1 - s) + z[i] * s; } return o;
  }
  /* gehören mehrere große Teile zum Motiv (zwei Personen nebeneinander), bleiben alle */
  function mehrere() { var L = Kontur.loops(E.f, E.W, E.H, 0.5).map(function (l) { return Math.abs(Kontur.area(l)); }).sort(function (a, b) { return b - a; }); E.one = !(L[1] > L[0] * 0.22); }
  /* endgültiges Feld aus Freisteller, Pinsel und Reglern */
  function field() {
    var n = E.W * E.H, f = new Float32Array(n), T = E.T / 100, i; for (i = 0; i < n; i++) f[i] = E.edit[i] > 0 ? 1 : E.edit[i] < 0 ? 0 : Math.max(0, Math.min(1, E.f[i] + 0.5 - T));
    var r = Math.round(E.smooth / 100 * 9 * E.q); if (r > 0) f = box(box(f, E.W, E.H, r), E.W, E.H, r); return f;
  }
  function contours() {
    var f = field(), L = Kontur.loops(f, E.W, E.H, 0.5), all = E.W * E.H; L = L.map(function (l) { return { l: l, a: Kontur.area(l) }; }).filter(function (q) { return Math.abs(q.a) > all * 0.0007; }); if (!L.length) return null;
    // Umlaufsinn: große Außenform bestimmt das Vorzeichen
    L.sort(function (a, b) { return Math.abs(b.a) - Math.abs(a.a); }); var s = L[0].a > 0 ? 1 : -1, out = L.filter(function (q) { return q.a * s > 0; }), ho = L.filter(function (q) { return q.a * s < 0; });
    if (E.one) out = out.slice(0, 1); else out = out.filter(function (q) { return Math.abs(q.a) > Math.abs(L[0].a) * (E.art === 'foto' ? 0.05 : 0.012); });
    function inside(p, l) { var c = false; for (var i = 0, j = l.length - 1; i < l.length; j = i++) if ((l[i][1] > p[1]) !== (l[j][1] > p[1]) && p[0] < (l[j][0] - l[i][0]) * (p[1] - l[i][1]) / (l[j][1] - l[i][1]) + l[i][0]) c = !c; return c; }
    ho = E.holes ? [] : ho.filter(function (h) { return (E.art !== 'foto' || Math.abs(h.a) > Math.abs(L[0].a) * 0.0035) && out.some(function (o) { return inside(h.l[0], o.l); }); }); return { out: out.map(function (q) { return q.l; }), holes: ho.map(function (q) { return q.l; }) };
  }
  /* Innenzeichnung: dunkle Linien und Kanten des Fotos (Differenz zweier Weichzeichner) */
  function inner(f, o) {
    if (!E.det) return ''; var W = E.W, H = E.H, n = W * H, i, q = new Float32Array(n), s = Math.max(1, Math.round(Math.max(W, H) / 520)), lvl = E.det / 100, m = box(f, W, H, Math.round(Math.max(W, H) * 0.014));
    if (E.innen) { var iv = box(E.innen, W, H, 1); for (i = 0; i < n; i++) q[i] = E.edit[i] < 0 ? 0 : iv[i]; }
    else { var lo = 1, hi = 0, v = []; for (i = 0; i < n; i += 5) if (f[i] > 0.6) v.push(E.g[i]); v.sort(function (a, b) { return a - b; }); lo = v[(v.length * 0.02) | 0] || 0; hi = v[(v.length * 0.98) | 0] || 1; var G = new Float32Array(n); for (i = 0; i < n; i++) G[i] = Math.max(0, Math.min(1, (E.g[i] - lo) / (hi - lo || 1))); var a = box(box(G, W, H, s), W, H, s), b = box(box(G, W, H, s * 5), W, H, s * 5), cut = 0.16 - lvl * 0.125; for (i = 0; i < n; i++) q[i] = m[i] > 0.9 ? Math.max(0, Math.min(1, (b[i] - a[i] - cut) * 14 + 0.5)) : 0; }
    return Kontur.trace(q, W, H, Object.assign({ min: Math.max(12, n * (0.0004 - lvl * 0.0003)), smooth: 1.1 * E.q, tol: 0.45 * E.q, step: 1.4 * E.q, corner: 4 * E.q }, o));
  }
  /* stößt das Motiv an mindestens einer Seite deutlich an den Bildrand? */
  function beschnitten() { if (!E) return false; var f = field(), W = E.W, H = E.H, n = [0, 0, 0, 0], i; for (i = 0; i < W; i++) { if (f[W + i] > 0.6) n[0]++; if (f[(H - 2) * W + i] > 0.6) n[1]++; } for (i = 0; i < H; i++) { if (f[i * W + 1] > 0.6) n[2]++; if (f[i * W + W - 2] > 0.6) n[3]++; } return n[0] > W * 0.12 || n[2] > H * 0.12 || n[3] > H * 0.12 || n[1] > W * 0.6; }
  function shape() {
    var c = contours(); if (!c) return null; var b = Kontur.bounds(c.out), k = 1000 / Math.max(b[2] - b[0], b[3] - b[1]), sm = (0.8 + E.smooth / 100 * 3.4) * E.q, o = { smooth: sm, tol: 0.24 * E.q, step: E.q, corner: 6 * E.q, angle: 1.05, scale: k, x: b[0], y: b[1] }, d = c.out.concat(c.holes).map(function (l) { return Kontur.curve(l, o); }).join('');
    var bb = inner(field(), { scale: k, x: b[0], y: b[1] });
    E.last = c; return { id: 'eigene', name: E.name, cat: 'eigene', w: (b[2] - b[0]) * k, h: (b[3] - b[1]) * k, out: [d], a: [], b: bb, l: [], eo: 1, gf: E.zeigen && E.teile.length ? root.Gesicht.pfade(E.teile, b[0], b[1], k) : [], fit: { x: b[0] / E.W, y: b[1] / E.H, w: (b[2] - b[0]) / E.W, h: (b[3] - b[1]) / E.H } };
  }

  /* ---- Nachbearbeiten: Pinsel auf dem Foto ---- */
  function editor(cv, onChange) {
    var mode = 1, tool = '', zug = [], size = 26 * E.q, down = false, last = null, raf = 0, veil = mk(E.W, E.H), dirty = true;
    function refresh() { var f = field(), x = ctx(veil), I = x.createImageData(E.W, E.H); for (var i = 0; i < f.length; i++) { I.data[i * 4] = 236; I.data[i * 4 + 1] = 234; I.data[i * 4 + 2] = 241; I.data[i * 4 + 3] = (1 - Math.max(0, Math.min(1, (f[i] - 0.5) * 6 + 0.5))) * 218; } x.putImageData(I, 0, 0); E.last = contours(); dirty = false; }
    function paint(p) {
      raf = 0; var r = cv.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1), W = Math.round(r.width * dpr), H = Math.round(r.height * dpr); if (W < 4) return; if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } if (dirty) refresh(); var x = cv.getContext('2d'), k = Math.min(W / E.W, H / E.H), ox = (W - E.W * k) / 2, oy = (H - E.H * k) / 2; cv._map = { k: k / dpr, ox: ox / dpr, oy: oy / dpr };
      x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); x.setTransform(k, 0, 0, k, ox, oy); x.imageSmoothingQuality = 'high'; x.drawImage(E.img, 0, 0, E.W, E.H); x.drawImage(veil, 0, 0);
      if (E.last) { x.lineJoin = 'round'; E.last.out.concat(E.last.holes).forEach(function (l) { x.beginPath(); l.forEach(function (q, i) { i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]); }); x.closePath(); x.lineWidth = 6 * dpr / k; x.strokeStyle = '#1b1a1f'; x.stroke(); x.lineWidth = 2.8 * dpr / k; x.strokeStyle = '#ffcf1a'; x.stroke(); }); }
      E.teile.forEach(function (t) { x.lineJoin = 'round'; t.z.forEach(function (z, i) { if (z.t === 'C' || z.t === 'F' || z.t === 'N') return; x.beginPath(); z.P.forEach(function (q, j) { j ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]); }); x.closePath(); x.fillStyle = z.t === 'A' ? 'rgba(255,207,26,' + (tool ? .5 : .28) + ')' : 'rgba(27,26,31,.55)'; x.fill(); if (!i || z.t === 'A') { x.lineWidth = 1.6 * dpr / k; x.strokeStyle = '#1b1a1f'; x.stroke(); } }); });
      if (tool && zug.length > 1) { x.beginPath(); zug.forEach(function (q, i) { i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]); }); x.lineWidth = size * 0.4; x.lineCap = 'round'; x.strokeStyle = 'rgba(255,207,26,.8)'; x.stroke(); }
      if (last) { x.beginPath(); x.arc(last[0], last[1], size / 2, 0, 7); x.lineWidth = 2 * dpr / k; x.strokeStyle = tool ? (tool === 'weg' ? '#b3201a' : '#1b1a1f') : mode > 0 ? '#17663b' : '#b3201a'; x.stroke(); }
    }
    function draw() { if (!raf) raf = requestAnimationFrame(paint); }
    function at(e) { var r = cv.getBoundingClientRect(), m = cv._map; return [(e.clientX - r.left - m.ox) / m.k, (e.clientY - r.top - m.oy) / m.k]; }
    function stroke(a, b) { var R = size / 2, n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / (R * 0.4))), x = ctx(veil); for (var i = 0; i <= n; i++) { var cx = a[0] + (b[0] - a[0]) * i / n, cy = a[1] + (b[1] - a[1]) * i / n, x0 = Math.max(0, Math.floor(cx - R)), x1 = Math.min(E.W - 1, Math.ceil(cx + R)), y0 = Math.max(0, Math.floor(cy - R)), y1 = Math.min(E.H - 1, Math.ceil(cy + R)); for (var y = y0; y <= y1; y++) for (var q = x0; q <= x1; q++) if ((q - cx) * (q - cx) + (y - cy) * (y - cy) <= R * R) E.edit[y * E.W + q] = mode; x.globalCompositeOperation = mode > 0 ? 'destination-out' : 'source-over'; x.fillStyle = 'rgba(236,234,241,.86)'; x.beginPath(); x.arc(cx, cy, R, 0, 7); x.fill(); } x.globalCompositeOperation = 'source-over'; }
    function merke() { E.undo.push([E.edit.slice(), E.teile.slice(), E.auto]); if (E.undo.length > 25) E.undo.shift(); }
    function setze() { // Teil des Gesichts an der angetippten Stelle zeichnen oder löschen
      var p = zug[0], t = tool; if (t === 'weg') { for (var i = E.teile.length - 1; i >= 0; i--) if (root.Gesicht.trifft(E.teile[i], p)) { E.teile = E.teile.filter(function (_, j) { return j !== i; }); break; } }
      else { var n = root.Gesicht.hand(E, t, p, size / 2, zug); if (n) { n.hand = true; E.teile = E.teile.filter(function (a) { return !(a.art === t && root.Gesicht.trifft(a, p)); }).concat([n]); E.zeigen = true; } } zug = [];
    }
    cv.onpointerdown = function (e) { e.preventDefault(); cv.setPointerCapture(e.pointerId); down = true; merke(); last = at(e); if (tool) zug = [last]; else stroke(last, last); draw(); };
    cv.onpointermove = function (e) { var p = at(e); if (down) { if (tool) zug.push(p); else stroke(last, p); } last = p; draw(); };
    cv.onpointerup = cv.onpointercancel = function () { if (!down) return; down = false; if (tool) setze(); dirty = true; draw(); onChange && onChange(); }; cv.onpointerleave = function () { if (!down) { last = null; draw(); } };
    draw();
    return { teil: function (t) { tool = t; draw(); }, mode: function (m) { mode = m; draw(); }, size: function (s) { size = s * E.q; draw(); }, set: function (k, v) { E[k] = v; dirty = true; draw(); onChange && onChange(); }, undo: function () { if (E.undo.length) { var u = E.undo.pop(); E.edit = u[0]; E.teile = u[1]; E.auto = u[2]; dirty = true; draw(); onChange && onChange(); } }, reset: function () { merke(); E.edit = new Int8Array(E.W * E.H); E.auto = true; E.teile = []; zeichne(E); dirty = true; draw(); onChange && onChange(); }, draw: draw, get: function (k) { return E[k]; } };
  }
  root.Eigen = { teile: function () { return E ? E.teile.length : 0; }, zeigen: function (v) { if (E) E.zeigen = v; }, linien: function (v) { if (E) E.det = v; }, gemalt: function () { return !!E && E.undo.length > 0; }, fertig: function () { return !!E && !!E.fertig; }, feiner: function () { return !!(E && E.fein); }, warten: function () { return E && E.fein || Promise.resolve(); }, beschnitten: beschnitten, open: open, shape: shape, editor: editor, has: function () { return !!E; }, art: function () { return E && E.art; }, image: function () { return E && E.img; }, editorValue: function (k) { return E && E[k]; } };
})(window);
