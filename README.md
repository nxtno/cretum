# Kakeibo

An offline household book based on **Kakeibo**, the Japanese budgeting method:
see what you can spend today, keep your money in "Pockets", and check in once a
week with a short Sunday routine.

The whole app is **one HTML file** with no server, account or tracking. All data stays on
your device. It runs:

- as a **web app** on any phone or computer (installable, works offline),
- as an **Android APK**. It was built for the BlackBerry Passport (BB10 Android runtime, Android 4.3 WebView), so it also runs on very old devices.

Languages: **English, Deutsch, Español, Français**. You can choose the currency (€, $, £ or CHF) and switch between a light and a dark theme.

| Overview | Add expense | Pockets | Year in review | Dark |
|---|---|---|---|---|
| ![](docs/screenshots/overview.png) | ![](docs/screenshots/add-expense.png) | ![](docs/screenshots/pockets.png) | ![](docs/screenshots/year.png) | ![](docs/screenshots/dark.png) |

## Features

- **Free today:** your everyday budget for today, this week and the rest of the month, with a traffic light (GREEN / YELLOW / RED).
- **Pockets:** split your net income into Fixed costs, Emergency fund, Annual costs, Travel, Investing and Everyday. Start from a template (Kakeibo plan, 50/30/20, Frugal) or set your own percentages.
- **Fast entry:** type the amount, tap a category, done. Quick chips are customizable, and you can back-fill any day or mark it "nothing spent".
- **Categories:** add, rename and hide categories, including the built-in ones. Each category feeds one Pocket.
- **Sunday routine:** a 5-step weekly check-in (receipts, income, balance, week review, the four Kakeibo questions) and a monthly close with a savings goal.
- **Wait list, goals and wealth:** a cooling-off list for bigger purchases, savings goals and a debt snowball, plus assets, net worth and "years to financial freedom".
- **Year in review:** months compared, Pockets per year and your top categories.
- **Backup and export:** a JSON backup and restore, plus a CSV export for Excel or LibreOffice. The APK also saves an automatic backup after each Sunday routine and keeps the last 8.
- **PIN lock:** a privacy screen when the app opens or returns. It only keeps people from looking; the data is **not encrypted**.
- **Onboarding:** a welcome tour, a setup checklist and tips on first visits.

## Use it

### As a web app (any phone)
1. Host the folder on any static host, for example GitHub Pages (Settings → Pages → deploy from branch). `index.html` forwards to the app.
2. Open the page on your phone and choose **Add to Home Screen** or **Install app**.

You can also open `Kakeibo-Kompass.html` directly from a file. It works, but without offline install.

### As an Android APK
Download the APK from **Releases** and install it (allow installs from unknown sources).
Backups go to `documents/Kakeibo-Kompass/` on the device.

## Build the APK yourself

You need Ubuntu or Debian, or any Linux with these tools:

```sh
sudo apt install aapt dalvik-exchange zipalign apksigner android-sdk-platform-23 openjdk-17-jdk-headless
```

Create your own signing key **once** and keep it safe. Updates only install over an app that was signed with the same key:

```sh
mkdir -p .signing
keytool -genkeypair -keystore .signing/kakeibo.keystore -alias kakeibo -keyalg RSA -keysize 2048 -validity 10000
printf '%s' 'YOUR-KEYSTORE-PASSWORD' > .signing/password.txt
sh android/build.sh
```

`.signing/` is in `.gitignore`. Never commit it.

## Develop

- Everything lives in **`Kakeibo-Kompass.html`**. It is ES5 on purpose, because it must run in the Android 4.3 WebView.
- The UI is written in German. Translations are in `tools/i18n/{en,es,fr}.json`. After editing them run `python3 tools/i18n/build.py`.
- The dark theme is generated from the light colors: `python3 tools/make_dark.py`.
- The web app icons are drawn by `tools/make_icons.py`.
- Tests: `sh tools/run_tests.sh` runs headless Chrome over `tools/tests/*.inject`. Every line must print `data-log` and none `data-err`.
- Design rules and the change log are in `DESIGN.md`. The project history and device quirks are in `CLAUDE.md`.

Data is stored in `localStorage` (key `kk_proto_v3`). Nothing ever leaves the device unless you export it yourself.

## License

The code is MIT, see [LICENSE](LICENSE).
The embedded font Source Sans 3 is under the SIL Open Font License 1.1, see [SourceSans3-Lizenz-OFL.md](SourceSans3-Lizenz-OFL.md).
