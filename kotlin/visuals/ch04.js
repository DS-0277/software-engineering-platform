/* Chapter 4: Classes and Objects */
(function () {
  'use strict';
  KT3D.lab('object-factory-3d', {
    set: 'workshop', view: { dist: 13.5, y: 1.3, z: 0.4 },
    actors: {
      belt1: ['belt', { x: -3.6, z: 0.6 }], belt2: ['belt', { x: 0, z: 0.6 }], belt3: ['belt', { x: 3.6, z: 0.6 }],
      plan: ['board', { x: -4.6, z: -1.2, ry: 0.4, s: 0.85, tag: 'class Table', tone: 'plum', info: ['The class', 'The plan. It exists once, and no table is made just by writing it.'] }],
      body: ['t_cube', { x: -4.8, y: 0.68, z: 0.6, s: 1.1, vis: 0, tint: 'oak', info: ['The object', 'One table, made from the plan. It has its own values.'] }],
      label: ['t_card', { x: -1.2, y: 2.4, z: 0.6, s: 1.1, vis: 0, tint: 'mustard' }],
      gate: ['gate', { x: 0.2, z: 0.6, tag: 'init', tone: 'teal', info: ['The init block', 'A place for checks. If one fails, no object is created.'] }],
      flag: ['t_flag', { x: 2.4, y: 2.4, z: 0.6, s: 0.7, vis: 0, tint: 'teal' }],
      bot: ['bot', { x: -2.6, z: -0.9, s: 0.9 }],
      b2: ['t_cube', { x: 1.6, y: 0, z: 2.6, s: 1.1, vis: 0, tint: 'oak' }]
    },
    scenes: [
      { tab: 'A new object', code: kt`
class Table(number: Int, val seats: Int) {
    val label = "T$number"
    init {
        require(seats > 0) { "no seats" }
    }
    val isLarge = seats > 6
}
val t = Table(4, 8)`, start: ['The object factory', 'Follow <code>Table(4, 8)</code> along the belt. The order of the stations is the order of the lines.'], steps: [
        { t: 'The call brings two values', p: 'A raw object appears. <code>seats</code> becomes a property because of <code>val</code>. <code>number</code> is only a parameter: it is available until the object is finished.', line: [1, 8], do: { body: { vis: 1, tag: 'seats = 8', tone: 'teal' }, bot: { arm: [1.4, 1.4] } } },
        { t: 'First property', p: 'The initialisers run from top to bottom. <code>label</code> uses <code>number</code> while it is still there.', line: [2], do: { body: { x: -1.6 }, label: { vis: 1, x: -1.6, y: 1.72, tag: 'label = "T4"', tone: 'mustard' } } },
        { t: 'The init block', p: 'Now the check: 8 is more than 0, so the object may go on.', line: [3, 4, 5], do: { body: { x: 1.2 }, label: { x: 1.2 }, gate: { tone: 'green' } } },
        { t: 'Second property', p: '<code>isLarge</code> stands below <code>init</code>, so it is calculated after it.', line: [6], do: { body: { x: 3.4 }, label: { x: 3.4 }, flag: { vis: 1, x: 3.75, y: 1.7, tag: 'isLarge = true', tone: 'teal' } } },
        { t: 'Finished', p: 'Only now does <code>t</code> get the object. The parameter <code>number</code> is gone.', line: [8], do: { body: { x: 4.6 }, label: { x: 4.6 }, flag: { x: 4.95 }, bot: { x: 1.4, arm: [2.3, 2.3], eye: 'green' } } }
      ] },
      { tab: 'Stopped by init', code: kt`
class Table(number: Int, val seats: Int) {
    val label = "T$number"
    init {
        require(seats > 0) { "no seats" }
    }
    val isLarge = seats > 6
}
val t = Table(5, 0)`, start: ['A table without seats', 'Does the factory notice?'], steps: [
        { t: 'It starts as usual', p: 'The first property is set. Nothing has been checked yet.', line: [1, 2], do: { body: { vis: 1, x: -1.6, tag: 'seats = 0', tone: 'mustard' }, label: { vis: 1, x: -1.6, y: 1.72 } } },
        { t: 'The check fails', p: '<code>require</code> throws, and the object is never handed out. So every <code>Table</code> that exists has seats, and no other code has to check again.', line: [4], do: { body: { x: -0.6, idle: 'shake' }, label: { x: -0.6 }, gate: { tone: 'red' }, bot: { arm: [2.6, 2.6], eye: 'red' } }, pop: ['red', 'IllegalArgumentException', 'no seats', 0, 'Make a good table'] }
      ] }
    ]
  });

  KTINFO.sheet('inside-property', {
    title: 'Inside a property', c: 'teal', sub: 'To the outside a property is a name. Inside, it is a getter, sometimes a setter, and sometimes a place to store a value.',
    blocks: [
      { code: 'var temperature: Int = 20\n    get() = field\n    set(value) {\n        field = value.coerceIn(20, 250)\n    }', title: 'Everything written out', marks: [[1, 'Name, type and first value. The first value goes straight into the field, not through the setter.'], [2, 'The getter runs when somebody reads `oven.temperature`.'], [3, 'The setter runs when somebody writes `oven.temperature = 90`.'], [4, '`field` is the stored value. It exists only here.']] },
      { title: 'Five shapes you will meet', cards: [
        { op: 'val x = 3', c: 'teal', title: 'Stored once', text: 'Calculated when the object is created. Never changes.' },
        { op: 'val x get() = …', c: 'plum', title: 'Calculated', text: 'Stores nothing. Runs on every read, so it is always up to date.' },
        { op: 'var x = 3', c: 'mustard', title: 'Stored, changeable', text: 'Getter and setter are written for you.' },
        { op: 'private set', c: 'persimmon', title: 'Readable outside', text: 'Only the class itself can write.' },
        { op: 'field = …', c: 'lake', title: 'Two types', text: 'Outside a `List`, inside a `MutableList`.' },
        { op: 'by lazy { }', c: 'moss', title: 'Calculated late', text: 'On the first read, then kept. See lesson 5.6.' }
      ] },
      { pair: [
        { title: 'The endless setter', c: 'red', text: 'Writing the property inside its own setter calls the setter again.', rows: [['set(value) { temperature = value }', 'StackOverflowError', true], ['set(value) { field = value }', 'stores it']] },
        { title: 'Once or every time?', c: 'teal', text: 'The difference is `get()`.', rows: [['val count = items.size', 'the size at creation', true], ['val count get() = items.size', 'the size now']] }
      ] },
      { note: 'Callers cannot tell a stored property from a calculated one. So you can change your mind later without breaking them.' }
    ]
  });

  KT3D.lab('family-workshop-3d', {
    set: 'workshop', view: { dist: 13, y: 1.3, z: 0.4 },
    actors: {
      base: ['machine', { x: -2.9, z: 0.4, s: 0.95, tag: 'Drink', tone: 'persimmon', info: ['The base class', 'Marked open, so others may build on it.'] }],
      sub: ['machine', { x: 0.5, z: 0.4, s: 0.95, vis: 0, info: ['The subclass', 'It has everything Drink has, plus its own.'] }],
      flower: ['gear', { x: 0.5, y: 2.2, z: 0.4, vis: 0, s: 0.8 }],
      lk: ['link', { a: 'base', b: 'sub', vis: 0 }],
      cup1: ['mug', { x: -2.9, y: 0, z: 2.3, s: 1.2, vis: 0 }], cup2: ['mug', { x: 0.5, y: 0, z: 2.3, s: 1.2, vis: 0 }],
      call: ['bell', { x: 4.0, y: 1.05, z: 0.4, s: 1.1, tag: 'prepare()', tone: 'plum', info: ['The call', 'The caller only knows that it is some Drink.'] }],
      tab: ['table', { x: 4.0, z: 0.4, s: 0.9 }],
      bot: ['bot', { x: 4.6, z: -0.9, s: 0.9, ry: -0.4 }]
    },
    scenes: [
      { tab: 'open and override', code: kt`
open class Drink(val name: String) {
    open fun prepare() = "pour the $name"
}
class Tea(name: String) : Drink(name) {
    override fun prepare() = "steep the $name"
}
val order: Drink = Tea("mint")
println(order.prepare())`, start: ['One machine', '<code>Drink</code> can pour. Now somebody wants tea, which is made differently.'], steps: [
        { t: 'Build on what is there', p: '<code>Tea</code> starts as a full copy of the abilities of <code>Drink</code>. This is allowed because of <code>open</code> in line 1.', line: [1, 4], do: { sub: { vis: 1, tag: 'Tea', tone: 'teal' }, lk: { vis: 1 } } },
        { t: 'Swap one part', p: '<code>override</code> replaces <code>prepare</code>, and nothing else. The name still comes from <code>Drink</code>.', line: [5], do: { flower: { vis: 1, idle: 'spin', tag: 'override', tone: 'teal' } } },
        { t: 'Someone orders a Drink', p: 'The variable has the type <code>Drink</code>. The object in it is a <code>Tea</code>.', line: [7], do: { call: { idle: 'shake' }, bot: { arm: [1.6, 0] } } },
        { t: 'The object decides', p: 'The machine that is really there answers. That is polymorphism.', line: [8], out: 'steep the mint', do: { call: { idle: '' }, sub: { idle: 'shake' }, cup2: { vis: 1, tag: 'steep the mint', tone: 'teal' }, bot: { arm: [2.2, 2.2], eye: 'green' } } }
      ] },
      { tab: 'super', code: kt`
class Latte : Drink("latte") {
    override fun prepare() = super.prepare() + ", add foam"
}
println(Latte().prepare())`, set: { sub: { vis: 1, tag: 'Latte', tone: 'plum' }, lk: { vis: 1 } }, start: ['Not instead, but in addition', 'A latte is poured like any drink, and then gets foam.'], steps: [
        { t: 'Latte is asked', p: 'Its own version of <code>prepare</code> starts.', line: [4], do: { sub: { idle: 'shake' }, call: { idle: 'shake' } } },
        { t: 'super asks the original', p: '<code>super.prepare()</code> runs the version of <code>Drink</code>.', line: [2], do: { sub: { idle: '' }, base: { idle: 'shake' }, cup1: { vis: 1, tag: 'pour the latte', tone: 'persimmon' }, call: { idle: '' } } },
        { t: 'And adds its part', p: 'Drink did its share, Latte the rest. Nothing was copied.', out: 'pour the latte, add foam', do: { base: { idle: '' }, cup1: { x: 0.5, hop: 1.2, tag: '+ foam', tone: 'plum' }, bot: { arm: [2.2, 2.2], eye: 'green' } } }
      ] },
      { tab: 'Without open', code: kt`
class Drink(val name: String)
class Tea : Drink("tea")`, start: ['A closed machine', 'This time the word <code>open</code> is missing.'], steps: [
        { t: 'No way in', p: 'Kotlin classes are final unless they say otherwise. Whoever wrote <code>Drink</code> has not agreed to being extended.', line: [2], do: { sub: { vis: 1, x: 0.1, tag: 'Tea', tone: 'red', idle: 'shake' }, bot: { arm: [2.6, 2.6], eye: 'red' } }, pop: ['red', 'Compile error', "This type is final, so it cannot be extended.", 0, 'Add open'] }
      ] }
    ]
  });

  KTINFO.sheet('interface-or-abstract', {
    title: 'Interface or abstract class?', c: 'lake', sub: 'Both describe what a family of classes has in common. They differ in what they may bring along.',
    blocks: [
      { table: [['How many per class?', 'as many as you like', 'one'], ['Unfinished functions', '✓', '✓'], ['Finished functions', '✓', '✓'], ['Can store values', '– (it can only ask for them)', '✓'], ['Constructor and `init`', '–', '✓'], ['Members are open', 'automatically', 'when you write `open`'], ['Good question to ask', 'What can it **do**?'.replace(/\*\*/g, ''), 'What **is** it?'.replace(/\*\*/g, '')]], head: ['', 'interface', 'abstract class'], title: 'Side by side' },
      { pair: [
        { title: 'An ability', c: 'teal', text: 'Unrelated classes can share it.', rows: [['interface Printable {\n    fun print()\n}', 'an invoice, a photo, a map']] },
        { title: 'A half-finished thing', c: 'plum', text: 'Close relatives that share data and code.', rows: [['abstract class Report(\n    val title: String\n)', 'every report has a title']] }
      ] },
      { cols: [
        { path: [['Must it store something?', 'abstract class', 'it has a constructor and fields', 'plum'], ['Several abilities at once?', 'interface', 'a class can have many', 'teal'], ['Only one function?', '`fun interface`', 'callers can pass a lambda', 'moss'], ['A closed set of kinds?', '`sealed`', 'Chapter 5', 'persimmon']], title: 'Decide' },
        { strip: [['Two interfaces have `move()`', 'Both bring a finished version.'], ['The class does not choose', 'The compiler refuses to guess.'], ['The fix', '`override`, then `super<Walks>.move()`']], title: 'The name clash', bad: true }
      ] },
      { note: 'Start with an interface. Turn it into an abstract class when shared data asks for it.' }
    ]
  });

  KT3D.lab('copy-press-3d', {
    set: 'workshop', view: { dist: 13, y: 1.3, z: 0.4 },
    actors: {
      press: ['press', { x: 0, z: 0.2, s: 1.0, tag: 'copy()', tone: 'plum', info: ['copy()', 'Written by the compiler for every data class.'] }],
      head: ['press_head', { x: 0, y: 1.2, z: 0.2, s: 1.0 }],
      a: ['t_card', { x: -3.2, y: 0.3, z: 1.0, s: 1.7, tint: 'teal', tag: 'a: latte, 2', tone: 'teal', info: ['The original', 'It never changes.'] }],
      b: ['t_card', { x: 0, y: 1.0, z: 0.4, s: 1.7, tint: 'persimmon', vis: 0, info: ['The copy', 'A new object. All values the same, except the ones you name.'] }],
      list: ['basket', { x: 0, y: 0, z: 2.6, s: 1.0, vis: 0, info: ['One list', 'Both cards point at this same basket.'] }],
      tea: ['mug', { x: -0.15, y: 0.35, z: 2.6, s: 0.8, vis: 0 }], cake: ['t_cyl', { x: 0.3, y: 1.8, z: 2.6, s: 0.45, tint: 'rose', vis: 0 }],
      la: ['link', { a: 'a', b: 'list', vis: 0 }], lb: ['link', { a: 'b', b: 'list', vis: 0 }],
      bot: ['bot', { x: 4.7, z: -0.4, s: 0.9, ry: -0.4 }]
    },
    scenes: [
      { tab: 'Copy with a change', code: kt`
data class Order(val drink: String, val cups: Int)

val a = Order("latte", 2)
val b = a.copy(cups = 3)
println(a)
println(b)
println(a == b.copy(cups = 2))`, start: ['The copy press', 'One order is on the bench. We need almost the same again.'], steps: [
        { t: 'Name what changes', p: '<code>copy(cups = 3)</code>: every value you do not mention is taken over.', line: [4], do: { head: { y: 0.75 }, bot: { arm: [1.4, 1.4] } } },
        { t: 'A new object comes out', p: 'The drink was copied, the number was replaced.', line: [6], out: 'Order(drink=latte, cups=2)\nOrder(drink=latte, cups=3)', do: { head: { y: 1.2 }, b: { vis: 1, x: 2.8, y: 0.3, z: 1.0, hop: 1, tag: 'b: latte, 3', tone: 'persimmon' }, bot: { arm: [0, 0] } } },
        { t: 'The original is untouched', p: 'Anyone who still holds <code>a</code> sees what they saw before. That makes programs easier to follow.', line: [5], do: { a: { idle: 'glow' } } },
        { t: 'Equal by content', p: 'Copy it back to 2 cups and it equals <code>a</code>, although it is another object.', line: [7], out: 'true', do: { a: { idle: '' }, b: { tag: 'latte, 2', tone: 'teal', tint: 'teal' }, bot: { arm: [2.3, 2.3], eye: 'green' } } }
      ] },
      { tab: 'The shared list', code: kt`
data class Cart(val owner: String, val items: MutableList<String>)

val a = Cart("Ada", mutableListOf("tea"))
val b = a.copy(owner = "Ben")
b.items.add("cake")
println(a.items)`, set: { a: { tag: 'a: Ada', x: -2.6 }, list: { vis: 1, tag: 'items', tone: 'mustard' }, tea: { vis: 1 }, la: { vis: 1 } }, start: ['A card and its basket', 'The card does not contain the list. It points at it.'], steps: [
        { t: 'copy copies the pointer', p: 'The new card has another owner, and points at the <b>same</b> basket.', line: [4], do: { b: { vis: 1, x: 2.6, y: 0.3, z: 1.0, hop: 1, tag: 'b: Ben', tone: 'persimmon' }, lb: { vis: 1 } } },
        { t: 'Ben adds a cake', p: 'It goes into the only basket there is.', line: [5], do: { cake: { vis: 1, y: 0.42 } } },
        { t: 'And Ada has one too', p: 'Nobody touched <code>a</code>, and yet it changed. Use a read-only <code>List</code>, and this cannot happen.', line: [6], out: '[tea, cake]', do: { a: { idle: 'shake', tone: 'red' }, bot: { arm: [2.6, 2.6], eye: 'red' } }, pop: ['amber', 'copy() is shallow', 'With <code>List</code> you would write <code>a.copy(items = a.items + "cake")</code>, and only Ben gets cake.'] }
      ] }
    ]
  });

  KTLAB.custom('unpack-box', function (box) {
    var FIELDS = { firstName: 'Ada', lastName: 'Lovelace', city: 'London' }, order = ['firstName', 'lastName', 'city'], mode = 0, pre = el('pre', { class: 'kl-code' }), got = el('div', { class: 'kl-vars' }), note = el('div', { class: 'kl-card' });
    var goals = KTLAB.goals(['Get the two names mixed up', 'Reorder the class without breaking anything']);
    var seg = KTLAB.seg(['By position', 'By name'], function (i) { mode = i; show(); }), cls = KTLAB.seg(['firstName, lastName, city', 'lastName, firstName, city', 'city, firstName, lastName'], function (i, o) { order = o.split(', '); show(); }, true);
    function show() {
      var src = 'data class Person(\n' + order.map(function (f) { return '    val ' + f + ': String'; }).join(',\n') + '\n)\n\n' + (mode ? '(val firstName, val lastName) = ada' : 'val [firstName, lastName] = ada');
      pre.innerHTML = highlightCode(src, 'kotlin').split('\n').map(function (l, i) { return '<span class="ln' + (i === 6 ? ' on' : '') + '">' + (l || ' ') + '</span>'; }).join('');
      var a = mode ? 'Ada' : FIELDS[order[0]], b = mode ? 'Lovelace' : FIELDS[order[1]], ok = a === 'Ada' && b === 'Lovelace'; got.innerHTML = '';
      [['firstName', a], ['lastName', b]].forEach(function (x) { got.appendChild(el('div', { class: 'kl-var', style: '--c:' + (FIELDS[x[0]] === x[1] ? '#146b66' : '#a83422'), html: '<b>' + x[0] + '</b> = <code>"' + x[1] + '"</code>' })); });
      note.innerHTML = '<p>' + (mode ? 'Each value is found by its name. The order in the class plays no part.' : ok ? 'The first value of the class goes into the first name, the second into the second. Today that fits.' : 'The first value still goes into the first name, but it is not the first name any more. All types are <code>String</code>, so the compiler has nothing to complain about.') + '</p>';
      if (!ok) goals.done(0); if (mode && order[0] !== 'firstName') goals.done(1);
    }
    box.appendChild(el('div', { class: 'kl-two' }, [pre, el('div', { style: 'display:grid;gap:12px' }, [el('b', { text: 'How to unpack' }), seg, el('b', { text: 'Order of the properties in the class' }), cls, got, note, goals])])); seg.set(0); cls.set(0); show();
  });

  KTLAB.custom('enum-switchboard', function (box) {
    var ALL = ['NEW', 'PAID', 'SHIPPED', 'DONE'], here = { NEW: 1, PAID: 1, SHIPPED: 1, DONE: 1 }, cases = { NEW: 1, PAID: 1 }, els = false, pre = el('pre', { class: 'kl-code' }), out = el('pre', { class: 'kl-out' }), note = el('div', { class: 'kl-card' });
    var goals = KTLAB.goals(['Make the <code>when</code> complete without <code>else</code>', 'Hide a forgotten value behind <code>else</code>']);
    function row(title, map, always) { var r = el('div', { class: 'kl-row' }); ALL.forEach(function (n) { var b = el('button', { type: 'button', class: 'kl-pick mono', text: n, onclick: function () { map[n] = !map[n]; b.setAttribute('aria-pressed', String(!!map[n])); show(); } }); b.setAttribute('aria-pressed', String(!!map[n])); r.appendChild(b); }); return el('div', { style: 'display:grid;gap:6px' }, [el('b', { text: title }), r, always]); }
    var eb = el('button', { type: 'button', class: 'kl-pick mono', text: 'else', onclick: function () { els = !els; eb.setAttribute('aria-pressed', String(els)); show(); } });
    var T = { NEW: 'waiting', PAID: 'packing', SHIPPED: 'on its way', DONE: 'delivered' };
    function show() {
      var vals = ALL.filter(function (n) { return here[n]; }), cs = ALL.filter(function (n) { return cases[n] && here[n]; }), miss = vals.filter(function (n) { return !cases[n]; });
      pre.innerHTML = highlightCode('enum class Status { ' + vals.join(', ') + ' }\n\nfun text(s: Status) = when (s) {\n' + cs.map(function (n) { return '    Status.' + n + ' -> "' + T[n] + '"\n'; }).join('') + (els ? '    else -> "in progress"\n' : '') + '}', 'kotlin').split('\n').map(function (l) { return '<span class="ln">' + (l || ' ') + '</span>'; }).join('');
      var bad = miss.length && !els; out.classList.toggle('bad', !!bad);
      out.textContent = bad ? "error: 'when' expression must be exhaustive. Add the " + miss.map(function (m) { return "'" + m + "'"; }).join(', ') + (miss.length > 1 ? ' branches' : ' branch') + " or an 'else' branch." : vals.map(function (n) { return n + ' -> ' + (cases[n] ? T[n] : 'in progress'); }).join('\n');
      note.innerHTML = '<p>' + (bad ? 'The compiler knows every value of the enum, so it can say exactly what is missing.' : els && miss.length ? 'It compiles. But ' + miss.join(' and ') + ' silently got the text for "everything else". Was that the plan?' : els ? 'All values have a branch, so <code>else</code> does nothing today. Tomorrow it would hide a new one.' : 'Complete. Add a value to the enum and this <code>when</code> will tell you.') + '</p>';
      if (!bad && !els && vals.length > 2) goals.done(0); if (els && miss.length) goals.done(1);
    }
    box.appendChild(el('div', { class: 'kl-two' }, [el('div', { style: 'display:grid;gap:12px' }, [pre, out]), el('div', { style: 'display:grid;gap:12px' }, [row('Values in the enum', here), row('Branches in the when', cases), el('div', { class: 'kl-row' }, [eb]), note, goals])])); eb.setAttribute('aria-pressed', 'false'); show();
  });

  KTINFO.sheet('four-objects', {
    title: 'Four kinds of object', c: 'plum', sub: 'The word `object` always means: make the class and one instance of it, right here.',
    blocks: [
      { n: 2, cards: [
        { op: 'object Till', c: 'teal', title: 'Object declaration', text: 'One instance for the whole program, created at first use.', code: 'object Till {\n    fun open() { }\n}\nTill.open()', res: 'Use for: helpers without state' },
        { op: 'companion object', c: 'plum', title: 'Companion object', text: 'Belongs to a class. Called through the class name.', code: 'class Email {\n    companion object {\n        fun parse(s: String) = Email()\n    }\n}\nEmail.parse("a@b.org")', res: 'Use for: factories and constants' },
        { op: 'object : Listener { }', c: 'persimmon', title: 'Object expression', text: 'One instance without a class name, made on the spot. A new one each time the line runs.', code: 'val l = object : Listener {\n    override fun onClick() { }\n}', res: 'Use for: an interface needed once' },
        { op: 'data object', c: 'lake', title: 'Data object', text: 'Like an object declaration, but it prints its name.', code: 'data object Loading\nprintln(Loading)', res: 'Prints: Loading' }
      ] },
      { cols: [
        { path: [['Belongs to no class?', 'a top-level function', 'the simplest of all', 'moss'], ['Creates objects of one class?', '`companion object`', 'Email.parse(...)', 'plum'], ['Needs an interface, one time?', 'object expression, or a lambda', '', 'persimmon']], title: 'Where should it go?' },
        { strip: [['An `object` holds a counter', 'Everyone can change it.'], ['One test leaves it at 3', 'The next test expects 0.'], ['The fix', 'Make it a class and pass it in.']], title: 'The global variable in disguise', bad: true }
      ] },
      { note: 'Kotlin has no `static`. Top-level functions and companion objects do that job.' }
    ]
  });
})();
