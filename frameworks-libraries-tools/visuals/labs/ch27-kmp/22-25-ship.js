// 27.22 to 27.25 · which test fails on which phone, reading a timeline, planning the move, one project and two stores
(function () {
  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  /* --------------------------------------------------------------- 27.22 green here, red there */
  var RUNS = [
    { code: '@Test\nfun sixPieces() {\n  assertEquals(2592, Bag().add(rye, 6).total)\n}', a: 1, i: 1, why: 'Only whole numbers and your own code. This is what most tests of shared code look like.' },
    { code: '@Test\nfun badNumber() {\n  val e = assertFails { "abc".toInt() }\n  assertEquals(\n    "For input string: \\"abc\\"", e.message)\n}', a: 1, i: 0, why: 'The text comes from Java. The iPhone says: Invalid number format: \'abc\'. Test the kind of the error, and not its text.', fix: 'assertFailsWith<NumberFormatException> { "abc".toInt() }' },
    { code: '@Test\nfun `six pieces (10 % off)`() {\n  assertEquals(2592, Bag().add(rye, 6).total)\n}', a: 1, i: 0, why: 'It does not even build for the iPhone: Name contains illegal characters: "()%". Spaces are fine, brackets and % are not.', fix: 'fun `six pieces are 10 percent cheaper`()' },
    { code: '@Test\nfun price() {\n  assertEquals("€4.80", "€%.2f".format(4.8))\n}', a: 0, i: 0, why: 'String.format belongs to Java, so commonTest does not know it: Unresolved reference \'format\'. It builds for neither of the two.', fix: 'assertEquals("€4.80", euros(480))' },
    { code: '@Test\nfun remembersTheToken() {\n  val safe = TokenSafe()   // expect class\n  safe.write("t-1")\n  assertEquals("t-1", safe.read())\n}', a: 1, i: 0, why: 'The actual class for the iPhone had a mistake. Shared tests are the only ones that try both halves, if you let them run.', fix: 'Repair the actual class in iosMain, and keep the test.' },
    { code: '@Test\nfun openNow() {\n  assertTrue(isOpen(Clock.System.now()))\n}', a: 0, i: 0, why: 'It passes at noon and fails at night, on both. Pass in a clock that stands still.', fix: 'assertTrue(isOpen(at = noon))' }
  ];
  VIS.list.push({ lesson: 'km-testing', after: 'Under the hood', kind: 'widget', name: 'km-two-runs', title: 'Lab: green here, red there' });
  VIS.widgets['km-two-runs'] = function (host) {
    var at = 0, guess = null, right = {}, w = document.createElement('div'); w.className = 'fw-w km-runs'; host.appendChild(w);
    var SAY = [['11', 'Passes on both'], ['10', 'Only on Android'], ['00', 'You can\'t trust it on either']];
    w.innerHTML = '<p>Six tests from a real review. Guess first where each one passes, and then see both runs.</p><div class="km-runs-n" role="group" aria-label="Test"></div><pre></pre><div class="km-runs-g" role="group" aria-label="Your guess"></div><div class="km-runs-r"></div><div class="km-runs-s" role="status"></div>';
    function draw() {
      var t = RUNS[at], truth = '' + t.a + t.i;
      w.querySelector('.km-runs-n').innerHTML = RUNS.map(function (r, i) { return '<button type="button" data-n="' + i + '" aria-pressed="' + (i === at) + '">Test ' + (i + 1) + (right[i] ? ' ✓' : '') + '</button>'; }).join('');
      w.querySelector('pre').textContent = t.code;
      w.querySelector('.km-runs-g').innerHTML = SAY.map(function (s) { return '<button type="button" data-g="' + s[0] + '" aria-pressed="' + (guess === s[0]) + '">' + s[1] + '</button>'; }).join('');
      function run(name, cmd, ok) { var k = guess === null ? 'wait' : ok ? 'ok' : 'no'; return '<section class="' + k + '"><b>' + name + '</b><code>' + cmd + '</code><span>' + (k === 'wait' ? 'not run yet' : ok ? '✓ 1 test passed' : '✕ failed') + '</span></section>'; }
      w.querySelector('.km-runs-r').innerHTML = run('Android', 'testAndroidHostTest', t.a) + run('iPhone', 'iosSimulatorArm64Test', t.i);
      w.querySelector('.km-runs-s').innerHTML = guess === null ? 'What do you think?' : '<b>' + (guess === truth ? 'Right. ' : 'Not quite. ') + '</b>' + esc(t.why) + (t.fix ? '<br><b>Better:</b> <code>' + esc(t.fix) + '</code>' : '');
      w.querySelector('.km-runs-s').className = 'km-runs-s' + (guess === null ? '' : guess === truth ? ' ok' : ' hm');
    }
    w.addEventListener('click', function (e) {
      var n = e.target.closest('[data-n]'), g = e.target.closest('[data-g]');
      if (n) { at = +n.getAttribute('data-n'); guess = null; } if (g) { guess = g.getAttribute('data-g'); if (guess === '' + RUNS[at].a + RUNS[at].i) right[at] = 1; }
      if (n || g) draw();
    });
    draw();
  };

  /* --------------------------------------------------------------- 27.23 read the timeline */
  var KIND = [['c', 'Composing'], ['l', 'Your logic'], ['p', 'Pictures'], ['d', 'Drawing']];
  // one letter list for each picture: milliseconds of composing, logic, pictures, drawing
  function frames(f) { var out = []; for (var i = 0; i < 24; i++) out.push(f(i)); return out; }
  var TAKES = [
    { name: 'Scrolling the orders', bad: frames(function (i) { return [9 + (i * 7) % 5, 0.4, 0.3, 2.2]; }), good: frames(function (i) { return [1.6 + (i * 7) % 3 * 0.5, 0.4, 0.3, 2.2]; }), cause: 'c',
      why: 'Every picture takes a little too long, and the composing part is thick in all of them. Rows run again although nothing has changed for them.', fix: 'items(orders, key = { it.number })' },
    { name: 'Opening the history', bad: frames(function (i) { return [1.8, i === 6 ? 44 : i === 7 ? 30 : 0.4, 0.3, 2.1]; }), good: frames(function () { return [1.8, 0.4, 0.3, 2.1]; }), cause: 'l',
      why: 'All is quiet, and then two pictures wait for a long time. Something big runs once on the main thread: here it is the JSON of 900 orders.', fix: 'withContext(Dispatchers.Default) { json.decodeFromString<History>(text) }' },
    { name: 'Swiping through the menu', bad: frames(function (i) { return [1.7, 0.4, i % 5 === 2 ? 19 : 0.3, 2.4]; }), good: frames(function (i) { return [1.7, 0.4, i % 5 === 2 ? 1.6 : 0.3, 2.4]; }), cause: 'p',
      why: 'A peak in regular steps: each time when a new bread comes in. Its photo has 4000 points and is shown at the size of a stamp.', fix: 'A server that delivers small pictures, and Modifier.size(64.dp) for Coil' }
  ];
  VIS.list.push({ lesson: 'km-speed', after: 'Under the hood', kind: 'widget', name: 'km-timeline', title: 'Lab: read the timeline' });
  VIS.widgets['km-timeline'] = function (host) {
    var at = 0, guess = null, fixed = false, w = document.createElement('div'); w.className = 'fw-w km-time'; host.appendChild(w);
    w.innerHTML = '<p>Each bar is one picture on the screen. Above the dotted line it came too late, and the eye sees a stutter. Choose a recording, then the cause.</p><div class="km-time-n" role="group" aria-label="Recording"></div><div class="km-time-c"></div><div class="km-time-k"></div><div class="km-time-q"><span>What is too slow?</span><div role="group" aria-label="Cause"></div></div><div class="km-time-s" role="status"></div>';
    function draw() {
      var t = TAKES[at], ok = guess === t.cause, data = fixed ? t.good : t.bad, late = 0, cut = -9, TOP = 32, W = window.innerWidth < 620 ? 290 : 600, H = 190, // a narrower drawing on a phone keeps its numbers readable
        x0 = 34, step = (W - x0) / 24, svg = '';
      function y(ms) { return H - 8 - Math.min(ms, TOP) / TOP * (H - 22); }
      data.forEach(function (f, i) {
        var sum = 0; f.forEach(function (ms, k) { var a = y(sum), b = y(sum + ms); svg += '<rect class="' + KIND[k][0] + '" x="' + (x0 + i * step + 2) + '" y="' + b + '" width="' + (step - 4) + '" height="' + Math.max(0, a - b) + '"/>'; sum += ms; });
        if (sum > 8.3) late++; if (sum > TOP && (i - cut) * step > 16) { cut = i; svg += '<text class="cut" x="' + (x0 + i * step + step / 2) + '" y="11" text-anchor="middle">' + Math.round(sum) + '</text>'; }
      });
      svg += '<line class="lim" x1="' + x0 + '" x2="' + W + '" y1="' + y(8.3) + '" y2="' + y(8.3) + '"/><text x="0" y="' + (y(8.3) + 4) + '">8 ms</text><text x="0" y="' + (y(16.6) + 4) + '">16</text><text x="0" y="' + (y(0) + 2) + '">0</text>';
      w.querySelector('.km-time-n').innerHTML = TAKES.map(function (r, i) { return '<button type="button" data-n="' + i + '" aria-pressed="' + (i === at) + '">' + r.name + '</button>'; }).join('');
      w.querySelector('.km-time-c').innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="24 pictures, ' + late + ' of them too late">' + svg + '</svg><b class="' + (late ? 'no' : 'ok') + '">' + (late ? late + ' of 24 pictures too late' : 'All 24 pictures in time') + '</b>';
      w.querySelector('.km-time-k').innerHTML = KIND.map(function (k) { return '<span><i class="' + k[0] + '"></i>' + k[1] + '</span>'; }).join('');
      w.querySelector('.km-time-q div').innerHTML = KIND.map(function (k) { return '<button type="button" data-g="' + k[0] + '" aria-pressed="' + (guess === k[0]) + '">' + k[1] + '</button>'; }).join('');
      w.querySelector('.km-time-s').className = 'km-time-s' + (guess === null ? '' : ok ? ' ok' : ' hm');
      w.querySelector('.km-time-s').innerHTML = guess === null ? 'Look for the thickest part in the bars that are too tall.' : !ok ? 'Look again. This part has the same small size in all the bars.' : '<span>' + t.why + '</span><code>' + esc(t.fix) + '</code><button type="button" data-f="1">' + (fixed ? 'Show it before' : 'Repair it and record again') + '</button>';
    }
    w.addEventListener('click', function (e) {
      var n = e.target.closest('[data-n]'), g = e.target.closest('[data-g]'), f = e.target.closest('[data-f]');
      if (n) { at = +n.getAttribute('data-n'); guess = null; fixed = false; } if (g) { guess = g.getAttribute('data-g'); if (guess !== TAKES[at].cause) fixed = false; } if (f) fixed = !fixed;
      if (n || g || f) draw();
    });
    draw();
  };

  /* --------------------------------------------------------------- 27.24 plan the move */
  var MOVE = [
    { id: 'rule', name: 'Delivery fee', needs: [], part: 2, risk: 1, say: 'Small, with tests. Now the framework, CI and crash reports work too.' },
    { id: 'model', name: 'Models and JSON', needs: ['rule'], part: 10, risk: 1, say: 'Both apps mean the same with "order".' },
    { id: 'net', name: 'Requests with Ktor', needs: ['model'], part: 14, risk: 2, say: 'One address after the other. The old code goes away each time.' },
    { id: 'data', name: 'Saved orders', needs: ['model', 'net'], part: 12, risk: 3, say: 'Swift hands over the old orders once. Nobody loses anything.' },
    { id: 'vm', name: 'ViewModels', needs: ['net'], part: 15, risk: 2, say: 'Only for the four screens that really do the same.' },
    { id: 'screen', name: 'New screens in Compose', needs: ['vm'], part: 17, risk: 2, say: '"Recipes" is new, so there is no old one to argue about.' },
    { id: 'pay', name: 'The old checkout screens', needs: ['screen', 'data'], part: 10, risk: 5, say: 'It worked for four years, and now it is being repaired. Was that a good trade?' }
  ];
  VIS.list.push({ lesson: 'km-moving', after: 'How it works', kind: 'widget', name: 'km-move', title: 'Lab: plan the move' });
  VIS.widgets['km-move'] = function (host) {
    var done = [], note = '', bang = false, w = document.createElement('div'); w.className = 'fw-w km-move'; host.appendChild(w);
    w.innerHTML = '<p>One piece for each release. Tap the piece that should move next. When would you stop?</p><div class="km-move-p" role="group" aria-label="Pieces"></div><div class="km-move-l"></div><div class="km-move-b"><span></span><i></i></div><div class="km-move-s" role="status"></div><div class="km-move-a"><button type="button" data-a="undo">One step back</button><button type="button" data-a="bang">Or everything at once</button></div>';
    function by(id) { return MOVE.filter(function (m) { return m.id === id; })[0]; }
    function draw() {
      var shared = done.reduce(function (n, id) { return n + by(id).part; }, 0);
      w.querySelector('.km-move-p').innerHTML = MOVE.map(function (m) { var on = done.indexOf(m.id) >= 0; return '<button type="button" data-m="' + m.id + '"' + (on || bang ? ' disabled' : '') + '><b>' + (on ? '✓ ' : '') + m.name + '</b><span>Risk ' + '●'.repeat(m.risk) + '○'.repeat(5 - m.risk) + '</span></button>'; }).join('');
      w.querySelector('.km-move-l').innerHTML = bang ? '<div class="no"><b>March to September</b><span>No release. Two teams write everything new.</span></div><div class="no"><b>October</b><span>One big release, with everything new in it at once. If the total is wrong, where do you look?</span></div>'
        : done.map(function (id, i) { return '<div><b>Release ' + (i + 1) + '</b><span>' + by(id).name + '</span></div>'; }).join('') || '<div class="empty"><span>Nothing has moved yet. Both apps are released as always.</span></div>';
      w.querySelector('.km-move-b i').style.width = (bang ? 0 : shared) + '%';
      w.querySelector('.km-move-b span').textContent = bang ? 'Shared after six months: 0 %' : 'Shared by both apps: ' + shared + ' % of the code';
      w.querySelector('.km-move-s').innerHTML = note || 'Which piece has no friends?';
      w.querySelector('[data-a=bang]').textContent = bang ? 'Better one after the other' : 'Or everything at once';
    }
    w.addEventListener('click', function (e) {
      var m = e.target.closest('[data-m]'), a = e.target.closest('[data-a]'); if (!m && !a) return;
      if (m) {
        var p = by(m.getAttribute('data-m')), miss = p.needs.filter(function (n) { return done.indexOf(n) < 0; });
        if (miss.length) note = '<b>Not yet.</b> "' + p.name + '" stands on "' + by(miss[0]).name + '". ' + (miss[0] === 'rule' ? 'Learn the way with something small first.' : 'Move that one first.');
        else { done.push(p.id); note = '<b>' + p.name + ' has moved.</b> ' + p.say + (p.id === 'net' ? ' Many teams stop here, and are happy.' : ''); }
      } else if (a.getAttribute('data-a') === 'undo') { if (bang) bang = false; else done.pop(); note = done.length ? 'You are at release ' + done.length + ' again. A small step is easy to take back.' : ''; }
      else { bang = !bang; note = bang ? '<b>Half a year without news for the customers.</b> And during this time, somebody still has to repair the two old apps.' : ''; }
      draw();
    });
    draw();
  };

  /* --------------------------------------------------------------- 27.25 one project, two stores */
  FWFLOW.labs.push({
    id: 'km-release-flow', lesson: 'km-ship', after: 'Under the hood', kicker: 'Step by step · one project, two stores', title: 'Version 2.4.0 leaves the house',
    brief: 'One tag starts two paths. Follow them to the customers, and see why the new rule comes last. The final step shows a bad day, and how short it can be.',
    w: 900, h: 440,
    nodes: [
      { id: 'tag', x: 15, y: 180, w: 150, h: 74, label: 'Tag 2.4.0', sub: 'one version', color: '#6a4a30', shape: 'pill' },
      { id: 'test', x: 205, y: 180, w: 150, h: 74, label: 'All tests', sub: 'both phones', color: '#7a4a8c' },
      { id: 'aab', x: 400, y: 50, w: 150, h: 74, label: 'Linux', sub: 'bundleRelease', color: '#5f8a2e' },
      { id: 'ipa', x: 400, y: 310, w: 150, h: 74, label: 'Mac', sub: 'xcodebuild', color: '#3f7ea6' },
      { id: 'play', x: 590, y: 50, w: 140, h: 74, label: 'Google Play', sub: '5 %, 20 %…', color: '#5f8a2e' },
      { id: 'app', x: 590, y: 310, w: 140, h: 74, label: 'App Store', sub: 'review, 7 days', color: '#3f7ea6' },
      { id: 'cust', x: 765, y: 180, w: 120, h: 74, label: 'Customers', sub: 'both phones', color: '#c0522e' },
      { id: 'sw', x: 400, y: 180, w: 150, h: 74, label: 'Server switch', sub: 'new rule: off', color: '#b07a12', shape: 'drum' }
    ],
    edges: [{ from: 'tag', to: 'test' }, { from: 'test', to: 'aab' }, { from: 'test', to: 'ipa' }, { from: 'aab', to: 'play' }, { from: 'ipa', to: 'app' }, { from: 'play', to: 'cust' }, { from: 'app', to: 'cust' }, { from: 'sw', to: 'cust' }],
    steps: [
      { title: 'One tag for both', text: 'From here on, "2.4.0" means the same shared rules on every phone.', on: ['tag', 'test'], go: [['tag', 'test']] },
      { title: 'Two machines', text: 'Linux builds for Android, because it is cheap. Only a Mac can build for the iPhone.', on: ['aab', 'ipa'], go: [['test', 'aab'], ['test', 'ipa']] },
      { title: 'Both stores', text: 'For the stores these are two normal apps. Testers get them first, with internal testing and TestFlight.', on: ['play', 'app'], go: [['aab', 'play'], ['ipa', 'app']] },
      { title: 'Android goes first, to a few', text: 'Five percent of the Android customers. If the shared code has a mistake, you see it here.', on: ['play', 'cust'], go: [['play', 'cust']] },
      { title: 'Then the iPhone', text: 'The review is done, and the phased release takes seven days.', on: ['app', 'cust'], go: [['app', 'cust']] },
      { title: 'And only now the new rule', text: 'The new discount is in both apps already, but asleep. The server wakes it up for more and more customers.', on: ['sw', 'cust'], go: [['sw', 'cust']] },
      { title: 'Broken: the rule is wrong', text: 'A bun costs 0 cents. A new version would take days on the iPhone. The switch takes one minute, on both phones.', on: ['sw'], bad: ['cust'] }
    ]
  });
})();
