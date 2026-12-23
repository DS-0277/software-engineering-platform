window.LESSONS.push({
  id: 'cli',
  title: 'Command-Line Tools',
  summary: 'Arguments, input, exit codes, and one file to give away.',
  sections: [
    {
      heading: 'A program for the terminal',
      html: `
        <p>Small tools are where Dart is especially pleasant: they start at once, and you can give them away as a single file. What you type behind the name arrives in <code>main</code> as a list of texts.</p>`,
      examples: [
        { code: dt`
void main(List<String> args) {
  print('\${args.length} arguments: $args');
  final city = args.isEmpty ? 'Oslo' : args.first;
  print('Trains to $city');
}
// ARGS: Bergen --late` }
      ]
    },
    {
      heading: 'Options',
      html: `
        <p><code>--to Bergen</code>, <code>-t Bergen</code>, <code>--late</code>: you could take that apart yourself. The package <code>args</code> does it better, and writes the help text too.</p>
        <p>For tools with many commands, such as <code>git add</code> and <code>git commit</code>, there is <code>CommandRunner</code> in the same package.</p>`,
      examples: [
        { noRun: true, code: dt`
import 'dart:io';
import 'package:args/args.dart';

void main(List<String> arguments) {
  final parser = ArgParser()
    ..addOption('to', abbr: 't', help: 'Only trains to this city')
    ..addFlag('late', negatable: false, help: 'Only late trains')
    ..addFlag('help', abbr: 'h', negatable: false);

  final ArgResults options;
  try {
    options = parser.parse(arguments);
  } on FormatException catch (e) {
    stderr.writeln('\${e.message}\n\n\${parser.usage}');
    exitCode = 64;
    return;
  }
  if (options.flag('help')) {
    print(parser.usage);
    return;
  }
  print('to \${options.option('to')}, late only: \${options.flag('late')}');
}` }
      ]
    },
    {
      heading: 'Asking and answering',
      html: `
        <p><code>stdin.readLineSync()</code> waits for a line. It gives you <code>null</code> when the input has ended, so always think of that. Results go to <code>stdout</code>, everything else, such as errors and progress, to <code>stderr</code>. Then a user can write <code>trains &gt; list.txt</code> and gets only the list.</p>`,
      examples: [
        { inputs: ["Bergen","2"], code: dt`
import 'dart:io';

void main() {
  stdout.write('Where to? ');
  final city = stdin.readLineSync() ?? '';
  stdout.write('How many? ');
  final count = int.tryParse(stdin.readLineSync() ?? '');
  if (count == null) {
    stderr.writeln('Please enter a number.');
    exitCode = 64;
    return;
  }
  print('$count tickets to $city');
}` }
      ]
    },
    {
      heading: 'Exit codes',
      html: `
        <p>A program ends with a number. <code>0</code> means: all is well. Everything else is an error. Scripts and build servers look only at this number, not at your text. Usual ones are 1 for "something went wrong" and 64 for "called in the wrong way".</p>
        <p>Set <code>exitCode = 1</code> and let <code>main</code> end normally. <code>exit(1)</code> stops at once: output may be cut off, and <code>finally</code> blocks do not run.</p>`
    },
    {
      heading: 'Build and give away',
      html: `
        <p>Whoever gets the file does not need to have Dart installed. It is built for the system you build on. With <code>--target-os=linux</code>, you can also build for Linux from a Mac or from Windows.</p>
        <p>If you write <code>executables:</code> in your <code>pubspec.yaml</code> and publish the package, others can install your tool with one command.</p>`,
      examples: [
        { noRun: true, lang: 'bash', code: dt`
dart run bin/trains.dart --to Oslo        # while developing
dart build cli                            # a folder with the finished program
dart compile exe bin/trains.dart          # only one file
dart install trains                       # install a tool from pub.dev` }
      ],
      tip: 'Keep <code>bin/</code> thin: read arguments, call something in <code>lib/</code>, print. Everything in <code>lib/</code> is easy to test.'
    }
  ],
  exercises: [
    {
      id: 'cl-options',
      title: 'Take the arguments apart',
      instructions: `<p>Write <code>({String? to, bool late}) parse(List&lt;String&gt; args)</code>. It understands <code>--to CITY</code>, <code>-t CITY</code> and <code>--late</code>. Everything else throws a <code>FormatException</code> with the text <code>unknown option: …</code>, and a missing city <code>--to needs a city</code>.</p>`,
      starter: dt`
({String? to, bool late}) parse(List<String> args) {
  return (to: null, late: false);
}

void main(List<String> args) {
  print(parse(args));
}
// ARGS: --late -t Bergen`,
      hint: 'for (var i = 0; i < args.length; i++) { switch (args[i]) { case \'--late\': late = true; case \'--to\' || \'-t\': if (i + 1 == args.length) throw …; to = args[++i]; default: throw … } }  Call the variable isLate, because late is a keyword.',
      solution: dt`
({String? to, bool late}) parse(List<String> args) {
  String? to;
  var isLate = false;
  for (var i = 0; i < args.length; i++) {
    switch (args[i]) {
      case '--late':
        isLate = true;
      case '--to' || '-t':
        if (i + 1 == args.length) throw FormatException('--to needs a city');
        to = args[++i];
      default:
        throw FormatException('unknown option: \${args[i]}');
    }
  }
  return (to: to, late: isLate);
}

void main(List<String> args) {
  print(parse(args));
}
// ARGS: --late -t Bergen`,
      tests: dt`
test('understands both forms', () { expect(parse(['--late', '-t', 'Bergen']), (to: 'Bergen', late: true)); expect(parse(['--to', 'Oslo']), (to: 'Oslo', late: false)); expect(parse([]), (to: null, late: false)); });
test('complains', () { String msg(List<String> a) { try { parse(a); } on FormatException catch (e) { return e.message; } return 'nothing'; } expect(msg(['--fast']), 'unknown option: --fast'); expect(msg(['--to']), '--to needs a city'); });`
    },
    {
      id: 'cl-sum',
      title: 'A tool that adds up',
      instructions: `<p>The program reads lines until the input ends. It adds up all numbers and prints <code>sum: …</code>. For each line that is not a number, it writes <code>skipped: …</code> to <code>stderr</code> and at the end sets <code>exitCode</code> to 1.</p>`,
      inputs: ["3","four","5"],
      starter: dt`
import 'dart:io';

void main() {
  final line = stdin.readLineSync();
  print('sum: $line');
}`,
      hint: 'String? line; while ((line = stdin.readLineSync()) != null) { … int.tryParse(line!) … }',
      solution: dt`
import 'dart:io';

void main() {
  var sum = 0;
  String? line;
  while ((line = stdin.readLineSync()) != null) {
    final n = int.tryParse(line!);
    if (n == null) {
      stderr.writeln('skipped: $line');
      exitCode = 1;
    } else {
      sum += n;
    }
  }
  print('sum: $sum');
}`,
      tests: dt`
import 'dart:io';
test('adds and skips', () { expectContains(output, 'sum: 8'); uses(r'stderr\.write', 'The skipped lines belong to stderr.'); expect(exitCode, 1); });
test('all well', () { exitCode = 0; expectContains(printed(main, '1\n2\n3'), 'sum: 6'); expect(exitCode, 0); });`
    }
  ],
  quiz: [
    { q: 'What does the exit code 0 mean?', options: ['An error', 'All is well', 'No output', 'The program is still running'], answer: 1, explain: 'Everything else counts as an error.' },
    { q: 'Where do error messages go?', options: ['To <code>stdout</code>', 'To <code>stderr</code>', 'Into the exit code', 'Into a file'], answer: 1, explain: 'So they do not get into the results that somebody passes on.' },
    { q: 'Why is <code>exitCode = 1</code> better than <code>exit(1)</code>?', options: ['It is shorter', 'The program ends in an orderly way: output is written and <code>finally</code> runs', '<code>exit</code> does not exist', 'It is not'], answer: 1, explain: '<code>exit</code> stops everything at once.' },
    { q: 'What does the user need for a program from <code>dart compile exe</code>?', options: ['The Dart SDK', 'A browser', 'Nothing but the file, on the right system', 'pub.dev'], answer: 2, explain: 'Everything the program needs is inside.' }
  ]
});
