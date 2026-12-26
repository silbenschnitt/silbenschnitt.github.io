/* Silbenschnitt – Schutz und Kennzeichnung: Wasserzeichen in jeder Vorschau, KI-Zeichen in Szenen, Hinweise in Bilddateien */
(function (root) {
  'use strict';
  var WORT = 'Silbenschnitt', FONT = "Dela,'Archivo Black',Arial Black,sans-serif";
  function mk(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }
  /* Das Wasserzeichen ist deckend und nimmt nur Farben, die im Motiv selbst vorkommen: Darunter liegt keine Information mehr, und nach Farbe
     lässt es sich nicht trennen. Es sitzt immer an derselben Stelle des Motivs. Mehrere Bildschirmfotos zeigen deshalb nichts Neues.
     Gezeichnet wird in Einheiten des Motivs, beim Zoomen wandert alles mit. */
  function palette(F) { var l = []; (F || []).forEach(function (f) { if (/^#[0-9a-f]{6}$/i.test(f || '') && l.indexOf(f.toLowerCase()) < 0) l.push(f.toLowerCase()); }); if (l.length < 2) l = ['#17161b', '#ffffff']; return l; }
  function hell(f) { var n = parseInt(f.slice(1), 16); return (0.3 * (n >> 16) + 0.59 * (n >> 8 & 255) + 0.11 * (n & 255)) / 255; }
  function gegen(f, l) { return l.reduce(function (a, b) { return Math.abs(hell(b) - hell(f)) > Math.abs(hell(a) - hell(f)) ? b : a; }, l[0]); }
  function decke(x, X, Y, w, h, F) {
    var M = Math.max(w, h), l = palette(F), g = M * 0.044, a = -0.46, zeile = M * 0.138, D = Math.hypot(w, h) / 2 + g, i, y, u, n = 0, z = 0, op = x.globalCompositeOperation;
    x.save(); x.translate(X + w / 2, Y + h / 2); x.rotate(a); x.textBaseline = 'middle'; x.textAlign = 'left'; x.lineJoin = 'round'; x.lineCap = 'butt';
    // Wellen quer über alles, abwechselnd in den Farben des Motivs
    for (i = 0; i < 30; i++) { y = -D + 2 * D * i / 30; x.beginPath(); for (u = -D; u <= D; u += M * 0.02) { var v = y + Math.sin(u / M * 21 + i * 0.9) * M * 0.017 + Math.sin(u / M * 47 + i) * M * 0.005; u === -D ? x.moveTo(u, v) : x.lineTo(u, v); } x.lineWidth = Math.max(0.7, M * 0.0017); x.strokeStyle = i % 2 ? l[0] : l[1 + (i >> 1) % (l.length - 1)]; x.stroke(); }
    // kleine Schriftzeile zwischen den großen: Grundfarbe, löscht vor allem kleine Namen
    var k = M * 0.0115; x.font = '700 ' + k + 'px Figtree,Arial,sans-serif'; var t = (WORT + ' ').repeat(3).toUpperCase(), tb = x.measureText(t).width; for (y = -D + zeile / 2, z = 0; y < D; y += zeile, z++) for (u = -D - (z % 3) * tb / 3; u < D; u += tb) { x.fillStyle = l[0]; x.fillText(t, u, y); x.fillText(t, u + k, y + k * 1.25); }
    // großer Schriftzug: Fläche in der Grundfarbe, Kontur in den Namensfarben
    x.font = '400 ' + g + 'px ' + FONT; var br = x.measureText(WORT).width + g * 1.5; for (y = -D, z = 0; y < D; y += zeile, z++) for (u = -D - (z % 2) * br / 2, n = 0; u < D; u += br, n++) { x.fillStyle = l[0]; x.fillText(WORT, u, y); x.lineWidth = g * 0.05; x.strokeStyle = l[1 + (n + z) % (l.length - 1)]; x.strokeText(WORT, u, y); }
    x.restore(); x.globalCompositeOperation = op;
  }
  /* Schnittversatz: schräge Streifen rutschen gegeneinander. Keine Kante läuft über das ganze Motiv durch, Nachzeichnen liefert Stufen. */
  function versatz(c, X, Y, w, h) {
    var M = Math.max(w, h), D = Math.hypot(w, h) / 2 + M * 0.02, n = 13, q = mk(c.width, c.height), x = c.getContext('2d'); q.getContext('2d').drawImage(c, 0, 0); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height);
    for (var i = 0; i < n; i++) { var a = -D + 2 * D * i / n, b = 2 * D / n, d = (i % 2 ? 1 : -1) * M * 0.0032 * (1 + i % 3 * 0.35), r = 0.5; x.save(); x.translate(X + w / 2, Y + h / 2); x.rotate(r); x.beginPath(); x.rect(-D * 2, a - 0.3, D * 4, b + 0.6); x.rotate(-r); x.translate(-X - w / 2, -Y - h / 2); x.clip(); x.drawImage(q, Math.cos(r) * d, Math.sin(r) * d); x.restore(); }
  }
  /* nur dort, wo auf der Leinwand schon etwas steht */
  function auf(c, X, Y, w, h, F) { versatz(c, X, Y, w, h); var x = c.getContext('2d'); x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-atop'; decke(x, X, Y, w, h, F); x.restore(); return c; }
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
  root.Schutz = { versatz: versatz, decke: decke, auf: auf, ki: ki, jpg: jpg, mk: mk };
})(window);
