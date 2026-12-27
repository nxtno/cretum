// Cretum for BlackBerry 10, made by nxtno. MIT license.

// ---- languages: the German text is the key, TEXTS comes from tools/i18n/*.json ----
var LANGUAGES = ['de', 'en', 'es', 'fr', 'it', 'pl', 'ru', 'sw', 'zh', 'th', 'ar'];
var LANGUAGE_NAMES = ['Deutsch', 'English', 'Español', 'Français', 'Italiano', 'Polski', 'Русский', 'Kiswahili', '中文', 'ไทย', 'العربية'];
var GERMAN_MONTHS = MONTHS, GERMAN_DAYS = WD;
NUMFMT.it = ['.', ',']; NUMFMT.sw = NUMFMT.zh = NUMFMT.th = [',', '.']; NUMFMT.pl = NUMFMT.ru = ['\u00a0', ',']; NUMFMT.ar = [',', '.'];
function setLang(lang) {
  LANG = LANGUAGES.indexOf(lang) < 0 ? 'de' : lang;
  MONTHS = GERMAN_MONTHS.map(function (m) { return text(m, LANG); });
  WD = GERMAN_DAYS.map(function (d) { return text(d, LANG); });
  WDL = [WD[6]].concat(WD.slice(0, 6));
}
// for the bindings of the pages: they follow device.lang by themselves. Names given by the user stay as they are.
function text(de, lang) {
  var i = LANGUAGES.indexOf(lang) - 1, all = i < 0 ? null : TEXTS[de];
  if (!all || !TEXTS.hasOwnProperty(de)) { return de; }
  return lang === 'ar' ? '\u200f' + all[i] : all[i];   // the mark starts the line at the right, also before a number or "Pocket"
}
// in Arabic text a mark on both sides keeps the minus and the currency where they belong
var eurPlain = eur;
eur = function (n, digits) { var s = eurPlain(n, digits); return LANG === 'ar' ? '\u200e' + s + '\u200e' : s; };
function put(s, args) { return s.replace(/\{(\d)\}/g, function (m, n) { return args[+n]; }); }
// T('von {0}', x): text in the current language, for everything that is calculated here
function T(de) { return put(text(de, LANG), Array.prototype.slice.call(arguments, 1)); }
// N(n, 'one', 'many'): the translation of "many" may have forms for small and large numbers, separated by |
function N(n, one, many, shown) {
  var single = n === 1 || (LANG === 'fr' && n < 2), forms = text(many, LANG).split('|'), i = 0, d = n % 10, h = n % 100;
  if (single) { return put(text(one, LANG), [shown || n]); }
  if (LANG === 'ru' && d === 1 && h !== 11) { return put(text(one, LANG), [shown || n]); }
  if (LANG === 'ru' || LANG === 'pl') { i = n % 1 || (d >= 2 && d <= 4 && (h < 12 || h > 14)) ? 0 : 1; }   // few | many
  if (LANG === 'ar') { i = n === 2 ? 0 : (h >= 3 && h <= 10 ? 1 : 2); }                                      // two | 3 to 10 | more
  return put(forms[Math.min(i, forms.length - 1)], [shown || n]);
}
// ---- native part (tools/native.js), works on the same state as the HTML app ----
function loadState(text) {
  var s = null, ok = true;
  if (text) { try { s = JSON.parse(text); } catch (e) { s = null; } ok = !!(s && s.bookings && s.shares); }
  state = ok && s ? fillGaps(s) : emptyState(null);
  syncPockets();
  migrateLoaded();
  fillAlltag(state.shares);
  if (state.extra) { fillAlltag(state.extra); }
  followStands();
  readCurrency();
  return ok;
}
// A file from somewhere else may lack whole parts. Loading must not stop halfway because of that.
function fillGaps(s) {
  var full = emptyState(null), k, max = 0;
  for (k in s) { if (s.hasOwnProperty(k) && Array.isArray(s[k])) { s[k].forEach(function (x) { if (x && x.id > max) { max = x.id; } }); } }
  if (!(s.nextId > max)) { s.nextId = max + 1; }
  for (k in full) { if (k !== 'cleared' && full.hasOwnProperty(k) && (s[k] === undefined || (s[k] === null && k !== 'balance'))) { s[k] = full[k]; } }
  for (k in full.shares) { if (full.shares.hasOwnProperty(k)) { s.shares[k] = s.shares[k] || 0; s.extra[k] = s.extra[k] || 0; } }
  return s;
}
function stateJson() { rememberNet(); return JSON.stringify(state); }
// net worth of every month, for the history on the wealth page
function rememberNet() {
  var i, a;
  if (!state.netHist) { state.netHist = {}; }
  state.netHist[thisMonth()] = Math.round(wealth().netto);
  for (i = 0; i < state.assets.length; i++) { a = state.assets[i]; if (hasStand(a)) { a.hist = a.hist || {}; a.hist[thisMonth()] = standNow(a); } }
}
function backupInfo(text) {
  var s = null;
  try { s = JSON.parse(text); } catch (e) { s = null; }
  return s && s.bookings && s.shares ? s.bookings.length : -1;
}
// ---- backups ----
// Automatic ones have exactly this name. The own prefix keeps those of the Android app in the same folder untouched.
var AUTO = /^kakeibo-nativ-auto-\d{4}-\d\d-\d\d\.json$/, AUTO_KEEP = 8;
function autoName() { return 'kakeibo-nativ-auto-' + fileDate() + '.json'; }
// names of a folder: only the automatic ones, the oldest first
function autoFiles(names) {
  var out = [], i;
  for (i = 0; i < names.length; i++) { if (AUTO.test(names[i])) { out.push(names[i]); } }
  return out.sort();
}
function oldBackups(names) { return autoFiles(names).slice(0, -AUTO_KEEP); }
// Once a day, and never without data: a new phone must not push out the backups of the old one.
function backupDue(card, phone) {
  var all = autoFiles(card).concat(autoFiles(phone));
  return (state.bookings.length > 0 || state.incomes.length > 0 || state.income > 0) && all.indexOf(autoName()) < 0;
}
function backupDay(name) { var m = /(\d{4})-(\d\d)-(\d\d)/.exec(name); return m ? +(m[1] + m[2] + m[3]) : 0; }
function areaName(area) { return area === 'sdcard' ? T('SD-Karte') : T('Gerät'); }
// the newest backups of both places, those of one day from the card first
function backupFiles(card, phone) {
  var out = [], add = function (names, area) { for (var i = 0; i < names.length; i++) { out.push({ area: area, name: names[i], day: backupDay(names[i]) }); } };
  add(card, 'sdcard'); add(phone, 'shared');
  return out.sort(function (a, b) { return b.day - a.day || (a.area === b.area ? (a.name < b.name ? -1 : 1) : (a.area === 'sdcard' ? -1 : 1)); });
}
function backupRows(files) { return files.map(function (f, i) { return item(f.day ? dayLabel(f.day) : f.name, areaName(f.area), '', { key: i + 1, detail: f.day ? f.name : '' }); }); }
// Sunday of the week whose routine is done, 0 = still open; no message in the Hub on that day
function doneSunday() { var w = routineWeek(); return weekDone(w.key) ? w.to : 0; }
function reminderLine(on, minutes) { return on ? T('Jeden Sonntag um {0}', pad(Math.floor(minutes / 60)) + ':' + pad(minutes % 60)) : T('Aus'); }
// where and when the last automatic backup was written
function lastBackup(card, phone, ready) {
  var f = backupFiles(autoFiles(card), autoFiles(phone))[0];
  return { value: f ? dayLabel(f.day) : T('noch keine'), line: f ? T('Letzte Sicherung: {0}', dayLabel(f.day)) + ', ' + areaName(f.area) : T('Letzte Sicherung: {0}', T('noch keine')),
    detail: !ready ? T('Keine SD-Karte gefunden, gesichert wird auf dem Gerät.') : (f && f.area === 'shared' ? T('Auf dem Gerät') : T('SD-Karte, Ordner backup')) };
}
function fileDate() { var t = today0(); return t.getFullYear() + '-' + pad(t.getMonth() + 1) + '-' + pad(t.getDate()); }
function todayKey() { return dkey(today0()); }
function thisMonth() { return ymOf(todayKey()); }
function shiftDay(k, n) { var d = kdate(k); d.setDate(d.getDate() + n); return Math.min(dkey(d), todayKey()); }
function moveDay(k, n) { var d = kdate(k); d.setDate(d.getDate() + n); return dkey(d); }   // also into the future
function dayLabel(k) {
  var t = todayKey(), y = shiftDay(t, -1);
  return (k === t ? T('Heute') + ', ' : (k === y ? T('Gestern') + ', ' : '')) + dshort(k) + (ymOf(k) === ymOf(t) ? '' : kdate(k).getFullYear());
}
function row(b) { return { id: b.id, title: T(b.cat), detail: b.note || '', amount: eur(b.amt), day: dshort(b.d), key: b.d }; }
// The only place with colours. green is measured from the BlackBerry calendar; the text colours are darker
// and quieter relatives of it, readable on white and on tiles (checked in test_logic.js).
var BRIGHT = { ok: '#4F6A20', warn: '#775C23', bad: '#944C46', muted: '#606060', '': '#262626', off: '#9A9A96', page: '#FAFAFA',
  green: '#779933', saved: '#C3D49A', bar: '#E5E5E1', line: '#C9C9C3', panel: '#000000', panelBox: '#262626', onPanel: '#B0B0B0', onPanelOff: '#6A6A6A', onPanelGreen: '#A8CC5A',
  button: '#779933', pressed: '#4F6A20', tile: '#F1F1ED', selected: '#DFE7CE', onSelected: '#3C4F1B', track: '#E6E6E0', ringWarn: '#B8995A', ringBad: '#BD7A73',
  noteOpen: '#F6ECB8', noteOpenTop: '#E8D88C', noteSaved: '#DDE8C4', noteSavedTop: '#C3D49A', noteBought: '#F2D8D3', noteBoughtTop: '#DFB4AD' };
var DARK = { ok: '#A8CC5A', warn: '#D6B566', bad: '#E59A93', muted: '#A6A6A2', '': '#F2F2EE', off: '#6E6E6A', page: '#121212',
  green: '#779933', saved: '#C3D49A', bar: '#262626', line: '#454542', panel: '#000000', panelBox: '#262626', onPanel: '#B0B0B0', onPanelOff: '#6A6A6A', onPanelGreen: '#A8CC5A',
  button: '#779933', pressed: '#5C7829', tile: '#242424', selected: '#3C4A22', onSelected: '#DFE7CE', track: '#3A3A38', ringWarn: '#B8995A', ringBad: '#BD7A73',
  noteOpen: '#4A4222', noteOpenTop: '#6E6232', noteSaved: '#36431F', noteSavedTop: '#526632', noteBought: '#4E322E', noteBoughtTop: '#744A44' };
var COLORS = BRIGHT;
// for everything that is calculated here, the pages have to be refreshed afterwards
function setDark(on) { COLORS = on ? DARK : BRIGHT; }
// for the bindings of the pages: they follow device.dark by themselves
function color(name, dark) { return (dark ? DARK : BRIGHT)[name]; }
function tile(units) { return units * 0.9; }   // one size for all tiles
function ringColor(cls) { return cls === 'bad' ? COLORS.ringBad : (cls === 'warn' ? COLORS.ringWarn : COLORS.green); }
// one line for RowList.qml; key makes it tappable, ratio adds a bar
function item(title, value, cls, more) {
  var r = { key: 0, title: title, detail: '', value: value, color: COLORS[cls || ''], ratio: -1 }, k;
  for (k in (more || {})) { if (more.hasOwnProperty(k)) { r[k] = more[k]; } }
  return r;
}

// month for DatePanel.qml: 6 weeks from Monday, key 0 = place outside the month
function monthGrid(ym, future) {
  var y = Math.floor(ym / 100), m = ym % 100 - 1, lead = (new Date(y, m, 1).getDay() + 6) % 7, n = new Date(y, m + 1, 0).getDate(), t = todayKey(), out = [], i, d, k;
  for (i = 0; i < 42; i++) {
    d = i - lead + 1; k = d > 0 && d <= n ? ym * 100 + d : 0;
    out.push({ key: k, text: k ? String(d) : '', open: k > 0 && (future || k <= t), today: k === t });
  }
  return { name: MONTHS[m], year: String(y), later: !!future || ym < ymOf(t), laterYear: !!future || y < Math.floor(t / 10000), days: out };
}
function dayRows(k) {
  var out = [], s = sorted(), i;
  for (i = 0; i < s.length; i++) { if (s[i].d === k) { out.push(item(T(s[i].cat), eur(s[i].amt), '', { key: s[i].id, detail: s[i].note || '' })); } }
  return out;
}
// resolution that applies now: the one from the latest routine; it stays until the next routine is done
function currentVorsatz() {
  var k = routineWeek().key;
  return (weekDone(k) ? state.weeks[k].vorsatz : lastVorsatz(k)) || '';
}
function overview() {
  var c = calc();
  return { month: ymName(thisMonth()), ampel: c.ampel, hasPlan: c.basis > 0, dayFree: eur(c.dayFree), dayBad: c.dayFree < 0,
    weekFree: eur(c.weekFree, 0), monthRest: eur(c.aRest, 0), progress: c.monthDone,
    dayCount: T('Tag {0} von {1}', c.day, c.daysInMonth) + ' · ' + N(c.daysInMonth - c.day, 'noch {0} Tag', 'noch {0} Tage'),
    hasBalance: c.hasBal, account: c.hasBal ? eur(c.verf, 0) : T('Kontostand fehlt'), accountBad: c.hasBal && c.verf < 0, monthName: MONTHS[c.t.getMonth()], vorsatz: currentVorsatz(), hint: hint(c) };
}

// ---- time travel: the overview as it was at the end of a past day ----
// The state as of a day: only what was entered up to it. The lists are new, everything else is shared with the
// real state, so nothing in it may be changed and it is never saved.
function stateOf(day) {
  var s = {}, ym = ymOf(day), mo = state.months[ym], k;
  function known(x) { return x.d <= day; }
  for (k in state) { if (state.hasOwnProperty(k)) { s[k] = state[k]; } }
  s.bookings = state.bookings.filter(known); s.incomes = state.incomes.filter(known); s.deposits = state.deposits.filter(known);
  s.weeks = {};
  for (k in state.weeks) { if (state.weeks.hasOwnProperty(k) && (state.weeks[k].at || +k) <= day) { s.weeks[k] = state.weeks[k]; } }
  s.balance = balanceOf(day);
  // the planned net income may have changed since; a closed month without other income still knows it
  if (mo && mo.closed && mo.snap && incomeMonth(ym) === 0) { s.income = mo.snap.einnahmen; }
  return s;
}
// the last balance entered up to that day, null = not known any more
function balanceOf(day) {
  var hist = state.balanceHist || {}, best = 0, k;
  if (state.balance && state.balance.d <= day) { return state.balance; }
  for (k in hist) { if (hist.hasOwnProperty(k) && +k <= day && +k > best) { best = +k; } }
  return best ? { d: best, amt: hist[best] } : null;
}
// Runs work() as if the day was today. The real state and the real date always come back, also after an error.
function asOf(day, work) {
  var real = state, date = window.KK_TODAY, kept = held;
  if (!day || day >= todayKey()) { return work(); }
  try {
    state = stateOf(day); held = {};
    window.KK_TODAY = Math.floor(day / 10000) + '-' + Math.floor(day / 100) % 100 + '-' + day % 100;
    return work();
  } finally { state = real; held = kept; window.KK_TODAY = date; }
}
// Everything on the overview, day 0 = today. In the past there are no tasks, and the account only shows if it is known.
function overviewOf(day) {
  var now = todayKey(), past = day > 0 && day < now, o;
  day = past ? day : now;
  o = asOf(day, function () { var r = overview(); r.lines = burnLines(); r.week = weekView(0); r.rows = dayRows(day); return r; });
  o.past = past; o.day = day; o.dayTitle = past ? dayLabel(day) : T('Heute');
  o.freeTitle = past ? T('Frei am {0}', dfull(day).substr(0, Math.floor(day / 10000) === thisYear() ? 6 : 10)) : T('Heute frei');
  o.weekTitle = past ? T('In der Woche noch') : T('Diese Woche noch');
  if (past) { o.hint = []; o.week.title = weekTitle(weeksBackTo(day)); o.pastText = T('Stand am Abend des {0}', dfull(day)); }
  return o;
}
// The arrows of the overview keep the weekday: a week earlier or later, 0 = today again.
function weekStep(day, weeks) { var k = moveDay(day || todayKey(), 7 * weeks); return k < todayKey() ? k : 0; }

// the week strip of the overview, back = how many weeks ago; amounts are Alltag only, like the daily budget
function weekView(back) {
  var t = today0(), wd = (t.getDay() + 6) % 7, days = [], sum = 0, per = {}, i, d, k, b, ci, w;
  for (i = 0; i < state.bookings.length; i++) {
    b = state.bookings[i]; ci = catInfo(b.cat);
    if (!ci || ci[1] === 'Alltag') { per[b.d] = (per[b.d] || 0) + b.amt; }
  }
  for (i = 0; i < 7; i++) {
    d = new Date(t.getFullYear(), t.getMonth(), t.getDate() - wd + i - 7 * back); k = dkey(d);
    if (i === 0) { w = { mon: d }; }
    if (i === 6) { w.sun = d; }
    sum += per[k] || 0;
    days.push({ key: k, name: WD[i], day: '' + d.getDate(), future: d > t, today: k === dkey(t),
      amount: per[k] ? '' + Math.round(per[k]) : (d > t ? '' : (state.noSpend[k] ? '0' : '–')) });
  }
  return { title: weekTitle(back), info: weekLabel(w) + ' · ' + T('Alltag') + ' ' + eur(sum, 0), days: days, week: T('KW {0}', weekNumber(w.mon)) };
}
function weekTitle(back) { return back === 0 ? T('Diese Woche') : (back === 1 ? T('Letzte Woche') : N(back, 'Vor {0} Woche', 'Vor {0} Wochen')); }
// ISO week: the week of the year that holds its Thursday
function weekNumber(monday) {
  var thu = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 3), jan = new Date(thu.getFullYear(), 0, 1);
  return 1 + Math.floor(Math.round((thu - jan) / DAY) / 7);
}
function weeksBackTo(k) {
  var t = today0(), d = kdate(k);
  return Math.max(0, Math.round((new Date(t.getFullYear(), t.getMonth(), t.getDate() - (t.getDay() + 6) % 7) - new Date(d.getFullYear(), d.getMonth(), d.getDate() - (d.getDay() + 6) % 7)) / DAY / 7));
}

