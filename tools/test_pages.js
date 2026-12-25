// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
// Checks what the other pages say against sums counted a second time, on made-up households: Pockets, bookings, month,
// year, wealth, goals and subscriptions. test_overview.js does the same for the overview.
//   node tools/test_pages.js
var fs = require('fs'), vm = require('vm'), assert = require('assert'), L = {}, seed = 11, runs = 0;
vm.createContext(L); vm.runInContext(fs.readFileSync(__dirname + '/../assets/logic.js', 'utf8').replace('.pragma library', ''), L);
function rnd(n) { seed = (seed * 16807) % 2147483647; return seed % n; }
function key(d) { return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); }
function date(k) { return new Date(Math.floor(k / 10000), Math.floor(k / 100) % 100 - 1, k % 100); }
function day(k, n) { var d = date(k); return key(new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)); }
function near(a, b, text) { assert.ok(Math.abs(a - b) < 0.006, text + ': ' + a + ' instead of ' + b); }
function shown(text) { return +text.replace(/[^0-9,-]/g, '').replace(',', '.'); }
function whole(text, x, label) { assert.ok(Math.abs(shown(text) - x) <= 0.51, label + ': ' + text + ' instead of ' + x); }
function setDay(k) { L.window.KK_TODAY = [Math.floor(k / 10000), Math.floor(k / 100) % 100, k % 100].join('-'); }
function total(list, test) { return list.reduce(function (s, x) { return s + (test(x) ? x.amt : 0); }, 0); }
var CAT = { Miete: 'Fixkosten', Strom: 'Fixkosten', Lebensmittel: 'Alltag', Kino: 'Alltag', Notgroschen: 'Notgroschen', Jahreskosten: 'Jahreskosten', Reisekasse: 'Reisen', Werkstatt: 'Werkstatt' };
var NAMES = ['Fixkosten', 'Notgroschen', 'Jahreskosten', 'Reisen', 'Investieren', 'Werkstatt', 'Alltag'], SAVINGS = NAMES.slice(1, 6);

