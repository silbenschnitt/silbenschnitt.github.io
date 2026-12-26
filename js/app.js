/* NameYourFrame – Oberfläche */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function el(t, a, h) { var e = document.createElement(t); for (var k in a) if (a[k] !== undefined && a[k] !== false) e.setAttribute(k, a[k] === true ? '' : a[k]); if (h !== undefined) e.innerHTML = h; return e; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  /* Sprache: Die englische Seite lädt vorher js/en.js, das alle Texte übersetzt */
  var EN = document.documentElement.lang === 'en', T = window.T || function (t) { return t; };
  function de(n, d) { return Number(n).toLocaleString(EN ? 'en-US' : 'de-DE', { maximumFractionDigits: d === undefined ? 1 : d }); }
  if (location.protocol === 'file:') $('#dateihinweis').hidden = false;

  /* ---------- Produkte ---------- */
  var PRODUCTS = [
    { id: 'leinwand', name: 'Leinwand', art: 'wand', icon: '<path d="M6 9h31v29H6zM37 9l5 4v29H11l-5-4M37 38l5 4"/>' },
    { id: 'poster', name: 'Poster', art: 'wand', icon: '<rect x="9" y="5" width="30" height="38"/><path d="M15 34l8-12 6 8 4-5"/>' },
    { id: 'acryl', name: 'Acrylglas', art: 'wand', icon: '<rect x="7" y="7" width="34" height="34"/><circle cx="12" cy="12" r="1.6"/><circle cx="36" cy="12" r="1.6"/><circle cx="12" cy="36" r="1.6"/><circle cx="36" cy="36" r="1.6"/><path d="M17 31l14-14"/>' },
    { id: 'metall', name: 'Metall', art: 'wand', icon: '<rect x="5" y="11" width="38" height="26"/><path d="M10 18h20M14 24h24M10 30h16"/>' },
    { id: 'tshirt', name: 'T-Shirt', art: 'kleidung', icon: '<path d="M17 8c2 4 12 4 14 0l10 6-4 9-5-2v20H16V21l-5 2-4-9z"/>' },
    { id: 'pulli', name: 'Pullover', art: 'kleidung', icon: '<path d="M17 8c2 4 12 4 14 0l8 4 5 25-6 1-5-17v20H15V21l-5 17-6-1 5-25zM15 37h18"/>' },
    { id: 'hoodie', name: 'Hoodie', art: 'kleidung', icon: '<path d="M16 12c0-10 16-10 16 0l7 3 5 22-6 1-5-15v19H15V23l-5 15-6-1 5-22zM16 12c2 8 14 8 16 0M20 34h8"/>' }
  ];
  function prod(id) { return PRODUCTS.filter(function (p) { return p.id === id; })[0]; }
  function bild(p) { return '<svg viewBox="0 0 48 48" aria-hidden="true">' + p.icon + '</svg>'; }
  /* Übliche Formate im Handel, Breite x Höhe in cm. Querformate entstehen durch Tauschen. */
  var KLASSISCH = [['Seitenverhältnis 2 zu 3', '20x30 30x45 40x60 50x75 60x90 80x120 100x150 120x180'], ['Seitenverhältnis 3 zu 4', '30x40 45x60 60x80 75x100 90x120 105x140 120x160 135x180 150x200']],
    QUADRAT = ['Quadrat', '20x20 30x30 40x40 50x50 60x60 70x70 80x80 90x90 100x100 120x120 140x140 150x150'],
    PANORAMA = [['Panorama 1 zu 2', '30x60 40x80 50x100 60x120 70x140 80x160 100x200'], ['Panorama 1 zu 3', '20x60 30x90 40x120 50x150 60x180'], ['Panorama 1 zu 4', '20x80 25x100 30x120 35x140 40x160 50x200']],
    DINA = 'DIN A4=21x29.7 DIN A3=29.7x42 DIN A2=42x59.4 DIN A1=59.4x84.1 DIN A0=84.1x118.9';
  var FORMATE = {
    poster: [['Beliebt', '30x40 50x70 Maxiposter=61x91.5 70x100'], ['DIN A', DINA], ['DIN B', 'DIN B3=35.3x50 DIN B2=50x70.7 DIN B1=70.7x100 DIN B0=100x141.4'], ['Rahmenformate', '13x18 18x24 24x30 28x35 30x40 40x50 50x60 50x70 60x80 70x90 70x100 80x100 100x140']].concat(KLASSISCH, [QUADRAT], PANORAMA, [['Plakate', 'Filmplakat=68.6x101.6 Weltformat=89.5x128 City-Light=118.5x175'], ['Zollformate', '8 × 10 Zoll=20.3x25.4 11 × 14 Zoll=27.9x35.6 12 × 18 Zoll=30.5x45.7 16 × 20 Zoll=40.6x50.8 18 × 24 Zoll=45.7x61 24 × 36 Zoll=61x91.4']]),
    leinwand: [['Beliebt', '40x60 60x80 60x90 80x120 80x80']].concat(KLASSISCH, [['Weitere Keilrahmen', '18x24 24x30 40x50 50x60 50x70 60x70 70x90 70x100 80x100 100x120 100x140 120x150']], [['Seitenverhältnis 9 zu 16', '20x35 35x60 45x80 55x100 70x120 85x150']], [QUADRAT], PANORAMA),
    platte: [['Beliebt', '40x60 50x70 60x90 80x120 80x80']].concat(KLASSISCH, [['Weitere Standardformate', '13x18 40x50 50x60 50x70 70x90 70x100 80x100 100x140']], [['Seitenverhältnis 9 zu 16', '20x35 35x60 45x80 55x100 70x120 85x150']], [QUADRAT], PANORAMA, [['DIN A', DINA]])
  };
  function formatliste(p) {
    return (FORMATE[p] || FORMATE.platte).map(function (g) { return [g[0], g[1].split(/ (?=(?:DIN |Maxi|Film|Welt|City|\d+ × |[\d.]+x[\d.]+(?: |$)))/).map(function (t) { var q = t.split('='), m = q[q.length - 1].split('x'); return { b: +m[0], h: +m[1], n: q.length > 1 ? q[0] : '' }; })]; });
  }
  var CLOTH = [['#ffffff', 'Weiß'], ['#1c1c20', 'Schwarz'], ['#8d9096', 'Grau meliert'], ['#f1e8d6', 'Natur'], ['#1f2f55', 'Marineblau'], ['#2f6fb3', 'Blau'], ['#7a1f2b', 'Bordeaux'], ['#c62a22', 'Rot'], ['#23483f', 'Tannengrün'], ['#7f8f5a', 'Oliv'], ['#e2701e', 'Orange'], ['#ffcf1a', 'Gelb'], ['#e9b6c4', 'Rosa'], ['#5b3a7a', 'Violett']];
  var VARIANTS = { rille: ['Rille', 'Alle Namen gleich groß, vom Rand nach innen.'], klar: ['Klar', 'Jeder Name gerade und so groß wie möglich. Am besten lesbar.'], kontur: ['Kontur', 'Die Namen laufen am Umriss entlang und füllen die Mitte in Bögen.'], mosaik: ['Mosaik', 'Lieblinge groß, dazwischen viele kleine Namen, dicht wie Kacheln.'] };
  /* Alles auf einer Seite: Kategorien zum Auf- und Zuklappen. „alle“ heißt: alles zugeklappt */
  var ALLE = ['produkt', 'namen', 'kontur', 'farben', 'anordnung', 'datei', 'alle'], SICHT = { produkt: 'szene', namen: 'motiv', kontur: 'motiv', farben: 'motiv', anordnung: 'motiv', datei: 'szene' };
  var ALT = { groesse: 'produkt', person: 'produkt', form: 'kontur', szene: 'datei' };
  function fertig() { return S.step === 'datei' || S.step === 'anordnung'; }
  var MIN = 3, MAXW = 150, FELDER = 10;

  /* ---------- Zustand ---------- */
  function felder(n) { var l = []; for (var i = 0; i < n; i++) l.push({ t: '', p: i < 2 ? 1 : i < 5 ? 2 : 3 }); return l; }
  function defaults() {
    return { shape: 'baum', custom: null, words: felder(FELDER), v: 9, vt: 'stufe', richtung: 'beides', lagefest: false, fF: false, bgT1: false, baseT: false, merken: false, liste: '', wandOut: '', pw: false, fw: false, selbst: false, fC: false, fE: false, fT: false, sizeFix: false, exLook: false, bunt: false, font: 'anton', bold: false, italic: false, upper: true, look: 'nacht', t1: '#ffcf1a', t2: '#ffffff', t3: '#b9c2ff',
      bgMode: 'farbe', bg1: '#17161b', bg2: '#55555c', angle: 0, imgZoom: 1, imgX: 0.5, imgY: 0.5, ib: -20, ik: 0, is: 0, iu: 0, io: 0.8, textImg: false, fotoInForm: false,
      cn: 1, contourC: '#ffffff', contourW: 6, cw2: 4, cg: 6, c2: '#ffcf1a', c3: '#ffffff', cgOn: false, cgC: '#17161b', cdash: 'voll', sh: false, shC: '#6e6e76', shD: 24, shA: 45,
      det: 'frei', bogen: true, detC: '#ffffff', detW: 1, labC: '#ffcf1a', lab1: '', lab2: '', grow: 0, stretch: 1, tilt: 0, flip: false, wt: '', wf: 'archivo-black-400', wb: 'gerade', ws: 1,
      gap: 4.2, repeat: 'auto', fade: 0, product: 'poster', wcm: 50, hcm: 70, rot: 0, margin: 6, frame: 'schwarz', out: 'farbe', base: '#ffffff', base2: '', bmuster: 'papier', bw: 0, oz: 1, ox: 0.5, oy: 0.5, ob: 0, ok: 0, os: 0, ou: 0, oo: 1, oPad: 8, oRund: 4,
      room: 'wohnzimmer', wall: [0, 0], who: 'frau', build: 'mittel', height: 'mittel', size: 'S', side: 'vorn', pos: { vorn: [0, 0], hinten: [0, 0] }, printW: 26, printAuto: true, gcolor: '#1c1c20', variant: 'klar', file: 'pngbg', dpi: 300, crop: 'format', bleed: 0, seed: 1, step: 'produkt' };
  }
  /* Entwürfe aus früheren Fassungen, in denen nur Beispielnamen stehen, beginnen wieder leer */
  function nurBeispiele(l) { var a = {}; for (var n in Ideen.lists) Ideen.lists[n].words.forEach(function (w) { a[w.t] = 1; }); return l.every(function (w) { return !(w.t || '').trim() || a[w.t]; }); }
  var S = defaults(), R = { s: null, img: null, img2: null, res: null, sig: '', live: null, liveSig: '', view: 'motiv', wfaces: {} };
  try {
    var tab = null, fest = null; try { tab = sessionStorage.getItem('silbenschnitt'); } catch (e) {} try { fest = localStorage.getItem('silbenschnitt'); } catch (e) {} var old = JSON.parse(tab || fest || 'null'); if (old && fest) old.merken = true;
    if (old && old.v >= 6 && old.words) { for (var k in S) if (old[k] !== undefined && typeof old[k] === typeof S[k]) S[k] = old[k]; if (old.custom && old.custom.a) S.custom = old.custom; if (old.v === 6) { S.v = 7; S.step = ALT[old.step] || old.step; S.pw = S.fw = true; if (nurBeispiele(old.words)) { S = defaults(); S.merken = !!old.merken; } else S.words = S.words.filter(function (w) { return (w.t || '').trim(); }); } }
    S.v = 9; if (old && old.v < 9) S.margin = 6; if (S.custom && !S.custom.z) S.custom.z = []; if (old && old.v < 8) { S.vt = S.bunt ? 'bunt' : 'stufe'; if (/^#2a3cff$/i.test(S.bg2)) S.bg2 = '#55555c'; if (/^#2a3cff$/i.test(S.shC)) S.shC = '#6e6e76'; } if (S.shape === 'akkordeon') S.shape = 'akustik';
    S.words = S.words.map(function (w) { var o = { t: w.t || '', p: w.p || 3 }; if (w.c && w.f) { o.c = w.c; o.f = 1; } if (w.s && Motif.fonts.some(function (f) { return f.id === w.s; })) o.s = w.s; return o; }); if (S.bgMode === 'bild') S.bgMode = 'farbe'; if (S.out === 'bild') S.out = S.product === 'poster' || S.product === 'leinwand' ? 'farbe' : 'ohne'; S.textImg = S.fotoInForm = false;
    if ((S.shape === 'eigene' || S.shape === 'text') && !S.custom) S.shape = 'baum'; if (S.shape !== 'eigene' && S.shape !== 'text' && !SHAPES.get(S.shape)) S.shape = 'baum';
  } catch (e) { S = defaults(); }
  if (ALLE.indexOf(S.step) < 0) S.step = 'produkt'; if (S.words.length < MIN) S.words = S.words.concat(felder(FELDER).slice(S.words.length));
  var saveT; function save() { clearTimeout(saveT); saveT = setTimeout(sichern, 400); }
  function sichern() { var j = JSON.stringify(S); try { sessionStorage.setItem('silbenschnitt', j); } catch (e) {} try { if (S.merken) localStorage.setItem('silbenschnitt', j); else localStorage.removeItem('silbenschnitt'); } catch (e) {} }
  /* Rückgängig und Wiederholen */
  function snap() { var q = Object.assign({}, S); ['step', 'pw', 'fw', 'merken'].forEach(function (k) { delete q[k]; }); return JSON.stringify(q); }
  window.addEventListener('pagehide', sichern);
  var hist = [], redo = [], histT, histLast = snap();
  function commit() { clearTimeout(histT); var j = snap(); if (j === histLast) return; hist.push(histLast); if (hist.length > 60) hist.shift(); redo = []; histLast = j; histButtons(); }
  function remember() { clearTimeout(histT); histT = setTimeout(commit, 450); }
  function histButtons() { $('#zurueckschritt').disabled = !hist.length; $('#vorschritt').disabled = !redo.length; }
  function travel(from, to) { commit(); if (!from.length) return; to.push(histLast); histLast = from.pop(); var alt = S; S = JSON.parse(histLast); S.step = alt.step; S.pw = alt.pw; S.fw = alt.fw; S.merken = alt.merken; histButtons(); loadShape().then(function () { produktZeigen(); namenListe(); if (S.step === 'kontur') ebeneZeigen(); changed(true, true); }); }
  $('#zurueckschritt').onclick = function () { travel(hist, redo); }; $('#vorschritt').onclick = function () { travel(redo, hist); };

  function shape() { return R.s; }
  function loadShape() { if ((S.shape === 'eigene' || S.shape === 'text') && S.custom) { R.s = S.custom; return Promise.resolve(R.s); } var id = S.shape; return SHAPES.need(id).then(function (s) { if (S.shape === id) { R.s = s; S.shape = s.id; } return s; }); }
  function isCloth() { return prod(S.product).art === 'kleidung'; }
  function form() { return { rot: isCloth() ? 0 : S.rot, tilt: S.tilt, flip: S.flip, stretch: S.stretch, grow: S.grow }; }
  function own() { return S.words.filter(function (w) { return w.t.trim(); }); }
  /* Farbe eines Namens: selbst gewählt oder nach Größe aus dem Muster */
  function farbe(w) { return w.f && w.c ? w.c : S['t' + w.p]; }
  function schrift(w) { return w.s || S.font; }
  /* Vorschläge in den leeren Feldern: Vornamen, bei Musik und Sport ausgedachte Namen, die zum Motiv passen */
  function vorschlag() { var s = shape(), l = Ideen.lists[S.liste] || Ideen.lists[Ideen.listFor(s)] || Ideen.lists.namen, a = l.words.concat(Ideen.lists.namen.words), o = [], da = {}; a.forEach(function (w) { if (!da[w.t]) { da[w.t] = 1; o.push(w.t); } }); return o; }
  /* Solange nichts Eigenes eingetragen ist, stehen die grauen Vorschläge im Motiv. Mit dem ersten Buchstaben verschwinden sie */
  function words() { var l = own(); if (l.length) return l; var v = vorschlag(); return S.words.map(function (w, i) { return { t: v[i % v.length], p: w.p, c: w.c, f: w.f, s: w.s }; }).slice(0, v.length); }
  function palette() { return Ideen.palette(S.bg1, Ideen.looks.concat(Ideen.muster).filter(function (q) { return q.id === S.look; })[0]); }
  function cfg() { return { shape: shape(), form: form(), det: S.det, detW: S.detW, bogen: S.bogen, words: words().map(function (w) { return { text: w.t, p: w.p, font: w.s && w.s !== S.font ? w.s : undefined }; }), font: S.font, bold: S.bold, italic: S.italic, upper: S.upper, gap: S.gap, repeat: S.repeat, richtung: S.richtung, seed: S.seed }; }
  function sigOf() { var c = cfg(), s = c.shape; return JSON.stringify([s.id, s.id === 'eigene' || s.id === 'text' ? [s.out[0].length, s.out[0].slice(0, 90), s.w, s.h, (s.b || '').length, (s.gf || []).length, s.gf && s.gf[0] ? s.gf[0].d.slice(0, 40) + s.gf[s.gf.length - 1].d.slice(0, 40) : 0] : 0, c.form, s.a.length || s.b || s.l.length ? [c.det, c.detW] : 0, s.bahn ? c.bogen : 0, c.words, c.font, c.bold, c.italic, c.upper, c.gap, c.repeat, c.richtung, c.seed]); }
  function style() {
    var bild = S.bgMode === 'bild' && R.img, wc = {}, s = shape(); words().forEach(function (w) { wc[w.t.trim().replace(/\s+/g, ' ')] = farbe(w); });
    return { contour: S.cn > 0, cn: S.cn, contourC: S.contourC, contourW: S.contourW, cw2: S.cw2, cg: S.cg, c2: S.c2, c3: S.c3, cgOn: S.cgOn, cgC: S.cgC, cdash: S.cdash, sh: S.sh, shC: S.shC, shD: S.shD, shA: S.shA, det: S.det, detC: S.detC, detW: S.detW, labC: S.labC, lab: [S.lab1, S.lab2],
      bgMode: bild && S.textImg ? 'farbe' : S.bgMode, bgMode2: bild && S.textImg ? 'schrift' : '', bg1: S.bg1, bg2: S.bg2, bgT1: S.bgT1 && S.bgMode === 'verlauf', angle: S.angle, img: bild ? Motif.adjust(R.img, { b: S.ib, k: S.ik, s: S.is, u: S.iu }) : null, imgOp: S.io, imgZoom: S.imgZoom, imgX: S.imgX, imgY: S.imgY, imgFit: S.fotoInForm && s && s.fit && !S.tilt && !S.flip && !form().rot ? s.fit : null, fade: S.fade, t1: S.t1, t2: S.t2, t3: S.t3, wc: wc };
  }
  function current() { var s = sigOf(); if (R.res && R.sig === s) return R.res[S.variant] || R.res[Object.keys(R.res)[0]]; return R.live; }

  /* ---------- Maße und Untergrund ---------- */
  function clothOpts() { return { product: S.product, who: S.who, build: S.build, height: S.height, size: S.size, side: S.side, pos: S.pos[S.side] }; }
  /* Größe des Motivs in cm. m = Rand der Hintergrundfläche in Einheiten (nur Kleidung) */
  function layout(D, size) {
    var p = Motif.pad(style()), W = D.S.W + 2 * p, H = D.S.H + 2 * p, k;
    if (isCloth()) { var m = S.out === 'ohne' ? 0 : S.oPad / 100 * Math.max(W, H), o = clothOpts(); if (size) o.size = size; var g = Scene.garment(o), PW = W + 2 * m, PH = H + 2 * m, w = Math.min(S.printW, g.maxW, g.maxH * PW / PH); k = w / PW; return { w: w, h: PH * k, k: k, m: m, p: p, W: PW, H: PH, g: g, cut: w < S.printW - 0.4 }; }
    var r = S.margin / 100 * Math.min(S.wcm, S.hcm); k = Math.min((S.wcm - 2 * r) / W, (S.hcm - 2 * r) / H); return { w: W * k, h: H * k, k: k, m: 0, p: p, W: W, H: H };
  }
  function autoPrint() { if (!isCloth() || !S.printAuto || !shape()) return; var s = shape(), a = s.w * S.stretch / s.h, g = Scene.garment(clothOpts()), hood = S.product === 'hoodie' && S.side === 'vorn' ? 0.42 : 0.7; S.printW = Math.round(Math.min(g.half * 0.5, g.half * hood * a) * 2) / 2; }
  /* Fläche rund um die Form: Farbe, Verlauf, Muster oder eigenes Bild */
  function grund() { return { art: S.out, c1: S.base, c2: S.base2, t1: S.baseT && S.out === 'verlauf', winkel: S.bw, muster: S.bmuster, b: S.ob, k: S.ok }; }
  /* Ist die Fläche an einer Stelle durchsichtig? Dann ist dort das Material zu sehen */
  function klar() { return S.out === 'verlauf' && (S.baseT || S.base2 === 'transparent') || S.out === 'bild' && S.oo < 1; }
  function back(x, X, Y, w, h, r) {
    x.save(); x.beginPath(); if (r && x.roundRect) x.roundRect(X, Y, w, h, r); else x.rect(X, Y, w, h); x.clip(); if (S.out === 'bild' && R.img2) { x.fillStyle = S.base; x.fillRect(X, Y, w, h); var im = Motif.adjust(R.img2, { b: S.ob, k: S.ok, s: S.os, u: S.ou }), q = Motif.imgBox(im, w, h, S.oz, S.ox, S.oy); x.globalAlpha = S.oo; x.imageSmoothingQuality = 'high'; x.drawImage(im, X + q.x, Y + q.y, q.w, q.h); } else Grund.male(x, grund(), X, Y, w, h); x.restore();
  }
  function backKey() { return [S.out, S.base, S.base2, S.baseT, S.bw, S.bmuster, S.oz, S.ox, S.oy, S.ob, S.ok, S.os, S.ou, S.oo, R.img2 && R.img2._id].join(); }
  /* Farbe, die außen an der Form anliegt */
  function aussen() { return S.out === 'muster' ? Grund.paar(grund())[0] : isCloth() && S.out === 'ohne' ? S.gcolor : S.out === 'ohne' ? '#ffffff' : S.out === 'bild' ? null : Grund.stell(S.base, S.ob, S.ok); }

  /* ---------- Formen ---------- */
  function icon(s, cls) {
    if (!s.out) return '<svg viewBox="0 0 10 10" aria-hidden="true"></svg>'; var M = Math.max(s.w, s.h), p = M * 0.02, r = s.eo ? ' fill-rule="evenodd"' : '';
    return '<svg viewBox="' + [-p, -p, s.w + 2 * p, s.h + 2 * p].join(' ') + '" aria-hidden="true"' + (cls ? ' class="' + cls + '"' : '') + '>' + s.out.map(function (d) { return '<path d="' + d + '"' + r + '/>'; }).join('') + '<g class="aus">' + s.a.map(function (d) { return '<path d="' + d + '" fill-rule="evenodd"/>'; }).join('') + (s.b ? '<path d="' + s.b + '" fill-rule="evenodd"/>' : '') + '</g>' + (s.l.length || (s.z || []).length ? '<g class="linie" fill="none">' + s.l.concat(s.z || []).map(function (l) { return '<path d="' + l[0] + '" stroke-width="' + Math.max(l[1], M * 0.006) + '"/>'; }).join('') + '</g>' : '') + (s.disc && s.disc.label ? '<circle class="aus" cx="' + s.disc.cx + '" cy="' + s.disc.cy + '" r="' + s.disc.label + '"/>' : '') + '</svg>';
  }
  function catList(c) { return SHAPES.cat(c); }

  /* ================= Startseite ================= */
  function where(e) { var p = prod(e.product); return p.art === 'wand' ? p.name + ', ' + de(e.wcm) + ' × ' + de(e.hcm) + ' cm' : p.name + ', Größe ' + e.size; }
  function buildStart() {
    var spur = $('#bandspur'), ex = Ideen.examples;
    [0, 1].forEach(function (n) { ex.forEach(function (e, i) { var b = el('button', { type: 'button', class: 'bandbild', tabindex: n ? '-1' : undefined, 'aria-hidden': n ? 'true' : undefined }, '<img src="img/band' + (EN ? '-en' : '') + '/' + e.id + '.jpg" alt=""' + (i > 4 || n ? ' loading="lazy"' : '') + '><span>' + esc(e.title) + '</span><small>' + esc(where(e)) + '</small>'); b.onclick = function () { useExample(e); }; spur.appendChild(b); }); });
    var stop = matchMedia('(prefers-reduced-motion:reduce)').matches, hold = 0, last = 0, pos = 0, knopf = $('#bandstopp');
    function label() { knopf.textContent = stop ? 'Weiterlaufen' : 'Anhalten'; knopf.setAttribute('aria-pressed', String(stop)); } label();
    knopf.onclick = function () { stop = !stop; hold = 0; label(); };
    spur.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') hold = Infinity; }); spur.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') hold = 0; });
    ['touchstart', 'wheel', 'touchmove'].forEach(function (n) { spur.addEventListener(n, function () { hold = performance.now() + 2500; }, { passive: true }); }); spur.addEventListener('focusin', function () { if (spur.matches(':focus-visible') || $(':focus-visible', spur)) hold = Infinity; }); spur.addEventListener('focusout', function () { hold = 0; });
    (function run(now) { var half = spur.scrollWidth / 2, dt = Math.min(60, now - last || 0); last = now; if (!stop && now > hold && !$('#ansicht-start').hidden) { if (Math.abs(pos - spur.scrollLeft) > 3) pos = spur.scrollLeft; pos += dt * 0.045; if (pos >= half) pos -= half; spur.scrollLeft = pos; } else pos = spur.scrollLeft; requestAnimationFrame(run); })(performance.now());
    anleitung();
  }
  /* ---------- Anleitung: Film und Bilder ---------- */
  var BILDER = [['Produkt öffnen', 'Tipp auf „Produkt“. Leinwand, Poster, Acrylglas, Metall oder Shirt stehen zur Wahl.', 'Hand tippt auf die Kachel Poster', 'produkt'], ['Format und Hintergrund', 'Jede Zeile klappt auf und wieder zu. Rechts steht, was gerade gewählt ist.', 'Hand tippt auf die Zeile Hintergrund', 'produkt'], ['Namen eintippen', 'Mindestens drei. Schriftart, Schriftgröße und Schriftfarbe stehen in jeder Zeile.', 'Hand tippt in das Namensfeld', 'namen'], ['Kontur wählen', 'Erst das Thema, dann das Motiv. Mit den Pfeilen blätterst Du weiter.', 'Hand tippt auf den Pfeil neben den Themen', 'kontur'], ['Eigenes Foto', 'Foto hochladen, die Silhouette entsteht von selbst.', 'Aus einem Foto wird eine Silhouette', 'kontur'], ['Farben', '60 fertige Farben aus Epochen, Kunst und Musik. Darunter mischst Du selbst.', 'Hand tippt auf eine Farbvorlage', 'farben'], ['Anordnung', 'Klar, Kontur oder Mosaik. Die Schrift läuft horizontal, vertikal oder in beide Richtungen.', 'Hand tippt auf die Anordnung Mosaik', 'anordnung'], ['Druckdatei speichern', 'Haken setzen, PNG oder SVG laden und an Deine Druckerei schicken.', 'Hand tippt auf PNG speichern', 'datei']];
  function anleitung() {
    $$('[data-bilder]').forEach(function (o) { o.innerHTML = BILDER.map(function (b, i) { return '<li data-nr="' + (i + 1) + '" data-s="' + b[3] + '"><img src="img/anleitung/' + (EN ? 'en-' : '') + (i + 1) + '.webp" alt="' + esc(b[2]) + '" loading="lazy" width="760" height="760"><h4><b>' + (i + 1) + '</b><span>' + b[0] + '</span></h4><p>' + b[1] + '</p></li>'; }).join(''); });
    $$('[data-film]').forEach(function (k) {
      var art = matchMedia('(max-width:700px)').matches ? 'hoch' : 'quer'; k.classList.add(art); k.innerHTML = '<video playsinline preload="none" poster="video/trailer-' + art + (EN ? '-en' : '') + '.webp" aria-label="Trailer: NameYourFrame in 28 Sekunden"></video><button type="button" class="filmstart"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4v16l13-8z"/></svg><span>Trailer, 28 Sekunden</span></button>'; var v = $('video', k), b = $('button', k);
      b.onclick = function () { if (!v.src) v.src = 'video/trailer-' + art + (EN ? '-en' : '') + '.mp4'; b.hidden = true; v.controls = true; $$('video').forEach(function (o) { if (o !== v) o.pause(); }); var p = v.play(); if (p) p.catch(function () { b.hidden = false; }); }; v.addEventListener('ended', function () { v.controls = false; b.hidden = false; $('span', b).textContent = 'Noch einmal'; v.load(); });
    });
    var d = $('#anleitung'); $$('[data-anleitung]').forEach(function (b) { b.onclick = function () { $$('[data-nr]', d).forEach(function (l) { l.classList.toggle('hier', !$('#ansicht-studio').hidden && l.dataset.s === S.step); }); d.showModal(); $('.ainhalt', d).scrollTop = 0; $('#at').focus(); }; }); $('#anleitungzu').onclick = function () { d.close(); }; d.addEventListener('click', function (e) { if (e.target === d) d.close(); }); d.addEventListener('close', function () { $('video', d).pause(); });
    $('#filmnochmal').onclick = function () { go('start'); window.scrollTo({ top: 0, behavior: 'instant' }); if (window.Startfilm) Startfilm.spiel(true); };
  }
  function resetForm() { S.grow = 0; S.stretch = 1; S.tilt = 0; S.flip = false; }
  function pickShape(id) { S.shape = id; S.custom = null; S.fotoInForm = false; S.fw = true; S.liste = ''; var s = SHAPES.get(id); if (s.wort) { S.wt = s.wort.t; S.wf = s.wort.f; S.wb = s.wort.b; } return loadShape().then(function (s) { if (s.disc) S.variant = 'rille'; else if (s.wort) { S.variant = 'kontur'; S.va = 1; } else if (S.variant === 'rille' || S.va) { S.variant = 'klar'; S.va = 0; } suitProduct(); autoPrint(); return s; }); }
  function suitProduct() { if (isCloth() || S.lagefest) return; var s = shape(), q = s.w * S.stretch > s.h * 1.15; if (q !== S.wcm > S.hcm && S.rot === 0) { var t = S.wcm; S.wcm = S.hcm; S.hcm = t; } }
  function applyLook(l) { S.bgT1 = false; S.vt = 'stufe'; S.look = l.id; S.bg1 = l.bg; S.t1 = l.t[0]; S.t2 = l.t[1]; S.t3 = l.t[2]; S.contourC = S.c3 = l.c; S.detC = l.e || l.c; S.fC = S.fE = S.fT = false; S.c2 = S.shC = S.labC = l.t[0]; S.cgC = l.bg; S.bunt = false; S.words.forEach(function (w) { delete w.c; delete w.f; }); }
  /* Vorgabe: schwarze Form, gelbe, weiße und blasse Namen */
  function plainLook() { applyLook(Ideen.muster[0]); S.fF = false; S.font = 'anton'; S.bold = S.italic = false; S.upper = true; S.cn = 1; S.exLook = false; if (!isCloth()) { S.base = '#ffffff'; S.baseT = false; if (S.out === 'verlauf' || S.out === 'muster') S.out = 'farbe'; } }
  function useExample(e) {
    resetForm(); S.lagefest = false; S.margin = 6; S.richtung = 'beides'; S.shape = e.shape; S.custom = null; S.fotoInForm = false; S.font = e.font; S.bold = !!e.bold; S.italic = !!e.italic; S.upper = e.upper !== false; S.words.forEach(function (w) { delete w.s; }); S.bgMode = 'farbe'; S.cn = e.cn || 1; S.contourW = 6; S.cdash = 'voll'; S.sh = !!e.sh; S.cgOn = !!e.cgOn; S.det = 'frei'; S.rot = e.rot || 0; S.lab1 = e.lab ? e.lab[0] : ''; S.lab2 = e.lab ? e.lab[1] : ''; S.wall = [0, 0]; S.pos = { vorn: [0, 0], hinten: [0, 0] };
    S.liste = e.list; if (!own().length) S.words = Ideen.lists[e.list].words.slice(0, 24).map(function (w) { return { t: '', p: w.p }; });
    applyLook(Ideen.looks.filter(function (l) { return l.id === e.look; })[0]); if (e.bunt) spread('bunt'); S.exLook = S.pw = S.fw = true; S.ob = S.ok = 0; S.base2 = ''; S.baseT = false; S.fF = true; setProduct(e.product); S.out = e.out || (isCloth() ? 'ohne' : 'farbe');
    ['wcm', 'hcm', 'room', 'frame', 'base', 'gcolor', 'who', 'build', 'size', 'side'].forEach(function (k) { if (e[k] !== undefined) S[k] = e[k]; }); S.file = S.out === 'ohne' ? 'png' : 'pngbg'; S.printAuto = true;
    loadShape().then(function () { S.variant = e.variant; S.va = 0; autoPrint(); ebeneAusForm(); R.gr = ''; namenListe(); openStudio('namen'); });
  }

  /* ================= Ansichten ================= */
  var KASSE = window.Kasse || null; try { delete window.Kasse; } catch (e) {}
  var VIEWS = ['start', 'studio', 'nutzungsbedingungen', 'ki', 'impressum', 'datenschutz'];
  function show(v) { VIEWS.forEach(function (n) { $('#ansicht-' + n).hidden = n !== v; }); [document.body, document.documentElement].forEach(function (d) { d.classList.toggle('im-studio', v === 'studio'); d.classList.toggle('im-start', v === 'start'); }); }
  function route() {
    var h = decodeURIComponent(location.hash.slice(1)) || 'start', m = h.match(/^studio(?:-([a-z]+|\d))?$/);
    if (m) { if ($('#ansicht-studio').hidden) { show('studio'); document.documentElement.scrollTop = 0; window.scrollTo({ top: 0, behavior: 'instant' }); } var z = ALT[m[1]] || m[1]; loadShape().then(function () { step(ALLE.indexOf(z) >= 0 ? z : 'alle'); }).catch(function (e) { $('#bildunterschrift').textContent = e.message; }); return; }
    if (h !== 'start' && h !== 'studio' && VIEWS.indexOf(h) >= 0) { show(h); window.scrollTo(0, 0); return; }
    show('start'); var t = h !== 'start' && document.getElementById(h); if (t) t.scrollIntoView(); else if (h === 'start') window.scrollTo(0, 0);
  }
  function go(h) { if (location.hash === '#' + h) route(); else location.hash = h; }
  /* Beim Wechsel der Sprache bleibt die Stelle erhalten, der Entwurf ohnehin */
  $$('[data-sprache]').forEach(function (a) { a.addEventListener('click', function (e) { if (a.hasAttribute('aria-current')) { e.preventDefault(); return; } sichern(); e.preventDefault(); location.href = a.getAttribute('href') + location.hash; }); });
  function openStudio(n) { sync(); go('studio-' + n); }
  document.addEventListener('click', function (e) { var a = e.target.closest('a[href^="#"]'); if (a && a.getAttribute('href') === location.hash) { e.preventDefault(); route(); } });
  window.addEventListener('hashchange', route);

  /* ================= Studio ================= */
  /* Breite Fenster: Arbeitsbereich, Namen und Vorschau nebeneinander. Sonst Vorschau oben, Namen nur in Schritt 2 */
  var breit = matchMedia('(min-width:1100px)');
  function plaetze() {
    var box = $('#namenbox'), ziel = breit.matches ? $('#namenplatz2') : $('#namenplatz1'); if (box.parentNode !== ziel) ziel.appendChild(box); box.classList.toggle('kompakt', breit.matches);
    $('#studio').dataset.s = S.step; $('#studio').classList.toggle('wahl', S.step === 'produkt' && !S.pw); requestAnimationFrame(blattStand); var sz = $('#szenenwahl'), z = breit.matches ? $('#buehne') : $(isCloth() ? '#groessenplatz' : '#raumplatz'); if (sz.parentNode !== z) z.appendChild(sz);
  }
  breit.addEventListener('change', function () { if (breit.matches && S.step === 'namen') { go('studio'); } plaetze(); kategorien(); vorschau(R.vor); });
  /* Schmale Fenster: Die Vorschau ist eingeklappt, die gelbe Leiste zeigt ein kleines Bild davon */
  function zu() { return !breit.matches && !R.vor && !document.documentElement.classList.contains('vollbild'); }
  function vorschau(an) { R.vor = !!an; $('#studio').classList.toggle('vzu', !R.vor); var b = $('#vorschauknopf'); b.setAttribute('aria-expanded', String(R.vor)); $('#vorschautext').textContent = R.vor ? 'Vorschau ausblenden' : 'Vorschau anzeigen'; if (shape()) { stage.stop(); redraw(false); } }
  $('#vorschauknopf').onclick = function () { vorschau(!R.vor); };
  /* Tablet: Platz genug, die Vorschau steht von Anfang an offen */
  var tafel = matchMedia('(min-width:600px) and (max-width:1099px) and (min-height:501px)'); tafel.addEventListener('change', function () { vorschau(tafel.matches); }); if (tafel.matches) setTimeout(function () { vorschau(true); }, 0);
  var miniT; function mini(D) {
    clearTimeout(miniT); miniT = setTimeout(function () {
      if (!zu()) return; var c = $('#minibild'), t = document.createElement('canvas'); t.width = c.width; t.height = c.height; var fertigMini = function () { c.getContext('2d').drawImage(t, 0, 0); };
      if (R.view === 'szene') { var o = sceneOpts(D); o.art = artwork(D, 700); var P = Scene.printRect(o), f = Scene.fit(o, t.width, t.height), b = f.base, k = Math.min(t.height / (P.h * 1.35), Math.max(f.k, t.width / b.w)), w = t.width / k, h = t.height / k, X = Math.max(b.x, Math.min(b.x + b.w - w, P.x + P.w / 2 - w / 2)), Y = Math.max(b.y, Math.min(b.y + b.h - h, P.y + P.h / 2 - h / 2)); Scene.paint(t, o, { k: k, x: X, y: Y }).then(fertigMini, function () {}); }
      else { var v = motifView(D), q = v.fit(t.width, t.height); v.paint(t, q); fertigMini(); }
    }, 60);
  }
  /* Szenen und Größen auf schmalen Fenstern: immer zwei, mit Pfeilen vor und zurück */
  function blattBahn() { return isCloth() ? $('#vergleich') : $('#raumwahl'); }
  function blattStand() {
    if (breit.matches) return; var u = blattBahn(), n = u.children.length; if (!n || !u.offsetParent) return; var s = u.scrollWidth / n, i = Math.round(u.scrollLeft / s); $('#blatttitel').textContent = isCloth() ? 'Kleidergröße' : 'Szene'; $('#blattzahl').textContent = (i + 1) + ' und ' + Math.min(n, i + 2) + ' von ' + n;
    $('#blattzurueck').disabled = u.scrollLeft < 8; $('#blattvor').disabled = u.scrollLeft + u.clientWidth > u.scrollWidth - 8; raumbilder(i);
  }
  function blaettern(r) { var u = blattBahn(), s = u.scrollWidth / u.children.length, i = Math.round(u.scrollLeft / s) + r * 2; u.scrollTo({ left: Math.max(0, i * s), behavior: Buehne.ruhig() ? 'auto' : 'smooth' }); }
  $('#blattzurueck').onclick = function () { blaettern(-1); }; $('#blattvor').onclick = function () { blaettern(1); };
  var blattT; ['#raumwahl', '#vergleich'].forEach(function (s) { $(s).addEventListener('scroll', function () { clearTimeout(blattT); blattT = setTimeout(blattStand, 90); }, { passive: true }); });
  /* gewählte Szene in den sichtbaren Ausschnitt holen */
  function blattZu() { if (breit.matches) return; var u = blattBahn(), n = u.children.length, i = [].findIndex.call(u.children, function (l) { return l.getAttribute('aria-pressed') === 'true' || (l.firstChild && l.firstChild.checked); }); if (!n || i < 0 || !u.offsetParent) return; var s = u.scrollWidth / n, j = Math.round(u.scrollLeft / s); if (i < j || i > j + 1) u.scrollLeft = Math.max(0, i - i % 2) * s; blattStand(); }
  /* die beiden sichtbaren Räume mit dem eigenen Motiv an der Wand */
  function raumbilder(i) {
    if (isCloth() || breit.matches) return; var D = current(); if (!D || !D.paths) return; var A = null, basis = JSON.stringify([S.product, S.frame, S.wcm, S.hcm, S.margin, backKey(), style(), sigOf(), S.variant, R.res ? 1 : 0]);
    [i, i + 1].forEach(function (j) { var l = $('#raumwahl').children[j]; if (!l) return; var c = $('canvas', l) || $('span', l).insertBefore(el('canvas', { width: 480, height: 360 }), $('i', l)); if (c._k === basis) return; c._k = basis; A = A || artwork(D, 900); var o = sceneOpts(D), t = document.createElement('canvas'); t.width = c.width; t.height = c.height; o.room = $('input', l).value; o.wall = [0, 0]; o.art = A; var f = Scene.fit(o, t.width, t.height), Q = Scene.printRect(o), k = Math.max(t.width / f.base.w, t.height / f.base.h), oy = f.base.y + f.base.h - t.height / k; f = { k: k, x: f.base.x + f.base.w / 2 - t.width / k / 2, y: Math.max(f.base.y, Math.min(oy, Q.y - Q.h * 0.08)) }; Scene.paint(t, o, f).then(function () { c.getContext('2d').drawImage(t, 0, 0); c.classList.add('da'); }, function () { c._k = ''; }); });
  }
  $('#studio').classList.add('vzu');
  /* Kopf der Kategorie an den oberen Rand holen */
  function hinrollen(n, sanft) {
    var k = $('.schritt[data-s=' + n + ']'), b = sanft && !Buehne.ruhig() ? 'smooth' : 'instant'; if (!k) return; if (breit.matches) { var e = $('#eingaben'), y = k.offsetTop - e.offsetTop - 12, u = y + k.offsetHeight + 24; if (y < e.scrollTop || u > e.scrollTop + e.clientHeight) e.scrollTo({ top: Math.max(0, y), behavior: b }); return; }
    var v = $('#buehne'), K = $('.kopf'), o = v.offsetParent ? v.getBoundingClientRect().height : 0, kopf = K.offsetParent && getComputedStyle(K).position === 'sticky' ? K.offsetHeight : 0; window.scrollTo({ top: Math.max(0, k.getBoundingClientRect().top + window.scrollY - kopf - o - 10), behavior: 'instant' });
  }
  function auf(n) { go(n && n !== 'alle' ? 'studio-' + n : 'studio'); }
  R.gesehen = {};
  function step(n) {
    if (ALLE.indexOf(n) < 0) n = 'alle'; var zuNamen = n === 'namen' && breit.matches; if (zuNamen) n = 'alle'; var was = S.step, moved = was !== n; S.step = n; R.gesehen[was] = R.gesehen[n] = 1; karteZu(); if (n === 'farben') R.gr = '';
    kategorien(moved && step.init); produktZeigen(); plaetze(); $('#buehne').dataset.s = n; if ((moved || !step.init) && SICHT[n]) R.view = SICHT[n]; if (n === 'kontur') { ebeneZeigen(); wordFonts(); } if (n === 'farben' || n === 'namen' || breit.matches) loadPreviewFonts();
    sync(); save(); blattZu(); if (moved || !step.init) { if (n !== 'alle') hinrollen(n, step.init); else if (moved && !breit.matches) hinrollen(was, false); } step.init = 1; if (zuNamen) { var i = S.words.map(function (w) { return !w.t.trim(); }).indexOf(true); hin(Math.max(0, i)); } anordnen();
  }
  /* Kopfzeilen der Kategorien: offen, erledigt, als Nächstes dran */
  var UNTER = { produkt: '', farben: 'vorlage', anordnung: 'art' };
  function kategorien(wechsel) {
    var n = S.step, dran = !S.pw ? 'produkt' : !breit.matches && own().length < MIN ? 'namen' : !S.fw ? 'kontur' : ['farben', 'anordnung', 'datei'].filter(function (k) { return !R.gesehen[k]; })[0];
    $$('.schritt').forEach(function (s) {
      var k = s.dataset.s, on = k === n, b = $('.hauptkopf button', s), l = $('.hauptleib', s), war = !l.hidden; b.setAttribute('aria-expanded', String(on)); s.classList.toggle('offen', on); s.classList.toggle('dran', !on && k === dran); l.hidden = !on;
      if (on && !war) { l.classList.toggle('rein', !!wechsel); var u = k === 'produkt' ? (!S.pw ? 'produktart' : '') : UNTER[k]; $$('details.unter', l).forEach(function (d) { d.open = d.dataset.u === u; }); }
    }); $('.fussleiste').hidden = n === 'alle' || (n === 'produkt' && !S.pw);
  }
  $$('.hauptkopf button').forEach(function (b) { var n = b.id.slice(2); b.onclick = function () { auf(S.step === n ? '' : n); }; });
  $('#fertigknopf').onclick = function () { auf(''); };
  /* Unterpunkte: immer nur einer offen */
  $$('details.unter').forEach(function (d) { d.addEventListener('toggle', function () {
    if (!d.open) return; $$('details.unter[open]', d.parentNode).forEach(function (o) { if (o !== d) o.open = false; }); var u = d.dataset.u; if (u === 'raum' || u === 'groesse') { blattZu(); blattStand(); if (isCloth() && current()) sizes(current()); } if (u === 'raum' || u === 'groesse' || u === 'person') { if (R.view !== 'szene') { R.view = 'szene'; sync(); redraw(true); } }
    var L = d.closest('.hauptleib'); if (L && breit.matches) { var e = $('#eingaben'), y = d.getBoundingClientRect(), r = e.getBoundingClientRect(); if (y.bottom > r.bottom - 8) e.scrollBy({ top: Math.min(y.bottom - r.bottom + 16, y.top - r.top - 8), behavior: Buehne.ruhig() ? 'auto' : 'smooth' }); }
  }); });
  function unter(u) { var d = $('details.unter[data-u=' + u + ']'); if (d) d.open = true; }
  /* Alle Anordnungen berechnen oder nur die schnelle Vorschau */
  function anordnen() { if (fertig()) { if (!R.res || R.sig !== sigOf()) { thumbs(); generate(); } else { redraw(); thumbs(); } } else ensureLive(); }
  $('#zudennamen').onclick = function () { auf('namen'); };
  $('#listeauf').onclick = function () { var f = $('#listenfach'); f.hidden = !f.hidden; this.setAttribute('aria-expanded', String(!f.hidden)); if (!f.hidden) $('#listenfeld').focus({ preventScroll: true }); };
  function listeZu() { $('#listenfach').hidden = true; $('#listeauf').setAttribute('aria-expanded', 'false'); }

  /* ---------- 1 Produkt ---------- */
  PRODUCTS.forEach(function (p) { var b = el('button', { type: 'button', 'data-p': p.id }, bild(p) + '<span>' + p.name + '</span>'); b.onclick = function () { S.pw = true; set('product', p.id); produktZeigen(); plaetze(); kategorien(); unter(isCloth() ? 'stoff' : 'format'); hinrollen('produkt', true); var d = $('details.unter[open] summary', $('#l-produkt')); if (d) d.focus({ preventScroll: true }); }; $('#produktwahl').appendChild(b); });
  function produktZeigen() {
    $$('#produktwahl button').forEach(function (b) { b.setAttribute('aria-pressed', String(S.pw && b.dataset.p === S.product)); }); $('#hgtitel').textContent = isCloth() ? 'Fläche hinter dem Motiv' : 'Hintergrund';
    $('#klartext span').textContent = 'Transparent heißt: Hier wird nichts gedruckt. ' + (isCloth() ? 'Rund um Dein Motiv siehst Du den Stoff.' : S.product === 'acryl' ? 'Rund um Dein Motiv bleibt das Glas durchsichtig.' : S.product === 'metall' ? 'Rund um Dein Motiv siehst Du das blanke Aluminium.' : S.product === 'leinwand' ? 'Rund um Dein Motiv bleibt die Leinwand weiß.' : 'Rund um Dein Motiv bleibt das Papier weiß.');
  }
  Scene.rooms.forEach(function (r) { $('#raumwahl').appendChild(el('label', { title: r.name }, '<input type="radio" name="room" data-k="room" value="' + r.id + '"><span><img src="img/raum/klein/' + r.id + '.webp" alt="" width="360" height="270"><i>' + r.name + '</i></span>')); });
  Scene.sizes.forEach(function (s) { $('#groessen').appendChild(el('label', {}, '<input type="radio" name="size" data-k="size" value="' + s + '"><span>' + s + '</span>')); });
  CLOTH.forEach(function (c) { $('#stoffe').appendChild(el('label', { title: c[1] }, '<input type="radio" name="gcolor" data-k="gcolor" value="' + c[0] + '" aria-label="' + c[1] + '"><span style="background:' + c[0] + '"></span>')); });
  /* Person: Geschlecht, Körpergröße, Figur */
  [['frau', 'Frau'], ['mann', 'Mann']].forEach(function (q) { $('#wahlwho').appendChild(el('label', {}, '<input type="radio" name="who" data-k="who" value="' + q[0] + '"><span><img src="img/person/klein/' + q[0] + '_mittel.webp" alt="" width="240" height="319">' + q[1] + '</span>')); });
  [['klein', 'Klein', .74], ['mittel', 'Mittel', .87], ['gross', 'Groß', 1]].forEach(function (q) { $('#wahlheight').appendChild(el('label', {}, '<input type="radio" name="height" data-k="height" value="' + q[0] + '"><span><svg viewBox="0 0 40 84" aria-hidden="true"><path class="mass" d="M33 82V' + (82 - 78 * q[2]).toFixed(1) + 'M30 82h6M30 ' + (82 - 78 * q[2]).toFixed(1) + 'h6"/><g transform="translate(15 82) scale(' + q[2] + ')"><circle cx="0" cy="-70" r="7.500"/><path d="M-9-59h18l3 27h-5l-2-14v46h-4v-26h-2v26h-4v-46l-2 14h-5z"/></g></svg>' + q[1] + '</span>')); });
  [['schmal', 'Schmal'], ['mittel', 'Mittel'], ['korpulent', 'Korpulent']].forEach(function (q) { $('#wahlbuild').appendChild(el('label', {}, '<input type="radio" name="build" data-k="build" value="' + q[0] + '"><span><img data-figur="' + q[0] + '" alt="" width="240" height="319">' + q[1] + '</span>')); });
  function personen() { $$('[data-figur]').forEach(function (i) { var u = 'img/person/klein/' + S.who + '_' + i.dataset.figur + '.webp'; if (i.getAttribute('src') !== u) i.setAttribute('src', u); }); }
  function setProduct(p) {
    var alt = S.product, warStoff = isCloth(); S.product = p; if (alt === p) return; var cl = isCloth(); if (cl) { S.side = 'vorn'; if (!warStoff) { S.wandOut = S.out; S.out = 'ohne'; if (!S.sizeFix) S.size = Scene.natural[S.who][S.build]; } } else { if (warStoff && S.wandOut) S.out = S.wandOut; var papier = p === 'poster' || p === 'leinwand'; if (S.out === 'ohne' && papier) S.out = 'farbe'; else if (!papier && S.out === 'farbe' && S.base === '#ffffff' && !S.ob && !S.ok) S.out = 'ohne'; if (S.out === 'bild' && !R.img2) S.out = papier ? 'farbe' : 'ohne'; }
    S.file = S.out === 'ohne' ? 'png' : 'pngbg'; autoPrint();
  }
  /* Formate als Auswahlliste, dazu hoch oder quer. Eigene Maße nur auf Wunsch */
  function formats() {
    if (isCloth()) return; var w = $('#formatwahl'), quer = S.wcm > S.hcm, lo = Math.min(S.wcm, S.hcm), hi = Math.max(S.wcm, S.hcm), k = S.product + quer; function mass(q) { return quer ? de(q.h) + ' × ' + de(q.b) : de(q.b) + ' × ' + de(q.h); }
    if (w._k !== k) { w._k = k; w.innerHTML = ''; formatliste(S.product).forEach(function (g) { var o = el('optgroup'); o.label = g[0]; g[1].forEach(function (q) { var p = el('option'); p.value = q.b + 'x' + q.h; p.textContent = mass(q) + ' cm' + (q.n ? ', ' + q.n : ''); o.appendChild(p); }); w.appendChild(o); }); var e = el('option'); e.value = 'eigen'; e.textContent = 'Eigenes Format'; w.insertBefore(e, w.firstChild); }
    var v = lo + 'x' + hi, da = $$('option', w).some(function (o) { return o.value === v; }), eigen = !da || R.eigenmass; w.value = eigen ? 'eigen' : v; $('#eigenmass').hidden = !eigen; $('#lage').hidden = lo === hi; $$('#lage input').forEach(function (i) { i.checked = (i.value === 'quer') === quer; });
  }
  $('#formatwahl').onchange = function () { if (this.value === 'eigen') { R.eigenmass = true; sync(); $('#eigenmass input').focus({ preventScroll: true }); return; } R.eigenmass = false; var q = this.value.split('x').map(Number), quer = S.wcm > S.hcm; S.wcm = quer ? q[1] : q[0]; S.hcm = quer ? q[0] : q[1]; R.view = 'szene'; changed(); };
  $('#lage').onchange = function (e) { var quer = e.target.value === 'quer'; S.lagefest = true; if (quer !== S.wcm > S.hcm) { var t = S.wcm; S.wcm = S.hcm; S.hcm = t; } R.view = 'szene'; changed(); };
  function placements() { // übliche Lagen auf dem Stoff
    var b = $('#lagen'), g = Scene.garment(clothOpts()), l = S.side === 'vorn' ? [['Brust', 0, 0, 0], ['Kleines Logo', 9, g.half * 0.19, S.product === 'tshirt' ? 1 : 0], ['Tiefer', 0, 0, 8]] : [['Oben', 0, 0, 0], ['Mitte', 0, 0, S.product === 'hoodie' ? 4 : 9], ['Nacken', 9, 0, -20], ['Unten', 20, 0, 40]], key = S.side + S.product; if (b._k === key) return; b._k = key; b.innerHTML = ''; l.forEach(function (q) { var k = el('button', { type: 'button', class: 'knopf rand klein' }, q[0]); k.onclick = function () { if (q[1]) { S.printW = q[1]; S.printAuto = false; } else { S.printAuto = true; autoPrint(); } S.pos[S.side] = [q[2], q[3]]; clampPos(); changed(); }; b.appendChild(k); });
  }
  function clampPos() { var D = current(); if (!D || !isCloth()) return; var m = layout(D), o = clothOpts(); o.artW = m.w; o.artH = m.h; var g = Scene.garment(o); S.pos[S.side] = [Math.round(g.dxcm * 10) / 10, Math.round(g.dycm * 10) / 10]; return g; }
  $('#wandmitte').onclick = function () { S.wall = [0, 0]; changed(); };
  /* zehn fertige Hintergründe */
  Grund.muster.forEach(function (m) { var b = el('button', { type: 'button', 'data-m': m[0] }, '<canvas width="200" height="160"></canvas><span>' + m[1] + '</span>'); b.onclick = function () { set('bmuster', m[0]); }; $('#musterwahl').appendChild(b); });
  function musterBilder() { var k = [S.base, S.base2, S.ob, S.ok].join(), box = $('#musterwahl'); $$('button', box).forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.m === S.bmuster)); }); if (box._k === k || S.out !== 'muster') return; box._k = k; $$('button', box).forEach(function (b) { var o = grund(); o.art = 'muster'; o.muster = b.dataset.m; Grund.male($('canvas', b).getContext('2d'), o, 0, 0, 420, 420); }); }

  /* ---------- 3 Kontur ---------- */
  var ebene = { cat: '', g: '' };
  /* Formen: erst das Thema, dann das Motiv, dann die Ansicht. Alles andere verschwindet */
  var KACHEL = { musik: 'gitarre', tiere: 'katze-1', familie: 'herz', genuss: 'wein-rot', wort: 'w-home', film: 'klappe', buch: 'buchoffen', reise: 'koffer', fahrzeuge: 'auto-sport', sport: 'fussballer', natur: 'baum', hobby: 'werkzeug' };
  function ebeneAusForm() { var s = SHAPES.get(S.shape); ebene = S.shape === 'eigene' ? { cat: 'foto', g: '' } : S.shape === 'text' ? { cat: 'eigen', g: '' } : s && S.fw ? { cat: s.cat, g: s.g && SHAPES.group(s).length > 1 ? s.g : '' } : { cat: '', g: '' }; }
  function ebeneWahl(c, g) { ebene = { cat: c, g: g || '' }; $('#formsuche').value = ''; ebeneZeigen(); if (c) $('#pfadtitel').focus({ preventScroll: true }); else $('#formsuche').blur(); }
  $$('.eigenwahl button').forEach(function (b) { b.onclick = function () { ebeneWahl(ebene.cat === b.dataset.e ? '' : b.dataset.e); if (ebene.cat === 'eigen' && matchMedia('(pointer:fine)').matches) $('#textform').focus({ preventScroll: true }); }; });
  function catName(c) { return c === 'foto' ? 'Eigenes Foto' : c === 'eigen' ? 'Eigener Text' : SHAPES.cats.filter(function (q) { return q[0] === c; })[0][1]; }
  var gitterJob = 0;
  function kachel(box, s, name, zahl, an, cb) { var b = el('button', { type: 'button', 'data-id': s && s.id, 'aria-pressed': an === null ? undefined : String(an) }, (s ? icon(s) : '') + '<span>' + esc(name) + '</span>' + (zahl ? '<small>' + zahl + '</small>' : '')); b.onclick = cb; box.appendChild(b); return b; }
  function ebeneZeigen() {
    var q = $('#formsuche').value.trim().toLowerCase(), box = $('#formgitter'), j = ++gitterJob, c = ebene.cat, extra = c === 'foto' || c === 'eigen', G = ebene.g && SHAPES.groups[ebene.g];
    $$('.eigenwahl button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.e === c)); }); $('#pfad').hidden = !c || !!q || extra; $('#suchzeile').hidden = extra && !q; $('#formsuche').hidden = !!c && !q; $('#fotoebene').hidden = c !== 'foto' || !!q; $('#wortebene').hidden = c !== 'eigen' || !!q; $('#formreihe').hidden = extra && !q; box.dataset.e = q ? 'suche' : G ? 'ansicht' : c ? 'motiv' : 'thema'; if (c === 'eigen') loadWordFonts();
    if (c) { $('#pfadtitel').textContent = G ? G[0].gn : extra ? '' : catName(c); $('#pfadzurueck').textContent = G ? catName(c) : 'Alle Themen'; } if (extra && !q) return;
    var lade = q ? SHAPES.all() : c ? SHAPES.cat(c) : SHAPES.start(); if (!box.children.length) box.innerHTML = '<p>Formen werden geladen …</p>';
    lade.then(function () {
      if (j !== gitterJob) return; box.innerHTML = ''; box.scrollLeft = 0;
      if (!q && !c) { SHAPES.cats.forEach(function (t) { var s = SHAPES.get(S.shape); kachel(box, SHAPES.get(KACHEL[t[0]]), t[1], '', S.fw && !!s && s.cat === t[0], function () { ebeneWahl(t[0]); }); }); reiheZu(); return; }
      if (G) { G.forEach(function (s) { kachel(box, s, s.name, '', s.id === S.shape && S.fw, function () { choose(s.id, true); }); }); reiheZu(); return; }
      var l = q ? SHAPES.list.filter(function (s) { return (s.name + ' ' + (s.gn || '') + ' ' + (s.tip || '') + ' ' + catName(s.cat)).toLowerCase().indexOf(q) >= 0; }) : SHAPES.list.filter(function (s) { return s.cat === c; }); l = SHAPES.tiles(l); if (!l.length) { box.innerHTML = '<p>Dazu gibt es noch keine Form. Nimm ein eigenes Foto oder einen eigenen Text.</p>'; reiheStand(); return; }
      l.forEach(function (s) { var H = SHAPES.group(s), n = H ? H.length : 0, an = S.fw && (s.id === S.shape || !!(H && H.some(function (v) { return v.id === S.shape; }))); kachel(box, an && n > 1 ? SHAPES.get(S.shape) : s, n > 1 ? s.gn : s.name, n > 1 ? n + (s.g === 'land' ? ' Länder' : s.g === 'kontinent' ? '' : ' Ansichten') : '', an, function () { if (n > 1) { ebeneWahl(s.cat, s.g); if (!an) choose(s.id); } else { if (q) { ebene = { cat: s.cat, g: '' }; $('#formsuche').value = ''; } choose(s.id, true); } }); }); reiheZu();
    }).catch(function (e) { if (j === gitterJob) box.innerHTML = '<p>' + esc(e.message) + '. Prüfe Deine Internetverbindung.</p>'; });
  }
  /* Es ist immer nur eine Reihe zu sehen, Pfeile und Pfeiltasten blättern */
  function reiheMass() { var b = $('#formgitter'), n = b.children.length, w = n > 1 ? b.children[1].offsetLeft - b.children[0].offsetLeft : b.clientWidth; return { b: b, n: n, w: w, sicht: Math.max(1, Math.round((b.clientWidth + 10) / (w || 1))) }; }
  function reiheStand() { var m = reiheMass(), i = Math.round(m.b.scrollLeft / (m.w || 1)), e = Math.min(m.n, i + m.sicht), t = $('#reihenzahl'), P = $$('#formreihe .blatt'); if (!m.b.offsetParent) return; var nur = m.n <= m.sicht || !m.b.querySelector('button'); t.textContent = nur ? '' : (i + 1) + '–' + e + ' von ' + m.n; $('#formreihe').classList.toggle('ganz', nur); P[0].disabled = m.b.scrollLeft < 6; P[1].disabled = m.b.scrollLeft + m.b.clientWidth > m.b.scrollWidth - 6; }
  function reiheZu() { var m = reiheMass(), i = [].findIndex.call(m.b.children, function (k) { return k.getAttribute('aria-pressed') === 'true'; }); m.b.scrollLeft = i < m.sicht ? 0 : Math.floor(i / m.sicht) * m.sicht * m.w; reiheStand(); }
  function reiheBlatt(r) { var m = reiheMass(), i = Math.round(m.b.scrollLeft / m.w); m.b.scrollTo({ left: Math.max(0, (i + r * m.sicht) * m.w), behavior: Buehne.ruhig() ? 'auto' : 'smooth' }); }
  $$('#formreihe .blatt').forEach(function (b) { b.onclick = function () { reiheBlatt(+b.dataset.r); }; });
  (function () { var b = $('#formgitter'), t; b.addEventListener('scroll', function () { clearTimeout(t); t = setTimeout(reiheStand, 80); }, { passive: true }); window.addEventListener('resize', reiheStand);
    b.addEventListener('keydown', function (e) { var r = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!r) return; var k = r > 0 ? document.activeElement.nextElementSibling : document.activeElement.previousElementSibling; e.preventDefault(); if (k && k.parentNode === b) { k.focus({ preventScroll: true }); k.scrollIntoView({ inline: 'nearest', block: 'nearest', behavior: Buehne.ruhig() ? 'auto' : 'smooth' }); } }); })();
  $$('.themen').forEach(function (b) { b.onclick = function () { ebeneWahl(''); }; });
  $('#pfadzurueck').onclick = function () { if (ebene.g) ebeneWahl(ebene.cat); else ebeneWahl(''); };
  $('#formsuche').addEventListener('input', function () { clearTimeout(ebeneZeigen.t); ebeneZeigen.t = setTimeout(ebeneZeigen, 180); });
  function mark() { $$('#formgitter button[data-id]').forEach(function (b) { if (!b.hasAttribute('aria-pressed')) return; var s = SHAPES.get(b.dataset.id), G = ebene.g ? null : SHAPES.group(s); b.setAttribute('aria-pressed', String(S.fw && (s.id === S.shape || !!(G && G.some(function (q) { return q.id === S.shape; }))))); }); }
  function choose(id, zu) { var alt = SHAPES.get(S.shape), neu = SHAPES.get(id); if (S.exLook && alt !== neu && !(alt && alt.g && alt.g === neu.g)) plainLook(); pickShape(id).then(function () { mark(); welten.k = ''; platzhalter(); changed(true); if (zu) konturFertig(); }).catch(function (e) { $('#bildunterschrift').textContent = e.message; }); }
  /* Kontur gewählt: Die Kategorie klappt zu, die Übersicht ist wieder da */
  function konturFertig() { clearTimeout(konturFertig.t); konturFertig.t = setTimeout(function () { if (S.step === 'kontur') auf(''); }, 320); }
  function readImage(f, max) { return createImageBitmap(f, { imageOrientation: 'from-image' }).catch(function () { return Scene.load(URL.createObjectURL(f)); }).then(function (b) { var k = Math.min(1, max / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(b.width * k)); c.height = Math.max(1, Math.round(b.height * k)); var x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(b, 0, 0, c.width, c.height); c._id = Date.now() + '' + Math.random(); return c; }); }

  /* eigenes Foto: hochladen, freistellen, fertig */
  var fotoJob = 0;
  /* Vor dem ersten eigenen Bild bestätigen, dass es verwendet werden darf. Gilt bis zum Neuladen der Seite, wird nicht gespeichert. */
  var rechteOk = false, rechteFuer = null, rechteDlg = $('#rechte');
  function rechteFragen(inp) { rechteFuer = inp; $('#rechtefehler').textContent = ''; $('#rechteja').checked = rechteOk; $('#rechteweiter').textContent = !inp ? 'Verstanden' : inp.files && inp.files.length ? 'Bild verwenden' : 'Bild auswählen'; $('#rechtehaken').hidden = $('#rechtenein').hidden = !inp; rechteDlg.showModal(); $('#rt').focus(); }
  ['#eigeneform', '#bilddatei', '#hintergrunddatei'].forEach(function (id) {
    var inp = $(id); inp.addEventListener('click', function (e) { if (!rechteOk) { e.preventDefault(); rechteFragen(inp); } });
    inp.addEventListener('change', function (e) { if (!rechteOk) { e.stopImmediatePropagation(); if (inp.files.length) rechteFragen(inp); } });
  });
  $$('[data-rechte]').forEach(function (b) { b.onclick = function () { rechteFragen(null); }; });
  $('#rechteja').onchange = function () { if (this.checked) $('#rechtefehler').textContent = ''; };
  $('#rechtenein').onclick = function () { rechteDlg.close(); };
  rechteDlg.addEventListener('close', function () { if (rechteFuer && !rechteOk) rechteFuer.value = ''; rechteFuer = null; });
  $('#rechteform').addEventListener('submit', function (e) {
    e.preventDefault(); var inp = rechteFuer; if (!inp) { rechteDlg.close(); return; }
    if (!$('#rechteja').checked) { $('#rechtefehler').textContent = 'Hochladen nur nach Bestätigung und Anerkennung der Nutzungsbedingungen möglich.'; $('#rechteja').focus(); return; }
    rechteOk = true; rechteDlg.close(); if (inp.files.length) inp.dispatchEvent(new Event('change', { bubbles: true })); else inp.click();
  });
  $('#eigeneform').addEventListener('change', function () {
    var f = this.files[0], m = $('#formmeldung'), j = ++fotoJob; this.value = ''; if (!f) return; $('#fotostand').hidden = false; $('#umrissknopf').hidden = $('#gesichtknopf').hidden = $('#fotogesicht').hidden = $('#fotohinter').hidden = $('#fotofertig').hidden = true; m.className = 'meldung'; m.textContent = 'Foto wird geöffnet …';
    var lauf = $('#fotolauf'), t0 = 0, tick = 0; lauf.hidden = false; lauf.removeAttribute('value');
    function weg() { clearInterval(tick); lauf.hidden = true; }
    readImage(f, 3000).then(function (c) { scan(c, true); return Eigen.open(c, 'Eigenes Foto', function (s, v) {
      if (j !== fotoJob) return; if (s === 'laden') { m.textContent = 'Der Freisteller wird einmalig geladen, etwa 46 MB …'; if (v !== undefined) lauf.value = v * 0.5; return; }
      m.textContent = 'Die Silhouette entsteht. Das dauert je nach Gerät 5 bis 30 Sekunden …'; if (!t0) { t0 = Date.now(); tick = setInterval(function () { lauf.value = 0.5 + 0.48 * (1 - Math.exp(-(Date.now() - t0) / 9000)); }, 200); }
    }, function (s) { if (j !== fotoJob || Eigen.gemalt() || S.shape !== 'eigene' || dlg.open || !s) return; takeOwn(s); fertigText(); gesichtStand(); }); }).then(function (s) {
      if (j !== fotoJob) return; weg(); scan(null); if (!s) throw new Error('kein Umriss'); resetForm(); takeOwn(s); fertigText(); $('#umrissknopf').hidden = $('#fotohinter').hidden = $('#fotofertig').hidden = false; gesichtStand();
    }).catch(function (e) { if (j !== fotoJob) return; weg(); scan(null); console.warn(e); m.className = 'meldung fehler'; m.textContent = 'In diesem Bild ist kein klares Motiv zu finden. Nimm ein Foto, auf dem es ganz zu sehen ist.'; });
    function fertigText() {
      if (Eigen.art() === 'ersatz') m.textContent = 'Der Freisteller läuft in diesem Browser nicht. Der Umriss wurde nach der Hintergrundfarbe gezeichnet, bessere ihn mit dem Pinsel nach.';
      else if (Eigen.art() === 'foto' && !Eigen.fertig() && Eigen.feiner()) m.textContent = 'Deine Silhouette steht. Ein zweiter Durchgang schärft gerade noch die Kanten …';
      else m.textContent = [Eigen.beschnitten() ? 'Fertig. Das Motiv reicht bis an den Bildrand, dort endet der Umriss gerade.' : 'Fertig. Die Silhouette ist jetzt Deine Form.', Eigen.teile() ? 'Auf Augen, Nase, Mund und Ohren steht kein Name.' : Eigen.art() === 'foto' ? 'Ist ein Tier auf dem Foto? Dann tipp Augen, Nase, Mund und Ohren selbst an.' : ''].join(' ').trim();
    }
  });
  $('#fotofertig').onclick = konturFertig;
  function gesichtStand() { var da = Eigen.has() && S.shape === 'eigene', foto = da && Eigen.editorValue('art') !== 'zeichnung'; $('#fotogesicht').hidden = !da || !Eigen.teile(); $('#gesichtknopf').hidden = !foto; $('#fotoaugen').checked = !da || Eigen.editorValue('zeigen'); }
  $('#fotoaugen').onchange = function () { if (!Eigen.has()) return; Eigen.zeigen(this.checked); var s = Eigen.shape(); if (s) takeOwn(s); };
  $('#gesichtknopf').onclick = function () { nachbessern('gesicht'); };
  $('#fotoinnen').onchange = function () { if (!Eigen.has()) return; Eigen.linien(this.checked ? 45 : 0); var s = Eigen.shape(); if (s) takeOwn(s); };
  function takeOwn(s) { S.custom = s; S.shape = 'eigene'; R.s = s; if (S.variant === 'rille' || S.va) { S.variant = 'klar'; S.va = 0; } if (S.det === 'aus') S.det = 'frei'; suitProduct(); autoPrint(); S.fw = true; welten.k = ''; miniOwn(s); if (S.fotoInForm) R.img = Eigen.image(); changed(true); }
  function miniOwn(s) { var c = $('#fotomini'), x = c.getContext('2d'), k = 200 / Math.max(s.w, s.h); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 220, 220); x.setTransform(k, 0, 0, k, 110 - s.w * k / 2, 110 - s.h * k / 2); x.fillStyle = '#1b1a1f'; x.fill(new Path2D(s.out[0]), 'evenodd'); if (s.b) { x.fillStyle = '#fff'; x.fill(new Path2D(s.b), 'evenodd'); } if (s.gf && s.gf.length) { x.clip(new Path2D(s.out[0]), 'evenodd'); s.gf.forEach(function (z) { if (z.t === 'N') return; x.fillStyle = Motif.ton({ bgMode: 'farbe', bg1: '#1b1a1f' }, z.t); x.fill(new Path2D(z.d)); }); } }
  function scan(img) { // Abtasten sichtbar machen
    scan.on = img; var c = $('#fotomini'), x = c.getContext('2d'); if (!img) return; var k = 220 / Math.max(img.width, img.height), w = img.width * k, h = img.height * k, t0 = performance.now(); (function run(now) { if (scan.on !== img) return; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 220, 220); x.drawImage(img, 110 - w / 2, 110 - h / 2, w, h); var y = Buehne.ruhig() ? 110 : 110 + Math.sin((now - t0) / 420) * h / 2; x.fillStyle = 'rgba(255,207,26,.3)'; x.fillRect(110 - w / 2, 110 - h / 2, w, Math.max(0, y - 110 + h / 2)); x.fillStyle = '#ffcf1a'; x.fillRect(110 - w / 2, y - 2, w, 4); requestAnimationFrame(run); })(t0);
  }
  var ed = null, dlg = $('#freisteller');
  var TIPP = { auge: 'Tipp mitten auf ein Auge. Der Kreis soll etwa so groß sein wie das Auge.', nase: 'Tipp mitten auf die Nase.', mund: 'Zieh am Mund entlang, von einem Winkel zum anderen.', ohr: 'Zieh im Ohr von der Spitze zum Kopf.', weg: 'Tipp auf den Teil, der weg soll.' };
  function fArt(a) { var g = a === 'gesicht'; $('#fumriss').hidden = $('#fregler').hidden = g; $('#fgesicht').hidden = !g; $('input[name=fart][value=' + a + ']').checked = true; fTeil(); }
  /* Sind noch keine Teile da, führt der Dialog Schritt für Schritt: beide Augen, Nase, Mund, beide Ohren */
  var REIHE = ['auge', 'auge', 'nase', 'mund', 'ohr', 'ohr'], schritt = -1;
  function weiter() { if (schritt < 0 || Eigen.teile() <= schritt) return; schritt++; if (schritt >= REIHE.length) { schritt = -1; $('#fhinweis').textContent = 'Fertig. Tipp auf Übernehmen.'; return; } $('input[name=fteil][value=' + REIHE[schritt] + ']').checked = true; fTeil(); }
  function fTeil() { var g = !$('#fgesicht').hidden, t = $('input[name=fteil]:checked').value; $('#fhinweis').textContent = (schritt >= 0 ? (schritt + 1) + ' von ' + REIHE.length + ': ' : '') + (schritt === 1 ? 'Tipp jetzt auf das andere Auge.' : schritt === 5 ? 'Zieh jetzt im anderen Ohr.' : TIPP[t]); if (ed) ed.teil(g ? t : ''); }
  function nachbessern(a) { if (!Eigen.has()) return; dlg.showModal(); ed = Eigen.editor($('#fbild'), weiter); schritt = a === 'gesicht' && !Eigen.teile() ? 0 : -1; if (schritt === 0) $('input[name=fteil][value=auge]').checked = true; $('#fschwelle').value = 100 - Eigen.editorValue('T'); $('#fglatt').value = Eigen.editorValue('smooth'); $('#fdetail').value = Eigen.editorValue('det'); $('#floch').checked = Eigen.editorValue('holes'); $('#feins').checked = Eigen.editorValue('one'); $('input[name=fmodus][value="1"]').checked = true; ed.size(+$('#fpinsel').value); fArt(a); }
  $$('input[name=fart]').forEach(function (i) { i.onchange = function () { fArt(i.value); }; }); $$('input[name=fteil]').forEach(function (i) { i.onchange = function () { schritt = -1; fTeil(); }; });
  $('#umrissknopf').onclick = function () { nachbessern('umriss'); };
  $$('input[name=fmodus]').forEach(function (i) { i.onchange = function () { ed && ed.mode(+i.value); }; }); $('#fpinsel').oninput = function () { ed.size(+this.value); }; $('#fschwelle').oninput = function () { ed.set('T', 100 - this.value); }; $('#fglatt').oninput = function () { ed.set('smooth', +this.value); }; $('#fdetail').oninput = function () { ed.set('det', +this.value); }; $('#floch').onchange = function () { ed.set('holes', this.checked); }; $('#feins').onchange = function () { ed.set('one', this.checked); }; $('#fundo').onclick = function () { ed.undo(); }; $('#fneu').onclick = function () { ed.reset(); }; $('#fzu').onclick = function () { dlg.close(); };
  $('#ffertig').onclick = function () { var s = Eigen.shape(); if (!s) return; dlg.close(); takeOwn(s); gesichtStand(); $('#formmeldung').className = 'meldung'; $('#formmeldung').textContent = 'Die neue Silhouette ist übernommen.'; };

  /* Eigenes Wort als Form */
  function wordFonts() { var b = $('#wortschriften'); if (!b.children.length) Motif.formFonts.forEach(function (f) { b.appendChild(el('label', {}, '<input type="radio" name="wf" data-k="wf" value="' + f[0] + '"><span style="font-family:\'W-' + f[0] + '\',Figtree">' + esc(f[1]) + '</span>')); }); }
  function loadWordFonts() { if (loadWordFonts.done) return; loadWordFonts.done = 1; Motif.formFonts.forEach(function (f) { new FontFace('W-' + f[0], 'url(fonts/' + f[0] + '.ttf)').load().then(function (x) { document.fonts.add(x); }).catch(function () {}); }); }
  var wordT; function takeWord(now) { var t = S.wt.trim(); if (!t) { if (now) $('#textform').focus(); return; } clearTimeout(wordT); wordT = setTimeout(function () { Motif.textShape({ t: S.wt, f: S.wf, b: S.wb, s: S.ws }).then(function (s) { if (!s) return; S.custom = s; S.shape = 'text'; R.s = s; S.fotoInForm = false; S.variant = 'kontur'; S.va = 1; suitProduct(); autoPrint(); S.fw = true; welten.k = ''; platzhalter(); changed(true); }).catch(function (e) { $('#bildunterschrift').textContent = e.message; }); }, now ? 0 : 320); }
  function wordLive() { return S.shape === 'text' || /^w-/.test(S.shape); }
  $('#textform').addEventListener('input', function () { S.wt = this.value; if (S.wt.trim()) takeWord(); }); $('#textformknopf').onclick = function () { S.wt = $('#textform').value; if (!S.wt.trim()) { $('#textform').focus(); return; } takeWord(true); konturFertig(); };
  $('#formzurueck').onclick = function () { resetForm(); changed(true); };

  /* ---------- 2 Namen ---------- */
  function parse(txt, p) { return txt.split(/[\n\r;]+/).reduce(function (a, l) { return a.concat(l.indexOf('\t') >= 0 ? l.split('\t') : l.split(',')); }, []).map(function (t) { t = t.replace(/^["'\s•*–-]+|["'\s]+$/g, '').replace(/\s+/g, ' '); var m = t.match(/^([123])[\s.):]+(\S.*)$/); return m ? { t: m[2].slice(0, 60), p: +m[1] } : { t: t.slice(0, 60), p: p }; }).filter(function (w) { return w.t && !/^\d$/.test(w.t); }); }
  /* Ein neues Feld übernimmt Schrift und Farbe vom Feld davor */
  function blank() { var v = S.words[S.words.length - 1], n = S.words.length, w = { t: '', p: n < 2 ? 1 : n < 5 ? 2 : 3 }; if (v) erben(v, w); if (S.vt === 'bunt') { var pal = palette(); w.c = pal[n % pal.length]; w.f = 1; } return w; }
  function erben(v, w) { if (v.f) { w.c = v.c; w.f = 1; } else { delete w.c; delete w.f; } if (v.s) w.s = v.s; else delete w.s; }
  function addWords(l) { var n = 0; l.forEach(function (w) { if (own().length >= MAXW || own().some(function (o) { return o.t.toLowerCase() === w.t.toLowerCase(); })) return; var q = S.words.filter(function (o) { return !o.t.trim(); })[0]; if (!q) { q = blank(); S.words.push(q); } q.t = w.t; if (w.p) q.p = w.p; n++; }); if (own().length === S.words.length && S.words.length < MAXW) S.words.push(blank()); namenListe(); changed(true); return n; }
  function ul() { return $('#namenliste'); }
  function rowOf(w) { return ul().children[S.words.indexOf(w)]; }
  function namenListe() { var u = ul(); u.innerHTML = ''; S.words.forEach(function (w) { u.appendChild(row(w)); }); platzhalter(); count(); }
  var FAMILIE = {}; Motif.fonts.forEach(function (f) { FAMILIE[f.id] = "'F-" + f.id + "',Figtree"; });
  function schriftListe(sel) { Motif.fonts.forEach(function (f) { var o = el('option', { value: f.id }, esc(f.name)); o.style.fontFamily = FAMILIE[f.id]; sel.appendChild(o); }); return sel; }
  /* „Schrift für alle“ ändert nur Namen ohne eigene Schrift. Einzeln gewählte bleiben, ein Link nimmt sie auf Wunsch mit */
  schriftListe($('#schriftalle')).onchange = function () { S.font = this.value; S.fF = true; S.exLook = false; S.words.forEach(zeile); changed(true); };
  $('#schriftauch').onclick = function () { S.words.forEach(function (w) { delete w.s; }); S.words.forEach(zeile); changed(true); };
  var MUELL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13M10 11v5.5M14 11v5.5"/></svg>';
  var TEILE = [['schrift', 'Schriftart', '<i>Aa</i>'], ['groesse', 'Schriftgröße', '<i><b>A</b><b>A</b><b>A</b></i>'], ['farbe', 'Schriftfarbe', '<i></i>']];
  function row(w) {
    var li = el('li'), nr = el('span', { class: 'nr', 'aria-hidden': 'true' }), inp = el('input', { type: 'text', maxlength: 60, autocomplete: 'off', enterkeyhint: 'next' }), g = el('div', { class: 'nkreihe' }), x = el('button', { type: 'button', class: 'minus', title: 'Feld löschen' }, MUELL);
    inp.value = w.t;
    inp.addEventListener('input', function () { var was = !!w.t.trim(); w.t = inp.value; li.classList.toggle('leer', !w.t.trim()); if (!was && w.t.trim() && w === S.words[S.words.length - 1] && S.words.length < MAXW) anhaengen(blank()); if (was !== !!w.t.trim()) S.words.forEach(zeile); count(); tippen(); });
    inp.addEventListener('paste', function (e) { var t = (e.clipboardData || window.clipboardData).getData('text'); if (/[\n\r;\t]|,.*,/.test(t)) { e.preventDefault(); addWords(parse(t, 0)); } });
    inp.addEventListener('keydown', function (e) { var i = S.words.indexOf(w); if (e.key === 'Enter' || e.key === 'ArrowDown') { e.preventDefault(); hin(i + 1, e.key === 'Enter'); } else if (e.key === 'ArrowUp') { e.preventDefault(); hin(i - 1); } else if (e.key === 'Backspace' && !inp.value && i > 0 && S.words.length > MIN) { e.preventDefault(); drop(w); hin(i - 1); } });
    TEILE.forEach(function (t) { var b = el('button', { type: 'button', class: 'nk', 'data-t': t[0], title: t[1] }, t[2] + '<span>' + t[1] + '</span>'); b.onclick = function () { if (karteVon === b) karteZu(true); else nameKarte(w, b, 0, 0, t[0]); }; g.appendChild(b); });
    x.onclick = function () { var i = S.words.indexOf(w); drop(w); hin(Math.min(i, S.words.length - 1), false, true); };
    [nr, inp, g, x].forEach(function (e) { li.appendChild(e); }); return li;
  }
  /* Anzeige einer Zeile aus ihrem Namen aufbauen */
  function zeile(w) {
    var li = rowOf(w); if (!li) return; var i = S.words.indexOf(w), n = i + 1, inp = $('input[type=text]', li), f = farbe(w), leer = !w.t.trim(), v = vorschlag(); li.classList.toggle('leer', leer); li.dataset.p = w.p; $('.nr', li).textContent = n; if (document.activeElement !== inp && inp.value !== w.t) inp.value = w.t; inp.placeholder = v[i % v.length]; inp.setAttribute('aria-label', 'Name ' + n); inp.style.fontFamily = FAMILIE[schrift(w)]; zeigeSchrift(schrift(w));
    li.style.setProperty('--f', f); $$('.nk', li).forEach(function (b, q) { b.setAttribute('aria-label', TEILE[q][1] + ' von Name ' + n); }); $('.nk i', li).style.fontFamily = FAMILIE[schrift(w)]; $$('.nk b', li).forEach(function (b, q) { b.classList.toggle('an', 3 - q === w.p); });
    $('.minus', li).setAttribute('aria-label', 'Feld ' + n + ' löschen'); $('.minus', li).disabled = S.words.length <= 1;
  }
  function platzhalter() { S.words.forEach(zeile); }
  function anhaengen(w) { S.words.push(w); var li = row(w); li.classList.add('neu'); ul().appendChild(li); zeile(w); ans(li); }
  /* nur die Liste rollt, nicht die Seite */
  function ans(li) { var u = ul(), a = li.offsetTop, b = a + li.offsetHeight; if (u.scrollHeight <= u.clientHeight + 2) return; if (b > u.scrollTop + u.clientHeight) u.scrollTo({ top: b - u.clientHeight, behavior: Buehne.ruhig() ? 'auto' : 'smooth' }); else if (a < u.scrollTop) u.scrollTo({ top: a, behavior: 'auto' }); }
  function hin(i, neu, still) { if (i < 0) return; if (i >= S.words.length) { if (!neu || S.words.length >= MAXW) return; anhaengen(blank()); } var li = ul().children[i]; if (!li) return; if (!still) $('input[type=text]', li).focus({ preventScroll: breit.matches }); else $('.minus', li).focus({ preventScroll: true }); ans(li); }
  function drop(w) { var i = S.words.indexOf(w); if (i < 0) return; if (S.words.length <= 1) { w.t = ''; namenListe(); changed(true); return; } var li = rowOf(w); S.words.splice(i, 1); li && li.remove(); platzhalter(); count(); changed(true); }
  $('#namemehr').onclick = function () { if (S.words.length >= MAXW) return; anhaengen(blank()); platzhalter(); count(); changed(true); if (matchMedia('(pointer:fine)').matches) hin(S.words.length - 1); };
  $('#nameweniger').onclick = function () { var l = S.words.filter(function (w) { return !w.t.trim(); }), w = l[l.length - 1] || S.words[S.words.length - 1]; if (S.words.length > 1) drop(w); };
  /* Handy: beim Tippen bleiben nur Vorschau und Feld auf dem Schirm */
  var schmal = matchMedia('(max-width:860px) and (pointer:coarse)'), tippEnde;
  function tippAnsicht(an) { document.documentElement.classList.toggle('tippt', an); }
  /* Tastatur offen? Dann rückt die Fußleiste darüber. Wird sie ohne Verlassen des Feldes geschlossen, kommt alles zurück. */
  var vv = window.visualViewport, hoehe0 = 0, breite0 = 0, tastenAuf = false;
  function tasten() { if (!vv) return; var b = Math.round(vv.width * vv.scale), d = document.documentElement; if (b !== breite0) { breite0 = b; hoehe0 = 0; } hoehe0 = Math.max(hoehe0, vv.height * vv.scale); var u = vv.scale > 1.05 ? 0 : Math.max(0, window.innerHeight - vv.height - vv.offsetTop); var ae = document.activeElement; d.style.setProperty('--tasten', (u > 60 && ae && /^(INPUT|TEXTAREA)$/.test(ae.tagName) ? Math.round(u) : 0) + 'px'); var auf = hoehe0 - vv.height * vv.scale > 130; if (tastenAuf && !auf) tippAnsicht(false); tastenAuf = auf; }
  if (vv) { vv.addEventListener('resize', tasten); vv.addEventListener('scroll', tasten); window.addEventListener('resize', tasten); document.addEventListener('focusout', function () { setTimeout(tasten, 250); }); tasten(); }
  function zeileZeigen(li) { var b = $('#buehne').getBoundingClientRect().bottom, r = li.getBoundingClientRect(); window.scrollBy({ top: r.top - b - 10, behavior: 'instant' }); }
  ul().addEventListener('focusin', function (e) { if (!schmal.matches || e.target.type !== 'text') return; clearTimeout(tippEnde); var li = e.target.closest('li'); tippAnsicht(true); setTimeout(function () { zeileZeigen(li); }, 60); setTimeout(function () { if (document.activeElement === e.target) zeileZeigen(li); }, 420); setTimeout(function () { if (vv && !tastenAuf) tippAnsicht(false); }, 1000); });
  ul().addEventListener('focusout', function () { clearTimeout(tippEnde); tippEnde = setTimeout(function () { var a = document.activeElement; if (!a || !a.closest || !a.closest('#namenliste') || a.type !== 'text') tippAnsicht(false); }, 160); });
  /* beim Tippen sofort zeigen, was geschrieben wird */
  function tippen() { clearTimeout(tippen.t); tippen.t = setTimeout(function () { tippen.an = true; changed(true); tippen.an = false; }, 50); }
  function count() { var a = own().length; $('#namenzahl2').textContent = a ? a : ''; $('#namenzahl').textContent = !a ? 'Grau sind Vorschläge. Schreib einfach darüber.' : a < MIN ? 'Noch ' + (MIN - a) + (MIN - a === 1 ? ' Name' : ' Namen') + ' bis zum Drucken' : a + ' Namen'; }
  /* Schriftfarben: nach Größe, eine für alle oder bunt aus der Palette */
  function spread(how, eine) {
    var l = S.words, pal = how === 'bunt' ? palette() : null; S.vt = how; S.bunt = how === 'bunt';
    if (how === 'eine') { var c = eine || (S.t1 === S.t2 && S.t2 === S.t3 ? S.t1 : farbe(l[0])); S.t1 = S.t2 = S.t3 = c; } else if (how === 'stufe' && S.t1 === S.t2 && S.t2 === S.t3) { var k = Ideen.muster.filter(function (q) { return q.id === S.look; })[0], t = k ? k.t : Farben.passend(S.bg1, aussen()).t; S.t1 = t[0]; S.t2 = t[1]; S.t3 = t[2]; }
    l.forEach(function (w, i) { if (how === 'bunt') { w.c = pal[(i + spread.n) % pal.length]; w.f = 1; } else { delete w.c; delete w.f; } });
  }
  spread.n = 0; $('#buntneu').onclick = function () { spread.n++; spread('bunt'); platzhalter(); changed(false); };
  $('#einzelfarben button').onclick = function () { S.words.forEach(function (w) { delete w.c; delete w.f; }); platzhalter(); changed(false); };
  $('#listeknopf').onclick = function () { var l = parse($('#listenfeld').value, 0); if (l.length) { addWords(l); $('#listenfeld').value = ''; listeZu(); } };
  $('#listendatei').addEventListener('change', function () { var f = this.files[0]; this.value = ''; if (f) f.arrayBuffer().then(function (b) { var t = new TextDecoder('utf-8').decode(b); if (t.indexOf('\ufffd') >= 0) t = new TextDecoder('windows-1252').decode(b); addWords(parse(t, 0)); listeZu(); }); });
  $('#namenleeren').onclick = function () { S.words = felder(FELDER); namenListe(); changed(true); };

  /* ---------- Direkt im Bild ändern: kleine Karte zum angetippten Teil ---------- */
  var karteVon = null;
  function karteZu(zurueck) { var k = $('#karte'); if (k.hidden) return; k.hidden = true; $$('.nk.offen').forEach(function (b) { b.classList.remove('offen'); }); $('#karteninhalt').innerHTML = ''; if (zurueck && karteVon && karteVon.focus) karteVon.focus(); karteVon = null; stage.marke(null); }
  function karteAuf(titel, bau, von, cx, cy) {
    var k = $('#karte'), box = $('#karteninhalt'); karteVon = von || null; $$('.nk.offen').forEach(function (b) { b.classList.remove('offen'); }); if (von && von.classList.contains('nk')) von.classList.add('offen'); $('#kartentitel').textContent = titel; box.innerHTML = ''; bau(box); k.hidden = false; k.classList.remove('da'); void k.offsetWidth; k.classList.add('da');
    if (!breit.matches) { k.style.left = k.style.top = ''; } else { var B = $('#bildflaeche').getBoundingClientRect(), b = k.offsetWidth, r = von && (von.closest('.nkreihe') || von).getBoundingClientRect(), sp = $('#namenplatz2').getBoundingClientRect(), X = r ? (sp.width ? sp.left : r.left) - b - 12 : B.left - b - 12, Y = r ? r.top - 60 : cy - 120; k.style.left = Math.max(12, Math.min(innerWidth - b - 12, X)) + 'px'; k.style.top = Math.max(80, Math.min(innerHeight - k.offsetHeight - 12, Y)) + 'px'; }
    if (!$('input[type=text]', box)) $('#kartentitel').focus({ preventScroll: true });
  }
  $('#kartezu').onclick = function () { karteZu(true); };
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { karteZu(true); vollbild(false); } });
  document.addEventListener('pointerdown', function (e) { if (!$('#karte').hidden && !e.target.closest('#karte') && !e.target.closest('#bildflaeche') && !e.target.closest('.nk')) karteZu(); });
  /* teil: nur Schriftart, Schriftgröße oder Schriftfarbe zeigen. Ohne teil alles, zum Beispiel nach einem Tipp auf den Namen im Bild */
  function nameKarte(w, von, cx, cy, teil) {
    var i = S.words.indexOf(w), v = vorschlag(); loadPreviewFonts(); var name = w.t.trim() || v[i % v.length]; karteAuf(teil ? TEILE.filter(function (q) { return q[0] === teil; })[0][1] + ': ' + name : name, function (box) {
      var t = el('div', { class: 'farbreihe' }), g = el('div', { class: 'segment drei' }), s = el('div', { class: 'kartenschriften' + (teil ? ' hoch' : ''), role: 'group', 'aria-label': 'Schriftart' }), z = el('div', { class: 'zeile' }), weg = el('button', { type: 'button', class: 'textknopf' }, 'Entfernen'), um = el('button', { type: 'button', class: 'textknopf' }, 'Schreibweise ändern'); function zeig(q) { return !teil || teil === q; }
      [[1, 'Groß'], [2, 'Mittel'], [3, 'Klein']].forEach(function (q) { var b = el('button', { type: 'button', 'aria-pressed': String(w.p === q[0]) }, q[1]); b.onclick = function () { w.p = q[0]; $$('button', g).forEach(function (o, i) { o.setAttribute('aria-pressed', String(i + 1 === w.p)); }); zeile(w); male(); changed(true); }; g.appendChild(b); });
      Motif.fonts.forEach(function (f) { var b = el('button', { type: 'button', 'aria-pressed': String(schrift(w) === f.id), title: f.name }, esc(f.name)); b.style.fontFamily = FAMILIE[f.id]; b.onclick = function () { w.s = f.id; S.exLook = false; $$('button', s).forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); }); zeile(w); changed(true); }; s.appendChild(b); });
      function male() { tupfen(t, 'Schriftfarbe', farbe(w), Farben.reihe, function (v) { w.c = v; w.f = 1; zeile(w); male(); changed(false); }); }
      weg.onclick = function () { karteZu(); drop(w); }; um.onclick = function () { karteZu(); var z = function () { hin(S.words.indexOf(w)); }; if (breit.matches) z(); else { go('studio-namen'); setTimeout(z, 160); } };
      if (zeig('schrift')) { if (!teil) box.appendChild(el('p', { class: 'feldname' }, 'Schriftart')); box.appendChild(s); } var an = $('[aria-pressed=true]', s); if (zeig('groesse')) { if (!teil) box.appendChild(el('p', { class: 'feldname' }, 'Schriftgröße')); box.appendChild(g); } if (zeig('farbe')) { if (!teil) box.appendChild(el('p', { class: 'feldname' }, 'Schriftfarbe')); box.appendChild(t); male(); } if (!teil) { z.appendChild(um); z.appendChild(weg); box.appendChild(z); } setTimeout(function () { if (an) s.scrollTop = an.offsetTop - s.offsetTop - 40; }, 0);
    }, von, cx, cy);
  }
  var TEIL = { contourC: 'Silhouettenrand', bg1: 'Füllung', detC: 'Linien im Motiv', labC: 'Etikett', base: 'Hintergrund', gcolor: 'Stofffarbe' };
  function teilKarte(k, cx, cy) {
    karteAuf(TEIL[k], function (box) { var t = el('div', { class: 'farbreihe' }); box.appendChild(t); (function male() { tupfen(t, TEIL[k], k === 'bg1' && S.bgMode === 'ohne' || k === 'base' && S.out === 'ohne' ? 'transparent' : S[k], k === 'gcolor' ? CLOTH.map(function (c) { return c[0]; }) : Farben.reihe, function (v) { if (v !== 'transparent' && k === 'base' && S.out === 'ohne') set('out', 'farbe'); if (v !== 'transparent' && k === 'bg1' && S.bgMode === 'ohne') set('bgMode', 'farbe'); set(k, v); male(); }, k === 'bg1' || k === 'base'); })();
      if (k === 'contourC' || k === 'detC') { var f = k === 'contourC' ? ['contourW', 1, 30, .5] : ['detW', .4, 4, .1], r = el('label', { class: 'regler' }, '<span>' + (k === 'contourC' ? 'Stärke' : 'Dicke der Linien') + '</span><input type="range" min="' + f[1] + '" max="' + f[2] + '" step="' + f[3] + '">'), i = $('input', r); i.value = S[f[0]]; i.addEventListener('input', function (e) { e.stopPropagation(); set(f[0], +i.value); }); box.appendChild(r); }
    }, null, cx, cy);
  }
  /* Was liegt an dieser Stelle des Motivs? */
  var probe = document.createElement('canvas').getContext('2d');
  function treffer(wx, wy) {
    var D = current(), i, st; if (!D) return null; var P = D.paths, G = D.S; st = style();
    for (i = P.length - 1; i >= 0; i--) { var w = P[i], m = Math.min(8, w.cap * 0.12); if (wx > w.x0 - m && wx < w.x1 + m && wy > w.y0 - m && wy < w.y1 + m) return { art: 'name', w: w, rahmen: [w.x0 - 4, w.y0 - 4, w.x1 - w.x0 + 8, w.y1 - w.y0 + 8] }; }
    probe.setTransform(1, 0, 0, 1, 0, 0); var in1 = G.out.some(function (p) { return probe.isPointInPath(p, wx, wy, G.rule); });
    if (in1 && G.disc && G.disc.label) { var c = G.disc.p(G.disc.cx, G.disc.cy); if (Math.hypot(wx - c[0], wy - c[1]) < G.disc.label * (G.u || 1)) return { art: 'labC' }; }
    if (S.det !== 'aus') { if (G.a.some(function (p) { return probe.isPointInPath(p, wx, wy, 'evenodd'); }) || (G.b && probe.isPointInPath(G.b, wx, wy, 'evenodd'))) return { art: 'detC' }; for (i = 0; i < G.l.length; i++) { probe.lineWidth = Math.max(12, G.l[i][1]); if (probe.isPointInStroke(G.l[i][0], wx, wy)) return { art: 'detC' }; } }
    if (S.cn > 0) { probe.lineWidth = 2 * S.contourW + 16; if (G.out.some(function (p) { return probe.isPointInStroke(p, wx, wy); })) return { art: 'contourC' }; }
    return { art: in1 ? 'bg1' : isCloth() ? (S.out === 'ohne' ? 'gcolor' : 'base') : 'base' };
  }
  function tippeAufBild(wx, wy, cx, cy) {
    if (R.view !== 'motiv') { if (isCloth()) teilKarte('gcolor', cx, cy); else karteZu(); return; } var t = treffer(wx, wy); if (!t) return;
    if (t.art === 'name') { var l = own(), v = l.length ? null : vorschlag(), w = S.words.filter(function (q, i) { return (l.length ? q.t.trim().replace(/\s+/g, ' ') : v[i % v.length]) === t.w.raw; })[0]; if (w) { stage.marke(t.rahmen); nameKarte(w, null, cx, cy); } else karteZu(); return; } stage.marke(null); teilKarte(t.art, cx, cy);
  }
  function vollbild(an) { var d = document.documentElement; if (d.classList.contains('vollbild') === an) return; d.classList.toggle('vollbild', an); if (!an && !breit.matches) redraw(false); var b = $('#vollbild'); b.setAttribute('aria-pressed', String(an)); b.setAttribute('aria-label', an ? 'Vorschau wieder klein' : 'Vorschau groß zeigen'); }
  $('#vollbild').onclick = function () { vollbild(!document.documentElement.classList.contains('vollbild')); };

  /* ---------- Farben ---------- */
  /* Vorlagen in vier Gruppen als kleine Vorschau der eigenen Form, daneben „Selbst gestalten“ */
  function welten() {
    var sh = shape(), box = $('#farbwelten'), G = $('#gruppen'); if (!sh) return; if (!G.children.length) Ideen.gruppen.forEach(function (g) { var b = el('button', { type: 'button', role: 'tab', 'data-g': g[0] }, g[1]); b.onclick = function () { R.gr = g[0]; sync(); save(); }; G.appendChild(b); });
    var l = Ideen.muster.filter(function (m) { return m.id === S.look; })[0]; if (!R.gr) R.gr = l ? l.gr : 'klassik'; $$('button', G).forEach(function (b) { b.setAttribute('aria-selected', String(b.dataset.g === R.gr)); });
    var k = R.gr + sh.id + (sh.id === 'eigene' || sh.id === 'text' ? sh.out[0].length : ''); if (welten.k !== k || !box.children.length) {
      welten.k = k; box.innerHTML = ''; var sv = sh.out && sh.out[0].length < 60000 ? icon(sh) : '<svg viewBox="0 0 10 10"><circle cx="5" cy="5" r="4"/></svg>';
      Ideen.muster.filter(function (m) { return m.gr === R.gr; }).forEach(function (l) { var b = el('button', { type: 'button', 'data-look': l.id, style: '--grund:' + l.bg + ';--rahmen:' + l.c + ';--teil:' + l.e }, '<b>' + sv + '<em style="background:' + (l.bg2 ? 'linear-gradient(90deg,' + l.bg + ',' + l.bg2 + ')' : l.bg) + ';font-family:' + FAMILIE[l.font].replace(/"/g, '') + '"><i style="color:' + l.t[0] + '">Ab</i><i style="color:' + l.t[1] + '">Cd</i><i style="color:' + l.t[2] + '">Ef</i></em></b><span>' + esc(l.name) + '</span>'); b.onclick = function () { S.selbst = false; welt(l); }; box.appendChild(b); });
    }
    $$('[data-look]', box).forEach(function (b) { b.setAttribute('aria-pressed', String(!S.selbst && b.dataset.look === S.look)); });
  }
  /* Vorlage: Farben, Randlinien, Schatten und, solange niemand selbst eine Schrift gewählt hat, die passende Schriftart */
  function welt(l) {
    var alt = S.font; applyLook(l); S.cn = l.cn || 1; if (l.c2) S.c2 = l.c2; if (l.c3) S.c3 = l.c3; S.contourW = l.w || 6; S.cw2 = 4; S.cg = 6; S.cdash = l.cdash || 'voll'; S.cgOn = false; S.sh = !!l.sh; if (l.sh) S.shC = l.sh; S.bgMode = l.bg2 ? 'verlauf' : 'farbe'; if (l.bg2) { S.bg2 = l.bg2; S.angle = l.angle || 0; } if (!S.fF) S.font = l.font;
    rahmenPruefen(); S.exLook = false; if (S.step === 'farben') R.view = 'motiv'; platzhalter(); changed(alt !== S.font);
  }
  /* Schriften für die Anzeige: erst die benutzten, in Schritt 2 alle */
  function zeigeSchrift(id) { if (zeigeSchrift[id]) return; zeigeSchrift[id] = 1; var f = Motif.fonts.filter(function (q) { return q.id === id; })[0]; if (f) new FontFace('F-' + f.id, 'url(fonts/' + f.n + '.ttf)').load().then(function (x) { document.fonts.add(x); }).catch(function () {}); }
  function loadPreviewFonts() { Motif.fonts.forEach(function (f) { zeigeSchrift(f.id); }); }
  /* Regler für Fotos: in der Form (i) und rund um die Form (o) */
  $$('[data-foto]').forEach(function (b) { var i = b.dataset.foto === 'i', K = i ? ['io', 'ib', 'ik', 'is', 'iu', 'imgZoom', 'imgX', 'imgY'] : ['oo', 'ob', 'ok', 'os', 'ou', 'oz', 'ox', 'oy']; b.innerHTML = [['Sichtbarkeit', 0, 1, 0.02], ['Helligkeit', -100, 100, 2], ['Kontrast', -100, 100, 2], ['Farbkraft', -100, 100, 2], ['Weichzeichnen', 0, 100, 2], ['Vergrößern', 1, 4, 0.05], ['Links, rechts', 0, 1, 0.01], ['Oben, unten', 0, 1, 0.01]].map(function (q, n) { return '<label class="regler"><span>' + q[0] + '</span><input type="range" min="' + q[1] + '" max="' + q[2] + '" step="' + q[3] + '" data-k="' + K[n] + '"></label>'; }).join('') + '<button type="button" class="textknopf">Regler zurücksetzen</button>'; $('button', b).onclick = function () { var D = defaults(); K.forEach(function (k) { S[k] = D[k]; }); changed(); }; });
  function loadPhoto(inp, meld, then) { $(inp).addEventListener('change', function () { var f = this.files[0], m = $(meld); this.value = ''; if (!f) return; m.className = 'meldung'; m.textContent = 'Bild wird geladen …'; readImage(f, 5000).then(function (c) { then(c); m.textContent = 'Bild übernommen: ' + c.width + ' × ' + c.height + ' Pixel.'; changed(); }).catch(function () { m.className = 'meldung fehler'; m.textContent = 'Dieses Bild kann Dein Browser nicht öffnen. Speichere es als JPG oder PNG und versuche es noch einmal.'; }); }); }
  loadPhoto('#bilddatei', '#bildmeldung', function (c) { R.img = c; S.bgMode = 'bild'; S.fotoInForm = false; }); loadPhoto('#hintergrunddatei', '#hintergrundmeldung', function (c) { R.img2 = c; S.out = 'bild'; S.file = 'pngbg'; R.view = 'szene'; });
  /* Farbreihe: Schwarz bis Weiß, darunter Farben, dann Transparent (wo es geht) und immer das Feld für jede andere Farbe */
  function tupfen(box, label, act, liste, cb, klar) {
    if (!box._t) { box._t = el('div', { class: 'tupfen' }); box._e = el('label', { class: 'eigen' }, '<input type="color" aria-label="' + label + ': eigene Farbe"><span>Eigene Farbe</span>'); box._i = $('input', box._e); box._i.addEventListener('input', function (e) { e.stopPropagation(); box._cb(this.value); }); box._i.addEventListener('change', function (e) { e.stopPropagation(); }); box.appendChild(box._t); }
    box._cb = cb; act = String(act).toLowerCase(); var neu = act !== 'transparent' && liste.indexOf(act) < 0, k = liste.join() + act + !!klar; if (document.activeElement !== box._i && act !== 'transparent') box._i.value = act; if (box._k === k) return; box._k = k; $$('button', box._t).forEach(function (b) { b.remove(); }); if (!box._e.parentNode) box._t.appendChild(box._e);
    liste.concat(klar ? ['transparent'] : [], neu ? [act] : []).forEach(function (c) { var t = c === 'transparent', b = el('button', { type: 'button', class: t ? 'klar' : neu && c === act ? 'meine' : undefined, title: t ? 'Transparent' : undefined, 'aria-label': t ? label + ' transparent' : label + ' ' + c, 'aria-pressed': String(c === act), style: t ? undefined : '--f:' + c }, t ? '<span>Transparent</span>' : ''); b.onclick = function () { cb(c); }; box._t.insertBefore(b, box._e); });
  }
  function farbtafel() {
    var v = S.out === 'verlauf', m = S.out === 'muster', f = S.bgMode === 'verlauf'; $('#basename').textContent = v ? 'Erste Farbe' : m ? 'Grundfarbe' : 'Farbe'; $('#base2name').textContent = m ? 'Farbe des Musters' : 'Zweite Farbe'; $('#okname').textContent = m ? 'Stärke des Musters' : 'Kontrast'; $('#bg1name').textContent = f ? 'Erste Farbe' : S.bgMode === 'bild' ? 'Farbe hinter dem Foto' : 'Farbe'; $('#randname').textContent = S.cn > 1 ? 'Erste Linie' : 'Farbe';
    $$('.farbzeile').forEach(function (z) { var k = z.dataset.farbe, a; if (z.hidden) return; a = k === 'alle' ? S.t1 : k === 'base' && v && S.baseT || k === 'bg1' && f && S.bgT1 ? 'transparent' : k === 'base2' && !S.base2 ? Grund.zweite(S.base, S.out) : S[k];
      tupfen(z, $('span', z).textContent, a, Farben.reihe, function (c) { if (k === 'alle') { if (S.step === 'farben') R.view = 'motiv'; spread('eine', c); S.selbst = S.fT = true; S.look = ''; S.exLook = false; platzhalter(); changed(false); } else set(k, c); }, k === 'base' && !m || k === 'base2' && v || k === 'bg1' && S.bgMode !== 'bild' || k === 'bg2'); });
  }
  function rahmenPruefen() { var a = aussen(); if (a && !S.fC && S.bgMode === 'farbe' && Farben.kontrast(S.bg1, a) < 1.5 && Farben.kontrast(S.contourC, a) < 1.6) S.contourC = Farben.passend(S.bg1, a).c; }
  /* Neue Füllung: Rand, Elemente und Namen ziehen mit, außer sie sind selbst gewählt und noch gut zu sehen */
  function anpassen() {
    var p = Farben.passend(S.bg1, aussen()), g = function (a, m) { return Farben.kontrast(a, S.bg1) >= m; };
    if (!S.fC || !g(S.contourC, 1.3)) { S.contourC = p.c; S.fC = false; } if (!S.fE || !g(S.detC, 2)) { S.detC = p.e; S.fE = false; } if (!S.fT || !g(S.t1, 2.4) || !g(S.t2, 2.4) || !g(S.t3, 2.4)) { S.t1 = p.t[0]; S.t2 = p.t[1]; S.t3 = p.t[2]; S.fT = false; }
    if (!g(S.labC, 2.4)) S.labC = S.t1; S.words.forEach(function (w) { if (w.f && !g(w.c, 2)) { delete w.c; delete w.f; } });
  }
  function checkContrast() {
    var w = $('#kontrast'), g = S.bgMode === 'ohne' ? aussen() : S.bg1, bad = [], K = Farben.kontrast; if (g && !(S.bgMode === 'bild' && R.img)) words().forEach(function (x) { if (K(farbe(x), g) < 1.7) bad.push(x.t); }); w.hidden = !bad.length;
    if (g && !bad.length && S.det !== 'aus' && shape() && (shape().a.length || shape().b || shape().l.length) && K(S.detC, g) < 1.7) { w.hidden = false; w.innerHTML = 'Die Linien im Motiv heben sich kaum ab. <button type="button" class="linkknopf">Passend machen</button>'; }
    if (bad.length) w.innerHTML = (bad.length === 1 ? '„' + esc(bad[0]) + '“ hebt sich' : bad.length + ' Namen heben sich') + ' kaum vom ' + (S.bgMode === 'ohne' ? 'Untergrund' : 'Hintergrund') + ' ab. <button type="button" class="linkknopf">Passend machen</button>';
    if (!w.hidden) $('button', w).onclick = function () { S.fC = S.fE = S.fT = false; S.vt = 'stufe'; S.words.forEach(function (q) { delete q.f; delete q.c; }); if (S.bgMode !== 'ohne') anpassen(); else { var t = Farben.passend(aussen() || '#ffffff').t; S.t1 = t[0]; S.t2 = t[1]; S.t3 = t[2]; } platzhalter(); changed(); };
  }

  /* ---------- Bindung der Felder ---------- */
  var LAYOUT = { richtung: 1, font: 1, bold: 1, italic: 1, upper: 1, gap: 1, repeat: 1, rot: 1, grow: 1, stretch: 1, tilt: 1, flip: 1, det: 1, detW: 1, bogen: 1 };
  function set(k, v) {
    /* Transparent ist überall dort wählbar, wo es eine Fläche gibt */
    if (k === 'base') { if (v === 'transparent') { if (S.out === 'verlauf') { S.baseT = true; if (S.base2 === 'transparent') S.base2 = ''; if (!S.base2) S.base2 = S.base; changed(); return; } k = 'out'; v = 'ohne'; } else S.baseT = false; }
    if (k === 'base2' && v === 'transparent') S.baseT = false;
    if (k === 'bg1') { if (v === 'transparent') { if (S.bgMode === 'verlauf') { S.bgT1 = true; if (S.bg2 === 'transparent') S.bg2 = S.bg1; S.look = ''; S.selbst = true; changed(); return; } k = 'bgMode'; v = 'ohne'; } else S.bgT1 = false; }
    if (k === 'bg2' && v === 'transparent') S.bgT1 = false;
    if (S.step === 'farben' && (k === 'vt' || /^(t[123]|bg[12]|bgMode|angle|contour[CW]|det[CW]?|c2|c3|cn|cdash|cw2|cg|cgOn|cgC|sh[CDA]?|labC)$/.test(k))) R.view = 'motiv';
    if (k === 'vt') { spread(v); S.selbst = true; S.exLook = false; platzhalter(); changed(false); return; }
    if (k === 'product') { setProduct(v); produktZeigen(); } else if (k === 'view') { R.view = v; sync(); stage.stop(); redraw(true); return; } else if (k === 'posX') { S.pos[S.side][0] = v; clampPos(); } else if (k === 'posY') { S.pos[S.side][1] = v; clampPos(); } else S[k] = v;
    if (k === 'size') S.sizeFix = true; if ((k === 'who' || k === 'build') && !S.sizeFix) S.size = Scene.natural[S.who][S.build]; if (k === 'contourC') S.fC = true; if (k === 'detC') S.fE = true; if (/^t[123]$/.test(k)) S.fT = true; if (k === 'printW') S.printAuto = false; else if (/^(who|build|size|side|stretch)$/.test(k) && S.printAuto && k !== 'size') autoPrint();
    /* Szene, Seite, Person und Größe zeigt das Bild sofort */
    if (/^(room|side|size|who|build|height|gcolor|product|out|base|base2|bmuster|bw|frame|wcm|hcm|margin)$/.test(k) && (k === 'room' || S.step === 'produkt')) R.view = 'szene';
    if (k === 'out') { S.file = v === 'ohne' ? 'png' : 'pngbg'; if (v === 'bild' && !R.img2) { sync(); save(); farbtafel(); return; } } if (k === 'room') S.wall = [0, 0]; if (k === 'wcm' || k === 'hcm') S[k] = Math.max(10, Math.min(200, +v || 10)); if (k === 'base' && S.base2 !== 'transparent' && S.out !== 'verlauf') S.base2 = '';
    if (/^(t[123]|bg[12]|bgMode|angle|contour[CW]|det[CW]|c2|c3|cn|cdash|cw2|cg|cgOn|cgC|sh[CDA]?|labC)$/.test(k)) S.selbst = true; if (k === 'bg1') anpassen(); if (/^(gcolor|base|out|product|ob|ok)$/.test(k)) rahmenPruefen(); if (/^(t[123]|bg1|contourC|detC)$/.test(k)) S.look = ''; if (/^(t[123]|bg1|bg2|contourC|detC|bold|italic|base)$/.test(k)) S.exLook = false; if (k === 'bgMode' && v === 'verlauf' && (S.bg2 === 'transparent' || Farben.weit(S.bg1, S.bg2) < 16) && !S.bgT1) S.bg2 = Grund.zweite(S.bg1, 'verlauf'); if (/^(t[123]|bg1|bold|italic|upper)$/.test(k)) platzhalter();
    if (k === 'fotoInForm') { if (v) { R.img = Eigen.image(); S.bgMode = 'bild'; S.imgZoom = 1; S.imgX = S.imgY = 0.5; } else S.bgMode = 'farbe'; } if (/^w[fbs]$/.test(k)) { sync(); save(); remember(); if (wordLive() || S.wt.trim()) takeWord(); return; }
    changed(!!LAYOUT[k] || k === 'product');
  }
  function turnTip() { var p = $('#drehtipp'); p.hidden = true; if (isCloth() || S.rot || S.tilt || !shape()) return; var s = shape(), a = s.w * S.stretch / s.h, f = S.wcm / S.hcm, now = Math.min(1, a / f, f / a), t = Math.min(1, 1 / a / f, f * a); if (t > now * 1.7) { p.hidden = false; p.innerHTML = 'Gedreht füllt die Form dieses Format viel besser aus. <button type="button">Motiv drehen</button>'; $('button', p).onclick = function () { S.rot = 90; changed(true); }; } }
  function onField(e) {
    var t = e.target, k = t.dataset && t.dataset.k; if (!k) return; var txt = t.type === 'text'; if (t.type === 'number' && e.type === 'input') return; if (t.type !== 'number' && e.type === 'change' && t.type !== 'select-one') return; if (t.type === 'select-one' && e.type === 'input') return;
    var v = t.type === 'checkbox' ? t.checked : t.type === 'range' || t.dataset.t === 'n' ? parseFloat(String(t.value).replace(',', '.')) : t.value; if (t.type === 'number' && !(v > 0)) { sync(); return; } if (txt) { S[k] = v; changed(); return; } set(k, v);
  }
  document.addEventListener('input', onField); document.addEventListener('change', onField);
  $('#innenan').onchange = function () { set('det', this.checked ? 'frei' : 'aus'); };
  function sync() {
    if (!shape()) return; var V = {}, cl = isCloth(), s = shape(); for (var k in S) V[k] = S[k]; V.view = R.view; V.art = cl ? 'kleidung' : 'wand'; V.flaeche = String(cl && S.out !== 'ohne'); V.datei = S.file === 'png' || S.file === 'pngbg' ? 'pixel' : 'x'; V.posX = S.pos[S.side][0]; V.posY = S.pos[S.side][1];
    if (cl) { var D = current(), m = D && layout(D), o = clothOpts(); if (m) { o.artW = m.w; o.artH = m.h; } var g = Scene.garment(o); $$('input[data-k=printW]').forEach(function (i) { i.max = g.maxW; }); V.printW = Math.min(S.printW, g.maxW); var X = $('#posX'), Y = $('#posY'); X.min = -Math.round(g.maxDx * 2) / 2; X.max = Math.round(g.maxDx * 2) / 2; Y.min = Math.floor(g.minDy * 2) / 2; Y.max = Math.ceil(g.maxDy * 2) / 2; V.posX = g.dxcm; V.posY = g.dycm; $('#posXtext').textContent = Math.abs(g.dxcm) < 0.3 ? 'mittig' : de(Math.abs(g.dxcm)) + ' cm ' + (g.dxcm < 0 ? 'links' : 'rechts'); $('#posYtext').textContent = de(Math.max(0, g.fromNeck)) + ' cm unter dem Kragen';
      if (m) $('#drucktipp').textContent = 'Druck: ' + de(m.w) + ' × ' + de(m.h) + ' cm'; var M = Scene.chart[S.product][S.size]; $('#massegroesse').textContent = S.size + ' ist flach liegend ' + de(M[0]) + ' cm breit und ' + de(M[1]) + ' cm lang.'; placements(); personen(); }
    $$('[data-k]').forEach(function (i) { var v = V[i.dataset.k]; if (i.type === 'radio') i.checked = String(v) === i.value; else if (i.type === 'checkbox') i.checked = !!v; else if (document.activeElement !== i || (i.type !== 'number' && i.type !== 'text')) i.value = v; });
    if (document.activeElement !== $('#textform')) $('#textform').value = S.wt; var eigenS = S.words.filter(function (w) { return w.s && w.s !== S.font; }).length, sa = $('#schriftauch'); sa.hidden = !eigenS; sa.textContent = eigenS === 1 ? 'Auch auf den einzeln gewählten Namen anwenden' : 'Auch auf ' + eigenS + ' einzeln gewählte anwenden'; var eigenF = S.vt === 'bunt' ? 0 : S.words.filter(function (w) { return w.f; }).length; $('#einzelfarben').hidden = !eigenF; $('#einzelfarben button').textContent = eigenF === 1 ? 'Einen Namen mit eigener Farbe zurücksetzen' : eigenF + ' Namen mit eigener Farbe zurücksetzen';
    $('#schriftalle').value = S.font; $('#schriftalle').style.fontFamily = FAMILIE[S.font];
    $$('[data-o]').forEach(function (q) { var v = V[q.dataset.o]; if (q._t === undefined) q._t = q.textContent; q.textContent = (q.dataset.o === 'stretch' ? de(v * 100, 0) + ' %' : /^(grow|ob|ok)$/.test(q.dataset.o) ? (v > 0 ? '+' : '') + de(v, 0) : de(v)) + q._t; });
    $$('[data-merken]').forEach(function (i) { i.checked = S.merken; });
    $$('[data-wenn]').forEach(function (b) { var q = b.dataset.wenn.split('='); b.hidden = q[1].split('|').indexOf(String(V[q[0]])) < 0; }); $$('.nurbild').forEach(function (b) { b.hidden = !(S.bgMode === 'bild' && R.img); }); $$('.nuraussen').forEach(function (b) { b.hidden = !R.img2; });
    var teile = s.a.length || s.b || s.l.length; $('#innenan').checked = S.det !== 'aus'; $('#innenteil').hidden = !(teile || s.disc); $('#innenfarbe').hidden = $('#innenstaerke').hidden = S.det === 'aus' || !(teile || s.id === 'schallplatte'); $('#bogenteil').hidden = !(s.bahn && S.det !== 'aus'); $('#etikettteil').hidden = $('#etikettfarbe').hidden = !(s.disc && s.disc.label); $('#fotohinter').hidden = $('#umrissknopf').hidden = $('#fotofertig').hidden = $('#fotolinien').hidden = !(S.shape === 'eigene' && Eigen.has()); gesichtStand(); if (Eigen.has()) $('#fotoinnen').checked = Eigen.editorValue('det') > 0;
    $('#pngbgtext').textContent = cl ? (S.out === 'ohne' ? 'Mit der Stofffarbe, nur zum Ansehen' : 'Das Motiv mit Deiner Fläche dahinter') : 'Für Poster und Leinwand';
    if (S.step === 'farben') welten(); if (S.step === 'farben' || S.step === 'produkt') farbtafel(); werte(); musterBilder(); formats(); turnTip(); checkContrast(); $('#wandmitte').hidden = cl || R.view !== 'szene' || !(Math.abs(S.wall[0]) > 0.5 || Math.abs(S.wall[1]) > 0.5); $('#kitag').hidden = R.view !== 'szene';
    var dw = $('#dpiwahl'), pre = ['100', '150', '200', '300', '400', '600'].indexOf(String(S.dpi)) >= 0 && !dw._own; dw.value = pre ? String(S.dpi) : 'eigen'; $('#dpieigen').hidden = pre; if (KASSE && S.file !== 'szene' && S.file !== 'png') { S.file = 'png'; $('[data-k=file][value=png]').checked = true; } $('#speichern').textContent = KASSE && S.file !== 'szene' ? 'Bestellen' : { png: 'PNG speichern', pngbg: 'PNG speichern', svg: 'SVG speichern', szene: 'JPG speichern' }[S.file];
    var f = MIN - own().length, zu = $('#zuwenig'); zu.hidden = f <= 0; if (f > 0) { zu.innerHTML = (f === MIN ? 'Trag zuerst mindestens drei Namen ein.' : f === 1 ? 'Es fehlt noch ein Name.' : 'Es fehlen noch ' + f + ' Namen.') + ' <button type="button" class="linkknopf">Zu den Namen</button>'; $('button', zu).onclick = function () { go('studio-namen'); }; } var ja = $('#agbja').checked; $('#agbhinweis').hidden = ja; $('#speichern').disabled = $('#weissmaske').disabled = $('#teilen').disabled = f > 0 || !ja || !!generate.sig;
    $('#richtungsteil').hidden = S.variant === 'rille';
    if (fertig()) { variantText(); quality(); }
  }
  /* Was gewählt ist, steht rechts in jeder Kopfzeile */
  function probeF() { return [].slice.call(arguments).map(function (c) { return '<i class="f' + (c === 'transparent' ? ' klar' : '') + '" style="--f:' + (c === 'transparent' ? '#fff' : c) + '"></i>'; }).join(''); }
  function werte() {
    var cl = isCloth(), p = prod(S.product), s = shape(), l = Ideen.muster.filter(function (m) { return m.id === S.look; })[0], cn = CLOTH.filter(function (c) { return c[0] === S.gcolor; })[0], n = own().length, W = {}, mass = de(S.wcm) + ' × ' + de(S.hcm) + ' cm', G = SHAPES.get(S.shape), aus = S.out === 'ohne' ? 'Transparent' : S.out === 'farbe' ? probeF(Grund.stell ? Grund.stell(S.base, S.ob, S.ok) : S.base) : S.out === 'verlauf' ? probeF(S.baseT ? 'transparent' : S.base, S.base2 || Grund.zweite(S.base, 'verlauf')) + 'Verlauf' : S.out === 'muster' ? probeF(S.base) + esc((Grund.muster.filter(function (m) { return m[0] === S.bmuster; })[0] || ['', 'Muster'])[1]) : 'Eigenes Bild';
    function radio(k) { var i = $('input[data-k=' + k + ']:checked'); return i ? esc(i.nextElementSibling.textContent.trim()) : ''; }
    W.produktart = p.name; W.format = mass; W.stoff = probeF(S.gcolor) + (cn ? cn[1] : ''); W.groesse = S.size; W.person = radio('who') + ', ' + radio('build').toLowerCase(); W.druck = de(S.printW) + ' cm'; W.hintergrund = aus; W.rahmen = radio('frame'); W.raum = (Scene.room(S.room) || {}).name || '';
    W.produkt = !S.pw ? 'Was möchtest Du bedrucken?' : p.name + ', ' + (cl ? 'Größe ' + S.size : mass); W.namen = n ? n + (n === 1 ? ' Name' : ' Namen') : 'Mindestens drei eintragen'; W.kontur = !S.fw ? 'Welche Form soll es sein?' : S.shape === 'eigene' ? 'Eigenes Foto' : S.shape === 'text' ? 'Eigener Text: ' + esc(S.wt.trim().replace(/\s+/g, ' ').slice(0, 24)) : G ? esc(G.gn && G.gn !== G.name && SHAPES.group(G) && SHAPES.group(G).length > 1 && G.g !== 'land' && G.g !== 'kontinent' ? G.gn + ', ' + G.name : G.name) : '';
    W.farben = probeF(S.bgMode === 'ohne' ? 'transparent' : S.bg1, S.t1, S.t2, S.t3, S.cn ? S.contourC : S.t1); W.vorlage = l && !S.selbst ? esc(l.name) : 'Eigene Mischung'; W.fuellung = S.bgMode === 'ohne' ? 'Transparent' : S.bgMode === 'bild' ? 'Foto' : S.bgMode === 'verlauf' ? probeF(S.bgT1 ? 'transparent' : S.bg1, S.bg2) : probeF(S.bg1); W.schriftfarben = S.vt === 'bunt' ? 'Bunt gemischt' : S.vt === 'eine' ? probeF(S.t1) : probeF(S.t1, S.t2, S.t3); W.randlinie = !S.cn ? 'Ohne' : probeF.apply(null, [S.contourC, S.c2, S.c3].slice(0, S.cn)); W.linien = S.det === 'aus' ? 'Aus' : probeF(S.detC); W.schatten = S.sh ? probeF(S.shC) : 'Ohne';
    W.anordnung = VARIANTS[S.variant] ? VARIANTS[S.variant][0] + (S.variant === 'rille' ? '' : ', ' + { quer: 'horizontal', hoch: 'vertikal', beides: 'horizontal und vertikal' }[S.richtung]) : ''; W.art = VARIANTS[S.variant] ? VARIANTS[S.variant][0] : ''; W.richtung = radio('richtung'); W.abstand = radio('gap'); W.wiederholen = radio('repeat'); W.formfach = S.tilt || S.flip || S.grow || S.stretch !== 1 ? 'Verändert' : '';
    W.datei = { png: 'PNG, transparent', pngbg: 'PNG mit Hintergrund', svg: 'SVG', szene: 'Bild der Szene' }[S.file] + (S.file === 'png' || S.file === 'pngbg' ? ', ' + S.dpi + ' dpi' : '');
    $$('[data-wert]').forEach(function (e) { var v = W[e.dataset.wert]; if (v === undefined || e._v === v) return; e._v = v; e.innerHTML = v; }); $$('.schritt').forEach(function (e) { e.classList.toggle('fest', { produkt: S.pw, namen: n >= MIN, kontur: S.fw }[e.dataset.s] !== false); }); kategorien();
  }
  function changed(lay, quiet) { try { sync(); } catch (e) { console.error(e); } save(); if (!quiet) remember(); if (lay) { if (fertig()) { if (R.sig !== sigOf()) generate(); else { redraw(); thumbs(); } return; } ensureLive(); } redraw(); if (fertig()) thumbs(); }

  /* ---------- Bühne ---------- */
  var dragFrom = null, stage = Buehne.create({
    onTap: function (x, y, cx, cy) { tippeAufBild(x, y, cx, cy); }, onHover: function (x, y) { return R.view === 'motiv' ? treffer(x, y) : null; },
    box: $('#bildflaeche'), cv: $('#bild'), grip: $('#griff'), label: function (p) { $('#zoomwert').textContent = p + ' %'; $('#zoomminus').disabled = p <= 100; },
    onStart: function () { var D = current(); if (!D) return; if (isCloth()) { clampPos(); dragFrom = S.pos[S.side].slice(); } else dragFrom = S.wall.slice(); dragFrom.w = S.printW; },
    onMove: function (dx, dy, end) { if (!dragFrom) return; if (end) { if (isCloth()) clampPos(); else clampWall(); dragFrom = null; changed(); return; } if (isCloth()) { var x = dragFrom[0] + dx; if (Math.abs(x) < 0.7) x = 0; S.pos[S.side] = [x, dragFrom[1] + dy]; } else S.wall = [dragFrom[0] + dx, dragFrom[1] + dy]; },
    onSize: function (w, end) { if (end) { clampPos(); changed(); return; } var g = Scene.garment(clothOpts()); S.printW = Math.round(Math.min(g.maxW, Math.max(5, w)) * 2) / 2; S.printAuto = false; }
  });
  function sceneFile() { return isCloth() ? 'person/' + S.product + '_' + S.who + '_' + S.build : 'raum/' + S.room; }
  function clampWall() { var o = sceneOpts(current()), P = Scene.placeOnWall(Scene.room(S.room), o.wcm, o.hcm, S.wall), q = Scene.room(S.room).px; S.wall = [(P.x - P.x0) / q, (P.y - P.y0) / q]; }
  $('#zoomplus').onclick = function () { stage.zoom(1.5); }; $('#zoomminus').onclick = function () { stage.zoom(1 / 1.5); }; $('#zoomwert').onclick = function () { stage.reset(true); };
  var art = {};
  /* Motiv (auf Kleidung samt Hintergrundfläche) als Bild, px = längste Seite */
  function artwork(D, px) { var st = style(), m = layout(D), key = JSON.stringify([st, m.m, px, isCloth() && S.out !== 'ohne' ? [backKey(), S.oRund] : 0]); if (art.D === D && art.key === key && art.img === R.img) return art.c; var q = px / Math.max(m.W, m.H), c = document.createElement('canvas'); c.width = Math.round(m.W * q); c.height = Math.round(m.H * q); var x = c.getContext('2d'); if (isCloth() && S.out !== 'ohne') back(x, 0, 0, c.width, c.height, S.oRund / 100 * Math.min(c.width, c.height)); Motif.draw(x, D, st, (m.m + m.p) * q, (m.m + m.p) * q, q); Schutz.auf(c, (m.m + m.p) * q, (m.m + m.p) * q, D.S.W * q, D.S.H * q, zeichenfarben(), kaesten(D)); art = { D: D, key: key, img: R.img, c: c }; return c; }
  function sceneOpts(D) {
    var m = layout(D), o; if (isCloth()) { o = clothOpts(); o.kind = 'person'; o.color = S.gcolor; o.artW = m.w; o.artH = m.h; return o; }
    var f = S.product === 'poster' && S.frame !== 'ohne' ? 2 * Math.max(1.1, Math.min(2.2, Math.min(S.wcm, S.hcm) * 0.03)) : 0; o = { kind: 'wand', product: S.product, room: S.room, frame: S.frame, wall: S.wall, wcm: S.wcm + f, hcm: S.hcm + f, artW: m.w, artH: m.h, back: S.out === 'ohne' ? null : back, klar: klar(), backKey: backKey() }; return o;
  }
  function sceneView(D) {
    return { id: 'szene' + S.product + S.room, fit: function (W, H) { return Scene.fit(sceneOpts(D), W, H, 1); }, rect: function () { return Scene.printRect(sceneOpts(D)); }, move: true, size: isCloth(), hint: function () { return S.step === 'produkt' && S.pw; }, guide: isCloth() ? function () { return Math.abs(S.pos[S.side][0]) < 0.05; } : null,
      paint: function (c, v, fast) { var o = sceneOpts(D), big = Math.max(o.artW, o.artH), px = v.k * (isCloth() ? Scene.printRect(o).cm : Scene.room(S.room).px) * big; o.art = artwork(D, fast && art.c ? Math.max(art.c.width, art.c.height) : SCHARF); return Scene.paint(c, o, v); } };
  }
  /* Raster der Form für die verwaschene Stelle */
  function kaesten(D) {
    if (D._k) return D._k; var q = 96 / Math.max(D.S.W, D.S.H), c = Schutz.mk(D.S.W * q, D.S.H * q), x = c.getContext('2d', { willReadFrequently: true }); x.scale(c.width / D.S.W, c.height / D.S.H); D.S.out.forEach(function (o) { x.fill(o, D.S.rule); }); var p = x.getImageData(0, 0, c.width, c.height).data, a = new Uint8Array(c.width * c.height); for (var i = 0; i < a.length; i++) a[i] = p[i * 4 + 3] > 40 ? 1 : 0; return (D._k = { W: c.width, H: c.height, a: a });
  }
  /* Farben des Motivs, die Grundfarbe zuerst */
  function zeichenfarben() { var l = S.vt === 'bunt' ? palette().slice(0, 4) : [S.t1, S.t2, S.t3]; if (S.bgMode === 'farbe' || S.bgMode === 'verlauf') l.unshift(S.bg1); if (S.bgMode === 'ohne') l.unshift(isCloth() ? S.gcolor : S.out === 'farbe' ? S.base : '#17161b'); return l; }
  var SCHARF = 1000; /* längste Seite des Motivs in jeder Vorschau, in Pixeln */
  /* Motivansicht: die ganze Druckfläche in Einheiten des Motivs */
  function area(D) { var m = layout(D), p = m.p; if (isCloth()) return { x: -p - m.m, y: -p - m.m, w: m.W, h: m.H, panel: S.out !== 'ohne' }; var w = S.wcm / m.k, h = S.hcm / m.k; return { x: D.S.W / 2 - w / 2, y: D.S.H / 2 - h / 2, w: w, h: h, panel: true }; }
  function motifBack(D) { return function (x, v) {
    var a = area(D), W = x.canvas.width, H = x.canvas.height, X = (a.x - v.x) * v.k, Y = (a.y - v.y) * v.k, w = a.w * v.k, h = a.h * v.k; x.setTransform(1, 0, 0, 1, 0, 0); if (isCloth()) { x.fillStyle = S.gcolor; x.fillRect(0, 0, W, H); if (a.panel) back(x, X, Y, w, h, S.oRund / 100 * Math.min(w, h)); return; }
    x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H); x.save(); x.shadowColor = 'rgba(27,26,31,.28)'; x.shadowBlur = 26; x.shadowOffsetY = 8; x.fillStyle = '#fff'; x.fillRect(X, Y, w, h); x.restore();
    if (S.out === 'ohne' || klar()) { if (S.product === 'metall') { x.fillStyle = '#c6c9cc'; x.fillRect(X, Y, w, h); } else { x.save(); x.beginPath(); x.rect(X, Y, w, h); x.clip(); x.fillStyle = S.product === 'acryl' ? '#e2e2e6' : '#efeff1'; for (var i = 0, s = 14; i * s < w; i++) for (var j = 0; j * s < h; j++) if ((i + j) % 2) x.fillRect(X + i * s, Y + j * s, s, s); x.restore(); } } if (S.out !== 'ohne') back(x, X, Y, w, h);
  }; }
  /* Die verwaschene Stelle liegt auch über den Namen, während sie einfliegen */
  function deck(D) { return function (x, v) { var q = v.k, t = Schutz.mk(x.canvas.width, x.canvas.height); Motif.draw(t.getContext('2d'), D, style(), -v.x * q, -v.y * q, q); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(Schutz.fleck(t, -v.x * q, -v.y * q, D.S.W * q, D.S.H * q, zeichenfarben(), kaesten(D)), 0, 0); }; }
  function motifView(D) {
    return { id: 'motiv', fit: function (W, H) { var a = area(D), g = isCloth() && !a.panel ? 0.86 : 0.92, k = Math.min(W * g / a.w, H * g / a.h), w = W / k, h = H / k; return { k: k, x: a.x + a.w / 2 - w / 2, y: a.y + a.h / 2 - h / 2, base: { x: a.x + a.w / 2 - w / 2, y: a.y + a.h / 2 - h / 2, w: w, h: h } }; },
      paint: function (c, v) {
        var x = c.getContext('2d'), q = Math.min(1, SCHARF / (v.k * Math.max(D.S.W, D.S.H))), t = Schutz.mk(c.width * q, c.height * q), k = v.k * q; motifBack(D)(x, v); Motif.draw(t.getContext('2d'), D, style(), -v.x * k, -v.y * k, k); Schutz.auf(t, -v.x * k, -v.y * k, D.S.W * k, D.S.H * k, zeichenfarben(), kaesten(D)); x.setTransform(1, 0, 0, 1, 0, 0); x.imageSmoothingQuality = 'high'; x.drawImage(t, 0, 0, c.width, c.height);
      } };
  }
  var raf = 0, wantFade = false; function redraw(fade) { wantFade = wantFade || fade; if (raf) return; raf = requestAnimationFrame(function () { raf = 0; var f = wantFade; wantFade = false; paint(f); }); }
  function paint(fade) {
    if ($('#ansicht-studio').hidden || !shape()) return; var D = current(); if (!D) return; if (zu()) { stage.stop(); $('#bildflaeche').classList.remove('laedt'); $('#bildunterschrift').textContent = ''; mini(D); if (isCloth()) sizes(D); blattStand(); return; } if (stage.playing()) return; var sz = R.view === 'szene', m = layout(D);
    stage.show(sz ? sceneView(D) : motifView(D), { fade: fade !== false }).then(function () { $('#bildflaeche').classList.remove('laedt'); }, function (e) { $('#bildflaeche').classList.remove('laedt'); $('#bildunterschrift').textContent = e.message; }); $('#bildunterschrift').textContent = ''; if (isCloth()) sizes(D);
  }
  /* Größenvergleich: dieselbe Szene, nur mit anderer Kleidergröße */
  var sizeKey = '', sizeT; function sizes(D) {
    var box = $('#vergleich'), key = JSON.stringify([S.product, S.who, S.build, S.height, S.side, S.pos, S.printW, S.gcolor, backKey(), S.oPad, S.oRund, style(), sigOf(), S.variant, R.img && R.img._id]); if (!box.offsetParent) return; if (!box.children.length) Scene.sizes.forEach(function (s) { var b = el('button', { type: 'button', 'data-g': s }, '<canvas width="240" height="318"></canvas><span>' + s + '</span>'); b.onclick = function () { set('size', s);  }; box.appendChild(b); });
    $$('button', box).forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.g === S.size)); }); if (sizes.g !== S.size) { sizes.g = S.size; requestAnimationFrame(blattZu); } clearTimeout(sizeT); sizeT = setTimeout(function () { if (key === sizeKey) return; sizeKey = key; var A = artwork(D, 1300), l = $$('button', box), i = 0; (function nextOne() { if (sizeKey !== key || i >= l.length) return; var b = l[i++], c = $('canvas', b), o = sceneOpts(D), m = layout(D, b.dataset.g); o.size = b.dataset.g; o.artW = m.w; o.artH = m.h; o.art = A; var t = document.createElement('canvas'); t.width = c.width; t.height = c.height; var f = Scene.fit(o, t.width, t.height); Scene.paint(t, o, f).then(function () { c.getContext('2d').drawImage(t, 0, 0); setTimeout(nextOne, 0); }); })(); }, 420);
  }

  /* ---------- Vorschau und Generieren ---------- */
  var liveT, liveJob = 0;
  function ensureLive() {
    if (!shape()) return; var s = sigOf(); if (R.res && R.sig === s) { redraw(); return; } if (R.liveSig === s && R.live) { redraw(); return; }
    clearTimeout(liveT); Core.cancel('live'); var j = ++liveJob, schnellT = tippen.an, zahl = words().length, dauer = schnellT ? (zahl < 5 ? 300 : zahl < 16 ? 420 : 650) : 1000; liveT = setTimeout(function () { var v = S.variant; Core.generate(Object.assign(cfg(), { ms: dauer, variants: [v], tag: 'live' })).then(function (r) { if (j !== liveJob) return; var first = !R.live || (R.live.S.raw.id !== shape().id), D = r[v] || r[Object.keys(r)[0]]; R.live = D; R.liveSig = s; sync(); if (first && R.view === 'motiv' && !zu() && !$('#ansicht-studio').hidden) { var g = S.step; stage.show(motifView(D), { fade: false }).then(function () { $('#bildflaeche').classList.remove('laedt'); return stage.reveal(D, style(), motifBack(D), 1000, deck(D)); }).then(function () { if (g === S.step) redraw(false); else redraw(); }); } else { stage.stop(); redraw(); } }).catch(function (e) { if (j === liveJob) $('#bildunterschrift').textContent = e.message; }); }, R.live && !schnellT ? 220 : 0);
  }
  var stopCut = null;
  function generate() {
    var s = sigOf(), msgs = ['Namen werden angeordnet …', 'Große Namen bekommen ihren Platz …', 'Lücken werden geschlossen …', 'Gleich fertig …'], i = 0; if (generate.sig === s) return; generate.sig = s; clearTimeout(liveT); liveJob++; stage.stop();
    $('#warten').hidden = false; $('#wartetext').textContent = msgs[0]; if (stopCut) stopCut(); try { stopCut = Buehne.schneiden($('#wartebild'), Motif.prepShape(shape(), form())); } catch (e) { stopCut = null; } clearInterval(generate.t); generate.t = setInterval(function () { i = Math.min(3, i + 1); $('#wartetext').textContent = msgs[i]; }, 1700); $('#neuanordnen').disabled = $('#speichern').disabled = true; $('#vorschauknopf').classList.add('rechnet');
    Core.generate(Object.assign(cfg(), { ms: 5200 })).then(function (r) {
      if (generate.sig !== s) return; R.res = r; R.sig = s; if (!r[S.variant]) S.variant = Object.keys(r)[0]; done(); thumbs(); sync(); var D = r[S.variant]; if (Buehne.ruhig() || zu()) { redraw(); return; }
      stage.show(motifView(D), { fade: false }).then(function () { $('#bildflaeche').classList.remove('laedt'); return stage.reveal(D, style(), motifBack(D), 0, deck(D)); }).then(function (ok) { setTimeout(function () { redraw(true); }, ok && R.view === 'szene' ? 420 : 0); });
    }).catch(function (e) { if (generate.sig !== s) return; done(); sync(); console.warn(e); $('#bildunterschrift').textContent = e.message + ' Wähle eine andere Form oder andere Namen.'; });
    function done() { $('#vorschauknopf').classList.remove('rechnet'); generate.sig = ''; clearInterval(generate.t); if (stopCut) { stopCut(); stopCut = null; } $('#warten').hidden = true; $('#neuanordnen').disabled = $('#speichern').disabled = false; }
  }
  $('#neuanordnen').onclick = function () { S.seed++; thumbs(); generate(); if (!breit.matches && R.vor) window.scrollTo(0, 0); };
  function thumbs() { var sh = shape(), b = $('#variantenwahl'); if (!sh) return; var ks = Core.variantsOf(sh), sig = ks.join() + sh.id, da = R.res && R.sig === sigOf(); b.classList.toggle('laedt', !da); if (b._s !== sig) { b._s = sig; b.onchange = function () { S.va = 0; }; b.innerHTML = ''; b.classList.toggle('vier', ks.length === 4); ks.forEach(function (v) { b.appendChild(el('label', {}, '<input type="radio" name="variant" data-k="variant" value="' + v + '"><span>' + (sh.out && sh.out[0].length < 60000 ? icon(sh) : '') + '<canvas data-v="' + v + '"></canvas>' + VARIANTS[v][0] + '</span>')); }); } if (da) $$('canvas', b).forEach(function (c) { var D = R.res[c.dataset.v]; if (!D) return; var st = style(), q = 420 / Math.max(D.S.W, D.S.H), a = Motif.toCanvas(D, st, q), p = (Motif.pad(st) + 1) * q; Schutz.auf(a, p, p, D.S.W * q, D.S.H * q, zeichenfarben(), kaesten(D)); c.width = a.width; c.height = a.height; c.getContext('2d').drawImage(a, 0, 0); }); $$('[data-k=variant]').forEach(function (i) { i.checked = i.value === S.variant; }); }
  function variantText() {
    $('#variantentext').textContent = VARIANTS[S.variant][1]; var D = R.res && R.sig === sigOf() && R.res[S.variant], f = $('#fehlend'), m = D ? D.used : [], b = D ? D.bad : [], t = '';
    if (m.length) t = (m.length === 1 ? 'Ein Name hat keinen Platz gefunden: ' : m.length + ' Namen haben keinen Platz gefunden: ') + m.slice(0, 6).join(', ') + '. Nimm eine breitere Form, weniger Namen oder misch neu. ';
    if (b.length) t += 'Einige Zeichen gibt es in den Schriften nicht, sie fehlen im Motiv: ' + b.slice(0, 6).join(', ') + '.'; f.hidden = !t; f.textContent = t;
  }

  /* ---------- Herunterladen ---------- */
  function plan(kind) { // Maße der Datei
    var D = current(); if (!D) return null; var m = layout(D), dpc = S.dpi / 2.54, cl = isCloth(), full = !cl && S.crop === 'format', panel = cl && S.out !== 'ohne' && kind === 'pngbg', w = full ? S.wcm + S.bleed / 5 : panel || !cl ? m.w : m.w - 2 * m.m * m.k, h = full ? S.hcm + S.bleed / 5 : panel || !cl ? m.h : m.h - 2 * m.m * m.k, W = Math.max(1, Math.round(w * dpc)), H = Math.max(1, Math.round(h * dpc)), sc = m.k * dpc;
    return { D: D, m: m, W: W, H: H, w: w, h: h, sc: sc, ox: (W - D.S.W * sc) / 2, oy: (H - D.S.H * sc) / 2, panel: panel };
  }
  function quality() {
    var P = plan(S.file), a = $('#ampel'); if (!P) { a.textContent = ''; return; } var d = S.dpi, big = !isCloth() && Math.min(S.wcm, S.hcm) >= 40, c, t; if (d < 150) { c = 'schlecht'; t = ['Zu grob für den Druck', 'Bei ' + d + ' dpi siehst Du an den Buchstaben Treppenstufen. Nimm mindestens 200, besser 300 dpi.']; } else if (d < 200) { c = big ? 'mittel' : 'schlecht'; t = big ? ['Nur für Betrachter mit Abstand', 'Ab etwa zwei Metern Entfernung reicht das. Aus der Nähe wirken die Kanten weich.'] : ['Zu grob für dieses Format', 'So kleine Drucke sieht man aus der Nähe an. Nimm 300 dpi.']; } else if (d < 300) { c = big ? '' : 'mittel'; t = big ? ['Gut für große Wandbilder', 'Mit 300 dpi wird es noch etwas schärfer.'] : ['In Ordnung', '300 dpi sind bei dieser Größe besser.']; } else if (d <= 450) { c = ''; t = ['Sehr gute Druckqualität', d === 300 ? '300 dpi sind der übliche Wert für Druckereien.' : 'Feiner als die meisten Druckereien es brauchen.']; } else { c = ''; t = ['Mehr als nötig', 'Die Datei wird groß, ohne dass man den Unterschied sieht.']; }
    var cap = 1e9; P.D.paths.forEach(function (q) { if (q.cap < cap) cap = q.cap; }); var mm = cap * P.m.k * 10, ex = ' Kleinster Name: ' + de(mm) + ' mm hoch.', lim = isCloth() ? 3 : 1.5; if (mm < lim) { ex += isCloth() ? ' Auf Stoff sollten es mindestens 3 mm sein. Vergrößere den Druck oder nimm weniger Namen.' : ' Das ist kaum lesbar. Wähle ein größeres Format oder weniger Namen.'; if (!c) { c = 'mittel'; t = ['Einige Namen sind sehr klein', t[1]]; } }
    if (S.bgMode === 'bild' && R.img) photo(R.img, P.D.S.W * P.m.k, P.D.S.H * P.m.k, S.imgZoom, 'Dein Foto'); if (S.out === 'bild' && R.img2 && S.file === 'pngbg') photo(R.img2, P.w, P.h, S.oz, 'Dein Hintergrundbild'); function photo(im, w, h, z, n) { var q = 2.54 / (Math.max(w / im.width, h / im.height) * z); if (q < 110) { ex += ' ' + n + ' hat bei dieser Größe nur ' + Math.round(q) + ' dpi und wirkt unscharf. Die Schrift bleibt scharf.'; if (!c) c = 'mittel'; } }
    var mp = P.W * P.H / 1e6; if (mp > 160) ex += ' Die Datei ist sehr groß, das Speichern dauert auf dem Handy eine Weile.'; a.className = 'ampel ' + c; a.innerHTML = '<b>' + t[0] + '</b>' + t[1] + '<br>Datei: ' + de(P.w) + ' × ' + de(P.h) + ' cm, ' + de(P.W, 0) + ' × ' + de(P.H, 0) + ' Pixel.' + ex;
  }
  $('#dpiwahl').addEventListener('change', function () { this._own = this.value === 'eigen'; if (!this._own) S.dpi = +this.value; sync(); save(); });
  function fname(x) { var s = shape(), n = ((s.gn && s.gn !== s.name ? s.gn + ' ' : '') + (s.name || 'motiv')).toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'motiv'; return 'nameyourframe-' + n + T('-' + S.variant + x); }
  function msg(t, bad) { var m = $('#ladenmeldung'); m.className = 'meldung' + (bad ? ' fehler' : ''); m.textContent = t; }
  function savePNG(kind) {
    var P = plan(kind), st = style(), bar = $('#fortschritt'), btn = $('#speichern'), wm = $('#weissmaske'), bg = kind === 'pngbg', opaque = bg && !(P && P.panel && S.oRund) && !(klar() && !(isCloth() && S.out === 'ohne')); if (!P) return Promise.resolve(); if (P.W > 32000 || P.H > 32000 || P.W * P.H > 6e8) { msg('Das ist zu groß für eine einzelne Datei. Nimm weniger dpi oder ein kleineres Format.', true); return Promise.resolve(); }
    bar.hidden = false; bar.value = 0; btn.disabled = wm.disabled = true; msg('PNG wird geschrieben …');
    return Export.png(P.W, P.H, S.dpi, opaque, function (x, y, h) { if (bg) { if (isCloth() && S.out === 'ohne') { x.fillStyle = S.gcolor; x.fillRect(0, 0, P.W, h); } else if (S.out === 'ohne') { x.fillStyle = '#ffffff'; x.fillRect(0, 0, P.W, h); } else back(x, 0, -y, P.W, P.H, P.panel ? S.oRund / 100 * Math.min(P.W, P.H) : 0); } Motif.draw(x, P.D, st, P.ox, P.oy - y, P.sc, { y0: 0, y1: h, mono: kind === 'weiss' ? '#000000' : null }); }, function (f) { bar.value = f; }).then(function (b) { var n = fname((kind === 'weiss' ? '-weissform' : bg ? '-mit-hintergrund' : '-transparent') + '-' + S.dpi + 'dpi.png'); Export.save(b, n); msg('Gespeichert: ' + n + ', ' + de(b.size / 1048576) + ' MB'); zaehlen(kind === 'weiss' ? 'Weißform' : bg ? 'PNG mit Hintergrund' : 'PNG transparent'); }).catch(function (e) { msg('Das Speichern hat nicht geklappt (' + e.message + '). Versuche es mit weniger dpi.', true); }).then(function () { bar.hidden = true; sync(); });
  }
  /* Nur Form, Produkt und Dateiart, nie eigene Eingaben */
  function zaehlen(datei) { var s = shape(); Zaehler.gespeichert(S.shape === 'eigene' ? 'Eigenes Foto' : S.shape === 'text' ? 'Eigener Text' : (s.gn && s.gn !== s.name ? s.gn + ' ' : '') + s.name, prod(S.product).name, datei); }
  $('#agbja').onchange = function () { sync(); };
  $('#weissmaske').onclick = function () { savePNG('weiss'); };
  function asJpg(im) { var k = Math.min(1, 3000 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = im.width * k; c.height = im.height * k; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', 0.92); }
  function szenenJpg(D) {
    var cv = document.createElement('canvas'), o = sceneOpts(D), cl = isCloth(); cv.width = cl ? 1600 : 1800; cv.height = 1800; o.art = artwork(D, SCHARF); var f = Scene.fit(o, cv.width, cv.height); if (!cl) { cv.height = Math.round(f.base.h * f.k); cv.width = Math.round(f.base.w * f.k); f = Scene.fit(o, cv.width, cv.height); }
    return Scene.paint(cv, o, f).then(function () { Schutz.ki(cv, T('Szene mit KI erzeugt. Kopierschutz unten rechts im Motiv, das Original ist fehlerfrei.')); return new Promise(function (ok) { cv.toBlob(ok, 'image/jpeg', 0.92); }); }).then(Schutz.jpg);
  }
  /* Teilen über das Menü des Geräts, zum Beispiel an einen Messenger. Nur dort sichtbar, wo es das gibt. */
  (function () {
    var b = $('#teilen'), geht = false, bild = null; try { geht = !!(navigator.canShare && navigator.share && navigator.canShare({ files: [new File([new Blob(['x'], { type: 'image/jpeg' })], 'x.jpg', { type: 'image/jpeg' })] })); } catch (e) {} if (!geht) return; b.hidden = false;
    b.onclick = function () { var D = current(); if (!D) return; b.disabled = true; szenenJpg(D).then(function (q) { bild = new File([q], fname('-szene.jpg'), { type: 'image/jpeg' }); return navigator.share({ files: [bild] }); }).then(function () { msg('Bild geteilt.'); }).catch(function (e) { if (e && e.name !== 'AbortError' && bild) { Export.save(bild, bild.name); msg('Teilen hat nicht geklappt. Das Bild ist stattdessen gespeichert: ' + bild.name); } }).then(function () { b.disabled = false; }); };
  })();
  /* Motiv als Vektorgrafik, mit dem eingestellten Hintergrund */
  function svgText(D, voll) {
    var st = style(), m = layout(D), a = area(D), b = null; if (voll && S.out === 'ohne') b = { x: a.x, y: a.y, w: a.w, h: a.h, c: isCloth() ? S.gcolor : '#ffffff', r: 0 }; else if (S.out !== 'ohne') { b = { x: a.x, y: a.y, w: a.w, h: a.h, c: S.out === 'farbe' ? Grund.stell(S.base, S.ob, S.ok) : klar() ? '' : S.base, r: isCloth() ? S.oRund / 100 * Math.min(a.w, a.h) : 0 }; if (S.out === 'verlauf' || S.out === 'muster') { var gc = document.createElement('canvas'), gk = 2400 / Math.max(a.w, a.h); gc.width = Math.round(a.w * gk); gc.height = Math.round(a.h * gk); Grund.male(gc.getContext('2d'), grund(), 0, 0, gc.width, gc.height); b.img = klar() ? gc.toDataURL('image/png') : asJpg(gc); b.box = { x: 0, y: 0, w: a.w, h: a.h }; b.op = 1; } else if (S.out === 'bild' && R.img2) { var im = Motif.adjust(R.img2, { b: S.ob, k: S.ok, s: S.os, u: S.ou }); b.img = asJpg(im); b.box = Motif.imgBox(im, a.w, a.h, S.oz, S.ox, S.oy); b.op = S.oo; } }
    if (b && voll && !isCloth() && S.bleed) { var q = S.bleed / (m.k * 10); b.x -= q; b.y -= q; b.w += 2 * q; b.h += 2 * q; if (b.box) { var kx = b.w / (b.w - 2 * q), ky = b.h / (b.h - 2 * q); b.box = { x: b.box.x * kx, y: b.box.y * ky, w: b.box.w * kx, h: b.box.h * ky }; } }
    return Motif.toSVG(D, st, m.k * 10, st.img ? asJpg(st.img) : null, b);
  }
  if (KASSE) { $('#agbhinweis').textContent = 'Bestellen geht, sobald Du den Haken setzt.'; var kl = $$('.dateiarten label'); kl[1].hidden = kl[2].hidden = true; $('.dateiarten').classList.add('zwei'); $('#weissmaske').closest('details').style.display = 'none'; kl[0].querySelector('span').innerHTML = '<b>Fehlerfreie Druckdateien</b>PNG transparent, PNG mit Hintergrund und SVG<i id="kassenpreis"></i>'; KASSE.preis().then(function (p) { $('#kassenpreis').textContent = p; $('#kassenpreis').style.cssText = 'display:block;font:400 1.3rem Dela;margin-top:6px'; }).catch(function () {}); }
  /* Bestellen statt Speichern, sobald js/kasse.js eingebunden ist. Die Vorschau im Fenster trägt den Kopierschutz. */
  function bestelldaten(nurSchau) {
    var D = current(), s = shape(), m = layout(D), d = { titel: s.gn && s.gn !== s.name && S.shape !== 'eigene' ? s.gn + ' ' + s.name : S.shape === 'eigene' ? T('Eigenes Foto') : s.name || 'Motiv', masse: isCloth() ? de(m.w) + ' × ' + de(m.h) + ' cm' : de(S.wcm) + ' × ' + de(S.hcm) + ' cm', dpi: S.dpi, datei: fname('').replace(/^nameyourframe-/, '') };
    if (nurSchau) { d.vorschau = artwork(D, 480); return d; } var alt = S.out; d.svgHintergrund = svgText(D, true); S.out = 'ohne'; try { d.svg = svgText(D); } finally { S.out = alt; } return d;
  }
  $('#speichern').onclick = function () {
    var D = current(), n; if (!D || own().length < MIN || !$('#agbja').checked) return; if (KASSE && S.file !== 'szene') { KASSE.oeffnen(bestelldaten); return; } if (S.file === 'png' || S.file === 'pngbg') { savePNG(S.file); return; }
    if (S.file === 'svg') { n = fname('.svg'); Export.save(new Blob([svgText(D)], { type: 'image/svg+xml' }), n); msg('Gespeichert: ' + n); zaehlen('SVG'); return; }
    szenenJpg(D).then(function (b) { n = fname('-szene.jpg'); Export.save(b, n); msg('Gespeichert: ' + n); zaehlen('Bild der Szene'); });
  };
  $('#entwurfloeschen').onclick = function () { clearTimeout(saveT); S = defaults(); R.res = R.live = null; R.sig = R.liveSig = ''; loadShape().then(function () { ebeneAusForm(); produktZeigen(); plaetze(); namenListe(); kategorien(); sync(); clearTimeout(saveT); try { localStorage.removeItem('silbenschnitt'); sessionStorage.removeItem('silbenschnitt'); } catch (e) {} }); $('#geloescht').textContent = 'Gelöscht.'; };
  $$('[data-merken]').forEach(function (i) { i.onchange = function () { S.merken = this.checked; $$('[data-merken]').forEach(function (o) { o.checked = S.merken; }); sichern(); }; });
  $('#zaehlerstand').textContent = Zaehler.aus() ? 'Ausgeschaltet.' : ''; $('#zaehleran').hidden = !Zaehler.an; $('#zaehleraus').hidden = Zaehler.an; $('#zaehlernein').onclick = function () { Zaehler.nein(); $('#zaehlerstand').textContent = 'Ausgeschaltet.'; };

  /* Bild auf der Startseite, doppelt so breit wie hoch gedacht: links Foto und Motiv, rechts das Wohnzimmer (Maß 2160 x 814).
     Die Schnittkante folgt Maus oder Finger: nach rechts mehr Foto, nach links mehr Motiv. Am Ende der Überblendung hängt der Hund als Leinwand im Wohnzimmer.
     Breit stehen beide Abschnitte nebeneinander, auf Handy und Tablet hochkant fährt das Bild am Ende hinüber. */
  (function () {
    var v = $('#fotovergleich'); if (!v) return; var i = $('input', v), LI = -70, RE = 1004, MI = 520, WENDE = 190, ziel = MI, ist = MI, lauf = 0, selbst = true, t0 = 0, ende = '', hT;
    var fingerQ = window.matchMedia && matchMedia('(pointer:coarse),(any-pointer:coarse) and (max-width:1000px)'), finger = !!(fingerQ && fingerQ.matches);
    function setze(c) { ist = c; v.style.setProperty('--c', (c / 2160).toFixed(4)); $('.links', v).style.opacity = c < 210 ? 0 : ''; $('.rechts', v).style.opacity = c > 800 ? 0 : ''; var e = c < 60 ? 'motiv' : c > 960 ? 'foto' : ''; if (e !== ende) { ende = e; if (e && !(e === 'foto' && selbst)) haengt(); } }
    /* Leinwand aufhängen; hängt sie schon, wippt sie kurz */
    function haengt() { if (v.classList.contains('wartet')) { v.classList.remove('wartet'); return; } if (schmal() || Buehne.ruhig()) return; v.classList.remove('huepft'); void v.offsetWidth; v.classList.add('huepft'); clearTimeout(hT); hT = setTimeout(function () { v.classList.remove('huepft'); }, 600); }
    function schmal() { return v.clientWidth < v.clientHeight * 2; }
    function versatz() { return schmal() ? Math.max(0, parseFloat(getComputedStyle(v).getPropertyValue('--a')) || 0) / 100 * 2160 : 0; }
    function drueben() { return v.classList.contains('raum'); }
    var a0 = 0; function raum(an) { an = !!an && schmal(); if (an === drueben()) return; if (an) a0 = versatz(); v.classList.toggle('wartet', an); v.classList.toggle('raum', an); if (an) setTimeout(function () { v.classList.remove('wartet'); }, Buehne.ruhig() ? 0 : 520); }
    function schritt() { ist += (ziel - ist) * .32; if (Math.abs(ziel - ist) < .8) { setze(ziel); lauf = 0; return; } setze(ist); lauf = requestAnimationFrame(schritt); }
    function hin(c) { selbst = false; ziel = Math.max(LI, Math.min(RE, c)); i.value = Math.round((ziel - LI) / (RE - LI) * 100); if (!lauf) lauf = requestAnimationFrame(schritt); }
    function ort(e) { var r = v.getBoundingClientRect(); return (e.clientX - r.left) / v.clientHeight * 814 + (drueben() ? a0 : versatz()); }
    function fertig() { v.classList.add('beruehrt'); }
    var ab = null, start = 0, bewegt = false, wende = 0;
    v.addEventListener('pointerdown', function (e) { ab = e.clientX; start = e.clientX; bewegt = false; wende = e.clientX; if (e.pointerType !== 'touch') fertig(); if (drueben()) { selbst = false; return; } hin(ort(e)); });
    v.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') { if (ab === null) return; if (Math.abs(e.clientX - start) > 10) { bewegt = true; fertig(); } } else if (schmal() && !e.buttons) { if (drueben()) { if (ort(e) > WENDE + 120) raum(false); return; } }
      if (drueben()) { wende = Math.min(wende, e.clientX); if (e.clientX - wende > 26) { raum(false); hin(Math.max(WENDE + 40, ort(e))); } return; }
      var c = ort(e); hin(c); if (schmal() && c < WENDE) { hin(LI); wende = e.clientX; raum(true); }
    });
    /* Nur gerollt und nicht geschoben: Der Hinweis läuft weiter. Tippen im Wohnzimmer führt zurück */
    function los(e) { if (e.type === 'pointerup' && drueben() && !bewegt && ab !== null && v.classList.contains('beruehrt')) { raum(false); hin(MI); } ab = null; if (!v.classList.contains('beruehrt') && finger) { selbst = true; t0 = 0; anfang = ist; if (da) starte(); } }
    v.addEventListener('pointercancel', los); v.addEventListener('pointerup', los); i.addEventListener('input', function () { fertig(); hin(LI + this.value / 100 * (RE - LI)); raum(+this.value < 4); });
    /* Von selbst: erst das Foto, dann das Motiv, dann die Leinwand. Mit der Maus einmal, auf Handy und Tablet mit der Hand, bis jemand schiebt */
    var P = [[0, MI], [400, MI], [1300, 985], [1900, 985], [3700, LI], [4900, LI], [6000, MI]], R = [3750, 6400], anfang = MI, an = false, runde = 0, da = false;
    function starte() { if (!an && selbst) { an = true; if (schmal()) P = [[0, MI], [500, MI], [1500, 880], [2100, 880], [3800, 120], [6900, 120], [8100, MI]]; requestAnimationFrame(zeig); } }
    function zeig(z) {
      if (!selbst || !da) { an = false; if (selbst) raum(false); return; } if (!t0) t0 = z; var t = z - t0, n = P.length - 1; raum(t > R[0] && t < R[1]);
      if (t >= P[n][0]) { setze(MI); ziel = MI; anfang = MI; if (finger && ++runde < 10) { t0 = z; } else { an = selbst = false; return; } t = 0; }
      for (var k = 1; k <= n; k++) if (t < P[k][0]) { var a = k === 1 ? anfang : P[k - 1][1], q = (t - P[k - 1][0]) / (P[k][0] - P[k - 1][0]); q = q * q * (3 - 2 * q); setze(a + (P[k][1] - a) * q); ziel = ist; break; } requestAnimationFrame(zeig);
    }
    window.addEventListener('resize', function () { if (!schmal()) v.classList.remove('raum', 'wartet'); });
    if (Buehne.ruhig() || !window.IntersectionObserver) return; if (!schmal()) v.classList.add('wartet');
    new IntersectionObserver(function (l) { var q = l[l.length - 1]; da = q.isIntersecting; if (!da) { t0 = 0; anfang = ist; return; } (function warte() { if (!da) return; if (document.documentElement.classList.contains('mit-film')) setTimeout(warte, 300); else starte(); })(); }, { threshold: .5 }).observe(v);
  })();

  ebeneAusForm(); namenListe(); histButtons(); buildStart(); route(); loadShape().then(function () { platzhalter(); sync(); }).catch(function () {});
  setTimeout(function () { Scene.load('img/' + sceneFile() + '.jpg').catch(function () {}); }, 1800);
  Zaehler.seite();
  if ('serviceWorker' in navigator && location.protocol === 'https:' && window.top === window) navigator.serviceWorker.register('sw.js').catch(function () {});
})();
