# Cretum for BlackBerry 10, made by nxtno. MIT license.
"""Runs the app's QML with simple stand-ins for the Cascades types: finds runtime errors in functions and signals (no look)."""
import fnmatch, os, re, shutil, sys, json
HERE = os.path.dirname(os.path.abspath(__file__))
os.environ['QT_QPA_PLATFORM'] = 'offscreen'
APP = os.path.join(HERE, '..', '..', 'assets'); OUT = os.environ.get('KAKEIBO_SIM_OUT', '/tmp/kakeibo-ui-sim') + ''.join('-' + a for a in sys.argv[2:3])   # languages may run at the same time
SDK = sys.argv[1]; shutil.rmtree(OUT, ignore_errors=True); os.makedirs(OUT + '/app')
q = open(SDK + '/cascades/plugins.qmltypes').read() + open(SDK + '/system.1/plugins.qmltypes').read() + open(SDK + '/cascades/pickers.1/plugins.qmltypes').read()
base = '''property var ui: ({du: function(x){return x*12}})
 property real leftMargin; property real rightMargin; property real topMargin; property real bottomMargin
 property real leftPadding; property real rightPadding; property real topPadding; property real bottomPadding
 property int horizontalAlignment; property int verticalAlignment; property var layoutProperties; property var layout
 property list<QtObject> gestureHandlers; property list<QtObject> eventHandlers; property list<QtObject> keyListeners; property int focusPolicy; property int focusAutoShow; property list<QtObject> attachedObjects; property list<QtObject> actions; property var shortcuts
 property real preferredWidth; property real preferredHeight; property real minHeight; property var background
 signal touch(var event); property real translationX; property int touchPropagationMode; property bool visible: true; property bool enabled: true; property real opacity: 1; property var textStyle_color; property var parentC: null
 property XTs textStyle: XTs {}
 property XAs autoSize: XAs {}
 property XIn input: XIn {}
 property int asked: 0; function requestFocus() { asked++; Application.focused = this }'''
kids = '''default property list<QtObject> controls; property var arr: []
 function add(c) { if (!c) throw "null"; arr.push(c) } function removeAll() { arr = [] }
 function count() { return controls.length + arr.length } function at(i) { return i < controls.length ? controls[i] : arr[i - controls.length] }'''
