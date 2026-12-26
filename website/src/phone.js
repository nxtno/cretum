// Cretum for BlackBerry 10, made by nxtno. MIT license.
// The phone on the page: fingers (or the mouse) on the screen, the drawn keyboard with its touch surface, and the start.
var page = document.getElementById('phone'), app = null, frame = document.getElementById('passport-se'), numbers = null, home = null;
screen = document.getElementById('screen');

var real = false, live = false;   // real: 90.3 mm wide, as far as the browser knows the size of a millimetre. live: the visitor holds the phone
// A phone browser keeps a scaled element in memory at its full size (1696 x 2424 units, times the density of the display squared,
// for every layer) and iOS ends the page for that. There the phone is laid out smaller with zoom, the rest is scaled. Not smaller
// than this, Safari draws no letters below 9 px.
var small = window.matchMedia && matchMedia('(pointer: coarse)').matches && !!window.CSS && CSS.supports('zoom', '0.5') ? 0.42 : 1, unit = 1;
if (small < 1) { page.style.zoom = small; if (Math.abs(page.getBoundingClientRect().width - 1696) < 9) { unit = small; } }
// where an element of the phone is in the window: older versions of Safari answer in the units of the zoomed element
function inWindow(e) { var r = e.getBoundingClientRect(), f = unit; return f === 1 ? r : { left: r.left * f, top: r.top * f, right: r.right * f, bottom: r.bottom * f, width: r.width * f, height: r.height * f }; }
// Safari on the iPhone leaves the letters at their full size when text-size-adjust and zoom meet. Measured, not assumed: newer versions do it right.
// Line heights inside the phone are numbers, not px, Safari would shrink those twice.
function letters() {
  var a = document.createElement('span'), b, wide;
  a.textContent = 'MMMMMMMM'; a.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;font:400 40px/1 monospace';
  b = a.cloneNode(true); page.appendChild(a); document.body.appendChild(b);
  wide = inWindow(a).width / b.getBoundingClientRect().width; page.removeChild(a); document.body.removeChild(b);
  if (wide > (1 + small) / 2) { page.style.webkitTextSizeAdjust = small * 100 + '%'; }
}
if (small < 1) { letters(); }
function fit() {
  var room = document.getElementById('stage'), w = room.clientWidth, h = room.clientHeight - 48, k, x, y;   // 48: the line at the top
  if (w > 860 || w > room.clientHeight) {   // beside the words
    k = Math.min(h * (live ? 0.93 : 0.84) / 2368, w * 0.42 / 1614); x = w * 0.73; y = 48 + (h - 2368 * k) / 2;
  } else if (live) { k = Math.min(w / 1472, (h - 150) / 2368); x = w / 2; y = 52; } else { k = Math.min((w - 32) / 1614, h * 0.58 / 2368); x = w / 2; y = 48 + h * 0.03; }
  if (real) { k = 90.3 * 96 / 25.4 / 1614; }
  page.style.transform = 'translate(' + (x - 848 * k) / small + 'px,' + y / small + 'px) scale(' + k / small + ')';
}
window.addEventListener('resize', fit); fit();

function above(e, test) { for (; e && e !== screen; e = e.parentNode) { if (e.$o && test(e.$o)) { return e.$o; } } return null; }
function send(list, type, x, y, field) {
  var ev = { touchType: type, windowX: x, windowY: y, screenX: x, screenY: y, localX: x, localY: y, isDown: function () { return type === 0; }, isMove: function () { return type === 1; }, isUp: function () { return type === 2; }, isCancel: function () { return type === 3; } };
  list.forEach(function (o) { (field ? o[field] : o).touch(ev); });
}

