
// ---- native part (tools/native.js), works on the same state as the HTML app ----
function loadState(text) {
  var s = null, ok = true;
  if (text) { try { s = JSON.parse(text); } catch (e) { s = null; } ok = !!(s && s.bookings && s.shares); }
  state = ok && s ? s : emptyState(null);
  syncPockets();
  migrateLoaded();
  fillAlltag(state.shares);
  if (state.extra) { fillAlltag(state.extra); }
  CUR = state.cfg.cur || '€';
  return ok;
}
function stateJson() { rememberNet(); return JSON.stringify(state); }
// net worth of every month, for the history on the wealth page
function rememberNet() {
  if (!state.netHist) { state.netHist = {}; }
  state.netHist[thisMonth()] = Math.round(wealth().netto);
}
function backupInfo(text) {
  var s = null;
  try { s = JSON.parse(text); } catch (e) { s = null; }
  return s && s.bookings && s.shares ? s.bookings.length : -1;
}
function fileDate() { var t = today0(); return t.getFullYear() + '-' + pad(t.getMonth() + 1) + '-' + pad(t.getDate()); }
function todayKey() { return dkey(today0()); }
function thisMonth() { return ymOf(todayKey()); }
function shiftDay(k, n) { var d = kdate(k); d.setDate(d.getDate() + n); return Math.min(dkey(d), todayKey()); }
function moveDay(k, n) { var d = kdate(k); d.setDate(d.getDate() + n); return dkey(d); }   // also into the future
function dayLabel(k) {
  var t = todayKey(), y = shiftDay(t, -1);
  return (k === t ? 'Heute, ' : (k === y ? 'Gestern, ' : '')) + dshort(k) + (ymOf(k) === ymOf(t) ? '' : kdate(k).getFullYear());
}
function row(b) { return { id: b.id, title: b.cat, detail: b.note || '', amount: eur(b.amt), day: dshort(b.d), key: b.d }; }
// The only place with colours. green is measured from the BlackBerry calendar; the text colours are darker
// and quieter relatives of it, readable on white and on tiles (checked in test_logic.js).
var BRIGHT = { ok: '#4F6A20', warn: '#775C23', bad: '#944C46', muted: '#606060', '': '#262626', off: '#9A9A96', page: '#FAFAFA',
  green: '#779933', saved: '#C3D49A', bar: '#E5E5E1', line: '#C9C9C3', panel: '#000000', onPanel: '#B0B0B0', onPanelOff: '#6A6A6A', onPanelGreen: '#A8CC5A',
  button: '#779933', pressed: '#4F6A20', tile: '#F1F1ED', selected: '#DFE7CE', onSelected: '#3C4F1B', track: '#E6E6E0', ringWarn: '#B8995A', ringBad: '#BD7A73' };
var DARK = { ok: '#A8CC5A', warn: '#D6B566', bad: '#E59A93', muted: '#A6A6A2', '': '#F2F2EE', off: '#6E6E6A', page: '#121212',
  green: '#779933', saved: '#C3D49A', bar: '#262626', line: '#454542', panel: '#000000', onPanel: '#B0B0B0', onPanelOff: '#6A6A6A', onPanelGreen: '#A8CC5A',
  button: '#779933', pressed: '#5C7829', tile: '#242424', selected: '#3C4A22', onSelected: '#DFE7CE', track: '#3A3A38', ringWarn: '#B8995A', ringBad: '#BD7A73' };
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
  return { title: ymName(ym), later: !!future || ym < ymOf(t), days: out };
}
function dayRows(k) {
  var out = [], s = sorted(), i;
  for (i = 0; i < s.length; i++) { if (s[i].d === k) { out.push(item(s[i].cat, eur(s[i].amt), '', { key: s[i].id, detail: s[i].note || '' })); } }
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
    dayCount: 'Tag ' + c.day + ' von ' + c.daysInMonth + ' · noch ' + (c.daysInMonth - c.day) + ' Tage',
    account: c.hasBal ? eur(c.verf, 0) : 'Kontostand fehlt', vorsatz: currentVorsatz(), hint: hint(c) };
}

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
      amount: per[k] ? '' + Math.round(per[k]) : (state.noSpend[k] ? '0' : (d > t ? '' : '–')) });
  }
  return { title: back === 0 ? 'Diese Woche' : (back === 1 ? 'Letzte Woche' : 'Vor ' + back + ' Wochen'), info: weekLabel(w) + ' · Alltag ' + eur(sum, 0), days: days, week: 'KW ' + weekNumber(w.mon) };
}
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
  return names.sort();
}
function findBooking(id) { for (var i = 0; i < state.bookings.length; i++) { if (state.bookings[i].id === id) { return state.bookings[i]; } } return null; }
function amountText(n) { return n.toFixed(2).replace('.', ','); }
function closedText(k) { return monthClosed(ymOf(k)) ? ymName(ymOf(k)) + ' ist abgeschlossen. Unter Sonntag wieder öffnen.' : ''; }
// what is left today after this booking; same rule as updateAfter() in the HTML app
function afterText(id, amtText, cat, k) {
  var c = calc(), amt = parseAmount(amtText), ci = catInfo(cat), v = c.dayFree, old = id ? findBooking(id) : null, oc = old ? catInfo(old.cat) : null;
  if (old && old.d === dkey(c.t) && (!oc || oc[1] === 'Alltag')) { v += old.amt; }
  if (amt && (!ci || ci[1] === 'Alltag') && k === dkey(c.t)) { v -= amt; }
  return eur(v);
}
// returns an error text, or '' when the booking was stored in state
function saveBooking(id, amtText, cat, note, k) {
  var amt = parseAmount(amtText), ci = catInfo(cat), old = id ? findBooking(id) : null;
  if (!amt) { return 'Betrag fehlt, z. B. 12,50.'; }
  if (!ci) { return 'Tippe eine Kategorie an.'; }
  var bl = closedText(k) || (old ? closedText(old.d) : '');
  if (bl) { return bl; }
  if (old) { old.amt = amt; old.cat = ci[0]; old.note = note; old.d = k; }
  else { state.bookings.push({ id: nextId(), d: k, cat: ci[0], amt: amt, note: note || '' }); }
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
  if (f.pocket && (!ci || ci[1] !== f.pocket)) { return false; }
  if (f.amount && (b.amt < AMOUNT_FROM[f.amount] || b.amt >= AMOUNT_TO[f.amount])) { return false; }
  text = (b.cat + ' ' + (b.note || '') + ' ' + b.amt.toFixed(2) + ' ' + amountText(b.amt) + ' ' + dshort(b.d)).toLowerCase();
  for (i = 0; i < words.length; i++) { if (text.indexOf(words[i]) < 0) { return false; } }
  return true;
}
function filterText(f) {
  var out = [];
  if (f.words) { out.push('„' + f.words + '“'); }
  if (f.pocket) { out.push(f.pocket); }
  if (f.amount) { out.push(AMOUNTS[f.amount] + ' ' + CUR); }
  if (f.order) { out.push(ORDERS[f.order]); }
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
  return { title: f.period === 0 ? ymName(ym) : (f.period === 1 ? 'Jahr ' + y : 'Alle Buchungen'), rows: out, sum: eur(sum), active: filterText(f),
    info: out.length ? (out.length === 1 ? '1 Buchung, ' : out.length + ' Buchungen, ') + eur(sum) : 'Keine Buchungen' };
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
  if (!weekDone(w.key)) { return [item('Sonntags-Routine offen', '>', 'warn', { key: 1, detail: 'Woche ' + weekLabel(w) })]; }
  if (n) { return [item('Warteliste: ' + n + ' zu entscheiden', '>', 'warn', { key: 2, detail: 'Wartezeit ist um' })]; }
  if (mc) { return [item('Monatsabschluss offen', '>', 'warn', { key: 1, detail: ymName(mc) })]; }
  return [];
}

