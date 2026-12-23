window.LESSONS.push({
  id: 'lists',
  title: 'Lists',
  summary: 'Values in a row: create, read, change and sort them.',
  sections: [
    {
      heading: 'Create one',
      html: `
        <p>A <code>List</code> holds values in a fixed order, each under a number that starts at 0. Dart reads the type from the content: <code>[1, 2]</code> is a <code>List&lt;int&gt;</code>. For an empty list there is nothing to read, so you say it: <code>&lt;String&gt;[]</code>.</p>`,
      examples: [
        { code: dt`
void main() {
  final stops = ['Oslo', 'Voss', 'Bergen'];
  print(stops[0]);
  print('\${stops.first} \${stops.last} \${stops.length}');

  final empty = <String>[];
  print(empty.isEmpty);
  print(List.filled(3, '-'));
  print(List.generate(4, (i) => i * i));
}` },
        { caption: 'There is no negative index, and no silent answer outside the list:', expectError: true, code: dt`
void main() {
  final stops = ['Oslo', 'Voss'];
  print(stops[2]);
}` }
      ]
    },
    {
      heading: 'Add and remove',
      html: `
        <p>Lists grow and shrink. Note that <code>remove</code> gives back whether something was found, and <code>removeAt</code> gives back the element.</p>`,
      examples: [
        { code: dt`
void main() {
  final train = ['engine', 'coach'];
  train.add('dining car');
  train.insert(1, 'mail van');
  train.addAll(['coach', 'coach']);
  print(train);
  print(train.remove('coach'));        // only the first one
  print(train.removeAt(0));
  train.removeWhere((c) => c == 'coach');
  print(train);
}` }
      ]
    },
    {
      heading: 'Find',
      html: `
        <p></p>`,
      examples: [
        { code: dt`
void main() {
  final stops = ['Oslo', 'Voss', 'Bergen', 'Voss'];
  print(stops.contains('Voss'));
  print(stops.indexOf('Voss'));
  print(stops.indexOf('Rome'));
  print(stops.indexWhere((s) => s.length > 4));
  print(stops.sublist(1, 3));
  print(stops.elementAtOrNull(9));
}` }
      ]
    },
    {
      heading: 'Sort',
      html: `
        <p><code>sort</code> changes the list itself and returns nothing. If you want to keep the original, make a copy first: <code>[...list]</code> or <code>list.toList()</code>. Without an argument it uses the natural order. For your own order, give it a function that compares two values.</p>`,
      examples: [
        { code: dt`
void main() {
  final numbers = [30, 4, 100];
  final sorted = [...numbers]..sort();
  print('$numbers $sorted');

  final names = ['Voss', 'Ål', 'Bergen'];
  names.sort((a, b) => b.length.compareTo(a.length));
  print(names);
  print(names.reversed.toList());
}` }
      ]
    },
    {
      heading: 'Two names, one list',
      html: `
        <p>Assigning a list does not copy it. Both names mean the same list, and <code>==</code> on lists compares exactly this: is it the same one? Equal content does not count.</p>
        <p>Do you need to compare content? The package <code>collection</code> has <code>ListEquality</code>, and records compare content by themselves.</p>`,
      examples: [
        { code: dt`
void main() {
  final a = [1, 2];
  final b = a;
  b.add(3);
  print(a);
  print([1, 2] == [1, 2]);
  print(a == b);
}` }
      ],
      tip: '<code>final</code> protects the variable, not the list. <code>final a = [1]; a.add(2);</code> is fine. Lesson 8.7 shows lists that never change.'
    }
  ],
  exercises: [
    {
      id: 'li-couple',
      title: 'Couple the train',
      instructions: `<p>Complete <code>couple</code>. It returns a <b>new</b> list: <code>engine</code> in front, then all cars, sorted by name, and <code>lamp</code> at the end. The list you were given must stay as it is.</p>`,
      starter: dt`
List<String> couple(List<String> cars) {
  return cars;
}

void main() {
  print(couple(['mail', 'coach']));
}`,
      hint: 'final sorted = [...cars]..sort(); return [\'engine\', ...sorted, \'lamp\'];',
      solution: dt`
List<String> couple(List<String> cars) {
  final sorted = [...cars]..sort();
  return ['engine', ...sorted, 'lamp'];
}

void main() {
  print(couple(['mail', 'coach']));
}`,
      tests: dt`
test('coupled', () { expect(couple(['mail', 'coach']), ['engine', 'coach', 'mail', 'lamp']); expect(couple([]), ['engine', 'lamp']); });
test('the original is untouched', () { final cars = ['b', 'a']; couple(cars); expect(cars, ['b', 'a']); });`
    },
    {
      id: 'li-longest',
      title: 'The longest ones',
      instructions: `<p>Complete <code>longest(List&lt;String&gt; words, int n)</code>: the <code>n</code> longest words, longest first. Words of equal length in alphabetical order. If there are fewer than <code>n</code>, all of them.</p>`,
      starter: dt`
List<String> longest(List<String> words, int n) {
  return [];
}

void main() {
  print(longest(['Voss', 'Oslo', 'Myrdal'], 2));
}`,
      hint: 'Compare the lengths first. If the result is 0, compare the words: a.compareTo(b). take(n) never complains.',
      solution: dt`
List<String> longest(List<String> words, int n) {
  final sorted = [...words]..sort((a, b) {
    final byLength = b.length.compareTo(a.length);
    return byLength != 0 ? byLength : a.compareTo(b);
  });
  return sorted.take(n).toList();
}

void main() {
  print(longest(['Voss', 'Oslo', 'Myrdal'], 2));
}`,
      tests: dt`
test('sorted', () { expect(longest(['Voss', 'Oslo', 'Myrdal'], 2), ['Myrdal', 'Oslo']); });
test('too few', () { expect(longest(['a'], 5), ['a']); expect(longest([], 1), []); });`
    }
  ],
  quiz: [
    { q: 'What does <code>list.sort()</code> return?', options: ['The sorted list', 'Nothing: it sorts the list itself', '<code>true</code>', 'A copy'], answer: 1, explain: 'That is why <code>[...list]..sort()</code> is so common.' },
    { q: 'What does <code>[1, 2] == [1, 2]</code> give?', options: ['<code>true</code>', '<code>false</code>', 'An error', 'It depends on the length'], answer: 1, explain: 'Two lists, even if they look alike.' },
    { q: '<code>final a = [1]; final b = a; b.add(2);</code> What is in <code>a</code>?', options: ['<code>[1]</code>', '<code>[1, 2]</code>', '<code>[2]</code>', 'Nothing'], answer: 1, explain: 'There is only one list.' },
    { q: 'How do you write an empty list of texts?', options: ['<code>[]</code> with <code>var</code> is enough', '<code>&lt;String&gt;[]</code>', '<code>String[]</code>', '<code>new List()</code>'], answer: 1, explain: 'Without the type, <code>var x = []</code> is a <code>List&lt;dynamic&gt;</code>.' }
  ]
});
