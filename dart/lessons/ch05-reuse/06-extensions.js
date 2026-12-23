window.LESSONS.push({
  id: 'extensions',
  title: 'Extension Methods',
  summary: 'Give new tools to types you did not write.',
  sections: [
    {
      heading: 'A method on somebody else\'s class',
      html: `
        <p>You cannot change <code>String</code>, but you can write an <b>extension</b>: extra methods that look as if they had always been there. Inside, <code>this</code> is the object, and you may leave it out.</p>`,
      examples: [
        { code: dt`
extension Announcements on String {
  String shout() => '\${toUpperCase()}!';
  bool get isPlatform => length <= 3 && int.tryParse(this) != null;
}

void main() {
  print('mind the gap'.shout());
  print('12'.isPlatform);
  print('Oslo'.isPlatform);
}` }
      ]
    },
    {
      heading: 'Getters, operators, generic ones',
      html: `
        <p>Extensions may contain methods, getters, setters and operators, but no fields, because the object has no room for them. They can be generic and work for every kind of list.</p>`,
      examples: [
        { code: dt`
extension Seconds on int {
  Duration get seconds => Duration(seconds: this);
  Duration get minutes => Duration(minutes: this);
}

extension Second<T> on List<T> {
  T? get second => length > 1 ? this[1] : null;
}

void main() {
  print(5.minutes + 30.seconds);
  print(['Oslo', 'Voss'].second);
  print(<int>[].second);
}` }
      ]
    },
    {
      heading: 'Also for null',
      html: `
        <p>An extension on a nullable type may be called on <code>null</code>. That makes small helpers possible that would otherwise need a check every time.</p>`,
      examples: [
        { code: dt`
extension OrEmpty on String? {
  String get orDash => this == null || this!.isEmpty ? '-' : this!;
}

void main() {
  String? note;
  print(note.orDash);
  print('window'.orDash);
}` }
      ]
    },
    {
      heading: 'Decided while compiling',
      html: `
        <p>There is one thing to understand: an extension method is chosen by the type the <b>variable</b> has, while compiling. The object itself knows nothing of it. So it does not work on <code>dynamic</code>, and it cannot replace a method that the class already has.</p>`,
      examples: [
        { expectError: true, code: dt`
extension Announcements on String {
  String shout() => '\${toUpperCase()}!';
}

void main() {
  dynamic text = 'hello';
  print(text.shout());
}` }
      ]
    },
    {
      heading: 'Two with the same name',
      html: `
        <p>If two imported extensions offer the same method, Dart asks you to choose. <code>hide</code> one in the import, or call it by the extension's name: <code>Announcements('hello').shout()</code>. That is also why extensions have names, although you could leave them out.</p>`,
      tip: 'Good extensions feel as if the type had simply forgotten them. If a method only makes sense in one corner of your program, a plain function is clearer.'
    }
  ],
  exercises: [
    {
      id: 'et-words',
      title: 'Words and vowels',
      instructions: `<p>Write an extension <code>Words</code> on <code>String</code> with a getter <code>wordCount</code> (parts separated by one or more spaces, ignoring those at the ends; empty text has 0) and a method <code>truncate(int max)</code>, which cuts longer text and puts <code>...</code> behind it.</p>`,
      starter: dt`
// write the extension here

void main() {
  print('mind the gap');
}`,
      hint: 'trim().split(RegExp(r\'\\s+\')).length, but check for empty text first. truncate: length <= max ? this : \'${substring(0, max)}...\'',
      solution: dt`
extension Words on String {
  int get wordCount {
    final t = trim();
    return t.isEmpty ? 0 : t.split(RegExp(r'\s+')).length;
  }

  String truncate(int max) => length <= max ? this : '\${substring(0, max)}...';
}

void main() {
  print('mind the gap'.wordCount);
  print('mind the gap'.truncate(4));
}`,
      tests: dt`
test('wordCount', () { expect(['mind the gap'.wordCount, '  a   b '.wordCount, ''.wordCount], [3, 2, 0]); });
test('truncate', () { expect('mind the gap'.truncate(4), 'mind...'); expect('Oslo'.truncate(4), 'Oslo'); });`
    },
    {
      id: 'et-list',
      title: 'An average for lists',
      instructions: `<p>Write an extension on <code>Iterable&lt;num&gt;</code> with the getters <code>total</code> and <code>average</code>. For an empty collection both are 0.</p>`,
      starter: dt`
void main() {
  final speeds = [80, 120, 100];
  print(speeds);
}`,
      hint: 'extension Stats on Iterable<num> { num get total => fold<num>(0, (a, b) => a + b); ... }',
      solution: dt`
extension Stats on Iterable<num> {
  num get total => fold<num>(0, (a, b) => a + b);
  double get average => isEmpty ? 0 : total / length;
}

void main() {
  final speeds = [80, 120, 100];
  print(speeds.total);
  print(speeds.average);
}`,
      tests: dt`
test('ints and doubles', () { expect([80, 120, 100].total, 300); expect([1.5, 2.5].average, 2); });
test('sets too', () { expect({1, 2, 3}.average, 2); });
test('empty', () { expect(<int>[].average, 0); expect(<int>[].total, 0); });`
    }
  ],
  quiz: [
    { q: 'What can an extension not have?', options: ['Getters', 'Operators', 'Fields', 'Type parameters'], answer: 2, explain: 'There is no room in the object of another class.' },
    { q: 'The class already has a method <code>shout</code>, and so does your extension. Which one is used?', options: ['The one of the class', 'The one of the extension', 'Both', 'It does not compile'], answer: 0, explain: 'Members of the class always win.' },
    { q: 'Why does an extension method not work on <code>dynamic</code>?', options: ['It would be too slow', 'It is chosen at compile time, by the type of the variable', '<code>dynamic</code> has no methods', 'It does work'], answer: 1, explain: 'At run time the object does not know that the extension exists.' },
    { q: 'What does <code>this</code> mean in an extension on <code>String</code>?', options: ['The extension', 'The text it is called on', '<code>null</code>', 'The file'], answer: 1, explain: 'And you can leave it out, as in a class.' }
  ]
});
