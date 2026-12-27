window.LESSONS.push({
  id: 'not-because',
  title: 'Together is not because',
  summary: 'Hidden causes, reversed causes and coincidence.',
  sections: [
    {
      heading: 'Ice cream and sunburn',
      html: `
<p>On days when much ice cream is sold, many people get sunburnt. Does ice cream cause sunburn? Of course not: behind both stands the <b>sun</b>.</p>
<p>When A and B go together, there are at least five possible reasons:</p>
<ol><li><b>A causes B.</b> Watering makes plants grow.</li><li><b>B causes A.</b> The shops with the most detectives have the most theft. Do detectives cause theft?</li><li><b>C causes both.</b> The sun: ice cream and sunburn. This is the <b>hidden cause</b>.</li><li><b>The choice of data makes it.</b> Among the people in a hospital, everything looks connected.</li><li><b>Coincidence.</b> Whoever compares 1,000 things with each other always finds a beautiful pair.</li></ol>
`
    },
    {
      heading: 'The pulling test',
      html: `
<p>Imagine you could take hold of A and move it <b>by yourself</b>, while everything else stays the same. Would B move as well?</p>
<ul><li>Give away free ice cream in January. More sunburn? No. So ice cream isn't the cause.</li><li>Water one half of the bed more. Does it grow faster? Yes.</li></ul>
<p>This is exactly what an <b>experiment</b> does: you pull at one thing and leave the rest. That is why it is the strongest proof. If you can't pull, you have to look for hidden causes and check them one after the other.</p>
`
    },
    {
      heading: 'In the company',
      html: `
<p>"Customers with a subscription spend three times as much in the shops. So let's give everyone a subscription!"</p>
<p>Perhaps the people who love plants take a subscription <b>because</b> they buy a lot anyway. Whoever is given one without wanting it won't spend more for it.</p>
<p>Sentences that always need a second look: "Users of the app are more loyal." "Teams with more meetings have more problems." "Customers who called the hotline cancel more often."</p>
`,
      tip: 'Write "goes together with" as long as you don\'t know more. Keep the word "because" for things that somebody has pulled at.'
    }
  ],
  exercises: [
    {
      id: 'not-because-1',
      title: 'Take away the hidden cause',
      instructions: `<p>For 24 days, the table has the number of ice creams, the number of sunburn cases at the pharmacy, and the weather.</p>
<ol><li><code>G2</code>: the correlation of ice cream and sunburn over all days.</li><li><code>G3</code>: the same only for the <b>sunny</b> days (rows 2 to 13), <code>G4</code>: only for the <b>cloudy</b> ones (rows 14 to 25).</li><li><code>G5</code>: average number of ice creams on sunny days. <code>G6</code>: on cloudy days.</li></ol>`,
      kind: 'sheet',
      sheet: `!data days
!cell F1 Question
!cell G1 Answer
!cell F2 All days
!cell F3 Only sunny days
!cell F4 Only cloudy days
!cell F5 Ice cream on sunny days
!cell F6 Ice cream on cloudy days
!format G2:G4 0.00
!format G5:G6 0.0
!width F 190
!input G2:G6`,
      data: { days: function () { var S = [[52, 14], [61, 11], [47, 12], [58, 15], [66, 13], [55, 10], [49, 15], [63, 12], [57, 13], [51, 11], [60, 14], [54, 12]], C = [[12, 2], [19, 1], [9, 3], [15, 1], [22, 2], [11, 0], [17, 3], [14, 2], [8, 1], [20, 1], [13, 3], [16, 2]]; return S.map(function (p, i) { return { day: i + 1, weather: 'sunny', ice_cream: p[0], sunburn: p[1] }; }).concat(C.map(function (p, i) { return { day: i + 13, weather: 'cloudy', ice_cream: p[0], sunburn: p[1] }; })); } },
      goals: [
      { t: 'A strong connection over all days', f: function (s, h) { return (h.is('G2', '=CORREL(C2:C25,D2:D25)')); } },
      { t: 'Within each kind of weather', f: function (s, h) { return (h.is('G3', '=CORREL(C2:C13,D2:D13)') && h.is('G4', '=CORREL(C14:C25,D14:D25)')); } },
      { t: 'The averages', f: function (s, h) { return (h.is('G5', '=AVERAGE(C2:C13)') && h.is('G6', '=AVERAGE(C14:C25)')); } }
    ],
      ask: [
      { q: 'What happened to the connection?', options: [['It is gone as soon as the weather stays the same', 'So the weather made it. This is how you test a hidden cause: hold it still.'], ['It turned round completely', 'Both values are close to 0, which means no connection.'], ['It became stronger', 'Compare G2 with G3 and G4.']], answer: 0 }
    ],
      hint: 'Columns: <code>C</code> is ice cream, <code>D</code> is sunburn.',
      solution: `G2: =CORREL(C2:C25,D2:D25)
G3: =CORREL(C2:C13,D2:D13)
G4: =CORREL(C14:C25,D14:D25)
G5: =AVERAGE(C2:C13)
G6: =AVERAGE(C14:C25)`
    },
    {
      id: 'not-because-2',
      title: 'Which explanation fits best?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['A hidden cause', 'The other way round', 'A real cause', 'Coincidence'],
      items: [
      { text: 'Towns with more churches have more crime', bucket: 'A hidden cause', why: 'Both grow with the number of inhabitants.' },
      { text: 'Children with larger feet read better', bucket: 'A hidden cause', why: 'They are older.' },
      { text: 'Fires with more firefighters cause more damage', bucket: 'The other way round', why: 'Large fires bring more firefighters.' },
      { text: 'People with an umbrella get wet more often', bucket: 'The other way round', why: 'Rain, and that is why they carry one.' },
      { text: 'The till was broken from 10 to 12, and there were no sales in the system', bucket: 'A real cause', why: 'Here the way from one to the other is known.' },
      { text: 'The number of films with a certain actor runs parallel to the price of tulips', bucket: 'Coincidence', why: 'Compare enough curves, and one will fit.' }
    ]
    }
  ],
  quiz: [
    { q: 'Shops with more staff have higher sales. What can be concluded?', options: ['Hire more people, and sales go up', 'Only that both go together. Perhaps busy shops need more staff', 'Staff is too expensive', 'Nothing at all is ever connected'], answer: 1, explain: 'The direction is open.' },
    { q: 'How do you test whether the weather is behind both?', options: ['Leave out the weather', 'Compare only days with the same weather', 'Take more days', 'Ask the customers'], answer: 1, explain: 'If the connection disappears then, the weather made it.' },
    { q: 'Which proof of a cause is the strongest?', options: ['A high correlation', 'Many data points', 'An experiment in which one thing is changed on purpose, for a random half', 'A plausible story'], answer: 2, explain: 'Only then is everything else the same on average.' }
  ],
  project:
  {
    id: 'not-because-p',
    title: '"The newsletter works!"',
    instructions: `<p>Ida shows a chart: customers who open the newsletter spend $94 a year on average, all others $41. "So the newsletter brings $53 per customer. We should send it twice as often."</p>
<p>Answer her kindly. She is right that there is a connection.</p>`,
    kind: 'decision',
    prompts: [{ label: 'What the number really shows', placeholder: '...', rows: 4 }, { label: 'Two other explanations', placeholder: '1. ... 2. ...', rows: 4 }, { label: 'How we could find out', placeholder: '...', rows: 4 }, { label: 'What we can do until then', placeholder: '...', rows: 4 }],
    checklist: ['The connection isn\'t denied', 'One explanation turns the direction round: whoever buys a lot opens the newsletter', 'The suggestion pulls at something: some get it, some don\'t, chosen at random', 'It says what is measured, and for how long'],
    model: `<p><b>What it shows.</b> Readers of the newsletter spend more than twice as much. This connection is there, and it is large.</p>
<p><b>Two other explanations.</b> 1. The other way round: whoever loves plants buys often <b>and</b> likes to read about them. 2. A hidden cause: those with a garden need more and look for tips.</p>
<p><b>How we could find out.</b> We draw 600 of the present readers at random. Half of them get two newsletters a month for three months, the other half one, as before. Then we compare what both groups have spent. As the draw was random, garden lovers are in both halves.</p>
<p><b>Until then.</b> Send one as before. If the second one annoys people, we will see it in the test: we also count how many unsubscribe.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
