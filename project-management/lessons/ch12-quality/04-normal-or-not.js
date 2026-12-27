window.LESSONS.push({
  id: 'normal-or-not',
  title: 'Normal or not?',
  summary: 'Control charts: when a value means something, and when it\'s only noise.',
  sections: [
    {
      heading: 'Every value goes up and down',
      html: `
<p>On Monday packing an order took 7 minutes, on Tuesday 9, on Wednesday 6. "What went wrong on Tuesday?" Nothing. Things vary. If you look for a reason for every up and down, you'll find a hundred wrong ones, and change things that were fine.</p>
<p>But when it takes 21 minutes one day, something is up. Where's the limit? This was the question that Walter Shewhart asked himself a hundred years ago in a telephone factory. His answer is the <b>control chart</b>.</p>
`
    },
    {
      heading: 'Middle and limits',
      html: `
<p>You take 20 values from normal days, and work out:</p>
<ul><li>the <b>average</b> (middle line),</li><li>the <b>spread</b> (standard deviation),</li><li>the <b>limits</b>: average plus and minus <b>three</b> times the spread.</li></ul>
<p>What lies within is <b>common cause</b>: noise, part of the process. What lies outside is a <b>special cause</b>: a signal. Go there and ask today.</p>
<p>The second signal is hidden within the limits: <b>eight points in a row on the same side of the middle line.</b> Then something has shifted, slowly and quietly.</p>
`
    },
    {
      heading: 'Two different treatments',
      html: `
<p><b>Signal:</b> look for the special cause. The till was broken, a new person was there. Deal with it, and the process is as before.</p>
<p><b>Noise that's too large:</b> if packing always takes 4 to 14 minutes and you need under 10, then no search for the culprit on Tuesday helps. You have to change the <b>process</b> itself: a better table, a list, a second person.</p>
<p>And don't confuse the limits with your wishes. The limits show what the process <b>can</b> do. The target says what you <b>want</b>.</p>
`,
      tip: 'Before you ask in the meeting "Why are we worse this week?", look at the last 20 weeks. In most cases, the honest answer is: we aren\'t.'
    }
  ],
  exercises: [
    {
      id: 'normal-or-not-1',
      title: 'Work out the limits',
      instructions: `<p>Twelve normal days, minutes per order. Work out the middle and the limits, and check today's two values.</p>`,
      kind: 'sheet',
      sheet: `Day | Minutes | . | . | .
1 | 7.2 | . | Average | .
2 | 8.1 | . | Spread | .
3 | 6.5 | . | Upper limit | .
4 | 7.9 | . | Lower limit | .
5 | 8.4 | . | . | .
6 | 7.0 | . | Today, morning | 9.4
7 | 6.8 | . | Signal? | .
8 | 7.7 | . | Today, evening | 11.8
9 | 8.8 | . | Signal? | .
10 | 7.1 | . | . | .
11 | 6.9 | . | . | .
12 | 7.6 | . | . | .
!format B2:B13 0.0
!format E2:E5 0.00
!width D 150
!input E2:E5
!input E8
!input E10`,
      goals: [
      { t: 'E2 and E3: average and standard deviation (STDEV)', f: function (s, h) { return (h.is('E2', '=AVERAGE(B2:B13)') && h.is('E3', '=STDEV(B2:B13)')); } },
      { t: 'E4 and E5: plus and minus three times the spread', f: function (s, h) { return (h.is('E4', '=AVERAGE(B2:B13)+3*STDEV(B2:B13)') && h.is('E5', '=AVERAGE(B2:B13)-3*STDEV(B2:B13)')); } },
      { t: 'E8 and E10: "yes" if the value is above the upper or below the lower limit, otherwise "no"', f: function (s, h) { return (h.is('E8', '=IF(OR(E7>E4,E7<E5),"yes","no")') && h.is('E10', '=IF(OR(E9>E4,E9<E5),"yes","no")')); } }
    ],
      ask: [
      { q: 'What do you do about the 9.4 minutes of this morning?', options: [['Nothing. It\'s noise', 'And in the evening you go there: 11.8 is a signal.'], ['Set a limit of 9 minutes', 'Limits are calculated, not wished for.'], ['Ask who packed', 'It\'s higher than average, but within what\'s normal.']], answer: 0 }
    ],
      hint: '<code>=IF(OR(E7&gt;$E$4,E7&lt;$E$5),"yes","no")</code>',
      solution: `E2: =AVERAGE(B2:B13)
E3: =STDEV(B2:B13)
E4: =E2+3*E3
E5: =E2-3*E3
E8: =IF(OR(E7>E4,E7<E5),"yes","no")
E10: =IF(OR(E9>E4,E9<E5),"yes","no")`
    },
    {
      id: 'normal-or-not-2',
      title: 'Praise and blame',
      instructions: `<p>After especially bad weeks, the boss gives the team a telling-off, and it gets better. After especially good weeks there's praise, and it gets worse. The boss concludes: telling off works, praise spoils people. What's going on?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'After an extreme value, a more normal one follows almost always, no matter what he does.', why: 'This is called regression to the mean. His telling-off has no effect. It only happens at the right moment.' },
      { text: 'The team is offended.', why: 'Perhaps by now. But that doesn\'t explain it.' },
      { text: 'He should praise even more.', why: 'Praise is good, but it isn\'t the cause here.' },
      { text: 'He\'s right, the numbers prove it.', why: 'Do they?' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What does a point outside the control limits mean?', options: ['The target was missed', 'Probably a special cause: go there and ask', 'The process is good', 'A mistake in the calculation'], answer: 1, explain: 'Within the limits it\'s noise.' },
    { q: 'All values lie between the limits, but customers find it too slow. What helps?', options: ['Looking for the culprit of the slowest day', 'Changing the process itself', 'Setting narrower limits', 'More measurements'], answer: 1, explain: 'The process can\'t do any better as it is.' },
    { q: 'Eight points in a row lie just above the middle line. What does that tell you?', options: ['Nothing, they\'re within the limits', 'Something has probably shifted', 'The chart is wrong', 'The team is getting tired'], answer: 1, explain: 'With pure chance, that would hardly ever happen.' }
  ],
  project:
  {
    id: 'normal-or-not-p',
    title: 'Your own chart',
    instructions: `<p>Measure something 15 to 20 times: the way to work, steps, minutes until you fall asleep.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The values', placeholder: '...', rows: 4 }, { label: '2. Average, spread, limits', placeholder: '...', rows: 4 }, { label: '3. Was there a signal? What was behind it?', placeholder: '...', rows: 4 }, { label: '4. If you\'d like to be better: do you have to look for a special cause or change the process?', placeholder: '...', rows: 4 }],
    checklist: ['At least 15 values', 'The limits are calculated', 'For values inside the limits, I didn\'t invent a reason'],
    model: `<p><b>Way to work, 18 days, minutes:</b> 31, 29, 34, 30, 33, 28, 32, 31, 35, 30, 29, 33, 52, 31, 30, 34, 32, 29.</p>
<p><b>Without the 52:</b> average 31.2, spread 2.0, limits 25 to 37.</p>
<p><b>Signal:</b> day 13, 52 minutes. A burst pipe on the main road. No reason to change anything.</p>
<p><b>Better?</b> If I'd like 25 minutes, then looking for culprits doesn't help. Other route or bicycle. I'll try the bicycle for two weeks.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
