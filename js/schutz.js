/* NameYourFrame – Schutz und Kennzeichnung: verwaschene Stelle in jeder Vorschau, KI-Zeichen in Szenen, Hinweise in Bilddateien */
(function (root) {
  'use strict';
  var WORT = 'NameYourFrame', FONT = "Dela,'Archivo Black',Arial Black,sans-serif";
  function mk(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }
  /* Kopierschutz der Vorschau: Unten rechts im Motiv ist die Füllung verwaschen, als wäre Wasser darübergelaufen. Die Kontur bleibt ganz.
     Der Bereich entsteht aus wenigen Bildpunkten. Was dort stand, enthält die Vorschau nicht mehr, ein Programm kann es also nicht scharf rechnen, nur erfinden.
     Lage und Form hängen am Motiv und ändern sich nicht. Mehrere Bildschirmfotos zeigen deshalb nichts Neues. K = Raster der Form (siehe kaesten in app.js). */
  var TEIL = 0.27; // Anteil der Form, der verwaschen ist
  function bereich(K) {
    if (K.r) return K.r; var P = [], i, j, c = mk(K.W, K.H), x = c.getContext('2d'), d = x.createImageData(K.W, K.H); function wert(i, j) { return 0.62 * i / K.W + 0.78 * j / K.H + 0.022 * Math.sin(i / K.W * 13 + 1) + 0.018 * Math.sin(j / K.H * 17); }
    for (j = 0; j < K.H; j++) for (i = 0; i < K.W; i++) if (K.a[j * K.W + i]) P.push(wert(i, j)); P.sort(function (a, b) { return a - b; }); var t = P.length ? P[Math.floor(P.length * (1 - TEIL))] : 9;
    for (j = 0; j < K.H; j++) for (i = 0; i < K.W; i++) { var q = Math.max(0, Math.min(1, (wert(i, j) - t + 0.03) / 0.06)); d.data[(j * K.W + i) * 4 + 3] = 255 * q * q * (3 - 2 * q); } x.putImageData(d, 0, 0); return (K.r = c);
  }
  /* nur die verwaschene Stelle, passend zu dem Motiv auf der Leinwand c */
  function fleck(c, X, Y, w, h, F, K) {
    var W = c.width, H = c.height, M = Math.max(w, h), g = M / 26, e = mk(Math.max(2, w / g + 2), Math.max(2, h / g + 2)), y = e.getContext('2d'), z = mk(W, H), x = z.getContext('2d'), grund = /^#[0-9a-f]{6}$/i.test((F || [])[0] || '') ? F[0] : '#17161b', i, n = 90;
    y.fillStyle = grund; y.fillRect(0, 0, e.width, e.height); y.imageSmoothingQuality = 'high'; var m = mk(w / 6, h / 6), v = m.getContext('2d'); v.imageSmoothingQuality = 'high'; v.drawImage(c, X, Y, w, h, 0, 0, m.width, m.height); y.drawImage(m, 0, 0, m.width, m.height, 0, 0, w / g, h / g);
    x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; var t = mk(w, h), u = t.getContext('2d'); u.imageSmoothingQuality = 'high'; u.drawImage(e, 0, 0, w / g, h / g, 0, 0, t.width, t.height);
    /* Wellen: Zeilen gegeneinander verschieben */
    for (i = 0; i < n; i++) { var a = i / n, s = Math.sin(a * 46) * M * 0.011 + Math.sin(a * 19 + 2) * M * 0.014; x.drawImage(t, 0, a * t.height, t.width, t.height / n + 1, X + s, Y + a * h, w, h / n + 1); }
    /* helle Schlieren wie auf nassem Papier */
    x.globalAlpha = 0.16; x.strokeStyle = '#ffffff'; x.lineWidth = M * 0.007; x.lineCap = 'round'; for (i = 0; i < 16; i++) { var b = Y + h * (i + 0.5) / 16; x.beginPath(); for (var k = 0; k <= 40; k++) { var px = X + w * k / 40, py = b + Math.sin(k * 0.55 + i * 1.7) * M * 0.012; k ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); } x.globalAlpha = 1;
    x.globalCompositeOperation = 'destination-in'; x.imageSmoothingQuality = 'high'; x.drawImage(bereich(K), X, Y, w, h); x.drawImage(c, 0, 0); return z;
  }
  function auf(c, X, Y, w, h, F, K) { if (!K) return c; var z = fleck(c, X, Y, w, h, F, K), x = c.getContext('2d'); x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-atop'; x.drawImage(z, 0, 0); x.restore(); return c; }
  /* KI-Zeichen fest ins Bild setzen, unten in der Mitte: So bleibt es auch, wenn jemand die Seiten abschneidet */
  function ki(c, text) {
    var x = c.getContext('2d'), k = Math.max(c.width, c.height) / 1000, h = 34 * k, r = 16 * k, EN = document.documentElement.lang === 'en', K = EN ? 'AI' : 'KI', t = text === undefined ? (EN ? 'Scene made with AI' : 'Szene mit KI erzeugt') : text; x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.textBaseline = 'middle';
    x.font = '700 ' + 17 * k + 'px Figtree,Arial,sans-serif'; var b = t ? x.measureText(t).width + 22 * k : 0; x.font = '400 ' + 17 * k + 'px ' + FONT; var a = x.measureText(K).width + 20 * k, X = Math.round((c.width - a - b) / 2), Y = c.height - r - h;
    x.fillStyle = '#ffcf1a'; x.fillRect(X, Y, a, h); x.fillStyle = '#1b1a1f'; x.fillText(K, X + 10 * k, Y + h * 0.53); if (t) { x.fillRect(X + a, Y, b, h); x.fillStyle = '#ffcf1a'; x.font = '700 ' + 17 * k + 'px Figtree,Arial,sans-serif'; x.fillText(t, X + a + 11 * k, Y + h * 0.53); } x.restore(); return c;
  }
  /* Maschinenlesbarer Hinweis (XMP mit IPTC DigitalSourceType) in eine JPG-Datei */
  function xmp() {
    return '<?xpacket begin="\ufeff" id="W5M0MpCehiHzreSzNTczkc9d"?><x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"><rdf:Description rdf:about="" xmlns:Iptc4xmpExt="http://iptc.org/std/Iptc4xmpExt/2008-02-29/" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:xmp="http://ns.adobe.com/xap/1.0/" xmlns:xmpRights="http://ns.adobe.com/xap/1.0/rights/" Iptc4xmpExt:DigitalSourceType="http://cv.iptc.org/newscodes/digitalsourcetype/compositeWithTrainedAlgorithmicMedia" xmp:CreatorTool="NameYourFrame" xmpRights:WebStatement="https://silbenschnitt.github.io/#nutzungsbedingungen"><dc:description><rdf:Alt><rdf:li xml:lang="de">Raum und Person mit KI erzeugt. AI-generated scene.</rdf:li></rdf:Alt></dc:description></rdf:Description></rdf:RDF></x:xmpmeta><?xpacket end="w"?>';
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
  root.Schutz = { fleck: fleck, auf: auf, ki: ki, jpg: jpg, mk: mk };
})(window);
