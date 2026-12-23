// 22.10 to 22.12 · from a link to a screen, restyle the menu, the lasting tree
(function () {
  var C = FW3D.C, E = FWIDE.esc;
  function top(t) { return '<div class="ph-status"></div><div class="ph-nav">' + t + '</div>'; }

  FWFLOW.labs.push({
    id: 'sw-link-flow', lesson: 'sw-navigation', kicker: 'Workflow · a deep link', title: 'From a notification to the right order',
    brief: 'A customer taps "Your cake is ready". Follow the address until the order is on the screen. The last two steps show what goes wrong most often.',
    w: 960, h: 420,
    nodes: [
      { id: 'note', x: 15, y: 175, w: 145, h: 66, label: 'Notification', sub: 'Your cake is ready', color: '#d9622b', shape: 'pill' },
      { id: 'ios', x: 205, y: 175, w: 130, h: 66, label: 'iOS', sub: 'finds the app', color: '#5a3f2a' },
      { id: 'web', x: 205, y: 320, w: 130, h: 66, label: 'Website', sub: 'if no app', color: '#a8957a', shape: 'cloud' },
      { id: 'url', x: 385, y: 175, w: 140, h: 66, label: '.onOpenURL', sub: '…/order/12', color: '#3f7fb3' },
      { id: 'router', x: 575, y: 175, w: 140, h: 66, label: 'Router', sub: 'address to data', color: '#17807a' },
      { id: 'tab', x: 790, y: 40, w: 155, h: 66, label: 'tab = .orders', sub: 'TabView follows', color: '#7a4b78' },
      { id: 'path', x: 790, y: 175, w: 155, h: 66, label: 'path = [.order(12)]', sub: 'the stack follows', color: '#5f8a2e' },
      { id: 'screen', x: 790, y: 320, w: 155, h: 66, label: 'OrderScreen', sub: 'loads order 12', color: '#d99a12' }
    ],
    edges: [{ from: 'note', to: 'ios' }, { from: 'ios', to: 'web', dashed: true }, { from: 'ios', to: 'url' }, { from: 'url', to: 'router' }, { from: 'router', to: 'tab' }, { from: 'router', to: 'path' }, { from: 'path', to: 'screen' }],
    steps: [
      { title: 'A tap on the notification', text: 'It carries an address: https://example.com/order/12.', on: ['note'] },
      { title: 'iOS looks for the app', text: 'The website has a small file that names the bakery app. So iOS opens the app, not the browser.', on: ['note', 'ios'], go: [['note', 'ios']] },
      { title: 'No app? No problem', text: 'On a phone without the app, the same address opens the website. That is the beauty of universal links.', on: ['ios', 'web'], go: [['ios', 'web']] },
      { title: 'The address arrives', text: '.onOpenURL gets it, whether the app was closed or already open.', on: ['ios', 'url'], go: [['ios', 'url']] },
      { title: 'The router checks and translates', text: '"order" is known, and 12 is a number. Only then does it change its data.', on: ['url', 'router'], go: [['url', 'router']] },
      { title: 'Two values change', text: 'The tab is .orders, and its path is [.order(12)]. No button was pressed and no screen was opened by hand.', on: ['router', 'tab', 'path'], go: [['router', 'tab'], ['router', 'path']] },
      { title: 'The screen follows', text: 'The stack finds the destination for .order(12) and builds it. The screen loads the newest state of the order. Back leads to the list of orders.', on: ['path', 'screen'], go: [['path', 'screen']] },
      { title: 'Broken: only the path was set', text: 'The router forgot the tab. The order is open, but behind the menu tab. The customer sees the menu and thinks nothing happened.', on: ['router', 'path', 'screen'], bad: ['tab'] },
      { title: 'Broken: the address was trusted', text: 'Someone sends …/order/12;delete. A router without checks would pass it on. Ours ignores everything that it does not know.', on: ['url'], bad: ['router'] }
    ]
  });

  FWIDE.labs.push({
    id: 'xcode-restyle', lesson: 'sw-look', after: 'Under the hood', kicker: 'Simulated Xcode · look and accessibility', title: 'Restyle the menu for everyone',
    brief: 'The row looks fine at first sight. Switch the canvas to <b>Dark</b> and to <b>Large text</b>, then run the app and let VoiceOver read the row. Repair what you find.',
    ide: 'xcode', project: 'Bakery', device: 'iPhone 17',
    files: [{ name: 'MenuRow.swift', code: [
      'import SwiftUI', '', 'struct MenuRow: View {', '    let bread: Bread', '    let add: () -> Void', '', '    var body: some View {', '        HStack {', '            HStack {', '                Image(bread.photo)', '                Text(bread.name)', '                    {{font}}', '                    {{color}}', '                Image(systemName: "leaf")', '                    {{leaf}}', '            }', '            Spacer()', '            {{plus}}', '        }', '    }', '}', '', '#Preview { MenuRow(bread: .rye) { } }'].join('\n') }],
    slots: {
      font: { options: ['.font(.system(size: 15))', '.font(.body)'], value: '.font(.system(size: 15))' },
      color: { options: ['.foregroundStyle(.black)', '.foregroundStyle(Color(white: 0.75))', '.foregroundStyle(.primary)'], value: '.foregroundStyle(.black)' },
      leaf: { options: ['// no name', '.accessibilityLabel("vegan")', '.accessibilityLabel(vegan)'], value: '// no name' },
      plus: { options: ['Image(systemName: "plus").onTapGesture { add() }', 'Button("Add \\(bread.name)", systemImage: "plus", action: add).labelStyle(.iconOnly)'], value: 'Image(systemName: "plus").onTapGesture { add() }' }
    },
    init: function () { return { heard: false, good: false, n: 0 }; },
    build: function (s) { return s.v.leaf.indexOf('(vegan)') > 0 ? [{ line: 15, msg: 'Cannot find \'vegan\' in scope' }] : []; },
    onRun: function (s) { s.said = false; s.n = 0; },
    tap: function (s, a) { if (a === 'vo') { s.said = true; var ok = s.v.leaf.indexOf('"vegan"') > 0 && s.v.plus.indexOf('Button') === 0; if (ok) s.good = true; else s.heard = true; } if (a === 'add') s.n++; },
    log: function (s) { return s.running && s.said ? ['VoiceOver: ' + voice(s)] : []; },
    screen: function (s) {
      var fixed = s.v.font.indexOf('size') > 0, col = /black/.test(s.v.color) ? 'color:#000' : /white/.test(s.v.color) ? 'color:#bfbfbf' : '';
      var row = '<div class="ph-row"><span style="font-size:20px">🍞</span><span class="' + (fixed ? 'sw-fixed' : '') + '" style="' + col + '">Rye loaf</span><span style="color:#5f8a2e">❧</span><button data-tap="add" style="margin-left:auto;border:0;background:none;color:#17807a;font-size:20px;min-width:40px;cursor:pointer">＋</button></div>';
      return top('Menu') + '<div class="ph-body"><div class="ph-list">' + row + '</div>' + (s.n ? '<span class="ph-muted">In the basket: ' + s.n + '</span>' : '') + (s.running ? '<button class="ph-btn" data-tap="vo">Let VoiceOver read the row</button>' : '') + (s.running && s.said ? '<div class="ph-card">🔊 ' + E(voice(s)) + '</div>' : '') + '</div>';
    },
    missions: [
      { text: 'Run the app and hear what VoiceOver says about the first version', done: function (s) { return s.heard; } },
      { text: 'Make the name readable in light and dark mode', done: function (s) { return /primary/.test(s.v.color); } },
      { text: 'Let the name grow with the text size', done: function (s) { return s.v.font === '.font(.body)'; } },
      { text: 'Hear "Rye loaf, vegan. Add Rye loaf, button"', done: function (s) { return s.good; } }
    ],
    solution: [{ run: true }, { tap: 'vo' }, { set: { color: '.foregroundStyle(.primary)', font: '.font(.body)' } }, { set: { leaf: '.accessibilityLabel("vegan")', plus: 'Button("Add \\(bread.name)", systemImage: "plus", action: add).labelStyle(.iconOnly)' } }, { run: true }, { tap: 'vo' }]
  });
  function voice(s) { return 'Rye loaf, ' + (s.v.leaf.indexOf('"vegan"') > 0 ? 'vegan. ' : 'leaf, image. ') + (s.v.plus.indexOf('Button') === 0 ? 'Add Rye loaf, button.' : 'plus, image.'); }

  FWIDE.labs.push({
    id: 'xcode-gift-note', lesson: 'sw-inside', after: 'Under the hood', kicker: 'Simulated Xcode · identity', title: 'The note that disappears',
    brief: 'Run the app, type a note, and turn on "It is a gift". The note is gone. Set a breakpoint in <code>GiftNote</code> to see its state, then repair the identity.',
    ide: 'xcode', project: 'Bakery', device: 'iPhone 17',
    files: [{ name: 'Checkout.swift', code: ['import SwiftUI', '', 'struct Checkout: View {', '    @State private var isGift = false', '', '    var body: some View {', '        Form {', '            Toggle("It is a gift", isOn: $isGift)', '            {{field}}', '        }', '    }', '}'].join('\n') },
      { name: 'GiftNote.swift', code: ['import SwiftUI', '', 'struct GiftNote: View {', '    @State private var text = ""', '', '    var body: some View {', '        {{trace}}', '        TextField("Note", text: $text)', '    }', '}'].join('\n') }],
    slots: {
      field: { options: ['if isGift { GiftNote().background(.pink) } else { GiftNote() }', 'GiftNote().background(isGift ? .pink : .clear)', 'GiftNote().background(isGift ? .pink : .clear).id(UUID())'], value: 'if isGift { GiftNote().background(.pink) } else { GiftNote() }' },
      trace: { options: ['// no trace', 'let _ = Self._printChanges()'], value: '// no trace' }
    },
    init: function () { return { gift: false, text: '', out: [], lost: false, kept: false, traced: false }; },
    onRun: function (s) { s.gift = false; s.text = ''; s.out = s.v.trace[0] === 'l' ? ['GiftNote: @self, @identity, _text changed.'] : []; },
    vars: function (s) { return { isGift: s.gift, text: s.text }; },
    stops: { run: [7], tap: { gift: [7], type: [8] } },
    tap: function (s, a) {
      var tr = s.v.trace[0] === 'l';
      if (a === 'type') { s.text = 'Happy birthday, Ana!'; if (tr) s.out.push('GiftNote: _text changed.'); }
      if (a === 'gift') {
        s.gift = !s.gift; var keeps = s.v.field.indexOf('GiftNote().background(isGift') === 0 && s.v.field.indexOf('UUID') < 0;
        if (keeps) { if (s.text && s.gift) s.kept = true; }
        else { if (s.text) s.lost = true; s.text = ''; if (tr) { s.out.push('GiftNote: @self, @identity, _text changed.'); s.traced = true; } }
      }
    },
    log: function (s) { return s.running ? s.out : []; },
    screen: function (s) {
      return top('Checkout') + '<div class="ph-body"><div class="ph-list"><div class="ph-row" data-tap="gift"><span>It is a gift</span><span style="margin-left:auto;width:38px;height:22px;border-radius:12px;background:' + (s.gift ? '#17807a' : '#cdb99c') + ';display:block;position:relative"><i style="position:absolute;top:2px;left:' + (s.gift ? 18 : 2) + 'px;width:18px;height:18px;border-radius:50%;background:#fffaf0"></i></span></div><div class="ph-row"' + (s.gift ? ' style="background:#eeb9c0;color:#2b2219"' : '') + '><span' + (s.text ? '' : ' class="ph-sub"') + '>' + (s.text || 'Note') + '</span></div></div>' + (s.running && !s.text ? '<button class="ph-btn alt" data-tap="type">Type "Happy birthday, Ana!"</button>' : '') + '</div>';
    },
    missions: [
      { text: 'Type a note, turn on the gift switch and lose the note', done: function (s) { return s.lost; } },
      { text: 'Turn on the trace and read "@identity" in the console when it happens', done: function (s) { return s.traced; } },
      { text: 'Repair it: the field turns pink, and the note stays', done: function (s) { return s.kept; } }
    ],
    solution: [{ run: true }, { tap: 'type' }, { tap: 'gift' }, { set: { trace: 'let _ = Self._printChanges()' } }, { run: true }, { tap: 'type' }, { tap: 'gift' }, { set: { field: 'GiftNote().background(isGift ? .pink : .clear)' } }, { run: true }, { tap: 'type' }, { tap: 'gift' }]
  });

  FW3D.labs.push({
    id: 'sw-tree-3d', lesson: 'sw-inside', kicker: '3D lab · the lasting tree', title: 'Notes come and go, the tree stays',
    brief: 'The ticking clock of the bakery. See which views are asked when one value changes, what a careless read costs, and how a new identity empties a node.',
    stats: ['Changed', 'Now at', 'Bodies asked'],
    stations: [
      { id: 'model', name: 'ShopModel', sub: 'now, breads', color: C.walnut, model: 'drum', x: -12, z: 0 },
      { id: 'root', name: 'ShopScreen', sub: 'passes the model on', color: C.plum, model: 'node', x: -4, z: 0 },
      { id: 'clock', name: 'Clock', sub: 'reads now', color: C.mustard, model: 'lamp', x: 3, z: -5 },
      { id: 'list', name: 'BreadList', sub: 'reads breads', color: C.teal, model: 'shelf', x: 3, z: 0 },
      { id: 'form', name: 'NoteField', sub: 'owns its text', color: C.rose, model: 'lock', x: 3, z: 6 },
      { id: 'screen', name: 'SCREEN', sub: 'only the differences', color: C.lake, model: 'phone', x: 12, z: 0 }
    ],
    tracks: [['model', 'clock'], ['model', 'root'], ['model', 'list'], ['root', 'clock'], ['root', 'list'], ['root', 'form'], ['clock', 'screen'], ['list', 'screen'], ['form', 'screen']],
    code: [{ f: 'ShopScreen.swift' }, { id: 'a', t: 'var body: some View {' }, { id: 'b', t: '    Clock(model: model)            // passes on, reads nothing' }, { id: 'c', t: '    Text(model.now, style: .time)  // reads now, here' }, { id: 'd', t: '    BreadList(model: model)' }, { id: 'e', t: '    if isGift { NoteField().background(.pink) } else { NoteField() }' }, { id: 'f', t: '}' }],
    scenarios: [
      { key: 'ok', label: 'The clock ticks', tone: 'ok', item: 'now', steps: [
        { at: 'model', pk: 'req', tag: 'now', result: '0', title: 'One value changes', text: 'It is a second later. The breads are the same.' },
        { at: 'clock', pk: 'req', tag: 'who read it?', result: '1', title: 'Only Clock has read it', text: 'SwiftUI remembered this when the body of Clock ran last time.', lines: ['b'] },
        { at: 'screen', pk: 'res', tag: '12:00:01', result: '1', title: 'One text is redrawn', text: 'ShopScreen, BreadList and NoteField were not asked at all.' } ] },
      { key: 'careless', label: 'The parent reads it', tone: 'warn', item: 'now', bad: ['c'], steps: [
        { at: 'model', pk: 'req', tag: 'now', result: '0', title: 'The same second', text: 'But this time the text stands directly in ShopScreen.', lines: ['c'] },
        { at: 'root', pk: 'warn', tag: 'read here', result: '1', title: 'The whole screen is asked', text: 'ShopScreen has read now, so its body runs, with everything in it.', lines: ['c'] },
        { at: 'list', pk: 'warn', tag: 'compare', result: '2', title: 'The list is made and compared again', text: 'Every second, even though no bread changed.', lines: ['d'], pop: { kind: 'warn', t: 'Work without a result', p: 'Move the reading into a small view of its own.', fix: 'ok' } } ] },
      { key: 'identity', label: 'A new identity', tone: 'bad', item: 'isGift', bad: ['e'], steps: [
        { at: 'form', pk: 'res', tag: 'Happy bi…', result: '1', title: 'The customer types a note', text: 'The text is kept in the node of this field.' },
        { at: 'root', pk: 'req', tag: 'isGift', result: '2', title: 'The gift switch is turned on', text: 'The if takes the other branch.', lines: ['e'] },
        { at: 'form', pk: 'stuck', tag: 'new node', result: '3', title: 'Another place, another node', text: 'The old node leaves together with its text. The new one starts with an empty text.', lines: ['e'], pop: { kind: 'red', t: 'The note is gone', p: 'Keep one NoteField, and change only the background colour.', fix: 'ok' } } ] }
    ]
  });
})();
