window.LESSONS.push({
  id: 'living-register',
  title: 'A register that stays alive',
  summary: 'Owners, triggers and reviews.',
  sections: [
    {
      heading: 'Where risk registers go to die',
      html: `
<p>In the first week, somebody makes a wonderful table with 34 risks in seven colours. In week two, it's put into a folder. In week eleven, something happens that stood in row 6.</p>
<p>A register isn't finished when it's complete. It works when somebody <b>looks at it and does something</b>. For that, it needs few rows and four things in each of them.</p>
`
    },
    {
      heading: 'What belongs in each row',
      html: `
<ul><li><b>The sentence:</b> because ..., ... may ..., so that ...</li><li><b>An owner:</b> one person, by name. Not "the team", not "all".</li><li><b>A measure with a date,</b> or "accepted", with the reserve for it.</li><li><b>A trigger:</b> how do we notice that it's starting?</li></ul>
<p>And at the top stands: "Last looked at on ...". If that's five weeks ago, the register is dead.</p>
`
    },
    {
      heading: 'Ten minutes a week',
      html: `
<p>Put it on the agenda of the weekly meeting, at the <b>front</b>, not under "Any other business":</p>
<ol><li>Which triggers were due? What happened?</li><li>What's new? (One round, one sentence each.)</li><li>Which three are the largest at the moment? Are their measures done?</li><li>What can go? Risks that are over get crossed out, and their reserve is released.</li></ol>
<p>A good register gets <b>shorter</b> towards the end.</p>
`,
      tip: 'Read out only the top three. For the others it\'s enough that their owners look at them. Whoever reads out 34 rows has no listeners from row four on.'
    }
  ],
  exercises: [
    {
      id: 'living-register-1',
      title: 'Alive or dead?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Alive', 'Dead'],
      items: [
      { text: '"Last looked at: Monday"', bucket: 'Alive', why: '' },
      { text: 'Two rows are crossed out since last week', bucket: 'Alive', why: '' },
      { text: '"Owner: Omar"', bucket: 'Alive', why: '' },
      { text: '"Measure: keep an eye on it"', bucket: 'Dead', why: '' },
      { text: '"Owner: everybody"', bucket: 'Dead', why: '' },
      { text: 'All 34 risks have the same colour as in January', bucket: 'Dead', why: '' }
    ]
    },
    {
      id: 'living-register-2',
      title: 'Nobody wants to be the owner',
      instructions: `<p>"Ms Lind may ask for a second exit." In the meeting everybody looks at the table. Who becomes the owner?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Ms Lind.', why: 'A nice idea.' },
      { text: 'You. You\'re the project manager.', why: 'After ten of those, you\'re the owner of everything and look after nothing.' },
      { text: 'Tom, because he has the drawings and has to talk to her anyway. He gets two hours for it.', why: 'The owner is whoever can do something about it, and they need time.' },
      { text: 'Nobody, we\'ll keep an eye on it together.', why: 'Then nobody does.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'Who should be the owner of a risk?', options: ['Always the project manager', 'The whole team', 'The one person who can do something about it', 'Whoever found it'], answer: 2, explain: 'One name, and time for it.' },
    { q: 'What does "keep an eye on it" say about a measure?', options: ['That it\'s under control', 'That nobody has decided anything', 'That it\'s accepted', 'That it\'s cheap'], answer: 1, explain: 'A measure is a task with a name and a date.' },
    { q: 'What happens to a good risk register towards the end?', options: ['It gets longer', 'It gets shorter, because risks are over and get crossed out', 'It\'s rewritten', 'It\'s put into the archive'], answer: 1, explain: 'And their reserves are released.' }
  ],
  project:
  {
    id: 'living-register-p',
    title: 'Your living register',
    instructions: `<p>Make a register with five rows for a project of yours. Then look at it again in a week.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Five rows: sentence, owner, measure with date, trigger', placeholder: '...', rows: 4 }, { label: '2. When and where do you look at it every week?', placeholder: '...', rows: 4 }, { label: '3. (In a week) What has changed? What can go?', placeholder: '...', rows: 4 }],
    checklist: ['Each row has one name', 'No "keep an eye on it"', 'The date of the next look is in the calendar', 'After a week, at least one row was different'],
    model: `<p><b>1.</b> Because the school closes at 18:00, the setting up may take too long, so that we're still building when guests arrive. <b>Sam.</b> Ask the caretaker for the key by Wednesday. Trigger: no key by Friday noon, then we set up on Friday evening in the gym. <b>2.</b> Because only I know the password for the till ... <b>I.</b> On a note in the cash box by tomorrow. Trigger: none, done. ...</p>
<p><b>When:</b> Thursday, 19:30, before the choir, ten minutes.</p>
<p><b>After a week:</b> Row 2 gone. New: the forecast says storm on Saturday. Owner Noor, trigger: warning level on Friday at 12.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
