/* Chapter 17: Interview preparation and review */
(function () {
  'use strict';
  /* 17.1 */
  KTINFO.sheet('question-map', {
    title: 'The map of questions', c: 'plum', sub: 'What is asked at which level, and the short answer to each question.',
    blocks: [
      { cards: [
        { op: 'junior', c: 'moss', title: '"What is it?"', text: 'Types, null safety, functions, classes, collections. Do you write Dart, or another language with other signs?', res: 'Chapters 1 to 4 and 8' },
        { op: 'mid', c: 'lake', title: '"When do you use it?"', text: 'Mixins, patterns, async, streams, generics. Do you choose on purpose?', res: 'Chapters 5 to 7 and 9 to 11' },
        { op: 'senior', c: 'persimmon', title: '"What does it cost?"', text: 'Isolates, variance, public interfaces, tests, platforms. Do you see the consequences?', res: 'Chapters 9 and 12 to 15' }
      ], title: 'Three levels, three kinds of questions' },
      { table: [
        ['`final` or `const`?', 'Once at run time, or fixed when compiling'], ['`??` or `?.`?', 'A value instead of null, or skip the call'], ['Every class an interface?', 'Yes. `implements` takes the shape, not the code'], ['Positional or named?', 'Named as soon as there are more than two, or a `bool`']
      ], head: ['Question', 'The point'], title: 'At the beginning', c: 'moss' },
      { table: [
        ['What happens at `await`?', 'The function pauses, the track is free for others'], ['Microtask or event queue?', 'All microtasks first, then the next event'], ['Record or class?', 'A bundle of values, or a thing with rules'], ['`[1] == [1]`?', '`false`: lists compare by identity, records by value'], ['Broadcast stream?', 'Many listeners, but whoever comes late misses something']
      ], head: ['Question', 'The point'], title: 'With some experience', c: 'lake' },
      { table: [
        ['`List<Cat>` as `List<Animal>`?', 'Allowed. The price is a check at run time when you add'], ['When isolates?', 'For heavy calculation, never for waiting'], ['`base`, `interface`, `final`, `sealed`?', 'What users of the package may do: extend, implement, neither, or the closed family'], ['Dart on the web?', 'One kind of number with JavaScript, no `dart:io`, no isolates']
      ], head: ['Question', 'The point'], title: 'For seniors', c: 'persimmon' },
      { strip: [['Repeat the question', 'in your own words'], ['Ask about the borders', 'empty, null, many at once'], ['Say the point first', 'then the example'], ['Name the limit', 'where it does not fit'], ['Think aloud', 'they can only judge what they hear']], title: 'On the day', c: 'teal' },
      { note: 'A learned answer says what something is. An experienced one says when it is a bad idea.' }
    ]
  });

  /* 17.2: every marked answer is checked by running the program (tests/verify-dart.js) */
  KTLAB.predict('predict-values', [
    { code: dt`
void main() {
  final list = [1, 2, 3];
  list.remove(1);
  list.removeAt(1);
  print(list);
}`, options: ['[2]', '[1]', '[3]', '[1, 3]'], answer: 0, why: '<code>remove(1)</code> takes away the <b>element</b> 1, so [2, 3] is left. <code>removeAt(1)</code> takes away what stands at <b>position</b> 1.' },
    { code: dt`
void main() {
  print([1, 2] == [1, 2]);
  print((1, 2) == (1, 2));
  print(identical(const [1, 2], const [1, 2]));
}`, options: ['true\ntrue\ntrue', 'false\ntrue\ntrue', 'false\nfalse\ntrue', 'false\ntrue\nfalse'], answer: 1, why: 'Lists compare by identity, records by content. And equal <code>const</code> values exist only once.' },
    { code: dt`
void main() {
  print(([1],) == ([1],));
}`, options: ['true', 'false', '([1],)', 'It does not compile'], answer: 1, why: 'A record compares its fields with <code>==</code>. The fields here are two different lists.' },
    { code: dt`
void main() {
  final a = [1];
  final b = a;
  final c = [...a];
  b.add(2);
  print('\${a.length} \${c.length}');
}`, options: ['1 1', '2 1', '2 2', 'It does not compile'], answer: 1, why: '<code>final</code> protects the name, not the list. <code>b</code> is the same list, <code>c</code> is a copy.' },
    { code: dt`
void main() {
  final word = 'tea'..toUpperCase();
  final numbers = [3, 1, 2]..sort();
  print('$word $numbers');
}`, options: ['TEA [1, 2, 3]', 'tea [1, 2, 3]', 'tea [3, 1, 2]', 'TEA [3, 1, 2]'], answer: 1, why: 'A cascade gives back the object itself. <code>sort</code> changes the list, but <code>toUpperCase</code> returns a new text that nobody picks up.' },
    { code: dt`
extension on Object { String get who => 'object'; }
extension on String { String get who => 'string'; }

void main() {
  Object o = 'tea';
  print('\${o.who} \${'tea'.who}');
}`, options: ['string string', 'object string', 'object object', 'It does not compile'], answer: 1, why: 'Which extension is used is decided by the declared type, when compiling.' },
    { code: dt`
class A { String hi() => 'A'; }
mixin M on A { String hi() => 'M\${super.hi()}'; }
mixin N on A { String hi() => 'N\${super.hi()}'; }
class B extends A with M, N {}

void main() => print(B().hi());`, options: ['MNA', 'NMA', 'NA', 'AMN'], answer: 1, why: 'The last mixin lies on top. <code>super</code> goes one step down, to the one before it.' },
    { code: dt`
class A { A() { print('A'); } }
class B extends A {
  final int n;
  B() : n = one() { print('B'); }
  static int one() { print('n'); return 1; }
}

void main() => B();`, options: ['A\nn\nB', 'n\nA\nB', 'B\nA\nn', 'n\nB\nA'], answer: 1, why: 'First the initializer list, then the constructor of the parent, then your own body.' },
    { code: dt`
void main() {
  Object x = 5;
  print(switch (x) {
    num _ => 'number',
    int _ => 'whole number',
    _ => 'other',
  });
}`, options: ['whole number', 'number', 'other', 'number whole number'], answer: 1, why: 'The first case that fits wins. The more special one belongs at the top.' }
  ]);
  KTLAB.predict('predict-time', [
    { code: dt`
void main() {
  final s = [1, 2].map((n) { print('m$n'); return n; });
  print('ready');
  print(s.length);
  print(s.first);
}`, options: ['m1\nm2\nready\n2\n1', 'ready\n2\nm1\n1', 'ready\nm1\nm2\n2\n1', 'ready\n2\n1'], answer: 1, why: '<code>map</code> does nothing until somebody reads. And for the length it need not ask the function: the list knows it.' },
    { code: dt`
void main() {
  final actions = <void Function()>[];
  for (var i = 1; i <= 3; i++) {
    actions.add(() => print(i));
  }
  for (final a in actions) a();
}`, options: ['1\n2\n3', '4\n4\n4', '3\n3\n3', '0\n1\n2'], answer: 0, why: 'In Dart, each round of the loop has its own <code>i</code>.' },
    { code: dt`
void main() {
  var n = 1;
  int f() => n * 10;
  n = 5;
  print(f());
}`, options: ['10', '50', '5', 'It does not compile'], answer: 1, why: 'A closure remembers the variable, not its value.' },
    { code: dt`
Future<void> tea() async {
  print('a');
  await null;
  print('b');
}

void main() {
  tea();
  print('c');
}`, options: ['a\nb\nc', 'a\nc\nb', 'c\na\nb', 'a\nc'], answer: 1, why: 'Up to its first <code>await</code>, an async function runs at once. The rest comes when the track is free.' },
    { code: dt`
import 'dart:async';

void main() {
  Timer.run(() => print('timer'));
  scheduleMicrotask(() => print('micro'));
  Future(() => print('future'));
  print('main');
}`, options: ['main\ntimer\nmicro\nfuture', 'main\nmicro\ntimer\nfuture', 'timer\nmicro\nfuture\nmain', 'main\nmicro\nfuture\ntimer'], answer: 1, why: 'First the current code, then all microtasks, then the events in their order. <code>Future(…)</code> is an event as well.' },
    { code: dt`
Future<void> main() async {
  [1, 2].forEach((n) async {
    await null;
    print(n);
  });
  print('end');
}`, options: ['1\n2\nend', 'end\n1\n2', '1\nend\n2', 'end'], answer: 1, why: '<code>forEach</code> does not wait for the Futures. Take a <code>for</code> loop.' },
    { code: dt`
Future<int> bad() async => throw 'x';

Future<int> f() async {
  try {
    return bad();
  } catch (_) {
    return 1;
  }
}

Future<void> main() async {
  print(await f().catchError((_) => 2));
}`, options: ['1', '2', 'x', '0'], answer: 1, why: 'Without <code>await</code>, the function has left the <code>try</code> before the error arrives. Write <code>return await bad();</code>.' },
    { code: dt`
Stream<int> numbers() async* {
  try {
    yield 1;
    yield 2;
  } finally {
    print('tidy');
  }
}

Future<void> main() async {
  await for (final n in numbers()) {
    print(n);
    break;
  }
  print('end');
}`, options: ['1\nend', '1\ntidy\nend', '1\nend\ntidy', '1\n2\ntidy\nend'], answer: 1, why: '<code>break</code> cancels the subscription. The generator stops at its <code>yield</code> and still runs <code>finally</code>.' },
    { code: dt`
late final String word = make();
String make() { print('make'); return 'tea'; }

void main() {
  print('start');
  print(word + word);
}`, options: ['make\nstart\nteatea', 'start\nmake\nteatea', 'start\nmake\nmake\nteatea', 'start\nteatea'], answer: 1, why: 'A <code>late</code> variable with a value is calculated when it is first read, and only once.' }
  ]);

  /* 17.3 */
  KTLAB.custom('weak-spots', function (box) {
    var per = 1, list, n, miss, body = el('div', { style: 'display:grid;gap:12px' });
    var chapters = (window.CHAPTERS || []).filter(function (c) { return c.id !== 'interview'; });
    var seg = KTLAB.seg([chapters.length + ' questions', chapters.length * 2 + ' questions'], function (i) { per = i + 1; seg.set(i); start(); });
    function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
    function start() {
      list = []; n = 0; miss = [];
      chapters.forEach(function (c, i) {
        var all = [];
        c.lessons.forEach(function (id) { var l = window.LESSONS.filter(function (x) { return x.id === id; })[0]; ((l && l.quiz) || []).forEach(function (q) { all.push({ q: q, l: l, c: i }); }); });
        list = list.concat(shuffle(all).slice(0, per));
      });
      show();
    }
    function show() {
      body.innerHTML = '';
      if (n >= list.length) return report();
      var x = list[n], q = x.q, picked = false, why = el('div', { class: 'kl-card' }), next = KTLAB.btn(n + 1 < list.length ? 'Next question →' : 'Show the report', function () { n++; show(); }, 'run');
      why.hidden = next.hidden = true;
      var opts = el('div', { style: 'display:grid;gap:8px' });
      q.options.forEach(function (o, i) { opts.appendChild(el('button', { type: 'button', class: 'kl-pick', html: o, onclick: function () {
        if (picked) return; picked = true; var ok = i === q.answer; if (!ok) miss.push(x);
        [].forEach.call(opts.children, function (b, j) { b.classList.toggle('good', j === q.answer); b.classList.toggle('wrong', j === i && !ok); });
        why.innerHTML = '<p>' + q.explain + '</p>'; why.hidden = next.hidden = false;
      } })); });
      body.appendChild(el('div', { class: 'kl-card' }, [el('small', { text: 'Question ' + (n + 1) + ' of ' + list.length + ', Chapter ' + (x.c + 1) + ': ' + chapters[x.c].title }), el('div', { html: '<b>' + q.q + '</b>' })]));
      body.appendChild(opts); body.appendChild(why); body.appendChild(el('div', { class: 'kl-row' }, [next]));
    }
    function report() {
      var right = list.length - miss.length, pct = Math.round(right / list.length * 100), grid = el('div', { style: 'display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px' });
      chapters.forEach(function (c, i) {
        var m = miss.filter(function (x) { return x.c === i; }).length, col = !m ? '#4d6b2b' : m < per ? '#8f6207' : '#a83422';
        grid.appendChild(el('div', { class: 'kl-var', style: '--c:' + col }, [el('small', { text: (i + 1) + '. ' + c.title }), el('b', { text: per - m + ' of ' + per })]));
      });
      body.appendChild(el('div', { class: 'kl-card' }, [el('h4', { text: right + ' of ' + list.length + ' right (' + pct + '%)' }), el('p', { text: pct >= 85 ? 'You are ready for the exam.' : pct >= 60 ? 'Good. Look at the lessons below, then take the exam.' : 'Take your time. Begin with the lessons below.' })]));
      body.appendChild(grid);
      if (miss.length) body.appendChild(el('div', { class: 'kl-card', html: '<h4>Worth another look</h4><ul>' + miss.map(function (x) { return '<li><a href="#/lesson/' + x.l.id + '/learn">' + esc(x.l.title) + '</a> (Chapter ' + (x.c + 1) + ')</li>'; }).filter(function (t, i, a) { return a.indexOf(t) === i; }).join('') + '</ul>' }));
      body.appendChild(el('div', { class: 'kl-row' }, [KTLAB.btn('New questions', start, 'run'), el('a', { class: 'btn small', href: '#/final', text: 'To the final exam' })]));
    }
    box.appendChild(el('div', { class: 'kl-row' }, [seg])); box.appendChild(body); seg.set(0); start();
  });
})();
