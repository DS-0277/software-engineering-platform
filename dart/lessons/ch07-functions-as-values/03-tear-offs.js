window.LESSONS.push({
  id: 'tear-offs',
  title: 'Tear-offs',
  summary: 'Pass a method or a constructor on without wrapping it.',
  sections: [
    {
      heading: 'A lambda too many',
      html: `
        <p>Look at <code>(x) =&gt; print(x)</code>. It takes something and only passes it on. Then you can hand over <code>print</code> itself. A method that you take without calling it is named a <b>tear-off</b>: you tear it off like a slip of paper.</p>`,
      examples: [
        { code: dt`
void main() {
  final stops = ['Oslo', 'Voss'];
  stops.forEach((s) => print(s));
  stops.forEach(print);
}` }
      ]
    },
    {
      heading: 'Methods remember their object',
      html: `
        <p>You can tear a method off an object too. It stays tied to that object, like a small closure.</p>`,
      examples: [
        { code: dt`
class Bell(final String sound) {
  void ring(int times) => print(sound * times);
}

void main() {
  final f = Bell('ding ').ring;
  f(2);
  final seen = <int>[];
  [3, 1, 2].forEach(seen.add);
  print(seen);
}` }
      ]
    },
    {
      heading: 'Constructors',
      html: `
        <p>Constructors work as well. A named one by its name, the unnamed one with <code>.new</code>. This is the shortest way from data to objects.</p>`,
      examples: [
        { code: dt`
class Train(final String name) {
  Train.express(String city) : this('$city Express');
  String toString() => 'Train($name)';
}

void main() {
  final names = ['Oslo', 'Voss'];
  print(names.map(Train.new).toList());
  print(names.map(Train.express).toList());
  print(['1', '20'].map(int.parse).toList());
}` }
      ]
    },
    {
      heading: 'It has to fit',
      html: `
        <p>The type of the torn-off function must match. <code>int.tryParse</code> returns <code>int?</code>, so the list gets nullable numbers. And a method with other parameters does not fit at all.</p>
        <p><code>length</code> is a getter, not a method. There is nothing to tear off, so here the lambda is right: <code>(w) =&gt; w.length</code>.</p>`,
      examples: [
        { expectError: true, code: dt`
void main() {
  final words = ['a', 'bb'];
  print(words.map(String.length).toList());
}` }
      ]
    },
    {
      heading: 'When not to',
      html: `
        <p><code>map((s) =&gt; s.trim())</code> cannot become a tear-off, because <code>trim</code> is called <b>on</b> the element. A tear-off fits only if the element is the <b>argument</b>.</p>`,
      tip: 'The analyzer suggests tear-offs by itself: the lint is called <code>unnecessary_lambdas</code>.'
    }
  ],
  exercises: [
    {
      id: 'to-shorter',
      title: 'Cut the lambdas',
      instructions: `<p>Rewrite <code>load</code> so that it contains no <code>=&gt;</code> at all. It turns texts such as <code>['3', '10']</code> into <code>Ticket</code> objects, by way of numbers.</p>`,
      starter: dt`
class Ticket(final int number);

List<Ticket> load(List<String> texts) {
  return texts.map((t) => int.parse(t)).map((n) => Ticket(n)).toList();
}

void main() {
  print(load(['3', '10']).length);
}`,
      hint: 'int.parse and Ticket.new',
      solution: dt`
class Ticket(final int number);

List<Ticket> load(List<String> texts) {
  return texts.map(int.parse).map(Ticket.new).toList();
}

void main() {
  print(load(['3', '10']).length);
}`,
      tests: dt`
test('still works', () { expect(load(['3', '10']).map((t) => t.number).toList(), [3, 10]); });
test('without lambdas', () { avoids(r'=>', 'Pass the functions themselves.'); uses(r'Ticket\.new', 'Tear off the constructor.'); });`
    },
    {
      id: 'to-pipe',
      title: 'A chain of steps',
      instructions: `<p>Write <code>pipe(String text, List&lt;String Function(String)&gt; steps)</code>, which sends the text through all steps, one after the other. Then write the functions <code>trimmed</code> and <code>loud</code> (capitals), so that <code>pipe('  hi ', [trimmed, loud])</code> gives <code>HI</code>.</p>`,
      starter: dt`
void main() {
}`,
      hint: 'for (final step in steps) { text = step(text); }',
      solution: dt`
String pipe(String text, List<String Function(String)> steps) {
  for (final step in steps) {
    text = step(text);
  }
  return text;
}

String trimmed(String s) => s.trim();
String loud(String s) => s.toUpperCase();

void main() {
  print(pipe('  hi ', [trimmed, loud]));
}`,
      tests: dt`
test('two steps', () { expect(pipe('  hi ', [trimmed, loud]), 'HI'); });
test('order and none', () { expect(pipe('a', []), 'a'); expect(pipe('a', [(s) => '\${s}b', (s) => '$s$s']), 'abab'); });`
    }
  ],
  quiz: [
    { q: 'What is a tear-off?', options: ['A deleted method', 'A function or method used as a value, without calling it', 'A lambda with one line', 'A part of a string'], answer: 1, explain: '<code>list.forEach(print)</code> is the best-known example.' },
    { q: 'How do you pass on the unnamed constructor of <code>Train</code>?', options: ['<code>Train</code>', '<code>Train()</code>', '<code>Train.new</code>', '<code>new Train</code>'], answer: 2, explain: '<code>Train</code> alone is the type itself.' },
    { q: 'Why can <code>(s) =&gt; s.trim()</code> not be written as a tear-off?', options: ['<code>trim</code> is private', '<code>trim</code> is called on the element, it does not take it as an argument', '<code>trim</code> returns a String', 'It can: <code>trim</code>'], answer: 1, explain: 'Tear-offs fit only for <code>(x) =&gt; f(x)</code>.' },
    { q: 'What does <code>final f = bell.ring;</code> remember?', options: ['Nothing', 'The object <code>bell</code>', 'Only the name of the method', 'The last result'], answer: 1, explain: 'The method stays tied to its object.' }
  ]
});
