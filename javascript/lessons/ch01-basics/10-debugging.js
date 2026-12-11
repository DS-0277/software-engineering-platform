window.LESSONS.push({
  id: 'debugging',
  title: 'Debugging Basics',
  summary: 'Every programmer writes bugs. Learn a calm, step-by-step way to find them: read the error, look at the values, shrink the problem, and use the browser\'s debugger.',
  sections: [
    {
      heading: 'Bugs come in three kinds',
      html: `
        <ol>
          <li><b>Syntax errors</b>: the code is not valid JavaScript (a missing bracket or quote). Nothing runs at all. The message points near the problem.</li>
          <li><b>Runtime errors</b>: the code starts, then crashes on one line (for example, reading a property of <code>undefined</code>). You get a red message with the line.</li>
          <li><b>Logic errors</b>: no message at all, the answer is just wrong. These are the hardest, and where the techniques in this lesson help most.</li>
        </ol>`,
      examples: [
        { caption: 'A syntax error (the closing bracket is missing):', code: `console.log("hello";`, expectError: true },
        { caption: 'A runtime error:', code: `const user = undefined;
console.log("before the crash");
console.log(user.name);
console.log("never printed");`, expectError: true },
        { caption: 'A logic error: it runs fine, but the average is wrong. Can you spot why?', code: `const scores = [8, 6, 10];
let total = 0;
for (const s of scores) total += s;
console.log("Average:", total / 2);` }
      ]
    },
    {
      heading: 'Step 1: read the error message',
      html: `
        <p>An error message has three useful parts. Read them in this order:</p>
        <ol>
          <li>The <b>type</b>: <code>TypeError</code>, <code>ReferenceError</code>, <code>SyntaxError</code>, <code>RangeError</code>.</li>
          <li>The <b>message</b>: what went wrong, in words.</li>
          <li>The <b>location</b>: the file and line (in the browser console, and in the stack trace).</li>
        </ol>
        <table class="tbl">
          <tr><th>You see</th><th>It usually means</th></tr>
          <tr><td><code>ReferenceError: x is not defined</code></td><td>A typo in a name, or using a variable outside its scope.</td></tr>
          <tr><td><code>TypeError: Cannot read properties of undefined</code></td><td>Something you expected to be an object is <code>undefined</code>. Look at where it came from.</td></tr>
          <tr><td><code>TypeError: x is not a function</code></td><td>A typo in a method name, or the value is not what you think.</td></tr>
          <tr><td><code>RangeError: Maximum call stack size exceeded</code></td><td>A function calls itself forever.</td></tr>
        </table>`
    },
    {
      heading: 'Step 2: look at the values',
      html: `
        <p>Most bugs are a value that is not what you think it is. Stop guessing and <b>print it</b>. A few habits make this much faster:</p>
        <ul>
          <li>Label your logs: <code>console.log("total:", total)</code>, not just <code>console.log(total)</code>.</li>
          <li>Print inside loops to see every step.</li>
          <li>Print the <b>type</b> too when it might be a string: <code>console.log(typeof x, x)</code>.</li>
          <li>In the real browser console, <code>console.table(array)</code> shows arrays of objects as a table, and <code>console.error</code> and <code>console.warn</code> stand out in red and yellow.</li>
        </ul>`,
      examples: [
        {
          caption: 'Printing each step shows exactly where it goes wrong:',
          code: `function addTax(price) {
  return price + price * 0.2;
}
const prices = ["10", 20, "5"];   // data from a form: some are strings!
let total = 0;
for (const p of prices) {
  const withTax = addTax(p);
  console.log("p:", typeof p, p, "→ withTax:", withTax);
  total += withTax;
}
console.log("total:", total);`
        }
      ],
      tip: 'Once you find the bug, delete your debugging logs (or turn them into comments) so they do not clutter the output.'
    },
    {
      heading: 'Step 3: shrink the problem',
      html: `
        <p>If a big piece of code fails, make it smaller until the bug has nowhere to hide:</p>
        <ul>
          <li><b>Test one function alone</b> with a simple input you can check by hand.</li>
          <li><b>Comment out half</b> the code. Does the problem remain? Then it is in the other half. Repeat. (This is a binary search for bugs.)</li>
          <li><b>Explain it out loud</b>, line by line, to a friend or a rubber duck. Saying what each line does often reveals the line that does something else.</li>
          <li><b>Check your assumptions</b>: write a check that fails loudly when something is wrong.</li>
        </ul>`,
      examples: [
        {
          caption: 'A tiny check function that stops the program when an assumption is wrong:',
          code: `function check(condition, message) {
  if (!condition) throw new Error("Check failed: " + message);
}

function average(list) {
  check(Array.isArray(list), "list must be an array");
  check(list.length > 0, "list must not be empty");
  return list.reduce((a, b) => a + b, 0) / list.length;
}
console.log(average([2, 4, 6]));
console.log(average([]));`,
          expectError: true
        }
      ]
    },
    {
      heading: 'Step 4: use the debugger',
      html: `
        <p>Every browser has a <b>debugger</b> in its developer tools (press <code>F12</code>, or <code>Cmd + Option + I</code> on a Mac, then open <b>Sources</b>). It lets you pause the program and look inside it:</p>
        <ul>
          <li><b>Breakpoint</b>: click a line number to pause there. Or write the word <code>debugger;</code> in your code: when the dev tools are open, the program pauses on that line.</li>
          <li><b>Step over</b> runs one line. <b>Step into</b> goes inside a function call. <b>Step out</b> finishes the current function.</li>
          <li><b>Scope / Watch</b> panels show every variable's current value. You can even hover over a variable in the code.</li>
          <li>The <b>Call Stack</b> panel shows which functions called which to get here.</li>
        </ul>
        <p>Try the stepper below: it works just like the real debugger.</p>`,
      examples: [
        {
          caption: 'In a real browser with dev tools open, this would pause on the debugger line. (Here it just runs.)',
          code: `function findMax(list) {
  let max = 0;
  for (const n of list) {
    debugger;          // pauses here when dev tools are open
    if (n > max) max = n;
  }
  return max;
}
console.log(findMax([-5, -2, -9]));   // prints 0. Why? Step through to see!`
        }
      ]
    }
  ],
  exercises: [
    {
      id: 'dbg-average',
      title: 'Fix the average',
      instructions: `<p><code>average(list)</code> should return the average of the numbers, but it gives wrong answers. Find and fix the bug.</p>`,
      starter: `function average(list) {
  let total = 0;
  for (const n of list) total += n;
  return total / 2;
}`,
      hint: 'Print total and list.length. The divisor should depend on how many numbers there are.',
      solution: `function average(list) {
  let total = 0;
  for (const n of list) total += n;
  return total / list.length;
}`,
      tests: `
        test('average([8, 6, 10]) is 8', () => assertEqual(average([8, 6, 10]), 8));
        test('average([5]) is 5', () => assertEqual(average([5]), 5));
        test('average([1, 2, 3, 4]) is 2.5', () => assertEqual(average([1, 2, 3, 4]), 2.5));
      `
    },
    {
      id: 'dbg-max',
      title: 'Fix findMax',
      instructions: `<p><code>findMax(list)</code> works for positive numbers but returns <code>0</code> for <code>[-5, -2, -9]</code>. Fix it so it works for any non-empty list.</p>`,
      starter: `function findMax(list) {
  let max = 0;
  for (const n of list) {
    if (n > max) max = n;
  }
  return max;
}`,
      hint: 'Starting at 0 is the assumption that breaks. Start with the first item instead: let max = list[0];',
      solution: `function findMax(list) {
  let max = list[0];
  for (const n of list) {
    if (n > max) max = n;
  }
  return max;
}`,
      tests: `
        test('positive numbers', () => assertEqual(findMax([3, 9, 4]), 9));
        test('all negative', () => assertEqual(findMax([-5, -2, -9]), -2));
        test('one item', () => assertEqual(findMax([-7]), -7));
      `
    },
    {
      id: 'dbg-total',
      title: 'Fix the shopping total',
      instructions: `<p><code>cartTotal(cart)</code> should add up <code>price * qty</code> for each item and return a number rounded to cents. The prices come from a form, so some are strings. Sometimes it returns odd text instead of a number. Find out why and fix it.</p>`,
      starter: `function cartTotal(cart) {
  let total = 0;
  for (const item of cart) {
    if (item.qty > 1) {
      total = total + item.price * item.qty;
    } else {
      total = total + item.price;
    }
  }
  return total;
}
console.log(cartTotal([{ price: "2.50", qty: 2 }, { price: "1.50", qty: 1 }]));`,
      hint: 'Print typeof total after each item. When qty is 1, total + "1.50" joins text! Convert with Number(item.price). Then round to cents: Math.round(total * 100) / 100.',
      solution: `function cartTotal(cart) {
  let total = 0;
  for (const item of cart) {
    total = total + Number(item.price) * Number(item.qty);
  }
  return Math.round(total * 100) / 100;
}`,
      tests: `
        test('mixed strings and numbers', () => assertEqual(cartTotal([{ price: '2.50', qty: 2 }, { price: '1.50', qty: 1 }]), 6.5));
        test('number prices too', () => assertEqual(cartTotal([{ price: 1, qty: 3 }, { price: 2, qty: 1 }]), 5));
        test('prices with cents add up exactly', () => assertEqual(cartTotal([{ price: '0.10', qty: 1 }, { price: '0.20', qty: 1 }]), 0.3));
        test('an empty cart is 0', () => assertEqual(cartTotal([]), 0));
      `
    }
  ],
  mistakes: [
    'Changing code at random until it works. You learn nothing, and the bug often comes back. Find the cause first.',
    'Reading only the last line of an error. The type and the line number matter just as much.',
    'Assuming a value is a number when it is a string (or <code>undefined</code>). Print it with its type.',
    'Leaving <code>debugger;</code> or noisy logs in finished code.'
  ],
  recap: [
    'Bugs are syntax errors (nothing runs), runtime errors (a crash on one line) or logic errors (wrong result, no message).',
    'Read the error: type, message, then location.',
    'Print values with labels and types; shrink the problem until the bug has nowhere to hide.',
    'The browser debugger pauses code at breakpoints so you can step line by line and inspect every variable.'
  ],
  project: {
    id: 'dbg-project',
    title: 'Project: Debug a grade report',
    instructions: `<p>The function below should turn a list of students into a report, but it has <b>three bugs</b>. Each student's average must be rounded to one decimal, the letter is A (90+), B (80+), C (70+) or F, and the report lists students in the same order. Find and fix all three.</p>`,
    starter: `function report(students) {
  const lines = [];
  for (let i = 1; i < students.length; i++) {
    const s = students[i];
    let sum = 0;
    for (const m of s.marks) sum += m;
    const avg = Math.round(sum / s.marks.length * 10) / 10;
    let letter = "F";
    if (avg >= 70) letter = "C";
    if (avg >= 90) letter = "A";
    if (avg >= 80) letter = "B";
    lines.push(s.name + ": " + avg + " " + letter);
  }
  return lines;
}`,
    hint: 'Bug 1: where does the loop start? Bug 2: the order of the letter checks (a 95 ends up as B). Bug 3 shows up with marks given as strings, so convert them with Number(m).',
    solution: `function report(students) {
  const lines = [];
  for (let i = 0; i < students.length; i++) {
    const s = students[i];
    let sum = 0;
    for (const m of s.marks) sum += Number(m);
    const avg = Math.round(sum / s.marks.length * 10) / 10;
    let letter = "F";
    if (avg >= 70) letter = "C";
    if (avg >= 80) letter = "B";
    if (avg >= 90) letter = "A";
    lines.push(s.name + ": " + avg + " " + letter);
  }
  return lines;
}`,
    tests: `
      test('includes the first student', () => assertEqual(report([{ name: 'Ann', marks: [90, 100] }]), ['Ann: 95 A']));
      test('letters are right', () => assertEqual(report([
        { name: 'Ann', marks: [95, 92] }, { name: 'Bo', marks: [85, 80] }, { name: 'Cy', marks: [70, 75] }, { name: 'Di', marks: [40, 50] }
      ]), ['Ann: 93.5 A', 'Bo: 82.5 B', 'Cy: 72.5 C', 'Di: 45 F']));
      test('marks given as strings still work', () => assertEqual(report([{ name: 'Ed', marks: ['80', '91'] }]), ['Ed: 85.5 B']));
    `,
    stretch: ['Add a check that throws a clear error when a student has no marks.']
  },
  quiz: [
    { q: 'Your code runs, prints no error, but the answer is wrong. What kind of bug is that?', options: ['Syntax error', 'Runtime error', 'Logic error', 'Network error'], answer: 2, explain: 'Logic errors give wrong results without any message.' },
    { q: 'What does <code>ReferenceError: totl is not defined</code> most likely mean?', options: ['A typo in a variable name', 'The server is down', 'A number is too big', 'A missing semicolon'], answer: 0, explain: 'totl looks like a misspelled total.' },
    { q: 'What does the <code>debugger;</code> statement do?', options: ['Fixes bugs automatically', 'Pauses the code there when the dev tools are open', 'Prints all variables', 'Throws an error'], answer: 1, explain: 'It acts like a breakpoint written in code.' },
    { q: 'You comment out half the code and the bug disappears. What do you know?', options: ['The bug is in the half you commented out', 'The bug is in the other half', 'There is no bug', 'Nothing'], answer: 0, explain: 'This is the binary search for bugs: keep halving.' }
  ]
});
