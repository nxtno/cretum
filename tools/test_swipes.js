// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
// node tools/test_swipes.js: no page may put its SwipeArea inside a ScrollView or ListView. On the phone these take the
// touches of the keyboard for themselves as soon as the page is longer than the display, and the swipe gets stuck.
var fs = require('fs'), path = require('path'), dir = path.join(__dirname, '..', 'assets'), failed = 0, areas = 0;
fs.readdirSync(dir).filter(function (f) { return /\.qml$/.test(f); }).forEach(function (f) {
  var s = fs.readFileSync(path.join(dir, f), 'utf8').replace(/"(\\.|[^"\\])*"/g, '""').replace(/\/\/.*$/gm, ''), stack = [], re = /([A-Za-z.]*)\s*(?::\s*(\w+)\s*)?\{|\}/g, m, inside;
  var bookable = /^Book|Form|Picker/.test(f);   // forms have no pages beside them
  while ((m = re.exec(s))) {
    if (m[0] === '}') { stack.pop(); continue; }
    stack.push(m[2] || m[1]);
    inside = stack.slice(0, -1);
    if ((m[2] || m[1]) === 'SwipeArea') {
      areas++;
      if (!bookable && (inside.indexOf('ScrollView') >= 0 || inside.indexOf('ListView') >= 0)) { failed++; console.log('FEHLER ' + f + ': SwipeArea in ' + inside.join(' > ')); }
    }
    if ((m[2] || m[1]) === 'ScrollView' && inside.indexOf('SwipeArea') >= 0 && !/^[^{}]*scrollRole: ScrollRole\.None/.test(s.slice(re.lastIndex))) { failed++; console.log('FEHLER ' + f + ': ScrollView without ScrollRole.None'); }
  }
});
// the SegmentedControl of the system blocks the swipes on a page that has others beside it
['Wait', 'Goals', 'Wealth', 'Year', 'Settings'].forEach(function (f) {
  var s = fs.readFileSync(path.join(dir, f + 'Page.qml'), 'utf8');
  if (/SegmentedControl \{/.test(s) || !/SegmentBar \{/.test(s)) { failed++; console.log('FEHLER ' + f + 'Page.qml: needs SegmentBar'); }
});
if (/^\s*Button \{/m.test(fs.readFileSync(path.join(dir, 'DateStepper.qml'), 'utf8'))) { failed++; console.log('FEHLER DateStepper.qml: a system Button takes the focus'); }
console.log(failed || areas < 10 ? 'FEHLER: ' + areas + ' areas' : 'Wischen: ' + areas + ' Seiten OK');
process.exit(failed || areas < 10 ? 1 : 0);
