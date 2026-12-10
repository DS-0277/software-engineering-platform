window.LESSONS.push({
  id: 'basic-types',
  title: 'Basic Types and Inference',
  summary: 'The primitive types, how TypeScript infers types on its own, literal types, and why const and let get different types.',
  sections: [
    {
      heading: 'Annotations and inference',
      html: `
        <p>You can tell TypeScript a variable's type with an <b>annotation</b>: <code>let count: number = 0</code>. But most of the time you do not need to. When you give a variable a starting value, TypeScript <b>infers</b> (works out) the type from that value.</p>
        <pre>let count = 0;        // TypeScript infers: number
let title = "Hello";  // TypeScript infers: string</pre>
        <p>Inferred types are just as strict as written ones: after <code>let count = 0</code>, putting a string into <code>count</code> is an error.</p>
        <p><b>Rule of thumb:</b> let TypeScript infer the types of variables, and write annotations on function parameters (it cannot guess those) and anywhere a type makes the code clearer.</p>`,
      examples: [
        {
          code: ts`let count = 0;          // inferred as number
count = count + 1;      // fine
console.log(count);
count = "two";          // error: count is a number`,
          expectError: true
        }
      ]
    },
    {
      heading: 'The primitive types',
      html: `
        <p>JavaScript has seven primitive (simple) kinds of value, and TypeScript has a type for each. Notice the types are written in <b>lowercase</b>.</p>
        <table class="tbl">
          <tr><th>Type</th><th>Values</th><th>Example</th></tr>
          <tr><td><code>string</code></td><td>text</td><td><code>"hi"</code>, <code>'hi'</code>, <code>\`hi \${name}\`</code></td></tr>
          <tr><td><code>number</code></td><td>all numbers: whole, decimal, negative, <code>NaN</code>, <code>Infinity</code></td><td><code>42</code>, <code>3.14</code>, <code>-1</code></td></tr>
          <tr><td><code>boolean</code></td><td>yes or no</td><td><code>true</code>, <code>false</code></td></tr>
          <tr><td><code>bigint</code></td><td>whole numbers of any size</td><td><code>123n</code>, <code>2n ** 100n</code></td></tr>
          <tr><td><code>symbol</code></td><td>unique keys</td><td><code>Symbol("id")</code></td></tr>
          <tr><td><code>null</code></td><td>"deliberately empty"</td><td><code>null</code></td></tr>
          <tr><td><code>undefined</code></td><td>"not set"</td><td><code>undefined</code></td></tr>
        </table>`,
      examples: [
        {
          code: ts`const name: string = "Ada";
const age: number = 36;
const likesMath: boolean = true;
const atoms: bigint = 602214076000000000000000n;
const id: symbol = Symbol("id");

console.log(name, age, likesMath);
console.log(atoms * 2n);
console.log(id.toString());`
        }
      ],
      tip: 'Do not use <code>String</code>, <code>Number</code> or <code>Boolean</code> (capital letters) as types. Those are wrapper objects from JavaScript; always use the lowercase names.'
    },
    {
      heading: 'Types give you safe methods',
      html: `
        <p>Because TypeScript knows <code>title</code> is a string, it knows exactly which methods exist on it, and your editor can list them as you type. Calling a method that does not exist on that type is a compile-time error instead of a crash.</p>`,
      examples: [
        {
          code: ts`const title = "typescript";
const price = 9.5;

console.log(title.toUpperCase());     // strings have toUpperCase
console.log(price.toFixed(2));        // numbers have toFixed
console.log(title.length);`,
          expect: 'TYPESCRIPT\n9.50\n10'
        },
        {
          caption: 'But numbers do not have toUpperCase:',
          code: ts`const price = 9.5;
console.log(price.toUpperCase());`,
          expectError: true
        }
      ]
    },
    {
      heading: 'Literal types: const versus let',
      html: `
        <p>A <b>literal type</b> is a type with exactly one value. <code>"Mars"</code> is a type whose only value is the string <code>"Mars"</code>; <code>42</code> is a type whose only value is 42.</p>
        <p>Look at what TypeScript infers:</p>
        <ul>
          <li><code>const planet = "Mars"</code> gets the type <code>"Mars"</code>. A <code>const</code> can never change, so the type can be that exact value.</li>
          <li><code>let planet = "Mars"</code> gets the type <code>string</code>. A <code>let</code> can be changed later to any other string, so TypeScript <b>widens</b> the type.</li>
        </ul>
        <p>Literal types sound like a curiosity, but they are the building blocks of some of TypeScript's most useful features (you will combine them into unions like <code>"left" | "right"</code> in Chapter 2). Try it in the lab below.</p>`,
      examples: [
        {
          code: ts`const planet = "Mars";      // type: "Mars"
let moon = "Phobos";         // type: string
moon = "Deimos";             // fine: any string is allowed

let direction: "up" = "up";  // a variable that can ONLY hold "up"
console.log(planet, moon, direction);
direction = "down";          // error`,
          expectError: true
        }
      ]
    },
    {
      heading: 'Declaring now, assigning later',
      html: `
        <p>If you create a variable without a value, give it an annotation, otherwise TypeScript has nothing to infer from. TypeScript also tracks whether the variable has been given a value before you read it.</p>`,
      examples: [
        {
          code: ts`let total: number;
const items = [4, 8, 15];

total = 0;
for (const n of items) {
  total += n;
}
console.log(total);`,
          expect: '27'
        },
        {
          caption: 'Reading it before it has a value is an error:',
          code: ts`let greeting: string;
console.log(greeting.length);`,
          expectError: true
        }
      ]
    },
    {
      heading: 'null and undefined are their own types',
      html: `
        <p>In strict mode (which this course and every modern project uses), <code>null</code> and <code>undefined</code> are <b>not</b> allowed in a <code>string</code> or <code>number</code>. This removes the most famous bug in programming ("Cannot read properties of null").</p>
        <p>If a value really may be missing, say so with a <b>union</b> type, written with a bar: <code>string | null</code> means "a string or null". TypeScript then makes you check before using it. Unions get a whole lesson in Chapter 2.</p>`,
      examples: [
        {
          code: ts`let nickname: string | null = null;   // allowed: the type says it may be null
console.log(nickname);

nickname = "Ace";
if (nickname !== null) {
  console.log(nickname.toUpperCase());  // safe: TypeScript knows it is a string here
}`,
          expect: 'null\nACE'
        },
        {
          caption: 'Without "| null" this is an error:',
          code: ts`let city: string = null;`,
          expectError: true
        }
      ]
    },
    {
      heading: 'Converting between types',
      html: `
        <p>TypeScript never converts types for you. If you have a string and need a number, convert it with JavaScript's functions, and the result gets the right type:</p>
        <ul>
          <li><code>Number("42")</code> and <code>parseInt("42", 10)</code> give a <code>number</code> (or <code>NaN</code> if the text is not a number).</li>
          <li><code>String(42)</code>, <code>(42).toString()</code> and template strings give a <code>string</code>.</li>
          <li><code>Boolean(x)</code> or <code>!!x</code> give a <code>boolean</code>.</li>
        </ul>`,
      examples: [
        {
          code: ts`const typed = "42";              // string (from a text box, say)
const amount = Number(typed);     // number
console.log(amount + 8);

const label = String(amount) + "!";
console.log(label, \`total: \${amount * 2}\`);`,
          expect: '50\n42! total: 84'
        }
      ]
    }
  ],
  mistakes: [
    'Writing <code>String</code> or <code>Number</code> with a capital letter as a type. Use <code>string</code> and <code>number</code>.',
    'Annotating everything: <code>const x: number = 5</code> works, but <code>const x = 5</code> is cleaner and just as safe.',
    'Forgetting that <code>const</code> strings get a literal type: <code>const mode = "dark"</code> has type <code>"dark"</code>, not <code>string</code>.',
    'Expecting <code>"5" * 2</code> style JavaScript conversions. In TypeScript, convert explicitly with <code>Number()</code> or <code>String()</code>.'
  ],
  recap: [
    'TypeScript infers types from starting values; annotate when there is no value or when it helps readers.',
    'Primitive types: <code>string</code>, <code>number</code>, <code>boolean</code>, <code>bigint</code>, <code>symbol</code>, <code>null</code>, <code>undefined</code>.',
    'A literal type has one value. <code>const</code> keeps the literal type; <code>let</code> widens it.',
    'In strict mode null and undefined must be allowed explicitly, for example <code>string | null</code>.',
    'Convert between types with <code>Number()</code>, <code>String()</code> and <code>Boolean()</code>.'
  ],
  exercises: [
    {
      id: 'bt-annotate',
      title: 'Annotate three variables',
      instructions: `<p>Create three variables <b>with type annotations</b>:</p>
        <ul><li><code>city</code>: a <code>string</code>, value <code>"Tokyo"</code></li><li><code>population</code>: a <code>number</code>, value <code>14000000</code></li><li><code>isCapital</code>: a <code>boolean</code>, value <code>true</code></li></ul>
        <p>Use <code>let</code> for all three.</p>`,
      starter: ts`// create city, population and isCapital
`,
      hint: 'let city: string = "Tokyo";',
      solution: ts`let city: string = "Tokyo";
let population: number = 14000000;
let isCapital: boolean = true;`,
      tests: ts`
// (these little functions are never called: they only ask "would this assignment type-check?")
// @check: city is a string
() => { city = "Kyoto"; };
// @ts-expect-error
() => { city = 5; };
// @check: population is a number
() => { population = 1; };
// @ts-expect-error
() => { population = "many"; };
// @check: isCapital is a boolean
() => { isCapital = false; };
// @ts-expect-error
() => { isCapital = "yes"; };
// @end
test('the values are right', () => { assertEqual(city, "Tokyo"); assertEqual(population, 14000000); assertEqual(isCapital, true); });
test('all three have annotations', () => assert(/city\s*:\s*string/.test(source) && /population\s*:\s*number/.test(source) && /isCapital\s*:\s*boolean/.test(source), 'Write name: type for each one.'));
`
    },
    {
      id: 'bt-literal',
      title: 'Literal or wide?',
      instructions: `<p>Make the checks pass <b>without writing any type annotations</b>, only by choosing <code>const</code> or <code>let</code>:</p>
        <ul><li><code>planet</code> holds <code>"Mars"</code> and must have the type <code>"Mars"</code>.</li><li><code>moons</code> holds <code>2</code> and must have the type <code>number</code>.</li></ul>`,
      starter: ts`let planet = "Mars";
const moons = 2;`,
      hint: 'const keeps the literal type, let widens it to the general type.',
      solution: ts`const planet = "Mars";
let moons = 2;`,
      tests: ts`
// @check: planet has the literal type "Mars"
typeIs<Equal<typeof planet, "Mars">>();
// @check: moons has the type number
() => { moons = 3; };
// @end
test('no annotations were used', () => assert(!/planet\s*:|moons\s*:/.test(source), 'Do not write : type here.'));
test('values', () => { assertEqual(planet, "Mars"); assertEqual(moons, 2); });
`
    },
    {
      id: 'bt-fix',
      title: 'Fix three type errors',
      instructions: `<p>This shop code has three type errors. Fix them <b>without changing the annotations</b>, using conversions like <code>Number()</code> and <code>String()</code>. It should print <code>Total: 24.00</code>.</p>`,
      starter: ts`const quantityText: string = "3";
const quantity: number = quantityText;
const price: number = "8";
const total: number = quantity * price;
const message: string = total.toFixed(2);
const line: string = "Total: " + message;
const lineLength: string = line.length;
console.log(line);`,
      hint: 'Number(quantityText) makes a number. "8" should just be 8. line.length is a number, so the annotation needs a String(...) around it.',
      solution: ts`const quantityText: string = "3";
const quantity: number = Number(quantityText);
const price: number = 8;
const total: number = quantity * price;
const message: string = total.toFixed(2);
const line: string = "Total: " + message;
const lineLength: string = String(line.length);
console.log(line);`,
      tests: ts`
test('prints Total: 24.00', () => assertEqual(output(), ["Total: 24.00"]));
test('lineLength is the text "12"', () => assertEqual(lineLength, "12"));
test('annotations unchanged', () => assert(/quantity\s*:\s*number/.test(source) && /lineLength\s*:\s*string/.test(source), 'Keep the annotations as they are.'));
`
    },
    {
      id: 'bt-bigint',
      title: 'Really big numbers',
      instructions: `<p>A <code>number</code> loses precision above about 9 quadrillion. Work out <b>25 factorial</b> (1 × 2 × 3 × … × 25) exactly using <code>bigint</code>:</p>
        <ul><li>Create <code>let factorial: bigint = 1n</code>.</li><li>Loop <code>i</code> from 1 to 25 and multiply: you need <code>BigInt(i)</code> because you cannot mix <code>bigint</code> and <code>number</code>.</li><li>Print <code>factorial</code>.</li></ul>`,
      starter: ts`let factorial: bigint = 1n;
for (let i = 1; i <= 25; i++) {
  factorial = factorial * i;
}
console.log(factorial);`,
      hint: 'factorial = factorial * BigInt(i);',
      solution: ts`let factorial: bigint = 1n;
for (let i = 1; i <= 25; i++) {
  factorial = factorial * BigInt(i);
}
console.log(factorial);`,
      tests: ts`
test('factorial is exact', () => assertEqual(factorial, 15511210043330985984000000n));
test('it is printed', () => assertEqual(output(), ["15511210043330985984000000n"]));
`
    }
  ],
  quiz: [
    {
      q: 'What type does TypeScript infer for <code>let score = 10</code>?',
      options: ['<code>10</code>', '<code>number</code>', '<code>any</code>', '<code>Number</code>'],
      answer: 1,
      explain: 'A let can change later, so the literal 10 is widened to number.'
    },
    {
      q: 'What type does TypeScript infer for <code>const mode = "dark"</code>?',
      options: ['<code>string</code>', '<code>"dark"</code>', '<code>any</code>', '<code>String</code>'],
      answer: 1,
      explain: 'A const can never change, so it keeps the literal type "dark".'
    },
    {
      q: 'Which is the correct type for text?',
      options: ['<code>String</code>', '<code>text</code>', '<code>string</code>', '<code>str</code>'],
      answer: 2,
      explain: 'Always the lowercase primitive name: string.'
    },
    {
      q: 'In strict mode, is <code>let name: string = null</code> allowed?',
      options: ['Yes', 'No: null must be allowed with <code>string | null</code>', 'Only for const', 'Only inside functions'],
      answer: 1,
      explain: 'strictNullChecks keeps null and undefined out of other types unless you say so.'
    },
    {
      q: 'What does <code>Number("12")</code> give?',
      options: ['The string "12"', 'The number 12', 'An error', '<code>NaN</code>'],
      answer: 1,
      explain: 'Number() converts text to a number. "abc" would give NaN.'
    },
    {
      q: 'Can you write <code>5n + 1</code>?',
      options: ['Yes, it gives 6n', 'Yes, it gives 6', 'No: you cannot mix bigint and number', 'Only with any'],
      answer: 2,
      explain: 'Mixing bigint and number is an error. Write 5n + 1n or 5n + BigInt(1).'
    }
  ],
  project: {
    id: 'bt-weather',
    title: 'Project: Weather report',
    instructions: `<p>Build a small weather report from a few readings. Let TypeScript infer types where you have values.</p>
      <ol>
        <li><code>city</code> is <code>"Lisbon"</code> and must keep the literal type <code>"Lisbon"</code>.</li>
        <li><code>celsius</code> is <code>21.5</code>. Work out <code>fahrenheit</code> as <code>celsius * 9 / 5 + 32</code>.</li>
        <li><code>isWarm</code> is a <code>boolean</code>: <code>true</code> when celsius is 20 or more.</li>
        <li><code>windText</code> is the string <code>"14"</code> (as if read from a sensor). Convert it into <code>wind</code>, a <code>number</code>.</li>
        <li><code>uvIndex</code> is a <code>number | null</code> that starts as <code>null</code> (no reading yet).</li>
        <li>Print with a template string: <code>Lisbon: 21.5°C / 70.7°F, wind 14 km/h, warm: true, UV: none</code> (print <code>none</code> when <code>uvIndex</code> is <code>null</code>; use <code>uvIndex ?? "none"</code>).</li>
      </ol>`,
    starter: ts`const city = "Lisbon";
`,
    hint: 'const fahrenheit = celsius * 9 / 5 + 32; and in the template string write \${uvIndex ?? "none"}.',
    solution: ts`const city = "Lisbon";
const celsius = 21.5;
const fahrenheit = celsius * 9 / 5 + 32;
const isWarm = celsius >= 20;
const windText = "14";
const wind = Number(windText);
let uvIndex: number | null = null;

console.log(\`\${city}: \${celsius}°C / \${fahrenheit}°F, wind \${wind} km/h, warm: \${isWarm}, UV: \${uvIndex ?? "none"}\`);`,
    tests: ts`
// @check: city keeps its literal type
typeIs<Equal<typeof city, "Lisbon">>();
// @check: wind and fahrenheit are numbers, isWarm is a boolean
typeIs<Equal<typeof wind, number>>();
typeIs<Equal<typeof fahrenheit, number>>();
typeIs<Equal<typeof isWarm, boolean>>();
// @check: uvIndex is number | null
() => { uvIndex = 6; uvIndex = null; };
// @ts-expect-error
() => { uvIndex = "high"; };
// @end
test('fahrenheit is 70.7', () => assertEqual(fahrenheit, 70.7));
test('wind is the number 14', () => assertEqual(wind, 14));
test('prints the report', () => assertEqual(output(), ["Lisbon: 21.5°C / 70.7°F, wind 14 km/h, warm: true, UV: none"]));
`,
    stretch: [
      'Set <code>uvIndex</code> to 6 and check the report changes.',
      'Add <code>feelsLike</code>, rounded with <code>Math.round</code>, and print it.'
    ]
  }
});
