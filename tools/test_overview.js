// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
// Checks the numbers of the overview and the comparison of weeks against formulas written down a second time, on made-up
// households. Money is counted in cents here, so nothing is shared with the calculation of the app.
//   node tools/test_overview.js
var fs = require('fs'), vm = require('vm'), assert = require('assert'), L = {}, seed = 7, runs = 0;
vm.createContext(L); vm.runInContext(fs.readFileSync(__dirname + '/../assets/logic.js', 'utf8').replace('.pragma library', ''), L);
function rnd(n) { seed = (seed * 16807) % 2147483647; return seed % n; }
function key(d) { return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); }
function day(k, n) { return key(new Date(Math.floor(k / 10000), Math.floor(k / 100) % 100 - 1, k % 100 + n)); }
function near(a, b, text) { assert.ok(Math.abs(a - b) < 0.006, text + ': ' + a + ' instead of ' + b); }
function shown(text) { return +text.replace(/[^0-9,-]/g, '').replace(',', '.'); }
function setDay(k) { L.window.KK_TODAY = [Math.floor(k / 10000), Math.floor(k / 100) % 100, k % 100].join('-'); }
var FIX = ['Miete', 'Strom', 'Handy'], FUN = ['Lebensmittel', 'Kino', 'Tanken'], SAVE = ['Notgroschen', 'Jahreskosten', 'Reisekasse'];
var SHARE = { Fixkosten: 50, Notgroschen: 10, Jahreskosten: 5, Reisen: 7, Investieren: 6, Alltag: 22 }, EXTRA = { Notgroschen: 50, Investieren: 30, Alltag: 20 };
var POCKET = { Notgroschen: 'Notgroschen', Jahreskosten: 'Jahreskosten', Reisekasse: 'Reisen' };

function household(today) {
  var s = { income: 1000 + rnd(3000), shares: SHARE, extra: EXTRA, bookings: [], incomes: [], deposits: [], nextId: 1, abos: [] }, i, k, cat, kind;
  for (i = 0; i < 70; i++) {
    k = day(today, -rnd(75)); kind = rnd(10); cat = kind < 6 ? FUN[rnd(3)] : (kind < 8 ? FIX[rnd(3)] : SAVE[rnd(3)]);
    s.bookings.push({ id: s.nextId++, d: k, cat: cat, amt: (rnd(12) === 0 ? -1 : 1) * (1 + rnd(9000)) / 100, note: '' });
  }
  for (i = 0; i < 3; i++) { if (rnd(4)) { s.incomes.push({ id: s.nextId++, d: day(today, -rnd(75)), art: i ? 'Gehalt' : 'Bonus', amt: 200 + rnd(2000) }); } }
  for (i = 0; i < 3; i++) { s.deposits.push({ id: s.nextId++, d: day(today, -rnd(40)), asset: 'ETF Welt', amt: (rnd(5) ? 1 : -1) * (1 + rnd(200)), note: '' }); }
  if (rnd(5)) { s.balance = { d: day(today, -rnd(35)), amt: 1 + rnd(3000) }; }
  if (rnd(2)) { s.abos.push({ id: s.nextId++, name: 'Abo', amt: 1 + rnd(300), every: 1, first: day(today, -60 - rnd(28)), cancel: 0 }); }
  return s;
}
function check(s, today, label) {
  var ym = Math.floor(today / 100), n = new Date(Math.floor(ym / 100), ym % 100, 0).getDate(), left = n - today % 100 + 1, wd, p, open, plan = {}, put = {}, fun = 0, funToday = 0;
  var salary = 0, extras = 0, basis, acc, o, c, cap, perDay, week, i, back, view, sum, strip, monday, x;
  function month(k) { return Math.floor(k / 100) === ym; }
  s.incomes.forEach(function (x) { if (month(x.d)) { if (x.art === 'Gehalt') { salary += x.amt; } else { extras += x.amt; } } });
  basis = salary || s.income;
  for (p in SHARE) { plan[p] = Math.round(basis * SHARE[p] / 100 + extras * (EXTRA[p] || 0) / 100); put[p] = 0; }
  s.bookings.forEach(function (x) {
    if (!month(x.d)) { return; }
    if (FUN.indexOf(x.cat) >= 0) { fun += x.amt; if (x.d === today) { funToday += x.amt; } }
    else if (FIX.indexOf(x.cat) >= 0) { put.Fixkosten += x.amt; } else if (x.amt > 0) { put[POCKET[x.cat]] += x.amt; }
  });
  s.deposits.forEach(function (x) { if (month(x.d) && x.amt > 0) { put.Investieren += x.amt; } });
  acc = null;
  if (s.balance) {
    acc = s.balance.amt + (salary ? 0 : s.income);
    s.incomes.forEach(function (x) { if (x.d > s.balance.d) { acc += x.amt; } });
    s.bookings.forEach(function (x) { if (x.d > s.balance.d && (x.amt > 0 || !POCKET[x.cat])) { acc -= x.amt; } });
    s.deposits.forEach(function (x) { if (x.d > s.balance.d && x.amt > 0) { acc -= x.amt; } });
    open = Math.max(0, plan.Fixkosten - put.Fixkosten);
    s.abos.forEach(function (a) { var due = ym * 100 + a.first % 100; if (due > today && due <= ym * 100 + n) { open = Math.max(open, a.amt); } });
    acc -= open;
    ['Notgroschen', 'Jahreskosten', 'Reisen', 'Investieren'].forEach(function (p) { if (put[p] < plan[p] - 0.004) { acc -= plan[p] - put[p]; } });
  }
  cap = acc === null ? plan.Alltag - fun : Math.min(plan.Alltag - fun, acc);
  perDay = Math.max(0, cap + funToday) / left;
  wd = (new Date(Math.floor(ym / 100), ym % 100 - 1, today % 100).getDay() + 6) % 7;
  week = perDay * Math.min(7 - wd, left) - funToday;
  setDay(today); assert.ok(L.loadState(JSON.stringify(s))); c = L.calc(); o = L.overview();
  near(c.dayFree, perDay - funToday, label + ' today'); near(c.weekFree, week, label + ' week'); near(c.aRest, plan.Alltag - fun, label + ' month');
  if (acc === null) { assert.strictEqual(c.verf, null); } else { near(c.verf, acc, label + ' account'); }
  near(shown(o.dayFree), perDay - funToday, label + ' today shown'); assert.ok(week >= perDay - funToday - 0.006, label + ' week below day');
  assert.ok(Math.abs(shown(o.weekFree) - week) <= 0.51 && Math.abs(shown(o.monthRest) - (plan.Alltag - fun)) <= 0.51, label);
  // weeks: the tiles, the sum above them, the routine and the comparison of eight weeks say the same
  strip = L.sunday().weeks; monday = day(today, -wd);
  for (back = 0; back < 9; back++) {
    view = L.weekView(back); sum = 0;
    for (i = 0; i < 7; i++) {
      x = 0; s.bookings.forEach(function (b) { if (b.d === day(monday, i - 7 * back) && FUN.indexOf(b.cat) >= 0) { x += b.amt; } }); sum += x;
      assert.strictEqual(view.days[i].key, day(monday, i - 7 * back)); if (Math.abs(x) > 0.004) { assert.ok(Math.abs(+view.days[i].amount - x) < 0.51, label); }
    }
    assert.ok(Math.abs(shown(view.info.split('Alltag')[1]) - sum) <= 0.51, label + ' week ' + back + ': ' + view.info + ' / ' + sum);
    near(L.weekStats({ from: day(monday, -7 * back), to: day(monday, 6 - 7 * back) }).alltag, sum, label);
    i = 8 - back - (wd === 6 ? 1 : 0);   // on a Sunday the running week is the last one of the comparison
    if (i >= 0 && i < 8) { assert.ok(Math.abs(shown(strip[i].text.split(': ')[1].split(' von ')[0]) - sum) <= 0.51, label + ' strip ' + back); }
  }
  runs++;
  return c;
}
function add(s, cat, amt, k) { var t = JSON.parse(JSON.stringify(s)); t.bookings.push({ id: t.nextId++, d: k, cat: cat, amt: amt, note: '' }); return t; }

