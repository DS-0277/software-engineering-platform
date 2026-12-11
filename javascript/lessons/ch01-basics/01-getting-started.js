window.LESSONS.push({
  id: 'start',
  title: 'Getting Started',
  summary: 'Meet JavaScript, run your very first line of code, and learn how this course works.',
  sections: [
    {
      heading: 'What is JavaScript?',
      html: `
        <p><b>JavaScript</b> is a programming language. It is what makes websites <i>do</i> things: buttons that react when you click them, menus that open, games, forms, and much more. It also runs outside the browser (with a tool called Node.js), so you can use it to build almost anything.</p>
        <p>This course teaches by <b>doing</b>. Every code box you see is <b>live</b>: you can change the code and press <b>Run</b> (or press <code>Ctrl + Enter</code> on Windows, <code>Cmd + Enter</code> on Mac) to see what happens. You cannot break anything, so be curious!</p>`,
      examples: [
        { caption: 'Press Run to see this code in action:', code: `console.log("Hello, world!");` }
      ]
    },
    {
      heading: 'console.log: your best friend',
      html: `
        <p><code>console.log(...)</code> prints something to the output. You will use it all the time to see what your code is doing.</p>
        <ul>
          <li>Text must be inside quotes: <code>"like this"</code>.</li>
          <li>Numbers do not need quotes: <code>42</code>.</li>
          <li>You can print several things at once by separating them with commas.</li>
          <li>Most lines end with a semicolon <code>;</code>.</li>
        </ul>`,
      examples: [
        {
          caption: 'Try changing the text and numbers:',
          code: `console.log("I am learning JavaScript");
console.log(2 + 3);
console.log("Total:", 10 * 4);`
        }
      ]
    },
    {
      heading: 'Comments: notes for humans',
      html: `
        <p>Anything after <code>//</code> on a line is a <b>comment</b>. JavaScript ignores it. Use comments to explain your code, or to turn a line off for a moment.</p>`,
      examples: [
        {
          code: `// This line is only a note. JavaScript skips it.
console.log("This line runs.");
// console.log("This line is switched off.");`
        }
      ]
    },
    {
      heading: 'Errors are normal',
      html: `
        <p>Every programmer sees errors every day. An error is not a failure: it is a message that tells you what to fix. Run the code below on purpose and read the red message.</p>`,
      examples: [
        {
          caption: 'This breaks on purpose, because nickname was never created:',
          code: `console.log(nickname);`,
          expectError: true
        }
      ],
      tip: 'When you see a red error, read it slowly. It usually names the problem. Then fix it and run again.'
    },
    {
      heading: 'How the exercises work: a first look at functions',
      html: `
        <p>From the next lessons on, many exercises ask you to <b>finish a function</b>. You do not need to master functions yet (Lesson 2.1 teaches them properly). You only need to recognise the shape:</p>
        <ul>
          <li>A <b>function</b> is a named block of code. The word <code>function</code> starts it, and the code lives between the curly braces <code>{ }</code>.</li>
          <li>The names inside the round brackets, like <code>(a, b)</code>, are the <b>inputs</b> the function receives.</li>
          <li><code>return</code> hands the <b>answer</b> back and ends the function. Whatever comes after <code>return</code> is the answer.</li>
        </ul>
        <p>The app tests your work by calling your function with different inputs and checking the answer it returns. You write only the part between the braces.</p>`,
      examples: [
        {
          caption: 'A finished function. Change the numbers in the last line and run it:',
          code: `function add(a, b) {
  return a + b;
}

console.log(add(2, 3));    // 5
console.log(add(10, 4));   // 14`
        }
      ],
      tip: 'A function only runs when something <b>calls</b> it by writing its name and brackets, like <code>add(2, 3)</code>. In the exercises, the tests do the calling for you.'
    }
  ],
  exercises: [
    {
      id: 'start-hello',
      title: 'Say hello',
      instructions: `<p>Use <code>console.log</code> to print exactly this text:</p><p><code>Hello, JavaScript!</code></p>`,
      starter: `// Write your code below this line
`,
      hint: 'Put the text inside quotes, inside the brackets: console.log("...");',
      solution: `console.log("Hello, JavaScript!");`,
      tests: `
        test('prints "Hello, JavaScript!"', () => {
          assert(output().includes('Hello, JavaScript!'), 'Your output should contain exactly: Hello, JavaScript!');
        });
      `
    },
    {
      id: 'start-math',
      title: 'Math and messages',
      instructions: `<p>Print <b>two lines</b>:</p>
        <ol><li>The result of <code>7 * 6</code> (let JavaScript do the math).</li>
        <li>The text <code>Done!</code></li></ol>`,
      starter: `// Line 1: print the result of 7 * 6
// Line 2: print the text Done!
`,
      hint: 'Use console.log twice. The first one has no quotes: console.log(7 * 6);',
      solution: `console.log(7 * 6);
console.log("Done!");`,
      tests: `
        test('first line is 42', () => assertEqual(output()[0], '42'));
        test('second line is Done!', () => assertEqual(output()[1], 'Done!'));
      `
    }
  ],
  mistakes: [
    'Forgetting the quotes around text: <code>console.log(Hello)</code> looks for a variable called Hello.',
    'Forgetting a closing bracket or quote. Every <code>(</code> needs a <code>)</code>, and every opening quote needs a closing one.'
  ],
  recap: [
    'JavaScript makes web pages do things, and it also runs outside the browser.',
    '<code>console.log(...)</code> prints values so you can see what your code is doing.',
    'Comments start with <code>//</code>. JavaScript ignores them.',
    'Error messages are clues. Read them calmly, then fix the problem.'
  ],
  quiz: [
    {
      q: 'Which line prints text to the output?',
      options: ['print("hi")', 'console.log("hi")', 'echo "hi"', 'say("hi")'],
      answer: 1,
      explain: 'In JavaScript we use console.log(...) to print things.'
    },
    {
      q: 'What does this line do? <code>// console.log("hi");</code>',
      options: ['Prints hi', 'Nothing, because it is a comment', 'Causes an error', 'Prints // hi'],
      answer: 1,
      explain: 'Everything after // is a comment, so JavaScript skips it.'
    },
    {
      q: 'What does <code>console.log(2 + 3);</code> print?',
      options: ['2 + 3', '5', '23', 'Nothing'],
      answer: 1,
      explain: 'JavaScript calculates 2 + 3 first, then prints the result: 5.'
    },
    {
      q: 'You see a red error message. What is the best thing to do?',
      options: ['Give up', 'Read the message, because it usually tells you what to fix', 'Restart your computer', 'Delete all your code'],
      answer: 1,
      explain: 'Error messages are clues. Reading them is the fastest way to fix a problem.'
    }
  ]
});
