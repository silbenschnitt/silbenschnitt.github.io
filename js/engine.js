/* Silbenschnitt – Generator (läuft als Web Worker)
   Drei Verfahren:
   1 "klar"   – jeder Name möglichst groß und gerade: schnelle Starts (größter Platz zuerst), dann Simulated Annealing mit Umzügen in die größten Löcher
   2 "kontur" – Namen laufen innen am Rand entlang, die Mitte füllen Zeilen, die sich der Form anpassen
   3 "mosaik" – Lieblinge groß, die zweite Stufe in mittleren Kacheln, dazwischen bündige Kacheln aus vielen kleinen Namen
   Allen gemeinsam: Glieder (Arme, Beine, Äste) tragen gebogene Namen, übrige Taschen werden mit bündigen Kacheln gefüllt,
   zum Schluss wächst jeder gerade Name, bis er anstößt. Gleiche Namen halten Abstand, kein Name fehlt (retten).
   Zeit: Die Vorbereitung kostet einen festen Teil, der Rest von ms wird geteilt (plan). Füllen und Wachsen laufen immer mindestens einmal.
   Schreibrichtung: quer, hoch oder beides                                                     */
'use strict';
function RNG(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
var KP = { 1: 2.7, 2: 1.55, 3: 1, 4: 0.7 };
/* Uhr: sonst die echte Zeit. Mit takt im Auftrag zählt jeder Blick auf die Uhr als takt Millisekunden:
   Dann hängt das Ergebnis nur noch vom Startwert ab, nicht mehr vom Tempo des Geräts (für Tests und Vergleiche). */
var uhr = function () { return Date.now(); };

function erode(mask, W, H, d) {
  // Abstand zum Rand, dann abschneiden
  var D = tiefe(mask, W, H), o = new Uint8Array(W * H), n = 0, i;
  for (i = 0; i < W * H; i++) if (D[i] > d) { o[i] = 1; n++; }
  return { m: o, n: n };
}
function integral(m, W, H) {
  if (integral.m === m) return integral.I; // dieselbe Maske wird mehrmals gebraucht (Packen, Wachsen) und zwischendurch nicht verändert
  var I = new Int32Array((W + 1) * (H + 1)), x, y, s;
  for (y = 0; y < H; y++) { s = 0; for (x = 0; x < W; x++) { s += m[y * W + x]; I[(y + 1) * (W + 1) + x + 1] = I[y * (W + 1) + x + 1] + s; } }
  integral.m = m; integral.I = I; return I;
}

/* schneller Abstand zum Rand (Chamfer), für Startplätze und Lochsuche */
function tiefe(mask, W, H) {
  var D = new Float32Array(W * H), i, x, y, v, S = 1.4142;
  for (i = 0; i < W * H; i++) D[i] = mask[i] ? 1e6 : 0;
  for (y = 0; y < H; y++) for (x = 0; x < W; x++) { i = y * W + x; if (!D[i]) continue; if (!x || !y || x === W - 1 || y === H - 1) { D[i] = 1; continue; } v = Math.min(D[i - 1] + 1, D[i - W] + 1, D[i - W - 1] + S, D[i - W + 1] + S); if (v < D[i]) D[i] = v; }
  for (y = H - 2; y > 0; y--) for (x = W - 2; x > 0; x--) { i = y * W + x; if (!D[i]) continue; v = Math.min(D[i + 1] + 1, D[i + W] + 1, D[i + W + 1] + S, D[i + W - 1] + S); if (v < D[i]) D[i] = v; }
  return D;
}

/* ===== Verfahren 1: gerade packen =====
   1. Mehrere schnelle Starts: jeder Name kommt der Reihe nach an den Platz, an dem er am größten stehen kann (Lieblinge mittig und verteilt).
   2. Simulated Annealing verschiebt, dehnt und tauscht. Umzüge zielen auf die größten Löcher statt auf Zufallspunkte.
   bis: Zeitpunkt, zu dem das Packen fertig sein muss */
function packStraight(job, m, area, words, fill, R, bis) {
  var W = job.W, H = job.H, W1 = W + 1, I = integral(m, W, H), G = job.gap, n = words.length;
  var i, j, sum = 0;
  for (i = 0; i < n; i++) { var k = KP[words[i].p]; sum += words[i].vars[0][0] * k * k; }
  var u = Math.sqrt(fill * area / sum), maxCap = Math.sqrt(area) * 0.62;
  var nurQ = job.richtung !== 'beides', hw = job.hw || 1; function ro() { return nurQ ? 0 : R() < 0.5 ? 1 : 0; } function rw(o) { return o ? hw : 1; }
  var levels = {}, pmin = 9; words.forEach(function (w) { levels[w.p] = 1; if (w.p < pmin) pmin = w.p; });
  var one = Object.keys(levels).length === 1;
  function lims(f) {
    var o = { 1: [1.95, 4.6], 2: [1.2, 1.9], 3: [0.62, 1.15], 4: [0.4, 0.8] }, p;
    if (one) for (p in o) o[p] = job.eng ? [0.7 * KP[p], 1.22 * KP[p]] : [0.62 * KP[p], 1.7 * KP[p]];
    // Muss die oberste Stufe kleiner anfangen (f < 1), sinken die Höchstgrößen der anderen mit: Kein Name der zweiten Stufe überragt einen Liebling
    for (p in o) { o[p] = [Math.min(o[p][0] * u * f, maxCap * 0.8), Math.min(o[p][1] * u * (!one && +p > pmin ? f : 1), maxCap)]; if (o[p][1] < o[p][0] * 1.15) o[p][1] = o[p][0] * 1.15; }
    return o;
  }
  var X0 = new Float64Array(n), Y0 = new Float64Array(n), X1 = new Float64Array(n), Y1 = new Float64Array(n), V = new Int8Array(n), O = new Int8Array(n), ID = new Int32Array(n);
  for (i = 0; i < n; i++) ID[i] = words[i].i;
  var lim, a0, b0, a1, b1, av, ao, fern = Math.sqrt(area) * 0.07 + G; // gleiche Namen halten Abstand
  function inside() {
    var x0 = Math.floor(a0), y0 = Math.floor(b0), x1 = Math.ceil(a1), y1 = Math.ceil(b1);
    if (x0 < 0 || y0 < 0 || x1 > W || y1 > H) return false;
    return I[y1 * W1 + x1] - I[y0 * W1 + x1] - I[y1 * W1 + x0] + I[y0 * W1 + x0] === (x1 - x0) * (y1 - y0);
  }
  function shape(i) {
    var w = a1 - a0, h = b1 - b0, t; if (w < 2 || h < 2) return false; if (ao) { t = w; w = h; h = t; }
    var as = words[i].vars[av], k = as.length; h -= G * (k - 1); if (h < 1) return false;
    var tot = 0, mx = 0, mn = 1e9; for (var j = 0; j < k; j++) { t = w / as[j]; tot += t; if (t > mx) mx = t; if (t < mn) mn = t; }
    var q = h / tot; if (q < 0.9 || q > 1.12) return false;
    var l = lim[words[i].p]; return mn * q >= l[0] * 0.999 && mx * q <= l[1] * 1.001;
  }
  function luft(a, b) { var v = 0.17 * Math.min(a, b); return v < G * 2.4 ? G * 2.4 : v > G * 4.5 ? G * 4.5 : v; }
  function hit(i, skip) {
    var ho = ao ? a1 - a0 : b1 - b0, id = ID[i];
    for (var j = 0; j < n; j++) if (j !== i && j !== skip) {
      var gx = G, gy = G; if (ID[j] === id) gx = gy = fern; else if (O[j] === ao) { if (ao) gy = luft(ho, X1[j] - X0[j]); else gx = luft(ho, Y1[j] - Y0[j]); }
      if (a0 < X1[j] + gx && X0[j] < a1 + gx && b0 < Y1[j] + gy && Y0[j] < b1 + gy) return true;
    }
    return false;
  }
  function make(i, cx, cy, cap) {
    var as = words[i].vars[av], mx = 0, t = 0; for (var j = 0; j < as.length; j++) { if (as[j] > mx) mx = as[j]; t += 1 / as[j]; }
    var w = cap * mx, h = w * t + G * (as.length - 1), q; if (ao) { q = w; w = h; h = q; }
    a0 = cx - w / 2; a1 = cx + w / 2; b0 = cy - h / 2; b1 = cy + h / 2;
  }
  /* größte Schrifthöhe zwischen lo und hi, mit der der Name um (cx, cy) noch passt; 0 = passt nicht */
  function fit(i, cx, cy, lo, hi) {
    make(i, cx, cy, lo); if (!inside() || hit(i, -1)) return 0; make(i, cx, cy, hi); if (inside() && !hit(i, -1)) return hi;
    for (var s = 0; s < 7; s++) { var c = (lo + hi) / 2; make(i, cx, cy, c); if (inside() && !hit(i, -1)) lo = c; else hi = c; } make(i, cx, cy, lo); return lo;
  }
  // Punkte innerhalb der Form für die Startverteilung, dazu ihr Abstand zum Rand und der Schwerpunkt
  var D = tiefe(m, W, H), pts = [], mx0 = 0, my0 = 0; for (i = 0; i < W * H; i += 7) if (m[i]) { pts.push(i); mx0 += i % W; my0 += (i / W) | 0; }
  if (!pts.length) return [];
  mx0 /= pts.length; my0 /= pts.length; var wu = Math.sqrt(area);
  function rp() { return pts[(R() * pts.length) | 0]; }
  function tief(k) { var b = rp(); while (--k > 0) { var c = rp(); if (D[c] > D[b]) b = c; } return b; } // Punkt weit weg vom Rand
  var lieb = one ? null : words.map(function (w) { return w.p === pmin; }), nl = 0; if (lieb) lieb.forEach(function (q) { if (q) nl++; });
  /* Wert eines Namens: Fläche, senkrecht etwas weniger, Lieblinge zur Mitte hin etwas mehr.
     Über der Zielgröße seiner Stufe bringt weiteres Wachsen nur noch wenig: So bleibt Platz für die anderen, statt dass ein Name alles nimmt. */
  var wt = words.map(function (w) { return one ? 1 : { 1: 1.12, 2: 1.03, 3: 1, 4: 0.9 }[w.p]; });
  var zf = words.map(function (w) { var c = KP[w.p] * u; return w.vars[0][0] * c * c; });
  function nutz(i, a) { var z = zf[i], x = a / z; return x <= 1 ? a : x <= 1.6 ? z * (1 + (x - 1) * 0.5) : z * (1.3 + (x - 1.6) * 0.2); }
  /* Stufen mit wenigen Namen (Lieblinge ab drei, die zweite Stufe): Ihre Namen sollen sich über das Motiv verteilen, damit die Farben gemischt sind */
  var gruppe = words.map(function () { return null; }), rr = wu * 0.32, nichtJ = -1;
  (function () { var byP = {}, p; words.forEach(function (w, i) { (byP[w.p] = byP[w.p] || []).push(i); }); for (p in byP) { var l = byP[p]; if (one || +p >= 3 || l.length < (+p === pmin ? 3 : 2) || l.length > 9) continue; l.forEach(function (i) { gruppe[i] = l; }); } })();
  function wert(i, x0, y0, x1, y1, o) {
    var v = nutz(i, (x1 - x0) * (y1 - y0)) * rw(o) * wt[i], cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, d, g = gruppe[i]; if (lieb && lieb[i]) { d = Math.hypot(cx - mx0, cy - my0) / wu; v *= 1 - 0.3 * (d > 0.5 ? 0.5 : d); }
    if (g) for (var k = 0; k < g.length; k++) { var q = g[k]; if (q === i || q === nichtJ || X1[q] < -9e4) continue; d = Math.hypot(cx - (X0[q] + X1[q]) / 2, cy - (Y0[q] + Y1[q]) / 2); if (d < rr) v -= 0.3 * Math.sqrt(zf[i] * zf[q]) * (1 - d / rr); }
    return v;
  }
  function val(i) { return wert(i, X0[i], Y0[i], X1[i], Y1[i], O[i]); }
  var order = words.map(function (_, i) { return i; }).sort(function (a, b) { var A = words[a], B = words[b]; return A.p - B.p || B.vars[0][0] - A.vars[0][0]; });
  /* ein Start: f verkleinert die Mindestgrößen, wenn die Form zu eng ist */
  function start(f, gierig) {
    lim = lims(f); for (var i = 0; i < n; i++) { X0[i] = X1[i] = Y0[i] = Y1[i] = -1e5; }
    for (var oi = 0; oi < n; oi++) {
      i = order[oi]; var L = lim[words[i].p], done = false, bv = 0, bs = null, t, P, c;
      if (gierig) {
        var ziel = Math.min(L[1], Math.max(L[0] * 1.02, KP[words[i].p] * u * 0.95)), K = oi < 6 ? 36 : 20;
        for (t = 0; t < K; t++) {
          av = (R() * words[i].vars.length) | 0; ao = ro(); P = tief(oi < 4 ? 5 : oi < 12 ? 3 : 2); c = fit(i, P % W, (P / W) | 0, L[0], ziel); if (!c) continue;
          var v = wert(i, a0, b0, a1, b1, ao);
          if (v > bv) { bv = v; bs = [a0, a1, b0, b1, av, ao]; }
        }
        if (bs) { X0[i] = bs[0]; X1[i] = bs[1]; Y0[i] = bs[2]; Y1[i] = bs[3]; V[i] = bs[4]; O[i] = bs[5]; done = true; }
      }
      for (t = 0; t < 6000 && !done; t++) {
        av = (R() * words[i].vars.length) | 0; ao = ro(); P = rp(); make(i, P % W, (P / W) | 0, L[0]);
        if (inside() && !hit(i, -1)) { X0[i] = a0; X1[i] = a1; Y0[i] = b0; Y1[i] = b1; V[i] = av; O[i] = ao; done = true; }
      }
      if (!done) { if (words[i].p === 4) continue; return false; } // eine Wiederholung darf fehlen, ein Name nicht
    }
    return true;
  }
  var ok = false, f = 1, act = [], E = 0, B = 0, best = null, t0 = uhr(), ms = Math.max(1, bis - t0), bestS = null;
  function save() { B = E; best = [X0.slice(), Y0.slice(), X1.slice(), Y1.slice(), V.slice(), O.slice()]; }
  for (var tr = 0; tr < 26 && !ok; tr++) {
    // mehrere schnelle Starts, der beste gewinnt
    var starts = ms > 700 ? 4 : ms > 250 ? 3 : 2, bE = -1;
    for (var s0 = 0; s0 < starts; s0++) { if (!start(f, s0 < starts - 1 || tr < 3)) continue; var e0 = 0; for (i = 0; i < n; i++) e0 += val(i); if (e0 > bE) { bE = e0; bestS = [X0.slice(), Y0.slice(), X1.slice(), Y1.slice(), V.slice(), O.slice()]; } ok = true; if (uhr() - t0 > ms * 0.2) break; }
    if (!ok) f *= 0.86;
  }
  if (ok) { X0.set(bestS[0]); Y0.set(bestS[1]); X1.set(bestS[2]); Y1.set(bestS[3]); V.set(bestS[4]); O.set(bestS[5]); }
  for (i = 0; i < n; i++) if (X1[i] > -9e4) act.push(i);
  var T0 = area * 0.0055, T = T0, u2 = 0, it = 0, sc = Math.max(W, H) / 1000, N = act.length;
  act.forEach(function (i) { E += val(i); }); save();
  /* Löcher: grobes Raster der freien Fläche ohne die Namen, darin die Punkte mit dem meisten Platz ringsum */
  var cz = 4, cw = Math.ceil(W / cz), ch = Math.ceil(H / cz), MC = new Uint8Array(cw * ch), FC = new Float32Array(cw * ch), hx = new Int32Array(4096), hr = new Float32Array(4096), hn = 0, x, y;
  for (y = 0; y < ch; y++) for (x = 0; x < cw; x++) { var xa = x * cz, ya = y * cz, xb = Math.min(W, xa + cz), yb = Math.min(H, ya + cz); if (I[yb * W1 + xb] - I[ya * W1 + xb] - I[yb * W1 + xa] + I[ya * W1 + xa] === (xb - xa) * (yb - ya)) MC[y * cw + x] = 1; }
  var lmin = 1e9; function loecher() {
    var i, x, y, v, q, k; for (i = 0; i < cw * ch; i++) FC[i] = MC[i] ? 1e4 : 0;
    for (k = 0; k < N; k++) { i = act[k]; var xa = Math.max(0, Math.floor((X0[i] - G) / cz)), xb = Math.min(cw, Math.ceil((X1[i] + G) / cz)), ya = Math.max(0, Math.floor((Y0[i] - G) / cz)), yb = Math.min(ch, Math.ceil((Y1[i] + G) / cz)); for (y = ya; y < yb; y++) for (x = xa; x < xb; x++) FC[y * cw + x] = 0; }
    for (y = 0; y < ch; y++) for (x = 0; x < cw; x++) { q = y * cw + x; if (!FC[q]) continue; if (!x || !y || x === cw - 1 || y === ch - 1) { FC[q] = 1; continue; } v = Math.min(FC[q - 1] + 1, FC[q - cw] + 1, FC[q - cw - 1] + 1.414, FC[q - cw + 1] + 1.414); if (v < FC[q]) FC[q] = v; }
    hn = 0; var mind = Math.max(1.5, lmin / 2 / cz * 0.8);
    for (y = ch - 2; y > 0; y--) for (x = cw - 2; x > 0; x--) { q = y * cw + x; if (!FC[q]) continue; v = Math.min(FC[q + 1] + 1, FC[q + cw] + 1, FC[q + cw + 1] + 1.414, FC[q + cw - 1] + 1.414); if (v < FC[q]) FC[q] = v; if (FC[q] >= mind) { if (hn < 4096) { hx[hn] = q; hr[hn++] = FC[q]; } else { k = (R() * 4096) | 0; if (hr[k] < FC[q]) { hx[k] = q; hr[k] = FC[q]; } } } }
  }
  for (var p0 in levels) lmin = Math.min(lmin, lim[p0][0]);
  while (N) {
    if ((it++ & 2047) === 0) { u2 = (uhr() - t0) / ms; if (u2 >= 1) break; T = T0 * Math.pow(0.003, u2); if ((it & 16383) === 1) loecher(); }
    i = act[(R() * N) | 0]; var q = R(), st = (0.5 + 19 * (1 - u2) * R()) * sc, d, p2;
    a0 = X0[i]; a1 = X1[i]; b0 = Y0[i]; b1 = Y1[i]; av = V[i]; ao = O[i];
    if (q < 0.5) {
      d = (R() - 0.5) * 3 * st; p2 = R();
      if (p2 < 0.2) a0 += d; else if (p2 < 0.4) a1 += d; else if (p2 < 0.6) b0 += d; else if (p2 < 0.8) b1 += d;
      else { var z = 1 + (R() - 0.45) * 0.12 * (1.1 - u2), w = (a1 - a0) * z, h = (b1 - b0) * z; if (R() < 0.5) a1 = a0 + w; else a0 = a1 - w; if (R() < 0.5) b1 = b0 + h; else b0 = b1 - h; }
    } else if (q < 0.8) {
      var dx = (R() - 0.5) * 2 * st, dy = (R() - 0.5) * 2 * st; if (R() < 0.5) { if (R() < 0.5) dx = 0; else dy = 0; }
      a0 += dx; a1 += dx; b0 += dy; b1 += dy;
    } else if (q < 0.9) {
      var L = lim[words[i].p]; av = (R() * words[i].vars.length) | 0; ao = ro();
      if (hn && R() < 0.7) { // Umzug in ein Loch, so groß wie es dort geht
        var ha = (R() * hn) | 0, hb = (R() * hn) | 0; if (hr[hb] > hr[ha]) ha = hb; if (hr[ha] * cz * 2.2 < L[0]) continue;
        if (!fit(i, (hx[ha] % cw + 0.5) * cz, (((hx[ha] / cw) | 0) + 0.5) * cz, L[0], L[1])) continue;
      } else { var z2 = R(); p2 = rp(); make(i, p2 % W, (p2 / W) | 0, L[0] + (L[1] - L[0]) * z2 * z2 * 0.8); }
    } else {
      j = act[(R() * N) | 0]; if (j === i || words[i].p !== words[j].p) continue;
      var A = fitIn(i, j), C = fitIn(j, i); if (!A || !C) continue;
      nichtJ = j; d = wert(i, A.x0, A.y0, A.x1, A.y1, A.o) - val(i); nichtJ = i; d += wert(j, C.x0, C.y0, C.x1, C.y1, C.o) - val(j); nichtJ = -1; if (d < 0 && R() > Math.exp(d / T)) continue;
      set(A); if (!inside() || !shape(i) || hit(i, j)) continue; set(C); if (!inside() || !shape(j) || hit(j, i)) continue;
      var gx = G, gy = G; if (ID[i] === ID[j]) gx = gy = fern; else if (A.o === C.o) { if (A.o) gy = luft(A.x1 - A.x0, C.x1 - C.x0); else gx = luft(A.y1 - A.y0, C.y1 - C.y0); }
      if (A.x0 < C.x1 + gx && C.x0 < A.x1 + gx && A.y0 < C.y1 + gy && C.y0 < A.y1 + gy) continue;
      put(i, A); put(j, C); E += d; if (E > B) save(); continue;
    }
    d = wert(i, a0, b0, a1, b1, ao) - val(i);
    if (d < 0 && R() > Math.exp(d / T)) continue;
    if (!shape(i) || !inside() || hit(i, -1)) continue;
    X0[i] = a0; X1[i] = a1; Y0[i] = b0; Y1[i] = b1; V[i] = av; O[i] = ao; E += d; if (E > B) save();
  }
  function fitIn(i, j) {
    av = (R() * words[i].vars.length) | 0; ao = nurQ ? 0 : R() < 0.2 ? 1 - O[j] : O[j];
    var w = X1[j] - X0[j], h = Y1[j] - Y0[j], L = ao ? h : w, S = ao ? w : h, as = words[i].vars[av], t = 0, mx = 0;
    for (var z = 0; z < as.length; z++) { t += 1 / as[z]; if (as[z] > mx) mx = as[z]; }
    var g = G * (as.length - 1), wd = L; if (wd * t + g > S) wd = (S - g) / t; if (wd < 2) return null;
    make(i, (X0[j] + X1[j]) / 2, (Y0[j] + Y1[j]) / 2, wd / mx); return { x0: a0, x1: a1, y0: b0, y1: b1, v: av, o: ao };
  }
  function set(A) { a0 = A.x0; a1 = A.x1; b0 = A.y0; b1 = A.y1; av = A.v; ao = A.o; }
  function put(i, A) { X0[i] = A.x0; X1[i] = A.x1; Y0[i] = A.y0; Y1[i] = A.y1; V[i] = A.v; O[i] = A.o; }
  return act.map(function (i) { return { t: 'r', w: words[i].i, p: words[i].p, v: best[4][i], x: best[0][i], y: best[1][i], W: best[2][i] - best[0][i], H: best[3][i] - best[1][i], r: best[5][i] }; });
}

/* ===== Hilfen für Richtung und Ränder ===== */
/* Maske um 90 Grad drehen: senkrechte Namen werden wie waagerechte gesetzt und danach zurückgedreht */
function dreheM(m, W, H) { var o = new Uint8Array(W * H), x, y; for (y = 0; y < H; y++) for (x = 0; x < W; x++) if (m[y * W + x]) o[x * H + (H - 1 - y)] = 1; return o; }
function dreheJ(j) { var o = {}; for (var k in j) o[k] = j[k]; o.W = j.H; o.H = j.W; return o; }
function zurueck(items, H) { return items.map(function (b) { b.x0 = b.x; return { t: 'r', w: b.w, p: b.p, v: b.v, x: b.y, y: H - b.x - b.W, W: b.H, H: b.W, r: 1 - b.r }; }); }
/* genaue Abstände zum Rand der Form */
function weite(m, W, H) {
  var INF = 1e12, D = new Float64Array(W * H), n = Math.max(W, H), f = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1), x, y, i, q, k, s, r, d;
  for (i = 0; i < D.length; i++) D[i] = m[i] ? INF : 0;
  // erst die Spalten, dann die Zeilen: untere Hüllkurve von Parabeln (ohne Funktionsaufrufe, das zählt hier)
  for (x = 0; x < W; x++) {
    for (q = 0; q < H; q++) f[q] = D[q * W + x]; k = 0; v[0] = 0; z[0] = -INF; z[1] = INF;
    for (q = 1; q < H; q++) { do { r = v[k]; s = (f[q] + q * q - f[r] - r * r) / (2 * q - 2 * r); } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = INF; }
    k = 0; for (q = 0; q < H; q++) { while (z[k + 1] < q) k++; d = q - v[k]; D[q * W + x] = d * d + f[v[k]]; }
  }
  var o = new Float32Array(W * H);
  for (y = 0; y < H; y++) {
    for (q = 0; q < W; q++) f[q] = D[y * W + q]; k = 0; v[0] = 0; z[0] = -INF; z[1] = INF;
    for (q = 1; q < W; q++) { do { r = v[k]; s = (f[q] + q * q - f[r] - r * r) / (2 * q - 2 * r); } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = INF; }
    // der Bildrand zählt als Rand
    k = 0; for (q = 0; q < W; q++) { while (z[k + 1] < q) k++; d = q - v[k]; s = Math.sqrt(d * d + f[v[k]]); o[y * W + q] = s ? Math.min(s, q + 1, y + 1, W - q, H - y) : 0; }
  }
  return o;
}
/* Außenlinien aller Flächen mit D >= lv, im Uhrzeigersinn */
function linien(D, W, H, lv, minA) {
  var seen = new Uint8Array(W * H), out = [], x, y, i, st = [], NX = [1, 1, 0, -1, -1, -1, 0, 1], NY = [0, 1, 1, 1, 0, -1, -1, -1];
  function in_(a, b) { return a >= 0 && b >= 0 && a < W && b < H && D[b * W + a] >= lv; }
  for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
    i = y * W + x; if (seen[i] || D[i] < lv) continue; var a = 0, mx = 0; st.push(i); seen[i] = 1; while (st.length) { var c = st.pop(), cx = c % W, cy = (c / W) | 0; a++; if (D[c] > mx) mx = D[c]; if (cx && !seen[c - 1] && D[c - 1] >= lv) { seen[c - 1] = 1; st.push(c - 1); } if (cx < W - 1 && !seen[c + 1] && D[c + 1] >= lv) { seen[c + 1] = 1; st.push(c + 1); } if (cy && !seen[c - W] && D[c - W] >= lv) { seen[c - W] = 1; st.push(c - W); } if (cy < H - 1 && !seen[c + W] && D[c + W] >= lv) { seen[c + W] = 1; st.push(c + W); } }
    if (a < minA) continue; var p = [[x, y]], px = x, py = y, d = 6, n = 0; // Randverfolgung ab dem obersten Punkt
    do { var k, gef = false; for (k = 0; k < 8; k++) { var e = (d + 6 + k) % 8; if (in_(px + NX[e], py + NY[e])) { px += NX[e]; py += NY[e]; d = e; gef = true; break; } } if (!gef) break; p.push([px, py]); } while ((px !== x || py !== y) && ++n < 60000);
    if (p.length > 24) out.push({ p: p, max: mx });
  }
  return out;
}
/* Kontur: Bänder, die innen am Rand entlanglaufen. Ecken und Engstellen bleiben frei für Zeilen und Glieder. */
function ringe(m, W, H, G, area, t, runden) {
  var out = [], r;
  for (r = 0; r < runden; r++) {
    var D = weite(m, W, H), hb = t / 2, st = 2, neu = [];
    linien(D, W, H, hb, t * t * 1.4).forEach(function (l) {
      if (l.max < t * 1.5) return; var q = takt(l.p.map(function (a) { return [a[0], a[1], 0]; }), st), n = q.length, k = Math.max(3, Math.round(t * 0.2)), i, j; if (n < 40) return;
      function im(i) { return ((i % n) + n) % n; }
      for (var ps = 0; ps < 2; ps++) q = q.map(function (_, i) { var a = 0, b = 0; for (var j = -k; j <= k; j++) { var z = q[im(i + j)]; a += z[0]; b += z[1]; } return [a / (2 * k + 1), b / (2 * k + 1), hb]; });
      var T = q.map(function (_, i) { var a = q[im(i - 3)], b = q[im(i + 3)], u = b[0] - a[0], v = b[1] - a[1], L = Math.hypot(u, v) || 1; return [u / L, v / L]; });
      function frei(x, y) { x = Math.round(x); y = Math.round(y); return x >= 0 && y >= 0 && x < W && y < H && m[y * W + x]; }
      function tiefe(x, y) { x = Math.round(x); y = Math.round(y); return x >= 0 && y >= 0 && x < W && y < H ? D[y * W + x] : 0; }
      var O = [], U = [], gut = new Uint8Array(n), kw = Math.max(4, Math.round(t * 0.55 / st));
      for (i = 0; i < n; i++) {
        var p = q[i], e = T[i], a = 0, b = 0; if (frei(p[0], p[1])) { while (a < hb && frei(p[0] + e[1] * (a + 1), p[1] - e[0] * (a + 1))) a++; while (b < hb && frei(p[0] - e[1] * (b + 1), p[1] + e[0] * (b + 1))) b++; } O.push(a); U.push(b);
        var A = T[im(i - kw)], B = T[im(i + kw)], an = Math.acos(Math.max(-1, Math.min(1, A[0] * B[0] + A[1] * B[1]))), tf = Math.max(tiefe(p[0] - e[1] * t * 0.95, p[1] + e[0] * t * 0.95), tiefe(p[0] - e[1] * t * 1.3, p[1] + e[0] * t * 1.3));
        gut[i] = a >= hb * 0.8 && b >= hb * 0.84 && an < 0.92 && tf > t * 1.18 ? 1 : 0;
      }
      // Leserichtung: oben im Uhrzeigersinn, unten dagegen, damit nichts auf dem Kopf steht
      var ri = new Int8Array(n), f = Math.round(t * 1.1 / st); for (i = 0; i < n; i++) { var s = 0; for (j = -f; j <= f; j++) s += T[im(i + j)][0] >= -0.3 ? 1 : -1; ri[i] = s >= 0 ? 1 : -1; }
      var start = 0; for (i = 0; i < n; i++) if (!gut[i] || ri[i] !== ri[im(i - 1)]) { start = i; break; }
      var lauf = []; function ab() { if (lauf.length * st >= t * 2.1) neu.push(bauen(lauf)); lauf = []; }
      for (j = 0; j < n; j++) { i = im(start + j); if (!gut[i] || (lauf.length && ri[i] !== ri[lauf[lauf.length - 1]])) ab(); if (gut[i]) lauf.push(i); } ab();
      function bauen(l) {
        var kopf = ri[l[0]] < 0, z = kopf ? l.slice().reverse() : l, P = z.map(function (i) { return q[i]; }), N = P.length;
        var TT = z.map(function (i) { return kopf ? [-T[i][0], -T[i][1]] : T[i]; }), OO = z.map(function (i) { return kopf ? U[i] : O[i]; }), UU = z.map(function (i) { return kopf ? O[i] : U[i]; });
        function mm(A, r, f) { return A.map(function (_, i) { var v = f ? 0 : 1e9, c = 0; for (var j = Math.max(0, i - r); j <= Math.min(N - 1, i + r); j++) { if (f) { v += A[j]; c++; } else v = Math.min(v, A[j]); } return f ? v / c : v; }); } OO = mm(mm(OO, 4), 4, 1); UU = mm(mm(UU, 4), 4, 1);
        // am Stoß zweier Bänder etwas Luft lassen
        var weg = Math.min(Math.ceil(G * 0.8 / st), (N / 8) | 0); P = P.slice(weg, N - weg); TT = TT.slice(weg, N - weg); OO = OO.slice(weg, N - weg); UU = UU.slice(weg, N - weg); N = P.length;
        var w = OO.map(function (v, i) { return v + UU[i]; }), wm = w.reduce(function (a, b) { return a + b; }, 0) / N, La = [0], dr = 0; for (var i = 1; i < N; i++) { La.push(La[i - 1] + st * 2 / (w[i] + w[i - 1])); dr += Math.asin(Math.max(-1, Math.min(1, TT[i - 1][0] * TT[i][1] - TT[i - 1][1] * TT[i][0]))); }
        return { band: 1, ring: 1, p: P, T: TT, O: OO, U: UU, w: w, n: N, L: (N - 1) * st, wm: wm, La: La, lam: La[N - 1], a: (N - 1) * st * wm, dreh: Math.abs(dr) * 57.3, wi: 0, rows: [] };
      }
    });
    if (!neu.length) break; neu.forEach(function (b) { belegen(b, m, W, H, G); }); out = out.concat(neu);
  }
  return out;
}

