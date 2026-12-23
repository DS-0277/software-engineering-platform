window.LESSONS.push({
  id: 'loops',
  title: 'Loops',
  summary: 'for, for-in, while and do-while, and how to leave early.',
  sections: [
    {
      heading: 'The counting loop',
      html: `
        <p>A <code>for</code> loop has three parts: where to start, how long to go on, what to do after each round. The counter lives only inside the loop.</p>`,
      examples: [
        { code: dt`
void main() {
  for (var coach = 1; coach <= 3; coach++) {
    print('Coach $coach');
  }
  for (var s = 10; s > 0; s -= 4) {
    print('$s seconds');
  }
}` }
      ]
    },
    {
      heading: 'One round for each element',
      html: `
        <p>Often you do not need a number at all, only the elements one after the other. That is <code>for</code>-<code>in</code>. If you want the position as well, <code>indexed</code> gives both together.</p>`,
      examples: [
        { code: dt`
void main() {
  final stops = ['Oslo', 'Voss', 'Bergen'];
  for (final stop in stops) {
    print('Next stop: $stop');
  }
  for (final (i, stop) in stops.indexed) {
    print('\${i + 1}. $stop');
  }
}` }
      ]
    },
    {
      heading: 'while and do-while',
      html: `
        <p><code>while</code> asks before every round, so it may run zero times. <code>do</code>-<code>while</code> asks after it, so it runs at least once. Use them when you do not know the number of rounds in advance.</p>`,
      examples: [
        { code: dt`
void main() {
  var fuel = 10;
  while (fuel > 3) {
    fuel -= 4;
    print('Fuel left: $fuel');
  }

  var tries = 0;
  do {
    tries++;
    print('Try $tries');
  } while (tries < 2);
}` },
        { caption: 'A loop that never ends. Here it is stopped after a few seconds:', expectError: true, code: dt`
void main() {
  var n = 1;
  while (true) {
    n++;
  }
}` }
      ]
    },
    {
      heading: 'break and continue',
      html: `
        <p><code>break</code> leaves the loop. <code>continue</code> skips the rest of this round and starts the next. With loops inside loops, both mean the inner one, unless you give the outer loop a <b>label</b> and name it.</p>`,
      examples: [
        { code: dt`
void main() {
  for (var n = 1; n <= 10; n++) {
    if (n.isEven) continue;
    if (n > 7) break;
    print(n);
  }

  final coaches = [['free', 'taken'], ['taken', 'lost bag', 'free']];
  search:
  for (final (c, seats) in coaches.indexed) {
    for (final (s, seat) in seats.indexed) {
      if (seat == 'lost bag') {
        print('Found it: coach $c, seat $s');
        break search;
      }
    }
  }
}` }
      ]
    },
    {
      heading: 'Every round has its own variable',
      html: `
        <p>In Dart, a <code>for</code> loop makes a <b>new</b> counter for each round. Functions created inside the loop remember their own round. In some other languages all of them would see the last value.</p>`,
      examples: [
        { code: dt`
void main() {
  final later = <void Function()>[];
  for (var i = 0; i < 3; i++) {
    later.add(() => print('Round $i'));
  }
  for (final f in later) {
    f();
  }
}` }
      ],
      tip: 'Do not add to a list, or remove from it, while a <code>for</code>-<code>in</code> runs over it. Dart stops with a <code>ConcurrentModificationError</code>. Loop over a copy: <code>for (final x in list.toList())</code>.'
    }
  ],
  exercises: [
    {
      id: 'lo-countdown',
      title: 'Countdown',
      instructions: `<p>Complete <code>countdown</code>. For <code>3</code> it prints <code>3</code>, <code>2</code>, <code>1</code> and then <code>Departure!</code>, each on its own line. For <code>0</code> only <code>Departure!</code>.</p>`,
      starter: dt`
void countdown(int from) {
  print(from);
}

void main() {
  countdown(3);
}`,
      hint: 'for (var n = from; n > 0; n--) { ... } and one print after the loop.',
      solution: dt`
void countdown(int from) {
  for (var n = from; n > 0; n--) {
    print(n);
  }
  print('Departure!');
}

void main() {
  countdown(3);
}`,
      tests: dt`
test('from 3', () { expect(printed(() => countdown(3)), '3\n2\n1\nDeparture!'); });
test('from 0', () { expect(printed(() => countdown(0)), 'Departure!'); });`
    },
    {
      id: 'lo-longest',
      title: 'The longest name',
      instructions: `<p>Complete <code>longest</code>: return the longest text in the list. If two are equally long, the first one. For an empty list return an empty text.</p>`,
      starter: dt`
String longest(List<String> names) {
  return names[0];
}

void main() {
  print(longest(['Oslo', 'Lillehammer', 'Voss']));
}`,
      hint: 'Start with var best = \'\'; and replace it whenever a name is longer.',
      solution: dt`
String longest(List<String> names) {
  var best = '';
  for (final name in names) {
    if (name.length > best.length) best = name;
  }
  return best;
}

void main() {
  print(longest(['Oslo', 'Lillehammer', 'Voss']));
}`,
      tests: dt`
test('three names', () { expect(longest(['Oslo', 'Lillehammer', 'Voss']), 'Lillehammer'); });
test('the first of two', () { expect(longest(['Oslo', 'Voss']), 'Oslo'); });
test('empty', () { expect(longest([]), ''); });`
    },
    {
      id: 'lo-steps',
      title: 'How many steps?',
      instructions: `<p>Take a number. If it is even, halve it. If it is odd, multiply by 3 and add 1. Repeat until it is 1. Complete <code>steps</code>, which counts how often you had to do this. For 1 the answer is 0.</p>`,
      starter: dt`
int steps(int n) {
  return n;
}

void main() {
  print(steps(6));
}`,
      hint: 'while (n != 1) { n = n.isEven ? n ~/ 2 : n * 3 + 1; count++; }',
      solution: dt`
int steps(int n) {
  var count = 0;
  while (n != 1) {
    n = n.isEven ? n ~/ 2 : n * 3 + 1;
    count++;
  }
  return count;
}

void main() {
  print(steps(6));
}`,
      tests: dt`
test('already 1', () { expect(steps(1), 0); });
test('6 needs 8', () { expect(steps(6), 8); });
test('27 needs 111', () { expect(steps(27), 111); });`
    }
  ],
  quiz: [
    { q: 'Which loop always runs at least once?', options: ['<code>for</code>', '<code>while</code>', '<code>do</code>-<code>while</code>', '<code>for</code>-<code>in</code>'], answer: 2, explain: 'It asks after the round, not before.' },
    { q: 'What does <code>continue</code> do?', options: ['Leaves the loop', 'Skips the rest of this round', 'Starts the loop from the beginning', 'Nothing'], answer: 1, explain: 'The loop goes on with the next round. <code>break</code> is the one that leaves.' },
    { q: 'You want each element and its position. What is the tidiest way?', options: ['Count by hand next to a <code>for</code>-<code>in</code>', '<code>for (final (i, x) in list.indexed)</code>', '<code>list.position(x)</code>', 'Two loops'], answer: 1, explain: '<code>indexed</code> gives pairs of position and element.' },
    { q: 'Three functions are created in <code>for (var i = 0; i &lt; 3; i++)</code> and each prints <code>i</code>. What do they print later?', options: ['3, 3, 3', '0, 1, 2', '0, 0, 0', 'An error'], answer: 1, explain: 'Every round has its own <code>i</code> in Dart.' }
  ]
});
