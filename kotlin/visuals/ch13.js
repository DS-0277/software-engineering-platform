/* Chapter 13: Testing and quality */
(function () {
  'use strict';
  KTLAB.custom('green-lab', function (box) {
    var a = 6, op1 = '<', b = 18, op2 = '<', mid = 5, touched = false;
    var tests = [['a child of 5 is free', 5, 0, 1], ['a teenager of 12 pays 5', 12, 5, 1], ['an adult of 30 pays 10', 30, 10, 1], ['six already pays 5', 6, 5, 0], ['eighteen pays 10', 18, 10, 0], ['seventeen pays 5', 17, 5, 0]];
    var goals = KTLAB.goals(['Keep all three tests green, but let a child of 6 in for free', 'Switch on a test that catches it', 'Switch on all tests and make them green']), sneaky = false;
    function price(n) { return (op1 === '<' ? n < a : n <= a) ? 0 : (op2 === '<' ? n < b : n <= b) ? mid : 10; }
    var fn = el('pre', { class: 'kl-code' }), list = el('div', { style: 'display:grid;gap:7px' }), sum = el('div', { class: 'kl-card' });
    function stepper(label, get, set, min, max) {
      var out = el('b', { text: get(), style: 'min-width:2em;text-align:center' }), go = function (d) { return function () { set(Math.max(min, Math.min(max, get() + d))); out.textContent = get(); touched = true; draw(); }; };
      var m = el('button', { type: 'button', class: 'btn small', text: '−', 'aria-label': label + ' smaller' }), p = el('button', { type: 'button', class: 'btn small', text: '+', 'aria-label': label + ' larger' }); m.addEventListener('click', go(-1)); p.addEventListener('click', go(1));
      return el('div', { class: 'kl-row', style: 'align-items:center' }, [el('span', { text: label, style: 'min-width:8.5em' }), m, out, p]);
    }
    function opSeg(set, v) { var s = KTLAB.seg(['<', '<='], function (i) { set(['<', '<='][i]); touched = true; draw(); }, true); s.set(v === '<' ? 0 : 1); return s; }
    function draw() {
      fn.innerHTML = window.highlightCode('fun price(age: Int) = when {\n    age ' + op1 + ' ' + a + ' -> 0\n    age ' + op2 + ' ' + b + ' -> ' + mid + '\n    else -> 10\n}', 'kotlin').split('\n').map(function (l) { return '<span class="ln">' + l + '</span>'; }).join('');
      list.innerHTML = ''; var on = 0, bad = 0, all = 0;
      tests.forEach(function (t) {
        var got = price(t[1]), ok = got === t[2], c = el('input', { type: 'checkbox' }); c.checked = !!t[3]; if (t[3]) { on++; if (!ok) bad++; } if (ok) all++;
        c.addEventListener('change', function () { t[3] = c.checked ? 1 : 0; touched = true; draw(); });
        list.appendChild(el('label', { class: 'kl-card', style: 'display:flex;gap:10px;align-items:flex-start;padding:8px 12px;cursor:pointer;border-left:6px solid ' + (!t[3] ? '#b9a27a' : ok ? '#48691f' : '#a83422') }, [c, el('span', { style: 'min-width:0', html: '<b>' + t[0] + '</b>' + (t[3] ? '<br><span style="font-size:14.5px">' + (ok ? 'passed' : 'Expected &lt;' + t[2] + '&gt;, actual &lt;' + got + '&gt;.') + '</span>' : '<br><span style="font-size:14.5px">not written yet</span>') })]));
      });
      var six = price(6) === 0, others = price(5) === 0 && price(12) === 5 && price(30) === 10;
      sum.innerHTML = '<b>' + (on - bad) + ' passed, ' + bad + ' failed</b><p style="margin:.3em 0 0">' + (bad ? 'Red tells you where to look.' : all === tests.length ? 'And the function really is right.' : 'All green. But is the function right? A test that you have not written cannot warn you.') + '</p>';
      if (!touched) { sneaky = six && others; return; }
      if (six && others && !bad) { sneaky = true; goals.done(0); }
      if (six && tests[3][3]) goals.done(1);
      if (on === tests.length && !bad) goals.done(2);
    }
    var ctl = el('div', { style: 'display:grid;gap:9px' }, [
      el('div', { class: 'kl-row', style: 'align-items:center' }, [el('span', { text: 'First line', style: 'min-width:8.5em' }), opSeg(function (v) { op1 = v; }, op1)]), stepper('First border', function () { return a; }, function (v) { a = v; }, 1, 12),
      el('div', { class: 'kl-row', style: 'align-items:center' }, [el('span', { text: 'Second line', style: 'min-width:8.5em' }), opSeg(function (v) { op2 = v; }, op2)]), stepper('Second border', function () { return b; }, function (v) { b = v; }, 13, 25)]);
    box.appendChild(el('div', { class: 'kl-two' }, [el('div', { style: 'display:grid;gap:12px;align-content:start' }, [el('p', { style: 'margin:0', html: 'The rule: <b>under 6 free, under 18 pay 5, all others 10.</b>' }), fn, ctl, goals]), el('div', { style: 'display:grid;gap:12px;align-content:start' }, [sum, list])]));
    touched = false; draw();
  });

  KT3D.lab('fast-clock-3d', {
    set: 'study', view: { dist: 12, y: 1.45, z: 0.3, pitch: 0.24 },
    actors: {
      clock: ['clock', { x: 0, y: 1.9, z: 0.0, s: 1.5, tag: 'currentTime = 0', tone: 'dark', info: ['The virtual clock', 'It moves only when the test moves it, or when everybody is waiting.'] }],
      hand: ['hand', { x: 0, y: 1.9, z: 0.28, s: 1.5, rz: 0 }],
      test: ['bot', { x: -3.6, z: 1.3, s: 1.0, ry: 0.5, tag: 'runTest', tone: 'plum', info: ['The test', 'A coroutine as well.'] }],
      a: ['mug', { x: 2.6, y: 0.75, z: 1.9, s: 1.0, tint: 'teal', tag: 'delay(1000)', tone: 'teal', vis: 0, info: ['A coroutine', 'Ready at 1000.'] }],
      b: ['mug', { x: 4.2, y: 0.75, z: 1.4, s: 1.0, tint: 'mustard', tag: 'delay(5000)', tone: 'mustard', vis: 0, info: ['Another coroutine', 'Ready at 5000.'] }],
      table: ['table', { x: 3.4, z: 1.6, s: 0.72, sx: 1.3 }],
      bell: ['bell', { x: -1.3, y: 0, z: 2.6, s: 0.9, vis: 0, tag: 'passed', tone: 'moss' }]
    },
    scenes: [
      { tab: 'Jump', code: kt`
@Test fun tea() = runTest {
    assertEquals("tea", slowTea())      // delay(3_600_000)
    assertEquals(3_600_000, currentTime)
}`, start: ['An hour of tea', 'The function waits for an hour. The test should not.'], steps: [
        { t: 'Everybody waits', p: 'The only coroutine is suspended in <code>delay</code>. Nothing else is left to do.', line: [2], do: { test: { idle: 'nod', tag: 'waiting', tone: 'grey' } } },
        { t: 'So the clock jumps', p: 'To the next moment at which something is due. In real time this takes no time at all.', line: [2], do: { hand: { rz: -12.56 }, clock: { tag: 'currentTime = 3 600 000', tone: 'persimmon' } } },
        { t: 'And on it goes', p: 'The test can even check that it was exactly one hour.', line: [3], do: { test: { idle: '', tag: 'runTest', tone: 'plum', arm: [2.2, 2.2], eye: 'green' }, bell: { vis: 1, idle: 'shake' } } }
      ] },
      { tab: 'By hand', code: kt`
launch { delay(1000); a = true }
launch { delay(5000); b = true }
runCurrent()
advanceTimeBy(1000)
runCurrent()
advanceUntilIdle()`, start: ['You turn the hand', 'Two coroutines, and you want to look in between.'], steps: [
        { t: 'Two launches', p: 'They are only on the list so far. Neither has begun.', line: [1, 2], do: { a: { vis: 1 }, b: { vis: 1 } } },
        { t: 'runCurrent()', p: 'Both start and get as far as their <code>delay</code>. The clock still shows 0.', line: [3], do: { a: { idle: 'nod' }, b: { idle: 'nod' } } },
        { t: 'advanceTimeBy(1000)', p: 'The clock shows 1000. What is due at <b>exactly</b> 1000 has not run yet.', line: [4], do: { hand: { rz: -1.26 }, clock: { tag: 'currentTime = 1000' } } },
        { t: 'runCurrent()', p: 'Now the first one is finished. The second goes on waiting. Here you can check both.', line: [5], do: { a: { idle: '', tag: 'a = true', tone: 'moss' } } },
        { t: 'advanceUntilIdle()', p: 'Go on until nobody waits any more.', line: [6], do: { hand: { rz: -6.28 }, clock: { tag: 'currentTime = 5000' }, b: { idle: '', tag: 'b = true', tone: 'moss' }, bell: { vis: 1, idle: 'shake' } } }
      ] },
      { tab: 'Real time', code: kt`
class Repo {
    suspend fun load() = withContext(Dispatchers.IO) {
        delay(2000); "data"
    }
}`, start: ['A hole in the test', 'The dispatcher is written into the class.'], steps: [
        { t: 'Off to real threads', p: 'On <code>Dispatchers.IO</code> the virtual clock has no power.', line: [2], do: { a: { vis: 1, tag: 'on a real thread', tone: 'red' }, test: { idle: 'nod', tone: 'grey', tag: 'waiting' } } },
        { t: 'The test takes two seconds', p: 'One such test is no problem. With 500 of them nobody runs the tests any more.', line: [2, 3], do: { hand: { rz: -0.2 }, clock: { idle: 'shake', tone: 'red', tag: 'currentTime = 0' } }, pop: ['amber', 'Really waiting', 'Hand the dispatcher in through the constructor. The test passes StandardTestDispatcher(testScheduler).', 0, 'Back to the virtual clock'] }
      ] }
    ]
  });

  KTINFO.sheet('testing-toolbox', {
    title: 'The testing toolbox', c: 'teal', sub: 'What each library is for, and when you can do without.',
    blocks: [
      { cards: [
        { op: 'kotlin.test', c: 'teal', title: 'The basis', text: 'Assertions and `@Test`, on every platform.', code: 'assertEquals(5, 2 + 3)', res: 'Always' },
        { op: 'coroutines-test', c: 'lake', title: 'The clock', text: '`runTest` with virtual time.', code: 'advanceTimeBy(1000)', res: 'As soon as something suspends' },
        { op: 'Kotest', c: 'plum', title: 'The language', text: 'Many styles, readable matchers, property tests.', code: 'list shouldHaveSize 3', res: 'If you like the style' },
        { op: 'MockK', c: 'persimmon', title: 'The stand-in', text: 'Answers calls and remembers them.', code: 'every { api.get() } returns 5', res: 'If there is no interface for a fake' },
        { op: 'Turbine', c: 'mustard', title: 'The tap', text: 'Takes values out of a flow one by one.', code: 'flow.test { awaitItem() }', res: 'For tests with many flows' },
        { op: 'Kover', c: 'moss', title: 'The map', text: 'Shows which lines no test has touched.', code: './gradlew koverHtmlReport', res: 'To find gaps, not as a target' }
      ] },
      { pair: [
        { title: 'Fake', c: 'teal', text: 'A small implementation of your own.', rows: [['class FakeMailer : Mailer {\n    val sent = mutableListOf<Mail>()\n    override fun send(m: Mail) { sent += m }\n}', 'one class for all tests']] },
        { title: 'Mock', c: 'persimmon', text: 'Described anew in each test.', rows: [['val mailer = mockk<Mailer>()\nevery { mailer.send(any()) } just Runs\nverify { mailer.send(tea) }', 'knows every single call']] }
      ] },
      { cols: [
        { bars: [['Unit tests', 70, 'milliseconds', 'teal'], ['Several parts together', 20, 'seconds', 'mustard'], ['The whole app', 10, 'minutes', 'persimmon']], unit: '%', title: 'A good mixture (rule of thumb)' },
        { strip: [['Prepare', 'the objects the test needs'], ['Act', 'call one function'], ['Check', 'the result, or what the fake has noted']], title: 'The shape of every test' }
      ] },
      { note: 'Ask of each test: which mistake would make it red? If you cannot think of one, delete it.' }
    ]
  });

  KTINFO.sheet('idiom-makeover', {
    title: 'The makeover', c: 'plum', sub: 'Five habits from other languages, and what Kotlin says instead.',
    blocks: [
      { pair: [
        { title: 'Before', c: 'red', rows: [['val n: String\nif (name != null) n = name\nelse n = "guest"', '', true], ['if (user is Admin) {\n    (user as Admin).ban()\n}', '', true], ['val sb = StringBuilder()\nfor (n in names) sb.append(n)\nreturn sb.toString()', '', true], ['fun find(id: Int): User {\n    return users[id]!!\n}', '', true], ['val result: String\nif (ok) result = "yes"\nelse result = "no"', '', true]] },
        { title: 'After', c: 'teal', rows: [['val n = name ?: "guest"', 'the elvis operator'], ['if (user is Admin) user.ban()', 'the smart cast is enough'], ['return names.joinToString("")', 'there is a function for it'], ['fun find(id: Int): User? = users[id]', 'say that it may be missing'], ['val result = if (ok) "yes" else "no"', 'if is an expression']] }
      ] },
      { table: [['Five Booleans as parameters', 'named arguments, or an enum'], ['`Pair<String, Int>` everywhere', 'a data class with a name'], ['`Utils` class', 'extension or top-level functions'], ['`var` for everything', '`val`, and `copy()`'], ['`catch (e: Exception) { }`', 'catch what you can deal with']], head: ['If you see this', 'think of this'], title: 'Smells' },
      { cols: [{ strip: [['Compiler', 'warnings as errors'], ['ktlint or ktfmt', 'the format, automatically'], ['detekt', 'smells and long functions'], ['A person', 'names, sense and design']], title: 'Who checks what?' },
        { list: [['Errors', 'the compiler stops you'], ['Warnings', 'read them, every one'], ['Hints', 'accept them if the code gets clearer'], ['Taste', 'agree on it once in the team']], title: 'What to do about it' }] },
      { note: 'Idiomatic does not mean as short as possible. It means: another Kotlin programmer understands it at first reading.' }
    ]
  });

  KTLAB.custom('allocation-lab', function (box) {
    var way = 0, n = 1000, touched = false, goals = KTLAB.goals(['Find the way with no new objects at all', 'Find a size at which the boxes cost nothing', 'Find a size at which the sequence needs less memory than the list']);
    // boxes for -128..127 are kept ready by the JVM
    function boxes(from, to, step) { var c = 0; for (var i = from; i <= to; i += step) if (i > 127) c++; return c; }
    var W = [
      ['list', 'numbers.map { it * 2 }.filter { it % 3 == 0 }.sum()', function () { return { lists: 2, boxes: boxes(2, 2 * n, 2), helpers: 0 }; }, 'map builds a list with a box for each number, filter builds another list. The lambdas are inlined, so they cost nothing.'],
      ['sequence', 'numbers.asSequence().map { it * 2 }.filter { it % 3 == 0 }.sum()', function () { return { lists: 0, boxes: boxes(2, 2 * n, 2), helpers: 8 }; }, 'No lists in between. But each number still passes through in a box, and every step needs an object for itself, its iterator and its lambda.'],
      ['sumOf', 'numbers.sumOf { if (it % 3 == 0) it * 2 else 0 }', function () { return { lists: 0, boxes: 0, helpers: 1 }; }, 'One pass, inlined, and the sum is a bare Int. Only the iterator of the list is created.'],
      ['IntArray', 'var sum = 0\nfor (x in array) if (x % 3 == 0) sum += x * 2', function () { return { lists: 0, boxes: 0, helpers: 0 }; }, 'Bare numbers, a bare loop. The compiler turns the for over an array into a loop with an index.']
    ];
    var code = el('pre', { class: 'kl-code' }), note = el('p', { class: 'kl-card', style: 'margin:0' }), bars = el('div', { style: 'display:grid;gap:9px' }), lab = el('b');
    var r = el('input', { type: 'range', min: 0, max: 6, step: 1, value: 3, 'aria-label': 'How many numbers' }), SIZES = [10, 50, 200, 1000, 10000, 100000, 1000000];
    r.addEventListener('input', function () { n = SIZES[+r.value]; touched = true; draw(); });
    function total(i) { var o = W[i][2](); return o.lists + o.boxes + o.helpers; }
    function bytes(i) { var o = W[i][2](); return o.boxes * 16 + o.helpers * 24 + (o.lists ? 80 + 4 * (n + Math.floor(n / 3)) : 0); }
    function size(x) { return x < 1000 ? x + ' bytes' : x < 1e6 ? (x / 1000).toFixed(1) + ' kB' : (x / 1e6).toFixed(1) + ' MB'; }
    function fmt(x) { return x.toLocaleString('en-US').replace(/,/g, ' '); }
    function draw() {
      code.innerHTML = window.highlightCode(W[way][1], 'kotlin'); note.textContent = W[way][3]; lab.textContent = fmt(n) + ' numbers: 1 to ' + fmt(n);
      var max = Math.max.apply(null, W.map(function (_, i) { return bytes(i); })) || 1; bars.innerHTML = '';
      W.forEach(function (w, i) {
        var o = w[2](), t = total(i);
        bars.appendChild(el('div', { style: 'display:grid;gap:3px;opacity:' + (i === way ? 1 : .6), html: '<div style="display:flex;flex-wrap:wrap;gap:2px 12px;justify-content:space-between"><b>' + w[0] + '</b><span>' + fmt(t) + (t === 1 ? ' object' : ' objects') + (t ? ', ' + size(bytes(i)) : '') + '</span></div><div style="height:16px;border-radius:8px;background:#d6c19b;overflow:hidden"><div style="height:100%;width:' + (t ? Math.max(1.5, 100 * bytes(i) / max) : 0) + '%;background:' + (t > 100 ? '#a83422' : '#146b66') + '"></div></div>' + (i === way ? '<small style="font-size:14px">boxes ' + fmt(o.boxes) + ', new lists ' + o.lists + ', helpers ' + o.helpers + '</small>' : '') }));
      });
      if (!touched) return; if (total(way) === 0) goals.done(0); if (way < 2 && W[way][2]().boxes === 0) goals.done(1); if (way === 1 && bytes(1) < bytes(0)) goals.done(2);
    }
    var seg = KTLAB.seg(W.map(function (w) { return w[0]; }), function (i) { way = i; touched = true; draw(); }, true);
    box.appendChild(seg);
    box.appendChild(el('div', { class: 'kl-two' }, [el('div', { style: 'display:grid;gap:12px;align-content:start' }, [code, note, el('div', { style: 'display:grid;gap:5px' }, [lab, r]), goals]), el('div', { style: 'display:grid;gap:12px;align-content:start' }, [el('b', { text: 'New objects on the JVM, roughly' }), bars, el('p', { style: 'margin:0;font-size:14.5px', text: 'Boxes from -128 to 127 are kept ready by the JVM. Growing lists copy their array a few times on top of this. The JIT compiler may remove some boxes again.' })])]));
    seg.set(0); touched = false; draw();
  });
})();
