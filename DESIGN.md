# DESIGN.md – Kakeibo-Kompass (BlackBerry Passport)

Single source for how the app looks and behaves. Every screen follows these rules.
Based on the open-design skills web-design-guidelines, minimalist-ui, platform-design and design-md,
adapted to BB OS 10.3 and the results of test M0 (21.12.2026).

## 1. Device
- BlackBerry Passport, BB OS 10.3 browser (WebKit, 2014), square screen 1440×1440.
- Code: plain HTML, CSS, JavaScript ES5. No frameworks, no web fonts, no CSS grid. Flexbox with -webkit- prefix.
- Storage: localStorage (main), IndexedDB tested OK. Backup as JSON file via USB.
- Digits only on the on-screen number row, which needs a focused input field.
  The physical key B is caught without a field. Decimal key on the number row is a point.

## 2. Colours (dark, warm)
| Token        | Value    | Use |
| ---          | ---      | --- |
| bg           | #1A1918  | page background |
| surface      | #24221F  | cards, action bar |
| line         | #3A3733  | 1 px borders and dividers, no shadows |
| text         | #ECE8E1  | main text |
| muted        | #9A958C  | secondary text, labels |
| green        | #7FB77E  | GRÜN, done, under budget |
| yellow       | #E0B45A  | GELB, focus ring, warning |
| red          | #E07A6F  | ROT, over budget |

Colour only carries meaning. Every status colour also shows a word (GRÜN, GELB, ROT, fertig, offen).
Contrast at least 4.5:1.

