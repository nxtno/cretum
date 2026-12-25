// Cretum for BlackBerry 10, made by nxtno. MIT license.
// Stand-in for the parts of BlackBerry Cascades that the app uses: properties with bindings, signals and the controls,
// drawn with HTML. One pixel of the 1440 x 1440 screen is one CSS pixel, the phone scales the whole screen.

function names(text) { var r = {}; text.split(' ').forEach(function (n) { r[n] = n; }); return r; }
var HorizontalAlignment = names('Left Center Right Fill'), VerticalAlignment = names('Top Center Bottom Fill');
var LayoutOrientation = names('LeftToRight RightToLeft TopToBottom BottomToTop'), FontSize = names('Default XXSmall XSmall Small Medium Large XLarge XXLarge PercentageValue PointValue');
var FontWeight = { Normal: 400, Default: 400, Bold: 700, W100: 100, W300: 300, W400: 400, W500: 600, W700: 700, W900: 900 };
var TextAlign = names('Left Center Right'), ScalingMethod = names('AspectFit AspectFill Fill None'), ScrollAnimation = names('None Smooth Default'), ScrollRole = names('None Main Default');
var FocusPolicy = names('None KeyAndTouch Touch Key Default'), FocusAutoShow = names('None Default'), TouchType = { Down: 0, Move: 1, Up: 2, Cancel: 3 }, TouchPropagationMode = names('PassThrough Full None Default');
var ChromeVisibility = names('Hidden Visible Overlay Default'), SidebarState = names('Hidden VisibleFull VisibleCompact'), SubmitKey = names('Next Done Default Search');
var TextFieldInputMode = names('Default Text NumericPassword NumbersAndPunctuation Url'), DateTimePickerMode = names('Time Date'), TitleBarKind = names('Default FreeForm');
var SystemUiResult = names('ConfirmButtonSelection CancelButtonSelection CustomButtonSelection'), FileType = names('Other Document'), FilePickerMode = names('Picker Saver');
var SystemDefaults = { TextStyles: { BigText: 'XLarge' } };
var Color = { create: function (r, g, b, a) { return a === undefined ? r : 'rgba(' + r * 255 + ',' + g * 255 + ',' + b * 255 + ',' + a + ')'; } };
var ui = { du: function (n) { return n * 12; } };
var SIZES = { Default: 30, XXSmall: 20, XSmall: 22, Small: 26, Medium: 30, Large: 34, XLarge: 41, XXLarge: 52 };

// ---- properties and bindings ----
var active = null, problems = [];
function problem(e) { problems.push(String(e && e.stack || e)); if (window.console) { console.warn(e); } }
var FIRST = { int: 0, real: 0, double: 0, bool: false, string: '' };
var CAST = { int: function (v) { return Math.round(+v) || 0; }, real: function (v) { return +v || 0; }, double: function (v) { return +v || 0; }, bool: Boolean, string: function (v) { return v === undefined || v === null ? '' : String(v); } };

function Prop(name, type, value) { this.name = name; this.type = type; this.v = value; this.cast = CAST[type] || null; this.subs = []; this.binding = null; this.changed = null; this.paint = null; }
Prop.prototype.get = function () {
  if (this.binding && this.binding.waiting) { this.binding.run(); }
  if (active && active.deps.indexOf(this) < 0) { active.deps.push(this); this.subs.push(active); }
  return this.v;
};
Prop.prototype.set = function (v) { if (this.binding) { this.binding.stop(); this.binding = null; } this.put(v); };
Prop.prototype.put = function (v) {
  var i, list;
  if (this.cast) { v = this.cast(v); }
  if (v === this.v && (v === null || typeof v !== 'object')) { return; }
  this.v = v;
  if (this.paint) { this.paint(this.name); }
  for (list = this.subs.slice(), i = 0; i < list.length; i++) { list[i].run(); }
  for (list = this.changed || [], i = 0; i < list.length; i++) { call(list[i], []); }
};
function call(f, args) { var was = active; active = null; try { return f.apply(null, args); } catch (e) { problem(e); } finally { active = was; } }

function Binding(prop, work) { this.prop = prop; this.work = work; this.deps = []; this.waiting = true; this.busy = false; }
Binding.prototype.stop = function () { for (var i = 0; i < this.deps.length; i++) { var s = this.deps[i].subs, n = s.indexOf(this); if (n >= 0) { s.splice(n, 1); } } this.deps = []; };
Binding.prototype.run = function () {
  var was = active, v;
  if (this.busy || this.prop.binding !== this) { return; }
  this.waiting = false; this.busy = true; this.stop(); active = this;
  try { v = this.work(); } catch (e) { active = was; this.busy = false; problem(e); return; }
  active = was; this.busy = false;
  if (this.prop.binding === this) { this.prop.put(v); }
};

