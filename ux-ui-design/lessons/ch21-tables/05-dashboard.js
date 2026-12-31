window.LESSONS.push({
  id: 'dashboard',
  title: 'The dashboard question',
  summary: 'What decision does it support?',
  sections: [
    {
      heading: '24 clocks',
      html: `
<p>Grace's dashboard: 24 tiles. Pie charts, speedometers, a world map (three islands!), everything in bright colours. "Impressive," says every visitor. Grace opens it on Monday, looks, closes it, and rings Sunil: "Everything all right?"</p>
<p>A dashboard isn't a painting. <b>Every tile must answer a question that leads to a decision.</b> If you can't say what you'd do differently, it goes.</p>
`
    },
    {
      heading: 'Three kinds, never mixed',
      html: `
<div class="tbl"><table><tr><th>Kind</th><th>Who, when</th><th>Example</th></tr><tr><td><b>Act now</b> (operational)</td><td>Sunil, every minute</td><td>wind, ferries, what's burning?</td></tr><tr><td><b>Steer</b> (strategic)</td><td>Grace, every Monday</td><td>passengers against the goal, three to five values</td></tr><tr><td><b>Find out why</b> (analytical)</td><td>Priya, on some afternoons</td><td>filter, dig, compare</td></tr></table></div>
<p>One screen for all three helps nobody.</p>
`
    },
    {
      heading: 'What every number needs',
      html: `
<p>A lonely number is a riddle: "1,040 passengers". Good? Bad? It needs:</p>
<ul><li><b>a comparison:</b> last week, goal, limit;</li><li><b>a direction:</b> rising, falling;</li><li><b>a name in plain words</b> and a unit;</li><li><b>an age:</b> "as of 7:02".</li></ul>
<p>"1,040 passengers yesterday, 60 fewer than on a normal Tuesday. Reason: storm from 2 pm."</p>
`
    },
    {
      heading: 'Arrange it',
      html: `
<p>Top left, large: the answer. Below: the reasons. At the bottom or on another page: the details. <b>From important to interesting,</b> like a newspaper article. Which chart fits which question is taught in the Data Analytics course. The shortest rule: bars for comparing, lines for change over time, a number if there's only one. <b>No speedometers.</b></p>
`,
      tip: 'Hide one tile a week without saying anything. If nobody asks after a month, it stays away.'
    }
  ],
  exercises: [
    {
      id: 'dashboard-1',
      title: 'Grace on Monday',
      instructions: `<p>Six tiles. Grace's question is: "Are more people booking online, as we planned?" Keep the three that answer it, and give the most important number a comparison with the goal of 70.</p>`,
      kind: 'frame',
      design: `s frame w=560 pad=20 gap=14 title="Monday" dir=col
  q text "Dashboard" size=26 weight=700
  g frame dir=row gap=12 wrap=yes
    a frame fill=sand radius=10 pad=12 gap=4 w=165
      a1 text "Finished bookings" size=15
      a2 text "58 of 100" size=26 weight=700
      a3 text " " size=15
    b frame fill=sand radius=10 pad=12 gap=4 w=165
      b1 text "Visitors from abroad" size=15
      b2 text "31%" size=26 weight=700
    c frame fill=sand radius=10 pad=12 gap=4 w=165
      c1 text "Time for a booking" size=15
      c2 text "4 min 10 s" size=26 weight=700
    d frame fill=sand radius=10 pad=12 gap=4 w=165
      d1 text "Colour scheme" size=15
      d2 text "62% dark" size=26 weight=700
    e frame fill=sand radius=10 pad=12 gap=4 w=165
      e1 text "Calls a day" size=15
      e2 text "44" size=26 weight=700
    f frame fill=sand radius=10 pad=12 gap=4 w=165
      f1 text "Pages per visit" size=15
      f2 text "7.3" size=26 weight=700`,
      remove: ['a', 'b', 'c', 'd', 'e', 'f'], can: { q: ['text'], a: ['w', 'fill'], a2: ['size'], a3: ['text', 'color'], c1: ['text'], e1: ['text'] }, check: ['contrast', 'small'],
      goals: [
      { t: 'Three tiles are left: finished bookings, time and calls', f: function (s, h) { return (['a', 'c', 'e'].every(h.has) && !['b', 'd', 'f'].some(h.has)); } },
      { t: 'The heading is Grace\'s question', f: function (s, h) { return (/\?/.test(h.text('q')) && /online|book/i.test(h.text('q'))); } },
      { t: 'The most important number is compared with the goal', f: function (s, h) { return (/70/.test(h.text('a3'))); } },
      { t: 'It\'s the largest number on the page', f: function (s, h) { return (+h.p('a2', 'size') > 26); } }
    ],
      hint: 'Remove b, d and f. Heading: "Are more people booking online?" Under the 58: "Goal 70. In March: 46".',
      solution: `remove b
remove d
remove f
q "Are more people booking online?"
a2 size=36
a3 "Goal 70. In March: 46"
a w=220`
    },
    {
      id: 'dashboard-2',
      title: 'Act now, steer, or find out why?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Act now', 'Steer', 'Find out why'],
      items: [
      { text: 'Wind and limits of the ferries, live', bucket: 'Act now', why: 'Every minute.' },
      { text: 'Passengers per month against the goal', bucket: 'Steer', why: 'Every Monday.' },
      { text: 'Bookings by weekday, island and weather, with filters', bucket: 'Find out why', why: 'On some afternoons.' },
      { text: '"3 people have been waiting on the phone for 6 minutes"', bucket: 'Act now', why: 'Somebody has to pick up.' },
      { text: 'Four values on one page for the board', bucket: 'Steer', why: 'Rare, few, with comparisons.' }
    ]
    },
    {
      id: 'dashboard-3',
      title: '"Can we have a speedometer for satisfaction?"',
      instructions: `<p>Choose the best answer.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'No charts at all', why: 'A line over 12 months might be just the thing.' },
      { text: 'Yes, it looks good', why: 'It needs a quarter of the page for one number.' },
      { text: '"What will you do when it says 3.8? And what if it says 4.2?" Then a number with a comparison', why: 'First the decision, then the form.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'Which question decides about a tile?', options: ['Is the data available?', 'Does it look good?', 'What would we do differently because of it?'], answer: 2, explain: 'Otherwise it\'s decoration.' },
    { q: 'What does "1,040 passengers" need to say anything?', options: ['A comparison, a direction and its age', 'A pie chart', 'A larger font and a colour that has been chosen to fit the mood of the number'], answer: 0, explain: 'Good or bad compared with what?' },
    { q: 'Why don\'t you mix "act now" and "steer" on one screen?', options: ['It would take too long to load', 'Different people, different moments, different questions', 'Because the colours for warnings are reserved for only one kind of screen'], answer: 1, explain: 'Sunil every minute, Grace every Monday.' }
  ],
  project:
  {
    id: 'dashboard-p',
    title: 'One question, one screen',
    instructions: `<p>Design a dashboard for exactly one question in your project.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Who, when, which decision?', placeholder: '...', rows: 4 }, { label: 'The question as a heading', placeholder: '...', rows: 4 }, { label: 'At most five values, each with comparison and direction', placeholder: '...', rows: 4 }, { label: 'What did you leave out although it\'s known?', placeholder: '...', rows: 4 }, { label: 'What happens after looking: which button, which call?', placeholder: '...', rows: 4 }],
    checklist: ['For each value I can say what I\'d do differently'],
    model: `<p><b>Who:</b> Mrs Petrov, Mondays, 11 houses. Decision: "Who do I ring up?"</p>
<p><b>Heading:</b> "Which house needs help?"</p>
<p><b>Values:</b> houses without a finished week (2, last week 4), longest gap (Mill Road, 3 weeks), next collection (tomorrow, 9 of 11 assigned).</p>
<p><b>Left out:</b> number of ticks altogether, most diligent person. Nobody would act on it.</p>
<p><b>After:</b> "Write to Mill Road".</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
