window.LESSONS.push({
  id: 'higher-order',
  title: 'Higher-Order Functions',
  summary: 'Functions that take or return other functions: callbacks, compose, currying.',
  sections: [
    {
      heading: 'Functions are values',
      html: `
        <p>In JavaScript a function is a <b>value</b>, just like a number or a string. You can store it in a variable, put it in an array, pass it to another function, or return it from one.</p>
        <p>A function that <b>takes</b> a function or <b>returns</b> a function is called a <b>higher-order function</b>. The function you pass in is often called a <b>callback</b>. You have already used these: <code>map</code>, <code>filter</code> and <code>forEach</code>.</p>`,
      examples: [
        {
          code: `function sayHi() { return "hi"; }

const alias = sayHi;          // no brackets: just a second name
console.log(alias());         // "hi"

const tools = [Math.sqrt, Math.abs, Math.round];
console.log(tools.map((tool) => tool(-4.4)));
// [NaN, 4.4, -4]`
        }
      ]
    },
    {
      heading: 'Writing functions that take callbacks',
      html: `
        <p>Passing a function lets the <b>caller decide what to do</b>, while your function decides <b>when and how often</b>. Here is how <code>forEach</code> works inside:</p>`,
      examples: [
        {
          code: `function repeat(times, action) {
  for (let i = 0; i < times; i++) {
    action(i);          // call the function we were given
  }
}

repeat(3, (i) => console.log("Round " + i));

function applyTwice(fn, value) {
  return fn(fn(value));
}
console.log(applyTwice((n) => n * 3, 2));   // 18`
        }
      ]
    },
    {
      heading: 'Functions that return functions',
      html: `
        <p>A function can build and return a new function. Thanks to closures, the new function remembers the settings you gave. This lets you create <b>customized helpers</b> from one general recipe.</p>`,
      examples: [
        {
          code: `function greaterThan(limit) {
  return (n) => n > limit;
}

const isAdult = greaterThan(17);
console.log(isAdult(20));   // true
console.log([5, 18, 30].filter(greaterThan(10)));  // [18, 30]`
        }
      ]
    },
    {
      heading: 'Compose and pipe',
      html: `
        <p><b>Composing</b> means joining small functions into a bigger one, where the output of one feeds the next. A <code>pipe</code> function does this left to right. Small functions are easy to test, and pipelines read like a recipe.</p>`,
      examples: [
        {
          code: `const pipe = (...fns) => (input) => fns.reduce((value, fn) => fn(value), input);

const cleanName = pipe(
  (s) => s.trim(),
  (s) => s.toLowerCase(),
  (s) => s[0].toUpperCase() + s.slice(1)
);

console.log(cleanName("   aDA  "));   // "Ada"`
        }
      ]
    },
    {
      heading: 'Currying and partial application',
      html: `
        <p><b>Currying</b> turns a function of many arguments into a chain of functions that each take <b>one</b>: <code>add(1, 2)</code> becomes <code>add(1)(2)</code>. <b>Partial application</b> fixes some arguments up front, which <code>bind</code> can also do.</p>`,
      examples: [
        {
          code: `const add = (a) => (b) => a + b;
console.log(add(1)(2));        // 3

const addTen = add(10);
console.log([1, 2, 3].map(addTen));   // [11, 12, 13]

function power(base, exponent) { return base ** exponent; }
// bind fixes the first argument ahead of time (null is for "this", ignore it)
const twoToThe = power.bind(null, 2);
console.log(twoToThe(8));      // 256`
        }
      ],
      tip: 'Do not worry about memorizing the names. The idea that matters: <b>functions are values you can pass around and build</b>.'
    }
  ],
  exercises: [
    {
      id: 'ho-times',
      title: 'Do it N times',
      instructions: `<p>Finish <code>times(n, fn)</code>. It calls <code>fn</code> <code>n</code> times, passing the round number (0, 1, 2...) each time. It also <b>returns an array</b> of all the results.</p>`,
      starter: `function times(n, fn) {

}`,
      hint: 'Make const results = []; loop i from 0 to n - 1, push fn(i), then return results.',
      solution: `function times(n, fn) {
  const results = [];
  for (let i = 0; i < n; i++) {
    results.push(fn(i));
  }
  return results;
}`,
      tests: `
        test('returns the results', () => assertEqual(times(4, (i) => i * 2), [0, 2, 4, 6]));
        test('passes the round number', () => { const seen = []; times(3, (i) => seen.push(i)); assertEqual(seen, [0, 1, 2]); });
        test('zero times', () => assertEqual(times(0, () => 1), []));
      `
    },
    {
      id: 'ho-compose',
      title: 'Pipe functions',
      instructions: `<p>Finish <code>pipe(...fns)</code>. It returns a function. When called with a value, it passes the value through each function in order (left to right), where each result feeds the next function, and returns the final result.</p>`,
      starter: `function pipe(...fns) {

}`,
      hint: 'return (input) => fns.reduce((value, fn) => fn(value), input);',
      solution: `function pipe(...fns) {
  return (input) => fns.reduce((value, fn) => fn(value), input);
}`,
      tests: `
        test('runs functions in order', () => assertEqual(pipe((n) => n + 1, (n) => n * 10)(4), 50));
        test('order matters', () => assertEqual(pipe((n) => n * 10, (n) => n + 1)(4), 41));
        test('text pipeline', () => assertEqual(pipe((s) => s.trim(), (s) => s.toUpperCase())('  hi '), 'HI'));
        test('no functions returns the input', () => assertEqual(pipe()(7), 7));
      `
    },
    {
      id: 'ho-by',
      title: 'Compare by a property',
      instructions: `<p>Finish <code>by(key)</code>. It returns a <b>compare function</b> for <code>sort</code> that orders objects by that property, from small to big. So <code>people.sort(by("age"))</code> sorts by age. It should work for numbers and for text.</p>`,
      starter: `function by(key) {

}`,
      hint: 'Return (a, b) => { if (a[key] < b[key]) return -1; if (a[key] > b[key]) return 1; return 0; }',
      solution: `function by(key) {
  return (a, b) => {
    if (a[key] < b[key]) return -1;
    if (a[key] > b[key]) return 1;
    return 0;
  };
}`,
      tests: `
        const people = [{ name: 'Cy', age: 30 }, { name: 'Al', age: 25 }, { name: 'Bo', age: 28 }];
        test('sorts by a number', () => assertEqual(people.slice().sort(by('age')).map((p) => p.name), ['Al', 'Bo', 'Cy']));
        test('sorts by text', () => assertEqual(people.slice().sort(by('name')).map((p) => p.name), ['Al', 'Bo', 'Cy']));
        test('returns a function', () => assertEqual(typeof by('age'), 'function'));
      `
    },
    {
      id: 'ho-curry',
      title: 'Curry it',
      instructions: `<p>Finish <code>curry2(fn)</code>. It takes a function that needs <b>two</b> arguments and returns a curried version: <code>curry2(add)(1)(2)</code> is the same as <code>add(1, 2)</code>.</p>`,
      starter: `function curry2(fn) {

}`,
      hint: 'return (a) => (b) => fn(a, b);',
      solution: `function curry2(fn) {
  return (a) => (b) => fn(a, b);
}`,
      tests: `
        test('curried add', () => assertEqual(curry2((a, b) => a + b)(1)(2), 3));
        test('curried text join', () => assertEqual(curry2((a, b) => a + '-' + b)('x')('y'), 'x-y'));
        test('can be reused', () => { const mult = curry2((a, b) => a * b); const triple = mult(3); assertEqual([triple(2), triple(5)], [6, 15]); });
      `
    }
  ],
  mistakes: [
    'Calling the function when you meant to pass it: <code>[1, 2].map(double())</code> runs <code>double</code> right away. Pass <code>double</code> without brackets.',
    'Forgetting <code>return</code> in the inner function when you return a function.',
    'Over-nesting callbacks. If your code drifts to the right, split it into small named functions.'
  ],
  recap: [
    'Functions are values. You can store them, pass them in, and return them.',
    'A <b>higher-order function</b> takes or returns a function. The function passed in is a <b>callback</b>.',
    'Closures let returned functions remember their settings. <code>pipe</code> chains small functions, and currying turns <code>f(a, b)</code> into <code>f(a)(b)</code>.'
  ],
  quiz: [
    {
      q: 'Which of these is a higher-order function?',
      options: ['<code>(a, b) =&gt; a + b</code>', 'The array method <code>map</code>', '<code>Math.PI</code>', '<code>"hi".length</code>'],
      answer: 1,
      explain: 'map takes a function as its argument, so it is a higher-order function.'
    },
    {
      q: 'What is wrong with <code>[1, 2, 3].map(double())</code>?',
      options: ['Nothing', 'double() runs immediately instead of being passed', 'map needs two arguments', 'double must be an arrow function'],
      answer: 1,
      explain: 'With brackets, double is called right away and its result is passed. Write map(double) to pass the function itself.'
    },
    {
      q: 'What does <code>const add = (a) =&gt; (b) =&gt; a + b; add(2)(3)</code> give?',
      options: ['5', '23', 'A function', 'NaN'],
      answer: 0,
      explain: 'add(2) returns a function that remembers a = 2, and calling it with 3 gives 2 + 3 = 5.'
    },
    {
      q: 'A function passed into another function to be called later is called…',
      options: ['A callback', 'A constructor', 'A closure only', 'A module'],
      answer: 0,
      explain: 'That is a callback: "call this back when you are ready".'
    }
  ],
  project: {
    id: 'higher-order-project',
    title: 'Project: Mini data pipeline',
    instructions: `<p>Build a little toolkit for processing lists, using only functions that take or return functions.</p>
      <ol>
        <li><code>myMap(list, fn)</code> and <code>myFilter(list, fn)</code>: write your <b>own</b> versions of map and filter using a plain <code>for</code> loop (do not use the built-in <code>.map</code> or <code>.filter</code>). The callback receives <code>(item, index)</code>.</li>
        <li><code>pluck(key)</code>: returns a function that takes an object and returns <code>object[key]</code>.</li>
        <li><code>not(fn)</code>: returns a function that gives the <b>opposite</b> of what <code>fn</code> gives.</li>
        <li><code>process(list, ...steps)</code>: each step is a function that takes a whole array and returns a new array. Run the steps one after another on the list and return the final array.</li>
      </ol>`,
    starter: `function myMap(list, fn) {

}

function myFilter(list, fn) {

}

function pluck(key) {

}

function not(fn) {

}

function process(list, ...steps) {

}`,
    hint: 'myMap: make an empty results array, loop with an index, and push fn(list[i], i). process: steps.reduce((current, step) => step(current), list).',
    solution: `function myMap(list, fn) {
  const results = [];
  for (let i = 0; i < list.length; i++) {
    results.push(fn(list[i], i));
  }
  return results;
}

function myFilter(list, fn) {
  const results = [];
  for (let i = 0; i < list.length; i++) {
    if (fn(list[i], i)) {
      results.push(list[i]);
    }
  }
  return results;
}

function pluck(key) {
  return (obj) => obj[key];
}

function not(fn) {
  return (...args) => !fn(...args);
}

function process(list, ...steps) {
  return steps.reduce((current, step) => step(current), list);
}`,
    tests: `
      test('myMap maps', () => assertEqual(myMap([1, 2, 3], (n) => n * 2), [2, 4, 6]));
      test('myMap passes the index', () => assertEqual(myMap(['a', 'b'], (x, i) => x + i), ['a0', 'b1']));
      test('myFilter filters', () => assertEqual(myFilter([1, 2, 3, 4], (n) => n % 2 === 0), [2, 4]));
      test('myFilter passes the index', () => assertEqual(myFilter(['a', 'b', 'c'], (x, i) => i !== 1), ['a', 'c']));
      test('built-in map and filter are not used', () => assert(!/\\.(map|filter)\\(/.test(source.split('function pluck')[0]), 'Write myMap and myFilter with a for loop.'));
      test('pluck', () => assertEqual([{ n: 1 }, { n: 2 }].map(pluck('n')), [1, 2]));
      test('not flips the answer', () => { const isEven = (n) => n % 2 === 0; assertEqual([1, 2, 3, 4].filter(not(isEven)), [1, 3]); });
      test('process runs the steps in order', () => {
        const result = process([1, 2, 3, 4, 5, 6], (l) => myFilter(l, (n) => n % 2 === 0), (l) => myMap(l, (n) => n * 10));
        assertEqual(result, [20, 40, 60]);
      });
      test('process with no steps returns the list', () => assertEqual(process([1, 2]), [1, 2]));
    `,
    stretch: [
      'Add <code>myReduce(list, fn, start)</code>.',
      'Rewrite <code>process</code> using your own <code>pipe</code> function from the exercises.'
    ]
  }
});
