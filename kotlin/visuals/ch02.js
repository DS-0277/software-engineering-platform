/* Chapter 2: Decisions, Loops and Functions */
(function () {
  'use strict';
  KTINFO.sheet('when-board', {
    title: 'The when decision board', c: 'persimmon', sub: 'One value goes in at the top. The first line that fits decides, and the rest are never looked at.',
    blocks: [
      { code: 'val answer = when (value) {\n    0, 1        -> "a few"\n    in 2..9     -> "one digit"\n    !in 0..99   -> "too large"\n    is Int      -> "a number"\n    parse("42") -> "42"\n    else        -> "no idea"\n}', title: 'Everything a case can be', marks: [[2, 'One or more **values**, separated by commas.'.replace(/\*\*/g, '')], [3, 'A range or collection that contains it.'], [4, 'A range or collection that does not.'], [5, 'A type. In that branch the value has this type.'], [6, 'Any expression, even a function call.'], [7, 'All the rest. Needed unless the cases are complete.']] },
      { cols: [
        { path: [['Two outcomes?', '`if` `else`', 'shortest for yes or no', 'teal'], ['One value, many cases?', '`when (x)`', 'the board above', 'persimmon'], ['Several different questions?', '`when` without subject', 'a tidy else-if chain', 'plum'], ['Is a value missing?', '`?:`', 'Chapter 3', 'lake']], title: 'Which one should I use?' },
        { strip: [['`is Int` stands first', 'It fits every whole number.'], ['`in 2..9` stands second', 'It is never reached.'], ['The fix', 'Narrow cases first, broad cases last.']], title: 'The order trap', bad: true }
      ] },
      { pair: [
        { title: 'As a statement', c: 'mustard', text: 'It only does something. A missing case is simply skipped (except for enums, Booleans and sealed types).', rows: [['when (x) { 1 -> beep() }', 'nothing happens for 2']] },
        { title: 'As an expression', c: 'teal', text: 'It gives a value, so the compiler insists on an answer for every input.', rows: [['val s = when (x) { ... }', 'must be complete']] }
      ] },
      { note: 'Leave out `else` when the cases are complete. The compiler then tells you when a new one appears.' }
    ]
  });

  KTLAB.custom('range-ruler', function (box) {
    var kinds = ['..', '..<', 'downTo'], v = { a: 2, b: 9, k: 0, s: 1 }, pre = el('pre', { class: 'kl-code' }), out = el('pre', { class: 'kl-out' }), ruler = el('div', { class: 'kl-row', 'aria-hidden': 'true' }), note = el('div', { class: 'kl-card' });
    var goals = KTLAB.goals(['Print <code>0 5 10</code>', 'Print <code>9 6 3 0</code>', 'Make a loop that never runs', 'Skip the end without changing it']);
    function slider(key, label, min, max) { var i = el('input', { type: 'range', min: min, max: max, value: v[key], 'aria-label': label }); i.addEventListener('input', function () { v[key] = +i.value; show(); }); return el('label', {}, [label, i]); }
    var seg = KTLAB.seg(kinds, function (i) { v.k = i; show(); }, true);
    function show() {
      var list = [], end = v.k === 1 ? v.b - 1 : v.b, i;
      if (v.k === 2) for (i = v.a; i >= end; i -= v.s) list.push(i); else for (i = v.a; i <= end; i += v.s) list.push(i);
      var src = 'for (i in ' + v.a + (v.k === 2 ? ' downTo ' : kinds[v.k]) + v.b + (v.s > 1 ? ' step ' + v.s : '') + ') print("$i ")';
      pre.innerHTML = '<span class="ln">' + highlightCode(src, 'kotlin') + '</span>'; out.textContent = list.join(' ') || '(nothing is printed)'; ruler.innerHTML = '';
      for (i = 0; i <= 15; i++) { var on = list.indexOf(i); ruler.appendChild(el('span', { text: String(i), style: 'min-width:34px;text-align:center;border-radius:8px;padding:6px 4px;font-weight:700;background:' + (on >= 0 ? '#146b66;color:#fff3e0' : '#f6ead2;color:#5a4a3a') + (i === v.b ? ';box-shadow:inset 0 -4px 0 #d9622b' : '') })); }
      note.innerHTML = '<p>' + (!list.length ? (v.k === 2 ? '<code>downTo</code> only counts down, and ' + v.a + ' is already below ' + v.b + '.' : 'The start is past the end, so the range is empty. No error, no rounds.') : list.length + (list.length === 1 ? ' round. ' : ' rounds. ') + (list.indexOf(v.b) >= 0 ? 'The end, ' + v.b + ', is included.' : v.k === 1 ? '<code>..&lt;</code> stops before ' + v.b + '.' : 'The steps jump over the end, ' + v.b + ', so the last value is ' + list[list.length - 1] + '.')) + '</p>';
      var s = list.join(' '); if (s === '0 5 10') goals.done(0); if (s === '9 6 3 0') goals.done(1); if (!s) goals.done(2); if (v.k === 1 && s) goals.done(3);
    }
    seg.set(0);
    box.appendChild(el('div', { class: 'kl-two' }, [el('div', { style: 'display:grid;gap:12px' }, [pre, seg, slider('a', 'Start', 0, 15), slider('b', 'End (orange line)', 0, 15), slider('s', 'Step', 1, 5)]), el('div', { style: 'display:grid;gap:12px' }, [out, note, goals])]));
    box.appendChild(ruler); show();
  });

  KTLAB.custom('argument-matcher', function (box) {
    var P = [['name', 'String', null], ['seats', 'Int', '2'], ['window', 'Boolean', 'false'], ['pets', 'Boolean', 'false']];
    var CALLS = [
      ['book("Ada")', { name: '"Ada"' }, 'One argument. The other three parameters use their defaults.'],
      ['book("Ada", 4, true)', { name: '"Ada"', seats: '4', window: 'true' }, 'Without names, arguments fill the parameters from left to right.'],
      ['book("Ada", pets = true)', { name: '"Ada"', pets: 'true' }, 'A name jumps straight to its parameter. <code>seats</code> and <code>window</code> are skipped.'],
      ['book(pets = true, name = "Ada")', { name: '"Ada"', pets: 'true' }, 'With names, the order is free.'],
      ['book("Ada", true)', null, "Main.kt:2:17: error: Argument type mismatch: actual type is 'Boolean', but 'Int' was expected.", 'The second place belongs to <code>seats</code>. To set <code>window</code>, name it.'],
      ['book(seats = 4)', null, "Main.kt:2:5: error: No value passed for parameter 'name'.", '<code>name</code> has no default, so every call must bring it.']
    ];
    var pre = el('pre', { class: 'kl-code' }), list = el('div', { class: 'kl-vars' }), out = el('pre', { class: 'kl-out bad' }), note = el('div', { class: 'kl-card' }), row = el('div', { style: 'display:grid;gap:8px' });
    pre.innerHTML = highlightCode('fun book(\n    name: String,\n    seats: Int = 2,\n    window: Boolean = false,\n    pets: Boolean = false\n)', 'kotlin').split('\n').map(function (l) { return '<span class="ln">' + l + '</span>'; }).join('');
    CALLS.forEach(function (c, i) { row.appendChild(el('button', { type: 'button', class: 'kl-pick mono', text: c[0], onclick: function () { show(i); } })); });
    function show(i) {
      var c = CALLS[i]; [].forEach.call(row.children, function (b, j) { b.setAttribute('aria-pressed', String(i === j)); }); list.innerHTML = ''; out.hidden = !!c[1]; list.hidden = !c[1];
      if (c[1]) P.forEach(function (p) { var given = c[1][p[0]]; list.appendChild(el('div', { class: 'kl-var', style: '--c:' + (given ? '#146b66' : '#b9a57c'), html: '<b>' + p[0] + '</b> = <code>' + esc(given || p[2]) + '</code> <small>' + (given ? 'from the call' : 'default') + '</small>' })); });
      else out.textContent = c[2];
      note.innerHTML = '<p>' + (c[1] ? c[2] : c[3]) + '</p>';
    }
    box.appendChild(el('div', { class: 'kl-two' }, [el('div', { style: 'display:grid;gap:12px' }, [pre, row]), el('div', { style: 'display:grid;gap:12px' }, [list, out, note])])); show(0);
  });

  KTINFO.sheet('function-forms-sheet', {
    title: 'Function forms on one page', c: 'lake', sub: 'All of them are ordinary functions. Each word in front changes how you call it, or how it runs.',
    blocks: [
      { cards: [
        { op: 'fun f(x) = …', c: 'teal', title: 'Single expression', text: 'No braces, no `return`. The type can be inferred.', code: 'fun half(n: Int) = n / 2' },
        { op: 'x: Int = 2', c: 'moss', title: 'Default value', text: 'Callers may leave it out.', code: 'fun tea(cups: Int = 1) = cups' },
        { op: 'vararg', c: 'mustard', title: 'Any number of values', text: 'An array inside the function. Spread one with `*`.', code: 'fun sum(vararg n: Int) = n.sum()' },
        { op: 'fun in fun', c: 'persimmon', title: 'Local function', text: 'A helper only this function can see. It can use the names around it.', code: 'fun outer() {\n    fun step() { }\n    step()\n}' },
        { op: 'infix', c: 'rose', title: 'Called like a word', text: 'One value on each side.', code: 'infix fun Int.of(n: Int) =\n    this * n\n3 of 4' },
        { op: 'tailrec', c: 'plum', title: 'Recursion as a loop', text: 'Only when the call to itself is the last step.', code: 'tailrec fun down(n: Int): Int =\n    if (n == 0) 0 else down(n - 1)' }
      ] },
      { cols: [
        { bars: [['Ordinary recursion', 100, '100 calls', 'red'], ['tailrec', 1, '1 call', 'teal']], title: 'Stack frames for a depth of 100', unit: '' },
        { table: [['More than 1 value of the same kind', '`vararg`'], ['A step used only here, more than once', 'local function'], ['Reads like a sentence', '`infix`'], ['Calls itself very many times', '`tailrec`']], head: ['Your situation', 'Reach for'], title: 'When to use what' }
      ] },
      { note: 'Defaults and named arguments you will use daily. The others are for the moment they fit.' }
    ]
  });

  KT3D.lab('twins-3d', {
    set: 'garden', view: { dist: 11, y: 1.3, z: 0.3, pitch: 0.24 },
    actors: {
      a: ['ann', { x: -2.4, z: 0.5, ry: 0.25, vis: 0, info: ['An object', 'It has a place in memory and some content.'] }],
      b: ['ann', { x: 0.2, z: 0.5, ry: -0.1, vis: 0, info: ['Another object', 'Same content, different place.'] }],
      c: ['ben', { x: 0.2, z: 0.5, ry: -0.1, vis: 0 }],
      sign1: ['board', { x: 3.7, z: -0.4, ry: -0.35, s: 0.9, info: ['The question', '<code>==</code> looks at the content. <code>===</code> looks at the place.'] }],
      mirror: ['mirror', { x: 1.4, z: 0.1, ry: -0.7, vis: 0, info: ['A second name', 'A mirror shows the same person again. So does a second name for one object.'] }],
      star: ['t_star', { x: -1.1, y: 3, z: 0.5, tint: 'gold', vis: 0 }]
    },
    scenes: [
      { tab: 'Twins', code: kt`
data class Guest(val name: String)

val a = Guest("Ann")
val b = Guest("Ann")
println(a == b)
println(a === b)`, start: ['Two guests, one look', 'Two objects with exactly the same content.'], steps: [
        { t: 'Two objects', p: 'Each call of <code>Guest(...)</code> creates a new object. They stand in two different places in memory.', line: [3, 4], do: { a: { vis: 1, tag: 'a', tone: 'teal' }, b: { vis: 1, tag: 'b', tone: 'plum' } } },
        { t: '== compares the content', p: 'Same hair, same clothes, same name: equal. Here <code>equals</code> was written by the data class.', line: [5], out: 'true', do: { star: { vis: 1, idle: 'spin', tag: '== true', tone: 'green' } } },
        { t: '=== compares the place', p: 'Two people, however alike, are not one person.', line: [6], out: 'false', do: { star: { tint: 'red', tag: '=== false', tone: 'red', idle: 'shake' } } }
      ] },
      { tab: 'A mirror', code: kt`
val a = Guest("Ann")
val c = a
println(a === c)`, start: ['One guest, two names', 'What does a second name do?'], steps: [
        { t: 'One object', p: 'Only one guest was created.', line: [1], do: { a: { vis: 1, tag: 'a', tone: 'teal' } } },
        { t: 'A second name', p: '<code>val c = a</code> copies nothing. <code>c</code> is a mirror: another way to see the same guest.', line: [2], do: { mirror: { vis: 1, tag: 'c', tone: 'plum' }, a: { ry: 1.1 } } },
        { t: 'Same place', p: 'Now both questions give <code>true</code>: the same object always has the same content.', line: [3], out: 'true', do: { star: { vis: 1, idle: 'spin', tag: '=== true', tone: 'green' } } }
      ] },
      { tab: 'A plain class', code: kt`
class Guest(val name: String)

val a = Guest("Ann")
val b = Guest("Ann")
println(a == b)`, start: ['The same twins, without data', 'One word is missing in line 1.'], steps: [
        { t: 'Two objects again', p: 'They look alike to you. But nobody told Kotlin what to compare.', line: [1, 3, 4], do: { a: { vis: 1, tag: 'a', tone: 'teal' }, b: { vis: 1, tag: 'b', tone: 'plum' } } },
        { t: 'Not equal', p: 'A plain class falls back to comparing places, so <code>==</code> behaves like <code>===</code>.', line: [5], out: 'false', do: { star: { vis: 1, tint: 'red', idle: 'shake', tag: '== false', tone: 'red' } }, pop: ['amber', 'No equals, no equality', 'Write <code>data class</code>, or override <code>equals</code> and <code>hashCode</code>.', 0, 'With data class'] }
      ] }
    ]
  });

  KT3D.lab('falling-parcel-3d', {
    set: 'post', view: { dist: 13, y: 2.1, z: 0, pitch: 0.2 },
    actors: {
      p1: ['plinth', { x: -3.4, z: 0.3, s: 1.0, sy: 3.1, tag: 'parse()', tone: 'plum', info: ['The deepest call', 'main called order, order called parse. Each waits for the next.'] }],
      p2: ['plinth', { x: -0.6, z: 0.3, s: 1.0, sy: 2.0, tag: 'order()', tone: 'teal' }],
      p3: ['plinth', { x: 2.2, z: 0.3, s: 1.0, sy: 1.0, tag: 'main()', tone: 'lake', info: ['The first function', 'If the exception falls past main, the program ends.'] }],
      box: ['t_parcel', { x: -3.4, y: 3.3, z: 0.3, s: 0.8, tint: 'red', vis: 0, info: ['An exception', 'It carries a message and a list of the calls it came from.'] }],
      net: ['basket', { x: -0.6, y: 2.05, z: 0.3, s: 1.15, vis: 0, info: ['catch', 'It takes only the exceptions of its type.'] }],
      good: ['t_parcel', { x: -0.6, y: 2.1, z: 0.3, s: 0.8, tint: 'teal', vis: 0 }],
      broom: ['bucket', { x: -0.6, y: 0, z: 1.7, s: 0.9, vis: 0, tag: 'finally', tone: 'mustard' }],
      bot: ['bot', { x: 4.6, z: 0.6, s: 0.9, ry: -0.5 }]
    },
    scenes: [
      { tab: 'Nobody catches', code: kt`
fun parse(s: String) = s.toInt()
fun order(s: String) = parse(s) * 2

fun main() {
    println(order("two"))
    println("done")
}`, start: ['Three calls deep', '<code>main</code> called <code>order</code>, which called <code>parse</code>.'], steps: [
        { t: 'Something goes wrong', p: '<code>"two"</code> is not a number. <code>toInt()</code> throws, and <code>parse</code> ends right here.', line: [1], do: { box: { vis: 1, y: 3.15, tag: 'NumberFormatException', tone: 'red', idle: 'shake' } } },
        { t: 'It falls to the caller', p: '<code>order</code> has no <code>catch</code>. The multiplication never happens, and the exception falls on.', line: [2], do: { box: { x: -0.6, y: 2.05, hop: 1, idle: '' } } },
        { t: 'And to the next', p: '<code>main</code> does not catch it either.', line: [5], do: { box: { x: 2.2, y: 1.05, hop: 1 }, bot: { arm: [2.2, 2.2], eye: 'red' } } },
        { t: 'The program ends', p: 'It falls past <code>main</code>. "done" is never printed.', line: [6], do: { box: { x: 3.6, y: 0, z: 2.2, hop: 1.4, rz: 0.4 }, bot: { arm: [2.6, 2.6] } }, pop: ['red', 'Exception in thread "main"', "NumberFormatException: Invalid number format: 'two'", 1, 'Catch it'] }
      ] },
      { tab: 'With a catch', code: kt`
fun parse(s: String) = s.toInt()
fun order(s: String): Int = try {
    parse(s) * 2
} catch (e: NumberFormatException) {
    1
} finally {
    println("table is free")
}

fun main() {
    println(order("two"))
    println("done")
}`, set: { net: { vis: 1, tag: 'catch', tone: 'green' }, broom: { vis: 1 } }, start: ['A net under parse', 'Now <code>order</code> is ready for this kind of problem.'], steps: [
        { t: 'The same mistake', p: '<code>toInt()</code> throws, exactly as before.', line: [1], do: { box: { vis: 1, y: 3.15, tag: 'NumberFormatException', tone: 'red', idle: 'shake' } } },
        { t: 'Caught', p: 'The type matches, so the <code>catch</code> takes it. The exception stops falling here.', line: [4], do: { box: { x: -0.6, y: 2.25, s: 0.55, hop: 1, idle: '', tag: '' }, net: { idle: 'nod' } } },
        { t: 'finally always runs', p: 'Before the function returns, the cleaning up is done. It would also run without an exception.', line: [6, 7], out: 'table is free', do: { broom: { idle: 'shake' }, net: { idle: '' } } },
        { t: 'A value takes its place', p: 'The last line of the <code>catch</code> is the value of the <code>try</code>. <code>main</code> gets a 1 and carries on.', line: [5, 11, 12], out: '1\ndone', do: { box: { vis: 0 }, broom: { idle: '' }, good: { vis: 1, x: 2.2, y: 1.05, hop: 1.4, tag: '1', tone: 'teal' }, bot: { arm: [2.4, 2.4], eye: 'green' } } }
      ] },
      { tab: 'The wrong net', code: kt`
fun order(s: String): Int = try {
    parse(s) * 2
} catch (e: IllegalStateException) {
    1
}`, set: { net: { vis: 1, tag: 'IllegalState only', tone: 'mustard', x: 0.75, s: 0.8 } }, start: ['A net for something else', 'This <code>catch</code> waits for another type.'], steps: [
        { t: 'A NumberFormatException', p: 'It is a kind of <code>IllegalArgumentException</code>, not an <code>IllegalStateException</code>.', line: [2], do: { box: { vis: 1, y: 3.15, tag: 'NumberFormatException', tone: 'red' } } },
        { t: 'Straight past it', p: 'The types do not match, so this <code>catch</code> does nothing and the exception falls on.', line: [3], do: { box: { x: 2.2, y: 1.05, hop: 2.2 }, bot: { arm: [2.2, 2.2], eye: 'red' } }, pop: ['amber', 'Catch what you expect', 'Catching <code>Exception</code> would work, but it also hides mistakes you never thought of.'] }
      ] }
    ]
  });

  KTINFO.sheet('who-can-see', {
    title: 'Who can see what?', c: 'moss', sub: 'Four words decide how far a name can be seen. Without a word, it is `public`.',
    blocks: [
      { table: [['`private` in a class', '✓', '–', '–', '–'], ['`private` at the top of a file', '✓', '✓', '–', '–'], ['`protected`', '✓', 'subclasses only', 'subclasses only', 'subclasses only'], ['`internal`', '✓', '✓', '✓', '–'], ['`public`', '✓', '✓', '✓', '✓']], head: ['Declared as', 'Same class', 'Same file', 'Same module', 'Everywhere'], title: 'The reach of each word' },
      { flow: [['Class', 'The code between its braces.'], ['File', 'One `.kt` file. It may hold many classes and functions.'], ['Module', 'Files compiled together: one Gradle project.'], ['World', 'Everyone who uses your library.']], title: 'From small to large' },
      { pair: [
        { title: 'Readable, not writable', c: 'teal', text: 'Give the setter its own word.', rows: [['var count = 0\n    private set', 'everyone reads, the class writes']] },
        { title: 'If you come from Java', c: 'persimmon', text: 'Two things are different.', rows: [['class Order', 'public, not package private', true], ['internal class Order', 'the module, not the package']] }
      ] },
      { note: 'Start with `private`. Opening something later breaks nobody, closing it later might.' }
    ]
  });
})();
