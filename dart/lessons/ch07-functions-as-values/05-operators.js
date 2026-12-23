window.LESSONS.push({
  id: 'operators',
  title: 'Operator Overloading',
  summary: 'Teach +, == and [] to your own classes.',
  sections: [
    {
      heading: 'Operators are methods',
      html: `
        <p><code>a + b</code> is a method call. The method is called <code>operator +</code>, belongs to <code>a</code> and gets <code>b</code>. So your own classes can have it too. Money is a good example: adding prices should look like adding.</p>
        <p>Note that <code>*</code> still comes before <code>+</code>. You can give operators a meaning, but not another order.</p>`,
      examples: [
        { code: dt`
class Money(final int cents) {
  Money operator +(Money other) => Money(cents + other.cents);
  Money operator *(int times) => Money(cents * times);
  bool operator <(Money other) => cents < other.cents;

  @override
  String toString() => '\${cents ~/ 100}.\${(cents % 100).toString().padLeft(2, '0')}';
}

void main() {
  final ticket = Money(1250), snack = Money(380);
  print(ticket + snack * 2);
  print(snack < ticket);
}` }
      ]
    },
    {
      heading: 'Which ones?',
      html: `
        <p><code>+ - * / ~/ %</code>, <code>&lt; &gt; &lt;= &gt;=</code>, <code>==</code>, <code>&amp; | ^ ~ &lt;&lt; &gt;&gt; &gt;&gt;&gt;</code>, <code>[]</code>, <code>[]=</code> and the minus in front, which is written <code>operator -()</code> without a parameter. <code>!=</code>, <code>&amp;&amp;</code>, <code>||</code>, <code>??</code> and <code>=</code> cannot be changed. <code>+=</code> works by itself as soon as <code>+</code> exists.</p>`,
      examples: [
        { code: dt`
class Point(final int x, final int y) {
  Point operator -() => Point(-x, -y);
  Point operator +(Point o) => Point(x + o.x, y + o.y);
  String toString() => '($x, $y)';
}

void main() {
  var p = Point(2, 3);
  p += Point(1, 1);
  print(p);
  print(-p);
}` }
      ]
    },
    {
      heading: 'Square brackets',
      html: `
        <p>With <code>[]</code> and <code>[]=</code> an object can be read and written like a list or a map. The index may have any type, also a record.</p>`,
      examples: [
        { code: dt`
class Seats {
  final _names = <(int, String), String>{};

  String? operator []((int, String) seat) => _names[seat];
  void operator []=((int, String) seat, String name) => _names[seat] = name;
}

void main() {
  final seats = Seats();
  seats[(4, 'A')] = 'Ada';
  print(seats[(4, 'A')]);
  print(seats[(4, 'B')]);
}` }
      ]
    },
    {
      heading: 'The type of the right side',
      html: `
        <p>Dart has no overloading by type. There can be only one <code>operator +</code> in a class. If the right side may be of several types, take a common type and look with a <code>switch</code>. Often a second method with a name is clearer.</p>`,
      examples: [
        { expectError: true, code: dt`
class Money(final int cents) {
  Money operator +(Money other) => Money(cents + other.cents);
}

void main() {
  print(Money(100) + 50);
}` }
      ]
    },
    {
      heading: 'With taste',
      html: `
        <p>An operator should do what everybody expects. <code>money + money</code>: yes. <code>train + passenger</code>: better <code>train.board(passenger)</code>. And keep the family together: with <code>==</code> comes <code>hashCode</code>, and with <code>&lt;</code> people expect <code>&gt;</code> as well, or a <code>Comparable</code>.</p>`,
      tip: 'Operators should return a <b>new</b> object and leave both sides as they were. <code>a + b</code> must not change <code>a</code>.'
    }
  ],
  exercises: [
    {
      id: 'op-span',
      title: 'Time spans',
      instructions: `<p>Complete <code>Span(minutes)</code>: <code>+</code> and <code>-</code> with another span (never below 0), <code>*</code> with an <code>int</code>, and <code>&gt;</code> and <code>&lt;</code>. <code>toString</code> gives <code>1h 05m</code>.</p>`,
      starter: dt`
class Span(final int minutes) {
}

void main() {
  print(Span(65));
}`,
      hint: 'Span operator -(Span o) => Span(max(0, minutes - o.minutes)); with import \'dart:math\';',
      solution: dt`
import 'dart:math';

class Span(final int minutes) {
  Span operator +(Span o) => Span(minutes + o.minutes);
  Span operator -(Span o) => Span(max(0, minutes - o.minutes));
  Span operator *(int times) => Span(minutes * times);
  bool operator >(Span o) => minutes > o.minutes;
  bool operator <(Span o) => minutes < o.minutes;

  @override
  String toString() => '\${minutes ~/ 60}h \${(minutes % 60).toString().padLeft(2, '0')}m';
}

void main() {
  print(Span(65) + Span(10) * 2);
}`,
      tests: dt`
test('calculating', () { expect((Span(65) + Span(10) * 2).minutes, 85); expect((Span(30) - Span(10)).minutes, 20); expect((Span(5) - Span(10)).minutes, 0); });
test('comparing', () { expectTrue(Span(5) < Span(6)); expectFalse(Span(5) > Span(6)); });
test('as text', () { expect('\${Span(65)}', '1h 05m'); expect('\${Span(9)}', '0h 09m'); });`
    },
    {
      id: 'op-board',
      title: 'A game board',
      instructions: `<p>Write a class <code>Board</code> of 3 by 3 fields. <code>board[(row, column)]</code> gives a <code>String</code> (<code>.</code> if nothing is there), <code>board[(row, column)] = 'X'</code> sets it. Outside of 0 to 2, both throw a <code>RangeError</code>. <code>toString</code> gives three lines.</p>`,
      starter: dt`
class Board {
}

void main() {
}`,
      hint: 'Keep a list of 9 strings: List.filled(9, \'.\'). The position is row * 3 + column. Check first with RangeError.checkValueInInterval(row, 0, 2).',
      solution: dt`
class Board {
  final _fields = List.filled(9, '.');

  int _at((int, int) place) {
    final (row, column) = place;
    RangeError.checkValueInInterval(row, 0, 2);
    RangeError.checkValueInInterval(column, 0, 2);
    return row * 3 + column;
  }

  String operator []((int, int) place) => _fields[_at(place)];
  void operator []=((int, int) place, String mark) => _fields[_at(place)] = mark;

  @override
  String toString() => [for (var r = 0; r < 3; r++) _fields.sublist(r * 3, r * 3 + 3).join()].join('\n');
}

void main() {
  final board = Board();
  board[(1, 1)] = 'X';
  print(board);
}`,
      tests: dt`
test('read and write', () { final b = Board(); expect(b[(0, 2)], '.'); b[(0, 2)] = 'O'; b[(1, 1)] = 'X'; expect([b[(0, 2)], b[(1, 1)]], ['O', 'X']); expect('$b', '..O\n.X.\n...'); });
test('outside', () { final b = Board(); expectThrows<RangeError>(() => b[(0, 3)]); expectThrows<RangeError>(() => b[(-1, 0)] = 'X'); });`
    }
  ],
  quiz: [
    { q: 'What does Dart do with <code>a + b</code>?', options: ['It always adds numbers', 'It calls the method <code>operator +</code> of <code>a</code> with <code>b</code>', 'It calls a function named <code>add</code>', 'It calls the method of <code>b</code>'], answer: 1, explain: 'The left side decides.' },
    { q: 'You define <code>+</code>. What about <code>+=</code>?', options: ['It works by itself', 'It must be defined too', 'It is not allowed', 'It changes the object'], answer: 0, explain: '<code>a += b</code> is short for <code>a = a + b</code>.' },
    { q: 'Can a class have two versions of <code>operator +</code>, for <code>Money</code> and for <code>int</code>?', options: ['Yes, by the type of the right side', 'No, only one', 'Only with <code>@override</code>', 'Only in an extension'], answer: 1, explain: 'Dart has no overloading. Use a second method with a name.' },
    { q: 'Which operator cannot be defined?', options: ['<code>[]</code>', '<code>&lt;</code>', '<code>&amp;&amp;</code>', '<code>~/</code>'], answer: 2, explain: '<code>&amp;&amp;</code> and <code>||</code> skip their right side sometimes, so they are built in.' }
  ]
});
