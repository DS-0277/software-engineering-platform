/* Chapter 12: Concurrency */
(function () {
  'use strict';
  /* 12.1: the harbour keeps moving */
  KT3D.lab('harbour-moves-3d', {
    set: 'harbour', view: { dist: 11.5, y: 0.55, z: 0.5, pitch: 0.42 },
    actors: {
      ferry: ['t_ferry', { x: -4.4, y: -0.06, z: 1.6, s: 0.8, tint: 'persimmon', tag: 'load("Heron")', tone: 'persimmon', info: ['An async function', 'At some places it has to wait for somebody.'] }],
      tug: ['t_boat', { x: 4.6, y: -0.06, z: 2.6, s: 0.8, tint: 'teal', tag: 'other work', tone: 'teal', info: ['Something else', 'It wants to use the same channel.'] }],
      crate: ['t_parcel', { x: 3.6, y: 0.4, z: -1.9, s: 0.9, tint: 'mustard', vis: 0, info: ['The cargo', 'It takes two seconds to get here.'] }],
      clock: ['clock', { x: 4.3, y: 0.05, z: 0.2, s: 1.0, tag: '0 s', tone: 'dark', info: ['The clock', 'Seconds since the start.'] }]
    },
    scenes: [
      { tab: 'await makes room', loose: true, code: sw`
func load(_ boat: String) async -> String {
    print("\(boat) waits")
    try? await Task.sleep(for: .seconds(2))
    return "\(boat) is loaded"
}
async let other: Void = tug()
print(await load("Heron"))`, start: ['One channel', 'The channel in the middle is a thread. Only one boat fits at a time.'], steps: [
        { t: 'The ferry goes in', p: 'The function runs like any other.', line: [2, 7], out: 'Heron waits', do: { ferry: { x: 0 } } },
        { t: 'await: I may have to wait', p: 'The cargo is not here yet. The ferry does not block the channel. It moves aside, and this is called <b>suspended</b>.', line: [3], do: { ferry: { x: -2.6, z: -0.4, tag: 'suspended', tone: 'mustard' } } },
        { t: 'The channel is free', p: 'Meanwhile others get through, on the same thread.', line: [6], out: 'tug passes', do: { tug: { x: 0, z: 1.6, ry: 3.14 }, clock: { tag: '1 s' } } },
        { t: 'The cargo is here', p: 'As soon as the wait is over, the ferry may go on, behind the <code>await</code>.', line: [3], do: { tug: { x: -4.4, z: 2.6 }, crate: { vis: 1, x: -2.4, y: 0.9, z: -0.4, hop: 1.6 }, clock: { tag: '2 s' } } },
        { t: 'It carries on', p: 'The same function, the same variables. Only later, and perhaps on another thread.', line: [4, 7], out: 'Heron is loaded', do: { ferry: { x: 1.2, z: 1.6, tag: 'done', tone: 'moss' }, crate: { x: 1.4, y: 0.95, z: 1.6 } } }
      ] },
      { tab: 'Blocking instead', loose: true, code: sw`
func load(_ boat: String) -> String {
    print("\(boat) waits")
    Thread.sleep(forTimeInterval: 2)
    return "\(boat) is loaded"
}
print(load("Heron"))
tug()`, start: ['The old way', '<code>Thread.sleep</code> stops the whole thread.'], steps: [
        { t: 'The ferry lies across', p: 'It waits in the middle of the channel.', line: [3], out: 'Heron waits', do: { ferry: { x: 0, ry: 0.5, tag: 'blocks the thread', tone: 'red' }, clock: { tag: '1 s' } } },
        { t: 'Nobody gets through', p: 'If this is the main thread, the app is frozen: no scrolling, no tap, no picture.', line: [3], do: { tug: { x: 2.8, z: 1.7, ry: 3.14, idle: 'shake', tag: 'waiting too', tone: 'red' }, ferry: { idle: 'bob' } }, pop: ['red', 'The app does not respond', 'Two seconds are enough to make people close it.', 0, 'Use await'] }
      ] },
      { tab: 'One after the other', code: sw`
func step(_ n: Int) async -> Int {
    try? await Task.sleep(for: .seconds(1))
    return n
}
let clock = ContinuousClock(), start = clock.now
let a = await step(1)
let b = await step(2)
print(a + b, (clock.now - start).components.seconds)`, set: { ferry: { tag: 'your function' }, tug: { vis: 0 } }, start: ['await does not start anything', 'Two calls stand one below the other. Do they run at the same time?'], steps: [
        { t: 'The first one', p: 'One second.', line: [6], do: { ferry: { x: -1.6, z: 0.6 }, clock: { tag: '1 s' } } },
        { t: 'Only then the second', p: 'Another second. <code>await</code> is a place where you wait, not a way to do two things at once.', line: [7], do: { ferry: { x: 1.4, z: 0.6 }, clock: { tag: '2 s' } } },
        { t: 'Two seconds', p: 'For work side by side there is <code>async let</code>, in the next lesson.', line: [8], out: '3 2', do: { ferry: { tag: 'done', tone: 'moss' } } }
      ] }
    ]
  });

  /* 12.2: race the jobs */
  KTLAB.custom('race-jobs', function (box) {
    var D = [3, 2, 1], NAMES = ['chart', 'weather', 'crew'], C = ['#d9622b', '#17807a', '#7a4b78'], mode = 0, dep = false, t = 0, timer = 0;
    var tracks = el('div', { style: 'display:grid;gap:8px' }), pre = el('div'), note = el('div', { class: 'kl-card' }), out = el('pre', { class: 'kl-out' }), sliders = el('div', { style: 'display:grid;gap:6px' });
    var goals = KTLAB.goals(['Run it one after the other', 'Run it side by side', 'Let the weather depend on the chart']);
    var seg = KTLAB.seg(['await, await, await', 'async let'], function (i) { mode = i; stop(); show(0); }), d = KTLAB.btn('', function () { dep = !dep; stop(); show(0); });
    NAMES.forEach(function (n, i) { var r = el('input', { type: 'range', min: '1', max: '5', value: String(D[i]), 'aria-label': 'Seconds for ' + n, oninput: function () { D[i] = +r.value; lab.textContent = n + ': ' + D[i] + ' s'; stop(); show(0); } }), lab = el('span', { style: 'min-width:104px', text: n + ': ' + D[i] + ' s' }); sliders.appendChild(el('label', { style: 'display:flex;gap:10px;align-items:center' }, [lab, r])); });
    function starts() { return mode ? [0, dep ? D[0] : 0, 0] : [0, D[0], D[0] + D[1]]; }
    function total() { var s = starts(); return Math.max(s[0] + D[0], s[1] + D[1], s[2] + D[2]); }
    function stop() { clearInterval(timer); timer = 0; }
    function show(now) {
      t = now; seg.set(mode); d.textContent = 'The weather needs the chart: ' + (dep ? 'yes' : 'no'); var s = starts(), T = 15; tracks.innerHTML = '';
      NAMES.forEach(function (n, i) { var p = Math.max(0, Math.min(1, (now - s[i]) / D[i])); tracks.appendChild(el('div', { style: 'position:relative;height:34px;background:#dbc89f;border-radius:8px;overflow:hidden' }, [el('div', { style: 'position:absolute;top:0;bottom:0;left:' + s[i] / T * 100 + '%;width:' + D[i] / T * 100 + '%;background:' + C[i] + ';opacity:.32;border-radius:8px' }), el('div', { style: 'position:absolute;top:0;bottom:0;left:' + s[i] / T * 100 + '%;width:' + D[i] / T * 100 * p + '%;background:' + C[i] + ';border-radius:8px' })])); });
      pre.innerHTML = ''; pre.appendChild(KTLAB.code(mode ? dep ? 'let chart = await load("chart")\nasync let weather = forecast(for: chart)\nasync let crew = load("crew")\nprint(await weather, await crew)' : 'async let chart = load("chart")\nasync let weather = load("weather")\nasync let crew = load("crew")\nprint(await chart, await weather, await crew)' : 'let chart = await load("chart")\nlet weather = await ' + (dep ? 'forecast(for: chart)' : 'load("weather")') + '\nlet crew = await load("crew")\nprint(chart, weather, crew)'));
      out.textContent = now >= total() ? 'finished after ' + total() + ' s' : now ? now.toFixed(1) + ' s' : 'ready';
    }
    function run() {
      stop(); var at = 0; timer = setInterval(function () { if (!box.isConnected) return stop(); at = Math.min(total(), at + 0.15); show(at); if (at >= total()) { stop(); goals.done(mode); if (dep) goals.done(2);
        note.innerHTML = '<p>' + (mode ? dep ? 'The weather can only start when the chart is there. What depends on something has to wait, and only the rest runs side by side. In the code above, move <code>crew</code> to the top to start it at once.' : 'All three start at once. It takes as long as the <b>slowest</b> one: ' + Math.max.apply(null, D) + ' s.' : 'One starts when the one before it is done. The times are <b>added up</b>: ' + D.join(' + ') + ' = ' + total() + ' s.') + '</p>'; } }, 50);
    }
    note.innerHTML = '<p>Three things have to be loaded. Set how long each one takes, then start.</p>';
    box.appendChild(el('div', { class: 'kl-row' }, [seg, d, KTLAB.btn('Start', run, 'run')])); box.appendChild(tracks);
    box.appendChild(el('div', { class: 'kl-two' }, [el('div', { style: 'display:grid;gap:10px;align-content:start' }, [pre, out]), el('div', { style: 'display:grid;gap:10px;align-content:start' }, [sliders, note, goals])])); show(0);
  });

  /* 12.3: the fleet goes out */
  (function () {
    var A = { home: ['t_ferry', { x: -3.9, y: -0.06, z: 0.2, s: 0.85, tint: 'lake', tag: 'the group', tone: 'lake', info: ['withTaskGroup', 'It sends boats out and waits until every one is back.'] }], clock: ['clock', { x: 4.4, y: 0.05, z: 0.1, s: 1, tag: '0 s', tone: 'dark' }] };
    [['a', 'persimmon', 1.2, 'Heron'], ['b', 'teal', 2.2, 'Tern'], ['c', 'mustard', 3.2, 'Gull']].forEach(function (b, i) { A[b[0]] = ['t_boat', { x: -3.0, y: -0.06, z: b[2] - 0.2, s: 0.7, tint: b[1], tag: b[3], tone: b[1], vis: 0, info: ['A child task', 'One boat, one job.'] }]; A['f' + b[0]] = ['t_fish', { x: -3, y: 0.7, z: b[2] - 0.2, s: 1, tint: ['lake', 'rose', 'plum'][i], vis: 0 }]; });
    A.storm = ['t_flare', { x: 2, y: 1.5, z: 1.4, s: 1.4, tint: 'red', vis: 0 }];
    KT3D.lab('fleet-3d', {
      set: 'harbour', view: { dist: 11.7, y: 0.5, z: 0.8, pitch: 0.44 }, actors: A,
      scenes: [
        { tab: 'Out and back', code: sw`
func fish(_ boat: String, _ hours: Int) async -> String {
    try? await Task.sleep(for: .seconds(hours))
    return "\(boat): \(hours) h"
}
await withTaskGroup(of: String.self) { group in
    group.addTask { await fish("Heron", 3) }
    group.addTask { await fish("Tern", 1) }
    group.addTask { await fish("Gull", 2) }
    for await result in group { print(result) }
}
print("all back")`, start: ['The fleet lies ready', 'How many boats go out may be decided while the program runs.'], steps: [
          { t: 'Three jobs, three boats', p: 'Each <code>addTask</code> sends one out at once. Nobody waits for the others.', line: [6, 7, 8], do: { a: { vis: 1, x: 0.4 }, b: { vis: 1, x: 1.2 }, c: { vis: 1, x: 0.8 } } },
          { t: 'The shortest trip is back first', p: 'The loop gives you whoever is ready, not the order in which they left.', line: [9], out: 'Tern: 1 h', do: { clock: { tag: '1 s' }, a: { x: 1.4 }, c: { x: 1.8 }, b: { x: -1.9, ry: 3.14 }, fb: { vis: 1, x: -1.9, hop: 0.5 } } },
          { t: 'Then the Gull', p: 'Do you need the old order? Then let each boat carry its number.', line: [9], out: 'Gull: 2 h', do: { clock: { tag: '2 s' }, a: { x: 2.4 }, c: { x: -1.0, ry: 3.14 }, fc: { vis: 1, x: -1.0, hop: 0.5 } } },
          { t: 'And the Heron', p: 'The loop is over when the last one is back.', line: [9], out: 'Heron: 3 h', do: { clock: { tag: '3 s' }, a: { x: -0.6, ry: 3.14 }, fa: { vis: 1, x: -0.6, hop: 0.5 } } },
          { t: 'Only now it goes on', p: 'The group never ends while a boat is still at sea. Three seconds instead of six.', line: [11], out: 'all back', do: { home: { idle: 'bob' } } }
        ] },
        { tab: 'A storm', loose: true, code: sw`
try await withThrowingTaskGroup(of: Int.self) { group in
    group.addTask { try await sail(hours: 1) }     // storm
    group.addTask { try await sail(hours: 9) }
    for try await fish in group { print(fish) }
}`, set: { c: { vis: 0 }, a: { vis: 1, x: 1.6, tag: 'Heron' }, b: { vis: 1, x: 2.4, tag: 'Tern' } }, start: ['Two are at sea', 'One of them gets into trouble.'], steps: [
          { t: 'One fails', p: 'The error comes out of the loop.', line: [2, 4], do: { clock: { tag: '1 s' }, storm: { vis: 1, x: 1.6, y: 1.7, z: 1.0, tag: 'Storm()', tone: 'red', idle: 'spin' }, a: { idle: 'shake' } } },
          { t: 'All others are called back', p: 'The group cancels them. They get a signal and should turn round.', line: [4], do: { b: { x: -1.9, ry: 3.14, tag: 'cancelled', tone: 'mustard' } } },
          { t: 'Then the error goes on', p: 'Not before everybody is home. Nobody is left behind.', line: [1], do: { storm: { x: -3.9, z: 0.2, y: 2.2 }, a: { x: -1.9, ry: 3.14, idle: '' } }, pop: ['gold', 'Structured concurrency', 'Child tasks never live longer than the block that started them.'] }
        ] }
      ]
    });
  })();

  /* 12.4: cancel it cleanly */
  KTLAB.custom('cancel-lab', function (box) {
    var K = [
      ['Looks at the flag', 'let job = Task {\n    for page in 1...8 {\n        if Task.isCancelled { print("stopped"); return }\n        await printPage(page)\n    }\n    print("finished")\n}', 'It asks before each page, and ends on its own.'],
      ['Throws', 'let job = Task {\n    for page in 1...8 {\n        try Task.checkCancellation()\n        await printPage(page)\n    }\n    print("finished")\n}', '<code>checkCancellation()</code> throws a <code>CancellationError</code>. The task ends right there, and nothing below it runs.'],
      ['Never asks', 'let job = Task {\n    for page in 1...8 {\n        await printPage(page)\n    }\n    print("finished")\n}', 'Nobody looks at the flag. <code>cancel()</code> is only a request, and here it is ignored.']
    ], k = 0, page = 0, flag = false, timer = 0, log = [];
    var seg = KTLAB.seg(K.map(function (x) { return x[0]; }), function (i) { k = i; reset(); }), pre = el('div'), out = el('pre', { class: 'kl-out', style: 'min-height:150px' }), note = el('div', { class: 'kl-card' }), flagBox = el('div', { class: 'kl-pick' }), pages = el('div', { class: 'kl-row' });
    var goals = KTLAB.goals(['Stop a job that looks at the flag', 'Stop one that throws', 'See a job that prints all eight pages anyway']);
    function reset() { clearInterval(timer); timer = 0; page = 0; flag = false; log = []; note.innerHTML = '<p>Start the job, and press Cancel after a few pages.</p>'; show(); }
    function end(t) { clearInterval(timer); timer = 0; if (t) log.push(t); show(); }
    function run() { reset(); timer = setInterval(function () { if (!box.isConnected) return clearInterval(timer);
      if (page >= 8) { end('finished'); if (flag) { goals.done(2); note.innerHTML = '<p>' + K[k][2] + '</p>'; } return; }
      if (flag && k < 2) { end(k ? null : 'stopped'); goals.done(k); note.innerHTML = '<p>' + K[k][2] + '</p>'; return; }
      page++; log.push('page ' + page); show(); }, 650); show(); }
    function show() {
      seg.set(k); pre.innerHTML = ''; pre.appendChild(KTLAB.code(K[k][1] + '\njob.cancel()', flag ? { on: [K[k][1].split('\n').length + 1].concat(k < 2 ? [3] : []) } : {})); out.textContent = log.join('\n') || ' ';
      flagBox.textContent = 'Task.isCancelled: ' + flag; flagBox.classList.toggle('wrong', flag); pages.innerHTML = ''; for (var i = 1; i < 9; i++) pages.appendChild(el('span', { style: 'width:26px;height:34px;border-radius:5px;display:grid;place-items:center;font-size:13px;color:#fff6e4;background:' + (i <= page ? '#17807a' : '#b9a47c'), text: String(i) }));
    }
    box.appendChild(seg); box.appendChild(el('div', { class: 'kl-row' }, [KTLAB.btn('Start the job', run, 'run'), KTLAB.btn('job.cancel()', function () { if (timer) { flag = true; note.innerHTML = '<p>The flag is set. Nothing more has happened yet: now it is up to the job.</p>'; show(); } }, 'run'), flagBox])); box.appendChild(pages);
    box.appendChild(el('div', { class: 'kl-two' }, [el('div', { style: 'display:grid;gap:10px;align-content:start' }, [pre]), el('div', { style: 'display:grid;gap:10px;align-content:start' }, [out, note, goals])])); reset();
  });

  /* 12.5: the lock keeper */
  KT3D.lab('lock-keeper-3d', {
    set: 'harbour', view: { dist: 11.1, y: 0.55, z: 0.6, pitch: 0.44 },
    actors: {
      wallA: ['lock_wall', { x: 0, z: -0.7, s: 0.95, info: ['The actor', 'Its data lies between these walls. From outside nobody gets at it directly.'] }], wallB: ['lock_wall', { x: 0, z: 1.9, s: 0.95, sy: 0.38 }],
      g1: ['t_lockgate', { x: -2.1, y: 0.02, z: 0.15, ry: -1.57, s: 0.95, tint: 'mustard', info: ['The gate', 'It opens for one task at a time.'] }],
      g2: ['t_lockgate', { x: 2.1, y: 0.02, z: 0.15, ry: -1.57, s: 0.95, tint: 'mustard' }],
      keeper: ['keeper', { x: 0, y: 0.9, z: -0.85, s: 0.9, tag: 'boats = 0', tone: 'mustard', info: ['The lock keeper', 'The keeper lets nobody in while somebody is inside.'] }],
      a: ['t_boat', { x: -4.4, y: -0.06, z: 0.7, s: 0.7, tint: 'persimmon', tag: 'task 1', tone: 'persimmon' }], b: ['t_boat', { x: -4.4, y: -0.06, z: 2.3, s: 0.7, tint: 'teal', tag: 'task 2', tone: 'teal' }]
    },
    scenes: [
      { tab: 'One at a time', code: sw`
actor Lock {
    var boats = 0
    func pass() -> Int {
        boats += 1
        return boats
    }
}
let lock = Lock()
async let one = lock.pass()
async let two = lock.pass()
print(await one + two)
print(await lock.boats)`, start: ['Two boats want through', 'Both would like to change the same number.'], steps: [
        { t: 'The first may enter', p: 'The gate opens. That is why you write <code>await</code>: it may take a moment.', line: [8, 9], do: { g1: { ry: 0.0 }, a: { x: 0, wait: 0.3 } } },
        { t: 'The gate is shut again', p: 'Inside, the task is alone. It can read and write without looking round.', line: [4, 5], do: { g1: { ry: -1.57 }, keeper: { tag: 'boats = 1' }, a: { idle: 'bob' } } },
        { t: 'The second one waits', p: 'It does not block a thread. It is suspended, like at every <code>await</code>.', line: [10], do: { b: { x: -3.4, z: 0.8, tag: 'waits', tone: 'grey' } } },
        { t: 'Out, and the next one in', p: 'It sees the finished number, 1, and makes it 2.', line: [4, 5], do: { a: { x: 4.2, idle: '' }, g2: { ry: 0 }, g1: { ry: 0 }, b: { x: 0, z: 0.7, tag: 'task 2', tone: 'teal', wait: 0.3 }, keeper: { tag: 'boats = 2' } } },
        { t: 'No number is lost', p: 'The two answers are 1 and 2, whoever was first. Together 3.', line: [11, 12], out: '3\n2', do: { g1: { ry: -1.57 }, b: { x: 3.2, z: 2.3 }, keeper: { idle: 'bob' } } }
      ] },
      { tab: 'Without a lock', loose: true, code: sw`
final class Counter { var boats = 0 }
let counter = Counter()
await withTaskGroup(of: Void.self) { group in
    group.addTask { counter.boats += 1 }
    group.addTask { counter.boats += 1 }
}
print(counter.boats)`, set: { wallA: { vis: 0 }, wallB: { vis: 0 }, g1: { vis: 0 }, g2: { vis: 0 }, keeper: { vis: 0 } }, start: ['An ordinary class', 'No walls, no gate, no keeper.'], steps: [
        { t: 'Both read 0', p: 'At the same moment.', line: [4, 5], do: { a: { x: -1, z: 0.7, tag: 'reads 0' }, b: { x: -1, z: 1.9, tag: 'reads 0' } } },
        { t: 'Both write 1', p: 'One boat has been lost. This would be a <b>data race</b>. In Swift 6 it does not come to that.', line: [4, 5], do: { a: { x: 0, z: 1.1, ry: -0.3, tag: 'writes 1', tone: 'red', idle: 'shake' }, b: { x: 0.2, z: 1.6, ry: 0.3, tag: 'writes 1', tone: 'red', idle: 'shake' } }, pop: ['red', 'Data race', 'Swift 6 refuses to compile this. The class is not <code>Sendable</code>.', 0, 'Build a lock'] }
      ] },
      { tab: 'Reaching in', loose: true, code: sw`
actor Lock { var boats = 0 }
let lock = Lock()
print(await lock.boats)
await lock.boats = 5`, set: { b: { vis: 0 } }, start: ['Look, but do not touch', 'Somebody wants to change the number from outside.'], steps: [
        { t: 'Looking is allowed', p: 'With <code>await</code>, because the gate has to open for that too.', line: [3], out: '0', do: { a: { x: -3.1 }, keeper: { idle: 'nod' } } },
        { t: 'Writing is not', p: 'Then anybody could change something between two steps. Give the actor a method.', line: [4], do: { a: { idle: 'shake', tone: 'red' }, g1: { idle: 'shake' } }, pop: ['red', "actor-isolated property 'boats' can not be mutated from the main actor", 'Write <code>func reset() { boats = 5 }</code> inside the actor.', 0, 'See a method at work'] }
      ] }
    ]
  });

  KTINFO.sheet('who-runs-where', {
    title: 'Who runs where?', c: 'lake', sub: 'Every piece of code has a home. Within a home you simply call. Over a border you need `await`.',
    blocks: [
      { cards: [
        { op: '@MainActor', c: 'persimmon', title: 'The screen', text: 'Drawing, taps, everything the user sees. There is only one of it.', res: 'Views, view models, the top of `main.swift`' },
        { op: 'actor Lock', c: 'teal', title: 'An island of its own', text: 'Every actor object is its own home for its data.', res: 'Caches, counters, connections' },
        { op: 'nonisolated', c: 'moss', title: 'At home nowhere', text: 'Touches no protected data, so it may be called from everywhere.', res: 'Calculations, formatting' }
      ] },
      { table: [['`@MainActor` → `@MainActor`', '✓ simply call', 'the same home'], ['`@MainActor` → an actor', '`await`', 'may have to queue'], ['An actor → `@MainActor`', '`await`', 'back to the screen'], ['Anywhere → `nonisolated`', '✓ simply call', 'if it is not async'], ['Anywhere → `@concurrent`', '`await`', 'always in the background']], head: ['From → to', 'You write', 'Why'], title: 'Crossing a border', c: 'plum' },
      { cols: [
        { code: sw`
@MainActor final class Screen {
    var title = "…"
    func load() async {
        let n = await heavy(5_000)
        title = "result \(n)"
    }
}
@concurrent
func heavy(_ n: Int) async -> Int {
    (1...n).reduce(0, +)
}`, title: 'The usual pattern', marks: [[1, 'The whole class lives on the main actor.'], [4, 'Away from here. The screen stays free.'], [5, 'After the `await` you are back home. No `DispatchQueue.main.async`.'], [8, 'Only the really heavy work gets this mark.']] },
        { strip: [['Swift 5.5 to 6.1', 'A `nonisolated` async function always went to the background.'], ['Since 6.2, if you switch it on', 'It stays with the caller. `@concurrent` sends it away.'], ['New app projects', 'Everything belongs to the main actor unless you say otherwise.'], ['Not sure?', 'Write `nonisolated(nonsending)` or `@concurrent`. Then it is clear in every project.']], title: 'The rule has changed', c: 'rose' }
      ] },
      { note: 'Start on the main actor. Leave it when a measurement shows that something takes too long.' }
    ]
  });

  /* 12.7: fix the race */
  KTLAB.clinic('race-clinic', [
    { code: sw`
func count() async -> Int {
    var n = 0
    let a = Task.detached { n += 1 }
    let b = Task.detached { n += 1 }
    await a.value; await b.value
    return n
}
print(await count())`, line: [3, 4], error: "error: sending value of non-Sendable type '() async -> ()' risks causing data races", options: [['Make n a let', 'Then nobody can count.'], ['Let the tasks return a value and add up at the end', ''], ['Wait after each task', 'It would help at run time, but the compiler still sees two closures that change the same variable.']], answer: 1, fixed: sw`
func count() async -> Int {
    let a = Task.detached { 1 }
    let b = Task.detached { 1 }
    return await a.value + b.value
}
print(await count())`, why: 'The best cure for a race: share nothing. Every task gives back its own result, and one place puts them together.' },
    { code: sw`
class Boat { var name = "Heron" }
struct Trip: Sendable { let boat: Boat }
print(Trip(boat: Boat()).boat.name)`, line: 2, error: "error: stored property 'boat' of 'Sendable'-conforming struct 'Trip' has non-Sendable type 'Boat'", options: [['Make Boat a struct', ''], ['Write Trip: @unchecked Sendable', 'Then the compiler looks away. The danger is still there, and now nobody warns you.'], ['Make boat a var', 'Then even more could change.']], answer: 0, fixed: sw`
struct Boat { var name = "Heron" }
struct Trip: Sendable { let boat: Boat }
print(Trip(boat: Boat()).boat.name)`, why: 'A struct is copied on the way, so two tasks never hold the same thing. Most models can be structs.' },
    { code: sw`
final class Log { var lines: [String] = [] }
let log = Log()
await withTaskGroup(of: Void.self) { group in
    for n in 1...3 { group.addTask { log.lines.append("job \(n)") } }
}
print(log.lines.count)`, line: 4, error: "error: non-Sendable type 'Log' of let 'log' cannot exit main actor-isolated context", options: [['Make log a var', 'The problem is not the name but the object behind it.'], ['Make Log an actor with a method add', ''], ['Remove final', 'That has nothing to do with it.']], answer: 1, fixed: sw`
actor Log { var lines: [String] = []; func add(_ s: String) { lines.append(s) } }
let log = Log()
await withTaskGroup(of: Void.self) { group in
    for n in 1...3 { group.addTask { await log.add("job \(n)") } }
}
print(await log.lines.count)`, why: 'Several tasks really have to work on the same thing? Then it needs a lock keeper: an actor.' },
    { code: sw`
final class Letter { var text = "" }
actor PostOffice { func send(_ letter: sending Letter) {} }
func post(_ office: PostOffice) async {
    let letter = Letter()
    await office.send(letter)
    letter.text = "one more thing"
}
await post(PostOffice())
print("sent")`, line: 5, error: "error: sending 'letter' risks causing data races", options: [['Copy the last line above the call', ''], ['Leave out await', 'You cannot enter an actor without waiting.'], ['Make letter a var', 'The object is the same one.']], answer: 0, fixed: sw`
final class Letter { var text = "" }
actor PostOffice { func send(_ letter: sending Letter) {} }
func post(_ office: PostOffice) async {
    let letter = Letter()
    letter.text = "one more thing"
    await office.send(letter)
}
await post(PostOffice())
print("sent")`, why: 'You may give away an object that is not <code>Sendable</code>, but then your hands must be off it. Finish writing first, then send.' }
  ]);

  /* 12.8: arrivals at the quay */
  (function () {
    var A = {
      quay: ['pier', { x: 2.6, y: 0.28, z: 1.0, s: 1.3, info: ['The loop', 'It stands on the quay and takes whoever comes next.'] }],
      ann: ['ann', { x: 2.4, y: 0.9, z: 0.9, s: 0.95, tag: 'for await', tone: 'plum', info: ['The receiver', 'She waits without blocking anybody.'] }],
      door: ['lighthouse', { x: -4.5, y: -0.02, z: -0.6, s: 0.6, tag: 'continuation', tone: 'mustard', info: ['The back door', 'Whoever holds the continuation can send something into the stream.'] }]
    };
    [['a', 'persimmon'], ['b', 'teal'], ['c', 'mustard']].forEach(function (b, i) { A[b[0]] = ['t_sloop', { x: -3.6, y: -0.06, z: 1.0 + i * 0.2, s: 0.62, tint: b[1], tag: ['Heron', 'Tern', 'Gull'][i], tone: b[1], vis: 0 }]; });
    KT3D.lab('arrivals-3d', {
      set: 'harbour', view: { dist: 11.3, y: 0.65, z: 0.6, pitch: 0.4 }, actors: A,
      scenes: [
        { tab: 'One after the other', code: sw`
let arrivals = AsyncStream<String> { continuation in
    Task {
        for boat in ["Heron", "Tern", "Gull"] {
            try? await Task.sleep(for: .seconds(1))
            continuation.yield(boat)
        }
        continuation.finish()
    }
}
for await boat in arrivals { print("hello", boat) }
print("closed for today")`, start: ['A loop that waits', 'Nobody knows when the next boat will come, or how many there will be.'], steps: [
          { t: 'The quay is empty', p: 'The loop asks for the first value and is suspended.', line: [10], do: { ann: { idle: 'bob' } } },
          { t: 'yield sends a boat', p: 'From the back door into the stream. The loop wakes up and runs once.', line: [5, 10], out: 'hello Heron', do: { a: { vis: 1, x: 0.4, z: 1.9 }, door: { idle: 'glow' }, ann: { idle: '' } } },
          { t: 'And waits again', p: 'Then the next one.', line: [5, 10], out: 'hello Tern', do: { a: { x: 4.6, z: 3.2, vis: 0 }, b: { vis: 1, x: 0.4, z: 1.9 } } },
          { t: 'The third', p: 'Each round of the loop belongs to one boat.', line: [5, 10], out: 'hello Gull', do: { b: { x: 4.6, z: 3.2, vis: 0 }, c: { vis: 1, x: 0.4, z: 1.9 } } },
          { t: 'finish closes the harbour', p: 'Without this line the loop would wait for ever, and the last line would never run.', line: [7, 11], out: 'closed for today', do: { c: { x: 4.6, z: 3.2, vis: 0 }, door: { idle: '', tag: 'finish()', tone: 'grey' }, ann: { tag: 'home', tone: 'moss' } } }
        ] },
        { tab: 'Too many at once', code: sw`
let (stream, door) = AsyncStream.makeStream(
    of: String.self, bufferingPolicy: .bufferingNewest(1))
door.yield("Heron")
door.yield("Tern")
door.yield("Gull")
door.finish()
for await boat in stream { print("hello", boat) }`, set: { ann: { x: 3.4, tag: 'still having coffee', tone: 'grey' } }, start: ['Nobody is on the quay yet', 'Three boats arrive before the loop has started. There is room for one.'], steps: [
          { t: 'The Heron moors', p: 'It waits in the buffer.', line: [3], do: { a: { vis: 1, x: 0.4, z: 1.9 } } },
          { t: 'The Tern pushes it out', p: '<code>.bufferingNewest(1)</code> keeps only the newest one.', line: [4], do: { a: { x: -1.6, z: 3.6, vis: 0 }, b: { vis: 1, x: 0.4, z: 1.9 } } },
          { t: 'And the Gull the Tern', p: 'For the position of a boat that is right: who wants to know where it was five seconds ago?', line: [5], do: { b: { x: -1.6, z: 3.6, vis: 0 }, c: { vis: 1, x: 0.4, z: 1.9 } } },
          { t: 'The loop sees one', p: 'Without a policy, all three would have waited. Then nothing is lost, but the queue may grow without end.', line: [7], out: 'hello Gull', do: { ann: { x: 2.0, tag: 'for await', tone: 'plum' }, c: { idle: 'bob' } } }
        ] }
      ]
    });
  })();

  /* 12.9: interleaving */
  KTLAB.trace('interleaving', {
    code: sw`
actor Account {
    var kr = 100
    func pay(_ n: Int, _ who: String) async {
        guard kr >= n else { return }
        await askBank()
        kr -= n
        print(who, "paid, left:", kr)
    }
    func askBank() async { await Task.yield() }
}
let account = Account()
async let a: Void = account.pay(80, "Ada")
async let b: Void = account.pay(80, "Bo")
_ = await (a, b)`, loose: true,
    steps: [
      { line: [12, 13], vars: { kr: '100', Ada: 'at the gate', Bo: 'at the gate' }, note: 'Two people want to pay 80 from the same account. There are 100 in it.' },
      { line: 4, vars: { kr: '100', Ada: 'inside', Bo: 'at the gate' }, note: 'Ada is let in first. 100 is enough for 80, so she may go on.' },
      { line: 5, vars: { kr: '100', Ada: 'waits for the bank', Bo: 'at the gate' }, note: '<code>await</code>: Ada steps aside. <b>The gate is open</b>, although she is not finished.' },
      { line: 4, vars: { kr: '100', Ada: 'waits for the bank', Bo: 'inside' }, note: 'Bo comes in. He still sees 100, because Ada has taken nothing yet. 100 is enough for 80.' },
      { line: 5, vars: { kr: '100', Ada: 'waits for the bank', Bo: 'waits for the bank' }, note: 'Bo asks the bank as well.' },
      { line: [6, 7], vars: { kr: '20', Ada: 'inside', Bo: 'waits for the bank' }, out: 'Ada paid, left: 20', note: 'Ada comes back and takes her 80.' },
      { line: [6, 7], vars: { kr: '-60', Ada: 'done', Bo: 'inside' }, out: 'Bo paid, left: -60', note: 'Bo comes back. His check on line 4 was long ago. He takes 80 as well.', bad: true },
      { line: [4, 5, 6], vars: { kr: '-60' }, note: 'There was never more than one person inside, so this is no data race. The mistake lies in the <code>await</code> between checking and taking. Move line 6 above line 5: then Bo sees 20 and is refused.' }
    ]
  });
})();
