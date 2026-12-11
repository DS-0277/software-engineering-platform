window.LESSONS.push({
  id: 'hoisting',
  title: 'Hoisting & the Temporal Dead Zone',
  summary: 'Why you can call some functions before the line that creates them, why var gives undefined, and why let and const throw an error instead.',
  sections: [
    {
      heading: 'Code runs in two passes',
      html: `
        <p>Before JavaScript runs a block of code, it first <b>scans</b> it and sets up every name declared in it. Only then does it run the lines from top to bottom. This first pass is why some names exist "before" their line. People call it <b>hoisting</b>, as if the declarations were lifted to the top.</p>
        <p>What each kind of declaration gets in the first pass:</p>
        <table class="tbl">
          <tr><th>Declaration</th><th>After the first pass</th><th>Use it before its line?</th></tr>
          <tr><td><code>function f() {}</code></td><td>the whole function, ready to call</td><td>Yes, it works</td></tr>
          <tr><td><code>var x = 1</code></td><td>the name, set to <code>undefined</code></td><td>Yes, but you get <code>undefined</code></td></tr>
          <tr><td><code>let</code> / <code>const</code> / <code>class</code></td><td>the name, but <b>locked</b> (not initialized)</td><td>No: ReferenceError</td></tr>
        </table>`
    },
    {
      heading: 'Function declarations are fully hoisted',
      html: `
        <p>A function declaration (a statement that starts with the word <code>function</code>) is created in the first pass, so you can call it anywhere in its scope, even above it. This lets you put the main code at the top of a file and the helper functions below.</p>
        <p>A <b>function expression</b> (a function stored in a variable, including arrow functions) follows the rules of its variable instead.</p>`,
      examples: [
        {
          code: `console.log(double(4));   // works: declarations are ready before any line runs

function double(n) {
  return n * 2;
}`
        },
        {
          caption: 'A function expression in a const can not be called early:',
          code: `console.log(triple(4));

const triple = (n) => n * 3;`,
          expectError: true
        }
      ]
    },
    {
      heading: 'var: hoisted and set to undefined',
      html: `
        <p>A <code>var</code> name exists from the start of its function, with the value <code>undefined</code>, until its line assigns the real value. Reading it early does not crash, it silently gives <code>undefined</code>, which hides bugs.</p>
        <p><code>var</code> also ignores blocks: a <code>var</code> inside an <code>if</code> or a loop belongs to the whole function. These two surprises are the main reasons modern code uses <code>let</code> and <code>const</code>.</p>`,
      examples: [
        {
          code: `console.log(score);   // undefined, not an error
var score = 10;
console.log(score);   // 10

if (true) {
  var leaky = "I escaped the block";
}
console.log(leaky);`
        }
      ]
    },
    {
      heading: 'let and const: the temporal dead zone',
      html: `
        <p><code>let</code>, <code>const</code> and <code>class</code> names are also set up in the first pass, but they stay <b>uninitialized</b> until their line runs. The stretch of time between the start of the block and that line is called the <b>temporal dead zone (TDZ)</b>. Touching the name in the TDZ throws <code>ReferenceError: Cannot access 'x' before initialization</code>.</p>
        <p>This is a good thing: a loud error is much easier to fix than a silent <code>undefined</code>.</p>`,
      examples: [
        {
          code: `console.log(total);
let total = 5;`,
          expectError: true
        },
        {
          caption: 'The TDZ even hides an outer variable with the same name:',
          code: `const color = "red";
function paint() {
  console.log(color);     // which color? The inner one, still in its TDZ!
  const color = "blue";
}
paint();`,
          expectError: true
        }
      ]
    },
    {
      heading: 'The classic loop trap with var',
      html: `
        <p>Because <code>var</code> has one variable for the whole function, callbacks created in a loop all share it. With <code>let</code>, each turn of the loop gets a <b>fresh</b> variable. This is one of the most famous JavaScript interview questions.</p>`,
      examples: [
        {
          code: `const withVar = [];
for (var i = 0; i < 3; i++) withVar.push(() => i);
console.log(withVar.map((f) => f()));   // [3, 3, 3]: one shared i

const withLet = [];
for (let j = 0; j < 3; j++) withLet.push(() => j);
console.log(withLet.map((f) => f()));   // [0, 1, 2]: a new j each turn`
        }
      ],
      tip: 'Rules of thumb: use const by default, let when the value changes, never var. Declare things before you use them, except function declarations, which may live below the code that calls them.'
    }
  ],
  exercises: [
    {
      id: 'hoist-predict',
      title: 'Predict the output',
      instructions: `<p>Without running it in your head too hard: what does this code log? Set <code>answer</code> to an array of the four values in order (use <code>undefined</code> where the value is undefined).</p>
        <pre class="w-code">console.log(a);
var a = 1;
console.log(sayHi());
function sayHi() { return "hi"; }
console.log(a);
var b = a + 1;
console.log(b);</pre>`,
      starter: `const answer = [];`,
      hint: 'var a is undefined before its line. sayHi is fully hoisted. After the assignments a is 1 and b is 2.',
      solution: `const answer = [undefined, "hi", 1, 2];`,
      tests: `
        test('answer is right', () => assertEqual(answer, [undefined, 'hi', 1, 2]));
      `
    },
    {
      id: 'hoist-fix',
      title: 'Fix the TDZ error',
      instructions: `<p>This code crashes with "Cannot access 'TAX' before initialization". Reorder it (do not change <code>const</code> to <code>var</code>) so <code>priceWithTax(100)</code> returns <code>120</code> and the last line logs it.</p>`,
      starter: `console.log(priceWithTax(100));

const TAX = 0.2;
function priceWithTax(price) {
  return price + price * TAX;
}`,
      hint: 'The function is hoisted, but TAX is still in its TDZ when the first line runs. Move the const above the console.log.',
      solution: `const TAX = 0.2;
console.log(priceWithTax(100));

function priceWithTax(price) {
  return price + price * TAX;
}`,
      tests: `
        test('logs 120', () => assertEqual(output(), ['120']));
        test('still uses const', () => assert(/const\\s+TAX/.test(source) && !/var\\s/.test(source), 'Keep const TAX; just move it.'));
      `
    },
    {
      id: 'hoist-loop',
      title: 'Fix the loop callbacks',
      instructions: `<p><code>makeButtons(n)</code> should return an array of <code>n</code> functions, where the k-th function returns <code>"Button " + k</code> (starting at 0). It returns the same label every time. Fix it.</p>`,
      starter: `function makeButtons(n) {
  const handlers = [];
  for (var i = 0; i < n; i++) {
    handlers.push(() => "Button " + i);
  }
  return handlers;
}`,
      hint: 'Change var to let, so each turn of the loop gets its own i.',
      solution: `function makeButtons(n) {
  const handlers = [];
  for (let i = 0; i < n; i++) {
    handlers.push(() => "Button " + i);
  }
  return handlers;
}`,
      tests: `
        test('three buttons', () => assertEqual(makeButtons(3).map((f) => f()), ['Button 0', 'Button 1', 'Button 2']));
        test('one button', () => assertEqual(makeButtons(1)[0](), 'Button 0'));
      `
    }
  ],
  mistakes: [
    'Believing declarations physically move. Nothing moves: the engine just sets up names before running lines.',
    'Calling a function stored in a <code>const</code> (an arrow function, for example) above its line.',
    'Relying on <code>var</code> giving <code>undefined</code> early. It hides bugs; use <code>let</code>/<code>const</code> and get a clear error.',
    'Shadowing an outer name with a <code>const</code> of the same name, then reading it before the inner line.'
  ],
  recap: [
    'JavaScript sets up all declarations in a scope before running its lines (hoisting).',
    'Function declarations are ready to call; <code>var</code> starts as <code>undefined</code>.',
    '<code>let</code>, <code>const</code> and <code>class</code> are in the temporal dead zone until their line, and throw if used early.',
    '<code>let</code> in a loop makes a fresh variable each turn; <code>var</code> shares one.'
  ],
  project: {
    id: 'hoist-project',
    title: 'Project: A self-describing script',
    instructions: `<p>Write a small program laid out "top-down": the main code first, the helpers below. At the top, log the result of <code>summary([4, 8, 15, 16, 23, 42])</code>. Below that, define these as <b>function declarations</b>:</p>
      <ul>
        <li><code>summary(list)</code> returns the text <code>"min 4, max 42, mean 18"</code> (mean rounded to a whole number).</li>
        <li><code>min(list)</code>, <code>max(list)</code> and <code>mean(list)</code> helpers that <code>summary</code> uses.</li>
      </ul>`,
    starter: `// main code first
console.log(summary([4, 8, 15, 16, 23, 42]));

// helpers below
`,
    hint: 'function summary(list) { return "min " + min(list) + ", max " + max(list) + ", mean " + Math.round(mean(list)); } and so on. Use function declarations so they are hoisted.',
    solution: `// main code first
console.log(summary([4, 8, 15, 16, 23, 42]));

// helpers below
function summary(list) {
  return "min " + min(list) + ", max " + max(list) + ", mean " + Math.round(mean(list));
}
function min(list) { return Math.min(...list); }
function max(list) { return Math.max(...list); }
function mean(list) { return list.reduce((a, b) => a + b, 0) / list.length; }`,
    tests: `
      test('logs the summary', () => assertEqual(output(), ['min 4, max 42, mean 18']));
      test('summary works on other lists', () => assertEqual(summary([1, 2, 3, 4]), 'min 1, max 4, mean 3'));
      test('helpers work', () => { assertEqual(min([3, 1]), 1); assertEqual(max([3, 1]), 3); assertEqual(mean([2, 4]), 3); });
      test('main code is at the top', () => assert(source.indexOf('console.log(summary') < source.indexOf('function summary'), 'Keep the console.log above the function declarations.'));
    `,
    stretch: ['Add <code>median(list)</code> and include it in the summary.']
  },
  quiz: [
    { q: 'What does <code>console.log(x); var x = 5;</code> print?', options: ['5', 'undefined', 'ReferenceError', 'null'], answer: 1, explain: 'var is hoisted and set to undefined.' },
    { q: 'What does <code>console.log(y); let y = 5;</code> do?', options: ['Prints 5', 'Prints undefined', 'Throws a ReferenceError', 'Prints null'], answer: 2, explain: 'y is in the temporal dead zone.' },
    { q: 'Which can be called before the line where it is written?', options: ['const f = () => 1', 'let f = function () {}', 'function f() {}', 'class F {}'], answer: 2, explain: 'Only function declarations are fully hoisted.' },
    { q: 'Why does a loop with <code>let i</code> give each callback its own value?', options: ['let is faster', 'let creates a fresh binding each turn', 'let is hoisted', 'Callbacks copy variables'], answer: 1, explain: 'Each iteration gets a new i.' }
  ]
});
