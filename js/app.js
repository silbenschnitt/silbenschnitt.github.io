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
    { id: 'leinwand', name: 'Leinwand', art: 'wand', img: 'herz', kurz: 'Druck auf Stoff, über einen Holzrahmen gespannt', text: ['Der Stoff hat eine feine Struktur. Sehr kleine Namen verlieren daran Schärfe, deshalb lieber weniger Namen und ein großes Format.', 'Der Druck läuft um die Kante. Frag die Druckerei, wie viel Rand sie dafür braucht. Richtige Datei: PNG mit Hintergrund.'], icon: '<path d="M6 9h31v29H6zM37 9l5 4v29H11l-5-4M37 38l5 4"/>' },
    { id: 'acryl', name: 'Acrylglas', art: 'wand', img: 'gitarre', kurz: 'Druck hinter einer glänzenden, durchsichtigen Platte', text: ['Hinter dem Acrylglas wirken die Farben kräftig und tief. Bleibt die Platte durchsichtig, siehst Du rund um das Motiv Deine Wand.', 'Bei durchsichtigem Acrylglas muss die Druckerei Weiß unter das Motiv legen, sonst scheint die Wand durch die Farben. Richtige Datei: transparentes PNG, auf Wunsch dazu die Weißform.'], icon: '<rect x="7" y="7" width="34" height="34"/><circle cx="12" cy="12" r="1.6"/><circle cx="36" cy="12" r="1.6"/><circle cx="12" cy="36" r="1.6"/><circle cx="36" cy="36" r="1.6"/><path d="M17 31l14-14"/>' },
    { id: 'metall', name: 'Metall', art: 'wand', img: 'rennwagen', kurz: 'Druck auf eine flache Aluminiumplatte', text: ['Die Platte ist dünn, leicht und verträgt Feuchtigkeit. Das passt für Werkstatt, Garage und Bad.', 'Gebürstet bleibt das Aluminium neben dem Motiv sichtbar. Frag nach, ob die Druckerei auf gebürstetem Metall auch Weiß drucken kann. Richtige Datei: transparentes PNG für gebürstetes Metall, sonst PNG mit Hintergrund.'], icon: '<rect x="5" y="11" width="38" height="26"/><path d="M10 18h20M14 24h24M10 30h16"/>' },
    { id: 'tshirt', name: 'T-Shirt', art: 'kleidung', img: 'video', kurz: 'Vorn oder hinten, Größen XS bis 3XL', text: ['Auf der Brust wirken 25 bis 30 cm Breite. Auf dem Rücken darf der Druck größer sein.', 'Namen unter 3 mm Höhe werden auf Stoff unscharf. Richtige Datei: transparentes PNG mit 300 dpi.'], icon: '<path d="M17 8c2 4 12 4 14 0l10 6-4 9-5-2v20H16V21l-5 2-4-9z"/>' },
    { id: 'pulli', name: 'Pullover', art: 'kleidung', img: 'camper', kurz: 'Sweatshirt ohne Kapuze', text: ['Der Stoff ist dicker als beim T-Shirt. Feine Linien werden weicher, deshalb wähle lieber eine kräftige Schrift.', 'Richtige Datei: transparentes PNG mit 300 dpi.'], icon: '<path d="M17 8c2 4 12 4 14 0l8 4 5 25-6 1-5-17v20H15V21l-5 17-6-1 5-25zM15 37h18"/>' },
    { id: 'hoodie', name: 'Hoodie', art: 'kleidung', img: 'rucksack', kurz: 'Kapuzenpullover mit Bauchtasche', text: ['Vorn endet die Druckfläche an der Bauchtasche, und die Kordeln liegen über dem Motiv. Das passt für breite Formen.', 'Hinten beginnt die Druckfläche unter der Kapuze. Dort ist mehr Platz. Richtige Datei: transparentes PNG mit 300 dpi.'], icon: '<path d="M16 12c0-10 16-10 16 0l7 3 5 22-6 1-5-15v19H15V23l-5 15-6-1 5-22zM16 12c2 8 14 8 16 0M20 34h8"/>' }
  ];
  function prod(id) { return PRODUCTS.filter(function (p) { return p.id === id; })[0]; }
  var FORMATS = { poster: [[21, 29.7], [30, 40], [40, 60], [50, 70], [61, 91.5], [70, 100], [40, 30], [60, 40], [70, 50], [100, 70]], platte: [[40, 60], [40, 80], [50, 70], [60, 90], [80, 120], [20, 80], [30, 90], [60, 60], [80, 80], [60, 40], [80, 40], [90, 60], [120, 80], [80, 20], [90, 30], [120, 40]] };
  var CLOTH = [['#ffffff', 'Weiß'], ['#1c1c20', 'Schwarz'], ['#8d9096', 'Grau meliert'], ['#f1e8d6', 'Natur'], ['#1f2f55', 'Marineblau'], ['#2f6fb3', 'Blau'], ['#7a1f2b', 'Bordeaux'], ['#c62a22', 'Rot'], ['#23483f', 'Tannengrün'], ['#7f8f5a', 'Oliv'], ['#e2701e', 'Orange'], ['#ffcf1a', 'Gelb'], ['#e9b6c4', 'Rosa'], ['#5b3a7a', 'Violett']];
  var VARIANTS = { klar: ['Klar', 'Alle Namen stehen waagerecht oder senkrecht. Das ist am besten lesbar.'], kontur: ['Kontur', 'Die Buchstaben sind gebogen und gestreckt und folgen dem Rand der Form.'], mosaik: ['Mosaik', 'Gerade gesetzt, freie Stellen sind mit kleinen Wiederholungen gefüllt.'] };
  var STEPS = ['Form', 'Namen', 'Aussehen', 'Produkt', 'Ergebnis'], SHORT = { 2: 'Weiter zu den Namen', 3: 'Weiter zum Aussehen', 4: 'Weiter zum Produkt' };

  /* ---------- Zustand ---------- */
  function defaults() { return { shape: 'gitarre', custom: null, words: [], font: 'anton', bold: false, italic: false, upper: true, look: 'nacht', t1: '#ffcf1a', t2: '#ffffff', t3: '#b9c2ff', bgMode: 'farbe', bg1: '#17161b', bg2: '#2a3cff', angle: 0, imgZoom: 1, imgX: 0.5, imgY: 0.5, imgDim: 0.45, textImg: false, contour: true, contourC: '#ffffff', contourW: 6, gap: 4.2, repeat: 'auto', product: 'poster', wcm: 50, hcm: 70, rot: 0, margin: 6, frame: 'schwarz', base: '#ffffff', clear: true, brushed: true, room: 'wohnzimmer', who: 'frau', build: 'mittel', height: 'mittel', size: 'M', side: 'vorn', printW: 28, gcolor: '#1c1c20', variant: 'klar', file: 'pngbg', dpi: 300, crop: 'format', bleed: 0, seed: 1, step: 1 }; }
  var S = defaults(), R = { img: null, res: null, sig: '', live: null, liveSig: '', busy: false, view: 'motiv', zoom: false };
  try { var old = JSON.parse(localStorage.getItem('silbenschnitt') || 'null'); if (old && old.words) for (var k in S) if (old[k] !== undefined) S[k] = old[k]; if (S.bgMode === 'bild') S.bgMode = 'farbe'; S.textImg = false; } catch (e) {}
  var saveT; function save() { clearTimeout(saveT); saveT = setTimeout(function () { try { localStorage.setItem('silbenschnitt', JSON.stringify(S)); } catch (e) {} }, 400); }
  function shape() { return (S.shape === 'eigene' || S.shape === 'text') && S.custom ? S.custom : SHAPES.get(S.shape) || SHAPES.get('gitarre'); }
  function isCloth() { return prod(S.product).art === 'kleidung'; }
  function rot() { return isCloth() ? 0 : S.rot; }
  function words() { return S.words.length ? S.words : Ideen.lists[Ideen.listFor(shape())].words; }
  function cfg() { return { shape: shape(), rot: rot(), words: words().map(function (w) { return { text: w.t, p: w.p }; }), font: S.font, bold: S.bold, italic: S.italic, upper: S.upper, gap: S.gap, repeat: S.repeat, seed: S.seed }; }
  function sigOf() { var c = cfg(); return JSON.stringify([S.shape, S.custom && S.shape !== 'x' ? (S.custom.name + (S.custom.out[0] || '').length) : 0, c.rot, c.words, c.font, c.bold, c.italic, c.upper, c.gap, c.repeat, c.seed]); }
  function style() {
    var bild = S.bgMode === 'bild' && R.img;
    return { contour: S.contour, contourC: S.contourC, contourW: S.contourW, bgMode: bild && S.textImg ? 'farbe' : S.bgMode, bgMode2: bild && S.textImg ? 'schrift' : '', bg1: S.bg1, bg2: S.bg2, angle: S.angle, img: bild ? R.img : null, imgZoom: S.imgZoom, imgX: S.imgX, imgY: S.imgY, imgDim: S.imgDim, t1: S.t1, t2: S.t2, t3: S.t3 };
  }
  function current() { var s = sigOf(); if (R.res && R.sig === s) return R.res[S.variant] || R.res.klar; return R.live; }
  function untergrund() { return !(S.product === 'acryl' && S.clear) && !(S.product === 'metall' && S.brushed); }
  /* Größe des Motivs in cm, einschließlich Umrisslinie */
  function motifSize(D) {
    var p = Motif.pad(style()), W = D.S.W + 2 * p, H = D.S.H + 2 * p, k;
    if (isCloth()) { var g = Scene.garment(sceneOpts()), w = Math.min(S.printW, g.maxW, g.maxH * W / H); k = w / W; return { w: w, h: H * k, k: k, g: g, cut: w < S.printW - 0.4 }; }
    var m = S.margin / 100 * Math.min(S.wcm, S.hcm); k = Math.min((S.wcm - 2 * m) / W, (S.hcm - 2 * m) / H); return { w: W * k, h: H * k, k: k };
  }
  function sceneOpts() { return { product: S.product, who: S.who, build: S.build, height: S.height, size: S.size, side: S.side, color: S.gcolor, room: S.room, clear: S.clear, brushed: S.brushed, frame: S.frame, base: S.base, zoom: R.zoom }; }

  /* ---------- Formen ---------- */
  function icon(s, w) { var p = Math.max(s.w, s.h) * 0.02; return '<svg viewBox="' + [-p, -p, s.w + 2 * p, s.h + 2 * p].join(' ') + '" aria-hidden="true"' + (w || '') + '><g stroke="none">' + s.out.map(function (d) { return '<path d="' + d + '"/>'; }).join('') + s.cut.map(function (d) { return '<path class="aus" d="' + d + '"/>'; }).join('') + '</g>' + s.line.map(function (l) { return '<path class="linie" fill="none" d="' + l[0] + '" stroke-width="' + Math.max(l[1], Math.max(s.w, s.h) * 0.012) + '" stroke-linecap="round"/>'; }).join('') + '</svg>'; }
  function tabs(box, act, cb) { box.innerHTML = ''; SHAPES.cats.forEach(function (c) { var b = el('button', { type: 'button', role: 'tab', 'aria-selected': String(c[0] === act) }, esc(c[1])); b.onclick = function () { $$('button', box).forEach(function (x) { x.setAttribute('aria-selected', String(x === b)); }); cb(c[0]); }; box.appendChild(b); }); }
  function grid(box, list, small, cb) {
    box.innerHTML = ''; if (!list.length) { box.innerHTML = '<p>Dazu gibt es noch keine Form. Weiter unten kannst Du ein eigenes Bild als Form verwenden.</p>'; return; }
    list.forEach(function (s) { var b = el('button', { type: 'button', 'data-id': s.id, 'aria-pressed': small ? String(S.shape === s.id) : undefined }, icon(s) + '<span>' + esc(s.name) + '</span>' + (small ? '' : '<small>' + esc(s.tip || '') + '</small>')); b.onclick = function () { cb(s); }; box.appendChild(b); });
  }
  function inCat(c) { return SHAPES.list.filter(function (s) { return s.cat === c; }); }

  /* ================= Startseite ================= */
  var demo = { shape: 'gitarre', name: '', job: 0 }, demoShapes = ['gitarre', 'herz', 'fussballer', 'buchoffen', 'camper', 'dino', 'rennwagen', 'anker'];
  function runDemo(ms) {
    var s = SHAPES.get(demo.shape), L = Ideen.lists[Ideen.listFor(s)].words.slice(0, 19).map(function (w) { return { text: w.t, p: w.p }; }), j = ++demo.job, nm = demo.name.trim();
    if (nm) { L.forEach(function (w) { if (w.p === 1) w.p = 2; }); L.pop(); L.unshift({ text: nm, p: 1 }); }
    var portrait = matchMedia('(max-width:1000px)').matches, r = portrait && s.h > s.w * 1.8 ? 90 : 0;
    Core.generate({ shape: s, rot: r, words: L, font: 'anton', upper: true, gap: 4, ms: ms || 1100, seed: 3 + j, variants: ['klar'] }).then(function (res) {
      if (j !== demo.job) return; var D = res.klar, cv = $('#probebild'), st = { contour: true, contourC: '#ffffff', contourW: 9, bgMode: 'farbe', bg1: '#1b1a1f', t1: '#ffcf1a', t2: '#ffffff', t3: '#b9c2ff' }, k = Math.min(1240 / (D.S.W + 22), 1100 / (D.S.H + 22)), a = Motif.toCanvas(D, st, k); cv.width = a.width; cv.height = a.height; cv.getContext('2d').drawImage(a, 0, 0);
      cv.setAttribute('aria-label', 'Vorschau: ' + s.name + (nm ? ' mit dem Namen ' + nm : ' mit Beispielnamen'));
    }).catch(function (e) { console.warn(e); });
  }
  function names(l, p) { return esc(l.filter(function (w) { return w.p === p; }).slice(0, p === 3 ? 9 : 5).map(function (w) { return w.t; }).join(', ')); }
  function where(e) { var p = prod(e.product); return p.art === 'wand' ? p.name + ', ' + de(e.wcm) + ' × ' + de(e.hcm) + ' cm' : p.name + ', Größe ' + e.size; }
  function buildStart() {
    var pf = $('#probeformen'); demoShapes.forEach(function (id) { var s = SHAPES.get(id), b = el('button', { type: 'button', 'aria-pressed': String(id === demo.shape), 'aria-label': s.name, title: s.name }, icon(s)); b.onclick = function () { demo.shape = id; $$('button', pf).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); runDemo(); }; pf.appendChild(b); });
    var t; $('#probename').addEventListener('input', function () { demo.name = this.value; clearTimeout(t); t = setTimeout(function () { runDemo(900); }, 450); });
    $('#probe').addEventListener('submit', function (e) { e.preventDefault(); demo.name = $('#probename').value; clearTimeout(t); runDemo(1400); });
    runDemo(1300);
    // Laufband
    var spur = $('#bandspur'), ex = Ideen.examples;
    [0, 1].forEach(function (n) { ex.forEach(function (e, i) { var b = el('button', { type: 'button', class: 'bandbild', tabindex: n ? '-1' : undefined, 'aria-hidden': n ? 'true' : undefined }, '<img src="img/band/' + e.id + '.jpg" alt="" width="800" height="900"' + (i > 4 || n ? ' loading="lazy"' : '') + '><span>' + esc(e.title) + '</span><small>' + esc(where(e)) + '</small>'); b.onclick = function () { useExample(e); }; spur.appendChild(b); }); });
    var stop = matchMedia('(prefers-reduced-motion:reduce)').matches, hold = 0, last = 0, pos = 0, knopf = $('#bandstopp');
    function label() { knopf.textContent = stop ? 'Weiterlaufen' : 'Anhalten'; knopf.setAttribute('aria-pressed', String(stop)); } label();
    knopf.onclick = function () { stop = !stop; hold = 0; label(); };
    spur.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') hold = Infinity; }); spur.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') hold = 0; });
    ['touchstart', 'wheel', 'touchmove'].forEach(function (n) { spur.addEventListener(n, function () { hold = performance.now() + 2500; }, { passive: true }); }); spur.addEventListener('focusin', function () { if (spur.matches(':focus-visible') || $(':focus-visible', spur)) hold = Infinity; }); spur.addEventListener('focusout', function () { hold = 0; });
    (function run(now) { var half = spur.scrollWidth / 2, dt = Math.min(60, now - last || 0); last = now; if (!stop && now > hold && !$('#ansicht-start').hidden) { if (Math.abs(pos - spur.scrollLeft) > 3) pos = spur.scrollLeft; pos += dt * 0.045; if (pos >= half) pos -= half; spur.scrollLeft = pos; } else pos = spur.scrollLeft; requestAnimationFrame(run); })(performance.now());
    // Kleinteile
    $('#formenzahl').textContent = SHAPES.list.length; $('#miniformen').innerHTML = ['gitarre', 'pokal', 'elefant', 'koffer'].map(function (i) { return icon(SHAPES.get(i)); }).join('');
    $('#minifarben').innerHTML = Ideen.looks.slice(0, 5).map(function (l) { return '<span><i style="background:' + l.bg + ';flex:3"></i><i style="background:' + l.t[0] + '"></i><i style="background:' + l.t[1] + '"></i></span>'; }).join('');
    $('#beispiele').innerHTML = ''; ['gitarre', 'video', 'buch'].forEach(function (id) {
      var e = ex.filter(function (x) { return x.id === id; })[0], L = Ideen.lists[e.list], a = el('article', { class: 'beispiel' }), note = { gitarre: 'Die Bandnamen sind ausgedacht. Bei Dir stehen hier Deine echten Lieblinge.', video: 'Auch diese Filmtitel sind ausgedacht. Trag die ein, die Du auswendig mitsprechen kannst.', buch: 'Goethe, Kafka und Austen bekommen Stufe 1 und nehmen den meisten Platz ein.' }[id];
      a.innerHTML = '<div class="beispieltext"><h3>' + esc(e.title) + '</h3><p>' + note + '</p><dl><div><dt>Stufe 1</dt><dd class="s1">' + names(L.words, 1) + '</dd></div><div><dt>Stufe 2</dt><dd class="s2">' + names(L.words, 2) + '</dd></div><div><dt>Stufe 3</dt><dd class="s3">' + names(L.words, 3) + ' …</dd></div><div><dt>Produkt</dt><dd>' + esc(where(e)) + '</dd></div></dl><button type="button" class="knopf dunkel">Mit diesem Beispiel starten</button></div><div class="beispielbild"><img src="img/band/' + id + '.jpg" alt="' + esc(e.title + ', gezeigt auf: ' + where(e)) + '" loading="lazy" width="800" height="900"></div>';
      $('button', a).onclick = function () { useExample(e); }; $('#beispiele').appendChild(a);
    });
    var mg = $('#motivgitter'); function show(c) { grid(mg, inCat(c), false, useShape); } tabs($('#motivreiter'), 'musik', show); show('musik');
    var mk = $('#menuekategorien'); SHAPES.cats.forEach(function (c) { var b = el('button', { type: 'button' }, esc(c[1]) + '<small>' + inCat(c[0]).length + ' Formen</small>'); b.onclick = function () { closeMenu(); go('motive'); tabs($('#motivreiter'), c[0], show); show(c[0]); }; mk.appendChild(b); });
    $('#produktliste').innerHTML = PRODUCTS.map(function (p, i) { return '<details' + (i ? '' : ' open') + '><summary>' + p.name + '<span>' + p.kurz + '</span></summary><div class="produktinhalt"><img src="img/band/' + p.img + '.jpg" alt="Beispiel: ' + p.name + '" loading="lazy" width="800" height="900"><div>' + p.text.map(function (t) { return '<p>' + t + '</p>'; }).join('') + '<p><button type="button" class="knopf hell" data-produkt="' + p.id + '">' + p.name + ' gestalten</button></p></div></div></details>'; }).join('');
    $$('[data-produkt]').forEach(function (b) { b.onclick = function () { set('product', b.dataset.produkt); openStudio(1); }; });
  }
  function useShape(s) { S.shape = s.id; suitProduct(); openStudio(2); }
  function suitProduct() { if (isCloth()) return; var s = shape(), q = s.w > s.h * 1.15; if (q !== S.wcm > S.hcm && S.rot === 0) { var t = S.wcm; S.wcm = S.hcm; S.hcm = t; } }
  function applyLook(l) { S.look = l.id; S.bg1 = l.bg; S.t1 = l.t[0]; S.t2 = l.t[1]; S.t3 = l.t[2]; S.contourC = l.c; }
  function useExample(e) {
    var own = S.words.length && !S.sample; S.shape = e.shape; S.custom = null; applyLook(Ideen.looks.filter(function (l) { return l.id === e.look; })[0]); S.font = e.font; S.bold = !!e.bold; S.italic = !!e.italic; S.upper = e.upper !== false; S.bgMode = 'farbe'; S.contour = true; S.contourW = 6; S.rot = e.rot || 0; S.variant = e.variant; setProduct(e.product);
    ['wcm', 'hcm', 'room', 'frame', 'base', 'gcolor', 'who', 'build', 'size', 'side'].forEach(function (k) { if (e[k] !== undefined) S[k] = e[k]; }); if (e.clear !== undefined) S.clear = e.clear; if (e.brushed !== undefined) S.brushed = e.brushed; if (isCloth()) S.printW = Math.min(36, Scene.garment(sceneOpts()).maxW - 2);
    S.file = isCloth() || !untergrund() ? 'png' : 'pngbg'; if (!own) { S.words = Ideen.lists[e.list].words.map(function (w) { return { t: w.t, p: w.p }; }); S.sample = true; }
    openStudio(2);
  }

  /* ================= Ansichten ================= */
  var VIEWS = ['start', 'studio', 'impressum', 'datenschutz'];
  function show(v) { VIEWS.forEach(function (n) { $('#ansicht-' + n).hidden = n !== v; }); document.body.classList.toggle('im-studio', v === 'studio'); document.documentElement.classList.toggle('im-studio', v === 'studio'); }
  function route() {
    var h = decodeURIComponent(location.hash.slice(1)) || 'start', m = h.match(/^studio(?:-(\d))?$/); closeMenu();
    if (m) { show('studio'); step(m[1] ? +m[1] : S.step); return; }
    if (h === 'impressum' || h === 'datenschutz') { show(h); window.scrollTo(0, 0); return; }
    show('start'); var t = h !== 'start' && document.getElementById(h); if (t) t.scrollIntoView(); else if (h === 'start') window.scrollTo(0, 0);
  }
  function go(h) { if (location.hash === '#' + h) route(); else location.hash = h; }
  function openStudio(n) { sync(); go('studio-' + n); }
  function closeMenu() { $('#menue').classList.remove('offen'); $('.burger').setAttribute('aria-expanded', 'false'); $('#ideenmenue').open = false; }
  $('.burger').onclick = function () { var o = $('#menue').classList.toggle('offen'); this.setAttribute('aria-expanded', String(o)); };
  document.addEventListener('click', function (e) { if (!e.target.closest('#ideenmenue')) $('#ideenmenue').open = false; var a = e.target.closest('a[href^="#"]'); if (a && a.getAttribute('href') === location.hash) { e.preventDefault(); route(); } });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
  window.addEventListener('hashchange', route);

  /* ================= Studio ================= */
  function step(n) {
    if (n === 5 && !S.words.length) { n = 2; tipNames('Trag zuerst mindestens einen Namen ein. Zum Ausprobieren kannst Du auch Beispielnamen einsetzen.'); }
    var changed = S.step !== n; S.step = n; $$('.schritt').forEach(function (s) { s.hidden = +s.dataset.s !== n; }); $$('#schrittleiste button').forEach(function (b, i) { if (i + 1 === n) { b.setAttribute('aria-current', 'step'); b.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } else b.removeAttribute('aria-current'); });
    $('#buehne').dataset.s = n; $('#zurueck').hidden = false; $('#weiter').textContent = n < 4 ? SHORT[n + 1] : n === 4 ? 'Generieren' : 'Zur Druckdatei'; $('#weiter').className = 'knopf ' + (n === 4 ? 'gelb' : 'dunkel');
    R.view = n < 4 ? 'motiv' : 'szene'; if (n === 1) { shapeGrid.done = 0; shapeGrid(); } if (n === 2) names2(); if (n === 3) loadPreviewFonts();
    sync(); save(); if (changed || n > 1) window.scrollTo(0, 0); if (changed) { var h = $('#t' + n); h && h.focus({ preventScroll: true }); }
    if (n === 5) { if (!R.res || R.sig !== sigOf()) generate(); else { redraw(); thumbs(); } } else ensureLive();
  }
  STEPS.forEach(function (t, i) { var li = el('li'), b = el('button', { type: 'button' }, (i + 1) + '. ' + t); b.onclick = function () { go('studio-' + (i + 1)); }; li.appendChild(b); $('#schrittleiste').appendChild(li); });
  $('#weiter').onclick = function () { if (S.step === 5) $('#laden').scrollIntoView(); else go('studio-' + (S.step + 1)); };
  $('#zurueck').onclick = function () { go(S.step === 1 ? 'start' : 'studio-' + (S.step - 1)); };

  /* ---------- 1 Form ---------- */
  var cat = 'musik';
  function shapeGrid() { var q = $('#formsuche').value.trim().toLowerCase(), sh = SHAPES.get(S.shape); if (!q && sh && !shapeGrid.done) cat = sh.cat; shapeGrid.done = 1; $('#studioreiter').hidden = !!q; tabs($('#studioreiter'), cat, function (c) { cat = c; shapeGrid(); }); grid($('#studiogitter'), q ? SHAPES.list.filter(function (s) { var c = SHAPES.cats.filter(function (c) { return c[0] === s.cat; })[0]; return (s.name + ' ' + (s.tip || '') + ' ' + c[1]).toLowerCase().indexOf(q) >= 0; }) : inCat(cat), true, function (s) { S.shape = s.id; suitProduct(); mark(); if (S.sample) sampleFor(s); changed(true); }); }
  function mark() { $$('#studiogitter button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.id === S.shape)); }); }
  function sampleFor(s) { S.words = Ideen.lists[Ideen.listFor(s)].words.map(function (w) { return { t: w.t, p: w.p }; }); }
  $('#formsuche').addEventListener('input', shapeGrid);
  function readImage(f, max) { return createImageBitmap(f, { imageOrientation: 'from-image' }).catch(function () { return Scene.load(URL.createObjectURL(f)); }).then(function (b) { var k = Math.min(1, max / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(b.width * k)); c.height = Math.max(1, Math.round(b.height * k)); var x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(b, 0, 0, c.width, c.height); return c; }); }
  $('#eigeneform').addEventListener('change', function () { var f = this.files[0], m = $('#formmeldung'); this.value = ''; if (!f) return; m.className = 'meldung'; m.textContent = 'Umriss wird gesucht …'; readImage(f, 1200).then(function (c) { var s = Motif.traceImage(c); if (!s) throw 0; S.custom = s; S.shape = 'eigene'; suitProduct(); mark(); m.textContent = 'Der Umriss ist übernommen.'; changed(true); }).catch(function () { m.className = 'meldung fehler'; m.textContent = 'In diesem Bild ist kein klarer Umriss zu finden. Nimm ein Bild mit einfarbigem Hintergrund.'; }); });
  function takeText() { var t = $('#textform').value.trim(); if (!t) return; Motif.textShape(t).then(function (s) { if (!s) return; S.custom = s; S.shape = 'text'; suitProduct(); mark(); changed(true); }); }
  $('#textformknopf').onclick = takeText; $('#textform').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); takeText(); } });

  /* ---------- 2 Namen ---------- */
  function parse(txt, p) { return txt.split(/[\n\r;]+/).reduce(function (a, l) { return a.concat(l.indexOf('\t') >= 0 ? l.split('\t') : l.split(',')); }, []).map(function (t) { t = t.replace(/^["'\s•*–-]+|["'\s]+$/g, '').replace(/\s+/g, ' '); var m = t.match(/^([123])[\s.):]+(\S.*)$/); return m ? { t: m[2].slice(0, 60), p: +m[1] } : { t: t.slice(0, 60), p: p }; }).filter(function (w) { return w.t && !/^\d$/.test(w.t); }); }
  function addWords(l) { if (S.sample) { S.words = []; S.sample = false; } var n = 0; l.forEach(function (w) { if (S.words.length >= 150) return; if (S.words.some(function (o) { return o.t.toLowerCase() === w.t.toLowerCase(); })) return; S.words.push(w); n++; }); names2(); changed(true); return n; }
  function level() { return +$('input[name=neustufe]:checked').value; }
  function tipNames(t) { var p = $('#namentipp'); p.textContent = t || ''; tipNames.fix = !!t; }
  function names2() {
    var ul = $('#namenliste'), n = [0, 0, 0, 0]; ul.innerHTML = ''; S.words.forEach(function (w) { n[w.p]++; });
    S.words.map(function (w, i) { return [w, i]; }).sort(function (a, b) { return a[0].p - b[0].p || a[1] - b[1]; }).forEach(function (q) {
      var w = q[0], li = el('li', { 'data-p': w.p }), inp = el('input', { type: 'text', maxlength: 60, 'aria-label': 'Name ändern' }), g = el('div', { class: 'stufen', role: 'group', 'aria-label': 'Stufe für ' + w.t }), x = el('button', { type: 'button', class: 'weg', 'aria-label': w.t + ' entfernen' }); inp.value = w.t;
      inp.addEventListener('change', function () { var t = inp.value.trim(); if (t) w.t = t; else S.words.splice(S.words.indexOf(w), 1); S.sample = false; names2(); changed(true); });
      [1, 2, 3].forEach(function (p) { var b = el('button', { type: 'button', 'aria-pressed': String(w.p === p), 'aria-label': 'Stufe ' + p }, p); b.onclick = function () { w.p = p; $$('button', g).forEach(function (o, i) { o.setAttribute('aria-pressed', String(i + 1 === p)); }); li.dataset.p = p; count(); changed(true); }; g.appendChild(b); });
      x.onclick = function () { S.words.splice(S.words.indexOf(w), 1); names2(); changed(true); }; li.appendChild(inp); li.appendChild(g); li.appendChild(x); ul.appendChild(li);
    }); count();
  }
  function count() {
    var n = [0, 0, 0, 0]; S.words.forEach(function (w) { n[w.p]++; }); var a = S.words.length; $('#namenzahl').textContent = a ? (a === 1 ? '1 Name' : a + ' Namen') + ': ' + n[1] + ' × Stufe 1, ' + n[2] + ' × Stufe 2, ' + n[3] + ' × Stufe 3' : 'Noch keine Namen eingetragen'; $('#namenleeren').hidden = !a;
    if (tipNames.fix && !a) return; tipNames.fix = false; var t = ''; if (S.sample) t = 'Das sind Beispielnamen. Sobald Du einen eigenen Namen hinzufügst, verschwinden sie.'; else if (!a) t = 'Schön dicht wird es ab etwa 15 Namen. Bei weniger Namen wiederholt Silbenschnitt sie, bis die Form voll ist.'; else if (n[1] > 7 && n[1] > a * 0.4) t = 'Viele Namen haben Stufe 1. Am besten wirkt es, wenn nur drei bis fünf herausstechen.'; else if (a > 4 && !n[1]) t = 'Gib zwei oder drei Lieblingen Stufe 1, dann bekommt das Motiv einen Blickfang.'; else if (a > 70) t = 'Bei mehr als 70 Namen werden die kleinen sehr klein. Wähle dafür ein großes Format.'; $('#namentipp').textContent = t;
  }
  var nn = $('#neuername');
  $('#namenform').addEventListener('submit', function (e) { e.preventDefault(); var l = parse(nn.value, level()); if (!l.length) { nn.focus(); return; } if (addWords(l) || S.words.length) nn.value = ''; nn.focus(); });
  nn.addEventListener('paste', function (e) { var t = (e.clipboardData || window.clipboardData).getData('text'); if (/[\n\r;]|,.*,/.test(t)) { e.preventDefault(); addWords(parse(t, level())); } });
  $('#listeknopf').onclick = function () { var l = parse($('#listenfeld').value, 3); if (l.length) { addWords(l); $('#listenfeld').value = ''; this.closest('details').open = false; } };
  $('#listendatei').addEventListener('change', function () { var f = this.files[0]; this.value = ''; if (f) f.arrayBuffer().then(function (b) { var t = new TextDecoder('utf-8').decode(b); if (t.indexOf('\ufffd') >= 0) t = new TextDecoder('windows-1252').decode(b); addWords(parse(t, 3)); }); });
  $('#namenleeren').onclick = function () { S.words = []; S.sample = false; names2(); changed(true); };
  for (var li in Ideen.lists) $('#beispielliste').appendChild(el('option', { value: li }, esc(Ideen.lists[li].name)));
  $('#beispielknopf').onclick = function () { S.words = Ideen.lists[$('#beispielliste').value].words.map(function (w) { return { t: w.t, p: w.p }; }); S.sample = true; tipNames.fix = false; names2(); changed(true); };

  /* ---------- 3 Aussehen ---------- */
  Ideen.looks.forEach(function (l) { var b = el('button', { type: 'button', 'data-look': l.id }, '<b style="background:' + l.bg + '"><span style="color:' + l.t[0] + ';font-size:1.5rem">A</span><span style="color:' + l.t[1] + '">b</span><span style="color:' + l.t[2] + ';font-size:.8rem">c</span></b>' + esc(l.name)); b.onclick = function () { applyLook(l); if (S.bgMode === 'ohne') S.bgMode = 'farbe'; changed(); }; $('#farbwelten').appendChild(b); });
  Motif.fonts.forEach(function (f) { $('#schriften').appendChild(el('label', {}, '<input type="radio" name="font" data-k="font" value="' + f.id + '"><span><b style="font-family:\'F-' + f.id + '\',Figtree">' + esc(f.name) + '</b><small>' + f.art + '</small></span>')); });
  function loadPreviewFonts() { if (loadPreviewFonts.done) return; loadPreviewFonts.done = 1; Motif.fonts.forEach(function (f) { new FontFace('F-' + f.id, 'url(fonts/' + f.n + '.ttf)').load().then(function (x) { document.fonts.add(x); }).catch(function () {}); }); }
  $('#bilddatei').addEventListener('change', function () { var f = this.files[0], m = $('#bildmeldung'); this.value = ''; if (!f) return; m.className = 'meldung'; m.textContent = 'Foto wird geladen …'; readImage(f, 5000).then(function (c) { R.img = c; S.bgMode = 'bild'; m.textContent = 'Foto übernommen: ' + c.width + ' × ' + c.height + ' Pixel.'; changed(); }).catch(function () { m.className = 'meldung fehler'; m.textContent = 'Dieses Bild kann Dein Browser nicht öffnen. Speichere es als JPG oder PNG und versuche es noch einmal.'; }); });
  function lin(h) { return [1, 3, 5].map(function (i) { var v = parseInt(h.substr(i, 2), 16) / 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); }
  function contrast(a, b) { var l = [a, b].map(function (h) { var c = lin(h); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }).sort(function (x, y) { return y - x; }); return (l[0] + 0.05) / (l[1] + 0.05); }
  function checkContrast() { var w = $('#kontrast'), g = S.bgMode === 'ohne' ? (isCloth() ? S.gcolor : untergrund() ? S.base : null) : S.bg1, used = {}, bad; if (g && !(S.bgMode === 'bild' && R.img)) { S.words.forEach(function (x) { used[x.p] = 1; }); bad = [1, 2, 3].filter(function (p) { return (used[p] || !S.words.length) && contrast(S['t' + p], g) < 1.9; }); } w.hidden = !(bad && bad.length); if (!w.hidden) w.textContent = 'Stufe ' + bad.join(' und ') + ' hebt sich kaum vom ' + (S.bgMode === 'ohne' ? (isCloth() ? 'Stoff' : 'Untergrund') : 'Hintergrund') + ' ab. Wähle eine hellere oder dunklere Schriftfarbe.'; }

  /* ---------- 4 Produkt ---------- */
  PRODUCTS.forEach(function (p) { $('#produktwahl').appendChild(el('label', {}, '<input type="radio" name="product" data-k="product" value="' + p.id + '"><span><svg viewBox="0 0 48 48" aria-hidden="true">' + p.icon + '</svg>' + p.name + '</span>')); });
  Scene.rooms.forEach(function (r) { $('#raumwahl').appendChild(el('label', {}, '<input type="radio" name="room" data-k="room" value="' + r.id + '"><span><img src="img/raum/' + r.id + '.jpg" alt="" loading="lazy" width="320" height="240"><i>' + r.name + '</i></span>')); $('#raumselect').appendChild(el('option', { value: r.id }, r.name)); });
  Scene.sizes.forEach(function (s) { $('#groessen').appendChild(el('label', {}, '<input type="radio" name="size" data-k="size" value="' + s + '"><span>' + s + '</span>')); $('#groesseselect').appendChild(el('option', { value: s }, s)); });
  CLOTH.forEach(function (c) { $('#stoffe').appendChild(el('label', { title: c[1] }, '<input type="radio" name="gcolor" data-k="gcolor" value="' + c[0] + '" aria-label="' + c[1] + '"><span style="background:' + c[0] + '"></span>')); });
  function setProduct(p) { var was = isCloth(); S.product = p; if (isCloth() && !was) S.size = Scene.natural[S.who][S.build]; S.file = isCloth() || !untergrund() ? 'png' : 'pngbg'; }
  function formats() { var f = $('#formate'), l = S.product === 'poster' ? FORMATS.poster : FORMATS.platte, v = S.wcm + 'x' + S.hcm, hit = false; f.innerHTML = l.map(function (q) { var id = q[0] + 'x' + q[1]; if (id === v) hit = true; return '<option value="' + id + '">' + de(q[0]) + ' × ' + de(q[1]) + ' cm' + (q[0] > q[1] ? ', quer' : q[0] === q[1] ? ', quadratisch' : ', hoch') + '</option>'; }).join('') + '<option value="">Eigenes Format</option>'; f.value = hit ? v : ''; }
  $('#formate').addEventListener('change', function () { if (!this.value) { $('[data-k=wcm]').focus(); return; } var q = this.value.split('x'); S.wcm = +q[0]; S.hcm = +q[1]; changed(); });
  $('#masstausch').onclick = function () { var t = S.wcm; S.wcm = S.hcm; S.hcm = t; changed(); };
  function turnTip() { var p = $('#drehtipp'); p.hidden = true; if (isCloth() || S.rot) return; var s = shape(), a = s.w / s.h, f = S.wcm / S.hcm, now = Math.min(1, a / f, f / a), t = Math.min(1, 1 / a / f, f * a); if (t > now * 1.7) { p.hidden = false; p.innerHTML = 'Gedreht füllt die Form dieses Format viel besser aus. <button type="button">Motiv drehen</button>'; $('button', p).onclick = function () { S.rot = 90; changed(true); }; } }
  function sizeTable() { var c = Scene.chart[S.who]; $('#masstabelle').innerHTML = '<table><thead><tr><th>Größe</th><th>Breite in cm</th><th>Länge in cm</th></tr></thead><tbody>' + Scene.sizes.map(function (s) { return '<tr' + (s === S.size ? ' class="an"' : '') + '><td>' + s + '</td><td>' + c[s][0] + '</td><td>' + c[s][1] + '</td></tr>'; }).join('') + '</tbody></table>'; }

  /* ---------- Bindung der Felder ---------- */
  var LAYOUT = { font: 1, bold: 1, italic: 1, upper: 1, gap: 1, repeat: 1, rot: 1 };
  function set(k, v) {
    if (k === 'product') { setProduct(v); } else if (k === 'view') { R.view = v; } else S[k] = v;
    if (k === 'who' || k === 'build') S.size = Scene.natural[S.who][S.build];
    if (k === 'clear' || k === 'brushed') S.file = untergrund() ? 'pngbg' : 'png';
    if ((k === 'wcm' || k === 'hcm')) S[k] = Math.max(10, Math.min(200, +v || 10));
    if (/^(t[123]|bg1|contourC)$/.test(k)) S.look = '';
    changed(!!LAYOUT[k] || k === 'product');
  }
  function onField(e) {
    var t = e.target, k = t.dataset && t.dataset.k; if (!k) return; if (t.type === 'number' && e.type === 'input') return; if (t.type !== 'number' && e.type === 'change' && t.type !== 'select-one') return; if (t.type === 'select-one' && e.type === 'input') return;
    var v = t.type === 'checkbox' ? t.checked : t.type === 'range' || t.dataset.t === 'n' ? parseFloat(String(t.value).replace(',', '.')) : t.value; if (t.type === 'number' && !(v > 0)) { sync(); return; } set(k, v);
  }
  document.addEventListener('input', onField); document.addEventListener('change', onField);
  function sync() {
    var V = {}; for (var k in S) V[k] = S[k]; V.view = R.view; V.art = isCloth() ? 'kleidung' : 'wand'; V.untergrund = String(untergrund()); V.datei = S.file === 'png' || S.file === 'pngbg' ? 'pixel' : 'x';
    if (isCloth()) { var D = current(), g = Scene.garment(sceneOpts()); $$('input[data-k=printW]').forEach(function (i) { i.max = g.maxW; }); V.printW = Math.min(S.printW, g.maxW); if (D) { var m = motifSize(D); $('#drucktipp').textContent = 'Der Druck wird ' + de(m.w) + ' × ' + de(m.h) + ' cm groß. Größe ' + S.size + ' ist flach liegend etwa ' + g.half + ' cm breit.' + (m.cut && m.h > g.maxH - 1 ? ' Höher geht es auf dieser Fläche nicht.' : ''); } sizeTable(); }
    $$('[data-k]').forEach(function (i) { var v = V[i.dataset.k]; if (i.type === 'radio') i.checked = String(v) === i.value; else if (i.type === 'checkbox') i.checked = !!v; else if (document.activeElement !== i || i.type !== 'number') i.value = v; });
    $$('[data-o]').forEach(function (o) { var v = V[o.dataset.o]; if (o._t === undefined) o._t = o.textContent; o.textContent = (o.dataset.o === 'imgZoom' ? de(v, 2) + '-' : de(v)) + o._t; });
    $$('[data-wenn]').forEach(function (b) { var q = b.dataset.wenn.split('='); b.hidden = q[1].split('|').indexOf(String(V[q[0]])) < 0; }); $$('.nurbild').forEach(function (b) { b.hidden = !(S.bgMode === 'bild' && R.img); });
    $$('[data-look]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.look === S.look)); });
    var p = prod(S.product); $('#produkttext').textContent = p.text[0] + ' ' + p.text[1]; formats(); turnTip(); checkContrast();
    var dw = $('#dpiwahl'), pre = ['100', '150', '200', '300', '400', '600'].indexOf(String(S.dpi)) >= 0 && !dw._own; dw.value = pre ? String(S.dpi) : 'eigen'; $('#dpieigen').hidden = pre;
    $('#speichern').textContent = { png: 'PNG speichern', pngbg: 'PNG speichern', svg: 'SVG speichern', szene: 'JPG speichern' }[S.file]; $('#zoomknopf').hidden = R.view !== 'szene'; $('#zoomknopf').textContent = R.zoom ? 'Weiter weg' : 'Näher ran'; $('#zoomknopf').setAttribute('aria-pressed', String(R.zoom));
    if (S.step === 5) { variantText(); quality(); }
  }
  var raf = 0; function changed(layout) { sync(); save(); if (S.step === 2) count(); if (layout) { if (S.step === 5) { if (R.sig !== sigOf()) generate(); return; } ensureLive(); } redraw(); if (S.step === 5) thumbs(); }
  $('#zoomknopf').onclick = function () { R.zoom = !R.zoom; sync(); redraw(); };

  /* ---------- Vorschau ---------- */
  var liveT, liveJob = 0;
  function ensureLive() {
    var s = sigOf(); if (R.res && R.sig === s) { redraw(); return; } if (R.liveSig === s && R.live) { redraw(); return; }
    clearTimeout(liveT); var j = ++liveJob; liveT = setTimeout(function () { Core.generate(Object.assign(cfg(), { ms: 1000, variants: [S.variant === 'kontur' ? 'kontur' : 'klar'] })).then(function (r) { if (j !== liveJob) return; R.live = r.klar || r.kontur; R.liveSig = s; sync(); redraw(); }).catch(function (e) { if (j === liveJob) $('#bildunterschrift').textContent = e.message; }); }, R.live ? 380 : 0);
  }
  function redraw() { if (raf) return; raf = requestAnimationFrame(function () { raf = 0; paint(); }); }
  var art = { key: '', c: null, D: null }, paintJob = 0;
  function artwork(D) { var st = style(), key = JSON.stringify([st, R.img && R.img.width]); if (art.D !== D || art.key !== key || art.img !== R.img) { art = { key: key, D: D, img: R.img, c: Motif.toCanvas(D, st, 1500 / Math.max(D.S.W, D.S.H)) }; } return art.c; }
  function sceneOn(cv, D, zoom) {
    var o = sceneOpts(), m = motifSize(D); if (zoom !== undefined) o.zoom = zoom; o.art = artwork(D); o.artW = m.w; o.artH = m.h;
    if (isCloth()) return Scene.drawPerson(cv, o).then(function () { return prod(S.product).name + ' in Größe ' + S.size + ', Druck ' + de(m.w) + ' × ' + de(m.h) + ' cm. Der Druck ist im richtigen Verhältnis zur Kleidergröße dargestellt.'; });
    var f = S.product === 'poster' && S.frame !== 'ohne' ? 2 * Math.max(1.1, Math.min(2.2, Math.min(S.wcm, S.hcm) * 0.03)) : 0; o.wcm = S.wcm + f; o.hcm = S.hcm + f;
    return Scene.drawRoom(cv, o).then(function () { var n = { garage: 'in der Garage', werkstatt: 'in der Werkstatt', buero: 'im Büro', bad: 'im Bad' }[S.room] || 'im ' + Scene.room(S.room).name; var big = Scene.placeOnWall(Scene.room(S.room), o.wcm, o.hcm).tight; return prod(S.product).name + ', ' + de(S.wcm) + ' × ' + de(S.hcm) + ' cm, ' + n + '. ' + (big ? 'Das Bild ist fast so groß wie die gezeigte Wand.' : 'Der Maßstab ist an den Möbeln ausgerichtet.'); });
  }
  function paint() {
    if ($('#ansicht-studio').hidden) return; var D = current(), cv = $('#bild'), box = $('#bildflaeche'), b = box.getBoundingClientRect(); if (!D || b.width < 10) return; var j = ++paintJob, dpr = Math.min(2, window.devicePixelRatio || 1), t = document.createElement('canvas'); t.width = Math.round(b.width * dpr); t.height = Math.round(b.height * dpr); if (t.width > 1900) { t.height = Math.round(t.height * 1900 / t.width); t.width = 1900; }
    function put(text) { if (j !== paintJob) return; cv.width = t.width; cv.height = t.height; cv.getContext('2d').drawImage(t, 0, 0); $('#bildunterschrift').textContent = (S.words.length ? '' : 'Mit Beispielnamen, bis Du eigene einträgst. ') + text; }
    if (R.view === 'szene') { sceneOn(t, D).then(put).catch(function (e) { $('#bildunterschrift').textContent = e.message; }); if (S.step === 5 && isCloth()) sizes(D); return; }
    var x = t.getContext('2d'), a = artwork(D), k = Math.min(t.width * 0.92 / a.width, t.height * 0.92 / a.height, 1.4), w = a.width * k, h = a.height * k; x.fillStyle = isCloth() ? S.gcolor : untergrund() ? S.base : '#d8d8dc'; x.fillRect(0, 0, t.width, t.height); x.imageSmoothingQuality = 'high'; x.drawImage(a, (t.width - w) / 2, (t.height - h) / 2, w, h); var m = motifSize(D); put(shape().name + ', gedruckt ' + de(m.w) + ' × ' + de(m.h) + ' cm.'); if (S.step === 5 && isCloth()) sizes(D);
  }
  function sizes(D) { var m = motifSize(D); Scene.drawSizes($('#vergleich'), { who: S.who, size: S.size, color: S.gcolor, art: artwork(D), artW: m.w, artH: m.h }); }
  new ResizeObserver(function () { redraw(); }).observe($('#bildflaeche'));

  /* ---------- 5 Generieren ---------- */
  function generate() {
    var s = sigOf(), t0 = performance.now(), msgs = ['Namen werden angeordnet …', 'Große Namen bekommen ihren Platz …', 'Lücken werden geschlossen …', 'Gleich fertig …'], i = 0; if (generate.sig === s) return; generate.sig = s; clearTimeout(liveT); liveJob++;
    $('#warten').hidden = false; $('#wartetext').textContent = msgs[0]; clearInterval(generate.t); generate.t = setInterval(function () { i = Math.min(3, i + 1); $('#wartetext').textContent = msgs[i]; }, 1700); $('#neuanordnen').disabled = $('#speichern').disabled = true;
    Core.generate(Object.assign(cfg(), { ms: 5200 })).then(function (r) { if (generate.sig !== s) return; R.res = r; R.sig = s; done(); thumbs(); sync(); redraw(); }).catch(function (e) { if (generate.sig !== s) return; done(); $('#bildunterschrift').textContent = e.message + ' Wähle eine andere Form oder andere Namen.'; });
    function done() { generate.sig = ''; clearInterval(generate.t); $('#warten').hidden = true; $('#neuanordnen').disabled = $('#speichern').disabled = false; }
  }
  $('#neuanordnen').onclick = function () { S.seed++; generate(); if (innerWidth <= 860) window.scrollTo(0, 0); }; $('#farbenaendern').onclick = function () { go('studio-3'); };
  function thumbs() { if (!R.res) return; var b = $('#variantenwahl'); if (!b.children.length) Object.keys(VARIANTS).forEach(function (v) { b.appendChild(el('label', {}, '<input type="radio" name="variant" data-k="variant" value="' + v + '"><span><canvas data-v="' + v + '"></canvas>' + VARIANTS[v][0] + '</span>')); }); $$('canvas', b).forEach(function (c) { var D = R.res[c.dataset.v]; if (!D) return; var a = Motif.toCanvas(D, style(), 420 / Math.max(D.S.W, D.S.H)); c.width = a.width; c.height = a.height; c.getContext('2d').drawImage(a, 0, 0); }); $$('[data-k=variant]').forEach(function (i) { i.checked = i.value === S.variant; }); }
  function variantText() {
    $('#variantentext').textContent = VARIANTS[S.variant][1]; var D = R.res && R.sig === sigOf() && R.res[S.variant], f = $('#fehlend'), m = D ? D.used : [], b = D ? D.bad : [], t = '';
    if (m.length) t = (m.length === 1 ? 'Ein Name hat keinen Platz gefunden: ' : m.length + ' Namen haben keinen Platz gefunden: ') + m.slice(0, 6).join(', ') + '. Nimm eine breitere Form, weniger Namen oder lass neu anordnen. ';
    if (b.length) t += 'Einige Zeichen gibt es in den Schriften nicht, sie fehlen im Motiv: ' + b.slice(0, 6).join(', ') + '.'; f.hidden = !t; f.textContent = t;
  }

  /* ---------- Herunterladen ---------- */
  function plan(kind) { // Maße der Datei
    var D = current(); if (!D) return null; var m = motifSize(D), dpc = S.dpi / 2.54, full = !isCloth() && S.crop === 'format', w = full ? S.wcm + S.bleed / 5 : m.w, h = full ? S.hcm + S.bleed / 5 : m.h, W = Math.max(1, Math.round(w * dpc)), H = Math.max(1, Math.round(h * dpc)), sc = m.k * dpc, p = Motif.pad(style());
    return { D: D, m: m, W: W, H: H, w: w, h: h, sc: sc, ox: (W - D.S.W * sc) / 2, oy: (H - D.S.H * sc) / 2 };
  }
  function quality() {
    var P = plan(), a = $('#ampel'); if (!P) { a.textContent = ''; return; } var d = S.dpi, big = !isCloth() && Math.min(S.wcm, S.hcm) >= 40, c, t; if (d < 150) { c = 'schlecht'; t = ['Zu grob für den Druck', 'Bei ' + d + ' dpi siehst Du an den Buchstaben Treppenstufen. Nimm mindestens 200, besser 300 dpi.']; } else if (d < 200) { c = big ? 'mittel' : 'schlecht'; t = big ? ['Nur für Betrachter mit Abstand', 'Ab etwa zwei Metern Entfernung reicht das. Aus der Nähe wirken die Kanten weich.'] : ['Zu grob für dieses Format', 'So kleine Drucke sieht man aus der Nähe an. Nimm 300 dpi.']; } else if (d < 300) { c = big ? '' : 'mittel'; t = big ? ['Gut für große Wandbilder', 'Mit 300 dpi wird es noch etwas schärfer.'] : ['In Ordnung', '300 dpi sind bei dieser Größe besser.']; } else if (d <= 450) { c = ''; t = ['Sehr gute Druckqualität', d === 300 ? '300 dpi sind der übliche Wert für Druckereien.' : 'Feiner als die meisten Druckereien es brauchen.']; } else { c = ''; t = ['Mehr als nötig', 'Die Datei wird groß, ohne dass man den Unterschied sieht.']; }
    var cap = 1e9; P.D.paths.forEach(function (q) { if (q.cap < cap) cap = q.cap; }); var mm = cap * P.m.k * 10, ex = ' Kleinster Name: ' + de(mm) + ' mm hoch.', lim = isCloth() ? 3 : 1.5; if (mm < lim) { ex += isCloth() ? ' Auf Stoff sollten es mindestens 3 mm sein. Vergrößere den Druck oder nimm weniger Namen.' : ' Das ist kaum lesbar. Wähle ein größeres Format oder weniger Namen.'; if (!c) c = 'mittel'; }
    if (S.bgMode === 'bild' && R.img) { var q = R.img.width / (Math.max(P.D.S.W / R.img.width, P.D.S.H / R.img.height) * S.imgZoom * R.img.width * P.m.k / 2.54); if (q < 110) { ex += ' Dein Foto hat bei dieser Größe nur ' + Math.round(q) + ' dpi und wirkt unscharf. Die Schrift bleibt scharf.'; if (!c) c = 'mittel'; } }
    var mp = P.W * P.H / 1e6; if (mp > 160) ex += ' Die Datei ist sehr groß, das Speichern dauert auf dem Handy eine Weile.'; a.className = 'ampel ' + c; a.innerHTML = '<b>' + t[0] + '</b>' + t[1] + '<br>Datei: ' + de(P.w) + ' × ' + de(P.h) + ' cm, ' + de(P.W, 0) + ' × ' + de(P.H, 0) + ' Pixel.' + ex;
  }
  $('#dpiwahl').addEventListener('change', function () { this._own = this.value === 'eigen'; if (!this._own) S.dpi = +this.value; sync(); save(); });
  function fname(x) { var s = shape(), n = (s.name || 'motiv').toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'motiv'; return 'silbenschnitt-' + n + '-' + S.variant + x; }
  function msg(t, bad) { var m = $('#ladenmeldung'); m.className = 'meldung' + (bad ? ' fehler' : ''); m.textContent = t; }
  function savePNG(kind) {
    var P = plan(kind), st = style(), bar = $('#fortschritt'), btn = $('#speichern'), wm = $('#weissmaske'), opaque = kind === 'pngbg'; if (!P) return Promise.resolve(); if (P.W > 32000 || P.H > 32000 || P.W * P.H > 6e8) { msg('Das ist zu groß für eine einzelne Datei. Nimm weniger dpi oder ein kleineres Format.', true); return Promise.resolve(); }
    bar.hidden = false; bar.value = 0; btn.disabled = wm.disabled = true; msg('PNG wird geschrieben …');
    return Export.png(P.W, P.H, S.dpi, opaque, function (x, y, h) { if (opaque) { x.fillStyle = isCloth() ? S.gcolor : S.base; x.fillRect(0, 0, P.W, h); } Motif.draw(x, P.D, st, P.ox, P.oy - y, P.sc, { y0: 0, y1: h, mono: kind === 'weiss' ? '#000000' : null }); }, function (f) { bar.value = f; }).then(function (b) { var n = fname((kind === 'weiss' ? '-weissform' : opaque ? '-mit-hintergrund' : '-transparent') + '-' + S.dpi + 'dpi.png'); Export.save(b, n); msg('Gespeichert: ' + n + ', ' + de(b.size / 1048576) + ' MB'); }).catch(function (e) { msg('Das Speichern hat nicht geklappt (' + e.message + '). Versuche es mit weniger dpi.', true); }).then(function () { bar.hidden = true; btn.disabled = wm.disabled = false; });
  }
  $('#weissmaske').onclick = function () { savePNG('weiss'); };
  $('#speichern').onclick = function () {
    var D = current(), n; if (!D) return; if (S.file === 'png' || S.file === 'pngbg') { savePNG(S.file); return; }
    if (S.file === 'svg') { var im = null, st = style(); if (st.img) { var k = Math.min(1, 3000 / Math.max(R.img.width, R.img.height)), c = document.createElement('canvas'); c.width = R.img.width * k; c.height = R.img.height * k; c.getContext('2d').drawImage(R.img, 0, 0, c.width, c.height); im = c.toDataURL('image/jpeg', 0.92); } n = fname('.svg'); Export.save(new Blob([Motif.toSVG(D, st, motifSize(D).k * 10, im)], { type: 'image/svg+xml' }), n); msg('Gespeichert: ' + n); return; }
    var cv = document.createElement('canvas'); cv.width = 1600; cv.height = 1800; sceneOn(cv, D).then(function () { cv.toBlob(function (b) { n = fname('-szene.jpg'); Export.save(b, n); msg('Gespeichert: ' + n); }, 'image/jpeg', 0.92); });
  };
  $('#entwurfloeschen').onclick = function () { try { localStorage.removeItem('silbenschnitt'); } catch (e) {} S = defaults(); R.res = R.live = null; R.sig = R.liveSig = ''; names2(); sync(); clearTimeout(saveT); $('#geloescht').textContent = 'Gelöscht.'; };

  buildStart(); names2(); sync(); route();
  if ('serviceWorker' in navigator && location.protocol === 'https:' && window.top === window) navigator.serviceWorker.register('sw.js').catch(function () {});
})();
