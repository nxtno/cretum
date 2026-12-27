# Changelog

## 1.4.1

- **Language of the phone:** a new installation starts in the language of the phone, and in English if the app has no translation for it. Before, it always started in German. A language chosen in the app stays, and so does German for everyone who already uses the app without having chosen one.

## 1.4.0

- **Currencies:** 15 to choose from (EUR, USD, GBP, CHF, PLN, RUB, CNY, JPY, THB, KES, TZS, EGP, MAD, SAR, AED) or a sign of your own. The setup asks on its first page and suggests one that fits the language. Later it is under Settings.
- Changing the currency changes the sign only, amounts are not converted. The app asks first.
- Yen and Tanzanian shillings have no decimals. In Chinese, Thai and Swahili the sign stands before the amount, as in English.
- The milestones and the price limit of the wish list start with round values in every currency.
- The CSV export has a column for the currency.
- **Fixed:** the milestones under Wealth always showed euros, whatever currency was chosen.

## 1.3.5

- **PIN on the keyboard:** the keyboard of the phone types the PIN at once, without a tap on the field. The keys on the display stay closed; a swipe up opens them, a swipe down closes them, and both work together.
- The PIN shows only dots, without a short look at the last digit. The eye shows the digits.

## 1.3.4

- **Introduction:** a better first line about the name: "Less clutter, more freedom".

## 1.3.3

- **Date panel:** the year has its own line with arrows, so a trip in two years is two taps away instead of 24. It works everywhere a date is chosen.

## 1.3.2

- **Hub:** a tap on the Sunday message opens the routine right there, as a card above the Hub. The app itself is not started and leaves no tile. With a PIN, the card asks for it first. Messages from earlier versions still open the app.
- The app reads its data again when it comes back, in case the card saved something.
- **Introduction:** it explains the name Cretum (sifted, grown) and names Kakeibo as the inspiration. Texts that sounded as if Kakeibo were the old name of the app are gone.

## 1.3.1

- **Wealth:** the chart of the net worth starts with a point in the first month and says that the line grows from the next one. Before, it stayed hidden without a word until there were two months.

## 1.3.0

- **Setup at the first start:** five short pages ask for the language, the net income, the fixed costs as amounts and what is already spent this month. The app works out the plan. At the end it shows what is free today and offers a PIN.
- Every page can be skipped, and the app remembers the page if you close it. The setup can be repeated from the introduction in the settings; nothing is saved before its last page.
- **"Free today" was too high** for people who started in the middle of a month, because their earlier spending was missing. The setup asks for it now.
- The Sunday message in the Hub is confirmed on the Passport, also with the app closed.

## Website