// all categories in three groups, one per segment of CategoryPicker.qml
var GROUPS = ['Alltag', 'Fixkosten', 'Sparen'];
function groupOf(cat) { var ci = catInfo(cat), p = ci ? ci[1] : 'Alltag'; return p === 'Alltag' ? 0 : (p === 'Fixkosten' ? 1 : 2); }
function groupNames(g) {
  var names = [], i;
  for (i = 0; i < CATS.length; i++) { if (groupOf(CATS[i][0]) === g && !isHidden(CATS[i][0])) { names.push(CATS[i][0]); } }
  return names.sort(function (a, b) { return T(a).localeCompare(T(b)); });
}
function findBooking(id) { for (var i = 0; i < state.bookings.length; i++) { if (state.bookings[i].id === id) { return state.bookings[i]; } } return null; }
// An amount as it is typed: "3.999,50", "-3999", "\u221220 €". A minus may come from any keyboard. A point or comma before
// exactly three last digits separates thousands. NaN = not a number.
function amountOf(text) {
  var s = String(text === null || text === undefined ? '' : text).split(CUR).join('').replace(SIGNS, '').replace(/[\u2212\u2013]/g, '-');
  if (/^-?[1-9]\d{0,2}(\.\d{3})+(,\d*)?$/.test(s) || /^-?[1-9]\d{0,2}(,\d{3})+(\.\d*)?$/.test(s)) {
    s = s.replace(s.charAt(s.search(/[.,]/)) === '.' ? /\./g : /,/g, '');
  }
  s = s.replace(',', '.');
  return /^-?(\d+\.?\d*|\.\d+)$/.test(s) ? Math.round(s * 100) / 100 : NaN;
}
parseAmount = function (text) { return Math.max(0, amountOf(text) || 0); };   // only above 0, everything else is 0
function amountText(n) { return n.toFixed(n % 1 ? 2 : currency().decimals).replace('.', NUMFMT[LANG][1]); }
function closedText(k) { return monthClosed(ymOf(k)) ? T('{0} ist abgeschlossen. Unter Sonntag wieder öffnen.', ymName(ymOf(k))) : ''; }
// what is left today after this booking: calculated as if it were saved, so it is right for every day and every Pocket
function afterText(id, amtText, cat, k) {
  var amt = amountOf(amtText), old = id ? findBooking(id) : null, books = state.bookings, v;
  state.bookings = books.filter(function (b) { return b !== old; });
  if (amt) { state.bookings.push({ id: old ? old.id : state.nextId, d: k, cat: cat, amt: amt }); }
  try { v = calc().dayFree; } finally { state.bookings = books; }
  return eur(v);
}
// returns an error text, or '' when the booking was stored in state
function saveBooking(id, amtText, cat, note, k) {
  var amt = amountOf(amtText), ci = catInfo(cat);
  if (!amt) { return T('Betrag fehlt, z. B. 12,50.'); }
  if (!ci) { return T('Tippe eine Kategorie an.'); }
  if (amt < 0 && groupOf(cat) !== 2) { return T('Ein Minus geht nur bei Spar-Kategorien, damit nimmst du Geld heraus.'); }
  return putBooking(id, amt, cat, note, k);
}
// Every booking is written here, no matter on which page it was made.
function putBooking(id, amt, cat, note, k) {
  var ci = catInfo(cat), old = id ? findBooking(id) : null, bl = closedText(k) || (old ? closedText(old.d) : '');
  if (bl) { return bl; }
  if (old) { old.amt = amt; old.cat = ci[0]; old.note = note || ''; old.d = k; }
  else { state.bookings.push({ id: id || nextId(), d: k, cat: ci[0], amt: amt, note: note || '' }); }
  delete state.noSpend[k];
  return '';
}
function deleteBooking(id) {
  var b = findBooking(id);
  if (!b) { return ''; }
  if (closedText(b.d)) { return closedText(b.d); }
  state.bookings.splice(state.bookings.indexOf(b), 1);
  return '';
}
// ---- list of bookings with search and filter; same rules as the filter of the HTML app ----
var AMOUNTS = ['Alle', 'bis 10', '10–50', '50–100', 'über 100'], AMOUNT_FROM = [0, 0, 10, 50, 100], AMOUNT_TO = [1e9, 10, 50, 100, 1e9];
var ORDERS = ['neueste zuerst', 'älteste zuerst', 'höchste zuerst', 'kleinste zuerst'];
// period 0 = month, 1 = year, 2 = everything; pocket '' = all; amount and order are indexes of the lists above
function makeFilter(words, pocket, amount, period, order) { return { words: trimmed(words), pocket: pocket, amount: amount, period: period, order: order }; }
function filterPockets() { return ['Alle'].concat(POCKETS.map(function (p) { return p[0]; }).filter(function (n) { return n !== 'Investieren'; })); }   // money for Investieren is a deposit, not a booking
function fits(b, f, words) {
  var ci = catInfo(b.cat), text, i;
  if (f.pocket && (ci ? ci[1] : 'Alltag') !== f.pocket) { return false; }
  if (f.amount && (Math.abs(b.amt) < AMOUNT_FROM[f.amount] || Math.abs(b.amt) >= AMOUNT_TO[f.amount])) { return false; }
  text = (b.cat + ' ' + T(b.cat) + ' ' + (b.note || '') + ' ' + b.amt.toFixed(2) + ' ' + amountText(b.amt) + ' ' + dshort(b.d)).toLowerCase();
  for (i = 0; i < words.length; i++) { if (text.indexOf(words[i]) < 0) { return false; } }
  return true;
}
function filterText(f) {
  var out = [];
  if (f.words) { out.push('„' + f.words + '“'); }
  if (f.pocket) { out.push(T(f.pocket)); }
  if (f.amount) { out.push(T(AMOUNTS[f.amount]) + ' ' + CUR); }
  if (f.order) { out.push(T(ORDERS[f.order])); }
  return out.join(' · ');
}
function bookingList(ym, f) {
  var s = sorted(), out = [], sum = 0, y = Math.floor(ym / 100), words = f.words ? f.words.toLowerCase().split(/\s+/) : [], i, k, r;
  if (f.order === 1) { s.reverse(); }
  if (f.order > 1) { s.sort(function (a, b) { return f.order === 2 ? b.amt - a.amt : a.amt - b.amt; }); }
  for (i = 0; i < s.length; i++) {
    k = ymOf(s[i].d);
    if ((f.period === 0 && k !== ym) || (f.period === 1 && Math.floor(k / 100) !== y) || !fits(s[i], f, words)) { continue; }
    r = row(s[i]);
    if (f.period === 2) { r.day = dfull(s[i].d); }
    out.push(r); sum += s[i].amt;
  }
  return { title: f.period === 0 ? ymName(ym) : (f.period === 1 ? T('Jahr {0}', y) : T('Alle Buchungen')), rows: out, sum: eur(sum), active: filterText(f),
    info: out.length ? N(out.length, '{0} Buchung', '{0} Buchungen') + ', ' + eur(sum) : T('Keine Buchungen') };
}
function monthBookings(ym) { return bookingList(ym, makeFilter('', '', 0, 0, 0)); }

// first row of a day in the list (newest first); without bookings on that day the next older one
function rowOfDay(rows, k) {
  for (var i = 0; i < rows.length; i++) { if (rows[i].key <= k) { return i; } }
  return rows.length - 1;
}

// most important open task for the overview, same order as in the HTML app; key 1 opens the Sunday page, 2 the wish list
function hint(c) {
  var w = routineWeek(), n = wishCounts().decide, mc = monthToClose();
  if (!c.basis) { return []; }
  if (!weekDone(w.key)) { return [item(T('Sonntags-Routine offen'), T('>'), 'warn', { key: 1, detail: T('Woche {0}', weekLabel(w)) })]; }
  if (n) { return [item(T('Warteliste: {0} zu entscheiden', n), T('>'), 'warn', { key: 2, detail: T('Wartezeit ist um') })]; }
  if (mc) { return [item(T('Monatsabschluss offen'), T('>'), 'warn', { key: 3, detail: ymName(mc) })]; }
  return [];
}

// ---- Pockets ----
// "100 %" only stands for exactly reached: 99.6 is 99, 100.4 is 101
function exactPercent(x) {
  var n = Math.round(x * 100);
  return x < 0.99999 ? Math.min(99, n) : (x > 1.00001 ? Math.max(101, n) : 100);
}
function progressText(x) { return pct(exactPercent(x) / 100); }
// Ring, percentage and amounts all show the same: what is in the Pocket after everything that was taken out.
// Money that was saved and then taken out has not to be saved again, so the status names it instead of "open".
function pocketItem(n, c) {
  var plan = c.soll[n], r = plan ? Math.max(0, c.ist[n] / plan) : (c.st[n] === 'ROT' ? 1 : 0), s = c.st[n], out = c.put ? c.put[n] - c.ist[n] : 0;
  var taken = s === 'ERLEDIGT' && out > 0.004 && c.ist[n] < plan - 0.004;
  return { name: n, ratio: r, percent: plan || Math.abs(c.ist[n]) < 0.005 ? exactPercent(r) + ' %' : '–', color: COLORS[taken ? 'muted' : stClass(s)], ring: ringColor(stClass(s)),
    status: taken ? T('{0} entnommen', eur(out, 0)) : T(stLabel(s)),
    mark: n === 'Alltag' ? c.day / c.daysInMonth : 0, amounts: eur(c.ist[n], 0) + ' / ' + eur(c.soll[n], 0) };
}
function pockets() {
  var c = calc(), list = [], i;
  for (i = 0; i < POCKETS.length; i++) { list.push(pocketItem(POCKETS[i][0], c)); }
  return { month: ymName(thisMonth()), list: list,
    hint: T('Strich am Alltag-Ring = heute (Tag {0} von {1})', c.day, c.daysInMonth),
    facts: [item(T('Status'), T(c.ampel), ampelClass(c.ampel)), item(T('Sparquote'), pct(c.sparquote)), item(T('Abos noch offen'), eur(c.abosOpen, 0)), item(T('Konto verfügbar'), c.hasBal ? eur(c.verf, 0) : '–')] };
}
function pocketSum(n, ym) {
  var s = 0, i, ci;
  for (i = 0; i < state.bookings.length; i++) { ci = catInfo(state.bookings[i].cat); if ((ci ? ci[1] : 'Alltag') === n && ymOf(state.bookings[i].d) === ym) { s += state.bookings[i].amt; } }
  return n === 'Investieren' ? s + invMonth(ym) : s;
}
function pocketDetail(n) {
  var c = calc(), p = pocketItem(n, c), ym = thisMonth(), per = {}, list = [], cats = [], months = [], mx = c.soll[n], i, k, v, m;
  for (i = 0; i < state.bookings.length; i++) {
    var b = state.bookings[i], ci = catInfo(b.cat);
    if ((ci ? ci[1] : 'Alltag') === n && ymOf(b.d) === ym) { per[b.cat] = (per[b.cat] || 0) + b.amt; }
  }
  for (k in per) { if (per.hasOwnProperty(k)) { list.push([k, per[k]]); } }
  list.sort(function (a, b) { return b[1] - a[1]; });
  // the page has room for 9 rows, the smallest categories are added up in the last one
  if (list.length > 9) { v = list.splice(8); m = 0; for (i = 0; i < v.length; i++) { m += v[i][1]; } list.push([T('Weitere {0}', v.length), m]); }
  m = 0; for (i = 0; i < list.length; i++) { m += Math.max(0, list[i][1]); }
  for (i = 0; i < list.length; i++) { v = list[i][1] > 0 ? list[i][1] / m : 0; cats.push(item(T(list[i][0]) + (v ? ' · ' + pct(v) : ''), eur(list[i][1]), '', { ratio: v })); }
  if (n === 'Investieren' && invMonth(ym)) { cats.push(item(T('Einzahlungen (Wohlstand)'), eur(invMonth(ym)))); }
  for (i = 0; i < 6; i++) { m = addMonths(ym, -i); v = pocketSum(n, m); k = monthStats(m).soll[n]; months.push([m, v, k]); mx = Math.max(mx, v, k); }
  p.months = [];
  mx = mx || 1; k = POCKETS.some(function (x) { return x[0] === n && (x[1] === 'Sparen' || x[1] === 'Ruecklage'); });
  for (i = 5; i >= 0; i--) {   // for savings a lot is good
    m = months[i][0]; v = months[i][1]; b = months[i][2];   // each month against its own plan
    p.months.push(column(monthLetter(m), v, b, mx, !k && v > b + 0.004 ? COLORS.ringBad : COLORS.green, ymName(m) + ': ' + T('{0} von {1}', eur(v, 0), eur(b, 0))));
  }
  p.cats = cats;
  p.info = T('von {0}', eur(c.soll[n])) + ' · ' + T('{0} % vom Netto', state.shares[n] || 0) + (c.extras ? ' + ' + T('{0} % der Extras', state.extra[n] || 0) : '');
  p.spent = eur(c.ist[n]);
  return p;
}

// ---- Sunday routine ----
function sunday() {
  var w = routineWeek(), done = weekDone(w.key), n = serie(), wk = state.weeks[w.key], v = currentVorsatz(), mc = monthToClose();
  var strip = [], months = [], k, i, d, e, budget, mx, sn;
  budget = {}; mx = 1;
  // every day has the everyday money of its own month, so a bonus of this month does not change the weeks before
  function planOf(from) {
    var sum = 0, j, x, m;
    for (j = 0; j < 7; j++) {
      x = new Date(from.getFullYear(), from.getMonth(), from.getDate() + j); m = ymOf(dkey(x));
      if (budget[m] === undefined) { budget[m] = (monthStats(m).soll.Alltag || 0) / new Date(x.getFullYear(), x.getMonth() + 1, 0).getDate(); }
      sum += budget[m];
    }
    return sum;
  }
  for (i = 7; i >= 0; i--) {
    d = new Date(w.mon.getFullYear(), w.mon.getMonth(), w.mon.getDate() - 7 * i); e = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 6);
    strip.push({ w: { mon: d, sun: e }, v: weekStats({ from: dkey(d), to: dkey(e) }).alltag, plan: planOf(d), done: weekDone(dkey(d)) }); mx = Math.max(mx, strip[strip.length - 1].v, strip[strip.length - 1].plan);
  }
  strip = strip.map(function (x) { return column((x.done ? '✓ ' : '') + weekNumber(x.w.mon), x.v, x.plan, mx, x.v > x.plan + 0.004 ? COLORS.ringBad : COLORS.green, T('Woche {0}', weekLabel(x.w)) + ': ' + T('{0} von {1}', eur(x.v, 0), eur(x.plan, 0))); });
  for (k in state.months) { if (state.months.hasOwnProperty(k) && state.months[k].closed) { months.push(+k); } }
  months.sort(function (a, b) { return b - a; });
  for (i = 0; i < months.length; i++) {
    sn = state.months[months[i]].snap || {};
    months[i] = item(ymName(months[i]), sn.ok ? 'OK' : '–', sn.ok ? 'ok' : 'warn', { key: months[i], detail: T('gespart') + ' ' + eur(sn.gespart || 0, 0) + ' / ' + eur(state.months[months[i]].goal || 0, 0) });
  }
  return { week: T('Woche {0}', weekLabel(w)), done: done, status: done ? T('Erledigt') : T('Offen'), color: COLORS[done ? 'ok' : 'warn'],
    detail: done ? T('am {0}', dfull(wk.at)) : (ratings().length ? T('6 Schritte, etwa 10 Minuten') : T('5 Schritte, etwa 10 Minuten')), serie: N(n, '{0} Woche in Folge', '{0} Wochen in Folge'),
    vorsatz: v ? T('Vorsatz: {0}', v) : '', weeks: strip,
    toClose: mc, toCloseText: mc ? T('{0} abschließen', ymName(mc)) : '', months: months };
}
var STEPS = ['Belege der Woche', 'Einnahmen', 'Kontostand', 'Woche im Blick', 'War es das wert?', 'Die 4 Kakeibo-Fragen'];   // the fifth only with something to rate
function stepReceipts() {
  var w = routineWeek(), ws = weekStats(w), rows = [], empty = 0, i, d, k;
  for (i = 0; i < 7; i++) {
    d = new Date(w.mon.getFullYear(), w.mon.getMonth(), w.mon.getDate() + i); k = dkey(d);
    if (dayHasBookings(k)) { rows.push(item(dshort(k), eur(ws.days[k] || 0), '', { key: k })); }
    else if (state.noSpend[k]) { rows.push(item(dshort(k), T('nichts ausgegeben'), 'ok', { key: k })); }
    else { rows.push(item(dshort(k), T('leer'), 'warn', { key: k })); empty++; }
  }
  return { rows: rows, empty: empty, text: T('Woche {0}', weekLabel(w)) + ': ' + (empty ? N(empty, '{0} Tag ist noch leer. Tippe zum Nachtragen.', '{0} Tage sind noch leer. Tippe zum Nachtragen.') : T('alle 7 Tage erfasst.')), color: COLORS[empty ? 'warn' : 'ok'] };
}
// marks every empty day of the routine week as "nothing spent"
function fillNoSpend() {
  var r = stepReceipts().rows, i;
  for (i = 0; i < r.length; i++) { if (!dayHasBookings(r[i].key)) { state.noSpend[r[i].key] = 1; } }
}
function toggleNoSpend(k) { if (state.noSpend[k]) { delete state.noSpend[k]; } else { state.noSpend[k] = 1; } }
function dayHasBookings(k) { for (var i = 0; i < state.bookings.length; i++) { if (state.bookings[i].d === k) { return true; } } return false; }
function stepIncome() {
  var c = calc(), rows = [], s = state.incomes.slice().sort(function (a, b) { return b.d - a.d || b.id - a.id; }), i;
  for (i = 0; i < s.length; i++) { if (ymOf(s[i].d) === thisMonth()) { rows.push(item(T(s[i].art), eur(s[i].amt), '', { key: s[i].id, detail: dshort(s[i].d) + (s[i].note ? '  ' + s[i].note : '') })); } }
  return { head: [item(T('Gehalt') + ' ' + MONTHS[c.t.getMonth()], c.salary ? eur(c.salary) : T('fehlt'), c.salary ? 'ok' : 'warn'), item(T('Extras'), eur(c.extras))], rows: rows,
    text: c.salary ? '' : T('Ohne Gehalt rechnet die App mit dem Plan-Netto.') };
}
function stepBalance() {
  var b = state.balance, c = calc(), old = !b || !b.amt || b.d < routineWeek().from;
  return { text: b && b.amt ? T('Zuletzt: {0} am {1}', eur(b.amt), dfull(b.d)) + (old ? '. ' + T('Bitte aktualisieren.') : '') : T('Noch nicht eingetragen.'), color: COLORS[old ? 'warn' : 'muted'],
    rows: c.hasBal ? [item(T('Konto verfügbar'), eur(c.verf, 0), c.verf < 0 ? 'bad' : '', { detail: T('Konto minus offene Abos, Fixkosten und Spar-Pockets') })] : [] };
}
function saveBalance(text) {
  var v = parseAmount(text);
  if (!v) { return T('Bitte den Kontostand eintippen, z. B. 512,30.'); }
  // the old ones are kept for the overview of past days
  if (!state.balanceHist) { state.balanceHist = {}; }
  if (state.balance && state.balance.amt) { state.balanceHist[state.balance.d] = state.balance.amt; }
  state.balance = { d: todayKey(), amt: v, id: state.nextId }; state.balanceHist[todayKey()] = v;
  return '';
}
function pillarRows(p) {
  var n = ['Notwendig', 'Wunsch', 'Kultur', 'Unerwartet'], sum = 0, out = [], i, r;
  for (i = 0; i < 4; i++) { sum += p[n[i]] || 0; }
  for (i = 0; i < 4; i++) { r = sum ? (p[n[i]] || 0) / sum : 0; out.push(item(T(n[i]), eur(p[n[i]] || 0, 0) + ' · ' + pct(r), '', { ratio: r })); }
  return out;
}
function stepWeek() {
  var c = calc(), ws = weekStats(routineWeek()), st = [item(T('Gesamtstatus'), T(c.ampel), ampelClass(c.ampel))], w = wishCounts().decide, i, n, sums;
  for (i = 0; i < POCKETS.length; i++) { n = POCKETS[i][0]; if (c.st[n]) { st.push(item(T(n), T(stLabel(c.st[n])), stClass(c.st[n]))); } }
  sums = [item(T('Alltag diese Woche'), eur(ws.alltag)), item(T('Ausgaben gesamt'), eur(ws.all), '', { detail: T('ohne Sparen') }), item(T('Wochenbudget ab jetzt'), eur(c.weekV2, 0)), item(T('Abos in den nächsten 7 Tagen'), eur(c.abosWeek, 0))];
  if (w) { sums.push(item(T('Warteliste'), T('{0} zu entscheiden', w), 'warn')); }
  if (c.cancelSoon) { sums.push(item(T('Kündigungsfristen in 30 Tagen'), '' + c.cancelSoon, 'warn')); }
  return { sums: sums, status: st, pillars: pillarRows(ws.pillars) };
}
function stepQuestions() {
  var w = routineWeek(), ms = monthStats(thisMonth()), ws = weekStats(w), v = lastVorsatz(w.key);
  return { have: [item(T('Einnahmen') + ' ' + ymName(ms.ym), eur(ms.einnahmen, 0), '', { detail: ms.planOnly ? T('noch Plan-Netto, Gehalt fehlt') : '' })],
    goal: '' + Math.round(ms.goal), saved: [item(T('Bisher gespart'), eur(ms.gespart, 0), ms.gespart >= ms.goal ? 'ok' : '', { ratio: ms.goal ? Math.max(0, ms.gespart / ms.goal) : 0, detail: T('Vorschlag aus den Pockets: {0}', eur(ms.goalDefault, 0)) })],
    spent: [item(T('Diesen Monat'), eur(ms.ausgaben, 0), '', { detail: T('Fixkosten + Alltag') }), item(T('In der Woche'), eur(ws.all, 0))],
    better: [item(T('Wunsch-Anteil der Woche'), pct(ws.wunschPct), ws.wunschPct > 0.3 ? 'warn' : '')].concat(v ? [item(T('Letzter Vorsatz'), '', '', { detail: v })] : []),
    vorsatz: (state.weeks[w.key] || {}).vorsatz || '' };
}
function trim(s) { return String(s || '').replace(/^\s+|\s+$/g, ''); }
function finishRoutine(goal, vorsatz) {
  var w = routineWeek(), ym = thisMonth(), g = parseAmount(goal);
  if (!state.months[ym]) { state.months[ym] = {}; }
  if (g) { state.months[ym].goal = g; }
  state.weeks[w.key] = { done: 1, at: todayKey(), vorsatz: trim(vorsatz) };
  state.lastBackup = { d: todayKey(), name: autoName(), auto: 1 };   // the HTML app shows it
}

