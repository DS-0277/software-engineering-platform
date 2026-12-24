// 23.24 to 23.26 · the mistake that green tests missed, reading a recording, the way to Google Play
(function () {
  /* ------------------------------------------------ 23.24 tests */
  var A = '1 to 1.00, 24 to 21.60', B = '1 to 1.00, 11 to 11.00, 12 to 10.80, 24 to 21.60';
  function total(rule, n) { var off = rule.indexOf('>=') > 0 ? n >= 12 : n > 12; return (off ? n * 0.9 : n).toFixed(2); }
  FWIDE.labs.push({
    id: 'studio-tests', lesson: 'an-testing', after: 'How it works', kicker: 'Simulated Android Studio · tests', title: 'All green, and still wrong',
    brief: 'The shop promises 10% off <b>from</b> 12 pieces. Open the <b>Tests</b> window at the bottom left and run the tests. One of them orders real bread. Repair it, add the missing numbers, and then repair the code.',
    ide: 'studio', project: 'Bakery', tool: 'tests',
    files: [
      { name: 'CheckoutTest.kt', code: [
        'class CheckoutTest {',
        '    @get:Rule val main = MainDispatcherRule()',
        '',
        '    @Test fun `10 percent off from 12 pieces`() {',
        '        for ((pieces, expected) in listOf({{cases}}))',
        '            assertEquals(expected, total(pieces, price = 1.00), 0.001)',
        '    }',
        '',
        '    @Test fun `a failure keeps the basket`() = runTest {',
        '        val viewModel = CheckoutViewModel({{orders}}, basketOf(rye to 2))',
        '        viewModel.order()',
        '        advanceUntilIdle()',
        '        assertEquals(Step.Failed, viewModel.state.value.step)',
        '    }',
        '}'].join('\n') },
      { name: 'Discount.kt', code: ['fun total(pieces: Int, price: Double): Double {', '    val sum = pieces * price', '    return if ({{rule}}) sum * 0.9 else sum', '}'].join('\n') },
      { name: 'FakeOrders.kt', code: ['class FakeOrders(var answer: Result<Int>) : OrderRepository {', '    val sent = mutableListOf<Order>()', '    override suspend fun send(order: Order): Result<Int> {', '        sent += order', '        return answer', '    }', '}'].join('\n') }
    ],
    slots: {
      cases: { options: [A, B], value: A },
      orders: { options: ['OnlineOrders(realApi)', 'FakeOrders(Result.failure(IOException()))'], value: 'OnlineOrders(realApi)' },
      rule: { options: ['pieces > 12', 'pieces >= 12', 'pieces => 12'], value: 'pieces > 12' }
    },
    init: function () { return { n: 12, ran: false, fake: false, red: false, green: false }; },
    build: function (s) { return s.v.rule.indexOf('=>') > 0 ? [{ file: 'Discount.kt', line: 3, msg: 'Unexpected tokens. In Kotlin, "at least" is written >=' }] : []; },
    onTest: function (s) {
      var full = s.v.cases === B, right = s.v.rule === 'pieces >= 12', fake = s.v.orders[0] === 'F';
      s.ran = true; if (fake) s.fake = true; if (full && !right) s.red = true; if (full && right && fake) s.green = true;
    },
    tests: function (s) {
      var wrong = s.v.cases.split(', ').map(function (c) { return c.split(' to '); }).filter(function (c) { return total(s.v.rule, +c[0]) !== c[1]; })[0], fake = s.v.orders[0] === 'F';
      return [
        { name: '10 percent off from 12 pieces', ok: !wrong, msg: wrong ? 'java.lang.AssertionError: expected:<' + (+wrong[1]) + '> but was:<' + (+total(s.v.rule, +wrong[0])) + '>  (' + wrong[0] + ' pieces)' : '' },
        { name: 'a failure keeps the basket', ok: fake, msg: 'java.lang.AssertionError: expected:<Failed> but was:<Done(orderId=4711)>. It asked the real server, and really ordered!' }
      ];
    },
    tap: function (s, a) { s.n = Math.max(1, s.n + (a === 'more' ? 1 : -1)); },
    screen: function (s) {
      return '<div class="ph-status"></div><div class="ph-nav">Basket</div><div class="ph-body"><div class="ph-list"><div class="ph-row"><span>Rolls</span><b style="margin-left:auto">' + s.n + '</b></div><div class="ph-row"><span>Total</span><b style="margin-left:auto">£' + total(s.v.rule, s.n) + '</b></div></div><div class="ph-hstack"><button type="button" class="ph-btn alt" data-tap="less">−</button><button type="button" class="ph-btn alt" data-tap="more">+</button></div><span class="ph-muted" style="text-align:center">10% off from 12 pieces!</span></div>';
    },
    missions: [
      { text: 'Run the tests and read what the red one says', done: function (s) { return s.ran; } },
      { text: 'Use a fake, so that no bread is ordered', done: function (s) { return s.fake; } },
      { text: 'Add 11 and 12, and see the discount test turn red', done: function (s) { return s.red; } },
      { text: 'Repair the rule: everything green', done: function (s) { return s.green; } }
    ],
    solution: [{ test: true }, { set: { orders: 'FakeOrders(Result.failure(IOException()))' } }, { test: true }, { set: { cases: B } }, { test: true }, { set: { rule: 'pieces >= 12' } }, { test: true }]
  });

  /* ------------------------------------------------ 23.25 read the recording */
  // a block: [left %, width %, ms, function, words]
  var REC = [
    { t: 'The list jerks', q: 'While scrolling, the list stops for a moment again and again.', frames: [6, 7, 38, 6, 7, 41, 6, 37],
      main: [[2, 9, 6, 'LazyColumn', 'Short. A normal frame.'], [23, 17, 32, 'BitmapFactory.decodeFile', '32 ms on the main thread, for a picture of 4,000 pixels.'], [57, 17, 35, 'BitmapFactory.decodeFile', 'The same for the next new row.'], [84, 13, 31, 'BitmapFactory.decodeFile', 'And again.']], back: [],
      a: ['Load the pictures with Coil', 'Put remember around the Row', 'Show fewer breads'], ok: 0, why: ['Coil reads them in the background, only as large as needed. The bars move down into the lower row, and each frame takes about 7 ms.', 'The picture is still decoded for each new row, on the main thread.', 'The first ten rows jerk just as much as the last ten.'] },
    { t: 'The page opens late', q: 'After a tap on "Orders" nothing happens for almost a second.', frames: [6, 6, 860, 7, 6],
      main: [[4, 6, 5, 'onClick', 'Short.'], [14, 70, 850, 'runBlocking', 'The main thread stands still and waits for the network. After 5 seconds it would be an ANR.'], [88, 7, 6, 'OrdersScreen', 'Only now is it drawn.']], back: [[16, 66, 830, 'OkHttp', 'The request itself is on the right thread. But the main thread waits for it.']],
      a: ['Show a spinner before runBlocking', 'Use viewModelScope.launch and show the state Loading', 'Buy a faster server'], ok: 1, why: ['The spinner is never drawn: the main thread is standing still.', 'The page opens at once with grey rows. The request takes just as long, but nobody is blocked.', 'In the underground the fastest server does not help.'] },
    { t: 'It gets warm', q: 'The menu is just open. Nobody touches it, and the phone gets warm.', frames: [7, 7, 7, 7, 7, 7, 7, 7],
      main: [[2, 8, 6, 'MenuPage', 'Short. But it runs in each frame.'], [14, 8, 6, 'MenuPage', 'Again. Why?'], [26, 8, 6, 'MenuPage', 'Again. It reads a value that pulses all the time.'], [38, 8, 6, 'MenuPage', 'Again.'], [50, 8, 6, 'MenuPage', 'Again.'], [62, 8, 6, 'MenuPage', 'Again.'], [74, 8, 6, 'MenuPage', 'Again.'], [86, 8, 6, 'MenuPage', 'No frame is late, but the phone never rests.']], back: [],
      a: ['Make MenuPage faster', 'Lower the brightness', 'Read the pulsing value in graphicsLayer { } of the one badge'], ok: 2, why: ['6 ms is good. The number is the problem.', 'It helps the battery, and hides the mistake.', 'Now only the badge is drawn again. And ask yourself whether it has to pulse for ever.'] }
  ];
  VIS.list.push({ lesson: 'an-performance', after: 'How it works', kind: 'widget', name: 'an-timeline', title: 'Lab: read a recording of the profiler' });
  VIS.widgets['an-timeline'] = function (host) {
    var w = document.createElement('div'); w.className = 'fw-w sw-tl'; host.appendChild(w); var cur = 0;
    function lane(list, name) { return '<div class="sw-tl-tr"><span>' + name + '</span><div class="sw-tl-lane">' + list.map(function (b, i) { return '<button type="button" data-l="' + name + '" data-b="' + i + '" class="' + (name === 'main' && b[2] >= 250 ? 'hang' : name === 'main' && b[2] > 16.7 ? 'late' : '') + '" style="left:' + b[0] + '%;width:' + b[1] + '%" aria-label="' + b[3] + ', ' + b[2] + ' milliseconds">' + (b[1] > 12 ? b[2] + ' ms' : '') + '</button>'; }).join('') + '</div></div>'; }
    function draw() {
      var r = REC[cur];
      w.innerHTML = '<p>Three recordings, made simple. Tap the bars, read who is busy, and then choose the repair.</p><div class="row">' + REC.map(function (x, i) { return '<button type="button" data-r="' + i + '" aria-pressed="' + (i === cur) + '"' + (i === cur ? ' class="primary"' : '') + '>' + x.t + '</button>'; }).join('') + '</div><p><b>Complaint:</b> ' + r.q + '</p>' +
        '<div class="sw-tl-box"><div class="sw-tl-tr"><span>Frames</span><div class="an-fr">' + r.frames.map(function (ms) { return '<div class="' + (ms > 16.7 ? 'late' : '') + '"><i style="height:' + Math.min(44, 6 + ms * .9) + 'px"></i>' + ms + '</div>'; }).join('') + '</div></div>' + lane(r.main, 'main') + lane(r.back, 'background') + '</div>' +
        '<div class="sw-ap-say" data-say aria-live="polite">Frames: milliseconds per picture. Orange is over 16.7 ms and comes too late. Below: what the threads were doing.</div><p><b>Which repair?</b></p><div class="row">' + r.a.map(function (a, i) { return '<button type="button" data-a="' + i + '">' + a + '</button>'; }).join('') + '</div>';
    }
    w.addEventListener('click', function (e) {
      var r = REC[cur], b = e.target.closest('[data-r]'), k = e.target.closest('[data-b]'), a = e.target.closest('[data-a]'), say = w.querySelector('[data-say]');
      if (b) { cur = +b.dataset.r; draw(); return; }
      if (k) { var x = (k.dataset.l === 'main' ? r.main : r.back)[+k.dataset.b]; say.innerHTML = '<b>' + x[3] + ', ' + x[2] + ' ms.</b> ' + x[4]; }
      if (a) { var i = +a.dataset.a, ok = i === r.ok; w.querySelectorAll('[data-a]').forEach(function (n) { n.classList.remove('ok', 'no'); }); a.classList.add(ok ? 'ok' : 'no'); say.innerHTML = '<span class="pill ' + (ok ? 'ok' : 'no') + '">' + (ok ? 'Right' : 'Not yet') + '</span> ' + r.why[i]; }
    });
    draw();
  };

  /* ------------------------------------------------ 23.26 the way to Google Play */
  FWFLOW.labs.push({
    id: 'an-play-flow', lesson: 'androidship', after: 'How it works', kicker: 'Workflow · a release', title: 'From your computer to the phones',
    brief: 'Follow version 2.3 of the bakery app to its customers. The last steps show four places where a release often stops.',
    w: 960, h: 410,
    nodes: [
      { id: 'code', x: 15, y: 50, w: 135, h: 66, label: 'Code', sub: 'tests are green', color: '#5a3f2a', shape: 'doc' },
      { id: 'r8', x: 200, y: 50, w: 140, h: 66, label: 'R8', sub: 'smaller, renamed', color: '#3f7fb3' },
      { id: 'key', x: 200, y: 290, w: 140, h: 66, label: 'Upload key', sub: 'proves it is you', color: '#c4677a' },
      { id: 'aab', x: 395, y: 50, w: 150, h: 66, label: 'app-release.aab', sub: 'versionCode 42', color: '#17807a', shape: 'doc' },
      { id: 'play', x: 600, y: 50, w: 150, h: 66, label: 'Google Play', sub: 'signs, makes APKs', color: '#7a4b78' },
      { id: 'test', x: 600, y: 290, w: 150, h: 66, label: 'Test tracks', sub: 'internal, closed', color: '#d99a12' },
      { id: 'steps', x: 805, y: 50, w: 140, h: 66, label: 'Rollout', sub: '5% to 100%', color: '#5f8a2e' },
      { id: 'phones', x: 805, y: 290, w: 140, h: 66, label: 'Customers', sub: 'and their crashes', color: '#d9622b', shape: 'pill' }
    ],
    edges: [{ from: 'code', to: 'r8' }, { from: 'r8', to: 'aab' }, { from: 'key', to: 'aab' }, { from: 'aab', to: 'play' }, { from: 'play', to: 'test' }, { from: 'play', to: 'steps' }, { from: 'steps', to: 'phones' }],
    steps: [
      { title: 'The code is ready', text: 'All tests are green, and the change is merged.', on: ['code'] },
      { title: 'R8 packs the suitcase', text: 'What nobody calls is thrown out, long names become short ones. The app is smaller and faster.', on: ['code', 'r8'], go: [['code', 'r8']] },
      { title: 'A bundle is made', text: 'app-release.aab contains everything for all phones, and mapping.txt to translate the short names back.', on: ['r8', 'aab'], go: [['r8', 'aab']] },
      { title: 'Your signature', text: 'The upload key proves that the bundle is from you. It lives in the secret storage of the build server.', on: ['key', 'aab'], go: [['key', 'aab']] },
      { title: 'Google Play takes over', text: 'It checks the bundle, signs it with the app signing key and makes a fitting APK for each phone.', on: ['aab', 'play'], go: [['aab', 'play']] },
      { title: 'Friends first', text: 'The internal track reaches up to 100 people within minutes. After that comes the closed test.', on: ['play', 'test'], go: [['play', 'test']] },
      { title: 'Out in steps', text: 'After the review, 5% of the customers get it. A day later 20%, then 50%, then all.', on: ['play', 'steps', 'phones'], go: [['play', 'steps'], ['steps', 'phones']] },
      { title: 'Stopped: versionCode', text: '"Version code 42 has already been used." Let the build server count, not your memory.', on: ['aab', 'play'], bad: ['aab'] },
      { title: 'Stopped: it crashes only here', text: 'In the internal track the menu does not open. R8 has renamed a class that was looked up by its name. A keep rule repairs it.', on: ['test'], bad: ['r8'] },
      { title: 'Refused: the data form', text: 'The crash library sends data, but the form says "collects nothing". Correct the form, and send it in again.', on: ['play'], bad: ['play'] },
      { title: 'Stopped by you: crashes at 5%', text: 'You halt the rollout. 95% of the customers never see the mistake. Version 43 is on its way, because nobody can go back to 41.', on: ['steps', 'phones'], bad: ['steps'] }
    ]
  });
})();