T = {
 'Container': kids, 'ScrollView': 'default property var content; property int scrollRole; property var viewableArea: ({y: 0}); function scrollToPoint(x,y,a) { if (a===undefined) throw "enum"; viewableArea = {y: y} }',
 'Page': 'default property var content; property var titleBar; property int actionBarVisibility', 'Tab': 'default property var content; property string title; property var imageSource',
 'NavigationPane': 'default property var content; property var pushed: null; property var top: content; signal popTransitionEnded(var page); signal pushTransitionEnded(var page); function push(p) { if (!p) throw "null"; pushed = p; top = p; pushTransitionEnded(p) } function pop() { var p = pushed; pushed = null; top = content; popTransitionEnded(p) }',
 'TabbedPane': 'default property list<QtObject> tabs; property bool showTabsOnActionBar; property int sidebarState; property var activeTab: tabs[0]; signal activePaneTransitionEnded(var p); onActiveTabChanged: activePaneTransitionEnded(activeTab); function count() { return tabs.length } function at(i) { return tabs[i] } function indexOf(t) { for (var i = 0; i < tabs.length; i++) if (tabs[i] === t) return i; return -1 }',
 'FreeFormTitleBarKindProperties': 'default property var content', 'TouchKeyboardHandler': '', 'KeyListener': 'signal keyPressed(var event)',
 'TitleBar': 'property int kind; property var kindProperties; property string title; property var dismissAction; property var acceptAction', 'ActionItem': 'property string title; property var imageSource; signal triggered()',
 'Label': 'property string text; property bool multiline', 'Button': 'property string text; property var color; signal clicked()',
 'TextField': 'property string text; property string hintText; property int inputMode; property bool backgroundVisible; property int maximumLength; signal textChanging(string text)', 'Header': 'property string title',
 'Divider': '', 'ProgressIndicator': 'property real fromValue; property real toValue; property real value', 'ImageView': 'property int scalingMethod; property var imageSource',
 'StackLayout': 'property int orientation', 'StackLayoutProperties': 'property real spaceQuota', 'DockLayout': '', 'TapHandler': 'signal tapped(var event)', 'LongPressHandler': 'signal longPressed(var event)', 'Shortcut': 'property string key; signal triggered()',
 'Dialog': 'default property var content; property bool isOpen: false; signal opened(); signal closed(); function open() { if (!isOpen) { isOpen = true; opened() } } function close() { if (isOpen) { isOpen = false; closed() } }',
 'ImplicitAnimationController': 'property string propertyName', 'TranslateTransition': 'property var target; property real toX; property int duration; signal ended(); function stop() {} function play() { target.translationX = toX; ended() }',
 'FadeTransition': 'property var target; property real toOpacity; property int duration; signal ended(); function stop() {} function play() { target.opacity = toOpacity; ended() }',
 'Sheet': 'property var content; property bool peekEnabled; property bool isOpen: false; signal opened(); signal closed(); function open() { isOpen = true; opened() } function close() { isOpen = false; closed() }',
 'ComponentDefinition': 'default property Component content; function createObject(p) { var o = content.createObject(p || null); if (!o) throw content.errorString(); return o }',
 'ListView': 'property var dataModel; property list<QtObject> listItemComponents; property int scrollRole; property int shownRow: -1; function scrollToItem(p, a) { if (a === undefined) throw "enum"; shownRow = p[0] } signal triggered(var indexPath)',
 'ArrayDataModel': 'property var d: []; function clear() { d = [] } function append(x) { d.push(x) } function data(i) { return d[i[0]] } function size() { return d.length }',
 'ListItemComponent': 'default property Component content', 'StandardListItem': 'property string title; property string description; property string status',
 'SystemPrompt': 'property string title; property string body; property int shown: 0; property string typed; property SystemXB confirmButton: SystemXB {} property SystemXB cancelButton: SystemXB {} property QtObject inputField: QtObject { property string defaultText; property string emptyText; property int maximumLength } signal finished(int value); function show() { shown++ } function inputFieldTextEntry() { return typed }',
 'SystemDialog': 'property string title; property string body; property int shown: 0; property SystemXB confirmButton: SystemXB {} property SystemXB cancelButton: SystemXB {} property SystemXB customButton: SystemXB {} signal finished(int value); function show() { shown++ }',
 'DateTimePicker': 'property string title; property int mode; property var value; property int minuteInterval; property bool expanded',
 'SceneCover': 'property var content', 'ToggleButton': 'property bool checked: false',
 'SegmentedControl': 'default property list<QtObject> options; property int selectedIndex: 0; function count() { return options.length } function at(i) { return options[i] }', 'Option': 'property string text', 'SystemToast': 'property string body; function show() { console.log("TOAST " + body) }',
 'FilePicker': 'property string title; property int type; property int mode; property var filter; property var directories; signal fileSelected(var selectedFiles); function open() {}',
}
mod = {'bb/cascades': [], 'bb/system': [], 'bb/cascades/pickers': []}
def put(name, text, single=False):
    m = 'bb/system' if name.startswith('System') else ('bb/cascades/pickers' if name.startswith('File') else 'bb/cascades')
    os.makedirs(f'{OUT}/{m}', exist_ok=True); open(f'{OUT}/{m}/{name}.qml', 'w').write(('pragma Singleton\n' if single else '') + 'import QtQml\nQtObject {\n' + text + '\n}\n')
    mod[m].append(('singleton ' if single else '') + f'{name} 1.0 {name}.qml')
for n, b in {'XTs': 'property var color; property var fontWeight; property var fontSize; property var fontSizeValue; property var textAlign', 'XAs': 'property int maxLineCount', 'XIn': 'property var submitKey; signal submitted()', 'SystemXB': 'property string label'}.items(): put(n, b)
for n, b in T.items(): put(n, b if n[:4] in ('Syst', 'File') else base + '\n' + b)
for e in 'DateTimePickerMode FontSize FontWeight TextFieldInputMode VisualStyle HorizontalAlignment VerticalAlignment LayoutOrientation SubmitKey TextAlign ScalingMethod ScrollAnimation ScrollRole SystemUiResult FileType FilePickerMode TouchType FocusPolicy FocusAutoShow TitleBarKind SidebarState ChromeVisibility TouchPropagationMode'.split():
    b = re.search(r'name: "bb::(?:cascades|system|cascades::pickers)::%s"(.*?)\n    }' % e, q, re.S).group(1)
    put(e, 'enum T { ' + ', '.join(sorted(set(re.findall(r'"(\w+)": -?\d+', b)))) + ' }')
