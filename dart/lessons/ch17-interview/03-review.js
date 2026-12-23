window.LESSONS.push({
  id: 'review',
  title: 'Review and Final Exam',
  summary: 'The whole language on one page, a test that finds your weak spots, and the way from here.',
  sections: [
    {
      heading: 'The whole course on one page',
      html: `
        <p>Seventeen chapters, but only a handful of ideas behind them. If you remember these, you can work out most details yourself.</p>
        <ul><li><b>The type says whether something can be missing.</b> <code>String</code> or <code>String?</code>, and the compiler checks it.</li><li><b>Everything is an object</b>, also numbers, functions and <code>null</code>. And every class is an interface too.</li><li><b>Decide late whether to write a class.</b> A record is often enough, and patterns take apart both.</li><li><b><code>sealed</code> plus <code>switch</code></b>: the compiler knows all cases and reminds you when a new one comes.</li><li><b>Iterables are lazy.</b> Collections with <code>if</code>, <code>for</code> and <code>...</code> inside are lists at once.</li><li><b>One track.</b> <code>await</code> clears it for others. A Future is one answer, a Stream many.</li><li><b>Isolates share nothing.</b> They are for heavy calculation, not for waiting.</li><li><b>Nulls, JSON and errors are checked at the border.</b> Behind it, the types tell the truth.</li></ul>`
    },
    {
      heading: 'Which one was it?',
      html: `
        <table class="tbl"><tr><th>Between</th><th>Usually</th></tr><tr><td><code>var</code>, <code>final</code>, <code>const</code></td><td><code>final</code>, and <code>const</code> where it is possible</td></tr><tr><td><code>!</code> or <code>??</code></td><td><code>??</code>, or a pattern with <code>case final x?</code></td></tr><tr><td>Record or class</td><td>A record for a result, a class as soon as there are rules</td></tr><tr><td>Enum or sealed</td><td>Enum for fixed values, sealed if each case carries its own data</td></tr><tr><td><code>extends</code>, <code>implements</code>, <code>with</code></td><td>First ask whether a field would do</td></tr><tr><td>Exception or Error</td><td>Exception for bad luck, Error for bugs</td></tr><tr><td><code>await</code> one by one or <code>.wait</code></td><td><code>.wait</code>, if they do not need each other</td></tr></table>`
    },
    {
      heading: 'Where are your gaps?',
      html: `
        <p>Take the check below before the exam. It asks one or two questions from each chapter and then tells you which lessons are worth another look. You can repeat it as often as you like: the questions change.</p>`
    },
    {
      heading: 'The final exam',
      html: `
        <p>The <a href="#/final">final exam</a> has 60 questions from all chapters. There is no time limit, and you may take it again. With 70 percent you have passed. With 90 you could teach it.</p>`
    },
    {
      heading: 'What comes after',
      html: `
        <ul><li><b>Build something of your own.</b> A small tool that you need yourself teaches more than the next course.</li><li><b>Read good Dart.</b> The packages <code>collection</code>, <code>path</code> and <code>http</code> are open and well written. In the editor, Ctrl+click or Cmd+click on a name takes you there.</li><li><b>Follow the language.</b> With each release, <a href="https://dart.dev" target="_blank" rel="noopener">dart.dev</a> tells you what is new, and <code>dart fix</code> helps you to switch over.</li><li><b>Go on in one direction:</b> apps with Flutter, servers with shelf, or tools for the terminal.</li></ul>`,
      tip: 'Ask yourself after each project: what would I do differently today? If you find nothing, you have not learned anything new since then.'
    }
  ],
  exercises: [
    {
      id: 'rv-tour',
      title: 'Once through the language',
      instructions: `<p>A little of everything. <code>String summary(List&lt;String&gt; lines)</code> gets lines such as <code>tea;2.50;hot</code>: name, price, kind.</p>
        <ul><li>Skip lines that do not have exactly three parts or no valid price.</li><li>Group by kind, in alphabetical order.</li><li>One line for each kind: <code>hot: tea, cocoa (avg 2.75)</code>. The names from the cheapest to the dearest, the average with two decimals.</li><li>If there is nothing at all: <code>nothing</code>.</li></ul>`,
      starter: dt`
String summary(List<String> lines) => 'nothing';

void main() {
  print(summary(['cocoa;3.00;hot', 'tea;2.50;hot', 'juice;4.00;cold', 'oops', 'x;y;z']));
}`,
      hint: 'Collect records in a Map<String, List<(String, double)>>. For each line: if (line.split(\';\') case [final name, final price, final kind]) … double.tryParse(price)',
      solution: dt`
String summary(List<String> lines) {
  final groups = <String, List<({String name, double price})>>{};
  for (final line in lines) {
    if (line.split(';') case [final name, final text, final kind]) {
      if (double.tryParse(text) case final price?) {
        (groups[kind] ??= []).add((name: name, price: price));
      }
    }
  }
  if (groups.isEmpty) return 'nothing';
  return [
    for (final kind in groups.keys.toList()..sort())
      if (groups[kind]! case final items) _line(kind, items),
  ].join('\n');
}

String _line(String kind, List<({String name, double price})> items) {
  items.sort((a, b) => a.price.compareTo(b.price));
  final sum = items.fold<double>(0, (s, i) => s + i.price);
  final average = (sum / items.length).toStringAsFixed(2);
  return '$kind: \${items.map((i) => i.name).join(', ')} (avg $average)';
}

void main() {
  print(summary(['cocoa;3.00;hot', 'tea;2.50;hot', 'juice;4.00;cold', 'oops', 'x;y;z']));
}`,
      tests: dt`
test('the example', () { expect(summary(['cocoa;3.00;hot', 'tea;2.50;hot', 'juice;4.00;cold', 'oops', 'x;y;z']), 'cold: juice (avg 4.00)\nhot: tea, cocoa (avg 2.75)'); });
test('nothing', () { expect(summary([]), 'nothing'); expect(summary(['a;b', 'a;1;b;c']), 'nothing'); });`
    },
    {
      id: 'rv-shapes',
      title: 'And once more: patterns',
      instructions: `<p>A message from a sensor network is one of these: <code>['move', x, y]</code> with two numbers, <code>{'say': text}</code> with a text that is not empty, or <code>null</code> for "nothing new". Write the sealed class <code>Message</code> with <code>Move(num x, num y)</code>, <code>Say(String text)</code>, <code>Silence()</code> and <code>Broken(Object? raw)</code>, and the function <code>Message read(Object? raw)</code>. Everything that does not fit is <code>Broken</code>. Then <code>String describe(Message m)</code> without <code>default</code>: <code>to 3, 4</code>, <code>"hi"</code>, <code>...</code>, <code>?</code>.</p>`,
      starter: dt`
sealed class Message {}

void main() {
}`,
      hint: 'switch (raw) { [\'move\', num x, num y] => Move(x, y), {\'say\': String text} when text.isNotEmpty => Say(text), null => Silence(), _ => Broken(raw) }',
      solution: dt`
sealed class Message {}
class Move(final num x, final num y) extends Message;
class Say(final String text) extends Message;
class Silence extends Message {}
class Broken(final Object? raw) extends Message;

Message read(Object? raw) => switch (raw) {
  ['move', num x, num y] => Move(x, y),
  {'say': String text} when text.isNotEmpty => Say(text),
  null => Silence(),
  _ => Broken(raw),
};

String describe(Message m) => switch (m) {
  Move(:final x, :final y) => 'to $x, $y',
  Say(:final text) => '"$text"',
  Silence() => '...',
  Broken() => '?',
};

void main() {
  for (final raw in [['move', 3, 4], {'say': 'hi'}, null, {'say': ''}, 42]) {
    print(describe(read(raw)));
  }
}`,
      tests: dt`
String d(Object? raw) => describe(read(raw));
test('good ones', () { expect([d(['move', 3, 4]), d({'say': 'hi'}), d(null), d({'say': 'hi', 'from': 'A'})], ['to 3, 4', '"hi"', '...', '"hi"']); });
test('broken ones', () { expect([d({'say': ''}), d(42), d(['move', 3]), d(['move', '3', 4]), d(['go', 1, 2]), d([])], ['?', '?', '?', '?', '?', '?']); expectTrue(read(42) is Broken); });
test('without default', () { avoids(r'default\s*:', 'It works without default.'); });`
    }
  ],
  quiz: [
    { q: 'What is the usual answer to "one Future or a Stream"?', options: ['Always a Stream', 'A Future for one answer, a Stream for many over time', 'A Future for numbers', 'It does not matter'], answer: 1, explain: 'That is the question to ask first.' },
    { q: 'Two requests do not need each other. How do you wait?', options: ['<code>await a(); await b();</code>', '<code>await (a(), b()).wait;</code>', 'With <code>sleep</code>', 'In two isolates'], answer: 1, explain: 'Together they take only as long as the slower one.' },
    { q: 'Where do checks for JSON belong?', options: ['Everywhere it is used', 'To the border, where the data comes in', 'Nowhere', 'Into <code>toString</code>'], answer: 1, explain: 'Behind it, the types tell the truth.' },
    { q: 'When is a record the better choice than a class?', options: ['Always', 'For a small bundle of values without rules of its own', 'When there are methods', 'When it must be changeable'], answer: 1, explain: 'As soon as rules come in, a class is worth it.' }
  ]
});
