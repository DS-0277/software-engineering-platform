window.LESSONS.push({
  id: 'interview',
  title: 'Dart Interview Questions',
  summary: 'What is asked at each level, how a good answer sounds, and three tasks as they are given in interviews.',
  sections: [
    {
      heading: 'What they want to know',
      html: `
        <p>Nobody asks you for the list of all keywords. The interviewer wants to find out three things: do you <b>use</b> the language or only write Java or JavaScript with other signs? Do you know <b>why</b> a feature exists? And do you know where it <b>hurts</b>?</p>
        <p>General topics such as sorting, trees or designing large systems are asked as well, but not here. Neither is Flutter. This chapter is about the language only.</p>`
    },
    {
      heading: 'A good answer has four parts',
      html: `
        <table class="tbl"><tr><th>Part</th><th>Example: "What is a mixin?"</th></tr><tr><td>1. The point</td><td>A piece of a class that other classes can take over with <code>with</code>, without a common parent.</td></tr><tr><td>2. What for</td><td>Abilities that cut across the family tree: logging, comparing, storing.</td></tr><tr><td>3. The limit</td><td>No constructor with parameters. With several of them the order counts: the last one wins, and <code>super</code> goes one step to the left.</td></tr><tr><td>4. From experience</td><td>"We had five mixins on one class, and nobody could say any more where a field came from."</td></tr></table>
Part 3 is what separates a learned answer from an experienced one.`
    },
    {
      heading: 'Typical questions',
      html: `
        <p><b>At the beginning:</b> <code>final</code> or <code>const</code>? What does <code>?</code> do behind a type? What is the difference between <code>??</code> and <code>?.</code>? Why can every class be used as an interface? Positional or named parameters?</p>
        <p><b>With some experience:</b> What happens at an <code>await</code>? Microtask or event queue? A record or a class? When is a switch exhaustive? What is a broadcast stream? Why does <code>list == otherList</code> give <code>false</code>?</p>
        <p><b>For seniors:</b> Why is <code>List&lt;Cat&gt;</code> a <code>List&lt;Animal&gt;</code>, and what does that cost? When do isolates bring something? What do the modifiers <code>base</code>, <code>interface</code>, <code>final</code> and <code>sealed</code> mean for the users of a package? How is Dart different on the web?</p>
        <p>You will find short answers to all of them in the map below.</p>`,
      tip: 'If you do not know something, say what you do know and how you would find out. "I would write a small test and look" is a good answer. A guess that sounds certain is not.'
    },
    {
      heading: 'When you have to write code',
      html: `
        <p>First repeat the task in your own words and ask about the borders: empty input, <code>null</code>, duplicates, several calls at the same time. Then write the simplest thing that works, and say what you would improve. Finally go through an example by hand.</p>
        <p>The interviewer looks for idiomatic Dart. Here is the same function twice:</p>`,
      examples: [
        { code: dt`
// Another language, translated
String longest1(List<String> words) {
  String result = '';
  for (int i = 0; i < words.length; i++) {
    if (words[i].length > result.length) {
      result = words[i];
    }
  }
  return result;
}

// Dart
String longest2(Iterable<String> words) =>
    words.fold('', (best, w) => w.length > best.length ? w : best);

void main() {
  final words = ['tea', 'latte', 'mocha'];
  print(longest1(words) == longest2(words));
  print(longest2([]).isEmpty);
}` }
      ]
    },
    {
      heading: 'Your questions to them',
      html: `
        <p>At the end they ask whether you have questions. Good ones show how you work: Which Dart version are you on? Which lints are turned on? How do you test code with time and network in it? Do you generate code, and who looks after that? How do you handle errors between the layers?</p>`
    }
  ],
  exercises: [
    {
      id: 'iv-runs',
      title: 'Task: equal neighbours',
      instructions: `<p>A classic. Write an extension on <code>Iterable&lt;T&gt;</code> with the method <code>List&lt;List&lt;T&gt;&gt; runs(bool Function(T a, T b) same)</code>. It puts neighbours into one group as long as <code>same</code> is true for them: <code>[1, 1, 2, 1]</code> becomes <code>[[1, 1], [2], [1]]</code> for equality. The input may be read only <b>once</b>.</p>`,
      starter: dt`
void main() {
}`,
      hint: 'final result = <List<T>>[]; for (final item in this) { if (result.isNotEmpty && same(result.last.last, item)) … else result.add([item]); }',
      solution: dt`
extension Runs<T> on Iterable<T> {
  List<List<T>> runs(bool Function(T a, T b) same) {
    final result = <List<T>>[];
    for (final item in this) {
      if (result.isNotEmpty && same(result.last.last, item)) {
        result.last.add(item);
      } else {
        result.add([item]);
      }
    }
    return result;
  }
}

void main() {
  print([1, 1, 2, 1].runs((a, b) => a == b));
  print([1, 2, 3, 7, 8].runs((a, b) => b == a + 1));
}`,
      tests: dt`
test('equal and rising', () { expect([1, 1, 2, 1].runs((a, b) => a == b), [[1, 1], [2], [1]]); expect([1, 2, 3, 7, 8].runs((a, b) => b == a + 1), [[1, 2, 3], [7, 8]]); });
test('borders', () { expect(<int>[].runs((a, b) => true), []); expect([5].runs((a, b) => false), [[5]]); });
test('reads only once', () { var reads = 0; Iterable<int> source() sync* { reads++; yield 1; yield 1; yield 2; } expect(source().runs((a, b) => a == b), [[1, 1], [2]]); expect(reads, 1); });`
    },
    {
      id: 'iv-once',
      title: 'Task: only one request',
      instructions: `<p>Five parts of a program want the same value at the same time. That should cause only <b>one</b> request. Write a class <code>Loader&lt;K, V&gt;(Future&lt;V&gt; Function(K) load)</code> with <code>Future&lt;V&gt; get(K key)</code>. Whoever comes while a request is under way gets the same Future. Finished values are kept. A failed request must be <b>forgotten</b>, so that the next call tries again.</p>`,
      starter: dt`
class Loader<K, V>(final Future<V> Function(K) load) {
  Future<V> get(K key) => load(key);
}

void main() {
}`,
      hint: 'Store the Future, not the value: a Map<K, Future<V>>. With putIfAbsent, start a function that loads in try, and on an error removes the key and throws again with rethrow.',
      solution: dt`
class Loader<K, V>(final Future<V> Function(K) load) {
  final _running = <K, Future<V>>{};

  Future<V> get(K key) => _running.putIfAbsent(key, () => _load(key));

  Future<V> _load(K key) async {
    await null;                      // so that the entry is in the map before we may remove it
    try {
      return await load(key);
    } catch (_) {
      _running.remove(key);
      rethrow;
    }
  }
}

Future<void> main() async {
  var requests = 0;
  final menu = Loader<String, String>((day) async {
    requests++;
    await Future.delayed(Duration(seconds: 1));
    return 'soup on $day';
  });
  print(await [for (var i = 0; i < 3; i++) menu.get('Monday')].wait);
  print('requests: $requests');
}`,
      tests: dt`
test('one request for all', () async { var n = 0; final l = Loader<int, int>((k) async { n++; await pause(100); return k * 2; }); expect(await [l.get(3), l.get(3), l.get(4)].wait, [6, 6, 8]); expect(n, 2); expect(await l.get(3), 6); expect(n, 2); });
test('a failure is forgotten', () async { var n = 0; final l = Loader<int, int>((k) async { if (++n == 1) throw StateError('x'); return 7; }); await expectThrowsAsync<StateError>(() => l.get(1)); expect(await l.get(1), 7); expect(n, 2); });
test('also when load throws at once', () async { var n = 0; final l = Loader<int, int>((k) { if (++n == 1) throw StateError('x'); return Future.value(7); }); await expectThrowsAsync<StateError>(() => l.get(1)); expect(await l.get(1), 7); });`
    },
    {
      id: 'iv-result',
      title: 'Task: a result without exceptions',
      instructions: `<p>Write the sealed class <code>Result&lt;T&gt;</code> with <code>Ok(value)</code> and <code>Err(message)</code>. It gets the methods <code>Result&lt;R&gt; map&lt;R&gt;(R Function(T) f)</code> and <code>T orElse(T fallback)</code>. Then write <code>Result&lt;T&gt; attempt&lt;T&gt;(T Function() work)</code>, which turns every <b>Exception</b> into an <code>Err</code> with its <code>toString()</code>. Errors such as <code>StateError</code> are bugs and must go through.</p>`,
      starter: dt`
void main() {
}`,
      hint: 'sealed class Result<T> { Result<R> map<R>(R Function(T) f) => switch (this) { Ok(:final value) => Ok(f(value)), Err(:final message) => Err(message) }; … }. In attempt: on Exception catch (e).',
      solution: dt`
sealed class Result<T> {
  const Result();

  Result<R> map<R>(R Function(T) f) => switch (this) {
    Ok(:final value) => Ok(f(value)),
    Err(:final message) => Err(message),
  };

  T orElse(T fallback) => switch (this) {
    Ok(:final value) => value,
    Err() => fallback,
  };
}

class Ok<T> extends Result<T> {
  final T value;
  const Ok(this.value);
}

class Err<T> extends Result<T> {
  final String message;
  const Err(this.message);
}

Result<T> attempt<T>(T Function() work) {
  try {
    return Ok(work());
  } on Exception catch (e) {
    return Err('$e');
  }
}

void main() {
  print(attempt(() => int.parse('42')).map((n) => n + 1).orElse(0));
  print(attempt(() => int.parse('x')).map((n) => n + 1).orElse(0));
}`,
      tests: dt`
test('map and orElse', () { expect(Ok(2).map((n) => 'a' * n).orElse('-'), 'aa'); final Result<int> bad = Err('no'); expect(bad.map((n) => n * 2).orElse(5), 5); });
test('attempt', () { expect(attempt(() => 3).orElse(0), 3); final r = attempt<int>(() => throw Exception('late')); expectTrue(r is Err<int> && r.message == 'Exception: late'); });
test('bugs go through', () { expectThrows<StateError>(() => attempt<int>(() => throw StateError('bug'))); });
test('exhaustive', () { final Result<int> r = Ok(1); expect(switch (r) { Ok(:final value) => value, Err() => 0 }, 1); });`
    }
  ],
  quiz: [
    { q: '"<code>final</code> or <code>const</code>?" What is the best short answer?', options: ['They are the same', '<code>final</code> is set once while the program runs, <code>const</code> is known when compiling, and the whole value cannot be changed', '<code>const</code> is for numbers', '<code>final</code> is older'], answer: 1, explain: 'Then add an example: <code>final</code> for <code>DateTime.now()</code>, <code>const</code> for a fixed list.' },
    { q: 'You do not know an answer. What do you do?', options: ['Guess and sound certain', 'Say what you do know and how you would find out', 'Change the topic', 'Say nothing'], answer: 1, explain: 'They want to know how you think.' },
    { q: 'What do you do first when you get a programming task?', options: ['Start writing at once', 'Ask about the borders and write down an example', 'Optimise', 'Look for a package'], answer: 1, explain: 'Then both of you mean the same task.' },
    { q: 'Which part of an answer shows experience?', options: ['The definition', 'The limit: when it is a bad idea', 'The history', 'The number of keywords'], answer: 1, explain: 'Everyone can learn the definition.' }
  ]
});