put('Color', 'function create(s, g, b, a) { if (a !== undefined) return "rgba(" + s * 255 + "," + g * 255 + "," + b * 255 + "," + a + ")"; if (!/^#[0-9A-F]{6}$/i.test(s)) throw "color " + s; return s }', True)
put('Application', 'property var focused; property var cover; function setCover(c) { if (!c) throw "null"; cover = c } signal awake(); property int style: -1; property var themeSupport: ({setVisualStyle: function(s) { if (s === undefined) throw "enum"; style = s }}); property int minimized: 0; function minimize() { minimized++ } signal thumbnail(); signal asleep(); signal fullscreen(); signal sceneChanged(var scene)', True)
for m, l in mod.items(): open(f'{OUT}/{m}/qmldir', 'w').write('module ' + m.replace('/', '.') + '\n' + '\n'.join(l) + '\n')
for f in os.listdir(APP):
    if f.endswith(('.qml', '.js')):
        s = open(f'{APP}/{f}').read(); s = re.sub(r'(import bb[\w.]*) [\d.]+', r'\1', s)
        s = re.sub(r'\n[^\n]*(ActionBar\.placement|textStyle\.base)[^\n]*', lambda m: '\n' + ('    Label {}'*0), s) if '; textStyle.base' not in s else re.sub(r';? ?(ActionBar\.placement: [\w.]+|textStyle\.base: SystemDefaults\.TextStyles\.\w+)', '', s)
        s = s.replace('onCreationCompleted', 'Component.onCompleted').replace('import bb.cascades\n', 'import bb.cascades\nimport QtQml\n', 1); s = re.sub(r'\n( *Container \{\n)', r'\n\1', s); open(f'{OUT}/app/{f}', 'w').write(s)
from PySide6.QtCore import QObject, Slot, Signal, Property, QUrl, QCoreApplication, qInstallMessageHandler
from PySide6.QtQml import QQmlEngine, QQmlComponent
bad = []
def log(t, c, m): 
    if 'is not a function' in m or 'Error' in m or 'Cannot' in m or 'Unable' in m or 'non-existent' in m or 'loop' in m: bad.append(m)
    if 'Parameter' not in m: print(m)
qInstallMessageHandler(log)
class Storage(QObject):
    f = {}; full = False; card = False; cardFull = False; saved = Signal(str, str, bool)
    @Slot(str, str, result=str)
    def load(self, a, n): return self.f.get(a + n, '')
    @Slot(str, result=str)
    def loadFile(self, p): return self.f.get(p, '') or self.f.get(p.replace('/', '', 1), '')
    @Slot(str, str, str, result=bool)
    def save(self, a, n, t):
        if self.full or (a == 'sdcard' and (self.cardFull or not self.card)): return False
        self.f[a + n] = t; return True
    @Slot(str, str, str)
    def saveLater(self, a, n, t): self.saved.emit(a, n, self.save(a, n, t))
    @Slot(str, result=bool)
    def ready(self, a): return a != 'sdcard' or self.card
    @Slot(str, result=str)
    def folder(self, a): return a
    @Slot(bool, bool)
    def insertCard(self, on, full): Storage.card = on; Storage.cardFull = full
    @Slot(bool)
    def fill(self, on): Storage.full = on   # the phone has no space left
    @Slot(str, str, result='QVariantList')
    def list(self, a, p): return sorted(k[len(a):] for k in self.f if k.startswith(a) and fnmatch.fnmatch(k[len(a):], p)) if self.ready(a) else []
    @Slot(str, str, result=bool)
    def remove(self, a, n): return self.f.pop(a + n, None) is not None
