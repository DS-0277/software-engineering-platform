window.LESSONS.push({
  id: 'codegen',
  title: 'Code Generation',
  summary: 'Let a tool write the boring part.',
  sections: [
    {
      heading: 'Always the same code',
      html: `
        <p><code>fromJson</code>, <code>toJson</code>, <code>==</code>, <code>hashCode</code>, <code>copyWith</code>: for thirty classes that is a lot of typing, and one forgotten field is a bug. A <b>generator</b> reads your class and writes the code for you, into a second file. Dart has no reflection at run time for this, because then programs could not be made so small. So it happens before.</p>`
    },
    {
      heading: 'json_serializable',
      html: `
        <p>You write the class and an annotation. Everything with <code>_$</code> comes from the generator.</p>`,
      examples: [
        { noRun: true, code: dt`
// train.dart
import 'package:json_annotation/json_annotation.dart';

part 'train.g.dart';                       // this file will be generated

@JsonSerializable()
class Train {
  final String name;
  @JsonKey(name: 'platform_no')            // called differently in the JSON
  final int platform;
  final DateTime departure;

  Train(this.name, this.platform, this.departure);

  factory Train.fromJson(Map<String, dynamic> json) => _$TrainFromJson(json);
  Map<String, dynamic> toJson() => _$TrainToJson(this);
}` },
        { noRun: true, lang: 'bash', code: dt`
dart pub add json_annotation dev:json_serializable dev:build_runner
dart run build_runner build      # once
dart run build_runner watch      # again after every change` }
      ]
    },
    {
      heading: 'What comes out',
      html: `
        <p>Quite normal code that you can read. Here is a shortened version, and it runs:</p>`,
      examples: [
        { code: dt`
import 'dart:convert';

class Train {
  final String name;
  final int platform;
  final DateTime departure;
  Train(this.name, this.platform, this.departure);
}

// what the generator writes into train.g.dart
Train _$TrainFromJson(Map<String, dynamic> json) => Train(
  json['name'] as String,
  (json['platform_no'] as num).toInt(),
  DateTime.parse(json['departure'] as String),
);

void main() {
  final t = _$TrainFromJson(jsonDecode('{"name":"Comet","platform_no":4,"departure":"2026-05-01T08:15:00"}'));
  print('\${t.name} \${t.platform} \${t.departure.hour}');
}` }
      ]
    },
    {
      heading: 'Other generators',
      html: `
        <ul><li><b>freezed</b>: unchangeable classes with <code>copyWith</code>, <code>==</code> and JSON.</li><li><b>mockito</b>: stand-ins for tests.</li><li><b>drift</b>: typed access to a database.</li><li><b>ffigen</b>: Dart code for libraries written in C (lesson 15.4).</li></ul>`
    },
    {
      heading: 'Is it worth it?',
      html: `
        <p>Generated code is quick to create, but it is an extra step that everybody in the team must know. With primary constructors, records and patterns, modern Dart needs it less often than before. For three small classes, write the code yourself. From about ten classes, a generator saves time and mistakes.</p>
        <p>Should <code>.g.dart</code> files go into Git? Both are usual. With them, a checkout runs right away. Without them, the history stays clean, and the build server has to generate.</p>`,
      tip: 'Never change a <code>.g.dart</code> file by hand. At the next run, everything is overwritten.'
    }
  ],
  exercises: [
    {
      id: 'cg-copy',
      title: 'What would a generator write?',
      instructions: `<p>Write <code>copyWith</code> for <code>Trip</code> by hand: every field may be given, the others stay as they are. (Do not worry about setting <code>note</code> back to null.)</p>`,
      starter: dt`
class Trip(final String city, final int seats, {final String? note}) {
}

void main() {
  final t = Trip('Oslo', 2, note: 'window');
  print(t.city);
}`,
      hint: 'Trip copyWith({String? city, int? seats, String? note}) => Trip(city ?? this.city, …)',
      solution: dt`
class Trip(final String city, final int seats, {final String? note}) {
  Trip copyWith({String? city, int? seats, String? note}) =>
      Trip(city ?? this.city, seats ?? this.seats, note: note ?? this.note);
}

void main() {
  final t = Trip('Oslo', 2, note: 'window');
  final u = t.copyWith(seats: 3);
  print('\${u.city} \${u.seats} \${u.note}');
}`,
      tests: dt`
test('one field', () { final t = Trip('Oslo', 2, note: 'window'), u = t.copyWith(seats: 3); expect([u.city, u.seats, u.note], ['Oslo', 3, 'window']); expect(t.seats, 2); });
test('all and none', () { final t = Trip('Oslo', 2); final u = t.copyWith(city: 'Voss', seats: 1, note: 'x'), v = t.copyWith(); expect([u.city, u.seats, u.note, v.city, v.seats, v.note], ['Voss', 1, 'x', 'Oslo', 2, null]); });`
    },
    {
      id: 'cg-gen',
      title: 'A tiny generator',
      instructions: `<p>Write your own generator! <code>generate(String name, Map&lt;String, String&gt; fields)</code> returns the text of a <code>toJson</code> function in exactly this form: <code>Map&lt;String, dynamic&gt; _$TrainToJson(Train t) =&gt; {'name': t.name, 'platform': t.platform};</code></p>`,
      starter: dt`
String generate(String name, Map<String, String> fields) {
  return '';
}

void main() {
  print(generate('Train', {'name': 'String', 'platform': 'int'}));
}`,
      hint: 'The entries: fields.keys.map((f) => "\'$f\': t.$f").join(\', \'). A dollar sign in a text is written \\$, and braces are ordinary characters.',
      solution: dt`
String generate(String name, Map<String, String> fields) {
  final entries = fields.keys.map((f) => "'$f': t.$f").join(', ');
  return 'Map<String, dynamic> _\$\${name}ToJson($name t) => {$entries};';
}

void main() {
  print(generate('Train', {'name': 'String', 'platform': 'int'}));
}`,
      tests: dt`
test('exactly', () { expect(generate('Train', {'name': 'String', 'platform': 'int'}), r"Map<String, dynamic> _$TrainToJson(Train t) => {'name': t.name, 'platform': t.platform};"); });
test('another class', () { expect(generate('Stop', {'city': 'String'}), r"Map<String, dynamic> _$StopToJson(Stop t) => {'city': t.city};"); });`
    }
  ],
  quiz: [
    { q: 'When does a Dart code generator run?', options: ['While the program is running', 'Before compiling, by a command such as <code>build_runner build</code>', 'In the browser', 'On pub.dev'], answer: 1, explain: 'The result is normal Dart code in a second file.' },
    { q: 'What does the ending <code>.g.dart</code> say?', options: ['Good code', 'The file was generated, do not edit it', 'It belongs to Google', 'It is a global file'], answer: 1, explain: 'It is overwritten at the next run.' },
    { q: 'Why does Dart not simply read the fields at run time?', options: ['It is forbidden', 'Then unused code could not be left out, and programs would be larger', 'It has too many types', 'It does'], answer: 1, explain: 'Small programs were more important to Dart.' },
    { q: 'When is a generator worth it?', options: ['Always', 'With many classes and repetitive code', 'Only for games', 'Never'], answer: 1, explain: 'For three small classes, writing by hand is quicker.' }
  ]
});
