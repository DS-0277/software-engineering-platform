/* Chapter 1: Getting Started */
(function () {
  'use strict';
  KTINFO.sheet('dart-targets', {
    title: 'One language, many destinations', c: 'lake', pic: 'destinations',
    sub: 'You write Dart once. Different compilers turn it into a program for each place it has to run.',
    blocks: [
      { cards: [
        { op: 'dart run', c: 'moss', title: 'While you work', text: 'The Dart VM starts at once and compiles as it goes (JIT). Flutter swaps code in a running app this way.', res: 'Makes: nothing, it just runs' },
        { op: 'compile exe', c: 'lake', title: 'Tools and servers', text: 'Machine code for Windows, macOS or Linux. Starts in milliseconds.', res: 'Makes: a program file' },
        { op: 'Flutter', c: 'teal', title: 'Phones and desktops', text: 'The same machine code compiler, packed into an app for Android, iOS and desktops.', res: 'Makes: an app for the store' },
        { op: 'compile js', c: 'mustard', title: 'Every browser', text: 'JavaScript, small and without anything you did not use.', res: 'Makes: `main.js`' },
        { op: 'compile wasm', c: 'plum', title: 'Modern browsers', text: 'WebAssembly, for web apps with a lot of work to do.', res: 'Makes: `main.wasm`' },
        { op: 'This page', c: 'persimmon', title: 'Your lessons', text: 'The Dart team\'s compiler for the web runs right here, without a server.', res: 'Makes: the answers below' }
      ] },
      { cols: [
        { table: [['`dart:core`, `dart:async`', '✓ everywhere'], ['`dart:math`, `dart:convert`', '✓ everywhere'], ['`dart:io` (files, servers)', 'not in the browser'], ['`dart:js_interop`', 'only in the browser']], head: ['What you use', 'Where it works'], title: 'What goes along', c: 'teal' },
        { strip: [['2011', 'Google shows Dart'], ['2018', 'Dart 2 with sound types, and Flutter 1.0'], ['2021', 'Null safety'], ['2023', 'Dart 3: records, patterns, sealed classes'], ['2025', 'Dot shorthands and much shorter code']], title: 'A short history', c: 'lake' }
      ] },
      { note: 'Learn the language once. Only the libraries around it change from place to place.' }
    ]
  });

  /* 1.2: change it, break it */
  KTLAB.slots('first-lab', {
    code: 'void {{name}}() {\n  {{call}}({{value}}){{end}}\n  print(\'Mind the gap\');\n}',
    slots: { name: ['main', 'start'], call: ['print', 'Print'], value: ['\'2 + 3\'', '2 + 3', '\'2 + 3 = ${2 + 3}\''], end: [';', ''] },
    check: function (v) {
      if (v.end === '') return { bad: true, out: "main.dart:2:" + (v.call.length + v.value.length + 4) + ": Error: Expected ';' after this.", note: 'Grammar comes first. Without the semicolon Dart does not look any further.' };
      if (v.call === 'Print') return { bad: true, out: "main.dart:2:3: Error: Method not found: 'Print'.", note: 'Capitals count. <code>Print</code> and <code>print</code> are two different names.' };
      if (v.name === 'start') return { bad: true, out: 'No main function found.', note: 'Dart looks for <code>main</code>. A function with another name is fine, but nobody calls it.' };
      return { out: (v.value === '2 + 3' ? '5' : v.value === "'2 + 3'" ? '2 + 3' : '2 + 3 = 5') + '\nMind the gap', note: v.value === '2 + 3' ? 'Without quotes Dart calculates first and prints the answer.' : v.value === "'2 + 3'" ? 'Between quotes it is text, printed as it stands.' : 'Text with a calculation inside. <code>${ }</code> is worked out first.' };
    },
    goals: [['Print the number 5', function (v, r) { return !r.bad && v.value === '2 + 3'; }], ['Print <code>2 + 3 = 5</code>', function (v, r) { return /= 5/.test(r.out) && !r.bad; }], ['Break it in two different ways', (function () { var seen = {}; return function (v, r) { if (r.bad) seen[r.out.slice(14)] = 1; return Object.keys(seen).length > 1; }; })()]]
  });

  /* 1.3: three lockers */
  KT3D.lab('lockers-3d', {
    set: 'station', view: { dist: 11.5, y: 1.25, z: 0.3, pitch: 0.24 },
    actors: {
      l1: ['locker', { x: -2.6, z: -0.2, info: ['A locker without a key: <code>var</code>', 'Take the old value out, put a new one in. Only the size is fixed: the type.'] }],
      d1: ['t_lockdoor', { x: -3.11, y: 0.06, z: 0.27, ry: -1.9, tint: 'mustard' }],
      l2: ['locker', { x: 0, z: -0.2, info: ['Locked after the first use: <code>final</code>', 'It is filled once, when the program gets there.'] }],
      d2: ['t_lockdoor', { x: -0.51, y: 0.06, z: 0.27, ry: -1.9, tint: 'teal' }], k2: ['padlock', { x: 0.42, y: 0.72, z: 0.4, vis: 0 }],
      l3: ['locker', { x: 2.6, z: -0.2, info: ['Filled in the factory: <code>const</code>', 'The value is inside before the station even opens.'] }],
      d3: ['t_lockdoor', { x: 2.09, y: 0.06, z: 0.27, ry: -1.9, tint: 'plum' }], k3: ['padlock', { x: 3.02, y: 0.72, z: 0.4, vis: 0 }],
      a: ['t_suitcase', { x: -2.6, y: 0, z: 2.2, s: 0.9, tint: 'mustard', vis: 0 }], b: ['t_suitcase', { x: -4.6, y: 0, z: 2.4, s: 0.9, tint: 'persimmon', vis: 0 }],
      c: ['t_suitcase', { x: 0, y: 0, z: 2.2, s: 0.9, tint: 'teal', vis: 0 }], e: ['t_suitcase', { x: 2.6, y: 0.47, z: -0.1, s: 0.9, tint: 'plum', vis: 0 }],
      sticker: ['t_ball', { x: 0.3, y: 0, z: 2.4, s: 0.45, tint: 'rose', vis: 0 }],
      bot: ['bot', { x: 4.9, z: 1.0, s: 0.85, ry: -0.5, info: ['The compiler', 'It checks who may open which locker before the program starts.'] }]
    },
    scenes: [
      { tab: 'Three words', code: dt`
void main() {
  var bag = 12;
  final time = DateTime(2026, 5, 1).month;
  const seats = 60;
  bag = 15;
  print('$bag $time $seats');
}`, start: ['Three empty lockers', 'Each word gives a value a place with a name. Press Next.'], steps: [
        { t: 'const is filled first of all', p: 'The compiler already knows 60. It puts the value in and locks the door, before the program has even started.', line: [4], do: { e: { vis: 1 }, d3: { ry: 0, tag: 'const seats = 60', tone: 'plum' }, k3: { vis: 1 }, bot: { arm: [1.4, 0] } } },
        { t: 'var stays open', p: 'Now the program runs. <code>bag</code> gets the value 12, and nobody locks the door.', line: [2], do: { a: { vis: 1, y: 0.47, z: -0.1, hop: 0.8 }, l1: { tag: 'var bag: 12', tone: 'mustard' }, bot: { arm: [0, 0] } } },
        { t: 'final locks behind itself', p: 'The value is worked out while the program runs. It goes in once, then the lock snaps shut.', line: [3], do: { c: { vis: 1, y: 0.47, z: -0.1, hop: 0.8 }, d2: { ry: 0, wait: 0.5, tag: 'final time = 5', tone: 'teal' }, k2: { vis: 1, wait: 0.8 } } },
        { t: 'Another value for var', p: 'The old one comes out, the new one goes in. The name on the locker stays.', line: [5], do: { a: { x: -4.6, y: 0, z: 2.6, hop: 0.7, vis: 0 }, b: { vis: 1, x: -2.6, y: 0.47, z: -0.1, hop: 1 }, l1: { tag: 'var bag: 15' } } },
        { t: 'Reading is always allowed', p: 'Locked or not, everybody may look at a value.', line: [6], out: '15 5 60', do: { bot: { arm: [2.2, 2.2], eye: 'green' } } }
      ] },
      { tab: 'Changing a final', code: dt`
void main() {
  final time = 5;
  time = 6;
  print(time);
}`, set: { l1: { vis: 0 }, d1: { vis: 0 }, l3: { vis: 0 }, d3: { vis: 0 }, c: { vis: 1, y: 0.47, z: -0.1 }, d2: { ry: 0, tag: 'final time = 5', tone: 'teal' }, k2: { vis: 1 }, bot: { x: 2.6 } }, start: ['Locked', 'There is a 5 inside. Somebody arrives with a 6.'], steps: [
        { t: 'The door does not open', p: 'The compiler sees this while reading the program. Nothing runs at all.', line: [3], do: { b: { vis: 1, x: 0, z: 1.6, y: 0.2, idle: 'shake', tag: '6', tone: 'red' }, k2: { idle: 'shake' }, bot: { arm: [2.4, 2.4], eye: 'red' } }, pop: ['red', "Can't assign to the final variable 'time'", 'Use a new name for the new value, or declare it with <code>var</code>.', 0, 'Compare all three'] }
      ] },
      { tab: 'A list inside', code: dt`
void main() {
  final stops = ['Oslo'];
  stops.add('Voss');
  print(stops);
  const line = ['Oslo'];
  line.add('Voss');
}`, set: { l1: { vis: 0 }, d1: { vis: 0 }, d2: { ry: -1.9 } }, start: ['What if the thing inside can change?', 'A list can grow. Does the lock help?'], steps: [
        { t: 'final locks the name', p: '<code>stops</code> will always be this list.', line: [2], do: { c: { vis: 1, y: 0.47, z: -0.1, hop: 0.7 }, l2: { tag: 'final stops', tone: 'teal' } } },
        { t: 'The list itself still grows', p: 'You cannot swap the suitcase, but you can pack something into it.', line: [3, 4], out: '[Oslo, Voss]', do: { sticker: { vis: 1, x: 0.1, y: 1.0, z: 0.1, hop: 1, tag: 'Voss', tone: 'rose' } } },
        { t: 'const locks everything', p: 'A constant list is sealed all the way down. The compiler accepts the call, but the list refuses it when the program runs.', line: [5, 6], out: 'Unhandled exception:\nUnsupported operation: add', do: { sticker: { x: 2.9, y: 1.3, z: 1.0, hop: 0.6, idle: 'shake', tone: 'red' }, e: { vis: 1 }, d3: { ry: 0, tag: 'const line', tone: 'plum' }, k3: { vis: 1, idle: 'shake' }, bot: { eye: 'red', arm: [2.4, 2.4] } }, pop: ['red', 'Unsupported operation: add', '<code>final</code> fixes the name. <code>const</code> fixes the thing too.'] }
      ] }
    ]
  });

  /* 1.4: the same line on two platforms */
  KTLAB.custom('two-platforms', function (box) {
    var LIST = [
      ['7 / 2', '3.5', '3.5', '<code>/</code> always gives a double. The same everywhere.'],
      ['7 ~/ 2', '3', '3', 'Whole numbers, the rest is dropped. The same everywhere.'],
      ['6 / 2', '3.0', '3', 'Still a double on both. The web writes it without <code>.0</code>, because JavaScript has only one kind of number.'],
      ['1 is double', 'false', 'true', 'On the web every whole number also counts as a double.'],
      ['0.1 + 0.2', '0.30000000000000004', '0.30000000000000004', 'Doubles are binary. 0.1 has no exact form, here or there.'],
      ['9007199254740992 + 1', '9007199254740993', '9007199254740992', 'JavaScript numbers are exact up to 2 to the power of 53. One more, and the step is lost.'],
      ['1 << 40', '1099511627776', '0', 'Shifting works on 64 bits on a computer, on 32 bits on the web.'],
      ['BigInt.two.pow(64)', '18446744073709551616', '18446744073709551616', 'BigInt has no limit and gives the same answer everywhere.'],
      ['1 ~/ 0', 'an error', 'an error', 'Dividing whole numbers by zero is refused on both. Only the name of the error differs.']
    ];
    var guessed = {}, right = 0, asked = 0, n = 0;
    var line = el('pre', { class: 'kl-code' }), vm = el('div', { class: 'kl-big' }), web = el('div', { class: 'kl-big' }), note = el('div', { class: 'kl-card' }), row = el('div', { class: 'kl-row' });
    [vm, web].forEach(function (e) { e.style.cssText += ';font-size:clamp(15px,2.4vw,24px);overflow-wrap:anywhere'; });
    var pick = KTLAB.seg(LIST.map(function (x) { return x[0]; }), function (i) { n = i; show(); }, true);
    var goals = KTLAB.goals(['Guess five lines', 'Find a line whose value changes, not only its looks', 'Find the safe way to count very high']);
    function guess(same) {
      var x = LIST[n], ok = (x[1] === x[2]) === same; guessed[n] = 1; asked++; if (ok) right++;
      show(ok);
      if (asked >= 5) goals.done(0); if (n === 5 || n === 6) goals.done(1); if (n === 7) goals.done(2);
    }
    function show(ok) {
      var x = LIST[n], open = guessed[n]; pick.set(n);
      line.innerHTML = window.highlightCode('print(' + x[0] + ');', 'dart');
      vm.textContent = open ? x[1] : '?'; web.textContent = open ? x[2] : '?';
      row.innerHTML = '';
      if (!open) { row.appendChild(KTLAB.btn('Same on both', function () { guess(true); }, 'run')); row.appendChild(KTLAB.btn('Different', function () { guess(false); }, 'run')); }
      note.innerHTML = open ? '<h4>' + (ok === undefined ? 'Look again' : ok ? 'Right' : 'Not this time') + '</h4><p>' + x[3] + '</p>' : '<p>Does this line print the same on your computer and in a browser?</p>';
    }
    box.appendChild(pick);
    box.appendChild(el('div', { class: 'kl-two' }, [
      el('div', { style: 'display:grid;gap:12px;align-content:start' }, [line, el('div', { class: 'kl-bins' }, [el('div', { class: 'kl-card' }, [el('h4', { text: 'On your computer' }), vm]), el('div', { class: 'kl-card' }, [el('h4', { text: 'In a browser' }), web])]), row]),
      el('div', { style: 'display:grid;gap:12px;align-content:start' }, [note, goals])]));
    show();
  });

  KTINFO.sheet('string-toolbox', {
    title: 'The string toolbox', c: 'teal', sub: 'Text goes in, new text comes out. The original never changes.',
    blocks: [
      { code: "final name = 'Lin';\nprint('Hi $name');\nprint('Row ${row + 1}');\nprint('It\\'s \\$5\\n');\nprint(r'C:\\temp costs $5');\nprint('''two\nlines''');\nprint('one ' 'text');", title: 'Every way to write text', marks: [[1, 'Single or double quotes. Both make a `String`.'], [2, '`$name` puts in the value of a name.'], [3, '`${ }` takes any expression.'], [4, 'A backslash escapes: a quote, a dollar sign, a new line.'], [5, '`r` means raw. Nothing in it is special.'], [6, 'Three quotes may run over several lines.'], [8, 'Two texts side by side become one.']] },
      { title: "Start with `' Oat Milk '` and call…", cards: [
        { op: 'trim()', res: "`'Oat Milk'`", text: 'The spaces at the ends are gone.' }, { op: 'toUpperCase()', res: "`' OAT MILK '`", text: 'All capitals. `toLowerCase()` does the opposite.' }, { op: "split(' ')", res: "`['', 'Oat', 'Milk', '']`", text: 'A list of parts. Trim first to avoid the empty ones.' },
        { op: "replaceAll('Oat', 'Soy')", res: "`' Soy Milk '`", text: 'Every match is replaced.' }, { op: 'substring(1, 4)', res: "`'Oat'`", text: 'From position 1 up to, but not including, 4.' }, { op: "contains('Milk')", res: '`true`', text: 'Is this text somewhere inside?' }
      ] },
      { cols: [
        { path: [['A value inside a text?', 'Interpolation', "'$a and $b'", 'teal'], ['Many lines?', 'Triple quotes', "'''…'''", 'plum'], ['Joining a list?', '`join()`', "names.join(', ')", 'persimmon'], ['Building in a loop?', '`StringBuffer`', 'write, write, write', 'lake']], title: 'Which one should I use?' },
        { strip: [['You call `s.trim()`', 'It returns new text.'], ['Nobody keeps it', '`s` still has its spaces.'], ['The fix', '`final clean = s.trim();`']], title: 'The classic mistake', bad: true }
      ] },
      { note: 'Strings are values, like numbers: calling a method on one never changes it.' }
    ]
  });

  KTLAB.clinic('error-clinic', [
    { code: "void main() {\n  final guests = 4;\n  guests = guests + 1;\n  print(guests);\n}", line: 3, error: "main.dart:3:3: Error: Can't assign to the final variable 'guests'.", options: [['Write var guests on line 2'], ['Remove line 4', 'Line 4 only prints. The complaint is about line 3.'], ['Write guests == guests + 1', 'That compares two values. It does not store anything.']], answer: 0, fixed: "void main() {\n  var guests = 4;\n  guests = guests + 1;\n  print(guests);\n}", why: 'The value has to change, so <code>var</code> is right here.' },
    { code: "void main() {\n  final price = 4;\n  print('Price: ' + price);\n}", line: 3, error: "main.dart:3:21: Error: A value of type 'int' can't be assigned to a variable of type 'String'.", options: [['Remove the quotes', 'Then Price: is no text any more, and the grammar breaks.'], ["Write 'Price: $price'"], ['Write final int price', 'It was an int all along. That is exactly the problem.']], answer: 1, fixed: "void main() {\n  final price = 4;\n  print('Price: $price');\n}", why: '<code>+</code> joins text with text. Interpolation turns the number into text for you.' },
    { code: "void greet(String name) {\n  print('Hi $name');\n}\n\nvoid main() {\n  greet();\n}", line: 6, error: "main.dart:6:8: Error: Too few positional arguments: 1 required, 0 given.", options: [['Remove (String name) from greet', 'Then $name on line 2 would be unknown.'], ["Write greet('Ada')"], ['Write greet(String)', 'That names a type. The function wants a value of that type.']], answer: 1, fixed: "void greet(String name) {\n  print('Hi $name');\n}\n\nvoid main() {\n  greet('Ada');\n}", why: 'The function asks for one value, so the call has to bring one.' },
    { code: "void main() {\n  int hours = 135 / 60;\n  print(hours);\n}", line: 2, error: "main.dart:2:19: Error: A value of type 'double' can't be assigned to a variable of type 'int'.", options: [['Write 135 ~/ 60'], ['Write 135.0 / 60', 'Still a double. Both sides being doubles does not make the result whole.'], ['Write (135 / 60) as int', 'as does not convert. On your computer it would stop the program.']], answer: 0, fixed: "void main() {\n  int hours = 135 ~/ 60;\n  print(hours);\n}", why: '<code>/</code> always gives a double. For whole numbers there is <code>~/</code>.' }
  ]);

  /* 1.7: the engine shed */
  KT3D.lab('engine-shed-3d', {
    set: 'hall', view: { dist: 15, y: 1.3, z: 0.2 },
    actors: {
      belt1: ['belt', { x: -4.4, z: 0.2 }], belt2: ['belt', { x: -0.9, z: 0.2 }],
      m1: ['machine', { x: -2.65, z: 0.2, s: 0.82, tag: 'front end', tone: 'persimmon', info: ['The front end', 'Checks grammar, names and types. Every compile error comes from here.'] }],
      src: ['paper', { x: -5.4, y: 0.68, z: 0.2, tag: 'main.dart', tone: 'lake', info: ['Your source file', 'Plain text. Nothing in it can run yet.'] }],
      kern: ['t_parcel', { x: -1.0, y: 0.68, z: 0.2, s: 0.75, tint: 'teal', vis: 0, info: ['Kernel', 'Your program, checked and packed. The same for every platform.'] }],
      m2: ['press', { x: 1.0, z: 0.1, s: 0.78, info: ['The back end', 'Turns kernel into something a machine can run. There is one for each destination.'] }],
      t1: ['track', { x: 3.0, z: -1.2 }], t2: ['track', { x: 5.0, z: -1.2 }], t3: ['track', { x: 3.0, z: 0.6 }], t4: ['track', { x: 5.0, z: 0.6 }], t5: ['track', { x: 3.0, z: 2.4 }], t6: ['track', { x: 5.0, z: 2.4 }],
      jit: ['t_hopper', { x: 3.6, z: -1.2, s: 0.95, tint: 'moss', vis: 0, info: ['The Dart VM', 'Starts at once and compiles while it runs. Best while you work.'] }],
      aot: ['t_loco', { x: 3.6, z: 0.6, s: 0.95, tint: 'lake', vis: 0, info: ['Machine code', 'Everything compiled before departure. Best for your users.'] }],
      web: ['t_coach', { x: 3.6, z: 2.4, s: 0.95, tint: 'mustard', vis: 0, info: ['For the browser', 'JavaScript or WebAssembly.'] }],
      dead: ['t_cube', { x: -0.6, y: 1.25, z: 0.2, s: 0.6, tint: 'grey', vis: 0 }], bin: ['bucket', { x: 0.2, z: 2.6, s: 1.0, vis: 0, tag: 'never called', tone: 'grey' }],
      bot: ['bot', { x: -5.2, z: -1.4, s: 0.85, ry: 0.4 }]
    },
    scenes: [
      { tab: 'A good file', code: dt`
void main() {
  final seats = 3 * 60;
  print('$seats seats');
}

void forgotten() => print('?');`, start: ['The shed is open', 'Your file goes in on the left. Follow it to the tracks.'], steps: [
        { t: 'Read and check', p: 'The front end builds a tree from the text, looks up every name and works out every type. <code>seats</code> is an <code>int</code>.', line: [1, 2, 3], do: { src: { x: -2.65, vis: 0 }, m1: { idle: 'shake' }, bot: { arm: [1.2, 1.2] } } },
        { t: 'Out comes kernel', p: 'A checked program in a compact form. Up to here, every platform is the same.', do: { m1: { idle: '' }, kern: { vis: 1, tag: 'kernel', tone: 'teal' }, bot: { x: -1.6, arm: [0, 0] } } },
        { t: 'Track 1: run it now', p: '<code>dart run</code> gives kernel to the Dart VM. It leaves at once and compiles the busy parts on the way.', do: { jit: { vis: 1, x: 4.4, tag: 'JIT: dart run', tone: 'moss' }, m2: { idle: 'shake' } } },
        { t: 'Tree shaking', p: 'For a finished program the compiler starts at <code>main</code> and follows every call. <code>forgotten</code> is never reached, so it stays behind.', line: [6], do: { m2: { idle: '' }, dead: { vis: 1, x: 0.2, y: 0.35, z: 2.6, hop: 1.4 }, bin: { vis: 1 }, bot: { look: 0.5 } } },
        { t: 'Track 2: machine code', p: '<code>dart compile exe</code>, and every Flutter app in a store. Compiled before departure, so it starts in no time.', do: { aot: { vis: 1, x: 4.5, tag: 'AOT: compile exe', tone: 'lake' }, m2: { idle: 'shake' } } },
        { t: 'Track 3: the browser', p: 'JavaScript or WebAssembly. This is the track your programs in this course take.', out: '180 seats', do: { web: { vis: 1, x: 4.4, tag: 'compile js or wasm', tone: 'mustard' }, m2: { idle: '' }, bot: { arm: [2.2, 2.2], eye: 'green', look: 0 } } }
      ] },
      { tab: 'A wrong type', code: dt`
void main() {
  int seats = '60';
  print(seats);
}`, start: ['Good grammar, wrong type', 'Every bracket matches. Is that enough?'], steps: [
        { t: 'It stops at the first machine', p: 'The name <code>seats</code> was promised an <code>int</code>, and <code>\'60\'</code> is a <code>String</code>. There is no kernel, so no train leaves on any track.', line: [2], do: { src: { x: -3.9, idle: 'shake' }, m1: { idle: 'shake', tone: 'red' }, bot: { arm: [2.4, 2.4], eye: 'red' } }, pop: ['red', "A value of type 'String' can't be assigned to a variable of type 'int'", 'One front end for all platforms: the message is the same everywhere.', 0, 'Run a good file'] }
      ] }
    ]
  });
})();
