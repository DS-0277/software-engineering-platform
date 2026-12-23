window.LESSONS.push({
  id: 'json',
  title: 'JSON',
  summary: 'From text to objects and back again.',
  sections: [
    {
      heading: 'What is JSON?',
      html: `
        <p>JSON is the usual language between programs: text with objects <code>{}</code>, lists <code>[]</code>, strings, numbers, <code>true</code>, <code>false</code> and <code>null</code>. <code>dart:convert</code> turns it into maps and lists, and back.</p>`,
      examples: [
        { code: dt`
import 'dart:convert';

void main() {
  final text = '{"name": "Comet", "stops": ["Oslo", "Voss"], "late": null}';
  final data = jsonDecode(text) as Map<String, dynamic>;
  print(data['stops'][1]);
  print(jsonEncode({'ok': true, 'n': [1, 2]}));
}` },
        { expectError: true, code: dt`
import 'dart:convert';

void main() {
  print(jsonDecode('{name: Comet}'));
}` }
      ]
    },
    {
      heading: 'Into your own class',
      html: `
        <p>A map with <code>dynamic</code> helps nobody for long: no checks, no suggestions, and a typo in a key gives <code>null</code>. So turn it into an object right at the border. By custom, the constructor is called <code>fromJson</code> and the method <code>toJson</code>.</p>
        <p><code>jsonEncode</code> calls <code>toJson</code> by itself. For nested lists of objects too.</p>`,
      examples: [
        { code: dt`
import 'dart:convert';

class Train(final String name, final int platform, final List<String> stops) {
  factory Train.fromJson(Map<String, dynamic> j) => Train(
    j['name'] as String,
    j['platform'] as int,
    List<String>.from(j['stops'] as List),
  );

  Map<String, dynamic> toJson() => {'name': name, 'platform': platform, 'stops': stops};
}

void main() {
  final t = Train.fromJson(jsonDecode('{"name":"Comet","platform":4,"stops":["Oslo"]}'));
  print('\${t.name} from \${t.platform}');
  print(jsonEncode(t));
}` }
      ]
    },
    {
      heading: 'Check with a pattern',
      html: `
        <p>What if something is missing or has the wrong type? With <code>as</code> you get an obscure <code>TypeError</code>. A pattern checks everything at once and lets you decide what then happens.</p>`,
      examples: [
        { code: dt`
import 'dart:convert';

class Train(final String name, final int platform);

Train readTrain(Object? json) => switch (json) {
  {'name': String name, 'platform': int platform} => Train(name, platform),
  _ => throw FormatException('not a train: $json'),
};

void main() {
  print(readTrain(jsonDecode('{"name":"Owl","platform":7,"new":1}')).platform);
  try {
    readTrain(jsonDecode('{"name":"Owl"}'));
  } on FormatException catch (e) {
    print(e.message);
  }
}` }
      ]
    },
    {
      heading: 'Lists of objects',
      html: `
        <p></p>`,
      examples: [
        { code: dt`
import 'dart:convert';

class Stop(final String city, final int minute) {
  factory Stop.fromJson(Map<String, dynamic> j) => Stop(j['city'] as String, j['minute'] as int);
}

void main() {
  final text = '[{"city":"Oslo","minute":495},{"city":"Voss","minute":605}]';
  final stops = [
    for (final j in jsonDecode(text) as List) Stop.fromJson(j as Map<String, dynamic>),
  ];
  print(stops.map((s) => s.city).join(' - '));
}` }
      ]
    },
    {
      heading: 'What JSON does not know',
      html: `
        <ul><li><b>Dates</b>: send them as text with <code>toIso8601String()</code> and read them with <code>DateTime.parse</code>.</li><li><b>Enums</b>: send <code>value.name</code>, read with <code>Signal.values.byName(text)</code>.</li><li><b>int or double</b>: <code>2.0</code> may arrive as <code>2</code>. So read numbers with a fraction with <code>(j['price'] as num).toDouble()</code>.</li><li><b>Keys</b> are always text.</li></ul>`,
      examples: [
        { code: dt`
import 'dart:convert';

enum Signal { stop, go }

void main() {
  print(jsonEncode({'at': DateTime.utc(2026, 5, 1, 8, 15).toIso8601String(), 'signal': Signal.go.name}));
  print(Signal.values.byName('stop').index);
  print(JsonEncoder.withIndent('  ').convert({'a': 1}));
}` }
      ],
      tip: 'Do the conversion in one place, at the edge of your program. Behind it, everything works with real objects.'
    }
  ],
  exercises: [
    {
      id: 'js-ticket',
      title: 'A ticket there and back',
      instructions: `<p>Write the class <code>Ticket</code> with <code>city</code> (String), <code>cents</code> (int) and <code>note</code> (String?, may be missing). Add <code>Ticket.fromJson</code> and <code>toJson</code>. In <code>toJson</code>, <code>note</code> is left out if it is null.</p>`,
      starter: dt`
import 'dart:convert';

void main() {
  // print(jsonEncode(Ticket.fromJson(jsonDecode('{"city":"Oslo","cents":4000}'))));
}`,
      hint: 'In toJson: {\'city\': city, \'cents\': cents, \'note\': ?note}',
      solution: dt`
import 'dart:convert';

class Ticket(final String city, final int cents, [final String? note]) {
  factory Ticket.fromJson(Map<String, dynamic> j) =>
      Ticket(j['city'] as String, j['cents'] as int, j['note'] as String?);

  Map<String, dynamic> toJson() => {'city': city, 'cents': cents, 'note': ?note};
}

void main() {
  print(jsonEncode(Ticket.fromJson(jsonDecode('{"city":"Oslo","cents":4000}'))));
}`,
      tests: dt`
import 'dart:convert';
test('reads', () { final t = Ticket.fromJson({'city': 'Oslo', 'cents': 4000, 'note': 'window'}); expect([t.city, t.cents, t.note], ['Oslo', 4000, 'window']); });
test('there and back', () { for (final s in ['{"city":"Oslo","cents":4000}', '{"city":"Voss","cents":1,"note":"x"}']) { expect(jsonDecode(jsonEncode(Ticket.fromJson(jsonDecode(s)))), jsonDecode(s)); } });`
    },
    {
      id: 'js-safe',
      title: 'Only the good ones',
      instructions: `<p>Complete <code>readStops(String text)</code>. The text should be a JSON list of objects with <code>city</code> (String) and <code>minute</code> (int). Return the cities of all entries that fit, sorted by minute. For broken JSON, or something that is no list, return <code>[]</code>.</p>`,
      starter: dt`
import 'dart:convert';

List<String> readStops(String text) {
  return [];
}

void main() {
  print(readStops('[{"city":"Voss","minute":605},{"city":"Oslo","minute":495},{"x":1}]'));
}`,
      hint: 'try { jsonDecode } on FormatException { return []; }, then a loop with if (x case {\'city\': String c, \'minute\': int m})',
      solution: dt`
import 'dart:convert';

List<String> readStops(String text) {
  final Object? data;
  try {
    data = jsonDecode(text);
  } on FormatException {
    return [];
  }
  if (data is! List) return [];
  final stops = [
    for (final x in data)
      if (x case {'city': String city, 'minute': int minute}) (city, minute),
  ]..sort((a, b) => a.$2.compareTo(b.$2));
  return [for (final (city, _) in stops) city];
}

void main() {
  print(readStops('[{"city":"Voss","minute":605},{"city":"Oslo","minute":495},{"x":1}]'));
}`,
      tests: dt`
test('sorted, without the bad one', () { expect(readStops('[{"city":"Voss","minute":605},{"city":"Oslo","minute":495},{"x":1},{"city":"X","minute":"1"}]'), ['Oslo', 'Voss']); });
test('broken', () { expect([readStops('nope'), readStops('{"a":1}'), readStops('[]')], [[], [], []]); });`
    }
  ],
  quiz: [
    { q: 'What does <code>jsonDecode</code> return for an object?', options: ['An object of your class', 'A <code>Map&lt;String, dynamic&gt;</code>', 'A record', 'A text'], answer: 1, explain: 'Turning it into your class is your job, or that of a generator.' },
    { q: 'What does <code>jsonEncode(train)</code> need?', options: ['Nothing', 'A method <code>toJson</code> in the class', 'A method <code>toString</code>', 'A <code>const</code> constructor'], answer: 1, explain: 'It is called automatically.' },
    { q: 'A price arrives sometimes as <code>2.5</code> and sometimes as <code>2</code>. How do you read it?', options: ['<code>j[\'price\'] as double</code>', '<code>(j[\'price\'] as num).toDouble()</code>', '<code>double.parse(j[\'price\'])</code>', '<code>j[\'price\'] as int</code>'], answer: 1, explain: '<code>2</code> is an <code>int</code>, and <code>as double</code> would fail.' },
    { q: 'How do you send a <code>DateTime</code> in JSON?', options: ['<code>jsonEncode</code> does it by itself', 'As text, with <code>toIso8601String()</code>', 'Not at all', 'As a list'], answer: 1, explain: 'And back with <code>DateTime.parse</code>.' }
  ]
});
