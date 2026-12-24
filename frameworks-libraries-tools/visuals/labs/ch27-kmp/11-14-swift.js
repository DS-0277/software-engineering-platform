/* Chapter 27, lessons 27.11 to 27.14: what Swift sees, a SwiftUI screen on a shared ViewModel, a Swift package, the compiler factory. */
(function () {
  'use strict';
  var C = { persimmon: 0xd9622b, teal: 0x17807a, rose: 0xb8566b, mustard: 0xd99a12, lake: 0x3f7fa8, moss: 0x5f8a2e, plum: 0x7a4b78, walnut: 0x6a4a30 };
  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  /* --------------------------------------------------------------- 27.11 what Swift sees */
  var WAYS = [['objc', 'Objective-C framework'], ['skie', 'with SKIE'], ['export', 'Swift export']];
  var SEE = [
    { name: 'A function', kotlin: '// Rules.kt\nfun discount(pieces: Int): Int',
      objc: ['let d = RulesKt.discount(pieces: 6)', 'The function gets a class with the name of its file.', 'hm'], skie: ['let d = discount(pieces: 6)', 'SKIE writes a normal Swift function around it.', 'ok'], export: ['let d = discount(pieces: 6)', 'It lives in the module, as in Swift.', 'ok'] },
    { name: 'Sealed states', kotlin: 'sealed interface MenuState {\n  data object Loading : MenuState\n  data class Ready(\n    val breads: List<String>) : MenuState\n}',
      objc: ['if let r = state as? MenuStateReady {\n  show(r.breads)\n} else {\n  // Loading? Or something new?\n}', 'Swift can\'t check if you forgot a kind.', 'no'], skie: ['switch onEnum(of: state) {\ncase .loading: wait()\ncase .ready(let r): show(r.breads)\n}', 'A missing case is an error while building.', 'ok'], export: ['switch state.sealedType() {\ncase .loading: wait()\ncase let .ready(r): show(r.value.breads)\n}', 'A missing case is an error while building.', 'ok'] },
    { name: 'A flow', kotlin: 'val state: StateFlow<Int>',
      objc: ['class Listener: Kotlinx_coroutines_coreFlowCollector {\n  func emit(value: Any?) async throws {\n    let n = value as! Int\n  }\n}\ntry await bag.state.collect(collector: Listener())', 'The type is lost. You write a class only to listen.', 'no'], skie: ['for await n in bag.state {\n  show(n)\n}', 'A flow is a normal Swift sequence, and it stops with the task.', 'ok'], export: ['for try await n in\n    bag.state.asAsyncSequence() {\n  show(n)\n}', 'The type arrives. The loop can throw, so there is a try.', 'ok'] },
    { name: 'A suspend function', kotlin: 'suspend fun load(): List<Bun>',
      objc: ['let buns = try await menu.load()', 'Nice to read. But if you cancel the Swift task, Kotlin goes on.', 'hm'], skie: ['let buns = try await menu.load()', 'The same line, and cancelling reaches Kotlin too.', 'ok'], export: ['let buns = try await menu.load()', 'A real async function of Swift.', 'ok'] },
    { name: 'An optional number', kotlin: 'fun stock(id: String): Int?',
      objc: ['let n: KotlinInt? = shop.stock(id: "rye")\nlet i = n?.intValue ?? 0', 'Objective-C has no optional numbers, so it comes in a box.', 'hm'], skie: ['let n: KotlinInt? = shop.stock(id: "rye")\nlet i = n?.intValue ?? 0', 'SKIE leaves the box as it is.', 'hm'], export: ['let n: Int32? = shop.stock(id: "rye")', 'A normal optional.', 'ok'] },
    { name: 'A default value', kotlin: 'fun search(text: String, max: Int = 20)',
      objc: ['menu.search(text: "rye", max: 20)', 'Default values are lost. Swift always writes both.', 'hm'], skie: ['menu.search(text: "rye", max: 20)', 'SKIE can add the short form, if you switch it on for this function.', 'hm'], export: ['menu.search(text: "rye", max: 20)', 'Not carried over yet. Write a second function.', 'hm'] }
  ];
  VIS.list.push({ lesson: 'km-swift', after: 'Under the hood', kind: 'widget', name: 'km-swift-eye', title: 'Lab: through the eyes of Swift' });
  VIS.widgets['km-swift-eye'] = function (host) {
    var at = 0, way = 'objc', w = document.createElement('div'); w.className = 'fw-w km-eye'; host.appendChild(w);
    w.innerHTML = '<p>Choose something from Kotlin, then change the translator. Which of the six get better, and which stay as they are?</p><div class="km-eye-t" role="group" aria-label="Kotlin declaration"></div><div class="km-eye-g"><section class="k"><h4>You write in Kotlin</h4><pre></pre></section><section class="s"><h4>Swift writes</h4><div class="km-eye-w" role="group" aria-label="Translator"></div><pre></pre><p class="km-eye-s" role="status"></p></section></div><div class="km-eye-m" aria-label="All six at a glance"></div>';
    function draw() {
      var it = SEE[at], r = it[way];
      w.querySelector('.km-eye-t').innerHTML = SEE.map(function (s, i) { return '<button type="button" data-i="' + i + '" aria-pressed="' + (i === at) + '">' + s.name + '</button>'; }).join('');
      w.querySelector('.km-eye-w').innerHTML = WAYS.map(function (x) { return '<button type="button" data-w="' + x[0] + '" aria-pressed="' + (x[0] === way) + '">' + x[1] + '</button>'; }).join('');
      w.querySelector('.k pre').textContent = it.kotlin; w.querySelector('.s pre').textContent = r[0];
      w.querySelector('.km-eye-s').className = 'km-eye-s ' + r[2]; w.querySelector('.km-eye-s').textContent = r[1];
      w.querySelector('.km-eye-m').innerHTML = SEE.map(function (s, i) { var k = s[way][2]; return '<span class="' + k + (i === at ? ' on' : '') + '">' + (k === 'ok' ? '✓ ' : k === 'hm' ? '~ ' : '✕ ') + s.name + '</span>'; }).join('');
    }
    w.addEventListener('click', function (e) { var a = e.target.closest('[data-i]'), b = e.target.closest('[data-w]'); if (a) at = +a.getAttribute('data-i'); if (b) way = b.getAttribute('data-w'); if (a || b) draw(); });
    draw();
  };

  /* --------------------------------------------------------------- 27.12 a SwiftUI screen on a shared ViewModel */
  FWIDE.labs.push({
    id: 'km-xcode-menu', lesson: 'km-swiftui', after: 'Under the hood', kicker: 'Simulated Xcode · SwiftUI on Kotlin', title: 'The menu that waits, and the menu that never leaves',
    brief: 'MenuViewModel comes from the shared module. It loads the breads and then asks the server for news every ten seconds. Make the screen show them, and make the asking stop when the screen is closed.',
    startsBroken: true, ide: 'xcode', project: 'iosApp', device: 'iPhone 17',
    files: [
      { name: 'MenuModel.swift', code: ['import Observation', 'import Shared', '', '@MainActor @Observable', 'final class MenuModel {', '    private(set) var state: any MenuState', '    private let owner = MenuOwner()', '', '    init() { state = owner.menu.state.value }', '', '    func follow() async {', '        do {', '            for try await next in owner.menu.state.asAsyncSequence() {', '                state = next', '            }', '        } catch { }', '    }', '', '    func retry() { owner.menu.retry() }', '', '    {{end}}', '}'].join('\n') },
      { name: 'MenuScreen.swift', code: ['import SwiftUI', 'import Shared', '', 'struct MenuScreen: View {', '    @State private var model = MenuModel()', '', '    var body: some View {', '        MenuContent(state: model.state, retry: model.retry)', '            {{listen}}', '            .navigationTitle("Menu")', '    }', '}'].join('\n') },
      { name: 'MenuContent.swift', code: ['import SwiftUI', 'import Shared', '', 'struct MenuContent: View {', '    let state: any MenuState', '    let retry: () -> Void', '', '    var body: some View {', '        switch state.sealedType() {', '        case .loading: ProgressView()', '        case let .ready(ready): List(ready.value.breads, id: \\.self) { Text($0) }', '        {{failed}}', '        }', '    }', '}'].join('\n') },
      { name: 'MenuOwner.kt', view: function () { return '<div style="padding:16px 18px"><p>This file belongs to the shared module, in <code>iosMain</code>. Xcode shows it, but you edit it in IntelliJ IDEA or Android Studio.</p><pre style="white-space:pre-wrap;margin:0">' + esc('class MenuOwner {\n    private val store = ViewModelStore()\n    val menu: MenuViewModel = …\n    fun close() = store.clear()\n}') + '</pre></div>'; } }
    ],
    slots: {
      end: { options: ['// nothing to clean up?', 'isolated deinit { owner.close() }'], value: '// nothing to clean up?' },
      listen: { options: ['.onAppear { print(model.state) }', '.task { await model.follow() }'], value: '.onAppear { print(model.state) }' },
      failed: { options: ['// what about .failed?', 'case .failed: Button("Try again", action: retry)'], value: '// what about .failed?' }
    },
    init: function () { return { open: true, n: 1, signal: true, wait: 0, stuck: false, shown: false, many: false, quiet: false, fail: false }; },
    build: function (s) { return s.v.failed[0] === '/' ? [{ file: 'MenuContent.swift', line: 9, msg: 'Switch must be exhaustive. Add missing case: \'.failed\'' }] : []; },
    onRun: function (s) { s.open = true; s.n = 1; s.opened = 1; s.signal = true; s.bad = false; look(s); },
    vars: function (s) { return { 'model.state': s.open ? word(s) : 'nil' }; },
    log: function (s) { if (!s.running) return []; return ['MenuViewModel alive: ' + s.n, s.n ? 'GET /menu?since=… ' + s.n * 6 + ' times per minute' : 'No requests. All is quiet.']; },
    tap: function (s, a) {
      var ends = s.v.end[0] === 'i';
      if (a === 'close') { s.open = false; if (ends) s.n--; }
      if (a === 'open') { s.open = true; s.n++; s.opened++; s.bad = !s.signal; look(s); }
      if (a === 'signal') { s.signal = !s.signal; }
      if (a === 'retry') { s.bad = !s.signal; look(s); }
      if (!s.open && s.n >= 3) s.many = true;
      if (!s.open && s.n === 0 && s.opened >= 2 && s.v.listen[1] === 't') s.quiet = true;
      if (s.open && s.bad && s.v.listen[1] === 't') s.fail = true;
    },
    screen: function (s) {
      var foot = s.running ? '<button class="ph-btn text" data-tap="signal">' + (s.signal ? 'Plane mode on' : 'Plane mode off') + '</button>' : '';
      if (!s.open) return '<div class="ph-status"></div><div class="ph-nav">Bakery</div><div class="ph-body"><div class="ph-card"><b>Good morning!</b><br><span class="ph-muted">Alive in the background: ' + s.n + '</span></div><button class="ph-btn" data-tap="open">Open the menu</button>' + foot + '</div>';
      var k = word(s), h = k === 'loading' ? '<div style="text-align:center;margin:70px 0"><div style="font-size:26px">◌</div><span class="ph-muted">Loading…</span></div>'
        : k === 'failed' ? '<div style="text-align:center;margin:60px 0"><button class="ph-btn" data-tap="retry">Try again</button></div>'
          : '<div class="ph-list"><div class="ph-row">Rye bread</div><div class="ph-row">Pretzel</div><div class="ph-row">Croissant</div></div>';
      return '<div class="ph-status"></div><div class="ph-nav">Menu</div><div class="ph-body">' + h + (s.running ? '<button class="ph-btn alt" data-tap="close">‹ Back</button>' : '') + foot + '</div>';
    },
    missions: [
      { text: 'Repair the build: the shared state has three kinds', done: function (s) { return s.ran; } },
      { text: 'Run it and see the circle that never ends', done: function (s) { return s.stuck; } },
      { text: 'Listen to the flow, so that the breads appear', done: function (s) { return s.shown; } },
      { text: 'Open and close the menu until three ViewModels are alive', done: function (s) { return s.many; } },
      { text: 'Clean up, visit the menu twice, and see that all is quiet', done: function (s) { return s.quiet; } }
    ],
    solution: [
      { set: { failed: 'case .failed: Button("Try again", action: retry)' } }, { run: true },
      { set: { listen: '.task { await model.follow() }' } }, { run: true }, { tap: 'close' }, { tap: 'open' }, { tap: 'close' }, { tap: 'open' }, { tap: 'close' },
      { set: { end: 'isolated deinit { owner.close() }' } }, { run: true }, { tap: 'close' }, { tap: 'open' }, { tap: 'close' }]
  });
  function word(s) { return s.v.listen[1] !== 't' ? 'loading' : s.bad ? 'failed' : 'ready'; }
  function look(s) { if (s.v.listen[1] !== 't') s.stuck = true; else if (!s.bad) s.shown = true; }

  /* --------------------------------------------------------------- 27.13 from Kotlin to a Swift package */
  FWFLOW.labs.push({
    id: 'km-package-flow', lesson: 'km-apple', after: 'Worked example', kicker: 'Step by step · a package for the iPhone team', title: 'From a merged change to import Shared',
    brief: 'The iPhone team never sees Gradle. Follow version 1.4.0 from the shared module to Xcode, and see what the checksum protects.',
    w: 900, h: 400,
    nodes: [
      { id: 'kt', x: 15, y: 40, w: 160, h: 72, label: 'commonMain', sub: 'price rules', color: '#c0522e' },
      { id: 'test', x: 15, y: 260, w: 160, h: 72, label: 'Tests', sub: 'Android + iPhone', color: '#5f8a2e', shape: 'pill' },
      { id: 'ci', x: 255, y: 150, w: 160, h: 72, label: 'CI', sub: 'tag 1.4.0', color: '#7a4a8c' },
      { id: 'xcf', x: 490, y: 40, w: 170, h: 72, label: 'XCFramework', sub: 'phone + simulator', color: '#3f7ea6' },
      { id: 'pkg', x: 490, y: 260, w: 170, h: 72, label: 'Package.swift', sub: 'address, checksum', color: '#b07a12', shape: 'doc' },
      { id: 'srv', x: 730, y: 40, w: 155, h: 72, label: 'Server', sub: 'the zip file', color: '#6a4a30', shape: 'drum' },
      { id: 'xc', x: 730, y: 260, w: 155, h: 72, label: 'Xcode', sub: 'import Shared', color: '#17807a' }
    ],
    edges: [{ from: 'kt', to: 'ci' }, { from: 'kt', to: 'test' }, { from: 'test', to: 'ci' }, { from: 'ci', to: 'xcf' }, { from: 'xcf', to: 'srv' }, { from: 'ci', to: 'pkg' }, { from: 'pkg', to: 'xc' }, { from: 'srv', to: 'xc' }],
    steps: [
      { title: 'A change is ready', text: 'From six pieces on, there is 10 % off. The tests run on both platforms before anybody merges.', on: ['kt', 'test'], go: [['kt', 'test']] },
      { title: 'A tag starts the machine', text: 'Somebody sets the tag 1.4.0. From here on, CI does the work, always with the same Kotlin version.', on: ['test', 'ci'], go: [['kt', 'ci'], ['test', 'ci']] },
      { title: 'One folder, two frameworks', text: 'assembleSharedReleaseXCFramework builds for the iPhone and for the simulator, in release.', on: ['ci', 'xcf'], go: [['ci', 'xcf']] },
      { title: 'Zipped and uploaded', text: 'The file gets an address with the version in it. Old versions stay where they are.', on: ['xcf', 'srv'], go: [['xcf', 'srv']] },
      { title: 'The label', text: 'CI writes the address and the checksum into Package.swift and sets the tag there too.', on: ['ci', 'pkg'], go: [['ci', 'pkg']] },
      { title: 'The iPhone team updates', text: 'In Xcode: Update to Latest Package Versions. Xcode reads the label first.', on: ['pkg', 'xc'], go: [['pkg', 'xc']] },
      { title: 'It fits', text: 'Xcode loads the zip and compares the checksum. Then import Shared works, without Gradle and without Kotlin on this Mac.', on: ['srv', 'xc'], go: [['srv', 'xc']] },
      { title: 'Broken: somebody replaced the zip', text: 'A "quick repair" was uploaded under the same version. The checksum does not fit, and Xcode refuses the package. Make a version 1.4.1 instead.', on: ['xc'], bad: ['srv'] }
    ]
  });

  /* --------------------------------------------------------------- 27.14 the factory */
  FW3D.labs.push({
    id: 'km-factory-3d', lesson: 'km-inside', after: 'How it works', kicker: '3D lab · the compiler', title: 'One dough, three ovens',
    brief: 'One Kotlin file goes in, and three very different programs come out. Follow it to each platform. Then see where a wrong name is stopped, and how a ring between Kotlin and Swift fills the memory.',
    stats: ['Building for', 'Now at', 'It is now'],
    stations: [
      { id: 'src', name: 'COMMON MAIN', sub: 'Bag.kt', color: C.persimmon, model: 'book', x: -14, z: 0 },
      { id: 'front', name: 'THE FRONT', sub: 'reads and checks', color: C.plum, model: 'gate', x: -8, z: 0 },
      { id: 'ir', name: 'IR', sub: 'one tree for everybody', color: C.mustard, model: 'gears', x: -2, z: 0 },
      { id: 'jvm', name: 'JVM + R8', sub: 'bytecode, then DEX', color: C.moss, model: 'press', x: 4, z: -7 },
      { id: 'llvm', name: 'LLVM', sub: 'machine code', color: C.lake, model: 'drum', x: 4, z: 0 },
      { id: 'web', name: 'WASM', sub: 'for the browser', color: C.rose, model: 'press', x: 4, z: 7 },
      { id: 'a', name: 'ANDROID', sub: 'Android Runtime', color: C.moss, model: 'phone', x: 12, z: -7 },
      { id: 'i', name: 'IPHONE', sub: 'the processor', color: C.lake, model: 'phone', x: 12, z: 0 },
      { id: 'b', name: 'BROWSER', sub: 'WebAssembly', color: C.rose, model: 'monitor', x: 12, z: 7 }
    ],
    tracks: [['src', 'front'], ['front', 'ir'], ['ir', 'jvm'], ['ir', 'llvm'], ['ir', 'web'], ['jvm', 'a'], ['llvm', 'i'], ['web', 'b']],
    code: [{ f: 'commonMain/Bag.kt' }, { id: 'l', t: 'val total = lines.sumOf { it.cents }' }, { id: 'j', t: 'val day = java.time.LocalDate.now()' }, { f: 'iosApp/OrderScreen.swift' }, { id: 'r', t: 'tracker.onChange = { self.reload() }' }],
    scenarios: [
      { key: 'android', label: 'For Android', tone: 'ok', item: 'Android', steps: [
        { at: 'src', pk: 'req', tag: 'Bag.kt', result: 'text', title: 'It starts as text', text: 'For the computer, your file is only a long line of letters.', lines: ['l'] },
        { at: 'front', pk: 'req', tag: 'Int? yes', result: 'checked', title: 'The front checks it', text: 'All names exist, and all types fit.' },
        { at: 'ir', pk: 'req', tag: 'tree', result: 'a tree', title: 'The tree', text: 'The same tree for all platforms. Compose and serialization add their parts here.' },
        { at: 'jvm', pk: 'req', tag: 'DEX', result: 'DEX', title: 'Packed small', text: 'First bytecode, then R8 throws away what nobody uses.' },
        { at: 'a', pk: 'res', tag: '480', result: 'running', title: 'The Android Runtime runs it', text: 'Parts that are used a lot become machine code on the phone.' } ] },
      { key: 'ios', label: 'For the iPhone', tone: 'ok', item: 'iPhone', steps: [
        { at: 'ir', pk: 'req', tag: 'tree', result: 'a tree', title: 'The same tree', text: 'Your code and the klibs of all libraries come together.', lines: ['l'] },
        { at: 'llvm', pk: 'req', tag: 'baking…', result: 'machine code', title: 'The slow oven', text: 'LLVM makes fast machine code. This is the time for a coffee, above all in release.' },
        { at: 'i', pk: 'res', tag: '480', result: 'running', title: 'The processor runs it', text: 'No virtual machine. A small Kotlin runtime inside looks after the memory.' } ] },
      { key: 'web', label: 'For the web', tone: 'ok', item: 'Browser', steps: [
        { at: 'ir', pk: 'req', tag: 'tree', result: 'a tree', title: 'Once more, the same tree', text: 'Nobody had to write anything new.', lines: ['l'] },
        { at: 'web', pk: 'req', tag: '.wasm', result: 'WebAssembly', title: 'A form for browsers', text: 'WebAssembly is a compact language that every modern browser can run.' },
        { at: 'b', pk: 'res', tag: '480', result: 'running', title: 'The page runs it', text: 'The Compose apps in this chapter came to you in exactly this way.' } ] },
      { key: 'java', label: 'A name from Java', tone: 'bad', item: 'iPhone', bad: ['j'], steps: [
        { at: 'src', pk: 'req', tag: 'java.time', result: 'text', title: 'A line from an old app', text: 'Copied from Android, where it worked for years.', lines: ['j'] },
        { at: 'front', pk: 'stuck', tag: 'java?', result: 'stopped', title: 'The front does not know it', text: 'Shared code may only use what exists everywhere.', lines: ['j'], pop: { kind: 'red', t: 'Flow broken: Unresolved reference \'java\'', p: 'There is no Java on the iPhone. The front stops before any oven is hot. Use kotlinx-datetime.', fix: 'ios' } } ] },
      { key: 'ring', label: 'A ring in the memory', tone: 'bad', item: 'iPhone', bad: ['r'], steps: [
        { at: 'i', pk: 'req', tag: 'screen opens', result: '80 MB', title: 'The screen holds the tracker', text: 'OrderScreen is Swift. OrderTracker is Kotlin.', lines: ['r'] },
        { at: 'i', pk: 'warn', tag: 'holds back', result: '84 MB', title: 'And the tracker holds the screen', text: 'The closure uses self, and Kotlin has stored it.', lines: ['r'] },
        { at: 'i', pk: 'stuck', tag: 'nobody lets go', result: '200 MB', title: 'The screen is closed, and stays', text: 'Swift counts, and never reaches zero. Kotlin sees that somebody outside still holds its object.', lines: ['r'], pop: { kind: 'red', t: 'Flow broken: a ring across the border', p: 'Neither side sees the whole ring. Write [weak self] in the closure, and it opens.', fix: 'ios' } } ] }
    ]
  });
})();
