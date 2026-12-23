/* Chapter 3: Null Safety */
(function () {
  'use strict';
  KTINFO.sheet('nullable-map', {
    title: 'With or without a question mark', c: 'teal', sub: 'One character in the type decides whether a value may be missing.',
    blocks: [
      { pair: [
        { title: '`String` always holds text', c: 'teal', text: 'Use it straight away. No checks.', rows: [["String city = 'Oslo';", 'fine'], ['String city = null;', 'does not compile', true], ['city.length', 'always works']] },
        { title: '`String?` holds text or `null`', c: 'persimmon', text: 'Decide first what happens when there is nothing.', rows: [['String? note = null;', 'fine'], ['note.length', 'does not compile', true], ['note?.length', 'a number or `null`']] }
      ] },
      { title: 'It is missing. What now?', cards: [
        { op: '?.', c: 'teal', title: 'Go on only if…', text: 'The whole chain is skipped for null.', code: 'note?.trim().length', res: '`null` stays `null`' },
        { op: '??', c: 'lake', title: 'Use a spare', text: 'The right side counts when the left is null.', code: "note ?? 'none'", res: "`null` becomes `'none'`" },
        { op: '??=', c: 'moss', title: 'Fill the gap', text: 'Stores a value only if there is none yet.', code: "note ??= 'none';", res: 'an existing note stays' },
        { op: '!= null', c: 'plum', title: 'Check first', text: 'Inside the braces the type has no question mark.', code: 'if (note != null) {\n  note.length;\n}', res: 'nothing runs for `null`' },
        { op: '?x', c: 'mustard', title: 'Leave it out', text: 'Inside a list, set or map.', code: '[1, ?x, 3]', res: '`null` gives `[1, 3]`' },
        { op: '!', c: 'red', title: 'Promise', text: 'You are certain, and the compiler cannot see why.', code: 'note!.length', res: 'the program stops for `null`', bad: true }
      ] },
      { cols: [
        { table: [['`List<String?>`', 'the list is there', 'elements may be missing'], ['`List<String>?`', 'the list may be missing', 'no holes in it'], ['`List<String?>?`', 'the list may be missing', 'and so may its elements'], ['`map[key]`', 'always nullable', 'the key may not exist']], head: ['Type', 'Outside', 'Inside'], title: 'Where does the mark stand?', c: 'teal' },
        { strip: [['Start without `?`', 'Most values are always there.'], ['Is "none" a real answer?', 'Then add it.'], ['Will it come a moment later?', 'Then it is `late`, not `?`.']], title: 'How to choose', c: 'lake' }
      ] },
      { note: 'The question mark is not a problem. It is the compiler telling you where a decision is missing.' }
    ]
  });

  /* 3.2 */
  KT3D.lab('ticket-gate-3d', {
    set: 'station', view: { dist: 12.5, y: 1.25, z: 0.4, pitch: 0.26 },
    actors: {
      g1: ['turnstile', { x: -2.4, z: 0.3, ry: 1.57, tag: 'traveller?.', tone: 'teal', info: ['?.', 'Opens only if there is somebody. For null, everything behind it is skipped.'] }], p1: ['t_paddle', { x: -2.4, z: 0.95, ry: 1.57, tint: 'persimmon' }],
      g2: ['turnstile', { x: 1.0, z: 0.3, ry: 1.57, tag: 'ticket?.', tone: 'teal' }], p2: ['t_paddle', { x: 1.0, z: 0.95, ry: 1.57, tint: 'persimmon' }],
      ada: ['ann', { x: -5.0, z: 0.3, s: 1.15, info: ['The value', 'A traveller, with a ticket or without.'] }],
      tick: ['t_ticket', { x: -4.4, y: 1.1, z: 0.6, s: 0.75, tint: 'mustard' }],
      nobody: ['crate', { x: -5.0, z: 0.3, s: 0.6, vis: 0, tag: 'null', tone: 'grey', info: ['null', 'There is nobody here.'] }],
      desk: ['desk', { x: 4.4, z: -0.4 }], spare: ['t_ticket', { x: 4.2, y: 0.88, z: -0.1, s: 0.75, tint: 'lake', tag: '"any seat"', tone: 'lake', info: ['The right side of ??', 'Looked at only when the left side is null.'] }],
      bot: ['bot', { x: 4.4, z: -1.6, s: 0.85, tag: '??', tone: 'lake', ry: -0.2 }]
    },
    scenes: [
      { tab: 'All there', code: dt`
print(traveller?.ticket?.seat ?? 'any seat');`, start: ['Two gates and a desk', 'A traveller comes with a ticket for seat 12A.'], steps: [
        { t: 'Is there a traveller?', p: 'Yes. The first gate opens, and we ask for the ticket.', line: [1], do: { p1: { ry: 3.0, tint: 'green' }, ada: { x: -0.8 }, tick: { x: -0.2 }, g1: { tone: 'green' } } },
        { t: 'Is there a ticket?', p: 'Yes. The second gate opens too, and we get the seat.', do: { p1: { ry: 1.57, tint: 'persimmon' }, p2: { ry: 3.0, tint: 'green' }, ada: { x: 2.4 }, tick: { x: 3.0, tag: '12A', tone: 'mustard' }, g2: { tone: 'green' } } },
        { t: 'Nobody needs the spare', p: 'Left of <code>??</code> stands a value. The right side is not even looked at.', out: '12A', do: { p2: { ry: 1.57, tint: 'persimmon' }, tick: { y: 1.7 }, bot: { arm: [2.2, 2.2], eye: 'green' } } }
      ] },
      { tab: 'No ticket', code: dt`
print(traveller?.ticket?.seat ?? 'any seat');`, set: { tick: { vis: 0 } }, start: ['Without a ticket', 'The traveller exists. The ticket is null.'], steps: [
        { t: 'The first gate opens', p: 'There is a traveller.', do: { p1: { ry: 3.0, tint: 'green' }, ada: { x: -0.8 }, g1: { tone: 'green' } } },
        { t: 'The second stays shut', p: '<code>ticket</code> is null. <code>.seat</code> is never asked, and the whole chain gives null.', do: { p1: { ry: 1.57, tint: 'persimmon' }, ada: { x: -0.4, tag: 'ticket: null', tone: 'grey' }, g2: { tone: 'red' }, p2: { idle: 'shake' } } },
        { t: '?? hands out the spare', p: 'The left side is null, so the right side counts.', out: 'any seat', do: { p2: { idle: '' }, spare: { x: 0.2, y: 1.2, z: 1.0, hop: 1.4 }, bot: { arm: [1.4, 0] } } }
      ] },
      { tab: 'Nobody at all', code: dt`
print(traveller?.ticket?.seat ?? 'any seat');`, set: { ada: { vis: 0 }, tick: { vis: 0 }, nobody: { vis: 1 } }, start: ['Nobody comes', 'Now <code>traveller</code> itself is null.'], steps: [
        { t: 'It ends at the first gate', p: 'The rest of the chain is skipped in one go. The second gate never hears of it.', do: { nobody: { x: -3.7 }, g1: { tone: 'red' }, p1: { idle: 'shake' } } },
        { t: 'The spare again', p: 'Whatever was missing, the reader of the result gets a proper text.', out: 'any seat', do: { p1: { idle: '' }, spare: { x: -3.0, y: 1.3, z: 1.4, hop: 1.4 }, bot: { arm: [1.4, 0] } } }
      ] },
      { tab: 'Climbing over with !', code: dt`
print(traveller!.ticket!.seat);`, set: { tick: { vis: 0 }, spare: { vis: 0 }, g1: { tag: 'traveller!', tone: 'red' }, g2: { tag: 'ticket!', tone: 'red' }, bot: { tag: '' } }, start: ['No gate, only a promise', 'The traveller has no ticket, but the code says: trust me.'], steps: [
        { t: 'The first promise holds', p: 'There is a traveller.', do: { ada: { x: -0.6, hop: 1.6 } } },
        { t: 'The second does not', p: 'There is no ticket. The program stops here.', do: { ada: { x: 0.6, y: 1.0, hop: 0.6, idle: 'shake' }, bot: { arm: [2.4, 2.4], eye: 'red' } }, pop: ['red', 'Null check operator used on a null value', 'Nobody learns whose ticket was missing. With <code>??</code> you decide what happens.', 1, 'With ?. and ??'] }
      ] }
    ]
  });

  KTLAB.trace('promotion-tracker', {
    code: "String describe(Object? value) {\n  if (value == null) return 'nothing';\n  if (value is int && value > 9) {\n    return 'big number';\n  }\n  if (value is! String) return 'other';\n  final short = value.substring(0, 1);\n  return short.toUpperCase();\n}",
    steps: [
      { line: 1, vars: { 'value is': 'Object?' }, note: 'At the start the compiler knows nothing: anything at all, or null.' },
      { line: 2, vars: { 'value is': 'Object' }, note: 'Null has left the function here. From the next line on, the question mark is gone.' },
      { line: 3, vars: { 'left of &&': 'Object', 'right of &&': 'int' }, note: 'The right side only runs when <code>value is int</code> was true, so <code>value > 9</code> is allowed.' },
      { line: 4, vars: { 'value is': 'int' }, note: 'Inside the braces, <code>value</code> is an <code>int</code>.' },
      { line: 6, vars: { 'value is': 'Object' }, note: 'After the braces that is forgotten: a small number gets here too. Now everything that is not text leaves.' },
      { line: 7, vars: { 'value is': 'String' }, note: 'Only text is left. <code>substring</code> works without a cast and without <code>!</code>.' },
      { line: 8, vars: { 'value is': 'String', short: 'String' }, note: 'Three checks, no conversions. At run time nothing happened to the value at all.' }
    ]
  });

  /* 3.4 */
  KT3D.lab('reserved-seat-3d', {
    set: 'station', view: { dist: 12, y: 1.15, z: 0.6, pitch: 0.26 },
    actors: {
      s1: ['t_seat', { x: -3.2, z: 0.4, s: 1.15, tint: 'teal', info: ['required', 'Taken from the first moment. The doors do not open without this passenger.'] }],
      s2: ['t_seat', { x: 0, z: 0.4, s: 1.15, tint: 'mustard', info: ['late', 'Reserved. Somebody will come. If you look too early, it is empty.'] }],
      s3: ['t_seat', { x: 3.2, z: 0.4, s: 1.15, tint: 'plum', info: ['A question mark', 'It may stay empty, and everybody knows.'] }],
      c1: ['t_card', { x: -3.2, y: 0, z: 1.5, s: 0.9, tint: 'teal', vis: 0 }], c2: ['t_card', { x: 0, y: 0, z: 1.5, s: 0.9, tint: 'mustard', vis: 0 }], c3: ['t_card', { x: 3.2, y: 0, z: 1.5, s: 0.9, tint: 'plum', vis: 0 }],
      ada: ['ann', { x: -5.2, z: 2.4, s: 1.0 }], ben: ['ben', { x: -4.4, z: 3.0, s: 1.0 }],
      guard: ['guard', { x: 5.0, z: 1.8, s: 1.05, ry: -0.5, info: ['Reading the value', 'The guard looks at a seat and wants to know who sits there.'] }]
    },
    scenes: [
      { tab: 'Three seats', code: dt`
class Trip {
  final String driver;
  late String guest;
  String? pet;
  Trip({required this.driver});
}

void main() {
  final trip = Trip(driver: 'Ada');
  print(trip.driver);
  trip.guest = 'Ben';
  print(trip.guest);
  print(trip.pet);
}`, start: ['Three ways not to have a value yet', 'One coach, three seats with three kinds of promise.'], steps: [
        { t: 'required: taken at once', p: 'The constructor asks for a driver. Without one there is no <code>Trip</code>, and the compiler sees to it.', line: [2, 5, 9], do: { ada: { x: -3.2, y: 0.62, z: 0.5, hop: 0.6 }, c1: { vis: 1, tag: 'required driver', tone: 'teal' } } },
        { t: 'late: reserved', p: 'The seat is empty for now. Nobody has to check, because somebody will come before the guard does.', line: [3], do: { c2: { vis: 1, tag: 'late guest', tone: 'mustard' } } },
        { t: 'The question mark: perhaps', p: 'A pet, or no pet. Both are fine. This one starts out as null.', line: [4], do: { c3: { vis: 1, tag: 'String? pet', tone: 'plum' } } },
        { t: 'Reading the driver', p: 'Always there.', line: [10], out: 'Ada', do: { guard: { x: -1.9, z: 2.0 } } },
        { t: 'The guest arrives in time', p: 'First the value, then the reading. That is what <code>late</code> promises.', line: [11, 12], out: 'Ben', do: { ben: { x: 0, y: 0.62, z: 0.5, hop: 1.0 }, guard: { x: 1.3 } } },
        { t: 'The pet', p: 'Empty, and that is an answer. No crash.', line: [13], out: 'null', do: { guard: { x: 4.6 } } }
      ] },
      { tab: 'The guard comes too early', code: dt`
class Trip {
  late String guest;
}

void main() {
  final trip = Trip();
  print(trip.guest);
  trip.guest = 'Ben';
}`, set: { s1: { vis: 0 }, s3: { vis: 0 }, ada: { vis: 0 }, c2: { vis: 1, tag: 'late guest', tone: 'mustard' } }, start: ['Reserved, but empty', 'Two lines have changed places.'], steps: [
        { t: 'The guard looks', p: 'Nobody is there yet. The compiler had believed your promise, so it is only noticed now, while the program runs.', line: [7], out: "Unhandled exception:\nLateInitializationError: Field 'guest' has not been initialized.", do: { guard: { x: 1.3, z: 1.6, idle: 'nod' }, s2: { idle: 'shake' }, c2: { tone: 'red' } }, pop: ['red', 'LateInitializationError', 'If the constructor can take the value, ask for it there with <code>required</code>.', 0, 'Show the other two'] }
      ] },
      { tab: 'late as a lazy value', code: dt`
int count() {
  print('(counting)');
  return 60;
}

class Coach {
  late final int seats = count();
}

void main() {
  final c = Coach();
  print('created');
  print(c.seats);
  print(c.seats);
}`, set: { s1: { vis: 0 }, s3: { vis: 0 }, ada: { vis: 0 }, ben: { x: -3.0, z: 1.0 }, c2: { vis: 1, tag: 'late final seats', tone: 'mustard' } }, start: ['Only when somebody asks', 'Here <code>late</code> has a value on its right side.'], steps: [
        { t: 'Creating costs nothing', p: '<code>count</code> has not been called. The note only says how to find out.', line: [11, 12], out: 'created', do: { s2: { idle: 'bob' } } },
        { t: 'The first question', p: 'Now the work is done, once, and the answer is kept.', line: [13], out: '(counting)\n60', do: { s2: { idle: '' }, guard: { x: 1.4, z: 1.8 }, ben: { x: -1.2, z: 1.2 }, c2: { tag: 'seats = 60', tone: 'green' } } },
        { t: 'The second question', p: 'The answer is there already. Nobody counts again.', line: [14], out: '60', do: { ben: { x: -3.0 }, guard: { idle: 'nod' } } }
      ] }
    ]
  });

  /* 3.5 */
  KTLAB.custom('customs-check', function (box) {
    var DATA = [
      ["{'name': 'Ada', 'age': 36, 'bags': 2}", { name: 'Ada', age: 36, bags: 2 }], ["{'name': 'Ben'}", { name: 'Ben' }], ["{'age': 5, 'bags': 1}", { age: 5, bags: 1 }],
      ["{'name': 'Cleo', 'age': null}", { name: 'Cleo', age: null }], ["{'name': 7, 'bags': 1}", { name: 7, bags: 1 }]
    ];
    var RULE = { name: ['is! String: refuse', "?? '?'", '!'], age: ['as int?', '?? 0', '!'], bags: ['?? 0', 'as int?', '!'] }, v = { name: 2, age: 2, bags: 2 };
    var code = el('pre', { class: 'kl-code' }), rows = el('div', { style: 'display:grid;gap:8px' }), picks = el('div', { style: 'display:grid;gap:8px' });
    var goals = KTLAB.goals(['No parcel stops the program', 'Nobody without a name gets in', 'A missing age stays "unknown" instead of becoming 0']);
    ['name', 'age', 'bags'].forEach(function (k) {
      var s = KTLAB.seg(RULE[k], function (i) { v[k] = i; run(); }, true); s.set(v[k]);
      picks.appendChild(el('div', { class: 'kl-card' }, [el('h4', { text: k }), s]));
    });
    function field(k, d) {
      var x = d[k], none = x === undefined || x === null, text = k === 'name' ? typeof x === 'string' : typeof x === 'number', r = v[k];
      if (r === 2) return none ? { crash: 'Null check operator used on a null value' } : text ? { v: x } : { crash: "type 'int' is not a subtype of type 'String'" };
      if (k === 'name') return r === 0 ? (text ? { v: x } : { refuse: 1 }) : none ? { v: '?' } : text ? { v: x } : { crash: "type 'int' is not a subtype of type 'String'" };
      if (k === 'age') return none ? { v: r === 0 ? 'null' : 0 } : { v: x };
      return none ? { v: r === 0 ? 0 : 'null' } : { v: x };
    }
    function run() {
      var T = { name: v.name === 0 ? "  final name = d['name'];\n  if (name is! String) return null;" : v.name === 1 ? "  final name = d['name'] as String? ?? '?';" : "  final name = d['name']! as String;", age: v.age === 0 ? "  final age = d['age'] as int?;" : v.age === 1 ? "  final age = d['age'] as int? ?? 0;" : "  final age = d['age']! as int;", bags: v.bags === 0 ? "  final bags = d['bags'] as int? ?? 0;" : v.bags === 1 ? "  final bags = d['bags'] as int?;" : "  final bags = d['bags']! as int;" };
      code.innerHTML = window.highlightCode('Passenger? parse(Map<String, Object?> d) {\n' + T.name + '\n' + T.age + '\n' + T.bags + '\n  return Passenger(name, age, bags);\n}', 'dart');
      rows.innerHTML = ''; var crash = 0;
      DATA.forEach(function (d) {
        var out = null, cls = '';
        ['name', 'age', 'bags'].some(function (k) { var f = field(k, d[1]); if (f.crash) { out = '✕ stops: ' + f.crash; cls = ' bad'; crash++; return true; } if (f.refuse) { out = '→ null, refused politely'; return true; } return false; });
        if (!out) out = '✓ Passenger(' + field('name', d[1]).v + ', ' + field('age', d[1]).v + ', ' + field('bags', d[1]).v + ')';
        rows.appendChild(el('pre', { class: 'kl-out' + cls, style: 'white-space:pre-wrap;overflow-wrap:anywhere;margin:0', text: d[0] + '\n' + out }));
      });
      if (!crash) goals.done(0); if (v.name === 0) goals.done(1); if (v.age === 0) goals.done(2);
    }
    box.appendChild(el('div', { class: 'kl-two' }, [el('div', { style: 'display:grid;gap:12px;align-content:start' }, [picks, code, goals]), rows]));
    run();
  });
})();
