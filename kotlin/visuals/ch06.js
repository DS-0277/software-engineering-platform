/* Chapter 6: Lambdas and Functional Kotlin */
(function () {
  'use strict';
  KTINFO.sheet('lambda-anatomy', {
    title: 'Anatomy of a lambda', c: 'persimmon', sub: 'Braces around code: nothing runs until somebody calls it.',
    blocks: [
      { code: 'val label: (String, Int) -> String =\n    { name, count ->\n        val clean = name.trim()\n        "$count x $clean"\n    }\nlabel("tea", 2)', title: 'The parts', marks: [[1, 'The function type: a String and an Int go in, a String comes out.'], [2, 'The parameters, before the arrow. Their types come from line 1.'], [3, 'The body. It may have as many lines as you like.'], [4, 'The last expression is the result. No `return`.'], [6, 'Call it like any function.']] },
      { flow: [['Complete', '`list.filter({ d: String -> d.length > 3 })`'], ['Type is known', '`list.filter({ d -> d.length > 3 })`'], ['One parameter', '`list.filter({ it.length > 3 })`'], ['Last argument', '`list.filter { it.length > 3 }`']], title: 'From long to short: the same call four times' },
      { cols: [
        { table: [['`() -> Unit`', 'nothing in, nothing out'], ['`(Int) -> Boolean`', 'a question about a number'], ['`(T) -> R`', 'turns one thing into another'], ['`((Int) -> Unit)?`', 'maybe no function at all'], ['`suspend () -> T`', 'may wait, see Chapter 10']], head: ['Type', 'Read it as'], title: 'Function types' },
        { strip: [['`fun hi() = { println() }`', 'After `=`, braces make a lambda.'], ['`hi()` prints nothing', 'It only returns the lambda.'], ['The fix', '`fun hi() { println() }`']], title: 'A classic mistake', bad: true }
      ] },
      { note: 'When a lambda has several lines or sits inside another, give its parameter a name instead of `it`.' }
    ]
  });

  KT3D.lab('closure-backpack-3d', {
    set: 'garden', view: { dist: 11.5, y: 1.3, z: 0.5, pitch: 0.24 },
    actors: {
      house: ['house', { x: -3.9, z: -0.8, s: 0.9, tag: 'counter()', tone: 'plum', info: ['The outer function', 'It creates a variable and a lambda, and then it is finished.'] }],
      ball: ['t_ball', { x: -2.4, y: 0.35, z: 1.2, s: 0.9, tint: 'mustard', vis: 0, info: ['var count', 'A variable of the outer function.'] }],
      bot: ['bot', { x: -1.4, z: 0.9, s: 0.95, vis: 0, ry: 0.3, info: ['The lambda', 'It walks out of the function and takes what it needs.'] }],
      pack: ['backpack', { x: -1.4, y: 0.75, z: 0.4, s: 0.8, vis: 0, info: ['The closure', 'The variables the lambda uses come along, as long as the lambda lives.'] }],
      bot2: ['bot', { x: 3.8, z: 0.2, s: 0.95, vis: 0, ry: -0.3 }],
      pack2: ['backpack', { x: 3.8, y: 0.75, z: -0.3, s: 0.8, vis: 0 }]
    },
    scenes: [
      { tab: 'Packing', code: kt`
fun counter(): () -> Int {
    var count = 0
    return { ++count }
}
val a = counter()
println(a())
println(a())
val b = counter()
println(b())`, start: ['A function with a secret', '<code>counter()</code> is called. Watch the variable.'], steps: [
        { t: 'A variable is born', p: 'Normally it would disappear when the function ends.', line: [2], do: { ball: { vis: 1, tag: 'count = 0', tone: 'mustard' } } },
        { t: 'The lambda packs its bag', p: 'The lambda uses <code>count</code>. So the variable itself goes into its backpack, not a copy of the value.', line: [3], do: { bot: { vis: 1 }, pack: { vis: 1 }, ball: { x: -1.4, y: 2.45, z: 0.6, hop: 0.8, s: 0.6 } } },
        { t: 'The function is over', p: '<code>counter()</code> has returned. The variable lives on, because the lambda still needs it.', line: [5], do: { house: { tag: '(finished)', tone: 'grey' }, bot: { x: 0.8, tag: 'a', tone: 'teal', tagY: 1.0 }, pack: { x: 0.8 }, ball: { x: 0.8, tag: '' } } },
        { t: 'It remembers', p: 'Each call changes the same variable.', line: [6, 7], out: '1\n2', do: { ball: { idle: 'bob' }, bot: { tag: 'a: count = 2', arm: [2, 2] } } },
        { t: 'A second backpack', p: 'Another call of <code>counter()</code> creates another variable. The two know nothing of each other.', line: [8, 9], out: '1', do: { ball: { idle: '' }, bot: { arm: [0, 0] }, bot2: { vis: 1, tag: 'b: count = 1', tone: 'persimmon', tagY: 1.0 }, pack2: { vis: 1 } } }
      ] },
      { tab: 'Not a copy', code: kt`
var drink = "tea"
val order = { println(drink) }
drink = "latte"
order()`, set: { house: { tag: 'main()' }, ball: { tint: 'teal' } }, start: ['Written now, run later', 'What will <code>order()</code> print?'], steps: [
        { t: 'The lambda is written', p: 'It mentions <code>drink</code>, so it packs the variable. It does not look inside yet.', line: [1, 2], do: { ball: { vis: 1, x: 0.2, y: 2.45, z: 0.6, s: 0.6, tag: 'drink = "tea"', tone: 'teal' }, bot: { vis: 1, x: 0.2 }, pack: { vis: 1, x: 0.2 } } },
        { t: 'The variable changes', p: 'The same variable that is in the backpack gets a new value.', line: [3], do: { ball: { tint: 'persimmon', tag: 'drink = "latte"', tone: 'persimmon', idle: 'glow' } } },
        { t: 'Only now it looks', p: 'The value at the time of the <b>call</b> counts, not the one at the time of writing.', line: [4], out: 'latte', do: { ball: { idle: '' }, bot: { arm: [2.2, 2.2], eye: 'green' } } }
      ] }
    ]
  });

  KTLAB.custom('inline-lab', function (box) {
    var inl = false, cap = true, n = 3, src = el('pre', { class: 'kl-code' }), gen = el('pre', { class: 'kl-code' }), stats = el('div', { class: 'kl-vars' }), note = el('div', { class: 'kl-card' }), goals = KTLAB.goals(['Get to 0 objects', 'Get 0 objects without <code>inline</code>']);
    var a = KTLAB.seg(['fun', 'inline fun'], function (i) { inl = !!i; show(); }, true), b = KTLAB.seg(['uses sum', 'uses nothing outside'], function (i) { cap = !i; show(); });
    var r = el('input', { type: 'range', min: 1, max: 1000, value: 100, 'aria-label': 'Rounds' }); r.addEventListener('input', show);
    function paint(p, s) { p.innerHTML = highlightCode(s, 'kotlin').split('\n').map(function (l) { return '<span class="ln">' + (l || ' ') + '</span>'; }).join(''); }
    function show() {
      n = +r.value; var body = cap ? 'sum += it' : 'println(it)';
      paint(src, (inl ? 'inline ' : '') + 'fun twice(action: (Int) -> Unit) {\n    action(1)\n    action(2)\n}\n\n' + (cap ? 'var sum = 0\n' : '') + 'repeat(' + n + ') {\n    twice { ' + body + ' }\n}');
      paint(gen, inl ? 'repeat(' + n + ') {\n    ' + body.replace('it', '1') + '\n    ' + body.replace('it', '2') + '\n}' : (cap ? 'repeat(' + n + ') {\n    val f = object : Function1 {\n        fun invoke(it: Int) { ' + body + ' }\n    }\n    twice(f)\n}' : 'val f = one shared object\nrepeat(' + n + ') {\n    twice(f)\n}'));
      var obj = inl ? 0 : cap ? n : 0; stats.innerHTML = '';
      [['new lambda objects', obj, obj ? '#a83422' : '#146b66'], ['function calls', inl ? 0 : n * 3, inl ? '#146b66' : '#8f6207']].forEach(function (x) { stats.appendChild(el('div', { class: 'kl-var', style: '--c:' + x[2], html: '<small>' + x[0] + '</small><br><b>' + x[1] + '</b>' })); });
      note.innerHTML = '<p>' + (inl ? 'Both bodies were copied to the place of the call. No function and no lambda is left.' : cap ? 'The lambda uses <code>sum</code> from outside, so each round needs a new object that points to it.' : 'This lambda uses nothing from outside. One object can be shared, but each call still goes through it.') + '</p>';
      if (inl) goals.done(0); if (!inl && !cap) goals.done(1);
    }
    box.appendChild(el('div', { class: 'kl-row' }, [a, b])); box.appendChild(el('label', {}, ['Rounds', r]));
    box.appendChild(el('div', { class: 'kl-two', style: 'grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr))' }, [el('div', { style: 'display:grid;gap:8px' }, [el('b', { text: 'What you write' }), src]), el('div', { style: 'display:grid;gap:8px' }, [el('b', { text: 'What it becomes (simplified)' }), gen])]));
    box.appendChild(el('div', { class: 'kl-two' }, [el('div', { style: 'display:grid;gap:12px' }, [stats, note]), goals])); a.set(0); b.set(0); show();
  });

  KTLAB.sort('reference-builder', {
    intro: 'Each card is a lambda. Which reference does the same? Drag it there, or click the card and then the box.',
    bins: ['<code>::isEven</code> a top-level function', '<code>String::length</code> any object', '<code>menu::contains</code> one certain object', '<code>::Guest</code> a constructor', 'no reference fits'],
    items: [
      ['{ isEven(it) }', 0, 'It only passes its argument on to a top-level function.'],
      ['{ it.length }', 1, 'The string is the parameter, so the reference is unbound.'],
      ['{ menu.contains(it) }', 2, 'The object <code>menu</code> is fixed. Only the drink is a parameter.'],
      ['{ n, a -> Guest(n, a) }', 3, 'The arguments go straight into the constructor.'],
      ['{ it.length > 3 }', 4, 'There is a comparison as well. A reference can only name one function.'],
      ['{ isEven(it + 1) }', 4, 'The argument is changed first, so a lambda is needed.'],
      ['{ s: String -> s.uppercase() }', 1, 'Same form as length: <code>String::uppercase</code>.'],
      ['{ x: String -> menu.contains(x) }', 2, 'Another name for the parameter, the same meaning.']
    ]
  });

  KT3D.lab('tool-belt-3d', {
    set: 'workshop', view: { dist: 12, y: 1.4, z: 0.4 },
    actors: {
      safe: ['safe', { x: -2.8, z: 0.1, s: 1.05, tag: 'class String', tone: 'dark', info: ['The class', 'Written by someone else. You cannot open it.'] }],
      door: ['safe_door', { x: -2.8, z: 0.1, s: 1.05 }],
      bot: ['bot', { x: 1.2, z: 0.2, s: 1.1, info: ['Your code', 'Brings its own tools.'] }],
      t1: ['wrench', { x: 0.3, y: 0.75, z: 1.0, s: 0.9, vis: 0, info: ['initials()', 'An extension function. It is kept beside the class, not in it.'] }],
      t2: ['hammer', { x: 2.1, y: 0.75, z: 1.0, s: 0.9, vis: 0 }],
      word: ['t_card', { x: -0.8, y: 0.35, z: 2.0, s: 1.3, tint: 'teal', vis: 0 }],
      key: ['key', { x: -2.0, y: 1.4, z: 1.2, s: 1.0, vis: 0 }],
      out: ['t_card', { x: 3.9, y: 0.35, z: 1.6, s: 1.3, tint: 'mustard', vis: 0 }]
    },
    scenes: [
      { tab: 'A tool of your own', code: kt`
fun String.initials() =
    split(" ").joinToString("") { it.take(1) }

val name = "Ada Lovelace"
println(name.initials())
// becomes: initials(name)`, start: ['A class you cannot change', 'You wish <code>String</code> had a function for initials.'], steps: [
        { t: 'Hang it on your belt', p: 'An extension belongs to your code. The class <code>String</code> is not touched.', line: [1, 2], do: { t1: { vis: 1, tag: 'initials()', tone: 'teal' }, bot: { arm: [0.8, 0] } } },
        { t: 'It looks like a member', p: 'You call it with a dot, and the editor suggests it like all the others.', line: [4, 5], do: { word: { vis: 1, tag: '"Ada Lovelace"', tone: 'teal' }, t1: { idle: 'glow' } } },
        { t: 'It is a plain function', p: 'The compiler passes the text as the first argument. That is the whole secret.', line: [6], out: 'AL', do: { t1: { x: -0.4, y: 1.5, z: 1.9, idle: 'shake' }, word: { idle: 'nod' }, out: { vis: 1, tag: '"AL"', tone: 'mustard' }, bot: { arm: [1.6, 0] } } }
      ] },
      { tab: 'No key', code: kt`
class Account(private val pin: Int)

fun Account.steal() = pin`, set: { safe: { tag: 'class Account' } }, start: ['Can it look inside?', 'An extension looks like a member. Does it have the same rights?'], steps: [
        { t: 'Try the door', p: 'The extension stands outside, like everybody else. Private parts stay private.', line: [3], do: { key: { vis: 1, x: -2.3, idle: 'shake', tag: 'pin?', tone: 'red' }, bot: { x: -0.6, arm: [1.8, 0], eye: 'red' } }, pop: ['red', 'Compile error', "Cannot access 'val pin: Int': it is private in 'Account'.", 0, 'Back to the tool'] }
      ] },
      { tab: 'Who is asked?', code: kt`
fun Drink.label() = "some drink"
fun Tea.label() = "tea"

val d: Drink = Tea()
println(d.label())`, set: { safe: { vis: 0 }, door: { vis: 0 }, t1: { vis: 1, tag: 'for Drink', tone: 'persimmon' }, t2: { vis: 1, tag: 'for Tea', tone: 'teal' }, word: { vis: 1, tint: 'teal', tag: 'a Tea', tone: 'teal' } }, start: ['Two tools with one name', 'The object is a <code>Tea</code>. The variable says <code>Drink</code>.'], steps: [
        { t: 'The compiler reads the label', p: 'It decides before the program runs, and all it knows is the declared type: <code>Drink</code>.', line: [4], do: { word: { tag: 'd: Drink', tone: 'persimmon' }, bot: { look: -0.4 } } },
        { t: 'The Drink tool is used', p: 'With a member and <code>override</code>, the object would have decided, and you would read "tea".', line: [5, 1], out: 'some drink', do: { t1: { x: -0.4, y: 1.5, z: 1.9, idle: 'shake' }, out: { vis: 1, tag: '"some drink"', tone: 'mustard' } }, pop: ['amber', 'Extensions are not overridden', 'If subclasses need their own version, write an open member.'] }
      ] }
    ]
  });

  KTINFO.sheet('who-wins', {
    title: 'Who wins?', c: 'rose', sub: 'Several functions fit the same call. This is the order in which Kotlin looks for them.',
    blocks: [
      { strip: [['A member of the class', '`fun label()` inside `Cup`. Always first, if the parameters fit.'], ['A local extension', 'Declared inside the current function or class.'], ['An explicit import', '`import com.example.text.clean`'], ['The same package', 'Extensions in this file or its package.'], ['A star import', '`import com.example.text.*`']], title: 'From first to last' },
      { pair: [
        { title: 'Same name, same parameters', c: 'red', text: 'The extension is never called. You get a warning.', rows: [['class Cup { fun label() }', 'wins'], ['fun Cup.label()', 'ignored', true]] },
        { title: 'Same name, other parameters', c: 'teal', text: 'No clash: these are two different functions.', rows: [['cup.label()', 'the member'], ['cup.label(250)', 'the extension']] }
      ] },
      { cols: [
        { table: [['Can store a value', '✓', '–'], ['Sees private parts', '✓', '–'], ['Can be overridden', '✓ if `open`', '–'], ['Works for types you do not own', '–', '✓'], ['Works on null', '–', '✓ with `T?`']], head: ['', 'Member', 'Extension'], title: 'What each can do' },
        { path: [['Core of your own type?', 'member', '', 'plum'], ['A type you do not own?', 'extension', '', 'teal'], ['Converts between layers?', 'extension', '`row.toUser()`'.replace(/`/g, ''), 'teal'], ['Talks to a network?', 'a class', 'with a clear name', 'persimmon']], title: 'Member or extension?' }
      ] },
      { note: 'If a library later adds a member with the name of your extension, the member takes over. Watch for the warning after updates.' }
    ]
  });

  KTINFO.sheet('scope-chooser', {
    title: 'The scope function chooser', c: 'lake', sub: 'Two questions decide: what do you call the object, and what should come out?',
    blocks: [
      { cards: [
        { op: '.let { it }', c: 'teal', title: 'Turn it into something', text: 'Object: `it`. Gives the last line.', code: 'name?.let { "Hi $it" }', res: 'After `?.`, for values that may be missing' },
        { op: '.also { it }', c: 'moss', title: 'A side step', text: 'Object: `it`. Gives the object.', code: 'list.also { println(it) }', res: 'Logging and checks in a chain' },
        { op: '.apply { this }', c: 'plum', title: 'Set it up', text: 'Object: `this`. Gives the object.', code: 'Lamp().apply { watts = 7 }', res: 'Many assignments to a new object' },
        { op: '.run { this }', c: 'persimmon', title: 'Work with it', text: 'Object: `this`. Gives the last line.', code: 'order?.run { cups * price }', res: 'Like `with`, but works after `?.`' },
        { op: 'with(x) { this }', c: 'lake', title: 'Several calls on one thing', text: 'Object: `this`. Gives the last line.', code: 'with(order) { cups * price }', res: 'When x is surely there' },
        { op: 'run { }', c: 'mustard', title: 'Just a block', text: 'No object. Gives the last line.', code: 'val x = run { val a = 2; a * a }', res: 'Keeps helper names out of the way' }
      ] },
      { cols: [
        { table: [['`it`', '`let`', '`also`'], ['`this`', '`run`, `with`', '`apply`']], head: ['Object is called', 'gives the last line', 'gives the object'], title: 'The whole table' },
        { strip: [['`it.city?.let { it.uppercase() }`', 'The second `it` hides the first.'], ['`apply { size }`', 'Gives the object, not the size.'], ['The fix', 'A named parameter, or a plain `val`.']], title: 'Two traps', bad: true }
      ] },
      { note: 'Say it aloud: "create a lamp and apply these settings", "sort it, and also print it". If it sounds right, it usually is.' }
    ]
  });
})();
