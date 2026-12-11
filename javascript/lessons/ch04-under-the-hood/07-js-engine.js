window.LESSONS.push({
  id: 'js-engine',
  title: 'How a JavaScript Engine Works',
  summary: 'Follow your code from text to running machine code: parsing, the abstract syntax tree, bytecode, the JIT compiler, hidden classes, and how to write code engines love.',
  sections: [
    {
      heading: 'From text to running code',
      html: `
        <p>A <b>JavaScript engine</b> is the program that runs your code: <b>V8</b> in Chrome, Edge and Node.js, <b>SpiderMonkey</b> in Firefox, <b>JavaScriptCore</b> in Safari. They all follow roughly the same pipeline:</p>
        <ol>
          <li><b>Parse</b>: read the text and check the grammar (this is where SyntaxErrors come from).</li>
          <li>Build an <b>AST</b> (abstract syntax tree): a tree that describes the structure of the code.</li>
          <li><b>Interpret</b>: turn the AST into compact <b>bytecode</b> and start running it right away.</li>
          <li><b>Optimize</b>: watch which functions run often ("hot" code), and compile those to fast <b>machine code</b> with a <b>JIT</b> (just-in-time) compiler.</li>
          <li><b>Deoptimize</b> if an assumption breaks, and fall back to bytecode.</li>
        </ol>`
    },
    {
      heading: 'Parsing and the AST',
      html: `
        <p>The parser first splits text into <b>tokens</b> (names, numbers, operators, punctuation), then arranges them into a tree that follows the rules of the language. For <code>total = price * 2 + tax</code>, multiplication binds tighter than addition, so <code>price * 2</code> becomes a branch under <code>+</code>.</p>
        <p>Tools you use every day work on the AST too: Prettier formats it, ESLint inspects it, Babel and TypeScript transform it, bundlers walk it to find imports.</p>`,
      examples: [
        {
          caption: 'A tiny tokenizer: the very first step of any parser.',
          code: `function tokenize(src) {
  const tokens = [];
  const re = /\\s*(\\d+\\.?\\d*|[A-Za-z_]\\w*|[-+*\\/()=])/y;
  let m;
  while ((m = re.exec(src)) !== null) tokens.push(m[1]);
  return tokens;
}
console.log(tokenize("total = price * 2 + tax"));`
        }
      ]
    },
    {
      heading: 'Interpreter and JIT compiler',
      html: `
        <p>Interpreting bytecode starts fast but runs slowly. Compiling to machine code runs fast but takes time. Engines get the best of both by <b>starting with the interpreter</b> and <b>compiling only hot functions</b>.</p>
        <p>The optimizing compiler <b>speculates</b>: "this function has always been called with numbers, so I will build a version that only handles numbers." If a string shows up later, the speculation fails and the engine <b>deoptimizes</b>. That is why functions that always get the same kinds of values tend to be fastest.</p>`,
      examples: [
        {
          code: `function add(a, b) { return a + b; }

let t = performance.now();
for (let i = 0; i < 1e6; i++) add(i, 1);                 // always numbers: easy to optimize
console.log("numbers only:", Math.round(performance.now() - t), "ms");

t = performance.now();
for (let i = 0; i < 1e6; i++) add(i % 2 ? i : "x", 1);   // mixed types: harder
console.log("mixed types:", Math.round(performance.now() - t), "ms");`
        }
      ],
      tip: 'Timings in this course\'s sandbox are rough. Real performance work uses the Performance panel in the browser dev tools.'
    },
    {
      heading: 'Hidden classes and inline caches',
      html: `
        <p>Objects in JavaScript can change shape at any time, which would make property lookups slow. Engines speed them up with <b>hidden classes</b> (V8 calls them "maps", other engines "shapes"): objects created with the same properties <b>in the same order</b> share one hidden class that says where each property sits in memory.</p>
        <p>Each place in your code that reads a property keeps an <b>inline cache</b>: "last time, the object had shape X and <code>.x</code> was in slot 0". If the next object has the same shape, the lookup is instant. Code that always sees one shape is <b>monomorphic</b> (fastest); many shapes make it <b>polymorphic</b> or <b>megamorphic</b> (slow).</p>`,
      examples: [
        {
          code: `// Same properties, same order: one shared shape. Good.
function makePoint(x, y) { return { x, y }; }
const p1 = makePoint(1, 2), p2 = makePoint(3, 4);

// Different orders, or properties added later: different shapes.
const q1 = { x: 1, y: 2 };
const q2 = { y: 2, x: 1 };      // another shape
const q3 = { x: 1 };
q3.y = 2;                       // shape changes as y is added
delete q1.x;                    // delete can push the object into slow "dictionary" mode

console.log(Object.keys(p1), Object.keys(q2));`
        }
      ]
    },
    {
      heading: 'Writing engine-friendly code',
      html: `
        <p>You rarely need to think about any of this, and readable code beats clever code. But a few habits help engines for free:</p>
        <ul>
          <li>Create objects with all their properties at once (in the constructor or one literal), in the same order.</li>
          <li>Give a property one type: if <code>age</code> is a number, do not sometimes make it a string.</li>
          <li>Prefer setting a property to <code>undefined</code> over <code>delete</code> in hot code.</li>
          <li>Keep arrays of one kind (all numbers, or all objects of one shape), and avoid holes like <code>arr[1000] = 1</code> on an empty array.</li>
          <li>Measure before optimizing. Guesses about speed are usually wrong.</li>
        </ul>`,
      examples: [
        {
          code: `class Point {
  constructor(x, y) {
    this.x = x;     // every Point gets x then y, in the constructor
    this.y = y;
  }
}
const points = Array.from({ length: 5 }, (_, i) => new Point(i, i * 2));
console.log(points.reduce((sum, p) => sum + p.x + p.y, 0));`
        }
      ]
    }
  ],
  exercises: [
    {
      id: 'eng-tokens',
      title: 'Write a tokenizer',
      instructions: `<p>Write <code>tokenize(src)</code> that splits a math expression into tokens: whole numbers (as <b>numbers</b>), names, and the symbols <code>+ - * / ( )</code>. Spaces are skipped. Example: <code>tokenize("2*(x + 10)")</code> → <code>[2, "*", "(", "x", "+", 10, ")"]</code>.</p>`,
      starter: `function tokenize(src) {

}`,
      hint: 'Loop over characters with an index. If the char is a digit, keep reading digits and push Number(...). If it is a letter, read letters. If it is one of +-*/(), push it. Skip spaces.',
      solution: `function tokenize(src) {
  const tokens = [];
  let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (ch === " ") { i++; continue; }
    if (/[0-9]/.test(ch)) {
      let j = i;
      while (j < src.length && /[0-9]/.test(src[j])) j++;
      tokens.push(Number(src.slice(i, j)));
      i = j;
    } else if (/[A-Za-z]/.test(ch)) {
      let j = i;
      while (j < src.length && /[A-Za-z]/.test(src[j])) j++;
      tokens.push(src.slice(i, j));
      i = j;
    } else if ("+-*/()".includes(ch)) {
      tokens.push(ch);
      i++;
    } else {
      throw new SyntaxError("Unexpected character " + ch);
    }
  }
  return tokens;
}`,
      tests: `
        test('simple', () => assertEqual(tokenize('1+2'), [1, '+', 2]));
        test('names, spaces and brackets', () => assertEqual(tokenize('2*(x + 10)'), [2, '*', '(', 'x', '+', 10, ')']));
        test('multi-digit numbers are numbers', () => assertEqual(tokenize('120 / rate'), [120, '/', 'rate']));
      `
    },
    {
      id: 'eng-shape',
      title: 'Same shape every time',
      instructions: `<p><code>makeUser</code> creates objects whose properties appear in different orders depending on the input, which gives them different hidden classes. Rewrite it so every user always has <code>name</code>, <code>email</code> and <code>admin</code>, in that order (use <code>null</code> for a missing email and <code>false</code> for admin by default).</p>`,
      starter: `function makeUser(name, email, admin) {
  const user = {};
  if (admin) user.admin = true;
  if (email) user.email = email;
  user.name = name;
  return user;
}`,
      hint: 'return { name, email: email ?? null, admin: admin === true };',
      solution: `function makeUser(name, email, admin) {
  return { name, email: email ?? null, admin: admin === true };
}`,
      tests: `
        test('same key order every time', () => {
          assertEqual(Object.keys(makeUser('a')), ['name', 'email', 'admin']);
          assertEqual(Object.keys(makeUser('b', 'b@x.io', true)), ['name', 'email', 'admin']);
        });
        test('defaults', () => assertEqual(makeUser('a'), { name: 'a', email: null, admin: false }));
        test('values', () => assertEqual(makeUser('b', 'b@x.io', true), { name: 'b', email: 'b@x.io', admin: true }));
      `
    }
  ],
  mistakes: [
    'Micro-optimizing before measuring. Most code is fast enough; clarity matters more.',
    'Adding properties to objects at random times in hot code, creating many shapes.',
    'Mixing types in one variable or array in performance-critical loops.',
    'Thinking JavaScript is "only interpreted". Modern engines compile hot code to machine code.'
  ],
  recap: [
    'Engines parse text into an AST, run it as bytecode, and JIT-compile hot functions to machine code.',
    'Optimized code is based on guesses about types; surprises cause deoptimization.',
    'Objects with the same properties in the same order share a hidden class, which makes lookups fast.',
    'Engine-friendly habits: consistent shapes, consistent types, and measure before you optimize.'
  ],
  project: {
    id: 'eng-project',
    title: 'Project: A mini expression evaluator',
    instructions: `<p>Build the first two stages of a real engine for arithmetic. Write <code>evaluate(src, vars = {})</code> that tokenizes the text, parses it with correct precedence (<code>*</code> and <code>/</code> before <code>+</code> and <code>-</code>, brackets first, left to right), and returns the number.</p>
      <p>Suggested structure (a "recursive descent" parser): <code>expr</code> reads terms separated by + or -, <code>term</code> reads factors separated by * or /, <code>factor</code> reads a number, a variable name (look it up in <code>vars</code>), or <code>( expr )</code>.</p>`,
    starter: `function evaluate(src, vars = {}) {

}`,
    hint: 'Tokenize first (reuse your tokenizer). Keep an index pos. factor(): if the token is "(", pos++, value = expr(), pos++ (skip ")"). If it is a number, return it. If it is a name, return vars[name] (throw if missing). term(): let v = factor(); while next is * or /, apply. expr(): same with + and -.',
    solution: `function evaluate(src, vars = {}) {
  const tokens = src.match(/\\d+(\\.\\d+)?|[A-Za-z_]\\w*|[-+*\\/()]/g) || [];
  let pos = 0;
  const peek = () => tokens[pos];
  function factor() {
    const t = tokens[pos++];
    if (t === "(") { const v = expr(); pos++; return v; }
    if (/^\\d/.test(t)) return Number(t);
    if (t in vars) return vars[t];
    throw new Error("Unknown name: " + t);
  }
  function term() {
    let v = factor();
    while (peek() === "*" || peek() === "/") {
      const op = tokens[pos++];
      const r = factor();
      v = op === "*" ? v * r : v / r;
    }
    return v;
  }
  function expr() {
    let v = term();
    while (peek() === "+" || peek() === "-") {
      const op = tokens[pos++];
      const r = term();
      v = op === "+" ? v + r : v - r;
    }
    return v;
  }
  return expr();
}`,
    tests: `
      test('precedence', () => assertEqual(evaluate('2 + 3 * 4'), 14));
      test('brackets', () => assertEqual(evaluate('(2 + 3) * 4'), 20));
      test('left to right', () => assertEqual(evaluate('20 - 5 - 3'), 12));
      test('division', () => assertEqual(evaluate('8 / 4 / 2'), 1));
      test('variables', () => assertEqual(evaluate('price * qty + tax', { price: 2.5, qty: 4, tax: 1 }), 11));
      test('unknown names throw', () => assertThrows(() => evaluate('x + 1'), /Unknown name/));
    `,
    stretch: ['Support unary minus, like <code>-3 + 5</code>.', 'Return the AST instead of the value, then write a separate function that evaluates the AST.']
  },
  quiz: [
    { q: 'Which engine runs JavaScript in Chrome and Node.js?', options: ['SpiderMonkey', 'V8', 'JavaScriptCore', 'Chakra'], answer: 1, explain: 'V8 is Google\'s engine.' },
    { q: 'What is an AST?', options: ['A type of error', 'A tree that describes the structure of the code', 'A machine code format', 'A testing tool'], answer: 1, explain: 'The parser builds it from tokens.' },
    { q: 'What does the JIT compiler do?', options: ['Compiles every function before running', 'Compiles hot functions to machine code while the program runs', 'Checks types', 'Deletes unused code'], answer: 1, explain: 'Just-in-time: only when it pays off.' },
    { q: 'Which pair of objects most likely share a hidden class?', options: ['{x:1, y:2} and {y:2, x:1}', '{x:1, y:2} and {x:5, y:9}', '{x:1} and {y:1}', '{} and []'], answer: 1, explain: 'Same properties in the same order.' }
  ]
});
