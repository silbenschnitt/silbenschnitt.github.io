/* Silbenschnitt – Umrisse nachzeichnen und versetzen (Fenster und Worker) */
(function (root) {
  'use strict';
  function n2(v) { return Math.round(v * 100) / 100; }
  /* Marching Squares auf einem Feld 0..1, liefert geschlossene Linienzüge */
  function loops(f, W, H, T) {
    var V = new Float32Array((W + 2) * (H + 2)), w = W + 2, h = H + 2, x, y, i; T = T === undefined ? 0.5 : T;
    for (y = 0; y < H; y++) V.set(f.subarray(y * W, y * W + W), (y + 1) * w + 1);
    // Kanten: waagerecht 2i, senkrecht 2i+1; next[k] = nächste Kante
    var next = new Int32Array(w * h * 2).fill(-1), starts = [];
    function link(a, b) { next[a] = b; starts.push(a); }
    for (y = 0; y < h - 1; y++) for (x = 0; x < w - 1; x++) {
      i = y * w + x; var A = V[i] > T, B = V[i + 1] > T, C = V[i + w + 1] > T, D = V[i + w] > T, s = (A ? 8 : 0) | (B ? 4 : 0) | (C ? 2 : 0) | (D ? 1 : 0); if (!s || s === 15) continue;
      var t = 2 * i, r = 2 * (i + 1) + 1, b = 2 * (i + w), l = 2 * i + 1;
      switch (s) { case 1: link(b, l); break; case 2: link(r, b); break; case 3: link(r, l); break; case 4: link(t, r); break; case 5: link(t, l); link(b, r); break; case 6: link(t, b); break; case 7: link(t, l); break; case 8: link(l, t); break; case 9: link(b, t); break; case 10: link(l, b); link(r, t); break; case 11: link(r, t); break; case 12: link(l, r); break; case 13: link(b, r); break; case 14: link(l, b); break; }
    }
    function pt(k) { var i = k >> 1, x = i % w, y = (i / w) | 0, a = V[i], b, q; if (k & 1) { b = V[i + w]; q = (T - a) / (b - a); return [x - 0.5, y - 0.5 + q]; } b = V[i + 1]; q = (T - a) / (b - a); return [x - 0.5 + q, y - 0.5]; }
    var out = []; starts.forEach(function (s) { if (next[s] < 0) return; var L = [], k = s; while (next[k] >= 0) { var n = next[k]; next[k] = -1; L.push(pt(k)); k = n; } if (L.length > 7) out.push(L); });
    return out;
  }
  function area(L) { for (var s = 0, i = 0, n = L.length; i < n; i++) { var p = L[i], q = L[(i + 1) % n]; s += p[0] * q[1] - q[0] * p[1]; } return s / 2; }
  /* gleichmäßig verteilen, glätten (Ecken bleiben), ausdünnen, als Bézierkurve ausgeben */
  function curve(L, o) {
    var n = L.length, i, k, step = o.step || 1.2, P = [], per = 0; for (i = 0; i < n; i++) per += Math.hypot(L[(i + 1) % n][0] - L[i][0], L[(i + 1) % n][1] - L[i][1]);
    var m = Math.max(8, Math.round(per / step)), d = per / m, pos = 0, a = L[0], j = 0, seg = 0, b = L[1 % n], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (i = 0; i < m; i++) { var want = i * d; while (seg + len < want && j < n) { seg += len; j++; a = L[j % n]; b = L[(j + 1) % n]; len = Math.hypot(b[0] - a[0], b[1] - a[1]); } var t = len ? (want - seg) / len : 0; P.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
    // Ecken suchen: Richtungswechsel über ein Fenster
    var win = Math.max(3, Math.round((o.corner || 5) / d)), C = new Uint8Array(m), ang = new Float32Array(m);
    for (i = 0; i < m; i++) { var p0 = P[(i - win + m) % m], p1 = P[i], p2 = P[(i + win) % m], x1 = p1[0] - p0[0], y1 = p1[1] - p0[1], x2 = p2[0] - p1[0], y2 = p2[1] - p1[1]; ang[i] = Math.abs(Math.atan2(x1 * y2 - y1 * x2, x1 * x2 + y1 * y2)); }
    if (m > win * 4) for (i = 0; i < m; i++) if (ang[i] > (o.angle || 0.95)) { var mx = true; for (k = -win; k <= win; k++) if (ang[(i + k + m) % m] > ang[i]) { mx = false; break; } if (mx) C[i] = 1; }
    var sg = (o.smooth === undefined ? 1.6 : o.smooth) / d, rad = Math.ceil(sg * 2.5), G = []; if (sg > 0.2) {
      for (k = 0; k <= rad; k++) G.push(Math.exp(-k * k / (2 * sg * sg)));
      var Q = []; for (i = 0; i < m; i++) { if (C[i]) { Q.push(P[i]); continue; } var sx = P[i][0], sy = P[i][1], sw = 1, go1 = true, go2 = true; for (k = 1; k <= rad; k++) { if (go1 && go2) { var u = P[(i - k + m) % m], v = P[(i + k) % m]; sx += (u[0] + v[0]) * G[k]; sy += (u[1] + v[1]) * G[k]; sw += 2 * G[k]; if (C[(i - k + m) % m]) go1 = false; if (C[(i + k) % m]) go2 = false; } } Q.push([sx / sw, sy / sw]); } P = Q;
    }
    // Ausdünnen nach Douglas-Peucker, Startpunkte: Ecken
    var keep = new Uint8Array(m), tol = o.tol || 0.35, st = []; for (i = 0; i < m; i++) if (C[i]) { keep[i] = 1; st.push(i); } if (!st.length) { keep[0] = 1; st = [0]; }
    if (st.length === 1) { var far = (st[0] + (m >> 1)) % m; keep[far] = 1; st.push(far); st.sort(function (a, b) { return a - b; }); }
    for (i = 0; i < st.length; i++) rdp(st[i], st[(i + 1) % st.length] + (i + 1 === st.length ? m : 0));
    function rdp(a, b) { var S = [[a, b]]; while (S.length) { var q = S.pop(), A = P[q[0] % m], B = P[q[1] % m], bx = B[0] - A[0], by = B[1] - A[1], l = Math.hypot(bx, by), md = 0, mi = -1; for (var z = q[0] + 1; z < q[1]; z++) { var c = P[z % m], e = l < 1e-6 ? Math.hypot(c[0] - A[0], c[1] - A[1]) : Math.abs(bx * (A[1] - c[1]) - (A[0] - c[0]) * by) / l; if (e > md) { md = e; mi = z; } } if (md > tol) { keep[mi % m] = 1; S.push([q[0], mi], [mi, q[1]]); } else if (q[1] - q[0] > 40 / d) { mi = (q[0] + q[1]) >> 1; keep[mi % m] = 1; S.push([q[0], mi], [mi, q[1]]); } } }
    var K = []; for (i = 0; i < m; i++) if (keep[i]) K.push([P[i][0], P[i][1], C[i]]); n = K.length; if (n < 3) return '';
    var s = o.scale || 1, ox = o.x || 0, oy = o.y || 0, fm = function (x, y) { return n2((x - ox) * s) + ' ' + n2((y - oy) * s); }, out = 'M' + fm(K[0][0], K[0][1]);
    function tan(i) { var A = K[(i - 1 + n) % n], B = K[(i + 1) % n], q = K[i], l1 = Math.hypot(q[0] - A[0], q[1] - A[1]) || 1, l2 = Math.hypot(B[0] - q[0], B[1] - q[1]) || 1, tx = (q[0] - A[0]) / l1 * l2 + (B[0] - q[0]) / l2 * l1, ty = (q[1] - A[1]) / l1 * l2 + (B[1] - q[1]) / l2 * l1, l = Math.hypot(tx, ty) || 1; return [tx / l, ty / l]; }
    for (i = 0; i < n; i++) { var c0 = K[i], c1 = K[(i + 1) % n], L0 = Math.hypot(c1[0] - c0[0], c1[1] - c0[1]) / 3, t0 = c0[2] ? [(c1[0] - c0[0]) / 3 / (L0 || 1), (c1[1] - c0[1]) / 3 / (L0 || 1)] : tan(i), t1 = c1[2] ? [(c1[0] - c0[0]) / 3 / (L0 || 1), (c1[1] - c0[1]) / 3 / (L0 || 1)] : tan((i + 1) % n); out += 'C' + fm(c0[0] + t0[0] * L0, c0[1] + t0[1] * L0) + ' ' + fm(c1[0] - t1[0] * L0, c1[1] - t1[1] * L0) + ' ' + fm(c1[0], c1[1]); }
    return out + 'Z';
  }
  /* Feld -> Pfad; o.min = kleinste Fläche in Pixeln */
  function trace(f, W, H, o) { o = o || {}; return loops(f, W, H, o.T).filter(function (L) { return Math.abs(area(L)) > (o.min || 6); }).map(function (L) { return curve(L, o); }).join(''); }
  function bounds(LL) { var b = [1e9, 1e9, -1e9, -1e9]; LL.forEach(function (L) { L.forEach(function (p) { if (p[0] < b[0]) b[0] = p[0]; if (p[1] < b[1]) b[1] = p[1]; if (p[0] > b[2]) b[2] = p[0]; if (p[1] > b[3]) b[3] = p[1]; }); }); return b; }
  root.Kontur = { loops: loops, area: area, curve: curve, trace: trace, bounds: bounds };
})(typeof window !== 'undefined' ? window : self);
