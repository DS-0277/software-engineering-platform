window.LESSONS.push({
  id: 'functions',
  title: 'Functions',
  summary: 'Package code into reusable recipes that take inputs and give back answers.',
  sections: [
    {
      heading: 'What is a function?',
      html: `
        <p>A <b>function</b> is a reusable recipe: a named block of code you can run whenever you want. You <b>declare</b> it once, then <b>call</b> it as many times as you like by writing its name followed by <code>( )</code>.</p>`,
      examples: [
        {
          code: `function sayHello() {
  console.log("Hello!");
}

sayHello();
sayHello();
sayHello();`
        }
      ]
    },
    {
      heading: 'Inputs (parameters) and answers (return)',
      html: `
        <p>Functions get more useful with <b>parameters</b>: inputs that go inside the brackets. A function can also give an answer back with <code>return</code>.</p>
        <div class="visual">
          <div class="vstep">3 and 2</div><div class="varrow">→</div>
          <div class="vstep big">add(a, b)</div><div class="varrow">→</div>
          <div class="vstep">5</div>
        </div>
        <p><code>return</code> sends a value back <b>and stops</b> the function. It is different from <code>console.log</code>, which only <i>shows</i> something on the screen.</p>`,
      examples: [
        {
          code: `function add(a, b) {
  return a + b;
}

const result = add(2, 3);
console.log(result);
console.log(add(10, 5));`
        }
      ],
      tip: 'If your function prints the right answer but a check says "got undefined", you probably used console.log where you needed return.'
    },
    {
      heading: 'Arrow functions and default values',
      html: `
        <p>An <b>arrow function</b> is a shorter way to write a function. If the body is a single expression, the answer is returned automatically.</p>
        <p>A <b>default value</b> is used when nobody provides that input.</p>`,
      examples: [
        {
          code: `const square = (n) => n * n;
console.log(square(4));

function greet(name = "friend") {
  return "Hello, " + name + "!";
}
console.log(greet());
console.log(greet("Sam"));`
        }
      ]
    },
    {
      heading: 'Scope: what a function keeps private',
      html: `
        <p>A variable created <b>inside</b> a function only exists inside it. Outside code cannot see it. This keeps functions tidy and safe.</p>`,
      examples: [
        {
          code: `function makeMessage() {
  const secret = "inside the function";
  return secret;
}

console.log(makeMessage());

// Remove the // below to see the error. secret is private!
// console.log(secret);`
        }
      ]
    },
    {
      heading: 'Functions can be passed around',
      html: `
        <p>In JavaScript a function is a value, just like a number. You can hand a function to another function. This idea powers array tools like <code>map</code> and <code>filter</code> in the next lesson.</p>`,
      examples: [
        {
          code: `function repeat(times, action) {
  for (let i = 1; i <= times; i++) {
    action(i);
  }
}

repeat(3, (step) => console.log("Step " + step));`
        }
      ]
    }
  ],
  exercises: [
    {
      id: 'fn-greet',
      title: 'Write a greeting function',
      instructions: `<p>Write a function called <code>greet</code> that takes a <code>name</code> and <b>returns</b> the text <code>Hello, NAME!</code> (with the real name). For example <code>greet("Ada")</code> returns <code>"Hello, Ada!"</code>.</p>`,
      starter: `// Write the greet function below
`,
      hint: 'function greet(name) { return "Hello, " + name + "!"; }',
      solution: `function greet(name) {
  return "Hello, " + name + "!";
}`,
      tests: `
        test('greet("Ada") returns "Hello, Ada!"', () => assertEqual(greet('Ada'), 'Hello, Ada!'));
        test('greet("Sam") returns "Hello, Sam!"', () => assertEqual(greet('Sam'), 'Hello, Sam!'));
      `
    },
    {
      id: 'fn-square',
      title: 'Your first arrow function',
      instructions: `<p>Create a <b>const</b> called <code>square</code> that holds an <b>arrow function</b>. It takes one number and returns that number multiplied by itself.</p>`,
      starter: `// const square = ...
`,
      hint: 'const square = (n) => n * n;',
      solution: `const square = (n) => n * n;`,
      tests: `
        test('square(5) is 25', () => assertEqual(square(5), 25));
        test('square(-3) is 9', () => assertEqual(square(-3), 9));
        test('square is an arrow function', () => assert(source.includes('=>'), 'Use the arrow => to write it.'));
      `
    },
    {
      id: 'fn-power',
      title: 'A default value',
      instructions: `<p>Write <code>power(base, exponent)</code> that returns <code>base</code> multiplied by itself <code>exponent</code> times. If no exponent is given, it should use <code>2</code>.</p>
        <p>Examples: <code>power(3)</code> is <code>9</code> and <code>power(2, 3)</code> is <code>8</code>.</p>`,
      starter: `function power(base, exponent) {

}`,
      hint: 'Give exponent a default: function power(base, exponent = 2) and then return base ** exponent;',
      solution: `function power(base, exponent = 2) {
  return base ** exponent;
}`,
      tests: `
        test('power(3) is 9', () => assertEqual(power(3), 9));
        test('power(2, 3) is 8', () => assertEqual(power(2, 3), 8));
        test('power(5, 0) is 1', () => assertEqual(power(5, 0), 1));
      `
    },
    {
      id: 'fn-max',
      title: 'Challenge: the biggest of three',
      instructions: `<p>Write <code>maxOfThree(a, b, c)</code> that returns the <b>biggest</b> of the three numbers. Try to do it with <code>if</code> statements (without <code>Math.max</code>) for practice.</p>`,
      starter: `function maxOfThree(a, b, c) {

}`,
      hint: 'Start with let biggest = a; then if (b > biggest) { biggest = b; } and the same for c. Finally return biggest.',
      solution: `function maxOfThree(a, b, c) {
  let biggest = a;
  if (b > biggest) {
    biggest = b;
  }
  if (c > biggest) {
    biggest = c;
  }
  return biggest;
}`,
      tests: `
        test('maxOfThree(1, 5, 3) is 5', () => assertEqual(maxOfThree(1, 5, 3), 5));
        test('maxOfThree(9, 2, 4) is 9', () => assertEqual(maxOfThree(9, 2, 4), 9));
        test('maxOfThree(-1, -5, -3) is -1', () => assertEqual(maxOfThree(-1, -5, -3), -1));
        test('maxOfThree(7, 7, 7) is 7', () => assertEqual(maxOfThree(7, 7, 7), 7));
        test('maxOfThree(1, 2, 8) is 8', () => assertEqual(maxOfThree(1, 2, 8), 8));
      `
    }
  ],
  mistakes: [
    'Forgetting <code>return</code>. Without it, the function gives back <code>undefined</code>.',
    'Calling a function without brackets: <code>add</code> is the function itself, <code>add(1, 2)</code> runs it.',
    'Writing code after a <code>return</code> line. It never runs.'
  ],
  recap: [
    'A function is a reusable recipe. Declare it once, call it many times with <code>name()</code>.',
    'Parameters are inputs. <code>return</code> sends an answer back and ends the function.',
    'Arrow functions are a short form: <code>(a, b) =&gt; a + b</code>. Variables made inside a function stay inside it (scope).'
  ],
  project: {
    id: 'functions-project',
    title: 'Project: Mini calculator',
    instructions: `<p>Build the engine of a calculator.</p>
      <ol>
        <li><code>calculate(a, operator, b)</code> returns the answer for <code>"+"</code>, <code>"-"</code>, <code>"*"</code>, and <code>"/"</code>.
          Dividing by zero returns the text <code>"Cannot divide by zero"</code>. Any other operator returns <code>"Unknown operator"</code>.</li>
        <li><code>describe(a, operator, b)</code> returns a sentence like <code>"2 + 3 = 5"</code>. It should call your <code>calculate</code> function.</li>
      </ol>`,
    starter: `function calculate(a, operator, b) {
  
}

function describe(a, operator, b) {
  
}`,
    hint: 'A switch on the operator works well: case "+": return a + b; ... and default: return "Unknown operator". For division, check b === 0 first.',
    solution: `function calculate(a, operator, b) {
  switch (operator) {
    case "+":
      return a + b;
    case "-":
      return a - b;
    case "*":
      return a * b;
    case "/":
      return b === 0 ? "Cannot divide by zero" : a / b;
    default:
      return "Unknown operator";
  }
}

function describe(a, operator, b) {
  return a + " " + operator + " " + b + " = " + calculate(a, operator, b);
}`,
    tests: `
      test('adds', () => assertEqual(calculate(2, '+', 3), 5));
      test('subtracts', () => assertEqual(calculate(10, '-', 4), 6));
      test('multiplies', () => assertEqual(calculate(6, '*', 7), 42));
      test('divides', () => assertEqual(calculate(20, '/', 5), 4));
      test('division by zero', () => assertEqual(calculate(5, '/', 0), 'Cannot divide by zero'));
      test('unknown operator', () => assertEqual(calculate(5, '%', 2), 'Unknown operator'));
      test('describe(2, "+", 3)', () => assertEqual(describe(2, '+', 3), '2 + 3 = 5'));
      test('describe(8, "/", 0)', () => assertEqual(describe(8, '/', 0), '8 / 0 = Cannot divide by zero'));
    `,
    stretch: [
      'Add the power operator <code>"**"</code> and the remainder operator <code>"%"</code>.',
      'Make <code>calculate</code> return an error message if <code>a</code> or <code>b</code> is not a number.'
    ]
  },
  quiz: [
    {
      q: 'What does <code>return</code> do?',
      options: ['Prints a value on the screen', 'Sends a value back and stops the function', 'Repeats the function', 'Creates a variable'],
      answer: 1,
      explain: 'return hands the answer back to whoever called the function, and ends the function right there.'
    },
    {
      q: 'What is <code>x</code>? <code>function add(a, b) { console.log(a + b); } const x = add(1, 2);</code>',
      options: ['3', 'undefined', '"3"', 'An error'],
      answer: 1,
      explain: 'The function prints 3 but never returns anything, so x is undefined.'
    },
    {
      q: 'Which one is a valid arrow function?',
      options: ['const f = (x) => x * 2;', 'const f => (x) x * 2;', 'function => f(x) { x * 2 }', 'f(x) => return x'],
      answer: 0,
      explain: 'The shape is: (inputs) => answer.'
    },
    {
      q: 'What does this print? <code>function hi(name = "you") { return "Hi " + name; } console.log(hi());</code>',
      options: ['Hi undefined', 'Hi you', 'Hi', 'An error'],
      answer: 1,
      explain: 'No name was given, so the default "you" is used.'
    }
  ]
});
