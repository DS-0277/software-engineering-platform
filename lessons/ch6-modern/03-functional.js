window.LESSONS.push({
  id: 'functional',
  title: 'Functional Programming',
  summary: 'Pure functions, immutability, and building programs from small, predictable pieces.',
  sections: [
    {
      heading: 'Pure functions',
      html: `
        <p>A <b>pure function</b> follows two rules:</p>
        <ol>
          <li><b>Same input, same output.</b> It does not depend on anything hidden (time, random numbers, outside variables).</li>
          <li><b>No side effects.</b> It does not change anything outside itself (variables, the page, a file, the input).</li>
        </ol>
        <p>Pure functions are easy to test, easy to understand, and safe to reuse. Think of a calculator button: press the same keys, get the same answer, nothing else happens.</p>`,
      examples: [
        {
          code: `// impure: depends on and changes the outside
let total = 0;
function addToTotal(n) {
  total += n;
  return total;
}

// pure: only uses its inputs and returns a result
function add(a, b) {
  return a + b;
}

console.log(addToTotal(5), addToTotal(5));   // 5 10  (different answers!)
console.log(add(5, 5), add(5, 5));           // 10 10`
        }
      ]
    },
    {
      heading: 'Immutability: do not change, make a new one',
      html: `
        <p>Instead of changing data in place (<b>mutating</b>), create a <b>new copy</b> with the change. That avoids surprise bugs where some other part of the program was using the old data.</p>
        <ul>
          <li>Arrays: use <code>[...list, item]</code>, <code>filter</code>, <code>map</code>, <code>slice</code>, <code>toSorted</code> instead of <code>push</code>, <code>splice</code>, <code>sort</code>.</li>
          <li>Objects: use <code>{ ...obj, key: value }</code>.</li>
          <li><code>Object.freeze</code> can help catch accidental changes.</li>
        </ul>`,
      examples: [
        {
          code: `const todos = [
  { id: 1, text: "learn", done: false },
  { id: 2, text: "build", done: false }
];

// mutating (avoid)
// todos[0].done = true;

// immutable: a new array with a new object for the changed item
const updated = todos.map((t) => (t.id === 1 ? { ...t, done: true } : t));

console.log(todos[0].done);     // false, the old data is untouched
console.log(updated[0].done);   // true
console.log(todos[1] === updated[1]);   // true (unchanged items are shared)`
        }
      ]
    },
    {
      heading: 'Declarative thinking with map, filter, reduce',
      html: `
        <p>With loops you describe <b>how</b> to do something step by step (<i>imperative</i>). With functions like <code>map</code>, <code>filter</code> and <code>reduce</code> you describe <b>what</b> you want (<i>declarative</i>). The second style is usually shorter and easier to read.</p>`,
      examples: [
        {
          code: `const orders = [
  { item: "pen", price: 2, qty: 10 },
  { item: "book", price: 12, qty: 1 },
  { item: "bag", price: 30, qty: 0 }
];

// imperative
let totalA = 0;
for (const o of orders) {
  if (o.qty > 0) totalA += o.price * o.qty;
}

// declarative
const totalB = orders
  .filter((o) => o.qty > 0)
  .map((o) => o.price * o.qty)
  .reduce((sum, n) => sum + n, 0);

console.log(totalA, totalB);   // 32 32`
        }
      ]
    },
    {
      heading: 'Composition, currying, and reduce as a swiss-army knife',
      html: `
        <p><code>reduce</code> can build objects, group data, count things, or run a whole pipeline of functions. Combined with <code>pipe</code> and curried functions, you can build programs like Lego.</p>`,
      examples: [
        {
          code: `const people = [
  { name: "Ada", team: "red" },
  { name: "Ben", team: "blue" },
  { name: "Cy", team: "red" }
];

// group by team
const byTeam = people.reduce((groups, p) => {
  return { ...groups, [p.team]: [...(groups[p.team] ?? []), p.name] };
}, {});
console.log(byTeam);   // { red: ["Ada", "Cy"], blue: ["Ben"] }

// count letters
const counts = [..."hello"].reduce((c, ch) => ({ ...c, [ch]: (c[ch] ?? 0) + 1 }), {});
console.log(counts);`
        }
      ],
      tip: 'Functional style is a <b>tool</b>, not a religion. Sometimes a simple loop or a small mutation inside a function is clearer. The big win is keeping functions <b>pure at their edges</b>.'
    },
    {
      heading: 'Higher-level ideas you may meet',
      html: `
        <ul>
          <li><b>Recursion:</b> a function that calls itself. Great for trees and nested data.</li>
          <li><b>Memoization:</b> caching the results of pure functions.</li>
          <li><b>Function composition:</b> <code>compose(f, g)(x) = f(g(x))</code>.</li>
          <li><b>Immutable state</b> is the idea behind libraries like Redux.</li>
        </ul>`,
      examples: [
        {
          code: `const sumTo = (n) => (n <= 0 ? 0 : n + sumTo(n - 1));   // recursion
console.log(sumTo(4));   // 10

const flatten = (list) =>
  list.reduce((flat, item) => flat.concat(Array.isArray(item) ? flatten(item) : item), []);
console.log(flatten([1, [2, [3, [4]]]]));   // [1, 2, 3, 4]`
        }
      ]
    }
  ],
  exercises: [
    {
      id: 'fp-pure',
      title: 'Make it pure',
      instructions: `<p>The function <code>addItem</code> below <b>changes</b> the array it receives. Rewrite it so it is pure: return a <b>new array</b> with the item added at the end, and leave the original alone.</p>`,
      starter: `function addItem(list, item) {
  list.push(item);
  return list;
}`,
      hint: 'return [...list, item];',
      solution: `function addItem(list, item) {
  return [...list, item];
}`,
      tests: `
        test('adds the item', () => assertEqual(addItem([1, 2], 3), [1, 2, 3]));
        test('does not change the original', () => { const a = [1]; addItem(a, 2); assertEqual(a, [1]); });
        test('returns a new array', () => { const a = [1]; assert(addItem(a, 2) !== a, 'Return a new array.'); });
      `
    },
    {
      id: 'fp-toggle',
      title: 'Toggle one todo',
      instructions: `<p>Finish <code>toggleTodo(todos, id)</code>. Each todo looks like <code>{ id, text, done }</code>. Return a <b>new array</b> where the todo with that <code>id</code> has <code>done</code> flipped (true to false, false to true). Other todos stay as they are. Do not change the originals.</p>`,
      starter: `function toggleTodo(todos, id) {

}`,
      hint: 'todos.map((t) => (t.id === id ? { ...t, done: !t.done } : t))',
      solution: `function toggleTodo(todos, id) {
  return todos.map((t) => (t.id === id ? { ...t, done: !t.done } : t));
}`,
      tests: `
        const base = [{ id: 1, text: 'a', done: false }, { id: 2, text: 'b', done: true }];
        test('toggles to done', () => assertEqual(toggleTodo(base, 1)[0].done, true));
        test('toggles back', () => assertEqual(toggleTodo(base, 2)[1].done, false));
        test('does not change the original', () => { toggleTodo(base, 1); assertEqual(base[0].done, false); });
        test('other todos are the same objects', () => assertEqual(toggleTodo(base, 1)[1] === base[1], true));
        test('unknown id changes nothing', () => assertEqual(toggleTodo(base, 99), base));
      `
    },
    {
      id: 'fp-groupby',
      title: 'Group by with reduce',
      instructions: `<p>Finish <code>groupBy(list, getKey)</code>. It returns an object where each key is <code>getKey(item)</code>, and the value is an array of the items with that key. Use <code>reduce</code>. Example: <code>groupBy([1, 2, 3, 4], (n) =&gt; n % 2 ? "odd" : "even")</code> gives <code>{ odd: [1, 3], even: [2, 4] }</code>.</p>`,
      starter: `function groupBy(list, getKey) {

}`,
      hint: 'list.reduce((groups, item) => { const key = getKey(item); return { ...groups, [key]: [...(groups[key] ?? []), item] }; }, {})',
      solution: `function groupBy(list, getKey) {
  return list.reduce((groups, item) => {
    const key = getKey(item);
    return { ...groups, [key]: [...(groups[key] ?? []), item] };
  }, {});
}`,
      tests: `
        test('odd and even', () => assertEqual(groupBy([1, 2, 3, 4], (n) => (n % 2 ? 'odd' : 'even')), { odd: [1, 3], even: [2, 4] }));
        test('by first letter', () => assertEqual(groupBy(['apple', 'avocado', 'banana'], (w) => w[0]), { a: ['apple', 'avocado'], b: ['banana'] }));
        test('empty list', () => assertEqual(groupBy([], (x) => x), {}));
        test('uses reduce', () => assert(source.includes('reduce'), 'Use reduce.'));
      `
    },
    {
      id: 'fp-compose',
      title: 'Compose',
      instructions: `<p>Finish <code>compose(...fns)</code>. It works like <code>pipe</code> but <b>right to left</b>: <code>compose(f, g, h)(x)</code> is <code>f(g(h(x)))</code>. Use <code>reduceRight</code>.</p>`,
      starter: `function compose(...fns) {

}`,
      hint: 'return (input) => fns.reduceRight((value, fn) => fn(value), input);',
      solution: `function compose(...fns) {
  return (input) => fns.reduceRight((value, fn) => fn(value), input);
}`,
      tests: `
        test('right to left', () => assertEqual(compose((n) => n + 1, (n) => n * 10)(4), 41));
        test('three functions', () => assertEqual(compose((s) => s + '!', (s) => s.toUpperCase(), (s) => s.trim())('  hi '), 'HI!'));
        test('no functions returns the input', () => assertEqual(compose()(5), 5));
      `
    }
  ],
  mistakes: [
    'Using <code>sort</code>, <code>reverse</code> or <code>splice</code> on shared data. They change the original, so copy first.',
    'Thinking <code>{ ...obj }</code> copies nested objects. It is a shallow copy.',
    'Making everything too clever. If a plain loop is clearer, use the loop.'
  ],
  recap: [
    '<b>Pure functions:</b> same input gives the same output, and they change nothing outside.',
    '<b>Immutability:</b> make new arrays and objects with spread, <code>map</code> and <code>filter</code> instead of mutating.',
    '<b>Declarative style</b> with <code>map</code>/<code>filter</code>/<code>reduce</code>, plus <code>pipe</code>/<code>compose</code> to join small functions.'
  ],
  quiz: [
    {
      q: 'Which function is pure?',
      options: ['<code>(n) =&gt; n * Math.random()</code>', '<code>(a, b) =&gt; a + b</code>', '<code>(x) =&gt; { total += x; }</code>', '<code>() =&gt; Date.now()</code>'],
      answer: 1,
      explain: 'Adding its two inputs depends on nothing else and changes nothing. The others use randomness, outside state, or the clock.'
    },
    {
      q: 'What is a side effect?',
      options: ['A bug', 'Changing something outside the function', 'A fast function', 'An error message'],
      answer: 1,
      explain: 'Changing outside variables, the page, files or the input data are all side effects.'
    },
    {
      q: 'Which keeps the original array untouched?',
      options: ['arr.push(1)', 'arr.sort()', '[...arr, 1]', 'arr.splice(0, 1)'],
      answer: 2,
      explain: 'Spread builds a brand-new array. The others change arr itself.'
    },
    {
      q: 'What does <code>compose(f, g)(x)</code> compute?',
      options: ['g(f(x))', 'f(g(x))', 'f(x) + g(x)', 'f(x, g)'],
      answer: 1,
      explain: 'compose goes right to left: g runs first, then f gets the result.'
    }
  ],
  project: {
    id: 'functional-project',
    title: 'Project: Immutable shopping state',
    instructions: `<p>Write the "brain" of a shopping app the way modern frameworks do: a state object that is <b>never changed</b>, plus pure functions that return a new state.</p>
      <p>The state looks like <code>{ items: [{ id, name, price, qty }], coupon: null }</code>.</p>
      <ol>
        <li><code>addItem(state, item)</code>: if an item with the same <code>id</code> exists, increase its <code>qty</code> by the new item's qty; otherwise add it.</li>
        <li><code>removeItem(state, id)</code>: remove the item.</li>
        <li><code>setQty(state, id, qty)</code>: set the quantity; if <code>qty</code> is 0 or less, remove the item.</li>
        <li><code>applyCoupon(state, percent)</code>: set <code>coupon</code> to the percentage.</li>
        <li><code>total(state)</code>: sum of price times qty, minus the coupon percent if present, rounded to 2 decimals.</li>
        <li><code>reducer(state, action)</code>: a single function that handles actions like <code>{ type: "add", item }</code>, <code>{ type: "remove", id }</code>, <code>{ type: "setQty", id, qty }</code>, <code>{ type: "coupon", percent }</code> by calling the functions above. Unknown actions return the same state.</li>
      </ol>`,
    starter: `function addItem(state, item) {

}

function removeItem(state, id) {

}

function setQty(state, id, qty) {

}

function applyCoupon(state, percent) {

}

function total(state) {

}

function reducer(state, action) {

}`,
    hint: 'addItem: use some() to check whether it exists; map to update, or [...state.items, item]. Always return { ...state, items: ... }. reducer: use a switch on action.type.',
    solution: `function addItem(state, item) {
  const exists = state.items.some((i) => i.id === item.id);
  const items = exists
    ? state.items.map((i) => (i.id === item.id ? { ...i, qty: i.qty + item.qty } : i))
    : [...state.items, item];
  return { ...state, items };
}

function removeItem(state, id) {
  return { ...state, items: state.items.filter((i) => i.id !== id) };
}

function setQty(state, id, qty) {
  if (qty <= 0) return removeItem(state, id);
  return { ...state, items: state.items.map((i) => (i.id === id ? { ...i, qty } : i)) };
}

function applyCoupon(state, percent) {
  return { ...state, coupon: percent };
}

function total(state) {
  const sum = state.items.reduce((s, i) => s + i.price * i.qty, 0);
  const discounted = sum * (1 - (state.coupon ?? 0) / 100);
  return Math.round(discounted * 100) / 100;
}

function reducer(state, action) {
  switch (action.type) {
    case "add":
      return addItem(state, action.item);
    case "remove":
      return removeItem(state, action.id);
    case "setQty":
      return setQty(state, action.id, action.qty);
    case "coupon":
      return applyCoupon(state, action.percent);
    default:
      return state;
  }
}`,
    tests: `
      const empty = { items: [], coupon: null };
      const pen = { id: 1, name: 'Pen', price: 2, qty: 2 };
      const book = { id: 2, name: 'Book', price: 12, qty: 1 };
      test('addItem adds a new item', () => assertEqual(addItem(empty, pen).items, [pen]));
      test('addItem merges quantities', () => assertEqual(addItem(addItem(empty, pen), { ...pen, qty: 3 }).items[0].qty, 5));
      test('addItem does not change the old state', () => { const s = { items: [pen], coupon: null }; addItem(s, book); assertEqual(s.items.length, 1); assertEqual(s.items[0].qty, 2); });
      test('removeItem', () => assertEqual(removeItem({ items: [pen, book], coupon: null }, 1).items, [book]));
      test('setQty changes the quantity', () => assertEqual(setQty({ items: [pen], coupon: null }, 1, 9).items[0].qty, 9));
      test('setQty to 0 removes the item', () => assertEqual(setQty({ items: [pen], coupon: null }, 1, 0).items, []));
      test('setQty does not change the old item', () => { const s = { items: [pen], coupon: null }; setQty(s, 1, 9); assertEqual(s.items[0].qty, 2); });
      test('applyCoupon', () => assertEqual(applyCoupon(empty, 10).coupon, 10));
      test('total without a coupon', () => assertEqual(total({ items: [pen, book], coupon: null }), 16));
      test('total with a coupon', () => assertEqual(total({ items: [pen, book], coupon: 25 }), 12));
      test('total of an empty cart', () => assertEqual(total(empty), 0));
      test('reducer handles actions', () => {
        let s = empty;
        s = reducer(s, { type: 'add', item: pen });
        s = reducer(s, { type: 'add', item: book });
        s = reducer(s, { type: 'setQty', id: 1, qty: 5 });
        s = reducer(s, { type: 'coupon', percent: 50 });
        assertEqual(total(s), 11);
        s = reducer(s, { type: 'remove', id: 2 });
        assertEqual(s.items.length, 1);
      });
      test('reducer ignores unknown actions', () => assertEqual(reducer(empty, { type: 'nope' }) === empty, true));
    `,
    stretch: [
      'Write <code>history(actions)</code> that returns every state after each action, so you can build an undo button.',
      'Add a <code>clear</code> action that empties the cart.'
    ]
  }
});
