window.LESSONS.push({
  id: 'tests-before-changes',
  title: 'Tests before changes',
  summary: 'Pinning down today\'s behaviour, even if it\'s odd.',
  sections: [
    {
      heading: 'A photo before the renovation',
      html: `
<p>Old code without tests. You're to change something in it. How do you notice whether you've broken something else? <b>Take a photo first</b>: tests that write down what the code does <b>today</b>. Not what it should do. What it does.</p>
<p>They're called <i>characterisation tests</i>. An agent is excellent at them: hard-working, never bored, and it finds edges that nobody thinks of.</p>
<p>> Write tests that pin down the present behaviour of <code>shipping.js</code>, including the odd cases. Don't change anything in the code. If something looks like a bug, pin it down nonetheless, and make a list of it.</p>
`
    },
    {
      heading: 'Odd isn\'t wrong',
      html: `
<p>You'll find odd things. "With 0 pieces, it costs $3." A bug? Perhaps. Perhaps there's an invoice program somewhere that relies on it. So: <b>pin it down, ask, and only then change it</b>, in a change of its own.</p>
`
    }
  ],
  exercises: [
    {
      id: 'tests-before-changes-1',
      title: 'Pin down the old fee',
      instructions: `<p><code>fee()</code> is from 2019, nobody knows all the rules any more. Tomorrow, it's to be rewritten. Write the tests that pin down today's behaviour. <b>Don't change <code>fee.js</code>.</b> The bench then builds four broken versions, and your tests have to catch them all.</p>`,
      kind: 'code',
      files: {
      'fee.js': `// fee for a stall, in cents
function fee(meters, regular, day) {
  let f = 500 + meters * 200;
  if (meters > 6) f = f - 100;
  if (regular) f = Math.floor(f * 0.9);
  if (day === 'wed') f = f / 2;
  if (f < 800) f = 800;
  return f;
}`,
      'fee.test.js': `test('three metres on Saturday', () => {
  expect(fee(3, false, 'sat')).toBe(1100);
});`
    },
      goals: [
      { t: 'All your tests are green with today\'s code, and <code>fee.js</code> is unchanged', js: `return T.length > 1 && T.every(t => t.ok) && src('fee.js').includes('meters > 6') && src('fee.js').includes('f < 800');` },
      { t: 'Caught: the discount for large stalls begins at the wrong length', js: `return T.every(t => t.ok) && swap('fee.js', 'meters > 6', 'meters >= 6').some(t => !t.ok);` },
      { t: 'Caught: regular stalls get rounded differently', js: `return T.every(t => t.ok) && swap('fee.js', 'Math.floor(f * 0.9)', 'Math.ceil(f * 0.9)').some(t => !t.ok);` },
      { t: 'Caught: Wednesday no longer costs half', js: `return T.every(t => t.ok) && swap('fee.js', "day === 'wed'", 'false').some(t => !t.ok);` },
      { t: 'Caught: the minimum fee is missing', js: `return T.every(t => t.ok) && swap('fee.js', 'f < 800', 'false').some(t => !t.ok);` }
    ],
      done: 'Now anybody can rewrite it, even an agent. If a rule gets lost, a test calls out.',
      hint: 'For the edge: exactly 6 metres. For the rounding, you need an odd number, for example 3.33 metres: 500 + 666 = 1166, times 0.9 is 1049.4. For the minimum: 1 metre.',
      solution: `=== fee.test.js
test('three metres on Saturday', () => {
  expect(fee(3, false, 'sat')).toBe(1100);
});

test('exactly six metres: no discount yet', () => {
  expect(fee(6, false, 'sat')).toBe(1700);
});

test('seven metres: one dollar less', () => {
  expect(fee(7, false, 'sat')).toBe(1800);
});

test('regular stalls: ten percent less, rounded down', () => {
  expect(fee(3.33, true, 'sat')).toBe(1049);
});

test('Wednesday costs half', () => {
  expect(fee(8, false, 'wed')).toBe(1000);
});

test('at least eight dollars', () => {
  expect(fee(1, false, 'sat')).toBe(800);
});`
    }
  ],
  quiz: [
    { q: 'What does a characterisation test pin down?', options: ['What the code should do, according to the documentation', 'What the code does today, including what\'s odd', 'How fast the code is'], answer: 1, explain: 'A photo before the renovation.' },
    { q: 'The agent finds a bug while writing these tests. What should it do?', options: ['Pin it down, and put it on a list', 'Repair it at once', 'Keep quiet about it'], answer: 0, explain: 'Perhaps somebody relies on it. First ask.' },
    { q: 'How do you know whether the photo is sharp enough?', options: ['By the number of tests: at least one for every function', 'By the colour green', 'Break the code on purpose: a test has to turn red'], answer: 2, explain: 'Lesson 9.2, only with old code.' }
  ],
  project:
  {
    id: 'tests-before-changes-p',
    title: 'Your photo',
    instructions: `<p>Choose a function that you don't trust, and have it pinned down.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Which function, and why?', placeholder: '...', rows: 4 }, { label: '2. Your brief to the agent', placeholder: '...', rows: 4 }, { label: '3. Which odd things turned up?', placeholder: '...', rows: 4 }, { label: '4. Who can say whether they\'re intended?', placeholder: '...', rows: 4 }, { label: '5. Break the function on purpose. Did a test turn red?', placeholder: '...', rows: 4 }],
    checklist: ['The code wasn\'t changed while the photo was being taken', 'Odd things are on a list, not repaired on the side'],
    model: `<p><b>Function:</b> the one that sorts concerts. Nobody touches it.</p>
<p><b>Brief:</b> "Pin down what it does today, including concerts without a time. Don't change anything."</p>
<p><b>Odd:</b> concerts without a time come after all the others of that day. And concerts from 1999 come first.</p>
<p><b>Who:</b> Anna. (Without a time last: intended. 1999: an error.)</p>
<p><b>Broken:</b> yes, two tests red.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
