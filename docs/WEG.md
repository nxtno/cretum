# Der Weg von Cretum

Von der ersten Testseite bis Version 1.4.1: was wann entstand, was schiefging und was daraus wurde. Jede Version hat im Git-Verlauf einen eigenen Tag.

```
21.12.  0.0.1   Testseite im Browser
        0.0.5   HTML-App rechnet alles
22.12.  0.0.10  Android-App zum Teilen
        0.0.18  letzte HTML-Version
24.12.  0.1.0   Neustart: native BB10-App
        0.20.0  alle Seiten fertig
        1.0.0   Zeitreise, Freude-Score
        1.1.0   Nachricht im Hub
25.12.  1.1.7   bereit für GitHub
        1.2.0   aus Kakeibo wird Cretum
27.12.  1.3.0   Einrichtung beim ersten Start
```

Alle Daten sind aus dem Jahr 2026.

## 1. Die HTML-App (0.0.1 bis 0.0.18)

Am Anfang stand eine Tabelle zum Rechnen. Auf dem Passport war sie mühsam. Die erste Idee war deshalb eine einzelne HTML-Datei, die ohne Internet im Browser läuft, später verpackt als Android-App.

Diese Versionen hatten damals andere Nummern. Sie heißen hier 0.0.x, damit sie nicht mit denen der nativen App verwechselt werden. Bis 0.0.6 entstand alles am 21.12., der Rest am 22.12.

| Version (damals) | Was neu war |
|---|---|
| 0.0.1 (M0) | Test: Was kann der Browser des Passport? |
| 0.0.2 (M2) | Prototyp: Übersicht, Pockets, Buchen |
| 0.0.3 (M3) | echte Rechnung, Einnahmen, Abos |
| 0.0.4 (M4) | Sonntags-Routine, Monatsabschluss |
| 0.0.5 (M5) | Warteliste, Ziele, Wohlstand |
| 0.0.6 (1.4) | Android-App, Sicherung |
| 0.0.7 (2.5) | helles Design, Menü, Filter |
| 0.0.8 (2.10) | automatische Sicherung, Einführung |
| 0.0.9 (2.13) | normale Tastatur, schnelleres Tippen |
| 0.0.10 (3.0) | vier Sprachen, PIN, CSV, Jahresrückblick |
| 0.0.11 (3.1) | Sperre beim Verlassen |
| 0.0.12 (3.2) | Aussehen näher an BB10 |
| 0.0.13 (3.4) | Versuch mit Vollbild, zurückgenommen |
| 0.0.14 (4.0) | Diagramme auf allen Seiten |
| 0.0.15 (4.1) | Abos als senkrechte Zeitleiste |
| 0.0.16 (4.2) | Zeitleiste sauber ausgerichtet |
| 0.0.17 (4.3) | Routine merkt sich den Schritt |
| 0.0.18 (4.4) | Linie grün im Plan, rot darüber |

**Was wir gelernt haben:** Der alte Android-Kern im Passport stellt moderne Seiten falsch dar, viele Regeln brauchten einen Umweg. Außerdem blieb es eine Android-App mit fremder Leiste am Rand. So entstand der Wunsch nach einer echten BlackBerry-App.

## 2. Der Neustart als native App (0.1.0 bis 0.20.0)

Die Oberfläche entstand neu in QML, dazu etwas C++. Die Rechnung der HTML-App zog mit um. Sie steht bis heute in `tools/core.js` und dient den Tests als Vergleich.

| Version | Was neu war |
|---|---|
| 0.1.0 | Test: Läuft eine unsignierte App? |
| 0.2.0, 0.2.1 | Übersicht, Buchen, Buchungsliste |
| 0.3.0 | Pockets mit Ringen, Sonntags-Routine |
| 0.4.0 bis 0.6.0 | ruhigere Farben, Pockets auf einer Seite, Wochen blättern |
| 0.7.0 bis 0.7.3 | Wischen, eine Steuerung für das Datum, Linkshänder |
| 0.8.0 bis 0.8.3 | schwarze Datumsleiste, eigene untere Leiste |
| 0.9.0 | Kategorien direkt beim Buchen |
| 0.10.0 bis 0.10.2 | PIN-Sperre, Abos, eigene Pockets |
| 0.11.0 | Warteliste |
| 0.12.0, 0.12.1 | Ziele, Anteile ergeben immer 100 % |
| 0.13.0 | Wohlstand |
| 0.14.0, 0.14.1 | Jahresrückblick |
| 0.15.0, 0.15.1 | Suche und Filter |
| 0.16.0 | dunkles Design |
| 0.17.0, 0.17.1 | elf Sprachen, Arabisch von rechts nach links |
| 0.18.0, 0.18.1 | Kategorien verwalten, Währung, Vorlagen, CSV |
| 0.19.0, 0.19.1 | Einführung, schnellere Seiten |
| 0.20.0 | Diagramme überall, „Dein Weg“ in sieben Schritten |

