/* Chapter 5: Modelling with Types */
(function () {
  'use strict';
  KT3D.lab('sealed-cabinet-3d', {
    set: 'study', view: { dist: 12, y: 1.5, z: 0.3, pitch: 0.24 },
    actors: {
      cab: ['cabinet', { x: 0, z: -1.0, s: 1.15, tag: 'sealed Payment', tone: 'plum', info: ['The sealed family', 'All kinds are declared in one place, so the list is complete.'] }],
      cash: ['coin', { x: -2.6, y: 0.4, z: 1.6, s: 1.5, vis: 0, info: ['Cash', 'Carries the amount that was given.'] }],
      card: ['t_card', { x: 0, y: 0.3, z: 1.8, s: 1.3, tint: 'teal', vis: 0, info: ['Card', 'Carries the last digits.'] }],
      star: ['t_star', { x: 2.6, y: 0.3, z: 1.6, tint: 'mustard', vis: 0, info: ['Voucher', 'Needs no data, so a data object is enough.'] }],
      stranger: ['t_cone', { x: 4.6, y: 0, z: 2.4, tint: 'red', vis: 0, info: ['A new kind', 'It can only join in the same package and module.'] }],
      seal: ['stamp', { x: 0, y: 3.6, z: -0.4, vis: 0, s: 1.1 }],
      bot: ['bot', { x: -4.2, z: -0.4, s: 0.95, ry: 0.4, info: ['The compiler', 'It checks each when against the full list.'] }]
    },
    scenes: [
      { tab: 'The family', code: kt`
sealed interface Payment
data class Cash(val given: Int) : Payment
data class Card(val digits: String) : Payment
data object Voucher : Payment

fun receipt(p: Payment) = when (p) {
    is Cash -> "cash, \${p.given}"
    is Card -> "card \${p.digits}"
    Voucher -> "voucher"
}`, start: ['An empty cabinet', 'Everything that is a <code>Payment</code> will have its place in here.'], steps: [
        { t: 'Three kinds, three shapes', p: 'Each kind has its own data: an amount, some digits, or nothing at all. An enum could not do that.', line: [2, 3, 4], do: { cash: { vis: 1, tag: 'Cash', tone: 'mustard' }, card: { vis: 1, tag: 'Card', tone: 'teal' }, star: { vis: 1, tag: 'Voucher', tone: 'persimmon' } } },
        { t: 'Sealed', p: 'The list is closed. The compiler now knows that a <code>Payment</code> is one of these three, and nothing else.', line: [1], do: { seal: { vis: 1, y: 2.9, tag: 'complete', tone: 'green' }, bot: { arm: [0, 1.6] } } },
        { t: 'No else needed', p: 'Three kinds, three branches. In each branch the smart cast gives you the right data.', line: [6, 7, 8, 9], do: { cash: { idle: 'bob' }, card: { idle: 'bob' }, star: { idle: 'spin' }, bot: { arm: [2.3, 2.3], eye: 'green' } } }
      ] },
      { tab: 'A new kind', code: kt`
data class Crypto(val coin: String) : Payment

fun receipt(p: Payment) = when (p) {
    is Cash -> "cash, \${p.given}"
    is Card -> "card \${p.digits}"
    Voucher -> "voucher"
}`, set: { cash: { vis: 1, tag: 'Cash', tone: 'mustard' }, card: { vis: 1, tag: 'Card', tone: 'teal' }, star: { vis: 1, tag: 'Voucher', tone: 'persimmon' } }, start: ['Half a year later', 'The café wants to accept something new.'], steps: [
        { t: 'It joins the family', p: 'You add one line, in the same file.', line: [1], do: { stranger: { vis: 1, x: 4.3, z: 1.6, hop: 1, tag: 'Crypto', tone: 'red' } } },
        { t: 'The compiler shows you the work', p: 'Every <code>when</code> without <code>else</code> stops compiling until it has an answer for <code>Crypto</code>. You cannot forget one.', line: [3], do: { stranger: { idle: 'shake' }, bot: { arm: [2.6, 2.6], eye: 'red' } }, pop: ['red', "'when' expression must be exhaustive", "Add the 'is Crypto' branch or an 'else' branch.", 0, 'See the family again'] }
      ] },
      { tab: 'With else', code: kt`
fun receipt(p: Payment) = when (p) {
    is Cash -> "cash, \${p.given}"
    is Card -> "card \${p.digits}"
    else -> "voucher"
}
println(receipt(Crypto("btc")))`, set: { cash: { vis: 1, tag: 'Cash', tone: 'mustard' }, card: { vis: 1, tag: 'Card', tone: 'teal' }, star: { vis: 1, tag: 'Voucher', tone: 'persimmon' } }, start: ['The comfortable way', 'Somebody wrote <code>else</code>, because only the voucher was left.'], steps: [
        { t: 'The new kind arrives', p: 'Everything compiles. No message, nothing to do.', do: { stranger: { vis: 1, x: 4.3, z: 1.6, hop: 1, tag: 'Crypto', tone: 'mustard' }, bot: { look: 0.6 } } },
        { t: 'And is printed as a voucher', p: 'It fell into <code>else</code>. The customers will find the mistake.', line: [4, 6], out: 'voucher', do: { stranger: { x: 2.6, z: 2.5, hop: 0.8, tone: 'red' }, bot: { arm: [2.6, 2.6], eye: 'red' } }, pop: ['amber', 'else switched the help off', 'With sealed types, name every kind.', 1, 'Without else'] }
      ] }
    ]
  });

  KTLAB.custom('missing-branch', function (box) {
    var KINDS = [['Card, contactless, 80', 0, 1, 80], ['Card, contactless, 20', 0, 1, 20], ['Card with PIN, 80', 0, 0, 80], ['Cash, 5', 1, 0, 5], ['Cash, 20000', 1, 0, 20000]];
    var LINES = [
      { t: 'is Card if p.contactless && p.amount > 50 -> "enter your PIN"', f: function (k) { return k[1] === 0 && k[2] && k[3] > 50; }, a: 'enter your PIN' },
      { t: 'is Card -> "approved"', f: function (k) { return k[1] === 0; }, a: 'approved', full: 'Card' },
      { t: 'is Cash if p.amount > 10_000 -> "show your passport"', f: function (k) { return k[1] === 1 && k[3] > 10000; }, a: 'show your passport' },
      { t: 'is Cash -> "thank you"', f: function (k) { return k[1] === 1; }, a: 'thank you', full: 'Cash' }
    ], on = [1, 1, 1, 1], order = [0, 1, 2, 3], kind = 0;
    var pre = el('pre', { class: 'kl-code' }), out = el('pre', { class: 'kl-out' }), note = el('div', { class: 'kl-card' }), goals = KTLAB.goals(['Ask for a PIN', 'Leave a kind without a branch', 'Make a guard useless by the order']);
    var pick = KTLAB.seg(KINDS.map(function (k) { return k[0]; }), function (i) { kind = i; show(); }), toggles = el('div', { style: 'display:grid;gap:8px' }), names = ['Card with guard', 'Card', 'Cash with guard', 'Cash'];
    names.forEach(function (n, i) { var b = el('button', { type: 'button', class: 'kl-pick', text: n, onclick: function () { on[i] = on[i] ? 0 : 1; b.setAttribute('aria-pressed', String(!!on[i])); show(); } }); b.setAttribute('aria-pressed', 'true'); toggles.appendChild(b); });
    var swap = KTLAB.btn('Swap the two Card branches', function () { order = order[0] === 0 ? [1, 0, 2, 3] : [0, 1, 2, 3]; show(); });
    function show() {
      var list = order.filter(function (i) { return on[i]; }), k = KINDS[kind], hit = -1, n; for (n = 0; n < list.length; n++) if (LINES[list[n]].f(k)) { hit = n; break; }
      var miss = ['Card', 'Cash'].filter(function (x) { return !list.some(function (i) { return LINES[i].full === x; }); }), bad = miss.length > 0;
      pre.innerHTML = highlightCode('when (p) {\n' + list.map(function (i) { return '    ' + LINES[i].t; }).join('\n') + '\n}', 'kotlin').split('\n').map(function (l, i) { return '<span class="ln' + (!bad && i - 1 === hit ? ' on' : '') + '">' + (l || ' ') + '</span>'; }).join('');
      out.classList.toggle('bad', bad); out.textContent = bad ? "error: 'when' expression must be exhaustive. Add the " + miss.map(function (m) { return "'is " + m + "'"; }).join(', ') + (miss.length > 1 ? ' branches' : ' branch') + " or an 'else' branch." : LINES[list[hit]].a;
      var dead = order[0] === 1 && on[1] && on[0];
      note.innerHTML = '<p>' + (bad ? 'A branch with a guard may say no, so it does not cover its type. A plain branch for ' + miss.join(' and ') + ' is missing.' : dead ? '<code>is Card</code> stands first and takes every card. The guard below it is never asked.' : hit > 0 ? 'The branches above did not match, so the search went on to line ' + (hit + 2) + '.' : 'The first branch matched. The others were not looked at.') + '</p>';
      if (!bad && LINES[list[hit]].a === 'enter your PIN') goals.done(0); if (bad) goals.done(1); if (dead) goals.done(2);
    }
    box.appendChild(el('div', { class: 'kl-two' }, [el('div', { style: 'display:grid;gap:12px' }, [pre, out, note]), el('div', { style: 'display:grid;gap:12px' }, [el('b', { text: 'Someone pays with' }), pick, el('b', { text: 'Branches (click to remove or add)' }), toggles, swap, goals])])); pick.set(0); show();
  });

  KTINFO.sheet('wrapper-cost', {
    title: 'What does a wrapper cost?', c: 'mustard', sub: 'Three ways to give an `Int` a meaning, and what is left of them at run time.',
    blocks: [
      { cards: [
        { op: 'typealias', c: 'red', title: 'Another name', text: 'The compiler treats both names as the same type.', code: 'typealias UserId = Int', res: 'No cost, and no protection', bad: true },
        { op: 'value class', c: 'teal', title: 'A type of its own', text: 'The compiler checks it, then removes it. What runs is the plain number.', code: '@JvmInline\nvalue class UserId(val v: Int)', res: 'Nearly no cost, full protection' },
        { op: 'data class', c: 'lake', title: 'A real object', text: 'Full protection. Each one is an object in memory.', code: 'data class UserId(val v: Int)', res: 'One object each, may have more properties' }
      ] },
      { bars: [['Int', 4, '4 bytes', 'teal'], ['value class', 4, 'the same 4 bytes', 'teal'], ['data class', 16, 'about 16 bytes, plus a reference', 'persimmon']], title: 'One id in a local variable on the JVM', unit: ' bytes' },
      { cols: [
        { table: [['`fun f(id: UserId)`', 'plain number'], ['`val id: UserId`', 'plain number'], ['`UserId?`', 'real object'], ['`List<UserId>`', 'real object'], ['`fun <T> f(x: T)`', 'real object']], head: ['Used as', 'At run time'], title: 'When the wrapper becomes real' },
        { list: [['Ids', '`UserId`, `OrderId`'], ['Units', '`Cents`, `Celsius`, `Duration`'], ['Checked text', '`Email`, `CountryCode`'], ['Secrets', '`Password`, with a `toString` that hides it']], title: 'Good candidates', c: 'moss' }
      ] },
      { note: 'If two values must never be swapped, they should not have the same type.' }
    ]
  });

  KTINFO.sheet('reach-map', {
    title: 'Who can reach what?', c: 'moss', sub: 'Four places for a class inside other code, and what each of them can see.',
    blocks: [
      { n: 2, cards: [
        { op: 'class Line', c: 'teal', title: 'Nested', text: 'Shares only the name. Create it with `Order.Line()`.', code: 'class Order {\n    class Line\n}', res: 'Reaches: nothing of an `Order` object' },
        { op: 'inner class Player', c: 'plum', title: 'Inner', text: 'Belongs to one outer object. Create it with `team.Player()`.', code: 'class Team {\n    inner class Player\n}', res: 'Reaches: everything in its `Team`' },
        { op: 'class in fun', c: 'mustard', title: 'Local', text: 'Exists only inside the function.', code: 'fun print() {\n    class Row\n}', res: 'Reaches: the function\'s variables' },
        { op: 'object : Timer { }', c: 'persimmon', title: 'Anonymous', text: 'One object, no class name.', code: 'fun timer() =\n    object : Timer { }', res: 'Reaches: the function\'s variables' }
      ] },
      { table: [['Outer object\'s properties', '–', '✓', '–', 'if inside a class'], ['Variables of the function around it', '–', '–', '✓', '✓'], ['Can be used from outside', '✓', '✓', '–', 'through its interface'], ['Keeps something alive', '–', 'the outer object', 'what it uses', 'what it uses']], head: ['', 'Nested', 'Inner', 'Local', 'Anonymous'], title: 'Compared' },
      { cols: [
        { strip: [['A window opens', 'It hands an `inner` listener to a long-running service.'], ['The window closes', 'The service still holds the listener.'], ['The window stays in memory', 'The listener holds it. A memory leak.']], title: 'How inner classes leak', bad: true },
        { list: [['Java `static class`', 'Kotlin `class`'], ['Java `class` inside', 'Kotlin `inner class`'], ['Java `Outer.this`', 'Kotlin `this@Outer`']], title: 'If you come from Java', c: 'lake' }
      ] },
      { note: 'The default is the safe one: a nested class holds on to nothing. Add `inner` only when you need the outer object.' }
    ]
  });

  KT3D.lab('delegation-desk-3d', {
    set: 'post', view: { dist: 12.5, y: 1.4, z: 0.3, pitch: 0.24 },
    actors: {
      ann: ['ann', { x: -4.4, z: 1.8, ry: 0.8, tag: 'caller', tone: 'grey', info: ['The caller', 'Knows only the interface Printer.'] }],
      desk: ['desk', { x: -0.8, z: 0.7, s: 0.9 }],
      bot: ['bot', { x: -0.8, z: -0.6, s: 0.95, tag: 'CountingPrinter', tone: 'plum', info: ['The front desk', 'Implements the interface, but owns only one function itself.'] }],
      printer: ['printer', { x: 3.6, z: 0.3, s: 1.2, tag: 'DeskPrinter', tone: 'lake', info: ['The delegate', 'Does the real work, and knows nothing about the front desk.'] }],
      msg: ['envelope', { x: -4.0, y: 1.5, z: 1.8, s: 1.2, vis: 0 }],
      page: ['paper', { x: 3.6, y: 1.6, z: 0.5, vis: 0, s: 0.9 }],
      count: ['t_card', { x: -2.4, y: 1.05, z: 0.7, s: 0.9, tint: 'mustard', tag: 'pages = 0', tone: 'mustard' }]
    },
    scenes: [
      { tab: 'by passes it on', code: kt`
class CountingPrinter(private val inner: Printer) : Printer by inner {
    var pages = 0
    override fun print(text: String) {
        pages++
        inner.print(text)
    }
}
printer.status()
printer.print("menu")`, start: ['A front desk', '<code>CountingPrinter</code> is a <code>Printer</code>, but most of the work happens elsewhere.'], steps: [
        { t: 'A call you did not write', p: '<code>status()</code> is nowhere in the class.', line: [8], do: { msg: { vis: 1, tag: 'status()', tone: 'grey' }, ann: { idle: 'nod' } } },
        { t: 'Passed straight on', p: '<code>by inner</code> made the compiler write a function that hands the call to <code>inner</code>.', line: [1], do: { msg: { x: 3.4, y: 2.2, z: 0.8, hop: 0.8 }, ann: { idle: '' }, printer: { idle: 'nod' } } },
        { t: 'A call you did write', p: '<code>print</code> stops at the desk first, because there is an <code>override</code>.', line: [9, 3], do: { msg: { x: -0.8, y: 1.35, z: 0.8, tag: 'print("menu")' }, printer: { idle: '' }, bot: { arm: [1.4, 1.4] } } },
        { t: 'Count, then pass on', p: 'Your two lines run. The rest is still the job of the real printer.', line: [4, 5], out: 'printing: menu', do: { count: { tag: 'pages = 1', idle: 'glow' }, msg: { x: 3.4, y: 2.2, vis: 0 }, page: { vis: 1, z: 1.9, y: 0.6, tag: 'menu', tone: 'lake' }, bot: { arm: [0, 0], eye: 'green' } } }
      ] },
      { tab: 'No way back', code: kt`
class BasicBot : Bot {
    override fun name() = "Basic"
    override fun hello() = "I am \${name()}"
}
class FancyBot(bot: Bot) : Bot by bot {
    override fun name() = "Fancy"
}
println(FancyBot(BasicBot()).hello())`, set: { bot: { tag: 'FancyBot' }, printer: { tag: 'BasicBot' }, count: { tag: 'name() = Fancy' } }, start: ['Two answers to one question', 'Both have a <code>name()</code>. Which one will <code>hello()</code> use?'], steps: [
        { t: 'hello() is passed on', p: 'FancyBot has no <code>hello()</code> of its own.', line: [8, 5], do: { msg: { vis: 1, x: 3.4, y: 2.2, z: 0.8, tag: 'hello()', hop: 0.8 } } },
        { t: 'The delegate asks itself', p: 'Inside BasicBot, <code>name()</code> means its own. It does not know that a front desk exists.', line: [3, 2], do: { printer: { idle: 'nod' }, msg: { tag: 'name()?', tone: 'mustard' } } },
        { t: '"I am Basic"', p: 'With inheritance the answer would be Fancy. With delegation, your override cannot change the inside of the other class.', out: 'I am Basic', do: { printer: { idle: '' }, msg: { x: -4.0, y: 1.5, z: 1.8, hop: 1, tag: 'I am Basic', tone: 'lake' }, bot: { look: -0.5 } } }
      ] }
    ]
  });

  KT3D.lab('lazy-lamp-3d', {
    set: 'study', view: { dist: 10.5, y: 1.3, z: 0.4, pitch: 0.26 },
    actors: {
      desk: ['desk', { x: 0, z: 0.2, info: ['A Report object', 'Creating it is quick.'] }],
      lamp: ['desk_lamp', { x: -1.0, y: 1.05, z: 0.1, s: 1.1, info: ['content by lazy', 'Dark until somebody needs it.'] }],
      bulb: ['t_bulb', { x: -0.55, y: 2.0, z: 0.35, s: 0.7, vis: 0, tint: 'gold' }],
      file: ['chest', { x: -4.0, z: 0.0, s: 0.95, tag: 'a large file', tone: 'clay', info: ['The expensive part', 'Reading it takes time.'] }],
      paper: ['paper', { x: -4.0, y: 1.0, z: 0.2, vis: 0 }],
      ben: ['ben', { x: 3.6, z: 1.4, ry: -0.8, tag: 'reader', tone: 'grey' }],
      bot: ['bot', { x: -2.2, z: -1.0, s: 0.9 }]
    },
    scenes: [
      { tab: 'by lazy', code: kt`
class Report(val name: String) {
    val content by lazy { readFile(name) }
}
val r = Report("sales")
println(r.content)
println(r.content)`, start: ['The lamp is off', 'Let us see when the work is done.'], steps: [
        { t: 'Creating costs nothing', p: 'The object is there. The block has not run, and the file is still closed.', line: [4], do: { desk: { tag: 'Report("sales")', tone: 'teal' }, bot: { look: 0.4 } } },
        { t: 'The first read', p: 'Somebody asks for <code>content</code>. Now the block runs, and it takes a while.', line: [5, 2], do: { ben: { idle: 'nod' }, bot: { x: -3.2, arm: [1.5, 1.5] }, paper: { vis: 1, y: 1.4, tag: 'readFile()', tone: 'mustard' } } },
        { t: 'The lamp goes on', p: 'The result is delivered and kept in the property.', line: [2], out: 'content of sales', do: { paper: { x: 0.9, y: 1.1, z: 0.4, hop: 1.4, tag: 'kept', tone: 'green' }, bulb: { vis: 1, idle: 'glow' }, ben: { idle: '' }, bot: { x: -2.2, arm: [0, 0] } } },
        { t: 'The second read is free', p: 'The light is already on. The block never runs again.', line: [6], out: 'content of sales', do: { ben: { idle: 'nod' }, bot: { arm: [2.2, 2.2], eye: 'green' } } }
      ] },
      { tab: 'Three spellings', code: kt`
val a = readFile(name)
val b get() = readFile(name)
val c by lazy { readFile(name) }`, set: { ben: { tag: 'reads twice' } }, start: ['Which one opens the file how often?', 'Three lines that look alike.'], steps: [
        { t: 'With =', p: 'Once, at creation. Even if nobody ever reads <code>a</code>.', line: [1], do: { paper: { vis: 1, x: 0.9, y: 1.1, z: 0.4, tag: '1 time, always', tone: 'mustard' } } },
        { t: 'With get()', p: 'On every read. Two reads, two times the work.', line: [2], do: { paper: { idle: 'shake', tag: '2 times', tone: 'red' }, bot: { arm: [2.4, 2.4], eye: 'red' } } },
        { t: 'With lazy', p: 'Never, if nobody reads. Otherwise exactly once.', line: [3], do: { paper: { idle: '', tag: '0 or 1 time', tone: 'green' }, bulb: { vis: 1, idle: 'glow' }, bot: { arm: [2.2, 0], eye: 'green' } } }
      ] }
    ]
  });
})();
