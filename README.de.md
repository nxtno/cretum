<img src="docs/banner.png" width="100%" alt="Cretum, a modern Kakeibo: BB10 native app">

# Cretum

Cretum ist ein Haushaltsbuch für **BlackBerry 10**, ganz ohne Internet, nach **[Kakeibo](https://en.wikipedia.org/wiki/Kakeibo)**, der japanischen Art, Buch zu führen: aufschreiben, was du ausgibst, einmal pro Woche zurückschauen und bewusst entscheiden, wohin dein Geld geht.

Der Name ist Latein: *crētum* heißt „gesiebt“ und auch „gewachsen“. Die Römer schrieben U als V.

Es ist eine echte native App (Cascades, QML und etwas C++), gemacht für den BlackBerry Passport.

**[Im Browser ausprobieren](https://nxtno.github.io/cretum/)**, ganz ohne BlackBerry. [English version](README.md), dort sind auch Bilder von weiteren Seiten.

<p align="center"><img src="docs/demo/sunday-de.gif" width="600" alt="Die App auf einem BlackBerry Passport: Menü, Pockets, dann die Sonntags-Routine Schritt für Schritt. Ein oranger Punkt zeigt jedes Tippen."></p>

Das Menü, die Pockets und die ganze Sonntags-Routine. Der orange Punkt zeigt, wo der Finger tippt. Aufgenommen am PC mit den echten Seiten der App und erfundenen Zahlen, der Passport ist gezeichnet. Auf dem Gerät sehen Schriften und Systemknöpfe etwas anders aus.

> **Getestet auf:** BlackBerry Passport, BlackBerry 10.3, gerootet. Die Sonntags-Nachricht im Hub kommt auch bei geschlossener App, und ein Tippen darauf öffnet die Sonntags-Routine. Seit 1.3.2 öffnet sie sich als Karte direkt im Hub; das ist bisher nur am PC getestet. Rückmeldungen von anderen Geräten sind sehr willkommen.

## Was die App kann

- **Übersicht:** was heute, diese Woche und diesen Monat noch frei ist, mit einer Ampel. Wähle einen früheren Tag und die ganze Seite reist zu diesem Abend zurück.
- **Pockets:** Dein Netto wird auf Pockets verteilt, zum Beispiel Fixkosten, Notgroschen, Reisen, Investieren und Alltag. Die Anteile ergeben immer 100 %. Eigene Pockets sind möglich.
- **Sonntags-Routine:** etwa zehn Minuten pro Woche: Buchungen prüfen, Kontostand eintragen, die vier Kakeibo-Fragen beantworten und sagen, was sein Geld wert war. Auf Wunsch erinnert dich eine Nachricht im BlackBerry Hub, zu deiner Uhrzeit.
- **Freude-Score:** Der Jahresrückblick zeigt, wo dein Geld Freude gebracht hat und wo nicht.
- **Warteliste:** Größere Wünsche warten ein paar Tage als Haftnotizen. Was du doch nicht kaufst, füllt einen Balken.
- **Wohlstand und Ziele:** Nettovermögen, Anlagen, Schulden, Reisen, der Notgroschen und ein Diagramm auf dem Weg zur finanziellen Freiheit.
- **Abos**, Suche und Filter, eigene Kategorien, CSV-Export.
- **BlackBerry-Gefühl:** Wischen auf dem Display oder auf der Tastatur, Kachel, dunkles Design, Linkshänder-Modus, PIN auf Wunsch.
- **Elf Sprachen:** Deutsch, Englisch, Spanisch, Französisch, Italienisch, Polnisch, Russisch, Kiswahili, Chinesisch, Thai und Arabisch (von rechts nach links).

## Website

[website/](website/README.md) zeigt die echten Seiten der App im Browser, auf einem gezeichneten Passport und mit erfundenen Zahlen. So kann man Cretum auch ohne BlackBerry ausprobieren. Die fertige Seite liegt im Zweig `gh-pages`.

## Datenschutz

Kein Konto, kein Server, kein Tracking, keine Werbung. Die App verlangt keine Berechtigung für das Internet. Deine Daten bleiben auf dem Gerät und auf deiner SD-Karte.

Die PIN schützt nur vor neugierigen Blicken. Daten und Sicherungen sind **nicht verschlüsselt**.

## Installieren

**Gerät:** BlackBerry Passport mit BlackBerry 10.3 (Display 1440 x 1440). Andere Geräte und Displaygrößen sind nicht getestet.

**Das Paket ist nicht signiert.** BlackBerry hat seine Dienste für BlackBerry 10 am [4. Januar 2022](https://www.blackberry.com/us/en/support/devices/end-of-life) beendet, [auch der Dienst zum Signieren ist weg](https://pocketjs.dev/blog/blackberry-classic/). Ein normales Gerät lehnt die Datei ab. Du brauchst eines davon:

- **Ein gerootetes Gerät.** So wurde diese App getestet. Hintergrund: [bb10.root.sx](https://bb10.root.sx/). Rooten geschieht auf eigene Gefahr.
- **Ein Gerät im Entwicklungsmodus** und dazu Werkzeuge, die unsignierte Dateien annehmen. Normalerweise verlangt dieser Modus auch ein Debug-Token, und die Server von BlackBerry stellen keine mehr aus. Diesen Weg haben wir nicht ausprobiert.

Auf einem gerooteten Gerät:

1. `cretum-1.4.1.bar` laden und mit `SHA256SUMS` vergleichen: `sha256sum -c SHA256SUMS --ignore-missing`
2. Auf das Gerät kopieren, nach `/accounts/1000/shared/downloads/` (per USB, WLAN-Freigabe oder SSH).
3. Eine Root-Shell auf dem Gerät öffnen, zum Beispiel per SSH, und die Datei mit dem Installationsskript für unsignierte `.bar`-Dateien installieren, das zu deinem Root gehört. So ein Skript ist nicht Teil dieses Projekts.

**Update von einer älteren Version:** Speichere zuerst eine Sicherung (Einstellungen, Sicherung) und installiere über die alte App. Lösche die alte App nicht, sonst sind ihre Daten weg. Bis 1.1.7 hieß die App Kakeibo. Die Paket-ID ist weiterhin `de.kakeibo.nativ`, die Daten sollen also bleiben.

## Erste Schritte

Beim ersten Start führt dich die App durch eine kurze Einrichtung:

1. Die App startet in der Sprache deines Geräts, sonst auf Englisch. Auf der ersten Seite kannst du eine andere wählen oder eine Sicherung laden.
2. Trage dein monatliches Netto ein und was jeden Monat sicher weggeht, zum Beispiel die Miete. Daraus macht die App einen Plan für deine Pockets, jeden Anteil kannst du ändern.
3. Schätze, was du diesen Monat schon ausgegeben hast. Am Ende siehst du, was heute frei ist, und kannst auf Wunsch eine PIN einrichten.
4. Weitere Ausgaben buchst du mit dem grünen **+**. Am Sonntag öffnest du **☰ Sonntag** und startest die Routine.

Jede Seite lässt sich überspringen. Wiederholen kannst du die Einrichtung unter **☰ Einstellungen**, Einführung. Deine Buchungen bleiben.

Die Sprache änderst du unter **☰ Einstellungen** mit der Weltkugel unten rechts.

## Sichern und wiederherstellen

- Bei der ersten Änderung am Tag und nach der Sonntags-Routine sichert die App von selbst, in den Ordner `backup` auf der **SD-Karte**. Ohne Karte landet die Sicherung in `documents/Kakeibo-Kompass` auf dem Gerät. Die neuesten acht bleiben.
- Von Hand: **☰ Einstellungen, Sicherung, Jetzt sichern**. Die Datei liegt dann in `documents/Kakeibo-Kompass`.
- Wiederherstellen: auf derselben Seite eine Sicherung aus der Liste antippen oder eine andere Datei wählen. Das ersetzt die Daten in der App.
- Kopiere ab und zu eine Sicherung auf deinen Computer. Geräte in diesem Alter können ausfallen.

## Selbst bauen, testen, mitmachen

Der Aufbau des Codes steht in [ARCHITEKTUR.md](docs/ARCHITEKTUR.md), die Rechnung in [FORMELN.md](docs/FORMELN.md), der Weg von der ersten Testseite bis heute in [WEG.md](docs/WEG.md). Die Befehle stehen in der [englischen Fassung](README.md#build-it-yourself). Kurz: Docker genügt.

```sh
docker run --rm -v "$PWD:/src" ghcr.io/xiazy/blackberry10-toolchain:latest bb10-build /src
python3 tools/finish_bar.py build/de.kakeibo.nativ.bar   # ergänzt, was der alte Packer weglässt
```

## Grenzen

- Getestet nur auf einem BlackBerry Passport, siehe oben.
- Gestaltet nur für das quadratische Display mit 1440 x 1440.
- **Die Übersetzungen sind maschinell erstellt** und nicht von Muttersprachlern geprüft. Korrekturen sind sehr willkommen, am besten in `tools/i18n/<sprache>.json`.
- Eine Währung für die ganze App (15 zur Auswahl oder ein eigenes Zeichen), keine Umrechnung, keine Verbindung zu einer Bank.
- Die Diagramme und „Dein Weg“ sind einfache Rechnungen ohne Steuern und Inflation. **Das ist keine Finanzberatung.**

## Lizenz

MIT, siehe [LICENSE](LICENSE). Die Symbole wurden für dieses Projekt gezeichnet, die App enthält keine fremden Schriften oder Bibliotheken. Die Website bringt die Schriften Inter und IBM Plex Sans mit, beide unter der SIL Open Font License (`website/src/fonts/`).

Cretum ist ein privates Hobbyprojekt. Es steht in keiner Verbindung zu BlackBerry oder einer Bank. Alle Namen und Marken gehören ihren Inhabern.