function household(today) {
  var s = { income: 1000 + rnd(3000), shares: { Fixkosten: 50, Notgroschen: 10, Jahreskosten: 5, Reisen: 7, Investieren: 6, Werkstatt: 4, Alltag: 18 }, extra: { Notgroschen: 50, Investieren: 30, Alltag: 20 },
    customPockets: [{ name: 'Werkstatt', cat: 'Werkstatt', source: 'Alltag' }], customCats: [['Werkstatt', 'Werkstatt', 'Sparen']], bookings: [], incomes: [], deposits: [], abos: [], debts: [], nextId: 1 }, cats = Object.keys(CAT), i, c;
  if (rnd(8) === 0) { s.shares.Alltag = 0; s.shares.Fixkosten = 68; s.extra = { Notgroschen: 100 }; }
  for (i = 0; i < 80; i++) { c = cats[rnd(8)]; s.bookings.push({ id: s.nextId++, d: day(today, -rnd(120)), cat: c, amt: (rnd(3) === 0 && SAVINGS.indexOf(CAT[c]) >= 0 ? -1 : 1) * (1 + rnd(20000)) / 100, note: '' }); }
  for (i = 0; i < 4; i++) { if (rnd(3)) { s.incomes.push({ id: s.nextId++, d: day(today, -rnd(120)), art: i ? 'Gehalt' : 'Bonus', amt: 300 + rnd(2500) }); } }
  for (i = 0; i < 5; i++) { s.deposits.push({ id: s.nextId++, d: day(today, -rnd(120)), asset: 'ETF Welt', amt: (rnd(5) ? 1 : -1) * (1 + rnd(300)), note: '' }); }
  for (i = 0; i < 3; i++) { s.abos.push({ id: s.nextId++, name: 'Abo ' + i, amt: 1 + rnd(90), every: [1, 3, 6, 12][rnd(4)], first: day(today, -rnd(500)), cancel: rnd(2) ? day(today, rnd(60) - 10) : 0 }); }
  if (rnd(2)) { s.debts.push({ id: s.nextId++, name: 'Kredit', rest: 100 + rnd(5000), rate: 20 + rnd(200), zins: rnd(12) }); }
  return s;
}
function sums(s, test) {   // per Pocket: in, out and what is left
  var r = {};
  NAMES.forEach(function (n) {
    var list = n === 'Investieren' ? s.deposits : s.bookings.filter(function (b) { return CAT[b.cat] === n; });
    list = list.filter(function (b) { return test(b.d); });
    r[n] = { put: total(list, function (b) { return b.amt > 0; }), net: total(list, function () { return true; }) };
  });
  return r;
}
function check(s, today, label) {
  var ym = Math.floor(today / 100), year = Math.floor(today / 10000), now = sums(s, function (d) { return Math.floor(d / 100) === ym; }), inMonth = function (x) { return Math.floor(x.d / 100) === ym; };
  var salary = total(s.incomes, function (x) { return inMonth(x) && x.art === 'Gehalt'; }), extras = total(s.incomes, function (x) { return inMonth(x) && x.art !== 'Gehalt'; }), basis = salary || s.income, p, y, w, i, m, list, spend, saved, n, a, months = {};
  setDay(today); assert.ok(L.loadState(JSON.stringify(s)));
  p = L.pockets(); assert.strictEqual(p.list.length, NAMES.length);
  p.list.forEach(function (x) {
    var n = x.name, plan = Math.round(basis * (s.shares[n] || 0) / 100 + extras * (s.extra[n] || 0) / 100), t = label + ' ' + n, parts = x.amounts.split(' / '), ratio = plan ? now[n].net / plan : 0, pc = parseInt(x.percent, 10);
    whole(parts[0], now[n].net, t); whole(parts[1], plan, t);
    if (plan) {   // the percentage belongs to the two amounts next to it
      assert.ok(Math.abs(pc - Math.max(0, ratio) * 100) <= 1, t + ': ' + x.percent + ' for ' + x.amounts); near(x.ratio, Math.max(0, ratio), t + ' ring');
      if (pc === 100) { near(now[n].net, plan, t + ' 100 %'); }
      if (SAVINGS.indexOf(n) >= 0) { assert.strictEqual(x.status, now[n].put < plan - 0.004 ? 'offen' : (now[n].net < plan - 0.004 ? L.eur(now[n].put - now[n].net, 0) + ' entnommen' : 'fertig'), t); }
      else { assert.strictEqual(x.status === 'ROT', now[n].net > plan + 0.004, t); }
    } else if (n === 'Alltag' && now[n].net > 0) { assert.strictEqual(x.status + x.percent, 'ROT–', t); }
    whole(L.pocketDetail(n).spent, now[n].net, t + ' detail');
    whole(L.pocketDetail(n).months[5].text.split(': ')[1].split(' von ')[0], now[n].net, t + ' last column');
    if (n !== 'Investieren') {
      list = L.bookingList(ym, L.makeFilter('', n, 0, 0, 0)); whole(list.sum, now[n].net, t + ' list');
    }
  });
  near(shown(p.facts[1].value) / 100, 0 + Math.round((now.Notgroschen.net + now.Investieren.net) / (salary + extras || basis) * 100) / 100, label + ' rate');
  // month
  m = L.monthStats(ym); near(m.ausgaben, now.Fixkosten.net + now.Alltag.net, label); near(m.gespart, now.Notgroschen.net + now.Investieren.net, label);
  // year: put aside for later spending counts when it is put aside, taking it out changes nothing
  y = L.yearData(year); spend = 0; saved = 0;
  var all = sums(s, function (d) { return Math.floor(d / 10000) === year; });
  ['Fixkosten', 'Alltag', 'Jahreskosten', 'Reisen', 'Werkstatt'].forEach(function (n) { spend += all[n].put; near(y.pk[n], all[n].put, label + ' year ' + n); });
  saved = all.Notgroschen.net + all.Investieren.net;
  near(y.tot.spend, spend, label + ' year'); near(y.tot.saved, saved, label + ' year saved'); near(y.tot.inc, total(s.incomes, function (x) { return Math.floor(x.d / 10000) === year; }), label);
  // wealth
  w = L.wealth(); n = 0; saved = 0;
  for (i = 0; i < 3; i++) {
    m = Math.floor(key(new Date(year, ym % 100 - 1 - i, 1)) / 100);
    a = total(s.deposits, function (x) { return Math.floor(x.d / 100) === m; }); saved += a;
    if (a || s.incomes.some(function (x) { return Math.floor(x.d / 100) === m; })) { n++; }
  }
  near(w.sparJahr, saved / Math.max(1, n) * 12, label + ' per year');
  near(w.verm, total(s.deposits, function () { return true; }) + total(s.bookings, function (b) { return b.cat === 'Notgroschen' || b.cat === 'Reisekasse' || (b.cat === 'Jahreskosten' && L.state.assets.some(function (x) { return x.name === 'Jahreskosten'; })); }), label + ' assets');
  near(w.netto, w.verm - total(s.debts.map(function (d) { return { amt: d.rest }; }), function () { return true; }), label);
  // subscriptions: every debit day by day
  var open = 0, week = 0, soon = 0, last = new Date(year, ym % 100, 0).getDate();
  s.abos.forEach(function (a) {
    var f = date(a.first), k = 0, d;
    for (;; k++) { d = key(new Date(f.getFullYear(), f.getMonth() + k * a.every, Math.min(f.getDate(), new Date(f.getFullYear(), f.getMonth() + k * a.every + 1, 0).getDate()))); if (d > today) { break; } }
    if (d <= ym * 100 + last) { open += a.amt; }
    if (d <= day(today, 7)) { week += a.amt; }
    if (a.cancel && a.cancel >= today && a.cancel <= day(today, 30)) { soon++; }
  });
  var c = L.calc(); near(c.abosWeek, week, label + ' 7 days'); assert.strictEqual(c.cancelSoon, soon, label + ' cancel'); near(c.abosOpen, open, label + ' open');
  runs++;
}
L.setLang('de');
for (var r = 0; r < 500; r++) { var today = day(20261105, rnd(420)); check(household(today), today, 'household ' + r + ' on ' + today); }

