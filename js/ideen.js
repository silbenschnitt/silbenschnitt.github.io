/* Silbenschnitt – Beispiele. Band-, Film-, Lied- und Fahrernamen sind ausgedacht, Übereinstimmungen wären Zufall.
   Autorinnen und Autoren sind lange verstorben, Orte sind echt. */
(function (root) {
  'use strict';
  function w(a, b, c) { var o = []; [a, b, c].forEach(function (s, i) { s.split(',').forEach(function (t) { t = t.trim(); if (t) o.push({ t: t, p: i + 1 }); }); }); return o; }
  var LISTS = {
    bands: { name: 'Bands (ausgedacht)', words: w('Steelhammers, Metallheads, Moppelwolf', 'Velvet Toaster, Thunder Tanten, Neon Dackel, Rusty Teacups', 'Bass Bandits, Doktor Donner, Captain Kohlrabi, Basalt Betty, Die Dachbodenkinder, Radio Rübezahl, Lauwarm 84, Glasvogel Sieben, The Soft Crumbs, Hollow Pumpkins, Kellerlichtorgel, Tin Tiger Tea, Gitarren-Gerd') },
    filme: { name: 'Filme (ausgedacht)', words: w('Mitternacht in Kapstadt, Der Leuchtturm am Gleis, Staub über Sektor Neun', 'Operation Nebelkrähe, Sieben Sommer im Stau, Das Haus ohne Montag, Codename Kohlmeise', 'Rückwärts nach Riga, Kalter Kaffee in Kairo, Neon Diner 3000, Zone Zwölfeinhalb, Fährmann Fritz, Zwei Koffer zu viel, Tiefdruck über Tirol, Der dritte Regenschirm, Rotlicht im Radio, Uhrmacher von Oslo, Ostkurve Nord, Die Kartenleserin von Kiel') },
    autoren: { name: 'Schriftsteller', words: w('Johann Wolfgang von Goethe, Franz Kafka, Jane Austen', 'William Shakespeare, Theodor Fontane, Edgar Allan Poe, Jules Verne, Oscar Wilde', 'Schiller, Droste-Hülshoff, Rilke, Dickens, Tolstoi, Dostojewski, Heine, Mary Shelley, Storm, Balzac, Mark Twain, Lessing, Emily Brontë, Novalis, Kleist, Flaubert') },
    drummer: { name: 'Schlagzeug (ausgedacht)', words: w('Bongo-Benno, Metallheads, Snare-Sissi', 'Trommel-Tom, Crash-Carla, Doktor Donner, Becken-Bert', 'Steelhammers, Hi-Hat-Hanna, Wirbel-Willi, Paula Paradiddle, Rimshot-Rudi, Groove-Greta, Takt-Tina, Bass Bandits, Schlegel-Schorsch, Solo-Susi, Offbeat-Otto') },
    reise: { name: 'Reiseziele', words: w('Lissabon, Neuseeland, Island', 'Westerwald, Kapstadt, Kyoto, Lofoten, Patagonien', 'Rom, Bali, Azoren, Oslo, Kreta, Hanoi, Dublin, Tirol, Porto, Sansibar, Quebec, Andalusien, Sylt, Havanna, Korsika, Nepal, Bergen, Wien') },
    fahrer: { name: 'Rennfahrer (ausgedacht)', words: w('Rikki Messoratti, Turbo-Toni, Jack Vollgas', 'Kurven-Karla, Milo Slalom, Rosa Ratterfeld, Boxenstopp-Bert', 'Vera Vorsprung, Benno Bremse, Rita Regenreifen, Otto Oktan, Lotte Linkskurve, Gina Gaspedal, Willi Windschatten, Siggi Spoiler, Dora Drift, Paule Poleposition') },
    team: { name: 'Fußball (ausgedacht)', words: w('Hanna Hattrick, Flanken-Fred, Paul Pfosten', 'Dribbel-Dora, Tore Torwald, Rita Rabona, Ecki Eckball', 'Gerd Grätsche, Lina Libero, Kalle Konter, Olli Ollé, Freistoß-Frida, Emil Elfer, Mona Mittelkreis, Sepp Seitfallzieher, Doppelpass-Dirk, Jubel-Jule') },
    staedte: { name: 'Städte', words: w('Berlin, Tokio, New York', 'London, Singapur, São Paulo, Nairobi, Sydney', 'Köln, Paris, Mumbai, Toronto, Madrid, Seoul, Hamburg, Kairo, Mailand, Lima, Wien, Dubai, Zürich, Chicago, Prag, Bogotá, Helsinki') },
    familie: { name: 'Familie', words: w('Mama, Papa, Oma Hilde', 'Emma, Theo, Opa Karl, Zuhause', 'Clara, Ben, Tante Ute, Onkel Jo, Liebe, Lachen, Luis, Mathilda, Anton, Geborgen, Miteinander, Paula, Henry, Frieda, Bello') },
    songs: { name: 'Lieblingslieder (ausgedacht)', words: w('Sommer auf Kassette, Low Moon Motel, Gegenlicht im August', 'Tanz im Regenmantel, Blue Motel Breakfast, Kurz vor halb vier, Paper Planes to Passau', 'Zuckerwattewetter, Slow Radio Rodeo, Nachtbus Nummer 9, Honigstatik, Fernweh im Fahrstuhl, Ebbe im Eisfach, Korallenrock, Samtpfotentango, Drift nach Dienstag, Kirmes im Kopf, Golden Hour Garage') },
    tennis: { name: 'Tennis (ausgedacht)', words: w('Rita Rückhand, Volley-Volker, Anna Ass', 'Topspin-Tom, Stopp-Steffi, Bruno Break, Matchball-Mia', 'Netzroller-Nils, Lob-Lotte, Sandplatz-Sam, Vera Vorteil, Slice-Silke, Return-Ralf, Einstand-Emma, Schmetter-Schorsch') },
    werkstatt: { name: 'Werkstatt', words: w('Papas Werkstatt, Schrauben, Hämmern', 'Feilen, Bohren, Schleifen, Passt', 'Hobel, Zange, Dübel, Säge, Leim, Winkel, Mutter, Zollstock, Feierabend, Akku leer, Löten, Raspel, Gewinde, Öl, Bolzen') },
    kueste: { name: 'Küste', words: w('Sylt, Amrum, Rügen', 'Norderney, Warnemünde, Fehmarn, Hiddensee', 'Föhr, Juist, Borkum, Husum, Langeoog, Usedom, Büsum, Kiel, Ebbe, Flut, Moin, Greetsiel, Poel, Dangast, Kampen') },
    basket: { name: 'Basketball (ausgedacht)', words: w('Dunk-Dieter, Korbleger-Kim, Rebound-Ria', 'Lou Langarm, Dreier-Dana, Crossover-Chris, Sprungball-Sina', 'Assist-Ada, Block-Björn, Buzzer-Berta, Freiwurf-Finn, Steal-Stella, Pivot-Peer, Fastbreak-Fee, Hook-Hugo') },
    dinos: { name: 'Dinosaurier', words: w('Triceratops, Stegosaurus, Mathis', 'Brachiosaurus, Velociraptor, Diplodocus, Ankylosaurus', 'Iguanodon, Allosaurus, Spinosaurus, Raptor, Urzeit, Ei, Kreide, Jura, Trias, Pteranodon, Baryonyx, Plateosaurus, Fossil, Krallen') },
    camping: { name: 'Camping', words: w('Gardasee, Bretagne, Freiheit', 'Vogesen, Nordkap, Kroatien, Algarve', 'Mosel, Kaffee, Toskana, Stellplatz, Sonne, Jütland, Provence, Eifel, Sterne, Elba, Sauerland, Cornwall, Grillen, Roadtrip, Luftmatratze') },
    fitness: { name: 'Kraftraum (ausgedacht)', words: w('Hantel-Heinz, Klimmzug-Karla, Bizeps-Björn', 'Plank-Paula, Kniebeugen-Kurt, Burpee-Babsi, Dip-Dirk', 'Rudi Rückenmuskel, Schulter-Schorsch, Beintag-Bea, Curls-Conny, Satzpause-Susi, Kettlebell-Kim, Core-Cora') },
    namen: { name: 'Namen', words: w('Hermine, Kerstin', 'Max, Lars, Marla', 'Iris, Sven, Julia, Uta, Klaus, Fides, Peter, Lea, Steffen, Doris') },
    laufen: { name: 'Laufen (ausgedacht)', words: w('Sprint-Sven, Rudi Rückenwind', 'Kilometer-Karla, Tempo-Toni, Marathon-Mia', 'Otto Ohnepause, Staffel-Steffi, Zielgeraden-Zoe, Hürden-Hugo, Lotte Langstrecke, Bruno Barfuß') },
    sprung: { name: 'Turnen (ausgedacht)', words: w('Sissi Sprungbein, Salto-Sara', 'Flick-Flack-Flo, Rosi Reck, Barren-Bert', 'Balken-Berta, Spagat-Sophie, Trampolin-Tim, Radschlag-Rike, Kür-Karin') },
    ski: { name: 'Ski (ausgedacht)', words: w('Schuss-Schorsch, Slalom-Sissi', 'Pulverschnee-Paul, Carving-Carla, Buckel-Bruno', 'Lawinen-Lotte, Hütten-Hans, Tiefschnee-Tina, Einkehr-Ede, Gipfel-Greta') },
    reiten: { name: 'Reiten (ausgedacht)', words: w('Galopp-Greta, Trab-Tim', 'Oxer-Olga, Zügel-Zoe, Hufe-Hugo', 'Sattel-Sina, Parcours-Paula, Wassergraben-Willi, Mähnen-Mona, Hafer-Hans') },
    boxen: { name: 'Boxen (ausgedacht)', words: w('Knockout-Knut, Rechte Rosi', 'Links-Lars, Gong-Gabi, Jab-Jakob', 'Runde-Rudi, Haken-Hilde, Ring-Rita, Deckung-Dieter, Uppercut-Ute') },
    tiere: { name: 'Haustiere', words: w('Bruno, Luna, Balu', 'Frieda, Sammy, Kalle, Nala', 'Leckerli, Gassi, Rocky, Bella, Körbchen, Wau, Emma, Paulchen, Lotte, Stöckchen, Pfote, Max, Treu, Kuscheln, Oskar') }
  };
  var CAT_LIST = { musik: 'bands', film: 'filme', buch: 'autoren', reise: 'reise', fahrzeuge: 'namen', sport: 'team', familie: 'namen', tiere: 'tiere', natur: 'namen', hobby: 'namen', wort: 'namen', eigene: 'namen', text: 'namen' };
  var SHAPE_LIST = { schlagzeug: 'drummer', rennwagen: 'fahrer', helm: 'fahrer', tennis: 'tennis', tennisspieler: 'tennis', basketball: 'basket', basketballer: 'basket', hantel: 'fitness', boxhandschuh: 'boxen', laeufer: 'laufen', turnschuh: 'laufen', turnerin: 'sprung', skifahrer: 'ski', reiter: 'reiten', globus: 'staedte', camper: 'camping', zelt: 'camping', anker: 'kueste', segelboot: 'kueste', leuchtturm: 'kueste', kreuzfahrt: 'kueste', werkzeug: 'werkstatt', ballett: 'sprung', dino: 'dinos' };

  /* Farbkombinationen: bg = Hintergrund in der Form, t = große, mittlere, kleine Namen, c = Rahmen, e = kleine Elemente */
  var LOOKS = [
    { id: 'nacht', name: 'Nachtschicht', bg: '#17161b', t: ['#ffcf1a', '#ffffff', '#b9c2ff'], c: '#ffffff', e: '#ffffff' },
    { id: 'papier', name: 'Papier', bg: '#fbf7ec', t: ['#c8321f', '#1b1a1f', '#5d6470'], c: '#1b1a1f', e: '#1b1a1f' },
    { id: 'schiefer', name: 'Schiefer', bg: '#4b5160', t: ['#ffcf1a', '#ffffff', '#d5dcec'], c: '#ffffff', e: '#ffcf1a' },
    { id: 'silber', name: 'Silber', bg: '#c9ccd3', t: ['#1b1a1f', '#b3201a', '#3c4250'], c: '#1b1a1f', e: '#2a3cff' },
    { id: 'meer', name: 'Tiefsee', bg: '#0d2f57', t: ['#ffffff', '#6fd3e8', '#9db7dc'], c: '#ffffff', e: '#6fd3e8' },
    { id: 'zitrone', name: 'Zitrone', bg: '#ffcf1a', t: ['#1b1a1f', '#2a3cff', '#7a4a00'], c: '#1b1a1f', e: '#1b1a1f' },
    { id: 'gold', name: 'Schwarzgold', bg: '#12110f', t: ['#f3d27a', '#ffffff', '#c79c55'], c: '#d9a441', e: '#d9a441' },
    { id: 'kreide', name: 'Tafelkreide', bg: '#23483f', t: ['#ffffff', '#ffd98a', '#a9d3c0'], c: '#ffffff', e: '#ffd98a' },
    { id: 'bordeaux', name: 'Bordeaux', bg: '#6b1726', t: ['#f3e7d3', '#e9b44c', '#eab0b4'], c: '#f3e7d3', e: '#e9b44c' },
    { id: 'beere', name: 'Beere', bg: '#4a1238', t: ['#ffd0e2', '#ff7fae', '#e2a4c8'], c: '#ffd0e2', e: '#ff7fae' },
    { id: 'flieder', name: 'Flieder', bg: '#b9c2ff', t: ['#1b1a1f', '#2a3cff', '#4a3f9a'], c: '#1b1a1f', e: '#2a3cff' },
    { id: 'signal', name: 'Signal', bg: '#d8281c', t: ['#ffffff', '#ffd21f', '#ffd9d0'], c: '#ffffff', e: '#ffd21f' },
    { id: 'apfelsine', name: 'Apfelsine', bg: '#e8641b', t: ['#1b1a1f', '#ffffff', '#5a1d00'], c: '#1b1a1f', e: '#1b1a1f' },
    { id: 'himmel', name: 'Himmel', bg: '#8fd0ee', t: ['#0d2f57', '#a81e14', '#1f5786'], c: '#0d2f57', e: '#0d2f57' },
    { id: 'wald', name: 'Waldweg', bg: '#2d3a24', t: ['#f2c14e', '#f4efe0', '#a8bd8b'], c: '#f4efe0', e: '#f2c14e' },
    { id: 'minze', name: 'Minze', bg: '#d8f0e3', t: ['#17663b', '#1b1a1f', '#3f7466'], c: '#17663b', e: '#17663b' },
    { id: 'rose', name: 'Rosé', bg: '#f6c9d4', t: ['#7a1f2b', '#1b1a1f', '#9c3059'], c: '#7a1f2b', e: '#7a1f2b' },
    { id: 'pastell', name: 'Kinderzimmer', bg: '#fff6e6', t: ['#c94a26', '#2f7f8f', '#7a5fb0'], c: '#2f7f8f', e: '#c94a26' },
    { id: 'kupfer', name: 'Kupfer', bg: '#1f1c1b', t: ['#e59a63', '#f5e2d0', '#b98a6d'], c: '#e59a63', e: '#e59a63' },
    { id: 'schwarz', name: 'Nur Schwarz', bg: '#ffffff', t: ['#111111', '#111111', '#111111'], c: '#111111', e: '#111111' },
    { id: 'weiss', name: 'Nur Weiß', bg: '#111111', t: ['#ffffff', '#ffffff', '#ffffff'], c: '#ffffff', e: '#ffffff' }
  ];

  /* Die sieben fertigen Muster: Silhouettenrand (c), Füllung (bg), Elemente (e) und Schriftfarben (t) gehören zusammen */
  var MUSTER = [
    { id: 'nacht', name: 'Klassik', bg: '#17161b', t: ['#ffcf1a', '#ffffff', '#b9c2ff'], c: '#ffffff', e: '#ffffff' },
    { id: 'popart', name: 'Popart', bg: '#e5006d', t: ['#ffe600', '#ffffff', '#14121a'], c: '#14121a', e: '#3fe0ff' },
    { id: 'antike', name: 'Antike', bg: '#b5502b', t: ['#1d130d', '#f9e8cb', '#ffd9a0'], c: '#1d130d', e: '#1d130d' },
    { id: 'modern', name: 'Modern', bg: '#f1f1ee', t: ['#111111', '#d93a0b', '#5b6068'], c: '#111111', e: '#111111' },
    { id: 'neon', name: 'Neon', bg: '#12082b', t: ['#39ff9c', '#ff6fdf', '#6fd3ff'], c: '#ff4fd8', e: '#39ff9c' },
    { id: 'natur', name: 'Natur', bg: '#23483f', t: ['#ffffff', '#ffd98a', '#a9d3c0'], c: '#ffffff', e: '#ffd98a' },
    { id: 'samt', name: 'Samt', bg: '#5b3a7a', t: ['#ffffff', '#ffcf1a', '#d3d8ff'], c: '#ffffff', e: '#cdb7ff' }
  ];
  /* bunte Palette, die auf dem Grund lesbar ist */
  function lum(h) { var n = parseInt(h.slice(1), 16); return (0.3 * (n >> 16) + 0.59 * (n >> 8 & 255) + 0.11 * (n & 255)) / 255; }
  function palette(bg, look) { var p = (look ? look.t.slice() : []).concat(lum(bg) < 0.5 ? ['#ff7a59', '#6fd3e8', '#ffd21f', '#8fe3a2', '#ff9ecb', '#ffffff', '#b9c2ff'] : ['#c8321f', '#1d5fa8', '#17663b', '#7a3b9a', '#b35a00', '#1b1a1f', '#a3124e']), o = []; p.forEach(function (c) { if (o.indexOf(c) < 0 && Math.abs(lum(c) - lum(bg)) > 0.24) o.push(c); }); return o.slice(0, 7); }


  /* Beispiele für Laufband und Startseite. Das fertige Bild liegt unter img/band.
     out: ohne = durchsichtig, gebürstet oder nur Stoff; farbe = Fläche in base */
  var EX = [
    { id: 'gitarre', title: 'E-Gitarre mit Lieblingsbands', shape: 'gitarre', list: 'bands', look: 'nacht', font: 'anton', product: 'acryl', out: 'ohne', wcm: 60, hcm: 120, room: 'wohnzimmer', variant: 'klar' },
    { id: 'platte', title: 'Schallplatte mit Liedern in der Rille', shape: 'schallplatte', list: 'songs', look: 'nacht', font: 'anton', product: 'tshirt', gcolor: '#f1e8d6', who: 'frau', build: 'mittel', size: 'M', side: 'vorn', variant: 'rille', lab: ['Lieblinge', 'Seite A'] },
    { id: 'loewe', title: 'Löwe mit dem ganzen Rudel', shape: 'loewe-2', list: 'familie', look: 'kupfer', font: 'anton', product: 'poster', frame: 'eiche', base: '#f3e7d3', wcm: 80, hcm: 100, room: 'schlafzimmer', variant: 'mosaik', bunt: true },
    { id: 'plattenspieler', title: 'Plattenspieler für das Musikzimmer', shape: 'plattenspieler', list: 'songs', look: 'nacht', font: 'oswald', bold: true, product: 'metall', out: 'farbe', base: '#f3ead9', wcm: 120, hcm: 95, room: 'musikzimmer', variant: 'rille', lab: ['Lieblinge', 'Seite A'] },
    { id: 'video', title: 'Videokassette mit Lieblingsfilmen', shape: 'video', list: 'filme', look: 'nacht', font: 'bebas', product: 'tshirt', gcolor: '#7a1f2b', who: 'mann', build: 'mittel', size: 'L', side: 'vorn', variant: 'klar' },
    { id: 'buch', title: 'Offenes Buch mit Schriftstellern', shape: 'buchoffen', list: 'autoren', look: 'papier', font: 'abril', upper: false, product: 'poster', frame: 'schwarz', wcm: 120, hcm: 80, room: 'arbeitszimmer', variant: 'klar', base: '#efe9db' },
    { id: 'dino', title: 'Triceratops mit Kindernamen', shape: 'dino-2', list: 'dinos', look: 'kreide', font: 'fredoka', bold: true, product: 'leinwand', base: '#ffe9a8', wcm: 120, hcm: 85, room: 'kinderzimmer', variant: 'mosaik' },
    { id: 'koffer', title: 'Koffer voller Reiseziele', shape: 'koffer', list: 'reise', look: 'zitrone', font: 'righteous', product: 'hoodie', gcolor: '#23483f', who: 'frau', build: 'schmal', size: 'S', side: 'hinten', variant: 'klar' },
    { id: 'herzbaum', title: 'Herzbaum mit der ganzen Familie', shape: 'herz-baum', list: 'familie', look: 'beere', font: 'anton', product: 'leinwand', base: '#f6e3ea', wcm: 100, hcm: 110, room: 'schlafzimmer', variant: 'mosaik' },
    { id: 'rennwagen', title: 'Formel-Rennwagen mit Fahrernamen', shape: 'rennwagen', list: 'fahrer', look: 'nacht', font: 'oswald', bold: true, italic: true, product: 'metall', out: 'ohne', wcm: 180, hcm: 65, room: 'garage', variant: 'klar' },
    { id: 'zuhause', title: 'Schriftzug aus den Namen der Bewohner', shape: 'w-home-sweet-home', list: 'familie', look: 'papier', font: 'oswald', bold: true, product: 'poster', frame: 'weiss', base: '#ffffff', wcm: 120, hcm: 85, room: 'wohnzimmer', variant: 'kontur', bunt: true },
    { id: 'klappe', title: 'Filmklappe auf dem Hoodie', shape: 'klappe', list: 'filme', look: 'weiss', font: 'oswald', bold: true, product: 'hoodie', gcolor: '#1c1c20', who: 'mann', build: 'korpulent', size: 'XXL', side: 'hinten', variant: 'klar' },
    { id: 'hund', title: 'Hund mit allen Spitznamen', shape: 'hund-1', list: 'tiere', look: 'wald', font: 'dela', product: 'tshirt', gcolor: '#7f8f5a', who: 'mann', build: 'schmal', size: 'M', side: 'vorn', variant: 'mosaik', cn: 2 },
    { id: 'globus', title: 'Globus mit allen Standorten', shape: 'globus', list: 'staedte', look: 'meer', font: 'montserrat', bold: true, product: 'acryl', out: 'ohne', wcm: 80, hcm: 110, room: 'buero', variant: 'mosaik' },
    { id: 'fussballer', title: 'Fußballer mit der ganzen Mannschaft', shape: 'fussballer', list: 'team', look: 'nacht', font: 'anton', bold: false, product: 'poster', frame: 'eiche', base: '#ffffff', wcm: 80, hcm: 100, room: 'kinderzimmer', variant: 'kontur' },
    { id: 'hantel', title: 'Hantel für den Kraftraum', shape: 'hantel', list: 'fitness', look: 'zitrone', font: 'anton', italic: true, product: 'metall', out: 'farbe', base: '#1b1a1f', wcm: 160, hcm: 80, room: 'sportzimmer', variant: 'klar' },
    { id: 'camper', title: 'Wohnmobil mit Lieblingsrouten', shape: 'camper', list: 'camping', look: 'zitrone', font: 'righteous', product: 'pulli', gcolor: '#1f2f55', who: 'frau', build: 'korpulent', size: 'XL', side: 'vorn', variant: 'klar' },
    { id: 'werkzeug', title: 'Hammer und Schlüssel für die Werkstatt', shape: 'werkzeug', list: 'werkstatt', look: 'nacht', font: 'alfa', product: 'metall', out: 'ohne', wcm: 100, hcm: 100, room: 'werkstatt', variant: 'mosaik' },
    { id: 'anker', title: 'Anker mit Lieblingsinseln', shape: 'anker', list: 'kueste', look: 'meer', font: 'bebas', product: 'poster', frame: 'weiss', base: '#ffffff', wcm: 70, hcm: 100, room: 'bad', variant: 'mosaik' }
  ];
  root.Ideen = { lists: LISTS, looks: LOOKS, muster: MUSTER, examples: EX, palette: palette, listFor: function (s) { return (s && (SHAPE_LIST[s.id] || SHAPE_LIST[s.g] || CAT_LIST[s.cat])) || 'namen'; } };
})(window);
