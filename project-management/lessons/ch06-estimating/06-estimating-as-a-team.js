window.LESSONS.push({
  id: 'estimating-as-a-team',
  title: 'Estimating as a team',
  summary: 'Relative size and planning poker: why comparing is easier than counting.',
  sections: [
    {
      heading: 'Which one is larger?',
      html: `
<p>How heavy is an elephant? Most people are off by thousands of kilos. Which is heavier, an elephant or a cow? Everybody is right.</p>
<p>People <b>compare</b> much better than they measure. Agile teams use this. They don't ask "How many hours?" but "Is it larger or smaller than the plant list?" The plant list gets 3 points, as a yardstick. Ordering is clearly larger: 8. A new colour for the button: 1.</p>
<p>These <b>story points</b> are not hours and not days. They stand for size: how much there is to do, how complicated it is, and how much is unknown. How many points the team manages in a round only shows after a few rounds (Chapter 18). Only then do points turn into dates.</p>
`
    },
    {
      heading: 'Planning poker',
      html: `
<ol><li>Somebody explains what it's about, and everybody asks questions.</li><li>Each person chooses a card, face down: 1, 2, 3, 5, 8, 13, 20.</li><li><b>All turn over their cards at the same time.</b></li><li>The highest and the lowest explain. Nobody defends themselves.</li><li>Play again, until you are close.</li></ol>
<p>Why at the same time? So that nobody hangs on to the first number. Why gaps between the numbers? Because nobody can tell the difference between 12 and 13. Why do the outer ones speak? Because <b>they know something that the others don't.</b> Perhaps Mina says 13 because the card reader has no interface. Perhaps the 2 comes from somebody who built exactly that last year.</p>
`
    },
    {
      heading: 'The number is the by-product',
      html: `
<p>After ten minutes you have a number. More important is what happened on the way: four people now have the same picture of the work, and somebody has said "Wait, what about the old orders?" If a team only wants to get the number over with, it has missed the best part.</p>
`,
      tip: 'If the team takes longer than ten minutes for one card, the card is too large or too unclear. Put it aside, and find out what\'s missing.'
    }
  ],
  exercises: [
    {
      id: 'estimating-as-a-team-1',
      title: 'Who has the card for what?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Speaks first', 'Listens first'],
      items: [
      { text: 'The person with the highest card', bucket: 'Speaks first', why: '' },
      { text: 'The person with the lowest card', bucket: 'Speaks first', why: '' },
      { text: 'The three with the same card in the middle', bucket: 'Listens first', why: '' },
      { text: 'The project manager', bucket: 'Listens first', why: '' },
      { text: 'The sponsor, who happens to be visiting', bucket: 'Listens first', why: '' }
    ]
    },
    {
      id: 'estimating-as-a-team-2',
      title: '3, 5, 5, 13',
      instructions: `<p>Four people turn over their cards: 3, 5, 5 and 13. What do you do as the leader?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Take the 5, that\'s the majority.', why: 'The majority may simply not know something.' },
      { text: 'Ask the 13 and the 3 to explain, then play again.', why: 'Now the team learns why the old orders are a problem, or that somebody has a trick.' },
      { text: 'Ask the 13 to be a little more optimistic.', why: 'Next time, nobody will show a 13 any more.' },
      { text: 'Take the average: 6.5.', why: 'You would throw away exactly what the 13 knows.' }
    ],
      answer: 1
    },
    {
      id: 'estimating-as-a-team-3',
      title: 'Sort by size',
      instructions: `<p>Give points to six pieces of the app. The yardstick is <b>P1, the plant list: 3 points</b>. Compare with it, don't count hours.</p>
<ul><li><b>P2, change the colour of a button:</b> a quarter of an hour.</li><li><b>P3, ordering:</b> clearly more than the list, several steps, the total must be right.</li><li><b>P4, cancel an order:</b> about as much as the list.</li><li><b>P5, connect the till system:</b> nobody knows how, and there is no description.</li></ul>`,
      kind: 'board',
      cards: `P1 | Plant list with photos | story | 3 | Backlog
P2 | New colour for a button | task | - | Backlog
P3 | Order several plants | story | - | Backlog
P4 | Cancel an order | story | - | Backlog
P5 | Connect the till system | story | - | Backlog`,
      view: 'backlog', can: ['points', 'edit'],
      goals: [
      { t: 'The button is the smallest piece (1)', f: function (s, h) { return (h.card('P2').points === 1); } },
      { t: 'Ordering is clearly larger than the list (5 or 8)', f: function (s, h) { return ([5, 8].includes(h.card('P3').points)); } },
      { t: 'Cancelling is about as large as the list (2, 3 or 5)', f: function (s, h) { return ([2, 3, 5].includes(h.card('P4').points)); } },
      { t: 'The unknown is the largest (13 or 20)', f: function (s, h) { return ([13, 20].includes(h.card('P5').points)); } }
    ],
      ask: [
      { q: 'What is the best thing to do with P5?', options: [['Write down 20 and hope', '20 only says: we don\'t know.'], ['Start with it, to have it over with', 'You don\'t know how large it is. It may eat up three months.'], ['Give somebody two days to find out how the till system can be connected, then estimate again', 'That is called a <i>spike</i>. Lesson 22.4 is about it.']], answer: 2 }
    ],
      hint: 'Click a card to give it points.',
      solution: `points P2 1
points P3 8
points P4 3
points P5 20`
    }
  ],
  quiz: [
    { q: 'Why do all turn over their cards at the same time?', options: ['It\'s faster', 'Because it\'s more fun', 'So that nobody adjusts to the first number', 'So that nobody can cheat'], answer: 2, explain: 'The first number spoken aloud is an anchor.' },
    { q: 'What do story points measure?', options: ['Hours', 'Value', 'Size compared with other work: amount, difficulty, uncertainty', 'How good the team is'], answer: 2, explain: 'That\'s why points of two teams can\'t be compared.' },
    { q: 'What is the best result of planning poker?', options: ['An exact number', 'A shared understanding of the work', 'A list of who is fastest', 'An agreement in the first round, always'], answer: 1, explain: 'The number is useful. The conversation is the reason for it.' }
  ],
  project:
  {
    id: 'estimating-as-a-team-p',
    title: 'Planning poker at home',
    instructions: `<p>Find two or three people: family, friends, colleagues. Take six pieces of housework or work, and estimate them together. Use playing cards or pieces of paper.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Your yardstick and its points', placeholder: '...', rows: 4 }, { label: '2. The six pieces with the first and the last round', placeholder: '...', rows: 4 }, { label: '3. Where were you furthest apart, and why?', placeholder: '...', rows: 4 }, { label: '4. What did you find out that has nothing to do with the number?', placeholder: '...', rows: 4 }],
    checklist: ['Everybody turned over their cards at the same time', 'The highest and the lowest explained', 'We compared with the yardstick, not with hours', 'I didn\'t push anybody towards my number'],
    model: `<p><b>Yardstick:</b> washing up = 2.</p>
<p><b>Cleaning windows:</b> first 3, 8, 13, then 8, 8, 8. <b>Sorting the cellar:</b> 13, 13, 20, then 20. <b>Changing beds:</b> 2, 2, 3, then 2. <b>Mowing the lawn:</b> 3, 3, 5, then 3. <b>Taxes:</b> 5, 13, 20, then 13. <b>Baking a cake:</b> 1, 3, 3, then 3.</p>
<p><b>Furthest apart:</b> windows. My daughter had 3 because she only thought of the inside. My husband knew that the ladder is broken.</p>
<p><b>Found out:</b> nobody knew that the ladder is broken.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
