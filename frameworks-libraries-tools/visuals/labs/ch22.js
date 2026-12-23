// Chapter 22 · labs: four simulated Xcode labs (build errors and previews, a product card layout, @State versus
// @Binding, a menu list that loads from the network), a 3D lab of a SwiftUI redraw, a terminal lab that tests and
// ships to TestFlight, and two pictures
(function () {
  var C = FW3D.C, E = FWIDE.esc;

  FWPICS.push({ lesson: 'xcodetour', file: 'ch22-xcode-workshop.jpg', title: 'Xcode as a workshop',
    alt: 'A cosy isometric diorama of a wooden workshop laid out like Xcode. Labelled areas: "Navigator" (a shelf of labelled file drawers on the left), "Editor" (a central workbench with a sheet of Swift code), "Canvas preview" (a small phone on an easel showing a product card), "Simulator" (a larger phone on a stand), "Debug console" (a chalkboard at the front with a red crash line), "Signing & Capabilities" (a key rack and stamps) and "Instruments" (a gauge panel). Warm oak, cream, terracotta, teal and moss colours.',
    caption: 'Navigator on the left, editor in the middle, the canvas preview beside it, the console below, signing and capabilities in the project settings: the same layout every time you open Xcode.' });

  FWPICS.push({ lesson: 'swiftuistate', file: 'ch22-swiftui-state.jpg', title: 'From a tap to new pixels',
    alt: 'A warm infographic titled "HOW SWIFTUI UPDATES THE SCREEN" with five titled boxes joined by labelled arrows: "1 Tap" (a finger on a plus button), "2 State changes" (@State quantity 1 to 2), "3 body runs again" (a small view tree), "4 Diff" (old and new trees compared, one node highlighted), "5 Redraw" (a phone list where only "Item 2" is highlighted). Three cards below compare "@State: owned here", "@Binding: edits the parent\'s value", "@Observable: only readers redraw". A red strip reads "Bug: child keeps its own @State copy, parent never updates". Takeaway banner: "One source of truth. Views are a function of state."',
    caption: 'A tap changes state; SwiftUI runs body for the views that depend on it, compares the result with the last one and redraws only what changed. Each value has one owner.' });

  /* --------------------------------------------------------------- IDE 1: build errors, previews and a nil crash */
  FWIDE.labs.push({
    id: 'xcode-errors', lesson: 'xcodetour', kicker: 'Simulated Xcode · build, preview, debug', title: 'Fix the build, then catch the crash in a preview',
    brief: 'A profile header that does not build yet. Read the error in the editor and the issue navigator, fix it, then use a second preview to find the crash waiting for guest users before you run the app.',
    ide: 'xcode', project: 'Bakery', device: 'iPhone 17', startsBroken: true,
    files: [
      { name: 'ProfileHeader.swift', code: [
        'import SwiftUI',
        '',
        'struct ProfileHeader: View {',
        '    let user: User',
        '    let product: Product        // today\'s favourite',
        '',
        '    var body: some View {',
        '        VStack(alignment: .leading, spacing: 6) {',
        '            {{nick}}',
        '                .font(.title2.bold())',
        '            Text("Favourite: \\(product.name)")',
        '            {{priceText}}',
        '                .foregroundStyle(.secondary)',
        '        }',
        '        .padding()',
        '    }',
        '}',
        '',
        '#Preview {',
        '    ProfileHeader(user: {{previewUser}}, product: .croissant)',
        '}'].join('\n') },
      { name: 'User.swift', code: [
        'struct User: Identifiable {',
        '    let id: Int',
        '    var nickname: String?      // guests have no nickname',
        '',
        '    static let ana = User(id: 42, nickname: "Ana B")',
        '    static let guest = User(id: 0, nickname: nil)',
        '}'].join('\n') },
      { name: 'BakeryApp.swift' }, { name: 'Assets.xcassets' }
    ],
    slots: {
      nick: { options: ['Text(user.nickname!)', 'Text(user.nickname ?? "Guest")'], value: 'Text(user.nickname!)' },
      priceText: { options: ['Text(product.price)', 'Text("\\(product.price)")', 'Text(product.price, format: .currency(code: "GBP"))'], value: 'Text(product.price)' },
      previewUser: { options: ['.ana', '.guest'], value: '.ana' }
    },
    init: function () { return { user: null, crashed: false, previewCrashSeen: false, guestOk: false, priceOk: false }; },
    build: function (s) { return s.v.priceText === 'Text(product.price)' ? [{ line: 12, msg: 'No exact matches in call to initializer' }] : []; },
    onChange: function (s) {
      s.user = null; s.crashed = false;
      var builds = s.v.priceText !== 'Text(product.price)';
      if (builds && s.v.priceText.indexOf('currency') > 0) s.priceOk = true;
      if (builds && s.v.previewUser === '.guest' && s.v.nick.indexOf('!') > 0) s.previewCrashSeen = true;
    },
    onRun: function (s) { s.user = null; s.crashed = false; },
    tap: function (s, a) {
      if (a === 'ana' || a === 'guest') {
        if (a === 'guest' && s.v.nick.indexOf('!') > 0) { s.crashed = true; return; }
        s.user = a; if (a === 'guest') s.guestOk = true;
      }
      if (a === 'signout') s.user = null;
    },
    screen: function (s) {
      var price = s.v.priceText.indexOf('currency') > 0 ? '£2.40' : '2.4';
      function header(u) {
        return '<div class="ph-card" style="display:grid;gap:4px"><b style="font-size:17px">' + E(u === 'guest' ? 'Guest' : 'Ana B') + '</b><span>Favourite: Croissant</span><span class="ph-muted">' + price + '</span></div>';
      }
      if (!s.running) {
        if (s.v.previewUser === '.guest' && s.v.nick.indexOf('!') > 0) return '<div class="ph-paused"><b>Preview crashed</b><span>ProfileHeader.swift:9: Fatal error: Unexpectedly found nil while unwrapping an Optional value</span></div>';
        return '<div class="ph-status"></div><div class="ph-body">' + header(s.v.previewUser === '.guest' ? 'guest' : 'ana') + '<span class="ph-muted" style="text-align:center">Canvas · #Preview with ' + E(s.v.previewUser) + '</span></div>';
      }
      if (s.crashed) return '<div class="ph-status"></div><div class="ph-body" style="justify-content:center;text-align:center"><div class="ph-big" style="font-size:30px">✕</div><b>Bakery quit</b><span class="ph-muted">Look at the console in Xcode.</span></div>';
      if (!s.user) return '<div class="ph-status"></div><div class="ph-nav">Welcome</div><div class="ph-body" style="gap:10px;padding-top:30px"><button class="ph-btn" data-tap="ana">Sign in as Ana</button><button class="ph-btn alt" data-tap="guest">Continue as guest</button></div>';
      return '<div class="ph-status"></div><div class="ph-nav">Profile</div><div class="ph-body">' + header(s.user) + '<button class="ph-btn text" data-tap="signout">Sign out</button></div>';
    },
    vars: function (s) { var g = s.crashed || s.user === 'guest'; return s.crashed || s.user ? { 'user.id': g ? 0 : 42, 'user.nickname': g ? null : 'Ana B', 'product.name': 'Croissant', 'product.price': 2.4 } : {}; },
    crash: function (s) { return s.crashed ? { line: 9, msg: 'Fatal error: Unexpectedly found nil while unwrapping an Optional value', stack: ['ProfileHeader.body.getter at ProfileHeader.swift:9', 'ViewBodyAccessor.updateBody', 'BakeryApp.main'] } : null; },
    log: function (s) {
      if (s.running && s.user) return ['Signed in: ' + s.user];
      return [];
    },
    missions: [
      { text: 'Fix the build error so the preview shows the price as £2.40', done: function (s) { return s.priceOk; } },
      { text: 'Switch the preview to the guest user and see it crash in the canvas', done: function (s) { return s.previewCrashSeen; } },
      { text: 'Run the app and continue as a guest without crashing', done: function (s) { return s.guestOk; } }
    ],
    solution: [{ set: { priceText: 'Text(product.price, format: .currency(code: "GBP"))' } }, { set: { previewUser: '.guest' } }, { set: { nick: 'Text(user.nickname ?? "Guest")' } }, { run: true }, { tap: 'guest' }]
  });

  /* --------------------------------------------------------------- IDE 2: product card layout */
  FWIDE.labs.push({
    id: 'xcode-layout', lesson: 'swiftuiviews', kicker: 'Simulated Xcode · canvas preview', title: 'Lay out a product row',
    brief: 'The designer wants a row: a small square photo on the left, the name and price next to it, a + button at the right edge, and a soft orange background that includes the padding. Change the code and watch the canvas; no need to run.',
    ide: 'xcode', project: 'Bakery', device: 'iPhone 17',
    files: [
      { name: 'ProductRow.swift', code: [
        'import SwiftUI',
        '',
        'struct ProductRow: View {',
        '    let product: Product',
        '',
        '    var body: some View {',
        '        {{stack}}(spacing: 12) {',
        '            Image(product.imageName)',
        '                {{imageMods}}',
        '            VStack(alignment: .leading) {',
        '                Text(product.name).font(.headline)',
        '                Text(product.price, format: .currency(code: "GBP"))',
        '            }',
        '            {{spacer}}',
        '            Image(systemName: "plus.circle.fill")',
        '        }',
        '        {{order}}',
        '    }',
        '}',
        '',
        '#Preview { ProductRow(product: .croissant) }'].join('\n') },
      { name: 'Product.swift', code: [
        'struct Product: Identifiable, Hashable {',
        '    let id: Int',
        '    let name: String',
        '    let price: Double',
        '    let imageName: String',
        '',
        '    static let croissant = Product(id: 1, name: "Croissant", price: 2.40, imageName: "croissant")',
        '}'].join('\n') },
      { name: 'Assets.xcassets' }
    ],
    slots: {
      stack: { options: ['VStack', 'HStack', 'ZStack'], value: 'VStack' },
      imageMods: { options: ['.frame(width: 56, height: 56)', '.scaledToFill().resizable().frame(width: 56, height: 56)', '.resizable().scaledToFill().frame(width: 56, height: 56).clipShape(.rect(cornerRadius: 10))'], value: '.frame(width: 56, height: 56)' },
      spacer: { options: ['// nothing here', 'Spacer()'], value: '// nothing here' },
      order: { options: ['.background(.orange.opacity(0.15)).padding(12)', '.padding(12).background(.orange.opacity(0.15), in: .rect(cornerRadius: 14))'], value: '.background(.orange.opacity(0.15)).padding(12)' }
    },
    build: function (s) { return s.v.imageMods.indexOf('.scaledToFill().resizable()') === 0 ? [{ line: 9, msg: 'Value of type \'some View\' has no member \'resizable\'' }] : []; },
    screen: function (s) {
      var v = s.v, row = v.stack === 'HStack', z = v.stack === 'ZStack', sized = v.imageMods.indexOf('resizable') > 0;
      var img = sized ? '<div style="width:46px;height:46px;border-radius:9px;background:linear-gradient(135deg,#d9622b,#d99a12);display:grid;place-items:center;color:#fff8ec;font-size:20px;flex:none">🥐</div>'
        : '<div style="width:150px;height:110px;background:linear-gradient(135deg,#d9622b,#d99a12);display:grid;place-items:center;color:#fff8ec;font-size:40px;flex:none;margin:-6px 0 0 -6px">🥐<span style="font-size:9px;position:absolute">1024×768 photo</span></div>';
      var text = '<div style="display:grid;gap:1px' + (z ? ';position:absolute;left:12px;top:12px' : '') + '"><b style="font-size:14px">Croissant</b><span>£2.40</span></div>';
      var plus = '<span style="font-size:20px;color:#d9622b' + (z ? ';position:absolute;right:12px;top:12px' : '') + (row && v.spacer === 'Spacer()' ? ';margin-left:auto' : '') + '">⊕</span>';
      var inner = '<div style="display:flex;' + (row ? 'flex-direction:row;align-items:center' : 'flex-direction:column;align-items:center') + ';gap:9px;position:relative;overflow:visible' + (v.spacer === 'Spacer()' && !row && !z ? ';min-height:230px' : '') + '">' + img + text + (v.spacer === 'Spacer()' && !row && !z ? '<div style="flex:1"></div>' : '') + plus + '</div>';
      var bgFirst = v.order.indexOf('.background') === 0;
      var card = bgFirst ? '<div style="padding:10px"><div style="background:#f3d2ae">' + inner + '</div></div>' : '<div style="padding:10px;background:#f3d2ae;border-radius:12px">' + inner + '</div>';
      return '<div class="ph-status"></div><div class="ph-nav">Menu</div><div class="ph-body" style="overflow:hidden">' + card + '<span class="ph-muted" style="text-align:center;margin-top:auto">Canvas · ProductRow</span></div>';
    },
    missions: [
      { text: 'Put the photo, text and button in one row', done: function (s) { return s.v.stack === 'HStack'; } },
      { text: 'Shrink the photo to a rounded 56×56 square (the build must pass)', done: function (s) { return s.v.imageMods.indexOf('.resizable().scaledToFill()') === 0; } },
      { text: 'Push the + to the right edge and let the background include the padding', done: function (s) { return s.v.spacer === 'Spacer()' && s.v.order.indexOf('.padding') === 0; } }
    ],
    solution: [{ set: { stack: 'HStack' } }, { set: { imageMods: '.scaledToFill().resizable().frame(width: 56, height: 56)' } }, { set: { imageMods: '.resizable().scaledToFill().frame(width: 56, height: 56).clipShape(.rect(cornerRadius: 10))' } }, { set: { spacer: 'Spacer()', order: '.padding(12).background(.orange.opacity(0.15), in: .rect(cornerRadius: 14))' } }]
  });

  /* --------------------------------------------------------------- 3D: a SwiftUI redraw */
  FW3D.labs.push({
    id: 'swiftui-redraw-3d', lesson: 'swiftuistate', kicker: '3D lab · a SwiftUI update', title: 'One tap, one redraw',
    brief: 'Follow a tap on the + button through state, body, the diff and the screen. Then see the classic bug where the child keeps its own copy, and how an @Observable basket redraws only the views that read it.',
    stats: ['Value', 'Now at', 'On screen'],
    stations: [
      { id: 'tap', name: 'TAP', sub: 'user presses +', color: C.persimmon, model: 'phone', x: -13, z: 0 },
      { id: 'child', name: 'QuantityStepper', sub: 'child view', color: C.lake, model: 'box', x: -7, z: -5 },
      { id: 'state', name: '@State quantity', sub: 'owned by ProductScreen', color: C.teal, model: 'drum', x: -1, z: -6 },
      { id: 'copy', name: 'CHILD COPY', sub: '@State in the child', color: C.rose, model: 'crate', x: -7, z: 5 },
      { id: 'body', name: 'body', sub: 'runs again', color: C.mustard, model: 'gears', x: 4, z: -2 },
      { id: 'diff', name: 'DIFF', sub: 'old tree vs new tree', color: C.plum, model: 'scale', x: 9, z: -5 },
      { id: 'screen', name: 'SCREEN', sub: 'only changed pixels', color: C.moss, model: 'monitor', x: 13, z: 1 },
      { id: 'model', name: '@Observable Basket', sub: 'shared model', color: C.walnut, model: 'server', x: 2, z: 6 }
    ],
    tracks: [['tap', 'child'], ['child', 'state'], ['state', 'body'], ['body', 'diff'], ['diff', 'screen'], ['child', 'copy'], ['copy', 'body'], ['tap', 'model'], ['model', 'body']],
    code: [
      { f: 'ProductScreen.swift' },
      { id: 'l1', t: '@State private var quantity = 1' },
      { id: 'l2', t: 'QuantityStepper(quantity: $quantity)' },
      { id: 'l3', t: '@Binding var quantity: Int       // in QuantityStepper' },
      { id: 'l4', t: '@State var quantity: Int          // child copy (bug)' },
      { id: 'l5', t: 'Button("Add \\(quantity) to basket")' },
      { id: 'l6', t: '@Observable final class Basket { var count = 0 }' },
      { id: 'l7', t: 'Text("Basket (\\(basket.count))")   // TabBadge reads count' }
    ],
    scenarios: [
      { key: 'ok', label: '@Binding: one source of truth', tone: 'ok', item: 'quantity', steps: [
        { at: 'tap', pk: 'req', tag: 'tap +', result: 'Add 1', title: 'The user taps +', text: 'The stepper\'s button runs quantity += 1.' },
        { at: 'child', pk: 'req', tag: 'binding', result: 'Add 1', title: 'Through the binding', text: 'The child holds a Binding, so the write goes to the parent\'s storage.', lines: ['l3', 'l2'] },
        { at: 'state', pk: 'res', tag: '1 → 2', result: 'Add 1', title: '@State changes', text: 'SwiftUI stores the new value and marks the views that read it as needing an update.', lines: ['l1'] },
        { at: 'body', pk: 'req', tag: 'body()', result: 'Add 1', title: 'body runs again', text: 'ProductScreen\'s body produces a fresh, cheap description of the view tree.', lines: ['l5'] },
        { at: 'diff', pk: 'req', tag: '2 changes', result: 'Add 1', title: 'Compare with the last tree', text: 'Only the stepper\'s number and the button label differ.' },
        { at: 'screen', pk: 'res', tag: 'redraw', result: 'Add 2', title: 'Two labels update', text: 'The stepper shows 2 and the button says "Add 2 to basket". Nothing else is redrawn.' }
      ] },
      { key: 'copy', label: 'Child keeps its own @State', tone: 'bad', item: 'quantity', bad: ['l4'], steps: [
        { at: 'tap', pk: 'req', tag: 'tap +', result: 'Add 1', title: 'The user taps +', text: 'Same tap, but the child declared @State instead of @Binding.', lines: ['l4'] },
        { at: 'copy', pk: 'warn', tag: 'copy 1 → 2', result: 'Add 1', title: 'The child changes its own copy', text: '@State in the child was initialised once from the parent and is now separate.' },
        { at: 'body', pk: 'req', tag: 'child body', result: 'Add 1', title: 'Only the child redraws', text: 'The stepper shows 2.' },
        { at: 'screen', pk: 'stuck', tag: 'out of sync', result: 'stepper 2 · Add 1',
          title: 'Two sources of truth',
          text: 'The stepper says 2 but the button still says "Add 1 to basket".',
          pop: { kind: 'red', t: 'Flow broken: the child edits a copy', p: '@State makes the child the owner of a new value, so the parent\'s quantity never changes. A child that edits a parent\'s value must declare @Binding and receive $quantity.', fix: 'ok', fixStep: 1 } }
      ] },
      { key: 'obs', label: '@Observable basket', tone: 'ok', item: 'basket.count', steps: [
        { at: 'tap', pk: 'req', tag: 'Add to basket', result: 'Basket (0)', title: 'Add to basket', text: 'The button calls basket.add(product, quantity: 2).' },
        { at: 'model', pk: 'res', tag: 'count 0 → 2', result: 'Basket (0)', title: 'The model changes', text: '@Observable records which views read count during their last body.', lines: ['l6'] },
        { at: 'body', pk: 'req', tag: 'TabBadge only', result: 'Basket (0)', title: 'Only readers run body', text: 'TabBadge read basket.count, so it runs body. The menu list never read count and is left alone.', lines: ['l7'] },
        { at: 'screen', pk: 'res', tag: 'redraw', result: 'Basket (2)', title: 'The badge updates', text: 'One small view redrawn for a change in a shared model.' }
      ] }
    ]
  });

  /* --------------------------------------------------------------- IDE 3: @State versus @Binding */
  FWIDE.labs.push({
    id: 'xcode-binding', lesson: 'swiftuistate', kicker: 'Simulated Xcode · state', title: 'Wire a quantity stepper',
    brief: 'A product screen owns a quantity, and a reusable stepper should change it. Make it build, find the out-of-sync bug in the canvas (previews are interactive), then fix it so the button follows the stepper.',
    ide: 'xcode', project: 'Bakery', device: 'iPhone 17', startsBroken: true,
    files: [
      { name: 'ProductScreen.swift', code: [
        'import SwiftUI',
        '',
        'struct ProductScreen: View {',
        '    {{ownerDecl}} quantity = 1',
        '',
        '    var body: some View {',
        '        VStack(spacing: 20) {',
        '            Text("Croissant").font(.title.bold())',
        '            QuantityStepper(quantity: {{arg}})',
        '            Button("Add \\(quantity) to basket") { }',
        '                .buttonStyle(.borderedProminent)',
        '        }',
        '    }',
        '}',
        '',
        'struct QuantityStepper: View {',
        '    {{childDecl}} quantity: Int',
        '',
        '    var body: some View {',
        '        HStack {',
        '            Button("−") { quantity -= 1 }',
        '            Text("\\(quantity)").frame(minWidth: 32)',
        '            Button("+") { quantity += 1 }',
        '        }',
        '    }',
        '}'].join('\n') },
      { name: 'BakeryApp.swift' }
    ],
    slots: {
      ownerDecl: { options: ['var', '@State private var'], value: '@State private var' },
      arg: { options: ['quantity', '$quantity'], value: 'quantity' },
      childDecl: { options: ['var', '@State var', '@Binding var'], value: 'var' }
    },
    init: function () { return { parent: 1, child: 1, builtOnce: false, desyncSeen: false, fixed: false }; },
    build: function (s) {
      var v = s.v;
      if (v.arg === '$quantity' && v.ownerDecl === 'var') return [{ line: 9, msg: 'Cannot find \'$quantity\' in scope' }];
      if (v.childDecl === '@Binding var' && v.arg === 'quantity') return [{ line: 9, msg: 'Cannot convert value of type \'Int\' to expected argument type \'Binding<Int>\'' }];
      if (v.childDecl !== '@Binding var' && v.arg === '$quantity') return [{ line: 9, msg: 'Cannot convert value of type \'Binding<Int>\' to expected argument type \'Int\'' }];
      if (v.childDecl === 'var') return [{ line: 21, msg: 'Left side of mutating operator isn\'t mutable: \'self\' is immutable' }, { line: 23, msg: 'Left side of mutating operator isn\'t mutable: \'self\' is immutable' }];
      return [];
    },
    onChange: function (s) { s.parent = 1; s.child = 1; if (!this.build(s).length) s.builtOnce = true; },
    onRun: function (s) { s.parent = 1; s.child = 1; s.builtOnce = true; },
    tap: function (s, a) {
      var d = a === 'plus' ? 1 : a === 'minus' ? -1 : 0;
      if (!d) return;
      if (s.v.childDecl === '@Binding var') { s.parent = Math.max(1, s.parent + d); s.child = s.parent; if (s.parent >= 3) s.fixed = true; }
      else { s.child = Math.max(1, s.child + d); if (s.child !== s.parent) s.desyncSeen = true; }
    },
    screen: function (s) {
      var shown = s.v.childDecl === '@Binding var' ? s.parent : s.child;
      return '<div class="ph-status"></div><div class="ph-body" style="align-items:center;gap:18px;padding-top:40px"><div class="ph-img" style="width:120px">🥐</div><b style="font-size:20px">Croissant</b>' +
        '<div class="ph-hstack" style="gap:4px;background:#efe2cf;border-radius:10px;padding:4px"><button class="ph-btn alt" style="width:38px;padding:6px" data-tap="minus">−</button><b style="min-width:32px;text-align:center">' + shown + '</b><button class="ph-btn alt" style="width:38px;padding:6px" data-tap="plus">+</button></div>' +
        '<button class="ph-btn" style="width:auto;padding:10px 16px">Add ' + s.parent + ' to basket</button>' + (s.running ? '' : '<span class="ph-muted">Canvas · interactive preview</span>') + '</div>';
    },
    log: function (s) { return s.running ? ['ProductScreen.quantity = ' + s.parent + (s.v.childDecl === '@State var' ? ' · QuantityStepper.quantity = ' + s.child : '')] : []; },
    missions: [
      { text: 'Make it build (any way you can)', done: function (s) { return s.builtOnce; } },
      { text: 'Tap + and see the stepper and the button disagree', done: function (s) { return s.desyncSeen; } },
      { text: 'Fix it with a binding so the button says "Add 3 to basket"', done: function (s) { return s.fixed; } }
    ],
    solution: [{ set: { childDecl: '@State var' } }, { tap: 'plus' }, { set: { childDecl: '@Binding var', arg: '$quantity' } }, { tap: 'plus' }, { tap: 'plus' }]
  });

  /* --------------------------------------------------------------- IDE 4: a menu that loads from the network */
  var MENU = [{ id: 1, name: 'Croissant', detail: 'Classic butter', price: '£2.40' }, { id: 2, name: 'Croissant', detail: 'Almond', price: '£3.10' }, { id: 3, name: 'Sourdough', detail: '800 g loaf', price: '£4.50' }];
  var TRYBANG = 'products = try! await api.menu()';
  var DOCATCH = 'do { products = try await api.menu(); errorText = nil } catch { errorText = "Can\'t load the menu" }';
  FWIDE.labs.push({
    id: 'xcode-menu', lesson: 'swiftuidata', kicker: 'Simulated Xcode · lists and networking', title: 'A menu that survives a tunnel',
    brief: 'The menu loads from the bakery\'s API and opens a detail screen. Use the Simulator\'s network switch to test offline, then fix a crash and a list that shows the wrong croissant.',
    ide: 'xcode', project: 'Bakery', device: 'iPhone 17',
    files: [
      { name: 'MenuScreen.swift', code: [
        'import SwiftUI',
        '',
        'struct MenuScreen: View {',
        '    @State private var products: [Product] = []',
        '    @State private var errorText: String?',
        '',
        '    var body: some View {',
        '        NavigationStack {',
        '            List {',
        '                ForEach({{forEach}}) { p in',
        '                    NavigationLink(value: p) { ProductRow(product: p) }',
        '                }',
        '            }',
        '            .navigationTitle("Menu")',
        '            .navigationDestination(for: Product.self) { ProductDetail(product: $0) }',
        '            .overlay { if let errorText { ErrorBanner(errorText) { Task { await load() } } } }',
        '            .task { await load() }',
        '        }',
        '    }',
        '',
        '    func load() async {',
        '        {{loadBody}}',
        '    }',
        '}'].join('\n') },
      { name: 'Product.swift', code: [
        'struct Product: Identifiable, Codable, Hashable {',
        '    let id: Int            // from the server, unique',
        '    let name: String       // NOT unique: two croissants',
        '    let detail: String',
        '    let price: Double',
        '}'].join('\n') },
      { name: 'BakeryAPI.swift' }
    ],
    slots: {
      forEach: { options: ['products, id: \\.name', 'products'], value: 'products, id: \\.name' },
      loadBody: { options: [TRYBANG, 'products = try await api.menu()', DOCATCH], value: TRYBANG }
    },
    init: function () { return { offline: false, products: [], err: '', crashed: false, crashSeen: false, errShown: false, retryOk: false, open: null, almondOk: false, dupWarn: false }; },
    build: function (s) { return s.v.loadBody === 'products = try await api.menu()' ? [{ line: 22, msg: 'Errors thrown from here are not handled' }] : []; },
    onChange: function (s) { s.products = []; s.err = ''; s.crashed = false; s.open = null; },
    onRun: function (s) {
      s.open = null; s.crashed = false; s.err = ''; s.products = []; s.dupWarn = false;
      if (!s.offline) { s.products = MENU; if (s.v.forEach !== 'products') s.dupWarn = true; return; }
      if (s.v.loadBody === TRYBANG) { s.crashed = true; s.crashSeen = true; s.running = false; return; }
      s.err = 'Can\'t load the menu'; s.errShown = true;
    },
    tap: function (s, a) {
      if (a === 'net') { s.offline = !s.offline; return; }
      if (a === 'retry') { if (!s.offline) { s.err = ''; s.products = MENU; if (s.errShown) s.retryOk = true; if (s.v.forEach !== 'products') s.dupWarn = true; } return; }
      if (a === 'back') { s.open = null; return; }
      if (/^row\d$/.test(a)) {
        var i = +a.slice(3), dup = s.v.forEach !== 'products';
        s.open = dup && i === 2 ? MENU[0] : MENU[i - 1];
        if (!dup && i === 2) s.almondOk = true;
      }
    },
    screen: function (s) {
      var net = '<button class="ph-btn text" data-tap="net" style="font-size:11px">Simulator network: ' + (s.offline ? 'OFFLINE · turn on' : 'online · turn off') + '</button>';
      if (s.crashed) return '<div class="ph-status"></div><div class="ph-body" style="justify-content:center;text-align:center"><div class="ph-big" style="font-size:30px">✕</div><b>Bakery quit</b><span class="ph-muted">Look at the console in Xcode.</span>' + net + '</div>';
      var list = s.running ? s.products : MENU, dup = s.v.forEach !== 'products';
      if (s.open) return '<div class="ph-status"></div><div class="ph-body"><button class="ph-btn text" data-tap="back" style="text-align:left;width:auto">‹ Menu</button><div class="ph-img">🥐</div><b style="font-size:18px">' + E(s.open.name) + '</b><span>' + E(s.open.detail) + '</span><b>' + E(s.open.price) + '</b></div>';
      var rows = list.map(function (p, i) { var shown = dup && i === 1 ? list[0] : p; return '<div class="ph-row" data-tap="row' + (i + 1) + '"><span class="ph-ic" style="background:#d9622b">' + (shown.name === 'Sourdough' ? '🍞' : '🥐') + '</span><div><b>' + E(shown.name) + '</b><div class="ph-sub">' + E(shown.detail) + ' · ' + E(shown.price) + '</div></div><span class="ph-chev">›</span></div>'; }).join('');
      var h = '<div class="ph-status"></div><div class="ph-nav">Menu</div><div class="ph-body">' + (rows ? '<div class="ph-list">' + rows + '</div>' : '') +
        (s.err ? '<div class="ph-card" style="text-align:center;display:grid;gap:6px"><b>📶 ' + E(s.err) + '</b><span class="ph-muted">Check your connection and try again.</span><button class="ph-btn" data-tap="retry">Retry</button></div>' : '') +
        (!s.running ? '<span class="ph-muted" style="text-align:center">Canvas · sample data</span>' : '') + '<div style="margin-top:auto">' + net + '</div></div>';
      return h;
    },
    log: function (s) {
      if (s.crashed) return ['Fatal error: \'try!\' expression unexpectedly raised an error: URLError(.notConnectedToInternet): The Internet connection appears to be offline.'];
      var out = [];
      if (s.running && s.dupWarn && s.v.forEach !== 'products') out.push('ForEach<Array<Product>, String, …>: the ID Croissant occurs multiple times within the collection, this will give undefined results!');
      if (s.running && s.err) out.push('load(): URLError(.notConnectedToInternet)');
      return out;
    },
    missions: [
      { text: 'Turn the network off, Run, and see what try! does', done: function (s) { return s.crashSeen; } },
      { text: 'Show a friendly error offline, then Retry once back online', done: function (s) { return s.retryOk; } },
      { text: 'Make both croissants show, and open the Almond one at £3.10', done: function (s) { return s.almondOk; } }
    ],
    solution: [{ tap: 'net' }, { run: true }, { set: { loadBody: DOCATCH } }, { run: true }, { tap: 'net' }, { tap: 'retry' }, { set: { forEach: 'products' } }, { run: true }, { tap: 'row2' }]
  });

  /* --------------------------------------------------------------- terminal: test and ship */
  FWTERM.labs.push({
    id: 'ios-ship-term', lesson: 'iosship', kicker: 'Terminal lab · xcodebuild and fastlane', title: 'Test it, then ship it to TestFlight',
    brief: 'From the command line, as CI does it: list the schemes, run the tests, fix a failing discount test, bump the build number and upload a TestFlight build with fastlane.',
    window: 'zsh — ~/code/Bakery', prompt: '~/code/Bakery $', intro: ['Try: xcodebuild -list'],
    init: function () { return { listed: false, tested: false, failed: false, fixed: false, green: false, bumped: false, dupSeen: false, shipped: false }; },
    commands: [
      { re: /^xcodebuild -list$/, help: 'xcodebuild -list', run: function (s) { s.listed = true; return 'Information about project "Bakery":\n    Targets:\n        Bakery\n        BakeryTests\n        BakeryUITests\n\n    Build Configurations:\n        Debug\n        Release\n\n    Schemes:\n        Bakery'; } },
      { re: /^xcodebuild test -scheme Bakery(?: -destination .+)?$/, help: 'xcodebuild test -scheme Bakery -destination \'platform=iOS Simulator,name=iPhone 17\'', run: function (s) {
        s.tested = true;
        if (!s.fixed) { s.failed = true; return { out: 'Test Suite \'BakeryTests\' started\n◇ Test "Basket total" started.\n✔ Test "Basket total" with argument (1, 2.4) passed\n✔ Test "Basket total" with argument (3, 7.2) passed\n✘ Test "Basket total" with argument (12, 25.92) recorded an issue at BasketTests.swift:9:5:\n    Expectation failed: (basket.total → 28.8) == (expected → 25.92)\n✔ Test "Empty basket" passed\n✘ 1 test failed after 0.21 seconds with 1 issue.\n\n** TEST FAILED **', err: true }; }
        s.green = true; return '✔ Test "Basket total" with 3 arguments passed\n✔ Test "Empty basket" passed\n✔ Test "Checkout UI" passed (UI test, 6.4 s)\n✔ All 4 tests passed after 6.71 seconds.\n\n** TEST SUCCEEDED **';
      } },
      { re: /^cat Sources\/Basket\.swift$/, help: 'cat Sources/Basket.swift', run: function (s) { return 'var total: Double {\n    let sum = items.reduce(0) { $0 + $1.price * Double($1.quantity) }\n    return quantity >= 12 ? sum * ' + (s.fixed ? '0.9' : '1.0') + ' : sum     // 10% off a dozen' + (s.fixed ? '' : '   ← discount never applied') + '\n}'; } },
      { re: /^fix discount$/, help: 'fix discount   (edit Basket.swift: sum * 0.9)', run: function (s) { s.fixed = true; return 'EDIT Sources/Basket.swift\n-    return quantity >= 12 ? sum * 1.0 : sum\n+    return quantity >= 12 ? sum * 0.9 : sum'; } },
      { re: /^agvtool next-version -all$/, help: 'agvtool next-version -all', run: function (s) { s.bumped = true; return 'Setting version of project Bakery to:\n    231.\n\nAlso setting CFBundleVersion key (assuming it exists)\nUpdated CFBundleVersion in "Bakery/Info.plist" to 231'; } },
      { re: /^fastlane beta$/, help: 'fastlane beta', run: function (s) {
        if (!s.green) return { out: '[✔] 🚀\n[10:02:11]: ----- step: run_tests -----\n[10:02:40]: ▸ ✘ Test "Basket total" (12, 25.92) failed\n[10:02:40]: Tests have failed\n[!] Error running lane beta: tests must pass before uploading', err: true };
        if (!s.bumped) { s.dupSeen = true; return { out: '[10:04:02]: ----- step: build_app -----\n[10:06:31]: Successfully exported and compressed dSYM file\n[10:06:31]: ----- step: upload_to_testflight -----\n[10:07:12]: ERROR ITMS-90189: "Redundant Binary Upload. You\'ve already uploaded a build with build number \'230\' for version number \'2.3.1\'. Make sure you increment the build string before you upload your app to App Store Connect."\n[!] Error running lane beta', err: true }; }
        s.shipped = true; return '[10:09:02]: ----- step: run_tests -----   ✔ 4 tests passed\n[10:10:15]: ----- step: build_app -----   Archive succeeded: Bakery 2.3.1 (231)\n[10:12:40]: ----- step: upload_to_testflight -----\n[10:13:55]: Successfully uploaded package to App Store Connect. It might take a few minutes until it\'s visible online.\n[10:19:02]: Successfully distributed build to Internal testers 🚀\n\nfastlane.tools finished successfully 🎉';
      } }
    ],
    missions: [
      { text: 'List the project\'s targets and schemes', done: function (s) { return s.listed; } },
      { text: 'Run the tests and read the failing expectation', done: function (s) { return s.failed; } },
      { text: 'Fix the discount and get all tests passing', done: function (s) { return s.green; } },
      { text: 'Ship build 231 to TestFlight', done: function (s) { return s.shipped; } }
    ],
    solution: ['xcodebuild -list', 'xcodebuild test -scheme Bakery -destination \'platform=iOS Simulator,name=iPhone 17\'', 'cat Sources/Basket.swift', 'fix discount', 'xcodebuild test -scheme Bakery', 'fastlane beta', 'agvtool next-version -all', 'fastlane beta'],
    panel: function (s) {
      return '<h5>Tests</h5><div class="files">' + (!s.tested ? '<span>not run</span>' : s.green ? '<span class="stg">4 passed</span>' : '<span class="bad">1 failing</span>') + '</div>' +
        '<h5>Build</h5><div class="files"><span class="' + (s.bumped ? 'stg' : '') + '">2.3.1 (' + (s.bumped ? 231 : 230) + ')</span>' + (s.dupSeen && !s.bumped ? '<span class="bad">230 already uploaded</span>' : '') + '</div>' +
        '<h5>TestFlight</h5><div class="files">' + (s.shipped ? '<span class="stg">231 · Internal testers</span>' : '<span>230 (last week)</span>') + '</div>';
    }
  });
})();
