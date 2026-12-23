window.LESSONS.push({
  id: 'parameters',
  title: 'Parameters: Required, Optional, Named',
  summary: 'Four kinds of parameters, default values, and calls that explain themselves.',
  sections: [
    {
      heading: 'Positional parameters',
      html: `
        <p>Plain parameters are matched by their <b>position</b>: first value to first parameter. That is fine for one or two obvious ones. With more, the call becomes a riddle.</p>`,
      examples: [
        { code: dt`
String book(String name, int seats, bool window, bool dog) =>
    '$name: $seats, window $window, dog $dog';

void main() {
  print(book('Ada', 2, false, true));      // what was the true for?
}` }
      ]
    },
    {
      heading: 'Named parameters',
      html: `
        <p>Put parameters in <b>braces</b>, and they get a name in the call. The order no longer matters, and the call explains itself. Named parameters may be left out, so each needs one of three things: a default value, the word <code>required</code>, or a type that allows <code>null</code>.</p>`,
      examples: [
        { code: dt`
String book(
  String name, {
  required int seats,
  bool window = false,
  String? note,
}) =>
    '$name: $seats, window $window, note $note';

void main() {
  print(book('Ada', seats: 2));
  print(book('Ben', window: true, seats: 1, note: 'late'));
  print(book(seats: 3, 'Cleo'));          // names can stand anywhere
}` },
        { caption: 'A required name was forgotten:', expectError: true, code: dt`
String book(String name, {required int seats}) => '$name: $seats';

void main() {
  print(book('Ada'));
}` }
      ]
    },
    {
      heading: 'Optional by position',
      html: `
        <p>Square <b>brackets</b> make parameters optional but keep them in order. You can leave out the last ones, not one in the middle. A function can have either brackets or braces, not both.</p>`,
      examples: [
        { code: dt`
String train(String city, [String time = 'now', int? platform]) =>
    platform == null ? '$city, $time' : '$city, $time, platform $platform';

void main() {
  print(train('Oslo'));
  print(train('Oslo', '08:15'));
  print(train('Oslo', '08:15', 4));
}` }
      ]
    },
    {
      heading: 'Which one should I use?',
      html: `
        <ul><li>One or two values that are obvious from the function's name: <b>positional</b>. <code>max(3, 5)</code>.</li><li>Everything else, and every <code>bool</code>: <b>named</b>.</li><li>An optional last value that is obvious too: <b>brackets</b>. <code>list.sublist(1, [4])</code>.</li></ul>
        <p>Flutter follows this rule everywhere, so its code reads almost like a form that has been filled in.</p>`,
      examples: [
        { code: dt`
void announce(String text, {int times = 1, bool loud = false}) {
  for (var i = 0; i < times; i++) {
    print(loud ? text.toUpperCase() : text);
  }
}

void main() {
  announce('Mind the gap');
  announce('Doors closing', times: 2, loud: true);
}` }
      ],
      tip: 'Add a comma after the last argument when a call is long. <code>dart format</code> decides about line breaks for you, and everybody\'s code looks the same.'
    },
    {
      heading: 'Defaults are constants',
      html: `
        <p>A default value must be known at compile time: a number, a text, a <code>const</code> list. If the default has to be calculated, accept <code>null</code> and fill it in inside the function with <code>??=</code>, which gives a value only when there is none.</p>`,
      examples: [
        { code: dt`
String stamp(String text, {DateTime? at}) {
  at ??= DateTime(2026, 1, 1);
  return '\${at.year}: $text';
}

void main() {
  print(stamp('checked'));
  print(stamp('checked', at: DateTime(2030)));
}` }
      ]
    }
  ],
  exercises: [
    {
      id: 'pa-ticket',
      title: 'A clear ticket',
      instructions: `<p>Rewrite <code>ticket</code> so that only <code>to</code> is positional. Named: <code>seats</code>, with 1 as its default, and <code>returnTrip</code>, with <code>false</code>. The text stays: <code>Oslo, 2 seats, return: true</code>.</p>`,
      starter: dt`
String ticket(String to, int seats, bool returnTrip) =>
    '$to, $seats seats, return: $returnTrip';

void main() {
  print(ticket('Oslo', 2, true));
}`,
      hint: 'String ticket(String to, {int seats = 1, bool returnTrip = false}) and change the call in main too.',
      solution: dt`
String ticket(String to, {int seats = 1, bool returnTrip = false}) =>
    '$to, $seats seats, return: $returnTrip';

void main() {
  print(ticket('Oslo', seats: 2, returnTrip: true));
}`,
      tests: dt`
test('all defaults', () { expect(ticket('Oslo'), 'Oslo, 1 seats, return: false'); });
test('in any order', () { expect(ticket('Voss', returnTrip: true, seats: 3), 'Voss, 3 seats, return: true'); });`
    },
    {
      id: 'pa-label',
      title: 'Do not let anyone forget',
      instructions: `<p>Write <code>label</code> with named parameters: <code>name</code> and <code>weight</code> must be given, <code>fragile</code> is <code>false</code> unless somebody says otherwise. It returns <code>Ada, 12 kg</code>, and with <code>fragile</code> <code>Ada, 12 kg, FRAGILE</code>.</p>`,
      starter: dt`
String label(String name, int weight) => '$name, $weight kg';

void main() {
  print(label('Ada', 12));
}`,
      hint: '{required String name, required int weight, bool fragile = false}. At the end of the text: ${fragile ? \', FRAGILE\' : \'\'}',
      solution: dt`
String label({required String name, required int weight, bool fragile = false}) =>
    '$name, $weight kg\${fragile ? ', FRAGILE' : ''}';

void main() {
  print(label(name: 'Ada', weight: 12));
}`,
      tests: dt`
test('plain', () { expect(label(name: 'Ada', weight: 12), 'Ada, 12 kg'); });
test('fragile', () { expect(label(weight: 3, name: 'Ben', fragile: true), 'Ben, 3 kg, FRAGILE'); });
test('two are required', () { uses(r'required[\s\S]*required', 'Mark name and weight as required.'); });`
    }
  ],
  quiz: [
    { q: 'What do braces around parameters mean?', options: ['They are optional by position', 'They are given by name', 'They are private', 'They have no type'], answer: 1, explain: '<code>book(seats: 2)</code>. Square brackets are the positional ones.' },
    { q: '<code>f({int size})</code> does not compile. Why?', options: ['<code>int</code> is not allowed there', 'If nobody gives a size, <code>size</code> would have no value. Add a default, <code>required</code>, or make it <code>int?</code>', 'Names must be written in capitals', 'Braces need two parameters'], answer: 1, explain: 'Null safety at work: every <code>int</code> has a value.' },
    { q: 'Which call fits <code>f(String a, [int b = 1, int c = 2])</code>?', options: ['<code>f(\'x\', c: 3)</code>', '<code>f(\'x\', 5)</code>', '<code>f(5, \'x\')</code>', '<code>f()</code>'], answer: 1, explain: 'Bracket parameters have no names in the call, and you cannot skip <code>b</code>.' },
    { q: 'Why should a <code>bool</code> parameter be named?', options: ['It is faster', 'The compiler asks for it', 'A bare <code>true</code> in a call says nothing to the reader', 'Positional parameters cannot be <code>bool</code>'], answer: 2, explain: '<code>book(\'Ada\', window: true)</code> can be read without looking anything up.' }
  ]
});
