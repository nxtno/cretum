# So rechnet Cretum

Stand: Version 1.3.5. Alle Zahlen sind erfunden. `tools/test_overview.js` rechnet diese Formeln ein zweites Mal nach.

## 1. Plan des Monats

```
Basis  = gebuchtes Gehalt des Monats,
         sonst Netto aus dem Plan
Plan   = Basis x Anteil %
       + Extras x Extra-Anteil %
         (je Pocket, auf ganze Euro)
```

Extras sind alle Einnahmen außer „Gehalt“, zum Beispiel ein Bonus.

## 2. Übersicht

```
Alltag-Rest
  = Plan Alltag
  - Alltag-Buchungen des Monats

Konto verfügbar
  = Kontostand
  + Einnahmen seit dem Kontostand
  - Buchungen und Einzahlungen seitdem
  + Netto, falls Gehalt noch fehlt
  - offene Fixkosten
  - offene Spar-Pockets

Spielraum
  = kleinerer Wert von Alltag-Rest
    und Konto verfügbar
```

```
Tagesbudget (mindestens 0)
  = (Spielraum + heute ausgegeben)
  / Tage bis Monatsende, mit heute

Heute frei
  = Tagesbudget - heute ausgegeben

Diese Woche noch
  = Tagesbudget x Tage bis Sonntag
  - heute ausgegeben
```

- **Kein Kontostand eingetragen:** Der Spielraum ist dann der Alltag-Rest.
- **Tage bis Sonntag:** heute zählt mit, höchstens bis zum Monatsende.
- **Offene Fixkosten:** Plan minus schon gebuchte Fixkosten. Sind die Abos, die in diesem Monat noch kommen, höher, zählen sie.
- **Offene Spar-Pockets:** was in Notgroschen, Jahreskosten, Reisen und Investieren diesen Monat noch fehlt. Entnahmen (Minus-Buchungen) ändern das nicht.
- **Seit dem Kontostand:** alles mit späterem Datum. Am selben Tag zählt nur, was nach dem Eintragen gebucht wurde.
- **Entnahmen** aus Spar-Pockets und Anlagen erhöhen „Konto verfügbar“ nicht. Trag danach einfach den neuen Kontostand ein.

### Beispiel

Netto 1.000 €, 13. Januar, Kontostand vom 10. Januar: 500 €. Gehalt und 400 € Miete sind gebucht, dazu 40 € Lebensmittel. Heute wurde noch nichts ausgegeben.

```
Plan Alltag       1.000 x 22 %  =  220 €
Alltag-Rest       220 - 40      =  180 €
Offene Fixkosten  500 - 400     =  100 €
Offenes Sparen    100+50+70+60  =  280 €
Konto verfügbar   500-100-280   =  120 €
Spielraum         das kleinere  =  120 €
Tagesbudget       120 / 19 Tage = 6,32 €
Heute frei        6,32 - 0      = 6,32 €
Diese Woche       6,32 x 5 Tage =   32 €
```

Die 5 Tage sind Mittwoch bis Sonntag.

Wird am 12. Januar Strom für 100 € bezahlt, bleibt „Konto verfügbar“ bei 120 €: Der Kontostand sinkt um 100 €, die offenen Fixkosten auch. Bis Version 1.0.0 stieg der Wert fälschlich auf 220 €.

## 3. Ampel

```
ROT   Fixkosten oder Alltag über Plan
GELB  Alltag mehr als 10 Prozentpunkte
      weiter als der Monat, oder
      „Heute frei“ ist unter 0
GRÜN  sonst
```

Der grüne Streifen im Kopf zeigt den Monatsverlauf: Tag / Tage im Monat.

## 4. Wochen

```
Wochensumme
  = Alltag-Buchungen Montag bis Sonntag

Plan je Tag
  = Plan Alltag des Monats
  / Tage in diesem Monat

Plan je Woche
  = Summe der 7 Tage, jeder Tag
    mit seinem eigenen Monat

Säule rot, wenn
  Wochensumme größer als Plan je Woche
```

Fixkosten und Sparen zählen nicht mit. Die Kacheln zeigen gerundete Beträge, die Summe darüber rechnet mit Cent. Die alten Pocket-Anteile speichert die App nicht, frühere Wochen nutzen die heutigen Anteile.

```
Wochenbudget in der Sonntags-Routine
  = Spielraum
  / angefangene Wochen bis Monatsende
```

## 5. Liniendiagramm

```
Linie
  = Plan Alltag
  - Alltag-Ausgaben bis zu diesem Tag

gestrichelt
  = Plan Alltag
  x (1 - Tag / Tage im Monat)
```

Grün heißt: Es ist mindestens so viel übrig wie geplant.

## 6. Pockets

```
Prozent im Ring
  = (eingezahlt - entnommen) / Plan
```

- Ring, Prozent und Beträge zeigen immer dasselbe. Beispiel: 86 € eingezahlt, 83 € entnommen, Plan 86 €. Der Ring zeigt 3 %, darunter steht „83 € entnommen“.
- Der Plan für diesen Monat gilt trotzdem als erfüllt. Die App verlangt das Geld nicht ein zweites Mal.
- 100 % steht nur da, wenn der Plan genau erreicht ist.
- Ausgaben in Fixkosten oder Alltag ohne eigenen Anteil sind rot.

## 7. Jahr, Ziele, Wohlstand

```
Ausgaben im Jahr
  = Fixkosten + Alltag
  + Einzahlungen in Jahreskosten,
    Reisen und eigene Pockets

Sparrate im Schnitt
  = Einzahlungen der letzten 3 Monate
  / Monate mit Einnahmen oder Einzahlungen
  / Netto

Notgroschen, noch ... Monate
  = fehlender Betrag
  / (Netto x Anteil Notgroschen)
```

- Eine Entnahme gilt als Zahlung. Das Geld zählte schon beim Zurücklegen als Ausgabe und zählt deshalb kein zweites Mal.
- Ein Bonus zählt nicht zum Tempo des Notgroschens, er kommt nicht jeden Monat.
- Ein Abo vom 31. wird in kürzeren Monaten am letzten Tag fällig.

## 8. Einrichtung beim ersten Start

```
Fixkosten %  = Summe / Netto, aufgerundet
Rest         = 100 - Fixkosten %

Fixkosten bis 65 %
  Notgroschen, Reisen, Investieren und
  Jahreskosten behalten ihr Verhältnis
Fixkosten über 65 %
  Notgroschen  = Rest / 5
  Jahreskosten = Rest / 10
  Reisen, Investieren = 0
Alltag       = was bis 100 % übrig ist

Schon ausgegeben (Vorschlag)
  = Alltag x vergangene Tage
  / Tage im Monat
```

Der Betrag wird als eine Ausgabe „Vor dem Start“ gebucht.

`tools/test_pages.js` rechnet die Formeln aus Abschnitt 6 und 7 ein zweites Mal nach.
