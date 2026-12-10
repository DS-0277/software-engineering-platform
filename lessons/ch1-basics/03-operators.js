window.LESSONS.push({
  id: 'operators',
  title: 'Operators',
  summary: 'Do math, compare values, and combine true/false answers.',
  sections: [
    {
      heading: 'Math operators',
      html: `
        <p>An <b>operator</b> is a symbol that does something with values. The math ones work just like a calculator:</p>
        <ul>
          <li><code>+</code> add, <code>-</code> subtract, <code>*</code> multiply, <code>/</code> divide</li>
          <li><code>%</code> <b>remainder</b>: what is left over after dividing. <code>10 % 3</code> is <code>1</code>.</li>
          <li><code>**</code> power: <code>2 ** 3</code> is <code>8</code>.</li>
        </ul>
        <p>JavaScript follows the usual order: multiply and divide first, then add and subtract. Use brackets <code>( )</code> to choose your own order.</p>`,
      examples: [
        {
          caption: 'Try changing the numbers:',
          code: `console.log(7 + 3 * 2);     // 13, multiply first
console.log((7 + 3) * 2);   // 20, brackets first
console.log(10 % 3);        // 1
console.log(2 ** 10);       // 1024`
        }
      ],
      tip: 'The remainder <code>%</code> is great for checking even or odd: if <code>n % 2 === 0</code>, the number is even.'
    },
    {
      heading: 'Shortcuts for changing a variable',
      html: `
        <p>You often want to change a variable using its own value. There are short forms for that:</p>
        <ul>
          <li><code>score += 5</code> means <code>score = score + 5</code></li>
          <li><code>score -= 2</code>, <code>score *= 2</code>, <code>score /= 2</code> work the same way</li>
          <li><code>score++</code> adds 1, <code>score--</code> subtracts 1</li>
        </ul>`,
      examples: [
        {
          code: `let score = 10;
score += 5;
console.log(score);   // 15
score *= 2;
console.log(score);   // 30
score++;
console.log(score);   // 31`
        }
      ]
    },
    {
      heading: 'Comparing values',
      html: `
        <p>Comparison operators ask a question and answer with <code>true</code> or <code>false</code> (a <b>boolean</b>).</p>
        <ul>
          <li><code>===</code> equal to, <code>!==</code> not equal to</li>
          <li><code>&gt;</code> bigger, <code>&lt;</code> smaller, <code>&gt;=</code> bigger or equal, <code>&lt;=</code> smaller or equal</li>
        </ul>
        <p>Always use <b>three</b> equals signs <code>===</code> to compare. The shorter <code>==</code> tries to be clever and changes types first, which gives surprises like <code>"5" == 5</code> being true.</p>`,
      examples: [
        {
          code: `console.log(5 === 5);       // true
console.log(5 === "5");     // false, number vs text
console.log(5 == "5");      // true (surprise! avoid ==)
console.log(3 >= 4);        // false
console.log("a" < "b");     // true, letters compare in alphabet order`
        }
      ]
    },
    {
      heading: 'Combining answers: and, or, not',
      html: `
        <p>Logical operators combine true/false answers:</p>
        <ul>
          <li><code>&amp;&amp;</code> (and): true only if <b>both</b> sides are true</li>
          <li><code>||</code> (or): true if <b>at least one</b> side is true</li>
          <li><code>!</code> (not): flips true to false and false to true</li>
        </ul>`,
      examples: [
        {
          code: `const age = 20;
const hasTicket = true;

console.log(age >= 18 && hasTicket);   // true
console.log(age < 18 || hasTicket);    // true
console.log(!hasTicket);               // false`
        }
      ]
    },
    {
      heading: 'Handy: ?? and ?.',
      html: `
        <p>Two modern helpers you will see a lot:</p>
        <ul>
          <li><code>a ?? b</code> gives <code>b</code> only when <code>a</code> is <code>null</code> or <code>undefined</code>. It is perfect for default values.</li>
          <li><code>obj?.name</code> reads a property but gives <code>undefined</code> (instead of an error) when <code>obj</code> is missing.</li>
        </ul>`,
      examples: [
        {
          code: `const volume = 0;
console.log(volume || 50);   // 50  (0 counts as "empty" for ||)
console.log(volume ?? 50);   // 0   (0 is a real value)

const user = null;
console.log(user?.name);     // undefined, no crash`
        }
      ]
    }
  ],
  exercises: [
    {
      id: 'op-even',
      title: 'Even or odd?',
      instructions: `<p>Finish <code>isEven(n)</code>. It should return <code>true</code> when <code>n</code> is even and <code>false</code> when it is odd. Hint: think about the remainder when you divide by 2.</p>`,
      starter: `function isEven(n) {

}`,
      hint: 'An even number has remainder 0 when divided by 2. Try: return n % 2 === 0;',
      solution: `function isEven(n) {
  return n % 2 === 0;
}`,
      tests: `
        test('isEven(4) is true', () => assertEqual(isEven(4), true));
        test('isEven(7) is false', () => assertEqual(isEven(7), false));
        test('isEven(0) is true', () => assertEqual(isEven(0), true));
        test('isEven(-3) is false', () => assertEqual(isEven(-3), false));
      `
    },
    {
      id: 'op-range',
      title: 'Is it in range?',
      instructions: `<p>Finish <code>inRange(n, min, max)</code>. Return <code>true</code> if <code>n</code> is between <code>min</code> and <code>max</code>, including both ends. Use comparison operators with <code>&amp;&amp;</code>.</p>`,
      starter: `function inRange(n, min, max) {

}`,
      hint: 'You need two checks joined by &&: n >= min and n <= max.',
      solution: `function inRange(n, min, max) {
  return n >= min && n <= max;
}`,
      tests: `
        test('5 is in 1..10', () => assertEqual(inRange(5, 1, 10), true));
        test('the ends count', () => { assertEqual(inRange(1, 1, 10), true); assertEqual(inRange(10, 1, 10), true); });
        test('0 is not in 1..10', () => assertEqual(inRange(0, 1, 10), false));
        test('11 is not in 1..10', () => assertEqual(inRange(11, 1, 10), false));
      `
    },
    {
      id: 'op-default',
      title: 'Default name',
      instructions: `<p>Finish <code>greet(name)</code>. It returns <code>"Hello, NAME!"</code>. If <code>name</code> is <code>null</code> or <code>undefined</code>, use <code>"stranger"</code>. But an empty text <code>""</code> is a real value and must be kept. Use the <code>??</code> operator.</p>`,
      starter: `function greet(name) {

}`,
      hint: 'const who = name ?? "stranger"; then build the text with + or a template literal.',
      solution: `function greet(name) {
  const who = name ?? "stranger";
  return "Hello, " + who + "!";
}`,
      tests: `
        test('greet("Ada")', () => assertEqual(greet('Ada'), 'Hello, Ada!'));
        test('greet() uses stranger', () => assertEqual(greet(), 'Hello, stranger!'));
        test('greet(null) uses stranger', () => assertEqual(greet(null), 'Hello, stranger!'));
        test('an empty text is kept', () => assertEqual(greet(''), 'Hello, !'));
        test('uses ??', () => assert(source.includes('??'), 'Use the ?? operator.'));
      `
    },
    {
      id: 'op-leap',
      title: 'Leap year',
      instructions: `<p>Finish <code>isLeapYear(year)</code>. A year is a leap year if it is divisible by 4, <b>except</b> years divisible by 100, <b>unless</b> they are also divisible by 400. So 2024 and 2000 are leap years, but 1900 and 2023 are not.</p>`,
      starter: `function isLeapYear(year) {

}`,
      hint: 'return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;',
      solution: `function isLeapYear(year) {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}`,
      tests: `
        test('2024 is a leap year', () => assertEqual(isLeapYear(2024), true));
        test('2023 is not', () => assertEqual(isLeapYear(2023), false));
        test('1900 is not', () => assertEqual(isLeapYear(1900), false));
        test('2000 is', () => assertEqual(isLeapYear(2000), true));
      `
    }
  ],
  mistakes: [
    'Using <code>=</code> (store a value) when you meant <code>===</code> (compare).',
    'Writing <code>1 &lt; x &lt; 10</code>. JavaScript does not read this like math. Write <code>x &gt; 1 &amp;&amp; x &lt; 10</code>.',
    'Using <code>||</code> for defaults when 0 or an empty text is a valid value. Use <code>??</code> instead.'
  ],
  recap: [
    'Math: <code>+ - * / % **</code>. Shortcuts: <code>+=</code>, <code>-=</code>, <code>++</code>, <code>--</code>.',
    'Compare with <code>===</code>, <code>!==</code>, <code>&gt;</code>, <code>&lt;</code>, <code>&gt;=</code>, <code>&lt;=</code>. Each answers true or false.',
    'Combine answers with <code>&amp;&amp;</code>, <code>||</code>, <code>!</code>. Use <code>??</code> for defaults and <code>?.</code> for safe property reads.'
  ],
  quiz: [
    {
      q: 'What is <code>17 % 5</code>?',
      options: ['3', '2', '3.4', '12'],
      answer: 1,
      explain: '17 divided by 5 is 3 with 2 left over. The % operator gives that leftover: 2.'
    },
    {
      q: 'What does <code>5 === "5"</code> give?',
      options: ['true', 'false', 'An error', 'undefined'],
      answer: 1,
      explain: '=== also checks the type. A number is not the same as a text, so the answer is false.'
    },
    {
      q: 'What does <code>true &amp;&amp; false</code> give?',
      options: ['true', 'false', 'null', 'both'],
      answer: 1,
      explain: '&& needs both sides to be true. One side is false, so the whole thing is false.'
    },
    {
      q: 'What does <code>0 ?? 10</code> give?',
      options: ['10', '0', 'null', 'undefined'],
      answer: 1,
      explain: '?? only replaces null or undefined. 0 is a real value, so it stays 0. (With || you would get 10.)'
    }
  ],
  project: {
    id: 'operators-project',
    title: 'Project: Tip splitter',
    instructions: `<p>Friends are splitting a restaurant bill. Write <code>splitBill(bill, tipPercent, people)</code> that returns an <b>object</b> with three numbers:</p>
      <ul>
        <li><code>tip</code>: the tip amount (<code>bill * tipPercent / 100</code>)</li>
        <li><code>total</code>: bill plus tip</li>
        <li><code>perPerson</code>: total divided by the number of people, rounded to 2 decimals</li>
      </ul>
      <p>Then write <code>canAfford(perPerson, budget)</code> that returns <code>true</code> if <code>perPerson</code> is less than or equal to <code>budget</code>.</p>
      <p class="note">Preview: an <b>object</b> is a bag of named values written as <code>{ name: value, other: value }</code>, and <code>return { tip: 5, total: 25 }</code> hands back the whole bag (Lesson 2.3 teaches objects). <code>Math.round</code> is a built-in helper from Lesson 1.5; to round to 2 decimals use <code>Math.round(x * 100) / 100</code>. Keep <code>tip</code> and <code>total</code> exact; only round <code>perPerson</code>.</p>`,
    starter: `function splitBill(bill, tipPercent, people) {

}

function canAfford(perPerson, budget) {

}`,
    hint: 'const tip = bill * tipPercent / 100; const total = bill + tip; then return { tip: tip, total: total, perPerson: Math.round(total / people * 100) / 100 };',
    solution: `function splitBill(bill, tipPercent, people) {
  const tip = bill * tipPercent / 100;
  const total = bill + tip;
  const perPerson = Math.round(total / people * 100) / 100;
  return { tip: tip, total: total, perPerson: perPerson };
}

function canAfford(perPerson, budget) {
  return perPerson <= budget;
}`,
    tests: `
      test('splits 100 with 20% tip between 4', () => assertEqual(splitBill(100, 20, 4), { tip: 20, total: 120, perPerson: 30 }));
      test('splits 80 with 10% tip between 3', () => assertEqual(splitBill(80, 10, 3), { tip: 8, total: 88, perPerson: 29.33 }));
      test('no tip', () => assertEqual(splitBill(50, 0, 2), { tip: 0, total: 50, perPerson: 25 }));
      test('canAfford when under budget', () => assertEqual(canAfford(25, 30), true));
      test('canAfford at exactly the budget', () => assertEqual(canAfford(30, 30), true));
      test('cannot afford when over budget', () => assertEqual(canAfford(31, 30), false));
    `,
    stretch: [
      'Make the tip optional with a default of 15 percent.',
      'Add a <code>roundUpTo(perPerson, step)</code> helper that rounds up to the nearest 0.50.'
    ]
  }
});
