/* Silbenschnitt – Freisteller (Web Worker). Das Netz U²-Netp läuft vollständig im Browser, das Foto verlässt das Gerät nicht. */
import * as ort from './vendor/ort.wasm.bundle.min.mjs';
let session = null;
async function laden(url) {
  const r = await fetch(url); if (!r.ok) throw new Error('Datei fehlt: ' + url); const b = new Uint8Array(await r.arrayBuffer());
  if (b[0] !== 0x1f || b[1] !== 0x8b) return b; // schon entpackt
  return new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
}
async function start() {
  if (session) return session; self.postMessage({ stand: 'laden' });
  const [w, m] = await Promise.all([laden(new URL('../ki/laufzeit.bin', import.meta.url)), laden(new URL('../ki/modell.bin', import.meta.url))]);
  ort.env.wasm.numThreads = 1; ort.env.wasm.proxy = false; ort.env.wasm.wasmBinary = w.buffer; ort.env.logLevel = 'error';
  return (session = await ort.InferenceSession.create(m, { executionProviders: ['wasm'], graphOptimizationLevel: 'all' }));
}
self.onmessage = async e => {
  try {
    const s = await start(), N = 320, d = e.data.px, x = new Float32Array(3 * N * N); let mx = 1; self.postMessage({ stand: 'rechnen' });
    for (let i = 0; i < N * N; i++) mx = Math.max(mx, d[i * 4], d[i * 4 + 1], d[i * 4 + 2]);
    for (let i = 0; i < N * N; i++) { x[i] = (d[i * 4] / mx - 0.485) / 0.229; x[i + N * N] = (d[i * 4 + 1] / mx - 0.456) / 0.224; x[i + 2 * N * N] = (d[i * 4 + 2] / mx - 0.406) / 0.225; }
    const o = await s.run({ [s.inputNames[0]]: new ort.Tensor('float32', x, [1, 3, N, N]) }), y = o[s.outputNames[0]].data; let a = 1e9, b = -1e9; for (let i = 0; i < N * N; i++) { if (y[i] < a) a = y[i]; if (y[i] > b) b = y[i]; }
    const m = new Float32Array(N * N); for (let i = 0; i < N * N; i++) m[i] = (y[i] - a) / (b - a || 1); self.postMessage({ maske: m }, [m.buffer]);
  } catch (err) { self.postMessage({ fehler: String(err && err.message || err) }); }
};
