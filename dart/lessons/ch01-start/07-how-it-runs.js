window.LESSONS.push({
  id: 'how-it-runs',
  title: 'From Source to Running Program',
  summary: 'What happens between your text file and a program that does something, on three different tracks.',
  sections: [
    {
      heading: 'Text becomes a tree',
      html: `
        <p>Your file is only text. The first part of the compiler, the <b>front end</b>, splits it into words, checks the grammar and builds a tree from it. Then it finds out what every name means and which type every expression has. Every error message you have seen so far comes from here.</p>
        <p>The result is called <b>kernel</b>: your checked program in a compact form that is the same for every platform.</p>`
    },
    {
      heading: 'Three tracks from there',
      html: `
        <p>From kernel, the road splits:</p>
        <ul><li><code>dart run</code> hands it to the <b>Dart VM</b>. It starts at once and compiles the parts that are used often into fast machine code while the program runs. This is the just-in-time track (JIT).</li><li><code>dart compile exe</code> makes <b>machine code</b> for one kind of computer. It starts in a few milliseconds and needs no Dart installation. This is the ahead-of-time track (AOT), and Flutter apps in a store are made this way.</li><li><code>dart compile js</code> and <code>dart compile wasm</code> make files for a <b>browser</b>.</li></ul>`,
      examples: [
        { caption: 'The same file on each track', noRun: true, lang: 'text', code: dt`
dart run bin/trains.dart                  JIT:  start now, change often
dart compile exe bin/trains.dart          AOT:  a program file for this computer
dart compile js web/main.dart             a JavaScript file for any browser
dart compile wasm web/main.dart           WebAssembly for modern browsers` }
      ]
    },
    {
      heading: 'Tree shaking',
      html: `
        <p>A compiler that makes the final program starts at <code>main</code> and follows every call. What it cannot reach is left out. This is called <b>tree shaking</b>: shake the tree, and the dead leaves fall off. So a large library does not make your program large if you use only a corner of it.</p>`,
      examples: [
        { code: dt`
void main() {
  usedEveryDay();
}

void usedEveryDay() => print('I am in the program');

void forgotten() => print('Nobody calls me, so I am left out');` }
      ]
    },
    {
      heading: 'Debug and release',
      html: `
        <p>While you work, <b>assertions</b> are on: small checks that you write for yourself (Chapter 2). In a finished program they are left out, so they cost nothing. If you need a check that always runs, throw an exception instead.</p>`,
      examples: [
        { code: dt`
void main() {
  var checksAreOn = false;
  assert(checksAreOn = true);      // only runs while developing
  print(checksAreOn ? 'development' : 'finished program');
}` }
      ]
    },
    {
      heading: 'What runs in this course',
      html: `
        <p>The page you are reading contains the Dart team's own development compiler for the web. It checks your program like <code>dart analyze</code> would, turns it into JavaScript and runs it in a closed box, without the internet. That is why the numbers behave the way they do on the web, and why <code>dart:io</code> is a small stand-in here.</p>`,
      tip: '<code>const</code> values are calculated during compilation, on every track. They cost no time when the program runs.'
    }
  ],
  exercises: [
    {
      id: 'hr-reach',
      title: 'What is left after shaking?',
      instructions: `<p>The compiler starts at <code>main</code> and follows the calls. Return the names of the functions that stay in the finished program, in the order in which they are first called.</p>`,
      starter: dt`
void main() {
  open();
  print(kept());
}

void open() => greet();
void greet() => print('Hello');
void close() => clean();
void clean() => print('Swept');

List<String> kept() => ['open', 'greet', 'close', 'clean'];`,
      hint: 'Is there any way from main to close? If not, clean is unreachable too. And do not forget that main calls kept itself.',
      solution: dt`
void main() {
  open();
  print(kept());
}

void open() => greet();
void greet() => print('Hello');
void close() => clean();
void clean() => print('Swept');

List<String> kept() => ['open', 'greet', 'kept'];`,
      tests: dt`
test('close and clean are gone', () { expectFalse(kept().contains('close')); expectFalse(kept().contains('clean')); });
test('the rest is there, in order', () { expect(kept(), ['open', 'greet', 'kept']); });`
    },
    {
      id: 'hr-pick',
      title: 'Pick the track',
      instructions: `<p>Complete <code>command</code>. It gets what you want to do and returns the right command: <code>'try it'</code> gives <code>dart run</code>, <code>'ship a tool'</code> gives <code>dart compile exe</code>, <code>'any browser'</code> gives <code>dart compile js</code>. For everything else return <code>dart help</code>.</p>`,
      starter: dt`
String command(String goal) {
  return 'dart help';
}

void main() {
  print(command('try it'));
}`,
      hint: 'Three ifs that return early, and the last line stays: if (goal == \'try it\') return \'dart run\';',
      solution: dt`
String command(String goal) {
  if (goal == 'try it') return 'dart run';
  if (goal == 'ship a tool') return 'dart compile exe';
  if (goal == 'any browser') return 'dart compile js';
  return 'dart help';
}

void main() {
  print(command('try it'));
}`,
      tests: dt`
test('try it', () { expect(command('try it'), 'dart run'); });
test('ship a tool', () { expect(command('ship a tool'), 'dart compile exe'); });
test('any browser', () { expect(command('any browser'), 'dart compile js'); });
test('something else', () { expect(command('dance'), 'dart help'); });`
    }
  ],
  quiz: [
    { q: 'Which track starts fastest for your users?', options: ['JIT', 'AOT, because it is already machine code', 'They are all the same', 'The one with the most tests'], answer: 1, explain: 'JIT has to compile while the program is running.' },
    { q: 'What does tree shaking remove?', options: ['Comments only', 'Slow functions', 'Code that cannot be reached from <code>main</code>', 'Unused variables inside functions'], answer: 2, explain: 'That keeps programs small even with big libraries.' },
    { q: 'What happens to <code>assert</code> in a finished program?', options: ['It stops the program', 'It prints a warning', 'It is left out', 'It runs twice'], answer: 2, explain: 'Use it for your own checks while developing, not for checking what users type.' },
    { q: 'What do all tracks have in common?', options: ['The front end that checks your program', 'Machine code', 'The Dart VM', 'JavaScript'], answer: 0, explain: 'Grammar, names and types are checked once, in the same way for every platform.' }
  ]
});
