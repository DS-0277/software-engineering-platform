window.LESSONS.push({
  id: 'closures',
  title: 'Closures',
  summary: 'A function that remembers the place where it was made.',
  sections: [
    {
      heading: 'It takes its surroundings along',
      html: `
        <p>A function can use variables from around it. If you carry it away, it keeps them, even when the function that made it finished long ago. Such a function is called a <b>closure</b>. Think of a suitcase: what it needs from home travels with it.</p>`,
      examples: [
        { code: dt`
int Function() counter() {
  var count = 0;
  return () => ++count;
}

void main() {
  final next = counter();
  print(next());
  print(next());
  print(next());
}` }
      ]
    },
    {
      heading: 'Each one has its own',
      html: `
        <p>Every call of <code>counter</code> creates a new variable <code>count</code>, and so a new suitcase. Two counters do not disturb each other.</p>`,
      examples: [
        { code: dt`
int Function() counter() {
  var count = 0;
  return () => ++count;
}

void main() {
  final a = counter(), b = counter();
  a();
  a();
  print('\${a()} \${b()}');
}` }
      ]
    },
    {
      heading: 'The variable, not a copy',
      html: `
        <p>A closure holds the variable itself. If it changes later, the closure sees the new value. That is often useful, and sometimes a surprise.</p>`,
      examples: [
        { code: dt`
void main() {
  var platform = 1;
  final announce = () => 'platform $platform';
  platform = 7;
  print(announce());
}` }
      ]
    },
    {
      heading: 'Closures in loops',
      html: `
        <p>In a <code>for</code> loop, every round has its own variable in Dart. So closures made in a loop behave as you would hope. A variable declared outside is shared by all of them.</p>`,
      examples: [
        { code: dt`
void main() {
  final own = <int Function()>[], shared = <int Function()>[];
  var outside = 0;
  for (var i = 0; i < 3; i++) {
    outside = i;
    own.add(() => i);
    shared.add(() => outside);
  }
  print([for (final f in own) f()]);
  print([for (final f in shared) f()]);
}` }
      ]
    },
    {
      heading: 'What they are good for',
      html: `
        <ul><li><b>Private state</b> without a class: nobody can reach <code>count</code> from outside.</li><li><b>Prepared functions</b>, such as <code>adder(10)</code> from the last lesson.</li><li><b>Callbacks</b> that need to know something: which button, which train.</li></ul>
        <p>A closure also keeps things alive in memory for as long as it lives itself. If you store a callback for a long time, think about what is in its suitcase.</p>`,
      tip: 'When you need more than one action on the same hidden state, a small class is usually easier to read than a closure.'
    }
  ],
  exercises: [
    {
      id: 'cl-tickets',
      title: 'A number machine',
      instructions: `<p>Write <code>machine(int first)</code>. It returns a function without parameters that gives <code>first</code> at the first call, then one more every time.</p>`,
      starter: dt`
void main() {
  // final next = machine(100);
}`,
      hint: 'Keep the number in a variable. return () => n++; gives the old value and then adds one.',
      solution: dt`
int Function() machine(int first) {
  var n = first;
  return () => n++;
}

void main() {
  final next = machine(100);
  print('\${next()} \${next()}');
}`,
      tests: dt`
test('counts on', () { final m = machine(100); expect([m(), m(), m()], [100, 101, 102]); });
test('each its own', () { final a = machine(1), b = machine(50); a(); expect([a(), b()], [2, 50]); });`
    },
    {
      id: 'cl-memo',
      title: 'Do not work twice',
      instructions: `<p>Write <code>remember(int Function(int) slow)</code>. It returns a function that asks <code>slow</code> only once for each number and then answers from memory. Keep the known answers in a <code>Map</code>.</p>`,
      starter: dt`
void main() {
  // final fast = remember((n) => n * n);
}`,
      hint: 'final known = <int, int>{}; return (n) => known.putIfAbsent(n, () => slow(n));',
      solution: dt`
int Function(int) remember(int Function(int) slow) {
  final known = <int, int>{};
  return (n) => known.putIfAbsent(n, () => slow(n));
}

void main() {
  final fast = remember((n) {
    print('working on $n');
    return n * n;
  });
  print(fast(4));
  print(fast(4));
}`,
      tests: dt`
test('asks only once', () { var calls = 0; final f = remember((n) { calls++; return n * 10; }); expect([f(3), f(3), f(4), f(3)], [30, 30, 40, 30]); expect(calls, 2, 'slow should be asked once for each number.'); });`
    }
  ],
  quiz: [
    { q: 'What is a closure?', options: ['A function without a name', 'A function together with the variables it uses from its surroundings', 'A closed class', 'The end of a program'], answer: 1, explain: 'It may have a name or not.' },
    { q: '<code>var x = 1; final f = () =&gt; x; x = 5; print(f());</code> What is printed?', options: ['1', '5', 'An error', 'null'], answer: 1, explain: 'The closure holds the variable, not a copy of the value.' },
    { q: '<code>for (var i = 0; i &lt; 3; i++) list.add(() =&gt; i);</code> What do the three functions return?', options: ['3, 3, 3', '0, 1, 2', '2, 2, 2', 'An error'], answer: 1, explain: 'Every round has its own <code>i</code>.' },
    { q: 'What may happen if you store a callback for a very long time?', options: ['It becomes slower at every call', 'Everything it refers to stays in memory as well', 'It forgets its variables', 'Nothing'], answer: 1, explain: 'The suitcase stays packed for as long as somebody holds it.' }
  ]
});
