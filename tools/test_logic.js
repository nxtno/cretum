// Cretum for BlackBerry 10, made by nxtno. MIT license.
// Checks assets/logic.js with made-up data. Reference: the ORIGINAL calc() of the HTML app, kept in tools/core.js.
//   node tools/test_logic.js [core.js or the HTML app] [logic.js]
var fs = require('fs'), vm = require('vm');
var html = fs.readFileSync(process.argv[2] || __dirname + '/core.js', 'utf8');
var S = { income: 1000, shares: { Fixkosten: 50, Notgroschen: 10, Jahreskosten: 5, Reisen: 7, Investieren: 6, Alltag: 22 },
  extra: { Fixkosten: 0, Notgroschen: 50, Jahreskosten: 0, Reisen: 0, Investieren: 30, Alltag: 20 },
  incomes: [{ d: 20270101, art: 'Gehalt', amt: 1000 }, { d: 20270105, art: 'Bonus', amt: 100 }],
  bookings: [{ d: 20270101, cat: 'Miete', amt: 400 }, { d: 20270103, cat: 'Lebensmittel', amt: 33.35 }, { d: 20270104, cat: 'Notgroschen', amt: 100 }, { d: 20270113, cat: 'Kino', amt: 11.5 }],
  abos: [{ name: 'Test', amt: 24, every: 1, first: 20261115, cancel: 0 }, { name: 'Jahr', amt: 60, every: 12, first: 20260201, cancel: 0 }],
  balance: { d: 20270112, amt: 700 }, assets: [{ name: 'ETF', type: 'ETF' }, { name: 'Notgroschen', type: 'Tagesgeld/Pocket' }], deposits: [{ d: 20270102, asset: 'ETF', amt: 30 }] };