// what was seen on the phone: put aside, taken out again
setDay(20261224); L.loadState(''); L.saveNet('1720', 0); L.saveBooking(0, '86', 'Jahreskosten', '', 20261202); L.saveBooking(0, '-83', 'Jahreskosten', '', 20261224);
var j = L.pockets().list[2]; assert.deepStrictEqual([j.percent, j.status, j.amounts], ['3 %', '83 € entnommen', '3 € / 86 €']);
assert.strictEqual(L.calc().H5, L.calc().soll.Notgroschen + L.calc().soll.Reisen + L.calc().soll.Investieren);   // it is not asked for again
// put in and taken out on the same day is not an empty day
L.loadState(''); L.saveBooking(0, '50', 'Notgroschen', '', 20261215); L.saveBooking(0, '-50', 'Notgroschen', '', 20261215);
assert.ok(L.stepReceipts().rows.filter(function (x) { return x.key === 20261215; })[0].value !== 'leer');
// a bonus does not make the emergency fund faster in all later months
setDay(20261224); L.loadState(''); L.saveNet('2000', 0); var pace = function () { return L.goals().fund[1].detail; }, slow = pace();
L.saveIncome(0, '3000', 'Bonus', '', 20261201); assert.strictEqual(pace(), slow);
// waiting time over the change to winter time
if (new Date(2026, 9, 25).getTimezoneOffset() !== new Date(2026, 9, 26).getTimezoneOffset()) { setDay(20261023); L.loadState(''); L.saveWish(0, 'Rad', '80', 20261023, 0); setDay(20261027); assert.ok(!L.wishes().open[0].decide); setDay(20261028); assert.ok(L.wishes().open[0].decide); }
assert.deepStrictEqual([0.996, 1, 1.002].map(L.exactPercent), [99, 100, 101]);
console.log('Seiten: ' + runs + ' Haushalte OK');
