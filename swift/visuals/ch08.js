/* Chapter 8: Protocols and Extensions */
(function () {
  'use strict';
  /* 8.1: the standard mooring ring */
  KT3D.lab('mooring-ring-3d', {
    set: 'quay', view: { dist: 10.6, y: 0.95, z: 0.5, pitch: 0.34 },
    actors: {
      r1: ['t_ring', { x: -2.9, z: 1.9, s: 1, tint: 'gold', info: ['The protocol Moorable', 'A ring of a fixed size. It does not care what is tied to it.'] }],
      r2: ['t_ring', { x: 0, z: 1.9, s: 1, tint: 'gold' }], r3: ['t_ring', { x: 2.9, z: 1.9, s: 1, tint: 'gold' }],
      ferry: ['t_ferry', { x: -2.9, z: 0.3, s: 0.78, tint: 'persimmon', vis: 0, info: ['struct Ferry', 'Big, with four ropes.'] }],
      row: ['t_sloop', { x: 0, z: 0.4, s: 0.95, tint: 'teal', vis: 0, info: ['final class Rowboat', 'A class, and it follows the same protocol.'] }],
      buoy: ['t_buoy', { x: 2.9, z: 0.4, s: 1.05, tint: 'red', vis: 0, info: ['struct Buoy', 'It has a name, but no rope.'] }],
      l1: ['link', { a: 'ferry', b: 'r1', y: 0.5, tint: 'gold', vis: 0 }], l2: ['link', { a: 'row', b: 'r2', y: 0.5, tint: 'gold', vis: 0 }],
      bot: ['bot', { x: 4.3, z: -0.4, s: 0.9, ry: -0.5, info: ['The compiler', 'It checks every promise before the program starts.'] }]
    },
    scenes: [
      { tab: 'Anything with a rope', code: sw`
protocol Moorable {
    var name: String { get }
    func tieUp() -> String
}
struct Ferry: Moorable {
    let name = "Heron"
    func tieUp() -> String { "\(name): four ropes" }
}
final class Rowboat: Moorable {
    let name = "Tern"
    func tieUp() -> String { "\(name): one rope" }
}
let guests: [any Moorable] = [Ferry(), Rowboat()]
for g in guests { print(g.tieUp()) }`, start: ['Three rings', 'A protocol says what somebody must be able to do. It says nothing about how.'], steps: [
        { t: 'The size of the ring', p: 'Who wants to moor here needs a name and a way to tie up. That is all.', line: [1, 2, 3], do: { r1: { idle: 'glow', tag: 'name', tone: 'gold' }, r2: { idle: 'glow', tag: 'tieUp()', tone: 'gold' }, r3: { idle: 'glow' } } },
        { t: 'A struct promises it', p: 'It writes the protocol after the colon and has both parts.', line: [5, 6, 7], do: { r1: { idle: '', tag: '' }, r2: { idle: '', tag: '' }, r3: { idle: '' }, ferry: { vis: 1, hop: 0.6, tag: 'Ferry', tone: 'persimmon' } } },
        { t: 'A class does too', p: 'The two are not related. They only have the same ability.', line: [9, 10, 11], do: { row: { vis: 1, hop: 0.6, tag: 'Rowboat', tone: 'teal' } } },
        { t: 'One loop for both', p: 'The code knows only the ring. It works for every boat that will ever be built, as long as it keeps the promise.', line: [13, 14], out: 'Heron: four ropes\nTern: one rope', do: { l1: { vis: 1 }, l2: { vis: 1 }, ferry: { idle: 'bob' }, row: { idle: 'bob' } } }
      ] },
      { tab: 'A broken promise', loose: true, code: sw`
protocol Moorable {
    var name: String { get }
    func tieUp() -> String
}
struct Buoy: Moorable {
    let name = "red 4"
}`, set: { ferry: { vis: 1 }, row: { vis: 1 }, l1: { vis: 1 }, l2: { vis: 1 } }, start: ['A buoy arrives', 'It writes <code>: Moorable</code> on its side as well.'], steps: [
        { t: 'Where is the rope?', p: 'The name is there, <code>tieUp()</code> is missing. The compiler notices it and lists what is needed.', line: [5], do: { buoy: { vis: 1, idle: 'shake', tag: 'no tieUp()', tone: 'red' }, r3: { idle: 'shake' }, bot: { arm: [2.4, 2.4], eye: 'red' } }, pop: ['red', "type 'Buoy' does not conform to protocol 'Moorable'", 'Add the missing method, or give it a default in an extension.', 0, 'See two that fit'] }
      ] }
    ]
  });

  /* 8.2: extend it */
  KTLAB.custom('extend-it', function (box) {
    var PARTS = [
      ['var isEven: Bool { self % 2 == 0 }', 1, 'print(4.isEven)', 'true', 'A computed property is allowed. Now every <code>Int</code> in your project has it.'],
      ['func times(_ work: () -> Void) {\n        for _ in 0..<self { work() }\n    }', 1, '2.times { print("toot") }', 'toot\ntoot', 'A method. <code>self</code> is the number itself.'],
      ['static let maxCrew = 12', 1, 'print(Int.maxCrew)', '12', 'A static property belongs to the type, so it takes no room in the values.'],
      ['init(boats: [String]) { self = boats.count }', 1, 'print(Int(boats: ["Heron", "Tern"]))', '2', 'Another way to make an <code>Int</code>. The old ones stay.'],
      ['var note = ""', 0, 'error: extensions must not contain stored properties', '', 'No stored property: every <code>Int</code> in the world would have to grow. Its size was fixed when it was made.'],
      ['deinit { print("bye") }', 0, "error: deinitializers may only be declared within a class, actor, or noncopyable type", '', 'An extension cannot clean up. Only a class, an actor or a noncopyable type can, in its own body.']
    ];
    var on = {}, bad = {}, list = el('div', { style: 'display:grid;gap:7px' }), pre = el('div'), out = el('pre', { class: 'kl-out' }), note = el('div', { class: 'kl-card' });
    var goals = KTLAB.goals(['Add all four that work', 'Meet both that do not']);
    PARTS.forEach(function (p, i) { list.appendChild(el('button', { type: 'button', class: 'kl-pick mono', style: 'text-align:left;white-space:pre-wrap', text: p[0].replace(/\n\s+/g, ' '), onclick: function () {
      if (!p[1]) { bad[i] = 1; show(i); } else { on[i] = !on[i]; show(on[i] ? i : -1); }
      if ([0, 1, 2, 3].every(function (k) { return on[k]; })) goals.done(0); if (bad[4] && bad[5]) goals.done(1);
    } })); });
    function show(i) {
      var p = PARTS[i], keys = [0, 1, 2, 3].filter(function (k) { return on[k]; }), isBad = p && !p[1];
      [].forEach.call(list.children, function (b, k) { b.classList.toggle('good', !!on[k]); b.classList.toggle('wrong', isBad && k === i); });
      var body = keys.concat(isBad ? [i] : []).map(function (k) { return '    ' + PARTS[k][0]; }).join('\n');
      pre.innerHTML = ''; var src = 'extension Int {\n' + (body || '    ') + '\n}' + (isBad ? '' : keys.map(function (k) { return '\n' + PARTS[k][2]; }).join('')); pre.appendChild(KTLAB.code(src, isBad ? { bad: [src.split('\n').length - 1] } : {}));
      out.textContent = isBad ? p[2] : keys.map(function (k) { return PARTS[k][3]; }).join('\n') || ' '; out.classList.toggle('bad', !!isBad);
      note.innerHTML = '<p>' + (p ? p[4] : 'Choose what you want to add to <code>Int</code>, a type that you did not write yourself.') + '</p>';
    }
    box.appendChild(el('div', { class: 'kl-two' }, [el('div', { style: 'display:grid;gap:10px;align-content:start' }, [list, note, goals]), el('div', { style: 'display:grid;gap:10px;align-content:start' }, [pre, out])])); show(-1);
  });

  /* 8.3: which one runs? */
  KTLAB.custom('which-runs', function (box) {
    var S = { listed: true, own: true, box: true }, guess = null, seen = {}, right = 0;
    var row = el('div', { style: 'display:grid;gap:7px' }), pre = el('div'), out = el('pre', { class: 'kl-out' }), note = el('div', { class: 'kl-card' }), ask = el('div', { class: 'kl-row' }), goals = KTLAB.goals(['Guess four combinations right', 'Find the combination where the type\'s own version is overlooked']);
    var T = [['listed', 'signal() is in the list of the protocol', 'signal() is only in the extension'], ['own', 'Tug has its own signal()', 'Tug takes the default'], ['box', 'The name has the type any Vessel', 'The name has the type Tug']];
    T.forEach(function (t) { var b = el('button', { type: 'button', class: 'kl-pick', style: 'text-align:left', onclick: function () { S[t[0]] = !S[t[0]]; guess = null; show(); } }); b.k = t; row.appendChild(b); });
    function answer() { return S.own && (S.listed || !S.box) ? 'tug' : 'default'; }
    [['tug', 'It prints “tug”'], ['default', 'It prints “default”']].forEach(function (g) { ask.appendChild(KTLAB.btn(g[1], function () { guess = g[0]; var k = [S.listed, S.own, S.box].join(); if (guess === answer() && !seen[k]) { seen[k] = 1; right++; } if (right > 3) goals.done(0); if (!S.listed && S.own && S.box) goals.done(1); show(); }, 'run')); });
    function show() {
      [].forEach.call(row.children, function (b) { b.textContent = '⇄ ' + b.k[S[b.k[0]] ? 1 : 2]; });
      pre.innerHTML = ''; pre.appendChild(KTLAB.code('protocol Vessel {' + (S.listed ? '\n    func signal() -> String\n' : ' ') + '}\nextension Vessel {\n    func signal() -> String { "default" }\n}\nstruct Tug: Vessel {' + (S.own ? '\n    func signal() -> String { "tug" }\n' : ' ') + '}\nlet boat: ' + (S.box ? 'any Vessel' : 'Tug') + ' = Tug()\nprint(boat.signal())'));
      out.textContent = guess ? answer() : '?';
      var why = !S.own ? 'Tug has nothing of its own, so there is only the default.' : S.listed ? 'It is in the list, so the real type decides, however the name is written.' : S.box ? 'Here is the trap. The method is not in the list, so the compiler decides by the written type, <code>any Vessel</code>, and that one only knows the default. Tug\'s version is overlooked.' : 'The name has the type Tug, so the compiler sees Tug\'s own version directly.';
      note.innerHTML = '<p>' + (guess ? '<b>' + (guess === answer() ? 'Right. ' : 'Not this time. ') + '</b>' + why : 'Turn the three switches. Then say what will be printed before you see it.') + '</p>'; ask.hidden = !!guess;
    }
    box.appendChild(el('div', { class: 'kl-two' }, [el('div', { style: 'display:grid;gap:10px;align-content:start' }, [row, pre, out]), el('div', { style: 'display:grid;gap:10px;align-content:start' }, [note, ask, goals])])); show();
  });

  KTINFO.sheet('everyday-protocols', {
    title: 'The everyday protocols', c: 'teal', sub: 'One word after the colon, and the compiler writes the rest for you.',
    blocks: [
      { table: [['`Equatable`', '`==` and `!=`', '✓ if all properties can', '`==`'], ['`Hashable`', 'into a `Set`, a key in a dictionary', '✓ if all properties can', '`hash(into:)`'], ['`Comparable`', '`<`, `>`, `sorted()`, `max()`', '✓ for enums without raw values, otherwise not', '`<`'], ['`CaseIterable`', '`allCases`', '✓ for enums without luggage', '`allCases`'], ['`Identifiable`', 'lists know who is who', '✕ but often one `let id` is enough', '`id`'], ['`Codable`', 'to JSON and back', '✓ if all properties can', '`encode`, `init(from:)`'], ['`CustomString​Convertible`', 'your own text in `print`', '✕', '`description`'], ['`Sendable`', 'may travel between tasks', '✓ for structs in your module', 'nothing']], head: ['Protocol', 'What you get', 'Written by itself?', 'What you would write'], title: 'Take one look, then add the word', c: 'teal' },
      { cols: [
        { code: sw`
struct Boat: Hashable, Comparable {
    let name: String
    let seats: Int
    static func < (a: Boat, b: Boat) -> Bool {
        a.seats < b.seats
    }
}
let fleet: Set = [Boat(name: "Heron", seats: 4)]
fleet.max()?.name`, title: 'A small struct that can do a lot', marks: [[1, '`Hashable` brings `Equatable` along. Both are written by the compiler.'], [4, 'You only write how to compare. You get `>`, `<=` and `>=` as a present.'], [8, 'Now it can go into a set.']] },
        { path: [['Same content, same thing?', '`Equatable`', 'for nearly every struct', 'teal'], ['The same thing, even if the content changes?', '`Identifiable`', 'an `id` that stays', 'plum'], ['For the user to read?', '`description`', 'short and friendly', 'persimmon'], ['For you while looking for bugs?', '`debugDescription`', 'exact and complete', 'lake']], title: 'Equal, or the same one?' }
      ] },
      { strip: [['Two that are equal', 'must have the same hash. If you write `==` yourself, write `hash(into:)` to match.'], ['A hash is not a number to save', 'It is different at every start of the program.'], ['`ExpressibleBy​StringLiteral`', 'lets `let boat: Boat = "Heron"` work. Nice for tests, confusing elsewhere.']], title: 'Three things to keep in mind', c: 'rose' },
      { note: 'Add only what you use. A type that can do everything says nothing about what it is for.' }
    ]
  });

  /* 8.5: containers that fit one kind of cargo */
  KT3D.lab('containers-3d', {
    set: 'quay', view: { dist: 10.6, y: 0.95, z: 0.5, pitch: 0.36 },
    actors: {
      fbox: ['open_crate', { x: -2.4, z: 0.4, s: 1.35, vis: 0, info: ['FishBox', 'Here <code>Item</code> is a <code>String</code>.'] }],
      tank: ['bucket', { x: 2.4, z: 0.4, s: 1.5, vis: 0, info: ['OilTank', 'Here <code>Item</code> is a <code>Double</code>.'] }],
      plan: ['t_chart', { x: 0, y: 0.05, z: 0, s: 1.9, tint: 'cream', vis: 0, info: ['protocol Container', 'A plan with a gap: Item.'] }],
      f: ['t_fish', { x: -4.1, y: 0.1, z: 1.8, s: 1.4, tint: 'lake', vis: 0 }], f2: ['t_fish', { x: -3.3, y: 0.1, z: 2.1, s: 1.4, tint: 'teal', vis: 0 }],
      oil: ['drop', { x: 3.9, y: 0.1, z: 1.8, s: 1.9, vis: 0 }], oil2: ['drop', { x: 3.2, y: 0.1, z: 2.1, s: 1.9, vis: 0 }],
      star: ['t_star', { x: 2.4, y: 1.9, z: 0.4, s: 1.1, tint: 'gold', vis: 0 }]
    },
    scenes: [
      { tab: 'A gap in the plan', code: sw`
protocol Container {
    associatedtype Item
    var items: [Item] { get }
    mutating func add(_ item: Item)
}
struct FishBox: Container {
    var items: [String] = []
    mutating func add(_ item: String) { items.append(item) }
}
struct OilTank: Container {
    var items: [Double] = []
    mutating func add(_ item: Double) { items.append(item) }
}
var box = FishBox()
box.add("cod")
var tank = OilTank()
tank.add(2.5)
print(box.items, tank.items)`, start: ['One plan, many containers', 'All containers can take something in. But not all of them take the same.'], steps: [
        { t: 'The plan leaves a gap', p: '<code>associatedtype Item</code> says: there is a kind of cargo here, and each container decides which one.', line: [1, 2, 3, 4], do: { plan: { vis: 1, hop: 0.5, tag: 'Item = ?', tone: 'plum' } } },
        { t: 'The fish box fills it', p: 'It writes <code>String</code> everywhere, so Swift knows: Item is String.', line: [6, 7, 8], do: { fbox: { vis: 1, hop: 0.6, tag: 'Item = String', tone: 'lake' } } },
        { t: 'The tank fills it differently', p: 'The same plan, another cargo.', line: [10, 11, 12], do: { tank: { vis: 1, hop: 0.6, tag: 'Item = Double', tone: 'mustard' } } },
        { t: 'Each one takes its own', p: 'Fish into the box, oil into the tank.', line: [15, 17], do: { f: { vis: 1, x: -2.4, y: 0.5, z: 0.4, hop: 1.4 }, oil: { vis: 1, x: 2.4, y: 1.2, z: 0.4, hop: 1.2 } } },
        { t: 'And gives back exactly that', p: 'Nobody has to ask what came out.', line: [18], out: '["cod"] [2.5]', do: { fbox: { idle: 'bob' }, tank: { idle: 'bob' } } }
      ] },
      { tab: 'The wrong cargo', loose: true, code: sw`
var tank = OilTank()
tank.add("cod")`, set: { tank: { vis: 1, tag: 'Item = Double', tone: 'mustard' }, plan: { vis: 1, tag: 'Container', tone: 'plum' } }, start: ['Fish into the oil tank', 'Both are containers, are they not?'], steps: [
        { t: 'It does not fit', p: 'For this container the gap is filled once and for all.', line: [2], do: { f: { vis: 1, x: 3.6, y: 1.3, z: 0.9, hop: 1, idle: 'shake', tag: '"cod"', tone: 'red' }, tank: { idle: 'shake' } }, pop: ['red', "cannot convert value of type 'String' to expected argument type 'Double'", 'The plan is general, each container is exact.', 0, 'Back to the plan'] }
      ] },
      { tab: 'Only for some', code: sw`
protocol Container { associatedtype Item; var items: [Item] { get } }
extension Container {
    var count: Int { items.count }
}
extension Container where Item: Numeric {
    var total: Item { items.reduce(0, +) }
}
struct Tank: Container { var items = [2.5, 4.0] }
struct Box: Container { var items = ["cod", "herring"] }
print(Box().count, Tank().count)
print(Tank().total)`, set: { fbox: { vis: 1, tag: 'Box', tone: 'lake' }, tank: { vis: 1, tag: 'Tank', tone: 'mustard' }, f: { vis: 1, x: -2.6, y: 0.5, z: 0.4 }, f2: { vis: 1, x: -2.1, y: 0.6, z: 0.5 }, oil: { vis: 1, x: 2.2, y: 1.2, z: 0.4 }, oil2: { vis: 1, x: 2.6, y: 1.25, z: 0.5 } }, start: ['Work for all, work for some', 'Extensions may use the gap too.'], steps: [
        { t: 'Everybody can count', p: 'That works with any cargo.', line: [2, 3, 10], out: '2 2', do: { fbox: { tag: 'count: 2' }, tank: { tag: 'count: 2' } } },
        { t: 'Only numbers can be added', p: '<code>where Item: Numeric</code> gives <code>total</code> to the tank. The box never sees this property.', line: [5, 6, 11], out: '6.5', do: { star: { vis: 1, hop: 0.5, tag: 'total: 6.5', tone: 'gold', idle: 'spin' }, tank: { idle: 'bob' } } }
      ] }
    ]
  });

  /* 8.6: a sealed crate and a mixed one */
  KT3D.lab('some-any-3d', {
    set: 'quay', view: { dist: 10.8, y: 1.0, z: 0.5, pitch: 0.34 },
    actors: {
      any: ['t_bigcrate', { x: -2.5, z: 0.2, s: 1.15, tint: 'mustard', vis: 0, info: ['any Vessel', 'A box. What is in it can change.'] }],
      some: ['crate', { x: 2.5, z: 0.3, s: 1.5, vis: 0, info: ['some Vessel', 'Sealed. There is one certain type inside, and it stays that way.'] }], slid: ['crate_lid', { x: 2.5, y: 1.22, z: 0.3, s: 1.5, vis: 0 }],
      lab: ['t_label', { x: 2.5, y: 0.45, z: 1.27, s: 1.5, tint: 'plum', vis: 0 }],
      ferry: ['t_ferry', { x: -4.0, z: 2.0, s: 0.45, tint: 'persimmon', vis: 0, info: ['Ferry', 'One of the types that follow Vessel.'] }],
      tug: ['t_boat', { x: -1.0, z: 2.1, s: 0.55, tint: 'teal', vis: 0, info: ['Tug', 'Another one.'] }],
      bot: ['bot', { x: 0.2, z: -0.4, s: 0.95, info: ['The compiler', 'It knows what is in the sealed crate. You do not need to.'] }]
    },
    scenes: [
      { tab: 'any: a mixed box', code: sw`
protocol Vessel { var name: String { get } }
struct Ferry: Vessel { let name = "Heron" }
struct Tug: Vessel { let name = "Tern" }
var guest: any Vessel = Ferry()
print(guest.name)
guest = Tug()
print(guest.name)
print([Ferry(), Tug()].count as Int)`, start: ['A box for whatever fits', 'It has windows on every side, because somebody has to look what is in it.'], steps: [
        { t: 'A ferry goes in', p: '<code>any Vessel</code>: anything that follows the protocol.', line: [4], do: { any: { vis: 1, tag: 'any Vessel', tone: 'mustard' }, ferry: { vis: 1, x: -2.5, y: 0.2, z: 0.2, hop: 1 } } },
        { t: 'Look, then call', p: 'At every call Swift first looks what is in the box. That costs a little.', line: [5], out: 'Heron', do: { bot: { look: -0.6, arm: [1.4, 0] } } },
        { t: 'Now a tug', p: 'The box may be filled with another type at any time.', line: [6, 7], out: 'Tern', do: { ferry: { x: -4.4, y: 0, z: 2.0, hop: 1.2 }, tug: { vis: 1, x: -2.5, y: 0.2, z: 0.2, hop: 1 } } },
        { t: 'So a list may be mixed', p: 'This is the reason to use <code>any</code>: really different types side by side.', line: [8], out: '2', do: { ferry: { x: -2.6, y: 1.3, z: 0.2, hop: 1, s: 0.4 }, bot: { arm: [0, 0], look: 0 } } }
      ] },
      { tab: 'some: a sealed crate', code: sw`
protocol Vessel { var name: String { get } }
struct Ferry: Vessel { let name = "Heron" }
func newest() -> some Vessel { Ferry() }
let a = newest()
let b = newest()
print(a.name, type(of: a) == type(of: b))`, start: ['One type, not named', 'The crate is closed, and the label only says what the thing can do.'], steps: [
        { t: 'Packed and sealed', p: 'The function puts a <code>Ferry</code> in. On the label stands <code>some Vessel</code>.', line: [3], do: { ferry: { vis: 1, x: 2.5, y: 0.2, z: 0.3, hop: 1.2, s: 0.4 }, some: { vis: 1 }, slid: { vis: 1, wait: 0.6 }, lab: { vis: 1, tag: 'some Vessel', tone: 'plum' } } },
        { t: 'You use what it can do', p: '<code>name</code> is on the plan, so you can ask for it.', line: [4], do: { bot: { look: 0.6, arm: [0, 1.4] } } },
        { t: 'Always the same type', p: 'Two calls, two crates, and for certain the same type inside. The compiler knows which, so there is no looking and no cost.', line: [6], out: 'Heron true', do: { bot: { arm: [2.3, 2.3], eye: 'green' }, lab: { idle: 'glow' } } }
      ] },
      { tab: 'Two types behind some', loose: true, code: sw`
func pick(_ big: Bool) -> some Vessel {
    if big { return Ferry() }
    return Tug()
}`, set: { some: { vis: 1 }, lab: { vis: 1, tag: 'some Vessel', tone: 'plum' }, slid: { x: 4.0, y: 0, z: 1.6, vis: 1 }, ferry: { vis: 1, x: 1.1, y: 0, z: 1.9, tag: 'big' }, tug: { vis: 1, x: 3.0, y: 0, z: 2.2, tag: 'not big' } }, start: ['Sometimes this, sometimes that', 'The function wants to decide only when it runs.'], steps: [
        { t: 'A sealed crate has one content', p: 'The compiler must know the type now, not later. Here it would have to know two.', line: [1], do: { ferry: { idle: 'shake', tone: 'red' }, tug: { idle: 'shake', tone: 'red' }, bot: { arm: [2.4, 2.4], eye: 'red', look: 0.6 } }, pop: ['red', "function declares an opaque return type 'some Vessel', but the return statements in its body do not have matching underlying types", 'If it really has to be mixed, return <code>any Vessel</code>.', 0, 'Use the open box'] }
      ] }
    ]
  });

  KTINFO.sheet('protocol-design', {
    title: 'Building with protocols', c: 'moss', sub: 'Instead of one family tree with everything in it: small abilities that a type puts together.',
    blocks: [
      { cols: [
        { tree: ['Vehicle', 'engine, wheels, horn', [['Boat', 'has no wheels…', [['Rowboat', '…and no engine']]], ['Car', 'fine', [['Amphibious car', 'a Car or a Boat?']]]]], title: 'The trouble with a family tree', c: 'red' },
        { table: [['Rowboat', '✓', '✕', '✕'], ['Ferry', '✓', '✓', '✕'], ['Car', '✕', '✓', '✓'], ['Amphibious car', '✓', '✓', '✓']], head: ['', '`Floating`', '`Motorised`', '`Driving`'], title: 'The same with abilities', c: 'teal' }
      ] },
      { flow: [['1. A real type', 'Write `struct Ferry` first, without a protocol.', null, 'teal'], ['2. A second one', 'Now you can see what the two really have in common.', null, 'lake'], ['3. A small protocol', 'Only what the caller needs: one to three requirements.', null, 'plum'], ['4. An extension', 'Shared work goes there, once for all.', null, 'persimmon']], title: 'The order that works', c: 'moss' },
      { cards: [
        { op: 'Small', c: 'teal', title: 'One ability', text: '`Moorable`, `Priced`. Easy to follow, easy to replace in a test.', res: 'Put together with `&`' },
        { op: 'Large', c: 'rose', title: 'Twenty requirements', text: 'Every type has to write empty methods, and nobody can use a part of it.', res: 'Split it' },
        { op: 'class', c: 'mustard', title: 'Still has its place', text: 'When several places share one thing, or an older framework expects a parent class.', res: 'A class can follow protocols too' }
      ] },
      { strip: [['Only one type follows it', 'Then you do not need the protocol. Wait for the second one.'], ['It is called `FerryProtocol`', 'A name that says nothing about an ability.'], ['It only exists for a test', 'Often a closure as a parameter is enough.']], title: 'Signs of too many protocols', bad: true },
      { note: 'Protocols say what something can do. Structs say what it is. Extensions say how the work is shared.' }
    ]
  });
})();
