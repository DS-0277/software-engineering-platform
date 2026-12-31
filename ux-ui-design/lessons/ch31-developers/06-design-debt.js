window.LESSONS.push({
  id: 'design-debt',
  title: 'Design debt',
  summary: 'Small compromises that add up.',
  sections: [
    {
      heading: '"Just for now"',
      html: `
<p>The second search field on the timetable: just for now. The orange button for the summer party: only until September, 2023. The "temporary" page for groups, without a phone version. Each of them was sensible at the time. Together, they feel like a flat in which every tenant has drilled one more hole in the wall.</p>
<p>This is called <b>design debt</b>. Like a loan, it helps now, and costs interest later.</p>
`
    },
    {
      heading: 'How to recognise it',
      html: `
<ul><li>The same thing looks different in three places.</li><li>There are two ways to the same goal, and both have to be looked after.</li><li>New pages take longer and longer.</li><li>"Don't touch that, nobody knows why it's like that."</li><li>Newcomers need a week until they know which button's the right one.</li></ul>
`
    },
    {
      heading: 'The debt list',
      html: `
<p>An open list that everybody may write in. One line for each:</p>
<div class="tbl"><table><tr><th>What</th><th>Where</th><th>Whom does it hurt?</th><th>How often?</th><th>Effort</th></tr><tr><td>Two search fields</td><td>Timetable</td><td>everybody</td><td>daily</td><td>1 day</td></tr><tr><td>Group page without a phone version</td><td>Groups</td><td>school classes</td><td>weekly</td><td>3 days</td></tr><tr><td>Old orange</td><td>Party 2023</td><td>nobody</td><td>never</td><td>1 hour</td></tr></table></div>
<p><b>Not everything has to be repaid.</b> The page from 2023 that nobody visits can simply be deleted. That's the best kind of tidying up.</p>
`
    },
    {
      heading: 'How to repay',
      html: `
<ol><li><b>In passing:</b> whoever works on a page leaves it a little tidier. The boy scout rule.</li><li><b>A fixed share:</b> for example one day in ten.</li><li><b>Bundled:</b> if the timetable's being rebuilt anyway, everything on it goes along.</li></ol>
<p><b>Not:</b> "We'll do one big tidying-up quarter." It'll be postponed until everybody has left.</p>
`
    },
    {
      heading: 'Take on debts deliberately',
      html: `
<p>Sometimes, it's right: before the storm, a quick banner is better than a perfect one afterwards. Then write it down <b>the same day</b>, with a date: <i>"Banner without closing. Do it properly by 1 February."</i> A debt with a date is a decision. One without is a secret.</p>
`,
      tip: 'For the management, translate it into time: "The three search fields cost us four hours with every change. Last year, that was seven weeks." Nobody has ever paid money for "It\'s untidy".'
    }
  ],
  exercises: [
    {
      id: 'design-debt-1',
      title: 'What do we repay?',
      instructions: `<p>Eight entries on the debt list. Sort them: now, along with other work, delete, or live with it.</p>`,
      kind: 'wall',
      notes: `d1 | Paying works only with a mouse | blush | daily, everybody without a mouse
d2 | Page "Summer party 2023" | sky | 2 visits a year
d3 | Two different search fields on the timetable | butter | timetable gets rebuilt in February
d4 | Corners 8 and 10 on the staff page | mint | nobody has noticed
d5 | Old price for bicycles in the footer | blush | people complain
d6 | Icons from two sets in the menu | butter | menu gets rebuilt in March
d7 | Unused newsletter with 3 readers | sky | costs an hour a week
d8 | Shadow a little different on the machine | mint | very old screen`,
      groups: ['Now', 'Along with it', 'Delete', 'Live with it'], fixed: true,
      goals: [
      { t: 'What locks people out or is wrong gets done now', f: function (s, h) { return (h.of('d1') === 'Now' && h.of('d5') === 'Now'); } },
      { t: 'What\'s being rebuilt anyway waits for that', f: function (s, h) { return (h.of('d3') === 'Along with it' && h.of('d6') === 'Along with it'); } },
      { t: 'What nobody needs gets deleted', f: function (s, h) { return (h.of('d2') === 'Delete' && h.of('d7') === 'Delete'); } },
      { t: 'What hurts nobody stays', f: function (s, h) { return (h.of('d4') === 'Live with it' && h.of('d8') === 'Live with it'); } }
    ],
      solution: `d1 d5 -> Now
d3 d6 -> Along with it
d2 d7 -> Delete
d4 d8 -> Live with it`
    },
    {
      id: 'design-debt-2',
      title: 'Before the storm, there\'s no time for a good solution',
      instructions: `<p>The warning has to go online in an hour, without the component.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Wait until it\'s perfect', why: 'The storm doesn\'t wait.' },
      { text: 'Put up a simple one now, and today write on the list what\'s missing, with a date', why: 'A deliberate debt.' },
      { text: 'Put it up and hope that nobody notices', why: 'That\'s how the orange button got old.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What\'s design debt?', options: ['Money that a designer owes the company', 'Quick compromises that cost time again and again later', 'All of the drafts that were made during a project and that weren\'t used in the end'], answer: 1, explain: 'Like a loan: helpful now, with interest.' },
    { q: 'How do you repay best?', options: ['A little all the time, and along with rebuilding that\'s due anyway', 'In a big tidying-up year', 'Not at all, since after five years at the latest everything\'s built from scratch anyway'], answer: 0, explain: 'Postponed tidying-up quarters never come.' },
    { q: 'When\'s a deliberate debt all right?', options: ['Never', 'If nobody finds out about it, so that no unnecessary worry arises in the team', 'If it helps now, and is written down with a date'], answer: 2, explain: 'Otherwise it becomes a secret.' }
  ],
  project:
  {
    id: 'design-debt-p',
    title: 'Your debt list',
    instructions: `<p>Make one for your project, or for a product that you use often.</p>`,
    kind: 'decision',
    prompts: [{ label: 'At least six entries: what, where, whom does it hurt, how often', placeholder: '...', rows: 4 }, { label: 'What do you do now, what along with something, what gets deleted, what stays?', placeholder: '...', rows: 4 }, { label: 'A debt that you\'d take on deliberately, with a date', placeholder: '...', rows: 4 }, { label: 'One of them, translated into hours or money', placeholder: '...', rows: 4 }],
    checklist: ['At least one entry can be deleted instead of repaired'],
    model: `<p><b>Bins app:</b> 1. swap note without undo (everybody, weekly, now). 2. two greens (nobody, stays). 3. old list still on the fridge (confuses, delete). 4. icon for glass from another set (along with the new icons). 5. no night (Alex, daily, now). 6. "Row" and "line" for the same thing in the names (along with it).</p>
<p><b>Deliberate:</b> reminder only by email, until 1 March.</p>
<p><b>In time:</b> without undo, about 10 minutes of talking on the stairs per week.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