// ---- income ----
function findIncome(id) { for (var i = 0; i < state.incomes.length; i++) { if (state.incomes[i].id === id) { return state.incomes[i]; } } return null; }
function saveIncome(id, amtText, art, note, k) {
  var amt = parseAmount(amtText), old = id ? findIncome(id) : null;
  if (!amt) { return T('Betrag fehlt, z. B. 12,50.'); }
  if (INCOME_ARTS.indexOf(art) < 0) { return T('Tippe eine Art an.'); }
  if (old) { old.amt = amt; old.art = art; old.d = k; old.note = note; }
  else { state.incomes.push({ id: nextId(), d: k, art: art, amt: amt, note: note || '' }); }
  return '';
}
function deleteIncome(id) { var b = findIncome(id); if (b) { state.incomes.splice(state.incomes.indexOf(b), 1); } return ''; }

// ---- month close ----
function monthView(ym) {
  var mo = state.months[ym] || {}, closed = !!mo.closed, ms = monthStats(ym), v = closed && mo.snap ? mo.snap : ms, goal = closed ? mo.goal || 0 : ms.goal;
  var rest = v.einnahmen - v.ausgaben - v.gespart;
  return { title: ymName(ym), closed: closed, goal: '' + Math.round(goal), review: mo.rueck || '',
    facts: [item(T('Einnahmen'), eur(v.einnahmen, 0)), item(T('Ausgaben'), eur(v.ausgaben, 0), '', { detail: T('Fixkosten + Alltag') }),
      item(T('Gespart'), eur(v.gespart, 0) + ' / ' + eur(goal, 0), v.gespart >= goal ? 'ok' : 'warn', { ratio: goal ? Math.max(0, v.gespart / goal) : 0 }),
      rest >= 0 ? item(T('Rest'), eur(rest, 0)) : item(T('Mehr ausgegeben als eingenommen'), eur(-rest, 0), 'bad')],
    pillars: pillarRows(v.pillars) };
}
function closeMonth(ym, goalText, review) {
  var ms = monthStats(ym), g = parseAmount(goalText) || ms.goal;
  state.months[ym] = { closed: 1, at: todayKey(), goal: g, rueck: trim(review),
    snap: { einnahmen: ms.einnahmen, gespart: ms.gespart, ausgaben: ms.ausgaben, pillars: ms.pillars, ok: ms.gespart >= g - 0.004 } };
}
function reopenMonth(ym) { state.months[ym].closed = 0; }

// ---- PIN: same rule and same hash as the HTML app, so a loaded backup keeps its PIN ----
function hasPin() { return !!state.cfg.pinH; }
function pinFits(text) { return hasPin() && pinHash(String(text).replace(/\s/g, '')) === state.cfg.pinH; }
// The keyboard of the phone types digits like in a number field of BB10: Q W E R = 0 1 2 3, S D F = 4 5 6, X C V = 7 8 9.
// code: key of a KeyEvent, a character or one of the KEYCODE_ values of the system
function pinKey(code) {
  var c, at;
  if (code === 0xF008 || code === 8) { return 'back'; }
  if (code === 0xF00D || code === 0xF08D || code === 13 || code === 10) { return 'enter'; }
  if (!(code > 32 && code < 127)) { return ''; }
  c = String.fromCharCode(code).toLowerCase(); at = 'qwersdfxcv'.indexOf(c);
  return at >= 0 ? String(at) : (c >= '0' && c <= '9' ? c : '');
}
function pinShown(digits, seen) { return seen ? digits : digits.replace(/./g, '●'); }
function setPin(pin, again) {
  if (!/^[0-9]{4,8}$/.test(pin)) { return T('Die PIN braucht 4 bis 8 Ziffern.'); }
  if (pin !== again) { return T('Die beiden PINs sind verschieden.'); }
  state.cfg.pinH = pinHash(pin); return '';
}
function removePin() { delete state.cfg.pinH; }
// a loaded backup without a PIN must not switch off the lock of this phone
function importState(text) {
  var pin = state.cfg.pinH, ok = loadState(text);
  if (ok && pin) { state.cfg.pinH = pin; }
  return ok;
}

// ---- subscriptions: they count for "Verfügbar", the debit itself is booked like any other expense ----
function findAbo(id) { for (var i = 0; i < state.abos.length; i++) { if (state.abos[i].id === id) { return state.abos[i]; } } return null; }
// The debits of this month over their days, several on one day stand on each other: a full dot was debited, a ring
// comes later. The seven parts of the scale stand for five days each, so day 1 and day 31 stay away from the edges.
// 0.256 days = the border of paintLines() at the full width of the page.
function debitLine(c) {
  var g, days = {}, most = 1, size, high, i, k, a, f, d, y;
  for (i = 0; i < state.abos.length; i++) {
    a = state.abos[i]; f = kdate(a.first); k = (c.t.getFullYear() - f.getFullYear()) * 12 + c.t.getMonth() - f.getMonth();
    if (k < 0 || k % a.every) { continue; }
    d = Math.min(c.daysInMonth, f.getDate()); days[d] = (days[d] || 0) + 1; most = Math.max(most, days[d]);
  }
  // y in pixels: the line lies 8 above the border, so that the dots on it are not cut off
  high = Math.min(144, 60 + 30 * most) - 28; size = Math.min(28, high / (most - 0.2) - 2);
  g = plot(-1.5 + 0.256, 33.5 - 0.256, -8, high); g.space = (high + 28) / 12;
  g.add([0, 0], [c.daysInMonth + 1, 0], COLORS.line, 5);
  g.add([c.day, 0], [c.day, high], COLORS.muted, 4);
  for (d = 1; d <= c.daysInMonth; d++) {
    for (i = 0; i < (days[d] || 0); i++) {
      y = i * (size + 2); g.add([d, y], [d, y], COLORS.green, size);
      if (d > c.day) { g.add([d, y], [d, y], COLORS.page, size * 0.62); }
    }
  }
  return g;
}
function abos() {
  var c = calc(), t = c.t, list = [], rows = [], facts, i, a, days, late, max = 1, g = { lines: [] }, scale = [];
  for (i = 0; i < state.abos.length; i++) { list.push([state.abos[i], aboNext(state.abos[i], t)]); }
  list.sort(function (x, y) { return x[1] - y[1]; });
  for (i = 0; i < state.abos.length; i++) { max = Math.max(max, state.abos[i].amt * 12 / state.abos[i].every); }
  if (state.abos.length) {
    g = debitLine(c);
    for (i = 1; i <= c.daysInMonth; i += 5) { scale.push(i + '.'); }
    while (scale.length < 7) { scale.push(''); }
  }
  for (i = 0; i < list.length; i++) {
    a = list[i][0]; days = Math.round((list[i][1] - t) / DAY);
    late = a.cancel && a.cancel >= dkey(t) && Math.round((kdate(a.cancel) - t) / DAY) <= 30;
    rows.push(item(a.name, eur(a.amt), late ? 'warn' : '', { key: a.id, ratio: a.amt * 12 / a.every / max,
      detail: T(intervalName(a.every)) + ' · ' + dshort(dkey(list[i][1])) + ' (' + (days === 0 ? T('heute') : days === 1 ? T('morgen') : N(days, 'in {0} Tag', 'in {0} Tagen')) + ')' + (a.cancel ? ' · ' + T('kündbar bis {0}', dfull(a.cancel)) : '') }));
  }
  facts = [item(T('Pro Monat'), eur(c.abosMonth)), item(T('Diesen Monat noch fällig'), eur(c.abosOpen)), item(T('In den nächsten 7 Tagen'), eur(c.abosWeek))];
  if (c.cancelSoon) { facts.push(item(T('Kündigungsfrist in 30 Tagen'), c.cancelSoon + 'x', 'warn')); }
  return { facts: facts, rows: rows, lines: g.lines, scale: scale, space: g.space || 0 };
}
function aboForm(id) {
  var a = id ? findAbo(id) : null, i, n = 0;
  for (i = 0; a && i < INTERVALS.length; i++) { if (INTERVALS[i][0] === a.every) { n = i; } }
  return { id: a ? id : 0, name: a ? a.name : '', amount: a ? amountText(a.amt) : '', interval: n, first: a ? a.first : todayKey(), cancel: a && a.cancel ? a.cancel : 0 };
}
function trimmed(text) { return String(text).replace(/^\s+|\s+$/g, '').replace(/\s+/g, ' '); }
function saveAbo(id, name, amtText, interval, first, cancel) {
  var a = id ? findAbo(id) : null, amt = parseAmount(amtText);
  name = trimmed(name);
  if (!name) { return T('Name fehlt.'); }
  if (!amt) { return T('Betrag fehlt, z. B. 12,50.'); }
  if (!a) { a = { id: nextId() }; state.abos.push(a); }
  a.name = name; a.amt = amt; a.every = INTERVALS[interval][0]; a.first = first; a.cancel = cancel;
  return '';
}
function deleteAbo(id) { var a = findAbo(id); if (a) { state.abos.splice(state.abos.indexOf(a), 1); } return ''; }

// ---- own Pockets: state.customPockets = [{ name, cat, source }], calculated like Reisen (put money aside every month) ----
var FIXED_POCKETS = POCKETS.slice(), MAX_POCKETS = 16;
function ownPocket(name) {
  var list = state.customPockets || [], i;
  for (i = 0; i < list.length; i++) { if (list[i].name === name) { return list[i]; } }
  return null;
}
// POCKETS belongs to calc(): the standard ones, the own ones before Alltag
function syncPockets() {
  var list = state.customPockets || [], i;
  POCKETS.length = 0;
  for (i = 0; i < FIXED_POCKETS.length - 1; i++) { POCKETS.push(FIXED_POCKETS[i]); }
  for (i = 0; i < list.length; i++) { POCKETS.push([list[i].name, 'Ruecklage']); }
  POCKETS.push(FIXED_POCKETS[FIXED_POCKETS.length - 1]);
}
function percentText(n) { return String(n || 0).replace('.', NUMFMT[LANG][1]); }
// -1 = not a percentage; empty = 0
function parsePercent(text) {
  text = String(text).replace(/[\s%]/g, '').replace(',', '.');
  if (text === '') { return 0; }
  return /^\d+(\.\d+)?$/.test(text) && +text <= 100 ? Math.round(text * 10) / 10 : -1;
}
function pocketForm(name) {
  return { own: !name || !!ownPocket(name), share: name ? percentText(state.shares[name]) : '', extra: name ? percentText((state.extra || {})[name]) : '' };
}
// A share always moves between two Pockets, like a transfer at a bank: what the source has left of 100 % when
// this Pocket gets the value. More for the Pocket = less for the source and the other way round.
function sourceAfter(map, name, value, source) {
  var rest = 100 - value, i, n;
  for (i = 0; i < POCKETS.length; i++) { n = POCKETS[i][0]; if (n !== source && n !== name) { rest -= map[n] || 0; } }
  return Math.round(rest * 10) / 10;
}
// a loaded backup may add up to something else
function fillAlltag(map) { var rest = sourceAfter(map, '', 0, 'Alltag'); if (rest >= 0) { map.Alltag = rest; } }
function sourceNames(name) { return POCKETS.map(function (p) { return p[0]; }).filter(function (n) { return n !== name; }).reverse(); }   // Alltag first
// the source that is chosen at first: the last one of an own Pocket, otherwise Alltag
function pocketSource(name) {
  var p = ownPocket(name), names = sourceNames(name);
  return p && names.indexOf(p.source) >= 0 ? p.source : (name === 'Alltag' ? 'Fixkosten' : 'Alltag');
}
// one row of the transfer: percent of both Pockets before and after; way 1 = to this Pocket, -1 = back to the source
function transferRow(label, map, name, text, source) {
  var value = parsePercent(text), old = name ? map[name] || 0 : 0, from = map[source] || 0, after = sourceAfter(map, name, value, source), error = '';
  if (value < 0) { error = T('Bitte nur Zahlen von 0 bis 100.'); }
  else if (after < 0) { error = tooMuch(source, map); }
  return { label: label, from: percentText(from) + ' %', fromAfter: value < 0 ? '–' : percentText(after) + ' %', to: percentText(old) + ' %', toAfter: value < 0 ? '–' : percentText(value) + ' %',
    way: error || value === old ? 0 : (value > old ? 1 : -1), error: error };
}
function tooMuch(source, map) { return T('Zu viel: {0} hat nur {1} %.', T(source), percentText(map[source])); }
function transfer(name, shareText, extraText, source) { return [transferRow(T('Netto'), state.shares, name, shareText, source), transferRow(T('Extras'), state.extra || {}, name, extraText, source)]; }
// source = the Pocket that gives or gets the difference
function savePocket(old, name, shareText, extraText, source) {
  var s = parsePercent(shareText), x = parsePercent(extraText), p = old ? ownPocket(old) : null, i, as, ax, cat;
  source = source || pocketSource(old);
  if (!state.extra) { state.extra = {}; }
  name = old && !p ? old : trimmed(name);
  if (!name) { return T('Name fehlt.'); }
  for (i = 0; i < POCKETS.length; i++) { if (POCKETS[i][0] !== old && POCKETS[i][0].toLowerCase() === name.toLowerCase()) { return T('Dieses Pocket gibt es schon.'); } }
  if (!old && POCKETS.length >= MAX_POCKETS) { return T('Mehr als {0} Pockets passen nicht auf die Seite.', MAX_POCKETS); }
  if (s < 0 || x < 0) { return T('Bitte nur Zahlen von 0 bis 100.'); }
  as = sourceAfter(state.shares, old, s, source); ax = sourceAfter(state.extra, old, x, source);
  if (as < 0) { return tooMuch(source, state.shares); }
  if (ax < 0) { return tooMuch(source, state.extra); }
  if (name !== old) {
    // a category with the same name, so money can be booked to the Pocket
    cat = catInfo(name) && !(p && p.cat.toLowerCase() === name.toLowerCase()) ? T('{0} sparen', name) : name;
    if (catInfo(cat) && !(p && p.cat.toLowerCase() === cat.toLowerCase())) { return T('Eine Kategorie „{0}“ gibt es schon. Nimm einen anderen Namen.', cat); }
    if (!state.customPockets) { state.customPockets = []; }
    if (p) { renamePocket(p, name, cat); }
    else { state.customPockets.push({ name: name, cat: cat }); state.customCats.push([cat, name, 'Sparen']); }
    syncPockets(); syncCats();
  }
  state.shares[name] = s; state.extra[name] = x; state.shares[source] = as; state.extra[source] = ax;
  if (ownPocket(name)) { ownPocket(name).source = source; }
  return '';
}
function renamePocket(p, name, cat) {
  var i, c;
  for (i = 0; i < state.customCats.length; i++) {
    c = state.customCats[i];
    if (c[1] === p.name) { c[1] = name; }
    if (c[0] === p.cat) { c[0] = cat; }
  }
  for (i = 0; i < state.bookings.length; i++) { if (state.bookings[i].cat === p.cat) { state.bookings[i].cat = cat; } }
  for (i = 0; i < state.customPockets.length; i++) { if (state.customPockets[i].source === p.name) { state.customPockets[i].source = name; } }
  delete state.shares[p.name]; delete state.extra[p.name];
  p.name = name; p.cat = cat;
}
// '' = it may be deleted; only without bookings, they would lose their Pocket in old months
function pocketInUse(name) {
  var i, ci, n = 0;
  if (!ownPocket(name)) { return T('Dieses Pocket gehört fest dazu.'); }
  for (i = 0; i < state.bookings.length; i++) { ci = catInfo(state.bookings[i].cat); if (ci && ci[1] === name) { n++; } }
  return n ? N(n, '{0} Buchung gehört zu diesem Pocket. Setze stattdessen den Anteil auf 0.', '{0} Buchungen gehören zu diesem Pocket. Setze stattdessen den Anteil auf 0.') : '';
}
// its shares go back to the source
function deletePocket(name, source) {
  var p = ownPocket(name), error = pocketInUse(name), i;
  if (error) { return error; }
  source = source || pocketSource(name);
  [state.shares, state.extra].forEach(function (map) {
    var rest = sourceAfter(map, name, 0, source);
    delete map[name];
    if (rest >= 0) { map[source] = rest; }
  });
  state.customPockets.splice(state.customPockets.indexOf(p), 1);
  for (i = state.customCats.length - 1; i >= 0; i--) { if (state.customCats[i][1] === name) { state.customCats.splice(i, 1); } }
  syncPockets(); syncCats();
  return '';
}

