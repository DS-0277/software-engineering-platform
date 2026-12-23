window.LESSONS.push({
  id: 'dart-start',
  title: 'What Dart Is',
  summary: 'One language for apps, servers, tools and web pages, and why people choose it.',
  sections: [
    {
      heading: 'A language made for building apps',
      html: `
        <p>Dart is a programming language from Google. It first appeared in 2011, and today it is best known as the language of <b>Flutter</b>, the toolkit for phone, desktop and web apps. Dart itself is wider than that: people also write servers, command-line tools and websites with it.</p>
        <p>If you have seen Java, JavaScript, C# or Kotlin, much of Dart will look familiar. Braces around blocks, classes, <code>if</code> and <code>for</code>. The surprises are in the details, and that is what this course is about.</p>`,
      examples: [
        { code: dt`
void main() {
  print('Hello from Dart!');
  print(6 * 7);
}` }
      ]
    },
    {
      heading: 'One language, two ways to run',
      html: `
        <p>Dart was designed around one idea: working on a program and shipping it need different things.</p>
        <ul><li>While you <b>work</b>, a just-in-time compiler (JIT) starts quickly and can swap code in a running program. Flutter calls this hot reload.</li><li>When you <b>ship</b>, an ahead-of-time compiler (AOT) turns the same code into machine code that starts at once.</li></ul>
        <p>For the web there are two more compilers. One writes JavaScript, the other writes WebAssembly. Your code stays the same.</p>`,
      examples: [
        { code: dt`
void main() {
  const targets = ['machine code', 'JavaScript', 'WebAssembly'];
  for (final target in targets) {
    print('The same Dart, compiled to $target');
  }
}` }
      ]
    },
    {
      heading: 'What makes it pleasant',
      html: `
        <p>Four things come up again and again when people explain why they like Dart:</p>
        <ul><li><b>Sound types.</b> If the compiler says a value is a whole number, it is one. That holds for missing values too (Chapter 3).</li><li><b>Waiting is easy.</b> <code>async</code> and <code>await</code> are part of the language, so slow things like network calls read like normal code (Chapter 10).</li><li><b>The tools come along.</b> One <code>dart</code> command formats, checks, tests, runs and compiles.</li><li><b>Everything is an object.</b> Numbers, text, functions and even <code>null</code> have a type and can be passed around.</li></ul>`,
      examples: [
        { code: dt`
void main() {
  print(7.isOdd);
  print((-4).abs());
  print('station'.length);
}` }
      ],
      tip: 'Every example in this course can be edited. The real Dart compiler runs in your browser, so whatever you try gives you the real answer.'
    },
    {
      heading: 'How this course works',
      html: `
        <p>Each lesson has a few short sections, a picture or a lab, exercises that check themselves, and a quiz. The labs play at a railway station: values travel, wait, get lost and arrive.</p>
        <p>The course covers the <b>language</b> and its own libraries. Flutter builds on top of it. If apps are your goal, learn Dart here first, and the last chapters will point you further.</p>`,
      examples: [
        { code: dt`
enum Weather { sunny, rainy, snowy }

String advice(Weather w) => switch (w) {
  .sunny => 'Take the bike',
  .rainy => 'Take the train',
  .snowy => 'Stay in bed',
};

void main() {
  for (final w in Weather.values) {
    print('\${w.name}: \${advice(w)}');
  }
}` }
      ]
    }
  ],
  exercises: [
    {
      id: 'ds-hello',
      title: 'Say hello',
      instructions: `<p>Change the program so that it prints exactly <code>Good morning, Dart!</code></p>`,
      starter: dt`
void main() {
  print('Good night!');
}`,
      hint: 'Only the text between the quotes has to change. Capitals, the comma and the exclamation mark count.',
      solution: dt`
void main() {
  print('Good morning, Dart!');
}`,
      tests: dt`
test('prints the greeting', () { expect(output, 'Good morning, Dart!'); });`
    },
    {
      id: 'ds-seconds',
      title: 'Let Dart calculate',
      instructions: `<p>Print how many seconds a day has. Let Dart do the calculation: 24 hours, 60 minutes, 60 seconds.</p>`,
      starter: dt`
void main() {
  print('24 * 60 * 60');
}`,
      hint: 'Something between quotes is text, and text is printed as it is. Take the quotes away.',
      solution: dt`
void main() {
  print(24 * 60 * 60);
}`,
      tests: dt`
test('prints 86400', () { expect(output, '86400'); });
test('Dart does the work', () { uses(r'\*', 'Write the multiplication, not the finished number.'); });`
    }
  ],
  quiz: [
    { q: 'What is Dart best known for today?', options: ['Operating systems', 'Flutter apps, although it can do much more', 'Spreadsheets', 'Only web pages'], answer: 1, explain: 'Flutter made Dart popular. The language also runs on servers, in the terminal and in the browser.' },
    { q: 'Why does Dart have both a JIT and an AOT compiler?', options: ['One is for Windows, one for Mac', 'One is best while you work, the other for the finished program', 'The JIT compiler is outdated', 'One checks types, the other does not'], answer: 1, explain: 'Quick starts and swapping code while you develop, machine code when you ship.' },
    { q: 'Which of these is an object in Dart?', options: ['Only things made from a class you wrote', 'Everything except numbers', 'Everything except <code>null</code>', 'Everything, also numbers, functions and <code>null</code>'], answer: 3, explain: 'That is why you can write <code>7.isOdd</code>.' },
    { q: 'What can the <code>dart</code> command do?', options: ['Only run programs', 'Run, format, check, test and compile', 'Only install packages', 'Draw user interfaces'], answer: 1, explain: 'One tool for the whole job. Chapters 13 and 14 use it a lot.' }
  ]
});
