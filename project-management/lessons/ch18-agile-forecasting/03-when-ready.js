window.LESSONS.push({
  id: 'when-ready',
  title: 'When will it be ready?',
  summary: 'Forecasting from past throughput.',
  sections: [
    {
      heading: 'Not an estimate, a drawing of lots',
      html: `
<p>"How long will the remaining 25 stories take?" You could estimate each one. Or you could let your own past answer:</p>
<p>In the last weeks, you finished <b>3, 5, 2, 6, 0, 4, 3, 5</b> stories. Now draw lots: a week at random out of these eight, then another, until 25 are together. How many weeks did you need? 7. Again: 6. Again: 9. Do that five thousand times, and you've got a picture of what's possible. This is a <b>Monte Carlo simulation</b>, like in Lesson 6.6, only that you didn't have to estimate anything.</p>
`
    },
    {
      heading: 'How to say it',
      html: `
<p>> "With 50% probability we'll be finished in 7 weeks, with 85% in 9."</p>
<ul><li><b>50%</b> is a coin toss. Good for internal plans, bad for a promise.</li><li><b>85%</b> is common for a commitment to others.</li><li><b>100%</b> doesn't exist.</li></ul>
<p>And you can turn the question round: "It's 8 weeks until the festival. How many stories will be finished by then, with 85%?" This is often more useful, because then you talk about <b>what</b> and not about <b>whether</b>.</p>
`
    },
    {
      heading: 'What it depends on',
      html: `
<ul><li><b>The past is like the future.</b> New team, other work? Then the data are worth nothing. Use only weeks from a comparable time.</li><li><b>The scope grows.</b> Experience shows that something's always added. Calculate with 25 + 20%.</li><li><b>Stories of similar size.</b> They don't have to be exactly equal. As long as you split large ones, it averages out.</li><li><b>Fresh every week.</b> A forecast is like the weather report: the one from last month helps nobody.</li></ul>
`,
      tip: 'Leave the week with 0 in the data! It happened, and it\'ll happen again. Whoever throws out the bad weeks gets a beautiful date and an ugly month of May.'
    }
  ],
  exercises: [
    {
      id: 'when-ready-1',
      title: 'Rosa wants one date',
      instructions: `<p>"I don't want percentages. I want a date." It's 1 March. The forecast: 50% on 19 April, 85% on 3 May. What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"That can\'t be said in agile work."', why: 'It can. You\'ve just done it.' },
      { text: '"19 April."', why: 'Every second time you\'ll be wrong.' },
      { text: '"Plan with 3 May. In 85 out of 100 cases, it\'ll be ready by then. Every Friday I\'ll tell you whether that still holds."', why: 'One date, honest, with a next conversation.' },
      { text: '"Sometime between April and May."', why: 'She can\'t print anything on a poster with that.' }
    ],
      answer: 2
    },
    {
      id: 'when-ready-2',
      title: 'By the festival',
      instructions: `<p>There are 8 weeks left. How many stories will you manage? Calculate the average per week, the careful value (the average minus one), and what each gives in 8 weeks.</p>`,
      kind: 'sheet',
      sheet: `Week | Finished
1 | 3
2 | 5
3 | 2
4 | 6
5 | 0
6 | 4
7 | 3
8 | 5
.
Average per week | .
Careful | .
.
Weeks left | 8
Probably finished | .
Fairly sure | .
!format B11:B12 0.0
!width A 200
!input B11:B12 B15:B16`,
      goals: [
      { t: 'B11: the average. B12: one less', f: function (s, h) { return (h.is('B11', '=AVERAGE(B2:B9)') && Math.abs(h.v('B12') - 2.5) < 1e-9); } },
      { t: 'B15 and B16: times 8 weeks', f: function (s, h) { return (h.v('B15') === 28 && h.v('B16') === 20); } }
    ],
      ask: [
      { q: 'In the backlog for the festival there are 27 stories. What do you tell Rosa?', options: [['"It won\'t work"', '20 things that work make a good festival.'], ['"We\'ll manage it, it\'s 28"', 'On average. So it goes wrong about every second time.'], ['"I\'m fairly sure of the first 20. Which ones do they have to be?"', 'Now the order decides, and not luck.']], answer: 2 }
    ],
      solution: `B11: =AVERAGE(B2:B9)
B12: =B11-1
B15: =B11*B14
B16: =B12*B14`
    }
  ],
  quiz: [
    { q: 'What does a throughput forecast need?', options: ['An estimate of every story', 'The number of finished items in past weeks, and the number that are left', 'An expert', 'The points of another team'], answer: 1, explain: 'Your own past provides the data.' },
    { q: 'Which probability is suitable for a promise to others?', options: ['50%', 'About 85%', '100%', 'It doesn\'t matter'], answer: 1, explain: '50% is a coin toss, and 100% doesn\'t exist.' },
    { q: 'One of the eight past weeks was a 0, because everybody was ill. What do you do?', options: ['Leave it out, it was an exception', 'Leave it in', 'Replace it with the average', 'Count it twice'], answer: 1, explain: 'Things like that happen again.' }
  ],
  project:
  {
    id: 'when-ready-p',
    title: 'A forecast for yourself',
    instructions: `<p>Use something real from your own work or everyday life.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Your last eight weeks: how many of something did you finish?', placeholder: '...', rows: 4 }, { label: '2. How many are left?', placeholder: '...', rows: 4 }, { label: '3. Throw a dice (or draw slips) ten times: how many weeks each time?', placeholder: '...', rows: 4 }, { label: '4. The sentence with 50% and with 80%', placeholder: '...', rows: 4 }],
    checklist: ['The bad week is still in there', 'I really drew ten times', 'My sentence contains a probability and a date'],
    model: `<p><b>Chapters of this course per week:</b> 2, 1, 3, 0, 2, 1, 2, 1. <b>Left:</b> 10.</p>
<p><b>Ten draws (weeks):</b> 6, 7, 7, 5, 8, 6, 9, 7, 6, 8.</p>
<p><b>Sorted:</b> 5, 6, 6, 6, 7, 7, 7, 8, 8, 9. Half are at 7 or below, and eight or more of ten are at 8 or below.</p>
<p><b>Sentence:</b> "With 50% I'll be finished in 7 weeks, with 80% in 8. So before Easter, probably."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
