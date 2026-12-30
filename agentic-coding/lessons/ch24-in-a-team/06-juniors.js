window.LESSONS.push({
  id: 'juniors',
  title: 'Juniors and learning',
  summary: 'Keeping people growing.',
  sections: [
    {
      heading: 'Who\'ll review in ten years?',
      html: `
<p>A good reviewer has made mistakes and looked for them for hours. That's exactly the work which agents are now taking over: small faults, simple functions, first tests. If juniors only pass on what the agent delivers, they'll be fast today and lost in three years' time.</p>
<p>In a study by Anthropic (January 2026), 52 mostly junior developers learned a new library. With AI help, they were hardly any faster, and in the test afterwards <b>they knew less: 50% instead of 67%</b> right. But it was very different depending on <i>how</i> they used it: those who handed over everything were below 40%. Those who asked <b>why</b> and had things explained to them were at 65% and above. Small groups, one hour, but it fits in with what teachers have always known.</p>
`
    },
    {
      heading: 'What teams can do',
      html: `
<ul><li><b>Tasks for learning, tasks for delivering.</b> Agree on which is which. When learning: first try it yourself, then ask</li><li><b>Explaining is part of it.</b> "Walk me through your pull request." Not as an exam, but as a habit, for everybody</li><li><b>Juniors review as well.</b> Reading agents' code together with somebody experienced is a very good school</li><li><b>Time for it.</b> Whoever only counts finished tickets gets finished tickets, and nobody who understands them</li><li><b>Finding faults by hand,</b> once a week, without an agent. Like scales on the piano</li></ul>
`
    }
  ],
  exercises: [
    {
      id: 'juniors-1',
      title: 'Cleo\'s stuck',
      instructions: `<p>Cleo, half a year on the team, has a red test and has been sitting there for 20 minutes. What's the best thing to do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Repair it yourself', why: 'You already can.' },
      { text: '"Give it to the agent, it\'ll be done in two minutes"', why: 'The test\'s green. Cleo knows nothing more than before.' },
      { text: '"You\'ve got to get through it alone"', why: 'After three hours, Cleo knows a lot about frustration.' },
      { text: '"What have you tried? What do you suspect? Ask the agent for a hint, not for the solution"', why: 'Cleo does the thinking, the agent holds the torch.' }
    ],
      answer: 3
    },
    {
      id: 'juniors-2',
      title: 'Learning or delivering?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Do it yourself first', 'Hand it over'],
      items: [
      { text: 'The first time that you write a migration', bucket: 'Do it yourself first', why: 'You\'ll have to judge it for years' },
      { text: 'The fifteenth form of the same kind', bucket: 'Hand it over', why: 'You\'ve understood it' },
      { text: 'The cause of a strange fault, for the first 30 minutes', bucket: 'Do it yourself first', why: 'Searching is the school' },
      { text: 'Renaming in 40 files', bucket: 'Hand it over', why: 'Nothing to learn there' },
      { text: 'The first design of a new module', bucket: 'Do it yourself first', why: 'On paper, even badly' },
      { text: 'Formatting old files', bucket: 'Hand it over', why: 'For machines' }
    ]
    }
  ],
  quiz: [
    { q: 'What did the study with 52 developers show?', options: ['Handing over everything: little learned. Asking for explanations: much more', 'AI makes you stupid: after a few weeks, the whole group had forgotten what they knew before', 'AI makes no difference'], answer: 0, explain: 'How you use it decides.' },
    { q: 'Why should juniors review as well?', options: ['Because it saves money', 'Judging code can only be learned by reading and discussing it', 'So that the seniors have time off'], answer: 1, explain: 'And that\'s exactly the ability that\'s going to be needed.' },
    { q: 'When\'s a task "for learning"?', options: ['When it\'s easy', 'When nobody else wants to do it, and it isn\'t urgent for anybody', 'When you\'ll have to judge things like this yourself later on'], answer: 2, explain: 'Then try first, and ask afterwards.' }
  ],
  project:
  {
    id: 'juniors-p',
    title: 'A learning plan',
    instructions: `<p>For yourself or for somebody whom you accompany.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What should this person be able to do in three months, without help?', placeholder: '...', rows: 4 }, { label: '2. Which tasks are for learning? What\'s the rule there?', placeholder: '...', rows: 4 }, { label: '3. When do they explain something to somebody?', placeholder: '...', rows: 4 }, { label: '4. Which reviews do they do, with whom?', placeholder: '...', rows: 4 }, { label: '5. How do you both notice that it\'s working?', placeholder: '...', rows: 4 }],
    checklist: ['There\'s time for it in the calendar', 'The rule says what the agent may do, not just what it mayn\'t'],
    model: `<p><b>In three months:</b> find a fault in the booking code without help.</p>
<p><b>For learning:</b> one fault per week. 30 minutes alone, then hints only.</p>
<p><b>Explaining:</b> Fridays, ten minutes, one pull request.</p>
<p><b>Reviews:</b> with Bo, each Tuesday, one by an agent.</p>
<p><b>Notice:</b> Cleo asks questions in the review that nobody else has thought of.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
