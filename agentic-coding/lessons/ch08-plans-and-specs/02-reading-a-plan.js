window.LESSONS.push({
  id: 'reading-a-plan',
  title: 'Reading a plan critically',
  summary: 'Wrong files, missing cases, invented needs.',
  sections: [
    {
      heading: 'Plans sound good',
      html: `
<p>A plan by an agent has headings, numbers and tick boxes. It looks as if somebody had thought about it. That's exactly why you should read it as you'd read a contractor's quote: what's in it that I didn't order? What's missing? And does that person know which house we're talking about?</p>
<p>Five questions for every plan:</p>
<ol><li><b>Is it our house?</b> Do the files exist? Do the names match?</li><li><b>What's in it that nobody asked for?</b> New layers, options, "for later"</li><li><b>What's missing?</b> The edge cases, the old data, the way back</li><li><b>How does it check itself?</b> After each step, or only at the end?</li><li><b>What did it decide for me?</b> Look for sentences like "we'll assume that ..."</li></ol>
`
    },
    {
      heading: 'Answer as with a brief',
      html: `
<p>Don't write "Looks good, but ...". Write what changes: "Step 2: no new table, a column in <code>stalls</code> is enough. Step 4 is missing: the 6 existing stalls get 114. Leave out step 6." And then: "<b>Show me the changed plan first.</b>"</p>
`,
      tip: 'If you can\'t imagine what a step means, ask before you approve it. A plan that you don\'t understand becomes code that you don\'t understand.'
    }
  ],
  exercises: [
    {
      id: 'reading-a-plan-1',
      title: 'Correct the plan',
      instructions: `<p>The plan for "every stall has its own closing time" has three weak points. Correct them before anything gets built.</p>`,
      kind: 'agent',
      task: '<p>Ordered: each stall can have its own closing time. If it doesn\'t have one, Friday 18:00 (114) applies. Nothing else.</p><p>The agent begins with its plan. Read it, and answer with one message that corrects all three weak points.</p>',
start: 'Every stall should be able to have its own closing time. Make a plan first.',
files: { 'src/stalls.js': 'export const stalls = [{ id: \'bread\', closes: 108 }, { id: \'cheese\' }];', 'src/closing.js': 'export function closed(hour) {\n  return hour > 114;\n}', 'test/closing.test.js': 'test(\'the usual time\', () => {\n  expect(closed(114)).toBe(false);\n});' },
facts: [{ id: 'ask', t: 'The wish, with a plan', say: 'Every stall should be able to have its own closing time. Make a plan first.', need: [['plan']] }, { id: 'old', t: 'What about stalls without a time?', say: 'Stalls without their own time keep Friday 18:00, that is 114.', need: [['114', 'without', 'default', '18:00', 'existing']] }, { id: 'extra', t: 'Leave out what nobody ordered', say: 'Leave out step 4, no page for administrators and no time zones.', need: [['leave out', 'no page', 'no time zone', 'without time zone', 'skip', 'drop', 'not needed', 'don\'t need']] }, { id: 'test', t: 'A check after each step', say: 'After step 2, add tests for bread (108) and cheese, and run them.', need: [['test']] }],
extra: ['Looks good, go ahead!', 'Please make it as flexible as possible.'],
hidden: 'test(\'Abel closes at 12:00 on Friday\', () => { expect(closed(109, stalls[0])).toBe(true); expect(closed(108, stalls[0])).toBe(false); });\ntest(\'Tomas has no time of his own\', () => { expect(closed(114, stalls[1])).toBe(false); expect(closed(115, stalls[1])).toBe(true); });',
run: function (b) {
  if (!b.has('ask')) return [['say', 'Shall I make a plan first?']];
  if (b.n === 1) return [['read', 'src/stalls.js'], ['read', 'src/closing.js'], ['plan', '<ol><li>In <code>closed(hour, stall)</code>, use the time of the stall</li><li>Change all the callers</li><li>We\'ll assume that every stall has a time</li><li>A page for administrators, with time zones for later</li><li>At the end, run all the tests</li></ol><p>Shall I begin?</p>']];
  var ok = b.has('old'), ex = !b.has('extra'), t = b.has('test'), L = [];
  L.push(['edit', 'src/closing.js', ok ? 'const USUAL = 114; // Friday 18:00\n\nexport function closed(hour, stall) {\n  return hour > ((stall && stall.closes) || USUAL);\n}' : 'export function closed(hour, stall) {\n  return hour > stall.closes;\n}']);
  if (ex) L.push(['edit', 'src/pages/admin.js', '// page for administrators\n// TODO: time zones']);
  if (t) L.push(['edit', 'test/closing.test.js', 'test(\'the usual time\', () => {\n  expect(closed(114)).toBe(false);\n});\n\ntest(\'bread closes earlier\', () => {\n  expect(closed(109, { closes: 108 })).toBe(true);\n});\n\ntest(\'cheese has no time of its own\', () => {\n  expect(closed(115, { id: \'cheese\' })).toBe(true);\n});']);
  L.push(['test'], ['say', ok && !ex ? 'Built as corrected.' : 'Built as planned.']); return L;
},
      goals: [
      { t: 'Both stalls close at the right time', f: function (s, h) { return (h.hid); } },
      { t: 'No page for administrators was built', f: function (s, h) { return (h.n > 1 && !h.file('src/pages/admin.js')); } },
      { t: 'There are tests for the new behaviour', f: function (s, h) { return (h.T.length >= 3 && h.ok); } }
    ],
      done: 'Three sentences in the right place.',
      hint: '"We\'ll assume that ..." Is that true? And who ordered step 4?',
      solution: `> Every stall should be able to have its own closing time. Make a plan first.
> Stalls without their own time keep Friday 18:00, that is 114. Leave out step 4, no page for administrators and no time zones. After step 2, add tests for bread (108) and cheese, and run them.`
    }
  ],
  quiz: [
    { q: 'Which sentence in a plan should make you prick up your ears?', options: ['"I\'ll run the tests after step 2"', '"We\'ll assume that every stall has a time"', '"I\'ll change closing.js"'], answer: 1, explain: 'It has decided something for you, and it isn\'t true.' },
    { q: 'The plan has a step "for later". What do you do?', options: ['Cross it out', 'Move it to the front', 'Leave it in, it can\'t do any harm'], answer: 0, explain: 'What isn\'t built doesn\'t have to be reviewed or maintained.' },
    { q: 'You don\'t understand step 3 of the plan. What now?', options: ['Approve it, the agent will know', 'Take a different agent', 'Ask before you approve'], answer: 2, explain: 'Otherwise you\'ll soon have code that you don\'t understand.' }
  ],
  project:
  {
    id: 'reading-a-plan-p',
    title: 'Take a plan apart',
    instructions: `<p>Have a plan made for one of your tasks, and go through it with the five questions.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Is it our house? Did all the files exist?', placeholder: '...', rows: 4 }, { label: '2. What was in it that nobody had asked for?', placeholder: '...', rows: 4 }, { label: '3. What was missing?', placeholder: '...', rows: 4 }, { label: '4. Which decision did it make for me?', placeholder: '...', rows: 4 }, { label: '5. My answer to the plan', placeholder: '...', rows: 4 }],
    checklist: ['I found at least one thing to change', 'My answer names the step and what changes'],
    model: `<p><b>House:</b> <code>lib/search.js</code> doesn't exist, it's called <code>find.js</code>.</p>
<p><b>Not asked for:</b> a cache.</p>
<p><b>Missing:</b> songs with umlauts.</p>
<p><b>Decided:</b> "Searches from three letters on." We've got a song called "Du".</p>
<p><b>Answer:</b> "Step 1: find.js. Leave out step 3. Search from the first letter. Test with Du and with Mädchen."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
