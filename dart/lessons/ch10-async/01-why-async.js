window.LESSONS.push({
  id: 'why-async',
  title: 'Why Asynchronous?',
  summary: 'A program that waits without standing still.',
  sections: [
    {
      heading: 'Waiting is most of the work',
      html: `
        <p>Reading a file, asking a server, waiting for a click: compared with a calculation, all of this takes for ever. In the time a server needs to answer, your program could do millions of steps.</p>
        <p>The simple way would be to stop and wait. But a Dart program does its work on <b>one track</b>. If it stands still, everything stands still: no button reacts, no other customer is served.</p>`
    },
    {
      heading: 'Start it, and go on',
      html: `
        <p>So Dart starts the slow thing, writes down <b>what to do when it is finished</b>, and goes on with the next line. This is called asynchronous.</p>
        <p>Look at the order. The last line of <code>main</code> runs before the tea is ready. (In this course, the clock is wound forward for you, so you do not really wait three seconds.)</p>`,
      examples: [
        { code: dt`
void main() {
  print('order tea');
  Future.delayed(Duration(seconds: 3), () => print('tea is ready'));
  print('read the paper');
}` }
      ]
    },
    {
      heading: 'Side by side',
      html: `
        <p>Two slow things can be under way at the same time. Together they take only as long as the slower one. <code>Stopwatch</code> shows it.</p>
        <p>You will learn <code>await</code> in lesson 10.3. For now only look at the numbers.</p>`,
      examples: [
        { code: dt`
Future<String> fetch(String what, int seconds) =>
    Future.delayed(Duration(seconds: seconds), () => what);

void main() async {
  final watch = Stopwatch()..start();
  await fetch('trains', 2);
  await fetch('weather', 3);
  print('one after the other: \${watch.elapsed.inSeconds} s');

  watch.reset();
  final trains = fetch('trains', 2), weather = fetch('weather', 3);
  print('\${await trains} and \${await weather}: \${watch.elapsed.inSeconds} s');
}` }
      ]
    },
    {
      heading: 'What it cannot do',
      html: `
        <p>Asynchronous does not mean that Dart calculates two things at the same time. There is still only one track. It only uses the <b>waiting time</b> better. For heavy calculations you need a second worker, an isolate (Chapter 12).</p>
        <p>Even a wait of zero has to stand in line until the running code is finished.</p>`,
      examples: [
        { code: dt`
void main() {
  Future.delayed(Duration.zero, () => print('me first!'));
  var sum = 0;
  for (var i = 0; i < 1000000; i++) sum += i;
  print('sum $sum');
}` }
      ],
      tip: 'Three questions help you to read asynchronous code: What starts now? What runs later? And who waits for whom?'
    }
  ],
  exercises: [
    {
      id: 'wa-order',
      title: 'In which order?',
      instructions: `<p>Change the program so that it prints <code>boarding</code>, <code>doors closed</code>, <code>departure</code> in this order. Only change the waiting times: <code>departure</code> should come after 2 seconds and <code>doors closed</code> after 1.</p>`,
      starter: dt`
void main() {
  Future.delayed(Duration(seconds: 1), () => print('departure'));
  Future.delayed(Duration(seconds: 2), () => print('doors closed'));
  print('boarding');
}`,
      hint: 'Swap the 1 and the 2.',
      solution: dt`
void main() {
  Future.delayed(Duration(seconds: 2), () => print('departure'));
  Future.delayed(Duration(seconds: 1), () => print('doors closed'));
  print('boarding');
}`,
      tests: dt`
test('the right order', () async { expect((await printedAsync(() async { main(); await pause(3000); })).trim().split('\n'), ['boarding', 'doors closed', 'departure']); });`
    },
    {
      id: 'wa-countdown',
      title: 'A countdown',
      instructions: `<p>Write a function <code>countdown(int from)</code>. It prints one number per second: <code>from</code> at once, then one less every second, and at the end <code>go</code>. <code>countdown(2)</code> prints <code>2</code>, <code>1</code>, <code>go</code> at 0, 1 and 2 seconds. Use <code>Future.delayed</code> in a loop.</p>`,
      starter: dt`
void countdown(int from) {
}

void main() {
  countdown(3);
}`,
      hint: 'for (var i = 0; i <= from; i++) Future.delayed(Duration(seconds: i), () => print(i == from ? \'go\' : from - i));',
      solution: dt`
void countdown(int from) {
  for (var i = 0; i <= from; i++) {
    Future.delayed(Duration(seconds: i), () => print(i == from ? 'go' : from - i));
  }
}

void main() {
  countdown(3);
}`,
      tests: dt`
test('numbers and go', () async { expect((await printedAsync(() async { countdown(2); await pause(2500); })).trim().split('\n'), ['2', '1', 'go']); });
test('one each second', () async { final text = await printedAsync(() async { countdown(5); await pause(1500); }); expect(text.trim().split('\n'), ['5', '4'], 'After one and a half seconds, two numbers should be out.'); await pause(6000); });`
    }
  ],
  quiz: [
    { q: 'How many things does a Dart program calculate at the same time (without isolates)?', options: ['One', 'Two', 'As many as the processor has cores', 'As many as there are Futures'], answer: 0, explain: 'One track. Only the waiting overlaps.' },
    { q: 'What happens at <code>Future.delayed(…, f); print(\'x\');</code>?', options: ['It waits, then <code>f</code>, then <code>x</code>', '<code>x</code> is printed first, <code>f</code> runs later', 'Both at the same time', '<code>f</code> never runs'], answer: 1, explain: 'The slow thing is only started.' },
    { q: 'Two requests take 2 and 3 seconds and are started together. When are both finished?', options: ['After 5 seconds', 'After about 3 seconds', 'After 2 seconds', 'After 6 seconds'], answer: 1, explain: 'The waiting times overlap.' },
    { q: 'What does asynchronous code not help with?', options: ['Slow servers', 'Slow files', 'A long calculation in your own program', 'Waiting for a click'], answer: 2, explain: 'A calculation occupies the only track.' }
  ]
});
