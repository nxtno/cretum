// Checks assets/logic.js with made-up data. Reference:  the ORIGINAL calc() running inside the HTML app's own script text.
var fs = require('fs'), vm = require('vm');
var html = fs.readFileSync(process.argv[2], 'utf8');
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
var L = {}; vm.createContext(L); vm.runInContext(fs.readFileSync(process.argv[3], 'utf8').replace('.pragma library', ''), L);
var assert = require('assert');
L.window.KK_TODAY = '2027-01-13';
function same(label) {   // every value of calc() must match the HTML app for the same state
  var a = JSON.parse(JSON.stringify(ctx.window.go(JSON.parse(L.stateJson())))), b = JSON.parse(JSON.stringify(L.calc()));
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
L.finishRoutine('250', ' weniger Lieferdienst ', 'x.json');
assert.deepStrictEqual(JSON.parse(JSON.stringify(L.state.weeks[20270104])), { done: 1, at: 20270113, vorsatz: 'weniger Lieferdienst' });
assert.strictEqual(L.sunday().done, true); assert.strictEqual(L.state.months[202701].goal, 250); assert.strictEqual(L.serie(), 1);
assert.strictEqual(L.overview().vorsatz, 'weniger Lieferdienst');
L.window.KK_TODAY = '2027-01-17'; assert.strictEqual(L.overview().hint[0].title, 'Sonntags-Routine offen'); assert.strictEqual(L.overview().vorsatz, 'weniger Lieferdienst'); L.window.KK_TODAY = '2027-01-13';
var W = L.state.wishes; L.state.wishes = [{ name: 'Lampe', price: 80, d: 20261201, status: '' }]; assert.ok(/^Warteliste/.test(L.overview().hint[0].title)); assert.strictEqual(L.overview().vorsatz, 'weniger Lieferdienst'); L.state.wishes = W;
// date panel: January 2027 starts on a Friday, today is the 13th
var G = L.monthGrid(202701); assert.strictEqual(G.days.length, 42); assert.strictEqual(G.days[3].key, 0); assert.strictEqual(G.days[4].key, 20270101); assert.ok(G.days[16].today && G.days[16].open && !G.days[17].open);
assert.strictEqual(G.days[34].key, 20270131); assert.strictEqual(G.days[35].key, 0); assert.strictEqual(G.later, false); assert.strictEqual(L.monthGrid(202612).later, true);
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
var HA = ctx.window.go(JSON.parse(L.stateJson())), HC = L.calc(); ['dayFree', 'verf', 'sparquote', 'aRest', 'ampel'].forEach(function (k) { assert.strictEqual(HA[k], HC[k], 'HTML app with an own Pocket: ' + k); }); L.deleteBooking(L.state.bookings[nb].id); assert.strictEqual(L.deletePocket('Auto'), ''); assert.strictEqual(JSON.stringify([L.state.shares, L.state.extra, L.state.customCats]), S0); same('Pocket deleted');
assert.ok(L.deletePocket('Reisen')); assert.strictEqual(L.savePocket('Reisen', 'x', '8', '0'), ''); assert.strictEqual(L.state.shares.Reisen, 8); assert.strictEqual(sum(L.state.shares), S1); L.state.shares = JSON.parse(S0)[0]; L.state.extra = JSON.parse(S0)[1];
// the sum is always 100 %
assert.strictEqual(S1, 100); var SL = L.transfer('Reisen', '10', '0', 'Alltag')[0]; assert.strictEqual([SL.from, SL.fromAfter, SL.to, SL.toAfter, SL.way, SL.error].join(), '22 %,19 %,7 %,10 %,1,'); SL = L.transfer('Reisen', '30', '0', 'Alltag'); assert.ok(/Alltag hat nur 22 %/.test(SL[0].error)); assert.strictEqual(SL[1].error, ''); assert.ok(L.transfer('Reisen', '7', '99', 'Alltag')[1].error); assert.ok(L.transfer('Reisen', 'x', '', 'Alltag')[0].error); assert.ok(L.savePocket('Reisen', '', '30', '0')); assert.strictEqual(L.savePocket('Reisen', '', '29', '0'), ''); assert.strictEqual(L.state.shares.Alltag, 0);
var KS = L.stateJson(), B98 = JSON.parse(KS); B98.shares = { Fixkosten: 50, Notgroschen: 10, Jahreskosten: 5, Reisen: 7, Investieren: 6, Alltag: 20 }; L.loadState(JSON.stringify(B98)); assert.strictEqual(L.state.shares.Alltag, 22); B98.shares.Fixkosten = 90; L.loadState(JSON.stringify(B98)); assert.strictEqual(L.state.shares.Alltag, 20); assert.ok(L.savePocket('Reisen', '', '7', '0')); assert.strictEqual(L.savePocket('Fixkosten', '', '50', '0'), ''); assert.strictEqual(sum(L.state.shares), 100);
L.loadState(KS); L.state.shares = JSON.parse(S0)[0]; L.state.extra = JSON.parse(S0)[1];
// wish list: 5 days to wait, today is 13.01.2027
var WS = L.state.wishes, WC = [L.state.cfg.waitDays, L.state.cfg.waitLimit]; L.state.wishes = [];
assert.ok(L.saveWish(0, '', '80', 20270113, 0)); assert.ok(L.saveWish(0, 'Lampe', 'x', 20270113, 0)); assert.strictEqual(L.state.wishes.length, 0);
L.saveWish(0, 'Neu', '80', 20270109, 0); L.saveWish(0, 'Alt', '120,50', 20270108, 0); L.saveWish(0, 'Weg', '60', 20270113, 3);
var WL = L.wishes(); assert.strictEqual(WL.rows.map(function (r) { return r.title; }).join(), 'Alt,Neu,Weg'); assert.strictEqual(WL.rows[0].detail, 'Jetzt entscheiden'); assert.strictEqual(WL.rows[1].detail, 'noch 1 Tag, bis Do 14.01.');
assert.strictEqual(WL.facts[0].value + WL.facts[1].value, '11'); assert.strictEqual(WL.facts[2].value, L.eur(60, 0));
var wa = L.state.wishes[1].id, wf = L.wishForm(wa); assert.ok(wf.canBuy && wf.question); assert.strictEqual(wf.price, '120,50'); assert.ok(!L.wishForm(L.state.wishes[0].id).canBuy); assert.strictEqual(L.wishForm(L.state.wishes[2].id).question, ''); assert.strictEqual(L.wishForm(0).question, '');
assert.ok(/Unter deiner/.test(L.wishInfoText(20270113, '20'))); assert.strictEqual(L.wishInfoText(20270113, '80'), 'Entscheiden ab Mo 18.01.');
L.saveWish(wa, 'Alt', '120', 20270108, 1); assert.ok(L.wishForm(wa).canBuy); L.wishBought(wa); assert.strictEqual(L.state.wishes[1].status, 'gekauft'); assert.strictEqual(L.wishCounts().decide, 0);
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
W1 = L.wealthFacts(); assert.strictEqual(W1.scale.join(''), 'DJ'); assert.strictEqual(W1.lines.length, 4); assert.strictEqual(W1.lines[2][4], L.COLORS.ringBad); assert.strictEqual(W1.balance[1].ratio, 0); L.state.netHist = {}; assert.strictEqual(L.wealthFacts().lines.length, 0); assert.strictEqual(L.wealthPlan().miles.split('\n').length, 8); assert.strictEqual(L.wealth().freiheit, 1000 * 0.84 * 12 / 0.04);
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
  [['onSelected', 'selected'], ['', 'selected'], ['onPanel', 'panel'], ['onPanelGreen', 'panel']].forEach(function (p) { assert.ok(contrast(C[p[0]], C[p[1]]) >= 4.5, p.join(' on ') + ' ' + contrast(C[p[0]], C[p[1]])); });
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
L.setCurrency(1); assert.strictEqual(L.eur(5), '5,00 $'); assert.strictEqual(L.currencyIndex(), 1); L.loadState(L.stateJson()); assert.strictEqual(L.eur(5), '5,00 $'); L.setCurrency(0);
L.saveBooking(0, '1234,5', 'Kino', 'a;"b"', 20260105); var CSV = L.csvText(); assert.strictEqual(CSV.charAt(0), '\ufeff'); assert.strictEqual(CSV.split('\r\n')[1], '2026-01-05;Ausgabe;Kino;Alltag;1234,50;"a;""b"""'); assert.strictEqual(CSV.split('\r\n').length, 4);
L.setLang('ar'); assert.ok(!/[\u200e\u200f]/.test(L.csvText())); assert.ok(/,1234\.50,/.test(L.csvText())); L.setLang('de');
// introduction: only without data
L.loadState(''); assert.ok(L.tourDue()); L.tourSeen(); assert.ok(!L.tourDue()); L.loadState(L.stateJson()); assert.ok(!L.tourDue()); L.loadState(''); L.state.income = 1; assert.ok(!L.tourDue()); L.state.income = 0; L.saveBooking(0, '1', 'Kino', '', L.todayKey()); assert.ok(!L.tourDue());
for (var tp = 0; tp < L.TOUR_PAGES; tp++) { var tq = L.tour(tp); assert.ok(tq.title && tq.dots.split(' ').length === 5 && tq.dots.split(' ')[tp] === '●'); tq.steps.forEach(function (x) { assert.ok(x[0] && x[1] && x[2]); }); }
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
// columns and lines of the other pages
assert.ok(L.abos().lines.length === 0); assert.strictEqual(L.sunday().weeks.length, 8);
// amounts the way people type them
[['3999', 3999], ['-3999', -3999], ['-3.999,50', -3999.5], ['−3999', -3999], ['3.999,50', 3999.5], ['3,999.50', 3999.5], ['3.999', 3999], ['12,5', 12.5], ['12.50', 12.5], ['0,125', 0.13], [' 1 200 €', 1200], ['1.234.567', 1234567], ['5,', 5], ['.5', 0.5], ['0', 0]].forEach(function (x) { assert.strictEqual(L.amountOf(x[0]), x[1], x[0]); assert.strictEqual(L.parseAmount(x[0]), Math.max(0, x[1])); });
['', '-', 'x', '5x', '1.2.3', '--5', '1,2,3', '12.50.', null, undefined].forEach(function (x) { assert.ok(isNaN(L.amountOf(x)), String(x)); assert.strictEqual(L.parseAmount(x), 0); });
assert.strictEqual(L.numberOf('3.999'), 3999); assert.strictEqual(L.numberOf('-5'), -1); assert.strictEqual(L.numberOf(' '), 0); assert.strictEqual(L.decimalOf('3,125'), 3.13); assert.strictEqual(L.decimalOf('x'), -1);
// money taken out of a Pocket: one booking, counted on every page; the everyday money does not change
function worth(name) { return L.wealth().assets.filter(function (a) { return a.name === name; })[0]; }
L.loadState(''); L.saveNet('2000', 1); L.state.assets.push({ name: 'Jahreskosten', type: 'Tagesgeld/Pocket', stand: null }); var JK = L.state.assets.length - 1;
L.saveBooking(0, '4500', 'Jahreskosten', '', 20261105); L.saveBooking(0, '100', 'Jahreskosten', '', 20270102); L.saveBalance('1500'); var CB = L.calc(), NB = L.wealth().netto, YB = L.yearData(2027);
assert.strictEqual(L.saveAsset(JK, 'Jahreskosten', '-3.999'), ''); var TB = L.state.bookings[2]; assert.strictEqual(L.state.bookings.length, 3); assert.strictEqual(TB.amt, -3999); assert.strictEqual(TB.cat, 'Jahreskosten'); assert.strictEqual(TB.d, 20270113); assert.strictEqual(L.state.deposits.length, 0);
assert.strictEqual(L.wealth().netto, NB - 3999); assert.strictEqual(worth('Jahreskosten').wert, 601); assert.strictEqual(L.calc().ist.Jahreskosten, -3899); assert.strictEqual(L.pocketSum('Jahreskosten', 202701), -3899); assert.strictEqual(L.yearData(2027).pk.Jahreskosten, YB.pk.Jahreskosten - 3999); assert.ok(L.monthBookings(202701).rows[0].amount.indexOf('-3.999') === 0);
['dayFree', 'weekFree', 'aRest', 'verf', 'ampel', 'H5'].forEach(function (k) { assert.strictEqual(L.calc()[k], CB[k], 'the plan of the month stays: ' + k); }); assert.strictEqual(L.calc().st.Jahreskosten, 'ERLEDIGT');
var PJ = L.pocketDetail('Jahreskosten'); assert.ok(/^-3.899/.test(PJ.amounts) && PJ.ratio === 1 && PJ.months.every(function (m) { return m.ratio >= 0 && m.ratio <= 1; }) && PJ.cats[0].ratio === 0, JSON.stringify(PJ));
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
console.log('logic.js: alle Tests OK');