// ---- the screen ----
var finger = null;
function place(ev) { var r = inWindow(screen); return { x: (ev.clientX - r.left) * 1440 / r.width, y: (ev.clientY - r.top) * 1440 / r.height }; }
screen.addEventListener('pointerdown', function (ev) {
  if (finger || ev.button) { return; }
  var p = place(ev), list = [], e = ev.target, f;
  for (var n = e; n && n !== screen; n = n.parentNode) { if (n.$o && n.$o.touch && n.$o.touch.used && n.$o.touch.used()) { list.push(n.$o); } }
  f = finger = { id: ev.pointerId, x: p.x, y: p.y, lastY: p.y, lastT: ev.timeStamp, speed: 0, target: e, list: list, moved: false, held: false, scroll: null };
  try { screen.setPointerCapture(ev.pointerId); } catch (x) { /* older browsers */ }
  send(list, 0, p.x, p.y);
  f.timer = setTimeout(function () { var o = above(e, function (o) { return o.$hold; }); if (finger === f && !f.moved && o) { f.held = true; o.$hold.longPressed({}); } }, 500);
});
// the mouse must not take the focus away from a field by itself
screen.addEventListener('mousedown', function (ev) { if (ev.target.tagName !== 'INPUT') { ev.preventDefault(); } });
screen.addEventListener('pointermove', function (ev) {
  var f = finger, p, dx, dy, o;
  if (!f || ev.pointerId !== f.id) { return; }
  p = place(ev); dx = p.x - f.x; dy = p.y - f.y;
  if (!f.moved && Math.abs(dx) + Math.abs(dy) > 26) {
    f.moved = true;
    o = Math.abs(dy) > Math.abs(dx) && above(f.target, function (o) { return o.$scroller && o.$scroller.scrollHeight > o.$scroller.clientHeight + 2; });
    if (o) { f.scroll = o.$scroller; f.from = f.scroll.scrollTop; send(f.list, 3, p.x, p.y); f.list = []; }   // a scrolling page takes the touch away
  }
  if (f.scroll) { f.scroll.scrollTop = f.from - dy; f.speed = (f.lastY - p.y) / Math.max(1, ev.timeStamp - f.lastT); f.lastY = p.y; f.lastT = ev.timeStamp; } else { send(f.list, 1, p.x, p.y); }
});
function lift(ev) {
  var f = finger, p, o;
  if (!f || ev.pointerId !== f.id) { return; }
  finger = null; clearTimeout(f.timer); p = place(ev);
  send(f.list, ev.type === 'pointerup' ? 2 : 3, p.x, p.y);
  if (f.scroll) { coast(f.scroll, f.speed); return; }
  if (f.moved || f.held || ev.type !== 'pointerup') { return; }
  o = above(f.target, function (o) { return o.$tap || o.$input; });
  if (o && o.$input) { focusOn(o); } else if (o) { o.$tap.tapped({}); }
}
screen.addEventListener('pointerup', lift); screen.addEventListener('pointercancel', lift);
function coast(e, speed) { var last = 0, was; function step(now) { var dt = last ? now - last : 16; last = now; if (finger || stroke || Math.abs(speed) < 0.05 || e.scrollTop === was) { return; } was = e.scrollTop; e.scrollTop += speed * dt; speed *= Math.pow(0.996, dt); requestAnimationFrame(step); } requestAnimationFrame(step); }

