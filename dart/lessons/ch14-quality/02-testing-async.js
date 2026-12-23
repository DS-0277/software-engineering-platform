window.LESSONS.push({
  id: 'testing-async',
  title: 'Testing Futures and Streams',
  summary: 'Wait properly, or wind the clock forward.',
  sections: [
    {
      heading: 'Async tests',
      html: `
        <p>The function of a test may be <code>async</code>. Then the test is over when the Future is complete.</p>
        <p>Forgotten the <code>await</code>? Then the test may be green although nothing has been checked yet.</p>`,
      examples: [
        { code: dt`
import 'package:test/test.dart';

Future<int> seats(String train) async {
  await Future.delayed(Duration(milliseconds: 100));
  return train == 'Comet' ? 12 : throw StateError('no $train');
}

void main() {
  test('knows the Comet', () async {
    expect(await seats('Comet'), 12);
  });
  test('does not know the Ghost', () async {
    await expectLater(seats('Ghost'), throwsStateError);
  });
  test('or with completion', () {
    expect(seats('Comet'), completion(12));
  });
}` }
      ]
    },
    {
      heading: 'Streams',
      html: `
        <p>For streams, there are matchers that expect one thing after the other.</p>`,
      examples: [
        { code: dt`
import 'package:test/test.dart';

Stream<int> countdown(int n) async* {
  for (var i = n; i > 0; i--) yield i;
  if (n > 5) throw StateError('too far');
}

void main() {
  test('counts down and ends', () {
    expect(countdown(3), emitsInOrder([3, 2, 1, emitsDone]));
  });
  test('or simply as a list', () async {
    expect(await countdown(3).toList(), [3, 2, 1]);
  });
}` }
      ]
    },
    {
      heading: 'Do not wait for time',
      html: `
        <p>A function reminds you after one hour. Should the test take an hour? The package <code>fake_async</code> gives you a clock that you wind forward yourself. Inside of <code>fakeAsync</code>, timers and <code>Future.delayed</code> belong to this clock.</p>
        <p>This takes no time at all, and it is exact to the microsecond.</p>`,
      examples: [
        { code: dt`
import 'dart:async';
import 'package:fake_async/fake_async.dart';
import 'package:test/test.dart';

class Reminder {
  bool rang = false;
  Reminder(Duration after) {
    Timer(after, () => rang = true);
  }
}

void main() {
  test('rings after one hour, not before', () {
    fakeAsync((clock) {
      final r = Reminder(Duration(hours: 1));
      clock.elapse(Duration(minutes: 59));
      expect(r.rang, isFalse);
      clock.elapse(Duration(minutes: 1));
      expect(r.rang, isTrue);
    });
  });
}` }
      ]
    },
    {
      heading: 'No await in fakeAsync',
      html: `
        <p>The function you pass to <code>fakeAsync</code> is not <code>async</code>: nobody would wind the clock forward while you wait. Instead, start something, let time pass, and then look.</p>`,
      examples: [
        { code: dt`
import 'package:fake_async/fake_async.dart';
import 'package:test/test.dart';

Future<String> slow() => Future.delayed(Duration(seconds: 30), () => 'here');

void main() {
  test('answers after 30 seconds', () {
    fakeAsync((clock) {
      String? answer;
      slow().then((a) => answer = a);
      clock.elapse(Duration(seconds: 30));
      expect(answer, 'here');
    });
  });
}` }
      ]
    },
    {
      heading: 'What time is it?',
      html: `
        <p><code>DateTime.now()</code> in the middle of a function is hard to test: the result is different every day. Hand the time over from outside, as a parameter or as a function <code>DateTime Function() now</code>. The package <code>clock</code> does this for whole programs, and <code>fake_async</code> works together with it.</p>`,
      examples: [
        { code: dt`
import 'package:test/test.dart';

String greeting({DateTime Function() now = DateTime.now}) =>
    now().hour < 12 ? 'Good morning' : 'Good day';

void main() {
  test('in the morning', () {
    expect(greeting(now: () => DateTime(2026, 5, 1, 8)), 'Good morning');
  });
}` }
      ],
      tip: '<code>await Future.delayed(...)</code> in a test, "so that it is surely finished", makes tests slow and unreliable at the same time. Wait for the Future itself, or wind the clock.'
    }
  ],
  exercises: [
    {
      id: 'ta-debounce',
      title: 'Test a debounce',
      instructions: `<p><code>Search</code> calls <code>onSearch</code> only when nobody has typed for 300 ms. Write a test with <code>fakeAsync</code>: type twice with 200 ms in between, then wait 300 ms. <code>onSearch</code> must have been called exactly once, with the last text. The checks also run your test against a version that calls too often.</p>`,
      starter: dt`
import 'dart:async';
import 'package:fake_async/fake_async.dart';
import 'package:test/test.dart';

var wait = Duration(milliseconds: 300);

class Search {
  final void Function(String) onSearch;
  Timer? _timer;
  Search(this.onSearch);

  void type(String text) {
    _timer?.cancel();
    _timer = Timer(wait, () => onSearch(text));
  }
}

void main() {
  test('searches only once', () {
  });
}`,
      hint: 'final calls = <String>[]; final s = Search(calls.add); s.type(\'O\'); clock.elapse(...200 ms); s.type(\'Os\'); clock.elapse(...300 ms); expect(calls, [\'Os\']);',
      solution: dt`
import 'dart:async';
import 'package:fake_async/fake_async.dart';
import 'package:test/test.dart';

var wait = Duration(milliseconds: 300);

class Search {
  final void Function(String) onSearch;
  Timer? _timer;
  Search(this.onSearch);

  void type(String text) {
    _timer?.cancel();
    _timer = Timer(wait, () => onSearch(text));
  }
}

void main() {
  test('searches only once', () {
    fakeAsync((clock) {
      final calls = <String>[];
      final search = Search(calls.add);
      search.type('O');
      clock.elapse(Duration(milliseconds: 200));
      search.type('Os');
      clock.elapse(Duration(milliseconds: 300));
      expect(calls, ['Os']);
    });
  });
}`,
      tests: dt`
test('green for the right version', () async { await pause(50); expectContains(output, 'All tests passed!'); uses(r'fakeAsync\(', 'Use fakeAsync.'); });
test('red for wrong versions', () async { await pause(50); for (final ms in [100, 900]) { wait = Duration(milliseconds: ms); final text = await printedAsync(() async { main(); await pause(50); }); wait = Duration(milliseconds: 300); expectContains(text, 'Some tests failed', 'Your test does not notice a waiting time of $ms ms.'); } });`
    },
    {
      id: 'ta-now',
      title: 'Make it testable',
      instructions: `<p><code>isOpen</code> uses <code>DateTime.now()</code> and cannot be tested. Give it an optional named parameter <code>now</code> of the type <code>DateTime Function()</code>, with <code>DateTime.now</code> as the default. Open from 7 to before 22 o'clock.</p>`,
      starter: dt`
bool isOpen() {
  final hour = DateTime.now().hour;
  return hour >= 7 && hour < 22;
}

void main() {
  print(isOpen() || true);
}`,
      hint: 'bool isOpen({DateTime Function() now = DateTime.now}) { final hour = now().hour; … }',
      solution: dt`
bool isOpen({DateTime Function() now = DateTime.now}) {
  final hour = now().hour;
  return hour >= 7 && hour < 22;
}

void main() {
  print(isOpen(now: () => DateTime(2026, 5, 1, 21, 59)));
}`,
      tests: dt`
test('all borders', () { bool at(int h) => isOpen(now: () => DateTime(2026, 1, 1, h)); expect([at(6), at(7), at(21), at(22)], [false, true, true, false]); });
test('still works without', () { expectTrue(isOpen() == true || isOpen() == false); });`
    }
  ],
  quiz: [
    { q: 'What may happen if you forget <code>await</code> in front of <code>expectLater</code>?', options: ['The test fails', 'The test may be green before anything has been checked', 'It does not compile', 'The test runs twice'], answer: 1, explain: 'Turn on the lint <code>unawaited_futures</code>.' },
    { q: 'What does <code>clock.elapse(Duration(hours: 1))</code> do?', options: ['It waits for an hour', 'It winds the fake clock forward and runs all timers that are due', 'It stops all timers', 'It measures the time'], answer: 1, explain: 'It takes practically no time.' },
    { q: 'How do you make code testable that needs the current time?', options: ['Only test it at noon', 'Hand the time over from outside', 'With <code>sleep</code>', 'Not at all'], answer: 1, explain: 'A function such as <code>DateTime Function() now</code> is enough.' },
    { q: 'What does <code>emitsInOrder([1, 2, emitsDone])</code> check?', options: ['That the stream contains 1 and 2 somewhere', 'That exactly 1, then 2 come, and that then the stream ends', 'That it is sorted', 'That it is a broadcast stream'], answer: 1, explain: 'Without <code>emitsDone</code>, more could follow.' }
  ]
});
