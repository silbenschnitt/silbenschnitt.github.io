/* Silbenschnitt – Freisteller (Web Worker). Das Netz IS-Net rechnet vollständig im Browser, das Foto verlässt das Gerät nicht.
   Schwache Geräte bekommen das kleine Netz U²-Netp. */
import * as ort from './vendor/ort.wasm.bundle.min.mjs';
const NETZ = {
  gross: { datei: '../ki/modell2.bin?v=1', n: 1024, mittel: [0.5, 0.5, 0.5], teiler: [1, 1, 1], mx: 255 },
  klein: { datei: '../ki/modell.bin?v=1', n: 320, mittel: [0.485, 0.456, 0.406], teiler: [0.229, 0.224, 0.225], mx: 0 }
};
let session = null, art = '';
async function holen(url, anteil) {
  url = new URL(url, import.meta.url).href; let lager = null, r = null;
  try { lager = await caches.open('freisteller-1'); r = await lager.match(url); } catch (e) { /* ohne Zwischenspeicher */ }
  if (!r) { r = await fetch(url); if (!r.ok) throw new Error('Datei fehlt: ' + url); if (lager) { const k = r.clone(); lager.put(url, k).catch(() => {}); } }
  const ganz = +r.headers.get('content-length') || 0, teile = []; let da = 0; const l = r.body.getReader();
  for (;;) { const { done, value } = await l.read(); if (done) break; teile.push(value); da += value.length; if (ganz) anteil(Math.min(1, da / ganz)); }
  const b = new Blob(teile), k = new Uint8Array(await b.slice(0, 2).arrayBuffer()); if (k[0] !== 0x1f || k[1] !== 0x8b) return new Uint8Array(await b.arrayBuffer());
  return new Uint8Array(await new Response(b.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
}
async function start(welches) {
  if (session && art === welches) return session; let a = 0, b = 0; const melde = () => self.postMessage({ stand: 'laden', wert: welches === 'gross' ? a * 0.09 + b * 0.91 : (a + b) / 2 }); melde();
  const [w, m] = await Promise.all([holen('../ki/laufzeit.bin?v=1', v => { a = v; melde(); }), holen(NETZ[welches].datei, v => { b = v; melde(); })]);
  ort.env.wasm.numThreads = 1; ort.env.wasm.proxy = false; ort.env.wasm.wasmBinary = w.buffer; ort.env.logLevel = 'error';
  session = await ort.InferenceSession.create(m, { executionProviders: ['wasm'], graphOptimizationLevel: 'all', enableCpuMemArena: false, enableMemPattern: false, extra: { session: { disable_quant_qdq: '1' } } }); art = welches; return session;
}

/* ---- Gesicht: Finder, Punktnetz und Feinnetze für Lippen, Augen und Iris (Google MediaPipe, Apache 2.0) ----
   Die Punkte werden nur für die Zeichnung gebraucht. Nichts davon wird gespeichert oder verschickt. */
let G = null;
const AK = (() => { const a = []; for (const [st, n] of [[8, 2], [16, 6]]) { const k = 128 / st; for (let y = 0; y < k; y++) for (let x = 0; x < k; x++) for (let i = 0; i < n; i++) a.push([(x + 0.5) / k, (y + 0.5) / k]); } return a; })();
const TL = [61, 146, 91, 181, 84, 17, 314, 405, 321, 375, 291, 185, 40, 39, 37, 0, 267, 269, 270, 409, 78, 95, 88, 178, 87, 14, 317, 402, 318, 324, 308, 191, 80, 81, 82, 13, 312, 311, 310, 415, 76, 77, 90, 180, 85, 16, 315, 404, 320, 307, 306, 184, 74, 73, 72, 11, 302, 303, 304, 408, 62, 96, 89, 179, 86, 15, 316, 403, 319, 325, 292, 183, 42, 41, 38, 12, 268, 271, 272, 407],
  TA = [33, 7, 163, 144, 145, 153, 154, 155, 133, 246, 161, 160, 159, 158, 157, 173, 130, 25, 110, 24, 23, 22, 26, 112, 243, 247, 30, 29, 27, 28, 56, 190, 226, 31, 228, 229, 230, 231, 232, 233, 244, 113, 225, 224, 223, 222, 221, 189, 35, 124, 46, 53, 52, 65, 143, 111, 117, 118, 119, 120, 121, 128, 245, 156, 70, 63, 105, 66, 107, 55, 193],
  TB = [263, 249, 390, 373, 374, 380, 381, 382, 362, 466, 388, 387, 386, 385, 384, 398, 359, 255, 339, 254, 253, 252, 256, 341, 463, 467, 260, 259, 257, 258, 286, 414, 446, 261, 448, 449, 450, 451, 452, 453, 464, 342, 445, 444, 443, 442, 441, 413, 265, 353, 276, 283, 282, 295, 372, 340, 346, 347, 348, 349, 350, 357, 465, 383, 300, 293, 334, 296, 336, 285, 417];
async function gStart() {
  if (G) return G; const [w, b] = await Promise.all([holen('../ki/laufzeit.bin?v=1', () => {}), holen('../ki/gesicht.bin?v=1', () => {})]);
  if (!ort.env.wasm.wasmBinary) { ort.env.wasm.numThreads = 1; ort.env.wasm.proxy = false; ort.env.wasm.wasmBinary = w.buffer; ort.env.logLevel = 'error'; }
  const h = new DataView(b.buffer, b.byteOffset, 16), l = [4, 8, 12].map(i => h.getUint32(i, true)), o = { executionProviders: ['wasm'], graphOptimizationLevel: 'all', enableCpuMemArena: false, enableMemPattern: false }; let p = 16; const S = [];
  for (const n of l) { S.push(await ort.InferenceSession.create(b.slice(p, p + n), o)); p += n; } return (G = { finder: S[0], netz: S[1], teile: S[2] });
}
/* Bild in Halbschritten, damit beim Verkleinern nichts flimmert */
function treppe(px, W, H) { const L = [{ w: W, h: H, d: px }]; while (Math.min(L[L.length - 1].w, L[L.length - 1].h) > 96) { const a = L[L.length - 1], w = a.w >> 1, h = a.h >> 1, d = new Uint8ClampedArray(w * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let c = 0; c < 3; c++) { const i = (2 * y * a.w + 2 * x) * 4 + c; d[(y * w + x) * 4 + c] = (a.d[i] + a.d[i + 4] + a.d[i + a.w * 4] + a.d[i + a.w * 4 + 4] + 2) >> 2; } L.push({ w, h, d }); } return L; }
/* Quadrat (Mitte, Seite, Drehung) als n x n Eingabe holen; rand: true = Bildrand fortsetzen, sonst schwarz */
function hole(L, cx, cy, s, rot, n, m, b, rand) {
  let e = 0; while (e < L.length - 1 && s / n / (1 << e) > 1.5) e++; const a = L[e], f = 1 / (1 << e), k = s / n, c = Math.cos(rot) * k, z = Math.sin(rot) * k, o = new Float32Array(3 * n * n);
  for (let v = 0; v < n; v++) for (let u = 0; u < n; u++) {
    const U = u + 0.5 - n / 2, V = v + 0.5 - n / 2; let x = (cx + U * c - V * z) * f - 0.5, y = (cy + U * z + V * c) * f - 0.5; if (!rand && (x < -0.5 || y < -0.5 || x > a.w - 0.5 || y > a.h - 0.5)) { for (let q = 0; q < 3; q++) o[q * n * n + v * n + u] = b; continue; }
    x = Math.max(0, Math.min(a.w - 1.001, x)); y = Math.max(0, Math.min(a.h - 1.001, y)); const X = x | 0, Y = y | 0, p = x - X, r = y - Y, i = (Y * a.w + X) * 4, j = i + a.w * 4; for (let q = 0; q < 3; q++) o[q * n * n + v * n + u] = ((a.d[i + q] * (1 - p) + a.d[i + 4 + q] * p) * (1 - r) + (a.d[j + q] * (1 - p) + a.d[j + 4 + q] * p) * r) * m + b;
  } return new ort.Tensor('float32', o, [1, 3, n, n]);
}
async function finde(L, cx, cy, s, thr) {
  const r = await G.finder.run({ x: hole(L, cx, cy, s, 0, 128, 1 / 127.5, -1, false) }), k = r.kasten.data, w = r.wert.data, o = [], x0 = cx - s / 2, y0 = cy - s / 2; let b = -1, m = 0;
  for (let i = 0; i < 896; i++) if (w[i] > m) { m = w[i]; b = i; } // je Ausschnitt genügt das beste Gesicht, die Ausschnitte überlappen
  const v = 1 / (1 + Math.exp(-m)); if (b < 0 || v < thr) return o; const q = b * 16, a = AK[b], P = []; for (let j = 0; j < 6; j++) P.push([(k[q + 4 + 2 * j] / 128 + a[0]) * s + x0, (k[q + 5 + 2 * j] / 128 + a[1]) * s + y0]);
  o.push({ v, x: (k[q] / 128 + a[0]) * s + x0, y: (k[q + 1] / 128 + a[1]) * s + y0, w: Math.max(k[q + 2], k[q + 3]) / 128 * s, p: P }); return o;
}
async function punkte(L, cx, cy, s, rot) {
  const r = await G.netz.run({ x: hole(L, cx, cy, s, rot, 192, 1 / 255, 0, true) }), n = r.netz.data, f = r.merkmal.data, fl = 1 / (1 + Math.exp(-r.flagge.data[0])), k = s / 192, c = Math.cos(rot) * k, z = Math.sin(rot) * k, Q = new Float32Array(956);
  if (fl < 0.5) return { fl }; const bild = (x, y) => [cx + (x - 96) * c - (y - 96) * z, cy + (x - 96) * z + (y - 96) * c];
  for (let i = 0; i < 468; i++) { const p = bild(n[i * 3], n[i * 3 + 1]); Q[2 * i] = p[0]; Q[2 * i + 1] = p[1]; }
  const ein = {}, M = []; [['lippe', TL, 61, 291], ['links', TA, 33, 133], ['rechts', TB, 362, 263]].forEach(([name, T, a, b]) => {
    const an = Math.atan2(n[b * 3 + 1] - n[a * 3 + 1], n[b * 3] - n[a * 3]), ca = Math.cos(an), sa = Math.sin(an); let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; T.forEach(i => { const x = n[i * 3] / 4, y = n[i * 3 + 1] / 4, u = x * ca + y * sa, v = -x * sa + y * ca; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); });
    const mu = (u0 + u1) / 2, mv = (v0 + v1) / 2, bw = (u1 - u0) * 1.5 / 16, bh = (v1 - v0) * 1.5 / 16, A = [ca * bw, -sa * bh, sa * bw, ca * bh], tx = mu * ca - mv * sa - 8 * (A[0] + A[1]), ty = mu * sa + mv * ca - 8 * (A[2] + A[3]), o = new Float32Array(32 * 256); M.push([A, tx, ty]);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const X = A[0] * (x + 0.5) + A[1] * (y + 0.5) + tx - 0.5, Y = A[2] * (x + 0.5) + A[3] * (y + 0.5) + ty - 0.5, i = Math.floor(X), j = Math.floor(Y), p = X - i, q = Y - j; for (let h = 0; h < 32; h++) { const g = (a, b) => a < 0 || b < 0 || a > 47 || b > 47 ? 0 : f[h * 2304 + b * 48 + a]; o[h * 256 + y * 16 + x] = (g(i, j) * (1 - p) + g(i + 1, j) * p) * (1 - q) + (g(i, j + 1) * (1 - p) + g(i + 1, j + 1) * p) * q; } }
    ein[name] = new ort.Tensor('float32', o, [1, 32, 16, 16]);
  });
  const t = await G.teile.run(ein); [[t.o_lippe, 0, TL], [t.o_links, 1, TA], [t.o_iris_l, 1, 468], [t.o_rechts, 2, TB], [t.o_iris_r, 2, 473]].forEach(([d, mi, T]) => { const [A, tx, ty] = M[mi], e = d.data; for (let i = 0; i < e.length / 2; i++) { const x = e[2 * i] / 4, y = e[2 * i + 1] / 4, p = bild((A[0] * x + A[1] * y + tx) * 4, (A[2] * x + A[3] * y + ty) * 4), j = typeof T === 'number' ? T + i : T[i]; Q[2 * j] = p[0]; Q[2 * j + 1] = p[1]; } });
  return { fl, Q };
}
async function gesichter(px, W, H, m) {
  await gStart(); const L = treppe(px, W, H), F = []; let x0 = W, y0 = H, x1 = 0, y1 = 0; for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) if (m[y * W + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } if (x1 <= x0) return [];
  const drin = (x, y) => m[Math.max(0, Math.min(H - 1, Math.round(y))) * W + Math.max(0, Math.min(W - 1, Math.round(x)))]; F.push(...await finde(L, W / 2, H / 2, Math.max(W, H), 0.85)); const s0 = Math.max(x1 - x0, y1 - y0) * 1.1;
  for (const f of [1, 0.6, 0.36, 0.22]) { const s = s0 * f; if (s < 60) break; for (let cy = y0 + s * 0.4; cy < Math.max(y0 + s * 0.41, y1 - s * 0.3); cy += s * 0.45) for (let cx = x0 + s * 0.3; cx < Math.max(x0 + s * 0.31, x1 - s * 0.25); cx += s * 0.45) if (drin(cx, cy)) F.push(...await finde(L, cx, cy, s, 0.85)); }
  F.sort((a, b) => b.v - a.v); const o = []; for (const f of F) { if (f.w < 26 || !drin(f.x, f.y) || o.some(q => Math.hypot(q.x - f.x, q.y - f.y) < 0.6 * Math.max(q.w, f.w)) || o.length > 5) continue; o.push(f); }
  const aus = []; for (const f of o) { let rot = Math.atan2(f.p[1][1] - f.p[0][1], f.p[1][0] - f.p[0][0]), cx = f.x, cy = f.y, s = f.w * 1.5; if (Math.hypot(f.p[1][0] - f.p[0][0], f.p[1][1] - f.p[0][1]) < f.w * 0.12) rot = 0; let r = await punkte(L, cx, cy, s, rot);
    if (r.Q) { // zweiter Lauf mit genauerem Ausschnitt
      const Q = r.Q; rot = Math.atan2(Q[527] - Q[67], Q[526] - Q[66]); const c = Math.cos(rot), z = Math.sin(rot); let a = 1e9, b = -1e9, u = 1e9, v = -1e9; for (let i = 0; i < 468; i++) { const x = Q[2 * i] * c + Q[2 * i + 1] * z, y = -Q[2 * i] * z + Q[2 * i + 1] * c; a = Math.min(a, x); b = Math.max(b, x); u = Math.min(u, y); v = Math.max(v, y); } const mx = (a + b) / 2, my = (u + v) / 2, r2 = await punkte(L, mx * c - my * z, mx * z + my * c, Math.max(b - a, v - u) * 1.5, rot); if (r2.Q) r = r2; }
    aus.push({ v: f.v, w: f.w, p: f.p, rot, Q: r.Q || null }); }
  return aus;
}
self.onmessage = async e => {
  if (e.data.gesicht) { try { self.postMessage({ gesichter: await gesichter(e.data.px, e.data.W, e.data.H, e.data.m) }); } catch (err) { self.postMessage({ fehler: String(err && err.message || err) }); } return; }
  try {
    const z = NETZ[e.data.netz], N = z.n, s = await start(e.data.netz), d = e.data.px, x = new Float32Array(3 * N * N); let mx = z.mx; self.postMessage({ stand: 'rechnen' });
    if (!mx) { mx = 1; for (let i = 0; i < N * N; i++) mx = Math.max(mx, d[i * 4], d[i * 4 + 1], d[i * 4 + 2]); }
    for (let c = 0; c < 3; c++) for (let i = 0, o = c * N * N; i < N * N; i++) x[o + i] = (d[i * 4 + c] / mx - z.mittel[c]) / z.teiler[c];
    const o = await s.run({ [s.inputNames[0]]: new ort.Tensor('float32', x, [1, 3, N, N]) }, [s.outputNames[0]]), y = o[s.outputNames[0]].data; let a = 1e9, b = -1e9; for (let i = 0; i < N * N; i++) { if (y[i] < a) a = y[i]; if (y[i] > b) b = y[i]; }
    const m = new Float32Array(N * N); for (let i = 0; i < N * N; i++) m[i] = (y[i] - a) / (b - a || 1); self.postMessage({ maske: m, n: N, spitze: b }, [m.buffer]);
  } catch (err) { self.postMessage({ fehler: String(err && err.message || err) }); }
};
