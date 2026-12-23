window.LESSONS.push({
  id: 'futures',
  title: 'Futures',
  summary: 'An object that stands for a result which is not there yet.',
  sections: [
    {
      heading: 'A receipt',
      html: `
        <p>A function that takes time returns a <code>Future&lt;int&gt;</code> instead of an <code>int</code>. Think of the slip with a number that you get at a counter: it is not the parcel, but the parcel will come to this number.</p>`,
      examples: [
        { code: dt`
Future<int> seatsLeft() => Future.delayed(Duration(seconds: 1), () => 12);

void main() {
  final answer = seatsLeft();
  print(answer);
  answer.then((n) => print('$n seats'));
  print('asked');
}` },
        { caption: 'The slip is not the parcel:', expectError: true, code: dt`
Future<int> seatsLeft() async => 12;

void main() {
  final int n = seatsLeft();
  print(n);
}` }
      ]
    },
    {
      heading: 'Three states',
      html: `
        <p>A Future is <b>uncompleted</b> at first. Then it completes exactly once: either <b>with a value</b> or <b>with an error</b>. After that it never changes again. You can ask it as often as you like and always get the same answer.</p>`,
      examples: [
        { code: dt`
Future<String> ask(bool ok) => Future.delayed(
  Duration(seconds: 1),
  () => ok ? 'platform 4' : throw StateError('no answer'),
);

void main() {
  ask(true).then(print);
  ask(false).then(print, onError: (e) => print('sorry: $e'));
}` }
      ]
    },
    {
      heading: 'Chains with then',
      html: `
        <p><code>then</code> returns a new Future: the result of your function. If that function returns a Future itself, <code>then</code> waits for it. So steps can be chained. <code>catchError</code> catches an error from any step above, and <code>whenComplete</code> always runs, like <code>finally</code>.</p>
        <p>In the next lesson you will write the same with <code>await</code>, and it will look like normal code. But <code>then</code> is what happens underneath.</p>`,
      examples: [
        { code: dt`
Future<int> findTrain(String city) => Future.delayed(Duration(seconds: 1), () => 77);
Future<String> platform(int train) => Future.delayed(Duration(seconds: 1), () => 'P4');

void main() {
  findTrain('Oslo')
      .then((train) => platform(train))
      .then((p) => print('go to $p'))
      .catchError((e) => print('sorry: $e'))
      .whenComplete(() => print('counter closed'));
}` }
      ]
    },
    {
      heading: 'Creating Futures',
      html: `
        <ul><li><code>async</code> functions, by far the most often (next lesson)</li><li><code>Future.delayed(duration, f)</code>: later</li><li><code>Future.value(x)</code> and <code>Future.error(e)</code>: already finished, good for tests</li><li><code>Completer</code>: finish it by hand (lesson 10.7)</li></ul>
        <p>Even a finished Future calls you only when the running code is done. So the order is always the same, and nothing depends on luck.</p>`,
      examples: [
        { code: dt`
void main() {
  Future.value(3).then((n) => print('then $n'));
  print('main');
}` }
      ],
      tip: 'The type <code>Future&lt;void&gt;</code> says: there is no result, but you can wait until it is finished. Do not write <code>void</code> for such a function, or nobody can wait for it.'
    }
  ],
  exercises: [
    {
      id: 'fu-double',
      title: 'Go on working with it',
      instructions: `<p>Complete <code>twice(Future&lt;int&gt; f)</code> with <code>then</code>. It returns a Future with the doubled value. Do not use <code>await</code>.</p>`,
      starter: dt`
Future<int> twice(Future<int> f) {
  return f;
}

void main() {
  twice(Future.value(21)).then(print);
}`,
      hint: 'return f.then((n) => n * 2);',
      solution: dt`
Future<int> twice(Future<int> f) {
  return f.then((n) => n * 2);
}

void main() {
  twice(Future.value(21)).then(print);
}`,
      tests: dt`
test('doubled', () async { expect(await twice(Future.value(21)), 42); expect(await twice(Future.delayed(Duration(seconds: 1), () => 5)), 10); });
test('with then', () { uses(r'\.then\(', 'Use then.'); avoids(r'\bawait\b', 'Do it without await this time.'); });`
    },
    {
      id: 'fu-chain',
      title: 'From name to e-mail',
      instructions: `<p><code>findId</code> and <code>findMail</code> both take a second. Complete <code>mailOf(String name)</code>: first find the id, then the address, and return it. If anything fails, the result should be <code>'unknown'</code>. Use <code>then</code> and <code>catchError</code>.</p>`,
      starter: dt`
Future<int> findId(String name) => Future.delayed(
  Duration(seconds: 1),
  () => name == 'Ada' ? 7 : throw StateError('no $name'),
);
Future<String> findMail(int id) => Future.delayed(Duration(seconds: 1), () => 'user$id@example.com');

Future<String> mailOf(String name) {
  return Future.value('');
}

void main() {
  mailOf('Ada').then(print);
}`,
      hint: 'return findId(name).then(findMail).catchError((e) => \'unknown\');',
      solution: dt`
Future<int> findId(String name) => Future.delayed(
  Duration(seconds: 1),
  () => name == 'Ada' ? 7 : throw StateError('no $name'),
);
Future<String> findMail(int id) => Future.delayed(Duration(seconds: 1), () => 'user$id@example.com');

Future<String> mailOf(String name) {
  return findId(name).then(findMail).catchError((e) => 'unknown');
}

void main() {
  mailOf('Ada').then(print);
}`,
      tests: dt`
test('found', () async { expect(await mailOf('Ada'), 'user7@example.com'); });
test('not found', () async { expect(await mailOf('Zoe'), 'unknown'); });`
    }
  ],
  quiz: [
    { q: 'What is a <code>Future&lt;int&gt;</code>?', options: ['An int that changes later', 'An object that will provide an int or an error later', 'A function that returns an int', 'A list of ints'], answer: 1, explain: 'A receipt, not the parcel.' },
    { q: 'How often does a Future complete?', options: ['As often as you ask', 'Exactly once, with a value or with an error', 'Once with a value, and then with an error', 'Every second'], answer: 1, explain: 'For several values over time there are streams.' },
    { q: 'What does <code>then</code> return?', options: ['Nothing', 'The value', 'A new Future with the result of the function', 'The same Future'], answer: 2, explain: 'That is why you can chain.' },
    { q: '<code>Future.value(1).then(print); print(2);</code> What comes first?', options: ['1', '2', 'It depends', 'Only 2 is printed'], answer: 1, explain: 'Even a finished Future waits until the running code is done.' }
  ]
});
