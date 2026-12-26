# Silbenschnitt

Setzt Namen und Begriffe dicht an dicht in eine Silhouette und gibt druckfertige Dateien für Poster, Leinwand, Acrylglas, Metall, T-Shirt, Pullover und Hoodie aus. Alles läuft im Browser, es gibt keinen Server und keine Anmeldung.

## Impressum, Datenschutz und Nutzungsbedingungen

Alle Texte stehen in `index.html`, dazu die KI-Hinweise (`#ki`). Vor dem Speichern muss der Haken zu den Nutzungsbedingungen gesetzt sein. Er wird nicht gespeichert. Vor dem ersten eigenen Bild fragt der Dialog `#rechte`, ob es verwendet werden darf. Die Bestätigung gilt bis zum Neuladen und wird nicht gespeichert. Bei einem Umzug auf einen anderen Webspace muss der Abschnitt „Aufruf der Seite“ im Datenschutz angepasst werden.

## Zählung einschalten

`js/zaehler.js` zählt Seitenaufrufe und was am häufigsten gespeichert wird, ohne Cookies und ohne eigene Eingaben zu senden. Solange `CODE` leer ist, passiert nichts. Zum Einschalten ein kostenloses Konto auf goatcounter.com anlegen und den eigenen Code dort eintragen. Der Abschnitt im Datenschutz wechselt dann von selbst. In den Einstellungen von GoatCounter die Erfassung von Land, Browser, System, Bildschirmgröße und Sitzungen ausschalten.

## Schutz der Motive

- `js/schutz.js` legt ein Wasserzeichen über jede Vorschau, jede Szene und jede Miniatur. Die längste Seite des Motivs hat dort höchstens 1300 Pixel (`SCHARF` in `js/app.js`), der Zoom endet bei 400 Prozent.
- Das saubere Motiv entsteht erst beim Speichern.
- `robots.txt`, `.well-known/tdmrep.json` und die Angaben im Kopf von `index.html` enthalten den Vorbehalt gegen Text und Data Mining und KI-Training.
- Einen Bildschirmfoto-Schutz gibt es im Browser nicht. Vollständig schützen lässt sich nur, was erst nach einer Zahlung von einem Server kommt.

## KI-Kennzeichnung

Szenen tragen ein sichtbares KI-Zeichen. Gespeicherte Szenenbilder und die mitgelieferten Bilder enthalten zusätzlich den IPTC-Wert `DigitalSourceType`.

## Auf dem eigenen Rechner testen

Ein Doppelklick auf `index.html` reicht nicht, weil Browser den Generator dann sperren. Im Ordner einen kleinen Webserver starten:

    python3 -m http.server 8000

und `http://localhost:8000` öffnen.

## Aufbau

| Datei | Aufgabe |
| --- | --- |
| `index.html` | Startseite, Studio, Impressum, Datenschutz |
| `css/style.css` | Gestaltung der Seite |
| `css/studio.css` | Gestaltung des Studios: Skala, Spalten, Namensliste, Karte zum angetippten Teil |
| `formen/*.json` | 317 Silhouetten, nach Themen getrennt |
| `js/formen.js` | Verzeichnis der Silhouetten (Name, Thema, Maße) |
| `js/shapes.js` | lädt Silhouetten bei Bedarf |
| `js/ideen.js` | Beispiele, ausgedachte Namenslisten, 60 Farbvorlagen |
| `js/farben.js` | Farbreihe mit zwölf Grautönen und vierzehn Farben, passende Farben zu jeder Füllung |
| `js/grund.js` | Hintergründe: Farbe, Verlauf und zehn Muster |
| `js/engine.js` | Generator für Klar, Kontur und Mosaik, läuft im Hintergrund |
| `js/core.js` | verbindet Eingaben und Generator, setzt Rillen und Rundungen, prüft am Ende jeden Namen |
| `js/kontur.js` | zeichnet Umrisse aus Pixeln als Kurven nach |
| `js/schriftzug.js` | baut Formen aus eigenem Text |
| `js/motif.js` | Schriften, Konturen, Zeichnen, SVG |
| `js/eigen.js`, `js/freisteller.js`, `ki/` | eigenes Foto freistellen und nachbearbeiten |
| `js/buehne.js` | Vorschau: Zoom, Verschieben, Animationen |
| `js/scene.js` | Räume und Personen im Maßstab, Größentabellen |
| `js/schutz.js` | Wasserzeichen, KI-Zeichen, Angaben in Bilddateien |
| `js/zaehler.js` | Zählung ohne Personenbezug, ab Werk aus |
| `js/export.js` | PNG in beliebiger Größe mit dpi-Angabe |
| `js/app.js` | Bedienung |
| `js/startfilm.js` | Startfilm beim Öffnen, speichert nichts und lässt sich überspringen |
| `video/`, `img/anleitung/` | Film und Bilder der Anleitung (hoch für Handys, quer für Bildschirme) |
| `sw.js`, `manifest.webmanifest` | Installation als App und Start ohne Netz |

## Schritte im Studio

