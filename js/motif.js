/* Silbenschnitt – Schriften, Formen, Motiv zeichnen und als SVG ausgeben */
(function (root) {
  'use strict';
  var FONTS = [
    { id: 'anton', name: 'Anton', n: 'anton-400', b: null, art: 'kräftig und schmal' },
    { id: 'bebas', name: 'Bebas Neue', n: 'bebas-neue-400', b: null, art: 'klar und schmal' },
    { id: 'oswald', name: 'Oswald', n: 'oswald-400', b: 'oswald-700', art: 'sachlich' },
    { id: 'montserrat', name: 'Montserrat', n: 'montserrat-500', b: 'montserrat-900', art: 'modern' },
    { id: 'archivo', name: 'Archivo Black', n: 'archivo-black-400', b: null, art: 'breit und stark' },
    { id: 'dela', name: 'Dela Gothic One', n: 'dela-gothic-one-400', b: null, art: 'wuchtig' },
    { id: 'alfa', name: 'Alfa Slab One', n: 'alfa-slab-one-400', b: null, art: 'Plakatschrift' },
    { id: 'abril', name: 'Abril Fatface', n: 'abril-fatface-400', b: null, art: 'elegant' },
    { id: 'playfair', name: 'Playfair Display', n: 'playfair-display-500', b: 'playfair-display-900', art: 'literarisch' },
    { id: 'cinzel', name: 'Cinzel', n: 'cinzel-500', b: 'cinzel-900', art: 'klassisch' },
    { id: 'righteous', name: 'Righteous', n: 'righteous-400', b: null, art: 'retro' },
    { id: 'lobster', name: 'Lobster', n: 'lobster-400', b: null, art: 'geschwungen' },
    { id: 'bangers', name: 'Bangers', n: 'bangers-400', b: null, art: 'Comic' },
    { id: 'marker', name: 'Permanent Marker', n: 'permanent-marker-400', b: null, art: 'Filzstift' },
    { id: 'caveat', name: 'Caveat', n: 'caveat-500', b: 'caveat-700', art: 'Handschrift' },
    { id: 'fredoka', name: 'Fredoka', n: 'fredoka-400', b: 'fredoka-700', art: 'rund, für Kinder' },
    { id: 'special', name: 'Special Elite', n: 'special-elite-400', b: null, art: 'Schreibmaschine' }
  ];
  var cache = {};
  function loadFile(f) {
    if (!cache[f]) cache[f] = fetch('fonts/' + f + '.ttf').then(function (r) { if (!r.ok) throw new Error('Schrift ' + f + ' nicht gefunden'); return r.arrayBuffer(); }).then(function (b) { return root.opentype.parse(b); }).catch(function (e) { delete cache[f]; throw e; });
    return cache[f];
  }
  function getFont(id) { for (var i = 0; i < FONTS.length; i++) if (FONTS[i].id === id) return FONTS[i]; return FONTS[0]; }
  /* liefert Schrift + Ersatzschriften für seltene Zeichen */
  function loadFonts(id, bold) {
    var F = getFont(id), main = bold && F.b ? F.b : F.n;
    return Promise.all([loadFile(main), loadFile('montserrat-900'), loadFile('oswald-700')]).then(function (a) { return { main: a[0], alt: a.slice(1), faux: bold && !F.b }; });
  }
  function covers(font, t) { for (var i = 0, a = Array.from(t); i < a.length; i++) if (a[i] !== ' ' && font.charToGlyphIndex(a[i]) === 0) return false; return true; }

  /* Zeichen entfernen, die keine der Schriften kennt */
  function clean(fs, t) { var all = [fs.main].concat(fs.alt), i; for (i = 0; i < all.length; i++) if (covers(all[i], t)) return { t: t, bad: '' }; var ok = '', bad = ''; Array.from(t).forEach(function (c) { if (c === ' ' || covers(fs.alt[0], c)) ok += c; else bad += c; }); return { t: ok.trim().replace(/\s+/g, ' '), bad: bad }; }

  /* Text -> Kontur, auf die eigene Umrissbox normiert (0..1) */
  function outline(fs, text, italic) {
    var font = fs.main; if (!covers(font, text)) { for (var i = 0; i < fs.alt.length; i++) if (covers(fs.alt[i], text)) { font = fs.alt[i]; break; } }
    var cmds = font.getPath(text, 0, 0, 1000, { kerning: true }).commands, sk = italic ? 0.21 : 0;
    var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, out = [], px = 0, py = 0;
    function b(x, y) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    function X(x, y) { return x - y * sk; }
    cmds.forEach(function (c) {
      if (c.type === 'Z') { out.push(['Z']); return; }
      var o = [c.type];
      if (c.x1 !== undefined) o.push(X(c.x1, c.y1), c.y1); if (c.x2 !== undefined) o.push(X(c.x2, c.y2), c.y2);
      o.push(X(c.x, c.y), c.y); out.push(o);
      var ex = o[o.length - 2], ey = o[o.length - 1];
      if (c.type === 'Q' || c.type === 'C') for (var t = 0.125; t < 1; t += 0.125) {
        var m = 1 - t; if (c.type === 'Q') b(m * m * px + 2 * m * t * o[1] + t * t * ex, m * m * py + 2 * m * t * o[2] + t * t * ey);
        else b(m * m * m * px + 3 * m * m * t * o[1] + 3 * m * t * t * o[3] + t * t * t * ex, m * m * m * py + 3 * m * m * t * o[2] + 3 * m * t * t * o[4] + t * t * t * ey);
      }
      b(ex, ey); px = ex; py = ey;
    });
    if (x1 <= x0 || y1 <= y0) return null;
    var w = x1 - x0, h = y1 - y0;
    out.forEach(function (o) { for (var i = 1; i < o.length; i += 2) { o[i] = (o[i] - x0) / w; o[i + 1] = (o[i + 1] - y0) / h; } });
    return { c: out, a: w / h };
  }
  function splits(t) {
    var v = [[t]], w = t.split(/\s+/); if (w.length < 2) { var h = t.split('-'); if (h.length === 2 && h[0].length > 2 && h[1].length > 2) v.push([h[0] + '-', h[1]]); return v; }
    var best = null, bv = 1e9; for (var i = 1; i < w.length; i++) { var a = w.slice(0, i).join(' '), b = w.slice(i).join(' '), q = Math.max(a.length, b.length) / Math.min(a.length, b.length); if (q < bv) { bv = q; best = [a, b]; } }
    if (bv < 2.6) v.push(best);
    if (w.length >= 3 && t.length > 14) { var L = t.length / 3, l = [[], [], []], k = 0; w.forEach(function (x, i) { if (k < 2 && l[k].length && (l[k].join(' ').length + x.length / 2 > L || w.length - i <= 2 - k)) k++; l[k].push(x); }); l = l.map(function (x) { return x.join(' '); }); if (l[2]) { var mn = Math.min(l[0].length, l[1].length, l[2].length), mx = Math.max(l[0].length, l[1].length, l[2].length); if (mx / mn < 2.4) v.push(l); } }
    return v;
  }

  /* ---- Form vorbereiten: längste Seite = 1000 Einheiten ---- */
  function prepShape(s, rot) {
    var w = s.w, h = s.h, u = 1000 / Math.max(w, h), W = w * u, H = h * u, m = [u, 0, 0, u, 0, 0], t;
    if (rot === 90) { m = [0, u, -u, 0, H, 0]; t = W; W = H; H = t; } else if (rot === 270) { m = [0, -u, u, 0, 0, W]; t = W; W = H; H = t; }
    function P(d) { return new Path2D(d); }
    return { W: W, H: H, m: m, u: u, out: s.out.map(P), cut: s.cut.map(P), line: s.line.map(function (l) { return [P(l[0]), l[1]]; }), raw: s };
  }
  function shapeMask(S, gap) {
    var W = Math.ceil(S.W), H = Math.ceil(S.H), c = document.createElement('canvas'); c.width = W; c.height = H; var x = c.getContext('2d', { willReadFrequently: true });
    x.setTransform.apply(x, S.m); x.fillStyle = '#000'; S.out.forEach(function (p) { x.fill(p); });
    x.globalCompositeOperation = 'destination-out'; x.lineJoin = 'round'; x.lineCap = 'round';
    S.cut.forEach(function (p) { x.fill(p); x.lineWidth = (gap * 2.4 + 4) / S.u; x.stroke(p); });
    S.line.forEach(function (l) { x.lineWidth = l[1] + gap * 2.2 / S.u; x.stroke(l[0]); });
    var d = x.getImageData(0, 0, W, H).data, m = new Uint8Array(W * H); for (var i = 0; i < m.length; i++) m[i] = d[i * 4 + 3] > 140 ? 1 : 0;
    return { m: m, W: W, H: H };
  }

  /* ---- Ergebnis des Generators in Pfade umwandeln ---- */
  function n2(v) { return Math.round(v * 100) / 100; }
  function buildPaths(items, words, geo, gap) {
    return items.map(function (it) {
      var w = words[it.w], d = '', y0 = 1e9, y1 = -1e9, cap;
      function pt(x, y) { if (y < y0) y0 = y; if (y > y1) y1 = y; return n2(x) + ' ' + n2(y); }
      if (it.t === 'r') {
        var ln = w.lines[it.v], k = ln.length, wd = it.r ? it.H : it.W, ht = (it.r ? it.W : it.H) - gap * (k - 1), s = 0, y = 0; cap = 1e9;
        ln.forEach(function (t) { s += 1 / geo[t].a; });
        ln.forEach(function (t) {
          var g = geo[t], h = ht / g.a / s; if (h < cap) cap = h;
          g.c.forEach(function (c) {
            d += c[0]; for (var i = 1; i < c.length; i += 2) { var U = c[i] * wd, V = y + c[i + 1] * h; d += (i > 1 ? ' ' : '') + (it.r ? pt(it.x + V, it.y + it.H - U) : pt(it.x + U, it.y + V)); }
          }); y += h + gap;
        });
      } else {
        var g = geo[w.lines[0][0]], M = it.m, nu = it.nu, nv = it.nv, cx = 0, cy = 0, sx = 0, sy = 0; cap = it.cap;
        var map = function (u, v) {
          u = Math.max(0, Math.min(1, u)) * nu; v = Math.max(0, Math.min(1, v)) * nv; var i = Math.min(nu - 1, u | 0), j = Math.min(nv - 1, v | 0), fu = u - i, fv = v - j, a = (j * (nu + 1) + i) * 2, b = a + (nu + 1) * 2;
          return pt((M[a] * (1 - fu) + M[a + 2] * fu) * (1 - fv) + (M[b] * (1 - fu) + M[b + 2] * fu) * fv, (M[a + 1] * (1 - fu) + M[a + 3] * fu) * (1 - fv) + (M[b + 1] * (1 - fu) + M[b + 3] * fu) * fv);
        };
        var line = function (x, y) { var L = Math.hypot((x - cx) * g.a, y - cy), n = Math.max(1, Math.ceil(L / 0.16)); for (var i = 1; i <= n; i++) d += 'L' + map(cx + (x - cx) * i / n, cy + (y - cy) * i / n); cx = x; cy = y; };
        g.c.forEach(function (c) {
          if (c[0] === 'M') { cx = sx = c[1]; cy = sy = c[2]; d += 'M' + map(cx, cy); }
          else if (c[0] === 'L') line(c[1], c[2]);
          else if (c[0] === 'Z') { line(sx, sy); d += 'Z'; }
          else {
            var N = 7; for (var i = 1; i <= N; i++) { var t = i / N, m = 1 - t; if (c[0] === 'Q') d += 'L' + map(m * m * cx + 2 * m * t * c[1] + t * t * c[3], m * m * cy + 2 * m * t * c[2] + t * t * c[4]); else d += 'L' + map(m * m * m * cx + 3 * m * m * t * c[1] + 3 * m * t * t * c[3] + t * t * t * c[5], m * m * m * cy + 3 * m * m * t * c[2] + 3 * m * t * t * c[4] + t * t * t * c[6]); }
            cx = c[c.length - 2]; cy = c[c.length - 1];
          }
        });
      }
      return { d: d, path: new Path2D(d), p: it.p, cap: cap, y0: y0, y1: y1, text: w.text };
    });
  }

  /* ---- Zeichnen ----
     ctx-Koordinaten: Motiv beginnt bei (x,y), sc = Pixel je Einheit; Kontur ragt um cw nach außen */
  var layers = {};
  function layer(k, w, h) { var c = layers[k] || (layers[k] = document.createElement('canvas')); if (c.width !== w) c.width = w; if (c.height !== h) c.height = h; var x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.clearRect(0, 0, w, h); return x; }
  function pad(st) { return st.contour ? st.contourW : 0; }
  function imgBox(D, st) { var im = st.img, iw = im.width, ih = im.height, k = Math.max(D.S.W / iw, D.S.H / ih) * (st.imgZoom || 1), w = iw * k, h = ih * k; return { x: (D.S.W - w) * (st.imgX === undefined ? 0.5 : st.imgX), y: (D.S.H - h) * (st.imgY === undefined ? 0.5 : st.imgY), w: w, h: h }; }
  function colorOf(st, p) { return p === 1 ? st.t1 : p === 2 ? st.t2 : st.t3; }
  function grad(x, D, st) { var a = (st.angle || 0) * Math.PI / 180, cx = D.S.W / 2, cy = D.S.H / 2, r = (Math.abs(Math.sin(a)) * D.S.W + Math.abs(Math.cos(a)) * D.S.H) / 2, g = x.createLinearGradient(cx - Math.sin(a) * r, cy - Math.cos(a) * r, cx + Math.sin(a) * r, cy + Math.cos(a) * r); g.addColorStop(0, st.bg1); g.addColorStop(1, st.bg2); return g; }
  function draw(ctx, D, st, ox, oy, sc, opt) {
    opt = opt || {}; var cw = ctx.canvas.width, ch = ctx.canvas.height, S = D.S, x = layer('a', cw, ch), mono = opt.mono;
    function unit(c) { c.setTransform(sc, 0, 0, sc, ox, oy); }
    function shp(c) { unit(c); c.transform.apply(c, S.m); }
    var tp = opt.y0 !== undefined ? (opt.y0 - oy) / sc : -1e9, bt = opt.y1 !== undefined ? (opt.y1 - oy) / sc : 1e9;
    x.lineJoin = 'round'; x.lineCap = 'round'; shp(x);
    if (st.contour) { x.strokeStyle = mono || st.contourC; x.lineWidth = 2 * st.contourW / S.u; S.out.forEach(function (p) { x.stroke(p); }); }
    if (st.bgMode === 'ohne') { x.globalCompositeOperation = 'destination-out'; S.out.forEach(function (p) { x.fill(p); }); x.globalCompositeOperation = 'source-over'; }
    else {
      var b = x, own = st.bgMode === 'bild' && st.img && !mono; if (own) { b = layer('b', cw, ch); shp(b); }
      if (st.bgMode === 'verlauf' && !mono) { // Verlauf im Motivraum
        b = layer('b', cw, ch); shp(b); b.fillStyle = '#000'; S.out.forEach(function (p) { b.fill(p); }); unit(b); b.globalCompositeOperation = 'source-atop'; b.fillStyle = grad(b, D, st); b.fillRect(-5, -5, S.W + 10, S.H + 10); own = true;
      } else {
        b.fillStyle = mono || st.bg1; S.out.forEach(function (p) { b.fill(p); });
        if (own) { unit(b); b.globalCompositeOperation = 'source-atop'; var q = imgBox(D, st); b.imageSmoothingQuality = 'high'; b.drawImage(st.img, q.x, q.y, q.w, q.h); if (st.imgDim) { b.fillStyle = st.dimC || '#000'; b.globalAlpha = Math.abs(st.imgDim); b.fillRect(-5, -5, S.W + 10, S.H + 10); b.globalAlpha = 1; } }
      }
      if (own) { x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(b.canvas, 0, 0); }
    }
    shp(x);
    S.cut.forEach(function (p) { x.globalCompositeOperation = 'destination-out'; x.fillStyle = '#000'; x.fill(p); x.globalCompositeOperation = 'source-over'; if (st.contour) { x.strokeStyle = mono || st.contourC; x.lineWidth = st.contourW * 0.8 / S.u; x.stroke(p); } });
    S.line.forEach(function (l) { x.lineWidth = l[1]; if (st.contour) { x.strokeStyle = mono || st.contourC; x.globalCompositeOperation = 'source-atop'; } else x.globalCompositeOperation = 'destination-out'; x.stroke(l[0]); x.globalCompositeOperation = 'source-over'; });
    var tx = x, inText = st.bgMode2 === 'schrift' && st.img && !mono; if (inText) tx = layer('b', cw, ch);
    unit(tx); tx.lineJoin = 'round';
    (D.paths || []).forEach(function (w) { if (w.y1 < tp - 6 || w.y0 > bt + 6) return; var c = mono || (inText ? '#000' : colorOf(st, w.p)); tx.fillStyle = c; tx.fill(w.path); if (D.faux) { tx.strokeStyle = c; tx.lineWidth = Math.min(w.cap * 0.055, D.gap * 1.1); tx.stroke(w.path); } });
    if (inText) { tx.globalCompositeOperation = 'source-atop'; var z = imgBox(D, st); tx.drawImage(st.img, z.x, z.y, z.w, z.h); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(tx.canvas, 0, 0); }
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(x.canvas, 0, 0); ctx.restore();
  }
  /* Motiv als eigenes Bild mit transparentem Grund, Höhe/Breite in Pixeln einschließlich Kontur */
  function toCanvas(D, st, pxPerUnit) {
    var p = pad(st) + 1, c = document.createElement('canvas'); c.width = Math.max(2, Math.round((D.S.W + 2 * p) * pxPerUnit)); c.height = Math.max(2, Math.round((D.S.H + 2 * p) * pxPerUnit));
    draw(c.getContext('2d'), D, st, p * pxPerUnit, p * pxPerUnit, pxPerUnit); return c;
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function toSVG(D, st, mmPerUnit, imgData, page) {
    var S = D.S, p = pad(st), W = S.W + 2 * p, H = S.H + 2 * p, raw = S.raw, tr = 'matrix(' + S.m.map(function (v) { return Math.round(v * 1e5) / 1e5; }).join(' ') + ')', o = [], cu = S.u;
    var hasMask = raw.cut.length || (raw.line.length && !st.contour);
    var defs = '<clipPath id="form">' + raw.out.map(function (d) { return '<path transform="' + tr + '" d="' + d + '"/>'; }).join('') + '</clipPath>';
    if (hasMask) defs += '<mask id="frei" maskUnits="userSpaceOnUse" x="-60" y="-60" width="' + n2(S.W + 120) + '" height="' + n2(S.H + 120) + '"><rect x="-60" y="-60" width="' + n2(S.W + 120) + '" height="' + n2(S.H + 120) + '" fill="#fff"/><g transform="' + tr + '" fill="#000">' + raw.cut.map(function (d) { return '<path d="' + d + '"/>'; }).join('') + (st.contour ? '' : raw.line.map(function (l) { return '<path d="' + l[0] + '" fill="none" stroke="#000" stroke-width="' + l[1] + '" stroke-linecap="round"/>'; }).join('')) + '</g></mask>';
    if (st.bgMode === 'ohne') defs += '<mask id="aussen" maskUnits="userSpaceOnUse" x="-60" y="-60" width="' + n2(S.W + 120) + '" height="' + n2(S.H + 120) + '"><rect x="-60" y="-60" width="' + n2(S.W + 120) + '" height="' + n2(S.H + 120) + '" fill="#fff"/><g transform="' + tr + '" fill="#000">' + raw.out.map(function (d) { return '<path d="' + d + '"/>'; }).join('') + '</g></mask>';
    var a = (st.angle || 0) * Math.PI / 180, r = (Math.abs(Math.sin(a)) * S.W + Math.abs(Math.cos(a)) * S.H) / 2;
    if (st.bgMode === 'verlauf') defs += '<linearGradient id="verlauf" gradientUnits="userSpaceOnUse" x1="' + n2(S.W / 2 - Math.sin(a) * r) + '" y1="' + n2(S.H / 2 - Math.cos(a) * r) + '" x2="' + n2(S.W / 2 + Math.sin(a) * r) + '" y2="' + n2(S.H / 2 + Math.cos(a) * r) + '"><stop offset="0" stop-color="' + st.bg1 + '"/><stop offset="1" stop-color="' + st.bg2 + '"/></linearGradient>';
    var inText = st.bgMode2 === 'schrift' && imgData; if (inText) defs += '<clipPath id="schrift">' + D.paths.map(function (w) { return '<path d="' + w.d + '"/>'; }).join('') + '</clipPath>';
    if (st.contour) o.push('<g transform="' + tr + '" fill="none" stroke="' + st.contourC + '" stroke-width="' + n2(2 * st.contourW / cu) + '" stroke-linejoin="round"' + '>' + raw.out.map(function (d) { return '<path d="' + d + '"/>'; }).join('') + '</g>');
    if (st.bgMode === 'ohne' && o.length) o[0] = '<g mask="url(#aussen)">' + o[0] + '</g>';
    if (st.bgMode !== 'ohne') {
      var f = '<rect x="-2" y="-2" width="' + n2(S.W + 4) + '" height="' + n2(S.H + 4) + '" fill="' + (st.bgMode === 'verlauf' ? 'url(#verlauf)' : st.bg1) + '"/>';
      if (st.bgMode === 'bild' && imgData) { var q = imgBox(D, st); f += '<image href="' + imgData + '" x="' + n2(q.x) + '" y="' + n2(q.y) + '" width="' + n2(q.w) + '" height="' + n2(q.h) + '" preserveAspectRatio="none"/>'; if (st.imgDim) f += '<rect x="-2" y="-2" width="' + n2(S.W + 4) + '" height="' + n2(S.H + 4) + '" fill="' + (st.dimC || '#000') + '" opacity="' + Math.abs(st.imgDim) + '"/>'; }
      o.push('<g clip-path="url(#form)">' + f + '</g>');
    }
    var body = hasMask ? '<g mask="url(#frei)">' + o.join('') + '</g>' : o.join('');
    if (st.contour) body += '<g transform="' + tr + '" fill="none" stroke="' + st.contourC + '" stroke-linejoin="round" stroke-linecap="round">' + raw.cut.map(function (d) { return '<path d="' + d + '" stroke-width="' + n2(st.contourW * 0.8 / cu) + '"/>'; }).join('') + '</g><g clip-path="url(#form)"><g transform="' + tr + '" fill="none" stroke="' + st.contourC + '" stroke-linejoin="round" stroke-linecap="round">' + raw.line.map(function (l) { return '<path d="' + l[0] + '" stroke-width="' + l[1] + '"/>'; }).join('') + '</g></g>';
    var txt = D.paths.map(function (w) { var c = colorOf(st, w.p); return '<path d="' + w.d + '" fill="' + c + '"' + (D.faux ? ' stroke="' + c + '" stroke-width="' + n2(Math.min(w.cap * 0.055, D.gap * 1.1)) + '" stroke-linejoin="round"' : '') + '><title>' + esc(w.text) + '</title></path>'; }).join('\n');
    if (inText) { var z = imgBox(D, st); txt = '<g clip-path="url(#schrift)"><image href="' + imgData + '" x="' + n2(z.x) + '" y="' + n2(z.y) + '" width="' + n2(z.w) + '" height="' + n2(z.h) + '" preserveAspectRatio="none"/></g>'; }
    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + n2(W * mmPerUnit) + 'mm" height="' + n2(H * mmPerUnit) + 'mm" viewBox="' + n2(-p) + ' ' + n2(-p) + ' ' + n2(W) + ' ' + n2(H) + '"><defs>' + defs + '</defs>' + body + '\n' + txt + '</svg>';
  }

  /* ---- Eigene Form: Bild -> Umrisspfad ---- */
  function traceImage(img) {
    var N = 420, k = N / Math.max(img.width, img.height), w = Math.max(8, Math.round(img.width * k)), h = Math.max(8, Math.round(img.height * k)), W = w + 4, H = h + 4, c = document.createElement('canvas'); c.width = W; c.height = H;
    var x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(img, 2, 2, w, h); var d = x.getImageData(0, 0, W, H).data, i, a = 0, n = W * H, f = new Float32Array(n);
    for (i = 0; i < n; i++) if (d[i * 4 + 3] < 128) a++;
    var alpha = a > n * 0.06 + (W * H - w * h);
    if (alpha) for (i = 0; i < n; i++) f[i] = d[i * 4 + 3] / 255;
    else { // Hintergrundfarbe aus den Ecken bestimmen
      var ref = [0, 0, 0]; [[3, 3], [W - 4, 3], [3, H - 4], [W - 4, H - 4]].forEach(function (q) { var o = (q[1] * W + q[0]) * 4; for (var j = 0; j < 3; j++) ref[j] += d[o + j] / 4; });
      for (i = 0; i < n; i++) { var X = i % W, Y = (i / W) | 0; if (X < 2 || Y < 2 || X >= W - 2 || Y >= H - 2) { f[i] = 0; continue; } var e = Math.hypot(d[i * 4] - ref[0], d[i * 4 + 1] - ref[1], d[i * 4 + 2] - ref[2]); f[i] = Math.min(1, e / 120); }
    }
    // weichzeichnen
    for (var ps = 0; ps < 2; ps++) { var g = new Float32Array(n); for (var y = 1; y < H - 1; y++) for (var xx = 1; xx < W - 1; xx++) { i = y * W + xx; g[i] = (f[i] * 4 + (f[i - 1] + f[i + 1] + f[i - W] + f[i + W]) * 2 + f[i - W - 1] + f[i - W + 1] + f[i + W - 1] + f[i + W + 1]) / 16; } f = g; }
    // Marching Squares, Segmente verketten
    var seg = {}, T = 0.5; function key(p) { return Math.round(p[0] * 50) + '_' + Math.round(p[1] * 50); }
    for (y = 0; y < H - 1; y++) for (xx = 0; xx < W - 1; xx++) {
      var A = f[y * W + xx], B = f[y * W + xx + 1], C = f[(y + 1) * W + xx + 1], E = f[(y + 1) * W + xx], s = (A > T ? 8 : 0) | (B > T ? 4 : 0) | (C > T ? 2 : 0) | (E > T ? 1 : 0); if (!s || s === 15) continue;
      var t = [xx + (T - A) / (B - A), y], r = [xx + 1, y + (T - B) / (C - B)], b = [xx + (T - E) / (C - E), y + 1], l = [xx, y + (T - A) / (E - A)], q = { 1: [[b, l]], 2: [[r, b]], 3: [[r, l]], 4: [[t, r]], 5: [[t, l], [b, r]], 6: [[t, b]], 7: [[t, l]], 8: [[l, t]], 9: [[b, t]], 10: [[l, b], [r, t]], 11: [[r, t]], 12: [[l, r]], 13: [[b, r]], 14: [[l, b]] }[s];
      q.forEach(function (z) { seg[key(z[0])] = z; });
    }
    var loops = [], ks; while ((ks = Object.keys(seg)).length) { var z = seg[ks[0]], L = [], g2 = 0; while (z && g2++ < 40000) { delete seg[key(z[0])]; L.push(z[0]); z = seg[key(z[1])]; } if (L.length > 24) loops.push(L); }
    function ar(L) { var s = 0; for (var i = 0; i < L.length; i++) { var p = L[i], q = L[(i + 1) % L.length]; s += p[0] * q[1] - q[0] * p[1]; } return s / 2; }
    loops = loops.filter(function (L) { return Math.abs(ar(L)) > n * 0.002; }); if (!loops.length) return null;
    var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; loops.forEach(function (L) { L.forEach(function (p) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }); });
    var q2 = 1000 / Math.max(x1 - x0, y1 - y0);
    var dd = loops.map(function (L) { // glätten und als Kurve ausgeben
      for (var ps = 0; ps < 3; ps++) L = L.map(function (p, i) { var a = L[(i + L.length - 1) % L.length], b = L[(i + 1) % L.length]; return [(a[0] + 2 * p[0] + b[0]) / 4, (a[1] + 2 * p[1] + b[1]) / 4]; });
      var st = Math.max(1, Math.round(L.length / Math.min(420, L.length / 2))); return 'M' + L.filter(function (_, i) { return i % st === 0; }).map(function (p) { return n2((p[0] - x0) * q2) + ' ' + n2((p[1] - y0) * q2); }).join('L') + 'Z';
    }).join('');
    return { id: 'eigene', name: 'Eigene Form', cat: 'eigene', w: (x1 - x0) * q2, h: (y1 - y0) * q2, out: [dd], cut: [], line: [] };
  }
  /* Buchstaben oder Zahl als Form */
  function textShape(text) {
    return loadFile('archivo-black-400').then(function (font) {
      var g = outline({ main: font, alt: [] }, text, false); if (!g) return null; var h = 1000, w = h * g.a, d = '';
      g.c.forEach(function (c) { d += c[0]; for (var i = 1; i < c.length; i += 2) d += (i > 1 ? ' ' : '') + n2(c[i] * w) + ' ' + n2(c[i + 1] * h); });
      return { id: 'text', name: '„' + text + '“', cat: 'text', w: w, h: h, out: [d], cut: [], line: [] };
    });
  }

  root.Motif = { fonts: FONTS, getFont: getFont, loadFonts: loadFonts, loadFile: loadFile, outline: outline, clean: clean, splits: splits, prepShape: prepShape, shapeMask: shapeMask, buildPaths: buildPaths, draw: draw, toCanvas: toCanvas, toSVG: toSVG, pad: pad, traceImage: traceImage, textShape: textShape };
})(window);