// ---- objects ----
function Obj(type) { this.$type = type; this.$props = {}; this.$aliases = {}; this.$parent = null; this.$els = null; this.$made = []; }
Obj.prototype.$add = function (name, type, value) {
  var p = new Prop(name, type, value === undefined ? (type in FIRST ? FIRST[type] : null) : value);
  this.$props[name] = p;
  Object.defineProperty(this, name, { get: function () { return p.get(); }, set: function (v) { p.set(v); }, configurable: true, enumerable: true });
  return p;
};
// finds the property behind a name such as textStyle.color, through all aliases
Obj.prototype.$find = function (name) {
  var o = this, parts = name.split('.'), i;
  for (i = 0; i < parts.length - 1; i++) { o = o[parts[i]]; }
  name = parts[i];
  if (o.$aliases[name]) { return o.$aliases[name](); }
  if (!o.$props[name]) { throw new Error('no property ' + name + ' in ' + o.$type); }
  return o.$props[name];
};
Obj.prototype.$signal = function (name) {
  var list = [], f = function () { for (var i = 0, l = list.slice(); i < l.length; i++) { call(l[i], arguments); } };
  f.connect = function (g) { list.push(g); };
  f.used = function () { return list.length > 0; };
  Object.defineProperty(this, name, { value: f, configurable: true });
};
Obj.prototype.destroy = function () {
  var k;
  for (k in this.$props) { if (this.$props[k].binding) { this.$props[k].binding.stop(); this.$props[k].binding = null; } }
  this.$made.forEach(function (o) { o.destroy(); });
  this.$made = [];
  if (this.el && this.el.parentNode) { this.el.parentNode.removeChild(this.el); }
};
function Group(owner, props) { var g = new Obj('group'), k; for (k in props) { g.$add(k, '', props[k]).paint = owner.$paint; } return g; }

// ---- pages from QML ----
var HAS = Object.prototype.hasOwnProperty;
// The scope of an expression: ids, the object itself, the root of the file, then the file around an inline component.
function scopeOf(self, doc) {
  function find(k) {
    for (var d = doc, o = self; d; o = d.self, d = d.outer) {
      if (HAS.call(d.ids, k)) { return d.ids; }
      if (k in o && k[0] !== '$') { return o; }
      if (d.root && k in d.root && k[0] !== '$') { return d.root; }
    }
    return null;
  }
  return new Proxy({}, { has: function (t, k) { return typeof k === 'string' && k !== 'constructor' && find(k) !== null; },
    get: function (t, k) { return typeof k === 'symbol' ? undefined : find(k)[k]; }, set: function (t, k, v) { find(k)[k] = v; return true; } });
}
var building = 0, laterSets = [], laterHandlers = [], laterBindings = [], laterDone = [];
function finish() {
  var v = laterSets, h = laterHandlers, b, d, i;
  laterSets = []; laterHandlers = [];
  for (i = 0; i < v.length; i++) { v[i](); }   // from the inside to the outside, the value of the outer file wins
  b = laterBindings; laterBindings = [];
  for (i = 0; i < h.length; i++) { h[i](); }
  d = laterDone; laterDone = [];
  for (i = 0; i < b.length; i++) { if (b[i].waiting) { b[i].run(); } }
  for (i = d.length - 1; i >= 0; i--) { call(d[i], []); }
}
function build(node, doc) {
  building++;
  try { return make(node, doc); } finally { if (--building === 0) { finish(); } }
}
function make(node, doc) {
  var o, scope, k;
  if (DOCS[node.t]) { o = make(DOCS[node.t], { ids: {}, root: null, outer: null }); } else { o = TYPES[node.t] ? TYPES[node.t](node, doc) : null; if (!o) { throw new Error('unknown type ' + node.t); } }
  if (!doc.root) { doc.root = o; }
  if (node.id) { doc.ids[node.id] = o; }
  scope = scopeOf(o, doc);
  for (k in node.p) { o.$add(k, node.p[k]); }
  for (k in node.a) { alias(o, k, node.a[k], doc); }
  for (k in node.s) { o.$signal(k); }
  for (k in node.f) { Object.defineProperty(o, k, { value: node.f[k](scope), configurable: true }); }
  (node.k || []).forEach(function (n) { if (node.t === 'ComponentDefinition' || node.t === 'ListItemComponent') { o.$node = n; o.$doc = { ids: {}, root: null, outer: doc, self: o }; } else { var c = make(n, doc); o.$made.push(c); o.$kid(c); } });
  (node.v || []).forEach(function (s) {
    var name = s[0], v = s[2];
    if (s[1] === 0) { laterSets.push(function () { o.$find(name).set(v); }); } else if (s[1] === 1) { laterSets.push(function () { bind(o, name, function () { return v(scope); }); }); } else if (s[1] === 3) { v = make(v, doc); o.$made.push(v); o.$object(name, v); } else { v.map(function (n) { return make(n, doc); }).forEach(function (c) { o.$made.push(c); o.$object(name, c, true); }); }
  });
  (node.h || []).forEach(function (h) {
    laterHandlers.push(function () {
      var f = h[2](scope), parts = h[0].split('.'), last = parts.pop(), t = parts.reduce(function (a, b) { return a[b]; }, o), p;
      if (h[1]) { p = t.$find(last); p.changed = p.changed || []; p.changed.push(f); } else if (last === 'creationCompleted') { laterDone.push(f); } else { t[last].connect(f); }
    });
  });
  return o;
}
function bind(o, name, work) { var p = o.$find(name), b; if (p.binding) { p.binding.stop(); } b = new Binding(p, work); p.binding = b; laterBindings.push(b); }
function alias(o, name, path, doc) {
  var parts = path.split('.');
  function target() { for (var t = doc.ids[parts[0]], i = 1; i < parts.length - 1; i++) { t = t[parts[i]]; } return t; }
  if (parts.length > 1) { o.$aliases[name] = function () { return target().$find(parts[parts.length - 1]); }; }
  Object.defineProperty(o, name, { configurable: true, get: function () { return parts.length > 1 ? target()[parts[parts.length - 1]] : target(); }, set: function (v) { target()[parts[parts.length - 1]] = v; } });
}

