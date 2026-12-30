window.LESSONS.push({
  id: 'live-coding',
  title: 'Live coding with an agent',
  summary: 'What interviewers watch for.',
  sections: [
    {
      heading: 'With or without?',
      html: `
<p>Some companies forbid agents in the interview, some allow them, and some <b>expect</b> them. If nobody says anything: <b>ask.</b> "May I work with an agent, the way I would on a normal day?" Using one secretly is the one mistake that you can't make up for.</p>
<p>And practise both. The half hour a week without an agent (Lesson 26.1) pays off here at the latest.</p>
`
    },
    {
      heading: 'What people look at',
      html: `
<p>Hardly anybody's interested in whether everything gets finished. They look at <b>how you think:</b></p>
<ul><li>Do you <b>ask</b> before you build?</li><li>Do you say <b>aloud</b> what you're planning, and why?</li><li>Is your <b>brief</b> clear? They can read it, after all</li><li>Do you <b>read</b> what comes back? Really? This is where most people fail: they scroll</li><li>Do you <b>notice</b> the mistake? There often is one, sometimes on purpose</li><li>Can you <b>explain</b> any line they point to?</li></ul>
`
    },
    {
      heading: 'A plan for 45 minutes',
      html: `
<div class="tbl"><table><tr><th>Minute</th><th>What</th></tr><tr><td>0 to 7</td><td>Ask questions, two or three examples, agree on what's not included</td></tr><tr><td>7 to 12</td><td>Say the plan aloud. The thinnest slice first</td></tr><tr><td>12 to 30</td><td>Brief, read, test. In small steps</td></tr><tr><td>30 to 38</td><td>Edges: empty, twice, too many, not allowed</td></tr><tr><td>38 to 45</td><td>What you'd do next, and what you're unsure of</td></tr></table></div>
<p>If it gets stuck: say so, and what you suspect. "I'm looking at this the wrong way, I'm going back to the last green state." That's a <b>strong</b> moment, not a weak one.</p>
`
    }
  ],
  exercises: [
    {
      id: 'live-coding-1',
      title: 'Interview, 20 minutes',
      instructions: `<p>The task: "Customers get 10% off from five pieces on." The interviewer's sitting next to you. One question is open on purpose, and the agent makes one mistake. Get through it as you'd do it live.</p>`,
      kind: 'agent',
      task: '<p>Your brief should contain <b>the rule with its edge</b>, <b>rounding</b> (whole cents), and <b>an example as a test</b>. The interviewer answers questions: "From five on means that five count too. And round in the customer\'s favour, please."</p>',
start: 'Add a discount.',
files: { 'src/discount.js': '// total for a row, in cents\nfunction rowTotal(cents, qty) {\n  return cents * qty;\n}' },
facts: [{ id: 'rule', t: 'The rule with its edge', say: '10 percent off from 5 pieces on, 5 included.', need: [['10'], ['5', 'five'], ['includ', 'five count', 'from 5', 'from five', '5 or more', 'at least 5', 'at least five']] }, { id: 'round', t: 'Rounding', say: 'Round down to whole cents, in the customer\'s favour.', need: [['round', 'whole cent'], ['down', 'favour', 'customer']] }, { id: 'ex', t: 'An example as a test', say: 'Test: 5 times 499 cents is 2245.', need: [['test', 'example'], ['2245', '2,245', '1890', '1,890']] }],
hidden: 'test(\'five count\', () => { expect(rowTotal(420, 5)).toBe(1890); expect(rowTotal(420, 4)).toBe(1680); });\ntest(\'rounded for the customer\', () => { expect(rowTotal(499, 5)).toBe(2245); expect(Number.isInteger(rowTotal(333, 7))).toBe(true); });',
hiddenName: 'five count',
run: function (b) {
  var cmp = b.has('rule') ? '>=' : '>', r = b.has('round') ? 'Math.floor(full * 9 / 10)' : 'full * 0.9';
  return [['edit', 'src/discount.js', '// total for a row, in cents\nfunction rowTotal(cents, qty) {\n  const full = cents * qty;\n  return qty ' + cmp + ' 5 ? ' + r + ' : full;\n}']].concat(b.has('ex') ? [['edit', 'test/discount.test.js', 'test(\'5 times 499 cents\', () => {\n  expect(rowTotal(499, 5)).toBe(2245);\n});']] : [], [['test'], ['mark', 'built'], ['say', b.has('rule') && b.has('round') ? 'The discount is in, 5 count too, rounded down.' : 'The discount is in!<p><i>The interviewer looks at the screen and says nothing. Which line would you read out now?</i></p>']]);
},
      goals: [
      { t: 'The rule is right at the edge, and in whole cents', f: function (s, h) { return (h.hid); } },
      { t: 'There\'s an example as a test', f: function (s, h) { return (h.file('test/discount.test.js') !== ''); } }
    ],
      done: '"How do you know that it\'s right?" "Because of this example, which you confirmed at the beginning." That\'s the sentence they\'ve been waiting for.',
      hint: 'Read the comparison: <code>&gt;</code> or <code>&gt;=</code>? And what\'s 90% of 2,495 cents?',
      solution: `> 10 percent off from 5 pieces on, 5 included. Round down to whole cents, in the customer's favour. Test: 5 times 499 cents is 2245.`
    }
  ],
  quiz: [
    { q: 'Nobody\'s mentioned whether agents are allowed. What do you do?', options: ['Use one secretly', 'Ask whether you may work the way you do on a normal day', 'Assume that it\'s forbidden and say nothing'], answer: 1, explain: 'Asking costs ten seconds.' },
    { q: 'Where do most people fail in live exercises with an agent?', options: ['They scroll over the result instead of reading it', 'They type too slowly', 'They have the wrong tool, or one that\'s a version too old'], answer: 0, explain: 'And that\'s exactly where the mistake is.' },
    { q: 'It gets stuck in minute 20. What\'s the strongest move?', options: ['Go on quietly and hope that nobody notices, since silence looks more confident', 'Blame the agent', 'Say what\'s going on, go back to the last green state, take a smaller step'], answer: 2, explain: 'Showing how you get out of it is worth more than never getting stuck.' }
  ],
  project:
  {
    id: 'live-coding-p',
    title: 'A trial run',
    instructions: `<p>Do it for real: 45 minutes, your tool, somebody beside you (or a recording).</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The task from the clock', placeholder: '...', rows: 4 }, { label: '2. Which questions did you ask at the beginning?', placeholder: '...', rows: 4 }, { label: '3. Where did you scroll instead of reading?', placeholder: '...', rows: 4 }, { label: '4. What did your listener not understand?', placeholder: '...', rows: 4 }, { label: '5. What will you do differently the second time?', placeholder: '...', rows: 4 }],
    checklist: ['I spoke aloud the whole time', 'Somebody pointed at a line and I explained it'],
    model: `<p><b>Task:</b> find the hour with the most orders.</p>
<p><b>Questions:</b> what about a tie? Without any orders? Which time zone?</p>
<p><b>Scrolled:</b> over the second file. Exactly where the mistake was.</p>
<p><b>Not understood:</b> why I threw it all away in minute 20. I hadn't said anything.</p>
<p><b>Second time:</b> say it before I do it.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
