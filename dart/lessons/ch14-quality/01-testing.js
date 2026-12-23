window.LESSONS.push({
  id: 'testing',
  title: 'package:test',
  summary: 'Small programs that check your program, every time.',
  sections: [
    {
      heading: 'Why tests?',
      html: `
        <p>You have changed something. Does everything else still work? Without tests you click through the whole program, or you hope. A test is a function that calls your code and compares the result with what you expect. Hundreds of them run in a few seconds.</p>
        <p>The package <code>test</code> belongs under <code>dev_dependencies</code>. Tests live in the folder <code>test</code>, in files that end in <code>_test.dart</code>, and <code>dart test</code> runs them all. Here in the course they simply run with Run.</p>`,
      examples: [
        { code: dt`
import 'package:test/test.dart';

int fare(int age) => age < 6 ? 0 : age < 16 ? 20 : 40;

void main() {
  test('small children travel for free', () {
    expect(fare(3), 0);
  });
  test('adults pay the full fare', () {
    expect(fare(30), 40);
  });
}` }
      ]
    },
    {
      heading: 'A failing test',
      html: `
        <p>A test that fails is not bad news: it has found something. It tells you what was expected and what came instead.</p>
        <p>Look at the example: the test asks exactly at the border. Mistakes love borders: 0, 1, empty, the last one, one more than allowed.</p>`,
      examples: [
        { code: dt`
import 'package:test/test.dart';

int fare(int age) => age <= 6 ? 0 : 40;       // <= is wrong

void main() {
  test('from 6 on you need a ticket', () {
    expect(fare(6), 40);
  });
}` }
      ]
    },
    {
      heading: 'Matchers',
      html: `
        <p>The second argument of <code>expect</code> can be a value or a <b>matcher</b>, which describes what the value should be like. This makes the messages better.</p>
        <p>For exceptions you hand over a <b>function</b>. If you wrote <code>expect(int.parse('x'), …)</code>, the exception would come before <code>expect</code> can catch it.</p>`,
      examples: [
        { code: dt`
import 'package:test/test.dart';

void main() {
  test('a few matchers', () {
    expect([3, 1, 2], hasLength(3));
    expect([3, 1, 2], contains(1));
    expect([3, 1, 2], unorderedEquals([1, 2, 3]));
    expect('platform 4', startsWith('platform'));
    expect(0.1 + 0.2, closeTo(0.3, 0.0001));
    expect(null, isNull);
    expect(12, allOf(greaterThan(10), lessThan(20)));
  });
  test('exceptions', () {
    expect(() => int.parse('x'), throwsFormatException);
    expect(() => throw StateError('no'), throwsA(isA<StateError>()));
  });
}` }
      ]
    },
    {
      heading: 'Groups and preparation',
      html: `
        <p><code>group</code> puts tests together that belong together. <code>setUp</code> runs before <b>each</b> test, so that every test starts fresh and none depends on another. <code>tearDown</code> cleans up afterwards.</p>`,
      examples: [
        { code: dt`
import 'package:test/test.dart';

class Basket {
  final _cents = <int>[];
  void add(int c) => c < 0 ? throw ArgumentError('negative') : _cents.add(c);
  int get total => _cents.fold(0, (a, b) => a + b);
}

void main() {
  group('Basket', () {
    late Basket basket;
    setUp(() => basket = Basket());

    test('is empty at first', () => expect(basket.total, 0));
    test('adds up', () {
      basket..add(250)..add(400);
      expect(basket.total, 650);
    });
    test('refuses negative prices', () => expect(() => basket.add(-1), throwsArgumentError));
  });
}` }
      ]
    },
    {
      heading: 'What makes a good test',
      html: `
        <ul><li>The name says what should be true, not how it is tested.</li><li>Arrange, act, check: three steps, and one topic.</li><li>It tests <b>what</b> comes out, not how the code does it. Then you may rebuild the inside.</li><li>It gives the same answer every time: no random numbers, no real clock, no network.</li></ul>`,
      tip: 'Found a mistake? First write a test that shows it and fails. Then repair the code. This mistake will never come back unnoticed.'
    }
  ],
  exercises: [
    {
      id: 'te-write',
      title: 'Find the mistakes with tests',
      instructions: `<p>Write at least three tests for <code>fare</code>: under 6 costs 0, from 6 to 15 costs 20, from 16 on costs 40. Test the borders! The checks will run your tests against some broken versions too, and your tests have to notice.</p>`,
      starter: dt`
import 'package:test/test.dart';

int Function(int age) fare = (age) => age < 6 ? 0 : age < 16 ? 20 : 40;

void main() {
  test('children', () {
    expect(fare(3), 0);
  });
}`,
      hint: 'The borders are 5 and 6, and 15 and 16. Test all four of them.',
      solution: dt`
import 'package:test/test.dart';

int Function(int age) fare = (age) => age < 6 ? 0 : age < 16 ? 20 : 40;

void main() {
  test('free under 6', () {
    expect(fare(0), 0);
    expect(fare(5), 0);
  });
  test('half price from 6 to 15', () {
    expect(fare(6), 20);
    expect(fare(15), 20);
  });
  test('full price from 16', () {
    expect(fare(16), 40);
  });
}`,
      tests: dt`
test('the right version passes', () async { await pause(50); expectContains(output, 'All tests passed!'); });
test('broken versions are found', () async { await pause(50); final right = fare; final broken = <String, int Function(int)>{'free up to 6': (a) => a <= 6 ? 0 : a < 16 ? 20 : 40, 'free under 5': (a) => a < 5 ? 0 : a < 16 ? 20 : 40, 'half price up to 16': (a) => a < 6 ? 0 : a <= 16 ? 20 : 40, 'half price under 15': (a) => a < 6 ? 0 : a < 15 ? 20 : 40}; for (final MapEntry(key: name, value: f) in broken.entries) { fare = f; final text = await printedAsync(() async { main(); await pause(50); }); fare = right; expectContains(text, 'Some tests failed', 'Your tests do not notice this broken version: $name.'); } });`
    },
    {
      id: 'te-green',
      title: 'Make it green',
      instructions: `<p>The tests are right, the function is not. Repair <code>initials</code> until all of them pass. Do not change the tests.</p>`,
      starter: dt`
import 'package:test/test.dart';

String initials(String name) {
  return name.split(' ').map((w) => w[0]).join();
}

void main() {
  test('two names', () => expect(initials('Ada Lovelace'), 'AL'));
  test('always in capitals', () => expect(initials('ada lovelace'), 'AL'));
  test('extra spaces', () => expect(initials('  Ada   Lovelace '), 'AL'));
  test('nothing', () => expect(initials(''), ''));
}`,
      hint: 'name.trim().split(RegExp(r\'\\s+\')) still gives one empty text for an empty name. So: .where((w) => w.isNotEmpty)',
      solution: dt`
import 'package:test/test.dart';

String initials(String name) {
  return name.split(' ').where((w) => w.isNotEmpty).map((w) => w[0].toUpperCase()).join();
}

void main() {
  test('two names', () => expect(initials('Ada Lovelace'), 'AL'));
  test('always in capitals', () => expect(initials('ada lovelace'), 'AL'));
  test('extra spaces', () => expect(initials('  Ada   Lovelace '), 'AL'));
  test('nothing', () => expect(initials(''), ''));
}`,
      tests: dt`
test('all green', () async { await pause(50); expectContains(output, '+4: All tests passed!', 'Not all four tests pass yet.'); });
test('really', () { expect([initials('kim'), initials('a b c'), initials('  ')], ['K', 'ABC', '']); });`
    }
  ],
  quiz: [
    { q: 'How do you test that <code>load()</code> throws an exception?', options: ['<code>expect(load(), throwsException)</code>', '<code>expect(() =&gt; load(), throwsException)</code>', '<code>try { load(); }</code> is enough', 'Not at all'], answer: 1, explain: 'Hand over a function, so that <code>expect</code> can call it itself.' },
    { q: 'When does <code>setUp</code> run?', options: ['Once before all tests', 'Before each test of its group', 'After each test', 'Only if a test fails'], answer: 1, explain: 'So no test depends on what another one has left behind.' },
    { q: 'Which inputs are especially worth testing?', options: ['Random ones', 'The borders: 0, empty, the last allowed, the first forbidden', 'Only the usual ones', 'Very large ones only'], answer: 1, explain: 'That is where most mistakes are.' },
    { q: 'What should a test not depend on?', options: ['On the function it tests', 'On the real clock, the network, or other tests', 'On matchers', 'On its name'], answer: 1, explain: 'Otherwise it fails sometimes, and soon nobody believes it.' }
  ]
});
