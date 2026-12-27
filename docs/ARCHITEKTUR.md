# Architektur von Cretum

Stand: Version 1.4.0. So ist der Code aufgebaut, für alle, die mitlesen oder etwas ändern wollen.

## 1. Das Wichtigste zuerst

Cretum ist eine native App für BlackBerry 10. Sie besteht aus drei Schichten:

```
+----------------------------------------+
| OBERFLÄCHE   assets/*.qml              |
| Seiten, Diagramme, Wischen             |
+-------------------+--------------------+
                    | fragt, zeigt an
+-------------------v--------------------+
| RECHNUNG     assets/logic.js           |
| Zustand, Formeln, Regeln, Texte        |
+----------------------------------------+
+----------------------------------------+
| GERÄT        src/*.cpp                 |
| Dateien, Einstellungen, Zeichnen       |
+----------------------------------------+
```

- **Die Oberfläche rechnet nicht.** Sie holt fertige Texte, Farben und Anteile aus der Rechnung.
- **Die Rechnung kennt keine Seiten und keine Dateien.** Darum lässt sie sich am PC ohne BlackBerry testen.
- **C++ macht nur, was QML nicht kann:** Dateien schreiben, Einstellungen merken, Ringe und Linien zeichnen.
- **Kein Netz:** Es gibt keinen Server und keine Berechtigung für das Internet.

## 2. Ordner

| Pfad | Inhalt |
|---|---|
| `assets/` | Seiten (QML), Bilder, erzeugte `logic.js` |
| `src/` | C++-Teil, auch das Sonntags-Programm |
| `tools/native.js` | Logik dieser App, auch alle Farben |
| `tools/core.js` | Grundrechnung der früheren HTML-App |
| `tools/i18n/` | zehn Übersetzungen |
| `tools/ui_sim/` | Simulator für die Seiten |
| `docs/` | Formeln, Release Notes, Bilder |
| `bar-descriptor.xml` | Name, Version, Rechte |

## 3. Start der App

```
main.cpp
  | legt an: storage, device,
  |          donut, reminder
  v
main.qml      Menü mit 10 Seiten
  | start()
  v
storage.load  liest kakeibo.json
  v
Logic.loadState
  | füllt Lücken alter Dateien
  v
PIN gesetzt?  ja: LockScreen
  | nein
  v
Übersicht
```

Ist die App noch leer, öffnet `main.qml` davor die Einrichtung (`SetupPage.qml`). Welche Seite dran ist, merkt sich `state.setup`. Wird sie aus den Einstellungen wiederholt, speichert sie erst nach dem letzten Schritt.

Ist die Datei beschädigt, wird sie als `kakeibo-defekt.json` aufgehoben und nie überschrieben. Lädt das QML nicht, zeigt `main.cpp` den Fehler an, statt sich zu schließen.

## 4. Was beim Buchen passiert

```
BookPage.qml      Betrag, Kategorie
     v
Logic.saveBooking prüft und ändert
     |            den Zustand
     v
main.qml store()
     +--> kakeibo.json speichern
     +--> 1. Änderung des Tages:
     |    Sicherung auf SD-Karte
     v
main.qml refresh()
     v
Logic.overviewOf  rechnet neu
     v
StartPage.qml     zeigt das Ergebnis
```

- **Alle Änderungen gehen diesen Weg:** erst die Logik, dann `store()`, dann `refresh()`.
- **Klappt das Speichern nicht,** nimmt `store()` die Änderung zurück. So entsteht beim zweiten Versuch keine doppelte Buchung.
- **Nur die sichtbare Seite** wird sofort neu gefüllt. Die anderen gelten als veraltet (`stale`) und folgen beim Öffnen. Das spart Zeit auf dem Gerät.

## 5. Die Oberfläche

`main.qml` ist die Schaltzentrale: Menü, Fenster, Speichern, Sperren und Wischen. Jede Seite hat ihre eigene Datei.