L.setLang('de');
for (var r = 0; r < 400; r++) {
  var today = day(20261105, rnd(420)), s = household(today), c = check(s, today, 'household ' + r + ' on ' + today), d;
  // what a booking does: today it costs exactly its amount, a planned bill or saving costs nothing
  d = check(add(s, 'Kino', 7, today), today, 'cinema ' + r);
  if (Math.min(c.aRest, c.verf === null ? c.aRest : c.verf) > 0 && (!s.balance || s.balance.d < today)) { near(c.dayFree - d.dayFree, 7, 'cinema today'); }
  if (s.balance && s.balance.d < today) {
    if (c.soll.Fixkosten - c.ist.Fixkosten > 50 && c.H4 > c.abosOpen + 50) { near(check(add(s, 'Strom', 50, today), today, 'bill ' + r).verf, c.verf, 'a planned bill keeps the account'); }
    near(check(add(s, 'Jahreskosten', -3999, today), today, 'taken out ' + r).dayFree, c.dayFree, 'money taken out of a Pocket');
  }
}
// a balance typed today: what was booked before is in it, what follows on the same day is not
setDay(20270113); L.loadState(''); L.saveNet('2000', 0); L.saveBooking(0, '30', 'Kino', '', 20270113); L.saveBalance('300'); var v = L.calc().verf;
L.saveBooking(0, '20', 'Kino', '', 20270113); near(L.calc().verf, v - 20, 'booked after the balance'); L.saveBooking(0, '20', 'Kino', '', 20270112); near(L.calc().verf, v - 20, 'day before the balance');
var said = L.afterText(0, '15', 'Kino', 20270113); L.saveBooking(0, '15', 'Kino', '', 20270113); assert.strictEqual(L.overview().dayFree, said, 'preview after a balance of the same day'); v -= 15;
L.loadState(L.stateJson()); near(L.calc().verf, v - 20, 'after a restart');
// a bonus of this month changes neither the plan of earlier weeks nor of earlier months
var text = function () { return JSON.stringify([L.sunday().weeks.slice(0, 4).map(function (w) { return w.text; }), L.pocketDetail('Alltag').months.slice(0, 5).map(function (m) { return m.text; })]); };
var before = text(); L.saveIncome(0, '900', 'Bonus', '', 20270113); assert.strictEqual(text(), before);
console.log('Übersicht: ' + runs + ' Rechnungen OK');
