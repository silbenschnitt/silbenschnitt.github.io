/* Silbenschnitt – Oberfläche */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function el(t, a, h) { var e = document.createElement(t); for (var k in a) if (a[k] !== undefined && a[k] !== false) e.setAttribute(k, a[k] === true ? '' : a[k]); if (h !== undefined) e.innerHTML = h; return e; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function de(n, d) { return Number(n).toLocaleString('de-DE', { maximumFractionDigits: d === undefined ? 1 : d }); }
  if (location.protocol === 'file:') $('#dateihinweis').hidden = false;

  /* ---------- Produkte ---------- */
  var PRODUCTS = [
    { id: 'poster', name: 'Poster', art: 'wand', img: 'buch', kurz: 'Druck auf Papier, mit oder ohne Rahmen', text: ['Das Motiv wird auf mattes oder glänzendes Papier gedruckt. Mattes Papier spiegelt nicht und passt gut hinter Glas.', 'Nimm ein Standardformat wie 50 × 70 cm, dann findest Du überall einen passenden Rahmen. Richtige Datei: PNG mit Hintergrund.'], icon: '<rect x="9" y="5" width="30" height="38"/><path d="M15 34l8-12 6 8 4-5"/>' },
    { id: 'leinwand', name: 'Leinwand', art: 'wand', img: 'herzbaum', kurz: 'Druck auf Stoff, über einen Holzrahmen gespannt', text: ['Der Stoff hat eine feine Struktur. Sehr kleine Namen verlieren daran Schärfe, deshalb lieber weniger Namen und ein großes Format.', 'Der Druck läuft um die Kante. Frag die Druckerei, wie viel Rand sie dafür braucht. Richtige Datei: PNG mit Hintergrund.'], icon: '<path d="M6 9h31v29H6zM37 9l5 4v29H11l-5-4M37 38l5 4"/>' },
    { id: 'acryl', name: 'Acrylglas', art: 'wand', img: 'gitarre', kurz: 'Druck hinter einer glänzenden, durchsichtigen Platte', text: ['Hinter dem Acrylglas wirken die Farben kräftig und tief. Bleibt die Platte durchsichtig, siehst Du rund um das Motiv Deine Wand.', 'Bei durchsichtigem Acrylglas muss die Druckerei Weiß unter das Motiv legen, sonst scheint die Wand durch die Farben. Richtige Datei: transparentes PNG, auf Wunsch dazu die Weißform.'], icon: '<rect x="7" y="7" width="34" height="34"/><circle cx="12" cy="12" r="1.6"/><circle cx="36" cy="12" r="1.6"/><circle cx="12" cy="36" r="1.6"/><circle cx="36" cy="36" r="1.6"/><path d="M17 31l14-14"/>' },
    { id: 'metall', name: 'Metall', art: 'wand', img: 'rennwagen', kurz: 'Druck auf eine flache Aluminiumplatte', text: ['Die Platte ist dünn, leicht und verträgt Feuchtigkeit. Das passt für Werkstatt, Garage und Bad.', 'Gebürstet bleibt das Aluminium neben dem Motiv sichtbar. Frag nach, ob die Druckerei auf gebürstetem Metall auch Weiß drucken kann. Richtige Datei: transparentes PNG für gebürstetes Metall, sonst PNG mit Hintergrund.'], icon: '<rect x="5" y="11" width="38" height="26"/><path d="M10 18h20M14 24h24M10 30h16"/>' },
    { id: 'tshirt', name: 'T-Shirt', art: 'kleidung', img: 'video', kurz: 'Vorn oder hinten, Größen XS bis 3XL', text: ['Auf der Brust wirken 25 bis 30 cm Breite, ein kleines Logo braucht 8 bis 10 cm. Auf dem Rücken darf der Druck größer sein.', 'Namen unter 3 mm Höhe werden auf Stoff unscharf. Richtige Datei: transparentes PNG mit 300 dpi.'], icon: '<path d="M17 8c2 4 12 4 14 0l10 6-4 9-5-2v20H16V21l-5 2-4-9z"/>' },
    { id: 'pulli', name: 'Pullover', art: 'kleidung', img: 'camper', kurz: 'Sweatshirt ohne Kapuze', text: ['Der Stoff ist dicker als beim T-Shirt. Feine Linien werden weicher, deshalb wähle lieber eine kräftige Schrift.', 'Richtige Datei: transparentes PNG mit 300 dpi.'], icon: '<path d="M17 8c2 4 12 4 14 0l8 4 5 25-6 1-5-17v20H15V21l-5 17-6-1 5-25zM15 37h18"/>' },
    { id: 'hoodie', name: 'Hoodie', art: 'kleidung', img: 'koffer', kurz: 'Kapuzenpullover mit Bauchtasche', text: ['Vorn endet die Druckfläche an der Bauchtasche, und die Kordeln liegen über dem Motiv. Das passt für breite Formen.', 'Hinten beginnt die Druckfläche unter der Kapuze. Dort ist mehr Platz. Richtige Datei: transparentes PNG mit 300 dpi.'], icon: '<path d="M16 12c0-10 16-10 16 0l7 3 5 22-6 1-5-15v19H15V23l-5 15-6-1 5-22zM16 12c2 8 14 8 16 0M20 34h8"/>' }
  ];
  function prod(id) { return PRODUCTS.filter(function (p) { return p.id === id; })[0]; }
  var FORMATS = { poster: [[21, 29.7], [30, 40], [40, 60], [50, 70], [61, 91.5], [70, 100], [40, 30], [60, 40], [70, 50], [100, 70]], platte: [[40, 60], [40, 80], [50, 70], [60, 90], [80, 120], [20, 80], [30, 90], [60, 60], [80, 80], [60, 40], [80, 40], [90, 60], [120, 80], [80, 20], [90, 30], [120, 40]] };
  var CLOTH = [['#ffffff', 'Weiß'], ['#1c1c20', 'Schwarz'], ['#8d9096', 'Grau meliert'], ['#f1e8d6', 'Natur'], ['#1f2f55', 'Marineblau'], ['#2f6fb3', 'Blau'], ['#7a1f2b', 'Bordeaux'], ['#c62a22', 'Rot'], ['#23483f', 'Tannengrün'], ['#7f8f5a', 'Oliv'], ['#e2701e', 'Orange'], ['#ffcf1a', 'Gelb'], ['#e9b6c4', 'Rosa'], ['#5b3a7a', 'Violett']];
  var VARIANTS = { rille: ['Rille', 'Alle Namen sind gleich groß und stehen auf der Rille wie auf einer Schreiblinie. Sie läuft vom Rand nach innen.'], klar: ['Klar', 'Die Namen stehen gerade und sind am besten lesbar. Nur an Rundungen folgen sie der Form.'], kontur: ['Kontur', 'Die Buchstaben sind gebogen und gestreckt und folgen dem Rand der Form.'], mosaik: ['Mosaik', 'Gerade gesetzt, freie Stellen sind mit kleinen Wiederholungen gefüllt.'] };
  /* Ablauf. Den Schritt Person gibt es nur bei Kleidung */
  var ALLE = ['produkt', 'namen', 'kontur', 'groesse', 'person', 'anordnung', 'szene'], NAME = { produkt: 'Produkt', namen: 'Namen', kontur: 'Kontur', groesse: 'Größe', person: 'Person', anordnung: 'Anordnung', szene: 'Szene' }, ZU = { namen: 'Weiter zu den Namen', kontur: 'Weiter zur Kontur', groesse: 'Weiter zur Größe', person: 'Weiter zur Person', anordnung: 'Weiter zur Anordnung', szene: 'Weiter zur Szene' }, SICHT = { produkt: 'szene', namen: 'motiv', kontur: 'motiv', groesse: 'szene', person: 'szene', anordnung: 'motiv', szene: 'szene' };
  function ablauf() { return ALLE.filter(function (n) { return n !== 'person' || isCloth(); }); }
  function fertig() { return S.step === 'anordnung' || S.step === 'szene'; }
  var MIN = 3, MAXW = 150;

  /* ---------- Zustand ---------- */
  function defaults() {
    return { shape: 'gitarre', custom: null, words: [], v: 6, fC: false, fE: false, fT: false, sizeFix: false, exLook: false, bunt: false, font: 'anton', bold: false, italic: false, upper: true, look: 'nacht', t1: '#ffcf1a', t2: '#ffffff', t3: '#b9c2ff',
      bgMode: 'farbe', bg1: '#17161b', bg2: '#2a3cff', angle: 0, imgZoom: 1, imgX: 0.5, imgY: 0.5, ib: -20, ik: 0, is: 0, iu: 0, io: 0.8, textImg: false, fotoInForm: false,
      cn: 1, contourC: '#ffffff', contourW: 6, cw2: 4, cg: 6, c2: '#ffcf1a', c3: '#ffffff', cgOn: false, cgC: '#17161b', cdash: 'voll', sh: false, shC: '#2a3cff', shD: 24, shA: 45,
      det: 'frei', bogen: true, detC: '#ffffff', detW: 1, labC: '#ffcf1a', lab1: '', lab2: '', grow: 0, stretch: 1, tilt: 0, flip: false, wt: '', wf: 'archivo-black-400', wb: 'gerade', ws: 1,
      gap: 4.2, repeat: 'auto', fade: 0, product: 'poster', wcm: 50, hcm: 70, rot: 0, margin: 6, frame: 'schwarz', out: 'farbe', base: '#ffffff', oz: 1, ox: 0.5, oy: 0.5, ob: 0, ok: 0, os: 0, ou: 0, oo: 1, oPad: 8, oRund: 4,
      room: 'wohnzimmer', wall: [0, 0], who: 'frau', build: 'mittel', height: 'mittel', size: 'S', side: 'vorn', pos: { vorn: [0, 0], hinten: [0, 0] }, printW: 26, printAuto: true, gcolor: '#1c1c20', variant: 'klar', file: 'pngbg', dpi: 300, crop: 'format', bleed: 0, seed: 1, step: 'produkt' };
  }
  /* Entwürfe aus früheren Fassungen, in denen nur Beispielnamen stehen, beginnen wieder leer */
  function nurBeispiele(l) { var a = {}; for (var n in Ideen.lists) Ideen.lists[n].words.forEach(function (w) { a[w.t] = 1; }); return l.every(function (w) { return !(w.t || '').trim() || a[w.t]; }); }
  var S = defaults(), R = { s: null, img: null, img2: null, res: null, sig: '', live: null, liveSig: '', view: 'motiv', wfaces: {} };
  try { var old = JSON.parse(localStorage.getItem('silbenschnitt') || 'null'); if (old && old.words) { for (var k in S) if (old[k] !== undefined && typeof old[k] === typeof S[k]) S[k] = old[k]; if (old.custom && old.custom.a) S.custom = old.custom; if (!old.pos) { S.cn = old.contour === false ? 0 : 1; S.detC = S.contourC; } } if (old && old.words && old.v !== 6) { S.v = 6; S.step = 'produkt'; var LK = Ideen.looks.filter(function (l) { return l.id === S.look; })[0]; if (LK && S.detC === LK.c) S.detC = LK.e; if (old.v !== 5 && nurBeispiele(S.words)) S.words = []; if (S.det !== 'aus') S.det = 'frei'; if (old.v !== 5 && S.look === 'signal') { var D0 = defaults(), rot = S.t1 + S.t2 + S.t3; S.words.forEach(function (w) { if (w.c && rot.indexOf(w.c) >= 0) delete w.c; }); ['look', 'bg1', 't1', 't2', 't3', 'contourC', 'detC', 'c2', 'c3', 'labC', 'shC', 'cgC'].forEach(function (f) { S[f] = D0[f]; }); } if (old.sample || !S.words.some(function (w) { return w.t; })) S = defaults(); } if (S.det !== 'aus') S.det = 'frei';
    S.words = S.words.map(function (w) { var o = { t: w.t || '', p: w.p || 3 }, d = S['t' + o.p]; o.c = w.c || d; if (o.c !== d) o.f = 1; if (!o.t.trim()) o.neu = 1; return o; }); if (S.bgMode === 'bild') S.bgMode = 'farbe'; if (S.out === 'bild') S.out = 'farbe'; S.textImg = S.fotoInForm = false; if ((S.shape === 'eigene' || S.shape === 'text') && !S.custom) S.shape = 'gitarre'; if (S.shape !== 'eigene' && S.shape !== 'text' && !SHAPES.get(S.shape)) S.shape = 'gitarre'; } catch (e) { S = defaults(); }
  if (ALLE.indexOf(S.step) < 0) S.step = 'produkt';
  var saveT; function save() { clearTimeout(saveT); saveT = setTimeout(function () { try { localStorage.setItem('silbenschnitt', JSON.stringify(S)); } catch (e) {} }, 400); }
  /* Rückgängig und Wiederholen */
  function snap() { var q = Object.assign({}, S); delete q.step; q.words = own().map(function (w) { var o = Object.assign({}, w); delete o.neu; return o; }); return JSON.stringify(q); }
  var hist = [], redo = [], histT, histLast = snap();
  function commit() { clearTimeout(histT); var j = snap(); if (j === histLast) return; hist.push(histLast); if (hist.length > 60) hist.shift(); redo = []; histLast = j; histButtons(); }
  function remember() { clearTimeout(histT); histT = setTimeout(commit, 450); }
  function histButtons() { $('#zurueckschritt').disabled = !hist.length; $('#vorschritt').disabled = !redo.length; }
  function travel(from, to) { commit(); if (!from.length) return; to.push(histLast); histLast = from.pop(); var st = S.step; S = JSON.parse(histLast); S.step = st; histButtons(); loadShape().then(function () { if (ablauf().indexOf(S.step) < 0) S.step = 'groesse'; skala(); names2(); if (S.step === 'kontur') shapeUi(); changed(true, true); }); }
  $('#zurueckschritt').onclick = function () { travel(hist, redo); }; $('#vorschritt').onclick = function () { travel(redo, hist); };

  function shape() { return R.s; }
  function loadShape() { if ((S.shape === 'eigene' || S.shape === 'text') && S.custom) { R.s = S.custom; return Promise.resolve(R.s); } var id = S.shape; return SHAPES.need(id).then(function (s) { if (S.shape === id) { R.s = s; S.shape = s.id; } return s; }); }
  function isCloth() { return prod(S.product).art === 'kleidung'; }
  function form() { return { rot: isCloth() ? 0 : S.rot, tilt: S.tilt, flip: S.flip, stretch: S.stretch, grow: S.grow }; }
  function own() { return S.words.filter(function (w) { return w.t.trim(); }); }
  /* Solange nichts eingetragen ist, steht lateinischer Platzhaltertext in der Form */
  function words() { var l = own(); return l.length ? l : Ideen.latein.map(colored); }
  function colored(w, i) { var pal = S.bunt ? palette() : null; var o = { t: w.t, p: w.p, c: pal ? pal[i % pal.length] : S['t' + w.p] }; if (pal) o.f = 1; return o; }
  function palette() { return Ideen.palette(S.bg1, Ideen.looks.filter(function (q) { return q.id === S.look; })[0]); }
  function cfg() { return { shape: shape(), form: form(), det: S.det, detW: S.detW, bogen: S.bogen, words: words().map(function (w) { return { text: w.t, p: w.p }; }), font: S.font, bold: S.bold, italic: S.italic, upper: S.upper, gap: S.gap, repeat: S.repeat, seed: S.seed }; }
  function sigOf() { var c = cfg(), s = c.shape; return JSON.stringify([s.id, s.id === 'eigene' || s.id === 'text' ? [s.out[0].length, s.out[0].slice(0, 90), s.w, s.h, (s.b || '').length] : 0, c.form, s.a.length || s.b || s.l.length ? [c.det, c.detW] : 0, s.bahn ? c.bogen : 0, c.words, c.font, c.bold, c.italic, c.upper, c.gap, c.repeat, c.seed]); }
  function style() {
    var bild = S.bgMode === 'bild' && R.img, wc = {}, s = shape(); words().forEach(function (w) { wc[w.t.trim().replace(/\s+/g, ' ')] = w.c; });
    return { contour: S.cn > 0, cn: S.cn, contourC: S.contourC, contourW: S.contourW, cw2: S.cw2, cg: S.cg, c2: S.c2, c3: S.c3, cgOn: S.cgOn, cgC: S.cgC, cdash: S.cdash, sh: S.sh, shC: S.shC, shD: S.shD, shA: S.shA, det: S.det, detC: S.detC, detW: S.detW, labC: S.labC, lab: [S.lab1, S.lab2],
      bgMode: bild && S.textImg ? 'farbe' : S.bgMode, bgMode2: bild && S.textImg ? 'schrift' : '', bg1: S.bg1, bg2: S.bg2, angle: S.angle, img: bild ? Motif.adjust(R.img, { b: S.ib, k: S.ik, s: S.is, u: S.iu }) : null, imgOp: S.io, imgZoom: S.imgZoom, imgX: S.imgX, imgY: S.imgY, imgFit: S.fotoInForm && s && s.fit && !S.tilt && !S.flip && !form().rot ? s.fit : null, fade: S.fade, t1: S.t1, t2: S.t2, t3: S.t3, wc: wc };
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
  function back(x, X, Y, w, h, r) { // Hintergrund rund um die Form
    x.save(); x.beginPath(); if (r && x.roundRect) x.roundRect(X, Y, w, h, r); else x.rect(X, Y, w, h); x.clip(); x.fillStyle = S.base; x.fillRect(X, Y, w, h); if (S.out === 'bild' && R.img2) { var im = Motif.adjust(R.img2, { b: S.ob, k: S.ok, s: S.os, u: S.ou }), q = Motif.imgBox(im, w, h, S.oz, S.ox, S.oy); x.globalAlpha = S.oo; x.imageSmoothingQuality = 'high'; x.drawImage(im, X + q.x, Y + q.y, q.w, q.h); } x.restore();
  }
  function backKey() { return [S.out, S.base, S.oz, S.ox, S.oy, S.ob, S.ok, S.os, S.ou, S.oo, R.img2 && R.img2._id].join(); }

  /* ---------- Formen ---------- */
  function icon(s, cls) {
    if (!s.out) return '<svg viewBox="0 0 10 10" aria-hidden="true"></svg>'; var M = Math.max(s.w, s.h), p = M * 0.02, r = s.eo ? ' fill-rule="evenodd"' : '';
    return '<svg viewBox="' + [-p, -p, s.w + 2 * p, s.h + 2 * p].join(' ') + '" aria-hidden="true"' + (cls ? ' class="' + cls + '"' : '') + '>' + s.out.map(function (d) { return '<path d="' + d + '"' + r + '/>'; }).join('') + '<g class="aus">' + s.a.map(function (d) { return '<path d="' + d + '" fill-rule="evenodd"/>'; }).join('') + (s.b ? '<path d="' + s.b + '" fill-rule="evenodd"/>' : '') + '</g>' + (s.l.length || s.z.length ? '<g class="linie" fill="none">' + s.l.concat(s.z).map(function (l) { return '<path d="' + l[0] + '" stroke-width="' + Math.max(l[1], M * 0.006) + '"/>'; }).join('') + '</g>' : '') + (s.disc && s.disc.label ? '<circle class="aus" cx="' + s.disc.cx + '" cy="' + s.disc.cy + '" r="' + s.disc.label + '"/>' : '') + '</svg>';
  }
  function tabs(box, act, cb) { box.innerHTML = ''; SHAPES.cats.forEach(function (c) { var b = el('button', { type: 'button', role: 'tab', 'aria-selected': String(c[0] === act) }, esc(c[1])); b.onclick = function () { $$('button', box).forEach(function (x) { x.setAttribute('aria-selected', String(x === b)); }); cb(c[0]); }; box.appendChild(b); }); }
  var gridJob = 0;
  function grid(box, get, small, cb) { // get(): Versprechen auf eine Liste
    var j = (box._job = ++gridJob); if (!box.children.length) box.innerHTML = '<p>Formen werden geladen …</p>';
    get().then(function (list) {
      if (box._job !== j) return; box.innerHTML = ''; list = SHAPES.tiles(list); if (!list.length) { box.innerHTML = '<p>Dazu gibt es noch keine Form. Nimm ein eigenes Foto oder einen Schriftzug.</p>'; return; } var words = list.filter(function (s) { return s.cat === 'wort'; }), one = words.length && words.length < list.length;
      if (one) list = list.filter(function (s) { return s.cat !== 'wort'; }).concat(words);
      list.forEach(function (s, i) {
        if (one && s === words[0]) box.appendChild(el('p', { class: 'gittertitel' }, 'Schriftzüge')); var G = SHAPES.group(s), n = G ? G.length : 0, act = small && (S.shape === s.id || (G && G.some(function (q) { return q.id === S.shape; }))), v = act && G ? SHAPES.get(S.shape) : s;
        var b = el('button', { type: 'button', 'data-id': s.id, 'aria-pressed': small ? String(!!act) : undefined, style: '--i:' + Math.min(i, 24) }, icon(v) + '<span>' + esc(G ? s.gn : s.name) + '</span>' + (n ? '<small class="mehrfach">' + n + (s.g === 'land' ? ' Länder' : ' Ansichten') + '</small>' : small ? '' : '<small>' + esc(s.tip || '') + '</small>')); b.onclick = function () { cb(s, G); }; box.appendChild(b);
      });
    }).catch(function (e) { if (box._job === j) box.innerHTML = '<p>' + esc(e.message) + '. Prüfe Deine Internetverbindung.</p>'; });
  }
  function catList(c) { return c === 'familie' ? Promise.all([SHAPES.cat('familie'), SHAPES.cat('wort')]).then(function (a) { return a[0].concat(a[1]); }) : SHAPES.cat(c); }

  /* Schreibmaschine im leeren Feld: zeigt, dass hier getippt wird */
  var VOR = ['Mia', 'Oma Hilde', 'Moppelwolf', 'Westerwald', 'Papa', 'Neon Dackel'];
  function vortippen(inp, vorsatz) {
    if (inp._vor || vorsatz === null) return; var fest = inp.placeholder, n = 0, z = 0, weg = false; inp._vor = 1; if (Buehne.ruhig()) return;
    (function tick() {
      if (!inp.isConnected) return; if (inp.value || inp.closest('[hidden]')) { inp.placeholder = fest; setTimeout(tick, 700); return; } var w = VOR[n % VOR.length], w8;
      if (!weg) { z++; w8 = 95 + Math.random() * 60; if (z >= w.length) { weg = true; w8 = 1500; } } else { z--; w8 = 38; if (z <= 0) { weg = false; n++; w8 = 260; } }
      inp.placeholder = vorsatz + w.slice(0, z) + '|'; setTimeout(tick, w8);
    })();
  }

  /* ================= Startseite ================= */
  var demo = { shape: 'schallplatte', name: '', job: 0, D: null, spin: 0 }, demoShapes = ['schallplatte', 'gitarre', 'katze-1', 'herz', 'fussballer', 'buchoffen', 'dino-1', 'anker'], demoCam = null;
  function runDemo(ms, tippen) {
    var j = ++demo.job, nm = demo.name.trim(); Core.cancel('demo'); SHAPES.need(demo.shape).then(function (s) {
      var L = nm ? [{ text: nm, p: 1 }] : Ideen.latein.slice(0, 20).map(function (w) { return { text: w.t, p: w.p }; });
      var portrait = matchMedia('(max-width:1000px)').matches, r = portrait && s.h > s.w * 1.8 ? 90 : 0;
      return Core.generate({ shape: s, form: { rot: r }, det: 'frei', words: L, font: 'anton', upper: true, gap: 4, ms: ms || 1100, seed: 3, tag: 'demo', variants: [s.disc ? 'rille' : 'klar'] }).then(function (res) { if (j !== demo.job) return; var D = res.rille || res.klar; if (nm) D.paths.forEach(function (w, i) { w.p = D.variant === 'rille' ? 1 + i % 3 : w.p === 1 ? 1 : 2 + i % 2; }); demoPlay(D, s, nm, j, tippen); });
    }).catch(function (e) { console.warn(e); });
  }
  function demoPlay(D, s, nm, j, tippen) {
    var cv = $('#probebild'), st = { contour: true, cn: 1, contourC: '#ffffff', contourW: 9, bgMode: 'farbe', bg1: '#1b1a1f', t1: '#ffcf1a', t2: '#ffffff', t3: '#b9c2ff', det: 'frei', detC: '#ffffff', detW: 1, labC: '#ffcf1a', lab: s.disc ? ['Lieblinge', 'Seite A'] : null }, p = Motif.pad(st) + 2, k = Math.min(1100 / (D.S.W + 2 * p), 1000 / (D.S.H + 2 * p)); cv.width = Math.round((D.S.W + 2 * p) * k); cv.height = Math.round((D.S.H + 2 * p) * k);
    cv.setAttribute('aria-label', 'Vorschau: ' + s.name + (nm ? ' mit dem Namen ' + nm : ' mit Platzhaltertext')); var ruhig = Buehne.ruhig(), base = document.createElement('canvas'); base.width = cv.width; base.height = cv.height; Motif.draw(base.getContext('2d'), D, st, p * k, p * k, k, { ohneText: true }); var x = cv.getContext('2d'), n = D.paths.length, disc = D.variant === 'rille', full = Motif.toCanvas(D, st, k), text = null;
    if (ruhig) { x.drawImage(full, 0, 0, cv.width, cv.height); return; }
    var order = D.paths.map(function (_, i) { return i; }); if (!disc) order.sort(function (a, b) { return D.paths[b].cap - D.paths[a].cap; }); var rank = []; order.forEach(function (i, q) { rank[i] = q / Math.max(1, n - 1); }); var c0 = disc ? 1900 : 1300, t0 = performance.now() - (tippen ? c0 : 0), c = disc ? D.S.disc.p(D.S.disc.cx, D.S.disc.cy) : null, T = disc ? 1900 : 1300, each = disc ? 0.2 : 0.4, prev = 0;
    (function run(now) {
      if (j !== demo.job) return; if ($('#ansicht-start').hidden) { setTimeout(function () { requestAnimationFrame(run); }, 400); return; } var t = (now - t0) / T; if (t >= 1 && !disc) { x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cv.width, cv.height); x.drawImage(full, 0, 0, cv.width, cv.height); return; }
      if (disc && t >= 1) { // Platte dreht sich weiter
        if (now - prev < 30) { requestAnimationFrame(run); return; } prev = now; var bb = cv.getBoundingClientRect(); if (bb.bottom > 0 && bb.top < innerHeight) { if (!text) text = full; var a = (now - t0 - T) / 14000 * Math.PI * 2, X = (c[0] + p) * k, Y = (c[1] + p) * k; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cv.width, cv.height); x.translate(X, Y); x.rotate(a); x.imageSmoothingQuality = 'high'; x.drawImage(text, -X, -Y, cv.width, cv.height); } requestAnimationFrame(run); return;
      }
      x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cv.width, cv.height); x.drawImage(base, 0, 0); x.setTransform(k, 0, 0, k, p * k, p * k);
      for (var i = 0; i < n; i++) { var q = Math.min(1, (t - rank[i] * (1 - each)) / each); if (q <= 0) continue; var e = 1 - Math.pow(1 - q, 3), w = D.paths[i], mx = (w.x0 + w.x1) / 2, my = (w.y0 + w.y1) / 2; x.save(); x.globalAlpha = Math.min(1, q * 2); if (!disc) { var dx = mx - D.S.W / 2, dy = my - D.S.H / 2, l = Math.hypot(dx, dy) || 1; x.translate(mx + dx / l * 240 * (1 - e), my + dy / l * 240 * (1 - e)); x.scale(0.6 + 0.4 * e, 0.6 + 0.4 * e); x.translate(-mx, -my); } x.fillStyle = Motif.color(st, w); x.fill(w.path); x.restore(); }
      requestAnimationFrame(run);
    })(t0);
  }
  function names(l, p) { return esc(l.filter(function (w) { return w.p === p; }).slice(0, p === 3 ? 9 : 5).map(function (w) { return w.t; }).join(', ')); }
  function where(e) { var p = prod(e.product); return p.art === 'wand' ? p.name + ', ' + de(e.wcm) + ' × ' + de(e.hcm) + ' cm' : p.name + ', Größe ' + e.size; }
  function buildStart() {
    var pf = $('#probeformen'); SHAPES.start().then(function () {
      demoShapes.forEach(function (id) { var s = SHAPES.get(id), b = el('button', { type: 'button', 'aria-pressed': String(id === demo.shape), 'aria-label': s.gn || s.name, title: s.gn || s.name }, icon(s)); b.onclick = function () { demo.shape = id; $$('button', pf).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); runDemo(); }; pf.appendChild(b); });
      (window.Startfilm ? Startfilm.bald : Promise.resolve()).then(function () { runDemo(1300); });
    }).catch(function (e) { console.warn(e); });
    vortippen($('#probename'), 'Zum Beispiel '); var t; $('#probename').addEventListener('input', function () { demo.name = this.value; clearTimeout(t); t = setTimeout(function () { runDemo(demo.name.trim() ? 320 : 900, true); }, 60); });
    $('#probe').addEventListener('submit', function (e) { e.preventDefault(); var nm = $('#probename').value.trim(); resetForm(); pickShape(demo.shape).then(function () { if (nm) addWords([{ t: nm, p: own().length ? 3 : 1 }]); openStudio('produkt'); }); });
    // Laufband
    var spur = $('#bandspur'), ex = Ideen.examples;
    [0, 1].forEach(function (n) { ex.forEach(function (e, i) { var b = el('button', { type: 'button', class: 'bandbild', tabindex: n ? '-1' : undefined, 'aria-hidden': n ? 'true' : undefined }, '<img src="img/band/' + e.id + '.jpg" alt=""' + (i > 4 || n ? ' loading="lazy"' : '') + '><span>' + esc(e.title) + '</span><small>' + esc(where(e)) + '</small>'); b.onclick = function () { useExample(e); }; spur.appendChild(b); }); });
    var stop = matchMedia('(prefers-reduced-motion:reduce)').matches, hold = 0, last = 0, pos = 0, knopf = $('#bandstopp');
    function label() { knopf.textContent = stop ? 'Weiterlaufen' : 'Anhalten'; knopf.setAttribute('aria-pressed', String(stop)); } label();
    knopf.onclick = function () { stop = !stop; hold = 0; label(); };
    spur.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') hold = Infinity; }); spur.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') hold = 0; });
    ['touchstart', 'wheel', 'touchmove'].forEach(function (n) { spur.addEventListener(n, function () { hold = performance.now() + 2500; }, { passive: true }); }); spur.addEventListener('focusin', function () { if (spur.matches(':focus-visible') || $(':focus-visible', spur)) hold = Infinity; }); spur.addEventListener('focusout', function () { hold = 0; });
    (function run(now) { var half = spur.scrollWidth / 2, dt = Math.min(60, now - last || 0); last = now; if (!stop && now > hold && !$('#ansicht-start').hidden) { if (Math.abs(pos - spur.scrollLeft) > 3) pos = spur.scrollLeft; pos += dt * 0.045; if (pos >= half) pos -= half; spur.scrollLeft = pos; } else pos = spur.scrollLeft; requestAnimationFrame(run); })(performance.now());
    // Kleinteile
