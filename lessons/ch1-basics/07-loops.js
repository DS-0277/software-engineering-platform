window.LESSONS.push({
  id: 'loops',
  title: 'Loops',
  summary: 'Repeat work without copying and pasting: for, while, and for...of.',
  sections: [
    {
      heading: 'Why loops?',
      html: `
        <p>A <b>loop</b> repeats some code. Imagine printing the numbers 1 to 100. You would not write 100 lines. You write a loop instead.</p>
        <p>A <code>for</code> loop has <b>three parts</b> inside the brackets, separated by semicolons:</p>
        <ol>
          <li><b>Start:</b> <code>let i = 1</code> (a counter that begins at 1)</li>
          <li><b>Keep going while:</b> <code>i &lt;= 5</code> (stop when this is false)</li>
          <li><b>After each round:</b> <code>i++</code> (add 1 to i)</li>
        </ol>`,
      examples: [
        {
          caption: 'Change 5 to 10 and run it again:',
          code: `for (let i = 1; i <= 5; i++) {
  console.log("Round " + i);
}`
        }
      ]
    },
    {
      heading: 'while loops',
      html: `
        <p>A <code>while</code> loop keeps going <b>as long as</b> its condition is true. Make sure something inside the loop changes, or it will never stop!</p>`,
      examples: [
        {
          code: `let count = 3;

while (count > 0) {
  console.log(count);
  count--;          // subtract 1 each time
}

console.log("Liftoff!");`
        }
      ],
      tip: 'A loop that never ends is called an infinite loop. Do not worry: this app stops your code after 3 seconds.'
    },
    {
      heading: 'Looping over a list: for...of',
      html: `
        <p>A list of things in square brackets <code>[ ]</code> is called an <b>array</b> (you will learn it in Lesson 2.2). With <code>for...of</code> you get each item, one by one. It is the easiest loop to read.</p>`,
      examples: [
        {
          code: `const colors = ["red", "green", "blue"];

for (const color of colors) {
  console.log("I like " + color);
}`
        }
      ]
    },
    {
      heading: 'break and continue',
      html: `
        <ul>
          <li><code>continue</code> skips the rest of <b>this round</b> and moves to the next one.</li>
          <li><code>break</code> <b>stops the whole loop</b>.</li>
        </ul>`,
      examples: [
        {
          caption: 'Which numbers do you expect to see?',
          code: `for (let i = 1; i <= 10; i++) {
  if (i === 3) continue;   // skip 3
  if (i === 6) break;      // stop at 6
  console.log(i);
}`
        }
      ]
    },
    {
      heading: 'The running total pattern',
      html: `
        <p>Loops are often used to <b>build up</b> an answer. Make a variable before the loop, then update it inside the loop. You will use this pattern again and again.</p>`,
      examples: [
        {
          code: `let total = 0;

for (let i = 1; i <= 4; i++) {
  total = total + i;     // same as: total += i;
}

console.log(total);      // 1 + 2 + 3 + 4 = 10`
        }
      ]
    }
  ],
  exercises: [
    {
      id: 'loop-count',
      title: 'Count to five',
      instructions: `<p>Use a loop to print the numbers <code>1</code>, <code>2</code>, <code>3</code>, <code>4</code>, <code>5</code>, each on its own line.</p>`,
      starter: `// Use a for loop
`,
      hint: 'for (let i = 1; i <= 5; i++) { console.log(i); }',
      solution: `for (let i = 1; i <= 5; i++) {
  console.log(i);
}`,
      tests: `
        test('prints 1 to 5, one per line', () => assertEqual(output(), ['1', '2', '3', '4', '5']));
        test('uses a loop', () => assert(/\\b(for|while)\\b/.test(source), 'Use a for or while loop instead of writing five console.log lines.'));
      `
    },
    {
      id: 'loop-sum',
      title: 'Add them all up',
      instructions: `<p>Finish <code>sumUpTo(n)</code>. It should <b>return</b> the sum of all whole numbers from 1 up to <code>n</code>. For example, <code>sumUpTo(4)</code> is <code>1 + 2 + 3 + 4 = 10</code>.</p>`,
      starter: `function sumUpTo(n) {
  // make a total, loop, and return it

}`,
      hint: 'Start with let total = 0; then loop i from 1 to n adding i each time. Finally: return total;',
      solution: `function sumUpTo(n) {
  let total = 0;
  for (let i = 1; i <= n; i++) {
    total += i;
  }
  return total;
}`,
      tests: `
        test('sumUpTo(4) is 10', () => assertEqual(sumUpTo(4), 10));
        test('sumUpTo(10) is 55', () => assertEqual(sumUpTo(10), 55));
        test('sumUpTo(1) is 1', () => assertEqual(sumUpTo(1), 1));
        test('sumUpTo(0) is 0', () => assertEqual(sumUpTo(0), 0));
      `
    },
    {
      id: 'loop-evens',
      title: 'Count the even numbers',
      instructions: `<p>Finish <code>countEvens(numbers)</code>. It receives an array of numbers and returns <b>how many are even</b>. (A number is even when <code>n % 2 === 0</code>.)</p>`,
      starter: `function countEvens(numbers) {

}`,
      hint: 'Make let count = 0; then for (const n of numbers) { if (n % 2 === 0) { count++; } } and return count.',
      solution: `function countEvens(numbers) {
  let count = 0;
  for (const n of numbers) {
    if (n % 2 === 0) {
      count++;
    }
  }
  return count;
}`,
      tests: `
        test('countEvens([1, 2, 3, 4]) is 2', () => assertEqual(countEvens([1, 2, 3, 4]), 2));
        test('countEvens([2, 4, 6]) is 3', () => assertEqual(countEvens([2, 4, 6]), 3));
        test('countEvens([1, 3, 5]) is 0', () => assertEqual(countEvens([1, 3, 5]), 0));
        test('countEvens([]) is 0', () => assertEqual(countEvens([]), 0));
      `
    },
    {
      id: 'loop-fizzbuzz',
      title: 'Challenge: FizzBuzz',
      instructions: `<p>A famous puzzle! Print the numbers from 1 to 15, one per line, but:</p>
        <ul><li>if the number is a multiple of 3, print <code>Fizz</code> instead</li>
        <li>if it is a multiple of 5, print <code>Buzz</code> instead</li>
        <li>if it is a multiple of both 3 and 5, print <code>FizzBuzz</code></li></ul>`,
      starter: `// FizzBuzz from 1 to 15
`,
      hint: 'Check the "both" case first: if (i % 15 === 0) ... else if (i % 3 === 0) ... else if (i % 5 === 0) ... else print i.',
      solution: `for (let i = 1; i <= 15; i++) {
  if (i % 15 === 0) {
    console.log("FizzBuzz");
  } else if (i % 3 === 0) {
    console.log("Fizz");
  } else if (i % 5 === 0) {
    console.log("Buzz");
  } else {
    console.log(i);
  }
}`,
      tests: `
        test('prints the correct FizzBuzz lines', () => assertEqual(output(),
          ['1','2','Fizz','4','Buzz','Fizz','7','8','Fizz','Buzz','11','Fizz','13','14','FizzBuzz']));
      `
    }
  ],
  mistakes: [
    'Off-by-one mistakes: <code>i &lt; 5</code> runs 5 times starting from 0, but <code>i &lt;= 5</code> runs 6 times.',
    'Forgetting to change the counter in a <code>while</code> loop, which makes an infinite loop.',
    'Using <code>var</code> or forgetting <code>let</code> in <code>for (i = 0; ...)</code>.'
  ],
  recap: [
    'A <code>for</code> loop has three parts: start, condition, step. It is great when you know how many rounds you need.',
    '<code>while</code> repeats as long as a condition is true. Make sure something inside changes.',
    '<code>for...of</code> visits every item of a list. <code>break</code> stops a loop, <code>continue</code> skips one round.'
  ],
  project: {
    id: 'loops-project',
    title: 'Project: Number toolkit',
    instructions: `<p>Three small tools that all use loops:</p>
      <ol>
        <li><b>Times table:</b> print the 7 times table, ten lines like <code>7 x 1 = 7</code> up to <code>7 x 10 = 70</code>.</li>
        <li><b>isPrime(n):</b> return <code>true</code> if <code>n</code> is a prime number (bigger than 1 and only divisible by 1 and itself), otherwise <code>false</code>.</li>
        <li><b>countDigits(n):</b> return how many digits a whole number has (<code>countDigits(4096)</code> is <code>4</code>). Use a <code>while</code> loop that divides by 10 with <code>Math.floor(n / 10)</code>. Treat 0 as 1 digit.</li>
      </ol>`,
    starter: `// 1. Print the 7 times table


function isPrime(n) {
  
}

function countDigits(n) {
  
}`,
    hint: 'isPrime: numbers below 2 are not prime. Then loop i from 2 while i * i <= n; if n % i === 0 it has another divisor, so return false. After the loop, return true.',
    solution: `for (let i = 1; i <= 10; i++) {
  console.log("7 x " + i + " = " + 7 * i);
}

function isPrime(n) {
  if (n < 2) return false;
  for (let i = 2; i * i <= n; i++) {
    if (n % i === 0) return false;
  }
  return true;
}

function countDigits(n) {
  let count = 1;
  while (n >= 10) {
    n = Math.floor(n / 10);
    count++;
  }
  return count;
}`,
    tests: `
      test('prints the 7 times table', () => {
        const lines = [];
        for (let i = 1; i <= 10; i++) lines.push('7 x ' + i + ' = ' + 7 * i);
        assertEqual(output(), lines);
      });
      test('isPrime: 2, 3, 13, 97 are prime', () => [2, 3, 13, 97].forEach((n) => assertEqual(isPrime(n), true, 'isPrime(' + n + ')')));
      test('isPrime: 0, 1, 4, 15, 100 are not prime', () => [0, 1, 4, 15, 100].forEach((n) => assertEqual(isPrime(n), false, 'isPrime(' + n + ')')));
      test('countDigits(4096) is 4', () => assertEqual(countDigits(4096), 4));
      test('countDigits(7) is 1', () => assertEqual(countDigits(7), 1));
      test('countDigits(0) is 1', () => assertEqual(countDigits(0), 1));
      test('countDigits(1000000) is 7', () => assertEqual(countDigits(1000000), 7));
    `,
    stretch: [
      'Print the times table for <b>any</b> number by putting your loop inside a function <code>printTable(n)</code>.',
      'Write <code>primesUpTo(n)</code> that prints all primes up to n.'
    ]
  },
  quiz: [
    {
      q: 'How many times does this loop run? <code>for (let i = 0; i &lt; 3; i++)</code>',
      options: ['2', '3', '4', 'Forever'],
      answer: 1,
      explain: 'i is 0, then 1, then 2. When i becomes 3 the condition i < 3 is false, so it stops. That is 3 rounds.'
    },
    {
      q: 'What does <code>break</code> do inside a loop?',
      options: ['Skips to the next round', 'Stops the whole loop', 'Restarts the loop', 'Deletes the variable'],
      answer: 1,
      explain: 'break ends the loop immediately. continue is the one that skips to the next round.'
    },
    {
      q: 'Which loop is the easiest way to visit every item in an array?',
      options: ['for...of', 'switch', 'if', 'const'],
      answer: 0,
      explain: 'for (const item of list) gives you one item at a time.'
    },
    {
      q: 'What is wrong with this code? <code>let n = 1; while (n &lt; 5) { console.log(n); }</code>',
      options: ['Nothing is wrong', 'n never changes, so the loop never ends', 'while needs a semicolon', 'console.log is not allowed in loops'],
      answer: 1,
      explain: 'n stays 1 forever, so n < 5 is always true. Add n++ inside the loop.'
    }
  ]
});
