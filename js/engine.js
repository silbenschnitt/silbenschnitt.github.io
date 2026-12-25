/* Silbenschnitt – Generator (läuft als Web Worker)
   Drei Verfahren:
   1 "klar"   – gerade Namen, waagerecht und senkrecht, per Simulated Annealing dicht gepackt
   2 "kontur" – Zeilen folgen der Außenform, Buchstaben werden gewölbt und gestreckt
   3 "mosaik" – wie 1, jede verbleibende Lücke wird mit kleinen Wiederholungen gefüllt      */
'use strict';
function RNG(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
var KP = { 1: 2.7, 2: 1.55, 3: 1, 4: 0.7 };

function erode(mask, W, H, d) {
  // Chamfer-Distanz zum Rand, dann abschneiden
  var D = new Float32Array(W * H), i, x, y, v, S = 1.4142;
  for (i = 0; i < W * H; i++) D[i] = mask[i] ? 1e6 : 0;
  for (y = 0; y < H; y++) for (x = 0; x < W; x++) { i = y * W + x; if (!D[i]) continue; if (!x || !y || x === W - 1 || y === H - 1) { D[i] = 1; continue; } v = Math.min(D[i - 1] + 1, D[i - W] + 1, D[i - W - 1] + S, D[i - W + 1] + S); if (v < D[i]) D[i] = v; }
  for (y = H - 2; y > 0; y--) for (x = W - 2; x > 0; x--) { i = y * W + x; if (!D[i]) continue; v = Math.min(D[i + 1] + 1, D[i + W] + 1, D[i + W + 1] + S, D[i + W - 1] + S); if (v < D[i]) D[i] = v; }
  var o = new Uint8Array(W * H), n = 0;
  for (i = 0; i < W * H; i++) if (D[i] > d) { o[i] = 1; n++; }
  return { m: o, n: n };
}
function integral(m, W, H) {
  var I = new Int32Array((W + 1) * (H + 1)), x, y, s;
  for (y = 0; y < H; y++) { s = 0; for (x = 0; x < W; x++) { s += m[y * W + x]; I[(y + 1) * (W + 1) + x + 1] = I[y * (W + 1) + x + 1] + s; } }
  return I;
}

/* ===== Verfahren 1: gerade packen ===== */
function packStraight(job, m, area, words, fill, R, ms) {
  var W = job.W, H = job.H, W1 = W + 1, I = integral(m, W, H), G = job.gap, n = words.length;
  var i, j, sum = 0;
  for (i = 0; i < n; i++) { var k = KP[words[i].p]; sum += words[i].vars[0][0] * k * k; }
  var u = Math.sqrt(fill * area / sum), maxCap = Math.sqrt(area) * 0.62;
  var levels = {}; words.forEach(function (w) { levels[w.p] = 1; });
  var one = Object.keys(levels).length === 1;
  function lims(f) {
    var o = { 1: [1.95, 4.6], 2: [1.2, 2.15], 3: [0.62, 1.15], 4: [0.4, 0.8] }, p;
    if (one) for (p in o) o[p] = [0.62 * KP[p], 1.7 * KP[p]];
    for (p in o) { o[p] = [Math.min(o[p][0] * u * f, maxCap * 0.8), Math.min(o[p][1] * u, maxCap)]; if (o[p][1] < o[p][0] * 1.15) o[p][1] = o[p][0] * 1.15; }
    return o;
  }
  var X0 = new Float64Array(n), Y0 = new Float64Array(n), X1 = new Float64Array(n), Y1 = new Float64Array(n), V = new Int8Array(n), O = new Int8Array(n);
  var lim, a0, b0, a1, b1, av, ao;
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
  function hit(i, skip) {
    for (var j = 0; j < n; j++) if (j !== i && j !== skip) {
      var gx = G, gy = G; if (O[j] === ao) { if (ao) gy = G * 2.4; else gx = G * 2.4; }
      if (a0 < X1[j] + gx && X0[j] < a1 + gx && b0 < Y1[j] + gy && Y0[j] < b1 + gy) return true;
    }
    return false;
  }
  function make(i, cx, cy, cap) {
    var as = words[i].vars[av], mx = 0, t = 0; for (var j = 0; j < as.length; j++) { if (as[j] > mx) mx = as[j]; t += 1 / as[j]; }
    var w = cap * mx, h = w * t + G * (as.length - 1), q; if (ao) { q = w; w = h; h = q; }
    a0 = cx - w / 2; a1 = cx + w / 2; b0 = cy - h / 2; b1 = cy + h / 2;
  }
  // Punkte innerhalb der Form für die Startverteilung
  var pts = []; for (i = 0; i < W * H; i += 7) if (m[i]) pts.push(i);
  if (!pts.length) return [];
  function rp() { return pts[(R() * pts.length) | 0]; }
  var order = words.map(function (_, i) { return i; }).sort(function (a, b) { var A = words[a], B = words[b]; return A.p - B.p || B.vars[0][0] - A.vars[0][0]; });
  var ok = false, f = 1, placed;
  for (var tr = 0; tr < 26 && !ok; tr++) {
    lim = lims(f); placed = new Uint8Array(n); ok = true;
    for (i = 0; i < n; i++) { X0[i] = X1[i] = Y0[i] = Y1[i] = -1e5; }
    for (var oi = 0; oi < n && ok; oi++) {
      i = order[oi]; var done = false;
      for (var t = 0; t < 9000; t++) {
        av = (R() * words[i].vars.length) | 0; ao = R() < 0.5 ? 1 : 0; var P = rp(); make(i, P % W, (P / W) | 0, lim[words[i].p][0]);
        if (inside() && !hit(i, -1)) { X0[i] = a0; X1[i] = a1; Y0[i] = b0; Y1[i] = b1; V[i] = av; O[i] = ao; done = true; break; }
      }
      if (!done) ok = false;
    }
    if (!ok) f *= 0.86;
  }
  var act = []; for (i = 0; i < n; i++) if (X1[i] > -9e4) act.push(i);
  var E = 0, B = 0, best = null, start = Date.now(), T0 = area * 0.0055, T = T0, u2 = 0, it = 0, sc = Math.max(W, H) / 1000;
  function ar(i) { return (X1[i] - X0[i]) * (Y1[i] - Y0[i]); }
  act.forEach(function (i) { E += ar(i); });
  function save() { B = E; best = [X0.slice(), Y0.slice(), X1.slice(), Y1.slice(), V.slice(), O.slice()]; } save();
  var N = act.length, wt = words.map(function (w) { return one ? 1 : { 1: 1.12, 2: 1.03, 3: 1, 4: 0.9 }[w.p]; });
  while (N) {
    if ((it++ & 2047) === 0) { u2 = (Date.now() - start) / ms; if (u2 >= 1) break; T = T0 * Math.pow(0.003, u2); }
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
      av = (R() * words[i].vars.length) | 0; ao = R() < 0.5 ? 1 : 0; var L = lim[words[i].p], z2 = R(); p2 = rp(); make(i, p2 % W, (p2 / W) | 0, L[0] + (L[1] - L[0]) * z2 * z2 * 0.8);
    } else {
      j = act[(R() * N) | 0]; if (j === i || words[i].p !== words[j].p) continue;
      var A = fitIn(i, j), C = fitIn(j, i); if (!A || !C) continue;
      d = (A.a - ar(i)) * wt[i] + (C.a - ar(j)) * wt[j]; if (d < 0 && R() > Math.exp(d / T)) continue;
      set(A); if (!inside() || !shape(i) || hit(i, j)) continue; set(C); if (!inside() || !shape(j) || hit(j, i)) continue;
      var gx = G, gy = G; if (A.o === C.o) { if (A.o) gy = G * 2.4; else gx = G * 2.4; }
      if (A.x0 < C.x1 + gx && C.x0 < A.x1 + gx && A.y0 < C.y1 + gy && C.y0 < A.y1 + gy) continue;
      put(i, A); put(j, C); E += d; if (E > B) save(); continue;
    }
    d = ((a1 - a0) * (b1 - b0) - ar(i)) * wt[i];
    if (d < 0 && R() > Math.exp(d / T)) continue;
    if (!shape(i) || !inside() || hit(i, -1)) continue;
    X0[i] = a0; X1[i] = a1; Y0[i] = b0; Y1[i] = b1; V[i] = av; O[i] = ao; E += d; if (E > B) save();
  }
  function fitIn(i, j) {
    av = (R() * words[i].vars.length) | 0; ao = R() < 0.2 ? 1 - O[j] : O[j];
    var w = X1[j] - X0[j], h = Y1[j] - Y0[j], L = ao ? h : w, S = ao ? w : h, as = words[i].vars[av], t = 0, mx = 0;
    for (var z = 0; z < as.length; z++) { t += 1 / as[z]; if (as[z] > mx) mx = as[z]; }
    var g = G * (as.length - 1), wd = L; if (wd * t + g > S) wd = (S - g) / t; if (wd < 2) return null;
    make(i, (X0[j] + X1[j]) / 2, (Y0[j] + Y1[j]) / 2, wd / mx); return { x0: a0, x1: a1, y0: b0, y1: b1, v: av, o: ao, a: (a1 - a0) * (b1 - b0) };
  }
  function set(A) { a0 = A.x0; a1 = A.x1; b0 = A.y0; b1 = A.y1; av = A.v; ao = A.o; }
  function put(i, A) { X0[i] = A.x0; X1[i] = A.x1; Y0[i] = A.y0; Y1[i] = A.y1; V[i] = A.v; O[i] = A.o; }
  return act.map(function (i) { return { t: 'r', w: words[i].i, p: words[i].p, v: best[4][i], x: best[0][i], y: best[1][i], W: best[2][i] - best[0][i], H: best[3][i] - best[1][i], r: best[5][i] }; });
}