// ---- the keyboard: a tap types, a finger that moves swipes ----
function chain() { var list = [], o = focused; for (; o; o = o.$in) { if (o.$keys) { list.push(o.$keys); } } return list; }
// While the story plays, the phone is inert and no field can have the real focus: then it is the one the app asked for.
function typing() {
  var e = page.inert ? focused && focused.$input : document.activeElement;
  return e && e.tagName === 'INPUT' && screen.contains(e) && (!page.inert || inWindow(e).width) ? e : null;
}
function insert(e, text) {
  var a = e.selectionStart, b = e.selectionEnd;
  if (a === null) { a = b = e.value.length; }
  if (text === null) { if (a === b && a > 0) { a--; } text = ''; }
  e.value = e.value.slice(0, a) + text + e.value.slice(b); try { e.setSelectionRange(a + text.length, a + text.length); } catch (x) { /* passwords */ }
  e.dispatchEvent(new Event('input'));
}
function shortcut(key) {
  var top = screen.querySelector(':scope > .layer'), all = tabs.activeTab.content.el.querySelectorAll('.c'), i, j, o;
  if (top) { return; }
  for (i = 0; i < all.length; i++) { o = all[i].$o; for (j = 0; o && j < o.$shortcuts.length; j++) { if (o.$shortcuts[j].key === key && all[i].offsetParent) { o.$shortcuts[j].triggered(); return; } } }
}
function press(key) {
  var e = typing();
  if (home) { return; }
  if (!e) { if (key.length === 1) { shortcut(key); } return; }
  if (key === 'backspace') { insert(e, null); } else if (key === 'enter') { focused.$submit(); } else { insert(e, key === 'space' ? ' ' : key); }
}
var stroke = null;
function onKeys(ev) { var r = inWindow(frame); return { x: (ev.clientX - r.left) * 1696 / r.width - 128, y: (ev.clientY - r.top) * 2424 / r.height }; }
// the drawing lets touches between the keys through to the strip behind it
[frame, document.getElementById('keys')].forEach(function (area) {
  area.addEventListener('mousedown', function (ev) { ev.preventDefault(); });
  area.addEventListener('pointerdown', function (ev) {
    var key = ev.target.closest('.key'), p = onKeys(ev);
    if (stroke) { return; }
    stroke = { id: ev.pointerId, key: key, x: p.x, y: p.y, moved: false, list: typing() || home ? [] : chain() };
    if (key) { key.classList.add('down'); }
    try { area.setPointerCapture(ev.pointerId); } catch (x) { /* older browsers */ }
    send(stroke.list, 0, p.x, p.y);
  });
  area.addEventListener('pointermove', function (ev) {
    if (!stroke || ev.pointerId !== stroke.id) { return; }
    var p = onKeys(ev); if (Math.abs(p.x - stroke.x) + Math.abs(p.y - stroke.y) > 40) { stroke.moved = true; if (stroke.key) { stroke.key.classList.remove('down'); } }
    send(stroke.list, 1, p.x, p.y);
  });
  area.addEventListener('pointerup', release); area.addEventListener('pointercancel', release);
});
function release(ev) {
  var s = stroke, p; if (!s || ev.pointerId !== s.id) { return; }
  stroke = null; if (s.key) { s.key.classList.remove('down'); } p = onKeys(ev); send(s.list, ev.type === 'pointerup' ? 2 : 3, p.x, p.y);
  if (s.key && !s.moved && ev.type === 'pointerup') { press(s.key.getAttribute('data-key') || s.key.id.replace('key-', '')); }
}

// The Passport has no keys for digits: it shows them on the screen while a field is in use.
numbers = div('numbers', page); numbers.style.display = 'none';
'1234567890,.-'.split('').forEach(function (c) { var b = div('', numbers); b.textContent = c; b.addEventListener('pointerdown', function (ev) { ev.preventDefault(); var e = typing(); if (e) { insert(e, c); } }); });
numbers.addEventListener('mousedown', function (ev) { ev.preventDefault(); });
function digits() { var e = typing(), on = !!e; [].forEach.call(screen.querySelectorAll('.busy'), function (b) { if (b !== e) { b.classList.remove('busy'); } }); if (on) { e.classList.add('busy'); } numbers.style.display = on ? '' : 'none'; screen.classList.toggle('typing', on); }
screen.addEventListener('focusin', function (ev) { ev.target.setAttribute('inputmode', 'none'); digits(); setTimeout(function () { if (ev.target.scrollIntoView) { var s = above(ev.target, function (o) { return o.$scroller; }), r, b; if (s) { r = inWindow(ev.target); b = inWindow(s.el); if (r.bottom > b.bottom) { s.el.scrollTop += (r.bottom - b.bottom) * 1440 / inWindow(screen).width + 20; } } } screen.scrollTop = 0; }, 30); });
screen.addEventListener('focusout', function () { setTimeout(digits, 0); });