// ---- when the PIN is asked again: minutes after leaving the app, -1 = only at the start ----
var LOCK_MINUTES = [0, 1, 5, -1];
// left, now = milliseconds; a clock that was set back locks too
function lockDue(choice, left, now) {
  var m = LOCK_MINUTES[choice];
  return m >= 0 && left > 0 && (now < left || now - left >= m * 60000);
}

// ---- wish list ----
var WISH_STATES = ['wartet', 'kaufen', 'gekauft', 'gestrichen'];
function findWish(id) { for (var i = 0; i < state.wishes.length; i++) { if (state.wishes[i].id === id) { return state.wishes[i]; } } return null; }
function daysText(n) { return N(n, '{0} Tag', '{0} Tage'); }
// the next round sum above n: 50, 100, 250, 500, 1000, 2500, ...
function nextMark(n) {
  var steps = [50, 100, 250], i = 0;
  while (steps[i % 3] * Math.pow(10, Math.floor(i / 3)) <= n) { i++; }
  return steps[i % 3] * Math.pow(10, Math.floor(i / 3));
}
// one sticky note for NoteGrid.qml
function note(w, t) {
  var inf = wishInfo(w, t), days = Math.round((inf.ab - t) / DAY);
  return { key: w.id, title: w.name, price: eur(w.price, 0), decide: inf.decide, paper: w.status === 'gestrichen' ? 'noteSaved' : (w.status === 'gekauft' ? 'noteBought' : 'noteOpen'),
    status: inf.decide ? T('Jetzt entscheiden') : (inf.wait ? N(days, 'noch {0} Tag', 'noch {0} Tage') : T(w.status === 'kaufen' ? 'Kaufen' : inf.text)) };
}
function wishes() {
  var t = today0(), saved = wishCounts().saved, mark = nextMark(saved), open = [], done = [], i, n;
  var list = state.wishes.slice().sort(function (a, b) { return b.d - a.d || b.id - a.id; });
  for (i = 0; i < list.length; i++) { n = note(list[i], t); (n.paper === 'noteOpen' ? open : done).push(n); }
  open = open.filter(function (x) { return x.decide; }).concat(open.filter(function (x) { return !x.decide; }));
  return { open: open, done: done, saved: [item(T('Gespart durch Verzicht'), eur(saved, 0), 'ok')], bar: [{ ratio: 1, color: COLORS.green, full: saved / mark }], nextMark: eur(mark, 0),
    toMark: T('Jeder gestrichene Wunsch füllt den Balken. Noch {0} bis zur nächsten Marke.', eur(mark - saved, 0)),
    rule: T('Ab {0} wartet ein Wunsch {1}.', eur(state.cfg.waitLimit, 0), daysText(state.cfg.waitDays)) };
}
function wishForm(id) {
  var w = id ? findWish(id) : null, inf = w ? wishInfo(w, today0()) : null, st = w ? Math.max(0, WISH_STATES.indexOf(w.status)) : 0, open = w && st < 2;
  return { id: w ? id : 0, name: w ? w.name : '', price: w ? amountText(w.price) : '', day: w ? w.d : todayKey(), status: st, canBuy: !!open && !inf.wait,
    question: !open ? '' : (inf.wait ? T('Wartet noch {0}. Schon jetzt verzichten?', daysText(Math.round((inf.ab - today0()) / DAY))) : (st === 1 ? T('Du hast dich fürs Kaufen entschieden.') : T('Die Wartezeit ist um. Brauchst du es noch?'))) };
}
function wishInfoText(day, priceText) {
  var p = parseAmount(priceText);
  if (p && p < state.cfg.waitLimit) { return T('Unter deiner Grenze von {0}, du müsstest nicht warten.', eur(state.cfg.waitLimit, 0)); }
  return T('Entscheiden ab {0}', dshort(moveDay(day, state.cfg.waitDays)));
}
function saveWish(id, name, priceText, day, status) {
  var w = id ? findWish(id) : null, price = parseAmount(priceText);
  name = trimmed(name);
  if (!name) { return T('Bitte den Wunsch eintragen.'); }
  if (!price) { return T('Preis fehlt, z. B. 80.'); }
  if (!w) { w = { id: nextId() }; state.wishes.push(w); }
  w.name = name; w.price = price; w.d = day; w.status = WISH_STATES[status];
  return '';
}
function wishBought(id) { var w = findWish(id); if (w) { w.status = 'gekauft'; } }
function deleteWish(id) { var w = findWish(id); if (w) { state.wishes.splice(state.wishes.indexOf(w), 1); } return ''; }
function saveWaitRules(days, limit) {
  days = trimmed(days); limit = amountOf(limit);
  if (!/^\d{1,3}$/.test(days)) { return T('Die Wartezeit ist eine ganze Zahl, z. B. 5.'); }
  if (!(limit >= 0)) { return T('Der Preis fehlt, z. B. 50.'); }
  state.cfg.waitDays = +days; state.cfg.waitLimit = limit;
  return '';
}

// ---- goals: emergency fund, trips, debts (smallest first) ----
function findIn(list, id) { for (var i = 0; i < list.length; i++) { if (list[i].id === id) { return list[i]; } } return null; }
function removeIn(list, id) { var x = findIn(list, id); if (x) { list.splice(list.indexOf(x), 1); } return ''; }
// amounts: -1 = not a number; empty = 0
function numberOf(text) {
  var n = trimmed(text) === '' ? 0 : amountOf(text);
  return n >= 0 ? n : -1;
}
// the same for per cent and months, where 3.125 is no thousand
function decimalOf(text) {
  text = String(text).replace(/\s/g, '').replace(',', '.');
  if (text === '') { return 0; }
  return /^\d+(\.\d+)?$/.test(text) ? Math.round(text * 100) / 100 : -1;
}
function tripRate(tr) {
  var t = today0(), u;
  if (!tr.until) { return 0; }
  u = kdate(tr.until);
  return Math.max(0, tr.cost - (tr.saved || 0)) / Math.max(1, (u.getFullYear() - t.getFullYear()) * 12 + u.getMonth() - t.getMonth());
}
function months(n) { return N(n, '{0} Monat', '{0} Monate'); }
// one cell per month of expenses in the goal of the emergency fund
function fundCells(w) {
  var n = w.ngMonthly > 0 ? w.ngZiel / w.ngMonthly : 0, has = w.ngMonthly > 0 ? w.ngStand / w.ngMonthly : 0, out = [], i, size;
  if (!(w.ngZiel > 0)) { return out; }
  if (n > 12 || n <= 0) { return [{ ratio: 1, color: COLORS.green, full: part(w.ngStand / w.ngZiel) }]; }
  for (i = 0; i < n - 0.02; i++) { size = Math.min(1, n - i); out.push({ ratio: size, color: COLORS.green, full: part((has - i) / size) }); }
  return out;
}
// saved money against the time that has passed, for TripRow.qml
function tripBars(x, rate) {
  var money = part((x.saved || 0) / x.cost), full = (x.saved || 0) >= x.cost, r, a, b, time, late;
  r = { key: x.id, title: x.name, until: x.until ? T('bis {0}', dfull(x.until)) : T('kein Datum'), color: COLORS[full ? 'ok' : 'muted'],
    detail: eur(x.saved || 0, 0) + ' / ' + eur(x.cost, 0) + (x.until ? ' · ' + (rate > 0 ? T('{0} pro Monat', eur(rate, 0)) : T('geschafft')) : '') };
  if (x.until && x.since) {
    a = kdate(x.since); b = kdate(x.until);
    time = b > a ? part((today0() - a) / (b - a)) : 1; late = !full && money < time - 0.005;
    r.time = item(T('Zeit'), pct(time), 'muted', { ratio: time });
    r.color = COLORS[late ? 'bad' : 'ok'];
    if (!full) { r.detail += ' · ' + (late ? T('hinter dem Plan') : T('im Plan')); }
  }
  r.money = item(T('Geld'), progressText(money), late ? 'bad' : '', { ratio: money });
  return r;
}
// what is left of all debts, down to zero, in at most 13 columns
function debtStairs(w) {
  var total = Math.ceil(w.schulden / w.rateSum), step = Math.max(1, Math.ceil(total / 12)), out = [], i, m, rest;
  for (i = 0; i * step < total + step; i++) {
    m = Math.min(total, i * step); rest = Math.max(0, w.schulden - m * w.rateSum);
    out.push(column('' + m, rest, 0, w.schulden, COLORS.ringBad, (m ? N(m, 'In {0} Monat', 'In {0} Monaten') : T('Heute')) + ': ' + (rest > 0 ? T('noch {0} Schulden', eur(rest, 0)) : T('schuldenfrei'))));
  }
  return out;
}
// what the emergency fund gets every month; a bonus of this month does not come again
function fundRate() { return Math.round(calc().basis * (state.shares.Notgroschen || 0) / 100); }
function goals() {
  var w = wealth(), t = today0(), full = w.ngStatus === 'VOLL', trips = [], debts = [], sum = 0, cum = 0, slow = false, i, x, r, list, gone, info;
  for (i = 0; i < state.trips.length; i++) { r = tripRate(state.trips[i]); sum += r; trips.push(tripBars(state.trips[i], r)); }
  // smallest first, paid ones last
  list = state.debts.slice();
  list.sort(function (a, b) { return (debtRank(a) || 99) - (debtRank(b) || 99); });
  for (i = 0; i < list.length; i++) { if (debtMonths(list[i]) === 'Rate zu klein') { slow = true; } }
  for (i = 0; i < list.length; i++) {
    x = list[i];
    if (!x.rest) { debts.push(item(x.name, T('abbezahlt'), 'ok', { key: x.id, ratio: 1 })); continue; }
    cum += x.rest;
    info = (x.rate ? T('Rate {0}', eur(x.rate, 0)) : T('keine Rate')) + ' · ' + (x.zins ? T('{0} % Zins', percentText(x.zins)) : T('ohne Zins'));
    if (debtMonths(x) === 'Rate zu klein') { info += ' · ' + T('Die Rate deckt die Zinsen nicht.'); }
    else if (w.rateSum > 0 && !slow) { gone = new Date(t.getFullYear(), t.getMonth() + Math.ceil(cum / w.rateSum), 1); info += ' · ' + T('weg ab {0}', MONTHS[gone.getMonth()] + ' ' + gone.getFullYear()); }
    debts.push(item(debtRank(x) + '. ' + x.name, eur(x.rest), debtMonths(x) === 'Rate zu klein' ? 'bad' : '', { key: x.id, detail: info, ratio: debtDone([x]) }));
  }
  if (w.schulden > 0) {
    debts.push(item(T('Summe'), eur(w.schulden), '', { detail: w.rateSum > 0 ? T('Raten zusammen {0} pro Monat', eur(w.rateSum, 0)) : '' }));
    if (w.rateSum > 0 && !slow) { debts.push(item(T('Schuldenfrei in'), months(Math.ceil(w.schulden / w.rateSum)), 'ok')); }
  }
  return { trips: trips, debts: debts, tripSum: sum > 0 ? [item(T('Zusammen pro Monat'), eur(sum, 0))] : [], stairs: w.rateSum > 0 && !slow ? debtStairs(w) : [],
    reach: w.ngMonthly > 0 ? T('Dein Geld reicht für {0}', months(Math.max(0, Math.round(w.ngStand / w.ngMonthly * 10) / 10))) : '', cells: fundCells(w),
    fund: [item(full ? T('Voll') : (w.ngZiel ? T('Im Aufbau') : T('Ziel fehlt')), eur(w.ngStand, 0) + ' / ' + eur(w.ngZiel, 0), full ? 'ok' : ''),
      item(T('Es fehlen noch'), eur(w.ngFehlt, 0), '', w.ngFehlt > 0 && fundRate() > 0 ? { detail: T('in diesem Tempo noch {0}', months(Math.ceil(w.ngFehlt / fundRate()))) } : {})].concat(fundRows(w)),
    rule: w.schulden > 0 ? T('Die kleinste Schuld zuerst. Ist sie weg, geht ihre Rate an die nächste. Zinsen sind in den Monaten nicht eingerechnet.') : '' };
}
function tripForm(id) {
  var x = id ? findIn(state.trips, id) : null;
  return { id: x ? id : 0, name: x ? x.name : '', cost: x ? amountText(x.cost) : '', saved: x && x.saved ? amountText(x.saved) : '', until: x ? x.until || 0 : 0, since: (x && x.since) || todayKey() };
}
function tripInfo(costText, savedText, until) {
  var cost = numberOf(costText), saved = numberOf(savedText), r;
  if (cost <= 0 || saved < 0) { return ''; }
  if (saved >= cost) { return T('Geschafft, alles gespart.'); }
  r = tripRate({ cost: cost, saved: saved, until: until });
  return until ? T('Es fehlen {0}, das sind {1} pro Monat.', eur(cost - saved, 0), eur(r, 0)) : T('Es fehlen {0}.', eur(cost - saved, 0));
}
function saveTrip(id, name, costText, savedText, until, since) {
  var x = id ? findIn(state.trips, id) : null, cost = numberOf(costText), saved = numberOf(savedText);
  name = trimmed(name);
  if (!name) { return T('Name der Reise fehlt.'); }
  if (cost <= 0) { return T('Kosten fehlen, z. B. 800.'); }
  if (saved < 0) { return T('„Schon gespart“ ist keine Zahl.'); }
  if (!x) { x = { id: nextId() }; state.trips.push(x); }
  x.name = name; x.cost = cost; x.saved = saved; x.until = until; x.since = since || x.since || todayKey();
  return '';
}
function deleteTrip(id) { return removeIn(state.trips, id); }
function debtForm(id) {
  var x = id ? findIn(state.debts, id) : null;
  return { id: x ? id : 0, name: x ? x.name : '', rest: x ? (x.rest ? amountText(x.rest) : '0') : '', interest: x && x.zins ? percentText(x.zins) : '', rate: x && x.rate ? amountText(x.rate) : '' };
}
function debtInfo(restText, interestText, rateText) {
  var d = { rest: numberOf(restText), zins: decimalOf(interestText), rate: numberOf(rateText) }, m;
  if (d.rest <= 0 || d.zins < 0 || d.rate <= 0) { return ''; }
  m = debtMonths(d);
  return m === 'Rate zu klein' ? T('Die Rate deckt die Zinsen nicht.') : N(m, 'Mit dieser Rate allein in {0} Monat abbezahlt, Zinsen eingerechnet.', 'Mit dieser Rate allein in {0} Monaten abbezahlt, Zinsen eingerechnet.');
}
function saveDebt(id, name, restText, interestText, rateText) {
  var x = id ? findIn(state.debts, id) : null, rest = numberOf(restText), zins = decimalOf(interestText), rate = numberOf(rateText);
  name = trimmed(name);
  if (!name) { return T('Name fehlt, z. B. die Bank.'); }
  if (rest < 0 || trimmed(restText) === '') { return T('Restschuld fehlt. Ist alles bezahlt, trage 0 ein.'); }
  if (zins < 0) { return T('Der Zins ist keine Zahl, z. B. 4,5.'); }
  if (rate < 0) { return T('Die Rate ist keine Zahl, z. B. 40.'); }
  if (!x) { x = { id: nextId() }; state.debts.push(x); }
  x.name = name; x.rest = rest; x.zins = zins; x.rate = rate;
  x.start = Math.max(x.start || 0, rest);   // for the progress
  return '';
}
function deleteDebt(id) { return removeIn(state.debts, id); }
// The goal of the emergency fund is one of three: months of spending, months of net income, a fixed amount.
// The HTML app only knows the first, so wealth() gets the other two here.
function fundMode() { return state.cfg.ngAmount > 0 ? 2 : (state.cfg.ngNets > 0 ? 1 : 0); }
// Average saving of the last three months. The HTML app divides by the months with income; without booked income three
// months of deposits would count as one. Months with deposits count, too.
function averageRate(w) {
  var ym = thisMonth(), basis = calc().basis, sum = 0, n = 0, i, m, v;
  for (i = 0; i < 3; i++) { m = addMonths(ym, -i); v = invMonth(m); sum += v; if (v || incomeMonth(m) > 0) { n++; } }
  w.schnitt = basis ? sum / Math.max(1, n) / basis : 0; w.sparJahr = w.schnitt * basis * 12;
  w.years = yearsFree(w.netto, w.freiheit, w.rend, w.sparJahr);
  return w;
}
var wealthOld = wealth;
function wealthPlain() {
  var assets = state.assets, cfg = state.cfg, sh = state.shares, own = 0, k, w;
  (state.customPockets || []).forEach(function (p) { own += sh[p.name] || 0; });
  if (own > 0 && !(cfg.jahresManual > 0)) {   // own Pockets are money for later spending like Reisen, the HTML app does not know them
    state.cfg = {};
    for (k in cfg) { if (cfg.hasOwnProperty(k)) { state.cfg[k] = cfg[k]; } }
    state.cfg.jahresManual = state.income * (sh.Fixkosten + sh.Jahreskosten + sh.Reisen + sh.Alltag + own) / 100 * 12;
  }
  state.assets = assets.map(function (a) { return { name: a.name, type: a.type, stand: hasStand(a) ? standNow(a) : a.stand }; });
  try { w = wealthOld(); } finally { state.assets = assets; state.cfg = cfg; }
  return averageRate(w);
}
wealth = function () {
  var w = wealthPlain(), mode = fundMode();
  if (mode) {
    w.ngZiel = Math.round(mode === 2 ? state.cfg.ngAmount : state.income * state.cfg.ngNets);
    w.ngFehlt = Math.max(0, w.ngZiel - w.ngStand);
    w.ngStatus = w.ngZiel === 0 ? 'Ziel fehlt' : (w.ngStand >= w.ngZiel ? 'VOLL' : 'AUFBAU');
    w.miles[0][0] = w.ngStatus === 'VOLL';
  }
  return w;
};
function fundForm() {
  var mode = fundMode(), c = state.cfg;
  return { months: mode === 0 ? percentText(c.ngMonths) : '', nets: mode === 1 ? percentText(c.ngNets) : '', amount: mode === 2 ? percentText(c.ngAmount) : '' };
}
// rows below the progress: what the goal is made of
function fundRows(w) {
  var mode = fundMode(), c = state.cfg;
  if (mode === 2) { return [item(T('Ziel'), eur(w.ngZiel, 0), '', { key: 1, detail: T('fester Betrag') })]; }
  if (mode === 1) { return [item(T('Ziel'), N(c.ngNets, '{0} Monatsgehalt', '{0} Monatsgehälter', percentText(c.ngNets)), '', { key: 1 }), item(T('Netto pro Monat'), eur(state.income, 0))]; }
  return [item(T('Ziel'), N(c.ngMonths, '{0} Monatsausgabe', '{0} Monatsausgaben', percentText(c.ngMonths)), '', { key: 1 }), item(T('Eine Monatsausgabe'), eur(w.ngMonthly, 0))];
}
// what the typed goal comes to
function fundInfo(months, nets, amount) {
  var m = decimalOf(months), n = decimalOf(nets);
  if (trimmed(amount) || (!trimmed(months) && !trimmed(nets))) { return ''; }
  if (m < 0 || n < 0) { return ''; }
  if (!(state.income > 0)) { return T('Dafür fehlt dein Netto: ☰ Pockets, „Netto und Plan“.'); }
  return T('Das sind {0}.', eur(trimmed(months) ? wealthPlain().ngMonthly * m : state.income * n, 0));
}
function saveFund(months, nets, amount) {
  var m = decimalOf(months), n = decimalOf(nets), a = parseAmount(amount), c = state.cfg;
  months = trimmed(months); nets = trimmed(nets); amount = trimmed(amount);
  if (!months && !nets && !amount) { return T('Fülle eines der drei Felder aus.'); }
  if (amount) {
    if (numberOf(amount) <= 0) { return T('Der Betrag ist keine Zahl, z. B. 2500.'); }
    c.ngAmount = a; delete c.ngNets;
    return '';
  }
  if (months ? m <= 0 || m > 60 : n <= 0 || n > 60) { return T('Bitte eine Zahl von 1 bis 60, z. B. 3.'); }
  delete c.ngAmount; delete c.ngNets;
  if (months) { c.ngMonths = m; } else { c.ngNets = n; }
  return '';
}

