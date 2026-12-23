window.LESSONS.push({
  id: 'promotion',
  title: 'Type Promotion',
  summary: 'How a check changes the type of a variable, and why it sometimes does not.',
  sections: [
    {
      heading: 'A check that the compiler remembers',
      html: `
        <p>After <code>if (note != null)</code>, Dart treats <code>note</code> as a <code>String</code> inside the braces, without a question mark. You wrote no conversion. The compiler followed your code and knows. This is called <b>promotion</b>.</p>`,
      examples: [
        { code: dt`
void show(String? note) {
  if (note != null) {
    print('\${note.length} letters: $note');   // note is a String here
  } else {
    print('no note');
  }
}

void main() {
  show('Window seat');
  show(null);
}` }
      ]
    },
    {
      heading: 'Leaving early',
      html: `
        <p>It works the other way round too. If the null case has left the function, everything below it is safe. Checks like this at the top keep the rest flat and easy to read.</p>`,
      examples: [
        { code: dt`
int totalLetters(String? a, String? b) {
  if (a == null || b == null) return 0;
  return a.length + b.length;         // both are Strings from here on
}

void main() {
  print(totalLetters('Oslo', 'Voss'));
  print(totalLetters('Oslo', null));
}` }
      ]
    },
    {
      heading: 'The same with is',
      html: `
        <p><code>is</code> promotes as well. After <code>value is int</code>, Dart knows it is a whole number. On the right side of <code>&amp;&amp;</code> the check on the left already counts.</p>`,
      examples: [
        { code: dt`
String describe(Object value) {
  if (value is String && value.isEmpty) return 'empty text';
  if (value is String) return 'text with \${value.length} letters';
  if (value is int) return value.isEven ? 'even' : 'odd';
  return 'something else';
}

void main() {
  print([describe(''), describe('Oslo'), describe(7), describe(2.5)]);
}` }
      ]
    },
    {
      heading: 'When promotion does not work',
      html: `
        <p>Promotion is only allowed if the value <b>cannot change</b> between the check and the use. For a local variable the compiler can see that. For a public field of an object it cannot: another class might replace the field by a getter that gives something different each time.</p>`,
      examples: [
        { expectError: true, code: dt`
class Ticket {
  String? seat;
}

void main() {
  final t = Ticket()..seat = '12A';
  if (t.seat != null) {
    print(t.seat.length);
  }
}` }
      ]
    },
    {
      heading: 'Three ways out',
      html: `
        <ul><li>Copy it into a local variable first.</li><li>Use a pattern: <code>if (t.seat case final seat?)</code> checks and names it in one go (Chapter 6).</li><li>Make the field private <b>and</b> <code>final</code>. Then the compiler can be sure, and it promotes.</li></ul>`,
      examples: [
        { code: dt`
class Ticket {
  String? seat;
  final String? _coach;
  Ticket(this.seat, this._coach);

  String get coachText => _coach != null ? 'coach \${_coach.toUpperCase()}' : 'any coach';
}

void main() {
  final t = Ticket('12a', 'c');

  final seat = t.seat;                    // a local copy
  if (seat != null) print(seat.toUpperCase());

  if (t.seat case final s?) print(s.length);

  print(t.coachText);
}` }
      ],
      tip: '<code>t.seat!</code> after a check would work too, but it throws away the help. If somebody later moves the check, only the crash will tell you.'
    }
  ],
  exercises: [
    {
      id: 'pr-area',
      title: 'No conversions',
      instructions: `<p>Complete <code>size</code>. For a <code>String</code> return its length, for a <code>List</code> its length, for an <code>int</code> the number itself, and for everything else, <code>null</code> included, 0. You need no <code>as</code> and no <code>!</code>.</p>`,
      starter: dt`
int size(Object? value) {
  return 0;
}

void main() {
  print(size('Oslo'));
  print(size([1, 2]));
}`,
      hint: 'if (value is String) return value.length; and the same for List and int.',
      solution: dt`
int size(Object? value) {
  if (value is String) return value.length;
  if (value is List) return value.length;
  if (value is int) return value;
  return 0;
}

void main() {
  print(size('Oslo'));
  print(size([1, 2]));
}`,
      tests: dt`
test('text and list', () { expect(size('Oslo'), 4); expect(size([1, 2]), 2); });
test('a number', () { expect(size(7), 7); });
test('the rest', () { expect(size(null), 0); expect(size(true), 0); });
test('without as and !', () { avoids(r'\bas\b|\w!', 'Let the check do the work.'); });`
    },
    {
      id: 'pr-field',
      title: 'A field that does not promote',
      instructions: `<p>This does not compile. Repair <code>label</code> without using <code>!</code>. A luggage tag with an owner gives <code>ADA</code>, and one without gives <code>unknown</code>.</p>`,
      starter: dt`
class Tag {
  String? owner;
  Tag(this.owner);

  String label() {
    if (owner == null) return 'unknown';
    return owner.toUpperCase();
  }
}

void main() {
  print(Tag('Ada').label());
  print(Tag(null).label());
}`,
      hint: 'Copy the field first: final owner = this.owner; From there on it is a local variable.',
      solution: dt`
class Tag {
  String? owner;
  Tag(this.owner);

  String label() {
    final owner = this.owner;
    if (owner == null) return 'unknown';
    return owner.toUpperCase();
  }
}

void main() {
  print(Tag('Ada').label());
  print(Tag(null).label());
}`,
      tests: dt`
test('with an owner', () { expect(Tag('Ada').label(), 'ADA'); });
test('without', () { expect(Tag(null).label(), 'unknown'); });
test('no promises', () { avoids(r'owner!', 'Try it without the exclamation mark.'); });`
    }
  ],
  quiz: [
    { q: 'What is type promotion?', options: ['A conversion that costs time', 'The compiler treats a variable as a narrower type after a check', 'An <code>int</code> becoming a <code>double</code>', 'A new feature of <code>var</code>'], answer: 1, explain: 'Nothing happens at run time. The compiler only remembers what you checked.' },
    { q: '<code>if (x is String &amp;&amp; x.length &gt; 3)</code>. Why is <code>x.length</code> allowed?', options: ['<code>length</code> exists on everything', 'The left side has already established that <code>x</code> is a <code>String</code>', '<code>&amp;&amp;</code> converts x', 'It is not allowed'], answer: 1, explain: 'The right side of <code>&amp;&amp;</code> only runs if the left side was true.' },
    { q: 'Why is a public field like <code>t.seat</code> not promoted?', options: ['Fields are slower', 'It might be a getter, or change between check and use', 'Only numbers are promoted', 'It would be, with <code>var</code>'], answer: 1, explain: 'Copy it into a local <code>final</code> and check that.' },
    { q: 'After <code>if (a == null) return;</code>, what is the type of the local <code>String? a</code>?', options: ['<code>String?</code>', '<code>String</code>', '<code>Null</code>', '<code>dynamic</code>'], answer: 1, explain: 'The null case has left. What remains is text.' }
  ]
});
