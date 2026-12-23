window.LESSONS.push({
  id: 'dot-shorthands',
  title: 'Dot Shorthands',
  summary: 'When the type is already clear, start with the dot.',
  sections: [
    {
      heading: 'Say it once',
      html: `
        <p>In <code>Signal s = Signal.go;</code> the word <code>Signal</code> appears twice. The compiler knows from the left side what must come on the right. So you may leave out the name and start with the dot.</p>`,
      examples: [
        { code: dt`
enum Signal { stop, slow, go }

void show(Signal s) => print(s.name);

void main() {
  Signal s = .go;
  show(.stop);
  if (s == .go) print('off we go');
  print(switch (s) { .stop => 0, .slow => 40, .go => 160 });
}` }
      ]
    },
    {
      heading: 'Not only for enums',
      html: `
        <p>It works for everything that hangs on the type itself: static fields, static methods and constructors. The unnamed constructor is called <code>.new</code>.</p>`,
      examples: [
        { code: dt`
class Colour {
  final int r, g, b;
  const Colour(this.r, this.g, this.b);
  static const red = Colour(255, 0, 0);
  static Colour grey(int n) => Colour(n, n, n);
}

void paint(Colour c) => print('\${c.r} \${c.g} \${c.b}');

void main() {
  paint(.red);
  paint(.grey(128));
  paint(.new(1, 2, 3));
  final Duration wait = .new(minutes: 5);
  print(wait.inSeconds);
  int n = .parse('42');
  print(n + 1);
}` }
      ]
    },
    {
      heading: 'It needs a known type',
      html: `
        <p>The shorthand works only where the compiler expects a certain type: a declared variable, a parameter, a return value, the right side of <code>==</code>, the elements of a typed list. With <code>var</code> or <code>final</code> alone there is nothing to go by.</p>`,
      examples: [
        { expectError: true, code: dt`
enum Signal { stop, slow, go }

void main() {
  final s = .go;
  print(s);
}` },
        { code: dt`
enum Signal { stop, slow, go }

Signal first() => .stop;

void main() {
  final List<Signal> plan = [.go, .slow, .stop];
  print(plan.map((s) => s.name).join(', '));
  print(first().name);
}` }
      ]
    },
    {
      heading: 'Where the dot looks',
      html: `
        <p>It looks in the <b>expected type</b> itself. If a parameter wants a <code>Coach</code>, you can write <code>.new(…)</code> for a <code>Coach</code>, but not <code>.sleeping()</code> if that belongs to a subclass. A question mark does no harm: for <code>Signal?</code>, <code>.go</code> still means <code>Signal.go</code>.</p>`,
      tip: 'Shorter is not always clearer. <code>paint(.red)</code> reads well. A lonely <code>.new(3, 4)</code> in the middle of a long line does not. Write the name when the reader would have to search for the type.'
    }
  ],
  exercises: [
    {
      id: 'ds-short',
      title: 'Take out the repetition',
      instructions: `<p>Shorten the program with dot shorthands wherever the type is already clear. It should still print the same. The word <code>Signal.</code> should appear at most once.</p>`,
      starter: dt`
enum Signal { stop, slow, go }

int speed(Signal s) => switch (s) {
  Signal.stop => 0,
  Signal.slow => 40,
  Signal.go => 160,
};

void main() {
  final List<Signal> plan = [Signal.go, Signal.slow, Signal.stop];
  for (final s in plan) {
    if (s != Signal.stop) print(speed(s));
  }
}`,
      hint: 'In the switch, in the typed list and after != the type is known.',
      solution: dt`
enum Signal { stop, slow, go }

int speed(Signal s) => switch (s) {
  .stop => 0,
  .slow => 40,
  .go => 160,
};

void main() {
  final List<Signal> plan = [.go, .slow, .stop];
  for (final s in plan) {
    if (s != .stop) print(speed(s));
  }
}`,
      tests: dt`
test('prints the same', () { expect(output, '160\n40'); });
test('works for all', () { expect([speed(Signal.stop), speed(Signal.slow), speed(Signal.go)], [0, 40, 160]); });
test('the repetition is gone', () { final n = RegExp(r'Signal\.').allMatches(source).length; expectTrue(n <= 1, 'Signal. still appears $n times.'); });`
    },
    {
      id: 'ds-alarm',
      title: 'An alarm in short',
      instructions: `<p>Complete <code>ring</code>. Return a <code>Duration</code> of 5 minutes for <code>.gentle</code>, 1 minute for <code>.normal</code> and no time at all for <code>.urgent</code>. Use dot shorthands for the <code>Duration</code> too: it has a constant <code>zero</code>.</p>`,
      starter: dt`
enum Alarm { gentle, normal, urgent }

Duration ring(Alarm a) {
  return Duration.zero;
}

void main() {
  print(ring(Alarm.gentle));
}`,
      hint: 'Duration ring(Alarm a) => switch (a) { .gentle => .new(minutes: 5), ... , .urgent => .zero };',
      solution: dt`
enum Alarm { gentle, normal, urgent }

Duration ring(Alarm a) => switch (a) {
  .gentle => .new(minutes: 5),
  .normal => .new(minutes: 1),
  .urgent => .zero,
};

void main() {
  print(ring(.gentle));
}`,
      tests: dt`
test('all three', () { expect([for (final a in Alarm.values) ring(a).inMinutes], [5, 1, 0]); });
test('in short form', () { uses(r'\.zero', 'Use .zero'); avoids(r'Duration\.zero|Duration\(minutes', 'Leave out the word Duration on the right side.'); });`
    }
  ],
  quiz: [
    { q: '<code>final s = .go;</code> does not compile. Why?', options: ['<code>.go</code> does not exist', 'Nothing says which type is meant', '<code>final</code> forbids it', 'A semicolon is missing'], answer: 1, explain: 'Write <code>final Signal s = .go;</code> or <code>final s = Signal.go;</code>' },
    { q: 'What is <code>.new(minutes: 5)</code> for a parameter of type <code>Duration</code>?', options: ['A named constructor <code>new</code>', 'The normal constructor <code>Duration(minutes: 5)</code>', 'A copy', 'An error'], answer: 1, explain: '<code>.new</code> is the unnamed constructor.' },
    { q: 'Where does the compiler look for the name after the dot?', options: ['In all imported types', 'In the type that is expected at this place', 'In the subclasses', 'In the enum with the longest name'], answer: 1, explain: 'So the expected type has to be known.' },
    { q: 'Where is a shorthand allowed?', options: ['<code>if (s == .go)</code>', '<code>var x = .go;</code>', '<code>print(.go);</code>', '<code>.go.name;</code> on a line of its own'], answer: 0, explain: 'On the right side of <code>==</code>, the type of the left side is known.' }
  ]
});
