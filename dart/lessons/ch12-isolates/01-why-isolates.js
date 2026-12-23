window.LESSONS.push({
  id: 'why-isolates',
  title: 'Why Isolates?',
  summary: 'A second worker for heavy work, with a memory of its own.',
  sections: [
    {
      heading: 'When the track is not enough',
      html: `
        <p>Async code uses waiting time well. But a long <b>calculation</b> does not wait, it works: resizing a picture, reading a huge JSON file, searching a million entries. During that time nothing else gets onto the track. An app then freezes.</p>
        <p>Neither <code>async</code> nor <code>await</code> changes anything here. The work itself has to go somewhere else.</p>`,
      examples: [
        { code: dt`
import 'dart:async';

int heavy(int n) {
  var sum = 0;
  for (var i = 0; i < n; i++) sum += i % 7;
  return sum;
}

void main() {
  Timer.run(() => print('the clock ticks'));     // wants to run now
  print(heavy(3000000));                         // but has to wait for this
}` }
      ]
    },
    {
      heading: 'A second station',
      html: `
        <p>An <b>isolate</b> is a complete little world of its own: its own memory, its own event loop, its own track. Your program starts in one of them, the main isolate. If you start another one, both really run <b>at the same time</b>, on different cores of the processor.</p>`,
      examples: [
        { code: dt`
import 'dart:isolate';

int heavy(int n) {
  var sum = 0;
  for (var i = 0; i < n; i++) sum += i % 7;
  return sum;
}

void main() async {
  final result = Isolate.run(() => heavy(3000000));
  print('the track is free');
  print(await result);
}` }
      ],
      tip: 'This course runs in the browser, where there are no isolates. They are simulated here: they take turns instead of really running side by side. On your computer you get the real thing.'
    },
    {
      heading: 'Nothing is shared',
      html: `
        <p>In many languages several threads work on the same variables. That is fast and dangerous: two change the same value at the same moment, and the error appears once a month. Dart avoids this completely. Isolates <b>share no variables</b>. Whatever is sent over is copied.</p>
        <p>So there are no locks and no race for a variable. In return, you have to send messages.</p>`,
      examples: [
        { noRun: true, code: dt`
import 'dart:isolate';

var counter = 0;

void main() async {
  await Isolate.run(() {
    counter = 100;
    print('over there: $counter');   // 100
  });
  print('here: $counter');           // 0: this is another counter
}` }
      ]
    },
    {
      heading: 'What does it cost?',
      html: `
        <p>Starting an isolate takes about a millisecond and some memory, and large data must be copied over. For a small calculation, that is more expensive than the calculation itself. As a rule of thumb: from about 10 milliseconds of pure work in a program with a user interface, it is worth thinking about.</p>`
    },
    {
      heading: 'And on the web?',
      html: `
        <p>Dart compiled for the web has no isolates. There, programs use web workers or divide the work into small pieces.</p>`
    }
  ],
  exercises: [
    {
      id: 'wi-move',
      title: 'Free the track',
      instructions: `<p><code>main</code> should print <code>ready</code> before the sum. Move the call of <code>heavy</code> to another isolate with <code>Isolate.run</code>.</p>`,
      starter: dt`
import 'dart:isolate';

int heavy(int n) {
  var sum = 0;
  for (var i = 1; i <= n; i++) sum += i;
  return sum;
}

void main() async {
  final sum = heavy(1000);
  print('ready');
  print(sum);
}`,
      hint: 'final sum = Isolate.run(() => heavy(1000)); and at the end print(await sum);',
      solution: dt`
import 'dart:isolate';

int heavy(int n) {
  var sum = 0;
  for (var i = 1; i <= n; i++) sum += i;
  return sum;
}

void main() async {
  final sum = Isolate.run(() => heavy(1000));
  print('ready');
  print(await sum);
}`,
      tests: dt`
test('output', () async { expect((await printedAsync(() async { main(); await pause(200); })).trim().split('\n'), ['ready', '500500']); });
test('in an isolate', () { uses(r'Isolate\.run\(', 'Use Isolate.run.'); });`
    },
    {
      id: 'wi-sort',
      title: 'Isolate or async?',
      instructions: `<p>Complete <code>advice(int workMs, int waitMs)</code>. If there is 16 ms of real calculation or more, return <code>isolate</code>. Otherwise, if there is any waiting, return <code>async</code>. Otherwise <code>just do it</code>.</p>`,
      starter: dt`
String advice(int workMs, int waitMs) => '';

void main() {
  print(advice(300, 0));
}`,
      hint: 'switch ((workMs, waitMs)) { (>= 16, _) => …, (_, > 0) => …, _ => … }',
      solution: dt`
String advice(int workMs, int waitMs) => switch ((workMs, waitMs)) {
  (>= 16, _) => 'isolate',
  (_, > 0) => 'async',
  _ => 'just do it',
};

void main() {
  print(advice(300, 0));
}`,
      tests: dt`
test('all three', () { expect([advice(300, 0), advice(16, 900), advice(2, 900), advice(1, 0)], ['isolate', 'isolate', 'async', 'just do it']); });`
    }
  ],
  quiz: [
    { q: 'What helps against a calculation that takes two seconds and freezes the app?', options: ['<code>async</code> and <code>await</code>', 'An isolate', 'A <code>Completer</code>', '<code>scheduleMicrotask</code>'], answer: 1, explain: 'The first two only help with waiting.' },
    { q: 'What do two isolates share?', options: ['All global variables', 'No variables at all', 'Only constants that you mark', 'Everything in the heap'], answer: 1, explain: 'They talk to each other through messages.' },
    { q: 'Why does Dart need no locks?', options: ['Because it is slow', 'Because no two isolates can change the same variable', 'Because there is only one core', 'It does need them'], answer: 1, explain: 'No sharing, no race.' },
    { q: 'When is an isolate not worth it?', options: ['For large pictures', 'For very short calculations: starting and copying costs more', 'For searching through a million entries', 'For encryption'], answer: 1, explain: 'Measure first.' }
  ]
});
