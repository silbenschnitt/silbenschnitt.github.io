/* Silbenschnitt – verbindet Eingaben, Generator und Zeichnung (ohne Oberfläche) */
(function (root) {
  'use strict';
  var jobs = 0;
  function variantsOf(shape) { return shape && shape.disc ? ['rille', 'klar', 'kontur', 'mosaik'] : ['klar', 'kontur', 'mosaik']; }
  /* cfg: {shape, form:{rot,tilt,flip,stretch,grow}, det, words:[{text,p}], font, bold, italic, upper, gap, repeat, seed, ms, minCap, variants} */
  function generate(cfg, onDone) {
    var id = ++jobs, S = Motif.prepShape(cfg.shape, cfg.form);
    return Motif.loadFonts(cfg.font, cfg.bold).then(function (fs) {
      var geo = {}, words = [], bad = [];
      cfg.words.forEach(function (w) {
        var t = String(w.text).trim().replace(/\s+/g, ' '), raw = t; if (!t) return; if (cfg.upper) t = t.replace(/ß/g, 'ẞ').toLocaleUpperCase('de-DE').replace(/ẞ/g, 'SS');
        var q = Motif.clean(fs, t); if (q.bad) bad.push(t); t = q.t; if (!t) return;
        var lines = Motif.splits(t).filter(function (l) { return l.every(function (q) { if (!geo[q]) geo[q] = Motif.outline(fs, q, cfg.italic); return geo[q]; }); });
        if (lines.length) words.push({ text: t, raw: raw, p: w.p, lines: lines });
      });
      if (!words.length) throw new Error(bad.length ? 'Diese Schriftzeichen kennt keine der Schriften.' : 'Gib mindestens einen Namen ein.');
      var gap = cfg.gap || 4.5, list = words.map(function (w, i) { return { i: i, p: w.p, vars: w.lines.map(function (l) { return l.map(function (t) { return geo[t].a; }); }) }; }), one = null;
      if (S.solo) { one = solo(S.solo, list, gap); if (one && list.length > 1) list = list.filter(function (w) { return w.i !== one.w; }); }
      // Schmale Striche (Schriftzüge, Beine, Hälse): Abstände und kleinste Schrift passen sich der Strichbreite an
      var probe = Motif.shapeMask(S, 0, cfg.det || 'dezent', false), pm = probe.m, ar = 0, ra = 0, pi, pw = probe.W; for (pi = pw; pi < pm.length - pw; pi++) if (pm[pi]) { ar++; if (!pm[pi - 1] || !pm[pi + 1] || !pm[pi - pw] || !pm[pi + pw]) ra++; }
      var strich = ra ? 2 * ar / ra : 100, minCap = cfg.minCap || 8; if (strich < 62) { var enger = Math.max(0.34, strich / 62); gap *= enger; minCap = Math.max(4, minCap * enger); }
      var mask = Motif.shapeMask(S, gap, cfg.det || 'dezent', !!one), res = {}, all = variantsOf(cfg.shape), vs = (cfg.variants || all).filter(function (v) { return all.indexOf(v) >= 0; }); if (!vs.length) vs = [all[0]];
      function finish(v, items) { if (one) items = [one].concat(items); var D = { S: S, gap: gap, faux: fs.faux, fs: fs, variant: v, words: words, paths: Motif.buildPaths(items, words, geo, gap) }; D.used = countUsed(D, words); D.bad = bad; res[v] = D; if (onDone) onDone(v, D); }
      return Promise.all(vs.map(function (v, n) {
        if (v === 'rille') { finish(v, spiral(S, words, geo, cfg)); return null; }
        return new Promise(function (ok, no) {
          var k = new Worker('js/engine.js?v=2'); k.onmessage = function (e) { k.terminate(); var r = e.data; if (r.error === 'leer') { no(new Error('Die Form ist zu klein für Namen.')); return; } if (r.error) { no(new Error(r.error)); return; } finish(v, r.items); ok(); };
          k.onerror = function (e) { k.terminate(); no(new Error(e.message || 'Generator konnte nicht starten')); };
          k.postMessage({ id: id, variant: v, W: mask.W, H: mask.H, mask: mask.m, words: list, gap: gap, pad: gap + 1.5, seed: (cfg.seed || 1) * 97 + n * 13, ms: cfg.ms || 4000, repeat: cfg.repeat || 'auto', minCap: minCap });
        });
      })).then(function () { return res; });
    });
  }
  /* genau ein Name für das Feld zwischen den Spulen: der, der es am besten füllt */
  function solo(B, list, gap) {
    var best = null; list.forEach(function (w) {
      w.vars.forEach(function (as, v) { var k = as.length, t = 0, mx = 0; as.forEach(function (a) { t += 1 / a; mx = Math.max(mx, a); }); var W = Math.min(B.w, (B.h - gap * (k - 1)) / t), H = W * t + gap * (k - 1), s = W * H * { 1: 1.35, 2: 1.12, 3: 1 }[w.p]; if (!best || s > best.s) best = { s: s, t: 'r', w: w.i, p: w.p, v: v, x: B.x + (B.w - W) / 2, y: B.y + (B.h - H) / 2, W: W, H: H, r: 0, solo: 1 }; });
    }); return best;
  }
  /* Rille: alle Namen gleich hoch, in einer Spirale vom Rand bis zum Etikett */
  function spiral(S, words, geo, cfg) {
    var k = S.disc, G = words.map(function (w) { return geo[w.lines[0][0]]; }), up = 0, dn = 0, sum = 0, n = words.length;
    G.forEach(function (g) { up = Math.max(up, -g.box[1] / g.cap); dn = Math.max(dn, g.box[3] / g.cap); sum += (g.box[2] - g.box[0]) / g.cap; });
    var pitch = Math.max(1.24, (up + dn) * 1.05 + 0.1) * (0.94 + (cfg.gap || 4.2) / 70), sep = 0.62, R0 = k.r0, R1 = k.r1, hMax = (R0 - R1) / (pitch * 2.6), rep = 1, h;
    function capFor(r) { // Schrifthöhe, bei der alle Namen r-mal genau hineinpassen
      var lo = 1, hi = R0; for (var i = 0; i < 40; i++) { var m = (lo + hi) / 2; if (len(m) > r * (sum + sep * n) * m) lo = m; else hi = m; } return lo;
    }
    function ends(m) { return [R0 - up * m, R1 + dn * m]; } // Radius der Grundlinie außen und innen
    function len(m) { var e = ends(m); return e[0] <= e[1] ? 0 : Math.PI * (e[0] * e[0] - e[1] * e[1]) / (pitch * m); }
    h = capFor(1); if (cfg.repeat === 'nein') h = Math.min(h, hMax); else { while (h > (cfg.repeat === 'ja' ? hMax * 0.62 : hMax) && rep < 60) h = capFor(++rep); }
    var e = ends(h), P = pitch * h / (2 * Math.PI), total = n * rep, L = len(h), g = (L - rep * sum * h) / total; if (cfg.repeat === 'nein' && g > h * 3) g = h * 3;
    // Bogenlänge -> Winkel: s = (a² - (a - P t)²) / (2 P)
    var a = e[0]; function th(s) { return (a - Math.sqrt(Math.max(0, a * a - 2 * P * s))) / P; }
    var items = [], s = g / 2, nv = 2;
    for (var q = 0; q < total; q++) {
      var wi = q % n, gg = G[wi], sc = h / gg.cap, w = (gg.box[2] - gg.box[0]) * sc, t0 = th(s), t1 = th(s + w), nu = Math.max(4, Math.ceil(Math.abs(t1 - t0) / 0.045)), M = new Float32Array((nu + 1) * (nv + 1) * 2), o = 0;
      if (s + w > L + h) break;
      for (var iv = 0; iv <= nv; iv++) for (var iu = 0; iu <= nu; iu++) { var t = th(s + w * iu / nu), y = (gg.box[1] + (gg.box[3] - gg.box[1]) * iv / nv) * sc, r = a - P * t - y, z = k.p(k.cx + r * Math.sin(t), k.cy - r * Math.cos(t)); M[o++] = z[0]; M[o++] = z[1]; }
      items.push({ t: 'm', w: wi, p: words[wi].p, nu: nu, nv: nv, m: M, cap: h * S.u }); s += w + g;
    }
    return items;
  }
  function countUsed(D, words) { var s = {}; D.paths.forEach(function (p) { s[p.text] = 1; }); return words.filter(function (w) { return !s[w.text]; }).map(function (w) { return w.raw; }); }
  root.Core = { generate: generate, variantsOf: variantsOf };
})(window);