// ---- drawing ----
var painting = [], planned = false;
function flush() {
  planned = false;
  for (var n = 0; painting.length && n < 20; n++) {
    var list = painting; painting = [];
    list.forEach(function (o) { o.$dirty = false; o.$draw(); });
    list.forEach(function (o) { if (o.$space) { o.$space(); } });
  }
}
function plan(o) { if (!o.$dirty) { o.$dirty = true; painting.push(o); if (!planned) { planned = true; Promise.resolve().then(flush); } } }
function div(cls, parent) { var e = document.createElement('div'); e.className = cls; if (parent) { parent.appendChild(e); } return e; }
function px(n) { return n + 'px'; }

var VISUAL = { leftMargin: null, rightMargin: null, topMargin: null, bottomMargin: null, leftPadding: 0, rightPadding: 0, topPadding: 0, bottomPadding: 0, horizontalAlignment: null, verticalAlignment: null,
  preferredWidth: 0, preferredHeight: 0, minHeight: 0, background: null, translationX: 0, visible: true, enabled: true, opacity: 1, focusPolicy: '', focusAutoShow: '', touchPropagationMode: '', layoutProperties: null, layout: null, scrollRole: '' };
var NUMBERS = /Margin|Padding|preferred|minH|translation|opacity/;
var usual = 12;    // space Cascades leaves around labels and controls

function visual(type, props, cls) {
  var o = new Obj(type), k;
  o.el = div(cls); o.el.$o = o;
  o.$kids = [];
  o.$paint = function () { plan(o); if (o.$in) { plan(o.$in); } };
  for (k in VISUAL) { o.$add(k, k === 'visible' || k === 'enabled' ? 'bool' : '', VISUAL[k]).paint = o.$paint; }
  for (k in props) { o.$add(k, typeof props[k] === 'string' ? 'string' : typeof props[k] === 'boolean' ? 'bool' : '', props[k]).paint = o.$paint; }
  o.textStyle = Group(o, { color: null, fontWeight: 400, fontSize: 'Default', fontSizeValue: 0, textAlign: '', base: '' });
  o.$signal('touch');
  o.$tap = null; o.$hold = null; o.$keys = null; o.$shortcuts = []; o.$dynamic = [];
  o.requestFocus = function () { focusOn(o); };
  o.$kid = function (c) { o.$put(c); };
  o.$put = function (c) { c.$in = o; o.$kids.push(c); (o.$inner || o.el).appendChild(c.el); o.$paint(); };
  o.$object = function (name, c) {
    if (c.$type === 'TapHandler') { o.$tap = c; } else if (c.$type === 'LongPressHandler') { o.$hold = c; } else if (c.$type === 'TouchKeyboardHandler') { o.$keys = c; } else if (c.$type === 'Shortcut') { o.$shortcuts.push(c); } else if (name === 'layout' || name === 'layoutProperties') { c.$paint = o.$paint; o.$find(name).set(c); } else if (name in o.$props || o.$aliases[name]) { o.$find(name).set(c); } else if (name === 'content') { o.$put(c); }
  };
  o.$draw = function () { box(o); if (o.$look) { o.$look(); } };
  plan(o);
  return o;
}
function textOf(o, e) {
  var t = o.textStyle, size = t.fontSize, s;
  if (t.base && size === 'Default') { size = t.base; }
  s = size === 'PercentageValue' ? SIZES.Medium * t.fontSizeValue / 100 : size === 'PointValue' ? t.fontSizeValue * 5.2 : SIZES[size];
  e.style.fontSize = px(s); e.style.fontWeight = t.fontWeight; e.style.color = t.color || ''; e.style.textAlign = (t.textAlign || 'Left').toLowerCase();
}
var ALIGN = { Left: 'flex-start', Top: 'flex-start', Center: 'center', Right: 'flex-end', Bottom: 'flex-end', Fill: 'stretch' };
function sideways(o) { var l = o.layout; return l && l.$type === 'StackLayout' && (l.orientation === 'LeftToRight' || l.orientation === 'RightToLeft'); }
// size, colour and place of one control inside its parent
function box(o) {
  var s = o.el.style, p = o.$in, h = o.horizontalAlignment, v = o.verticalAlignment, q = o.layoutProperties ? o.layoutProperties.spaceQuota : 0, own = o.$fills;
  var fill = h === 'Fill' || (h === null && own), row = p && p.$type === 'Container' && sideways(p), dock = p && p.layout && p.layout.$type === 'DockLayout';
  s.display = o.visible ? '' : 'none';
  s.opacity = o.opacity; s.background = o.background || ''; s.transform = o.translationX ? 'translateX(' + o.translationX + 'px)' : '';
  s.padding = [o.topPadding, o.rightPadding, o.bottomPadding, o.leftPadding].map(px).join(' ');
  s.width = o.preferredWidth && !(row && q) ? px(o.preferredWidth) : ''; s.height = o.preferredHeight ? px(o.preferredHeight) : ''; s.minHeight = o.minHeight ? px(o.minHeight) : '';
  s.pointerEvents = o.enabled ? '' : 'none';
  if (!p) { return; }
  if (p.$type !== 'Container') { s.flex = '1 1 0'; s.alignSelf = 'stretch'; return; }
  if (dock) { s.flex = ''; s.justifySelf = fill ? 'stretch' : h === 'Center' ? 'center' : h === 'Right' ? 'end' : 'start'; s.alignSelf = v === 'Fill' || (v === null && o.$tall) ? 'stretch' : v === 'Center' ? 'center' : v === 'Bottom' ? 'end' : 'start'; } else {
    s.alignSelf = row ? ALIGN[v || 'Top'] : fill ? 'stretch' : ALIGN[h || 'Left'];
    s.flex = q ? q + (row ? ' 1 0px' : ' 1 auto') : row ? (fill && !o.preferredWidth ? '1 1 auto' : '0 1 auto') : o.$tall ? '1 1 0' : '0 0 auto';
    if (q && !row) { s.flex = q + ' 1 0px'; }
    if (row && o.preferredWidth) { s.flexShrink = 0; }
  }
}

