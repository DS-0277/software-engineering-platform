/* Chapter 7: Functions as Values */
(function () {
  'use strict';
  KTINFO.sheet('function-anatomy', {
    title: 'Anatomy of a function type', c: 'plum', sub: 'How to read it, how to write one down, and how to hand one over.',
    blocks: [
      { cols: [
        { code: 'String Function(String name, {int times}) f;', title: 'The type', c: 'plum', marks: [[1, '`String` in front: what comes out.'], [1, '`Function`: with a capital F.'], [1, '`(…)`: what goes in. The names are only there for the reader.'], [1, '`f`: the variable that holds the function.']] },
        { code: 'f = (name, {times = 1}) {\n  return name * times;\n};', title: 'A value for it', c: 'teal', marks: [[1, 'No name in front, and no types: Dart knows them already.'], [2, 'With braces you need `return`.'], [3, 'And a semicolon, because this is an assignment.']] }
      ] },
      { table: [['`void Function()`', 'nothing', 'nothing', '`() => print(1)`'], ['`int Function(int)`', 'a number', 'a number', '`(n) => n + 1`'], ['`bool Function(String)`', 'a text', 'yes or no', '`(s) => s.isEmpty`'], ['`int Function(T, T)`', 'two of a kind', 'their order', '`(a, b) => a - b`'], ['`int Function(int) Function(int)`', 'a number', 'a function', '`(a) => (b) => a + b`']], head: ['Type', 'Goes in', 'Comes out', 'For example'], title: 'Types you will meet', c: 'mustard' },
      { flow: [['`shout`', 'the function itself, as a value'], ['`apply(shout)`', 'handed over, still not run'], ['`change(value)`', 'the receiver runs it, whenever it likes']], title: 'Without parentheses it waits', c: 'teal' },
      { strip: [['`apply(shout())`', 'runs shout first and passes on its result'], ['`Function f`', 'fits everything, so nothing is checked'], ['`() => { print(1) }`', 'this returns a set, the braces are too many'], ['`onDone()`', 'if it may be null: `onDone?.call()`']], title: 'Often written by mistake', bad: true },
      { note: 'Result on the left, input on the right. Read every function type like that.' }
    ]
  });

  /* 7.2 */
  KT3D.lab('closure-suitcase-3d', {
    set: 'station', view: { dist: 11.5, y: 1.3, z: 0.5, pitch: 0.26 },
    actors: {
      house: ['house', { x: -3.4, z: -0.2, s: 1.1, tag: 'counter()', tone: 'mustard', info: ['The function counter', 'It is over quickly. But something leaves the house.'] }], roof: ['t_roof', { x: -3.4, y: 1.32, z: -0.2, s: 1.1, tint: 'mustard' }],
      a: ['t_suitcase', { x: -2.2, z: 1.0, s: 1.3, tint: 'plum', vis: 0, tag: 'a', tone: 'plum', info: ['() => ++count', 'The function, with its variable packed inside.'] }], b: ['t_suitcase', { x: -2.2, z: 1.0, s: 1.3, tint: 'teal', vis: 0, tag: 'b', tone: 'teal' }],
      ca: ['t_ball', { x: -2.0, y: 1.0, z: 1.0, s: 0.5, tint: 'persimmon', vis: 0, tag: 'count 0', tone: 'persimmon' }], cb: ['t_ball', { x: -2.0, y: 1.0, z: 1.0, s: 0.5, tint: 'persimmon', vis: 0, tag: 'count 0', tone: 'persimmon' }],
      ann: ['ann', { x: 4.4, z: 0.9, s: 0.95, ry: -0.5, tag: 'main()', tone: 'dark' }], bot: ['bot', { x: -5.0, z: 1.4, s: 0.8, ry: 0.4 }]
    },
    scenes: [
      { tab: 'Packed', code: dt`
int Function() counter() {
  var count = 0;
  return () => ++count;
}

void main() {
  final a = counter();
  print(a());
  print(a());
  final b = counter();
  print(b());
  print(a());
}`, start: ['A house and a traveller', '<code>counter</code> makes a function and gives it away.'], steps: [
        { t: 'A variable at home', p: '<code>count</code> is local. Normally it would vanish when the function ends.', line: [2, 7], do: { ca: { vis: 1 }, bot: { x: -4.6, arm: [0, 1.4] } } },
        { t: 'But the function needs it', p: 'So it goes into the suitcase, and the suitcase goes to <code>main</code>.', line: [3, 7], do: { a: { vis: 1, x: 1.0, z: 0.4, hop: 0.5 }, ca: { x: 1.0, y: 1.25, z: 0.4, hop: 0.9 } } },
        { t: 'Call it', p: 'The house is long empty. The function works all the same, with what it carries.', line: [3, 8], out: '1', do: { ca: { tag: 'count 1', hop: 0.4 }, ann: { arm: [1.4, 0] } } },
        { t: 'Again', p: 'The variable is still there, and it remembers.', line: [9], out: '2', do: { ca: { tag: 'count 2', hop: 0.4 } } },
        { t: 'A second suitcase', p: 'A new call, a new variable. The two know nothing of each other.', line: [10, 11], out: '1', do: { b: { vis: 1, x: 2.8, z: 0.4, hop: 0.5 }, cb: { vis: 1, x: 2.8, y: 1.25, z: 0.4, tag: 'count 1' } } },
        { t: 'And the first one', p: 'Goes on where it was.', line: [12], out: '3', do: { ca: { tag: 'count 3', hop: 0.4 }, bot: { eye: 'green', arm: [2.2, 2.2] } } }
      ] },
      { tab: 'Shared', code: dt`
void main() {
  var platform = 1;
  final a = () => 'platform $platform';
  final b = () => platform++;
  b();
  print(a());
}`, set: { house: { vis: 0 }, roof: { vis: 0 }, a: { vis: 1, x: -0.6 }, b: { vis: 1, x: 2.2 }, ca: { vis: 1, x: 0.8, y: 0.25, z: 1.6, s: 0.8, tag: 'platform 1' } }, start: ['Two functions, one variable', 'Both were made in the same place, so both refer to the same <code>platform</code>.'], steps: [
        { t: 'b changes it', p: 'Not a copy: the variable itself.', line: [4, 5], do: { b: { idle: 'nod' }, ca: { tag: 'platform 2', hop: 0.5 } } },
        { t: 'a sees it', p: 'A closure always looks at the present value, not at the one from its birth.', line: [3, 6], out: 'platform 2', do: { b: { idle: '' }, a: { idle: 'nod' }, bot: { arm: [0, 1.5] } } }
      ] }
    ]
  });

  /* 7.3 */
  KTLAB.custom('tear-off-builder', function (box) {
    var J = [
      ['names.forEach((n) => print(n));', 'names.forEach(print);', 'The lambda only passes its argument on.', ['print', 'print()', 'cannot be shortened'], 0],
      ["texts.map((t) => int.parse(t))", 'texts.map(int.parse)', 'A static method, with the element as its argument.', ['parse', 'int.parse', 'cannot be shortened'], 1],
      ['texts.map((t) => t.trim())', '', '<code>trim</code> is called <b>on</b> the element. There is no function that would take the element as an argument.', ['String.trim', 'trim', 'cannot be shortened'], 2],
      ['names.map((n) => Train(n))', 'names.map(Train.new)', 'The unnamed constructor is called <code>new</code>.', ['Train', 'Train.new', 'cannot be shortened'], 1],
      ['numbers.forEach((n) => seen.add(n));', 'numbers.forEach(seen.add);', 'The method stays tied to the set <code>seen</code>.', ['Set.add', 'seen.add', 'cannot be shortened'], 1],
      ['prices.map((p) => fare(p, 2))', '', 'There is a second argument, the 2. It would get lost.', ['fare', 'fare.new', 'cannot be shortened'], 2],
      ['cities.map((c) => Train.express(c))', 'cities.map(Train.express)', 'Named constructors keep their name.', ['Train.express', 'express', 'cannot be shortened'], 0]
    ], wrap = el('div', { style: 'display:grid;gap:12px' }), score = el('div', { class: 'kl-card' }), ok = 0, n = 0;
    function head() { score.innerHTML = '<p>' + (n ? '<b>' + ok + ' of ' + n + ' right.</b> ' : '') + (n === J.length ? 'The rule: <code>(x) => f(x)</code> becomes <code>f</code>. Everything else stays.' : 'What can stand in place of the lambda?') + '</p>'; }
    J.forEach(function (j) {
      var pre = el('pre', { class: 'kl-code', style: 'margin:0' }), row = el('div', { class: 'kl-row' }), note = el('p', { style: 'margin:0' });
      pre.innerHTML = window.highlightCode(j[0], 'dart');
      j[3].forEach(function (o, i) { row.appendChild(KTLAB.btn(o, function () { var r = i === j[4]; n++; if (r) ok++; row.innerHTML = ''; note.innerHTML = '<b>' + (r ? 'Right. ' : 'No, it is <code>' + j[3][j[4]] + '</code>. ') + '</b>' + j[2]; if (j[1]) pre.innerHTML = window.highlightCode(j[1], 'dart'); head(); })); });
      wrap.appendChild(el('div', { class: 'kl-card', style: 'display:grid;gap:8px' }, [pre, row, note]));
    });
    box.appendChild(score); box.appendChild(wrap); head();
  });

  KTINFO.sheet('four-callables', {
    title: 'Four things you can call', c: 'persimmon', sub: 'All of them fit where an `int Function(int)` is wanted.',
    blocks: [
      { cards: [
        { op: 'named', c: 'teal', title: 'A function with a name', code: 'int plusOne(int n) => n + 1;', text: 'Easy to find, to test and to use again.', res: '`apply(plusOne)`' },
        { op: 'lambda', c: 'mustard', title: 'A function without a name', code: '(n) => n + 1', text: 'Short, and needed in this one place.', res: '`apply((n) => n + 1)`' },
        { op: 'tear-off', c: 'moss', title: 'A method taken along', code: 'final f = calculator.add;', text: 'Stays tied to its object.', res: '`apply(calculator.add)`' },
        { op: 'call', c: 'plum', title: 'An object with call', code: 'class Plus(final int by) {\n  int call(int n) => n + by;\n}', text: 'With settings that others can read.', res: '`apply(Plus(1).call)`' }
      ] },
      { cols: [
        { table: [['remembers something', '✕', 'its surroundings', 'its fields'], ['can be asked about it', '✕', '✕', '✓'], ['has more methods', '✕', '✕', '✓']], head: ['', 'named', 'lambda', 'object'], title: 'What it can carry', c: 'plum' },
        { path: [['Used in one place and short?', 'lambda', '', 'mustard'], ['Only passes the argument on?', 'tear-off', '', 'moss'], ['Used more than once?', 'named function', '', 'teal'], ['Settings, or a memory to look into?', 'object with `call`', '', 'plum']], title: 'Which one?' }
      ] },
      { code: 'typedef Fare = int Function(int km);\n\nint total(List<int> trips, Fare fare) {\n  var sum = 0;\n  for (final km in trips) sum += fare(km);\n  return sum;\n}', title: 'And typedef gives the shape a name', c: 'rose', marks: [[1, 'A second name for the type. Nothing new is created.'], [3, 'The parameter now says what it is for.']] },
      { note: 'The receiver does not care which of the four it gets.' }
    ]
  });

  /* 7.5 */
  KTLAB.custom('operator-bench', function (box) {
    var OPS = { '+': ['Money operator +(Money o) =>\n      Money(cents + o.cents);', function (a, b) { return a + b; }, 'm'], '-': ['Money operator -(Money o) =>\n      Money(cents - o.cents);', function (a, b) { return a - b; }, 'm'], '*': ['Money operator *(int times) =>\n      Money(cents * times);', function (a) { return a * 3; }, 'm'], '<': ['bool operator <(Money o) =>\n      cents < o.cents;', function (a, b) { return a < b; }, 'b'], '==': ['bool operator ==(Object o) =>\n      o is Money && o.cents == cents;\n  int get hashCode => cents.hashCode;', function (a, b) { return a === b; }, 'b'] };
    var on = { '+': 1 }, op = '+', a = 1250, b = 380, pre = el('pre', { class: 'kl-code' }), row = el('div', { class: 'kl-row' }), use = el('div', { class: 'kl-row' }), out = el('pre', { class: 'kl-out' }), note = el('div', { class: 'kl-card' });
    var goals = KTLAB.goals(['Try an operator that does not exist yet', 'Then teach it to the class', 'Compare two equal amounts, without <code>==</code> and with it']), failed = {}, plain = false;
    function f(c) { return (c < 0 ? '-' : '') + Math.floor(Math.abs(c) / 100) + '.' + String(Math.abs(c) % 100).padStart(2, '0'); }
    function range(l, get, set) { var i = el('input', { type: 'range', min: 0, max: 2000, step: 10, 'aria-label': l }); i.value = get(); i.oninput = function () { set(+i.value); run(); }; return el('label', { class: 'kl-card', style: 'display:grid;gap:4px' }, [el('span', { text: l }), i]); }
    function run() {
      row.innerHTML = ''; use.innerHTML = '';
      Object.keys(OPS).forEach(function (k) {
        row.appendChild(KTLAB.btn((on[k] ? '− ' : '+ ') + 'operator ' + k, function () { on[k] = !on[k]; run(); }));
        var u = KTLAB.btn('a ' + k + (k === '*' ? ' 3' : ' b'), function () { op = k; run(); }); if (k === op) { u.style.background = '#146b66'; u.style.color = '#fff6e6'; } use.appendChild(u);
      });
      pre.innerHTML = window.highlightCode('class Money(final int cents) {\n' + Object.keys(OPS).filter(function (k) { return on[k]; }).map(function (k) { return '  ' + OPS[k][0] + '\n'; }).join('') + '}\n\nfinal a = Money(' + a + '), b = Money(' + b + ');\nprint(a ' + op + (op === '*' ? ' 3' : ' b') + ');', 'dart');
      var bad = !on[op] && op !== '==', r = OPS[op][1](a, b);
      out.classList.toggle('bad', bad);
      out.textContent = bad ? "Error: The operator '" + op + "' isn't defined for the type 'Money'." : op === '==' && !on['=='] ? 'false' : OPS[op][2] === 'm' ? f(r) : String(r);
      var t = bad ? 'For the compiler this is a method call, and the method does not exist.' : op === '==' && !on['=='] ? 'Every class has <code>==</code> from the start, but it asks: is it the same object? ' + (a === b ? 'These are two objects with the same amount, so: no.' : '') : 'Dart runs <code>a.operator ' + op + '(' + (op === '*' ? '3' : 'b') + ')</code>. The left side decides, the right side is the argument.' + (r < 0 && op === '-' ? ' Is a negative amount all right? That is for you to decide, inside the operator.' : '');
      note.innerHTML = '<p>a is ' + f(a) + ', b is ' + f(b) + '. ' + t + '</p>';
      if (bad) { goals.done(0); failed[op] = 1; } else if (failed[op]) goals.done(1);
      if (op === '==' && a === b) { if (!on['==']) plain = true; else if (plain) goals.done(2); }
    }
    box.appendChild(el('div', { class: 'kl-two' }, [el('div', { style: 'display:grid;gap:12px;align-content:start' }, [row, pre]), el('div', { style: 'display:grid;gap:12px;align-content:start' }, [range('a', function () { return a; }, function (v) { a = v; }), range('b', function () { return b; }, function (v) { b = v; }), KTLAB.btn('Make b as large as a', function () { b = a; run(); }), use, out, note, goals])])); run();
  });
})();