anleitung();
    // Beispiele: Namen, Motiv und fertiger Druck nebeneinander
    var NOTIZ = { platte: 'Alle Titel sind gleich groß und stehen auf der Rille. Die Lieder sind ausgedacht.', loewe: 'Jeder Name hat seine eigene Farbe. Kleine Wiederholungen füllen die Lücken.', dino: 'Der Name des Kindes steht groß zwischen den Dinosauriern.', koffer: 'Reiseziele, von Neuseeland bis zum Westerwald.', buch: 'Goethe, Kafka und Austen sind auf groß gestellt.', rennwagen: 'An den Reifen laufen die Namen im Kreis. Die Fahrer sind ausgedacht.' }, KURZ = { platte: 'Schallplatte', loewe: 'Löwe', dino: 'Dinosaurier', koffer: 'Koffer', buch: 'Buch', rennwagen: 'Rennwagen' }, br = $('#beispielreiter');
    function zeige(id, btn) {
      var e = ex.filter(function (x) { return x.id === id; })[0], L = Ideen.lists[e.list].words, f = $('#werkflaeche'); $$('button', br).forEach(function (b) { b.setAttribute('aria-selected', String(b.dataset.b === id)); });
      f.innerHTML = '<div class="werknamen"><h3>' + esc(e.title) + '</h3><p>' + NOTIZ[id] + '</p><dl><div><dt>Groß</dt><dd class="s1">' + names(L, 1) + '</dd></div><div><dt>Mittel</dt><dd class="s2">' + names(L, 2) + '</dd></div><div><dt>Klein</dt><dd class="s3">' + names(L, 3) + ' …</dd></div></dl><button type="button" class="knopf blau">Mit diesem Beispiel starten</button></div><figure class="werkmotiv" style="background:' + ({ buch: '#efe9db', dino: '#ffe9a8', loewe: '#f3e7d3', koffer: '#1d5a46' }[id] || '#ffcf1a') + '"><img src="img/motiv/' + id + '.png" alt="Motiv: ' + esc(e.title) + '"></figure><figure class="werkszene"><img src="img/band/' + id + '.jpg" alt="' + esc(e.title + ', gezeigt auf: ' + where(e)) + '"><figcaption>' + esc(where(e)) + '</figcaption></figure>';
      $('button', f).onclick = function () { useExample(e); }; if (btn) { f.classList.remove('neu'); void f.offsetWidth; f.classList.add('neu'); }
    }
    Object.keys(NOTIZ).forEach(function (id) { var b = el('button', { type: 'button', role: 'tab', 'data-b': id }, KURZ[id]); b.onclick = function () { zeige(id, true); }; br.appendChild(b); }); zeige('platte');
    var mg = $('#motivgitter'); function showCat(c) { grid(mg, function () { return catList(c); }, false, function (s, G) { useShape(s, G); }); } tabs($('#motivreiter'), 'musik', showCat); showCat('musik');
    var mkk = $('#menuekategorien'); SHAPES.cats.forEach(function (c) { var n = SHAPES.list.filter(function (s) { return s.cat === c[0]; }).length, b = el('button', { type: 'button' }, esc(c[1]) + '<small>' + n + ' Formen</small>'); b.onclick = function () { closeMenu(); go('motive'); tabs($('#motivreiter'), c[0], showCat); showCat(c[0]); }; mkk.appendChild(b); });
    $('#produktliste').innerHTML = PRODUCTS.map(function (p, i) { return '<details' + (i ? '' : ' open') + '><summary>' + p.name + '<span>' + p.kurz + '</span></summary><div class="produktinhalt"><img src="img/band/' + p.img + '.jpg" alt="Beispiel: ' + p.name + '" loading="lazy" width="800" height="900"><div>' + p.text.map(function (t) { return '<p>' + t + '</p>'; }).join('') + '<p><button type="button" class="knopf hell" data-produkt="' + p.id + '">' + p.name + ' gestalten</button></p></div></div></details>'; }).join('');
    $$('[data-produkt]').forEach(function (b) { b.onclick = function () { set('product', b.dataset.produkt); openStudio(own().length ? 'produkt' : 'namen'); }; });
  }
  /* ---------- Anleitung: Film und Bilder ---------- */
  var BILDER = [['Produkt antippen', 'Poster, Acrylglas, Metall, T-Shirt oder Hoodie: Worauf willst Du drucken?', 'Hand tippt auf die Kachel T-Shirt', 'produkt'], ['Namen eintippen', 'Tipp ins blaue Feld und schreib los. Mindestens drei Namen.', 'Hand tippt in das Namensfeld', 'namen'], ['Kontur wählen', SHAPES.list.length + ' Umrisse oder Dein eigenes Foto. Dazu Farben und Schrift.', 'Hand tippt auf die Gitarre', 'kontur'], ['Größe angeben', 'Breite mal Höhe fürs Wandbild, Kleidergröße fürs Shirt.', 'Hand tippt auf eine Größe', 'groesse'], ['Person wählen', 'Nur bei Kleidung: Geschlecht, Körpergröße und Figur.', 'Hand tippt auf eine Figur', 'person'], ['Anordnung wählen', 'Klar, Kontur oder Mosaik. Bei Schallplatten dazu die Rille.', 'Hand tippt auf die Anordnung Mosaik', 'anordnung'], ['Szene ansehen', 'Such den Raum aus und zieh das Bild an seinen Platz.', 'Hand tippt auf den Raum Musikzimmer', 'szene'], ['Datei speichern', 'PNG oder SVG laden und an Deine Druckerei schicken.', 'Hand tippt auf PNG speichern', '']];
  function anleitung() {
    $$('[data-bilder]').forEach(function (o) { o.innerHTML = BILDER.map(function (b, i) { return '<li data-nr="' + (i + 1) + '" data-s="' + b[3] + '"><img src="img/anleitung/' + (i + 1) + '.webp" alt="' + esc(b[2]) + '" loading="lazy" width="760" height="760"><h4>' + (b[3] ? '<b>' + (i + 1) + '</b>' : '<b class="ok" aria-hidden="true">✓</b>') + '<span>' + b[0] + '</span></h4><p>' + b[1] + '</p></li>'; }).join(''); });
    $$('[data-film]').forEach(function (k) {
      var art = matchMedia('(max-width:700px)').matches ? 'hoch' : 'quer'; k.classList.add(art); k.innerHTML = '<video playsinline preload="none" poster="video/anleitung-' + art + '.webp" aria-label="Film: Silbenschnitt Schritt für Schritt"></video><button type="button" class="filmstart"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4v16l13-8z"/></svg><span>Film abspielen</span></button>'; var v = $('video', k), b = $('button', k);
      b.onclick = function () { if (!v.src) v.src = 'video/anleitung-' + art + '.mp4'; b.hidden = true; v.controls = true; $$('video').forEach(function (o) { if (o !== v) o.pause(); }); var p = v.play(); if (p) p.catch(function () { b.hidden = false; }); }; v.addEventListener('ended', function () { v.controls = false; b.hidden = false; $('span', b).textContent = 'Noch einmal'; v.load(); });
    });
    var d = $('#anleitung'); $$('[data-anleitung]').forEach(function (b) { b.onclick = function () { $$('[data-nr]', d).forEach(function (l) { l.classList.toggle('hier', !$('#ansicht-studio').hidden && l.dataset.s === S.step); }); d.showModal(); $('.ainhalt', d).scrollTop = 0; $('#at').focus(); }; }); $('#anleitungzu').onclick = function () { d.close(); }; d.addEventListener('click', function (e) { if (e.target === d) d.close(); }); d.addEventListener('close', function () { $('video', d).pause(); });
    $('#filmnochmal').onclick = function () { go('start'); window.scrollTo({ top: 0, behavior: 'instant' }); if (window.Startfilm) Startfilm.spiel(true); };
  }
  function resetForm() { S.grow = 0; S.stretch = 1; S.tilt = 0; S.flip = false; }
  function pickShape(id) { S.shape = id; S.custom = null; S.fotoInForm = false; var s = SHAPES.get(id); if (s.wort) { S.wt = s.wort.t; S.wf = s.wort.f; S.wb = s.wort.b; } return loadShape().then(function (s) { if (s.disc) S.variant = 'rille'; else if (s.wort) { S.variant = 'kontur'; S.va = 1; } else if (S.variant === 'rille' || S.va) { S.variant = 'klar'; S.va = 0; } suitProduct(); autoPrint(); return s; }); }
  function useShape(s, G) { resetForm(); if (S.exLook) plainLook(); pickShape(s.id).then(function () { openStudio('produkt'); }); }
  function suitProduct() { if (isCloth()) return; var s = shape(), q = s.w * S.stretch > s.h * 1.15; if (q !== S.wcm > S.hcm && S.rot === 0) { var t = S.wcm; S.wcm = S.hcm; S.hcm = t; } }
  function applyLook(l) { S.look = l.id; S.bg1 = l.bg; S.t1 = l.t[0]; S.t2 = l.t[1]; S.t3 = l.t[2]; S.contourC = S.c3 = l.c; S.detC = l.e || l.c; S.fC = S.fE = S.fT = false; S.c2 = S.shC = S.labC = l.t[0]; S.cgC = l.bg; S.bunt = false; S.words.forEach(function (w) { w.c = S['t' + w.p]; delete w.f; }); }
  /* Vorgabe: schwarze Form, gelbe, weiße und blasse Namen */
  function plainLook() { applyLook(Ideen.looks[0]); S.font = 'anton'; S.bold = S.italic = false; S.upper = true; S.cn = 1; S.exLook = false; if (!isCloth()) S.base = '#ffffff'; }
  function useExample(e) {
    resetForm(); S.shape = e.shape; S.custom = null; S.fotoInForm = false; S.font = e.font; S.bold = !!e.bold; S.italic = !!e.italic; S.upper = e.upper !== false; S.bgMode = 'farbe'; S.cn = e.cn || 1; S.contourW = 6; S.cdash = 'voll'; S.sh = !!e.sh; S.cgOn = !!e.cgOn; S.det = 'frei'; S.rot = e.rot || 0; S.lab1 = e.lab ? e.lab[0] : ''; S.lab2 = e.lab ? e.lab[1] : ''; S.wall = [0, 0]; S.pos = { vorn: [0, 0], hinten: [0, 0] };
    applyLook(Ideen.looks.filter(function (l) { return l.id === e.look; })[0]); if (e.bunt) spread('bunt'); S.exLook = true; setProduct(e.product); S.out = e.out || (isCloth() ? 'ohne' : 'farbe');
    ['wcm', 'hcm', 'room', 'frame', 'base', 'gcolor', 'who', 'build', 'size', 'side'].forEach(function (k) { if (e[k] !== undefined) S[k] = e[k]; }); S.file = S.out === 'ohne' ? 'png' : 'pngbg'; S.printAuto = true;
    loadShape().then(function () { S.variant = e.variant; S.va = 0; autoPrint(); openStudio('namen'); });
  }

  /* ================= Ansichten ================= */
  var VIEWS = ['start', 'studio', 'nutzungsbedingungen', 'impressum', 'datenschutz'];
  function show(v) { VIEWS.forEach(function (n) { $('#ansicht-' + n).hidden = n !== v; }); document.body.classList.toggle('im-studio', v === 'studio'); document.documentElement.classList.toggle('im-studio', v === 'studio'); }
  function route() {
    var h = decodeURIComponent(location.hash.slice(1)) || 'start', m = h.match(/^studio(?:-([a-z]+|\d))?$/); closeMenu();
    if (m) { if ($('#ansicht-studio').hidden) { show('studio'); document.documentElement.scrollTop = 0; window.scrollTo({ top: 0, behavior: 'instant' }); } loadShape().then(function () { step(ALLE.indexOf(m[1]) >= 0 ? m[1] : own().length ? S.step : 'produkt'); }).catch(function (e) { $('#bildunterschrift').textContent = e.message; }); return; }
    if (h === 'impressum' || h === 'datenschutz' || h === 'nutzungsbedingungen') { show(h); window.scrollTo(0, 0); return; }
    show('start'); var t = h !== 'start' && document.getElementById(h); if (t) t.scrollIntoView(); else if (h === 'start') window.scrollTo(0, 0);
  }
  function go(h) { if (location.hash === '#' + h) route(); else location.hash = h; }
  function openStudio(n) { shapeGrid.done = 0; sync(); go('studio-' + n); }
  function closeMenu() { $('#menue').classList.remove('offen'); $('.burger').setAttribute('aria-expanded', 'false'); $('#ideenmenue').open = false; }
  $('.burger').onclick = function () { var o = $('#menue').classList.toggle('offen'); this.setAttribute('aria-expanded', String(o)); };
  document.addEventListener('click', function (e) { if (!e.target.closest('#ideenmenue')) $('#ideenmenue').open = false; var a = e.target.closest('a[href^="#"]'); if (a && a.getAttribute('href') === location.hash) { e.preventDefault(); route(); } });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
  window.addEventListener('hashchange', route);

  /* ================= Studio ================= */
  function step(n) {
    var fl = ablauf(); if (fl.indexOf(n) < 0) n = n === 'person' ? 'groesse' : 'produkt';
    if (fl.indexOf(n) > 1 && own().length < MIN) { n = 'namen'; tipNames('Es fehlen noch Namen. Trag mindestens ' + MIN + ' ein, dann geht es weiter.'); if (location.hash !== '#studio-namen') history.replaceState(null, '', '#studio-namen'); setTimeout(function () { var r = $$('#namenliste input[type=text]').filter(function (i) { return !i.value.trim(); })[0]; if (r) r.focus(); }, 30); }
    var was = S.step, moved = was !== n, vor = fl.indexOf(n) >= fl.indexOf(was); S.step = n; karteZu(); $$('.schritt').forEach(function (s) { var on = s.dataset.s === n; if (on && s.hidden && !Buehne.ruhig()) { s.classList.remove('rein', 'raus'); void s.offsetWidth; s.classList.add(vor ? 'rein' : 'raus'); } s.hidden = !on; });
    skala(); $('#buehne').dataset.s = n; weiterText(); $('#weiter').className = 'knopf ' + (n === 'szene' ? 'gelb' : 'dunkel');
    if (moved || !step.init) R.view = SICHT[n]; step.init = 1; if (n === 'kontur') { shapeUi(); loadPreviewFonts(); } if (n === 'namen') names2(); if (n === 'person') personen();
    sync(); save(); window.scrollTo({ top: 0, behavior: 'instant' }); if (moved) { var h = $('#t-' + n); h && h.focus({ preventScroll: true }); }
    if (fertig()) { if (!R.res || R.sig !== sigOf()) { thumbs(); generate(); } else { redraw(); thumbs(); } } else ensureLive();
  }
  /* Skala oben: Der Schnitt läuft von Schritt zu Schritt mit */
  function skala() {
    var fl = ablauf(), ol = $('#skalaliste'), i = Math.max(0, fl.indexOf(S.step)), n = fl.length, key = fl.join();
    if (ol._k !== key) { ol._k = key; ol.innerHTML = ''; fl.forEach(function (t, q) { var li = el('li'), b = el('button', { type: 'button', 'data-s': t }, '<i>' + (q + 1) + '</i><span>' + NAME[t] + '</span>'); b.onclick = function () { go('studio-' + t); }; li.appendChild(b); ol.appendChild(li); }); }
    $$('button', ol).forEach(function (b, q) { b.classList.toggle('fertig', q < i); if (q === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); b.classList.toggle('zu', q > 1 && own().length < MIN); });
    $('.skala').classList.toggle('ende', i === n - 1); $('.skala').style.setProperty('--n', n); $('.skala').style.setProperty('--i', i); $('#skalaname').textContent = NAME[S.step]; $('#skalazahl').textContent = 'Schritt ' + (i + 1) + ' von ' + n;
  }
  $('#weiter').onclick = function () { var fl = ablauf(), i = fl.indexOf(S.step); if (S.step === 'namen' && own().length < MIN) { var leer = $('#namenliste li.dran input[type=text]'); if (leer) { leer.focus(); return; } } if (S.step === 'szene') $('#laden').scrollIntoView({ behavior: Buehne.ruhig() ? 'auto' : 'smooth' }); else go('studio-' + fl[i + 1]); };
  /* Steht der Speicherknopf im Bild, braucht es unten keinen zweiten gelben Knopf */
  if (window.IntersectionObserver) new IntersectionObserver(function (e) { $('.fussleiste').classList.toggle('amziel', e[0].isIntersecting && S.step === 'szene'); }, { rootMargin: '0px 0px -84px 0px' }).observe($('#speichern'));
  $('#zurueck').onclick = function () { var fl = ablauf(), i = fl.indexOf(S.step); go(i < 1 ? 'start' : 'studio-' + fl[i - 1]); };

  /* ---------- Kontur: Form, Farben, Schrift ---------- */
  var unter = 'form';
  function unterZeigen(u) { unter = u; $$('#unterreiter button').forEach(function (b) { b.setAttribute('aria-selected', String(b.dataset.u === u)); }); $$('[data-unter]').forEach(function (d) { d.hidden = d.dataset.unter !== u; }); if (u === 'farben') { welten(); farbtafel(); } if (u === 'schrift') loadPreviewFonts(); }
  $$('#unterreiter button').forEach(function (b) { b.onclick = function () { unterZeigen(b.dataset.u); if (innerWidth <= 860) window.scrollTo({ top: 0, behavior: Buehne.ruhig() ? 'auto' : 'smooth' }); }; });
  var cat = 'musik';
  function shapeUi() { shapeGrid(); variantStrip(); wordFonts(); unterZeigen(unter); }
  function shapeGrid() {
    var q = $('#formsuche').value.trim().toLowerCase(), sh = SHAPES.get(S.shape); if (!q && sh && !shapeGrid.done) cat = sh.cat; shapeGrid.done = 1; $('#studioreiter').hidden = !!q; tabs($('#studioreiter'), cat, function (c) { cat = c; shapeGrid(); variantStrip(); });
    grid($('#studiogitter'), function () { return q ? SHAPES.all().then(function () { return SHAPES.list.filter(function (s) { var c = SHAPES.cats.filter(function (c) { return c[0] === s.cat; })[0]; return (s.name + ' ' + (s.gn || '') + ' ' + (s.tip || '') + ' ' + c[1]).toLowerCase().indexOf(q) >= 0; }); }) : catList(cat); }, true, function (s, G) { choose(G && G.some(function (x) { return x.id === S.shape; }) ? S.shape : s.id, !!G); });
  }
  function choose(id, scroll) { var alt = SHAPES.get(S.shape), neu = SHAPES.get(id); if (S.exLook && alt !== neu && !(alt && alt.g && alt.g === neu.g)) plainLook(); pickShape(id).then(function (s) { mark(); variantStrip(); welten.k = ''; changed(true); if (scroll) { var a = $('#ansichten'), r = a.getBoundingClientRect(); if (r.top < 130 || r.bottom > innerHeight - 90) a.scrollIntoView({ block: 'center', behavior: Buehne.ruhig() ? 'auto' : 'smooth' }); } }).catch(function (e) { $('#bildunterschrift').textContent = e.message; }); }
  function mark() { $$('#studiogitter button').forEach(function (b) { var s = SHAPES.get(b.dataset.id), G = SHAPES.group(s), on = s.id === S.shape || !!(G && G.some(function (q) { return q.id === S.shape; })); b.setAttribute('aria-pressed', String(on)); if (on && G) { var v = SHAPES.get(S.shape); if (v.out) { var o = $('svg', b), t = document.createElement('div'); t.innerHTML = icon(v); o.replaceWith(t.firstChild); } } }); }
  function variantStrip() { var s = SHAPES.get(S.shape), G = SHAPES.group(s), box = $('#ansichten'); box.hidden = !G || !s.out; if (box.hidden) return; $('#ansichtentitel').textContent = s.g === 'land' ? 'Welches Land?' : s.gn + ': Welche Ansicht gefällt Dir?'; var r = $('#ansichtenreihe'); r.innerHTML = ''; G.forEach(function (v) { var b = el('button', { type: 'button', 'aria-pressed': String(v.id === S.shape) }, icon(v) + '<span>' + esc(v.name) + '</span>'); b.onclick = function () { choose(v.id); }; r.appendChild(b); }); var a = $('[aria-pressed=true]', r); if (a) r.scrollLeft = Math.max(0, a.offsetLeft - r.offsetLeft - 80); }
  $('#formsuche').addEventListener('input', function () { clearTimeout(shapeGrid.t); shapeGrid.t = setTimeout(function () { shapeGrid(); }, 180); });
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
    if (!$('#rechteja').checked) { $('#rechtefehler').textContent = 'Setz zuerst das Häkchen, dann kannst Du ein Bild auswählen.'; $('#rechteja').focus(); return; }
    rechteOk = true; rechteDlg.close(); if (inp.files.length) inp.dispatchEvent(new Event('change', { bubbles: true })); else inp.click();
  });
  $('#eigeneform').addEventListener('change', function () {
    var f = this.files[0], m = $('#formmeldung'), j = ++fotoJob; this.value = ''; if (!f) return; $('#fotostand').hidden = false; $('#umrissknopf').hidden = $('#fotohinter').hidden = true; m.className = 'meldung'; m.textContent = 'Foto wird geöffnet …';
    readImage(f, 3000).then(function (c) { scan(c, true); return Eigen.open(c, 'Eigenes Foto', function (s) { if (j === fotoJob) m.textContent = s === 'laden' ? 'Freisteller wird einmalig geladen, etwa 8 MB …' : 'Motiv wird freigestellt …'; }); }).then(function (s) {
      if (j !== fotoJob) return; scan(null); if (!s) throw new Error('kein Umriss'); m.textContent = Eigen.art() === 'ersatz' ? 'Der Freisteller läuft in diesem Browser nicht. Der Umriss wurde nach der Hintergrundfarbe gezeichnet, bessere ihn mit dem Pinsel nach.' : Eigen.beschnitten() ? 'Fertig. Auf dem Foto reicht das Motiv bis an den Bildrand, dort endet der Umriss gerade. Mit etwas Platz rundherum wird er vollständig.' : 'Fertig. Der Umriss ist jetzt Deine Form.'; resetForm(); takeOwn(s); $('#umrissknopf').hidden = $('#fotohinter').hidden = false;
    }).catch(function (e) { if (j !== fotoJob) return; scan(null); console.warn(e); m.className = 'meldung fehler'; m.textContent = 'In diesem Bild ist kein klares Motiv zu finden. Nimm ein Foto, auf dem es ganz zu sehen ist.'; });
  });
  function takeOwn(s) { S.custom = s; S.shape = 'eigene'; R.s = s; if (S.variant === 'rille' || S.va) { S.variant = 'klar'; S.va = 0; } if (S.det === 'aus') S.det = 'frei'; suitProduct(); autoPrint(); mark(); variantStrip(); miniOwn(s); if (S.fotoInForm) R.img = Eigen.image(); changed(true); }
  function miniOwn(s) { var c = $('#fotomini'), x = c.getContext('2d'), k = 200 / Math.max(s.w, s.h); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 220, 220); x.setTransform(k, 0, 0, k, 110 - s.w * k / 2, 110 - s.h * k / 2); x.fillStyle = '#1b1a1f'; x.fill(new Path2D(s.out[0]), 'evenodd'); if (s.b) { x.fillStyle = '#fff'; x.fill(new Path2D(s.b), 'evenodd'); } }
  function scan(img) { // Abtasten sichtbar machen
    scan.on = img; var c = $('#fotomini'), x = c.getContext('2d'); if (!img) return; var k = 220 / Math.max(img.width, img.height), w = img.width * k, h = img.height * k, t0 = performance.now(); (function run(now) { if (scan.on !== img) return; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 220, 220); x.drawImage(img, 110 - w / 2, 110 - h / 2, w, h); var y = Buehne.ruhig() ? 110 : 110 + Math.sin((now - t0) / 420) * h / 2; x.fillStyle = 'rgba(42,60,255,.18)'; x.fillRect(110 - w / 2, 110 - h / 2, w, Math.max(0, y - 110 + h / 2)); x.fillStyle = '#2a3cff'; x.fillRect(110 - w / 2, y - 1.5, w, 3); requestAnimationFrame(run); })(t0);
  }
  var ed = null, dlg = $('#freisteller');
  $('#umrissknopf').onclick = function () { if (!Eigen.has()) return; dlg.showModal(); ed = Eigen.editor($('#fbild'), function () { clearTimeout(dlg._t); }); $('#fschwelle').value = 100 - Eigen.editorValue('T'); $('#fglatt').value = Eigen.editorValue('smooth'); $('#fdetail').value = Eigen.editorValue('det'); $('#floch').checked = Eigen.editorValue('holes'); $('#feins').checked = Eigen.editorValue('one'); $('input[name=fmodus][value="1"]').checked = true; ed.size(+$('#fpinsel').value); };
  $$('input[name=fmodus]').forEach(function (i) { i.onchange = function () { ed && ed.mode(+i.value); }; }); $('#fpinsel').oninput = function () { ed.size(+this.value); }; $('#fschwelle').oninput = function () { ed.set('T', 100 - this.value); }; $('#fglatt').oninput = function () { ed.set('smooth', +this.value); }; $('#fdetail').oninput = function () { ed.set('det', +this.value); }; $('#floch').onchange = function () { ed.set('holes', this.checked); }; $('#feins').onchange = function () { ed.set('one', this.checked); }; $('#fundo').onclick = function () { ed.undo(); }; $('#fneu').onclick = function () { ed.reset(); }; $('#fzu').onclick = function () { dlg.close(); };
  $('#ffertig').onclick = function () { var s = Eigen.shape(); if (!s) return; dlg.close(); takeOwn(s); $('#formmeldung').className = 'meldung'; $('#formmeldung').textContent = 'Der neue Umriss ist übernommen.'; };

  /* Schriftzug als Form */
  function wordFonts() { var b = $('#wortschriften'); if (!b.children.length) Motif.formFonts.forEach(function (f) { b.appendChild(el('label', {}, '<input type="radio" name="wf" data-k="wf" value="' + f[0] + '"><span style="font-family:\'W-' + f[0] + '\',Figtree">' + esc(f[1]) + '</span>')); }); var d = $('#wortfach'); if (d.open) loadWordFonts(); }
  function loadWordFonts() { if (loadWordFonts.done) return; loadWordFonts.done = 1; Motif.formFonts.forEach(function (f) { new FontFace('W-' + f[0], 'url(fonts/' + f[0] + '.ttf)').load().then(function (x) { document.fonts.add(x); }).catch(function () {}); }); }
  $('#wortfach').addEventListener('toggle', function () { if (this.open) loadWordFonts(); });
  var wordT; function takeWord(now) { var t = S.wt.trim(); if (!t) { if (now) $('#textform').focus(); return; } clearTimeout(wordT); wordT = setTimeout(function () { Motif.textShape({ t: S.wt, f: S.wf, b: S.wb, s: S.ws }).then(function (s) { if (!s) return; S.custom = s; S.shape = 'text'; R.s = s; S.fotoInForm = false; S.variant = 'kontur'; S.va = 1; suitProduct(); autoPrint(); mark(); variantStrip(); changed(true); }).catch(function (e) { $('#bildunterschrift').textContent = e.message; }); }, now ? 0 : 320); }
  function wordLive() { return S.shape === 'text' || /^w-/.test(S.shape); }
  $('#textform').addEventListener('input', function () { S.wt = this.value; if (wordLive()) takeWord(); }); $('#textformknopf').onclick = function () { S.wt = $('#textform').value; takeWord(true); };
  $('#formzurueck').onclick = function () { resetForm(); changed(true); };

  /* ---------- 3 Namen ---------- */
  function parse(txt, p) { return txt.split(/[\n\r;]+/).reduce(function (a, l) { return a.concat(l.indexOf('\t') >= 0 ? l.split('\t') : l.split(',')); }, []).map(function (t) { t = t.replace(/^["'\s•*–-]+|["'\s]+$/g, '').replace(/\s+/g, ' '); var m = t.match(/^([123])[\s.):]+(\S.*)$/); return m ? { t: m[2].slice(0, 60), p: +m[1] } : { t: t.slice(0, 60), p: p }; }).filter(function (w) { return w.t && !/^\d$/.test(w.t); }); }
  /* Farbe richtet sich nach der Größe, bis jemand selbst eine Farbe wählt (f = fest) */
  function neueFarbe(p) { var v = S.words[S.words.length - 1]; return v && v.f ? { c: v.c, f: 1 } : { c: S['t' + p] }; }
  function blank() { var n = S.words.length, p = n === 0 ? 1 : n === 1 ? 2 : 3, q = neueFarbe(p), w = { t: '', p: p, c: q.c, neu: 1 }; if (q.f) w.f = 1; return w; }
  /* immer mindestens drei Zeilen und am Ende eine freie */
  function pad3() { while (S.words.length < MIN || (S.words.length < MAXW && S.words[S.words.length - 1].t.trim())) S.words.push(blank()); }
  function addWords(l) { S.words = own(); var n = 0; l.forEach(function (w) { if (S.words.length >= MAXW || S.words.some(function (o) { return o.t.toLowerCase() === w.t.toLowerCase(); })) return; S.words.push({ t: w.t, p: w.p, c: S['t' + w.p] }); n++; }); names2(); changed(true); return n; }
  function tipNames(t) { $('#namentipp').textContent = t || ''; tipNames.fix = !!t; }
  function rowOf(w) { return $$('#namenliste li')[S.words.indexOf(w)]; }
  function names2() {
    pad3(); var ul = $('#namenliste'); ul.innerHTML = ''; S.words.forEach(function (w) { ul.appendChild(row(w)); }); count();
  }
  function row(w) {
    var i = S.words.indexOf(w), li = el('li', { 'data-p': w.p }), c = el('input', { type: 'color', value: w.c, 'aria-label': 'Farbe für Name ' + (i + 1) }), cl = el('label', { class: 'namensfarbe' }), inp = el('input', { type: 'text', maxlength: 60, autocomplete: 'off', enterkeyhint: 'next', 'aria-label': 'Name ' + (i + 1), placeholder: ['Ersten Namen eintippen', 'Zweiten Namen eintippen', 'Dritten Namen eintippen'][i] || 'Noch einen Namen eintippen' }), nr = el('span', { class: 'nr', 'aria-hidden': 'true' }, String(i + 1)), g = el('div', { class: 'stufen', role: 'group', 'aria-label': 'Größe von Name ' + (i + 1) }), x = el('button', { type: 'button', class: 'weg', 'aria-label': 'Name ' + (i + 1) + ' entfernen' }); inp.value = w.t; cl.style.setProperty('--f', w.c); cl.appendChild(c); if (!w.t) li.classList.add('leer');
    c.addEventListener('input', function (e) { e.stopPropagation(); w.c = c.value; w.f = 1; cl.style.setProperty('--f', c.value); delete w.neu; S.look = ''; follow(w); changed(false); });
    inp.addEventListener('input', function () { var was = !!w.t.trim(); w.t = inp.value; li.classList.toggle('leer', !w.t.trim()); if (w.t.trim()) delete w.neu; tipNames.fix = false; if (!was && w.t.trim() && w === S.words[S.words.length - 1] && S.words.length < MAXW) { var b = blank(); S.words.push(b); var n = row(b); n.classList.add('neu'); ul().appendChild(n); } count(); leiste(); skala(); tippen(); });
    inp.addEventListener('paste', function (e) { var t = (e.clipboardData || window.clipboardData).getData('text'); if (/[\n\r;\t]|,.*,/.test(t)) { e.preventDefault(); addWords(parse(t, 3)); } });
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); next(w); } else if (e.key === 'Backspace' && !inp.value && S.words.length > MIN) { var q = S.words[S.words.indexOf(w) - 1]; if (q) { e.preventDefault(); drop(w); var p = rowOf(q); p && $('input[type=text]', p).focus(); } } });
    [[1, 'groß'], [2, 'mittel'], [3, 'klein']].forEach(function (q) { var b = el('button', { type: 'button', 'aria-pressed': String(w.p === q[0]), 'aria-label': q[1], title: q[1] }, 'A'); b.onclick = function () { w.p = q[0]; if (!w.f) { w.c = c.value = S['t' + w.p]; cl.style.setProperty('--f', w.c); } $$('button', g).forEach(function (o, i) { o.setAttribute('aria-pressed', String(i + 1 === q[0])); }); li.dataset.p = q[0]; count(); changed(true); }; g.appendChild(b); });
    x.onclick = function () { drop(w); }; li.appendChild(nr); li.appendChild(cl); li.appendChild(inp); li.appendChild(g); li.appendChild(x); return li;
  }
  /* Handy: beim Tippen bleiben nur Vorschau und Feld auf dem Schirm */
  var schmal = matchMedia('(max-width:860px) and (pointer:coarse)'), tippEnde;
  function tippAnsicht(an) { document.documentElement.classList.toggle('tippt', an); }
  function zeileZeigen(li) { var b = $('#buehne').getBoundingClientRect().bottom, r = li.getBoundingClientRect(); window.scrollBy({ top: r.top - b - 14, behavior: 'instant' }); }
  $('#namenliste').addEventListener('focusin', function (e) { if (!schmal.matches || e.target.type !== 'text') return; clearTimeout(tippEnde); var li = e.target.closest('li'); tippAnsicht(true); setTimeout(function () { zeileZeigen(li); }, 60); setTimeout(function () { if (document.activeElement === e.target) zeileZeigen(li); }, 420); });
  $('#namenliste').addEventListener('focusout', function () { clearTimeout(tippEnde); tippEnde = setTimeout(function () { var a = document.activeElement; if (!a || !a.closest || !a.closest('#namenliste') || a.type !== 'text') tippAnsicht(false); }, 160); });
  /* beim Tippen sofort zeigen, was geschrieben wird */
  function tippen() { clearTimeout(tippen.t); tippen.t = setTimeout(function () { tippen.an = true; changed(true); tippen.an = false; }, 50); }
  function ul() { return $('#namenliste'); }
  function follow(w) { // noch leere Zeilen darunter übernehmen die Farbe als Vorschlag
    for (var i = S.words.indexOf(w) + 1; i < S.words.length; i++) { var q = S.words[i]; if (q.t.trim() || !q.neu) break; q.c = w.c; q.f = 1; var li = rowOf(q); if (li) { $('.namensfarbe', li).style.setProperty('--f', w.c); $('input[type=color]', li).value = w.c; } }
  }
  function next(w) { var i = S.words.indexOf(w) + 1; if (i >= S.words.length && S.words.length < MAXW) { S.words.push(blank()); ul().appendChild(row(S.words[i])); } var li = $$('#namenliste li')[i]; if (li) { $('input[type=text]', li).focus(); li.scrollIntoView({ block: 'nearest' }); } }
  function drop(w) { S.words.splice(S.words.indexOf(w), 1); names2(); changed(true); }
  $('#namemehr').onclick = function () { var e = S.words.filter(function (w) { return !w.t.trim(); })[0], li; if (!e) { e = blank(); S.words.push(e); ul().appendChild(row(e)); } li = rowOf(e); li.classList.remove('neu'); void li.offsetWidth; li.classList.add('neu'); $('input[type=text]', li).focus(); li.scrollIntoView({ block: 'center', behavior: Buehne.ruhig() ? 'auto' : 'smooth' }); };
  function count() {
    var l = own(), a = l.length, n = [0, 0, 0, 0]; l.forEach(function (w) { n[w.p]++; }); $('#namenzahl').textContent = a < MIN ? (a ? a + ' von mindestens ' + MIN + ' Namen eingetragen' : 'Noch keine Namen eingetragen') : a + ' Namen eingetragen. Du kannst jederzeit weitere ergänzen.'; $('#fuellbalken i').style.width = Math.min(100, a / 15 * 100) + '%'; $('#fuellbalken').classList.toggle('genug', a >= MIN); $('#namenleeren').hidden = !a; $('#ausprobieren').hidden = !!a; $('#namenkopfzeile').hidden = !a; dran(); $('#weiter').classList.toggle('wartet', S.step === 'namen' && a < MIN);
    if (tipNames.fix && a < MIN) return; tipNames.fix = false; var t = ''; { if (a >= MIN && a < 12) t = 'Bei wenigen Namen wiederholt Silbenschnitt sie, bis die Form voll ist. Ab etwa 15 wird es abwechslungsreich.'; else if (n[1] > 7 && n[1] > a * 0.4) t = 'Viele Namen sind groß. Am besten wirkt es, wenn nur drei bis fünf herausstechen.'; else if (a > 4 && !n[1]) t = 'Stell zwei oder drei Lieblinge auf groß, dann bekommt das Motiv einen Blickfang.'; else if (a > 70) t = 'Bei mehr als 70 Namen werden die kleinen sehr klein. Wähle dafür ein großes Format.'; } $('#namentipp').textContent = t;
  }
  /* die nächste leere Zeile hervorheben und dort Beispiele vortippen */
  function dran() {
    var li = $$('#namenliste li'), d = null; li.forEach(function (l) { var i = $('input[type=text]', l), e = !i.value.trim(); if (e && !d) d = l; l.classList.toggle('dran', l === d); $('.nr', l).textContent = li.indexOf(l) + 1; });
    if (d) vortippen($('input[type=text]', d), own().length ? null : 'Zum Beispiel '); weiterText();
  }
  function weiterText() { if (S.step !== 'namen') { var fl = ablauf(), nx = fl[fl.indexOf(S.step) + 1]; $('#weiter').textContent = nx ? ZU[nx] : 'Zur Druckdatei'; return; } var f = MIN - own().length; $('#weiter').textContent = f > 0 ? (f === MIN ? 'Tipp ' + MIN + ' Namen ein' : f === 1 ? 'Noch 1 Name fehlt' : 'Noch ' + f + ' Namen fehlen') : ZU.kontur; }
  function spread(how) { var l = S.words, pal = how === 'bunt' ? palette() : null; S.bunt = how === 'bunt'; l.forEach(function (w, i) { w.c = how === 'stufe' ? S['t' + w.p] : how === 'eine' ? (l[0].c || S.t1) : pal[i % pal.length]; if (how === 'stufe') delete w.f; else w.f = 1; }); }
  $$('[data-verteilen]').forEach(function (b) { b.onclick = function () { spread(b.dataset.verteilen); names2(); changed(false); }; });
  $('#listeknopf').onclick = function () { var l = parse($('#listenfeld').value, 3); if (l.length) { addWords(l); $('#listenfeld').value = ''; this.closest('details').open = false; } };
  $('#listendatei').addEventListener('change', function () { var f = this.files[0]; this.value = ''; if (f) f.arrayBuffer().then(function (b) { var t = new TextDecoder('utf-8').decode(b); if (t.indexOf('\ufffd') >= 0) t = new TextDecoder('windows-1252').decode(b); addWords(parse(t, 3)); }); });
  $('#namenleeren').onclick = function () { S.words = []; names2(); skala(); changed(true); };
  /* fertige Listen zum Ausprobieren */
  ['familie', 'bands', 'reise', 'team', 'tiere', 'filme', 'songs', 'autoren'].forEach(function (n) { if (!Ideen.lists[n]) return; var b = el('button', { type: 'button', 'data-liste': n }, esc(Ideen.lists[n].name)); b.onclick = function () { S.words = Ideen.lists[n].words.map(colored); tipNames.fix = false; names2(); skala(); changed(true); }; $('#themen').appendChild(b); });

  /* ---------- Namensleiste: in jedem Schritt sichtbar ---------- */
  var leisteKey = '';
  function leiste() {
    var l = own(), eigen = l.length > 0, W = eigen ? l : words(), D = current(), fehlt = {}; if (eigen && D && (R.sig === sigOf() || R.liveSig === sigOf())) D.used.forEach(function (n) { fehlt[n] = 1; });
    var key = JSON.stringify([eigen, S.step === 'namen' || S.step === 'kontur' ? S.step : '', W.map(function (w) { return [w.t, w.p, w.c]; }), Object.keys(fehlt)]); if (key === leisteKey) return; leisteKey = key; $('#namensleiste').classList.toggle('platzhalter', !eigen);
    $('#leistentext').textContent = eigen ? (S.step === 'kontur' ? innerWidth > 860 ? 'Tipp im Bild auf einen Namen, den Rahmen, den Hintergrund oder kleine Teile und ändere sie direkt.' : 'Tipp im Bild auf Namen, Rahmen oder Hintergrund.' : l.length === 1 ? 'Dein Name im Motiv' : 'Deine ' + l.length + ' Namen im Motiv') : S.step === 'namen' ? 'Noch Platzhaltertext. Tipp unten Deine Namen ein.' : 'Noch Platzhaltertext. Deine Namen kommen im nächsten Schritt.'; var box = $('#leistennamen'); box.innerHTML = ''; if (!eigen) W = W.slice(0, 14).concat([{ t: '…' }]);
    W.forEach(function (w) { var li = el('li'), t = '<i style="background:' + esc(w.c || S.t1) + '"></i>' + esc(w.t.trim()); if (eigen) { var b = el('button', { type: 'button', 'data-p': w.p, class: fehlt[w.t.trim().replace(/\s+/g, ' ')] ? 'fehlt' : undefined, title: 'Bearbeiten' }, t); b.onclick = function () { nameKarte(w, b); }; li.appendChild(b); } else li.innerHTML = '<span>' + t + '</span>'; box.appendChild(li); });
    if (eigen && S.step !== 'namen') { var li2 = el('li'), pb = el('button', { type: 'button', class: 'plus' }, '+ Name'); pb.onclick = function () { neuKarte(pb); }; li2.appendChild(pb); box.appendChild(li2); }
  }
  /* ---------- Direkt im Bild ändern: kleine Karte zum angetippten Teil ---------- */
  var karteVon = null;
  function karteZu(zurueck) { var k = $('#karte'); if (k.hidden) return; k.hidden = true; $('#karteninhalt').innerHTML = ''; if (zurueck && karteVon && karteVon.focus) karteVon.focus(); karteVon = null; stage.marke(null); }
  function karteAuf(titel, bau, von, cx, cy) {
    var k = $('#karte'), box = $('#karteninhalt'); karteVon = von || null; $('#kartentitel').textContent = titel; box.innerHTML = ''; bau(box); k.hidden = false; k.classList.remove('da'); void k.offsetWidth; k.classList.add('da');
    if (innerWidth <= 860) { k.style.left = k.style.top = ''; } else { var B = $('#bildflaeche').getBoundingClientRect(), b = k.offsetWidth, X = cx > B.right - b - 60 && cx > B.left + B.width / 2 ? B.left + 14 : B.right - b - 14; k.style.left = Math.max(12, X) + 'px'; k.style.top = Math.max(80, Math.min(innerHeight - k.offsetHeight - 12, B.top + 14)) + 'px'; }
    if (!$('input[type=text]', box)) $('#kartentitel').focus({ preventScroll: true });
  }
  $('#kartezu').onclick = function () { karteZu(true); };
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { karteZu(true); vollbild(false); } });
  document.addEventListener('pointerdown', function (e) { if (!$('#karte').hidden && !e.target.closest('#karte') && !e.target.closest('#bildflaeche') && !e.target.closest('#leistennamen')) karteZu(); });
  function nameKarte(w, von, cx, cy) {
    karteAuf(w.t.trim(), function (box) {
      var t = el('div', { class: 'farbreihe' }), g = el('div', { class: 'segment drei' }), z = el('div', { class: 'zeile' }), weg = el('button', { type: 'button', class: 'textknopf' }, 'Name entfernen'), um = el('button', { type: 'button', class: 'textknopf' }, 'Schreibweise ändern');
      [[1, 'Groß'], [2, 'Mittel'], [3, 'Klein']].forEach(function (q) { var b = el('button', { type: 'button', 'aria-pressed': String(w.p === q[0]) }, q[1]); b.onclick = function () { w.p = q[0]; if (!w.f) w.c = S['t' + w.p]; $$('button', g).forEach(function (o, i) { o.setAttribute('aria-pressed', String(i + 1 === w.p)); }); if (S.step === 'namen') names2(); male(); changed(true); }; g.appendChild(b); });
      function male() { tupfen(t, 'Farbe für ' + w.t, w.c, Farben.vorschlaege('t', S).concat(palette()).filter(function (c, i, a) { return !a.slice(0, i).some(function (q) { return Farben.weit(q, c) < 20; }); }).slice(0, 11), function (v) { w.c = v; w.f = 1; S.look = ''; if (S.step === 'namen') names2(); male(); changed(false); }); }
      weg.onclick = function () { karteZu(); drop(w); skala(); }; um.onclick = function () { var i = S.words.indexOf(w); karteZu(); go('studio-namen'); setTimeout(function () { var r = $$('#namenliste li')[i]; if (r) { r.scrollIntoView({ block: 'center' }); $('input[type=text]', r).focus(); } }, 140); };
      box.appendChild(el('p', { class: 'feldname' }, 'Farbe')); box.appendChild(t); male(); box.appendChild(el('p', { class: 'feldname' }, 'Größe')); box.appendChild(g); z.appendChild(um); if (own().length > MIN) z.appendChild(weg); box.appendChild(z);
    }, von, cx, cy);
  }
  function neuKarte(von) {
    karteAuf('Name hinzufügen', function (box) { var f = el('form', { class: 'neuform' }, '<input type="text" maxlength="60" autocomplete="off" enterkeyhint="done" aria-label="Neuer Name" placeholder="Namen eintippen"><button type="submit" class="knopf blau">Dazu</button>'), i = $('input', f); f.addEventListener('submit', function (e) { e.preventDefault(); if (!i.value.trim()) return; addWords([{ t: i.value.trim(), p: 3 }]); i.value = ''; i.focus(); }); box.appendChild(f); setTimeout(function () { i.focus(); }, 30); }, von);
  }
  var TEIL = { contourC: ['Rahmen', 'Linie um die Form'], bg1: ['Hintergrund in der Form', 'Rahmen, Elemente und Namen passen sich an.'], detC: ['Kleine Elemente', 'Zum Beispiel Augen, Fenster oder Saiten'], labC: ['Etikett', ''], base: ['Rund um die Form', ''], gcolor: ['Stofffarbe', ''] };
  function teilKarte(k, cx, cy) {
    karteAuf(TEIL[k][0], function (box) { var t = el('div', { class: 'farbreihe' }); if (TEIL[k][1]) box.appendChild(el('p', { class: 'hinweis' }, TEIL[k][1])); box.appendChild(t); (function male() { tupfen(t, TEIL[k][0], S[k], k === 'gcolor' ? CLOTH.map(function (c) { return c[0]; }) : Farben.vorschlaege(k, S), function (v) { if (k === 'base' && S.out === 'ohne') set('out', 'farbe'); set(k, v); male(); }); })();
      if (k === 'contourC') { var r = el('label', { class: 'regler' }, '<span>Stärke</span><input type="range" min="1" max="30" step="0.5">'), i = $('input', r); i.value = S.contourW; i.addEventListener('input', function (e) { e.stopPropagation(); set('contourW', +i.value); }); box.appendChild(r); }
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
    if (S.step === 'namen' && own().length < 1) { var f = $('#namenliste li.dran input[type=text]'); if (f) f.focus(); return; }
    if (R.view !== 'motiv') { if (isCloth()) teilKarte('gcolor', cx, cy); else karteZu(); return; } var t = treffer(wx, wy); if (!t) return;
    if (t.art === 'name') { var w = S.words.filter(function (q) { return q.t.trim().replace(/\s+/g, ' ') === t.w.raw; })[0]; if (w) { stage.marke(t.rahmen); nameKarte(w, null, cx, cy); } else karteZu(); return; } stage.marke(null); teilKarte(t.art, cx, cy);
  }
  function vollbild(an) { var d = document.documentElement; if (d.classList.contains('vollbild') === an) return; d.classList.toggle('vollbild', an); var b = $('#vollbild'); b.setAttribute('aria-pressed', String(an)); b.setAttribute('aria-label', an ? 'Vorschau wieder klein' : 'Vorschau groß zeigen'); }
  $('#vollbild').onclick = function () { vollbild(!document.documentElement.classList.contains('vollbild')); };

  /* ---------- Aussehen ---------- */
  /* Kombinationen als kleine Vorschau der eigenen Form */
  function welten() {
    var sh = shape(), box = $('#farbwelten'), k = (sh ? sh.id : '') + (sh && sh.id === 'eigene' ? sh.out[0].length : ''); if (!sh || welten.k === k && box.children.length) return; welten.k = k; box.innerHTML = ''; var sv = sh.out && sh.out[0].length < 60000 ? icon(sh) : '<svg viewBox="0 0 10 10"><circle cx="5" cy="5" r="4"/></svg>';
    Ideen.looks.forEach(function (l) { var b = el('button', { type: 'button', 'data-look': l.id, 'aria-pressed': String(l.id === S.look), style: '--grund:' + l.bg + ';--rahmen:' + l.c + ';--teil:' + l.e }, '<b>' + sv + '<em><i style="background:' + l.t[0] + '"></i><i style="background:' + l.t[1] + '"></i><i style="background:' + l.t[2] + '"></i></em></b><span>' + esc(l.name) + '</span>'); b.onclick = function () { welt(l); }; box.appendChild(b); });
  }
  function welt(l) { applyLook(l); rahmenPruefen(); S.exLook = false; if (S.bgMode === 'ohne') S.bgMode = 'farbe'; names2(); changed(); }
  $('#wuerfeln').onclick = function () { var o = Ideen.looks.filter(function (l) { return l.id !== S.look && l.id !== 'schwarz' && l.id !== 'weiss'; }), l = o[Math.floor(Math.random() * o.length)], sv = $('svg', this); if (!Buehne.ruhig() && sv.animate) sv.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(360deg)' }], { duration: 420, easing: 'cubic-bezier(.3,1.4,.5,1)' }); welt(l); var b = $('[data-look="' + l.id + '"]'); b && b.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
  Motif.fonts.forEach(function (f) { $('#schriften').appendChild(el('label', {}, '<input type="radio" name="font" data-k="font" value="' + f.id + '"><span><b style="font-family:\'F-' + f.id + '\',Figtree">' + esc(f.name) + '</b><small>' + f.art + '</small></span>')); });
  function loadPreviewFonts() { if (loadPreviewFonts.done) return; loadPreviewFonts.done = 1; Motif.fonts.forEach(function (f) { new FontFace('F-' + f.id, 'url(fonts/' + f.n + '.ttf)').load().then(function (x) { document.fonts.add(x); }).catch(function () {}); }); }
  /* Regler für Fotos: in der Form (i) und rund um die Form (o) */
  $$('[data-foto]').forEach(function (b) { var i = b.dataset.foto === 'i', K = i ? ['io', 'ib', 'ik', 'is', 'iu', 'imgZoom', 'imgX', 'imgY'] : ['oo', 'ob', 'ok', 'os', 'ou', 'oz', 'ox', 'oy']; b.innerHTML = [['Sichtbarkeit', 0, 1, 0.02], ['Helligkeit', -100, 100, 2], ['Kontrast', -100, 100, 2], ['Farbkraft', -100, 100, 2], ['Weichzeichnen', 0, 100, 2], ['Vergrößern', 1, 4, 0.05], ['Links, rechts', 0, 1, 0.01], ['Oben, unten', 0, 1, 0.01]].map(function (q, n) { return '<label class="regler"><span>' + q[0] + '</span><input type="range" min="' + q[1] + '" max="' + q[2] + '" step="' + q[3] + '" data-k="' + K[n] + '"></label>'; }).join('') + '<button type="button" class="textknopf">Regler zurücksetzen</button>'; $('button', b).onclick = function () { var D = defaults(); K.forEach(function (k) { S[k] = D[k]; }); changed(); }; });
  function loadPhoto(inp, meld, then) { $(inp).addEventListener('change', function () { var f = this.files[0], m = $(meld); this.value = ''; if (!f) return; m.className = 'meldung'; m.textContent = 'Bild wird geladen …'; readImage(f, 5000).then(function (c) { then(c); m.textContent = 'Bild übernommen: ' + c.width + ' × ' + c.height + ' Pixel.'; changed(); }).catch(function () { m.className = 'meldung fehler'; m.textContent = 'Dieses Bild kann Dein Browser nicht öffnen. Speichere es als JPG oder PNG und versuche es noch einmal.'; }); }); }
  loadPhoto('#bilddatei', '#bildmeldung', function (c) { R.img = c; S.bgMode = 'bild'; S.fotoInForm = false; }); loadPhoto('#hintergrunddatei', '#hintergrundmeldung', function (c) { R.img2 = c; S.out = 'bild'; S.file = 'pngbg'; });
  /* Farbtupfen: Vorschläge, die zum Hintergrund passen, und ein Feld für jede andere Farbe */
  function tupfen(box, label, act, liste, cb) {
    if (!box._t) { box._t = el('div', { class: 'tupfen' }); box._e = el('label', { class: 'eigen', title: 'Eigene Farbe' }, '<input type="color" aria-label="' + label + ': eigene Farbe">'); box._i = $('input', box._e); box._i.addEventListener('input', function (e) { e.stopPropagation(); box._cb(this.value); }); box._i.addEventListener('change', function (e) { e.stopPropagation(); }); box.appendChild(box._t); }
    box._cb = cb; act = String(act).toLowerCase(); var k = liste.join() + act; box._e.style.setProperty('--f', act); if (document.activeElement !== box._i) box._i.value = act; if (box._k === k) return; box._k = k; $$('button', box._t).forEach(function (b) { b.remove(); }); if (!box._e.parentNode) box._t.appendChild(box._e);
    liste.forEach(function (c) { var b = el('button', { type: 'button', 'aria-label': label + ' ' + c, 'aria-pressed': String(c === act), style: '--f:' + c }); b.onclick = function () { cb(c); }; box._t.insertBefore(b, box._e); }); box._e.classList.toggle('an', liste.indexOf(act) < 0);
  }
  function farbtafel() { $$('.farbzeile').forEach(function (z) { var k = z.dataset.farbe; tupfen(z, $('span', z).textContent, S[k], Farben.vorschlaege(k, S), function (v) { set(k, v); }); }); }
  /* Neuer Hintergrund: Rahmen, Elemente und Namen ziehen mit, außer sie sind selbst gewählt und noch gut zu sehen */
  function aussen() { return isCloth() && S.out === 'ohne' ? S.gcolor : S.out === 'farbe' ? S.base : S.out === 'ohne' ? '#ffffff' : null; }
  function rahmenPruefen() { var a = aussen(); if (a && !S.fC && S.bgMode === 'farbe' && Farben.kontrast(S.bg1, a) < 1.5 && Farben.kontrast(S.contourC, a) < 1.6) S.contourC = Farben.passend(S.bg1, a).c; }
  function anpassen() {
    var p = Farben.passend(S.bg1, aussen()), g = function (a, m) { return Farben.kontrast(a, S.bg1) >= m; };
    if (!S.fC || !g(S.contourC, 1.3)) { S.contourC = p.c; S.fC = false; } if (!S.fE || !g(S.detC, 2)) { S.detC = p.e; S.fE = false; } if (!S.fT || !g(S.t1, 2.4) || !g(S.t2, 2.4) || !g(S.t3, 2.4)) { S.t1 = p.t[0]; S.t2 = p.t[1]; S.t3 = p.t[2]; S.fT = false; }
    if (!g(S.labC, 2.4)) S.labC = S.t1; S.words.forEach(function (w) { if (!w.f || !g(w.c, 2)) { w.c = S['t' + w.p]; delete w.f; } });
  }
  function lin(h) { return [1, 3, 5].map(function (i) { var v = parseInt(h.substr(i, 2), 16) / 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); }
  function contrast(a, b) { var l = [a, b].map(function (h) { var c = lin(h); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }).sort(function (x, y) { return y - x; }); return (l[0] + 0.05) / (l[1] + 0.05); }
  function checkContrast() { var w = $('#kontrast'), g = S.bgMode === 'ohne' ? (S.out === 'farbe' ? S.base : isCloth() ? S.gcolor : null) : S.bg1, bad = []; if (g && !(S.bgMode === 'bild' && R.img)) words().forEach(function (x) { if (contrast(x.c, g) < 1.7) bad.push(x.t); }); w.hidden = !bad.length; if (g && !bad.length && S.det !== 'aus' && shape() && (shape().a.length || shape().b || shape().l.length) && contrast(S.detC, g) < 1.7) { w.hidden = false; w.innerHTML = 'Die kleinen Elemente heben sich kaum vom Hintergrund ab. <button type="button" class="linkknopf">Passend machen</button>'; } if (bad.length) w.innerHTML = (bad.length === 1 ? '„' + esc(bad[0]) + '“ hebt sich' : bad.length + ' Namen heben sich') + ' kaum vom ' + (S.bgMode === 'ohne' ? 'Untergrund' : 'Hintergrund') + ' ab. <button type="button" class="linkknopf">Passend machen</button>'; if (!w.hidden) $('button', w).onclick = function () { S.fC = S.fE = S.fT = false; S.words.forEach(function (q) { delete q.f; }); if (S.bgMode !== 'ohne') anpassen(); else S.words.forEach(function (q) { q.c = Farben.passend(S.out === 'farbe' ? S.base : S.gcolor).t[q.p - 1]; q.f = 1; }); names2(); changed(); }; }

  /* ---------- 1 Produkt ---------- */
  PRODUCTS.forEach(function (p) { $(p.art === 'wand' ? '#wahlwand' : '#wahlkleidung').appendChild(el('label', {}, '<input type="radio" name="product" data-k="product" value="' + p.id + '"><span><svg viewBox="0 0 48 48" aria-hidden="true">' + p.icon + '</svg>' + p.name + '</span>')); });
  Scene.rooms.forEach(function (r) { $('#raumwahl').appendChild(el('label', {}, '<input type="radio" name="room" data-k="room" value="' + r.id + '"><span><img src="img/raum/klein/' + r.id + '.webp" alt="" loading="lazy" width="360" height="270"><i>' + r.name + '</i></span>')); });
  Scene.sizes.forEach(function (s) { $('#groessen').appendChild(el('label', {}, '<input type="radio" name="size" data-k="size" value="' + s + '"><span>' + s + '</span>')); });
  CLOTH.forEach(function (c) { $('#stoffe').appendChild(el('label', { title: c[1] }, '<input type="radio" name="gcolor" data-k="gcolor" value="' + c[0] + '" aria-label="' + c[1] + '"><span style="background:' + c[0] + '"></span>')); });
  /* Person: Geschlecht, Körpergröße, Figur */
  [['frau', 'Frau'], ['mann', 'Mann']].forEach(function (q) { $('#wahlwho').appendChild(el('label', {}, '<input type="radio" name="who" data-k="who" value="' + q[0] + '"><span><img src="img/person/klein/' + q[0] + '_mittel.webp" alt="" width="240" height="319">' + q[1] + '</span>')); });
  [['klein', 'Klein', .74], ['mittel', 'Mittel', .87], ['gross', 'Groß', 1]].forEach(function (q) { $('#wahlheight').appendChild(el('label', {}, '<input type="radio" name="height" data-k="height" value="' + q[0] + '"><span><svg viewBox="0 0 40 84" aria-hidden="true"><path class="mass" d="M33 82V' + (82 - 78 * q[2]).toFixed(1) + 'M30 82h6M30 ' + (82 - 78 * q[2]).toFixed(1) + 'h6"/><g transform="translate(15 82) scale(' + q[2] + ')"><circle cx="0" cy="-70" r="7.500"/><path d="M-9-59h18l3 27h-5l-2-14v46h-4v-26h-2v26h-4v-46l-2 14h-5z"/></g></svg>' + q[1] + '</span>')); });
  [['schmal', 'Schmal'], ['mittel', 'Mittel'], ['korpulent', 'Korpulent']].forEach(function (q) { $('#wahlbuild').appendChild(el('label', {}, '<input type="radio" name="build" data-k="build" value="' + q[0] + '"><span><img data-figur="' + q[0] + '" alt="" width="240" height="319">' + q[1] + '</span>')); });
  function personen() { $$('[data-figur]').forEach(function (i) { var u = 'img/person/klein/' + S.who + '_' + i.dataset.figur + '.webp'; if (i.getAttribute('src') !== u) i.setAttribute('src', u); }); }
  function setProduct(p) { var was = isCloth(), q = S.product; S.product = p; if (isCloth() && !was && !S.sizeFix) { S.size = Scene.natural[S.who][S.build]; } if (q !== p && S.out !== 'bild') S.out = p === 'poster' || p === 'leinwand' ? 'farbe' : 'ohne'; S.file = S.out === 'ohne' ? 'png' : 'pngbg'; autoPrint(); }
  function formats() {
    var f = $('#formate'), quer = S.wcm > S.hcm, l = (S.product === 'poster' ? FORMATS.poster : FORMATS.platte).filter(function (q) { return q[0] === q[1] || (q[0] > q[1]) === quer; }), k = JSON.stringify(l) + S.wcm + 'x' + S.hcm; if (f._k === k) return; f._k = k; f.innerHTML = ''; var m = Math.max.apply(null, l.map(function (q) { return Math.max(q[0], q[1]); }));
    l.forEach(function (q) { var g = 16 + 40 * Math.max(q[0], q[1]) / m, a = q[0] / q[1], w = a > 1 ? g : g * a, h = a > 1 ? g / a : g, b = el('button', { type: 'button', 'aria-pressed': String(q[0] === S.wcm && q[1] === S.hcm) }, '<i style="width:' + w.toFixed(0) + 'px;height:' + h.toFixed(0) + 'px"></i><span>' + de(q[0]) + ' × ' + de(q[1]) + '</span>'); b.onclick = function () { S.wcm = q[0]; S.hcm = q[1]; changed(); }; f.appendChild(b); });
  }
  $('#masstausch').onclick = function () { var t = S.wcm; S.wcm = S.hcm; S.hcm = t; changed(); };
  function turnTip() { var p = $('#drehtipp'); p.hidden = true; if (isCloth() || S.rot || S.tilt || !shape()) return; var s = shape(), a = s.w * S.stretch / s.h, f = S.wcm / S.hcm, now = Math.min(1, a / f, f / a), t = Math.min(1, 1 / a / f, f * a); if (t > now * 1.7) { p.hidden = false; p.innerHTML = 'Gedreht füllt die Form dieses Format viel besser aus. <button type="button">Motiv drehen</button>'; $('button', p).onclick = function () { S.rot = 90; changed(true); }; } }
  var QUELLE = { tshirt: ['Creator 2.0', 'https://www.inkthreadable.co.uk/creator-t-shirt'], pulli: ['Changer 2.0', 'https://www.t-shirtbedrucken.ch/'], hoodie: ['Cruiser 2.0', 'https://www.button-king.de/'] };
  function sizeTable() { var c = Scene.chart[S.product], q = QUELLE[S.product]; $('#masstabelle').innerHTML = '<table><thead><tr><th>Größe</th><th>Breite in cm</th><th>Länge in cm</th></tr></thead><tbody>' + Scene.sizes.map(function (s) { return '<tr' + (s === S.size ? ' class="an"' : '') + '><td>' + s + '</td><td>' + de(c[s][0]) + '</td><td>' + de(c[s][1]) + '</td></tr>'; }).join('') + '</tbody></table>'; $('#massquelle').textContent = 'Flach liegend gemessen. Unisex-Modell ' + q[0] + ' von Stanley/Stella nach der Größentabelle im Handel. Andere Marken schneiden etwas anders, maßgeblich ist die Tabelle Deiner Druckerei.'; }
  function placements() { // übliche Lagen auf dem Stoff
    var b = $('#lagen'), g = Scene.garment(clothOpts()), l = S.side === 'vorn' ? [['Brust, mittig', 0, 0, 0], ['Kleines Logo links', 9, g.half * 0.19, S.product === 'tshirt' ? 1 : 0], ['Tiefer, mittig', 0, 0, 8]] : [['Oberer Rücken', 0, 0, 0], ['Rücken, mittig', 0, 0, S.product === 'hoodie' ? 4 : 9], ['Klein im Nacken', 9, 0, -20], ['Unterer Rücken', 20, 0, 40]]; b.innerHTML = ''; l.forEach(function (q) { var k = el('button', { type: 'button' }, q[0]); k.onclick = function () { if (q[1]) { S.printW = q[1]; S.printAuto = false; } else { S.printAuto = true; autoPrint(); } S.pos[S.side] = [q[2], q[3]]; clampPos(); changed(); }; b.appendChild(k); });
  }
  function clampPos() { var D = current(); if (!D || !isCloth()) return; var m = layout(D), o = clothOpts(); o.artW = m.w; o.artH = m.h; var g = Scene.garment(o); S.pos[S.side] = [Math.round(g.dxcm * 10) / 10, Math.round(g.dycm * 10) / 10]; return g; }
  $('#wandmitte').onclick = function () { S.wall = [0, 0]; changed(); };

  /* ---------- Bindung der Felder ---------- */
  var LAYOUT = { font: 1, bold: 1, italic: 1, upper: 1, gap: 1, repeat: 1, rot: 1, grow: 1, stretch: 1, tilt: 1, flip: 1, det: 1, detW: 1, bogen: 1 };
  function set(k, v) {
    if (k === 'product') { setProduct(v); } else if (k === 'view') { R.view = v; sync(); stage.stop(); redraw(true); return; } else if (k === 'posX') { S.pos[S.side][0] = v; clampPos(); } else if (k === 'posY') { S.pos[S.side][1] = v; clampPos(); } else S[k] = v;
    if (k === 'size') S.sizeFix = true; if ((k === 'who' || k === 'build') && !S.sizeFix) S.size = Scene.natural[S.who][S.build]; if (k === 'who') personen(); if (k === 'product') { skala(); weiterText(); } if (k === 'contourC') S.fC = true; if (k === 'detC') S.fE = true; if (/^t[123]$/.test(k)) S.fT = true; if (k === 'printW') S.printAuto = false; else if (/^(who|build|size|side|stretch)$/.test(k) && S.printAuto && k !== 'size') autoPrint();
    if (k === 'out') S.file = v === 'ohne' ? 'png' : 'pngbg'; if (k === 'room') S.wall = [0, 0]; if (k === 'wcm' || k === 'hcm') S[k] = Math.max(10, Math.min(200, +v || 10));
    if (/^t[123]$/.test(k)) { S.words.forEach(function (w) { if (w.p === +k[1] && !w.f) w.c = v; }); if (S.step === 'namen') names2(); } if (k === 'bg1') anpassen(); if (/^(gcolor|base|out|product)$/.test(k)) rahmenPruefen(); if (/^(t[123]|bg1|contourC|detC)$/.test(k)) S.look = ''; if (/^(t[123]|bg1|bg2|contourC|detC|font|bold|italic|base)$/.test(k)) S.exLook = false;
    if (k === 'fotoInForm') { if (v) { R.img = Eigen.image(); S.bgMode = 'bild'; S.imgZoom = 1; S.imgX = S.imgY = 0.5; } else S.bgMode = 'farbe'; } if (/^w[fbs]$/.test(k)) { sync(); save(); remember(); if (wordLive() || S.wt.trim()) takeWord(); return; }
    changed(!!LAYOUT[k] || k === 'product');
  }
  function onField(e) {
    var t = e.target, k = t.dataset && t.dataset.k; if (!k) return; var txt = t.type === 'text'; if (t.type === 'number' && e.type === 'input') return; if (t.type !== 'number' && e.type === 'change' && t.type !== 'select-one') return; if (t.type === 'select-one' && e.type === 'input') return;
    var v = t.type === 'checkbox' ? t.checked : t.type === 'range' || t.dataset.t === 'n' ? parseFloat(String(t.value).replace(',', '.')) : t.value; if (t.type === 'number' && !(v > 0)) { sync(); return; } if (txt) { S[k] = v; changed(); return; } set(k, v);
  }
  document.addEventListener('input', onField); document.addEventListener('change', onField);
  function sync() {
    if (!shape()) return; var V = {}, cl = isCloth(), s = shape(); for (var k in S) V[k] = S[k]; V.view = R.view; V.art = cl ? 'kleidung' : 'wand'; V.flaeche = String(cl && S.out !== 'ohne'); V.datei = S.file === 'png' || S.file === 'pngbg' ? 'pixel' : 'x'; V.posX = S.pos[S.side][0]; V.posY = S.pos[S.side][1];
    if (cl) { var D = current(), m = D && layout(D), o = clothOpts(); if (m) { o.artW = m.w; o.artH = m.h; } var g = Scene.garment(o); $$('input[data-k=printW]').forEach(function (i) { i.max = g.maxW; }); V.printW = Math.min(S.printW, g.maxW); var X = $('#posX'), Y = $('#posY'); X.min = -Math.round(g.maxDx * 2) / 2; X.max = Math.round(g.maxDx * 2) / 2; Y.min = Math.floor(g.minDy * 2) / 2; Y.max = Math.ceil(g.maxDy * 2) / 2; V.posX = g.dxcm; V.posY = g.dycm; $('#posXtext').textContent = Math.abs(g.dxcm) < 0.3 ? 'mittig' : de(Math.abs(g.dxcm)) + ' cm ' + (g.dxcm < 0 ? 'links' : 'rechts'); $('#posYtext').textContent = de(Math.max(0, g.fromNeck)) + ' cm unter dem Kragen';
      if (m) $('#drucktipp').textContent = 'Der Druck wird ' + de(m.w) + ' × ' + de(m.h) + ' cm groß. Größe ' + S.size + ' ist flach liegend ' + de(g.half) + ' cm breit.' + (m.cut && m.h > g.maxH - 1 ? ' Höher geht es auf dieser Fläche nicht.' : ''); sizeTable(); placements(); }
    $$('[data-k]').forEach(function (i) { var v = V[i.dataset.k]; if (i.type === 'radio') i.checked = String(v) === i.value; else if (i.type === 'checkbox') i.checked = !!v; else if (document.activeElement !== i || (i.type !== 'number' && i.type !== 'text')) i.value = v; });
    if (document.activeElement !== $('#textform')) $('#textform').value = S.wt;
    $$('[data-o]').forEach(function (q) { var v = V[q.dataset.o]; if (q._t === undefined) q._t = q.textContent; q.textContent = (q.dataset.o === 'stretch' ? de(v * 100, 0) + ' %' : q.dataset.o === 'grow' ? (v > 0 ? '+' : '') + de(v, 0) : de(v)) + q._t; });
    $$('[data-wenn]').forEach(function (b) { var q = b.dataset.wenn.split('='); b.hidden = q[1].split('|').indexOf(String(V[q[0]])) < 0; }); $$('.nurbild').forEach(function (b) { b.hidden = !(S.bgMode === 'bild' && R.img); }); $$('.nuraussen').forEach(function (b) { b.hidden = !R.img2; });
    $$('[data-look]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.look === S.look)); }); $('#innenteil').hidden = !(s.a.length || s.b || s.l.length || s.disc); $('#bogenteil').hidden = !(s.bahn && S.det !== 'aus'); $('#etikettteil').hidden = !(s.disc && s.disc.label); $('#fotohinter').hidden = !(S.shape === 'eigene' && Eigen.has()); $('#umrissknopf').hidden = !(S.shape === 'eigene' && Eigen.has());
    $('#ohnetext').textContent = { poster: 'Rund um die Form bleibt das Papier weiß.', leinwand: 'Rund um die Form bleibt der Stoff weiß.', acryl: 'Rund um die Form bleibt das Acrylglas durchsichtig. Man sieht die Wand dahinter.', metall: 'Rund um die Form bleibt das gebürstete Aluminium sichtbar.' }[S.product] || 'Gedruckt wird nur das Motiv, rundherum bleibt der Stoff frei.'; $('#pngbgtext').textContent = cl ? (S.out === 'ohne' ? 'Mit der Stofffarbe als Hintergrund. Nur zum Ansehen.' : 'Das Motiv mit Deiner Hintergrundfläche.') : 'Die ganze Fläche mit Farbe oder Hintergrundbild. Für Poster, Leinwand und Platten.';
    if (S.step === 'kontur' && unter === 'farben') { welten(); farbtafel(); } $('#innenfarbe').hidden = S.det === 'aus' || $('#innenteil').hidden || !(s.a.length || s.b || s.l.length || s.id === 'schallplatte'); $('#etikettfarbe').hidden = $('#etikettteil').hidden; var p = prod(S.product); $('#produktname').textContent = p.name; $('#produkttext').textContent = p.text[0] + ' ' + p.text[1]; formats(); turnTip(); checkContrast();
    var dw = $('#dpiwahl'), pre = ['100', '150', '200', '300', '400', '600'].indexOf(String(S.dpi)) >= 0 && !dw._own; dw.value = pre ? String(S.dpi) : 'eigen'; $('#dpieigen').hidden = pre; $('#speichern').textContent = { png: 'PNG speichern', pngbg: 'PNG speichern', svg: 'SVG speichern', szene: 'JPG speichern' }[S.file];
    leiste(); if (fertig()) { variantText(); quality(); }
  }
  function changed(lay, quiet) { sync(); save(); if (!quiet) remember(); if (S.step === 'namen') count(); if (lay) { if (fertig()) { if (R.sig !== sigOf()) generate(); else { redraw(); thumbs(); } return; } ensureLive(); } redraw(); if (fertig()) thumbs(); }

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
  function artwork(D, px) { var st = style(), m = layout(D), key = JSON.stringify([st, m.m, px, isCloth() && S.out !== 'ohne' ? [backKey(), S.oRund] : 0]); if (art.D === D && art.key === key && art.img === R.img) return art.c; var q = px / Math.max(m.W, m.H), c = document.createElement('canvas'); c.width = Math.round(m.W * q); c.height = Math.round(m.H * q); var x = c.getContext('2d'); if (isCloth() && S.out !== 'ohne') back(x, 0, 0, c.width, c.height, S.oRund / 100 * Math.min(c.width, c.height)); Motif.draw(x, D, st, (m.m + m.p) * q, (m.m + m.p) * q, q); art = { D: D, key: key, img: R.img, c: c }; return c; }
  function sceneOpts(D) {
    var m = layout(D), o; if (isCloth()) { o = clothOpts(); o.kind = 'person'; o.color = S.gcolor; o.artW = m.w; o.artH = m.h; return o; }
    var f = S.product === 'poster' && S.frame !== 'ohne' ? 2 * Math.max(1.1, Math.min(2.2, Math.min(S.wcm, S.hcm) * 0.03)) : 0; o = { kind: 'wand', product: S.product, room: S.room, frame: S.frame, wall: S.wall, wcm: S.wcm + f, hcm: S.hcm + f, artW: m.w, artH: m.h, back: S.out === 'ohne' ? null : back, backKey: backKey() }; return o;
  }
  function sceneText(D) { var m = layout(D); if (isCloth()) return prod(S.product).name + ' in Größe ' + S.size + ', Druck ' + de(m.w) + ' × ' + de(m.h) + ' cm, im richtigen Verhältnis zur Kleidergröße. ' + (S.step === 'szene' || S.step === 'groesse' ? 'Zieh den Druck, um ihn zu verschieben.' : ''); var n = { garage: 'in der Garage', werkstatt: 'in der Werkstatt', buero: 'im Büro', bad: 'im Bad' }[S.room] || 'im ' + Scene.room(S.room).name, o = sceneOpts(D); return prod(S.product).name + ', ' + de(S.wcm) + ' × ' + de(S.hcm) + ' cm, ' + n + '. ' + (Scene.placeOnWall(Scene.room(S.room), o.wcm, o.hcm).tight ? 'Das Bild ist fast so groß wie die gezeigte Wand.' : 'Der Maßstab ist an den Möbeln ausgerichtet.'); }
  function sceneView(D) {
    return { id: 'szene' + S.product + S.room, fit: function (W, H) { return Scene.fit(sceneOpts(D), W, H, 1); }, rect: function () { return Scene.printRect(sceneOpts(D)); }, move: true, size: isCloth(), hint: function () { return S.step === 'szene' || S.step === 'groesse'; }, guide: isCloth() ? function () { return Math.abs(S.pos[S.side][0]) < 0.05; } : null,
      paint: function (c, v, fast) { var o = sceneOpts(D), big = Math.max(o.artW, o.artH), px = v.k * (isCloth() ? Scene.printRect(o).cm : Scene.room(S.room).px) * big; o.art = artwork(D, fast && art.c ? Math.max(art.c.width, art.c.height) : px < 1300 ? 1300 : px < 2400 ? 2400 : 3600); return Scene.paint(c, o, v); } };
  }
  /* Motivansicht: die ganze Druckfläche in Einheiten des Motivs */
  function area(D) { var m = layout(D), p = m.p; if (isCloth()) return { x: -p - m.m, y: -p - m.m, w: m.W, h: m.H, panel: S.out !== 'ohne' }; var w = S.wcm / m.k, h = S.hcm / m.k; return { x: D.S.W / 2 - w / 2, y: D.S.H / 2 - h / 2, w: w, h: h, panel: true }; }
  function motifBack(D) { return function (x, v) { var a = area(D), W = x.canvas.width, H = x.canvas.height, X = (a.x - v.x) * v.k, Y = (a.y - v.y) * v.k, w = a.w * v.k, h = a.h * v.k; x.setTransform(1, 0, 0, 1, 0, 0); if (isCloth()) { x.fillStyle = S.gcolor; x.fillRect(0, 0, W, H); if (a.panel) back(x, X, Y, w, h, S.oRund / 100 * Math.min(w, h)); return; } x.fillStyle = '#d5d2de'; x.fillRect(0, 0, W, H); x.save(); x.shadowColor = 'rgba(27,26,31,.28)'; x.shadowBlur = 26; x.shadowOffsetY = 8; x.fillStyle = '#fff'; x.fillRect(X, Y, w, h); x.restore(); if (S.out !== 'ohne') back(x, X, Y, w, h); else if (S.product === 'metall') { x.fillStyle = '#c6c9cc'; x.fillRect(X, Y, w, h); } else if (S.product === 'acryl') { x.save(); x.beginPath(); x.rect(X, Y, w, h); x.clip(); x.fillStyle = '#c9c6d3'; for (var i = 0, s = 14; i * s < w; i++) for (var j = 0; j * s < h; j++) if ((i + j) % 2) x.fillRect(X + i * s, Y + j * s, s, s); x.restore(); } }; }
  function motifView(D) {
    return { id: 'motiv', fit: function (W, H) { var a = area(D), g = isCloth() && !a.panel ? 0.86 : 0.92, k = Math.min(W * g / a.w, H * g / a.h), w = W / k, h = H / k; return { k: k, x: a.x + a.w / 2 - w / 2, y: a.y + a.h / 2 - h / 2, base: { x: a.x + a.w / 2 - w / 2, y: a.y + a.h / 2 - h / 2, w: w, h: h } }; },
      paint: function (c, v) { var x = c.getContext('2d'); motifBack(D)(x, v); Motif.draw(x, D, style(), -v.x * v.k, -v.y * v.k, v.k); } };
  }
  var raf = 0, wantFade = false; function redraw(fade) { wantFade = wantFade || fade; if (raf) return; raf = requestAnimationFrame(function () { raf = 0; var f = wantFade; wantFade = false; paint(f); }); }
  function paint(fade) {
    if ($('#ansicht-studio').hidden || !shape()) return; var D = current(); if (!D || stage.playing()) return; var sz = R.view === 'szene', m = layout(D);
    stage.show(sz ? sceneView(D) : motifView(D), { fade: fade !== false }).then(function () { $('#bildflaeche').classList.remove('laedt'); }, function (e) { $('#bildflaeche').classList.remove('laedt'); $('#bildunterschrift').textContent = e.message; }); $('#bildunterschrift').textContent = (own().length ? '' : 'Der lateinische Text ist ein Platzhalter. ') + (sz ? sceneText(D) : shape().name + ', gedruckt ' + de(m.w) + ' × ' + de(m.h) + ' cm.'); if (S.step === 'szene' && isCloth()) sizes(D);
  }
  /* Größenvergleich: dieselbe Szene, nur mit anderer Kleidergröße */
  var sizeKey = '', sizeT; function sizes(D) {
    var box = $('#vergleich'), key = JSON.stringify([sceneOpts(D), style().wc, S.look]) + (art.key || '') + sigOf(); if (!box.children.length) Scene.sizes.forEach(function (s) { var b = el('button', { type: 'button', 'data-g': s }, '<canvas width="240" height="318"></canvas><span>' + s + '</span>'); b.onclick = function () { set('size', s); if (innerWidth <= 860) window.scrollTo({ top: 0, behavior: Buehne.ruhig() ? 'auto' : 'smooth' }); }; box.appendChild(b); });
    $$('button', box).forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.g === S.size)); }); clearTimeout(sizeT); sizeT = setTimeout(function () { if (key === sizeKey) return; sizeKey = key; var A = artwork(D, 1300), l = $$('button', box), i = 0; (function nextOne() { if (sizeKey !== key || i >= l.length) return; var b = l[i++], c = $('canvas', b), o = sceneOpts(D), m = layout(D, b.dataset.g); o.size = b.dataset.g; o.artW = m.w; o.artH = m.h; o.art = A; var t = document.createElement('canvas'); t.width = c.width; t.height = c.height; var f = Scene.fit(o, t.width, t.height); Scene.paint(t, o, f).then(function () { c.getContext('2d').drawImage(t, 0, 0); setTimeout(nextOne, 0); }); })(); }, 260);
  }

  /* ---------- Vorschau und Generieren ---------- */
  var liveT, liveJob = 0;
  function ensureLive() {
    if (!shape()) return; var s = sigOf(); if (R.res && R.sig === s) { redraw(); return; } if (R.liveSig === s && R.live) { redraw(); return; }
    clearTimeout(liveT); Core.cancel('live'); var j = ++liveJob, schnellT = tippen.an, zahl = words().length, dauer = schnellT ? (zahl < 5 ? 300 : zahl < 16 ? 420 : 650) : 1000; liveT = setTimeout(function () { var v = S.variant; Core.generate(Object.assign(cfg(), { ms: dauer, variants: [v], tag: 'live' })).then(function (r) { if (j !== liveJob) return; var first = !R.live || (R.live.S.raw.id !== shape().id), D = r[v] || r[Object.keys(r)[0]]; R.live = D; R.liveSig = s; sync(); if (first && R.view === 'motiv' && !$('#ansicht-studio').hidden) { var g = S.step; stage.show(motifView(D), { fade: false }).then(function () { $('#bildflaeche').classList.remove('laedt'); return stage.reveal(D, style(), motifBack(D), 1000); }).then(function () { if (g === S.step) redraw(false); else redraw(); }); } else { stage.stop(); redraw(); } }).catch(function (e) { if (j === liveJob) $('#bildunterschrift').textContent = e.message; }); }, R.live && !schnellT ? 220 : 0);
  }
  var stopCut = null;
  function generate() {
    var s = sigOf(), msgs = ['Namen werden angeordnet …', 'Große Namen bekommen ihren Platz …', 'Lücken werden geschlossen …', 'Gleich fertig …'], i = 0; if (generate.sig === s) return; generate.sig = s; clearTimeout(liveT); liveJob++; stage.stop();
    $('#warten').hidden = false; $('#wartetext').textContent = msgs[0]; if (stopCut) stopCut(); try { stopCut = Buehne.schneiden($('#wartebild'), Motif.prepShape(shape(), form())); } catch (e) { stopCut = null; } clearInterval(generate.t); generate.t = setInterval(function () { i = Math.min(3, i + 1); $('#wartetext').textContent = msgs[i]; }, 1700); $('#neuanordnen').disabled = $('#speichern').disabled = true;
    Core.generate(Object.assign(cfg(), { ms: 5200 })).then(function (r) {
      if (generate.sig !== s) return; R.res = r; R.sig = s; if (!r[S.variant]) S.variant = Object.keys(r)[0]; done(); thumbs(); sync(); var D = r[S.variant]; if (Buehne.ruhig()) { redraw(); return; }
      stage.show(motifView(D), { fade: false }).then(function () { $('#bildflaeche').classList.remove('laedt'); return stage.reveal(D, style(), motifBack(D)); }).then(function (ok) { setTimeout(function () { redraw(true); }, ok && R.view === 'szene' ? 420 : 0); });
    }).catch(function (e) { if (generate.sig !== s) return; done(); console.warn(e); $('#bildunterschrift').textContent = e.message + ' Wähle eine andere Form oder andere Namen.'; });
    function done() { generate.sig = ''; clearInterval(generate.t); if (stopCut) { stopCut(); stopCut = null; } $('#warten').hidden = true; $('#neuanordnen').disabled = $('#speichern').disabled = false; }
  }
  $('#neuanordnen').onclick = function () { S.seed++; generate(); if (innerWidth <= 860) window.scrollTo(0, 0); };
  function thumbs() { var sh = shape(), b = $('#variantenwahl'); if (!sh) return; var ks = Core.variantsOf(sh), sig = ks.join() + sh.id, da = R.res && R.sig === sigOf(); b.classList.toggle('laedt', !da); if (b._s !== sig) { b._s = sig; b.onchange = function () { S.va = 0; }; b.innerHTML = ''; b.classList.toggle('vier', ks.length === 4); ks.forEach(function (v) { b.appendChild(el('label', {}, '<input type="radio" name="variant" data-k="variant" value="' + v + '"><span>' + (sh.out && sh.out[0].length < 60000 ? icon(sh) : '') + '<canvas data-v="' + v + '"></canvas>' + VARIANTS[v][0] + '</span>')); }); } if (da) $$('canvas', b).forEach(function (c) { var D = R.res[c.dataset.v]; if (!D) return; var a = Motif.toCanvas(D, style(), 420 / Math.max(D.S.W, D.S.H)); c.width = a.width; c.height = a.height; c.getContext('2d').drawImage(a, 0, 0); }); $$('[data-k=variant]').forEach(function (i) { i.checked = i.value === S.variant; }); }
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
    var cap = 1e9; P.D.paths.forEach(function (q) { if (q.cap < cap) cap = q.cap; }); var mm = cap * P.m.k * 10, ex = ' Kleinster Name: ' + de(mm) + ' mm hoch.', lim = isCloth() ? 3 : 1.5; if (mm < lim) { ex += isCloth() ? ' Auf Stoff sollten es mindestens 3 mm sein. Vergrößere den Druck oder nimm weniger Namen.' : ' Das ist kaum lesbar. Wähle ein größeres Format oder weniger Namen.'; if (!c) c = 'mittel'; }
    if (S.bgMode === 'bild' && R.img) photo(R.img, P.D.S.W * P.m.k, P.D.S.H * P.m.k, S.imgZoom, 'Dein Foto'); if (S.out === 'bild' && R.img2 && S.file === 'pngbg') photo(R.img2, P.w, P.h, S.oz, 'Dein Hintergrundbild'); function photo(im, w, h, z, n) { var q = 2.54 / (Math.max(w / im.width, h / im.height) * z); if (q < 110) { ex += ' ' + n + ' hat bei dieser Größe nur ' + Math.round(q) + ' dpi und wirkt unscharf. Die Schrift bleibt scharf.'; if (!c) c = 'mittel'; } }
    var mp = P.W * P.H / 1e6; if (mp > 160) ex += ' Die Datei ist sehr groß, das Speichern dauert auf dem Handy eine Weile.'; a.className = 'ampel ' + c; a.innerHTML = '<b>' + t[0] + '</b>' + t[1] + '<br>Datei: ' + de(P.w) + ' × ' + de(P.h) + ' cm, ' + de(P.W, 0) + ' × ' + de(P.H, 0) + ' Pixel.' + ex;
  }
  $('#dpiwahl').addEventListener('change', function () { this._own = this.value === 'eigen'; if (!this._own) S.dpi = +this.value; sync(); save(); });
  function fname(x) { var s = shape(), n = ((s.gn && s.gn !== s.name ? s.gn + ' ' : '') + (s.name || 'motiv')).toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'motiv'; return 'silbenschnitt-' + n + '-' + S.variant + x; }
  function msg(t, bad) { var m = $('#ladenmeldung'); m.className = 'meldung' + (bad ? ' fehler' : ''); m.textContent = t; }
  function savePNG(kind) {
    var P = plan(kind), st = style(), bar = $('#fortschritt'), btn = $('#speichern'), wm = $('#weissmaske'), bg = kind === 'pngbg', opaque = bg && !(P && P.panel && S.oRund); if (!P) return Promise.resolve(); if (P.W > 32000 || P.H > 32000 || P.W * P.H > 6e8) { msg('Das ist zu groß für eine einzelne Datei. Nimm weniger dpi oder ein kleineres Format.', true); return Promise.resolve(); }
    bar.hidden = false; bar.value = 0; btn.disabled = wm.disabled = true; msg('PNG wird geschrieben …');
    return Export.png(P.W, P.H, S.dpi, opaque, function (x, y, h) { if (bg) { if (isCloth() && S.out === 'ohne') { x.fillStyle = S.gcolor; x.fillRect(0, 0, P.W, h); } else if (S.out === 'ohne') { x.fillStyle = '#ffffff'; x.fillRect(0, 0, P.W, h); } else back(x, 0, -y, P.W, P.H, P.panel ? S.oRund / 100 * Math.min(P.W, P.H) : 0); } Motif.draw(x, P.D, st, P.ox, P.oy - y, P.sc, { y0: 0, y1: h, mono: kind === 'weiss' ? '#000000' : null }); }, function (f) { bar.value = f; }).then(function (b) { var n = fname((kind === 'weiss' ? '-weissform' : bg ? '-mit-hintergrund' : '-transparent') + '-' + S.dpi + 'dpi.png'); Export.save(b, n); msg('Gespeichert: ' + n + ', ' + de(b.size / 1048576) + ' MB'); }).catch(function (e) { msg('Das Speichern hat nicht geklappt (' + e.message + '). Versuche es mit weniger dpi.', true); }).then(function () { bar.hidden = true; btn.disabled = wm.disabled = false; });
  }
  $('#weissmaske').onclick = function () { savePNG('weiss'); };
  function asJpg(im) { var k = Math.min(1, 3000 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = im.width * k; c.height = im.height * k; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', 0.92); }
  function szenenJpg(D) {
    var cv = document.createElement('canvas'), o = sceneOpts(D), cl = isCloth(); cv.width = cl ? 1600 : 1800; cv.height = 1800; o.art = artwork(D, 2400); var f = Scene.fit(o, cv.width, cv.height); if (!cl) { cv.height = Math.round(f.base.h * f.k); cv.width = Math.round(f.base.w * f.k); f = Scene.fit(o, cv.width, cv.height); }
    return Scene.paint(cv, o, f).then(function () { return new Promise(function (ok) { cv.toBlob(ok, 'image/jpeg', 0.92); }); });
  }
  /* Teilen über das Menü des Geräts, zum Beispiel an einen Messenger. Nur dort sichtbar, wo es das gibt. */
  (function () {
    var b = $('#teilen'), geht = false, bild = null; try { geht = !!(navigator.canShare && navigator.share && navigator.canShare({ files: [new File([new Blob(['x'], { type: 'image/jpeg' })], 'x.jpg', { type: 'image/jpeg' })] })); } catch (e) {} if (!geht) return; b.hidden = false;
    b.onclick = function () { var D = current(); if (!D) return; b.disabled = true; szenenJpg(D).then(function (q) { bild = new File([q], fname('-szene.jpg'), { type: 'image/jpeg' }); return navigator.share({ files: [bild] }); }).then(function () { msg('Bild geteilt.'); }).catch(function (e) { if (e && e.name !== 'AbortError' && bild) { Export.save(bild, bild.name); msg('Teilen hat nicht geklappt. Das Bild ist stattdessen gespeichert: ' + bild.name); } }).then(function () { b.disabled = false; }); };
  })();
  $('#speichern').onclick = function () {
    var D = current(), n; if (!D) return; if (S.file === 'png' || S.file === 'pngbg') { savePNG(S.file); return; }
    if (S.file === 'svg') { var st = style(), m = layout(D), a = area(D), b = null; if (S.out !== 'ohne') { b = { x: a.x, y: a.y, w: a.w, h: a.h, c: S.base, r: isCloth() ? S.oRund / 100 * Math.min(a.w, a.h) : 0 }; if (S.out === 'bild' && R.img2) { var im = Motif.adjust(R.img2, { b: S.ob, k: S.ok, s: S.os, u: S.ou }); b.img = asJpg(im); b.box = Motif.imgBox(im, a.w, a.h, S.oz, S.ox, S.oy); b.op = S.oo; } } n = fname('.svg'); Export.save(new Blob([Motif.toSVG(D, st, m.k * 10, st.img ? asJpg(st.img) : null, b)], { type: 'image/svg+xml' }), n); msg('Gespeichert: ' + n); return; }
    szenenJpg(D).then(function (b) { n = fname('-szene.jpg'); Export.save(b, n); msg('Gespeichert: ' + n); });
  };
  $('#entwurfloeschen').onclick = function () { try { localStorage.removeItem('silbenschnitt'); } catch (e) {} S = defaults(); R.res = R.live = null; R.sig = R.liveSig = ''; loadShape().then(function () { names2(); skala(); sync(); clearTimeout(saveT); }); $('#geloescht').textContent = 'Gelöscht.'; };

  histButtons(); buildStart(); route(); loadShape().then(function () { names2(); sync(); }).catch(function () {});
  setTimeout(function () { Scene.load('img/' + sceneFile() + '.jpg').catch(function () {}); }, 1800);
  if ('serviceWorker' in navigator && location.protocol === 'https:' && window.top === window) navigator.serviceWorker.register('sw.js').catch(function () {});
})();
