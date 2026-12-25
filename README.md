# Silbenschnitt

Setzt Namen und Begriffe dicht an dicht in eine Silhouette und gibt druckfertige Dateien für Poster, Leinwand, Acrylglas, Metall, T-Shirt, Pullover und Hoodie aus. Alles läuft im Browser, es gibt keinen Server und keine Anmeldung.

## Impressum, Datenschutz und Nutzungsbedingungen

Alle drei Texte stehen in `index.html`. Vor dem ersten eigenen Bild fragt der Dialog `#rechte`, ob es verwendet werden darf. Die Bestätigung gilt bis zum Neuladen und wird nicht gespeichert. Bei einem Umzug auf einen anderen Webspace muss der Abschnitt „Aufruf der Seite“ im Datenschutz angepasst werden.

## Auf dem eigenen Rechner testen

Ein Doppelklick auf `index.html` reicht nicht, weil Browser den Generator dann sperren. Im Ordner einen kleinen Webserver starten:

    python3 -m http.server 8000

und `http://localhost:8000` öffnen.

## Aufbau

| Datei | Aufgabe |
| --- | --- |
| `index.html` | Startseite, Studio, Impressum, Datenschutz |
| `css/style.css` | Gestaltung der Seite |
| `css/studio.css` | Gestaltung des Studios: Skala, Kacheln, Farbtafel, Karte zum angetippten Teil |
| `formen/*.json` | 286 Silhouetten, nach Themen getrennt |
| `js/formen.js` | Verzeichnis der Silhouetten (Name, Thema, Maße) |
| `js/shapes.js` | lädt Silhouetten bei Bedarf |
| `js/ideen.js` | Beispiele, Namenslisten, fertige Farbkombinationen |
| `js/farben.js` | findet zu jedem Hintergrund passende Farben für Rahmen, kleine Elemente und Namen |
| `js/engine.js` | Generator für Klar, Kontur und Mosaik, läuft im Hintergrund |
| `js/core.js` | verbindet Eingaben und Generator, setzt Rillen und Rundungen, prüft am Ende jeden Namen |
| `js/kontur.js` | zeichnet Umrisse aus Pixeln als Kurven nach |
| `js/schriftzug.js` | baut Formen aus eigenem Text |
| `js/motif.js` | Schriften, Konturen, Zeichnen, SVG |
| `js/eigen.js`, `js/freisteller.js`, `ki/` | eigenes Foto freistellen und nachbearbeiten |
| `js/buehne.js` | Vorschau: Zoom, Verschieben, Animationen |
| `js/scene.js` | Räume und Personen im Maßstab, Größentabellen |
| `js/export.js` | PNG in beliebiger Größe mit dpi-Angabe |
| `js/app.js` | Bedienung |
| `js/startfilm.js` | Startfilm beim Öffnen, speichert nichts und lässt sich überspringen |
| `video/`, `img/anleitung/` | Film und Bilder der Anleitung (hoch für Handys, quer für Bildschirme) |
| `sw.js`, `manifest.webmanifest` | Installation als App und Start ohne Netz |

## Schritte im Studio

Wand: Produkt, Namen, Kontur, Größe, Anordnung, Szene. Kleidung: nach der Größe kommt der Schritt Person dazu. Die Reihenfolge steht in `ablauf()` in `js/app.js`, die Adresse ist `#studio-` und der Name des Schritts. Ab dem dritten Schritt braucht es mindestens drei Namen.

## Farben

Rahmen, Hintergrund in der Form, kleine Elemente und die drei Namensgrößen sind einzeln wählbar. Wechselt der Hintergrund, passt `anpassen()` in `js/app.js` alles an, was darauf schlecht zu sehen wäre. Selbst gewählte Farben bleiben, solange sie sich abheben.

## Regeln für die Anordnung

- Kein Name liegt über einer Innenlinie, einem Innenteil oder dem Rand. Eine letzte Prüfung in `js/core.js` (`sauber`) verkleinert oder entfernt jeden Namen, der etwas berührt.
- Auf Schallplatte, Plattenspieler und DVD stehen die Namen knapp über der Rille wie auf einer Linie im Schreibheft.
- An Reifen, Ringen, Schwänzen und ähnlichen Rundungen laufen die Namen im Bogen. Diese Bögen stehen als `bahn` in den Formdateien.
- Ohne eigene Namen erscheint lateinischer Platzhaltertext (`latein` in `js/ideen.js`). Er verschwindet beim ersten getippten Buchstaben.

## Neue Formen und Listen

Eine neue Silhouette kommt als Eintrag in die passende Datei unter `formen` und in `js/formen.js`, eine neue Namensliste in `js/ideen.js`.

Nach einer Änderung an `js` oder `css` die Zahl hinter `?v=` in `index.html`, `js/core.js`, `js/shapes.js` und `js/eigen.js` erhöhen, damit Browser nicht alte und neue Dateien mischen.
