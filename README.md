<img src="docs/banner.png" width="100%" alt="Cretum, a modern Kakeibo: BB10 native app">

# Cretum

Cretum is an offline household book for **BlackBerry 10**, built after **[Kakeibo](https://en.wikipedia.org/wiki/Kakeibo)**, the Japanese way of keeping a budget: write down what you spend, look back once a week, and decide on purpose where your money goes.

The name is Latin: *crētum* means both "sifted" and "grown". Romans wrote U as V.

It is a real native app (Cascades, QML and a little C++), made for the BlackBerry Passport.

**[Try it in the browser](https://nxtno.github.io/kakeibo/)**, no BlackBerry needed. [Deutsche Fassung](README.de.md)

<p align="center"><img src="docs/demo/sunday-en.gif" width="600" alt="The app in use on a BlackBerry Passport: menu, Pockets, then the Sunday routine step by step. An orange dot shows every tap."></p>

The menu, the Pockets and the whole Sunday routine. The orange dot shows where the finger taps.

<details>
<summary><b>More pages</b></summary>

| Overview | Time travel | Add expense |
|---|---|---|
| ![Overview](docs/passport/overview.png) | ![Overview of a past day](docs/passport/time-travel.png) | ![Add expense](docs/passport/add-expense.png) |
| **Pockets** | **Wish list** | **Way to freedom** |
| ![Pockets](docs/passport/pockets.png) | ![Wish list](docs/passport/waiting-list.png) | ![Freedom chart](docs/passport/freedom.png) |
| **Your way** | **Joy score** | **Subscriptions, dark design** |
| ![Seven steps](docs/passport/your-way.png) | ![Year in review with joy score](docs/passport/joy.png) | ![Subscriptions in the dark design](docs/passport/subscriptions-dark.png) |

An Arabic page, mirrored from right to left: [Pockets in Arabic](docs/passport/pockets-arabic.png).

</details>

None of this is a photo. The demo and the pages were made on a PC from the real pages of the app, with made-up numbers, and the phone is our own drawing of a BlackBerry Passport Silver Edition. Fonts and system controls look a little different on a real phone.

> **Tested on:** BlackBerry Passport, BlackBerry 10.3, rooted. Not confirmed yet: the message in the Hub on a Sunday with the app closed. The test message works. Reports from other devices are very welcome.

## What it does

- **Overview:** what you can still spend today, this week and this month, with a traffic light. Pick a past day and the whole page travels back to that evening.
- **Pockets:** your net income is divided into Pockets such as fixed costs, emergency fund, travel, investing and everyday. The shares always add up to 100 %. You can add your own.
- **Sunday routine:** about ten minutes a week: check the entries, enter your balance, answer the four Kakeibo questions and say which purchases were worth it. If you like, a message in the BlackBerry Hub reminds you, at the time you choose.
- **Joy score:** the year in review shows where your money brought joy and where it did not.
- **Wish list:** bigger wishes wait a few days as sticky notes. What you decide not to buy fills a bar.
- **Wealth and goals:** net worth, assets, debts, trips, the emergency fund, and a chart of the way to financial freedom.
- **Subscriptions**, search and filters, own categories, CSV export.
- **BlackBerry style:** swipe on the screen or on the keyboard, live tile, dark design, left-handed layout, optional PIN.
- **Eleven languages:** German, English, Spanish, French, Italian, Polish, Russian, Swahili, Chinese, Thai and Arabic (right to left).

## Website

[website/](website/README.md) runs the real pages of the app in the browser, on a drawn Passport and with made-up numbers. So you can try Cretum without a BlackBerry. The finished page is in the branch `gh-pages`.

## Privacy

No account, no server, no tracking, no ads. The app does not ask for the internet permission. Your data stays on the phone and on your SD card.

The PIN only keeps curious eyes away. The data and the backups are **not encrypted**.

## Install

**Device:** BlackBerry Passport with BlackBerry 10.3 (screen 1440 x 1440). Other BlackBerry 10 phones and screen sizes are untested.

**The package is not signed.** BlackBerry ended its services for BlackBerry 10 on [4 January 2022](https://www.blackberry.com/us/en/support/devices/end-of-life), and [the signing service is gone with them](https://pocketjs.dev/blog/blackberry-classic/). An ordinary phone refuses the file. You need one of these:

- **A rooted phone.** This is the way this app was tested. See [bb10.root.sx](https://bb10.root.sx/) for the research behind it. Rooting is at your own risk.
- **A phone in development mode**, together with tools that accept unsigned files. Development mode normally also wants a debug token, and BlackBerry's servers no longer issue those. We have not tried this way.

On a rooted phone:

1. Download `cretum-1.2.2.bar` and compare it with `SHA256SUMS`: `sha256sum -c SHA256SUMS --ignore-missing`
2. Copy it to the phone, into `/accounts/1000/shared/downloads/` (over USB, Wi-Fi sharing or SSH).
3. Open a root shell on the phone, for example over SSH, and install the file with the install script for unsigned `.bar` files that belongs to your root setup. Such a script is not part of this project.

**Update from an older version:** save a backup first (Settings, Backup) and install over the old app. Do not delete the old app, that would delete its data. Up to 1.1.7 the app was called Kakeibo. The package id is still `de.kakeibo.nativ`, so the data is meant to stay.

## First steps

1. The app starts in German. For another language open the menu ☰, **Einstellungen** (Settings), and tap the globe at the bottom right.
2. Enter your monthly net income under **☰ Pockets** and choose a template or your own shares.
3. Tap the green **+** and enter your first expense: amount, category, save.
4. On Sunday open **☰ Sunday** and start the routine.

## Backup and restore

- With the first change of a day, and after the Sunday routine, the app saves a backup by itself. It goes to the folder `backup` on the **SD card**. Without a card it goes to `documents/Kakeibo-Kompass` on the phone. The newest eight are kept.
- By hand: **☰ Settings, Backup, Back up now**. The file goes to `documents/Kakeibo-Kompass`.
- Restore: same page, tap one of the listed backups or choose another file. This replaces the data in the app.
- Copy a backup to your computer now and then. Phones of this age can fail.

## Build it yourself

You need Docker. The image [blackberry10-toolchain](https://github.com/XIAZY/blackberry10-toolchain) brings the compiler and the BlackBerry SDK; it is a separate project with its own terms. In the folder of this repository:

```sh
docker run --rm -v "$PWD:/src" ghcr.io/xiazy/blackberry10-toolchain:latest bb10-build /src
python3 tools/finish_bar.py build/de.kakeibo.nativ.bar   # adds what the old packager leaves out
```

The result is `build/de.kakeibo.nativ.bar`, unsigned.

After a change in `tools/native.js`, `tools/core.js` or `tools/i18n/` run this first (Python 3, nothing else):

```sh
python3 tools/make_logic.py        # writes assets/logic.js
```

### Tests

```sh
node tools/test_logic.js           # calculation, with made-up data
node tools/test_overview.js        # overview and weeks against docs/FORMELN.md
node tools/test_pages.js           # all other pages, counted a second time
node tools/test_swipes.js          # no scrolling part may block the swipes
node tools/test_languages.js       # every text in every language
```

One more test clicks through all pages on the PC. It needs `pip install PySide6` and the QML descriptions of the BlackBerry SDK, which are not ours to share. Copy them out of the image once:

```sh
docker create --name bb10sdk ghcr.io/xiazy/blackberry10-toolchain:latest
docker cp bb10sdk:/opt/bbndk/target_10_3_1_995/qnx6/armle-v7/usr/lib/qt4/imports/bb sdk-imports
docker rm bb10sdk
python3 tools/ui_sim/sim.py sdk-imports        # German, all functions
python3 tools/ui_sim/sim.py sdk-imports fr     # one other language
```

It has passed when it prints `driver: ('OK', ...)` and `Probleme: []`.

### Files of a release

```sh
sh tools/make_release.sh build/de.kakeibo.nativ.bar
```

This puts the `.bar`, the source as a zip and `SHA256SUMS` into `release/`. `python3 tools/make_pdf.py` makes PDFs of all documents with square pages for the Passport (needs pandoc and Chrome).

## How it is organised

More about the structure, in German: [docs/ARCHITEKTUR.md](docs/ARCHITEKTUR.md). The formulas: [docs/FORMELN.md](docs/FORMELN.md). How the app came about, version by version: [docs/WEG.md](docs/WEG.md).

| Path | What it is |
|---|---|
| `assets/main.qml` | menu, saving, swiping; every page has its own file next to it |
| `assets/logic.js` | **generated**, do not edit |
| `tools/native.js` | the logic of this app, also all colours |
| `tools/core.js` | the calculation taken over from an earlier HTML app, also the reference for the tests |
| `tools/i18n/*.json` | translations, the German text is the key |
| `src/` | C++: files and backups (`storage`), settings of the phone (`device`), rings and line charts (`donut`), the Sunday message (`reminder`, `timer`, `notice`, `sunday`) |
| `tools/ui_sim/` | the simulator for the pages |
| `tools/make_icons.py` | draws the icons and the logo (needs `pip install Pillow`) |
| `tools/make_passport.py` | draws the Passport and puts the pages of `docs/screenshots/` on it |
| `tools/make_banner.py` | draws the banner and the social preview for GitHub |
| `website/` | the page that shows the app in the browser |
| `bar-descriptor.xml` | name, version, permissions, second program for the Sunday message |

## Limits and known issues

- Tested on a BlackBerry Passport only, see above.
- Laid out for the square 1440 x 1440 screen only.
- **The translations are machine-made** and have not been checked by native speakers. Corrections are very welcome: change the text in `tools/i18n/<language>.json` or open an issue.
- One currency at a time, no conversion, no connection to a bank.
- The charts and the "way to freedom" are simple calculations without taxes and inflation. **This is not financial advice.**

## License

MIT, see [LICENSE](LICENSE). The icons were drawn for this project; the app contains no fonts or libraries of others. The website brings the fonts Inter and IBM Plex Sans, both under the SIL Open Font License (`website/src/fonts/`).

Cretum is a private hobby project. It is not affiliated with or endorsed by BlackBerry or any bank. All names and trademarks belong to their owners.
