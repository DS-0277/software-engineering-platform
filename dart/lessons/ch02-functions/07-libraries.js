window.LESSONS.push({
  id: 'libraries',
  title: 'Libraries, Imports and Privacy',
  summary: 'Every file is a library: how to bring one in, and how a single underscore keeps things private.',
  sections: [
    {
      heading: 'Every file is a library',
      html: `
        <p>In Dart, each file is a <b>library</b> of its own. To use what another one offers, you import it at the top of your file. Three kinds of addresses exist:</p>
        <ul><li><code>dart:math</code>: comes with Dart.</li><li><code>package:http/http.dart</code>: from a package (Chapter 13).</li><li><code>tickets.dart</code>: a file of your own, relative to this one.</li></ul>
        <p><code>dart:core</code> is always there. That is where <code>print</code>, <code>int</code> and <code>List</code> come from.</p>`,
      examples: [
        { code: dt`
import 'dart:math';

void main() {
  print(max(3, 8));
  print(sqrt(2).toStringAsFixed(3));
  final dice = Random(7);           // the same seed gives the same numbers
  final n = dice.nextInt(6) + 1;
  print(n >= 1 && n <= 6);
}` }
      ]
    },
    {
      heading: 'Your own files',
      html: `
        <p>In this course, a line with <code>=== name.dart ===</code> starts another file. On your computer these would really be two files.</p>`,
      examples: [
        { code: dt`
import 'tickets.dart';

void main() {
  print(priceFor(10));
  print(priceFor(40));
}

// === tickets.dart ===
const full = 40;

int priceFor(int age) => age < 16 ? full ~/ 2 : full;` }
      ]
    },
    {
      heading: 'The underscore means private',
      html: `
        <p>There is no <code>public</code>, <code>private</code> or <code>protected</code> in Dart. A name that begins with <code>_</code> is visible only inside its own library, that is, its own file. This works for functions, variables, classes and everything inside classes.</p>
        <p>Notice what that means: two classes in the <b>same</b> file can see each other's private parts. The border is the file, not the class.</p>`,
      examples: [
        { caption: 'The other file has a _secret. From here it does not exist:', expectError: true, code: dt`
import 'safe.dart';

void main() {
  print(open('1234'));
  print(_code);
}

// === safe.dart ===
const _code = '1234';

String open(String code) => code == _code ? 'open' : 'closed';` }
      ]
    },
    {
      heading: 'Choosing names: show, hide, as',
      html: `
        <p>Two libraries may use the same name. Then you decide:</p>
        <ul><li><code>show</code> takes only the names you list.</li><li><code>hide</code> takes all but those.</li><li><code>as</code> puts a prefix in front of everything.</li></ul>`,
      examples: [
        { code: dt`
import 'dart:math' as math;
import 'dart:math' show pi;

int max(int a, int b) => a > b ? a : b;      // my own max

void main() {
  print(max(1, 2));
  print(math.max(1.5, 2.5));
  print(pi.toStringAsFixed(2));
}` }
      ],
      tip: 'Unused imports are harmless, but the analyzer marks them. <code>dart fix --apply</code> removes them all.'
    },
    {
      heading: 'Passing things on',
      html: `
        <p>With <code>export</code>, a library offers what it got from another. Packages use this for one tidy entrance: a single file that exports the few things users need, while the rest stays inside.</p>
        <p>You may also meet <code>part</code> and <code>part of</code>. They split <b>one</b> library over several files, which then share their private names. Tools that write code for you use this (Chapter 13).</p>`,
      examples: [
        { code: dt`
import 'station.dart';

void main() {
  print(greeting('Ada'));
  print(platforms);
}

// === station.dart ===
export 'words.dart' show greeting;

const platforms = 4;

// === words.dart ===
String greeting(String name) => 'Welcome, $name';
String secretGreeting() => 'psst';` }
      ]
    }
  ],
  exercises: [
    {
      id: 'li-hide',
      title: 'Hide the inside',
      instructions: `<p>In <code>counter.dart</code>, everybody can set the count to any number they like. Make the variable private, and add a function <code>current</code> that returns it. <code>main</code> then prints <code>2</code>.</p>`,
      starter: dt`
import 'counter.dart';

void main() {
  push();
  push();
  print(count);
}

// === counter.dart ===
int count = 0;

void push() => count++;`,
      hint: 'Rename count to _count everywhere in counter.dart, add int current() => _count; and call current() in main.',
      solution: dt`
import 'counter.dart';

void main() {
  push();
  push();
  print(current());
}

// === counter.dart ===
int _count = 0;

void push() => _count++;
int current() => _count;`,
      tests: dt`
test('prints 2', () { expect(output, '2'); });
test('the count is private', () { uses(r'int\s+_\w+\s*=\s*0', 'Start its name with an underscore.'); });
test('there is a function current', () { uses(r'current\s*\(\s*\)', 'Offer int current().'); });`
    },
    {
      id: 'li-prefix',
      title: 'Two with the same name',
      instructions: `<p>Both libraries offer <code>label</code>. Import <code>trains.dart</code> with the prefix <code>trains</code>, and print <code>trains.label(4)</code> on the first line and <code>label(4)</code> from <code>buses.dart</code> on the second.</p>`,
      starter: dt`
import 'trains.dart';
import 'buses.dart';

void main() {
  print(label(4));
}

// === trains.dart ===
String label(int n) => 'Train $n';

// === buses.dart ===
String label(int n) => 'Bus $n';`,
      hint: 'import \'trains.dart\' as trains;',
      solution: dt`
import 'trains.dart' as trains;
import 'buses.dart';

void main() {
  print(trains.label(4));
  print(label(4));
}

// === trains.dart ===
String label(int n) => 'Train $n';

// === buses.dart ===
String label(int n) => 'Bus $n';`,
      tests: dt`
test('both lines', () { expect(output, 'Train 4\nBus 4'); });
test('with a prefix', () { uses(r"as\s+trains", "import 'trains.dart' as trains;"); });`
    }
  ],
  quiz: [
    { q: 'Who can see a name that starts with an underscore?', options: ['Only the class it is in', 'Everything in the same library, normally the same file', 'The whole package', 'Nobody'], answer: 1, explain: 'Privacy in Dart is about files, not classes.' },
    { q: 'Which line imports only <code>max</code> from <code>dart:math</code>?', options: ['<code>import \'dart:math\' as max;</code>', '<code>import \'dart:math\' show max;</code>', '<code>import \'dart:math\' hide max;</code>', '<code>import max from \'dart:math\';</code>'], answer: 1, explain: '<code>show</code> lists what you want, <code>hide</code> what you do not want.' },
    { q: 'Why do you never import <code>dart:core</code>?', options: ['It is private', 'It is always imported for you', 'It is not a library', 'It only works in Flutter'], answer: 1, explain: '<code>print</code>, <code>int</code>, <code>String</code> and <code>List</code> come from there.' },
    { q: 'What does <code>export</code> do?', options: ['It makes a program file', 'It makes everything public', 'It passes on names from another library', 'It imports faster'], answer: 2, explain: 'Packages use it to offer one tidy entrance.' }
  ]
});
