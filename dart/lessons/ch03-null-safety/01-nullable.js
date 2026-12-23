window.LESSONS.push({
  id: 'nullable',
  title: 'Nullable Types',
  summary: 'What null is, why String and String? are two different types, and what that saves you from.',
  sections: [
    {
      heading: 'Nothing there',
      html: `
        <p>Sometimes there is no value: no second name, no seat reservation, no answer yet. Dart has one word for this, <code>null</code>.</p>
        <p>In many languages, any name can secretly be null, and the program crashes in the middle of something when it is. In Dart the <b>type</b> tells you. <code>String</code> always holds text. <code>String?</code>, with a question mark, holds text <b>or</b> <code>null</code>.</p>`,
      examples: [
        { code: dt`
void main() {
  String city = 'Oslo';
  String? platform;             // no value given, so it is null
  print(city.length);
  print(platform);
  platform = '4B';
  print(platform);
}` },
        { caption: 'A plain type never accepts null:', expectError: true, code: dt`
void main() {
  String city = null;
  print(city);
}` }
      ]
    },
    {
      heading: 'The compiler makes you look',
      html: `
        <p>On a <code>String?</code> you cannot simply call <code>length</code>, because <code>null</code> has no length. This does not compile. The mistake that would crash other programs at night is found here while you type.</p>`,
      examples: [
        { expectError: true, code: dt`
void main() {
  String? note;
  print(note.length);
}` }
      ]
    },
    {
      heading: 'Three questions for every ?',
      html: `
        <p>When you meet a value that may be missing, decide what should happen then:</p>
        <ul><li>Use something else instead: <code>note ?? 'none'</code></li><li>Do nothing: <code>note?.toUpperCase()</code></li><li>Check first: <code>if (note != null) …</code></li></ul>
        <p>The next lessons take these one by one.</p>`,
      examples: [
        { code: dt`
String badge(String name, String? title) {
  if (title == null) return name;
  return '$title $name';
}

void main() {
  print(badge('Lind', null));
  print(badge('Lind', 'Dr.'));
}` }
      ]
    },
    {
      heading: 'Nullable inside collections',
      html: `
        <p>The question mark belongs to one type, so its place matters.</p>
        <ul><li><code>List&lt;String?&gt;</code>: a list that is always there, with possible holes in it.</li><li><code>List&lt;String&gt;?</code>: perhaps no list at all, but if there is one, it has no holes.</li></ul>
        <p>Looking something up in a map always gives a nullable type, because the key may not exist.</p>`,
      examples: [
        { code: dt`
void main() {
  List<String?> seats = ['Ada', null, 'Ben'];
  print(seats.length);
  print(seats.nonNulls.toList());       // without the holes

  final prices = {'Oslo': 40, 'Voss': 25};
  int? price = prices['Paris'];
  print(price);
}` }
      ]
    },
    {
      heading: 'What it buys you',
      html: `
        <p>Dart's null safety is <b>sound</b>. If a type has no question mark, there really is no null, not even through a back door. So nobody has to write checks "just in case", and the compiler can make faster code.</p>`,
      tip: 'Start every type without a question mark. Add one only when "there is none" is a real answer in your program.'
    }
  ],
  exercises: [
    {
      id: 'nl-greet',
      title: 'A guest without a name',
      instructions: `<p>Complete <code>greet</code>. With a name it returns <code>Hello, Ada</code>, with <code>null</code> it returns <code>Hello, stranger</code>.</p>`,
      starter: dt`
String greet(String? name) {
  return 'Hello, $name';
}

void main() {
  print(greet('Ada'));
  print(greet(null));
}`,
      hint: 'if (name == null) return \'Hello, stranger\';',
      solution: dt`
String greet(String? name) {
  if (name == null) return 'Hello, stranger';
  return 'Hello, $name';
}

void main() {
  print(greet('Ada'));
  print(greet(null));
}`,
      tests: dt`
test('with a name', () { expect(greet('Ada'), 'Hello, Ada'); });
test('without', () { expect(greet(null), 'Hello, stranger'); });`
    },
    {
      id: 'nl-find',
      title: 'Found or not',
      instructions: `<p>Write <code>findPlatform(city)</code>. The map says where each train leaves. If a city is not in it, the function returns <code>null</code>. Choose the right return type.</p>`,
      starter: dt`
const platforms = {'Oslo': 1, 'Voss': 3};

// write findPlatform here

void main() {
  print(findPlatform('Voss'));
  print(findPlatform('Paris'));
}`,
      hint: 'platforms[city] already gives null for an unknown city. So the return type is int?',
      solution: dt`
const platforms = {'Oslo': 1, 'Voss': 3};

int? findPlatform(String city) => platforms[city];

void main() {
  print(findPlatform('Voss'));
  print(findPlatform('Paris'));
}`,
      tests: dt`
test('known', () { expect(findPlatform('Oslo'), 1); expect(findPlatform('Voss'), 3); });
test('unknown', () { expect(findPlatform('Paris'), null); });
test('the type says so', () { uses(r'int\?\s+findPlatform', 'It may find nothing, so return int?'); });`
    }
  ],
  quiz: [
    { q: 'What does the question mark in <code>String?</code> mean?', options: ['The compiler is not sure', 'The value is text or <code>null</code>', 'The text may be empty', 'You have to ask for it'], answer: 1, explain: 'Empty text <code>\'\'</code> is still text. <code>null</code> means: there is none.' },
    { q: '<code>String? s;</code> What does <code>s.length</code> do?', options: ['Gives 0', 'Gives <code>null</code>', 'Crashes when it runs', 'Does not compile'], answer: 3, explain: 'You have to decide first what happens when there is nothing.' },
    { q: 'What is <code>List&lt;int?&gt;</code>?', options: ['A list that may be missing', 'A list in which single elements may be missing', 'An empty list', 'The same as <code>List&lt;int&gt;?</code>'], answer: 1, explain: 'The question mark belongs to the type right in front of it.' },
    { q: 'Why does <code>prices[\'Paris\']</code> have the type <code>int?</code>', options: ['Maps always store null', 'The key may not be in the map', 'Because of the quotes', 'To make it slower'], answer: 1, explain: 'No key, no value. The type tells you before it happens.' }
  ]
});