function plain(type, props) { return function () { var o = new Obj(type), k; o.$paint = function () { if (o.$owner) { o.$owner.$paint(); } }; for (k in props) { o.$add(k, '', props[k]); } return o; }; }
function withSignals(type, list, props) { return function () { var o = plain(type, props)(); list.forEach(function (s) { o.$signal(s); }); return o; }; }

var TYPES = {
  StackLayout: function () { var o = new Obj('StackLayout'); o.$add('orientation', '', 'TopToBottom').paint = function () { if (o.$paint) { o.$paint(); } }; return o; },
  StackLayoutProperties: function () { var o = new Obj('StackLayoutProperties'); o.$add('spaceQuota', '', 0); return o; },
  DockLayout: plain('DockLayout', {}), TapHandler: withSignals('TapHandler', ['tapped']), LongPressHandler: withSignals('LongPressHandler', ['longPressed']),
  TouchKeyboardHandler: withSignals('TouchKeyboardHandler', ['touch']), Shortcut: withSignals('Shortcut', ['triggered'], { key: '' }), Option: plain('Option', { text: '' }),
  ActionItem: withSignals('ActionItem', ['triggered'], { title: '', imageSource: '', enabled: true }), ImplicitAnimationController: plain('ImplicitAnimationController', { propertyName: '', enabled: true }),
  ComponentDefinition: function () { var o = new Obj('ComponentDefinition'); o.createObject = function () { o.$doc.ids = {}; return build(o.$node, { ids: {}, root: null, outer: o.$doc.outer, self: o }); }; return o; },
  ListItemComponent: function () { return new Obj('ListItemComponent'); },

  Container: function () {
    var o = visual('Container', {}, 'c');
    o.add = function (c) { o.$put(c); o.$dynamic.push(c); };
    o.removeAll = function () { o.$kids.forEach(function (c) { c.destroy(); }); o.$kids = []; o.$paint(); };
    o.count = function () { return o.$kids.length; };
    o.at = function (i) { return o.$kids[i]; };
    o.$look = function () {
      var s = o.el.style, l = o.layout, side = sideways(o);
      if (!o.visible) { return; }
      s.display = l && l.$type === 'DockLayout' ? 'grid' : 'flex';
      s.flexDirection = side ? (l.orientation === 'RightToLeft' ? 'row-reverse' : 'row') : 'column';
      s.gridTemplate = 'minmax(0,1fr) / minmax(0,1fr)';
      if (l && l.$type === 'DockLayout' && !o.preferredHeight && o.verticalAlignment !== 'Fill') { s.gridTemplate = 'minmax(min-content,1fr) / minmax(0,1fr)'; if (o.horizontalAlignment === null && !o.preferredWidth && !(o.layoutProperties && o.layoutProperties.spaceQuota)) { s.gridTemplate = 'minmax(min-content,1fr) / auto'; } }
    };
    // Between two controls the larger margin counts, at the edges of the container none.
    o.$space = function () {
      var l = o.layout, dock = l && l.$type === 'DockLayout', side = sideways(o), back = side && l.orientation === 'RightToLeft', last = null;
      o.$kids.forEach(function (c) {
        var s = c.el.style, d = c.$gap || 0, a, b;
        function m(x, n) { var v = x[n]; return v === null ? (x.$gap || 0) : v; }
        s.margin = '0';
        if (dock || !c.visible) { return; }
        if (last) {
          a = m(last, side ? (back ? 'leftMargin' : 'rightMargin') : 'bottomMargin'); b = m(c, side ? (back ? 'rightMargin' : 'leftMargin') : 'topMargin');
          s[side ? (back ? 'marginRight' : 'marginLeft') : 'marginTop'] = px(Math.max(a, b));
        }
        last = c;
      });
    };
    return o;
  },
  ScrollView: function () {
    var o = visual('ScrollView', {}, 'scroll');
    o.$fills = true; o.$tall = true; o.$scroller = o.el;
    Object.defineProperty(o, 'viewableArea', { get: function () { return { y: o.el.scrollTop }; } });
    o.scrollToPoint = function (x, y) { flush(); o.el.scrollTop = y; };
    return o;
  },
  Label: function () {
    var o = visual('Label', { text: '', multiline: false }, 'label');
    o.$gap = usual;
    o.autoSize = Group(o, { maxLineCount: 0 });
    o.$look = function () {
      var lines = o.autoSize.maxLineCount;
      if (o.el.textContent !== o.text) { o.el.textContent = o.text; }
      textOf(o, o.el);
      o.el.classList.toggle('one', !o.multiline); o.el.classList.toggle('some', lines > 0);
      if (lines) { o.el.style.webkitLineClamp = lines; if (o.visible) { o.el.style.display = '-webkit-box'; } }
    };
    return o;
  },
  ImageView: function () {
    var o = visual('ImageView', { scalingMethod: '', imageSource: '' }, 'image'), img = null;
    o.$canvas = function (c) { o.el.textContent = ''; o.el.appendChild(c); img = null; };
    o.$look = function () {
      if (o.imageSource) { if (!img) { img = document.createElement('img'); img.alt = ''; img.draggable = false; o.el.appendChild(img); } var src = o.imageSource.replace('asset:///', ''); if (img.getAttribute('src') !== src) { img.setAttribute('src', src); } } else if (img) { o.el.textContent = ''; img = null; }
      o.el.classList.toggle('fit', o.scalingMethod === 'AspectFit');
    };
    return o;
  },
  Divider: function () { var o = visual('Divider', {}, 'divider'); o.$fills = true; o.$gap = usual; return o; },
  ProgressIndicator: function () {
    var o = visual('ProgressIndicator', { fromValue: 0, toValue: 1, value: 0 }, 'progress'), bar = div('', o.el);
    o.$fills = true; o.$gap = usual;
    o.$look = function () { bar.style.width = 100 * (o.value - o.fromValue) / ((o.toValue - o.fromValue) || 1) + '%'; };
    return o;
  },
  Button: function () {
    var o = visual('Button', { text: '' }, 'button'); o.$gap = usual; o.$signal('clicked');
    o.$tap = { tapped: function () { o.clicked(); } };
    o.$look = function () { o.el.textContent = o.text; };
    return o;
  },
  ToggleButton: function () {
    var o = visual('ToggleButton', { checked: false }, 'toggle'); div('', o.el); o.$gap = usual;
    o.$tap = { tapped: function () { o.checked = !o.checked; } };
    o.$look = function () { o.el.classList.toggle('on', o.checked); };
    return o;
  },
  SegmentedControl: function () {
    var o = visual('SegmentedControl', { selectedIndex: 0 }, 'segments'), opts = [];
    o.$fills = true; o.$gap = usual;
    o.count = function () { return opts.length; }; o.at = function (i) { return opts[i]; };
    o.$kid = function (c) {
      var e = div('segment', o.el), n = opts.length;
      opts.push(c); c.$props.text.paint = o.$paint;
      e.$o = { el: e, enabled: true, $in: o, $tap: { tapped: function () { o.selectedIndex = n; } } };
    };
    o.$look = function () { opts.forEach(function (c, i) { o.el.children[i].textContent = c.text; o.el.children[i].classList.toggle('on', i === o.selectedIndex); }); };
    return o;
  },
  TextField: function () {
    var o = visual('TextField', { text: '', hintText: '', inputMode: '', backgroundVisible: true, maximumLength: 0 }, 'field'), e = document.createElement('input');
    o.$fills = true; o.$gap = usual; o.$input = e; e.type = 'text'; e.autocomplete = 'off'; e.spellcheck = false; o.el.appendChild(e);
    o.$signal('textChanging');
    o.input = Group(o, { submitKey: '' }); o.input.$signal('submitted');
    o.$look = function () {
      if (e.value !== o.text && !o.$typing) { e.value = o.text; }
      e.placeholder = o.hintText; e.type = o.inputMode === 'NumericPassword' ? 'password' : 'text'; e.disabled = !o.enabled;
      e.setAttribute('aria-label', o.hintText); textOf(o, e);
    };
    // while typing the own text is only updated at the end, like on the phone
    e.addEventListener('input', function () { o.$typed = true; o.textChanging(e.value); });
    function commit() { if (o.$typed) { o.$typed = false; if (o.text !== e.value) { o.text = e.value; } } }
    o.$commit = commit;
    e.addEventListener('blur', commit);
    e.addEventListener('focus', function () { focused = o; });
    e.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); o.$submit(); } });
    o.$submit = function () { commit(); if (o.input.submitted.used()) { o.input.submitted(); } else { e.blur(); } };
    o.$props.text.paint = function () { if (e.value !== o.$props.text.v) { e.value = o.$props.text.v; } o.$typed = false; };
    return o;
  },
  DateTimePicker: function () {
    var o = visual('DateTimePicker', { title: '', mode: '', value: null, minuteInterval: 5, expanded: false }, 'picker'), t = div('label', o.el), row = div('wheels', o.el), parts;
    o.$fills = true; o.$gap = usual;
    function step(h, m) { return { tapped: function () { var d = new Date(o.value.getTime()); if (h) { d.setHours((d.getHours() + h + 24) % 24); } else { d.setMinutes((d.getMinutes() + m + 60) % 60); } o.value = d; } }; }
    parts = [[1, 0], [0, 5]].map(function (p) {
      var w = div('wheel', row), up = div('turn', w), n = div('number', w), down = div('turn', w);
      up.textContent = '+'; down.textContent = '\u2212';
      up.$o = { el: up, enabled: true, $in: o, $tap: step(p[0], p[1]) }; down.$o = { el: down, enabled: true, $in: o, $tap: step(-p[0], -p[1]) };
      return n;
    });
    o.$look = function () { var d = o.value; t.textContent = o.title; o.el.style.opacity = o.enabled ? 1 : 0.4; if (d) { parts[0].textContent = ('0' + d.getHours()).slice(-2); parts[1].textContent = ('0' + d.getMinutes()).slice(-2); } };
    return o;
  },
  ArrayDataModel: function () {
    var o = new Obj('ArrayDataModel'), d = [];
    function tell() { if (o.$list) { o.$list.$fill(d); } }
    o.clear = function () { d = []; tell(); }; o.append = function (x) { d.push(x); tell(); }; o.data = function (i) { return d[i[0]]; }; o.size = function () { return d.length; };
    return o;
  },
  ListView: function () {
    var o = visual('ListView', { dataModel: null }, 'scroll list'), item = null, rows = [], due = false;
    o.$fills = true; o.$tall = true; o.$scroller = o.el; o.$signal('triggered');
    var object = o.$object;
    o.$object = function (name, c) { if (name === 'listItemComponents') { item = c; } else { object(name, c); if (name === 'dataModel') { c.$list = o; } } };
    o.$fill = function () { due = true; o.$paint(); };
    o.$look = function () {
      if (!due) { return; }
      due = false; rows.forEach(function (r) { r.destroy(); }); rows = []; o.el.scrollTop = 0;
      for (var i = 0; i < o.dataModel.size(); i++) { row(i); }
    };
    function row(i) {
      var ctx = { ListItemData: o.dataModel.data([i]) }, r = build(item.$node, { ids: {}, root: null, self: o, outer: { ids: ctx, root: null, outer: item.$doc.outer, self: o } });
      r.ListItem = { view: o }; r.$in = o; rows.push(r); o.el.appendChild(r.el);
      r.$tap = { tapped: function () { o.triggered([i]); } };
    }
    o.scrollToItem = function (p) { flush(); if (rows[p[0]]) { o.el.scrollTop = rows[p[0]].el.offsetTop; } };
    return o;
  },
  StandardListItem: function () {
    var o = visual('StandardListItem', { title: '', description: '', status: '' }, 'item'), l = div('', o.el), a = div('label one title', l), b = div('label one detail', l), c = div('label status', o.el);
    o.$draw = function () { a.textContent = o.title; b.textContent = o.description; c.textContent = o.status; };
    return o;
  },

  TitleBar: function () { var o = new Obj('TitleBar'); ['title', 'dismissAction', 'acceptAction', 'kind'].forEach(function (k) { o.$add(k, '', null); }); o.$object = function (n, c) { o[n] = c; }; return o; },
  Page: function () {
    var o = visual('Page', { titleBar: null, actionBarVisibility: '', content: null }, 'page'), bar = div('titlebar', o.el), inner = div('inside', o.el), foot = div('actionbar', o.el), b;
    o.$fills = true; o.$inner = inner; o.$actions = [];
    function key(cls, get) { var e = div(cls, bar); e.$o = { el: e, enabled: true, $in: o, $tap: { tapped: function () { document.activeElement.blur(); get().triggered(); } } }; return e; }
    b = { left: key('dismiss', function () { return o.titleBar.dismissAction; }), title: div('name', bar), right: key('accept', function () { return o.titleBar.acceptAction; }) };
    var object = o.$object;
    o.$object = function (n, c) { if (n === 'titleBar') { o.titleBar = c; for (var k in c.$props) { c.$props[k].paint = o.$paint; } ['dismissAction', 'acceptAction'].forEach(function (a) { if (c[a]) { c[a].$props.title.paint = o.$paint; } }); } else if (n === 'actions') { o.$actions.push(c); c.$props.title.paint = o.$paint; } else { object(n, c); } };
    o.$draw = function () {
      var t = o.titleBar, hidden = o.actionBarVisibility === 'Hidden', sheet = !o.$nav && !o.$tab;
      o.el.style.display = o.visible ? '' : 'none';
      bar.style.display = t ? '' : 'none';
      if (t) {
        b.title.textContent = t.title; bar.classList.toggle('asks', !!(t.dismissAction || t.acceptAction));
        ['left', 'right'].forEach(function (s) { var a = s === 'left' ? t.dismissAction : t.acceptAction; b[s].textContent = a ? a.title : ''; });
      }
      foot.style.display = hidden || sheet ? 'none' : ''; foot.textContent = '';
      if (!hidden && !sheet) {
        // under the thumb: the menu, or the way back on a page that was opened from another one
        action(foot, 'images/bar_menu_dark.png', '', o.$back ? 'back' : 'menu', function () { if (o.$back) { o.$back(); } else { tabs.sidebarState = 'VisibleFull'; } });
        var mid = div('mid', foot);
        o.$actions.forEach(function (a) { action(mid, a.imageSource.replace('asset:///', ''), a.title, '', function () { a.triggered(); }); });
      }
    };
    function action(to, image, title, cls, work) {
      var e = div('action ' + cls, to), i;
      if (cls === 'back') { div('arrow', e); } else { i = document.createElement('img'); i.src = image; i.alt = title || 'Menu'; i.draggable = false; e.appendChild(i); }
      if (title) { div('', e).textContent = title; }
      e.$o = { el: e, enabled: true, $in: o, $tap: { tapped: work } };
    }
    return o;
  },
  NavigationPane: function () {
    var o = visual('NavigationPane', {}, 'nav'), below = null, top = null;
    o.$signal('popTransitionEnded'); o.$signal('pushTransitionEnded');
    o.$kid = function (c) { below = c; c.$nav = o; c.$in = o; o.el.appendChild(c.el); };
    o.push = function (p) { top = p; p.$nav = o; p.$in = o; p.$back = o.pop; o.el.appendChild(p.el); plan(p); slide(p.el, 'from-right', function () { o.pushTransitionEnded(p); }); };
    o.pop = function () { var p = top; if (p) { top = null; slide(p.el, 'to-right', function () { o.popTransitionEnded(p); }); } };
    o.$back = function () { if (top) { o.pop(); return true; } return false; };
    return o;
  },
  Tab: function () { var o = new Obj('Tab'); o.$add('title', 'string'); o.$add('imageSource', 'string'); o.$add('content', ''); o.$kid = function (c) { c.$tab = o; o.content = c; }; return o; },
  TabbedPane: function () {
    var o = visual('TabbedPane', { showTabsOnActionBar: false, sidebarState: 'Hidden', activeTab: null }, 'tabs'), list = [], shade, side, shown = null;
    tabs = o; o.$signal('activePaneTransitionEnded');
    o.count = function () { return list.length; }; o.at = function (i) { return list[i]; }; o.indexOf = function (t) { return list.indexOf(t); };
    o.$kid = function (t) { list.push(t); if (list.length === 1) { o.activeTab = t; } t.content.el.style.display = 'none'; t.content.$props.visible.v = false; t.content.$in = o; o.el.appendChild(t.content.el); };
    shade = div('sidebar', o.el); shade.$o = { el: shade, enabled: true, $in: null, $tap: { tapped: function () { o.sidebarState = 'Hidden'; } } }; side = div('entries', shade);
    o.$draw = function () {
      var t = o.activeTab;
      if (t !== shown) { list.forEach(function (x) { x.content.visible = x === t; }); shown = t; setTimeout(function () { o.activePaneTransitionEnded(t.content); }, 0); }
      shade.classList.toggle('open', o.sidebarState !== 'Hidden');
      if (o.sidebarState !== 'Hidden') {
        side.textContent = '';
        list.forEach(function (x) {
          var e = div('entry' + (x === t ? ' on' : ''), side), i = document.createElement('img'); i.src = x.imageSource.replace('asset:///', ''); i.alt = ''; i.draggable = false; e.appendChild(i); div('', e).textContent = x.title;
          e.$o = { el: e, enabled: true, $in: null, $tap: { tapped: function () { o.activeTab = x; o.sidebarState = 'Hidden'; } } };
        });
      }
    };
    return o;
  },
  Sheet: function () {
    var o = new Obj('Sheet'), layer = null, open = false; o.$add('content', ''); o.$add('peekEnabled', 'bool', true); o.$signal('opened'); o.$signal('closed');
    o.$object = function (n, c) { if (n === 'content') { o.content = c; } };
    o.open = function () { if (open) { return; } open = true; if (focused && focused.$input) { focused.$input.blur(); } layer = div('layer sheet', screen); layer.$sheet = o; layer.appendChild(o.content.el); plan(o.content); slide(layer, 'from-below', function () { o.opened(); }); };
    o.close = function () { if (!open) { return; } open = false; var l = layer; if (l.contains(document.activeElement)) { document.activeElement.blur(); } slide(l, 'to-below', function () { if (l.parentNode) { l.parentNode.removeChild(l); } o.closed(); }); };
    return o;
  },
  Dialog: function () {
    var o = new Obj('Dialog'), layer = div('layer'), open = false; o.$signal('opened'); o.$signal('closed'); o.$in = null;
    o.$kid = function (c) { layer.appendChild(c.el); c.$root = true; };
    o.open = function () { if (!open) { open = true; if (focused && focused.$input) { focused.$input.blur(); } screen.appendChild(layer); flush(); setTimeout(function () { if (open) { o.opened(); } }, 0); } };
    o.close = function () { if (open) { open = false; screen.removeChild(layer); setTimeout(o.closed, 0); } };
    return o;
  },
  TranslateTransition: function () { return glide('translationX', 'toX'); }, FadeTransition: function () { return glide('opacity', 'toOpacity'); },
  SystemToast: function () { var o = new Obj('SystemToast'); o.$add('body', 'string'); o.show = function () { toast(o.body); }; return o; },
  SystemDialog: function () {
    var o = new Obj('SystemDialog'); ['title', 'body'].forEach(function (k) { o.$add(k, 'string'); }); o.$signal('finished'); o.$paint = null;
    ['confirmButton', 'customButton', 'cancelButton'].forEach(function (k) { o[k] = Group(o, { label: k === 'customButton' ? '' : k === 'cancelButton' ? 'Cancel' : 'OK' }); });
    o.show = function () {
      var layer = div('layer ask', screen), b = div('question', layer), row; layer.$ask = function () { end('CancelButtonSelection'); };
      div('head', b).textContent = o.title; div('text', b).textContent = o.body; row = div('answers', b);
      function end(r) { if (layer.parentNode) { screen.removeChild(layer); o.finished(r); } }
      [['cancelButton', 'CancelButtonSelection'], ['customButton', 'CustomButtonSelection'], ['confirmButton', 'ConfirmButtonSelection']].forEach(function (k) {
        if (o[k[0]].label) { var e = div('answer', row); e.textContent = o[k[0]].label; e.$o = { el: e, enabled: true, $in: null, $tap: { tapped: function () { end(k[1]); } } }; }
      });
    };
    return o;
  },
  // the browser's own choice of files, only the text of the file is read
  FilePicker: function () {
    var o = plain('FilePicker', { title: '', type: '', mode: '', filter: null, directories: null })(); o.$signal('fileSelected');
    o.open = function () { var e = document.createElement('input'); e.type = 'file'; e.accept = '.json'; e.onchange = function () { var r = new FileReader(); r.onload = function () { storage.$disk['/' + e.files[0].name] = String(r.result); o.fileSelected(['/' + e.files[0].name]); }; if (e.files[0]) { r.readAsText(e.files[0]); } }; e.click(); };
    return o;
  },
  SceneCover: function () { var o = new Obj('SceneCover'); o.$add('content', ''); o.$object = function (n, c) { if (n === 'content') { o.content = c; } }; return o; }
};
Obj.prototype.$object = function (name, c) { if (this.$props[name]) { this[name] = c; } };
Obj.prototype.$kid = function () {};

