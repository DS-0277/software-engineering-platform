window.LESSONS.push({
  id: 'types-coercion',
  title: 'Types & Type Conversion',
  summary: 'Every value has a type. Learn the eight types, how to check them, and how JavaScript converts between them, on purpose and by surprise.',
  sections: [
    {
      heading: 'The eight types',
      html: `
        <p>Every value in JavaScript belongs to exactly one <b>type</b>. Seven of them are <b>primitives</b>: simple values that can not be changed. The eighth, <b>object</b>, is for everything else.</p>
        <table class="tbl">
          <tr><th>Type</th><th>Examples</th><th>What it is for</th></tr>
          <tr><td>string</td><td><code>"hi"</code>, <code>'a'</code>, <code>\`x\`</code></td><td>text</td></tr>
          <tr><td>number</td><td><code>42</code>, <code>3.14</code>, <code>NaN</code>, <code>Infinity</code></td><td>all normal numbers</td></tr>
          <tr><td>bigint</td><td><code>9007199254740993n</code></td><td>huge whole numbers</td></tr>
          <tr><td>boolean</td><td><code>true</code>, <code>false</code></td><td>yes or no</td></tr>
          <tr><td>undefined</td><td><code>undefined</code></td><td>"no value was given"</td></tr>
          <tr><td>null</td><td><code>null</code></td><td>"empty on purpose"</td></tr>
          <tr><td>symbol</td><td><code>Symbol("id")</code></td><td>unique keys</td></tr>
          <tr><td>object</td><td><code>{}</code>, <code>[]</code>, functions, dates</td><td>collections and everything else</td></tr>
        </table>
        <p>Arrays and functions are both kinds of object. They just have extra abilities.</p>`,
      examples: [
        {
          code: `console.log(typeof "hi");        // "string"
console.log(typeof 42);          // "number"
console.log(typeof 10n);         // "bigint"
console.log(typeof true);        // "boolean"
console.log(typeof undefined);   // "undefined"
console.log(typeof Symbol());    // "symbol"
console.log(typeof {});          // "object"`
        }
      ]
    },
    {
      heading: 'typeof and its two famous quirks',
      html: `
        <p><code>typeof value</code> gives back the type as a string. It is reliable except for two cases you must remember:</p>
        <ul>
          <li><code>typeof null</code> is <code>"object"</code>. This is a bug from 1995 that can never be fixed, because fixing it would break old websites. Check for null with <code>value === null</code>.</li>
          <li><code>typeof</code> of an array is <code>"object"</code>. Use <code>Array.isArray(value)</code> instead.</li>
          <li>Functions are objects, but <code>typeof</code> nicely says <code>"function"</code>.</li>
        </ul>`,
      examples: [
        {
          code: `console.log(typeof null);              // "object" (the old bug)
console.log(typeof [1, 2]);            // "object"
console.log(Array.isArray([1, 2]));    // true
console.log(typeof function () {});    // "function"
console.log(typeof NaN);               // "number" (Not-a-Number is a number!)`
        }
      ],
      tip: 'A safe "what is this?" helper: check null first, then arrays, then fall back to typeof.'
    },
    {
      heading: 'Converting on purpose (explicit)',
      html: `
        <p>Most bugs with types come from data that arrives as <b>text</b>: form fields, URLs and files are all strings. Convert them yourself with the three built-in functions:</p>
        <ul>
          <li><code>Number(x)</code>: text to number. Not a number? You get <code>NaN</code>.</li>
          <li><code>String(x)</code>: anything to text.</li>
          <li><code>Boolean(x)</code>: anything to true or false, using the truthy and falsy rules.</li>
        </ul>
        <p>There are also <code>parseInt("42px")</code> and <code>parseFloat("3.5kg")</code>, which read a number from the <i>start</i> of the text and stop at the first character that does not fit.</p>`,
      examples: [
        {
          code: `console.log(Number("42"));       // 42
console.log(Number("42px"));     // NaN: the whole text must be a number
console.log(parseInt("42px"));   // 42: reads from the start
console.log(Number(""));         // 0  (surprise!)
console.log(Number(" 7 "));      // 7  (spaces are ignored)
console.log(Number(true));       // 1
console.log(Number(null));       // 0
console.log(Number(undefined));  // NaN
console.log(String(123) + "!");  // "123!"
console.log(Boolean("0"));       // true: any non-empty text is truthy`
        }
      ]
    },
    {
      heading: 'Converting by surprise (implicit coercion)',
      html: `
        <p>Some operators quietly convert values before they work. This is called <b>coercion</b>. The rules that matter most:</p>
        <ul>
          <li><code>+</code> with a string on either side <b>joins text</b>. Everything else becomes a string.</li>
          <li><code>- * / %</code> only do math, so they turn both sides into numbers.</li>
          <li><code>if</code>, <code>!</code>, <code>&amp;&amp;</code> and <code>||</code> turn values into booleans.</li>
          <li><code>==</code> converts types before comparing. <code>===</code> never does.</li>
        </ul>
        <p>The 8 <b>falsy</b> values are <code>false</code>, <code>0</code>, <code>-0</code>, <code>0n</code>, <code>""</code>, <code>null</code>, <code>undefined</code> and <code>NaN</code>. Everything else is truthy, including <code>"0"</code>, <code>"false"</code>, <code>[]</code> and <code>{}</code>.</p>`,
      examples: [
        {
          code: `console.log("3" + 4);       // "34"
console.log("3" - 4);       // -1
console.log("3" * "4");     // 12
console.log(1 + 2 + "3");   // "33": left to right, 1+2 first, then joined
console.log("1" + 2 + 3);   // "123"
console.log([] == false);   // true: both become 0
console.log(Boolean([]));   // true: but an empty array is truthy!`
        }
      ]
    },
    {
      heading: 'NaN, and comparing safely',
      html: `
        <p><code>NaN</code> means "the result of a failed number operation". It has one odd property: it is <b>not equal to anything, not even itself</b>. Use <code>Number.isNaN(x)</code> to test for it.</p>
        <p>To compare safely, follow three rules:</p>
        <ol>
          <li>Use <code>===</code> and <code>!==</code> always.</li>
          <li>Convert input as soon as it arrives (<code>Number(input.value)</code>), then work with real numbers.</li>
          <li>Check that the conversion worked: <code>Number.isFinite(n)</code> is true only for real, usable numbers.</li>
        </ol>`,
      examples: [
        {
          code: `const n = Number("abc");
console.log(n);                 // NaN
console.log(n === NaN);         // false, always!
console.log(Number.isNaN(n));   // true
console.log(Number.isFinite(Number("12.5")));  // true
console.log(Number.isFinite(Number("12,5")));  // false (comma is not a decimal point)
console.log(Object.is(NaN, NaN));              // true: the strictest equality`
        }
      ]
    }
  ],
  exercises: [
    {
      id: 'tc-typename',
      title: 'A better typeof',
      instructions: `<p>Write <code>typeName(value)</code> that returns the same as <code>typeof</code>, except it returns <code>"null"</code> for <code>null</code> and <code>"array"</code> for arrays.</p>`,
      starter: `function typeName(value) {

}`,
      hint: 'Check value === null first, then Array.isArray(value), then return typeof value.',
      solution: `function typeName(value) {
  if (value === null) return "null";
  if (Array.isArray(value)) return "array";
  return typeof value;
}`,
      tests: `
        test('null gives "null"', () => assertEqual(typeName(null), 'null'));
        test('arrays give "array"', () => assertEqual(typeName([1, 2]), 'array'));
        test('plain objects give "object"', () => assertEqual(typeName({}), 'object'));
        test('other types match typeof', () => {
          assertEqual(typeName('x'), 'string');
          assertEqual(typeName(5), 'number');
          assertEqual(typeName(undefined), 'undefined');
          assertEqual(typeName(() => 1), 'function');
        });
      `
    },
    {
      id: 'tc-toNumber',
      title: 'Read a number from a form',
      instructions: `<p>Form fields always give you text. Write <code>readAmount(text)</code>: it removes spaces at the ends, converts the text to a number, and returns it. If the result is not a real number, or the text is empty, return <code>null</code>.</p>`,
      starter: `function readAmount(text) {

}`,
      hint: 'const clean = text.trim(); if (clean === "") return null; const n = Number(clean); return Number.isFinite(n) ? n : null;',
      solution: `function readAmount(text) {
  const clean = text.trim();
  if (clean === "") return null;
  const n = Number(clean);
  return Number.isFinite(n) ? n : null;
}`,
      tests: `
        test('"42" gives 42', () => assertEqual(readAmount('42'), 42));
        test('" 3.5 " gives 3.5', () => assertEqual(readAmount(' 3.5 '), 3.5));
        test('"abc" gives null', () => assertEqual(readAmount('abc'), null));
        test('"" and "   " give null (not 0!)', () => { assertEqual(readAmount(''), null); assertEqual(readAmount('   '), null); });
        test('"12px" gives null', () => assertEqual(readAmount('12px'), null));
      `
    },
    {
      id: 'tc-predict',
      title: 'Predict the coercion',
      instructions: `<p>Each variable below should hold the result of the expression in its comment. Replace each <code>null</code> with the <b>literal value</b> you predict (do not just copy the expression). Then run to check.</p>`,
      starter: `const a = null;   // "5" + 1
const b = null;   // "5" - 1
const c = null;   // true + true
const d = null;   // "" == 0   (true or false?)
const e = null;   // null === undefined`,
      hint: '+ with a string joins text. - turns text into a number. true is 1. "" becomes 0 with ==. === never converts.',
      solution: `const a = "51";
const b = 4;
const c = 2;
const d = true;
const e = false;`,
      tests: `
        test('a', () => assertEqual(a, "5" + 1));
        test('b', () => assertEqual(b, "5" - 1));
        test('c', () => assertEqual(c, true + true));
        test('d', () => assertEqual(d, "" == 0));
        test('e', () => assertEqual(e, null === undefined));
        test('you wrote values, not the expressions', () => assert(!/"5"\\s*[+-]|true\\s*\\+|==/.test(source), 'Write the result itself, like "51", not the expression.'));
      `
    }
  ],
  mistakes: [
    'Adding form values: <code>input.value + 1</code> gives <code>"51"</code>, not 6. Convert with <code>Number()</code> first.',
    'Checking <code>if (x == NaN)</code> or <code>x === NaN</code>. It is always false. Use <code>Number.isNaN(x)</code>.',
    'Using <code>typeof x === "object"</code> to find objects: it is also true for <code>null</code> and arrays.',
    'Thinking <code>"0"</code> or <code>[]</code> are falsy. Only the 8 falsy values are.'
  ],
  recap: [
    'There are 7 primitive types (string, number, bigint, boolean, undefined, null, symbol) plus object.',
    '<code>typeof</code> works, except <code>typeof null</code> is "object" and arrays need <code>Array.isArray</code>.',
    'Convert on purpose with <code>Number</code>, <code>String</code> and <code>Boolean</code>, and check numbers with <code>Number.isFinite</code>.',
    '<code>+</code> joins when a string is involved; other math operators convert to numbers. Always compare with <code>===</code>.'
  ],
  project: {
    id: 'tc-project',
    title: 'Project: A tidy form parser',
    instructions: `<p>A signup form sends you every field as text. Write <code>parseForm(raw)</code>. <code>raw</code> is an object of strings like <code>{ name: " Ada ", age: "36", newsletter: "yes", score: "" }</code>. Return a new object:</p>
      <ul>
        <li><code>name</code>: the trimmed text.</li>
        <li><code>age</code>: a whole number, or <code>null</code> if it is missing, not a number, or not a whole number (<code>Number.isInteger</code>).</li>
        <li><code>newsletter</code>: <code>true</code> only for <code>"yes"</code>, <code>"true"</code> or <code>"on"</code> (any capital letters), otherwise <code>false</code>. (Careful: <code>Boolean("no")</code> is true!)</li>
        <li><code>score</code>: a number, or <code>0</code> if the field is empty or not a number.</li>
      </ul>`,
    starter: `function parseForm(raw) {

}`,
    hint: 'Trim each field first. For newsletter: ["yes", "true", "on"].includes(raw.newsletter.trim().toLowerCase()).',
    solution: `function parseForm(raw) {
  const ageText = raw.age.trim();
  const age = Number(ageText);
  const score = Number(raw.score.trim());
  return {
    name: raw.name.trim(),
    age: ageText !== "" && Number.isInteger(age) ? age : null,
    newsletter: ["yes", "true", "on"].includes(raw.newsletter.trim().toLowerCase()),
    score: raw.score.trim() !== "" && Number.isFinite(score) ? score : 0
  };
}`,
    tests: `
      test('a normal form', () => assertEqual(parseForm({ name: ' Ada ', age: '36', newsletter: 'yes', score: '9.5' }), { name: 'Ada', age: 36, newsletter: true, score: 9.5 }));
      test('newsletter "no" is false, "ON" is true', () => {
        assertEqual(parseForm({ name: 'a', age: '1', newsletter: 'no', score: '1' }).newsletter, false);
        assertEqual(parseForm({ name: 'a', age: '1', newsletter: 'ON', score: '1' }).newsletter, true);
      });
      test('bad or empty age is null', () => {
        assertEqual(parseForm({ name: 'a', age: '', newsletter: '', score: '' }).age, null);
        assertEqual(parseForm({ name: 'a', age: 'old', newsletter: '', score: '' }).age, null);
        assertEqual(parseForm({ name: 'a', age: '36.5', newsletter: '', score: '' }).age, null);
      });
      test('empty or bad score is 0', () => {
        assertEqual(parseForm({ name: 'a', age: '1', newsletter: '', score: '' }).score, 0);
        assertEqual(parseForm({ name: 'a', age: '1', newsletter: '', score: 'x' }).score, 0);
      });
    `,
    stretch: [
      'Return a list of error messages too, like <code>"age must be a whole number"</code>.',
      'Accept a decimal comma for score, so <code>"9,5"</code> becomes 9.5.'
    ]
  },
  quiz: [
    { q: 'What does <code>typeof null</code> give?', options: ['"null"', '"undefined"', '"object"', '"empty"'], answer: 2, explain: 'A famous old bug. Check for null with === null.' },
    { q: 'What is <code>"10" - 2</code>?', options: ['"102"', '8', '"8"', 'NaN'], answer: 1, explain: '- only does math, so "10" becomes the number 10.' },
    { q: 'What is <code>"10" + 2</code>?', options: ['12', '"102"', '"12"', 'NaN'], answer: 1, explain: '+ with a string joins text.' },
    { q: 'Which value is truthy?', options: ['0', '""', '"0"', 'null'], answer: 2, explain: 'Any non-empty string is truthy, even "0".' },
    { q: 'How do you correctly test whether <code>x</code> is NaN?', options: ['x === NaN', 'x == NaN', 'Number.isNaN(x)', 'typeof x === "NaN"'], answer: 2, explain: 'NaN is not equal to anything, even itself, so use Number.isNaN.' }
  ]
});
