// Cretum for BlackBerry 10, made by nxtno. MIT license.
// The page around the phone: it unlocks, then every scene shows one thing of the app while the visitor scrolls. In the last
// scene the phone belongs to the visitor.
(function () {
  var body = document.body, root = document.documentElement, track = document.getElementById('track'), stage = document.getElementById('stage'), lock = document.getElementById('lock');
  var says = [].slice.call(stage.querySelectorAll('.say')), names = says.map(function (e) { return e.getAttribute('data-scene'); });
  var now = -1, dark = false, lang = LANG0, kept = null, timer = 0, turns = 0, langs = document.getElementById('langs');

  var links = says.slice(1).map(function (e, i) { var b = document.createElement('button'); b.type = 'button'; b.addEventListener('click', function () { go(i + 1); }); document.getElementById('scenes').appendChild(b); return b; });

  // ---- words ----
  function speak(l) {
    root.lang = l; document.title = l === 'de' ? 'Cretum auf dem BlackBerry Passport' : 'Cretum on a BlackBerry Passport';
    document.querySelectorAll('[data-de]').forEach(function (e) { if (!e.hasAttribute('data-en')) { e.setAttribute('data-en', e.textContent); } e.textContent = e.getAttribute('data-' + l); });
    document.getElementById('to-lang').textContent = l === 'de' ? 'English' : 'Deutsch';
    says.forEach(function (e, i) { if (i) { links[i - 1].textContent = e.getAttribute('data-name-' + l); } });
    show.stop();
  }
  langs.innerHTML = Logic.LANGUAGE_NAMES.map(function (n, i) { return '<button type="button" lang="' + Logic.LANGUAGES[i] + '">' + n + '</button>'; }).join('');
  langs.addEventListener('click', function (ev) { var l = ev.target.lang; if (l && ev.target !== langs) { hush(); overview(); say(l); } });
  function say(l) { app.setLanguage(l); flush(); light(l); }
  function light(l) { [].forEach.call(langs.children, function (b) { b.classList.toggle('on', b.lang === l); }); }

  // ---- what the phone does in a scene ----
  function hush() { clearTimeout(timer); clearInterval(turns); show.stop(); }
  function open(tab) { app.activeTab = app.at(tab); flush(); }
  function overview() { [].forEach.call(screen.querySelectorAll(':scope > .layer'), function (l) { if (l.$sheet) { l.$sheet.close(); } }); if (app.activeTab !== app.at(0)) { launch(device.lang); } }
  function end() { show.stop(); }
  // On the phone the password is a PIN of digits and opens without Enter. Here it is the name of the app, right from Enter on.
  var acts = {
    start: function () { show.play(function (s) { return [s.look(500), s.write('cretum\n', function () { Logic.state.cfg.pinH = '8384ad4b'; }), s.look(300)]; }, 720, 1200).then(end, no); },
    menu: function () { show.play(function (s) { return [s.look(300), s.icon(60, 1370), s.look(500)]; }, 500, 1100).then(end, no); },
    pockets: function () { open(1); show.play(function (s) { return [s.look(1400), s.tap('Alltag'), s.look(500)]; }).then(end, no); },
    sunday: function () { open(2); show.play(function (s) { return [s.look(700), s.tap('Routine starten'), s.look(700), s.tap('Alle leeren Tage'), s.look(500), s.tap('Weiter'), s.look(1200), s.tap('Weiter')]; }).then(end, no); },
    wait: function () { open(4); show.play(function (s) { return [s.look(2200), s.tap('Erledigt'), s.look(2200), s.tap('Offen')]; }).then(end, no); },
    language: function () {
      open(9); light(device.lang);
      show.play(function (s) { return [s.look(400), s.icon(1370, 1370), s.look(900), s.touch('Français'), s.look(500)]; }).then(function () {
        end(); light('fr'); open(0);
        var i = Logic.LANGUAGES.indexOf('fr'); turns = setInterval(function () { i = (i + 1) % Logic.LANGUAGES.length; say(Logic.LANGUAGES[i]); }, 1900);
      }, no);
    },
    dark: function () { open(9); if (!dark) { show.play(function (s) { return [s.look(500), s.tap('Dunkel'), s.look(1400)]; }).then(function () { end(); open(0); }, no); } },
    why: function () { open(6); app.activeTab.content.segment = 0; flush(); }
  };
  function no() { /* the visitor scrolled on */ }

  function enter(i) {
    if (i === now) { return; }
    if (names[now] === 'live') { kept = storage.$disk['private/kakeibo.json']; lang = device.lang; if (real) { document.getElementById('do-size').click(); } }
    now = i; hush(); body.setAttribute('data-scene', names[i]);
    says.forEach(function (e, k) { e.classList.toggle('on', k === i); if (k) { links[k - 1].classList.toggle('on', k === i); } });
    live = names[i] === 'live'; page.inert = !live || at > 0.02; fit();
    // whoever scrolls on quickly does not wake every scene in between
    timer = setTimeout(function () {
      if (home) { restore(); }
      device.dark = dark; launch(lang, live ? kept : null, names[i] === 'start'); inUse = live;
      if (acts[names[i]]) { acts[names[i]](); }
    }, 180);
  }
  function step() { return stage.offsetHeight; }
  function look() { enter(Math.max(0, Math.min(says.length - 1, Math.round(window.scrollY / step())))); }
  function go(i) { window.scrollTo({ top: Math.ceil(i * step()), behavior: calm ? 'auto' : 'smooth' }); }
  var asked = false;
  window.addEventListener('scroll', function () { if (!asked) { asked = true; requestAnimationFrame(function () { asked = false; look(); follow(); }); } }, { passive: true });
  stage.addEventListener('focusin', function (ev) { var i = says.indexOf(ev.target.closest('.say')); if (i >= 0 && i !== now) { window.scrollTo(0, Math.ceil(i * step())); } });

  // ---- the end: the screen goes dark and stays so for a while, then the last page grows out of it until it covers the phone and
  // fills the window. Scrolling back puts it in again. ----
  var last = document.getElementById('end'), inside = last.firstElementChild, off = document.getElementById('off'), at = 0, moving = false;
  function part(v, a, b) { return Math.max(0, Math.min(1, (v - a) / (b - a))); }
  function soft(v) { return v * v * (3 - 2 * v); }
  function draw() {
    var g = soft(part(at, 0.46, 0.96)), w = stage.offsetWidth, h = stage.offsetHeight, out = at > 0.02, r, s;
    off.style.opacity = soft(part(at, 0, 0.14));
    if (live && page.inert !== out) { page.inert = out; if (out) { show.stop(); var e = typing(); if (e) { e.blur(); } } }
    last.style.visibility = g ? 'visible' : 'hidden'; last.inert = g < 0.98; says[says.length - 1].inert = g > 0.5;
    if (!g) { body.classList.remove('ending'); return; }
    r = screen.getBoundingClientRect(); s = Math.min(r.width / w, r.height / h); s += (1 - s) * g;
    last.style.clipPath = 'inset(' + r.top * (1 - g) + 'px ' + (w - r.right) * (1 - g) + 'px ' + (h - r.bottom) * (1 - g) + 'px ' + r.left * (1 - g) + 'px)';
    inside.style.transform = 'translate(' + ((r.left + r.right) / 2 * (1 - g) + w / 2 * g - w * s / 2) + 'px,' + ((r.top + r.bottom) / 2 * (1 - g) + h / 2 * g - h * s / 2) + 'px) scale(' + s + ')';
    inside.style.opacity = part(g, 0.35, 0.9);
    body.classList.toggle('ending', r.top * (1 - g) < 24);
  }
  function follow() { if (!moving) { moving = true; requestAnimationFrame(glide); } }
  // follows the wheel softly instead of jumping with it
  function glide() {
    var to = part(window.scrollY / step(), says.length - 1 + 0.2, says.length - 1 + 2.4);
    at += (to - at) * (calm ? 1 : 0.16);
    if (Math.abs(to - at) < 0.0008) { at = to; }
    draw(); moving = at !== to; if (moving) { requestAnimationFrame(glide); }
  }
  window.addEventListener('resize', follow);

  // ---- buttons ----
  // on GitHub Pages the address says which repository this is: <user>.github.io/<repository>/
  var host = /^([\w-]+)\.github\.io$/i.exec(location.hostname);
  if (host) { document.querySelectorAll('a[data-repo]').forEach(function (a) { a.href = 'https://github.com/' + host[1] + '/' + (location.pathname.split('/')[1] || location.hostname); a.removeAttribute('aria-disabled'); }); }
  function onTap(sel, f) { document.querySelectorAll(sel).forEach(function (e) { e.addEventListener('click', f); }); }
  onTap('.try', function () { go(says.length - 1); }); onTap('#to-top', function () { go(0); });
  // the phone in the story does not answer, a tap on it leads to the scene where it does
  stage.addEventListener('click', function (ev) { var r = page.getBoundingClientRect(); if (!live && !ev.target.closest('.say') && ev.clientX > r.left && ev.clientX < r.right && ev.clientY > r.top) { go(says.length - 1); } });
  onTap('#to-lang', function () { var l = root.lang === 'de' ? 'en' : 'de'; hush(); speak(l); lang = l; if (names[now] === 'live') { app.setLanguage(l); flush(); } else { again(); } });
  onTap('#to-dark', function () { dark = !device.dark; device.dark = dark; Logic.setDark(dark); app.refresh(); flush(); });
  function again() { var i = now; now = -1; enter(i); }
  new MutationObserver(function () { var on = body.classList.contains('dark'); document.getElementById('to-dark').setAttribute('aria-pressed', on); if (live) { dark = on; } }).observe(body, { attributes: true, attributeFilter: ['class'] });

  // ---- the lock becomes the screen of the phone and slides away ----
  function unlock() {
    var r = screen.getBoundingClientRect(), wide = window.innerWidth, high = window.innerHeight, ease = 'cubic-bezier(.4,.14,.3,1)', inner = lock.firstElementChild;
    lock.querySelector('i').style.opacity = 0;
    function open() { lock.remove(); body.classList.remove('locked'); body.classList.add('move'); if (now === 0) { acts.start(); } }
    if (calm || !lock.animate) { open(); return; }
    var rest = page.style.transform;
    page.animate([{ transform: 'translateY(64px) ' + rest, opacity: 0 }, { transform: rest, opacity: 1 }], { duration: 620, delay: 480, easing: 'cubic-bezier(0,0,.3,1)', fill: 'backwards' });
    lock.animate([{ left: 0, top: 0, right: 0, bottom: 0 }, { left: r.left + 'px', top: r.top + 'px', right: wide - r.right + 'px', bottom: high - r.bottom + 'px' }], { duration: 1000, easing: ease, fill: 'forwards' }).onfinish = function () {
      inner.animate([{ transform: 'none' }, { transform: 'translateY(-101%)' }], { duration: 420, delay: 120, easing: ease, fill: 'forwards' }).onfinish = open;
    };
  }

  window.cretum.story = { go: go, get scene() { return names[now]; } };
  if (body.classList.contains('plain')) { live = true; fit(); if (!calm && !/[?&]show=0/.test(location.search)) { show.start(); } return; }   // the phone alone, for films
  speak(root.lang); window.scrollTo(0, 0); now = 0; page.inert = true; launch(lang, null, true); fit(); flush();
  requestAnimationFrame(function () { requestAnimationFrame(unlock); });
})();
