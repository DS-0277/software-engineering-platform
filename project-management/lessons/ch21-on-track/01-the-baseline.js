window.LESSONS.push({
  id: 'the-baseline',
  title: 'The baseline',
  summary: 'Comparing with what was agreed.',
  sections: [
    {
      heading: 'Without a photo, no difference',
      html: `
<p>At the beginning, you agree on scope, dates and costs. This state is frozen and called the <b>baseline</b>. It's the photo from day 1. You compare everything later with it.</p>
<p>Without a baseline, the plan grows along with reality. Every Friday, somebody pushes the bars a bit to the right, and it always looks as if everything were "according to plan". In June, nobody knows any more that it was once supposed to be April.</p>
<p>There are three: <b>scope</b> (what?), <b>schedule</b> (when?), <b>cost</b> (how much?). Together they're the yardstick for the project.</p>
`
    },
    {
      heading: 'When may you change it?',
      html: `
<p>Only when something was <b>decided</b>: more scope, a different date, new money, with a yes from the person who can give it (Lesson 21.4). Then there's a new baseline with a number and a date, and the old one is kept.</p>
<p><b>Not</b> because you're late. A baseline that you adapt to the delay is a set of scales that you turn back before you step on them.</p>
`
    },
    {
      heading: 'Small deviations, large ones',
      html: `
<p>Not every day is worth an alarm. Agree beforehand on <b>tolerances</b>: up to 3 days or $1,000 you can decide yourself. Above that, you go to Rosa. This is called <i>management by exception</i>, and it saves both of you a lot of conversations, because it's clear when one is needed.</p>
`,
      tip: 'Write the baseline and the forecast beside each other in every report, always in the same order: "Agreed 14 May. Forecast 18 May. (Last week: 16 May.)" The third number, the trend, is often the most important.'
    }
  ],
  exercises: [
    {
      id: 'the-baseline-1',
      title: 'New baseline or not?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Yes, with a decision', 'No'],
      items: [
      { text: 'Rosa approves a terrace, $4,000 more', bucket: 'Yes, with a decision', why: '' },
      { text: 'The authority demands a second emergency exit, and the date is officially moved', bucket: 'Yes, with a decision', why: '' },
      { text: 'The painter was ill for two days', bucket: 'No', why: '' },
      { text: 'The wood was $300 more expensive than planned', bucket: 'No', why: '' },
      { text: 'We misjudged the frame', bucket: 'No', why: '' }
    ]
    },
    {
      id: 'the-baseline-2',
      title: '"Just move the bar"',
      instructions: `<p>A colleague shows you how he always brings the plan up to date on Fridays: he pulls the bars to where they are now. No report has ever been red. What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Keep a copy of the original beside it. Otherwise nobody can see how far we\'re off, not even you."', why: 'Then his Friday work becomes useful.' },
      { text: '"That\'s fraud."', why: 'It\'s a habit. Show him what he\'s losing.' },
      { text: '"Use a different tool."', why: 'That one can also pull bars.' },
      { text: '"Practical!"', why: 'Very. Until somebody asks why it takes twice as long.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What\'s a baseline?', options: ['The latest version of the plan', 'The agreed state that you compare reality with', 'The smallest budget', 'The first task'], answer: 1, explain: 'The photo from day 1.' },
    { q: 'You\'re two weeks late through your own misjudgement. What happens to the baseline?', options: ['It\'s moved by two weeks', 'It stays, and the forecast shows the difference', 'It\'s deleted', 'Nobody mentions it'], answer: 1, explain: 'Only a decision changes the baseline.' },
    { q: 'What are tolerances good for?', options: ['So that nobody notices delays', 'So that it\'s clear what you may decide yourself, and when you have to go to the sponsor', 'So that the plan is more accurate', 'For the tax office'], answer: 1, explain: 'Management by exception.' }
  ],
  project:
  {
    id: 'the-baseline-p',
    title: 'Your own baseline',
    instructions: `<p>Use something real from your own work or everyday life.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Something that\'s running and has a date. What was originally agreed?', placeholder: '...', rows: 4 }, { label: '2. What\'s the forecast today?', placeholder: '...', rows: 4 }, { label: '3. Did you quietly move the date at some point? When?', placeholder: '...', rows: 4 }, { label: '4. Your tolerance: from which deviation do you tell whom?', placeholder: '...', rows: 4 }],
    checklist: ['There are two dates side by side', 'I know why they\'re different', 'My tolerance has a number'],
    model: `<p><b>Course:</b> I wanted to be finished by the end of January. That's in my calendar on 3 November.</p>
<p><b>Forecast:</b> 20 February.</p>
<p><b>Moved quietly:</b> At Christmas I said "end of February was always the plan". It wasn't.</p>
<p><b>Tolerance:</b> two weeks. If it's more, I'll tell Noor, because we want to take the exam together.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