/* ===== Kacheln =====
   Freie Rechtecke werden der Größe nach gesucht und mit bündigen Zeilen gefüllt: Jede Zeile ist genau so lang wie ihre Kachel.
   So liegen die Namen dicht an dicht, ohne ausgefranste Ränder. o: {quer, hoch, top, low, lang, tief, bunt} */
function kacheln(job, frei, words, R, area, o) {
  var W = job.W, H = job.H, G = job.gap, q = Math.max(1, Math.min(3, Math.round(o.low / 7))) + (o.grob ? 1 : 0), cw = (W / q) | 0, ch = (H / q) | 0, F = new Uint8Array(cw * ch), x, y, i, out = [], pool = words, used = {}, stellen = {}, kurz = 1e9;
  for (y = 0; y < ch; y++) for (x = 0; x < cw; x++) { var ok = 1; for (var a = 0; a < q && ok; a++) for (var b = 0; b < q; b++) if (!frei[(y * q + a) * W + x * q + b]) { ok = 0; break; } F[y * cw + x] = ok; }
  if (o.used) used = o.used; var orte = o.orte || {}, rad = Math.sqrt(area) * 0.17, nahe = Math.sqrt(area) * 0.1, gesetzt = 0;
  pool.forEach(function (w) { if (used[w.i] === undefined) used[w.i] = o.schon && o.schon[w.i] ? 1 + (w.p === 1 ? 0.5 : 0) : 0; kurz = Math.min(kurz, w.vars[0][0]); });
  /* wie nah steht derselbe Name schon? 0 = weit weg, 1 = stößt an (Abstand zum Kasten des anderen) */
  function nahbei(i, x, y) { var l = orte[i], b = 0; if (l) for (var k = 0; k < l.length; k += 4) { var dx = x < l[k] ? l[k] - x : x > l[k + 2] ? x - l[k + 2] : 0, dy = y < l[k + 1] ? l[k + 1] - y : y > l[k + 3] ? y - l[k + 3] : 0, d = 1 - Math.sqrt(dx * dx + dy * dy) / nahe; if (d > b) b = d; } return b; }
  function zu(x0, y0, x1, y1) { x0 = Math.max(0, Math.floor(x0 / q)); y0 = Math.max(0, Math.floor(y0 / q)); x1 = Math.min(cw, Math.ceil(x1 / q)); y1 = Math.min(ch, Math.ceil(y1 / q)); for (var y = y0; y < y1; y++) if (x1 > x0) F.fill(0, y * cw + x0, y * cw + x1); }
  function wert(w, h) { // nutzbare Größe eines Rechtecks
    var a = o.quer && h >= o.low && w >= o.low * kurz * 0.92, b = o.hoch && w >= o.low && h >= o.low * kurz * 0.92; if (!a && !b) return 0;
    var va = a ? Math.min(w, o.lang) * Math.min(h, o.tief) : 0, vb = b ? Math.min(h, o.lang) * Math.min(w, o.tief) : 0; return Math.max(va, vb);
  }
  function suche() {
    var hh = new Int32Array(cw + 1), S = new Int32Array(cw + 2), L = [], top, x, y;
    for (y = 0; y < ch; y++) { top = 0; var anf = 0; for (x = 0; x <= cw; x++) { var h = x < cw && F[y * cw + x] ? ++hh[x] : (hh[x] = 0); while (top && hh[S[top - 1]] > h) { var g = hh[S[--top]], l = top ? S[top - 1] + 1 : anf, bw = (x - l) * q, bh = g * q, v = wert(bw, bh); if (v) { if (L.length < 4000) L.push([v, l * q, (y - g + 1) * q, bw, bh]); else { var k = (R() * 4000) | 0; if (L[k][0] < v) L[k] = [v, l * q, (y - g + 1) * q, bw, bh]; } } } if (h) { while (top && hh[S[top - 1]] === h) top--; S[top++] = x; } else anf = x + 1; } }
    return L.sort(function (a, b) { return b[0] - a[0]; });
  }
  /* bündige Zeile: Folge von Namen, deren natürliche Länge zur Kachel passt */
  function zeile(lang, cap, tab, zx, zy, ux, uy) {
    var best = null, bv = 1e9, gx = Math.max(G * 1.5, cap * 0.2), mu = 1e9; pool.forEach(function (w) { mu = Math.min(mu, used[w.i]); });
    for (var t = 0; t < 70; t++) {
      var l = [], rest = lang, str = 0; for (var k = 0; k < 9; k++) { var c = null, cv = 1e9; for (var z = 0; z < 4; z++) { var w = pool[(R() * pool.length) | 0], a = w.vars[0][0] * cap + (l.length ? gx : 0), u = (used[w.i] - mu) * 0.5 + (tab[w.i] ? 1.2 : 0) + (l.indexOf(w) >= 0 ? 3 : 0) + (a > rest * 1.12 || (o.einmal && (o.einmal[w.i] || l.indexOf(w) >= 0)) ? 50 : 0) + R() * 0.4; if (u < cv) { var pm = lang - rest + a / 2; u += 3 * nahbei(w.i, zx + ux * pm, zy + uy * pm); } if (u < cv) { cv = u; c = w; } } if (cv > 40) break; l.push(c); str += cv; rest -= c.vars[0][0] * cap + (l.length > 1 ? gx : 0); if (rest < cap * kurz * 0.7) break; }
      if (!l.length) continue; var s = 0; l.forEach(function (w) { s += w.vars[0][0] * cap; }); var d = Math.log((lang - gx * (l.length - 1)) / s), v = Math.abs(d) * (d < 0 ? 9 : 6) + str * 0.25 / l.length; if (d < -0.12) continue; if (v < bv) { bv = v; best = { l: l, s: d > 0.115 ? 1.1 : Math.exp(d), voll: d <= 0.115 }; }
    } return best;
  }
  function kachel(r) {
    var x = r[1], y = r[2], w = r[3], h = r[4], a = o.quer && h >= o.low && w >= o.low * kurz * 0.92, b = o.hoch && w >= o.low && h >= o.low * kurz * 0.92, v = !a ? 1 : !b ? 0 : (w > h * 1.9 ? 0.12 : h > w * 1.9 ? 0.88 : 0.5) > R() ? 1 : 0;
    var L = v ? h : w, S = v ? w : h, lang = Math.min(L, o.lang * (0.75 + 0.5 * R())), tief = Math.min(S, o.tief * (0.6 + 0.4 * R())); if (L - lang < o.low * 1.6) lang = L; if (S - tief < o.low * 1.25) tief = S;
    // Zeilenhöhe: große Kacheln dürfen große Namen tragen
    var zi = o.low * Math.pow(o.top / o.low, Math.pow(R(), o.dichte || 1)), k = Math.max(1, Math.round((tief + G) / (zi + G))); while (k > 1 && (tief - (k - 1) * G) / k < o.low) k--; if (o.einmal && k > 1) { k = 1; tief = Math.min(tief, Math.max(zi, o.low)); } var cap = (tief - (k - 1) * G) / k; if (cap > o.top * 1.15) { cap = o.top; tief = cap * k + G * (k - 1); } while (cap * kurz > lang * 1.02 && cap > o.low) { k++; cap = (tief - (k - 1) * G) / k; } if (cap < o.low * 0.97) { cap = o.low; k = 1; tief = cap; }
    // an welche Ecke? an die, die schon anstößt
    var ex = R() < 0.5, ey = R() < 0.5, x0 = v ? (ex ? x : x + w - tief) : (ex ? x : x + w - lang), y0 = v ? (ey ? y : y + h - lang) : (ey ? y : y + h - tief), tab = {}, n = 0;
    for (var i = 0; i < k; i++) {
      var z = v ? zeile(lang, cap, tab, x0 + i * (cap + G) + cap / 2, y0 + lang, 0, -1) : zeile(lang, cap, tab, x0, y0 + i * (cap + G) + cap / 2, 1, 0); if (!z) continue; var gx = Math.max(G * 1.5, cap * 0.2), p = 0, qq = i * (cap + G); if (!z.voll && !ex) { var su = gx * (z.l.length - 1); z.l.forEach(function (w) { su += w.vars[0][0] * cap * z.s; }); p = v ? 0 : lang - su; }
      z.l.forEach(function (wo) { var bb = wo.vars[0][0] * cap * z.s; out.push(v ? { t: 'r', w: wo.i, p: o.bunt ? wo.p : 4, v: 0, x: x0 + qq, y: y0 + lang - p - bb, W: cap, H: bb, r: 1 } : { t: 'r', w: wo.i, p: o.bunt ? wo.p : 4, v: 0, x: x0 + p, y: y0 + qq, W: bb, H: cap, r: 0 }); if (v) zu(x0 + qq - G, y0 + lang - p - bb - G, x0 + qq + cap + G, y0 + lang - p + G); else zu(x0 + p - G, y0 + qq - G, x0 + p + bb + G, y0 + qq + cap + G); var ol = orte[wo.i] || (orte[wo.i] = []); if (v) ol.push(x0 + qq, y0 + lang - p - bb, x0 + qq + cap, y0 + lang - p); else ol.push(x0 + p, y0 + qq, x0 + p + bb, y0 + qq + cap); p += bb + gx; used[wo.i]++; tab[wo.i] = 1; n++; gesetzt++; if (o.einmal) o.einmal[wo.i] = 1; });
    }
    if (!n) zu(x, y, x + w, y + h); else if (o.einmal) o.fern.push(v ? [x0 + tief / 2, y0 + lang / 2] : [x0 + lang / 2, y0 + tief / 2]);
  }
  for (var it = 0; it < 400 && (it < (o.mind || 0) || uhr() < o.bis); it++) { // die ersten Runden laufen immer, auch wenn die Zeit schon um ist: Kein Name darf fehlen
    var C = suche(); if (!C.length) break;
    // die großen Kacheln der zweiten Stufe nicht nebeneinander: Plätze nahe einer schon gesetzten zurückstellen
    if (o.einmal && o.fern.length) { var C1 = C.filter(function (c) { var mx = c[1] + c[3] / 2, my = c[2] + c[4] / 2; return !o.fern.some(function (f) { return Math.hypot(f[0] - mx, f[1] - my) < rad * 1.7; }); }); if (C1.length && C1[0][0] > C[0][0] * 0.3) C = C1; }
    var gr = C[0][0], nah = [], g = 0;
    for (i = 0; i < C.length && g < 40 && !(o.max && gesetzt >= o.max); i++) { var c = C[i]; if (c[0] < gr * 0.55) break; if (nah.some(function (d) { return c[1] < d[1] + d[3] + G && d[1] < c[1] + c[3] + G && c[2] < d[2] + d[4] + G && d[2] < c[2] + c[4] + G; })) continue; nah.push(c); kachel(c); g++; }
    if (out.length > 1600 || (o.max && gesetzt >= o.max)) break;
  }
  return out;
}
/* Zum Schluss wächst jeder gerade Name nach allen Seiten, bis er anstößt. Die Buchstaben werden dabei höchstens leicht breiter oder schmaler. */
function wachse(items, m, W, H, G, words, bis) {
  var W1 = W + 1, I = integral(m, W, H), byI = {}, t0 = uhr(), Z = 48, nx = Math.ceil(W / Z), ny = Math.ceil(H / Z), g = []; words.forEach(function (w) { byI[w.i] = w; }); items = items.filter(function (b) { return b.t === 'r'; }); for (var i = 0; i < nx * ny; i++) g.push([]);
  function ein(b) { for (var y = Math.max(0, (b.y / Z | 0) - 1); y <= Math.min(ny - 1, (b.y + b.H) / Z + 1 | 0); y++) for (var x = Math.max(0, (b.x / Z | 0) - 1); x <= Math.min(nx - 1, (b.x + b.W) / Z + 1 | 0); x++) if (g[y * nx + x].indexOf(b) < 0) g[y * nx + x].push(b); } items.forEach(ein);
  function pass(b, x0, y0, x1, y1) {
    var a = Math.floor(x0), c = Math.floor(y0), d = Math.ceil(x1), e = Math.ceil(y1); if (a < 0 || c < 0 || d > W || e > H || I[e * W1 + d] - I[c * W1 + d] - I[e * W1 + a] + I[c * W1 + a] !== (d - a) * (e - c)) return false;
    var wd = b.r ? y1 - y0 : x1 - x0, ht = b.r ? x1 - x0 : y1 - y0, as = byI[b.w].vars[b.v], t = 0; as.forEach(function (q) { t += wd / q; }); var q = (ht - G * (as.length - 1)) / t; if (q < 0.86 || q > 1.13) return false;
    for (var gy = Math.max(0, y0 / Z | 0); gy <= Math.min(ny - 1, y1 / Z | 0); gy++) for (var gx = Math.max(0, x0 / Z | 0); gx <= Math.min(nx - 1, x1 / Z | 0); gx++) { var L = g[gy * nx + gx]; for (var k = 0; k < L.length; k++) { var o = L[k]; if (o === b) continue; var c0 = Math.max(G * 1.5, Math.min(G * 4.5, 0.18 * Math.min(o.r ? o.W : o.H, b.r ? b.W : b.H))), sx = !o.r && !b.r ? c0 : G, sy = o.r && b.r ? c0 : G; if (x0 < o.x + o.W + sx - 0.01 && o.x < x1 + sx - 0.01 && y0 < o.y + o.H + sy - 0.01 && o.y < y1 + sy - 0.01) return false; } } return true;
  }
  for (var s = 4; s >= 0.5; s /= 2) for (var ps = 0; ps < 10; ps++) { var was = 0; if (ps && uhr() > bis) break; /* je Schrittweite mindestens ein Durchgang */ items.forEach(function (b) { for (var k = 0; k < 8; k++) { var h = k >= 4, l = k % 4 === 0 ? s : 0, r = k % 4 === 1 ? s : 0, o = k % 4 === 2 ? s : 0, u = k % 4 === 3 ? s : 0; if (h) { var v = b.H / b.W; l = k & 1 ? s : 0; r = s - l; o = k & 2 ? s * v : 0; u = s * v - o; } if (pass(b, b.x - l, b.y - o, b.x + b.W + r, b.y + b.H + u)) { b.x -= l; b.y -= o; b.W += l + r; b.H += o + u; was = 1; ein(b); } } }); if (!was) break; }
}
/* freie Fläche nach Abzug der schon gesetzten geraden Namen */
function uebrig(m, items, W, H, G) { var o = m.slice(); items.forEach(function (b) { if (b.t !== 'r') return; var x0 = Math.max(0, Math.floor(b.x - G)), x1 = Math.min(W, Math.ceil(b.x + b.W + G)), y0 = Math.max(0, Math.floor(b.y - G)), y1 = Math.min(H, Math.ceil(b.y + b.H + G)); for (var y = y0; y < y1; y++) o.fill(0, y * W + x0, y * W + x1); }); return o; }

