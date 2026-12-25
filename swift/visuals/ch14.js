/* Chapter 14: Special Tools */
(function () {
  'use strict';
  /* 14.1: a gauge with limits */
  KT3D.lab('limit-gauge-3d', {
    set: 'boathouse', view: { dist: 9.8, y: 1.05, z: 0.5, pitch: 0.28 },
    actors: {
      gauge: ['gauge', { x: 0.2, z: 0.2, s: 1.25, info: ['The wrapper', 'A small machine around one value. Everybody sees only the hand.'] }],
      hand: ['t_needle', { x: 0.2, y: 1.6, z: 0.36, s: 1.35, rz: 0.9, tint: 'red', info: ['wrappedValue', 'The value that everybody works with.'] }],
      v: ['t_ball', { x: -3.4, y: 0, z: 1.5, s: 0.9, tint: 'mustard', vis: 0, info: ['A new value', 'It has to go through the machine.'] }],
      box: ['open_crate', { x: 2.7, z: 0.6, s: 0.95, tag: 'speed: 5', tone: 'teal', info: ['The property', 'From outside it is an ordinary Int.'] }],
      star: ['t_star', { x: 0.2, y: 2.9, z: 0.2, s: 0.8, tint: 'gold', vis: 0, info: ['projectedValue', 'Something extra, behind the dollar sign.'] }],
      bot: ['bot', { x: -2.6, z: -0.5, s: 0.95, ry: 0.5, info: ['The caller', 'He writes boat.speed = 50 and does not know about the machine.'] }]
    },
    scenes: [
      { tab: 'Within limits', code: sw`
@propertyWrapper
struct Limited {
    private var value = 0
    private(set) var projectedValue = false
    var wrappedValue: Int {
        get { value }
        set {
            value = min(max(newValue, 0), 12)
            projectedValue = value != newValue
        }
    }
    init(wrappedValue: Int) { self.wrappedValue = wrappedValue }
}
struct Boat { @Limited var speed = 5 }
var boat = Boat()
boat.speed = 9
print(boat.speed, boat.$speed)
boat.speed = 50
print(boat.speed, boat.$speed)`, start: ['A gauge from 0 to 12', 'The property <code>speed</code> has a machine around it. One word put it there: <code>@Limited</code>.'], steps: [
        { t: 'The first value too', p: 'What stands behind the <code>=</code> goes through the machine as well: <code>init(wrappedValue: 5)</code>.', line: [14, 12], do: { hand: { rz: 0.3 }, gauge: { tag: '0 to 12', tone: 'dark' } } },
        { t: 'A normal assignment', p: '9 lies within the limits.', line: [16, 8], do: { v: { vis: 1, x: 0.2, y: 0.9, z: 1.0, hop: 1, tag: '9', tone: 'mustard' }, hand: { rz: -0.7, wait: 0.4 }, bot: { arm: [0, 1.6] } } },
        { t: 'It gets through unchanged', p: '<code>$speed</code> is the extra answer: was something cut off? No.', line: [17], out: '9 false', do: { v: { vis: 0 }, box: { tag: 'speed: 9' }, bot: { arm: [0, 0] } } },
        { t: 'Far too much', p: '50 goes in, 12 comes out. The machine does this at every access, without anybody having to remember.', line: [18, 8, 9], do: { v: { vis: 1, x: 0.2, y: 0.9, z: 1.0, tag: '50', tone: 'red', idle: 'shake' }, hand: { rz: -1.6, wait: 0.3 }, gauge: { idle: 'shake' } } },
        { t: 'Cut off, and it says so', p: 'The dollar sign tells you. What it means is decided by each wrapper. For <code>@State</code> in SwiftUI, <code>$name</code> is a binding.', line: [19], out: '12 true', do: { v: { vis: 0 }, gauge: { idle: '' }, box: { tag: 'speed: 12' }, star: { vis: 1, tag: '$speed: true', tone: 'gold', idle: 'spin' } } }
      ] },
      { tab: 'What is really there', loose: true, code: sw`
struct Boat {
    private var _speed = Limited(wrappedValue: 5)
    var speed: Int {
        get { _speed.wrappedValue }
        set { _speed.wrappedValue = newValue }
    }
    var $speed: Bool { _speed.projectedValue }
}`, set: { gauge: { tag: '_speed', tone: 'plum' }, star: { vis: 1, tag: '$speed', tone: 'gold' }, box: { tag: 'speed', tone: 'teal' }, hand: { rz: 0.3 } }, start: ['Open the machine', 'The compiler makes three things out of your one line.'], steps: [
        { t: '_speed: the machine', p: 'The stored value is the wrapper itself. Inside the struct you can reach it with an underscore.', line: [2], do: { gauge: { idle: 'glow' }, hand: { idle: 'shake' } } },
        { t: 'speed: the window', p: 'A computed property that passes everything on.', line: [3, 4, 5], do: { hand: { idle: '' }, box: { idle: 'bob' } } },
        { t: '$speed: the extra', p: 'It is only there if the wrapper has a <code>projectedValue</code>.', line: [7], do: { box: { idle: '' }, star: { idle: 'spin' } } }
      ] }
    ]
  });

  /* 14.2: the builder unfolder */
  KTLAB.custom('builder-unfolder', function (box) {
    var P = [
      ['a line', '    "Heron 08:15"', 'let v# = B.buildExpression("Heron 08:15")', 'buildExpression', 'Every line goes through here first, and becomes an array.'],
      ['if', '    if isNight { "lights on" }', 'let v# = B.buildOptional(\n        isNight ? B.buildBlock(…) : nil)', 'buildOptional', 'If the condition is false, <code>nil</code> goes in. Without this method, <code>if</code> does not compile.'],
      ['if … else', '    if isFull { "full" } else { "free" }', 'let v# = isFull\n        ? B.buildEither(first: …)\n        : B.buildEither(second: …)', 'buildEither', 'Two methods, one for each side. SwiftUI uses that to know which side was shown.'],
      ['for', '    for n in 1...2 { "pier \\(n)" }', 'let v# = B.buildArray([\n        B.buildBlock(…), B.buildBlock(…)])', 'buildArray', 'Every round gives one part, and all of them come here together.']
    ], on = { 0: 1 }, last = 0, row = el('div', { class: 'kl-row' }), left = el('div'), right = el('div'), need = el('div', { class: 'kl-row' }), note = el('div', { class: 'kl-card' }), goals = KTLAB.goals(['Switch all four on', 'Find the smallest builder that works']);
    P.forEach(function (p, i) { row.appendChild(el('button', { type: 'button', class: 'kl-pick mono', text: p[0], onclick: function () { on[i] = !on[i]; last = i; show(); } })); });
    function show() {
      var ks = [0, 1, 2, 3].filter(function (i) { return on[i]; }); [].forEach.call(row.children, function (b, i) { b.classList.toggle('good', !!on[i]); });
      if (ks.length === 4) goals.done(0); if (!ks.length) goals.done(1);
      left.innerHTML = ''; left.appendChild(KTLAB.code('board {\n' + ks.map(function (i) { return P[i][1]; }).join('\n') + (ks.length ? '\n' : '') + '}'));
      right.innerHTML = ''; right.appendChild(KTLAB.code('board {\n' + ks.map(function (i, n) { return '    ' + P[i][2].replace('#', n); }).join('\n') + (ks.length ? '\n' : '') + '    return B.buildBlock(' + ks.map(function (i, n) { return 'v' + n; }).join(', ') + ')\n}'));
      need.innerHTML = ''; ['buildBlock'].concat(ks.map(function (i) { return P[i][3]; })).forEach(function (m) { need.appendChild(el('span', { class: 'kl-pick mono good', style: 'cursor:default', text: m })); });
      note.innerHTML = '<p>' + (!ks.length ? 'Empty brackets. <code>buildBlock()</code> without parts is enough, and it is the only method that every builder must have.' : on[last] ? P[last][4] : 'Gone. One method less is needed.') + '</p>';
    }
    box.appendChild(row); box.appendChild(el('div', { class: 'kl-two' }, [el('div', { style: 'display:grid;gap:8px;align-content:start' }, [el('b', { text: 'What you write' }), left, note]), el('div', { style: 'display:grid;gap:8px;align-content:start' }, [el('b', { text: 'What the compiler makes of it' }), right, el('b', { text: 'The builder B needs' }), need, goals])])); show();
  });

  KTINFO.sheet('macro-sheet', {
    title: 'Macros, before and after', c: 'plum', sub: 'A macro reads your code while it is being compiled and writes more code next to it. It never deletes anything.',
    blocks: [
      { cols: [
        { code: sw`
@Observable
final class Ferry {
    var seats = 4
}`, title: 'You write', c: 'teal' },
        { code: sw`
final class Ferry {
    var seats: Int {
        get { access(keyPath: \.seats); return _seats }
        set { withMutation(keyPath: \.seats) {
            _seats = newValue } }
    }
    private var _seats = 4
}
extension Ferry: Observable {}`, title: 'The compiler gets (shortened)', c: 'persimmon', marks: [[3, 'Writes down who has read.'], [4, 'Tells them when something changes.'], [9, 'And a protocol on top.']] }
      ] },
      { cards: [
        { op: '#name(…)', c: 'teal', title: 'Freestanding', text: 'Stands on its own, where a value or a declaration would stand.', res: '`#expect`, `#Predicate`, `#warning`' },
        { op: '@Name', c: 'plum', title: 'Attached', text: 'Stands in front of a type, a property or a function, and adds to it.', res: '`@Observable`, `@Test`, `@Model`' }
      ] },
      { flow: [['Your code', 'The compiler reads it and finds the macro.', null, 'teal'], ['A small program', 'The macro runs on your computer, closed off from files and the network.', null, 'mustard'], ['New code', 'It is put in at this place and checked like yours.', null, 'plum'], ['The finished program', 'The macro itself is not in it.', null, 'moss']], title: 'When does it run?', c: 'lake' },
      { cols: [
        { path: [['Same code again and again, with functions?', 'A function', 'always first', 'teal'], ['The same behaviour around a property?', 'A property wrapper', 'lesson 1', 'mustard'], ['The same methods for many types?', 'A protocol with an extension', 'Chapter 8', 'lake'], ['It needs the source text itself, or new names?', 'A macro', 'last of all', 'plum']], title: 'Do I need my own?' },
        { strip: [['Look at it', 'In Xcode: right-click, **Expand Macro**.'.replace(/\*\*/g, '')], ['Stop in it', 'Breakpoints work in the expanded code too.'], ['Mind the time', 'A package with macros builds SwiftSyntax. The first build takes longer.']], title: 'Good to know', c: 'rose' }
      ] },
      { note: 'A macro is safe to read about and expensive to write. Use those of others with joy, and your own rarely.' }
    ]
  });

  /* 14.4: build a subscript */
  KTLAB.slots('subscript-builder', {
    code: sw`
struct Deck {
    var seats = [["Ada", "Bo"], ["Cleo", "-"]]
    subscript({{head}}) -> {{type}} {
        get { {{get}} }
        {{set}}
    }
}
var deck = Deck()
print({{call}})`,
    slots: { head: ['row: Int, seat: Int', 'row row: Int, seat: Int', 'row: Int, seat: Int = 0'], type: ['String', 'String?'], get: ['seats[row][seat]', 'row < 2 && seat < 2 ? seats[row][seat] : nil'], set: ['set { seats[row][seat] = newValue }', ''], call: ['deck[1, 0]', 'deck[row: 1, 0]', 'deck[1]', 'deck[9, 0]'] },
    check: function (v) {
      var bad = function (m, n) { return { bad: true, out: 'error: ' + m, note: n }; }, lab = /^row row/.test(v.head), def = /= 0/.test(v.head), opt = v.type === 'String?', safe = /nil/.test(v.get);
      if (safe && !opt) return bad("'nil' is not compatible with expected result type 'String'", 'If there may be nothing, the type has to say so: <code>String?</code>.');
      if (opt && v.set) return bad("value of optional type 'String?' must be unwrapped to a value of type 'String'", 'In <code>set</code>, <code>newValue</code> is now an optional too, and the list holds plain texts. Leave the setter out, or open the value first.');
      if (v.call === 'deck[1]' && !def) return bad("missing argument for parameter #2 in subscript", 'Two parameters, one value. A default value would help.');
      if (v.call === 'deck[row: 1, 0]' && !lab) return bad("extraneous argument label 'row:' in subscript", 'Unlike functions, a subscript has <b>no</b> label at the call unless you write the name twice.');
      if (v.call !== 'deck[row: 1, 0]' && lab) return bad("missing argument label 'row:' in subscript", 'Now the label belongs to it: <code>deck[row: 1, 0]</code>.');
      if (v.call === 'deck[9, 0]' && !safe) return { bad: true, out: 'Fatal error: Index out of range', note: 'It compiles, and then it stops. A subscript may crash like that of an array, or answer with an optional.' };
      var val = v.call === 'deck[9, 0]' ? 'nil' : opt ? 'Optional("Cleo")' : 'Cleo';
      return { out: val, note: v.call === 'deck[9, 0]' ? 'A gentle answer for a seat that does not exist.' : v.set ? 'With <code>set</code>, you can also write <code>deck[1, 1] = "Dan"</code>.' : 'Without <code>set</code>, it can only be read.' };
    },
    goals: [['Print <code>Cleo</code>', function (v, r) { return r.out === 'Cleo'; }], ['Call it with only one number', function (v, r) { return v.call === 'deck[1]' && !r.bad; }], ['Ask for row 9 without a crash', function (v, r) { return v.call === 'deck[9, 0]' && !r.bad; }]]
  });

  KTINFO.sheet('operator-levels', {
    title: 'Who goes first?', c: 'mustard', sub: 'Every operator between two values has a level. The higher one is worked out first.',
    blocks: [
      { table: [['`<<  >>`', '`BitwiseShift`', '`1 << 3 + 1` is `(1 << 3) + 1`'], ['`*  /  %  &`', '`Multiplication`', 'before plus and minus'], ['`+  -  |  ^`', '`Addition`', 'from left to right'], ['`...  ..<`', '`RangeFormation`', '`0..<n + 1` needs no brackets'], ['`is  as  as?`', '`Casting`', ''], ['`??`', '`NilCoalescing`', 'from right to left'], ['`==  <  >  ~=`', '`Comparison`', 'not one after another: `a < b < c` is an error'], ['`&&`', '`LogicalConjunction`', 'before `||`'], ['`||`', '`LogicalDisjunction`', ''], ['`? :`', '`Ternary`', ''], ['`=  +=  -=`', '`Assignment`', 'last of all']], head: ['Operators', 'Level (… Precedence)', 'Remember'], title: 'From strong to weak', c: 'mustard' },
      { cols: [
        { code: sw`
struct Position { var x = 0, y = 0
    static func + (a: Position, b: Position) -> Position {
        Position(x: a.x + b.x, y: a.y + b.y)
    }
}
infix operator ** : MultiplicationPrecedence
func ** (a: Int, n: Int) -> Int {
    (0..<n).reduce(1) { r, _ in r * a }
}`, title: 'Known and new', marks: [[2, 'A known sign for your own type: only a function. The level stays the same.'], [6, 'A new sign has to be declared first, with its level.'], [7, 'Then comes an ordinary function.']] },
        { path: [['Does everybody know what it means?', 'Go ahead', '`+` for positions, `==`, `<`', 'moss'], ['Do you have to explain it once?', 'Better a method', '`a.joined(with: b)`', 'mustard'], ['Is it only shorter to type?', 'Leave it', 'the reader pays for it', 'red']], title: 'Should you?' }
      ] },
      { note: 'Brackets cost nothing. If you have to look at this table, the reader of your code has to as well.' }
    ]
  });

  /* 14.6: the regex tester */
  KTLAB.custom('regex-tester', function (box) {
    var TEXT = 'Heron NO123 arrives 08:15 at pier 4\nTern SE77 arrives 9:40 at pier 12\ncall 55 12 34 56, room b7', TASK = [['Find all times', ['08:15', '9:40']], ['Find both boat numbers', ['NO123', 'SE77']], ['Find the piers, with the word', ['pier 4', 'pier 12']]];
    var input = el('input', { type: 'text', class: 'kl-pick mono', 'aria-label': 'Pattern', style: 'width:100%;box-sizing:border-box;text-align:left', value: '\\d+', spellcheck: 'false' }), view = el('div', { class: 'kl-card', style: 'white-space:pre-wrap;line-height:2;font-family:ui-monospace,monospace;font-size:15px' }), found = el('pre', { class: 'kl-out' }), note = el('div', { class: 'kl-card' }), chips = el('div', { class: 'kl-row' }), goals = KTLAB.goals(TASK.map(function (t) { return t[0]; }));
    [['\\d', 'a digit'], ['\\w', 'a letter or digit'], ['[A-Z]', 'a capital'], ['+', 'at least one'], ['?', 'maybe'], ['{2}', 'exactly two'], [':', 'a colon'], ['( )', 'a group'], ['|', 'or'], ['pier ', 'these letters']].forEach(function (c) { chips.appendChild(el('button', { type: 'button', class: 'kl-pick mono', title: c[1], text: c[0], onclick: function () { var a = input.selectionStart, b = input.selectionEnd, s = c[0].replace('( )', '()'); input.value = input.value.slice(0, a) + s + input.value.slice(b); a += s === '()' ? 1 : s.length; input.focus(); input.setSelectionRange(a, a); show(); note.innerHTML = '<p><code>' + c[0] + '</code>: ' + c[1] + '</p>'; } })); });
    function show() {
      var re, ms = [], at = 0; view.innerHTML = '';
      try { re = new RegExp(input.value, 'g'); } catch (e) { found.classList.add('bad'); found.textContent = 'This pattern is not finished yet. In Swift, try Regex(…) would throw an error here.'; view.textContent = TEXT; return; }
      found.classList.remove('bad');
      TEXT.replace(re, function (m) { var i = arguments[arguments.length - 2]; if (m) ms.push([i, m]); return m; });
      ms.forEach(function (m, k) { view.appendChild(document.createTextNode(TEXT.slice(at, m[0]))); view.appendChild(el('mark', { style: 'background:' + ['#d99a12', '#7fb8a8'][k % 2] + ';color:#2a1c12;border-radius:4px;padding:2px 0', text: m[1] })); at = m[0] + m[1].length; }); view.appendChild(document.createTextNode(TEXT.slice(at)));
      found.textContent = ms.length ? '[' + ms.map(function (m) { return '"' + m[1] + '"'; }).join(', ') + ']' : '[]';
      TASK.forEach(function (t, i) { if (ms.map(function (m) { return m[1]; }).join('|') === t[1].join('|')) { goals.done(i); note.innerHTML = '<p><b>Found.</b> ' + ['A digit or two, a colon, two digits.', 'Two capitals and then digits. <code>b7</code> does not fit: a small letter, and only one.', 'Fixed letters are allowed in a pattern, just as they are.'][i] + '</p>'; } });
    }
    input.addEventListener('input', show); note.innerHTML = '<p>Type a pattern, or build one with the buttons. The matches light up in the text.</p>';
    box.appendChild(el('div', { class: 'kl-two' }, [el('div', { style: 'display:grid;gap:10px;align-content:start' }, [el('b', { text: 'text.matches(of: pattern)' }), input, chips, view]), el('div', { style: 'display:grid;gap:10px;align-content:start' }, [found, note, goals])])); show();
  });

  KTINFO.sheet('attribute-list', {
    title: 'Attributes to look up', c: 'rose', sub: 'Notes for the compiler. They start with `@` and stand in front of what they belong to.',
    blocks: [
      { table: [['`@discardableResult`', 'the result may be ignored', '2'], ['`@escaping`', 'the closure is kept for later', '6'], ['`@autoclosure`', 'turns a value into a closure', '6'], ['`@MainActor`', 'at home on the main actor', '12'], ['`@Sendable`', 'this closure may travel between tasks', '12'], ['`@concurrent`', 'always in the background', '12'], ['`@propertyWrapper`', 'a machine around a property', '14'], ['`@resultBuilder`', 'lines become a value', '14'], ['`@dynamicMemberLookup`', 'names behind the dot that you invent', '14'], ['`@main`', 'the program starts here', '15'], ['`@testable import`', 'a test may see `internal` as well', '15'], ['`@c`, `@objc`', 'visible for C or Objective-C', '15'], ['`@unknown default`', 'cases that are still to come', '5'], ['`@inlinable`', 'other modules may see the body', '9']], head: ['Attribute', 'Says', 'Chapter'], title: 'The ones you will meet', c: 'rose' },
      { cols: [
        { code: sw`
@available(macOS 26, iOS 26, *)
func glass() { }
if #available(iOS 26, *) { glass() }
@available(*, deprecated, renamed: "dock")
func moor() { }
#if os(Linux)
import Glibc
#endif`, title: 'Which system, which version?', marks: [[1, 'This needs at least iOS 26. The star: everywhere else, no limit.'], [3, 'Asked while the program is running.'], [4, 'Still works, but with a warning and the new name.'], [6, 'Decided while compiling. The other part is not in the program at all.']] },
        { path: [['A newer system function?', '`if #available`', 'at run time', 'teal'], ['Another platform?', '`#if os(…)`', 'at compile time', 'lake'], ['Is a library there at all?', '`#if canImport(…)`', 'at compile time', 'plum'], ['Only while developing?', '`#if DEBUG`', 'at compile time', 'mustard']], title: 'Which question?' }
      ] },
      { note: 'An attribute never makes wrong code right. It tells the compiler and the reader something that they could not know otherwise.' }
    ]
  });
})();
