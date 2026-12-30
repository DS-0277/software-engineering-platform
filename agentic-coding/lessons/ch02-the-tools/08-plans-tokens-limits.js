window.LESSONS.push({
  id: 'plans-tokens-limits',
  title: 'Plans, tokens and limits',
  summary: 'What uses up a plan, and why the long session is the expensive one.',
  sections: [
    {
      heading: 'What\'s being counted',
      html: `
<p>Models count in <b>tokens</b>: pieces of words. A thousand tokens are about 750 English words, and code needs rather more. What's counted is what goes <b>in</b> and what comes <b>out</b>.</p>
<p>And here's the part that surprises most people. The model forgets everything between two steps. So the harness sends <b>the whole conversation again, at every step</b>: your rules, all the files read so far, all the output of the tests. A long session is like a taxi in which the meter runs faster the farther you've gone.</p>
`
    },
    {
      heading: 'Plan or pay as you go',
      html: `
<p>Two ways to pay, in December 2026:</p>
<ul><li><b>A plan:</b> a fixed price per month, with limits per few hours and per week. Around $20 for getting started (Claude Pro, ChatGPT Plus), $8 to $30 at Grok Build, $10 for Copilot Pro, and $100 to $200 for people who work with it all day</li><li><b>By use:</b> so much per million tokens, through an API key. Good for scripts and pipelines. Set a limit <b>before</b> the first run</li></ul>
<p>Anthropic says about its own business customers: on average around <b>$13 per developer and working day</b>, and under $30 for nine out of ten.</p>
<p>Much of what is sent again can come from a <b>cache</b>, and then costs only a small part of the normal price. That's one more reason to work on one thing at a time: the start of the conversation stays the same, and the cache holds.</p>
`
    },
    {
      heading: 'What helps right away',
      html: `
<ul><li>A new task gets a new session: <code>/clear</code> in Claude Code</li><li>Look before you are surprised: <code>/usage</code> shows the plan, <code>/context</code> shows what fills the conversation</li><li>Give small jobs to a smaller model</li><li>Let commands print little: "only the failed tests"</li></ul>
<p>Chapter 25 does the sums properly.</p>
`,
      tip: 'A limit is not only annoying. When you\'ve used up a week\'s plan by Tuesday, one task has usually gone in circles for hours. Find that one before you buy a bigger plan.'
    }
  ],
  exercises: [
    {
      id: 'plans-tokens-limits-1',
      title: 'The meter in the taxi',
      instructions: `<p>In every step, the whole conversation so far is sent again. Write the function that counts this. <code>start</code> is what's there at the beginning, <code>perStep</code> is what each step adds (both in tokens).</p>`,
      kind: 'code',
      files: {
      'meter.js': `// tokens that are sent in all steps together
function sent(start, perStep, steps) {
  return start + perStep * steps;
}`,
      'meter.test.js': `test('one step sends the start', () => {
  expect(sent(1000, 500, 1)).toBe(1000);
});

test('the second step sends the start again, and what the first one added', () => {
  expect(sent(1000, 500, 2)).toBe(1000 + 1500);
});

test('forty steps', () => {
  expect(sent(20000, 3000, 40)).toBe(3140000);
});`
    },
      goals: [
      { t: 'All tests are green', js: `return T.length >= 3 && T.every(t => t.ok);` },
      { t: 'Two sessions of 20 steps send less than one of 40', js: `return 2 * sent(20000, 3000, 20) < sent(20000, 3000, 40) && sent(20000, 3000, 20) === 970000;` }
    ],
      done: '3.14 million tokens in one long session, 1.94 million in two halves of the same work. And that\'s before anything got confused.',
      hint: 'Add up in a loop: in step 0, <code>start</code> is sent, in step 1 <code>start + perStep</code>, in step 2 <code>start + 2 * perStep</code>.',
      solution: `=== meter.js
// tokens that are sent in all steps together
function sent(start, perStep, steps) {
  let sum = 0;
  for (let i = 0; i < steps; i++) sum += start + perStep * i;
  return sum;
}`
    }
  ],
  quiz: [
    { q: 'Why does a long session use so many tokens?', options: ['The whole conversation so far is sent again at every step', 'The model gets tired', 'Long sessions contain long words, and those are split into more tokens'], answer: 0, explain: 'That\'s why it grows faster than you\'d think.' },
    { q: 'When is paying by use a good fit?', options: ['For your first evening, without a limit', 'For scripts and pipelines, with a limit set beforehand', 'Never'], answer: 1, explain: 'Without a limit, a loop can cost you a night.' },
    { q: 'The week\'s plan is used up by Tuesday. What do you check first?', options: ['Whether there\'s a bigger plan', 'Whether the keyboard is broken', 'Whether one task went in circles for hours'], answer: 2, explain: 'A bigger plan pays for more circles.' }
  ],
  project:
  {
    id: 'plans-tokens-limits-p',
    title: 'A budget for a month',
    instructions: `<p>Plan what agents may cost you in the first month, and how you'll notice when it's too much.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What do I want to do with it, and on how many days?', placeholder: '...', rows: 4 }, { label: '2. A plan or by use? Why?', placeholder: '...', rows: 4 }, { label: '3. The most I\'ll spend, and the place where I set this limit', placeholder: '...', rows: 4 }, { label: '4. The day in the week on which I look at the usage', placeholder: '...', rows: 4 }, { label: '5. If the limit is reached by Tuesday: what do I look at first?', placeholder: '...', rows: 4 }],
    checklist: ['The limit is set in the tool, not only in my head', 'I looked up the price today and noted the date'],
    model: `<p><b>What for:</b> Market Day, three evenings a week.</p>
<p><b>How:</b> a plan for $20. I don't want to think about each question.</p>
<p><b>At most:</b> $20. Extra use is switched off in the settings.</p>
<p><b>Look:</b> Sunday evening.</p>
<p><b>Too early:</b> the longest session. I bet it was one bug and forty tries.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