| Art | Dateien (Beispiele) |
|---|---|
| Hauptseiten | `StartPage`, `PocketsPage`, `WealthPage` |
| Eingabefenster | `BookPage`, `AboPage`, `TripPage` |
| Schwarze Leisten | `SidePanel` als Grundlage, darauf `DatePanel`, `LanguagePanel`, `CurrencyPanel`, `BookingPanel` |
| Diagramme | `DonutTile`, `LineChart`, `ColumnChart`, `ShareBar` |
| Bausteine | `ValueRow`, `RowList`, `SectionTitle`, `TextLabel` |
| Minimierte App | `Cover` |

Seiten reden nicht direkt miteinander. Sie senden Signale wie `edit` oder `changed`, und `main.qml` öffnet das passende Fenster.

**Wischen:** `SwipeArea` erkennt Gesten auf Display und Tastatur. `moveTab()` in `main.qml` geht erst durch die Reiter einer Seite, dann zur nächsten Seite, ohne Ende. Die `SwipeArea` liegt immer außen und der Scrollbereich innen, sonst nimmt er der Seite das Wischen auf der Tastatur weg. Seiten mit Reitern nutzen die eigene `SegmentBar`, weil das Wischen auf dem Passport mit dem `SegmentedControl` von BB10 hängen blieb. `test_swipes.js` prüft das.

## 6. Die Rechnung

`assets/logic.js` wird erzeugt und nie von Hand geändert:

```
tools/core.js     Grundrechnung
tools/native.js   alles Neue
tools/i18n/*.json Übersetzungen
        |
        v
tools/make_logic.py
        |
        v
assets/logic.js
```

Die wichtigsten Teile von `native.js`:

| Aufgabe | Funktionen |
|---|---|
| Laden, Speichern | `loadState`, `stateJson` |
| Übersicht | `overviewOf`, `weekView` |
| Buchen | `saveBooking`, `afterText` |
| Pockets | `pockets`, `savePocket`, `transfer` |
| Sonntag | `sunday`, `stepWeek`, `rate` |
| Wohlstand | `wealthFacts`, `freedom`, `way` |
| Zeitreise | `stateOf`, `asOf` |

- **Speicherfunktionen** geben eine leere Zeichenkette zurück, wenn alles stimmt, sonst den Fehlertext für die Seite.
- **Zeitreise:** `asOf(tag, …)` rechnet mit dem Stand eines früheren Tages. Die echten Daten bleiben dabei unverändert.
- **Zwischenspeicher:** `hold()` und `release()` sorgen dafür, dass `calc()` beim Auffrischen nur einmal rechnet.
- **Sprachen:** Der deutsche Text ist der Schlüssel. Fehlt eine Übersetzung, erscheint er auf Deutsch.

Die Formeln stehen in [FORMELN.md](FORMELN.md).

## 7. Die Daten

Der ganze Zustand ist eine JSON-Datei. Die wichtigsten Felder:

```
income       Netto aus dem Plan
shares       Anteil je Pocket in %
bookings     Buchungen
incomes      Einnahmen
balance      letzter Kontostand
abos         Abos
wishes       Warteliste
trips        Reisen
debts        Schulden
assets       Anlagen
deposits     Einzahlungen
weeks        erledigte Sonntage
months       abgeschlossene Monate
cfg          Einstellungen, PIN-Prüfwert
```

Ein Datum ist eine Zahl: `20270113` ist der 13. Januar 2027. So lassen sich Tage einfach vergleichen und sortieren.

| Ort | Inhalt |
|---|---|
| Datenordner der App | `kakeibo.json` |
| SD-Karte, `backup` | automatische Sicherung, die neuesten 8 |
| `documents/Kakeibo-Kompass` | Sicherung von Hand, und automatisch, wenn keine Karte steckt |
| Einstellungen des Geräts | Sprache, Design, Linkshänder, Sperrzeit, Erinnerung |

Die Dateien sind **nicht verschlüsselt**. Die PIN schützt nur vor neugierigen Blicken.

## 8. Der C++-Teil

| Klasse | Aufgabe |
|---|---|
| `Storage` | liest und schreibt Dateien |
| `Device` | Sprache, Design, Linkshänder |
| `Donut` | zeichnet Ringe und Linien |
| `Reminder` | stellt den Sonntags-Wecker |
| `Sunday` | eigenes kleines Programm, schickt die Nachricht |

