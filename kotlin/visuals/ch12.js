/* Chapter 12: Java interop and libraries */
(function () {
  'use strict';
  KTINFO.sheet('java-side', {
    title: 'Java and Kotlin, side by side', c: 'persimmon', sub: 'The same Java class, seen from both languages.',
    blocks: [
      { head: ['In Java you write', 'In Kotlin you write'], table: [
        ['`user.getName()`', '`user.name`'],
        ['`user.setName("Ada")`', '`user.name = "Ada"`'],
        ['`new User("Ada")`', '`User("Ada")`'],
        ['`list.get(0)`', '`list[0]`'],
        ['`map.put("a", 1)`', '`map["a"] = 1`'],
        ['`a.equals(b)`', '`a == b`'],
        ['`a == b`', '`a === b`'],
        ['`(String) x`', '`x as String`'],
        ['`x instanceof String`', '`x is String`'],
        ['`User.class`', '`User::class.java`'],
        ['`throw` needs `throws`', 'nothing to declare']
      ], title: 'Small dictionary' },
      { pair: [
        { title: 'Object with one method', c: 'red', text: 'Java before version 8, and many old examples.', rows: [['pool.execute(object : Runnable {\n    override fun run() {\n        println("hi")\n    }\n})', '', true]] },
        { title: 'Lambda', c: 'teal', text: 'SAM conversion does the rest.', rows: [['pool.execute { println("hi") }', '']] }
      ] },
      { cols: [
        { strip: [['Platform types', '`String!` may be null. Give it a type at the border: `String` or `String?`.'], ['Forgotten exceptions', 'The compiler does not remind you of `IOException`.'], ['Lists that change', 'A Java list may change behind the back of a read-only `List`.']], title: 'Three traps', bad: true },
        { list: [['`@Nullable`', 'becomes `String?`'], ['`@NotNull`', 'becomes `String`'], ['no annotation', 'becomes `String!`'], ['`int`', '`Int`'], ['`Integer`', '`Int!`, may be null'], ['`int[]`', '`IntArray`'], ['`void`', '`Unit`']], title: 'How types arrive' }
      ] },
      { note: 'Move a Java project one file at a time. Tests are a good place to start: they can use every Java class, and nothing depends on them.' }
    ]
  });

  KTLAB.custom('jvm-switchboard', function (box) {
    var on = {}, goals = KTLAB.goals(['Get rid of every Companion on the Java side', 'Let Java call greet with only one argument', 'Make every line of the Java file compile']);
    var S = [['name', '@file:JvmName("Texts")'], ['stat', '@JvmStatic'], ['field', '@JvmField'], ['over', '@JvmOverloads'], ['thr', '@Throws']];
    var kt = el('pre', { class: 'kl-code' }), java = el('div', { style: 'display:grid;gap:8px' }), touched = false;
    function line(code, ok, why) {
      return '<div class="kl-card" style="border-left:6px solid ' + (ok ? '#48691f' : '#a83422') + ';padding:9px 12px"><code style="white-space:pre-wrap;overflow-wrap:anywhere">' + esc(code) + '</code><p style="margin:4px 0 0;font-size:14.5px">' + why + '</p></div>';
    }
    function draw() {
      var hot = function (k, t) { return on[k] ? t : ''; };
      kt.innerHTML = window.highlightCode((on.name ? '@file:JvmName("Texts")\n' : '') + '// Text.kt\nclass User(val name: String) {\n    companion object {\n' + hot('field', '        @JvmField\n') + '        val GUEST = User("guest")\n' + hot('stat', '        @JvmStatic\n') + '        fun parse(text: String) = User(text)\n    }\n}\n\n' + hot('over', '@JvmOverloads\n') + 'fun greet(user: User, word: String = "Hello") =\n    "$word, ${user.name}"\n\n' + hot('thr', '@Throws(IOException::class)\n') + 'fun load(path: String): User = TODO()', 'kotlin')
        .split('\n').map(function (l) { return '<span class="ln' + (/@/.test(l) ? ' on' : '') + '">' + l + '</span>'; }).join('');
      var f = on.name ? 'Texts' : 'TextKt';
      java.innerHTML = line(on.stat ? 'User ada = User.parse("Ada");' : 'User ada = User.Companion.parse("Ada");', true, on.stat ? 'A real static method.' : 'It works, but it looks strange to a Java programmer.') +
        line(on.field ? 'User g = User.GUEST;' : 'User g = User.Companion.getGUEST();', true, on.field ? 'A plain static field.' : 'The property is reached through a getter of the companion.') +
        line(f + '.greet(ada, "Hi");', true, on.name ? 'The file has a name of its own.' : 'The class is named after the file: Text.kt becomes TextKt.') +
        line(f + '.greet(ada);', !!on.over, on.over ? 'A second method was created, without the last parameter.' : 'Does not compile: Java knows no default values.') +
        line('try { ' + f + '.load("a.txt"); }\ncatch (IOException e) { }', !!on.thr, on.thr ? 'The method declares the exception now.' : 'Does not compile: "exception IOException is never thrown in body of corresponding try statement".');
      if (!touched) return;
      if (on.stat && on.field) goals.done(0); if (on.over) goals.done(1); if (on.over && on.thr) goals.done(2);
    }
    box.appendChild(el('div', { class: 'kl-row' }, S.map(function (s) {
      var c = el('input', { type: 'checkbox' }); c.addEventListener('change', function () { on[s[0]] = c.checked; touched = true; draw(); });
      return el('label', { class: 'kl-check' }, [c, el('code', { text: s[1] })]);
    })));
    box.appendChild(el('div', { class: 'kl-two' }, [el('div', { style: 'display:grid;gap:12px;align-content:start' }, [el('b', { text: 'Kotlin' }), kt, goals]), el('div', { style: 'display:grid;gap:12px;align-content:start' }, [el('b', { text: 'What Java has to write' }), java])]));
    draw();
  });

  KT3D.lab('build-line-3d', {
    set: 'workshop', view: { dist: 13, y: 1.35, z: 0.4, pitch: 0.27 },
    actors: {
      m1: ['machine', { x: -4.1, z: 0.1, s: 0.72, tag: 'resolve', tone: 'lake', info: ['Resolve dependencies', 'Finds and downloads the libraries, once. Afterwards they lie in a cache.'] }],
      m2: ['press', { x: -1.4, z: 0.1, s: 0.72, tag: 'compileKotlin', tone: 'plum', info: ['compileKotlin', 'Turns src/main/kotlin into classes.'] }],
      m3: ['machine', { x: 1.4, z: 0.1, s: 0.72, tag: 'test', tone: 'moss', info: ['test', 'Compiles and runs src/test/kotlin.'] }],
      m4: ['printer', { x: 4.1, z: 0.1, s: 0.85, tag: 'jar', tone: 'persimmon', info: ['jar', 'Packs all classes into one file.'] }],
      belt: ['belt', { x: 0, z: 1.75, s: 0.85, sx: 3.5, info: ['The build', 'Each task takes what the one before has made.'] }],
      src: ['paper', { x: -4.1, y: 0.8, z: 1.75, s: 0.75, tag: 'Main.kt', tone: 'teal', info: ['Your code', 'src/main/kotlin'] }],
      lib: ['t_parcel', { x: -4.6, y: 3.4, z: 1.0, s: 0.6, tint: 'lake', vis: 0, tag: 'coroutines 1.11.0', tone: 'lake' }],
      cls: ['t_cube', { x: -1.4, y: 0.85, z: 1.75, s: 0.9, tint: 'plum', vis: 0, tag: 'MainKt.class', tone: 'plum' }],
      jar: ['jar_base', { x: 4.1, y: 0.85, z: 1.75, s: 0.7, tint: 'persimmon', vis: 0, tag: 'app.jar', tone: 'persimmon' }],
      bot: ['bot', { x: -5.3, z: 3.1, s: 0.7, tag: './gradlew build', tone: 'dark', ry: 0.5, tagY: 2.0 }]
    },
    scenes: [
      { tab: 'First build', code: kt`
dependencies {
    implementation(libs.coroutines.core)
    testImplementation(kotlin("test"))
}`, start: ['The build line', 'You type one command. Gradle works out which tasks are needed, and in which order.'], steps: [
        { t: 'Fetch the libraries', p: 'From Maven Central, together with everything that they need themselves.', line: [2, 3], do: { lib: { vis: 1, y: 0.85, z: 1.75, x: -3.2 }, m1: { idle: 'glow' } } },
        { t: 'Compile', p: 'Code and libraries go in, class files come out.', line: [2], do: { m1: { idle: '' }, src: { x: -1.4, vis: 0 }, lib: { x: -1.4, vis: 0 }, cls: { vis: 1, wait: 0.5 }, m2: { idle: 'glow' } } },
        { t: 'Test', p: 'If a single test fails, the line stops here. Nothing broken gets into the jar.', line: [3], do: { m2: { idle: '' }, cls: { x: 1.4 }, m3: { idle: 'glow' } } },
        { t: 'Pack', p: 'The result lies in <code>build/libs</code>.', do: { m3: { idle: '' }, cls: { x: 4.1, vis: 0 }, jar: { vis: 1, wait: 0.5 }, bot: { arm: [2.2, 2.2], eye: 'green' } }, out: 'BUILD SUCCESSFUL in 14s' }
      ] },
      { tab: 'Second build', code: kt`
// only a test was changed: src/test/kotlin/MainTest.kt`, set: { cls: { vis: 1 }, src: { vis: 0 }, jar: { vis: 1 } }, start: ['Once more', 'You have changed one line in a test. Must everything run again?'], steps: [
        { t: 'Compare the inputs', p: 'The same code and the same libraries as last time. These two are skipped.', do: { m1: { tag: 'UP-TO-DATE', tone: 'grey' }, m2: { tag: 'UP-TO-DATE', tone: 'grey' } } },
        { t: 'Only the test runs', p: 'Its input is new.', do: { cls: { x: 1.4 }, m3: { idle: 'glow' } } },
        { t: 'The jar stays', p: 'Tests are not in the jar, so the old one is still right.', do: { m3: { idle: '' }, m4: { tag: 'UP-TO-DATE', tone: 'grey' }, bot: { arm: [2.2, 2.2], eye: 'green' } }, out: 'BUILD SUCCESSFUL in 1s' }
      ] },
      { tab: 'Conflict', code: kt`
implementation("com.shop:cart:2.0")     // needs okio 3.9.1
implementation("com.shop:pay:1.4")      // needs okio 3.18.2`, set: { src: { x: -1.4, y: 0.85, tag: 'cart', tone: 'rose' }, lib: { x: -4.4, y: 0.85, z: 1.75, vis: 0, tag: 'okio 3.9.1', tint: 'mustard', tone: 'mustard' }, cls: { x: 1.4, tag: 'okio 3.18.2', tint: 'teal', tone: 'teal' } }, start: ['Two want the third', 'Both libraries use Okio, in different versions.'], steps: [
        { t: 'Two requests', p: 'There can be only one version of a class in a program.', line: [1, 2], do: { lib: { vis: 1, x: -3.4 }, cls: { vis: 1 }, m1: { idle: 'shake' } } },
        { t: 'The newer one wins', p: 'Compared number by number: 18 is more than 9. Usually this goes well. If something is missing at run time, look at the tree with <code>./gradlew dependencies</code>.', line: [2], do: { lib: { y: 0.05, z: 3.2, x: 0.4, hop: 0.6, tag: 'left out', tone: 'grey' }, cls: { idle: 'glow' }, m1: { idle: '' } } }
      ] }
    ]
  });

  KT3D.lab('pack-3d', {
    set: 'post', view: { dist: 12, y: 1.3, z: 0.4, pitch: 0.25 },
    actors: {
      bench: ['table', { x: -3.3, z: 1.4, s: 0.85 }], bench2: ['table', { x: 3.3, z: 1.4, s: 0.85 }],
      box: ['t_parcel', { x: -3.3, y: 0.9, z: 1.4, s: 0.85, tint: 'teal', tag: 'Cup', tone: 'teal', info: ['The object', 'Cup(name = "tea", price = 2.5)'] }],
      mach: ['machine', { x: 0, z: 0.2, s: 0.95, tag: 'Json', tone: 'plum', info: ['Json', 'Uses the code that the compiler plugin has written for Cup.'] }],
      f1: ['t_card', { x: -0.9, y: 1.0, z: 1.9, s: 0.8, tint: 'mustard', vis: 0, tag: '"name": "tea"', tone: 'mustard' }],
      f2: ['t_card', { x: 0.9, y: 0.4, z: 2.1, s: 0.8, tint: 'rose', vis: 0, tag: '"price": 2.5', tone: 'rose' }],
      env: ['envelope', { x: 3.3, y: 0.95, z: 1.4, s: 0.95, vis: 0, tag: 'text', tone: 'dark', info: ['JSON', 'Only text. It can go over the network or into a file.'] }],
      stamp: ['stamp', { x: 0.2, y: 2.2, z: 1.6, s: 0.8, vis: 0, tag: '"type"', tone: 'persimmon' }]
    },
    scenes: [
      { tab: 'encode', code: kt`
@Serializable
data class Cup(val name: String, val price: Double, val hot: Boolean = true)

Json.encodeToString(Cup("tea", 2.5))`, start: ['Pack', 'An object cannot travel. A text can.'], steps: [
        { t: 'Take it apart', p: 'Property by property, in the order of the constructor.', line: [2, 4], do: { box: { x: -1.2, y: 1.0, z: 0.9, vis: 0, hop: 0.6 }, mach: { idle: 'glow' }, f1: { vis: 1, wait: 0.4 }, f2: { vis: 1, wait: 0.6 } } },
        { t: 'Write it down', p: '<code>hot</code> is missing: it has its default value, and that need not be written.', line: [2], out: '{"name":"tea","price":2.5}', do: { mach: { idle: '' }, f1: { x: 3.3, y: 1.1, z: 1.4, vis: 0 }, f2: { x: 3.3, y: 1.1, z: 1.4, vis: 0 }, env: { vis: 1, wait: 0.5 } } }
      ] },
      { tab: 'decode', code: kt`
val cup = Json.decodeFromString<Cup>("""{"name":"tea","price":2.5}""")`, set: { env: { vis: 1 }, box: { vis: 0, x: -3.3 } }, start: ['Unpack', 'The way back: a text has arrived.'], steps: [
        { t: 'Read the fields', p: 'Each one is checked against the type of its parameter.', line: [1], do: { env: { x: 1.2, y: 1.2, z: 0.9, vis: 0, hop: 0.6 }, mach: { idle: 'glow' }, f1: { vis: 1, wait: 0.4 }, f2: { vis: 1, wait: 0.6 } } },
        { t: 'Call the constructor', p: 'For <code>hot</code> the default value is used. The object is complete and valid.', line: [1], out: 'Cup(name=tea, price=2.5, hot=true)', do: { mach: { idle: '' }, f1: { x: -3.3, y: 1.1, z: 1.4, vis: 0 }, f2: { x: -3.3, y: 1.1, z: 1.4, vis: 0 }, box: { vis: 1, wait: 0.5, idle: 'glow' } } }
      ] },
      { tab: 'Missing', code: kt`
Json.decodeFromString<Cup>("""{"name":"tea"}""")`, set: { env: { vis: 1 }, box: { vis: 0, x: -3.3 } }, start: ['Something is missing', 'The sender has forgotten the price.'], steps: [
        { t: 'One field only', p: '<code>price</code> has no default value.', line: [1], do: { env: { x: 1.2, y: 1.2, z: 0.9, vis: 0, hop: 0.6 }, f1: { vis: 1, wait: 0.4 }, f2: { vis: 1, wait: 0.6, tag: 'price?', tone: 'red', tint: 'grey', idle: 'shake' } } },
        { t: 'Refused', p: 'No half-finished <code>Cup</code> gets into your program. The error appears here, not three screens later.', line: [1], do: { mach: { idle: 'shake', tag: 'Json', tone: 'red' } }, pop: ['red', 'MissingFieldException', "Field 'price' is required, but it was missing.", 0, 'Back to a complete one'] }
      ] },
      { tab: 'Sealed', code: kt`
@Serializable
sealed interface Message

@Serializable @SerialName("text")
data class TextMessage(val body: String) : Message`, set: { box: { tag: 'TextMessage', tint: 'lake', tone: 'lake' }, f1: { tag: '"body": "hi"' } }, start: ['Which kind is it?', 'The receiver knows only: it is some Message.'], steps: [
        { t: 'Take apart', p: 'As before.', line: [5], do: { box: { x: -1.2, y: 1.0, z: 0.9, vis: 0, hop: 0.6 }, f1: { vis: 1, x: 0, wait: 0.4 } } },
        { t: 'Put a stamp on it', p: 'The library adds the field <code>type</code> with the name you have chosen.', line: [4], do: { stamp: { vis: 1, y: 1.55, z: 1.95 } } },
        { t: 'The text tells its type', p: 'When reading, the library looks at <code>type</code> first and then calls the right constructor.', out: '{"type":"text","body":"hi"}', do: { stamp: { vis: 0 }, f1: { x: 3.3, y: 1.1, z: 1.4, vis: 0 }, env: { vis: 1, wait: 0.4, idle: 'glow' } } }
      ] }
    ]
  });

  KTINFO.sheet('file-recipes', {
    title: 'File recipes', c: 'moss', sub: 'All from kotlin.io.path, for the JVM.',
    blocks: [
      { cards: [
        { op: 'Read', c: 'lake', title: 'Small file', code: 'file.readText()\nfile.readLines()', res: 'Everything at once' },
        { op: 'Read', c: 'plum', title: 'Large file', code: 'file.useLines { lines ->\n    lines.count { "ERROR" in it }\n}', res: 'Line by line, then closed' },
        { op: 'Write', c: 'persimmon', title: 'New or more', code: 'file.writeText("a")\nfile.appendText("b")', res: 'writeText replaces everything!' },
        { op: 'Find', c: 'teal', title: 'In a folder', code: 'dir.listDirectoryEntries("*.kt")\ndir.walk()', res: 'One level, or all levels' },
        { op: 'Change', c: 'mustard', title: 'Move and copy', code: 'a.copyTo(b, overwrite = true)\na.moveTo(b)\na.deleteIfExists()', res: 'Deleted is deleted, no bin' },
        { op: 'Ask', c: 'rose', title: 'About a file', code: 'file.exists()\nfile.fileSize()\nfile.extension', res: 'Name, size, kind' }
      ] },
      { flow: [['open', 'the file belongs to you'], ['work', 'read, write, calculate'], ['error?', 'the block is left early'], ['close', 'happens in both cases']], title: 'What use { } guarantees' },
      { path: [['A few kilobytes?', 'readText, readLines', '', 'lake'], ['Large, or size unknown?', 'useLines', 'finish the work inside the block', 'plum'], ['Packed into the program?', 'getResource', 'it is not on the disk', 'mustard'], ['For all platforms?', 'kotlinx-io or Okio', 'there is no Path in common code', 'teal'], ['In a coroutine?', 'withContext(Dispatchers.IO)', 'reading blocks the thread', 'persimmon']], title: 'Which way?' },
      { note: 'Before you overwrite: write to a second file first, then move it over the old one. If the program stops half-way, the old file is still whole.' }
    ]
  });

  KTLAB.custom('duration-lab', function (box) {
    var U = [['days', 86400], ['hours', 3600], ['minutes', 60], ['seconds', 1]], v = { days: 0, hours: 1, minutes: 35, seconds: 0 }, times = 1;
    var goals = KTLAB.goals(['Build a duration that prints as 1d 1h', 'Find one whose inWholeHours is 0 although it is nearly an hour', 'Make the ISO text PT2M30S']), touched = false;
    var code = el('pre', { class: 'kl-code' }), table = el('div', { style: 'display:grid;gap:7px' }), bar = el('div', { style: 'display:flex;height:34px;border-radius:9px;overflow:hidden;background:#d6c19b' }), bartext = el('p', { style: 'margin:0;font-size:14.5px' });
    function text(s) { if (!s) return '0s'; var p = [], d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), q = s % 60, has = [d, h, m, q], first = has.findIndex(Boolean), last = 3 - has.slice().reverse().findIndex(Boolean); for (var i = first; i <= last; i++) p.push(has[i] + 'dhms'[i]); return p.join(' '); }
    function iso(s) { if (!s) return 'PT0S'; var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), q = s % 60; return 'PT' + (h ? h + 'H' : '') + (m || (h && q) ? m + 'M' : '') + (q || (!h && !m) ? q + 'S' : ''); }
    function row(c, r) { return '<div class="kl-card" style="display:flex;flex-wrap:wrap;gap:4px 16px;justify-content:space-between;padding:8px 12px"><code style="overflow-wrap:anywhere;min-width:0">' + esc(c) + '</code><b>' + r + '</b></div>'; }
    function draw() {
      var one = U.reduce(function (a, u) { return a + v[u[0]] * u[1]; }, 0), s = one * times;
      var parts = U.filter(function (u) { return v[u[0]]; }).map(function (u) { return v[u[0]] + '.' + u[0]; });
      code.innerHTML = window.highlightCode('val d = ' + (times > 1 && parts.length > 1 ? '(' : '') + (parts.join(' + ') || 'Duration.ZERO') + (times > 1 ? (parts.length > 1 ? ')' : '') + ' * ' + times : ''), 'kotlin');
      table.innerHTML = row('println(d)', text(s)) + row('d.inWholeHours', Math.floor(s / 3600)) + row('d.inWholeMinutes', Math.floor(s / 60)) + row('d.inWholeSeconds', s) + row('d.toIsoString()', iso(s)) + row('d / 1.hours', String(s / 3600).replace(/^(\d+)$/, '$1.0'));
      var share = Math.min(1, s / 86400); bar.innerHTML = '<span style="width:' + share * 100 + '%;background:#146b66"></span>';
      bartext.textContent = s >= 86400 ? 'A whole day or more.' : 'That is ' + (share * 100).toFixed(1) + ' % of a day of 24 hours.';
      if (!touched) return;
      if (text(s) === '1d 1h') goals.done(0); if (s >= 3000 && s < 3600) goals.done(1); if (iso(s) === 'PT2M30S') goals.done(2);
    }
    var knobs = el('div', { style: 'display:grid;gap:8px' }, U.map(function (u) {
      var out = el('b', { text: v[u[0]], style: 'min-width:2.4em;text-align:center' }), set = function (d) { return function () { v[u[0]] = Math.max(0, Math.min(99, v[u[0]] + d)); out.textContent = v[u[0]]; touched = true; draw(); }; };
      var bs = [['−10', -10], ['−1', -1], ['+1', 1], ['+10', 10]].map(function (b) { var e = el('button', { type: 'button', class: 'btn small', text: b[0], 'aria-label': u[0] + ' ' + b[0] }); e.addEventListener('click', set(b[1])); return e; });
      return el('div', { class: 'kl-row', style: 'align-items:center' }, [el('code', { text: u[0], style: 'min-width:5em' }), bs[0], bs[1], out, bs[2], bs[3]]);
    }));
    var seg = KTLAB.seg(['once', '* 2', '* 5'], function (i) { times = [1, 2, 5][i]; draw(); });
    box.appendChild(el('div', { class: 'kl-two' }, [el('div', { style: 'display:grid;gap:12px;align-content:start' }, [knobs, seg, goals]), el('div', { style: 'display:grid;gap:12px;align-content:start' }, [code, table, bar, bartext])]));
    seg.set(0); draw();
  });
})();
