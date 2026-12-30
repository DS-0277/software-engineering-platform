window.LESSONS.push({
  id: 'plan-or-do',
  title: 'Plan first, or just do it',
  summary: 'When a plan pays, and when it only costs.',
  sections: [
    {
      heading: 'The one-sentence rule',
      html: `
<p>Can you describe the change in <b>one sentence</b>, and do you know roughly how the result will look? Then just do it. A plan for a typing error is theatre.</p>
<p>A plan pays when:</p>
<ul><li>several files are affected</li><li>you don't know the code</li><li>there's more than one sensible way</li><li>a wrong decision would be expensive to undo, for example in the database</li></ul>
<p>Why? Because correcting a plan costs one sentence. Correcting 600 lines costs an afternoon.</p>
`
    },
    {
      heading: 'Plan modes',
      html: `
<p>All the big tools have a mode in which the agent may <b>read, but not change anything</b>. In Claude Code, it's reached with <code>Shift+Tab</code> or <code>--permission-mode plan</code>; Codex has <code>/plan</code>; Grok Build has a mode called Plan. The result is a text: what it'll do, in which files, in which order.</p>
<p>The usual rhythm has four steps: <b>explore, plan, build, commit.</b> In the first two, nothing gets changed.</p>
`
    }
  ],
  exercises: [
    {
      id: 'plan-or-do-1',
      title: 'Plan first, or go?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Go', 'Plan'],
      items: [
      { text: 'Change the text on the button to "Order for Saturday"', bucket: 'Go', why: 'One sentence, one place' },
      { text: 'Let stalls set their own closing times', bucket: 'Plan', why: 'Rules, page, table and old data are affected' },
      { text: 'Add a log line where the order is saved', bucket: 'Go', why: 'Small and clear' },
      { text: 'Replace the date library', bucket: 'Plan', why: 'Many files, several ways, and easy to do halfway' },
      { text: 'Delete old orders after two years', bucket: 'Plan', why: 'Can\'t be undone' },
      { text: 'A test for 350 g of cheese', bucket: 'Go', why: 'You already know the result' }
    ]
    }
  ],
  quiz: [
    { q: 'When can you do without a plan?', options: ['When the change can be described in one sentence and is easy to undo', 'Never', 'When you\'re in a hurry, because a plan always costs more time than it saves'], answer: 0, explain: 'Being in a hurry is a reason <i>for</i> a plan.' },
    { q: 'What does the agent do in plan mode?', options: ['It works more slowly', 'It reads and suggests, but doesn\'t change any files', 'It writes the code into a second folder'], answer: 1, explain: 'That way, you can correct before anything exists.' },
    { q: 'Why is correcting a plan so cheap?', options: ['Plans are always right', 'The tokens cost nothing', 'Nothing has been built on it yet'], answer: 2, explain: 'One sentence instead of an afternoon.' }
  ],
  project:
  {
    id: 'plan-or-do-p',
    title: 'Your next five tasks',
    instructions: `<p>Write down five tasks that are coming up, and decide for each one.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. to 5. The tasks, each with "plan" or "go"', placeholder: '...', rows: 4 }, { label: '6. For one "plan": what do I expect to learn from the plan?', placeholder: '...', rows: 4 }, { label: '7. For one "go": what makes me so sure?', placeholder: '...', rows: 4 }],
    checklist: ['I didn\'t write "plan" everywhere out of caution', 'Everything that can\'t be undone has a plan'],
    model: `<p><b>1</b> new photo: go. <b>2</b> search by voice: plan. <b>3</b> the footer: go. <b>4</b> move to a new host: plan. <b>5</b> typing error in the imprint: go.</p>
<p><b>6:</b> where songs are filtered everywhere. I suspect three places.</p>
<p><b>7:</b> there's exactly one file for the footer, and I had it open yesterday.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
