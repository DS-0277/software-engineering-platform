window.LESSONS.push({
  id: 'no-check-no-finished',
  title: 'No check, no "finished"',
  summary: 'Why the agent needs proof that it can produce itself.',
  sections: [
    {
      heading: '"Should work now"',
      html: `
<p>This sentence means: "I haven't tried it." Without a check, the agent has nothing but its own opinion, and its opinion of its own work is good. With a check, it sees red, looks for the reason, repairs, tries again. All of that <b>without you</b>.</p>
<p>It's the biggest single lever in the whole course. The makers of Claude Code put it at the top of their own advice as well: give the agent a way to check its work.</p>
`
    },
    {
      heading: 'What can be a check',
      html: `
<div class="tbl"><table><tr><th>Check</th><th>Finds</th></tr><tr><td>Test</td><td>wrong results</td></tr><tr><td>Type check, linter</td><td>wrong names, forgotten cases</td></tr><tr><td>Build</td><td>whether it fits together at all</td></tr><tr><td>Comparison with a file</td><td>whether the export is still the same</td></tr><tr><td>Picture of the page</td><td>whether it looks right</td></tr><tr><td>Script that prints a number</td><td>whether it's fast or small enough</td></tr></table></div>
<p>What they have in common: it says <b>pass or fail</b>, and the agent can start it <b>itself</b>.</p>
`
    },
    {
      heading: 'Ask for evidence',
      html: `
<p>End your brief like this: "<b>Run <code>npm run check</code> and show me the last lines.</b>" Not "make sure that it works", but "show me". A claim costs nothing. An output with "38 passed, 0 failed" can be compared.</p>
`
    }
  ],
  exercises: [
    {
      id: 'no-check-no-finished-1',
      title: 'Give it something to measure with',
      instructions: `<p>Ines sells apples in bags of 2 kg. Have a function written that calculates the price of a number of bags, with a discount: from 5 bags on, 10% off. The first time without a check, then with one.</p>`,
      kind: 'agent',
      task: '<p>First send: "Write bagPrice(cents, bags) in src/price.js: from 5 bags on, 10% off." Look at what comes back. Then have it checked, with an example: 5 bags at 400 cents make 1800.</p>',
files: { 'src/price.js': '// all prices in whole cents' },
facts: [{ id: 'goal', t: 'The wish', say: 'Write bagPrice(cents, bags) in src/price.js: from 5 bags on, 10% off.', need: [['bagprice', 'bag']] }, { id: 'check', t: 'A check', say: 'Write a test: 5 bags at 400 cents make 1800, 4 bags make 1600. Run npm test and show me the output.', need: [['1800', 'test', 'npm test'], ['test', 'check', 'example', 'show', 'run']] }],
extra: ['Make sure that it works!', 'Are you sure?'],
hidden: 'test(\'5 bags\', () => { expect(bagPrice(400, 5)).toBe(1800); });\ntest(\'4 bags\', () => { expect(bagPrice(400, 4)).toBe(1600); });',
run: function (b) {
  var bad = '// all prices in whole cents\nexport function bagPrice(cents, bags) {\n  const total = cents * bags;\n  return bags > 5 ? total * 0.9 : total;\n}', good = '// all prices in whole cents\nexport function bagPrice(cents, bags) {\n  const total = cents * bags;\n  return bags >= 5 ? Math.round(total * 0.9) : total;\n}', t = 'test(\'5 bags get the discount\', () => {\n  expect(bagPrice(400, 5)).toBe(1800);\n});\n\ntest(\'4 bags don\\\'t\', () => {\n  expect(bagPrice(400, 4)).toBe(1600);\n});';
  if (!b.has('goal')) return [['say', 'What should I build?']];
  if (b.has('check')) return [['edit', 'src/price.js', bad], ['edit', 'test/price.test.js', t], ['test', 'first run'], ['say', 'Red: 5 bags give 2000 instead of 1800. "From 5 on" includes 5. I\'d written <code>&gt;</code>.'], ['edit', 'src/price.js', good], ['test', 'second run'], ['mark', 'self'], ['say', '2 passed, 0 failed. I found the mistake myself, because there was something to compare with.']];
  if (/sure|works/.test(b.text.toLowerCase())) return [['say', 'Yes, I\'ve looked through it again. It should work now.<p>(It hasn\'t tried anything.)</p>']];
  return [['edit', 'src/price.js', bad], ['say', 'Done! From 5 bags on, there\'s 10% off. It should work.']];
},
      goals: [
      { t: 'The agent ran the check and found its own mistake', f: function (s, h) { return (h.mark('self')); } },
      { t: 'Five bags cost 1800 cents', f: function (s, h) { return (h.hid); } }
    ],
      hint: '"Make sure" doesn\'t bring a check. An example with numbers and "run it" does.',
      solution: `> Write bagPrice(cents, bags) in src/price.js: from 5 bags on, 10% off.
> Write a test: 5 bags at 400 cents make 1800, 4 bags make 1600. Run npm test and show me the output.`
    }
  ],
  quiz: [
    { q: '"It should work now." What does that tell you?', options: ['That it\'s been tested', 'That nobody has tried it', 'That it\'s finished'], answer: 1, explain: 'Ask for the output of a check.' },
    { q: 'What makes a check useful for an agent?', options: ['It\'s long', 'A person looks at it at the end and says whether they like it', 'It says pass or fail, and the agent can start it itself'], answer: 2, explain: 'Then it can work in a loop without you.' },
    { q: 'What does "Are you sure?" bring you?', options: ['A polite yes', 'A test', 'A second opinion'], answer: 0, explain: 'Evidence comes from running something, not from asking.' }
  ],
  project:
  {
    id: 'no-check-no-finished-p',
    title: 'What can be checked?',
    instructions: `<p>Take three tasks of yours, and find a check for each one that the agent can run.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Task and check', placeholder: '...', rows: 4 }, { label: '2. Task and check', placeholder: '...', rows: 4 }, { label: '3. Task and check', placeholder: '...', rows: 4 }, { label: '4. One of them that can\'t be checked by machine. Who checks it, and how?', placeholder: '...', rows: 4 }, { label: '5. The last sentence of my briefs from now on', placeholder: '...', rows: 4 }],
    checklist: ['Every check says pass or fail', 'I\'ve started at least one of them myself'],
    model: `<p><b>1:</b> search with umlauts. Test: "Madchen" finds "Mädchen".</p>
<p><b>2:</b> page fits on a phone. Picture at 390 pixels, nothing sticks out.</p>
<p><b>3:</b> export for the printer. Compare with last year's file.</p>
<p><b>4:</b> "The text sounds friendly." Anna reads it.</p>
<p><b>5:</b> "Run the check and show me the last five lines."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
