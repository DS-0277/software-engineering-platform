window.LESSONS.push({
  id: 'compiler-errors',
  title: 'Reading Error Messages',
  summary: 'Three moments at which something can go wrong, and how to read what Dart tells you.',
  sections: [
    {
      heading: 'Before it runs, while it runs, or never',
      html: `
        <p>Mistakes show up at three different moments:</p>
        <ul><li><b>Compile errors.</b> The program does not start. The compiler tells you the line and the reason.</li><li><b>Run-time errors.</b> The program starts and stops halfway: a number that could not be read, a list that was too short.</li><li><b>Wrong results.</b> Nothing complains, but the answer is wrong. Only a test, or your eyes, will notice.</li></ul>
        <p>The earlier, the better. Dart tries hard to move mistakes to the first group.</p>`,
      examples: [
        { caption: 'Compile time: nothing is printed, not even the first line.', expectError: true, code: dt`
void main() {
  print('Start');
  int seats = 'sixty';
}` },
        { caption: 'Run time: the first line is printed, then the program stops.', expectError: true, code: dt`
void main() {
  print('Start');
  int seats = int.parse('sixty');
  print(seats);
}` }
      ]
    },
    {
      heading: 'Anatomy of a message',
      html: `
        <p>A compile error looks like this: file, line, column, then the reason. Below it stands the line of code, with a mark under the exact place.</p>`,
      examples: [
        { caption: 'What each part means', noRun: true, lang: 'text', code: dt`
main.dart:3:15: Error: A value of type 'String' can't be assigned to a variable of type 'int'.
          | |          |
          | column     the reason: what it found, and what it expected
          line
  int seats = 'sixty';
              ^` }
      ],
      tip: 'Read the <b>first</b> message first. One missing bracket can cause ten more messages that disappear by themselves once the first is fixed.'
    },
    {
      heading: 'The five you will meet most',
      html: `
        <ul><li><code>Expected ';' after this.</code> You forgot a semicolon, usually on the line it points at.</li><li><code>Undefined name 'x'.</code> A typing mistake, or the name lives in another block.</li><li><code>Can't assign to the final variable 'x'.</code> You try to change what was fixed.</li><li><code>A value of type 'A' can't be assigned to a variable of type 'B'.</code> Two types do not fit.</li><li><code>Property 'x' cannot be accessed on 'String?' because it is potentially null.</code> Something may be missing. Chapter 3 is all about this one.</li></ul>`,
      examples: [
        { expectError: true, code: dt`
void main() {
  final city = 'Oslo';
  print(ctiy);
}` }
      ]
    },
    {
      heading: 'Reading a run-time error',
      html: `
        <p>A run-time error names its type and the reason, for example <code>FormatException: sixty</code>. On your computer a <b>stack trace</b> follows: the list of calls that led there, newest first. Look for the first line that mentions a file of yours. That is where to start.</p>`,
      examples: [
        { expectError: true, code: dt`
int readSeats(String text) => int.parse(text);

void main() {
  print(readSeats('60'));
  print(readSeats('6o'));     // the letter o, not a zero
}` }
      ]
    },
    {
      heading: 'The analyzer helps before you ask',
      html: `
        <p>Editors run the Dart <b>analyzer</b> while you type. It finds errors, but also things that are allowed and probably not meant: an unused name, code that can never run. In the terminal it is <code>dart analyze</code>. <code>dart fix --apply</code> can even repair many of these by itself.</p>`
    }
  ],
  exercises: [
    {
      id: 'ce-fix',
      title: 'Three to repair',
      instructions: `<p>This program has three compile errors. Repair them one by one, starting with the first message, until it prints <code>3 trains, 180 seats</code>.</p>`,
      starter: dt`
void main() {
  final trains = 0;
  trains = 3;
  int seats = trains * '60';
  print('$trains trains, $seat seats');
}`,
      hint: 'A name that changes needs var. A number has no quotes. And look closely at the name in the last line.',
      solution: dt`
void main() {
  var trains = 0;
  trains = 3;
  int seats = trains * 60;
  print('$trains trains, $seats seats');
}`,
      tests: dt`
test('prints the line', () { expect(output, '3 trains, 180 seats'); });`
    },
    {
      id: 'ce-wrong',
      title: 'No message, wrong answer',
      instructions: `<p>This one compiles and runs, but the average is wrong for <code>[10, 20]</code>. Find the mistake. The average of an empty list should be 0.</p>`,
      starter: dt`
double average(List<int> numbers) {
  var sum = 0;
  for (final n in numbers) {
    sum = n;
  }
  return sum / numbers.length;
}

void main() {
  print(average([10, 20]));
}`,
      hint: 'Print sum inside the loop and watch it. Should it be replaced, or should it grow? For the empty list, return early.',
      solution: dt`
double average(List<int> numbers) {
  if (numbers.isEmpty) return 0;
  var sum = 0;
  for (final n in numbers) {
    sum += n;
  }
  return sum / numbers.length;
}

void main() {
  print(average([10, 20]));
}`,
      tests: dt`
test('10 and 20', () { expect(average([10, 20]), 15); });
test('three numbers', () { expect(average([1, 2, 6]), 3); });
test('an empty list', () { expect(average([]), 0); });`
    }
  ],
  quiz: [
    { q: 'You see 12 compile errors. Where do you start?', options: ['With the last one', 'With the first one', 'With the longest one', 'Somewhere, the order is random'], answer: 1, explain: 'The first is often the cause of the others.' },
    { q: '<code>main.dart:7:12</code>. What is 12?', options: ['The number of errors', 'The line', 'The column', 'The error code'], answer: 2, explain: 'File, line, column.' },
    { q: 'Your program prints two lines and then stops with a <code>FormatException</code>. What kind of error is that?', options: ['A compile error', 'A run-time error', 'A warning', 'A wrong result without a message'], answer: 1, explain: 'It was running already, so the compiler had found nothing wrong.' },
    { q: 'What does the analyzer do that running the program does not?', options: ['It makes the program faster', 'It finds problems while you type, even in code that rarely runs', 'It writes the tests', 'It guesses missing semicolons'], answer: 1, explain: 'It reads all of your code, not only the part that runs today.' }
  ]
});
