/* Chapter 10: Coroutines (the café of lesson 1 is in cafe.js) */
(function () {
  'use strict';
  KTINFO.sheet('builder-chooser', {
    title: 'Which builder?', c: 'lake', sub: 'Three ways to start a coroutine, and when you need none of them.',
    blocks: [
      { cards: [
        { op: 'launch', c: 'teal', title: 'Do it, no answer needed', text: 'Returns a `Job` at once.', code: 'val job = launch { save() }\njob.join()', res: 'Fire and carry on' },
        { op: 'async', c: 'plum', title: 'Do it, I need the result', text: 'Returns a `Deferred<T>` at once.', code: 'val p = async { price() }\np.await()', res: 'Several results at the same time' },
        { op: 'runBlocking', c: 'persimmon', title: 'From the normal world', text: 'Blocks the thread until all is done.', code: 'fun main() = runBlocking { }', res: 'Only in main and in tests' }
      ] },
      { pair: [
        { title: 'One after the other', c: 'red', text: 'Waits at each line: 1 s + 1 s = 2 s', rows: [['val a = async { one() }.await()', '1 s', true], ['val b = async { two() }.await()', '2 s', true]] },
        { title: 'At the same time', c: 'teal', text: 'Start both first: 1 s', rows: [['val a = async { one() }', ''], ['val b = async { two() }', ''], ['a.await() + b.await()', '1 s']] }
      ] },
      { cols: [
        { path: [['Do the steps depend on each other?', 'just call them', 'user, then orders(user)', 'moss'], ['Do you need the results?', 'async + await', '', 'plum'], ['A whole list?', 'map { async { } }', '.awaitAll()', 'plum'], ['Only the effect?', 'launch', '', 'teal'], ['Only another thread?', 'withContext', 'see Lesson 4', 'mustard']], title: 'What do I need?' },
        { list: [['`isActive`', 'running or waiting'], ['`isCompleted`', 'finished, in whatever way'], ['`isCancelled`', 'stopped or failed'], ['`join()`', 'wait until it is finished'], ['`cancel()`', 'please stop']], title: 'What a Job can tell you' }
      ] },
      { note: 'Most code in an app needs no builder at all: a suspend function that calls other suspend functions, line by line.' }
    ]
  });

  KT3D.lab('family-tree-3d', {
    set: 'garden', view: { dist: 12.5, y: 1.4, z: 0.4, pitch: 0.27 },
    actors: {
      par: ['bot', { x: 0, z: 0.0, s: 1.15, tag: 'order', tone: 'plum', info: ['The parent', 'Is finished only when all its children are.'] }],
      a: ['ann', { x: -3.2, z: 2.0, s: 0.95, tag: 'soup', tone: 'teal', vis: 0, info: ['A child', 'Started with launch inside the parent.'] }],
      b: ['ben', { x: 0, z: 2.7, s: 0.95, tag: 'tea', tone: 'teal', vis: 0, info: ['A child', 'Started with launch inside the parent.'] }],
      c: ['cleo', { x: 3.2, z: 2.0, s: 0.95, tag: 'cake', tone: 'teal', vis: 0, info: ['A child', 'Started with launch inside the parent.'] }],
      la: ['link', { a: 'par', b: 'a', tint: 'mustard', vis: 0 }], lb: ['link', { a: 'par', b: 'b', tint: 'mustard', vis: 0 }], lc: ['link', { a: 'par', b: 'c', tint: 'mustard', vis: 0 }]
    },
    scenes: [
      { tab: 'Waiting', code: kt`
val order = launch {
    launch { soup() }
    launch { tea() }
    launch { cake() }
}
order.join()
println("all served")`, start: ['A small family', 'One coroutine starts three others.'], steps: [
        { t: 'The children', p: 'Each <code>launch</code> inside belongs to the parent. It cannot get lost.', line: [2, 3, 4], do: { a: { vis: 1 }, b: { vis: 1 }, c: { vis: 1 }, la: { vis: 1 }, lb: { vis: 1 }, lc: { vis: 1 } } },
        { t: 'The parent has nothing left to do', p: 'Its own code is at the end. But it is not finished: it waits.', line: [5], do: { par: { tag: 'order (waiting)', idle: 'nod' }, a: { idle: 'bob' }, b: { idle: 'bob' }, c: { idle: 'bob' } } },
        { t: 'One after the other gets ready', p: 'Tea and cake are done. Soup takes longer.', line: [2], do: { b: { idle: '', tag: 'done', tone: 'moss' }, c: { idle: '', tag: 'done', tone: 'moss' }, lb: { vis: 0 }, lc: { vis: 0 } } },
        { t: 'Now the family is complete', p: '<code>join()</code> returns only at this point. You did not have to count anything.', line: [6, 7], out: 'all served', do: { a: { idle: '', tag: 'done', tone: 'moss' }, la: { vis: 0 }, par: { tag: 'done', tone: 'moss', idle: '', arm: [2.3, 2.3], eye: 'green' } } }
      ] },
      { tab: 'Cancel', code: kt`
val order = launch {
    launch { soup() }
    launch { tea() }
    launch { cake() }
}
delay(100)
order.cancel()`, set: { a: { vis: 1 }, b: { vis: 1 }, c: { vis: 1 }, la: { vis: 1 }, lb: { vis: 1 }, lc: { vis: 1 } }, start: ['The guest leaves', 'Three coroutines are working for somebody who is gone.'], steps: [
        { t: 'Cancel the parent', p: 'One call, to one coroutine.', line: [7], do: { par: { tag: 'cancelled', tone: 'grey', eye: 'amber' }, la: { tint: 'red' }, lb: { tint: 'red' }, lc: { tint: 'red' } } },
        { t: 'It goes down to all', p: 'Nobody cooks for an empty table.', line: [2, 3, 4], do: { a: { tag: 'cancelled', tone: 'grey', x: -3.8 }, b: { tag: 'cancelled', tone: 'grey', z: 3.2 }, c: { tag: 'cancelled', tone: 'grey', x: 3.8 }, la: { vis: 0 }, lb: { vis: 0 }, lc: { vis: 0 } } }
      ] },
      { tab: 'Failure', code: kt`
coroutineScope {
    launch { soup() }
    launch { error("milk is off") }
    launch { cake() }
}`, set: { a: { vis: 1 }, b: { vis: 1 }, c: { vis: 1 }, la: { vis: 1 }, lb: { vis: 1 }, lc: { vis: 1 }, par: { tag: 'coroutineScope' } }, start: ['Something goes wrong', 'One of the three fails.'], steps: [
        { t: 'It goes up first', p: 'The failure is reported to the parent.', line: [3], do: { b: { idle: 'shake', tag: 'milk is off', tone: 'red' }, lb: { tint: 'red' } } },
        { t: 'Then down to the others', p: 'The parent stops them. Their results would be of no use any more.', line: [2, 4], do: { a: { tag: 'cancelled', tone: 'grey' }, c: { tag: 'cancelled', tone: 'grey' }, la: { tint: 'red' }, lc: { tint: 'red' }, par: { eye: 'red' } } },
        { t: 'And out to the caller', p: '<code>coroutineScope</code> throws the exception, so a normal <code>try</code> around it works.', line: [1, 5], do: { b: { idle: '' }, la: { vis: 0 }, lb: { vis: 0 }, lc: { vis: 0 }, par: { z: -0.4 } }, pop: ['red', 'IllegalStateException', 'milk is off', 0, 'Back to the good day'] }
      ] }
    ]
  });

  KT3D.lab('three-kitchens-3d', {
    set: 'workshop', view: { dist: 13, y: 1.4, z: 0.2, pitch: 0.28 },
    actors: {
      k1: ['bench', { x: -3.8, z: 0.3, s: 0.72, tag: 'Main: 1 thread', tone: 'persimmon', tagY: 1.2, info: ['Dispatchers.Main', 'Draws the screen. Exactly one worker, and it must never stand still.'] }],
      k2: ['bench', { x: 0, z: 0.3, s: 0.72, tag: 'Default: one per core', tone: 'plum', tagY: 1.7, info: ['Dispatchers.Default', 'A few strong workers for calculations.'] }],
      k3: ['bench', { x: 3.8, z: 0.3, s: 0.72, tag: 'IO: many', tone: 'teal', tagY: 1.2, info: ['Dispatchers.IO', 'Many workers, because most of them only wait.'] }],
      m: ['bot', { x: -3.8, z: -0.7, s: 0.85, info: ['The main thread', 'If it is blocked, the app is frozen.'] }],
      d1: ['ben', { x: -0.6, z: -0.7, s: 0.9 }], d2: ['ben', { x: 0.6, z: -0.7, s: 0.9 }],
      i1: ['ann', { x: 3.0, z: -0.7, s: 0.8 }], i2: ['cleo', { x: 3.8, z: -0.7, s: 0.8 }], i3: ['ann', { x: 4.6, z: -0.7, s: 0.8 }],
      job: ['t_ball', { x: -3.8, y: 1.05, z: 0.9, s: 0.75, tint: 'mustard', tag: 'loadPage()', tone: 'mustard', tagY: -0.95, info: ['A coroutine', 'It may move from kitchen to kitchen.'] }],
      phone: ['phone', { x: -3.8, y: 0, z: 2.6, s: 1.0, info: ['The screen', 'Moves only while Main is free.'] }]
    },
    scenes: [
      { tab: 'withContext', code: kt`
suspend fun loadPage() {              // on Main
    val text = withContext(Dispatchers.IO) { file.readText() }
    val page = withContext(Dispatchers.Default) { parse(text) }
    show(page)                        // on Main again
}`, start: ['Three kitchens', 'A coroutine starts at the screen. Where should the work be done?'], steps: [
        { t: 'Reading a file', p: 'That blocks a worker. So off to <code>IO</code>, where there are plenty.', line: [2], do: { job: { x: 3.0, hop: 1.4, tag: 'readText()' }, i1: { idle: 'nod' }, phone: { idle: 'bob' } } },
        { t: 'Reading JSON', p: 'Hard work for the processor. <code>Default</code> has as many workers as there are cores.', line: [3], do: { i1: { idle: '' }, job: { x: 0, hop: 1.4, tag: 'parse()' }, d1: { idle: 'shake' } } },
        { t: 'Back to the screen', p: 'After <code>withContext</code> you are back where you came from. All the while the screen was free.', line: [4], do: { d1: { idle: '' }, job: { x: -3.8, hop: 1.4, tag: 'show()' }, m: { idle: 'nod' }, phone: { idle: 'glow' } } }
      ] },
      { tab: 'Frozen', code: kt`
fun onClick() {                       // on Main
    val text = file.readText()        // blocks
    show(parse(text))
}`, start: ['Everything on Main', 'It works, and it is only one file. What could go wrong?'], steps: [
        { t: 'The only worker waits', p: 'While the file is read, nobody draws. The screen does not react to any finger.', line: [2], do: { m: { eye: 'red', idle: 'shake' }, job: { tag: 'readText()', tone: 'red' } }, pop: ['red', 'The app does not respond', 'On Android, the system offers to close the app after about five seconds.', 0, 'Send it to IO'] }
      ] }
    ]
  });

  KTLAB.custom('cancel-lab', function (box) {
    var kind = 0, at = 1250, END = 3000, STEP = 500, goals = KTLAB.goals(['Stop the polite one after page 3', 'Cancel the deaf one and see that nothing happens', 'Close the file even after a cancel']);
    var K = [
      ['polite', 'val job = launch {\n    for (i in 1..6) {\n        println("page $i")\n        delay(500)\n    }\n    println("finished")\n}\ndelay(T)\njob.cancelAndJoin()'],
      ['deaf', 'val job = launch(Dispatchers.Default) {\n    for (i in 1..6) {\n        println("page $i")\n        compute(500)   // no suspension point\n    }\n    println("finished")\n}\ndelay(T)\njob.cancelAndJoin()'],
      ['with finally', 'val job = launch {\n    try {\n        for (i in 1..6) {\n            println("page $i")\n            delay(500)\n        }\n    } finally {\n        println("file closed")\n    }\n}\ndelay(T)\njob.cancelAndJoin()']];
    var code = el('pre', { class: 'kl-code' }), out = el('pre', { class: 'kl-out', style: 'min-height:11em' }), note = el('div', { class: 'kl-card' }), line = el('div', { style: 'display:grid;grid-template-columns:repeat(6,1fr);gap:4px' }), lab = el('b');
    var r = el('input', { type: 'range', min: 0, max: END, step: 50, value: at, 'aria-label': 'When cancel is called' }); r.addEventListener('input', function () { at = +r.value; touched = 1; show(); });
    var touched = 0, seg = KTLAB.seg(K.map(function (k) { return k[0]; }), function (i) { kind = i; show(); });
    function show() {
      lab.textContent = 'cancel() after ' + at + ' ms'; line.innerHTML = '';
      var pages = 0, log = []; for (var i = 0; i < 6; i++) if (kind === 1 || i * STEP <= at && !(i * STEP === at && i)) { log.push('page ' + (i + 1)); pages++; }
      var late = at >= END && kind !== 1; if (kind === 1 || late) { if (kind !== 2) log.push('finished'); } if (kind === 2) log.push('file closed');
      for (i = 0; i < 6; i++) { var on = i < pages, after = i * STEP >= at; line.appendChild(el('div', { style: 'height:34px;border-radius:7px;display:grid;place-items:center;font-weight:700;color:' + (on ? '#fbf1dc' : '#6b5a45') + ';background:' + (on ? (after && kind === 1 ? '#a83422' : '#146b66') : '#d6c19b'), text: i + 1 })); }
      code.innerHTML = highlightCode(K[kind][1].replace('T)', at + ')'), 'kotlin').split('\n').map(function (l) { return '<span class="ln' + (/compute/.test(l) ? ' bad' : /delay<\/span>\(<span[^>]*>500/.test(l) || /delay\(500/.test(l.replace(/<[^>]+>/g, '')) ? ' on' : '') + '">' + l + '</span>'; }).join('');
      out.textContent = log.join('\n');
      note.innerHTML = '<p>' + (kind === 1 ? 'The request to stop is there after ' + at + ' ms, but nobody reads it. The loop runs to the end. Add <code>ensureActive()</code> to the loop.' : late ? 'Too late: the work was finished already. Cancelling a finished job does nothing.' : 'The coroutine was suspended in <code>delay</code>. There it throws a <code>CancellationException</code>, so no line after it runs' + (kind === 2 ? ', apart from <code>finally</code>.' : '.')) + '</p>';
      if (touched) { if (kind === 0 && pages === 3) goals.done(0); if (kind === 1) goals.done(1); if (kind === 2 && !late) goals.done(2); }
    }
    box.appendChild(seg);
    box.appendChild(el('div', { class: 'kl-two' }, [el('div', { style: 'display:grid;gap:12px' }, [code, el('div', { style: 'display:grid;gap:6px' }, [lab, r, line])]), el('div', { style: 'display:grid;gap:12px' }, [out, note, goals])])); seg.set(0); show();
  });

  KT3D.lab('broken-cup-3d', {
    set: 'study', view: { dist: 12, y: 1.35, z: 0.4, pitch: 0.26 },
    actors: {
      par: ['bot', { x: 0, z: -0.2, s: 1.0, tag: 'coroutineScope', tone: 'plum', info: ['The parent', 'An ordinary one stops all children as soon as one fails.'] }],
      t1: ['table', { x: -3.4, z: 1.7, s: 0.7 }], t2: ['table', { x: 0, z: 2.1, s: 0.7 }], t3: ['table', { x: 3.4, z: 1.7, s: 0.7 }],
      c1: ['mug', { x: -3.4, y: 0.72, z: 1.7, s: 0.9, tint: 'teal', tag: 'menu', tone: 'teal', info: ['Child 1', 'launch { menu() }'] }],
      c2: ['mug', { x: 0, y: 0.75, z: 2.1, s: 0.9, tint: 'persimmon', tag: 'ads', tone: 'persimmon', info: ['Child 2', 'launch { ads() }'] }],
      c3: ['mug', { x: 3.4, y: 0.72, z: 1.7, s: 0.9, tint: 'mustard', tag: 'news', tone: 'mustard', info: ['Child 3', 'launch { news() }'] }],
      s1: ['shard_l', { x: -0.4, y: 0.05, z: 3.0, s: 0.9, tint: 'persimmon', vis: 0 }], s2: ['shard_r', { x: 0.4, y: 0.05, z: 3.0, s: 0.9, tint: 'persimmon', vis: 0 }],
      l1: ['link', { a: 'par', b: 'c1', tint: 'plum' }], l2: ['link', { a: 'par', b: 'c2', tint: 'plum' }], l3: ['link', { a: 'par', b: 'c3', tint: 'plum' }]
    },
    scenes: [
      { tab: 'coroutineScope', code: kt`
coroutineScope {
    launch { menu() }
    launch { ads() }      // fails
    launch { news() }
}`, start: ['Three cups', 'A page loads three parts. One of them will break.'], steps: [
        { t: 'The ads break', p: 'An exception in the second child.', line: [3], do: { c2: { vis: 0 }, s1: { vis: 1 }, s2: { vis: 1 }, l2: { tint: 'red' }, par: { eye: 'red' } } },
        { t: 'The parent clears the table', p: 'Menu and news are cancelled, although nothing was wrong with them.', line: [2, 4], do: { c1: { vis: 0 }, c3: { vis: 0 }, l1: { tint: 'red' }, l3: { tint: 'red' }, par: { idle: 'shake' } }, pop: ['red', 'The whole page is empty', 'Right for parts that need each other. Wrong for a page with ads.', 1, 'Use a supervisor'] }
      ] },
      { tab: 'supervisorScope', code: kt`
supervisorScope {
    launch { menu() }
    launch { ads() }      // fails
    launch { news() }
}`, set: { par: { tag: 'supervisorScope', tone: 'teal' }, l1: { tint: 'teal' }, l2: { tint: 'teal' }, l3: { tint: 'teal' } }, start: ['A calmer parent', 'The same three parts under a supervisor.'], steps: [
        { t: 'The ads break again', p: 'The failure goes to the exception handler, not to the brothers and sisters.', line: [3], do: { c2: { vis: 0 }, s1: { vis: 1 }, s2: { vis: 1 }, l2: { vis: 0 } } },
        { t: 'The others are served', p: 'The page appears with a gap where the ads would be. Few people will complain.', line: [2, 4], do: { c1: { idle: 'glow' }, c3: { idle: 'glow' }, par: { arm: [2.2, 2.2], eye: 'green' } } }
      ] }
    ]
  });

  KT3D.lab('one-till-3d', {
    set: 'post', view: { dist: 12, y: 1.35, z: 0.4, pitch: 0.26 },
    actors: {
      till: ['machine', { x: 0, z: 0.9, s: 0.95, tag: 'balance = 0', tone: 'dark', info: ['Shared state', 'One value that several coroutines change.'] }],
      a: ['ann', { x: -3.6, z: 1.4, s: 1.0, tag: 'Ann', tone: 'teal', ry: 0.5, info: ['Coroutine 1', 'Wants to add 1.'] }],
      b: ['ben', { x: 3.6, z: 1.4, s: 1.0, tag: 'Ben', tone: 'persimmon', ry: -0.5, info: ['Coroutine 2', 'Wants to add 1.'] }],
      na: ['t_card', { x: -2.7, y: 0.9, z: 2.0, s: 0.8, tint: 'teal', vis: 0 }], nb: ['t_card', { x: 2.7, y: 0.9, z: 2.0, s: 0.8, tint: 'persimmon', vis: 0 }],
      key: ['key', { x: 0, y: 2.3, z: 1.2, s: 0.9, vis: 0, tag: 'Mutex', tone: 'mustard', info: ['Mutex', 'Only the one with the key may touch the till.'] }],
      belt: ['belt', { x: 0, z: 2.6, s: 0.9, sx: 1.7, vis: 0, tag: 'Channel', tone: 'mustard', tagY: -0.7, info: ['Channel', 'Hands things over, one by one.'] }]
    },
    scenes: [
      { tab: 'Lost update', code: kt`
val old = balance        // read
delay(1)
balance = old + 1        // write`, start: ['One till, two baristas', 'Both add 1. What will the till show?'], steps: [
        { t: 'Ann reads', p: 'She notes 0 and is put aside.', line: [1], do: { a: { x: -1.9 }, na: { vis: 1, x: -1.3, tag: 'old = 0', tone: 'teal' } } },
        { t: 'Ben reads', p: 'The till still shows 0, so he notes 0 as well.', line: [1], do: { b: { x: 1.9 }, nb: { vis: 1, x: 1.3, tag: 'old = 0', tone: 'persimmon' } } },
        { t: 'Ann writes', p: '0 + 1.', line: [3], do: { till: { tag: 'balance = 1' }, na: { vis: 0 }, a: { x: -3.6 } } },
        { t: 'Ben writes', p: 'Also 0 + 1. Ann\'s coin is gone.', line: [3], do: { nb: { vis: 0 }, b: { x: 3.6 }, till: { tag: 'balance = 1', tone: 'red', idle: 'shake' } }, pop: ['red', 'Lost update', 'Two deposits, but the balance is 1. No exception tells you.', 1, 'Add a mutex'] }
      ] },
      { tab: 'Mutex', code: kt`
key.withLock {
    val old = balance
    delay(1)
    balance = old + 1
}`, set: { key: { vis: 1 } }, start: ['A key for the till', 'Only who has the key may come near.'], steps: [
        { t: 'Ann takes the key', p: 'She reads and is put aside, but she keeps the key.', line: [1, 2, 3], do: { a: { x: -1.9 }, key: { x: -1.9, y: 2.1, z: 1.5 }, na: { vis: 1, x: -1.3, tag: 'old = 0', tone: 'teal' } } },
        { t: 'Ben has to wait', p: 'He suspends. His thread is free for others in the meantime.', line: [1], do: { b: { x: 2.4, idle: 'nod', tag: 'Ben (suspended)', tone: 'grey' } } },
        { t: 'Ann writes and gives it back', p: 'The key is returned even if something fails inside.', line: [4, 5], do: { na: { vis: 0 }, till: { tag: 'balance = 1' }, a: { x: -3.6 }, key: { x: 1.9, y: 2.1, z: 1.5, hop: 0.6 }, b: { x: 1.9, idle: '', tag: 'Ben', tone: 'persimmon' } } },
        { t: 'Now Ben', p: 'He reads 1 and writes 2. Nothing is lost.', line: [2, 4], do: { till: { tag: 'balance = 2', tone: 'moss', idle: 'glow' }, key: { x: 0, y: 2.3, z: 1.2 }, b: { x: 3.6 } } }
      ] },
      { tab: 'Channel', code: kt`
val coins = Channel<Int>(2)
launch { coins.send(1) }         // Ann
launch { coins.send(1) }         // Ben
launch { for (c in coins) balance += c }`, set: { belt: { vis: 1 }, till: { z: 0.2 } }, start: ['Do not share, hand over', 'Nobody touches the till, apart from one.'], steps: [
        { t: 'Both put their coin on the belt', p: 'They do not need to know of each other.', line: [2, 3], do: { na: { vis: 1, x: -1.0, y: 0.95, z: 2.6, tag: '1', tone: 'teal' }, nb: { vis: 1, x: 1.0, y: 0.95, z: 2.6, tag: '1', tone: 'persimmon' }, a: { arm: [1, 1] } } },
        { t: 'One coroutine empties the belt', p: 'It takes them one by one, so nothing can overlap.', line: [4], do: { na: { x: 0, y: 1.6, z: 0.7, s: 0.3, tag: '' }, till: { tag: 'balance = 1' } } },
        { t: 'Done', p: 'State with a single owner needs no key.', line: [4], do: { na: { vis: 0 }, nb: { x: 0, y: 1.6, z: 0.7, s: 0.3, tag: '' }, till: { tag: 'balance = 2', tone: 'moss', idle: 'glow' } } }
      ] }
    ]
  });

  KTINFO.sheet('state-machine', {
    title: 'A suspend function, unrolled', c: 'plum', sub: 'The compiler cuts it at every waiting point and puts the pieces into a machine.',
    blocks: [
      { cols: [
        { code: 'suspend fun order() {\n    val tea = make("tea")\n    val cake = make("cake")\n    println("$tea and $cake")\n}', title: 'What you write', marks: [[2, 'First waiting point: the function is cut here.'], [3, 'Second waiting point. `tea` must survive it.'], [4, 'The last piece runs straight through.']] },
        { code: 'when (label) {\n    0 -> { label = 1; make("tea", this) }\n    1 -> { tea = result; label = 2\n           make("cake", this) }\n    2 -> println("$tea and $result")\n}', title: 'What it becomes (simplified)', marks: [[2, 'The machine passes itself on as the bookmark.'], [3, 'The local variable moved into the object.'], [5, 'The third call finishes the job.']] }
      ], split: '1fr' },
      { flow: [['Call', 'label is 0, the first piece runs'], ['Suspend', 'the function returns, the thread is free'], ['Tea is ready', '`resumeWith("hot tea")`'], ['Go on', 'label is 1, the next piece runs']], title: 'One round' },
      { cols: [
        { list: [['`Continuation<T>`', 'the bookmark: "go on here with a T"'], ['`resume(x)`', 'go on, the result is x'], ['`resumeWithException(e)`', 'go on by throwing e'], ['`COROUTINE_SUSPENDED`', 'the sign for "I am not finished yet"']], title: 'The words' },
        { strip: [['Resume twice', '`IllegalStateException`'], ['Never resume', 'The coroutine waits forever.'], ['Forget `invokeOnCancellation`', 'The old work runs on for nobody.']], title: 'When you build a bridge', bad: true }
      ] },
      { note: 'No thread is tied to a suspended coroutine. All that remains is a small object that knows where to go on.' }
    ]
  });
})();
