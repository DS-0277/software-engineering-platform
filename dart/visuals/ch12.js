/* Chapter 12: Isolates */
(function () {
  'use strict';
  /* 12.1 */
  KT3D.lab('two-stations-3d', {
    set: 'yard', view: { dist: 13.5, y: 1.35, z: 0.6, pitch: 0.29 },
    actors: {
      t1: ['track', { x: -4.6, z: 0.6 }], t2: ['track', { x: -2.6, z: 0.6 }], u1: ['track', { x: 2.6, z: 0.6 }], u2: ['track', { x: 4.6, z: 0.6 }],
      h1: ['house', { x: -4.4, z: -0.9, s: 0.85, tag: 'main isolate', tone: 'teal', info: ['The main isolate', 'Its own memory, its own event loop, its own track.'] }], r1: ['t_roof', { x: -4.4, y: 1.02, z: -0.9, s: 0.85, tint: 'teal' }],
      h2: ['house', { x: 4.2, z: -0.9, s: 0.85, vis: 0, tag: 'second isolate', tone: 'plum', info: ['A second isolate', 'Runs at the same time, on another core.'] }], r2: ['t_roof', { x: 4.2, y: 1.02, z: -0.9, s: 0.85, tint: 'plum', vis: 0 }],
      job: ['t_tank', { x: -3.8, z: 0.6, s: 0.8, tint: 'persimmon', tag: 'heavy()', tone: 'persimmon' }], tick: ['clock', { x: -1.2, y: 0.9, z: 0.4, s: 0.9, tag: 'waits', tone: 'grey' }], pole: ['signpost', { x: -1.2, z: 0.3, s: 0.6 }],
      box: ['t_parcel', { x: 0, y: 0.3, z: 0.8, s: 0.6, tint: 'mustard', vis: 0, tag: 'result', tone: 'mustard' }], j1: ['mug', { x: -3.2, z: 2.6, s: 1.3, tint: 'teal', vis: 0, tag: 'counter 0', tone: 'teal' }], j2: ['mug', { x: 3.4, z: 2.6, s: 1.3, tint: 'plum', vis: 0, tag: 'counter 0', tone: 'plum' }],
      bot: ['bot', { x: -5.2, z: 2.0, s: 0.8, ry: 0.4 }], b2: ['bot', { x: 5.2, z: 2.0, s: 0.8, ry: -0.4, vis: 0 }]
    },
    scenes: [
      { tab: 'One station', code: dt`
void main() async {
  Timer.run(() => print('tick'));
  final sum = heavy(3000000);
  print(sum);
}`, loose: true, start: ['One station, one track', 'A heavy train stands on the only track. A clock would like to tick.'], steps: [
        { t: 'The track is occupied', p: 'The calculation does not wait for anything. It works, and so nobody else gets through.', line: [3], do: { job: { idle: 'shake' }, tick: { idle: 'shake', tag: 'late!', tone: 'red' }, bot: { eye: 'red', arm: [2.2, 2.2] } }, pop: ['red', 'The app is frozen', 'await does not help here. The work itself has to go somewhere else.', 1, 'Build a second station'] }
      ] },
      { tab: 'Two stations', code: dt`
void main() async {
  Timer.run(() => print('tick'));
  final sum = Isolate.run(() => heavy(3000000));
  print(await sum);
}`, loose: true, start: ['The same work', 'This time the heavy train gets a station of its own.'], steps: [
        { t: 'A second isolate', p: 'With its own memory and its own track.', line: [3], do: { h2: { vis: 1 }, r2: { vis: 1 }, b2: { vis: 1 } } },
        { t: 'The job goes over', p: 'The function and its data are copied. Then it works there, really at the same time.', line: [3], do: { job: { x: 3.6, hop: 0.8, idle: 'shake' } } },
        { t: 'Here the track is free', p: 'The clock ticks on time, buttons react.', line: [2], out: 'tick', do: { tick: { idle: 'nod', tag: 'tick', tone: 'moss' }, bot: { eye: 'green' } } },
        { t: 'A parcel comes back', p: 'The result is a message. Afterwards, <code>Isolate.run</code> takes the second station down again.', line: [4], out: '8999994', do: { box: { vis: 1, x: -2.6, z: 1.4, hop: 1 }, job: { idle: '', vis: 0 }, h2: { vis: 0 }, r2: { vis: 0 }, b2: { vis: 0 } } }
      ] },
      { tab: 'Nothing shared', code: dt`
var counter = 0;

void main() async {
  await Isolate.run(() => counter = 100);
  print(counter);
}`, loose: true, set: { job: { vis: 0 }, tick: { vis: 0 }, pole: { vis: 0 }, h2: { vis: 1 }, r2: { vis: 1 }, b2: { vis: 1 }, j1: { vis: 1 }, j2: { vis: 1 } }, start: ['Two counters', 'The variable is written down only once in the program. And yet there are two of them.'], steps: [
        { t: 'Over there: 100', p: 'The second isolate changes its own counter.', line: [4], do: { j2: { tag: 'counter 100', hop: 0.6 }, b2: { arm: [0, 1.4] } } },
        { t: 'Here: still 0', p: 'Nobody can reach across. So there is no quarrel about it, and no lock. If you want the 100, let the function return it.', line: [5], out: '0', do: { j1: { idle: 'nod' }, bot: { arm: [0, 1.4] } } }
      ] }
    ]
  });

  /* 12.2 */
  KTLAB.custom('keep-ticking', function (box) {
    var how = 0, size = 60, H = ['directly', 'async, but no pause', 'in pieces', 'Isolate.run'], running = false, t = 0, prog = 0, late = 0, maxGap = 0, last = 0, raf;
    var pre = el('pre', { class: 'kl-code' }), seg = el('div', { class: 'kl-row' }), hand = el('div', { style: 'position:absolute;left:50%;top:50%;width:6px;height:46px;margin:-46px 0 0 -3px;border-radius:3px;background:#a83422;transform-origin:50% 100%' }), face = el('div', { style: 'position:relative;width:130px;height:130px;border-radius:50%;background:#fbf1dc;border:8px solid #5a3b25;justify-self:center' }, [hand]);
    var main = el('div', { style: 'height:100%;width:0;background:#146b66' }), other = el('div', { style: 'height:100%;width:0;background:#5c3559' }), info = el('div'), note = el('div', { class: 'kl-card' }), goals = KTLAB.goals(['See how <code>async</code> alone changes nothing', 'Keep the clock moving without an isolate', 'Finish in the shortest time without a freeze']);
    var C = ['final sum = heavy(n);', 'Future<int> work() async => heavy(n);\nfinal sum = await work();', 'for (var i = 0; i < n; i += 1000) {\n  sum += part(i, i + 1000);\n  await Future.delayed(Duration.zero);\n}', 'final sum = await Isolate.run(\n    () => heavy(n));'];
    var N = ['The calculation has the only track. The hand stands still until it is finished.', 'The function is called <code>async</code>, but there is nothing to wait for inside. So it runs through in one go, exactly as before.', 'After each piece, others may go. The clock runs, but the whole thing takes a little longer.', 'The work runs on another track. Both go on at the same time, plus a moment for starting and copying.'];
    function bar(l, b) { return el('div', { style: 'display:grid;gap:4px' }, [el('b', { text: l }), el('div', { style: 'height:20px;border-radius:10px;background:#e6d5b4;overflow:hidden' }, [b])]); }
    function draw() { hand.style.transform = 'rotate(' + t * 6 + 'deg)'; main.style.width = how < 3 ? prog + '%' : '0'; other.style.width = how === 3 ? prog + '%' : '0'; info.innerHTML = ''; info.appendChild(KTLAB.vars({ 'progress': Math.round(prog) + ' %', 'longest freeze': maxGap + ' ticks' })); }
    function pick() { seg.innerHTML = ''; H.forEach(function (h, i) { var b = KTLAB.btn(h, function () { if (running) return; how = i; reset(); }); if (i === how) { b.style.background = '#146b66'; b.style.color = '#fff6e6'; } seg.appendChild(b); }); pre.innerHTML = window.highlightCode(C[how], 'dart'); note.innerHTML = '<p>' + N[how] + '</p>'; }
    function reset() { prog = 0; maxGap = 0; pick(); draw(); }
    var go = KTLAB.btn('Start the calculation', function () {
      if (running) return; running = true; prog = 0; maxGap = 0; last = 0; var step = 0, id = setInterval(function () {
        if (!box.isConnected) { clearInterval(id); return; }
        step++; var freeze = how < 2;
        if (step <= 4) { t++; }
        else if (prog < 100) { prog += how === 2 ? 1.4 : how === 3 ? 1.9 : 2; if (freeze) maxGap++; else t++; if (prog > 100) prog = 100; }
        else { t++; if (step > 90) { clearInterval(id); running = false; if (how === 1) goals.done(0); if (how === 2) goals.done(1); if (how === 3) goals.done(2); } }
        draw();
      }, 60);
    }, 'run');
    box.appendChild(seg); box.appendChild(el('div', { class: 'kl-two' }, [el('div', { style: 'display:grid;gap:12px;align-content:start' }, [pre, go, note, goals]), el('div', { style: 'display:grid;gap:14px;align-content:start' }, [face, bar('main isolate', main), bar('second isolate', other), info])])); reset();
  });

  /* 12.3 */
  KT3D.lab('tube-post-3d', {
    set: 'hall', view: { dist: 12, y: 1.4, z: 0.5, pitch: 0.27 },
    actors: {
      tube: ['tube_post', { x: 0, z: -0.3, s: 1.1, tag: 'messages', tone: 'mustard' }], b1: ['basket', { x: -3.2, z: 0.9, s: 1.1, tag: 'post: ReceivePort', tone: 'teal', info: ['A ReceivePort', 'The basket in which your messages land. It is a stream.'] }], b2: ['basket', { x: 3.2, z: 0.9, s: 1.1, vis: 0, tag: 'jobs: ReceivePort', tone: 'plum' }],
      bot: ['bot', { x: -4.4, z: -0.2, s: 0.9, ry: 0.4, tag: 'main', tone: 'dark' }], w: ['bot', { x: 4.4, z: -0.2, s: 0.9, ry: -0.4, vis: 0, tag: 'worker', tone: 'plum' }],
      k1: ['key', { x: -3.4, y: 1.2, z: 0.4, s: 0.9, vis: 0, tag: 'post.sendPort', tone: 'teal' }], k2: ['key', { x: 3.6, y: 1.2, z: 0.4, s: 0.9, vis: 0, tag: 'jobs.sendPort', tone: 'plum' }], m: ['t_capsule', { x: -3.0, y: 1.2, z: 0.6, s: 1.1, tint: 'persimmon', vis: 0 }]
    },
    scenes: [
      { tab: 'In both directions', code: dt`
void worker(SendPort home) {
  final jobs = ReceivePort();
  home.send(jobs.sendPort);
  jobs.listen((n) => home.send(n * n));
}

void main() async {
  final post = ReceivePort();
  await Isolate.spawn(worker, post.sendPort);
  final toWorker = await post.first as SendPort;
  toWorker.send(7);
}`, loose: true, start: ['A basket for the post', '<code>main</code> puts it up. So far nobody can throw anything in.'], steps: [
        { t: 'Start a worker, with a key', p: 'The <code>sendPort</code> is the opening of your basket. The worker gets it along the way.', line: [9], do: { w: { vis: 1 }, k1: { vis: 1, x: 3.8, y: 1.4, z: 0.2, hop: 1 } } },
        { t: 'The worker puts up a basket too', p: 'Until now it can only send, not receive.', line: [2], do: { b2: { vis: 1, hop: 0.4 } } },
        { t: 'And sends its opening home', p: 'This is always the first message.', line: [3, 10], do: { k2: { vis: 1, x: -3.8, y: 1.4, z: 0.2, hop: 1.2 } } },
        { t: 'A job goes over', p: 'Through the opening of the worker, into its basket.', line: [11], do: { m: { vis: 1, x: 3.2, y: 0.9, z: 0.9, hop: 1.4, tag: '7', tone: 'persimmon' }, bot: { arm: [0, 1.5] } } },
        { t: 'And the answer comes back', p: 'The number was copied. Nobody has reached into the memory of the other.', line: [4], do: { m: { x: -3.2, tag: '49', hop: 1.4 }, w: { arm: [1.5, 0] }, bot: { arm: [0, 0], eye: 'green' } } }
      ] },
      { tab: 'Forgot to close', code: dt`
void main() async {
  final post = ReceivePort();
  await Isolate.spawn(worker, post.sendPort);
  print(await post.first);
  print('done');
}

void worker(SendPort home) {
  final jobs = ReceivePort();
  home.send('hello');
}`, loose: true, set: { w: { vis: 1 }, b2: { vis: 1 } }, start: ['Everything seems to be over', '<code>main</code> has its answer and prints "done".'], steps: [
        { t: 'The program does not end', p: 'The worker still has an open basket. Perhaps something will come.', line: [5, 9], do: { b2: { idle: 'shake' }, w: { arm: [1.6, 1.6], eye: 'red' } }, pop: ['red', 'The program hangs', 'An open ReceivePort keeps its isolate alive. Close it with jobs.close() as soon as nothing more will come.', 0, 'Once more, from the top'] }
      ] }
    ]
  });

  KTINFO.sheet('isolate-path', {
    title: 'Which tool for slow work?', c: 'lake', sub: 'First find out whether your program is waiting or calculating.',
    blocks: [
      { path: [['Is the method itself bad?', 'improve it', 'a `Set` instead of a `List` often helps the most', 'moss'], ['Does it only wait?', '`await`', 'network, files, timers', 'teal'], ['Can it be cut into pieces?', 'pieces, with pauses', 'also works on the web', 'mustard'], ['One heavy job?', '`Isolate.run`', 'one result, then it is over', 'plum'], ['Many heavy jobs in a row?', 'a worker with ports', 'saves the start each time', 'persimmon']], title: 'From top to bottom', c: 'lake' },
      { table: [['Free track for others', '✕', '✓', '✓', '✓'], ['Uses a second core', '✕', '✕', '✓', '✓'], ['Copying of data', 'none', 'none', 'the data, once', 'per message'], ['Effort for you', 'none', 'small', 'small', 'large'], ['Works on the web', '✓', '✓', '✕', '✕']], head: ['', 'directly', 'in pieces', '`Isolate.run`', 'worker'], title: 'What you get and what it costs', c: 'lake' },
      { cols: [
        { list: [['numbers, texts, lists, maps', 'yes, copied'], ['your own objects', 'copied, with everything they refer to'], ['`SendPort`', 'yes'], ['`ReceivePort`, sockets', 'cannot be sent']], title: 'What may travel?', c: 'plum' },
        { strip: [['`this` in the closure', 'the whole object travels along'], ['Global variables', 'exist once per isolate'], ['An open port', 'the program does not end'], ['A hundred isolates', 'more than cores brings nothing']], title: 'Often gets in the way', bad: true }
      ] },
      { note: 'Measure, improve, then divide. In this order.' }
    ]
  });
})();
