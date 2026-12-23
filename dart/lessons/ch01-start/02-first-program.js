window.LESSONS.push({
  id: 'first-program',
  title: 'Your First Program',
  summary: 'main, print, comments and semicolons, and what happens when you leave one out.',
  sections: [
    {
      heading: 'Everything starts at main',
      html: `
        <p>A Dart program begins with a function called <code>main</code>. The word <code>void</code> in front means: this function gives nothing back. What stands between the braces is done line by line, from top to bottom.</p>
        <p>Every statement ends with a <b>semicolon</b>. Dart does not guess where a statement ends, so a forgotten one is an error.</p>`,
      examples: [
        { code: dt`
void main() {
  print('Doors open');
  print('All aboard');
  print('Doors close');
}` },
        { caption: 'Without the semicolon nothing runs at all. Read the message, then fix it:', expectError: true, code: dt`
void main() {
  print('Doors open')
  print('All aboard');
}` }
      ]
    },
    {
      heading: 'print writes a line',
      html: `
        <p><code>print</code> takes one value of any kind, turns it into text and writes it on a line of its own. Text goes between quotes, either <code>'single'</code> or <code>"double"</code>. Dart programmers use single quotes unless the text contains one.</p>`,
      examples: [
        { code: dt`
void main() {
  print('Platform 4');
  print("It's leaving soon");
  print(4);
  print(true);
  print([1, 2, 3]);
}` }
      ],
      tip: '<code>print</code> always ends the line. If you want to write without a new line, use <code>stdout.write</code> from <code>dart:io</code>, which Chapter 15 shows, or put the pieces together first.'
    },
    {
      heading: 'Comments are for people',
      html: `
        <p>The compiler skips comments. There are three kinds:</p>
        <ul><li><code>// to the end of the line</code></li><li><code>/* over several lines */</code></li><li><code>/// about the thing below</code>: a documentation comment. Editors show it when you point at a name, and <code>dart doc</code> makes a website from them.</li></ul>`,
      examples: [
        { code: dt`
/// Greets one passenger by name.
void greet(String name) {
  // the $ puts the value into the text
  print('Welcome, $name');
}

void main() {
  greet('Ada');
  /* greet('Ben');
     greet('Cleo'); */
}` }
      ]
    },
    {
      heading: 'Values from outside',
      html: `
        <p><code>main</code> can take a list of texts: the words that somebody typed after the name of the program in the terminal. Here a special comment plays the part of the terminal. We come back to this in Chapter 15.</p>`,
      examples: [
        { code: dt`
// ARGS: Oslo 2
void main(List<String> args) {
  print('Destination: \${args[0]}');
  print('Tickets: \${args[1]}');
}` }
      ]
    },
    {
      heading: 'Running it on your own computer',
      html: `
        <p>With the Dart SDK installed (from dart.dev), save your program as <code>hello.dart</code> and type:</p>`,
      examples: [
        { caption: 'In the terminal', noRun: true, lang: 'text', code: dt`
dart run hello.dart        # run it now
dart format hello.dart     # tidy up the spaces
dart analyze               # look for mistakes
dart compile exe hello.dart   # make a program file` }
      ]
    }
  ],
  exercises: [
    {
      id: 'fp-board',
      title: 'A departure board',
      instructions: `<p>Print these three lines, in this order: <code>Oslo 08:15</code>, <code>Bergen 09:40</code>, <code>Voss 11:05</code></p>`,
      starter: dt`
void main() {
  print('Oslo 08:15');
}`,
      hint: 'One print for each line, each with quotes and a semicolon.',
      solution: dt`
void main() {
  print('Oslo 08:15');
  print('Bergen 09:40');
  print('Voss 11:05');
}`,
      tests: dt`
test('three lines in order', () { expect(output, 'Oslo 08:15\nBergen 09:40\nVoss 11:05'); });`
    },
    {
      id: 'fp-repair',
      title: 'Repair the program',
      instructions: `<p>This program has three mistakes. Repair it so that it prints <code>Ready</code> and then <code>It's time</code>. Read what the compiler says, and fix one thing at a time.</p>`,
      starter: dt`
void main() {
  print('Ready)
  print('It's time');
}`,
      hint: 'One quote is missing, one semicolon is missing, and one text contains a single quote. Put that one in double quotes.',
      solution: dt`
void main() {
  print('Ready');
  print("It's time");
}`,
      tests: dt`
test('prints both lines', () { expect(output, "Ready\nIt's time"); });`
    }
  ],
  quiz: [
    { q: 'Where does a Dart program start?', options: ['At the first line of the file', 'In the function <code>main</code>', 'At the first <code>print</code>', 'In the first class'], answer: 1, explain: 'The order of functions in the file does not matter. <code>main</code> is always called first.' },
    { q: 'What happens if you forget a semicolon?', options: ['Dart adds it for you', 'Only that line is skipped', 'The program does not compile, so nothing runs', 'It prints a warning and goes on'], answer: 2, explain: 'Unlike JavaScript, Dart never guesses.' },
    { q: 'Which line prints <code>It\'s late</code>?', options: ['<code>print(\'It\'s late\');</code>', '<code>print("It\'s late");</code>', '<code>print(It\'s late);</code>', '<code>print(\'It"s late\');</code>'], answer: 1, explain: 'Inside double quotes a single quote is an ordinary character.' },
    { q: 'What is special about <code>///</code>?', options: ['It switches off three lines', 'It is the same as <code>//</code>', 'It documents the thing below it, and tools can show it', 'It marks a mistake'], answer: 2, explain: 'Editors and <code>dart doc</code> read documentation comments.' }
  ]
});
