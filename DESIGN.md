# Finanz-Radar: Design

Jede Ansicht folgt dieser Datei. Werte stehen in `styles.css` (`:root`), hier steht das Warum.

## Recherche: zehn Vorbilder aus der Nische

Aufgenommen am 19.12.2026, Bilder in `docs/vorbilder/`.

| Seite | Warum sie funktioniert | Was wir übernehmen |
|---|---|---|
| [Copilot Money](docs/vorbilder/copilot.jpg) | **Layout:** eine Zahl zuerst, dann Details. **Schrift:** Matter, ruhig. **Farben:** Tinte auf fast Weiß, ein Blau. **Abstände:** sehr großzügig um die Hauptzahl. | Eine Hauptzahl je Ansicht |
| [Monarch](docs/vorbilder/monarch.jpg) | **Layout:** flache Karten ohne Schatten. **Schrift:** Serife für Titel, Oracle für Text. **Farben:** warmes Creme, Orange nur für die Hauptaktion. **Abstände:** weite Außenränder, enge Gruppen. | Warmer Grund, Orange sparsam |
| [YNAB](docs/vorbilder/ynab.jpg) | **Layout:** große Zahl plus ein Satz Erklärung. **Schrift:** Figtree, kräftige Titel. **Farben:** Navy auf Creme, grüne Aktion. **Abstände:** klare Blöcke. | Eigene Stimme statt Fachjargon |
| [Parqet](docs/vorbilder/parqet.jpg) | **Layout:** Halbring mit Vermögen in der Mitte, beschriftete Seitenleiste. **Schrift:** Inter. **Farben:** Neutral plus Petrol. **Abstände:** dichtes, gleichmäßiges Raster. | Tacho bleibt, Seitenleiste mit Text |
| [getquin](docs/vorbilder/getquin.jpg) | **Layout:** sehr wenig pro Schirm. **Schrift:** Unica77. **Farben:** Schwarz und Weiß, eine weiße Aktion. **Abstände:** viel Leerraum. | Dunkelmodus über Kontrast, nicht über Effekte |
| [Finanzguru](docs/vorbilder/finanzguru.jpg) | **Layout:** Zeilen mit Name links, Betrag rechts. **Schrift:** Sofia Pro. **Farben:** flache hellgraue Flächen, Indigo. **Abstände:** hohe, gut treffbare Zeilen. | Listenzeilen als Grundbaustein |
| [Kubera](docs/vorbilder/kubera.jpg) | **Layout:** Vermögen, Anlagen, Schulden oben, Positionen darunter. **Schrift:** Libre Franklin, Lora. **Farben:** Zahlen in Tinte, nur Veränderungen farbig. **Abstände:** Bilanzblatt mit Linien statt Karten. | Farbe nur für Bedeutung |
| [ProjectionLab](docs/vorbilder/projectionlab.jpg) | **Layout:** Ergebnis dominiert, Eingaben daneben. **Schrift:** Roboto. **Farben:** Diagramm trägt die Farbe. **Abstände:** kompakte Wertelisten. | Prognose: Ergebnis vor Eingaben |
| [Scalable Capital](docs/vorbilder/scalable.jpg) | **Layout:** ein Gedanke pro Abschnitt. **Schrift:** Teka, schmal und sehr groß. **Farben:** Fast-Schwarz, eine Aktion. **Abstände:** große Pausen. | Big Shoulders nur groß |
| [Actual Budget](docs/vorbilder/actual.jpg) | **Layout:** dichte Tabelle, beschriftete Seitenleiste. **Schrift:** Inter Variable. **Farben:** gedämpfte Köpfe, ruhige Zeilen. **Abstände:** eng, aber an Linien ausgerichtet. | Tabellen mit Ziffern gleicher Breite |

## Haltung

Ein Instrument, kein Werbeprospekt. Warmes Papier, dunkle Tinte, eine orange Nadel. Der Strichtacho ist das Erkennungszeichen.

## Regeln

1. **Eine Aufgabe je Ansicht.** Oben das Ergebnis oder die Hauptaktion, darunter das Nachschlagen, ganz unten die Einstellungen.
2. **Orange heißt: hier handeln oder hier bist du.** Hauptknopf, aktive Navigation, Tachonadel, Fokus. Nie für Beträge.
3. **Geldfarben:** normale Beträge in Tinte. Grün nur für Einnahmen und Plus, Rot nur für Minus und Fehler. Immer mit Vorzeichen oder Wort.
4. **Flächen:** eine Ebene. Kein Kasten im Kasten, kein Verlauf, kein Glas, kein Schatten außer bei Dingen, die wirklich schweben (Plus-Knopf, Dialog, Meldung).
5. **Schrift:** Onest für alles. Big Shoulders nur ab 28 px für Ansichtstitel und Hauptzahl. Keine gesperrten Großbuchstaben-Etiketten.
6. **Symbole:** eigener SVG-Satz (`ICONS` in `app.js`), 24er Raster, Strich 1,75. Keine Emojis, keine Unicode-Zeichen als Symbol.
7. **Text:** Knöpfe nennen ihre Handlung („Buchung speichern“). Fehler nennen Problem und Lösung direkt am Feld. Erklärungen stecken hinter „So wird gerechnet“.
8. **Löschen** geht sofort und lässt sich per „Rückgängig“ zurücknehmen. Ersetzen ganzer Datenstände fragt vorher.

## Maße

| | |
|---|---|
| Abstände | 4, 8, 12, 16, 24, 32, 48 |
| Schrift | 13 (Nebeninfo), 15 (Zeilen), 16 (Eingaben, Text), 18 (Abschnitt), 28 (Titel), 44–64 (Hauptzahl) |
| Rundung | 16 Fläche, 12 Eingabe, rund für Knöpfe |
| Ziele | mindestens 44 × 44 px |
| Bewegung | 150–220 ms, entfällt bei „Bewegung reduzieren“ |
| Breiten | bis 899 px Leiste unten, ab 900 px Seitenleiste mit Text |
