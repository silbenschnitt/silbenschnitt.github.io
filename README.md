# Silbenschnitt

Setzt Namen und Begriffe dicht an dicht in eine Silhouette und gibt druckfertige Dateien für Poster, Leinwand, Acrylglas, Metall, T-Shirt, Pullover und Hoodie aus. Alles läuft im Browser, es gibt keinen Server und keine Anmeldung.

## Impressum und Datenschutz

Beide Texte stehen in `index.html`. Bei einem Umzug auf einen anderen Webspace muss der Abschnitt „Aufruf der Seite“ im Datenschutz angepasst werden.

## Auf dem eigenen Rechner testen

Ein Doppelklick auf `index.html` reicht nicht, weil Browser den Generator dann sperren. Im Ordner einen kleinen Webserver starten:

    python3 -m http.server 8000

und `http://localhost:8000` öffnen.

## Aufbau

| Datei | Aufgabe |
| --- | --- |
| `index.html` | Startseite, Studio, Impressum, Datenschutz |
| `css/style.css` | Gestaltung |
| `formen/*.json` | 286 Silhouetten, nach Themen getrennt |
| `js/formen.js` | Verzeichnis der Silhouetten (Name, Thema, Maße) |
| `js/shapes.js` | lädt Silhouetten bei Bedarf |
| `js/ideen.js` | Beispiele, Namenslisten, Farbwelten |
| `js/engine.js` | Generator für Klar, Kontur und Mosaik, läuft im Hintergrund |
| `js/core.js` | verbindet Eingaben und Generator, setzt die Rille für Schallplatten |
| `js/kontur.js` | zeichnet Umrisse aus Pixeln als Kurven nach |
| `js/schriftzug.js` | baut Formen aus eigenem Text |
| `js/motif.js` | Schriften, Konturen, Zeichnen, SVG |
| `js/eigen.js`, `js/freisteller.js`, `ki/` | eigenes Foto freistellen und nachbearbeiten |
| `js/buehne.js` | Vorschau: Zoom, Verschieben, Animationen |
| `js/scene.js` | Räume und Personen im Maßstab, Größentabellen |
| `js/export.js` | PNG in beliebiger Größe mit dpi-Angabe |
| `js/app.js` | Bedienung |
| `sw.js`, `manifest.webmanifest` | Installation als App und Start ohne Netz |

Eine neue Silhouette kommt als Eintrag in die passende Datei unter `formen` und in `js/formen.js`, eine neue Namensliste in `js/ideen.js`.

Nach einer Änderung an `js` oder `css` die Zahl hinter `?v=` in `index.html`, `js/core.js`, `js/shapes.js` und `js/eigen.js` erhöhen, damit Browser nicht alte und neue Dateien mischen.
