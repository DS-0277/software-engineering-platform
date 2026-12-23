/* Chapter 9: The Advanced Toolkit */
(function () {
  'use strict';
  KTINFO.sheet('operator-table', {
    title: 'The operator table', c: 'persimmon', sub: 'What you write, and the function that Kotlin calls.',
    blocks: [
      { cards: [
        { op: 'a + b', c: 'teal', title: 'Arithmetic', text: '`plus`, `minus`, `times`, `div`, `rem`', code: 'a.plus(b)', res: 'Money, vectors, dates' },
        { op: 'a[i]', c: 'plum', title: 'Brackets', text: '`get` to read, `set` to write', code: 'a.get(i)\na.set(i, x)', res: 'Boards, tables, settings' },
        { op: 'x in a', c: 'mustard', title: 'Membership', text: '`contains`, turned around by `!in`', code: 'a.contains(x)', res: 'Ranges, areas, groups' },
        { op: 'a < b', c: 'lake', title: 'Order', text: '`compareTo`, one for all four signs', code: 'a.compareTo(b) < 0', res: 'Versions, priorities' },
        { op: 'a()', c: 'rose', title: 'Call', text: '`invoke`, with any parameters', code: 'a.invoke()', res: 'Use cases, small services' },
        { op: 'a..b', c: 'moss', title: 'Range', text: '`rangeTo`, and `rangeUntil` for `..<`', code: 'a.rangeTo(b)', res: 'From version to version' }
      ] },
      { cols: [
        { table: [['`-a`', '`unaryMinus`'], ['`!a`', '`not`'], ['`a++`', '`inc`'], ['`a += b`', '`plusAssign`, or `plus`'], ['`a == b`', '`equals`'], ['`for (x in a)`', '`iterator`'], ['`val (x, y) = a`', '`component1`, `component2`'], ['`val x by a`', '`getValue`']], head: ['Sign', 'Function'], title: 'The rest of the family' },
        { path: [['Does everybody guess the meaning?', 'operator', 'money + money', 'teal'], ['Is it a sentence?', 'infix function', '"tea" to 2', 'mustard'], ['Neither?', 'a named function', 'order.addItem(x)', 'plum']], title: 'Should I?' }
      ] },
      { pair: [
        { title: 'var with a read-only list', c: 'teal', text: 'A new list is made and stored in the variable.', rows: [['var a = listOf(1)', ''], ['a += 2', 'a = a + 2']] },
        { title: 'A mutable list', c: 'mustard', text: 'The list itself changes. Everybody who holds it sees that.', rows: [['val b = mutableListOf(1)', ''], ['b += 2', 'b.add(2)']] }
      ] },
      { note: 'You cannot invent signs, and you cannot change how strongly they bind: `*` always comes before `+`.' }
    ]
  });

  KT3D.lab('whose-room-3d', {
    set: 'study', view: { dist: 11.5, y: 1.3, z: 0.4, pitch: 0.24 },
    actors: {
      house: ['house', { x: -3.4, z: 0.1, s: 1.2, tag: 'House "Oak Lane"', tone: 'persimmon', info: ['The outer receiver', 'Inside house { } it is this.'] }],
      table: ['table', { x: 2.6, z: 1.0, s: 1.0, vis: 0, tag: 'Room "Kitchen"', tone: 'teal', tagY: -0.4, info: ['The inner receiver', 'Inside room { } it is this.'] }],
      bot: ['bot', { x: 0, z: 2.2, s: 0.95, tag: 'your lambda', tone: 'dark', info: ['The lambda', 'The same code asks different objects, depending on where it stands.'] }],
      arrow: ['t_arrow', { x: 0, y: 2.4, z: 1.6, s: 0.8, tint: 'mustard', vis: 0 }],
      ask: ['t_card', { x: 0.2, y: 0.3, z: 3.0, s: 1.1, tint: 'mustard', vis: 0 }]
    },
    scenes: [
      { tab: 'Whose name?', code: kt`
house("Oak Lane") {
    room("Kitchen") {
        println(name)
        println(this@house.name)
    }
    println(name)
}`, start: ['One word, two answers', 'House and room both have a <code>name</code>. Who answers?'], steps: [
        { t: 'You enter the house', p: 'Inside these braces, <code>this</code> is the house.', line: [1], do: { bot: { x: -1.6, z: 1.4, tag: 'this = House', tone: 'persimmon' }, house: { idle: 'glow' } } },
        { t: 'And then the kitchen', p: 'The inner braces belong to a <code>Room</code>. It is now the nearest <code>this</code>.', line: [2], do: { house: { idle: '' }, table: { vis: 1, idle: 'glow' }, bot: { x: 1.2, z: 1.6, tag: 'this = Room', tone: 'teal' } } },
        { t: 'name', p: 'The nearest one that has a <code>name</code> answers: the room.', line: [3], out: 'Kitchen', do: { ask: { vis: 1, x: 2.6, y: 1.3, z: 1.2, tag: 'name?', tone: 'mustard' }, table: { idle: '' } } },
        { t: 'this@house.name', p: 'With the label you ask the outer one, over the heads of the others.', line: [4], out: 'Kitchen\nOak Lane', do: { ask: { x: -3.0, y: 1.3, z: 1.3, tag: 'this@house', tone: 'persimmon', hop: 1 } } },
        { t: 'Out of the kitchen', p: 'After the inner braces, the house is the nearest one again.', line: [6], out: 'Kitchen\nOak Lane\nOak Lane', do: { bot: { x: -1.6, z: 1.4, tag: 'this = House', tone: 'persimmon' }, table: { vis: 0 }, ask: { tag: 'name?', tone: 'mustard' } } }
      ] },
      { tab: 'it or this', code: kt`
val a: (Room) -> Unit = { println(it.name) }
val b: Room.() -> Unit = { println(name) }`, set: { house: { vis: 0 }, table: { vis: 1 }, bot: { x: 0.4, z: 1.6 } }, start: ['Two kinds of lambda', 'Both get a room. Where do they stand?'], steps: [
        { t: 'A parameter', p: 'The lambda stays outside and gets the room handed over. It is called <code>it</code>.', line: [1], do: { bot: { x: 0.0, tag: 'it = Room', tone: 'mustard', arm: [1.4, 0] } } },
        { t: 'A receiver', p: 'The lambda goes in. It is as if you had written the code inside the class, with public parts only.', line: [2], do: { bot: { x: 2.6, z: 0.1, tag: 'this = Room', tone: 'teal', arm: [0, 0] } } }
      ] }
    ]
  });

  KTLAB.custom('menu-builder', function (box) {
    var opt = { vegan: true, sizes: false, food: true, slip: false };
    var goals = KTLAB.goals(['Make a menu with 5 items', 'Show only vegan things, with sizes', 'See what <code>@DslMarker</code> prevents']);
    var code = el('pre', { class: 'kl-code' }), card = el('div', { class: 'kl-card', style: 'font-size:16px' }), out = el('div', { class: 'kl-out bad' }), row = el('div', { class: 'kl-row' });
    var B = {};
    [['vegan', 'vegan = true'], ['sizes', 'a for loop for sizes'], ['food', 'a second section'], ['slip', 'a section inside a section']].forEach(function (x) { row.appendChild(B[x[0]] = el('button', { type: 'button', class: 'kl-pick', text: x[1], onclick: function () { opt[x[0]] = !opt[x[0]]; show(); } })); });
    function show() {
      for (var k in B) { B[k].classList.toggle('on', opt[k]); B[k].setAttribute('aria-pressed', opt[k]); }
      var s = ['val vegan = ' + opt.vegan, 'val m = menu {', '    section("Drinks") {', '        item("Tea", 2)'], d = [['Tea', 2]], f = [];
      if (opt.sizes) { s.push('        for (s in listOf("S", "L")) item("Juice $s", 3)'); d.push(['Juice S', 3], ['Juice L', 3]); }
      s.push('        if (!vegan) item("Latte", 4)'); if (!opt.vegan) d.push(['Latte', 4]);
      if (opt.slip) s.push('        section("Specials") { item("Pie", 5) }');
      s.push('    }');
      if (opt.food) { s.push('    section("Food") { item("Soup", 6) }'); f.push(['Soup', 6]); }
      s.push('}');
      code.innerHTML = highlightCode(s.join('\n'), 'kotlin').split('\n').map(function (l, i) { return '<span class="ln' + (/Specials/.test(s[i]) ? ' bad' : '') + '">' + l + '</span>'; }).join('');
      function sec(t, l) { return '<h4 style="margin:.4em 0">' + t + '</h4>' + l.map(function (x) { return '<div style="display:flex;gap:12px;justify-content:space-between;border-bottom:2px dotted #c9b28c;padding:4px 0"><span>' + x[0] + '</span><b>' + x[1] + '</b></div>'; }).join(''); }
      out.hidden = !opt.slip; out.textContent = "'fun section(title: String, build: Section.() -> Unit): Unit' cannot be called in this context with an implicit receiver. Use an explicit receiver if necessary.";
      card.innerHTML = opt.slip ? '<p>No menu: it does not compile. Without the marker, the section would have ended up in the <b>outer</b> menu, and nobody would have told you.</p>' : sec('Drinks', d) + (f.length ? sec('Food', f) : '');
      if (opt.slip) goals.done(2); else { if (d.length + f.length === 5) goals.done(0); if (opt.vegan && opt.sizes) goals.done(1); }
    }
    box.appendChild(row); box.appendChild(el('div', { class: 'kl-two' }, [el('div', { style: 'display:grid;gap:12px' }, [code, out]), el('div', { style: 'display:grid;gap:12px' }, [card, goals])])); show();
  });

  KT3D.lab('shared-toolbox-3d', {
    set: 'workshop', view: { dist: 12.5, y: 1.3, z: 0.4, pitch: 0.26 },
    actors: {
      box: ['chest', { x: 0, z: 2.7, s: 0.95, tag: 'context(Console)', tone: 'teal', vis: 0, tagY: 0.2, info: ['The context', 'A logger that lies ready for everybody in this block.'] }],
      a: ['bot', { x: -3.6, z: 0.8, s: 0.95, tag: 'checkout', tone: 'plum', info: ['checkout', 'Needs a Logger, and calls pay.'] }],
      b: ['ann', { x: 0, z: 0.6, s: 0.95, tag: 'pay', tone: 'plum', info: ['pay', 'Needs a Logger.'] }],
      c: ['ben', { x: 3.6, z: 0.8, s: 0.95, tag: 'receipt', tone: 'plum', info: ['receipt', 'Needs a Logger too.'] }],
      w1: ['wrench', { x: -3.6, y: 0.7, z: 1.7, s: 0.8, vis: 0 }], w2: ['wrench', { x: 0, y: 0.7, z: 1.6, s: 0.8, vis: 0 }], w3: ['wrench', { x: 3.6, y: 0.7, z: 1.7, s: 0.8, vis: 0 }],
      l1: ['link', { a: 'a', b: 'box', tint: 'teal', vis: 0 }], l2: ['link', { a: 'b', b: 'box', tint: 'teal', vis: 0 }], l3: ['link', { a: 'c', b: 'box', tint: 'teal', vis: 0 }]
    },
    scenes: [
      { tab: 'By hand', code: kt`
fun checkout(items: List<Int>, logger: Logger) {
    pay(items.sum(), logger)
}
fun pay(sum: Int, logger: Logger) {
    receipt(sum, logger)
}
fun receipt(sum: Int, logger: Logger) = logger.log("$sum")`, set: { w1: { vis: 1, tag: 'logger' } }, start: ['Everybody passes the tool on', 'Only the last one uses the logger.'], steps: [
        { t: 'To checkout', p: 'It does not need the logger, but <code>pay</code> will ask for it.', line: [1, 2], do: { w1: { tag: '' }, w2: { vis: 1, tag: 'logger' }, a: { arm: [1.3, 0] } } },
        { t: 'To pay', p: 'Not needed here either. Two signatures got longer for nothing.', line: [4, 5], do: { w2: { tag: '' }, w3: { vis: 1, tag: 'logger' }, b: { idle: 'nod' }, a: { arm: [0, 0] } } },
        { t: 'Used at last', p: 'With a clock, a user and a transaction it soon gets crowded.', line: [7], out: '7', do: { b: { idle: '' }, w3: { idle: 'shake' } }, pop: ['amber', 'Every call drags it along', 'Add a fourth function, and you change all the others.', 1, 'Put it in the context'] }
      ] },
      { tab: 'With context', code: kt`
context(_: Logger)
fun checkout(items: List<Int>) = pay(items.sum())

context(_: Logger)
fun pay(sum: Int) = receipt(sum)

context(logger: Logger)
fun receipt(sum: Int) = logger.log("$sum")

context(Console) { checkout(listOf(2, 5)) }`, start: ['One toolbox for all', 'The functions say what they need. Nobody carries it.'], steps: [
        { t: 'Lay it out', p: 'The block puts <code>Console</code> in reach of everything that is called in it.', line: [10], do: { box: { vis: 1, idle: 'glow' } } },
        { t: 'It is found by type', p: 'The compiler sees "needs a Logger" and connects the call with the box.', line: [1, 4, 7], do: { box: { idle: '' }, l1: { vis: 1 }, l2: { vis: 1 }, l3: { vis: 1 } } },
        { t: 'Used where it is needed', p: 'The parameters now show only what each function works on.', line: [8], out: '7', do: { w3: { vis: 1, idle: 'shake', tag: 'log("7")', tone: 'teal' }, c: { eye: 'green' } } }
      ] },
      { tab: 'Nothing there', code: kt`
context(logger: Logger)
fun receipt(sum: Int) = logger.log("$sum")

fun main() {
    receipt(7)
}`, set: { a: { vis: 0 }, b: { vis: 0 } }, start: ['No box', 'What if nobody has put out a logger?'], steps: [
        { t: 'You learn it at once', p: 'Not a crash at night, but a red line in the editor.', line: [5], do: { c: { idle: 'shake' } }, pop: ['red', 'Compile error', "No context argument for 'logger: Logger' found.", 1, 'Lay out the toolbox'] }
      ] }
    ]
  });

  KTINFO.sheet('annotation-map', {
    title: 'The annotation map', c: 'mustard', sub: 'A label does nothing by itself. What counts is who reads it.',
    blocks: [
      { cards: [
        { op: 'The compiler', c: 'plum', title: 'Reads while compiling', code: '@Deprecated\n@Suppress\n@OptIn\n@DslMarker', res: 'Warnings and rules' },
        { op: 'A plugin or KSP', c: 'teal', title: 'Writes code for it', code: '@Serializable\n@Composable\n@Dao', res: 'New functions and classes' },
        { op: 'A framework', c: 'persimmon', title: 'Reads while running', code: '@Test\n@RestController\n@JsonProperty', res: 'Finds and calls your code' }
      ] },
      { cols: [
        { table: [['`SOURCE`', 'only in the source file'], ['`BINARY`', 'in the compiled file, hidden from reflection'], ['`RUNTIME`', 'readable while running (the default)']], head: ['Retention', 'The label is kept'], title: 'How long?' },
        { list: [['`@field:`', 'the Java field'], ['`@get:` `@set:`', 'getter and setter'], ['`@param:`', 'the constructor parameter'], ['`@all:`', 'every part where it fits'], ['`@file:`', 'the whole file, as its first line']], title: 'On which part?' }
      ] },
      { flow: [['The author marks', '`@DraftRecipe fun pumpkinTea()`'], ['You use it', 'an error: this is still a draft'], ['You agree', '`@OptIn(DraftRecipe::class)`'], ['It works', 'and your callers need not agree']], title: 'Opt-in in four steps' },
      { pair: [
        { title: 'Without a contract', c: 'red', text: 'The compiler does not look into isName.', rows: [['if (isName(x)) x.length', 'error', true]] },
        { title: 'With a contract', c: 'teal', text: 'You promise: true means it is a String.', rows: [['returns(true) implies (x is String)', ''], ['if (isName(x)) x.length', 'works']] }
      ] },
      { note: 'Nobody checks a contract. If you promise something wrong, the compiler believes it.' }
    ]
  });

  KTINFO.sheet('reflection-sheet', {
    title: 'What can you find out?', c: 'lake', sub: 'Looking at classes while the program runs: what works where, and what it costs.',
    blocks: [
      { table: [['`x::class.simpleName`', '✓', '✓', '✓'], ['`X::class.isInstance(y)`', '✓', '✓', '✓'], ['`User::name.get(user)`', '✓', '✓', '✓'], ['`typeOf<List<Int>>()`', '✓', '✓', '✓'], ['`X::class.memberProperties`', '✓ with kotlin-reflect', '–', '–'], ['Read annotations', '✓', '–', '–'], ['`constructor.callBy(...)`', '✓ with kotlin-reflect', '–', '–'], ['`X::class.java`', '✓', '–', '–']], head: ['You write', 'JVM, Android', 'Native, iOS', 'JS, Wasm'], title: 'By platform' },
      { flow: [['Direct call', '`user.name`: nothing to pay'], ['Property reference', '`User::name.get(user)`: a small detour'], ['Full reflection', 'found by name: clearly slower'], ['The very first time', 'also reads the metadata: slowest of all']], title: 'From cheap to expensive' },
      { cols: [
        { path: [['A fixed set of types?', 'sealed + when', '', 'teal'], ['Read a known property?', 'User::name', '', 'moss'], ['Which type did they ask for?', 'reified T', '', 'mustard'], ['The same code for each class?', 'generated code', 'KSP or a plugin', 'lake'], ['Unknown classes at run time?', 'reflection', 'JVM', 'persimmon']], title: 'Do I need reflection?' },
        { strip: [['Rename a property', 'The text "price" in the code stays.'], ['It compiles', 'Nobody checks texts.'], ['It fails at the customer', '`NoSuchElementException`']], title: 'Names in texts', bad: true }
      ] },
      { note: 'You will read about reflection more often than you write it: it lives inside frameworks such as Spring.' }
    ]
  });

  KT3D.lab('code-printer-3d', {
    set: 'post', view: { dist: 12, y: 1.3, z: 0.4, pitch: 0.24 },
    actors: {
      src: ['t_card', { x: -4.4, y: 0.35, z: 1.4, s: 1.5, tint: 'mustard', tag: 'Drink.kt', tone: 'mustard', info: ['Your code', 'A small class with a label on it.'] }],
      pr: ['printer', { x: -0.6, z: 0.8, s: 1.35, tag: 'KSP', tone: 'plum', info: ['The generator', 'Runs while your project is built.'] }],
      n1: ['t_card', { x: -0.6, y: 1.0, z: 1.2, s: 1.0, tint: 'teal', vis: 0 }], n2: ['t_card', { x: -0.6, y: 1.0, z: 1.2, s: 1.0, tint: 'lake', vis: 0 }],
      stamp: ['stamp', { x: 0.2, y: 2.2, z: 1.1, s: 0.8, vis: 0 }],
      app: ['t_parcel', { x: 4.1, z: 0.9, s: 1.2, tint: 'persimmon', tag: 'your app', tone: 'persimmon', vis: 0, info: ['The finished program', 'Contains your code and the generated code.'] }],
      bot: ['bot', { x: 1.9, z: -0.2, s: 0.85 }]
    },
    scenes: [
      { tab: 'KSP', code: kt`
@GenerateJson
data class Drink(val name: String, val price: Int)

// written by the generator:
fun Drink.toJson() = """{"name":"$name","price":$price}"""`, start: ['A printer for code', 'You write a class with a label. Somebody has to write the boring part.'], steps: [
        { t: 'It reads your class', p: 'While the project is built, KSP looks for labels it knows, and sees the names and types of the properties.', line: [1, 2], do: { src: { x: -2.4 }, pr: { idle: 'glow' } } },
        { t: 'It prints a new file', p: 'Ordinary Kotlin code, which you can open and read. Your own file is not touched.', line: [4, 5], do: { pr: { idle: 'shake' }, n1: { vis: 1, x: 1.4, y: 0.35, z: 2.1, s: 1.4, tag: 'DrinkJson.kt', tone: 'teal' } } },
        { t: 'Both are compiled', p: 'For the compiler there is no difference between your code and the printed code. Mistakes show up now, not later.', line: [2, 5], do: { pr: { idle: '' }, app: { vis: 1, idle: 'glow' }, src: { x: 3.7, y: 1.25, z: 1.0, s: 0.6, hop: 1.2, tag: '' }, n1: { x: 4.5, y: 1.25, z: 1.0, s: 0.6, hop: 1.0, tag: '' }, bot: { arm: [2, 2] } } }
      ] },
      { tab: 'Compiler plugin', code: kt`
@Serializable
data class Drink(val name: String, val price: Int)

// inside the compiled class:
// Drink.serializer()`, set: { pr: { vis: 0 }, stamp: { vis: 1, x: -1.5, y: 2.2 }, src: { x: -1.5, z: 1.4 } }, start: ['A stamp instead of a printer', 'A compiler plugin sits inside the compiler.'], steps: [
        { t: 'It changes the class itself', p: 'No new file appears. While the class is translated, a part is added.', line: [1, 5], do: { stamp: { y: 1.5, idle: 'nod' }, src: { tag: 'Drink + serializer', tone: 'teal', tint: 'teal' } } },
        { t: 'More power, more care', p: 'It can do things that no new file could. In return it must fit your Kotlin version exactly.', line: [2], do: { stamp: { idle: '', y: 2.4 }, app: { vis: 1, idle: 'glow' }, src: { x: 4.1, y: 1.3, z: 1.0, s: 0.7, hop: 1.2, tag: '' } } }
      ] },
      { tab: 'Not built yet', code: kt`
val db = Room.databaseBuilder(context, AppDb::class.java, "app").build()
val dao = DrinkDao_Impl(db)`, set: { src: { tag: 'DrinkDao.kt' } }, start: ['A red name', 'The editor does not know <code>DrinkDao_Impl</code>.'], steps: [
        { t: 'The printer has not run', p: 'The class is written during a build. Before that, it does not exist.', line: [2], do: { pr: { tag: 'KSP: waiting', tone: 'grey' }, n1: { vis: 1, x: 1.4, y: 0.35, z: 2.1, s: 1.2, tint: 'grey', tag: '???', tone: 'red', idle: 'shake' } }, pop: ['red', 'Unresolved reference', 'Build the project once. If the name stays red, read the first message of KSP in the build output.', 0, 'Watch it print'] }
      ] }
    ]
  });
})();