// Money taken out of a Pocket or an asset is a negative booking or deposit. The plan of the month is about what was put
// in: taking 300 out must not look like 300 that still have to be saved from the everyday money.
// put = what was put in, only there if something was taken out.
// The balance is a photo of the account on one day. Everything booked after it is counted on, or a bill that was just paid
// would look like money that is free again.
var calcOld = calc;
// a debit on the 31st comes on the last day of a shorter month, not on the 1st to 3rd of the next one
aboNext = function (a, t) {
  var f = kdate(a.first), i = Math.max(0, Math.floor(((t.getFullYear() - f.getFullYear()) * 12 + t.getMonth() - f.getMonth()) / a.every)), d;
  function at(n) {
    var y = f.getFullYear(), m = f.getMonth() + n * a.every;
    return new Date(y, m, Math.min(f.getDate(), new Date(y, m + 1, 0).getDate()));
  }
  d = at(i);
  return d < t ? at(i + 1) : d;
};
var wishInfoOld = wishInfo;
// the same day as in wishInfoText(), also over the change to winter time
wishInfo = function (w, t) {
  var ab = kdate(moveDay(w.d, state.cfg.waitDays)), r = wishInfoOld(w, t), open = !w.status || w.status === 'wartet', days = Math.round((ab - t) / DAY);
  return { ab: ab, text: !open ? r.text : (days <= 0 ? 'Entscheiden!' : 'noch ' + days + ' Tage'), decide: open && days <= 0, wait: open && days > 0 };
};
// What went into Jahreskosten, Reisen or an own Pocket was counted as spent when it was put aside. Taking it out to pay
// a bill must not make the year cheaper.
var yearDataOld = yearData;
yearData = function (y) {
  var books = state.bookings, d, i;
  state.bookings = books.filter(function (b) { var ci = catInfo(b.cat); return b.amt >= 0 || !ci || groupOf(b.cat) !== 2 || ci[1] === 'Notgroschen'; });
  try { d = yearDataOld(y); } finally { state.bookings = books; }
  d.tot.months = 0;
  for (i = 0; i < 12; i++) { if (d.mo[i].n || d.mo[i].inc || d.mo[i].saved) { d.tot.months++; } }   // also a month with deposits only
  return d;
};
function sinceBalance() {
  var b = state.balance, end = thisMonth() * 100 + 31, sum = 0;
  function later(x) { return x.d <= end && (x.d > b.d || (x.d === b.d && b.id > 0 && x.id >= b.id)); }   // b.id = the next id when it was typed
  if (!b || !b.amt) { return 0; }
  state.incomes.forEach(function (x) { if (later(x)) { sum += x.amt; } });
  // money taken out of a Pocket or an asset was not in the free part of the account
  state.bookings.forEach(function (x) { if (later(x) && (x.amt > 0 || groupOf(x.cat) !== 2)) { sum -= x.amt; } });
  state.deposits.forEach(function (x) { if (later(x) && x.amt > 0 && !/^altb/i.test(x.note || '')) { sum -= x.amt; } });
  return Math.round(sum * 100) / 100;
}
calc = function () {
  var ym = thisMonth(), books = state.bookings, deps = state.deposits, bal = state.balance, since = sinceBalance(), out = {}, any = false, c, n, base;
  function plus(b, pocket) {
    if (b.amt >= 0 || ymOf(b.d) !== ym || !pocket) { return true; }
    out[pocket] = (out[pocket] || 0) + b.amt; any = true;
    return false;
  }
  state.bookings = books.filter(function (b) { return plus(b, b.amt < 0 && groupOf(b.cat) === 2 ? catInfo(b.cat)[1] : ''); });
  state.deposits = deps.filter(function (d) { return plus(d, d.amt < 0 && isInvest(d) ? 'Investieren' : ''); });
  if (since) { state.balance = { d: bal.d, amt: bal.amt + since || 1e-6 }; }   // 0 would mean: not typed yet
  try { c = calcOld(); } finally { state.bookings = books; state.deposits = deps; state.balance = bal; }
  // an account that is too low is shown in its own row; the week follows the same rule as the day
  c.weekFree = c.dayBudget * Math.min(7 - c.wd, c.daysInMonth - c.day + 1) - (c.perDay[dkey(c.t)] || 0);
  if (any) {
    c.put = c.ist; c.ist = {}; base = c.incomeTotal > 0 ? c.incomeTotal : c.basis;
    for (n in c.put) { if (c.put.hasOwnProperty(n)) { c.ist[n] = c.put[n] + (out[n] || 0); } }
    c.sparquote = base ? (c.ist.Notgroschen + c.ist.Investieren) / base : 0;
  }
  // spent without any plan for it is over the plan
  ['Fixkosten', 'Alltag'].forEach(function (p) { if (c.basis > 0 && c.soll[p] === 0 && c.ist[p] > 0.004) { c.st[p] = c.ampel = 'ROT'; } });
  // days are counted on the calendar: a week with the change to winter time has one hour more
  c.abosWeek = 0; c.cancelSoon = 0;
  state.abos.forEach(function (a) {
    var next = dkey(aboNext(a, c.t)), today = dkey(c.t);
    if (next > today && next <= moveDay(today, 7)) { c.abosWeek += a.amt; }
    if (a.cancel && a.cancel >= today && a.cancel <= moveDay(today, 30)) { c.cancelSoon++; }
  });
  return c;
};

// ---- wealth ----
// these assets hold the money of a Pocket: its bookings count for them, see wealth() in the HTML app
var ASSET_POCKET = { 'Notgroschen': 'Notgroschen', 'Reise-Pocket': 'Reisen', 'Jahreskosten': 'Jahreskosten' };
function pocketOfAsset(name) { return ASSET_POCKET.hasOwnProperty(name) ? ASSET_POCKET[name] : ''; }
// the asset that holds the money of this booking, '' = none
function assetOfBooking(b) {
  var ci = catInfo(b.cat), i;
  for (i = 0; ci && i < state.assets.length; i++) { if (pocketOfAsset(state.assets[i].name) === ci[1]) { return state.assets[i].name; } }
  return '';
}
// deposits and bookings that moved money of this asset; test gets each of them
function moved(name, test) {
  var sum = 0, i, b;
  for (i = 0; i < state.deposits.length; i++) { b = state.deposits[i]; if (b.asset === name && test(b)) { sum += b.amt; } }
  if (pocketOfAsset(name)) { for (i = 0; i < state.bookings.length; i++) { b = state.bookings[i]; if (test(b) && assetOfBooking(b) === name) { sum += b.amt; } } }
  return sum;
}
// The value now: the typed one and all money that was moved after it. since = { d: day, id: next id } of the typing;
// nothing is added to stand itself, so deleting a booking needs no repair.
function standNow(a) {
  if (!a.since) { return a.stand; }
  return Math.round((a.stand + moved(a.name, function (b) { return b.id >= a.since.id && b.d >= a.since.d; })) * 100) / 100;
}
function setStand(a, value) { a.stand = value; if (value === null) { delete a.since; } else { a.since = { d: todayKey(), id: state.nextId }; } }
// values typed in an older version move along from now on
function followStands() { state.assets.forEach(function (a) { if (hasStand(a) && !a.since) { setStand(a, a.stand); } }); }
function pocketCat(pocket) {
  var own = null, i;
  for (i = 0; i < CATS.length; i++) { if (CATS[i][1] === pocket) { if (!isHidden(CATS[i][0])) { return CATS[i][0]; } own = own || CATS[i][0]; } }
  return own;
}
// The only place that moves money into an asset or, with a minus, out of it. Money of a Pocket is a booking, so every page
// counts it; everything else is a deposit. id = a deposit or booking to change, 0 = new.
// "Altbestand" was there before and is no saving of a month, it stays a deposit.
function moveMoney(id, asset, amt, day, note) {
  var d = id ? findIn(state.deposits, id) : null, b = id ? findBooking(id) : null, pocket = pocketOfAsset(asset), error;
  note = trimmed(note || '');
  if (!assetType(asset)) { return T('Tippe eine Anlage an.'); }
  error = closedText(day) || (d ? closedText(d.d) : '') || (b ? closedText(b.d) : '');
  if (error) { return error; }
  if (pocket && !/^altb/i.test(note) && !(d && d.asset === asset)) {   // an old deposit to a Pocket stays what it was
    if (d) { removeIn(state.deposits, id); }
    return putBooking(id, amt, b && assetOfBooking(b) === asset ? b.cat : pocketCat(pocket), note, day);
  }
  if (b) { removeIn(state.bookings, id); }
  if (!d) { d = { id: id || nextId() }; state.deposits.push(d); }
  d.amt = amt; d.asset = asset; d.d = day; d.note = note;
  return '';
}
// what the typed amount will do as a deposit
function moveInfo(asset, text) {
  var amt = amountOf(text), pocket = pocketOfAsset(asset);
  if (!amt || (amt > 0 && !pocket)) { return T('Mit Minus, z. B. -200, nimmst du Geld heraus.'); }
  if (amt > 0) { return T('{0} kommen dazu, als Buchung im Pocket {1}.', eur(amt), T(pocket)); }
  return pocket ? T('{0} gehen heraus, als Buchung im Pocket {1}.', eur(-amt), T(pocket)) : T('{0} gehen heraus.', eur(-amt));
}
function percent1(x) { return percentText(Math.round(x * 1000) / 10) + ' %'; }
function yearsText(y) { return y === 'nie' ? T('nie') : N(y, '{0} Jahr', '{0} Jahre', percentText(y)); }
function hasStand(a) { return a.stand !== null && a.stand !== undefined; }
function wealthFacts() {   // segment 0
  var w = wealth(), keys = [], pts = [], scale = [], low = 0, high = 1, max = Math.max(1, w.verm, w.schulden), k, i, v, g, first;
  rememberNet();
  for (k in state.netHist) { if (state.netHist.hasOwnProperty(k)) { keys.push(+k); } }
  keys.sort(function (a, b) { return a - b; });
  keys = keys.slice(-12);
  for (i = 0; i < keys.length; i++) { v = state.netHist[keys[i]]; low = Math.min(low, v); high = Math.max(high, v); pts.push([i + 0.5, v]); scale.push(monthLetter(keys[i])); }
  first = keys.length === 1 && (w.verm !== 0 || w.schulden !== 0);
  while (first && scale.length < 6) { scale.push(''); }   // the first point stands on the left, with room for the line
  g = plot(0, scale.length, low, high);
  if (keys.length > 1 || first) {
    g.add([0, 0], [scale.length, 0], COLORS.muted, 3, true);
    g.path(pts, COLORS.green, 7);
    for (i = 0; i < pts.length; i++) { g.add(pts[i], pts[i], pts[i][1] < 0 ? COLORS.ringBad : COLORS.green, 19); }
  }
  return { lines: g.lines, scale: scale, first: first,
    balance: [item(T('Vermögen'), eur(w.verm, 0), '', { ratio: part(w.verm / max) }), item(T('Schulden'), eur(w.schulden, 0), w.schulden > 0 ? 'bad' : '', { ratio: part(w.schulden / max) })],
    facts: [item(T('Nettovermögen'), eur(w.netto, 0), w.netto < 0 ? 'bad' : 'ok'),
      item(T('Freiheitszahl'), eur(w.freiheit, 0), '', { ratio: w.fort, detail: T('{0} geschafft', percent1(w.fort < 1 ? Math.min(0.999, w.fort) : 1)) })] };
}
var ASSET_COLORS = ['#779933', '#C3D49A', '#4F8A8B', '#B8995A', '#6F8FB5', '#8C7BA6', '#8A7458', '#A6A6A0'];   // calm on white and on black
function wealthAssets() {   // segment 1: how it is divided, gain and loss
  var list = wealth().assets, max = 0.01, shares = [], sum = 0, rows, i;
  function gain(a) { return hasStand(a) && a.einz > 0 ? a.wert / a.einz - 1 : 0; }
  function text(a, g) { return !hasStand(a) ? '' : (g < 0 ? '' : '+') + (a.einz > 0 ? pct(g) : eur(a.wert - a.einz, 0)); }
  for (i = 0; i < list.length; i++) { max = Math.max(max, Math.abs(gain(list[i]))); sum += Math.max(0, list[i].wert); }
  rows = list.map(function (a, k) {
    var g = gain(a), swatch = ASSET_COLORS[k % ASSET_COLORS.length];
    if (a.wert > 0) { shares.push({ ratio: a.wert / sum, color: swatch }); }
    return { key: k + 1, title: T(a.name), value: eur(a.wert, 0), swatch: a.wert > 0 ? swatch : COLORS.track, 
      gain: !g ? 0 : (g < 0 ? Math.min(-0.04, g / max) : Math.max(0.04, g / max)),   // a small one can still be seen
      gainText: text(a, g), hint: hasStand(a) ? '' : T('Aktuellen Wert eintragen'), color: COLORS[g < 0 ? 'bad' : 'ok'] };
  });
  return { shares: shares, rows: rows };
}
// value and deposits of one asset over the last 12 months
function assetHistory(i) {
  var a = state.assets[i], w = wealth().assets[i], hist = a.hist || {}, now = thisMonth(), first = now, value = [], paid = [], scale = [], low = 0, high = 1, last = null, k, ym, n, s, g, from;
  function sumTo(m) { return moved(a.name, function (b) { return ymOf(b.d) <= m; }); }
  for (k in hist) { if (hist.hasOwnProperty(k)) { first = Math.min(first, +k); } }
  for (k = 0; k < state.deposits.length; k++) { if (state.deposits[k].asset === a.name) { first = Math.min(first, ymOf(state.deposits[k].d)); } }
  from = Math.max(first, addMonths(now, -11));
  for (k in hist) { if (hist.hasOwnProperty(k) && +k < from && (last === null || +k > last)) { last = +k; } }   // carried into the chart
  last = last === null ? null : hist[last];
  for (ym = from, n = 0; ym <= now; ym = addMonths(ym, 1), n++) {
    if (hist[ym] !== undefined) { last = hist[ym]; }
    s = sumTo(ym); paid.push([n + 0.5, s]); high = Math.max(high, s, last || 0); low = Math.min(low, s, last || 0); scale.push(monthLetter(ym));
    if (last !== null) { value.push([n + 0.5, last]); }
  }
  g = plot(0, n, low, high);
  if (n > 1) {
    g.add([0, 0], [n, 0], COLORS.track, 3);
    g.path(paid, COLORS.muted, 4, true); g.path(value, COLORS.green, 7);
    for (k = 0; k < value.length; k++) { g.add(value[k], value[k], COLORS.green, 19); }
  }
  s = w.wert - w.einz;
  return { lines: g.lines, scale: scale, text: !hasStand(a) ? T('Trage jeden Monat den Stand ein, dann siehst du hier den Verlauf.')
    : T('Eingezahlt {0}, Stand {1}.', eur(w.einz, 0), eur(w.wert, 0)) + (w.einz > 0 ? ' ' + (s < 0 ? T('Verlust {0}.', eur(-s, 0)) : T('Gewinn {0}.', eur(s, 0))) : '') };
}
// the twelve months of a year with their deposits and the goal
function depositYear(ym) {
  var y = Math.floor(ym / 100), w = wealth(), goal = w.soll * calc().basis, max = Math.max(1, goal), out = [], i, v = [];
  for (i = 1; i <= 12; i++) { v.push(invMonth(y * 100 + i)); max = Math.max(max, Math.abs(v[i - 1])); }
  // taken out more than put in: a red column
  for (i = 1; i <= 12; i++) { out.push(column(monthLetter(i), Math.abs(v[i - 1]), goal, max, v[i - 1] < 0 ? COLORS.ringBad : (v[i - 1] >= goal - 0.004 ? COLORS.green : COLORS.ringWarn), '')); }
  return out;
}
function wealthDeposits(ym) {   // segment 2, one month
  var w = wealth(), list = state.deposits.filter(function (d) { return ymOf(d.d) === ym; }), sum = 0, out = false, i;
  // money of the Pockets that belongs to an asset, too
  for (i = 0; i < state.bookings.length; i++) {
    if (ymOf(state.bookings[i].d) === ym && assetOfBooking(state.bookings[i])) { list.push({ id: state.bookings[i].id, d: state.bookings[i].d, asset: assetOfBooking(state.bookings[i]), amt: state.bookings[i].amt, note: state.bookings[i].note }); }
  }
  for (i = 0; i < list.length; i++) { sum += list[i].amt; out = out || list[i].amt < 0; }
  list.sort(function (x, y) { return y.d - x.d || y.id - x.id; });
  return { title: ymName(ym), info: list.length ? (out ? N(list.length, '{0} Bewegung', '{0} Bewegungen') : N(list.length, '{0} Einzahlung', '{0} Einzahlungen')) + ', ' + eur(sum) : T('Keine Einzahlungen'),
    rows: list.map(function (d) { return item(T(d.asset), eur(d.amt), '', { key: d.id, detail: dshort(d.d) + (d.note ? ' · ' + d.note : '') + (isInvest(d) ? '' : ' · ' + T('zählt nicht zur Sparrate')) }); }),
    rate: [item(T('Sparrate diesen Monat'), percent1(w.ist), w.ist >= w.soll ? 'ok' : 'warn', { detail: T('Soll {0} · Schnitt der letzten 3 Monate {1}', percent1(w.soll), percent1(w.schnitt)) })] };
}
function wealthPlan() {   // segment 3
  var w = wealth(), done = 0, next = '', i, s;
  for (i = 0; i < w.miles.length; i++) { if (w.miles[i][0]) { done++; } else if (!next) { next = T(w.miles[i][1]); } }
  s = waySteps(); i = wayStep();
  return { miles: w.miles.map(function (m) { return (m[0] ? '✓  ' : '–  ') + T(m[1]); }).join('\n'),
    here: [item(T('Du bist hier'), percent1(w.fort), '', { key: 1, detail: T('Nächster Schritt: {0}', s[i].name) }),
      item(T('Jahre bis frei'), yearsText(w.years), w.years === 'nie' ? 'warn' : 'ok', { detail: T('mit deinem Schnitt, {0} pro Jahr', eur(w.sparJahr, 0)) }),
      item(T('Meilensteine'), T('{0} von {1}', done, w.miles.length), done ? 'ok' : '', { key: 2, detail: next ? T('als Nächstes: {0}', next) : T('alle geschafft') })],
    basis: T('Freiheitszahl {0} bei {1} Jahresausgaben. Rendite {2} %, Entnahme {3} %, ohne Steuern und Inflation.', eur(w.freiheit, 0), eur(w.jahres, 0), percentText(state.cfg.rendite), percentText(state.cfg.entnahme)) };
}
// how the net worth grows when s is saved every year, same formula as yearsFree()
function grown(netto, s, r, years) {
  if (netto < 0) {
    if (netto + s * years <= 0) { return netto + s * years; }
    years += netto / s; netto = 0;
  }
  return r === 0 ? netto + s * years : netto * Math.pow(1 + r, years) + s * (Math.pow(1 + r, years) - 1) / r;
}
// the way to the freedom number with 3, 10 and 20 % and with the own pace
function freedom() {
  var w = wealth(), goal = w.freiheit, far = 5, paces = [], legend = [], scale = [], g, i, k, v, last, pts, low;
  if (!(goal > 0)) { return { lines: [], scale: [], legend: [] }; }
  for (i = 0; i < w.sc.length; i++) {
    if (w.sc[i].m > 0) { paces.push([w.sc[i].m * 12, [COLORS.ringWarn, COLORS.saved, COLORS.green][i], T('{0} sparen', pct(w.sc[i].p)) + ': ' + yearsText(w.sc[i].y)]); }
    if (w.sc[i].y !== 'nie') { far = Math.max(far, w.sc[i].y); }
  }
  if (w.sparJahr > 0) { paces.push([w.sparJahr, COLORS[''], T('dein Tempo') + ': ' + yearsText(w.years)]); }
  far = Math.min(50, Math.ceil(far / 5) * 5);
  low = Math.min(0, w.netto);
  g = plot(-far * 0.03, far, low - (goal - low) * 0.05, Math.max(goal, w.netto) * 1.05);
  g.add([0, 0], [far, 0], COLORS.track, 3);
  g.add([0, goal], [far, goal], COLORS.muted, 3, true);
  for (i = 0; i < paces.length; i++) {
    pts = [[0, w.netto]];
    for (k = 1; k <= 40; k++) {
      v = grown(w.netto, paces[i][0], w.rend, far * k / 40); last = pts[pts.length - 1];
      if (v >= goal) { pts.push([last[0] + (far * k / 40 - last[0]) * part((goal - last[1]) / ((v - last[1]) || 1)), Math.max(goal, last[1])]); break; }
      pts.push([far * k / 40, v]);
    }
    g.path(pts, paces[i][1], i === 3 ? 9 : 6);
    legend.push({ color: paces[i][1], text: paces[i][2] });
  }
  g.add([0, w.netto], [0, w.netto], COLORS.selected, 58);   // you are here
  g.add([0, w.netto], [0, w.netto], COLORS.onSelected, 34);
  for (i = 0; i < 5; i++) { scale.push(i ? N(far * i / 5, '{0} Jahr', '{0} Jahre') : T('heute')); }
  return { lines: g.lines, scale: scale, legend: legend };
}

