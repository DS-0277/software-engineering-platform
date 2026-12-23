window.LESSONS.push({
  id: 'reified',
  title: 'Types That Survive',
  summary: 'While the program runs, a list still knows what it is a list of.',
  sections: [
    {
      heading: 'The label stays on',
      html: `
        <p>In some languages, such as Java, <code>List&lt;String&gt;</code> is only a <code>List</code> once the program runs. In Dart, the type arguments stay. It is called <b>reified</b> generics. So you can ask about them.</p>`,
      examples: [
        { code: dt`
void main() {
  final Object cargo = <String>['tea', 'cake'];
  print(cargo is List<String>);
  print(cargo is List<int>);
  print(cargo is List<Object>);
}` }
      ]
    },
    {
      heading: 'Working with T',
      html: `
        <p>Inside a generic class or function, <code>T</code> is a real type as well. You can use it with <code>is</code>, and even print it. This is how <code>whereType</code> works.</p>`,
      examples: [
        { code: dt`
Iterable<T> pick<T>(Iterable<Object?> all) sync* {
  for (final x in all) {
    if (x is T) yield x;
  }
}

void main() {
  final mixed = [1, 'a', 2, null];
  print(pick<int>(mixed).toList());
  print(pick<String>(mixed).toList());
}` }
      ]
    },
    {
      heading: 'What is in it does not count',
      html: `
        <p>A list with only texts is not automatically a <code>List&lt;String&gt;</code>. The label says what it <b>may</b> contain, not what it contains. This happens all the time with JSON, where everything arrives as <code>List&lt;dynamic&gt;</code>.</p>
        <p><code>List.from</code> copies and finds a wrong element immediately. <code>cast</code> costs nothing, but a wrong element explodes only when somebody reads it.</p>`,
      examples: [
        { expectError: true, code: dt`
void main() {
  final List<dynamic> json = ['tea', 'cake'];
  final names = json as List<String>;
  print(names);
}` },
        { code: dt`
void main() {
  final List<dynamic> json = ['tea', 'cake'];
  final List<String> names = List<String>.from(json);   // a new list, checked now
  final List<String> view = json.cast<String>();        // a window, checked when reading
  print('$names \${view.first}');
}` }
      ]
    },
    {
      heading: 'Finding things by type',
      html: `
        <p>Because <code>T</code> is a real value, a type can be a key. Many Dart packages look up services like this.</p>`,
      examples: [
        { code: dt`
class Services {
  final _all = <Type, Object>{};
  void put<T extends Object>(T service) => _all[T] = service;
  T get<T extends Object>() => _all[T] as T;
}

class Clock {
  String now() => '08:15';
}

void main() {
  final s = Services()..put(Clock());
  print(s.get<Clock>().now());
}` }
      ],
      tip: '<code>x.runtimeType == Train</code> asks for exactly this class, and children do not count. You almost always want <code>x is Train</code>.'
    }
  ],
  exercises: [
    {
      id: 're-first',
      title: 'The first of a kind',
      instructions: `<p>Write <code>firstOf&lt;T&gt;(Iterable&lt;Object?&gt; all)</code>. It returns the first element that is a <code>T</code>, or <code>null</code>. Do not use <code>whereType</code>.</p>`,
      starter: dt`
void main() {
  // print(firstOf<String>([1, 'a', 'b']));
}`,
      hint: 'for (final x in all) { if (x is T) return x; } return null; and the return type is T?',
      solution: dt`
T? firstOf<T>(Iterable<Object?> all) {
  for (final x in all) {
    if (x is T) return x;
  }
  return null;
}

void main() {
  print(firstOf<String>([1, 'a', 'b']));
}`,
      tests: dt`
test('found', () { expect(firstOf<String>([1, 'a', 'b']), 'a'); expect(firstOf<bool>([1, true]), true); });
test('nothing', () { expect(firstOf<List<int>>([<String>[], 1]), null); });
test('by hand', () { avoids('whereType', 'Write the loop yourself.'); });`
    },
    {
      id: 're-json',
      title: 'Names from outside',
      instructions: `<p>Complete <code>names(Object? json)</code>. If <code>json</code> is a list that contains only texts, return them as a real <code>List&lt;String&gt;</code>, otherwise an empty list. Do not let anything crash.</p>`,
      starter: dt`
List<String> names(Object? json) {
  return json as List<String>;
}

void main() {
  final List<dynamic> data = ['Ada', 'Ben'];
  print(names(data));
}`,
      hint: 'if (json is List && json.every((x) => x is String)) return List<String>.from(json);',
      solution: dt`
List<String> names(Object? json) {
  if (json is List && json.every((x) => x is String)) return List<String>.from(json);
  return [];
}

void main() {
  final List<dynamic> data = ['Ada', 'Ben'];
  print(names(data));
}`,
      tests: dt`
test('good data', () { expect(names(<dynamic>['Ada', 'Ben']), ['Ada', 'Ben']); });
test('bad data', () { expect([names(<dynamic>['Ada', 3]), names(null), names('Ada'), names({'a': 1})], [[], [], [], []]); });`
    }
  ],
  quiz: [
    { q: 'What does "reified" mean?', options: ['The type is checked only by the compiler', 'The type arguments still exist while the program runs', 'The type can be changed', 'Types are texts'], answer: 1, explain: 'So <code>x is List&lt;String&gt;</code> gives a real answer.' },
    { q: '<code>List&lt;dynamic&gt; a = [\'x\'];</code> What does <code>a is List&lt;String&gt;</code> give?', options: ['<code>true</code>', '<code>false</code>', 'An error', 'It depends on the content'], answer: 1, explain: 'The label counts, not the content.' },
    { q: 'What is the difference between <code>List&lt;String&gt;.from(a)</code> and <code>a.cast&lt;String&gt;()</code>?', options: ['None', 'The first copies and checks now, the second checks at each read', 'The first is only for numbers', '<code>cast</code> changes the list <code>a</code>'], answer: 1, explain: 'A wrong element appears early in the first case, late in the second.' },
    { q: 'What does <code>if (x is T)</code> do in a generic function?', options: ['It does not compile', 'It checks against the type that was filled in', 'It is always true', 'It checks for a class named T'], answer: 1, explain: 'That is only possible because the types survive.' }
  ]
});