// ---- Pockets ----
function pocketItem(n, c) {
  var r = c.soll[n] ? c.ist[n] / c.soll[n] : 0, s = c.st[n];
  return { name: n, ratio: r, percent: Math.round(r * 100) + ' %', color: COLORS[stClass(s)], ring: ringColor(stClass(s)), status: stLabel(s),
    mark: n === 'Alltag' ? c.day / c.daysInMonth : 0, amounts: eur(c.ist[n], 0) + ' / ' + eur(c.soll[n], 0) };
}
function pockets() {
  var c = calc(), list = [], i;
  for (i = 0; i < POCKETS.length; i++) { list.push(pocketItem(POCKETS[i][0], c)); }
  return { month: ymName(thisMonth()), list: list,
    hint: 'Strich am Alltag-Ring = heute (Tag ' + c.day + ' von ' + c.daysInMonth + ')',
    facts: [item('Status', c.ampel, ampelClass(c.ampel)), item('Sparquote', pct(c.sparquote)), item('Abos noch offen', eur(c.abosOpen, 0)), item('Konto verfügbar', c.hasBal ? eur(c.verf, 0) : '–')] };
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
  if (list.length > 9) { v = list.splice(8); m = 0; for (i = 0; i < v.length; i++) { m += v[i][1]; } list.push(['Weitere ' + v.length, m]); }
  for (i = 0; i < list.length; i++) { v = c.ist[n] ? list[i][1] / c.ist[n] : 0; cats.push(item(list[i][0] + ' · ' + pct(v), eur(list[i][1]), '', { ratio: v })); }
  if (n === 'Investieren' && invMonth(ym)) { cats.push(item('Einzahlungen (Wohlstand)', eur(invMonth(ym)))); }
  for (i = 0; i < 6; i++) { m = addMonths(ym, -i); v = pocketSum(n, m); months.push([m, v]); mx = Math.max(mx, v); }
  p.months = [];
  for (i = 0; i < 6; i++) { p.months.push(item(ymName(months[i][0]), eur(months[i][1], 0), '', { ratio: mx ? months[i][1] / mx : 0 })); }
  p.cats = cats;
  p.info = 'von ' + eur(c.soll[n]) + ' · ' + (state.shares[n] || 0) + ' % vom Netto' + (c.extras ? ' + ' + (state.extra[n] || 0) + ' % der Extras' : '');
  p.spent = eur(c.ist[n]);
  return p;
}