class Device(QObject):
    changed = Signal(); left = False; darkChanged = Signal(); night = False
    def getDark(self): return self.night
    def putDark(self, v): self.night = v; self.darkChanged.emit()
    def get(self): return self.left
    def put(self, v): self.left = v; self.changed.emit()
    langChanged = Signal(); language = 'de'
    def getLang(self): return self.language
    def putLang(self, v): self.language = v; self.langChanged.emit()
    def getRtl(self): return self.language == 'ar'
    options = {}
    @Slot(str, int, result=int)
    def option(self, n, d): return self.options.get(n, d)
    @Slot(str, int)
    def setOption(self, n, v): self.options[n] = v
    leftHanded = Property(bool, get, put, notify=changed); dark = Property(bool, getDark, putDark, notify=darkChanged)
    lang = Property(str, getLang, putLang, notify=langChanged); rtl = Property(bool, getRtl, notify=langChanged)
class Donut(QObject):
    n = 0
    @Slot(QObject, int, float, str, float, str, str)
    def paint(self, v, s, r, c, m, t, k): Donut.n += 1; assert v is not None and t and k
    @Slot(QObject, int, int, 'QVariantList')
    def paintLines(self, v, w, h, lines):
        assert v is not None and lines and all(len(x) == 7 and x[4].startswith('#') for x in lines); Donut.lines = lines
class Reminder(QObject):
    scheduled = Signal(bool, str); opened = Signal(); calls = []; texts = []; day = -1; accept = True
    @Slot(bool, int)
    def schedule(self, on, minutes): self.calls.append([on, minutes]); self.scheduled.emit(self.accept or not on, '' if self.accept or not on else '2-2-2-5')
    @Slot(str, str)
    def setTexts(self, t, b): assert t and b; Reminder.texts = [t, b]
    @Slot(int)
    def setDone(self, day): Reminder.day = day
    @Slot(result=bool)
    def postNow(self): return self.accept
    closed = 0
    @Slot()
    def closeCard(self): Reminder.closed += 1
    @Slot(result=int)
    def closings(self): return self.closed
    @Slot(bool)
    def answer(self, ok): Reminder.accept = ok   # what BB10 says
    @Slot(result='QVariantList')
    def last(self): return self.calls[-1] + self.texts + [self.day]
app = QCoreApplication([]); e = QQmlEngine(); e.addImportPath(OUT); st, dn = Storage(), Donut()
for i in range(10): st.f['sharedkakeibo-nativ-auto-2026-01-%02d.json' % (i + 1)] = 'x'
st.f['sharedkakeibo-auto-2026-01-01.json'] = 'old app'
e.rootContext().setContextProperty('storage', st); e.rootContext().setContextProperty('donut', dn); dev = Device(); rem = Reminder(); e.rootContext().setContextProperty('reminder', rem); e.rootContext().setContextProperty('device', dev)
c = QQmlComponent(e, QUrl.fromLocalFile(OUT + '/app/main.qml')); r = c.create()
if not r: print(c.errorString()); sys.exit(1)
drv = open(HERE + '/drive.js').read() if len(sys.argv) < 3 else open(HERE + '/drive_language.js').read().replace('LANG_TO_TEST', sys.argv[2])
ctx = QQmlEngine.contextForObject(r)
from PySide6.QtQml import QQmlExpression
x = QQmlExpression(ctx, r, '(function(){' + drv + '})()'); v = x.evaluate()
if x.hasError(): print('FEHLER', x.error().toString()); sys.exit(1)
print('driver:', v, '| donuts', Donut.n, '| files', sorted(st.f))
if len(sys.argv) < 3:   # the card is a process of its own on the phone, so it gets its own engine and logic
    e2 = QQmlEngine(); e2.addImportPath(OUT)
    for n, o in (('storage', st), ('donut', dn), ('reminder', rem), ('device', dev)): e2.rootContext().setContextProperty(n, o)
    c2 = QQmlComponent(e2, QUrl.fromLocalFile(OUT + '/app/Card.qml')); r2 = c2.create()
    if not r2: print(c2.errorString()); sys.exit(1)
    x2 = QQmlExpression(QQmlEngine.contextForObject(r2), r2, '(function(){' + open(HERE + '/drive_card.js').read() + '})()'); v2 = x2.evaluate()
    if x2.hasError(): print('FEHLER', x2.error().toString()); sys.exit(1)
    print('card:', v2)
print('Probleme:', bad)
