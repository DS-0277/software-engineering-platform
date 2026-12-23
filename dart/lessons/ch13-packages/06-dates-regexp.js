window.LESSONS.push({
  id: 'dates-regexp',
  title: 'Dates, Durations and RegExp',
  summary: 'Calculate with time, and find patterns in text.',
  sections: [
    {
      heading: 'DateTime and Duration',
      html: `
        <p><code>DateTime</code> is a moment, <code>Duration</code> a length of time. A moment minus a moment gives a duration, a moment plus a duration gives a moment.</p>`,
      examples: [
        { code: dt`
void main() {
  final departure = DateTime(2026, 5, 1, 8, 15);
  final arrival = departure.add(Duration(hours: 6, minutes: 50));
  print(arrival);
  print(arrival.difference(departure).inMinutes);
  print(arrival.isAfter(departure));
  print(departure.weekday == DateTime.friday);
  print(Duration(minutes: 410));
}` }
      ]
    },
    {
      heading: 'Text into dates and back',
      html: `
        <p><code>DateTime.parse</code> reads the ISO form, <code>2026-05-01T08:15:00</code>. For other forms, and for the names of months in many languages, there is the package <code>intl</code> with <code>DateFormat</code>.</p>`,
      examples: [
        { code: dt`
void main() {
  final d = DateTime.parse('2026-05-01T08:15:00');
  String two(int n) => n.toString().padLeft(2, '0');
  print('\${two(d.day)}.\${two(d.month)}.\${d.year} \${two(d.hour)}:\${two(d.minute)}');
  print(DateTime.tryParse('next Friday'));
  print(d.toIso8601String());
}` }
      ]
    },
    {
      heading: 'Local time and UTC',
      html: `
        <p>A <code>DateTime</code> is either in the time zone of the computer or in UTC. Store and send times in <b>UTC</b>, and turn them into local time only for display. Between a night in March and the next, there are not always 24 hours. So count days with the calendar, not with hours.</p>`,
      examples: [
        { code: dt`
void main() {
  final utc = DateTime.utc(2026, 5, 1, 8, 15);
  print(utc.isUtc);
  print(utc);
  print(DateTime(2026, 1, 31 + 1));            // the calendar goes on by itself
  final tomorrow = DateTime(utc.year, utc.month, utc.day + 1);
  print(tomorrow.day);
}` }
      ]
    },
    {
      heading: 'RegExp',
      html: `
        <p>A <b>regular expression</b> describes a pattern of characters. Write it as a raw string, <code>r'…'</code>, so that <code>\\d</code> stays as it is. The most important pieces: - <code>\\d</code> a digit, <code>\\w</code> a letter, digit or <code>_</code>, <code>\\s</code> a space, <code>.</code> any character - <code>+</code> one or more, <code>*</code> any number, <code>?</code> perhaps, <code>{2}</code> exactly two - <code>[abc]</code> one of these, <code>^</code> the beginning, <code>$</code> the end - <code>( )</code> a group that you want to have, <code>(?&lt;name&gt; )</code> a group with a name</p>`,
      examples: [
        { code: dt`
void main() {
  final time = RegExp(r'(?<h>\d{1,2}):(?<m>\d{2})');
  final text = 'Departure 8:15, arrival 15:05';
  print(time.hasMatch(text));
  final first = time.firstMatch(text)!;
  print('\${first.namedGroup('h')} and \${first.namedGroup('m')}');
  print(time.allMatches(text).map((m) => m[0]).toList());
  print(text.replaceAll(RegExp(r'\d'), '#'));
}` }
      ]
    },
    {
      heading: 'Take apart and replace',
      html: `
        <p></p>`,
      examples: [
        { code: dt`
void main() {
  print('Oslo , Voss,Bergen'.split(RegExp(r'\s*,\s*')));
  print('2026-05-01'.replaceAllMapped(RegExp(r'(\d+)-(\d+)-(\d+)'), (m) => '\${m[3]}.\${m[2]}.\${m[1]}'));
  final plate = RegExp(r'^[A-Z]{2}\d{3}$');
  print(['OS123', 'os123', 'OS1234'].map(plate.hasMatch).toList());
}` }
      ],
      tip: 'If a regular expression becomes longer than one line, write a small function instead. For <code>contains</code>, <code>startsWith</code> and <code>split(\',\')</code> you do not need one at all.'
    }
  ],
  exercises: [
    {
      id: 'dr-duration',
      title: 'From 7:45 to 14:05',
      instructions: `<p>Complete <code>travelTime(String from, String to)</code>. Both are times such as <code>7:45</code>. Return the duration as text: <code>6h 20m</code>. If the arrival is earlier than the departure, it is on the next day.</p>`,
      starter: dt`
String travelTime(String from, String to) {
  return '';
}

void main() {
  print(travelTime('7:45', '14:05'));
}`,
      hint: 'Turn both into minutes. var d = b - a; if (d < 0) d += 24 * 60;',
      solution: dt`
int minutes(String time) {
  final [h, m] = time.split(':').map(int.parse).toList();
  return h * 60 + m;
}

String travelTime(String from, String to) {
  var d = minutes(to) - minutes(from);
  if (d < 0) d += 24 * 60;
  return '\${d ~/ 60}h \${d % 60}m';
}

void main() {
  print(travelTime('7:45', '14:05'));
}`,
      tests: dt`
test('the same day', () { expect(travelTime('7:45', '14:05'), '6h 20m'); expect(travelTime('8:00', '8:09'), '0h 9m'); });
test('through the night', () { expect(travelTime('23:30', '6:10'), '6h 40m'); });`
    },
    {
      id: 'dr-extract',
      title: 'Find the prices',
      instructions: `<p>Complete <code>prices(String text)</code>. It finds all amounts such as <code>€12.50</code> or <code>€7</code> and returns them in cents.</p>`,
      starter: dt`
List<int> prices(String text) {
  return [];
}

void main() {
  print(prices('Tea €3.50, cake €4, seat 12'));
}`,
      hint: 'RegExp(r\'€(\\d+)(?:\\.(\\d{2}))?\') and for each match m: int.parse(m[1]!) * 100 + int.parse(m[2] ?? \'0\')',
      solution: dt`
List<int> prices(String text) => [
  for (final m in RegExp(r'€(\d+)(?:\.(\d{2}))?').allMatches(text))
    int.parse(m[1]!) * 100 + int.parse(m[2] ?? '0'),
];

void main() {
  print(prices('Tea €3.50, cake €4, seat 12'));
}`,
      tests: dt`
test('with and without cents', () { expect(prices('Tea €3.50, cake €4, seat 12'), [350, 400]); expect(prices('€10.05'), [1005]); });
test('none', () { expect(prices('free, seat 12.50'), []); });`
    }
  ],
  quiz: [
    { q: 'What does <code>arrival.difference(departure)</code> give?', options: ['A <code>DateTime</code>', 'A <code>Duration</code>', 'An <code>int</code> with minutes', 'A text'], answer: 1, explain: 'With <code>inMinutes</code> you get the number.' },
    { q: 'In which form do you store times?', options: ['Local time', 'UTC', 'As text such as <code>8:15</code>', 'It does not matter'], answer: 1, explain: 'Local only for display.' },
    { q: 'Why the <code>r</code> in front of <code>r\'\\d+\'</code>?', options: ['<code>r</code> stands for RegExp', 'So that Dart leaves the backslash alone', 'It is faster', 'It ignores capitals'], answer: 1, explain: 'In a raw string, <code>\\</code> and <code>$</code> are ordinary characters.' },
    { q: 'What does <code>^[A-Z]{2}\\d{3}$</code> fit?', options: ['Any text with a letter', 'Exactly two capitals, followed by exactly three digits', 'Two digits and three letters', '<code>os123</code>'], answer: 1, explain: '<code>^</code> and <code>$</code> mark beginning and end.' }
  ]
});
