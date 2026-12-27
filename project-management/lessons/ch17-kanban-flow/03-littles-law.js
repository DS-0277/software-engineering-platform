window.LESSONS.push({
  id: 'littles-law',
  title: 'Little\'s law',
  summary: 'Work, speed and waiting time.',
  sections: [
    {
      heading: 'A queue at the baker\'s',
      html: `
<p>Twelve people are standing in the queue, and the baker serves three a minute. How long will you wait? Four minutes. You've just used <b>Little's law</b>. John Little proved in 1961 that it holds for almost all queues:</p>
<p>> <b>Average time = number in progress ÷ finished per unit of time</b> > 12 cards in progress ÷ 3 finished per week = <b>4 weeks</b> per card</p>
<p>It applies to customers, letters, beds in a hospital, and cards on a board.</p>
`
    },
    {
      heading: 'What it means for you',
      html: `
<p>If you want things to be finished <b>faster</b>, there are only two levers: <b>finish more per week</b> (difficult, expensive, slow) or <b>have less in progress</b> (free, from tomorrow).</p>
<p>That's a surprise for many: <i>twelve cards in progress mean four weeks, six cards mean two weeks.</i> Nobody works faster for it.</p>
<p>It also answers the question of a new customer: "If I hand something in today, when will I get it?" Not "when it's its turn", but: <i>currently 8 in front of it, 4 per week, so in about two weeks.</i></p>
`
    },
    {
      heading: 'When does it apply?',
      html: `
<p>It's about <b>averages</b> over a longer time, and only if roughly as much goes in as comes out, and nothing gets lost along the way. If you begin five new things every week and finish three, then the queue grows, and with it the time. Without end.</p>
<p>And: it says nothing about a <i>single</i> card. One can be finished in a day, another in seven weeks. For that you need the next lesson.</p>
`,
      tip: 'The best answer to "Can\'t you begin with my thing straight away?" is a number: "At the moment each thing takes four weeks, because twelve are in progress. If I take yours as the thirteenth, all of them take longer, yours as well."'
    }
  ],
  exercises: [
    {
      id: 'littles-law-1',
      title: 'How long does it take?',
      instructions: `<p>Four teams. Calculate the average time in weeks. Then: how many may Team Photo have in progress so that a card takes only 1 week?</p>`,
      kind: 'sheet',
      sheet: `Team | In progress | Finished per week | Weeks per card
Texts | 6 | 6 | .
Photos | 20 | 5 | .
App | 9 | 3 | .
Repairs | 4 | 8 | .
.
Photos: in progress for 1 week | . | |
!format D2:D5 0.0
!width A 240
!width B 130
!width C 170
!width D 150
!input D2:D5 B7`,
      goals: [
      { t: 'Column D: in progress divided by finished per week', f: function (s, h) { return ([2,3,4,5].every(r => h.is('D' + r, '=B' + r + '/C' + r))); } },
      { t: 'B7: the number for one week', f: function (s, h) { return (h.v('B7') === 5); } }
    ],
      ask: [
      { q: 'The photo team says: "We need two more photographers." What do you look at first?', options: [['The price of photographers', 'Perhaps you don\'t need any.'], ['That 20 are begun and only 5 a week get finished. With 5 to 7 in progress, a photo would take about a week, with the same people', 'First less in progress. Then you\'ll see whether the 5 per week are enough.'], ['Whether they work hard enough', 'They\'re finishing 5 a week. The other 15 are in the queue.']], answer: 1 }
    ],
      solution: `D2: =B2/C2
fill D2 to D3:D5
B7: =C3*1`
    },
    {
      id: 'littles-law-2',
      title: 'Rosa wants everything faster',
      instructions: `<p>15 cards in progress, 5 finished per week: three weeks each. Rosa: "I want one week." What do you suggest?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"We\'ll try harder."', why: 'That lasts four days.' },
      { text: '"Then we need three times as many people."', why: 'Expensive, and after three months perhaps right.' },
      { text: '"Then at most 5 may be in progress at the same time. Which ten do we put back?"', why: 'The question she has to answer. It costs nothing but a decision.' },
      { text: '"That\'s not possible."', why: 'It is possible.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: '18 cards in progress, 6 finished per week. How long does a card take on average?', options: ['6 weeks', '3 weeks', '108 days', '1 week'], answer: 1, explain: '18 ÷ 6.' },
    { q: 'Which is the quickest and cheapest way of shortening the time per card?', options: ['Hire more people', 'Overtime', 'Have less in progress at the same time', 'Better tools'], answer: 2, explain: 'It works from tomorrow.' },
    { q: 'Five new things a week come in, three are finished. What happens?', options: ['After a while it settles down', 'The queue and the waiting time keep growing', 'Nothing, it\'s an average', 'They work faster'], answer: 1, explain: 'More goes in than comes out.' }
  ],
  project:
  {
    id: 'littles-law-p',
    title: 'Little\'s law in your life',
    instructions: `<p>Find a queue (books by the bed, repairs, e-mails, laundry).</p>`,
    kind: 'decision',
    prompts: [{ label: '1. How many are "in progress"?', placeholder: '...', rows: 4 }, { label: '2. How many do you finish per week, honestly?', placeholder: '...', rows: 4 }, { label: '3. So how long does one wait on average?', placeholder: '...', rows: 4 }, { label: '4. What do you change: more per week, or fewer in progress?', placeholder: '...', rows: 4 }],
    checklist: ['My numbers are counted, not wished for', 'I calculated', 'I chose the cheaper lever'],
    model: `<p><b>Books by the bed:</b> 14 begun. Finished: one every two weeks, so 0.5 per week.</p>
<p>14 ÷ 0.5 = <b>28 weeks</b> per book. No wonder I never know who the murderer was.</p>
<p><b>Change:</b> I'm not going to read faster. Two books by the bed, one serious and one not. The other twelve go back onto the shelf. New: 2 ÷ 0.5 = 4 weeks.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
