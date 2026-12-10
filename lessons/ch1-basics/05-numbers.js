window.LESSONS.push({
  id: 'numbers',
  title: 'Numbers & Math',
  summary: 'Round, convert, and use the Math toolbox, plus the famous 0.1 + 0.2 surprise.',
  sections: [
    {
      heading: 'One kind of number',
      html: `
        <p>JavaScript has one main type for everyday numbers: <code>number</code>. Whole numbers (<code>42</code>) and decimals (<code>3.14</code>) are both numbers. There are also three special values:</p>
        <ul>
          <li><code>Infinity</code>, for example <code>1 / 0</code></li>
          <li><code>NaN</code> ("Not a Number"), the result of a broken calculation like <code>"abc" * 2</code></li>
        </ul>
        <p>Use <code>Number.isNaN(x)</code> to check for NaN. Do not use <code>x === NaN</code>: NaN is never equal to anything, not even itself!</p>`,
      examples: [
        {
          code: `console.log(1 / 0);                 // Infinity
console.log("abc" * 2);             // NaN
console.log(NaN === NaN);           // false (weird but true)
console.log(Number.isNaN("abc" * 2)); // true`
        }
      ]
    },
    {
      heading: 'Turning text into numbers',
      html: `
        <p>Input from users and web pages usually arrives as text. Convert it first:</p>
        <ul>
          <li><code>Number("42")</code> converts the whole text, and gives <code>NaN</code> if it is not a clean number.</li>
          <li><code>parseInt("42px")</code> reads whole digits from the start and ignores the rest.</li>
          <li><code>parseFloat("3.5kg")</code> does the same but keeps decimals.</li>
        </ul>`,
      examples: [
        {
          code: `console.log(Number("42"));       // 42
console.log(Number("42px"));     // NaN
console.log(parseInt("42px"));   // 42
console.log(parseFloat("3.5kg")); // 3.5
console.log(Number(""));         // 0 (surprise!)`
        }
      ],
      tip: 'Pass a second argument to <code>parseInt</code> to be safe: <code>parseInt("10", 10)</code> means "read this as normal base-10 numbers".'
    },
    {
      heading: 'Rounding and formatting',
      html: `
        <ul>
          <li><code>Math.round(x)</code> rounds to the nearest whole number</li>
          <li><code>Math.floor(x)</code> rounds <b>down</b>, <code>Math.ceil(x)</code> rounds <b>up</b>, <code>Math.trunc(x)</code> cuts off the decimals</li>
          <li><code>x.toFixed(2)</code> gives a <b>string</b> with exactly 2 decimals, great for money</li>
        </ul>`,
      examples: [
        {
          code: `console.log(Math.round(2.5));    // 3
console.log(Math.floor(2.9));    // 2
console.log(Math.ceil(2.1));     // 3
console.log(Math.floor(-2.1));   // -3 (down means toward smaller)
console.log(Math.trunc(-2.9));   // -2
console.log((19.5).toFixed(2));  // "19.50"`
        }
      ]
    },
    {
      heading: 'The Math toolbox',
      html: `
        <p><code>Math</code> is a built-in object full of helpers:</p>
        <ul>
          <li><code>Math.max(...)</code>, <code>Math.min(...)</code> pick the biggest or smallest of the values you give</li>
          <li><code>Math.abs(x)</code> removes a minus sign, <code>Math.sqrt(x)</code> is the square root, <code>Math.pow(a, b)</code> is a power</li>
          <li><code>Math.random()</code> gives a random decimal from 0 up to (but not including) 1</li>
        </ul>`,
      examples: [
        {
          code: `console.log(Math.max(3, 9, 4));   // 9
console.log(Math.min(3, 9, 4));   // 3
console.log(Math.abs(-7));        // 7
console.log(Math.sqrt(81));       // 9

// a random whole number from 1 to 6 (like a dice)
const dice = Math.floor(Math.random() * 6) + 1;
console.log(dice >= 1 && dice <= 6);  // true`
        }
      ]
    },
    {
      heading: 'The 0.1 + 0.2 surprise',
      html: `
        <p>Computers store decimals in binary, and some decimals cannot be stored exactly (just like 1/3 cannot be written exactly in normal decimals). So tiny errors appear:</p>`,
      examples: [
        {
          code: `console.log(0.1 + 0.2);            // 0.30000000000000004
console.log(0.1 + 0.2 === 0.3);    // false!

// Safe way: compare with a tiny allowed difference
console.log(Math.abs(0.1 + 0.2 - 0.3) < 0.0001);  // true`
        }
      ],
      tip: 'For money, many programs store <b>cents as whole numbers</b> (1999 instead of 19.99) and only convert to dollars when showing the result.'
    }
  ],
  exercises: [
    {
      id: 'num-roll',
      title: 'Random between',
      instructions: `<p>Finish <code>randomBetween(min, max)</code>. It returns a random <b>whole number</b> from <code>min</code> to <code>max</code>, including both. Use <code>Math.random()</code>, <code>Math.floor</code>, and a bit of arithmetic.</p>`,
      starter: `function randomBetween(min, max) {

}`,
      hint: 'Math.floor(Math.random() * (max - min + 1)) + min',
      solution: `function randomBetween(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}`,
      tests: `
        test('always returns a whole number in range', () => {
          for (let i = 0; i < 300; i++) {
            const n = randomBetween(3, 6);
            assert(Number.isInteger(n) && n >= 3 && n <= 6, 'Got ' + n + ' for randomBetween(3, 6)');
          }
        });
        test('can return both ends', () => {
          const seen = new Set();
          for (let i = 0; i < 500; i++) seen.add(randomBetween(1, 3));
          assertEqual([...seen].sort(), [1, 2, 3]);
        });
        test('min equals max', () => assertEqual(randomBetween(5, 5), 5));
      `
    },
    {
      id: 'num-price',
      title: 'Format a price',
      instructions: `<p>Finish <code>formatPrice(amount)</code>. It returns text with a dollar sign and exactly two decimals: <code>formatPrice(5)</code> is <code>"$5.00"</code>, and <code>formatPrice(19.5)</code> is <code>"$19.50"</code>.</p>`,
      starter: `function formatPrice(amount) {

}`,
      hint: 'amount.toFixed(2) gives the digits as text. Put "$" in front.',
      solution: `function formatPrice(amount) {
  return "$" + amount.toFixed(2);
}`,
      tests: `
        test('whole number', () => assertEqual(formatPrice(5), '$5.00'));
        test('one decimal', () => assertEqual(formatPrice(19.5), '$19.50'));
        test('long decimal is rounded', () => assertEqual(formatPrice(3.14159), '$3.14'));
        test('zero', () => assertEqual(formatPrice(0), '$0.00'));
      `
    },
    {
      id: 'num-clamp',
      title: 'Clamp a number',
      instructions: `<p>Finish <code>clamp(n, min, max)</code>. It keeps a number inside a range: if <code>n</code> is smaller than <code>min</code> return <code>min</code>; if it is bigger than <code>max</code> return <code>max</code>; otherwise return <code>n</code>. Try doing it with <code>Math.min</code> and <code>Math.max</code>.</p>`,
      starter: `function clamp(n, min, max) {

}`,
      hint: 'Math.min(max, Math.max(min, n))',
      solution: `function clamp(n, min, max) {
  return Math.min(max, Math.max(min, n));
}`,
      tests: `
        test('inside the range', () => assertEqual(clamp(5, 0, 10), 5));
        test('too small', () => assertEqual(clamp(-3, 0, 10), 0));
        test('too big', () => assertEqual(clamp(42, 0, 10), 10));
        test('at the edges', () => { assertEqual(clamp(0, 0, 10), 0); assertEqual(clamp(10, 0, 10), 10); });
      `
    },
    {
      id: 'num-parse',
      title: 'Safe number reader',
      instructions: `<p>Finish <code>toNumber(text, fallback)</code>. Convert the text to a number with <code>Number()</code>. If the result is <code>NaN</code>, return <code>fallback</code> instead. (Remember: use <code>Number.isNaN</code>.)</p>
        <p class="note">Preview: <code>condition ? a : b</code> is a one-line choice that gives <code>a</code> when the condition is true and <code>b</code> when it is false. Lesson 1.6 explains it, and the hint shows it in use. A normal <code>if</code> works too.</p>`,
      starter: `function toNumber(text, fallback) {

}`,
      hint: 'const n = Number(text); return Number.isNaN(n) ? fallback : n;',
      solution: `function toNumber(text, fallback) {
  const n = Number(text);
  return Number.isNaN(n) ? fallback : n;
}`,
      tests: `
        test('"42" becomes 42', () => assertEqual(toNumber('42', 0), 42));
        test('"3.5" becomes 3.5', () => assertEqual(toNumber('3.5', 0), 3.5));
        test('"abc" uses the fallback', () => assertEqual(toNumber('abc', -1), -1));
        test('"12px" uses the fallback', () => assertEqual(toNumber('12px', 99), 99));
        test('"0" is a real number', () => assertEqual(toNumber('0', 5), 0));
      `
    }
  ],
  mistakes: [
    'Checking <code>x === NaN</code>. It is always false. Use <code>Number.isNaN(x)</code>.',
    'Comparing decimals with <code>===</code> after math. Compare with a small allowed difference instead.',
    'Forgetting that <code>toFixed</code> returns a <b>string</b>, so adding it to a number joins text instead of adding.'
  ],
  recap: [
    'JavaScript numbers cover whole numbers and decimals. Special values: <code>Infinity</code> and <code>NaN</code>.',
    'Convert text with <code>Number()</code>, <code>parseInt()</code> and <code>parseFloat()</code>.',
    'Round with <code>Math.round/floor/ceil/trunc</code>. Format with <code>toFixed(n)</code>.',
    'Decimals can have tiny errors (<code>0.1 + 0.2</code>), so avoid exact comparisons.'
  ],
  quiz: [
    {
      q: 'What is <code>Math.floor(4.9)</code>?',
      options: ['5', '4', '4.9', '0'],
      answer: 1,
      explain: 'floor always rounds down to the whole number below. 4.9 becomes 4.'
    },
    {
      q: 'How do you correctly check if <code>x</code> is NaN?',
      options: ['x === NaN', 'x == NaN', 'Number.isNaN(x)', 'typeof x === "NaN"'],
      answer: 2,
      explain: 'NaN is not equal to anything, even itself. Number.isNaN is the right test.'
    },
    {
      q: 'What does <code>(2.5).toFixed(2)</code> return?',
      options: ['2.5', '"2.50"', '2.50', '250'],
      answer: 1,
      explain: 'toFixed returns a string with the exact number of decimals: "2.50".'
    },
    {
      q: 'What is <code>parseInt("15px")</code>?',
      options: ['NaN', '15', '"15"', '15px'],
      answer: 1,
      explain: 'parseInt reads digits from the start and stops at the first non-digit. Number("15px") would give NaN.'
    }
  ],
  project: {
    id: 'numbers-project',
    title: 'Project: Statistics helper',
    instructions: `<p>Write a few functions that summarize a list of numbers. Each one receives an <b>array of numbers</b>.</p>
      <ol>
        <li><code>average(numbers)</code>: the mean. An empty array gives <code>0</code>.</li>
        <li><code>median(numbers)</code>: the middle value after sorting. With an even count, it is the average of the two middle values. Do not change the original array.</li>
        <li><code>range(numbers)</code>: the biggest number minus the smallest.</li>
        <li><code>summary(numbers)</code>: returns an object <code>{ min, max, average, median }</code>. Round average to 2 decimals.</li>
      </ol>
      <p class="note">Preview: an array is a list in square brackets, like <code>[3, 1, 2]</code> (Lesson 2.2). You can loop over it with <code>for...of</code> (Lesson 1.7), read its size with <code>numbers.length</code>, and <code>return { min: 1, max: 9 }</code> hands back an object (Lesson 2.3). <code>Math.max(...numbers)</code> finds the biggest item, where the three dots spread the list out (Lesson 2.5). Sorting numbers needs a compare function: <code>list.slice().sort((a, b) =&gt; a - b)</code> (Lesson 2.4 explains sorting). The hint and solution show these tools in use.</p>`,
    starter: `function average(numbers) {

}

function median(numbers) {

}

function range(numbers) {

}

function summary(numbers) {

}`,
    hint: 'average: add everything with reduce (or a loop) and divide by numbers.length. median: sort a copy, then look at the middle index Math.floor(length / 2); with an even length use the two middle ones.',
    solution: `function average(numbers) {
  if (numbers.length === 0) return 0;
  const total = numbers.reduce((sum, n) => sum + n, 0);
  return total / numbers.length;
}

function median(numbers) {
  const sorted = numbers.slice().sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 0) {
    return (sorted[mid - 1] + sorted[mid]) / 2;
  }
  return sorted[mid];
}

function range(numbers) {
  return Math.max(...numbers) - Math.min(...numbers);
}

function summary(numbers) {
  return {
    min: Math.min(...numbers),
    max: Math.max(...numbers),
    average: Math.round(average(numbers) * 100) / 100,
    median: median(numbers)
  };
}`,
    tests: `
      test('average of 2, 4, 6', () => assertEqual(average([2, 4, 6]), 4));
      test('average of an empty list is 0', () => assertEqual(average([]), 0));
      test('median of an odd count', () => assertEqual(median([9, 1, 5]), 5));
      test('median of an even count', () => assertEqual(median([4, 1, 3, 2]), 2.5));
      test('median does not change the original', () => { const a = [3, 1, 2]; median(a); assertEqual(a, [3, 1, 2]); });
      test('median sorts numbers properly (not as text)', () => assertEqual(median([10, 9, 100]), 10));
      test('range', () => assertEqual(range([5, 1, 9, 3]), 8));
      test('summary', () => assertEqual(summary([1, 2, 2, 7]), { min: 1, max: 7, average: 3, median: 2 }));
      test('summary rounds the average', () => assertEqual(summary([1, 2, 2]).average, 1.67));
    `,
    stretch: [
      'Add <code>mode(numbers)</code>, the number that appears most often.',
      'Add <code>standardDeviation(numbers)</code>.'
    ]
  }
});