/* ===== Glieder finden: Arme, Beine, Schwänze, Äste =====
   Die Mittellinie eines Gliedes liegt dort, wo die nächsten Randpunkte einander gegenüberliegen.
   Entlang dieser Linie laufen die Namen, statt schräg zerschnitten oder in winzige Stücke zerlegt zu werden. */
function glieder(m, W, H, o) {
  var w = Math.ceil(W / 2), h = Math.ceil(H / 2), N = w * h, i, x, y, q, M = new Uint8Array(N), INF = 1e4;
  for (y = 0; y < h; y++) for (x = 0; x < w; x++) { var X = Math.min(W - 1, 2 * x), Y = Math.min(H - 1, 2 * y), X1 = Math.min(W - 1, X + 1), Y1 = Math.min(H - 1, Y + 1); if (m[Y * W + X] + m[Y * W + X1] + m[Y1 * W + X] + m[Y1 * W + X1] >= 3) M[y * w + x] = 1; }
  // nächster Randpunkt je Bildpunkt (Vektoren in vier Durchläufen)
  var dx = new Int16Array(N), dy = new Int16Array(N), D = new Float32Array(N);
  for (i = 0; i < N; i++) { x = i % w; y = (i / w) | 0; if (!M[i]) D[i] = 0; else if (!x || !y || x === w - 1 || y === h - 1) { D[i] = 1; dx[i] = !x ? -1 : x === w - 1 ? 1 : 0; dy[i] = dx[i] ? 0 : !y ? -1 : 1; } else { D[i] = INF; dx[i] = INF; } }
  function sieh(i, j, a, b) { var u = dx[j] + a, v = dy[j] + b, d = u * u + v * v; if (d < D[i] * D[i]) { D[i] = Math.sqrt(d); dx[i] = u; dy[i] = v; } }
  for (y = 1; y < h - 1; y++) { for (x = 1; x < w - 1; x++) { i = y * w + x; if (!M[i]) continue; sieh(i, i - 1, -1, 0); sieh(i, i - w, 0, -1); sieh(i, i - w - 1, -1, -1); sieh(i, i - w + 1, 1, -1); } for (x = w - 2; x > 0; x--) { i = y * w + x; if (M[i]) sieh(i, i + 1, 1, 0); } }
  for (y = h - 2; y > 0; y--) { for (x = w - 2; x > 0; x--) { i = y * w + x; if (!M[i]) continue; sieh(i, i + 1, 1, 0); sieh(i, i + w, 0, 1); sieh(i, i + w + 1, 1, 1); sieh(i, i + w - 1, -1, 1); } for (x = 1; x < w - 1; x++) { i = y * w + x; if (M[i]) sieh(i, i - 1, -1, 0); } }
  // Mittellinie: benachbarte Punkte, deren nächste Randpunkte weit auseinander liegen
  var K = new Uint8Array(N), rmin = o.rmin / 2, stark = 1.5;
  for (y = 1; y < h - 1; y++) for (x = 1; x < w - 1; x++) { i = y * w + x; if (!M[i] || D[i] < rmin) continue; for (q = 0; q < 2; q++) { var j = q ? i + w : i + 1; if (!M[j]) continue; var u = dx[j] + (q ? 0 : 1) - dx[i], v = dy[j] + (q ? 1 : 0) - dy[i], r = Math.max(D[i], D[j]); if (u * u + v * v > stark * stark * r * r) K[D[i] >= D[j] ? i : j] = 1; } }
  // kleine Unterbrechungen schließen, dann auf eine Linie ausdünnen
  var K2 = new Uint8Array(N); for (y = 2; y < h - 2; y++) for (x = 2; x < w - 2; x++) { i = y * w + x; if (K[i]) for (q = -1; q <= 1; q++) for (var z = -1; z <= 1; z++) if (M[i + q * w + z]) K2[i + q * w + z] = 1; } K = duenn(K2, w, h);
  function nb(i) { var l = [], a = [1, -1, w, -w, w + 1, w - 1, -w + 1, -w - 1]; for (var z = 0; z < 8; z++) if (K[i + a[z]]) l.push(i + a[z]); return l; }
  function grad(i) { var l = nb(i), n = 0; l.forEach(function (a, k) { if (!l.slice(0, k).some(function (b) { return Math.abs(a - b) === 1 || Math.abs(a - b) === w; })) n++; }); return n; }
  // Linienzüge zwischen Enden und Verzweigungen
  var G = new Int8Array(N), seen = new Uint8Array(N), wege = [], P = []; for (i = 0; i < N; i++) if (K[i]) { G[i] = grad(i); P.push(i); }
  function lauf(s, n) { var l = [s]; seen[s] = 1; var c = n; while (c !== undefined) { l.push(c); seen[c] = 1; if (G[c] !== 2) break; var f = nb(c).filter(function (a) { return !seen[a]; }); f.sort(function (a, b) { var A = Math.abs(a - c), B = Math.abs(b - c); return (A === 1 || A === w ? 0 : 1) - (B === 1 || B === w ? 0 : 1); }); c = f[0]; } return l; }
  P.filter(function (i) { return G[i] > 2; }).forEach(function (s) { nb(s).forEach(function (n) { if (!seen[n] && G[n] <= 2) wege.push(lauf(s, n)); }); });
  P.filter(function (i) { return G[i] <= 1 && !seen[i]; }).forEach(function (s) { var n = nb(s)[0]; if (n !== undefined && !seen[n]) wege.push(lauf(s, n)); });
  P.forEach(function (s) { if (seen[s]) return; var n = nb(s).filter(function (a) { return !seen[a]; })[0]; if (n !== undefined) wege.push(lauf(s, n)); });
  // Züge, die an einer Verzweigung fast gerade weiterlaufen, verbinden
  function ende(l, e) { var a = e ? l[l.length - 1] : l[0], k = Math.min(l.length - 1, 14), b = e ? l[l.length - 1 - k] : l[k]; return { x: a % w, y: (a / w) | 0, tx: (a % w) - (b % w), ty: ((a / w) | 0) - ((b / w) | 0) }; }
  wege = wege.filter(function (l) { return l.length > 5; });
  // Enden und mögliche Paare nur einmal berechnen, nach jedem Verbinden nur für den neuen Zug nachführen
  var en = wege.map(function (l) { return [ende(l, 0), ende(l, 1), D[l[l.length >> 1]]]; }), kand = [];
  function paare(i, j) { var ra = en[i][2], rb = en[j][2]; if (Math.max(ra, rb) >= 1.9 * Math.min(ra, rb)) return; for (var q = 0; q < 4; q++) { var A = en[i][q & 1], B = en[j][q >> 1], ax = A.x - B.x, ay = A.y - B.y; if (ax > 7 || ax < -7 || ay > 7 || ay < -7 || ax * ax + ay * ay > 49) continue; var la = Math.hypot(A.tx, A.ty) || 1, lb = Math.hypot(B.tx, B.ty) || 1, c = -(A.tx * B.tx + A.ty * B.ty) / la / lb; if (c > 0.86) kand.push({ c: c, i: i, j: j, q: q }); } }
  for (i = 0; i < wege.length; i++) for (j = i + 1; j < wege.length; j++) paare(i, j);
  for (var rund = 0; rund < 40; rund++) {
    var bp = null; for (q = 0; q < kand.length; q++) { var k0 = kand[q]; if (!bp || k0.c > bp.c || (k0.c === bp.c && (k0.i < bp.i || (k0.i === bp.i && (k0.j < bp.j || (k0.j === bp.j && k0.q < bp.q)))))) bp = k0; } if (!bp) break;
    var bi = bp.i, bj = bp.j, la2 = wege[bi], lb2 = wege[bj]; if (!(bp.q & 1)) la2.reverse(); if (bp.q >> 1) lb2.reverse(); wege[bi] = la2.concat(lb2); wege.splice(bj, 1); en.splice(bj, 1); en[bi] = [ende(wege[bi], 0), ende(wege[bi], 1), D[wege[bi][wege[bi].length >> 1]]];
    kand = kand.filter(function (k) { return k.i !== bi && k.j !== bi && k.i !== bj && k.j !== bj; }); kand.forEach(function (k) { if (k.i > bj) k.i--; if (k.j > bj) k.j--; });
    for (j = 0; j < wege.length; j++) if (j !== bi) paare(Math.min(bi, j), Math.max(bi, j));
  }
  var out = [];
  wege.forEach(function (l) {
    var p = l.map(function (i) { return [2 * (i % w) + 1, 2 * ((i / w) | 0) + 1, 2 * D[i]]; }); p = glatt(p, 4); teil(p, 0);
  });
  function laenge(p) { var L = 0; for (var i = 1; i < p.length; i++) L += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return L; }
  /* dort abschneiden, wo das Glied in den Körper übergeht, und an scharfen Knicken teilen */
  function teil(p, tief) {
    if (p.length < 6) return; p = takt(p, 4); var n = p.length, i, k = 5, ok = new Uint8Array(n); if (n < 5) return;
    for (i = 0; i < n; i++) { var a = Math.max(0, i - k), b = Math.min(n - 1, i + k), ds = 4 * (b - a) || 1; ok[i] = Math.abs(p[b][2] - p[a][2]) / ds < 0.42 ? 1 : 0; }
    for (i = 0; i < n;) { while (i < n && !ok[i]) i++; var s = i; while (i < n && ok[i]) i++; if (i - s >= 4) knick(p.slice(s, i), s === 0, i === n, tief); }
  }
  function knick(p, freiA, freiB, tief) {
    var n = p.length, r = p.map(function (q) { return q[2]; }).sort(function (a, b) { return a - b; })[n >> 1], k = Math.max(3, Math.round(r * 0.9 / 4)), best = 0, bi = -1, i;
    for (i = k; i < n - k; i++) { var a = p[i - k], b = p[i], c = p[i + k], u = b[0] - a[0], v = b[1] - a[1], s = c[0] - b[0], t = c[1] - b[1], w1 = Math.acos(Math.max(-1, Math.min(1, (u * s + v * t) / (Math.hypot(u, v) * Math.hypot(s, t) || 1)))); if (w1 > best) { best = w1; bi = i; } }
    if (best > 0.8 && tief < 6) { var c1 = Math.max(1, Math.round(r * 0.35 / 4)); knick(p.slice(0, Math.max(0, bi - c1)), freiA, false, tief + 1); knick(p.slice(bi + c1), false, freiB, tief + 1); return; }
    if (n < 4) return; out.push({ p: p, r: r, L: laenge(p), A: freiA, B: freiB });
  }
  return out;
}
/* Zhang-Suen, nur auf den wenigen markierten Punkten */
function duenn(K, w, h) {
  var P = [], i; for (i = 0; i < K.length; i++) if (K[i]) P.push(i);
  for (var r = 0; r < 60; r++) { var weg = 0; for (var s = 0; s < 2; s++) { var L = []; P.forEach(function (i) { if (!K[i]) return; var a = K[i - w], b = K[i - w + 1], c = K[i + 1], d = K[i + w + 1], e = K[i + w], f = K[i + w - 1], g = K[i - 1], h2 = K[i - w - 1], n = a + b + c + d + e + f + g + h2; if (n < 2 || n > 6) return; var t = (!a && b) + (!b && c) + (!c && d) + (!d && e) + (!e && f) + (!f && g) + (!g && h2) + (!h2 && a); if (t !== 1) return; if (s ? a * c * g || a * e * g : a * c * e || c * e * g) return; L.push(i); }); L.forEach(function (i) { K[i] = 0; }); weg += L.length; } if (!weg) break; P = P.filter(function (i) { return K[i]; }); }
  return K;
}
function glatt(p, k) { return p.map(function (q, i) { var o = [0, 0, 0], n = 0; for (var j = -k; j <= k; j++) { var z = p[i + j]; if (i - Math.abs(j) < 0 || i + Math.abs(j) >= p.length) continue; o[0] += z[0]; o[1] += z[1]; o[2] += z[2]; n++; } return [o[0] / n, o[1] / n, o[2] / n]; }); }
/* gleichmäßig neu abtasten */
function takt(p, st) { var s = [0], i, n = p.length; for (i = 1; i < n; i++) s.push(s[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); var L = s[n - 1], N = Math.max(1, Math.round(L / st)), o = [], j = 0; for (i = 0; i <= N; i++) { var z = L * i / N; while (j < n - 2 && s[j + 1] < z) j++; var f = (z - s[j]) / (s[j + 1] - s[j] || 1); o.push(p[j].map(function (v, k) { return v + (p[j + 1][k] - v) * f; })); } return o; }

/* Glied abwickeln: Mittellinie bis an die Spitzen verlängern, links und rechts den wahren Rand messen und den Platz belegen */
function abwickeln(g, m, W, H, G, min) {
  function at(x, y) { x = Math.round(x); y = Math.round(y); return x >= 0 && y >= 0 && x < W && y < H && m[y * W + x]; }
  var st = 2, p = takt(g.p, st), n, i; p = glatt(p, Math.max(3, Math.min(24, Math.round(g.r / st * 0.55))));
  function verl(a, b, r) { var dx = a[0] - b[0], dy = a[1] - b[1], l = Math.hypot(dx, dy) || 1, o = []; for (var s = st; s < r * 1.5; s += st) { var X = a[0] + dx / l * s, Y = a[1] + dy / l * s; if (!at(X, Y)) break; o.push([X, Y, a[2]]); } return o; }
  var k = Math.min(p.length - 1, 5); if (g.A) p = verl(p[0], p[k], p[0][2]).reverse().concat(p); n = p.length; if (g.B) p = p.concat(verl(p[n - 1], p[n - 1 - k], p[n - 1][2])); n = p.length; if (n < 8) return null;
  // Leserichtung: von links nach rechts, bei steilen Teilen von unten nach oben
  var dx = p[n - 1][0] - p[0][0], dy = p[n - 1][1] - p[0][1]; if (Math.abs(dx) > 0.3 * Math.abs(dy) ? dx < 0 : dy > 0) p.reverse();
  var T = p.map(function (_, i) { var a = p[Math.max(0, i - 4)], b = p[Math.min(n - 1, i + 4)], u = b[0] - a[0], v = b[1] - a[1], l = Math.hypot(u, v) || 1; return [u / l, v / l]; });
  // o = oberer Rand (links der Laufrichtung), u = unterer Rand
  var O = [], U = []; for (i = 0; i < n; i++) { var q = p[i], t = T[i], mx = Math.max(q[2] * 1.55, 6) + 3, a = 0, b = 0; if (at(q[0], q[1])) { while (a < mx && at(q[0] + t[1] * (a + 1), q[1] - t[0] * (a + 1))) a++; while (b < mx && at(q[0] - t[1] * (b + 1), q[1] + t[0] * (b + 1))) b++; } O.push(a); U.push(b); }
  function mm(A, r, f) { return A.map(function (_, i) { var v = f ? 0 : 1e9, c = 0; for (var j = Math.max(0, i - r); j <= Math.min(n - 1, i + r); j++) { if (f) { v += A[j]; c++; } else v = Math.min(v, A[j]); } return f ? v / c : v; }); }
  O = mm(mm(O, 4), 4, 1); U = mm(mm(U, 4), 4, 1);
  var w = O.map(function (v, i) { return v + U[i]; }), srt = w.slice().sort(function (a, b) { return a - b; }), med = srt[(n * 0.6) | 0], lim = Math.max(min, med * 0.42), a0 = 0, b0 = n - 1; while (a0 < n && w[a0] < lim) a0++; while (b0 > a0 && w[b0] < lim) b0--;
  // Stufen im Rand (Knöpfe, Radläufe, Einschnitte) trennen das Glied
  var kq = 6, wc = w.slice(); for (i = 0; i < n; i++) { var ia = Math.max(0, i - kq), ib = Math.min(n - 1, i + kq), dd = (ib - ia) * st; if (Math.abs(O[ib] - O[ia]) / dd > 0.62 || Math.abs(U[ib] - U[ia]) / dd > 0.62) wc[i] = -1; }
  if (g.A || g.B) { for (i = 0; i < Math.min(n, 14); i++) if (wc[i] < 0) wc[i] = w[i] > lim ? w[i] : -1; for (i = Math.max(0, n - 14); i < n; i++) if (wc[i] < 0) wc[i] = w[i] > lim ? w[i] : -1; }
  // längstes Stück ohne Engstelle
  var bs = 0, be = -1, s0 = a0; for (i = a0; i <= b0 + 1; i++) if (i > b0 || w[i] < lim || wc[i] < 0) { if (i - s0 > be - bs) { bs = s0; be = i - 1; } s0 = i + 1; } if (be - bs < 6) return null;
  p = p.slice(bs, be + 1); T = T.slice(bs, be + 1); O = O.slice(bs, be + 1); U = U.slice(bs, be + 1); w = w.slice(bs, be + 1); n = p.length;
  var kr = 0, ki = 0; for (i = 0; i < n; i++) { var kw = Math.max(3, Math.round(w[i] / st / 2)), A1 = T[Math.max(0, i - kw)], B1 = T[Math.min(n - 1, i + kw)], an = Math.abs(Math.asin(Math.max(-1, Math.min(1, A1[0] * B1[1] - A1[1] * B1[0])))); if (A1[0] * B1[0] + A1[1] * B1[1] < 0) an = Math.PI - an; if (an > kr) { kr = an; ki = i; } }
  if (kr > 0.62) return { knick: p[ki], wert: kr };
  var L = (n - 1) * st, wm = w.reduce(function (a, b) { return a + b; }, 0) / n, La = [0]; for (i = 1; i < n; i++) La.push(La[i - 1] + st * 2 / (w[i] + w[i - 1])); var dreh = 0; for (i = 1; i < n; i++) dreh += Math.asin(Math.max(-1, Math.min(1, T[i - 1][0] * T[i][1] - T[i - 1][1] * T[i][0])));
  var ex = p[n - 1][0] - p[0][0], ey = p[n - 1][1] - p[0][1], wi = Math.atan2(Math.abs(ey), Math.abs(ex)) * 57.3;
  return { band: 1, p: p, T: T, O: O, U: U, w: w, n: n, L: L, wm: wm, La: La, lam: La[n - 1], a: L * wm, dreh: Math.abs(dreh) * 57.3, wi: Math.min(wi, 90 - wi), steil: wi > 45, rows: [] };
}
function belegen(b, m, W, H, G) { for (var i = 0; i < b.n; i++) for (var h = 0; h < 2; h++) { var j = Math.min(b.n - 1, i + h), x = (b.p[i][0] + b.p[j][0]) / 2, y = (b.p[i][1] + b.p[j][1]) / 2, t = b.T[i]; for (var s = -b.U[i] - G; s <= b.O[i] + G; s += 0.6) { var X = Math.round(x + t[1] * s), Y = Math.round(y - t[0] * s); if (X >= 0 && Y >= 0 && X < W && Y < H) m[Y * W + X] = 0; } } }
/* alle Glieder einer Form; m wird dabei freigeräumt. art 'k' = Kontur, 'g' = gerade: nur schräge und gebogene Glieder */
function baender(m, W, H, G, min, art, richt, platz) {
  var L = glieder(m, W, H, { rmin: Math.max(min * 0.55, 5) }), out = [], area = 0, i; for (i = 0; i < m.length; i++) area += m[i];
  L.forEach(function (g) { g.q = (g.L + (g.A ? g.r : 0) + (g.B ? g.r : 0)) / (2 * g.r); }); L = L.filter(function (g) { return g.q > 1.25; }).sort(function (a, b) { return b.q * Math.sqrt(b.L * b.r) - a.q * Math.sqrt(a.L * a.r); });
  function nimm(g, tief) {
    var b = abwickeln(g, m, W, H, G, min); if (!b) return;
    if (b.knick) { if (tief > 3) return; var bi = 0, bd = 1e9; g.p.forEach(function (q, i) { var d = Math.hypot(q[0] - b.knick[0], q[1] - b.knick[1]); if (d < bd) { bd = d; bi = i; } }); [[0, bi, g.A, false], [bi + 1, g.p.length, false, g.B]].forEach(function (t) { var p = g.p.slice(t[0], t[1]); if (p.length < 5) return; var L = 0; for (var i = 1; i < p.length; i++) L += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); var rr = p.map(function (q) { return q[2]; }).sort(function (a, b) { return a - b; })[p.length >> 1]; if (L > rr * 1.6) nimm({ p: p, r: rr, L: L, A: t[2], B: t[3] }, tief + 1); }); return; } var q = b.L / b.wm, schief = b.wi > 9 || b.dreh > 16;
    if (b.a < area * 0.0025 || q < 1.7) return; if (b.a > area * 0.45 && (art === 'g' || b.steil)) return;
    if (art === 'g' && !schief) return; if (art === 'k' && richt !== 'beides' && b.wi < 16 && b.dreh < 22 && b.wm > platz && (richt === 'quer') === b.steil) return; if (b.steil && q < 2.2) return; if (art === 'g' && q < 2.1) return;
    // sehr dicke Teile lesen sich mit waagerechten Zeilen besser
    if (b.steil && b.wm > Math.sqrt(area) * 0.42) return;
    out.push(b); belegen(b, m, W, H, G);
  }
  L.forEach(function (g) { nimm(g, 0); });
  return out;
}
/* ===== Verfahren 2: an die Kontur anpassen ===== */
function regionsOf(m, W, H, area) {
  var act = [], done = [], y, x, MIN = 12;
  for (y = 0; y <= H; y++) {
    var runs = []; if (y < H) for (x = 0; x < W;) { while (x < W && !m[y * W + x]) x++; var a = x; while (x < W && m[y * W + x]) x++; if (x - a >= MIN) runs.push([a, x]); }
    var nx = [], used = new Array(runs.length).fill(0), links = act.map(function (r) { var n = r.R.length - 1, l = []; runs.forEach(function (q, i) { if (q[0] < r.R[n] && q[1] > r.L[n]) { l.push(i); used[i]++; } }); return l; });
    act.forEach(function (r, i) {
      var l = links[i], n = r.L.length - 1, wid = r.R[n] - r.L[n], h = -1, rest = 0; l.forEach(function (z) { var b = runs[z][1] - runs[z][0]; rest += b; if (h < 0 || b > runs[h][1] - runs[h][0]) h = z; });
      if (h >= 0 && used[h] > 0) {
        var q = runs[h], bq = q[1] - q[0], jump = Math.abs(q[0] - r.L[n]) + Math.abs(q[1] - r.R[n]), haupt = used[h] === 1; if (!haupt) { haupt = true; act.forEach(function (o, k) { if (k !== i && links[k].indexOf(h) >= 0 && o.R[o.R.length - 1] - o.L[o.L.length - 1] > wid * 0.24) haupt = false; }); }
        if (haupt && rest - bq < bq * 0.24 && (n <= 10 || jump <= Math.max(22, wid * 0.24))) { r.L.push(q[0]); r.R.push(q[1]); nx.push(r); used[h] = -1; l.forEach(function (z) { if (z !== h && used[z] > 0) { used[z] = -1; nx.push({ y0: y, L: [runs[z][0]], R: [runs[z][1]] }); } }); return; }
      }
      done.push(r); l.forEach(function (z) { if (used[z] > 0) { var da = false; if (used[z] > 1) act.forEach(function (o, k) { if (k > i && links[k].indexOf(z) >= 0 && o.R[o.R.length - 1] - o.L[o.L.length - 1] > (runs[z][1] - runs[z][0]) * 0.76) da = true; }); if (da) { used[z]--; return; } used[z] = -1; nx.push({ y0: y, L: [runs[z][0]], R: [runs[z][1]] }); } });
    });
    runs.forEach(function (q, i) { if (!used[i]) nx.push({ y0: y, L: [q[0]], R: [q[1]] }); });
    act = nx;
  }
  return done.concat(act).filter(function (r) {
    r.h = r.L.length; r.a = 0; var mw = 0; for (var i = 0; i < r.h; i++) { var w = r.R[i] - r.L[i]; r.a += w; if (w > mw) mw = w; } r.mw = mw;
    return r.a > area * 0.004 && r.h >= 14 && mw >= 18;
  }).map(function (r) {
    function smooth(A, sgn) { var o = new Float64Array(A.length), k = 7; for (var i = 0; i < A.length; i++) { var s = 0, c = 0; for (var j = Math.max(0, i - k); j <= Math.min(A.length - 1, i + k); j++) { s += A[j]; c++; } s /= c; o[i] = sgn > 0 ? Math.max(s, A[i]) : Math.min(s, A[i]); } return o; }
    r.sL = smooth(r.L, 1); r.sR = smooth(r.R, -1); r.avg = r.a / r.h;
    var x0 = Math.min.apply(0, r.L), x1 = Math.max.apply(0, r.R); r.x0 = x0; r.x1 = x1;
    r.T = new Float64Array(x1 - x0 + 1).fill(1e6); r.B = new Float64Array(x1 - x0 + 1).fill(-1);
    for (var i = 0; i < r.h; i++) for (var x = r.L[i]; x < r.R[i]; x++) { var q = x - x0; if (i < r.T[q]) r.T[q] = i; if (i + 1 > r.B[q]) r.B[q] = i + 1; }
    for (x = 1; x < r.T.length; x++) if (r.B[x] < 0) { r.T[x] = r.T[x - 1]; r.B[x] = r.B[x - 1]; } for (x = r.T.length - 2; x >= 0; x--) if (r.B[x] < 0) { r.T[x] = r.T[x + 1]; r.B[x] = r.B[x + 1]; }
    return r;
  });
}
/* Zeilen auf Glieder und Flächen verteilen. Kosten: Verzerrung, Größe nach Wichtigkeit, Lesbarkeit, Wiederholungen */
function verteile(job, zonen, words, R, bis, frei) {
  var G = job.gap, n = words.length, nein = job.repeat === 'nein', W = words.map(function (w) { return { i: w.i, p: w.p, a: w.vars[0][0], vars: w.vars }; }), Z = zonen, tot = 0, i; Z.forEach(function (r) { tot += r.a; }); Z.forEach(function (r) { r.fr = r.a / tot; r.rows = []; });
  var sum = 0; W.forEach(function (w) { sum += w.a * KP[w.p] * KP[w.p]; }); var u = Math.sqrt(0.8 * tot / sum), low = Math.max(job.klein || 13, job.minCap), lieb = words.some(function (w) { return w.p === 1; }), basis = n, viel = Math.min(1, n / 7);
  // größte sinnvolle Höhe: was das passendste Feld für einen Liebling hergibt
  function gross(w) { var b = 0; Z.forEach(function (r) { var h = r.band ? Math.min(r.wm, r.L / (w.a * 1.02)) : r.frei ? Math.sqrt(r.a * 0.5 / w.a) : Math.min(r.h, r.avg / w.a); b = Math.max(b, h); }); return b; }
  function deckel() { var c = 1e9; W.slice(0, basis).forEach(function (w) { if (w.p === 1 || n < 4) c = Math.min(c, gross(w) * 0.92 / KP[w.p]); }); return c; } var uM = deckel(); u = Math.min(u, uM);
  function lue(h) { return Math.max(G * 1.7, h * 0.17); }
  function breite(r, a, b, erste, letzte) {
    var i0 = Math.max(0, Math.min(r.h - 1, a | 0)), i1 = Math.max(0, Math.min(r.h - 1, b | 0)), mid = Math.max(0, Math.min(r.h - 1, ((a + b) / 2) | 0));
    if (erste && r.gT && r.R[Math.min(2, r.h - 1)] - r.L[Math.min(2, r.h - 1)] < 0.8 * (r.R[i1] - r.L[i1])) { var k = Math.max(0, Math.min(r.h - 1, (a + (b - a) * 0.5) | 0)); return r.R[k] - r.L[k]; }
    if (letzte && r.gB && r.R[r.h - 3] - r.L[r.h - 3] < 0.8 * (r.R[i0] - r.L[i0])) { var k2 = Math.max(0, Math.min(r.h - 1, (b - (b - a) * 0.5) | 0)); return r.R[k2] - r.L[k2]; }
    return Math.max(4, kante(r, a, b).b);
  }
  function anlage(r) {
    var rows = r.rows, k = rows.length, i, j; if (!k) return null;
    if (r.frei) { var S = 0; rows.forEach(function (q) { q.forEach(function (w) { S += W[w].a * KP[W[w].p] * KP[W[w].p]; }); }); return { frei: Math.sqrt(0.72 * r.a / Math.max(S, 1e-6)), s: 1 }; }
    if (r.band) {
      var nutz = r.wm - G * (k - 1); if (nutz < 4 * k) return { bad: 1 }; var lam = r.lam * r.wm / nutz, f = [], F = 0; for (i = 0; i < k; i++) { var A = 0; for (j = 0; j < rows[i].length; j++) A += W[rows[i][j]].a; A += (rows[i].length - 1) * 0.2; f.push(lam / A); F += lam / A; }
      return { f: f.map(function (v) { return v / F; }), hs: f.map(function (v) { return v / F * nutz; }), s: 1 / F };
    }
    var use = r.h - G * (k - 1); if (use < k * 4) return { bad: 1 }; var hs = new Array(k).fill(use / k), s = 1;
    for (var ps = 0; ps < 3; ps++) { var y = 0, nh = [], S2 = 0; for (i = 0; i < k; i++) { var A2 = 0; for (j = 0; j < rows[i].length; j++) A2 += W[rows[i][j]].a; var h = Math.max(2, (breite(r, y, y + hs[i], i === 0, i === k - 1) - lue(hs[i]) * (rows[i].length - 1)) / A2); nh.push(h); S2 += h; y += hs[i] + G; } s = use / S2; hs = nh.map(function (h) { return h * s; }); }
    return { hs: hs, s: s };
  }
  function kosten(r) {
    if (!r.rows.length) return r.frei ? 6 * r.fr : nein ? 2 * r.fr : 9 + 30 * r.fr; var L = anlage(r); if (L.bad) return 60 + 3 * r.rows.length; var c = r.ring ? 25 * (r.rows.length - 1) : 0, l = Math.log(L.s), d = Math.max(0, Math.abs(l) - 0.1), da = {}; c += d * d * 16 * (0.45 + 2 * r.fr) + (Math.abs(l) > 0.38 ? 9 * (Math.abs(l) - 0.38) : 0);
    r.rows.forEach(function (row, i) {
      row.forEach(function (w, j) {
        var o = W[w], h = r.frei ? L.frei * KP[o.p] : L.hs[i], q = Math.log(h / (u * KP[o.p])), wdh = w >= basis;
        if (h < low) c += (wdh ? 7 : 5) * (low / h - 1) + 0.9; if (wdh) { c += r.frei ? 0.5 : 0.1 + 0.16 * Math.min(4, Math.max(0, (zahl[o.i] || 1) - 2)) * viel; var z = Math.log(h / (u * KP[1])); if (z > -0.15) c += 1.6 * (z + 0.15); if (lieb && !r.band && z > -0.3) c += 5 * (z + 0.3); if (q < 0) c += 0.3 * q * q; } else { c += q * q * (o.p === 1 ? 1 : 0.38) * (q < 0 ? 1 : 0.7); if (o.p === 1 && q < -0.3) c += 2.6 * (-0.3 - q); if (o.p === 1 && r.ring) c += 1.5; if (o.p >= 2 && q > 0.4) c += (o.p === 2 ? 1.6 : 1) * (q - 0.4); var zf = Math.log(h / (u * KP[1])); if (o.p >= 2 && zf > -0.1 && lieb) c += 2.2 * (zf + 0.1); if (o.p > 1 && lieb && !r.band && zf > -0.3) c += 5 * (zf + 0.3); }
        if (!r.frei) { if (da[o.i]) c += 0.3 * viel + 0.04; da[o.i] = 1; if (j && W[row[j - 1]].i === o.i) c += 0.5; if (i) r.rows[i - 1].forEach(function (z) { if (W[z].i === o.i) c += 0.22; }); }
      });
    });
    return c;
  }
  // Startbelegung: jeder Name in das Feld mit der besten Last
  function last(r) { var s = 0; r.rows.forEach(function (q) { q.forEach(function (z) { s += W[z].a * KP[W[z].p] * KP[W[z].p]; }); }); return s; }
  function setze(w) { var o = W[w], best = null, bv = -1e9; Z.forEach(function (r) { var h = u * KP[o.p], mxh = r.band ? r.wm : r.frei ? 1e9 : r.h, v = r.a / (last(r) + o.a * KP[o.p] * KP[o.p]) * Math.min(1, Math.pow(mxh / h, 2) + 0.05); if (v > bv) { bv = v; best = r; } }); var hh = u * KP[o.p], lw = best.band ? best.L : best.frei ? 1e9 : best.avg, zl = null; if (best.frei) { if (!best.rows.length) best.rows.push([]); best.rows[0].push(w); return; } best.rows.forEach(function (q) { var s = o.a; q.forEach(function (z) { s += W[z].a; }); if (s * hh < lw * 1.1) zl = q; }); if (zl) zl.push(w); else best.rows.push([w]); }
  W.map(function (_, i) { return i; }).sort(function (a, b) { return W[a].p - W[b].p || W[b].a - W[a].a; }).forEach(setze);
  var zahl = {}; W.forEach(function (w) { zahl[w.i] = 1; }); var letzte = 0;
  function neu() { var k = (R() * basis) | 0; for (var t = 0; t < 3; t++) { var j = (R() * basis) | 0; if (zahl[W[j].i] < zahl[W[k].i] || (zahl[W[j].i] === zahl[W[k].i] && W[j].p < W[k].p && R() < 0.4)) k = j; } W.push({ i: W[k].i, p: 3, a: W[k].a, vars: W[k].vars }); return W.length - 1; }
  function zaehl(rows, sg) { rows.forEach(function (q) { q.forEach(function (w) { if (w >= basis) zahl[W[w].i] += sg; }); }); }
  /* Feld neu belegen: passende Zeilenzahl, eigene Namen zuerst, dann Wiederholungen, bis die Zeilen ohne Verzerrung voll sind */
  function fuelle(r) {
    var eig = []; r.rows.forEach(function (q) { q.forEach(function (w) { if (w < basis) eig.push(w); }); }); var ho = r.band ? r.wm : r.h, la = r.band ? r.L : r.avg, c = u * KP[3] * (1 + R() * 1.5), k = r.ring ? 1 : Math.max(1, Math.min(Math.max(1, (ho / low) | 0), Math.round(ho / c))), rows = [], voll = []; for (var i = 0; i < k; i++) { rows.push([]); voll.push(r.band ? r.lam * k : la * k / ho); }
    function leer() { var b = 0; for (var i = 1; i < k; i++) if (voll[i] > voll[b]) b = i; return b; }
    eig.sort(function () { return R() - 0.5; }).forEach(function (w) { var b = leer(); rows[b].push(w); voll[b] -= W[w].a + 0.2; });
    for (var t = 0; t < 60; t++) { var b = leer(); if (rows[b].length && voll[b] < 1) break; var w = neu(); if (rows[b].length && W[w].a > voll[b] * 1.5) { var w2 = neu(); if (W[w2].a < W[w].a) w = w2; if (W[w].a > voll[b] * 1.7) { voll[b] = 0; continue; } } rows[b].splice((R() * (rows[b].length + 1)) | 0, 0, w); voll[b] -= W[w].a + 0.2; zahl[W[w].i] += 0.001; }
    r.rows = rows.filter(function (q) { return q.length; });
  }
  if (!nein) Z.forEach(function (r) { if (r.frei) return; var L = anlage(r); if (r.rows.length && L && !L.bad && Math.abs(Math.log(L.s)) < 0.3) return; var bv = 1e9, b = null, alt = r.rows; for (var t = 0; t < 8; t++) { r.rows = alt; fuelle(r); var c = kosten(r); if (c < bv) { bv = c; b = r.rows; } } r.rows = b; zaehl(b, 1); });
  var cs = Z.map(kosten), C = cs.reduce(function (a, b) { return a + b; }, 0), B = C, snap = Z.map(function (r) { return r.rows.map(function (q) { return q.slice(); }); }), t0 = uhr(), ms = Math.max(1, bis - t0), uu = 0, T = 0.8, it = 0, nZ = Z.length, bild = snap;
  function wahl() { var q = R(), k = 0; while (k < nZ - 1 && (q -= 0.5 * Z[k].fr + 0.5 / nZ) > 0) k++; return k; }
  while (true) {
    if ((it++ & 63) === 0) {
      uu = (uhr() - t0) / ms; if (uu >= 1) break; T = 0.7 * Math.pow(0.0012, uu);
      if (uu - letzte > 0.08 && uu < 0.7) { // Zielgröße nachführen
        letzte = uu; var lg = 0, ng = 0; Z.forEach(function (r) { var L = anlage(r); if (!L || L.bad) return; r.rows.forEach(function (row, i) { row.forEach(function (w) { if (w >= basis) return; var g = W[w].p === 1 ? 2 : 1; lg += g * Math.log((r.frei ? L.frei * KP[W[w].p] : L.hs[i]) / KP[W[w].p]); ng += g; }); }); }); if (ng) { u = Math.min(uM, Math.max(low / KP[3], Math.exp(lg / ng) * 1.04)); cs = Z.map(kosten); C = cs.reduce(function (a, b) { return a + b; }, 0); B = C; snap = Z.map(function (r) { return r.rows.map(function (q) { return q.slice(); }); }); }
      }
    }
    var a = wahl(), b = R() < 0.45 ? a : wahl(), ra = Z[a], rb = Z[b], q = R(), sa = ra.rows.map(function (q) { return q.slice(); }), sb = a === b ? null : rb.rows.map(function (q) { return q.slice(); }), dz = false, nl = W.length;
    if (q > 0.8 && !nein) { // Wiederholung dazu, weg, austauschen oder das ganze Feld neu belegen
      if (ra.frei) continue; dz = true;
      if (q < 0.835) fuelle(ra);
      else if (q < 0.89) { var w = neu(); if (!ra.rows.length || R() < 0.45) ra.rows.splice((R() * (ra.rows.length + 1)) | 0, 0, [w]); else { var r2 = ra.rows[(R() * ra.rows.length) | 0]; r2.splice((R() * (r2.length + 1)) | 0, 0, w); } }
      else { if (!ra.rows.length) continue; var i1 = (R() * ra.rows.length) | 0, r1 = ra.rows[i1], j1 = (R() * r1.length) | 0; if (r1[j1] < basis) continue; if (q < 0.945) { r1.splice(j1, 1); if (!r1.length) ra.rows.splice(i1, 1); } else r1[j1] = neu(); }
      sb = null; b = a;
    } else {
      if (!ra.rows.length) continue; i1 = (R() * ra.rows.length) | 0; r1 = ra.rows[i1]; j1 = (R() * r1.length) | 0;
      if (q < 0.36) { w = r1.splice(j1, 1)[0]; if (!r1.length) ra.rows.splice(i1, 1); if (rb.frei) { if (!rb.rows.length) rb.rows.push([]); rb.rows[0].push(w); } else if (!rb.rows.length || R() < 0.32) rb.rows.splice((R() * (rb.rows.length + 1)) | 0, 0, [w]); else { r2 = rb.rows[(R() * rb.rows.length) | 0]; r2.splice((R() * (r2.length + 1)) | 0, 0, w); } }
      else if (q < 0.68) { if (!rb.rows.length) continue; var i2 = (R() * rb.rows.length) | 0, r3 = rb.rows[i2], j2 = (R() * r3.length) | 0, t = r1[j1]; r1[j1] = r3[j2]; r3[j2] = t; }
      else if (q < 0.74) { var i3 = (R() * ra.rows.length) | 0, z = ra.rows[i1]; ra.rows[i1] = ra.rows[i3]; ra.rows[i3] = z; b = a; sb = null; }
      else { if (ra.frei) continue; if (r1.length > 1) { var cut = 1 + ((R() * (r1.length - 1)) | 0); ra.rows.splice(i1 + 1, 0, r1.splice(cut)); } else if (ra.rows.length > 1) { var o = ra.rows.splice(i1, 1)[0], tg = ra.rows[Math.min(i1, ra.rows.length - 1)]; Array.prototype.push.apply(tg, o); } b = a; sb = null; }
    }
    var ca = kosten(ra), cb = sb ? kosten(rb) : 0, d = ca - cs[a] + (sb ? cb - cs[b] : 0);
    if (d <= 0 || R() < Math.exp(-d / T)) { cs[a] = ca; if (sb) cs[b] = cb; C += d; if (dz) { zaehl(sa, -1); zaehl(ra.rows, 1); } if (C < B - 1e-9) { B = C; snap = Z.map(function (r) { return r.rows.map(function (q) { return q.slice(); }); }); } }
    else { ra.rows = sa; if (sb) rb.rows = sb; W.length = nl; }
    if (W.length > 60000) break;
  }
  Z.forEach(function (r, i) { r.rows = snap[i]; if (r.frei) return; // zu kleine Zeilen aus reinen Wiederholungen streichen
    for (var t = 0; t < 6 && r.rows.length > 1; t++) { var L = anlage(r), k = -1; if (!L || L.bad) break; r.rows.forEach(function (q, j) { if (L.hs[j] < low * 0.92 && q.every(function (w) { return w >= basis; }) && (k < 0 || L.hs[j] < L.hs[k])) k = j; }); if (k < 0) break; var alt = r.rows; r.rows = r.rows.filter(function (_, j) { return j !== k; }); if (Math.abs(Math.log(anlage(r).s)) > 0.42) { r.rows = alt; break; } }
  }); return { W: W, basis: basis, anlage: anlage, lue: lue, breite: breite, u: u, low: low };
}
/* Ränder einer Zeile in einer Fläche, höchstens leicht geneigt, damit die Buchstaben nicht umkippen */
function kante(r, a, b) {
  var k0 = 'k' + (a | 0) + '_' + (b | 0), c = r.kc || (r.kc = {}); if (c[k0]) return c[k0]; var i0 = Math.max(0, Math.min(r.h - 1, a | 0)), i1 = Math.max(i0, Math.min(r.h - 1, b | 0)), h = Math.max(1, i1 - i0), MX = 0.42;
  function lin(A, sg) { var s = (A[i1] - A[i0]) / h; s = Math.max(-MX, Math.min(MX, s)); var o = sg > 0 ? -1e9 : 1e9; for (var i = i0; i <= i1; i += 2) { var v = A[i] - s * (i - i0); o = sg > 0 ? Math.max(o, v) : Math.min(o, v); } var ab = 0, sr = (A[i1] - A[i0]) / h; for (i = i0; i <= i1; i += 2) ab = Math.max(ab, Math.abs(A[i] - A[i0] - sr * (i - i0))); return { s: s, o: o, steil: Math.abs(sr) > MX || ab > Math.max(5, h * 0.13) }; }
  var l = lin(r.sL, 1), rr = lin(r.sR, -1); return (c[k0] = { l: l, r: rr, i0: i0, h: h, b: rr.o + rr.s * h / 2 - l.o - l.s * h / 2 });
}
/* aus der Verteilung verformte Namen machen */
function formen(job, Z, V) {
  var G = job.gap, items = [], NU = 30, NV = 6, W = V.W; function lerp(A, t) { t = Math.max(0, Math.min(A.length - 1.001, t)); var i = t | 0; return A[i] + (A[i + 1] - A[i]) * (t - i); }
  Z.forEach(function (r) {
    if (r.frei || !r.rows.length) return; var L = V.anlage(r); if (!L || L.bad) return; r.gesetzt = 1;
    if (r.band) {
      var k = r.rows.length, f0 = 0, nutz = r.wm - G * (k - 1), gf = G / r.wm;
      // Stelle zu einer Strecke im Maß der örtlichen Höhe
      function stelle(l) { var A = r.La, lo = 0, hi = r.n - 1; if (l <= 0) return 0; if (l >= A[hi]) return hi; while (hi - lo > 1) { var m = (lo + hi) >> 1; if (A[m] <= l) lo = m; else hi = m; } return lo + (l - A[lo]) / (A[hi] - A[lo] || 1); }
      r.rows.forEach(function (row, ri) {
        var ff = L.f[ri] * nutz / r.wm, A = 0; row.forEach(function (w) { A += W[w].a; }); A += (row.length - 1) * 0.2; var je = r.lam / A, x = 0; if (row.length === 1 && L.s < 0.9) { }
        row.forEach(function (w) {
          var a = W[w].a, M = new Float32Array((NU + 1) * (NV + 1) * 2), o = 0, q0 = stelle(x * je), q1 = stelle((x + a) * je), cap = 1e9;
          for (var iv = 0; iv <= NV; iv++) for (var iu = 0; iu <= NU; iu++) { var q = stelle((x + a * iu / NU) * je), i = Math.min(r.n - 2, q | 0), t = q - i, px = r.p[i][0] + (r.p[i + 1][0] - r.p[i][0]) * t, py = r.p[i][1] + (r.p[i + 1][1] - r.p[i][1]) * t, tx = r.T[i][0] + (r.T[i + 1][0] - r.T[i][0]) * t, ty = r.T[i][1] + (r.T[i + 1][1] - r.T[i][1]) * t, O = r.O[i] + (r.O[i + 1] - r.O[i]) * t, U = r.U[i] + (r.U[i + 1] - r.U[i]) * t, s = O - (O + U) * (f0 + ff * iv / NV); M[o++] = px + ty * s; M[o++] = py - tx * s; if (!iv) cap = Math.min(cap, (O + U) * ff); }
          items.push({ t: 'm', w: W[w].i, p: w >= V.basis ? 3 : W[w].p, nu: NU, nv: NV, m: M, cap: cap, vz: Math.exp(Math.abs(Math.log(L.s))), sc: 0 }); x += a + 0.2;
        });
        f0 += ff + gf;
      });
      return;
    }
    var y = 0; r.rows.forEach(function (row, ri) {
      var h = L.hs[ri], A = 0, erste = ri === 0, letzte = ri === r.rows.length - 1, wd = V.breite(r, y, y + h, erste, letzte), g = V.lue(h); row.forEach(function (w) { A += W[w].a; }); var usable = wd - g * (row.length - 1), x = 0, i1 = Math.min(r.h - 1, (y + h) | 0), i0 = Math.max(0, y | 0), xl = 0, xr = 0, K = kante(r, y, y + h);
      var cT = erste && r.gT && r.R[Math.min(2, r.h - 1)] - r.L[Math.min(2, r.h - 1)] < 0.8 * (r.R[i1] - r.L[i1]), cB = letzte && r.gB && r.R[r.h - 3] - r.L[r.h - 3] < 0.8 * (r.R[i0] - r.L[i0]); if (cT || cB) { var k2 = Math.max(0, Math.min(r.h - 1, (y + h * 0.5) | 0)); xl = r.L[k2]; xr = r.R[k2]; }
      row.forEach(function (w) {
        var ww = usable * W[w].a / A, M = new Float32Array((NU + 1) * (NV + 1) * 2), o = 0;
        for (var iv = 0; iv <= NV; iv++) for (var iu = 0; iu <= NU; iu++) {
          var s = (x + ww * iu / NU) / wd, v = iv / NV, X, Y;
          if (cT || cB) { X = xl + (xr - xl) * s; var q = Math.max(0, Math.min(r.T.length - 1.001, X - r.x0)), tp = cT ? lerp(r.T, q) : y, bt = cB ? lerp(r.B, q) : y + h; if (cT) tp = Math.min(tp, y + h * 0.5); if (cB) bt = Math.max(bt, y + h * 0.5); Y = r.y0 + tp + (bt - tp) * v; }
          else { var y2 = y + h * v, z = y2 - K.i0, l2 = K.l.steil ? K.l.o + K.l.s * z : lerp(r.sL, y2), rz = K.r.steil ? K.r.o + K.r.s * z : lerp(r.sR, y2); X = l2 + (rz - l2) * s; Y = r.y0 + y2; }
          M[o++] = X; M[o++] = Y;
        }
        if (r.tr) for (o = 0; o < M.length; o += 2) { X = M[o]; M[o] = M[o + 1]; M[o + 1] = job.H - X; }
        items.push({ t: 'm', w: W[w].i, p: w >= V.basis ? 3 : W[w].p, nu: NU, nv: NV, m: M, cap: h, vz: Math.exp(Math.abs(Math.log(L.s))), sc: Math.max(Math.abs(K.l.s), Math.abs(K.r.s)) }); x += ww + g;
      }); y += h + G;
    });
  });
  return items;
}
/* Ober- und Unterkante einer Fläche: Ist sie ruhig gewölbt, folgen ihr die Namen. Hat sie Zacken oder Stufen, wird sie abgeschnitten und später mit kleinen Namen gefüllt. */
function bereiche(m, W, H, area) {
  function ruhig(r, oben) { // Verlauf zwischen den Rändern auf halber Höhe der ersten 22 Prozent
    if (r.h <= 20) return false; var y = Math.max(3, Math.round(Math.min(r.h * 0.22, r.avg * 0.3))), k = oben ? y : r.h - 1 - y, a = r.L[k] - r.x0, b = r.R[k] - r.x0 - 1, A = oben ? r.T : r.B, s = 0, auf = 0, d0 = 0; for (var x = a; x + 8 <= b; x += 4) { var d = (A[x + 8] - A[x]) / 8; s = Math.max(s, Math.abs(d)); if (Math.abs(d) > 0.12) { if (d0 && d * d0 < 0) auf++; d0 = d; } } return s < 1.7 && auf <= 1; }
  return regionsOf(m, W, H, area).map(function (r) {
    r.gT = ruhig(r, 1); r.gB = ruhig(r, 0); var t0 = 0, t1 = r.h, br = function (y) { return r.R[y] - r.L[y]; }; if (!r.gT) while (t0 < r.h * 0.35 && br(t0) < r.avg * 0.66) t0++; if (!r.gB) while (t1 > r.h * 0.65 && br(t1 - 1) < r.avg * 0.66) t1--;
    if (t0 || t1 < r.h) { r.y0 += t0; r.L = r.L.slice(t0, t1); r.R = r.R.slice(t0, t1); r.sL = r.sL.slice(t0, t1); r.sR = r.sR.slice(t0, t1); r.h = t1 - t0; r.a = 0; for (var i = 0; i < r.h; i++) r.a += r.R[i] - r.L[i]; r.avg = r.a / Math.max(1, r.h); for (i = 0; i < r.T.length; i++) { r.T[i] = Math.max(0, r.T[i] - t0); r.B[i] = Math.min(r.h, r.B[i] - t0); } }
    return r;
  }).filter(function (r) { return r.h >= 14 && r.avg >= 16; });
}
/* Platz sperren, den verformte Namen wirklich belegen (samt Abstand). Was eine Fläche an Ecken und Schrägen übrig lässt, bleibt frei für kleine Namen. */
function decke(items, rest, W, H, G) {
  var bel = new Uint8Array(W * H), da = false, i, x, y;
  items.forEach(function (b) {
    if (b.t !== 'm') return; var M = b.m, nu = b.nu, nv = b.nv, P = [], y0 = 1e9, y1 = -1e9; function nd(iu, iv) { var c = (iv * (nu + 1) + iu) * 2; P.push(M[c], M[c + 1]); if (M[c + 1] < y0) y0 = M[c + 1]; if (M[c + 1] > y1) y1 = M[c + 1]; }
    for (i = 0; i <= nu; i++) nd(i, 0); for (i = 1; i <= nv; i++) nd(nu, i); for (i = nu - 1; i >= 0; i--) nd(i, nv); for (i = nv - 1; i > 0; i--) nd(0, i);
    var n = P.length / 2, xs = []; for (y = Math.max(0, Math.floor(y0)); y <= Math.min(H - 1, Math.ceil(y1)); y++) {
      var yy = y + 0.5, k = 0; for (i = 0; i < n; i++) { var j = (i + 1) % n, ya = P[2 * i + 1], yb = P[2 * j + 1]; if ((ya <= yy && yb > yy) || (yb <= yy && ya > yy)) xs[k++] = P[2 * i] + (yy - ya) / (yb - ya) * (P[2 * j] - P[2 * i]); }
      xs.length = k; xs.sort(function (a, c) { return a - c; }); for (i = 0; i + 1 < k; i += 2) { var xa = Math.max(0, Math.floor(xs[i])), xb = Math.min(W, Math.ceil(xs[i + 1])); if (xb > xa) { bel.fill(1, y * W + xa, y * W + xb); da = true; } }
    }
  });
  if (!da) return; for (i = 0; i < bel.length; i++) bel[i] = 1 - bel[i]; var D = tiefe(bel, W, H); for (i = 0; i < rest.length; i++) if (D[i] <= G + 1) rest[i] = 0;
}
function packContour(job, m, area, words, R, bis) {
  var W = job.W, H = job.H, G = job.gap, rest = m.slice(), wu = Math.sqrt(area), richt = job.richtung, sum = 0, kurz = 1e9, i;
  words.forEach(function (w) { sum += w.vars[0][0] * KP[w.p] * KP[w.p]; kurz = Math.min(kurz, w.vars[0][0]); });
  var low = Math.max(job.minCap * 1.3, 10), t = Math.max(wu * 0.055, Math.min(wu * 0.115, Math.sqrt(0.8 * area / sum) * 1.25)), RI = t > low ? ringe(rest, W, H, G, area, t, 1) : [];
  /* Ein zweiter Ring nur, wenn die Mitte danach noch groß genug ist, dass die Lieblinge deutlich größer bleiben als die Schrift in den Ringen */
  if (RI.length) { var ringA = 0, innen = 0; RI.forEach(function (b) { ringA += b.a; }); for (i = 0; i < rest.length; i++) innen += rest[i]; if (job.rg ? job.rg > 1 : 2.7 * Math.sqrt(0.6 * Math.max(0, innen - ringA * 0.8) / sum) >= 2 * t) RI = RI.concat(ringe(rest, W, H, G, area, t, 1)); }
  var B = baender(rest, W, H, G, low, 'k', richt, Math.max(low * 1.4, 16) * kurz), quer = rest, hoch = null;
  if (richt === 'hoch') { hoch = rest; quer = null; }
  else if (richt === 'beides') { // schmale hohe Flächen ganz, breite nur an den Seiten senkrecht
    hoch = new Uint8Array(W * H); quer = new Uint8Array(W * H);
    regionsOf(rest, W, H, area).forEach(function (r) {
      var mitte = r.h > r.avg * 1.25 ? null : [r.x0 + r.mw * 0.23, r.x1 - r.mw * 0.23];
      for (var y = 0; y < r.h; y++) { var z = (r.y0 + y) * W, a = r.L[y], b = r.R[y]; if (!mitte) hoch.fill(1, z + a, z + b); else { if (mitte[0] - G / 2 > a) hoch.fill(1, z + a, z + Math.min(b, Math.floor(mitte[0] - G / 2))); if (mitte[1] + G / 2 < b) hoch.fill(1, z + Math.max(a, Math.ceil(mitte[1] + G / 2)), z + b); var p = Math.max(a, Math.ceil(mitte[0] + G / 2)), q = Math.min(b, Math.floor(mitte[1] - G / 2)); if (q > p) quer.fill(1, z + p, z + q); } }
    });
  }
  var regs = quer ? bereiche(quer, W, H, area) : [], regH = hoch ? bereiche(dreheM(hoch, W, H), H, W, area) : []; regH.forEach(function (r) { r.tr = 1; });
  var Z = RI.concat(B, regs, regH); if (!Z.length) return { items: [], rest: rest };
  var V = verteile(job, Z, words, R, typeof bis === 'function' ? bis() : bis), items = formen(job, Z, V);
  /* Die größte Fassung eines Namens trägt seine Farbe: Steht eine Wiederholung im Band größer als das Original in der Mitte, tauschen beide die Rolle.
     Lieblinge bleiben, wo sie sind. So mischen sich die Farben auch in den Bändern, und die zweite Stufe ist sichtbar größer als die dritte. */
  var stufen = {}, pm = 9; words.forEach(function (w) { stufen[w.p] = 1; if (w.p < pm) pm = w.p; }); var mehr = Object.keys(stufen).length > 1;
  words.forEach(function (w) { if (w.p >= 3 || (mehr && w.p === pm)) return; var gr = null, orig = null; items.forEach(function (b) { if (b.w !== w.i) return; if (b.p === w.p) orig = b; if (!gr || b.cap > gr.cap) gr = b; }); if (gr && orig && gr !== orig && gr.cap > orig.cap * 1.08) { gr.p = w.p; orig.p = 3; } });
  decke(items, rest, W, H, G);
  return { items: items, rest: rest };
}

