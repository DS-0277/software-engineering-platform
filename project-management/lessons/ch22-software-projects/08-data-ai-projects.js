window.LESSONS.push({
  id: 'data-ai-projects',
  title: 'Data and AI projects',
  summary: 'Uncertain results, data work and stopping points.',
  sections: [
    {
      heading: 'Nobody knows whether it\'ll work',
      html: `
<p>"The app should predict how many ferns we'll sell next week." With a list, you know: it can be built. Here, you don't. Perhaps the forecast will be good. Perhaps it'll be no better than Omar's gut feeling. <b>You'll only know once you've tried.</b></p>
<p>That's the difference: the <i>result</i> is uncertain, not just the time. What helps:</p>
<ul><li><b>A yardstick beforehand:</b> what's good enough? <i>"On average off by less than 5 ferns."</i></li><li><b>A simple comparison</b> (<i>baseline</i>): how good is "the same as last week"? What isn't better than that isn't worth anything.</li><li><b>Stopping points:</b> after two weeks, look. Continue, change or stop.</li><li><b>Most of the time goes into the data.</b> Finding, cleaning, understanding. People often say 80%. The exact number isn't important, but it's always more than you think.</li></ul>
`
    },
    {
      heading: 'Wrong in a different way',
      html: `
<p>Ordinary software does the same thing every time. An AI model is <b>right in most cases, and sometimes wrong, and sounds just as confident</b>. So you need answers to:</p>
<ul><li>What does a mistake cost? (Wrong plant suggested: nothing. Wrong dose of plant protection: a lot.)</li><li>Who looks over it before it does something?</li><li>How do we notice that it's getting worse, for example because summer comes?</li><li>Does it treat everybody fairly?</li></ul>
`
    },
    {
      heading: 'What you need to agree with the sponsor',
      html: `
<p>Not "In May we'll have a forecast", but: <b>"In three weeks we'll know whether it can be done, for $3,000 at most. If it's not better than Omar, we'll stop."</b> Someone who's agreed to that won't be disappointed by a no.</p>
<p>How models are built and checked is the subject of the <i>Data Science</i> course. Here it's enough that you ask the right questions.</p>
`,
      tip: 'Before you begin, have somebody do it by hand for a week (or pretend to be the AI). If nobody uses the result then, no model in the world will help.'
    }
  ],
  exercises: [
    {
      id: 'data-ai-projects-1',
      title: '95%!',
      instructions: `<p>The team proudly reports: "The model detects sick plants with 95% accuracy!" Of 100 plants, 5 are sick. What do you ask?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Can we get to 99%?"', why: 'Of what?' },
      { text: '"What does it cost?"', why: 'Important. But first the other one.' },
      { text: '"When can we start?"', why: 'Wait a moment.' },
      { text: '"What would we get if we simply always said \'healthy\'?"', why: 'Also 95%! And not one sick plant would\'ve been found.' }
    ],
      answer: 3
    },
    {
      id: 'data-ai-projects-2',
      title: 'Better than Omar?',
      instructions: `<p>Eight weeks: how many ferns were sold, what did the model say, what did Omar say? Work out how far off they were on average.</p>`,
      kind: 'sheet',
      sheet: `Week | Sold | Model | Omar | Off: model | Off: Omar
1 | 40 | 44 | 45 | . | .
2 | 38 | 41 | 35 | . | .
3 | 52 | 45 | 50 | . | .
4 | 47 | 46 | 50 | . | .
5 | 60 | 50 | 58 | . | .
6 | 44 | 47 | 45 | . | .
7 | 41 | 43 | 40 | . | .
8 | 75 | 51 | 70 | . | .
Average | | | | . | .
!format E10:F10 0.0
!width E 120
!width F 120
!input E2:F10`,
      goals: [
      { t: 'E2:F9: the distance, always positive (ABS)', f: function (s, h) { return ([2,3,4,5,6,7,8,9].every(r => h.is('E' + r, '=ABS(C' + r + '-B' + r + ')') && h.is('F' + r, '=ABS(D' + r + '-B' + r + ')'))); } },
      { t: 'E10 and F10: the averages', f: function (s, h) { return (h.is('E10', '=AVERAGE(E2:E9)') && h.is('F10', '=AVERAGE(F2:F9)')); } }
    ],
      ask: [
      { q: 'Omar\'s better, especially in week 8. He says: "There was the festival." What now?', options: [['Scrap the model, long live Omar', 'Perhaps. But there\'s something in his sentence.'], ['The model doesn\'t know about the festival. Give it the event calendar, one more week, and then decide', 'Knowledge from people into the data. And with a stopping point.'], ['Use the model anyway, it\'s more modern', 'And in the festival week, 24 ferns are missing.']], answer: 1 }
    ],
      hint: '<code>=ABS(C2-B2)</code>',
      solution: `E2: =ABS(C2-B2)
fill E2 to E3:E9
F2: =ABS(D2-B2)
fill F2 to F3:F9
E10: =AVERAGE(E2:E9)
F10: =AVERAGE(F2:F9)`
    }
  ],
  quiz: [
    { q: 'What\'s different about data and AI projects?', options: ['They\'re always more expensive', 'It\'s not only uncertain how long it\'ll take, but whether the result will be good enough at all', 'They need no data', 'They can\'t be stopped'], answer: 1, explain: 'That\'s why you need a yardstick and stopping points.' },
    { q: '95 of 100 plants are healthy. A model that always says "healthy" is right in how many percent of cases?', options: ['5%', '50%', '95%', '100%'], answer: 2, explain: 'And doesn\'t find a single sick one. So always ask about the comparison.' },
    { q: 'When do you agree on what "good enough" means?', options: ['Before you begin', 'When the first result is there', 'At the end', 'You can\'t say that'], answer: 0, explain: 'Otherwise every result will be good enough.' }
  ],
  project:
  {
    id: 'data-ai-projects-p',
    title: 'An idea with an uncertain result',
    instructions: `<p>Something where a prediction or an AI could help.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What would somebody do differently with the result?', placeholder: '...', rows: 4 }, { label: '2. What\'s "good enough"? What do you compare it with?', placeholder: '...', rows: 4 }, { label: '3. What does a mistake cost, and who looks over it?', placeholder: '...', rows: 4 }, { label: '4. When do you look and decide: continue, change, stop?', placeholder: '...', rows: 4 }],
    checklist: ['Somebody would really act differently', 'There\'s a simple comparison', 'There\'s a stopping point with a date'],
    model: `<p><b>Which bus will be full tomorrow morning?</b> Then: I'd leave ten minutes earlier.</p>
<p><b>Good enough:</b> right on 4 out of 5 days. <b>Compared with:</b> "Mondays and rainy days are full."</p>
<p><b>Mistake costs:</b> ten minutes in the cold. Nobody has to look over it.</p>
<p><b>Stopping point:</b> after three weeks of keeping a tally. Result: my rule was right on 14 of 15 days. So no app is needed. Best project I never did.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