// ---- the way to the goal: seven steps, the first open one is where it hurts most ----
// Order: spending in plan, one month as a reserve, expensive debts, full reserve, other debts, investing, freedom.
var DEAR = 8;   // per cent of interest from which a debt comes before saving
function dearDebt(d) { return d.rest > 0 && ((d.zins || 0) >= DEAR || debtMonths(d) === 'Rate zu klein'); }
function debtDone(list) {
  var rest = 0, start = 0, i;
  for (i = 0; i < list.length; i++) { rest += list[i].rest || 0; start += Math.max(list[i].start || 0, list[i].rest || 0); }
  return rest > 0 ? part(1 - rest / start) : 1;
}
// pockets for spending that are above their plan: [[name, amount], ...], the highest first
function overspent(c) {
  var out = [], i, n;
  for (i = 0; i < POCKETS.length; i++) { n = POCKETS[i][0]; if (c.st[n] === 'ROT') { out.push([n, c.ist[n] - c.soll[n]]); } }
  return out.sort(function (a, b) { return b[1] - a[1]; });
}
function waySteps() {
  var w = wealth(), c = calc(), plan = state.income > 0, over = overspent(c), sum = 0, rate = w.soll, i, soll = 0, dear = state.debts.filter(dearDebt), out;
  for (i = 0; i < over.length; i++) { sum += over[i][1]; soll += c.soll[over[i][0]]; }
  out = [[T('Ausgaben im Plan'), plan ? (sum > 0 ? Math.min(0.99, soll / (soll + sum)) : 1) : 0],
    [T('Ein Monat Reserve'), w.ngMonthly > 0 ? part(w.ngStand / w.ngMonthly) : 0],
    [T('Teure Schulden weg'), dear.length ? Math.min(0.99, debtDone(dear)) : 1],
    [T('Notgroschen voll'), w.ngZiel > 0 ? part(w.ngStand / w.ngZiel) : 0],
    [T('Schuldenfrei'), w.schulden > 0 ? Math.min(0.99, debtDone(state.debts)) : 1],
    [T('Regelmäßig investieren'), rate > 0 ? part(w.schnitt / rate) : 0],
    [T('Finanziell frei'), w.freiheit > 0 ? w.fort : 0]];
  return out.map(function (x) { return { name: x[0], ratio: x[1], done: x[1] >= 0.9999 }; });
}
function wayStep() {
  var s = waySteps(), i;
  for (i = 0; i < s.length - 1; i++) { if (!s[i].done) { return i; } }
  return i;
}
// the plan for one step, with numbers from the own data
function way(step) {
  var s = waySteps(), open = wayStep(), w = wealth(), c = calc(), extra = c.basis * 0.05, done = 0, r = { why: '', plan: [], gain: '' }, joyless = joyStats(moveDay(todayKey(), -89), todayKey()).joyless, i, d, v, n, list;
  function reserve(goal) {   // steps 1 and 3
    var missing = Math.max(0, goal - w.ngStand), rate = fundRate();
    if (!(goal > 0)) { r.plan.push(state.income > 0 ? T('Setze dein Ziel unter ☰ Ziele, Notgroschen.') : T('Trage zuerst dein Netto ein: ☰ Pockets, „Netto und Plan“.')); return; }
    r.plan.push(rate > 0 ? T('Lege am Zahltag zuerst {0} zurück, dann erst ausgeben.', eur(rate, 0)) : T('Gib dem Notgroschen einen Anteil: ☰ Pockets, Notgroschen.'));
    r.plan.push(T('Es fehlen noch {0}. Lass das Geld getrennt vom Alltag liegen.', eur(missing, 0)));
    if (rate > 0) { r.gain = T('In diesem Tempo noch {0}, mit 5 % mehr vom Netto nur {1}.', months(Math.ceil(missing / rate)), months(Math.ceil(missing / (rate + extra)))); }
  }
  for (i = 0; i < s.length; i++) { if (s[i].done) { done++; } }
  if (s[step].done && step > 0) {
    r.why = T('Das hast du geschafft. Darauf kannst du stolz sein.');
    r.plan.push(T('Weiter geht es mit: {0}', s[open].name));
  } else if (step === 0) {
    list = overspent(c);
    if (!(state.income > 0)) {
      r.why = T('Ohne dein Netto lässt sich kein Weg berechnen.');
      r.plan = [T('Trage zuerst dein Netto ein: ☰ Pockets, „Netto und Plan“.'), T('Wähle dort eine Vorlage für die Pockets.')];
    } else if (list.length) {
      n = list[0][0]; v = null;
      d = {};
      for (i = 0; i < state.bookings.length; i++) {
        if (ymOf(state.bookings[i].d) !== thisMonth() || (catInfo(state.bookings[i].cat) || ['', 'Alltag'])[1] !== n) { continue; }
        d[state.bookings[i].cat] = (d[state.bookings[i].cat] || 0) + state.bookings[i].amt;
        if (v === null || d[state.bookings[i].cat] > d[v]) { v = state.bookings[i].cat; }
      }
      r.why = T('{0} liegt diesen Monat {1} über dem Plan.', T(n), eur(list[0][1], 0));
      if (v !== null) { r.plan.push(T('Am meisten ging an {0}: {1}. Setze dort zuerst an.', T(v), eur(d[v], 0))); }
      r.plan.push(n === 'Fixkosten' && c.abosMonth > 0 ? T('Prüfe deine Abos, sie kosten {0} im Monat.', eur(c.abosMonth, 0)) : T('Setze Wünsche ab {0} erst auf die Warteliste.', eur(state.cfg.waitLimit, 0)));
      if (n === 'Alltag' && joyless) { r.plan[1] = joyText(joyless); }
      v = 0; for (i = 0; i < list.length; i++) { v += list[i][1]; }
      r.gain = T('Zurück im Plan bleiben dir im Monat {0} mehr für dein Ziel.', eur(v, 0));
    } else {
      r.why = T('Kein Pocket ist überzogen. Das ist die Grundlage für alles Weitere.');
      r.plan = [c.dayFree > 0 ? T('Heute sind noch {0} frei.', eur(c.dayFree)) : T('Heute ist nichts mehr frei. Morgen geht es weiter.'), joyless ? joyText(joyless) : T('Bleib bei der Sonntags-Routine, so merkst du Abweichungen früh.')];
    }
  } else if (step === 1) {
    r.why = T('Eine Monatsausgabe als Reserve schützt dich vor neuen Schulden.');
    reserve(w.ngMonthly);
  } else if (step === 2) {
    d = state.debts.filter(dearDebt).sort(function (a, b) { return (b.zins || 0) - (a.zins || 0); })[0];
    r.why = T('{0} kostet dich {1} % Zinsen, etwa {2} im Jahr.', d.name, percentText(d.zins || 0), eur(d.rest * (d.zins || 0) / 100, 0));
    if (debtMonths(d) === 'Rate zu klein') {
      r.plan = [T('Zahle mehr als {0} im Monat, sonst wächst die Schuld.', eur(Math.ceil(d.rest * d.zins / 1200), 0)), T('Reicht das Geld nicht, hilft eine kostenlose Schuldnerberatung.')];
    } else {
      r.plan = [d.rate > 0 ? T('Zahle mehr als die Rate von {0}, auch kleine Beträge zählen.', eur(d.rate, 0)) : T('Trage eine Rate ein: ☰ Ziele, Schulden.'), T('Frage nach einem niedrigeren Zins oder einer Umschuldung.')];
    }
    v = { rest: d.rest, zins: d.zins, rate: (d.rate || 0) + extra };
    i = debtMonths(v); n = debtMonths(d);
    if (typeof i === 'number') { r.gain = typeof n === 'number' && n > i ? T('Mit {0} mehr im Monat bist du {1} früher fertig.', eur(extra, 0), months(n - i)) : T('Mit {0} im Monat dauert es noch {1}.', eur(v.rate, 0), months(i)); }
  } else if (step === 3) {
    r.why = w.ngZiel > 0 ? T('Dein Ziel sind {0}. Üblich sind zwei bis drei Monatsgehälter.', eur(w.ngZiel, 0)) : T('Üblich sind zwei bis drei Monatsgehälter.');
    reserve(w.ngZiel);
  } else if (step === 4) {
    list = state.debts.filter(function (x) { return x.rest > 0; }).sort(function (a, b) { return a.rest - b.rest; });
    r.why = T('Es sind noch {0} Schulden. Jede bezahlte macht die nächste leichter.', eur(w.schulden, 0));
    r.plan = [T('Zuerst {0} mit {1}, das ist die kleinste.', list[0].name, eur(list[0].rest, 0)), w.rateSum > 0 ? T('Ist sie weg, geht ihre Rate an die nächste.') : T('Trage eine Rate ein: ☰ Ziele, Schulden.')];
    i = Math.ceil(w.schulden / (w.rateSum + extra)); n = w.rateSum > 0 ? Math.ceil(w.schulden / w.rateSum) : 0;
    if (extra > 0) { r.gain = n > i ? T('Mit {0} mehr im Monat bist du {1} früher fertig.', eur(extra, 0), months(n - i)) : T('Mit {0} im Monat dauert es noch {1}.', eur(w.rateSum + extra, 0), months(i)); }
  } else if (step === 5) {
    r.why = T('Du investierst im Schnitt {0} vom Netto, dein Plan sind {1}.', percent1(w.schnitt), percent1(w.soll));
    r.plan = [w.soll > 0 ? T('Richte einen Dauerauftrag über {0} am Zahltag ein.', eur(w.soll * c.basis, 0)) : T('Gib Investieren einen Anteil: ☰ Pockets, Investieren.'), T('Trage jede Einzahlung unter Wohlstand ein.')];
    v = yearsFree(w.netto, w.freiheit, w.rend, w.soll * c.basis * 12);
    if (w.freiheit > 0 && v !== 'nie') { r.gain = T('Mit deinem Plan noch {0} bis zur Freiheit.', yearsText(v)); }
  } else {
    r.why = T('{0} von {1} sind geschafft.', eur(Math.max(0, w.netto), 0), eur(w.freiheit, 0));
    r.plan = [T('Mit 10 % Sparrate dauert es {0}, mit 20 % {1}.', yearsText(w.sc[1].y), yearsText(w.sc[2].y)), T('Steigt dein Netto, lege die Hälfte vom Plus zusätzlich an.')];
    if (w.entn > 0) { r.gain = T('Jede {0} weniger im Monat senken dein Ziel um {1}.', eur(10, 0), eur(120 / w.entn, 0)); }
  }
  return { done: T('{0} von {1} Schritten geschafft', done, s.length), why: r.why, plan: r.plan, gain: r.gain,
    title: step === open && !s[step].done ? T('Hier drückt der Schuh: {0}', s[step].name) : s[step].name,
    steps: s.map(function (x, k) { return item((k + 1) + '. ' + x.name, x.done ? '✓' : pct(Math.min(0.99, x.ratio)), x.done ? 'ok' : (k === open ? 'bad' : 'muted'), { ratio: x.ratio, chosen: k === step }); }) };
}
function assetForm(i) {
  var a = state.assets[i];
  return { name: a.name, stand: hasStand(a) ? percentText(standNow(a)) : '', fixed: !!pocketOfAsset(a.name) };
}
// Only a minus moves money here, and not the value that is already there: after too much was taken out it is below 0.
function takesOut(i, text) { var a = state.assets[i], amt = amountOf(text); return amt < 0 && !(hasStand(a) && amt === standNow(a)); }
function standInfo(i, text) { return moveInfo(state.assets[i].name, takesOut(i, text) ? text : ''); }
// a minus is no value, it takes that much out today
function saveAsset(i, name, standText) {
  var a = state.assets[i], empty = trimmed(standText) === '', stand = empty ? 0 : amountOf(standText), out = takesOut(i, standText), k, error;
  name = assetForm(i).fixed || trimmed(name) === T(a.name) ? a.name : trimmed(name);   // a built-in name stays German inside
  if (!name) { return T('Name fehlt.'); }
  for (k = 0; k < state.assets.length; k++) { if (k !== i && state.assets[k].name.toLowerCase() === name.toLowerCase()) { return T('Diesen Namen gibt es schon.'); } }
  if (isNaN(stand)) { return T('Der Stand ist keine Zahl, z. B. 500.'); }
  if (out) { error = moveMoney(0, a.name, stand, todayKey(), T('Entnahme')); if (error) { return error; } }
  for (k = 0; k < state.deposits.length; k++) { if (state.deposits[k].asset === a.name) { state.deposits[k].asset = name; } }
  a.name = name;
  if (out) { return ''; }
  if (empty) { setStand(a, null); delete a.hist; }
  else if (!hasStand(a) || stand !== standNow(a)) { setStand(a, stand); a.hist = a.hist || {}; a.hist[thisMonth()] = stand; }
  return '';
}
function assetNames() { return state.assets.map(function (a) { return a.name; }); }
function depositForm(id) {
  var d = id ? findIn(state.deposits, id) : null, b = id && !d ? findBooking(id) : null, names = assetNames();
  if (b) { d = { amt: b.amt, asset: assetOfBooking(b), d: b.d, note: b.note }; }
  return { id: d ? id : 0, amount: d ? amountText(d.amt) : '', asset: d ? d.asset : (names[2] || names[0] || ''), day: d ? d.d : todayKey(), note: d ? d.note || '' : '' };
}
function saveDeposit(id, amtText, asset, day, note) {
  var amt = amountOf(amtText);
  return amt ? moveMoney(id, asset, amt, day, note) : T('Betrag fehlt, z. B. 50.');
}
function deleteDeposit(id) {
  var d = findIn(state.deposits, id);
  if (!d) { return deleteBooking(id); }
  return closedText(d.d) || removeIn(state.deposits, id);
}
function planForm() { return { profit: percentText(state.cfg.rendite), payout: percentText(state.cfg.entnahme), year: state.cfg.jahresManual > 0 ? percentText(state.cfg.jahresManual) : '' }; }
function savePlan(profitText, payoutText, yearText) {
  var r = decimalOf(profitText), e = decimalOf(payoutText), y = numberOf(yearText);
  if (r < 0 || r > 30) { return T('Rendite: bitte 0 bis 30, z. B. 5.'); }
  if (e <= 0 || e > 30) { return T('Entnahme: bitte bis 30 und mehr als 0, z. B. 4.'); }
  if (y < 0) { return T('Die Jahresausgaben sind keine Zahl.'); }
  state.cfg.rendite = r; state.cfg.entnahme = e; state.cfg.jahresManual = y;
  return '';
}

