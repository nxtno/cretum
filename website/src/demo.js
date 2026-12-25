// Cretum for BlackBerry 10, made by nxtno. MIT license.
// A made-up household around today, so that every page has something to show. No real data.
function demoState(lang) {
  var de = lang === 'de', seed = 7, now = new Date(), today = Logic.todayKey(), s, i, d, k, ym, w, day;
  function t(german, english) { return de ? german : english; }
  function rnd(n) { seed = seed * 16807 % 2147483647; return seed % n; }
  function key(date) { return date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate(); }
  function ago(n) { return key(new Date(now.getFullYear(), now.getMonth(), now.getDate() - n)); }
  function add(list, x) { x.id = s.nextId++; s[list].push(x); return x; }
  function book(date, cat, amt, note) { if (date <= today) { add('bookings', { d: date, cat: cat, amt: amt, note: note || '' }); } }
  Logic.loadState('');
  s = Logic.state;
  s.income = 2000; s.tour = { seen: 1 };
  s.shares = { Fixkosten: 50, Notgroschen: 10, Jahreskosten: 5, Reisen: 7, Investieren: 6, Alltag: 22 };
  var spent = [['Lebensmittel', 18, 14, t('Wocheneinkauf', 'Weekly shop')], ['Lebensmittel', 5, 9, t('Brot und Käse', 'Bread and cheese')], ['Restaurant', 9, 16, t('Mittagessen', 'Lunch')], ['Drogerie', 4, 9, ''], ['Kino', 11, 4, t('Filmabend', 'Film night')],
    ['Tanken', 22, 14, ''], ['Lebensmittel', 8, 12, t('Markt', 'Market')], ['Ausgehen', 10, 14, t('Mit Freunden', 'With friends')], ['Hobby', 7, 14, t('Farben', 'Paint')], ['Lieferdienst', 14, 9, 'Pizza']], joy = [100, 100, 100, 50, 100, 50, 100, 100, 100, 0];
  for (i = 5; i >= 0; i--) {   // six months
    d = new Date(now.getFullYear(), now.getMonth() - i, 1); ym = d.getFullYear() * 100 + d.getMonth() + 1; k = ym * 100;
    add('incomes', { d: k + 1, art: 'Gehalt', amt: 2000, note: '' });
    book(k + 1, 'Miete', 640); book(k + 2, 'Strom', 58); book(k + 3, 'Internet', 30); book(k + 3, 'Handy', 12); book(k + 5, 'Versicherung', 46); book(k + 6, 'Bahn', 63);
    book(k + 2, 'Notgroschen', 200); book(k + 2, 'Reisekasse', 140); book(k + 2, 'Jahreskosten', 100);
    if (k + 2 <= today) { add('deposits', { d: k + 2, asset: 'ETF Welt', amt: 120, note: '' }); }
  }
  for (i = 150; i >= 0; i--) {
    if (i % 3 === 2 && i !== 2) { continue; }
    k = i === 0 ? 1 : rnd(spent.length); w = spent[k]; day = ago(i);
    if (day < s.bookings[0].d) { continue; }
    book(day, w[0], i === 0 ? 6.4 : w[1] + rnd(w[2]) + rnd(20) * 5 / 100, w[3]);
    if (i > 8 && rnd(3)) { s.bookings[s.bookings.length - 1].joy = rnd(4) ? joy[k] : 50; }
  }
  s.balance = { amt: 760, d: ago(1) };
  add('abos', { name: t('Musik', 'Music'), amt: 10.99, every: 1, first: ago(100), cancel: 0 });
  add('abos', { name: t('Filme', 'Films'), amt: 8.99, every: 1, first: ago(73), cancel: ago(-20) });
  add('abos', { name: t('Zeitung', 'Newspaper'), amt: 24, every: 3, first: ago(160), cancel: 0 });
  add('abos', { name: t('Sportverein', 'Sports club'), amt: 120, every: 12, first: ago(210), cancel: 0 });
  [[t('Kopfhörer', 'Headphones'), 129, 7, 'wartet'], [t('Wanderschuhe', 'Hiking boots'), 95, 2, 'wartet'], [t('Kaffeemühle', 'Coffee grinder'), 60, 1, 'wartet'], [t('Zweiter Monitor', 'Second monitor'), 180, 30, 'gestrichen'],
    [t('Rucksack', 'Backpack'), 70, 45, 'gekauft'], [t('Spielkonsole', 'Game console'), 300, 62, 'gestrichen']].forEach(function (x) { add('wishes', { name: x[0], price: x[1], d: ago(x[2]), status: x[3] }); });
  add('trips', { name: 'Lissabon', cost: 900, saved: 520, until: ago(-140), since: ago(120) });
  add('trips', { name: t('Wandern in den Alpen', 'Hiking in the Alps'), cost: 450, saved: 90, until: ago(-250), since: ago(60) });
  s.trips[0].name = t('Lissabon', 'Lisbon');
  add('debts', { name: t('Laptop auf Raten', 'Laptop in instalments'), rest: 340, start: 900, rate: 60, zins: 0 });
  s.assets[2].stand = 765;
  s.netHist = {};
  for (i = 5; i > 0; i--) { d = new Date(now.getFullYear(), now.getMonth() - i, 1); s.netHist[d.getFullYear() * 100 + d.getMonth() + 1] = 2440 - i * 430 + rnd(110); }
  for (i = 1; i < 12; i++) { w = Logic.routineWeek(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 7 * i)); s.weeks[w.key] = { done: 1, at: w.key, vorsatz: i % 2 ? t('Nur mit Liste einkaufen', 'Shop with a list only') : t('Zweimal selbst kochen', 'Cook twice at home') }; }
  for (i = 5; i > 0; i--) { d = new Date(now.getFullYear(), now.getMonth() - i, 1); Logic.closeMonth(d.getFullYear() * 100 + d.getMonth() + 1, '400', ''); }
  return Logic.stateJson();
}