// ---- movement ----
var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
function slide(e, cls, done) { flush(); if (calm) { setTimeout(done, 0); return; } e.classList.add(cls); setTimeout(function () { e.classList.remove(cls); done(); }, 220); }
function glide(prop, to) {
  var o = new Obj('Transition'), run = 0; o.$add('target', ''); o.$add('duration', '', 250); o.$add(to, ''); o.$signal('ended');
  o.stop = function () { run++; };
  o.play = function () {
    var id = ++run, t = o.target, from = t[prop], goal = o[to], start = 0, time = calm ? 1 : o.duration;
    function step(now) { if (id !== run) { return; } start = start || now; var x = Math.min(1, (now - start) / time); t[prop] = from + (goal - from) * (1 - Math.pow(1 - x, 3)); if (x < 1) { requestAnimationFrame(step); } else { o.ended(); } }
    requestAnimationFrame(step);
  };
  return o;
}
function toast(text) { var e = div('toast', screen); div('', e).textContent = text; setTimeout(function () { if (e.parentNode) { e.parentNode.removeChild(e); } }, 2600); }

// ---- the phone around the app ----
var tabs = null, focused = null, screen = null;
function focusOn(o) {
  focused = o;
  if (o.$input) { flush(); o.$input.focus({ preventScroll: true }); } else if (document.activeElement && document.activeElement.tagName === 'INPUT' && screen.contains(document.activeElement)) { document.activeElement.blur(); focused = o; }
}
var Application = new Obj('Application');
['awake', 'asleep', 'thumbnail', 'fullscreen', 'sceneChanged'].forEach(function (s) { Application.$signal(s); });
Application.setCover = function (c) { Application.cover = c; };

