/* Chapter 3: Optionals */
(function () {
  'use strict';
  KT3D.lab('maybe-crate-3d', {
    set: 'quay', view: { dist: 10.1, y: 1.0, z: 0.6, pitch: 0.34 },
    actors: {
      box: ['crate', { x: 0, z: 0.4, s: 1.25, vis: 0, info: ['An <code>Int?</code>', 'One crate, two possibilities: a whole number is inside, or nothing at all.'] }],
      lid: ['crate_lid', { x: 0, y: 1.02, z: 0.4, s: 1.25, vis: 0 }],
      four: ['t_ball', { x: -3.4, z: 1.7, s: 1.1, tint: 'persimmon', vis: 0 }],
      plain: ['t_ball', { x: 3.1, z: 1.4, s: 1.1, tint: 'teal', vis: 0 }],
      bot: ['bot', { x: -2.2, z: -0.3, s: 0.95, ry: 0.4, info: ['The compiler', 'It never lets you forget that the crate may be empty.'] }]
    },
    scenes: [
      { tab: 'Full or empty', code: sw`
var seats: Int? = 4
print(seats as Any)
seats = nil
print(seats as Any)`, start: ['A type for “maybe”', '<code>Int?</code> is not a strange number. It is a crate around one.'], steps: [
        { t: 'A crate with a 4', p: 'The question mark builds the crate. The value goes in, the lid goes on.', line: [1], do: { box: { vis: 1, tag: 'seats: Int?', tone: 'plum' }, four: { vis: 1, x: 0, y: 0.3, z: 0.4, hop: 1.8 }, lid: { vis: 1, wait: 0.7 } } },
        { t: 'From outside you see a crate', p: 'Swift prints <code>Optional(4)</code>: a crate with a 4, not a 4.', line: [2], out: 'Optional(4)', do: { bot: { arm: [0, 1.4], look: 0.4 } } },
        { t: 'Now it is empty', p: '<code>nil</code> takes the value away. The crate stays, and it is the same type as before.', line: [3], do: { lid: { x: 1.9, y: 0, z: 1.2, hop: 0.6 }, four: { x: 3.6, y: 0, z: 1.9, hop: 2, vis: 0, wait: 0.3 } } },
        { t: 'Empty has a name', p: 'Not 0, not an empty text, but <code>nil</code>: nothing there.', line: [4], out: 'nil', do: { lid: { x: 0, y: 1.02, z: 0.4, hop: 0.5 } } }
      ] },
      { tab: 'Do not calculate with a crate', loose: true, code: sw`
let seats: Int? = 4
print(seats + 1)`, set: { box: { vis: 1, tag: 'seats: Int?', tone: 'plum' }, lid: { vis: 1 }, four: { x: 0, y: 0.3, z: 0.4, vis: 1 } }, start: ['4 is inside', 'You know that. But does the program know it?'], steps: [
        { t: 'crate + 1 = ?', p: 'You cannot add 1 to a closed crate. If Swift let you, an empty one would crash the program later.', line: [2], do: { plain: { vis: 1, x: 1.7, y: 0, z: 1.3, tag: '+ 1', tone: 'red', idle: 'shake' }, bot: { arm: [2.4, 2.4], eye: 'red' } }, pop: ['red', "value of optional type 'Int?' must be unwrapped to a value of type 'Int'", 'Look inside first.', 2, 'Open it properly'] }
      ] },
      { tab: 'Look first', code: sw`
let seats: Int? = 4
if let seats {
    print(seats + 1)
} else {
    print("empty")
}`, set: { box: { vis: 1, tag: 'seats: Int?', tone: 'plum' }, lid: { vis: 1 }, four: { x: 0, y: 0.3, z: 0.4, vis: 1 } }, start: ['The right way', 'Open it, and only go on when something is inside.'], steps: [
        { t: 'Lift the lid', p: '<code>if let</code> looks into the crate.', line: [2], do: { lid: { x: 1.9, y: 0, z: 1.2, hop: 0.6 }, bot: { look: 0.4, arm: [0, 1.8] } } },
        { t: 'There is something', p: 'The value comes out, and inside the block <code>seats</code> is a plain <code>Int</code>.', line: [2, 3], do: { four: { x: 0, y: 1.3, hop: 0.6, tag: 'seats: Int', tone: 'persimmon', idle: 'bob' } } },
        { t: 'Now you can calculate', p: 'Had it been empty, the <code>else</code> would have run.', line: [3], out: '5', do: { bot: { arm: [2.3, 2.3], eye: 'green' } } }
      ] },
      { tab: 'A normal value', loose: true, code: sw`
var name: String = "Heron"
name = nil`, set: { plain: { vis: 1, x: 0, z: 0.6, tag: 'name: String', tone: 'teal' } }, start: ['No question mark, no crate', 'This value stands on the deck, open for everybody to see.'], steps: [
        { t: 'It can never be missing', p: 'Nobody can take it away and leave nothing. So you never have to check. Most of your values are like this.', line: [2], do: { plain: { idle: 'shake' }, bot: { arm: [0, 2.4], eye: 'red', look: 0.4 } }, pop: ['red', "'nil' cannot be assigned to type 'String'", 'Only a type with a question mark can be empty.', 0, 'Back to the crate'] }
      ] }
    ]
  });

  KTLAB.trace('unwrap-stepper', {
    code: sw`
func arrival(_ text: String?) -> String {
    guard let text else { return "nobody called" }
    guard let hour = Int(text), hour < 24 else {
        return "\(text) is not a time"
    }
    return "arrives at \(hour):00"
}
print(arrival(nil))
print(arrival("noon"))
print(arrival("14"))`,
    steps: [
      { line: 8, vars: { 'text: String?': 'nil' }, note: 'The first call. The crate is empty.' },
      { line: 2, vars: { 'text: String?': 'nil' }, out: 'nobody called', note: '<code>guard let text</code> finds nothing and leaves at once.' },
      { line: 9, vars: { 'text: String?': 'Optional("noon")' }, note: 'The second call. Something is inside.' },
      { line: 2, vars: { 'text: String': '"noon"' }, note: 'From here on, <code>text</code> is a plain <code>String</code>. The question mark is gone.' },
      { line: 3, vars: { 'text: String': '"noon"', 'Int(text)': 'nil' }, note: '<code>Int(text)</code> brings a new crate, and it is empty: noon is not a number.' },
      { line: 4, vars: { 'text: String': '"noon"' }, out: 'noon is not a time', note: 'In this <code>else</code> you may already use <code>text</code>, but not <code>hour</code>.' },
      { line: 10, vars: { 'text: String?': 'Optional("14")' }, note: 'The third call.' },
      { line: 2, vars: { 'text: String': '"14"' }, note: 'Opened.' },
      { line: 3, vars: { 'text: String': '"14"', 'hour: Int': '14' }, note: 'Opened as well. The condition after the comma uses <code>hour</code> straight away: 14 is less than 24.' },
      { line: 6, vars: { 'text: String': '"14"', 'hour: Int': '14' }, out: 'arrives at 14:00', note: 'Two plain values, and not a single exclamation mark.' }
    ]
  });

  /* 3.3: a row of harbour gates */
  (function () {
    function gates() {
      return {
        g1: ['gate', { x: -2.3, z: 0.3, ry: 1.2, s: 0.95, info: ['The first <code>?.</code>', 'It opens only if there is a harbour master.'] }],
        g2: ['gate', { x: 0.7, z: 0.3, ry: 1.2, s: 0.95, info: ['The second <code>?.</code>', 'It opens only if there is a phone number.'] }],
        a1: ['t_arm', { x: -2.65, y: 1.0, z: 1.2, ry: 1.2, s: 1.3, tint: 'red' }], a2: ['t_arm', { x: 0.35, y: 1.0, z: 1.2, ry: 1.2, s: 1.3, tint: 'red' }],
        end: ['table', { x: 3.6, z: 0.4, s: 0.8, info: ['The result', 'It is an optional, because somebody may never arrive.'] }],
        spare: ['t_parcel', { x: 3.6, y: 0.72, z: -0.1, s: 0.6, tint: 'moss', vis: 0, info: ['The spare value', 'It stands behind <code>??</code>.'] }],
        man: ['cleo', { x: -4.4, z: 0.7, s: 1.05, ry: 1.2, tag: 'bergen', tone: 'teal', info: ['The question', 'It walks from the left to the right, one property after the other.'] }]
      };
    }
    KT3D.lab('gate-row-3d', {
      set: 'quay', view: { dist: 11.1, y: 1.0, z: 0.5, pitch: 0.34, yaw: 0.12 }, actors: gates(),
      scenes: [
        { tab: 'All gates open', code: sw`
struct Master { var phone: String? }
struct Harbour { var master: Master? }
let bergen = Harbour(master: Master(phone: "55 12"))
print(bergen.master?.phone?.count ?? 0)`, start: ['Two gates', 'Each <code>?.</code> is a gate. Behind the last one lies the answer.'], steps: [
          { t: 'Is there a master?', p: 'Yes. The gate opens, and we carry on with the master.', line: [4], do: { a1: { rz: 1.4 }, man: { x: -0.9, wait: 0.35, tag: 'a Master' } } },
          { t: 'Does the master have a phone?', p: 'Yes again. We carry on with the number.', line: [4], do: { a2: { rz: 1.4 }, man: { x: 2.4, wait: 0.35, tag: '"55 12"' } } },
          { t: 'The answer', p: 'The text has 5 characters. The spare value after <code>??</code> was not needed.', line: [4], out: '5', do: { man: { tag: 'count: 5', tone: 'persimmon', idle: 'bob' } } }
        ] },
        { tab: 'The first gate stays shut', code: sw`
struct Master { var phone: String? }
struct Harbour { var master: Master? }
let oslo = Harbour(master: nil)
print(oslo.master?.phone?.count as Any)`, set: { man: { tag: 'oslo' } }, start: ['Oslo has nobody', 'The first property is already empty.'], steps: [
          { t: 'Is there a master?', p: 'No. The gate stays shut.', line: [4], do: { man: { x: -3.2 }, a1: { idle: 'shake' } } },
          { t: 'The walk is over', p: 'Everything to the right of this gate is skipped. The whole expression is <code>nil</code>. Nothing crashes.', line: [4], out: 'nil', do: { a1: { idle: '' }, man: { x: -4.2, tag: 'nil', tone: 'plum' } } }
        ] },
        { tab: 'With a spare value', code: sw`
struct Master { var phone: String? }
struct Harbour { var master: Master? }
let oslo = Harbour(master: Master(phone: nil))
let phone = oslo.master?.phone ?? "112"
print(phone)`, set: { man: { tag: 'oslo' } }, start: ['A master without a phone', 'This time somebody is there, but the number is missing.'], steps: [
          { t: 'The first gate opens', p: 'There is a master.', line: [4], do: { a1: { rz: 1.4 }, man: { x: -0.9, wait: 0.35, tag: 'a Master' } } },
          { t: 'phone is empty', p: 'The last crate on the way holds nothing.', line: [4], do: { a2: { idle: 'shake' }, man: { tag: 'nil', tone: 'plum' } } },
          { t: '?? brings the spare', p: 'It stood ready behind the gates. The result is a plain <code>String</code>, with no question mark.', line: [4, 5], out: '112', do: { a2: { idle: '' }, spare: { vis: 1, hop: 0.7, tag: '"112"', tone: 'moss', idle: 'bob' } } }
        ] },
        { tab: 'Climbing over with !', code: sw`
struct Master { var phone: String? }
struct Harbour { var master: Master? }
let oslo = Harbour(master: nil)
print(oslo.master!.phone!)`, set: { man: { tag: 'oslo' } }, start: ['No patience', '<code>!</code> does not wait for the gate. It climbs over it.'], steps: [
          { t: 'There is nothing behind it', p: 'The program stops here. On a phone, the app closes.', line: [4], do: { man: { x: -1.7, y: 0.9, z: 1.5, hop: 0.9, rz: -0.9, idle: 'shake', tone: 'red' }, a1: { idle: 'shake' } }, out: 'main.swift:4: Fatal error: Unexpectedly found nil while unwrapping an Optional value', pop: ['red', 'Fatal error', 'Unexpectedly found nil while unwrapping an Optional value.', 2, 'Use ?. and ?? instead'] }
        ] }
      ]
    });
  })();

  /* 3.4: read the crash report */
  KTLAB.custom('crash-report', function (box) {
    var CASES = [
      { code: sw`
let piers = ["Heron": 4]
func pier(_ boat: String) -> Int {
    let number = piers[boat]
    return number!
}
print(pier("Heron"))
print(pier("Osprey"))`, report: 'main.swift:4: Fatal error: Unexpectedly found nil while unwrapping an Optional value', line: 4, cause: 3, why: 'The report names line 4, where the crate is opened. It was already empty on line 3: Osprey has no pier.', fix: 'guard let number = piers[boat] else { return 0 }', bad: ['let number = piers[boat]!', 'return number! as Int'] },
      { code: sw`
func seats(_ text: String) -> Int {
    Int(text)!
}
print(seats("4"))
print(seats("four"))`, report: 'main.swift:2: Fatal error: Unexpectedly found nil while unwrapping an Optional value', line: 2, cause: 5, why: 'The function works for “4”. The text “four” comes from line 5, and <code>Int("four")</code> is nil.', fix: 'Int(text) ?? 0', bad: ['Int(text)! + 0', 'Int!(text)'] },
      { code: sw`
var queue: [String] = ["Ada"]
queue.removeAll()
let next = queue.first!
print("next: \(next)")`, report: 'main.swift:3: Fatal error: Unexpectedly found nil while unwrapping an Optional value', line: 3, cause: 2, why: 'An empty list has no first element. Line 2 emptied it.', fix: 'if let next = queue.first { … }', bad: ['let next = queue[0]', 'let next = queue.first as! String'] }
    ];
    var n = 0, part = 0, wrap = el('div', { style: 'display:grid;gap:12px' }), solved = [], goals = KTLAB.goals(['Find the line of the crash', 'Find where the nil came from', 'Choose a repair, in all three reports']);
    var tabs = KTLAB.seg(['Report 1', 'Report 2', 'Report 3'], function (i) { n = i; part = 0; show(); });
    box.appendChild(tabs); box.appendChild(wrap);
    function show(msg) {
      var c = CASES[n], pre = KTLAB.code(c.code, part > 1 ? { on: [c.cause], bad: [c.line] } : part ? { bad: [c.line] } : {}), note = el('div', { class: 'kl-card' }), row = el('div', { style: 'display:grid;gap:8px' });
      tabs.set(n); wrap.innerHTML = '';
      note.innerHTML = '<p>' + (msg ? msg + ' ' : '') + ['Read the report. <b>Click the line where it crashed.</b>', 'That is where the crate was opened. <b>Now click the line that made it empty.</b>', c.why + ' <b>Which repair is right?</b>', c.why + ' <b>Repaired.</b> Nobody has to be “sure” any more.'][part] + '</p>';
      [].forEach.call(pre.children, function (ln, i) {
        if (part > 1) return;
        ln.style.cursor = 'pointer'; ln.tabIndex = 0; ln.setAttribute('role', 'button');
        ln.onclick = ln.onkeydown = function (e) {
          if (e.type === 'keydown' && e.key !== 'Enter') return;
          var ok = i + 1 === (part ? c.cause : c.line);
          if (ok) { goals.done(part); part++; show('Yes.'); } else show('Not line ' + (i + 1) + '.');
        };
      });
      if (part === 2) [[c.fix, 1], [c.bad[0]], [c.bad[1]]].sort(function (a, b) { return (a[0].length * 7) % 5 - (b[0].length * 7) % 5; }).forEach(function (o) {
        row.appendChild(el('button', { type: 'button', class: 'kl-pick mono', text: o[0], onclick: function () { if (o[1]) { part = 3; solved[n] = 1; if (solved[0] && solved[1] && solved[2]) goals.done(2); show(); } else { this.classList.add('wrong'); note.innerHTML = '<p>That still stops the program when the value is missing, or does not even compile. Try another one.</p>'; } } }));
      });
      wrap.appendChild(el('pre', { class: 'kl-out bad', text: c.report }));
      wrap.appendChild(el('div', { class: 'kl-two' }, [pre, el('div', { style: 'display:grid;gap:10px;align-content:start' }, [note, row, goals])]));
    }
    show();
  });

  KTINFO.sheet('optional-tools', {
    title: 'map, flatMap, compactMap', c: 'persimmon', sub: 'Three tools for values that sit in a crate. The names are close, the jobs are not.',
    blocks: [
      { cards: [
        { op: 'map', c: 'teal', title: 'Change what is inside', text: 'Opens the crate, changes the value, closes it again. An empty crate stays empty.', res: '`Int?` → `String?`' },
        { op: 'flatMap', c: 'persimmon', title: 'The change may fail too', text: 'When your function itself answers with an optional, the two crates become one.', res: '`String?` → `Int?`' },
        { op: 'compactMap', c: 'plum', title: 'For a list', text: 'Runs your function on every element and throws the empty crates away.', res: '`[String]` → `[Int]`' }
      ] },
      { cols: [
        { code: sw`
let text: String? = "42"
text.map { $0 + "!" }
text.map { Int($0) }
text.flatMap { Int($0) }
let list = ["4", "x", "7"]
list.map { Int($0) }
list.compactMap { Int($0) }`, title: 'The same function, three answers', marks: [[2, '`Optional("42!")`'], [3, '`Optional(Optional(42))`: a crate in a crate.'], [4, '`Optional(42)`: only one crate.'], [6, '`[Optional(4), nil, Optional(7)]`'], [7, '`[4, 7]`']] },
        { path: [['One value, and the change always works?', '`map`', 'or `?.` if it is a method', 'teal'], ['One value, and the change may fail?', '`flatMap`', 'no crate inside a crate', 'persimmon'], ['A list with gaps?', '`compactMap`', 'the gaps disappear', 'plum'], ['You need the plain value now?', '`if let`, `guard let`, `??`', 'no tool from this page', 'moss']], title: 'Which one do I need?' }
      ] },
      { table: [['`name?.uppercased()`', '`name.map { $0.uppercased() }`', 'Take the left one: it is shorter.'], ['not possible', '`count.map { "\\($0) boats" }`', 'The value goes into something else. That is what `map` is for.'], ['not possible', '`path.map(Image.init)`', 'Hand it to a function or an initializer.']], head: ['With `?.`', 'With `map`', ''], title: 'Why not ?. every time?', c: 'lake' },
      { note: '`compactMap { $0 }` on a list of optionals does nothing but remove the empty ones.' }
    ]
  });

  KTINFO.sheet('casting-guide', {
    title: 'The casting guide', c: 'lake', sub: 'Sometimes a value travels under a wider type. These four words bring the real type back.',
    blocks: [
      { cards: [
        { op: 'is', c: 'mustard', title: 'Ask', text: 'Is this really an `Int`? You get an answer and no value.', res: 'Gives: `Bool`' },
        { op: 'as?', c: 'teal', title: 'Try', text: 'Gives the value with its real type, or `nil`. This is the normal way.', res: 'Gives: `Int?`' },
        { op: 'as!', c: 'red', title: 'Insist', text: 'Stops the program if you are wrong. There is almost always something better.', res: 'Gives: `Int`, or a crash' },
        { op: 'as', c: 'moss', title: 'Always true', text: 'The compiler already knows that it fits, for example up to a wider type.', res: 'Gives: `Any`, `Double`…' }
      ] },
      { cols: [
        { code: sw`
let cargo: [Any] = [4, "rope", 2.5]
for item in cargo {
    switch item {
    case let n as Int:
        print("number", n)
    case let s as String:
        print("text", s)
    default:
        print("something else")
    }
}`, title: 'Several types: use switch', marks: [[1, '`Any` takes everything, and remembers nothing for you.'], [4, 'Fits an `Int`, and gives it a name.'], [8, 'Always needed: `Any` never ends.']] },
        { table: [['`4 as Double`', '✓ `4.0`, only for a number written in the code'], ['`seats as? Double`', '`nil`: an `Int` is not a `Double`'], ['`Double(seats)`', '✓ makes a new value'], ['`dog as Animal`', '✓ up to the parent'], ['`animal as? Dog`', 'down again: maybe']], head: ['You write', 'You get'], title: 'Casting does not convert', c: 'persimmon' }
      ] },
      { strip: [['You cast an optional', '`list.first as? Int?` answers with a crate in a crate: `Int??`.'], ['One `if let` opens one crate', 'Inside there is still an `Int?`.'], ['The remedy', 'Cast to the plain type: `list.first as? Int`. Swift opens both.']], title: 'A crate inside a crate', bad: true },
      { note: 'If you cast often, something is missing: an enum with associated values (Chapter 5) or a protocol (Chapter 8) keeps the real type from the start.' }
    ]
  });
})();
