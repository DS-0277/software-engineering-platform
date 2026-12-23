window.LESSONS.push({
  id: 'cap-station',
  title: 'Train Station Simulator',
  summary: 'Many trains, few platforms, and a clock that runs. Futures, streams and waiting in line.',
  sections: [
    {
      heading: 'What we are building',
      html: `
        <p>The timetable is known: which train comes when, and how long it stays. But the station has only a few platforms. Who has to wait, and how long? You will build a simulation: every train is a small async function that lives its own life. One second in the program is one minute at the station.</p>
        <p>The clock of this course does not really wait. So a whole day at the station is over at once.</p>`,
      examples: [
        { caption: 'Three trains, one platform', noRun: true, lang: 'text', code: dt`
0:00 Comet arrives on 1
0:02 Swan waits
0:05 Comet leaves 1
0:05 Swan arrives on 1
0:06 Gull waits
0:09 Swan leaves 1
0:09 Gull arrives on 1
0:10 Gull leaves 1
longest wait: Swan 3 min` }
      ]
    },
    {
      heading: 'A train is a function',
      html: `
        <p>Each train does its things one after the other. That all trains are on their way <b>at the same time</b> comes from starting them without <code>await</code>, and waiting for all of them at the end.</p>`,
      examples: [
        { code: dt`
Future<void> train(String name, int at, int stays) async {
  await Future.delayed(Duration(seconds: at));
  print('$name is here');
  await Future.delayed(Duration(seconds: stays));
  print('$name leaves');
}

Future<void> main() async {
  await [train('Comet', 0, 5), train('Swan', 2, 1)].wait;
  print('evening');
}` }
      ]
    },
    {
      heading: 'Waiting in line',
      html: `
        <p>What does a train do if all platforms are taken? It needs a Future that completes when a platform becomes free. Nobody knows when that will be: a case for a <code>Completer</code>. All that wait stand in a <code>Queue</code>, and whoever leaves wakes the first one.</p>`,
      examples: [
        { code: dt`
import 'dart:async';
import 'dart:collection';

final waiting = Queue<Completer<void>>();

Future<void> passenger(String name) async {
  final turn = Completer<void>();
  waiting.add(turn);
  await turn.future;
  print('$name goes in');
}

Future<void> main() async {
  passenger('Ada');
  passenger('Ben');
  await Future.delayed(Duration(seconds: 1));
  waiting.removeFirst().complete();
  await Future.delayed(Duration(seconds: 1));
  waiting.removeFirst().complete();
}` }
      ]
    },
    {
      heading: 'Hand over, do not let go',
      html: `
        <p>There is a trap in it. If the leaving train first marks the platform as "free" and then wakes the next one, a third train could slip in between. So hand the platform over <b>directly</b>: as long as somebody is waiting, it never becomes free.</p>`
    },
    {
      heading: 'What time is it?',
      html: `
        <p>A <code>Stopwatch</code> started at the beginning is the clock of the station. <code>inSeconds</code> are the minutes: 65 becomes <code>1:05</code>.</p>`,
      examples: [
        { code: dt`
String time(int minutes) => '\${minutes ~/ 60}:\${'\${minutes % 60}'.padLeft(2, '0')}';

void main() {
  print([0, 9, 65, 600].map(time));
}` }
      ],
      tip: 'Write everything that happens into one list. The order in this list is the truth about your program, and you can compare it in a test.'
    }
  ],
  exercises: [
    {
      id: 'st-platforms',
      title: 'Milestone 1: the platforms',
      instructions: `<p>Write a class <code>Platforms(int count)</code> with <code>Future&lt;int&gt; enter()</code> and <code>void leave(int number)</code>. <code>enter</code> gives the smallest free number, beginning at 1. If none is free, the Future waits. Waiting ones get their turn in the order in which they came. <code>int get waiting</code> says how many are standing in line.</p>`,
      starter: dt`
class Platforms(final int count) {
  Future<int> enter() async => 1;
  void leave(int number) {}
  int get waiting => 0;
}

Future<void> main() async {
  final p = Platforms(1);
  print(await p.enter());
}`,
      hint: 'Keep a Set or a sorted list of free numbers and a Queue<Completer<int>>. In leave: if somebody is waiting, _queue.removeFirst().complete(number), otherwise add the number to the free ones again.',
      solution: dt`
import 'dart:async';
import 'dart:collection';

class Platforms {
  final SplayTreeSet<int> _free;
  final _queue = Queue<Completer<int>>();
  Platforms(int count) : _free = SplayTreeSet.of([for (var i = 1; i <= count; i++) i]);

  int get waiting => _queue.length;

  Future<int> enter() {
    if (_free.isEmpty) {
      final turn = Completer<int>();
      _queue.add(turn);
      return turn.future;
    }
    final number = _free.first;
    _free.remove(number);
    return Future.value(number);
  }

  void leave(int number) =>
      _queue.isEmpty ? _free.add(number) : _queue.removeFirst().complete(number);
}

Future<void> main() async {
  final p = Platforms(1);
  print(await p.enter());
}`,
      tests: dt`
test('the smallest free one', () async { final p = Platforms(3); expect([await p.enter(), await p.enter(), await p.enter()], [1, 2, 3]); p.leave(3); p.leave(1); expect([await p.enter(), await p.enter()], [1, 3]); });
test('waits in order', () async { final p = Platforms(1); final log = <String>[]; await p.enter(); p.enter().then((n) => log.add('A$n')); p.enter().then((n) => log.add('B$n')); await pause(5); expect((p.waiting, log.length), (2, 0)); p.leave(1); await pause(5); expect(log, ['A1']); p.leave(1); await pause(5); expect(log, ['A1', 'B1']); expect(p.waiting, 0); });
test('nobody slips in between', () async { final p = Platforms(1); final log = <String>[]; await p.enter(); p.enter().then((_) => log.add('first')); p.leave(1); p.enter().then((_) => log.add('second')); await pause(5); expect(log, ['first']); });`
    },
    {
      id: 'st-arrivals',
      title: 'Milestone 2: the arrivals',
      instructions: `<p>Write <code>Stream&lt;Train&gt; arrivals(List&lt;Train&gt; trains)</code> with <code>async*</code>. Each train comes out exactly at its time (<code>at</code> in seconds after the start), no matter how the list is sorted. Two with the same time keep their order in the list. The list itself must not be changed.</p>`,
      starter: dt`
typedef Train = ({String name, int at, int stays});

Stream<Train> arrivals(List<Train> trains) async* {
}

Future<void> main() async {
  await for (final t in arrivals([(name: 'Swan', at: 2, stays: 4), (name: 'Comet', at: 0, stays: 5)])) {
    print(t.name);
  }
}`,
      hint: 'Sort a copy, remember the current time in a variable, and always wait for the difference: await Future.delayed(Duration(seconds: t.at - now)). sort does not promise to keep equal ones in order: compare the old index too, with trains.indexed.',
      solution: dt`
typedef Train = ({String name, int at, int stays});

Stream<Train> arrivals(List<Train> trains) async* {
  final sorted = trains.indexed.toList()
    ..sort((a, b) {
      final c = a.$2.at.compareTo(b.$2.at);
      return c != 0 ? c : a.$1.compareTo(b.$1);
    });
  var now = 0;
  for (final (_, t) in sorted) {
    if (t.at > now) await Future.delayed(Duration(seconds: t.at - now));
    now = t.at;
    yield t;
  }
}

Future<void> main() async {
  await for (final t in arrivals([(name: 'Swan', at: 2, stays: 4), (name: 'Comet', at: 0, stays: 5)])) {
    print(t.name);
  }
}`,
      tests: dt`
Train tr(String n, int at) => (name: n, at: at, stays: 1);
test('at the right time', () async { final log = <String>[]; final w = Stopwatch()..start(); final list = [tr('c', 7), tr('a', 0), tr('b', 3)]; await for (final t in arrivals(list)) log.add('\${t.name}\${w.elapsed.inSeconds}'); expect(log, ['a0', 'b3', 'c7']); expect(list.first.name, 'c'); });
test('at the same time', () async { final all = await arrivals([for (var i = 0; i < 40; i++) tr('t$i', 5)]).map((t) => t.name).toList(); expect(all, [for (var i = 0; i < 40; i++) 't$i']); });
test('empty', () async { expect(await arrivals([]).toList(), []); });`
    }
  ],
  quiz: [
    { q: 'How do all trains travel at the same time?', options: ['Each has its own isolate', 'Their functions are started without <code>await</code>, and only at the end you wait for all of them', 'With <code>sleep</code>', 'Through <code>async*</code>'], answer: 1, explain: 'One track is enough, because all of them mostly wait.' },
    { q: 'What is the <code>Completer</code> for?', options: ['To measure time', 'To complete a Future by hand, when another train leaves', 'To sort the trains', 'To cancel'], answer: 1, explain: 'The waiting train holds the Future, the station the Completer.' },
    { q: 'Why is the platform handed over directly to the next one?', options: ['It is shorter', 'Otherwise a train that has just arrived could jump the queue', 'Because of null safety', 'Platforms cannot be free'], answer: 1, explain: 'Between "free" and "taken" there must be no gap.' },
    { q: 'Why is the log a list and not simply <code>print</code>?', options: ['<code>print</code> is slow', 'A list can be returned, compared and tested', '<code>print</code> does not work in async functions', 'To sort it'], answer: 1, explain: 'The caller decides whether to print it.' }
  ],
  project: {
    id: 'st-project',
    title: 'Capstone: The station simulator',
    instructions: `<p>Write <code>Future&lt;List&lt;String&gt;&gt; simulate(List&lt;Train&gt; trains, int platforms)</code>. It runs the day and returns the log.</p>
      <ol><li>When a train comes and a platform is free: <code>0:00 Comet arrives on 1</code>, always on the free one with the smallest number.</li><li>Otherwise <code>0:02 Swan waits</code>. As soon as it is its turn: <code>0:05 Swan arrives on 1</code>. Its stay begins only then.</li><li>When its time is up: <code>0:05 Comet leaves 1</code>. This line stands before the arrival of the next one.</li><li>When all trains have left, the last line: <code>longest wait: Swan 3 min</code>. If several waited equally long, the one that came first. If nobody had to wait: <code>nobody had to wait</code>.</li><li>With <code>platforms</code> smaller than 1, throw an <code>ArgumentError</code>.</li></ol>`,
    starter: dt`
typedef Train = ({String name, int at, int stays});

Future<List<String>> simulate(List<Train> trains, int platforms) async => [];

Future<void> main() async {
  final day = await simulate([
    (name: 'Comet', at: 0, stays: 5),
    (name: 'Swan', at: 2, stays: 4),
    (name: 'Gull', at: 6, stays: 1),
  ], 1);
  day.forEach(print);
}`,
    hint: 'For every train that comes out of arrivals, start an async function visit(train) without await, and collect its Future in a list. At the end: await visits.wait. Note the time before and after await enter().',
    solution: dt`
import 'dart:async';
import 'dart:collection';

typedef Train = ({String name, int at, int stays});

class Platforms {
  final SplayTreeSet<int> _free;
  final _queue = Queue<Completer<int>>();
  Platforms(int count) : _free = SplayTreeSet.of([for (var i = 1; i <= count; i++) i]);

  bool get isFull => _free.isEmpty;

  Future<int> enter() {
    if (_free.isEmpty) {
      final turn = Completer<int>();
      _queue.add(turn);
      return turn.future;
    }
    final number = _free.first;
    _free.remove(number);
    return Future.value(number);
  }

  void leave(int number) =>
      _queue.isEmpty ? _free.add(number) : _queue.removeFirst().complete(number);
}

Stream<Train> arrivals(List<Train> trains) async* {
  final sorted = trains.indexed.toList()
    ..sort((a, b) {
      final c = a.$2.at.compareTo(b.$2.at);
      return c != 0 ? c : a.$1.compareTo(b.$1);
    });
  var now = 0;
  for (final (_, t) in sorted) {
    if (t.at > now) await Future.delayed(Duration(seconds: t.at - now));
    now = t.at;
    yield t;
  }
}

Future<List<String>> simulate(List<Train> trains, int platforms) async {
  if (platforms < 1) throw ArgumentError('a station needs a platform');
  final station = Platforms(platforms);
  final clock = Stopwatch()..start();
  final log = <String>[];
  int now() => clock.elapsed.inSeconds;
  void say(String text) {
    final t = now();
    log.add('\${t ~/ 60}:\${'\${t % 60}'.padLeft(2, '0')} $text');
  }

  Future<(String, int)> visit(Train train) async {
    final came = now();
    if (station.isFull) say('\${train.name} waits');
    final platform = await station.enter();
    final waited = now() - came;
    say('\${train.name} arrives on $platform');
    await Future.delayed(Duration(seconds: train.stays));
    say('\${train.name} leaves $platform');
    station.leave(platform);
    return (train.name, waited);
  }

  final visits = <Future<(String, int)>>[];
  await for (final train in arrivals(trains)) {
    visits.add(visit(train));
  }

  var longest = ('', 0);
  for (final wait in await visits.wait) {
    if (wait.$2 > longest.$2) longest = wait;
  }
  final (name, minutes) = longest;
  return log..add(minutes == 0 ? 'nobody had to wait' : 'longest wait: $name $minutes min');
}

Future<void> main() async {
  final day = await simulate([
    (name: 'Comet', at: 0, stays: 5),
    (name: 'Swan', at: 2, stays: 4),
    (name: 'Gull', at: 6, stays: 1),
  ], 1);
  day.forEach(print);
}`,
    tests: dt`
Train tr(String n, int at, int stays) => (name: n, at: at, stays: stays);
test('one platform', () async { expect(await simulate([tr('Comet', 0, 5), tr('Swan', 2, 4), tr('Gull', 6, 1)], 1), ['0:00 Comet arrives on 1', '0:02 Swan waits', '0:05 Comet leaves 1', '0:05 Swan arrives on 1', '0:06 Gull waits', '0:09 Swan leaves 1', '0:09 Gull arrives on 1', '0:10 Gull leaves 1', 'longest wait: Swan 3 min']); });
test('enough room', () async { expect(await simulate([tr('B', 70, 2), tr('A', 1, 5)], 2), ['0:01 A arrives on 1', '0:06 A leaves 1', '1:10 B arrives on 1', '1:12 B leaves 1', 'nobody had to wait']); });
test('two platforms, first come, first served', () async { expect(await simulate([tr('A', 0, 10), tr('B', 1, 3), tr('C', 2, 5), tr('D', 3, 1)], 2), ['0:00 A arrives on 1', '0:01 B arrives on 2', '0:02 C waits', '0:03 D waits', '0:04 B leaves 2', '0:04 C arrives on 2', '0:09 C leaves 2', '0:09 D arrives on 2', '0:10 A leaves 1', '0:10 D leaves 2', 'longest wait: D 6 min']); });
test('an empty day, and no station', () async { expect(await simulate([], 1), ['nobody had to wait']); await expectThrowsAsync<ArgumentError>(() => simulate([tr('A', 0, 1)], 0)); });`
  }
});
