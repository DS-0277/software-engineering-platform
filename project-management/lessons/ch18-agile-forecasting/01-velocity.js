window.LESSONS.push({
  id: 'velocity',
  title: 'Velocity',
  summary: 'Using it to plan, never to compare teams.',
  sections: [
    {
      heading: 'Yesterday\'s weather',
      html: `
<p><b>Velocity</b> is the number of points that a team <i>finished</i> in a sprint. Not the ones begun, not the ones nearly finished. After three to five sprints you see roughly how much fits in:</p>
<p>> 17, 21, 18, 12, 19. So probably <b>about 17 to 19</b> next time.</p>
<p>This is called <i>yesterday's weather</i>: the best simple forecast for tomorrow is that it'll be like today. You don't need more than that for the next planning.</p>
`
    },
    {
      heading: 'What it depends on',
      html: `
<p>The number jumps, and that's normal: holidays, a new colleague, a nasty bug, a story that was larger than it looked. Look at the <b>range</b>, not at the last value.</p>
<p>It also changes when the <b>ruler</b> changes: if the team estimates more generously from May on, velocity rises, and nothing has become faster.</p>
`
    },
    {
      heading: 'What velocity isn\'t',
      html: `
<ul><li><b>No performance rating.</b> Nobody can say whether 20 is much.</li><li><b>No comparison</b> between teams. Every team has its own ruler (Lesson 16.6).</li><li><b>No target.</b> As soon as "25 by summer" is demanded, there'll be 25. The stories will be the same ones, with higher numbers on them.</li></ul>
`,
      tip: 'When somebody demands "more velocity", ask what they want to have more of. More orders? Fewer errors? Then measure that.'
    }
  ],
  exercises: [
    {
      id: 'velocity-1',
      title: 'The next sprint',
      instructions: `<p>Eight sprints. Work out the average of the last five, the lowest and the highest value, and plan carefully with the lowest of the last five.</p>`,
      kind: 'sheet',
      sheet: `Sprint | Finished points
1 | 8
2 | 14
3 | 13
4 | 17
5 | 21
6 | 18
7 | 12
8 | 19
.
Average of the last five | .
Lowest of the last five | .
Highest of the last five | .
!format B11 0.0
!width A 230
!width B 150
!input B11:B13`,
      goals: [
      { t: 'B11: the average of the last five', f: function (s, h) { return (h.is('B11', '=AVERAGE(B5:B9)')); } },
      { t: 'B12 and B13: lowest and highest', f: function (s, h) { return (h.is('B12', '=MIN(B5:B9)') && h.is('B13', '=MAX(B5:B9)')); } }
    ],
      ask: [
      { q: 'Why not the average of all eight?', options: [['It\'d be easier', 'It would. But is it right?'], ['The first sprints were still for getting started. The recent ones say more about the next one', 'At least three, at most the last five to eight.'], ['Because it\'s lower', 'That isn\'t a reason. A reason would be that it\'s no longer true.']], answer: 1 }
    ],
      solution: `B11: =AVERAGE(B5:B9)
B12: =MIN(B5:B9)
B13: =MAX(B5:B9)`
    },
    {
      id: 'velocity-2',
      title: 'Lee\'s on holiday',
      instructions: `<p>The last sprints: 18, 20, 19 points with four people. In the next sprint, Lee is away the whole time. How much do you plan?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '19 divided by 4 is what each person has to manage: so 4.75 each.', why: 'Points don\'t belong to individual people.' },
      { text: 'Nothing, wait for Lee.', why: 'The customers aren\'t on holiday.' },
      { text: '19 as usual, the others will make up for it.', why: 'At the cost of the goal or the evenings.' },
      { text: 'About 14, and a goal that also works with 12.', why: 'Three quarters, and a bit of caution.' }
    ],
      answer: 3
    }
  ],
  quiz: [
    { q: 'What counts towards velocity?', options: ['All the points begun', 'Only points of items that are finished', 'Points times people', 'Points minus bugs'], answer: 1, explain: 'Not finished counts as 0.' },
    { q: 'Velocity rises from 20 to 30 after a manager demanded this. What\'s the most likely explanation?', options: ['The team works 50% faster', 'The same stories are now getting higher numbers', 'The sprint has become longer', 'The weather'], answer: 1, explain: 'The ruler has been stretched.' },
    { q: 'What\'s the best use of velocity?', options: ['Comparing teams', 'Paying bonuses', 'The team uses it to estimate how much fits into its next sprint', 'For the annual report'], answer: 2, explain: 'Yesterday\'s weather, for its own planning.' }
  ],
  project:
  {
    id: 'velocity-p',
    title: 'Yesterday\'s weather for you',
    instructions: `<p>Use something real from your own work or everyday life.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. For something you do weekly (pages, kilometres, tasks), the last six values', placeholder: '...', rows: 4 }, { label: '2. Average, lowest, highest', placeholder: '...', rows: 4 }, { label: '3. What do you plan for next week?', placeholder: '...', rows: 4 }, { label: '4. What would happen if somebody rewarded you for this number?', placeholder: '...', rows: 4 }],
    checklist: ['Real values, not good intentions', 'I plan nearer to the average than to the maximum', 'I found a trick with which I could cheat the number'],
    model: `<p><b>Kilometres run per week:</b> 12, 18, 0, 15, 21, 14.</p>
<p><b>Average</b> 13.3, lowest 0 (a cold), highest 21.</p>
<p><b>Plan:</b> 14. Not 21, only because that week was so lovely.</p>
<p><b>Reward:</b> I'd leave my phone on while cycling. After a month I'd be a champion.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