// the keyboard of the computer
var inUse = false;
document.addEventListener('pointerdown', function (ev) { inUse = page.contains(ev.target); });
document.addEventListener('keydown', function (ev) {
  var k = ev.key.toLowerCase(), lit = document.getElementById('key-' + (k === ' ' ? 'space' : k)), list, x;
  if (page.inert || (!inUse && !typing())) { return; }
  if (lit) { lit.classList.add('down'); setTimeout(function () { lit.classList.remove('down'); }, 150); }
  if (ev.ctrlKey || ev.metaKey || ev.altKey) { return; }
  if (k === 'escape') { back(); return; }
  if (typing()) { return; }
  if (k === 'arrowleft' || k === 'arrowright') { list = chain(); x = k === 'arrowright' ? -1 : 1; send(list, 0, 700, 0); send(list, 1, 700 + x * 300, 0); send(list, 2, 700 + x * 300, 0); ev.preventDefault(); } else if (k.length === 1) { shortcut(k); }
});
function back() {
  var layers = screen.querySelectorAll(':scope > .layer'), l = layers[layers.length - 1], a;
  if (l && l.$ask) { l.$ask(); } else if (l && l.$sheet) { a = l.$sheet.content.titleBar; if (a && a.dismissAction) { a.dismissAction.triggered(); } } else if (tabs.sidebarState !== 'Hidden') { tabs.sidebarState = 'Hidden'; } else if (tabs.activeTab.content.$back) { tabs.activeTab.content.$back(); }
}

// ---- start, home screen and the buttons beside the phone ----
var LANG0 = (function () { var l = (/[?&]lang=(\w\w)/.exec(location.search) || [])[1] || (navigator.language || 'en').slice(0, 2); return Logic.LANGUAGES.indexOf(l) >= 0 ? l : 'en'; })();
function night() { screen.classList.toggle('night', device.$props.dark.v); document.body.classList.toggle('dark', device.$props.dark.v); }
function launch(lang, saved, shut) {   // saved: go on with these entries. shut: the app asks for the password first, story.js types it
  screen.textContent = ''; home = null; focused = null; tabs = null; painting = [];
  Application = new Obj('Application'); ['awake', 'asleep', 'thumbnail', 'fullscreen', 'sceneChanged'].forEach(function (s) { Application.$signal(s); }); Application.setCover = function (c) { Application.cover = c; };
  storage.$disk = {}; storage.$signal('saved'); reminder.$signal('scheduled'); reminder.$signal('opened');
  Object.keys(device.$props).forEach(function (k) { device.$props[k].subs = device.$props[k].subs.filter(function (b) { return k === 'lang' && b.prop.name === 'rtl'; }); });
  device.$props.dark.paint = night; night();
  device.lang = lang; device.setOption('lockAfter', 0);
  Logic.setLang(lang); Logic.setDark(device.dark);
  storage.$disk['private/kakeibo.json'] = saved || demoState(lang);
  if (shut) { var all = JSON.parse(storage.$disk['private/kakeibo.json']); all.cfg.pinH = '-'; storage.$disk['private/kakeibo.json'] = JSON.stringify(all); }
  app = build({ t: 'main' }, { ids: {}, root: null, outer: null });
  var stage = div('stage', screen); stage.appendChild(app.el);
  flush(); Application.sceneChanged(app);
}
function minimize() {
  if (home) { return; }
  var e = typing(); if (e) { e.blur(); }
  Application.thumbnail();
  home = div('home', screen); var card = div('card', home); div('cover', card).appendChild(Application.cover.content.el); plan(Application.cover.content); div('label', card).textContent = 'Cretum';
  card.$o = { el: card, enabled: true, $in: null, $tap: { tapped: function () { restore(); } } };
}
function restore() { if (home) { var h = home; home = null; screen.removeChild(h); Application.fullscreen(); Application.awake(); } }
function button(id, work) { var b = document.getElementById(id); if (b) { b.addEventListener('click', work); } }
button('do-home', function () { if (home) { restore(); } else { minimize(); } });
button('do-size', function () { real = !real; this.setAttribute('aria-pressed', real); fit(); });
button('do-reset', function () { launch(device.lang); });
launch(LANG0);
window.cretum = { problems: problems, get app() { return app; }, Logic: Logic, device: device, storage: storage, flush: flush, minimize: minimize, restore: restore, launch: launch };
