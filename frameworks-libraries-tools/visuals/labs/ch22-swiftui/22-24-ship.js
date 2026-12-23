// 22.22 to 22.24 · find the failing test, read the timeline, the way to the App Store
(function () {
  /* ------------------------------------------------ 22.22 tests */
  function total(rule, n) { var ok = rule.indexOf('>=') > 0 ? n >= 12 : n > 12; return Math.round((ok ? n * 0.9 : n) * 100) / 100; }
  FWIDE.labs.push({
    id: 'xcode-tests', lesson: 'sw-testing', after: 'Under the hood', kicker: 'Simulated Xcode · tests', title: 'Find the failing test',
    brief: 'The shop promises 10% off <b>from</b> 12 pieces. Press <b>⌘U</b> or open the test navigator and run the tests. All green? Then the tests are not good enough. Add the missing case, and repair the code.',
    ide: 'xcode', project: 'Bakery', device: 'iPhone 17',
    files: [{ name: 'DiscountTests.swift', code: ['import Testing', '@testable import Bakery', '', '@Suite("Checkout")', 'struct CheckoutTests {', '    @Test("10% off from 12 pieces", arguments: {{cases}})', '    func totals(count: Int, expected: Double) {', '        #expect(Discount.total(pieces: count) == expected)', '    }', '', '    @Test("a failure keeps the basket")', '    func failure() async {', '        let basket = Basket.sample', '        let checkout = Checkout(orders: {{orders}})', '        await checkout.send(basket)', '        #expect(checkout.step == .failed)', '        #expect(!basket.lines.isEmpty)', '    }', '}'].join('\n') },
      { name: 'Discount.swift', code: ['struct Discount {', '    static func total(pieces: Int) -> Double {', '        {{rule}} ? Double(pieces) * 0.9 : Double(pieces)', '    }', '}'].join('\n') },
      { name: 'Checkout.swift', code: ['import Observation', '', '@Observable', 'final class Checkout {', '    private(set) var step = Step.editing', '    private let orders: any OrderSending', '    init(orders: any OrderSending) { self.orders = orders }', '', '    func send(_ basket: Basket) async {', '        step = .sending', '        do {', '            let id = try await orders.send(basket.lines)', '            step = .done(orderID: id)', '            basket.empty()', '        } catch { step = .failed }', '    }', '}'].join('\n') }],
    slots: {
      cases: { options: ['[(1, 1), (24, 21.6)]', '[(1, 1), (11, 11), (12, 10.8), (24, 21.6)]'], value: '[(1, 1), (24, 21.6)]' },
      orders: { options: ['OrderService()', 'FakeOrders(result: .failure(URLError(.timedOut)))'], value: 'OrderService()' },
      rule: { options: ['pieces > 12', 'pieces >= 12', 'pieces => 12'], value: 'pieces > 12' }
    },
    init: function () { return { red: false, slow: false, fake: false, green: false }; },
    build: function (s) { return s.v.rule.indexOf('=>') > 0 ? [{ file: 'Discount.swift', line: 3, msg: 'Cannot find operator \'=>\' in scope; did you mean \'>=\'?' }] : []; },
    onTest: function (s) { note(s); },
    tests: function (s) {
      var list = JSON.parse('[' + s.v.cases.slice(1, -1).replace(/\(/g, '[').replace(/\)/g, ']') + ']');
      var out = list.map(function (c) { var got = total(s.v.rule, c[0]); return { name: 'totals(' + c[0] + ', ' + c[1] + ')', ok: got === c[1], msg: 'Expectation failed: (Discount.total(pieces: ' + c[0] + ') → ' + got + ') == (expected → ' + c[1] + ')' }; });
      var fake = s.v.orders[0] === 'F';
      out.push({ name: 'a failure keeps the basket', ok: fake, msg: 'Expectation failed: (checkout.step → .done(orderID: 4711)) == .failed. It used the real server, and really ordered!' });
      return out;
    },
    screen: function (s) {
      var n = s.n || 12; return '<div class="ph-status"></div><div class="ph-nav">Basket</div><div class="ph-body"><div class="ph-list"><div class="ph-row"><span>Rolls</span><b style="margin-left:auto">' + n + '</b></div><div class="ph-row"><span>Total</span><b style="margin-left:auto">£' + total(s.v.rule.replace('=>', '>='), n).toFixed(2) + '</b></div></div><div class="ph-hstack"><button class="ph-btn alt" data-tap="less">−</button><button class="ph-btn alt" data-tap="more">+</button></div><span class="ph-muted" style="text-align:center">"10% off from 12 pieces!"</span></div>';
    },
    tap: function (s, a) { s.n = Math.max(1, (s.n || 12) + (a === 'more' ? 1 : -1)); },
    missions: [
      { text: 'Add the cases 11 and 12, and see one turn red', done: function (s) { return s.red; } },
      { text: 'Test the failure with a fake, not with the real server', done: function (s) { return s.fake; } },
      { text: 'Repair the rule: all tests are green', done: function (s) { return s.green; } }
    ],
    solution: [{ test: true }, { set: { cases: '[(1, 1), (11, 11), (12, 10.8), (24, 21.6)]' } }, { test: true }, { set: { orders: 'FakeOrders(result: .failure(URLError(.timedOut)))' } }, { test: true }, { set: { rule: 'pieces >= 12' } }, { test: true }]
  });
  function note(s) {
    if (s.tested) { var full = s.v.cases.indexOf('12, 10.8') > 0, right = s.v.rule === 'pieces >= 12', fake = s.v.orders[0] === 'F'; if (full && !right) s.red = true; if (fake) s.fake = true; if (full && right && fake) s.green = true; }
    return s;
  }

  /* ------------------------------------------------ 22.23 read the timeline */
  var RUN = [
    { t: 'A tap on one heart', q: 'Scrolling is fine. But after a tap on a heart, the page jerks.', max: 48,
      body: [[52, 40, 'BreadList.body', 'Long: 40 ms. It sorts 2,000 breads, each time it is asked.'], [47, 3, 'HeartButton.body', 'Short. The heart is not the problem.'], [94, 2, 'BreadRow.body', 'Short.']],
      cpu: [['sorted(by:)', 82], ['BreadRow.body', 9], ['everything else', 9]], cause: 'favourites changed → BreadList.body → sorted(by:)',
      a: ['Sort once in the model, and give the list the finished array', 'Make the heart smaller', 'Use a VStack instead of the List'], ok: 0, why: ['The body now only reads a finished array. The update falls from 40 to 1 ms.', 'HeartButton needs 3 ms in total. Even a free one would change nothing.', 'Then all 2,000 rows are built. It gets worse.'] },
    { t: 'The page is just open', q: 'Nobody touches the phone, and it still gets warm.', max: 12,
      body: [[10, 3, 'MenuScreen.body', 'Short, but it runs again and again.'], [24, 3, 'MenuScreen.body', 'Again.'], [38, 3, 'MenuScreen.body', 'And again, ten times per second.'], [52, 3, 'MenuScreen.body', 'It reads car.position.'], [66, 3, 'MenuScreen.body', 'The car moves, so the whole menu is asked.'], [80, 3, 'MenuScreen.body', 'Never late, but never quiet.']],
      cpu: [['MenuScreen.body', 55], ['BreadRow.body', 33], ['everything else', 12]], cause: 'car.position changed → MenuScreen.body → 14 × BreadRow.body',
      a: ['Make each body faster', 'Read car.position in a small CarMap view', 'Update the car only once a day'], ok: 1, why: ['3 ms is already good. It is the number that hurts.', 'Now only CarMap is asked when the car moves. The menu rests.', 'It would help the battery, and annoy the customers.'] },
    { t: 'Opening an old photo', q: 'After a tap on a cake photo, the app does not react for a second.', max: 950,
      body: [[14, 2, 'CakeScreen.body', 'Short.'], [20, 900, 'UIImage(data:)', '900 ms on the main thread: a hang. The picture has 48 million pixels.']],
      cpu: [['decode JPEG', 94], ['CakeScreen.body', 1], ['everything else', 5]], cause: 'tap → load() on the main actor → decode JPEG',
      a: ['Show a spinner', 'Wrap it in AnyView', 'Shrink the picture in a @concurrent function'], ok: 2, why: ['The spinner cannot turn: the main thread is busy.', 'It only hides the type. The work stays where it is.', 'The main thread is free, and a small picture also saves memory.'] }
  ];
  VIS.list.push({ lesson: 'sw-performance', after: 'Under the hood', kind: 'widget', name: 'sw-timeline', title: 'Read the timeline' });
  VIS.widgets['sw-timeline'] = function (host) {
    var w = document.createElement('div'); w.className = 'fw-w sw-tl'; host.appendChild(w); var cur = 0;
    function draw() {
      var r = RUN[cur];
      w.innerHTML = '<p>Three recordings from Instruments, made simple. Tap the blocks, read the tracks, and then choose the repair.</p><div class="row">' + RUN.map(function (x, i) { return '<button type="button" data-r="' + i + '" aria-pressed="' + (i === cur) + '"' + (i === cur ? ' class="primary"' : '') + '>' + x.t + '</button>'; }).join('') + '</div><p><b>Complaint:</b> ' + r.q + '</p>' +
        '<div class="sw-tl-box"><div class="sw-tl-tr"><span>SwiftUI</span><div class="sw-tl-lane">' + r.body.map(function (b, i) { return '<button type="button" data-b="' + i + '" class="' + (b[1] >= 250 ? 'hang' : b[1] > 16.7 ? 'late' : '') + '" style="left:' + b[0] + '%;width:' + (b[1] >= 250 ? 76 : b[1] > 16.7 ? 34 : 5) + '%" aria-label="' + b[2] + ', ' + b[1] + ' milliseconds">' + (b[1] > 16.7 ? b[1] + ' ms' : '') + '</button>'; }).join('') + '</div></div>' +
        '<div class="sw-tl-tr"><span>Cause</span><div class="sw-tl-c">' + r.cause + '</div></div><div class="sw-tl-tr"><span>Time Profiler</span><div>' + r.cpu.map(function (c) { return '<div class="sw-tl-bar"><i style="width:' + c[1] * 0.6 + '%"></i>' + c[1] + '% <code>' + c[0] + '</code></div>'; }).join('') + '</div></div></div>' +
        '<div class="sw-ap-say" data-say aria-live="polite">Blue is short, orange is late (over 16.7 ms), red is a hang (250 ms or more).</div><p><b>Which repair?</b></p><div class="row">' + r.a.map(function (a, i) { return '<button type="button" data-a="' + i + '">' + a + '</button>'; }).join('') + '</div>';
    }
    w.addEventListener('click', function (e) {
      var r = RUN[cur], b = e.target.closest('[data-r]'), k = e.target.closest('[data-b]'), a = e.target.closest('[data-a]'), say = w.querySelector('[data-say]');
      if (b) { cur = +b.getAttribute('data-r'); draw(); return; }
      if (k) { var x = r.body[+k.getAttribute('data-b')]; say.innerHTML = '<b>' + x[2] + ', ' + x[1] + ' ms.</b> ' + x[3]; }
      if (a) { var i = +a.getAttribute('data-a'), ok = i === r.ok; w.querySelectorAll('[data-a]').forEach(function (n) { n.classList.remove('ok', 'no'); }); a.classList.add(ok ? 'ok' : 'no'); say.innerHTML = '<span class="pill ' + (ok ? 'ok' : 'no') + '">' + (ok ? 'Right' : 'Not yet') + '</span> ' + r.why[i]; }
    });
    draw();
  };

  /* ------------------------------------------------ 22.24 the way to the App Store */
  FWFLOW.labs.push({
    id: 'sw-appstore-flow', lesson: 'iosship', after: 'How it works', kicker: 'Workflow · a release', title: 'From your Mac to the App Store',
    brief: 'Follow version 1.4.0 of the bakery app to the phones of its customers. The last steps show four places where a release often stops.',
    w: 960, h: 410,
    nodes: [
      { id: 'code', x: 15, y: 50, w: 135, h: 66, label: 'Code', sub: 'tests are green', color: '#5a3f2a', shape: 'doc' },
      { id: 'archive', x: 200, y: 50, w: 140, h: 66, label: 'Archive', sub: '1.4.0, build 28', color: '#3f7fb3' },
      { id: 'sign', x: 200, y: 290, w: 140, h: 66, label: 'Signing', sub: 'who, which, why', color: '#c4677a' },
      { id: 'asc', x: 400, y: 50, w: 160, h: 66, label: 'App Store Connect', sub: 'checks the package', color: '#7a4b78' },
      { id: 'tf', x: 400, y: 290, w: 160, h: 66, label: 'TestFlight', sub: 'team, then testers', color: '#17807a' },
      { id: 'review', x: 615, y: 50, w: 140, h: 66, label: 'App Review', sub: 'people try the app', color: '#d99a12' },
      { id: 'phased', x: 810, y: 50, w: 140, h: 66, label: 'Steps', sub: '1% to 100%', color: '#5f8a2e' },
      { id: 'phones', x: 810, y: 290, w: 140, h: 66, label: 'Customers', sub: 'and their crashes', color: '#d9622b', shape: 'pill' }
    ],
    edges: [{ from: 'code', to: 'archive' }, { from: 'sign', to: 'archive' }, { from: 'archive', to: 'asc' }, { from: 'asc', to: 'tf' }, { from: 'asc', to: 'review' }, { from: 'review', to: 'phased' }, { from: 'phased', to: 'phones' }],
    steps: [
      { title: 'The code is ready', text: 'All tests are green, and the change is merged.', on: ['code'] },
      { title: 'Archive', text: 'A release build for real devices. The version 1.4.0 is for people, build 28 is for Apple.', on: ['code', 'archive'], go: [['code', 'archive']] },
      { title: 'A signature', text: 'Certificate, App ID and profile match. Xcode does this for you, if you let it.', on: ['sign', 'archive'], go: [['sign', 'archive']] },
      { title: 'Upload', text: 'App Store Connect looks at the package: build number, tools, privacy manifest, symbols.', on: ['archive', 'asc'], go: [['archive', 'asc']] },
      { title: 'Friends first', text: 'The team gets the build at once. After a short check, up to 10,000 testers can join.', on: ['asc', 'tf'], go: [['asc', 'tf']] },
      { title: 'Review', text: 'A person opens the app, logs in with your test account and tries the main ways.', on: ['asc', 'review'], go: [['asc', 'review']] },
      { title: 'Out in small steps', text: '1% of the phones on the first day, 2% on the second, up to 100% on the seventh.', on: ['review', 'phased', 'phones'], go: [['review', 'phased'], ['phased', 'phones']] },
      { title: 'Stopped: the build number', text: 'Build 28 has been used before. The upload is refused. Let the build server count.', on: ['archive', 'asc'], bad: ['asc'] },
      { title: 'Stopped: no profile', text: '"No profiles for com.example.bakery were found." Often a new capability was added, but the App ID does not have it yet.', on: ['sign', 'archive'], bad: ['sign'] },
      { title: 'Refused: no login', text: 'The testers saw a login page and nothing else. Send an account and a short note, and submit again.', on: ['review'], bad: ['review'] },
      { title: 'Paused: crashes on day two', text: 'You press Pause. 98% of the customers never see the bug. Build 29 is on its way.', on: ['phased', 'phones'], bad: ['phased'] }
    ]
  });
})();
