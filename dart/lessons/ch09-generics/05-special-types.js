window.LESSONS.push({
  id: 'special-types',
  title: 'Object, dynamic, void and Never',
  summary: 'The types at the very top, at the very bottom, and in special positions.',
  sections: [
    {
      heading: 'At the top: Object?',
      html: `
        <p>Everything in Dart is an <code>Object?</code>: numbers, texts, functions, null. <code>Object</code> is the same without null. They accept anything, but let you do very little: print, compare, <code>hashCode</code>. To do more, you must check the type first.</p>`,
      examples: [
        { code: dt`
String describe(Object? x) => switch (x) {
  null => 'nothing',
  String s => 'text of \${s.length}',
  num n => 'number $n',
  _ => 'something else',
};

void main() {
  print([describe('Oslo'), describe(3), describe(null), describe(main)]);
}` }
      ]
    },
    {
      heading: 'dynamic: no questions asked',
      html: `
        <p><code>dynamic</code> also accepts anything. The difference: the compiler checks <b>nothing</b> and lets every call pass. Mistakes come to light only when that line runs.</p>
        <p>Use <code>Object?</code> for "could be anything" and <code>dynamic</code> only where there is no other way, such as for JSON right at the border.</p>`,
      examples: [
        { expectError: true, code: dt`
void main() {
  dynamic x = 'Oslo';
  print(x.length);
  print(x.size);
}` }
      ]
    },
    {
      heading: 'void: do not look at it',
      html: `
        <p><code>void</code> says: there is no useful result here. The compiler makes sure that nobody uses it. A callback of type <code>void Function()</code> accepts a function with any result, which is then ignored.</p>`,
      examples: [
        { code: dt`
void announce(void Function() action) => action();

void main() {
  var n = 0;
  announce(() => n++);      // returns an int, and nobody cares
  print(n);
}` }
      ]
    },
    {
      heading: 'At the bottom: Never',
      html: `
        <p>A function of type <code>Never</code> never comes back. It throws, or runs for ever. This helps the compiler: after the call, it knows that nothing more happens, and it can promote.</p>
        <p><code>Never</code> is a child of every type. That is why <code>throw</code> may stand anywhere a value is wanted: <code>final x = y ?? throw ArgumentError();</code>. And <code>null</code> has a type too: <code>Null</code>, with only this one value.</p>`,
      examples: [
        { code: dt`
Never fail(String why) => throw StateError(why);

int seat(String? text) {
  if (text == null) fail('no seat given');
  return int.parse(text);          // text is a String here
}

void main() {
  print(seat('12'));
}` }
      ]
    },
    {
      heading: 'The whole family',
      html: `
        <p>On top <code>Object?</code>, below it <code>Object</code> and <code>Null</code>. Under <code>Object</code> all your classes, <code>num</code> with its children <code>int</code> and <code>double</code>, functions and records. At the very bottom <code>Never</code>. Every type with a question mark is its type plus <code>Null</code>.</p>`,
      tip: 'Turn on <code>strict-casts</code>, <code>strict-inference</code> and <code>strict-raw-types</code> in <code>analysis_options.yaml</code>. Then <code>dynamic</code> can no longer slip in unnoticed. More about this in lesson 14.4.'
    }
  ],
  exercises: [
    {
      id: 'sp-need',
      title: 'Must be there',
      instructions: `<p>Write <code>Never missing(String name)</code>, which throws an <code>ArgumentError</code> with the message <code>&lt;name&gt; is missing</code>. Then complete <code>greeting</code> with it, without <code>!</code>.</p>`,
      starter: dt`
String greeting(Map<String, String> data) {
  final name = data['name'];
  return 'Hello \${name!.toUpperCase()}';
}

void main() {
  print(greeting({'name': 'Ada'}));
}`,
      hint: 'final name = data[\'name\'] ?? missing(\'name\');',
      solution: dt`
Never missing(String name) => throw ArgumentError('$name is missing');

String greeting(Map<String, String> data) {
  final name = data['name'] ?? missing('name');
  return 'Hello \${name.toUpperCase()}';
}

void main() {
  print(greeting({'name': 'Ada'}));
}`,
      tests: dt`
test('there', () { expect(greeting({'name': 'Ada'}), 'Hello ADA'); });
test('not there', () { expectThrows<ArgumentError>(() => greeting({})); });
test('Never, and no !', () { uses(r'Never\s+missing', 'missing should have the type Never.'); avoids(r'name\s*!', 'No exclamation mark needed.'); });`
    },
    {
      id: 'sp-nodynamic',
      title: 'Away with dynamic',
      instructions: `<p><code>area</code> takes <code>dynamic</code> and hopes for the best. Change the parameter to <code>Object?</code>. It gets a number (a square with this side) or a record <code>(int, int)</code>. For anything else, return <code>null</code>.</p>`,
      starter: dt`
num? area(dynamic x) {
  return x * x;
}

void main() {
  print(area(3));
}`,
      hint: 'switch (x) { num n => n * n, (int a, int b) => a * b, _ => null }',
      solution: dt`
num? area(Object? x) => switch (x) {
  num n => n * n,
  (int a, int b) => a * b,
  _ => null,
};

void main() {
  print(area(3));
}`,
      tests: dt`
test('all kinds', () { expect([area(3), area((2, 5)), area('x'), area(null), area(1.5)], [9, 10, null, null, 2.25]); });
test('no dynamic', () { avoids(r'\bdynamic\b', 'Use Object? instead.'); });`
    }
  ],
  quiz: [
    { q: 'What is the difference between <code>Object?</code> and <code>dynamic</code>?', options: ['<code>Object?</code> cannot hold null', 'With <code>Object?</code> you must check before you use it, with <code>dynamic</code> the compiler lets everything pass', '<code>dynamic</code> is only for numbers', 'None'], answer: 1, explain: 'Both accept anything. Only one keeps you safe.' },
    { q: 'What does the return type <code>Never</code> say?', options: ['The function returns null', 'The function never returns normally', 'The function must not be called', 'The result is secret'], answer: 1, explain: 'It throws, or it runs for ever.' },
    { q: 'May <code>() =&gt; n++</code> be passed as a <code>void Function()</code>?', options: ['No, it returns an int', 'Yes, the result is ignored', 'Only with <code>async</code>', 'Only with braces'], answer: 1, explain: '<code>void</code> means that nobody looks at the result.' },
    { q: 'Which type is a child of all others?', options: ['<code>Object</code>', '<code>Null</code>', '<code>Never</code>', '<code>void</code>'], answer: 2, explain: 'So <code>throw</code> fits wherever a value is wanted.' }
  ]
});
