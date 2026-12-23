/* Chapter 10: Futures and async */
(function () {
  'use strict';
  /* 10.1 */
  KT3D.lab('one-track-3d', {
    set: 'station', view: { dist: 12, y: 1.3, z: 0.5, pitch: 0.26 },
    actors: {
      bot: ['bot', { x: 0, z: -0.3, s: 0.9, tag: 'main', tone: 'dark', info: ['The only worker', 'A Dart program does one thing at a time.'] }],
      tea: ['mug', { x: -3.4, y: 0.8, z: -0.2, s: 1.6, tint: 'teal', vis: 0, tag: 'tea: 3 s', tone: 'teal' }], table: ['table', { x: -3.4, z: -0.2, s: 0.8 }], bell: ['bell', { x: -2.6, y: 0.8, z: -0.1, s: 1.0, vis: 0 }],
      ann: ['ann', { x: 2.4, z: 1.2, s: 0.95, ry: -0.6, tag: 'a customer', tone: 'plum' }], ben: ['ben', { x: 3.6, z: 0.9, s: 0.95, ry: -0.6, tag: 'the next one', tone: 'mustard' }], clock: ['clock', { x: 4.6, y: 1.9, z: -0.8, s: 1.2, tag: '0 s', tone: 'dark' }], paper: ['paper', { x: 1.4, y: 1.0, z: 0.9, s: 1.0, vis: 0 }]
    },
    scenes: [
      { tab: 'Standing still', code: dt`
void main() {
  sleep(3);          // makes tea, and blocks
  print('tea is ready');
  print('ticket for Ann');
  print('ticket for Ben');
}`, loose: true, start: ['One worker, and tea to make', 'First the simple way: start the water and wait beside it.'], steps: [
        { t: 'Waiting', p: 'The worker stands there and looks at the pot. Nobody at the counter is served.', line: [2], do: { bot: { x: -2.2, z: 0.8, ry: -0.6 }, tea: { vis: 1 }, clock: { tag: '3 s' }, ann: { idle: 'shake' }, ben: { idle: 'shake' } }, pop: ['red', 'Everything stands still', 'No button reacts, no other customer is served. A web page would be frozen.', 1, 'Start it and go on'] },
        { t: 'Only now the others', p: 'All together it has taken as long as all parts added up.', line: [3, 4, 5], do: { bot: { x: 0.8, z: 0.2, ry: 0.5 }, ann: { idle: '' }, ben: { idle: '' }, clock: { tag: '5 s' } } }
      ] },
      { tab: 'Asynchronous', code: dt`
void main() {
  Future.delayed(Duration(seconds: 3), () => print('tea is ready'));
  print('ticket for Ann');
  print('ticket for Ben');
}`, start: ['The same worker, the same tea', 'This time they set a bell.'], steps: [
        { t: 'Start it', p: 'Water on, and a note: when the bell rings, take the tea off.', line: [2], do: { bot: { x: -2.2, z: 0.8, ry: -0.6, arm: [1.2, 0] }, tea: { vis: 1 }, bell: { vis: 1 } } },
        { t: 'And back to work', p: 'The waiting goes on by itself. Nobody has to stand beside it.', line: [3], out: 'ticket for Ann', do: { bot: { x: 0.8, z: 0.2, ry: 0.5, arm: [0, 1.4] }, paper: { vis: 1, x: 2.2, y: 1.2, z: 1.4 }, clock: { tag: '1 s' }, ann: { idle: 'nod' } } },
        { t: 'The next one', p: 'Still the same single worker.', line: [4], out: 'ticket for Ben', do: { paper: { x: 3.4, z: 1.2 }, ann: { x: 5.0, z: 2.0, idle: '' }, ben: { idle: 'nod' }, clock: { tag: '2 s' } } },
        { t: 'The bell rings', p: 'Now the function that was written down runs.', line: [2], out: 'tea is ready', do: { bell: { idle: 'shake' }, ben: { idle: '' }, paper: { vis: 0 }, bot: { x: -2.2, z: 0.8, ry: -0.6, arm: [1.4, 1.4], eye: 'green' }, clock: { tag: '3 s' } } }
      ] }
    ]
  });

  KTINFO.sheet('future-life', {
    title: 'The life of a Future', c: 'teal', sub: 'A receipt for something that will come. It is redeemed exactly once.',
    blocks: [
      { flow: [['Uncompleted', 'the work is under way, you hold the receipt'], ['Completed, once', 'with a value or with an error'], ['For ever', 'every further question gets the same answer']], title: 'Three stages', c: 'teal' },
      { cards: [
        { op: 'then', c: 'moss', title: 'When there is a value', code: 'f.then((v) => print(v))', text: 'Gives back a new Future with your result.' },
        { op: 'catchError', c: 'persimmon', title: 'When there is an error', code: 'f.catchError((e) => 0)', text: 'Catches errors from all steps above it.' },
        { op: 'whenComplete', c: 'mustard', title: 'In any case', code: 'f.whenComplete(close)', text: 'Like `finally`. Does not change the result.' },
        { op: 'await', c: 'plum', title: 'All of this, readable', code: 'final v = await f;', text: 'Takes the value out, or throws the error.' }
      ] },
      { pair: [{ title: 'With then', rows: [["find(city)\n  .then(platform)\n  .then(print)\n  .catchError(report);", 'a chain of functions']] }, { title: 'With await', rows: [["try {\n  final t = await find(city);\n  print(await platform(t));\n} catch (e) { report(e); }", 'the same steps, read like normal code']] }] },
      { cols: [
        { table: [['an `async` function', 'nearly always'], ['`Future.delayed(d, f)`', 'later'], ['`Future.value(x)`', 'already there'], ['`Future.error(e)`', 'already failed'], ['`Completer`', 'by hand']], head: ['Made by', 'When'], title: 'Where do they come from?', c: 'lake' },
        { strip: [['`int n = seats();`', 'that is the receipt, not the number'], ['`void save() async`', 'nobody can wait for it: `Future<void>`'], ['Asking twice', 'does not start the work twice'], ['Cancelling', 'does not exist, you can only stop waiting']], title: 'Mind the gap', bad: true }
      ] },
      { note: 'One Future, one answer. For many values over time you need a stream.' }
    ]
  });

  KTLAB.trace('await-stepper', { code: dt`
Future<void> make() async {
  print('2 water on');
  await Future.delayed(Duration(seconds: 1));
  print('4 tea ready');
}

void main() async {
  print('1 start');
  final tea = make();
  print('3 read the paper');
  await tea;
  print('5 drink');
}`, steps: [
    { line: 8, vars: { track: 'main', clock: '0 s' }, out: '1 start', note: '<code>main</code> has the track.' },
    { line: 9, vars: { track: 'make', clock: '0 s' }, note: 'The call goes straight into <code>make</code>. <code>async</code> alone delays nothing.' },
    { line: 2, vars: { track: 'make', clock: '0 s' }, out: '2 water on', note: 'Up to the first <code>await</code> it runs like any other function.' },
    { line: 3, vars: { track: 'free', 'make': 'paused at line 3', clock: '0 s' }, note: '<code>make</code> leaves the track. The caller gets a Future that is not complete yet.' },
    { line: 9, vars: { track: 'main', 'make': 'paused at line 3', tea: 'Future, uncompleted', clock: '0 s' }, note: 'This Future lands in <code>tea</code>, and <code>main</code> goes on.' },
    { line: 10, vars: { track: 'main', 'make': 'paused at line 3', tea: 'Future, uncompleted', clock: '0 s' }, out: '3 read the paper', note: 'The time is used.' },
    { line: 11, vars: { track: 'free', main: 'paused at line 11', 'make': 'paused at line 3', clock: '0 s' }, note: 'Now <code>main</code> waits as well. Nobody is on the track: a click or another timer could run here.' },
    { line: 3, vars: { track: 'make', main: 'paused at line 11', clock: '1 s' }, note: 'One second later the timer is up. <code>make</code> comes back, exactly to where it was.' },
    { line: 4, vars: { track: 'make', main: 'paused at line 11', clock: '1 s' }, out: '4 tea ready', note: 'And runs to its end. That completes the Future <code>tea</code>.' },
    { line: 12, vars: { track: 'main', tea: 'Future, completed', clock: '1 s' }, out: '5 drink', note: '<code>main</code> was waiting for exactly this.' }
  ] });

  /* 10.4 */
  KT3D.lab('missed-train-3d', {
    set: 'station', view: { dist: 12.3, y: 1.3, z: 0.5, pitch: 0.27 },
    actors: {
      t1: ['track', { x: -4.5, z: 2.6 }], t2: ['track', { x: -2.5, z: 2.6 }], t3: ['track', { x: -0.5, z: 2.6 }], t4: ['track', { x: 1.5, z: 2.6 }], t5: ['track', { x: 3.5, z: 2.6 }],
      train: ['t_loco', { x: -4.6, z: 2.6, s: 0.8, tint: 'teal', tag: 'pay(4000)', tone: 'teal', info: ['A Future', 'It will come back with a value, or with an error.'] }],
      net: ['basket', { x: 0.4, z: 0.9, s: 1.5, tag: 'try / catch', tone: 'moss', info: ['The net', 'It is only held up while the function is inside the try.'] }], bot: ['bot', { x: -1.2, z: 0.2, s: 0.9, tag: 'book()', tone: 'dark' }],
      err: ['t_star', { x: -4.0, y: 1.2, z: 2.6, s: 0.7, tint: 'red', vis: 0, tag: 'StateError', tone: 'red' }], ann: ['ann', { x: 3.8, z: 0.6, s: 0.95, ry: -0.5, tag: 'the caller', tone: 'plum' }], card: ['t_card', { x: 3.0, y: 1.4, z: 0.8, s: 1.0, tint: 'moss', vis: 0 }]
    },
    scenes: [
      { tab: 'Without await', code: dt`
Future<void> pay(int cents) async {
  await Future.delayed(Duration(seconds: 1));
  throw StateError('card declined');
}

Future<String> book() async {
  try {
    pay(4000);
    return 'booked';
  } on StateError {
    return 'failed';
  }
}

void main() async {
  print(await book());
}`, loose: true, start: ['The train leaves to fetch the money', 'And a net stands ready, in case something falls down.'], steps: [
        { t: 'Off it goes', p: 'The payment is started. Nobody waits for it.', line: [8], do: { train: { x: 4.6 }, bot: { arm: [0, 1.4] } } },
        { t: 'Finished already?', p: 'The function goes on, tells the caller "booked", and leaves the <code>try</code>. The net is put away.', line: [9], out: 'booked', do: { card: { vis: 1, tag: 'booked', tone: 'moss' }, net: { vis: 0 }, ann: { arm: [2.0, 2.0] } } },
        { t: 'A second later', p: 'The train comes back with an error, and there is nobody to catch it.', line: [3], do: { train: { x: -3.0 }, err: { vis: 1, x: 0.4, y: 0.6, z: 1.2, hop: 1.4, idle: 'shake' }, bot: { arm: [2.4, 2.4], eye: 'red' }, card: { idle: 'shake' } }, pop: ['red', 'Unhandled exception: card declined', 'And the caller believes that everything is booked. One word is missing in line 8.', 1, 'Wait for it'] }
      ] },
      { tab: 'With await', code: dt`
Future<void> pay(int cents) async {
  await Future.delayed(Duration(seconds: 1));
  throw StateError('card declined');
}

Future<String> book() async {
  try {
    await pay(4000);
    return 'booked';
  } on StateError {
    return 'failed';
  }
}

void main() async {
  print(await book());
}`, start: ['The same journey', 'This time somebody waits on the platform.'], steps: [
        { t: 'Off it goes, and the net stays', p: '<code>await</code> pauses the function inside the <code>try</code>. It has not been left.', line: [8], do: { train: { x: 4.6 }, bot: { idle: 'nod' } } },
        { t: 'The error comes back', p: 'And falls straight into the net.', line: [3, 10], do: { train: { x: -3.0 }, err: { vis: 1, x: 0.4, y: 0.7, z: 0.9, hop: 1.4 }, bot: { idle: '' } } },
        { t: 'An honest answer', p: 'The caller hears what really happened.', line: [11, 16], out: 'failed', do: { card: { vis: 1, tag: 'failed', tone: 'persimmon', tint: 'persimmon' }, bot: { eye: 'green' }, err: { vis: 0 } } }
      ] }
    ]
  });

  /* 10.5 */
  KTLAB.custom('future-race', function (box) {
    var J = [['trains', 3, '#146b66'], ['weather', 2, '#8f6207'], ['news', 4, '#5c3559']], bad = -1, how = 0, H = ['await, await, await', 'Future.wait', '[…].wait', 'Future.any'];
    var pre = el('pre', { class: 'kl-code' }), chart = el('div', { class: 'kl-card', style: 'display:grid;gap:8px' }), out = el('pre', { class: 'kl-out' }), note = el('div', { class: 'kl-card' }), seg = el('div', { class: 'kl-row' }), sl = el('div', { style: 'display:grid;gap:8px' });
    var goals = KTLAB.goals(['Get all three results in the shortest time', 'Let one fail, and still keep the other results', 'Let the winner of <code>Future.any</code> be an error']);
    J.forEach(function (j, i) {
      var lab = el('span'), r = el('input', { type: 'range', min: 1, max: 6, 'aria-label': j[0] + ' seconds' }); r.value = j[1];
      var b = KTLAB.btn('fails?', function () { bad = bad === i ? -1 : i; run(); });
      r.oninput = function () { j[1] = +r.value; run(); };
      j.lab = lab; j.b = b; sl.appendChild(el('div', { class: 'kl-card', style: 'display:flex;flex-wrap:wrap;gap:10px;align-items:center' }, [lab, r, b]));
    });
    function run() {
      seg.innerHTML = ''; H.forEach(function (h, i) { var b = KTLAB.btn(h, function () { how = i; run(); }); if (i === how) { b.style.background = '#146b66'; b.style.color = '#fff6e6'; } seg.appendChild(b); });
      J.forEach(function (j, i) { j.lab.innerHTML = '<b>' + j[0] + '</b> ' + j[1] + ' s'; j.b.textContent = bad === i ? 'fails' : 'works'; j.b.style.background = bad === i ? '#a83422' : ''; j.b.style.color = bad === i ? '#fff6e6' : ''; });
      pre.innerHTML = window.highlightCode(['final a = await trains();\nfinal b = await weather();\nfinal c = await news();', 'final all = await Future.wait(\n    [trains(), weather(), news()]);', 'final all = await\n    [trains(), weather(), news()].wait;', 'final first = await Future.any(\n    [trains(), weather(), news()]);'][how], 'dart');
      var rows = [], t = 0, done, res, isBad = false, n;
      J.forEach(function (j, i) { if (how === 0) { if (t < 0) { rows.push([0, 0, 1]); return; } rows.push([t, j[1]]); if (bad === i) { done = t + j[1]; t = -1; } else t += j[1]; } else rows.push([0, j[1]]); });
      if (how === 0) { if (bad < 0) done = t; isBad = bad >= 0; res = isBad ? 'Error from ' + J[bad][0] : 'three results'; n = isBad ? 'The first error stops the rest. What comes after it is not even started.' : 'Each one starts only when the one before is finished. The times add up.'; }
      if (how === 1) { done = bad >= 0 ? J[bad][1] : Math.max(J[0][1], J[1][1], J[2][1]); isBad = bad >= 0; res = isBad ? 'Error from ' + J[bad][0] : 'three results'; n = isBad ? 'The first error is reported at once. The others go on, but their results are lost.' : 'All start together. It takes as long as the slowest one.'; }
      if (how === 2) { done = Math.max(J[0][1], J[1][1], J[2][1]); isBad = bad >= 0; res = isBad ? 'ParallelWaitError, values: (' + J.map(function (j, i) { return i === bad ? 'null' : j[0]; }).join(', ') + ')' : 'three results'; n = isBad ? 'It waits for all of them. The exception carries everything that worked.' : 'All start together. It takes as long as the slowest one.'; }
      if (how === 3) { var w = 0; J.forEach(function (j, i) { if (j[1] < J[w][1]) w = i; }); done = J[w][1]; isBad = bad === w; res = isBad ? 'Error from ' + J[w][0] : J[w][0]; n = 'The first one counts, ' + (isBad ? 'even if it is an error.' : 'the others go on for nothing.'); }
      var max = Math.max(done, how ? Math.max(J[0][1], J[1][1], J[2][1]) : done);
      chart.innerHTML = ''; rows.forEach(function (r, i) {
        chart.appendChild(el('div', { style: 'display:grid;grid-template-columns:70px 1fr;gap:8px;align-items:center' }, [el('b', { text: J[i][0] }), el('div', { style: 'height:26px;border-radius:8px;background:#e6d5b4;position:relative' }, [el('div', { text: r[2] ? '' : r[1] + ' s', style: 'position:absolute;top:0;bottom:0;border-radius:8px;color:#fff6e6;font-weight:700;padding:1px 8px;box-sizing:border-box;overflow:hidden;left:' + r[0] / max * 100 + '%;width:' + r[1] / max * 100 + '%;background:' + (bad === i ? '#a83422' : J[i][2]) })])]));
      });
      out.classList.toggle('bad', isBad); out.textContent = 'after ' + done + ' s: ' + res; note.innerHTML = '<p>' + n + '</p>';
      if ((how === 1 || how === 2) && bad < 0) goals.done(0); if (how === 2 && bad >= 0) goals.done(1); if (how === 3 && isBad) goals.done(2);
    }
    box.appendChild(seg); box.appendChild(el('div', { class: 'kl-two' }, [el('div', { style: 'display:grid;gap:12px;align-content:start' }, [sl, pre]), el('div', { style: 'display:grid;gap:12px;align-content:start' }, [chart, out, note, goals])])); run();
  });

  /* 10.6 */
  KT3D.lab('two-queues-3d', {
    set: 'yard', view: { dist: 13.5, y: 1.35, z: 0.6, pitch: 0.32 },
    actors: {
      t1: ['track', { x: 1.0, z: -0.2 }], t2: ['track', { x: 3.0, z: -0.2 }], t3: ['track', { x: 5.0, z: -0.2 }], s: ['signal', { x: -0.4, z: -1.0, s: 0.9, tag: 'event loop', tone: 'dark', info: ['The dispatcher', 'Lets one piece of work onto the track, and waits until it is finished.'] }], g: ['t_light', { x: -0.4, y: 2.02, z: -0.9, s: 1, tint: 'moss', vis: 0 }],
      m1: ['track', { x: -4.6, z: 1.0 }], m2: ['track', { x: -2.6, z: 1.0 }], e1: ['track', { x: -4.6, z: 2.9 }], e2: ['track', { x: -2.6, z: 2.9 }],
      ms: ['signpost', { x: -5.0, z: 0.2, s: 0.9, tag: 'microtasks', tone: 'plum' }], es: ['signpost', { x: -5.0, z: 2.1, s: 0.9, tag: 'events', tone: 'mustard' }],
      main: ['t_loco', { x: 3.0, z: -0.2, s: 0.75, tint: 'teal', tag: 'main()', tone: 'teal' }], timer: ['flatcar', { x: -3.0, z: 2.9, s: 0.75, tint: 'mustard', vis: 0, tag: 'timer: D', tone: 'mustard' }], micro: ['flatcar', { x: -3.0, z: 1.0, s: 0.75, tint: 'plum', vis: 0, tag: 'then: C', tone: 'plum' }], micro2: ['flatcar', { x: -4.8, z: 1.0, s: 0.75, tint: 'plum', vis: 0, tag: 'more', tone: 'plum' }]
    },
    scenes: [
      { tab: 'Who goes first?', code: dt`
import 'dart:async';

void main() {
  Timer.run(() => print('D'));
  Future.value().then((_) => print('C'));
  print('A');
  print('B');
}`, start: ['One track, two sidings', '<code>main</code> has the track. Whoever wants to run later waits on one of the sidings.'], steps: [
        { t: 'A timer', p: 'Its function goes to the events. It does not run yet, not even with a waiting time of zero.', line: [4], do: { timer: { vis: 1, hop: 0.5 } } },
        { t: 'A then', p: 'The Future is complete already, so the function is lined up, among the microtasks.', line: [5], do: { micro: { vis: 1, hop: 0.5 } } },
        { t: 'main runs to its end', p: 'Nobody interrupts it.', line: [6, 7], out: 'A\nB', do: { main: { idle: 'nod' } } },
        { t: 'Microtasks first', p: 'The track is free. The dispatcher looks at the microtasks first, although the timer was there earlier.', line: [5], out: 'C', do: { main: { vis: 0 }, g: { vis: 1 }, micro: { x: 3.0, z: -0.2 } } },
        { t: 'Then one event', p: 'Only when the upper siding is empty.', line: [4], out: 'D', do: { micro: { vis: 0 }, timer: { x: 3.0, z: -0.2 } } }
      ] },
      { tab: 'A jam', code: dt`
void again() => scheduleMicrotask(again);

void main() {
  Timer.run(() => print('D'));
  again();
}`, loose: true, set: { micro: { vis: 1, tag: 'again' }, timer: { vis: 1 }, main: { vis: 0 } }, start: ['A microtask that orders a microtask', 'Below, the timer is waiting for its turn.'], steps: [
        { t: 'The first one runs', p: 'And while it does, it puts the next one on the siding.', line: [1], do: { micro: { x: 3.0, z: -0.2 }, micro2: { vis: 1, x: -3.0, tag: 'again' }, g: { vis: 1 } } },
        { t: 'And so on, for ever', p: 'The upper siding is never empty.', line: [1], do: { micro: { x: 4.6 }, micro2: { x: 2.4, z: -0.2 }, timer: { idle: 'shake' }, g: { tint: 'red' } }, pop: ['red', 'The event queue starves', 'The program is busy and yet frozen. No timer, no click, no answer gets through.', 0, 'The normal case'] }
      ] }
    ]
  });

  KTINFO.sheet('completer-zone', {
    title: 'By hand, and as a safety net', c: 'persimmon', sub: 'Two tools that you will rarely write, but will meet again and again.',
    blocks: [
      { code: 'Future<int> modern(String city) {\n  final c = Completer<int>();\n  oldApi(city, c.complete);\n  return c.future;\n}', title: 'A Completer builds a bridge', c: 'persimmon', marks: [[2, 'The counter that hands out the receipt.'], [3, 'The old function calls `complete` when it is finished.'], [4, 'The caller only gets the receipt, not the counter.']] },
      { cols: [
        { strip: [['One path forgets to complete', 'somebody waits for ever'], ['`complete` twice', '`StateError`, so ask `isCompleted`'], ['Around an `async` function', 'you do not need it there']], title: 'What goes wrong with it', bad: true },
        { path: [['Callback instead of a Future?', '`Completer`', '', 'persimmon'], ['Many wait for one signal?', '`Completer<void>`', '', 'mustard'], ['Everything else?', '`async` and `await`', '', 'teal']], title: 'Do I need one?' }
      ] },
      { title: 'A zone surrounds code, and everything it starts for later', cards: [
        { op: 'errors', c: 'plum', title: 'The last net', code: 'runZonedGuarded(app,\n    (e, s) => report(e));', text: 'Catches what nobody else has caught, also much later.' },
        { op: 'values', c: 'lake', title: 'A rucksack', code: 'runZoned(work,\n    zoneValues: {#user: \'Ada\'});', text: '`Zone.current[#user]` finds it, without a parameter.' },
        { op: 'rules', c: 'moss', title: 'Other house rules', code: 'zoneSpecification:\n    ZoneSpecification(print: …)', text: 'Changes `print` and timers. Test libraries live on it.' }
      ] },
      { flow: [['`try` with `await`', 'where you know an answer'], ['the caller', 'where somebody can decide'], ['the zone around `main`', 'only a report, then the end']], title: 'Where should an error be caught?', c: 'plum' },
      { note: 'A zone is a safety net. It does not replace a single try.' }
    ]
  });
})();
