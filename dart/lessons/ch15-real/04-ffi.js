window.LESSONS.push({
  id: 'ffi',
  title: 'Calling C with FFI',
  summary: 'When the library you need is written in C.',
  sections: [
    {
      heading: 'Why?',
      html: `
        <p>The best library for pictures, sound or encryption is often forty years old and written in C. Nobody wants to write it again. With <code>dart:ffi</code> (foreign function interface), Dart calls such functions directly.</p>
        <p>This does not work in a browser, so in this lesson you mostly read. The exercises are about the parts that you can practise here.</p>`
    },
    {
      heading: 'The smallest example',
      html: `
        <p>First the C side, then the Dart side. <code>@Native</code> connects the two. The type in angle brackets describes the C side, the declaration below the Dart side.</p>
        <p>C has many sizes of numbers: <code>Int8</code>, <code>Int32</code>, <code>Uint64</code>, <code>Float</code>, <code>Double</code>. In Dart they all become <code>int</code> or <code>double</code>. If the description is wrong, there is no error message: the numbers are nonsense, or the program crashes.</p>`,
      examples: [
        { noRun: true, lang: 'text', code: dt`
// src/ticket.c
int32_t add(int32_t a, int32_t b) { return a + b; }` },
        { noRun: true, code: dt`
// lib/ticket.dart
import 'dart:ffi';

@Native<Int32 Function(Int32, Int32)>()
external int add(int a, int b);

void main() => print(add(2, 3));` }
      ]
    },
    {
      heading: 'Where does the C code come from?',
      html: `
        <p>A <b>build hook</b>, the file <code>hook/build.dart</code>, compiles the C code or fetches a finished library. <code>dart run</code> and <code>dart build</code> call it by themselves. So a package with C inside can be used like any other one, without the user having to install anything.</p>`
    },
    {
      heading: 'Borrowed memory',
      html: `
        <p>Dart tidies up its own objects. It knows nothing about memory on the C side. Whoever asks for it must also give it back, and exactly once.</p>
        <ul><li><code>malloc&lt;Int32&gt;(10)</code> asks for space for ten numbers, <code>malloc.free(p)</code> gives it back.</li><li>An <b>arena</b> remembers everything and tidies up at the end, also after an exception. Prefer it.</li><li>For objects that live longer, a <code>NativeFinalizer</code> calls the C function for cleaning up when the Dart object is gone.</li></ul>`,
      examples: [
        { noRun: true, code: dt`
import 'dart:ffi';
import 'package:ffi/ffi.dart';

@Native<Int32 Function(Pointer<Utf8>)>()
external int count_letters(Pointer<Utf8> text);

int countLetters(String text) => using((arena) {
  final p = text.toNativeUtf8(allocator: arena);
  return count_letters(p);
});                       // here the arena gives everything back` }
      ]
    },
    {
      heading: 'Let ffigen write it',
      html: `
        <p>Nobody types out three hundred functions. The package <code>ffigen</code> reads the header file (<code>.h</code>) and writes the Dart declarations. For Java and Kotlin there is <code>jnigen</code>, and <code>ffigen</code> also understands Objective-C, and Swift with some help.</p>`
    },
    {
      heading: 'A wrapper with good manners',
      html: `
        <p>Do not let pointers wander through your program. Hide them in one class with an ordinary Dart face: strings and lists in and out, exceptions instead of error numbers, and <code>close()</code> for tidying up.</p>`,
      examples: [
        { code: dt`
// A stand-in for the C side: it gives out numbers instead of pointers
final _memory = <int, String>{};
int cOpen(String name) { _memory[_memory.length + 1] = name; return _memory.length; }
void cClose(int handle) => _memory.remove(handle);

class Sound {
  int? _handle;
  Sound.open(String name) : _handle = cOpen(name);

  void play() => print('playing \${_memory[_handle ?? (throw StateError('closed'))]}');

  void close() {
    if (_handle case final h?) cClose(h);
    _handle = null;
  }
}

void main() {
  final gong = Sound.open('gong.wav');
  try {
    gong.play();
  } finally {
    gong.close();
  }
  gong.close();                  // twice does no harm
  print('still open: \${_memory.length}');
}` }
      ],
      tip: 'First look on pub.dev whether somebody has already packed the library: <code>sqlite3</code>, for example, is there. FFI is for when there is nothing.'
    }
  ],
  exercises: [
    {
      id: 'ff-bytes',
      title: 'Bytes like in C',
      instructions: `<p>A C program stores a train as 8 bytes: an <code>Int32</code> for the number, then a <code>Float32</code> for the speed, both in little endian order (the smallest byte first). With <code>ByteData</code> from <code>dart:typed_data</code>, write <code>Uint8List pack(int number, double speed)</code> and <code>(int, double) unpack(Uint8List bytes)</code>.</p>`,
      starter: dt`
import 'dart:typed_data';

Uint8List pack(int number, double speed) => Uint8List(8);

(int, double) unpack(Uint8List bytes) => (0, 0);

void main() {
  final bytes = pack(7, 120.5);
  print(bytes);
  print(unpack(bytes));
}`,
      hint: 'final d = ByteData(8)..setInt32(0, number, Endian.little)..setFloat32(4, speed, Endian.little); return d.buffer.asUint8List();   And back: ByteData.sublistView(bytes)',
      solution: dt`
import 'dart:typed_data';

Uint8List pack(int number, double speed) {
  final d = ByteData(8)
    ..setInt32(0, number, Endian.little)
    ..setFloat32(4, speed, Endian.little);
  return d.buffer.asUint8List();
}

(int, double) unpack(Uint8List bytes) {
  final d = ByteData.sublistView(bytes);
  return (d.getInt32(0, Endian.little), d.getFloat32(4, Endian.little));
}

void main() {
  final bytes = pack(7, 120.5);
  print(bytes);
  print(unpack(bytes));
}`,
      tests: dt`
import 'dart:typed_data';
test('the bytes', () { expect(pack(258, 0).toList(), [2, 1, 0, 0, 0, 0, 0, 0]); expect(pack(0, 1).toList(), [0, 0, 0, 0, 0, 0, 128, 63]); });
test('there and back', () { expect(unpack(pack(-5, 120.5)), (-5, 120.5)); expect(unpack(Uint8List.fromList([7, 0, 0, 0, 0, 0, 0, 0])), (7, 0)); });`
    },
    {
      id: 'ff-arena',
      title: 'An arena of your own',
      instructions: `<p>Write a class <code>Arena</code> with <code>T add&lt;T&gt;(T thing, void Function(T) release)</code> and <code>releaseAll()</code>. Then <code>R using&lt;R&gt;(R Function(Arena) work)</code>: it creates an arena, runs the work, and afterwards releases everything in <b>reverse</b> order, also after an exception.</p>`,
      starter: dt`
void main() {
}`,
      hint: 'Collect functions in a list: _todo.add(() => release(thing)). In using: try { return work(arena); } finally { arena.releaseAll(); }',
      solution: dt`
class Arena {
  final _todo = <void Function()>[];

  T add<T>(T thing, void Function(T) release) {
    _todo.add(() => release(thing));
    return thing;
  }

  void releaseAll() {
    while (_todo.isNotEmpty) {
      _todo.removeLast()();
    }
  }
}

R using<R>(R Function(Arena) work) {
  final arena = Arena();
  try {
    return work(arena);
  } finally {
    arena.releaseAll();
  }
}

void main() {
  final n = using((arena) {
    final a = arena.add('memory A', (x) => print('free $x'));
    arena.add('memory B', (x) => print('free $x'));
    print('working with $a');
    return 42;
  });
  print(n);
}`,
      tests: dt`
test('reverse order and a result', () { final log = <String>[]; final r = using((a) { a.add('A', log.add); a.add('B', log.add); log.add('work'); return 7; }); expect(r, 7); expect(log, ['work', 'B', 'A']); });
test('also after an exception', () { final log = <String>[]; expectThrows<StateError>(() => using((a) { a.add('A', log.add); throw StateError('x'); })); expect(log, ['A']); });`
    }
  ],
  quiz: [
    { q: 'What is FFI for?', options: ['For quick web pages', 'For calling functions from C libraries', 'For tests', 'For JSON'], answer: 1, explain: '"Foreign function interface".' },
    { q: 'Who gives back memory from <code>malloc</code>?', options: ['The garbage collector of Dart', 'You, exactly once, or an arena for you', 'The operating system at once', 'Nobody has to'], answer: 1, explain: 'Dart knows nothing of memory on the C side.' },
    { q: 'What happens if the types in <code>@Native</code> do not fit the C function?', options: ['A clear error when compiling', 'Nonsense values or a crash', 'They are converted', 'An exception with a hint'], answer: 1, explain: 'So let <code>ffigen</code> write them from the header file.' },
    { q: 'What does a build hook do?', options: ['It formats the code', 'It compiles or fetches the C library when you build or run', 'It starts the tests', 'It publishes the package'], answer: 1, explain: 'So users of the package need not install anything themselves.' }
  ]
});
