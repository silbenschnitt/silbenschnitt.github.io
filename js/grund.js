/* Silbenschnitt – Hintergründe: Farbe, Verlauf und zehn dezente Muster.
   Alles wird in Einheiten der Fläche gezeichnet. Vorschau und Druckdatei sehen dadurch gleich aus, egal wie groß gedruckt wird. */
(function (root) {
  'use strict';
  var MUSTER = [['papier', 'Papier'], ['leinen', 'Leinen'], ['beton', 'Beton'], ['aquarell', 'Aquarell'], ['holz', 'Holz'], ['streifen', 'Streifen'], ['punkte', 'Punkte'], ['karo', 'Karo'], ['strahlen', 'Strahlen'], ['terrazzo', 'Terrazzo']];
  function rgb(h) { var n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; }
  function hex(c) { return '#' + c.map(function (v) { return ('0' + Math.max(0, Math.min(255, Math.round(v))).toString(16)).slice(-2); }).join(''); }
  function mix(a, b, q) { a = rgb(a); b = rgb(b); return hex(a.map(function (v, i) { return v + (b[i] - v) * q; })); }
  function hell(h) { var c = rgb(h); return (0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]) / 255; }
  /* Helligkeit und Kontrast wie bei Fotos */
  function stell(h, b, k) { if (!b && !k) return h; var kk = k >= 0 ? 1 + k / 100 * 1.8 : 1 + k / 100 * 0.92; return hex(rgb(h).map(function (v) { return (v - 128) * kk + 128 + b / 100 * 150; })); }
  function zweite(c, art) { return hell(c) > 0.5 ? mix(c, '#000000', art === 'verlauf' ? 0.3 : 0.32) : mix(c, '#ffffff', art === 'verlauf' ? 0.34 : 0.36); }
  function zufall(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  var kacheln = {};
  /* weiches oder feines Rauschen als Bild; Deckkraft trägt das Muster, die Farbe kommt später */
  function rauschen(art, farbe) {
    var k = art + farbe; if (kacheln[k]) return kacheln[k]; var n = art === 'fein' ? 512 : 48, c = document.createElement('canvas'); c.width = c.height = n; var x = c.getContext('2d'), I = x.createImageData(n, n), R = zufall(art === 'fein' ? 5 : 11), f = rgb(farbe), i;
    for (i = 0; i < n * n; i++) { var v = art === 'fein' ? Math.pow(R(), 3) : R(); I.data[i * 4] = f[0]; I.data[i * 4 + 1] = f[1]; I.data[i * 4 + 2] = f[2]; I.data[i * 4 + 3] = v * 255; } x.putImageData(I, 0, 0);
    if (art !== 'fein') { var d = document.createElement('canvas'); d.width = d.height = 512; var y = d.getContext('2d'); y.imageSmoothingQuality = 'high'; [[1, 0.55], [2.3, 0.3], [5, 0.2]].forEach(function (q) { y.globalAlpha = q[1]; for (var a = 0; a < q[0]; a++) for (var b = 0; b < q[0]; b++) y.drawImage(c, 0, 0, 12, 12, a * 512 / q[0], b * 512 / q[0], 512 / q[0] + 1, 512 / q[0] + 1); }); c = d; }
    return (kacheln[k] = c);
  }
  function muster(x, id, X, Y, w, h, c1, c2) {
    var u = Math.min(w, h) / 100, R = zufall(23), i, j; x.fillStyle = x.strokeStyle = c2; x.lineCap = 'butt';
    if (id === 'papier') { var t = rauschen('fein', c2), g = 58 * u; x.globalAlpha = 0.85; x.imageSmoothingQuality = 'high'; for (i = 0; i * g < w; i++) for (j = 0; j * g < h; j++) x.drawImage(t, X + i * g, Y + j * g, g + 0.5, g + 0.5); }
    else if (id === 'leinen') { for (i = 0; i * 0.9 * u < w; i++) { x.globalAlpha = 0.2 + R() * 0.5; x.fillRect(X + i * 0.9 * u, Y, (0.25 + R() * 0.3) * u, h); } for (i = 0; i * 0.9 * u < h; i++) { x.globalAlpha = 0.2 + R() * 0.5; x.fillRect(X, Y + i * 0.9 * u, w, (0.25 + R() * 0.3) * u); } }
    else if (id === 'beton') { x.globalAlpha = 1; x.imageSmoothingQuality = 'high'; var s = Math.max(w, h); x.drawImage(rauschen('weich', c2), X, Y, s, s); for (i = 0; i < 150; i++) { x.globalAlpha = 0.12 + R() * 0.3; x.beginPath(); x.arc(X + R() * w, Y + R() * h, (0.1 + R() * 0.32) * u, 0, 7); x.fill(); } }
    else if (id === 'aquarell') { for (i = 0; i < 16; i++) { var cx = X + R() * w, cy = Y + R() * h, r = (22 + R() * 34) * u, f = x.createRadialGradient(cx, cy, r * 0.1, cx, cy, r), c = rgb(i % 3 ? c2 : mix(c1, c2, 0.5)); f.addColorStop(0, 'rgba(' + c + ',.46)'); f.addColorStop(0.72, 'rgba(' + c + ',.34)'); f.addColorStop(0.86, 'rgba(' + c + ',.44)'); f.addColorStop(1, 'rgba(' + c + ',0)'); x.globalAlpha = 1; x.fillStyle = f; x.beginPath(); for (var a = 0; a < 40; a++) { var z = a / 40 * 6.2832, q = r * (0.86 + 0.14 * Math.sin(z * 3 + i) * Math.sin(z * 5 + i * 2)); x.lineTo(cx + Math.cos(z) * q, cy + Math.sin(z) * q); } x.fill(); } }
    else if (id === 'holz') { var b = 19 * u, n = Math.ceil(w / b); for (i = 0; i < n; i++) { x.globalAlpha = 0.1 + R() * 0.3; x.fillRect(X + i * b, Y, b, h); x.globalAlpha = 0.9; x.fillRect(X + i * b, Y, 0.35 * u, h); for (j = 0; j < 9; j++) { var lx = X + i * b + (1.5 + R() * 16) * u, am = (0.3 + R() * 1.1) * u, ph = R() * 6; x.globalAlpha = 0.25 + R() * 0.3; x.lineWidth = (0.08 + R() * 0.2) * u; x.beginPath(); for (var y = 0; y <= h + 3 * u; y += 3 * u) x.lineTo(lx + Math.sin(y / u / 17 + ph) * am, Y + y); x.stroke(); } } }
    else if (id === 'streifen') { x.globalAlpha = 0.6; for (i = 0; i * 9 * u < w; i++) x.fillRect(X + i * 9 * u, Y, 4.5 * u, h); }
    else if (id === 'punkte') { x.globalAlpha = 0.95; for (j = 0; j * 5 * u < h + 5 * u; j++) for (i = 0; i * 10 * u < w + 10 * u; i++) { x.beginPath(); x.arc(X + (i * 10 + (j % 2) * 5) * u, Y + j * 5 * u, 1.05 * u, 0, 7); x.fill(); } }
    else if (id === 'karo') { x.globalAlpha = 0.85; for (i = 0; i * 6 * u < w; i++) x.fillRect(X + i * 6 * u, Y, 0.28 * u, h); for (i = 0; i * 6 * u < h; i++) x.fillRect(X, Y + i * 6 * u, w, 0.28 * u); }
    else if (id === 'strahlen') { x.globalAlpha = 0.62; var L = Math.hypot(w, h); for (i = 0; i < 18; i++) { var v = i / 18 * 6.2832; x.beginPath(); x.moveTo(X + w / 2, Y + h / 2); x.lineTo(X + w / 2 + Math.cos(v) * L, Y + h / 2 + Math.sin(v) * L); x.lineTo(X + w / 2 + Math.cos(v + 0.1745) * L, Y + h / 2 + Math.sin(v + 0.1745) * L); x.fill(); } }
    else if (id === 'terrazzo') { var F = [c2, mix(c1, c2, 0.5), mix(c2, '#c9a27a', 0.45), mix(c2, '#8ea6a0', 0.45)]; for (i = 0; i < 230; i++) { var px = X + R() * w, py = Y + R() * h, k = (0.7 + R() * R() * 3.4) * u, o = R() * 6, m = 4 + (R() * 3 | 0); x.globalAlpha = 0.8; x.fillStyle = F[(R() * 4) | 0]; x.beginPath(); for (var e = 0; e < m; e++) { var rr = k * (0.6 + R() * 0.6), an = o + e / m * 6.2832; x.lineTo(px + Math.cos(an) * rr, py + Math.sin(an) * rr); } x.fill(); } }
    x.globalAlpha = 1;
  }
  function rgba(c, a) { return 'rgba(' + rgb(c).join() + ',' + a + ')'; }
  /* Farben des Musters: Erst wird die Grundfarbe aufgehellt oder abgedunkelt, dann entsteht daraus die Musterfarbe. So bleibt das Muster bei jeder Helligkeit sichtbar. Kontrast regelt seine Stärke. */
  function paar(o) {
    var b = o.b || 0, k = o.k || 0; if (o.art !== 'muster') return [stell(o.c1, b, k), o.c2 === 'transparent' ? 'transparent' : stell(o.c2 || zweite(o.c1, o.art), b, k)];
    var c1 = stell(o.c1, b, 0), c2 = o.c2 ? stell(o.c2, b, 0) : zweite(c1, 'muster'); if (abstand(c1, c2) < 26) c2 = zweite(c1, 'muster'); if (k < 0) c2 = mix(c1, c2, 1 + k / 135); else if (k > 0) c2 = mix(c2, hell(c1) > hell(c2) ? '#000000' : '#ffffff', k / 125); return [c1, c2];
  }
  function abstand(a, b) { a = rgb(a); b = rgb(b); return Math.sqrt(0.3 * Math.pow(a[0] - b[0], 2) + 0.59 * Math.pow(a[1] - b[1], 2) + 0.11 * Math.pow(a[2] - b[2], 2)); }
  /* o: art farbe|verlauf|muster, c1, c2, t1 (erste Farbe durchsichtig), winkel, muster, b, k */
  function male(x, o, X, Y, w, h) {
    var P = paar(o), c1 = P[0], c2 = P[1]; x.fillStyle = c1;
    if (o.art === 'verlauf') { var a = (o.winkel || 0) * Math.PI / 180, r = (Math.abs(Math.sin(a)) * w + Math.abs(Math.cos(a)) * h) / 2, cx = X + w / 2, cy = Y + h / 2, g = x.createLinearGradient(cx - Math.sin(a) * r, cy - Math.cos(a) * r, cx + Math.sin(a) * r, cy + Math.cos(a) * r); g.addColorStop(0, o.t1 ? rgba(c2 === 'transparent' ? c1 : c2, 0) : c1); g.addColorStop(1, c2 === 'transparent' ? rgba(c1, 0) : c2); x.fillStyle = g; }
    if (!o.t1 || o.art === 'verlauf') x.fillRect(X, Y, w, h); if (o.art === 'muster') muster(x, o.muster, X, Y, w, h, c1, c2);
  }
  root.Grund = { muster: MUSTER, male: male, paar: paar, stell: stell, zweite: zweite, mix: mix };
})(window);
