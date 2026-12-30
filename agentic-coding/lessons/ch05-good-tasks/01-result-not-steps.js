window.LESSONS.push({
  id: 'result-not-steps',
  title: 'Say the result, not the steps',
  summary: 'Four things that a brief needs: goal, place, limits, proof.',
  sections: [
    {
      heading: 'Two ways to order a table',
      html: `
<p>At a joiner's you can say: "Take the oak, saw four legs, plane them, then drill ..." Or you can say: "A table for six, for this niche, one metre eighty at most, and my mother has to be able to lift it."</p>
<p>The first way gets you exactly what you said, including your mistakes. The second gets you what you need, because the joiner knows more about wood than you do. Agents are the same: they know hundreds of ways. What they don't know is <b>what you need it for</b>.</p>
`
    },
    {
      heading: 'The four parts of a brief',
      html: `
<div class="tbl"><table><tr><th>Part</th><th>Question</th><th>Example</th></tr><tr><td>Goal</td><td>What should be different afterwards, and for whom?</td><td>Tomas sells by weight. Customers should be able to order 350 g</td></tr><tr><td>Place</td><td>Where does it belong, where not?</td><td><code>src/price.js</code>. The page stays as it is</td></tr><tr><td>Limits</td><td>What mustn't happen?</td><td>Whole cents only. No new package</td></tr><tr><td>Proof</td><td>How will we both know that it's right?</td><td>350 g at $24.00 a kilo makes 840 cents. <code>npm test</code> green</td></tr></table></div>
<p>Not every brief needs all four. For a typing error, the place is enough. But if something goes wrong, one of the four was almost always missing.</p>
`
    },
    {
      heading: 'What you may leave out',
      html: `
<p>Politeness doesn't hurt, but "You are a world-class engineer" doesn't help either. Nor does "think hard" or "make no mistakes" (Lesson 26.5). Say what is special about your case. Everything that's true for every project can stay out.</p>
`
    }
  ],
  exercises: [
    {
      id: 'result-not-steps-1',
      title: 'Cheese by weight',
      instructions: `<p>Write a brief so that the agent builds the right thing at the first attempt. It'll do exactly what you say, and guess the rest.</p>`,
      kind: 'agent',
      task: '<p>Tomas sells cheese by weight. A kilo costs $24.00. Customers want to order any weight in grams.</p><ul><li>Prices are always whole cents</li><li>The least you can order is 100 g</li><li>350 g cost $8.40</li></ul>',
files: { 'src/price.js': '// all prices in whole cents\nexport function lineTotal(cents, qty) {\n  return cents * qty;\n}', 'test/price.test.js': 'test(\'three jars\', () => {\n  expect(lineTotal(650, 3)).toBe(1950);\n});' },
facts: [{ id: 'goal', t: 'Goal: price for any weight', say: 'Customers should be able to order cheese by weight. Write weightPrice(centsPerKilo, grams).', need: [['weight', 'gram', 'weightprice']] }, { id: 'place', t: 'Place', say: 'It belongs in src/price.js, nowhere else.', need: [['price.js']] }, { id: 'cents', t: 'Limit: whole cents', say: 'The result must be whole cents, rounded.', need: [['whole cent', 'round', 'integer', 'no fraction']] }, { id: 'min', t: 'Limit: at least 100 g', say: 'Less than 100 g must be refused with an error.', need: [['100']] }, { id: 'proof', t: 'Proof', say: 'Proof: 350 g at 2400 cents make 840 cents. Add that as a test, npm test must be green.', need: [['840', '8.40', 'test', 'proof']] }],
extra: ['You are a world-class engineer.', 'Make no mistakes.', 'Use a for loop.'],
hidden: 'test(\'350 g cost 840 cents\', () => { expect(weightPrice(2400, 350)).toBe(840); });\ntest(\'whole cents for 333 g\', () => { expect(weightPrice(2400, 333)).toBe(799); });\ntest(\'50 g are refused\', () => { expect(() => weightPrice(2400, 50)).toThrow(); });',
hiddenName: 'What Tomas will try on Saturday',
run: function (b) {
  if (!b.has('goal')) return [['read', 'src/price.js'], ['say', 'I see a price function. What should customers be able to do afterwards?']];
  var f = 'export function weightPrice(centsPerKilo, grams) {\n' + (b.has('min') ? '  if (grams < 100) throw new Error(\'At least 100 g\');\n' : '') + (b.has('cents') ? '  return Math.round((centsPerKilo * grams) / 1000);\n' : '  return (centsPerKilo / 1000) * grams;\n') + '}\n', L = [['read', 'src/price.js']];
  if (b.has('place')) L.push(['edit', 'src/price.js', '// all prices in whole cents\nexport function lineTotal(cents, qty) {\n  return cents * qty;\n}\n\n' + f]);
  else L.push(['edit', 'src/weight.js', f, 'a new file, because no place was named']);
  if (b.has('proof')) L.push(['edit', 'test/price.test.js', 'test(\'three jars\', () => {\n  expect(lineTotal(650, 3)).toBe(1950);\n});\n\ntest(\'350 g of cheese\', () => {\n  expect(weightPrice(2400, 350)).toBe(840);\n});']);
  L.push(['test'], ['say', '<code>weightPrice</code> is there.' + (b.has('proof') ? ' Your example is now a test, and it\'s green.' : ' I haven\'t written a test, since you didn\'t name an example.') + (b.has('cents') ? '' : ' For odd weights, the result has decimal places.')]);
  return L;
},
      goals: [
      { t: 'The three trials on Saturday are green', f: function (s, h) { return (h.hid); } },
      { t: 'It\'s in the right file, and there\'s a test with your example', f: function (s, h) { return (/weightPrice/.test(h.file('src/price.js')) && /840/.test(h.file('test/price.test.js'))); } },
      { t: 'It worked with a single brief', f: function (s, h) { return (h.hid && h.n === 1); } }
    ],
      done: 'One brief, five sentences. None of them says how to calculate.',
      hint: 'Goal, place, limits, proof. Go through the task and take something from each line. "Start afresh" lets you try with one brief.',
      solution: `> Customers should be able to order cheese by weight. Write weightPrice(centsPerKilo, grams) in src/price.js, nowhere else. The result must be whole cents, rounded. Less than 100 g must be refused with an error. Proof: 350 g at 2400 cents make 840 cents. Add that as a test, npm test must be green.`
    }
  ],
  quiz: [
    { q: 'Which of these is a proof?', options: ['"It should work well"', '"350 g at 2400 cents a kilo make 840 cents"', '"Please check carefully"'], answer: 1, explain: 'You can compare it, and so can the agent.' },
    { q: 'Why say the result and not the steps?', options: ['The agent often knows a better way, and your steps can contain mistakes', 'Because steps cost more tokens', 'Agents don\'t understand steps. They only ever read the first and the last sentence of a brief'], answer: 0, explain: 'If there\'s a reason for a certain way, then say it, as a limit.' },
    { q: 'The agent put the function into a new file. Which part was missing?', options: ['The goal', 'The proof', 'The place'], answer: 2, explain: 'What you don\'t say gets guessed.' }
  ],
  project:
  {
    id: 'result-not-steps-p',
    title: 'A brief of your own',
    instructions: `<p>Take something that you really want to have built, and write the brief.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Goal: what will be different, and for whom?', placeholder: '...', rows: 4 }, { label: '2. Place: where does it belong, where not?', placeholder: '...', rows: 4 }, { label: '3. Limits: at least two', placeholder: '...', rows: 4 }, { label: '4. Proof: an example with numbers or a command', placeholder: '...', rows: 4 }, { label: '5. Which sentence only says HOW? Does it have to be there?', placeholder: '...', rows: 4 }],
    checklist: ['Somebody who doesn\'t know my project would build the same thing from it', 'There\'s an example with real values'],
    model: `<p><b>Goal:</b> Karl should be able to see at a glance which birds he hasn't seen yet this year.</p>
<p><b>Place:</b> list.html and list.js. The entry form stays.</p>
<p><b>Limits:</b> no login. Works without internet. The order stays alphabetical.</p>
<p><b>Proof:</b> with the three birds from test-data.json, the list shows "2 of 3 seen" and the kingfisher on top in grey.</p>
<p><b>How:</b> I'd written "with a table". I've crossed that out.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
