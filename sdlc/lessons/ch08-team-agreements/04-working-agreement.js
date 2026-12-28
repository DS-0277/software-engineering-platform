window.LESSONS.push({
  id: 'working-agreement',
  title: 'The team working agreement',
  summary: 'Hours, messages, meetings, reviews, on call, and what "ready" and "done" mean.',
  sections: [
    {
      heading: 'Rules that you make yourselves',
      html: `
<p>Every team has rules. Most of them stand nowhere, and you notice them when you break one. A <b>working agreement</b> makes them visible. The team writes it itself, on one page, and changes it when it no longer fits.</p>
<p>What's usually in it:</p>
<ul><li><b>Time:</b> when is everybody there? When may you not disturb anybody?</li><li><b>Messages:</b> what goes where, and how fast do we answer?</li><li><b>Meetings:</b> which, how long, and when may you leave?</li><li><b>Reviews:</b> within what time, and how many people look at a change?</li><li><b>Emergencies:</b> who's on call, and what do they get for it?</li><li><b>Quarrels:</b> what do we do when we don't agree?</li></ul>
`
    },
    {
      heading: '"Ready" and "done"',
      html: `
<p>Two lists save more time than any tool:</p>
<ul><li><b>Definition of ready:</b> may we begin? The goal is clear, there are examples, nothing is missing that we're waiting for.</li><li><b>Definition of done:</b> may we call it finished? Reviewed, tested, texts checked, tried on a phone, in use (or ready to be).</li></ul>
<p>Keep them short. A list of 25 points is a list that nobody reads. Lessons 5.3 and 17.6 come back to both.</p>
`,
      tip: 'Put a date on it: "We\'ll read this again on 1 March." A rule that nobody has looked at for a year is only decoration.'
    }
  ],
  exercises: [
    {
      id: 'working-agreement-1',
      title: 'Ready or done?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Ready', 'Done'],
      items: [
      { text: 'The goal is written in one sentence', bucket: 'Ready', why: 'Before you begin.' },
      { text: 'Another person has read the change', bucket: 'Done', why: 'Before you finish.' },
      { text: 'The example cases are clear', bucket: 'Ready', why: 'Otherwise you\'ll be guessing.' },
      { text: 'It has been tried on an old phone', bucket: 'Done', why: 'Afterwards.' },
      { text: 'The help page has been changed as well', bucket: 'Done', why: 'So easily forgotten.' },
      { text: 'We have access to the label printer', bucket: 'Ready', why: 'Otherwise you\'ll begin and have to wait.' }
    ]
    },
    {
      id: 'working-agreement-2',
      title: 'One person never keeps to it',
      instructions: `<p>You've agreed on "reviews within four hours". One person never does it. What's the first step?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Drop the rule', why: 'Because of one person?' },
      { text: 'Ask alone: "I\'ve noticed that your reviews often take two days. What\'s in the way?"', why: 'Perhaps they get twice as many as the others. Then the rule needs a change.' },
      { text: 'Set up a program that sends a reminder every hour', why: 'Now they hate the program too.' },
      { text: 'Put it on the wall with a name', why: 'That\'s a pillory, not a rule.' }
    ],
      answer: 1,
      explain: 'Ask for the reason first. Rules are often broken by those who suffer from them most.'
    }
  ],
  quiz: [
    { q: 'Who writes the working agreement?', options: ['The boss', 'The team itself', 'The client'], answer: 1, explain: 'People keep to rules that they\'ve made themselves.' },
    { q: 'What is the definition of done?', options: ['A short list of what has to be true before we call something finished', 'The end of the project', 'A tool'], answer: 0, explain: 'So "done" means the same to everybody.' },
    { q: 'Why do people take turns being on call?', options: ['Because the law demands it everywhere', 'So that everybody learns to get up early', 'So that it doesn\'t always hit the same person'], answer: 2, explain: 'Whoever is good at it otherwise pays for it with their evenings.' }
  ],
  project:
  {
    id: 'working-agreement-p',
    title: 'Your working agreement',
    instructions: `<p>Write a page for your team, your study group or your flat.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. When are we there, when not?', placeholder: '...', rows: 4 }, { label: '2. What goes where, and how fast do we answer?', placeholder: '...', rows: 4 }, { label: '3. What does "done" mean for us? At most six points', placeholder: '...', rows: 4 }, { label: '4. What do we do when we don\'t agree?', placeholder: '...', rows: 4 }, { label: '5. When do we read it again?', placeholder: '...', rows: 4 }],
    checklist: ['It fits on one page', 'Everybody had a say in it', 'It has a date for the next look'],
    model: `<p><b>Study group for the exam</b></p>
<p><b>There:</b> Tuesday and Thursday, 18:00 to 19:30. We begin on time, also when somebody is missing.</p>
<p><b>Messages:</b> questions in the group, answers by the next evening. If you can't come: call.</p>
<p><b>Done:</b> a chapter is done when each of us can explain it to the others without notes.</p>
<p><b>We don't agree:</b> we look it up. If that doesn't help, we ask on Friday.</p>
<p><b>Again:</b> after three weeks.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
