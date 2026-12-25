/* Chapter 17: Interview Preparation and Final Exam */
(function () {
  'use strict';
  KTINFO.sheet('question-map', {
    title: 'The map of questions', c: 'plum', sub: 'Short answers to all of them. Cover the right side and try it yourself first.',
    blocks: [
      { table: [
        ['`let` or `var`?', 'Always `let`, until the compiler complains. `let` with a class holds only the reference still.', '1'],
        ['What is an optional?', 'An enum with two cases: a value, or nothing. The type says that something may be missing.', '3'],
        ['How do you open it?', '`if let`, `guard let`, `??`, `?.` and `switch`. `!` only when `nil` would be a mistake in the program.', '3'],
        ['`if let` or `guard let`?', '`guard` leaves early and keeps the value for the rest. `if` needs it only inside.', '3'],
        ['What does `weak` do?', 'It refers without counting, and becomes `nil` when the object goes.', '11'],
        ['What is a closure?', 'A function without a name that takes along the variables it uses, by reference.', '6'],
        ['What is `Codable`?', 'Two protocols, `Encodable` and `Decodable`. The compiler writes the code for both.', '15']
      ], head: ['Question', 'Short answer', 'Chapter'], title: 'At the beginning', c: 'moss' },
      { table: [
        ['What is a retain cycle?', 'Two objects hold each other, so neither count gets to 0. You find it with the memory graph, or with a `print` in `deinit`.', '11'],
        ['`weak` or `unowned`?', '`weak` if the other one may go first. `unowned` if it surely lives at least as long. Otherwise it crashes.', '11'],
        ['What does `@escaping` mean?', 'The closure is still there after the function has returned: stored, or used in a task.', '6'],
        ['`some` or `any`?', '`some`: one type, fixed, and fast. `any`: a box for changing types.', '8, 9'],
        ['When does an array copy?', 'Not when it is assigned, but at the first change, if somebody else still holds it.', '13'],
        ['What happens at an `await`?', 'The function may pause and frees its thread. Afterwards the world may look different.', '12'],
        ['`Task` or `async let`?', '`async let` ends with its block and is cancelled with it. A `Task { }` lives on its own, and you have to look after it.', '12']
      ], head: ['Question', 'Short answer', 'Chapter'], title: 'With some experience', c: 'mustard' },
      { table: [
        ['What does an actor guarantee?', 'Only one at a time touches its state, so no data races. But at each `await`, others may come in (reentrancy): check again afterwards.', '12'],
        ['What is `Sendable`?', 'Safe to hand to another task: values, actors, and classes that never change.', '12'],
        ['How do you move to Swift 6?', 'Warnings first, module by module, from the outside in. Then switch on language mode 6.', '15'],
        ['Static or dynamic dispatch?', 'Static: fixed when compiling, it can be inlined. Dynamic: looked up in a table at run time. `final` and structs help.', '13'],
        ['Why does an extension method surprise you?', 'If it is not in the protocol itself, the type of the variable decides, not the object behind it.', '8'],
        ['What are generics specialised for?', 'The compiler makes a version for each type. Then there is no box and no table in between.', '9, 13']
      ], head: ['Question', 'Short answer', 'Chapter'], title: 'For seniors', c: 'persimmon' },
      { flow: [['The point', 'One sentence that is right.', null, 'teal'], ['What for', 'When do you take it?', null, 'mustard'], ['The limit', 'Where does it stop, what does it cost?', null, 'rose'], ['From experience', 'A real story, two sentences long.', null, 'moss']], title: 'And then go on: four parts', c: 'teal' },
      { note: 'Do not learn these sentences by heart. Open the chapter, change an example, and explain to somebody what happened.' }
    ]
  });

  KTLAB.predict('predict-values', [
    { code: sw`
struct Point { var x = 0 }
final class Box { var point = Point() }
let a = Box()
let b = a
var p = a.point
p.x = 5
b.point.x = 7
print(a.point.x, p.x)`, options: ['0 5', '7 5', '7 7', '5 5'], answer: 1, why: '<code>a</code> and <code>b</code> are the same box. <code>p</code> is a copy of the point and goes its own way.' },
    { code: sw`
var list = [1, 2, 3]
for n in list {
    list.append(n * 10)
}
print(list.count)`, options: ['3', '6', 'It never ends', 'Fatal error'], answer: 1, why: 'The loop runs over the array as it was at the start. The changes go into a copy.' },
    { code: sw`
var count = 1
let now = { [count] in print(count) }
let later = { print(count) }
count = 9
now()
later()`, options: ['9\n9', '1\n9', '1\n1', '9\n1'], answer: 1, why: 'The capture list copies the value when the closure is made. Without it, the closure sees the variable itself.' },
    { code: sw`
protocol Greeter { }
extension Greeter { func hello() { print("protocol") } }
struct Ada: Greeter { func hello() { print("Ada") } }
let one = Ada()
let two: any Greeter = Ada()
one.hello()
two.hello()`, options: ['Ada\nAda', 'Ada\nprotocol', 'protocol\nprotocol', 'It does not compile'], answer: 1, why: '<code>hello</code> is not a requirement of the protocol. So the type of the variable decides. If it stood in the protocol, both would say Ada.' }
  ]);

  KTLAB.predict('predict-order', [
    { code: sw`
func work() -> Int {
    defer { print("defer 1") }
    defer { print("defer 2") }
    print("work")
    return 3
}
print(work())`, options: ['work\n3\ndefer 1\ndefer 2', 'work\ndefer 1\ndefer 2\n3', 'work\ndefer 2\ndefer 1\n3', 'defer 1\ndefer 2\nwork\n3'], answer: 2, why: '<code>defer</code> runs on leaving, the last one first. Only then does the caller print the 3.' },
    { code: sw`
func check(_ s: String, _ r: Bool) -> Bool {
    print(s, terminator: " ")
    return r
}
if check("a", false) && check("b", true) || check("c", true) {
    print("yes")
}`, options: ['a b c yes', 'a c yes', 'a b yes', 'a'], answer: 1, why: 'After a false <code>a</code>, <code>b</code> is not asked any more. <code>||</code> is weaker and still tries <code>c</code>.' },
    { code: sw`
let names: [String?] = ["Ada", nil, "Bo"]
print(names.compactMap { $0 }.count, names.count, names.first == nil)`, options: ['2 3 false', '3 3 false', '2 2 true', '2 3 true'], answer: 0, why: '<code>compactMap</code> throws away the <code>nil</code>. <code>first</code> is there, and it holds Ada.' },
    { code: sw`
@MainActor func demo() async {
    let task = Task { print("task") }
    print("after")
    await task.value
    print("end")
}
await demo()`, options: ['task\nafter\nend', 'after\ntask\nend', 'after\nend\ntask', 'after\nend'], answer: 1, why: 'The task takes over the main actor, and that one is still busy. It gets its turn at the <code>await</code>.' }
  ]);

  /* 17.3 */
  KTLAB.custom('weak-spots', function (box) {
    var per = 1, list, n, miss, body = el('div', { style: 'display:grid;gap:12px' });
    var chapters = window.CHAPTERS || [];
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
