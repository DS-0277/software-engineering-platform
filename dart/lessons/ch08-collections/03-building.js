window.LESSONS.push({
  id: 'building',
  title: 'Building Collections',
  summary: 'Spread, if and for right inside the brackets.',
  sections: [
    {
      heading: 'Spread',
      html: `
        <p><code>...</code> unpacks one collection into another. <code>...?</code> skips it if it is null.</p>
        <p>With maps, the later entry wins. This is the usual way to combine default settings with your own.</p>`,
      examples: [
        { code: dt`
void main() {
  final first = ['Oslo', 'Voss'];
  List<String>? extra;
  print(['Bodø', ...first, ...?extra, 'Rome']);
  print({...first, 'Oslo'}.length);
  print({'a': 1, ...{'a': 9, 'b': 2}});
}` }
      ]
    },
    {
      heading: 'if inside',
      html: `
        <p>An <code>if</code> between the commas decides whether an element is there at all. With <code>else</code> it chooses between two.</p>`,
      examples: [
        { code: dt`
List<String> menu({required bool member, int points = 0}) => [
  'Tickets',
  if (member) 'My trips' else 'Sign in',
  if (points > 100) ...['Upgrade', 'Lounge'],
  'Help',
];

void main() {
  print(menu(member: false));
  print(menu(member: true, points: 200));
}` }
      ]
    },
    {
      heading: 'for inside',
      html: `
        <p>A <code>for</code> between the commas adds one element in each round. You can combine it with <code>if</code>, and even nest it.</p>`,
      examples: [
        { code: dt`
void main() {
  final rows = [1, 2], sides = ['A', 'B'];
  print([for (final r in rows) for (final s in sides) '$r$s']);
  print([for (var i = 0; i < 10; i++) if (i.isOdd) i * i]);
  print({for (final city in ['Oslo', 'Voss']) city: city.length});
}` }
      ]
    },
    {
      heading: 'Leave out what is null',
      html: `
        <p>A question mark in front of an element puts it in only if it is not null. It also works for the key and the value of a map.</p>`,
      examples: [
        { code: dt`
void main() {
  String? seat;
  const coach = 'Coach 4';
  print([coach, ?seat]);
  seat = '12A';
  print([coach, ?seat]);
  print({'coach': coach, 'note': ?null, 'seat': ?seat});
}` }
      ]
    },
    {
      heading: 'Only elements, no statements',
      html: `
        <p>What stands in the brackets are elements, not code. So there are no braces around them. A brace would create a set.</p>`,
      examples: [
        { code: dt`
void main() {
  print([for (final n in [1, 2]) {n * 10}]);
  print([for (final n in [1, 2]) n * 10]);
}` }
      ],
      tip: '<code>[for (final x in list) f(x)]</code> and <code>list.map(f).toList()</code> do the same. With conditions and spreads, the brackets are usually easier to read.'
    }
  ],
  exercises: [
    {
      id: 'bu-seats',
      title: 'A seating plan',
      instructions: `<p>Complete <code>plan(int rows, {required bool aisle})</code>. Each row is a text such as <code>1A 1B 1C 1D</code>, or with an aisle <code>1A 1B | 1C 1D</code>. Build everything with collection <code>for</code> and <code>if</code>.</p>`,
      starter: dt`
List<String> plan(int rows, {required bool aisle}) {
  return [];
}

void main() {
  print(plan(2, aisle: true).join('\n'));
}`,
      hint: '[for (var r = 1; r <= rows; r++) [\'${r}A\', \'${r}B\', if (aisle) \'|\', \'${r}C\', \'${r}D\'].join(\' \')]',
      solution: dt`
List<String> plan(int rows, {required bool aisle}) => [
  for (var r = 1; r <= rows; r++) ['\${r}A', '\${r}B', if (aisle) '|', '\${r}C', '\${r}D'].join(' '),
];

void main() {
  print(plan(2, aisle: true).join('\n'));
}`,
      tests: dt`
test('with an aisle', () { expect(plan(2, aisle: true), ['1A 1B | 1C 1D', '2A 2B | 2C 2D']); });
test('without', () { expect(plan(1, aisle: false), ['1A 1B 1C 1D']); expect(plan(0, aisle: false), []); });`
    },
    {
      id: 'bu-params',
      title: 'Search parameters',
      instructions: `<p>Complete <code>params</code>. The map contains <code>from</code> always, <code>to</code> and <code>maxPrice</code> only if they are not null, and <code>direct: 'true'</code> only if <code>direct</code> is true. All values are texts.</p>`,
      starter: dt`
Map<String, String> params(String from, {String? to, int? maxPrice, bool direct = false}) {
  return {};
}

void main() {
  print(params('Oslo', maxPrice: 40));
}`,
      hint: '{\'from\': from, \'to\': ?to, \'maxPrice\': ?maxPrice?.toString(), if (direct) \'direct\': \'true\'}',
      solution: dt`
Map<String, String> params(String from, {String? to, int? maxPrice, bool direct = false}) => {
  'from': from,
  'to': ?to,
  'maxPrice': ?maxPrice?.toString(),
  if (direct) 'direct': 'true',
};

void main() {
  print(params('Oslo', maxPrice: 40));
}`,
      tests: dt`
test('only what is there', () { expect(params('Oslo'), {'from': 'Oslo'}); expect(params('Oslo', maxPrice: 40), {'from': 'Oslo', 'maxPrice': '40'}); });
test('all', () { expect(params('Oslo', to: 'Voss', maxPrice: 1, direct: true), {'from': 'Oslo', 'to': 'Voss', 'maxPrice': '1', 'direct': 'true'}); });`
    }
  ],
  quiz: [
    { q: 'What does <code>[1, ...[2, 3]]</code> give?', options: ['<code>[1, [2, 3]]</code>', '<code>[1, 2, 3]</code>', '<code>[[1, 2, 3]]</code>', 'An error'], answer: 1, explain: '<code>...</code> unpacks.' },
    { q: 'What does <code>[1, ?x]</code> give if <code>x</code> is null?', options: ['<code>[1, null]</code>', '<code>[1]</code>', 'An error', '<code>[1, 0]</code>'], answer: 1, explain: 'The element is left out.' },
    { q: '<code>{...defaults, ...mine}</code>: both have the key <code>colour</code>. Which value stays?', options: ['The one from <code>defaults</code>', 'The one from <code>mine</code>', 'Both, as a list', 'It is an error'], answer: 1, explain: 'The later entry wins.' },
    { q: 'What does <code>[for (final n in [1]) {n}]</code> contain?', options: ['The number 1', 'A set with the number 1', 'Nothing', 'A map'], answer: 1, explain: 'Inside brackets, braces are a set, not a block.' }
  ]
});
