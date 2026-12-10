window.LESSONS.push({
  id: 'array-methods',
  title: 'Array Methods in Depth',
  summary: 'Find, check, sort, flatten, and slice arrays like a pro.',
  sections: [
    {
      heading: 'Finding things',
      html: `
        <p>You already know <code>map</code>, <code>filter</code> and <code>reduce</code>. Here are the "find" helpers:</p>
        <ul>
          <li><code>find(fn)</code> gives the <b>first item</b> where <code>fn</code> returns true (or <code>undefined</code>).</li>
          <li><code>findIndex(fn)</code> gives its <b>position</b> (or <code>-1</code>).</li>
          <li><code>includes(value)</code> answers true/false for plain values.</li>
          <li><code>some(fn)</code>: is it true for <b>at least one</b> item? <code>every(fn)</code>: is it true for <b>all</b> items?</li>
        </ul>`,
      examples: [
        {
          code: `const ages = [12, 17, 25, 40];

console.log(ages.find((a) => a >= 18));       // 25
console.log(ages.findIndex((a) => a >= 18));  // 2
console.log(ages.some((a) => a < 13));        // true
console.log(ages.every((a) => a >= 18));      // false
console.log(ages.includes(40));               // true`
        }
      ]
    },
    {
      heading: 'Sorting',
      html: `
        <p><code>sort()</code> changes the array it is called on, and by default it sorts as <b>text</b>. For numbers (or anything else) give it a <b>compare function</b> <code>(a, b)</code>:</p>
        <ul>
          <li>return a <b>negative</b> number if <code>a</code> should come first</li>
          <li>return a <b>positive</b> number if <code>b</code> should come first</li>
          <li><code>a - b</code> sorts numbers small to big, <code>b - a</code> big to small</li>
        </ul>`,
      examples: [
        {
          code: `const nums = [10, 9, 1, 100];
console.log([...nums].sort());                // [1, 10, 100, 9]  (as text!)
console.log([...nums].sort((a, b) => a - b)); // [1, 9, 10, 100]
console.log([...nums].sort((a, b) => b - a)); // [100, 10, 9, 1]

const people = [{ name: "Zoe", age: 30 }, { name: "Al", age: 25 }];
people.sort((a, b) => a.age - b.age);
console.log(people.map((p) => p.name));       // ["Al", "Zoe"]`
        }
      ],
      tip: 'The <code>[...nums]</code> part (three dots, called <b>spread</b>, taught in Lesson 2.5) makes a copy first, so the original stays unsorted. Newer JavaScript also has <code>toSorted()</code>, which does that for you.'
    },
    {
      heading: 'Copying and cutting',
      html: `
        <ul>
          <li><code>slice(start, end)</code> copies a piece and does <b>not</b> change the original.</li>
          <li><code>splice(start, count, ...items)</code> removes and/or inserts items and <b>does</b> change the original.</li>
          <li><code>concat</code> or the spread <code>[...a, ...b]</code> joins arrays.</li>
          <li><code>reverse()</code> flips the order (changes the original).</li>
        </ul>`,
      examples: [
        {
          code: `const letters = ["a", "b", "c", "d", "e"];

console.log(letters.slice(1, 3));   // ["b", "c"]
console.log(letters);               // unchanged

const removed = letters.splice(1, 2);   // remove 2 items from index 1
console.log(removed);               // ["b", "c"]
console.log(letters);               // ["a", "d", "e"]

letters.splice(1, 0, "X");          // insert X at index 1
console.log(letters);               // ["a", "X", "d", "e"]`
        }
      ]
    },
    {
      heading: 'Flattening and chaining',
      html: `
        <p><code>flat()</code> unpacks nested arrays. <code>flatMap(fn)</code> maps and flattens one level. Because most methods return arrays, you can <b>chain</b> them in a row.</p>`,
      examples: [
        {
          code: `console.log([1, [2, 3], [4, [5]]].flat());      // [1, 2, 3, 4, [5]]
console.log([1, [2, 3], [4, [5]]].flat(Infinity)); // [1, 2, 3, 4, 5]

const sentences = ["hi there", "good day"];
console.log(sentences.flatMap((s) => s.split(" ")));
// ["hi", "there", "good", "day"]

const total = [1, 2, 3, 4, 5, 6]
  .filter((n) => n % 2 === 0)   // [2, 4, 6]
  .map((n) => n * 10)           // [20, 40, 60]
  .reduce((sum, n) => sum + n, 0);
console.log(total);             // 120`
        }
      ]
    },
    {
      heading: 'Making arrays',
      html: `
        <p><code>Array.from</code> and <code>Array(n).fill()</code> build arrays from scratch. <code>Array.isArray(x)</code> checks if something is an array (since <code>typeof [] </code> is just <code>"object"</code>).</p>`,
      examples: [
        {
          code: `console.log(Array.from({ length: 5 }, (_, i) => i + 1));  // [1, 2, 3, 4, 5]
console.log(Array(3).fill(0));       // [0, 0, 0]
console.log(Array.from("abc"));      // ["a", "b", "c"]
console.log(Array.isArray([]));      // true
console.log(typeof []);              // "object"`
        }
      ]
    }
  ],
  exercises: [
    {
      id: 'am-sort-by',
      title: 'Sort by price',
      instructions: `<p>Finish <code>cheapestFirst(products)</code>. Each product looks like <code>{ name: "Pen", price: 2 }</code>. Return a <b>new array</b> sorted from cheapest to most expensive. The original array must stay unchanged.</p>`,
      starter: `function cheapestFirst(products) {

}`,
      hint: 'Copy first: products.slice().sort((a, b) => a.price - b.price)',
      solution: `function cheapestFirst(products) {
  return products.slice().sort((a, b) => a.price - b.price);
}`,
      tests: `
        const items = [{ name: 'Lamp', price: 30 }, { name: 'Pen', price: 2 }, { name: 'Book', price: 12 }];
        test('sorts by price', () => assertEqual(cheapestFirst(items).map((p) => p.name), ['Pen', 'Book', 'Lamp']));
        test('does not change the original', () => { cheapestFirst(items); assertEqual(items[0].name, 'Lamp'); });
        test('sorts numbers, not text', () => assertEqual(cheapestFirst([{ price: 100 }, { price: 9 }]).map((p) => p.price), [9, 100]));
      `
    },
    {
      id: 'am-unique',
      title: 'Remove duplicates',
      instructions: `<p>Finish <code>unique(list)</code>. Return a new array with each value once, keeping the order of first appearance. <code>unique([1, 2, 1, 3, 2])</code> is <code>[1, 2, 3]</code>. Try <code>filter</code> with <code>indexOf</code>.</p>`,
      starter: `function unique(list) {

}`,
      hint: 'Keep an item only if its first position equals its current position: list.filter((item, index) => list.indexOf(item) === index)',
      solution: `function unique(list) {
  return list.filter((item, index) => list.indexOf(item) === index);
}`,
      tests: `
        test('removes duplicates', () => assertEqual(unique([1, 2, 1, 3, 2]), [1, 2, 3]));
        test('works with text', () => assertEqual(unique(['a', 'b', 'a']), ['a', 'b']));
        test('empty list', () => assertEqual(unique([]), []));
        test('keeps first-seen order', () => assertEqual(unique([3, 1, 3, 2, 1]), [3, 1, 2]));
      `
    },
    {
      id: 'am-flat-words',
      title: 'All the words',
      instructions: `<p>Finish <code>allWords(sentences)</code>. It receives an array of sentences and returns <b>one flat array of all the words</b> (split on spaces). Use <code>flatMap</code>.</p>`,
      starter: `function allWords(sentences) {

}`,
      hint: 'sentences.flatMap((s) => s.split(" "))',
      solution: `function allWords(sentences) {
  return sentences.flatMap((s) => s.split(" "));
}`,
      tests: `
        test('splits and flattens', () => assertEqual(allWords(['hi there', 'good day']), ['hi', 'there', 'good', 'day']));
        test('one sentence', () => assertEqual(allWords(['one']), ['one']));
        test('empty list', () => assertEqual(allWords([]), []));
      `
    },
    {
      id: 'am-chain',
      title: 'Chain it',
      instructions: `<p>Finish <code>totalOfExpensive(prices)</code>. From the array of prices, keep only those <b>over 10</b>, apply a <b>20% discount</b> to each (multiply by 0.8), then return the <b>total</b>. Use <code>filter</code>, <code>map</code>, and <code>reduce</code> in a chain. Round the result with <code>Math.round</code>.</p>`,
      starter: `function totalOfExpensive(prices) {

}`,
      hint: 'prices.filter((p) => p > 10).map((p) => p * 0.8).reduce((sum, p) => sum + p, 0), then Math.round(...) around it.',
      solution: `function totalOfExpensive(prices) {
  const total = prices
    .filter((p) => p > 10)
    .map((p) => p * 0.8)
    .reduce((sum, p) => sum + p, 0);
  return Math.round(total);
}`,
      tests: `
        test('[5, 20, 50] gives 56', () => assertEqual(totalOfExpensive([5, 20, 50]), 56));
        test('nothing over 10 gives 0', () => assertEqual(totalOfExpensive([1, 2, 10]), 0));
        test('uses filter, map and reduce', () => assert(['filter', 'map', 'reduce'].every((m) => source.includes('.' + m + '(')), 'Use .filter(), .map() and .reduce().'));
      `
    }
  ],
  mistakes: [
    'Sorting numbers without a compare function. <code>[10, 9, 1].sort()</code> gives <code>[1, 10, 9]</code>.',
    'Forgetting that <code>sort</code>, <code>reverse</code> and <code>splice</code> change the original array. Copy first with <code>[...list]</code>.',
    'Using <code>map</code> when you do not use the new array. Use <code>forEach</code> or a <code>for...of</code> loop instead.'
  ],
  recap: [
    'Find: <code>find</code>, <code>findIndex</code>, <code>includes</code>, <code>some</code>, <code>every</code>.',
    '<code>sort((a, b) =&gt; a - b)</code> for numbers. <code>sort</code>, <code>reverse</code>, <code>splice</code> change the original, while <code>slice</code>, <code>map</code>, <code>filter</code> make new arrays.',
    '<code>flat</code> and <code>flatMap</code> remove nesting. Chain methods to build a pipeline.'
  ],
  quiz: [
    {
      q: 'What does <code>[1, 2, 3].some((n) =&gt; n &gt; 2)</code> return?',
      options: ['true', 'false', '3', '[3]'],
      answer: 0,
      explain: 'some asks "is it true for at least one item?" 3 is bigger than 2, so the answer is true.'
    },
    {
      q: 'Which method returns the <b>first matching item</b> itself?',
      options: ['filter', 'find', 'findIndex', 'includes'],
      answer: 1,
      explain: 'find returns the item. filter returns an array of all matches, and findIndex returns the position.'
    },
    {
      q: 'What does <code>[3, 1, 2].sort((a, b) =&gt; b - a)</code> give?',
      options: ['[1, 2, 3]', '[3, 2, 1]', '[3, 1, 2]', '[2, 1, 3]'],
      answer: 1,
      explain: 'b - a puts bigger numbers first, so it sorts big to small.'
    },
    {
      q: 'Which of these changes the original array?',
      options: ['slice', 'map', 'splice', 'filter'],
      answer: 2,
      explain: 'splice removes or inserts items in place. slice, map and filter return new arrays.'
    }
  ],
  project: {
    id: 'array-methods-project',
    title: 'Project: Student gradebook',
    instructions: `<p>A gradebook is an array of students like <code>{ name: "Ada", scores: [90, 85, 100] }</code>. Write these functions without changing the original data:</p>
      <ol>
        <li><code>averageScore(student)</code>: the average of the student's scores, rounded to 1 decimal. A student with no scores gets <code>0</code>.</li>
        <li><code>ranking(students)</code>: returns an array of <b>names</b>, from highest average to lowest.</li>
        <li><code>topStudent(students)</code>: returns the name of the student with the best average, or <code>null</code> for an empty gradebook.</li>
        <li><code>passing(students, minAverage)</code>: returns the names of students whose average is at least <code>minAverage</code>, sorted A to Z.</li>
      </ol>`,
    starter: `function averageScore(student) {

}

function ranking(students) {

}

function topStudent(students) {

}

function passing(students, minAverage) {

}`,
    hint: 'Write averageScore first and reuse it. ranking: students.slice().sort((a, b) => averageScore(b) - averageScore(a)).map((s) => s.name).',
    solution: `function averageScore(student) {
  if (student.scores.length === 0) return 0;
  const total = student.scores.reduce((sum, s) => sum + s, 0);
  return Math.round((total / student.scores.length) * 10) / 10;
}

function ranking(students) {
  return students
    .slice()
    .sort((a, b) => averageScore(b) - averageScore(a))
    .map((s) => s.name);
}

function topStudent(students) {
  if (students.length === 0) return null;
  return ranking(students)[0];
}

function passing(students, minAverage) {
  return students
    .filter((s) => averageScore(s) >= minAverage)
    .map((s) => s.name)
    .sort();
}`,
    tests: `
      const book = [
        { name: 'Cleo', scores: [70, 80] },
        { name: 'Ada', scores: [90, 85, 100] },
        { name: 'Ben', scores: [60, 65] },
        { name: 'Dev', scores: [] }
      ];
      test('averageScore rounds to 1 decimal', () => assertEqual(averageScore(book[1]), 91.7));
      test('averageScore of no scores is 0', () => assertEqual(averageScore(book[3]), 0));
      test('ranking goes from best to worst', () => assertEqual(ranking(book), ['Ada', 'Cleo', 'Ben', 'Dev']));
      test('ranking does not change the original', () => { ranking(book); assertEqual(book[0].name, 'Cleo'); });
      test('topStudent', () => assertEqual(topStudent(book), 'Ada'));
      test('topStudent of an empty gradebook', () => assertEqual(topStudent([]), null));
      test('passing is sorted A to Z', () => assertEqual(passing(book, 70), ['Ada', 'Cleo']));
      test('passing with a high bar', () => assertEqual(passing(book, 95), []));
    `,
    stretch: [
      'Add <code>groupByGrade(students)</code> that returns an object with the letters A, B, C and F as keys, each holding the student names.',
      'Add <code>improve(students, points)</code> that returns a new gradebook where every score is raised by some points (max 100).'
    ]
  }
});