var device = new Obj('device');
device.$add('leftHanded', 'bool'); device.$add('dark', 'bool'); device.$add('lang', 'string', 'de'); device.$add('rtl', 'bool');
(function () { var b = new Binding(device.$props.rtl, function () { return device.lang === 'ar'; }), opts = {}; device.$props.rtl.binding = b; b.run(); device.option = function (n, d) { return n in opts ? opts[n] : d; }; device.setOption = function (n, v) { opts[n] = v; }; })();

// Files only live in the memory of this page.
var storage = new Obj('storage');
storage.$disk = {}; storage.$signal('saved');
storage.folder = function (a) { return a; };
storage.ready = function () { return true; };
storage.load = function (a, n) { return storage.$disk[a + '/' + n] || ''; };
storage.loadFile = function (p) { return storage.$disk[p] || ''; };
storage.save = function (a, n, t) { storage.$disk[a + '/' + n] = t; return true; };
storage.saveLater = function (a, n, t) { storage.save(a, n, t); setTimeout(function () { storage.saved(a, n, true); }, 50); };
storage.remove = function (a, n) { return delete storage.$disk[a + '/' + n]; };
storage.list = function (a, p) { var end = p.replace('*', ''); return Object.keys(storage.$disk).filter(function (k) { return k.indexOf(a + '/') === 0 && k.slice(-end.length) === end; }).map(function (k) { return k.slice(a.length + 1); }).sort(); };

