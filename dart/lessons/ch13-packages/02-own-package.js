window.LESSONS.push({
  id: 'own-package',
  title: 'A Package of Your Own',
  summary: 'Folders, a public side, and a private side.',
  sections: [
    {
      heading: 'Who lives where',
      html: `
        <p>A fixed layout, so that everybody finds their way around in every Dart project.</p>`,
      examples: [
        { noRun: true, lang: 'text', code: dt`
departures/
  bin/          programs that can be started: dart run
  lib/          code that others may import
    departures.dart      the front door
    src/                 private: details behind it
  test/         tests: files end in _test.dart
  example/      a small example for users
  pubspec.yaml
  README.md     CHANGELOG.md` }
      ]
    },
    {
      heading: 'The front door',
      html: `
        <p>Others should import <b>one</b> file. It contains hardly any code of its own, but says with <code>export</code> what is public. Everything in <code>lib/src</code> counts as private: you may change it at any time without breaking anybody's code.</p>
        <p>Here is a small package with three files, all in one window:</p>`,
      examples: [
        { noRun: true, code: dt`
// lib/departures.dart
export 'src/train.dart';
export 'src/timetable.dart' show Timetable;   // not the helpers in it` },
        { code: dt`
// === main.dart ===
import 'departures.dart';

void main() {
  final t = Timetable()..add(Train('Oslo', 495));
  print(t.next(400));
}
// === departures.dart ===
export 'train.dart';
export 'timetable.dart' show Timetable;
// === train.dart ===
class Train(final String city, final int minute) {
  String toString() => '$city at \${clock(minute)}';
}

String clock(int m) => '\${m ~/ 60}:\${(m % 60).toString().padLeft(2, '0')}';
// === timetable.dart ===
import 'train.dart';

class Timetable {
  final _trains = <Train>[];
  void add(Train t) => _trains.add(t);
  Train? next(int now) => sorted(_trains).where((t) => t.minute >= now).firstOrNull;
}

List<Train> sorted(List<Train> l) => [...l]..sort((a, b) => a.minute.compareTo(b.minute));` },
        { caption: 'What the front door does not show, nobody outside can use:', expectError: true, code: dt`
// === main.dart ===
import 'timetable.dart' show Timetable;

void main() {
  print(sorted([]));
}
// === timetable.dart ===
class Timetable {}
List<int> sorted(List<int> l) => l..sort();` }
      ]
    },
    {
      heading: 'Several packages in one place',
      html: `
        <p>In a larger project, several packages live side by side in one repository. A <b>workspace</b> lets them share one lock file and find each other directly. The main <code>pubspec.yaml</code> lists them, and each member writes <code>resolution: workspace</code>.</p>
        <p>For a package on your own disk or in Git, there are also <code>path:</code> and <code>git:</code> dependencies.</p>`,
      examples: [
        { noRun: true, lang: 'yaml', code: dt`
# the pubspec.yaml at the top
name: station_workspace
environment:
  sdk: ^3.14.0
workspace:
  - packages/core
  - packages/server` }
      ]
    },
    {
      heading: 'Publish',
      html: `
        <p><code>dart pub publish --dry-run</code> checks everything without publishing: the description, a licence, the changelog, the formatting. Think twice: a version that has been published stays there for ever, because others may already rely on it. Comments with <code>///</code> become the documentation of your package.</p>`,
      examples: [
        { code: dt`
/// The next train at or after [now], or \`null\` if the day is over.
///
/// \`\`\`dart
/// next([495, 610], 500); // 610
/// \`\`\`
int? next(List<int> minutes, int now) => minutes.where((m) => m >= now).firstOrNull;

void main() => print(next([495, 610], 500));` }
      ],
      tip: 'Keep the public side small. It is easy to show something later, and hard to take it away again.'
    }
  ],
  exercises: [
    {
      id: 'ow-door',
      title: 'Build a front door',
      instructions: `<p>There are three files. Complete <code>money.dart</code> so that <code>main.dart</code> sees <code>Money</code> and <code>parseMoney</code>, but not <code>digits</code>. Do not change the file <code>main.dart</code>.</p>`,
      starter: dt`
// === main.dart ===
import 'money.dart';

void main() {
  print(parseMoney('12.50') + Money(50));
}
// === money.dart ===

// === amount.dart ===
class Money(final int cents) {
  Money operator +(Money o) => Money(cents + o.cents);
  String toString() => '\${cents ~/ 100}.\${(cents % 100).toString().padLeft(2, '0')}';
}
// === parser.dart ===
import 'amount.dart';

String digits(String s) => s.replaceAll('.', '');
Money parseMoney(String s) => Money(int.parse(digits(s)));`,
      hint: 'export \'amount.dart\'; and export \'parser.dart\' show parseMoney;',
      solution: dt`
// === main.dart ===
import 'money.dart';

void main() {
  print(parseMoney('12.50') + Money(50));
}
// === money.dart ===
export 'amount.dart';
export 'parser.dart' show parseMoney;
// === amount.dart ===
class Money(final int cents) {
  Money operator +(Money o) => Money(cents + o.cents);
  String toString() => '\${cents ~/ 100}.\${(cents % 100).toString().padLeft(2, '0')}';
}
// === parser.dart ===
import 'amount.dart';

String digits(String s) => s.replaceAll('.', '');
Money parseMoney(String s) => Money(int.parse(digits(s)));`,
      tests: dt`
test('runs', () { expect(output.trim(), '13.00'); });
test('digits stays private', () { uses(r"export\s+'parser\.dart'\s+(show\s+parseMoney\s*;|hide\s+digits\s*;)", 'Show only parseMoney from parser.dart.'); uses(r"export\s+'amount\.dart'", 'Export amount.dart as well.'); });`
    },
    {
      id: 'ow-doc',
      title: 'Where does it belong?',
      instructions: `<p>Complete <code>folder(String what)</code>. It returns the folder for: <code>a command line program</code> (<code>bin</code>), <code>a public class</code> (<code>lib</code>), <code>a private helper</code> (<code>lib/src</code>), <code>a test</code> (<code>test</code>), <code>anything else</code> (<code>null</code>). Use a <code>switch</code> expression.</p>`,
      starter: dt`
String? folder(String what) => null;

void main() {
  print(folder('a test'));
}`,
      hint: 'switch (what) { \'a command line program\' => \'bin\', … _ => null }',
      solution: dt`
String? folder(String what) => switch (what) {
  'a command line program' => 'bin',
  'a public class' => 'lib',
  'a private helper' => 'lib/src',
  'a test' => 'test',
  _ => null,
};

void main() {
  print(folder('a test'));
}`,
      tests: dt`
test('all of them', () { expect(['a command line program', 'a public class', 'a private helper', 'a test', 'a cake'].map(folder).toList(), ['bin', 'lib', 'lib/src', 'test', null]); });`
    }
  ],
  quiz: [
    { q: 'What belongs in <code>lib/src</code>?', options: ['Tests', 'Code that others should not import directly', 'The start of the program', 'Pictures'], answer: 1, explain: 'Details that may change.' },
    { q: 'What does <code>export \'src/train.dart\';</code> do?', options: ['It copies the file', 'Whoever imports this file also gets the public names from <code>train.dart</code>', 'It sends the file to pub.dev', 'It makes the file private'], answer: 1, explain: 'That is how a front door is built.' },
    { q: 'What does <code>dart pub publish --dry-run</code> do?', options: ['It publishes a test version', 'It checks everything and publishes nothing', 'It deletes the package', 'It runs the tests'], answer: 1, explain: 'A dress rehearsal.' },
    { q: 'What is a workspace good for?', options: ['For more memory', 'Several packages in one repository share their versions and find each other', 'For publishing', 'For private classes'], answer: 1, explain: 'One lock file for all.' }
  ]
});