- **[Try Cretum in the browser](https://nxtno.github.io/cretum/):** [website/](website/README.md) shows the real pages of the app on a drawn Passport and lets you use them. The app itself is unchanged.
- **Phones:** the website needs far less memory there. Safari on the iPhone closed it again and again.

## 1.2.2

- The C of the logo stands straight again, in the icon and on the banners.

## 1.2.1

- **New icon:** a green C in four parts, one for each question of Kakeibo, around a coin. It is turned a little to the right.
- **Banner** for the README and a picture for links to the repository, both drawn by `tools/make_banner.py`.

## 1.2.0

- **New name:** Kakeibo is now **Cretum**, "a modern Kakeibo". Sift. Save. Grow. The Latin *crētum* means "sifted" and also "grown". Kakeibo is still the name of the method.
- **New icon:** a coin drops into the V of CRETVM, and the bowl keeps it.
- Package id, data and the names of the backup files are unchanged, so the update is meant to keep everything.

## 1.1.7

- Prepared for GitHub: documents and pictures are up to date, every source file names its origin and license. The app works like 1.1.6.
- The Git history holds the whole way since the first test page, with a tag for every version: [docs/WEG.md](docs/WEG.md) (German).

## 1.1.6

- **Swiping through the year:** the arrows beside the date are no longer system buttons, because those can take the swipes of the keyboard. The settings use the same segments as the other pages now.

## 1.1.5

- **Swiping:** 1.1.4 still got stuck on the waiting list. All pages where it got stuck use the segments of BlackBerry 10, so the waiting list, goals, wealth and the year now have segments of their own, with a green line below the chosen one.

## 1.1.4

- **Closing a month** has moved from the Sunday page into a black panel, like the calendar of the overview. The sign at the bottom right opens it, or pull it in from the right edge. The month to close is at the top, the closed ones follow. The Sunday page fits without scrolling now.
- **Swiping** was rebuilt for pages with segments: first through the segments, such as emergency fund, trips and debts, then to the next page. Up and down on the keyboard still scrolls long pages.
- The note "Month to close" on the overview opens that month directly.

## 1.1.3

- **One word for leaving:** every page and every question is left with "Close". Before, it was "Cancel", "Back" or "Close". Only the steps of the Sunday routine keep "Back", because it leads to the step before.

## 1.1.2

- **Sunday reminder:** BlackBerry 10 refused the timer on a Passport ("BB10 did not accept the time"). The app now removes the earlier timer first and then tries four kinds of timers until one is accepted. If all are refused, Settings shows the answers of the system in brackets.
- **Settings:** the PIN buttons are as high as the other switches, and there is more space above the bar at the bottom.

## 1.1.1

All calculations were checked again. `tools/test_pages.js` counts the other pages a second time on 500 made-up households.

- **Pockets:** ring and percentage now follow the amounts below them. Before, a Pocket showed 100 % and "done" although money had been taken out again. The status now says how much was taken out, and the money is not asked for a second time.
- "100 %" only appears when the goal is exactly reached, 99.6 % is no longer rounded up.
- Spending in fixed costs or everyday without any share in the plan is red now, not 0 % and green.
- **Year:** taking money out of annual costs, travel or an own Pocket no longer lowers the spending of the year. Months with deposits only count as months with data.
- **Wealth:** the average savings rate was up to three times too high if no income was booked.
- **Goals:** a bonus no longer makes the emergency fund look faster in all later months.
- **Subscriptions:** a debit on the 29th to 31st falls on the last day of a shorter month, not into the next month.
- The change to winter time no longer shifts the waiting time of wishes and the 7 and 30 day limits of subscriptions.
- **Sunday routine:** a day with money put aside and taken out again is no longer "empty".
- **Search:** entries with an unknown category appear under everyday, where they are counted.

## 1.1.0

- **Sunday reminder:** a message in the BlackBerry Hub every Sunday, also when the app is closed. Switch it on or off and choose the time under Settings, Sunday reminder. It is on at 18:00 at first, and it stays quiet if the routine is already done. A tap on it opens the Sunday page.
- A button there sends a test message at once.
- New permissions: `post_notification` for the message, `_sys_run_headless` for the small program that posts it.
- The structure of the code is described in [docs/ARCHITEKTUR.md](docs/ARCHITEKTUR.md) (German). `tools/make_pdf.py` turns all documents into PDFs with square pages for the Passport.

## 1.0.1

Corrected numbers on the overview. The formulas are in [docs/FORMELN.md](docs/FORMELN.md) (German).

- **Account available:** income, expenses and savings booked after the last account balance are now counted on. Before, a bill that was just paid looked like money that was free again.
- **This week:** no longer falls below what is free today when the account is too low. The account row turns red instead.
- **Comparison of weeks and months:** every week and month is measured against its own plan. A bonus of this month no longer changes earlier ones.

## 1.0.0

The first version named **Kakeibo** (before: Kakeibo Nativ). The package id is still `de.kakeibo.nativ`, so an older version is updated and its data is meant to stay. New since 0.20.0:

### Overview
- **Time travel:** choose a past day in the calendar and the whole page shows how things were at the end of that day. A green bar leads back to today.
- The month stands in the title bar, the resolution of the week in a row beside the traffic light.

### Joy score
- On Sunday the routine asks about your largest everyday spendings: was it worth it?
- The year in review has a new part "Joy": a score from 0 to 100, and the category where saving hurts least.

### Entries and Pockets
- A long press on an entry opens a black panel to change or delete it.
- Moving a share works like a bank transfer: you choose which Pocket the share comes from or goes to. The sum stays 100 %.
- The preview "Free today afterwards" is exact for every day and every Pocket.

### Wealth
- Negative amounts take money out of an asset. For the emergency fund and other Pockets this is booked in the Pocket as well.
- A value you typed in follows later deposits and withdrawals. Assets without a value show a hint.
- The freedom number now counts your own Pockets as yearly spending, so it can be higher than before.

### Wish list and subscriptions
- Wishes are sticky notes. A bar fills with the money you saved by not buying.
- Subscriptions show the month as a line, with rings for the debits still to come.

### Backup
- The backup page moved into the settings.
- Automatic backup with the first change of a day and after the Sunday routine: to the folder `backup` on the SD card, without a card to `documents/Kakeibo-Kompass` on the phone. The newest eight are kept.

### Handling
- Swiping goes through all parts and pages in a circle, on the screen and on the keyboard.

### Project
- MIT license, README, pictures, and a build that works from a fresh copy of the source.

## Earlier versions

All of them have a tag. The whole story, in German: [docs/WEG.md](docs/WEG.md).

### Native app, 0.1.0 to 0.20.0 (24 December 2026)

- **0.20.0:** charts on all pages, "Your way" in seven steps.
- **0.19.0, 0.19.1:** introduction in five pages; only the page in view is filled; a failed save is taken back.
- **0.18.0, 0.18.1:** manage categories, currency, templates for the Pockets, CSV export, goal of the emergency fund.
- **0.17.0, 0.17.1:** eleven languages with Arabic from right to left; the tile shows no numbers before the first PIN.
- **0.16.0:** dark design.
- **0.15.0, 0.15.1:** search and filter for the entries.
- **0.14.0, 0.14.1:** year in review.
- **0.13.0:** wealth.
- **0.12.0, 0.12.1:** goals with emergency fund, trips and debts; the shares always add up to 100 %.
- **0.11.0:** wish list with waiting time.
- **0.10.0 to 0.10.2:** PIN, subscriptions, own Pockets, settings for the lock.
- **0.9.0:** all categories inside the booking form.
- **0.8.0 to 0.8.3:** black date panel from the right edge, own bar at the bottom.
- **0.7.0 to 0.7.3:** swiping between pages, one date control, left-handed layout.
- **0.6.0:** category page with segments, browse weeks.
- **0.5.0:** Pockets on one page.
- **0.4.0:** quieter colours, larger text, live tile.
- **0.3.0:** Pockets with rings, Sunday routine, income, closing a month.
- **0.2.0, 0.2.1:** overview, entries, backup.
- **0.1.0:** test whether an unsigned native app runs.

### HTML app, 0.0.1 to 0.0.18 (21 and 22 December 2026)

The app started as one HTML file, later packed as an Android app. Its versions had other numbers then, they stand in brackets.

- **0.0.14 to 0.0.18** (4.0 to 4.4): charts on all pages, time line of the subscriptions, the routine keeps its step.
- **0.0.10 to 0.0.13** (3.0 to 3.4): four languages, PIN, year in review, dark design, CSV export, web app.
- **0.0.6 to 0.0.9** (1.4 to 2.13): Android app, backup, bright design, side menu, filters, introduction.
- **0.0.2 to 0.0.5** (M2 to M5): prototype, calculation, Sunday routine, wish list, goals, wealth.
- **0.0.1** (M0): what can the browser of the Passport do?
