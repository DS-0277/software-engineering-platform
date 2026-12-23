/* Chapter 14: Testing and Quality */
(function () {
  'use strict';
  /* 14.1 */
  KTLAB.custom('test-green', function (box) {
    var op1 = 1, op2 = 0, on = [1, 0, 0, 1], tests = [['small children', [3], 0], ['the border at 6', [5, 0, 6, 20]], ['the border at 16', [15, 20, 16, 40]], ['adults', [30], 40]];
    var cases = [[[3, 0]], [[5, 0], [6, 20]], [[15, 20], [16, 40]], [[30, 40]]];
    var pre = el('pre', { class: 'kl-code' }), out = el('pre', { class: 'kl-out' }), people = el('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(74px,1fr));gap:8px' }), bar = el('div', { class: 'kl-row' }), list = el('div', { style: 'display:grid;gap:8px' }), say = el('div', { class: 'kl-card' });
    var goals = KTLAB.goals(['A wrong program, and all tests are green', 'The same wrong program, and a test notices it', 'A right program with all four tests']);
    function fare(a) { return (op1 ? a <= 6 : a < 6) ? 0 : (op2 ? a <= 16 : a < 16) ? 20 : 40; }
    function right(a) { return a < 6 ? 0 : a < 16 ? 20 : 40; }
    function pick(b, yes) { b.setAttribute('aria-pressed', yes ? 'true' : 'false'); if (yes) { b.style.background = '#146b66'; b.style.color = '#fff6e6'; } return b; }
    function run() {
      bar.innerHTML = ''; list.innerHTML = ''; people.innerHTML = '';
      [['age < 6', 0, 0], ['age <= 6', 0, 1], ['age < 16', 1, 0], ['age <= 16', 1, 1]].forEach(function (x) { bar.appendChild(pick(KTLAB.btn(x[0], function () { if (x[1]) op2 = x[2]; else op1 = x[2]; run(); }), (x[1] ? op2 : op1) === x[2])); });
      pre.innerHTML = window.highlightCode('int fare(int age) =>\n    age ' + (op1 ? '<=' : '<') + ' 6 ? 0\n    : age ' + (op2 ? '<=' : '<') + ' 16 ? 20\n    : 40;', 'dart');
      var ok = 0, bad = 0, text = '', active = 0;
      tests.forEach(function (t, i) {
        list.appendChild(pick(KTLAB.btn((on[i] ? '✓ ' : '+ ') + t[0] + ': ' + cases[i].map(function (c) { return 'fare(' + c[0] + ') is ' + c[1]; }).join(', '), function () { on[i] = on[i] ? 0 : 1; run(); }), on[i]));
        if (!on[i]) return; active++;
        var head = function () { return '00:00 +' + ok + (bad ? ' -' + bad : '') + ': '; };
        text += head() + t[0] + '\n'; var f = cases[i].find(function (c) { return fare(c[0]) !== c[1]; });
        if (f) { bad++; text += head() + t[0] + ' [E]\n  Expected: <' + f[1] + '>\n    Actual: <' + fare(f[0]) + '>\n'; } else ok++;
      });
      text += active ? '00:00 +' + ok + (bad ? ' -' + bad : '') + ': ' + (bad ? 'Some tests failed.' : 'All tests passed!') : 'No tests ran.';
      out.textContent = text; out.className = 'kl-out' + (bad ? ' bad' : '');
      var wrong = 0; [3, 5, 6, 10, 15, 16, 30].forEach(function (a) { var w = fare(a) !== right(a); wrong += w; people.appendChild(el('div', { style: 'border-radius:10px;padding:7px 4px;text-align:center;font:600 14px/1.4 Inter,sans-serif;background:' + (w ? '#f3cdbd' : '#dfe6cd') + ';color:#33281f', html: 'age ' + a + '<br>pays ' + fare(a) + (w ? '<br><b>wrong</b>' : '') })); });
      say.innerHTML = wrong && !bad && active ? '<b>Dangerous:</b> everything is green, but some people pay the wrong fare. No test looks at the border.' : wrong && bad ? '<b>Good:</b> the program is wrong, and you know it before your customers do.' : wrong ? 'Without tests, nobody notices.' : '<b>The program is right.</b> ' + (active === 4 ? 'And four tests make sure that it stays so.' : 'Would your tests notice if somebody broke it?');
      if (wrong && !bad && active) goals.done(0); if (wrong && bad && goals.first) goals.done(1); if (wrong && !bad && active) goals.first = 1; if (!wrong && active === 4) goals.done(2);
    }
    box.appendChild(el('div', { class: 'kl-two' }, [el('div', { style: 'display:grid;gap:12px;align-content:start' }, [bar, pre, people, say]), el('div', { style: 'display:grid;gap:12px;align-content:start' }, [list, out, goals])]));
    run();
  });

  /* 14.2 */
  KT3D.lab('wind-clock-3d', {
    set: 'station', view: { dist: 12, y: 1.35, z: 0.5, pitch: 0.26 },
    actors: {
      clock: ['clock', { x: 0, y: 2.1, z: -0.9, s: 2.0, tag: '8:00', tone: 'dark', info: ['The clock of the test', 'All timers in the zone look at this one.'] }], lever: ['t_lever', { x: 1.9, y: 0, z: 0.7, s: 1.0, tag: 'elapse', tone: 'mustard', vis: 0 }],
      bell: ['bell', { x: -3.4, y: 0.85, z: 0.2, s: 1.5, tag: 'Reminder: 1 hour', tone: 'teal' }], table: ['table', { x: -3.4, z: 0.1, s: 0.85 }], sig: ['signal', { x: 4.4, z: 0.2, s: 0.95, tag: 'test', tone: 'dark' }], bot: ['bot', { x: 2.8, z: 1.3, s: 0.85, ry: -0.3 }]
    },
    scenes: [
      { tab: 'Really wait', code: dt`
test('rings after one hour', () async {
  final r = Reminder(Duration(hours: 1));
  await Future.delayed(Duration(hours: 1));
  expect(r.rang, isTrue);
});`, start: ['One hour is one hour', 'The test does the honest thing: it waits.'], steps: [
        { t: 'The timer runs', p: 'Nothing wrong so far.', line: [2], do: { bell: { idle: 'nod' } } },
        { t: 'And the test waits', p: 'So does everybody who has changed one line and wants to know if it works.', line: [3], do: { clock: { tag: '8:00:30', idle: 'shake' }, bell: { idle: '' }, sig: { tone: 'red', tag: 'timed out' }, bot: { arm: [2.4, 2.4], eye: 'red' } }, pop: ['red', 'TimeoutException after 0:00:30.000000', 'dart test gives up after 30 seconds. More time is not the answer. A clock of your own is.', 1, 'Wind the clock'] }
      ] },
      { tab: 'fakeAsync', code: dt`
test('rings after one hour', () {
  fakeAsync((clock) {
    final r = Reminder(Duration(hours: 1));
    clock.elapse(Duration(minutes: 59));
    expect(r.rang, isFalse);
    clock.elapse(Duration(minutes: 1));
    expect(r.rang, isTrue);
  });
});`, set: { lever: { vis: 1 } }, start: ['A clock with a lever', 'Inside <code>fakeAsync</code>, time stands still until you move it.'], steps: [
        { t: 'Start the reminder', p: 'Its timer is entered on the fake clock.', line: [3], do: { bell: { idle: 'nod' } } },
        { t: '59 minutes', p: 'In no time at all. All timers that are due on the way would run.', line: [4], do: { bell: { idle: '' }, clock: { tag: '8:59' }, lever: { idle: 'nod' }, bot: { x: 2.7, arm: [1.5, 0] } } },
        { t: 'Not yet', p: 'Also check that nothing happens too early.', line: [5], do: { lever: { idle: '' }, sig: { tag: 'silent: right', tone: 'moss' } } },
        { t: 'One more minute', p: 'Now the timer is due.', line: [6], do: { clock: { tag: '9:00' }, lever: { idle: 'nod' }, bell: { idle: 'shake' } } },
        { t: 'It rang', p: 'The test took a few milliseconds.', line: [7], do: { lever: { idle: '' }, bell: { idle: '' }, sig: { tag: 'passed', tone: 'moss' }, bot: { arm: [2.2, 2.2], eye: 'green' } } }
      ] },
      { tab: 'await inside', code: dt`
test('answers after 30 seconds', () {
  fakeAsync((clock) async {
    final answer = await slow();
    expect(answer, 'wrong');
  });
});`, set: { lever: { vis: 1 }, bell: { tag: 'slow(): 30 s' } }, start: ['Out of habit: async', 'It looks harmless. And the expectation is even wrong!'], steps: [
        { t: 'It waits for the fake clock', p: 'But nobody pulls the lever. The function is paused for ever.', line: [3], do: { bell: { idle: 'nod' }, clock: { idle: 'shake' } } },
        { t: 'Green, without a check', p: 'The test function is over, so the test counts as passed. The line with <code>expect</code> was never reached.', line: [4], do: { bell: { idle: '' }, clock: { idle: '' }, sig: { tag: 'passed?!', tone: 'red', idle: 'shake' }, bot: { arm: [2.4, 2.4], eye: 'red' } }, pop: ['red', 'A test that tests nothing', 'No async in fakeAsync. Take the value with then(…), call elapse, and then expect.', 1, 'With elapse'] }
      ] }
    ]
  });

  KTINFO.sheet('stand-ins', {
    title: 'Who may play the part?', c: 'plum', sub: 'A test needs stand-ins for everything that is slow, costs money or changes by itself.',
    blocks: [
      { flow: [['The class asks from outside', '`TicketShop(this.payment)`'], ['In the program', '`TicketShop(CardPayment())`'], ['In the test', '`TicketShop(FakePayment(5000))`']], title: 'First: a door for the stand-in', c: 'teal' },
      { cards: [
        { op: 'real', c: 'teal', title: 'The real one', text: 'If it is fast and always gives the same answer. The best choice.' },
        { op: 'stub', c: 'lake', title: 'A stub', code: 'pay(c) async => true;', text: 'Always gives the same fixed answer.' },
        { op: 'fake', c: 'moss', title: 'A fake', code: 'if (c > balance) return false;\nbalance -= c;', text: 'Really works, only simply and in memory.' },
        { op: 'mock', c: 'plum', title: 'A mock', code: 'verify(() => p.pay(4000))\n    .called(1);', text: 'Writes down the calls, so that you can ask for them.' }
      ] },
      { cols: [
        { path: [['Is the real one fast and reliable?', 'use it', '', 'teal'], ['Do you need its behaviour?', 'a fake', 'write once, use often', 'moss'], ['Do you need one answer?', 'a stub', 'one line', 'lake'], ['Is the call itself the point?', 'a mock', 'sends exactly one mail', 'plum']], title: 'Which one?' },
        { table: [['The network', '`MockClient`'], ['The time', '`fakeAsync`, or hand in `now`'], ['Chance', '`Random(42)`'], ['Files', 'a temporary folder'], ['Your own class', '`implements`']], head: ['Instead of', 'Take'], title: 'For everyday things', c: 'mustard' }
      ] },
      { strip: [['Ten mocks for one test', 'the class does too much'], ['Every change breaks tests', 'they check how, not what'], ['The fake is wrong itself', 'keep it simple, and test the real one at least once']], title: 'Warning signs', bad: true },
      { note: 'In Dart, every class is an interface as well. A stand-in is just one `implements` away.' }
    ]
  });

  /* 14.4 */
  KTLAB.custom('tidy-code', function (box) {
    var fixes = [
      { id: 'names', t: 'constant_identifier_names', p: 'MAX_SEATS is not lowerCamelCase.', auto: 0 }, { id: 'fin', t: 'prefer_final_locals', p: 'result is never assigned again.', auto: 1 },
      { id: 'raw', t: 'strict_raw_type', p: 'List without <…> means List<dynamic>.', auto: 0 }, { id: 'interp', t: 'prefer_interpolation_to_compose_strings', p: 'Put values into the text with $.', auto: 1 },
      { id: 'empty', t: 'prefer_is_empty', p: 'Ask isEmpty, not length == 0.', auto: 1 }, { id: 'loop', t: 'A colleague says', p: 'Walk through the elements, not the numbers.', auto: 0, own: 1 }
    ], done = {}, fmt = false;
    var pre = el('pre', { class: 'kl-code' }), out = el('pre', { class: 'kl-out' }), list = el('div', { style: 'display:grid;gap:8px' }), goals = KTLAB.goals(['Let dart fix do what it can', 'Repair the rest by hand: no more hints', 'dart format']);
    function src() {
      var m = done.names ? 'maxSeats' : 'MAX_SEATS', L = done.raw ? 'List<int>' : 'List', loop = done.loop ? ['  for (final n in seats) {', '    if (n <= ' + m + ') result.add(n);', '  }'] : ['  for (var i = 0; i < seats.length; i++) {', '    if (seats[i] <= ' + m + ') result.add(seats[i]);', '  }'];
      var text = done.interp ? "'free: ${result.join(', ')}'" : "'free: ' + result.join(', ')";
      var lines = [['const ' + m + ' = 80;', 'names'], [''], ['String free(' + L + ' seats) {', 'raw'], ['  ' + (done.fin ? 'final' : 'var') + ' result = <int>[];', 'fin'], [loop[0], 'loop'], [loop[1]], [loop[2]], ['  if (' + (done.empty ? 'result.isEmpty' : 'result.length == 0') + ") return 'full';", 'empty'], ['  return ' + text + ';', 'interp'], ['}']];
      if (!fmt) { lines[2][0] = lines[2][0].replace(') {', '){').replace('(', '( '); lines[3][0] = '     ' + lines[3][0].trim(); lines[5][0] = '  ' + lines[5][0].trim(); lines[8][0] = '   ' + lines[8][0]; }
      return lines;
    }
    function run() {
      var l = src(), open = fixes.filter(function (f) { return !done[f.id]; }), n = open.filter(function (f) { return !f.own; }).length;
      pre.innerHTML = window.highlightCode(l.map(function (x) { return x[0]; }).join('\n'), 'dart').split('\n').map(function (h, i) { return '<span class="ln' + (l[i][1] && !done[l[i][1]] ? ' bad' : '') + '">' + (h || ' ') + '</span>'; }).join('');
      out.className = 'kl-out' + (n ? ' bad' : ''); out.textContent = n ? 'Analyzing...\n\n' + n + ' issue' + (n > 1 ? 's' : '') + ' found.' : 'Analyzing...\nNo issues found!';
      list.innerHTML = '';
      fixes.forEach(function (f) { var b = el('button', { type: 'button', class: 'kl-pick', html: '<b>' + (done[f.id] ? '✓ ' : '') + f.t + '</b><br>' + f.p.replace(/</g, '&lt;') + (f.own ? ' No lint finds this one.' : ''), onclick: function () { done[f.id] = 1; run(); } }); if (done[f.id]) b.style.opacity = '.6'; list.appendChild(b); });
      if (!open.length) goals.done(1); if (fmt) goals.done(2);
    }
    var bar = el('div', { class: 'kl-row' }, [KTLAB.btn('dart fix --apply', function () { fixes.forEach(function (f) { if (f.auto) done[f.id] = 1; }); goals.done(0); run(); }), KTLAB.btn('dart format .', function () { fmt = true; run(); }), KTLAB.btn('Start again', function () { done = {}; fmt = false; run(); })]);
    box.appendChild(bar);
    box.appendChild(el('div', { class: 'kl-two' }, [el('div', { style: 'display:grid;gap:12px;align-content:start' }, [pre, out, goals]), list]));
    run();
  });

  KTINFO.sheet('slow-places', {
    title: 'Where does the time go?', c: 'red', sub: 'Guessing is cheap and usually wrong. This is the way to the one slow place.',
    blocks: [
      { flow: [['Measure', 'with real data, many times'], ['Find', 'the widest bar in the CPU Profiler'], ['Change one thing', 'only this one'], ['Measure again', 'faster? If not, take it back']], title: 'The round', c: 'teal' },
      { bars: [['List, 100 entries', 5050], ['List, 1 000 entries', 500500], ['Set, 100 entries', 100], ['Set, 1 000 entries', 1000]], title: 'Steps to find every entry: ten times the data, a hundred times the work', c: 'red' },
      { pair: [
        { title: 'Slow with much data', rows: [['if (list.contains(x)) …', 'looks through everything', 1], ["text = text + part;", 'copies everything so far', 1], ['queue.removeAt(0);', 'everything moves up', 1], ['await a(); await b();', 'one after the other', 1]] },
        { title: 'Better', rows: [['if (set.contains(x)) …', 'goes straight there'], ['buffer.write(part);', 'collects the pieces'], ['queue.removeFirst();', 'a Queue has two ends'], ['await (a(), b()).wait;', 'at the same time']] }
      ] },
      { cards: [
        { op: 'CPU', c: 'red', title: 'CPU Profiler', text: 'Which function takes the time? Start here.' }, { op: 'mem', c: 'plum', title: 'Memory', text: 'What stays, and who holds on to it?' },
        { op: 'bug', c: 'lake', title: 'Debugger', text: 'Stop, look at variables, go on step by step.' }, { op: 'net', c: 'mustard', title: 'Network', text: 'Which request takes how long?' }
      ], title: 'Four windows of DevTools' },
      { strip: [['`listen` without `cancel`', 'the listener keeps everything alive'], ['`Timer.periodic` without `cancel`', 'runs for ever'], ['A cache without a limit', 'only ever grows']], title: 'Why memory grows', bad: true },
      { note: 'Most programs wait more than they calculate. Look at the network and the files first.' }
    ]
  });
})();
