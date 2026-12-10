window.LESSONS.push({
  id: 'arrays-tuples',
  title: 'Arrays and Tuples',
  summary: 'Typed arrays, readonly arrays, how array methods keep track of types, and tuples: arrays with a fixed length and a type for every position.',
  sections: [
    {
      heading: 'Typed arrays',
      html: `
        <p>An array type says what every item is. There are two ways to write it, and they mean exactly the same:</p>
        <pre>const scores: number[] = [90, 72, 85];
const names: Array&lt;string&gt; = ["Ada", "Alan"];</pre>
        <p><code>number[]</code> is the common style. <code>Array&lt;string&gt;</code> is a <b>generic</b> type (Chapter 4 explains the angle brackets). Once TypeScript knows the item type, every item you read out has that type, and putting the wrong kind of item in is an error.</p>`,
      examples: [
        {
          code: ts`const scores: number[] = [90, 72, 85];
scores.push(100);

let total = 0;
for (const s of scores) {
  total += s;          // s is a number
}
console.log(total / scores.length);
scores.push("ninety");  // error: not a number`,
          expectError: true
        },
        {
          caption: 'TypeScript infers array types too. A mix of types becomes a union:',
          code: ts`const primes = [2, 3, 5, 7];          // number[]
const mixed = [1, "two", 3];           // (string | number)[]
const empty: string[] = [];            // annotate empty arrays!
empty.push("first");
console.log(primes.length, mixed, empty);`
        }
      ],
      tip: 'Always annotate an empty array (<code>const list: string[] = []</code>). Otherwise TypeScript has nothing to infer from.'
    },
    {
      heading: 'Array methods know the types',
      html: `
        <p>The array methods you know from JavaScript are fully typed. <code>map</code> works out the type of the new array from what your callback returns, <code>filter</code> keeps the same type, <code>find</code> might find nothing so it returns <code>T | undefined</code>, and <code>reduce</code> follows the starting value.</p>`,
      examples: [
        {
          code: ts`const words = ["tree", "sky", "river"];

const lengths = words.map((w) => w.length);         // number[]
const long = words.filter((w) => w.length > 3);     // string[]
const found = words.find((w) => w.startsWith("s")); // string | undefined
const letters = words.reduce((sum, w) => sum + w.length, 0);  // number

console.log(lengths, long, letters);
if (found !== undefined) {
  console.log(found.toUpperCase());
}`,
          expect: "[ 4, 3, 5 ] [ 'tree', 'river' ] 12\nSKY"
        }
      ]
    },
    {
      heading: 'Reading by index',
      html: `
        <p>By default TypeScript assumes <code>scores[10]</code> is a <code>number</code>, even though the array may have fewer items and you would really get <code>undefined</code>. This is a known gap. The setting <code>noUncheckedIndexedAccess</code> (Chapter 7) makes every index read <code>number | undefined</code>, so you must check it. Methods like <code>.at(-1)</code> and <code>.find()</code> always include <code>undefined</code>.</p>`,
      examples: [
        {
          code: ts`const scores = [90, 72, 85];
const last = scores.at(-1);       // number | undefined
console.log(last);
console.log(scores[10]);          // typed as number, but it is undefined!`,
          expect: '85\nundefined'
        }
      ]
    },
    {
      heading: 'Readonly arrays',
      html: `
        <p>If a function should only <b>read</b> an array, take a <code>readonly string[]</code> (or <code>ReadonlyArray&lt;string&gt;</code>). TypeScript then removes all the methods that change the array (<code>push</code>, <code>pop</code>, <code>sort</code>, <code>splice</code>...) and stops you assigning to an index. It is a promise to the caller: "I will not change your array".</p>`,
      examples: [
        {
          code: ts`function average(nums: readonly number[]): number {
  let sum = 0;
  for (const n of nums) sum += n;
  return sum / nums.length;
}

const temps = [18, 21, 24];
console.log(average(temps));     // a normal array can be passed in

function broken(nums: readonly number[]) {
  nums.push(0);                  // error: push does not exist on readonly arrays
}`,
          expectError: true
        },
        {
          caption: 'To sort a readonly array, make a sorted copy with toSorted() (or [...nums].sort()):',
          code: ts`const ranks: readonly number[] = [3, 1, 2];
const sorted = ranks.toSorted((a, b) => a - b);
console.log(ranks, sorted);`,
          expect: '[ 3, 1, 2 ] [ 1, 2, 3 ]'
        }
      ]
    },
    {
      heading: 'Tuples: a type for every position',
      html: `
        <p>A <b>tuple</b> is an array with a <b>fixed length</b> where each position has its own type. <code>[string, number]</code> means "exactly two items: first a string, then a number". Tuples are handy for small groups of values that belong together, like a name and a score, or x and y.</p>
        <p>TypeScript knows the type at each index and the exact length, and you can destructure them into named variables.</p>`,
      examples: [
        {
          code: ts`const player: [string, number] = ["Nova", 1200];
const [name, points] = player;     // name: string, points: number
console.log(name.toUpperCase(), points + 50);

const point: [number, number] = [3, 4];
console.log(Math.hypot(point[0], point[1]));
const wrong: [string, number] = [1200, "Nova"];  // error: wrong order`,
          expectError: true
        }
      ]
    },
    {
      heading: 'Named, optional and rest elements',
      html: `
        <p>Tuples can say more:</p>
        <ul>
          <li><b>Named elements</b> document what each position means: <code>[x: number, y: number]</code>. The names only help readers and editors.</li>
          <li><b>Optional elements</b> end with <code>?</code>: <code>[number, number, number?]</code> has length 2 or 3.</li>
          <li><b>Rest elements</b> allow "any number of these": <code>[string, ...number[]]</code> is a string followed by any number of numbers.</li>
          <li><code>readonly [number, number]</code> makes a tuple that cannot be changed.</li>
        </ul>`,
      examples: [
        {
          code: ts`type Point = [x: number, y: number, z?: number];
const flat: Point = [1, 2];
const deep: Point = [1, 2, 3];

type Scores = [player: string, ...rounds: number[]];
const round: Scores = ["Ada", 10, 7, 9];
const [who, ...rest] = round;

console.log(flat.length, deep.length, who, rest);`,
          expect: "2 3 Ada [ 10, 7, 9 ]"
        }
      ]
    },
    {
      heading: 'Returning several values with a tuple',
      html: `
        <p>A function can only return one value, but that value can be a tuple. This is how React's <code>useState</code> returns a value and a setter. Watch out: TypeScript infers an <b>array</b> for <code>return [a, b]</code>, so write the tuple return type (or add <code>as const</code>, Chapter 5).</p>`,
      examples: [
        {
          code: ts`function minMax(nums: number[]): [number, number] {
  return [Math.min(...nums), Math.max(...nums)];
}

const [lowest, highest] = minMax([7, 2, 9, 4]);
console.log(lowest, highest);`,
          expect: '2 9'
        }
      ]
    }
  ],
  mistakes: [
    'Forgetting to annotate an empty array: <code>const items = []</code> gives you an array TypeScript cannot check well.',
    'Assuming <code>arr[i]</code> always exists. Check the length, or turn on <code>noUncheckedIndexedAccess</code>.',
    'Calling <code>.sort()</code> on a readonly array. Use <code>toSorted()</code>, or sort a copy.',
    'Returning <code>[a, b]</code> and getting <code>(string | number)[]</code> instead of a tuple. Write the return type <code>[string, number]</code>.'
  ],
  recap: [
    '<code>T[]</code> and <code>Array&lt;T&gt;</code> are the same: an array whose items are all T.',
    'Array methods are typed: <code>map</code> makes a new item type, <code>find</code> may return <code>undefined</code>.',
    '<code>readonly T[]</code> removes the methods that change an array.',
    'A tuple like <code>[string, number]</code> has a fixed length and a type per position.',
    'Tuples can have names, optional <code>?</code> elements and <code>...rest</code> elements.'
  ],
  exercises: [
    {
      id: 'at-sum',
      title: 'Sum an array',
      instructions: `<p>Write <code>sum(nums: number[]): number</code> that adds up all the numbers. <code>sum([])</code> is 0.</p>`,
      starter: ts`function sum(nums) {
  return 0;
}`,
      hint: 'Annotate the parameter: (nums: number[]). Then a for...of loop, or nums.reduce((a, b) => a + b, 0).',
      solution: ts`function sum(nums: number[]): number {
  return nums.reduce((a, b) => a + b, 0);
}`,
      tests: ts`
// @check: sum takes number[] and returns number
typeIs<Equal<typeof sum, (nums: number[]) => number>>();
// @check: it rejects an array of strings
// @ts-expect-error
sum(["1", "2"]);
// @end
test('sum([1, 2, 3]) is 6', () => assertEqual(sum([1, 2, 3]), 6));
test('sum([]) is 0', () => assertEqual(sum([]), 0));
test('negatives', () => assertEqual(sum([5, -10, 2.5]), -2.5));
`
    },
    {
      id: 'at-readonly',
      title: 'Do not touch my array',
      instructions: `<p><code>topThree</code> should return the three highest scores, highest first, but it must <b>not change</b> the array it is given. Change the parameter type to <code>readonly number[]</code>, then fix the type error that appears by sorting a copy instead.</p>`,
      starter: ts`function topThree(scores: number[]): number[] {
  scores.sort((a, b) => b - a);
  return scores.slice(0, 3);
}

const all = [40, 95, 70, 88, 61];
console.log(topThree(all), all);`,
      hint: 'scores.toSorted((a, b) => b - a).slice(0, 3) makes a sorted copy. ([...scores].sort(...) also works.)',
      solution: ts`function topThree(scores: readonly number[]): number[] {
  return scores.toSorted((a, b) => b - a).slice(0, 3);
}

const all = [40, 95, 70, 88, 61];
console.log(topThree(all), all);`,
      tests: ts`
// @check: the parameter is readonly number[]
typeIs<Equal<Parameters<typeof topThree>[0], readonly number[]>>();
// @end
test('returns the top three', () => assertEqual(topThree([40, 95, 70, 88, 61]), [95, 88, 70]));
test('does not change the input', () => { const a = [3, 1, 2, 5]; topThree(a); assertEqual(a, [3, 1, 2, 5]); });
`
    },
    {
      id: 'at-tuple',
      title: 'Split a name',
      instructions: `<p>Write <code>splitName(full: string): [first: string, last: string]</code>. It splits at the <b>first</b> space: <code>"Ada Lovelace"</code> → <code>["Ada", "Lovelace"]</code>, <code>"Mary Ann Evans"</code> → <code>["Mary", "Ann Evans"]</code>. With no space, the last name is <code>""</code>.</p>`,
      starter: ts`function splitName(full: string) {
  return full.split(" ");
}`,
      hint: 'const i = full.indexOf(" "); if (i === -1) return [full, ""]; return [full.slice(0, i), full.slice(i + 1)];',
      solution: ts`function splitName(full: string): [first: string, last: string] {
  const i = full.indexOf(" ");
  if (i === -1) return [full, ""];
  return [full.slice(0, i), full.slice(i + 1)];
}`,
      tests: ts`
// @check: it returns a tuple of two strings
typeIs<Equal<ReturnType<typeof splitName>, [first: string, last: string]>>();
// @end
test('two names', () => assertEqual(splitName("Ada Lovelace"), ["Ada", "Lovelace"]));
test('three names', () => assertEqual(splitName("Mary Ann Evans"), ["Mary", "Ann Evans"]));
test('one name', () => assertEqual(splitName("Plato"), ["Plato", ""]));
`
    },
    {
      id: 'at-pairs',
      title: 'Zip two arrays',
      instructions: `<p>Write <code>zip(names: string[], ages: number[]): [string, number][]</code> that pairs items by position. Stop at the shorter array: <code>zip(["a", "b", "c"], [1, 2])</code> → <code>[["a", 1], ["b", 2]]</code>.</p>`,
      starter: ts`function zip(names: string[], ages: number[]) {
  const pairs = [];
  return pairs;
}`,
      hint: 'const pairs: [string, number][] = []; loop i from 0 to Math.min(names.length, ages.length) and push([names[i], ages[i]]).',
      solution: ts`function zip(names: string[], ages: number[]): [string, number][] {
  const pairs: [string, number][] = [];
  const n = Math.min(names.length, ages.length);
  for (let i = 0; i < n; i++) {
    pairs.push([names[i], ages[i]]);
  }
  return pairs;
}`,
      tests: ts`
// @check: returns an array of [string, number] tuples
typeIs<Equal<ReturnType<typeof zip>, [string, number][]>>();
// @end
test('pairs by position', () => assertEqual(zip(["a", "b", "c"], [1, 2]), [["a", 1], ["b", 2]]));
test('empty', () => assertEqual(zip([], [1]), []));
`
    }
  ],
  quiz: [
    {
      q: 'Which two types are exactly the same?',
      options: ['<code>number[]</code> and <code>Array&lt;number&gt;</code>', '<code>number[]</code> and <code>[number]</code>', '<code>string[]</code> and <code>String</code>', '<code>[]</code> and <code>never</code>'],
      answer: 0,
      explain: 'T[] is shorthand for Array<T>. [number] is a tuple with exactly one number.'
    },
    {
      q: 'What type does <code>["a", "b"].find(x => x === "c")</code> have?',
      options: ['<code>string</code>', '<code>string | undefined</code>', '<code>boolean</code>', '<code>string[]</code>'],
      answer: 1,
      explain: 'find may not find anything, so the result includes undefined.'
    },
    {
      q: 'What does <code>readonly number[]</code> prevent?',
      options: ['Reading items', 'Calling push, pop, sort and assigning to an index', 'Passing it to functions', 'Looping over it'],
      answer: 1,
      explain: 'Methods that change the array are removed from the type.'
    },
    {
      q: 'Which value fits the tuple <code>[string, number]</code>?',
      options: ['<code>["a", 1]</code>', '<code>[1, "a"]</code>', '<code>["a", 1, 2]</code>', '<code>["a"]</code>'],
      answer: 0,
      explain: 'Exactly two items, a string then a number.'
    },
    {
      q: 'What is the type of <code>const mixed = [1, "a"]</code>?',
      options: ['<code>[number, string]</code>', '<code>(string | number)[]</code>', '<code>any[]</code>', '<code>unknown[]</code>'],
      answer: 1,
      explain: 'TypeScript infers an array of the union of the item types, not a tuple.'
    },
    {
      q: 'What does <code>[name: string, ...scores: number[]]</code> describe?',
      options: ['Exactly two items', 'A string followed by any number of numbers', 'An array of strings or numbers', 'An object'],
      answer: 1,
      explain: 'The ...rest element allows zero or more numbers after the first string.'
    }
  ],
  project: {
    id: 'at-gradebook',
    title: 'Project: Grade book',
    instructions: `<p>A class keeps its marks as tuples: <code>[student: string, ...marks: number[]]</code>. Build a small grade book.</p>
      <ol>
        <li>Create a type <code>Row = [student: string, ...marks: number[]]</code> and a <code>const book: Row[]</code> with these rows: <code>["Ada", 90, 85, 100]</code>, <code>["Alan", 70, 65]</code>, <code>["Grace", 88, 92, 95, 99]</code>.</li>
        <li>Write <code>average(marks: readonly number[]): number</code> (0 for no marks), rounded to one decimal place with <code>Math.round(x * 10) / 10</code>.</li>
        <li>Write <code>report(rows: readonly Row[]): [string, number][]</code> that returns each student with their average, <b>best average first</b>.</li>
        <li>Print each line as <code>Grace: 93.5</code>.</li>
      </ol>`,
    starter: ts`// type Row = ...
// const book: Row[] = ...

`,
    hint: 'In report: rows.map(([student, ...marks]) => [student, average(marks)]) gives the pairs. Annotate the callback return as [string, number], then sort a copy by b[1] - a[1].',
    solution: ts`type Row = [student: string, ...marks: number[]];

const book: Row[] = [
  ["Ada", 90, 85, 100],
  ["Alan", 70, 65],
  ["Grace", 88, 92, 95, 99]
];

function average(marks: readonly number[]): number {
  if (marks.length === 0) return 0;
  const total = marks.reduce((a, b) => a + b, 0);
  return Math.round((total / marks.length) * 10) / 10;
}

function report(rows: readonly Row[]): [string, number][] {
  const pairs = rows.map(([student, ...marks]): [string, number] => [student, average(marks)]);
  return pairs.toSorted((a, b) => b[1] - a[1]);
}

for (const [student, avg] of report(book)) {
  console.log(student + ": " + avg);
}`,
    tests: ts`
// @check: Row is a tuple of a string and numbers
typeIs<Equal<Row, [student: string, ...marks: number[]]>>();
// @check: report returns [string, number][]
typeIs<Equal<ReturnType<typeof report>, [string, number][]>>();
// @end
test('average', () => { assertEqual(average([90, 85, 100]), 91.7); assertEqual(average([]), 0); });
test('report is sorted, best first', () => assertEqual(report(book), [["Grace", 93.5], ["Ada", 91.7], ["Alan", 67.5]]));
test('report does not change book', () => { report(book); assertEqual(book[0][0], "Ada"); });
test('prints the report', () => assertEqual(output(), ["Grace: 93.5", "Ada: 91.7", "Alan: 67.5"]));
`,
    stretch: [
      'Add a letter grade (A for 90+, B for 80+, and so on) to each line.',
      'Return the student with the most marks as a tuple <code>[string, number]</code>.'
    ]
  }
});
