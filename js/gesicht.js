/* NameYourFrame – Augen, Nase, Mund und Ohren als eigene Flächen in der Silhouette.
   Bei Menschen kommen die Punkte aus dem Gesichtsnetz (js/freisteller.js), sonst aus einem Tipp auf das Foto.
   Jede Fläche hat eine Tonstufe: A Grundton, B dunkler, P Pupille, C Lippenrand, Z Zähne, F Mundlinie. */
(function (root) {
  'use strict';
  var AUGE = [[33, 7, 163, 144, 145, 153, 154, 155, 133, 173, 157, 158, 159, 160, 161, 246], [362, 382, 381, 380, 374, 373, 390, 249, 263, 466, 388, 387, 386, 385, 384, 398]], IRIS = [468, 473], BRAUE = [[70, 63, 105, 66, 107, 55, 65, 52, 53, 46], [300, 293, 334, 296, 336, 285, 295, 282, 283, 276]];
  var LIPPE = [61, 185, 40, 39, 37, 0, 267, 269, 270, 409, 291, 375, 321, 405, 314, 17, 84, 181, 91, 146], MUND = [78, 191, 80, 81, 82, 13, 312, 311, 310, 415, 308, 324, 318, 402, 317, 14, 87, 178, 88, 95], NASE = [48, 64, 98, 97, 2, 326, 327, 294, 278];
  /* Ohrmuschel als Vorlage: u quer (0 am Kopf, 1 außen), v von oben nach unten */
  var OHR = [[.16, .30], [.20, .14], [.44, .05], [.72, .09], [.86, .26], [.84, .46], [.72, .62], [.52, .76], [.42, .90], [.26, .94], [.17, .84], [.24, .70], [.12, .58], [.18, .44]], KERN = [[.34, .30], [.52, .22], [.68, .30], [.66, .46], [.52, .60], [.38, .66], [.30, .56], [.40, .44]];
  function weg(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1]); }
  function mitte(P) { var x = 0, y = 0; P.forEach(function (p) { x += p[0]; y += p[1]; }); return [x / P.length, y / P.length]; }
  /* weiche Kurve durch die Punkte (Catmull-Rom) */
  function rund(P, n, zu) {
    var N = P.length, o = []; for (var i = 0; i < (zu ? N : N - 1); i++) { var a = zu ? P[(i - 1 + N) % N] : P[Math.max(0, i - 1)], b = P[i], c = P[(i + 1) % N], d = zu ? P[(i + 2) % N] : P[Math.min(N - 1, i + 2)]; for (var k = 0; k < n; k++) { var t = k / n, q = [0, 1].map(function (j) { return 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t); }); o.push(q); } } if (!zu) o.push(P[N - 1]); return o;
  }
  function inhalt(P) { for (var s = 0, i = 0, n = P.length; i < n; i++) { var a = P[i], b = P[(i + 1) % n]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; }
  /* Vieleck nach außen (+) oder innen (-) versetzen */
  function dick(P, d) { var n = P.length, s = inhalt(P) > 0 ? 1 : -1; return P.map(function (p, i) { var a = P[(i - 1 + n) % n], b = P[(i + 1) % n], x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1; return [p[0] + y / l * s * d, p[1] - x / l * s * d]; }); }
  /* Linie mit wechselnder Breite als Fläche mit runden Enden */
  function band(P, w) {
    var n = P.length, L = [], R = []; P.forEach(function (p, i) { var a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1, h = (typeof w === 'function' ? w(i / (n - 1)) : w) / 2; L.push([p[0] - y / l * h, p[1] + x / l * h]); R.push([p[0] + y / l * h, p[1] - x / l * h]); });
    function kappe(p, q, a, b) { var m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], h = weg(a, b) / 2, w0 = Math.atan2(a[1] - m[1], a[0] - m[0]), dir = Math.atan2(p[1] - q[1], p[0] - q[0]), o = [], s = Math.sin(dir - w0) > 0 ? 1 : -1; for (var i = 1; i < 6; i++) o.push([m[0] + h * Math.cos(w0 + s * Math.PI * i / 6), m[1] + h * Math.sin(w0 + s * Math.PI * i / 6)]); return o; }
    return L.concat(kappe(P[n - 1], P[Math.max(0, n - 3)], L[n - 1], R[n - 1]), R.slice().reverse(), kappe(P[0], P[Math.min(n - 1, 2)], R[0], L[0]));
  }
  function kreis(c, r, n, ry, w) { var o = [], a = Math.cos(w || 0), b = Math.sin(w || 0); for (var i = 0; i < (n || 36); i++) { var t = i * 2 * Math.PI / (n || 36), x = r * Math.cos(t), y = (ry || r) * Math.sin(t); o.push([c[0] + x * a - y * b, c[1] + x * b + y * a]); } return o; }
  /* Schnittmenge: Fläche P mit der konvexen Fläche K */
  function schnitt(P, K) { if (inhalt(K) < 0) K = K.slice().reverse(); var o = P; for (var i = 0; i < K.length && o.length; i++) { var a = K[i], b = K[(i + 1) % K.length], q = [], f = function (p) { return (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]); }; for (var j = 0; j < o.length; j++) { var p = o[j], r = o[(j + 1) % o.length], u = f(p), v = f(r); if (u >= 0) q.push(p); if (u * v < 0) { var t = u / (u - v); q.push([p[0] + (r[0] - p[0]) * t, p[1] + (r[1] - p[1]) * t]); } } o = q; } return o; }
  function lab(d, i) { // wie OpenCV skaliert: L 0..255, a und b um 128
    var r = d[i] / 255, g = d[i + 1] / 255, b = d[i + 2] / 255; r = r > 0.04045 ? Math.pow((r + 0.055) / 1.055, 2.4) : r / 12.92; g = g > 0.04045 ? Math.pow((g + 0.055) / 1.055, 2.4) : g / 12.92; b = b > 0.04045 ? Math.pow((b + 0.055) / 1.055, 2.4) : b / 12.92;
    function h(t) { return t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116; } var x = h((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047), y = h(0.2126 * r + 0.7152 * g + 0.0722 * b), z = h((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883); return [(116 * y - 16) * 2.55, 500 * (x - y) + 128, 200 * (y - z) + 128];
  }
  function median(a) { a.sort(function (x, y) { return x - y; }); return a[a.length >> 1]; }
  /* Ausschnitt des Fotos in Einheitsgröße: Ursprung A, Achsen ux/uy, k Bildpunkte je Einheit */
  function feld(E, A, ux, uy, k, x0, y0, w, h) {
    var c = document.createElement('canvas'); c.width = w; c.height = h; var x = c.getContext('2d', { willReadFrequently: true }), det = (ux[0] * uy[1] - ux[1] * uy[0]) * k; x.imageSmoothingQuality = 'high';
    // Bild -> Ausschnitt: Umkehrung von A + (ux*u + uy*v)*k
    var a = uy[1] / det, b = -ux[1] / det, cc = -uy[0] / det, d = ux[0] / det; x.setTransform(a, b, cc, d, -(a * A[0] + cc * A[1]) - x0, -(b * A[0] + d * A[1]) - y0); x.drawImage(E.small, 0, 0);
    var px = x.getImageData(0, 0, w, h).data, n = w * h, L = new Float32Array(n * 3), m = new Uint8Array(n); for (var v = 0; v < h; v++) for (var u = 0; u < w; u++) { var i = v * w + u, q = lab(px, i * 4), X = Math.round(A[0] + (ux[0] * (u + x0) + uy[0] * (v + y0)) * k), Y = Math.round(A[1] + (ux[1] * (u + x0) + uy[1] * (v + y0)) * k); L[i * 3] = q[0]; L[i * 3 + 1] = q[1]; L[i * 3 + 2] = q[2]; m[i] = X >= 0 && Y >= 0 && X < E.W && Y < E.H && E.f[Y * E.W + X] > 0.5 ? 1 : 0; }
    return { L: L, m: m, w: w, h: h, x0: x0, y0: y0, welt: function (u, v) { return [A[0] + (ux[0] * u + uy[0] * v) * k, A[1] + (ux[1] * u + uy[1] * v) * k]; } };
  }
  function probe(E, P, r) { var a = [[], [], []]; P.forEach(function (p) { for (var y = Math.floor(p[1] - r); y <= p[1] + r; y += Math.max(1, r / 3 | 0)) for (var x = Math.floor(p[0] - r); x <= p[0] + r; x += Math.max(1, r / 3 | 0)) { if (x < 0 || y < 0 || x >= E.W || y >= E.H || E.f[y * E.W + x] < 0.5) continue; var q = lab(E.d, (y * E.W + x) * 4); a[0].push(q[0]); a[1].push(q[1]); a[2].push(q[2]); } }); return a[0].length ? a.map(median) : null; }
  function morph(m, w, h, r, grow) { var o = new Uint8Array(w * h), K = []; for (var y = -r; y <= r; y++) for (var x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.6) K.push([x, y]); for (y = 0; y < h; y++) for (x = 0; x < w; x++) { var v = grow ? 0 : 1; for (var i = 0; i < K.length; i++) { var X = x + K[i][0], Y = y + K[i][1], q = X < 0 || Y < 0 || X >= w || Y >= h ? (grow ? 0 : 1) : m[Y * w + X]; if (grow ? q : !q) { v = grow ? 1 : 0; break; } } o[y * w + x] = v; } return o; }
  /* größte zusammenhängende Fläche, oder die an der Stelle s */
  function stueck(m, w, h, s) { var L = new Int32Array(w * h), n = 0, best = 0, bi = 0; for (var i = 0; i < w * h; i++) { if (!m[i] || L[i]) continue; n++; var st = [i], z = 0; L[i] = n; while (st.length) { var k = st.pop(), x = k % w; z++; if (x > 0 && m[k - 1] && !L[k - 1]) { L[k - 1] = n; st.push(k - 1); } if (x < w - 1 && m[k + 1] && !L[k + 1]) { L[k + 1] = n; st.push(k + 1); } if (k >= w && m[k - w] && !L[k - w]) { L[k - w] = n; st.push(k - w); } if (k < w * h - w && m[k + w] && !L[k + w]) { L[k + w] = n; st.push(k + w); } } if (z > best) { best = z; bi = n; } } if (s !== undefined && L[s]) bi = L[s]; var o = new Uint8Array(w * h), a = 0; for (i = 0; i < w * h; i++) if (bi && L[i] === bi) { o[i] = 1; a++; } return { m: o, n: a }; }
  function prozent(a, q) { a.sort(function (x, y) { return x - y; }); return a[Math.max(0, Math.min(a.length - 1, Math.round((a.length - 1) * q)))]; }
  /* Vorlage in die gefundene Ohrfläche legen */
  function ohrform(F, K) {
    var w = F.w, h = F.h, ys = [], y, x, V0, V1, a = [], c = []; for (y = 0; y < h; y++) for (x = 0; x < w; x++) if (K[y * w + x]) ys.push(y); V0 = prozent(ys, 0.03); V1 = prozent(ys, 0.97); if (V1 - V0 < 8) return null;
    for (y = V0; y <= V1; y++) { var z = []; for (var q = -1; q <= 1; q++) for (x = 0; x < w; x++) if (y + q >= 0 && y + q < h && K[(y + q) * w + x]) z.push(x); a.push(z.length ? prozent(z, 0.04) : NaN); c.push(z.length ? prozent(z, 0.96) : NaN); }
    [a, c].forEach(function (t) { var l = NaN; for (var i = 0; i < t.length; i++) if (isNaN(t[i])) t[i] = l; else l = t[i]; l = NaN; for (i = t.length - 1; i >= 0; i--) if (isNaN(t[i])) t[i] = l; else l = t[i]; });
    var n = a.length, r = Math.max(1, n / 10 | 0); function glatt(t) { return t.map(function (_, i) { var s = 0; for (var k = -r; k <= r; k++) s += t[Math.max(0, Math.min(n - 1, i + k))]; return s / (2 * r + 1); }); } a = glatt(a); c = glatt(c); var am = median(a.slice()); a = a.map(function (v, i) { return Math.max(Math.min(v, am + 0.3 * (c[i] - am)), am - 9); });
    function p(q) { var j = q[1] * (n - 1), i = Math.min(n - 2, j | 0), f = j - i, l = a[i] * (1 - f) + a[i + 1] * f, e = c[i] * (1 - f) + c[i + 1] * f; return F.welt(F.x0 + l + (e - l) * q[0], F.y0 + V0 + j); }
    return [{ t: 'A', P: rund(OHR.map(p), 4, true) }, { t: 'B', P: rund(KERN.map(p), 4, true) }];
  }
  /* Ohr suchen: Hautton neben dem Ohransatz A, d zeigt nach hinten, uy nach unten. Einheit: Gesichtsbreite = 200 */
  function ohr(E, A, d, uy, k, mu, hu, art) {
    var F = art === 'profil' ? feld(E, A, d, uy, k, -10, -78, 120, 176) : feld(E, A, d, uy, k, 2, -50, 74, 106), n = F.w * F.h, m = new Uint8Array(n), eng = Math.hypot((mu[0] - hu[0]) * 0.45, mu[1] - hu[1], mu[2] - hu[2]) < 9;
    for (var i = 0; i < n; i++) { if (!F.m[i]) continue; var L = F.L[i * 3], a = F.L[i * 3 + 1], b = F.L[i * 3 + 2], D = Math.hypot((L - mu[0]) * 0.45, a - mu[1], b - mu[2]), H = Math.hypot((L - hu[0]) * 0.45, a - hu[1], b - hu[2]); if (art === 'profil') { var u = i % F.w + F.x0, v = (i / F.w | 0) + F.y0; if (Math.pow((u - 34) / 68, 2) + Math.pow((v - 12) / 74, 2) > 1) continue; if (D < 36 && D < H) m[i] = 1; } else if (D < (eng ? 16 : 34) && (eng || D < H * 1.05)) m[i] = 1; }
    m = morph(morph(m, F.w, F.h, 4, true), F.w, F.h, 4, false); m = morph(morph(m, F.w, F.h, 4, false), F.w, F.h, 4, true); var s = stueck(m, F.w, F.h), y0 = 1e9, y1 = -1; for (i = 0; i < n; i++) if (s.m[i]) { var y = i / F.w | 0; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (s.n < (art === 'profil' ? 1200 : 480) || y1 - y0 < 40) return null; return ohrform(F, s.m);
  }
  function huelle(P) { var S = P.slice().sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }), h = []; function seite(L) { var n = h.length; L.forEach(function (p) { while (h.length > n + 1) { var a = h[h.length - 2], b = h[h.length - 1]; if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) > 0) break; h.pop(); } h.push(p); }); h.pop(); } seite(S); seite(S.reverse()); return h; } // zwischen Braue und Auge bleibt frei (Ton N: nur Tabuzone, nicht sichtbar)
  function teil(art, z) { z = z.filter(function (q) { return q.P.length > 2; }); return z.length ? { art: art, z: z } : null; }

  /* ---- ganzes Gesicht aus 478 Punkten ---- */
  function voll(E, f) {
    var Q = f.Q, L = function (i) { return [Q[2 * i], Q[2 * i + 1]]; }, V = function (l) { return l.map(L); }, fw = weg(L(234), L(454)), fh = weg(L(10), L(152)), e = Math.max(fh / 1.35, fw), o = [], k;
    for (k = 0; k < 2; k++) {
      var b = weg(L(AUGE[k][0]), L(AUGE[k][8])); if (b < 0.075 * e) continue; // Auge von der Seite kaum zu sehen
      var A = dick(rund(V(AUGE[k]), 4, true), 0.014 * e), c = L(IRIS[k]), r = 0; for (var j = 1; j < 5; j++) r += weg(L(IRIS[k] + j), c) / 4; r *= 1.06;
      o.push(teil('auge', [{ t: 'A', P: A }, { t: 'B', P: schnitt(A, kreis(c, r)) }, { t: 'P', P: schnitt(A, kreis(c, r * 0.46, 24)) }])); var W = rund(V(BRAUE[k]), 4, true); o.push(teil('braue', [{ t: 'A', P: W }, { t: 'N', P: huelle(A.concat(W)) }]));
    }
    var N = rund(V(NASE), 5, false), n = N.length, w = function (t) { return (0.020 + 0.018 * Math.pow(Math.sin(Math.PI * t), 0.7) + 0.009 * (Math.exp(-Math.pow((t - 0.33) / 0.07, 2)) + Math.exp(-Math.pow((t - 0.67) / 0.07, 2)))) * e; }, h = [L(4)[0] - L(2)[0], L(4)[1] - L(2)[1]], hl = Math.hypot(h[0], h[1]) || 1;
    N = N.map(function (p, i) { var q = w(i / (n - 1)) * 0.35 / hl; return [p[0] + h[0] * q, p[1] + h[1] * q]; }); o.push(teil('nase', [{ t: 'A', P: band(N, w) }]));
    var X = rund(V(LIPPE), 4, true), M = rund(V(MUND), 4, true), auf = weg(L(13), L(14)) > 0.035 * e; o.push(teil('mund', [{ t: 'C', P: dick(X, 0.010 * e) }, { t: 'A', P: dick(X, -0.007 * e) }, auf ? { t: 'Z', P: M } : { t: 'F', P: dick(M, 0.006 * e) }]));
    // Ohren
    var c0 = Math.cos(f.rot), s0 = Math.sin(f.rot), ux = [c0, s0], uy = [-s0, c0], r0 = Math.max(2, fw * 0.03), B = Math.max(fw, fh * 0.78), mu = probe(E, V([50, 280, 205, 425, 4, 195, 151, 101, 330]), r0), hp = []; [10, 109, 338, 103, 332, 127, 356].forEach(function (i) { [0.16, 0.24].forEach(function (t) { var p = L(i); hp.push([p[0] - uy[0] * B * t, p[1] - uy[1] * B * t]); }); }); var hu = probe(E, hp, r0 * 0.7) || [0, 128, 128], Z = [null, null], nah = [weg(L(4), L(234)), weg(L(4), L(454))];
    if (mu && B > 85) [[234, 4], [454, 5]].forEach(function (q, s) { if (nah[s] < 0.45 * nah[1 - s]) return; var d = s ? ux : [-ux[0], -ux[1]], p = L(q[0]), g = f.p[q[1]], t = Math.min(0, (g[0] - p[0]) * d[0] + (g[1] - p[1]) * d[1]), a = [p[0] + d[0] * t, p[1] + d[1] * t]; Z[s] = ohr(E, a, d, uy, B / 200, mu, hu, 'voll'); });
    // von vorn sind beide Ohren gleich: fehlt eines, wird das andere gespiegelt, sofern dort Silhouette ist
    var gl = Math.min(nah[0], nah[1]) / Math.max(nah[0], nah[1]); if (gl > 0.5 && !Z[0] !== !Z[1]) { var s1 = Z[0] ? 0 : 1, q1 = L(168), q2 = L(152), ax = [q2[0] - q1[0], q2[1] - q1[1]], al = Math.hypot(ax[0], ax[1]) || 1; ax = [ax[0] / al, ax[1] / al]; var neu = Z[s1].map(function (z) { return { t: z.t, P: z.P.map(function (p) { var x = p[0] - q1[0], y = p[1] - q1[1], t = x * ax[0] + y * ax[1]; return [q1[0] + 2 * t * ax[0] - x, q1[1] + 2 * t * ax[1] - y]; }) }; });
      var d1 = s1 ? [-ux[0], -ux[1]] : ux, rand = 0, sch, v, ein = 0; // so weit nach innen rücken, bis es in der Silhouette liegt
      for (v = 0; v < 0.13 && ein < 0.93; v += 0.01) { var ver = neu.map(function (z) { return { t: z.t, P: z.P.map(function (p) { return [p[0] - d1[0] * v * B, p[1] - d1[1] * v * B]; }) }; }); ein = ver[0].P.filter(function (p) { return drin(E, p); }).length / ver[0].P.length; }
      if (ein > 0.9) { sch = mitte(ver[0].P); for (var g = 0; g < 0.2 * B; g += 2) if (!drin(E, [sch[0] + d1[0] * g, sch[1] + d1[1] * g])) { rand = 1; break; } var hf = probe(E, [sch], r0); if (rand && hf && mu && Math.hypot(hf[1] - mu[1], hf[2] - mu[2]) < 26) Z[1 - s1] = ver; } }
    Z.forEach(function (z) { if (z) o.push(teil('ohr', z)); }); return o.filter(Boolean);
  }
  function drin(E, p) { var x = Math.round(p[0]), y = Math.round(p[1]); return x >= 0 && y >= 0 && x < E.W && y < E.H && E.f[y * E.W + x] > 0.5; }

  /* ---- genaue Seitenansicht: sechs Punkte des Finders und der Rand der Silhouette ---- */
  function profil(E, f) {
    var p = f.p, A = mitte([p[0], p[1]]), T = mitte([p[4], p[5]]), N = p[2], M = p[3], D = weg(A, T); if (D < 20) return []; var a = [(A[0] - T[0]) / D, (A[1] - T[1]) / D], s = a[0] > 0 ? 1 : -1, w = 7 * Math.PI / 180 * s; a = [a[0] * Math.cos(w) - a[1] * Math.sin(w), a[0] * Math.sin(w) + a[1] * Math.cos(w)]; var u = [a[1] * s, -a[0] * s], o = []; if (u[1] > 0) u = [-u[0], -u[1]];
    function P(c, q, k) { return q.map(function (t) { return [c[0] + (a[0] * t[0] + u[0] * t[1]) * k, c[1] + (a[1] * t[0] + u[1] * t[1]) * k]; }); }
    // Auge auf den dunklen Punkt schieben
    var r = 0.13 * D, best = 1e9, C = A, x, y, st = Math.max(1, r / 14 | 0); for (y = A[1] - r; y <= A[1] + r; y += st) for (x = A[0] - r; x <= A[0] + r; x += st) { var d = Math.hypot(x - A[0], y - A[1]); if (d > r || !drin(E, [x, y])) continue; var v = 0, n = 0; for (var j = -2; j <= 2; j++) for (var i = -2; i <= 2; i++) { var X = Math.round(x + i * D * 0.02), Y = Math.round(y + j * D * 0.02); if (X >= 0 && Y >= 0 && X < E.W && Y < E.H) { v += E.g[Y * E.W + X] * 255; n++; } } v = v / n + 12 * d / r; if (v < best) { best = v; C = [x, y]; } }
    var q = 0.125 * D, c = [C[0] - a[0] * 0.35 * q, C[1] - a[1] * 0.35 * q];
    o.push(teil('auge', [{ t: 'A', P: rund(P(c, [[-1.1, -.12], [-.35, .5], [.4, .72], [.85, .5], [.95, .05], [.62, -.42], [-.1, -.42]], q), 5, true) }, { t: 'B', P: rund(P(c, [[.32, .05], [.38, .5], [.6, .66], [.84, .46], [.86, -.05], [.6, -.36], [.4, -.26]], q), 4, true) }, { t: 'P', P: rund(P(c, [[.58, .1], [.61, .34], [.73, .4], [.82, .2], [.8, -.02], [.7, -.12]], q), 4, true) }]));
    o.push(teil('braue', [{ t: 'A', P: band(rund(P(c, [[-2.0, 1.05], [-1.1, 1.75], [0, 2.0], [1.15, 1.6]], q), 6, false), function (t) { return q * (0.12 + 0.42 * Math.sin(Math.PI * Math.min(1, t * 0.8 + 0.15))); }) }]));
    o.push(teil('nase', [{ t: 'A', P: band(rund(P(N, [[-.25, .12], [-.31, .03], [-.27, -.05], [-.19, -.03], [-.12, -.055]], D), 6, false), function (t) { return D * (0.022 + 0.028 * Math.sin(Math.PI * t)); }) }]));
    var R = M.slice(), z = 0; while (drin(E, R) && z++ < D) R = [R[0] + a[0], R[1] + a[1]]; z = 0; while (!drin(E, R) && z++ < D) R = [R[0] - a[0], R[1] - a[1]];
    var V = rund(P(R, [[-.26, -.005], [-.15, .055], [-.05, .095], [.06, .085], [.10, 0], [.06, -.10], [-.04, -.125], [-.15, -.075]], D), 5, true); o.push(teil('mund', [{ t: 'C', P: dick(V, 0.008 * D) }, { t: 'A', P: dick(V, -0.008 * D) }, { t: 'F', P: band(rund(P(R, [[-.25, -.005], [-.12, -.012], [.10, 0]], D), 6, false), 0.014 * D) }]));
    var mu = probe(E, [[A[0] * .45 + T[0] * .55 - u[0] * .28 * D, A[1] * .45 + T[1] * .55 - u[1] * .28 * D]], 0.05 * D), hu = probe(E, [[T[0] + u[0] * .75 * D - a[0] * .1 * D, T[1] + u[1] * .75 * D - a[1] * .1 * D]], 0.06 * D) || [0, 128, 128]; if (mu) { var O = ohr(E, T, [-a[0], -a[1]], [-u[0], -u[1]], D / 200, mu, hu, 'profil'); if (O) o.push(teil('ohr', O)); } return o.filter(Boolean);
  }
  /* alle Gesichter eines Fotos; zu kleine bleiben weg, dort wären die Teile kleiner als die Namen */
  function mensch(E, F, klein) {
    var b = [1e9, 1e9, -1e9, -1e9]; for (var y = 0; y < E.H; y += 3) for (var x = 0; x < E.W; x += 3) if (E.f[y * E.W + x] > 0.5) { b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); } var gross = Math.max(b[2] - b[0], b[3] - b[1]), o = [];
    F.forEach(function (f) { if (f.w < gross * (klein || 0.09)) return; var t = f.Q ? voll(E, f) : f.v > 0.93 ? profil(E, f) : []; o = o.concat(t); }); return o;
  }

  /* ---- ein Teil von Hand: auf das Foto tippen (p) oder am Mund entlangziehen (zug), R = Radius des Pinsels ---- */
  var SCHNAUZE = [[-1, -.32], [-.62, -.72], [0, -.8], [.62, -.72], [1, -.32], [.88, .12], [.46, .42], [.14, .74], [0, .8], [-.14, .74], [-.46, .42], [-.88, .12]], LOCH = [[.30, .02], [.42, -.2], [.66, -.26], [.8, -.1], [.68, .04], [.5, .1], [.4, .22]];
  /* Vorlage dort einpassen, wo ihr Rand im Foto am deutlichsten ist */
  function einpassen(E, V, p, R, von, bis) {
    var best = null, q = R / 7, r, n = V.length; for (var dy = -5; dy <= 5; dy++) for (var dx = -5; dx <= 5; dx++) { if (dx * dx + dy * dy > 26) continue; var c = [p[0] + dx * q, p[1] + dy * q]; for (r = R * von; r < R * bis; r *= 1.09) { var a = V.map(function (v) { return hell(E, c[0] + v[0] * r * 1.2, c[1] + v[1] * r * 1.2) - hell(E, c[0] + v[0] * r * 0.82, c[1] + v[1] * r * 0.82); }).sort(function (x, y) { return x - y; }), v = Math.max(a[n >> 2], -a[n - 1 - (n >> 2)]) * 1.6 + Math.abs(a[n >> 1]) - 0.05 * Math.hypot(dx, dy) / 5; v *= 0.8 + 0.2 * r / (R * bis); if (!best || v > best.v) best = { v: v, c: c, r: r }; } }
    return best && best.v > 0.05 ? best : { c: p, r: R * Math.sqrt(von * bis) };
  }
  /* gezogene Linie glätten und gleichmäßig teilen; zu kurz = nur getippt */
  function strich(zug, R) {
    if (!zug || zug.length < 2) return null; var l = [0], i, j = 0, o = []; for (i = 1; i < zug.length; i++) l.push(l[i - 1] + weg(zug[i], zug[i - 1])); var g = l[l.length - 1]; if (g < R * 0.8) return null; var n = Math.max(4, Math.min(14, Math.round(g / (R * 0.8))));
    for (i = 0; i <= n; i++) { var z = g * i / n; while (j < zug.length - 2 && l[j + 1] < z) j++; var f = (z - l[j]) / (l[j + 1] - l[j] || 1); o.push([zug[j][0] + (zug[j + 1][0] - zug[j][0]) * f, zug[j][1] + (zug[j + 1][1] - zug[j][1]) * f]); }
    for (i = 0; i < 3; i++) o = o.map(function (q, m) { return m && m < o.length - 1 ? [(o[m - 1][0] + 2 * q[0] + o[m + 1][0]) / 4, (o[m - 1][1] + 2 * q[1] + o[m + 1][1]) / 4] : q; }); o.lang = g; return o;
  }
  function hand(E, art, p, R, zug) {
    var i; if (E.aug && (E.aug < R * 0.3 || E.aug > R * 1.35)) E.aug = 0;
    if (art === 'auge') { // runden Fleck suchen: stärkster gleichmäßiger Rand rundum
      var best = null, q = R / 14, r, t; for (var dy = -5; dy <= 5; dy++) for (var dx = -5; dx <= 5; dx++) { if (dx * dx + dy * dy > 26) continue; var c = [p[0] + dx * q * 1.5, p[1] + dy * q * 1.5]; for (r = R * 0.3; r < R * 1.35; r *= 1.1) { if (E.aug && (r < E.aug * 0.86 || r > E.aug * 1.16)) continue; var a = []; for (t = 0; t < 20; t++) { var co = Math.cos(t * Math.PI / 10), si = Math.sin(t * Math.PI / 10); a.push(hell(E, c[0] + co * r * 1.22, c[1] + si * r * 1.22) - hell(E, c[0] + co * r * 0.8, c[1] + si * r * 0.8)); } var s = a.slice().sort(function (x, y) { return x - y; }), v = Math.max(s[5], -s[14]) * 1.6 + Math.abs(s[10]) - 0.05 * Math.hypot(dx, dy) / 5; if (!best || v > best.v) best = { v: v, c: c, r: r }; } }
      if (!best || best.v < 0.05) best = { c: p, r: R * 0.6 }; r = best.r; E.aug = r; r *= 1.18; var C = best.c, M = [[-1.6, .1], [-1.0, -.74], [0, -1.12], [1.0, -.74], [1.6, .1], [.96, .82], [0, 1.08], [-.96, .82]].map(function (m) { return [C[0] + m[0] * r, C[1] + m[1] * r]; }), A = rund(M, 6, true); return teil('auge', [{ t: 'A', P: A }, { t: 'B', P: schnitt(A, kreis(C, r)) }, { t: 'P', P: schnitt(A, kreis(C, r * 0.5, 24)) }]);
    }
    if (art === 'nase') { var N = einpassen(E, SCHNAUZE, p, R, 0.7, 3.4), T = function (V, m) { return rund(V.map(function (v) { return [N.c[0] + v[0] * N.r * (m || 1), N.c[1] + v[1] * N.r]; }), 5, true); }; return teil('nase', [{ t: 'A', P: T(SCHNAUZE) }, { t: 'P', P: T(LOCH) }, { t: 'P', P: T(LOCH, -1) }]); }
    var W = strich(zug, R);
    if (art === 'mund') {
      if (!W) W = [[-2.6, -.55], [-1.5, .28], [-.6, .3], [0, -.12], [.6, .3], [1.5, .28], [2.6, -.55]].map(function (q) { return [p[0] + q[0] * R, p[1] + q[1] * R]; });
      return teil('mund', [{ t: 'A', P: band(rund(W, 5, false), function (t) { return R * (0.2 + 0.52 * Math.pow(Math.sin(Math.PI * t), 0.8)); }) }]);
    }
    // Ohr: Blatt entlang der gezogenen Linie, von der Spitze zum Kopf
    if (!W) { var m = [0, 0, 0]; for (i = 0; i < E.f.length; i += 7) if (E.f[i] > 0.5) { m[0] += i % E.W; m[1] += i / E.W | 0; m[2]++; } var d = [m[0] / (m[2] || 1) - p[0], m[1] / (m[2] || 1) - p[1]], l = Math.hypot(d[0], d[1]) || 1; d = [d[0] / l * R * 1.8, d[1] / l * R * 1.8]; W = [[p[0] - d[0], p[1] - d[1]], p, [p[0] + d[0], p[1] + d[1]]]; W.lang = R * 3.6; }
    var B = Math.min(0.32 * W.lang, Math.max(R * 1.1, 0.17 * W.lang)), K = rund(W, 6, false), n = K.length, blatt = function (f) { return function (t) { return B * f * (0.05 + 0.95 * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.8)), 0.9)); }; };
    return teil('ohr', [{ t: 'A', P: band(K, blatt(1)) }, { t: 'B', P: band(K.slice(Math.round(n * 0.2), Math.round(n * 0.86)), blatt(0.5)) }]);
  }
  function hell(E, x, y) { x = Math.max(0, Math.min(E.W - 1, Math.round(x))); y = Math.max(0, Math.min(E.H - 1, Math.round(y))); return E.g[y * E.W + x]; }
  function trifft(T, p) { return T.z.some(function (z) { var P = z.P, c = false; if (z.t === 'N') return false; for (var i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > p[1]) !== (P[j][1] > p[1]) && p[0] < (P[j][0] - P[i][0]) * (p[1] - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; }); }
  /* Flächen als Pfade in den Einheiten der Form */
  function pfade(T, x, y, k) { function n(v) { return Math.round(v * 100) / 100; } var o = []; T.forEach(function (t) { t.z.forEach(function (z) { o.push({ t: z.t, d: z.P.map(function (p, i) { return (i ? 'L' : 'M') + n((p[0] - x) * k) + ' ' + n((p[1] - y) * k); }).join('') + 'Z' }); }); }); return o; }
  root.Gesicht = { mensch: mensch, hand: hand, pfade: pfade, trifft: trifft };
})(window);
