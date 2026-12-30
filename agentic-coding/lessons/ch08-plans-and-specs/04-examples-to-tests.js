window.LESSONS.push({
  id: 'examples-to-tests',
  title: 'Examples that become tests',
  summary: 'From "Friday 18:00" to a check.',
  sections: [
    {
      heading: 'Two birds with one stone',
      html: `
<p>An example in a spec is already half a test:</p>
<div class="tbl"><table><tr><th>In the spec</th><th>As a test</th></tr><tr><td>An order at exactly 18:00 still counts</td><td><code>expect(closed(114)).toBe(false)</code></td></tr><tr><td>One hour later, it doesn't</td><td><code>expect(closed(115)).toBe(true)</code></td></tr><tr><td>2 left, 3 wanted: refused</td><td><code>expect(() =&gt; order(3)).toThrow('2 left')</code></td></tr></table></div>
<p>If you have the examples written as tests <b>first</b>, the agent has a target that it can measure for itself. And you only have to read three short lines instead of the whole code, to see whether it has understood you.</p>
`
    },
    {
      heading: 'Good examples sit at the edge',
      html: `
<p>Nobody gets "Wednesday, noon" wrong. Mistakes sit where one becomes the other: 18:00 and 18:01. 40 loaves and the 41st. Zero. Twice. An empty name. For each rule, take <b>one example on each side of the limit</b>.</p>
`
    }
  ],
  exercises: [
    {
      id: 'examples-to-tests-1',
      title: 'Examples first',
      instructions: `<p>Here's the finished function, and it has a fault. Write tests from the spec, so that the fault comes to light. Then repair the function.</p>`,
      kind: 'code',
      files: {
      'src/order.js': `// 40 loaves are baked. Whoever orders too many is told how many are left.
let left = 2;

function order(qty) {
  if (qty >= left) throw new Error(left + ' left');
  left = left - qty;
  return left;
}

function setLeft(n) { left = n; }`,
      'test/order.test.js': `test('3 wanted, 2 left: refused', () => {
  setLeft(2);
  expect(() => order(3)).toThrow('2 left');
});

// The spec also says: whoever orders exactly what is left gets it.
// And: an order for 0 or fewer is refused.`
    },
      goals: [
      { t: 'There\'s a test for "exactly what is left", and it would have caught the fault', js: `return swap('src/order.js', 'qty > left', 'qty >= left').some(t => !t.ok);` },
      { t: 'An order for 0 is refused, and there\'s a test for it', js: `return throws(() => { setLeft(5); order(0); }) && T.length >= 3;` },
      { t: 'All tests are green, and the last two loaves can be sold', js: `if (!T.length || !T.every(t => t.ok)) return false; setLeft(2); return order(2) === 0;` }
    ],
      done: 'Two tests at the edge, one character changed.',
      hint: '<code>setLeft(2); expect(order(2)).toBe(0);</code> is the test at the limit.',
      solution: `=== src/order.js
// 40 loaves are baked. Whoever orders too many is told how many are left.
let left = 2;

function order(qty) {
  if (qty < 1) throw new Error('At least 1');
  if (qty > left) throw new Error(left + ' left');
  left = left - qty;
  return left;
}

function setLeft(n) { left = n; }
=== test/order.test.js
test('3 wanted, 2 left: refused', () => {
  setLeft(2);
  expect(() => order(3)).toThrow('2 left');
});

test('2 wanted, 2 left: sold out afterwards', () => {
  setLeft(2);
  expect(order(2)).toBe(0);
});

test('0 is refused', () => {
  setLeft(2);
  expect(() => order(0)).toThrow('At least 1');
});`
    }
  ],
  quiz: [
    { q: 'Which example finds the most mistakes?', options: ['An order on Wednesday at noon', 'An order at exactly 18:00 and one a minute later', 'An order for one loaf'], answer: 1, explain: 'Mistakes sit at the limit.' },
    { q: 'Why have the tests written before the code?', options: ['The agent then has a target that it can check itself against', 'Tests are easier to write as long as you don\'t know the code yet', 'Because the tests are faster'], answer: 0, explain: 'And you can tell from three lines whether it has understood you.' },
    { q: '"It should load quickly." What do you do with that?', options: ['Test it as it stands', 'Cross it out, because a wish like that can\'t be tested by anybody', 'Turn it into a number: "under one second with 200 orders"'], answer: 2, explain: 'Without a number, there\'s nothing to compare.' }
  ],
  project:
  {
    id: 'examples-to-tests-p',
    title: 'Examples from your spec',
    instructions: `<p>Take your spec from the last lesson, and make it testable.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Rule 1: example just on this side, example just on the other', placeholder: '...', rows: 4 }, { label: '2. Rule 2: the same', placeholder: '...', rows: 4 }, { label: '3. An example with nothing (empty, zero)', placeholder: '...', rows: 4 }, { label: '4. An example with twice', placeholder: '...', rows: 4 }, { label: '5. Which sentence couldn\'t be turned into an example? What\'s missing?', placeholder: '...', rows: 4 }],
    checklist: ['Each example has an input and an expected result', 'At least two are exactly at a limit'],
    model: `<p><b>Rule 1:</b> 15:59 "yes" counts. 16:00 counts as well. 16:01: refused.</p>
<p><b>Rule 2:</b> first yes, then no: 0 coming.</p>
<p><b>Nothing:</b> nobody has answered: "0 coming, 22 open".</p>
<p><b>Twice:</b> two times yes: 1 coming.</p>
<p><b>Not possible:</b> "It should be clear at a glance." Now: "The number is the largest thing on the page."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
