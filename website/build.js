// Cretum for BlackBerry 10, made by nxtno. MIT license.
// Builds the website: translates the real pages of the app (assets/*.qml) to JavaScript and puts them together with the
// logic, the stand-in for Cascades (src/runtime.js) and the drawn phone.   node website/build.js [folder with assets] [target]
'use strict';
const fs = require('fs'), path = require('path');
const APP = path.resolve(process.argv[2] || path.join(__dirname, '..', 'assets')), OUT = path.resolve(process.argv[3] || path.join(__dirname, 'dist'));
const REPO = 'https://github.com/nxtno/kakeibo';   // address of the repository, for the links on the page. On <user>.github.io/<repository>/ the page finds it by itself (src/story.js)
const SRC = path.join(__dirname, 'src');

// ---- a small QML parser, only for what this app uses ----
// signals of the Cascades types with the names of their parameters
const SIGNALS = { touch: ['event'], tapped: ['event'], longPressed: ['event'], textChanging: ['text'], triggered: ['indexPath'], finished: ['value'],
  fileSelected: ['selectedFiles'], popTransitionEnded: ['page'], pushTransitionEnded: ['page'], activePaneTransitionEnded: ['pane'], opened: [], closed: [], ended: [], clicked: [], submitted: [], creationCompleted: [] };

function parse(file) {
  const s = fs.readFileSync(path.join(APP, file), 'utf8');
  let i = 0;
  const fail = m => { throw new Error(file + ':' + s.slice(0, i).split('\n').length + ': ' + m); };
  function skip() {
    for (;;) {
      while (/[\s;,]/.test(s[i] || 'x')) { i++; }
      if (s.startsWith('//', i)) { while (i < s.length && s[i] !== '\n') { i++; } } else if (s.startsWith('/*', i)) { i = s.indexOf('*/', i) + 2; } else { return; }
    }
  }
  function word(re) { const m = re.exec(s.slice(i, i + 200)); if (!m || m.index) { return null; } i += m[0].length; return m[0]; }
  // jumps over a string, a comment or one character
  function jump() {
    const c = s[i];
    if (c === '"' || c === "'") { i++; while (s[i] !== c) { i += s[i] === '\\' ? 2 : 1; } i++; } else if (s.startsWith('//', i)) { while (s[i] !== '\n') { i++; } } else if (s.startsWith('/*', i)) { i = s.indexOf('*/', i) + 2; } else { i++; }
  }
  function block() {   // from { to its }
    const from = i; let depth = 0;
    do { if (s[i] === '{') { depth++; } else if (s[i] === '}') { depth--; } jump(); } while (depth);
    return s.slice(from, i);
  }
  function expression() {
    const from = i; let depth = 0;
    while (i < s.length) {
      const c = s[i];
      if (!depth && (c === ';' || c === '}' || (c === '\n' && !/[?:+\-*\/&|=<,(]\s*$/.test(s.slice(from, i)) && !/^\s*[?:+*&|.]/.test(s.slice(i, i + 80)))) || s.startsWith('//', i)) { break; }
      if ('([{'.includes(c)) { depth++; } else if (')]}'.includes(c)) { depth--; }
      jump();
    }
    return s.slice(from, i).trim();
  }
  const isObject = () => /^[A-Z]\w*\s*\{/.test(s.slice(i, i + 60));
  function value() {
    if (isObject()) { return { obj: object() }; }
    if (s[i] === '[') {
      const back = i; i++; skip();
      if (isObject()) { const list = []; while (s[i] !== ']') { list.push(object()); skip(); } i++; return { list }; }
      i = back;
    }
    return s[i] === '{' ? { block: block() } : { expr: expression() };
  }
  function members(node, prefix) {
    for (;;) {
      skip();
      if (s[i] === '}') { i++; return; }
      if (i >= s.length) { fail('end of file'); }
      if (isObject()) { node.kids.push(object()); continue; }
      let m;
      if ((m = word(/^property\s+alias\s+\w+\s*:\s*/))) { node.alias[m.split(/\s+/)[2].replace(':', '')] = expression(); continue; }
      if ((m = word(/^property\s+\w+\s+\w+/))) {
        const [, type, name] = m.split(/\s+/); node.props[name] = type;
        while (s[i] === ' ') { i++; }
        if (s[i] === ':') { i++; skip(); node.sets.push([name, value()]); }
        continue;
      }
      if ((m = word(/^signal\s+\w+\s*(\([^)]*\))?/))) { const p = /signal\s+(\w+)\s*(?:\(([^)]*)\))?/.exec(m); node.signals[p[1]] = (p[2] || '').split(',').map(x => x.trim().split(/\s+/).pop()).filter(Boolean); continue; }
      if ((m = word(/^function\s+\w+\s*\([^)]*\)\s*/))) { const p = /function\s+(\w+)\s*(\([^)]*\))/.exec(m); node.funcs[p[1]] = 'function' + p[2] + block(); continue; }
      const name = word(/^[A-Za-z_][\w.]*/) || fail('unexpected ' + s.slice(i, i + 30));
      skip();
      if (s[i] === '{') { i++; members(node, prefix + name + '.'); continue; }
      if (s[i] !== ':') { fail('missing : after ' + name); }
      i++; skip();
      if (name === 'id') { node.id = word(/^\w+/); continue; }
      node.sets.push([prefix + name, value()]);
    }
  }
  function object() {
    const node = { type: word(/^[A-Z]\w*/), id: '', props: {}, alias: {}, signals: {}, funcs: {}, sets: [], kids: [], file };
    skip(); if (s[i] !== '{') { fail('no { after ' + node.type); }
    i++; members(node, ''); return node;
  }
  i = s.search(/^[A-Z]\w*\s*\{/m);
  return object();
}