// ---- Sunday routine ----
function sunday() {
  var w = routineWeek(), done = weekDone(w.key), n = serie(), wk = state.weeks[w.key], v = currentVorsatz(), mc = monthToClose();
  var strip = [], months = [], k, i, d, sn, b = state.lastBackup;
  for (i = 11; i >= 0; i--) { d = new Date(w.mon.getFullYear(), w.mon.getMonth(), w.mon.getDate() - 7 * i); strip.push(weekDone(dkey(d))); }
  for (k in state.months) { if (state.months.hasOwnProperty(k) && state.months[k].closed) { months.push(+k); } }
  months.sort(function (a, b) { return b - a; });
  for (i = 0; i < months.length; i++) {
    sn = state.months[months[i]].snap || {};
    months[i] = item(ymName(months[i]), sn.ok ? 'OK' : '–', sn.ok ? 'ok' : 'warn', { key: months[i], detail: 'gespart ' + eur(sn.gespart || 0, 0) + ' / ' + eur(state.months[months[i]].goal || 0, 0) });
  }
  return { week: 'Woche ' + weekLabel(w), done: done, status: done ? 'Erledigt' : 'Offen', color: COLORS[done ? 'ok' : 'warn'],
    detail: done ? 'am ' + dfull(wk.at) : '5 Schritte, etwa 10 Minuten', serie: n === 1 ? '1 Woche in Folge' : n + ' Wochen in Folge',
    vorsatz: v ? 'Vorsatz: ' + v : '', strip: strip, backup: b ? 'Letzte Sicherung: ' + dfull(b.d) : 'Bei „Fertig“ wird automatisch gesichert.',
    toClose: mc, toCloseText: mc ? ymName(mc) + ' abschließen' : '', months: months };
}
var STEPS = ['Belege der Woche', 'Einnahmen', 'Kontostand', 'Woche im Blick', 'Die 4 Kakeibo-Fragen'];
function stepReceipts() {
  var w = routineWeek(), ws = weekStats(w), rows = [], empty = 0, i, d, k;
  for (i = 0; i < 7; i++) {
    d = new Date(w.mon.getFullYear(), w.mon.getMonth(), w.mon.getDate() + i); k = dkey(d);
    if (ws.days[k]) { rows.push(item(dshort(k), eur(ws.days[k]), '', { key: k })); }
    else if (state.noSpend[k]) { rows.push(item(dshort(k), 'nichts ausgegeben', 'ok', { key: k })); }
    else { rows.push(item(dshort(k), 'leer', 'warn', { key: k })); empty++; }
  }
  return { rows: rows, empty: empty, text: 'Woche ' + weekLabel(w) + ': ' + (empty ? empty + (empty === 1 ? ' Tag ist' : ' Tage sind') + ' noch leer. Tippe zum Nachtragen.' : 'alle 7 Tage erfasst.'), color: COLORS[empty ? 'warn' : 'ok'] };
}
// marks every empty day of the routine week as "nothing spent"
function fillNoSpend() {
  var r = stepReceipts().rows, i, ws = weekStats(routineWeek());
  for (i = 0; i < r.length; i++) { if (!ws.days[r[i].key]) { state.noSpend[r[i].key] = 1; } }
}
function toggleNoSpend(k) { if (state.noSpend[k]) { delete state.noSpend[k]; } else { state.noSpend[k] = 1; } }
function dayHasBookings(k) { for (var i = 0; i < state.bookings.length; i++) { if (state.bookings[i].d === k) { return true; } } return false; }
function stepIncome() {
  var c = calc(), rows = [], s = state.incomes.slice().sort(function (a, b) { return b.d - a.d || b.id - a.id; }), i;
  for (i = 0; i < s.length; i++) { if (ymOf(s[i].d) === thisMonth()) { rows.push(item(s[i].art, eur(s[i].amt), '', { key: s[i].id, detail: dshort(s[i].d) + (s[i].note ? '  ' + s[i].note : '') })); } }
  return { head: [item('Gehalt ' + MONTHS[c.t.getMonth()], c.salary ? eur(c.salary) : 'fehlt', c.salary ? 'ok' : 'warn'), item('Extras', eur(c.extras))], rows: rows,
    text: c.salary ? '' : 'Ohne Gehalt rechnet die App mit dem Plan-Netto.' };
}
function stepBalance() {
  var b = state.balance, c = calc(), old = !b || !b.amt || b.d < routineWeek().from;
  return { text: b && b.amt ? 'Zuletzt: ' + eur(b.amt) + ' am ' + dfull(b.d) + (old ? '. Bitte aktualisieren.' : '') : 'Noch nicht eingetragen.', color: COLORS[old ? 'warn' : 'muted'],
    rows: c.hasBal ? [item('Konto verfügbar', eur(c.verf, 0), c.verf < 0 ? 'bad' : '', { detail: 'Konto minus offene Abos, Fixkosten und Spar-Pockets' })] : [] };
}
function saveBalance(text) {
  var v = parseAmount(text);
  if (!v) { return 'Bitte den Kontostand eintippen, z. B. 512,30.'; }
  state.balance = { d: todayKey(), amt: v };
  return '';
}
function pillarRows(p) {
  var n = ['Notwendig', 'Wunsch', 'Kultur', 'Unerwartet'], sum = 0, out = [], i, r;
  for (i = 0; i < 4; i++) { sum += p[n[i]] || 0; }
  for (i = 0; i < 4; i++) { r = sum ? (p[n[i]] || 0) / sum : 0; out.push(item(n[i], eur(p[n[i]] || 0, 0) + ' · ' + pct(r), '', { ratio: r })); }
  return out;
}
function stepWeek() {
  var c = calc(), ws = weekStats(routineWeek()), st = [item('Gesamtstatus', c.ampel, ampelClass(c.ampel))], w = wishCounts().decide, i, n, sums;
  for (i = 0; i < POCKETS.length; i++) { n = POCKETS[i][0]; if (c.st[n]) { st.push(item(n, stLabel(c.st[n]), stClass(c.st[n]))); } }
  sums = [item('Alltag diese Woche', eur(ws.alltag)), item('Ausgaben gesamt', eur(ws.all), '', { detail: 'ohne Sparen' }), item('Wochenbudget ab jetzt', eur(c.weekV2, 0)), item('Abos in den nächsten 7 Tagen', eur(c.abosWeek, 0))];
  if (w) { sums.push(item('Warteliste', w + ' zu entscheiden', 'warn')); }
  if (c.cancelSoon) { sums.push(item('Kündigungsfristen in 30 Tagen', '' + c.cancelSoon, 'warn')); }
  return { sums: sums, status: st, pillars: pillarRows(ws.pillars) };
}
function stepQuestions() {
  var w = routineWeek(), ms = monthStats(thisMonth()), ws = weekStats(w), v = lastVorsatz(w.key);
  return { have: [item('Einnahmen ' + ymName(ms.ym), eur(ms.einnahmen, 0), '', { detail: ms.planOnly ? 'noch Plan-Netto, Gehalt fehlt' : '' })],
    goal: '' + Math.round(ms.goal), saved: [item('Bisher gespart', eur(ms.gespart, 0), ms.gespart >= ms.goal ? 'ok' : '', { ratio: ms.goal ? ms.gespart / ms.goal : 0, detail: 'Vorschlag aus den Pockets: ' + eur(ms.goalDefault, 0) })],
    spent: [item('Diesen Monat', eur(ms.ausgaben, 0), '', { detail: 'Fixkosten + Alltag' }), item('In der Woche', eur(ws.all, 0))],
    better: [item('Wunsch-Anteil der Woche', pct(ws.wunschPct), ws.wunschPct > 0.3 ? 'warn' : '')].concat(v ? [item('Letzter Vorsatz', '', '', { detail: v })] : []),
    vorsatz: (state.weeks[w.key] || {}).vorsatz || '' };
}
function trim(s) { return String(s || '').replace(/^\s+|\s+$/g, ''); }
function finishRoutine(goal, vorsatz, backupName) {
  var w = routineWeek(), ym = thisMonth(), g = parseAmount(goal);
  if (!state.months[ym]) { state.months[ym] = {}; }
  if (g) { state.months[ym].goal = g; }
  state.weeks[w.key] = { done: 1, at: todayKey(), vorsatz: trim(vorsatz) };
  state.lastBackup = { d: todayKey(), name: backupName, auto: 1 };
}

