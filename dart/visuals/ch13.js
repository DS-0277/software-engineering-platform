/* Chapter 13: Libraries and Packages */
(function () {
  'use strict';
  /* 13.1 */
  KT3D.lab('freight-yard-3d', {
    set: 'yard', view: { dist: 13.5, y: 1.35, z: 0.6, pitch: 0.29 },
    actors: {
      t1: ['track', { x: -3.0, z: 1.2 }], t2: ['track', { x: -1.0, z: 1.2 }], t3: ['track', { x: 1.0, z: 1.2 }], t4: ['track', { x: 3.0, z: 1.2 }],
      loco: ['t_loco', { x: -3.4, z: 1.2, s: 0.8, tint: 'teal', tag: 'my_app', tone: 'teal', info: ['Your package', 'pubspec.yaml says what it needs.'] }], w1: ['flatcar', { x: -1.2, z: 1.2, s: 0.85 }], w2: ['flatcar', { x: 0.9, z: 1.2, s: 0.85 }],
      list: ['board', { x: -4.8, z: -0.6, s: 0.8, tag: 'pubspec.yaml', tone: 'mustard' }], lock: ['padlock', { x: -3.0, y: 0, z: -0.4, s: 1.2, vis: 0, tag: 'pubspec.lock', tone: 'plum' }],
      a: ['t_container', { x: 3.0, z: -1.0, s: 0.75, tint: 'grey', tag: 'http 1.6.9', tone: 'grey' }], b: ['t_container', { x: 4.7, z: -0.6, s: 0.75, tint: 'mustard', tag: 'http 1.7.0', tone: 'mustard' }], c: ['t_container', { x: 3.4, z: 2.9, s: 0.75, tint: 'red', tag: 'http 2.0.0', tone: 'red' }],
      d: ['t_container', { x: 5.2, z: 2.6, s: 0.75, tint: 'lake', vis: 0, tag: 'http_parser', tone: 'lake' }], crane: ['crane', { x: 1.6, z: -0.9, s: 1.0, tag: 'dart pub get', tone: 'dark', info: ['pub', 'Fetches what the list says, from pub.dev.'] }], bot: ['bot', { x: -5.2, z: 1.8, s: 0.8, ry: 0.4 }]
    },
    scenes: [
      { tab: 'dart pub get', code: "# pubspec.yaml\nname: my_app\nenvironment:\n  sdk: ^3.14.0\n\ndependencies:\n  http: ^1.7.0", start: ['A list and a yard full of containers', 'The list wants <code>http: ^1.7.0</code>. Three versions are standing around.'], steps: [
        { t: 'Too old', p: '1.6.9 is smaller than 1.7.0.', line: [7], do: { a: { idle: 'shake' }, bot: { arm: [0, 1.4] } } },
        { t: 'Too new', p: 'The caret stops before the next major number. In 2.0.0, something may work differently.', line: [7], do: { a: { idle: '' }, c: { idle: 'shake' } } },
        { t: 'This one fits', p: 'And if there were a 1.9.0, pub would take that. The newest one that is allowed.', line: [7], do: { c: { idle: '' }, b: { x: -1.2, y: 0.42, z: 1.2, hop: 1.8 } } },
        { t: 'It brings a friend', p: 'Packages have needs of their own. pub fetches these as well.', do: { d: { vis: 1, x: 0.9, y: 0.42, z: 1.2, hop: 1.8 } } },
        { t: 'Written down', p: 'The lock file remembers the exact versions. With it, everybody in the team gets the same train.', do: { lock: { vis: 1, hop: 0.5 }, bot: { arm: [2.2, 2.2], eye: 'green' } } }
      ] },
      { tab: 'A conflict', code: "# pubspec.yaml\ndependencies:\n  weather: ^3.0.0   # wants http ^1.7.0\n  tickets: ^2.0.0   # wants http ^2.0.0", set: { a: { vis: 0 }, w2: { vis: 0 } }, start: ['Two packages, two wishes', 'Both use <code>http</code>, but not the same major version.'], steps: [
        { t: 'Only one place', p: 'A program can contain only one version of each package.', line: [3], do: { b: { x: -1.2, y: 0.42, z: 1.2, hop: 1.6 } } },
        { t: 'The other one has nowhere to go', p: 'pub does not guess. It stops and explains who wants what.', line: [4], do: { c: { x: -1.2, y: 1.7, z: 1.2, hop: 1.2, idle: 'shake' }, crane: { idle: 'shake' }, bot: { arm: [2.4, 2.4], eye: 'red' } }, pop: ['red', 'version solving failed', 'Look for a newer weather package with dart pub outdated, or ask its authors for an update.', 0, 'A list that works'] }
      ] }
    ]
  });

  KTINFO.sheet('package-map', {
    title: 'The map of a package', c: 'moss', sub: 'Every Dart project looks like this. So you will find your way around in all of them.',
    blocks: [
      { cols: [
        { tree: ['`departures/`', '', [['`bin/`', 'programs to start'], ['`lib/`', 'what others may import', [['`departures.dart`', 'the front door', [], 'mustard'], ['`src/`', 'private details', [], 'persimmon']]], ['`test/`', 'files end in `_test.dart`'], ['`example/`', 'how to use it'], ['`pubspec.yaml`', 'name, version, needs']]], title: 'Folders', c: 'moss' },
        { code: "// lib/departures.dart\nexport 'src/train.dart';\nexport 'src/timetable.dart'\n    show Timetable;", title: 'The front door', c: 'mustard', marks: [[2, 'Everything public in this file goes out.'], [4, 'Here only one name. The helpers stay inside.']] }
      ] },
      { flow: [["import 'package:departures/departures.dart';", 'the user knows one address'], ['`departures.dart`', 'passes on what is public'], ['`src/…`', 'may change at any time']], title: 'What a user sees', c: 'teal' },
      { table: [['Name begins with `_`', 'only in this file'], ['In `lib/src`, not exported', 'only in this package'], ['Exported', 'for everyone']], head: ['Where it stands', 'Who can use it'], title: 'Three circles', c: 'plum' },
      { cols: [
        { cards: [{ op: 'patch', c: 'moss', title: '1.2.3 → 1.2.4', text: 'Something was repaired.' }, { op: 'minor', c: 'mustard', title: '1.2.3 → 1.3.0', text: 'Something new. Nothing old breaks.' }, { op: 'major', c: 'red', title: '1.2.3 → 2.0.0', text: 'Users may have to change their code.' }], title: 'Your next version' },
        { strip: [['`README.md`', 'what is it, and how do I start?'], ['`CHANGELOG.md`', 'what is new?'], ['`LICENSE`', 'who may do what with it?'], ['`dart pub publish --dry-run`', 'the dress rehearsal']], title: 'Before you publish', c: 'lake' }
      ] },
      { note: 'Start with a small public side. You can always show more later, but never take it back.' }
    ]
  });

  /* 13.3 */
  KT3D.lab('json-pack-3d', {
    set: 'station', view: { dist: 12, y: 1.3, z: 0.5, pitch: 0.26 },
    actors: {
      text: ['paper', { x: -4.0, y: 0.95, z: 0.2, s: 1.4, tag: 'text', tone: 'mustard' }], tab: ['table', { x: -4.0, z: 0, s: 0.8 }], m1: ['machine', { x: -2.0, z: 0, s: 0.7, tag: 'jsonDecode', tone: 'dark' }], map: ['crate', { x: 0, z: 0.4, s: 0.8, vis: 0, tag: 'Map<String, dynamic>', tone: 'grey', info: ['A crate without a plan', 'Everything is inside, but the compiler does not know what.'] }],
      m2: ['machine', { x: 2.0, z: 0, s: 0.7, tag: 'fromJson', tone: 'plum' }], train: ['t_loco', { x: 4.2, z: 0.6, s: 0.8, tint: 'teal', vis: 0, tag: 'Train', tone: 'teal', info: ['A real object', 'With types, methods and suggestions in the editor.'] }], bot: ['bot', { x: 0.2, z: 1.8, s: 0.8, ry: 0.2 }]
    },
    scenes: [
      { tab: 'Unpack', code: dt`
import 'dart:convert';

class Train(final String name, final int platform);

Train fromJson(Map<String, dynamic> j) =>
    Train(j['name'] as String, j['platform'] as int);

void main() {
  final text = '{"name":"Comet","platform":4}';
  final map = jsonDecode(text) as Map<String, dynamic>;
  print(map['nmae']);
  final train = fromJson(map);
  print(train.platform + 1);
}`, start: ['A sheet of text', 'That is all that ever comes over the network.'], steps: [
        { t: 'jsonDecode', p: 'Text becomes a map. Keys are strings, the values can be anything.', line: [10], do: { text: { x: -2.0, y: 0.8, z: 0.2, s: 0.5, vis: 0, hop: 0.6 }, m1: { idle: 'shake' }, map: { vis: 1 } } },
        { t: 'A typo, and no complaint', p: 'The map gives you <code>null</code>. This is why you should not work with it for long.', line: [11], out: 'null', do: { m1: { idle: '' }, map: { idle: 'shake' }, bot: { eye: 'red', arm: [0, 1.5] } } },
        { t: 'fromJson', p: 'Here the types are checked, once and for all.', line: [6, 12], do: { map: { idle: '', x: 1.6, z: 0.3, s: 0.4, vis: 0, hop: 0.6 }, m2: { idle: 'shake' }, train: { vis: 1 }, bot: { eye: '', arm: [0, 0] } } },
        { t: 'From now on: a real object', p: 'The compiler knows every field.', line: [13], out: '5', do: { m2: { idle: '' }, train: { idle: 'nod' }, bot: { eye: 'green' } } }
      ] },
      { tab: 'A wrong type', code: dt`
import 'dart:convert';

void main() {
  final map = jsonDecode('{"name":"Comet","platform":"4"}');
  final platform = map['platform'] as int;
  print(platform);
}`, loose: true, set: { text: { vis: 0 }, tab: { vis: 0 }, map: { vis: 1 } }, start: ['Somebody sent the 4 in quotes', 'In the crate, nobody notices.'], steps: [
        { t: 'as int', p: 'It only shows at the checkpoint.', line: [5], do: { map: { x: 1.0 }, m2: { idle: 'shake' }, bot: { arm: [2.4, 2.4], eye: 'red' } }, pop: ['red', "type 'String' is not a subtype of type 'int'", "Better: if (map case {'platform': int p}), and a clear message of your own in the else.", 0, 'Good data'] }
      ] },
      { tab: 'Pack', code: dt`
import 'dart:convert';

class Train(final String name, final int platform) {
  Map<String, dynamic> toJson() => {'name': name, 'platform': platform};
}

void main() {
  print(jsonEncode(Train('Comet', 4)));
}`, set: { text: { vis: 0 }, train: { vis: 1 }, m2: { tag: 'toJson' }, m1: { tag: 'jsonEncode' } }, start: ['The way back', 'An object cannot travel. A text can.'], steps: [
        { t: 'toJson makes a map', p: 'Called by <code>jsonEncode</code> itself.', line: [4], do: { map: { vis: 1 }, m2: { idle: 'nod' } } },
        { t: 'And jsonEncode makes a text', p: 'Ready for a file or the network.', line: [8], out: '{"name":"Comet","platform":4}', do: { m2: { idle: '' }, map: { x: -1.6, s: 0.4, vis: 0, hop: 0.5 }, m1: { idle: 'nod' }, text: { vis: 1 }, bot: { eye: 'green' } } }
      ] }
    ]
  });

  KTINFO.sheet('codegen-sheet', {
    title: 'Let a tool write it', c: 'persimmon', sub: 'A generator reads your class and writes a second file next to it.',
    blocks: [
      { flow: [['`train.dart`', 'your class, with an annotation'], ['`dart run build_runner build`', 'the generator runs'], ['`train.g.dart`', 'ordinary Dart code'], ['the compiler', 'sees both as one library']], title: 'The way it goes', c: 'persimmon' },
      { cols: [
        { code: "part 'train.g.dart';\n\n@JsonSerializable()\nclass Train {\n  final String name;\n  Train(this.name);\n  factory Train.fromJson(\n    Map<String, dynamic> j) =>\n      _$TrainFromJson(j);\n}", title: 'You write', c: 'teal', marks: [[1, 'This file does not exist yet. The red line in the editor is normal.'], [3, 'The mark for the generator.'], [9, 'A name that will be generated.']] },
        { code: "// GENERATED CODE\npart of 'train.dart';\n\nTrain _$TrainFromJson(\n  Map<String, dynamic> json) =>\n    Train(json['name'] as String);", title: 'The tool writes', c: 'plum', marks: [[1, 'So do not edit: it is overwritten.'], [2, 'It belongs to your file.'], [4, 'Exactly the function you called.']] }
      ] },
      { table: [['`json_serializable`', '`fromJson`, `toJson`'], ['`freezed`', '`copyWith`, `==`, unions, JSON'], ['`mockito`', 'stand-ins for tests'], ['`drift`', 'typed database access'], ['`ffigen`', 'Dart for a C library']], head: ['Package', 'Writes'], title: 'Often seen', c: 'lake' },
      { path: [['Up to three simple classes?', 'by hand', 'with patterns, it is short', 'teal'], ['Ten classes and more?', 'generate', 'no forgotten fields', 'persimmon'], ['The JSON often changes?', 'generate', 'change one place only', 'plum'], ['Only `==` and `copyWith`?', 'perhaps a record will do', '', 'moss']], title: 'Is it worth it?' },
      { note: 'Generated code is not magic. Open the file and read it once.' }
    ]
  });

  KTINFO.sheet('file-recipes', {
    title: 'Recipes for files', c: 'mustard', sub: 'What you need most often from `dart:io`.',
    blocks: [
      { cards: [
        { op: 'read', c: 'teal', title: 'All at once', code: 'await File(p).readAsString()\nawait File(p).readAsLines()' },
        { op: 'write', c: 'plum', title: 'All at once', code: 'await File(p).writeAsString(s)' },
        { op: 'append', c: 'moss', title: 'At the end', code: 'await File(p).writeAsString(s,\n    mode: FileMode.append)' },
        { op: 'stream', c: 'lake', title: 'Line by line', code: 'File(p).openRead()\n  .transform(utf8.decoder)\n  .transform(LineSplitter())' },
        { op: 'folder', c: 'mustard', title: 'Create and walk through', code: 'await Directory(p)\n    .create(recursive: true)\nDirectory(p).list()' },
        { op: 'move', c: 'persimmon', title: 'Rename, copy, delete', code: 'await f.rename(to)\nawait f.copy(to)\nawait f.delete()' }
      ] },
      { cols: [
        { path: [['Small file, a script?', '`readAsStringSync`', 'simple and fine', 'mustard'], ['An app or a server?', 'the async version', 'does not block', 'teal'], ['Larger than memory?', '`openRead` as a stream', 'piece by piece', 'lake'], ['In the browser?', 'no `dart:io`', 'another way is needed', 'persimmon']], title: 'Which one?' },
        { strip: [['Ask `exists`, then read', 'just try, and catch `PathNotFoundException`'], ["`'$folder/$name'`", 'use `p.join` from the package `path`'], ['Forget `close`', 'the end of the file may be missing'], ['`Sync` in a server', 'everybody waits']], title: 'Do not do this', bad: true }
      ] },
      { note: 'Files belong to the outside world. Whoever opens one should expect trouble.' }
    ]
  });

  /* 13.6 */
  KTLAB.custom('timetable-calc', function (box) {
    var dep = 7 * 60 + 45, dur = 380, day = 30, pats = [['\\d+', 'digits, one or more'], ['\\d{1,2}:\\d{2}', 'a time'], ['[A-Z][a-z]+', 'a word with a capital'], ['€\\d+(\\.\\d{2})?', 'a price'], ['^\\w+', 'only the first word']], pi = 1, text = 'Comet leaves Oslo at 7:45, arrives 14:05, €49.50';
    var pre = el('pre', { class: 'kl-code' }), out = el('pre', { class: 'kl-out' }), line = el('div', { style: 'position:relative;height:34px;border-radius:17px;background:#e6d5b4;overflow:hidden' }), goals = KTLAB.goals(['Arrive on the next day', 'Arrive in May, although you leave in April', 'Find the pattern that gets both times but not the price']);
    var seg = el('div', { class: 'kl-row' }), marked = el('div', { class: 'kl-card', style: 'font:600 17px/1.9 Inter,sans-serif' }), pre2 = el('pre', { class: 'kl-code' });
    function p2(n) { return String(n).padStart(2, '0'); }
    function range(l, min, max, step, v, set) { var s = el('span'), i = el('input', { type: 'range', min: min, max: max, step: step, 'aria-label': l }); i.value = v; function f() { set(+i.value); s.innerHTML = '<b>' + l + '</b>'; run(); } i.oninput = f; s.innerHTML = '<b>' + l + '</b>'; return el('label', { class: 'kl-card', style: 'display:grid;gap:4px' }, [s, i]); }
    function run() {
      var a = new Date(Date.UTC(2026, 3, day, 0, dep)), b = new Date(a.getTime() + dur * 60000), f = function (d) { return d.getUTCFullYear() + '-' + p2(d.getUTCMonth() + 1) + '-' + p2(d.getUTCDate()) + ' ' + p2(d.getUTCHours()) + ':' + p2(d.getUTCMinutes()) + ':00.000'; };
      pre.innerHTML = window.highlightCode('final departure = DateTime(2026, 4, ' + day + ', ' + Math.floor(dep / 60) + ', ' + dep % 60 + ');\nfinal trip = Duration(minutes: ' + dur + ');\nfinal arrival = departure.add(trip);\nprint(arrival);\nprint(trip);\nprint(arrival.day == departure.day);', 'dart');
      out.textContent = f(b) + '\n' + Math.floor(dur / 60) + ':' + p2(dur % 60) + ':00.000000\n' + (b.getUTCDate() === a.getUTCDate());
      line.innerHTML = ''; line.appendChild(el('div', { style: 'position:absolute;top:0;bottom:0;left:' + dep / 28.8 + '%;width:' + Math.min(dur, 2880 - dep) / 28.8 + '%;background:#146b66;border-radius:17px' })); line.appendChild(el('div', { style: 'position:absolute;top:0;bottom:0;left:50%;width:3px;background:#a83422' }));
      if (b.getUTCDate() !== a.getUTCDate()) goals.done(0); if (b.getUTCMonth() === 4) goals.done(1);
    }
    function rx() {
      seg.innerHTML = ''; pats.forEach(function (x, i) { var b = KTLAB.btn(x[1], function () { pi = i; if (i === 1) goals.done(2); rx(); }); if (i === pi) { b.style.background = '#146b66'; b.style.color = '#fff6e6'; } seg.appendChild(b); });
      var re = new RegExp(pats[pi][0], 'g'), hits = text.match(re) || [];
      marked.innerHTML = text.replace(re, function (m) { return '<mark style="background:#e8b53a;color:#33281f;border-radius:6px;padding:2px 3px">' + m + '</mark>'; });
      pre2.innerHTML = window.highlightCode("final re = RegExp(r'" + pats[pi][0] + "');\nre.allMatches(text).map((m) => m[0]);\n// (" + hits.join(', ') + ')', 'dart');
    }
    box.appendChild(el('div', { class: 'kl-two' }, [el('div', { style: 'display:grid;gap:12px;align-content:start' }, [range('Day in April', 1, 30, 1, day, function (v) { day = v; }), range('Departure', 0, 1425, 15, dep, function (v) { dep = v; }), range('Duration of the trip', 30, 1400, 10, dur, function (v) { dur = v; }), el('div', { style: 'display:grid;gap:4px' }, [line, el('small', { text: 'Two days. The red line is midnight.' })])]), el('div', { style: 'display:grid;gap:12px;align-content:start' }, [pre, out])]));
    box.appendChild(el('div', { class: 'kl-two' }, [el('div', { style: 'display:grid;gap:12px;align-content:start' }, [seg, marked]), el('div', { style: 'display:grid;gap:12px;align-content:start' }, [pre2, goals])]));
    run(); rx();
  });

  /* 13.7 */
  KT3D.lab('round-trip-3d', {
    set: 'yard', view: { dist: 13.5, y: 1.35, z: 0.6, pitch: 0.29 },
    actors: {
      t1: ['track', { x: -3.0, z: 0.8 }], t2: ['track', { x: -1.0, z: 0.8 }], t3: ['track', { x: 1.0, z: 0.8 }], t4: ['track', { x: 3.0, z: 0.8 }],
      lap: ['laptop', { x: -4.6, y: 0.75, z: 0.1, s: 1.1, tag: 'your program', tone: 'teal' }], desk: ['table', { x: -4.6, z: 0, s: 0.75 }], srv: ['server', { x: 4.8, z: 0, s: 1.1, tag: 'station.example', tone: 'plum' }],
      loco: ['t_loco', { x: -3.0, z: 0.8, s: 0.7, tint: 'teal', tag: 'GET /trains/2', tone: 'teal' }], card: ['t_card', { x: 3.2, y: 1.7, z: 0.8, s: 0.9, vis: 0 }], sig: ['clock', { x: 0, y: 2.0, z: -0.9, s: 1.1, tag: '0 s', tone: 'dark' }], bot: ['bot', { x: -5.6, z: 1.6, s: 0.8, ry: 0.4 }]
    },
    scenes: [
      { tab: 'All is well', code: dt`
final r = await http.get(
    Uri.https('station.example', '/trains/2'));
if (r.statusCode == 200) {
  final train = readTrain(jsonDecode(r.body));
  print(train.to);
}`, start: ['A question on rails', 'The request carries a method, an address, and perhaps some data.'], steps: [
        { t: 'The request leaves', p: '<code>await</code> pauses this function. The program can do other things.', line: [1, 2], do: { loco: { x: 3.0 }, sig: { tag: '0.1 s' } } },
        { t: 'The server answers', p: 'A status code, headers and a body made of text.', line: [1], do: { srv: { idle: 'nod' }, card: { vis: 1, x: 2.4, tag: '200 + JSON', tone: 'moss', tint: 'moss' } } },
        { t: 'Back again', p: 'First look at the code, then unpack the body.', line: [3, 4], do: { srv: { idle: '' }, loco: { x: -2.4, tag: '200' }, card: { x: -3.0 }, sig: { tag: '0.2 s' } } },
        { t: 'An object', p: 'From here on, the rest of the program knows nothing of HTTP.', line: [5], out: 'Bergen', do: { card: { x: -4.4, y: 2.2, tag: 'Train(2, Bergen)', tone: 'teal' }, bot: { eye: 'green', arm: [2.2, 2.2] } } }
      ] },
      { tab: '404', code: dt`
final r = await http.get(
    Uri.https('station.example', '/trains/99'));
final train = readTrain(jsonDecode(r.body));`, set: { loco: { tag: 'GET /trains/99' } }, start: ['A train that does not exist', 'What will come back?'], steps: [
        { t: 'There and back', p: 'The journey went well. The answer is just not the one you hoped for.', line: [1, 2], do: { loco: { x: -2.2, tag: '404' }, card: { vis: 1, x: -3.0, tag: '{"error": …}', tone: 'persimmon', tint: 'persimmon' }, sig: { tag: '0.2 s' } } },
        { t: 'Unpacked without looking', p: '<code>http.get</code> has thrown nothing. So the error message is now taken for a train.', line: [3], do: { card: { idle: 'shake' }, bot: { eye: 'red', arm: [2.4, 2.4] } }, pop: ['red', 'not a train: {error: No such train}', 'Always look at statusCode before you touch the body.', 0, 'Look first'] }
      ] },
      { tab: 'Silence', code: dt`
try {
  final r = await http
      .get(Uri.https('station.example', '/slow'))
      .timeout(Duration(seconds: 5));
} on TimeoutException {
  print('too slow');
}`, set: { loco: { tag: 'GET /slow' } }, start: ['A server that takes its time', 'Without a limit, your user looks at a spinning wheel for minutes.'], steps: [
        { t: 'It goes there', p: 'And stays there.', line: [2, 3], do: { loco: { x: 3.0 }, srv: { idle: 'shake' }, sig: { tag: '4 s' } } },
        { t: 'Enough', p: 'After five seconds, your side stops waiting and can say something sensible.', line: [4, 5, 6], out: 'too slow', do: { sig: { tag: '5 s', tone: 'red', idle: 'shake' }, bot: { arm: [0, 1.5] }, card: { vis: 1, x: -4.4, y: 2.2, tag: 'TimeoutException', tone: 'red', tint: 'red' } } }
      ] }
    ]
  });
})();
