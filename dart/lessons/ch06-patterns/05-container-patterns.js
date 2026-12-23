window.LESSONS.push({
  id: 'container-patterns',
  title: 'Object, List and Map Patterns',
  summary: 'Recognise a thing by what is inside, and take out what you need.',
  sections: [
    {
      heading: 'Object patterns',
      html: `
        <p><code>Train(coaches: &gt; 8)</code> reads: is it a <code>Train</code>, and is its <code>coaches</code> larger than 8? Any getter can be asked. <code>:final name</code> or <code>:var name</code> takes the value along under its own name.</p>`,
      examples: [
        { code: dt`
class Train(final String name, final int coaches);

String check(Object o) => switch (o) {
  Train(coaches: 0) => 'an engine only',
  Train(coaches: > 8, :final name) => '$name is long',
  Train(:final name) => name,
  _ => 'not a train',
};

void main() {
  print(check(Train('Comet', 12)));
  print(check(Train('Owl', 4)));
  print(check(Train('Solo', 0)));
  print(check('bus'));
}` }
      ]
    },
    {
      heading: 'List patterns',
      html: `
        <p>A list pattern fits only if the <b>length</b> fits too. <code>...</code> stands for any number of elements, and <code>...rest</code> gives them a name. Only one is allowed in each list.</p>`,
      examples: [
        { code: dt`
String route(List<String> stops) => switch (stops) {
  [] => 'nowhere',
  [final only] => 'staying in $only',
  [final from, final to] => '$from straight to $to',
  [final from, ..., final to] => '$from to $to, \${stops.length - 2} stops between',
};

void main() {
  print(route([]));
  print(route(['Oslo']));
  print(route(['Oslo', 'Voss']));
  print(route(['Oslo', 'Geilo', 'Voss', 'Bergen']));
}` }
      ]
    },
    {
      heading: 'Map patterns',
      html: `
        <p>A map pattern names the keys it wants. <b>Other keys do not matter</b>, so there is no <code>...</code> here. A key that is missing makes the pattern fail.</p>`,
      examples: [
        { code: dt`
String read(Map<String, Object?> json) => switch (json) {
  {'type': 'train', 'name': String name} => 'train $name',
  {'type': 'bus', 'line': int line} => 'bus $line',
  {'type': final t} => 'unknown type $t',
  _ => 'no type at all',
};

void main() {
  print(read({'type': 'train', 'name': 'Comet', 'extra': 1}));
  print(read({'type': 'bus', 'line': '7'}));
  print(read({}));
}` }
      ]
    },
    {
      heading: 'Nested',
      html: `
        <p>Now put them inside each other. One pattern checks the whole shape and pulls out what you need. Written with <code>if</code> and <code>is</code>, this would take ten lines.</p>`,
      examples: [
        { code: dt`
void main() {
  final Object order = {
    'who': 'Ada',
    'trips': [
      {'to': 'Oslo', 'seats': 2},
    ],
  };
  if (order case {'who': String who, 'trips': [{'to': String to, 'seats': int n}, ...]}) {
    print('$who: $n to $to');
  }
}` }
      ]
    },
    {
      heading: 'A little care',
      html: `
        <p>Object patterns call getters. So they work with every class, also those that know nothing of patterns: <code>Duration(inMinutes: &gt; 5)</code>, <code>String(length: 0)</code>, <code>DateTime(weekday: 6 || 7)</code>.</p>`,
      examples: [
        { code: dt`
String when(DateTime d) => switch (d) {
  DateTime(month: 12, day: 24) => 'Christmas Eve',
  DateTime(weekday: 6 || 7) => 'weekend',
  _ => 'a working day',
};

void main() {
  print(when(DateTime(2026, 12, 24)));
  print(when(DateTime(2026, 5, 2)));
}` }
      ],
      tip: 'If a pattern grows over three lines, give parts of it a job of their own: a small function for the inner thing.'
    }
  ],
  exercises: [
    {
      id: 'cp-command',
      title: 'Understand a command',
      instructions: `<p>Split the text at spaces and complete <code>run</code> with list patterns: <code>go Oslo</code> gives <code>driving to Oslo</code>, <code>stop</code> gives <code>stopping</code>, <code>buy 2 Oslo</code> gives <code>2 tickets to Oslo</code> (the number must be a number), everything else gives <code>what?</code>.</p>`,
      starter: dt`
String run(String command) {
  final words = command.split(' ');
  return words[0];
}

void main() {
  print(run('go Oslo'));
}`,
      hint: '[\'buy\', final n, final city] when int.tryParse(n) != null => \'$n tickets to $city\'',
      solution: dt`
String run(String command) => switch (command.split(' ')) {
  ['stop'] => 'stopping',
  ['go', final city] => 'driving to $city',
  ['buy', final n, final city] when int.tryParse(n) != null => '$n tickets to $city',
  _ => 'what?',
};

void main() {
  print(run('go Oslo'));
}`,
      tests: dt`
test('known commands', () { expect([run('go Oslo'), run('stop'), run('buy 2 Oslo')], ['driving to Oslo', 'stopping', '2 tickets to Oslo']); });
test('the rest', () { expect([run('buy two Oslo'), run('go'), run(''), run('stop now')], ['what?', 'what?', 'what?', 'what?']); });`
    },
    {
      id: 'cp-parcel',
      title: 'The sorting office',
      instructions: `<p>Complete <code>belt</code>. A <code>Parcel</code> over 20 kg goes to <code>heavy</code>. A parcel to <code>Oslo</code> or <code>Voss</code> goes to <code>south</code>. A parcel without an address (<code>null</code>) goes to <code>help desk</code>, however heavy it is. Everything else goes to <code>north</code>.</p>`,
      starter: dt`
class Parcel(final int kilos, final String? city);

String belt(Parcel p) {
  return 'north';
}

void main() {
  print(belt(Parcel(3, 'Oslo')));
}`,
      hint: 'Order matters: Parcel(city: null) first, then Parcel(kilos: > 20), then Parcel(city: \'Oslo\' || \'Voss\')',
      solution: dt`
class Parcel(final int kilos, final String? city);

String belt(Parcel p) => switch (p) {
  Parcel(city: null) => 'help desk',
  Parcel(kilos: > 20) => 'heavy',
  Parcel(city: 'Oslo' || 'Voss') => 'south',
  _ => 'north',
};

void main() {
  print(belt(Parcel(3, 'Oslo')));
}`,
      tests: dt`
test('by city', () { expect([belt(Parcel(3, 'Oslo')), belt(Parcel(3, 'Voss')), belt(Parcel(3, 'Bodø'))], ['south', 'south', 'north']); });
test('heavy ones', () { expect([belt(Parcel(21, 'Oslo')), belt(Parcel(20, 'Oslo'))], ['heavy', 'south']); });
test('no address', () { expect(belt(Parcel(30, null)), 'help desk'); });`
    }
  ],
  quiz: [
    { q: '<code>case {\'type\': \'bus\'}</code> and the map also has a key <code>line</code>. Does it fit?', options: ['Yes, other keys do not matter', 'No, the length is wrong', 'Only with <code>...</code>', 'It throws'], answer: 0, explain: 'Lists check their length, maps do not.' },
    { q: 'What does <code>[final first, ...]</code> fit?', options: ['Only lists with two elements', 'Every list with at least one element', 'Every list', 'Empty lists'], answer: 1, explain: '<code>...</code> may also stand for nothing.' },
    { q: 'What does <code>Train(:final name)</code> do?', options: ['It creates a train', 'It checks for a <code>Train</code> and takes its <code>name</code> along', 'It renames the train', 'It compares with an object called <code>name</code>'], answer: 1, explain: 'It looks like a constructor, but it takes apart instead of building.' },
    { q: 'Which getters may an object pattern ask for?', options: ['Only fields from the constructor', 'Any getter of the class', 'Only final fields', 'Only those of your own classes'], answer: 1, explain: '<code>Duration(inMinutes: &gt; 5)</code> works too.' }
  ]
});
