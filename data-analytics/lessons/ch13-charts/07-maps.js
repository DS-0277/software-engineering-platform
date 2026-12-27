window.LESSONS.push({
  id: 'maps',
  title: 'Maps',
  summary: 'When a map helps, and rates instead of totals.',
  sections: [
    {
      heading: 'Does the place matter?',
      html: `
<p>You have towns in your data. Does this call for a map? Only if the <b>position</b> explains something: neighbours are alike, distance matters, something spreads. "Which town buys the most?" is a ranking. Bars answer it better than a map.</p>
<p>Two kinds are common:</p>
<ul><li><b>Filled map</b> (choropleth): each area gets a shade. For rates.</li><li><b>Symbol map</b>: a circle at each place, its area shows the amount. For totals.</li></ul>
`
    },
    {
      heading: 'The two traps',
      html: `
<p><b>Every map of totals is a map of the population.</b> Where many people live, there is much of everything: customers, complaints, ice cream. So divide: per 1,000 inhabitants, per customer, per shop.</p>
<p><b>Large areas look important.</b> An empty district with 500 inhabitants can cover half the map, while the city is a dot. The eye counts area, not people. For this reason there are maps of equal hexagons, one per district.</p>
`
    },
    {
      heading: 'Small numbers again',
      html: `
<p>Per 1,000 inhabitants, the smallest villages are at the top and at the bottom of every list. You know this from Chapter 10: few cases, large swings. Write the number of cases beside it, or join small areas together.</p>
`,
      tip: 'Check the names. "Westbury" exists several times in the world. A map tool likes to choose the one on another continent.'
    }
  ],
  exercises: [
    {
      id: 'maps-1',
      title: 'From totals to rates',
      instructions: `<p>Where should the next flyers go? The table has customers and sales since July 2025, and the inhabitants.</p>
<ol><li><code>E2:E6</code>: customers per 1,000 inhabitants.</li><li><code>F2:F6</code>: sales per 1,000 inhabitants.</li><li><code>B9</code>: the town with the lowest rate of customers (formula).</li></ol>`,
      kind: 'sheet',
      sheet: `Town | Inhabitants | Customers | Sales | Customers per 1,000 | Sales per 1,000
Saltmarsh | 24000 | 914 | 57211
Oakford | 17000 | 697 | 42455
Westbury | 21000 | 533 | 30157
Northcote | 2900 | 139 | 7029
Elmhurst | 2100 | 133 | 6940
.
Question | Answer
Fewest customers per 1,000
!format B2:D6 #,##0
!format E2:E6 0.0
!format F2:F6 #,##0
!width A 200
!width E 160
!width F 130
!input E2:F6
!input B9`,
      goals: [
      { t: 'Customers per 1,000 inhabitants', f: function (s, h) { return (['2', '3', '4', '5', '6'].every((r) => h.is('E' + r, '=C' + r + '/B' + r + '*1000'))); } },
      { t: 'Sales per 1,000 inhabitants', f: function (s, h) { return (['2', '3', '4', '5', '6'].every((r) => h.is('F' + r, '=D' + r + '/B' + r + '*1000'))); } },
      { t: 'The town with the lowest rate', f: function (s, h) { return (h.v('B9') === 'Westbury' && h.f('B9')[0] === '='); } }
    ],
      ask: [
      { q: 'Elmhurst has the highest rate and no shop. What do you conclude?', options: [['The number is wrong', '133 / 2,100 × 1,000 = 63.'], ['Open a shop there at once', 'With 133 customers and $6,940 a year?'], ['People there order online. A shop isn\'t necessary, but this is interesting: why are we so well known there?', 'And with 2,100 inhabitants, a few families more or less already change the rate.']], answer: 2 }
    ],
      solution: `E2: =C2/B2*1000
fill E2 to E3:E6
F2: =D2/B2*1000
fill F2 to F3:F6
B9: =XLOOKUP(MIN(E2:E6),E2:E6,A2:A6)`
    },
    {
      id: 'maps-2',
      title: 'Map or bars?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Map', 'Bars'],
      items: [
      { text: 'Do late deliveries cluster around one depot?', bucket: 'Map', why: 'Neighbourhood explains something here.' },
      { text: 'Which route should the delivery van take?', bucket: 'Map', why: 'Distances.' },
      { text: 'Which of our five towns buys the most?', bucket: 'Bars', why: 'A ranking of five things.' },
      { text: 'Sales per country, for a company in 6 countries', bucket: 'Bars', why: 'Six bars, sorted.' },
      { text: 'Is a plant disease spreading from the south?', bucket: 'Map', why: 'Direction and spread.' },
      { text: 'Average order per shop', bucket: 'Bars', why: 'The place doesn\'t explain it.' }
    ]
    }
  ],
  quiz: [
    { q: 'A map with the number of complaints per town mostly shows ...', options: ['where people are unfriendly', 'where many people live', 'where the service is bad', 'nothing'], answer: 1, explain: 'Divide by the number of customers or inhabitants.' },
    { q: 'When does a map help?', options: ['Whenever the data has a column with places', 'When position, distance or neighbourhood explain something', 'When there are more than 5 places', 'When the boss likes maps'], answer: 1, explain: 'Otherwise sorted bars are quicker to read.' },
    { q: 'The village with 200 inhabitants has the highest rate in the country. What do you think of first?', options: ['Something is wrong there', 'A single case is enough for that', 'A village of champions', 'The map is wrong'], answer: 1, explain: 'Small numbers swing the most.' }
  ],
  project:
  {
    id: 'maps-p',
    title: 'The map in the newspaper',
    instructions: `<p>The local paper prints a map: "Most bike accidents happen in Saltmarsh!" Saltmarsh is dark red, the four other towns are pale. The numbers: Saltmarsh 48, Oakford 39, Westbury 30, Northcote 9, Elmhurst 3. The inhabitants are those of the lesson.</p>
<p>Write a short letter to the editor.</p>`,
    kind: 'decision',
    prompts: [{ label: 'What the map really shows', placeholder: '...', rows: 4 }, { label: 'What one should calculate, and the result', placeholder: '...', rows: 4 }, { label: 'What is still missing', placeholder: '...', rows: 4 }, { label: 'A better headline', placeholder: '...', rows: 4 }],
    checklist: ['The rate per 1,000 inhabitants is calculated for all five towns', 'It is said that small numbers (3 and 9) swing strongly', 'Something better than inhabitants is named, such as kilometres cycled', 'The new headline doesn\'t claim more than the data shows'],
    model: `<p><b>What the map shows.</b> Mainly where most people live. With 24,000 inhabitants, Saltmarsh has the most of nearly everything.</p>
<p><b>Better: per 1,000 inhabitants.</b> Saltmarsh 2.0, Oakford 2.3, Westbury 1.4, Northcote 3.1, Elmhurst 1.4. So Northcote is at the top. But with 9 accidents, chance plays a large part: next year it may be 5 or 13.</p>
<p><b>What is missing.</b> How much people cycle. A town with many cyclists has more accidents without being more dangerous. Accidents per 100,000 kilometres would be right, over several years.</p>
<p><b>Headline.</b> "Bike accidents: a similar risk in most towns, Northcote needs a closer look."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