// ---- was it worth it? ----
// joy = 100, 50 or 0, an optional field of a booking. Only everyday spending is rated: rent, subscriptions and
// savings are decided elsewhere.
var ANSWERS = ['Ja', 'Geht so', 'Nein'], JOY = [100, 50, 0], MOST_RATED = 5;
function isRated(b) { return JOY.indexOf(b.joy) >= 0 && b.amt > 0 && groupOf(b.cat) === 0; }
// the largest everyday spendings of the routine week for JoyRow.qml
function ratings() {
  var w = routineWeek(), list = state.bookings.filter(function (b) { return b.d >= w.from && b.d <= w.to && b.amt > 0 && groupOf(b.cat) === 0; });
  list.sort(function (a, b) { return b.amt - a.amt || a.id - b.id; });
  return list.slice(0, MOST_RATED).map(function (b) { return { key: b.id, title: T(b.cat), detail: dshort(b.d) + (b.note ? ' · ' + b.note : ''), value: eur(b.amt), answer: isRated(b) ? ANSWERS[JOY.indexOf(b.joy)] : '' }; });
}
// the same answer again takes it back
function rate(id, answer) {
  var b = findBooking(id), joy = JOY[ANSWERS.indexOf(answer)];
  if (b && b.joy === joy) { delete b.joy; } else if (b) { b.joy = joy; }
}
// Score from 0 to 100, every rating weighs as much as its money; -1 = nothing rated. cats: the most money first.
// joyless = the category where the most money brought little joy, null if there is none.
function joyStats(from, to) {
  var per = {}, r = { score: -1, sum: 0, count: 0, cats: [], joyless: null }, points = 0, i, b, k, x;
  for (i = 0; i < state.bookings.length; i++) {
    b = state.bookings[i];
    if (b.d < from || b.d > to || !isRated(b)) { continue; }
    x = per[b.cat] = per[b.cat] || { cat: b.cat, sum: 0, points: 0 };
    x.sum += b.amt; x.points += b.amt * b.joy; r.sum += b.amt; points += b.amt * b.joy; r.count++;
  }
  for (k in per) { if (per.hasOwnProperty(k)) { per[k].score = Math.round(per[k].points / per[k].sum); r.cats.push(per[k]); } }
  r.cats.sort(function (a, c) { return c.sum - a.sum; });
  function lost(c) { return c.sum * 100 - c.points; }
  r.cats.forEach(function (c) { if (c.score < 50 && (!r.joyless || lost(c) > lost(r.joyless))) { r.joyless = c; } });
  if (r.count) { r.score = Math.round(points / r.sum); }
  return r;
}
function joyText(c) { return T('{0} hat {1} gekostet und wenig Freude gebracht. Dort tut Sparen am wenigsten weh.', T(c.cat), eur(c.sum, 0)); }
function yearJoy(y) {   // fourth segment of the year
  var s = joyStats(y * 10000 + 101, y * 10000 + 1231), ym = thisMonth(), last = addMonths(ym, -1), now, old, facts = [], d;
  if (!s.count) { return { facts: [], rows: [], tip: '' }; }
  now = joyStats(ym * 100 + 1, ym * 100 + 31).score; old = joyStats(last * 100 + 1, last * 100 + 31).score; d = now - old;
  facts.push(item(T('Dein Score'), T('{0} von 100', s.score), s.score >= 50 ? 'ok' : 'warn', { detail: N(s.count, '{0} bewertete Ausgabe', '{0} bewertete Ausgaben') + ', ' + eur(s.sum, 0) }));
  if (y === thisYear() && now >= 0 && old >= 0) { facts.push(item(T('Diesen Monat'), T('{0} von 100', now), '', { detail: d === 0 ? T('wie letzten Monat') : T('{0} gegenüber letztem Monat', (d > 0 ? '+' : '−') + Math.abs(d)) })); }
  return { facts: facts, rows: s.cats.slice(0, 7).map(function (c) { return item(T(c.cat), String(c.score), c === s.joyless ? 'bad' : '', { ratio: c.score / 100, detail: eur(c.sum, 0) }); }),
    tip: s.joyless ? joyText(s.joyless) : T('Dein Geld geht dorthin, wo es dir Freude macht. Weiter so!') };
}

// ---- year ----
function thisYear() { return today0().getFullYear(); }
function yearPage(y) {
  var d = yearData(y), t = d.tot, now = y === thisYear(), columns = [], pockets = [], cats = [], max = 1, over = false, i, m, n, q, bad;
  for (i = 0; i < 12; i++) { m = d.mo[i]; max = Math.max(max, Math.max(0, m.spend) + Math.max(0, m.saved), m.inc); }   // more taken out than put in is no bar
  for (i = 0; i < 12; i++) {
    m = d.mo[i]; bad = m.inc > 0 && m.spend > m.inc; over = over || bad;
    columns.push({ label: LANG === 'ar' || LANG === 'zh' || LANG === 'th' ? String(i + 1) : MONTHS[i].charAt(0).toUpperCase(), ratio: Math.max(0, m.spend / max), more: Math.max(0, m.saved / max), mark: m.inc / max, color: bad ? COLORS.ringBad : COLORS.green,
      text: MONTHS[i] + ': ' + (m.n || m.inc || m.saved ? T('{0} ausgegeben, {1} gespart', eur(m.spend, 0), eur(m.saved, 0)) + '\n' + (m.inc > 0 ? T('von {0} Einnahmen, Sparquote {1}', eur(m.inc, 0), pct(m.saved / m.inc)) : T('keine Einnahmen')) : T('keine Daten') + '\n ') });
  }
  m = 1;
  for (i = 0; i < POCKETS.length; i++) { m = Math.max(m, d.pk[POCKETS[i][0]] || 0); }
  for (i = 0; i < POCKETS.length; i++) { n = POCKETS[i][0]; q = d.pk[n] || 0; pockets.push(item(T(n), eur(q, 0), '', { ratio: Math.max(0, q / m), detail: T('Ø ') + eur(t.months ? q / t.months : 0, 0) })); }
  for (i = 0; i < d.cats.length; i++) { cats.push(item(T(d.cats[i][0]), eur(d.cats[i][1], 0), '', { ratio: Math.max(0, d.cats[i][1]) / Math.max(1, d.cats[0][1]), detail: t.spend > 0 && d.cats[i][1] > 0 ? pct(d.cats[i][1] / t.spend) : '' })); }
  return { month: now ? today0().getMonth() : 11, months: columns, tooMuch: over, pockets: pockets, categories: cats,
    info: t.months ? N(t.months, '{0} Monat mit Daten', '{0} Monate mit Daten') : T('Keine Daten'),
    facts: [item(T('Einnahmen'), eur(t.inc, 0)), item(T('Ausgaben ohne Sparen'), eur(t.spend, 0), t.inc > 0 && t.spend > t.inc ? 'bad' : ''),
      item(T('Gespart und investiert') + (t.inc ? ' (' + pct(t.saved / t.inc) + ')' : ''), eur(t.saved, 0), 'ok')] };
}

// ---- categories: own ones, other names, hidden ones ----
var CAT_ARTS = ['Notwendig', 'Wunsch', 'Kultur', 'Unerwartet'], MAX_SHOWN = 24;   // 24 tiles fit into the booking window
function customIndex(cat) { for (var i = 0; i < state.customCats.length; i++) { if (state.customCats[i][0] === cat) { return i; } } return -1; }
// the category that was made together with an own Pocket
function pocketOfCat(cat) { var list = state.customPockets || [], i; for (i = 0; i < list.length; i++) { if (list[i].cat === cat) { return list[i]; } } return null; }
// hidden ones too, at the end
function allNames(g) {
  var hidden = [], i;
  for (i = 0; i < CATS.length; i++) { if (groupOf(CATS[i][0]) === g && isHidden(CATS[i][0])) { hidden.push(CATS[i][0]); } }
  return groupNames(g).concat(hidden.sort(function (a, b) { return T(a).localeCompare(T(b)); }));
}
function categoryPockets() { return POCKETS.map(function (p) { return p[0]; }).filter(function (n) { return n !== 'Investieren'; }).reverse(); }
function categoryForm(cat) {
  var c = catInfo(cat), own = !c || (customIndex(cat) >= 0 && !pocketOfCat(cat));
  return { own: own, name: c ? T(cat) : '', pocket: c ? c[1] : 'Alltag', art: c ? Math.max(0, CAT_ARTS.indexOf(c[2])) : 1, shown: !isHidden(cat) };
}
function hasArt(pocket) { return pocket === 'Alltag' || pocket === 'Fixkosten'; }
function sameWord(a, b) { return a.toLowerCase() === b.toLowerCase(); }
// old = '' for a new one. Built-in categories keep their Pocket.
function saveCategory(old, name, pocket, art, shown) {
  var c = old ? catInfo(old) : null, at = old ? customIndex(old) : -1, own = categoryForm(old).own, group, i, linked;
  name = trimmed(String(name).replace(/[\u200e\u200f]/g, ''));
  if (!name) { return T('Name fehlt.'); }
  if (c && name === T(old).replace(/\u200f/g, '')) { name = old; }   // the translated name was not touched
  if (name !== old) {
    if (name.length > 18) { return T('Der Name ist zu lang, höchstens {0} Zeichen.', 18); }
    for (i = 0; i < CATS.length; i++) {
      if (CATS[i][0] !== old && (sameWord(CATS[i][0], name) || sameWord(T(CATS[i][0]).replace(/\u200f/g, ''), name))) { return T('Diese Kategorie gibt es schon, vielleicht ist sie ausgeblendet.'); }
    }
  }
  if (!own) { pocket = c[1]; }
  group = pocket === 'Alltag' ? 0 : (pocket === 'Fixkosten' ? 1 : 2);
  if (shown && (!c || isHidden(old) || groupOf(old) !== group) && groupNames(group).length >= MAX_SHOWN) { return T('Mehr als {0} Kategorien passen nicht in einen Reiter. Blende zuerst eine aus.', MAX_SHOWN); }
  art = hasArt(pocket) ? CAT_ARTS[art] : 'Sparen';
  if (!state.hiddenCats) { state.hiddenCats = {}; }
  if (at >= 0) {
    linked = pocketOfCat(old);
    if (linked) { linked.cat = name; }
    state.customCats[at] = [name, pocket, linked ? 'Sparen' : art];
    delete state.hiddenCats[old];
  } else if (name !== old) {   // new, or a built-in one with another name: the original is hidden
    state.customCats.push([name, pocket, c ? c[2] : art]);
    if (c) { state.hiddenCats[old] = 1; }
  }
  if (c && name !== old) {
    for (i = 0; i < state.bookings.length; i++) { if (state.bookings[i].cat === old) { state.bookings[i].cat = name; } }
    for (i = 0; i < state.chips.length; i++) { if (state.chips[i] === old) { state.chips[i] = name; } }
  }
  if (shown) { delete state.hiddenCats[name]; } else { state.hiddenCats[name] = 1; }
  syncCats();
  return '';
}
function deleteCategory(cat) {
  var i, n = 0;
  if (!categoryForm(cat).own) { return T('Diese Kategorie gehört fest dazu. Blende sie stattdessen aus.'); }
  for (i = 0; i < state.bookings.length; i++) { if (state.bookings[i].cat === cat) { n++; } }
  if (n) { return N(n, '{0} Buchung gehört zu dieser Kategorie. Blende sie stattdessen aus.', '{0} Buchungen gehören zu dieser Kategorie. Blende sie stattdessen aus.'); }
  state.customCats.splice(customIndex(cat), 1);
  i = state.chips.indexOf(cat); if (i >= 0) { state.chips.splice(i, 1); }
  if (state.hiddenCats) { delete state.hiddenCats[cat]; }
  syncCats();
  return '';
}

// ---- planned net income and templates for the Pockets, same numbers as in the HTML app ----
var PLANS = [null,   // 0 = the own shares stay
  [{ Fixkosten: 50, Notgroschen: 10, Jahreskosten: 5, Reisen: 7, Investieren: 6 }, { Fixkosten: 0, Notgroschen: 50, Jahreskosten: 0, Reisen: 0, Investieren: 30 }],
  [{ Fixkosten: 50, Notgroschen: 10, Jahreskosten: 0, Reisen: 0, Investieren: 10 }, { Fixkosten: 0, Notgroschen: 50, Jahreskosten: 0, Reisen: 0, Investieren: 30 }],
  [{ Fixkosten: 60, Notgroschen: 10, Jahreskosten: 5, Reisen: 0, Investieren: 10 }, { Fixkosten: 0, Notgroschen: 50, Jahreskosten: 0, Reisen: 0, Investieren: 40 }]];
// shares after choosing a template; own Pockets keep theirs and take it from their source, Alltag is the rest
function planShares(index, part) { return sharesOf(index ? PLANS[index][part] : null, part ? state.extra || {} : state.shares); }
function sharesOf(plan, from) {
  var map = {}, i, n;
  for (i = 0; i < POCKETS.length; i++) { n = POCKETS[i][0]; map[n] = plan && plan.hasOwnProperty(n) ? plan[n] : from[n] || 0; }
  (plan ? state.customPockets || [] : []).forEach(function (p) {
    if (p.source !== 'Alltag' && plan.hasOwnProperty(p.source)) { map[p.source] = Math.max(0, Math.round((map[p.source] - map[p.name]) * 10) / 10); }
  });
  if (plan) { map.Alltag = sourceAfter(map, '', 0, 'Alltag'); }
  return map;
}
function planText(index) {
  var map = planShares(index, 0), out = [], i, n;
  if (map.Alltag < 0) { return T('Mit deinen eigenen Pockets sind das mehr als 100 %.'); }
  for (i = 0; i < POCKETS.length; i++) { n = POCKETS[i][0]; if (map[n]) { out.push(T(n) + ' ' + percentText(map[n]) + ' %'); } }
  return out.join(' · ');
}
function netText() { return state.income > 0 ? amountText(state.income) : ''; }
function saveNet(text, index) {
  var net = parseAmount(text), shares = planShares(index, 0), extra = planShares(index, 1);
  if (!net) { return T('Netto fehlt.'); }
  if (shares.Alltag < 0 || extra.Alltag < 0) { return T('Mit deinen eigenen Pockets sind das mehr als 100 %.'); }
  state.income = net;
  if (index) { state.shares = shares; state.extra = extra; }
  return '';
}

// ---- currency and export ----
// One currency for the whole app. Changing it changes the sign, amounts are never converted: the app is offline.
// code, sign, decimals, and a scale that keeps the start values round (price limit of the wishes, milestones).
// The scale is not an exchange rate. A code stands where the sign may be missing in the fonts of the phone.
var CURRENCIES = [['EUR', '€', 2, 1], ['USD', '$', 2, 1], ['GBP', '£', 2, 1], ['CHF', 'CHF', 2, 1], ['PLN', 'zł', 2, 4], ['RUB', 'RUB', 2, 100],
  ['CNY', '¥', 2, 10], ['JPY', '¥', 0, 100], ['THB', '฿', 2, 40], ['KES', 'KSh', 2, 100], ['TZS', 'TSh', 0, 2000], ['EGP', 'EGP', 2, 50],
  ['MAD', 'MAD', 2, 10], ['SAR', 'SAR', 2, 4], ['AED', 'AED', 2, 4]];
