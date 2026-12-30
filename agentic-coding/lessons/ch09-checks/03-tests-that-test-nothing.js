window.LESSONS.push({
  id: 'tests-that-test-nothing',
  title: 'Tests that test nothing',
  summary: 'Weak, copied and flattering tests.',
  sections: [
    {
      heading: 'Green isn\'t the same as good',
      html: `
<p>Agents write tests quickly and in large numbers. 40 new tests, all green! Look inside: some of them would be green even if the function returned nonsense. The four usual kinds:</p>
<div class="tbl"><table><tr><th>Kind</th><th>Example</th><th>Trouble</th></tr><tr><td>Weak</td><td><code>expect(total).toBeDefined()</code></td><td>0 is also defined, and so is -5</td></tr><tr><td>Copied</td><td><code>expect(price(3)).toBe(3 * 650 * 0.9)</code></td><td>the same formula with the same mistake</td></tr><tr><td>Flattering</td><td>the expected value was taken from the output</td><td>it records the mistake</td></tr><tr><td>Fake</td><td>everything's replaced, including what's to be tested</td><td>it tests the replacement</td></tr></table></div>
`
    },
    {
      heading: 'The best test of a test',
      html: `
<p><b>Break the code on purpose.</b> Turn <code>&gt;=</code> into <code>&gt;</code>, change a number, delete a line. Is a test turning red? If not, nobody is guarding this place. This is called <b>mutation testing</b>, and there are tools that do it automatically. By hand, a few minutes are enough for the important rules.</p>
`,
      tip: 'A good job for an agent: "Break three places in <code>closing.js</code>, one after the other, and tell me each time which test notices. Then put it back." It\'s a check for the checks, in two minutes.'
    }
  ],
  exercises: [
    {
      id: 'tests-that-test-nothing-1',
      title: 'Break the code',
      instructions: `<p>These two tests are green. But they'd also be green if the discount were completely wrong. Write better ones. The page will break your function in three ways, and your tests have to notice each time.</p>`,
      kind: 'code',
      files: {
      'src/total.js': `// 3 or more jars: 10% off. In whole cents.
function jarTotal(cents, jars) {
  if (jars < 0) throw new Error('Fewer than none');
  const full = cents * jars;
  return jars >= 3 ? Math.round(full * 0.9) : full;
}`,
      'test/total.test.js': `test('returns a total', () => {
  expect(jarTotal(650, 3)).toBeGreaterThan(0);
});

test('works for one jar', () => {
  expect(jarTotal(650, 1)).toBeTruthy();
});`
    },
      goals: [
      { t: 'They\'re all green, and notice when the discount begins only at 4 jars', js: `return T.length > 0 && T.every(t => t.ok) && swap('src/total.js', 'jars >= 3', 'jars > 3').some(t => !t.ok);` },
      { t: 'They notice when the discount applies to everybody', js: `return swap('src/total.js', 'jars >= 3 ?', 'true ?').some(t => !t.ok);` },
      { t: 'They notice when fewer than none is allowed', js: `return swap('src/total.js', 'if (jars < 0)', 'if (false)').some(t => !t.ok);` }
    ],
      done: 'Three tests, three places guarded.',
      hint: 'Three jars at 650 make 1755. Two make 1300. And <code>expect(() =&gt; jarTotal(650, -1)).toThrow();</code>',
      solution: `=== src/total.js
// 3 or more jars: 10% off. In whole cents.
function jarTotal(cents, jars) {
  if (jars < 0) throw new Error('Fewer than none');
  const full = cents * jars;
  return jars >= 3 ? Math.round(full * 0.9) : full;
}
=== test/total.test.js
test('3 jars: 10% off', () => {
  expect(jarTotal(650, 3)).toBe(1755);
});

test('2 jars: full price', () => {
  expect(jarTotal(650, 2)).toBe(1300);
});

test('fewer than none is refused', () => {
  expect(() => jarTotal(650, -1)).toThrow('Fewer');
});`
    }
  ],
  quiz: [
    { q: '40 new tests, all green. What do you know?', options: ['The code is right, because 40 tests can\'t all be wrong at the same time', 'Only that they\'re green. You have to look at what they compare', 'That there are too many'], answer: 1, explain: '<code>toBeDefined()</code> is always green.' },
    { q: 'How do you find out whether a test is any use?', options: ['Count its lines', 'Run it twice, and see whether the same thing comes out both times', 'Break the code on purpose, and see whether it turns red'], answer: 2, explain: 'A smoke detector gets tested with smoke.' },
    { q: 'Why is <code>expect(price(3)).toBe(3 * 650 * 0.9)</code> weak?', options: ['It contains the same formula, and with it the same mistake', 'It\'s too short', 'There\'s a number in it, and numbers don\'t belong in a test at all'], answer: 0, explain: 'Better: a result that you\'ve worked out by hand.' }
  ],
  project:
  {
    id: 'tests-that-test-nothing-p',
    title: 'Test your tests',
    instructions: `<p>Break your own code in three places, and see who notices.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Place 1: what did I change? Which test noticed?', placeholder: '...', rows: 4 }, { label: '2. Place 2', placeholder: '...', rows: 4 }, { label: '3. Place 3', placeholder: '...', rows: 4 }, { label: '4. A test that never notices anything. What will become of it?', placeholder: '...', rows: 4 }],
    checklist: ['Everything is back as it was (git status is clean)', 'For each hole there\'s now a test, or a reason why not'],
    model: `<p><b>1:</b> <code>&lt;</code> turned into <code>&lt;=</code> at 16:00. Nobody noticed! New test for 16:00 sharp.</p>
<p><b>2:</b> deleted the sorting. Test "alphabetical" red.</p>
<p><b>3:</b> left out the check for an empty name. Nobody. New test.</p>
<p><b>Never:</b> "page renders". It only checks that there is a page. Deleted.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
