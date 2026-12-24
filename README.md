# Kakeibo nativ (BlackBerry 10)

Native Version der Kakeibo-App: Oberfläche in QML (Cascades), Dateizugriff in C++, Rechenlogik unverändert aus `Kakeibo-Kompass.html`.
Stand 0.1.0: Technik-Test, noch nicht auf dem Gerät gelaufen.

- `assets/main.qml`: Testseite, `assets/ResultRow.qml`: eine Testzeile
- `assets/logic.js`: erzeugt aus der HTML-App (`tools/make_logic.py`), nicht von Hand ändern
- `assets/reference.js`: erfundene Testdaten und Sollwerte (`tools/make_reference.js`, bricht ab, wenn die Logik abweicht)
- `src/storage.*`: Lesen und Schreiben im App-Ordner und in `documents/Kakeibo-Kompass`

## Bauen (nur Docker nötig)

    python3 tools/make_logic.py ../passport-app/Kakeibo-Kompass.html assets/logic.js
    node tools/make_reference.js ../passport-app/Kakeibo-Kompass.html assets/logic.js assets/reference.js
    docker run --rm -v "$PWD:/src" ghcr.io/xiazy/blackberry10-toolchain:latest bb10-build /src

Ergebnis: `build/de.kakeibo.nativ.bar`, unsigniert, nur für gerootete Geräte.
