window.LESSONS.push({
  id: 'the-pmo',
  title: 'The project office',
  summary: 'Support, standards and control.',
  sections: [
    {
      heading: 'Help or burden?',
      html: `
<p>When a company has many projects, there's often a <b>project management office (PMO)</b>. In small companies it's half a job, in large ones a department. Three kinds are usually distinguished:</p>
<div class="tbl"><table><tr><th>Kind</th><th>What it does</th><th>Typical sentence</th></tr><tr><td><b>Supportive</b></td><td>Templates, training, advice, on request</td><td>"Here's a template, shall I help you with it?"</td></tr><tr><td><b>Controlling</b></td><td>Standards, checks whether they're being kept to</td><td>"The risk list's missing, please add it by Friday"</td></tr><tr><td><b>Directive</b></td><td>Provides the project managers and leads the projects</td><td>"Mina leads the café, Sam the till"</td></tr></table></div>
<p>None is right or wrong. It depends on what the company needs. A hospital that's building an operating theatre needs more control than Fern & Field.</p>
`
    },
    {
      heading: 'What makes a good one',
      html: `
<ul><li>It <b>takes work off people</b> more often than it gives them some.</li><li>It knows <b>what's going on across all projects</b>: who's overbooked, what's waiting for what.</li><li>It keeps the <b>memory:</b> what did the last café really cost?</li><li>It asks: "Do you still need this template?" and deletes some.</li><li>It measures itself by <b>whether projects succeed</b>, not by how many forms have been filled in.</li></ul>
<p>In agile companies, this office often changes its role: fewer reports, more help with links, training, and clearing away obstacles. It's sometimes called an <i>agile centre</i> or a <i>value management office</i>.</p>
`,
      tip: 'If you work with a PMO: go there before you\'ve got a problem, and ask what the last three similar projects really cost and how long they took. That\'s the most valuable thing it has.'
    }
  ],
  exercises: [
    {
      id: 'the-pmo-1',
      title: 'The 14-page form',
      instructions: `<p>For a $3,000 project, the office wants a 14-page application. What do you suggest?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Split it into 14 projects with one page each.', why: 'Creative.' },
      { text: 'Fill it in. Rules are rules.', why: 'That costs as much as half the project.' },
      { text: '"Could we have two versions: one page up to $10,000, the whole thing above that? I\'d test it for you."', why: 'Effort in proportion to size. That\'s called tailoring (Lesson 2.5).' },
      { text: 'Not hand it in.', why: 'Then the project\'s invisible, and in August nobody knows where the money went.' }
    ],
      answer: 2
    },
    {
      id: 'the-pmo-2',
      title: 'Which kind of office?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Supportive', 'Controlling', 'Directive'],
      items: [
      { text: 'Offers a course on estimating every month', bucket: 'Supportive', why: '' },
      { text: 'Has a cupboard with good examples', bucket: 'Supportive', why: '' },
      { text: 'Checks at each gate whether the business case is still right', bucket: 'Controlling', why: '' },
      { text: 'Asks for the status report in the same form everywhere', bucket: 'Controlling', why: '' },
      { text: 'Appoints the project managers', bucket: 'Directive', why: '' },
      { text: 'Decides which project gets Mina', bucket: 'Directive', why: '' }
    ]
    }
  ],
  quiz: [
    { q: 'What\'s a supportive project office?', options: ['One that leads the projects itself', 'One that offers templates, training and advice', 'One that checks everything', 'One without employees'], answer: 1, explain: 'Then there are the controlling and the directive kinds.' },
    { q: 'How do you notice that a project office is good?', options: ['By the number of its forms', 'Projects are more successful, and people go there of their own accord', 'By its size', 'By everybody handing in their reports on time'], answer: 1, explain: 'It takes more work off people than it gives them.' },
    { q: 'What\'s a sensible way of dealing with a 14-page form for tiny projects?', options: ['Always fill it in', 'Never fill it in', 'Effort in proportion to size: a short version for small ones', 'Do away with small projects'], answer: 2, explain: 'Tailoring applies to the office as well.' }
  ],
  project:
  {
    id: 'the-pmo-p',
    title: 'A mini project office',
    instructions: `<p>For your team, your club, your family: what would help all the projects?</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Three things that everybody invents anew each time', placeholder: '...', rows: 4 }, { label: '2. A template that fits on half a page', placeholder: '...', rows: 4 }, { label: '3. What do you want to know about all the projects, on one page?', placeholder: '...', rows: 4 }, { label: '4. What would you abolish?', placeholder: '...', rows: 4 }],
    checklist: ['The template\'s no longer than half a page', 'I asked somebody whether it\'d help them', 'Something\'s been abolished'],
    model: `<p><b>Our club. Invented anew:</b> the packing list for the stall, the letter to the town, the question of who has the key.</p>
<p><b>Template "event":</b> goal, date, who's responsible, budget, three risks, what's still in the cellar. Six lines.</p>
<p><b>On one page:</b> the next four events, with names, and what each needs from the cellar.</p>
<p><b>Abolished:</b> the minutes in a book. Nobody could read Lee's handwriting. Not even Lee.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
