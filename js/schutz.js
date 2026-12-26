/* Silbenschnitt – Schutz und Kennzeichnung: Wasserzeichen in jeder Vorschau, KI-Zeichen in Szenen, Hinweise in Bilddateien */
(function (root) {
  'use strict';
  var WORT = 'Silbenschnitt', FONT = "Dela,'Archivo Black',Arial Black,sans-serif";
  function mk(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }
  /* Schrägen Schriftzug und Wellen über die Fläche legen. Gezeichnet wird in Einheiten des Motivs, beim Zoomen wandert alles mit.
     Hell und dunkel leicht versetzt, damit es auf jeder Farbe zu sehen ist. Die Wellen kreuzen die Buchstaben und stören das Nachzeichnen. */
  function decke(x, X, Y, w, h, staerke) {
    var M = Math.max(w, h), g = M * 0.052, a = -0.46, zeile = M * 0.118, D = Math.hypot(w, h) / 2 + g, s = staerke || 1, i, y, u, op = x.globalCompositeOperation;
    x.save(); x.translate(X + w / 2, Y + h / 2); x.rotate(a); x.font = '400 ' + g + 'px ' + FONT; x.textBaseline = 'middle'; x.textAlign = 'left'; x.lineJoin = 'round'; var br = x.measureText(WORT).width + g * 1.1, n = 0;
    for (y = -D; y < D; y += zeile, n++) for (u = -D - (n % 2) * br / 2; u < D; u += br) { x.fillStyle = 'rgba(0,0,0,' + 0.2 * s + ')'; x.fillText(WORT, u + g * 0.035, y + g * 0.045); x.fillStyle = 'rgba(255,255,255,' + 0.27 * s + ')'; x.fillText(WORT, u, y); }
    x.lineWidth = Math.max(M * 0.0011, 0.5);
    for (i = 0; i < 26; i++) { y = -D + 2 * D * i / 26; x.beginPath(); for (u = -D; u <= D; u += M * 0.02) { var v = y + Math.sin(u / M * 21 + i * 0.9) * M * 0.017 + Math.sin(u / M * 47 + i) * M * 0.004; u === -D ? x.moveTo(u, v) : x.lineTo(u, v); } x.strokeStyle = i % 2 ? 'rgba(0,0,0,' + 0.24 * s + ')' : 'rgba(255,255,255,' + 0.3 * s + ')'; x.stroke(); }
    x.restore(); x.globalCompositeOperation = op;
  }
  /* nur dort, wo auf der Leinwand schon etwas steht */
  function auf(c, X, Y, w, h, staerke) { var x = c.getContext('2d'); x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-atop'; decke(x, X, Y, w, h, staerke); x.restore(); return c; }
  /* KI-Zeichen fest ins Bild setzen, unten in der Mitte: So bleibt es auch, wenn jemand die Seiten abschneidet */
  function ki(c, text) {
    var x = c.getContext('2d'), k = Math.max(c.width, c.height) / 1000, h = 34 * k, r = 16 * k, t = text === undefined ? 'Szene mit KI erzeugt' : text; x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.textBaseline = 'middle';
    x.font = '700 ' + 17 * k + 'px Figtree,Arial,sans-serif'; var b = t ? x.measureText(t).width + 22 * k : 0; x.font = '400 ' + 17 * k + 'px ' + FONT; var a = x.measureText('KI').width + 20 * k, X = Math.round((c.width - a - b) / 2), Y = c.height - r - h;
    x.fillStyle = '#ffcf1a'; x.fillRect(X, Y, a, h); x.fillStyle = '#1b1a1f'; x.fillText('KI', X + 10 * k, Y + h * 0.53); if (t) { x.fillRect(X + a, Y, b, h); x.fillStyle = '#ffcf1a'; x.font = '700 ' + 17 * k + 'px Figtree,Arial,sans-serif'; x.fillText(t, X + a + 11 * k, Y + h * 0.53); } x.restore(); return c;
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
  root.Schutz = { decke: decke, auf: auf, ki: ki, jpg: jpg, mk: mk };
})(window);
