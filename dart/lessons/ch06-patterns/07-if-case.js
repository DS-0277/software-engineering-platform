window.LESSONS.push({
  id: 'if-case',
  title: 'if-case and Guards',
  summary: 'One pattern, one question: check and unpack at the same time.',
  sections: [
    {
      heading: 'A switch with one case',
      html: `
        <p>Often only one shape is interesting. <code>if (value case pattern)</code> checks and unpacks in one go. The names exist inside the braces, and there may be an <code>else</code>.</p>`,
      examples: [
        { code: dt`
void main() {
  final Object input = [12, 'A'];
  if (input case [int row, String side]) {
    print('row $row, side $side');
  } else {
    print('not a seat');
  }
}` }
      ]
    },
    {
      heading: 'Made for fields that may be null',
      html: `
        <p>Remember lesson 3.3: a public field is not promoted. <code>case final x?</code> solves this in the shortest way. It checks for null and gives you a safe local name.</p>`,
      examples: [
        { code: dt`
class Ticket {
  String? seat;
  Ticket([this.seat]);
}

void main() {
  for (final t in [Ticket('12A'), Ticket()]) {
    if (t.seat case final seat?) {
      print('seat \${seat.toLowerCase()}');
    } else {
      print('free choice');
    }
  }
}` }
      ]
    },
    {
      heading: 'Guards with when',
      html: `
        <p>A pattern describes the shape. For anything else, add <code>when</code> and any condition. It can use the names from the pattern. In a <code>switch</code>, a failed guard moves on to the next case.</p>`,
      examples: [
        { code: dt`
String check((int, int) seats) => switch (seats) {
  (final a, final b) when a == b => 'the same seat twice',
  (final a, final b) when (a - b).abs() == 1 => 'side by side',
  _ => 'apart',
};

void main() {
  print(check((4, 4)));
  print(check((4, 5)));
  print(check((4, 9)));
  if (DateTime(2026, 5, 2) case DateTime(:final weekday) when weekday > 5) print('weekend');
}` },
        { caption: 'A guard does not count as complete. The compiler does not calculate your condition:', expectError: true, code: dt`
String sign(int n) => switch (n) {
  int x when x > 0 => 'plus',
  int x when x <= 0 => 'zero or minus',
};

void main() {
  print(sign(3));
}` }
      ]
    },
    {
      heading: 'JSON in one breath',
      html: `
        <p>Data from outside, checked in depth. If anything is missing or has the wrong type, the pattern does not fit, and nothing crashes.</p>`,
      examples: [
        { code: dt`
String greet(Object? json) {
  if (json case {'user': {'name': String name, 'age': int age}} when age >= 18) {
    return 'Welcome, $name';
  }
  return 'Please check your data';
}

void main() {
  print(greet({'user': {'name': 'Ada', 'age': 36}}));
  print(greet({'user': {'name': 'Ben', 'age': '36'}}));
  print(greet({'user': null}));
}` }
      ]
    },
    {
      heading: 'Inside collections',
      html: `
        <p>An <code>if</code>-<code>case</code> also works inside a list. With <code>nonNulls</code> and loops you can sift data in a few lines.</p>`,
      examples: [
        { code: dt`
void main() {
  final List<Object?> raw = [3, 'x', null, 8, -1];
  final good = [
    for (final r in raw)
      if (r case int n when n > 0) n * 10,
  ];
  print(good);
}` }
      ],
      tip: 'Rule of thumb: one shape, <code>if</code>-<code>case</code>. Two or more, <code>switch</code>.'
    }
  ],
  exercises: [
    {
      id: 'ic-event',
      title: 'Read an event',
      instructions: `<p>Complete <code>summary</code>. A message is <code>{'event': 'delay', 'train': &lt;text&gt;, 'minutes': &lt;int&gt;}</code> or <code>{'event': 'arrived', 'train': &lt;text&gt;}</code>. Return <code>Comet is 5 min late</code>, or <code>Comet is on time</code> for 0 or fewer minutes, or <code>Comet has arrived</code>. For anything else, <code>null</code>.</p>`,
      starter: dt`
String? summary(Map<String, Object?> message) {
  return null;
}

void main() {
  print(summary({'event': 'delay', 'train': 'Comet', 'minutes': 5}));
}`,
      hint: '{\'event\': \'delay\', \'train\': String t, \'minutes\': int m} when m > 0 => \'$t is $m min late\'',
      solution: dt`
String? summary(Map<String, Object?> message) => switch (message) {
  {'event': 'delay', 'train': String t, 'minutes': int m} when m > 0 => '$t is $m min late',
  {'event': 'delay', 'train': String t, 'minutes': int _} => '$t is on time',
  {'event': 'arrived', 'train': String t} => '$t has arrived',
  _ => null,
};

void main() {
  print(summary({'event': 'delay', 'train': 'Comet', 'minutes': 5}));
}`,
      tests: dt`
test('delays', () { expect(summary({'event': 'delay', 'train': 'Comet', 'minutes': 5}), 'Comet is 5 min late'); expect(summary({'event': 'delay', 'train': 'Comet', 'minutes': 0}), 'Comet is on time'); });
test('arrived', () { expect(summary({'event': 'arrived', 'train': 'Owl', 'platform': 3}), 'Owl has arrived'); });
test('broken messages', () { expect([summary({}), summary({'event': 'delay', 'train': 'X'}), summary({'event': 'delay', 'train': 'X', 'minutes': '5'}), summary({'event': 'party', 'train': 'X'})], [null, null, null, null]); });`
    },
    {
      id: 'ic-sum',
      title: 'Pick the numbers',
      instructions: `<p>Complete <code>total</code>. From a mixed list, add up all whole numbers between 1 and 100, and the first element of every list that starts with such a number. <code>[5, 'x', [10, 'a'], 500, []]</code> gives 15.</p>`,
      starter: dt`
int total(List<Object?> items) {
  return 0;
}

void main() {
  print(total([5, 'x', [10, 'a'], 500, []]));
}`,
      hint: 'Both shapes can share one line: int n || [int n, ...] and then when n >= 1 && n <= 100',
      solution: dt`
int total(List<Object?> items) {
  var sum = 0;
  for (final item in items) {
    if (item case int n || [int n, ...] when n >= 1 && n <= 100) sum += n;
  }
  return sum;
}

void main() {
  print(total([5, 'x', [10, 'a'], 500, []]));
}`,
      tests: dt`
test('the example', () { expect(total([5, 'x', [10, 'a'], 500, []]), 15); });
test('nothing fits', () { expect(total([null, 'a', [], ['b', 3], 0, 101]), 0); });
test('the edges', () { expect(total([1, 100, [1], [100, 5]]), 202); });`
    }
  ],
  quiz: [
    { q: 'What does <code>if (t.seat case final s?)</code> do?', options: ['It sets the seat', 'It checks that the seat is not null and names it <code>s</code>', 'It compares the seat with <code>s</code>', 'It throws if the seat is null'], answer: 1, explain: 'The shortest way to use a nullable field safely.' },
    { q: 'What does <code>when</code> add to a pattern?', options: ['A time', 'Any further condition', 'A second pattern', 'A default'], answer: 1, explain: 'The pattern looks at the shape, the guard at everything else.' },
    { q: 'Two cases with <code>when x &gt; 0</code> and <code>when x &lt;= 0</code>. Why is the switch not complete?', options: ['0 is missing', 'The compiler does not work out conditions in <code>when</code>', '<code>int</code> is too large', 'It is complete'], answer: 1, explain: 'Use <code>_</code> for the last one, or the patterns <code>&gt; 0</code> and <code>&lt;= 0</code>.' },
    { q: 'A JSON field has the wrong type. What does <code>if (json case {\'age\': int a})</code> do?', options: ['It throws', 'The pattern does not fit, so <code>else</code> runs', '<code>a</code> becomes null', 'It converts the value'], answer: 1, explain: 'That is what makes it good at the border.' }
  ]
});
