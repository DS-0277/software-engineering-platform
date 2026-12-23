window.LESSONS.push({
  id: 'style-analysis',
  title: 'Style and Analysis',
  summary: 'Code that looks the same everywhere, and a tool that reads along.',
  sections: [
    {
      heading: 'dart format',
      html: `
        <p>Nobody discusses spaces and line breaks any more: <code>dart format .</code> puts every file into the same form. Most editors do it when you save. In a team, the build server checks it with <code>dart format --output=none --set-exit-if-changed .</code>.</p>`
    },
    {
      heading: 'Names',
      html: `
        <ul><li><code>UpperCamelCase</code> for types: <code>TrainStation</code></li><li><code>lowerCamelCase</code> for everything else, also for constants: <code>maxSeats</code>, not <code>MAX_SEATS</code></li><li><code>snake_case</code> for files, folders and packages: <code>train_station.dart</code></li><li>Abbreviations like words: <code>HttpClient</code>, <code>parseUrl</code></li><li>Yes or no: <code>isEmpty</code>, <code>hasSeats</code>. Actions: a verb, <code>addSeat()</code>. Not <code>getName()</code>, just <code>name</code>.</li></ul>`
    },
    {
      heading: 'dart analyze',
      html: `
        <p>The <b>analyzer</b> finds more than the compiler: unused variables, forgotten <code>await</code>s, code that is never reached. Which rules count, you decide in <code>analysis_options.yaml</code>.</p>
        <p>Is there really a reason to break a rule in one place? Write it down: <code>// ignore: avoid_print, this is a command line tool</code>.</p>`,
      examples: [
        { noRun: true, lang: 'yaml', code: dt`
include: package:lints/recommended.yaml

analyzer:
  language:
    strict-casts: true          # no silent conversion from dynamic
    strict-inference: true      # no guessed dynamic
    strict-raw-types: true      # List needs its <...>

linter:
  rules:
    - unawaited_futures
    - prefer_final_locals
    - always_declare_return_types` },
        { noRun: true, lang: 'bash', code: dt`
dart analyze           # show everything
dart fix --dry-run     # what could be repaired by itself?
dart fix --apply       # do it` }
      ]
    },
    {
      heading: 'Idiomatic Dart',
      html: `
        <p>Both versions do the same. The second is how people write Dart.</p>`,
      examples: [
        { code: dt`
class Train {
  final String name;
  final List<String> stops;
  final String? note;
  Train(this.name, this.stops, [this.note]);
}

String before(Train t) {
  String result = '';
  result = result + t.name + ': ';
  for (int i = 0; i < t.stops.length; i++) {
    result = result + t.stops[i];
    if (i != t.stops.length - 1) {
      result = result + ', ';
    }
  }
  if (t.note != null) {
    result = result + ' (' + t.note! + ')';
  }
  return result;
}

String after(Train t) {
  final note = t.note == null ? '' : ' (\${t.note})';
  return '\${t.name}: \${t.stops.join(', ')}$note';
}

void main() {
  final t = Train('Comet', ['Oslo', 'Voss'], 'full');
  print(before(t));
  print(after(t) == before(t));
}` }
      ]
    },
    {
      heading: 'Small habits',
      html: `
        <ul><li><code>final</code> wherever nothing changes.</li><li><code>isEmpty</code> instead of <code>length == 0</code>.</li><li>Leave early (<code>if (x == null) return;</code>) instead of nesting deeper and deeper.</li><li>Comments explain <b>why</b>. What happens is what the code says.</li><li><code>///</code> above everything public. The first line is one sentence.</li></ul>`,
      tip: 'Turn on strict rules at the <b>beginning</b> of a project. With two hundred files, you will never do it again.'
    }
  ],
  exercises: [
    {
      id: 'sa-idiomatic',
      title: 'Tidy up',
      instructions: `<p><code>names</code> works, but it does not look like Dart. Rewrite it: no index loop, no <code>new</code>, no <code>length == 0</code>, no <code>==  true</code>. One expression is enough. It returns the names of all passengers with a ticket, sorted, or <code>nobody</code>.</p>`,
      starter: dt`
class Passenger {
  final String name;
  final bool hasTicket;
  Passenger(this.name, this.hasTicket);
}

String names(List<Passenger> all) {
  List<String> result = <String>[];
  for (int i = 0; i < all.length; i++) {
    if (all[i].hasTicket == true) {
      result.add(all[i].name);
    }
  }
  result.sort();
  if (result.length == 0) {
    return 'nobody';
  } else {
    return result.join(', ');
  }
}

void main() {
  print(names([Passenger('Ben', true), Passenger('Ada', true), Passenger('Kim', false)]));
}`,
      hint: 'final result = [for (final p in all) if (p.hasTicket) p.name]..sort(); return result.isEmpty ? \'nobody\' : result.join(\', \');',
      solution: dt`
class Passenger {
  final String name;
  final bool hasTicket;
  Passenger(this.name, this.hasTicket);
}

String names(List<Passenger> all) {
  final result = [for (final p in all) if (p.hasTicket) p.name]..sort();
  return result.isEmpty ? 'nobody' : result.join(', ');
}

void main() {
  print(names([Passenger('Ben', true), Passenger('Ada', true), Passenger('Kim', false)]));
}`,
      tests: dt`
test('the same result', () { expect(names([Passenger('Ben', true), Passenger('Ada', true), Passenger('Kim', false)]), 'Ada, Ben'); expect(names([Passenger('x', false)]), 'nobody'); });
test('tidy', () { avoids(r'==\s*true', 'A bool needs no == true.'); avoids(r'length\s*==\s*0', 'Use isEmpty.'); avoids(r'\[i\]', 'It works without an index.'); });`
    },
    {
      id: 'sa-names',
      title: 'Is this a good name?',
      instructions: `<p>Write a tiny linter. <code>check(String kind, String name)</code> returns <code>true</code> if the name follows the rules: <code>type</code> is UpperCamelCase, <code>variable</code> is lowerCamelCase, <code>file</code> is snake_case with <code>.dart</code> at the end. Use <code>RegExp</code>.</p>`,
      starter: dt`
bool check(String kind, String name) => true;

void main() {
  print(check('type', 'TrainStation'));
}`,
      hint: 'type: ^[A-Z][a-zA-Z0-9]*$, variable: ^[a-z][a-zA-Z0-9]*$, file: ^[a-z][a-z0-9]*(_[a-z0-9]+)*\\.dart$',
      solution: dt`
bool check(String kind, String name) => switch (kind) {
  'type' => RegExp(r'^[A-Z][a-zA-Z0-9]*$'),
  'variable' => RegExp(r'^[a-z][a-zA-Z0-9]*$'),
  _ => RegExp(r'^[a-z][a-z0-9]*(_[a-z0-9]+)*\.dart$'),
}.hasMatch(name);

void main() {
  print(check('type', 'TrainStation'));
}`,
      tests: dt`
test('types and variables', () { expect([check('type', 'TrainStation'), check('type', 'trainStation'), check('type', 'Train_Station'), check('variable', 'maxSeats'), check('variable', 'MAX_SEATS'), check('variable', 'max_seats')], [true, false, false, true, false, false]); });
test('files', () { expect([check('file', 'train_station.dart'), check('file', 'main.dart'), check('file', 'TrainStation.dart'), check('file', 'train-station.dart'), check('file', 'train.txt')], [true, true, false, false, false]); });`
    }
  ],
  quiz: [
    { q: 'How do you name a constant in Dart?', options: ['<code>MAX_SEATS</code>', '<code>maxSeats</code>', '<code>max_seats</code>', '<code>kMAXSEATS</code>'], answer: 1, explain: 'Constants are ordinary lowerCamelCase names.' },
    { q: 'What does <code>dart fix --apply</code> do?', options: ['It formats all files', 'It carries out the repairs that the analyzer can do by itself', 'It fixes failing tests', 'It updates packages'], answer: 1, explain: 'With <code>--dry-run</code> you see them first.' },
    { q: 'What does <code>strict-casts: true</code> prevent?', options: ['All casts', 'That <code>dynamic</code> is silently turned into another type', 'Slow code', 'Null'], answer: 1, explain: 'So mistakes with JSON show up earlier.' },
    { q: 'What should a comment explain?', options: ['What each line does', 'Why it is done like this', 'Who has written it', 'The syntax'], answer: 1, explain: 'The code itself says what it does.' }
  ]
});