## 3. Type
- System font (BB10 "Slate Pro"), sans-serif fallback.
- Sizes: hero number 44 px, title 20 px, body 17 px, label 14 px, small 12 px.
- Numbers use tabular figures and are right aligned in lists.
- Amounts are shown German style: 12,50. Input accepts 12.50 and 12,50.
- The start screen shows euros (the owner's wish 21.12.): today free, week left, Alltag rest, plus a month progress bar (day X of Y).

## 4. Spacing and shapes
- Base unit 6 px. Padding 12 px, gaps 6 / 12 / 18 px.
- Border radius 4 px. Borders 1 px line colour. No gradients, no shadows, no emojis.
- Touch targets at least 44 px high.

## 5. Layout
- Top: status (traffic light, "Heute frei", "Woche noch").
- Middle: content of the screen.
- Bottom: action bar with at most 3–4 buttons; more goes into "Mehr".
- Back: "<" button top left, swipe right on the screen, or arrow-left key. Swipes on the keyboard trackpad are taken by the browser for scrolling (to be checked).

## 6. Interaction
- Booking: amount field, then tap a category tile (3 per row). Your chips first, "Alle Kategorien zeigen" for the rest.
- Pillars (Notwendig, Wunsch, Kultur, Unerwartet) are assigned internally via the category and are NOT shown when booking (owner 21.12.).
- Keys: B = book (focus amount), P = Pockets, S = Sonntag, M = Mehr. Handled keys call preventDefault on keydown, keypress and keyup (S opened the browser search bar).
- Every booking can be edited or deleted (tap it in a list). Any day can be opened from the week calendar to add bookings later or mark "nichts ausgegeben".
- Category is always picked from tiles, never free text. Date: one text field that always shows the chosen date (TT.MM.JJJJ), < > buttons for one day back/forward, plus heute/gestern. No <select> (did not fill the field on the Passport, 21.12.).
- Quick chips: up to 12, chosen by the user under Mehr.
- Every change (booking, delete, reset, settings) shows an undo note for 6 seconds.
- Empty states always say what to do next.
- Focus ring 2 px yellow on every interactive element.

## 7. Copy
- German, short, active, second person ("Tippe den Betrag").
- Labels say the action: "Speichern", "Rückgängig", not "OK".

## Sonntag (M4)
- Routine = wizard with 5 steps (Belege, Einnahmen, Kontostand, Woche im Blick, 4 Kakeibo-Fragen), progress dots ●○, "< Zurück" / "Weiter >". Routine week = Mon–Sun of the most recent Sunday.
- Kakeibo pillars may appear here as analysis (where did the money go), never in booking.
- Serie = done weeks in a row; Vorsatz shown on Start once the routine is done.
- Start shows a tappable hint card while the routine or a month close is open.
- A closed month is frozen: bookings in it cannot be added, changed or deleted until "Monat wieder öffnen".

## Android app + type scale (21.12., approved by owner on the Passport)
- Type scale (all screens): title 18, text/buttons/inputs 13, labels/status 12, details 10, hero "Heute frei" 28, amount field 20 (px). Cards padding 10, buttons min-height 40.
- Android 4.3 WebView (APK) only supports the old -webkit-box: html gets class "oldbox"; flex children display:block, wrapping lists as inline-blocks.

## Update 2.0 – BB10 bright look (22.12., owner: "so nativ wie möglich", hell wie die BB-Apps)
- Colours: page #F0F0EA, cards #FFFFFF, lines #D3D3CA, text #262626, muted #6E6E66, accent green #5E9A12 (like BB10 calendar), ok #3F8A2E, warn #A87400, bad #C33B32.
- Font: Source Sans 3 (SIL OFL, subset Latin-1 + €) embedded as "KK Sans"; close to BB10 Slate Pro. Sizes +1 px vs v1.4 (Source Sans runs smaller): body/buttons 14, labels 13, details 11.
- Title bar on every page (#FAFAF7, 2 px green line). Action bar bottom: left ☰ (side menu, top-level pages) or < (sub pages), centre round green + = Buchen, right ⋮ = page actions. Glyphs are inline SVG (☰ ⋮ not in fonts on Android 4.3).
- Side menu from left lists all main pages (Start first), Warteliste shows a red badge for open decisions. Action menu from right, Delete items pinned last in red.
- Buchen is a sheet: Abbrechen top-left, Speichern top-right, no action bar; amount field (type=number) gets focus so the BB number keyboard opens. Start has no amount field any more.
- Press and hold a booking = context menu (Ändern, Kopieren, Löschen). Keys: B = Buchen, P = Pockets, S = Sonntag, M = Menü.
- 2.1 (22.12.): own chips = own categories. state.customCats [[name, pocket, pillar]] merged into CATS (syncCats). "Neuer Chip" via ⋮ or button on Schnell-Chips: name + pocket (Alltag, Fixkosten, Notgroschen, Jahreskosten, Reisen) + internal pillar (savings pockets -> Sparen). Max 20 chips. Tap/hold chip = Ändern (own only, renames bookings) / Löschen (own category kept if bookings use it). No auto note, no fixed amount (owner).
- 2.2 (22.12.): Buchungen page = list only + summary card; all filters in the right drawer via ⋮ (or tap summary): Zeitraum Monat/Jahr/Alles, Suche, Pocket and Kategorie (multi-select), Betrag ranges, Sortieren, Zurücksetzen, Fertig.
- 2.3 (22.12., owner): title bar fixed on every page (position fixed, screen padding-top 64). Speichern ALWAYS top right in the title bar (Buchen, Wunsch/Reise/Schulden/Einzahlung forms, Einnahme, Abo, Einstellungen). Entry forms are sheets (Abbrechen top left, no action bar); Löschen stays as wide red button at the bottom.
- 2.5: green + only on Übersicht (owner: elsewhere it suggests creating that page's entries). New entries on other pages via ⋮.
- 2.6 (22.12., full review): ONE type scale: header title 18 · header buttons 15 · section heading (.h2) 16 bold · text/buttons/lists 14 · small buttons (.sbtn) 13 · labels 13 · details 11 · numbers hero 28 / amount 20 / mid 18. Action bar icons are CSS boxes (SVG in the fixed bar was blurry on the Passport). Every "save/commit" sits top right in the title bar (Speichern, Weiter/Fertig in the Sonntag wizard, Abschließen for a month); Abbrechen/Zurück top left in sheets. "New" buttons: "+ Neue/Neuer/Neues X", wide, at the top of list pages (class newbtn) or at the end of their card. Open menus lock the page (body.lock), only the menu scrolls. Amount fields show 2 decimals.
- 2.7: Fertig in the Sonntag routine writes kakeibo-auto-YYYY-MM-DD.json (APK only, bridge deleteFile only for kakeibo-auto-*), keeps newest 8; manual kakeibo-sicherung-* files are never deleted. state.lastBackup shown on Sonntag overview.
- 2.8: no sample data. New install = empty (pocket plan defaults, chips). One-time on update: entries cleared (state.cleared), backup kakeibo-sicherung-vor-leeren-*.json written first; settings/chips/own categories kept. Sicherung page: 'Alle Einträge löschen …' with confirm menu. Übersicht hint 'Zuerst einrichten: Netto-Gehalt' -> settings. Test hook KK_loadSample().
- 2.9 Einführung: tour screen (5 pages, sheet: Überspringen left, Weiter/Los geht's right, dots), shown on first start (state.tour.seen), again via side menu 'Einführung'. Setup card on Übersicht (Netto, Pocket-Plan = settings saved once, Kontostand, Abos = page visited, erste Buchung) until all done. One tip bar per page on first visit (state.tour.tips). Settings save returns to Übersicht.
- 2.11 (versionCode 17): no type="number"/inputmode anywhere — all amount fields are type="text" so the normal BB keyboard (same as in Term) is used; parsing via parseAmount/num (comma or point). Side menu, action menu and action bar fire on touchend (fast tap) because Android 4.3 sometimes dropped the click after the drawer animation. Leaving the app blurs the field and hides the keyboard (Java onPause + visibilitychange).
- 2.12 (versionCode 18): white page until touch = known Android 4.x WebView redraw bug. Shell now sets the app background colour, calls web.invalidate() after onPageFinished/onResume (0/120/400/1000 ms) and JS calls Android.redraw() after every click/keyup. Test variant without GPU (versionCode 19, dropped) also sets android:hardwareAccelerated="false" — keep whichever feels better on the Passport. Data volume is not a cause (22 bookings: 1–2 calc() per screen, < 1 ms).
- 2.13 (versionCode 20): fast tap opened the side menu and the old WebView's own late click closed it again -> a capture-phase click listener swallows real clicks for 700 ms after a fast tap. GPU-off variant dropped (2.12 with GPU was fine).
- 2.14 Languages: UI stays written in German; after each render `i18nAll()` swaps visible text (text nodes, placeholder, aria-label, title) via window.KK_I18N (exact text, else known phrases inside the text). Sources: tools/i18n/{en,es,fr}.json, inject with `python3 tools/i18n/build.py`. Mark user content with `data-nt` to keep it untranslated. Data (categories, pockets, status) stays German internally. Currency (€ $ £ CHF) and number format follow Settings → Language/Currency.
- 3.0: languages DE/EN/ES/FR (UI German, translated after render), currency, theme light/dark (dark generated by tools/make_dark.py), categories screen, year review, PIN lock screen (#lock), CSV export. New German strings need entries in tools/i18n/*.json.
- 3.2: BB10 Cascades look from the owner's screenshot, colorway unchanged (owner: "unser colorway bleibt", circle stays green): white pages, cards are flat full-width sections, a card's first .lbl is a bold section header with a line; title and action bar #F0F0EA; labels under ☰ (Menü/Zurück) and + (Buchen); + is a 44 px green circle. In the APK the circle is drawn natively (Main.PlusView) at full resolution; the page reports its position via Android.plus(x, y, size, show) and hides its CSS circle (html.nplus).
- 4.0: charts per page, see CLAUDE.md 7c. Status colours only for Ampel/over target; amounts one green ramp.
- 4.2: vertical timelines use absolute positions (no flex) so dots line up on the old WebView.
- 4.3: the Sunday wizard keeps its step while day, booking, income, Warteliste or wish form are opened from it; Back returns to the same step (test fn10 walks the whole routine).
- 4.4: burn-down line is green where the rest is on/above plan, red where below (split at the crossing).
