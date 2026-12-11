window.LESSONS.push({
  id: 'variables',
  title: 'Variables & Data Types',
  summary: 'Store information in named boxes, and learn the basic kinds of values: text, numbers, and true/false.',
  sections: [
    {
      heading: 'A variable is a labeled box',
      html: `
        <p>A <b>variable</b> stores a value so you can use it later. Think of a box with a label on it. The label is the <b>name</b>, and what is inside is the <b>value</b>.</p>
        <div class="visual">
          <div class="vbox"><span class="vlabel">age</span><span class="vvalue">25</span></div>
          <div class="vbox"><span class="vlabel">name</span><span class="vvalue">"Ada"</span></div>
          <div class="vbox"><span class="vlabel">isHappy</span><span class="vvalue">true</span></div>
        </div>
        <p>You create a variable with <code>let</code> or <code>const</code>, then the name, then <code>=</code>, then the value.</p>`,
      examples: [
        {
          code: `let age = 25;
console.log(age);

age = 26;          // change the value
console.log(age);`
        }
      ]
    },
    {
      heading: 'let or const?',
      html: `
        <ul>
          <li><code>const</code> = a value that <b>will not change</b>. Use this first.</li>
          <li><code>let</code> = a value that <b>will change</b> later (like a score).</li>
          <li>You may see <code>var</code> in old code. Avoid it.</li>
        </ul>
        <p><b>Naming rules:</b> no spaces, do not start with a number, and capital letters matter (<code>score</code> and <code>Score</code> are different). Most people write names like <code>myHighScore</code> (this style is called camelCase).</p>`,
      examples: [
        {
          code: `const birthYear = 2000;
let score = 0;
score = score + 10;
console.log(score);

// Remove the // at the start of the next line to see an error:
// birthYear = 2001;`
        }
      ]
    },
    {
      heading: 'Kinds of values (data types)',
      html: `
        <ul>
          <li><b>string</b>: text, always inside quotes. <code>"hello"</code></li>
          <li><b>number</b>: whole or decimal numbers. <code>42</code> and <code>3.14</code></li>
          <li><b>boolean</b>: only <code>true</code> or <code>false</code></li>
          <li><b>undefined</b>: a variable that has no value yet</li>
          <li><b>null</b>: "nothing", set on purpose</li>
        </ul>
        <p>Use <code>typeof</code> to ask JavaScript what kind a value is. Numbers can use <code>+ - * /</code>, and also <code>%</code> (the remainder after dividing) and <code>**</code> (power).</p>`,
      examples: [
        {
          code: `console.log(typeof "hello");   // string
console.log(typeof 42);        // number
console.log(typeof true);      // boolean

let notSetYet;
console.log(notSetYet);        // undefined

console.log(10 % 3);           // 1  (10 divided by 3 leaves 1)
console.log(2 ** 3);           // 8  (2 times 2 times 2)`
        }
      ]
    },
    {
      heading: 'Working with text',
      html: `
        <p>You can join text with <code>+</code>. A nicer way is a <b>template literal</b>: use backticks (the <code>\`</code> key, usually above Tab) and put variables inside <code>\${ }</code>.</p>
        <p>Text also has built-in tools. <code>.length</code> counts characters, and <code>.toUpperCase()</code> makes capitals.</p>`,
      examples: [
        {
          code: `const name = "Ada";
const age = 30;

console.log("Hello, " + name);
console.log(\`\${name} is \${age} years old\`);
console.log(name.length);
console.log(name.toUpperCase());`
        }
      ]
    }
  ],
  exercises: [
    {
      id: 'var-declare',
      title: 'Create two variables',
      instructions: `<ol>
        <li>Create a <code>const</code> called <code>language</code> with the value <code>"JavaScript"</code>.</li>
        <li>Create a <code>let</code> called <code>score</code> that starts at <code>0</code>, then change it so it ends up as <code>10</code>.</li></ol>`,
      starter: `// 1. Create the const called language


// 2. Create the let called score (start at 0)


// 3. Change score to 10

`,
      hint: 'const language = "JavaScript";  then  let score = 0;  and on a new line  score = 10;',
      solution: `const language = "JavaScript";
let score = 0;
score = 10;`,
      tests: `
        test('language is "JavaScript"', () => assertEqual(language, 'JavaScript'));
        test('language was made with const', () => assert(/const\\s+language\\b/.test(source), 'Use the word const to create language.'));
        test('score ends as 10', () => assertEqual(score, 10));
        test('score was made with let', () => assert(/let\\s+score\\b/.test(source), 'Use the word let to create score.'));
      `
    },
    {
      id: 'var-template',
      title: 'Build a sentence',
      instructions: `<p>Create a variable called <code>message</code> that uses a <b>template literal</b> (backticks) to build this sentence from the variables above it:</p><p><code>Ada is 30 years old</code></p>`,
      starter: `const name = "Ada";
const age = 30;

// Create message below
`,
      hint: 'Start and end with backticks, and put the variables inside ${ }, like: `${name} is ...`',
      solution: `const name = "Ada";
const age = 30;

const message = \`\${name} is \${age} years old\`;`,
      tests: `
        test('message is "Ada is 30 years old"', () => assertEqual(message, 'Ada is 30 years old'));
        test('message uses a template literal', () => assert(source.includes('$' + '{') && source.includes('\`'), 'Use backticks and \$' + '{ } to put the variables inside the text.'));
      `
    },
    {
      id: 'var-text',
      title: 'Shout it!',
      instructions: `<p>You are given a word. Create two variables:</p>
        <ul><li><code>shout</code>: the word in capital letters with <code>!</code> added at the end (so <code>"JAVASCRIPT!"</code>).</li>
        <li><code>letters</code>: how many characters the word has.</li></ul>`,
      starter: `const word = "javascript";

// Create shout and letters below
`,
      hint: 'word.toUpperCase() gives capitals. Add "!" with +. And word.length counts the characters.',
      solution: `const word = "javascript";

const shout = word.toUpperCase() + "!";
const letters = word.length;`,
      tests: `
        test('shout is "JAVASCRIPT!"', () => assertEqual(shout, 'JAVASCRIPT!'));
        test('letters is 10', () => assertEqual(letters, 10));
      `
    }
  ],
  mistakes: [
    'Using <code>const</code> and then trying to change the value later. Use <code>let</code> if it will change.',
    'Mixing up capital letters: <code>myScore</code> and <code>myscore</code> are two different names.',
    'Forgetting quotes: <code>"5"</code> is text, <code>5</code> is a number.'
  ],
  recap: [
    'A variable is a named box that holds a value. Create it with <code>const</code> (will not change) or <code>let</code> (will change).',
    'The basic types are string, number, boolean, undefined, and null. <code>typeof</code> tells you which one a value is.',
    'Template literals use backticks and <code>${ }</code> to put values inside text.'
  ],
  project: {
    id: 'variables-project',
    title: 'Project: Pizza order receipt',
    instructions: `<p>A customer ordered pizza. Use variables to calculate the bill and print a small receipt.</p>
      <ol>
        <li>Create <code>subtotal</code>: the <code>price</code> multiplied by the <code>quantity</code>.</li>
        <li>Create <code>total</code>: the <code>subtotal</code> plus the <code>deliveryFee</code>.</li>
        <li>Use <b>template literals</b> to print exactly these three lines:
          <pre class="inline-pre">Order: 3 x Margherita
Subtotal: $36
Total: $41</pre></li>
      </ol>
      <p class="note">Your code must still work if the numbers at the top change, so use the variables instead of typing 36 or 41 yourself.</p>`,
    starter: `const pizzaName = "Margherita";
const price = 12;
const quantity = 3;
const deliveryFee = 5;

// 1. subtotal
// 2. total
// 3. print the three lines
`,
    hint: 'console.log(`Order: ${quantity} x ${pizzaName}`); For the money lines, put a $ before the ${ }: `Subtotal: $${subtotal}`',
    solution: `const pizzaName = "Margherita";
const price = 12;
const quantity = 3;
const deliveryFee = 5;

const subtotal = price * quantity;
const total = subtotal + deliveryFee;

console.log(\`Order: \${quantity} x \${pizzaName}\`);
console.log(\`Subtotal: $\${subtotal}\`);
console.log(\`Total: $\${total}\`);`,
    tests: `
      test('subtotal is price times quantity', () => assertEqual(subtotal, 36));
      test('total is subtotal plus delivery', () => assertEqual(total, 41));
      test('prints the three receipt lines', () => assertEqual(output(), ['Order: 3 x Margherita', 'Subtotal: $36', 'Total: $41']));
      test('uses the variables (not typed-in numbers)', () => assert(!/\\b(36|41)\\b/.test(source.split('//')[0].replace(/const [^\\n]*\\n/g, '')) || /\\$\\{/.test(source), 'Use \\$' + '{subtotal} and \\$' + '{total} in your template literals.'));
    `,
    stretch: [
      'Add a <code>discount</code> variable (10 percent off the subtotal) and print a fourth line.',
      'Print the pizza name in capital letters using <code>.toUpperCase()</code>.'
    ]
  },
  quiz: [
    {
      q: 'Which keyword creates a variable that can <b>not</b> be changed later?',
      options: ['let', 'const', 'var', 'new'],
      answer: 1,
      explain: 'const means constant: the value stays the same.'
    },
    {
      q: 'What does <code>typeof 3.14</code> give you?',
      options: ['"decimal"', '"float"', '"number"', '"string"'],
      answer: 2,
      explain: 'JavaScript has one number type for whole numbers and decimals.'
    },
    {
      q: 'Which one is a good variable name?',
      options: ['my score', '2ndPlace', 'myScore', 'my-score'],
      answer: 2,
      explain: 'Names cannot have spaces or dashes, and cannot start with a number. myScore (camelCase) is perfect.'
    },
    {
      q: 'What does this print? <code>const city = "Rome"; console.log(\`Welcome to \${city}\`);</code>',
      options: ['Welcome to city', 'Welcome to Rome', 'Welcome to ${city}', 'An error'],
      answer: 1,
      explain: 'Inside a template literal, ${city} is replaced by the value of city.'
    },
    {
      q: 'What does this print? <code>let x; console.log(x);</code>',
      options: ['0', 'null', 'undefined', 'An error'],
      answer: 2,
      explain: 'A variable with no value yet is undefined.'
    }
  ]
});