const files = fs.readdirSync(APP).filter(f => f.endsWith('.qml')), docs = {};
files.forEach(f => { docs[f.replace('.qml', '')] = parse(f); });

// ---- to JavaScript ----
function signalOf(node, name) {
  for (let n = node; n; n = docs[n.type]) { if (n.signals[name]) { return n.signals[name]; } if (n.type === 'ActionItem' || n.type === 'Shortcut') { return []; } }
  return SIGNALS[name];
}
const LITERAL = /^(-?\d+(\.\d+)?|"[^"\\]*"|true|false|null|[A-Z][a-zA-Z]+\.[A-Z]\w*)$/;
const inScope = code => 'function($s){with($s){return ' + code + '}}';
function emit(node) {
  const out = ['t:' + JSON.stringify(node.type)], q = JSON.stringify, sets = [], handlers = [];
  if (node.id) { out.push('id:' + q(node.id)); }
  if (Object.keys(node.props).length) { out.push('p:' + q(node.props)); }
  if (Object.keys(node.alias).length) { out.push('a:' + q(node.alias)); }
  if (Object.keys(node.signals).length) { out.push('s:' + q(node.signals)); }
  if (Object.keys(node.funcs).length) { out.push('f:{' + Object.keys(node.funcs).map(k => q(k) + ':' + inScope('(' + node.funcs[k] + ')')).join(',\n') + '}'); }
  node.sets.forEach(([name, v]) => {
    const h = /^(.*\.)?on([A-Z]\w*)$/.exec(name);
    if (name === 'ActionBar.placement') { return; }
    if (h) {
      const sig = h[2][0].toLowerCase() + h[2].slice(1), params = signalOf(node, sig);
      const changed = !params && /^(\w+)Changed$/.exec(sig);
      if (!params && !changed) { throw new Error(node.file + ': unknown signal ' + sig + ' of ' + node.type); }
      const code = v.block || '{' + v.expr + '}';
      handlers.push('[' + q((h[1] || '') + (changed ? changed[1] : sig)) + ',' + (changed ? 1 : 0) + ',' + inScope('(function(' + (params || []).join(',') + ')' + code + ')') + ']');
    } else if (v.obj) { sets.push('[' + q(name) + ',3,' + emit(v.obj) + ']'); } else if (v.list) { sets.push('[' + q(name) + ',4,[' + v.list.map(emit).join(',') + ']]'); } else if (LITERAL.test(v.expr || '')) { sets.push('[' + q(name) + ',0,' + v.expr + ']'); } else { sets.push('[' + q(name) + ',1,' + inScope(v.block ? '(function()' + v.block + ')()' : '(' + v.expr + ')') + ']'); }
  });
  if (sets.length) { out.push('v:[' + sets.join(',\n') + ']'); }
  if (handlers.length) { out.push('h:[' + handlers.join(',\n') + ']'); }
  if (node.kids.length) { out.push('k:[' + node.kids.map(emit).join(',\n') + ']'); }
  return '{' + out.join(',') + '}';
}

