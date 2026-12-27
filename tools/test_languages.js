// Cretum for BlackBerry 10, made by nxtno. MIT license.
// One test per language: node tools/test_languages.js   (after make_logic.py)
// complete, same placeholders, plural forms, right script, numbers and dates, no German left over.
var fs = require('fs'), vm = require('vm'), path = require('path'), root = path.join(__dirname, '..');
var ctx = vm.createContext({}), src = fs.readFileSync(root + '/assets/logic.js', 'utf8').replace('.pragma library', '');
vm.runInContext(src, ctx);
function run(code) { return vm.runInContext(code, ctx); }

// every German text used in the pages and in the calculation, plus the built-in names
var keys = {}, plural = {};
function find(text, re, use) { var m; while ((m = re.exec(text))) { use(m); } }
fs.readdirSync(root + '/assets').filter(function (f) { return /\.qml$/.test(f); }).forEach(function (f) {
  find(fs.readFileSync(root + '/assets/' + f, 'utf8'), /Logic\.(?:text|T)\("([^"]*)"/g, function (m) { keys[m[1]] = f; });
});
var native = fs.readFileSync(root + '/tools/native.js', 'utf8').replace(/^\s*\/\/.*$/gm, '');
find(native, /\bT\('([^']*)'/g, function (m) { keys[m[1]] = 'native.js'; });
find(native, /\bN\([^']*'([^']*)', '([^']*)'/g, function (m) { keys[m[1]] = keys[m[2]] = 'native.js'; plural[m[2]] = m[1]; });
run("loadState(''); [].concat(GERMAN_MONTHS, GERMAN_DAYS, INCOME_ARTS, CATS.map(function (c) { return c[0]; }), POCKETS.map(function (c) { return c[0]; })," +
  "ASSET_DEFAULT.map(function (c) { return c[0]; }), INTERVALS.map(function (c) { return c[1]; }), GROUPS, AMOUNTS, ORDERS, STEPS, ANSWERS, SETUP_TITLES, SETUP_HELP.filter(Boolean)," +
  "wealth().miles.map(function (m) { return m[1]; }).filter(function (m) { return !/\\d{3}/.test(m); }), ['{0} investiert', '{0} Nettovermögen'], ['Notwendig', 'Wunsch', 'Kultur', 'Unerwartet', 'GRÜN', 'GELB', 'ROT', 'fertig', 'offen', 'gekauft', 'gestrichen'])")
  .forEach(function (k) { keys[k] = 'built-in name'; });

var SCRIPT = { ru: /[а-яё]/i, zh: /[\u4e00-\u9fff]/, th: /[\u0e00-\u0e7f]/, ar: /[\u0600-\u06ff]/ };
var SAME = /^(Name|Typ|Pocket|Pockets|Status|Bonus|Extras|Filter: \{0\}|Internet|Restaurant|Sport|Hobby|Kino|Auto|Kredit|Design|Krypto|ETF.*|Ø |>|10–50|50–100|\{0\} .*|1 Min\.|5 Min\.|April|August|September|November|Rest|Notiz.*|Mo|Mi|So|Di|Do|Kultur|Netto|Stand|Status|Miete|Reisen|Plan|Bis.*|Juni)$/;
var EUR = { en: '€1,234.50', es: '1.234,50 €', fr: '1\u00a0234,50 €', it: '1.234,50 €', pl: '1\u00a0234,50 €', ru: '1\u00a0234,50 €', sw: '€1,234.50', zh: '€1,234.50', th: '€1,234.50', ar: '\u200e1,234.50 €\u200e' };
var FORMS = { pl: 2, ru: 2, ar: 3 };
var COUNT = {   // {0} Tage with 1, 2, 5, 21
  en: '1 day,2 days,5 days,21 days', es: '1 día,2 días,5 días,21 días', fr: '1 jour,2 jours,5 jours,21 jours', it: '1 giorno,2 giorni,5 giorni,21 giorni',
  pl: '1 dzień,2 dni,5 dni,21 dni', ru: '1 день,2 дня,5 дней,21 день', sw: 'siku 1,siku 2,siku 5,siku 21', zh: '1 天,2 天,5 天,21 天', th: '1 วัน,2 วัน,5 วัน,21 วัน', ar: 'يوم واحد,يومان,5 أيام,21 يومًا' };
function holes(s) { return (s.match(/\{\d\}/g) || []).sort().join(); }

var failed = 0;
// the phone's language is looked up in C++, which needs the same list
if (fs.readFileSync(root + '/src/device.cpp', 'utf8').indexOf('QString("' + run('LANGUAGES').join(' ') + '")') < 0) { console.log('FEHLER src/device.cpp has other languages'); failed++; }
run('LANGUAGES').forEach(function (lang, n) {
  if (lang === 'de') { return; }
  var bad = [], i = n - 1, texts = run('TEXTS'), count = 0;
  Object.keys(keys).forEach(function (k) {
    var t = texts[k] && texts[k][i], forms;
    count++;
    if (!t) { bad.push('missing: ' + k + ' (' + keys[k] + ')'); return; }
    forms = t.split('|');
    if (forms.length > 1 && !plural[k]) { bad.push('plural forms not expected: ' + k); }
    if (plural[k] && forms.length !== (FORMS[lang] || 1)) { bad.push('plural forms: ' + t); }
    forms.forEach(function (f, at) {
      var spoken = lang === 'ar' && (at === 0 || plural[k]) && !/\{0\}/.test(f);   // "one day", "two days" have no number
      if (holes(f) !== holes(k) && !(spoken && /\{0\}/.test(k) && !/\{1\}/.test(k))) { bad.push('placeholders: ' + k + ' -> ' + f); }
    });
    if (t === k && !SAME.test(k)) { bad.push('still German: ' + k); }
    if (SCRIPT[lang] && !SCRIPT[lang].test(t) && !/^(Pockets?|ETF.*|Ø |[<>]|[\d–]+|\{0\}|\{0\} \/ \{1\})$/.test(t)) { bad.push('wrong script: ' + k + ' -> ' + t); }
  });
  run("setLang('" + lang + "')");
  if (run('eur(1234.5)') !== EUR[lang]) { bad.push('money: ' + JSON.stringify(run('eur(1234.5)'))); }
  if (run("[1, 2, 5, 21].map(daysText).join()").replace(/\u200f/g, '') !== COUNT[lang]) { bad.push('days: ' + run("[1, 2, 5, 21].map(daysText).join()")); }
  if (run('MONTHS.length') !== 12 || run('WD.concat(MONTHS)').some(function (x) { return !x; })) { bad.push('months or weekdays'); }
  if (run("parseAmount('12,50')") !== 12.5 || run("parseAmount('12.50')") !== 12.5) { bad.push('typed amount'); }
  run('CURRENCIES').forEach(function (c) {
    run("setCurrency('" + c[0] + "')");
    if (run('parseAmount(eur(1234567))') !== 1234567 || run('parseAmount(amountText(1250))') !== 1250) { bad.push('currency ' + c[0]); }
  });
  run("setCurrency('EUR')");
  if (run('new Set ? new Set(INCOME_ARTS.map(function (a) { return T(a); })).size : 0') !== run('INCOME_ARTS.length')) { bad.push('two income types with the same name'); }
  if (run('new Set(CATS.map(function (c) { return T(c[0]); })).size') !== run('CATS.length')) { bad.push('two categories with the same name'); }
  console.log((bad.length ? 'FEHLER ' : 'OK     ') + lang + '  ' + count + ' Texte' + (bad.length ? '\n  ' + bad.join('\n  ') : ''));
  failed += bad.length;
});
process.exit(failed ? 1 : 0);
