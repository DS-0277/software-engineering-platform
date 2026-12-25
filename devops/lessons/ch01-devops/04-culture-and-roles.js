window.LESSONS.push({
  id: 'culture-and-roles',
  title: 'Culture and roles',
  summary: 'Ownership, blameless learning, and what DevOps engineers, SREs and platform engineers do.',
  sections: [
    {
      heading: 'You build it, you run it',
      html: `
<p>The strongest idea in DevOps fits in one sentence: <b>the team that builds a service also runs it</b>. If your own phone rings at night, you write better log messages, you add the missing test, and you repair the cause instead of restarting the server every week.</p>
<p>This only works when the team also has the power to change things. Responsibility without access is just another way to assign blame.</p>
`
    },
    {
      heading: 'Learning without blame',
      html: `
<p>Someone typed a wrong command and the shop was down for an hour. You can ask <b>who</b> did it. Then you learn a name, and next time people hide their mistakes.</p>
<p>Or you ask <b>what made the mistake possible</b>. Why could one command stop the shop? Why did nothing warn before it ran? Now you learn something that prevents the next outage, whoever is typing.</p>
<p>This is called a <b>blameless review</b>. Blameless does not mean that nobody is responsible. It means that you assume people acted sensibly with what they knew at that moment, and you repair the system around them.</p>
`
    },
    {
      heading: 'The jobs behind the word',
      html: `
<ul><li>A <b>DevOps engineer</b> builds the automation: pipelines, infrastructure, deployments.</li><li>A <b>site reliability engineer</b> (SRE) treats running systems as an engineering problem: reliability targets, monitoring, incident response, removing repeated manual work.</li><li>A <b>platform engineer</b> builds tools for other teams, so that a team can create a new service or a database without asking anyone.</li></ul>
<p>In a small company one person does all three. In a large company these are whole departments. Read the job description, not the title.</p>
`,
      tip: 'In your first week in any team, ask to join a review of an outage. You learn more about the system there than from a month of documentation.'
    }
  ],
  exercises: [
    {
      id: 'culture-and-roles-1',
      title: 'Which hat is this?',
      instructions: `<p>Put each task under the job it fits best.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['DevOps engineer', 'SRE', 'Platform engineer'],
      items: [
      { text: 'Build a pipeline that tests and releases every change', bucket: 'DevOps engineer', why: 'Automation of delivery is the heart of this job.' },
      { text: 'Describe the servers in code instead of clicking them together', bucket: 'DevOps engineer', why: 'Infrastructure as code, Chapters 20 to 22.' },
      { text: 'Decide how much downtime a month is acceptable', bucket: 'SRE', why: 'Reliability targets, Chapter 23.' },
      { text: 'Lead the response when the site is down', bucket: 'SRE', why: 'Incident response, Chapter 25.' },
      { text: 'Offer a template that creates a ready-made service', bucket: 'Platform engineer', why: 'Paved paths for other teams, Chapter 25.' },
      { text: 'Ask the other teams which tool slows them down most', bucket: 'Platform engineer', why: 'The other teams are the customers.' }
    ]
    },
    {
      id: 'culture-and-roles-2',
      title: 'After the outage',
      instructions: `<p>Sam deleted the wrong folder on a server at 23:40. The site was down for 50 minutes. How should the review begin?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Only seniors may log in to servers from now on."', why: 'Seniors are tired at 23:40 too. The dangerous command is still there.' },
      { text: '"What did the screen show at that moment, and why did the command look right?"', why: 'This finds the trap: perhaps two servers looked the same, or a script printed the wrong path.' },
      { text: '"Let us forget it, mistakes happen."', why: 'Then the trap stays there for the next person.' },
      { text: '"Sam, why did you not pay attention?"', why: 'Sam already feels terrible, and the answer teaches nothing you can build on.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What does "blameless" mean in a blameless review?', options: ['Nobody has to repair anything', 'The names of all people are removed from the logs', 'You look for what made the mistake possible instead of who made it', 'Only managers may attend'], answer: 2, explain: 'People still own the follow-up work. The question is what to repair in the system.' },
    { q: '"You build it, you run it" fails if the team...', options: ['has more than five people', 'is responsible but has no access or time to change things', 'uses more than one language', 'has a pipeline'], answer: 1, explain: 'Responsibility needs the power to act.' },
    { q: 'Who usually decides how much unreliability is acceptable, measures it and leads incident response?', options: ['A platform engineer', 'A site reliability engineer', 'A front-end developer', 'A project manager'], answer: 1, explain: 'Reliability as an engineering problem is the core of the SRE role.' }
  ],
  project:
  {
    id: 'culture-and-roles-p',
    title: 'Repair the system, not the person',
    instructions: `<p>Read this note from the café's chat:</p>
<p>> 18:05 Robin copied a command from the wiki to clear the test database. The same command with the same address also works for the real database. 340 orders were lost. The last backup was from 03:00.</p>
<p>Prepare a blameless review.</p>`,
    kind: 'decision',
    prompts: [{ label: 'What happened, without a verdict', placeholder: 'Times and facts only', rows: 4 }, { label: 'What made the mistake possible?', placeholder: 'Find at least three things in the system', rows: 4 }, { label: 'Actions, each with an owner', placeholder: 'Small, checkable, and not "be more careful"', rows: 4 }],
    checklist: ['My text describes no person as careless', 'I found at least three things in the system that made this possible', 'None of my actions is "be more careful"'],
    model: `<p><b>What happened:</b> at 18:05 the wiki command for clearing the test database ran against the real database. 340 orders from the day were lost. Everything before 03:00 was restored.</p>
<p><b>What made it possible:</b> the same command works for both databases. The test and the real address look alike. A normal account may delete all the data. Backups run only once a night, so a full day can be lost.</p>
<p><b>Actions:</b> give the test database its own account that cannot reach the real one (Robin). Remove the right to delete whole tables from normal accounts (Kim). Keep a continuous backup log so that at most five minutes are lost (Ada). Replace the wiki command with a script that asks for the name of the database (Robin).</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
