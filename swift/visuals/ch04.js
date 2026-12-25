/* Chapter 4: Structs and Classes */
(function () {
  'use strict';
  /* 4.1: build a struct */
  KTLAB.slots('build-a-struct', {
    code: sw`
struct Boat {
    {{word}} name: String
    var seats: Int{{def}}
    func label() -> String { "\(name): \(seats)" }
}
{{own}} heron = Boat({{call}})
heron.seats += 1
print(heron.label())`,
    slots: { word: ['let', 'var'], def: ['', ' = 2'], own: ['let', 'var'], call: ['name: "Heron", seats: 4', 'name: "Heron"', '"Heron", 4', 'seats: 4, name: "Heron"'] },
    check: function (v) {
      var bad = function (m, n) { return { bad: true, out: 'error: ' + m, note: n }; };
      if (v.call === '"Heron", 4') return bad("missing argument labels 'name:seats:' in call", 'The initializer that Swift writes for you uses the names of the properties as labels.');
      if (v.call === 'seats: 4, name: "Heron"') return bad("argument 'name' must precede argument 'seats'", 'The order is the order of the properties in the struct.');
      if (v.call === 'name: "Heron"' && !v.def) return bad("missing argument for parameter 'seats' in call", 'Every property needs a value. Either the call brings it, or the struct has a default.');
      if (v.own === 'let') return bad("left side of mutating operator isn't mutable: 'heron' is a 'let' constant", 'A struct in a <code>let</code> is frozen completely, also its <code>var</code> properties.');
      return { out: 'Heron: ' + (v.call === 'name: "Heron"' ? 3 : 5), note: v.def ? 'With a default value, the caller may leave <code>seats</code> out.' : 'Swift wrote the initializer for you: one label for each property.' };
    },
    goals: [['Make it print <code>Heron: 5</code>', function (v, r) { return r.out === 'Heron: 5'; }], ['Make it print <code>Heron: 3</code>', function (v, r) { return r.out === 'Heron: 3'; }], ['See what a <code>let</code> boat says', function (v, r) { return r.bad && /mutable/.test(r.out); }]]
  });

  /* 4.2: copied charts, one shared boat */
  KT3D.lab('charts-and-boat-3d', {
    set: 'quay', view: { dist: 10.7, y: 1.05, z: 0.5, pitch: 0.34 },
    actors: {
      ann: ['ann', { x: -3.7, z: 0.2, s: 1.05, ry: 0.4, tag: 'a', tone: 'persimmon', info: ['The name a', 'The first one to have the value.'] }],
      ben: ['ben', { x: 3.7, z: 0.2, s: 1.05, ry: -0.4, tag: 'b', tone: 'lake', info: ['The name b', 'It gets its value from a.'] }],
      c1: ['t_chart', { x: -1.9, y: 0.05, z: 1.2, s: 1.7, tint: 'cream', vis: 0, info: ['A struct', 'A chart. Whoever gets it, gets a copy.'] }],
      c2: ['t_chart', { x: -1.9, y: 0.05, z: 1.2, s: 1.7, tint: 'cream', vis: 0 }],
      dot: ['t_star', { x: 2.2, y: 0.4, z: 1.45, s: 0.6, tint: 'red', vis: 0 }],
      boat: ['t_boat', { x: 0, z: 0.9, s: 1.05, tint: 'teal', vis: 0, info: ['An object of a class', 'There is only one, however many people hold a rope.'] }],
      l1: ['link', { a: 'ann', b: 'boat', y: 0.8, tint: 'persimmon', vis: 0 }], l2: ['link', { a: 'ben', b: 'boat', y: 0.8, tint: 'lake', vis: 0 }]
    },
    scenes: [
      { tab: 'struct: a copy', code: sw`
struct Chart { var depth: Int }
let a = Chart(depth: 4)
var b = a
b.depth = 9
print(a.depth, b.depth)`, start: ['A chart on paper', 'A struct is like a sheet of paper that comes with its own copying machine.'], steps: [
        { t: 'a has a chart', p: 'The value belongs to <code>a</code>.', line: [2], do: { c1: { vis: 1, tag: 'depth: 4', tone: 'persimmon' } } },
        { t: 'b gets a copy', p: 'Assigning makes a second chart. From now on they have nothing to do with each other.', line: [3], do: { c2: { vis: 1, x: 1.9, hop: 1.2, tag: 'depth: 4', tone: 'lake' } } },
        { t: 'b draws on its own chart', p: 'Only this sheet changes.', line: [4], do: { c2: { tag: 'depth: 9', idle: 'shake' }, dot: { vis: 1, hop: 0.6 } } },
        { t: 'a has noticed nothing', p: 'Nobody can change your value behind your back.', line: [5], out: '4 9', do: { c2: { idle: '' }, c1: { idle: 'bob' } } }
      ] },
      { tab: 'class: one boat', code: sw`
final class Boat {
    var depth: Int
    init(depth: Int) { self.depth = depth }
}
let a = Boat(depth: 4)
let b = a
b.depth = 9
print(a.depth, b.depth)`, start: ['A boat in the harbour', 'You cannot hand a boat over by copying it. You hand over a rope.'], steps: [
        { t: 'a holds a rope', p: 'The boat lies in the harbour. <code>a</code> only knows where.', line: [5], do: { boat: { vis: 1, tag: 'depth: 4', tone: 'teal' }, l1: { vis: 1 } } },
        { t: 'b gets a rope too', p: 'Assigning copies the rope, not the boat.', line: [6], do: { l2: { vis: 1 }, ben: { idle: 'bob' } } },
        { t: 'b changes the boat', p: '<code>b</code> is a <code>let</code>, and it still works: the constant is the rope. The boat may change.', line: [7], do: { boat: { tag: 'depth: 9', tint: 'mustard', tone: 'mustard', idle: 'shake' }, ben: { idle: '' } } },
        { t: 'a sees the change', p: 'There was only ever one boat.', line: [8], out: '9 9', do: { boat: { idle: '' }, ann: { idle: 'shake' } }, pop: ['gold', 'Good or bad?', 'Good, if both really work with the same thing. Bad, if a did not expect it. That is why Swift starts with structs.'] }
      ] }
    ]
  });

  KTLAB.trace('mutation-tracker', {
    code: sw`
struct Tank {
    var litres: Int
    mutating func refuel(_ n: Int) { litres += n }
    func refuelled(_ n: Int) -> Tank {
        var copy = self
        copy.refuel(n)
        return copy
    }
}
var tank = Tank(litres: 10)
tank.refuel(20)
let full = tank.refuelled(50)
print(tank.litres, full.litres)`,
    steps: [
      { line: 10, vars: { 'tank.litres': '10' }, note: '<code>tank</code> is a <code>var</code>. That matters for the next line.' },
      { line: 11, vars: { 'tank.litres': '10', n: '20' }, note: 'A <code>mutating</code> method is called. Swift lends it the variable itself, like <code>inout</code>.' },
      { line: 3, vars: { 'tank.litres': '30', n: '20' }, note: '<code>litres</code> means the property of exactly this tank. Without the word <code>mutating</code>, this line would not compile.' },
      { line: 12, vars: { 'tank.litres': '30', n: '50' }, note: 'The other form. <code>refuelled</code> promises to change nothing.' },
      { line: 5, vars: { 'tank.litres': '30', 'copy.litres': '30' }, note: 'It takes a copy of itself. The copy is a <code>var</code>, so it may change.' },
      { line: 6, vars: { 'tank.litres': '30', 'copy.litres': '80' }, note: 'Only the copy grows.' },
      { line: [7, 12], vars: { 'tank.litres': '30', 'full.litres': '80' }, note: 'The copy leaves the method and gets a name.' },
      { line: 13, vars: { 'tank.litres': '30', 'full.litres': '80' }, out: '30 80', note: 'Verb for doing it (<code>refuel</code>), “-ed” for a new one (<code>refuelled</code>). Compare <code>sort()</code> and <code>sorted()</code>.' }
    ]
  });

  KTINFO.sheet('property-kinds', {
    title: 'Three kinds of properties', c: 'mustard', sub: 'From outside they all look the same: `boat.length`. Inside, very different things happen.',
    blocks: [
      { cards: [
        { op: 'Stored', c: 'teal', title: 'It lies in the box', text: '`var seats = 4` takes memory in every value. Reading costs nothing.', res: 'Runs: never' },
        { op: 'Computed', c: 'persimmon', title: 'Worked out every time', text: '`var area: Int { width * length }` stores nothing and can never be out of date.', res: 'Runs: at every read' },
        { op: 'Lazy', c: 'plum', title: 'Later, and then once', text: '`lazy var map = load()` waits until somebody asks, then keeps the answer.', res: 'Runs: once, at the first read' }
      ] },
      { cols: [
        { code: sw`
struct Deck {
    var width: Int
    var length: Int
    var area: Int { width * length }
    var halfWidth: Int {
        get { width / 2 }
        set { width = newValue * 2 }
    }
    lazy var plan = "\(width) by \(length)"
}`, title: 'All of them in one struct', marks: [[2, 'Stored. These two are the only real memory.'], [4, 'Computed, only for reading.'], [7, 'With `set`: writing changes the stored value. The new one is called `newValue`.'], [9, 'Lazy. It must be a `var`, and it keeps its first answer for ever.']] },
        { path: [['Is it a fact of its own?', 'Stored', 'width, name, seats', 'teal'], ['Does it follow from others, and quickly?', 'Computed', 'area, isFull, label', 'persimmon'], ['Does it follow, but takes long?', 'A method', 'the brackets warn the reader', 'lake'], ['Is it expensive and maybe never needed?', 'Lazy', 'a map, a large picture', 'plum']], title: 'Which one?' }
      ] },
      { strip: [['`print(deck.plan)`', 'The text is made now: 3 by 8.'], ['`deck.width = 5`', 'The deck is wider.'], ['`print(deck.plan)`', 'Still 3 by 8. Lazy does not notice changes.'], ['The remedy', 'If it depends on something that changes, use a computed property.']], title: 'The trap of lazy', bad: true },
      { note: 'Store as little as possible. Two stored values that say the same thing will disagree one day.' }
    ]
  });

  /* 4.5: watch the change */
  KTLAB.custom('observer-lab', function (box) {
    var value = 20, limit = true, log = [], src = function () { return sw`
struct Tank {
    var level = 20 {
        willSet { print("will be", newValue) }
        didSet {
            print("was", oldValue)` + (limit ? sw`

            if level > 100 { level = 100 }` : '') + '\n        }\n    }\n    init(level: Int) { self.level = level }\n}'; };
    var tank = el('div', { style: 'position:relative;height:190px;width:120px;border:5px solid #5a3b25;border-radius:14px;background:#f2e2c4;overflow:hidden;justify-self:center' }), water = el('div', { style: 'position:absolute;left:0;right:0;bottom:0;background:#2f8a93;transition:height .4s,background .4s' }), num = el('b', { style: 'position:absolute;left:0;right:0;top:8px;text-align:center;font-size:22px;color:#3a2518' });
    tank.appendChild(water); tank.appendChild(num);
    var pre = el('div'), out = el('pre', { class: 'kl-out', style: 'min-height:112px;max-height:190px;overflow:auto' }), row = el('div', { class: 'kl-row' }), note = el('div', { class: 'kl-card' });
    var goals = KTLAB.goals(['Set the level and read both messages', 'Push it over 100 with the limit on', 'Set the same value again', 'Make a new tank: who stays silent?']);
    function set(n) {
      var old = value; log.push('will be ' + n, 'was ' + old); value = n; goals.done(0);
      if (n === old) { goals.done(2); say('The value is the same as before. Both blocks run anyway: they react to setting, not to a difference.'); }
      else if (n > 100 && limit) { value = 100; goals.done(1); say('<code>didSet</code> corrected the value to 100. Setting it inside its own <code>didSet</code> does not start the observers again.'); }
      else say('First <code>willSet</code>, while the old value is still there. Then the change. Then <code>didSet</code>, which knows the old value.');
      show();
    }
    function say(t) { note.innerHTML = '<p>' + t + '</p>'; }
    function show() {
      water.style.height = Math.min(100, value / 1.5) + '%'; water.style.background = value > 100 ? '#b04a2c' : '#2f8a93'; num.textContent = value;
      pre.innerHTML = ''; pre.appendChild(KTLAB.code(src())); out.textContent = log.slice(-8).join('\n') || ' '; out.scrollTop = 1e6;
    }
    [['level = 60', function () { set(60); }], ['level += 45', function () { set(value + 45); }], ['level = level', function () { set(value); }], ['Tank(level: 140)', function () { value = 140; log.push('(a new tank, no message)'); goals.done(3); say('While an <code>init</code> gives a property its first value, no observer runs. So the limit is not checked either. Remember that when you rely on it.'); show(); }]].forEach(function (b) { row.appendChild(KTLAB.btn(b[0], b[1], 'run')); });
    var sw1 = KTLAB.btn('Limit in didSet: on', function () { limit = !limit; sw1.textContent = 'Limit in didSet: ' + (limit ? 'on' : 'off'); say(limit ? 'The tank looks after its own limit again.' : 'Now nobody stops you. Try <code>level += 45</code> a few times.'); show(); }); row.appendChild(sw1);
    say('Press a button to change the level. The observers write down what they see.');
    box.appendChild(row);
    box.appendChild(el('div', { class: 'kl-two' }, [el('div', { style: 'display:grid;gap:10px;align-content:start' }, [pre]), el('div', { style: 'display:grid;gap:10px;align-content:start' }, [el('div', { style: 'display:grid;grid-template-columns:130px minmax(0,1fr);gap:12px;align-items:start' }, [tank, out]), note, goals])]));
    show();
  });

  KTINFO.sheet('creation-order', {
    title: 'The order of creation', c: 'plum', sub: 'Before anybody may use a value, every stored property must have one. Swift checks this on every path.',
    blocks: [
      { flow: [['Phase 1: my own', 'Fill the properties of this class first.', null, 'persimmon'], ['Phase 1: the parent', '`super.init(…)` fills the rest, all the way up.', null, 'mustard'], ['Everything is there', 'Now `self` is a complete object.', null, 'teal'], ['Phase 2: freely', 'Call methods, change inherited values.', null, 'lake']], title: 'A class with a parent', c: 'plum' },
      { cols: [
        { code: sw`
class Boat {
    var name: String
    init(name: String) { self.name = name }
}
class Ferry: Boat {
    var decks: Int
    init(name: String, decks: Int) {
        self.decks = decks
        super.init(name: name)
        self.name += " Ferry"
    }
}`, title: 'The same in code', marks: [[8, 'First your own property.'], [9, 'Then the parent.'], [10, 'Only now may you touch `name` or call a method.']] },
        { table: [['struct without an `init`', 'one with all properties as labels'], ['struct with your own `init`', 'only yours; put it into an extension to keep both'], ['class, all with defaults', '`Boat()`'], ['class without defaults', 'nothing: you write it']], head: ['You have', 'Swift gives you'], title: 'What you get for free', c: 'teal' }
      ] },
      { cards: [
        { op: 'init?', c: 'rose', title: 'May say no', text: '`return nil` when the values make no sense. The caller gets an optional.', res: '`Int("four")` works like this' },
        { op: 'convenience', c: 'moss', title: 'A shorter way', text: 'Only for classes: calls another `init` of the same class.', res: '`self.init(name: "Tern")`' },
        { op: 'required', c: 'lake', title: 'Every child needs it', text: 'A child class that writes its own initializer must bring this one too.', res: '`required init()`' }
      ] },
      { strip: [['`super.init` too early', '`property \'self.decks\' not initialized at super.init call`'], ['A method too early', '`\'self\' used in method call … before all stored properties are initialized`'], ['A forgotten path', '`return from initializer without initializing all stored properties`']], title: 'What the compiler says if the order is wrong', bad: true },
      { note: 'It looks strict, but there is a reward: a half-finished object never exists in Swift.' }
    ]
  });

  /* 4.7: the shipyard */
  KT3D.lab('shipyard-3d', {
    set: 'boathouse', view: { dist: 10.5, y: 1.0, z: 0.5, pitch: 0.3 },
    actors: {
      way: ['slipway', { x: 0, z: 0.9, s: 1.1, info: ['The slipway', 'Every object is built here, from the inside of the family to the outside.'] }],
      hull: ['t_sloop', { x: 0, y: 0.32, z: 0.9, s: 1.05, tint: 'teal', vis: 0, info: ['The part from Boat', 'Every child has it: <code>name</code> and <code>horn()</code>.'] }],
      cabin: ['cabin_part', { x: -3.4, z: 0.9, s: 1, info: ['The part from Ferry', 'What only this child adds or replaces.'] }],
      eng: ['engine_part', { x: 3.4, z: 0.9, s: 1.1, info: ['The horn of Ferry', 'It replaces the one from the parent.'] }],
      bot: ['bot', { x: -2.3, z: -0.6, s: 0.95, ry: 0.4, info: ['The shipbuilder', 'He follows the plans that you wrote.'] }],
      rope: ['t_ring', { x: 1.9, y: 0, z: 2, s: 0.9, tint: 'gold', vis: 0 }]
    },
    scenes: [
      { tab: 'Build a child', code: sw`
class Boat {
    let name: String
    init(_ name: String) { self.name = name }
    func horn() -> String { "toot" }
}
class Ferry: Boat {
    var decks = 2
    override func horn() -> String { "TOOOT" }
}
let ferry = Ferry("Heron")
print(ferry.name, ferry.decks)
print(ferry.horn())
print((ferry as Boat).horn())`, start: ['An empty slipway', 'A <code>Ferry</code> is a <code>Boat</code> with something on top.'], steps: [
        { t: 'The hull of the parent', p: 'A ferry contains everything that a boat has. <code>name</code> comes from there.', line: [6, 10], do: { hull: { vis: 1, hop: 0.8, tag: 'from Boat: name', tone: 'teal' }, bot: { arm: [1.4, 1.4] } } },
        { t: 'Its own deck', p: 'The child adds what it needs.', line: [7], do: { cabin: { x: 0.3, y: 0.72, hop: 1.6, tag: 'from Ferry: decks = 2', tone: 'mustard' } } },
        { t: 'Another horn', p: '<code>override</code> replaces the horn of the parent. Without the word, Swift would ask whether you noticed that there is one already.', line: [8], do: { eng: { x: -0.7, y: 0.7, hop: 1.8, tag: 'override horn()', tone: 'persimmon' } } },
        { t: 'Both parts work together', p: 'From outside, nobody sees which part came from where.', line: [11], out: 'Heron 2', do: { bot: { arm: [0, 0], look: 0.4 } } },
        { t: 'Its own horn is heard', p: 'The child\'s version wins.', line: [12], out: 'TOOOT', do: { eng: { idle: 'shake' } } },
        { t: 'Even if you call it a Boat', p: 'The object decides, not the type of the name. That is what makes a list of different boats useful.', line: [13], out: 'TOOOT', do: { eng: { idle: 'shake' }, hull: { tag: 'seen as a Boat' } } }
      ] },
      { tab: 'final', loose: true, code: sw`
final class Ferry {
    var decks = 2
}
class FastFerry: Ferry {
}`, set: { hull: { vis: 1, tag: 'final class Ferry', tone: 'plum' }, cabin: { x: 0.3, y: 0.72 }, eng: { x: -0.7, y: 0.7 } }, start: ['Finished and painted', '<code>final</code> says: nobody builds on top of this.'], steps: [
        { t: 'No children, please', p: 'The compiler can now be sure which method runs, and so can the reader. Write <code>final</code> as a habit, and remove it when you really want a child.', line: [4], do: { rope: { vis: 1, x: 1.7, z: 1.6, idle: 'shake' }, bot: { arm: [2.4, 2.4], eye: 'red' } }, pop: ['red', "inheritance from a final class 'Ferry'", 'Remove <code>final</code>, or put a ferry <em>into</em> the new class instead.'] }
      ] },
      { tab: 'deinit', code: sw`
class Boat {
    let name: String
    init(_ name: String) { self.name = name; print("built \(name)") }
    deinit { print("scrapped \(name)") }
}
var boat: Boat? = Boat("Heron")
print("sailing")
boat = nil
print("end")`, set: { cabin: { vis: 0 }, eng: { vis: 0 } }, start: ['The last words', 'An object can say goodbye.'], steps: [
        { t: 'Built', p: '<code>init</code> runs.', line: [6], out: 'built Heron', do: { hull: { vis: 1, hop: 0.6, tag: 'Heron', tone: 'teal' }, rope: { vis: 1, x: 1.6, y: 0.2, z: 1.3, tag: 'boat', tone: 'mustard' } } },
        { t: 'In use', p: 'Somebody holds it, so it stays.', line: [7], out: 'sailing', do: { hull: { idle: 'bob' } } },
        { t: 'The last one lets go', p: 'Nobody holds the boat any more. <code>deinit</code> runs immediately, not some time later.', line: [8], out: 'scrapped Heron', do: { rope: { x: 3.6, y: 0, z: 2, hop: 0.6 }, hull: { vis: 0, y: 0.1, wait: 0.4, tag: '', idle: '' } } },
        { t: 'The program goes on', p: 'Structs have no <code>deinit</code>, because nobody shares them. More about ropes in Chapter 11.', line: [9], out: 'end' }
      ] }
    ]
  });

  KTINFO.sheet('struct-or-class', {
    title: 'Struct or class?', c: 'teal', sub: 'Begin with a struct. Change to a class only when one of the questions on the right says so.',
    blocks: [
      { cards: [
        { op: 'struct', c: 'teal', title: 'A value', text: 'Two charts with the same content are the same. Copies live their own lives.', res: 'Price, Date, Message, Position' },
        { op: 'class', c: 'persimmon', title: 'A thing with an identity', text: 'Two boats with the same name are still two boats. Everybody who holds one sees every change.', res: 'Connection, player, shared cache' }
      ] },
      { cols: [
        { path: [['Do two places have to see the same change?', 'class', 'or an actor, if several tasks use it', 'persimmon'], ['Must something be tidied up at the end?', 'class with `deinit`', 'files, connections', 'rose'], ['Does a library ask for a class?', 'class', 'older Apple frameworks', 'plum'], ['Nothing of that?', 'struct', 'this is the usual case', 'teal']], title: 'Ask in this order' },
        { table: [['Assigning', 'copies the value', 'copies the rope'], ['`let`', 'freezes everything', 'freezes only the rope'], ['`==`', 'free with `Equatable`', 'you write it'], ['`===`', 'does not exist', 'same object?'], ['Inheritance', 'no, but protocols', 'yes'], ['`deinit`', 'no', 'yes'], ['Between tasks', 'simply safe', 'needs care']], head: ['', 'struct', 'class'], title: 'Side by side', c: 'lake' }
      ] },
      { code: sw`
final class Boat { var name = "Heron" }
let a = Boat(), b = Boat(), c = a
a.name == b.name
a === b
a === c`, title: 'Equal is not identical', marks: [[3, '`true`: the names are equal.'], [4, '`false`: two boats.'], [5, '`true`: two ropes, one boat.']] },
      { note: 'Most types in the standard library are structs: `Int`, `String`, `Array`, `Dictionary`, `Date`. You are in good company.' }
    ]
  });
})();
