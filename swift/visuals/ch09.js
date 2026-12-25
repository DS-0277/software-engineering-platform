/* Chapter 9: Generics */
(function () {
  'use strict';
  /* 9.1: the type slot machine */
  KTLAB.custom('type-slots', function (box) {
    var V = [['3', 'Int'], ['"Heron"', 'String'], ['2.5', 'Double'], ['true', 'Bool']], a = 0, b = 0, seen = {}, F = [
      ['pair', 'func pair<T>(_ a: T, _ b: T) -> [T] { [a, b] }', function (x, y) { return x[1] === y[1] ? { T: x[1], type: '[' + x[1] + ']', out: '[' + x[0] + ', ' + y[0] + ']' } : /Int|Double/.test(x[1]) && /Int|Double/.test(y[1]) ? { T: 'Double', type: '[Double]', out: '[' + [x, y].map(function (v) { return v[1] === 'Int' ? v[0] + '.0' : v[0]; }).join(', ') + ']', adapt: 1 } : null; }],
      ['both', 'func both<A, B>(_ a: A, _ b: B) -> (A, B) { (a, b) }', function (x, y) { return { T: x[1] + ', ' + y[1], type: '(' + x[1] + ', ' + y[1] + ')', out: '(' + x[0] + ', ' + y[0] + ')' }; }]
    ], f = 0;
    // the order in which the compiler names the two types
    var ORDER = { 'Int,String': "'String' vs. 'Int'", 'Int,Bool': "'Bool' vs. 'Int'", 'String,Int': "'Int' vs. 'String'", 'String,Double': "'String' vs. 'Double'", 'String,Bool': "'Bool' vs. 'String'", 'Double,String': "'String' vs. 'Double'", 'Double,Bool': "'Bool' vs. 'Double'", 'Bool,Int': "'Int' vs. 'Bool'", 'Bool,String': "'String' vs. 'Bool'", 'Bool,Double': "'Bool' vs. 'Double'" };
    var reel = el('div', { style: 'display:flex;gap:10px;justify-content:center;padding:14px;border-radius:14px;background:#5a3b25;flex-wrap:wrap' }), pre = el('div'), out = el('pre', { class: 'kl-out' }), note = el('div', { class: 'kl-card' }), goals = KTLAB.goals(['Fill the gap with two different types', 'Make the compiler say no', 'Use the function that takes two types']);
    var funcs = KTLAB.seg(['one gap: pair', 'two gaps: both'], function (i) { f = i; if (i) goals.done(2); show(); }), names = V.map(function (v) { return v[0]; });
    var sa = KTLAB.seg(names, function (i) { a = i; show(); }, true), sb = KTLAB.seg(names, function (i) { b = i; show(); }, true);
    function show() {
      var r = F[f][2](V[a], V[b]); funcs.set(f); sa.set(a); sb.set(b); if (r && !f && !r.adapt) { seen[r.T] = 1; if (Object.keys(seen).length > 1) goals.done(0); } if (!r) goals.done(1);
      reel.innerHTML = ''; (f ? ['A', 'B'] : ['T']).forEach(function (n, i) { reel.appendChild(el('div', { style: 'background:#f2e2c4;color:#3a2518;border-radius:10px;padding:10px 18px;text-align:center;min-width:110px' }, [el('small', { text: n + ' is' }), el('div', { style: 'font:700 22px ui-monospace,monospace', text: r ? r.T.split(', ')[i] : '? ? ?' })])); });
      pre.innerHTML = ''; pre.appendChild(KTLAB.code(F[f][1] + '\nlet r = ' + F[f][0] + '(' + V[a][0] + ', ' + V[b][0] + ')\nprint(r)     // ' + (r ? r.type : ''), r ? {} : { bad: [2] }));
      out.classList.toggle('bad', !r); out.textContent = r ? r.out : "error: conflicting arguments to generic parameter 'T' (" + ORDER[[V[a][1], V[b][1]].join()] + ")";
      note.innerHTML = '<p>' + (!r ? 'The same letter means the same type. One gap cannot be filled in two ways.' : r.adapt ? 'A surprise: a number written in the code may still become a <code>Double</code>, so both fit. With two finished constants it would be an error.' : f ? 'Two letters, two gaps. They may be filled differently, or the same.' : 'The gap <code>T</code> is filled by the values. The result keeps the exact type: <code>' + r.type + '</code>, not “a list of anything”.') + '</p>';
    }
    box.appendChild(funcs); box.appendChild(reel);
    box.appendChild(el('div', { class: 'kl-two' }, [el('div', { style: 'display:grid;gap:10px;align-content:start' }, [el('div', { class: 'kl-row' }, [el('b', { text: 'a:' }), sa]), el('div', { class: 'kl-row' }, [el('b', { text: 'b:' }), sb]), pre, out]), el('div', { style: 'display:grid;gap:10px;align-content:start' }, [note, goals])])); show();
  });

  KTINFO.sheet('where-clause', {
    title: 'What may T be?', c: 'plum', sub: 'Without a condition you can do almost nothing with a T. Each condition opens a door for you, and closes one for the caller.',
    blocks: [
      { cards: [
        { op: '<T>', c: 'grey', title: 'Anything', text: 'You may keep it, pass it on and put it in a list. No comparing, no adding.', res: 'Allowed: `let x = value`' },
        { op: '<T: Equatable>', c: 'teal', title: 'Can be equal', text: 'Now `==` works, and `contains`.', res: 'Allowed: `a == b`' },
        { op: '<T: Comparable>', c: 'lake', title: 'Can be larger', text: 'Now `<`, `max()` and `sorted()` work. `Equatable` is included.', res: 'Allowed: `a > b`' },
        { op: '<T: Numeric>', c: 'persimmon', title: 'Can be calculated', text: 'Now `+`, `-` and `*` work, but not `/`.', res: 'Allowed: `a * b`' }
      ] },
      { code: sw`
func allSame<C: Collection>(_ list: C) -> Bool
where C.Element: Equatable {
    list.allSatisfy { $0 == list.first }
}
extension Array where Element == String {
    var longest: Int { map(\.count).max() ?? 0 }
}
extension Stack: Equatable where Element: Equatable {}`, title: 'Where can a condition stand?', marks: [[1, 'At the letter: `C` must be a collection.'], [2, 'After `where`: what is <b>inside</b> it must be comparable with `==`.'], [5, '`==` instead of `:` means exactly this type.'], [8, 'A stack can be compared if its elements can. This is called conditional conformance.']] },
      { cols: [
        { table: [['`T: Comparable`', 'follows this protocol'], ['`T: Boat`', 'is this class or a child of it'], ['`T == Int`', 'is exactly this type'], ['`T: Named & Priced`', 'has both abilities'], ['`C.Element: Hashable`', 'what is inside has the ability']], head: ['You write', 'It means'], title: 'Small signs', c: 'lake' },
        { strip: [['The body needs `<`', 'Write `Comparable`, not `Numeric`.'], ['The body only walks through', 'Take `Sequence`, not `Array`.'], ['You delete a line', 'Look whether the condition is still needed.']], title: 'Ask for as little as you can', c: 'moss' }
      ] },
      { note: 'The compiler tells you which condition is missing: `binary operator \'>\' cannot be applied to two \'T\' operands` means that you need `Comparable`.' }
    ]
  });

  /* 9.3: simplify the signature */
  KTLAB.custom('simplify-signature', function (box) {
    var LV = [
      { code: 'func total<C>(_ list: C) -> Int\nwhere C: Collection, C.Element == Int {\n    list.reduce(0, +)\n}', opt: [['func total(_ list: some Collection<Int>) -> Int {\n    list.reduce(0, +)\n}', 1], ['func total(_ list: Collection) -> Int {\n    list.reduce(0, +)\n}', 0, 'Here it is missing what is inside. Then <code>+</code> does not know what to add.'], ['func total(_ list: any Collection) -> Int {\n    list.reduce(0, +)\n}', 0, 'A box, and still nobody knows that there are Ints inside.']], why: '<code>some</code> replaces the letter, and <code>&lt;Int&gt;</code> replaces the whole <code>where</code> line.' },
      { code: 'func names<S: Sequence>(_ boats: S) -> [String]\nwhere S.Element == Boat {\n    boats.map(\\.name)\n}', opt: [['func names(_ boats: [Boat]) -> [String] {\n    boats.map(\\.name)\n}', 0, 'Short, but now a <code>Set</code> no longer fits. The old version accepted it.'], ['func names(_ boats: some Sequence<Boat>) -> [String] {\n    boats.map(\\.name)\n}', 1], ['func names(_ boats: some Boat) -> [String] {\n    boats.map(\\.name)\n}', 0, 'That would be one boat, not a row of them.']], why: 'It only walks through once, so <code>Sequence</code> is enough. Everybody who has boats in some order may call it.' },
      { code: 'func merge<A: Sequence, B: Sequence>(_ a: A, _ b: B) -> [Int]\nwhere A.Element == Int, B.Element == Int {\n    Array(a) + Array(b)\n}', opt: [['func merge(_ a: some Sequence<Int>, _ b: some Sequence<Int>) -> [Int] {\n    Array(a) + Array(b)\n}', 1], ['func merge<S: Sequence<Int>>(_ a: S, _ b: S) -> [Int] {\n    Array(a) + Array(b)\n}', 0, 'One letter means one type: an array and a set together would no longer work.'], ['func merge(_ a: any Sequence, _ b: any Sequence) -> [Int] {\n    Array(a) + Array(b)\n}', 0, 'Too open: there could be texts inside.']], why: 'Every <code>some</code> is a gap of its own. So the first may be an array and the second a set.' }
    ], n = 0, ok = {}, tabs = KTLAB.seg(['Signature 1', 'Signature 2', 'Signature 3'], function (i) { n = i; show(); }), body = el('div', { class: 'kl-two' }), goals = KTLAB.goals(['Simplify all three without losing anything']);
    function show() {
      var l = LV[n], row = el('div', { style: 'display:grid;gap:8px' }), note = el('div', { class: 'kl-card' }); tabs.set(n); body.innerHTML = '';
      note.innerHTML = '<p>Which one means <b>exactly the same</b>, only shorter?</p>'; if (ok[n]) note.innerHTML = '<p><b>Yes.</b> ' + l.why + '</p>';
      l.opt.forEach(function (o) { var b = el('button', { type: 'button', class: 'kl-pick' + (ok[n] && o[1] ? ' good' : ''), style: 'text-align:left;padding:4px', onclick: function () { if (o[1]) { ok[n] = 1; if (Object.keys(ok).length === 3) goals.done(0); show(); } else { b.classList.add('wrong'); note.innerHTML = '<p><b>Not quite.</b> ' + o[2] + '</p>'; } } }); b.appendChild(KTLAB.code(o[0])); row.appendChild(b); });
      body.appendChild(el('div', { style: 'display:grid;gap:10px;align-content:start' }, [el('b', { text: 'The long form' }), KTLAB.code(l.code), note, goals])); body.appendChild(row);
    }
    box.appendChild(tabs); box.appendChild(body); show();
  });

  /* 9.4: one crane, any number of crates */
  KT3D.lab('pack-crane-3d', {
    set: 'quay', view: { dist: 11.2, y: 1.3, z: 0.4, pitch: 0.32 },
    actors: {
      crane: ['crane', { x: -4.0, z: -0.9, s: 1.15, info: ['The generic function', 'One crane. It lifts as many as you bring.'] }],
      hook: ['hook', { x: -2.15, y: 1.95, z: -0.9, s: 1 }],
      a: ['t_cube', { x: -1.6, z: 1.9, s: 1.2, tint: 'persimmon', tag: '4', tone: 'persimmon', vis: 0, info: ['An Int', 'The first value of the pack.'] }],
      b: ['t_book', { x: 0, z: 1.9, s: 1, tint: 'teal', tag: '"Heron"', tone: 'teal', vis: 0, info: ['A String', 'The second one, of another type.'] }],
      c: ['t_ball', { x: 1.6, z: 1.9, s: 1.05, tint: 'plum', tag: 'true', tone: 'plum', vis: 0, info: ['A Bool', 'And a third type.'] }],
      flat: ['pier', { x: 1.2, y: 0.2, z: 0.1, s: 1.35, info: ['The result', 'A tuple or a list, in the same order.'] }]
    },
    scenes: [
      { tab: 'A pack of values', code: sw`
func describe<each T>(_ value: repeat each T) -> [String] {
    var result: [String] = []
    for v in repeat each value {
        result.append("\(type(of: v)): \(v)")
    }
    return result
}
for line in describe(4, "Heron", true) { print(line) }
print(describe().count)`, start: ['One crane, any number of crates', 'Each crate may be of a different kind.'], steps: [
        { t: 'Three values, three types', p: 'The pack <code>each T</code> now means <code>Int, String, Bool</code>.', line: [1, 8], do: { a: { vis: 1 }, b: { vis: 1 }, c: { vis: 1 } } },
        { t: 'The first one', p: '<code>repeat</code> goes through the pack. In this round, <code>v</code> is an <code>Int</code>.', line: [3, 4], out: 'Int: 4', do: { crane: { x: -2.05 }, hook: { x: -0.20 }, a: { x: -0.1, y: 0.9, z: 0.1, hop: 1 } } },
        { t: 'The second one', p: 'The same line of code, and now <code>v</code> is a <code>String</code>. An ordinary loop could not do that.', line: [3, 4], out: 'String: Heron', do: { crane: { x: -0.55 }, hook: { x: 1.30 }, b: { x: 1.2, y: 0.9, z: 0.1, hop: 1 } } },
        { t: 'The third one', p: 'Nobody had to write a version with three parameters.', line: [3, 4], out: 'Bool: true', do: { crane: { x: 0.65 }, hook: { x: 2.50 }, c: { x: 2.5, y: 0.9, z: 0.1, hop: 1 } } },
        { t: 'Or none at all', p: 'An empty pack is allowed too. The crane simply does nothing.', line: [9], out: '0', do: { crane: { x: -4.00 }, hook: { x: -2.15 }, a: { vis: 0 }, b: { vis: 0 }, c: { vis: 0 } } }
      ] },
      { tab: 'The types survive', code: sw`
func pack<each T>(_ value: repeat each T) -> (repeat each T) {
    (repeat each value)
}
let box = pack("Heron", 4, 2.5)
print(box.0.count, box.1 + 1, box.2)`, set: { a: { x: 1.2, tag: '4' }, b: { x: 0, tag: '"Heron"' }, c: { x: 2.4, tag: '2.5' } }, start: ['Packed together', 'Out comes a tuple with exactly the types that went in.'], steps: [
        { t: 'Bring them', p: 'A text, a whole number and a decimal number.', line: [4], do: { a: { vis: 1 }, b: { vis: 1 }, c: { vis: 1 } } },
        { t: 'Lift all of them', p: '<code>(repeat each value)</code> builds the tuple, one after the other.', line: [2], do: { crane: { x: -0.55 }, hook: { x: 1.30 }, b: { x: -0.1, y: 0.9, z: 0.1, hop: 0.9 }, a: { x: 1.2, y: 0.9, z: 0.1, hop: 1.1 }, c: { x: 2.5, y: 0.9, z: 0.1, hop: 1.3 } } },
        { t: 'Every one is still itself', p: 'The text has a <code>count</code>, the number can be added. With <code>[Any]</code> both would be lost.', line: [5], out: '5 5 2.5', do: { a: { idle: 'bob' }, b: { idle: 'bob' }, c: { idle: 'bob' } } }
      ] },
      { tab: 'Int... is not enough', loose: true, code: sw`
func total(_ prices: Int...) -> Int {
    prices.reduce(0, +)
}
print(total(4, "Heron"))`, set: { flat: { vis: 0 } }, start: ['Three dots', 'A variadic parameter also takes any number of values.'], steps: [
        { t: 'But only of one kind', p: 'All of them must be <code>Int</code>, because inside they become one array.', line: [1, 4], do: { a: { vis: 1, x: 0 }, b: { vis: 1, x: 1.6, idle: 'shake', tone: 'red' } }, pop: ['red', "cannot convert value of type 'String' to expected argument type 'Int'", 'A parameter pack gives every value its own type.', 0, 'Use a pack'] }
      ] }
    ]
  });

  KTINFO.sheet('generic-cost', {
    title: 'What generics cost', c: 'mustard', sub: 'The same function can run in three ways. You rarely have to think about it, but it is good to know.',
    blocks: [
      { cards: [
        { op: 'Made to measure', c: 'moss', title: 'Specialised', text: 'The compiler writes a version just for `Int`. As quick as if you had written it by hand.', res: 'With `<T>` and `some`, inside one module' },
        { op: 'With a list', c: 'mustard', title: 'Unspecialised', text: 'One version for all. It looks up in a table how to copy and compare a `T`.', res: 'Across module borders' },
        { op: 'In a box', c: 'persimmon', title: '`any`', text: 'The value lies in a box. At every call Swift looks what is inside.', res: 'With `any Vessel`' }
      ] },
      { bars: [['`Int` on its own', 8, 'the value and nothing else', 'moss'], ['`any Vessel`', 40, 'room for small values, the type, and a table', 'persimmon']], unit: ' bytes', title: 'The size of a box (64-bit)', c: 'lake' },
      { cols: [
        { strip: [['Three words of room', 'Small values lie directly in the box.'], ['Larger ones', 'move to the heap, and the box holds only the address.'], ['Plus the type', 'So that Swift knows what it is.'], ['Plus a table', 'With the methods of the protocol.']], title: 'What is in the box?', c: 'persimmon' },
        { table: [['`some` instead of `any`', 'when all are of one type'], ['`@inlinable`', 'lets other modules see the body'], ['Small generic functions', 'every type gets its own copy of the code'], ['Measure first', 'a box in front of a network call does not matter']], head: ['What', 'When'], title: 'What to do', c: 'teal' }
      ] },
      { note: 'Order of choice: a normal type, then `some` or `<T>`, then `any`. Not because of the speed, but because the compiler can then check more for you.' }
    ]
  });
})();