var reminder = new Obj('reminder');
reminder.$signal('scheduled'); reminder.$signal('opened');
reminder.setTexts = function (t, b) { reminder.$title = t; reminder.$body = b; };
reminder.setDone = function () {};
reminder.schedule = function () { reminder.scheduled(true, ''); };
reminder.postNow = function () { setTimeout(function () { hub(reminder.$title, reminder.$body); }, 600); return true; };
function hub(title, body) {
  var e = div('hub', screen); div('t', e).textContent = title; div('b', e).textContent = body;
  function gone() { if (e.parentNode) { e.parentNode.removeChild(e); } }
  e.$o = { el: e, enabled: true, $in: null, $tap: { tapped: function () { gone(); reminder.opened(); } } }; setTimeout(gone, 6000);
}

// the same drawings as src/donut.cpp
var donut = {
  paint: function (view, size, ratio, color, mark, track, markColor) {
    var c = document.createElement('canvas'), g = c.getContext('2d'), w = size * 0.055, r = size / 2 - w, m = size / 2;
    c.width = c.height = size; g.lineWidth = w; g.strokeStyle = track; g.beginPath(); g.arc(m, m, r, 0, 7); g.stroke();
    ratio = Math.max(0, Math.min(1, ratio));
    if (ratio > 0) { g.strokeStyle = color; g.beginPath(); g.arc(m, m, r, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * ratio); g.stroke(); }
    if (mark > 0 && mark < 1) { g.translate(m, m); g.rotate(2 * Math.PI * mark); g.strokeStyle = markColor; g.lineWidth = size * 0.02; g.beginPath(); g.moveTo(0, -m); g.lineTo(0, -m + 2 * w); g.stroke(); }
    view.$canvas(c);
  },
  paintLines: function (view, width, height, lines) {
    var c = document.createElement('canvas'), g = c.getContext('2d'), b = 10, w = width - 2 * b, h = height - 2 * b;
    c.width = width; c.height = height;
    lines.forEach(function (l) {
      var x1 = b + l[0] * w, y1 = b + l[1] * h, x2 = b + l[2] * w, y2 = b + l[3] * h;
      g.lineWidth = l[5]; g.strokeStyle = g.fillStyle = l[4]; g.lineCap = l[6] ? 'butt' : 'round'; g.setLineDash(l[6] ? [4 * l[5], 2 * l[5]] : []);
      g.beginPath();
      if (x1 === x2 && y1 === y2) { g.arc(x1, y1, l[5] / 2, 0, 7); g.fill(); } else { g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); }
    });
    view.$canvas(c);
  }
};