/* Kein Name darf fehlen: Wer leer ausging, übernimmt den Platz der Wiederholung, deren Kasten ihm am besten passt.
   Der neue Kasten liegt ganz im alten, stößt also nirgends an. */
function retten(items, words) {
  var zahl = {}, gross = {}; items.forEach(function (b) { zahl[b.w] = (zahl[b.w] || 0) + 1; var c = b.t === 'r' ? Math.min(b.W, b.H) : b.cap; if (!gross[b.w] || c > gross[b.w].c) gross[b.w] = { c: c, b: b }; });
  words.forEach(function (w) {
    if (zahl[w.i]) return; var a = w.vars[0][0], best = null, bv = 1e9;
    items.forEach(function (b) { if (b.t !== 'r' || b.v || zahl[b.w] < 2 || gross[b.w].b === b || b.solo) return; var L = b.r ? b.H : b.W, h = b.r ? b.W : b.H, q = Math.log(L / (a * h)), v = (q < 0 ? -2.5 * q : q) - 0.004 * h; if (v < bv) { bv = v; best = b; } });
    if (!best) return; var L = best.r ? best.H : best.W, h = best.r ? best.W : best.H, wn = a * h, nl, nh;
    if (wn <= L) { nl = Math.min(L, wn * 1.08); nh = h; } else if (wn * 0.92 <= L) { nl = L; nh = h; } else { nl = L; nh = L / (a * 0.94); }
    zahl[best.w]--; zahl[w.i] = 1; best.w = w.i; if (best.p < 4) best.p = w.p; // in bunten Kacheln trägt der Name seine eigene Farbe
    if (best.r) { best.y += best.H - nl; best.H = nl; best.x += (best.W - nh) / 2; best.W = nh; } else { best.W = nl; best.y += (best.H - nh) / 2; best.H = nh; }
  });
}
function addRepeats(words, count, p) { var o = words.slice(), k = 0, s = words.slice().sort(function (a, b) { return a.p - b.p; }); while (o.length < count) { var w = s[k++ % s.length]; o.push({ i: w.i, p: p, vars: w.vars }); } return o; }

