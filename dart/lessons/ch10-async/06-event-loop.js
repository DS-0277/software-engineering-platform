window.LESSONS.push({
  id: 'event-loop',
  title: 'The Event Loop',
  summary: 'Two queues and one track: who runs when, and why.',
  sections: [
    {
      heading: 'One thing after the other',
      html: `
        <p>A Dart program has one track and a dispatcher, the <b>event loop</b>. It takes a piece of work, lets it run <b>to the end</b>, and then takes the next one. Nobody is interrupted in the middle. So your code never has to fear that somebody else changes a variable between two lines, unless there is an <code>await</code> between them.</p>`
    },
    {
      heading: 'Two queues',
      html: `
        <p>The waiting work stands in two queues: - The <b>event queue</b>: timers, clicks, files, answers from the network. - The <b>microtask queue</b>: small follow-up work, above all the code after an <code>await</code> or in a <code>then</code>.</p>
        <p>Microtasks have priority. Before the next event may run, the microtask queue must be <b>completely empty</b>.</p>`,
      examples: [
        { code: dt`
import 'dart:async';

void main() {
  print('1 main starts');
  Timer.run(() => print('5 event'));
  scheduleMicrotask(() => print('3 microtask'));
  Future.value().then((_) => print('4 also a microtask'));
  print('2 main ends');
}` }
      ]
    },
    {
      heading: 'Where await fits in',
      html: `
        <p>At <code>await</code>, the function leaves. The rest of it goes into the microtask queue as soon as the Future is complete.</p>`,
      examples: [
        { code: dt`
import 'dart:async';

Future<void> work(String name) async {
  print('$name a');
  await null;
  print('$name b');
}

void main() {
  Timer.run(() => print('timer'));
  work('x');
  work('y');
  print('main');
}` }
      ]
    },
    {
      heading: 'A blocked track',
      html: `
        <p>Because nobody is interrupted, one long calculation blocks everything: timers come too late, buttons do not react. A timer means "not before", never "exactly at".</p>
        <p>You can divide long work and let others through in between with <code>await Future.delayed(Duration.zero)</code>. If it is really heavy, it belongs in an isolate.</p>`,
      examples: [
        { code: dt`
import 'dart:async';

void main() {
  Timer(Duration(milliseconds: 1), () => print('I am late'));
  var n = 0;
  for (var i = 0; i < 3000000; i++) n += i % 7;
  print('finished: $n');
}` }
      ]
    },
    {
      heading: 'Microtasks can block too',
      html: `
        <p>A microtask that keeps adding new microtasks never lets an event through. The program is busy and yet frozen. So <code>scheduleMicrotask</code> is rarely the right tool in your own code.</p>`,
      tip: 'You do not have to calculate the exact order of two independent things, and you should not rely on it. If the order matters, write <code>await</code>.'
    }
  ],
  exercises: [
    {
      id: 'el-order',
      title: 'Predict, then sort',
      instructions: `<p>Bring the program into the order <code>A B C D</code>, without changing the texts. Each letter must be printed by the same kind of call as now: <code>D</code> by the timer, <code>C</code> by <code>then</code>, <code>A</code> and <code>B</code> directly.</p>`,
      starter: dt`
import 'dart:async';

void main() {
  Timer.run(() => print('A'));
  Future.value().then((_) => print('B'));
  print('C');
  print('D');
}`,
      hint: 'Direct prints run first, then microtasks (then), and last the timer.',
      solution: dt`
import 'dart:async';

void main() {
  Timer.run(() => print('D'));
  Future.value().then((_) => print('C'));
  print('A');
  print('B');
}`,
      tests: dt`
test('A B C D', () async { expect((await printedAsync(() async { main(); await pause(100); })).trim().split('\n'), ['A', 'B', 'C', 'D']); });
test('still three kinds', () { uses(r'Timer\.run', 'Keep the timer.'); uses(r'\.then\(', 'Keep the then.'); });`
    },
    {
      id: 'el-breathe',
      title: 'Let others through',
      instructions: `<p><code>sum</code> adds up a long list in one go and blocks the track. Change it so that it pauses after every 100 numbers with <code>await Future.delayed(Duration.zero)</code>.</p>`,
      starter: dt`
Future<int> sum(List<int> numbers) async {
  var total = 0;
  for (final n in numbers) {
    total += n;
  }
  return total;
}

void main() async {
  print(await sum(List.filled(1000, 1)));
}`,
      hint: 'Use an index: for (final (i, n) in numbers.indexed) { total += n; if (i % 100 == 99) await Future.delayed(Duration.zero); }',
      solution: dt`
Future<int> sum(List<int> numbers) async {
  var total = 0;
  for (final (i, n) in numbers.indexed) {
    total += n;
    if (i % 100 == 99) await Future.delayed(Duration.zero);
  }
  return total;
}

void main() async {
  print(await sum(List.filled(1000, 1)));
}`,
      tests: dt`
test('right', () async { expect(await sum(List.filled(1000, 2)), 2000); expect(await sum([1, 2]), 3); });
test('others get through', () async { var ticks = 0, done = false; void tick() { if (!done) { ticks++; Future.delayed(Duration.zero, tick); } } final f = sum(List.filled(1000, 1)); tick(); await f; done = true; expectTrue(ticks >= 5, 'Events should run in between, but only $ticks came through.'); });`
    }
  ],
  quiz: [
    { q: 'What runs first when <code>main</code> is finished?', options: ['The next timer', 'All microtasks', 'The oldest entry, whatever it is', 'It is random'], answer: 1, explain: 'Then one event, then microtasks again.' },
    { q: 'Can two functions of the same isolate change a variable at the same time?', options: ['Yes, always', 'No, one piece of work always runs to the end or to its next <code>await</code>', 'Only in loops', 'Only with timers'], answer: 1, explain: 'That is why Dart needs no locks here.' },
    { q: 'What does <code>Timer(Duration(seconds: 1), f)</code> promise?', options: ['<code>f</code> runs after exactly one second', '<code>f</code> does not run before one second has passed', '<code>f</code> runs within one second', '<code>f</code> interrupts everything else'], answer: 1, explain: 'If the track is occupied, it has to wait.' },
    { q: 'Where does the code after an <code>await</code> go when the Future is complete?', options: ['Into the event queue', 'Into the microtask queue', 'It runs at once', 'Into a new isolate'], answer: 1, explain: 'So it comes before the next timer.' }
  ]
});
