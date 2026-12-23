/* Chapter 8: Collections */
(function () {
  'use strict';
  var BTN = function (label, on, fn) { var b = KTLAB.btn(label, fn); if (on) { b.style.background = '#146b66'; b.style.color = '#fff6e6'; } return b; };
  /* 8.1 */
  KT3D.lab('growing-train-3d', {
    set: 'yard', view: { dist: 14, y: 1.3, z: 0.6, pitch: 0.27 },
    actors: {
      t1: ['track', { x: -5.2, z: 0.4 }], t2: ['track', { x: -3.2, z: 0.4 }], t3: ['track', { x: -1.2, z: 0.4 }], t4: ['track', { x: 0.8, z: 0.4 }], t5: ['track', { x: 2.8, z: 0.4 }], t6: ['track', { x: 4.8, z: 0.4 }],
      loco: ['t_loco', { x: -4.8, z: 0.4, s: 0.8, tint: 'persimmon', tag: "0: 'engine'", tone: 'persimmon' }], c1: ['t_coach', { x: -2.4, z: 0.4, s: 0.75, tint: 'teal', tag: "1: 'coach'", tone: 'teal' }],
      din: ['t_coach', { x: 6.2, z: 2.6, s: 0.75, tint: 'mustard', vis: 0, tone: 'mustard' }], mail: ['t_hopper', { x: -2.4, z: 2.8, s: 0.75, tint: 'plum', vis: 0, tone: 'plum' }],
      flag: ['t_flag', { x: 4.0, z: 0.9, s: 1.2, tint: 'red', vis: 0, tag: 'train[3]', tone: 'red' }],
      sa: ['t_line', { x: -2, y: 0, z: 1.6, vis: 0 }], bot: ['bot', { x: -4.9, z: 2.4, s: 0.8, ry: 0.4 }]
    },
    scenes: [
      { tab: 'add, insert, removeAt', code: dt`
void main() {
  final train = ['engine', 'coach'];
  train.add('dining');
  train.insert(1, 'mail');
  print(train);
  final gone = train.removeAt(2);
  print(gone);
  print(train[2]);
}`, start: ['A train with two cars', 'Each car has a number. The engine is number 0.'], steps: [
        { t: 'add puts it at the end', p: 'Nobody has to move. This is quick.', line: [3], do: { din: { vis: 1, x: 0, z: 0.4, tag: "2: 'dining'" } } },
        { t: 'insert makes room', p: 'All cars behind it move up, and get new numbers.', line: [4], do: { c1: { x: 0, tag: "2: 'coach'" }, din: { x: 2.4, tag: "3: 'dining'" }, mail: { vis: 1, x: -2.4, z: 0.4, tag: "1: 'mail'" } } },
        { t: 'Count along', p: 'Four cars, numbered 0 to 3.', line: [5], out: '[engine, mail, coach, dining]', do: { bot: { arm: [0, 1.6] } } },
        { t: 'removeAt gives it back', p: 'The car leaves the list, and you hold it in your hand.', line: [6, 7], out: 'coach', do: { c1: { z: 2.9, x: 0.4, tag: "gone: 'coach'" }, din: { x: 0, tag: "2: 'dining'" } } },
        { t: 'The same number, another car', p: 'After the gap has closed, number 2 is the dining car.', line: [8], out: 'dining', do: { din: { idle: 'nod' }, bot: { eye: 'green' } } }
      ] },
      { tab: 'Past the end', code: dt`
void main() {
  final train = ['engine', 'coach', 'dining'];
  print(train.length);
  print(train[train.length]);
}`, loose: true, set: { din: { vis: 1, x: 0, z: 0.4, tag: "2: 'dining'" } }, start: ['Three cars', 'So there are the numbers 0, 1 and 2.'], steps: [
        { t: 'length is 3', p: 'It counts the cars. It is not the number of the last one.', line: [3], out: '3', do: { bot: { arm: [0, 1.6] } } },
        { t: 'Number 3?', p: 'There is only track. Dart does not answer null, it stops.', line: [4], do: { flag: { vis: 1, x: 2.4 }, bot: { x: 1.4, z: 2.2, arm: [2.4, 2.4], eye: 'red' } }, pop: ['red', 'RangeError: Index out of range', 'index should be less than 3: 3. Use train.last, or elementAtOrNull if you are not sure.', 0, 'Back to the start'] }
      ] },
      { tab: 'Two names', code: dt`
void main() {
  final a = ['engine', 'coach'];
  final b = a;
  final c = [...a];
  b.add('dining');
  print(a.length);
  print(c.length);
}`, start: ['One train, called a', 'How many trains will there be after the next two lines?'], steps: [
        { t: 'b = a copies nothing', p: 'It is a second name for the same train.', line: [3], do: { loco: { tag: 'a and b' }, c1: { tag: '' } } },
        { t: '[...a] builds a new one', p: 'With the same cars, but a list of its own.', line: [4], do: { mail: { vis: 1, x: -2.8, z: 2.8, tag: 'c' } } },
        { t: 'Add to b', p: 'The train that a and b both mean becomes longer.', line: [5, 6], out: '3', do: { din: { vis: 1, x: 0, z: 0.4 } } },
        { t: 'And c?', p: 'Nothing has happened to it.', line: [7], out: '2', do: { mail: { idle: 'nod' }, bot: { arm: [0, 1.5] } } }
      ] }
    ]
  });

  /* 8.2 */
  KTLAB.custom('map-explorer', function (box) {
    var m = [['Oslo', 40], ['Voss', 25]], log = [], goals = KTLAB.goals(['Replace a value: the number of entries stays', 'Read a key that does not exist', 'Count a word with <code>update</code> until it says 3']), pre = el('pre', { class: 'kl-code' }), tab = el('div', { style: 'display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px' }), out = el('pre', { class: 'kl-out' }), note = el('div', { class: 'kl-card' }), key = el('div', { class: 'kl-row' }), ops = el('div', { class: 'kl-row' }), k = 'Oslo', hot = '';
    function find(x) { for (var i = 0; i < m.length; i++) if (m[i][0] === x) return m[i]; }
    function act(code, res, t, bad) { log.push(code); if (log.length > 6) log.shift(); out.textContent = res; out.classList.toggle('bad', !!bad); note.innerHTML = '<p>' + t + '</p>'; draw(); }
    function draw() {
      key.innerHTML = ''; ['Oslo', 'Voss', 'Bergen', 'Rome'].forEach(function (x) { key.appendChild(BTN("'" + x + "'", x === k, function () { k = x; hot = ''; draw(); })); });
      tab.innerHTML = ''; m.forEach(function (e) { tab.appendChild(el('div', { class: 'kl-card', style: 'display:grid;gap:2px;text-align:center;border:3px solid ' + (e[0] === hot ? '#c8553a' : 'transparent') }, [el('b', { text: e[0] }), el('span', { text: String(e[1]) })])); });
      if (!m.length) tab.appendChild(el('div', { class: 'kl-card', text: 'The map is empty.' }));
      pre.innerHTML = window.highlightCode("final prices = {'Oslo': 40, 'Voss': 25};\n" + log.join('\n'), 'dart');
    }
    [['prices[key]', function () { var e = find(k); hot = k; if (!e) goals.done(1); act("prices['" + k + "'];", e ? String(e[1]) : 'null', e ? 'Found directly by its key, without looking through the others.' : 'No exception, no new entry: just <code>null</code>. So the type is <code>int?</code>.'); }],
      ['prices[key] = 60', function () { var e = find(k); hot = k; if (e) { e[1] = 60; goals.done(0); } else m.push([k, 60]); act("prices['" + k + "'] = 60;", 'length ' + m.length, e ? 'The key exists already, so its value is replaced. A key is never there twice.' : 'A new key. It goes to the end.'); }],
      ['update(+1)', function () { var e = find(k); hot = k; if (e) { e[1]++; if (e[1] === 3) goals.done(2); } else m.push([k, 1]); act("prices.update('" + k + "', (n) => n + 1, ifAbsent: () => 1);", String(find(k)[1]), e ? 'The function gets the old value and returns the new one.' : 'The key was missing, so <code>ifAbsent</code> gave the first value.'); }],
      ['putIfAbsent(10)', function () { var e = find(k); hot = k; if (!e) m.push([k, 10]); act("prices.putIfAbsent('" + k + "', () => 10);", String(find(k)[1]), e ? 'It was there, so nothing changes. You get the value.' : 'It was missing, so it was created. You get the new value.'); }],
      ['remove(key)', function () { var e = find(k); hot = ''; if (e) m.splice(m.indexOf(e), 1); act("prices.remove('" + k + "');", e ? String(e[1]) : 'null', e ? 'Gone. The value that was there comes back as the result.' : 'There was nothing to remove. No error.'); }]
    ].forEach(function (o) { ops.appendChild(KTLAB.btn(o[0], o[1], 'run')); });
    box.appendChild(el('div', { class: 'kl-two' }, [el('div', { style: 'display:grid;gap:12px;align-content:start' }, [el('b', { text: 'Key' }), key, el('b', { text: 'Do something with it' }), ops, tab]), el('div', { style: 'display:grid;gap:12px;align-content:start' }, [pre, out, note, goals])]));
    note.innerHTML = '<p>Choose a key, then an action. The orange frame shows which entry was touched.</p>'; out.textContent = 'length 2'; draw();
  });

  /* 8.3 */
  KTLAB.custom('collection-builder', function (box) {
    var st = { member: 0, points: 50, seat: 0, spread: 1 }, T = [['Get four entries', function (n) { return n.length === 4; }], ['Get exactly <code>[Tickets, Help]</code>', function (n) { return n.join() === 'Tickets,Help'; }], ['Get the longest list: seven entries', function (n) { return n.length === 7; }]];
    var goals = KTLAB.goals(T.map(function (x) { return x[0]; })), pre = el('pre', { class: 'kl-code' }), row = el('div', { class: 'kl-row' }), list = el('div', { style: 'display:grid;gap:6px' });
    function run() {
      row.innerHTML = '';
      row.appendChild(BTN('member = ' + !!st.member, st.member, function () { st.member = !st.member; run(); }));
      row.appendChild(BTN('points = ' + st.points, st.points > 100, function () { st.points = st.points === 50 ? 200 : 50; run(); }));
      row.appendChild(BTN('seat = ' + (st.seat ? "'12A'" : 'null'), st.seat, function () { st.seat = !st.seat; run(); }));
      row.appendChild(BTN('trips = ' + (st.spread ? "['Oslo', 'Voss']" : 'null'), st.spread, function () { st.spread = !st.spread; run(); }));
      pre.innerHTML = window.highlightCode("final menu = [\n  'Tickets',\n  if (member) 'My trips',\n  if (points > 100) 'Lounge',\n  ?seat,\n  for (final t in trips ?? []) 'to $t',\n  'Help',\n];", 'dart');
      var L = [['Tickets', "'Tickets'", '#146b66']]; if (st.member) L.push(['My trips', 'if (member)', '#c8553a']); if (st.points > 100) L.push(['Lounge', 'if (points > 100)', '#8f6207']); if (st.seat) L.push(['12A', '?seat', '#5c3559']); if (st.spread) { L.push(['to Oslo', 'for, round 1', '#4c6b34']); L.push(['to Voss', 'for, round 2', '#4c6b34']); } L.push(['Help', "'Help'", '#146b66']);
      list.innerHTML = ''; L.forEach(function (x, i) { list.appendChild(el('div', { class: 'kl-card', style: 'display:flex;flex-wrap:wrap;gap:10px;border-left:6px solid ' + x[2] }, [el('b', { text: i + '' }), el('span', { text: x[0], style: 'flex:1 1 90px' }), el('code', { text: x[1] })])); });
      T.forEach(function (t, i) { if (t[1](L.map(function (x) { return x[0]; }))) goals.done(i); });
    }
    box.appendChild(el('div', { class: 'kl-two' }, [el('div', { style: 'display:grid;gap:12px;align-content:start' }, [row, pre, goals]), el('div', { style: 'display:grid;gap:8px;align-content:start' }, [el('b', { text: 'The list, and who put each element in' }), list])])); run();
  });

  /* 8.4 */
  KT3D.lab('sorting-line-3d', {
    set: 'hall', view: { dist: 12, y: 1.35, z: 0.5, pitch: 0.28 },
    actors: {
      b1: ['belt', { x: -3.6, z: 0.2 }], b2: ['belt', { x: 0, z: 0.2 }], b3: ['belt', { x: 3.4, z: 0.2 }],
      where: ['gate', { x: -1.8, z: 0.2, s: 0.85, tag: 'where', tone: 'teal', info: ['where((t) => t.cents > 3000)', 'Lets through or not. It changes nothing.'] }], map: ['machine', { x: 1.7, z: 0.2, s: 0.75, tag: 'map', tone: 'plum', info: ['map((t) => t.city)', 'Something goes in, something else comes out. Always one for one.'] }],
      p1: ['t_parcel', { x: -4.6, y: 0.62, z: 0.2, s: 0.5, tint: 'mustard', tag: 'Oslo 4000', tone: 'mustard' }], p2: ['t_parcel', { x: -3.7, y: 0.62, z: 0.2, s: 0.5, tint: 'mustard', tag: 'Voss 2500', tone: 'grey' }], p3: ['t_parcel', { x: -2.8, y: 0.62, z: 0.2, s: 0.5, tint: 'mustard', tag: 'Bergen 6000', tone: 'mustard' }],
      bin: ['bucket', { x: -1.8, z: 2.0, s: 1.0, tag: 'not picked', tone: 'grey' }], jar: ['basket', { x: 1.6, z: 2.0, s: 1.6, vis: 0, tag: 'sum 0', tone: 'persimmon' }],
      bot: ['bot', { x: -4.6, z: 2.0, s: 0.8, ry: 0.4 }]
    },
    scenes: [
      { tab: 'where, map', code: dt`
class Trip(final String city, final int cents);

void main() {
  final trips = [Trip('Oslo', 4000), Trip('Voss', 2500), Trip('Bergen', 6000)];
  final names = trips
      .where((t) => t.cents > 3000)
      .map((t) => t.city)
      .toList();
  print(names);
  print(trips.length);
}`, start: ['Three trips on the belt', 'Two machines stand in the way. Each does one simple thing.'], steps: [
        { t: 'where lets the expensive ones pass', p: 'The question is asked for each trip. The parcel itself stays the same.', line: [6], do: { p3: { x: 0.4, hop: 0.3 }, p1: { x: -0.6, hop: 0.3 }, p2: { x: -1.8, y: 0.45, z: 2.0, hop: 0.7 }, where: { idle: 'nod' } } },
        { t: 'map makes something new', p: 'A trip goes in, a text comes out.', line: [7], do: { where: { idle: '' }, map: { idle: 'nod' }, p3: { x: 4.0, tint: 'plum', tag: "'Bergen'", tone: 'plum', s: 0.4 }, p1: { x: 3.0, tint: 'plum', tag: "'Oslo'", tone: 'plum', s: 0.4 } } },
        { t: 'toList collects them', p: 'Same order, new list.', line: [8, 9], out: '[Oslo, Bergen]', do: { map: { idle: '' }, bot: { x: 5.2, z: 1.6, arm: [1.2, 0], look: -0.5 } } },
        { t: 'The original is untouched', p: 'The machines have looked at the trips. They have not taken any away.', line: [10], out: '3', do: { p2: { x: -3.7, y: 0.62, z: 0.2, hop: 0.6, tone: 'mustard' }, bot: { arm: [0, 0], eye: 'green' } } }
      ] },
      { tab: 'fold', code: dt`
void main() {
  final cents = [4000, 2500, 6000];
  final sum = cents.fold(0, (sum, c) => sum + c);
  print(sum);
}`, set: { where: { vis: 0 }, map: { vis: 0 }, bin: { vis: 0 }, jar: { vis: 1 }, p1: { tag: '4000' }, p2: { tag: '2500', tone: 'mustard' }, p3: { tag: '6000' }, bot: { x: 3.4, z: 2.0, ry: -0.4 } }, start: ['Many become one', 'A jar with the start value 0. One number after the other goes in.'], steps: [
        { t: 'The first', p: 'The function gets the jar so far, and one element.', line: [3], do: { p1: { tag: '', x: 1.6, y: 0.25, z: 2.0, s: 0.25, hop: 1.6 }, jar: { tag: 'sum 4000' } } },
        { t: 'The second', p: 'What the function returns is the new content of the jar.', line: [3], do: { p2: { tag: '', x: 1.7, y: 0.4, z: 2.0, s: 0.25, hop: 1.6 }, jar: { tag: 'sum 6500' } } },
        { t: 'The third, and done', p: 'With an empty list you would simply get the start value back.', line: [3, 4], out: '12500', do: { p3: { tag: '', x: 1.5, y: 0.55, z: 2.0, s: 0.25, hop: 1.6 }, jar: { tag: 'sum 12500', idle: 'nod' }, bot: { eye: 'green' } } }
      ] }
    ]
  });

  /* 8.5 */
  KT3D.lab('lazy-lines-3d', {
    set: 'hall', view: { dist: 12, y: 1.35, z: 0.5, pitch: 0.3 },
    actors: {
      b1: ['belt', { x: -2.4, z: -0.4 }], b2: ['belt', { x: 1.2, z: -0.4 }], mach: ['machine', { x: -0.6, z: -0.4, s: 0.75, tag: 'map: 0 calls', tone: 'plum' }],
      a: ['t_ball', { x: -3.6, y: 0.75, z: -0.4, s: 0.55, tint: 'mustard', tag: '1', tone: 'mustard' }], b: ['t_ball', { x: -2.8, y: 0.75, z: -0.4, s: 0.55, tint: 'mustard', tag: '2', tone: 'mustard' }], c: ['t_ball', { x: -2.0, y: 0.75, z: -0.4, s: 0.55, tint: 'mustard', tag: '3', tone: 'mustard' }],
      crate: ['crate', { x: 4.4, z: 1.2, s: 1.0, vis: 0, tag: 'List', tone: 'teal' }], ann: ['ann', { x: 4.4, z: -0.4, s: 0.95, ry: -0.6, tag: 'the reader', tone: 'dark' }], bot: ['bot', { x: -4.6, z: 1.3, s: 0.8, ry: 0.4 }]
    },
    scenes: [
      { tab: 'Lazy', code: dt`
void main() {
  var calls = 0;
  final r = [1, 2, 3].map((n) {
    calls++;
    return n * 10;
  });
  print(calls);
  print('\${r.first}, calls $calls');
  print('\${r.first}, calls $calls');
}`, start: ['A machine and three balls', 'The line is built. Is it running?'], steps: [
        { t: 'It stands still', p: '<code>map</code> has only written down the recipe.', line: [3, 7], out: '0', do: { bot: { arm: [0, 0], look: 0.5 } } },
        { t: 'Somebody asks', p: 'Only now one ball goes through. The others stay where they are: nobody wants them.', line: [8], out: '10, calls 1', do: { a: { x: 3.4, y: 0.95, tag: '10', tint: 'plum', tone: 'plum', hop: 0.5 }, mach: { tag: 'map: 1 call' }, ann: { arm: [1.4, 0] } } },
        { t: 'And asks again', p: 'The line has kept nothing. The same work, a second time.', line: [9], out: '10, calls 2', do: { a: { x: 3.0, hop: 0.4 }, mach: { tag: 'map: 2 calls', idle: 'shake', tone: 'red' }, bot: { eye: 'red' } } }
      ] },
      { tab: 'With toList', code: dt`
void main() {
  var calls = 0;
  final r = [1, 2, 3].map((n) {
    calls++;
    return n * 10;
  }).toList();
  print(calls);
  print('\${r.first}, calls $calls');
  print('\${r.first}, calls $calls');
}`, start: ['The same line, with a crate at the end', '<code>toList</code> wants everything, now.'], steps: [
        { t: 'All at once', p: 'Three balls, three calls. Also for those that nobody may ever read.', line: [6, 7], out: '3', do: { crate: { vis: 1 }, a: { x: 4.1, y: 0.75, z: 1.2, tint: 'plum', tag: '10', tone: 'plum', hop: 1 }, b: { x: 4.4, y: 0.85, z: 1.3, tint: 'plum', tag: '', hop: 1.1 }, c: { x: 4.7, y: 0.75, z: 1.2, tint: 'plum', tag: '', hop: 1.2 }, mach: { tag: 'map: 3 calls' } } },
        { t: 'Reading is free now', p: 'The results lie in the crate.', line: [8], out: '10, calls 3', do: { a: { hop: 0.4 }, ann: { arm: [1.4, 0] } } },
        { t: 'As often as you like', p: 'Lazy for one walk or an early stop. A list for everything you read more than once.', line: [9], out: '10, calls 3', do: { a: { hop: 0.4 }, bot: { eye: 'green', arm: [2.2, 2.2] } } }
      ] }
    ]
  });

  KTLAB.trace('yield-stepper', { code: dt`
Iterable<int> stops() sync* {
  print('leaving');
  yield 10;
  print('driving');
  yield 20;
  print('end');
}

void main() {
  final s = stops();
  print('nothing yet');
  for (final n in s) {
    print('got $n');
  }
}`, steps: [
    { line: 10, vars: { 'the generator': 'not started' }, note: 'The call only creates the iterable. Not a single line of <code>stops</code> has run.' },
    { line: 11, vars: { 'the generator': 'not started' }, out: 'nothing yet', note: 'The proof: this comes first.' },
    { line: 12, vars: { 'the generator': 'runs' }, note: 'The loop asks for the first value. Now the function starts.' },
    { line: 2, vars: { 'the generator': 'runs' }, out: 'leaving', note: 'It runs until it finds a <code>yield</code>.' },
    { line: 3, vars: { 'the generator': 'paused at line 3', 'handed out': 10 }, note: 'It hands out 10 and stops right here. All its variables stay as they are.' },
    { line: 13, vars: { 'the generator': 'paused at line 3', n: 10 }, out: 'got 10', note: 'The loop works with the value, while the generator waits.' },
    { line: 4, vars: { 'the generator': 'runs' }, out: 'driving', note: 'The next round asks again, and the function goes on after the <code>yield</code>.' },
    { line: 5, vars: { 'the generator': 'paused at line 5', 'handed out': 20 }, note: 'Paused again.' },
    { line: 13, vars: { 'the generator': 'paused at line 5', n: 20 }, out: 'got 20', note: 'Reader and generator take turns.' },
    { line: 6, vars: { 'the generator': 'finished' }, out: 'end', note: 'No further <code>yield</code>: the function ends, and so does the loop.' }
  ] });

  KTINFO.sheet('who-can-change', {
    title: 'Who can change the list?', c: 'lake', sub: 'Five ways to hold a list, from open to closed.',
    blocks: [
      { table: [['`var list = [1]`', '✓', '✓', 'nobody is stopped'], ['`final list = [1]`', '✕', '✓', 'only the variable is fixed'], ['`List.unmodifiable(list)`', '✕ copy', '✕', 'later changes do not arrive'], ['`UnmodifiableListView(list)`', '✕ window', '✕', 'later changes are visible'], ['`const [1]`', '✕', '✕', 'complete before the start']], head: ['You write', 'another list', 'other elements', 'Good to know'], title: 'What is possible?', c: 'lake' },
      { pair: [{ title: 'Too open', rows: [['class Train {\n  final stops = <String>[];\n}\n\ntrain.stops.clear(); // oh no', '', true]] }, { title: 'Through your own door', rows: [['class Train {\n  final _stops = <String>[];\n  Iterable<String> get stops => _stops;\n  void addStop(String s) => _stops.add(s);\n}', '']] }] },
      { cols: [
        { path: [['Known before the start?', '`const`', 'free, and shared', 'plum'], ['Hand out a snapshot?', '`List.unmodifiable`', 'costs a copy', 'teal'], ['Hand out your live data?', 'a view', 'costs nothing', 'mustard'], ['Only to walk through?', '`Iterable`', 'errors while compiling', 'moss']], title: 'Which one?' },
        { strip: [['The type is still `List`', '`add` compiles, and throws `UnsupportedError`'], ['Only one level deep', 'inner lists stay open'], ['Sorting', '`sort` also counts as a change']], title: 'Mind the gap', bad: true }
      ] },
      { note: 'If your class has rules for its list, nobody else may hold the real one.' }
    ]
  });
})();
