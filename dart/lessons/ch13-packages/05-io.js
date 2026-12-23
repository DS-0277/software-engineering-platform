window.LESSONS.push({
  id: 'io',
  title: 'Files and Folders with dart:io',
  summary: 'Read, write, and walk through folders.',
  sections: [
    {
      heading: 'Whole files',
      html: `
        <p><code>dart:io</code> talks to the operating system: files, folders, processes, network. It works in command line programs, on servers and in apps, but not on the web. (Here in the course you get a small disk in memory.)</p>
        <p>Each of these methods also exists with <code>Sync</code> at the end, such as <code>readAsStringSync</code>. In a small script, that is fine. In a server or an app it would block the only track.</p>`,
      examples: [
        { code: dt`
import 'dart:io';

void main() async {
  final file = File('trip.txt');
  await file.writeAsString('Oslo\nVoss\n');
  await file.writeAsString('Bergen\n', mode: FileMode.append);
  print(await file.readAsString());
  print(await file.readAsLines());
  print(await file.exists());
}` }
      ]
    },
    {
      heading: 'Large files',
      html: `
        <p>A file of several gigabytes does not fit into memory. Read it as a stream, piece by piece: bytes become text, text becomes lines.</p>
        <p>For writing there is <code>openWrite()</code>. It returns a sink with <code>writeln</code>, which you must <code>close</code>.</p>`,
      examples: [
        { code: dt`
import 'dart:convert';
import 'dart:io';

void main() async {
  final file = File('log.txt');
  await file.writeAsString([for (var i = 1; i <= 5; i++) 'line $i \${i.isEven ? 'ERROR' : 'ok'}'].join('\n'));

  final lines = file.openRead().transform(utf8.decoder).transform(LineSplitter());
  await for (final line in lines) {
    if (line.contains('ERROR')) print(line);
  }
}` },
        { code: dt`
import 'dart:io';

void main() async {
  final sink = File('report.csv').openWrite();
  sink.writeln('city;cents');
  for (final (city, cents) in [('Oslo', 4000), ('Voss', 2500)]) {
    sink.writeln('$city;$cents');
  }
  await sink.close();
  print(File('report.csv').lengthSync() > 0);
}` }
      ]
    },
    {
      heading: 'Folders',
      html: `
        <p></p>`,
      examples: [
        { code: dt`
import 'dart:io';

void main() async {
  await Directory('trips/2026').create(recursive: true);
  await File('trips/2026/oslo.txt').writeAsString('snow');
  await File('trips/plan.md').writeAsString('# Plan');
  await for (final entry in Directory('trips').list(recursive: true)) {
    if (entry is File) print(entry.path);
  }
}` }
      ],
      tip: 'Do not glue paths together with <code>\'$folder/$name\'</code>. On Windows, a different character separates them. The package <code>path</code> does it right: <code>p.join(\'trips\', \'plan.md\')</code>.'
    },
    {
      heading: 'When it goes wrong',
      html: `
        <p>Files are the outside world: missing, locked, full disk. Expect a <code>FileSystemException</code>. For a missing file there is the special <code>PathNotFoundException</code>.</p>
        <p>Do not ask <code>exists()</code> first and read afterwards. In between, someone could delete the file. Just try it, and catch.</p>`,
      examples: [
        { code: dt`
import 'dart:io';

Future<String> readOr(String path, String spare) async {
  try {
    return await File(path).readAsString();
  } on PathNotFoundException {
    return spare;
  }
}

void main() async {
  print(await readOr('nothing.txt', 'empty'));
}` }
      ]
    },
    {
      heading: 'Other programs',
      html: `
        <p><code>Process.run</code> starts another program and waits for its result.</p>`,
      examples: [
        { noRun: true, code: dt`
import 'dart:io';

void main() async {
  final result = await Process.run('git', ['status', '--short']);
  if (result.exitCode != 0) {
    stderr.writeln(result.stderr);
    exit(result.exitCode);
  }
  print(result.stdout);
}` }
      ]
    }
  ],
  exercises: [
    {
      id: 'io-count',
      title: 'Count lines',
      instructions: `<p>Complete <code>countLines(String path, String word)</code>. It returns how many lines of the file contain the word, no matter whether in capitals or not. If the file does not exist: 0.</p>`,
      starter: dt`
import 'dart:io';

Future<int> countLines(String path, String word) async => 0;

void main() async {
  await File('a.txt').writeAsString('Oslo\nvoss\nNew OSLO\n');
  print(await countLines('a.txt', 'oslo'));
}`,
      hint: 'try { final lines = await File(path).readAsLines(); … } on PathNotFoundException { return 0; }',
      solution: dt`
import 'dart:io';

Future<int> countLines(String path, String word) async {
  try {
    final lines = await File(path).readAsLines();
    return lines.where((l) => l.toLowerCase().contains(word.toLowerCase())).length;
  } on PathNotFoundException {
    return 0;
  }
}

void main() async {
  await File('a.txt').writeAsString('Oslo\nvoss\nNew OSLO\n');
  print(await countLines('a.txt', 'oslo'));
}`,
      tests: dt`
import 'dart:io';
test('counted', () async { await File('t1.txt').writeAsString('Oslo\nvoss\nNew OSLO\n'); expect(await countLines('t1.txt', 'oslo'), 2); expect(await countLines('t1.txt', 'VOSS'), 1); });
test('no file', () async { expect(await countLines('missing.txt', 'x'), 0); });`
    },
    {
      id: 'io-notes',
      title: 'A notebook on disk',
      instructions: `<p>Write a class <code>Notebook(path)</code>. <code>add(String note)</code> appends a line to the file. <code>all()</code> returns all notes as a list, or an empty list if there is no file yet. Both are asynchronous.</p>`,
      starter: dt`
import 'dart:io';

void main() async {
}`,
      hint: 'File(path).writeAsString(\'$note\\n\', mode: FileMode.append)',
      solution: dt`
import 'dart:io';

class Notebook(final String path) {
  Future<void> add(String note) => File(path).writeAsString('$note\n', mode: FileMode.append);

  Future<List<String>> all() async {
    try {
      return await File(path).readAsLines();
    } on PathNotFoundException {
      return [];
    }
  }
}

void main() async {
  final book = Notebook('notes.txt');
  await book.add('buy tickets');
  await book.add('pack a scarf');
  print(await book.all());
}`,
      tests: dt`
test('empty at first, then two', () async { final b = Notebook('nb1.txt'); expect(await b.all(), []); await b.add('one'); await b.add('two'); expect(await b.all(), ['one', 'two']); });
test('it is on the disk', () async { await Notebook('nb2.txt').add('x'); expect(await Notebook('nb2.txt').all(), ['x']); });`
    }
  ],
  quiz: [
    { q: 'How do you read a very large file?', options: ['<code>readAsString</code>', 'With <code>openRead()</code> as a stream', '<code>readAsLinesSync</code>', 'Not with Dart'], answer: 1, explain: 'Only a small piece is in memory at any time.' },
    { q: 'When are the <code>Sync</code> methods all right?', options: ['Always', 'In small scripts where nobody else is waiting', 'In servers', 'Never'], answer: 1, explain: 'They block the only track.' },
    { q: 'Why try to read directly instead of asking <code>exists()</code> first?', options: ['It is shorter', 'Between question and reading, the file could disappear', '<code>exists</code> is wrong', 'Reading creates the file'], answer: 1, explain: 'So you need the <code>catch</code> anyway.' },
    { q: 'Where does <code>dart:io</code> not work?', options: ['On servers', 'In command line programs', 'In the browser', 'On Linux'], answer: 2, explain: 'A web page has no access to your disk.' }
  ]
});