// ---- income ----
function findIncome(id) { for (var i = 0; i < state.incomes.length; i++) { if (state.incomes[i].id === id) { return state.incomes[i]; } } return null; }
function saveIncome(id, amtText, art, note, k) {
  var amt = parseAmount(amtText), old = id ? findIncome(id) : null;
  if (!amt) { return 'Betrag fehlt, z. B. 12,50.'; }
  if (INCOME_ARTS.indexOf(art) < 0) { return 'Tippe eine Art an.'; }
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
    facts: [item('Einnahmen', eur(v.einnahmen, 0)), item('Ausgaben', eur(v.ausgaben, 0), '', { detail: 'Fixkosten + Alltag' }),
      item('Gespart', eur(v.gespart, 0) + ' / ' + eur(goal, 0), v.gespart >= goal ? 'ok' : 'warn', { ratio: goal ? v.gespart / goal : 0 }),
      rest >= 0 ? item('Rest', eur(rest, 0)) : item('Mehr ausgegeben als eingenommen', eur(-rest, 0), 'bad')],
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
function setPin(pin, again) {
  if (!/^[0-9]{4,8}$/.test(pin)) { return 'Die PIN braucht 4 bis 8 Ziffern.'; }
  if (pin !== again) { return 'Die beiden PINs sind verschieden.'; }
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
function abos() {
  var c = calc(), t = c.t, list = [], rows = [], facts, i, a, days, late;
  for (i = 0; i < state.abos.length; i++) { list.push([state.abos[i], aboNext(state.abos[i], t)]); }
  list.sort(function (x, y) { return x[1] - y[1]; });
  for (i = 0; i < list.length; i++) {
    a = list[i][0]; days = Math.round((list[i][1] - t) / DAY);
    late = a.cancel && a.cancel >= dkey(t) && Math.round((kdate(a.cancel) - t) / DAY) <= 30;
    rows.push(item(a.name, eur(a.amt), late ? 'warn' : '', { key: a.id,
      detail: intervalName(a.every) + ' · ' + dshort(dkey(list[i][1])) + (days === 0 ? ' (heute)' : days === 1 ? ' (morgen)' : ' (in ' + days + ' Tagen)') + (a.cancel ? ' · kündbar bis ' + dfull(a.cancel) : '') }));
  }
  facts = [item('Pro Monat', eur(c.abosMonth)), item('Diesen Monat noch fällig', eur(c.abosOpen)), item('In den nächsten 7 Tagen', eur(c.abosWeek))];
  if (c.cancelSoon) { facts.push(item('Kündigungsfrist in 30 Tagen', c.cancelSoon + 'x', 'warn')); }
  return { facts: facts, rows: rows };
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
  if (!name) { return 'Name fehlt.'; }
  if (!amt) { return 'Betrag fehlt, z. B. 12,50.'; }
  if (!a) { a = { id: nextId() }; state.abos.push(a); }
  a.name = name; a.amt = amt; a.every = INTERVALS[interval][0]; a.first = first; a.cancel = cancel;
  return '';
}
function deleteAbo(id) { var a = findAbo(id); if (a) { state.abos.splice(state.abos.indexOf(a), 1); } return ''; }

// ---- own Pockets: state.customPockets = [{ name, cat }], calculated like Reisen (put money aside every month) ----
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
function percentText(n) { return String(n || 0).replace('.', ','); }
// -1 = not a percentage; empty = 0
function parsePercent(text) {
  text = String(text).replace(/[\s%]/g, '').replace(',', '.');
  if (text === '') { return 0; }
  return /^\d+(\.\d+)?$/.test(text) && +text <= 100 ? Math.round(text * 10) / 10 : -1;
}
function pocketForm(name) {
  return { own: !name || !!ownPocket(name), share: name ? percentText(state.shares[name]) : '', extra: name ? percentText((state.extra || {})[name]) : '' };
}
// what is left of 100 % for Alltag when this Pocket gets the value
function alltagAfter(map, name, value) {
  var rest = 100 - value, i, n;
  for (i = 0; i < POCKETS.length; i++) { n = POCKETS[i][0]; if (n !== 'Alltag' && n !== name) { rest -= map[n] || 0; } }
  return Math.round(rest * 10) / 10;
}
// a loaded backup may add up to something else
function fillAlltag(map) { var rest = alltagAfter(map, '', 0); if (rest >= 0) { map.Alltag = rest; } }
// one line below the form; red when the share is not possible
function shareLine(label, map, name, text) {
  var value = parsePercent(text), rest = alltagAfter(map, name, value);
  if (value < 0) { return { text: label + ': bitte eine Zahl von 0 bis 100.', color: COLORS.bad }; }
  if (rest < 0) { return { text: label + ': zu viel, höchstens ' + percentText(Math.max(0, Math.round((rest + value) * 10) / 10)) + ' % sind möglich.', color: COLORS.bad }; }
  return { text: label + ': dieses Pocket ' + percentText(value) + ' % + Alltag ' + percentText(rest) + ' % + andere ' + percentText(Math.round((100 - value - rest) * 10) / 10) + ' % = 100 %', color: COLORS.muted };
}
function shareLines(name, shareText, extraText) { return [shareLine('Netto', state.shares, name, shareText), shareLine('Extras', state.extra || {}, name, extraText)]; }
function savePocket(old, name, shareText, extraText) {
  var s = parsePercent(shareText), x = parsePercent(extraText), p = old ? ownPocket(old) : null, i, as, ax, cat;
  if (!state.extra) { state.extra = {}; }
  name = old && !p ? old : trimmed(name);
  if (!name) { return 'Name fehlt.'; }
  for (i = 0; i < POCKETS.length; i++) { if (POCKETS[i][0] !== old && POCKETS[i][0].toLowerCase() === name.toLowerCase()) { return 'Dieses Pocket gibt es schon.'; } }
  if (!old && POCKETS.length >= MAX_POCKETS) { return 'Mehr als ' + MAX_POCKETS + ' Pockets passen nicht auf die Seite.'; }
  if (s < 0 || x < 0) { return 'Bitte nur Zahlen von 0 bis 100.'; }
  as = alltagAfter(state.shares, old, s); ax = alltagAfter(state.extra, old, x);
  if (as < 0 || ax < 0) { return 'So viel ist in Alltag nicht mehr übrig.'; }
  if (name !== old) {
    // a category with the same name, so money can be booked to the Pocket
    cat = catInfo(name) && !(p && p.cat.toLowerCase() === name.toLowerCase()) ? name + ' sparen' : name;
    if (catInfo(cat) && !(p && p.cat.toLowerCase() === cat.toLowerCase())) { return 'Eine Kategorie „' + cat + '“ gibt es schon. Nimm einen anderen Namen.'; }
    if (!state.customPockets) { state.customPockets = []; }
    if (p) { renamePocket(p, name, cat); }
    else { state.customPockets.push({ name: name, cat: cat }); state.customCats.push([cat, name, 'Sparen']); }
    syncPockets(); syncCats();
  }
  state.shares[name] = s; state.extra[name] = x; state.shares.Alltag = as; state.extra.Alltag = ax;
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
  delete state.shares[p.name]; delete state.extra[p.name];
  p.name = name; p.cat = cat;
}
// only without bookings, they would lose their Pocket in old months
function deletePocket(name) {
  var p = ownPocket(name), i, ci, n = 0;
  if (!p) { return 'Dieses Pocket gehört fest dazu.'; }
  for (i = 0; i < state.bookings.length; i++) { ci = catInfo(state.bookings[i].cat); if (ci && ci[1] === name) { n++; } }
  if (n) { return (n === 1 ? 'Eine Buchung gehört' : n + ' Buchungen gehören') + ' zu diesem Pocket. Setze stattdessen den Anteil auf 0.'; }
  delete state.shares[name]; delete state.extra[name];
  fillAlltag(state.shares); fillAlltag(state.extra);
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
function daysText(n) { return n + (n === 1 ? ' Tag' : ' Tage'); }
function wishes() {
  var t = today0(), wc = wishCounts(), list = [], rows = [], i, w, inf;
  // to decide, waiting, done; the newest first in each group
  function rank(x) { return x.inf.decide ? 0 : (x.w.status === 'gekauft' || x.w.status === 'gestrichen' ? 2 : 1); }
  for (i = 0; i < state.wishes.length; i++) { list.push({ w: state.wishes[i], inf: wishInfo(state.wishes[i], t) }); }
  list.sort(function (a, b) { return rank(a) - rank(b) || b.w.d - a.w.d; });
  for (i = 0; i < list.length; i++) {
    w = list[i].w; inf = list[i].inf;
    rows.push(item(w.name, eur(w.price, 0), inf.decide ? 'warn' : (rank(list[i]) === 2 ? 'muted' : ''), { key: w.id,
      detail: inf.decide ? 'Jetzt entscheiden' : (inf.wait ? 'noch ' + daysText(Math.round((inf.ab - t) / DAY)) + ', bis ' + dshort(dkey(inf.ab)) : inf.text) }));
  }
  return { rows: rows, facts: [item('Zu entscheiden', String(wc.decide), wc.decide ? 'warn' : ''), item('Wartet noch', String(wc.wait)), item('Gespart durch Verzicht', eur(wc.saved, 0), 'ok')],
    rule: 'Ab ' + eur(state.cfg.waitLimit, 0) + ' wartet ein Wunsch ' + daysText(state.cfg.waitDays) + '.' };
}
function wishForm(id) {
  var w = id ? findWish(id) : null, inf = w ? wishInfo(w, today0()) : null, st = w ? Math.max(0, WISH_STATES.indexOf(w.status)) : 0, open = w && st < 2;
  return { id: w ? id : 0, name: w ? w.name : '', price: w ? amountText(w.price) : '', day: w ? w.d : todayKey(), status: st, canBuy: !!open && !inf.wait,
    question: !open ? '' : (inf.wait ? 'Wartet noch ' + daysText(Math.round((inf.ab - today0()) / DAY)) + '. Schon jetzt verzichten?' : (st === 1 ? 'Du hast dich fürs Kaufen entschieden.' : 'Die Wartezeit ist um. Brauchst du es noch?')) };
}
function wishInfoText(day, priceText) {
  var p = parseAmount(priceText);
  if (p && p < state.cfg.waitLimit) { return 'Unter deiner Grenze von ' + eur(state.cfg.waitLimit, 0) + ', du müsstest nicht warten.'; }
  return 'Entscheiden ab ' + dshort(moveDay(day, state.cfg.waitDays));
}
function saveWish(id, name, priceText, day, status) {
  var w = id ? findWish(id) : null, price = parseAmount(priceText);
  name = trimmed(name);
  if (!name) { return 'Bitte den Wunsch eintragen.'; }
  if (!price) { return 'Preis fehlt, z. B. 80.'; }
  if (!w) { w = { id: nextId() }; state.wishes.push(w); }
  w.name = name; w.price = price; w.d = day; w.status = WISH_STATES[status];
  return '';
}
function wishBought(id) { var w = findWish(id); if (w) { w.status = 'gekauft'; } }
function deleteWish(id) { var w = findWish(id); if (w) { state.wishes.splice(state.wishes.indexOf(w), 1); } return ''; }
function saveWaitRules(days, limit) {
  days = trimmed(days); limit = trimmed(limit).replace(',', '.');
  if (!/^\d{1,3}$/.test(days)) { return 'Die Wartezeit ist eine ganze Zahl, z. B. 5.'; }
  if (!/^\d+(\.\d+)?$/.test(limit)) { return 'Der Preis fehlt, z. B. 50.'; }
  state.cfg.waitDays = +days; state.cfg.waitLimit = +limit;
  return '';
}

// ---- goals: emergency fund, trips, debts (smallest first) ----
function findIn(list, id) { for (var i = 0; i < list.length; i++) { if (list[i].id === id) { return list[i]; } } return null; }
function removeIn(list, id) { var x = findIn(list, id); if (x) { list.splice(list.indexOf(x), 1); } return ''; }
// -1 = not a number; empty = 0
function numberOf(text) {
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
function months(n) { return n + (n === 1 ? ' Monat' : ' Monate'); }
function goals() {
  var w = wealth(), t = today0(), full = w.ngStatus === 'VOLL', trips = [], debts = [], sum = 0, cum = 0, slow = false, i, x, r, list, gone, info;
  for (i = 0; i < state.trips.length; i++) {
    x = state.trips[i]; r = tripRate(x); sum += r;
    trips.push(item(x.name, eur(x.saved || 0, 0) + ' / ' + eur(x.cost, 0), (x.saved || 0) >= x.cost ? 'ok' : '', { key: x.id, ratio: (x.saved || 0) / x.cost,
      detail: x.until ? 'bis ' + dfull(x.until) + (r > 0 ? ' · ' + eur(r, 0) + ' pro Monat' : ' · geschafft') : 'kein Datum' }));
  }
  if (sum > 0) { trips.push(item('Zusammen pro Monat', eur(sum, 0))); }
  // smallest first, paid ones last
  list = state.debts.slice();
  list.sort(function (a, b) { return (debtRank(a) || 99) - (debtRank(b) || 99); });
  for (i = 0; i < list.length; i++) { if (debtMonths(list[i]) === 'Rate zu klein') { slow = true; } }
  for (i = 0; i < list.length; i++) {
    x = list[i];
    if (!x.rest) { debts.push(item(x.name, 'abbezahlt', 'ok', { key: x.id })); continue; }
    cum += x.rest;
    info = (x.rate ? 'Rate ' + eur(x.rate, 0) : 'keine Rate') + ' · ' + (x.zins ? percentText(x.zins) + ' % Zins' : 'ohne Zins');
    if (debtMonths(x) === 'Rate zu klein') { info += ' · Die Rate deckt die Zinsen nicht.'; }
    else if (w.rateSum > 0 && !slow) { gone = new Date(t.getFullYear(), t.getMonth() + Math.ceil(cum / w.rateSum), 1); info += ' · weg ab ' + MONTHS[gone.getMonth()] + ' ' + gone.getFullYear(); }
    debts.push(item(debtRank(x) + '. ' + x.name, eur(x.rest), debtMonths(x) === 'Rate zu klein' ? 'bad' : '', { key: x.id, detail: info }));
  }
  if (w.schulden > 0) {
    debts.push(item('Summe', eur(w.schulden), '', { detail: w.rateSum > 0 ? 'Raten zusammen ' + eur(w.rateSum, 0) + ' pro Monat' : '' }));
    if (w.rateSum > 0 && !slow) { debts.push(item('Schuldenfrei in', months(Math.ceil(w.schulden / w.rateSum)), 'ok')); }
  }
  return { trips: trips, debts: debts,
    fund: [item(full ? 'Voll' : (w.ngZiel ? 'Im Aufbau' : 'Ziel fehlt'), eur(w.ngStand, 0) + ' / ' + eur(w.ngZiel, 0), full ? 'ok' : '', { ratio: w.ngZiel ? w.ngStand / w.ngZiel : 0 }),
      item('Es fehlen noch', eur(w.ngFehlt, 0)), item('Ziel', percentText(state.cfg.ngMonths) + (state.cfg.ngMonths === 1 ? ' Monatsausgabe' : ' Monatsausgaben'), '', { key: 1 }), item('Eine Monatsausgabe', eur(w.ngMonthly, 0))],
    rule: w.schulden > 0 ? 'Die kleinste Schuld zuerst. Ist sie weg, geht ihre Rate an die nächste. Zinsen sind in den Monaten nicht eingerechnet.' : '' };
}
function tripForm(id) {
  var x = id ? findIn(state.trips, id) : null;
  return { id: x ? id : 0, name: x ? x.name : '', cost: x ? amountText(x.cost) : '', saved: x && x.saved ? amountText(x.saved) : '', until: x ? x.until || 0 : 0 };
}
function tripInfo(costText, savedText, until) {
  var cost = numberOf(costText), saved = numberOf(savedText), r;
  if (cost <= 0 || saved < 0) { return ''; }
  if (saved >= cost) { return 'Geschafft, alles gespart.'; }
  r = tripRate({ cost: cost, saved: saved, until: until });
  return 'Es fehlen ' + eur(cost - saved, 0) + (until ? ', das sind ' + eur(r, 0) + ' pro Monat.' : '.');
}
function saveTrip(id, name, costText, savedText, until) {
  var x = id ? findIn(state.trips, id) : null, cost = numberOf(costText), saved = numberOf(savedText);
  name = trimmed(name);
  if (!name) { return 'Name der Reise fehlt.'; }
  if (cost <= 0) { return 'Kosten fehlen, z. B. 800.'; }
  if (saved < 0) { return '„Schon gespart“ ist keine Zahl.'; }
  if (!x) { x = { id: nextId() }; state.trips.push(x); }
  x.name = name; x.cost = cost; x.saved = saved; x.until = until;
  return '';
}
function deleteTrip(id) { return removeIn(state.trips, id); }
function debtForm(id) {
  var x = id ? findIn(state.debts, id) : null;
  return { id: x ? id : 0, name: x ? x.name : '', rest: x ? (x.rest ? amountText(x.rest) : '0') : '', interest: x && x.zins ? percentText(x.zins) : '', rate: x && x.rate ? amountText(x.rate) : '' };
}
function debtInfo(restText, interestText, rateText) {
  var d = { rest: numberOf(restText), zins: numberOf(interestText), rate: numberOf(rateText) }, m;
  if (d.rest <= 0 || d.zins < 0 || d.rate <= 0) { return ''; }
  m = debtMonths(d);
  return m === 'Rate zu klein' ? 'Die Rate deckt die Zinsen nicht.' : 'Mit dieser Rate allein in ' + (m === 1 ? 'einem Monat' : m + ' Monaten') + ' abbezahlt, Zinsen eingerechnet.';
}
function saveDebt(id, name, restText, interestText, rateText) {
  var x = id ? findIn(state.debts, id) : null, rest = numberOf(restText), zins = numberOf(interestText), rate = numberOf(rateText);
  name = trimmed(name);
  if (!name) { return 'Name fehlt, z. B. die Bank.'; }
  if (rest < 0 || trimmed(restText) === '') { return 'Restschuld fehlt. Ist alles bezahlt, trage 0 ein.'; }
  if (zins < 0) { return 'Der Zins ist keine Zahl, z. B. 4,5.'; }
  if (rate < 0) { return 'Die Rate ist keine Zahl, z. B. 40.'; }
  if (!x) { x = { id: nextId() }; state.debts.push(x); }
  x.name = name; x.rest = rest; x.zins = zins; x.rate = rate;
  return '';
}
function deleteDebt(id) { return removeIn(state.debts, id); }
function saveFundMonths(text) {
  var n = numberOf(text);
  if (n <= 0 || n > 60) { return 'Bitte eine Zahl von 1 bis 60, z. B. 3.'; }
  state.cfg.ngMonths = n;
  return '';
}

// ---- wealth ----
function percent1(x) { return percentText(Math.round(x * 1000) / 10) + ' %'; }
function yearsText(y) { return y === 'nie' ? 'nie' : percentText(y) + (y === 1 ? ' Jahr' : ' Jahre'); }
function hasStand(a) { return a.stand !== null && a.stand !== undefined; }
function wealthFacts() {   // segment 0
  var w = wealth(), hist = [], keys = [], max = 1, k, i;
  rememberNet();
  for (k in state.netHist) { if (state.netHist.hasOwnProperty(k)) { keys.push(+k); } }
  keys.sort(function (a, b) { return b - a; });
  keys = keys.slice(0, 6);
  for (i = 0; i < keys.length; i++) { max = Math.max(max, Math.abs(state.netHist[keys[i]])); }
  if (keys.length > 1) { for (i = 0; i < keys.length; i++) { k = state.netHist[keys[i]]; hist.push(item(ymName(keys[i]), eur(k, 0), k < 0 ? 'bad' : '', { ratio: Math.abs(k) / max })); } }
  return { history: hist, facts: [item('Vermögen', eur(w.verm, 0)), item('Schulden', eur(w.schulden, 0)), item('Nettovermögen', eur(w.netto, 0), w.netto < 0 ? 'bad' : 'ok'),
    item('Freiheitszahl', eur(w.freiheit, 0), '', { ratio: w.fort, detail: percent1(w.fort) + ' geschafft' })] };
}
function wealthAssets() {   // segment 1
  return wealth().assets.map(function (a, i) {
    var diff = a.wert - a.einz;
    return item(a.name, eur(a.wert, 0), a.wert ? '' : 'muted', { key: i + 1, detail: !a.einz && !hasStand(a) ? '' : 'eingezahlt ' + eur(a.einz, 0) + (hasStand(a) ? ' · ' + (diff < 0 ? '' : '+') + eur(diff, 0) + (a.einz ? ' (' + (diff < 0 ? '' : '+') + percent1(diff / a.einz) + ')' : '') : '') });
  });
}
function wealthDeposits(ym) {   // segment 2, one month
  var w = wealth(), list = [], sum = 0, i;
  for (i = 0; i < state.deposits.length; i++) { if (ymOf(state.deposits[i].d) === ym) { list.push(state.deposits[i]); sum += state.deposits[i].amt; } }
  list.sort(function (x, y) { return y.d - x.d || y.id - x.id; });
  return { title: ymName(ym), info: list.length ? (list.length === 1 ? '1 Einzahlung, ' : list.length + ' Einzahlungen, ') + eur(sum) : 'Keine Einzahlungen',
    rows: list.map(function (d) { return item(d.asset, eur(d.amt), '', { key: d.id, detail: dshort(d.d) + (d.note ? ' · ' + d.note : '') + (isInvest(d) ? '' : ' · zählt nicht zur Sparrate') }); }),
    rate: [item('Sparrate diesen Monat', percent1(w.ist), w.ist >= w.soll ? 'ok' : 'warn', { detail: 'Soll ' + percent1(w.soll) + ' · Schnitt der letzten 3 Monate ' + percent1(w.schnitt) })] };
}
function wealthPlan() {   // segment 3
  var w = wealth(), max = 1, done = 0, next = '', i, y, out = [];
  for (i = 0; i < w.sc.length; i++) { if (w.sc[i].y !== 'nie') { max = Math.max(max, w.sc[i].y); } }
  for (i = 0; i < w.sc.length; i++) { y = w.sc[i].y; out.push(item(pct(w.sc[i].p) + ' sparen', yearsText(y), '', { ratio: y === 'nie' ? 0 : y / max, detail: eur(w.sc[i].m, 0) })); }
  for (i = 0; i < w.miles.length; i++) { if (w.miles[i][0]) { done++; } else if (!next) { next = w.miles[i][1]; } }
  return { scenes: out, miles: w.miles.map(function (m) { return (m[0] ? '✓  ' : '–  ') + m[1]; }).join('\n'),
    free: [item('Jahre bis frei', yearsText(w.years), w.years === 'nie' ? 'warn' : 'ok', { detail: 'mit deinem Schnitt, ' + eur(w.sparJahr, 0) + ' pro Jahr' }),
      item('Meilensteine', done + ' von ' + w.miles.length, done ? 'ok' : '', { key: 2, detail: next ? 'als Nächstes: ' + next : 'alle geschafft' }),
      item('Jahresausgaben', eur(w.jahres, 0), '', { key: 1, detail: state.cfg.jahresManual > 0 ? 'selbst eingetragen' : 'aus deinen Pockets' }),
      item('Rendite pro Jahr', percentText(state.cfg.rendite) + ' %', '', { key: 1 }), item('Entnahme pro Jahr', percentText(state.cfg.entnahme) + ' %', '', { key: 1 })] };
}
// these names link an asset to the bookings of its Pocket, see wealth()
function assetForm(i) {
  var a = state.assets[i];
  return { name: a.name, stand: hasStand(a) ? percentText(a.stand) : '', fixed: a.name === 'Notgroschen' || a.name === 'Reise-Pocket' || a.name === 'Jahreskosten' };
}
function saveAsset(i, name, standText) {
  var a = state.assets[i], stand = numberOf(standText), k;
  name = assetForm(i).fixed ? a.name : trimmed(name);
  if (!name) { return 'Name fehlt.'; }
  for (k = 0; k < state.assets.length; k++) { if (k !== i && state.assets[k].name.toLowerCase() === name.toLowerCase()) { return 'Diesen Namen gibt es schon.'; } }
  if (stand < 0) { return 'Der Stand ist keine Zahl, z. B. 500.'; }
  for (k = 0; k < state.deposits.length; k++) { if (state.deposits[k].asset === a.name) { state.deposits[k].asset = name; } }
  a.name = name; a.stand = trimmed(standText) === '' ? null : stand;
  return '';
}
function assetNames() { return state.assets.map(function (a) { return a.name; }); }
function depositForm(id) {
  var d = id ? findIn(state.deposits, id) : null, names = assetNames();
  return { id: d ? id : 0, amount: d ? amountText(d.amt) : '', asset: d ? d.asset : (names[2] || names[0] || ''), day: d ? d.d : todayKey(), note: d ? d.note || '' : '' };
}
function saveDeposit(id, amtText, asset, day, note) {
  var d = id ? findIn(state.deposits, id) : null, amt = parseAmount(amtText), closed = closedText(day) || (d ? closedText(d.d) : '');
  if (!amt) { return 'Betrag fehlt, z. B. 50.'; }
  if (!assetType(asset)) { return 'Tippe eine Anlage an.'; }
  if (closed) { return closed; }
  if (!d) { d = { id: nextId() }; state.deposits.push(d); }
  d.amt = amt; d.asset = asset; d.d = day; d.note = trimmed(note);
  return '';
}
function deleteDeposit(id) {
  var d = findIn(state.deposits, id);
  return d && closedText(d.d) ? closedText(d.d) : removeIn(state.deposits, id);
}
function planForm() { return { profit: percentText(state.cfg.rendite), payout: percentText(state.cfg.entnahme), year: state.cfg.jahresManual > 0 ? percentText(state.cfg.jahresManual) : '' }; }
function savePlan(profitText, payoutText, yearText) {
  var r = numberOf(profitText), e = numberOf(payoutText), y = numberOf(yearText);
  if (r < 0 || r > 30) { return 'Rendite: bitte 0 bis 30, z. B. 5.'; }
  if (e <= 0 || e > 30) { return 'Entnahme: bitte bis 30 und mehr als 0, z. B. 4.'; }
  if (y < 0) { return 'Die Jahresausgaben sind keine Zahl.'; }
  state.cfg.rendite = r; state.cfg.entnahme = e; state.cfg.jahresManual = y;
  return '';
}

// ---- year ----
function thisYear() { return today0().getFullYear(); }
function yearPage(y) {
  var d = yearData(y), t = d.tot, now = y === thisYear(), columns = [], pockets = [], cats = [], max = 1, over = false, i, m, n, q, bad;
  for (i = 0; i < 12; i++) { m = d.mo[i]; max = Math.max(max, m.spend + m.saved, m.inc); }
  for (i = 0; i < 12; i++) {
    m = d.mo[i]; bad = m.inc > 0 && m.spend > m.inc; over = over || bad;
    columns.push({ label: MONTHS[i].charAt(0), ratio: Math.max(0, m.spend / max), more: Math.max(0, m.saved / max), mark: m.inc / max, color: bad ? COLORS.ringBad : COLORS.green,
      text: MONTHS[i] + (m.n || m.inc || m.saved ? ': ' + eur(m.spend, 0) + ' ausgegeben, ' + eur(m.saved, 0) + ' gespart\n' + (m.inc > 0 ? 'von ' + eur(m.inc, 0) + ' Einnahmen, Sparquote ' + pct(m.saved / m.inc) : 'keine Einnahmen') : ': keine Daten\n ') });
  }
  m = 1;
  for (i = 0; i < POCKETS.length; i++) { m = Math.max(m, d.pk[POCKETS[i][0]] || 0); }
  for (i = 0; i < POCKETS.length; i++) { n = POCKETS[i][0]; q = d.pk[n] || 0; pockets.push(item(n, eur(q, 0), '', { ratio: Math.max(0, q / m), detail: 'Ø ' + eur(t.months ? q / t.months : 0, 0) })); }
  for (i = 0; i < d.cats.length; i++) { cats.push(item(d.cats[i][0], eur(d.cats[i][1], 0), '', { ratio: Math.max(0, d.cats[i][1] / d.cats[0][1]), detail: t.spend ? pct(d.cats[i][1] / t.spend) : '' })); }
  return { month: now ? today0().getMonth() : 11, months: columns, tooMuch: over, pockets: pockets, categories: cats,
    info: t.months ? (t.months === 1 ? '1 Monat' : t.months + ' Monate') + ' mit Daten' : 'Keine Daten',
    facts: [item('Einnahmen', eur(t.inc, 0)), item('Ausgaben ohne Sparen', eur(t.spend, 0), t.inc > 0 && t.spend > t.inc ? 'bad' : ''),
      item('Gespart und investiert' + (t.inc ? ' (' + pct(t.saved / t.inc) + ')' : ''), eur(t.saved, 0), 'ok')] };
}
