window.LESSONS.push({
  id: 'outside-nulls',
  title: 'Nulls from Outside',
  summary: 'Maps, JSON and user input: check once at the border, then work with clean types.',
  sections: [
    {
      heading: 'Where nulls come from',
      html: `
        <p>Inside your own program, the types protect you. The nulls come from outside: a field missing in a file, an empty box in a form, a key that is not in a map. There, anything can be missing, or have the wrong type.</p>
        <p>The rule: check at the <b>border</b>, once. Behind it, use types without question marks.</p>`,
      examples: [
        { code: dt`
class Station {
  final String name;
  final int platforms;
  Station(this.name, this.platforms);
}

Station? parse(Map<String, Object?> data) {
  final name = data['name'];
  final platforms = data['platforms'];
  if (name is! String || platforms is! int) return null;
  return Station(name, platforms);
}

void main() {
  final good = parse({'name': 'Voss', 'platforms': 3});
  final bad = parse({'name': 'Voss'});
  print('\${good?.name} \${good?.platforms}');
  print(bad);
}` }
      ]
    },
    {
      heading: 'Required, optional, replaceable',
      html: `
        <p>Every value at the border belongs to one of three groups:</p>
        <ul><li>Without it, the whole thing makes no sense: refuse.</li><li>It may be missing: a nullable field.</li><li>There is a sensible default: <code>??</code>.</li></ul>
        <p>Decide this for each field, and write it down in code. <code>as String?</code> is handy here: it accepts text or null and complains about anything else.</p>`,
      examples: [
        { code: dt`
void main() {
  final Map<String, Object?> data = {'name': 'Voss', 'lift': null};
  final name = data['name'] as String;                   // must be there
  final note = data['note'] as String?;                  // may be missing
  final platforms = data['platforms'] as int? ?? 1;      // has a default
  print('$name, $note, $platforms');
}` }
      ]
    },
    {
      heading: 'Missing or null?',
      html: `
        <p>With maps there are two cases that both give <code>null</code>: the key is not there, or it is there with the value null. Usually you do not care. If you do, ask <code>containsKey</code>.</p>`,
      examples: [
        { code: dt`
void main() {
  final form = <String, String?>{'phone': null};
  print(form['phone']);
  print(form['email']);
  print(form.containsKey('phone'));      // answered: "I have none"
  print(form.containsKey('email'));      // not answered at all
}` }
      ]
    },
    {
      heading: 'Say what is wrong',
      html: `
        <p>When you refuse, say which field was missing, and where. The person who sees this message is often not you. A small helper keeps the code short.</p>`,
      examples: [
        { expectError: true, code: dt`
T need<T>(Map<String, Object?> data, String key) {
  final value = data[key];
  if (value is T) return value;
  throw FormatException('"$key" should be a $T, but is $value');
}

void main() {
  final data = {'name': 'Voss', 'platforms': 'three'};
  print(need<String>(data, 'name'));
  print(need<int>(data, 'platforms'));
}` }
      ]
    },
    {
      heading: 'Many at once',
      html: `
        <p>From a list with good and bad entries you often want the good ones. Let <code>parse</code> give null for the bad ones, and take what is left with <code>nonNulls</code>.</p>`,
      examples: [
        { code: dt`
int? toSeats(String text) {
  final n = int.tryParse(text.trim());
  return n != null && n > 0 ? n : null;
}

void main() {
  final typed = ['12', ' 7 ', 'many', '-3', ''];
  final seats = typed.map(toSeats).nonNulls.toList();
  print(seats);
}` }
      ],
      tip: 'Do not spread <code>?</code> through your whole program just because the input may have holes. One nullable value at the border is cheaper than twenty checks behind it.'
    }
  ],
  exercises: [
    {
      id: 'on-parse',
      title: 'The customs desk',
      instructions: `<p>Complete <code>parse</code>. A passenger needs a <code>name</code> (text, not empty). <code>age</code> may be missing. <code>bags</code> is 0 if it is not given. If the name is missing, empty or no text, return <code>null</code>.</p>`,
      starter: dt`
class Passenger {
  final String name;
  final int? age;
  final int bags;
  Passenger(this.name, this.age, this.bags);

  @override
  String toString() => '$name, $age, $bags';
}

Passenger? parse(Map<String, Object?> data) {
  return null;
}

void main() {
  print(parse({'name': 'Ada', 'age': 36}));
  print(parse({'age': 5}));
}`,
      hint: 'final name = data[\'name\']; if (name is! String || name.isEmpty) return null; then data[\'age\'] as int? and data[\'bags\'] as int? ?? 0',
      solution: dt`
class Passenger {
  final String name;
  final int? age;
  final int bags;
  Passenger(this.name, this.age, this.bags);

  @override
  String toString() => '$name, $age, $bags';
}

Passenger? parse(Map<String, Object?> data) {
  final name = data['name'];
  if (name is! String || name.isEmpty) return null;
  return Passenger(name, data['age'] as int?, data['bags'] as int? ?? 0);
}

void main() {
  print(parse({'name': 'Ada', 'age': 36}));
  print(parse({'age': 5}));
}`,
      tests: dt`
test('complete', () { expect('\${parse({'name': 'Ada', 'age': 36, 'bags': 2})}', 'Ada, 36, 2'); });
test('without age and bags', () { expect('\${parse({'name': 'Ben'})}', 'Ben, null, 0'); });
test('no name', () { expect(parse({'age': 5}), null); expect(parse({'name': ''}), null); expect(parse({'name': 7}), null); });`
    },
    {
      id: 'on-sum',
      title: 'Only the good ones',
      instructions: `<p>Complete <code>total</code>. It gets what people typed, ignores everything that is no number, and adds up the rest. Do it in one expression if you like.</p>`,
      starter: dt`
int total(List<String?> typed) {
  return 0;
}

void main() {
  print(total(['12', null, 'x', ' 8 ']));
}`,
      hint: 'typed.nonNulls.map((t) => int.tryParse(t.trim())).nonNulls.fold(0, (a, b) => a + b)',
      solution: dt`
int total(List<String?> typed) {
  return typed.nonNulls
      .map((t) => int.tryParse(t.trim()))
      .nonNulls
      .fold(0, (a, b) => a + b);
}

void main() {
  print(total(['12', null, 'x', ' 8 ']));
}`,
      tests: dt`
test('mixed input', () { expect(total(['12', null, 'x', ' 8 ']), 20); });
test('nothing usable', () { expect(total([null, '', 'a']), 0); expect(total([]), 0); });`
    }
  ],
  quiz: [
    { q: 'Where should you check data from outside?', options: ['Everywhere it is used', 'Once, where it comes in', 'Nowhere, Dart does it', 'Only in tests'], answer: 1, explain: 'Behind the border, the types carry the promise.' },
    { q: 'What does <code>data[\'n\'] as int? ?? 1</code> give when the key is missing?', options: ['An error', '<code>null</code>', '1', '0'], answer: 2, explain: 'The missing key gives null, <code>as int?</code> accepts it, <code>??</code> replaces it.' },
    { q: 'How do you tell "answered with null" from "not answered"?', options: ['You cannot', '<code>map.containsKey(key)</code>', '<code>map[key] == null</code>', '<code>map.isEmpty</code>'], answer: 1, explain: 'Both cases give null when you read the key.' },
    { q: 'What does <code>nonNulls</code> do?', options: ['It throws if there is a null', 'It turns null into 0', 'It gives only the elements that are there, with a type without <code>?</code>', 'It counts the nulls'], answer: 2, explain: 'From <code>Iterable&lt;int?&gt;</code> you get <code>Iterable&lt;int&gt;</code>.' }
  ]
});
