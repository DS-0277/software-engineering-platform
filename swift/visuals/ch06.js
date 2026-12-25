/* Chapter 6: Functions as Values, Closures */
(function () {
  'use strict';
  KTINFO.sheet('function-types', {
    title: 'Functions are values', c: 'persimmon', sub: 'You can store them, pass them on and get them back. Their type says what goes in and what comes out.',
    blocks: [
      { table: [['`func double(_ n: Int) -> Int`', '`(Int) -> Int`', 'one number in, one out'], ['`func greet(_ s: String)`', '`(String) -> Void`', 'gives nothing back'], ['`func now() -> Int`', '`() -> Int`', 'needs nothing'], ['`func add(a: Int, b: Int) -> Int`', '`(Int, Int) -> Int`', 'labels are not part of the type'], ['`func load() throws -> String`', '`() throws -> String`', 'may fail'], ['`func wait() async`', '`() async -> Void`', 'may take time']], head: ['The function', 'Its type', 'In words'], title: 'Reading a function type', c: 'teal' },
      { cards: [
        { op: 'let f = double', c: 'teal', title: 'Keep it', text: 'Without brackets you mean the function itself, not its result.', res: '`f(4)` → `8`' },
        { op: 'apply(double)', c: 'persimmon', title: 'Hand it over', text: 'Another function decides when to call it, and how often.', res: '`(Int) -> Int` as a parameter' },
        { op: 'makeAdder(5)', c: 'plum', title: 'Get one back', text: 'A function can build a new function and return it.', res: '`-> (Int) -> Int`' },
        { op: '["+": add]', c: 'mustard', title: 'Put it in a table', text: 'A dictionary of functions often replaces a long `switch`.', res: '`table["+"]?(2, 3)`' }
      ] },
      { cols: [
        { code: sw`
func twice(_ f: (Int) -> Int, _ n: Int) -> Int {
    f(f(n))
}
func double(_ n: Int) -> Int { n * 2 }
twice(double, 5)
["4", "7"].compactMap(Int.init)
["b", "a"].map { $0.uppercased() }`, title: 'What may stand where a function is wanted?', marks: [[5, 'The name of a function: `20`.'], [6, 'An initializer. `Int.init` is a function too.'], [7, 'A closure: a function without a name, written on the spot.']] },
        { strip: [['`double(4)`', 'Calls it. You get `8`.'], ['`double`', 'The function itself. Nothing runs.'], ['`let r: Int = double`', 'An error: you have a function, but wanted a number.'], ['`print(double)`', 'Prints `(Function)`. You forgot the brackets.']], title: 'With or without brackets', c: 'lake' }
      ] },
      { note: 'Whenever two functions differ in one line only, make this line a parameter.' }
    ]
  });

  /* 6.2: shrink the closure */
  KTLAB.custom('shrink-closure', function (box) {
    var ST = [
      ['boats.sorted(by: { (a: String, b: String) -> Bool in\n    return a.count < b.count\n})', 'The long form. Everything is written out.', ''],
      ['boats.sorted(by: { (a, b) in\n    return a.count < b.count\n})', '<code>sorted</code> already says that two Strings go in and a Bool comes out.', 'Leave out the types'],
      ['boats.sorted(by: { a, b in\n    return a.count < b.count\n})', 'Without types, the round brackets are not needed either.', 'Leave out the round brackets'],
      ['boats.sorted(by: { a, b in a.count < b.count })', 'One expression is the result, as in a function.', 'Leave out return'],
      ['boats.sorted(by: { $0.count < $1.count })', '<code>$0</code> is the first parameter, <code>$1</code> the second. <code>in</code> goes away too.', 'Leave out the names'],
      ['boats.sorted { $0.count < $1.count }', 'The last closure may stand behind the brackets, and empty brackets disappear.', 'Trailing closure'],
    ];
    var n = 0, chars = el('b'), bar = el('div', { style: 'height:12px;border-radius:6px;background:#17807a;transition:width .4s' }), pre = el('div'), out = el('pre', { class: 'kl-out', text: '["Tern", "Heron", "Osprey"]' }), note = el('div', { class: 'kl-card' });
    var back = KTLAB.btn('← Longer', function () { n--; show(); }), next = KTLAB.btn('', function () { n++; show(); }, 'run');
    var q = KTLAB.goals(['Go from the longest to the shortest form', 'Say which one you would like to read in a year']), pick = el('div', { class: 'kl-row' });
    [['Form 4, with names', 'A good choice whenever somebody has to think: <code>a</code> and <code>b</code> cost nothing.'], ['Form 6, the shortest', 'Good for one short line like this one. With two or more lines, give the parameters names.'], ['Form 1, the longest', 'Correct, but the important part <code>a.count &lt; b.count</code> gets lost between all the words.']].forEach(function (o) { pick.appendChild(el('button', { type: 'button', class: 'kl-pick', text: o[0], onclick: function () { q.done(1); note.innerHTML = '<p>' + o[1] + '</p>'; } })); });
    function show() {
      pre.innerHTML = ''; pre.appendChild(KTLAB.code('let boats = ["Osprey", "Tern", "Heron"]\nlet sorted = ' + ST[n][0])); chars.textContent = ST[n][0].length + ' characters'; bar.style.width = ST[n][0].length / ST[0][0].length * 100 + '%';
      note.innerHTML = '<small>Form ' + (n + 1) + ' of ' + ST.length + '</small><p>' + ST[n][1] + '</p>'; back.disabled = !n; next.disabled = n === ST.length - 1; next.textContent = n === ST.length - 1 ? 'Nothing left to leave out' : ST[n + 1][2] + ' →'; if (n === ST.length - 1) q.done(0);
    }
    box.appendChild(el('div', { class: 'kl-two' }, [el('div', { style: 'display:grid;gap:10px;align-content:start' }, [pre, out, el('div', { style: 'background:#dbc89f;border-radius:6px' }, [bar]), chars]), el('div', { style: 'display:grid;gap:10px;align-content:start' }, [note, el('div', { class: 'kl-row' }, [back, next]), pick, q])]));
    show();
  });

  /* 6.3: the packed sea bag */
  KT3D.lab('sea-bag-3d', {
    set: 'quay', view: { dist: 10.3, y: 1.0, z: 0.6, pitch: 0.34 },
    actors: {
      yard: ['bench', { x: -2.9, z: 0.2, s: 0.75, tag: 'makeCounter()', tone: 'dark', info: ['The function', 'It makes the bag and is then finished.'] }],
      bag: ['seabag', { x: -2.8, y: 0.7, z: 0.3, s: 0.9, vis: 0, info: ['A closure', 'Some code, and a bag with everything that the code needs.'] }],
      n: ['t_ball', { x: -2.0, y: 0.7, z: 0.6, s: 0.75, tint: 'mustard', vis: 0, info: ['The variable <code>count</code>', 'It lives as long as the bag does.'] }],
      bag2: ['seabag', { x: -2.8, y: 0.7, z: 0.3, s: 0.9, vis: 0, info: ['A second closure', 'With a <code>count</code> of its own.'] }], n2: ['t_ball', { x: -2.0, y: 0.7, z: 0.6, s: 0.75, tint: 'rose', vis: 0 }],
      wind: ['t_pennant', { x: 0.2, y: 1.6, z: -0.2, s: 1.6, tint: 'teal', vis: 0 }], pole: ['rope_post', { x: 0.2, z: -0.2, sy: 2.6, vis: 0 }],
      note: ['t_card', { x: 3.4, y: 0.3, z: 1.5, s: 1.1, tint: 'cream', vis: 0 }],
      ann: ['ann', { x: 1.9, z: -0.3, s: 1.05, ry: -0.3, info: ['The caller', 'She carries the bag and does not know what is in it.'] }]
    },
    scenes: [
      { tab: 'A bag for the journey', code: sw`
func makeCounter() -> () -> Int {
    var count = 0
    return {
        count += 1
        return count
    }
}
let north = makeCounter()
print(north())
print(north())
let south = makeCounter()
print(south(), north())`, start: ['A workshop for counters', 'The function makes a small piece of code and gives it away.'], steps: [
        { t: 'A variable is made', p: '<code>count</code> belongs to this call of the function.', line: [2, 8], do: { n: { vis: 1, tag: 'count = 0', tone: 'mustard' } } },
        { t: 'It goes into the bag', p: 'The closure uses <code>count</code>, so it packs the variable. Not a copy: the variable itself.', line: [3, 4], do: { bag: { vis: 1 }, n: { x: -2.8, y: 1.2, z: 0.3, hop: 0.8, s: 0.6 } } },
        { t: 'The function is over, the bag is not', p: 'Normally a local variable would be gone now. This one travels on.', line: [8], do: { bag: { x: 0.6, y: 0, z: 1.3, hop: 1, tag: 'north', tone: 'lake' }, n: { x: 0.6, y: 0.5, z: 1.3, hop: 1, tag: '' }, yard: { tag: '' } } },
        { t: 'Call it', p: 'The code looks into its own bag, adds one and puts the variable back.', line: [9], out: '1', do: { n: { y: 1.25, tag: 'count = 1', idle: 'bob' } } },
        { t: 'And again', p: 'It remembers.', line: [10], out: '2', do: { n: { tag: 'count = 2', hop: 0.3 } } },
        { t: 'A second bag', p: 'Another call of <code>makeCounter</code>, another variable. The two know nothing of each other.', line: [11], do: { bag2: { vis: 1, x: 3.2, y: 0, z: 1.3, hop: 1, tag: 'south', tone: 'rose' }, n2: { vis: 1, x: 3.2, y: 1.25, z: 1.3, s: 0.6, hop: 1, tag: 'count = 0', tone: 'rose' } } },
        { t: 'Each one counts alone', p: 'South begins at 1, north carries on with 3.', line: [12], out: '1 3', do: { n: { tag: 'count = 3', hop: 0.3 }, n2: { tag: 'count = 1', hop: 0.3 } } }
      ] },
      { tab: 'Live or noted', code: sw`
var wind = 5
let live = { print("live:", wind) }
let noted = { [wind] in print("noted:", wind) }
wind = 20
live()
noted()`, set: { yard: { vis: 0 }, pole: { vis: 1 }, wind: { vis: 1, tag: 'wind = 5', tone: 'teal' }, ann: { x: 4.3 } }, start: ['Two ways to pack', 'A flag shows how strong the wind is.'], steps: [
        { t: 'live packs the flag', p: 'Only a rope to the variable goes into this bag. Whatever happens to the flag, it will see it.', line: [2], do: { bag: { vis: 1, x: -2.2, y: 0, z: 1.2, hop: 0.7, tag: 'live', tone: 'lake' } } },
        { t: 'noted writes it down', p: 'The square brackets make a note of the value <b>now</b>: 5.', line: [3], do: { bag2: { vis: 1, x: 2.4, y: 0, z: 1.2, hop: 0.7, tag: 'noted', tone: 'rose' }, note: { vis: 1, x: 2.4, y: 1.15, z: 1.2, hop: 1, tag: 'wind: 5', tone: 'dark' } } },
        { t: 'A storm comes up', p: 'The variable changes after both bags are packed.', line: [4], do: { wind: { tag: 'wind = 20', tint: 'red', tone: 'red', idle: 'shake' } } },
        { t: 'live sees the storm', p: 'It looks at the flag at the moment when it runs.', line: [5], out: 'live: 20', do: { bag: { hop: 0.4, idle: 'bob' } } },
        { t: 'noted reads its note', p: 'Still 5. Neither one is wrong. You decide which one you need.', line: [6], out: 'noted: 5', do: { bag: { idle: '' }, bag2: { hop: 0.4, idle: 'bob' }, note: { idle: 'bob', hop: 0.4 } } }
      ] }
    ]
  });

  KTINFO.sheet('escaping-map', {
    title: 'Now, later or perhaps never', c: 'plum', sub: 'What a function does with a closure decides how you have to write the parameter.',
    blocks: [
      { cards: [
        { op: '() -> Void', c: 'teal', title: 'Now', text: 'It runs during the call and is then forgotten. The normal case, and the fastest.', res: '`map`, `filter`, `sorted`' },
        { op: '@escaping', c: 'persimmon', title: 'Later', text: 'The function keeps it in a property or gives it to a task. It outlives the call.', res: 'callbacks, buttons, queues' },
        { op: '@autoclosure', c: 'plum', title: 'Perhaps never', text: 'You write a plain value, Swift packs it into a closure. It is only worked out when needed.', res: '`??`, `&&`, `assert`' }
      ] },
      { cols: [
        { code: sw`
final class Harbour {
    var waiting: [() -> Void] = []
    func now(_ work: () -> Void) {
        work()
    }
    func later(_ work: @escaping () -> Void) {
        waiting.append(work)
    }
}`, title: 'The difference in code', marks: [[4, 'Runs here. After the bracket nobody has it any more.'], [7, 'Kept. Without `@escaping`: `converting non-escaping parameter \'work\' to generic parameter \'Element\' may allow it to escape`.']] },
        { path: [['Do you call it before the function ends?', 'Write nothing', 'nothing special', 'teal'], ['Do you store it or start a Task with it?', '`@escaping`', 'think of `[weak self]`', 'persimmon'], ['Is it a value that is seldom needed?', '`@autoclosure`', 'use it rarely', 'plum'], ['Both?', '`@autoclosure @escaping`', 'the order does not matter', 'lake']], title: 'What do I write?' }
      ] },
      { strip: [['It keeps everything in its bag', 'Pictures, screens, whole objects stay in memory for as long.'], ['Inside a class you write `self`', 'So that the reader sees: this closure holds the object.'], ['Two that hold each other', 'never go away. Chapter 11 shows the way out.']], title: 'Why later is more dangerous', bad: true },
      { note: 'An optional closure, such as `var onDone: (() -> Void)?`, always escapes. Swift knows this and does not ask for the word.' }
    ]
  });

  /* 6.5: the sorting quay */
  (function () {
    var A = {
      belt1: ['belt', { x: -3.6, z: 0.9, s: 1.0 }], belt2: ['belt', { x: -1.6, z: 0.9, s: 1.0 }], belt3: ['belt', { x: 0.4, z: 0.9, s: 1.0 }], belt4: ['belt', { x: 2.4, z: 0.9, s: 1.0 }],
      filt: ['gate', { x: -2.2, z: 0.6, ry: 1.57, s: 0.85, tag: 'filter', tone: 'teal', info: ['filter', 'It asks a question about every piece. Only a yes gets through.'] }],
      mapper: ['machine', { x: 0.4, z: -0.35, s: 0.95, tag: 'map', tone: 'plum', info: ['map', 'It changes every piece. As many come out as went in.'] }],
      red: ['net', { x: 4.4, z: 0.9, s: 0.9, tag: 'reduce', tone: 'mustard', info: ['reduce', 'It puts everything together into one value.'] }],
      total: ['t_star', { x: 4.4, y: 0.75, z: 0.9, s: 1, tint: 'gold', vis: 0 }]
    };
    [['a', 40, -4.4], ['b', 5, -3.8], ['c', 120, -3.2]].forEach(function (p, i) {
      A[p[0]] = [['t_sack', 't_barrel', 't_sack'][i], { x: p[2], y: 0.7, z: 0.9, s: [0.62, 0.55, 0.85][i], tint: ['persimmon', 'lake', 'moss'][i], tag: String(p[1]), tone: ['persimmon', 'lake', 'moss'][i], vis: 0, info: ['A piece of cargo', p[1] + ' kg'] }];
    });
    KT3D.lab('sorting-quay-3d', {
      set: 'quay', view: { dist: 11.3, y: 0.95, z: 0.6, pitch: 0.34 }, actors: A,
      scenes: [
        { tab: 'filter, map, reduce', code: sw`
let weights = [40, 5, 120]
let total = weights
    .filter { $0 >= 10 }
    .map { $0 * 2 }
    .reduce(0) { sum, w in sum + w }
print(total)
print(weights)`, start: ['Three stations on the quay', 'One lets only some pieces through, one changes them, one collects them.'], steps: [
          { t: 'The cargo arrives', p: 'Three weights lie on the belt.', line: [1], do: { a: { vis: 1 }, b: { vis: 1 }, c: { vis: 1 } } },
          { t: 'filter asks: at least 10?', p: 'The 5 has to stay outside. The others keep their order.', line: [3], do: { a: { x: -1.6 }, c: { x: -0.9 }, b: { x: -2.9, y: 0, z: 2.2, hop: 0.5, idle: 'shake', wait: 0.3 } } },
          { t: 'map doubles', p: 'Every piece goes through the machine. Two go in, two come out.', line: [4], do: { a: { x: 1.4, tag: '80', wait: 0.1 }, c: { x: 2.2, tag: '240' }, b: { idle: '', vis: 0 }, mapper: { idle: 'shake' } } },
          { t: 'reduce collects', p: 'It begins with 0, then 0 + 80, then 80 + 240.', line: [5], do: { mapper: { idle: '' }, a: { x: 4.2, y: 0.3, hop: 0.8, tag: '' }, c: { x: 4.6, y: 0.35, hop: 0.9, tag: '', wait: 0.3 } } },
          { t: 'One value is left', p: 'Out of a list came a number.', line: [6], out: '320', do: { a: { vis: 0 }, c: { vis: 0 }, total: { vis: 1, hop: 0.6, tag: '320', tone: 'gold', idle: 'spin' } } },
          { t: 'The old list is untouched', p: 'Each station made something new. Nobody changed <code>weights</code>.', line: [7], out: '[40, 5, 120]', do: { a: { vis: 1, x: -4.4, y: 0.7, tag: '40' }, b: { vis: 1, x: -3.8, y: 0.7, z: 0.9 }, c: { vis: 1, x: -3.2, y: 0.7, tag: '120' } } }
        ] },
        { tab: 'Another order', code: sw`
let weights = [40, 5, 120]
let total = weights
    .map { $0 * 2 }
    .filter { $0 >= 10 }
    .reduce(0, +)
print(total)`, set: { mapper: { x: -2.0 }, filt: { x: 0.4 } }, start: ['The stations are swapped', 'The same three steps, but now the machine comes first.'], steps: [
          { t: 'The cargo arrives', p: 'The same three pieces.', line: [1], do: { a: { vis: 1 }, b: { vis: 1 }, c: { vis: 1 } } },
          { t: 'map works on all three', p: 'The 5 becomes 10 before anybody asks.', line: [3], do: { a: { x: -1.6, tag: '80' }, b: { x: -0.9, tag: '10' }, c: { x: -0.2, tag: '240' }, mapper: { idle: 'shake' } } },
          { t: 'Now it gets through', p: '10 is at least 10. The order of the stations changes the result, and also how much work there is.', line: [4], do: { mapper: { idle: '' }, a: { x: 1.4 }, b: { x: 2.1 }, c: { x: 2.8 } } },
          { t: 'Another total', p: '80 + 10 + 240. If you can, filter first: then the other stations have less to do.', line: [5, 6], out: '330', do: { a: { x: 4.4, y: 0.3, vis: 0, hop: 0.7 }, b: { x: 4.4, y: 0.3, vis: 0, hop: 0.7 }, c: { x: 4.4, y: 0.3, vis: 0, hop: 0.7 }, total: { vis: 1, hop: 0.6, tag: '330', tone: 'gold', idle: 'spin', wait: 0.5 } } }
        ] }
      ]
    });
  })();

  /* 6.6: key path finder */
  KTLAB.custom('path-finder', function (box) {
    var DATA = { name: 'Bergen', master: { name: 'Ada', phone: '55 12' }, piers: [{ number: 1, boat: 'Heron' }, { number: 2, boat: 'Tern' }] };
    var NODES = [['', 'Harbour', 0], ['name', 'name', 1], ['master', 'master', 1], ['master.name', 'name', 2], ['master.phone', 'phone', 2], ['piers', 'piers', 1], ['piers.count', 'count', 2], ['piers[0]', '[0]', 2], ['piers[0].boat', 'boat', 3], ['piers[1]', '[1]', 2], ['piers[1].boat', 'boat', 3]];
    var TYPE = { '': 'Harbour', name: 'String', master: 'Master', 'master.name': 'String', 'master.phone': 'String', piers: '[Pier]', 'piers.count': 'Int', 'piers[0]': 'Pier', 'piers[0].boat': 'String', 'piers[1]': 'Pier', 'piers[1].boat': 'String' };
    var VAL = { '': 'Harbour(…)', name: 'Bergen', master: 'Master(name: "Ada", …)', 'master.name': 'Ada', 'master.phone': '55 12', piers: '[Pier(…), Pier(…)]', 'piers.count': '2', 'piers[0]': 'Pier(number: 1, …)', 'piers[0].boat': 'Heron', 'piers[1]': 'Pier(number: 2, …)', 'piers[1].boat': 'Tern' };
    var TASKS = [['master.name', 'the name of the harbour master'], ['piers.count', 'how many piers there are'], ['piers[1].boat', 'the boat at the second pier']], t = 0;
    var tree = el('div', { style: 'display:grid;gap:6px' }), pre = el('div'), out = el('pre', { class: 'kl-out' }), note = el('div', { class: 'kl-card' }), goals = KTLAB.goals(TASKS.map(function (x) { return 'Find ' + x[1]; }));
    NODES.forEach(function (n) { tree.appendChild(el('button', { type: 'button', class: 'kl-pick mono', style: 'margin-left:' + n[2] * 22 + 'px;text-align:left', text: n[0] ? (n[1][0] === '[' ? '' : '.') + n[1] : 'harbour', onclick: function () { pick(n[0]); } })); });
    function pick(p) {
      [].forEach.call(tree.children, function (b, i) { b.classList.toggle('good', !!p && (p === NODES[i][0] || p.indexOf(NODES[i][0] + '.') === 0 || p.indexOf(NODES[i][0] + '[') === 0) || !NODES[i][0]); });
      var kp = '\\Harbour.' + (p || 'self'), fix = TYPE[p] === 'Int' || /^(name|master\.name|master\.phone|piers\[\d\]\.boat|piers|master|piers\[\d\]|)$/.test(p);
      pre.innerHTML = ''; pre.appendChild(KTLAB.code('let path = ' + kp + '\nprint(harbour[keyPath: path])')); out.textContent = VAL[p];
      TASKS.forEach(function (x, i) { if (x[0] === p) goals.done(i); });
      note.innerHTML = '<p>The type of <code>path</code>: <code>' + (p === 'piers.count' ? 'KeyPath' : 'WritableKeyPath') + '&lt;Harbour, ' + TYPE[p] + '&gt;</code>. From a Harbour to ' + (/^[AIEOU\[]/.test(TYPE[p]) ? 'an' : 'a') + ' ' + TYPE[p] + '.' + (p === 'piers.count' ? ' You can only read <code>count</code>, so this path cannot write.' : ' With it you can also write: <code>harbour[keyPath: path] = …</code>') + '</p>';
    }
    box.appendChild(el('div', { class: 'kl-two' }, [tree, el('div', { style: 'display:grid;gap:10px;align-content:start' }, [pre, out, note, goals])]));
    pick('name');
  });
})();
