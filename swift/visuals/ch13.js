/* Chapter 13: Ownership and Performance */
(function () {
  'use strict';
  /* 13.1: the only key */
  KT3D.lab('only-key-3d', {
    set: 'boathouse', view: { dist: 10.4, y: 1.0, z: 0.5, pitch: 0.3 },
    actors: {
      ann: ['ann', { x: -2.6, z: 0.4, s: 1.1, ry: 0.4, tag: 'key', tone: 'persimmon', info: ['The first owner', 'She made the value.'] }],
      ben: ['ben', { x: 2.6, z: 0.4, s: 1.1, ry: -0.4, tag: 'mine', tone: 'lake', info: ['The second owner', 'He gets the value itself, not a copy.'] }],
      key: ['key', { x: -1.8, y: 0.9, z: 1.0, s: 1.3, vis: 0, info: ['A noncopyable value', 'There is only one of it in the whole world.'] }],
      copy: ['key', { x: -1.8, y: 0.9, z: 1.0, s: 1.3, vis: 0 }],
      gate: ['gate', { x: 0, z: -0.3, s: 1.1, vis: 0, info: ['The thing behind the key', 'It closes when the key is gone.'] }], bar: ['t_arm', { x: -1.05, y: 1.0, z: -0.1, s: 1.6, tint: 'red', vis: 0 }]
    },
    scenes: [
      { tab: 'Only one owner', code: sw`
struct Key: ~Copyable {
    let pier: Int
}
func test() {
    let key = Key(pier: 4)
    let mine = key
    print("pier", mine.pier)
}
test()`, start: ['A key for pier 4', '<code>~Copyable</code> means: this type cannot be copied.'], steps: [
        { t: 'There is one key', p: 'It belongs to the name <code>key</code>.', line: [5], do: { key: { vis: 1, hop: 0.3, idle: 'bob' } } },
        { t: 'An equals sign hands it over', p: 'With an ordinary struct there would be two now. This one <b>moves</b>, and the old name is empty.', line: [6], do: { key: { x: 1.8, hop: 1, idle: '' }, ann: { tag: 'key (empty)', tone: 'grey' } } },
        { t: 'The new owner uses it', p: 'From here on, only <code>mine</code> has it.', line: [7], out: 'pier 4', do: { key: { idle: 'bob' }, ben: { idle: 'bob' } } }
      ] },
      { tab: 'Gone is gone', loose: true, code: sw`
func test() {
    let key = Key(pier: 4)
    let mine = key
    print(mine.pier)
    print(key.pier)
}`, set: { key: { vis: 1, x: 1.8 }, ann: { tag: 'key (empty)', tone: 'grey' } }, start: ['The first owner reaches for it', 'Her pocket is empty.'], steps: [
        { t: 'You gave it away', p: 'The compiler keeps the books. It does not come to an accident while the program is running.', line: [3, 5], do: { ann: { idle: 'shake', tone: 'red' } }, pop: ['red', "'key' used after consume", 'Use the value first and hand it over afterwards. Or only lend it.', 2, 'Lend it'] }
      ] },
      { tab: 'Lend it, use it up', code: sw`
struct Ticket: ~Copyable { let seat: Int }
func check(_ t: borrowing Ticket) { print("seat", t.seat) }
func tearUp(_ t: consuming Ticket) { print("torn up") }
func trip() {
    let ticket = Ticket(seat: 12)
    check(ticket)
    check(ticket)
    tearUp(ticket)
}
trip()`, set: { ann: { tag: 'ticket', tone: 'persimmon' }, ben: { tag: 'the function' } }, start: ['Two kinds of handing over', 'The function says in its signature what it is going to do.'], steps: [
        { t: 'borrowing: just looking', p: 'Ben gets it for a moment and gives it back.', line: [2, 6], out: 'seat 12', do: { key: { vis: 1, x: 1.6, hop: 0.8, tag: 'borrowed', tone: 'teal' } } },
        { t: 'It is back', p: 'So you can lend it again, as often as you like.', line: [7], out: 'seat 12', do: { key: { x: -1.8, hop: 0.8, tag: '' } } },
        { t: 'consuming: used up', p: 'Now he keeps it. After this line, <code>ticket</code> does not exist any more, and nobody can travel twice.', line: [3, 8], out: 'torn up', do: { key: { x: 1.8, hop: 1, tag: 'consumed', tone: 'red', vis: 0, wait: 0.3 }, ann: { tag: 'ticket (gone)', tone: 'grey' } } }
      ] },
      { tab: 'It closes by itself', code: sw`
struct Gate: ~Copyable {
    init() { print("opens") }
    deinit { print("closes") }
}
func work() {
    let gate = Gate()
    print("working")
    _ = consume gate
    print("coffee")
}
work()`, set: { ann: { vis: 0 }, ben: { vis: 0 }, gate: { vis: 1 }, bar: { vis: 1 } }, start: ['A struct with a deinit', 'If there is only one, it is clear when it ends.'], steps: [
        { t: 'Made', p: 'The gate opens.', line: [2, 6], out: 'opens', do: { bar: { rz: 1.4 } } },
        { t: 'In use', p: 'Nobody counts ropes here. There is nothing to count.', line: [7], out: 'working', do: { gate: { idle: 'bob' } } },
        { t: 'consume ends it', p: 'The value is finished, and <code>deinit</code> runs straight away. Without this line, it would happen at the end of the function.', line: [8], out: 'closes', do: { gate: { idle: '' }, bar: { rz: 0 } } },
        { t: 'Nothing was forgotten', p: 'That is what it is good for: files, connections, locks.', line: [9], out: 'coffee', do: {} }
      ] }
    ]
  });

  /* 13.2: who owns it now? */
  KTLAB.custom('who-owns', function (box) {
    var OPS = [['check(ticket)', 'borrowing', 'look'], ['change(&ticket)', 'inout', 'change'], ['tearUp(ticket)', 'consuming', 'take'], ['ticket = Ticket(seat: 7)', 'a new value', 'new']], line, alive, err, seen = {}, seat;
    var pre = el('div'), note = el('div', { class: 'kl-card' }), row = el('div', { class: 'kl-row' }), hold = el('div', { class: 'kl-big', style: 'border-radius:12px;padding:14px;text-align:center;font-size:19px' }), goals = KTLAB.goals(['Lend it twice in a row', 'Use it after it has been taken', 'Bring the name back to life with a new value']);
    function reset() { line = ['var ticket = Ticket(seat: 12)']; alive = true; err = 0; seat = 12; say('The name <code>ticket</code> owns the value. Choose what happens next.'); show(); }
    function say(t) { note.innerHTML = '<p>' + t + '</p>'; }
    function act(o) {
      if (err) reset(); line.push(o[0]);
      if (o[2] === 'new') { if (!alive) goals.done(2); alive = true; seat = 7; say('A <code>var</code> that is empty may be filled again. The compiler knows that there is something in it now.'); }
      else if (!alive) { err = line.length; goals.done(1); say('<b>\'ticket\' used after consume.</b> The value has moved to somebody else. The compiler sees this before anything runs.'); }
      else if (o[2] === 'look') { if (line[line.length - 2] === o[0]) goals.done(0); say('<b>borrowing</b>: the function looks at it and gives it back. You can go on using it.'); }
      else if (o[2] === 'change') { seat++; say('<b>inout</b>: the function gets it alone for a moment, may change it, and gives it back.'); }
      else { alive = false; say('<b>consuming</b>: the function keeps it. The name is empty now.'); }
      if (line.length > 7 && !err) line.splice(1, 1); show();
    }
    function show() { pre.innerHTML = ''; pre.appendChild(KTLAB.code('func check(_ t: borrowing Ticket)\nfunc change(_ t: inout Ticket)\nfunc tearUp(_ t: consuming Ticket)\n\n' + line.join('\n'), err ? { bad: [err + 4] } : { on: [line.length + 4] })); hold.textContent = alive ? 'ticket owns: seat ' + seat : 'ticket is empty'; hold.style.background = alive ? '#17807a' : '#6b6258'; hold.style.color = '#fff6e4'; }
    OPS.forEach(function (o) { row.appendChild(KTLAB.btn(o[0], function () { act(o); }, 'run')); }); row.appendChild(KTLAB.btn('Start again', reset));
    box.appendChild(row); box.appendChild(el('div', { class: 'kl-two' }, [pre, el('div', { style: 'display:grid;gap:10px;align-content:start' }, [hold, note, goals])])); reset();
  });

  KTINFO.sheet('span-map', {
    title: 'Span and InlineArray', c: 'teal', sub: 'Two tools for places where every step counts. Both are safe: a wrong index stops the program instead of reading strange memory.',
    blocks: [
      { cards: [
        { op: 'Array', c: 'mustard', title: 'Grows as you like', text: 'The elements lie on the heap. For nearly everything, this is the right one.', res: '`[Int]`' },
        { op: 'InlineArray', c: 'teal', title: 'A fixed number, right here', text: 'The size belongs to the type. The elements lie directly in the variable, without the heap.', res: '`[3 of Int]`' },
        { op: 'Span', c: 'plum', title: 'A window', text: 'Looks at memory that belongs to somebody else. It copies nothing and owns nothing.', res: '`list.span`' }
      ] },
      { table: [['Can grow', '✓', '✕', '✕'], ['Owns the elements', '✓', '✓', '✕'], ['Copied when assigned', 'only when written to', '✓ always, at once', 'only the window'], ['Checks the index', '✓', '✓', '✓'], ['May leave the function', '✓', '✓', '✕']], head: ['', 'Array', 'InlineArray', 'Span'], title: 'Side by side', c: 'lake' },
      { cols: [
        { code: sw`
var depths: [3 of Int] = [4, 7, 12]
depths[1] = 8
func total(_ s: Span<Int>) -> Int {
    var sum = 0
    for i in s.indices { sum += s[i] }
    return sum
}
let list = [4, 8, 12]
total(list.span)
total(depths.span)`, title: 'One function for both', marks: [[1, 'Exactly three numbers. A fourth one does not compile.'], [3, 'Takes a window, and does not care where the elements lie.'], [9, 'No copy, whatever the length.']] },
        { strip: [['A Span is a guest', 'It lives only as long as the memory it looks at.'], ['You cannot keep it', 'Not in a property, not in a closure for later.'], ['The compiler makes sure', '`a function cannot return a ~Escapable result`'], ['The reward', 'As fast as an unsafe pointer, without the danger.']], title: 'It cannot escape', c: 'rose' }
      ] },
      { path: [['Is it fast enough already?', 'Array', 'and you are done', 'mustard'], ['A small, fixed number, very often?', 'InlineArray', 'colours, coordinates, a 4 by 4 field', 'teal'], ['Looking at bytes from a file or the network?', 'Span', 'instead of `UnsafeBufferPointer`', 'plum'], ['Writing into it?', 'MutableSpan', '`list.mutableSpan`', 'persimmon']], title: 'When do I need this?' }
    ]
  });

  KTINFO.sheet('new-in-64', {
    title: 'New in Swift 6.4', c: 'persimmon', sub: 'Since September 2026. The compiler in this page is 6.3.3, so these parts are shown and not run.',
    blocks: [
      { cards: [
        { op: 'UniqueBox', c: 'teal', title: 'One owner on the heap', text: 'A value on the heap, without counting ropes. When the box ends, the value ends.', res: 'For large or recursive values' },
        { op: 'UniqueArray', c: 'persimmon', title: 'A list of single things', text: 'May hold noncopyable elements, which `Array` cannot do. In the module `Containers`.', res: 'Files, keys, connections' },
        { op: 'Ref, MutableRef', c: 'plum', title: 'Remember a place', text: 'A safe reference to one value inside something else, for a short time.', res: 'Instead of looking it up twice' },
        { op: 'Iterable', c: 'moss', title: 'A loop without copies', text: '`for` lends you each element instead of copying it. Also works with `Span`.', res: 'For noncopyable elements' }
      ] },
      { table: [['`await` inside `defer`', 'tidying up may take time', 'Chapters 2, 12'], ['`withTaskCancellationShield`', 'this part is finished, come what may', 'Chapter 12'], ['`@diagnose(…)`', 'warnings, switched for one declaration', 'Chapter 14'], ['`anyAppleOS 26`', 'one name instead of five in availability checks', 'Chapter 14'], ['`~Sendable`', 'this type must not travel between tasks', 'Chapter 12']], head: ['Small things', 'What for', 'More in'], title: 'What helps every day', c: 'lake' },
      { cols: [
        { strip: [['`swift --version`', 'shows what you have.'], ['`#if compiler(>=6.4)`', 'lets a file contain both ways.'], ['`// swift-tools-version: 6.4`', 'in `Package.swift`, when you need it.']], title: 'Do I have it?', c: 'mustard' },
        { path: [['Do you write apps?', 'You need little of it directly', 'but SwiftUI gets faster with it', 'teal'], ['Do you write for small chips or games?', 'Look at all of it', 'no heap, no counting', 'persimmon']], title: 'Who is it for?' }
      ] },
      { note: 'The direction is clear: Swift stays easy at the start, and gives you more control where you ask for it.' }
    ]
  });

  /* 13.5: the copy counter */
  KTLAB.custom('copy-counter', function (box) {
    var V = [
      { t: 'A second owner in the loop', code: sw`
var log: [Int] = []
for i in 0..<n {
    let backup = log
    log.append(i)
    use(backup)
}`, f: function (n) { return n * (n - 1) / 2; }, bad: [3], why: 'In every round there are two owners, so each <code>append</code> copies the whole list.' },
      { t: 'Only one owner', code: sw`
var log: [Int] = []
for i in 0..<n {
    log.append(i)
}
let backup = log`, f: function (n) { return n > 1 ? Math.pow(2, Math.ceil(Math.log2(n))) - 1 : 0; }, why: 'Now and then the list needs a larger place and moves there. Because it doubles each time, that adds up to very little.' },
      { t: 'With reserveCapacity', code: sw`
var log: [Int] = []
log.reserveCapacity(n)
for i in 0..<n {
    log.append(i)
}`, f: function () { return 0; }, why: 'The place is large enough from the start. Nothing ever moves.' },
      { t: 'result = result + [i]', code: sw`
var log: [Int] = []
for i in 0..<n {
    log = log + [i]
}`, f: function (n) { return n * (n - 1) / 2; }, bad: [3], why: 'Looks harmless, and builds a whole new list in every round. Write <code>append</code> or <code>+=</code>.' }
    ], N = [10, 100, 1000, 10000], k = 0, m = 1, seen = {}, bars = el('div', { style: 'display:grid;gap:8px' }), pre = el('div'), note = el('div', { class: 'kl-card' }), goals = KTLAB.goals(['Look at all four versions', 'Find out what 10,000 elements cost in the worst one']);
    var seg = KTLAB.seg(['Version 1', 'Version 2', 'Version 3', 'Version 4'], function (i) { k = i; show(); }), size = KTLAB.seg(N.map(function (n) { return 'n = ' + n.toLocaleString('en-US'); }), function (i) { m = i; show(); });
    function show() {
      seg.set(k); size.set(m); seen[k] = 1; if (Object.keys(seen).length > 3) goals.done(0); if (m === 3 && V[k].bad) goals.done(1);
      var n = N[m], max = n * (n - 1) / 2; bars.innerHTML = '';
      V.forEach(function (v, i) { var c = v.f(n); bars.appendChild(el('div', { style: 'display:grid;gap:3px;opacity:' + (i === k ? 1 : .6) }, [el('span', { style: 'font-weight:' + (i === k ? 700 : 400), text: v.t + ': ' + Math.round(c).toLocaleString('en-US') + ' copied' }), el('div', { style: 'height:16px;border-radius:8px;background:#dbc89f;overflow:hidden' }, [el('div', { style: 'height:100%;width:' + (c ? Math.max(0.6, c / max * 100) : 0) + '%;background:' + (v.bad ? '#b3402a' : '#17807a') + ';transition:width .4s' })])])); });
      pre.innerHTML = ''; pre.appendChild(KTLAB.code(V[k].code, { bad: V[k].bad || [] })); note.innerHTML = '<p>' + V[k].why + (V[k].bad && m > 1 ? ' With ' + n.toLocaleString('en-US') + ' elements, that is about ' + (max >= 1e6 ? Math.round(max / 1e6) + ' million' : Math.round(max / 1000) + ' thousand') + ' copied numbers.' : '') + '</p>';
    }
    box.appendChild(el('div', { class: 'kl-row' }, [seg, size])); box.appendChild(el('div', { class: 'kl-two' }, [el('div', { style: 'display:grid;gap:10px;align-content:start' }, [pre, note]), el('div', { style: 'display:grid;gap:12px;align-content:start' }, [bars, goals])])); show();
  });
})();
