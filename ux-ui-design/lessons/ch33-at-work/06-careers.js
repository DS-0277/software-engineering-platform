window.LESSONS.push({
  id: 'careers',
  title: 'Careers',
  summary: 'Junior to lead, generalist or specialist.',
  sections: [
    {
      heading: 'Five people, one job title',
      html: `
<p>On five business cards, it says "designer". Noor leads. Mai asks people. A friend of Mai's draws icons all day long and loves it. Priya's cousin does "UX" and really means websites with a shop. And you? Job titles in design are like the ferries in fog: you first have to come close before you see what it is.</p>
`
    },
    {
      heading: 'What grows from step to step',
      html: `
<div class="tbl"><table><tr><th></th><th>Gets</th><th>Decides about</th></tr><tr><td><b>Junior</b></td><td>a task and the way</td><td>the details</td></tr><tr><td><b>Mid</b></td><td>a task</td><td>the way</td></tr><tr><td><b>Senior</b></td><td>a problem</td><td>which task solves it</td></tr><tr><td><b>Lead, principal</b></td><td>a direction</td><td>which problems matter</td></tr><tr><td><b>Manager</b></td><td>people</td><td>who gets what they need to do good work</td></tr></table></div>
<p>It's not the screens that get better, but the <b>questions</b>. And there are two ladders: <b>leading people</b> isn't the reward for good design, but a different profession. In many companies, you can become senior and principal without managing anybody.</p>
`
    },
    {
      heading: 'Generalist or specialist?',
      html: `
<p>Small companies need people who can do everything: ask, draw, write. Large ones have specialists. A good beginning is the <b>T:</b> something of everything, and really good at one thing. The course has given you the horizontal line. The vertical one, you choose yourself.</p>
`
    },
    {
      heading: 'How it looks at the moment',
      html: `
<p>The Nielsen Norman Group describes the market for 2026 like this: it's been settling since the end of 2024, but <b>entry-level positions remain scarce and fought over</b>. Seniors and generalists are more in demand. Many companies expect one person to cover more, and merely putting together screens from finished components is no longer enough. What's asked for: <b>judgement, research, talking to people, and handling AI.</b> (Checked in December 2026.)</p>
<p>This isn't meant to discourage you. But it says what you should show: <b>not "I can use Figma", but "I found this problem, and this is how I solved it".</b></p>
`
    },
    {
      heading: 'Ways in',
      html: `
<ul><li><b>From your present job.</b> Whoever knows hospitals, warehouses or schools and learns design knows something that nobody gets from a course.</li><li><b>Small real jobs:</b> the club, the café, an open-source project. With real users.</li><li><b>Internships and trainee programmes.</b> And jobs that are called something else: support, testing, content.</li><li><b>People.</b> Local meet-ups, one thoughtful question to one designer. Not 200 identical applications.</li></ul>
`,
      tip: 'Read ten job adverts and underline only the <b>verbs</b>. "Research, lead, discuss, document" is a different job from "design, animate, build", even if both are called "product designer".'
    }
  ],
  exercises: [
    {
      id: 'careers-1',
      title: 'Which step describes this?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Junior', 'Senior', 'Lead'],
      items: [
      { text: '"Please draw the empty state for this list"', bucket: 'Junior', why: 'Task and way are clear.' },
      { text: '"People stop at the account. Find out why, and suggest something"', bucket: 'Senior', why: 'A problem.' },
      { text: '"What should we concentrate on next year?"', bucket: 'Lead', why: 'A direction.' },
      { text: '"Adapt these five icons to our grid"', bucket: 'Junior', why: 'Clear task.' },
      { text: '"The support is overwhelmed. Can design help?"', bucket: 'Senior', why: 'A problem.' },
      { text: '"How do three teams work with one system?"', bucket: 'Lead', why: 'Direction across teams.' }
    ]
    },
    {
      id: 'careers-2',
      title: '"Three years of experience required", for a junior position',
      instructions: `<p>You have one year and two real projects. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Write that you have three years', why: 'It comes out in the first conversation.' },
      { text: 'Don\'t apply', why: 'Many requirements are wishes.' },
      { text: 'Apply, and show how you\'ve solved the kind of problem that the advert describes', why: 'Evidence beats years.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'What grows most from junior to senior?', options: ['The number of screens per week', 'From solving a given task to finding the right problem', 'The number of design programs that one has learned and can operate without a mouse'], answer: 1, explain: 'The questions get better.' },
    { q: 'What does "T-shaped" mean?', options: ['Something of everything, and really good at one thing', 'Being good at typography', 'A career in which one leads a team from the start and no longer draws anything oneself'], answer: 0, explain: 'Horizontal line and vertical line.' },
    { q: 'What should a beginner show in 2026?', options: ['A long list of tools', 'As many screens as possible that look as if they came from a very large company', 'A problem that was found, understood and solved, with evidence'], answer: 2, explain: 'Judgement and research are in demand.' }
  ],
  project:
  {
    id: 'careers-p',
    title: 'Your next step',
    instructions: `<p>Make a plan for six months.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Your T: what are you broadly able to do, where do you want to go deep?', placeholder: '...', rows: 4 }, { label: 'What do you bring from your life that others don\'t have?', placeholder: '...', rows: 4 }, { label: 'Verbs from five job adverts', placeholder: '...', rows: 4 }, { label: 'One small real job with real people', placeholder: '...', rows: 4 }, { label: 'Three people you could ask something', placeholder: '...', rows: 4 }, { label: 'What will you have done in six months?', placeholder: '...', rows: 4 }],
    checklist: ['The plan contains things that I can do, not only things I hope for'],
    model: `<p><b>T:</b> broadly the whole process, deep: words and forms.</p>
<p><b>Bring:</b> four years at a hotel reception. I know what guests ask at 23:00.</p>
<p><b>Verbs:</b> ask, clarify, write, coordinate, test.</p>
<p><b>Job:</b> registration form of the sports club.</p>
<p><b>People:</b> a former colleague, the speaker from the library evening, a person from the forum.</p>
<p><b>In six months:</b> two case studies, one of them with numbers from before and after.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
