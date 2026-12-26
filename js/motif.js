/* NameYourFrame – Schriften, Formen, Motiv zeichnen und als SVG ausgeben */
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
    var H = font._cap || (font._cap = -(font.getPath('H', 0, 0, 1000).getBoundingBox().y1) || 700); return { c: out, a: w / h, box: [x0, y0, x1, y1], cap: H };
  }
  function splits(t) {
    var v = [[t]], w = t.split(/\s+/); if (w.length < 2) { var h = t.split('-'); if (h.length === 2 && h[0].length > 2 && h[1].length > 2) v.push([h[0] + '-', h[1]]); return v; }
    var best = null, bv = 1e9; for (var i = 1; i < w.length; i++) { var a = w.slice(0, i).join(' '), b = w.slice(i).join(' '), q = Math.max(a.length, b.length) / Math.min(a.length, b.length); if (q < bv) { bv = q; best = [a, b]; } }
    if (bv < 2.6) v.push(best);
    if (w.length >= 3 && t.length > 14) { var L = t.length / 3, l = [[], [], []], k = 0; w.forEach(function (x, i) { if (k < 2 && l[k].length && (l[k].join(' ').length + x.length / 2 > L || w.length - i <= 2 - k)) k++; l[k].push(x); }); l = l.map(function (x) { return x.join(' '); }); if (l[2]) { var mn = Math.min(l[0].length, l[1].length, l[2].length), mx = Math.max(l[0].length, l[1].length, l[2].length); if (mx / mn < 2.4) v.push(l); } }
    return v;
  }

  /* ---- Form vorbereiten: längste Seite = 1000 Einheiten ----
     o: rot (90er-Schritte), tilt (Grad), flip, stretch, grow (Einheiten, + dicker, - dünner) */
  function P2(d, m) { var p = new Path2D(d); if (!m) return p; var q = new Path2D(); q.addPath(p, new DOMMatrix(m)); return q; }
  function mul(a, b) { return [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]]; }
  function mk(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; }
  function alphaOf(c) { var d = c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, c.width, c.height).data, f = new Float32Array(c.width * c.height); for (var i = 0; i < f.length; i++) f[i] = d[i * 4 + 3] / 255; return f; }
  function prepShape(s, o) {
    o = o || {}; var ang = (((o.rot || 0) + (o.tilt || 0)) % 360 + 360) % 360, r = ang * Math.PI / 180, st = o.stretch || 1, fx = o.flip ? -1 : 1, co = Math.cos(r), si = Math.sin(r), m0 = [co * st * fx, si * st * fx, -si, co, 0, 0], b = [1e9, 1e9, -1e9, -1e9];
    if (Math.abs(ang % 90) < 0.01) { co = Math.round(co); si = Math.round(si); m0 = [co * st * fx, si * st * fx, -si, co, 0, 0]; [[0, 0], [s.w, 0], [0, s.h], [s.w, s.h]].forEach(function (p) { var x = m0[0] * p[0] + m0[2] * p[1], y = m0[1] * p[0] + m0[3] * p[1]; b = [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)]; }); }
    else { var D = Math.hypot(s.w * st, s.h) * 1.02, k = 700 / D, c = mk(1400, 1400), x = c.getContext('2d', { willReadFrequently: true }); x.setTransform(k, 0, 0, k, 700, 700); s.out.forEach(function (d) { x.fill(P2(d, m0), s.eo ? 'evenodd' : 'nonzero'); }); var q = x.getImageData(0, 0, 1400, 1400).data; for (var i = 0; i < 1960000; i++) if (q[i * 4 + 3] > 100) { var X = i % 1400, Y = (i / 1400) | 0; if (X < b[0]) b[0] = X; if (X >= b[2]) b[2] = X + 1; if (Y < b[1]) b[1] = Y; if (Y >= b[3]) b[3] = Y + 1; } b = b.map(function (v) { return (v - 700) / k; }); }
    var bw = b[2] - b[0], bh = b[3] - b[1], u = 1000 / Math.max(bw, bh), m = mul([u, 0, 0, u, -b[0] * u, -b[1] * u], m0), S = { W: bw * u, H: bh * u, m: m, u: u * Math.sqrt(st), raw: s, rule: s.eo ? 'evenodd' : 'nonzero', ang: ang, ring: {} };
    S.svg = s.out.map(function (d) { return [d, m]; }); S.out = S.svg.map(function (q) { return P2(q[0], q[1]); });
    if (o.grow) {
      var g = o.grow, d2 = offset(S, g); if (d2) { var nw = S.W + 2 * g, nh = S.H + 2 * g, k2 = 1000 / Math.max(nw, nh), T = [k2, 0, 0, k2, g * k2, g * k2]; S.W = nw * k2; S.H = nh * k2; S.m = mul(T, m); S.u *= k2; S.rule = 'evenodd'; S.svg = [[d2, T]]; S.out = [P2(d2, T)]; S.ring = {}; S.grown = 1; }
    }
    m = S.m; S.a = (s.a || []).map(function (d) { return P2(d, m); }); S.b = s.b ? P2(s.b, m) : null; S.l = (s.l || []).map(function (l) { return [P2(l[0], m), l[1] * S.u]; });
    S.g = (s.gf || []).map(function (z) { return [P2(z.d, m), z.t]; }); S.feld = s.feld ? s.feld.map(function (d) { return P2(d, m); }) : null; S.block = (s.block || []).map(function (d) { return P2(d, m); });
    S.bahn = (s.bahn || []).map(function (b) { var p = []; for (var i = 1; i < b.length; i += 3) p.push([m[0] * b[i] + m[2] * b[i + 1] + m[4], m[1] * b[i] + m[3] * b[i + 1] + m[5], b[i + 2] * S.u]); return { zu: !!b[0], p: p }; });
    if (s.disc) S.disc = Object.assign({ p: function (x, y) { return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]; } }, s.disc);
    if (s.solo) { var z = s.solo, cx = z.x + z.w / 2, cy = z.y + z.h / 2, C = [m[0] * cx + m[2] * cy + m[4], m[1] * cx + m[3] * cy + m[5]], qr = ang % 180, w = z.w * st * S.u / Math.sqrt(st), h = z.h * S.u / Math.sqrt(st); if (qr > 45 && qr < 135) { var t = w; w = h; h = t; } if (ang % 90 > 1 && ang % 90 < 89) { w *= 0.62; h *= 0.62; } S.solo = { x: C[0] - w / 2, y: C[1] - h / 2, w: w, h: h }; }
    return S;
  }
  /* Umriss im Abstand d (Einheiten) als eigener Pfad */
  function offset(S, d) {
    var key = Math.round(d * 10); if (S.ring[key] !== undefined) return S.ring[key]; var q = 1.4, mg = Math.max(0, d) + 8, c = mk((S.W + 2 * mg) * q, (S.H + 2 * mg) * q), x = c.getContext('2d', { willReadFrequently: true }); x.setTransform(q, 0, 0, q, mg * q, mg * q); x.lineJoin = 'round'; x.lineWidth = Math.abs(d) * 2;
    S.out.forEach(function (p) { x.fill(p, S.rule); }); if (d) { if (d < 0) x.globalCompositeOperation = 'destination-out'; S.out.forEach(function (p) { x.stroke(p); }); }
    return (S.ring[key] = root.Kontur.trace(alphaOf(c), c.width, c.height, { min: 30, step: 1, corner: 6, angle: 0.9, smooth: 1.1, tol: 0.16, scale: 1 / q, x: mg * q, y: mg * q }) || null);
  }
  /* Bereich, in dem Namen stehen dürfen. Innenzeichnung (det nicht aus) ist immer ausgespart. */
  function shapeMask(S, gap, det, solo, detW) {
    var W = Math.ceil(S.W), H = Math.ceil(S.H), c = mk(W, H), x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#000';
    if (S.feld) S.feld.forEach(function (p) { x.fill(p); }); else S.out.forEach(function (p) { x.fill(p, S.rule); });
    x.globalCompositeOperation = 'destination-out'; x.lineJoin = x.lineCap = 'round';
    if (det !== 'aus') { S.a.forEach(function (p) { x.fill(p, 'evenodd'); }); if (S.b) { x.fill(S.b, 'evenodd'); if (detW > 1) { x.lineWidth = (detW - 1) * 3 + 1; x.stroke(S.b); } } S.l.forEach(function (l) { x.lineWidth = Math.max(l[1] * (detW || 1), 2); x.stroke(l[0]); }); }
    S.g.forEach(function (z) { x.fill(z[0]); }); // Augen, Nase, Mund und Ohren gehören keinem Namen
    S.block.forEach(function (p) { x.fill(p); }); if (S.disc && S.disc.label) { x.fill(discPath(S, S.disc.label)); }
    if (S.solo && solo) x.fillRect(S.solo.x - gap, S.solo.y - gap, S.solo.w + 2 * gap, S.solo.h + 2 * gap);
    var d = x.getImageData(0, 0, W, H).data, m = new Uint8Array(W * H); for (var i = 0; i < m.length; i++) m[i] = d[i * 4 + 3] > 140 ? 1 : 0; return { m: m, W: W, H: H };
  }
  function discD(S, r) { var k = S.disc, d = ''; for (var i = 0; i < 72; i++) { var t = i * Math.PI / 36, p = k.p(k.cx + r * Math.cos(t), k.cy + r * Math.sin(t)); d += (i ? 'L' : 'M') + n2(p[0]) + ' ' + n2(p[1]); } return d + 'Z'; }
  function discPath(S, r) { return new Path2D(discD(S, r)); }

  /* ---- Ergebnis des Generators in Pfade umwandeln ---- */
  function n2(v) { return Math.round(v * 100) / 100; }
  function buildPaths(items, words, geo, gap) {
    return items.map(function (it) {
      var w = words[it.w], d = '', x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, cap;
      function pt(x, y) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; return n2(x) + ' ' + n2(y); }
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
      return { d: d, path: new Path2D(d), p: it.p, cap: cap, verz: it.vz || 1, scher: it.sc || 0, x0: x0, x1: x1, y0: y0, y1: y1, text: w.text, raw: w.raw, faux: w.faux };
    });
  }

  /* ---- Zeichnen ---- */
  var layers = {};
  function layer(k, w, h) { var c = layers[k] || (layers[k] = document.createElement('canvas')); if (c.width !== w) c.width = w; if (c.height !== h) c.height = h; var x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.setLineDash([]); x.clearRect(0, 0, w, h); return x; }
  /* Linien um die Form: at = Abstand des inneren Rands zur Form */
  function lines(st) {
    if (!st.contour) return { L: [], tot: 0 }; var L = [{ at: 0, w: st.contourW, c: st.contourC }], p = st.contourW; if (st.cn > 1) { p += st.cg; L.push({ at: p, w: st.cw2, c: st.c2 }); p += st.cw2; } if (st.cn > 2) { p += st.cg; L.push({ at: p, w: st.cw2, c: st.c3 }); p += st.cw2; } return { L: L, tot: p };
  }
  function shadow(st) { if (!st.sh) return null; var a = st.shA * Math.PI / 180; return { dx: Math.cos(a) * st.shD, dy: Math.sin(a) * st.shD, c: st.shC }; }
  function pad(st) { var s = shadow(st); return lines(st).tot + (s ? Math.max(Math.abs(s.dx), Math.abs(s.dy)) : 0); }
  /* Bild auf eine Fläche W x H legen; fit = Lage aus dem Freistellen */
  function imgBox(im, W, H, zoom, px, py, fit) { var k, w, h; if (fit) { w = W / fit.w * zoom; h = H / fit.h * zoom; return { x: W / 2 - (fit.x + fit.w / 2) / fit.w * W * zoom + (px - 0.5) * W, y: H / 2 - (fit.y + fit.h / 2) / fit.h * H * zoom + (py - 0.5) * H, w: w, h: h }; } k = Math.max(W / im.width, H / im.height) * (zoom || 1); w = im.width * k; h = im.height * k; return { x: (W - w) * (px === undefined ? 0.5 : px), y: (H - h) * (py === undefined ? 0.5 : py), w: w, h: h }; }
  function rgb(h) { return [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16); }); }
  function mix(a, b, t) { var A = rgb(a), B = rgb(b); return '#' + A.map(function (v, i) { return ('0' + Math.round(v + (B[i] - v) * t).toString(16)).slice(-2); }).join(''); }
  /* Töne für Augen, Nase, Mund und Ohren: aus der Füllung abgeleitet, auf Dunkel heller, auf Hell dunkler */
  var TON = { A: 0.42, B: 0.2, P: 0.03, C: 0.62, Z: 0.8, F: 0.12 };
  function hellig(c) { var q = rgb(c); return (0.3 * q[0] + 0.59 * q[1] + 0.11 * q[2]) / 255; }
  function ton(st, t) { var b = st.bg1; if (st.bgMode === 'ohne') b = hellig(st.t2 || '#ffffff') > 0.5 ? '#26252b' : '#f1f0f4'; else if (st.bgMode === 'verlauf') { var q = stufen(st); b = mix(q[0][0], q[1][0], 0.5); } var h = hellig(b); return h > 0.5 ? mix(b, '#17161b', TON[t] * (0.75 + 0.25 * h)) : mix(b, '#ffffff', TON[t]); }
  function colorOf(st, w) { var c = (st.wc && st.wc[w.raw]) || (w.p === 1 ? st.t1 : w.p === 2 ? st.t2 : st.t3); return w.p === 4 && st.fade ? mix(c, st.bg1, st.fade) : c; }
  function gradPts(D, st) { var a = (st.angle || 0) * Math.PI / 180, cx = D.S.W / 2, cy = D.S.H / 2, r = (Math.abs(Math.sin(a)) * D.S.W + Math.abs(Math.cos(a)) * D.S.H) / 2; return [cx - Math.sin(a) * r, cy - Math.cos(a) * r, cx + Math.sin(a) * r, cy + Math.cos(a) * r]; }
  /* Verlauf der Füllung: Eine der beiden Farben darf durchsichtig sein */
  function klar(st) { return st.bgMode === 'verlauf' && (st.bgT1 || st.bg2 === 'transparent'); }
  function stufen(st) { var z = st.bg2 === 'transparent' ? st.bg1 : st.bg2, e = st.bgT1 ? z : st.bg1; return [[e, st.bgT1 ? 0 : 1], [z, st.bg2 === 'transparent' ? 0 : 1]]; }
  function rgba(c, a) { return 'rgba(' + rgb(c).join() + ',' + a + ')'; }
  function dash(st, w) { return st.cdash === 'strich' ? [w * 3.2, w * 2.2] : st.cdash === 'punkt' ? [0.01, w * 1.9] : []; }
  /* Helligkeit, Kontrast, Sättigung, Unschärfe (Prozent) auf ein Foto anwenden; Ergebnis wird gemerkt */
  function adjust(im, a) {
    if (!a || (!a.b && !a.k && !a.s && !a.u)) return im; var key = [a.b, a.k, a.s, a.u].join(); if (im._key === key) return im._adj;
    var c = mk(im.width, im.height), x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0);
    if (a.u) { var q = a.u / 100 * Math.max(c.width, c.height) * 0.03 + 1, t = mk(c.width / q, c.height / q), tx = t.getContext('2d'); tx.imageSmoothingQuality = 'high'; tx.drawImage(c, 0, 0, t.width, t.height); var t2 = mk(t.width, t.height), t3 = t2.getContext('2d'); for (var n = 0; n < 6; n++) { t3.globalAlpha = 1; t3.drawImage(t, 0, 0); t3.globalAlpha = 0.34; t3.drawImage(t, 1, 0); t3.drawImage(t, -1, 0); t3.drawImage(t, 0, 1); t3.drawImage(t, 0, -1); var s = t; t = t2; t2 = s; t3 = t2.getContext('2d'); } x.drawImage(t, 0, 0, c.width, c.height); }
    if (a.b || a.k || a.s) { var L = new Float32Array(256), kk = a.k >= 0 ? 1 + a.k / 100 * 1.8 : 1 + a.k / 100 * 0.92, br = a.b / 100 * 150, sat = 1 + (a.s || 0) / 100, i, v; for (i = 0; i < 256; i++) L[i] = (i - 128) * kk + 128 + br; for (var y = 0; y < c.height; y += 512) { var hh = Math.min(512, c.height - y), I = x.getImageData(0, y, c.width, hh), d = I.data; for (i = 0; i < d.length; i += 4) { var r = L[d[i]], g = L[d[i + 1]], b = L[d[i + 2]]; if (sat !== 1) { v = 0.3 * r + 0.59 * g + 0.11 * b; r = v + (r - v) * sat; g = v + (g - v) * sat; b = v + (b - v) * sat; } d[i] = r; d[i + 1] = g; d[i + 2] = b; } x.putImageData(I, 0, y); } }
    im._key = key; im._adj = c; return c;
  }
  function labelText(D, st) { // Beschriftung des Etiketts
    if (!st.lab || !D.S.disc || !D.S.disc.label) return null; if (D._labKey === st.lab.join('|')) return D._lab; D._labKey = st.lab.join('|'); var k = D.S.disc, R = k.label, d = '', fs = D.fs;
    st.lab.forEach(function (t, i) { t = String(t || '').trim(); if (!t) return; var g = outline(fs, t, false); if (!g) return; var cy = i ? R * 0.5 : -R * 0.5, half = Math.sqrt(R * R - Math.pow(Math.abs(cy) + R * 0.16, 2)) * 0.9, h = Math.min(R * 0.36, half * 2 / g.a), w = h * g.a; g.c.forEach(function (c) { d += c[0]; for (var j = 1; j < c.length; j += 2) { var q = k.p(k.cx - w / 2 + c[j] * w, k.cy + cy - h / 2 + c[j + 1] * h); d += (j > 1 ? ' ' : '') + n2(q[0]) + ' ' + n2(q[1]); } }); });
    return (D._lab = d ? { d: d, path: new Path2D(d) } : null);
  }
  /* ctx beliebig groß; Motiv beginnt bei (ox,oy), sc = Pixel je Einheit
     opt: y0,y1 Streifen; mono einfarbig; anim(i, w) -> {x,y,s,r,a} je Name; ohneText */
  function draw(ctx, D, st, ox, oy, sc, opt) {
    opt = opt || {}; var cw = ctx.canvas.width, ch = ctx.canvas.height, S = D.S, x = layer('a', cw, ch), mono = opt.mono, C = lines(st), sh = shadow(st);
    function unit(c) { c.setTransform(sc, 0, 0, sc, ox, oy); }
    function sil(grow, c, dx, dy) { unit(x); if (dx || dy) x.translate(dx, dy); x.fillStyle = x.strokeStyle = c; x.lineWidth = 2 * grow; S.out.forEach(function (p) { x.fill(p, S.rule); if (grow) x.stroke(p); }); }
    var tp = opt.y0 !== undefined ? (opt.y0 - oy) / sc : -1e9, bt = opt.y1 !== undefined ? (opt.y1 - oy) / sc : 1e9;
    x.lineJoin = 'round'; x.lineCap = st.cdash === 'punkt' ? 'round' : 'butt';
    if (sh) sil(C.tot, mono || sh.c, sh.dx, sh.dy); if (C.L.length > 1 && st.cgOn) sil(C.tot, mono || st.cgC);
    unit(x); C.L.forEach(function (l, i) { if (!i && !dash(st, 1).length) return; var d = offset(S, l.at + l.w / 2); if (!d) return; x.strokeStyle = mono || l.c; x.lineWidth = l.w; x.setLineDash(dash(st, l.w)); x.stroke(new Path2D(d)); x.setLineDash([]); });
    if (C.L.length && !dash(st, 1).length) sil(C.L[0].w, mono || C.L[0].c);
    unit(x); x.lineCap = 'round';
    if (st.bgMode === 'ohne' || klar(st)) { x.globalCompositeOperation = 'destination-out'; S.out.forEach(function (p) { x.fill(p, S.rule); }); x.globalCompositeOperation = 'source-over'; }
    if (st.bgMode !== 'ohne') {
      x.fillStyle = mono || st.bg1; if (st.bgMode === 'verlauf' && !mono) { var gp = gradPts(D, st), g = x.createLinearGradient(gp[0], gp[1], gp[2], gp[3]); stufen(st).forEach(function (q, i) { g.addColorStop(i, rgba(q[0], q[1])); }); x.fillStyle = g; }
      S.out.forEach(function (p) { x.fill(p, S.rule); });
      if (st.bgMode === 'bild' && st.img && !mono) { var q = imgBox(st.img, S.W, S.H, st.imgZoom, st.imgX, st.imgY, st.imgFit); S.out.forEach(function (p) { x.save(); x.clip(p, S.rule); x.globalAlpha = st.imgOp === undefined ? 1 : st.imgOp; x.imageSmoothingQuality = 'high'; x.drawImage(st.img, q.x, q.y, q.w, q.h); x.restore(); }); }
    }
    if (st.det !== 'aus' && !(mono && st.bgMode !== 'ohne')) {
      x.fillStyle = x.strokeStyle = mono || st.detC; S.a.forEach(function (p) { x.fill(p, 'evenodd'); }); if (S.b) { x.fill(S.b, 'evenodd'); if (st.detW > 1) { x.lineWidth = (st.detW - 1) * 3; x.stroke(S.b); } } S.l.forEach(function (l) { x.lineWidth = Math.max(0.6, l[1] * st.detW); x.stroke(l[0]); });
      if (D.rille) { if (!D.rilleP) D.rilleP = new Path2D(D.rille.d); x.globalAlpha = mono ? 1 : 0.62; x.lineWidth = D.rille.w * Math.min(1.5, st.detW); x.lineCap = 'round'; x.stroke(D.rilleP); x.globalAlpha = 1; }
    }
    if (S.g.length && !(mono && st.bgMode !== 'ohne') && !(st.bgMode === 'bild' && st.img && !mono)) S.out.forEach(function (p) { x.save(); x.clip(p, S.rule); S.g.forEach(function (z) { if (z[1] === 'N') return; x.fillStyle = mono || ton(st, z[1]); x.fill(z[0]); }); x.restore(); });
    if (S.disc && S.disc.label && !(mono && st.bgMode !== 'ohne')) { x.fillStyle = mono || st.labC || st.contourC; x.fill(discPath(S, S.disc.label)); if (!mono) { x.fillStyle = st.bg1; x.fill(discPath(S, S.disc.hole || 12)); x.strokeStyle = st.bg1; x.lineWidth = 2; x.stroke(discPath(S, S.disc.label * 0.94)); var lt = labelText(D, st); if (lt) { x.fillStyle = st.bg1; x.fill(lt.path); } } }
    if (!opt.ohneText) {
      var tx = x, inText = st.bgMode2 === 'schrift' && st.img && !mono; if (inText) tx = layer('b', cw, ch); unit(tx); tx.lineJoin = 'round';
      (D.paths || []).forEach(function (w, i) {
        if (w.y1 < tp - 6 || w.y0 > bt + 6) return; var c = mono || (inText ? '#000' : colorOf(st, w)), an = opt.anim && opt.anim(i, w); if (opt.anim) { if (!an) return; var mx = (w.x0 + w.x1) / 2, my = (w.y0 + w.y1) / 2; unit(tx); tx.translate(mx + an.x, my + an.y); tx.rotate(an.r); tx.scale(an.s, an.s); tx.translate(-mx, -my); tx.globalAlpha = an.a; }
        tx.fillStyle = c; tx.fill(w.path); if (w.faux) { tx.strokeStyle = c; tx.lineWidth = Math.min(w.cap * 0.055, D.gap * 1.1); tx.stroke(w.path); }
      }); tx.globalAlpha = 1; unit(tx);
      if (inText) { tx.globalCompositeOperation = 'source-atop'; var z = imgBox(st.img, S.W, S.H, st.imgZoom, st.imgX, st.imgY, st.imgFit); tx.drawImage(st.img, z.x, z.y, z.w, z.h); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(tx.canvas, 0, 0); }
    }
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(x.canvas, 0, 0); ctx.restore();
  }
  /* Motiv als eigenes Bild mit transparentem Grund */
  function toCanvas(D, st, pxPerUnit, opt) { var p = pad(st) + 1, c = mk(Math.max(2, Math.round((D.S.W + 2 * p) * pxPerUnit)), Math.max(2, Math.round((D.S.H + 2 * p) * pxPerUnit))); draw(c.getContext('2d'), D, st, p * pxPerUnit, p * pxPerUnit, pxPerUnit, opt); return c; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  /* back: {x,y,w,h,r,c,img,box,op} = Fläche hinter dem Motiv in Einheiten */
  function toSVG(D, st, mmPerUnit, imgData, back) {
    var S = D.S, p = pad(st), X0 = -p, Y0 = -p, W = S.W + 2 * p, H = S.H + 2 * p, o = [], C = lines(st), sh = shadow(st), rule = ' fill-rule="' + S.rule + '"', big = '<rect x="-3000" y="-3000" width="8000" height="8000" fill="#fff"/>';
    if (back) { X0 = back.x; Y0 = back.y; W = back.w; H = back.h; }
    function M(m) { return m ? ' transform="matrix(' + m.map(function (v) { return Math.round(v * 1e5) / 1e5; }).join(' ') + ')"' : ''; }
    function out(attr, ex) { return '<g ' + attr + '>' + S.svg.map(function (q) { return '<path' + M(q[1]) + ' d="' + q[0] + '"' + rule + (ex || '') + '/>'; }).join('') + '</g>'; }
    function sil(g, c, dx, dy) { return out('fill="' + c + '" stroke="' + c + '" stroke-width="' + n2(2 * g) + '" stroke-linejoin="round"' + (dx || dy ? ' transform="translate(' + n2(dx) + ' ' + n2(dy) + ')"' : ''), ' vector-effect="non-scaling-stroke"'); }
    // Umrissbreite ohne vector-effect umrechnen, damit alle Programme sie gleich lesen
    function silS(g, c, dx, dy) { return '<g fill="' + c + '" stroke="' + c + '" stroke-linejoin="round"' + (dx || dy ? ' transform="translate(' + n2(dx) + ' ' + n2(dy) + ')"' : '') + '>' + S.svg.map(function (q) { var k = Math.sqrt(Math.abs(q[1][0] * q[1][3] - q[1][1] * q[1][2])); return '<path' + M(q[1]) + ' d="' + q[0] + '"' + rule + ' stroke-width="' + n2(2 * g / k) + '"/>'; }).join('') + '</g>'; } sil = silS;
    var defs = '<clipPath id="form">' + S.svg.map(function (q) { return '<path' + M(q[1]) + ' d="' + q[0] + '" clip-rule="' + S.rule + '"/>'; }).join('') + '</clipPath>', cont = '';
    if (sh) cont += sil(C.tot, sh.c, sh.dx, sh.dy); if (C.L.length > 1 && st.cgOn) cont += sil(C.tot, st.cgC);
    C.L.forEach(function (l, i) { if (!i && !dash(st, 1).length) return; var d = offset(S, l.at + l.w / 2), a = dash(st, l.w); if (d) cont += '<path d="' + d + '" fill="none" stroke="' + l.c + '" stroke-width="' + n2(l.w) + '" stroke-linejoin="round"' + (a.length ? ' stroke-dasharray="' + a.map(n2).join(' ') + '" stroke-linecap="' + (st.cdash === 'punkt' ? 'round' : 'butt') + '"' : '') + '/>'; });
    if (C.L.length && !dash(st, 1).length) cont += sil(C.L[0].w, C.L[0].c);
    if ((st.bgMode === 'ohne' || klar(st)) && cont) { defs += '<mask id="aussen" maskUnits="userSpaceOnUse" x="-3000" y="-3000" width="8000" height="8000">' + big + out('fill="#000"') + '</mask>'; cont = '<g mask="url(#aussen)">' + cont + '</g>'; }
    if (back) { defs += '<clipPath id="flaeche"><rect x="' + n2(back.x) + '" y="' + n2(back.y) + '" width="' + n2(back.w) + '" height="' + n2(back.h) + '" rx="' + n2(back.r || 0) + '"/></clipPath>'; o.push('<g clip-path="url(#flaeche)"><rect x="' + n2(back.x) + '" y="' + n2(back.y) + '" width="' + n2(back.w) + '" height="' + n2(back.h) + '" fill="' + (back.c || 'none') + '"/>' + (back.img ? '<image href="' + back.img + '" x="' + n2(back.x + back.box.x) + '" y="' + n2(back.y + back.box.y) + '" width="' + n2(back.box.w) + '" height="' + n2(back.box.h) + '" opacity="' + back.op + '" preserveAspectRatio="none"/>' : '') + '</g>'); }
    o.push(cont);
    if (st.bgMode !== 'ohne') {
      var gp = gradPts(D, st); if (st.bgMode === 'verlauf') defs += '<linearGradient id="verlauf" gradientUnits="userSpaceOnUse" x1="' + n2(gp[0]) + '" y1="' + n2(gp[1]) + '" x2="' + n2(gp[2]) + '" y2="' + n2(gp[3]) + '">' + stufen(st).map(function (q, i) { return '<stop offset="' + i + '" stop-color="' + q[0] + '" stop-opacity="' + q[1] + '"/>'; }).join('') + '</linearGradient>';
      var f = '<rect x="-3" y="-3" width="' + n2(S.W + 6) + '" height="' + n2(S.H + 6) + '" fill="' + (st.bgMode === 'verlauf' ? 'url(#verlauf)' : st.bg1) + '"/>'; if (st.bgMode === 'bild' && imgData) { var q = imgBox(st.img, S.W, S.H, st.imgZoom, st.imgX, st.imgY, st.imgFit); f += '<image href="' + imgData + '" x="' + n2(q.x) + '" y="' + n2(q.y) + '" width="' + n2(q.w) + '" height="' + n2(q.h) + '" opacity="' + (st.imgOp === undefined ? 1 : st.imgOp) + '" preserveAspectRatio="none"/>'; }
      o.push('<g clip-path="url(#form)">' + f + '</g>');
    }
    if (st.det !== 'aus') { var R = S.raw; o.push('<g' + M(S.m) + ' stroke-linecap="round" stroke-linejoin="round">' + (R.a || []).map(function (d) { return '<path d="' + d + '" fill="' + st.detC + '" fill-rule="evenodd"/>'; }).join('') + (R.b ? '<path d="' + R.b + '" fill="' + st.detC + '" fill-rule="evenodd"' + (st.detW > 1 ? ' stroke="' + st.detC + '" stroke-width="' + n2((st.detW - 1) * 3 / S.u) + '"' : '') + '/>' : '') + (R.l || []).map(function (l) { return '<path d="' + l[0] + '" fill="none" stroke="' + st.detC + '" stroke-width="' + n2(l[1] * st.detW) + '"/>'; }).join('') + '</g>' + (D.rille ? '<path d="' + D.rille.d + '" fill="none" stroke="' + st.detC + '" stroke-opacity="0.62" stroke-linecap="round" stroke-width="' + n2(D.rille.w * Math.min(1.5, st.detW)) + '"/>' : '')); }
    if (S.g.length && !(st.bgMode === 'bild' && imgData)) o.push('<g clip-path="url(#form)"><g' + M(S.m) + '>' + S.raw.gf.map(function (z) { return z.t === 'N' ? '' : '<path d="' + z.d + '" fill="' + ton(st, z.t) + '"/>'; }).join('') + '</g></g>');
    if (S.disc && S.disc.label) { o.push('<path d="' + discD(S, S.disc.label) + '" fill="' + (st.labC || st.contourC) + '"/><path d="' + discD(S, S.disc.hole || 12) + '" fill="' + st.bg1 + '"/>'); var lt = labelText(D, st); if (lt) o.push('<path d="' + lt.d + '" fill="' + st.bg1 + '"/>'); }
    var inText = st.bgMode2 === 'schrift' && imgData, txt; if (inText) { defs += '<clipPath id="schrift">' + D.paths.map(function (w) { return '<path d="' + w.d + '"/>'; }).join('') + '</clipPath>'; var z = imgBox(st.img, S.W, S.H, st.imgZoom, st.imgX, st.imgY, st.imgFit); txt = '<g clip-path="url(#schrift)"><image href="' + imgData + '" x="' + n2(z.x) + '" y="' + n2(z.y) + '" width="' + n2(z.w) + '" height="' + n2(z.h) + '" preserveAspectRatio="none"/></g>'; }
    else txt = D.paths.map(function (w) { var c = colorOf(st, w); return '<path d="' + w.d + '" fill="' + c + '"' + (w.faux ? ' stroke="' + c + '" stroke-width="' + n2(Math.min(w.cap * 0.055, D.gap * 1.1)) + '" stroke-linejoin="round"' : '') + '><title>' + esc(w.text) + '</title></path>'; }).join('\n');
    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + n2(W * mmPerUnit) + 'mm" height="' + n2(H * mmPerUnit) + 'mm" viewBox="' + n2(X0) + ' ' + n2(Y0) + ' ' + n2(W) + ' ' + n2(H) + '"><metadata>Erstellt mit NameYourFrame, https://silbenschnitt.github.io. Silhouette und Anordnung urheberrechtlich geschützt, es gelten die Nutzungsbedingungen.</metadata><defs>' + defs + '</defs>' + o.join('\n') + '\n' + txt + '</svg>';
  }

  /* ---- Wörter als Form ---- */
  var FORMFONTS = [['archivo-black-400', 'Archivo Black'], ['dela-gothic-one-400', 'Dela Gothic'], ['alfa-slab-one-400', 'Alfa Slab'], ['anton-400', 'Anton'], ['fredoka-700', 'Fredoka'], ['montserrat-900', 'Montserrat'], ['righteous-400', 'Righteous'], ['lobster-400', 'Lobster'], ['bangers-400', 'Bangers'], ['abril-fatface-400', 'Abril Fatface'], ['cinzel-900', 'Cinzel'], ['permanent-marker-400', 'Permanent Marker']];
  function textShape(o) { return loadFile(o.f || 'archivo-black-400').then(function (font) { var z = root.Schriftzug.build(font, { text: o.t, bogen: o.b, stark: o.s }); if (!z) return null; return { id: 'text', name: o.t.replace(/\s+/g, ' '), cat: 'text', w: z.w, h: z.h, out: z.out, a: [], b: '', l: [], z: [] }; }); }

  root.Motif = { color: colorOf, ton: ton, fonts: FONTS, formFonts: FORMFONTS, getFont: getFont, loadFonts: loadFonts, loadFile: loadFile, outline: outline, clean: clean, splits: splits, prepShape: prepShape, shapeMask: shapeMask, offset: offset, buildPaths: buildPaths, draw: draw, toCanvas: toCanvas, toSVG: toSVG, pad: pad, imgBox: imgBox, adjust: adjust, mix: mix, textShape: textShape };
})(window);
