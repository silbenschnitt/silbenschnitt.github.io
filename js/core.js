/* Silbenschnitt – verbindet Eingaben, Generator und Zeichnung (ohne Oberfläche) */
(function (root) {
  'use strict';
  var jobs = 0;
  function variantsOf(shape) { return shape && shape.disc ? ['rille', 'klar', 'kontur', 'mosaik'] : ['klar', 'kontur', 'mosaik']; }
  var laufend = [];
  /* laufende Vorschau abbrechen, wenn weitergetippt wird */
  function cancel(tag) { laufend = laufend.filter(function (q) { if (q.tag !== tag) return true; q.k.terminate(); return false; }); }
  /* cfg: {shape, form:{rot,tilt,flip,stretch,grow}, det, detW, bogen, words:[{text,p}], font, bold, italic, upper, gap, repeat, seed, ms, minCap, variants, tag} */
  function generate(cfg, onDone) {
    var id = ++jobs, S = Motif.prepShape(cfg.shape, cfg.form), det = cfg.det === 'aus' ? 'aus' : 'frei';
    // jeder Name darf seine eigene Schrift haben; ohne Angabe gilt die gemeinsame
    var ids = [cfg.font]; cfg.words.forEach(function (w) { if (w.font && ids.indexOf(w.font) < 0) ids.push(w.font); });
    return Promise.all(ids.map(function (f) { return Motif.loadFonts(f, cfg.bold); })).then(function (alle) {
      var fs = alle[0], fuer = {}, geo = {}, words = [], bad = []; ids.forEach(function (f, i) { fuer[f] = alle[i]; });
      cfg.words.forEach(function (w) {
        var t = String(w.text).trim().replace(/\s+/g, ' '), raw = t; if (!t) return; if (cfg.upper) t = t.replace(/ß/g, 'ẞ').toLocaleUpperCase('de-DE').replace(/ẞ/g, 'SS');
        var fid = w.font || cfg.font, F = fuer[fid], q = Motif.clean(F, t); if (q.bad) bad.push(t); t = q.t; if (!t) return;
        var lines = Motif.splits(t).map(function (l) { return l.map(function (q) { return fid + '\n' + q; }); }).filter(function (l) { return l.every(function (k) { if (!geo[k]) geo[k] = Motif.outline(F, k.slice(fid.length + 1), cfg.italic); return geo[k]; }); });
        if (lines.length) words.push({ text: t, raw: raw, p: w.p, lines: lines, faux: F.faux });
      });
      if (!words.length) throw new Error(bad.length ? 'Diese Schriftzeichen kennt keine der Schriften.' : 'Gib mindestens einen Namen ein.');
      var gap = cfg.gap || 4.5, all = words.map(function (w, i) { return { i: i, p: w.p, vars: w.lines.map(function (l) { return l.map(function (t) { return geo[t].a; }); }) }; }), one = null;
      if (S.solo) one = solo(S.solo, all, gap);
      // Schmale Striche (Schriftzüge, Beine, Hälse): Abstände und kleinste Schrift passen sich der Strichbreite an
      var frei = Motif.shapeMask(S, 0, det, false, cfg.detW), pm = frei.m, ar = 0, ra = 0, pi, pw = frei.W; for (pi = pw; pi < pm.length - pw; pi++) if (pm[pi]) { ar++; if (!pm[pi - 1] || !pm[pi + 1] || !pm[pi - pw] || !pm[pi + pw]) ra++; }
      var strich = ra ? 2 * ar / ra : 100, minCap = cfg.minCap || 8; if (strich < 62) { var enger = Math.max(0.34, strich / 62); gap *= enger; minCap = Math.max(4, minCap * enger); }
      var mask = Motif.shapeMask(S, gap, det, !!one, cfg.detW), res = {}, vsAll = variantsOf(cfg.shape), vs = (cfg.variants || vsAll).filter(function (v) { return vsAll.indexOf(v) >= 0; }); if (!vs.length) vs = [vsAll[0]];
      var rund = cfg.bogen !== false && S.bahn && S.bahn.length && det === 'frei' ? bahnen(S, frei, mask, all, gap, cfg, strich) : [];
      // was schon steht, muss im übrigen Motiv nicht noch einmal vorkommen
      var fest = {}; if (one) fest[one.w] = 1; rund.forEach(function (q) { fest[q.w] = 1; });
      var nein = cfg.repeat === 'nein', list = all.filter(function (w) { return !fest[w.i] || (!nein && w.p !== 3 && !(one && one.w === w.i)); }); if (!nein && list.length < Math.min(10, all.length - (one ? 1 : 0))) list = all.filter(function (w) { return !(one && one.w === w.i) || all.length === 1; }); if (!list.length) list = nein ? [] : all;
      function finish(v, items, rille) { items = (one && v !== 'rille' ? [one] : []).concat(v === 'rille' ? [] : rund, items); if (v !== 'rille') items = sauber(items, words, geo, gap, frei); var D = { S: S, gap: gap, faux: fs.faux, fs: fs, variant: v, words: words, paths: Motif.buildPaths(items, words, geo, gap), rille: rille || null }; D.used = countUsed(D, words); D.bad = bad; res[v] = D; return D; }
      return Promise.all(vs.map(function (v, n) {
        if (v === 'rille') { var sp = spiral(S, words, geo, cfg), Dr = finish(v, sp.items, sp.rille); if (onDone) onDone(v, Dr); return null; }
        if (!list.length) { finish(v, []); return null; }
        function lauf(enger) {
          return new Promise(function (ok, no) {
            var k = new Worker('js/engine.js?v=20'), me = { k: k, tag: cfg.tag || '' }; laufend.push(me); function weg() { k.terminate(); laufend = laufend.filter(function (q) { return q !== me; }); }
            k.onmessage = function (e) { weg(); var r = e.data; if (r.error === 'leer') { if (rund.length) { ok(finish(v, [])); return; } no(new Error('Die Form ist zu klein für Namen.')); return; } if (r.error) { no(new Error(r.error)); return; } ok(finish(v, r.items)); };
            k.onerror = function (e) { weg(); no(new Error(e.message || 'Generator konnte nicht starten')); };
            k.postMessage({ id: id, variant: v, W: mask.W, H: mask.H, mask: mask.m, words: list, gap: gap * enger, pad: (gap + 1.5) * enger, seed: (cfg.seed || 1) * 97 + n * 13 + (enger < 1 ? 5 : 0), ms: cfg.ms || 4000, repeat: cfg.repeat || 'auto', richtung: cfg.richtung || 'beides', minCap: minCap * enger, takt: cfg.takt || 0 });
          });
        }
        // Kein Name darf fehlen: zur Not enger und kleiner noch einmal setzen
        return lauf(1).then(function (D) { return D.used.length ? lauf(0.62) : D; }).then(function (D) { return D.used.length ? lauf(0.4) : D; }).then(function (D) { if (onDone) onDone(v, D); });
      })).then(function () { return res; });
    });
  }
  /* Letzte Kontrolle: Kein Name darf eine Linie der Innenzeichnung oder den Rand berühren.
     Wer anstößt, wird kleiner. Hilft das nicht, fällt er weg, sofern er noch einmal vorkommt. */
  var pruefC = null;
  function sauber(items, words, geo, gap, frei) {
    var W = frei.W, H = frei.H, m = frei.m; if (!pruefC) pruefC = document.createElement('canvas'); var x = pruefC.getContext('2d', { willReadFrequently: true }), zahl = {}; items.forEach(function (i) { zahl[i.w] = (zahl[i.w] || 0) + 1; }); var belegt = new Uint8Array(W * H), letzter = null;
    function hits(it) {
      var q = Motif.buildPaths([it], words, geo, gap)[0], x0 = Math.floor(q.x0) - 2, y0 = Math.floor(q.y0) - 2, w = Math.ceil(q.x1) - x0 + 3, h = Math.ceil(q.y1) - y0 + 3; if (pruefC.width < w || pruefC.height < h) { pruefC.width = Math.max(pruefC.width, w); pruefC.height = Math.max(pruefC.height, h); }
      x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h); x.setTransform(1, 0, 0, 1, -x0, -y0); x.fillStyle = x.strokeStyle = '#000'; x.fill(q.path); if (q.faux) { x.lineJoin = 'round'; x.lineWidth = Math.min(q.cap * 0.055, gap * 1.1); x.stroke(q.path); }
      var d = x.getImageData(0, 0, w, h).data, n = 0, u = 0; letzter = { d: d, w: w, h: h, x: x0, y: y0 }; for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) if (d[(j * w + i) * 4 + 3] > 90) { var X = i + x0, Y = j + y0; if (X < 0 || Y < 0 || X >= W || Y >= H || !m[Y * W + X]) n++; else if (belegt[Y * W + X]) u++; } return n || (u > 2 ? u : 0);
    }
    function klein(it, f) { var o = Object.assign({}, it), i; if (it.t === 'r') { o.x = it.x + it.W * (1 - f) / 2; o.y = it.y + it.H * (1 - f) / 2; o.W = it.W * f; o.H = it.H * f; } else { // im eigenen Verlauf kleiner werden: Höhe um die Mittellinie, Länge um die Wortmitte
        var A = it.m, nu = it.nu, nv = it.nv, M = new Float32Array(A.length), z = 0, l = 1 - (1 - f) * 0.7; for (var j = 0; j <= nv; j++) for (i = 0; i <= nu; i++) { var U = (0.5 + (i / nu - 0.5) * l) * nu, V = (0.5 + (j / nv - 0.5) * f) * nv, p = Math.min(nu - 1, U | 0), q = Math.min(nv - 1, V | 0), u = U - p, v = V - q, c = (q * (nu + 1) + p) * 2, d = c + (nu + 1) * 2; M[z] = (A[c] * (1 - u) + A[c + 2] * u) * (1 - v) + (A[d] * (1 - u) + A[d + 2] * u) * v; M[z + 1] = (A[c + 1] * (1 - u) + A[c + 3] * u) * (1 - v) + (A[d + 1] * (1 - u) + A[d + 3] * u) * v; z += 2; } o.m = M; o.cap = it.cap * f; } return o; }
    /* Platz merken, den ein gesetzter Name belegt: Kein Name darf einen anderen berühren */
    function merke() { var q = letzter; for (var j = 0; j < q.h; j++) for (var i = 0; i < q.w; i++) if (q.d[(j * q.w + i) * 4 + 3] > 90) { var X = i + q.x, Y = j + q.y; if (X >= 0 && Y >= 0 && X < W && Y < H) belegt[Y * W + X] = 1; } return true; }
    function hoehe(it) { return it.t === 'r' ? Math.min(it.W, it.H) : it.cap; } var reihe = items.map(function (_, i) { return i; }).sort(function (a, b) { return (items[a].p || 3) - (items[b].p || 3) || hoehe(items[b]) - hoehe(items[a]); }), gut = {};
    reihe.forEach(function (k) {
      var it = items[k]; gut[k] = (function () {
        if (!hits(it)) return merke(); for (var f = 0.95; f > 0.5; f -= 0.05) { var o = klein(it, f); if (!hits(o)) { Object.assign(it, o); return merke(); } } if (zahl[it.w] > 1) { zahl[it.w]--; return false; }
        for (; f > 0.12; f -= 0.04) { o = klein(it, f); if (!hits(o)) break; } Object.assign(it, o); return merke();
      })();
    });
    return items.filter(function (_, k) { return gut[k]; });
  }
  /* Namen entlang gebogener Bänder: Reifen, Ringe, Ankerarme, Schwänze.
     Jedes Band hat eine Mittellinie. Die wahre freie Breite wird an der Maske nachgemessen. */
  function bahnen(S, frei, mask, all, gap, cfg, strich) {
    var W = frei.W, H = frei.H, m = frei.m, seed = (cfg.seed || 1) * 7919 + 17, used = {}, items = [], order = all.slice().sort(function (a, b) { return b.p - a.p; }), nein = cfg.repeat === 'nein'; all.forEach(function (w) { used[w.i] = 0; });
    function R() { seed = (seed * 48271) % 2147483647; return seed / 2147483647; }
    function at(x, y) { x = Math.round(x); y = Math.round(y); return x >= 0 && y >= 0 && x < W && y < H && m[y * W + x]; }
    S.bahn.forEach(function (b) {
      var q = b.p.map(function (p) { return p.slice(); }); if (q.length < 6) return; var i, n = q.length;
      if (b.zu) { var l = 0; for (i = 1; i < n; i++) if (q[i][0] < q[l][0]) l = i; q = q.slice(l).concat(q.slice(0, l)); q.push(q[0].slice()); n = q.length; }
      // gleichmäßig auf 3 Einheiten abtasten
      var s = [0]; for (i = 1; i < n; i++) s.push(s[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1])); var L = s[n - 1], N = Math.max(8, Math.round(L / 3)), P = [], j = 0; for (i = 0; i <= N; i++) { var z = L * i / N; while (j < n - 2 && s[j + 1] < z) j++; var f = (z - s[j]) / (s[j + 1] - s[j] || 1); P.push([q[j][0] + (q[j + 1][0] - q[j][0]) * f, q[j][1] + (q[j + 1][1] - q[j][1]) * f, q[j][2] + (q[j + 1][2] - q[j][2]) * f]); }
      function T(i) { var a, c; if (b.zu) { a = P[(i - 3 + N) % N]; c = P[(i + 3) % N]; } else { a = P[Math.max(0, i - 3)]; c = P[Math.min(N, i + 3)]; } var dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; }
      var t = P.map(function (_, i) { return T(i); }), h = P.map(function (p, i) { var mx = p[2] * 1.12 + 2, a = 0, c = 0; while (a < mx && at(p[0] - t[i][1] * a, p[1] + t[i][0] * a)) a += 0.7; while (c < mx && at(p[0] + t[i][1] * c, p[1] - t[i][0] * c)) c += 0.7; return Math.min(a, c); });
      function win(A, r, fn) { return A.map(function (_, i) { var v = []; for (var k = -r; k <= r; k++) { var o = b.zu ? (i + k + N) % N : Math.max(0, Math.min(N, i + k)); v.push(A[o]); } return fn(v); }); }
      h = win(win(h, 3, function (v) { return Math.min.apply(0, v); }), 3, function (v) { return v.reduce(function (a, c) { return a + c; }, 0) / v.length; });
      var pad = Math.max(1.6, gap * 0.62), min = 3.1, u = h.map(function (v) { return v - pad; }), turn = 0; for (i = 1; i <= N; i++) { var cr = t[i - 1][0] * t[i][1] - t[i - 1][1] * t[i][0]; turn += Math.asin(Math.max(-1, Math.min(1, cr))); }
      // Ringe an der linken und rechten Kante teilen, damit oben und unten lesbar bleibt
      var cut = [0, N]; if (b.zu || Math.abs(turn) > 4.1) { var lo = 0, hi = 0; for (i = 0; i <= N; i++) { if (P[i][0] < P[lo][0]) lo = i; if (P[i][0] > P[hi][0]) hi = i; } [lo, hi].forEach(function (k) { if (k > N * 0.14 && k < N * 0.86) cut.push(k); }); } cut.sort(function (a, b) { return a - b; });
      for (var c = 0; c + 1 < cut.length; c++) { var A = cut[c], B = cut[c + 1]; if (B - A < 6) continue; for (i = A; i <= B;) { while (i <= B && u[i] < min) i++; var a0 = i; while (i <= B && u[i] >= min) i++; if (i - a0 > 8) seg(a0, i - 1, cut.length > 2); } }
      function seg(a, e, ring) {
        var idx = [], k, i; for (i = a; i <= e; i++) idx.push(i); var dx = P[e][0] - P[a][0], dy = P[e][1] - P[a][1], rev = Math.abs(dx) > 0.22 * (e - a) * L / N ? dx < 0 : dy > 0; if (rev) idx.reverse();
        var st = L / N, len = (idx.length - 1) * st, hm = 0; idx.forEach(function (i) { hm += u[i]; }); hm = 2 * hm / idx.length; if (ring) len -= hm * 0.3; var off = ring ? hm * 0.15 : 0, sep = hm * 0.4, best = null, gross = hm > strich * 0.8; // dickster Teil der Form? Dann gehören die Lieblinge hierher
        for (var tr = 0; tr < 90; tr++) {
          var pick = [], sum = 0, cost = 0, loc = {}; while (pick.length < 40) {
            var w = null, bv = 1e9; for (k = 0; k < order.length; k++) { var o = order[k]; if (nein && (used[o.i] || loc[o.i])) continue; var v = (used[o.i] + (loc[o.i] || 0)) * 1.4 + (gross ? (o.p - 1) * 0.55 : o.p === 1 ? 1.1 : o.p === 2 ? 0.45 : 0) + R() * 1.7; if (v < bv) { bv = v; w = o; } } if (!w) break;
            var wd = w.vars[0][0] * hm, t2 = sum + wd + (pick.length ? sep : 0); if (t2 > len * 1.18 && pick.length) break; pick.push(w); sum = t2; loc[w.i] = (loc[w.i] || 0) + 1; cost += bv * 0.05; if (sum > len * 0.92) break;
          }
          if (!pick.length) break; var fl = sum - sep * (pick.length - 1), sc = (len - sep * (pick.length - 1)) / fl, val = Math.abs(Math.log(sc)) * 3 + cost / pick.length; if (sc < 0.72) val += 9; if (!best || val < best.v) best = { v: val, pick: pick, sc: sc };
        }
        if (!best || best.sc < 0.72) return; var sc = Math.min(1.24, best.sc), wsum = 0; best.pick.forEach(function (w) { wsum += w.vars[0][0] * hm * sc; }); var g = best.pick.length > 1 ? Math.min(hm * 1.5, (len - wsum) / (best.pick.length - 1)) : 0, pos = off + (len - wsum - g * (best.pick.length - 1)) / 2;
        function get(z) { var f = Math.max(0, Math.min(idx.length - 1.0001, z / st)), i0 = f | 0, r = f - i0, i1 = idx[i0], i2 = idx[Math.min(idx.length - 1, i0 + 1)], p = P[i1], q2 = P[i2], sg = rev ? -1 : 1, tx = (t[i1][0] * (1 - r) + t[i2][0] * r) * sg, ty = (t[i1][1] * (1 - r) + t[i2][1] * r) * sg; return [p[0] * (1 - r) + q2[0] * r, p[1] * (1 - r) + q2[1] * r, tx, ty, u[i1] * (1 - r) + u[i2] * r]; }
        best.pick.forEach(function (w) {
          var wd = w.vars[0][0] * hm * sc, nu = Math.max(4, Math.ceil(wd / 5)), nv = 2, M = new Float32Array((nu + 1) * (nv + 1) * 2), o = 0, cap = 1e9; for (var iv = 0; iv <= nv; iv++) for (var iu = 0; iu <= nu; iu++) { var z = get(pos + wd * iu / nu), d = (iv / nv - 0.5) * 2 * z[4]; M[o++] = z[0] - z[3] * d; M[o++] = z[1] + z[2] * d; cap = Math.min(cap, 2 * z[4]); }
          items.push({ t: 'm', w: w.i, p: w.p, nu: nu, nv: nv, m: M, cap: cap }); used[w.i]++; pos += wd + g;
        });
        // Band im übrigen Motiv freihalten
        idx.forEach(function (i) { var r = h[i] + 1.5, x0 = Math.max(0, Math.floor(P[i][0] - r)), x1 = Math.min(W - 1, Math.ceil(P[i][0] + r)), y0 = Math.max(0, Math.floor(P[i][1] - r)), y1 = Math.min(H - 1, Math.ceil(P[i][1] + r)); for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) if ((x - P[i][0]) * (x - P[i][0]) + (y - P[i][1]) * (y - P[i][1]) <= r * r) mask.m[y * W + x] = 0; });
      }
    });
    return items;
  }
  /* genau ein Name für das Feld zwischen den Spulen: der, der es am besten füllt */
  function solo(B, list, gap) {
    var best = null; list.forEach(function (w) {
      w.vars.forEach(function (as, v) { var k = as.length, t = 0, mx = 0; as.forEach(function (a) { t += 1 / a; mx = Math.max(mx, a); }); var W = Math.min(B.w, (B.h - gap * (k - 1)) / t), H = W * t + gap * (k - 1), s = W * H * { 1: 1.35, 2: 1.12, 3: 1 }[w.p]; if (!best || s > best.s) best = { s: s, t: 'r', w: w.i, p: w.p, v: v, x: B.x + (B.w - W) / 2, y: B.y + (B.h - H) / 2, W: W, H: H, r: 0, solo: 1 }; });
    }); return best;
  }
  /* Rille: alle Namen gleich hoch, in einer Spirale vom Rand bis zum Etikett.
     Die Rille läuft als Schreiblinie unter den Namen und passt sich ihrer Höhe an. Kein Name berührt sie. */
  function spiral(S, words, geo, cfg) {
    var k = S.disc, G = words.map(function (w) { return geo[w.lines[0][0]]; }), up = 0, dn = 0, sum = 0, n = words.length;
    G.forEach(function (g) { up = Math.max(up, -g.box[1] / g.cap); dn = Math.max(dn, g.box[3] / g.cap); sum += (g.box[2] - g.box[0]) / g.cap; });
    var unter = Math.max(0, dn) + 0.17, luft = 0.2 * (0.8 + (cfg.gap || 4.2) / 21), pitch = up + unter + luft, sep = 0.62, R0 = k.r0, R1 = k.r1, hMax = (R0 - R1) / (pitch * 2.6), rep = 1, h;
    function capFor(r) { // Schrifthöhe, bei der alle Namen r-mal genau hineinpassen
      var lo = 1, hi = R0; for (var i = 0; i < 40; i++) { var m = (lo + hi) / 2; if (len(m) > r * (sum + sep * n) * m) lo = m; else hi = m; } return lo;
    }
    function ends(m) { return [R0 - up * m, R1 + (unter + 0.06) * m]; } // Radius der Grundlinie außen und innen
    function len(m) { var e = ends(m); return e[0] <= e[1] ? 0 : Math.PI * (e[0] * e[0] - e[1] * e[1]) / (pitch * m); }
    h = capFor(1); if (cfg.repeat === 'nein') h = Math.min(h, hMax); else { while (h > (cfg.repeat === 'ja' ? hMax * 0.62 : hMax) && rep < 60) h = capFor(++rep); }
    var e = ends(h), P = pitch * h / (2 * Math.PI), total = n * rep, L = len(h), g = (L - rep * sum * h) / total; if (cfg.repeat === 'nein' && g > h * 3) g = h * 3;
    // Bogenlänge -> Winkel: s = (a² - (a - P t)²) / (2 P)
    var a = e[0]; function th(s) { return (a - Math.sqrt(Math.max(0, a * a - 2 * P * s))) / P; }
    function pt(t, y) { var r = a - P * t - y; return k.p(k.cx + r * Math.sin(t), k.cy - r * Math.cos(t)); }
    var items = [], s = g / 2, nv = 2, ende = 0;
    for (var q = 0; q < total; q++) {
      var wi = q % n, gg = G[wi], sc = h / gg.cap, w = (gg.box[2] - gg.box[0]) * sc, t0 = th(s), t1 = th(s + w), nu = Math.max(4, Math.ceil(Math.abs(t1 - t0) / 0.045)), M = new Float32Array((nu + 1) * (nv + 1) * 2), o = 0;
      if (s + w > L + h) break;
      for (var iv = 0; iv <= nv; iv++) for (var iu = 0; iu <= nu; iu++) { var z = pt(th(s + w * iu / nu), (gg.box[1] + (gg.box[3] - gg.box[1]) * iv / nv) * sc); M[o++] = z[0]; M[o++] = z[1]; }
      items.push({ t: 'm', w: wi, p: words[wi].p, nu: nu, nv: nv, m: M, cap: h * S.u }); s += w + g; ende = t1;
    }
    var d = '', y0 = unter * h, T = Math.max(ende, th(L)) + 0.25; for (var t = 0; t <= T; t += 0.05) { if (a - P * t - y0 < R1 - 3) break; var c = pt(t, y0); d += (d ? 'L' : 'M') + Math.round(c[0] * 100) / 100 + ' ' + Math.round(c[1] * 100) / 100; }
    return { items: items, rille: { d: d, w: Math.max(1.3, Math.min(4, h * 0.05)) * S.u } };
  }
  function countUsed(D, words) { var s = {}; D.paths.forEach(function (p) { s[p.text] = 1; }); return words.filter(function (w) { return !s[w.text]; }).map(function (w) { return w.raw; }); }
  root.Core = { generate: generate, variantsOf: variantsOf, cancel: cancel };
})(window);
