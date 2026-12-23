/* Chapter 1: Getting Started */
(function () {
  'use strict';
  KTINFO.sheet('kt-targets', {
    title: 'One language, five targets', c: 'plum', pic: 'five-targets',
    sub: 'You write Kotlin once. The compiler makes a different kind of program for each place it has to run.',
    blocks: [
      { cards: [
        { op: 'JVM', c: 'persimmon', title: 'Servers and tools', text: 'Bytecode for the Java Virtual Machine. Works side by side with Java.', res: 'Makes: `MainKt.class`' },
        { op: 'Android', c: 'moss', title: 'Phone apps', text: 'Google recommends Kotlin first for Android, and Jetpack Compose is written in it.', res: 'Makes: an `.apk` or `.aab`' },
        { op: 'JS', c: 'mustard', title: 'Web pages', text: 'JavaScript that any browser can run, with access to the page.', res: 'Makes: `app.js`' },
        { op: 'Wasm', c: 'plum', title: 'Fast code in the browser', text: 'WebAssembly. This course runs your programs this way.', res: 'Makes: `app.wasm`' },
        { op: 'Native', c: 'lake', title: 'One machine, no extras', text: 'Machine code for iOS, macOS, Linux or Windows. No virtual machine needed.', res: 'Makes: a program file' },
        { op: 'Multiplatform', c: 'teal', title: 'Several at once', text: 'Shared code in the middle, a thin part for each platform around it.', res: 'Chapter 14 builds one' }
      ] },
      { cols: [
        { table: [['`println`, `listOf`, classes', '✓ everywhere'], ['Coroutines and Flow', '✓ everywhere'], ['Java classes such as `java.io.File`', 'JVM and Android only'], ['The web page (`document`)', 'JS and Wasm only']], head: ['What you use', 'Where it works'], title: 'What is shared, what is not', c: 'teal' },
        { strip: [['2011', 'JetBrains shows Kotlin'], ['2016', 'Version 1.0'], ['2019', 'First choice for Android'], ['2024', 'Kotlin 2.0 with the K2 compiler']], title: 'A short history', c: 'lake' }
      ] },
      { note: 'Learn the language once. Only the libraries around it change from target to target.' }
    ]
  });

  /* 1.2: change it, break it */
  KTLAB.slots('first-lab', {
    code: 'fun main() {\n    {{first}}("Tea: ")\n    {{second}}({{value}})\n    println({{end}})\n}',
    slots: { first: ['println', 'print', 'printn'], second: ['println', 'print'], value: ['2 + 3', '"2 + 3"', '2 + "3"'], end: ['', '"bye"'] },
    check: function (v) {
      if (v.first === 'printn') return { bad: true, out: "Main.kt:2:5: error: Unresolved reference 'printn'.", note: 'Nothing was printed. One unknown name stops the whole build.' };
      if (v.value === '2 + "3"') return { bad: true, out: "Main.kt:3:" + (v.second.length + 8) + ": error: None of the following candidates is applicable:\n\nfun plus(other: Int): Int:\n  Argument type mismatch: actual type is 'String', but 'Int' was expected.\n…", note: 'A number cannot start an addition with text. <code>"2" + 3</code> would work and give <code>23</code>.' };
      var val = v.value === '2 + 3' ? '5' : '2 + 3';
      return { out: 'Tea: ' + (v.first === 'println' ? '\n' : '') + val + (v.second === 'println' ? '\n' : '') + (v.end ? 'bye' : ''), note: v.value === '"2 + 3"' ? 'In quotes it is text. Kotlin prints it and does not calculate.' : 'Without quotes, Kotlin calculates first and prints the answer.' };
    },
    goals: [['Print <code>Tea: 5</code> on one line', function (v, r) { return /^Tea: 5/.test(r.out); }], ['Print the calculation instead of its answer', function (v, r) { return /2 \+ 3/.test(r.out) && !r.bad; }], ['Break it, and read the error', function (v, r) { return r.bad; }]]
  });

  /* 1.3: two jars */
  KT3D.lab('two-jars-3d', {
    set: 'study', view: { dist: 10.5, y: 1.2, z: 0.4, pitch: 0.32 },
    actors: {
      table: ['bench', { z: 0.4, info: ['The memory of your program', 'Every name you declare is a labelled place where a value is kept.'] }],
      jarA: ['glass', { x: -1.25, y: 0.9, z: 0.4, info: ['A sealed jar: <code>val</code>', 'Once filled, the lid is glued on. The label always belongs to this value.'] }],
      lidA: ['jar_lid', { x: -1.25, y: 2.9, z: 0.4, vis: 0 }],
      cubeA: ['t_ball', { x: -1.25, y: 2.6, z: 0.4, s: 1, tint: 'teal', vis: 0 }],
      jarB: ['glass', { x: 1.25, y: 0.9, z: 0.4, info: ['An open jar: <code>var</code>', 'The label stays, and the value inside can be swapped for another of the same type.'] }],
      ball1: ['t_ball', { x: 1.25, y: 2.6, z: 0.4, tint: 'mustard', vis: 0 }],
      ball2: ['t_ball', { x: 3.2, y: 0.9, z: 0.4, tint: 'persimmon', vis: 0 }],
      cube: ['t_cube', { x: 3.2, y: 0.9, z: 0.4, tint: 'plum', vis: 0 }],
      bot: ['bot', { x: 0, z: -1.35, s: 0.95, look: 0, info: ['The compiler', 'It checks every assignment before the program is allowed to run.'] }]
    },
    scenes: [
      { tab: 'val: sealed', code: kt`
val tables = 12
println(tables)
tables = 13`, start: ['An empty jar', 'Press Next to declare a <code>val</code>.'], steps: [
        { t: 'A value gets a name', p: '<code>val tables = 12</code> puts 12 into a jar labelled <code>tables</code>.', line: [1], do: { cubeA: { vis: 1, y: 1.02 }, jarA: { tag: 'tables', tone: 'teal' }, bot: { arm: [1.2, 0] } } },
        { t: 'And the lid goes on', p: '<code>val</code> closes the jar. From here on, <code>tables</code> means 12, everywhere.', line: [1], do: { lidA: { vis: 1, y: 1.99 }, cubeA: { tag: '12', tagY: 0.1 }, bot: { arm: [0.6, 0] } } },
        { t: 'Reading is always fine', p: 'You can look inside as often as you like.', line: [2], out: '12', do: { cubeA: { idle: 'glow' }, bot: { arm: [0, 0], look: -0.5 } } },
        { t: 'A second value is refused', p: 'The jar is sealed. The compiler reports it, so the program never starts with this mistake in it.', line: [3], do: { ball2: { vis: 1, x: -2.9, y: 1.5, idle: 'shake', tag: '13', tone: 'red' }, cubeA: { idle: '' }, bot: { arm: [2.4, 2.4], look: -0.5, eye: 'red' } }, pop: ['red', "'val' cannot be reassigned", 'Use a new name for the new value, or declare <code>tables</code> with <code>var</code>.', 1, 'Show var'] }
      ] },
      { tab: 'var: open', code: kt`
var cups = 3
cups = 4
cups = "four"`, start: ['An open jar', 'The same start, but with <code>var</code>.'], steps: [
        { t: 'A name that can change', p: '<code>var cups = 3</code> labels an open jar. The compiler also notes its type: <code>Int</code>.', line: [1], do: { ball1: { vis: 1, y: 1.02, tag: '3', tagY: 0.1, tone: 'mustard' }, jarB: { tag: 'cups: Int', tone: 'plum' }, bot: { arm: [0, 1.2] } } },
        { t: 'Swap the value', p: '<code>cups = 4</code> takes the old value out and puts the new one in. The label stays.', line: [2], do: { ball1: { y: 3.4, x: 2.2, vis: 0, tag: '' }, ball2: { vis: 1, x: 1.25, y: 1.02, hop: 1.8, tag: '4', tagY: 0.1, tone: 'persimmon' }, bot: { arm: [0, 1.8], look: 0.5 } } },
        { t: 'The type never changes', p: '<code>"four"</code> is text, and this jar was made for an <code>Int</code>. A <code>var</code> can change its value, not its type.', line: [3], do: { cube: { vis: 1, x: 3.0, y: 1.6, idle: 'shake', tag: '"four"', tone: 'red' }, bot: { arm: [2.4, 2.4], eye: 'red' } }, pop: ['red', 'Assignment type mismatch', "actual type is 'String', but 'Int' was expected."] }
      ] },
      { tab: 'val with a list', code: kt`
val orders = mutableListOf("tea")
orders.add("latte")
println(orders)
orders = mutableListOf()`, set: { jarA: { vis: 0 }, jarB: { x: 0, s: 1.25, tag: '' } }, start: ['A sealed name, a changeable thing', 'What if the thing inside can change by itself?'], steps: [
        { t: 'The name points at a list', p: 'The value of <code>orders</code> is a list, and a mutable list can grow.', line: [1], do: { ball1: { vis: 1, x: -0.18, y: 1.02, s: 0.62, tag: 'tea', tagY: 0.2, tone: 'mustard' }, jarB: { tag: 'orders' } } },
        { t: 'Adding is allowed', p: 'The name still means the same list. Only the content of the list changed.', line: [2, 3], out: '[tea, latte]', do: { ball2: { vis: 1, x: 0.2, y: 1.4, s: 0.62, hop: 1.4, tag: 'latte', tone: 'persimmon' } } },
        { t: 'Another list is not', p: 'This would point the name at a different list, and that is what <code>val</code> forbids.', line: [4], do: { cube: { vis: 1, x: 2.4, y: 1.5, idle: 'shake', tag: 'new list', tone: 'red' }, bot: { arm: [2.4, 2.4], eye: 'red' } }, pop: ['red', "'val' cannot be reassigned", 'The name is fixed, the list is not. Chapter 7 shows lists that cannot change either.'] }
      ] }
    ]
  });

  /* 1.4: the overflow dial */
  KTLAB.custom('overflow-dial', function (box) {
    var types = { Byte: [8, 127, 1], Short: [16, 32767, 100], Int: [32, 2147483647, 50000000], Long: [64, 9007199254740991, 1e14] }, type = 'Byte', n = 120;
    var big = el('div', { class: 'kl-big' }), bits = el('div', { class: 'kl-row', 'aria-hidden': 'true' }), note = el('div', { class: 'kl-card' }), pre = el('pre', { class: 'kl-out' });
    var seg = KTLAB.seg(['Byte', 'Short', 'Int'], function (i, o) { type = o; n = types[o][1] - types[o][2] * 7; show(false); }, true);
    var goals = KTLAB.goals(['Go one step past the largest <code>Byte</code>', 'Make an <code>Int</code> overflow', 'Go below the smallest value']);
    function wrap(v) { var b = Math.pow(2, types[type][0]), h = b / 2; return ((v + h) % b + b) % b - h; }
    function add(d) { var raw = n + d, w = wrap(raw); show(w !== raw, raw, w, d); n = w; draw(); }
    function draw() {
      big.textContent = n.toLocaleString('en').replace(/,/g, '_'); bits.innerHTML = '';
      var count = types[type][0], u = n < 0 ? n + Math.pow(2, count) : n, s = Math.floor(u).toString(2).padStart(count, '0');
      for (var i = 0; i < count; i += 8) bits.appendChild(el('code', { text: s.slice(i, i + 8) }));
    }
    function show(over, raw, w, d) {
      note.innerHTML = over ? '<h4>Wrapped around</h4><p>The real answer, ' + raw.toLocaleString('en') + ', needs more than ' + types[type][0] + ' bits. The bits that did not fit are gone, and what remains reads as ' + w.toLocaleString('en') + '. No error, no warning.</p>' : '<h4>' + type + ' has ' + types[type][0] + ' bits</h4><p>The first bit is the sign: 1 means negative. The largest value is ' + types[type][1].toLocaleString('en') + '.</p>';
      pre.textContent = type + '.MAX_VALUE = ' + types[type][1] + '\n' + type + '.MIN_VALUE = ' + (-types[type][1] - 1); pre.classList.toggle('bad', !!over);
      if (over && d > 0 && type === 'Byte') goals.done(0); if (over && type === 'Int') goals.done(1); if (over && d < 0) goals.done(2); draw();
    }
    seg.set(0);
    box.appendChild(seg);
    box.appendChild(el('div', { class: 'kl-two' }, [el('div', { style: 'display:grid;gap:12px' }, [el('div', { class: 'kl-card' }, [big, bits]), el('div', { class: 'kl-row' }, [KTLAB.btn('− step', function () { add(-types[type][2]); }), KTLAB.btn('−1', function () { add(-1); }), KTLAB.btn('+1', function () { add(1); }, 'run'), KTLAB.btn('+ step', function () { add(types[type][2]); }, 'run'), KTLAB.btn('To the smallest', function () { n = -types[type][1] - 1; show(false); })]), note]), el('div', { style: 'display:grid;gap:12px' }, [goals, pre])]));
    show(false);
  });

  KTINFO.sheet('string-toolbox', {
    title: 'The string toolbox', c: 'teal', sub: 'Text goes in, new text comes out. The original never changes.',
    blocks: [
      { code: 'val name = "Lin"\nprintln("Hi $name")\nprintln("Seat ${row + 1}")\nprintln("\\"Hi\\"\\n")\nprintln("""C:\\temp""")\nprintln($$"""$5 is $$price""")', title: 'Six ways to write text', marks: [[1, 'Double quotes make a `String`. Single quotes make one `Char`.'], [2, '`$name` puts in the value of a name.'], [3, '`${ }` takes any expression, even a function call.'], [4, 'A backslash escapes: `\\"` is a quote, `\\n` a new line.'], [5, 'Triple quotes are raw. Backslashes are just backslashes.'], [6, 'With `$$` in front, a single `$` is only a dollar sign.']] },
      { title: 'Start with `" Oat Milk "` and call…', cards: [
        { op: 'trim()', res: '`"Oat Milk"`', text: 'Spaces at the ends are gone.' }, { op: 'uppercase()', res: '`" OAT MILK "`', text: 'All capitals. `lowercase()` does the opposite.' }, { op: 'split(" ")', res: '`["", "Oat", "Milk", ""]`', text: 'A list of parts. Trim first to avoid the empty ones.' },
        { op: 'replace("Oat", "Soy")', res: '`" Soy Milk "`', text: 'Every match is replaced.' }, { op: 'take(4)', res: '`" Oat"`', text: 'The first characters. `drop(4)` gives the rest.' }, { op: '"Milk" in s', res: '`true`', text: 'Is this text somewhere inside?' }
      ] },
      { cols: [
        { path: [['Joining two or three values?', 'A template', '"$a and $b"', 'teal'], ['Many lines, or many quotes?', 'A raw string', 'with trimIndent()', 'plum'], ['Joining a list?', '`joinToString()`', 'separator, prefix, limit', 'persimmon'], ['Building in a loop?', '`buildString { }`', 'append, append, append', 'lake']], title: 'Which one should I use?' },
        { strip: [['You call `s.trim()`', 'It returns new text.'], ['Nobody keeps it', '`s` still has its spaces.'], ['The fix', '`val clean = s.trim()`']], title: 'The classic mistake', bad: true }
      ] },
      { note: 'Strings are values, like numbers: calling a function on one never changes it.' }
    ]
  });

  KTLAB.clinic('error-clinic', [
    { code: 'fun main() {\n    val guests = 4\n    guests = guests + 1\n    println(guests)\n}', line: 3, error: "Main.kt:3:5: error: 'val' cannot be reassigned.", options: [['Write var guests on line 2'], ['Remove line 4', 'Line 4 only prints. The complaint is about line 3.'], ['Write guests == guests + 1', 'That compares two values. It does not store anything.']], answer: 0, fixed: 'fun main() {\n    var guests = 4\n    guests = guests + 1\n    println(guests)\n}', why: 'The value has to change, so <code>var</code> is right here.' },
    { code: 'fun main() {\n    val price = "4"\n    val total = price * 2\n    println(total)\n}', line: 3, error: "Main.kt:3:23: error: Unresolved reference 'times' for operator '*' on receiver of type 'String'.", options: [['Swap them: 2 * price', 'Now a number is multiplied by text. That does not exist either.'], ['Write price.toInt() * 2'], ['Write val total: Int', 'The type of total was never the problem. Text cannot be multiplied.']], answer: 1, fixed: 'fun main() {\n    val price = "4"\n    val total = price.toInt() * 2\n    println(total)\n}', why: '<code>times</code> is the function behind <code>*</code>, and text does not have it. Convert first.' },
    { code: 'fun greet(name: String) {\n    println("Hi $name")\n}\n\nfun main() {\n    greet()\n}', line: 6, error: "Main.kt:6:5: error: No value passed for parameter 'name'.", options: [['Remove (name: String) from greet', 'Then $name on line 2 would be unknown.'], ['Write greet("Ada")'], ['Write greet(String)', 'That names a type. The function wants a value of that type.']], answer: 1, fixed: 'fun greet(name: String) {\n    println("Hi $name")\n}\n\nfun main() {\n    greet("Ada")\n}', why: 'The function asks for one value, so the call has to bring one.' },
    { code: 'fun main() {\n    println("Open"\n    println("Closed")\n}', line: 2, error: "Main.kt:3:22: error: Syntax error: Expecting ')'.", options: [['Close the bracket on line 2: println("Open")'], ['Remove line 3', 'The bracket on line 2 would still be open.'], ['Add a bracket at the end of line 3', 'The arrow is there, but line 3 has both of its brackets. The open one is a line earlier.']], answer: 0, fixed: 'fun main() {\n    println("Open")\n    println("Closed")\n}', why: 'The compiler notices a missing bracket only when it needs it, so look at the line <b>before</b> the arrow too.' }
  ]);

  /* 1.7: the compiler workshop */
  KT3D.lab('compiler-workshop-3d', {
    set: 'workshop', view: { dist: 15, y: 1.3, z: 0.2 },
    actors: {
      belt1: ['belt', { x: -4.4, z: 0.4 }], belt2: ['belt', { x: -0.85, z: 0.4 }], belt3: ['belt', { x: 2.7, z: 0.4 }],
      m1: ['machine', { x: -2.6, z: 0.4, s: 0.82, tag: 'read', tone: 'persimmon', info: ['Stage 1: read', 'Splits the text into words and brackets, and builds a tree from them. Syntax errors come from here.'] }],
      m2: ['machine', { x: 0.95, z: 0.4, s: 0.82, tag: 'understand', tone: 'teal', info: ['Stage 2: understand', 'Finds what every name refers to, infers types and checks them. This is the part called K2.'] }],
      m3: ['printer', { x: 4.6, z: 0.4, s: 1.05, tag: 'write', tone: 'lake', info: ['Stages 3 and 4: lower and write', 'Kotlin forms are rewritten into simpler ones, then written out for the target.'] }],
      src: ['paper', { x: -5.4, y: 0.68, z: 0.4, tag: 'Main.kt', tone: 'plum', info: ['Your source file', 'Plain text. Nothing in it can run yet.'] }],
      tree: ['tree', { x: -0.85, y: 0.68, z: 0.4, s: 0.55, vis: 0, info: ['The syntax tree', 'The same program, but as a structure instead of a row of characters.'] }],
      box: ['t_parcel', { x: 2.7, y: 0.68, z: 0.4, s: 0.8, vis: 0, tint: 'teal' }], rib: ['ribbon', { x: 2.7, y: 0.68, z: 0.4, s: 0.8, vis: 0 }],
      o1: ['t_cube', { x: 4.6, y: 1, z: 0.4, vis: 0, tint: 'persimmon' }], o2: ['t_cube', { x: 4.6, y: 1, z: 0.4, vis: 0, tint: 'mustard' }], o3: ['t_cube', { x: 4.6, y: 1, z: 0.4, vis: 0, tint: 'plum' }], o4: ['t_cube', { x: 4.6, y: 1, z: 0.4, vis: 0, tint: 'lake' }],
      bot: ['bot', { x: -5.3, z: -1.2, s: 0.85, ry: 0.4 }]
    },
    scenes: [
      { tab: 'A good file', code: kt`
fun main() {
    val cups = 3
    println("$cups cups")
}`, start: ['The workshop is open', 'Your file goes in on the left. Follow it.'], steps: [
        { t: 'Read', p: 'The first machine splits the text into words, names and brackets. <code>val</code>, <code>cups</code>, <code>=</code>, <code>3</code>.', line: [1, 2, 3, 4], do: { src: { x: -2.6, vis: 0 }, m1: { idle: 'shake' }, bot: { arm: [1.2, 1.2] } } },
        { t: 'A tree comes out', p: 'The program is now a structure: a function, with two statements in it, each with its own parts.', do: { m1: { idle: '' }, tree: { vis: 1, x: -0.85, tag: 'syntax tree', tone: 'moss' }, bot: { x: -1.6, arm: [0, 0] } } },
        { t: 'Understand', p: 'K2 looks up every name and works out every type: <code>cups</code> is an <code>Int</code>, <code>println</code> accepts text. Everything fits.', line: [2, 3], do: { tree: { x: 0.95, vis: 0 }, m2: { idle: 'shake' } } },
        { t: 'A checked program', p: 'From here on nothing can be misspelled or have the wrong type. That is what "it compiles" means.', do: { m2: { idle: '' }, box: { vis: 1, tag: 'checked', tone: 'teal' }, rib: { vis: 1 }, bot: { x: 2, arm: [2.2, 2.2] } } },
        { t: 'Write it for a target', p: 'The last machine writes the program in the form the target needs. The first three stages never changed.', do: { box: { x: 4.4, vis: 0 }, rib: { x: 4.4, vis: 0 }, m3: { idle: 'shake' }, bot: { x: 3, arm: [0, 0] } } },
        { t: 'One source, several programs', p: 'JVM bytecode, JavaScript, WebAssembly and machine code, all from the same file.', do: { m3: { idle: '' }, o1: { vis: 1, x: 1.4, y: 0, z: 2.5, hop: 1.4, tag: 'JVM', tone: 'persimmon' }, o2: { vis: 1, x: 2.7, y: 0, z: 2.7, hop: 1.4, tag: 'JS', tone: 'mustard' }, o3: { vis: 1, x: 4.0, y: 0, z: 2.7, hop: 1.4, tag: 'Wasm', tone: 'plum' }, o4: { vis: 1, x: 5.3, y: 0, z: 2.5, hop: 1.4, tag: 'Native', tone: 'lake' } } }
      ] },
      { tab: 'A missing bracket', code: kt`
fun main() {
    println("Open"
}`, start: ['One bracket short', 'Line 2 is not closed. How far does the file get?'], steps: [
        { t: 'The first machine stops', p: 'Without the bracket there is no tree to build. This is a <b>syntax error</b>.', line: [2], do: { src: { x: -3.9, idle: 'shake' }, m1: { idle: 'shake', tone: 'red' }, bot: { arm: [2.4, 2.4], eye: 'red' } }, pop: ['red', "Syntax error: Expecting ')'", 'Names and types have not been looked at yet, so other mistakes may still be hiding.', 0, 'Run a good file'] }
      ] },
      { tab: 'A wrong type', code: kt`
fun main() {
    val cups: Int = "3"
    println(cups)
}`, start: ['Correct brackets, wrong type', 'This file is well formed. Is it right?'], steps: [
        { t: 'Reading succeeds', p: 'Every bracket matches, so a tree comes out.', do: { src: { x: -2.6, vis: 0 }, tree: { vis: 1, tag: 'syntax tree', tone: 'moss' }, bot: { x: -1.6 } } },
        { t: 'Understanding fails', p: 'The name <code>cups</code> was promised an <code>Int</code>, and <code>"3"</code> is a <code>String</code>. Nothing is written.', line: [2], do: { tree: { x: -0.35, idle: 'shake' }, m2: { idle: 'shake', tone: 'red' }, bot: { arm: [2.4, 2.4], eye: 'red' } }, pop: ['red', 'Initializer type mismatch', "expected 'Int', actual 'String'.", 0, 'Run a good file'] }
      ] }
    ]
  });
})();
