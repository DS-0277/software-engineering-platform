window.LESSONS.push({
  id: 'daily-scrum',
  title: 'The daily scrum',
  summary: 'A plan for today, not a report.',
  sections: [
    {
      heading: 'Fifteen minutes among Developers',
      html: `
<p>Every day, same time, same place, 15 minutes at most. The Developers look at one question: <b>Are we still on the way to the Sprint Goal, and what's our plan until tomorrow?</b></p>
<p>It's a meeting <i>of</i> the Developers <i>for</i> the Developers. No report to the boss. The older version of the guide suggested three questions (What did I do? What will I do? What's in my way?). They're no longer in it, because in many teams they turned into reading out lists.</p>
`
    },
    {
      heading: 'Along the board, not along the people',
      html: `
<p>A simple change helps a lot of teams: don't ask <i>person</i> after person, but go through the <i>work</i>, from the right (almost finished) to the left:</p>
<ul><li>What does this one need to be <b>finished today</b>? Who helps?</li><li>What hasn't moved since yesterday?</li><li>Is there anything we're not seeing?</li></ul>
<p>It keeps the talk on the goal, and nobody has to prove that they were busy.</p>
`,
      tip: 'If you\'re the Scrum Master or the boss: stand so that nobody can look at you, a little to the side. Sounds silly, works at once.'
    }
  ],
  exercises: [
    {
      id: 'daily-scrum-1',
      title: 'Now or straight afterwards?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['In the daily', 'Afterwards'],
      items: [
      { text: '"I\'ve been stuck since yesterday"', bucket: 'In the daily', why: '' },
      { text: '"If we leave out the cancellation, we\'ll make it"', bucket: 'In the daily', why: '' },
      { text: '"Who can test the message today?"', bucket: 'In the daily', why: '' },
      { text: 'How exactly the table in the database is called', bucket: 'Afterwards', why: '' },
      { text: 'A complaint about the coffee', bucket: 'Afterwards', why: '' },
      { text: 'A long explanation of the bank\'s test for Noor', bucket: 'Afterwards', why: '' }
    ]
    },
    {
      id: 'daily-scrum-2',
      title: 'The boss is listening',
      instructions: `<p>Rosa would like to come to the Daily Scrum every day, "just to hear how it's going". Since then, nobody has said that they're stuck. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Forbid it.', why: 'It\'s her company.' },
      { text: 'Talk to her: "Since you\'ve been there, I\'ve heard no more problems. Look at the board whenever you like, and on Fridays you\'ll get the truth from me in five lines."', why: 'You take her need seriously and protect the openness.' },
      { text: 'Hold a second, secret daily.', why: 'That\'s the end of transparency.' },
      { text: 'Nothing, she\'ll lose interest.', why: 'Until then you\'re flying blind.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'Who\'s the Daily Scrum for?', options: ['For the Product Owner', 'For the boss', 'For the Developers', 'For the Scrum Master'], answer: 2, explain: 'They plan their next day.' },
    { q: 'How long does it last at most?', options: ['5 minutes', '15 minutes', '30 minutes', 'As long as necessary'], answer: 1, explain: 'No matter how large the team is.' },
    { q: '"Almost finished", for the third day. What do you ask?', options: ['"Why isn\'t it finished?"', '"What\'s missing, and what would help?"', '"How many percent?"', 'Nothing'], answer: 1, explain: 'That way, somebody can say that they\'re stuck.' }
  ],
  project:
  {
    id: 'daily-scrum-p',
    title: 'Your daily',
    instructions: `<p>For a team of yours (or your family in a week full of appointments):</p>`,
    kind: 'decision',
    prompts: [{ label: '1. When and where, for how long?', placeholder: '...', rows: 4 }, { label: '2. The one question it\'s about', placeholder: '...', rows: 4 }, { label: '3. What do you look at while you talk? (a board, a list on the fridge)', placeholder: '...', rows: 4 }, { label: '4. How do you stop discussions kindly?', placeholder: '...', rows: 4 }],
    checklist: ['It fits into 15 minutes', 'It\'s about the goal, not about who was busy', 'It works without me too'],
    model: `<p><b>Family, the week before the holidays.</b> Every evening at 18:45, right after dinner, five minutes, in front of the fridge.</p>
<p><b>Question:</b> "Are we ready to leave on Saturday at eight, and what comes next?"</p>
<p><b>We look at:</b> a list with three columns.</p>
<p><b>Discussions:</b> "Kitchen table, afterwards, only the two of you."</p>
<p><b>Without me:</b> On Wednesday I was working. My daughter did it. It took three minutes.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