## 3. Die fertige App (1.0.0 bis 1.4.1)

| Version | Was neu war |
|---|---|
| 1.0.0 | Zeitreise, Freude-Score, Sicherung auf SD-Karte |
| 1.0.1 | Übersicht rechnet richtig, Formeln aufgeschrieben |
| 1.1.0 | Nachricht im Hub am Sonntag |
| 1.1.1 | alle Rechnungen geprüft, zehn Fehler behoben |
| 1.1.2 | Wecker für den Sonntag wird angenommen |
| 1.1.3 | überall „Schließen“ |
| 1.1.4 | Monatsabschluss als schwarze Leiste |
| 1.1.5 | eigene Reiter für das Wischen |
| 1.1.6 | eigene Pfeile, Jahresrückblick durchwischen |
| 1.1.7 | Unterlagen und Bilder für GitHub |
| 1.2.0 | neuer Name Cretum, neues Symbol |
| 1.2.1 | Symbol: das C aus vier Teilen |
| 1.2.2 | das C steht wieder gerade |
| 1.3.0 | Einrichtung beim ersten Start |
| 1.3.1 | Verlauf im Wohlstand ab dem ersten Monat |
| 1.3.2 | Die Routine öffnet sich direkt im Hub |
| 1.3.3 | Jahre überspringen in der Datumsleiste |
| 1.3.4 | besserer Text zum Namen in der Einführung |
| 1.3.5 | PIN sofort auf der Tastatur tippen |
| 1.4.0 | 15 Währungen und ein eigenes Zeichen |
| 1.4.1 | startet in der Sprache des Geräts, sonst Englisch |

Die Einzelheiten stehen im [Changelog](../CHANGELOG.md).

## 4. Umwege, die sich gelohnt haben

- **100 %, obwohl das Pocket leer war (1.1.1):** Der Ring zählte nur Einzahlungen, die Beträge darunter auch Entnahmen. Danach wurde jede Rechnung ein zweites Mal unabhängig geschrieben. Dabei fielen neun weitere Fehler auf. Diese Gegenrechnung läuft seitdem als Test.
- **Der Wecker, den BB10 ablehnte (1.1.2):** Warum, stand nirgends. Die App probiert jetzt vier Arten von Weckern und nimmt die erste, die das System annimmt.
- **Das Wischen, das hängen blieb (1.1.4 bis 1.1.6):** Am PC lief es, auf dem Passport nicht. Der erste Umbau half nicht. Erst der Vergleich der Seiten zeigte: Es hing dort, wo Reiter oder Knöpfe von BB10 saßen. Seit eigene an ihrer Stelle sind, geht es.
- **Übersicht 2 (kam und ging mit 1.0.0):** Eine zweite Übersicht mit Tagen statt Geld. Sie war zu viel und flog wieder raus.
- **Der Name (1.2.0):** Viele Apps heißen einfach „Kakeibo“. Erste Idee war „Creatum“, das Erschaffene. Kürzer und treffender ist „Cretum“: Es heißt gesiebt und auch gewachsen.
- **Fragen statt erklären (1.3.0):** Der erste Start zeigte nur Text und endete auf einer leeren Übersicht. Jetzt fragt er drei Zahlen ab. Dabei fiel auf: Wer mitten im Monat anfing, sah „Heute frei“ zu hoch, weil die Ausgaben davor fehlten.

## 5. Den Weg selbst ansehen

```sh
git log --oneline --reverse
git tag --sort=creatordate
git show v0.7.0
git checkout v0.0.5
git checkout main
```

Zwei Dinge sind im Verlauf anders als damals: Der Name einer Bank wurde in Texten durch „Bank“ ersetzt, und eine interne Arbeitsnotiz fehlt. Datum und Uhrzeit der Schritte sind die echten.
