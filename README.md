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
| `js/shapes.js` | 69 Silhouetten (eigene Zeichnungen) |
| `js/ideen.js` | Beispiele, Namenslisten, Farbwelten |
| `js/engine.js` | Generator für die drei Varianten, läuft im Hintergrund |
| `js/motif.js` | Schriften, Zeichnen, SVG, Umriss aus Bild |
| `js/scene.js` | Räume und Personen im Maßstab, Größentabellen |
| `js/export.js` | PNG in beliebiger Größe mit dpi-Angabe |
| `js/app.js` | Bedienung |
| `sw.js`, `manifest.webmanifest` | Installation als App und Start ohne Netz |

Eine neue Silhouette kommt als weitere Zeile `add(...)` in `js/shapes.js`, eine neue Namensliste in `js/ideen.js`.