let logic = fs.readFileSync(path.join(APP, 'logic.js'), 'utf8').replace('.pragma library', '');
// the names at the top level, live, because the pages also look at Logic.state
const names = new Set(), vm = require('vm'), box = {}; vm.createContext(box); vm.runInContext(logic, box);
Object.keys(box).forEach(k => names.add(k));
logic = 'var Logic=(function(){' + logic + '\nreturn {' + [...names].map(n => 'get ' + n + '(){return ' + n + '}').join(',') + '};})();';

const pages = 'var DOCS={' + Object.keys(docs).map(n => JSON.stringify(n) + ':' + emit(docs[n])).join(',\n') + '};';
const read = f => fs.readFileSync(path.join(SRC, f), 'utf8');
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(path.join(OUT, 'images'), { recursive: true });
// not strict: "with" gives the pages the scope rules of QML
fs.writeFileSync(path.join(OUT, 'cretum.js'), '(function(){\n' + logic + '\n' + read('runtime.js') + '\n' + pages + '\n' + read('demo.js') + '\n' + read('phone.js') + '\n' + read('show.js') + '\n' + read('story.js') + '\n})();\n');
fs.readdirSync(path.join(APP, 'images')).forEach(f => fs.copyFileSync(path.join(APP, 'images', f), path.join(OUT, 'images', f)));
fs.copyFileSync(path.join(APP, 'icon.png'), path.join(OUT, 'icon.png'));
fs.readdirSync(SRC).filter(f => !f.endsWith('.js')).forEach(f => fs.cpSync(path.join(SRC, f), path.join(OUT, f), { recursive: true }));
// the drawn phone from docs/passport, without the metadata some storage adds
const svg = fs.readFileSync(path.join(APP, '..', 'docs', 'passport', 'passport-se.svg'), 'utf8').replace(/<\?xml[^>]*>/, '').replace(/<metadata[\s\S]*?<\/metadata>/g, '').replace(/ xmlns:c2pa="[^"]*"/, '');
// the logo as in tools/make_icons.py: a C of four parts around a coin
function logo() {
  const gap = 7, soft = 5, rad = a => a * Math.PI / 180, at = (r, a) => (96 + r * Math.cos(a)).toFixed(2) + ' ' + (96 + r * Math.sin(a)).toFixed(2);
  const part = ([a, b]) => { const cut = r => Math.asin((gap / 2 + soft) / r), o = 65 - soft, i = 39 + soft; return `<path d="M${at(o, rad(a) + cut(o))}A${o} ${o} 0 0 1 ${at(o, rad(b) - cut(o))}L${at(i, rad(b) - cut(i))}A${i} ${i} 0 0 0 ${at(i, rad(a) + cut(i))}Z"/>`; };
  return `<svg class="logo" viewBox="24 24 144 144" aria-hidden="true"><g fill="#6ec078" stroke="#6ec078" stroke-width="${2 * soft}" stroke-linejoin="round">${[[38, 109], [109, 180], [180, 251], [251, 322]].map(part).join('')}</g><circle cx="96" cy="96" r="16" class="coin"/></svg>`;
}
// what the page loads before it opens, with the sizes for an honest bar
const list = ['cretum.js', 'icon.png'].concat(['images', 'fonts'].flatMap(d => fs.readdirSync(path.join(OUT, d)).filter(f => !f.endsWith('.txt')).map(f => d + '/' + f)));
const load = JSON.stringify(list.map(f => [f, fs.statSync(path.join(OUT, f)).size]));
const link = REPO ? `href="${REPO}"` : 'data-repo aria-disabled="true"';
let html = fs.readFileSync(path.join(SRC, 'index.html'), 'utf8');
[['<!--PHONE-->', svg], ['<!--FINISH-->', require('./src/finish.js')], ['<!--LOGO-->', logo()], ['/*FILES*/', load], ['data-repo', link]].forEach(([a, b]) => { html = html.split(a).join(b); });
fs.writeFileSync(path.join(OUT, 'index.html'), html);
console.log(files.length + ' pages, ' + Math.round(fs.statSync(path.join(OUT, 'cretum.js')).size / 1024) + ' KB, ' + OUT);
