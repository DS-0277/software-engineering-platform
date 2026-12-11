window.LESSONS.push({
  id: 'parameters',
  title: 'Parameters in Depth',
  summary: 'Defaults, rest parameters, options objects, what really gets passed into a function, and the difference between pure functions and side effects.',
  sections: [
    {
      heading: 'Parameters and arguments',
      html: `
        <p>A <b>parameter</b> is the name in the function definition. An <b>argument</b> is the actual value you pass when you call it. JavaScript is relaxed about the count:</p>
        <ul>
          <li>Pass <b>fewer</b> arguments and the missing parameters are <code>undefined</code>.</li>
          <li>Pass <b>more</b> and the extra ones are ignored (unless you collect them with rest, below).</li>
        </ul>
        <p>A function's <code>.length</code> tells you how many parameters it declares (not counting defaults and rest).</p>`,
      examples: [
        {
          code: `function greet(first, last) {
  console.log("first:", first, "| last:", last);
}
greet("Ada", "Lovelace");
greet("Ada");                       // last is undefined
greet("Ada", "Lovelace", "extra");  // "extra" is ignored
console.log(greet.length);          // 2`
        }
      ]
    },
    {
      heading: 'Default values',
      html: `
        <p>Write <code>name = value</code> to give a parameter a default. The default is used only when the argument is <b>missing or <code>undefined</code></b>, not for <code>null</code>, <code>0</code> or <code>""</code>.</p>
        <p>Defaults are worked out at call time, left to right, so a default can use an earlier parameter.</p>`,
      examples: [
        {
          code: `function makeTag(text, tag = "p", cls = tag + "-text") {
  return "<" + tag + ' class="' + cls + '">' + text + "</" + tag + ">";
}
console.log(makeTag("Hi"));
console.log(makeTag("Hi", "h1"));
console.log(makeTag("Hi", undefined, "big"));   // undefined means "use the default"
console.log(makeTag("Hi", null));               // null is a real value, no default!`
        }
      ]
    },
    {
      heading: 'Rest parameters: any number of arguments',
      html: `
        <p>Put <code>...name</code> as the <b>last</b> parameter to collect all remaining arguments into a real array. It replaces the old <code>arguments</code> object, which looks like an array but is not one (and does not exist in arrow functions).</p>`,
      examples: [
        {
          code: `function sum(...numbers) {
  return numbers.reduce((total, n) => total + n, 0);
}
console.log(sum());           // 0
console.log(sum(1, 2, 3));    // 6

function log(level, ...parts) {
  console.log("[" + level + "]", parts.join(" "));
}
log("warn", "disk", "almost", "full");

const values = [5, 10, 15];
console.log(sum(...values));  // spread an array INTO arguments`
        }
      ]
    },
    {
      heading: 'Options objects for many settings',
      html: `
        <p>Once a function has more than two or three parameters, calls become hard to read: what does <code>createUser("Ada", true, false, 3)</code> mean? Pass <b>one object</b> instead, and destructure it with defaults in the parameter list.</p>`,
      examples: [
        {
          code: `function createUser({ name, admin = false, active = true, level = 1 } = {}) {
  return { name, admin, active, level };
}
console.log(createUser({ name: "Ada", level: 3 }));
console.log(createUser({ name: "Bo", admin: true }));
console.log(createUser());   // the "= {}" stops a crash when nothing is passed`
        }
      ],
      tip: 'Named options are self-documenting, can be given in any order, and new options can be added later without breaking old calls.'
    },
    {
      heading: 'What gets passed: copies of values',
      html: `
        <p>JavaScript always passes a <b>copy of the value</b> into a parameter. For primitives (numbers, strings...) that means the function can not change your variable. For objects, the value <i>is</i> the reference (the arrow), so the function gets a copy of the arrow, pointing at <b>the same object</b>:</p>
        <ul>
          <li>Changing the object's contents inside the function (<code>obj.x = 1</code>) <b>is visible</b> outside.</li>
          <li>Reassigning the parameter (<code>obj = {}</code>) <b>is not</b>: it just points the local arrow somewhere else.</li>
        </ul>`,
      examples: [
        {
          code: `function tryChange(n, list, settings) {
  n = 99;                  // only changes the local copy
  list.push("new");        // changes the shared array
  settings = { theme: "x" }; // points the local name at a new object
}
let count = 1;
const items = ["a"];
const prefs = { theme: "light" };
tryChange(count, items, prefs);
console.log(count, items, prefs);`
        }
      ]
    },
    {
      heading: 'Pure functions and side effects',
      html: `
        <p>A <b>pure function</b> (1) gives the same output for the same input and (2) changes nothing outside itself. Pure functions are easy to test, reuse and reason about.</p>
        <p>A <b>side effect</b> is anything a function does besides returning a value: changing an argument or a global variable, logging, saving to storage, calling a server. Programs need side effects, but keep them in a few clear places and keep the rest pure.</p>`,
      examples: [
        {
          code: `// Impure: changes the array it was given
function addItemImpure(cart, item) {
  cart.push(item);
  return cart;
}
// Pure: returns a NEW array, the original is untouched
function addItem(cart, item) {
  return [...cart, item];
}
const cart = ["apple"];
const bigger = addItem(cart, "pear");
console.log(cart, bigger);`
        }
      ]
    }
  ],
  exercises: [
    {
      id: 'par-greet',
      title: 'Default greeting',
      instructions: `<p>Write <code>greet(name, greeting)</code> that returns e.g. <code>"Hello, Ada!"</code>. If no greeting is given, use <code>"Hello"</code>; if no name is given, use <code>"friend"</code>.</p>`,
      starter: `function greet(name, greeting) {

}`,
      hint: 'function greet(name = "friend", greeting = "Hello") { return greeting + ", " + name + "!"; }',
      solution: `function greet(name = "friend", greeting = "Hello") {
  return greeting + ", " + name + "!";
}`,
      tests: `
        test('both given', () => assertEqual(greet('Ada', 'Hi'), 'Hi, Ada!'));
        test('no greeting', () => assertEqual(greet('Ada'), 'Hello, Ada!'));
        test('nothing given', () => assertEqual(greet(), 'Hello, friend!'));
        test('undefined name uses the default', () => assertEqual(greet(undefined, 'Hey'), 'Hey, friend!'));
      `
    },
    {
      id: 'par-max',
      title: 'Largest of any number of values',
      instructions: `<p>Write <code>largest(...nums)</code> that returns the biggest argument, or <code>null</code> when it is called with no arguments. Use a rest parameter.</p>`,
      starter: `function largest() {

}`,
      hint: 'function largest(...nums) { if (nums.length === 0) return null; return Math.max(...nums); }',
      solution: `function largest(...nums) {
  if (nums.length === 0) return null;
  return Math.max(...nums);
}`,
      tests: `
        test('largest(3, 9, 2) is 9', () => assertEqual(largest(3, 9, 2), 9));
        test('one argument', () => assertEqual(largest(-4), -4));
        test('no arguments gives null', () => assertEqual(largest(), null));
        test('uses a rest parameter', () => assert(source.includes('...'), 'Use ...nums in the parameter list.'));
      `
    },
    {
      id: 'par-pure',
      title: 'Make it pure',
      instructions: `<p><code>applyDiscount(product, percent)</code> currently changes the product object it receives. Rewrite it as a <b>pure</b> function: return a <b>new</b> object with the reduced price, and leave the original unchanged.</p>`,
      starter: `function applyDiscount(product, percent) {
  product.price = product.price * (1 - percent / 100);
  return product;
}`,
      hint: 'return { ...product, price: product.price * (1 - percent / 100) };',
      solution: `function applyDiscount(product, percent) {
  return { ...product, price: product.price * (1 - percent / 100) };
}`,
      tests: `
        test('returns the discounted price', () => assertEqual(applyDiscount({ name: 'Hat', price: 20 }, 25), { name: 'Hat', price: 15 }));
        test('does not change the original', () => {
          const p = { name: 'Hat', price: 20 };
          applyDiscount(p, 50);
          assertEqual(p.price, 20);
        });
        test('returns a new object', () => { const p = { price: 10 }; assert(applyDiscount(p, 10) !== p, 'Return a new object, not the same one.'); });
      `
    }
  ],
  mistakes: [
    'Expecting a default to replace <code>null</code>. Defaults only replace <code>undefined</code>.',
    'Putting a rest parameter anywhere but last: <code>function f(...a, b)</code> is a syntax error.',
    'Changing an object or array that was passed in, and surprising the caller.',
    'Using <code>arguments</code> in an arrow function. Arrows do not have it; use rest parameters.'
  ],
  recap: [
    'Missing arguments are <code>undefined</code>; extra ones are ignored.',
    'Defaults (<code>x = 1</code>) apply to missing or undefined arguments and can use earlier parameters.',
    'Rest (<code>...args</code>) collects remaining arguments into an array; spread (<code>f(...arr)</code>) does the opposite.',
    'Parameters get copies of values; for objects the copy is a reference to the same object.',
    'Prefer pure functions; keep side effects in a few obvious places.'
  ],
  project: {
    id: 'par-project',
    title: 'Project: A flexible price formatter',
    instructions: `<p>Write <code>formatPrice(amount, options)</code> using an options object with defaults:</p>
      <ul>
        <li><code>currency</code> (default <code>"$"</code>), placed before the number.</li>
        <li><code>decimals</code> (default <code>2</code>): use <code>amount.toFixed(decimals)</code>.</li>
        <li><code>thousands</code> (default <code>","</code>): put it between every group of three digits in the whole part, e.g. <code>1,234,567.00</code>.</li>
      </ul>
      <p>Also write <code>formatAll(options, ...amounts)</code> that returns an array of formatted prices, all with the same options.</p>`,
    starter: `function formatPrice(amount, options) {

}

function formatAll(options, ...amounts) {

}`,
    hint: 'Destructure: function formatPrice(amount, { currency = "$", decimals = 2, thousands = "," } = {}). Split toFixed\'s result on ".", then add separators to the whole part with a regex: whole.replace(/\\B(?=(\\d{3})+(?!\\d))/g, thousands).',
    solution: `function formatPrice(amount, { currency = "$", decimals = 2, thousands = "," } = {}) {
  const [whole, frac] = amount.toFixed(decimals).split(".");
  const grouped = whole.replace(/\\B(?=(\\d{3})+(?!\\d))/g, thousands);
  return currency + grouped + (frac ? "." + frac : "");
}

function formatAll(options, ...amounts) {
  return amounts.map((a) => formatPrice(a, options));
}`,
    tests: `
      test('defaults', () => assertEqual(formatPrice(1234567), '$1,234,567.00'));
      test('small numbers', () => assertEqual(formatPrice(5.5), '$5.50'));
      test('custom options', () => assertEqual(formatPrice(1234.5, { currency: '€', thousands: '.', decimals: 1 }), '€1.234.5'));
      test('no decimals', () => assertEqual(formatPrice(999.4, { decimals: 0 }), '$999'));
      test('formatAll', () => assertEqual(formatAll({ currency: '£' }, 1, 2000), ['£1.00', '£2,000.00']));
    `,
    stretch: ['Support negative numbers so <code>-1234</code> becomes <code>-$1,234.00</code>.', 'Compare your result with <code>Intl.NumberFormat</code> (a later lesson).']
  },
  quiz: [
    { q: 'What is <code>b</code> inside <code>function f(a, b) {}</code> when called as <code>f(1)</code>?', options: ['0', 'null', 'undefined', 'An error'], answer: 2, explain: 'Missing arguments are undefined.' },
    { q: 'When is a default value used?', options: ['When the argument is falsy', 'When the argument is null or undefined', 'Only when the argument is undefined or missing', 'Always'], answer: 2, explain: 'Only undefined (or nothing) triggers a default.' },
    { q: 'What is <code>args</code> in <code>function f(...args)</code> called as <code>f(1, 2)</code>?', options: ['1', '[1, 2]', '{0: 1, 1: 2}', 'undefined'], answer: 1, explain: 'Rest parameters collect into a real array.' },
    { q: 'A function receives an array and calls <code>list.push(4)</code>. Is the caller\'s array changed?', options: ['Yes', 'No', 'Only in strict mode', 'Only if it was declared with let'], answer: 0, explain: 'The parameter refers to the same array.' },
    { q: 'Which of these is a pure function?', options: ['(a, b) => a + b', '(x) => { console.log(x); return x; }', '(list) => list.sort()', '() => Math.random()'], answer: 0, explain: 'Logging, sorting in place and randomness are all side effects or impurity.' }
  ]
});
