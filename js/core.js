/* Silbenschnitt – verbindet Eingaben, Generator und Zeichnung (ohne Oberfläche) */
(function (root) {
  'use strict';
  var jobs = 0;
  /* cfg: {shape, rot, words:[{text,p}], font, bold, italic, upper, gap, repeat, seed, ms, minCap, variants} */
  function generate(cfg, onDone) {
    var id = ++jobs, S = Motif.prepShape(cfg.shape, cfg.rot || 0);
    return Motif.loadFonts(cfg.font, cfg.bold).then(function (fs) {
      var geo = {}, words = [], bad = [];
      cfg.words.forEach(function (w) {
        var t = String(w.text).trim().replace(/\s+/g, ' '); if (!t) return; if (cfg.upper) t = t.replace(/ß/g, 'ẞ').toLocaleUpperCase('de-DE').replace(/ẞ/g, 'SS');
        var q = Motif.clean(fs, t); if (q.bad) bad.push(t); t = q.t; if (!t) return;
        var lines = Motif.splits(t).filter(function (l) { return l.every(function (q) { if (!geo[q]) geo[q] = Motif.outline(fs, q, cfg.italic); return geo[q]; }); });
        if (lines.length) words.push({ text: t, p: w.p, lines: lines });
      });
      if (!words.length) throw new Error(bad.length ? 'Diese Schriftzeichen kennt keine der Schriften.' : 'Gib mindestens einen Namen ein.');
      var gap = cfg.gap || 4.5, mask = Motif.shapeMask(S, gap), list = words.map(function (w, i) { return { i: i, p: w.p, vars: w.lines.map(function (l) { return l.map(function (t) { return geo[t].a; }); }) }; });
      var res = {};
      return Promise.all((cfg.variants || ['klar', 'kontur', 'mosaik']).map(function (v, n) {
        return new Promise(function (ok, no) {
          var k = new Worker('js/engine.js'); k.onmessage = function (e) { k.terminate(); var r = e.data; if (r.error === 'leer') { no(new Error('Die Form ist zu klein für Namen.')); return; } if (r.error) { no(new Error(r.error)); return; } var D = { S: S, gap: gap, faux: fs.faux, variant: v, words: words, paths: Motif.buildPaths(r.items, words, geo, gap) }; D.used = countUsed(D, words); D.bad = bad; res[v] = D; if (onDone) onDone(v, D); ok(); };
          k.onerror = function (e) { k.terminate(); no(new Error(e.message || 'Generator konnte nicht starten')); };
          k.postMessage({ id: id, variant: v, W: mask.W, H: mask.H, mask: mask.m, words: list, gap: gap, pad: gap + 1.5, seed: (cfg.seed || 1) * 97 + n * 13, ms: cfg.ms || 4000, repeat: cfg.repeat || 'auto', minCap: cfg.minCap || 8 });
        });
      })).then(function () { return res; });
    });
  }
  function countUsed(D, words) { var s = {}; D.paths.forEach(function (p) { s[p.text] = 1; }); return words.filter(function (w) { return !s[w.text]; }).map(function (w) { return w.text; }); }
  root.Core = { generate: generate };
})(window);
