/* Chapter 11: Streams */
(function () {
  'use strict';
  /* 11.1 */
  KT3D.lab('arrivals-3d', {
    set: 'station', view: { dist: 12.3, y: 1.3, z: 0.5, pitch: 0.27 },
    actors: {
      t1: ['track', { x: -5.0, z: 2.6 }], t2: ['track', { x: -3.0, z: 2.6 }], t3: ['track', { x: -1.0, z: 2.6 }], t4: ['track', { x: 1.0, z: 2.6 }], t5: ['track', { x: 3.0, z: 2.6 }], t6: ['track', { x: 5.0, z: 2.6 }],
      a: ['t_loco', { x: -4.6, z: 2.6, s: 0.75, tint: 'teal', vis: 0, tag: 'Comet', tone: 'teal' }], b: ['t_loco', { x: -4.6, z: 2.6, s: 0.75, tint: 'plum', vis: 0, tag: 'Owl', tone: 'plum' }], c: ['t_loco', { x: -4.6, z: 2.6, s: 0.75, tint: 'mustard', vis: 0, tag: 'Swift', tone: 'mustard' }],
      bot: ['bot', { x: 0, z: 0.8, s: 0.9, tag: 'await for', tone: 'dark', info: ['The listener', 'Waits on the platform and takes what comes, one after the other.'] }], board: ['dep_board', { x: 3.6, z: -0.2, s: 0.9, tag: 'arrived: 0', tone: 'mustard' }], ann: ['ann', { x: 2.0, z: 1.2, s: 0.9, vis: 0, tag: 'second listener', tone: 'red' }]
    },
    scenes: [
      { tab: 'One after the other', code: dt`
Stream<String> arrivals() async* {
  for (final train in ['Comet', 'Owl', 'Swift']) {
    await Future.delayed(Duration(seconds: 1));
    yield train;
  }
}

void main() async {
  await for (final train in arrivals()) {
    print(train);
  }
  print('no more trains');
}`, start: ['An empty platform', 'The listener is here. Not a single train is, and nobody knows yet how many will come.'], steps: [
        { t: 'The first one', p: 'A second later the first value arrives, and the body of the loop runs.', line: [4, 10], out: 'Comet', do: { a: { vis: 1, x: 0 }, bot: { arm: [0, 1.6] }, board: { tag: 'arrived: 1' } } },
        { t: 'It moves on', p: 'The value has been used. The listener waits again, and other code may run meanwhile.', line: [3, 9], do: { a: { x: 4.6, vis: 0 }, bot: { arm: [0, 0] } } },
        { t: 'The next one', p: 'Same loop, next value.', line: [4, 10], out: 'Owl', do: { b: { vis: 1, x: 0 }, bot: { arm: [0, 1.6] }, board: { tag: 'arrived: 2' } } },
        { t: 'And the last one', p: 'The listener does not know that it is the last.', line: [4, 10], out: 'Swift', do: { b: { x: 4.6, vis: 0 }, c: { vis: 1, x: 0 }, board: { tag: 'arrived: 3' } } },
        { t: 'The stream closes', p: 'Only the end of the stream ends the loop.', line: [6, 12], out: 'no more trains', do: { c: { x: 4.6, vis: 0 }, bot: { arm: [0, 0], eye: 'green' }, board: { tag: 'closed' } } }
      ] },
      { tab: 'Two listeners', code: dt`
void main() {
  final s = arrivals();
  s.listen((t) => print('board: $t'));
  s.listen((t) => print('phone: $t'));
}`, start: ['The same stream again', 'One listener is already waiting. Now a second one would like to hear it too.'], steps: [
        { t: 'The first listens', p: 'That starts the stream.', line: [3], do: { a: { vis: 1, x: -2.0 }, bot: { arm: [0, 1.4] } } },
        { t: 'The second one', p: 'An ordinary stream is made for exactly one listener.', line: [4], do: { ann: { vis: 1, idle: 'shake' }, bot: { eye: 'red', arm: [2.4, 2.4] } }, pop: ['red', 'Bad state: Stream has already been listened to.', 'Call arrivals() again for a new stream, or use a broadcast stream for real news.', 0, 'One listener'] }
      ] }
    ]
  });

  KTLAB.trace('async-star-stepper', { code: dt`
Stream<int> sensor() async* {
  try {
    for (var i = 1; ; i++) {
      await Future.delayed(Duration(seconds: 1));
      yield i;
    }
  } finally {
    print('sensor off');
  }
}

void main() async {
  await for (final v in sensor()) {
    print('read $v');
    if (v == 2) break;
  }
  print('end');
}`, steps: [
    { line: 12, vars: { sensor: 'not started', clock: '0 s' }, note: 'Calling <code>sensor()</code> creates the stream. The loop listens, and that starts it.' },
    { line: 4, vars: { sensor: 'waiting', i: 1, clock: '0 s' }, note: 'The generator waits for a second. <code>main</code> waits for the generator.' },
    { line: 5, vars: { sensor: 'paused at yield', i: 1, clock: '1 s' }, note: 'It hands out the 1 and stays here until the reader is done with it.' },
    { line: 13, vars: { sensor: 'paused at yield', v: 1, clock: '1 s' }, out: 'read 1', note: 'The body of the loop runs.' },
    { line: 4, vars: { sensor: 'waiting', i: 2, clock: '1 s' }, note: 'The reader wants more. The generator goes on, with its next round.' },
    { line: 5, vars: { sensor: 'paused at yield', i: 2, clock: '2 s' }, note: 'The second value.' },
    { line: 13, vars: { sensor: 'paused at yield', v: 2, clock: '2 s' }, out: 'read 2', note: '' },
    { line: 14, vars: { sensor: 'cancelled', v: 2, clock: '2 s' }, note: '<code>break</code> leaves the loop, and with it the subscription is cancelled.' },
    { line: 8, vars: { sensor: 'cleaning up', clock: '2 s' }, out: 'sensor off', note: 'The generator ends at its <code>yield</code>. The <code>finally</code> still runs.' },
    { line: 16, vars: { sensor: 'finished', clock: '2 s' }, out: 'end', note: 'Only when everything is cleaned up does <code>main</code> go on.' }
  ] });

  /* 11.3 */
  KTLAB.custom('marble-board', function (box) {
    var SRC = [[0, 3], [2, 3], [5, 8], [7, 5], [9, 8], [11, 8], [14, 2]], C = ['#146b66', '#c8553a', '#8f6207', '#5c3559', '#2f6791', '#4d6b2b', '#a34a61', '#b04a1c', '#5a3b25'];
    var OPS = {
      'where((n) => n > 2)': function (s) { return s.filter(function (e) { return e[1] > 2; }); },
      'map((n) => n * 10)': function (s) { return s.map(function (e) { return [e[0], e[1] * 10, e[2]]; }); },
      'distinct()': function (s) { return s.filter(function (e, i) { return !i || s[i - 1][1] !== e[1]; }); },
      'take(3)': function (s) { return s.slice(0, 3); }, 'skip(2)': function (s) { return s.slice(2); },
      'asyncMap(slow)': function (s) { var free = 0; return s.map(function (e) { free = Math.max(free, e[0]) + 3; return [free, e[1]]; }); },
      'expand((n) => [n, n])': function (s) { var r = []; s.forEach(function (e) { r.push(e, [e[0], e[1], 1]); }); return r; }
    }, NOTE = { 'where((n) => n > 2)': 'Lets through or not. Times stay the same.', 'map((n) => n * 10)': 'Another value at the same time.', 'distinct()': 'Compares only with the value directly before.', 'take(3)': 'After the third value the stream is over.', 'skip(2)': 'The first two are thrown away.', 'asyncMap(slow)': 'Each value takes 3 seconds, one after the other. The line gets longer.', 'expand((n) => [n, n])': 'Several values from one, right after each other.' };
    var chain = ['where((n) => n > 2)', 'distinct()'], rows = el('div', { style: 'display:grid;gap:10px' }), add = el('div', { class: 'kl-row' }), pre = el('pre', { class: 'kl-code' });
    var goals = KTLAB.goals(['Only the values 3, 8, 5, 8, 2 come out', 'Exactly one value comes out: 80', 'Find two steps whose order changes the result']), seen = {};
    function row(name, s, note, i) {
      var end = Math.max(14, s.length ? s[s.length - 1][0] : 0), two = s.some(function (e) { return e[2]; }), line = el('div', { style: 'position:relative;height:' + (two ? 72 : 40) + 'px;border-radius:20px;background:#e6d5b4;min-width:0' });
      s.forEach(function (e) { line.appendChild(el('span', { text: String(e[1]), style: 'position:absolute;top:' + (e[2] ? 38 : 6) + 'px;left:calc(6px + (100% - 40px) * ' + e[0] / end + ');width:28px;height:28px;border-radius:50%;display:grid;place-items:center;font-weight:800;font-size:13px;color:#fff6e6;background:' + C[(e[1] > 9 ? e[1] / 10 : e[1]) % 9] })); });
      var head = el('div', { style: 'display:flex;flex-wrap:wrap;gap:8px;align-items:center' }, [el('code', { text: name, style: 'font-weight:700' }), el('span', { text: note, style: 'flex:1 1 160px;font-size:14px' })]);
      if (i !== undefined) { if (i) head.appendChild(KTLAB.btn('↑', function () { var x = chain[i]; chain[i] = chain[i - 1]; chain[i - 1] = x; run(); })); head.appendChild(KTLAB.btn('✕', function () { chain.splice(i, 1); run(); })); }
      rows.appendChild(el('div', { class: 'kl-card', style: 'display:grid;gap:8px' }, [head, line]));
    }
    function run() {
      rows.innerHTML = ''; var s = SRC; row('source', s, 'seven values in 14 seconds');
      chain.forEach(function (o, i) { s = OPS[o](s); row('.' + o, s, NOTE[o], i); });
      var vals = s.map(function (e) { return e[1]; }).join();
      pre.innerHTML = window.highlightCode('source' + chain.map(function (o) { return '\n    .' + o; }).join('') + '\n    .listen(print);   // ' + (vals.replace(/,/g, ', ') || 'nothing'), 'dart');
      if (vals === '3,8,5,8,2') goals.done(0); if (vals === '80') goals.done(1);
      var key = chain.slice().sort().join('|'); if (seen[key] && seen[key] !== vals) goals.done(2); seen[key] = vals;
      [].forEach.call(add.children, function (b, i) { b.disabled = chain.length >= 4 || chain.indexOf(Object.keys(OPS)[i]) >= 0 || (/^(asyncMap|expand)/.test(Object.keys(OPS)[i]) && chain.some(function (c) { return /^(asyncMap|expand)/.test(c); })); });
    }
    Object.keys(OPS).forEach(function (o) { var b = KTLAB.btn('+ ' + o, function () { chain.push(o); run(); }); b.style.fontFamily = "'JetBrains Mono',monospace"; b.style.fontSize = '13px'; add.appendChild(b); });
    box.appendChild(add); box.appendChild(rows); box.appendChild(el('div', { class: 'kl-two' }, [pre, goals])); run();
  });

  /* 11.4 */
  KT3D.lab('signal-box-3d', {
    set: 'yard', view: { dist: 13, y: 1.45, z: 0.6, pitch: 0.28 },
    actors: {
      cabin: ['cabin', { x: -3.6, z: -0.4, s: 1.0, tag: 'StreamController', tone: 'plum', info: ['The signal box', 'Inside are the levers. Only those who hold the controller can pull them.'] }], lever: ['lever', { x: -2.0, z: 1.2, s: 1.1, tag: 'add()', tone: 'plum' }], arm: ['t_lever', { x: -2.0, z: 1.2, s: 1.1 }],
      sig: ['signal', { x: 1.6, z: -0.6, s: 1.1, tag: 'controller.stream', tone: 'teal', info: ['The end that everybody may see', 'Watch, but not touch.'] }], red: ['t_light', { x: 1.6, y: 2.62, z: -0.45, s: 1.1, tint: 'red', vis: 0 }], green: ['t_light', { x: 1.6, y: 2.22, z: -0.45, s: 1.1, tint: 'moss', vis: 0 }],
      ben: ['ben', { x: 3.8, z: 1.0, s: 0.95, ry: -0.6, tag: 'listener', tone: 'teal' }], bot: ['bot', { x: -3.4, z: 1.7, s: 0.85, ry: 0.5 }], p1: ['paper', { x: -0.2, y: 0.4, z: 0.6, s: 0.9, vis: 0 }], p2: ['paper', { x: 0.4, y: 0.4, z: 0.7, s: 0.9, vis: 0 }]
    },
    scenes: [
      { tab: 'Two ends', code: dt`
import 'dart:async';

void main() async {
  final box = StreamController<String>();
  box.stream.listen((s) => print(s), onDone: () => print('closed'));
  box.add('red');
  box.add('green');
  await box.close();
}`, start: ['A lever on one side, a signal on the other', 'Between them runs a wire. What you put in here comes out there.'], steps: [
        { t: 'Somebody watches', p: 'The listener sees only the signal, not the lever.', line: [5], do: { ben: { idle: 'nod' } } },
        { t: 'add', p: 'One pull, one message.', line: [6], out: 'red', do: { ben: { idle: '' }, bot: { arm: [0, 1.6] }, arm: { rx: 0.5 }, red: { vis: 1 } } },
        { t: 'And another', p: 'As often as you like, whenever you like.', line: [7], out: 'green', do: { arm: { rx: -0.3 }, red: { vis: 0 }, green: { vis: 1 } } },
        { t: 'close', p: 'Now the listener knows that nothing more will come.', line: [8], out: 'closed', do: { green: { vis: 0 }, cabin: { tag: 'closed', tone: 'grey' }, sig: { tag: 'done', tone: 'grey' }, bot: { arm: [0, 0] }, ben: { arm: [2.0, 2.0] } } }
      ] },
      { tab: 'Too early', code: dt`
import 'dart:async';

void main() async {
  final box = StreamController<String>();
  box.add('red');
  box.add('green');
  print('nobody yet');
  box.stream.listen(print);
}`, set: { ben: { vis: 0 } }, start: ['Nobody is watching', 'The lever is pulled all the same.'], steps: [
        { t: 'It is written down', p: 'An ordinary controller keeps everything until somebody comes.', line: [5, 6, 7], out: 'nobody yet', do: { bot: { arm: [0, 1.6] }, p1: { vis: 1, tag: 'red', tone: 'red' }, p2: { vis: 1, x: 0.7, tag: 'green', tone: 'moss' } } },
        { t: 'The listener comes', p: 'And gets it all, in the right order. A broadcast controller would have forgotten it.', line: [8], out: 'red\ngreen', do: { ben: { vis: 1 }, p1: { x: 3.0, y: 1.0, z: 1.6, hop: 0.6 }, p2: { x: 3.8, y: 1.2, z: 1.8, hop: 0.6 }, green: { vis: 1 } } }
      ] },
      { tab: 'After close', code: dt`
import 'dart:async';

void main() async {
  final box = StreamController<String>();
  box.stream.listen(print);
  box.add('red');
  await box.close();
  box.add('green');
}`, loose: true, start: ['A signal box at the end of the day', 'One message, then the light goes out.'], steps: [
        { t: 'Red, and closed', p: 'The listener has gone home.', line: [6, 7], out: 'red', do: { red: { vis: 0 }, cabin: { tag: 'closed', tone: 'grey' }, sig: { tag: 'done', tone: 'grey' }, ben: { vis: 0 } } },
        { t: 'Somebody pulls the lever', p: 'There is no wire any more.', line: [8], do: { bot: { arm: [0, 2.2], eye: 'red' }, arm: { rx: 0.6 }, lever: { idle: 'shake' } }, pop: ['red', 'Bad state: Cannot add event after closing', 'Check isClosed first, and cancel timers and callbacks before you close.', 0, 'Open it again'] }
      ] }
    ]
  });

  KTINFO.sheet('letter-radio', {
    title: 'A letter or the radio', c: 'mustard', sub: 'Two kinds of stream, and what happens if somebody comes too late.',
    blocks: [
      { pair: [{ title: 'Single: the letter', text: 'For one recipient. Nothing is lost.', rows: [['StreamController<int>()', 'keeps values until somebody listens'], ['s.listen(a); s.listen(b);', 'the second one throws `StateError`', true]] }, { title: 'Broadcast: the radio', text: 'For all who are tuned in right now.', rows: [['StreamController<int>.broadcast()', 'values without a listener are gone'], ['s.listen(a); s.listen(b);', 'both hear everything from now on']] }] },
      { table: [['How many listeners', 'one', 'any number'], ['Too early for a listener', 'is kept', 'is lost'], ['Pause', 'the source waits', 'values pile up at this listener'], ['Starts', 'when somebody listens', 'does not care'], ['Comes from', '`async*`, files, answers', '`.broadcast()`, `asBroadcastStream()`']], head: ['', 'Single', 'Broadcast'], title: 'Side by side', c: 'mustard' },
      { cols: [
        { path: [['Do all pieces belong together?', 'single', 'a file, a download', 'teal'], ['Is it news for several?', 'broadcast', 'clicks, status, messages', 'mustard'], ['Must latecomers know the state?', 'broadcast, plus the last value', 'keep it in a field', 'plum'], ['Two readers, one source?', 'call the function twice', 'a new stream for each', 'moss']], title: 'Which kind?' },
        { flow: [['Adds 1', 'board hears 1'], ['The phone tunes in', 'and hears nothing of 1'], ['Adds 2', 'board and phone hear 2']], title: 'Tuned in too late', c: 'persimmon' }
      ] },
      { note: '"Already listened to" usually means: make a new stream. It rarely means: make it broadcast.' }
    ]
  });

  /* 11.6 */
  KTLAB.custom('search-box', function (box) {
    var wait = 400, clock = 0, last = 0, sent = 0, keys = 0, timer, answers = [], inp = el('input', { type: 'text', placeholder: 'Type a city, e.g. Oslo', 'aria-label': 'Search', style: 'width:100%;box-sizing:border-box;padding:12px 14px;border-radius:12px;border:2px solid #8f6207;background:#fbf1dc;font:600 17px Inter,sans-serif;color:#33281f' });
    var CITY = ['Oslo', 'Oppdal', 'Otta', 'Voss', 'Vinstra', 'Bergen', 'Bodø', 'Bryne', 'Myrdal', 'Moss', 'Trondheim'], stat = el('div'), log = el('pre', { class: 'kl-out', style: 'min-height:120px' }), found = el('div', { class: 'kl-row' }), bar = el('div', { style: 'height:12px;border-radius:6px;background:#146b66;width:0' }), lab = el('b'), pre = el('pre', { class: 'kl-code' });
    var r = el('input', { type: 'range', min: 0, max: 1500, step: 100, value: wait, 'aria-label': 'waiting time' }), goals = KTLAB.goals(['Type a word of four letters and send only one request', 'Set the time to 0 and count the requests', 'Find out when a long wait becomes annoying: 1200 ms or more']), burst = 0;
    function show() { lab.textContent = 'debounce: ' + wait + ' ms'; stat.innerHTML = ''; stat.appendChild(KTLAB.vars({ 'keys pressed': String(keys), 'requests sent': String(sent) })); log.textContent = answers.slice(-6).join('\n') || 'no requests yet'; pre.innerHTML = window.highlightCode("typing.stream\n    .debounce(Duration(milliseconds: " + wait + "))\n    .distinct()\n    .asyncMap(search)\n    .listen(show);", 'dart'); }
    function send(q) { if (q === last) return; last = q; sent++; answers.push('search("' + q + '")'); found.innerHTML = ''; CITY.filter(function (c) { return q && c.toLowerCase().indexOf(q.toLowerCase()) === 0; }).forEach(function (c) { found.appendChild(el('span', { class: 'kl-card', style: 'padding:6px 12px', text: c })); }); if (q.length >= 4 && burst >= 4 && wait) goals.done(0); if (!wait && sent >= 2) goals.done(1); if (wait >= 1200) goals.done(2); burst = 0; show(); }
    r.oninput = function () { wait = +r.value; show(); };
    inp.oninput = function () { keys++; burst++; clearTimeout(timer); var q = inp.value.trim(); bar.style.transition = 'none'; bar.style.width = '100%'; void bar.offsetWidth; bar.style.transition = 'width ' + wait + 'ms linear'; bar.style.width = '0'; if (!wait) send(q); else timer = setTimeout(function () { send(q); }, wait); show(); };
    box.appendChild(el('div', { class: 'kl-two' }, [el('div', { style: 'display:grid;gap:12px;align-content:start' }, [inp, el('div', { style: 'border-radius:6px;background:#e6d5b4' }, [bar]), found, el('div', { class: 'kl-card', style: 'display:grid;gap:6px' }, [lab, r]), pre]), el('div', { style: 'display:grid;gap:12px;align-content:start' }, [stat, log, el('div', { class: 'kl-card', html: '<p>Each key starts the green bar again. Only when it has run out completely does the request leave.</p>' }), goals])])); show();
  });
})();
