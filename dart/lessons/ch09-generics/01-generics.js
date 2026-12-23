window.LESSONS.push({
  id: 'generics',
  title: 'Generic Classes and Functions',
  summary: 'Write it once, use it for every type, and lose no checks.',
  sections: [
    {
      heading: 'A place for a type',
      html: `
        <p>You want a box that can hold anything, but each box always the same kind. With <code>Object</code> the box would forget what is inside. So leave a <b>place for a type</b>: <code>&lt;T&gt;</code>. Whoever uses the box fills it in.</p>`,
      examples: [
        { code: dt`
class Box<T>(T content) {
  T content = content;

  T swap(T other) {
    final old = content;
    content = other;
    return old;
  }
}

void main() {
  final seats = Box<int>(12);
  print(seats.swap(14) + 1);        // an int comes out, so + works
  print(seats.content);
  final name = Box('Ada');          // Dart reads T from the value
  print(name.content.toUpperCase());
}` },
        { expectError: true, code: dt`
class Box<T>(var T content);

void main() {
  final seats = Box<int>(12);
  seats.content = 'window';
}` }
      ]
    },
    {
      heading: 'Generic functions',
      html: `
        <p>A function can have a type parameter of its own. <code>T</code> connects what goes in with what comes out.</p>`,
      examples: [
        { code: dt`
T orElse<T>(T? value, T spare) => value ?? spare;

(B, A) turn<A, B>((A, B) pair) => (pair.$2, pair.$1);

void main() {
  int? seat;
  print(orElse(seat, 1) + 1);
  print(turn(('Oslo', 8)));
}` }
      ]
    },
    {
      heading: 'Usually you do not write it',
      html: `
        <p>Dart works the type out from the arguments, or from the place where the result goes. Only when there is nothing to read must you help, such as with an empty list.</p>`,
      examples: [
        { code: dt`
void main() {
  final a = [1, 2];                // List<int>
  final List<num> b = [1, 2];      // List<num>, read from the left
  b.add(2.5);
  final c = <String, int>{};       // nothing to read, so say it
  c['Oslo'] = a.length;
  print('$b $c');
}` }
      ]
    },
    {
      heading: 'Several, and nested',
      html: `
        <p>The usual names are <code>T</code> for a type, <code>K</code> and <code>V</code> for key and value, <code>E</code> for an element, <code>R</code> for a result. Longer names are allowed as well.</p>`,
      examples: [
        { code: dt`
class Cache<K, V> {
  final _known = <K, V>{};
  final V Function(K) _load;
  Cache(this._load);

  V operator [](K key) => _known.putIfAbsent(key, () => _load(key));
}

void main() {
  final lengths = Cache<String, int>((s) {
    print('counting $s');
    return s.length;
  });
  print(lengths['Myrdal']);
  print(lengths['Myrdal']);
}` }
      ],
      tip: 'Do not write a generic class because you might need it one day. Write it when the second type really comes along.'
    }
  ],
  exercises: [
    {
      id: 'ge-stack',
      title: 'A stack',
      instructions: `<p>Write a class <code>Stack&lt;T&gt;</code>: <code>push(T)</code>, <code>pop()</code> returns the last one and removes it, or <code>null</code> if the stack is empty, and the getters <code>top</code> (also <code>T?</code>) and <code>length</code>.</p>`,
      starter: dt`
void main() {
  // final s = Stack<String>();
}`,
      hint: 'A private list inside. T? pop() => _items.isEmpty ? null : _items.removeLast();',
      solution: dt`
class Stack<T> {
  final _items = <T>[];

  int get length => _items.length;
  T? get top => _items.lastOrNull;
  void push(T item) => _items.add(item);
  T? pop() => _items.isEmpty ? null : _items.removeLast();
}

void main() {
  final s = Stack<String>()..push('a')..push('b');
  print('\${s.pop()} \${s.top}');
}`,
      tests: dt`
test('last in, first out', () { final s = Stack<String>()..push('a')..push('b'); expect([s.length, s.top, s.pop(), s.pop(), s.pop()], [2, 'b', 'b', 'a', null]); });
test('for numbers too', () { final s = Stack<int>()..push(4); final int? n = s.pop(); expect(n, 4); });`
    },
    {
      id: 'ge-partition',
      title: 'Split in two',
      instructions: `<p>Write the function <code>partition&lt;T&gt;(Iterable&lt;T&gt; items, bool Function(T) test)</code>. It returns a record of two lists: those that pass, and the rest.</p>`,
      starter: dt`
void main() {
  // print(partition([1, 2, 3], (n) => n.isEven));
}`,
      hint: '(List<T>, List<T>) partition<T>(…) with two empty lists <T>[], and (test(i) ? yes : no).add(i);',
      solution: dt`
(List<T>, List<T>) partition<T>(Iterable<T> items, bool Function(T) test) {
  final yes = <T>[], no = <T>[];
  for (final i in items) {
    (test(i) ? yes : no).add(i);
  }
  return (yes, no);
}

void main() {
  print(partition([1, 2, 3], (n) => n.isEven));
}`,
      tests: dt`
test('numbers', () { final (a, b) = partition([1, 2, 3], (n) => n.isEven); expect(a, [2]); expect(b, [1, 3]); });
test('the type is kept', () { final (List<String> a, _) = partition(['a', 'bb'], (s) => s.length > 1); expect(a, ['bb']); });`
    }
  ],
  quiz: [
    { q: 'What is <code>T</code> in <code>class Box&lt;T&gt;</code>?', options: ['A class named T', 'A place for a type that is filled in when the class is used', 'The type <code>Object</code>', 'A constant'], answer: 1, explain: 'In <code>Box&lt;int&gt;</code>, <code>T</code> is <code>int</code>.' },
    { q: 'Why not simply use <code>Object</code> instead of <code>T</code>?', options: ['It is slower', 'The type would be lost, and you would have to cast when taking things out', '<code>Object</code> cannot hold numbers', 'There is no difference'], answer: 1, explain: 'With <code>T</code>, an <code>int</code> that goes in is an <code>int</code> when it comes out.' },
    { q: 'What is the type of <code>final x = Box(\'Ada\');</code>?', options: ['<code>Box&lt;Object&gt;</code>', '<code>Box&lt;dynamic&gt;</code>', '<code>Box&lt;String&gt;</code>', 'It does not compile'], answer: 2, explain: 'Dart reads it from the argument.' },
    { q: 'When must you write the type argument yourself?', options: ['Always', 'When there is nothing Dart could read it from, such as an empty list', 'Never', 'Only in classes'], answer: 1, explain: '<code>&lt;String&gt;[]</code> instead of <code>[]</code>.' }
  ]
});
