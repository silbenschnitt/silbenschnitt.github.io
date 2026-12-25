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
  /* Richtwerte in cm: halbe Brustweite, Länge */
  var SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'];
  var CHART = {
    mann: { XS: [46, 67], S: [49, 69], M: [52, 72], L: [55, 74], XL: [58, 76], XXL: [62, 78], '3XL': [66, 81] },
    frau: { XS: [41, 60], S: [44, 62], M: [47, 64], L: [50, 66], XL: [54, 68], XXL: [58, 70], '3XL': [62, 72] }
  };
  var NATURAL = { mann: { schmal: 'S', mittel: 'M', korpulent: 'XXL' }, frau: { schmal: 'S', mittel: 'M', korpulent: 'XL' } };
  var HEIGHT = { klein: 0.93, mittel: 1, gross: 1.07 };
  var imgs = {};
  function load(src) { if (!imgs[src]) imgs[src] = new Promise(function (ok, no) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { delete imgs[src]; no(new Error('Bild fehlt: ' + src)); }; i.src = src; }); return imgs[src]; }
  function room(id) { for (var i = 0; i < ROOMS.length; i++) if (ROOMS[i].id === id) return ROOMS[i]; return ROOMS[0]; }
  function mk(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }
  function hex(h) { h = h.replace('#', ''); if (h.length === 3) h = h.replace(/./g, '$&$&'); return [parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16)]; }
  function lum(h) { var c = hex(h); return (0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]) / 255; }

  /* ---- Raum ---- */
  function placeOnWall(rm, wcm, hcm) {
    var w = wcm * rm.px, h = hcm * rm.px, best = null;
    for (var cx = w / 2 + 30; cx <= RW - w / 2 - 30 || cx === w / 2 + 30; cx += 12) {
      var lim = rm.floor - 20 * rm.px; rm.obs.forEach(function (o) { if (o[0] < cx + w / 2 + 12 && o[1] > cx - w / 2 - 12) lim = Math.min(lim, o[2]); });
      var bot = Math.min(rm.floor - 152 * rm.px + h / 2, lim - 9 * rm.px), top = bot - h, sc = Math.abs(cx - RW / 2) * 0.9 + (top < 40 ? (40 - top) * 6 : 0) + Math.max(0, rm.floor - 152 * rm.px - (bot - h / 2)) * 0.7;
      if (!best || sc < best.s) best = { s: sc, x: cx - w / 2, y: top, w: w, h: h };
    }
    best.tight = best.y < 14 || w > RW - 40; return best;
  }
  function noise(w, h, a, horiz) { var c = mk(w, h), x = c.getContext('2d'), d = x.createImageData(c.width, c.height), i, y, v = 0; for (y = 0; y < c.height; y++) { v = 0; for (var q = 0; q < c.width; q++) { i = (y * c.width + q) * 4; if (horiz) v = v * 0.985 + (Math.random() - 0.5) * 0.32; else v = Math.random() - 0.5; var g = 128 + v * 255 * a; d.data[i] = d.data[i + 1] = d.data[i + 2] = g; d.data[i + 3] = 255; } } x.putImageData(d, 0, 0); return c; }
  /* o: {product, wcm, hcm, base (Farbe Untergrund), frame, clear, brushed, art: Canvas (transparent), artW, artH in cm} */
  function drawProduct(o, w, h, k) { // k = px je cm
    var c = mk(w, h), x = c.getContext('2d'); w = c.width; h = c.height;
    var fr = o.product === 'poster' && o.frame !== 'ohne' ? Math.max(1.1, Math.min(2.2, Math.min(o.wcm, o.hcm) * 0.03)) * k : 0;
    x.imageSmoothingQuality = 'high';
    if (o.product === 'acryl' && o.clear) { x.fillStyle = 'rgba(255,255,255,.07)'; x.fillRect(0, 0, w, h); }
    else if (o.product === 'metall' && o.brushed) { x.fillStyle = '#c3c6c9'; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'overlay'; x.globalAlpha = 0.5; x.drawImage(noise(Math.min(1400, w * 1.5), Math.min(1400, h * 1.5), 0.7, true), 0, 0, w, h); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; }
    else { x.fillStyle = o.base; x.fillRect(0, 0, w, h); }
    var aw = o.artW * k, ah = o.artH * k; x.drawImage(o.art, (w - aw) / 2, (h - ah) / 2, aw, ah);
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
  function drawRoom(cv, o) {
    var rm = room(o.room); return load('img/raum/' + rm.id + '.jpg').then(function (im) {
      var P = placeOnWall(rm, o.wcm, o.hcm), asp = cv.width / cv.height, ch = o.zoom ? Math.max(P.h * 1.32, P.w * 1.32 / asp) : Math.max(P.h * 1.9, o.minView || (asp < 1.15 ? 860 : P.h < 160 ? 660 : 820)), cwid = ch * asp;
      if (!o.zoom) { if (P.y + P.h + 200 - (P.y - 60) > ch) ch = P.h + 330; cwid = ch * asp; if (cwid < P.w * 1.25) { cwid = P.w * 1.25; ch = cwid / asp; } }
      if (cwid > RW) { cwid = RW; ch = cwid / asp; } if (ch > RH) { ch = RH; cwid = ch * asp; if (cwid > RW) cwid = RW; }
      var X = Math.max(0, Math.min(RW - cwid, P.x + P.w / 2 - cwid / 2)), Y = o.zoom ? P.y + P.h / 2 - ch / 2 : Math.min(P.y - Math.max(60, (ch - P.h) * 0.24), RH - ch); Y = Math.max(0, Math.min(RH - ch, Y));
      if (!o.zoom && Y + ch < 1250) Y = Math.max(0, Math.min(P.y - 40, 1250 - ch));
      var k = cv.width / cwid, x = cv.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.imageSmoothingQuality = 'high'; x.drawImage(im, X, Y, cwid, ch, 0, 0, cv.width, cv.height);
      var px = (P.x - X) * k, py = (P.y - Y) * k, pw = P.w * k, phh = P.h * k, cm = rm.px * k, prod = drawProduct(o, pw, phh, cm);
      // Schatten
      var dep = { acryl: 2.6, metall: 1.7, leinwand: 2.2, poster: o.frame === 'ohne' ? 0.25 : 1.6 }[o.product] || 1.5, dark = lum(rm.wall) < 0.2 ? 0.75 : 0.5;
      function sh(src, a, blur, dx, dy) { x.save(); x.shadowColor = 'rgba(12,9,6,' + a + ')'; x.shadowBlur = blur; x.shadowOffsetX = dx + 20000; x.shadowOffsetY = dy; if (src === 'rect') { x.fillStyle = '#000'; x.fillRect(px - 20000, py, pw, phh); } else x.drawImage(src, px + (pw - o.artW * cm) / 2 - 20000, py + (phh - o.artH * cm) / 2, o.artW * cm, o.artH * cm); x.restore(); }
      if (o.product === 'acryl' && o.clear) { sh('rect', 0.16, dep * cm * 1.4, rm.L[0] * dep * cm, rm.L[1] * dep * cm); sh(o.art, dark, dep * cm * 0.9, rm.L[0] * dep * cm, rm.L[1] * dep * cm); }
      else { sh('rect', dark * 0.8, dep * cm * 2.6, rm.L[0] * dep * cm * 1.1, rm.L[1] * dep * cm * 1.1); sh('rect', dark, dep * cm * 0.6, rm.L[0] * dep * cm * 0.35, rm.L[1] * dep * cm * 0.35); }
      // Raumlicht auf das Produkt übertragen
      var N = 24, s = mk(N, N), sx = s.getContext('2d', { willReadFrequently: true }); sx.imageSmoothingQuality = 'high'; sx.drawImage(im, P.x, P.y, P.w, P.h, 0, 0, N, N); var d = sx.getImageData(0, 0, N, N), v = [], i; for (i = 0; i < N * N; i++) v.push(0.3 * d.data[i * 4] + 0.59 * d.data[i * 4 + 1] + 0.11 * d.data[i * 4 + 2]); var so = v.slice().sort(function (a, b) { return a - b; }), ref = Math.max(6, so[(so.length * 0.9) | 0]);
      for (i = 0; i < N * N; i++) { var q = Math.min(1, Math.pow(v[i] / ref, 0.8)) * rm.ex * 255; d.data[i * 4] = q; d.data[i * 4 + 1] = q * 0.995; d.data[i * 4 + 2] = q * 0.985; d.data[i * 4 + 3] = 255; } sx.putImageData(d, 0, 0);
      var pc = prod.getContext('2d'); if (!(o.product === 'acryl' && o.clear)) { pc.globalCompositeOperation = 'multiply'; pc.drawImage(s, 0, 0, prod.width, prod.height); pc.globalCompositeOperation = 'source-over'; }
      else { var t = mk(prod.width, prod.height), tc = t.getContext('2d'); tc.drawImage(prod, 0, 0); tc.globalCompositeOperation = 'source-atop'; tc.globalAlpha = 0.45; tc.fillStyle = '#000'; tc.globalAlpha = 1 - rm.ex; tc.fillRect(0, 0, t.width, t.height); prod = t; }
      x.drawImage(prod, px, py, pw, phh);
      return { tight: P.tight, room: rm.name };
    });
  }

  /* ---- Person ---- */
  function garment(o) {
    var key = o.product + '_' + o.who + '_' + o.build + '_' + o.side, m = PEOPLE[key], pu = PEOPLE['pulli_' + o.who + '_' + o.build + '_' + o.side];
    var nat = NATURAL[o.who][o.build], c0 = CHART[o.who][nat], c = CHART[o.who][o.size], px0 = o.product === 'hoodie' ? (pu[2] - pu[0]) / c0[1] * (m[4] - m[3]) / (pu[4] - pu[3]) : (m[2] - m[0]) / c0[1];
    var f = Math.sqrt((c[0] / c0[0]) * (c[1] / c0[1])) * HEIGHT[o.height], z = Math.max(0.8, Math.min(1.2, Math.pow(f, 0.6)));
    var neck = m[1], start = o.product === 'hoodie' ? (o.side === 'hinten' ? 600 : neck + px0 * 5.5) : neck + px0 * (o.side === 'hinten' ? 8 : 6.5), end = o.product === 'hoodie' && o.side === 'vorn' ? 815 : m[2] - px0 * 6;
    return { key: key, cx: (m[3] + m[4]) / 2, start: start, end: end, pxcm: px0 / f, z: z, half: c[0], maxW: Math.round(c[0] * (o.product === 'tshirt' ? 0.74 : 0.68)), maxH: Math.floor((end - start) / (px0 / f)) };
  }
  function drawPerson(cv, o) {
    var g = garment(o); return load('img/person/' + o.product + '_' + o.who + '_' + o.build + '.jpg').then(function (im) {
      var S = 1.6, W = Math.round(PW * S), H = Math.round(PH * S), c = mk(W, H), x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; var sy = o.side === 'hinten' ? PH : 0; x.drawImage(im, 0, sy, PW, PH, 0, 0, W, H);
      var mk2 = mk(W, H), mx = mk2.getContext('2d', { willReadFrequently: true }); mx.imageSmoothingQuality = 'high'; mx.drawImage(im, PW, sy, PW, PH, 0, 0, W, H);
      // Druck in Fotokoordinaten
      var pr = mk(W, H), px = pr.getContext('2d', { willReadFrequently: true }), k = g.pxcm * S, aw = o.artW * k, ah = o.artH * k, top = g.start * S + Math.max(0, Math.min((g.end - g.start) * S - ah, 0)) * 0; px.imageSmoothingQuality = 'high'; px.drawImage(o.art, g.cx * S - aw / 2, top, aw, ah);
      // weiche Faltenkarte für leichte Verzerrung
      var q = 4, lw = Math.ceil(W / q), lh = Math.ceil(H / q), lo = mk(lw, lh), lx = lo.getContext('2d', { willReadFrequently: true }); lx.imageSmoothingQuality = 'high'; lx.drawImage(im, 0, sy, PW, PH, 0, 0, lw, lh); var ld = lx.getImageData(0, 0, lw, lh).data, F = new Float32Array(lw * lh), i, y, xx; for (i = 0; i < F.length; i++) F[i] = ld[i * 4]; for (var ps = 0; ps < 3; ps++) { var G = F.slice(); for (y = 1; y < lh - 1; y++) for (xx = 1; xx < lw - 1; xx++) { i = y * lw + xx; F[i] = (G[i] * 2 + G[i - 1] + G[i + 1] + G[i - lw] + G[i + lw]) / 6; } }
      var D = x.getImageData(0, 0, W, H), M = mx.getImageData(0, 0, W, H).data, A = px.getImageData(0, 0, W, H).data, p = D.data, O = new Uint8ClampedArray(D.data), col = hex(o.color), L = lum(o.color), dk = 1 - L, tone = 1 - 0.07 * Math.max(0, (L - 0.6) / 0.4), x0 = Math.max(0, Math.floor(g.cx * S - aw / 2 - 12)), x1 = Math.min(W, Math.ceil(g.cx * S + aw / 2 + 12)), y0 = Math.max(0, Math.floor(top - 12)), y1 = Math.min(H, Math.ceil(top + ah + 12));
      for (y = 0; y < H; y++) for (xx = 0; xx < W; xx++) {
        i = (y * W + xx) * 4; var a = M[i] / 255; if (a < 0.02) continue; var r = p[i] / 127.5, bi = -1;
        if (a < 0.98 && xx > 1 && y > 1 && xx < W - 2 && y < H - 2) { // Rand: Stoff von innen, Umgebung von außen holen
          var gx = M[i + 8] - M[i - 8], gy = M[i + W * 8] - M[i - W * 8], gl = Math.hypot(gx, gy); if (gl > 24) { gx /= gl; gy /= gl; var ix = Math.max(0, Math.min(W - 1, Math.round(xx + gx * 6))), iy = Math.max(0, Math.min(H - 1, Math.round(y + gy * 6))), ii = (iy * W + ix) * 4; if (M[ii] > 250) r = O[ii] / 127.5; ix = Math.max(0, Math.min(W - 1, Math.round(xx - gx * 6))); iy = Math.max(0, Math.min(H - 1, Math.round(y - gy * 6))); ii = (iy * W + ix) * 4; if (M[ii] < 5) bi = ii; }
        } r = Math.min(1.6, r);
        var rr = 1 - (1 - r) * (0.72 + 0.35 * dk), hi = Math.max(0, r - 0.45) * dk * dk * 26, R = col[0] * rr * tone + hi, Gn = col[1] * rr * tone + hi, B = col[2] * rr * tone + hi * 1.05;
        if (xx >= x0 && xx < x1 && y >= y0 && y < y1) {
          var lx2 = Math.min(lw - 2, (xx / q) | 0), ly = Math.min(lh - 2, (y / q) | 0), fi = ly * lw + lx2, dx = Math.max(-3.5, Math.min(3.5, (F[fi + 1] - F[fi - 1]) * 0.34)), dy = Math.max(-3.5, Math.min(3.5, (F[fi + lw] - F[fi - lw]) * 0.34));
          var sx = Math.max(0, Math.min(W - 1, Math.round(xx + dx))), sy = Math.max(0, Math.min(H - 1, Math.round(y + dy))), j = (sy * W + sx) * 4, al = A[j + 3] / 255;
          if (al > 0) { al *= 0.97; var sh = 1 - (1 - r) * 0.85, ph = Math.max(0, r - 1) * 22, n = ((xx * 7 + y * 13) % 5 - 2) * 0.8; R = R * (1 - al) + (A[j] * sh + ph + n) * al; Gn = Gn * (1 - al) + (A[j + 1] * sh + ph + n) * al; B = B * (1 - al) + (A[j + 2] * sh + ph + n) * al; }
        }
        if (a >= 0.98) { p[i] = R; p[i + 1] = Gn; p[i + 2] = B; }
        else { var e = 1 - a, bb = bi < 0 ? i : bi; p[i] = O[bb] * e + R * a; p[i + 1] = O[bb + 1] * e + Gn * a; p[i + 2] = O[bb + 2] * e + B * a; }
      }
      x.putImageData(D, 0, 0);
      // in den Rahmen setzen: große Größen = größere Person, der Druck bleibt gleich groß
      var out = cv.getContext('2d'), CW = cv.width, CH = cv.height, base = Math.min(CH / PH, CW / (PW * 0.92)) * (o.zoom ? 1.45 : 0.97), s = base * g.z, w = PW * s, h = PH * s, X = CW / 2 - g.cx * s, Y = o.zoom ? CH * 0.46 - (g.start + ah / S / 2) * s : CH - h; out.setTransform(1, 0, 0, 1, 0, 0); out.imageSmoothingQuality = 'high';
      // Studiohintergrund nahtlos erweitern: weiche Randstreifen, Foto mit auslaufenden Kanten darüber
      var sl = mk(1, 48), sr = mk(1, 48), a1 = sl.getContext('2d'), a2 = sr.getContext('2d'); a1.imageSmoothingQuality = a2.imageSmoothingQuality = 'high'; a1.drawImage(c, 12 * S, 0, 16 * S, H, 0, 0, 1, 48); a2.drawImage(c, W - 28 * S, 0, 16 * S, H, 0, 0, 1, 48);
      var xl = X + 14 * s, xr = X + w - 14 * s, yy = Math.min(0, Y); out.drawImage(sl, 0, 0, 1, 1, 0, 0, CW, CH);
      if (Y > 0) { var tg = out.createLinearGradient(xl, 0, xr, 0), q1 = a1.getImageData(0, 0, 1, 1).data, q2 = a2.getImageData(0, 0, 1, 1).data; tg.addColorStop(0, 'rgb(' + q1[0] + ',' + q1[1] + ',' + q1[2] + ')'); tg.addColorStop(1, 'rgb(' + q2[0] + ',' + q2[1] + ',' + q2[2] + ')'); out.fillStyle = tg; out.fillRect(0, 0, CW, Y + 60 * s); }
      out.drawImage(sl, 0, Y, X + 60 * s, h); out.drawImage(sr, X + w - 60 * s, Y, CW - X - w + 60 * s, h);
      var fd = c.getContext('2d'), FW = 34 * S; fd.globalCompositeOperation = 'destination-in'; var fg = fd.createLinearGradient(0, 0, W, 0), e0 = 12 * S / W, e1 = FW / W; fg.addColorStop(0, 'rgba(0,0,0,0)'); fg.addColorStop(e0, 'rgba(0,0,0,0)'); fg.addColorStop(e1, '#000'); fg.addColorStop(1 - e1, '#000'); fg.addColorStop(1 - e0, 'rgba(0,0,0,0)'); fg.addColorStop(1, 'rgba(0,0,0,0)'); fd.fillStyle = fg; fd.fillRect(0, 0, W, H);
      if (Y > 0) { fg = fd.createLinearGradient(0, 0, 0, 40 * S); fg.addColorStop(0, 'rgba(0,0,0,0)'); fg.addColorStop(1, '#000'); fd.fillStyle = fg; fd.fillRect(0, 0, W, H); } fd.globalCompositeOperation = 'source-over';
      out.drawImage(c, X, Y, w, h);
      return { g: g };
    });
  }
  /* Größenvergleich XS bis 3XL mit gleich großem Druck */
  function drawSizes(cv, o) {
    var x = cv.getContext('2d'), W = cv.width, H = cv.height, ch = CHART[o.who], rows = [SIZES.slice(0, 4), SIZES.slice(4)], RHt = H / 2, wide = 0; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); rows.forEach(function (r) { var t = 0; r.forEach(function (s) { t += ch[s][0] * 1.6; }); wide = Math.max(wide, t); });
    var k = Math.min(W * 0.98 / wide, (RHt * 0.82) / ch['3XL'][1]);
    rows.forEach(function (r, ri) {
      var tot = 0; r.forEach(function (s) { tot += ch[s][0] * 1.6; }); var X = (W - tot * k) / 2, base = RHt * (ri + 1) - RHt * 0.12;
      r.forEach(function (s) {
        var c = ch[s], w = c[0] * k, h = c[1] * k, cw = w * 1.6, cx = X + cw / 2, t = base - h, on = s === o.size; x.save(); x.translate(cx, t); x.beginPath(); var a = w / 2, sl = w * 0.25; x.moveTo(-w * 0.17, 0); x.quadraticCurveTo(0, h * 0.09, w * 0.17, 0); x.lineTo(a * 0.92, h * 0.05); x.lineTo(a + sl, h * 0.3); x.lineTo(a + sl * 0.1, h * 0.37); x.lineTo(a, h * 0.3); x.lineTo(a, h); x.lineTo(-a, h); x.lineTo(-a, h * 0.3); x.lineTo(-a - sl * 0.1, h * 0.37); x.lineTo(-a - sl, h * 0.3); x.lineTo(-a * 0.92, h * 0.05); x.closePath(); x.fillStyle = o.color; x.fill(); x.lineWidth = on ? 8 : 2; x.strokeStyle = on ? '#2a3cff' : 'rgba(27,26,31,.4)'; x.lineJoin = 'round'; x.stroke(); x.restore();
        x.imageSmoothingQuality = 'high'; x.drawImage(o.art, cx - o.artW * k / 2, t + 9 * k, o.artW * k, o.artH * k); x.fillStyle = on ? '#2a3cff' : '#1b1a1f'; x.font = (on ? '700 ' : '400 ') + Math.round(H * 0.046) + 'px Figtree, sans-serif'; x.textAlign = 'center'; x.fillText(s, cx, base + RHt * 0.095); X += cw;
      });
    });
  }
  root.Scene = { rooms: ROOMS, room: room, sizes: SIZES, chart: CHART, natural: NATURAL, garment: garment, drawRoom: drawRoom, drawPerson: drawPerson, drawSizes: drawSizes, placeOnWall: placeOnWall, load: load, lum: lum };
})(window);
