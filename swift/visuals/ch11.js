/* Chapter 11: Memory Management */
(function () {
  'use strict';
  function rope(a, b, tint) { return ['link', { a: a, b: b, y: 0.75, tint: tint, vis: 0 }]; }
  /* 11.1: a boat and its ropes */
  KT3D.lab('ropes-3d', {
    set: 'harbour', view: { dist: 11, y: 0.55, z: 0.6, pitch: 0.4 },
    actors: {
      boat: ['t_boat', { x: 0, y: -0.06, z: 0.6, s: 1.15, tint: 'persimmon', vis: 0, info: ['The object', 'It stays as long as at least one rope holds it.'] }],
      p1: ['bollard', { x: -3.4, y: -0.02, z: 1.7, s: 1.2, tag: 'first', tone: 'teal', vis: 0, info: ['The name first', 'A variable. It can hold a rope.'] }],
      p2: ['bollard', { x: 3.4, y: -0.02, z: 1.7, s: 1.2, tag: 'second', tone: 'plum', vis: 0, info: ['The name second', 'Another variable.'] }],
      r1: rope('p1', 'boat', 'teal'), r2: rope('p2', 'boat', 'plum'),
      copy: ['t_boat', { x: 0, y: -0.06, z: 0.6, s: 1.15, tint: 'lake', vis: 0 }]
    },
    scenes: [
      { tab: 'Count the ropes', code: sw`
final class Boat {
    init() { print("arrives") }
    deinit { print("drifts away") }
}
var first: Boat? = Boat()
var second = first
print("two ropes")
first = nil
print("still here")
second = nil
print("harbour is empty")`, start: ['An empty harbour', 'ARC counts the ropes for each object. You never see the number, only what follows from it.'], steps: [
        { t: 'The first rope', p: 'The boat arrives, and <code>first</code> holds it.', line: [5], out: 'arrives', do: { p1: { vis: 1 }, boat: { vis: 1, hop: 0.3, tag: 'ropes: 1', tone: 'persimmon' }, r1: { vis: 1 } } },
        { t: 'A second name, a second rope', p: 'No new boat. The count goes up to 2.', line: [6, 7], out: 'two ropes', do: { p2: { vis: 1 }, r2: { vis: 1 }, boat: { tag: 'ropes: 2' } } },
        { t: 'first lets go', p: 'One less. One rope is enough to keep the boat.', line: [8, 9], out: 'still here', do: { r1: { vis: 0 }, p1: { tag: 'first = nil', tone: 'grey' }, boat: { tag: 'ropes: 1' } } },
        { t: 'The last rope', p: 'The count is 0. <code>deinit</code> runs in this very line, before the next one.', line: [10], out: 'drifts away', do: { r2: { vis: 0 }, p2: { tag: 'second = nil', tone: 'grey' }, boat: { x: 1.5, z: 4.6, vis: 0, tag: '' } } },
        { t: 'Nothing is left', p: 'Nobody had to clean up, and nobody comes round later to do it.', line: [11], out: 'harbour is empty', do: {} }
      ] },
      { tab: 'At the end of a function', code: sw`
final class Boat {
    deinit { print("drifts away") }
}
func trip() {
    let first = Boat()
    print("sailing")
    withExtendedLifetime(first) {}
}
trip()
print("back home")`, start: ['A local name', 'Here nobody writes <code>nil</code>.'], steps: [
        { t: 'Made inside the function', p: 'The rope belongs to a local constant.', line: [5], do: { p1: { vis: 1 }, boat: { vis: 1, hop: 0.3, tag: 'ropes: 1', tone: 'persimmon' }, r1: { vis: 1 } } },
        { t: 'In use', p: 'Everything as usual.', line: [6], out: 'sailing', do: { boat: { idle: 'bob' } } },
        { t: 'The function ends', p: 'The name disappears, and its rope with it. The compiler put that in for you.', line: [8], out: 'drifts away', do: { p1: { vis: 0 }, r1: { vis: 0 }, boat: { x: 1.5, z: 4.6, vis: 0, tag: '', idle: '' } } },
        { t: 'Before the caller goes on', p: 'The order is always the same, on every computer.', line: [10], out: 'back home', do: {} }
      ] },
      { tab: 'A struct has no ropes', code: sw`
struct Position { var x: Int }
var first = Position(x: 1)
var second = first
second.x = 9
print(first.x, second.x)`, set: { boat: { x: -1.7, s: 0.7 }, copy: { x: -1.7, s: 0.7 }, p1: { x: -4 }, p2: { x: 4 } }, start: ['Values are not counted', 'For comparison: the same three lines with a struct.'], steps: [
        { t: 'A value of its own', p: 'It simply belongs to <code>first</code>.', line: [2], do: { p1: { vis: 1 }, boat: { vis: 1, tag: 'x: 1', tone: 'persimmon' } } },
        { t: 'A copy', p: 'Nobody holds anybody. So nothing has to be counted, and nothing can hang on by mistake.', line: [3, 4], do: { p2: { vis: 1 }, copy: { vis: 1, x: 1.8, hop: 0.6, tag: 'x: 9', tone: 'lake' } } },
        { t: 'Two values', p: 'Another reason to begin with a struct.', line: [5], out: '1 9', do: {} }
      ] }
    ]
  });

  /* 11.2: two boats tied together */
  KT3D.lab('knot-3d', {
    set: 'harbour', view: { dist: 11.2, y: 0.55, z: 0.5, pitch: 0.42 },
    actors: {
      a: ['t_boat', { x: -1.7, y: -0.06, z: 0.3, s: 0.95, tint: 'persimmon', tag: 'Captain', tone: 'persimmon', info: ['An object', 'It has a property <code>boat</code>.'] }],
      b: ['t_sloop', { x: 1.7, y: -0.06, z: 0.3, s: 0.95, tint: 'teal', tag: 'Boat', tone: 'teal', info: ['An object', 'It has a property <code>captain</code>.'] }],
      p1: ['bollard', { x: -3.6, y: -0.02, z: 2.1, s: 1.2, tag: 'ada', tone: 'dark' }], p2: ['bollard', { x: 3.6, y: -0.02, z: 2.1, s: 1.2, tag: 'heron', tone: 'dark' }],
      r1: ['link', { a: 'p1', b: 'a', y: 0.7, tint: 'dark' }], r2: ['link', { a: 'p2', b: 'b', y: 0.7, tint: 'dark' }],
      ab: ['link', { a: 'a', b: 'b', y: 0.95, tint: 'red', vis: 0 }], ba: ['link', { a: 'b', b: 'a', y: 0.35, tint: 'red', vis: 0 }]
    },
    scenes: [
      { tab: 'The knot', code: sw`
final class Captain { var boat: Boat?; deinit { print("captain gone") } }
final class Boat { var captain: Captain?; deinit { print("boat gone") } }
var ada: Captain? = Captain()
var heron: Boat? = Boat()
ada?.boat = heron
heron?.captain = ada
ada = nil
heron = nil
print("nobody said goodbye")`, start: ['Two objects, two names', 'Each one is held by a name on the shore.'], steps: [
        { t: 'The captain knows her boat', p: 'A rope from the captain to the boat. The boat now has two.', line: [5], do: { ab: { vis: 1 }, b: { tag: 'Boat, ropes: 2' }, a: { tag: 'Captain, ropes: 1' } } },
        { t: 'The boat knows its captain', p: 'And one back. Now each holds the other.', line: [6], do: { ba: { vis: 1 }, a: { tag: 'Captain, ropes: 2' } } },
        { t: 'Both names let go', p: 'The ropes from the shore are gone. Nobody can reach the two any more.', line: [7, 8], do: { r1: { vis: 0 }, r2: { vis: 0 }, p1: { tag: 'nil', tone: 'grey' }, p2: { tag: 'nil', tone: 'grey' }, a: { tag: 'Captain, ropes: 1' }, b: { tag: 'Boat, ropes: 1' } } },
        { t: 'And yet they stay', p: 'Each still has one rope: the one from the other. They drift through the memory until the program ends.', line: [9], out: 'nobody said goodbye', do: { a: { idle: 'shake', tone: 'red' }, b: { idle: 'shake', tone: 'red' } }, pop: ['red', 'Retain cycle', 'No <code>deinit</code> ran. This memory is lost, and Swift says nothing about it.', 1, 'Loosen one rope'] }
      ] },
      { tab: 'One weak rope', code: sw`
final class Captain { var boat: Boat?; deinit { print("captain gone") } }
final class Boat { weak var captain: Captain?; deinit { print("boat gone") } }
var ada: Captain? = Captain()
var heron: Boat? = Boat()
ada?.boat = heron
heron?.captain = ada
ada = nil
print(heron?.captain == nil)
heron = nil`, start: ['One word more', 'In the class <code>Boat</code>, <code>captain</code> is now <code>weak</code>.'], steps: [
        { t: 'The same two ropes', p: 'But the thin one does not hold and does not count. It only knows where the captain is.', line: [5, 6], do: { ab: { vis: 1 }, ba: { vis: 1, tint: 'gold' }, a: { tag: 'Captain, ropes: 1' }, b: { tag: 'Boat, ropes: 2' } } },
        { t: 'ada lets go', p: 'The captain had only this one rope. She goes, and her own rope to the boat goes with her.', line: [7], out: 'captain gone', do: { r1: { vis: 0 }, p1: { tag: 'nil', tone: 'grey' }, a: { z: 4.6, x: -2.6, vis: 0, tag: '' }, ab: { vis: 0 }, ba: { vis: 0 }, b: { tag: 'Boat, ropes: 1' } } },
        { t: 'The weak rope is empty', p: 'It turned to <code>nil</code> by itself. That is why a weak property is always an optional <code>var</code>.', line: [8], out: 'true', do: { b: { idle: 'bob' } } },
        { t: 'And the boat goes too', p: 'Everything is tidy.', line: [9], out: 'boat gone', do: { r2: { vis: 0 }, p2: { tag: 'nil', tone: 'grey' }, b: { z: 4.6, x: 2.6, vis: 0, tag: '', idle: '' } } }
      ] }
    ]
  });

  /* 11.3: loosen the right rope */
  KTLAB.custom('right-rope', function (box) {
    var C = [
      { t: 'A folder and its files', a: 'Folder', b: 'File', ab: 'var files: [File]', ba: 'var folder: Folder?', good: 'ba', word: 'weak', why: 'The folder owns its files. A file may outlive the folder for a moment, so the way back is <code>weak</code> and becomes <code>nil</code>.', bad: 'Then nobody would hold the files. They would disappear as soon as you put them in.' },
      { t: 'A customer and their card', a: 'Customer', b: 'Card', ab: 'var card: Card?', ba: 'let owner: Customer', good: 'ba', word: 'unowned', why: 'A card never exists without its owner. So <code>unowned</code> is right: no optional, and it can stay a <code>let</code>.', bad: 'The customer owns the card. If this rope is weak, the card is gone at once.' },
      { t: 'A screen and its helper', a: 'Screen', b: 'Loader', ab: 'let loader: Loader', ba: 'var delegate: Screen?', good: 'ba', word: 'weak', why: 'This is the classic delegate: the screen has the loader, and the loader only reports back. The screen may be closed while the loader is still busy.', bad: 'The screen needs its loader. Without a strong rope it would be gone immediately.' }
    ], n = 0, w = {}, ok = {}, tabs = KTLAB.seg(['Case 1', 'Case 2', 'Case 3'], function (i) { n = i; w = {}; show(); }), body = el('div', { style: 'display:grid;gap:12px' }), goals = KTLAB.goals(['Solve all three cases', 'Make a case leak', 'Let something disappear too early']);
    function ropeBtn(k, txt) { return el('button', { type: 'button', class: 'kl-pick mono', style: 'border-style:' + (w[k] ? 'dashed' : 'solid') + ';border-width:4px;border-color:' + (w[k] ? '#c98a16' : '#5a3b25') + ';width:100%', text: (k === 'ab' ? '→ ' : '← ') + (w[k] ? w[k] + ' ' : '') + txt, onclick: function () { w[k] = { undefined: 'weak', weak: 'unowned', unowned: undefined }[w[k]]; show(); } }); }
    function show() {
      var c = C[n], res, good = false; tabs.set(n); body.innerHTML = '';
      if (!w.ab && !w.ba) { res = ['bad', 'Both hold each other. When you let go, the two of them stay in memory: a leak.']; if (Object.keys(w).length) goals.done(1); }
      else if (w.ab) { res = ['bad', c.bad]; goals.done(2); }
      else if (w.ba === c.word) { res = ['good', c.why]; good = true; }
      else res = w.ba === 'unowned' ? ['bad', 'It works as long as the ' + c.a + ' lives. If it goes first, and somebody asks for it, the program stops. Here that can happen.'] : ['ok', 'No leak, and that is good. But this value can never be missing, so an optional only makes work. There is a better word.'];
      var card = function (x) { return el('div', { style: 'background:#5a3b25;color:#f7ead0;border-radius:12px;padding:22px 9px;overflow-wrap:normal;text-align:center;font-weight:700' , text: x }); };
      body.appendChild(el('b', { text: c.t }));
      body.appendChild(el('div', { style: 'display:grid;grid-template-columns:minmax(min-content,1fr) minmax(0,2.4fr) minmax(min-content,1fr);gap:10px;align-items:center' }, [card(c.a), el('div', { style: 'display:grid;gap:10px' }, [ropeBtn('ab', c.ab), ropeBtn('ba', c.ba)]), card(c.b)]));
      body.appendChild(el('div', { class: 'kl-card', html: '<p><b>' + (good ? 'Right. ' : res[0] === 'ok' ? 'Nearly. ' : 'Not good. ') + '</b>' + res[1] + '</p>' }));
      if (good) { ok[n] = 1; if (Object.keys(ok).length === 3) goals.done(0); }
      body.appendChild(goals);
    }
    box.appendChild(tabs); box.appendChild(el('p', { style: 'margin:0', text: 'Click a rope to change it: strong, weak, unowned.' })); box.appendChild(body); show();
  });

  /* 11.4: find the leak */
  KTLAB.custom('leak-finder', function (box) {
    var C = [
      { code: sw`
final class Screen {
    var title = "Ferries"
    var onClose: (() -> Void)?
    func open() {
        onClose = { print("closing \(self.title)") }
    }
}`, leak: 1, line: 5, why: 'The screen keeps the closure (line 3), and the closure keeps the screen (line 5). A circle.', fix: 'onClose = { [weak self] in print("closing \\(self?.title ?? "")") }' },
      { code: sw`
final class Screen {
    var boats = ["Tern", "Heron"]
    func show() {
        let sorted = boats.sorted { a, b in a < b }
        sorted.forEach { print(self.boats.count, $0) }
    }
}`, leak: 0, why: 'Both closures run at once and are then forgotten. <code>self</code> in a non-escaping closure is harmless.' },
      { code: sw`
final class Harbour {
    let name = "Bergen"
    func later() {
        Task {
            try? await Task.sleep(for: .seconds(5))
            print(self.name)
        }
    }
}`, leak: 0, why: 'The task holds the harbour, but the harbour does not hold the task. After five seconds it is finished and lets go. That is no circle, only a delay.' },
      { code: sw`
final class Clock {
    var ticks = 0
    var listeners: [() -> Void] = []
    init() {
        listeners.append { self.ticks += 1 }
    }
}`, leak: 1, line: 5, why: 'The list belongs to the clock, and a closure in the list holds the clock. A circle through an array.', fix: 'listeners.append { [weak self] in self?.ticks += 1 }' },
      { code: sw`
final class Screen {
    let title = "Ferries"
    var onClose: (() -> Void)?
    func open() {
        onClose = { [title] in print("closing \(title)") }
    }
}`, leak: 0, why: 'The capture list takes only the text along, not the screen. No rope, no circle. Often this is the neatest way.' }
    ], n = 0, score = 0, body = el('div', { class: 'kl-two' });
    function show(ans) {
      body.innerHTML = ''; var c = C[n], done = ans !== undefined, row = el('div', { class: 'kl-row' }), note = el('div', { class: 'kl-card' });
      if (n >= C.length) return;
      if (!done) [['It leaks', 1], ['It is fine', 0]].forEach(function (o) { row.appendChild(KTLAB.btn(o[0], function () { if (o[1] === c.leak) score++; show(o[1]); }, 'run')); });
      else row.appendChild(KTLAB.btn(n < C.length - 1 ? 'Next class →' : 'Once more from the start', function () { if (n < C.length - 1) n++; else { n = 0; score = 0; } show(); }, 'run'));
      note.innerHTML = '<small>Class ' + (n + 1) + ' of ' + C.length + ', right so far: ' + score + '</small><p>' + (done ? '<b>' + (ans === c.leak ? 'Right. ' : 'No. ') + (c.leak ? 'It leaks. ' : 'It is fine. ') + '</b>' + c.why : 'Follow the ropes: does the object hold the closure, <b>and</b> does the closure hold the object?') + '</p>';
      var right = el('div', { style: 'display:grid;gap:10px;align-content:start' }, [note, row]); if (done && c.fix) right.appendChild(el('div', { style: 'display:grid;gap:6px' }, [el('b', { text: 'The cure' }), KTLAB.code(c.fix)]));
      if (done && n === C.length - 1) right.appendChild(el('div', { class: 'kl-card', html: '<p><b>' + score + ' of ' + C.length + '.</b> ' + (score === C.length ? 'You see the circles.' : 'Look again at the ones you missed.') + '</p>' }));
      body.appendChild(KTLAB.code(c.code, done && c.leak ? { bad: [c.line] } : {})); body.appendChild(right);
    }
    box.appendChild(body); show();
  });

  KTINFO.sheet('exclusivity', {
    title: 'Many may read, one may write', c: 'plum', sub: 'While somebody changes a variable, nobody else may touch it. Most cases are found while compiling.',
    blocks: [
      { cards: [
        { op: 'read + read', c: 'moss', title: 'Allowed', text: 'Ten people may look at the same chart.', res: '`print(a, a)`' },
        { op: 'write, then read', c: 'moss', title: 'Allowed', text: 'One after the other is never a problem.', res: '`a += 1; print(a)`' },
        { op: 'write + read', c: 'red', title: 'Forbidden', text: 'What would the reader see: the old value, the new one, half of each?', res: '`overlapping accesses`' },
        { op: 'write + write', c: 'red', title: 'Forbidden', text: 'Two pens on one sheet.', res: '`swap(&a, &a)`' }
      ] },
      { cols: [
        { code: sw`
func raise(_ a: inout Int, _ b: inout Int) {
    a += 1; b += 1
}
var depths = [3, 7]
raise(&depths[0], &depths[1])
depths.swapAt(0, 1)
var first = depths[0]
raise(&first, &depths[1])`, title: 'The hidden conflict', marks: [[5, 'Error: two different places, but both writes go through `depths`.'], [6, 'Fine: one method does both.'], [7, 'Fine: the copy is a variable of its own. Write it back afterwards.']] },
        { strip: [['Local variables', 'The compiler sees every access. You get an error while compiling.'], ['Properties of a class, globals', 'Checked while running: `Simultaneous accesses to 0x…, but modification requires exclusive access`.'], ['Between tasks', 'Other rules: Chapter 12.']], title: 'Who notices it?', c: 'lake' }
      ] },
      { path: [['Do you need the old value as well?', 'Make a copy first', '`let old = list`', 'teal'], ['Do you change two places in one array?', '`swapAt`, or one method', 'one access does everything', 'persimmon'], ['Does a closure read what a method is changing?', 'Hand the value in as a parameter', 'not through the outer name', 'plum']], title: 'The way out' },
      { note: 'The rule has a reward: because nobody can look in between, the compiler may keep values in fast registers and leave out copies.' }
    ]
  });

  KTINFO.sheet('memory-map', {
    title: 'Where values live', c: 'lake', sub: 'Two places with different rules. Swift decides for you, and this is how it decides.',
    blocks: [
      { cards: [
        { op: 'Stack', c: 'teal', title: 'A pile of trays', text: 'Each call puts its tray on top and takes it away at the end. Very fast, but short-lived.', res: 'Small structs, numbers, addresses' },
        { op: 'Heap', c: 'persimmon', title: 'A large store', text: 'Every piece has to be looked for and given back. ARC counts who still needs it.', res: 'Objects, the elements of an array' }
      ] },
      { table: [['`Int`, `Double`, `Bool`, tuple', 'stack', ''], ['A small struct', 'stack', 'inside an object: in the object'], ['`Array`, `Dictionary`, `String`', 'a small part on the stack', 'the elements on the heap'], ['Object of a class, an actor', 'only the address', 'the object on the heap'], ['A closure that escapes', 'only the address', 'its bag on the heap'], ['`InlineArray`', 'all of it', 'nothing']], head: ['Value', 'On the stack', 'Elsewhere'], title: 'What lies where?', c: 'lake' },
      { cols: [
        { bars: [['`Int8`, `Int64`, `Int8`', 24, '1 byte, 7 empty, 8 bytes, 1 byte, and the next one starts at 24', 'persimmon'], ['`Int64`, `Int8`, `Int8`', 16, 'the large one first, and the next one starts at 16', 'moss']], unit: ' bytes', title: 'Order and gaps: one element in an array', c: 'mustard' },
        { code: sw`
MemoryLayout<Int64>.size
MemoryLayout<Int64>.alignment
MemoryLayout<Boat>.stride
withUnsafeBytes(of: &boat) { bytes in
    bytes.count
}`, title: 'Look for yourself', marks: [[1, 'How many bytes it needs: 8.'], [2, 'It must begin at a multiple of 8.'], [3, 'The distance from one to the next in an array.'], [4, 'The pointer is valid only inside the brackets.']] }
      ] },
      { strip: [['Use it only inside the closure', 'Never carry the pointer outside.'], ['Give back what you took', '`allocate` needs a `deallocate`, `initialize` a `deinitialize`.'], ['Stay inside the borders', 'Nobody checks the index for you.'], ['Try `Span` first', 'It is just as fast, and it checks (Chapter 13).']], title: 'Four rules for unsafe pointers', bad: true },
      { note: 'You do not have to choose the place. Choose struct or class by the meaning, and measure before you optimise.' }
    ]
  });
})();
