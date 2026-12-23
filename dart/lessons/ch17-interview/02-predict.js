window.LESSONS.push({
  id: 'predict',
  title: 'What Does This Print?',
  summary: 'Small programs with a surprise inside. If you can explain them, you have understood the language.',
  sections: [
    {
      heading: 'How to read a program',
      html: `
        <p>Such questions are popular in interviews because they are short. They are also a good way to learn. Go slowly:</p>
        <ol><li>What <b>type</b> does each expression have? Many surprises are hidden there.</li><li><b>When</b> does something run: now, later, or never?</li><li><b>Which</b> method is called: the one of the object, or an extension of the type?</li><li>Are two things the <b>same object</b>, or do they only look alike?</li></ol>`
    },
    {
      heading: 'Values and objects',
      html: `
        <p>In the first round, everything is about values: equality, sharing, order and cascades.</p>`
    },
    {
      heading: 'When does it run?',
      html: `
        <p>The second round is about time: lazy iterables, closures, <code>async</code> and the two queues. The key question: who starts it?</p>`,
      examples: [
        { code: dt`
void main() {
  final s = [1, 2, 3].map((n) {
    print('map $n');
    return n * 2;
  });
  print('ready');
  print(s.firstWhere((n) => n > 2));
}` }
      ]
    },
    {
      heading: 'Then change it',
      html: `
        <p>You learn most when you change such a program and predict again. Every program from the two labs also runs in the <a href="#/playground">playground</a>. Take one that surprised you.</p>`,
      tip: 'A surprise in your own code is a bug in waiting. When you find one, rewrite the line so that the next reader does not stumble. Clever code is only good in puzzles.'
    }
  ],
  exercises: [
    {
      id: 'pr-review',
      title: 'Code review: four mistakes',
      instructions: `<p>A colleague asks for a review. The class works in their example, but it has four mistakes. Find and repair them, without changing the names or types of the public members:</p>
        <ol><li>From outside, one can change the list of a playlist.</li><li>Two songs with the same title and the same seconds are not equal.</li><li><code>longest</code> crashes for an empty playlist instead of giving <code>null</code>.</li><li><code>titles</code> runs through all songs again each time somebody reads from the result. It should be a finished list.</li></ol>`,
      starter: dt`
class Song {
  final String title;
  final int seconds;
  Song(this.title, this.seconds);
}

class Playlist {
  final List<Song> songs;
  Playlist(this.songs);

  Song? get longest => songs.reduce((a, b) => b.seconds > a.seconds ? b : a);

  Iterable<String> get titles => songs.map((s) => s.title);
}

void main() {
  final p = Playlist([Song('Rain', 200), Song('Sun', 180)]);
  print(p.longest?.title);
}`,
      hint: 'List.unmodifiable(songs) makes a copy that nobody can change: Playlist(List<Song> songs) : songs = List.unmodifiable(songs). For equality you need == and hashCode.',
      solution: dt`
class Song {
  final String title;
  final int seconds;
  Song(this.title, this.seconds);

  @override
  bool operator ==(Object other) =>
      other is Song && other.title == title && other.seconds == seconds;
  @override
  int get hashCode => Object.hash(title, seconds);
}

class Playlist {
  final List<Song> songs;
  Playlist(List<Song> songs) : songs = List.unmodifiable(songs);

  Song? get longest =>
      songs.isEmpty ? null : songs.reduce((a, b) => b.seconds > a.seconds ? b : a);

  Iterable<String> get titles => [for (final s in songs) s.title];
}

void main() {
  final p = Playlist([Song('Rain', 200), Song('Sun', 180)]);
  print(p.longest?.title);
}`,
      tests: dt`
test('1: the list is safe', () { final mine = [Song('a', 1)]; final p = Playlist(mine); mine.add(Song('b', 2)); expect(p.songs.length, 1, 'The list handed over is still shared.'); expectThrows<UnsupportedError>(() => p.songs.add(Song('c', 3))); });
test('2: equality', () { expectTrue(Song('a', 1) == Song('a', 1)); expectFalse(Song('a', 1) == Song('a', 2)); expect({Song('a', 1), Song('a', 1)}.length, 1); });
test('3: empty', () { expect(Playlist([]).longest, null); expect(Playlist([Song('a', 1), Song('b', 2)]).longest?.title, 'b'); });
test('4: a finished list', () { final t = Playlist([Song('a', 1), Song('b', 2)]).titles; expectTrue(t is List<String>, 'titles is still lazy.'); expect(t, ['a', 'b']); });`
    },
    {
      id: 'pr-order',
      title: 'Put it in order',
      instructions: `<p>The program prints <code>end</code> before the work is finished, because <code>forEach</code> does not wait. Repair <code>run</code> so that the order is: <code>start</code>, <code>work 1</code>, <code>work 2</code>, <code>work 3</code>, <code>end</code>, one after the other.</p>`,
      starter: dt`
Future<void> work(int n) async {
  await Future.delayed(Duration(milliseconds: 100 * (4 - n)));
  print('work $n');
}

Future<void> run() async {
  print('start');
  [1, 2, 3].forEach((n) async {
    await work(n);
  });
  print('end');
}

void main() => run();`,
      hint: 'An ordinary for loop with await inside waits in each round.',
      solution: dt`
Future<void> work(int n) async {
  await Future.delayed(Duration(milliseconds: 100 * (4 - n)));
  print('work $n');
}

Future<void> run() async {
  print('start');
  for (final n in [1, 2, 3]) {
    await work(n);
  }
  print('end');
}

void main() => run();`,
      tests: dt`
test('in order', () async { final text = await printedAsync(run); expect(text.trim().split('\n'), ['start', 'work 1', 'work 2', 'work 3', 'end']); });`
    }
  ],
  quiz: [
    { q: 'What does <code>print([1] == [1]);</code> print?', options: ['<code>true</code>', '<code>false</code>', 'It does not compile', '<code>[true]</code>'], answer: 1, explain: 'Lists compare by identity. Two <code>const [1]</code> would be the same object.' },
    { q: 'What gives <code>list.map(f)</code> by itself?', options: ['A new list', 'A lazy iterable: <code>f</code> runs only when somebody reads', 'Nothing', 'A stream'], answer: 1, explain: 'And it runs again with each further reading.' },
    { q: 'Until where does an <code>async</code> function run right away?', options: ['Not at all', 'Up to its first <code>await</code>', 'Up to the end', 'Up to the first <code>print</code>'], answer: 1, explain: 'Only then does the caller go on.' },
    { q: 'An extension and the class have a method with the same name. Which one runs?', options: ['The extension', 'The one of the class', 'Both', 'Compile error'], answer: 1, explain: 'Members of the class always win.' }
  ]
});
