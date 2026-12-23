window.LESSONS.push({
  id: 'static-equality',
  title: 'Static Members and Equality',
  summary: 'What belongs to the class itself, and when two objects count as the same.',
  sections: [
    {
      heading: 'static: one for all',
      html: `
        <p>A <code>static</code> field or method belongs to the class, not to its objects. There is only one, and you reach it through the class name. Static methods have no <code>this</code>.</p>
        <p>In Dart, functions and constants can also stand outside of any class. So a class that holds nothing but static members is rarely needed.</p>`,
      examples: [
        { code: dt`
class Ticket {
  static const maxSeats = 9;
  static int _next = 1;

  final int id;
  Ticket() : id = _next++;

  static bool isValid(int seats) => seats > 0 && seats <= maxSeats;
}

void main() {
  print(Ticket().id);
  print(Ticket().id);
  print(Ticket.isValid(12));
}` }
      ]
    },
    {
      heading: 'The same, or only equal?',
      html: `
        <p>Two questions sound alike and are not:</p>
        <ul><li><code>identical(a, b)</code>: is it <b>one and the same</b> object?</li><li><code>a == b</code>: do both count as <b>equal</b>?</li></ul>
        <p>For your own classes, <code>==</code> asks the first question unless you say something else. So two tickets with the same content are different.</p>`,
      examples: [
        { code: dt`
class Seat {
  final int row;
  Seat(this.row);
}

void main() {
  final a = Seat(4), b = Seat(4), c = a;
  print(a == b);
  print(a == c);
  print('ab' == 'a' 'b');        // strings compare their content
  print([1] == [1]);             // lists do not!
}` }
      ]
    },
    {
      heading: 'Teaching a class to compare',
      html: `
        <p>Override <code>==</code>, and always <code>hashCode</code> with it. The rule: equal objects must have equal hash codes. Sets and maps look at the hash code first. If it differs, they never ask <code>==</code>.</p>
        <p><code>Object.hash(a, b)</code> mixes several fields into one number.</p>`,
      examples: [
        { code: dt`
class Seat {
  final int row;
  final String side;
  const Seat(this.row, this.side);

  @override
  bool operator ==(Object other) =>
      other is Seat && other.row == row && other.side == side;

  @override
  int get hashCode => Object.hash(row, side);
}

void main() {
  print(Seat(4, 'A') == Seat(4, 'A'));
  print({Seat(4, 'A'), Seat(4, 'A')}.length);
  print({Seat(4, 'A'): 'Ada'}[Seat(4, 'A')]);
}` }
      ]
    },
    {
      heading: 'What goes wrong without hashCode',
      html: `
        <p>If you only write <code>==</code>, comparing works and sets break. The set finds two different hash codes and keeps both.</p>`,
      examples: [
        { code: dt`
class Half {
  final int row;
  Half(this.row);
  @override
  bool operator ==(Object other) => other is Half && other.row == row;
}

void main() {
  print(Half(4) == Half(4));
  print({Half(4), Half(4)}.length);      // 2, although they are equal
}` }
      ]
    },
    {
      heading: 'Do you have to write this?',
      html: `
        <p>Often not. <b>Records</b> (Chapter 6) compare their content by themselves, and enums and constants are single objects anyway. For larger data classes, packages such as <code>equatable</code> or <code>freezed</code> write the code. But you should know what they write.</p>
        <p>For lists there is <code>listEquals</code> in Flutter and <code>ListEquality</code> in <code>package:collection</code>.</p>`,
      tip: 'Only use fields that never change in <code>==</code> and <code>hashCode</code>. If the hash code changes while the object lies in a set, the set cannot find it any more.'
    }
  ],
  exercises: [
    {
      id: 'se-ids',
      title: 'Numbered bags',
      instructions: `<p>Every <code>Bag</code> gets the next free number: the first <code>B1</code>, then <code>B2</code>, and so on, in the field <code>tag</code>. <code>Bag.count</code> tells how many there are so far.</p>`,
      starter: dt`
class Bag {
  final String tag = 'B1';
}

void main() {
  print(Bag().tag);
  print(Bag().tag);
}`,
      hint: 'static int count = 0; and in the initializer list: tag = \'B${++count}\'',
      solution: dt`
class Bag {
  static int count = 0;
  final String tag;
  Bag() : tag = 'B\${++count}';
}

void main() {
  print(Bag().tag);
  print(Bag().tag);
}`,
      tests: dt`
test('counts up', () { Bag.count = 0; expect([Bag().tag, Bag().tag, Bag().tag], ['B1', 'B2', 'B3']); expect(Bag.count, 3); });`
    },
    {
      id: 'se-money',
      title: 'Equal money',
      instructions: `<p>Two <code>Money</code> objects are equal if amount and currency are equal. The currency does not care about capitals: <code>eur</code> and <code>EUR</code> are the same. Make it work in a set too.</p>`,
      starter: dt`
class Money {
  final int cents;
  final String currency;
  Money(this.cents, this.currency);
}

void main() {
  print(Money(500, 'EUR') == Money(500, 'eur'));
}`,
      hint: 'The easiest way: store the currency in capitals right away, in the initializer list. Then == and hashCode are simple.',
      solution: dt`
class Money {
  final int cents;
  final String currency;
  Money(this.cents, String currency) : currency = currency.toUpperCase();

  @override
  bool operator ==(Object other) =>
      other is Money && other.cents == cents && other.currency == currency;

  @override
  int get hashCode => Object.hash(cents, currency);
}

void main() {
  print(Money(500, 'EUR') == Money(500, 'eur'));
}`,
      tests: dt`
test('equal', () { expectTrue(Money(500, 'EUR') == Money(500, 'eur')); });
test('not equal', () { expectFalse(Money(500, 'EUR') == Money(501, 'EUR')); expectFalse(Money(500, 'EUR') == Money(500, 'NOK')); });
test('in a set', () { expect({Money(5, 'EUR'), Money(5, 'eur'), Money(6, 'eur')}.length, 2); });
test('something else entirely', () { final Object o = 'text'; expectFalse(Money(5, 'EUR') == o); });`
    }
  ],
  quiz: [
    { q: 'How do you reach a static field <code>count</code> of <code>Bag</code>?', options: ['<code>Bag().count</code>', '<code>Bag.count</code>', '<code>this.count</code>', '<code>static.count</code>'], answer: 1, explain: 'It belongs to the class. (Inside the class, plain <code>count</code> is enough.)' },
    { q: 'What does <code>[1, 2] == [1, 2]</code> give?', options: ['<code>true</code>', '<code>false</code>, because they are two list objects', 'An error', 'It depends on the elements'], answer: 1, explain: 'Lists do not compare their content. Strings and records do.' },
    { q: 'You override <code>==</code>. What else has to change?', options: ['<code>toString</code>', '<code>compareTo</code>', '<code>hashCode</code>', 'Nothing'], answer: 2, explain: 'Equal objects need equal hash codes, or sets and maps go wrong.' },
    { q: 'What does <code>identical(a, b)</code> ask?', options: ['Is the content equal?', 'Is it one and the same object?', 'Do both have the same class?', 'Do both have the same hash code?'], answer: 1, explain: 'That is stricter than <code>==</code>.' }
  ]
});
