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
self.onmessage = async e => {
  try {
    const z = NETZ[e.data.netz], N = z.n, s = await start(e.data.netz), d = e.data.px, x = new Float32Array(3 * N * N); let mx = z.mx; self.postMessage({ stand: 'rechnen' });
    if (!mx) { mx = 1; for (let i = 0; i < N * N; i++) mx = Math.max(mx, d[i * 4], d[i * 4 + 1], d[i * 4 + 2]); }
    for (let c = 0; c < 3; c++) for (let i = 0, o = c * N * N; i < N * N; i++) x[o + i] = (d[i * 4 + c] / mx - z.mittel[c]) / z.teiler[c];
    const o = await s.run({ [s.inputNames[0]]: new ort.Tensor('float32', x, [1, 3, N, N]) }, [s.outputNames[0]]), y = o[s.outputNames[0]].data; let a = 1e9, b = -1e9; for (let i = 0; i < N * N; i++) { if (y[i] < a) a = y[i]; if (y[i] > b) b = y[i]; }
    const m = new Float32Array(N * N); for (let i = 0; i < N * N; i++) m[i] = (y[i] - a) / (b - a || 1); self.postMessage({ maske: m, n: N, spitze: b }, [m.buffer]);
  } catch (err) { self.postMessage({ fehler: String(err && err.message || err) }); }
};
