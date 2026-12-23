// 22.13 to 22.16 · request to screen, layers, the pantry, the bridge to UIKit
(function () {
  var C = FW3D.C;
  function top(t) { return '<div class="ph-status"></div><div class="ph-nav">' + t + '</div>'; }

  FWFLOW.labs.push({
    id: 'sw-request-flow', lesson: 'swiftuidata', after: 'Under the hood', kicker: 'Workflow · loading data', title: 'From a request to four possible screens',
    brief: 'Follow the menu from the server to the phone. Each station can go wrong in its own way, and each way ends on a screen that somebody has to design.',
    w: 960, h: 430,
    nodes: [
      { id: 'task', x: 15, y: 60, w: 130, h: 66, label: '.task', sub: 'the page appears', color: '#5a3f2a', shape: 'pill' },
      { id: 'session', x: 195, y: 60, w: 140, h: 66, label: 'URLSession', sub: 'sends and waits', color: '#3f7fb3' },
      { id: 'server', x: 195, y: 215, w: 140, h: 66, label: 'Server', sub: 'GET /breads', color: '#7a4b78', shape: 'cloud' },
      { id: 'check', x: 395, y: 60, w: 140, h: 66, label: 'Status code', sub: 'is it 200?', color: '#d99a12' },
      { id: 'decode', x: 595, y: 60, w: 140, h: 66, label: 'JSONDecoder', sub: 'JSON to [Bread]', color: '#17807a' },
      { id: 'phase', x: 795, y: 60, w: 150, h: 66, label: 'phase', sub: 'one of four', color: '#5a3f2a' },
      { id: 'loading', x: 395, y: 330, w: 125, h: 66, label: 'Loading', sub: 'ProgressView', color: '#3f7fb3', shape: 'doc' },
      { id: 'loaded', x: 540, y: 330, w: 125, h: 66, label: 'Loaded', sub: 'the menu', color: '#5f8a2e', shape: 'doc' },
      { id: 'empty', x: 685, y: 330, w: 125, h: 66, label: 'Empty', sub: 'back at 6', color: '#d99a12', shape: 'doc' },
      { id: 'failed', x: 830, y: 330, w: 118, h: 66, label: 'Failed', sub: 'Try again', color: '#d9622b', shape: 'doc' }
    ],
    edges: [{ from: 'task', to: 'session' }, { from: 'session', to: 'server' }, { from: 'server', to: 'check' }, { from: 'check', to: 'decode' }, { from: 'decode', to: 'phase' }, { from: 'phase', to: 'loading' }, { from: 'phase', to: 'loaded' }, { from: 'phase', to: 'empty' }, { from: 'phase', to: 'failed' }],
    steps: [
      { title: 'The page appears', text: '.task starts load(). The phase is .loading, so people see a spinner with a text.', on: ['task', 'phase', 'loading'], go: [['phase', 'loading']] },
      { title: 'The question goes out', text: 'await puts the function aside. The main thread is free: scrolling and tapping still work.', on: ['task', 'session', 'server'], go: [['task', 'session'], ['session', 'server']] },
      { title: 'The answer is checked', text: 'The code is 200. A 404 or 500 would arrive here too, without any error from URLSession.', on: ['server', 'check'], go: [['server', 'check']] },
      { title: 'Text becomes types', text: 'The decoder turns unit_price into unitPrice and makes a [Bread].', on: ['check', 'decode'], go: [['check', 'decode']] },
      { title: 'The menu is there', text: 'phase = .loaded(breads). The switch shows the list.', on: ['decode', 'phase', 'loaded'], go: [['decode', 'phase'], ['phase', 'loaded']] },
      { title: 'It worked, but there is nothing', text: 'The array is empty. That is not a failure: "Sold out, we bake again at 6".', on: ['decode', 'phase', 'empty'], go: [['decode', 'phase'], ['phase', 'empty']] },
      { title: 'Broken: no signal', text: 'URLSession throws. The catch sets .failed, with a sentence and a button that calls load() again.', on: ['session', 'phase', 'failed'], go: [['phase', 'failed']], bad: ['session'] },
      { title: 'Broken: the server has changed', text: 'unit_price is now called price. The decoder throws keyNotFound. Print it for yourself, and show the customer a friendly sentence.', on: ['check', 'decode', 'phase', 'failed'], go: [['check', 'decode'], ['phase', 'failed']], bad: ['decode'] },
      { title: 'The customer leaves', text: 'The task is cancelled and URLSession throws .cancelled. Return quietly. Nobody is waiting for this page.', on: ['task', 'session'], go: [['task', 'session']] }
    ]
  });

  /* ------------------------------------------------ 22.14 layers: what does one change touch? */
  var FILES = [['View', '#d9622b', ['MenuScreen', 'BreadRow', 'CheckoutScreen']], ['Model', '#17807a', ['MenuModel', 'Checkout', 'Discount']], ['Service', '#3f7fb3', ['MenuService', 'OrderService']]];
  var ASK = [
    ['The discount starts at 10 pieces', ['Discount'], 'One number in one plain type. Its test tells you in a second if it is right.'],
    ['The server renames unit_price', ['MenuService'], 'The outside world ends at the service. Everything above it still sees a Bread.'],
    ['Rows get a larger picture', ['BreadRow'], 'Only the look. No rule and no request is touched.'],
    ['After a failed order, offer "Pay in the shop"', ['Checkout', 'CheckoutScreen'], 'A new step in the model, and a button that shows it. Two layers, but one folder.'],
    ['A widget shows today\'s bread', ['MenuService'], 'Nothing changes, the widget just uses the service again. It can, because the service knows no screens.']
  ];
  VIS.list.push({ lesson: 'sw-structure', after: 'How it works', kind: 'widget', name: 'sw-layers', title: 'What does one change touch?' });
  VIS.widgets['sw-layers'] = function (host) {
    var w = document.createElement('div'); w.className = 'fw-w sw-lay'; host.appendChild(w);
    w.innerHTML = '<p>The same app, built twice. Choose a wish and compare what you have to open.</p><div class="row sw-lay-ask">' + ASK.map(function (a, i) { return '<button type="button" data-i="' + i + '">' + a[0] + '</button>'; }).join('') + '</div><div class="sw-lay-g"><section><b>One big file</b><div class="sw-lay-one">ContentView.swift<small>1,400 lines: colours, rules and requests</small></div></section><section><b>Three layers</b>' + FILES.map(function (f) { return '<div class="sw-lay-row" style="--c:' + f[1] + '"><span>' + f[0] + '</span><div>' + f[2].map(function (n) { return '<i data-f="' + n + '">' + n + '</i>'; }).join('') + '</div></div>'; }).join('<div class="sw-lay-dn">knows ↓</div>') + '</section></div><div class="sw-ap-say" aria-live="polite"></div>';
    function pick(i) {
      w.querySelectorAll('[data-i]').forEach(function (b) { b.classList.toggle('primary', +b.getAttribute('data-i') === i); b.setAttribute('aria-pressed', +b.getAttribute('data-i') === i); });
      w.querySelectorAll('[data-f]').forEach(function (f) { f.classList.toggle('hit', ASK[i][1].indexOf(f.getAttribute('data-f')) >= 0); });
      w.querySelector('.sw-ap-say').innerHTML = '<b>Three layers:</b> ' + ASK[i][2] + '<br><b>One big file:</b> you search through 1,400 lines, and nothing tells you what else depends on them.';
    }
    w.addEventListener('click', function (e) { var b = e.target.closest('[data-i]'); if (b) pick(+b.getAttribute('data-i')); });
    pick(0);
  };

  FWIDE.labs.push({
    id: 'xcode-swap-service', lesson: 'sw-structure', kicker: 'Simulated Xcode · previews', title: 'See a failure without pulling the cable',
    brief: 'The model makes its own service, so the preview hangs on a real server. Let the service be handed in, and look at all three states in the canvas.',
    ide: 'xcode', project: 'Bakery', device: 'iPhone 17',
    files: [{ name: 'MenuModel.swift', code: ['import Observation', '', '@Observable', 'final class MenuModel {', '    private(set) var phase = Phase.loading', '    {{dep}}', '', '    func load() async {', '        do {', '            let breads = try await service.breads()', '            phase = breads.isEmpty ? .empty : .loaded(breads)', '        } catch {', '            phase = .failed', '        }', '    }', '}'].join('\n') },
      { name: 'MenuScreen.swift', code: ['import SwiftUI', '', 'struct MenuScreen: View {', '    let model: MenuModel', '', '    var body: some View {', '        PhaseView(phase: model.phase)', '            .task { await model.load() }', '    }', '}', '', '#Preview {', '    MenuScreen(model: {{model}})', '}'].join('\n') },
      { name: 'FakeMenus.swift', code: ['// Only for previews and tests', 'struct FixedMenu: MenuLoading {', '    var breads_: [Bread]', '    func breads() async throws -> [Bread] { breads_ }', '}', 'struct NoSignal: MenuLoading {', '    func breads() async throws -> [Bread] { throw URLError(.notConnectedToInternet) }', '}'].join('\n') }],
    slots: {
      dep: { options: ['private let service = MenuService()', 'private let service: any MenuLoading; init(service: any MenuLoading) { self.service = service }'], value: 'private let service = MenuService()' },
      model: { options: ['MenuModel()', 'MenuModel(service: FixedMenu(breads_: Bread.samples))', 'MenuModel(service: FixedMenu(breads_: []))', 'MenuModel(service: NoSignal())'], value: 'MenuModel()' }
    },
    init: function () { return { see: {} }; },
    build: function (s) { var own = s.v.dep.indexOf('MenuService()') > 0, none = s.v.model === 'MenuModel()'; return own && !none ? [{ file: 'MenuScreen.swift', line: 13, msg: 'Argument passed to call that takes no arguments' }] : !own && none ? [{ file: 'MenuScreen.swift', line: 13, msg: 'Missing argument for parameter \'service\' in call' }] : []; },
    onChange: function (s) { note(s); },
    screen: function (s) {
      var m = s.v.model, h = m === 'MenuModel()' ? '<div style="text-align:center;margin-top:90px"><div style="font-size:26px">◌</div>Loading the menu…<div class="ph-muted">api.example.com does not answer</div></div>'
        : /samples/.test(m) ? '<div class="ph-list"><div class="ph-row">Rye loaf</div><div class="ph-row">Baguette</div><div class="ph-row">Croissant</div></div>'
        : /\[\]/.test(m) ? '<div style="text-align:center;margin-top:80px"><div style="font-size:30px">☾</div><b>Sold out</b><div class="ph-muted">We bake again at 6 in the morning.</div></div>'
        : '<div style="text-align:center;margin-top:80px;display:grid;gap:6px;justify-items:center"><div style="font-size:30px">⚡</div><b>No connection</b><span class="ph-muted">Please check your connection.</span><button class="ph-btn" style="width:auto">Try again</button></div>';
      return top('Menu') + '<div class="ph-body">' + h + '</div>';
    },
    missions: [
      { text: 'Hand the service over in init, and show a menu in the preview', done: function (s) { return !!s.see.samples; } },
      { text: 'Look at the page for a sold-out day', done: function (s) { return !!s.see.empty; } },
      { text: 'Look at the page without a signal', done: function (s) { return !!s.see.fail; } }
    ],
    solution: [{ set: { dep: 'private let service: any MenuLoading; init(service: any MenuLoading) { self.service = service }', model: 'MenuModel(service: FixedMenu(breads_: Bread.samples))' } }, { set: { model: 'MenuModel(service: FixedMenu(breads_: []))' } }, { set: { model: 'MenuModel(service: NoSignal())' } }]
  });
  function note(s) { if (s.v.dep.indexOf('any') < 0) return; var m = s.v.model; if (/samples/.test(m)) s.see.samples = 1; if (/\[\]/.test(m)) s.see.empty = 1; if (/NoSignal/.test(m)) s.see.fail = 1; }

  /* ------------------------------------------------ 22.15 the pantry */
  FW3D.labs.push({
    id: 'sw-pantry-3d', lesson: 'sw-saving', kicker: '3D lab · where data stays', title: 'The bakery\'s pantry',
    brief: 'Follow an order into the database and back into a list. Then see a crash before saving, and an update that forgets an old name.',
    stats: ['Order', 'Now at', 'On the disk'],
    stations: [
      { id: 'view', name: 'VIEW', sub: 'order button', color: C.lake, model: 'phone', x: -12, z: -2 },
      { id: 'context', name: 'CONTEXT', sub: 'the work table', color: C.mustard, model: 'bench', x: -4, z: -2 },
      { id: 'container', name: 'CONTAINER', sub: 'opens the store', color: C.plum, model: 'gate', x: 3, z: -2 },
      { id: 'disk', name: 'default.store', sub: 'SQLite on the disk', color: C.walnut, model: 'drum', x: 11, z: -2 },
      { id: 'query', name: '@Query', sub: 'a living question', color: C.teal, model: 'funnel', x: -4, z: 5 },
      { id: 'keychain', name: 'KEYCHAIN', sub: 'secrets only', color: C.moss, model: 'lock', x: 5, z: 6 }
    ],
    tracks: [['view', 'context'], ['context', 'container'], ['container', 'disk'], ['context', 'query'], ['query', 'view'], ['view', 'keychain']],
    code: [{ f: 'OrderHistory.swift' }, { id: 'a', t: '@Query(sort: \\.date) private var orders: [SavedOrder]' }, { id: 'b', t: 'context.insert(SavedOrder(number: 12, …))' }, { id: 'c', t: 'try context.save()' }, { f: 'SavedOrder.swift, version 2' }, { id: 'd', t: 'var tip: Decimal = 0' }, { id: 'e', t: 'var total: Decimal = 0        // was: sum' }, { id: 'f', t: '@Attribute(originalName: "sum") var total: Decimal' }],
    scenarios: [
      { key: 'ok', label: 'Save an order', tone: 'ok', item: 'no. 12', steps: [
        { at: 'view', pk: 'req', tag: 'order', result: '11', title: 'The customer orders', text: 'The view makes a SavedOrder.' },
        { at: 'context', pk: 'req', tag: 'insert', result: '11', title: 'It lies on the work table', text: 'The app can already see it. The disk cannot.', lines: ['b'] },
        { at: 'query', pk: 'res', tag: 'new', result: '11', title: 'The question is alive', text: '@Query notices the new order, and the list shows it at once.', lines: ['a'] },
        { at: 'container', pk: 'req', tag: 'save', result: '11', title: 'save() starts', text: 'All changes go together, or none of them.', lines: ['c'] },
        { at: 'disk', pk: 'res', tag: 'written', result: '12', title: 'Now it stays', text: 'You may close the app, restart the phone or lose the signal.' } ] },
      { key: 'crash', label: 'A crash before saving', tone: 'warn', item: 'no. 12', steps: [
        { at: 'context', pk: 'req', tag: 'insert', result: '11', title: 'Order 12 is on the table', text: 'Nobody has called save(). The context would do it by itself a little later.', lines: ['b'] },
        { at: 'view', pk: 'warn', tag: 'crash', result: '11', title: 'The app stops', text: 'An error on another page ends the app in this very second.' },
        { at: 'disk', pk: 'warn', tag: 'not here', result: '11', title: 'The disk knows 11 orders', text: 'The table was cleared together with the app.', pop: { kind: 'warn', t: 'Order 12 is lost', p: 'After something important, call try context.save().', fix: 'ok' } } ] },
      { key: 'rename', label: 'An update with a new name', tone: 'bad', item: 'all 12', bad: ['e'], steps: [
        { at: 'disk', pk: 'req', tag: 'sum: 8.40', result: '12', title: 'Version 1 has saved "sum"', text: 'Twelve orders, each with its total in the column sum.' },
        { at: 'container', pk: 'req', tag: 'version 2', result: '12', title: 'Version 2 opens the same file', text: 'tip is new and has a default value. That works by itself.', lines: ['d'] },
        { at: 'container', pk: 'stuck', tag: 'total?', result: '12', title: 'There is no column "total"', text: 'SwiftData does not know that sum has a new name. It adds an empty column.', lines: ['e'] },
        { at: 'query', pk: 'stuck', tag: '£0.00', result: '12', title: 'All old orders cost nothing', text: 'The app runs, and the history is wrong.', lines: ['a'], pop: { kind: 'red', t: 'Old values are lost', p: 'Tell SwiftData the old name with originalName, and test the update with old data.', fix: 'ok' } } ] }
    ]
  });
  FWIDE.labs.push({
    id: 'xcode-save-basket', lesson: 'sw-saving', after: 'Under the hood', kicker: 'Simulated Xcode · SwiftData', title: 'The basket that forgets',
    brief: 'Put breads into the basket, close the app and open it again: the basket is empty. Choose a better place for the breads and for the sort order, and check with a restart.',
    ide: 'xcode', project: 'Bakery', device: 'iPhone 17',
    files: [{ name: 'BasketScreen.swift', code: ['import SwiftUI', 'import SwiftData', '', 'struct BasketScreen: View {', '    @Environment(\\.modelContext) private var context', '    {{lines}}', '    {{sort}}', '', '    var body: some View {', '        List(lines) { Text($0.name) }', '            .toolbar {', '                Button("Add") { {{add}} }', '                Toggle("A to Z", isOn: $aToZ)', '            }', '    }', '}'].join('\n') },
      { name: 'BakeryApp.swift', code: ['import SwiftUI', 'import SwiftData', '', '@main', 'struct BakeryApp: App {', '    var body: some Scene {', '        WindowGroup { BasketScreen() }', '            {{container}}', '    }', '}'].join('\n') },
      { name: 'BasketLine.swift', code: ['import SwiftData', '', '@Model', 'final class BasketLine {', '    var name: String', '    init(name: String) { self.name = name }', '}'].join('\n') }],
    slots: {
      lines: { options: ['@State private var lines: [BasketLine] = []', '@Query private var lines: [BasketLine]'], value: '@State private var lines: [BasketLine] = []' },
      sort: { options: ['@State private var aToZ = false', '@AppStorage("aToZ") private var aToZ = false'], value: '@State private var aToZ = false' },
      add: { options: ['lines.append(BasketLine(name: "Rye loaf"))', 'context.insert(BasketLine(name: "Rye loaf"))'], value: 'lines.append(BasketLine(name: "Rye loaf"))' },
      container: { options: ['// no store yet', '.modelContainer(for: BasketLine.self)'], value: '// no store yet' }
    },
    init: function () { return { n: 0, disk: 0, az: false, azDisk: false, closed: false, lost: false, kept: false, azKept: false, crashed: false }; },
    build: function (s) { return s.v.lines[1] === 'Q' && s.v.add[0] === 'l' ? [{ line: 12, msg: 'Cannot use mutating member on immutable value: \'lines\' is a get-only property' }] : []; },
    onRun: function (s) { s.closed = false; s.n = s.v.lines[1] === 'Q' && s.v.container[0] === '.' ? s.disk : 0; s.az = s.v.sort[1] === 'A' ? s.azDisk : false; s.quit = false; },
    crash: function (s) { return s.running && s.v.lines[1] === 'Q' && s.v.container[0] !== '.' ? { line: 6, msg: 'Thread 1: Fatal error: failed to find a currently active container for BasketLine', stack: ['BasketScreen.lines.getter', 'BasketScreen.body.getter', 'BakeryApp.main'] } : null; },
    vars: function (s) { return { 'lines.count': s.n, aToZ: s.az }; },
    tap: function (s, a) {
      var q = s.v.lines[1] === 'Q';
      if (a === 'add') { if (s.v.add[0] === 'c' && !q) { s.quiet = true; return; } s.n++; if (q) s.disk = s.n; }
      if (a === 'az') { s.az = !s.az; if (s.v.sort[1] === 'A') s.azDisk = s.az; }
      if (a === 'close') { s.closed = true; s.had = s.n; s.hadAz = s.az; }
      if (a === 'open') { s.closed = false; s.n = q ? s.disk : 0; s.az = s.v.sort[1] === 'A' ? s.azDisk : false; if (s.had && !s.n) s.lost = true; if (s.had && s.n === s.had) s.kept = true; if (s.hadAz && s.az) s.azKept = true; }
    },
    screen: function (s) {
      if (s.closed) return '<div class="ph-status"></div><div class="ph-body" style="justify-content:center;align-items:center;text-align:center"><span class="ph-muted">Home Screen. The app is closed.</span><button data-tap="open" style="border:0;border-radius:15px;width:58px;height:58px;font-size:28px;background:#d9622b;cursor:pointer">🥐</button><b>Bakery</b></div>';
      var r = ''; for (var i = 0; i < Math.min(s.n, 4); i++) r += '<div class="ph-row">Rye loaf</div>';
      return top('Basket <small>' + s.n + '</small>') + '<div class="ph-body">' + (r ? '<div class="ph-list">' + r + '</div>' : '<span class="ph-muted" style="text-align:center;margin:30px 0">The basket is empty</span>') + '<div class="ph-hstack"><button class="ph-btn" data-tap="add">Add</button><button class="ph-btn alt" data-tap="az">' + (s.az ? '✓ A to Z' : 'A to Z') + '</button></div>' + (s.running ? '<button class="ph-btn text" data-tap="close">Close the app</button>' : '') + '</div>';
    },
    missions: [
      { text: 'Add a bread, close the app, open it again and lose the basket', done: function (s) { return s.lost; } },
      { text: 'Keep the breads with SwiftData', done: function (s) { return s.kept; } },
      { text: 'Keep the choice "A to Z" as a small setting', done: function (s) { return s.azKept; } }
    ],
    solution: [{ run: true }, { tap: 'add' }, { tap: 'close' }, { tap: 'open' }, { set: { lines: '@Query private var lines: [BasketLine]', add: 'context.insert(BasketLine(name: "Rye loaf"))', container: '.modelContainer(for: BasketLine.self)', sort: '@AppStorage("aToZ") private var aToZ = false' } }, { run: true }, { tap: 'add' }, { tap: 'az' }, { tap: 'close' }, { tap: 'open' }]
  });

  /* ------------------------------------------------ 22.16 the bridge */
  FW3D.labs.push({
    id: 'sw-uikit-bridge-3d', lesson: 'sw-uikit', kicker: '3D lab · the bridge', title: 'A bridge between two worlds',
    brief: 'SwiftUI on the left, a UIKit text view on the right. Follow a value over the bridge and an answer back. Then see what happens if the object is built anew each time, or if nobody listens.',
    stats: ['Text', 'Now at', 'Objects made'],
    stations: [
      { id: 'state', name: '@State text', sub: 'SwiftUI', color: C.persimmon, model: 'lock', x: -12, z: 0 },
      { id: 'rep', name: 'NoteEditor', sub: 'UIViewRepresentable', color: C.mustard, model: 'gate', x: -4, z: 0 },
      { id: 'make', name: 'makeUIView', sub: 'once', color: C.moss, model: 'bench', x: 3, z: -5 },
      { id: 'update', name: 'updateUIView', sub: 'at each change', color: C.teal, model: 'gears', x: 3, z: 0 },
      { id: 'coord', name: 'COORDINATOR', sub: 'listens', color: C.plum, model: 'robot', x: 3, z: 6 },
      { id: 'uikit', name: 'UITextView', sub: 'UIKit', color: C.lake, model: 'monitor', x: 11, z: 0 }
    ],
    tracks: [['state', 'rep'], ['rep', 'make'], ['make', 'uikit'], ['rep', 'update'], ['update', 'uikit'], ['uikit', 'coord'], ['coord', 'state']],
    code: [{ f: 'NoteEditor.swift' }, { id: 'a', t: 'func makeUIView(context: Context) -> UITextView {' }, { id: 'b', t: '    view.delegate = context.coordinator' }, { id: 'c', t: 'func updateUIView(_ view: UITextView, context: Context) {' }, { id: 'd', t: '    if view.text != text { view.text = text }' }, { id: 'e', t: '    let view = UITextView()        // a new one each time' }, { id: 'f', t: 'func textViewDidChange(_ view: UITextView) { text = view.text }' }],
    scenarios: [
      { key: 'ok', label: 'There and back', tone: 'ok', item: 'Happy', steps: [
        { at: 'rep', pk: 'req', tag: '"Happy"', result: '0', title: 'The view appears', text: 'SwiftUI asks the representable for its UIKit object.' },
        { at: 'make', pk: 'req', tag: 'make', result: '1', title: 'One text view is made', text: 'And the coordinator is told to listen.', lines: ['a', 'b'] },
        { at: 'update', pk: 'req', tag: '"Happy"', result: '1', title: 'The value crosses the bridge', text: 'The text is different, so it is set.', lines: ['c', 'd'] },
        { at: 'uikit', pk: 'res', tag: 'typing', result: '1', title: 'The customer types', text: 'UIKit reports each letter to its delegate.' },
        { at: 'coord', pk: 'res', tag: '"Happy b"', result: '1', title: 'The coordinator hears it', text: 'It writes the new text into the binding.', lines: ['f'] },
        { at: 'state', pk: 'res', tag: '"Happy b"', result: '1', title: 'Both sides agree', text: 'updateUIView runs again, sees the same text, and does nothing.', lines: ['d'] } ] },
      { key: 'again', label: 'A new object each time', tone: 'bad', item: 'Happy', bad: ['e'], steps: [
        { at: 'uikit', pk: 'req', tag: 'typing', result: '1', title: 'The customer types a letter', text: 'So the state changes.' },
        { at: 'update', pk: 'stuck', tag: 'new view', result: '2', title: 'updateUIView builds another text view', text: 'The first one with the cursor and the keyboard is gone.', lines: ['c', 'e'] },
        { at: 'uikit', pk: 'stuck', tag: 'no focus', result: '2', title: 'The keyboard closes', text: 'After each single letter.', pop: { kind: 'red', t: 'You can type only one letter', p: 'Build the object in makeUIView. In updateUIView, only pass values on.', fix: 'ok' } } ] },
      { key: 'deaf', label: 'Nobody listens', tone: 'warn', item: 'Happy', bad: ['b'], steps: [
        { at: 'uikit', pk: 'req', tag: 'typing', result: '1', title: 'The customer writes a whole note', text: 'It looks fine on the screen.' },
        { at: 'coord', pk: 'warn', tag: 'no delegate', result: '1', title: 'The coordinator was never connected', text: 'The line view.delegate = … is missing.', lines: ['b'] },
        { at: 'state', pk: 'warn', tag: '""', result: '1', title: 'The state is still empty', text: 'The order is sent without the note.', pop: { kind: 'warn', t: 'The note is not in the order', p: 'Connect the coordinator as the delegate in makeUIView.', fix: 'ok' } } ] }
    ]
  });
})();
