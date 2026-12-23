window.LESSONS.push({
  id: 'extension-types',
  title: 'Extension Types',
  summary: 'A new type around an old value that costs nothing when the program runs.',
  sections: [
    {
      heading: 'All of them are int',
      html: `
        <p>A train number, a platform and a price in cents are all <code>int</code>. Nothing stops you from handing over the price where the platform is wanted. A small class around the number would help, but it creates an extra object each time.</p>
        <p>An <b>extension type</b> gives you the new type without the object. While compiling it is a type of its own. While running there is only the <code>int</code>.</p>`,
      examples: [
        { code: dt`
extension type Platform(int number) {
  bool get isUnderground => number > 20;
}

extension type Cents(int value) {
  String get text => '\${value ~/ 100}.\${(value % 100).toString().padLeft(2, '0')}';
}

void goTo(Platform p) => print('to platform \${p.number}');

void main() {
  goTo(Platform(4));
  print(Cents(1250).text);
}` },
        { caption: 'The mix-up is now a compile error:', expectError: true, code: dt`
extension type Platform(int number) {}
extension type Cents(int value) {}

void goTo(Platform p) => print('to platform \${p.number}');

void main() {
  goTo(Cents(1250));
}` }
      ]
    },
    {
      heading: 'What it can do',
      html: `
        <p>The parentheses hold the <b>representation</b>: the value underneath. The type has only the members you give it. The methods of <code>int</code> are hidden, unless you write <code>implements int</code>. Then an <code>Id</code> also counts as an <code>int</code>.</p>`,
      examples: [
        { code: dt`
extension type Cents(int value) {
  Cents operator +(Cents other) => Cents(value + other.value);
  Cents times(int n) => Cents(value * n);
}

extension type Id(int value) implements int {}

void main() {
  final total = Cents(1250) + Cents(300).times(2);
  print(total.value);
  print(Id(7) + 1);             // an ordinary int comes out
}` }
      ]
    },
    {
      heading: 'Only while compiling',
      html: `
        <p>Here is the price. While the program runs, the wrapper is gone. <code>is Platform</code> really asks <code>is int</code>, and <code>print</code> shows the bare number. So an extension type does not protect you against everything. If you need a real border, with checks that nobody gets around, write a class.</p>`,
      examples: [
        { code: dt`
extension type Platform(int number) {}
extension type Cents(int value) {}

void main() {
  final Object? p = Platform(4);
  print(p);
  print(p is int);
  print(p is Cents);            // true! underneath both are int
}` }
      ]
    },
    {
      heading: 'Checking on the way in',
      html: `
        <p>You can hide the direct constructor with an underscore and offer another that checks.</p>`,
      examples: [
        { expectError: true, code: dt`
extension type Email._(String text) {
  factory Email(String text) {
    if (!text.contains('@')) throw FormatException('not an email', text);
    return Email._(text.toLowerCase());
  }
}

void main() {
  print(Email('Ada@Example.com').text);
  print(Email('nobody').text);
}` }
      ]
    },
    {
      heading: 'When to use one',
      html: `
        <ul><li>Numbers and texts that are easily mixed up: ids, amounts, units.</li><li>A tidy face for something raw, such as a JSON map with getters.</li><li>Talking to JavaScript or C, where every extra object costs time (Chapter 15).</li></ul>
        <p>If you only want to add a method to <code>int</code> everywhere, an extension is enough. If the thing has several values, use a record or a class.</p>`,
      examples: [
        { code: dt`
extension type TrainJson(Map<String, Object?> data) {
  String get name => data['name'] as String;
  int get delay => data['delay'] as int? ?? 0;
}

void main() {
  final t = TrainJson({'name': 'Comet'});
  print('\${t.name}: \${t.delay}');
}` }
      ],
      tip: 'Compare: an <b>extension</b> adds tools to a type you have. An <b>extension type</b> makes a new type. The names are close, the purpose is not.'
    }
  ],
  exercises: [
    {
      id: 'xt-units',
      title: 'Kilometres and miles',
      instructions: `<p>Write two extension types around a <code>double</code>: <code>Km</code> and <code>Miles</code>. <code>Km</code> has a getter <code>miles</code> that gives <code>Miles</code> (divide by 1.609), <code>Miles</code> has a getter <code>km</code> (multiply). Complete <code>isFar</code>, which takes a <code>Km</code> and is true from 100 on.</p>`,
      starter: dt`
bool isFar(double distance) => distance >= 100;

void main() {
  print(isFar(70));      // were these miles or kilometres?
}`,
      hint: 'extension type Km(double value) { Miles get miles => Miles(value / 1.609); }',
      solution: dt`
extension type Km(double value) {
  Miles get miles => Miles(value / 1.609);
}

extension type Miles(double value) {
  Km get km => Km(value * 1.609);
}

bool isFar(Km distance) => distance.value >= 100;

void main() {
  print(isFar(Miles(70).km));
}`,
      tests: dt`
test('there and back', () { expectClose(Km(160.9).miles.value, 100); expectClose(Miles(10).km.value, 16.09); });
test('isFar', () { expect([isFar(Km(99)), isFar(Km(100)), isFar(Miles(70).km)], [false, true, true]); });
test('extension types', () { uses(r'extension type Km', 'Write extension type Km(double value) { ... }'); uses(r'isFar\s*\(\s*Km', 'isFar should ask for Km.'); });`
    },
    {
      id: 'xt-code',
      title: 'A checked booking code',
      instructions: `<p>Write an extension type <code>BookingCode</code> around a <code>String</code>. Its public constructor makes capitals of the text and throws a <code>FormatException</code> unless it then consists of exactly six letters A to Z or digits. A getter <code>spoken</code> puts a hyphen in the middle: <code>ABC-123</code>.</p>`,
      starter: dt`
extension type BookingCode(String text) {
}

void main() {
  print(BookingCode('abc123').text);
}`,
      hint: 'BookingCode._(String text) as the representation, a factory that checks with RegExp(r\'^[A-Z0-9]{6}$\').hasMatch(t)',
      solution: dt`
extension type BookingCode._(String text) {
  factory BookingCode(String text) {
    final t = text.toUpperCase();
    if (!RegExp(r'^[A-Z0-9]{6}$').hasMatch(t)) throw FormatException('bad code', text);
    return BookingCode._(t);
  }
  String get spoken => '\${text.substring(0, 3)}-\${text.substring(3)}';
}

void main() {
  print(BookingCode('abc123').spoken);
}`,
      tests: dt`
test('capitals and hyphen', () { expect(BookingCode('abc123').text, 'ABC123'); expect(BookingCode('abc123').spoken, 'ABC-123'); });
test('refuses nonsense', () { expectThrows<FormatException>(() => BookingCode('abc')); expectThrows<FormatException>(() => BookingCode('abc-12')); });`
    }
  ],
  quiz: [
    { q: 'What is left of <code>Platform(4)</code> when the program runs?', options: ['An object with one field', 'Only the number 4', 'Nothing', 'A text'], answer: 1, explain: 'The wrapper exists while compiling. That is why it costs nothing.' },
    { q: '<code>extension type Id(int v) {}</code>. Does <code>Id(3) + 1</code> compile?', options: ['Yes, it is an int', 'No, only with <code>implements int</code> or your own operator', 'Yes, but it gives text', 'Only on the web'], answer: 1, explain: 'An extension type starts with an empty tool box.' },
    { q: '<code>final Object? p = Platform(4); print(p is Cents);</code> prints <code>true</code>. Why?', options: ['A bug in Dart', 'Underneath, both are <code>int</code>, and at run time only that is left', '<code>Object?</code> is everything', '4 is a number of cents'], answer: 1, explain: 'If the check has to hold at run time, use a class.' },
    { q: 'You want <code>5.minutes</code> to work everywhere. What do you need?', options: ['An extension on <code>int</code>', 'An extension type', 'A mixin', 'A subclass of <code>int</code>'], answer: 0, explain: 'No new type, only one more tool.' }
  ]
});
