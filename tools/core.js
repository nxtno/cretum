// Cretum for BlackBerry 10, made by nxtno. MIT license.
// Calculation of the Kakeibo HTML app that this app grew out of, copied unchanged (only the functions the native app needs).
// Not loaded by the app: tools/make_logic.py takes the functions from here into assets/logic.js, and tools/test_logic.js
// runs calc() from here as the reference. Own logic belongs into tools/native.js.
// "Cockpit B7" and the like in the comments are cells of the spreadsheet the calculation started with.
(function () {
  var KEY = 'kk_proto_v3';   // test_logic.js looks for this line, it can read the whole HTML app as well
  var LANG = 'de', CUR = '€', state;
  var DAY = 86400000;
  var MONTHS = ['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
  var WD = ['Mo','Di','Mi','Do','Fr','Sa','So'];
  var WDL = ['So','Mo','Di','Mi','Do','Fr','Sa'];
  var CATS = [
    ['Miete','Fixkosten','Notwendig'],['Strom','Fixkosten','Notwendig'],['Internet','Fixkosten','Notwendig'],
    ['Handy','Fixkosten','Notwendig'],['Versicherung','Fixkosten','Notwendig'],['Kredit','Fixkosten','Notwendig'],
    ['Abos','Fixkosten','Wunsch'],['Auto','Fixkosten','Notwendig'],['Bahn','Fixkosten','Notwendig'],
    ['Lebensmittel','Alltag','Notwendig'],['Drogerie','Alltag','Notwendig'],['Tanken','Alltag','Notwendig'],
    ['Apotheke','Alltag','Notwendig'],['Restaurant','Alltag','Wunsch'],['Lieferdienst','Alltag','Wunsch'],
    ['Kleidung','Alltag','Wunsch'],['Elektronik','Alltag','Wunsch'],['Hobby','Alltag','Wunsch'],
    ['Sport','Alltag','Wunsch'],['Ausgehen','Alltag','Wunsch'],['Geschenke','Alltag','Wunsch'],
    ['Bildung','Alltag','Kultur'],['Kino','Alltag','Kultur'],['Ausflug','Alltag','Kultur'],
    ['Reparatur','Alltag','Unerwartet'],['Arzt','Alltag','Unerwartet'],['Sonstiges','Alltag','Unerwartet'],
    ['Notgroschen','Notgroschen','Sparen'],['Jahreskosten','Jahreskosten','Sparen'],['Reisekasse','Reisen','Sparen']
  ];
  var POCKETS = [['Fixkosten', 'Fix'], ['Notgroschen', 'Sparen'], ['Jahreskosten', 'Ruecklage'], ['Reisen', 'Ruecklage'], ['Investieren', 'Sparen'], ['Alltag', 'Variabel']];
  var INCOME_ARTS = ['Gehalt', '13. Gehalt', 'Urlaubsgeld', 'Bonus', 'Steuererstattung', 'Geschenk', 'Nebenjob', 'Verkauf', 'Sonstiges'];
  var INTERVALS = [[1, 'monatlich'], [3, 'vierteljährlich'], [6, 'halbjährlich'], [12, 'jährlich']];
  function today0() {
    var d;
    if (window.KK_TODAY) { var p = window.KK_TODAY.split('-'); d = new Date(+p[0], +p[1] - 1, +p[2]); } else { d = new Date(); }
    d.setHours(0, 0, 0, 0); return d;
  }
  function dkey(d) { return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); }
  function kdate(k) { return new Date(Math.floor(k / 10000), Math.floor(k / 100) % 100 - 1, k % 100); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function dshort(k) { var d = kdate(k); return WDL[d.getDay()] + ' ' + pad(d.getDate()) + '.' + pad(d.getMonth() + 1) + '.'; }
  function dfull(k) { var d = kdate(k); return pad(d.getDate()) + '.' + pad(d.getMonth() + 1) + '.' + d.getFullYear(); }
  function catInfo(name) {
    for (var i = 0; i < CATS.length; i++) { if (CATS[i][0].toLowerCase() === String(name).toLowerCase()) { return CATS[i]; } }
    return null;
  }
  function parseAmount(v) {
    v = String(v || '').replace(/\s/g, '').replace(',', '.');
    var n = parseFloat(v);
    return isNaN(n) || n <= 0 ? 0 : Math.round(n * 100) / 100;
  }
  var NUMFMT = { de: ['.', ','], en: [',', '.'], es: ['.', ','], fr: ['\u00a0', ','] };
  function eur(n, dec) {
    var f = NUMFMT[LANG] || NUMFMT.de;
    var neg = n < -0.004, s = Math.abs(n).toFixed(dec === 0 ? 0 : currency().decimals), parts = s.split('.'), int = parts[0], out = '';
    while (int.length > 3) { out = f[0] + int.substr(int.length - 3) + out; int = int.substr(0, int.length - 3); }
    var num = int + out + (parts[1] ? f[1] + parts[1] : '');
    return (neg ? '-' : '') + (SIGN_FIRST[LANG] ? CUR + (CUR.length > 1 ? ' ' : '') + num : num + ' ' + CUR);
  }
  function pct(n) { return Math.round(n * 100) + (LANG === 'en' ? '%' : ' %'); }
  function nextId() { return state.nextId++; }
  function emptyState(keep) {
    var e = { income: 0,
      shares: { Fixkosten: 50, Notgroschen: 10, Jahreskosten: 5, Reisen: 7, Investieren: 6, Alltag: 22 },
      extra: { Fixkosten: 0, Notgroschen: 50, Jahreskosten: 0, Reisen: 0, Investieren: 30, Alltag: 20 },
      bookings: [], incomes: [], abos: [], balance: null, noSpend: {}, nextId: 1, weeks: {}, months: {},
      chips: ['Lebensmittel', 'Tanken', 'Restaurant', 'Drogerie', 'Lieferdienst', 'Kino'],
      deposits: [], wishes: [], trips: [], debts: [], customCats: [], cleared: 1 };
    if (keep) {
      e.shares = keep.shares || e.shares; e.extra = keep.extra || e.extra; e.cfg = keep.cfg;
      e.chips = keep.chips || e.chips; e.customCats = keep.customCats || []; e.tour = keep.tour;
      if (keep.assets) { e.assets = []; for (var i = 0; i < keep.assets.length; i++) { e.assets.push({ name: keep.assets[i].name, type: keep.assets[i].type, stand: null }); } }
    }
    return e;
  }
  function migrateLoaded() {
    if (!state.weeks) { state.weeks = {}; }
    if (!state.months) { state.months = {}; }
    if (!state.customCats) { state.customCats = []; }
    syncCats();
    migrateM5();
  }
  function aboNext(a, t) {
    var f = kdate(a.first), months = (t.getFullYear() - f.getFullYear()) * 12 + t.getMonth() - f.getMonth();
    var i = Math.max(0, Math.floor(months / a.every));
    var d = new Date(f.getFullYear(), f.getMonth() + i * a.every, f.getDate());
    if (d < t) { d = new Date(f.getFullYear(), f.getMonth() + (i + 1) * a.every, f.getDate()); }
    return d;
  }
  function calc() {
    var t = today0(), y = t.getFullYear(), m = t.getMonth();
    var last = new Date(y, m + 1, 0), daysInMonth = last.getDate(), daysLeft = daysInMonth - t.getDate() + 1;
    var mFrom = dkey(new Date(y, m, 1)), mTo = dkey(last), todayK = dkey(t), i;
    // income: Gehalt = basis, everything else = extras (Cockpit B3, D3, B6)
    var salary = 0, extras = 0;
    for (i = 0; i < state.incomes.length; i++) {
      var inc = state.incomes[i];
      if (inc.d < mFrom || inc.d > mTo) { continue; }
      if (inc.art === 'Gehalt') { salary += inc.amt; } else { extras += inc.amt; }
    }
    var basis = salary > 0 ? salary : state.income, incomeTotal = salary + extras;
    // pockets: Soll = ROUND(basis*share + extras*extra%), Ist = bookings of the month (Cockpit B9:C14)
    var soll = {}, ist = {}, st = {}, pil = { Notwendig: 0, Wunsch: 0, Kultur: 0, Unerwartet: 0 };
    for (i = 0; i < POCKETS.length; i++) {
      var pn = POCKETS[i][0];
      soll[pn] = Math.round(basis * (state.shares[pn] || 0) / 100 + extras * ((state.extra && state.extra[pn]) || 0) / 100);
      ist[pn] = 0;
    }
    var spentToday = 0, perDay = {};
    for (i = 0; i < state.bookings.length; i++) {
      var bk = state.bookings[i], ci = catInfo(bk.cat), p = ci ? ci[1] : 'Alltag';
      if (p === 'Alltag') { perDay[bk.d] = (perDay[bk.d] || 0) + bk.amt; }
      if (bk.d < mFrom || bk.d > mTo) { continue; }
      ist[p] += bk.amt;
      if (ci && pil.hasOwnProperty(ci[2])) { pil[ci[2]] += bk.amt; }
      if (p === 'Alltag' && bk.d === todayK) { spentToday += bk.amt; }
    }
    ist.Investieren += invMonth(ymOf(todayK));   // Cockpit C13: deposits from Wohlstand
    var monthDone = t.getDate() / daysInMonth;   // Cockpit F3
    // status per pocket (Cockpit F9:F14)
    var ampel = 'GRÜN';
    for (i = 0; i < POCKETS.length; i++) {
      var n = POCKETS[i][0], typ = POCKETS[i][1], s = '';
      if (soll[n] !== 0) {
        if (typ === 'Sparen' || typ === 'Ruecklage') { s = ist[n] >= soll[n] - 0.004 ? 'ERLEDIGT' : 'OFFEN'; }
        else if (ist[n] > soll[n] + 0.004) { s = 'ROT'; }
        else if (typ === 'Variabel' && ist[n] / soll[n] > monthDone + 0.1) { s = 'GELB'; }
        else { s = 'GRÜN'; }
      }
      st[n] = s;
      if (s === 'ROT') { ampel = 'ROT'; } else if (s === 'GELB' && ampel !== 'ROT') { ampel = 'GELB'; }
    }
    // abos: open until month end (Abos L, Cockpit H3), due in 7 days (Abos J), per month (Abos D)
    var abosOpen = 0, abosWeek = 0, abosMonth = 0, t7 = new Date(t.getTime() + 7 * DAY), cancelSoon = 0;
    for (i = 0; i < state.abos.length; i++) {
      var a = state.abos[i], nx = aboNext(a, t);
      abosMonth += a.amt / a.every;
      if (nx > t && nx <= last) { abosOpen += a.amt; }
      if (nx > t && nx <= t7) { abosWeek += a.amt; }
      if (a.cancel && a.cancel >= todayK && a.cancel <= dkey(new Date(t.getTime() + 30 * DAY))) { cancelSoon++; }
    }
    // Verfuegbar (Cockpit B7 = Kontostand + H6 - H4 - H5)
    var H4 = Math.max(abosOpen, Math.max(0, soll.Fixkosten - ist.Fixkosten));
    var H5 = 0;
    for (i = 0; i < POCKETS.length; i++) { if (st[POCKETS[i][0]] === 'OFFEN') { H5 += soll[POCKETS[i][0]] - ist[POCKETS[i][0]]; } }
    var H6 = salary === 0 ? state.income : 0;
    var hasBal = !!(state.balance && state.balance.amt);
    var verf = hasBal ? state.balance.amt + H6 - H4 - H5 : null;
    var aRest = soll.Alltag - ist.Alltag;
    // weekly budget as in v2 (Cockpit D4): MIN(Alltag rest, Verfuegbar) / weeks left
    var weeksLeft = Math.ceil(daysLeft / 7);
    var weekV2 = weeksLeft === 0 ? 0 : (hasBal ? Math.max(0, Math.min(aRest, verf)) : Math.max(0, aRest)) / weeksLeft;
    // app: per day and rest of this week, capped by Verfuegbar
    var cap = hasBal ? Math.min(aRest, verf) : aRest;
    var dayBudget = Math.max(0, cap + spentToday) / daysLeft;
    var dayFree = dayBudget - spentToday;
    var wd = (t.getDay() + 6) % 7, daysLeftWeek = Math.min(7 - wd, daysLeft);
    var weekFree = Math.min(cap, dayBudget * daysLeftWeek - spentToday);
    if (dayFree < 0 && ampel === 'GRÜN') { ampel = 'GELB'; }
    var quoteBase = incomeTotal > 0 ? incomeTotal : basis;
    return { t: t, soll: soll, ist: ist, st: st, basis: basis, salary: salary, extras: extras, incomeTotal: incomeTotal,
      aRest: aRest, dayBudget: dayBudget, dayFree: dayFree, weekFree: weekFree, weekV2: weekV2, monthDone: monthDone,
      ampel: ampel, perDay: perDay, wd: wd, day: t.getDate(), daysInMonth: daysInMonth, abosOpen: abosOpen, abosWeek: abosWeek,
      abosMonth: abosMonth, cancelSoon: cancelSoon, H4: H4, H5: H5, H6: H6, verf: verf, hasBal: hasBal, pillars: pil,
      sparquote: quoteBase ? (ist.Notgroschen + ist.Investieren) / quoteBase : 0,
      prognose: hasBal ? verf - Math.max(0, aRest) : 0 };
  }
  function ampelClass(a) { return a === 'ROT' ? 'bad' : (a === 'GELB' ? 'warn' : 'ok'); }
  function stClass(s) { return s === 'ROT' ? 'bad' : (s === 'GELB' || s === 'OFFEN' ? 'warn' : 'ok'); }
  function stLabel(s) { return s === 'ERLEDIGT' ? 'fertig' : (s === 'OFFEN' ? 'offen' : s); }
  function sorted() { return state.bookings.slice().sort(function (a, b) { return b.d - a.d || b.id - a.id; }); }
  var ASSET_DEFAULT = [['Notgroschen', 'Tagesgeld/Pocket'], ['Reise-Pocket', 'Tagesgeld/Pocket'], ['ETF Welt', 'ETF'], ['ETF 2', 'ETF'], ['Aktien', 'Aktie'], ['Krypto', 'Krypto'], ['Altersvorsorge', 'Altersvorsorge'], ['Sonstiges', 'Sonstiges']];
  var CFG_DEFAULT = { waitDays: 5, waitLimit: 50, ngMonths: 3, rendite: 5, entnahme: 4, jahresManual: 0 };
  function migrateM5() {
    var i, k;
    if (!state.cfg) { state.cfg = {}; }
    for (k in CFG_DEFAULT) { if (CFG_DEFAULT.hasOwnProperty(k) && state.cfg[k] === undefined) { state.cfg[k] = CFG_DEFAULT[k]; } }
    if (!state.assets) { state.assets = []; for (i = 0; i < ASSET_DEFAULT.length; i++) { state.assets.push({ name: ASSET_DEFAULT[i][0], type: ASSET_DEFAULT[i][1], stand: null }); } }
    if (!state.deposits) { state.deposits = []; }
    if (!state.wishes) { state.wishes = []; }
    if (!state.trips) { state.trips = []; }
    if (!state.debts) { state.debts = []; }
    // investments are no longer a booking category: move old "Investieren" bookings to Wohlstand deposits
    for (i = state.bookings.length - 1; i >= 0; i--) {
      var b = state.bookings[i];
      if (String(b.cat).toLowerCase() === 'investieren') { state.deposits.push({ id: state.nextId++, d: b.d, asset: 'Sonstiges', amt: b.amt, note: b.note || 'aus Buchung' }); state.bookings.splice(i, 1); }
    }
    for (i = state.chips.length - 1; i >= 0; i--) { if (!catInfo(state.chips[i])) { state.chips.splice(i, 1); } }
  }
  function assetType(name) { for (var i = 0; i < state.assets.length; i++) { if (state.assets[i].name === name) { return state.assets[i].type; } } return ''; }
  function isInvest(dp) { return assetType(dp.asset) !== 'Tagesgeld/Pocket' && !/^altb/i.test(dp.note || '') && !!assetType(dp.asset); }
  function invMonth(ym) {
    var s = 0, i;
    for (i = 0; i < state.deposits.length; i++) { if (ymOf(state.deposits[i].d) === ym && isInvest(state.deposits[i])) { s += state.deposits[i].amt; } }
    return s;
  }
  function incomeMonth(ym) {
    var s = 0, i;
    for (i = 0; i < state.incomes.length; i++) { if (ymOf(state.incomes[i].d) === ym) { s += state.incomes[i].amt; } }
    return s;
  }
  function addMonths(ym, n) { var x = Math.floor(ym / 100) * 12 + ym % 100 - 1 + n; return Math.floor(x / 12) * 100 + x % 12 + 1; }
  function round1(x) { return Math.round(x * 10) / 10; }
  function wishInfo(w, t) {
    var ab = new Date(kdate(w.d).getTime() + state.cfg.waitDays * DAY);
    ab = new Date(ab.getFullYear(), ab.getMonth(), ab.getDate());
    if (w.status && w.status !== 'wartet') { return { ab: ab, text: w.status, decide: false, wait: false }; }
    if (t >= ab) { return { ab: ab, text: 'Entscheiden!', decide: true, wait: false }; }
    return { ab: ab, text: 'noch ' + Math.round((ab - t) / DAY) + ' Tage', decide: false, wait: true };
  }
  function wishCounts() {
    var t = today0(), r = { decide: 0, wait: 0, saved: 0 }, i;
    for (i = 0; i < state.wishes.length; i++) {
      var w = state.wishes[i], inf = wishInfo(w, t);
      if (inf.decide) { r.decide++; } if (inf.wait) { r.wait++; }
      if (w.status === 'gestrichen') { r.saved += w.price; }
    }
    return r;
  }
  function debtMonths(d) {
    if (!d.rest || !d.rate || d.rate <= 0) { return ''; }
    var z = (d.zins || 0) / 100;
    if (z === 0) { return Math.ceil(d.rest / d.rate); }
    if (z / 12 * d.rest >= d.rate) { return 'Rate zu klein'; }
    return Math.ceil(-Math.log(1 - z / 12 * d.rest / d.rate) / Math.log(1 + z / 12));
  }
  function debtRank(d) {
    if (!d.rest) { return ''; }
    var r = 1, i;
    for (i = 0; i < state.debts.length; i++) { var o = state.debts[i]; if (o !== d && o.rest > 0 && o.rest < d.rest) { r++; } }
    return r;
  }
  function yearsFree(N, F, r, S) {
    if (F <= 0) { return 0; }
    if (N >= F) { return 0; }
    if (S <= 0) { return 'nie'; }
    return round1((N < 0 ? -N / S : 0) + (r === 0 ? (F - Math.max(0, N)) / S : Math.log((F * r + S) / (Math.max(0, N) * r + S)) / Math.log(1 + r)));
  }
  function wealth() {
    var c = calc(), t = c.t, ym = ymOf(dkey(t)), cfg = state.cfg, sh = state.shares, i, j;
    var assets = [], verm = 0, inv = 0, einz = 0;
    for (i = 0; i < state.assets.length; i++) {
      var a = state.assets[i], e = 0;
      for (j = 0; j < state.deposits.length; j++) { if (state.deposits[j].asset === a.name) { e += state.deposits[j].amt; } }
      var apk = { 'Notgroschen': 'Notgroschen', 'Reise-Pocket': 'Reisen', 'Jahreskosten': 'Jahreskosten' }[a.name];
      if (apk) {   // pocket assets also get the bookings of their pocket (Cockpit Wohlstand B40/B41/B47)
        for (j = 0; j < state.bookings.length; j++) { var ci = catInfo(state.bookings[j].cat); if (ci && ci[1] === apk) { e += state.bookings[j].amt; } }
      }
      var wert = a.stand !== null && a.stand !== undefined ? a.stand : e;
      assets.push({ name: a.name, type: a.type, einz: e, stand: a.stand, wert: wert });
      verm += wert; einz += e;
      if (a.type !== 'Tagesgeld/Pocket') { inv += e; }
    }
    var schulden = 0, rateSum = 0;
    for (i = 0; i < state.debts.length; i++) { schulden += state.debts[i].rest || 0; rateSum += state.debts[i].rate || 0; }
    var netto = verm - schulden;
    var jahres = cfg.jahresManual > 0 ? cfg.jahresManual : state.income * (sh.Fixkosten + sh.Jahreskosten + sh.Reisen + sh.Alltag) / 100 * 12;
    var entn = cfg.entnahme / 100, rend = cfg.rendite / 100, freiheit = entn === 0 ? 0 : jahres / entn;
    var fort = freiheit <= 0 ? 0 : Math.max(0, Math.min(1, netto / freiheit));
    // Sparrate: Soll = share Investieren, Ist = this month, Schnitt = last 3 months / months with income
    var soll = (sh.Investieren || 0) / 100, ist = c.basis ? c.ist.Investieren / c.basis : 0, sum3 = 0, mInc = 0;
    for (i = 0; i < 3; i++) { var mm = addMonths(ym, -i); sum3 += invMonth(mm); if (incomeMonth(mm) > 0) { mInc++; } }
    var schnitt = c.basis ? sum3 / Math.max(1, mInc) / c.basis : 0, sparJahr = schnitt * c.basis * 12;
    var years = yearsFree(netto, freiheit, rend, sparJahr), sc = [], pcts = [0.03, 0.1, 0.2];
    for (i = 0; i < pcts.length; i++) { sc.push({ p: pcts[i], m: pcts[i] * c.basis, y: yearsFree(netto, freiheit, rend, pcts[i] * c.basis * 12) }); }
    // Notgroschen goal (Ziele B4:B8)
    var ngMonthly = state.income * (sh.Fixkosten + sh.Jahreskosten + sh.Alltag) / 100, ngZiel = Math.round(ngMonthly * cfg.ngMonths), ngStand = assets[0] ? assets[0].wert : 0;
    var ngStatus = ngZiel === 0 ? 'Ziel fehlt' : (ngStand >= ngZiel ? 'VOLL' : 'AUFBAU');
    var big = currency().scale;   // round marks for every currency, see CURRENCIES in native.js
    var miles = [[ngStatus === 'VOLL', 'Notgroschen voll'], [schulden === 0 && verm > 0, 'Schuldenfrei'], [inv >= 1000 * big, T('{0} investiert', eur(1000 * big, 0))], [inv >= 10000 * big, T('{0} investiert', eur(10000 * big, 0))],
      [netto >= 50000 * big, T('{0} Nettovermögen', eur(50000 * big, 0))], [freiheit > 0 && fort >= 0.25, '25 % der Freiheitszahl'], [freiheit > 0 && fort >= 0.5, '50 % der Freiheitszahl'], [freiheit > 0 && fort >= 1, 'FINANZIELL FREI']];
    return { assets: assets, verm: verm, schulden: schulden, rateSum: rateSum, netto: netto, jahres: jahres, freiheit: freiheit, fort: fort, inv: inv, einz: einz,
      soll: soll, ist: ist, schnitt: schnitt, sparJahr: sparJahr, years: years, sc: sc, rend: rend, entn: entn,
      ngMonthly: ngMonthly, ngZiel: ngZiel, ngStand: ngStand, ngStatus: ngStatus, ngFehlt: Math.max(0, ngZiel - ngStand), miles: miles };
  }
  function yearData(y) {
    var mo = [], pk = {}, cats = {}, i, k;
    for (i = 0; i < 12; i++) { mo.push({ inc: incomeMonth(y * 100 + i + 1), spend: 0, saved: invMonth(y * 100 + i + 1), n: 0 }); }
    for (i = 0; i < POCKETS.length; i++) { pk[POCKETS[i][0]] = 0; }
    for (i = 0; i < state.bookings.length; i++) {
      var b = state.bookings[i], ym = ymOf(b.d), ci = catInfo(b.cat), pn = ci ? ci[1] : 'Alltag';
      if (Math.floor(ym / 100) !== y) { continue; }
      var m = mo[ym % 100 - 1]; m.n++;
      if (pn === 'Notgroschen' || pn === 'Investieren') { m.saved += b.amt; } else { m.spend += b.amt; cats[b.cat] = (cats[b.cat] || 0) + b.amt; }
      pk[pn] = (pk[pn] || 0) + b.amt;
    }
    for (i = 0; i < 12; i++) { pk.Investieren += invMonth(y * 100 + i + 1); }
    var tot = { inc: 0, spend: 0, saved: 0, months: 0 };
    for (i = 0; i < 12; i++) { tot.inc += mo[i].inc; tot.spend += mo[i].spend; tot.saved += mo[i].saved; if (mo[i].n || mo[i].inc) { tot.months++; } }
    var cl = []; for (k in cats) { if (cats.hasOwnProperty(k)) { cl.push([k, cats[k]]); } }
    cl.sort(function (a, b) { return b[1] - a[1]; });
    return { mo: mo, pk: pk, cats: cl.slice(0, 6), tot: tot };
  }
  function routineWeek(t) {
    t = t || today0();
    var sun = new Date(t.getFullYear(), t.getMonth(), t.getDate() - t.getDay());
    var mon = new Date(sun.getFullYear(), sun.getMonth(), sun.getDate() - 6);
    return { mon: mon, sun: sun, key: dkey(mon), from: dkey(mon), to: dkey(sun) };
  }
  function weekLabel(w) { return pad(w.mon.getDate()) + '.' + pad(w.mon.getMonth() + 1) + '. – ' + pad(w.sun.getDate()) + '.' + pad(w.sun.getMonth() + 1) + '.'; }
  function weekDone(k) { return !!(state.weeks[k] && state.weeks[k].done); }
  function serie() {
    var w = routineWeek(), mon = w.mon, n = 0;
    if (!weekDone(dkey(mon))) { mon = new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() - 7); }
    while (weekDone(dkey(mon))) { n++; mon = new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() - 7); }
    return n;
  }
  function lastVorsatz(beforeKey) {
    var best = 0, k;
    for (k in state.weeks) { if (state.weeks.hasOwnProperty(k) && +k < beforeKey && state.weeks[k].vorsatz && +k > best) { best = +k; } }
    return best ? state.weeks[best].vorsatz : '';
  }
  function ymOf(k) { return Math.floor(k / 100); }
  function ymName(ym) { return MONTHS[ym % 100 - 1] + ' ' + Math.floor(ym / 100); }
  function monthClosed(ym) { return !!(state.months[ym] && state.months[ym].closed); }
  function monthStats(ym) {
    var from = ym * 100 + 1, to = ym * 100 + 31, salary = 0, extras = 0, i, pn;
    for (i = 0; i < state.incomes.length; i++) {
      var inc = state.incomes[i];
      if (inc.d < from || inc.d > to) { continue; }
      if (inc.art === 'Gehalt') { salary += inc.amt; } else { extras += inc.amt; }
    }
    var basis = salary > 0 ? salary : state.income, soll = {}, ist = {}, pil = { Notwendig: 0, Wunsch: 0, Kultur: 0, Unerwartet: 0 };
    for (i = 0; i < POCKETS.length; i++) {
      pn = POCKETS[i][0];
      soll[pn] = Math.round(basis * (state.shares[pn] || 0) / 100 + extras * ((state.extra && state.extra[pn]) || 0) / 100);
      ist[pn] = 0;
    }
    for (i = 0; i < state.bookings.length; i++) {
      var b = state.bookings[i];
      if (b.d < from || b.d > to) { continue; }
      var ci = catInfo(b.cat), p = ci ? ci[1] : 'Alltag';
      ist[p] += b.amt;
      if (ci && pil.hasOwnProperty(ci[2])) { pil[ci[2]] += b.amt; }
    }
    ist.Investieren += invMonth(ym);
    var mo = state.months[ym] || {}, goalDefault = soll.Notgroschen + soll.Investieren;
    var spent = pil.Notwendig + pil.Wunsch + pil.Kultur + pil.Unerwartet;
    return { ym: ym, salary: salary, extras: extras, basis: basis, einnahmen: salary + extras > 0 ? salary + extras : basis, planOnly: salary + extras === 0,
      soll: soll, ist: ist, pillars: pil, gespart: ist.Notgroschen + ist.Investieren, goal: mo.goal > 0 ? mo.goal : goalDefault, goalDefault: goalDefault,
      ausgaben: ist.Fixkosten + ist.Alltag, wunschPct: spent > 0 ? pil.Wunsch / spent : 0 };
  }
  function weekStats(w) {
    var pil = { Notwendig: 0, Wunsch: 0, Kultur: 0, Unerwartet: 0 }, alltag = 0, all = 0, days = {}, i;
    for (i = 0; i < state.bookings.length; i++) {
      var b = state.bookings[i];
      if (b.d < w.from || b.d > w.to) { continue; }
      var ci = catInfo(b.cat), p = ci ? ci[1] : 'Alltag';
      days[b.d] = (days[b.d] || 0) + b.amt;
      if (ci && pil.hasOwnProperty(ci[2])) { pil[ci[2]] += b.amt; }
      if (p === 'Alltag') { alltag += b.amt; }
      if (!ci || ci[2] !== 'Sparen') { all += b.amt; }
    }
    var spent = pil.Notwendig + pil.Wunsch + pil.Kultur + pil.Unerwartet;
    return { pillars: pil, alltag: alltag, all: all, days: days, wunschPct: spent > 0 ? pil.Wunsch / spent : 0, spent: spent };
  }
  function monthToClose() {
    var t = today0(), cur = ymOf(dkey(t)), prev = ymOf(dkey(new Date(t.getFullYear(), t.getMonth() - 1, 1))), i, has = false;
    for (i = 0; i < state.bookings.length; i++) { if (ymOf(state.bookings[i].d) === prev) { has = true; break; } }
    if (has && !monthClosed(prev)) { return prev; }
    if (new Date(t.getFullYear(), t.getMonth(), t.getDate() + 1).getDate() === 1 && !monthClosed(cur)) { return cur; }
    return 0;
  }
  function intervalName(n) { for (var i = 0; i < INTERVALS.length; i++) { if (INTERVALS[i][0] === n) { return INTERVALS[i][1]; } } return n + ' Monate'; }
  function syncCats() {
    CATS.length = BUILTIN_N;
    for (var i = 0; i < (state.customCats || []).length; i++) { var c = state.customCats[i]; if (!catInfo(c[0])) { CATS.push(c); } }
  }
  function isHidden(name) { return !!(state.hiddenCats && state.hiddenCats[name]); }
  function pinHash(p) { var h = 2166136261, t = 'kakeibo:' + p, i; for (i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = (h * 16777619) >>> 0; } return h.toString(16); }
  window.KK_calc = calc;
})();