self.onmessage = function (ev) {
  var j = ev.data; if (j.takt) { var vz = 0, tk = j.takt; uhr = function () { return (vz += tk); }; }
  var t0 = uhr(), R = RNG(j.seed), dauer = j.ms || 4000, t1 = t0, zeit = dauer, halt = 0;
  /* Zeitplan: Nach der Vorbereitung (Ränder, Glieder) wird die übrige Zeit geteilt. Füllen und Wachsen bekommen ihren festen Teil,
     das Packen den Rest. bis(f) = Zeitpunkt nach dem Anteil f der übrigen Zeit */
  function plan() { t1 = uhr(); zeit = Math.max(dauer * 1.1 - (t1 - t0), dauer * (j.variant === 'kontur' ? 0.55 : 0.42)); halt = Math.min(0.7 * zeit, (j.variant === 'mosaik' ? 170 : 120) + 0.1 * zeit); if (j.repeat === 'nein') halt = Math.min(halt, 40 + 0.03 * zeit); }
  function pack(f) { return t1 + (zeit - halt) * (f || 1); } function nach(f) { return t1 + zeit - halt * (1 - f); }
  try {
    var W = j.W, H = j.H, e = erode(j.mask, W, H, j.pad), area = e.n, words = j.words, items, n = words.length, z;
    if (area < 400 || !n) { self.postMessage({ id: j.id, variant: j.variant, items: [], error: 'leer' }); return; }
    var richt = j.richtung = j.richtung || 'beides', nie = j.repeat === 'nein', wu = Math.sqrt(area), klein = Math.max(j.minCap, Math.min(13, wu * 0.03)); j.klein = klein;
    // senkrecht wird gedreht gesetzt und zurückgedreht
    function gerade(mask, tu) { if (richt !== 'hoch') return tu(j, mask); return zurueck(tu(dreheJ(j), dreheM(mask, W, H)), H); }
    function kappe(items, q) { var c = items.filter(function (b) { return b.t === 'r'; }).map(function (b) { return Math.min(b.r ? b.W : b.H, 90); }).sort(function (a, b) { return a - b; }); return c.length ? c[Math.min(c.length - 1, (c.length * q) | 0)] : 0; }
    function schon(items) { var o = {}; items.forEach(function (b) { o[b.w] = 1; }); return o; }
    /* Kästen aller schon gesetzten Namen, damit Wiederholungen Abstand zu ihresgleichen halten */
    function orteVon(items) { var o = {}; items.forEach(function (b) { var l = o[b.w] || (o[b.w] = []), x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; if (b.t === 'r') { x0 = b.x; y0 = b.y; x1 = b.x + b.W; y1 = b.y + b.H; } else for (var k = 0; k < b.m.length; k += 2) { if (b.m[k] < x0) x0 = b.m[k]; if (b.m[k] > x1) x1 = b.m[k]; if (b.m[k + 1] < y0) y0 = b.m[k + 1]; if (b.m[k + 1] > y1) y1 = b.m[k + 1]; } if (richt === 'hoch') l.push(H - 1 - y1, x0, H - 1 - y0, x1); else l.push(x0, y0, x1, y1); }); return o; }
    /* freie Taschen mit bündigen Kacheln füllen. st merkt sich über mehrere Durchgänge, was wo schon steht */
    function fuellen(items, rest, pool, top, low, bunt, dichte, frist, st) { return gerade(uebrig(rest, items, W, H, j.gap), function (J, M) { return kacheln(J, M, pool, R, area, { quer: 1, hoch: richt === 'beides', top: top, low: low, lang: st.lang || top * 11, tief: top * 4.2, fern: st.fern, bunt: bunt, dichte: dichte, schon: st.schon, used: st.used, orte: st.orte, max: st.max, einmal: st.einmal, grob: dauer < 700, mind: st.einmal ? 2 : 8, bis: frist }); }); }
    if (j.variant === 'kontur') {
      var res = packContour(j, e.m, area, words, R, function () { plan(); return pack(); }); items = res.items;
      if (!nie) { var lo = Math.max(j.minCap, klein * 0.95), f = fuellen([], res.rest, words, Math.max(lo * 1.5, wu * 0.05), lo, 0, 0.7, nach(0.75), { schon: {}, used: {}, orte: orteVon(items) }); wachse(f, res.rest, W, H, j.gap, words, nach(1)); items = items.concat(f); }
    } else {
      // schräge und gebogene Glieder zuerst, der Rest wird gerade gesetzt
      var rest = e.m.slice(), B = baender(rest, W, H, j.gap, Math.max(j.minCap * 1.3, 10), 'g'), ar = 0; for (z = 0; z < rest.length; z++) ar += rest[z]; var wf = words, fertig = [];
      if (B.length) {
        var Z = B.slice(), F = { frei: 1, a: ar * 0.92, rows: [] }; if (ar > area * 0.03) Z.push(F); var V = verteile(j, Z, words, R, uhr() + Math.max(30, Math.min(700, dauer * 0.12))); fertig = formen(j, Z, V);
        wf = []; (F.rows[0] || []).forEach(function (w) { if (w < V.basis) wf.push(words[w]); }); if (!nie && ar > area * 0.03) { var hat = {}; wf.forEach(function (w) { hat[w.i] = 1; }); words.slice().sort(function (a, b) { return a.p - b.p; }).forEach(function (w) { if (!hat[w.i] && (wf.length < 3 || w.p === 1 && wf.length < n)) wf.push(w); }); }
      }
      items = []; var low, top; plan();
      if (wf.length && ar > 300) {
        if (j.variant === 'mosaik' && !nie) {
          // nur die wichtigen Namen groß, alles andere wird Kachel
          var st = {}, mn = 9; wf.forEach(function (w) { st[w.p] = 1; mn = Math.min(mn, w.p); }); var gr = Object.keys(st).length > 1 ? wf.filter(function (w) { return w.p === mn; }) : []; if (gr.length > 9) gr = gr.slice(0, 9);
          if (gr.length) { j.eng = 1; items = gerade(rest, function (J, M) { return packStraight(J, M, ar, gr, 0.15 + 0.1 * Math.min(1, gr.length / 5), R, pack(0.7)); }); }
        } else {
          var w2 = wf; if (!nie) { var ziel = j.repeat === 'ja' ? Math.max(wf.length + 10, 30) : Math.round(12 * Math.min(1, ar / area * 1.2)); if (wf.length < ziel) w2 = addRepeats(wf, ziel, 4); }
          j.hw = j.variant === 'klar' ? 0.8 : 1; items = gerade(rest, function (J, M) { return packStraight(J, M, ar, w2, 0.8, R, pack()); });
        }
        if (!j.eng) wachse(items, rest, W, H, j.gap, words, nach(0.1));
      }
      if (!nie) {
        var st2 = { schon: schon(items), used: {}, orte: orteVon(fertig.concat(items)) }, fu;
        if (j.variant === 'mosaik') {
          low = Math.max(j.minCap, klein * 0.95, wu * 0.016); top = Math.max(low * 1.5, Math.min(wu * (0.105 - 0.045 * Math.min(1, n / 30)), (kappe(items, 0) || 1e9) * 0.6));
          // die zweite Stufe bekommt zuerst die großen Kacheln, alle übrigen Namen und Wiederholungen die kleinen
          var zw = 9; if (items.length) wf.forEach(function (w) { if (w.p > mn && w.p < zw) zw = w.p; }); var zweite = wf.filter(function (w) { return w.p === zw; }), mitte = Math.sqrt(low * top) * 1.35, dicht = 1.1;
          if (zweite.length && zweite.length < wf.length - gr.length && top > mitte * 1.2) { var am = 0; zweite.forEach(function (w) { am = Math.max(am, w.vars[0][0]); }); st2.max = zweite.length; st2.einmal = {}; st2.fern = []; st2.lang = top * am * 1.1; fu = fuellen(items, rest, zweite, top, mitte, 1, 1.1, nach(0.3), st2); items = items.concat(fu); st2.max = 0; st2.einmal = null; st2.lang = 0; top = mitte * 0.92; dicht = 0.8; }
          fu = fuellen(items, rest, words, top, low, 1, dicht, nach(0.82), st2); items = items.concat(fu);
        } else {
          // erst die großen Taschen mit größeren Wiederholungen, dann die kleinen bis zur kleinsten lesbaren Schrift
          var lowB = Math.max(j.minCap, klein * 1.15); low = Math.max(lowB, wu * 0.0125, 0.6 * kappe(items, 0.15)); top = Math.max(low * 1.3, Math.min(kappe(items, 0.4) || 30, wu * 0.075));
          if (dauer < 700) low = lowB; // Vorschau: ein Durchgang muss reichen
          fu = fuellen(items, rest, words, top, low, 0, 0.6, nach(low > lowB ? 0.5 : 0.82), st2); items = items.concat(fu);
          if (lowB < low * 0.92) { fu = fuellen(items, rest, words, low, lowB, 0, 0.6, nach(0.82), st2); items = items.concat(fu); }
        }
      }
      wachse(items, rest, W, H, j.gap, words, nach(1)); items = fertig.concat(items);
    }
    if (!nie) retten(items, words);
    self.postMessage({ id: j.id, variant: j.variant, items: items, area: area, ms: uhr() - t0 });
  } catch (err) { self.postMessage({ id: j.id, variant: j.variant, items: [], error: String(err && err.stack || err) }); }
};
