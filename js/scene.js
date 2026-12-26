/* Silbenschnitt – Szenen: Räume und Personen, alles im echten Maßstab */
(function (root) {
  'use strict';
  /* px = Pixel je cm auf Wandebene, floor = Bodenlinie, L = Lichtrichtung des Schattens, ex = Helligkeit im Raum
     obs = Gegenstände vor der Wand [links, rechts, Oberkante] */
  var ROOMS = [
    { id: 'wohnzimmer', name: 'Wohnzimmer', px: 5, floor: 1322, L: [0.7, 0.8], ex: 1, wall: '#c6b6a2', obs: [[200, 460, 1047], [580, 940, 1074], [1003, 1135, 944], [1020, 1559, 677], [105, 1290, 1108]] },
    { id: 'schlafzimmer', name: 'Schlafzimmer', px: 4.4, floor: 1287, L: [0.7, 0.8], ex: 0.95, wall: '#b48660', obs: [[217, 335, 957], [420, 1143, 958], [1225, 1342, 957]] },
    { id: 'kinderzimmer', name: 'Kinderzimmer', px: 5.9, floor: 1364, L: [0.7, 0.8], ex: 1, wall: '#b6c4cb', obs: [[450, 626, 912], [708, 1040, 920], [380, 1130, 1000], [1360, 1559, 530]] },
    { id: 'arbeitszimmer', name: 'Arbeitszimmer', px: 5.9, floor: 1427, L: [0.7, 0.8], ex: 0.9, wall: '#5e6b51', obs: [[270, 472, 865], [140, 1420, 1100]] },
    { id: 'buero', name: 'Büro', px: 4.4, floor: 1317, L: [0.3, 1], ex: 1, wall: '#e9eae9', obs: [[450, 665, 915], [985, 1130, 903], [55, 220, 1005], [1365, 1510, 1005], [398, 1160, 1045]] },
    { id: 'werkstatt', name: 'Werkstatt', px: 5, floor: 1419, L: [0.8, 0.7], ex: 1, wall: '#d6d3cf', obs: [[345, 560, 905], [780, 870, 953], [1213, 1490, 890], [40, 1530, 990]] },
    { id: 'garage', name: 'Garage', px: 5.2, floor: 1351, L: [0, 1], ex: 0.96, wall: '#a9a9a9', obs: [[470, 620, 807], [330, 747, 948], [836, 1200, 1097]] },
    { id: 'sportzimmer', name: 'Sportzimmer', px: 4.2, floor: 1319, L: [-0.8, 0.6], ex: 0.9, wall: '#99948d', obs: [[140, 430, 1072], [485, 1115, 1027]] },
    { id: 'bad', name: 'Bad', px: 4.5, floor: 1327, L: [0.8, 0.7], ex: 1, wall: '#bcb4a9', obs: [[0, 305, 710], [310, 422, 940], [343, 1212, 1088], [1265, 1465, 1090]] },
    { id: 'musikzimmer', name: 'Musikzimmer', px: 5.1, floor: 1379, L: [-0.5, -0.5], ex: 0.8, wall: '#1c2c35', obs: [[450, 638, 967], [965, 1133, 855], [1195, 1395, 897], [370, 1192, 1088], [135, 320, 1080]] }
  ];
  var RW = 1559, RH = 1597;
  /* Fotos: [Oberkante Kleidungsstück, Ausschnitt, Saum, links, rechts] */
  var PEOPLE = {"tshirt_mann_schmal_vorn":[339,412,1106,168,786],"tshirt_mann_mittel_vorn":[340,413,1115,143,816],"tshirt_mann_korpulent_vorn":[322,397,1152,69,892],"tshirt_mann_schmal_hinten":[343,348,1149,142,814],"tshirt_mann_mittel_hinten":[340,341,1156,133,809],"tshirt_mann_korpulent_hinten":[308,308,1188,39,913],"tshirt_frau_schmal_vorn":[372,450,1102,171,783],"tshirt_frau_mittel_vorn":[392,473,1172,132,819],"tshirt_frau_korpulent_vorn":[386,470,1141,113,832],"tshirt_frau_schmal_hinten":[367,379,1096,156,789],"tshirt_frau_mittel_hinten":[377,390,1143,161,790],"tshirt_frau_korpulent_hinten":[373,376,1143,117,828],"pulli_mann_schmal_vorn":[341,401,1076,161,791],"pulli_mann_mittel_vorn":[343,411,1132,125,824],"pulli_mann_korpulent_vorn":[316,392,1142,51,900],"pulli_mann_schmal_hinten":[337,337,1097,160,795],"pulli_mann_mittel_hinten":[356,361,1141,135,815],"pulli_mann_korpulent_hinten":[310,310,1121,48,905],"pulli_frau_schmal_vorn":[367,432,1071,162,779],"pulli_frau_mittel_vorn":[354,419,1102,144,798],"pulli_frau_korpulent_vorn":[361,423,1072,112,849],"pulli_frau_schmal_hinten":[361,370,1062,171,774],"pulli_frau_mittel_hinten":[354,359,1089,154,803],"pulli_frau_korpulent_hinten":[347,348,1091,108,842],"hoodie_mann_schmal_vorn":[295,422,1129,140,809],"hoodie_mann_mittel_vorn":[288,414,1087,157,805],"hoodie_mann_korpulent_vorn":[258,397,1140,57,894],"hoodie_mann_schmal_hinten":[310,312,1092,155,790],"hoodie_mann_mittel_hinten":[313,316,1113,143,809],"hoodie_mann_korpulent_hinten":[274,276,1125,74,894],"hoodie_frau_schmal_vorn":[304,416,1080,171,783],"hoodie_frau_mittel_vorn":[305,420,1116,149,803],"hoodie_frau_korpulent_vorn":[305,437,1105,101,848],"hoodie_frau_schmal_hinten":[345,356,1066,169,782],"hoodie_frau_mittel_hinten":[347,349,1135,157,796],"hoodie_frau_korpulent_hinten":[338,338,1143,73,886]};
  var PW = 950, PH = 1261;
  /* unterer Rand der Kapuze (hinten) und oberer Rand der Bauchtasche (vorn) auf den Fotos */
  var HOOD = { mann_schmal: 535, mann_mittel: 535, mann_korpulent: 495, frau_schmal: 590, frau_mittel: 585, frau_korpulent: 590 }, POCKET = { mann_schmal: 820, mann_mittel: 790, mann_korpulent: 845, frau_schmal: 790, frau_mittel: 815, frau_korpulent: 805 };
  /* Maße in cm, flach liegend: halbe Brustweite, Länge. Unisex-Schnitte von Stanley/Stella (Creator 2.0, Changer 2.0, Cruiser 2.0) nach den Tabellen der Händler */
  var SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'];
  var CHART = {
    tshirt: { XS: [47.5, 65], S: [49.5, 69], M: [53.5, 73], L: [56.5, 75], XL: [59.5, 77], XXL: [63.5, 79], '3XL': [67.5, 81] },
    pulli: { XS: [53, 67], S: [55, 71], M: [59, 74], L: [62, 76], XL: [65, 78], XXL: [69, 80], '3XL': [73, 82] },
    hoodie: { XS: [53, 67], S: [55, 71], M: [59, 74], L: [62, 76], XL: [65, 78], XXL: [69, 80], '3XL': [73, 82] }
  };
  var NATURAL = { mann: { schmal: 'S', mittel: 'M', korpulent: 'XXL' }, frau: { schmal: 'XS', mittel: 'S', korpulent: 'XL' } };
  var HEIGHT = { klein: 0.95, mittel: 1, gross: 1.05 };
  var imgs = {};
  function load(src) { if (!imgs[src]) imgs[src] = new Promise(function (ok, no) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { delete imgs[src]; no(new Error('Bild fehlt: ' + src)); }; i.src = src; }); return imgs[src]; }
  function room(id) { for (var i = 0; i < ROOMS.length; i++) if (ROOMS[i].id === id) return ROOMS[i]; return ROOMS[0]; }
  function mk(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }
  function hex(h) { h = h.replace('#', ''); if (h.length === 3) h = h.replace(/./g, '$&$&'); return [parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16)]; }
  function lum(h) { var c = hex(h); return (0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]) / 255; }

  /* ---- Raum ---- */
  /* freie Unterkante der Wand für einen Bereich x0..x1 */
  function wallLimit(rm, x0, x1) { var lim = rm.floor - 20 * rm.px; rm.obs.forEach(function (o) { if (o[0] < x1 + 12 && o[1] > x0 - 12) lim = Math.min(lim, o[2]); }); return lim; }
  function placeOnWall(rm, wcm, hcm, off) {
    var w = wcm * rm.px, h = hcm * rm.px, best = null;
    for (var cx = w / 2 + 30; cx <= RW - w / 2 - 30 || cx === w / 2 + 30; cx += 12) {
      var lim = wallLimit(rm, cx - w / 2, cx + w / 2), bot = Math.min(rm.floor - 152 * rm.px + h / 2, lim - 9 * rm.px), top = bot - h, sc = Math.abs(cx - RW / 2) * 0.9 + (top < 40 ? (40 - top) * 6 : 0) + Math.max(0, rm.floor - 152 * rm.px - (bot - h / 2)) * 0.7;
      if (!best || sc < best.s) best = { s: sc, x: cx - w / 2, y: top, w: w, h: h };
    }
    best.tight = best.y < 14 || w > RW - 40; best.x0 = best.x; best.y0 = best.y;
    if (off && (off[0] || off[1])) { best.x = Math.max(6, Math.min(RW - w - 6, best.x + off[0] * rm.px)); var l2 = Math.max(best.y0 + h, wallLimit(rm, best.x, best.x + w) - 3 * rm.px); if (best.x !== best.x0) l2 = wallLimit(rm, best.x, best.x + w) - 3 * rm.px; best.y = Math.max(6, Math.min(l2 - h, best.y + off[1] * rm.px)); }
    return best;
  }
  var noises = {};
  function noise(w, h, a, horiz) { w = Math.round(w); h = Math.round(h); var nk = [w, h, a, horiz].join(); if (noises[nk]) return noises[nk]; var c = noises[nk] = mk(w, h), x = c.getContext('2d'), d = x.createImageData(c.width, c.height), i, y, v = 0; for (y = 0; y < c.height; y++) { v = 0; for (var q = 0; q < c.width; q++) { i = (y * c.width + q) * 4; if (horiz) v = v * 0.985 + (Math.random() - 0.5) * 0.32; else v = Math.random() - 0.5; var g = 128 + v * 255 * a; d.data[i] = d.data[i + 1] = d.data[i + 2] = g; d.data[i + 3] = 255; } } x.putImageData(d, 0, 0); return c; }
  /* o: {product, wcm, hcm, base (Farbe Untergrund), frame, clear, brushed, art: Canvas (transparent), artW, artH in cm} */
  function drawProduct(o, w, h, k) { // k = px je cm
    var c = mk(w, h), x = c.getContext('2d'); w = c.width; h = c.height;
    var fr = o.product === 'poster' && o.frame !== 'ohne' ? Math.max(1.1, Math.min(2.2, Math.min(o.wcm, o.hcm) * 0.03)) * k : 0;
    x.imageSmoothingQuality = 'high';
    if (o.product === 'acryl' && (!o.back || o.klar)) { x.fillStyle = 'rgba(255,255,255,.07)'; x.fillRect(0, 0, w, h); }
    else if (o.product === 'metall' && (!o.back || o.klar)) { x.fillStyle = '#c3c6c9'; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'overlay'; x.globalAlpha = 0.5; x.drawImage(noise(Math.min(1400, w * 1.5), Math.min(1400, h * 1.5), 0.7, true), 0, 0, w, h); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; }
    else { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); }
    if (o.back) o.back(x, fr, fr, w - 2 * fr, h - 2 * fr);
    var aw = o.artW * k, ah = o.artH * k; x.drawImage(o.art, (w - aw) / 2 + (o.artX || 0) * k, (h - ah) / 2 + (o.artY || 0) * k, aw, ah);
    if (o.product === 'leinwand') { x.globalCompositeOperation = 'overlay'; x.globalAlpha = 0.35; var n = noise(220, 220, 0.3, false); x.fillStyle = x.createPattern(n, 'repeat'); x.fillRect(0, 0, w, h); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; var e = x.createLinearGradient(0, 0, w, 0), z = Math.min(0.02, 0.7 * k / w); e.addColorStop(0, 'rgba(255,255,255,.25)'); e.addColorStop(z, 'rgba(0,0,0,0)'); e.addColorStop(1 - z, 'rgba(0,0,0,0)'); e.addColorStop(1, 'rgba(0,0,0,.35)'); x.fillStyle = e; x.fillRect(0, 0, w, h); }
    if (o.product === 'poster' && !fr) { var g0 = x.createLinearGradient(0, 0, w, h); g0.addColorStop(0, 'rgba(255,255,255,.05)'); g0.addColorStop(1, 'rgba(0,0,0,.05)'); x.fillStyle = g0; x.fillRect(0, 0, w, h); }
    if (fr) {
      var col = { schwarz: ['#26262a', '#0f0f12'], weiss: ['#fbfbf9', '#dcdad5'], eiche: ['#c89b63', '#9d7341'] }[o.frame] || ['#26262a', '#0f0f12'];
      // Glas, Innenschatten, Rahmenleisten auf Gehrung
      var gl = x.createLinearGradient(0, 0, w, h * 0.9); gl.addColorStop(0, 'rgba(255,255,255,.13)'); gl.addColorStop(0.34, 'rgba(255,255,255,.03)'); gl.addColorStop(0.35, 'rgba(255,255,255,0)'); gl.addColorStop(0.75, 'rgba(255,255,255,0)'); gl.addColorStop(1, 'rgba(255,255,255,.06)'); x.fillStyle = gl; x.fillRect(0, 0, w, h);
      x.save(); x.beginPath(); x.rect(fr, fr, w - 2 * fr, h - 2 * fr); x.clip(); x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = fr * 0.9; x.shadowOffsetX = fr * 0.25; x.shadowOffsetY = fr * 0.35; x.strokeStyle = '#000'; x.lineWidth = fr; x.strokeRect(fr / 2, fr / 2, w - fr, h - fr); x.restore();
      [[[0, 0], [w, 0], [w - fr, fr], [fr, fr], 0], [[0, h], [w, h], [w - fr, h - fr], [fr, h - fr], 1], [[0, 0], [fr, fr], [fr, h - fr], [0, h], 0], [[w, 0], [w - fr, fr], [w - fr, h - fr], [w, h], 1]].forEach(function (q, i) { x.beginPath(); x.moveTo(q[0][0], q[0][1]); x.lineTo(q[1][0], q[1][1]); x.lineTo(q[2][0], q[2][1]); x.lineTo(q[3][0], q[3][1]); x.closePath(); var g = i < 2 ? x.createLinearGradient(0, i ? h : 0, 0, i ? h - fr : fr) : x.createLinearGradient(i === 2 ? 0 : w, 0, i === 2 ? fr : w - fr, 0); g.addColorStop(0, col[1]); g.addColorStop(0.25, col[0]); g.addColorStop(1, q[4] ? col[1] : col[0]); x.fillStyle = g; x.fill(); if (o.frame === 'eiche') { x.save(); x.clip(); x.globalCompositeOperation = 'overlay'; x.globalAlpha = 0.45; if (i < 2) x.drawImage(noise(Math.min(600, w), 14, 0.8, true), 0, i ? h - fr : 0, w, fr); else { x.translate(i === 2 ? 0 : w - fr, h); x.rotate(-Math.PI / 2); x.drawImage(noise(Math.min(600, h), 14, 0.8, true), 0, 0, h, fr); } x.restore(); } });
    }
    if (o.product === 'metall') { var m = x.createLinearGradient(0, 0, w, h); m.addColorStop(0, 'rgba(255,255,255,.20)'); m.addColorStop(0.3, 'rgba(255,255,255,.02)'); m.addColorStop(0.55, 'rgba(255,255,255,.10)'); m.addColorStop(0.8, 'rgba(0,0,0,.05)'); m.addColorStop(1, 'rgba(255,255,255,.08)'); x.fillStyle = m; x.fillRect(0, 0, w, h); }
    if (o.product === 'acryl') {
      var a = x.createLinearGradient(0, h * 0.05, w, h * 0.75); a.addColorStop(0, 'rgba(255,255,255,.20)'); a.addColorStop(0.22, 'rgba(255,255,255,.07)'); a.addColorStop(0.225, 'rgba(255,255,255,.015)'); a.addColorStop(0.5, 'rgba(255,255,255,.015)'); a.addColorStop(0.505, 'rgba(255,255,255,.075)'); a.addColorStop(0.62, 'rgba(255,255,255,.05)'); a.addColorStop(0.625, 'rgba(255,255,255,0)'); a.addColorStop(1, 'rgba(255,255,255,.03)'); x.fillStyle = a; x.fillRect(0, 0, w, h);
      var t = Math.max(1.2, 0.45 * k); x.strokeStyle = 'rgba(255,255,255,.62)'; x.lineWidth = t; x.strokeRect(t / 2, t / 2, w - t, h - t); x.strokeStyle = 'rgba(70,100,96,.35)'; x.lineWidth = Math.max(0.7, t * 0.4); x.strokeRect(t * 1.3, t * 1.3, w - 2.6 * t, h - 2.6 * t);
      var rr = 0.8 * k, off = Math.min(2.4 * k, w * 0.08); [[off, off], [w - off, off], [off, h - off], [w - off, h - off]].forEach(function (q) { x.save(); x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = rr; x.shadowOffsetX = rr * 0.3; x.shadowOffsetY = rr * 0.5; var g = x.createRadialGradient(q[0] - rr * 0.35, q[1] - rr * 0.4, rr * 0.1, q[0], q[1], rr); g.addColorStop(0, '#fff'); g.addColorStop(0.5, '#c9c9c9'); g.addColorStop(0.85, '#8b8b8b'); g.addColorStop(1, '#5c5c5c'); x.fillStyle = g; x.beginPath(); x.arc(q[0], q[1], rr, 0, 7); x.fill(); x.restore(); });
    }
    return c;
  }
  var prodCache = { key: '', c: null };
  function product(o, w, h, k) { // Produktbild merken, solange sich nichts ändert
    var lim = Math.min(1, 2600 / Math.max(w, h)), q = Math.pow(1.35, Math.ceil(Math.log(k * lim) / Math.log(1.35))); q = Math.min(q, 2600 / Math.max(w / k, h / k)); var key = [o.product, o.frame, o.wcm, o.hcm, o.artW, o.artH, o.artX, o.artY, o.backKey, o.room, Math.round(q * 100)].join('|');
    if (prodCache.key !== key || prodCache.art !== o.art) { prodCache = { key: key, art: o.art, c: drawProduct(o, w / k * q, h / k * q, q), lit: false }; } return prodCache;
  }
  /* Welt = Fotopixel. base(): Ausschnitt, der alles Wichtige zeigt */
  function baseRect(o) { if (o.kind === 'person') return { x: PW * 0.02, y: 0, w: PW * 0.96, h: PH, fill: true }; var P = placeOnWall(room(o.room), o.wcm, o.hcm, o.wall), top = Math.max(0, Math.min(P.y - 46, 300)); return { x: 0, y: top, w: RW, h: RH - top }; }
  /* Lage des Drucks in Weltkoordinaten, zum Anfassen und Verschieben */
  function printRect(o) {
    if (o.kind === 'person') { var g = garment(o), t = person(g), w = o.artW * g.pxcm, h = o.artH * g.pxcm; return { x: t.x + (g.cx + g.dx - w / 2) * t.q, y: t.y + g.top * t.q, w: w * t.q, h: h * t.q, cm: g.pxcm * t.q }; }
    var rm = room(o.room), P = placeOnWall(rm, o.wcm, o.hcm, o.wall); return { x: P.x, y: P.y, w: P.w, h: P.h, cm: rm.px };
  }
  function drawRoom(cv, o, v) {
    var rm = room(o.room); return load('img/raum/' + rm.id + '.jpg').then(function (im) {
      var P = placeOnWall(rm, o.wcm, o.hcm, o.wall), k = v.k, x = cv.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.imageSmoothingQuality = 'high'; x.save(); x.beginPath(); var B = baseRect(o); x.rect((B.x - v.x) * k, (B.y - v.y) * k, B.w * k, B.h * k); x.clip(); x.drawImage(im, -v.x * k, -v.y * k, RW * k, RH * k);
      var px = (P.x - v.x) * k, py = (P.y - v.y) * k, pw = P.w * k, phh = P.h * k, cm = rm.px * k, pr = product(o, pw, phh, cm), prod = pr.c, free = o.product === 'acryl' && (!o.back || o.klar);
      // Schatten
      var dep = { acryl: 2.6, metall: 1.7, leinwand: 2.2, poster: o.frame === 'ohne' ? 0.25 : 1.6 }[o.product] || 1.5, dark = lum(rm.wall) < 0.2 ? 0.75 : 0.5;
      function sh(src, a, blur, dx, dy) { x.save(); x.shadowColor = 'rgba(12,9,6,' + a + ')'; x.shadowBlur = blur; x.shadowOffsetX = dx + 20000; x.shadowOffsetY = dy; if (src === 'rect') { x.fillStyle = '#000'; x.fillRect(px - 20000, py, pw, phh); } else x.drawImage(src, px + (pw - o.artW * cm) / 2 + (o.artX || 0) * cm - 20000, py + (phh - o.artH * cm) / 2 + (o.artY || 0) * cm, o.artW * cm, o.artH * cm); x.restore(); }
      x.restore(); x.save(); x.beginPath(); x.rect((B.x - v.x) * k, (B.y - v.y) * k, B.w * k, B.h * k); x.clip();
      if (free) { sh('rect', 0.16, dep * cm * 1.4, rm.L[0] * dep * cm, rm.L[1] * dep * cm); sh(o.art, dark, dep * cm * 0.9, rm.L[0] * dep * cm, rm.L[1] * dep * cm); }
      else { sh('rect', dark * 0.8, dep * cm * 2.6, rm.L[0] * dep * cm * 1.1, rm.L[1] * dep * cm * 1.1); sh('rect', dark, dep * cm * 0.6, rm.L[0] * dep * cm * 0.35, rm.L[1] * dep * cm * 0.35); }
      // Raumlicht auf das Produkt übertragen
      var lk = Math.round(P.x) + '_' + Math.round(P.y); if (pr.lit !== lk) {
        if (pr.lit) { prodCache.key = ''; pr = product(o, pw, phh, cm); prod = pr.c; }
        var N = 24, s = mk(N, N), sx = s.getContext('2d', { willReadFrequently: true }); sx.imageSmoothingQuality = 'high'; sx.drawImage(im, P.x, P.y, P.w, P.h, 0, 0, N, N); var d = sx.getImageData(0, 0, N, N), val = [], i; for (i = 0; i < N * N; i++) val.push(0.3 * d.data[i * 4] + 0.59 * d.data[i * 4 + 1] + 0.11 * d.data[i * 4 + 2]); var so = val.slice().sort(function (a, b) { return a - b; }), ref = Math.max(6, so[(so.length * 0.9) | 0]);
        for (i = 0; i < N * N; i++) { var q = Math.min(1, Math.pow(val[i] / ref, 0.8)) * rm.ex * 255; d.data[i * 4] = q; d.data[i * 4 + 1] = q * 0.995; d.data[i * 4 + 2] = q * 0.985; d.data[i * 4 + 3] = 255; } sx.putImageData(d, 0, 0);
        var pc = prod.getContext('2d'); if (!free) { pc.globalCompositeOperation = 'multiply'; pc.drawImage(s, 0, 0, prod.width, prod.height); } else { pc.globalCompositeOperation = 'source-atop'; pc.globalAlpha = 1 - rm.ex; pc.fillStyle = '#000'; pc.fillRect(0, 0, prod.width, prod.height); pc.globalAlpha = 1; } pc.globalCompositeOperation = 'source-over'; pr.lit = lk;
      }
      x.drawImage(prod, px, py, pw, phh); x.restore(); return { tight: P.tight, room: rm.name };
    });
  }

  /* ---- Person ---- */
  /* o.pos = [rechts, unten] in cm gegenüber der üblichen Lage */
  function garment(o) {
    var id = o.who + '_' + o.build, key = o.product + '_' + id + '_' + o.side, m = PEOPLE[key], pu = PEOPLE['pulli_' + id + '_' + o.side], ch = CHART[o.product];
    var c0 = ch[NATURAL[o.who][o.build]], c = ch[o.size], px0 = o.product === 'hoodie' ? (pu[2] - pu[0]) / c0[1] * (m[4] - m[3]) / (pu[4] - pu[3]) : (m[2] - m[0]) / c0[1];
    var f = Math.sqrt((c[0] / c0[0]) * (c[1] / c0[1])) * HEIGHT[o.height || 'mittel'], back = o.side === 'hinten', hood = o.product === 'hoodie', pxcm = px0 / f, neck = m[1];
    var start = hood ? (back ? HOOD[id] + 24 : neck + pxcm * 5.5) : neck + pxcm * (back ? 8 : 6.5), min = hood ? (back ? HOOD[id] + 6 : neck + pxcm * 3.5) : neck + pxcm * (back ? 2.5 : 3), end = hood && !back ? POCKET[id] - 8 : m[2] - pxcm * 5;
    var g = { key: key, cx: (m[3] + m[4]) / 2, start: start, end: end, pxcm: pxcm, z: Math.max(0.9, Math.min(1.08, Math.pow(f, 0.4))), half: c[0], len: c[1], maxW: Math.round(c[0] * (o.product === 'tshirt' ? 0.74 : 0.66)), maxH: Math.floor((end - min) / pxcm) };
    var aw = (o.artW || 0), ah = (o.artH || 0) * pxcm, p = o.pos || [0, 0], lx = Math.max(0, c[0] * 0.47 - aw / 2), tall = Math.max(min, Math.min(start, end - ah)); g.dxcm = Math.max(-lx, Math.min(lx, p[0])); g.dx = g.dxcm * pxcm; g.top = Math.max(min, Math.min(Math.max(min, end - ah), tall + p[1] * pxcm)); g.auto = tall; g.dycm = (g.top - tall) / pxcm; g.minDy = (min - tall) / pxcm; g.maxDy = (Math.max(min, end - ah) - tall) / pxcm; g.maxDx = lx; g.fromNeck = (g.top - neck) / pxcm;
    return g;
  }
  function person(g) { var q = g.z / 1.08 * 0.985; return { q: q, x: PW / 2 - g.cx * q, y: PH - PH * q }; }
  var foldCache = {};
  function folds(im, sy, key) { if (foldCache[key]) return foldCache[key]; var lw = 380, lh = 505, c = mk(lw, lh), x = c.getContext('2d', { willReadFrequently: true }), i, y, a; x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, sy, PW, PH, 0, 0, lw, lh); var d = x.getImageData(0, 0, lw, lh).data, F = new Float32Array(lw * lh); for (i = 0; i < F.length; i++) F[i] = d[i * 4]; for (var p = 0; p < 3; p++) { var G = F.slice(); for (y = 1; y < lh - 1; y++) for (a = 1; a < lw - 1; a++) { i = y * lw + a; F[i] = (G[i] * 2 + G[i - 1] + G[i + 1] + G[i - lw] + G[i + lw]) / 6; } } return (foldCache[key] = { F: F, w: lw, h: lh }); }
  function drawPerson(cv, o, v) {
    var g = garment(o); return load('img/person/' + o.product + '_' + o.who + '_' + o.build + '.jpg').then(function (im) {
      var T = person(g), S = v.k * T.q, CW = cv.width, CH = cv.height, ox = (T.x - v.x) * v.k, oy = (T.y - v.y) * v.k, sy0 = o.side === 'hinten' ? PH : 0, out = cv.getContext('2d'), w = PW * S, h = PH * S; // ox,oy = Bildschirmlage des Fotos
      var rx = Math.max(0, Math.floor(ox)), ry = Math.max(0, Math.floor(oy)), rx1 = Math.min(CW, Math.ceil(ox + w)), ry1 = Math.min(CH, Math.ceil(oy + h)), W = Math.max(2, rx1 - rx), H = Math.max(2, ry1 - ry), dx0 = ox - rx, dy0 = oy - ry;
      function part(srcX) { var c = mk(W, H), x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(im, srcX, sy0, PW, PH, dx0, dy0, w, h); return c; }
      var c = part(0), x = c.getContext('2d', { willReadFrequently: true }), mc = part(PW), pr = mk(W, H), pxx = pr.getContext('2d', { willReadFrequently: true }), k = g.pxcm * S, aw = o.artW * k, ah = o.artH * k, top = g.top * S + dy0, left = (g.cx + g.dx) * S - aw / 2 + dx0; pxx.imageSmoothingQuality = 'high'; pxx.drawImage(o.art, left, top, aw, ah);
      var Fo = folds(im, sy0, g.key), F = Fo.F, lw = Fo.w, lh = Fo.h, D = x.getImageData(0, 0, W, H), M = mc.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, W, H).data, A = pxx.getImageData(0, 0, W, H).data, p = D.data, O = new Uint8ClampedArray(D.data), col = hex(o.color), L = lum(o.color), dk = 1 - L, tone = 1 - 0.07 * Math.max(0, (L - 0.6) / 0.4), q = S / 1.6;
      var x0 = Math.max(0, Math.floor(left - 12 * q)), x1 = Math.min(W, Math.ceil(left + aw + 12 * q)), y0 = Math.max(0, Math.floor(top - 12 * q)), y1 = Math.min(H, Math.ceil(top + ah + 12 * q)), e6 = Math.max(1, Math.round(6 * q)), e2 = Math.max(1, Math.round(2 * q)), lim = 3.5, i, y, xx, ls = lw / PW / S;
      for (y = 0; y < H; y++) for (xx = 0; xx < W; xx++) {
        i = (y * W + xx) * 4; var a = M[i] / 255; if (a < 0.02) continue; var r = p[i] / 127.5, bi = -1;
        if (a < 0.98 && xx >= e2 && y >= e2 && xx < W - e2 && y < H - e2) { // Rand: Stoff von innen, Umgebung von außen holen
          var gx = M[i + e2 * 4] - M[i - e2 * 4], gy = M[i + W * e2 * 4] - M[i - W * e2 * 4], gl = Math.sqrt(gx * gx + gy * gy); if (gl > 24) { gx /= gl; gy /= gl; var ix = Math.max(0, Math.min(W - 1, Math.round(xx + gx * e6))), iy = Math.max(0, Math.min(H - 1, Math.round(y + gy * e6))), ii = (iy * W + ix) * 4; if (M[ii] > 250) r = O[ii] / 127.5; ix = Math.max(0, Math.min(W - 1, Math.round(xx - gx * e6))); iy = Math.max(0, Math.min(H - 1, Math.round(y - gy * e6))); ii = (iy * W + ix) * 4; if (M[ii] < 5) bi = ii; }
        } r = Math.min(1.6, r);
        var rr = 1 - (1 - r) * (0.72 + 0.35 * dk), hi = Math.max(0, r - 0.45) * dk * dk * 26, R = col[0] * rr * tone + hi, Gn = col[1] * rr * tone + hi, B = col[2] * rr * tone + hi * 1.05;
        if (xx >= x0 && xx < x1 && y >= y0 && y < y1) {
          var lx2 = Math.max(1, Math.min(lw - 2, ((xx - dx0) * ls) | 0)), ly = Math.max(1, Math.min(lh - 2, ((y - dy0) * ls) | 0)), fi = ly * lw + lx2, dx = Math.max(-lim, Math.min(lim, (F[fi + 1] - F[fi - 1]) * 0.34)) * q, dy = Math.max(-lim, Math.min(lim, (F[fi + lw] - F[fi - lw]) * 0.34)) * q;
          var ux = Math.max(0, Math.min(W - 1.001, xx + dx)), uy = Math.max(0, Math.min(H - 1.001, y + dy)), sx = ux | 0, sy = uy | 0, j = (sy * W + sx) * 4, hx = ux - sx, hy = uy - sy, jx = sx < W - 1 ? 4 : 0, jy = sy < H - 1 ? W * 4 : 0, w0 = (1 - hx) * (1 - hy) * A[j + 3], w1 = hx * (1 - hy) * A[j + jx + 3], w2 = (1 - hx) * hy * A[j + jy + 3], w3 = hx * hy * A[j + jx + jy + 3], al = (w0 + w1 + w2 + w3) / 255;
          if (al > 0) { var wq = 1 / (al * 255), P0 = (A[j] * w0 + A[j + jx] * w1 + A[j + jy] * w2 + A[j + jx + jy] * w3) * wq, P1 = (A[j + 1] * w0 + A[j + jx + 1] * w1 + A[j + jy + 1] * w2 + A[j + jx + jy + 1] * w3) * wq, P2 = (A[j + 2] * w0 + A[j + jx + 2] * w1 + A[j + jy + 2] * w2 + A[j + jx + jy + 2] * w3) * wq; al *= 0.97; var sh = 1 - (1 - r) * 0.85, ph = Math.max(0, r - 1) * 22, n = ((xx * 7 + y * 13) % 5 - 2) * 0.8; R = R * (1 - al) + (P0 * sh + ph + n) * al; Gn = Gn * (1 - al) + (P1 * sh + ph + n) * al; B = B * (1 - al) + (P2 * sh + ph + n) * al; }
        }
        if (a >= 0.98) { p[i] = R; p[i + 1] = Gn; p[i + 2] = B; }
        else { var e = 1 - a, bb = bi < 0 ? i : bi; p[i] = O[bb] * e + R * a; p[i + 1] = O[bb + 1] * e + Gn * a; p[i + 2] = O[bb + 2] * e + B * a; }
      }
      x.putImageData(D, 0, 0);
      // Studiohintergrund nahtlos erweitern: weiche Randstreifen, Foto mit auslaufenden Kanten darüber
      var sl = mk(1, 48), sr = mk(1, 48), a1 = sl.getContext('2d', { willReadFrequently: true }), a2 = sr.getContext('2d', { willReadFrequently: true }); a1.imageSmoothingQuality = a2.imageSmoothingQuality = 'high'; a1.drawImage(im, 12, sy0, 16, PH, 0, 0, 1, 48); a2.drawImage(im, PW - 28, sy0, 16, PH, 0, 0, 1, 48);
      [a1, a2].forEach(function (q) { var I = q.getImageData(0, 0, 1, 48), d = I.data; for (var n = 0; n < 40; n++) { var t = new Float32Array(d); for (var i = 0; i < 48; i++) for (var b = 0; b < 3; b++) d[i * 4 + b] = (t[Math.max(0, i - 1) * 4 + b] + 2 * t[i * 4 + b] + t[Math.min(47, i + 1) * 4 + b]) / 4; } q.putImageData(I, 0, 0); });
      out.setTransform(1, 0, 0, 1, 0, 0); out.imageSmoothingQuality = 'high'; var xl = ox + 14 * S, xr = ox + w - 14 * S, q1 = a1.getImageData(0, 0, 1, 1).data, q2 = a2.getImageData(0, 0, 1, 1).data, tg = out.createLinearGradient(xl, 0, xr, 0); tg.addColorStop(0, 'rgb(' + q1[0] + ',' + q1[1] + ',' + q1[2] + ')'); tg.addColorStop(1, 'rgb(' + q2[0] + ',' + q2[1] + ',' + q2[2] + ')'); out.fillStyle = tg; out.fillRect(0, 0, CW, CH);
      if (ox > 0) out.drawImage(sl, 0, oy, ox + 60 * S, h); if (ox + w < CW) out.drawImage(sr, ox + w - 60 * S, oy, CW - ox - w + 60 * S, h);
      // Der Lichtabfall am Bildrand läuft nach außen weiter, damit keine Kante entsteht
      var sm = mk(4, 1), s4 = sm.getContext('2d', { willReadFrequently: true }); s4.imageSmoothingQuality = 'high'; [12, 100, PW - 28, PW - 116].forEach(function (sx, i) { s4.drawImage(im, sx, sy0 + 120, 16, 200, i, 0, 1, 1); }); var sv = s4.getImageData(0, 0, 4, 1).data;
      function fall(a, b, from, to) { var v0 = sv[a * 4 + 1], sl2 = Math.max(0, sv[b * 4 + 1] - v0) / 88, LN = 420, A = Math.min(0.09, sl2 * LN / 2 / v0), g = out.createLinearGradient(from, 0, from + to * LN * S, 0), n; for (n = 0; n <= 8; n++) { var tt = n / 8; g.addColorStop(tt, 'rgba(0,0,0,' + (A * (1 - (1 - tt) * (1 - tt))).toFixed(4) + ')'); } out.fillStyle = g; if (to < 0) out.fillRect(0, 0, from, CH); else out.fillRect(from, 0, CW - from, CH); }
      if (ox > 0) fall(0, 1, xl, -1); if (ox + w < CW) fall(2, 3, xr, 1);
      var fd = c.getContext('2d'), FW = 34, e0 = 12 / PW, e1 = FW / PW, fg = fd.createLinearGradient(dx0, 0, dx0 + w, 0); fd.globalCompositeOperation = 'destination-in'; fg.addColorStop(0, 'rgba(0,0,0,0)'); fg.addColorStop(e0, 'rgba(0,0,0,0)'); fg.addColorStop(e1, '#000'); fg.addColorStop(1 - e1, '#000'); fg.addColorStop(1 - e0, 'rgba(0,0,0,0)'); fg.addColorStop(1, 'rgba(0,0,0,0)'); fd.fillStyle = fg; fd.fillRect(0, 0, W, H);
      fg = fd.createLinearGradient(0, dy0, 0, dy0 + 30 * S); fg.addColorStop(0, 'rgba(0,0,0,0)'); fg.addColorStop(1, '#000'); fd.fillStyle = fg; fd.fillRect(0, 0, W, H); fd.globalCompositeOperation = 'source-over'; out.drawImage(c, rx, ry);
      return { g: g };
    });
  }
  function paint(cv, o, v) { return o.kind === 'person' ? drawPerson(cv, o, v) : drawRoom(cv, o, v); }
  /* Ansicht, die den ganzen Ausschnitt in die Fläche einpasst */
  function fit(o, W, H, mg) { var B = baseRect(o), k = Math.min(W / B.w, H / B.h) * (mg || 1); return { k: k, x: B.x + B.w / 2 - W / k / 2, y: B.fill ? B.y + B.h - H / k : B.y + B.h / 2 - H / k / 2, base: B }; }
  root.Scene = { rooms: ROOMS, room: room, sizes: SIZES, chart: CHART, natural: NATURAL, garment: garment, paint: paint, fit: fit, printRect: printRect, placeOnWall: placeOnWall, load: load, lum: lum };
})(window);
