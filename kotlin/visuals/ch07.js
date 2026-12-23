/* Chapter 7: Collections and Sequences */
(function () {
  'use strict';
  function cup(x, tint, tag, more) { var s = { x: x, y: 1.12, z: 1.0, s: 0.75, tint: tint, tag: tag, tone: 'dark' }; for (var k in more || {}) s[k] = more[k]; return ['mug', s]; }

  KT3D.lab('glass-case-3d', {
    set: 'study', view: { dist: 11.5, y: 1.3, z: 0.4, pitch: 0.24 },
    actors: {
      desk: ['table', { x: -2.2, z: 1.0, s: 1.1, info: ['The real list', 'One list in memory. Names only point to it.'] }],
      tray: ['tray', { x: -2.2, y: 1.02, z: 1.0, s: 1.2, tag: 'kitchen', tone: 'teal', tagY: -0.75, info: ['MutableList', 'Who holds this name can add and remove.'] }],
      a: cup(-2.75, 'teal', '"soup"', { y: 1.15 }), b: cup(-1.75, 'mustard', '"pie"', { y: 1.15, vis: 0 }),
      bot: ['bot', { x: -4.4, z: 1.2, ry: 0.5, s: 0.95, info: ['The kitchen', 'Holds the MutableList.'] }],
      pane: ['glass', { x: -2.2, y: 0.95, z: 1.0, s: 1.5, vis: 0, info: ['List', 'You can look at everything and touch nothing.'] }],
      ann: ['ann', { x: 0.2, z: 1.3, ry: -0.7, s: 0.95, vis: 0, info: ['The guest', 'Holds a List: the read-only view.'] }],
      desk2: ['table', { x: 3.2, z: 1.0, s: 1.1, vis: 0 }],
      tray2: ['tray', { x: 3.2, y: 1.02, z: 1.0, s: 1.2, vis: 0, tag: 'photo', tone: 'plum', tagY: -0.75 }],
      c: cup(2.7, 'teal', '"soup"', { y: 1.15, vis: 0 })
    },
    scenes: [
      { tab: 'View and copy', code: kt`
val kitchen = mutableListOf("soup")
val window: List<String> = kitchen
val photo = kitchen.toList()

kitchen.add("pie")
println(window)
println(photo)`, start: ['One list, two names', 'The kitchen fills a tray. A guest may look at it through a window.'], steps: [
        { t: 'A mutable list', p: 'Whoever has the name <code>kitchen</code> can change it.', line: [1], do: { bot: { arm: [1.5, 0] }, tray: { idle: 'glow' } } },
        { t: 'A read-only view', p: '<code>window</code> is a <code>List</code>: glass over the <b>same</b> tray. No second list was made.', line: [2], do: { tray: { idle: '' }, pane: { vis: 1 }, ann: { vis: 1, tag: 'window', tone: 'persimmon' }, bot: { arm: [0, 0] } } },
        { t: 'A copy', p: '<code>toList()</code> takes a photo: a new list with the same elements.', line: [3], do: { desk2: { vis: 1 }, tray2: { vis: 1 }, c: { vis: 1 } } },
        { t: 'The kitchen adds a pie', p: 'It reaches in from the back. The glass never stopped the kitchen, only the guest.', line: [5], do: { bot: { arm: [1.6, 0] }, b: { vis: 1, hop: 0.8 } } },
        { t: 'What does each name show?', p: 'The view shows the new pie. The copy knows nothing about it.', line: [6, 7], out: '[soup, pie]\n[soup]', do: { bot: { arm: [0, 0] }, tray: { idle: 'glow' }, tray2: { idle: 'glow' } }, pop: ['amber', 'Read-only is not unchanging', 'If the list must not change under your hands, take a copy.'] }
      ] },
      { tab: 'Through the glass', code: kt`
fun serve(window: List<String>) {
    window.add("cake")
}`, set: { pane: { vis: 1 }, ann: { vis: 1, tag: 'window', tone: 'persimmon' } }, start: ['A guest wants to add a cake', 'All they have is a <code>List</code>.'], steps: [
        { t: 'There is no such function', p: 'A <code>List</code> has no <code>add</code>. The mistake is found before the program runs.', line: [2], do: { ann: { x: -0.6, idle: 'shake' }, pane: { idle: 'shake' } }, pop: ['red', 'Compile error', "Unresolved reference 'add'.", 0, 'Back to the kitchen'] }
      ] }
    ]
  });

  KTLAB.custom('map-explorer', function (box) {
    var map = [['tea', 2], ['latte', 4]], key = 'tea', C = ['#146b66', '#b04a1a', '#5c3559', '#8f6207', '#2f628f', '#48691f'];
    var goals = KTLAB.goals(['Get null from a read', 'Replace a value without changing the order', 'Put in a missing key with <code>getOrPut</code>', 'Make a read throw']);
    var line = el('pre', { class: 'kl-code' }), out = el('div', { class: 'kl-out' }), drawers = el('div', { class: 'kl-vars' }), note = el('div', { class: 'kl-card' });
    var hit = -1;
    function find(k) { return map.findIndex(function (e) { return e[0] === k; }); }
    function draw() { drawers.innerHTML = ''; map.forEach(function (e, i) { drawers.appendChild(el('div', { class: 'kl-var', style: '--c:' + C[i % 6] + (i === hit ? ';outline:3px solid #d99a12' : ''), html: '<small>"' + e[0] + '"</small><br><b>' + e[1] + '</b>' })); }); }
    function act(code, res, text) { line.innerHTML = '<span class="ln">' + highlightCode(code, 'kotlin') + '</span>'; out.textContent = res; note.innerHTML = '<p>' + text + '</p>'; draw(); }
    var ops = {
      'prices[key]': function (i) { hit = i; if (i < 0) goals.done(0); act('println(prices["' + key + '"])', i < 0 ? 'null' : map[i][1], i < 0 ? 'No such key. Reading with brackets gives null, and that is why the type is <code>Int?</code>.' : 'The key leads straight to its value. No search through the others.'); },
      'prices[key] = 9': function (i) { var had = i >= 0; if (had) { map[i][1] = 9; goals.done(1); } else { map.push([key, 9]); i = map.length - 1; } hit = i; act('prices["' + key + '"] = 9', '', had ? 'The key was there, so its value is replaced. It keeps its place.' : 'A new key goes to the end. Kotlin\'s maps remember the order.'); },
      'getValue': function (i) { hit = i; if (i < 0) goals.done(3); act('println(prices.getValue("' + key + '"))', i < 0 ? 'NoSuchElementException: Key ' + key + ' is missing in the map.' : map[i][1], i < 0 ? 'Use it when a missing key would be a bug: the message names the key.' : 'The type is <code>Int</code>, without a question mark.'); },
      'getOrElse { 0 }': function (i) { hit = i; act('println(prices.getOrElse("' + key + '") { 0 })', i < 0 ? '0' : map[i][1], i < 0 ? 'A value to go on with. The map itself did not change.' : 'The key exists, so the lambda is not called.'); },
      'getOrPut { 5 }': function (i) { var had = i >= 0; if (!had) { map.push([key, 5]); i = map.length - 1; goals.done(2); } hit = i; act('println(prices.getOrPut("' + key + '") { 5 })', map[i][1], had ? 'The key exists: nothing is stored, the lambda is not called.' : 'Missing, so the lambda ran and its result was <b>stored</b>.'); },
      'remove': function (i) { var old = i < 0 ? 'null' : map[i][1]; if (i >= 0) map.splice(i, 1); hit = -1; act('println(prices.remove("' + key + '"))', old, i < 0 ? 'Nothing to remove. That is no error, you get null.' : 'You get the old value back.'); }
    };
    var keys = ['tea', 'latte', 'cake', 'juice'], ks = KTLAB.seg(keys.map(function (k) { return '"' + k + '"'; }), function (i) { key = keys[i]; }, true), row = el('div', { class: 'kl-row' });
    Object.keys(ops).forEach(function (n) { row.appendChild(el('button', { class: 'btn small', type: 'button', text: n, onclick: function () { ops[n](find(key)); } })); });
    box.appendChild(el('div', { class: 'kl-two' }, [
      el('div', { style: 'display:grid;gap:12px' }, [el('b', { text: '1. Choose a key' }), ks, el('b', { text: '2. Do something with it' }), row, line, out, note]),
      el('div', { style: 'display:grid;gap:12px' }, [el('b', { text: 'The map prices' }), drawers, goals])]));
    ks.set(0); act('val prices = mutableMapOf("tea" to 2, "latte" to 4)', '', 'Two pairs, each a key with a value. Choose a key and try the buttons.');
  });

  KTINFO.sheet('array-sheet', {
    title: 'Array or list?', c: 'lake', sub: 'An array is a fixed row of places in memory. A list is something you can work with.',
    blocks: [
      { cards: [
        { op: 'List<Int>', c: 'teal', title: 'The usual choice', text: 'Read-only, prints nicely, compares by content.', code: 'val a = listOf(3, 1, 2)\na == listOf(3, 1, 2)', res: 'true' },
        { op: 'Array<Int>', c: 'mustard', title: 'Places for objects', text: 'Each place points to a number object elsewhere.', code: 'val a = arrayOf(3, 1, 2)\na == arrayOf(3, 1, 2)', res: 'false: another array', bad: true },
        { op: 'IntArray', c: 'plum', title: 'Plain numbers, side by side', text: 'Small and fast. Also Double, Long, Byte, Boolean...', code: 'val a = intArrayOf(3, 1, 2)\na.contentToString()', res: '[3, 1, 2]' }
      ] },
      { bars: [['`IntArray`', 4, 'about 4 MB', 'plum'], ['`Array<Int>`', 20, 'about 20 MB', 'mustard'], ['`List<Int>`', 20, 'about 20 MB', 'teal']], unit: ' MB', title: 'A million numbers on the JVM' },
      { cols: [
        { table: [['Change an element', '`a[0] = 5`', 'only MutableList'], ['Change the size', 'never', 'only MutableList'], ['Print', '`contentToString()`', '`println(list)`'], ['Compare', '`contentEquals()`', '`==`'], ['In a data class', 'avoid', 'fine']], head: ['', 'Array', 'List'], title: 'What is different' },
        { path: [['A Java or system function wants one?', 'array', '', 'mustard'], ['A great many numbers?', 'IntArray', 'or DoubleArray...', 'plum'], ['Passing a list to vararg?', '*list.toIntArray()', '', 'lake'], ['Everything else?', 'List', '', 'teal']], title: 'Which one?' }
      ] },
      { note: 'Never compare arrays with == and never print them directly. Those are the two bugs everybody writes once.' }
    ]
  });

  var fruit = [['teal', '"tea"'], ['persimmon', '"steak"'], ['mustard', '"soup"'], ['moss', '"salad"']];
  function items(o) { var r = {}; fruit.forEach(function (f, i) { r['i' + i] = ['t_card', { x: -5.1 + i * 0.95, y: 0.95, z: 1.2, s: 1.0, tint: f[0], tag: f[1], tone: f[0], tagY: i % 2 ? 0.4 : 0, info: ['Element ' + i, 'filter decides about it, map turns it into something else.'] }]; }); for (var k in o) r[k] = o[k]; return r; }
  KT3D.lab('sorting-line-3d', {
    set: 'workshop', view: { dist: 12.5, y: 1.3, z: 0.4, pitch: 0.24 },
    actors: items({
      belt: ['belt', { x: 0, z: 1.2, s: 1, sx: 2.6, info: ['The chain', 'Each function gives a new list to the next one.'] }],
      gate: ['gate', { x: -1.2, z: 1.2, s: 1, tag: 'filter', tone: 'red', info: ['filter', 'Keeps the elements for which the lambda says true.'] }],
      press: ['press', { x: 1.6, z: 0.4, s: 1, tag: 'map', tone: 'plum', info: ['map', 'Turns every element into exactly one new one.'] }],
      box1: ['tray', { x: -4.27, y: 0.8, z: 1.2, s: 1.05, vis: 0 }], box2: ['tray', { x: -2.07, y: 0.8, z: 1.2, s: 1.05, vis: 0 }],
      bin: ['basket', { x: -1.2, z: 3.0, s: 0.9, info: ['Left out', 'The original list still has them.'] }],
      bot: ['bot', { x: 4.9, z: 0.0, s: 0.9, ry: -0.5 }]
    }),
    scenes: [
      { tab: 'filter, map', code: kt`
val menu = listOf("tea", "steak", "soup", "salad")
val result = menu
    .filter { it.length <= 4 }
    .map { it.uppercase() }
println(result)
println(menu)`, start: ['Four dishes on the line', 'What will arrive at the other end?'], steps: [
        { t: 'filter asks each one', p: 'Is the word 4 letters long or shorter? The lambda answers true or false.', line: [3], do: { gate: { idle: 'glow' }, i0: { x: -0.4 }, i2: { x: 0.45 } } },
        { t: 'The others do not come along', p: 'Not deleted: they are only not in the <b>new</b> list.', line: [3], do: { gate: { idle: '' }, i1: { x: -1.5, z: 3.0, y: 0.7, hop: 1, tagY: 0.4 }, i3: { x: -0.9, z: 3.0, y: 0.7, hop: 1, tagY: 0 } } },
        { t: 'map changes each one', p: 'Two go in, two come out. Always the same number.', line: [4], do: { press: { idle: 'shake' }, i0: { x: 1.9, tint: 'plum', tag: '"TEA"', tone: 'plum' }, i2: { x: 2.8, tint: 'plum', tag: '"SOUP"', tone: 'plum' } } },
        { t: 'A new list, and the old one', p: 'The chain never touched <code>menu</code>.', line: [5, 6], out: '[TEA, SOUP]\n[tea, steak, soup, salad]', do: { press: { idle: '' }, i0: { x: 3.4 }, i2: { x: 4.35 }, bot: { arm: [2.2, 2.2], eye: 'green' } } }
      ] },
      { tab: 'flatMap', code: kt`
val tables = listOf(listOf("Ada", "Ben"), listOf("Cleo", "Dan"))
println(tables.map { it })
println(tables.flatMap { it })`, set: { gate: { vis: 0 }, bin: { vis: 0 }, press: { tag: 'flatMap', tone: 'teal' }, box1: { vis: 1 }, box2: { vis: 1 }, i0: { x: -4.6, y: 1.25, tag: '"Ada"', tint: 'teal', tone: 'teal', s: 0.8 }, i1: { x: -3.95, y: 1.25, tag: '"Ben"', tint: 'teal', tone: 'teal', s: 0.8 }, i2: { x: -2.4, y: 1.25, tag: '"Cleo"', tint: 'mustard', tone: 'mustard', s: 0.8 }, i3: { x: -1.75, y: 1.25, tag: '"Dan"', tint: 'mustard', tone: 'mustard', s: 0.8 } }, start: ['Lists inside a list', 'Two tables, each with its own list of guests.'], steps: [
        { t: 'map keeps the boxes', p: 'You would get a list of lists. For invitations you need one list of names.', line: [2], out: '[[Ada, Ben], [Cleo, Dan]]', do: { box1: { idle: 'glow' }, box2: { idle: 'glow' } } },
        { t: 'flatMap opens them', p: 'The content of all boxes goes into one list, in order.', line: [3], out: '[Ada, Ben, Cleo, Dan]', do: { box1: { idle: '', vis: 0 }, box2: { idle: '', vis: 0 }, press: { idle: 'shake' }, i0: { x: 2.0, y: 0.95, hop: 0.6 }, i1: { x: 2.8, y: 0.95, hop: 0.6, wait: 0.1 }, i2: { x: 3.6, y: 0.95, hop: 0.6, wait: 0.2 }, i3: { x: 4.4, y: 0.95, hop: 0.6, wait: 0.3 }, bot: { arm: [2.2, 2.2], eye: 'green' } } }
      ] }
    ]
  });

  KTLAB.custom('pipeline-builder', function (box) {
    var data = [['tea', 'Mon', 3], ['cake', 'Mon', 5], ['tea', 'Tue', 4], ['soup', 'Tue', 6], ['cake', 'Wed', 5]], st = { f: 0, k: 0, a: 0 };
    var goals = KTLAB.goals(['How much money per day?', 'How often was each item sold?', 'Only sales of 4 or more: the total per item']);
    var F = [['all sales', '', function () { return true; }], ['amount >= 4', '\n    .filter { it.amount >= 4 }', function (d) { return d[2] >= 4; }], ['no cake', '\n    .filter { it.item != "cake" }', function (d) { return d[0] !== 'cake'; }]];
    var K = [['by day', 'it.day', 1], ['by item', 'it.item', 0]];
    var A = [['just the groups', '', function (l) { return '[' + l.map(function (d) { return d[2]; }).join(', ') + ']'; }], ['sum', 's.sumOf { it.amount }', function (l) { return l.reduce(function (a, d) { return a + d[2]; }, 0); }], ['count', 's.size', function (l) { return l.length; }], ['largest', 's.maxOf { it.amount }', function (l) { return Math.max.apply(null, l.map(function (d) { return d[2]; })); }]];
    var C = ['#146b66', '#b04a1a', '#8f6207', '#5c3559'], src = el('div', { class: 'kl-vars' }), mid = el('div', { style: 'display:grid;gap:8px' }), code = el('pre', { class: 'kl-code' }), out = el('div', { class: 'kl-out' });
    function chip(d, on, c) { return el('div', { class: 'kl-var', style: '--c:' + c + (on ? '' : ';opacity:.35'), html: '<small>' + d[1] + '</small><br><b>' + d[0] + ' ' + d[2] + '</b>' }); }
    function show() {
      var f = F[st.f], k = K[st.k], a = A[st.a], keys = [], g = {};
      data.forEach(function (d) { if (f[2](d)) { if (!g[d[k[2]]]) { g[d[k[2]]] = []; keys.push(d[k[2]]); } g[d[k[2]]].push(d); } });
      src.innerHTML = ''; data.forEach(function (d) { src.appendChild(chip(d, f[2](d), '#8a7358')); });
      mid.innerHTML = ''; keys.forEach(function (x, i) { mid.appendChild(el('div', { class: 'kl-card', style: 'border-left:6px solid ' + C[i % 4] + ';display:flex;flex-wrap:wrap;gap:8px;align-items:center' }, [el('b', { text: x, style: 'min-width:3.2em' })].concat(g[x].map(function (d) { return chip(d, true, C[i % 4]); }), [el('b', { text: '= ' + a[2](g[x]) })]))); });
      var s = 'val result = sales' + f[1] + (st.a ? '\n    .groupBy { ' + k[1] + ' }\n    .mapValues { (_, s) -> ' + a[1] + ' }' : '\n    .groupBy({ ' + k[1] + ' }, { it.amount })') + '\nprintln(result)';
      code.innerHTML = highlightCode(s, 'kotlin').split('\n').map(function (l) { return '<span class="ln">' + l + '</span>'; }).join('');
      out.textContent = '{' + keys.map(function (x) { return x + '=' + a[2](g[x]); }).join(', ') + '}';
      if (!st.f && !st.k && st.a === 1) goals.done(0); if (!st.f && st.k && st.a === 2) goals.done(1); if (st.f === 1 && st.k && st.a === 1) goals.done(2);
    }
    function seg(list, n) { var s = KTLAB.seg(list.map(function (x) { return x[0]; }), function (i) { st[n] = i; show(); }); return s; }
    var s1 = seg(F, 'f'), s2 = seg(K, 'k'), s3 = seg(A, 'a');
    box.appendChild(el('div', { class: 'kl-two' }, [
      el('div', { style: 'display:grid;gap:10px' }, [el('b', { text: 'Keep' }), s1, el('b', { text: 'Group' }), s2, el('b', { text: 'Make of each group' }), s3, code, out]),
      el('div', { style: 'display:grid;gap:12px' }, [el('b', { text: 'The sales' }), src, el('b', { text: 'The groups' }), mid, goals])]));
    s1.set(0); s2.set(0); s3.set(0); show();
  });

  function row(z, t, o) { for (var i = 0; i < 4; i++) o[t + (i + 1)] = ['t_ball', { x: -4.9 + i * 0.75, y: 1.0, z: z, s: 0.8, tint: t === 'l' ? 'persimmon' : 'teal', tag: String(i + 1), tone: t === 'l' ? 'persimmon' : 'teal' }]; return o; }
  KT3D.lab('two-lines-3d', {
    set: 'workshop', view: { dist: 13, y: 1.3, z: 0.7, pitch: 0.32 },
    actors: row(2.7, 's', row(0.2, 'l', {
      b1: ['belt', { x: 0, z: 0.2, sx: 2.6, info: ['The list', 'Finishes one step for all elements, then starts the next.'] }], b2: ['belt', { x: 0, z: 2.7, sx: 2.6, info: ['The sequence', 'Takes one element through all steps, then the next.'] }],
      f1: ['gate', { x: -1.2, z: 0.2, tag: 'filter: 0 checks', tone: 'persimmon' }], f2: ['gate', { x: -1.2, z: 2.7, tag: 'filter: 0 checks', tone: 'teal' }],
      m1: ['gate', { x: 1.9, z: 0.2, tag: 'map: 0', tone: 'persimmon' }], m2: ['gate', { x: 1.9, z: 2.7, tag: 'map: 0', tone: 'teal' }],
      w: ['bot', { x: 4.9, z: 1.5, s: 0.85, ry: -0.7, tag: 'first()', tone: 'dark', tagY: 0.9, info: ['first()', 'Needs exactly one result.'] }]
    })),
    scenes: [
      { tab: 'Who works less?', code: kt`
fun main() {
    val list = listOf(1, 2, 3, 4)
    println(list.filter { it % 2 == 0 }.map { it * 10 }.first())

    println(list.asSequence()
        .filter { it % 2 == 0 }.map { it * 10 }.first())
}`, start: ['Two lines, the same task', 'Find the first even number, times ten. At the back a list, in front a sequence.'], steps: [
        { t: 'The list filters everything', p: 'All four are checked and a new list <code>[2, 4]</code> is made.', line: [3], do: { f1: { tag: 'filter: 4 checks' }, l1: { vis: 0 }, l3: { vis: 0 }, l2: { x: -0.3 }, l4: { x: 0.5 } } },
        { t: 'The list maps everything', p: 'Another new list: <code>[20, 40]</code>.', line: [3], do: { m1: { tag: 'map: 2' }, l2: { x: 2.7, tag: '20' }, l4: { x: 3.5, tag: '40' } } },
        { t: 'And uses one of them', p: 'Six steps of work and two lists, for one number.', line: [3], out: '20', do: { l2: { x: 4.4, idle: 'bob' }, l4: { tone: 'grey', tint: 'grey' } } },
        { t: 'The sequence sends one', p: 'The 1 goes to the filter and is sorted out. No list is made.', line: [5, 6], out: '20', do: { l2: { idle: '' }, f2: { tag: 'filter: 1 check', idle: 'glow' }, s1: { vis: 0, x: -1.2 } } },
        { t: 'Then the next one', p: 'The 2 passes the filter and goes <b>straight on</b> to map.', line: [6], out: '20', do: { f2: { tag: 'filter: 2 checks', idle: '' }, m2: { tag: 'map: 1', idle: 'glow' }, s2: { x: 2.7, tag: '20' } } },
        { t: 'Done', p: '<code>first()</code> has what it needs. The 3 and the 4 were never touched: three steps instead of six.', line: [5, 6], out: '20\n20', do: { m2: { idle: '' }, s2: { x: 4.4, idle: 'bob' }, s3: { idle: 'nod' }, s4: { idle: 'nod' }, w: { arm: [2.2, 2.2], eye: 'green' } } }
      ] },
      { tab: 'Nobody asks', code: kt`
listOf(1, 2, 3, 4).asSequence()
    .filter { println("check $it"); it % 2 == 0 }`, set: { l1: { vis: 0 }, l2: { vis: 0 }, l3: { vis: 0 }, l4: { vis: 0 }, w: { vis: 0 }, b1: { vis: 0 }, f1: { vis: 0 }, m1: { vis: 0 }, m2: { vis: 0 } }, start: ['A line without a customer', 'There is a filter, and four numbers wait. What is printed?'], steps: [
        { t: 'Nothing at all', p: 'A sequence works only when a terminal operation such as <code>toList()</code> or <code>first()</code> asks for elements.', line: [1, 2], do: { b2: { idle: 'nod' }, f2: { tag: 'filter: 0 checks' } }, pop: ['amber', 'The line stands still', 'No error, no output. If a sequence seems to do nothing, look for the missing end.', 0, 'See it with first()'] }
      ] }
    ]
  });

  KTINFO.sheet('building-sheet', {
    title: 'Ways to build a collection', c: 'moss', sub: 'Pick by what you have: values, a formula, conditions, or another collection.',
    blocks: [
      { cards: [
        { op: 'listOf', c: 'teal', title: 'You have the values', code: 'listOf("tea", "cake")', res: '[tea, cake]' },
        { op: 'List(n) { }', c: 'plum', title: 'You have a formula', code: 'List(4) { it * it }', res: '[0, 1, 4, 9]' },
        { op: 'buildList { }', c: 'persimmon', title: 'It depends', code: 'buildList {\n    add("tea")\n    if (hungry) add("cake")\n}', res: 'Mutable inside, read-only outside' },
        { op: 'listOfNotNull', c: 'mustard', title: 'Some may be missing', code: 'listOfNotNull(name, nick)', res: 'Without the nulls' },
        { op: '(a..b).map { }', c: 'lake', title: 'You have a range', code: '(1..3).map { "table $it" }', res: '[table 1, table 2, table 3]' },
        { op: 'emptyList()', c: 'rose', title: 'Nothing yet', code: 'val none = emptyList<Int>()', res: 'One shared object, no cost' }
      ] },
      { cols: [
        { table: [['`toList()`', 'a copy', 'stays as it was'], ['`toMutableList()`', 'a copy', 'yours to change'], ['`toSet()`', 'a copy', 'without duplicates'], ['`asSequence()`', 'a view', 'works lazily'], ['`asReversed()`', 'a view', 'sees later changes']], head: ['Function', 'Gives', 'Good to know'], title: '`to` copies, `as` looks' },
        { list: [['`listOf`', '`mutableListOf`, `buildList`'], ['`setOf`', '`mutableSetOf`, `buildSet`'], ['`mapOf`', '`mutableMapOf`, `buildMap`'], ['`""`', '`StringBuilder`, `buildString`']], title: 'Each kind has a family' }
      ] },
      { strip: [['Experimental in 2.5', '`val a: List<Int> = [1, 2]` needs the option `-Xcollection-literals`.'], ['It may still change', 'Code that uses it can break with the next compiler.'], ['Until then', '`listOf(1, 2)` is short enough.']], title: 'Bracket literals', bad: true },
      { note: 'Build it in one place, then hand it out read-only. Most bugs with lists come from somebody changing them later.' }
    ]
  });
})();
