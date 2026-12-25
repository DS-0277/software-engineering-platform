/* Chapter 1: Getting Started */
(function () {
  'use strict';
  KTINFO.sheet('swift-targets', {
    title: 'One language, many ports', c: 'lake', pic: 'ports',
    sub: 'You write Swift once. The compiler builds a real program for each place it has to run, and each place brings its own libraries.',
    blocks: [
      { cards: [
        { op: 'Apple', c: 'persimmon', title: 'iPhone, iPad, Mac, Watch, TV', text: 'The home port. SwiftUI and Apple\'s other frameworks exist only here.', res: 'Built with: Xcode' },
        { op: 'Linux', c: 'teal', title: 'Servers', text: 'Web servers and background jobs, with frameworks such as Vapor and Hummingbird.', res: 'Built with: `swift build`' },
        { op: 'Windows', c: 'lake', title: 'Tools and apps', text: 'The same compiler and package manager, with an official installer.', res: 'Built with: `swift build`' },
        { op: 'Android', c: 'moss', title: 'Shared logic', text: 'The official Swift kit for Android compiles Swift to a library that a Kotlin app can call.', res: 'Built with: the Android SDK' },
        { op: 'The web', c: 'plum', title: 'WebAssembly', text: 'Swift runs inside a browser. This page does exactly that with every program you start.', res: 'Built with: the Wasm SDK' },
        { op: 'Small chips', c: 'mustard', title: 'Embedded Swift', text: 'A slim form of the language for sensors, lamps and other devices with little memory.', res: 'Built with: Embedded mode' }
      ] },
      { cols: [
        { table: [['The language itself', '✓ everywhere'], ['The standard library: `Array`, `String`, `Task`', '✓ everywhere'], ['Foundation: dates, JSON, files', '✓ nearly everywhere'], ['SwiftUI, UIKit, AppKit', 'Apple only']], head: ['What you use', 'Where it works'], title: 'What travels with you', c: 'teal' },
        { strip: [['2014', 'Apple shows Swift.'], ['2015', 'It becomes open source and comes to Linux.'], ['2019', 'Swift 5: programs built with different versions fit together.'], ['2021', 'async, await and actors.'], ['2024', 'Swift 6 finds data races while compiling.'], ['2026', 'Swift 6.4, the current version.']], title: 'A short history', c: 'persimmon' }
      ] },
      { note: 'Learn the language once. Only the libraries around it change from port to port.' }
    ]
  });

  /* 1.2: change it, break it */
  KTLAB.slots('first-lab', {
    code: sw`
let boats = 3
{{call}}({{value}}{{end}}`,
    slots: { call: ['print', 'Print'], value: ['"boats"', 'boats', 'boats + 1', '"\\(boats) boats"'], end: [')', ''] },
    check: function (v) {
      var col = v.call.length + v.value.length + 2;
      if (v.end === '') return { bad: true, out: "main.swift:2:" + col + ": error: expected ')' in expression list", note: 'What you open, you must close. The compiler points at the place where it noticed that something is missing.' };
      if (v.call === 'Print') return { bad: true, out: "main.swift:2:1: error: cannot find 'Print' in scope", note: 'Capitals count. <code>Print</code> and <code>print</code> are two different names, and only one of them exists.' };
      return {
        '"boats"': { out: 'boats', note: 'Between quotes it is text, printed as it stands.' },
        'boats': { out: '3', note: 'Without quotes it is the name of a value. Swift prints the value.' },
        'boats + 1': { out: '4', note: 'Swift calculates first and prints the answer. <code>boats</code> itself is still 3.' },
        '"\\(boats) boats"': { out: '3 boats', note: 'Text with a value inside. <code>\\( )</code> opens a window in the text.' }
      }[v.value];
    },
    goals: [['Print the number 4', function (v, r) { return r.out === '4'; }], ['Print <code>3 boats</code>', function (v, r) { return r.out === '3 boats'; }], ['Break it in two different ways', (function () { var seen = {}; return function (v, r) { if (r.bad) seen[v.end + v.call] = 1; return !!(seen['print'] || seen['Print']) && !!seen[')Print']; }; })()]]
  });

  /* 1.3: two deck lockers */
  KT3D.lab('deck-lockers-3d', {
    set: 'quay', view: { dist: 10.3, y: 0.9, z: 0.6, pitch: 0.34 },
    actors: {
      c1: ['chest', { x: -1.7, z: 0.4, s: 1.35, info: ['The locker <code>let</code>', 'It takes one value, then it is locked for good.'] }],
      l1: ['chest_lid', { x: -1.7, y: 0.85, z: -0.23, s: 1.35, rx: -1.75 }], lock: ['padlock', { x: -1.7, y: 0.42, z: 1.12, s: 1.2, vis: 0 }],
      c2: ['chest', { x: 1.7, z: 0.4, s: 1.35, info: ['The locker <code>var</code>', 'The value can be swapped as often as you like, for another one of the same kind.'] }],
      l2: ['chest_lid', { x: 1.7, y: 0.85, z: -0.23, s: 1.35, rx: -1.75 }],
      a: ['t_buoy', { x: -3.6, z: 1.7, s: 0.8, tint: 'teal', vis: 0 }], b: ['t_barrel', { x: 3.6, z: 1.7, s: 0.95, tint: 'mustard', vis: 0 }], c: ['t_barrel', { x: 4.4, z: 1.5, s: 0.95, tint: 'persimmon', vis: 0 }],
      book: ['t_book', { x: 4.2, z: 1.7, s: 1, tint: 'plum', vis: 0 }],
      bot: ['bot', { x: 0, z: -0.4, s: 0.95, info: ['The compiler', 'It checks every locker before the program starts.'] }]
    },
    scenes: [
      { tab: 'let and var', code: sw`
let name = "Heron"
var seats = 4
seats = 6
print(name, seats)`, start: ['Two open lockers', 'One for each word. Press Next to fill them.'], steps: [
        { t: 'let: once, then locked', p: 'The value goes in and the lock snaps shut. From now on you can look at it, but not swap it.', line: [1], do: { a: { vis: 1, x: -1.7, y: 0.2, z: 0.4, hop: 1.4 }, l1: { rx: 0, wait: 0.6 }, lock: { vis: 1, wait: 0.85 }, c1: { tag: 'let name = "Heron"', tone: 'teal' }, bot: { look: -0.5, arm: [1.4, 0] } } },
        { t: 'var: it stays open', p: 'A second value goes into the other locker. Nobody locks it.', line: [2], do: { b: { vis: 1, x: 1.7, y: 0.2, z: 0.4, hop: 1.4 }, c2: { tag: 'var seats = 4', tone: 'mustard' }, bot: { look: 0.5, arm: [0, 1.4] } } },
        { t: 'A new value for var', p: 'The old value comes out, the new one goes in. No second <code>var</code>: the locker is already there.', line: [3], do: { b: { x: 4.4, y: 0, z: 1.7, hop: 1.6, vis: 0 }, c: { vis: 1, x: 1.7, y: 0.2, z: 0.4, hop: 1.8 }, c2: { tag: 'var seats = 6' } } },
        { t: 'Looking is always allowed', p: 'Locked or open, anybody may read a value.', line: [4], out: 'Heron 6', do: { bot: { arm: [2.3, 2.3], eye: 'green', look: 0 } } }
      ] },
      { tab: 'Changing a let', loose: true, code: sw`
let name = "Heron"
name = "Tern"
print(name)`, set: { c2: { vis: 0 }, l2: { vis: 0 }, a: { vis: 1, x: -1.7, y: 0.2, z: 0.4 }, l1: { rx: 0 }, lock: { vis: 1 }, c1: { tag: 'let name = "Heron"', tone: 'teal' }, c: { x: 3.4, z: 1.7 } }, start: ['Locked', 'There is a value inside. Somebody brings a new one.'], steps: [
        { t: 'The lid stays shut', p: 'The compiler sees this while it reads the program. Nothing runs at all.', line: [2], do: { c: { vis: 1, x: -0.4, z: 1.7, idle: 'shake', tag: '"Tern"', tone: 'red' }, lock: { idle: 'shake' }, bot: { arm: [2.4, 2.4], eye: 'red', look: -0.4 } }, pop: ['red', "cannot assign to value: 'name' is a 'let' constant", 'Write <code>var</code> if it really has to change. Otherwise give the new value a new name.', 0, 'Compare both lockers'] }
      ] },
      { tab: 'Another type', loose: true, code: sw`
var seats = 4
seats = "six"`, set: { c1: { vis: 0 }, l1: { vis: 0 }, c: { vis: 1, x: 1.7, y: 0.2, z: 0.4 }, c2: { tag: 'var seats: Int', tone: 'mustard' } }, start: ['Open, but not for everything', 'Swift looked at the first value and decided: this locker is for whole numbers.'], steps: [
        { t: 'Text does not fit', p: '<code>var</code> lets you swap the value, never its type.', line: [2], do: { book: { vis: 1, x: 3.1, z: 1.5, idle: 'shake', tag: '"six" is a String', tone: 'red' }, bot: { arm: [0, 2.4], eye: 'red', look: 0.5 } }, pop: ['red', "cannot assign value of type 'String' to type 'Int'", 'The type is fixed by the first value and never changes.', 0, 'Back to the start'] }
      ] }
    ]
  });

  /* 1.4: a gauge for whole numbers */
  KTLAB.custom('overflow-gauge', function (box) {
    var T = { Int8: [-128, 127], UInt8: [0, 255], Int16: [-32768, 32767] }, names = Object.keys(T), type = 'UInt8', value = 250, op = '+', n = 10, dead = false;
    var gauge = el('div', { style: 'position:relative;height:34px;border-radius:17px;background:linear-gradient(90deg,#2f7d74,#cf9a35 70%,#b04a2c);margin:26px 6px 26px' });
    var pin = el('div', { style: 'position:absolute;top:-8px;width:8px;height:50px;margin-left:-4px;border-radius:4px;background:#3a2518;transition:left .35s' }); gauge.appendChild(pin);
    var lo = el('b', { style: 'position:absolute;left:0;top:38px;font-size:14px' }), hi = el('b', { style: 'position:absolute;right:0;top:38px;font-size:14px' }); gauge.appendChild(lo); gauge.appendChild(hi);
    var pre = el('pre', { class: 'kl-code' }), out = el('pre', { class: 'kl-out' }), note = el('div', { class: 'kl-card' }), row = el('div', { class: 'kl-row' });
    var types = KTLAB.seg(names, function (i) { type = names[i]; value = type === 'UInt8' ? 250 : type === 'Int8' ? 120 : 32760; dead = false; show(); }), ops = KTLAB.seg(['+', '&+', '-', '&-'], function (i) { op = ['+', '&+', '-', '&-'][i]; show(); }, true);
    var goals = KTLAB.goals(['Make the program stop', 'Wrap around with <code>&+</code>', 'Take 1 from the smallest UInt8']);
    function step(d) {
      if (dead) { dead = false; value = T[type][0] < 0 ? 0 : 10; }
      var old = value, r = op.slice(-1) === '+' ? old + d : old - d, a = T[type][0], b = T[type][1], over = r < a || r > b, size = b - a + 1;
      if (over && op.length === 1) { dead = true; goals.done(0); if (type === 'UInt8' && old === 0 && d === 1 && op === '-') goals.done(2); show(old, d); return; }
      if (over) { r = ((r - a) % size + size) % size + a; if (op === '&+') goals.done(1); if (type === 'UInt8' && old === 0 && d === 1) goals.done(2); }
      value = r; show(old, d, over);
    }
    function show(old, d, over) {
      var a = T[type][0], b = T[type][1];
      types.set(names.indexOf(type)); ops.set(['+', '&+', '-', '&-'].indexOf(op)); lo.textContent = a; hi.textContent = b;
      pin.style.left = (value - a) / (b - a) * 100 + '%'; pin.style.background = dead ? '#b3261e' : '#3a2518';
      pre.innerHTML = window.highlightCode('var level: ' + type + ' = ' + (old === undefined ? value : old) + (d === undefined ? '' : '\nlevel = level ' + op + ' ' + d) + '\nprint(level)', 'swift');
      out.textContent = dead ? 'Fatal error: arithmetic overflow' : String(value); out.classList.toggle('bad', dead);
      note.innerHTML = '<p>' + (dead ? 'The answer does not fit into ' + type + '. Swift stops the program instead of going on with a wrong number. Press a button to start again.' : over ? 'With <code>&amp;</code> in front, the value runs over the end and starts again at the other side. Only ask for this when you want it, for example in checksums.' : 'Press the buttons and watch the needle. ' + type + ' goes from ' + a + ' to ' + b + '.') + '</p>';
    }
    [1, 10, 100].forEach(function (d) { row.appendChild(KTLAB.btn('Go: ' + d, function () { step(d); }, 'run')); });
    row.appendChild(KTLAB.btn('To the smallest', function () { value = T[type][0]; dead = false; show(); }));
    box.appendChild(el('div', { class: 'kl-row' }, [types, ops])); box.appendChild(gauge);
    box.appendChild(el('div', { class: 'kl-two' }, [el('div', { style: 'display:grid;gap:10px;align-content:start' }, [pre, out, row]), el('div', { style: 'display:grid;gap:10px;align-content:start' }, [note, goals])]));
    show();
  });

  /* 1.5: signal flags on a line */
  (function () {
    var flags = {}, X = [-3.2, -1.9, -0.6, 0.7, 2.0, 3.3];
    X.forEach(function (x, i) { flags['f' + i] = ['t_signal', { x: x, y: 1.56, z: 0.4, s: 1.25, tint: ['persimmon', 'mustard', 'teal', 'plum', 'lake', 'rose'][i], vis: 0 }]; });
    KT3D.lab('signal-line-3d', {
      set: 'quay', view: { dist: 12.6, y: 1.35, z: 0.4, pitch: 0.2 },
      actors: Object.assign({
        line: ['line_posts', { x: 0, z: 0.4, info: ['A String', 'A line with flags. Each flag is one <code>Character</code>: one sign as a person sees it.'] }],
        accent: ['t_label', { x: 3.6, y: 0, z: 2, s: 1.3, tint: 'red', vis: 0 }],
        bot: ['bot', { x: 4.3, z: 1.4, s: 0.8, ry: -0.6, info: ['The reader', 'It walks along the line from the left. There is no shortcut to flag number 4.'] }]
      }, flags),
      scenes: [
        { tab: 'Count the flags', code: sw`
let word = "Café"
print(word.count)
print(word.first!, word.last!)
for c in word { print(c) }`, start: ['An empty line', 'A text is a row of characters.'], steps: [
          { t: 'Four flags go up', p: 'One flag for each <code>Character</code>.', line: [1], do: { f1: { vis: 1, tag: 'C', tone: 'mustard' }, f2: { vis: 1, tag: 'a', tone: 'teal' }, f3: { vis: 1, tag: 'f', tone: 'plum' }, f4: { vis: 1, tag: 'é', tone: 'lake' } } },
          { t: 'count: four', p: 'Swift counts what you see, not how the computer stores it.', line: [2], out: '4', do: { bot: { arm: [1.4, 0] } } },
          { t: 'The first and the last', p: 'They are optionals, because a line can be empty. Here we know that it is not.', line: [3], out: 'C é', do: { f1: { hop: 0.3, idle: 'glow' }, f4: { hop: 0.3, idle: 'glow' } } },
          { t: 'One after the other', p: '<code>for</code> visits the flags from the left to the right.', line: [4], out: 'C\na\nf\né', do: { f1: { idle: 'bob' }, f2: { idle: 'bob' }, f3: { idle: 'bob' }, f4: { idle: 'bob' }, bot: { x: 2.6, z: 1.8, arm: [0, 0] } } }
        ] },
        { tab: 'One flag, two pieces', code: sw`
let e = "e\u{301}"
print(e, e.count)
print(e.unicodeScalars.count)
print(e == "é")`, start: ['An accent on its own', 'Some keyboards send the letter and the accent separately.'], steps: [
          { t: 'An e and an accent', p: 'Two pieces of Unicode arrive: the letter, and a mark that belongs on top of it.', line: [1], do: { f2: { vis: 1, tag: 'e', tone: 'teal' }, accent: { vis: 1, x: -0.4, y: 1.0, z: 1.2, hop: 1, tag: 'accent U+0301', tone: 'red' } } },
          { t: 'Together they are one flag', p: 'You see one sign, so Swift counts one <code>Character</code>.', line: [2], out: 'e\u0301 1', do: { accent: { x: -0.6, y: 1.8, z: 0.5, tag: '', hop: 0.4 }, f2: { tag: 'é' } } },
          { t: 'Underneath there are two', p: '<code>unicodeScalars</code> shows the pieces. You rarely need it.', line: [3], out: '2', do: { accent: { y: 1.15, z: 1.1, tag: '2 pieces' } } },
          { t: 'Equal is what looks equal', p: 'The ready-made é and the one with two pieces count as the same text.', line: [4], out: 'true', do: { accent: { y: 1.8, z: 0.5, tag: '' }, f4: { vis: 1, tag: 'é', tone: 'lake', idle: 'glow' }, f2: { idle: 'glow' }, bot: { arm: [2.3, 2.3], eye: 'green' } } }
        ] },
        { tab: 'Why no word[2]?', loose: true, code: sw`
let word = "Café"
print(word[2])

let i = word.index(word.startIndex, offsetBy: 2)
print(word[i])`, set: { f1: { vis: 1, tag: 'C', tone: 'mustard' }, f2: { vis: 1, tag: 'a', tone: 'teal' }, f3: { vis: 1, tag: 'f', tone: 'plum' }, f4: { vis: 1, tag: 'é', tone: 'lake' }, accent: { vis: 0 } }, start: ['Which one is number 2?', 'Flags have different widths. Nobody can jump straight to the third one.'], steps: [
          { t: 'Swift says no', p: 'A number in brackets promises a quick jump. For text that promise would be a lie.', line: [2], do: { f3: { idle: 'shake' }, bot: { arm: [2.4, 2.4], eye: 'red' } }, pop: ['red', "'subscript(_:)' is unavailable", 'cannot subscript String with an Int, use a String.Index instead.'] },
          { t: 'Start at the first flag…', p: 'An index is a place on this line. You get one from the string itself.', line: [4], do: { f3: { idle: '' }, bot: { x: -1.9, z: 1.9, arm: [0, 1.4], eye: 'gold', ry: 0 } } },
          { t: '…walk two steps, then look', p: 'The way is walked and not jumped, and the code shows it.', line: [4, 5], out: 'f', do: { bot: { x: 0.7, arm: [0, 2.2], eye: 'green' }, f3: { idle: 'glow' } } }
        ] }
      ]
    });
  })();

  KTINFO.sheet('type-map', {
    title: 'Which type does Swift choose?', c: 'plum', sub: 'Swift looks at the value and decides. You write the type only when you want something else.',
    blocks: [
      { table: [['`let a = 4`', '`Int`', 'A whole number'], ['`let b = 4.0`', '`Double`', 'A decimal point is enough'], ['`let c = 4 + 0.5`', '`Double`', 'Written numbers may still adapt'], ['`let d = "4"`', '`String`', 'Double quotes: always text'], ['`let e: Character = "4"`', '`Character`', 'Only because you said so'], ['`let f = true`', '`Bool`', 'Only `true` and `false`'], ['`let g = [4, 5]`', '`[Int]`', 'A list of whole numbers'], ['`let h = ["a": 1]`', '`[String: Int]`', 'A dictionary']], head: ['You write', 'Swift says', 'Because'], title: 'Type inference', c: 'teal' },
      { cols: [
        { path: [['Is the value there on the same line?', 'Leave the type away', '`let seats = 4`', 'teal'], ['Do you want another type?', 'Write it', '`let price: Double = 4`', 'plum'], ['Is the list still empty?', 'Write it', '`var names: [String] = []`', 'persimmon'], ['Does the value come later?', 'Write it', '`let result: Int`', 'lake']], title: 'When to write the type' },
        { code: sw`
let trip = (from: "Oslo", minutes: 45)
trip.from
trip.minutes
let (port, time) = trip
let (_, m) = trip`, title: 'A tuple: several values in one hand', marks: [[1, 'Values with names, no new type needed.'], [2, 'Take one out by its name.'], [4, 'Unpack all of them at once.'], [5, '`_` means: not interested.']] }
      ] },
      { cards: [
        { op: 'Tuple', c: 'moss', title: 'Good for', text: 'A function with two answers, or a pair that you need for three lines.' },
        { op: 'struct', c: 'persimmon', title: 'Better when', text: 'The same values travel together through your whole program. Chapter 4.' },
        { op: 'typealias', c: 'lake', title: 'A second name', text: '`typealias Minutes = Int` makes code easier to read. It is still an `Int`.' }
      ] },
      { note: 'Inferred does not mean loose. Every value has exactly one type, and it never changes.' }
    ]
  });

  KTLAB.clinic('error-clinic', [
    { code: sw`
let boats = 3
print("There are " + boats + " boats")`, line: 2, error: "error: cannot convert value of type 'Int' to expected argument type 'String'", options: [['Use " around boats', 'Then it prints the word boats, not the number.'], ['Put the value into the text with \\( )', ''], ['Write Int(boats)', 'It already is an Int. Text and number still do not add up.']], answer: 1, fixed: sw`
let boats = 3
print("There are \(boats) boats")`, why: 'Swift never turns a number into text on its own. <code>\\( )</code> says that you want it.' },
    { code: sw`
let wait = 5
wait = 10
print(wait)`, line: 2, error: "error: cannot assign to value: 'wait' is a 'let' constant", options: [['Write let wait = 10 on line 2', 'The name already exists here, so that is another error.'], ['Delete line 1', 'Then the name does not exist at all.'], ['Make it a var on line 1', '']], answer: 2, fixed: sw`
var wait = 5
wait = 10
print(wait)`, why: 'The mark is on line 2, but the cure is on line 1. That happens often: read what the message says about the <em>name</em>.' },
    { code: sw`
let price: Double = 4.5
let count = 2
print(price * count)`, line: 3, error: "error: binary operator '*' cannot be applied to operands of type 'Double' and 'Int'", options: [['Double(count)', ''], ['Int(price)', 'It compiles, but 4.5 becomes 4, and half a krone is lost for each ticket.'], ['price * 2.count', 'That is no Swift.']], answer: 0, fixed: sw`
let price: Double = 4.5
let count = 2
print(price * Double(count))`, why: 'Two types cannot meet in one calculation. You decide which one changes, because one way loses the decimals.' },
    { code: sw`
let port = "Bergen"
print("Next stop: " + prt)`, line: 2, error: "error: cannot find 'prt' in scope", options: [['Import a library', 'A library does not know your own names.'], ['Correct the name', ''], ['Write var port', 'The value is fine. Nobody finds the name on line 2.']], answer: 1, fixed: sw`
let port = "Bergen"
print("Next stop: " + port)`, why: '“Cannot find in scope” is nearly always a typing mistake, or a name that lives inside other curly brackets.' },
    { code: sw`
let list = [3, 5, 8]
print(list[3])`, line: 2, ask: 'This one compiles. It stops while it is running. What helps?', error: 'Index out of range', options: [['Ask for list[2], or use list.last', ''], ['Make list a var', 'The list still has only three places.'], ['Write list[3]!', 'There is nothing to unwrap: the place does not exist.']], answer: 0, fixed: sw`
let list = [3, 5, 8]
print(list[2])`, why: 'Three values have the places 0, 1 and 2. A crash like this is not a type problem, so the compiler cannot see it.' }
  ]);
})();
