/* Chapter 7: Collections */
(function () {
  'use strict';
  /* 7.1: the array bench */
  KTLAB.custom('array-bench', function (box) {
    var a, moves = 0, log, dead, bench = el('div', { style: 'display:flex;flex-wrap:wrap;gap:8px;min-height:86px;align-items:end' }), pre = el('div'), note = el('div', { class: 'kl-card' }), C = ['#17807a', '#d9622b', '#7a4b78', '#c98a16', '#3f7fb3', '#5f8a2e', '#c4677a'], pool = ['Osprey', 'Gull', 'Skua', 'Puffin', 'Eider'], used = 0;
    var goals = KTLAB.goals(['Put a boat at the very front', 'Remove one from the middle', 'Ask for a place that does not exist']);
    function reset() { a = [['Heron', 0], ['Tern', 1], ['Wren', 2]]; used = 0; log = ['var boats = ["Heron", "Tern", "Wren"]']; dead = false; say('Every boat has a place, and the places start at 0.'); show(); }
    function say(t) { note.innerHTML = '<p>' + t + '</p>'; }
    function next() { return [pool[used % 5], (used++ + 3) % 7]; }
    function act(line, fn, why) { if (dead) reset(); fn(); log.push(line); if (log.length > 5) log.splice(1, 1); say(why); show(); }
    function show() {
      bench.innerHTML = '';
      a.forEach(function (b, i) { bench.appendChild(el('div', { style: 'display:grid;gap:4px;justify-items:center' }, [el('b', { style: 'background:' + C[b[1]] + ';color:#fff6e4;border-radius:10px;padding:12px 14px', text: b[0] }), el('small', { text: String(i) })])); });
      if (!a.length) bench.appendChild(el('span', { text: 'The array is empty: []' }));
      pre.innerHTML = ''; pre.appendChild(KTLAB.code(log.join('\n') + '\nprint(boats.count)' + (dead ? '' : '     // ' + a.length), dead ? { bad: [log.length] } : { on: [log.length] }));
    }
    var row = el('div', { class: 'kl-row' }, [
      KTLAB.btn('append', function () { var b = next(); act('boats.append("' + b[0] + '")', function () { a.push(b); }, 'At the end nobody has to move. That is quick, however long the list is.'); }, 'run'),
      KTLAB.btn('insert at 0', function () { var b = next(), n = dead ? 3 : a.length; act('boats.insert("' + b[0] + '", at: 0)', function () { a.unshift(b); }, 'All the others move one place to the right: ' + n + ' moves. In a long list you notice that.'); goals.done(0); }, 'run'),
      KTLAB.btn('remove at 1', function () { if (!dead && a.length < 2) return crash('boats.remove(at: 1)'); act('boats.remove(at: 1)', function () { a.splice(1, 1); }, 'Those behind it close the gap. Their numbers are now one smaller.'); goals.done(1); }, 'run'),
      KTLAB.btn('removeLast', function () { if (!dead && !a.length) return crash('boats.removeLast()'); act('boats.removeLast()', function () { a.pop(); }, 'The last one goes. Nobody else has to move.'); }, 'run'),
      KTLAB.btn('read [9]', function () { if (dead) reset(); crash('print(boats[9])'); }, 'run'),
      KTLAB.btn('Start again', reset)
    ]);
    function crash(line) { if (dead) reset(); log.push(line); dead = true; goals.done(2); show(); say('<b>Fatal error: Index out of range.</b> This place does not exist, and the program stops. Ask first with <code>boats.indices.contains(9)</code>, or use <code>first</code> and <code>last</code>, which give an optional.'); }
    box.appendChild(bench); box.appendChild(row); box.appendChild(el('div', { class: 'kl-two' }, [pre, el('div', { style: 'display:grid;gap:10px;align-content:start' }, [note, goals])])); reset();
  });

  /* 7.2: dictionary explorer */
  KTLAB.custom('dictionary-explorer', function (box) {
    var d = { Heron: 4, Tern: 2 }, form = 0, shelf = el('div', { class: 'kl-row', style: 'min-height:64px;align-items:center' }), pre = el('div'), out = el('pre', { class: 'kl-out' }), note = el('div', { class: 'kl-card' }), key = 'Heron';
    var goals = KTLAB.goals(['Get a <code>nil</code>', 'Count a boat that is not there yet', 'Remove a boat with <code>nil</code>']);
    var F = [['boats[key]', 'Read'], ['boats[key, default: 0]', 'Read with a spare value'], ['boats[key] = 9', 'Write'], ['boats[key, default: 0] += 1', 'Count'], ['boats[key] = nil', 'Remove']];
    var keys = KTLAB.seg(['Heron', 'Tern', 'Osprey'], function (i, k) { key = k; keys.set(i); preview(); }), forms = KTLAB.seg(F.map(function (f) { return f[1]; }), function (i) { form = i; preview(); });
    function line() { return F[form][0].replace('key', '"' + key + '"'); }
    function preview() { forms.set(form); keys.set(['Heron', 'Tern', 'Osprey'].indexOf(key)); pre.innerHTML = ''; pre.appendChild(KTLAB.code('var boats = [' + (Object.keys(d).map(function (k) { return '"' + k + '": ' + d[k]; }).join(', ') || ':') + ']\n' + (form < 2 ? 'print(' + line() + (form ? '' : ' as Any') + ')' : line()))); shelf.innerHTML = ''; Object.keys(d).forEach(function (k) { shelf.appendChild(el('span', { class: 'kl-pick mono' + (k === key ? ' good' : ''), text: k + ' → ' + d[k] })); }); if (!Object.keys(d).length) shelf.appendChild(el('span', { text: 'Empty: [:]' })); }
    function run() {
      var has = key in d, old = d[key], t;
      if (form === 0) { out.textContent = has ? 'Optional(' + old + ')' : 'nil'; t = has ? 'You always get an optional, because the key could be missing.' : 'No such key, no crash: just <code>nil</code>. An array would have stopped the program.'; if (!has) goals.done(0); }
      if (form === 1) { out.textContent = String(has ? old : 0); t = has ? 'A plain Int. The spare value was not needed.' : 'The spare value steps in. The dictionary itself is not changed.'; }
      if (form === 2) { d[key] = 9; out.textContent = '(nothing printed)'; t = has ? 'The key exists, so its value is replaced.' : 'A new key is added.'; }
      if (form === 3) { d[key] = (has ? old : 0) + 1; out.textContent = '(nothing printed)'; t = has ? 'One more.' : 'It starts at 0 and then gets 1. This one line counts everything.'; if (!has) goals.done(1); }
      if (form === 4) { delete d[key]; out.textContent = '(nothing printed)'; t = has ? 'Setting <code>nil</code> removes the key and its value.' : 'It was not there. Nothing happens.'; if (has) goals.done(2); }
      preview(); note.innerHTML = '<p>' + t + '</p>';
    }
    note.innerHTML = '<p>Choose a boat and what you want to do. Then press Run.</p>'; out.textContent = ' ';
    box.appendChild(keys); box.appendChild(forms); box.appendChild(shelf);
    box.appendChild(el('div', { class: 'kl-two' }, [el('div', { style: 'display:grid;gap:10px;align-content:start' }, [pre, out, el('div', { class: 'kl-row' }, [KTLAB.btn('Run', run, 'run')])]), el('div', { style: 'display:grid;gap:10px;align-content:start' }, [note, goals])]));
    preview();
  });

  KTINFO.sheet('set-map', {
    title: 'Two sets together', c: 'plum', sub: 'Example: `a = [1, 2, 3, 4]` boats in the north, `b = [3, 4, 5]` boats with a sail.',
    blocks: [
      { cards: [
        { op: 'a.union(b)', c: 'teal', title: 'Everything', text: 'In one of the two, or in both. Each one only once.', res: '`[1, 2, 3, 4, 5]`' },
        { op: 'a.intersection(b)', c: 'persimmon', title: 'What both have', text: 'Boats in the north that also have a sail.', res: '`[3, 4]`' },
        { op: 'a.subtracting(b)', c: 'plum', title: 'Only the first', text: 'In the north, but without a sail. The order matters here.', res: '`[1, 2]`' },
        { op: 'symmetricDifference', c: 'mustard', title: 'Not in both', text: 'What only one of the two sides has.', res: '`[1, 2, 5]`' }
      ] },
      { cols: [
        { table: [['`a.contains(3)`', 'Is it in there? Very quick, however large the set is.'], ['`a.isSubset(of: b)`', 'Is all of a also in b?'], ['`a.isSuperset(of: b)`', 'The other way round.'], ['`a.isDisjoint(with: b)`', 'Do they have nothing in common?'], ['`a == b`', 'The same members? The order does not count.']], head: ['Question', 'Meaning'], title: 'Asking', c: 'lake' },
        { table: [['Order', '✓ stays', '✕ none', '✕ none'], ['Twice the same', '✓ allowed', '✕ only once', '✕ keys once'], ['Finding', 'looks at each one', 'at once', 'at once by the key'], ['Access', 'by number', 'is it there?', 'by the key'], ['Elements need', 'nothing', '`Hashable`', '`Hashable` keys']], head: ['', 'Array', 'Set', 'Dictionary'], title: 'Which collection?', c: 'teal' }
      ] },
      { code: sw`
let raw = [5, 3, 5, 1, 3]
Set(raw).count
Set(raw).sorted()
var seen = Set<Int>()
raw.filter { seen.insert($0).inserted }`, title: 'Removing duplicates', marks: [[2, '`3`: only the different ones are left.'], [3, '`[1, 3, 5]`: sorted again, because a set has no order.'], [5, '`[5, 3, 1]`: `insert` tells you whether it was new. The first order survives.']] },
      { note: 'If you keep asking “is this one already in the list?”, you want a set.' }
    ]
  });

  /* 7.4: a chart copied only when marked */
  KT3D.lab('cow-chart-3d', {
    set: 'boathouse', view: { dist: 10.3, y: 1.05, z: 0.5, pitch: 0.3 },
    actors: {
      stand: ['board', { x: 0, z: 0.1, s: 1.05, info: ['The memory', 'Here lie the elements themselves.'] }],
      c1: ['t_chart', { x: 0, y: 0.78, z: 0.24, s: 1.75, tint: 'cream', vis: 0, info: ['The storage', 'One piece of memory. As long as nobody writes, several arrays may share it.'] }],
      stand2: ['board', { x: 3.0, z: 0.1, s: 1.05, vis: 0 }],
      c2: ['t_chart', { x: 0, y: 0.78, z: 0.24, s: 1.75, tint: 'mustard', vis: 0 }],
      mark: ['t_star', { x: 3.35, y: 1.2, z: 0.42, s: 0.6, tint: 'red', vis: 0 }],
      ann: ['ann', { x: -2.5, z: 0.7, s: 1.05, ry: 0.5, tag: 'a', tone: 'teal', vis: 0 }],
      ben: ['ben', { x: 1.6, z: 1.3, s: 1.05, ry: -0.5, tag: 'b', tone: 'persimmon', vis: 0 }],
      l1: ['link', { a: 'ann', b: 'stand', y: 1.1, tint: 'teal', vis: 0 }], l2: ['link', { a: 'ben', b: 'stand', y: 1.1, tint: 'persimmon', vis: 0 }], l3: ['link', { a: 'ben', b: 'stand2', y: 1.1, tint: 'persimmon', vis: 0 }]
    },
    scenes: [
      { tab: 'Copy on write', code: sw`
let a = [3, 7, 12]
var b = a
print(b.count)
b.append(9)
b.append(5)
print(a.count, b.count)`, start: ['An empty board', 'An array is a value: every name has its own. But when is the copy really made?'], steps: [
        { t: 'a hangs up a chart', p: 'The three numbers lie in memory once.', line: [1], do: { ann: { vis: 1 }, c1: { vis: 1, hop: 0.5, tag: '[3, 7, 12]', tone: 'dark' }, l1: { vis: 1 } } },
        { t: 'b = a: nothing is copied', p: 'Both look at the same chart. Even with a million numbers this takes no time.', line: [2], do: { ben: { vis: 1 }, l2: { vis: 1 } } },
        { t: 'Reading is free as well', p: 'As long as everybody only looks, one chart is enough.', line: [3], out: '3', do: { ben: { idle: 'bob' } } },
        { t: 'b wants to write', p: 'Swift sees: two people use this chart. <b>Now</b> it makes the copy, and b writes on its own.', line: [4], do: { ben: { idle: '', x: 1.3 }, stand2: { vis: 1 }, c2: { vis: 1, x: 3.0, hop: 0.8, tag: '[3, 7, 12, 9]', tone: 'mustard' }, l2: { vis: 0 }, l3: { vis: 1 }, mark: { vis: 1, wait: 0.6 } } },
        { t: 'Writing again costs nothing', p: 'b is now the only one with this chart, so there is no reason to copy.', line: [5], do: { c2: { tag: '[3, 7, 12, 9, 5]' }, mark: { hop: 0.4 } } },
        { t: 'Two values, as promised', p: 'From outside it looked all the time as if there had been two copies from the start.', line: [6], out: '3 5', do: { ann: { idle: 'bob' } } }
      ] },
      { tab: 'The trap in a loop', loose: true, code: sw`
var log = [0]
for i in 1...3 {
    let backup = log
    log.append(i)
    print(backup.count, log.count)
}`, set: { ann: { vis: 1, tag: 'log' }, c1: { vis: 1, tag: '[0]', tone: 'dark' }, l1: { vis: 1 }, ben: { tag: 'backup' } }, start: ['A second owner in every round', 'This loop looks harmless.'], steps: [
        { t: 'A second one looks at the chart', p: '<code>backup</code> costs nothing, so far.', line: [3], do: { ben: { vis: 1 }, l2: { vis: 1 } } },
        { t: 'The write has to copy everything', p: 'Two owners, so <code>append</code> makes a full copy first.', line: [4], do: { stand2: { vis: 1 }, c2: { vis: 1, x: 3.0, hop: 0.8, tag: '[0, 1]', tone: 'mustard' }, mark: { vis: 1, wait: 0.6 } }, pop: ['red', 'A full copy in every round', 'With 10,000 elements and 10,000 rounds, that is 100 million copies. Take the second owner out of the loop, or make the copy once.', 0, 'Back to one owner'] }
      ] }
    ]
  });

  KTINFO.sheet('sequence-family', {
    title: 'The family behind for … in', c: 'moss', sub: 'Every member can do what the one above can do, and a little more.',
    blocks: [
      { flow: [['Sequence', 'Gives one after the other. Maybe only once.', null, 'teal'], ['Collection', 'Has places. You can walk through it again and count.', null, 'lake'], ['Bidirectional​Collection', 'Can also go backwards: `last`, `reversed()`.', null, 'plum'], ['RandomAccess​Collection', 'Jumps to any place at once.', null, 'persimmon']], title: 'From “one after the other” to “jump anywhere”', c: 'moss' },
      { cols: [
        { table: [['`stride(…)`', 'Sequence'], ['`Set`, `Dictionary`', 'Collection'], ['`String`', 'Bidirectional…'], ['`Array`, `Range<Int>`', 'RandomAccess…'], ['`list.lazy.map`', 'the same as `list`']], head: ['Type', 'Highest level'], title: 'Who is where?', c: 'lake' },
        { code: sw`
var it = [4, 7].makeIterator()
while let n = it.next() {
    print(n)
}
struct Countdown: Sequence, IteratorProtocol {
    var n: Int
    mutating func next() -> Int? {
        if n == 0 { return nil }
        defer { n -= 1 }
        return n
    }
}`, title: 'What for really does', marks: [[1, '`for` asks the sequence for an iterator.'], [2, 'It asks for the next one until it gets `nil`.'], [5, 'Your own sequence: one method is enough, and you get `map`, `filter` and `reduce` as a present.']] }
      ] },
      { cards: [
        { op: 'sequence(first:​next:)', c: 'mustard', title: 'Without a type', text: 'Say how it begins and how to get from one to the next.', res: '`sequence(first: 1) { $0 * 2 }`' },
        { op: 'Four things', c: 'rose', title: 'Your own collection', text: 'You need `startIndex`, `endIndex`, `index(after:)` and `subscript`.', res: 'Then `count`, `first` and `isEmpty` work' },
        { op: 'some Sequence<Int>', c: 'teal', title: 'As a parameter', text: 'Ask for the least you need. Then arrays, sets and ranges all fit.', res: 'more in Chapter 9' }
      ] },
      { note: 'If you only need to walk through once, ask for a `Sequence`. If you need `count` or two rounds, ask for a `Collection`.' }
    ]
  });

  /* 7.6: lazy and eager lines */
  (function () {
    var A = {
      belt1: ['belt', { x: -2.4, z: 0.9, s: 1.0 }], belt2: ['belt', { x: -0.4, z: 0.9, s: 1.0 }], belt3: ['belt', { x: 1.6, z: 0.9, s: 1.0 }],
      mapper: ['machine', { x: -1.2, z: -0.35, s: 0.95, tag: 'map: × 10', tone: 'plum', info: ['map', 'It tells you each time it works.'] }],
      find: ['bot', { x: 3.5, z: 0.6, s: 0.95, ry: -0.6, tag: 'first: > 50 ?', tone: 'teal', info: ['first(where:)', 'It wants one piece. After that it goes home.'] }]
    };
    [3, 8, 5, 9].forEach(function (n, i) { A['p' + n] = [['t_sack', 't_barrel'][i % 2], { x: -4.9 + i * 0.6, y: 0, z: 2.0, s: 0.62, tint: ['persimmon', 'teal', 'mustard', 'plum'][i], tag: String(n), tone: ['persimmon', 'teal', 'mustard', 'plum'][i] }]; });
    KT3D.lab('lazy-line-3d', {
      set: 'quay', view: { dist: 10.9, y: 0.95, z: 0.7, pitch: 0.34, x: -0.4 }, actors: A,
      scenes: [
        { tab: 'Eager', code: sw`
let crates = [3, 8, 5, 9]
let first = crates
    .map { n -> Int in print("map \(n)"); return n * 10 }
    .first { $0 > 50 }
print("found \(first ?? 0)")`, start: ['Everything first', 'Wanted: the first crate over 50. The machine works on all of them before anybody looks.'], steps: [
          { t: 'All through the machine', p: 'The first station finishes its whole list.', line: [3], out: 'map 3\nmap 8\nmap 5\nmap 9', do: { p3: { x: 0.0, y: 0.7, z: 0.9, tag: '30' }, p8: { x: 0.65, y: 0.7, z: 0.9, tag: '80' }, p5: { x: 1.3, y: 0.7, z: 0.9, tag: '50' }, p9: { x: 1.95, y: 0.7, z: 0.9, tag: '90' }, mapper: { idle: 'shake' } } },
          { t: 'Then the search', p: '30 is no good. 80 fits.', line: [4], do: { mapper: { idle: '' }, p3: { y: 0, z: 2.2, x: 0, hop: 0.4 }, p8: { x: 2.7, y: 0.9, z: 1.2, hop: 0.5, idle: 'bob' }, find: { arm: [2.2, 0], eye: 'green' } } },
          { t: 'Found, but two were for nothing', p: '5 and 9 went through the machine, and nobody ever looked at them.', line: [5], out: 'found 80', do: { p5: { idle: 'shake' }, p9: { idle: 'shake' } } }
        ] },
        { tab: 'Lazy', code: sw`
let crates = [3, 8, 5, 9]
let first = crates.lazy
    .map { n -> Int in print("map \(n)"); return n * 10 }
    .first { $0 > 50 }
print("found \(first ?? 0)")`, start: ['One at a time', 'Only one word is new: <code>.lazy</code>. Now each piece goes down the whole line before the next one starts.'], steps: [
          { t: 'The 3 goes all the way', p: 'Changed, looked at, not wanted.', line: [3, 4], out: 'map 3', do: { p3: { x: 2.4, y: 0.7, z: 0.9, tag: '30' }, find: { idle: 'nod' } } },
          { t: 'Then the 8', p: 'Changed, looked at: that is the one.', line: [3, 4], out: 'map 8', do: { p3: { y: 0, z: 2.2, x: 1.2, hop: 0.4 }, p8: { x: 2.7, y: 0.9, z: 1.2, tag: '80', idle: 'bob' }, find: { idle: '', arm: [2.2, 0], eye: 'green' } } },
          { t: 'Everybody stops', p: '5 and 9 never left their place. Half the work.', line: [5], out: 'found 80', do: { p5: { idle: 'glow' }, p9: { idle: 'glow' } } }
        ] },
        { tab: 'The price', code: sw`
var runs = 0
let doubled = [3, 8].lazy.map { n -> Int in runs += 1; return n * 2 }
print(runs)
print(doubled.reduce(0, +), runs)
print(doubled.reduce(0, +), runs)`, set: { p5: { vis: 0 }, p9: { vis: 0 }, find: { tag: 'reduce' }, mapper: { tag: 'map: × 2' } }, start: ['It keeps no result', 'A lazy line remembers what to do, not what came out.'], steps: [
          { t: 'Nothing has happened yet', p: 'You only have the recipe.', line: [2, 3], out: '0', do: { mapper: { idle: '' } } },
          { t: 'The first walk', p: 'Now the machine works, twice.', line: [4], out: '22 2', do: { mapper: { idle: 'shake' }, p3: { x: 1.4, y: 0.7, z: 0.9, tag: '6' }, p8: { x: 2.2, y: 0.7, z: 0.9, tag: '16' } } },
          { t: 'The second walk', p: 'Everything again from the beginning: 4 runs. If you need a result more than once, make a real array with <code>Array(…)</code>.', line: [5], out: '22 4', do: { p3: { hop: 0.6 }, p8: { hop: 0.6 } }, pop: ['gold', 'Twice the work', 'Lazy pays off when you stop early, not when you come back.'] }
        ] }
      ]
    });
  })();

  /* 7.7: sort it */
  KTLAB.custom('sort-it', function (box) {
    var B = [['Tern', 2, 'Oslo'], ['Heron', 4, 'Bergen'], ['Osprey', 2, 'Bergen'], ['Gull', 4, 'Oslo']], RULE = [
      ['{ $0.seats < $1.seats }', function (a, b) { return a[1] < b[1]; }, 'Few seats first. Tern and Osprey have the same number, and they keep the order they had before.'],
      ['{ $0.seats > $1.seats }', function (a, b) { return a[1] > b[1]; }, 'Many seats first. The sign turned round, and that is all.'],
      ['{ $0.name < $1.name }', function (a, b) { return a[0] < b[0]; }, 'By the alphabet.'],
      ['{ ($0.port, $0.name) < ($1.port, $1.name) }', function (a, b) { return a[2] !== b[2] ? a[2] < b[2] : a[0] < b[0]; }, 'A tuple compares the first part. Only if it is equal does the second one decide.'],
      ['{ ($1.seats, $0.name) < ($0.seats, $1.name) }', function (a, b) { return b[1] !== a[1] ? b[1] < a[1] : a[0] < b[0]; }, 'Many seats first, then by name. For “the other way round”, swap <code>$0</code> and <code>$1</code> in this part only.']
    ];
    var TASK = [['Sort by the number of seats, fewest first', 0], ['Sort by harbour, and inside a harbour by name', 3], ['Most seats first, equal ones by name', 4]], done = {}, t = 0, list = el('div', { style: 'display:grid;gap:7px' }), note = el('div', { class: 'kl-card' }), goals = KTLAB.goals(TASK.map(function (x) { return x[0]; })), pre = el('div'), row = el('div', { style: 'display:grid;gap:7px' });
    function draw(arr) { list.innerHTML = ''; arr.forEach(function (b, i) { list.appendChild(el('div', { class: 'kl-pick', style: 'display:grid;grid-template-columns:28px 1fr 1fr 1fr;gap:8px;cursor:default' }, [el('small', { text: String(i) }), el('b', { text: b[0] }), el('span', { text: b[1] + ' seats' }), el('span', { text: b[2] })])); }); }
    RULE.forEach(function (r, i) { row.appendChild(el('button', { type: 'button', class: 'kl-pick mono', text: r[0], onclick: function () {
      var arr = B.map(function (x, k) { return [x, k]; }).sort(function (p, q) { return r[1](p[0], q[0]) ? -1 : r[1](q[0], p[0]) ? 1 : p[1] - q[1]; }).map(function (x) { return x[0]; });
      [].forEach.call(row.children, function (b, k) { b.classList.toggle('good', k === i); }); draw(arr); pre.innerHTML = ''; pre.appendChild(KTLAB.code('let sorted = boats.sorted ' + r[0]));
      TASK.forEach(function (x, k) { if (x[1] === i) goals.done(k); }); note.innerHTML = '<p>' + r[2] + '</p>';
    } })); });
    note.innerHTML = '<p>The rule answers one question: does the first one belong <b>in front of</b> the second one? Choose a rule and watch the list.</p>'; pre.appendChild(KTLAB.code('let sorted = boats.sorted { … }')); draw(B);
    box.appendChild(el('div', { class: 'kl-two' }, [el('div', { style: 'display:grid;gap:10px;align-content:start' }, [list, pre]), el('div', { style: 'display:grid;gap:10px;align-content:start' }, [row, note, goals])]));
  });
})();
