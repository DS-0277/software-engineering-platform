window.LESSONS.push({
  id: 'async-errors',
  title: 'Errors in Async Code',
  summary: 'A failure that arrives later still has to be caught.',
  sections: [
    {
      heading: 'try works, with await',
      html: `
        <p>If a Future completes with an error, <code>await</code> throws it. So <code>try</code>, <code>on</code>, <code>catch</code> and <code>finally</code> work as always.</p>`,
      examples: [
        { code: dt`
Future<String> catchTrain(int minute) async {
  await Future.delayed(Duration(seconds: 1));
  if (minute > 15) throw StateError('missed the train');
  return 'on board';
}

void main() async {
  for (final m in [10, 20]) {
    try {
      print(await catchTrain(m));
    } on StateError catch (e) {
      print('sorry: \${e.message}');
    } finally {
      print('off the platform');
    }
  }
}` }
      ]
    },
    {
      heading: 'The error that gets away',
      html: `
        <p>Without <code>await</code>, the function has left the <code>try</code> long before the error arrives. Nobody catches it, and it ends the program.</p>
        <p>The same happens with <code>return sendTicket();</code> inside a <code>try</code>: the caller gets the Future, and this <code>catch</code> sees nothing. Write <code>return await sendTicket();</code>.</p>`,
      examples: [
        { expectError: true, code: dt`
Future<void> sendTicket() async {
  await Future.delayed(Duration(seconds: 1));
  throw StateError('no network');
}

void main() async {
  try {
    sendTicket();              // await is missing
    print('sent?');
  } catch (e) {
    print('never comes here');
  }
}` }
      ]
    },
    {
      heading: 'Not too long',
      html: `
        <p><code>timeout</code> gives up after a while and throws a <code>TimeoutException</code>, or returns a spare value. But careful: the work itself goes on, only nobody is waiting any more.</p>`,
      examples: [
        { code: dt`
import 'dart:async';

Future<String> ask() => Future.delayed(Duration(seconds: 10), () => 'answer');

void main() async {
  try {
    print(await ask().timeout(Duration(seconds: 2)));
  } on TimeoutException {
    print('no answer');
  }
  print(await ask().timeout(Duration(seconds: 2), onTimeout: () => 'old answer'));
}` }
      ]
    },
    {
      heading: 'Try again',
      html: `
        <p>Networks sometimes fail for a moment. A second attempt often helps. Wait a little longer each time, and give up at some point.</p>`,
      examples: [
        { code: dt`
Future<T> retry<T>(Future<T> Function() work, {int times = 3}) async {
  for (var i = 1; ; i++) {
    try {
      return await work();
    } on Exception catch (e) {
      if (i == times) rethrow;
      print('try $i failed: $e');
      await Future.delayed(Duration(seconds: i));
    }
  }
}

void main() async {
  var n = 0;
  print(await retry(() async => ++n < 3 ? throw FormatException('busy') : 'connected'));
}` }
      ]
    },
    {
      heading: 'Catch where you can do something',
      html: `
        <p>As with ordinary exceptions: do not catch just to be calm. Catch where you know an answer, such as a retry, a spare value, or a message to the user. Let everything else go up.</p>`,
      tip: 'Every Future needs somebody who waits for it. If you read code, ask at each call without <code>await</code>: who hears it if this fails?'
    }
  ],
  exercises: [
    {
      id: 'ae-safe',
      title: 'A spare value',
      instructions: `<p>Write <code>orDefault&lt;T&gt;(Future&lt;T&gt; Function() work, T spare)</code>. It returns the result, or <code>spare</code> if the work throws anything or takes longer than 3 seconds.</p>`,
      starter: dt`
void main() async {
}`,
      hint: 'try { return await work().timeout(Duration(seconds: 3)); } catch (_) { return spare; }',
      solution: dt`
Future<T> orDefault<T>(Future<T> Function() work, T spare) async {
  try {
    return await work().timeout(Duration(seconds: 3));
  } catch (_) {
    return spare;
  }
}

void main() async {
  print(await orDefault(() async => throw StateError('no'), 7));
}`,
      tests: dt`
test('all is well', () async { expect(await orDefault(() async => 5, 7), 5); });
test('an error', () async { expect(await orDefault<int>(() async => throw StateError('no'), 7), 7); expect(await orDefault<int>(() => Future.delayed(Duration(seconds: 1), () => throw FormatException('x')), 7), 7); });
test('too slow', () async { final ms = await elapsed(() async { expect(await orDefault(() => Future.delayed(Duration(seconds: 9), () => 1), 7), 7); }); expectTrue(ms < 4000, 'Do not wait longer than 3 seconds.'); });`
    },
    {
      id: 'ae-lost',
      title: 'The lost error',
      instructions: `<p><code>book</code> should return <code>'booked'</code> or <code>'failed'</code>, but the error gets away. Find the reason and repair it.</p>`,
      starter: dt`
Future<void> pay(int cents) async {
  await Future.delayed(Duration(seconds: 1));
  if (cents > 1000) throw StateError('card declined');
}

Future<String> book(int cents) async {
  try {
    pay(cents);
    return 'booked';
  } on StateError {
    return 'failed';
  }
}

void main() async {
  print(await book(400));
}`,
      hint: 'One word is missing in front of pay.',
      solution: dt`
Future<void> pay(int cents) async {
  await Future.delayed(Duration(seconds: 1));
  if (cents > 1000) throw StateError('card declined');
}

Future<String> book(int cents) async {
  try {
    await pay(cents);
    return 'booked';
  } on StateError {
    return 'failed';
  }
}

void main() async {
  print(await book(400));
  print(await book(4000));
}`,
      tests: dt`
test('waits for the payment', () { uses(r'await\s+pay\(', 'Nobody waits for pay.'); });
test('both ways', () async { expect(await book(400), 'booked'); expect(await book(4000), 'failed'); });`
    }
  ],
  quiz: [
    { q: 'When does <code>try</code> catch the error of a Future?', options: ['Always', 'When the Future is awaited inside the <code>try</code>', 'Only with <code>then</code>', 'Never'], answer: 1, explain: 'Without <code>await</code>, the <code>try</code> is long over.' },
    { q: 'What happens to an error that nobody waits for?', options: ['It is ignored', 'It is reported as unhandled and may end the program', 'It arrives at the next <code>await</code>', 'Dart tries again'], answer: 1, explain: 'It goes to the zone, which you will meet in lesson 10.7.' },
    { q: 'What does <code>timeout</code> do to the slow work?', options: ['It stops it', 'Nothing: it only stops waiting', 'It starts it again', 'It makes it faster'], answer: 1, explain: 'The result is thrown away when it arrives.' },
    { q: 'Inside a <code>try</code>: why <code>return await f();</code> and not <code>return f();</code>?', options: ['It is faster', 'Otherwise the error of <code>f</code> appears outside of this <code>try</code>', '<code>return f()</code> does not compile', 'There is no difference'], answer: 1, explain: '<code>return</code> alone hands the Future on without looking at it.' }
  ]
});