Fünf Schritte: Produkt, Namen, Kontur, Anordnung, Druckdatei. Skala und Knöpfe benutzen dieselben Namen. Die Adresse ist `#studio-` und der Name des Schritts, die Reihenfolge steht in `ALLE` in `js/app.js`.

- **Produkt**: Nach der Auswahl verschwinden die anderen Produkte. Links stehen Format und Rand, direkt darunter die Farben, rechts Hintergrund und Bilderrahmen. Bei Kleidung stehen links Stofffarbe, Größe und Farben, rechts Person, Druckbreite und Lage. Ein Tipp auf „1 Produkt“ oder „Anderes Produkt“ zeigt die Auswahl wieder über den Einstellungen.
- **Farben** (in Schritt 1): 60 Vorlagen in vier Gruppen, daneben „Selbst gestalten“. Der Block `#farbteil` wandert zwischen Wandbild und Kleidung. Wer eine Farbe ändert, sieht das Motiv groß.
- **Namen**: Zehn Felder mit grauen Vorschlägen. Schriftart, Schriftgröße und Schriftfarbe gelten nur für die eigene Zeile. Ein angehängtes Feld übernimmt sie vom Feld davor. „Schrift für alle“ lässt einzeln gewählte Schriften stehen.
- **Kontur**: erst das Thema, dann das Motiv, dann die Ansicht. Oder ein eigenes Foto oder Wort.
- **Anordnung**: Klar, Kontur, Mosaik, bei runden Platten auch Rille. Dazu die Schreibrichtung: horizontal, vertikal oder beides.
- **Druckdatei**: Speichern geht ab drei eigenen Namen und mit gesetztem Haken.

Ab 1100 Pixeln Breite stehen Arbeitsbereich, Namen und Vorschau nebeneinander. Darunter ist die Vorschau eingeklappt: Die gelbe Leiste zeigt ein kleines Bild und öffnet sie. Szenen und Kleidergrößen erscheinen dort zu zweit, mit Pfeilen zum Blättern. Die Namen stehen nur in Schritt 2, und die Knöpfe Zurück und Weiter bleiben auch über der Tastatur sichtbar.

Die Formate stehen als `FORMATE` in `js/app.js`, getrennt nach Poster, Leinwand sowie Acrylglas und Metall. Ein Format wird hoch eingetragen, quer entsteht durch Tauschen.

## Farben und Hintergründe

`MUSTER` in `js/ideen.js` enthält die 60 Vorlagen: Klassiker, Epochen, Kunst und Musik. Eine Vorlage setzt Farben, Randlinien, Schatten und, solange niemand selbst eine Schrift gewählt hat, die Schriftart. Unter „Selbst gestalten“ ist alles einzeln wählbar, auch Transparent. Wechselt die Füllung, passt `anpassen()` in `js/app.js` alles an, was darauf schlecht zu sehen wäre. Selbst gewählte Farben bleiben, solange sie sich abheben.

`js/grund.js` zeichnet Farbe, Verlauf und zehn Muster hinter dem Motiv in jeder Größe neu, auch für die Druckdatei.

## Regeln für die Anordnung

- **Klar** setzt jeden Namen gerade und so groß wie möglich (`packStraight`). **Kontur** führt die Namen in Bändern innen am Umriss entlang (`ringe`) und füllt die Mitte mit Zeilen, die sich der Form anpassen. **Mosaik** setzt nur die Lieblinge groß und füllt den Rest mit bündigen Kacheln aus vielen kleinen Namen (`kacheln`). Zum Schluss wächst jeder gerade Name, bis er anstößt (`wachse`).
- Bei der Schreibrichtung „vertikal“ wird die Form gedreht gesetzt und danach zurückgedreht.
- Kein Name liegt über einer Innenlinie, einem Innenteil oder dem Rand. Eine letzte Prüfung in `js/core.js` (`sauber`) verkleinert oder entfernt jeden Namen, der etwas berührt.
- Auf Schallplatte, Plattenspieler und DVD stehen die Namen knapp über der Rille wie auf einer Linie im Schreibheft.
- An Reifen, Ringen, Schwänzen und ähnlichen Rundungen laufen die Namen im Bogen. Diese Bögen stehen als `bahn` in den Formdateien.
- In Armen, Beinen, Schwänzen und Ästen folgen die Namen dem Verlauf (`glieder` und `baender` in `js/engine.js`). Wie sich die Namen verteilen, rechnet `verteile` aus. Wenig verzerrte, gut lesbare Namen gewinnen.
- Kein Name berührt einen anderen. Auch das prüft `sauber`.
- Ohne eigene Namen füllen die grauen Vorschläge die Form. Sie verschwinden beim ersten getippten Buchstaben.

## Neue Formen und Listen

Eine neue Silhouette kommt als Eintrag in die passende Datei unter `formen` und in `js/formen.js`, eine neue Namensliste in `js/ideen.js`.

Nach einer Änderung an `js` oder `css` die Zahl hinter `?v=` in `index.html`, `js/core.js`, `js/shapes.js` und `js/eigen.js` erhöhen, damit Browser nicht alte und neue Dateien mischen.
