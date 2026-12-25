/* Chapter 2: Decisions, Loops and Functions */
(function () {
  'use strict';
  KTINFO.sheet('operator-map', {
    title: 'Conditions on one page', c: 'teal', sub: 'Everything that ends in true or false, and what you can build with it.',
    blocks: [
      { cards: [
        { op: '==  !=', c: 'teal', title: 'Equal, not equal', text: 'Compares the values. Two texts with the same letters are equal.', res: '`3 == 3` → `true`' },
        { op: '<  <=  >  >=', c: 'lake', title: 'Smaller, larger', text: 'Both sides need the same type. Texts are compared by the alphabet, capitals first.', res: '`"Bo" < "bo"` → `true`' },
        { op: '&&', c: 'moss', title: 'And', text: 'Both must be true. If the left side is false, the right side is not looked at.', res: '`open && seats > 0`' },
        { op: '||', c: 'mustard', title: 'Or', text: 'One is enough. If the left side is true, Swift stops there.', res: '`isCrew || hasTicket`' },
        { op: '!', c: 'rose', title: 'Not', text: 'Turns it round. A good name often makes it unnecessary.', res: '`!isFull`' },
        { op: 'a ? b : c', c: 'plum', title: 'One of two values', text: 'Short and handy inside a text or a call. Never put one inside another.', res: '`n == 1 ? "seat" : "seats"`' }
      ] },
      { cols: [
        { table: [['`1...5`', '1 2 3 4 5', 'Both ends belong to it'], ['`1..<5`', '1 2 3 4', 'The end is outside'], ['`3...`', '3 4 5 …', 'Open at the top'], ['`...5`', '… 4 5', 'Open at the bottom'], ['`(1...5).contains(n)`', '`true` or `false`', 'Better than two comparisons']], head: ['Range', 'Values', 'Remember'], title: 'Ranges', c: 'persimmon' },
        { code: sw`
let size = if seats > 50 {
    "ferry"
} else {
    "boat"
}
if seats > 2, isOpen, !isFull {
    print("welcome")
}`, title: 'if can be a value', marks: [[1, 'The answer goes straight into a constant.'], [3, 'Every way needs a value, so `else` must be there.'], [6, 'Commas between conditions mean: all of them.']] }
      ] },
      { strip: [['First `!`', 'It sticks to the value next to it.'], ['Then `*` and `/`, then `+` and `-`', 'As at school.'], ['Then ranges, then `??`', '`a ?? 1...5` is hard to read: use brackets.'], ['Then comparing', '`a + 1 > b` needs no brackets.'], ['Then `&&`, and `||` last', 'Put brackets around a mixture of the two. Nobody has to guess.']], title: 'What comes first?', c: 'lake' },
      { note: 'A condition must be a `Bool`. `if seats` with a number does not compile, and `if a = b` does not either.' }
    ]
  });

  KTLAB.trace('loop-stepper', {
    code: sw`
let depths = [4, 0, 7, 12, 5]
var total = 0
for (i, depth) in depths.enumerated() {
    if depth == 0 { continue }
    if depth > 10 { break }
    total += depth
    print(i, total)
}
print("total \(total)")`,
    steps: [
      { line: 2, vars: { total: '0' }, note: 'Before the loop. <code>i</code> and <code>depth</code> do not exist yet.' },
      { line: 3, vars: { total: '0', i: '0', depth: '4' }, note: 'Round 1. Both names are made new, as constants, for this round only.' },
      { line: [6, 7], vars: { total: '4', i: '0', depth: '4' }, out: '0 4', note: 'Neither question was true, so the depth is added.' },
      { line: 3, vars: { total: '4', i: '1', depth: '0' }, note: 'Round 2, with a new <code>i</code> and a new <code>depth</code>.' },
      { line: 4, vars: { total: '4', i: '1', depth: '0' }, note: '<code>continue</code> skips the rest of this round. Nothing is printed.' },
      { line: 3, vars: { total: '4', i: '2', depth: '7' }, note: 'Round 3.' },
      { line: [6, 7], vars: { total: '11', i: '2', depth: '7' }, out: '2 11', note: 'Added again. The 1 is missing in the output, because round 2 was skipped.' },
      { line: 3, vars: { total: '11', i: '3', depth: '12' }, note: 'Round 4.' },
      { line: 5, vars: { total: '11', i: '3', depth: '12' }, note: '<code>break</code> ends the whole loop. Nobody ever looks at the last 5.' },
      { line: 9, vars: { total: '11' }, out: 'total 11', note: 'After the loop, <code>i</code> and <code>depth</code> are gone. <code>total</code> was made outside, so it is still here.' }
    ]
  });

  /* 2.3: channel markers */
  (function () {
    var buoys = {}, base = { x: 0 };
    [[-2.6, 'moss', 'case "green"'], [0, 'red', 'case "red"'], [2.6, 'mustard', 'default']].forEach(function (b, i) {
      buoys['b' + i] = ['t_buoy', { x: b[0] - 0.95, y: -0.05, z: -0.2, s: 0.85, tint: b[1], tag: b[2], tone: b[1], info: ['A channel', 'One <code>case</code>. A boat goes down exactly one of them.'] }];
      buoys['c' + i] = ['t_buoy', { x: b[0] + 0.95, y: -0.05, z: -0.2, s: 0.85, tint: b[1] }];
    });
    var boat = ['t_boat', { x: -4.2, y: -0.06, z: 2.6, s: 0.85, tint: 'persimmon', tag: 'light = "green"', tone: 'moss', info: ['The value', 'It arrives once and is compared from the top to the bottom.'] }];
    KT3D.lab('channel-3d', {
      set: 'harbour', view: { dist: 13, y: 0.9, z: 0.3, pitch: 0.4 },
      actors: Object.assign({ boat: boat }, buoys),
      scenes: [
        { tab: 'One channel', code: sw`
let light = "green"
switch light {
case "green":
    print("keep right")
case "red":
    print("keep left")
default:
    print("slow down")
}`, start: ['Three channels', 'Two are marked with a colour. The yellow one takes whatever is left over.'], steps: [
          { t: 'A value arrives', p: 'The boat shows a green light.', line: [1, 2], do: { boat: { x: -3.6, z: 2.3 } } },
          { t: 'The first case fits', p: 'Swift compares from the top. <code>"green"</code> matches, so nobody looks at the others.', line: [3], do: { boat: { x: -2.6, z: 1.6, ry: 1.5 }, b0: { idle: 'glow' }, c0: { idle: 'glow' } } },
          { t: 'Through this channel only', p: 'The code of this case runs, and then the switch is finished. There is no <code>break</code> and no way into the next channel.', line: [4], out: 'keep right', do: { boat: { x: -2.6, z: -1.1 }, b0: { idle: '' }, c0: { idle: '' } } }
        ] },
        { tab: 'default', code: sw`
let light = "blue"
switch light {
case "green":
    print("keep right")
case "red":
    print("keep left")
default:
    print("slow down")
}`, set: { boat: { tag: 'light = "blue"', tone: 'lake', tint: 'lake' } }, start: ['Something else', 'This boat shows a light that has no channel of its own.'], steps: [
          { t: 'Not green', p: 'The first case does not match. On to the next one.', line: [3], do: { boat: { x: -2.6, z: 2.2 } } },
          { t: 'Not red either', p: 'And on again.', line: [5], do: { boat: { x: 0, z: 2.2 } } },
          { t: 'The channel for all the rest', p: '<code>default</code> stands at the end and takes everything that no case wanted.', line: [7, 8], out: 'slow down', do: { boat: { x: 2.6, z: -1.1, ry: 1.5 }, b2: { idle: 'glow' }, c2: { idle: 'glow' } } }
        ] },
        { tab: 'A channel is missing', loose: true, code: sw`
let light = "blue"
switch light {
case "green":
    print("keep right")
case "red":
    print("keep left")
}`, set: { boat: { tag: 'light = "blue"', tone: 'lake', tint: 'lake' }, b2: { vis: 0 }, c2: { vis: 0 } }, start: ['No yellow buoys', 'Somebody forgot the last channel. A text can be anything.'], steps: [
          { t: 'Where should it go?', p: 'There is a value without a way. Swift finds the gap while compiling, before any boat gets lost.', line: [2], do: { boat: { x: 2.6, z: 1.6, idle: 'shake', tone: 'red' } }, pop: ['red', 'switch must be exhaustive', 'Add a <code>default</code>. For an enum or a <code>Bool</code> it is better to list every case.', 1, 'Show it with default'] }
        ] },
        { tab: 'fallthrough', code: sw`
let level = 2
switch level {
case 2:
    print("flag up")
    fallthrough
case 1:
    print("log entry")
default:
    print("all quiet")
}`, set: { boat: { tag: 'level = 2', tone: 'persimmon' }, b0: { tag: 'case 2' }, b1: { tag: 'case 1' } }, start: ['On purpose', 'If you really want the next channel too, you have to say so.'], steps: [
          { t: 'Case 2 fits', p: 'The first channel, as always.', line: [3, 4], out: 'flag up', do: { boat: { x: -2.6, z: -0.6, ry: 1.5 } } },
          { t: 'And over into the next', p: '<code>fallthrough</code> does not even look at what the next case asks for. It just goes in.', line: [5, 6, 7], out: 'log entry', do: { boat: { x: 0, z: -0.6, hop: 0.7 }, b1: { idle: 'glow' }, c1: { idle: 'glow' } } },
          { t: 'Only one step', p: 'There is no second <code>fallthrough</code>, so <code>default</code> stays quiet.', line: [8, 9], do: { b1: { idle: '' }, c1: { idle: '' }, boat: { z: -1.2 } } }
        ] }
      ]
    });
  })();

  /* 2.4: build a sentence */
  KTLAB.slots('sentence-builder', {
    code: sw`
func {{verb}}({{one}}boat: String, {{two}}pier: Int) {
    print("\(boat) → \(pier)")
}`,
    slots: { verb: ['sail', 'pier', 'moveBoat'], one: ['_ ', '', 'boat '], two: ['to ', '', '_ '] },
    start: { verb: 0, one: 1, two: 1 },
    check: function (v) {
      var a = v.one === '_ ' ? '' : 'boat: ', b = { 'to ': 'to: ', '': 'pier: ', '_ ': '' }[v.two], call = v.verb + '(' + a + '"Heron", ' + b + '4)';
      if (v.one === 'boat ') return { bad: true, out: "warning: extraneous duplicate parameter name;\n'boat' already has an argument label", note: 'One name already does both jobs: label outside, name inside. Writing it twice adds nothing. The call would be <code>' + call + '</code>.' };
      var note = v.verb === 'moveBoat' && !a ? 'The word boat is already in the name of the function. With a boat behind it, one is enough.' : v.verb === 'pier' ? 'A function that does something wants a verb. <code>pier(…)</code> sounds like a question.' :
        !a && b === 'to: ' ? 'Read it aloud: “sail Heron to 4”. That is a sentence.' : !b ? 'Four what? Without a label the reader has to look it up.' : b === 'pier: ' ? 'Correct, but it reads like a form to fill in.' : 'Nearly. Is the first label necessary, or does the value say enough?';
      return { out: 'The call:\n' + call + '\n\nThe full name:\n' + v.verb + '(' + (v.one === '_ ' ? '_' : 'boat') + ':' + ({ 'to ': 'to', '': 'pier', '_ ': '_' }[v.two]) + ':)', note: note, call: call };
    },
    goals: [['Build a call that reads like a sentence', function (v, r) { return v.verb === 'sail' && v.one === '_ ' && v.two === 'to '; }], ['Make a call without any labels', function (v, r) { return v.one === '_ ' && v.two === '_ '; }], ['Write a name twice', function (v) { return v.one === 'boat '; }]]
  });

  /* 2.5: the borrowed toolbox */
  KT3D.lab('toolbox-3d', {
    set: 'boathouse', view: { dist: 10.5, y: 1.1, z: 0.5, pitch: 0.3 },
    actors: {
      bench: ['table', { x: -2.4, z: 0.6, info: ['Your desk', 'Here stands the variable <code>tank</code>.'] }],
      box: ['toolbox', { x: -2.4, y: 0.9, z: 0.6, s: 1.2, tag: 'tank = 10', tone: 'persimmon', info: ['The variable', 'It belongs to the caller.'] }],
      copy: ['toolbox', { x: -2.4, y: 0.9, z: 0.6, s: 1.2, vis: 0 }],
      shop: ['bench', { x: 2.6, z: 0.6, s: 0.8, info: ['The function', 'Whatever it gets, it works on here.'] }],
      ben: ['ben', { x: 1.45, z: -0.4, s: 1.05, tag: 'refuel()', tone: 'dark', info: ['The worker', 'He does what the function says.'] }],
      tool: ['wrench', { x: 3.7, y: 0.75, z: 0.7, s: 0.9 }]
    },
    scenes: [
      { tab: 'inout', code: sw`
func refuel(_ fuel: inout Int) {
    fuel += 50
}
var tank = 10
refuel(&tank)
print(tank)`, start: ['Your toolbox', 'It holds the number 10. Now it is lent to a function.'], steps: [
        { t: '& hands it over', p: 'The box itself goes to the workshop. The <code>&amp;</code> shows every reader that it may come back different.', line: [5], do: { box: { x: 2.4, y: 0.74, z: 0.6, hop: 1.3, tag: 'fuel = 10' } } },
        { t: 'While it is away', p: 'Nobody else may use <code>tank</code> now. The function has it alone.', line: [1], do: { ben: { idle: 'bob' } } },
        { t: 'The work', p: 'The function changes what is inside.', line: [2], do: { tool: { x: 3.0, y: 1.1, hop: 0.4 }, box: { tag: 'fuel = 60', idle: 'shake' } } },
        { t: 'And back', p: 'At the end of the function the box returns to its place.', line: [3], do: { box: { x: -2.4, y: 0.9, z: 0.6, hop: 1.3, tag: 'tank = 60', idle: '' }, tool: { x: 3.7, y: 0.75 }, ben: { idle: '' } } },
        { t: 'You see the change', p: 'It is the same variable, with a new value.', line: [6], out: '60', do: { box: { idle: 'glow', hop: 0.3 } } }
      ] },
      { tab: 'Without inout', loose: true, code: sw`
func refuel(_ fuel: Int) {
    fuel += 50
}
var tank = 10
refuel(tank)
print(tank)`, start: ['Only a copy', 'Now the call has no <code>&amp;</code>.'], steps: [
        { t: 'A copy travels', p: 'Your box stays on the table. The function gets its own, with the same number inside.', line: [5], do: { copy: { vis: 1, x: 2.4, y: 0.74, hop: 1.3, tag: 'fuel = 10', tone: 'lake' } } },
        { t: 'And it is sealed', p: 'A parameter is a constant. If the change were allowed, it would be lost with the copy anyway.', line: [2], do: { copy: { idle: 'shake', tone: 'red' }, tool: { x: 3.0, y: 1.1, hop: 0.4 } }, pop: ['red', "left side of mutating operator isn't mutable: 'fuel' is a 'let' constant", 'Take it as <code>inout</code>, or return a new value.', 2, 'Return a new value'] }
      ] },
      { tab: 'A new value', code: sw`
func refuelled(_ fuel: Int) -> Int {
    fuel + 50
}
let before = 10
let after = refuelled(before)
print(before, after)`, set: { box: { tag: 'before = 10' } }, start: ['Often the best way', 'Nothing is changed. The function makes something new.'], steps: [
        { t: 'A copy goes in', p: 'The original stays where it is, and can even be a constant.', line: [5], do: { copy: { vis: 1, x: 2.4, y: 0.74, hop: 1.3, tag: 'fuel = 10', tone: 'lake' } } },
        { t: 'A new value comes out', p: 'It has a name of its own.', line: [2, 5], do: { copy: { x: 0, y: 0, z: 1.9, hop: 1, tag: 'after = 60', tone: 'teal' } } },
        { t: 'Both are there', p: 'You can compare them. With <code>inout</code>, the old value would be gone.', line: [6], out: '10 60', do: { box: { idle: 'glow' }, copy: { idle: 'glow' } } }
      ] }
    ]
  });

  KTLAB.trace('early-exit', {
    code: sw`
func unload(_ crates: Int?) -> String {
    print("gate opens")
    defer { print("gate closes") }
    guard let crates else { return "no list" }
    guard crates > 0 else { return "nothing to do" }
    print("unloading \(crates)")
    return "done"
}
print(unload(nil))
print(unload(3))`,
    steps: [
      { line: 9, vars: { crates: 'nil' }, note: 'The first call. The list of crates is missing.' },
      { line: 2, vars: { crates: 'nil' }, out: 'gate opens', note: 'The function begins.' },
      { line: 3, vars: { crates: 'nil', 'at the end': 'gate closes' }, note: '<code>defer</code> does nothing now. It only puts the work on a list for later.' },
      { line: 4, vars: { crates: 'nil', 'at the end': 'gate closes', result: '"no list"' }, note: 'The first <code>guard</code> is not happy. The function leaves here, with a result in its hand.' },
      { line: 3, vars: {}, out: 'gate closes', note: 'On the way out, the deferred work is done. Nobody had to think of it.' },
      { line: 9, vars: {}, out: 'no list', note: 'Only now the caller gets the answer and prints it.' },
      { line: [2, 3], vars: { crates: '3', 'at the end': 'gate closes' }, out: 'gate opens', note: 'The second call. The same beginning, the same promise.' },
      { line: [4, 5], vars: { crates: '3', 'at the end': 'gate closes' }, note: 'Both guards are happy. After the first one, <code>crates</code> is an ordinary <code>Int</code>.' },
      { line: [6, 7], vars: { crates: '3', 'at the end': 'gate closes', result: '"done"' }, out: 'unloading 3', note: 'The real work stands at the left edge, without a staircase of brackets.' },
      { line: 3, vars: {}, out: 'gate closes', note: 'Another way out, the same tidy ending.' },
      { line: 10, vars: {}, out: 'done', note: 'One <code>defer</code> was enough for every exit.' }
    ]
  });

  KTINFO.sheet('scope-map', {
    title: 'Where is a name known?', c: 'moss', sub: 'Every pair of curly brackets is a wall. You can look out through it, but not in.',
    blocks: [
      { code: sw`
let harbour = "Bergen"
func report(_ boats: [String]) -> String {
    var lines = 0
    func add() { lines += 1 }
    for boat in boats {
        let harbour = boat.uppercased()
        print(harbour)
        add()
    }
    return "\(harbour): \(lines)"
}`, title: 'Four rooms inside each other', marks: [[1, 'The outermost room. Known everywhere below.'], [2, '`boats` lives as long as the call.'], [4, 'A nested function sees and changes `lines`.'], [6, 'The same name again: inside the loop it hides the outer one. This is shadowing.'], [10, 'Outside the loop, `harbour` is Bergen again. `boat` is gone.']] },
      { cols: [
        { tree: ['The file', '`harbour`, `report`', [['`report`', '`boats`, `lines`, `add`', [['`add`', 'its own names, and all from outside'], ['the loop', '`boat` and its own `harbour`, new in every round']]]]], title: 'Who is inside whom' },
        { table: [['Read a name from outside', '✓ yes'], ['Change a `var` from outside', '✓ yes'], ['Use the same name again', '✓ yes, it hides the outer one'], ['Use a name from inside, outside', '✕ cannot find … in scope'], ['The same name twice in one room', '✕ invalid redeclaration']], head: ['May I…', ''], title: 'The rules', c: 'lake' }
      ] },
      { title: 'One name, several functions', cards: [
        { op: 'area(side:)', c: 'teal', title: 'Another label', text: 'Labels belong to the name, so this is another function.' },
        { op: 'area(_: Int)', c: 'mustard', title: 'Another type', text: 'The compiler picks by the type of the value.' },
        { op: 'let n: Int = area()', c: 'plum', title: 'Another result', text: 'Allowed, but then you must always say which type you want. Better avoid it.' }
      ] },
      { note: 'Make names in the smallest room that is big enough. What lives for a short time cannot be changed by accident.' }
    ]
  });
})();