`Storage` schreibt erst in eine Hilfsdatei und benennt sie dann um. Bricht das Schreiben ab, bleibt die alte Datei ganz. Die automatische Sicherung läuft im Hintergrund, weil SD-Karten langsam sein können.

## 9. Die Nachricht am Sonntag

Eine geschlossene App kann nichts senden. Darum liegt im Paket ein zweites, kleines Programm ohne Fenster:

```
Einstellungen     ein/aus, Uhrzeit
     v
reminder.cpp      stellt den Wecker
                  (Arten: timer.cpp)
     v
BlackBerry 10     wartet bis Sonntag
     v
sunday.cpp        wird gestartet
     | ist die Routine schon fertig?
     +--> ja:   endet still
     +--> nein: Nachricht in den Hub
     v
Tipp darauf       öffnet die Routine als
                  Karte (Card.qml)
```

- **Karte:** Der Tipp startet nicht die App, sondern das Ziel `de.kakeibo.nativ.card`. BlackBerry 10 legt es als Karte über den Hub, im eigenen Prozess und ohne Kachel. `main.cpp` erkennt das am Startmodus und lädt `Card.qml` statt `main.qml`: nur die Routine, mit PIN-Abfrage, Buchen und Einnahmen. Nach „Fertig“ und der Sicherung schließt sich die Karte.
- **Zwei Prozesse, eine Datei:** Die Karte liest die Datei vor jedem Speichern noch einmal. Hat die App inzwischen gespeichert, gelten deren Daten, und der letzte Schritt ist zu wiederholen. Die App lädt neu, sobald sie wieder nach vorn kommt (`sync()`).

- **Texte:** `sunday.cpp` kennt keine Übersetzungen. Die App legt Titel und Text in der gewählten Sprache in den Einstellungen ab.
- **Wecker:** BlackBerry 10 nimmt nicht jede Art von Wecker an. `timer.cpp` kennt vier: jede Woche, jeden Tag mit fester Stunde, jeden Tag ab einem Start, einmal am nächsten Sonntag. Die App nimmt die erste, die das System annimmt. Lehnt es alle ab, steht das in den Einstellungen, mit den Antworten in Klammern, zum Beispiel `2-2-2-5` (Bedeutung: `InvokeReplyError` im SDK).
- **Akku:** Das Programm läuft nur wenige Sekunden pro Woche, bei einem täglichen Wecker pro Tag. An anderen Tagen als Sonntag schickt es nichts.
- **Uhrzeit:** Es gilt die Ortszeit des Geräts, auch auf Reisen.
- **Paket:** Der Packer im Docker-Image ist älter als BlackBerry 10 und lässt das zweite Programm im Manifest weg. `tools/finish_bar.py` trägt es nach.

## 10. Tests

```
test_logic.js      Rechnung und Regeln
test_overview.js   Übersicht und Wochen,
                   ein zweites Mal gerechnet
test_pages.js      ebenso alle anderen Seiten
test_swipes.js     kein Scrollbereich blockiert
                   das Wischen
test_languages.js  alle Texte, Sprachen
ui_sim/sim.py      bedient alle Seiten
                   am PC
```

Der Simulator findet Fehler in den Abläufen, aber nicht alles, was auf dem Gerät anders ist. Schriften, Tempo und Gesten müssen dort getestet werden.

## 11. Etwas ändern

1. Logik in `tools/native.js` ändern, Seiten in `assets/`.
2. Neue Texte in alle Dateien von `tools/i18n/` eintragen.
3. `python3 tools/make_logic.py` ausführen.
4. Die Tests laufen lassen.
5. Mit Docker bauen und `tools/finish_bar.py` ausführen, siehe [README](../README.md#build-it-yourself).

**Nie ändern:** die Paket-ID `de.kakeibo.nativ` und den Autor in `bar-descriptor.xml`. Sie stammen aus der Zeit, als die App noch Kakeibo hieß. Sonst hält BlackBerry 10 die App für eine andere, und die Daten sind nicht mehr da.
