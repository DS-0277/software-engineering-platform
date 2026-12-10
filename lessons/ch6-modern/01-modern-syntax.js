window.LESSONS.push({
  id: 'modern-syntax',
  title: 'Modern JavaScript Toolbox',
  summary: 'The newer shortcuts that make everyday code shorter and safer.',
  sections: [
    {
      heading: 'Short object syntax',
      html: `
        <p>Modern JavaScript has lots of little shortcuts. The first group is about <b>objects</b>:</p>
        <ul>
          <li><b>Shorthand properties:</b> <code>{ name, age }</code> instead of <code>{ name: name, age: age }</code>.</li>
          <li><b>Shorthand methods:</b> <code>{ greet() { ... } }</code>.</li>
          <li><b>Computed keys:</b> <code>{ [key]: value }</code> uses the <b>value</b> of a variable as the property name.</li>
        </ul>`,
      examples: [
        {
          code: `const name = "Ada";
const age = 36;
const field = "city";

const person = {
  name,                 // same as name: name
  age,
  [field]: "London",    // key comes from the variable
  hello() { return "Hi " + this.name; }
};

console.log(person);
console.log(person.hello());`
        }
      ]
    },
    {
      heading: 'Safer reading and default values',
      html: `
        <ul>
          <li><code>obj?.a?.b</code> stops and gives <code>undefined</code> if something on the way is missing. Also <code>obj.method?.()</code> and <code>arr?.[0]</code>.</li>
          <li><code>a ?? b</code> uses <code>b</code> only when <code>a</code> is <code>null</code> or <code>undefined</code>.</li>
          <li>Logical assignment: <code>a ??= b</code> (set if missing), <code>a ||= b</code> (set if falsy), <code>a &amp;&amp;= b</code> (set if truthy).</li>
          <li><b>Default parameters:</b> <code>function f(x = 10) { }</code>.</li>
        </ul>`,
      examples: [
        {
          code: `const user = { profile: { address: null } };

console.log(user.profile?.address?.street);   // undefined, no crash
console.log(user.settings?.theme ?? "light"); // "light"

const options = { retries: 0 };
options.retries ??= 3;       // stays 0: it is not null/undefined
options.timeout ??= 1000;    // added
console.log(options);

function greet(name = "friend") { return "Hello, " + name; }
console.log(greet(), greet("Ada"));`
        }
      ]
    },
    {
      heading: 'Handy array and object helpers',
      html: `
        <ul>
          <li><code>arr.at(-1)</code> gets the last item (negative numbers count from the end).</li>
          <li><code>Object.entries(obj)</code> gives <code>[key, value]</code> pairs, and <code>Object.fromEntries(pairs)</code> turns pairs back into an object.</li>
          <li><code>structuredClone(x)</code> makes a real <b>deep copy</b>.</li>
          <li><code>Object.freeze(obj)</code> stops changes (shallowly).</li>
          <li><code>1_000_000</code>: underscores make big numbers easy to read.</li>
        </ul>`,
      examples: [
        {
          code: `const nums = [10, 20, 30];
console.log(nums.at(-1), nums.at(0));       // 30 10

const prices = { apple: 2, pear: 3 };
const doubled = Object.fromEntries(
  Object.entries(prices).map(([item, price]) => [item, price * 2])
);
console.log(doubled);                        // { apple: 4, pear: 6 }

const original = { a: { b: 1 } };
const copy = structuredClone(original);
copy.a.b = 99;
console.log(original.a.b);                   // 1, untouched

console.log(1_000_000 + 1);                  // 1000001`
        }
      ]
    },
    {
      heading: 'More string and array tricks',
      html: `
        <ul>
          <li><code>"abc".padStart(5, "-")</code>, <code>.padEnd()</code>, <code>.replaceAll()</code>, <code>.at()</code> for strings too.</li>
          <li><code>[1, [2, [3]]].flat(Infinity)</code></li>
          <li><code>Array.from({ length: 3 }, (_, i) =&gt; i * 2)</code></li>
          <li><b>Tagged templates</b> and <b>labels</b> exist too, but you will rarely need them.</li>
        </ul>`,
      examples: [
        {
          code: `const range = (n) => Array.from({ length: n }, (_, i) => i);
console.log(range(5));                  // [0, 1, 2, 3, 4]

console.log("7".padStart(3, "0"));      // "007"
console.log("a-b-c".replaceAll("-", "+"));

const { a, ...others } = { a: 1, b: 2, c: 3 };
console.log(a, others);

console.log([..."héllo"].length);       // spread splits text into characters`
        }
      ]
    },
    {
      heading: 'Which features can I use?',
      html: `
        <p>JavaScript is updated every year (names like <b>ES2020</b>, <b>ES2024</b>). All the features in this lesson work in current browsers and Node. If you must support very old browsers, a tool called a <b>transpiler</b> (like Babel) rewrites new syntax into old syntax. To check any feature, search "MDN" plus its name, or look at the <b>caniuse</b> site.</p>`,
      examples: []
    }
  ],
  exercises: [
    {
      id: 'ms-last',
      title: 'Last item',
      instructions: `<p>Finish <code>lastOr(list, fallback)</code>. It returns the <b>last item</b> of the array, or <code>fallback</code> if the array is empty. Use <code>.at(-1)</code> and <code>??</code>. (Careful: a last item of <code>0</code> is a real value.)</p>`,
      starter: `function lastOr(list, fallback) {

}`,
      hint: 'return list.at(-1) ?? fallback;',
      solution: `function lastOr(list, fallback) {
  return list.at(-1) ?? fallback;
}`,
      tests: `
        test('last item', () => assertEqual(lastOr([1, 2, 3], 'none'), 3));
        test('empty list uses the fallback', () => assertEqual(lastOr([], 'none'), 'none'));
        test('0 is kept', () => assertEqual(lastOr([5, 0], 9), 0));
      `
    },
    {
      id: 'ms-safe',
      title: 'Safe street',
      instructions: `<p>Finish <code>streetOf(user)</code>. Return <code>user.address.street</code>, but give <code>"unknown"</code> if the user, the address, or the street is missing. Use <code>?.</code> and <code>??</code>.</p>`,
      starter: `function streetOf(user) {

}`,
      hint: 'return user?.address?.street ?? "unknown";',
      solution: `function streetOf(user) {
  return user?.address?.street ?? "unknown";
}`,
      tests: `
        test('has a street', () => assertEqual(streetOf({ address: { street: 'Main St' } }), 'Main St'));
        test('no street', () => assertEqual(streetOf({ address: {} }), 'unknown'));
        test('no address', () => assertEqual(streetOf({}), 'unknown'));
        test('no user', () => assertEqual(streetOf(undefined), 'unknown'));
        test('uses ?.', () => assert(source.includes('?.'), 'Use optional chaining.'));
      `
    },
    {
      id: 'ms-entries',
      title: 'Transform an object',
      instructions: `<p>Finish <code>mapValues(obj, fn)</code>. Return a <b>new object</b> with the same keys, where each value is replaced by <code>fn(value)</code>. Use <code>Object.entries</code> and <code>Object.fromEntries</code>.</p>`,
      starter: `function mapValues(obj, fn) {

}`,
      hint: 'return Object.fromEntries(Object.entries(obj).map(([key, value]) => [key, fn(value)]));',
      solution: `function mapValues(obj, fn) {
  return Object.fromEntries(
    Object.entries(obj).map(([key, value]) => [key, fn(value)])
  );
}`,
      tests: `
        test('doubles values', () => assertEqual(mapValues({ a: 1, b: 2 }, (n) => n * 2), { a: 2, b: 4 }));
        test('works for text', () => assertEqual(mapValues({ x: 'hi' }, (s) => s.toUpperCase()), { x: 'HI' }));
        test('does not change the original', () => { const o = { a: 1 }; mapValues(o, (n) => n + 1); assertEqual(o, { a: 1 }); });
        test('empty object', () => assertEqual(mapValues({}, (n) => n), {}));
      `
    },
    {
      id: 'ms-defaults',
      title: 'Settings with defaults',
      instructions: `<p>Finish <code>configure(options = {})</code>. Use <b>logical assignment</b> to fill in missing settings on a <b>copy</b> of the options: <code>theme</code> defaults to <code>"light"</code>, <code>retries</code> to <code>3</code>, <code>debug</code> to <code>false</code>. A value that is given (even <code>0</code> or <code>false</code>) must be kept. Return the new object.</p>`,
      starter: `function configure(options = {}) {
  const config = { ...options };

  return config;
}`,
      hint: 'config.theme ??= "light"; config.retries ??= 3; config.debug ??= false;',
      solution: `function configure(options = {}) {
  const config = { ...options };
  config.theme ??= "light";
  config.retries ??= 3;
  config.debug ??= false;
  return config;
}`,
      tests: `
        test('all defaults', () => assertEqual(configure(), { theme: 'light', retries: 3, debug: false }));
        test('keeps given values', () => assertEqual(configure({ theme: 'dark' }), { theme: 'dark', retries: 3, debug: false }));
        test('keeps 0 and false', () => assertEqual(configure({ retries: 0, debug: false }).retries, 0));
        test('does not change the input', () => { const o = {}; configure(o); assertEqual(o, {}); });
        test('uses ??=', () => assert(source.includes('??='), 'Use the ??= operator.'));
      `
    }
  ],
  mistakes: [
    'Using <code>||</code> for defaults when <code>0</code>, <code>""</code> or <code>false</code> are valid. Use <code>??</code>.',
    'Expecting <code>Object.freeze</code> to protect nested objects. It only freezes the top level.',
    'Using <code>JSON.parse(JSON.stringify(x))</code> to copy data with Dates or undefined. Use <code>structuredClone</code>.'
  ],
  recap: [
    'Objects: shorthand <code>{ name }</code>, computed keys <code>{ [k]: v }</code>, <code>Object.entries/fromEntries</code>.',
    'Safety: <code>?.</code>, <code>??</code>, <code>??=</code>, <code>||=</code>, <code>&amp;&amp;=</code> and default parameters.',
    'Helpers: <code>.at(-1)</code>, <code>structuredClone</code>, <code>Array.from</code>, <code>flat</code>, <code>padStart</code>, <code>replaceAll</code>.'
  ],
  quiz: [
    {
      q: 'What does <code>null ?? "x"</code> give?',
      options: ['null', '"x"', 'undefined', 'An error'],
      answer: 1,
      explain: '?? uses the right side when the left side is null or undefined.'
    },
    {
      q: 'What does <code>[1, 2, 3].at(-1)</code> give?',
      options: ['1', '2', '3', 'undefined'],
      answer: 2,
      explain: 'A negative number counts from the end: -1 is the last item.'
    },
    {
      q: 'What does <code>user?.address?.street</code> do when <code>user.address</code> is undefined?',
      options: ['Throws an error', 'Gives undefined', 'Gives null', 'Gives an empty text'],
      answer: 1,
      explain: 'Optional chaining stops at the missing part and returns undefined.'
    },
    {
      q: 'Which makes a real deep copy of an object?',
      options: ['{ ...obj }', 'Object.assign({}, obj)', 'structuredClone(obj)', 'obj.slice()'],
      answer: 2,
      explain: 'Spread and assign copy only the first level. structuredClone copies nested objects too.'
    }
  ],
  project: {
    id: 'modern-syntax-project',
    title: 'Project: Config and data cleaner',
    instructions: `<p>Use the modern toolbox to clean messy data like the apps you will build later.</p>
      <ol>
        <li><code>deepMerge(a, b)</code>: returns a <b>new object</b> merging <code>b</code> into <code>a</code>. Nested plain objects are merged too (not replaced). Arrays and other values from <code>b</code> replace those from <code>a</code>. Do not change the inputs.</li>
        <li><code>pick(obj, keys)</code>: new object with only the listed keys that exist in <code>obj</code>.</li>
        <li><code>omit(obj, keys)</code>: new object without the listed keys.</li>
        <li><code>getPath(obj, "a.b.c", fallback)</code>: safely read a nested value using a text path. Return <code>fallback</code> when any step is missing (a value of <code>0</code> or <code>false</code> must be returned as it is).</li>
      </ol>`,
    starter: `function deepMerge(a, b) {

}

function pick(obj, keys) {

}

function omit(obj, keys) {

}

function getPath(obj, path, fallback) {

}`,
    hint: 'deepMerge: start with const result = { ...a }; loop over Object.entries(b); if both result[key] and value are plain objects (typeof "object", not null, not an array) call deepMerge, else assign. getPath: path.split(".").reduce((value, key) => value?.[key], obj) ?? fallback.',
    solution: `const isPlain = (v) => typeof v === "object" && v !== null && !Array.isArray(v);

function deepMerge(a, b) {
  const result = { ...a };
  for (const [key, value] of Object.entries(b)) {
    if (isPlain(value) && isPlain(result[key])) {
      result[key] = deepMerge(result[key], value);
    } else {
      result[key] = value;
    }
  }
  return result;
}

function pick(obj, keys) {
  return Object.fromEntries(keys.filter((k) => k in obj).map((k) => [k, obj[k]]));
}

function omit(obj, keys) {
  return Object.fromEntries(Object.entries(obj).filter(([k]) => !keys.includes(k)));
}

function getPath(obj, path, fallback) {
  return path.split(".").reduce((value, key) => value?.[key], obj) ?? fallback;
}`,
    tests: `
      test('deepMerge merges nested objects', () => assertEqual(deepMerge({ a: 1, n: { x: 1, y: 2 } }, { b: 2, n: { y: 3, z: 4 } }), { a: 1, b: 2, n: { x: 1, y: 3, z: 4 } }));
      test('deepMerge replaces arrays', () => assertEqual(deepMerge({ list: [1, 2] }, { list: [3] }), { list: [3] }));
      test('deepMerge does not change the inputs', () => { const a = { n: { x: 1 } }; const b = { n: { y: 2 } }; deepMerge(a, b); assertEqual(a, { n: { x: 1 } }); assertEqual(b, { n: { y: 2 } }); });
      test('deepMerge keeps null from b', () => assertEqual(deepMerge({ a: { x: 1 } }, { a: null }), { a: null }));
      test('pick', () => assertEqual(pick({ a: 1, b: 2, c: 3 }, ['a', 'c', 'zzz']), { a: 1, c: 3 }));
      test('omit', () => assertEqual(omit({ a: 1, b: 2, c: 3 }, ['b']), { a: 1, c: 3 }));
      test('omit does not change the original', () => { const o = { a: 1, b: 2 }; omit(o, ['a']); assertEqual(o, { a: 1, b: 2 }); });
      test('getPath finds a value', () => assertEqual(getPath({ a: { b: { c: 7 } } }, 'a.b.c', 'x'), 7));
      test('getPath uses the fallback', () => assertEqual(getPath({ a: {} }, 'a.b.c', 'x'), 'x'));
      test('getPath keeps 0 and false', () => { assertEqual(getPath({ a: { n: 0 } }, 'a.n', 9), 0); assertEqual(getPath({ ok: false }, 'ok', true), false); });
    `,
    stretch: [
      'Make <code>getPath</code> understand array positions such as <code>"users.0.name"</code>.',
      'Write <code>setPath(obj, path, value)</code> that returns a new object with the value set.'
    ]
  }
});
