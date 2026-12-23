window.LESSONS.push({
  id: 'async-await',
  title: 'async and await',
  summary: 'Asynchronous code that reads from top to bottom.',
  sections: [
    {
      heading: 'Wait here',
      html: `
        <p><code>await</code> waits for a Future and takes the value out. It is only allowed in functions marked with <code>async</code>. The code then reads as if everything happened one after the other.</p>`,
      examples: [
        { code: dt`
Future<int> findTrain(String city) => Future.delayed(Duration(seconds: 1), () => 77);
Future<String> platform(int train) => Future.delayed(Duration(seconds: 1), () => 'P4');

Future<void> guide(String city) async {
  final train = await findTrain(city);
  final p = await platform(train);
  print('train $train leaves from $p');
}

void main() async {
  await guide('Oslo');
  print('done');
}` }
      ]
    },
    {
      heading: 'An async function returns a Future',
      html: `
        <p>Always. You write <code>return 12</code>, and the caller gets a <code>Future&lt;int&gt;</code>. So whoever calls it has to wait as well, up to <code>main</code>.</p>`,
      examples: [
        { code: dt`
Future<int> seats() async {
  return 12;
}

void main() async {
  print(await seats() + 1);
}` },
        { expectError: true, code: dt`
Future<int> seats() async => 12;

void main() {
  final n = await seats();
  print(n);
}` }
      ]
    },
    {
      heading: 'What really happens at await',
      html: `
        <p>The function <b>pauses</b> and leaves the track. The caller goes on. When the Future is complete, the function comes back and continues exactly where it was. Up to the first <code>await</code>, an <code>async</code> function runs like any other.</p>`,
      examples: [
        { code: dt`
Future<void> make() async {
  print('2 water on');
  await Future.delayed(Duration(seconds: 1));
  print('4 tea ready');
}

void main() async {
  print('1 start');
  final tea = make();
  print('3 read the paper');
  await tea;
  print('5 drink');
}` }
      ]
    },
    {
      heading: 'Do not forget the await',
      html: `
        <p>Without <code>await</code>, the function goes on immediately, and you do not get the value but the Future. The compiler often notices, but not always. Turn on the lints <code>unawaited_futures</code> and <code>discarded_futures</code>. If you leave it out on purpose, say so with <code>unawaited(…)</code>.</p>`,
      examples: [
        { code: dt`
import 'dart:async';

Future<void> save(String s) => Future.delayed(Duration(seconds: 1), () => print('saved $s'));

void main() async {
  unawaited(save('log'));
  await save('ticket');
  print('goodbye');
}` }
      ]
    },
    {
      heading: 'Loops',
      html: `
        <p>In a <code>for</code> loop, <code>await</code> waits in each round, one after the other. In <code>forEach</code> it does <b>not</b>: nobody waits for the function you pass.</p>`,
      examples: [
        { code: dt`
Future<void> visit(String city) async {
  await Future.delayed(Duration(seconds: 1));
  print(city);
}

void main() async {
  for (final city in ['Oslo', 'Voss']) {
    await visit(city);
  }
  print('all visited');
  ['Rome', 'Bari'].forEach((c) async => await visit(c));
  print('too early');
}` }
      ],
      tip: 'Only write <code>async</code> if there is an <code>await</code> inside, or if you want to return a value as a Future. <code>Future&lt;int&gt; f() =&gt; other();</code> needs neither.'
    }
  ],
  exercises: [
    {
      id: 'aa-rewrite',
      title: 'From then to await',
      instructions: `<p>Rewrite <code>report</code> with <code>async</code> and <code>await</code>. The result must stay the same, and <code>then</code> must disappear.</p>`,
      starter: dt`
Future<int> temperature(String city) => Future.delayed(Duration(seconds: 1), () => city.length);

Future<String> report(String a, String b) {
  return temperature(a).then((x) {
    return temperature(b).then((y) {
      return '$a $x, $b $y';
    });
  });
}

void main() {
  report('Oslo', 'Bergen').then(print);
}`,
      hint: 'final x = await temperature(a); final y = await temperature(b); return \'$a $x, $b $y\';',
      solution: dt`
Future<int> temperature(String city) => Future.delayed(Duration(seconds: 1), () => city.length);

Future<String> report(String a, String b) async {
  final x = await temperature(a);
  final y = await temperature(b);
  return '$a $x, $b $y';
}

void main() async {
  print(await report('Oslo', 'Bergen'));
}`,
      tests: dt`
test('same result', () async { expect(await report('Oslo', 'Bergen'), 'Oslo 4, Bergen 6'); });
test('without then', () { avoids(r'\.then\(', 'Use await.'); uses(r'\bawait\b', 'Use await.'); });`
    },
    {
      id: 'aa-poll',
      title: 'Ask again and again',
      instructions: `<p>Write <code>waitUntil(Future&lt;bool&gt; Function() check, {int tries = 5})</code>. It calls <code>check</code> and waits for the answer. If it is <code>true</code>, it returns <code>true</code>. If not, it waits one second and asks again, <code>tries</code> times at most. After that it returns <code>false</code>.</p>`,
      starter: dt`
void main() async {
}`,
      hint: 'for (var i = 0; i < tries; i++) { if (await check()) return true; await Future.delayed(Duration(seconds: 1)); } return false;',
      solution: dt`
Future<bool> waitUntil(Future<bool> Function() check, {int tries = 5}) async {
  for (var i = 0; i < tries; i++) {
    if (await check()) return true;
    await Future.delayed(Duration(seconds: 1));
  }
  return false;
}

void main() async {
  var n = 0;
  print(await waitUntil(() async => ++n == 3));
}`,
      tests: dt`
test('works at the third try', () async { var n = 0; expect(await waitUntil(() async => ++n == 3), true); expect(n, 3); });
test('gives up', () async { var n = 0; expect(await waitUntil(() async { n++; return false; }, tries: 2), false); expect(n, 2); });
test('a second in between', () async { var n = 0; final ms = await elapsed(() => waitUntil(() async => ++n == 3)); expectTrue(ms >= 1900 && ms < 3000, 'Wait one second between two tries.'); });`
    }
  ],
  quiz: [
    { q: 'What does an <code>async</code> function with <code>return 5;</code> return?', options: ['5', 'A <code>Future&lt;int&gt;</code>', '<code>void</code>', 'An error'], answer: 1, explain: 'The caller needs <code>await</code>.' },
    { q: 'What happens at <code>await</code> with the rest of the program?', options: ['Everything stands still', 'Only this function pauses, other code can run', 'The rest is cancelled', 'A new thread starts'], answer: 1, explain: 'The function leaves the track.' },
    { q: '<code>list.forEach((x) async { await work(x); }); print(\'done\');</code> When is <code>done</code> printed?', options: ['After all the work', 'Before the work is finished', 'Never', 'After the first element'], answer: 1, explain: '<code>forEach</code> waits for nobody. Take a <code>for</code> loop.' },
    { q: 'What does <code>unawaited(f())</code> say?', options: ['<code>f</code> is not called', 'I start this and deliberately do not wait', 'Errors are ignored', 'It waits later'], answer: 1, explain: 'To the reader and to the linter.' }
  ]
});
