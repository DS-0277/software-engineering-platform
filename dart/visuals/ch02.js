/* Chapter 2: Decisions, Loops and Functions */
(function () {
  'use strict';
  KTINFO.sheet('operator-map', {
    title: 'The operator map', c: 'persimmon', sub: 'Which operator, what it gives you, and which one goes first.',
    blocks: [
      { cards: [
        { op: '+ - * %', c: 'teal', title: 'Calculate', text: '`%` is the rest, and never negative.', code: '17 % 5', res: 'gives `2`' },
        { op: '/  ~/', c: 'mustard', title: 'Two divisions', text: '`/` gives a double, `~/` a whole number.', code: '7 / 2    // 3.5\n7 ~/ 2   // 3' },
        { op: '== != < >', c: 'lake', title: 'Compare', text: 'The answer is a `bool`. `==` asks for equal content where a class offers it.', code: "'a' == 'a'", res: 'gives `true`' },
        { op: '&& || !', c: 'plum', title: 'Combine', text: 'Stops as soon as the answer is certain.', code: 'open && seats > 0', res: 'if `open` is false, `seats` is never read' },
        { op: 'is  is!', c: 'moss', title: 'Ask for the type', text: 'After `is`, Dart knows the type and you need no cast.', code: 'if (x is String) x.length' },
        { op: '? :', c: 'rose', title: 'Choose a value', text: 'Question, value for yes, value for no.', code: "late ? 'red' : 'green'" }
      ] },
      { cols: [
        { strip: [['`x++`  `x.y`  `x[i]`', 'closest to the value'], ['`!x`  `-x`', 'one value only'], ['`*  /  ~/  %`', 'then `+` and `-`'], ['`<  >  is`', 'then `==` and `!=`'], ['`&&`', 'before `||`'], ['`??`', 'then `? :`'], ['`=`  `+=`', 'last of all']], title: 'Who goes first', c: 'lake' },
        { table: [['`x += 2`', '`x = x + 2`'], ['`x ~/= 2`', '`x = x ~/ 2`'], ['`x ??= 2`', 'only if `x` is null'], ['`x++` as a value', 'the old value'], ['`++x` as a value', 'the new value']], head: ['Short', 'Means'], title: 'Short forms', c: 'teal' }
      ] },
      { note: 'If you have to look at this table to read a line, that line needs parentheses.' }
    ]
  });

  KTLAB.trace('loop-stepper', {
    code: "void main() {\n  final weights = [12, 0, 25, 8];\n  var total = 0;\n  for (final (i, w) in weights.indexed) {\n    if (w == 0) continue;\n    if (w > 20) break;\n    total += w;\n    print('$i: $total');\n  }\n  print('Total $total');\n}",
    steps: [
      { line: 3, vars: { total: '0' }, note: 'Before the loop. The counter and the element do not exist yet.' },
      { line: 4, vars: { total: '0', i: '0', w: '12' }, note: 'Round 1. <code>i</code> and <code>w</code> are created for this round.' },
      { line: [7, 8], vars: { total: '12', i: '0', w: '12' }, out: '0: 12', note: 'Neither question was true, so the weight is added.' },
      { line: 4, vars: { total: '12', i: '1', w: '0' }, note: 'Round 2, with a new <code>i</code> and a new <code>w</code>.' },
      { line: 5, vars: { total: '12', i: '1', w: '0' }, note: '<code>continue</code>: the rest of this round is skipped, and nothing is printed.' },
      { line: 4, vars: { total: '12', i: '2', w: '25' }, note: 'Round 3.' },
      { line: 6, vars: { total: '12', i: '2', w: '25' }, note: '<code>break</code>: the whole loop ends here. The 8 is never looked at.' },
      { line: 10, vars: { total: '12' }, out: 'Total 12', note: 'After the loop. <code>i</code> and <code>w</code> are gone, <code>total</code> is still here.' }
    ]
  });

  /* 2.3: build a function */
  KTLAB.slots('function-machine', {
    code: "{{result}} machine({{param}} n) {{body}}\n\nvoid main() {\n  final out = machine({{value}});\n  print(out);\n}",
    slots: { result: ['int', 'String', 'void'], param: ['int', 'String'], body: ['=> n * 2;', '{ n * 2; }', '{ return n * 2; }', "=> '$n!';"], value: ['21', "'ab'"] },
    check: function (v) {
      var text = v.value === "'ab'", param = v.param, err = function (m, n) { return { bad: true, out: 'Error: ' + m, note: n }; };
      if (v.body !== "=> '$n!';" && param === 'String' && v.body !== '{ n * 2; }' && v.result === 'int') return err("A value of type 'String' can't be returned from a function with return type 'int'.", 'A string times 2 is a string: <code>\'ab\' * 2</code> gives <code>abab</code>.');
      if (v.body !== "=> '$n!';" && param === 'int' && v.body !== '{ n * 2; }' && v.result === 'String') return err("A value of type 'int' can't be returned from a function with return type 'String'.", 'What comes out of the machine must fit the type in front of its name.');
      if (v.body === "=> '$n!';" && v.result === 'int') return err("A value of type 'String' can't be returned from a function with return type 'int'.", 'Interpolation always makes text.');
      if (v.body === '{ n * 2; }' && v.result !== 'void') return err("A non-null value must be returned since the return type '" + v.result + "' doesn't allow null.", 'The answer is calculated and thrown away. In braces you need <code>return</code>.');
      if (v.body === '{ return n * 2; }' && v.result === 'void') return err("Can't return a value from a void function.", 'An arrow is allowed to throw its value away, <code>return</code> with a value is not.');
      if (text !== (param === 'String')) return err("The argument type '" + (text ? 'String' : 'int') + "' can't be assigned to the parameter type '" + param + "'.", 'The value does not fit through the opening of the machine.');
      if (v.result === 'void') return err("This expression has type 'void' and can't be used.", 'The machine runs, but nothing comes out, and <code>print</code> wants something.');
      return { out: v.body === "=> '$n!';" ? (text ? 'ab!' : '21!') : text ? 'abab' : '42', note: 'In: <code>' + param + '</code>. Out: <code>' + v.result + '</code>. Everything fits.' };
    },
    goals: [['Get 42', function (v, r) { return r.out === '42'; }], ['Get <code>21!</code>', function (v, r) { return r.out === '21!'; }], ['Get <code>abab</code>', function (v, r) { return r.out === 'abab'; }], ['Forget the <code>return</code> once', function (v, r) { return /non-null/.test(r.out); }]]
  });

  /* 2.4: fill in the form */
  KTLAB.custom('ticket-form', function (box) {
    var F = {
      'positional': { sig: 'String book(String name, int seats, bool window)', kind: 'pos', req: { name: 1, seats: 1, window: 1 }, def: {} },
      'named': { sig: 'String book(String name, {required int seats, bool window = false})', kind: 'named', req: { name: 1, seats: 1 }, def: { window: 'false' } },
      'in brackets': { sig: 'String book(String name, [int seats = 1, bool window = false])', kind: 'opt', req: { name: 1 }, def: { seats: '1', window: 'false' } }
    };
    var kind = 'positional', on = { name: true, seats: true, window: true }, form = el('div', { class: 'kl-card', style: 'display:grid;gap:8px' }), pre = el('pre', { class: 'kl-code' }), call = el('pre', { class: 'kl-code' }), out = el('pre', { class: 'kl-out' }), note = el('div', { class: 'kl-card' });
    var VAL = { name: "'Ada'", seats: '2', window: 'true' };
    var seg = KTLAB.seg(Object.keys(F), function (i, o) { kind = o; run(); });
    var goals = KTLAB.goals(['A call in which <code>true</code> explains itself', 'A call that uses two defaults', 'Leave out something you may not']);
    function run() {
      var f = F[kind], bad = '', why = '', args = [], got = {};
      seg.set(Object.keys(F).indexOf(kind));
      form.innerHTML = '';
      Object.keys(VAL).forEach(function (k) {
        var b = el('button', { type: 'button', class: 'kl-pick', 'aria-pressed': String(on[k]), onclick: function () { on[k] = !on[k]; run(); } });
        b.innerHTML = (on[k] ? '☑ ' : '☐ ') + '<b>' + k + '</b>: ' + (on[k] ? VAL[k] : f.def[k] ? 'left out, so ' + f.def[k] : 'left out') + (f.req[k] ? ' <small>(must be filled in)</small>' : '');
        form.appendChild(b);
      });
      ['name', 'seats', 'window'].forEach(function (k) { if (on[k]) { args.push(f.kind === 'named' && k !== 'name' ? k + ': ' + VAL[k] : VAL[k]); got[k] = VAL[k]; } else got[k] = f.def[k]; });
      pre.innerHTML = window.highlightCode(f.sig, 'dart'); call.innerHTML = window.highlightCode('book(' + args.join(', ') + ')', 'dart');
      var need = Object.keys(f.req).length, pos = f.kind === 'named' ? (on.name ? 1 : 0) : args.length;
      if (f.kind === 'pos' && args.length < 3) { bad = 'Error: Too few positional arguments: 3 required, ' + args.length + ' given.'; why = 'Every line of this form must be filled in.'; }
      else if (f.kind === 'named' && !on.name) { bad = 'Error: Too few positional arguments: 1 required, 0 given.'; why = 'The name stands outside the braces, so it is always needed.'; }
      else if (f.kind === 'named' && !on.seats) { bad = "Error: Required named parameter 'seats' must be provided."; why = '<code>required</code> means: no default, and no way around it.'; }
      else if (f.kind === 'opt' && !on.name) { bad = args.length ? "Error: The argument type '" + (on.seats ? 'int' : 'bool') + "' can't be assigned to the parameter type 'String'." : 'Error: Too few positional arguments: 1 required, 0 given.'; why = 'Without the name, the next value moves into its place.'; }
      else if (f.kind === 'opt' && !on.seats && on.window) { bad = "Error: The argument type 'bool' can't be assigned to the parameter type 'int'."; why = 'You cannot skip one in the middle. <code>true</code> has moved to the place of <code>seats</code>.'; }
      else why = f.kind === 'named' ? 'Every value says what it is for.' : f.kind === 'opt' ? 'Fill in as many as you like, but from left to right.' : 'It works, but what did <code>true</code> mean again?';
      out.textContent = bad || got.name.slice(1, -1) + ', seats: ' + got.seats + ', window: ' + got.window; out.classList.toggle('bad', !!bad);
      note.innerHTML = '<p>' + why + '</p>';
      if (!bad && f.kind === 'named' && on.window) goals.done(0); if (!bad && f.kind === 'opt' && !on.seats && !on.window) goals.done(1); if (bad) goals.done(2);
    }
    box.appendChild(seg); box.appendChild(pre);
    box.appendChild(el('div', { class: 'kl-two' }, [form, el('div', { style: 'display:grid;gap:10px;align-content:start' }, [call, out, note, goals])]));
    run();
  });

  /* 2.5: fitting out a carriage */
  KT3D.lab('carriage-fitting-3d', {
    set: 'hall', view: { dist: 11.5, y: 1.3, z: 0.3, pitch: 0.28 },
    actors: {
      tr1: ['track', { x: -2, z: 0 }], tr2: ['track', { x: 0, z: 0 }], tr3: ['track', { x: 2, z: 0 }], tr4: ['track', { x: 4, z: 0 }],
      coach: ['t_coach', { x: 0, z: 0, s: 1.25, tint: 'cream', info: ['The object', 'Created once. Every part of the cascade works on exactly this one.'] }],
      paint: ['bucket', { x: -4.4, z: 1.6, s: 0.8, tag: 'colour', tone: 'teal' }], pw: ['t_water', { x: -4.4, y: 0.4, z: 1.6, s: 0.8, tint: 'teal' }],
      seat: ['t_seat', { x: -3.1, z: 2.3, s: 0.7, tint: 'persimmon', tag: 'seat', tone: 'persimmon' }],
      lamp: ['desk_lamp', { x: -1.8, z: 2.7, s: 0.8, tag: 'lamp', tone: 'mustard' }],
      sign: ['t_card', { x: 3.6, z: 2.4, s: 1.1, tint: 'grey', vis: 0 }],
      bot: ['bot', { x: -4.6, z: -0.3, s: 0.85, ry: 0.5 }]
    },
    scenes: [
      { tab: 'With ..', code: dt`
final coach = Coach()
  ..paint('teal')
  ..add('seat')
  ..add('lamp');`, start: ['A bare coach', 'It has just been created. Three things have to happen to it.'], steps: [
        { t: 'Create the object', p: '<code>Coach()</code> makes a new coach. It has no name yet.', line: [1], do: { coach: { tag: 'Coach()', tone: 'dark', idle: 'bob' } } },
        { t: '..paint', p: 'The coach gets its colour. What <code>paint</code> gives back is ignored, and the coach goes on to the next line.', line: [2], do: { paint: { x: -1.2, y: 1.9, z: 0.7, rz: -1.9, hop: 0.8, tag: '' }, pw: { vis: 0 }, coach: { tint: 'teal', idle: '' }, bot: { x: -2.6, arm: [0, 2.2] } } },
        { t: '..add, on the same coach', p: 'Nobody has to say its name again.', line: [3], do: { paint: { vis: 0 }, seat: { x: -0.3, y: 0.6, z: 0, s: 0.4, hop: 1.6, tag: '' }, bot: { arm: [0, 1.2] } } },
        { t: 'And once more', p: 'A cascade can be as long as you like.', line: [4], do: { lamp: { x: 0.5, y: 0.7, z: 0, s: 0.4, hop: 1.8, tag: '' } } },
        { t: 'The value is the coach', p: 'At the end stands the object from the first line. That is what gets the name <code>coach</code>.', line: [1], do: { coach: { x: 2.4, tag: 'coach', tone: 'teal' }, seat: { x: 2.1, vis: 0 }, lamp: { x: 2.9, vis: 0 }, bot: { x: 0.2, arm: [2.3, 2.3], eye: 'green' } } }
      ] },
      { tab: 'With a single dot', code: dt`
final coach = Coach().paint('teal');
coach.add('seat');`, start: ['One dot is missing', 'The same start, but with <code>.</code> in place of <code>..</code>'], steps: [
        { t: 'The coach is painted', p: 'So far, no difference.', line: [1], do: { paint: { x: -1.2, y: 1.9, z: 0.7, rz: -1.9, hop: 0.8, tag: '' }, pw: { vis: 0 }, coach: { tint: 'teal' }, bot: { x: -2.6, arm: [0, 2.2] } } },
        { t: 'But the name gets the result of the call', p: '<code>paint</code> gives back nothing (<code>void</code>). The coach rolls away, and nobody knows its name.', line: [1], do: { paint: { vis: 0 }, coach: { x: 7.5, vis: 0 }, sign: { vis: 1, x: 0, z: 0.4, tag: 'coach = nothing', tone: 'red' }, bot: { arm: [0, 0], look: 0.6 } } },
        { t: 'The next line cannot work', p: 'There is nothing here that a seat could go into.', line: [2], do: { seat: { x: -0.2, y: 0.7, z: 0.4, hop: 1.2, idle: 'shake', tag: 'seat' }, bot: { arm: [2.4, 2.4], eye: 'red' } }, pop: ['red', "This expression has type 'void' and can't be used", 'Two dots keep the object. One dot gives you the result of the call.', 0, 'With two dots'] }
      ] }
    ]
  });

  /* 2.6: the emergency brake */
  KT3D.lab('emergency-brake-3d', {
    set: 'station', view: { dist: 13.5, y: 1.2, z: 0.4, pitch: 0.27 },
    actors: {
      a1: ['track', { x: -4, z: 0.6 }], a2: ['track', { x: -2, z: 0.6 }], a3: ['track', { x: 0, z: 0.6 }], a4: ['track', { x: 2, z: 0.6 }], a5: ['track', { x: 4, z: 0.6 }],
      stop: ['buffer_stop', { x: 5.2, z: 0.6, ry: 3.14, info: ['The end of the line', 'If nobody catches the exception, the program ends here.'] }],
      loco: ['t_loco', { x: -4.1, z: 0.6, tint: 'teal', tag: 'load()', tone: 'teal', info: ['The normal way', 'Line after line, until return.'] }],
      tree: ['tree', { x: 2.0, z: 0.6, rz: -1.45, s: 0.8, vis: 0, y: 0.4, info: ['Something unexpected', 'An exception: the work cannot go on as planned.'] }],
      sig: ['signal', { x: 1.0, z: -0.6 }], red: ['t_light', { x: 1.0, y: 2.38, z: -0.46, s: 1, tint: 'dark' }], grn: ['t_light', { x: 1.0, y: 2.02, z: -0.46, s: 1, tint: 'green' }],
      guard: ['guard', { x: -2.0, z: 2.5, s: 1.0, tag: 'on TooHeavy', tone: 'plum', info: ['catch', 'Waits beside the track for one kind of exception.'] }],
      flag: ['t_flag', { x: -1.5, z: 2.4, s: 0.9, tint: 'red', vis: 0 }],
      broom: ['bot', { x: 4.6, z: 2.4, s: 0.8, ry: -0.4, tag: 'finally', tone: 'mustard', info: ['finally', 'Comes at the end, whatever happened.'] }]
    },
    scenes: [
      { tab: 'All clear', code: dt`
try {
  load(12);
  print('loaded');
} on TooHeavy {
  print('too heavy');
} finally {
  print('doors closed');
}`, start: ['The normal way', 'The track is free. What do <code>catch</code> and <code>finally</code> do then?'], steps: [
        { t: 'try runs like any other code', p: 'Nothing is thrown, so the train just drives on.', line: [1, 2], do: { loco: { x: -0.6 } } },
        { t: 'To the end of the block', p: 'The next line runs too.', line: [3], out: 'loaded', do: { loco: { x: 2.2 } } },
        { t: 'Nobody needs the guard', p: 'The <code>on</code> block is skipped.', line: [4], do: { guard: { idle: 'nod' } } },
        { t: 'finally comes anyway', p: 'Whatever happened before, the doors are closed.', line: [6, 7], out: 'doors closed', do: { guard: { idle: '' }, broom: { x: 3.6, z: 1.6, arm: [1.6, 1.6] } } }
      ] },
      { tab: 'Caught', code: dt`
try {
  load(40);
  print('loaded');
} on TooHeavy {
  print('too heavy');
} finally {
  print('doors closed');
}`, start: ['Something on the track', 'This time the load is too heavy.'], steps: [
        { t: 'load throws', p: 'It cannot do its job. The emergency brake stops everything on the spot.', line: [2], do: { tree: { vis: 1 }, loco: { x: -0.4, idle: 'shake' }, red: { tint: 'red' }, grn: { tint: 'dark' } } },
        { t: 'The rest of try is skipped', p: '<code>print(\'loaded\')</code> never happens. Dart now looks for somebody who can deal with this.', line: [3], do: { loco: { idle: '' } } },
        { t: 'The guard knows this one', p: '<code>on TooHeavy</code> fits, so this block runs. The exception is dealt with.', line: [4, 5], out: 'too heavy', do: { guard: { x: -0.6, z: 1.9 }, flag: { vis: 1, x: 0, z: 1.9 }, tree: { x: 3.6, z: 3.2, hop: 1, vis: 0 } } },
        { t: 'And finally', p: 'The doors are closed in this case too. After the block the program goes on normally.', line: [6, 7], out: 'doors closed', do: { broom: { x: 3.2, z: 1.7, arm: [1.6, 1.6] }, red: { tint: 'dark' }, grn: { tint: 'green' }, flag: { vis: 0 }, loco: { x: 1.4 } } }
      ] },
      { tab: 'Not caught', code: dt`
try {
  load(-1);
  print('loaded');
} on TooHeavy {
  print('too heavy');
} finally {
  print('doors closed');
}`, set: { guard: { tag: 'on TooHeavy' } }, start: ['The wrong guard', '<code>load(-1)</code> throws an <code>ArgumentError</code>, not a <code>TooHeavy</code>.'], steps: [
        { t: 'load throws', p: 'Another kind of trouble this time.', line: [2], do: { loco: { x: -0.4, idle: 'shake', tag: 'ArgumentError', tone: 'red' }, red: { tint: 'red' }, grn: { tint: 'dark' } } },
        { t: 'The guard waves it through', p: 'This guard only knows <code>TooHeavy</code>, so that block is skipped.', line: [4], do: { guard: { idle: 'nod' }, loco: { idle: '', x: 1.0 } } },
        { t: 'finally still runs', p: 'On the way out, the doors are closed.', line: [6, 7], out: 'doors closed', do: { guard: { idle: '' }, broom: { x: 3.4, z: 1.8, arm: [1.6, 1.6] }, loco: { x: 2.4 } } },
        { t: 'Then the end of the line', p: 'Nobody further up catches it either, so the program ends with a message.', do: { loco: { x: 3.9, idle: 'shake' }, stop: { idle: 'shake' }, broom: { arm: [2.4, 2.4], eye: 'red' } }, pop: ['red', 'Unhandled exception: Invalid argument(s)', 'An <code>Error</code> like this one points at a mistake in the program. Repair the call instead of catching it.', 1, 'Show one that is caught'] }
      ] }
    ]
  });

  KTINFO.sheet('who-sees-what', {
    title: 'Who can see what?', c: 'plum', sub: 'In Dart the border runs around the file. A name with an underscore stays inside.',
    blocks: [
      { cols: [
        { code: "// safe.dart\nconst _code = '1234';\n\nclass Safe {\n  int _tries = 0;\n  bool open(String c) {\n    _tries++;\n    return c == _code;\n  }\n}\n\nvoid reset(Safe s) => s._tries = 0;", title: 'Inside the file: everything', marks: [[2, 'A private constant.'], [5, 'A private field.'], [12, 'Another function in the same file may use it. The class is no border.']], c: 'teal' },
        { code: "// main.dart\nimport 'safe.dart';\n\nvoid main() {\n  final s = Safe();\n  s.open('0000');\n  reset(s);\n  s._tries;\n  _code;\n}", title: 'From another file: only the rest', marks: [[6, 'Public, so it works.'], [8, 'Does not exist here: an error.'], [9, 'Neither does this one.']], c: 'persimmon' }
      ] },
      { title: 'Four ways to import', cards: [
        { op: 'import', c: 'teal', title: 'Everything', code: "import 'dart:math';", res: '`max(1, 2)`' }, { op: 'show', c: 'lake', title: 'Only these', code: "import 'dart:math' show max;", res: '`max` yes, `sqrt` no' },
        { op: 'hide', c: 'mustard', title: 'All but these', code: "import 'dart:math' hide max;", res: '`sqrt` yes, `max` no' }, { op: 'as', c: 'plum', title: 'With a prefix', code: "import 'dart:math' as math;", res: '`math.max(1, 2)`' }
      ], n: 2 },
      { cols: [
        { table: [['`dart:math`', 'comes with Dart'], ["`package:http/http.dart`", 'from a package'], ["`tickets.dart`", 'your file, next to this one']], head: ['Address', 'Where it is'], title: 'Three kinds of address', c: 'lake' },
        { list: [['`export`', 'passes on names from another file'], ['`part`', 'splits one library over several files, private names included'], ['`dart:core`', 'always imported']], title: 'Good to know', c: 'moss' }
      ] },
      { note: 'Start with an underscore. Take it away when another file really needs the name.' }
    ]
  });
})();
