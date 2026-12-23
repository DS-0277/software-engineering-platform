window.LESSONS.push({
  id: 'pub',
  title: 'pub and pubspec.yaml',
  summary: 'Use what others have already built, and keep it under control.',
  sections: [
    {
      heading: 'A package is a folder',
      html: `
        <p>Every Dart project is a <b>package</b>: a folder with a file called <code>pubspec.yaml</code>. It says what the project is called, which Dart it needs and which other packages it uses. <code>dart create my_app</code> sets one up for you.</p>`,
      examples: [
        { noRun: true, lang: 'yaml', code: dt`
name: departures
description: Shows the next trains.
version: 1.2.0

environment:
  sdk: ^3.14.0

dependencies:
  http: ^1.7.0        # needed when the program runs

dev_dependencies:
  lints: ^6.1.0       # needed only while developing
  test: ^1.34.0` }
      ]
    },
    {
      heading: 'Get them',
      html: `
        <p>Packages come from <a href="https://pub.dev" target="_blank" rel="noopener">pub.dev</a>. You can write them into the file by hand, or let the tool do it.</p>
        <p>Then import it and use it. <code>package:</code> stands for the <code>lib</code> folder of that package.</p>`,
      examples: [
        { noRun: true, lang: 'bash', code: dt`
dart pub add http          # find, write down and fetch
dart pub add dev:test      # only for development
dart pub get               # fetch everything that is in the file
dart pub outdated          # is there something newer?
dart pub upgrade           # take the newest that is allowed
dart pub remove http` },
        { code: dt`
import 'package:http/http.dart' as http;

void main() async {
  final answer = await http.get(Uri.parse('https://station.example/trains/1'));
  print(answer.statusCode);
}` }
      ]
    },
    {
      heading: 'What does ^1.7.0 mean?',
      html: `
        <p>Versions have three numbers: <b>major.minor.patch</b>. A new major number may break your code, a new minor number brings something new, a patch repairs. <code>^1.7.0</code> therefore allows everything from 1.7.0 up to, but not including, 2.0.0. Before 1.0 it is stricter: <code>^0.20.3</code> only goes up to 0.21.0.</p>`,
      examples: [
        { code: dt`
(int, int, int) parse(String v) {
  final [a, b, c] = v.split('.').map(int.parse).toList();
  return (a, b, c);
}

bool allows(String caret, String version) {
  final (a, b, c) = parse(caret.substring(1));
  final (x, y, z) = parse(version);
  if (x != a || (a == 0 && y != b)) return false;
  return y > b || (y == b && z >= c);
}

void main() {
  for (final v in ['1.6.9', '1.7.0', '1.9.3', '2.0.0']) {
    print('^1.7.0 and $v: \${allows('^1.7.0', v)}');
  }
}` }
      ]
    },
    {
      heading: 'The lock file',
      html: `
        <p><code>pub get</code> looks for versions that fit together and writes the result into <code>pubspec.lock</code>. In an <b>app</b>, this file belongs in Git: then everybody in the team, and the server too, gets exactly the same versions. In a package that you publish, leave it out.</p>
        <p>Only one version of each package can be in a program. If two of your packages want different ones, pub says so and explains why.</p>`
    },
    {
      heading: 'Choose with care',
      html: `
        <p>Before you add a package, look at its page on pub.dev: When was the last update? How many points and likes? Who is behind it (a verified publisher)? How many other packages does it bring along? For ten lines of code you do not need one.</p>`,
      tip: '<code>dart install &lt;package&gt;</code> installs command line tools for your whole computer. It replaces the older <code>dart pub global activate</code>.'
    }
  ],
  exercises: [
    {
      id: 'pb-newer',
      title: 'Which one is newer?',
      instructions: `<p>Write <code>compareVersions(String a, String b)</code>. It returns a negative number if <code>a</code> is older, 0 if they are equal, a positive one if <code>a</code> is newer. Careful: <code>1.10.0</code> is newer than <code>1.9.0</code>.</p>`,
      starter: dt`
int compareVersions(String a, String b) {
  return a.compareTo(b);
}

void main() {
  print(compareVersions('1.10.0', '1.9.0'));
}`,
      hint: 'Split at the dots, turn the parts into numbers and compare them one after the other. The first difference decides.',
      solution: dt`
int compareVersions(String a, String b) {
  final x = a.split('.').map(int.parse).toList(), y = b.split('.').map(int.parse).toList();
  for (var i = 0; i < 3; i++) {
    if (x[i] != y[i]) return x[i].compareTo(y[i]);
  }
  return 0;
}

void main() {
  print(compareVersions('1.10.0', '1.9.0'));
}`,
      tests: dt`
test('ten is more than nine', () { expectTrue(compareVersions('1.10.0', '1.9.0') > 0); expectTrue(compareVersions('1.9.0', '1.10.0') < 0); });
test('all positions', () { expect(compareVersions('2.0.1', '2.0.1'), 0); expectTrue(compareVersions('2.0.0', '1.99.99') > 0); expectTrue(compareVersions('1.0.1', '1.0.2') < 0); });`
    },
    {
      id: 'pb-best',
      title: 'Choose a version',
      instructions: `<p>Complete <code>best</code>. From the published versions it returns the newest one allowed by a caret such as <code>^1.7.0</code> (major number 1 or higher), or <code>null</code>.</p>`,
      starter: dt`
String? best(String caret, List<String> published) {
  return published.last;
}

void main() {
  print(best('^1.7.0', ['1.6.0', '1.7.2', '1.12.0', '2.0.0']));
}`,
      hint: 'Turn each version into one number, such as major * 1000000 + minor * 1000 + patch. Then: same major, not smaller than the caret, and the largest wins.',
      solution: dt`
int number(String v) => v.split('.').map(int.parse).fold(0, (sum, n) => sum * 1000 + n);

String? best(String caret, List<String> published) {
  final least = caret.substring(1), major = least.split('.').first;
  final fitting = published
      .where((v) => v.split('.').first == major && number(v) >= number(least))
      .toList()
    ..sort((a, b) => number(a).compareTo(number(b)));
  return fitting.lastOrNull;
}

void main() {
  print(best('^1.7.0', ['1.6.0', '1.7.2', '1.12.0', '2.0.0']));
}`,
      tests: dt`
test('the newest that is allowed', () { expect(best('^1.7.0', ['1.6.0', '1.7.2', '1.12.0', '2.0.0']), '1.12.0'); expect(best('^1.7.0', ['1.12.0', '1.7.2']), '1.12.0'); });
test('none', () { expect(best('^3.0.0', ['1.6.0', '2.9.9']), null); });`
    }
  ],
  quiz: [
    { q: 'What does <code>^1.7.0</code> allow?', options: ['Only 1.7.0', 'From 1.7.0 up to, but not including, 2.0.0', 'Any version from 1.7.0 on', '1.7.0 up to 1.8.0'], answer: 1, explain: 'A new major number may break your code.' },
    { q: 'Where does the package <code>test</code> belong?', options: ['Under <code>dependencies</code>', 'Under <code>dev_dependencies</code>', 'In <code>lib</code>', 'Nowhere, it is built in'], answer: 1, explain: 'It is needed only while developing.' },
    { q: 'What is <code>pubspec.lock</code> for?', options: ['It protects the project with a password', 'It records the exact versions, so that everyone gets the same', 'It lists all files', 'It forbids updates'], answer: 1, explain: 'In apps it belongs in Git.' },
    { q: 'What does the last number in 1.7.<b>3</b> stand for?', options: ['New functions', 'A repair without other changes', 'A break with the past', 'The number of authors'], answer: 1, explain: 'major.minor.patch' }
  ]
});
