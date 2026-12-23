window.LESSONS.push({
  id: 'cap-budget',
  title: 'Travel Budget',
  summary: 'Three currencies, a tight budget and a notebook full of receipts. Null safety, records and collections at work.',
  sections: [
    {
      heading: 'What we are building',
      html: `
        <p>You are travelling through Scandinavia with 500 euros and write down what you spend, in the money of the country. In the evening you want to know: how much is left, and where does it all go?</p>
        <p>In every capstone, the exercises are the <b>milestones</b>. Solve them in order. The project at the end puts them together. You may copy your own code from the milestones, and you should.</p>`,
      examples: [
        { caption: 'Input and output', noRun: true, lang: 'text', code: dt`
budget 500 EUR
rate NOK 0.085
day 1
hotel 1200 NOK Fjord Inn
food 18.50 EUR lunch at the harbour
day 2
train 499 NOK Oslo to Bergen

day 1: 120.50 EUR
day 2: 42.42 EUR
hotel 102.00 (63%)
train 42.42 (26%)
food 18.50 (11%)
left: 337.08 EUR` }
      ]
    },
    {
      heading: 'Money is a whole number',
      html: `
        <p>Never count money with <code>double</code>: 0.1 + 0.2 is not 0.3. We count in <b>cents</b> with <code>int</code> and make text of it only at the very end.</p>
        <p>The rate is a number with many decimals. We read it as whole <b>millionths</b>: 0.085 becomes 85000. Then everything stays whole until the one division at the end, where we round once.</p>
        <p>Adding half a million before <code>~/</code> rounds to the nearest cent.</p>`,
      examples: [
        { code: dt`
void main() {
  print(0.1 + 0.2);

  const cents = 49900;          // 499 NOK
  const rate = 85000;           // 0.085 in millionths
  print(cents * rate);
  print((cents * rate + 500000) ~/ 1000000);
}` }
      ]
    },
    {
      heading: 'One reader for both',
      html: `
        <p>Amounts with two decimals, rates with six: this is the same job with a different number of digits. Take the part before the dot and the part behind it, fill up with zeros, and put both together.</p>`,
      examples: [
        { code: dt`
void main() {
  const text = '0.085', digits = 6;
  final [whole, fraction] = text.split('.');
  print(int.parse(whole + fraction.padRight(digits, '0')));
}` }
      ]
    },
    {
      heading: 'A line, a pattern',
      html: `
        <p>Every line begins with a word that says what it is. <code>split(' ')</code> makes a list, and a <code>switch</code> with list patterns takes it apart. The rest of the line, however long, is caught by <code>...</code>.</p>`,
      examples: [
        { code: dt`
void main() {
  for (final line in ['day 2', 'rate NOK 0.085', 'food 18.50 EUR lunch at the harbour', 'hm']) {
    print(switch (line.split(' ')) {
      ['day', final n] => 'day number $n',
      ['rate', final code, final r] => '$code costs $r',
      [final kind, final amount, final code, ...final rest] => '$kind: $amount $code (\${rest.join(' ')})',
      _ => 'what is "$line"?',
    });
  }
}` }
      ],
      tip: 'Play the example at the top once on paper before you begin with the project. 1200 × 0.085 is 102.00, and 499 × 0.085 is 42.415, so 42.42.'
    }
  ],
  exercises: [
    {
      id: 'bg-number',
      title: 'Milestone 1: read numbers',
      instructions: `<p>Write <code>int readNumber(String text, int digits)</code>. <code>readNumber('18.5', 2)</code> is 1850, <code>readNumber('0.085', 6)</code> is 85000, <code>readNumber('90', 2)</code> is 9000. Everything else throws a <code>FormatException</code>: letters, a minus sign, more decimals than <code>digits</code>, <code>5.</code> or <code>.5</code>. Do not use <code>double</code>.</p>`,
      starter: dt`
int readNumber(String text, int digits) => 0;

void main() {
  print(readNumber('18.5', 2));
}`,
      hint: 'RegExp(r\'^(\\d+)(?:\\.(\\d+))?$\').firstMatch(text). Group 2 may be null: final fraction = match[2] ?? \'\'. Is it longer than digits? Then throw.',
      solution: dt`
int readNumber(String text, int digits) {
  final match = RegExp(r'^(\d+)(?:\.(\d+))?$').firstMatch(text);
  final fraction = match?[2] ?? '';
  if (match == null || fraction.length > digits) {
    throw FormatException('not a number: $text');
  }
  return int.parse(match[1]! + fraction.padRight(digits, '0'));
}

void main() {
  print(readNumber('18.5', 2));
}`,
      tests: dt`
test('good numbers', () { expect([readNumber('18.5', 2), readNumber('18.50', 2), readNumber('90', 2), readNumber('0.05', 2), readNumber('0.085', 6), readNumber('1', 6)], [1850, 1850, 9000, 5, 85000, 1000000]); });
test('bad numbers', () { for (final t in ['', 'x', '-5', '5.', '.5', '1.234', '1,5']) expectThrows<FormatException>(() => readNumber(t, 2)); });
test('no double', () { avoids(r'double\.', 'Stay with whole numbers.'); });`
    },
    {
      id: 'bg-totals',
      title: 'Milestone 2: where does it go?',
      instructions: `<p>Write <code>List&lt;(String, int, int)&gt; totals(List&lt;(String, int)&gt; expenses)</code>. The input is pairs of kind and cents. The result has, for each kind, the name, the sum and the share of the total in percent (rounded). The largest sum comes first; if two are equal, by name.</p>`,
      starter: dt`
List<(String, int, int)> totals(List<(String, int)> expenses) => [];

void main() {
  print(totals([('food', 1850), ('hotel', 10200), ('food', 150)]));
}`,
      hint: 'Collect in a Map<String, int>: sums[kind] = (sums[kind] ?? 0) + cents. Then sort the entries: final c = b.value.compareTo(a.value); return c != 0 ? c : a.key.compareTo(b.key);',
      solution: dt`
List<(String, int, int)> totals(List<(String, int)> expenses) {
  final sums = <String, int>{};
  for (final (kind, cents) in expenses) {
    sums[kind] = (sums[kind] ?? 0) + cents;
  }
  final all = sums.values.fold<int>(0, (a, b) => a + b);
  final sorted = sums.entries.toList()
    ..sort((a, b) {
      final c = b.value.compareTo(a.value);
      return c != 0 ? c : a.key.compareTo(b.key);
    });
  return [for (final e in sorted) (e.key, e.value, (e.value * 100 / all).round())];
}

void main() {
  print(totals([('food', 1850), ('hotel', 10200), ('food', 150)]));
}`,
      tests: dt`
test('adds and sorts', () { expect(totals([('food', 1850), ('hotel', 10200), ('food', 150)]), [('hotel', 10200, 84), ('food', 2000, 16)]); });
test('equal ones by name', () { expect(totals([('b', 5), ('a', 5)]), [('a', 5, 50), ('b', 5, 50)]); });
test('nothing', () { expect(totals([]), []); });`
    }
  ],
  quiz: [
    { q: 'Why does the program count in cents with <code>int</code>?', options: ['It is shorter', '<code>double</code> cannot store most amounts exactly', '<code>double</code> is too small', 'For the output'], answer: 1, explain: '0.1 has no exact binary form.' },
    { q: 'Why is the rate kept in millionths?', options: ['Rates are always tiny', 'So that everything stays whole, and there is only one rounding', '<code>int.parse</code> needs that', 'To save memory'], answer: 1, explain: 'Each additional rounding could lose a cent.' },
    { q: 'What does <code>rates[code] ?? (throw …)</code> do?', options: ['It always throws', 'It gives the rate, or throws if there is none', 'It stores a rate', 'It does not compile'], answer: 1, explain: '<code>throw</code> is an expression in Dart and has the type <code>Never</code>.' },
    { q: 'Why do error messages name the number of the line?', options: ['For the tests only', 'So that a person can find and repair the mistake in the input', 'To sort the errors', 'Dart asks for it'], answer: 1, explain: '"Something is wrong" helps nobody.' }
  ],
  project: {
    id: 'bg-project',
    title: 'Capstone: The travel budget',
    instructions: `<p>Write <code>String report(String text)</code>. It takes the whole notebook and returns the whole report.</p>
      <ol><li>Lines: <code>budget AMOUNT CODE</code> (always the first one, and this is your home currency), <code>rate CODE NUMBER</code>, <code>day NUMBER</code>, and expenses: <code>KIND AMOUNT CODE</code> with any text behind them. Skip empty lines.</li><li>Convert each expense into your home currency right away and round to cents, as shown above. The home currency needs no rate.</li><li>The report: first one line for each day that has expenses, in the order in which they appear: <code>day 1: 120.50 EUR</code>. Then one line for each kind, as in milestone 2: <code>hotel 102.00 (63%)</code>. At the end <code>left: 337.08 EUR</code>. If you have spent too much, <code>over by: 12.00 EUR</code> instead.</li><li>If a line makes no sense, throw a <code>FormatException</code> with the message <code>line 3: cannot read "…"</code>, with the line as it stands. Empty lines count. If the rate for a currency is missing, the message is <code>line 4: no rate for SEK</code>.</li></ol>`,
    starter: dt`
String report(String text) {
  return '';
}

void main() {
  print(report('''
budget 500 EUR
rate NOK 0.085
day 1
hotel 1200 NOK Fjord Inn
food 18.50 EUR lunch at the harbour
day 2
train 499 NOK Oslo to Bergen
'''));
}`,
    hint: 'Go through text.split(\'\\n\').indexed. Keep a Map<String, int> rates with rates[home] = 1000000, so that home needs no special case. readNumber throws a FormatException without a line number: catch it and throw a new one with the number.',
    solution: dt`
int readNumber(String text, int digits) {
  final match = RegExp(r'^(\d+)(?:\.(\d+))?$').firstMatch(text);
  final fraction = match?[2] ?? '';
  if (match == null || fraction.length > digits) {
    throw FormatException('not a number: $text');
  }
  return int.parse(match[1]! + fraction.padRight(digits, '0'));
}

List<(String, int, int)> totals(List<(String, int)> expenses) {
  final sums = <String, int>{};
  for (final (kind, cents) in expenses) {
    sums[kind] = (sums[kind] ?? 0) + cents;
  }
  final all = sums.values.fold<int>(0, (a, b) => a + b);
  final sorted = sums.entries.toList()
    ..sort((a, b) {
      final c = b.value.compareTo(a.value);
      return c != 0 ? c : a.key.compareTo(b.key);
    });
  return [for (final e in sorted) (e.key, e.value, (e.value * 100 / all).round())];
}

String money(int cents) => '\${cents ~/ 100}.\${'\${cents % 100}'.padLeft(2, '0')}';

class Trip {
  int budget = 0;
  String? home;
  String day = '';
  final rates = <String, int>{};
  final days = <String, int>{};
  final expenses = <(String, int)>[];

  void read(String line) {
    switch (line.trim().split(RegExp(r'\s+'))) {
      case ['budget', final amount, final code] when home == null:
        budget = readNumber(amount, 2);
        home = code;
        rates[code] = 1000000;
      case _ when home == null:
        throw FormatException();
      case ['rate', final code, final rate]:
        rates[code] = readNumber(rate, 6);
      case ['day', final n]:
        day = n;
      case [final kind, final amount, final code, ...]:
        final cents = readNumber(amount, 2);
        final rate = rates[code] ?? (throw StateError('no rate for $code'));
        final own = (cents * rate + 500000) ~/ 1000000;
        expenses.add((kind, own));
        days[day] = (days[day] ?? 0) + own;
      default:
        throw FormatException();
    }
  }

  @override
  String toString() {
    final left = budget - days.values.fold<int>(0, (a, b) => a + b);
    return [
      for (final MapEntry(:key, :value) in days.entries) 'day $key: \${money(value)} $home',
      for (final (kind, cents, percent) in totals(expenses)) '$kind \${money(cents)} ($percent%)',
      left < 0 ? 'over by: \${money(-left)} $home' : 'left: \${money(left)} $home',
    ].join('\n');
  }
}

String report(String text) {
  final trip = Trip();
  for (final (i, line) in text.split('\n').indexed) {
    if (line.trim().isEmpty) continue;
    try {
      trip.read(line);
    } on StateError catch (e) {
      throw FormatException('line \${i + 1}: \${e.message}');
    } on FormatException {
      throw FormatException('line \${i + 1}: cannot read "$line"');
    }
  }
  return '$trip';
}

void main() {
  print(report('''
budget 500 EUR
rate NOK 0.085
day 1
hotel 1200 NOK Fjord Inn
food 18.50 EUR lunch at the harbour
day 2
train 499 NOK Oslo to Bergen
'''));
}`,
    tests: dt`
String complaint(String t) { try { report(t); } on FormatException catch (e) { return e.message; } return 'no complaint'; }
test('the example', () { expect(report('budget 500 EUR\nrate NOK 0.085\nday 1\nhotel 1200 NOK Fjord Inn\nfood 18.50 EUR lunch at the harbour\nday 2\ntrain 499 NOK Oslo to Bergen\n'), 'day 1: 120.50 EUR\nday 2: 42.42 EUR\nhotel 102.00 (63%)\ntrain 42.42 (26%)\nfood 18.50 (11%)\nleft: 337.08 EUR'); });
test('spent too much', () { expect(report('budget 10 EUR\nday 1\nfood 12.05 EUR'), 'day 1: 12.05 EUR\nfood 12.05 (100%)\nover by: 2.05 EUR'); });
test('nothing spent', () { expect(report('budget 10 SEK'), 'left: 10.00 SEK'); });
test('a line that makes no sense', () { expect(complaint('budget 10 EUR\n\nhello'), 'line 3: cannot read "hello"'); expect(complaint('budget 10 EUR\nday 1\nfood x EUR'), 'line 3: cannot read "food x EUR"'); expect(complaint('food 3 EUR'), 'line 1: cannot read "food 3 EUR"'); });
test('a rate is missing', () { expect(complaint('budget 10 EUR\nday 1\nfood 3 SEK'), 'line 3: no rate for SEK'); });`
  }
});
