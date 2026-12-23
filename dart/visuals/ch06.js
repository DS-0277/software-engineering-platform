/* Chapter 6: Records and Patterns */
(function () {
  'use strict';
  /* 6.1 */
  KT3D.lab('bundled-parcel-3d', {
    set: 'station', view: { dist: 11.5, y: 1.3, z: 0.5, pitch: 0.26 },
    actors: {
      table: ['table', { x: -2.2, z: 0, s: 1.1 }], city: ['t_card', { x: -2.8, y: 1.0, z: 0.1, s: 1.0, tint: 'teal', tag: "'Oslo'", tone: 'teal' }], min: ['clock', { x: -1.6, y: 1.0, z: 0.1, s: 0.7, tag: '495', tone: 'mustard' }],
      box: ['t_parcel', { x: 1.0, z: 0.2, s: 1.15, tint: 'plum', vis: 0, tag: 'record', tone: 'plum', info: ['(String, int)', 'Two values, one bundle. Each keeps its own type.'] }],
      box2: ['t_parcel', { x: 3.4, z: 0.2, s: 1.15, tint: 'plum', vis: 0 }],
      slot: ['turnstile', { x: 1.0, z: -0.8, s: 0.9, vis: 0 }],
      bot: ['bot', { x: -4.4, z: 1.0, s: 0.85, ry: 0.4, info: ['nextTrain()', 'A function has only one hand for its result.'] }], ann: ['ann', { x: 3.6, z: 1.4, s: 0.9, ry: -0.5, tag: 'main()', tone: 'dark' }]
    },
    scenes: [
      { tab: 'Two results', code: dt`
(String, int) nextTrain() {
  return ('Oslo', 495);
}

void main() {
  final t = nextTrain();
  print(t.$1);
  print(t.$2);
  print(t);
}`, start: ['Two things, one return', 'The function wants to give back a city and a minute. But it can return only one value.'], steps: [
        { t: 'Bundle them', p: 'Parentheses make one value out of two.', line: [2], do: { city: { x: 0.8, y: 1.2, z: 0.2, s: 0.5, hop: 0.9, vis: 0 }, min: { x: 1.2, y: 1.2, z: 0.2, s: 0.4, hop: 0.9, vis: 0 }, box: { vis: 1, tag: "('Oslo', 495)" }, bot: { x: -0.6, z: 1.1, arm: [0, 1.4] } } },
        { t: 'Hand it over', p: 'One value goes to the caller.', line: [6], do: { box: { x: 2.4, z: 0.9, hop: 0.6 }, bot: { arm: [0, 0] }, ann: { arm: [1.2, 0] } } },
        { t: 'Look at the first part', p: 'Still a <code>String</code>. A list would have forgotten that.', line: [7], out: 'Oslo', do: { city: { vis: 1, x: 2.0, y: 1.7, z: 0.9, s: 0.9, hop: 0.5 } } },
        { t: 'And the second', p: 'Still an <code>int</code>.', line: [8], out: '495', do: { min: { vis: 1, x: 3.0, y: 1.7, z: 0.9, s: 0.65, hop: 0.5 } } },
        { t: 'Or all of it', p: 'A record can print itself.', line: [9], out: '(Oslo, 495)', do: { city: { vis: 0 }, min: { vis: 0 }, box: { idle: 'nod' } } }
      ] },
      { tab: 'Equal?', code: dt`
void main() {
  final a = (city: 'Oslo', minute: 495);
  final b = (minute: 495, city: 'Oslo');
  print(a == b);
  a.minute = 500;
}`, loose: true, set: { city: { vis: 0 }, min: { vis: 0 }, table: { vis: 0 }, box: { vis: 1, x: -1.4, tag: 'a', tone: 'plum' }, box2: { x: 1.4 } }, start: ['A record with names', 'The parts are called <code>city</code> and <code>minute</code>.'], steps: [
        { t: 'A second one', p: 'Packed in another order. With names, that does not matter.', line: [3], do: { box2: { vis: 1, tag: 'b', tone: 'teal', hop: 0.8 } } },
        { t: 'Compare', p: 'Not the same bundle, but the same content. For a class you would have to write this yourself.', line: [4], out: 'true', do: { box: { x: -0.7, idle: 'nod' }, box2: { x: 0.8, idle: 'nod' }, bot: { x: -2.6, z: 1.2, eye: 'green', arm: [2.2, 2.2] } } },
        { t: 'Change a part', p: 'The bundle is sealed. There is no way in.', line: [5], do: { box: { idle: 'shake' }, box2: { idle: '' }, bot: { eye: 'red', arm: [0, 1.6] } }, pop: ['red', "The setter 'minute' isn't defined", 'Make a new record with the new value. The old one stays as it is.', 0, 'Bundle again'] }
      ] }
    ]
  });

  /* 6.2 */
  KTLAB.custom('unpack-it', function (box) {
    var J = [
      { v: "('Oslo', 495)", want: 'city = Oslo, minute = 495', opts: [['final (city, minute) = t;', 1, 'The pattern looks like the value, with names where the parts are.'], ['final [city, minute] = t;', 0, 'Square brackets are for lists. <code>t</code> is a record.'], ['final city, minute = t;', 0, 'Without parentheses there is no pattern, only two variables.']] },
      { v: '(city: \'Oslo\', minute: 495)', want: 'city = Oslo, minute = 495', opts: [['final (city, minute) = t;', 0, 'These would be parts without names. The compiler refuses: the shapes differ.'], ['final (:city, :minute) = t;', 1, 'The colon says: the field of the same name.'], ['final {city, minute} = t;', 0, 'Curly braces are for maps, and they need keys.']] },
      { v: '(1, 2, 3)', want: 'only the middle: b = 2', opts: [['final (_, b, _) = t;', 1, 'Each part gets its place, and two of them are ignored.'], ['final (b) = t;', 0, 'These are just parentheses around a name. <code>b</code> would be the whole record.'], ['final (..., b, ...) = t;', 0, '<code>...</code> exists only in list patterns.']] },
      { v: "['Oslo', 'Voss', 'Bergen']", want: 'first = Oslo, last = Bergen', opts: [['final [first, last] = t;', 0, 'It compiles, and then it throws: the list has three elements, not two.'], ['final [first, ..., last] = t;', 1, 'Any number of elements may stand between them, also none.'], ['final (first, _, last) = t;', 0, 'Round parentheses are for records.']] },
      { v: "{'name': 'Ada', 'age': 36}", want: 'name = Ada', opts: [["final {'name': name} = t;", 1, 'Name the key. The others do not matter.'], ['final {name} = t;', 0, 'This would be a set, and there are no set patterns.'], ["final (name: name) = t;", 0, 'A map is not a record. Keys are looked up while running.']] },
      { v: "Train('Comet', 4)", want: 'coaches = 4', opts: [['final Train(coaches) = t;', 0, 'The parts of an object have names, so the getter must be named.'], ['final Train(:coaches) = t;', 1, 'It calls the getter <code>coaches</code>. The name is not needed, so it is left out.'], ['final {coaches} = t;', 0, 'Curly braces are for maps.']] }
    ], at = 0, right = 0, tried = 0;
    var card = el('div', { style: 'display:grid;gap:12px' }), bar = el('div', { class: 'kl-card' });
    box.appendChild(bar); box.appendChild(card);
    function show() {
      bar.innerHTML = '<p><b>Parcel ' + Math.min(at + 1, J.length) + ' of ' + J.length + '.</b> Opened at the first try: ' + right + '.</p>';
      card.innerHTML = '';
      if (at >= J.length) { card.appendChild(el('div', { class: 'kl-card', html: '<p><b>All parcels are open.</b> Round for records, square for lists, curly with keys for maps, and a class name for objects.</p>' })); card.appendChild(KTLAB.btn('Start again', function () { at = right = 0; show(); }, 'run')); return; }
      var j = J[at], pre = el('pre', { class: 'kl-code' }), note = el('div', { class: 'kl-card', html: '<p>Which pattern opens it?</p>' });
      tried = 0; pre.innerHTML = window.highlightCode('final t = ' + j.v + ';\n\n// wanted: ' + j.want, 'dart'); card.appendChild(pre);
      j.opts.forEach(function (o) {
        var b = KTLAB.btn(o[0], function () {
          tried++; note.innerHTML = '<p><b>' + (o[1] ? 'Open. ' : 'It stays closed. ') + '</b>' + o[2] + '</p>'; note.style.borderLeft = '6px solid ' + (o[1] ? '#5f7d4a' : '#a83422');
          if (o[1]) { if (tried === 1) right++; [].forEach.call(card.querySelectorAll('button'), function (x) { x.disabled = true; }); note.appendChild(KTLAB.btn('Next parcel', function () { at++; show(); }, 'run')); } else b.disabled = true;
        });
        b.style.fontFamily = "'JetBrains Mono',monospace"; b.style.textAlign = 'left'; b.style.whiteSpace = 'pre-wrap'; card.appendChild(b);
      });
      card.appendChild(note);
    }
    show();
  });

  KTINFO.sheet('switch-forms', {
    title: 'Two kinds of switch', c: 'moss', sub: 'The same patterns, once as steps and once as a value.',
    blocks: [
      { pair: [{ title: 'The statement does something', rows: [['switch (day) {\n  case \'sat\' || \'sun\':\n    print(\'late\');\n    openAt(10);\n  case \'mon\':\n    print(\'closed\');\n  default:\n    openAt(7);\n}', '']] }, { title: 'The expression is a value', rows: [['final hour = switch (day) {\n  \'sat\' || \'sun\' => 10,\n  \'mon\' => null,\n  _ => 7,\n};', '']] }] },
      { table: [['Between case and body', '`case … :`', '`… =>`'], ['Everything else', '`default:` or `case _:`', '`_ =>`'], ['Between the cases', 'nothing', 'a comma'], ['Must be complete', 'for enums, `bool` and sealed types', 'always'], ['Several lines in one case', '✓', '✕ one expression'], ['Falls through', '✕ never', '✕ never']], head: ['', 'Statement', 'Expression'], title: 'Side by side', c: 'moss' },
      { cols: [
        { flow: [['The value arrives', '`switch (95)`'], ['Try the first case', '`>= 90`'], ['It fits: done', 'nothing below is looked at']], title: 'From top to bottom', c: 'mustard' },
        { code: 'switch ((free, closed)) {\n  (true, true) => \'go\',\n  (true, false) => \'doors!\',\n  (false, _) => \'wait\',\n}', title: 'Two questions, one table', marks: [[1, 'A record joins both values.'], [2, 'One line for each combination.'], [4, '`_`: the second value does not matter here.']] }
      ] },
      { note: 'Special cases first, wide cases last. The first match wins.' }
    ]
  });

  KTINFO.sheet('pattern-guide', {
    title: 'A field guide to patterns', c: 'rose', sub: 'What each one fits, and what it takes along.',
    blocks: [
      { title: 'They ask a question', cards: [
        { op: 'constant', c: 'persimmon', title: 'Exactly this', code: "case 0:\ncase 'monday':\ncase .stop:", text: 'Fits only an equal value.' },
        { op: 'comparison', c: 'persimmon', title: 'A range', code: 'case > 8:\ncase >= 1 && <= 99:', text: 'With `<`, `<=`, `>`, `>=`, `==` and `!=`.' },
        { op: 'or', c: 'persimmon', title: 'One of these', code: "case 'sat' || 'sun':", text: 'Both sides must bind the same names.' },
        { op: 'type', c: 'persimmon', title: 'This type', code: 'case int n:\ncase String _:', text: 'Checks, then names it or not.' }
      ] },
      { title: 'They take something along', cards: [
        { op: 'variable', c: 'teal', title: 'Any value, named', code: 'case final x:\ncase (var a, var b):', text: 'Fits always.' },
        { op: 'null check', c: 'teal', title: 'Not null, named', code: 'case final x?:', text: 'And `x` loses its question mark.' },
        { op: 'wildcard', c: 'teal', title: 'Something, whatever', code: 'case (_, final b):', text: 'Fits always, keeps nothing.' }
      ] },
      { title: 'They look inside', table: [['record', '`(a, b)` `(:name, age: 3)`', 'exactly this shape'], ['list', '`[a, b]` `[first, ...]`', 'the length must fit'], ['map', "`{'name': n}`", 'these keys, others may exist'], ['object', '`Train(coaches: > 8)`', 'the type and its getters']], head: ['Kind', 'Looks like', 'Fits'], c: 'plum' },
      { cols: [
        { strip: [['`x!`', 'throws if it is null'], ['`x as int`', 'throws if the type is wrong'], ['`final (a, b) = v`', 'has to fit, or it throws']], title: 'They insist', bad: true },
        { path: [['A bare name after case?', 'it is a constant', '`case limit:` compares', 'mustard'], ['You want to bind it?', 'write `final`', '`case final limit:`', 'teal'], ['A condition is left over?', 'add `when`', '`case int n when n.isEven:`', 'plum']], title: 'Easy to mix up' }
      ] },
      { note: 'All of them can be put into each other, as deep as your data goes.' }
    ]
  });

  /* 6.5 */
  KT3D.lab('sorting-office-3d', {
    set: 'yard', view: { dist: 13.5, y: 1.35, z: 0.6, pitch: 0.3 },
    actors: {
      belt: ['belt', { x: -2.8, z: 0.2, s: 1.0 }], p1: ['t_parcel', { x: -5.4, y: 0, z: 2.0, s: 0.75, tint: 'teal', tag: '3 kg, Oslo', tone: 'teal' }], p2: ['t_parcel', { x: -4.2, y: 0, z: 2.5, s: 1.15, tint: 'persimmon', tag: '30 kg, Oslo', tone: 'persimmon' }], p3: ['t_parcel', { x: -2.9, y: 0, z: 2.6, s: 0.8, tint: 'grey', tag: '30 kg, null', tone: 'grey' }],
      gate: ['gate', { x: -1.0, z: 0.2, s: 1.0, tag: 'switch (p)', tone: 'plum', info: ['The patterns', 'Asked from top to bottom. The first that fits decides.'] }],
      help: ['desk', { x: 2.2, z: 2.3, s: 0.9, tag: 'help desk', tone: 'grey' }], heavy: ['flatcar', { x: 3.7, z: -0.7, s: 0.8, tag: 'heavy', tone: 'persimmon' }], south: ['basket', { x: 4.6, z: 1.6, s: 1.5, tag: 'south', tone: 'teal' }],
      bot: ['bot', { x: 0.9, z: -0.6, s: 0.8, ry: 0.4 }]
    },
    scenes: [
      { tab: 'In good order', code: dt`
class Parcel(final int kilos, final String? city);

String belt(Parcel p) => switch (p) {
  Parcel(city: null) => 'help desk',
  Parcel(kilos: > 20) => 'heavy',
  Parcel(city: 'Oslo' || 'Voss') => 'south',
  _ => 'north',
};

void main() {
  print(belt(Parcel(3, 'Oslo')));
  print(belt(Parcel(30, 'Oslo')));
  print(belt(Parcel(30, null)));
}`, start: ['Three parcels', 'Nobody opens them. The patterns look at the getters <code>city</code> and <code>kilos</code>.'], steps: [
        { t: 'The first parcel', p: 'Has an address. Not heavy. The city is Oslo: the third line fits.', line: [6, 11], out: 'south', do: { p1: { x: 4.6, y: 0.35, z: 1.6, s: 0.6, hop: 1.6 }, bot: { look: 0.4 } } },
        { t: 'The heavy one', p: 'Also to Oslo, but the question about the weight comes earlier.', line: [5, 12], out: 'heavy', do: { p2: { x: 3.7, y: 0.6, z: -0.7, s: 0.9, hop: 1.6 } } },
        { t: 'Without an address', p: 'Just as heavy. But <code>city: null</code> stands at the very top.', line: [4, 13], out: 'help desk', do: { p3: { x: 2.2, y: 0.85, z: 2.3, s: 0.6, hop: 1.4 }, bot: { arm: [2.2, 2.2], eye: 'green' } } }
      ] },
      { tab: 'In bad order', code: dt`
class Parcel(final int kilos, final String? city);

String belt(Parcel p) => switch (p) {
  Parcel(kilos: > 20) => 'heavy',
  Parcel(city: 'Oslo' || 'Voss') => 'south',
  Parcel(city: null) => 'help desk',
  _ => 'north',
};

void main() {
  print(belt(Parcel(30, null)));
}`, set: { p1: { vis: 0 }, p2: { vis: 0 } }, start: ['Two lines have swapped places', 'Now the weight is asked first.'], steps: [
        { t: 'Onto the train', p: 'More than 20 kilos: the first line fits, and nobody asks any further.', line: [4, 11], out: 'heavy', do: { p3: { x: 3.7, y: 0.6, z: -0.7, s: 0.7, hop: 1.6 } } },
        { t: 'And where to?', p: 'The train leaves with a parcel that has no address. The code is valid, the order is wrong.', line: [4, 6], do: { p3: { idle: 'shake' }, bot: { arm: [2.4, 2.4], eye: 'red' } }, pop: ['red', 'Lost on the way', 'The first match wins. Put the special case above the wide one.', 0, 'In good order'] }
      ] }
    ]
  });

  /* 6.6 */
  KTLAB.custom('missing-case', function (box) {
    var KIND = [['Card', 'Card(:final number)', "'card $number'"], ['Cash', 'Cash()', "'cash'"], ['Voucher', 'Voucher(:final cents)', "'voucher $cents'"], ['Invoice', 'Invoice()', "'invoice'"]];
    var fam = 3, sealed = true, wild = false, have = { Card: 1, Cash: 1 }, pre = el('pre', { class: 'kl-code' }), out = el('pre', { class: 'kl-out' }), note = el('div', { class: 'kl-card' }), r1 = el('div', { class: 'kl-row' }), r2 = el('div', { class: 'kl-row' });
    var goals = KTLAB.goals(['Make the switch complete, without <code>_</code>', 'Then let the family grow and repair it', 'Take away <code>sealed</code> and see what is lost']);
    var done1 = false;
    function run() {
      r1.innerHTML = ''; r2.innerHTML = '';
      KIND.slice(0, fam).forEach(function (k) { r1.appendChild(KTLAB.btn((have[k[0]] ? '− ' : '+ ') + 'case ' + k[0], function () { have[k[0]] = !have[k[0]]; run(); })); });
      r1.appendChild(KTLAB.btn((wild ? '− ' : '+ ') + 'case _', function () { wild = !wild; run(); }));
      r2.appendChild(KTLAB.btn(fam === 3 ? 'New kind: Invoice' : 'Remove Invoice', function () { fam = fam === 3 ? 4 : 3; if (fam === 3) have.Invoice = 0; run(); }, 'run'));
      r2.appendChild(KTLAB.btn(sealed ? 'Take away sealed' : 'Make it sealed', function () { sealed = !sealed; run(); }));
      var ks = KIND.slice(0, fam), miss = ks.filter(function (k) { return !have[k[0]]; });
      pre.innerHTML = window.highlightCode((sealed ? 'sealed' : 'abstract') + ' class Payment {}\nclass Card(final String number) extends Payment;\nclass Cash extends Payment {}\nclass Voucher(final int cents) extends Payment;\n' + (fam === 4 ? 'class Invoice extends Payment {}\n' : '') + '\nString describe(Payment p) => switch (p) {\n' + ks.filter(function (k) { return have[k[0]]; }).map(function (k) { return '  ' + k[1] + ' => ' + k[2] + ',\n'; }).join('') + (wild ? "  _ => 'something',\n" : '') + '};', 'dart');
      var bad = !wild && (!sealed || miss.length);
      out.classList.toggle('bad', !!bad);
      out.textContent = !bad ? 'Compiles.' : "Error: The type 'Payment' is not exhaustively matched by the switch cases since it doesn't match '" + (sealed ? miss[0][0] : 'Payment') + "()'.";
      var t;
      if (!sealed && !wild) t = 'Without <code>sealed</code>, anybody may add a child in another file. So the compiler can never be sure, and it always wants <code>_</code>.';
      else if (!sealed) t = 'It compiles, but from now on nobody tells you when a kind is missing.';
      else if (wild && miss.length) t = '<b>Careful.</b> ' + miss.map(function (k) { return k[0]; }).join(' and ') + ' ends up as "something", and the compiler is silent.';
      else if (wild) t = 'All kinds are there, so <code>_</code> is not needed. It would only hide the next one.';
      else if (miss.length) t = 'The compiler names the kind that is missing. In a large project it does this at every single switch.';
      else t = 'Complete, and checked. No default, no gap.';
      note.innerHTML = '<p>' + t + '</p>';
      if (sealed && !wild && !miss.length) { if (fam === 3) { goals.done(0); done1 = true; } else { goals.done(0); goals.done(1); } }
      if (!sealed) goals.done(2);
    }
    box.appendChild(el('div', { class: 'kl-two' }, [pre, el('div', { style: 'display:grid;gap:12px;align-content:start' }, [r1, r2, out, note, goals])])); run();
  });

  /* 6.7 */
  KTLAB.custom('json-matcher', function (box) {
    var J = [["{'user': {'name': 'Ada', 'age': 36}}", { user: { name: 'Ada', age: 36 } }], ["{'user': {'name': 'Ben', 'age': '36'}}", { user: { name: 'Ben', age: '36' } }], ["{'user': {'name': 'Kim', 'age': 12}}", { user: { name: 'Kim', age: 12 } }], ["{'user': {'name': 'Eli'}}", { user: { name: 'Eli' } }], ["{'user': null}", { user: null }], ["['Ada', 36]", ['Ada', 36]]];
    var P = [
      ["{'user': _}", [['is a map', M], ["has the key 'user'", K]]],
      ["{'user': {'name': String name}}", [['is a map', M], ["has the key 'user'", K], ["'user' is a map", U], ["'name' is a String", N]]],
      ["{'user': {'name': String name, 'age': int age}}", [['is a map', M], ["has the key 'user'", K], ["'user' is a map", U], ["'name' is a String", N], ["'age' is an int", A]]],
      ["{'user': {'name': String name, 'age': int age}} when age >= 18", [['is a map', M], ["has the key 'user'", K], ["'user' is a map", U], ["'name' is a String", N], ["'age' is an int", A], ['when age >= 18', function (j) { return j.user.age >= 18; }]]]
    ];
    function M(j) { return !Array.isArray(j); } function K(j) { return 'user' in j; } function U(j) { return !!j.user; } function N(j) { return typeof j.user.name === 'string'; } function A(j) { return typeof j.user.age === 'number'; }
    var ji = 0, pi = 2, r1 = el('div', { style: 'display:grid;gap:6px' }), r2 = el('div', { style: 'display:grid;gap:6px' }), pre = el('pre', { class: 'kl-code' }), list = el('div', { class: 'kl-card' }), out = el('pre', { class: 'kl-out' }), goals = KTLAB.goals(['Find a pattern that fits only Ada', 'Let Ben fail because of a type', 'Let Kim fail only at the guard']);
    function pick(host, items, cur, set) { host.innerHTML = ''; items.forEach(function (x, i) { var b = KTLAB.btn(x[0], function () { set(i); run(); }, ''); if (i === cur) { b.style.background = '#146b66'; b.style.color = '#fff6e6'; } b.style.fontFamily = "'JetBrains Mono',monospace"; b.style.textAlign = 'left'; b.style.whiteSpace = 'pre-wrap'; b.style.fontSize = '12.5px'; host.appendChild(b); }); }
    function run() {
      pick(r1, J, ji, function (i) { ji = i; }); pick(r2, P, pi, function (i) { pi = i; });
      pre.innerHTML = window.highlightCode('final json = ' + J[ji][0] + ';\nif (json case ' + P[pi][0] + ') {\n  print(\'fits\');\n} else {\n  print(\'does not fit\');\n}', 'dart');
      var j = J[ji][1], ok = true, failed = -1, h = '';
      P[pi][1].forEach(function (c, i) { if (!ok) { h += '<li style="opacity:.55">' + c[0] + ' (not asked)</li>'; return; } ok = !!c[1](j); if (!ok) failed = i; h += '<li><b style="color:' + (ok ? '#3f6b2c' : '#a83422') + '">' + (ok ? '✓' : '✕') + '</b> ' + c[0] + '</li>'; });
      list.innerHTML = '<ul style="list-style:none;padding:0;margin:0;display:grid;gap:6px">' + h + '</ul>';
      out.classList.toggle('bad', !ok); out.textContent = ok ? 'fits' : 'does not fit';
      if (pi === 3) goals.done(0); if (ji === 1 && !ok && failed === 4) goals.done(1); if (ji === 2 && failed === 5) goals.done(2);
    }
    box.appendChild(el('div', { class: 'kl-two' }, [el('div', { style: 'display:grid;gap:12px;align-content:start' }, [el('b', { text: 'The data' }), r1, el('b', { text: 'The pattern' }), r2]), el('div', { style: 'display:grid;gap:12px;align-content:start' }, [pre, list, out, goals])])); run();
  });
})();
