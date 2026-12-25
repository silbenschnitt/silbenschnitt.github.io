/* Silbenschnitt – Beispiele. Band-, Film-, Lied- und Fahrernamen sind ausgedacht, Übereinstimmungen wären Zufall.
   Autorinnen und Autoren sind lange verstorben, Orte sind echt. */
(function (root) {
  'use strict';
  function w(a, b, c) { var o = []; [a, b, c].forEach(function (s, i) { s.split(',').forEach(function (t) { t = t.trim(); if (t) o.push({ t: t, p: i + 1 }); }); }); return o; }
  var LISTS = {
    bands: { name: 'Bands (ausgedacht)', words: w('Kaputte Kometen, Velvet Toaster, Moppelwolf', 'Die Dachbodenkinder, Rusty Teacups, Radio Rübezahl, Captain Kohlrabi, Neon Dackel', 'Echo im Eimer, Basalt Betty, Lauwarm 84, Staubzuckerbande, Glasvogel Sieben, The Soft Crumbs, Wurzelwerk Wild, Hollow Pumpkins, Papierwolf Pauli, Kellerlichtorgel, Tin Tiger Tea, Nachtfähre Nord') },
    filme: { name: 'Filme (ausgedacht)', words: w('Mitternacht in Kapstadt, Der Leuchtturm am Gleis, Staub über Sektor Neun', 'Operation Nebelkrähe, Sieben Sommer im Stau, Das Haus ohne Montag, Codename Kohlmeise', 'Rückwärts nach Riga, Kalter Kaffee in Kairo, Neon Diner 3000, Zone Zwölfeinhalb, Fährmann Fritz, Zwei Koffer zu viel, Tiefdruck über Tirol, Der dritte Regenschirm, Rotlicht im Radio, Uhrmacher von Oslo, Ostkurve Nord, Die Kartenleserin von Kiel') },
    autoren: { name: 'Schriftsteller', words: w('Johann Wolfgang von Goethe, Franz Kafka, Jane Austen', 'William Shakespeare, Theodor Fontane, Edgar Allan Poe, Jules Verne, Oscar Wilde', 'Schiller, Droste-Hülshoff, Rilke, Dickens, Tolstoi, Dostojewski, Heine, Mary Shelley, Storm, Balzac, Mark Twain, Lessing, Emily Brontë, Novalis, Kleist, Flaubert') },
    drummer: { name: 'Schlagzeug-Begriffe', words: w('Groove, Backbeat, Snare', 'Double Bass, Paradiddle, Hi-Hat, Shuffle', 'Rimshot, Fill, Crash, Ride, Tom-Tom, Half Time, Ghost Note, Sticks, Offbeat, Flam, Swing, Takt, Solo, Wirbel, Becken, Blast Beat') },
    reise: { name: 'Reiseziele', words: w('Lissabon, Neuseeland, Island', 'Westerwald, Kapstadt, Kyoto, Lofoten, Patagonien', 'Rom, Bali, Azoren, Oslo, Kreta, Hanoi, Dublin, Tirol, Porto, Sansibar, Quebec, Andalusien, Sylt, Havanna, Korsika, Nepal, Bergen, Wien') },
    fahrer: { name: 'Rennfahrer (ausgedacht)', words: w('Kurven-Karla, Turbo-Toni, Jack Vollgas', 'Milo Slalom, Rosa Ratterfeld, Boxenstopp-Bert', 'Vera Vorsprung, Benno Bremse, Rita Regenreifen, Otto Oktan, Lotte Linkskurve, Gina Gaspedal, Willi Windschatten, Siggi Spoiler, Dora Drift, Paule Poleposition') },
    team: { name: 'Mannschaft', words: w('Anstoß, Lina, Emil', 'Matteo, Ella, Noah, Frida, Ben', 'Abseits, Eckball, Elfmeter, Doppelpass, Mia, Paul, Hattrick, Jonas, Tor, Kapitän, Ida, Leon, Pokal, Grätsche, Oskar, Kurvenjubel') },
    staedte: { name: 'Städte', words: w('Berlin, Tokio, New York', 'London, Singapur, São Paulo, Nairobi, Sydney', 'Köln, Paris, Mumbai, Toronto, Madrid, Seoul, Hamburg, Kairo, Mailand, Lima, Wien, Dubai, Zürich, Chicago, Prag, Bogotá, Helsinki') },
    familie: { name: 'Familie', words: w('Mama, Papa, Oma Hilde', 'Emma, Theo, Opa Karl, Zuhause', 'Clara, Ben, Tante Ute, Onkel Jo, Liebe, Lachen, Luis, Mathilda, Anton, Geborgen, Miteinander, Paula, Henry, Frieda, Bello') },
    songs: { name: 'Lieblingslieder (ausgedacht)', words: w('Sommer auf Kassette, Low Moon Motel, Gegenlicht im August', 'Tanz im Regenmantel, Blue Motel Breakfast, Kurz vor halb vier, Paper Planes to Passau', 'Zuckerwattewetter, Slow Radio Rodeo, Nachtbus Nummer 9, Honigstatik, Fernweh im Fahrstuhl, Ebbe im Eisfach, Korallenrock, Samtpfotentango, Drift nach Dienstag, Kirmes im Kopf, Golden Hour Garage') },
    tennis: { name: 'Tennis', words: w('Matchball, Aufschlag, Ass', 'Vorhand, Rückhand, Volley, Tiebreak', 'Slice, Topspin, Lob, Stopp, Einstand, Satz, Schmetterball, Grundlinie, Rasen, Sandplatz, Netzroller, Doppel, Return, Vorteil') },
    werkstatt: { name: 'Werkstatt', words: w('Papas Werkstatt, Schrauben, Hämmern', 'Feilen, Bohren, Schleifen, Passt', 'Hobel, Zange, Dübel, Säge, Leim, Winkel, Mutter, Zollstock, Feierabend, Akku leer, Löten, Raspel, Gewinde, Öl, Bolzen') },
    kueste: { name: 'Küste', words: w('Sylt, Amrum, Rügen', 'Norderney, Warnemünde, Fehmarn, Hiddensee', 'Föhr, Juist, Borkum, Husum, Langeoog, Usedom, Büsum, Kiel, Ebbe, Flut, Moin, Greetsiel, Poel, Dangast, Kampen') },
    basket: { name: 'Basketball', words: w('Freiwurf, Korbleger, Dunk', 'Fastbreak, Rebound, Dreier, Crossover', 'Assist, Block, Dribbling, Pass, Zone, Center, Steal, Pivot, Sprungball, Hook, Buzzer, Freiplatz, Alley-Oop, Overtime') },
    dinos: { name: 'Dinosaurier', words: w('Triceratops, Stegosaurus, Mathis', 'Brachiosaurus, Velociraptor, Diplodocus, Ankylosaurus', 'Iguanodon, Allosaurus, Spinosaurus, Raptor, Urzeit, Ei, Kreide, Jura, Trias, Pteranodon, Baryonyx, Plateosaurus, Fossil, Krallen') },
    camping: { name: 'Camping', words: w('Gardasee, Bretagne, Freiheit', 'Vogesen, Nordkap, Kroatien, Algarve', 'Mosel, Kaffee, Toskana, Stellplatz, Sonne, Jütland, Provence, Eifel, Sterne, Elba, Sauerland, Cornwall, Grillen, Roadtrip, Luftmatratze') },
    fitness: { name: 'Training', words: w('Kniebeuge, Kreuzheben, Bankdrücken', 'Klimmzug, Rudern, Ausfallschritt, Dips', 'Plank, Burpees, Curls, Sprint, Satz, Pause, Beintag, Trizeps, Kettlebell, Rücken, Core, Mobility, Schulter, Crunch') },
    tiere: { name: 'Haustiere', words: w('Bruno, Luna, Balu', 'Frieda, Sammy, Kalle, Nala', 'Leckerli, Gassi, Rocky, Bella, Körbchen, Wau, Emma, Paulchen, Lotte, Stöckchen, Pfote, Max, Treu, Kuscheln, Oskar') }
  };
  var CAT_LIST = { musik: 'bands', film: 'filme', buch: 'autoren', reise: 'reise', sport: 'team', familie: 'familie', tiere: 'tiere', hobby: 'werkstatt', eigene: 'familie', text: 'familie' };
  var SHAPE_LIST = { schlagzeug: 'drummer', rennwagen: 'fahrer', helm: 'fahrer', tennis: 'tennis', basketball: 'basket', hantel: 'fitness', boxhandschuh: 'fitness', globus: 'staedte', dino: 'dinos', camper: 'camping', zelt: 'camping', anker: 'kueste', segelboot: 'kueste', schallplatte: 'songs', kassette: 'songs', note: 'songs', mikrofon: 'songs', kopfhoerer: 'songs', schluessel: 'werkstatt', video: 'filme' };

  /* Farbwelten: Hintergrund, Stufe 1, 2, 3, Kontur */
  var LOOKS = [
    { id: 'nacht', name: 'Nachtschicht', bg: '#17161b', t: ['#ffcf1a', '#ffffff', '#b9c2ff'], c: '#ffffff' },
    { id: 'papier', name: 'Papier', bg: '#fbf7ec', t: ['#c8321f', '#1b1a1f', '#5d6470'], c: '#1b1a1f' },
    { id: 'kreide', name: 'Tafelkreide', bg: '#23483f', t: ['#ffffff', '#ffd98a', '#a9d3c0'], c: '#ffffff' },
    { id: 'signal', name: 'Signal', bg: '#d8281c', t: ['#ffffff', '#ffd21f', '#ffc2b5'], c: '#ffffff' },
    { id: 'meer', name: 'Tiefsee', bg: '#0d2f57', t: ['#ffffff', '#6fd3e8', '#9db7dc'], c: '#ffffff' },
    { id: 'zitrone', name: 'Zitrone', bg: '#ffcf1a', t: ['#1b1a1f', '#2a3cff', '#7a4a00'], c: '#1b1a1f' },
    { id: 'beere', name: 'Beere', bg: '#4a1238', t: ['#ffd0e2', '#ff7fae', '#e2a4c8'], c: '#ffd0e2' },
    { id: 'wald', name: 'Waldweg', bg: '#2d3a24', t: ['#f2c14e', '#f4efe0', '#a8bd8b'], c: '#f4efe0' },
    { id: 'pastell', name: 'Kinderzimmer', bg: '#fff6e6', t: ['#e2603b', '#2f7f8f', '#8a72b8'], c: '#2f7f8f' },
    { id: 'schwarz', name: 'Nur Schwarz', bg: '#ffffff', t: ['#111111', '#111111', '#111111'], c: '#111111' },
    { id: 'weiss', name: 'Nur Weiß', bg: '#111111', t: ['#ffffff', '#ffffff', '#ffffff'], c: '#ffffff' },
    { id: 'kupfer', name: 'Kupfer', bg: '#1f1c1b', t: ['#e59a63', '#f5e2d0', '#b98a6d'], c: '#e59a63' }
  ];

  /* Beispiele für Laufband und Startseite. file = fertiges Bild unter img/band */
  var EX = [
    { id: 'gitarre', title: 'E-Gitarre mit Lieblingsbands', shape: 'gitarre', list: 'bands', look: 'nacht', font: 'anton', product: 'acryl', clear: true, wcm: 40, hcm: 80, room: 'wohnzimmer', variant: 'klar' },
    { id: 'video', title: 'Videokassette mit Lieblingsfilmen', shape: 'video', list: 'filme', look: 'nacht', font: 'bebas', product: 'tshirt', gcolor: '#7a1f2b', who: 'mann', build: 'mittel', size: 'L', side: 'vorn', variant: 'klar' },
    { id: 'buch', title: 'Offenes Buch mit Schriftstellern', shape: 'buchoffen', list: 'autoren', look: 'papier', font: 'abril', upper: false, product: 'poster', frame: 'schwarz', wcm: 70, hcm: 50, room: 'arbeitszimmer', variant: 'klar', base: '#efe9db' },
    { id: 'schlagzeug', title: 'Schlagzeug für den Proberaum', shape: 'schlagzeug', list: 'drummer', look: 'signal', font: 'archivo', product: 'metall', brushed: false, base: '#f3ead9', wcm: 80, hcm: 65, room: 'musikzimmer', variant: 'mosaik' },
    { id: 'rucksack', title: 'Rucksack voller Reiseziele', shape: 'rucksack', list: 'reise', look: 'zitrone', font: 'righteous', product: 'hoodie', gcolor: '#23483f', who: 'frau', build: 'schmal', size: 'S', side: 'hinten', variant: 'klar' },
    { id: 'rennwagen', title: 'Formel-Rennwagen mit Fahrernamen', shape: 'rennwagen', list: 'fahrer', look: 'signal', font: 'oswald', bold: true, italic: true, product: 'metall', brushed: true, wcm: 120, hcm: 45, room: 'garage', variant: 'kontur' },
    { id: 'fussballer', title: 'Fußballer mit der ganzen Mannschaft', shape: 'fussballer', list: 'team', look: 'pastell', font: 'fredoka', bold: true, product: 'poster', frame: 'eiche', base: '#ffffff', wcm: 50, hcm: 70, room: 'kinderzimmer', variant: 'mosaik' },
    { id: 'klappe', title: 'Filmklappe auf dem Hoodie', shape: 'klappe', list: 'filme', look: 'weiss', font: 'oswald', bold: true, product: 'hoodie', gcolor: '#1c1c20', who: 'mann', build: 'korpulent', size: 'XXL', side: 'hinten', variant: 'klar' },
    { id: 'globus', title: 'Globus mit allen Standorten', shape: 'globus', list: 'staedte', look: 'meer', font: 'montserrat', bold: true, product: 'acryl', clear: true, wcm: 60, hcm: 80, room: 'buero', variant: 'kontur' },
    { id: 'herz', title: 'Herz mit der ganzen Familie', shape: 'herz', list: 'familie', look: 'beere', font: 'lobster', upper: false, product: 'leinwand', base: '#f6e3ea', wcm: 80, hcm: 60, room: 'schlafzimmer', variant: 'klar' },
    { id: 'platte', title: 'Schallplatte mit Lieblingsliedern', shape: 'schallplatte', list: 'songs', look: 'kupfer', font: 'dela', product: 'tshirt', gcolor: '#f4f1ea', who: 'frau', build: 'mittel', size: 'M', side: 'vorn', variant: 'kontur' },
    { id: 'hantel', title: 'Hantel für den Kraftraum', shape: 'hantel', list: 'fitness', look: 'zitrone', font: 'anton', italic: true, product: 'metall', brushed: false, base: '#1b1a1f', wcm: 120, hcm: 50, room: 'sportzimmer', variant: 'klar' },
    { id: 'schluessel', title: 'Schraubenschlüssel für die Werkstatt', shape: 'schluessel', list: 'werkstatt', look: 'signal', font: 'alfa', product: 'metall', brushed: true, wcm: 100, hcm: 35, rot: 90, room: 'werkstatt', variant: 'klar' },
    { id: 'basketball', title: 'Basketball auf dem Pullover', shape: 'basketball', list: 'basket', look: 'papier', font: 'bangers', product: 'pulli', gcolor: '#e2701e', who: 'mann', build: 'schmal', size: 'M', side: 'vorn', variant: 'kontur' },
    { id: 'anker', title: 'Anker mit Lieblingsinseln', shape: 'anker', list: 'kueste', look: 'meer', font: 'bebas', product: 'poster', frame: 'weiss', base: '#ffffff', wcm: 50, hcm: 70, room: 'bad', variant: 'klar' },
    { id: 'dino', title: 'Dino mit Kindernamen', shape: 'dino', list: 'dinos', look: 'kreide', font: 'fredoka', bold: true, product: 'leinwand', base: '#ffe9a8', wcm: 80, hcm: 60, room: 'kinderzimmer', variant: 'mosaik' },
    { id: 'camper', title: 'Campingbus mit Lieblingsrouten', shape: 'camper', list: 'camping', look: 'zitrone', font: 'righteous', product: 'pulli', gcolor: '#2b3a67', who: 'frau', build: 'korpulent', size: 'XL', side: 'vorn', variant: 'klar' }
  ];
  root.Ideen = { lists: LISTS, looks: LOOKS, examples: EX, listFor: function (s) { return SHAPE_LIST[s.id] || CAT_LIST[s.cat] || 'familie'; } };
})(window);
