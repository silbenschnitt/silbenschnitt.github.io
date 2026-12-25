/* Silbenschnitt – Wörter als Form: ein- oder mehrzeilig, gerade, gewölbt oder als Welle.
   Läuft im Browser und beim Bau der Formensammlung. */
(function (root) {
  'use strict';
  function n1(v) { return Math.round(v * 10) / 10; }
  /* Zeile als Liste von Kommandos, Umrissbox beginnt bei 0/0, Höhe = 1 */
  function line(font, text) {
    var P = font.getPath(text, 0, 0, 1000, { kerning: true, letterSpacing: -0.012 }), c = P.commands, b = P.getBoundingBox(), H = b.y2 - b.y1, W = b.x2 - b.x1;
    if (!(W > 0) || !(H > 0)) return null;
    return { a: W / H, c: c.map(function (q) { var o = { t: q.type }; ['x', 'x1', 'x2'].forEach(function (k) { if (q[k] !== undefined) o[k] = (q[k] - b.x1) / H; }); ['y', 'y1', 'y2'].forEach(function (k) { if (q[k] !== undefined) o[k] = (q[k] - b.y1) / H; }); return o; }) };
  }
  /* o: {text, bogen: 'gerade'|'bogen'|'tal'|'welle'|'bauch', stark: 0..1} -> {w, h, out} */
  function build(font, o) {
    var L = String(o.text).split(/\n+/).map(function (t) { return t.trim(); }).filter(Boolean).map(function (t) { return line(font, t); }).filter(Boolean); if (!L.length) return null;
    var W = 2000, hs = L.map(function (l) { return W / l.a; }), mn = Math.min.apply(0, hs), y = 0, d = '', gap; hs = hs.map(function (h) { return Math.min(h, mn * 2.1); }); gap = Math.min.apply(0, hs) * 0.11;
    var Ht = hs.reduce(function (a, b) { return a + b; }, 0) + gap * (hs.length - 1), kind = o.bogen || 'gerade', amp = Math.min(W * 0.16, Ht * 0.45) * (o.stark === undefined ? 1 : o.stark), box = [1e9, 1e9, -1e9, -1e9];
    function map(x, yy) {
      var u = x / W * 2 - 1, v = yy / Ht, Y = yy;
      if (kind === 'bogen') Y = yy + amp * u * u; else if (kind === 'tal') Y = yy - amp * u * u; else if (kind === 'welle') Y = yy + amp * 0.6 * Math.sin(u * Math.PI); else if (kind === 'bauch') Y = Ht / 2 + (yy - Ht / 2) * (1 + (amp * 2 / Ht) * (1 - u * u)); else if (kind === 'dach') Y = yy * 1 + amp * Math.abs(u) * (1 - v);
      if (x < box[0]) box[0] = x; if (x > box[2]) box[2] = x; if (Y < box[1]) box[1] = Y; if (Y > box[3]) box[3] = Y; return [x, Y];
    }
    var pts = []; // [Befehl, Punkte]
    L.forEach(function (l, i) {
      var h = hs[i], x0 = (W - l.a * h) / 2, px = 0, py = 0, sx = 0, sy = 0; function X(v) { return x0 + v * h; } function Yy(v) { return y + v * h; }
      l.c.forEach(function (c) {
        if (c.t === 'Z') { if (kind !== 'gerade') seg(sx, sy); pts.push(['Z']); return; }
        if (c.t === 'M') { px = sx = X(c.x); py = sy = Yy(c.y); pts.push(['M', map(px, py)]); return; }
        if (kind === 'gerade') { if (c.t === 'L') pts.push(['L', map(X(c.x), Yy(c.y))]); else if (c.t === 'Q') { pts.push(['Q', [X(c.x1), Yy(c.y1)], map(X(c.x), Yy(c.y))]); mid(c); } else { pts.push(['C', [X(c.x1), Yy(c.y1)], [X(c.x2), Yy(c.y2)], map(X(c.x), Yy(c.y))]); mid(c); } px = X(c.x); py = Yy(c.y); return; }
        if (c.t === 'L') seg(X(c.x), Yy(c.y)); else { var N = 8; for (var k = 1; k <= N; k++) { var q = at(c, k / N); pts.push(['L', map(q[0], q[1])]); } px = X(c.x); py = Yy(c.y); }
      });
      function at(c, t) { var m = 1 - t, a = X(c.x1), b = Yy(c.y1), e = X(c.x), f = Yy(c.y); if (c.t === 'Q') return [m * m * px + 2 * m * t * a + t * t * e, m * m * py + 2 * m * t * b + t * t * f]; return [m * m * m * px + 3 * m * m * t * a + 3 * m * t * t * X(c.x2) + t * t * t * e, m * m * m * py + 3 * m * m * t * b + 3 * m * t * t * Yy(c.y2) + t * t * t * f]; }
      function mid(c) { for (var t = 0.2; t < 1; t += 0.2) { var q = at(c, t); map(q[0], q[1]); } }
      function seg(x, yy) { var n = Math.max(1, Math.ceil(Math.hypot(x - px, yy - py) / 45)); for (var k = 1; k <= n; k++) pts.push(['L', map(px + (x - px) * k / n, py + (yy - py) * k / n)]); px = x; py = yy; }
      y += h + gap;
    });
    pts.forEach(function (p) { d += p[0]; for (var i = 1; i < p.length; i++) d += (i > 1 ? ' ' : '') + n1(p[i][0] - box[0]) + ' ' + n1(p[i][1] - box[1]); });
    return { w: n1(box[2] - box[0]), h: n1(box[3] - box[1]), out: [d] };
  }
  root.Schriftzug = { build: build };
  if (typeof module !== 'undefined') module.exports = root.Schriftzug;
})(typeof window !== 'undefined' ? window : globalThis);
