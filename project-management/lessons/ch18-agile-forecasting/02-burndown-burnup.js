window.LESSONS.push({
  id: 'burndown-burnup',
  title: 'Burndown and burnup',
  summary: 'What each shows, and what it hides.',
  sections: [
    {
      heading: 'Two pictures of the same thing',
      html: `
<p>A <b>burndown</b> shows what's <b>left</b>. It begins at the top and should reach zero at the end. Simple and quickly understood, but it has a blind spot: if the line goes flat, you don't know why. Did nobody finish anything? Or did somebody finish 8 points and somebody else add 8?</p>
<p>A <b>burnup</b> has <b>two lines</b>: what's <b>finished</b> (rising), and what's there <b>altogether</b> (the scope). If somebody adds something, the upper line jumps. Now you see both: how fast you are, <i>and</i> how fast the goal is running away.</p>
`
    },
    {
      heading: 'Reading them',
      html: `
<ul><li><b>Flat, then a cliff on the last day:</b> things were only closed at the end. Stories too large, or testing too late.</li><li><b>Below the ideal line the whole time:</b> wonderful, or somebody planned too little.</li><li><b>Never reaches zero:</b> too much was planned. Once is normal, five times isn't.</li><li><b>Burnup: the lines run in parallel:</b> you work and work, and the end stays equally far away.</li></ul>
`
    },
    {
      heading: 'Which one for whom?',
      html: `
<p>For the team within a sprint, a burndown is enough, or simply the board. For a release over several sprints, and for everybody outside the team, take the <b>burnup</b>. It answers the question that always comes: "You've been working for eight weeks. Why isn't it ending?"</p>
`,
      tip: 'Write on the chart by hand what happened: "Lee ill", "+13 for paying". A chart with three small notes replaces a page of report.'
    }
  ],
  exercises: [
    {
      id: 'burndown-burnup-1',
      title: 'Draw it yourself',
      instructions: `<p>Six sprints. Calculate what's finished altogether, and what's still left. Then make the burnup: finished and scope as two lines.</p>`,
      kind: 'sheet',
      sheet: `Sprint | Finished in it | Scope | Finished altogether | Still left
1 | 8 | 80 | . | .
2 | 14 | 80 | . | .
3 | 13 | 93 | . | .
4 | 17 | 93 | . | .
5 | 21 | 106 | . | .
6 | 18 | 106 | . | .
!width B 130
!width C 90
!width D 170
!width E 110
!input D2:E7`,
      goals: [
      { t: 'Column D: the running total', f: function (s, h) { return ([2,3,4,5,6,7].every((r, i) => h.v('D' + r) === [8,22,35,52,73,91][i])); } },
      { t: 'Column E: scope minus finished altogether', f: function (s, h) { return ([2,3,4,5,6,7].every(r => h.is('E' + r, '=C' + r + '-D' + r))); } }
    ],
      ask: [
      { q: 'From sprint 1 to sprint 6, "still left" fell from 72 to 15. How much was finished in this time (sprints 2 to 6)?', options: [['26', 'That\'s what was added.'], ['57', 'That\'s the difference in what\'s left. But the scope grew.'], ['83. The scope grew by 26 at the same time', 'The burndown alone would have hidden this. Whoever only looks at it thinks that the team is slower than it is.']], answer: 2 }
    ],
      hint: '<code>=SUM($B$2:B2)</code>',
      solution: `D2: =SUM($B$2:B2)
fill D2 to D3:D7
E2: =C2-D2
fill E2 to E3:E7`
    },
    {
      id: 'burndown-burnup-2',
      title: 'The flat line',
      instructions: `<p>For four days, the sprint burndown has been completely flat. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Add the values by hand, so that it looks better.', why: 'Then you\'ve got a pretty picture of a problem.' },
      { text: 'Go to the board with the team: "What\'s in progress, and what would we need to finish one of these today?"', why: 'The chart asks the question. The answer\'s on the board.' },
      { text: 'Wait, it\'ll certainly drop at the end.', why: 'Perhaps. Or it won\'t.' },
      { text: 'Ask who\'s the slowest.', why: 'Then next time there\'ll be a nice straight line, and it\'ll be made up.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What does a burnup show that a burndown doesn\'t?', options: ['How fast people are working', 'How the scope changes', 'The cost', 'The mood'], answer: 1, explain: 'It has two lines.' },
    { q: 'A burndown is flat for days. What does it mean?', options: ['Nobody\'s working', 'You can\'t tell from it: either nothing was finished, or as much was added as was finished', 'The sprint is over', 'The scope was reduced'], answer: 1, explain: 'That\'s its blind spot.' },
    { q: 'In the burnup, both lines rise in parallel. What does it mean?', options: ['It\'ll be finished on time', 'As much is being added as is being finished; the end doesn\'t get any closer', 'The team\'s too slow', 'The chart\'s wrong'], answer: 1, explain: 'Talk about the scope, not about speed.' }
  ],
  project:
  {
    id: 'burndown-burnup-p',
    title: 'A burnup for yourself',
    instructions: `<p>Draw a burnup for something of yours (studying, renovating, saving).</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What\'s the scope, and in which unit?', placeholder: '...', rows: 4 }, { label: '2. The last four to six points in time: finished, scope', placeholder: '...', rows: 4 }, { label: '3. Did the scope grow? What was added?', placeholder: '...', rows: 4 }, { label: '4. What do you see now that you didn\'t see before?', placeholder: '...', rows: 4 }],
    checklist: ['There are two lines', 'I wrote down when the scope jumped', 'I drew a conclusion'],
    model: `<p><b>Renovating the kitchen, tasks.</b> Scope: 12, 12, 15, 19. Finished: 2, 5, 8, 11.</p>
<p><b>Added:</b> the plug behind the fridge, the wall behind the old cupboard, the ceiling ("since we're at it").</p>
<p><b>What I see:</b> I manage three tasks per weekend. That's good! But at each of the last two, three to four were added. So the end is <i>further away</i> than at the beginning. The ceiling's coming off the list again.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
