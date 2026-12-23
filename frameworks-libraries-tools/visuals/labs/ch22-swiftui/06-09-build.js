// 22.6, 22.8 and 22.9 · simulated Xcode labs, and 3D labs for layout and lazy lists
(function () {
  var C = FW3D.C, E = FWIDE.esc;
  function top(t) { return '<div class="ph-status"></div><div class="ph-nav">' + t + '</div>'; }

  /* ------------------------------------------------ 22.6 a wide button and columns that line up */
  FWIDE.labs.push({
    id: 'xcode-price-card', lesson: 'sw-layout', after: 'Under the hood', kicker: 'Simulated Xcode · layout', title: 'Columns, a wide button and a limit',
    brief: 'The prices stand in a crooked line, and the button is narrow although someone asked for a wide one. Repair both. Then switch to <b>Large text</b> below the phone and see if the card still holds.',
    ide: 'xcode', project: 'Bakery', device: 'iPhone 17',
    files: [{ name: 'PriceCard.swift', code: [
      'import SwiftUI', '', 'struct PriceCard: View {', '    var body: some View {', '        VStack(alignment: .leading, spacing: 16) {', '            Text("Bread").font(.title2.bold())', '',
      '            {{rows}}', '', '            {{button}}', '        }', '        .padding()', '        {{width}}', '    }', '}', '', '#Preview { PriceCard() }'].join('\n') },
      { name: 'BreadRows.swift', code: [
        'import SwiftUI', '', '// Each row is a stack of its own: the rows cannot line up', 'struct BreadStacks: View {', '    var body: some View {', '        VStack(alignment: .leading) {', '            ForEach(Bread.samples) { b in', '                HStack { Text(b.name); Text(b.weight); Text(b.price, format: .currency(code: "GBP")) }', '            }', '        }', '    }', '}', '',
        '// One grid: all rows share their columns', 'struct BreadGrid: View {', '    var body: some View {', '        Grid(alignment: .leading, horizontalSpacing: 14) {', '            ForEach(Bread.samples) { b in', '                GridRow { Text(b.name); Text(b.weight); Text(b.price, format: .currency(code: "GBP")).gridColumnAlignment(.trailing) }', '            }', '        }', '    }', '}'].join('\n') }],
    slots: {
      rows: { options: ['BreadStacks()', 'BreadGrid()'], value: 'BreadStacks()' },
      button: { options: ['Button("Order now") { }.buttonStyle(.borderedProminent).frame(maxWidth: .infinity)', 'Button { } label: { Text("Order now").frame(maxWidth: .infinity) }.buttonStyle(.borderedProminent)', 'Button("Order now") { }.buttonStyle(.borderedProminent).frame(width: 600)'], value: 'Button("Order now") { }.buttonStyle(.borderedProminent).frame(maxWidth: .infinity)' },
      width: { options: ['.frame(width: 390)', '.frame(maxWidth: 480)'], value: '.frame(width: 390)' }
    },
    screen: function (s) {
      var R = [['Rye loaf', '800 g', '£4.10'], ['Baguette', '250 g', '£1.90'], ['Focaccia', '1 kg', '£12.50']], grid = s.v.rows === 'BreadGrid()';
      var rows = grid ? '<div style="display:grid;grid-template-columns:auto auto auto;gap:7px 10px;justify-content:start">' + R.map(function (r) { return '<span>' + r[0] + '</span><span class="ph-muted" style="white-space:nowrap">' + r[1] + '</span><span style="text-align:right">' + r[2] + '</span>'; }).join('') + '</div>'
        : R.map(function (r) { return '<div style="display:flex;gap:6px"><span>' + r[0] + '</span><span class="ph-muted" style="white-space:nowrap">' + r[1] + '</span><span>' + r[2] + '</span></div>'; }).join('');
      var b = s.v.button, st = 'background:#17807a;color:#fff8ec;border-radius:12px;padding:8px 12px;font-weight:700;text-align:center;';
      var btn = b.indexOf('label:') > 0 ? '<div style="' + st + '">Order now</div>' : b.indexOf('600') > 0 ? '<div style="width:420px;margin-left:-110px;outline:1px dashed #c8372d;text-align:center"><span style="display:inline-block;' + st + '">Order now</span></div>' : '<div style="outline:1px dashed #a8957a;text-align:center"><span style="display:inline-block;' + st + '">Order now</span></div>';
      var fixed = s.v.width === '.frame(width: 390)';
      return '<div class="ph-status"></div><div class="ph-body" style="justify-content:center;overflow:hidden"><div class="ph-card" style="display:grid;gap:9px;' + (fixed ? 'width:204px;margin-left:-11px;border-radius:0' : '') + '"><b style="font-size:17px">Bread</b>' + rows + btn + '</div>' +
        '<span class="ph-muted" style="text-align:center">' + (fixed ? 'The card is wider than this phone' : 'Fits every width up to 480') + '</span></div>';
    },
    missions: [
      { text: 'Line up names, weights and prices in columns', done: function (s) { return s.v.rows === 'BreadGrid()'; } },
      { text: 'Make the coloured button as wide as the card', done: function (s) { return s.v.button.indexOf('label:') > 0; } },
      { text: 'Let the card follow the width, up to a limit', done: function (s) { return s.v.width === '.frame(maxWidth: 480)'; } }
    ],
    solution: [{ set: { rows: 'BreadGrid()' } }, { set: { button: 'Button { } label: { Text("Order now").frame(maxWidth: .infinity) }.buttonStyle(.borderedProminent)' } }, { set: { width: '.frame(maxWidth: 480)' } }]
  });

  FW3D.labs.push({
    id: 'sw-offer-3d', lesson: 'sw-layout', kicker: '3D lab · offer, choose, place', title: 'A size travels down, an answer comes back',
    brief: 'Follow one offer from the screen to a text and back. Then see why a wide frame does not make a wide button, and what a fixed width does to a small phone.',
    stats: ['View', 'Now at', 'Size'],
    stations: [
      { id: 'screen', name: 'SCREEN', sub: '350 points wide', color: C.lake, model: 'phone', x: -12, z: 0 },
      { id: 'stack', name: 'VStack', sub: 'passes the offer on', color: C.walnut, model: 'shelf', x: -5, z: 0 },
      { id: 'frame', name: '.frame', sub: 'an invisible box', color: C.mustard, model: 'crate', x: 2, z: -4 },
      { id: 'button', name: 'Button', sub: 'hugs its label', color: C.teal, model: 'box', x: 8, z: -4 },
      { id: 'text', name: 'Text', sub: 'hugs its letters', color: C.persimmon, model: 'sign', x: 12, z: 2 },
      { id: 'spacer', name: 'Spacer', sub: 'takes the rest', color: C.moss, model: 'plant', x: 3, z: 5 }
    ],
    tracks: [['screen', 'stack'], ['stack', 'frame'], ['frame', 'button'], ['button', 'text'], ['stack', 'spacer']],
    code: [{ f: 'OrderBar.swift' }, { id: 'a', t: 'VStack {' }, { id: 'b', t: '    Button("Order") { }' }, { id: 'c', t: '        .frame(maxWidth: .infinity)' }, { id: 'd', t: '        .frame(width: 500)' }, { id: 'e', t: '    Button { } label: { Text("Order").frame(maxWidth: .infinity) }' }, { id: 'f', t: '    Spacer()' }, { id: 'g', t: '}' }],
    scenarios: [
      { key: 'ok', label: 'A wide label', tone: 'ok', item: 'Button', steps: [
        { at: 'screen', pk: 'req', tag: '350', result: 'offer 350', title: 'The screen offers 350 points', text: 'That is the width inside the safe area and the padding.' },
        { at: 'stack', pk: 'req', tag: '350', result: 'offer 350', title: 'The stack passes it on', text: 'Each child may use the full width.', lines: ['a'] },
        { at: 'button', pk: 'req', tag: '350', result: 'offer 350', title: 'The button asks its label', text: 'A button is always as large as its label and some padding.', lines: ['e'] },
        { at: 'text', pk: 'res', tag: 'infinity', result: 'takes 318', title: 'The label takes everything', text: 'The frame is inside the button, around the text. So the label fills the offer.', lines: ['e'] },
        { at: 'stack', pk: 'res', tag: '350', result: 'button 350', title: 'The answer comes back', text: 'The coloured button is 350 points wide. The stack puts it in place.', lines: ['e'] },
        { at: 'spacer', pk: 'res', tag: 'the rest', result: 'height left', title: 'The spacer takes what is left', text: 'It pushes the button to the top.', lines: ['f'] } ] },
      { key: 'narrow', label: 'A wide box, a narrow button', tone: 'warn', item: 'Button', bad: ['c'], steps: [
        { at: 'stack', pk: 'req', tag: '350', result: 'offer 350', title: 'The same offer', text: 'This time the frame is around the button.', lines: ['b', 'c'] },
        { at: 'frame', pk: 'req', tag: '350', result: 'box 350', title: 'The box takes 350', text: 'maxWidth infinity means: as wide as I am allowed to be.', lines: ['c'] },
        { at: 'button', pk: 'res', tag: 'I need 78', result: 'button 78', title: 'The button chooses 78', text: 'It hugs its label. The parent has to accept that.', lines: ['b'] },
        { at: 'frame', pk: 'warn', tag: '78 in 350', result: 'button 78', title: 'A small button in a wide box', text: 'You see a narrow button in the middle. Only the empty space became wide.', lines: ['c'], pop: { kind: 'warn', t: 'The box is wide, the button is not', p: 'Put the frame on the label, inside the button.', fix: 'ok' } } ] },
      { key: 'fixed', label: 'A fixed width', tone: 'bad', item: 'Button', bad: ['d'], steps: [
        { at: 'stack', pk: 'req', tag: '350', result: 'offer 350', title: 'The offer is 350', text: 'On this phone, there is not more.', lines: ['a'] },
        { at: 'frame', pk: 'stuck', tag: '500!', result: 'box 500', title: 'The box insists on 500', text: 'A fixed width ignores the offer.', lines: ['d'] },
        { at: 'screen', pk: 'stuck', tag: 'too wide', result: 'cut off', title: 'It hangs over both edges', text: 'The parent has to accept the size, so the content leaves the screen.', lines: ['d'], pop: { kind: 'red', t: 'Wider than the screen', p: 'Use maxWidth instead of width. It means "up to".', fix: 'ok' } } ] }
    ]
  });

  /* ------------------------------------------------ 22.8 the lazy shelf and identity */
  FW3D.labs.push({
    id: 'sw-lazy-shelf-3d', lesson: 'sw-lists', kicker: '3D lab · lazy rows', title: 'The lazy bakery shelf',
    brief: 'A list with 2,000 breads. Watch which rows are built when you scroll, what happens without laziness, and what a bad id does to a tick.',
    stats: ['Row', 'Now at', 'Rows built'],
    stations: [
      { id: 'data', name: '2,000 BREADS', sub: 'your array', color: C.walnut, model: 'drum', x: -12, z: -3 },
      { id: 'foreach', name: 'ForEach', sub: 'pairs items and ids', color: C.plum, model: 'gate', x: -5, z: -3 },
      { id: 'list', name: 'List', sub: 'builds what is near', color: C.teal, model: 'shelf', x: 2, z: -3 },
      { id: 'screen', name: 'SCREEN', sub: '8 rows visible', color: C.lake, model: 'phone', x: 10, z: -3 },
      { id: 'state', name: 'ROW STATE', sub: 'kept per id', color: C.mustard, model: 'lock', x: 2, z: 5 },
      { id: 'stackv', name: 'VStack', sub: 'builds everything', color: C.persimmon, model: 'stack', x: -5, z: 5 }
    ],
    tracks: [['data', 'foreach'], ['foreach', 'list'], ['list', 'screen'], ['list', 'state'], ['foreach', 'stackv'], ['stackv', 'screen']],
    code: [{ f: 'MenuList.swift' }, { id: 'a', t: 'List {' }, { id: 'b', t: '    ForEach(breads) { BreadRow(bread: $0) }       // id: bread.id' }, { id: 'c', t: '    ForEach(0..<breads.count, id: \\.self) { … }    // id: position' }, { id: 'd', t: '}' }, { id: 'e', t: 'ScrollView { VStack { ForEach(breads) { … } } }' }],
    scenarios: [
      { key: 'ok', label: 'List with real ids', tone: 'ok', item: 'Rye loaf', steps: [
        { at: 'data', pk: 'req', tag: '2,000', result: '0', title: 'All breads are in memory', text: 'The data itself is small: names, prices, ids.' },
        { at: 'foreach', pk: 'req', tag: 'ids', result: '0', title: 'Each bread has an id', text: 'ForEach knows which row belongs to which bread, but builds nothing yet.', lines: ['b'] },
        { at: 'list', pk: 'req', tag: 'near', result: '10', title: 'The list asks for ten rows', text: 'Eight are visible, and a few more wait at the edge.', lines: ['a'] },
        { at: 'screen', pk: 'res', tag: 'shown', result: '10', title: 'The page is there at once', text: 'It does not matter if the array has 20 or 20,000 items.' },
        { at: 'state', pk: 'res', tag: 'id 7', result: '12', title: 'Scroll and tick a row', text: 'The tick belongs to id 7. Insert or remove others, and it stays with the rye loaf.' } ] },
      { key: 'eager', label: 'VStack: everything at once', tone: 'warn', item: 'Rye loaf', bad: ['e'], steps: [
        { at: 'foreach', pk: 'req', tag: '2,000', result: '0', title: 'The same data', text: 'But the container is a VStack.', lines: ['e'] },
        { at: 'stackv', pk: 'warn', tag: '2,000 rows', result: '2,000', title: 'It builds all of them', text: 'A VStack has to know the height of every child before it can place one.', lines: ['e'] },
        { at: 'screen', pk: 'warn', tag: 'late', result: '2,000', title: 'The page opens late', text: 'You see eight rows and have paid for 2,000.', pop: { kind: 'warn', t: 'The page freezes while it opens', p: 'Use a List, or a LazyVStack.', fix: 'ok' } } ] },
      { key: 'position', label: 'The position as id', tone: 'bad', item: 'Rye loaf', bad: ['c'], steps: [
        { at: 'state', pk: 'res', tag: 'id 1', result: '10', title: 'You tick the rye loaf', text: 'It is in second place, so its id is 1.', lines: ['c'] },
        { at: 'data', pk: 'req', tag: 'remove 0', result: '10', title: 'The first bread is sold out', text: 'It is removed. The rye loaf moves to position 0.' },
        { at: 'foreach', pk: 'stuck', tag: '0 … 1998', result: '10', title: 'Which row is gone?', text: 'The ids 0 to 1998 are still there. For SwiftUI, only the last one is missing.', lines: ['c'] },
        { at: 'screen', pk: 'stuck', tag: 'wrong tick', result: '10', title: 'The tick is on the baguette', text: 'It stayed with id 1, and that is another bread now.', pop: { kind: 'red', t: 'The state is on the wrong row', p: 'Use an id that belongs to the bread, not to its place.', fix: 'ok' } } ] }
    ]
  });
  FWIDE.labs.push({
    id: 'xcode-menu-rows', lesson: 'sw-lists', after: 'Under the hood', kicker: 'Simulated Xcode · search and delete', title: 'The wrong bread goes missing',
    brief: 'The list works, until someone searches. Run the app, search for "rye" and delete the first result. Look at what is gone, find the reason with a breakpoint on line 18, and repair it.',
    ide: 'xcode', project: 'Bakery', device: 'iPhone 17',
    files: [{ name: 'MenuList.swift', code: [
      'import SwiftUI', '', 'struct MenuList: View {', '    @State private var breads = Bread.samples', '    @State private var query = ""', '', '    private var found: [Bread] {', '        query.isEmpty ? breads : breads.filter { $0.name.localizedStandardContains(query) }', '    }', '',
      '    var body: some View {', '        List {', '            {{each}} { bread in', '                Text(bread.name)', '            }', '            .onDelete { offsets in', '                guard let i = offsets.first else { return }', '                {{remove}}', '            }', '        }', '        .searchable(text: $query)', '        {{empty}}', '    }', '}'].join('\n') },
      { name: 'Bread.swift', code: ['import Foundation', '', 'struct Bread: Identifiable {', '    let id: Int', '    var name: String', '', '    static let samples = [', '        Bread(id: 1, name: "Croissant"),', '        Bread(id: 2, name: "Rye loaf"),', '        Bread(id: 3, name: "Baguette"),', '        Bread(id: 4, name: "Rye rolls")', '    ]', '}'].join('\n') }],
    slots: {
      each: { options: ['ForEach(found)', 'ForEach(found, id: \\.nam)', 'ForEach(breads)'], value: 'ForEach(found)' },
      remove: { options: ['breads.remove(at: i)', 'found.remove(at: i)', 'breads.removeAll { $0.id == found[i].id }'], value: 'breads.remove(at: i)' },
      empty: { options: ['// nothing for an empty result', '.overlay { if found.isEmpty { ContentUnavailableView.search(text: query) } }'], value: '// nothing for an empty result' }
    },
    init: function () { return { breads: ['Croissant', 'Rye loaf', 'Baguette', 'Rye rolls'], q: '', wrong: false, right: false, none: false }; },
    build: function (s) { var e = []; if (/nam\)/.test(s.v.each)) e.push({ line: 13, msg: 'Value of type \'Bread\' has no member \'nam\'' }); if (/^found/.test(s.v.remove)) e.push({ line: 18, msg: 'Cannot use mutating member on immutable value: \'found\' is a get-only property' }); return e; },
    onRun: function (s) { s.breads = ['Croissant', 'Rye loaf', 'Baguette', 'Rye rolls']; s.q = ''; s.last = ''; },
    stops: { tap: { del: [17, 18] } },
    vars: function (s) { var f = s.breads.filter(function (b) { return b.toLowerCase().indexOf(s.q.toLowerCase()) >= 0; }); return { query: s.q, i: 0, 'found[i].name': f[0] || null, 'breads[i].name': s.breads[0] || null, 'breads.count': s.breads.length }; },
    tap: function (s, a) {
      if (a === 'rye') s.q = 'rye'; if (a === 'pizza') s.q = 'pizza'; if (a === 'clear') s.q = '';
      if (a === 'pizza' && /overlay/.test(s.v.empty)) s.none = true;
      if (a === 'del') {
        var all = s.v.each === 'ForEach(breads)', f = all ? s.breads : s.breads.filter(function (b) { return b.toLowerCase().indexOf(s.q.toLowerCase()) >= 0; }), seen = f[0];
        var real = s.breads.filter(function (b) { return b.toLowerCase().indexOf(s.q.toLowerCase()) >= 0; }), gone = /^breads.remove\(/.test(s.v.remove) ? s.breads[0] : real[0];
        s.breads = s.breads.filter(function (b) { return b !== gone; }); s.last = 'Swiped: ' + seen + '. Removed: ' + gone;
        if (s.q) { if (seen !== gone) s.wrong = true; else if (!all) s.right = true; }
      }
    },
    log: function (s) { return s.running && s.last ? [s.last] : []; },
    screen: function (s) {
      var f = s.v.each === 'ForEach(breads)' ? s.breads : s.breads.filter(function (b) { return b.toLowerCase().indexOf(s.q.toLowerCase()) >= 0; });
      var chips = s.running ? '<div class="ph-hstack" style="flex-wrap:wrap"><button class="ph-btn alt" style="width:auto;padding:4px 9px" data-tap="rye">type "rye"</button><button class="ph-btn alt" style="width:auto;padding:4px 9px" data-tap="pizza">type "pizza"</button>' + (s.q ? '<button class="ph-btn text" style="width:auto;padding:4px" data-tap="clear">✕</button>' : '') + '</div>' : '';
      var list = f.length ? '<div class="ph-list">' + f.map(function (b, i) { return '<div class="ph-row"><span>' + E(b) + '</span>' + (i === 0 && s.running ? '<button data-tap="del" style="margin-left:auto;border:0;background:#c8372d;color:#fff;border-radius:7px;padding:4px 8px;font:inherit;font-weight:700;cursor:pointer">Delete</button>' : '') + '</div>'; }).join('') + '</div>'
        : /overlay/.test(s.v.empty) ? '<div style="text-align:center;margin:40px 8px"><div style="font-size:28px">⌕</div><b>No Results for "' + E(s.q) + '"</b><div class="ph-muted">Check the spelling or try a new search.</div></div>' : '';
      return top('Menu') + '<div class="ph-body"><div class="ph-field">⌕ ' + (s.q ? E(s.q) : 'Search') + '</div>' + chips + list + '</div>';
    },
    missions: [
      { text: 'Search for "rye", delete the first result and see the wrong bread go', done: function (s) { return s.wrong; } },
      { text: 'Repair it: the bread that was swiped is the one that goes', done: function (s) { return s.right; } },
      { text: 'Give a search without results a friendly page, and look at it', done: function (s) { return s.none; } }
    ],
    solution: [{ run: true }, { tap: 'rye' }, { tap: 'del' }, { set: { remove: 'breads.removeAll { $0.id == found[i].id }' } }, { run: true }, { tap: 'rye' }, { tap: 'del' }, { set: { empty: '.overlay { if found.isEmpty { ContentUnavailableView.search(text: query) } }' } }, { run: true }, { tap: 'pizza' }]
  });

  /* ------------------------------------------------ 22.9 the order form */
  FWIDE.labs.push({
    id: 'xcode-order-form', lesson: 'sw-forms', kicker: 'Simulated Xcode · forms', title: 'An order form people finish',
    brief: 'This form is grey and silent, brings up the wrong keyboard, and sends two orders to impatient people. Run it, try to order, then improve it step by step.',
    ide: 'xcode', project: 'Bakery', device: 'iPhone 17',
    files: [{ name: 'OrderForm.swift', code: [
      'import SwiftUI', '', 'struct OrderForm: View {', '    @State private var phone = ""', '    @State private var showErrors = false', '    @State private var isSending = false', '    let send: (String) async -> Void', '', '    private var phoneError: String? {', '        phone.filter(\\.isNumber).count < 9 ? "At least 9 digits" : nil', '    }', '',
      '    var body: some View {', '        Form {', '            TextField("Phone", text: $phone)', '                {{keyboard}}', '            if showErrors, let phoneError {', '                Text(phoneError).foregroundStyle(.red)', '            }', '            Button(isSending ? "Sending…" : "Order") { submit() }', '                {{off}}', '        }', '    }', '',
      '    private func submit() {', '        showErrors = true', '        guard phoneError == nil else { return }', '        isSending = true', '        Task {', '            await send(phone)', '            isSending = false', '        }', '    }', '}'].join('\n') }],
    slots: {
      keyboard: { options: ['.keyboardType(.default)', '.keyboardType(.phonePad)', '.keyboardType(.phone)'], value: '.keyboardType(.default)' },
      off: { options: ['.disabled(phoneError != nil)', '// always on', '.disabled(isSending)'], value: '.disabled(phoneError != nil)' }
    },
    init: function () { return { phone: '', kb: false, tried: false, sending: false, orders: 0, grey: false, told: false, pad: false, once: false, taps2: 0 }; },
    build: function (s) { return /\.phone\)$/.test(s.v.keyboard) ? [{ line: 16, msg: 'Type \'UIKeyboardType\' has no member \'phone\'' }] : []; },
    onRun: function (s) { s.phone = ''; s.kb = false; s.tried = false; s.sending = false; s.orders = 0; s.taps2 = 0; },
    stops: { tap: { order: [26, 27, 28, 30] } },
    vars: function (s) { return { phone: s.phone, phoneError: s.phone.length < 9 ? 'At least 9 digits' : null, showErrors: s.tried, isSending: s.sending }; },
    tap: function (s, a) {
      var bad = s.phone.length < 9;
      if (a === 'field') { s.kb = true; if (/phonePad/.test(s.v.keyboard)) s.pad = true; }
      if (a === 'type') { s.phone = '02079460000'; s.kb = false; }
      if (a === 'grey') s.grey = true;
      if (a === 'order') {
        s.kb = false; s.tried = true;
        if (bad) { s.told = true; return; }
        if (s.sending && /isSending/.test(s.v.off)) { s.taps2++; if (s.orders === 1) s.once = true; return; }
        s.sending = true; s.orders++;
      }
    },
    log: function (s) { var o = []; for (var i = 1; i <= s.orders; i++) o.push('send() called: order ' + i + (i > 1 ? '  ✕ a second cake' : '')); return s.running ? o : []; },
    screen: function (s) {
      var bad = s.phone.length < 9, greyOn = /phoneError/.test(s.v.off) && bad, off = greyOn || (s.sending && /isSending/.test(s.v.off));
      var pad = /phonePad/.test(s.v.keyboard), kb = s.kb ? '<div style="margin:auto -10px -18px;background:#d9c5a4;padding:8px 6px 22px;display:grid;gap:5px;grid-template-columns:repeat(' + (pad ? 3 : 10) + ',1fr);color:#2b2219">' + (pad ? '123456789*0#' : 'qwertyuiopasdfghjklzxcvbnm').split('').map(function (k) { return '<span style="background:#fbf4ea;border-radius:5px;text-align:center;padding:' + (pad ? 5 : 4) + 'px 0;font-size:' + (pad ? 14 : 11) + 'px">' + k + '</span>'; }).join('') + '<button data-tap="type" class="ph-btn" style="grid-column:1/-1;padding:6px">' + (pad ? 'Type the number' : 'Look for the digits, then type') + '</button></div>' : '';
      return top('Order') + '<div class="ph-body"><div class="ph-list"><div class="ph-row" ' + (s.running ? 'data-tap="field"' : '') + '><span' + (s.phone ? '' : ' class="ph-sub"') + '>' + (s.phone || 'Phone') + '</span></div>' + (s.tried && bad ? '<div class="ph-row" style="color:#c8372d">At least 9 digits</div>' : '') +
        '<div class="ph-row" ' + (s.running ? 'data-tap="' + (greyOn ? 'grey' : 'order') + '"' : '') + ' style="font-weight:700;color:' + (off ? '#a8957a' : '#17807a') + '">' + (s.sending ? 'Sending…' : 'Order') + '</div></div>' + (s.sending ? '<span class="ph-muted" style="text-align:center">Slow network… tap again?</span>' : s.grey && greyOn ? '<span class="ph-muted" style="text-align:center">Nothing happens. Why?</span>' : '') + kb + '</div>';
    },
    missions: [
      { text: 'Tap the grey button and notice that nobody tells you what is missing', done: function (s) { return s.grey; } },
      { text: 'Order without a number and get a clear message', done: function (s) { return s.told; } },
      { text: 'Bring up a keyboard with digits', done: function (s) { return s.pad; } },
      { text: 'Tap Order twice on the slow network, and send only one order', done: function (s) { return s.once; } }
    ],
    solution: [{ run: true }, { tap: 'grey' }, { set: { keyboard: '.keyboardType(.phonePad)', off: '.disabled(isSending)' } }, { run: true }, { tap: 'order' }, { tap: 'field' }, { tap: 'type' }, { tap: 'order' }, { tap: 'order' }]
  });
})();
