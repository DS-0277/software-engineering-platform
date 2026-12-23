window.LESSONS.push({
  id: 'unmodifiable',
  title: 'Constant and Unmodifiable Collections',
  summary: 'Collections that nobody can change behind your back.',
  sections: [
    {
      heading: 'final is not enough',
      html: `
        <p><code>final</code> fixes the variable. The list can still change. If your class hands out its list, others can change your data without you noticing.</p>`,
      examples: [
        { code: dt`
class Train {
  final stops = <String>['Oslo'];
}

void main() {
  final t = Train();
  t.stops.clear();
  print(t.stops);
}` }
      ]
    },
    {
      heading: 'const',
      html: `
        <p>A <code>const</code> collection is complete before the program starts, and it can never change. All its elements must be constants too. Equal ones are the same object.</p>`,
      examples: [
        { expectError: true, code: dt`
const days = ['Mon', 'Tue', 'Wed'];

void main() {
  print(identical(const [1, 2], const [1, 2]));
  days.add('Thu');
}` }
      ]
    },
    {
      heading: 'Copy or view',
      html: `
        <ul><li><code>List.unmodifiable(list)</code> makes a <b>copy</b> that cannot be changed. Later changes to the original do not arrive.</li><li><code>UnmodifiableListView(list)</code> from <code>dart:collection</code> is a <b>window</b>. Nobody can change anything through it, but it shows what happens behind the glass.</li></ul>
        <p>Maps and sets have the same: <code>Map.unmodifiable</code>, <code>UnmodifiableMapView</code>, <code>Set.unmodifiable</code>, <code>UnmodifiableSetView</code>.</p>`,
      examples: [
        { code: dt`
import 'dart:collection';

void main() {
  final stops = ['Oslo'];
  final copy = List<String>.unmodifiable(stops);
  final view = UnmodifiableListView(stops);
  stops.add('Voss');
  print('$copy $view');
  try {
    view.add('Rome');
  } on UnsupportedError catch (e) {
    print(e.message);
  }
}` }
      ]
    },
    {
      heading: 'The usual shape of a class',
      html: `
        <p>Private list, a view for reading, methods for changing. Now every change goes through your rules.</p>`,
      examples: [
        { code: dt`
import 'dart:collection';

class Train {
  final _stops = <String>[];
  UnmodifiableListView<String> get stops => UnmodifiableListView(_stops);

  void addStop(String city) {
    if (_stops.contains(city)) throw ArgumentError('$city is on the list already');
    _stops.add(city);
  }
}

void main() {
  final t = Train()..addStop('Oslo')..addStop('Voss');
  print(t.stops);
  print(t.stops.length);
}` }
      ]
    },
    {
      heading: 'A weak point',
      html: `
        <p>All of these are still of type <code>List</code>. So the compiler allows <code>add</code>, and only the running program refuses. If you return an <code>Iterable&lt;String&gt;</code> instead, there is no <code>add</code> at all, and the mistake shows up while compiling.</p>`,
      examples: [
        { expectError: true, code: dt`
class Train {
  final _stops = ['Oslo'];
  Iterable<String> get stops => _stops;
}

void main() {
  Train().stops.add('Voss');
}` }
      ],
      tip: 'The protection reaches only one level. In an unmodifiable list of lists, the inner lists can still be changed.'
    }
  ],
  exercises: [
    {
      id: 'un-basket',
      title: 'A safe basket',
      instructions: `<p>Complete <code>Basket</code>. <code>items</code> shows the content but cannot be changed from outside. <code>add(name, cents)</code> refuses negative prices with an <code>ArgumentError</code>. <code>total</code> is the sum. Items are records <code>(name: …, cents: …)</code>.</p>`,
      starter: dt`
class Basket {
  final items = <({String name, int cents})>[];
}

void main() {
}`,
      hint: 'final _items = <...>[]; and List<...> get items => List.unmodifiable(_items);',
      solution: dt`
typedef Item = ({String name, int cents});

class Basket {
  final _items = <Item>[];
  List<Item> get items => List.unmodifiable(_items);
  int get total => _items.fold(0, (sum, i) => sum + i.cents);

  void add(String name, int cents) {
    if (cents < 0) throw ArgumentError('negative price: $cents');
    _items.add((name: name, cents: cents));
  }
}

void main() {
  final b = Basket()..add('tea', 250);
  print('\${b.items} \${b.total}');
}`,
      tests: dt`
test('fills up', () { final b = Basket(); b.add('tea', 250); b.add('cake', 400); expect(b.total, 650); expect(b.items.length, 2); });
test('a negative price', () { expectThrows<ArgumentError>(() => Basket().add('x', -1)); });
test('safe from outside', () { final b = Basket(); b.add('tea', 250); try { (b.items as dynamic).clear(); } catch (_) {} expect(b.total, 250, 'The list inside can still be changed from outside.'); });`
    }
  ],
  quiz: [
    { q: '<code>final list = [1];</code> What is fixed?', options: ['The content', 'Only which list the variable means', 'Both', 'Nothing'], answer: 1, explain: '<code>list.add(2)</code> works, <code>list = []</code> does not.' },
    { q: 'What is the difference between <code>List.unmodifiable</code> and <code>UnmodifiableListView</code>?', options: ['None', 'The first is a copy, the second shows later changes of the original', 'The second can be changed', 'The first only works with constants'], answer: 1, explain: 'Copy or window.' },
    { q: 'When do you notice that you add to a <code>const</code> list?', options: ['While compiling', 'While the program runs, by an <code>UnsupportedError</code>', 'Never', 'When the list is printed'], answer: 1, explain: 'The type is still <code>List</code>, and lists have <code>add</code>.' },
    { q: 'How can a class let others read its list so that <code>add</code> does not even compile?', options: ['With <code>final</code>', 'With <code>const</code>', 'By returning an <code>Iterable</code>', 'With <code>List.unmodifiable</code>'], answer: 2, explain: 'An <code>Iterable</code> has no <code>add</code>.' }
  ]
});
