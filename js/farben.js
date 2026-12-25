/* Silbenschnitt – Farben: Rahmen, Hintergrund in der Form, kleine Elemente und Namen passen immer zusammen */
(function (root) {
  'use strict';
  var TINTE = '#1b1a1f', WEISS = '#ffffff';
  function rgb(h) { var n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; }
  function hex(c) { return '#' + c.map(function (v) { return ('0' + Math.max(0, Math.min(255, Math.round(v))).toString(16)).slice(-2); }).join(''); }
  function mix(a, b, q) { a = rgb(a); b = rgb(b); return hex(a.map(function (v, i) { return v + (b[i] - v) * q; })); }
  function hell(h) { var c = rgb(h).map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }
  function kontrast(a, b) { a = hell(a); b = hell(b); return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); }
  function ton(h) { var c = rgb(h), M = Math.max.apply(0, c), m = Math.min.apply(0, c), d = M - m, t = 0; if (d) t = M === c[0] ? ((c[1] - c[2]) / d + 6) % 6 : M === c[1] ? (c[2] - c[0]) / d + 2 : (c[0] - c[1]) / d + 4; return { h: t * 60, s: M ? d / M : 0 }; }
  function tonAbstand(a, b) { var x = ton(a), y = ton(b); if (x.s < 0.15 || y.s < 0.15) return 90; var d = Math.abs(x.h - y.h); return Math.min(d, 360 - d); }
  function weit(a, b) { a = rgb(a); b = rgb(b); return Math.sqrt(0.3 * Math.pow(a[0] - b[0], 2) + 0.59 * Math.pow(a[1] - b[1], 2) + 0.11 * Math.pow(a[2] - b[2], 2)); }
  function eigen(l, d) { var o = []; l.forEach(function (c) { if (c && !o.some(function (q) { return weit(q, c) < (d || 14); })) o.push(c.toLowerCase()); }); return o; }
  var KRAFT = ['#ffcf1a', '#ff9d5c', '#6fd3e8', '#8fe3a2', '#ffb3d1', '#b9c2ff'], TIEF = ['#b3201a', '#1d4f9c', '#17663b', '#7a3b9a', '#8a4300', '#7a1f2b'];
  function besterAkzent(bg, dunkel, ohne) { var l = (dunkel ? KRAFT : TIEF).filter(function (c) { return c !== ohne && kontrast(c, bg) >= 3.1; }); l.sort(function (a, b) { return (tonAbstand(b, bg) + 14 * kontrast(b, bg)) - (tonAbstand(a, bg) + 14 * kontrast(a, bg)); }); return l[0] || (dunkel ? WEISS : TINTE); }

  /* Rahmen, der sich innen von der Form und außen vom Stoff oder Papier abhebt */
  function rahmen(bg, aussen, l) { return (aussen ? l.filter(function (c) { return kontrast(c, bg) >= 1.6 && kontrast(c, aussen) >= 1.6; })[0] : 0) || l[0]; }

  /* Zu einem Hintergrund alles andere: c = Rahmen, e = kleine Elemente, t = große, mittlere, kleine Namen */
  function passend(bg, aussen) {
    var nah = root.Ideen && Ideen.looks.filter(function (l) { return l.id !== 'schwarz' && l.id !== 'weiss' && weit(l.bg, bg) < 9; })[0]; if (nah) return { c: rahmen(bg, aussen, [nah.c, nah.t[0], nah.t[1], WEISS, TINTE]), e: nah.e, t: nah.t.slice() };
    var dunkel = kontrast(WEISS, bg) >= kontrast(TINTE, bg), grau = ton(bg).s < 0.16, a = besterAkzent(bg, dunkel), stark = dunkel ? WEISS : TINTE;
    var klein = mix(bg, stark, 0.72); for (var q = 0.72; kontrast(klein, bg) < 3.2 && q < 1; q += 0.07) klein = mix(bg, stark, Math.min(1, q + 0.07));
    if (grau && !dunkel && kontrast('#1b2f73', bg) >= 3.2) klein = '#1b2f73';
    var e = grau ? a : besterAkzent(bg, dunkel, a); if (kontrast(e, bg) < 3) e = stark; var andere = dunkel ? TINTE : WEISS, zwei = a === stark && kontrast(andere, bg) >= 3 ? andere : stark; return { c: rahmen(bg, aussen, [stark, andere, a, '#d9a441']), e: e, t: [a, zwei, klein] };
  }
  /* Vorschläge je Farbfeld. f = aktuelle Farben */
  function vorschlaege(k, f) {
    var bg = f.bg1, p = passend(bg, f.aussen), l;
    if (k === 'bg1') return ['#17161b', '#4b5160', '#c9ccd3', '#ffffff', '#f3e7d3', '#ffcf1a', '#e8641b', '#d8281c', '#6b1726', '#f6c9d4', '#4a1238', '#b9c2ff', '#0d2f57', '#8fd0ee', '#23483f', '#d8f0e3'];
    if (k === 'contourC') l = [p.c, WEISS, TINTE, f.t1, f.t2, f.detC, '#d9a441', mix(bg, WEISS, 0.5), mix(bg, '#000000', 0.45)].filter(function (c) { return kontrast(c, bg) >= 1.6; });
    else if (k === 'detC') l = [p.e, WEISS, TINTE, f.t1, f.t2, f.t3, f.contourC].concat(KRAFT, TIEF).filter(function (c) { return kontrast(c, bg) >= 2.6; });
    else if (k === 'base') l = [WEISS, '#f3e7d3', '#eceaf1', mix(bg, WEISS, 0.82), p.t[0], '#c9ccd3', TINTE, '#1f2f55', '#23483f'];
    else if (k === 'labC') l = [f.t1, f.contourC, f.detC, WEISS].concat(KRAFT, TIEF).filter(function (c) { return kontrast(c, bg) >= 2.6; });
    else l = p.t.concat([WEISS, TINTE], KRAFT, TIEF).filter(function (c) { return kontrast(c, bg) >= 3; });
    return eigen(l, 20).slice(0, 9);
  }
  root.Farben = { mix: mix, hell: hell, kontrast: kontrast, passend: passend, vorschlaege: vorschlaege, weit: weit };
})(window);
