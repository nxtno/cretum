# Kakeibo nativ (BlackBerry 10)

Native Version der Kakeibo-App: Oberfläche in QML (Cascades), Dateizugriff in C++, Rechenlogik unverändert aus `Kakeibo-Kompass.html`.
Stand 0.2.0: Übersicht, Buchen, Buchungen, Sicherung laden und speichern.

- `assets/main.qml`: Menü und Speichern; je Seite eine Datei (`StartPage`, `BookPage`, `BookingsPage`, `BackupPage`)
- `assets/logic.js`: erzeugt aus der HTML-App und `tools/native.js` (`tools/make_logic.py`), nicht von Hand ändern
- `tools/test_logic.js`: vergleicht die Rechenlogik mit der HTML-App (erfundene Zahlen)
- `src/storage.*`: Lesen und Schreiben im App-Ordner und in `documents/Kakeibo-Kompass`

## Bauen (nur Docker nötig)

    python3 tools/make_logic.py ../passport-app/Kakeibo-Kompass.html assets/logic.js
    node tools/test_logic.js ../passport-app/Kakeibo-Kompass.html assets/logic.js
    docker run --rm -v "$PWD:/src" ghcr.io/xiazy/blackberry10-toolchain:latest bb10-build /src

Ergebnis: `build/de.kakeibo.nativ.bar`, unsigniert, nur für gerootete Geräte.
