window.LESSONS.push({
  id: 'sets-maps',
  title: 'Sets and Maps',
  summary: 'No duplicates, and values that you find by a key.',
  sections: [
    {
      heading: 'Sets',
      html: `
        <p>A <code>Set</code> contains each value only once. Asking whether something is in it takes the same short time, no matter how large the set is. For a list, Dart has to look through it.</p>`,
      examples: [
        { code: dt`
void main() {
  final visited = {'Oslo', 'Voss'};
  print(visited.add('Voss'));      // it was there already
  print(visited.add('Bergen'));
  print(visited.length);
  print(visited.contains('Oslo'));
  print([3, 1, 3, 3].toSet().length);
}` },
        { code: dt`
void main() {
  final monday = {'Ada', 'Ben', 'Kim'}, friday = {'Ben', 'Eli'};
  print(monday.union(friday));
  print(monday.intersection(friday));
  print(monday.difference(friday));
}` }
      ]
    },
    {
      heading: 'Maps',
      html: `
        <p>A <code>Map</code> finds a value by its key. The keys are unique. Reading a key that does not exist gives <code>null</code>, so the result type of <code>map[key]</code> always has a question mark.</p>`,
      examples: [
        { code: dt`
void main() {
  final prices = {'Oslo': 40, 'Voss': 25};
  prices['Bergen'] = 60;          // new
  prices['Oslo'] = 45;            // replaced
  print(prices);
  print(prices['Rome']);
  print(prices['Rome'] ?? 0);
  print(prices.containsKey('Voss'));
  print(prices.remove('Voss'));
  print('\${prices.keys} \${prices.values}');
}` }
      ],
      tip: '<code>{}</code> alone is an empty <b>map</b>. An empty set is <code>&lt;String&gt;{}</code>.'
    },
    {
      heading: 'Walk through',
      html: `
        <p>Both keep the order in which things were put in. That is not the case in every language.</p>`,
      examples: [
        { code: dt`
void main() {
  final prices = {'Oslo': 40, 'Voss': 25};
  for (final MapEntry(:key, :value) in prices.entries) {
    print('$key: $value');
  }
  print(prices.map((city, p) => MapEntry(city.toUpperCase(), p * 2)));
}` }
      ]
    },
    {
      heading: 'Count and group',
      html: `
        <p>Two methods save many <code>if</code>s. <code>update</code> changes a value and knows what to do if it is missing. <code>putIfAbsent</code> returns the value and creates it first if necessary.</p>`,
      examples: [
        { code: dt`
void main() {
  final trips = [('Ada', 'Oslo'), ('Ben', 'Voss'), ('Ada', 'Bergen')];
  final count = <String, int>{};
  final byPerson = <String, List<String>>{};
  for (final (who, where) in trips) {
    count.update(who, (n) => n + 1, ifAbsent: () => 1);
    byPerson.putIfAbsent(who, () => []).add(where);
  }
  print(count);
  print(byPerson);
}` }
      ]
    },
    {
      heading: 'Your own classes as keys',
      html: `
        <p>A set and a map find their content by <code>hashCode</code> and <code>==</code>. If your class does not define them, two objects that look alike count as two. Records have both already, so they are good keys. And never change an object while it is a key.</p>`,
      examples: [
        { code: dt`
class Seat(final int row);

void main() {
  print({Seat(1), Seat(1)}.length);
  print({(row: 1), (row: 1)}.length);
}` }
      ]
    }
  ],
  exercises: [
    {
      id: 'sm-words',
      title: 'Count letters',
      instructions: `<p>Complete <code>letters</code>. It returns how often each letter occurs in a text, without spaces, in lower case.</p>`,
      starter: dt`
Map<String, int> letters(String text) {
  return {};
}

void main() {
  print(letters('Ada A'));
}`,
      hint: 'for (final c in text.toLowerCase().split(\'\')) and update with ifAbsent',
      solution: dt`
Map<String, int> letters(String text) {
  final count = <String, int>{};
  for (final c in text.toLowerCase().split('')) {
    if (c == ' ') continue;
    count.update(c, (n) => n + 1, ifAbsent: () => 1);
  }
  return count;
}

void main() {
  print(letters('Ada A'));
}`,
      tests: dt`
test('counted', () { expect(letters('Ada A'), {'a': 3, 'd': 1}); expect(letters(''), {}); });`
    },
    {
      id: 'sm-invert',
      title: 'The other way round',
      instructions: `<p><code>stops</code> says for each train where it stops. Complete <code>trainsAt</code>: for each city, the trains that stop there, in the order of the input.</p>`,
      starter: dt`
Map<String, List<String>> trainsAt(Map<String, List<String>> stops) {
  return {};
}

void main() {
  print(trainsAt({'Comet': ['Oslo', 'Voss'], 'Owl': ['Voss']}));
}`,
      hint: 'Two loops: over the entries, and over the cities of each entry. Inside: result.putIfAbsent(city, () => []).add(train);',
      solution: dt`
Map<String, List<String>> trainsAt(Map<String, List<String>> stops) {
  final result = <String, List<String>>{};
  for (final MapEntry(key: train, value: cities) in stops.entries) {
    for (final city in cities) {
      result.putIfAbsent(city, () => []).add(train);
    }
  }
  return result;
}

void main() {
  print(trainsAt({'Comet': ['Oslo', 'Voss'], 'Owl': ['Voss']}));
}`,
      tests: dt`
test('inverted', () { expect(trainsAt({'Comet': ['Oslo', 'Voss'], 'Owl': ['Voss']}), {'Oslo': ['Comet'], 'Voss': ['Comet', 'Owl']}); expect(trainsAt({}), {}); });`
    }
  ],
  quiz: [
    { q: 'What is <code>{}</code>?', options: ['An empty set', 'An empty map', 'An empty record', 'An error'], answer: 1, explain: 'Maps came first.' },
    { q: 'What does <code>map[\'x\']</code> give if the key is missing?', options: ['An exception', '<code>null</code>', '0', 'It creates the key'], answer: 1, explain: 'So the type has a question mark.' },
    { q: 'Why is a set better than a list for <code>contains</code> with many values?', options: ['It uses less memory', 'It finds a value directly, without looking through everything', 'It is sorted', 'It is not better'], answer: 1, explain: 'It jumps to the place by <code>hashCode</code>.' },
    { q: 'When do two objects of your class count as one in a set?', options: ['When they have the same fields', 'When <code>==</code> and <code>hashCode</code> say so', 'Always', 'Never'], answer: 1, explain: 'Without your own <code>==</code>, only the same object is equal.' }
  ]
});
