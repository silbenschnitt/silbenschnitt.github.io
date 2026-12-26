/* NameYourFrame – PNG in beliebiger Größe schreiben (streifenweise, mit dpi-Angabe) */
(function (root) {
  'use strict';
  var T = new Uint32Array(256); for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; T[n] = c >>> 0; }
  function crc(a, b) { var c = 0xFFFFFFFF, i; for (i = 0; i < a.length; i++) c = T[(c ^ a[i]) & 255] ^ (c >>> 8); for (i = 0; i < b.length; i++) c = T[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  function chunk(type, data) { var h = new Uint8Array(8), v = new DataView(h.buffer), t = new Uint8Array(4), e = new Uint8Array(4); v.setUint32(0, data.length); for (var i = 0; i < 4; i++) h[4 + i] = t[i] = type.charCodeAt(i); new DataView(e.buffer).setUint32(0, crc(t, data)); return [h, data, e]; }
  function zipper(push) {
    if (typeof CompressionStream !== 'undefined') {
      var cs = new CompressionStream('deflate'), w = cs.writable.getWriter(), r = cs.readable.getReader();
      var done = (function read() { return r.read().then(function (q) { if (q.done) return; push(q.value); return read(); }); })();
      return { write: function (b) { return w.write(b); }, end: function () { return w.close().then(function () { return done; }); } };
    }
    var z = new root.fflate.Zlib({ level: 6 }, function (d) { if (d.length) push(d); });
    return { write: function (b) { z.push(b); return Promise.resolve(); }, end: function () { z.push(new Uint8Array(0), true); return Promise.resolve(); } };
  }
  /* paint(ctx, y0, h): zeichnet den Streifen y0..y0+h; ctx ist bereits verschoben */
  function png(W, H, dpi, opaque, paint, progress) {
    var parts = [new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10])], ih = new Uint8Array(13), v = new DataView(ih.buffer), ph = new Uint8Array(9), pv = new DataView(ph.buffer), ch = opaque ? 3 : 4;
    v.setUint32(0, W); v.setUint32(4, H); ih[8] = 8; ih[9] = opaque ? 2 : 6; var ppm = Math.round(dpi / 0.0254); pv.setUint32(0, ppm); pv.setUint32(4, ppm); ph[8] = 1;
    function add(t, d) { Array.prototype.push.apply(parts, chunk(t, d)); }
    add('IHDR', ih); add('sRGB', new Uint8Array([0])); add('pHYs', ph);
    var z = zipper(function (d) { add('IDAT', d); }), bh = Math.max(16, Math.min(512, Math.floor(6e6 / W))), c = document.createElement('canvas'); c.width = W; c.height = Math.min(bh, H); var x = c.getContext('2d', { willReadFrequently: true }), prev = new Uint8Array(W * ch), y = 0;
    function step() {
      if (y >= H) return z.end().then(function () { add('IEND', new Uint8Array(0)); c.width = c.height = 1; return new Blob(parts, { type: 'image/png' }); });
      var h = Math.min(bh, H - y); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, c.height); paint(x, y, h);
      var d = x.getImageData(0, 0, W, h).data, L = W * ch, o = new Uint8Array((L + 1) * h), p = 0, i, s, r, cur;
      for (r = 0; r < h; r++) { cur = new Uint8Array(L); s = r * W * 4; if (opaque) for (i = 0; i < W; i++) { cur[i * 3] = d[s + i * 4]; cur[i * 3 + 1] = d[s + i * 4 + 1]; cur[i * 3 + 2] = d[s + i * 4 + 2]; } else cur.set(d.subarray(s, s + L)); o[p++] = 2; for (i = 0; i < L; i++) o[p++] = cur[i] - prev[i]; prev = cur; }
      y += h; if (progress) progress(y / H);
      return z.write(o).then(function () { return new Promise(function (r) { setTimeout(r, 0); }); }).then(step);
    }
    return Promise.resolve().then(step);
  }
  function save(blob, name) { var a = document.createElement('a'), u = URL.createObjectURL(blob); a.href = u; a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); URL.revokeObjectURL(u); }, 4000); }
  root.Export = { png: png, save: save };
})(window);
