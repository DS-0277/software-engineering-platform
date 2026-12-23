window.LESSONS.push({
  id: 'ports',
  title: 'Ports and Messages',
  summary: 'A worker who stays, and a tube for the post.',
  sections: [
    {
      heading: 'When once is not enough',
      html: `
        <p><code>Isolate.run</code> starts a new worker for each job. If jobs keep coming, it is better to have one who stays. For that you need a connection. It has two ends: a <code>ReceivePort</code>, which is a stream, and a <code>SendPort</code>, which you give away.</p>
        <p>Imagine a tube for pneumatic post. The <code>ReceivePort</code> is the basket at your end. The <code>SendPort</code> is the opening that you give to the others, so that they can send you something.</p>`,
      examples: [
        { code: dt`
import 'dart:isolate';

void hello(SendPort home) {
  home.send('good morning');
}

void main() async {
  final post = ReceivePort();
  await Isolate.spawn(hello, post.sendPort);
  print(await post.first);
}` }
      ]
    },
    {
      heading: 'In both directions',
      html: `
        <p>If the worker is to receive jobs, it needs a basket of its own, and sends you <b>its</b> opening as the first message.</p>
        <p><code>StreamIterator</code> from <code>dart:async</code> lets you fetch values from a stream one at a time.</p>`,
      examples: [
        { code: dt`
import 'dart:async';
import 'dart:isolate';

void worker(SendPort home) {
  final jobs = ReceivePort();
  home.send(jobs.sendPort);
  jobs.listen((message) {
    if (message is int) home.send(message * message);
    if (message == null) jobs.close();
  });
}

void main() async {
  final post = ReceivePort();
  await Isolate.spawn(worker, post.sendPort);

  final messages = StreamIterator(post);
  await messages.moveNext();
  final toWorker = messages.current as SendPort;
  for (final n in [3, 4]) {
    toWorker.send(n);
    await messages.moveNext();
    print('$n -> \${messages.current}');
  }
  toWorker.send(null);
  post.close();
}` }
      ]
    },
    {
      heading: 'Which messages?',
      html: `
        <p>Numbers, texts, lists, maps, records, your own objects, <code>SendPort</code>s: all of this works, and it is <b>copied</b>. If you give the job a type of its own, such as a sealed class or a record <code>(int id, String text)</code>, a <code>switch</code> at the other end makes sure that nothing is forgotten.</p>`,
      examples: [
        { code: dt`
import 'dart:isolate';

sealed class Job {}
class Resize(final int width) extends Job;
class Stop extends Job {}

String handle(Job j) => switch (j) {
  Resize(:final width) => 'resized to $width',
  Stop() => 'bye',
};

void main() async {
  print(await Isolate.run(() => handle(Resize(200))));
}` }
      ]
    },
    {
      heading: 'Close everything',
      html: `
        <p>An open <code>ReceivePort</code> keeps its isolate alive. If your program does not end, a port has probably been forgotten. Close it on both sides.</p>`,
      tip: 'You do not have to build this by hand. Packages such as <code>isolate_manager</code> or <code>worker_manager</code> offer a pool of workers. But you should know what is happening inside.'
    }
  ],
  exercises: [
    {
      id: 'po-worker',
      title: 'A worker for texts',
      instructions: `<p>Complete <code>worker</code>. It first sends its own <code>SendPort</code> home. For each text it receives, it sends the text back in capitals. At <code>null</code> it closes its port.</p>`,
      starter: dt`
import 'dart:isolate';

void worker(SendPort home) {
}

void main() async {
  final post = ReceivePort();
  await Isolate.spawn(worker, post.sendPort);
}`,
      hint: 'final inbox = ReceivePort(); home.send(inbox.sendPort); inbox.listen((m) { if (m == null) inbox.close(); else home.send((m as String).toUpperCase()); });',
      solution: dt`
import 'dart:isolate';

void worker(SendPort home) {
  final inbox = ReceivePort();
  home.send(inbox.sendPort);
  inbox.listen((m) {
    if (m == null) {
      inbox.close();
    } else {
      home.send((m as String).toUpperCase());
    }
  });
}

void main() async {
  final post = ReceivePort();
  await Isolate.spawn(worker, post.sendPort);
  await for (final m in post) {
    if (m is SendPort) {
      m..send('oslo')..send(null);
    } else {
      print(m);
      post.close();
    }
  }
}`,
      tests: dt`
import 'dart:isolate';
test('answers', () async { final post = ReceivePort(); final seen = <Object?>[]; post.listen(seen.add); worker(post.sendPort); await pause(50); expectTrue(seen.isNotEmpty && seen.first is SendPort, 'The first message should be the SendPort of the worker.'); (seen.first as SendPort)..send('oslo')..send('voss'); await pause(50); expect(seen.skip(1).toList(), ['OSLO', 'VOSS']); (seen.first as SendPort).send(null); await pause(20); (seen.first as SendPort).send('late'); await pause(50); expect(seen.length, 3, 'After null the worker should not answer any more.'); post.close(); });`
    },
    {
      id: 'po-progress',
      title: 'Report how far you are',
      instructions: `<p>Complete <code>search(SendPort home)</code>. It counts from 1 to 100. After every 25 numbers it sends a record <code>(done: 25, total: 100)</code>, then 50, 75, 100, and at the end the text <code>finished</code>.</p>`,
      starter: dt`
import 'dart:isolate';

void search(SendPort home) {
}

void main() async {
  final post = ReceivePort();
  await Isolate.spawn(search, post.sendPort);
  await for (final m in post) {
    print(m);
    if (m == 'finished') post.close();
  }
}`,
      hint: 'for (var i = 1; i <= 100; i++) { if (i % 25 == 0) home.send((done: i, total: 100)); } home.send(\'finished\');',
      solution: dt`
import 'dart:isolate';

void search(SendPort home) {
  for (var i = 1; i <= 100; i++) {
    if (i % 25 == 0) home.send((done: i, total: 100));
  }
  home.send('finished');
}

void main() async {
  final post = ReceivePort();
  await Isolate.spawn(search, post.sendPort);
  await for (final m in post) {
    print(m);
    if (m == 'finished') post.close();
  }
}`,
      tests: dt`
import 'dart:isolate';
test('four reports and the end', () async { final post = ReceivePort(); final seen = <Object?>[]; post.listen(seen.add); search(post.sendPort); await pause(50); post.close(); expect(seen, [(done: 25, total: 100), (done: 50, total: 100), (done: 75, total: 100), (done: 100, total: 100), 'finished']); });`
    }
  ],
  quiz: [
    { q: 'What is a <code>ReceivePort</code>?', options: ['A function', 'A stream of the messages that arrive', 'An isolate', 'A file'], answer: 1, explain: 'You give away its <code>sendPort</code>.' },
    { q: 'How does the main isolate reach a worker that stays?', options: ['Through global variables', 'The worker sends its own <code>SendPort</code> home first', 'With <code>await worker</code>', 'Not at all'], answer: 1, explain: 'After that, both sides can send.' },
    { q: 'What happens to a list that you send?', options: ['Both work on the same list', 'The other side gets a copy', 'It is emptied here', 'Lists cannot be sent'], answer: 1, explain: 'Changes over there are not visible here.' },
    { q: 'The program does not end although everything is done. What is likely?', options: ['A loop', 'A <code>ReceivePort</code> is still open', 'Too little memory', '<code>main</code> is <code>async</code>'], answer: 1, explain: 'Close the ports on both sides.' }
  ]
});
