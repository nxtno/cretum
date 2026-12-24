# Kakeibo nativ (BlackBerry 10)

Native Version der Kakeibo-App: Oberfläche in QML (Cascades), Dateizugriff in C++, Rechenlogik unverändert aus `Kakeibo-Kompass.html`.
Stand 0.20.0: Übersicht, Pockets, Sonntags-Routine mit Einnahmen und Monatsabschluss, Buchen, Buchungen, Sicherung, Warteliste, Ziele, Wohlstand, Jahresrückblick, Suche und Filter, Abos, eigene Pockets und Kategorien (CategoriesPage, CategoryForm), Netto, Währung und Pocket-Vorlagen (NetPage), Einführung (TourPage, TourStep), Liniendiagramm (LineChart, burnLines), CSV-Export, Einführung (TourPage), Einstellungen (Links-/Rechtshänder, PIN). „Gehe zu Datum“ ist eine schwarze Leiste von rechts (DatePanel.qml), auch per Ziehen vom rechten Rand. Diagramme: Linien zeichnet `donut.paintLines()` (LineChart.qml, Daten aus `plot()` in native.js), Säulen ColumnChart.qml, Anteile ShareBar.qml, Gewinn und Verlust GainList.qml. „Dein Weg“ (WayPage.qml) zeigt sieben Schritte und einen Plan aus `way()`.

- `assets/main.qml`: Menü und Speichern; je Seite eine Datei (`StartPage`, `BookPage`, `BookingsPage`, `BackupPage`)
- Wischen: `SwipeArea.qml` meldet jede Bewegung, `moveTab()` in `main.qml` geht durch die Abschnitte (`parts`) und Seiten, immer im Kreis
- `assets/SidePanel.qml`: schwarze Leiste von rechts, Grundlage für `DatePanel`, `LanguagePanel` und `BookingPanel` (langes Drücken auf eine Buchung)
- `assets/logic.js`: erzeugt aus der HTML-App und `tools/native.js` (`tools/make_logic.py`), nicht von Hand ändern
- `tools/test_logic.js`: vergleicht die Rechenlogik mit der HTML-App (erfundene Zahlen)
- `tools/ui_sim/sim.py`: klickt die QML-Seiten mit Platzhaltern für Cascades durch (braucht PySide6 und den Ordner `usr/lib/qt4/imports/bb` aus dem SDK als Argument)
- `src/storage.*`: Lesen und Schreiben im App-Ordner, in `documents/Kakeibo-Kompass` und im Ordner `backup` der SD-Karte (automatische Sicherung: einmal am Tag und nach der Sonntags-Routine, die neuesten 8 bleiben)
- `assets/Cover.qml`: Kachel, wenn die App minimiert ist (Active Frame)
- `assets/PocketGrid.qml`: Ringe in einer Seitenhälfte, Spalten und Größe folgen der Anzahl der Pockets
- Farben stehen nur in `COLORS` in `tools/native.js` (Grün aus dem BB10-Kalender)
- `src/donut.*`: zeichnet die Pocket-Ringe

## Bauen (nur Docker nötig)

    python3 tools/make_logic.py ../passport-app/Kakeibo-Kompass.html assets/logic.js
    node tools/test_logic.js ../passport-app/Kakeibo-Kompass.html assets/logic.js
    docker run --rm -v "$PWD:/src" ghcr.io/xiazy/blackberry10-toolchain:latest bb10-build /src

Ergebnis: `build/de.kakeibo.nativ.bar`, unsigniert, nur für gerootete Geräte.

## Sprachen

Deutsch, Englisch, Spanisch, Französisch, Italienisch, Polnisch, Russisch, Kiswahili, Chinesisch, Thai und Arabisch (von rechts nach links). Auswahl: Einstellungen, Weltkugel unten rechts (LanguagePanel.qml).
Der deutsche Text ist der Schlüssel, die Übersetzungen stehen in `tools/i18n/*.json`, `make_logic.py` baut sie in `assets/logic.js` ein. In QML `Logic.text("…", device.lang)`, in `native.js` `T('…')` und `N(n, 'eins', 'viele')`.
Tests je Sprache: `node tools/test_languages.js` und `python3 tools/ui_sim/sim.py <SDK-Plugins> fr`.
