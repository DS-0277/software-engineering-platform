window.LESSONS.push({
  id: 'team-home',
  title: 'Choosing the team\'s home',
  summary: 'GitHub, GitLab, Bitbucket and Azure DevOps.',
  sections: [
    {
      heading: 'More than a place for code',
      html: `
<p>The code hosting is the place where the team really lives: code, reviews, pipelines, tickets, packages, checks. You'll be there every day.</p>
<ul><li><b>GitHub:</b> the largest community, most extensions, most people know it. Open source is at home here.</li><li><b>GitLab:</b> everything from one source, from ticket to delivery. You can run it on your own server, the basic version is free.</li><li><b>Bitbucket:</b> makes sense if the company already lives in Jira.</li><li><b>Azure DevOps:</b> boards, repositories and pipelines from Microsoft, common in large companies. Microsoft puts most of its new ideas into GitHub these days.</li><li><b>Forgejo and Gitea:</b> small and free, for your own server.</li></ul>
<p>The code itself moves in minutes: every copy of a Git repository contains the whole history. What ties you down is <b>everything around it</b>: pipelines, tickets, reviews, rights.</p>
`
    },
    {
      heading: 'The first ten minutes',
      html: `
<p>Whatever you choose, set this up on the first day:</p>
<ul><li>[ ] The main branch is protected: only through a review and a green pipeline</li><li>[ ] Everybody has a second factor</li><li>[ ] It belongs to the <b>organisation</b>, not to Jonas's private account</li><li>[ ] Two people have the highest rights</li><li>[ ] The search for secrets is on</li><li>[ ] Templates for tickets and changes</li></ul>
`,
      tip: 'Remember who pays and who owns. For Plant Clinic, the repository belongs to Fern & Field, and Little Oak are guests with rights. That\'s in the contract (Lesson 7.7).'
    }
  ],
  exercises: [
    {
      id: 'team-home-1',
      title: 'The hospital decides differently',
      instructions: `<p>The same candidates. By its own rules, the hospital's code may not leave the building. It has two people who run servers, and tickets, code and security checks should be in one place.</p>`,
      kind: 'stack',
      from: 'code', can: ['out', 'weight', 'pick'],
needs: [
  { id: 'house', t: 'Runs on the hospital\'s own servers, with a free or affordable version', no: { github: 'Possible, but only with the expensive Enterprise version.', bitbucket: 'The version for your own servers is made and priced for large companies.' } },
  { id: 'sec', t: 'Tickets, code, pipelines and security checks in one tool', no: { forgejo: 'Small and good, but the security checks would have to be added.', azure: 'Tickets and pipelines are there, the security checks are extra.' } }
],
weights: { ease: 2, all: 0, self: 0, people: 3, fit: 2 },
      goals: [
      { t: 'Four fall out with the right reason', f: function (s, h) { return (h.needsDone); } },
      { t: '"In your own building" counts 5', f: function (s, h) { return (h.weight('self') === 5); } },
      { t: 'The right one is chosen', f: function (s, h) { return (h.pick === 'gitlab'); } }
    ],
      solution: `out github house
out bitbucket house
out forgejo sec
out azure sec
weight self 5
weight all 4
pick gitlab`
    },
    {
      id: 'team-home-2',
      title: 'Easy or hard to take along when moving?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Easy', 'Hard'],
      items: [
      { text: 'The code with its whole history', bucket: 'Easy', why: 'Every copy has it.' },
      { text: '400 comments in reviews', bucket: 'Hard', why: 'Often they stay behind.' },
      { text: 'The pipelines', bucket: 'Hard', why: 'Every provider writes them differently.' },
      { text: 'Decisions as text files in the repository', bucket: 'Easy', why: 'They move along by themselves.' },
      { text: 'Rights and groups', bucket: 'Hard', why: 'Set up new.' },
      { text: 'Labels and titles of tickets', bucket: 'Easy', why: 'Exported as a table.' }
    ]
    }
  ],
  quiz: [
    { q: 'What is easiest to take along when moving to another code hosting?', options: ['The pipelines', 'The code with its whole history', 'The review comments'], answer: 1, explain: 'Every copy of a Git repository is complete.' },
    { q: 'When does your own server for the code make sense?', options: ['When rules demand it and somebody can look after it', 'Always, it\'s safer', 'When you\'re four people without a system administrator'], answer: 0, explain: 'A server that nobody looks after isn\'t safe.' },
    { q: 'To whom should the repository belong?', options: ['To the person who created it', 'To the youngest', 'To the organisation, with two people who have the highest rights'], answer: 2, explain: 'People leave, organisations stay.' }
  ],
  project:
  {
    id: 'team-home-p',
    title: 'Your home',
    instructions: `<p>Choose a home for the code of your project or a club.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What has to be possible? Two needs', placeholder: '...', rows: 4 }, { label: '2. What counts most, what least?', placeholder: '...', rows: 4 }, { label: '3. Your choice, in one sentence', placeholder: '...', rows: 4 }, { label: '4. What ties you down? How would you move?', placeholder: '...', rows: 4 }, { label: '5. Which of the six points for the first ten minutes are already done?', placeholder: '...', rows: 4 }],
    checklist: ['The home belongs to the organisation, not to a person', 'I know how to get out', 'The main branch is protected'],
    model: `<p><b>Needs:</b> free for a club. Tom can also use it on his phone.</p>
<p><b>Most:</b> known to people. <b>Least:</b> our own building.</p>
<p><b>Choice:</b> GitHub, because the next helper will know it.</p>
<p><b>Ties us down:</b> the pipeline, 40 lines. One evening.</p>
<p><b>Done:</b> second factor, protection. Missing: it still belongs to Tom's private account. We'll change that on Sunday.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