/* ===== Lücken füllen (Mosaik) ===== */
function fillGaps(job, m, items, words, R, area) {
  var W = job.W, H = job.H, W1 = W + 1, G = job.gap * 0.85, occ = m.slice(), out = [], x, y, i;
  function block(x0, y0, x1, y1) { x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(W, Math.ceil(x1)); y1 = Math.min(H, Math.ceil(y1)); for (var y = y0; y < y1; y++) occ.fill(0, y * W + x0, y * W + x1); }
  items.forEach(function (b) { block(b.x - G, b.y - G, b.x + b.W + G, b.y + b.H + G); });
  var caps = items.map(function (b) { return Math.min(b.r ? b.W : b.H, 80); }).sort(function (a, b) { return a - b; });
  var top = Math.min(caps[(caps.length * 0.4) | 0] || 30, Math.sqrt(area) * 0.075), low = Math.max(job.minCap, Math.sqrt(area) * 0.0125, (job.lowF || 0) * (caps[(caps.length * 0.15) | 0] || 0));
  if (top < low * 1.3) top = low * 1.3;
  var pool = words.filter(function (w) { return w.p !== 4; }), used = {}; pool.forEach(function (w) { used[w.i] = w.p === 1 ? 0.5 : 0; });
  function pickWord(fits) { var b = null, bv = 1e9, mu = 1e9, z; for (z = 0; z < pool.length; z++) mu = Math.min(mu, used[pool[z].i]); for (z = 0; z < pool.length; z++) { var w = pool[z]; if (pool.length > 5 && used[w.i] > mu + (s > low * 1.25 ? 2 : 5)) continue; for (var v = 0; v < Math.min(2, w.vars.length); v++) { var q = used[w.i] + R() * 0.9 + v * 0.3; if (q < bv && fits(w.vars[v])) { bv = q; b = { w: w, v: v }; } } } return b; }
  function dim(as, s, rot) { var t = 0, mx = 0; as.forEach(function (a) { t += 1 / a; if (a > mx) mx = a; }); var w = s * mx, h = w * t + job.gap * (as.length - 1); return rot ? [h, w] : [w, h]; }
  for (var s = top; s >= low * 0.999; s *= 0.88) {
    for (var rot = 0; rot < 2; rot++) {
      var I = integral(occ, W, H), st = Math.max(1, Math.round(s / 6)), mnw = 1e9; pool.forEach(function (w) { mnw = Math.min(mnw, w.vars[0][0]); w.vars[1] && w.vars[1].forEach(function (a) { mnw = Math.min(mnw, a); }); });
      for (y = 0; y < H - 2; y += st) for (x = 0; x < W - 2; x += st) {
        if (!occ[y * W + x]) continue;
        var X1 = x + Math.ceil(rot ? s : s * mnw), Y1 = y + Math.ceil(rot ? s * mnw : s); if (X1 > W || Y1 > H || I[Y1 * W1 + X1] - I[y * W1 + X1] - I[Y1 * W1 + x] + I[y * W1 + x] !== (X1 - x) * (Y1 - y)) continue;
        var got = pickWord(function (as) {
          var d = dim(as, s, rot), x1 = Math.ceil(x + d[0]), y1 = Math.ceil(y + d[1]); if (x1 > W || y1 > H) return false;
          if (I[y1 * W1 + x1] - I[y * W1 + x1] - I[y1 * W1 + x] + I[y * W1 + x] !== (x1 - x) * (y1 - y)) return false;
          for (var yy = y; yy < y1; yy += 2) for (var xx = x; xx < x1; xx += 2) if (!occ[yy * W + xx]) return false; return true;
        });
        if (!got) continue; var d = dim(got.w.vars[got.v], s, rot);
        out.push({ t: 'r', w: got.w.i, p: 4, v: got.v, x: x, y: y, W: d[0], H: d[1], r: rot }); used[got.w.i]++;
        block(x - G, y - G, x + d[0] + G * (rot ? 1 : 2), y + d[1] + G * (rot ? 2 : 1));
      }
    }
    if (out.length > 1200) break;
  }
  // zum Schluss jeden Füller wachsen lassen, bis er anstößt
  var all = items.concat(out), I0 = integral(m, W, H);
  function free(b, x0, y0, x1, y1) {
    var a = Math.floor(x0), c = Math.floor(y0), d = Math.ceil(x1), e = Math.ceil(y1); if (a < 0 || c < 0 || d > W || e > H || I0[e * W1 + d] - I0[c * W1 + d] - I0[e * W1 + a] + I0[c * W1 + a] !== (d - a) * (e - c)) return false;
    for (var k = 0; k < all.length; k++) { var o = all[k]; if (o === b) continue; var gx = G * (!o.r && !b.r ? 1.8 : 1), gy = G * (o.r && b.r ? 1.8 : 1); if (x0 < o.x + o.W + gx && o.x < x1 + gx && y0 < o.y + o.H + gy && o.y < y1 + gy) return false; }
    return true;
  }
  for (var ps = 0; ps < 3; ps++) for (i = 0; i < out.length; i++) for (var k = 0; k < 6; k++) {
    var b = out[i], f = 1.05, w = b.W * f, h = b.H * f, c = [[0, 0], [1, 0], [0, 1], [1, 1], [0.5, 0], [0.5, 1], [0, 0.5], [1, 0.5]], done = true;
    for (var q = 0; q < 8; q++) { var nx = b.x - (w - b.W) * c[q][0], ny = b.y - (h - b.H) * c[q][1]; if (free(b, nx, ny, nx + w, ny + h)) { b.x = nx; b.y = ny; b.W = w; b.H = h; done = false; break; } }
    if (done) break;
  }
  return out;
}

