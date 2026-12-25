# Website: Cretum on a drawn Passport

The page runs the real app in the browser. `build.js` translates every page in `assets/*.qml` to JavaScript and joins it with `assets/logic.js`. After a change to the app, build again; nothing has to be drawn twice.

```
node website/build.js        # writes website/dist
```

| File | Task |
|---|---|
| `build.js` | reads the QML and writes `dist/cretum.js` |
| `src/runtime.js` | stand-in for Cascades: bindings, layout, controls, dialogs |
| `src/phone.js` | touch, keyboard, home screen, start |
| `src/show.js` | the marked finger, and the demo that walks through menu, Pockets and the Sunday routine |
| `src/story.js` | the page: unlocking, one scene of the app after the other while scrolling, the buttons, the end that grows out of the phone |
| `src/finish.js` | the light on the drawn phone: steel, bevel, domed keys |
| `src/demo.js` | made-up household around today's date |
| `src/index.html`, `src/style.css` | the page around the phone |

The website: <https://nxtno.github.io/kakeibo/>. The GitHub buttons lead to `REPO` at the top of `build.js`. In a fork on GitHub Pages they find the fork by themselves.

The branch `gh-pages` holds the finished page. After a change, build again and put it there:

```
node website/build.js
git worktree add ../cretum-pages gh-pages
cp -r website/dist/. ../cretum-pages/
cd ../cretum-pages && git add -A && git commit -m "New build of the website" && git push origin gh-pages
```

The phone is `docs/passport/passport-se.svg`. The app uses the font Inter (`src/fonts/OFL.txt`), the page around it IBM Plex Sans (`src/fonts/PLEX-OFL.txt`), both under the SIL Open Font License.

A QML type or signal that the stand-in does not know stops the build or shows up in `cretum.problems` in the browser console.

The page starts on the lock of the app and types `cretum` there. The app itself takes a PIN of 4 to 8 digits; `launch` and `story.js` prepare the word for the page only.

`?lang=de` opens the page in that language. Without it the language of the browser is used. `?plain=1` shows the phone alone and starts the demo, for films; `&show=0` leaves the demo out. Nothing is stored or sent.
