
// ---- native part (tools/native.js), works on the same state as the HTML app ----
function loadState(text) {
  var s = null, ok = true;
  if (text) { try { s = JSON.parse(text); } catch (e) { s = null; } ok = !!(s && s.bookings && s.shares); }
  state = ok && s ? s : emptyState(null);
  migrateLoaded();
  CUR = state.cfg.cur || '€';
  return ok;
}
function stateJson() { return JSON.stringify(state); }
function backupInfo(text) {
  var s = null;
  try { s = JSON.parse(text); } catch (e) { s = null; }
  return s && s.bookings && s.shares ? s.bookings.length : -1;
}
function fileDate() { var t = today0(); return t.getFullYear() + '-' + pad(t.getMonth() + 1) + '-' + pad(t.getDate()); }
function todayKey() { return dkey(today0()); }
function thisMonth() { return ymOf(todayKey()); }
function shiftDay(k, n) { var d = kdate(k); d.setDate(d.getDate() + n); return Math.min(dkey(d), todayKey()); }
function dayLabel(k) {
  var t = todayKey(), y = shiftDay(t, -1);
  return (k === t ? 'Heute, ' : (k === y ? 'Gestern, ' : '')) + dshort(k) + (ymOf(k) === ymOf(t) ? '' : kdate(k).getFullYear());
}
function row(b) { return { id: b.id, title: b.cat, detail: b.note || '', amount: eur(b.amt), day: dshort(b.d) }; }

function overview() {
  var c = calc(), days = [], today = [], s = sorted(), i, d, k;
  for (i = 0; i < 7; i++) {
    d = new Date(c.t.getFullYear(), c.t.getMonth(), c.t.getDate() - c.wd + i); k = dkey(d);
    days.push({ key: k, name: WD[i], day: '' + d.getDate(), future: d > c.t, today: k === dkey(c.t),
      amount: c.perDay[k] ? '' + Math.round(c.perDay[k]) : (state.noSpend[k] ? '0' : (d > c.t ? '' : '–')) });
  }
  for (i = 0; i < s.length; i++) { if (s[i].d === dkey(c.t)) { today.push(row(s[i])); } }
  return { month: ymName(thisMonth()), ampel: c.ampel, hasPlan: c.basis > 0, dayFree: eur(c.dayFree), dayBad: c.dayFree < 0,
    weekFree: eur(c.weekFree, 0), monthRest: eur(c.aRest, 0), progress: c.monthDone,
    dayCount: 'Tag ' + c.day + ' von ' + c.daysInMonth + ' · noch ' + (c.daysInMonth - c.day) + ' Tage',
    account: c.hasBal ? eur(c.verf, 0) : 'Kontostand fehlt', days: days, today: today };
}

function catNames(all, selected) {
  var names = state.chips.slice(), rest = [], i;
  if (selected && names.indexOf(selected) < 0) { names.push(selected); }
  if (all) {
    for (i = 0; i < CATS.length; i++) { if (names.indexOf(CATS[i][0]) < 0 && !isHidden(CATS[i][0])) { rest.push(CATS[i][0]); } }
    rest.sort();
    names = names.concat(rest);
  }
  return names;
}
function findBooking(id) { for (var i = 0; i < state.bookings.length; i++) { if (state.bookings[i].id === id) { return state.bookings[i]; } } return null; }
function amountText(n) { return n.toFixed(2).replace('.', ','); }
function closedText(k) { return monthClosed(ymOf(k)) ? ymName(ymOf(k)) + ' ist abgeschlossen.' : ''; }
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
function monthBookings(ym) {
  var s = sorted(), out = [], sum = 0;
  for (var i = 0; i < s.length; i++) { if (ymOf(s[i].d) === ym) { out.push(row(s[i])); sum += s[i].amt; } }
  return { title: ymName(ym), rows: out, sum: eur(sum) };
}