var OWN_CURRENCY = 'OWN';                                  // a sign typed by the user
var SIGN_FIRST = { en: 1, zh: 1, th: 1, sw: 1 };           // "€5", all others "5 €"
var SIGNS = /EUR|USD|GBP|CHF|PLN|RUB|CNY|JPY|THB|KES|TZS|EGP|MAD|SAR|AED|KSh|TSh|zł|[\s\u00a0\u200e\u200f'\u2019€$£¥฿₽]/gi;
var FIRST_CURRENCY = { en: 'USD', pl: 'PLN', ru: 'RUB', sw: 'KES', zh: 'CNY', th: 'THB', ar: 'EGP' };   // all others: EUR
var active = CURRENCIES[0];
function currency() { return { code: active[0], decimals: active[2], scale: active[3] }; }
function findCurrency(at, value) { return CURRENCIES.filter(function (c) { return c[at] === value; })[0]; }
// files from before 1.4.0 only hold the sign
function readCurrency() {
  var cur = state.cfg.cur || '€';
  active = (state.cfg.curCode !== OWN_CURRENCY && (findCurrency(0, state.cfg.curCode) || findCurrency(1, cur))) || [OWN_CURRENCY, cur, 2, 1];
  CUR = active[1];
}
// The price limit of the wishes follows as long as it still is the start value.
function setCurrency(code, sign) {
  var untouched = state.cfg.waitLimit === CFG_DEFAULT.waitLimit * active[3];
  state.cfg.curCode = code; state.cfg.cur = code === OWN_CURRENCY ? sign : findCurrency(0, code)[1];
  delete state.cfg.curGuess;
  readCurrency();
  if (untouched) { state.cfg.waitLimit = CFG_DEFAULT.waitLimit * active[3]; }
}
function hasAmounts() {
  return state.income > 0 || state.balance !== null || ['bookings', 'incomes', 'abos', 'deposits', 'wishes', 'trips', 'debts'].some(function (k) { return (state[k] || []).length > 0; }) ||
    state.assets.some(function (a) { return a.stand !== null; });
}
// on a new phone the currency follows the language until one is chosen
function guessCurrency(lang) {
  if (hasAmounts() || (state.cfg.cur && !state.cfg.curGuess)) { return; }
  setCurrency(FIRST_CURRENCY[lang] || 'EUR');
  state.cfg.curGuess = 1;
}
function currencyLabel(c) { return c[0] === c[1] ? c[0] : c[0] + ' ' + c[1]; }
function currencyName() { return active[0] === OWN_CURRENCY ? CUR : currencyLabel(active); }
// for CurrencyPanel.qml: [code, text, chosen]
function currencyChoices() {
  var own = active[0] === OWN_CURRENCY;
  return CURRENCIES.map(function (c) { return [c[0], currencyLabel(c), c === active]; }).concat([[OWN_CURRENCY, T('Eigene') + (own ? ' ' + CUR : ''), own]]);
}
function ownSign() { return active[0] === OWN_CURRENCY ? CUR : ''; }
// returns the sign, or '' when it cannot stand beside an amount
function checkedSign(typed) { typed = trimmed(typed); return /^[^\s\d.,;"'+\-\u2212\u2013]{1,4}$/.test(typed) ? typed : ''; }
// for Excel and LibreOffice: expenses, income and deposits, sorted by date
function csvText() {
  var comma = NUMFMT[LANG][1] === ',', sep = comma ? ';' : ',', code = active[0] === OWN_CURRENCY ? CUR : active[0], rows = [], i, b, ci;
  function plain(v) { return String(v === null || v === undefined ? '' : v).replace(/[\u200e\u200f]/g, ''); }
  function quoted(v) { v = plain(v); return v.indexOf(sep) >= 0 || /["\r\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
  function number(x) { var t = (Math.round(x * 100) / 100).toFixed(2); return comma ? t.replace('.', ',') : t; }
  function date(k) { return Math.floor(k / 10000) + '-' + pad(Math.floor(k / 100) % 100) + '-' + pad(k % 100); }
  for (i = 0; i < state.bookings.length; i++) { b = state.bookings[i]; ci = catInfo(b.cat); rows.push([date(b.d), T('Ausgabe'), T(b.cat), ci ? T(ci[1]) : '', number(b.amt), code, b.note]); }
  for (i = 0; i < state.incomes.length; i++) { b = state.incomes[i]; rows.push([date(b.d), T('Einnahme'), T(b.art), '', number(b.amt), code, b.note]); }
  for (i = 0; i < (state.deposits || []).length; i++) { b = state.deposits[i]; rows.push([date(b.d), T('Einzahlung'), T(b.asset), T('Investieren'), number(b.amt), code, b.note]); }
  rows.sort(function (x, y) { return x[0] < y[0] ? -1 : (x[0] > y[0] ? 1 : 0); });
  rows.unshift([T('Datum'), T('Typ'), T('Kategorie'), T('Pocket'), T('Betrag'), T('Währung'), T('Notiz')]);
  return '\ufeff' + rows.map(function (r) { return r.map(quoted).join(sep); }).join('\r\n') + '\r\n';
}

// ---- introduction ----
var TOUR_PAGES = 5;
// steps: [sign, title, text]
function tour(n) {
  var pages = [
    function () { return [T('Willkommen bei Cretum'), [
      ['1', T('Weniger Kram, mehr Freiheit'), T('Cretum ist Latein und steht für Auswählen und Wachsen. Was du heute weglässt, wird morgen deine Freiheit.')],
      ['2', T('Inspiriert von Kakeibo'), T('So heißt das Haushaltsbuch aus Japan: buchen, was du ausgibst, und jede Woche kurz zurückschauen.')],
      ['3', T('Alles bleibt bei dir'), T('Deine Daten liegen nur auf diesem Gerät. Es gibt kein Konto und keinen Server.')]]]; },
    function () { return [T('So hängt alles zusammen'), [
      ['1', T('Netto'), T('Trage es einmal ein, unter ☰ Pockets.')],
      ['2', T('Pockets'), T('Dein Netto wird in Prozenten auf sie verteilt.')],
      ['3', T('Buchen'), T('Betrag und Kategorie. Jede Kategorie gehört zu einem Pocket.')],
      ['4', T('Heute frei'), T('So viel geht heute noch, ohne den Plan zu sprengen.')],
      ['5', T('Sonntag'), T('Woche prüfen und vier Fragen beantworten, etwa 10 Minuten.')]]]; },
    function () { return [T('Übersicht'), [
      ['image:add', T('Buchen'), T('Betrag tippen, Kategorie antippen, speichern.')],
      ['image:date', T('Datum'), T('Zeigt die ganze Seite so, wie sie an einem früheren Tag war. Die Leiste kannst du auch vom rechten Rand hereinziehen.')],
      [String(kdate(todayKey()).getDate()), T('Diese Woche'), T('Tippe einen Tag an, um nachzutragen oder „nichts ausgegeben“ zu setzen.')],
      ['●', T('Status'), T('Grün, Gelb oder Rot zeigt, ob der Monat im Plan ist.')]]]; },
    function () { return [T('Pockets'), [
      ['○', T('Fixkosten') + ', ' + T('Alltag'), T('Der Ring zeigt, wie viel schon verbraucht ist.')],
      ['●', T('Sparen'), T('Bei den anderen Pockets zeigt der Ring, wie viel schon gespart ist.')],
      ['%', T('Anteil ändern'), T('Tippe ein Pocket an und wähle, von welchem anderen das Geld kommt. Es bleiben immer 100 %.')],
      ['+', T('Kategorien'), T('Unten in der Leiste: neue anlegen, umbenennen oder ausblenden.')]]]; },
    function () { return [T('Menü und Sicherung'), [
      ['image:menu', T('Alle Seiten'), T('Du kannst auch von Seite zu Seite wischen, auf dem Display und auf der Tastatur.')],
      ['image:language', T('Einstellungen'), T('PIN, Linkshänder, dunkles Design und Sprache. Dort findest du auch diese Einführung wieder.')],
      ['7', T('Sonntag'), T('Am Ende der Routine speichert die App von selbst eine Sicherung.')],
      ['↓', T('Sicherung'), T('Jeden Tag von selbst, am besten auf eine SD-Karte. Laden kannst du sie unter ☰ Einstellungen.')]]]; }], p = pages[n](), dots = '', i;
  for (i = 0; i < TOUR_PAGES; i++) { dots += i === n ? '● ' : '○ '; }
  return { title: p[0], steps: p[1], dots: dots.replace(/ $/, '') };
}
// only on a new phone, not for someone who already has data
// ---- setup on a new phone, see SetupPage.qml ----
// It asks for three numbers: net, fixed costs, and what the month already cost. state.setup keeps the step
// (the app may be closed in between) and the typed costs.
function setupDue() { return tourDue() || !!(state.setup && state.setup.step > 1 && !state.setup.done); }
function setupData() { if (!state.setup) { state.setup = {}; } return state.setup; }
function setupStep() { var s = state.setup; return s && !s.done && s.step > 1 ? s.step : 1; }
function rememberStep(n) { var s = setupData(); if (!s.done) { s.step = n; } }
function setupDone() { setupData().done = 1; tourSeen(); }
var SETUP_TITLES = ['Willkommen bei Cretum', 'Was kommt jeden Monat aufs Konto?', 'Was geht jeden Monat sicher weg?', 'So könnte dein Geld arbeiten',
  'Was hast du diesen Monat im Alltag schon ausgegeben?', 'Geschafft'];
var SETUP_HELP = ['In zwei Minuten weißt du, was heute noch frei ist. Alles bleibt auf diesem Gerät.', 'Schwankt es? Nimm einen schwachen Monat. Du kannst alles später ändern.',
  'Schätzen reicht. Die Prozente rechnet die App aus.', 'Tippe eine Zeile an, um den Anteil zu ändern. Es bleiben immer 100 %.',
  'Geschätzt nach dem heutigen Datum. Ändere die Zahl, wenn du es genauer weißt.', '', 'Deine Buchungen bleiben. Gespeichert wird erst nach dem letzten Schritt.'];
function setupTitle(step, lang) { return text(SETUP_TITLES[step - 1], lang); }
function setupHelp(step, trial, lang) { var s = SETUP_HELP[step === 1 && trial ? 6 : step - 1]; return s && text(s, lang); }
function setupParts(step) {
  var out = [], i;
  for (i = 1; i < 6; i++) { out.push({ ratio: 1, color: COLORS[i <= step ? 'green' : 'track'] }); }
  return out;
}
// Without a net there is nothing to divide. The month is only asked for when it has begun and is still empty.
function setupNext(step) { return step === 2 && !(state.income > 0) ? 6 : (step === 4 && !spentDue() ? 6 : step + 1); }
function setupCosts() { return (state.setup && state.setup.costs) || ['', '', '', '']; }
// sum of the typed costs, -1 = one of them is not a number
function costSum(texts) {
  var sum = 0, i, n;
  for (i = 0; i < texts.length; i++) { n = numberOf(texts[i]); if (n < 0) { return -1; } sum += n; }
  return Math.round(sum * 100) / 100;
}
function costPercent(sum) { return Math.ceil(sum / state.income * 100 - 1e-9); }
function costsText(texts) {
  var sum = costSum(texts);
  return sum > 0 && state.income > 0 ? T('Zusammen {0}, das sind {1} % vom Netto.', eur(sum, 0), costPercent(sum)) : '';
}
// The rest is divided like the Kakeibo template. When little is left, it goes to everyday life and the first reserve.
function planFor(fixed) {
  var base = PLANS[1][0], rest = 100 - fixed, tight = fixed > 65, map = { Fixkosten: fixed }, n;
  for (n in base) { if (base.hasOwnProperty(n) && n !== 'Fixkosten') { map[n] = tight ? 0 : Math.round(base[n] * rest / 50); } }
  if (tight) { map.Notgroschen = Math.round(rest / 5); map.Jahreskosten = Math.round(rest / 10); }
  return map;
}
// Shares that were changed by hand only go when the costs or the net are different.
function saveCosts(texts) {
  var s = setupData(), sum = costSum(texts), key = sum + '/' + state.income, shares;
  if (sum < 0) { return T('Bitte nur Beträge eintragen, z. B. 800.'); }
  if (sum > 0 && s.key !== key) {
    if (costPercent(sum) >= 100) { return T('Das ist so viel wie dein Netto oder mehr. Prüfe die Beträge oder tippe auf „Später“.'); }
    shares = sharesOf(planFor(costPercent(sum)), state.shares);
    if (shares.Alltag < 0) { return T('Mit deinen eigenen Pockets sind das mehr als 100 %.'); }
    state.shares = shares; s.key = key;
  }
  s.costs = texts;
  return '';
}
function setupRows() {
  var names = ['Fixkosten', 'Alltag'], c = calc();
  POCKETS.forEach(function (p) { if (names.indexOf(p[0]) < 0) { names.push(p[0]); } });
  return names.map(function (n) {
    return item(T(n), percentText(state.shares[n]) + ' %', '', { pocket: n, ratio: part((state.shares[n] || 0) / 100), detail: eur(c.soll[n], 0) });
  });
}
function setupNote() { return state.shares.Fixkosten > 65 ? T('Die Fixkosten brauchen viel Platz. Fang klein an, auch wenig Gespartes zählt.') : ''; }
// Everyday bookings of this month, null = none. A start on the 1st needs no question either.
function spentDue() {
  var ym = thisMonth(), i, c;
  if (!(state.income > 0) || todayKey() % 100 === 1 || monthClosed(ym)) { return false; }
  for (i = 0; i < state.bookings.length; i++) { c = catInfo(state.bookings[i].cat); if (ymOf(state.bookings[i].d) === ym && (!c || c[1] === 'Alltag')) { return false; } }
  return true;
}
function spentGuess() { var c = calc(); return String(Math.round(c.soll.Alltag * (c.day - 1) / c.daysInMonth)); }
function spentText(typed) {
  var c = calc(), n = numberOf(typed), left = c.soll.Alltag - n;
  if (n < 0) { return ''; }
  return left > 0 ? T('Dann bleiben {0} bis zum Monatsende, etwa {1} pro Tag.', eur(left, 0), eur(left / (c.daysInMonth - c.day + 1), 0)) :
    T('Das Geld für den Alltag ist diesen Monat schon weg. Nächsten Monat geht es frisch los.');
}
// One booking for everything before the start. It lies before this week if it can, so the week starts empty.
function saveSpent(typed) {
  var n = numberOf(typed), t = todayKey(), before = moveDay(t, -((kdate(t).getDay() + 6) % 7) - 1);
  if (n < 0) { return T('Betrag fehlt, z. B. 12,50.'); }
  return n ? putBooking(0, n, 'Sonstiges', T('Vor dem Start'), ymOf(before) === ymOf(t) ? before : moveDay(t, -1)) : '';
}
function setupResult() {
  if (!(state.income > 0)) { return { free: '', text: T('Dein Netto kannst du jederzeit unter Pockets eintragen.') }; }
  return { free: eur(Math.max(0, calc().dayFree)), text: T('Nächster Schritt: am Sonntag kurz zurückschauen, etwa 10 Minuten.') };
}

function tourDue() { return !(state.tour && state.tour.seen) && !state.bookings.length && !(state.income > 0) && !hasPin(); }
function tourSeen() { if (!state.tour) { state.tour = {}; } state.tour.seen = 1; }

// The Everyday money of the month as lines for donut.paintLines(): what is left after each day,
// green while at or above the even plan (dashed), red below it. Empty without a plan.
// ---- charts ----
// Collects lines for donut.paintLines(): add(from, to, color, width, dashed) with points [x, y] in the units of
// the chart; the same point twice gives a dot. Arabic charts run from right to left.
function plot(minX, maxX, minY, maxY) {
  var lines = [];
  function x(v) { v = (v - minX) / ((maxX - minX) || 1); return LANG === 'ar' ? 1 - v : v; }
  function y(v) { return (maxY - v) / ((maxY - minY) || 1); }
  function add(p, q, color, width, dashed) { lines.push([x(p[0]), y(p[1]), x(q[0]), y(q[1]), color, width, !!dashed]); }
  return { lines: lines, add: add, path: function (points, color, width, dashed) { for (var i = 1; i < points.length; i++) { add(points[i - 1], points[i], color, width, dashed); } } };
}
// one column for ColumnChart.qml, everything in relation to max
function column(label, value, mark, max, color, info) {
  return { label: label, ratio: Math.max(0, value / max), more: 0, mark: Math.max(0, mark / max), color: color, text: info };
}
function monthLetter(ym) { return LANG === 'ar' || LANG === 'zh' || LANG === 'th' ? String(ym % 100) : MONTHS[ym % 100 - 1].charAt(0).toUpperCase(); }
function part(x) { return Math.max(0, Math.min(1, x)); }
function burnLines() {
  var c = calc(), n = c.daysInMonth, soll = c.soll.Alltag || 0, cum = 0, pts = [[0, soll]], low = 0, d, a, b, da, db, f, m, g, add;
  if (!(soll > 0)) { return []; }
  for (d = 1; d <= c.day; d++) {
    cum += c.perDay[dkey(new Date(c.t.getFullYear(), c.t.getMonth(), d))] || 0;
    pts.push([d, soll - cum]); low = Math.min(low, soll - cum);
  }
  g = plot(0, n, low, soll); add = g.add;
  function over(p) { return p[1] - soll * (1 - p[0] / n); }   // above the plan = positive
  function shade(v) { return v >= -0.005 ? COLORS.green : COLORS.ringBad; }
  add([0, 0], [n, 0], COLORS.track, 3);
  add([c.day, soll], [c.day, low], COLORS.track, 3);
  add([0, soll], [n, 0], COLORS.muted, 3, true);
  for (d = 1; d < pts.length; d++) {
    a = pts[d - 1]; b = pts[d]; da = over(a); db = over(b);
    if (shade(da) === shade(db)) { add(a, b, shade(db), 7); continue; }
    f = da / (da - db); m = [a[0] + f, a[1] + f * (b[1] - a[1])];   // the colour changes where the plan is crossed
    add(a, m, shade(da), 7); add(m, b, shade(db), 7);
  }
  add(b, b, shade(over(b)), 19);
  return g.lines;
}

// ---- speed: the phone is slow and the bookings grow every year ----
// Position of a category in CATS by its name. The place is checked at every use, so renaming
// or adding categories needs no reset.
var catInfoPlain = catInfo, catPlace = {};
catInfo = function (name) {
  var i = catPlace['c' + name], c;
  if (i !== undefined && CATS[i] && CATS[i][0] === name) { return CATS[i]; }
  c = catInfoPlain(name);
  if (c) { catPlace['c' + name] = CATS.indexOf(c); }
  return c;
};
// Between hold() and release() nothing changes the state, so calc() and wealth() run only once.
var held = null, calcPlain = calc, wealthAll = wealth;
calc = function () {
  if (!held) { return calcPlain(); }
  if (!held.calc) { held.calc = calcPlain(); }
  return held.calc;
};
wealth = function () {
  if (!held) { return wealthAll(); }
  if (!held.wealth) { held.wealth = wealthAll(); }
  return held.wealth;
};
function hold() { held = {}; }
function release() { held = null; }
