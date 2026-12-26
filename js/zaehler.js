/* NameYourFrame – Zählung ohne Personenbezug (GoatCounter).
   Solange CODE leer ist, wird nichts gezählt und nichts gesendet.
   Einschalten: kostenloses Konto auf goatcounter.com anlegen und den eigenen Code eintragen, zum Beispiel 'silbenschnitt' für silbenschnitt.goatcounter.com.
   Gezählt werden nur Seitenaufrufe und was gespeichert wurde (Form, Produkt, Dateiart). Eigene Namen, Fotos und Wörter werden nie gesendet. */
(function (root) {
  'use strict';
  var CODE = '', aus = false, da = false;
  try { aus = sessionStorage.getItem('silbenschnitt-nicht-zaehlen') === '1'; } catch (e) {}
  function will() { return !!CODE && !aus && navigator.doNotTrack !== '1' && root.doNotTrack !== '1' && !navigator.globalPrivacyControl && /^https:$/.test(location.protocol); }
  function sende(p, t, ereignis) { if (!will()) return; try { fetch('https://' + CODE + '.goatcounter.com/count?p=' + encodeURIComponent(p) + '&t=' + encodeURIComponent(t) + (ereignis ? '&e=true' : '') + '&rnd=' + Math.random().toString(36).slice(2, 8), { mode: 'no-cors', credentials: 'omit', referrerPolicy: 'no-referrer', keepalive: true, cache: 'no-store' }).catch(function () {}); } catch (e) {} }
  root.Zaehler = {
    an: !!CODE,
    seite: function () { if (da) return; da = true; sende('/', 'Seite aufgerufen'); },
    gespeichert: function (form, produkt, datei) { [['form', form], ['produkt', produkt], ['datei', datei]].forEach(function (q) { sende('gespeichert-' + q[0] + '-' + q[1], 'Gespeichert: ' + q[1], true); }); },
    nein: function () { aus = true; try { sessionStorage.setItem('silbenschnitt-nicht-zaehlen', '1'); } catch (e) {} }, aus: function () { return aus; }
  };
})(window);
