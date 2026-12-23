window.LESSONS.push({
  id: 'exceptions',
  title: 'Exceptions and Assertions',
  summary: 'throw, try, on, catch, finally and rethrow, and a small check that costs nothing.',
  sections: [
    {
      heading: 'Throwing',
      html: `
        <p>When a function cannot do its job, it <b>throws</b>. The normal way out is skipped. The exception runs up through the calls, from function to function, until somebody catches it. If nobody does, the program ends.</p>`,
      examples: [
        { expectError: true, code: dt`
int platformOf(String city) {
  if (city == 'Oslo') return 1;
  throw ArgumentError('No platform for $city');
}

void main() {
  print(platformOf('Oslo'));
  print(platformOf('Atlantis'));
  print('This line is never reached');
}` }
      ]
    },
    {
      heading: 'try, on, catch',
      html: `
        <p>Put what may fail into <code>try</code>. With <code>on SomeType</code> you catch only that kind. <code>catch (e)</code> gives you the exception itself, and <code>catch (e, stack)</code> also the list of calls that led there. The first part that fits is used.</p>`,
      examples: [
        { code: dt`
void sell(String input) {
  try {
    final seats = int.parse(input);
    print('\${60 ~/ seats} people per seat');
  } on FormatException catch (e) {
    print('Not a number: $input (\${e.runtimeType})');
  } catch (e) {
    print('Something else: \${e.runtimeType}');
  }
}

void main() {
  sell('20');
  sell('twenty');
  sell('0');
}` }
      ]
    },
    {
      heading: 'finally',
      html: `
        <p>What stands in <code>finally</code> happens in any case: after success, after an exception, even after a <code>return</code>. That is the place for closing what you opened.</p>`,
      examples: [
        { code: dt`
String load(bool works) {
  print('door open');
  try {
    if (!works) throw StateError('too heavy');
    return 'loaded';
  } on StateError catch (e) {
    return 'refused: \${e.message}';
  } finally {
    print('door closed');
  }
}

void main() {
  print(load(true));
  print(load(false));
}` }
      ]
    },
    {
      heading: 'Exceptions and errors',
      html: `
        <p>Dart has two families. An <b>Exception</b> means: this can happen even in a good program, so be ready. A file is missing, a text is no number. An <b>Error</b> means: the program itself is wrong. A list index that does not exist, an argument that makes no sense. Do not catch those, repair the code.</p>
        <p>Write your own by implementing <code>Exception</code>. A class with a clear name and a <code>toString</code> is enough.</p>`,
      examples: [
        { code: dt`
class SoldOut implements Exception {
  final String train;
  SoldOut(this.train);
  @override
  String toString() => 'SoldOut: no seats on $train';
}

void main() {
  try {
    throw SoldOut('the night train');
  } on SoldOut catch (e) {
    print(e);
  }
}` }
      ]
    },
    {
      heading: 'Look, then pass it on',
      html: `
        <p>Sometimes you only want to note that something went wrong. <code>rethrow</code> sends the same exception on its way again, with its original stack trace. <code>throw e</code> would start a new trace and hide where it came from.</p>`,
      examples: [
        { code: dt`
void inner() => throw FormatException('bad ticket');

void middle() {
  try {
    inner();
  } catch (e) {
    print('noted: $e');
    rethrow;
  }
}

void main() {
  try {
    middle();
  } on FormatException {
    print('dealt with at the top');
  }
}` }
      ]
    },
    {
      heading: 'assert: a check for developers',
      html: `
        <p><code>assert(condition, message)</code> stops the program if the condition is false, but only while you develop. In a finished program it is left out. Use it for things that you believe are <b>always</b> true. Never use it to check what users type.</p>`,
      examples: [
        { expectError: true, code: dt`
double perSeat(double total, int seats) {
  assert(seats > 0, 'seats must be positive, got $seats');
  return total / seats;
}

void main() {
  print(perSeat(100, 4));
  print(perSeat(100, 0));
}` }
      ]
    }
  ],
  exercises: [
    {
      id: 'ex-safe',
      title: 'Safe reading',
      instructions: `<p>Complete <code>readSeats</code>. It turns text into a number. If the text is no number, print <code>bad input: </code> and the text, and return 0. If the number is negative, throw an <code>ArgumentError</code>.</p>`,
      starter: dt`
int readSeats(String text) {
  return int.parse(text);
}

void main() {
  print(readSeats('12'));
  print(readSeats('a few'));
}`,
      hint: 'Put only int.parse into try. The check for negative numbers comes after it, or your own error would be caught as well if you caught everything.',
      solution: dt`
int readSeats(String text) {
  int seats;
  try {
    seats = int.parse(text);
  } on FormatException {
    print('bad input: $text');
    return 0;
  }
  if (seats < 0) throw ArgumentError('negative: $seats');
  return seats;
}

void main() {
  print(readSeats('12'));
  print(readSeats('a few'));
}`,
      tests: dt`
test('a number', () { expect(readSeats('12'), 12); });
test('no number', () { late int r; final p = printed(() { r = readSeats('a few'); }); expect(r, 0); expect(p, 'bad input: a few'); });
test('negative', () { expectThrows<ArgumentError>(() => readSeats('-3')); });`
    },
    {
      id: 'ex-own',
      title: 'An exception of your own',
      instructions: `<p>Write a class <code>TooHeavy</code> that implements <code>Exception</code>, with a field <code>kilos</code>. Its <code>toString</code> gives <code>TooHeavy: 25 kg, 20 allowed</code>. Then complete <code>checkIn</code>: over 20 kilos it throws, otherwise it returns <code>ok</code>.</p>`,
      starter: dt`
class TooHeavy {
}

String checkIn(int kilos) {
  return 'ok';
}

void main() {
  print(checkIn(18));
}`,
      hint: 'class TooHeavy implements Exception { final int kilos; TooHeavy(this.kilos); ... }',
      solution: dt`
class TooHeavy implements Exception {
  final int kilos;
  TooHeavy(this.kilos);
  @override
  String toString() => 'TooHeavy: $kilos kg, 20 allowed';
}

String checkIn(int kilos) {
  if (kilos > 20) throw TooHeavy(kilos);
  return 'ok';
}

void main() {
  print(checkIn(18));
}`,
      tests: dt`
test('light enough', () { expect(checkIn(20), 'ok'); });
test('too heavy', () { Object? caught; try { checkIn(25); } catch (e) { caught = e; } expectTrue(caught is TooHeavy, 'Throw a TooHeavy.'); expectTrue(caught is Exception, 'It should implement Exception.'); expect('$caught', 'TooHeavy: 25 kg, 20 allowed'); });`
    },
    {
      id: 'ex-retry',
      title: 'Try three times',
      instructions: `<p>Complete <code>retry</code>. It calls <code>action</code> and returns its result. If it throws, try again, three times in all. If the third try fails too, let that exception through.</p>`,
      starter: dt`
int retry(int Function() action) {
  return action();
}

void main() {
  var n = 0;
  print(retry(() {
    n++;
    if (n < 3) throw StateError('not yet');
    return n;
  }));
}`,
      hint: 'for (var i = 1; ; i++) { try { return action(); } catch (e) { if (i == 3) rethrow; } }',
      solution: dt`
int retry(int Function() action) {
  for (var i = 1; ; i++) {
    try {
      return action();
    } catch (e) {
      if (i == 3) rethrow;
    }
  }
}

void main() {
  var n = 0;
  print(retry(() {
    n++;
    if (n < 3) throw StateError('not yet');
    return n;
  }));
}`,
      tests: dt`
test('works the third time', () { var n = 0; expect(retry(() { n++; if (n < 3) throw StateError('no'); return n; }), 3); });
test('gives up after three', () { var n = 0; expectThrows<StateError>(() => retry(() { n++; throw StateError('no'); })); expect(n, 3); });
test('no second call after success', () { var n = 0; retry(() => ++n); expect(n, 1); });`
    }
  ],
  quiz: [
    { q: 'A block has <code>on FormatException</code> and after it <code>catch (e)</code>. A <code>StateError</code> is thrown. What runs?', options: ['Both', 'The first', '<code>catch (e)</code>', 'Neither'], answer: 2, explain: '<code>on</code> catches only its type. <code>catch</code> without <code>on</code> takes the rest.' },
    { q: 'When does <code>finally</code> run?', options: ['Only after an exception', 'Only without an exception', 'Always', 'Only if nothing was returned'], answer: 2, explain: 'Even after a <code>return</code> in the <code>try</code> block.' },
    { q: 'Which one should you usually <b>not</b> catch, but repair?', options: ['<code>FormatException</code>', '<code>RangeError</code>, because an index was wrong', 'Your own <code>SoldOut</code>', 'A failed download'], answer: 1, explain: 'Errors point at a mistake in the program. Exceptions belong to life.' },
    { q: 'Why <code>rethrow</code> instead of <code>throw e</code>?', options: ['It is shorter', 'It keeps the original stack trace', 'It catches the exception', '<code>throw e</code> is not allowed'], answer: 1, explain: 'You want to see where the trouble started, not where it was passed on.' }
  ]
});
