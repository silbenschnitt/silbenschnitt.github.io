/* Silbenschnitt – Schutz und Kennzeichnung: Wasserzeichen in jeder Vorschau, KI-Zeichen in Szenen, Hinweise in Bilddateien */
(function (root) {
  'use strict';
  var WORT = 'Silbenschnitt', FONT = "Dela,'Archivo Black',Arial Black,sans-serif";
  function mk(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }
  /* Das Wasserzeichen sieht aus wie aufgeklebtes Band und ist damit auf den ersten Blick kein Teil des Motivs. Form und Namen bleiben unverändert.
     Es ist völlig deckend: Was darunter liegt, steht in der Vorschau nirgends mehr, auch nicht abgeschwächt. Ein Programm kann es also nicht freilegen, nur etwas dazu erfinden.
     Die Bänder laufen in Wellen mit wechselndem Abstand. Bleibt ein größerer Name frei, bekommt er eine eigene Marke auf einen seiner Buchstaben.
     Lage und Form hängen am Motiv und ändern sich nicht. Mehrere Bildschirmfotos zeigen deshalb nichts Neues. */
  function zufall(s) { return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  function decke(x, X, Y, w, h, F, N) {
    var M = Math.max(w, h), EN = document.documentElement.lang === 'en', f0 = parseInt(String((F || [])[0] || '#17161b').slice(1), 16) || 0, gelb = (f0 >> 16) > 190 && (f0 >> 8 & 255) > 150 && (f0 & 255) < 130, BAND = gelb ? '#1b1a1f' : '#ffcf1a', INK = gelb ? '#ffcf1a' : '#1b1a1f', K = N && N.maske, saat = Math.round(w / M * 9973 + h / M * 7919) + (N || []).length * 31; (N || []).slice(0, 12).forEach(function (n) { saat = (saat * 33 + Math.round(n[0] * 997) + Math.round(n[1] * 991)) >>> 0; });
    var z = zufall(saat || 1), a = -0.42 - z() * 0.1, D = Math.hypot(w, h) / 2 + M * 0.05, b = M * 0.05, B = [], op = x.globalCompositeOperation, sa = Math.sin(a), ca = Math.cos(a), y, u, i, ms_ = 1;
    for (y = -D + z() * M * 0.12; y < D; y += M * (0.165 + z() * 0.045)) B.push({ y: y, h: b * (0.92 + z() * 0.2), p: z() * 6.3, q: z() * 6.3, k: 6.2 + z() * 2.4, o: z() });
    function welle(q, u) { return q.y + Math.sin(u / M * q.k + q.p) * M * 0.016 + Math.sin(u / M * q.k * 2.3 + q.q) * M * 0.006; }
    x.save(); x.translate(X + w / 2, Y + h / 2); x.rotate(a); x.lineJoin = 'round'; x.textBaseline = 'middle'; x.textAlign = 'center';
    /* Jedes Band reicht ein Stück über die Form hinaus und endet wie abgerissen. So bleibt die Kontur als Linie erkennbar. */
    function drin(u, v) { if (!K) return true; var px = u * ca - v * sa, py = u * sa + v * ca, i = Math.floor((px / w + 0.5) * K.W), j = Math.floor((py / h + 0.5) * K.H); return i >= 0 && j >= 0 && i < K.W && j < K.H && !!K.a[j * K.W + i]; }
    B.forEach(function (q) {
      var l = 1e9, r = -1e9, s = M * 0.012; for (u = -D; u <= D; u += s) for (i = -1; i < 2; i++) if (drin(u, welle(q, u) + i * q.h * 0.45)) { l = Math.min(l, u); r = Math.max(r, u); } if (r < l) { q.h = 0; return; } l -= M * (0.028 + z() * 0.022); r += M * (0.028 + z() * 0.022); q.l = l; q.r = r;
      var p = new Path2D(), k, zack = 6, t = q.h / zack; p.moveTo(l, welle(q, l) - q.h / 2); for (u = l + s; u < r; u += s) p.lineTo(u, welle(q, u) - q.h / 2); for (k = 0; k <= zack; k++) p.lineTo(r + (k % 2 ? t * 0.55 : 0), welle(q, r) - q.h / 2 + k * t); for (u = r - s; u > l; u -= s) p.lineTo(u, welle(q, u) + q.h / 2); for (k = zack; k >= 0; k--) p.lineTo(l - (k % 2 ? t * 0.55 : 0), welle(q, l) - q.h / 2 + k * t); p.closePath();
      x.save(); x.shadowColor = 'rgba(27,26,31,.45)'; x.shadowBlur = M * 0.008 * ms_; x.shadowOffsetY = M * 0.003 * ms_; x.fillStyle = BAND; x.fill(p); x.restore(); x.lineWidth = Math.max(0.6, M * 0.0016); x.strokeStyle = INK; x.stroke(p);
      var T = [[WORT, '400 ' + q.h * 0.6 + 'px ' + FONT, 1], [EN ? 'PREVIEW' : 'VORSCHAU', '700 ' + q.h * 0.42 + 'px Figtree,Arial,sans-serif', 1.12]], ab = q.h * 0.62; u = l - q.o * M * 0.35; x.fillStyle = INK; x.save(); x.clip(p); for (i = 0; u < r; i++) { var a1 = T[i % 2]; x.font = a1[1]; for (var c = 0; c < a1[0].length; c++) { var g = x.measureText(a1[0][c]).width * a1[2], m = u + g / 2; if (m > l - g && m < r + g) { x.save(); x.translate(m, welle(q, m) + q.h * 0.04); x.rotate(Math.atan((welle(q, m + 2) - welle(q, m - 2)) / 4)); x.fillText(a1[0][c], 0, 0); x.restore(); } u += g; } u += ab; } x.restore();
    });
    /* Marken auf größere Namen, die kein Band trifft */
    (N || []).forEach(function (n) {
      var cx = (n[0] + n[2] / 2 - 0.5) * w, cy = (n[1] + n[3] / 2 - 0.5) * h, lang = Math.max(n[2] * w, n[3] * h), hoch = Math.min(n[2] * w, n[3] * h); if (hoch < M * 0.042 || lang < M * 0.1) return; var quer = n[2] * w >= n[3] * h, frei = true;
      for (i = -4; i <= 4 && frei; i++) { var px = cx + (quer ? i / 9 * n[2] * w : 0), py = cy + (quer ? 0 : i / 9 * n[3] * h), v = px * ca + py * sa, r = -px * sa + py * ca; B.forEach(function (q) { if (q.h && v > q.l && v < q.r && Math.abs(welle(q, v) - r) < q.h * 0.5 + hoch * 0.12) frei = false; }); } if (!frei) return;
      var s = (z() - 0.5) * 0.5, mx = cx + (quer ? s * n[2] * w : 0), my = cy + (quer ? 0 : s * n[3] * h), R = Math.min(hoch * 0.52, M * 0.05); x.save(); x.rotate(-a); x.translate(mx, my); x.rotate(-0.25 + z() * 0.5); x.beginPath(); for (i = 0; i < 24; i++) { var k = i * Math.PI / 12, e = R * (i % 2 ? 0.9 : 1.04); x[i ? 'lineTo' : 'moveTo'](Math.cos(k) * e, Math.sin(k) * e); } x.closePath(); x.fillStyle = BAND; x.fill(); x.lineWidth = Math.max(0.6, M * 0.0016); x.strokeStyle = INK; x.stroke(); x.fillStyle = INK; x.font = '400 ' + R * 1.05 + 'px ' + FONT; x.fillText('S', 0, R * 0.05); x.restore();
    });
    x.restore(); x.globalCompositeOperation = op;
  }
  function auf(c, X, Y, w, h, F, N) { var x = c.getContext('2d'); x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; decke(x, X, Y, w, h, F, N); x.restore(); return c; }
  /* KI-Zeichen fest ins Bild setzen, unten in der Mitte: So bleibt es auch, wenn jemand die Seiten abschneidet */
  function ki(c, text) {
    var x = c.getContext('2d'), k = Math.max(c.width, c.height) / 1000, h = 34 * k, r = 16 * k, EN = document.documentElement.lang === 'en', K = EN ? 'AI' : 'KI', t = text === undefined ? (EN ? 'Scene made with AI' : 'Szene mit KI erzeugt') : text; x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.textBaseline = 'middle';
    x.font = '700 ' + 17 * k + 'px Figtree,Arial,sans-serif'; var b = t ? x.measureText(t).width + 22 * k : 0; x.font = '400 ' + 17 * k + 'px ' + FONT; var a = x.measureText(K).width + 20 * k, X = Math.round((c.width - a - b) / 2), Y = c.height - r - h;
    x.fillStyle = '#ffcf1a'; x.fillRect(X, Y, a, h); x.fillStyle = '#1b1a1f'; x.fillText(K, X + 10 * k, Y + h * 0.53); if (t) { x.fillRect(X + a, Y, b, h); x.fillStyle = '#ffcf1a'; x.font = '700 ' + 17 * k + 'px Figtree,Arial,sans-serif'; x.fillText(t, X + a + 11 * k, Y + h * 0.53); } x.restore(); return c;
  }
  /* Maschinenlesbarer Hinweis (XMP mit IPTC DigitalSourceType) in eine JPG-Datei */
  function xmp() {
    return '<?xpacket begin="\ufeff" id="W5M0MpCehiHzreSzNTczkc9d"?><x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"><rdf:Description rdf:about="" xmlns:Iptc4xmpExt="http://iptc.org/std/Iptc4xmpExt/2008-02-29/" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:xmp="http://ns.adobe.com/xap/1.0/" xmlns:xmpRights="http://ns.adobe.com/xap/1.0/rights/" Iptc4xmpExt:DigitalSourceType="http://cv.iptc.org/newscodes/digitalsourcetype/compositeWithTrainedAlgorithmicMedia" xmp:CreatorTool="Silbenschnitt" xmpRights:WebStatement="https://silbenschnitt.github.io/#nutzungsbedingungen"><dc:description><rdf:Alt><rdf:li xml:lang="de">Raum und Person mit KI erzeugt. AI-generated scene.</rdf:li></rdf:Alt></dc:description></rdf:Description></rdf:RDF></x:xmpmeta><?xpacket end="w"?>';
  }
  function jpg(blob) {
    return blob.arrayBuffer().then(function (b) { var d = new Uint8Array(b); if (d[0] !== 255 || d[1] !== 216) return blob; var t = new TextEncoder().encode('http://ns.adobe.com/xap/1.0/\0' + xmp()), n = t.length + 2, k = new Uint8Array([255, 225, n >> 8, n & 255]), i = d[2] === 255 && d[3] === 224 ? 4 + d[4] * 256 + d[5] : 2; return new Blob([d.subarray(0, i), k, t, d.subarray(i)], { type: 'image/jpeg' }); });
  }
  /* Bilder nicht per Rechtsklick oder Ziehen mitnehmen, Vorschau nicht mitdrucken (dazu @media print) */
  var ZONE = '.buehne,.bandspur,.bilderfolge,.variantenwahl,.filmbild,.karte';
  ['contextmenu', 'dragstart'].forEach(function (n) { document.addEventListener(n, function (e) { if (e.target.closest && e.target.closest(ZONE) && !/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) e.preventDefault(); }); });
  /* Vorschau verdecken, solange jemand ein Bildschirmfoto aufzieht, druckt, speichert oder in ein anderes Fenster wechselt */
  var zuT; function verdeckt(an, ms) { clearTimeout(zuT); document.documentElement.classList.toggle('verdeckt', an); if (an && ms) zuT = setTimeout(function () { if (document.hasFocus()) verdeckt(false); }, ms); }
  window.addEventListener('blur', function () { verdeckt(true); }); window.addEventListener('focus', function () { verdeckt(false); }); document.addEventListener('visibilitychange', function () { verdeckt(document.hidden || !document.hasFocus()); });
  document.addEventListener('pointerdown', function () { if (document.documentElement.classList.contains('verdeckt')) verdeckt(false); }, true);
  document.addEventListener('keydown', function (e) { var k = (e.key || '').toLowerCase(); if (k === 'printscreen' || (e.metaKey && e.shiftKey) || ((e.ctrlKey || e.metaKey) && (k === 'p' || k === 's')) || (e.ctrlKey && e.shiftKey && k === 's')) { verdeckt(true, 2500); if (k === 's' && !e.shiftKey && (e.ctrlKey || e.metaKey)) e.preventDefault(); } }, true);
  document.addEventListener('keyup', function (e) { if (e.key === 'PrintScreen') verdeckt(true, 2500); }, true); window.addEventListener('beforeprint', function () { verdeckt(true, 2500); });
  root.Schutz = { decke: decke, auf: auf, ki: ki, jpg: jpg, mk: mk };
})(window);
