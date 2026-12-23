window.LESSONS.push({
  id: 'completers-zones',
  title: 'Completers and Zones',
  summary: 'Finishing a Future by hand, and catching what nobody caught.',
  sections: [
    {
      heading: 'The other side of a Future',
      html: `
        <p>A <code>Future</code> is the receipt. A <code>Completer</code> is the counter where it is issued: you hand out <code>completer.future</code>, and later you call <code>complete</code> or <code>completeError</code>. You need it when the result comes from somewhere that knows nothing of Futures, such as an old function with callbacks.</p>`,
      examples: [
        { code: dt`
import 'dart:async';

void oldApi(String city, void Function(int) onDone) =>
    Timer(Duration(seconds: 1), () => onDone(city.length));

Future<int> modern(String city) {
  final c = Completer<int>();
  oldApi(city, c.complete);
  return c.future;
}

void main() async {
  print(await modern('Oslo'));
}` }
      ]
    },
    {
      heading: 'Exactly once',
      html: `
        <p>A Future completes only once. The second <code>complete</code> is an error. If several sides could be first, ask before.</p>`,
      examples: [
        { expectError: true, code: dt`
import 'dart:async';

void main() async {
  final c = Completer<String>();
  c.complete('yes');
  print('\${await c.future} \${c.isCompleted}');
  c.complete('no');
}` }
      ],
      tip: 'If <code>async</code> and <code>await</code> are enough, do not use a <code>Completer</code>. The most frequent mistake with it: one path through the code forgets to complete, and somebody waits for ever.'
    },
    {
      heading: 'A gate',
      html: `
        <p>Completers are also good as a gate: many wait at the same Future, and one opens it for all.</p>`,
      examples: [
        { code: dt`
import 'dart:async';

void main() async {
  final open = Completer<void>();
  Future<void> guest(String name) async {
    await open.future;
    print('$name comes in');
  }
  final all = [guest('Ada'), guest('Ben')];
  print('still closed');
  open.complete();
  await Future.wait(all);
}` }
      ]
    },
    {
      heading: 'Zones',
      html: `
        <p>A <b>zone</b> is an area in which code runs, together with everything that it starts for later. The best-known use: <code>runZonedGuarded</code> catches errors that nobody else has caught, even those that arrive much later. Programs put it around <code>main</code> to write a report.</p>`,
      examples: [
        { code: dt`
import 'dart:async';

void main() {
  runZonedGuarded(() {
    Timer(Duration(seconds: 1), () => throw StateError('nobody is waiting for me'));
    print('started');
  }, (error, stack) => print('report: $error'));
}` }
      ]
    },
    {
      heading: 'Zones can do more',
      html: `
        <p>A zone can carry values, a bit like a rucksack: everything that starts inside finds them, without passing them on as parameters. It can also change what <code>print</code> and timers do. That is how test libraries wind time forward, and how this course does it.</p>
        <p>In everyday code you will rarely create zones. But you will meet the word in error messages and in tests.</p>`,
      examples: [
        { code: dt`
import 'dart:async';

void log(String s) => print('[\${Zone.current[#user] ?? '?'}] $s');

void main() {
  log('hello');
  runZoned(() async {
    log('searching');
    await Future.delayed(Duration(seconds: 1));
    log('found');
  }, zoneValues: {#user: 'Ada'});
}` }
      ]
    }
  ],
  exercises: [
    {
      id: 'cz-callback',
      title: 'A bridge',
      instructions: `<p><code>sensor</code> calls either <code>onValue</code> or <code>onError</code>. Write <code>read(int id)</code>, which returns a <code>Future&lt;double&gt;</code> from it.</p>`,
      starter: dt`
import 'dart:async';

void sensor(int id, void Function(double) onValue, void Function(String) onError) {
  Timer(Duration(seconds: 1), () => id > 0 ? onValue(id * 1.5) : onError('no sensor $id'));
}

Future<double> read(int id) async => 0;

void main() async {
  print(await read(3));
}`,
      hint: 'final c = Completer<double>(); sensor(id, c.complete, (m) => c.completeError(StateError(m))); return c.future;',
      solution: dt`
import 'dart:async';

void sensor(int id, void Function(double) onValue, void Function(String) onError) {
  Timer(Duration(seconds: 1), () => id > 0 ? onValue(id * 1.5) : onError('no sensor $id'));
}

Future<double> read(int id) {
  final c = Completer<double>();
  sensor(id, c.complete, (message) => c.completeError(StateError(message)));
  return c.future;
}

void main() async {
  print(await read(3));
}`,
      tests: dt`
test('a value', () async { expect(await read(3), 4.5); });
test('an error', () async { var failed = false; try { await read(-1).timeout(Duration(seconds: 5), onTimeout: () => 0); } catch (_) { failed = true; } expectTrue(failed, 'read(-1) should fail.'); });`
    },
    {
      id: 'cz-lock',
      title: 'One after the other',
      instructions: `<p>Write a class <code>Lock</code> with the method <code>run&lt;T&gt;(Future&lt;T&gt; Function() work)</code>. However many callers there are, only one <code>work</code> runs at a time, in the order of the calls. An error in one must not stop the others.</p>`,
      starter: dt`
class Lock {
}

void main() async {
}`,
      hint: 'Remember the last one: Future<void> _last = Future.value(); In run: final before = _last; final done = Completer<void>(); _last = done.future; await before; try { return await work(); } finally { done.complete(); }',
      solution: dt`
import 'dart:async';

class Lock {
  Future<void> _last = Future.value();

  Future<T> run<T>(Future<T> Function() work) async {
    final before = _last;
    final done = Completer<void>();
    _last = done.future;
    await before;
    try {
      return await work();
    } finally {
      done.complete();
    }
  }
}

void main() async {
  final lock = Lock();
  Future<void> job(String n) => lock.run(() async {
    print('$n starts');
    await Future.delayed(Duration(seconds: 1));
    print('$n ends');
  });
  await Future.wait([job('a'), job('b')]);
}`,
      tests: dt`
test('no overlap', () async { final lock = Lock(); final log = <String>[]; Future<int> job(int n) => lock.run(() async { log.add('$n('); await pause(100 - n * 30); log.add('$n)'); return n; }); expect(await Future.wait([job(1), job(2), job(3)]), [1, 2, 3]); expect(log.join(' '), '1( 1) 2( 2) 3( 3)'); });
test('an error does not block', () async { final lock = Lock(); await expectThrowsAsync<StateError>(() => lock.run<int>(() async => throw StateError('x'))); expect(await lock.run(() async => 5).timeout(Duration(seconds: 2), onTimeout: () => -1), 5); });`
    }
  ],
  quiz: [
    { q: 'When do you need a <code>Completer</code>?', options: ['For every Future', 'When a result comes from callbacks or events, and you want to offer a Future', 'To make Futures faster', 'To cancel a Future'], answer: 1, explain: 'With <code>async</code> you usually do not need one.' },
    { q: 'What happens at the second call of <code>complete</code>?', options: ['Nothing', 'A <code>StateError</code>: Future already completed', 'The value is replaced', 'The Future starts again'], answer: 1, explain: '<code>isCompleted</code> tells you beforehand.' },
    { q: 'What does <code>runZonedGuarded</code> catch?', options: ['Only errors before the first <code>await</code>', 'Also late errors of everything that was started inside, if nobody else has caught them', 'Compile errors', 'Errors of other programs'], answer: 1, explain: 'The last safety net, not a replacement for <code>try</code>.' },
    { q: 'What must every path through a function with a <code>Completer</code> do?', options: ['Throw', 'Complete the Future, with a value or an error', 'Return null', 'Create a new Completer'], answer: 1, explain: 'Otherwise somebody waits for ever.' }
  ]
});