/* ===== Verfahren 2: an die Kontur anpassen ===== */
function regionsOf(m, W, H, area) {
  var act = [], done = [], y, x, MIN = 12;
  for (y = 0; y <= H; y++) {
    var runs = []; if (y < H) for (x = 0; x < W;) { while (x < W && !m[y * W + x]) x++; var a = x; while (x < W && m[y * W + x]) x++; if (x - a >= MIN) runs.push([a, x]); }
    var nx = [], used = new Array(runs.length).fill(0), links = act.map(function (r) { var n = r.R.length - 1, l = []; runs.forEach(function (q, i) { if (q[0] < r.R[n] && q[1] > r.L[n]) { l.push(i); used[i]++; } }); return l; });
    act.forEach(function (r, i) {
      var l = links[i], n = r.L.length - 1;
      if (l.length === 1 && used[l[0]] === 1) {
        var q = runs[l[0]], jump = Math.abs(q[0] - r.L[n]) + Math.abs(q[1] - r.R[n]), wid = r.R[n] - r.L[n];
        if (n > 10 && jump > Math.max(22, wid * 0.09)) { done.push(r); nx.push({ y0: y, L: [q[0]], R: [q[1]] }); }
        else { r.L.push(q[0]); r.R.push(q[1]); nx.push(r); }
      } else { done.push(r); l.forEach(function (z) { if (used[z] > 0) { used[z] = -1; nx.push({ y0: y, L: [runs[z][0]], R: [runs[z][1]] }); } }); }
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
function packContour(job, m, area, words, R, ms) {
  var W = job.W, H = job.H, G = job.gap, regs = regionsOf(m, W, H, area), n = words.length, i;
  if (!regs.length) return { items: [], empty: 1 };
  var tot = 0; regs.forEach(function (r) { tot += r.a; });
  var sum = 0; words.forEach(function (w) { sum += w.vars[0][0] * KP[w.p] * KP[w.p]; });
  var u = Math.sqrt(0.8 * tot / sum), low = Math.max(job.minCap, 5), asp = words.map(function (w) { return w.vars[0][0]; });
  regs.forEach(function (r) { r.rot = r.h > r.avg * 2.1 || (r.h > r.avg * 1.35 && r.avg < u * 5) ? 1 : 0; r.fr = r.a / tot; r.rows = []; r.t0 = 0; r.t1 = r.h; while (r.t0 < r.h * 0.3 && r.R[r.t0] - r.L[r.t0] < r.avg * 0.62) r.t0++; while (r.t1 > r.h * 0.7 && r.R[r.t1 - 1] - r.L[r.t1 - 1] < r.avg * 0.62) r.t1--; r.loss = 0; for (var q = 0; q < r.h; q++) if (q < r.t0 || q >= r.t1) r.loss += r.R[q] - r.L[q]; r.loss = (r.h < r.avg * 1.6 ? 45 : 14) * r.loss / tot; });
  function gx(h) { return Math.max(G * 1.7, h * 0.16); }
  function width(r, a, b, first, last) {
    // nutzbare Breite eines Bandes a..b (relativ zur Region)
    if (r.rot) return r.t1 - r.t0;
    var i0 = Math.max(0, Math.min(r.h - 1, a | 0)), i1 = Math.max(0, Math.min(r.h - 1, b | 0)), mid = Math.max(0, Math.min(r.h - 1, ((a + b) / 2) | 0));
    if (first && r.h > 20 && r.R[Math.min(2, r.h - 1)] - r.L[Math.min(2, r.h - 1)] < 0.8 * (r.R[i1] - r.L[i1])) { var k = Math.max(0, Math.min(r.h - 1, (a + (b - a) * 0.5) | 0)); return (r.R[k] - r.L[k]); }
    if (last && r.R[r.h - 3] - r.L[r.h - 3] < 0.8 * (r.R[i0] - r.L[i0])) { var k2 = Math.max(0, Math.min(r.h - 1, (b - (b - a) * 0.5) | 0)); return (r.R[k2] - r.L[k2]); }
    return r.R[mid] - r.L[mid];
  }
  function layout(r) {
    var rows = r.rows, k = rows.length, Ht = r.rot ? r.avg : r.h; if (!k) return null;
    var use = Ht - G * (k - 1); if (use < k * 3) return { bad: 1 };
    var hs = new Array(k).fill(use / k), s = 1;
    for (var ps = 0; ps < 3; ps++) {
      var y = 0, nh = [], S = 0;
      for (var i = 0; i < k; i++) { var A = 0; for (var j = 0; j < rows[i].length; j++) A += asp[rows[i][j]]; var h = Math.max(2, (width(r, y, y + hs[i], i === 0, i === k - 1) - gx(hs[i]) * (rows[i].length - 1)) / A); nh.push(h); S += h; y += hs[i] + G; }
      s = use / S; hs = nh.map(function (h) { return h * s; });
    }
    return { hs: hs, s: s };
  }
  function cost(r) {
    if (!r.rows.length) return 9 * r.fr + (r.fr > 0.008 ? 2.4 : 0.05);
    var L = layout(r); if (L.bad) return 60 + r.rows.length; var c = 0, l = Math.log(L.s), d = Math.max(0, Math.abs(l) - 0.1); c += d * d * 9 * (0.35 + r.fr) + (Math.abs(l) > 0.6 ? 3 * (Math.abs(l) - 0.6) : 0) + r.rot * (0.02 + r.loss);
    var seen = {}; r.rows.forEach(function (row) { row.forEach(function (w) { var k = words[w].i; if (seen[k]) c += 0.35; seen[k] = 1; }); });
    r.rows.forEach(function (row, i) { var h = L.hs[i]; row.forEach(function (w) { var p = words[w].p, q = Math.log(h / (u * KP[p])); c += q * q * (p === 1 ? 0.55 : 0.32); if (h < low) c += 2 * (low / h - 1) + 0.3; if (p === 1 && q < -0.35) c += 0.7 * (-0.35 - q); if (p >= 3 && q > 0.45) c += 0.7 * (q - 0.45); }); });
    return c;
  }
  // Startbelegung
  words.map(function (_, i) { return i; }).sort(function (a, b) { return words[a].p - words[b].p; }).forEach(function (w) {
    var best = regs[0], bv = -1; regs.forEach(function (r) { var load = 0; r.rows.forEach(function (q) { q.forEach(function (z) { load += asp[z] * KP[words[z].p] * KP[words[z].p]; }); }); var v = r.a / (load + asp[w] * KP[words[w].p] * KP[words[w].p]); if (v > bv) { bv = v; best = r; } });
    var hh = u * KP[words[w].p], lw = best.rot ? best.t1 - best.t0 : best.avg, lr = null; best.rows.forEach(function (q) { if (words[q[0]].p !== words[w].p) return; var s = asp[w]; q.forEach(function (z) { s += asp[z]; }); if (s * hh < lw * 1.08) lr = q; });
    if (lr) lr.push(w); else best.rows.push([w]);
  });
  var cs = regs.map(cost), C = cs.reduce(function (a, b) { return a + b; }, 0), B = C, snap = JSON.stringify(regs.map(function (r) { return [r.rows, r.rot]; })), t0 = Date.now(), uu = 0, T = 0.8, it = 0;
  var nR = regs.length;
  function pick() { var q = R(), k = 0; while (k < nR - 1 && (q -= 0.5 * regs[k].fr + 0.5 / nR) > 0) k++; return k; }
  while (true) {
    if ((it++ & 63) === 0) { uu = (Date.now() - t0) / ms; if (uu >= 1) break; T = 0.6 * Math.pow(0.0015, uu); }
    var a = pick(), b = R() < 0.45 ? a : pick(), ra = regs[a], rb = regs[b]; if (!ra.rows.length) continue;
    var sa = ra.rows.map(function (q) { return q.slice(); }), sb = a === b ? null : rb.rows.map(function (q) { return q.slice(); }), rota = ra.rot, q = R();
    var i1 = (R() * ra.rows.length) | 0, r1 = ra.rows[i1], j1 = (R() * r1.length) | 0;
    if (q < 0.42) { // Wort verschieben
      var w = r1.splice(j1, 1)[0]; if (!r1.length) ra.rows.splice(i1, 1);
      if (!rb.rows.length || R() < 0.3) rb.rows.splice((R() * (rb.rows.length + 1)) | 0, 0, [w]); else { var r2 = rb.rows[(R() * rb.rows.length) | 0]; r2.splice((R() * (r2.length + 1)) | 0, 0, w); }
    } else if (q < 0.8) { // Wörter tauschen
      if (!rb.rows.length) continue; var i2 = (R() * rb.rows.length) | 0, r3 = rb.rows[i2], j2 = (R() * r3.length) | 0, t = r1[j1]; r1[j1] = r3[j2]; r3[j2] = t;
    } else if (q < 0.9) { var i3 = (R() * ra.rows.length) | 0, z = ra.rows[i1]; ra.rows[i1] = ra.rows[i3]; ra.rows[i3] = z; b = a; sb = null; }
    else if (q < 0.97) { if (r1.length > 1) { var cut = 1 + ((R() * (r1.length - 1)) | 0); ra.rows.splice(i1 + 1, 0, r1.splice(cut)); } else if (ra.rows.length > 1) { var o = ra.rows.splice(i1, 1)[0], tg = ra.rows[Math.min(i1, ra.rows.length - 1)]; Array.prototype.push.apply(tg, o); } b = a; sb = null; }
    else { if (ra.h < ra.avg * 0.7 || ra.h > ra.avg * 2.6) continue; ra.rot = 1 - ra.rot; b = a; sb = null; }
    var ca = cost(ra), cb = sb ? cost(rb) : 0, d = ca - cs[a] + (sb ? cb - cs[b] : 0);
    if (d <= 0 || R() < Math.exp(-d / T)) { cs[a] = ca; if (sb) cs[b] = cb; C += d; if (C < B - 1e-9) { B = C; snap = JSON.stringify(regs.map(function (r) { return [r.rows, r.rot]; })); } }
    else { ra.rows = sa; ra.rot = rota; if (sb) rb.rows = sb; }
  }
  JSON.parse(snap).forEach(function (z, i) { regs[i].rows = z[0]; regs[i].rot = z[1]; });
  var items = [], empty = 0, NU = 30, NV = 6;
  regs.forEach(function (r) {
    var L = layout(r); if (!L || L.bad) { if (r.fr > 0.006) empty++; return; }
    var y = 0, Ht = r.rot ? r.avg : r.h;
    function lerp(A, t) { t = Math.max(0, Math.min(A.length - 1.001, t)); var i = t | 0; return A[i] + (A[i + 1] - A[i]) * (t - i); }
    r.rows.forEach(function (row, ri) {
      var h = L.hs[ri], A = 0, first = ri === 0, last = ri === r.rows.length - 1, wd = width(r, y, y + h, first, last), g = gx(h); row.forEach(function (w) { A += asp[w]; });
      var usable = wd - g * (row.length - 1), x = 0, curT = false, curB = false, xl = 0, xr = 0;
      if (!r.rot) {
        var i1 = Math.min(r.h - 1, (y + h) | 0), i0 = Math.max(0, y | 0);
        curT = first && r.h > 20 && r.R[Math.min(2, r.h - 1)] - r.L[Math.min(2, r.h - 1)] < 0.8 * (r.R[i1] - r.L[i1]);
        curB = last && r.R[r.h - 3] - r.L[r.h - 3] < 0.8 * (r.R[i0] - r.L[i0]);
        if (curT || curB) { var k = Math.max(0, Math.min(r.h - 1, (y + h * 0.5) | 0)); xl = r.L[k]; xr = r.R[k]; }
      }
      row.forEach(function (w) {
        var ww = usable * asp[w] / A, M = new Float32Array((NU + 1) * (NV + 1) * 2), o = 0;
        for (var iv = 0; iv <= NV; iv++) for (var iu = 0; iu <= NU; iu++) {
          var s = (x + ww * iu / NU) / wd, v = iv / NV, X, Y;
          if (r.rot) { var yy = r.t1 - (r.t1 - r.t0) * s, l = lerp(r.sL, yy), rr = lerp(r.sR, yy), t = (y + h * v) / Ht; X = l + (rr - l) * t; Y = r.y0 + yy; }
          else if (curT || curB) { X = xl + (xr - xl) * s; var q = Math.max(0, Math.min(r.T.length - 1.001, X - r.x0)), tp = curT ? lerp(r.T, q) : y, bt = curB ? lerp(r.B, q) : y + h; Y = r.y0 + tp + (bt - tp) * v; }
          else { var y2 = y + h * v, l2 = lerp(r.sL, y2), r2 = lerp(r.sR, y2); X = l2 + (r2 - l2) * s; Y = r.y0 + y2; }
          M[o++] = X; M[o++] = Y;
        }
        items.push({ t: 'm', w: words[w].i, p: words[w].p, nu: NU, nv: NV, m: M, cap: h }); x += ww + g;
      });
      y += h + G;
    });
  });
  return { items: items, empty: empty };
}

function addRepeats(words, count, p) { var o = words.slice(), k = 0, s = words.slice().sort(function (a, b) { return a.p - b.p; }); while (o.length < count) { var w = s[k++ % s.length]; o.push({ i: w.i, p: p, vars: w.vars }); } return o; }

self.onmessage = function (ev) {
  var j = ev.data, t0 = Date.now(), R = RNG(j.seed);
  try {
    var e = erode(j.mask, j.W, j.H, j.pad), area = e.n, words = j.words, items, n = words.length;
    if (area < 400 || !n) { self.postMessage({ id: j.id, variant: j.variant, items: [], error: 'leer' }); return; }
    if (j.variant === 'kontur') {
      var res, ws = words, tries = 0, miss = 0;
      if (j.repeat === 'ja') ws = addRepeats(ws, Math.max(n + 6, 24), 3);
      if (j.repeat === 'auto') { miss = regionsOf(e.m, j.W, j.H, area).length * 1.6 + 3; if (n < miss) ws = addRepeats(ws, Math.ceil(miss), 3); }
      do { res = packContour(j, e.m, area, ws, R, tries ? j.ms * 0.35 : j.ms * 0.72); if (res.empty && j.repeat !== 'nein' && tries < 2) ws = addRepeats(ws, ws.length + res.empty + 2, 3); else break; } while (++tries < 3);
      items = res.items;
    } else if (j.variant === 'mosaik') {
      items = packStraight(j, e.m, area, words, n < 5 ? 0.55 : 0.74, R, j.ms * 0.85);
      items = items.concat(fillGaps(j, e.m, items, words, R, area));
    } else {
      var w2 = words; if (j.repeat === 'ja') w2 = addRepeats(words, Math.max(n + 10, 30), 4); else if (j.repeat !== 'nein' && n < 14) w2 = addRepeats(words, 18, 4);
      items = packStraight(j, e.m, area, w2, 0.8, R, j.ms);
      // große Lücken mit gut lesbaren Wiederholungen schließen
      if (j.repeat !== 'nein') { j.lowF = 0.62; items = items.concat(fillGaps(j, e.m, items, words, R, area)); }
    }
    self.postMessage({ id: j.id, variant: j.variant, items: items, area: area, ms: Date.now() - t0 });
  } catch (err) { self.postMessage({ id: j.id, variant: j.variant, items: [], error: String(err && err.stack || err) }); }
};
if (typeof module !== 'undefined') module.exports = { packStraight: packStraight, packContour: packContour };