// whole app script up to and including calc, closed early: no DOM needed because nothing is rendered
var i = html.indexOf("(function () {\n  var KEY = 'kk_proto_v3'"), j = html.indexOf('window.KK_calc = calc;', i);
var ymOf = html.match(/  function ymOf\(k\).*\n/)[0], k = html.indexOf('  function assetType('), inv = html.slice(k, html.indexOf('  function incomeMonth(', k));
var ctx = { window: { KK_TODAY: '2027-01-13' } }; vm.createContext(ctx);
vm.runInContext(html.slice(i, j) + ymOf + inv + '\nvar BUILTIN=CATS.length;window.go=function(s){var i,c=s.customCats||[];state=s;CATS.length=BUILTIN;for(i=0;i<c.length;i++){CATS.push(c[i]);}return calc();};})();', ctx);
var c = ctx.window.go(S);
var L = {}; vm.createContext(L); vm.runInContext(fs.readFileSync(process.argv[3] || __dirname + '/../assets/logic.js', 'utf8').replace('.pragma library', ''), L);
var assert = require('assert');
L.window.KK_TODAY = '2027-01-13';
function same(label) {   // every value of calc() must match the HTML app for the same state
  // two rules are new here: the balance follows later bookings, and the week does not fall below the day
  var st = JSON.parse(L.stateJson()), a, b = JSON.parse(JSON.stringify(L.calc()));
  if (st.balance) { st.balance.amt += L.sinceBalance(); }
  a = JSON.parse(JSON.stringify(ctx.window.go(st)));
  if (a.dayBudget > 0) { assert.ok(Math.abs(a.weekFree - b.weekFree) < 1e-9, label); }
  a.weekFree = b.weekFree;
  assert.deepStrictEqual(b, a, label);
}
S.nextId = 10; S.chips = ['Lebensmittel', 'Kino']; S.customCats = []; S.noSpend = { 20270112: 1 };
S.months = { 202612: { closed: 1 } };
S.bookings.forEach(function (b, i) { b.id = i + 1; });
assert.ok(L.loadState(JSON.stringify(S))); same('loaded');
assert.strictEqual(L.saveBooking(0, '', 'Kino', '', 20270113), 'Betrag fehlt, z. B. 12,50.');
assert.strictEqual(L.saveBooking(0, '5', '', '', 20270113), 'Tippe eine Kategorie an.');
assert.ok(/abgeschlossen/.test(L.saveBooking(0, '5', 'Kino', '', 20261230)));
var after = L.afterText(0, '12,50', 'Tanken', 20270113);
assert.strictEqual(L.saveBooking(0, '12,50', 'Tanken', 'Test äöü', 20270113), ''); same('new');
var id = L.state.bookings[4].id; assert.strictEqual(id, 10); assert.strictEqual(L.state.nextId, 11);
assert.strictEqual(L.findBooking(id).amt, 12.5);
assert.strictEqual(L.dayRows(20270113).length, 2); assert.strictEqual(L.dayRows(20270102).length, 0);
assert.strictEqual(L.eur(L.calc().dayFree), after, 'preview equals result');
assert.strictEqual(L.saveBooking(id, '20.00', 'Lebensmittel', '', 20270112), ''); same('edited');
assert.strictEqual(L.state.noSpend[20270112], undefined);
assert.strictEqual(L.monthBookings(202701).rows.length, 5);
assert.strictEqual(L.deleteBooking(id), ''); same('deleted'); assert.strictEqual(L.state.bookings.length, 4);
assert.strictEqual(L.groupNames(0).length + L.groupNames(1).length + L.groupNames(2).length, L.CATS.length); assert.strictEqual(L.groupNames(2).length, 3); assert.strictEqual(L.groupOf('Miete'), 1);
var W0 = L.weekView(0), W1 = L.weekView(1), perDay = L.calc().perDay;
assert.ok(W0.days.some(function (d) { return d.today; }) && !W1.days.some(function (d) { return d.today || d.future; })); assert.strictEqual(L.dkey(new Date(+L.kdate(W1.days[6].key) + 90000000)), W0.days[0].key);
W0.days.forEach(function (d) { if (perDay[d.key]) { assert.strictEqual(d.amount, '' + Math.round(perDay[d.key])); } });
assert.strictEqual(L.shiftDay(20270113, 1), 20270113); assert.strictEqual(L.shiftDay(20270101, -1), 20261231);
assert.strictEqual(L.weekView(0).days.map(function (d) { return d.day; }).join(), '11,12,13,14,15,16,17');
[[20261224, 52], [20261228, 53], [20270103, 53], [20270104, 1], [20250101, 1]].forEach(function (x) { var d = L.kdate(x[0]); assert.strictEqual(L.weekNumber(new Date(d.getFullYear(), d.getMonth(), d.getDate() - (d.getDay() + 6) % 7)), x[1]); });
for (var wb = 0; wb < 60; wb++) { assert.strictEqual(L.weeksBackTo(L.weekView(wb).days[0].key), wb); assert.strictEqual(L.weeksBackTo(L.weekView(wb).days[6].key), wb); }
var R = L.monthBookings(202701).rows; assert.strictEqual(L.rowOfDay(R, 20270131), 0); assert.strictEqual(R[L.rowOfDay(R, 20270104)].key, 20270104); assert.strictEqual(R[L.rowOfDay(R, 20270110)].key, 20270104); assert.strictEqual(L.rowOfDay([], 20270110), -1);
// Pockets
var P = L.pockets(); assert.strictEqual(P.list.length, 6); assert.strictEqual(P.list[0].percent, '80 %');
var D = L.pocketDetail('Alltag'); assert.strictEqual(D.cats.length, 2); assert.strictEqual(D.months.length, 6);
assert.strictEqual(L.pocketDetail('Investieren').cats.length, 1); assert.strictEqual(D.spent, L.eur(L.calc().ist.Alltag));
L.POCKETS.forEach(function (p) { assert.ok(Math.abs(L.pocketSum(p[0], 202701) - L.calc().ist[p[0]]) < 1e-9, p[0]); });
// Sunday routine: Wednesday 13.01.2027 -> week 04.01. to 10.01.
assert.strictEqual(L.sunday().week, 'Woche 04.01. – 10.01.'); assert.strictEqual(L.overview().hint[0].key, 1);
assert.strictEqual(L.stepReceipts().empty, 6); L.toggleNoSpend(20270105); assert.strictEqual(L.stepReceipts().empty, 5);
L.fillNoSpend(); assert.strictEqual(L.stepReceipts().empty, 0); assert.strictEqual(L.state.noSpend[20270104], undefined);
assert.ok(L.saveBalance('abc')); assert.strictEqual(L.saveBalance('650,50'), ''); assert.strictEqual(L.state.balance.amt, 650.5); same('balance');
assert.strictEqual(L.saveIncome(0, '80', 'Verkauf', '', 20270112), ''); same('income'); assert.strictEqual(L.stepIncome().rows.length, 3);
var inc = L.state.incomes[2].id; assert.strictEqual(L.saveIncome(inc, '90', 'Bonus', 'x', 20270112), ''); assert.strictEqual(L.findIncome(inc).amt, 90);
L.deleteIncome(inc); assert.strictEqual(L.state.incomes.length, 2); same('income deleted');
assert.strictEqual(L.stepWeek().pillars.length, 4); assert.strictEqual(L.stepQuestions().goal, '240');
L.finishRoutine('250', ' weniger Lieferdienst ');
assert.deepStrictEqual(JSON.parse(JSON.stringify(L.state.weeks[20270104])), { done: 1, at: 20270113, vorsatz: 'weniger Lieferdienst' });
assert.strictEqual(L.sunday().done, true); assert.strictEqual(L.state.months[202701].goal, 250); assert.strictEqual(L.serie(), 1);
assert.strictEqual(L.overview().vorsatz, 'weniger Lieferdienst');
L.window.KK_TODAY = '2027-01-17'; assert.strictEqual(L.overview().hint[0].title, 'Sonntags-Routine offen'); assert.strictEqual(L.overview().vorsatz, 'weniger Lieferdienst'); L.window.KK_TODAY = '2027-01-13';
var W = L.state.wishes; L.state.wishes = [{ name: 'Lampe', price: 80, d: 20261201, status: '' }]; assert.ok(/^Warteliste/.test(L.overview().hint[0].title)); assert.strictEqual(L.overview().vorsatz, 'weniger Lieferdienst'); L.state.wishes = W;
// date panel: January 2027 starts on a Friday, today is the 13th
var G = L.monthGrid(202701); assert.strictEqual(G.days.length, 42); assert.strictEqual(G.days[3].key, 0); assert.strictEqual(G.days[4].key, 20270101); assert.ok(G.days[16].today && G.days[16].open && !G.days[17].open);
assert.ok(G.year === '2027' && G.name === 'Januar' && !G.laterYear && L.monthGrid(202612).laterYear && L.monthGrid(202701, true).laterYear); assert.strictEqual(G.days[34].key, 20270131); assert.strictEqual(G.days[35].key, 0); assert.strictEqual(G.later, false); assert.strictEqual(L.monthGrid(202612).later, true);
G = L.monthGrid(202608); assert.strictEqual(G.days[5].text, '1'); assert.strictEqual(G.days[35].text, '31'); assert.strictEqual(L.monthGrid(202802).days[29].text, '29');
assert.ok(L.monthGrid(202701, true).days[34].open && L.monthGrid(202701, true).later); assert.strictEqual(L.moveDay(20270131, 1), 20270201);
// subscriptions
var an = L.state.abos.length; assert.ok(L.saveAbo(0, ' ', '5', 0, 20270101, 0)); assert.ok(L.saveAbo(0, 'A', '', 0, 20270101, 0)); assert.strictEqual(L.state.abos.length, an);
assert.strictEqual(L.saveAbo(0, ' Musik  Test ', '30', 1, 20261115, 20270120), ''); same('abo'); var ab = L.state.abos[an]; assert.strictEqual(ab.name, 'Musik Test'); assert.strictEqual(ab.every, 3);
var AR = L.abos().rows.filter(function (r) { return r.key === ab.id; })[0]; assert.ok(/vierteljährlich · Mo 15.02. \(in 33 Tagen\) · kündbar bis 20.01.2027/.test(AR.detail), AR.detail); assert.strictEqual(L.abos().facts.length, 4);
assert.strictEqual(L.aboForm(ab.id).interval, 1); L.saveAbo(ab.id, 'Musik', '10', 3, 20270201, 0); same('abo changed'); assert.strictEqual(L.state.abos.length, an + 1); L.deleteAbo(ab.id); assert.strictEqual(L.state.abos.length, an); same('abo deleted');
// own Pockets: Alltag pays for the share, the sum stays 100
function sum(m) { var n = 0, k; for (k in m) { n += m[k]; } return Math.round(n * 10) / 10; }
var S0 = JSON.stringify([L.state.shares, L.state.extra, L.state.customCats]), S1 = sum(L.state.shares), X1 = sum(L.state.extra), before = L.calc();
assert.ok(L.savePocket('', ' ', '5', '')); assert.ok(L.savePocket('', 'reisen', '5', '')); assert.ok(L.savePocket('', 'Boot', '99', '')); assert.ok(L.savePocket('', 'Boot', '5x', '')); assert.strictEqual(L.POCKETS.length, 6);
assert.strictEqual(L.savePocket('', 'Boot', '2,5', '5'), ''); assert.strictEqual(sum(L.state.shares), S1); assert.strictEqual(sum(L.state.extra), X1); assert.strictEqual(L.pockets().list.length, 7); assert.strictEqual(L.POCKETS[6][0], 'Alltag');
assert.strictEqual(L.calc().st.Boot, 'OFFEN'); assert.ok(L.calc().soll.Boot > 0 && L.calc().soll.Alltag < before.soll.Alltag); assert.strictEqual(L.groupOf('Boot'), 2);
var nb = L.state.bookings.length; assert.strictEqual(L.saveBooking(0, '500', 'Boot', '', 20270113), ''); assert.strictEqual(L.calc().st.Boot, 'ERLEDIGT'); assert.strictEqual(L.calc().ist.Alltag, before.ist.Alltag); assert.ok(/1 Buchung/.test(L.deletePocket('Boot')));
assert.strictEqual(L.savePocket('Boot', 'Auto', '3', '5'), ''); assert.ok(L.ownPocket('Auto') && !L.ownPocket('Boot')); assert.strictEqual(L.state.bookings[nb].cat, 'Auto sparen'); assert.strictEqual(L.calc().ist.Auto, 500); assert.strictEqual(L.state.shares.Boot, undefined); assert.strictEqual(sum(L.state.shares), S1);
L.loadState(L.stateJson()); assert.strictEqual(L.POCKETS.length, 7); assert.strictEqual(L.calc().ist.Auto, 500);
var HS = JSON.parse(L.stateJson()); if (HS.balance) { HS.balance.amt += L.sinceBalance(); } var HA = ctx.window.go(HS), HC = L.calc(); ['dayFree', 'verf', 'sparquote', 'aRest', 'ampel'].forEach(function (k) { assert.strictEqual(HA[k], HC[k], 'HTML app with an own Pocket: ' + k); }); L.deleteBooking(L.state.bookings[nb].id); assert.strictEqual(L.deletePocket('Auto'), ''); assert.strictEqual(JSON.stringify([L.state.shares, L.state.extra, L.state.customCats]), S0); same('Pocket deleted');
assert.ok(L.deletePocket('Reisen')); assert.strictEqual(L.savePocket('Reisen', 'x', '8', '0'), ''); assert.strictEqual(L.state.shares.Reisen, 8); assert.strictEqual(sum(L.state.shares), S1); L.state.shares = JSON.parse(S0)[0]; L.state.extra = JSON.parse(S0)[1];
// the sum is always 100 %
assert.strictEqual(S1, 100); var SL = L.transfer('Reisen', '10', '0', 'Alltag')[0]; assert.strictEqual([SL.from, SL.fromAfter, SL.to, SL.toAfter, SL.way, SL.error].join(), '22 %,19 %,7 %,10 %,1,'); SL = L.transfer('Reisen', '30', '0', 'Alltag'); assert.ok(/Alltag hat nur 22 %/.test(SL[0].error)); assert.strictEqual(SL[1].error, ''); assert.ok(L.transfer('Reisen', '7', '99', 'Alltag')[1].error); assert.ok(L.transfer('Reisen', 'x', '', 'Alltag')[0].error); assert.ok(L.savePocket('Reisen', '', '30', '0')); assert.strictEqual(L.savePocket('Reisen', '', '29', '0'), ''); assert.strictEqual(L.state.shares.Alltag, 0);
var KS = L.stateJson(), B98 = JSON.parse(KS); B98.shares = { Fixkosten: 50, Notgroschen: 10, Jahreskosten: 5, Reisen: 7, Investieren: 6, Alltag: 20 }; L.loadState(JSON.stringify(B98)); assert.strictEqual(L.state.shares.Alltag, 22); B98.shares.Fixkosten = 90; L.loadState(JSON.stringify(B98)); assert.strictEqual(L.state.shares.Alltag, 20); assert.ok(L.savePocket('Reisen', '', '7', '0')); assert.strictEqual(L.savePocket('Fixkosten', '', '50', '0'), ''); assert.strictEqual(sum(L.state.shares), 100);
L.loadState(KS); L.state.shares = JSON.parse(S0)[0]; L.state.extra = JSON.parse(S0)[1];
// wish list: 5 days to wait, today is 13.01.2027
var WS = L.state.wishes, WC = [L.state.cfg.waitDays, L.state.cfg.waitLimit]; L.state.wishes = [];
assert.ok(L.saveWish(0, '', '80', 20270113, 0)); assert.ok(L.saveWish(0, 'Lampe', 'x', 20270113, 0)); assert.strictEqual(L.state.wishes.length, 0);
L.saveWish(0, 'Neu', '80', 20270109, 0); L.saveWish(0, 'Alt', '120,50', 20270108, 0); L.saveWish(0, 'Weg', '60', 20270113, 3);
var WL = L.wishes(); assert.strictEqual(WL.open.map(function (r) { return r.title; }).join(), 'Alt,Neu'); assert.strictEqual(WL.open[0].status, 'Jetzt entscheiden'); assert.ok(WL.open[0].decide && !WL.open[1].decide); assert.strictEqual(WL.open[1].status, 'noch 1 Tag'); assert.strictEqual(WL.done[0].title + WL.done[0].paper, 'WegnoteSaved');
assert.strictEqual(WL.saved[0].value + WL.bar[0].full + WL.nextMark, L.eur(60, 0) + 0.6 + L.eur(100, 0)); [[0, 50], [49.99, 50], [50, 100], [100, 250], [250, 500], [500, 1000], [2500, 5000], [99999, 100000]].forEach(function (x) { assert.strictEqual(L.nextMark(x[0]), x[1]); });
var wa = L.state.wishes[1].id, wf = L.wishForm(wa); assert.ok(wf.canBuy && wf.question); assert.strictEqual(wf.price, '120,50'); assert.ok(!L.wishForm(L.state.wishes[0].id).canBuy); assert.strictEqual(L.wishForm(L.state.wishes[2].id).question, ''); assert.strictEqual(L.wishForm(0).question, '');
assert.ok(/Unter deiner/.test(L.wishInfoText(20270113, '20'))); assert.strictEqual(L.wishInfoText(20270113, '80'), 'Entscheiden ab Mo 18.01.');
L.saveWish(wa, 'Alt', '120', 20270108, 1); assert.ok(L.wishForm(wa).canBuy); L.wishBought(wa); assert.strictEqual(L.wishes().done[1].paper, 'noteBought'); assert.strictEqual(L.wishes().open.length, 1); assert.strictEqual(L.state.wishes[1].status, 'gekauft'); assert.strictEqual(L.wishCounts().decide, 0);
assert.ok(L.saveWaitRules('x', '5')); assert.ok(L.saveWaitRules('3', '')); assert.strictEqual(L.saveWaitRules('3', '99,5'), ''); assert.strictEqual(L.state.cfg.waitLimit, 99.5); assert.strictEqual(L.wishCounts().decide, 1);
L.deleteWish(wa); assert.strictEqual(L.state.wishes.length, 2); L.state.wishes = WS; L.state.cfg.waitDays = WC[0]; L.state.cfg.waitLimit = WC[1];
// goals; net 1000, one month costs 77 %, today is 13.01.2027
var G0 = JSON.stringify([L.state.trips, L.state.debts, L.state.cfg]), AS = L.state.assets; L.state.assets = [{ name: 'Notgroschen', type: 'Tagesgeld/Pocket' }]; L.state.trips = []; L.state.debts = []; L.state.cfg.ngMonths = 3;
var GF = L.goals().fund[0]; assert.strictEqual(L.wealth().ngZiel, 2310); var GC = L.goals().cells; assert.strictEqual(GC.length, 3); assert.ok(GC[0].full > 0 && GC[2].full < 1); assert.strictEqual(GF.title, 'Im Aufbau');
assert.ok(L.saveFund('0', '', '')); assert.ok(L.saveFund('x', '', '')); assert.strictEqual(L.saveFund('0,1', '', ''), ''); assert.strictEqual(L.goals().fund[0].title, 'Voll'); assert.strictEqual(L.goals().trips.length + L.goals().debts.length, 0);
assert.ok(L.saveTrip(0, '', '5', '', 0)); assert.ok(L.saveTrip(0, 'A', '', '', 0)); assert.ok(L.saveTrip(0, 'A', '5', 'x', 0)); assert.strictEqual(L.saveTrip(0, 'A', '800', '200', 20270401), ''); assert.strictEqual(L.saveTrip(0, 'B', '100', '', 0), '');
var GT = L.goals().trips; assert.strictEqual(GT.length, 2); assert.strictEqual(L.goals().tripSum.length, 1); assert.strictEqual(GT[0].until, 'bis 01.04.2027'); assert.ok(GT[0].detail.indexOf(L.eur(200, 0) + ' pro Monat · im Plan') > 0, GT[0].detail); assert.strictEqual(GT[0].money.ratio, 0.25); assert.strictEqual(GT[0].time.ratio, 0); assert.strictEqual(GT[1].until, 'kein Datum'); assert.strictEqual(GT[1].time, undefined);
L.saveTrip(L.state.trips[0].id, 'A', '800', '200', 20270401, 20261001); GT = L.goals().trips[0]; assert.ok(GT.time.ratio > 0.5 && /hinter dem Plan/.test(GT.detail) && GT.money.color === L.COLORS.bad); assert.strictEqual(L.tripForm(L.state.trips[0].id).since, 20261001); assert.strictEqual(L.tripInfo('800', '200', 20270401), 'Es fehlen ' + L.eur(600, 0) + ', das sind ' + L.eur(200, 0) + ' pro Monat.');
var ti = L.state.trips[0].id; assert.strictEqual(L.tripForm(ti).cost, '800,00'); L.saveTrip(ti, 'A', '800', '800', 20270401); assert.ok(/geschafft/.test(L.goals().trips[0].detail)); L.deleteTrip(ti); assert.strictEqual(L.state.trips.length, 1);
assert.ok(L.saveDebt(0, 'X', '', '', '')); assert.ok(L.saveDebt(0, 'X', '5', 'x', '')); L.saveDebt(0, 'Gross', '300', '', '60'); L.saveDebt(0, 'Klein', '100', '', '40'); L.saveDebt(0, 'Weg', '0', '', '');
var GD = L.goals().debts; assert.strictEqual(GD.map(function (r) { return r.title; }).join(), '1. Klein,2. Gross,Weg,Summe,Schuldenfrei in'); assert.ok(/weg ab Februar 2027/.test(GD[0].detail)); assert.ok(/weg ab Mai 2027/.test(GD[1].detail)); assert.strictEqual(GD[4].value, '4 Monate'); assert.strictEqual(GD[2].value, 'abbezahlt');
var GS = L.goals().stairs; assert.strictEqual(GS.length, 5); assert.strictEqual(GS[0].ratio, 1); assert.ok(GS[1].ratio === 0.75 && GS[4].ratio === 0 && /schuldenfrei/.test(GS[4].text) && /In 1 Monat:/.test(GS[1].text)); L.saveDebt(L.state.debts[0].id, 'Gross', '150', '', '60'); assert.strictEqual(L.state.debts[0].start, 300); assert.strictEqual(L.goals().debts[1].ratio, 0.5); L.state.debts[0].rate = 1; L.state.debts[1].rate = 1; assert.ok(L.goals().stairs.length <= 13 && L.goals().stairs.pop().ratio === 0); L.state.debts[0].rate = 60; L.state.debts[1].rate = 40;
L.saveDebt(0, 'Teuer', '10000', '12', '50'); GD = L.goals().debts; assert.ok(GD.some(function (r) { return /deckt die Zinsen nicht/.test(r.detail); })); assert.ok(!GD.some(function (r) { return /Schuldenfrei|weg ab/.test(r.title + r.detail); })); assert.strictEqual(L.debtForm(L.state.debts[3].id).interest, '12'); assert.ok(/7 Monaten/.test(L.debtInfo('100', '12', '15')) && /nicht/.test(L.debtInfo('10000', '12', '50')));
L.state.trips = JSON.parse(G0)[0]; L.state.debts = JSON.parse(G0)[1]; L.state.cfg = JSON.parse(G0)[2]; L.state.assets = AS;
// wealth, compared with the numbers of the HTML app's formulas
var W0 = L.stateJson(), W1; assert.strictEqual(L.state.netHist[202701], Math.round(L.wealth().netto));
L.state.deposits = []; L.state.debts = []; L.state.assets = [{ name: 'Notgroschen', type: 'Tagesgeld/Pocket', stand: null }, { name: 'ETF', type: 'ETF', stand: null }, { name: 'Krypto', type: 'Krypto', stand: null }]; L.state.netHist = { 202612: -50 };
assert.strictEqual(L.depositForm(0).asset, 'Krypto'); assert.ok(L.saveDeposit(0, '', 'ETF', 20270110, '')); assert.ok(L.saveDeposit(0, '5', 'x', 20270110, '')); assert.ok(/abgeschlossen/.test(L.saveDeposit(0, '5', 'ETF', 20261210, '')));
assert.strictEqual(L.saveDeposit(0, '55', 'ETF', 20270110, ''), ''); assert.strictEqual(L.calc().ist.Investieren, 55); assert.strictEqual(L.saveDeposit(0, '500', 'Krypto', 20270109, 'Altbestand'), ''); assert.strictEqual(L.calc().ist.Investieren, 55); same('deposits');
assert.strictEqual(L.wealthAssets().rows.length, 3); assert.strictEqual(L.wealthAssets().shares.length, L.wealth().assets.filter(function (a) { return a.wert > 0; }).length); var DY = L.depositYear(202701); assert.ok(DY.length === 12 && DY[0].ratio > 0 && DY[1].ratio === 0 && DY[1].mark > 0); W1 = L.wealthDeposits(202701); assert.strictEqual(W1.rows.length, 3); assert.ok(/zählt nicht/.test(W1.rows[1].detail) && !/zählt nicht/.test(W1.rows[0].detail)); assert.strictEqual(L.wealthDeposits(202612).info, 'Keine Einzahlungen');
assert.ok(L.assetForm(0).fixed && !L.assetForm(1).fixed); assert.ok(L.saveAsset(1, 'krypto', '')); assert.ok(L.saveAsset(1, 'Welt', 'x')); assert.strictEqual(L.saveAsset(1, 'Welt', '66'), ''); assert.strictEqual(L.state.deposits[0].asset, 'Welt'); assert.strictEqual(L.wealthAssets().rows[1].gainText, '+20 %'); assert.strictEqual(L.wealthAssets().rows[1].gain, 1); assert.strictEqual(L.state.assets[1].hist[202701], 66);
L.state.assets[1].hist[202611] = 70; var AH = L.assetHistory(1); assert.strictEqual(AH.scale.join(''), 'NDJ'); assert.ok(/Gewinn/.test(AH.text) && AH.lines.length === 1 + 2 + 2 + 3); assert.ok(AH.lines.every(function (x) { return x.slice(0, 4).every(function (v) { return v >= 0 && v <= 1; }); })); assert.strictEqual(L.assetHistory(2).lines.length, 0); assert.strictEqual(L.saveAsset(1, 'Welt', '0'), ''); assert.strictEqual(L.state.assets[1].stand, 0); L.saveAsset(1, 'Welt', ''); assert.strictEqual(L.state.assets[1].stand, null); L.saveAsset(0, 'Anders', ''); assert.strictEqual(L.state.assets[0].name, 'Notgroschen');
W1 = L.wealthFacts(); assert.strictEqual(W1.scale.join(''), 'DJ'); assert.strictEqual(W1.lines.length, 4); assert.strictEqual(W1.lines[2][4], L.COLORS.ringBad); assert.strictEqual(W1.balance[1].ratio, 0); assert.ok(!W1.first); L.state.netHist = {}; W1 = L.wealthFacts(); assert.ok(W1.first && W1.scale.length === 6 && W1.scale.join('') === 'J'); assert.strictEqual(W1.lines.length, 2); assert.ok(Math.abs(W1.lines[1][0] - 1 / 12) < 1e-9 && W1.lines[1][1] >= 0 && W1.lines[1][1] < 1); assert.strictEqual(L.wealthPlan().miles.split('\n').length, 8); assert.strictEqual(L.wealth().freiheit, 1000 * 0.84 * 12 / 0.04);
W1 = L.wealthPlan(); assert.strictEqual(W1.here.length, 3); var FR = L.freedom(); assert.strictEqual(FR.legend.length, 4); assert.strictEqual(FR.scale.length, 5); assert.ok(FR.lines.every(function (x) { return x.slice(0, 4).every(function (v) { return v > -1e-9 && v < 1 + 1e-9; }); })); assert.ok(FR.lines[FR.lines.length - 1][0] < 0.05);
[[-500, 3000, 0.05], [0, 1200, 0.05], [2000, 600, 0]].forEach(function (x) { var y = Math.log((9000 * x[2] + x[1]) / (Math.max(0, x[0]) * x[2] + x[1])) / Math.log(1 + x[2]); y = (x[0] < 0 ? -x[0] / x[1] : 0) + (x[2] ? y : (9000 - x[0]) / x[1]); assert.ok(Math.abs(L.grown(x[0], x[1], x[2], y) - 9000) < 1e-6); }); assert.ok(L.savePlan('x', '4', '')); assert.ok(L.savePlan('5', '0', '')); assert.strictEqual(L.savePlan('4,5', '4', '12000'), ''); assert.strictEqual(L.wealth().freiheit, 300000); assert.strictEqual(L.planForm().profit, '4,5'); assert.strictEqual(L.deleteDeposit(L.state.deposits[0].id), ''); assert.strictEqual(L.yearsText(L.wealth().years), 'nie');
L.loadState(W0); same('after wealth');
// year: the sums belong to every booking, one Pocket each
var Y = L.yearPage(2027), YD = L.yearData(2027), ys = 0, yk; L.state.bookings.forEach(function (b) { if (Math.floor(b.d / 10000) === 2027) { ys += b.amt; } });
for (yk in YD.pk) { ys -= YD.pk[yk]; } L.state.deposits.forEach(function (d) { if (Math.floor(d.d / 10000) === 2027 && L.isInvest(d)) { ys += d.amt; } }); assert.ok(Math.abs(ys) < 0.001, 'Pockets of the year ' + ys);
assert.ok(Y.month === 0 && Y.months.length === 12 && Y.pockets.length === L.POCKETS.length); assert.strictEqual(Y.facts[0].value, L.eur(YD.tot.inc, 0)); assert.ok(Y.months.every(function (m) { return m.ratio + m.more <= 1 && m.mark <= 1; }) && Y.months[0].more > 0 && Y.months[0].mark > 0); assert.ok(/keine Daten/.test(Y.months[5].text)); assert.strictEqual(Y.categories[0].ratio, 1); assert.strictEqual(Y.info, '1 Monat mit Daten');
Y = L.yearPage(2020); assert.ok(Y.month === 11 && Y.categories.length === 0 && !Y.tooMuch && Y.months[0].ratio === 0); assert.strictEqual(Y.info, 'Keine Daten');
// search and filter; bookings of its own
var FB = L.state.bookings; L.state.bookings = [{ id: 1, d: 20270113, cat: 'Kino', amt: 11.5, note: 'mit Anna' }, { id: 2, d: 20270103, cat: 'Lebensmittel', amt: 10 }, { id: 3, d: 20270101, cat: 'Miete', amt: 400 }, { id: 4, d: 20261224, cat: 'Kino', amt: 9.99 }, { id: 5, d: 20260105, cat: 'Reisekasse', amt: 100, note: 'Paypal' }];
function hit(words, pocket, amount, period, order) { return L.bookingList(202701, L.makeFilter(words, pocket, amount, period, order)).rows.map(function (r) { return r.id; }).join(); }
assert.strictEqual(hit('', '', 0, 0, 0), '1,2,3'); assert.strictEqual(hit('', '', 0, 1, 1), '3,2,1'); assert.strictEqual(hit('', '', 0, 2, 2), '3,5,1,2,4'); assert.strictEqual(hit('', '', 0, 2, 3), '4,2,1,5,3');
assert.strictEqual(hit('KINO', '', 0, 2, 0), '1,4'); assert.strictEqual(hit(' kino  anna ', '', 0, 2, 0), '1'); assert.strictEqual(hit('11,5', '', 0, 2, 0), '1'); assert.strictEqual(hit('11.50', '', 0, 2, 0), '1'); assert.strictEqual(hit('24.12.', '', 0, 2, 0), '4'); assert.strictEqual(hit('xyz', '', 0, 2, 0), '');
assert.strictEqual(hit('', 'Reisen', 0, 2, 0), '5'); assert.strictEqual(hit('', 'Alltag', 1, 2, 0), '4'); assert.strictEqual(hit('', '', 2, 2, 0), '1,2'); assert.strictEqual(hit('', '', 4, 2, 0), '3,5'); assert.strictEqual(hit('', '', 3, 2, 0), '');
var FL = L.bookingList(202612, L.makeFilter('kino', 'Alltag', 1, 1, 2)); assert.strictEqual(FL.title, 'Jahr 2026'); assert.strictEqual(FL.info, '1 Buchung, ' + L.eur(9.99)); assert.strictEqual(FL.active, '„kino“ · Alltag · bis 10 € · höchste zuerst'); assert.strictEqual(L.monthBookings(202701).active, ''); assert.ok(L.filterPockets().indexOf('Investieren') < 0); L.state.bookings = FB;
// month close
L.closeMonth(202701, '100', 'gut'); assert.ok(L.monthView(202701).closed); assert.strictEqual(L.state.months[202701].snap.ok, true);
assert.ok(/wieder öffnen/.test(L.saveBooking(0, '5', 'Kino', '', 20270113)));
L.reopenMonth(202701); assert.strictEqual(L.saveBooking(0, '5', 'Kino', '', 20270113), ''); L.deleteBooking(L.state.bookings[4].id); same('end');
assert.strictEqual('qwersdfxcvQ7'.split('').map(function (c) { return L.pinKey(c.charCodeAt(0)); }).join(''), '012345678907'); assert.ok(L.pinKey(0xF008) === 'back' && L.pinKey(0xF00D) === 'enter' && L.pinKey(97) === '' && L.pinKey(0xF0E1) === '');
assert.ok(L.pinShown('123', false) === '●●●' && L.pinShown('123', true) === '123' && L.pinShown('', false) === '');
assert.ok(L.setPin('123', '123')); assert.ok(L.setPin('1234', '1235')); assert.ok(!L.hasPin() && !L.pinFits('')); assert.strictEqual(L.setPin('1234', '1234'), ''); assert.ok(L.pinFits('1234') && !L.pinFits('1235'));
var noPin = JSON.parse(L.stateJson()); delete noPin.cfg.pinH; L.importState(JSON.stringify(noPin)); assert.ok(L.pinFits('1234')); L.removePin(); assert.ok(!L.hasPin());
assert.strictEqual(L.backupInfo('x'), -1); assert.strictEqual(L.backupInfo('{}'), -1); assert.strictEqual(L.backupInfo(L.stateJson()), 4);
assert.strictEqual(L.loadState('kaputt'), false); assert.strictEqual(L.state.bookings.length, 0); assert.ok(!L.overview().hasPlan);
assert.ok(L.loadState(''));
// text stays readable on white and on tiles (WCAG contrast 4.5)
function lum(c) { return [1, 3, 5].reduce(function (sum, p, i) { var v = parseInt(c.substr(p, 2), 16) / 255; return sum + [0.2126, 0.7152, 0.0722][i] * (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)); }, 0); }
function contrast(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
assert.deepStrictEqual(Object.keys(L.DARK), Object.keys(L.BRIGHT));
[L.BRIGHT, L.DARK].forEach(function (C) {
  ['ok', 'warn', 'bad', 'muted', '', 'button'].forEach(function (n) { if (n !== 'button') { ['tile', 'page', 'bar'].forEach(function (on) { if (on === 'bar' && n !== 'muted' && n !== '') { return; }
    assert.ok(contrast(C[n], C[on]) >= 4.5, n + ' on ' + on + ' ' + contrast(C[n], C[on])); }); } });
  [['onSelected', 'selected'], ['', 'selected'], ['', 'noteOpen'], ['', 'noteSaved'], ['', 'noteBought'], ['page', 'warn'], ['onPanel', 'panel'], ['onPanelGreen', 'panel']].forEach(function (p) { assert.ok(contrast(C[p[0]], C[p[1]]) >= 4.5, p.join(' on ') + ' ' + contrast(C[p[0]], C[p[1]])); });
  assert.ok(contrast(C.onPanelOff, C.panel) >= 3 && contrast('#FFFFFF', C.button) >= 3 && contrast('#FFFFFF', C.pressed) >= 4.5 && contrast(C.button, C.page) >= 3);
});
L.setDark(true); assert.strictEqual(L.COLORS, L.DARK); L.setDark(false); assert.strictEqual(L.COLORS, L.BRIGHT); assert.strictEqual(L.color('bad', true), L.DARK.bad);
assert.ok(L.lockDue(0, 5, 5) && !L.lockDue(0, 0, 5) && !L.lockDue(1, 1000, 60999) && L.lockDue(1, 1000, 61000) && L.lockDue(2, 1000, 500) && !L.lockDue(3, 1, 1e12));
// categories: new, renamed, hidden, deleted; same result as renameCat() in the HTML app
L.loadState(''); L.state.income = 1000; L.saveBooking(0, '10', 'Miete', '', L.todayKey());
assert.ok(L.saveCategory('', ' ', 'Alltag', 1, true)); assert.ok(L.saveCategory('', 'kino', 'Alltag', 1, true)); assert.ok(L.saveCategory('', 'Ein viel zu langer Name', 'Alltag', 1, true));
assert.strictEqual(L.saveCategory('', ' Haus  tier ', 'Alltag', 0, true), ''); assert.ok(L.groupNames(0).indexOf('Haus tier') >= 0); assert.strictEqual(L.catInfo('Haus tier').join(), 'Haus tier,Alltag,Notwendig');
assert.strictEqual(L.saveCategory('Miete', 'Wohnen', 'Alltag', 0, true), ''); assert.strictEqual(L.state.bookings[0].cat, 'Wohnen'); assert.strictEqual(L.catInfo('Wohnen')[1], 'Fixkosten'); assert.ok(L.isHidden('Miete') && L.groupNames(1).indexOf('Miete') < 0 && L.allNames(1).indexOf('Miete') >= 0);
assert.ok(/ausgeblendet/.test(L.saveCategory('Kino', 'Miete', 'Alltag', 0, true))); assert.ok(/1 Buchung/.test(L.deleteCategory('Wohnen'))); assert.ok(/fest dazu/.test(L.deleteCategory('Kino')));
assert.strictEqual(L.saveCategory('Kino', 'Kino', 'Alltag', 2, false), ''); assert.ok(L.isHidden('Kino') && L.state.customCats.length === 2); assert.strictEqual(L.saveCategory('Kino', 'Kino', 'Alltag', 2, true), ''); assert.ok(!L.isHidden('Kino'));
assert.strictEqual(L.saveCategory('Haus tier', 'Hund', 'Reisen', 0, false), ''); assert.strictEqual(L.catInfo('Hund').join(), 'Hund,Reisen,Sparen'); assert.ok(!L.catInfo('Haus tier') && !L.state.hiddenCats['Haus tier'] && L.isHidden('Hund')); assert.strictEqual(L.deleteCategory('Hund'), ''); assert.ok(!L.catInfo('Hund') && !L.isHidden('Hund'));
L.savePocket('', 'Werkstatt', '5', '0'); assert.ok(!L.categoryForm('Werkstatt').own); assert.strictEqual(L.saveCategory('Werkstatt', 'Auto Werkstatt', 'Alltag', 0, true), ''); assert.strictEqual(L.state.customPockets[0].cat, 'Auto Werkstatt'); assert.strictEqual(L.catInfo('Auto Werkstatt')[1], 'Werkstatt');
for (var ci = 0; L.groupNames(0).length < 24; ci++) { assert.strictEqual(L.saveCategory('', 'Test ' + ci, 'Alltag', 1, true), ''); } assert.ok(/24/.test(L.saveCategory('', 'zu viel', 'Alltag', 1, true))); assert.strictEqual(L.saveCategory('', 'zu viel', 'Alltag', 1, false), ''); assert.ok(/24/.test(L.saveCategory('zu viel', 'zu viel', 'Alltag', 1, true)));
L.setLang('ar'); assert.strictEqual(L.categoryForm('Kino').name, L.T('Kino')); assert.strictEqual(L.saveCategory('Kino', L.T('Kino'), 'Alltag', 2, true), ''); assert.ok(!L.isHidden('Kino')); assert.ok(L.saveCategory('Hobby', L.T('Kino'), 'Alltag', 2, true)); L.setLang('de');
// planned net income and templates
assert.ok(L.saveNet('', 0)); assert.strictEqual(L.saveNet('1200,50', 0), ''); assert.strictEqual(L.state.income, 1200.5); assert.strictEqual(L.state.shares.Werkstatt, 5);
[1, 2, 3].forEach(function (i) { assert.strictEqual(L.saveNet('1200', i), ''); [L.state.shares, L.state.extra].forEach(function (m) { assert.strictEqual(Object.keys(m).reduce(function (s, k) { return s + m[k]; }, 0), 100); }); assert.strictEqual(L.state.shares.Werkstatt, 5); });
assert.strictEqual(L.state.shares.Alltag, 10); L.state.shares.Werkstatt = 40; assert.ok(/100/.test(L.saveNet('1200', 3)));
// goal of the emergency fund: one of three
L.state.shares.Werkstatt = 5; L.saveNet('1000', 1); assert.ok(L.saveFund('', ' ', '')); assert.strictEqual(L.saveFund('2', '', ''), ''); var M0 = L.wealth(); assert.strictEqual(M0.ngZiel, Math.round(M0.ngMonthly * 2)); assert.strictEqual(JSON.stringify(L.fundForm()), '{"months":"2","nets":"","amount":""}');
assert.ok(L.saveFund('', '', 'x')); assert.ok(L.saveFund('', '', '0')); assert.strictEqual(L.saveFund('', '', '2500'), ''); assert.strictEqual(L.wealth().ngZiel, 2500); assert.strictEqual(L.wealth().ngFehlt, 2500 - L.wealth().ngStand); assert.strictEqual(JSON.stringify(L.fundForm()), '{"months":"","nets":"","amount":"2500"}'); assert.strictEqual(L.goals().fund.length, 3);
L.loadState(L.stateJson()); assert.strictEqual(L.wealth().ngZiel, 2500); assert.strictEqual(L.saveFund('', '1,5', ''), ''); assert.strictEqual(L.wealth().ngZiel, 1500); assert.strictEqual(L.fundForm().nets, '1,5'); assert.ok(L.saveFund('', '61', '')); assert.strictEqual(L.fundInfo('', '2', ''), 'Das sind 2.000 €.'); assert.strictEqual(L.fundInfo('', '', '5'), '');
L.saveBooking(0, '1500', 'Notgroschen', '', L.todayKey()); assert.ok(L.wealth().miles[0][0]); L.saveFund('', '', '99999'); assert.ok(!L.wealth().miles[0][0]); assert.strictEqual(L.saveFund('3', '', ''), ''); assert.strictEqual(L.fundMode(), 0); L.deleteBooking(L.state.bookings[L.state.bookings.length - 1].id);
// currency and export
function money(code, sign) { L.setCurrency(code, sign); return L.eur(-1234567.5); }
assert.strictEqual(money('USD'), '-1.234.567,50 $'); assert.strictEqual(L.currencyName(), 'USD $'); L.loadState(L.stateJson()); assert.strictEqual(L.eur(5), '5,00 $');
assert.strictEqual(money('CNY'), '-1.234.567,50 ¥'); L.loadState(L.stateJson()); assert.strictEqual(L.currency().code, 'CNY');
assert.strictEqual(money('JPY'), '-1.234.568 ¥'); L.loadState(L.stateJson()); assert.strictEqual(L.currency().code, 'JPY'); assert.strictEqual(L.amountText(1500), '1500'); assert.strictEqual(L.amountText(12.5), '12,50');
L.setLang('en'); assert.strictEqual(L.eur(-5), '-¥5'); L.setCurrency('TZS'); assert.strictEqual(L.eur(1250000), 'TSh 1,250,000'); L.setLang('de');
// the start values follow the currency, a price limit chosen by the user stays
var LIMIT = L.state.cfg.waitLimit; L.setCurrency('EUR'); L.state.cfg.waitLimit = 50; L.setCurrency('JPY'); assert.strictEqual(L.state.cfg.waitLimit, 5000); assert.strictEqual(L.wealth().miles[4][1], '5.000.000 ¥ Nettovermögen'); L.setCurrency('EUR'); assert.strictEqual(L.state.cfg.waitLimit, 50);
L.state.cfg.waitLimit = 70; L.setCurrency('PLN'); assert.strictEqual(L.state.cfg.waitLimit, 70); L.setCurrency('EUR'); L.state.cfg.waitLimit = LIMIT;
// typed with its sign, in every currency
L.CURRENCIES.forEach(function (c) { L.setCurrency(c[0]); ['de', 'en', 'pl', 'ar'].forEach(function (l) { L.setLang(l); assert.strictEqual(L.parseAmount(L.eur(1250)), 1250, c[0]); assert.strictEqual(L.parseAmount(c[0] + ' 1250'), 1250, c[0]); }); L.setLang('de'); });
// an own sign, and files from before 1.4.0 that only hold the sign
assert.strictEqual(money('OWN', 'Kč'), '-1.234.567,50 Kč'); L.loadState(L.stateJson()); assert.strictEqual(L.currency().code, 'OWN'); assert.strictEqual(L.parseAmount('20 Kč'), 20); assert.strictEqual(L.currencyChoices()[15][1], 'Eigene Kč');
assert.strictEqual(L.checkedSign(' kr '), 'kr'); ['', '1', 'k.', 'abcde', 'a b', '-'].forEach(function (x) { assert.strictEqual(L.checkedSign(x), ''); });
delete L.state.cfg.curCode; ['€', '$', '£', 'CHF'].forEach(function (x, i) { L.state.cfg.cur = x; L.loadState(L.stateJson()); assert.strictEqual(L.currency().code, ['EUR', 'USD', 'GBP', 'CHF'][i]); });
L.guessCurrency('pl'); assert.strictEqual(L.currency().code, 'CHF', 'amounts are there'); L.setCurrency('EUR');
// on a new phone it follows the language until one is chosen
var KEPT = L.stateJson(); L.loadState(''); L.guessCurrency('pl'); assert.strictEqual(L.eur(5), '5,00 zł'); assert.strictEqual(L.state.cfg.waitLimit, 200); L.guessCurrency('fr'); assert.strictEqual(L.currency().code, 'EUR'); assert.strictEqual(L.state.cfg.waitLimit, 50); L.setCurrency('GBP'); L.guessCurrency('pl'); assert.strictEqual(L.currency().code, 'GBP'); L.loadState(KEPT);
L.saveBooking(0, '1234,5', 'Kino', 'a;"b"', 20260105); var CSV = L.csvText(); assert.strictEqual(CSV.charAt(0), '\ufeff'); assert.strictEqual(CSV.split('\r\n')[1], '2026-01-05;Ausgabe;Kino;Alltag;1234,50;EUR;"a;""b"""'); assert.strictEqual(CSV.split('\r\n').length, 4);
L.setLang('ar'); assert.ok(!/[\u200e\u200f]/.test(L.csvText())); assert.ok(/,1234\.50,/.test(L.csvText())); L.setLang('de');
// introduction: only without data
L.loadState(''); assert.ok(L.tourDue()); L.tourSeen(); assert.ok(!L.tourDue()); L.loadState(L.stateJson()); assert.ok(!L.tourDue()); L.loadState(''); L.state.income = 1; assert.ok(!L.tourDue()); L.state.income = 0; L.saveBooking(0, '1', 'Kino', '', L.todayKey()); assert.ok(!L.tourDue());
for (var tp = 0; tp < L.TOUR_PAGES; tp++) { var tq = L.tour(tp); assert.ok(tq.title && tq.dots.split(' ').length === 5 && tq.dots.split(' ')[tp] === '●'); tq.steps.forEach(function (x) { assert.ok(x[0] && x[1] && x[2]); }); }
// setup: three numbers are enough for "free today"
var dayWas = L.window.KK_TODAY;
L.window.KK_TODAY = '2026-06-10'; L.loadState(''); assert.ok(L.setupDue()); assert.strictEqual(L.setupStep(), 1);
assert.strictEqual(L.setupNext(2), 6); assert.ok(L.saveNet('', 0)); assert.strictEqual(L.saveNet('2000', 0), ''); assert.strictEqual(L.setupNext(2), 3);
L.rememberStep(3); L.loadState(L.stateJson()); assert.ok(L.setupDue()); assert.strictEqual(L.setupStep(), 3);
assert.ok(L.saveCosts(['x', '', '', ''])); assert.ok(L.saveCosts(['2000', '', '', '']));
assert.strictEqual(L.saveCosts(['800', '120', '50', '30']), ''); assert.strictEqual(L.costsText(['800', '120', '50', '30']).indexOf('Zusammen 1.000'), 0);
assert.strictEqual(JSON.stringify(L.setupRows().map(function (r) { return r.pocket + r.value; })), '["Fixkosten50 %","Alltag22 %","Notgroschen10 %","Jahreskosten5 %","Reisen7 %","Investieren6 %"]');
assert.strictEqual(L.spentGuess(), '132'); assert.ok(L.spentText('132').indexOf('308') > 0 && L.spentText('132').indexOf('15') > 0); assert.strictEqual(L.setupNext(4), 5);
assert.strictEqual(L.saveSpent('132'), ''); assert.strictEqual(L.state.bookings[0].d, 20260607); assert.ok(Math.abs(L.calc().dayFree - 308 / 21) < 1e-9); assert.strictEqual(L.setupNext(4), 6);
L.setupDone(); assert.ok(!L.setupDue()); assert.ok(L.setupResult().free.indexOf('14,67') === 0);
// changed by hand: only other costs or another net replace the shares
L.state.shares.Alltag = 20; L.state.shares.Reisen = 9; L.saveCosts(['800', '120', '50', '30']); assert.strictEqual(L.state.shares.Reisen, 9); L.saveCosts(['', '', '', '']); assert.strictEqual(L.state.shares.Reisen, 9);
L.saveCosts(['810', '', '', '']); assert.notStrictEqual(L.state.shares.Reisen, 9);
// every percentage gives a plan of 100 % with something left for everyday life
for (var fp = 1; fp < 100; fp++) {
  L.saveCosts([String(fp * 20), '', '', '']); var sh = L.state.shares, su = 0; Object.keys(sh).forEach(function (k) { assert.ok(sh[k] >= 0, k + fp); su += sh[k]; });
  assert.ok(Math.abs(su - 100) < 1e-9 && sh.Fixkosten === fp && sh.Alltag > 0, fp + ' ' + JSON.stringify(sh));
}
// an own Pocket keeps its share; the first days of a month; a month that is over budget
L.saveCosts(['1000', '', '', '']); assert.strictEqual(L.savePocket('', 'Hund', '4', '0', 'Alltag'), ''); L.saveCosts(['1020', '', '', '']); assert.strictEqual(L.state.shares.Hund, 4); assert.strictEqual(L.state.shares.Alltag, 17);
L.loadState(''); L.saveNet('2000', 0); L.window.KK_TODAY = '2026-07-01'; assert.strictEqual(L.setupNext(4), 6); L.window.KK_TODAY = '2026-07-02'; assert.strictEqual(L.setupNext(4), 5);
assert.strictEqual(L.saveSpent('900'), ''); assert.strictEqual(L.state.bookings[0].d, 20260701); assert.ok(L.setupResult().free.indexOf('0,00') === 0);
L.window.KK_TODAY = dayWas; L.loadState('');
// line chart: starts full, ends at what is left, changes colour at the plan
L.setLang('de'); assert.ok(L.loadState(JSON.stringify(S)));
var bc = L.calc(), bl = L.burnLines(), dot = bl[bl.length - 1];
assert.ok(bl.every(function (x) { return x.length === 7 && x.slice(0, 4).every(function (v) { return v > -1e-9 && v < 1 + 1e-9; }); }));
assert.ok(Math.abs(dot[0] - 13 / 31) < 1e-9 && Math.abs(dot[1] - (bc.soll.Alltag - bc.aRest) / bc.soll.Alltag) < 1e-9 && dot[0] === dot[2]);
assert.strictEqual(dot[4], bc.aRest >= bc.soll.Alltag * (1 - 13 / 31) ? L.COLORS.green : L.COLORS.ringBad);
L.saveBooking(0, '5000', 'Kino', '', 20270113); dot = L.burnLines().pop(); assert.ok(dot[1] === 1 && dot[4] === L.COLORS.ringBad);
L.state.income = 0; L.state.incomes = []; assert.strictEqual(L.burnLines().length, 0);
// the way: the first open step is where it hurts, in the order of the plan
L.loadState(''); assert.strictEqual(L.wayStep(), 0); assert.ok(/Netto/.test(L.way(0).plan[0]));
L.saveNet('1000', 0); assert.strictEqual(L.wayStep(), 1); var WY = L.way(1); assert.strictEqual(WY.steps.length, 7); assert.ok(/^Hier drückt der Schuh/.test(WY.title) && WY.steps[1].chosen && WY.gain && WY.plan.length === 2);
L.saveBooking(0, '400', 'Kino', '', L.todayKey()); assert.strictEqual(L.wayStep(), 0); WY = L.way(0); assert.ok(/Alltag liegt/.test(WY.why) && /Kino/.test(WY.plan[0]) && WY.gain.indexOf(L.eur(180, 0)) > 0, WY.gain); L.deleteBooking(L.state.bookings[0].id);
L.state.assets[0].stand = 800; assert.strictEqual(L.wayStep(), 3); L.saveDebt(0, 'Karte', '600', '15', '30'); assert.strictEqual(L.wayStep(), 2); WY = L.way(2); assert.ok(/Karte kostet dich 15 % Zinsen/.test(WY.why) && /früher fertig/.test(WY.gain));
L.state.debts[0].rate = 5; assert.ok(/wächst/.test(L.way(2).plan[0])); L.state.debts[0].zins = 2; L.state.debts[0].rate = 30; assert.strictEqual(L.wayStep(), 3); L.state.assets[0].stand = 9000; assert.strictEqual(L.wayStep(), 4); assert.ok(/Karte/.test(L.way(4).plan[0]));
L.state.debts[0].rest = 0; assert.strictEqual(L.wayStep(), 5); L.saveDeposit(0, '60', 'ETF Welt', L.todayKey(), ''); assert.strictEqual(L.wayStep(), 6); for (var wi = 0; wi < 7; wi++) { WY = L.way(wi); assert.ok(WY.title && WY.why && WY.plan.length && !/undefined|NaN/.test(JSON.stringify(WY)), JSON.stringify(WY)); }
// time travel: a past day equals a state that only knows the things up to that day
var TS = JSON.parse(JSON.stringify(S)); TS.balance = { d: 20270112, amt: 700 }; TS.noSpend = { 20270106: 1, 20270112: 1 }; TS.weeks = { 20261228: { done: 1, at: 20270103, vorsatz: 'alt' }, 20270104: { done: 1, at: 20270111, vorsatz: 'neu' } };
TS.incomes.push({ id: 90, d: 20270112, art: 'Bonus', amt: 50 }); TS.bookings.push({ id: 91, d: 20270110, cat: 'Kino', amt: 7 }, { id: 92, d: 20261215, cat: 'Lebensmittel', amt: 60 }); TS.months = {};
[20261215, 20261231, 20270101, 20270104, 20270110, 20270111, 20270112].forEach(function (day) {
  var P = JSON.parse(JSON.stringify(TS)), then, now, before, keep = L.window.KK_TODAY, back;
  function known(x) { return x.d <= day; }
  P.bookings = P.bookings.filter(known); P.incomes = P.incomes.filter(known); P.deposits = P.deposits.filter(known); if (P.balance.d > day) { P.balance = null; }
  Object.keys(P.weeks).forEach(function (k) { if (P.weeks[k].at > day) { delete P.weeks[k]; } });
  assert.ok(L.loadState(JSON.stringify(P))); L.window.KK_TODAY = [Math.floor(day / 10000), Math.floor(day / 100) % 100, day % 100].join('-');
  then = JSON.stringify([L.overview().month, L.overview().ampel, L.overview().dayFree, L.overview().weekFree, L.overview().monthRest, L.overview().account, L.overview().progress, L.overview().dayCount, L.overview().vorsatz, L.burnLines(), L.weekView(0).days, L.weekView(0).info, L.weekView(0).week, L.dayRows(day)]);
  L.window.KK_TODAY = keep; assert.ok(L.loadState(JSON.stringify(TS))); before = JSON.stringify(L.state); back = L.state; L.hold(); L.calc(); now = L.overviewOf(day);
  assert.strictEqual(L.calc().day, 13); L.release(); assert.strictEqual(JSON.stringify([now.month, now.ampel, now.dayFree, now.weekFree, now.monthRest, now.account, now.progress, now.dayCount, now.vorsatz, now.lines, now.week.days, now.week.info, now.week.week, now.rows]), then, 'past day ' + day);
  assert.ok(now.past && !now.hint.length && now.hasBalance === (day >= 20270112)); assert.ok(L.state === back && JSON.stringify(L.state) === before, 'state untouched'); assert.strictEqual(L.window.KK_TODAY, keep);
});
assert.strictEqual(L.overviewOf(20261215).freeTitle, 'Frei am 15.12.2026'); assert.strictEqual(L.overviewOf(20270110).freeTitle, 'Frei am 10.01.'); assert.strictEqual(L.overviewOf(20270110).week.title, 'Letzte Woche'); [0, 20270113, 20270120].forEach(function (day) { var n = L.overviewOf(day); assert.ok(!n.past && n.dayTitle === 'Heute' && n.dayFree === L.overview().dayFree && n.freeTitle === 'Heute frei'); });
var TK = L.state; L.hold(); var TC = L.calc(); assert.throws(function () { L.asOf(20270105, function () { assert.strictEqual(L.todayKey(), 20270105); throw new Error('x'); }); }, /x/); assert.ok(L.state === TK && L.window.KK_TODAY === '2027-01-13' && L.calc() === TC); L.release();
L.window.KK_TODAY = ''; assert.throws(function () { L.asOf(20260105, function () { throw new Error('x'); }); }, /x/); assert.strictEqual(L.window.KK_TODAY, ''); L.window.KK_TODAY = '2027-01-13';
assert.strictEqual(L.weekStep(0, -1), 20270106); assert.strictEqual(L.weekStep(20270106, 1), 0); assert.strictEqual(L.weekStep(20270108, 1), 0); assert.strictEqual(L.weekStep(20261230, 1), 20270106);
// old balances are kept from now on, a closed month without income knows its planned net income
L.saveBalance('800'); assert.strictEqual(L.balanceOf(20270112).amt, 700); assert.strictEqual(L.balanceOf(20270111), null); assert.strictEqual(L.balanceOf(20270113).amt, 800); assert.ok(L.overviewOf(20270112).hasBalance);
L.state.incomes = []; L.closeMonth(202612, '100', ''); L.state.income = 5000; assert.strictEqual(L.asOf(20261215, function () { return L.calc().basis; }), 1000); assert.strictEqual(L.calc().basis, 5000); L.loadState('');
// columns and lines of the other pages
assert.ok(L.abos().lines.length === 0); assert.strictEqual(L.sunday().weeks.length, 8);
// backups: only the exact automatic names count and are removed, newest first, never without data
(function () {
  var names = ['kakeibo-nativ-2026-01-01.json', 'kakeibo-auto-2026-01-01.json', 'kakeibo-nativ-auto-2026-01-01.json.tmp', 'x-kakeibo-nativ-auto-2026-01-01.json'], i, f;
  for (i = 10; i > 0; i--) { names.push('kakeibo-nativ-auto-2026-02-' + (i < 10 ? '0' : '') + i + '.json'); }
  assert.strictEqual(L.oldBackups(names).join(), 'kakeibo-nativ-auto-2026-02-01.json,kakeibo-nativ-auto-2026-02-02.json'); assert.strictEqual(L.oldBackups(names.slice(0, 9)).length + L.oldBackups([]).length, 0);
  L.loadState(''); assert.ok(!L.backupDue([], [])); L.state.income = 100; assert.ok(L.backupDue(names, [])); assert.ok(!L.backupDue([], [L.autoName()]) && !L.backupDue([L.autoName()], []));
  f = L.backupFiles(['kakeibo-nativ-auto-2026-02-03.json', 'alt.json'], ['kakeibo-nativ-auto-2026-02-04.json', 'kakeibo-nativ-2026-02-03.json']);
  assert.strictEqual(f.map(function (x) { return x.area + x.day; }).join(), 'shared20260204,sdcard20260203,shared20260203,sdcard0'); assert.strictEqual(L.backupRows(f)[3].title, 'alt.json');
  assert.ok(/noch keine/.test(L.lastBackup([], names.slice(0, 2), true).value)); assert.ok(/Keine SD-Karte/.test(L.lastBackup([], names, false).detail)); assert.ok(/10\.02\.2026, Gerät/.test(L.lastBackup([], names, true).line), L.lastBackup([], names, true).line);
}());
assert.ok(L.abos().lines.length === 0);
// debits of the month: full dots until today, rings (a dot in the colour of the page on top) after it, away from the edges
L.loadState(JSON.stringify(S)); L.state.abos = []; [[20270101, 0], [20270101, 0], [20270113, 0], [20261231, 0], [20260114, 3], [20261214, 1], [20270201, 0]].forEach(function (x) { L.saveAbo(0, 'Test', '5', x[1], x[0], 0); });
var AL = L.abos(), dots = AL.lines.filter(function (x) { return x[0] === x[2] && x[1] === x[3]; }), full = dots.filter(function (x) { return x[4] === L.COLORS.green; }), holes = dots.filter(function (x) { return x[4] === L.COLORS.page; });
assert.strictEqual(full.length, 5); assert.strictEqual(holes.length, 2); assert.ok(holes.every(function (x) { return x[0] > full[2][0] && x[5] < full[0][5]; })); assert.ok(full[0][0] === full[1][0] && (full[0][1] - full[1][1]) * (AL.space * 12 - 20) >= full[0][5]);
assert.ok(AL.lines.every(function (x) { return x[0] > 0.03 && x[2] < 0.97 && x[1] <= 1 && x[1] >= 0; })); assert.strictEqual(AL.scale.join(), '1.,6.,11.,16.,21.,26.,31.');
for (var am = 0; am < 9; am++) { L.saveAbo(0, 'Test', '5', 0, 20270101, 0); } assert.ok(L.abos().lines.every(function (x) { return x[1] >= 0; })); L.window.KK_TODAY = '2027-02-13'; assert.strictEqual(L.abos().scale.length, 7); L.window.KK_TODAY = '2027-01-13'; L.loadState(''); assert.strictEqual(L.sunday().weeks.length, 8);
// amounts the way people type them
[['3999', 3999], ['-3999', -3999], ['-3.999,50', -3999.5], ['−3999', -3999], ['3.999,50', 3999.5], ['3,999.50', 3999.5], ['3.999', 3999], ['12,5', 12.5], ['12.50', 12.5], ['0,125', 0.13], [' 1 200 €', 1200], ['1.234.567', 1234567], ['5,', 5], ['.5', 0.5], ['0', 0]].forEach(function (x) { assert.strictEqual(L.amountOf(x[0]), x[1], x[0]); assert.strictEqual(L.parseAmount(x[0]), Math.max(0, x[1])); });
['', '-', 'x', '5x', '1.2.3', '--5', '1,2,3', '12.50.', null, undefined].forEach(function (x) { assert.ok(isNaN(L.amountOf(x)), String(x)); assert.strictEqual(L.parseAmount(x), 0); });
assert.strictEqual(L.numberOf('3.999'), 3999); assert.strictEqual(L.numberOf('-5'), -1); assert.strictEqual(L.numberOf(' '), 0); assert.strictEqual(L.decimalOf('3,125'), 3.13); assert.strictEqual(L.decimalOf('x'), -1);
// money taken out of a Pocket: one booking, counted on every page; the everyday money does not change
function worth(name) { return L.wealth().assets.filter(function (a) { return a.name === name; })[0]; }
L.loadState(''); L.saveNet('2000', 1); L.state.assets.push({ name: 'Jahreskosten', type: 'Tagesgeld/Pocket', stand: null }); var JK = L.state.assets.length - 1;
L.saveBooking(0, '4500', 'Jahreskosten', '', 20261105); L.saveBooking(0, '100', 'Jahreskosten', '', 20270102); L.saveBalance('1500'); var CB = L.calc(), NB = L.wealth().netto, YB = L.yearData(2027);
assert.strictEqual(L.saveAsset(JK, 'Jahreskosten', '-3.999'), ''); var TB = L.state.bookings[2]; assert.strictEqual(L.state.bookings.length, 3); assert.strictEqual(TB.amt, -3999); assert.strictEqual(TB.cat, 'Jahreskosten'); assert.strictEqual(TB.d, 20270113); assert.strictEqual(L.state.deposits.length, 0);
assert.strictEqual(L.wealth().netto, NB - 3999); assert.strictEqual(worth('Jahreskosten').wert, 601); assert.strictEqual(L.calc().ist.Jahreskosten, -3899); assert.strictEqual(L.pocketSum('Jahreskosten', 202701), -3899); assert.strictEqual(L.yearData(2027).pk.Jahreskosten, YB.pk.Jahreskosten); assert.ok(L.monthBookings(202701).rows[0].amount.indexOf('-3.999') === 0);
['dayFree', 'weekFree', 'aRest', 'verf', 'ampel', 'H5'].forEach(function (k) { assert.strictEqual(L.calc()[k], CB[k], 'the plan of the month stays: ' + k); }); assert.strictEqual(L.calc().st.Jahreskosten, 'ERLEDIGT');
var PJ = L.pocketDetail('Jahreskosten'); assert.ok(/^-3.899/.test(PJ.amounts) && PJ.ratio === 0 && PJ.percent === "0 %" && PJ.months.every(function (m) { return m.ratio >= 0 && m.ratio <= 1; }) && PJ.cats[0].ratio === 0, JSON.stringify(PJ));
assert.strictEqual(L.wealthDeposits(202701).rows[0].title, 'Jahreskosten'); assert.ok(/^2 Bewegungen/.test(L.wealthDeposits(202701).info)); assert.strictEqual(L.depositForm(TB.id).amount, '-3999,00'); assert.strictEqual(L.depositForm(TB.id).asset, 'Jahreskosten');
assert.strictEqual(L.saveBooking(TB.id, '-4000', 'Jahreskosten', '', 20270113), ''); assert.strictEqual(worth('Jahreskosten').wert, 600); assert.strictEqual(L.saveDeposit(TB.id, '-3999', 'Jahreskosten', 20270113, 'Auto'), ''); assert.strictEqual(L.state.bookings.length, 3); assert.strictEqual(TB.note, 'Auto'); assert.strictEqual(L.bookingList(202701, L.makeFilter('', '', 4, 2, 0)).rows.length, 3);
L.deleteBooking(TB.id); assert.strictEqual(L.wealth().netto, NB); assert.deepStrictEqual(JSON.parse(JSON.stringify(L.calc())), JSON.parse(JSON.stringify(CB)), 'as before');
assert.ok(/Minus/.test(L.saveBooking(0, '-5', 'Kino', '', 20270113))); assert.ok(/Minus/.test(L.saveBooking(0, '-5', 'Miete', '', 20270113)));
// with a typed value: it moves along, and a newer value replaces what was moved before
assert.strictEqual(L.saveAsset(JK, '', '5000'), ''); L.saveAsset(JK, '', '-3999'); assert.strictEqual(worth('Jahreskosten').wert, 1001); assert.strictEqual(L.assetForm(JK).stand, '1001'); L.stateJson(); assert.strictEqual(L.state.assets[JK].hist[202701], 1001);
assert.strictEqual(L.saveAsset(JK, '', '1001'), ''); assert.strictEqual(L.state.assets[JK].stand, 5000, 'the same value is no new one'); L.loadState(L.stateJson()); assert.strictEqual(worth('Jahreskosten').wert, 1001);
TB = L.state.bookings[2]; L.deleteBooking(TB.id); assert.strictEqual(worth('Jahreskosten').wert, 5000); L.saveBooking(0, '-10', 'Jahreskosten', '', 20270113); L.saveAsset(JK, '', '900'); assert.strictEqual(worth('Jahreskosten').wert, 900); L.deleteBooking(L.state.bookings[2].id); assert.strictEqual(worth('Jahreskosten').wert, 900, 'the new value knew it already');
L.saveBooking(0, '20', 'Jahreskosten', '', 20270110); assert.strictEqual(worth('Jahreskosten').wert, 900, 'a day before the value'); L.deleteBooking(L.state.bookings[2].id); assert.strictEqual(L.saveAsset(JK, '', ''), ''); assert.strictEqual(L.state.assets[JK].since, undefined); assert.strictEqual(worth('Jahreskosten').wert, 4600);
var OS = JSON.parse(L.stateJson()); OS.assets[JK].stand = 700; delete OS.assets[JK].since; L.loadState(JSON.stringify(OS)); assert.strictEqual(worth('Jahreskosten').wert, 700); L.saveAsset(JK, '', '-200'); assert.strictEqual(worth('Jahreskosten').wert, 500, 'value from an older version'); L.saveAsset(JK, '', ''); L.deleteBooking(L.state.bookings[2].id);
// closed month: nothing moves
L.closeMonth(202701, '1', ''); var SN = JSON.stringify(L.state.bookings); assert.ok(/abgeschlossen/.test(L.saveAsset(JK, '', '-5'))); assert.ok(/abgeschlossen/.test(L.saveDeposit(0, '-5', 'ETF Welt', 20270113, ''))); assert.strictEqual(JSON.stringify(L.state.bookings), SN); assert.strictEqual(L.state.deposits.length, 0); L.reopenMonth(202701);
// free assets: a deposit with a minus and no booking; a renamed category of the Pocket still gets the money
L.saveDeposit(0, '1000', 'ETF Welt', 20261210, ''); L.saveAsset(2, 'ETF Welt', '1100'); assert.strictEqual(L.saveDeposit(0, '-300', 'ETF Welt', 20270113, ''), ''); assert.strictEqual(L.state.bookings.length, 2); assert.strictEqual(L.state.deposits.length, 2); assert.strictEqual(worth('ETF Welt').wert, 800); assert.strictEqual(worth('ETF Welt').einz, 700); assert.strictEqual(L.calc().ist.Investieren, -300); assert.strictEqual(L.calc().H5, CB.H5); assert.ok(L.wealth().ist < 0);
var DN = L.depositYear(202701); assert.ok(DN[0].ratio > 0 && DN[0].ratio <= 1 && DN[0].color === L.COLORS.ringBad); assert.strictEqual(L.saveAsset(2, 'ETF Welt', '-100'), ''); assert.strictEqual(L.state.deposits.length, 3); assert.strictEqual(worth('ETF Welt').wert, 700); assert.ok(L.freedom().lines.length > 0); assert.ok(L.assetHistory(2).lines.every(function (x) { return x.slice(0, 4).every(function (v) { return v > -1e-9 && v < 1 + 1e-9; }); }));
L.saveCategory('Jahreskosten', 'Versicherungen', '', 0, true); L.saveAsset(JK, '', '-1'); assert.strictEqual(L.state.bookings[2].cat, 'Versicherungen'); L.deleteBooking(L.state.bookings[2].id);
// one gain, one loss, one small loss, one without a value
L.state.deposits = []; ['ETF Welt', 'ETF 2', 'Aktien', 'Krypto'].forEach(function (n) { L.saveDeposit(0, '1000', n, 20270113, ''); }); L.saveAsset(2, 'ETF Welt', '1500'); L.saveAsset(3, 'ETF 2', '800'); L.saveAsset(4, 'Aktien', '999');
var GR = L.wealthAssets().rows; assert.strictEqual(GR[2].gain, 1); assert.ok(Math.abs(GR[3].gain + 0.4) < 1e-9 && GR[3].color === L.COLORS.bad && GR[3].hint === ''); assert.strictEqual(GR[4].gain, -0.04); assert.ok(GR[5].gain === 0 && GR[5].hint && GR[5].gainText === '');
// a Pocket in the deposit form: a booking; "Altbestand" is no saving of the month
L.saveDeposit(0, '50', 'Notgroschen', 20270113, ''); assert.strictEqual(L.state.bookings[2].cat, 'Notgroschen'); assert.strictEqual(L.calc().ist.Notgroschen, 50); L.saveDeposit(0, '700', 'Notgroschen', 20270113, 'Altbestand'); assert.strictEqual(L.state.bookings.length, 3); assert.strictEqual(L.calc().ist.Notgroschen, 50); assert.strictEqual(worth('Notgroschen').wert, 750);
var MV = L.state.bookings[2].id; assert.strictEqual(L.saveDeposit(MV, '50', 'Krypto', 20270113, ''), ''); assert.strictEqual(L.state.bookings.length, 2); assert.strictEqual(L.findIn(L.state.deposits, MV).asset, 'Krypto'); L.saveDeposit(MV, '50', 'Reise-Pocket', 20270113, ''); assert.strictEqual(L.findBooking(MV).cat, 'Reisekasse'); assert.strictEqual(L.findIn(L.state.deposits, MV), null); L.deleteDeposit(MV); assert.strictEqual(L.findBooking(MV), null);
assert.ok(/Pocket Jahreskosten/.test(L.moveInfo('Jahreskosten', '-3999')) && /Minus/.test(L.moveInfo('ETF Welt', '5')) && !/Pocket/.test(L.moveInfo('ETF Welt', '-5')) && /dazu/.test(L.moveInfo('Notgroschen', '5')));
// every share moves between two Pockets: create, change, delete, the sum stays 100 and nothing else changes
function hundred(label) { assert.strictEqual(sum(L.state.shares), 100, label + ' net ' + JSON.stringify(L.state.shares)); assert.strictEqual(sum(L.state.extra), 100, label + ' extras'); L.POCKETS.forEach(function (p) { assert.ok(L.state.shares[p[0]] >= 0 && L.state.extra[p[0]] >= 0, label + ' ' + p[0]); }); }
L.loadState(''); L.saveNet('1000', 0); L.state.cfg.ngMonths = 1; var FZ = L.wealth().freiheit, FM = L.wealth().ngMonthly; assert.strictEqual(L.pocketSource(''), 'Alltag'); assert.strictEqual(L.pocketSource('Alltag'), 'Fixkosten'); assert.strictEqual(L.sourceNames('').join(), 'Alltag,Investieren,Reisen,Jahreskosten,Notgroschen,Fixkosten');
assert.strictEqual(L.savePocket('', 'Boot', '4', '10', 'Notgroschen'), ''); hundred('new'); assert.ok(L.state.shares.Notgroschen === 6 && L.state.extra.Notgroschen === 40 && L.state.shares.Alltag === 22); assert.strictEqual(L.pocketSource('Boot'), 'Notgroschen'); assert.strictEqual(L.calc().soll.Boot, 40); assert.strictEqual(L.calc().soll.Notgroschen, 60); assert.strictEqual(L.wealth().ngMonthly, FM); assert.strictEqual(L.wealth().freiheit, Math.round(FZ * 88 / 84));
assert.strictEqual(L.savePocket('Boot', 'Schiff', '7', '10', 'Fixkosten'), ''); hundred('changed'); assert.ok(L.state.shares.Fixkosten === 47 && L.state.shares.Notgroschen === 6); assert.strictEqual(Math.round(L.wealth().ngMonthly), FM - 30); assert.strictEqual(L.wealth().ngZiel, FM - 30);
assert.strictEqual(L.savePocket('', 'Garten', '2,5', '0', 'Schiff'), ''); hundred('from an own one'); assert.strictEqual(L.state.shares.Schiff, 4.5); assert.strictEqual(L.savePocket('Schiff', 'Kanu', '4,5', '10', 'Fixkosten'), ''); assert.strictEqual(L.pocketSource('Garten'), 'Kanu'); hundred('renamed source');
assert.ok(/Kanu hat nur 4,5 %/.test(L.savePocket('Garten', 'Garten', '8', '0', 'Kanu'))); assert.ok(/Fixkosten hat nur 0 %/.test(L.savePocket('Garten', 'Garten', '1', '5', 'Fixkosten'))); hundred('refused'); assert.strictEqual(L.state.shares.Garten, 2.5);
assert.strictEqual(L.savePocket('Garten', 'Garten', '1', '0', 'Reisen'), ''); assert.strictEqual(L.state.shares.Reisen, 8.5); hundred('lowered'); assert.strictEqual(L.savePocket('Alltag', '', '30', '20', 'Fixkosten'), ''); assert.ok(L.state.shares.Alltag === 30 && L.state.shares.Fixkosten === 39); hundred('Alltag itself');
L.closeMonth(202612, '100', ''); var CM = JSON.stringify(L.monthView(202612)); assert.strictEqual(L.deletePocket('Kanu', 'Investieren'), ''); assert.ok(L.state.shares.Investieren === 10.5 && L.state.extra.Investieren === 40); hundred('deleted'); assert.strictEqual(L.pocketSource('Garten'), 'Reisen'); assert.strictEqual(L.deletePocket('Garten'), ''); assert.strictEqual(L.state.shares.Reisen, 9.5); hundred('deleted, remembered source'); assert.strictEqual(JSON.stringify(L.monthView(202612)), CM, 'closed month');
// a template: the own Pocket still takes its share from its source, what is missing there comes from Alltag
L.saveNet('1000', 1); L.savePocket('', 'Boot', '4', '0', 'Reisen'); assert.strictEqual(L.saveNet('1000', 1), ''); assert.ok(L.state.shares.Reisen === 3 && L.state.shares.Alltag === 22); hundred('template 1'); assert.strictEqual(L.saveNet('1000', 2), ''); assert.ok(L.state.shares.Reisen === 0 && L.state.shares.Boot === 4 && L.state.shares.Alltag === 26, JSON.stringify(L.state.shares)); hundred('template 2'); assert.ok(/Boot 4 %/.test(L.planText(1)) && /Reisen 3 %/.test(L.planText(1)));
// ---- the whole app: after every operation all pages show the same numbers ----
// what every page shows, for one state
function allPages() {
  var ym = L.thisMonth(), y = L.thisYear(), out = {};
  function pages(list) { list.forEach(function (n) { out[n] = L[n](); }); }
  pages(['overview', 'pockets', 'sunday', 'stepReceipts', 'stepIncome', 'stepBalance', 'stepWeek', 'stepQuestions', 'abos', 'wishes', 'goals', 'wealthFacts', 'wealthAssets', 'wealthPlan', 'freedom', 'waySteps', 'burnLines', 'fundForm', 'planForm', 'csvText', 'netText', 'ratings']); out.joy = [L.yearJoy(y), L.yearJoy(y - 1)];
  out.week = [L.weekView(0), L.weekView(1)]; out.lists = [L.monthBookings(ym), L.bookingList(ym, L.makeFilter('', '', 0, 1, 2)), L.bookingList(ym, L.makeFilter('', '', 0, 2, 0))]; out.year = [L.yearPage(y), L.yearPage(y - 1)];
  out.detail = L.POCKETS.map(function (p) { return L.pocketDetail(p[0]); }); out.way = [0, 1, 2, 3, 4, 5, 6].map(L.way); out.deposits = [L.wealthDeposits(ym), L.wealthDeposits(L.addMonths(ym, -1)), L.depositYear(ym)]; out.months = [L.monthView(ym), L.monthView(L.addMonths(ym, -1))];
  out.assets = L.state.assets.map(function (a, i) { return [L.assetHistory(i), L.assetForm(i)]; }); out.days = L.dayRows(L.todayKey()); out.plans = [0, 1, 2, 3].map(L.planText);
  return out;
}
// nothing broken in any text or number, and no line or bar outside its chart
function clean(x, path) {
  if (typeof x === 'number') { assert.ok(isFinite(x), path + ' = ' + x); return; }
  if (typeof x === 'string') { assert.ok(!/NaN|undefined|null|Infinity|\{\d\}|\[object/.test(x), path + ' = ' + x); return; }
  assert.ok(x !== undefined && typeof x !== 'function', path);
  if (x && typeof x === 'object') { Object.keys(x).forEach(function (k) { if (k === 'lines') { x[k].forEach(function (l) { assert.ok(l.slice(0, 4).every(function (v) { return v > -1e-9 && v < 1 + 1e-9; }), path + ' line ' + l); }); } if (k === 'mark' || k === 'more') { assert.ok(x[k] >= 0 && x[k] <= 1 + 1e-9, path + '.' + k + ' ' + x[k]); } clean(x[k], path + '.' + k); }); }
}
function near(a, b, label) { assert.ok(Math.abs(a - b) < 0.006, label + ': ' + a + ' and ' + b); }
function total(list, test) { return list.reduce(function (n, x) { return n + (test(x) ? x.amt : 0); }, 0); }
function check(label) {
  var ym = L.thisMonth(), y = L.thisYear(), c = L.calc(), w = L.wealth(), yd = L.yearData(y), ms = L.monthStats(ym), pages, json, spent = 0, put = 0, one, days;
  function month(b) { return L.ymOf(b.d) === ym; }
  function year(b) { return Math.floor(b.d / 10000) === y; }
  // a bill paid out of a Pocket: the year counted the money when it was put aside
  function paid(b) { return b.amt < 0 && L.groupOf(b.cat) === 2 && L.catInfo(b.cat)[1] !== 'Notgroschen'; }
  hundred(label);
  L.POCKETS.forEach(function (p) {
    var n = p[0]; spent += c.ist[n]; near(L.pocketSum(n, ym), c.ist[n], label + ' month of ' + n); near(ms.ist[n], c.ist[n], label + ' routine ' + n); assert.strictEqual(L.pocketDetail(n).spent, L.eur(c.ist[n]), label);
    put = 0; for (one = 1; one <= 12; one++) { put += L.pocketSum(n, y * 100 + one); } near(put - total(L.state.bookings, function (b) { return paid(b) && year(b) && L.catInfo(b.cat)[1] === n; }), yd.pk[n], label + ' year of ' + n);
  });
  near(spent, total(L.state.bookings, month) + L.invMonth(ym), label + ' all Pockets and all bookings'); assert.strictEqual(L.monthBookings(ym).sum, L.eur(total(L.state.bookings, month)), label + ' list of bookings'); assert.strictEqual(L.monthBookings(ym).rows.length, L.state.bookings.filter(month).length);
  near(yd.tot.spend + yd.tot.saved, total(L.state.bookings, function (b) { return year(b) && !paid(b); }) + total(L.state.deposits, function (d) { return year(d) && L.isInvest(d); }), label + ' year'); near(yd.tot.inc, total(L.state.incomes, year), label + ' income of the year'); near(c.salary + c.extras, total(L.state.incomes, month), label + ' income');
  days = L.weekView(0).days; near(days.reduce(function (n, d) { return n + (c.perDay[d.key] || 0); }, 0), total(L.state.bookings, function (b) { return b.d >= days[0].key && b.d <= days[6].key && L.groupOf(b.cat) === 0; }), label + ' week');
  assert.strictEqual(L.overview().dayFree, L.eur(c.dayFree)); assert.strictEqual(L.overview().monthRest, L.eur(c.soll.Alltag - c.ist.Alltag, 0)); near(w.verm, w.assets.reduce(function (n, a) { return n + a.wert; }, 0), label + ' assets'); near(w.netto, w.verm - L.state.debts.reduce(function (n, d) { return n + d.rest; }, 0), label + ' net worth'); near(w.ngMonthly, L.state.income * (L.state.shares.Fixkosten + L.state.shares.Jahreskosten + L.state.shares.Alltag) / 100, label + ' month of the emergency fund');
  w.assets.forEach(function (a) { if (a.stand === null) { near(a.wert, a.einz, label + ' ' + a.name); } });
  assert.strictEqual(L.abos().facts[0].value, L.eur(c.abosMonth)); assert.strictEqual(new Set(['bookings', 'incomes', 'abos', 'deposits', 'wishes', 'trips', 'debts'].reduce(function (n, k) { return n.concat(L.state[k].map(function (x) { return x.id; })); }, [])).size, ['bookings', 'incomes', 'abos', 'deposits', 'wishes', 'trips', 'debts'].reduce(function (n, k) { return n + L.state[k].length; }, 0), label + ' ids');
  L.state.bookings.concat(L.state.deposits).forEach(function (b) { assert.ok(b.amt && L.kdate(b.d).getTime() && b.id < L.state.nextId, label + JSON.stringify(b)); }); L.state.bookings.forEach(function (b) { assert.ok(L.catInfo(b.cat), label + ' ' + b.cat); });
  // held numbers are the same, and saving and loading changes nothing
  pages = JSON.stringify(allPages()); clean(JSON.parse(pages), label); clean(L.calc(), label + ' calc'); L.hold(); assert.strictEqual(JSON.stringify(allPages()), pages, label + ' held'); L.release();
  json = L.stateJson(); assert.ok(L.importState(json), label); assert.strictEqual(L.stateJson(), json, label + ' saved again'); assert.strictEqual(JSON.stringify(allPages()), pages, label + ' loaded');
}
function done(result, label) { assert.strictEqual(result, '', label); check(label); }
function last(list) { return list[list.length - 1]; }
// a household with everything in it, January 2027
L.window.KK_TODAY = '2027-01-13'; L.loadState(''); check('empty'); done(L.saveNet('2000', 1), 'net');
L.state.assets.push({ name: 'Jahreskosten', type: 'Tagesgeld/Pocket', stand: null });
[202608, 202609, 202610, 202611, 202612].forEach(function (m, i) { var d = m * 100; L.saveIncome(0, '2000', 'Gehalt', '', d + 1); [['700', 'Miete', 2], ['240,55', 'Lebensmittel', 6], ['60', 'Restaurant', 20], ['200', 'Notgroschen', 3], ['100', 'Jahreskosten', 3], ['80', 'Reisekasse', 4]].forEach(function (b) { L.saveBooking(0, b[0], b[1], '', d + b[2]); }); L.saveDeposit(0, String(100 + i), 'ETF Welt', d + 5, 'Sparplan'); }); check('five months');
L.closeMonth(202612, '300', 'gut'); var DEC = JSON.stringify(L.monthView(202612)); check('December closed');
done(L.saveBooking(0, '700', 'Miete', '', 20270102), 'rent'); done(L.saveBooking(0, '34,20', 'Lebensmittel', 'Markt', 20270112), 'booking'); var GB = last(L.state.bookings).id; done(L.saveBooking(GB, '44,20', 'Restaurant', 'Pizza', 20270113), 'booking changed'); done(L.saveBooking(GB, '44,20', 'Handy', '', 20270113), 'booking to another Pocket'); done(L.deleteBooking(GB), 'booking deleted'); done(L.saveBooking(0, '900', 'Kino', '', 20270113), 'far too much'); done(L.deleteBooking(last(L.state.bookings).id), 'too much deleted');
L.saveBooking(0, '18', 'Lieferdienst', '', 20270107); L.rate(last(L.state.bookings).id, 'Nein'); check('rated'); assert.strictEqual(L.joyStats(20270101, 20270131).score, 0); L.saveBooking(last(L.state.bookings).id, '18', 'Restaurant', '', 20270107); assert.strictEqual(last(L.state.bookings).joy, 0, 'survives a change'); done(L.saveIncome(0, '2100', 'Gehalt', '', 20270101), 'salary'); done(L.saveIncome(0, '150', 'Bonus', '', 20270110), 'extras'); var GI = last(L.state.incomes).id; done(L.saveIncome(GI, '1.150,50', 'Verkauf', '', 20270111), 'extras changed'); done(L.deleteIncome(GI), 'extras deleted'); done(L.saveIncome(0, '150', 'Bonus', '', 20270110), 'extras again'); done(L.saveBalance('1.400,50'), 'balance');
done(L.saveAbo(0, 'Musik', '9,99', 0, 20261220, 0), 'subscription'); done(L.saveAbo(last(L.state.abos).id, 'Musik', '30', 1, 20261115, 20270120), 'subscription changed'); done(L.saveAbo(0, 'Verein', '120', 3, 20260301, 0), 'yearly'); done(L.deleteAbo(L.state.abos[0].id), 'subscription deleted');
done(L.savePocket('', 'Werkstatt', '4', '0', 'Reisen'), 'new Pocket'); done(L.saveBooking(0, '55', 'Werkstatt', '', 20270113), 'into the new Pocket'); done(L.saveBooking(0, '-20', 'Werkstatt', '', 20270113), 'out of the new Pocket'); done(L.savePocket('Werkstatt', 'Garage', '6', '5', 'Alltag'), 'Pocket renamed'); assert.ok(/2 Buchungen/.test(L.deletePocket('Garage'))); done(L.savePocket('Garage', 'Garage', '0', '0', 'Alltag'), 'Pocket without a share'); done(L.savePocket('', 'Kamera', '2', '0', 'Garage') ? '' : 'no error', 'source is empty'); done(L.savePocket('', 'Kamera', '2', '0', 'Notgroschen'), 'second Pocket'); done(L.deletePocket('Kamera', 'Fixkosten'), 'Pocket deleted');
done(L.saveCategory('Lebensmittel', 'Essen', 'Alltag', 0, true), 'category renamed'); done(L.saveCategory('', 'Haustier', 'Alltag', 0, true), 'new category'); done(L.saveBooking(0, '25', 'Haustier', '', 20270108), 'pet'); done(L.saveCategory('Haustier', 'Hund', 'Reisen', 0, true), 'category in another Pocket'); assert.strictEqual(L.catInfo('Hund')[1], 'Reisen'); done(L.saveCategory('Hund', 'Hund', 'Alltag', 1, false), 'category hidden');
done(L.saveDeposit(0, '110', 'ETF Welt', 20270105, ''), 'deposit'); done(L.saveAsset(2, 'Welt ETF', '700'), 'value of an asset'); done(L.saveDeposit(0, '-250', 'Welt ETF', 20270113, ''), 'withdrawal'); assert.strictEqual(worth('Welt ETF').wert, 450); done(L.saveDeposit(last(L.state.deposits).id, '-50', 'Aktien', 20270113, ''), 'withdrawal elsewhere'); done(L.deleteDeposit(last(L.state.deposits).id), 'withdrawal deleted'); assert.strictEqual(worth('Welt ETF').wert, 700); done(L.saveAsset(8, '', '-3.999'), 'out of a Pocket'); done(L.deleteBooking(last(L.state.bookings).id), 'back into the Pocket'); done(L.saveAsset(0, '', '900'), 'value of the emergency fund'); done(L.saveAsset(0, '', '-1200'), 'more than there is'); assert.ok(/0 Monate/.test(L.goals().reach)); done(L.deleteBooking(last(L.state.bookings).id), 'emergency fund back');
done(L.saveDebt(0, 'Bank', '900', '4,5', '60'), 'debt'); done(L.saveDebt(last(L.state.debts).id, 'Bank', '400', '4,5', '60'), 'debt payment'); done(L.saveDebt(0, 'Karte', '1.500', '14', '10'), 'dear debt'); done(L.deleteDebt(last(L.state.debts).id), 'debt deleted'); done(L.saveDebt(L.state.debts[0].id, 'Bank', '0', '4,5', '60'), 'debt paid');
done(L.saveTrip(0, 'Wien', '800', '100', 20270701, 20270101), 'trip'); done(L.saveTrip(last(L.state.trips).id, 'Wien', '800', '1.000', 20270701, 20270101), 'more than the trip costs'); done(L.saveTrip(0, 'Rom', '500', '', 20260101, 20250101), 'trip in the past'); done(L.deleteTrip(last(L.state.trips).id), 'trip deleted');
done(L.saveWish(0, 'Lampe', '80', 20270101, 0), 'wish'); done(L.saveBooking(0, '80', 'Elektronik', 'Lampe', 20270113), 'wish booked'); L.wishBought(last(L.state.wishes).id); check('wish bought'); done(L.saveWish(0, 'Uhr', '200', 20270101, 3), 'wish struck'); done(L.deleteWish(last(L.state.wishes).id), 'wish deleted');
done(L.saveFund('', '2', ''), 'fund in net incomes'); done(L.saveFund('', '', '5000'), 'fund as an amount'); done(L.saveFund('3', '', ''), 'fund in months'); done(L.savePlan('6', '3,5', ''), 'plan'); done(L.savePlan('5', '4', '20.000'), 'own yearly spending'); done(L.savePlan('5', '4', ''), 'plan again'); L.finishRoutine('350', 'weniger', 'x.json'); check('routine'); L.fillNoSpend(); check('days without spending');
[0, 1, 2, 3].forEach(function (i) { done(L.saveNet('2000', i), 'template ' + i); }); assert.strictEqual(JSON.stringify(L.monthView(202612)), DEC, 'a closed month never changes');
L.reopenMonth(202612); check('December open again'); done(L.saveBooking(0, '10', 'Kino', '', 20261230), 'late booking'); L.closeMonth(202612, '', ''); check('December closed again'); L.closeMonth(202701, '', ''); check('this month closed'); L.reopenMonth(202701);
L.CURRENCIES.forEach(function (c) { L.setCurrency(c[0]); check(c[0]); }); L.setCurrency('EUR'); L.LANGUAGES.forEach(function (lang) { L.setLang(lang); clean(JSON.parse(JSON.stringify(allPages())), lang); }); L.setLang('de');
['2027-02-28', '2028-02-29', '2027-12-31', '2027-01-01', '2027-01-31'].forEach(function (d) { L.window.KK_TODAY = d; check(d); }); L.window.KK_TODAY = '2027-01-13'; L.state.incomes = []; L.state.income = 0; check('no income');
// the number below the amount is the one on the overview after saving, for every day and every Pocket
L.loadState(''); L.saveNet('2000', 1); L.saveBalance('900'); L.saveBooking(0, '30', 'Kino', '', 20270112); var PV = L.state.bookings[0].id;
[['12', 'Kino', 20270113], ['12', 'Kino', 20270110], ['12', 'Kino', 20261230], ['700', 'Miete', 20270113], ['50', 'Notgroschen', 20270113], ['-50', 'Notgroschen', 20270113], ['300', 'Reisekasse', 20270102]].forEach(function (x) {
  [0, PV].forEach(function (id) { var keep = L.stateJson(), text = L.afterText(id, x[0], x[1], x[2]); assert.strictEqual(L.stateJson(), keep); assert.strictEqual(L.saveBooking(id, x[0], x[1], '', x[2]), ''); assert.strictEqual(L.overview().dayFree, text, x.join()); L.loadState(keep); });
});
// was it worth it: weighted by money, only everyday spending that was rated; Wednesday 13.01.2027, the week is 04.01. to 10.01.
L.loadState(''); assert.strictEqual(L.joyStats(0, 99999999).score, -1); assert.strictEqual(L.yearJoy(2027).rows.length, 0); assert.strictEqual(L.ratings().length, 0); assert.ok(/^5 Schritte/.test(L.sunday().detail));
L.saveNet('2000', 1); [['12', 'Kino', 5], ['24', 'Lieferdienst', 6], ['15', 'Hobby', 7], ['700', 'Miete', 5], ['300', 'Notgroschen', 5], ['8', 'Drogerie', 8], ['40', 'Lebensmittel', 9], ['9', 'Kino', 10], ['99', 'Kleidung', 11], ['99', 'Kleidung', 3]].forEach(function (b) { L.saveBooking(0, b[0], b[1], '', 20270100 + b[2]); });
var RT = L.ratings(); assert.strictEqual(RT.map(function (r) { return r.title; }).join(), 'Lebensmittel,Lieferdienst,Hobby,Kino,Kino'); assert.ok(RT.every(function (r) { return r.answer === ''; })); assert.ok(/^6 Schritte/.test(L.sunday().detail));
L.rate(RT[3].key, 'Ja'); L.rate(RT[1].key, 'Nein'); L.rate(RT[2].key, 'Ja'); var JS = L.joyStats(20270101, 20270131); assert.strictEqual(JS.score, 53); assert.strictEqual(JS.count, 3); assert.strictEqual(JS.cats[0].cat, 'Lieferdienst'); assert.strictEqual(JS.joyless.cat, 'Lieferdienst');
assert.strictEqual(L.ratings()[1].answer, 'Nein'); assert.ok(/^Lieferdienst hat 24 €/.test(L.yearJoy(2027).tip)); assert.strictEqual(L.yearJoy(2027).rows[0].color, L.COLORS.bad); assert.strictEqual(L.yearJoy(2026).rows.length, 0); assert.ok(/^Lieferdienst/.test(L.way(0).plan[1]));
L.rate(RT[2].key, 'Geht so'); assert.strictEqual(L.joyStats(20270101, 20270131).score, Math.round((1200 + 750) / 51)); L.rate(RT[2].key, 'Geht so'); assert.strictEqual(L.joyStats(20270101, 20270131).count, 2); assert.ok(!('joy' in L.findBooking(RT[2].key)));
L.importState(L.stateJson()); assert.strictEqual(L.findBooking(RT[1].key).joy, 0); L.saveBooking(RT[1].key, '30', 'Lieferdienst', 'x', 20270106); assert.strictEqual(L.joyStats(20270101, 20270131).sum, 42); L.saveBooking(RT[1].key, '30', 'Handy', 'x', 20270106); assert.strictEqual(L.joyStats(20270101, 20270131).score, 100, 'not in Alltag'); assert.ok(/Weiter so/.test(L.yearJoy(2027).tip)); L.deleteBooking(RT[3].key); assert.strictEqual(L.joyStats(20270101, 20270131).count, 0);
L.saveBooking(0, '50', 'Hobby', '', 20261220); L.rate(last(L.state.bookings).id, 'Nein'); L.rate(RT[0].key, 'Ja'); assert.strictEqual(L.yearJoy(2027).facts[1].detail, '+100 gegenüber letztem Monat'); L.rate(RT[0].key, 'Nein'); assert.strictEqual(L.yearJoy(2027).facts[1].detail, 'wie letzten Monat'); L.state.bookings[0].joy = 'x'; L.stateJson(); assert.strictEqual(L.joyStats(20270101, 20270131).count, 1, 'a broken value is no rating');
// more taken out than put in: no bar grows out of the charts of the year
L.loadState(''); L.saveNet('1000', 1); L.saveBooking(0, '300', 'Kino', '', 20270105); L.saveBooking(0, '-900', 'Notgroschen', '', 20270106); L.saveBooking(0, '-50', 'Jahreskosten', '', 20270206);
[20270113, 20270213].forEach(function () { var y = L.yearPage(2027); y.months.forEach(function (m) { assert.ok(m.ratio >= 0 && m.more >= 0 && m.ratio + m.more <= 1 + 1e-9 && m.mark <= 1, JSON.stringify(m)); }); y.categories.forEach(function (c) { assert.ok(c.ratio >= 0 && c.ratio <= 1 && c.detail.indexOf('-') < 0, JSON.stringify(c)); }); L.deleteBooking(1); });
// the value of an asset: a positive number is the new value and no booking, a value below 0 is not taken out twice
L.loadState(''); assert.ok(/^Mit Minus/.test(L.standInfo(0, '500')) && /Pocket Notgroschen/.test(L.standInfo(0, '-5'))); L.saveAsset(2, 'ETF Welt', '100'); L.saveAsset(2, 'ETF Welt', '-150'); assert.strictEqual(L.assetForm(2).stand, '-50'); assert.ok(/^Mit Minus/.test(L.standInfo(2, '-50')));
assert.strictEqual(L.saveAsset(2, 'ETF neu', '-50'), ''); assert.strictEqual(L.assetForm(2).stand, '-50'); assert.strictEqual(L.state.assets[2].name, 'ETF neu'); assert.strictEqual(L.state.deposits.length, 1); L.saveAsset(2, 'ETF neu', '-10'); assert.strictEqual(L.assetForm(2).stand, '-60');
assert.strictEqual(L.lastBackup([], [], true).line, 'Letzte Sicherung: noch keine');
// data of version 0.20.0: deposits and bookings of the same Pocket, "Altbestand" and typed values count once, exactly as before
var V20 = { income: 1000, shares: S.shares, extra: S.extra, nextId: 20, incomes: [], abos: [], weeks: {}, months: {}, noSpend: {}, chips: [], customCats: [], bookings: [{ id: 1, d: 20261105, cat: 'Notgroschen', amt: 100 }, { id: 2, d: 20270110, cat: 'Reisekasse', amt: 40 }],
  deposits: [{ id: 3, d: 20261106, asset: 'Notgroschen', amt: 200, note: '' }, { id: 4, d: 20261107, asset: 'Notgroschen', amt: 700, note: 'Altbestand' }, { id: 5, d: 20270102, asset: 'ETF', amt: 30, note: '' }], assets: [{ name: 'Notgroschen', type: 'Tagesgeld/Pocket', stand: null }, { name: 'Reise-Pocket', type: 'Tagesgeld/Pocket', stand: 55 }, { name: 'ETF', type: 'ETF', stand: 33 }] };
L.loadState(JSON.stringify(V20)); assert.deepStrictEqual(Array.from(L.wealth().assets.map(function (a) { return a.wert + '/' + a.einz; })), ['1000/1000', '55/40', '33/30']); assert.strictEqual(L.wealth().netto, 1088); assert.strictEqual(L.calc().ist.Notgroschen, 0); L.loadState(L.stateJson()); assert.strictEqual(L.wealth().netto, 1088);
assert.strictEqual(L.saveDeposit(3, '250', 'Notgroschen', 20261106, ''), ''); assert.strictEqual(L.wealth().netto, 1138); assert.strictEqual(L.state.bookings.length, 2, 'an old deposit stays a deposit'); L.saveDeposit(0, '10', 'Reise-Pocket', 20270113, ''); assert.strictEqual(L.wealth().netto, 1148);
Object.keys(V20).forEach(function (k) { assert.ok(L.state[k] !== undefined, k); }); ['{"bookings":[],"shares":{}}', '{"bookings":[],"shares":{"Alltag":100},"assets":[{"name":"X","type":"ETF"}]}'].forEach(function (t) { assert.ok(L.loadState(t)); clean(JSON.parse(JSON.stringify([L.overview(), L.wealthAssets(), L.goals(), L.wishes()])), 'almost empty file'); });
console.log('logic.js: alle Tests OK');
