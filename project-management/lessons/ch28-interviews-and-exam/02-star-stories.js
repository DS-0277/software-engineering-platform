window.LESSONS.push({
  id: 'star-stories',
  title: '"Tell me about a time when ..."',
  summary: 'Building honest stories with STAR.',
  sections: [
    {
      heading: 'Why they ask that',
      html: `
<p>How somebody acted in the past says more about how they'll act than any "I would". That's why many interviews ask for real situations. The answer has a simple form, <b>STAR</b>:</p>
<ul><li><b>Situation:</b> Where, when, who? Two sentences.</li><li><b>Task:</b> What was <i>your</i> job in it?</li><li><b>Action:</b> What did <b>you</b> do? "I", not "we". This is the longest part.</li><li><b>Result:</b> What came of it? With a number, if possible. And what did you learn?</li></ul>
<p>Two minutes. If they'd like to know more, they'll ask.</p>
`
    },
    {
      heading: 'Six stories are enough',
      html: `
<p>You don't need 40 stories. Six good ones fit almost every question, if you turn them a little:</p>
<ol><li>Something went wrong (and what you did)</li><li>A conflict</li><li>Convincing somebody without being their boss</li><li>Too much to do, too little time</li><li>A mistake of <b>your own</b></li><li>Something you're proud of</li></ol>
<p><b>You don't need a job title for them.</b> A school party for 200 people has a budget, suppliers, conflicts and a fixed date. The capstones from Chapter 27 are practice cases: say so if you talk about one of them.</p>
`,
      tip: 'If a story ends well only because of luck, say so. "We were lucky that it didn\'t rain. Since then, I\'ve always had a tent on hold." That convinces more than another success.'
    }
  ],
  exercises: [
    {
      id: 'star-stories-1',
      title: '"Tell me about a mistake"',
      instructions: `<p>Which answer do you give?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Our supplier once delivered the wrong thing."', why: 'That\'s somebody else\'s mistake.' },
      { text: '"I\'m too much of a perfectionist."', why: 'They\'ve heard that three times today.' },
      { text: '"I can\'t think of one."', why: 'That\'s one right there.' },
      { text: '"I once didn\'t mention for a week that we\'d be late, because I hoped to catch up. In the end it cost the sponsor two weeks of choice. Since then, I say it on the same day."', why: 'Real, yours, with a consequence and a change.' }
    ],
      answer: 3
    },
    {
      id: 'star-stories-2',
      title: 'Which letter?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Situation', 'Task', 'Action', 'Result'],
      items: [
      { text: 'In March, we were building the stage for the school party with 14 parents.', bucket: 'Situation', why: '' },
      { text: 'I was responsible for the electricity and the light.', bucket: 'Task', why: '' },
      { text: 'I asked both to come to the same table and had each explain what they needed.', bucket: 'Action', why: '' },
      { text: 'Then I drew the plan on the floor with chalk.', bucket: 'Action', why: '' },
      { text: 'The stage was ready three hours before the beginning.', bucket: 'Result', why: '' },
      { text: 'The school\'s been using my drawing ever since.', bucket: 'Result', why: '' }
    ]
    }
  ],
  quiz: [
    { q: 'What does STAR stand for?', options: ['Start, Team, Aim, Risk', 'Situation, Task, Action, Result', 'Story, Time, Answer, Reason', 'Scope, Time, Agile, Resources'], answer: 1, explain: 'The A is the longest part.' },
    { q: 'Why "I" instead of "we"?', options: ['It sounds more confident', 'They want to know what you did, not the team', '"We" is wrong grammar', 'Teams don\'t count'], answer: 1, explain: 'You may praise the team in the result.' },
    { q: 'You\'ve never worked as a project manager. What do you use for stories?', options: ['Invented ones', 'None', 'Real situations from clubs, school, family, or other jobs', 'Stories from the newspaper'], answer: 2, explain: 'A school party has a budget, suppliers and a fixed date.' }
  ],
  project:
  {
    id: 'star-stories-p',
    title: 'Six stories',
    instructions: `<p>Collect your six stories, one line each to begin with.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Went wrong; conflict; convinced somebody', placeholder: '...', rows: 4 }, { label: '2. Too much to do; my own mistake; proud of', placeholder: '...', rows: 4 }, { label: '3. The best one in full, in STAR', placeholder: '...', rows: 4 }, { label: '4. Which two questions could each story answer?', placeholder: '...', rows: 4 }],
    checklist: ['All six are true', 'In my story it says "I" more often than "we"', 'I\'ve told one of them to somebody'],
    model: `<p><b>Went wrong:</b> caterer cancelled. <b>Conflict:</b> Lee and Omar about the shed. <b>Convinced:</b> neighbours about the building noise. <b>Too much:</b> exam and moving house in the same week. <b>Mistake:</b> kept quiet about being late. <b>Proud of:</b> the street table with 47 people.</p>
<p><b>In full:</b> Conflict about the shed. <i>S:</i> Both had promised the same shed for Saturday. <i>T:</i> I had to find a solution by Thursday. <i>A:</i> I asked each of them on their own what they needed it for. Lee needed a roof, Omar needed electricity. Then I suggested: tools under Mr Berg's carport, cooler in the shed. <i>R:</i> Both were satisfied, 20 minutes. Since then I ask "what for?" first.</p>
<p><b>Fits:</b> conflict, negotiation, listening, solving a problem without money.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
