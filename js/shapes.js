/* Silbenschnitt – Formen nachladen. Das Verzeichnis (formen.js) ist sofort da, die Umrisse kommen nach Themen. */
(function (root) {
  'use strict';
  var CATS = [['musik', 'Musik'], ['tiere', 'Tiere'], ['familie', 'Familie & Liebe'], ['genuss', 'Essen & Trinken'], ['wort', 'Schriftzüge'], ['film', 'Film & Serien'], ['buch', 'Bücher'], ['reise', 'Reisen & Länder'], ['fahrzeuge', 'Fahrzeuge'], ['sport', 'Sport'], ['natur', 'Natur & Gebäude'], ['hobby', 'Hobby & Beruf']];
  var L = root.FORMEN, by = {}, loaded = {}, groups = {}; L.forEach(function (s) { by[s.id] = s; if (s.g) (groups[s.g] = groups[s.g] || []).push(s); });
  /* alte Kennungen aus gespeicherten Entwürfen */
  var ALT = { hund: 'hund-1', katze: 'katze-1', pferd: 'pferd-1', fisch: 'fisch-1', elefant: 'elefant-1', schmetterling: 'schmetterling-1', eule: 'eule-1', schluessel: 'werkzeug' };
  function get(id) { return by[id] || by[ALT[id]] || null; }
  function file(f) { if (!loaded[f]) loaded[f] = fetch('formen/' + f + '.json?v=16').then(function (r) { if (!r.ok) throw new Error('Formen konnten nicht geladen werden'); return r.json(); }).then(function (d) { for (var id in d) { var s = by[id], q = d[id]; if (!s || s.out) continue; s.out = q.o; s.a = q.a || []; s.b = q.b || ''; s.l = q.l || []; s.z = q.z || []; ['eo', 'disc', 'solo', 'feld', 'block', 'bahn'].forEach(function (k) { if (q[k]) s[k] = q[k]; }); } }).catch(function (e) { delete loaded[f]; throw e; }); return loaded[f]; }
  /* liefert die Form, sobald ihr Umriss da ist */
  function need(id) { var s = get(id); if (!s) return Promise.reject(new Error('Form fehlt')); return s.out ? Promise.resolve(s) : file(s.cat).then(function () { return s; }); }
  function cat(c) { return file(c).then(function () { return L.filter(function (s) { return s.cat === c; }); }); }
  function all() { return Promise.all(CATS.map(function (c) { return file(c[0]); })); }
  /* Kacheln: je Gruppe eine */
  function tiles(l) { var seen = {}; return l.filter(function (s) { if (!s.g) return true; if (seen[s.g]) return false; seen[s.g] = 1; return true; }); }
  root.SHAPES = { cats: CATS, list: L, get: get, need: need, cat: cat, all: all, start: function () { return file('start'); }, tiles: tiles, group: function (s) { return s && s.g ? groups[s.g] : null; }, groups: groups };
})(window);
