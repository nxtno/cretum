# So rechnet Kakeibo

Stand: Version 1.0.1. Alle Zahlen sind erfunden. `tools/test_overview.js` rechnet diese Formeln ein zweites Mal nach.

## 1. Plan des Monats

```
Basis           = gebuchtes Gehalt des Monats, sonst Netto aus dem Plan
Plan je Pocket  = Basis x Anteil % + Extras x Extra-Anteil %   (auf ganze Euro gerundet)
```

Extras sind alle Einnahmen außer „Gehalt“, zum Beispiel ein Bonus.

## 2. Übersicht

```
Alltag-Rest     = Plan Alltag - Alltag-Buchungen des Monats

Konto verfügbar = Kontostand
                + Einnahmen seit dem Kontostand
                - Buchungen und Einzahlungen seit dem Kontostand
                + Netto, falls diesen Monat noch kein Gehalt gebucht ist
                - offene Fixkosten
                - offene Spar-Pockets

Spielraum       = der kleinere Wert von Alltag-Rest und Konto verfügbar
                  (ohne Kontostand: Alltag-Rest)

Tagesbudget     = (Spielraum + heute ausgegeben) / Tage bis Monatsende, heute zählt mit
                  (mindestens 0)
Heute frei      = Tagesbudget - heute ausgegeben
Diese Woche     = Tagesbudget x Tage bis Sonntag, höchstens bis Monatsende
                - heute ausgegeben
```

- **Offene Fixkosten:** Plan minus schon gebuchte Fixkosten. Sind die Abos, die in diesem Monat noch kommen, höher, zählen sie.
- **Offene Spar-Pockets:** was in Notgroschen, Jahreskosten, Reisen und Investieren diesen Monat noch fehlt. Entnahmen (Minus-Buchungen) ändern das nicht.
- **Seit dem Kontostand:** alles mit späterem Datum. Am selben Tag zählt nur, was nach dem Eintragen gebucht wurde.
- **Entnahmen** aus Spar-Pockets und Anlagen erhöhen „Konto verfügbar“ nicht. Trag danach einfach den neuen Kontostand ein.

### Beispiel

Netto 1.000 €, 13. Januar, Kontostand vom 10. Januar: 500 €. Gehalt und 400 € Miete sind gebucht, dazu 40 € Lebensmittel. Heute wurde noch nichts ausgegeben.

```
Plan Alltag       1.000 x 22 %              =  220 €
Alltag-Rest       220 - 40                  =  180 €
Offene Fixkosten  500 - 400                 =  100 €
Offenes Sparen    100 + 50 + 70 + 60        =  280 €
Konto verfügbar   500 - 100 - 280           =  120 €
Spielraum         der kleinere von 180, 120 =  120 €
Tagesbudget       120 / 19 Tage             = 6,32 €
Heute frei        6,32 - 0                  = 6,32 €
Diese Woche       6,32 x 5 Tage (Mi bis So) =   32 €
```

Wird am 12. Januar Strom für 100 € bezahlt, bleibt „Konto verfügbar“ bei 120 €: Der Kontostand sinkt um 100 €, die offenen Fixkosten auch. Bis Version 1.0.0 stieg der Wert fälschlich auf 220 €.

## 3. Ampel

```
ROT    Fixkosten oder Alltag liegen über dem Plan
GELB   Alltag ist mehr als 10 Prozentpunkte weiter als der Monat, oder „Heute frei“ ist unter 0
GRÜN   sonst
```

Der grüne Streifen im Kopf zeigt den Monatsverlauf: Tag / Tage im Monat.

## 4. Wochen

```
Wochensumme    = alle Alltag-Buchungen von Montag bis Sonntag
Plan je Tag    = Plan Alltag des Monats / Tage in diesem Monat
Plan je Woche  = Summe der 7 Tage, jeder Tag mit seinem eigenen Monat
Säule rot      = Wochensumme größer als Plan je Woche
```

Fixkosten und Sparen zählen nicht mit. Die Kacheln zeigen gerundete Beträge, die Summe darüber rechnet mit Cent. Die alten Pocket-Anteile speichert die App nicht, frühere Wochen nutzen die heutigen Anteile.

```
Wochenbudget in der Sonntags-Routine = Spielraum / angefangene Wochen bis Monatsende
```

## 5. Liniendiagramm

```
Linie        = Plan Alltag - Alltag-Ausgaben bis zu diesem Tag
gestrichelt  = Plan Alltag x (1 - Tag / Tage im Monat)
```

Grün heißt: Es ist mindestens so viel übrig wie geplant.
